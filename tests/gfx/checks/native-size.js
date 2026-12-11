// WP101 S1's checks: native-size rendering. A gfx program renders at its
// canvas's device pixels, follows a resize, can pin its scale to 1, and at a
// render divisor draws a smaller scene that the frame upscales with nearest
// sampling. tests/gfx/native-size.ts pins nish/gfx/scale's divisor and pin
// natively with no GPU; tests/gfx/native-size-offscreen.ts reads an upscaled
// frame back. runtime/page-gfx.mjs's settings, canvas sizing and loop are
// checked over fakes in node. docs/security/gfx.md cites each check by name.
import fs from "node:fs"
import path from "node:path"
import {
  canvasDeviceSize,
  createGfxLoop,
  observedDeviceSize,
  readSettings,
  writeWindowSize,
} from "../../../runtime/page-gfx.mjs"
import { demoKit } from "../demo-kit.js"
import { updatingGrids } from "../grid.js"
import { fakeGame, gfxPrefix } from "./game.js"

// GFX_APP's slots, as std/gfx/clock.ts and std/gfx/scale.ts number them.
const APP_WIDTH = 7
const APP_HEIGHT = 8
const APP_DYNAMIC = 10
const APP_MIN_SCALE = 11
const APP_MAX_SCALE = 12
const APP_DIVISOR = 14

const STEP = 1000 / 60
// A frame time far over any budget, and how many such frames a pin survives.
const SLOW_MS = 250
const PIN_FRAMES = 120

// What tests/gfx/native-size.ts prints, one line a rule.
const NATIVE_LINES = [
  [
    "the render divisor is 1 until set, a divisor below 1 holds 1, 2 holds 2, and one past 4 holds 4",
    "divisor unset 1 zero 1 two 2 held 2 nine 4",
  ],
  [
    "a controller pinned at minScale = maxScale = 1 never drops under 120 frames of 250 ms",
    "pinned low 1 changes 0",
  ],
  [
    "gfxPresentPixels takes a buffer the window's size and refuses one a pixel wider or taller; with no window written it bounds nothing",
    "window fits true wide false tall false unset true",
  ],
]

// What tests/gfx/native-size-offscreen.ts prints, one line a rule.
const WHITE = "255,255,255,255"
const BLACK = "0,0,0,255"
const OFFSCREEN_LINES = [
  [
    "dynamicResolution pinned at 1 keeps scale 1 and never remakes the scene under 120 frames of 250 ms",
    "pin scale 1 resizes 0",
  ],
  [
    "every game's setup reads its window's 64 by 64 pixels from gfxReadInput before the first frame",
    "first 64 64",
  ],
  [
    "at a render divisor of 1 a rectangle from 1.4 to 3.4 fills window pixels 1 and 2 of its row",
    `full row ${WHITE} ${WHITE} ${BLACK} ${BLACK}`,
  ],
  [
    "at a render divisor of 2 the same rectangle fills scene pixel 1, upscaled to window pixels 2 and 3 with black neighbours, nothing blended",
    `halved row ${BLACK} ${WHITE} ${WHITE} ${BLACK}`,
  ],
  [
    "at a render divisor of 2 the upscaled pixel is 2 tall as well as 2 wide",
    `halved column ${BLACK} ${WHITE} ${WHITE} ${BLACK}`,
  ],
]

/** tests/gfx/native-size.ts natively: the divisor's range and the pin, with no GPU. */
const nativeChecks = (helpers, kit) => {
  const { has, check, skip, shown } = helpers
  if (!has("clang")) {
    skip("gfx: clang is not on PATH, so tests/gfx/native-size.ts is not built")
    return
  }
  const { exe, result } = kit.link(path.join("tests", "gfx", "native-size.ts"))
  const run = exe === null ? result : kit.run(exe)
  check("gfx: tests/gfx/native-size.ts links and runs to 0", run.status === 0, shown(run))
  const lines = run.stdout.split("\n")
  for (const [rule, line] of NATIVE_LINES) {
    check(`gfx: nish/gfx/scale native size: ${rule}`, lines.includes(line), `want ${line}\n${run.stdout}`)
  }
}

