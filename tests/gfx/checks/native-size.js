// WP101 S1's checks: native-size rendering. A gfx program renders at its
// canvas's device pixels, follows a resize, can pin its scale to 1, and at a
// render divisor draws a smaller scene that the frame upscales with nearest
// sampling. tests/gfx/native-size.ts pins nish/gfx/scale's divisor and pin
// natively with no GPU; tests/gfx/native-size-offscreen.ts reads an upscaled
// frame back. runtime/page-gfx.mjs's settings, canvas sizing and loop are
// checked over fakes in node. docs/security/gfx.md cites each check by name.
import fs from "node:fs"
import path from "node:path"
import { spawnSync } from "node:child_process"
import {
  canvasDeviceSize,
  createGfxLoop,
  observedDeviceSize,
  readSettings,
} from "../../../runtime/page-gfx.mjs"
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
    "at a render divisor of 2 one scene pixel upscales to an exact 2 by 2 white block",
    `block ${WHITE} ${WHITE} ${WHITE} ${WHITE}`,
  ],
  [
    "at a render divisor of 2 the block's neighbours stay black, with nothing blended in",
    `beside ${BLACK} ${BLACK} ${BLACK} ${BLACK}`,
  ],
]

/** Links `name` (a tests/gfx program) into its own build directory and runs it. */
const linkAndRun = ({ nish, root, buildDir }, name, env) => {
  const dir = path.join(buildDir, `gfx-${name}`)
  fs.rmSync(dir, { recursive: true, force: true })
  fs.mkdirSync(dir, { recursive: true })
  const exe = path.join(dir, name)
  const linked = spawnSync(nish, [path.join("tests", "gfx", `${name}.ts`), "--link", exe], {
    cwd: root,
    encoding: "utf8",
    env,
  })
  return linked.status === 0
    ? { linked: true, run: spawnSync(exe, [], { encoding: "utf8", timeout: 120000 }) }
    : { linked: false, run: linked }
}

/** tests/gfx/native-size.ts natively: the divisor's range and the pin, with no GPU. */
const nativeChecks = (helpers) => {
  const { has, check, skip, shown } = helpers
  if (!has("clang")) {
    skip("gfx: clang is not on PATH, so tests/gfx/native-size.ts is not built")
    return
  }
  const { run } = linkAndRun(helpers, "native-size", process.env)
  check("gfx: tests/gfx/native-size.ts links and runs to 0", run.status === 0, shown(run))
  const lines = run.stdout.split("\n")
  for (const [rule, line] of NATIVE_LINES) {
    check(`gfx: nish/gfx/scale native size: ${rule}`, lines.includes(line), `want ${line}\n${run.stdout}`)
  }
}

/** tests/gfx/native-size-offscreen.ts natively: the pin and the nearest upscale, read back. */
const offscreenChecks = (helpers) => {
  const { check, skip, shown, root } = helpers
  const prefix = gfxPrefix(root)
  if (prefix === null) {
    skip(
      "gfx: SDL3 and wgpu-native are not installed, so the render divisor's upscale is not drawn: run scripts/fetch-gfx.sh"
    )
    return
  }
  const { linked, run } = linkAndRun(helpers, "native-size-offscreen", {
    ...process.env,
    NISH_GFX_PREFIX: prefix,
  })
  if (linked && run.status === 77) {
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

/** WP101 S1: `runGfxChecks` calls this with tests/run.js's helpers. */
// biome-ignore lint/style/noDefaultExport: tests/gfx.js calls each checks module's default export.
export default (helpers) => {
  settingsChecks(helpers.check)
  canvasChecks(helpers.check)
  loopChecks(helpers.check)
  nativeChecks(helpers)
  offscreenChecks(helpers)
}