/** tests/gfx/native-size-offscreen.ts natively: the pin and the nearest upscale, read back. */
const offscreenChecks = (helpers, kit) => {
  const { check, skip, shown, root } = helpers
  const prefix = gfxPrefix(root)
  if (prefix === null) {
    skip(
      "gfx: SDL3 and wgpu-native are not installed, so the render divisor's upscale is not drawn: run scripts/fetch-gfx.sh"
    )
    return
  }
  const { exe, result } = kit.link(path.join("tests", "gfx", "native-size-offscreen.ts"), {
    NISH_GFX_PREFIX: prefix,
  })
  const run = exe === null ? result : kit.run(exe)
  if (exe !== null && run.status === 77) {
    skip(`gfx: no GPU adapter answered (${run.stderr.trim()}), so the render divisor's upscale is not drawn`)
    return
  }
  check("gfx: tests/gfx/native-size-offscreen.ts links and runs to 0", run.status === 0, shown(run))
  const lines = run.stdout.split("\n")
  for (const [rule, line] of OFFSCREEN_LINES) {
    check(`gfx: nish/gfx native size: ${rule}`, lines.includes(line), `want ${line}\n${run.stdout}`)
  }
}

/** readSettings' divisor: slot 14 held to 1 to 4, anything else 1. */
const settingsChecks = (check) => {
  const p = "gfx: nish/page/gfx's readSettings"
  const divisor = (d) => {
    const app = new Float64Array(16)
    app[APP_DIVISOR] = d
    return readSettings(app).divisor
  }
  const got = [2, 4, 3.5, 9, 0, -2, Number.NaN].map(divisor)
  check(
    `${p}: the render divisor is GFX_APP slot 14 held to 2 to 4, and 1 for anything else`,
    JSON.stringify(got) === JSON.stringify([2, 4, 3, 1, 1, 1, 1]),
    JSON.stringify(got)
  )
}

/** Runs `f` with globalThis.devicePixelRatio set to `ratio`, then puts it back. */
const atRatio = (ratio, f) => {
  const had = Object.hasOwn(globalThis, "devicePixelRatio")
  const old = globalThis.devicePixelRatio
  globalThis.devicePixelRatio = ratio
  try {
    return f()
  } finally {
    if (had) {
      globalThis.devicePixelRatio = old
    } else {
      delete globalThis.devicePixelRatio
    }
  }
}

/** A canvas whose stylesheet pins its CSS box at `width` by `height`. */
const styledCanvas = (width, height) => ({
  width: 0,
  height: 0,
  style: {},
  getBoundingClientRect: () => ({ width, height }),
})

/** canvasDeviceSize and observedDeviceSize over fake canvases and entries. */
const canvasChecks = (check) => {
  const p = "gfx: nish/page/gfx's canvas sizing"
  const canvas = styledCanvas(160, 90)
  const sized = atRatio(2, () => canvasDeviceSize(canvas, 960, 540))
  check(
    `${p}: a 160x90 CSS box at devicePixelRatio 2 sizes the canvas to its 320x180 device pixels`,
    sized[0] === 320 && sized[1] === 180 && canvas.width === 320 && canvas.height === 180,
    JSON.stringify({ sized, width: canvas.width, height: canvas.height })
  )
  const bare = { width: 0, height: 0, getBoundingClientRect: () => ({ width: 0, height: 0 }) }
  const kept = atRatio(2, () => canvasDeviceSize(bare, 960, 540))
  check(
    `${p}: a canvas with no CSS box keeps the app's 960x540`,
    kept[0] === 960 && kept[1] === 540 && bare.width === 960,
    JSON.stringify(kept)
  )
  const device = atRatio(2, () =>
    observedDeviceSize(
      {
        devicePixelContentBoxSize: [{ inlineSize: 301, blockSize: 199 }],
        contentRect: { width: 10, height: 10 },
      },
      canvas
    )
  )
  check(
    `${p}: a resize reports the browser's device-pixel content box before the CSS box`,
    device[0] === 301 && device[1] === 199,
    JSON.stringify(device)
  )
  const css = atRatio(1.5, () => observedDeviceSize({ contentRect: { width: 200, height: 101 } }, canvas))
  check(
    `${p}: without a device-pixel box a resize's CSS box is scaled by devicePixelRatio and rounded`,
    css[0] === 300 && css[1] === 152,
    JSON.stringify(css)
  )
  const empty = observedDeviceSize({ contentRect: { width: 0, height: 50 } }, canvas)
  check(
    `${p}: an empty box reports 0x0, which the resize skips`,
    empty[0] === 0 && empty[1] === 0,
    JSON.stringify(empty)
  )
}

/** writeWindowSize over a fake memory, and startGfx's calls of it. */
const windowChecks = (check) => {
  const p = "gfx: nish/page/gfx's window size"
  const memory = { buffer: new ArrayBuffer(64) }
  const words = new Int32Array(memory.buffer)
  writeWindowSize(memory, { at: 8, length: 2 }, 640, 360)
  check(
    `${p}: writeWindowSize writes the device-pixel width then height at GFX_FRAMEBUFFER_WINDOW's offset`,
    words[2] === 640 && words[3] === 360 && words[1] === 0 && words[4] === 0,
    JSON.stringify([...words.slice(0, 6)])
  )
  const before = JSON.stringify([...words])
  for (const field of [
    undefined,
    { at: -4, length: 2 },
    { at: 6, length: 2 },
    { at: 8, length: 1 },
    { at: 1.5, length: 2 },
  ]) {
    writeWindowSize(memory, field, 1, 1)
  }
  check(
    `${p}: writeWindowSize writes nothing for a missing field, a negative or unaligned offset, or one word`,
    JSON.stringify([...words]) === before,
    JSON.stringify([...words])
  )
  const source = fs.readFileSync(
    path.join(import.meta.dirname, "..", "..", "..", "runtime", "page-gfx.mjs"),
    "utf8"
  )
  // startGfx's code with its line comments taken out, so a comment cannot satisfy a pin.
  const start = source.slice(source.indexOf("export const startGfx")).replace(/^\s*\/\/.*$/gm, "")
  const observer = /new Observer\(\(entries\) => \{([\s\S]*?)\n {8}\}\)/.exec(start)?.[1] ?? ""
  check(
    `${p}: startGfx writes the game's GFX_FRAMEBUFFER_WINDOW at start and at each resize, in device pixels`,
    /writeWindowSize\(game\.memory, game\.layout\?\.GFX_FRAMEBUFFER_WINDOW, w, h\)/.test(start) &&
      /windowSize\(canvas\.width, canvas\.height\);/.test(start) &&
      /windowSize\(w, h\);/.test(observer),
    "no writeWindowSize of GFX_FRAMEBUFFER_WINDOW in startGfx, at start or in its ResizeObserver"
  )
}

/** createGfxLoop's active sides under a divisor and under a pin at 1. */
const loopChecks = (check) => {
  const p = "gfx: nish/page/gfx's createGfxLoop"
  {
    const f = fakeGame()
    const app = f.game.views().storage.GFX_APP
    app[APP_WIDTH] = 960
    app[APP_HEIGHT] = 540
    app[APP_DIVISOR] = 2
    const sides = []
    const loop = createGfxLoop({
      ...f,
      size: () => [961, 541],
      render: (_s, _part, active) => sides.push(active),
    })
    f.tick(0)
    f.tick(STEP)
    loop.stop()
    const last = sides.at(-1)
    check(
      `${p}: at a render divisor of 2 a 961x541 canvas renders a 481x271 scene, each side rounded up`,
      last?.width === 481 && last?.height === 271,
      JSON.stringify(sides)
    )
  }
  {
    const f = fakeGame()
    const storage = f.game.views().storage
    const app = storage.GFX_APP
    app[APP_WIDTH] = 960
    app[APP_HEIGHT] = 540
    app[APP_DYNAMIC] = 1
    app[APP_MIN_SCALE] = 1
    app[APP_MAX_SCALE] = 1
    storage.GFX_PASS_STATE = new Float64Array(32)
    storage.GFX_PASS_BINDS = new Float64Array(16)
    storage.GFX_PASS_PENDING = new Float64Array(256)
    storage.GFX_PASS_COMMANDS = new Float64Array(0)
    const sides = []
    const loop = createGfxLoop({
      ...f,
      hooks: true,
      frameMs: () => SLOW_MS,
      render: (_s, _part, active) => sides.push(active),
    })
    for (let i = 0; i < PIN_FRAMES; i++) {
      f.tick(i * STEP)
    }
    loop.stop()
    const dropped = sides.filter((s) => s.width !== 960 || s.height !== 540)
    check(
      `${p}: dynamicResolution pinned at minScale = maxScale = 1 renders every one of 120 frames of 250 ms at the full 960x540`,
      sides.length === PIN_FRAMES && dropped.length === 0 && loop.controller?.scale === 1,
      JSON.stringify({ frames: sides.length, dropped: dropped.slice(0, 3), scale: loop.controller?.scale })
    )
  }
}

/** tests/gfx/demo-kit.js's own limits, with no link: each refusal fails a check of the file's. */
const kitChecks = (helpers) => {
  const p = "gfx: tests/gfx/demo-kit.js"
  const failed = []
  // Passes when what the kit answered is right and its own refusal was counted as a failed check.
  const both = (name, [answered, counted, detail]) =>
    helpers.check(name, answered && counted, JSON.stringify(detail))
  const kit = demoKit({ ...helpers, check: (name, ok) => ok || failed.push(name) }, "kit.js", {
    links: 0,
    mutants: 1,
  })
  const over = kit.link(path.join("tests", "gfx", "native-size.ts"))
  both(`${p}: a link past the file's limit is refused before it runs, as a failed check`, [
    over.exe === null && over.result.status === null,
    failed.includes("gfx: kit.js keeps to its 0 links"),
    failed,
  ])
  const missed = kit.mutant("missed", {
    from: path.join("tests", "gfx"),
    program: "native-size.ts",
    target: "native-size.ts",
    edits: [["no such text in the program", ""]],
  })
  const refused = kit.mutant("refused", { from: "tests/gfx", program: "", target: "", edits: [] })
  both(`${p}: a mutant whose edit is not found once is not linked, and one past the limit is refused`, [
    missed.exe === null && missed.why.includes("exactly once") && refused.exe === null,
    failed.includes("gfx: kit.js keeps to its 1 mutants"),
    [missed.why, refused.why, failed],
  ])
  const asked = [kit.frames(121), kit.frames(600, { long: true })]
  both(`${p}: a run past 120 frames fails a check unless it is about a long run`, [
    asked.join(" ") === "121 600",
    failed.filter((f) => f.includes("frames")).length === 1,
    failed,
  ])
  const [width, height] = kit.sizes.compare
  const frame = new Array(width * height * 4).fill(0)
  const off = frame.slice()
  off[(height - 1) * width * 4 + 4] = 9
  const near = kit.compare(frame, off, 8)
  const again = kit.compare(frame, frame, 8)
  both(`${p}: the browser-against-native compare names the worst pixel, and a second compare is refused`, [
    near === "1 pixels differ; worst at 1,179 by 9" && again !== null,
    failed.includes("gfx: kit.js keeps to its 1 compares"),
    [near, again, failed],
  ])
  // A 64x36 grid passes the size check and reaches the golden: one named
  // for no file answers that it has none. An update run would write that
  // golden, so it does not ask.
  const cells = `${new Array(64).fill("0,0,0").join(" ")}\n`.repeat(36)
  const sized = updatingGrids() ? "no golden" : kit.grid("demo-kit-no-such-golden", cells, 0)
  both(
    `${p}: a grid that is not 64x36 cells is refused before any golden is read, and a 64x36 one is matched`,
    [
      kit.grid("none", "0,0,0 0,0,0\n", 0) === "a demo grid is 64x36 cells",
      typeof sized === "string" && sized.startsWith("no golden"),
      sized,
    ]
  )
}

/** WP101 S1: `runGfxChecks` calls this with tests/run.js's helpers. */
// biome-ignore lint/style/noDefaultExport: tests/gfx.js calls each checks module's default export.
export default (helpers) => {
  settingsChecks(helpers.check)
  canvasChecks(helpers.check)
  loopChecks(helpers.check)
  windowChecks(helpers.check)
  kitChecks(helpers)
  const kit = demoKit(helpers, "native-size.js")
  nativeChecks(helpers, kit)
  offscreenChecks(helpers, kit)
  kit.done()
}
