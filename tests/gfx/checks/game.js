// WP89 S8's checks: nish/gfx's game layer. tests/gfx/clock.ts pins the frame
// clock's rules natively, and runtime/page-gfx.mjs's copy of the clock replays
// the same cases line for line. createGfxLoop runs over a fake module and a
// fake requestAnimationFrame, and runtime/page-gfx.d.ts type-checks against a page.
// examples/gfx/sprites.ts is drawn twice, once natively offscreen through
// tests/gfx/sprites-offscreen.ts and once in headless Chromium through
// nish/page/gfx, and both are read back against the same reference pixels.
// examples/game-starter/game.ts is drawn natively offscreen too, through
// tests/gfx/game-starter-offscreen.ts, with a mutant whose draw paints nothing.
// docs/security/gfx.md cites each check by its exact name.
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { spawnSync } from "node:child_process"
import {
  createGfxInput,
  createGfxLoop,
  FrameClock,
  FrameScheduler,
  frameRuns,
  GFX_RUN_CONTINUOUS,
  GFX_RUN_WAIT_EVENTS,
} from "../../../runtime/page-gfx.mjs"
import { typeCheckProject } from "../../typecheck.js"
import { demoKit } from "../demo-kit.js"
import { SPRITE_FRAMES_LINE, SPRITE_PIXELS, SPRITE_WAIT_LINE } from "../sprite-pixels.mjs"

// What tests/gfx/clock.ts prints, one line a rule.
const CLOCK_LINES = [
  [
    "the cap: a 1 s stall runs 8 steps at 60 a second, held to 250 ms, and the next frame runs 1",
    "cap first 0 stalled 8 frameMs 250 next 1",
  ],
  ["the clamp: with a cap of 100 a 1 s stall runs 15 steps, 250 ms", "clamp steps 15 frameMs 250"],
  ["continuous mode draws every turn", "continuous due 4 of 4"],
  [
    "wait-events mode draws its first frame, waits 3 turns, draws one frame for 3 asks with no step after an hour, then waits",
    "wait opening 0 idle 3 woken 0 quiet -1",
  ],
  ["wait-events mode runs an ask taken before it waits on the running clock", "wait asked 1"],
]

const RATE = 60
const STEP = 1000 / 60
const HOUR = 3600000

/** tests/gfx/clock.ts, written over runtime/page-gfx.mjs's clock. */
const pageClockLines = () => {
  const turn = (sched, nowMs) => (sched.due() ? sched.begin(nowMs) : -1)
  const lines = []
  const capped = new FrameClock(RATE, 8)
  const first = capped.advance(0)
  const stalled = capped.advance(1000)
  const stalledMs = Math.trunc(capped.frameMs)
  const next = capped.advance(1000 + STEP)
  lines.push(`cap first ${first} stalled ${stalled} frameMs ${stalledMs} next ${next}`)
  const clamped = new FrameClock(RATE, 100)
  clamped.advance(0)
  const fifteen = clamped.advance(1000)
  lines.push(`clamp steps ${fifteen} frameMs ${Math.trunc(clamped.frameMs)}`)
  const always = new FrameScheduler(RATE, 8, GFX_RUN_CONTINUOUS)
  let due = 0
  for (let i = 0; i < 4; i++) {
    if (turn(always, i * STEP) >= 0) {
      due++
    }
  }
  lines.push(`continuous due ${due} of 4`)
  const waiting = new FrameScheduler(RATE, 8, GFX_RUN_WAIT_EVENTS)
  const opening = turn(waiting, 0)
  let waits = 0
  for (let i = 1; i <= 3; i++) {
    if (turn(waiting, i * STEP) < 0) {
      waits++
    }
  }
  waiting.request()
  waiting.request()
  waiting.request()
  const woken = turn(waiting, HOUR)
  const quiet = turn(waiting, HOUR)
  lines.push(`wait opening ${opening} idle ${waits} woken ${woken} quiet ${quiet}`)
  const busy = new FrameScheduler(RATE, 8, GFX_RUN_WAIT_EVENTS)
  turn(busy, 0)
  busy.request()
  lines.push(`wait asked ${turn(busy, STEP)}`)
  return lines
}

/** tests/gfx/clock.ts natively, and the page's clock over the same cases. */
const clockChecks = ({ has, check, skip, shown, nish, root, buildDir }) => {
  const page = pageClockLines()
  let native = null
  if (has("clang")) {
    const dir = path.join(buildDir, "gfx-clock")
    fs.rmSync(dir, { recursive: true, force: true })
    fs.mkdirSync(dir, { recursive: true })
    const exe = path.join(dir, "clock")
    const linked = spawnSync(nish, [path.join("tests", "gfx", "clock.ts"), "--link", exe], {
      cwd: root,
      encoding: "utf8",
    })
    native = linked.status === 0 ? spawnSync(exe, [], { encoding: "utf8", timeout: 30000 }) : linked
    check("gfx: tests/gfx/clock.ts links and runs to 0", native.status === 0, shown(native))
  } else {
    skip("gfx: clang is not on PATH, so tests/gfx/clock.ts is not built and only the page's clock is checked")
  }
  const nativeLines = native === null ? null : native.stdout.split("\n")
  for (const [rule, line] of CLOCK_LINES) {
    check(
      `gfx: nish/gfx/clock and nish/page/gfx's clock agree that ${rule}`,
      page.includes(line) && (nativeLines === null || nativeLines.includes(line)),
      `want ${line}\npage: ${page.join(" | ")}\nnative: ${nativeLines === null ? "not run" : nativeLines.join(" | ")}`
    )
  }
}

// GFX_APP's slots, as std/gfx/clock.ts numbers them.
const APP_STEPS_PER_SECOND = 0
const APP_MAX_STEPS = 1
const APP_FRAMES_IN_FLIGHT = 2
const APP_MODE = 3
const APP_REDRAW = 4
const APP_STARTED = 5

/**
 * A module whose storage holds what `runApp` left in GFX_APP, with hooks that
 * count, and a requestAnimationFrame that only queues: `tick(nowMs)` runs the
 * queued callback, if any, and answers whether one was queued.
 */
export const fakeGame = ({ mode = GFX_RUN_CONTINUOUS, maxSteps = 8, onDraw = () => undefined } = {}) => {
  const app = new Float64Array(16)
  app[APP_STEPS_PER_SECOND] = RATE
  app[APP_MAX_STEPS] = maxSteps
  app[APP_FRAMES_IN_FLIGHT] = 2
  app[APP_MODE] = mode
  app[APP_STARTED] = 1
  const storage = { GFX_APP: app, GFX_RUNS: new Float64Array(4), GFX_FRAME: new Float64Array(8) }
  const counts = { steps: 0, draws: 0, rendered: [] }
  const game = {
    views: () => ({ storage }),
    step: () => {
      counts.steps++
    },
    draw: () => {
      counts.draws++
      onDraw(storage, counts.draws)
    },
  }
  const queue = []
  let ids = 0
  const requestFrame = (f) => {
    ids++
    queue.push({ id: ids, f })
    return ids
  }
  const cancelFrame = (id) => {
    const at = queue.findIndex((q) => q.id === id)
    if (at >= 0) {
      queue.splice(at, 1)
    }
  }
  const tick = (nowMs) => {
    const next = queue.shift()
    if (next === undefined) {
      return false
    }
    next.f(nowMs)
    return true
  }
  const render = (_storage, part) => counts.rendered.push(part)
  return { game, counts, queue, requestFrame, cancelFrame, tick, render }
}

/** createGfxLoop's frames over a fake clock, under each run mode. */
const loopChecks = (check) => {
  const p = "gfx: nish/page/gfx's createGfxLoop"
  {
    const f = fakeGame()
    const loop = createGfxLoop({ ...f })
    f.tick(0)
    f.tick(1000)
    const afterStall = f.counts.steps
    f.tick(1000 + STEP)
    check(
      `${p} runs no step on its first frame, 8 after a 1 s stall, then 1 a refresh`,
      afterStall === 8 && f.counts.steps === 9 && loop.stats.frames === 3 && f.counts.draws === 3,
      JSON.stringify({ afterStall, steps: f.counts.steps, stats: loop.stats })
    )
    check(
      `${p} under GFX_RUN_CONTINUOUS keeps a callback queued and turns the frames in flight`,
      f.queue.length === 1 && JSON.stringify(f.counts.rendered) === "[0,1,0]",
      JSON.stringify({ queued: f.queue.length, rendered: f.counts.rendered })
    )
    loop.stop()
    check(
      `${p}'s stop cancels the queued callback`,
      f.queue.length === 0 && !loop.running,
      `${f.queue.length}`
    )
  }
  {
    const f = fakeGame({ maxSteps: 100 })
    const loop = createGfxLoop({ ...f })
    f.tick(0)
    f.tick(1000)
    check(
      `${p} holds a 1 s stall to 250 ms: 15 steps with a cap of 100`,
      f.counts.steps === 15 && loop.stats.steps === 15,
      JSON.stringify(loop.stats)
    )
    loop.stop()
  }
  {
    const f = fakeGame({ mode: GFX_RUN_WAIT_EVENTS })
    const loop = createGfxLoop({ ...f })
    f.tick(0)
    const idleQueue = f.queue.length
    loop.request()
    loop.request()
    loop.request()
    const askedQueue = f.queue.length
    f.tick(HOUR)
    const drained = f.tick(HOUR + STEP)
    check(
      `${p} under GFX_RUN_WAIT_EVENTS queues no callback while nothing asks: no idle frames`,
      idleQueue === 0 && drained === false && loop.stats.waits === 0,
      JSON.stringify({ idleQueue, drained, stats: loop.stats })
    )
    check(
      `${p} under GFX_RUN_WAIT_EVENTS draws one frame for three asks`,
      askedQueue === 1 && loop.stats.frames === 2 && f.counts.draws === 2,
      JSON.stringify({ askedQueue, stats: loop.stats })
    )
    check(
      `${p} under GFX_RUN_WAIT_EVENTS runs no step on the frame after an hour's wait: no burst`,
      f.counts.steps === 0 && loop.stats.steps === 0,
      JSON.stringify(loop.stats)
    )
    loop.stop()
  }
  {
    // A requestRedraw the module makes in its second draw asks for one more frame.
    const f = fakeGame({
      mode: GFX_RUN_WAIT_EVENTS,
      onDraw: (storage, n) => {
        if (n === 2) {
          storage.GFX_APP[APP_REDRAW] = 1
        }
      },
    })
    const loop = createGfxLoop({ ...f })
    f.tick(0)
    loop.request()
    f.tick(STEP)
    f.tick(2 * STEP)
    const left = f.tick(3 * STEP)
    check(
      `${p} under GFX_RUN_WAIT_EVENTS draws one more frame for a requestRedraw from draw, then stops`,
      loop.stats.frames === 3 && left === false && f.queue.length === 0,
      JSON.stringify({ left, queued: f.queue.length, stats: loop.stats })
    )
    loop.stop()
  }
  {
    // keepPolling keeps callbacks coming while idle; each draws nothing and is a wait.
    const f = fakeGame({ mode: GFX_RUN_WAIT_EVENTS })
    const loop = createGfxLoop({ ...f, keepPolling: () => true })
    f.tick(0)
    f.tick(STEP)
    f.tick(2 * STEP)
    check(
      `${p} counts a polled callback with nothing asked as a wait, not a frame`,
      loop.stats.frames === 1 && loop.stats.waits === 2 && f.counts.draws === 1,
      JSON.stringify(loop.stats)
    )
    loop.stop()
  }
}

// GFX_APP's dynamic-resolution slots, as std/gfx.wasm32.ts numbers them.
const APP_WIDTH = 7
const APP_HEIGHT = 8
const APP_DYNAMIC = 10
const APP_MIN_SCALE = 11
const APP_MAX_SCALE = 12
const APP_SCALE = 13

/**
 * createGfxLoop's ScaleController over a fake module that asked for
 * dynamic resolution: forced slow frames lower the scale and the active
 * sides `render` gets, and a run of fast ones raises them back to 1. Each
 * check fails with the controller taken out of the loop, which leaves the
 * scale at 1.
 */
const scaleLoopChecks = (check) => {
  const p = "gfx: nish/page/gfx's createGfxLoop with dynamicResolution"
  const f = fakeGame()
  const app = f.game.views().storage.GFX_APP
  app[APP_WIDTH] = 960
  app[APP_HEIGHT] = 540
  app[APP_DYNAMIC] = 1
  app[APP_MIN_SCALE] = 0.25
  app[APP_MAX_SCALE] = 1
  const storage = f.game.views().storage
  storage.GFX_PASS_STATE = new Float64Array(32)
  storage.GFX_PASS_BINDS = new Float64Array(16)
  storage.GFX_PASS_PENDING = new Float64Array(256)
  storage.GFX_PASS_COMMANDS = new Float64Array(0)
  const sides = []
  let ms = 100
  const loop = createGfxLoop({
    ...f,
    hooks: true,
    frameMs: () => ms,
    render: (_s, _part, active) => sides.push(active),
  })
  let t = 0
  const run = (frames) => {
    for (let i = 0; i < frames; i++) {
      f.tick(t)
      t += STEP
    }
  }
  run(300)
  const slow = loop.controller?.scale ?? 1
  const slowSide = sides.at(-1)
  const slowApp = app[APP_SCALE]
  check(
    `${p}: 300 frames forced to 100 ms lower the scale below 1, and render's active sides follow it`,
    slow < 1 &&
      slow >= 0.25 &&
      slowSide.width === Math.floor(960 * slow) &&
      slowSide.height === Math.floor(540 * slow),
    JSON.stringify({ slow, slowSide })
  )
  check(
    `${p}: the slowed scale is the one the frame wrote to GFX_APP for frameScale()`,
    slow < 1 && slowApp === slow,
    JSON.stringify({ slow, slowApp })
  )
  ms = 1
  run(1200)
  const fast = loop.controller?.scale ?? 1
  const fastSide = sides.at(-1)
  check(
    `${p}: 1200 frames forced to 1 ms then raise it back to 1 at the full 960x540`,
    slow < 1 && fast === 1 && fastSide.width === 960 && fastSide.height === 540 && app[APP_SCALE] === 1,
    JSON.stringify({ slow, fast, fastSide })
  )
  loop.stop()

  // A queue that never finishes: the loop hands it framesInFlight frames and
  // then waits, rather than piling frames on a GPU that has not drawn them.
  const g = fakeGame()
  let asked = 0
  const held = createGfxLoop({
    ...g,
    workDone: () => {
      asked++
      return new Promise(() => undefined)
    },
  })
  for (let i = 0; i < 10; i++) {
    g.tick(i * STEP)
  }
  check(
    "gfx: nish/page/gfx's createGfxLoop with workDone draws framesInFlight (2) frames on a queue that never finishes, then counts each later turn as a wait",
    held.stats.frames === 2 && held.stats.waits === 8 && g.counts.draws === 2 && asked === 2,
    JSON.stringify({ stats: held.stats, draws: g.counts.draws, asked })
  )
  held.stop()
  workDoneChecks(check)
}

/** A fake module that asked for dynamic resolution, with the pass storage `hooks` reads. */
const dynamicGame = () => {
  const f = fakeGame()
  const storage = f.game.views().storage
  const app = storage.GFX_APP
  app[APP_WIDTH] = 960
  app[APP_HEIGHT] = 540
  app[APP_DYNAMIC] = 1
  app[APP_MIN_SCALE] = 0.25
  app[APP_MAX_SCALE] = 1
  storage.GFX_PASS_STATE = new Float64Array(32)
  storage.GFX_PASS_BINDS = new Float64Array(16)
  storage.GFX_PASS_PENDING = new Float64Array(256)
  storage.GFX_PASS_COMMANDS = new Float64Array(0)
  return { f, app }
}

/**
 * A `workDone` whose settles the check runs, in order, with no microtask
 * between: `settle(true)` resolves the oldest unsettled frame's work and
 * `settle(false)` rejects it; with none unsettled, it does nothing.
 */
const heldWork = () => {
  const pending = []
  return {
    pending,
    workDone: () => ({
      // biome-ignore lint/suspicious/noThenProperty: a thenable the loop settles on, as it would a promise.
      then: (onDone, onFail) => pending.push([onDone, onFail]),
    }),
    settle: (ok) => {
      // A turn that waited handed the GPU nothing to settle.
      if (pending.length === 0) {
        return
      }
      const [onDone, onFail] = pending.shift()
      // As a promise does, a settle with no handler for it runs nothing.
      const handler = ok ? onDone : onFail
      if (typeof handler === "function") {
        handler()
      }
    },
  }
}

/**
 * createGfxLoop's frames timed to `workDone`, over a fake clock: the scale
 * follows the GPU's time rather than the CPU's, a rejection frees its slot,
 * a frame queued behind another is charged from that one's settle, and
 * startGfx hands the loop the queue's onSubmittedWorkDone and stops on a
 * lost device.
 */
const workDoneChecks = (check) => {
  const p = "gfx: nish/page/gfx's createGfxLoop with workDone"
  {
    // Each frame's CPU part takes no time on the clock; its work settles
    // 100 ms later, past the 60 Hz budget.
    const { f, app } = dynamicGame()
    const w = heldWork()
    let clock = 0
    const loop = createGfxLoop({ ...f, hooks: true, workDone: w.workDone, now: () => clock })
    for (let i = 0; i < 60; i++) {
      f.tick(i * STEP)
      clock += 100
      w.settle(true)
    }
    const scale = loop.controller?.scale ?? 1
    check(
      `${p}: a timed controller lowers the scale below 1 when each frame's work settles 100 ms after its start on the clock`,
      scale < 1 && scale >= 0.25 && app[APP_SCALE] === scale && loop.stats.frames === 60,
      JSON.stringify({ scale, appScale: app[APP_SCALE], stats: loop.stats })
    )
    loop.stop()
  }
  {
    // Two frames in flight from t = 0: the first settles at 10 ms and the
    // second at 20 ms. The second was queued behind the first, so its time
    // is 10 ms, not the 20 ms since its start.
    const { f } = dynamicGame()
    const w = heldWork()
    let clock = 0
    const loop = createGfxLoop({ ...f, hooks: true, workDone: w.workDone, now: () => clock })
    f.tick(0)
    f.tick(STEP)
    clock = 10
    w.settle(true)
    clock = 20
    w.settle(true)
    const smoothed = loop.controller?.smoothedMs
    check(
      `${p}: a frame queued behind another is timed from that one's settle, so two 10 ms frames in flight read 10 ms, not 20`,
      loop.stats.frames === 2 && smoothed === 10,
      JSON.stringify({ smoothed, stats: loop.stats })
    )
    loop.stop()
  }
  {
    const f = fakeGame()
    const w = heldWork()
    const loop = createGfxLoop({ ...f, workDone: w.workDone })
    for (let i = 0; i < 10; i++) {
      f.tick(i * STEP)
      w.settle(false)
    }
    check(
      `${p}: a workDone that rejects frees its frame's slot, so ten turns each draw a frame and none waits`,
      loop.stats.frames === 10 && loop.stats.waits === 0 && f.counts.draws === 10 && w.pending.length === 0,
      JSON.stringify({ stats: loop.stats, draws: f.counts.draws })
    )
    loop.stop()
  }
  const source = fs.readFileSync(
    path.join(import.meta.dirname, "..", "..", "..", "runtime", "page-gfx.mjs"),
    "utf8"
  )
  // startGfx's code with its line comments taken out, so a comment cannot
  // satisfy a pin.
  const start = source.slice(source.indexOf("export const startGfx")).replace(/^\s*\/\/.*$/gm, "")
  const loopArg = /\bloop = createGfxLoop\(\{([\s\S]*?)\n {2}\}\);/.exec(start)?.[1] ?? ""
  check(
    "gfx: nish/page/gfx's startGfx hands its loop the device queue's onSubmittedWorkDone as workDone",
    /\bworkDone: \(\) => device\.queue\.onSubmittedWorkDone\(\),/.test(loopArg),
    "no `workDone: () => device.queue.onSubmittedWorkDone()` in startGfx's createGfxLoop({...})"
  )
  check(
    "gfx: nish/page/gfx's startGfx stops the game and calls onError when the device is lost, unless it stopped first",
    /Promise\.resolve\(device\.lost\)\s*\.then\(\(info\) => \{\s*if \(!stopped && info !== undefined\) \{\s*fail\(/.test(
      start
    ) && /const stop = \(\) => \{\s*if \(stopped\) \{\s*return;\s*\}\s*stopped = true;/.test(start),
    "no device.lost handler calling fail() unless stopped, or a stop() that does not set and test `stopped`"
  )
  check(
    "gfx: nish/page/gfx's startGfx reports an error through onError or the console even when stop() throws",
    /const fail = \(e\) => \{\s*try \{\s*stop\(\);\s*\} finally \{\s*if \(typeof options\.onError === "function"\) \{\s*options\.onError\(e\);\s*\} else \{\s*console\.error\(e\);/.test(
      start
    ) && /\.catch\(\(e\) => console\.error\(e\)\);/.test(start),
    "fail() does not report in a finally after stop(), or the device.lost handler swallows a throw"
  )
}

/** runtime/page-gfx.d.ts against a page using its exports, and the package that ships it. */
const typeChecks = ({ check, shown, root, buildDir }) => {
  const dir = path.join(buildDir, "page-gfx")
  fs.rmSync(dir, { recursive: true, force: true })
  fs.mkdirSync(dir, { recursive: true })
  fs.copyFileSync(path.join(root, "runtime", "page-gfx.d.ts"), path.join(dir, "nish-page-gfx.d.mts"))
  fs.copyFileSync(path.join(root, "runtime", "page-socket.d.ts"), path.join(dir, "page-socket.d.ts"))
  fs.copyFileSync(path.join(root, "runtime", "page-parts.d.ts"), path.join(dir, "page-parts.d.ts"))
  fs.writeFileSync(
    path.join(dir, "page.ts"),
    [
      'import { createGfxLoop, type GfxGame, GFX_RUN_WAIT_EVENTS, readSettings, startGfx } from "./nish-page-gfx.mjs"',
      "",
      "export const start = async (canvas: HTMLCanvasElement): Promise<number> => {",
      '  const game: GfxGame = await startGfx(canvas, "main.wasm", { onError: (e: unknown) => console.error(e), socket: { url: "/ws" } })',
      "  game.request()",
      "  game.stop()",
      "  const app = new Float64Array(16)",
      "  const mode: number = readSettings(app).mode === GFX_RUN_WAIT_EVENTS ? 1 : 0",
      "  const loop = createGfxLoop({",
      "    game: { views: () => ({ storage: { GFX_APP: app } }), draw: (alpha: number) => undefined },",
      "    requestFrame: (f: (nowMs: number) => void) => 0,",
      "  })",
      "  loop.request()",
      "  loop.stop()",
      "  return mode + loop.stats.frames + loop.settings.width",
      "}",
      "",
    ].join("\n")
  )
  const config = path.join(dir, "tsconfig.json")
  fs.writeFileSync(
    config,
    JSON.stringify({
      extends: path.join(root, "tsconfig.json"),
      compilerOptions: { lib: ["ES2022", "DOM"], skipLibCheck: true, noUnusedParameters: false },
      include: [],
      files: ["nish-page-gfx.d.mts", "page.ts"].map((f) => path.join(dir, f)),
    })
  )
  const typed = typeCheckProject(config, root)
  check("gfx: a page type-checks against runtime/page-gfx.d.ts", typed.ok, typed.output)

  const pack = spawnSync("npm", ["pack", "--dry-run", "--json", "--ignore-scripts"], {
    cwd: root,
    encoding: "utf8",
  })
  let packed = []
  try {
    packed = JSON.parse(pack.stdout)[0].files.map((f) => f.path)
  } catch {
    packed = []
  }
  check(
    "gfx: npm pack ships runtime/page-gfx.mjs and runtime/page-gfx.d.ts",
    packed.includes("runtime/page-gfx.mjs") && packed.includes("runtime/page-gfx.d.ts"),
    shown(pack)
  )
  const exported = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8")).exports["./page/gfx"]
  check(
    "gfx: package.json exports ./page/gfx with its types",
    exported?.types === "./runtime/page-gfx.d.ts" && exported?.default === "./runtime/page-gfx.mjs",
    JSON.stringify(exported)
  )
}

const PAGE_SCALE = 8

// Where scripts/fetch-gfx.sh installs SDL3 and wgpu-native, as tests/gfx.js finds it.
export const gfxPrefix = (root) => {
  const arch = { x64: "x86_64", arm64: "aarch64" }[os.arch()]
  const system = { linux: "linux", darwin: "macos" }[os.platform()]
  const platform = arch && system ? `${system}-${arch}` : null
  const prefix = process.env.NISH_GFX_PREFIX || (platform ? path.join(root, "build", "gfx", platform) : "")
  return prefix && fs.existsSync(path.join(prefix, "lib", "libwgpu_native.a")) ? prefix : null
}

/** examples/gfx/sprites.ts natively: its window entry links, and its game draws offscreen. */
const nativeChecks = (helpers) => {
  const { check, skip, shown, nish, root, buildDir } = helpers
  const prefix = gfxPrefix(root)
  if (prefix === null) {
    skip(
      "gfx: SDL3 and wgpu-native are not installed, so nish/gfx's native sprites are not built: run scripts/fetch-gfx.sh"
    )
    return
  }
  const dir = path.join(buildDir, "gfx-game")
  fs.rmSync(dir, { recursive: true, force: true })
  fs.mkdirSync(dir, { recursive: true })
  const linked = (file, out) =>
    spawnSync(nish, [file, "--link", out], {
      cwd: root,
      encoding: "utf8",
      env: { ...process.env, NISH_GFX_PREFIX: prefix },
      timeout: 300000,
    })
  const windowed = linked(path.join("examples", "gfx", "sprites.ts"), path.join(dir, "sprites"))
  check("gfx: examples/gfx/sprites.ts links natively", windowed.status === 0, shown(windowed))
  const starter = linked(path.join("examples", "game-starter", "native.ts"), path.join(dir, "game-starter"))
  check("gfx: examples/game-starter/native.ts links natively", starter.status === 0, shown(starter))
  starterChecks(helpers, prefix, dir)

  const exe = path.join(dir, "sprites-offscreen")
  const built = linked(path.join("tests", "gfx", "sprites-offscreen.ts"), exe)
  const ran = built.status === 0 ? spawnSync(exe, [], { encoding: "utf8", timeout: 120000 }) : built
  if (built.status === 0 && ran.status === 77) {
    skip(
      `gfx: no GPU adapter answered (${ran.stderr.trim()}), so examples/gfx/sprites.ts is not drawn natively`
    )
    return
  }
  check("gfx: tests/gfx/sprites-offscreen.ts links and runs to 0", ran.status === 0, shown(ran))
  const lines = ran.stdout.split("\n")
  check(
    "gfx: runApp offscreen on a fake 60 Hz clock draws 5 frames and runs 4 steps",
    lines.includes(SPRITE_FRAMES_LINE),
    ran.stdout
  )
  for (const [name, , , want] of SPRITE_PIXELS) {
    check(
      `gfx: examples/gfx/sprites.ts natively draws its ${name} pixel ${want}`,
      lines.includes(`${name} ${want}`),
      ran.stdout
    )
  }
  check(
    "gfx: runApp under GFX_RUN_WAIT_EVENTS offscreen draws one frame, waits out the other 4 turns, and runs no step",
    lines.includes(SPRITE_WAIT_LINE),
    ran.stdout
  )
}

// What tests/gfx/game-starter-offscreen.ts prints for examples/game-starter/game.ts's
// first frames: the parked ball on the paddle at x 160, and the gradient's top row.
const STARTER_LINES = [
  ["its frames", "frames 5 steps 4"],
  ["its paddle", "paddle 240,240,240,255"],
  ["its parked ball", "ball 255,208,64,255"],
  ["the gradient's top row", "corner 16,24,48,255"],
]

/** examples/game-starter/game.ts offscreen, and a mutant whose draw paints nothing. */
const starterChecks = (helpers, prefix, dir) => {
  const { check, skip, shown, nish, root } = helpers
  const exe = path.join(dir, "game-starter-offscreen")
  // The mutant links under --profile debug (demoKit's mutant), so the baseline does too.
  const built = spawnSync(
    nish,
    [path.join("tests", "gfx", "game-starter-offscreen.ts"), "--profile", "debug", "--link", exe],
    { cwd: root, encoding: "utf8", env: { ...process.env, NISH_GFX_PREFIX: prefix }, timeout: 300000 }
  )
  const ran = built.status === 0 ? spawnSync(exe, [], { encoding: "utf8", timeout: 120000 }) : built
  if (built.status === 0 && ran.status === 77) {
    skip(
      `gfx: no GPU adapter answered (${ran.stderr.trim()}), so examples/game-starter is not drawn natively`
    )
    return
  }
  check("gfx: tests/gfx/game-starter-offscreen.ts links and runs to 0", ran.status === 0, shown(ran))
  const lines = ran.stdout.split("\n")
  for (const [name, line] of STARTER_LINES) {
    check(`gfx: examples/game-starter natively draws ${name}: ${line}`, lines.includes(line), ran.stdout)
  }

  // The mutant: game.ts's draw paints nothing, so the frame keeps no paddle.
  const from = path.join(dir, "game-starter-mutant")
  fs.rmSync(from, { recursive: true, force: true })
  fs.mkdirSync(from, { recursive: true })
  const program = fs
    .readFileSync(path.join(root, "tests", "gfx", "game-starter-offscreen.ts"), "utf8")
    .replace('"../../examples/game-starter/game.ts"', '"./game.ts"')
  fs.writeFileSync(path.join(from, "main.ts"), program)
  fs.copyFileSync(path.join(root, "examples", "game-starter", "game.ts"), path.join(from, "game.ts"))
  const kit = demoKit(helpers, "game.js")
  const mutant = kit.mutant(
    "starter-draw",
    {
      from,
      program: "main.ts",
      target: "game.ts",
      edits: [["paint(BALL, SCORE, alpha)", "if (alpha < 0.0) { paint(BALL, SCORE, alpha) }"]],
    },
    { NISH_GFX_PREFIX: prefix }
  )
  const blank = mutant.exe === null ? null : kit.run(mutant.exe)
  const got = (blank?.stdout ?? "").split("\n")
  // A kill runs to 0 and draws its frames, so the paddle is missing because
  // draw painted nothing, not because the program died.
  check(
    "gfx: a mutant of examples/game-starter/game.ts whose draw paints nothing loses its paddle pixel",
    blank?.status === 0 && got.includes(STARTER_LINES[0][1]) && !got.includes(STARTER_LINES[1][1]),
    mutant.exe === null ? mutant.why : `status ${blank?.status}, got: ${got.join(" | ")}`
  )
  kit.done()
}

/** examples/gfx/sprites.ts for wasm32, drawn by nish/page/gfx in headless Chromium. */
const browserChecks = ({ has, check, skip, shown, nish, root, buildDir }) => {
  if (!has("clang") || !(has("wasm-ld") || has("wasm-ld-18"))) {
    skip("gfx: clang or wasm-ld not on PATH, so the browser sprites are not built")
    return
  }
  const dir = path.join(buildDir, "gfx-sprites-web")
  fs.rmSync(dir, { recursive: true, force: true })
  fs.mkdirSync(dir, { recursive: true })
  const compiled = spawnSync(
    nish,
    [
      path.join("examples", "gfx", "sprites.ts"),
      "--target",
      "wasm32",
      "--emit-dts",
      path.join(dir, "main.d.ts"),
      "-o",
      `${dir}${path.sep}`,
    ],
    { cwd: root, encoding: "utf8" }
  )
  const lls = compiled.status === 0 ? fs.readdirSync(dir).filter((f) => f.endsWith(".ll")) : []
  const linked =
    compiled.status === 0
      ? spawnSync(
          "bash",
          [
            path.join(root, "scripts", "build.sh"),
            ...lls.map((f) => path.join(dir, f)),
            path.join(root, "runtime", "runtime-wasm.c"),
            "-o",
            path.join(dir, "main.wasm"),
            "--profile",
            "wasm-host",
          ],
          { cwd: root, encoding: "utf8" }
        )
      : compiled
  check(
    "gfx: examples/gfx/sprites.ts builds for wasm32 with its loader",
    linked.status === 0 &&
      fs.existsSync(path.join(dir, "main.wasm")) &&
      fs.existsSync(path.join(dir, "main.mjs")),
    shown(linked)
  )
  if (linked.status !== 0) {
    return
  }
  const read = spawnSync(process.execPath, [path.join(root, "tests", "gfx", "chromium.js"), dir, "--gfx"], {
    cwd: root,
    encoding: "utf8",
    timeout: 180000,
    // The frame's pixels come back as JSON, about 3 MB of it.
    maxBuffer: 64 * 1024 * 1024,
  })
  let answer = null
  try {
    answer = JSON.parse(read.stdout)
  } catch {
    answer = { error: shown(read) }
  }
  if (answer.skip !== undefined) {
    skip(`gfx: ${answer.skip}, so the browser sprites are not drawn`)
    return
  }
  if (answer.adapter === false) {
    skip("gfx: no GPU adapter answered (Chromium's WebGPU), so the browser sprites are not drawn")
    return
  }
  const pixels = answer.pixels ?? []
  const detail = JSON.stringify({ ...answer, pixels: pixels.length })
  check(
    "gfx: nish/page/gfx runs examples/gfx/sprites.ts's start, then its frames, with no device error",
    answer.error === undefined &&
      answer.running === true &&
      answer.stats?.frames >= 3 &&
      answer.errors?.length === 0 &&
      answer.failures?.length === 0 &&
      answer.settings?.width === 512 &&
      answer.settings?.height === 512,
    detail
  )
  if (answer.width !== 512 || pixels.length !== 512 * 512 * 4) {
    check("gfx: Chromium reads the browser sprites' frame back", false, detail)
    return
  }
  for (const [name, x, y, want] of SPRITE_PIXELS) {
    const at = (y * PAGE_SCALE * 512 + x * PAGE_SCALE) * 4
    const got = pixels.slice(at, at + 4).join(",")
    check(`gfx: examples/gfx/sprites.ts in the browser draws its ${name} pixel ${want}`, got === want, got)
  }
}

// What tests/gfx/bounds.ts prints, one line a staging bound.
const BOUNDS_LINES = [
  [
    "the input ring takes 256 of 300 key records, refusing the rest whole, and one read empties it",
    "ring taken 256 read 256 again 0",
  ],
  ["gfxPushWindowEvent refuses a window record shorter than 10 words", "window short 0"],
  [
    "GfxInput.touch and GfxInput.pad answer null below 0 and past the last slot, and a slot in range",
    "slots touch 111 pad 111",
  ],
  ["eleven fingers down fill the 10 touch slots and the eleventh is not kept", "touches down 10"],
  [
    "a pad record naming pad 4 or -1, button 15 or -1, or axis 6 is dropped, and one in range is kept",
    "pads connected 1 buttons 16384 axis 1",
  ],
  [
    "with the input ring full, a window quit and resize still reach the next read, and the key, mouse, touch and pad button releases the ring refuses are kept",
    "full ring quit 1 size 320x200 kept 1111 still down 11",
  ],
  [
    "the releases a full ring refused arrive at the read after it: the key is up, the mouse release is an event, the finger is gone and the still-connected pad's button is up",
    "released key 1 mouse 1 touches 0 pad 10",
  ],
  [
    "a pad unplugged and plugged in on a full ring reads connected after the next read, and one unplugged on a full ring reads connected with its button down, then gone",
    "replug kept 11 pad 10 unplug kept 1 pad 18 00",
  ],
  ["a native key down SDL marks as a repeat reads ACTION_REPEAT, and a first one ACTION_PRESS", "repeat 11"],
  [
    "gfxAddTexture refuses a side of 0 or 4097 and a byte count not width*height*4, gives ids 1 to 255, and refuses the 257th texture",
    "textures refused -1 -1 -1 first 1 last 255 full -1",
  ],
  ["gfxUpdateTexture refuses id 0, id 256 and bytes of another size", "update 1000"],
  [
    "gfxPresent and gfxPresentPixels take 1 to 960 by 1 to 540 and no side past the window: an 800x400 window takes an 800x400 buffer and refuses 801x1, 1x401, a side of 0 and a buffer shorter than the size",
    "present 100 window 1100010",
  ],
  [
    "a SpriteBatch stages 16384 sprites and drops the 16385th, and drops a sprite of texture -1 or 256",
    "sprites staged 16384 dropped 1 texture 00 count 0",
  ],
]

/** tests/gfx/bounds.ts: std/gfx's staging bounds, with no GPU and no window. */
const boundsChecks = ({ has, check, skip, shown, nish, root, buildDir }) => {
  if (!has("clang")) {
    skip(
      "gfx: clang is not on PATH, so tests/gfx/bounds.ts is not built and std/gfx's staging bounds are not checked"
    )
    return
  }
  const dir = path.join(buildDir, "gfx-bounds")
  fs.rmSync(dir, { recursive: true, force: true })
  fs.mkdirSync(dir, { recursive: true })
  const exe = path.join(dir, "bounds")
  const linked = spawnSync(nish, [path.join("tests", "gfx", "bounds.ts"), "--link", exe], {
    cwd: root,
    encoding: "utf8",
  })
  const ran = linked.status === 0 ? spawnSync(exe, [], { encoding: "utf8", timeout: 30000 }) : linked
  check("gfx: tests/gfx/bounds.ts links and runs to 0", ran.status === 0, shown(ran))
  const lines = (ran.stdout ?? "").split("\n")
  for (const [rule, line] of BOUNDS_LINES) {
    check(
      `gfx: nish/gfx's staging bounds hold: ${rule}`,
      lines.includes(line),
      `want ${line}\ngot: ${lines.join(" | ")}`
    )
  }
}

// A ring of `cap` records the test can fill and empty, and the input over it.
const keptRig = (canvas) => {
  const words = []
  const rig = { words, cap: 64, records: () => [] }
  const ring = { free: () => rig.cap * 7 - words.length, push: (w) => words.push(w) }
  rig.input = createGfxInput({ ring, canvas, size: () => [640, 360] })
  rig.full = () => {
    rig.cap = words.length / 7
  }
  rig.drain = () => {
    words.length = 0
    rig.cap = 64
  }
  rig.records = () => {
    const out = []
    for (let k = 0; k < words.length; k += 7) {
      out.push(words.slice(k, k + 7).join(","))
    }
    return out
  }
  return rig
}

// With a pad list in navigator for the call.
const withPads = (list, f) => {
  const before = Object.getOwnPropertyDescriptor(globalThis, "navigator")
  Object.defineProperty(globalThis, "navigator", { value: { getGamepads: () => list }, configurable: true })
  try {
    f()
  } finally {
    if (before === undefined) {
      delete globalThis.navigator
    } else {
      Object.defineProperty(globalThis, "navigator", before)
    }
  }
}

// A pointer event's client position.
const at = (x, y) => ({ clientX: x, clientY: y })

// What a full ring refuses and nish/page/gfx keeps: each release path and the
// resize, sent at the next flush; and the pads, read again at the next poll.
const keptReleaseChecks = (check, canvas) => {
  {
    const r = keptRig(canvas)
    r.input.pointerDown({ pointerType: "mouse", pointerId: 1, button: 0, ...at(3, 4) })
    r.drain()
    r.full()
    r.input.pointerUp({ pointerType: "mouse", pointerId: 1, button: 0, ...at(5, 6) })
    const whileFull = r.words.length
    r.drain()
    r.input.flush()
    const got = r.records()
    check(
      "gfx: nish/page/gfx keeps a mouse release a full ring refused and sends it at the next flush",
      whileFull === 0 && JSON.stringify(got) === JSON.stringify(["2,1,0,0,3,5,6"]),
      `while full ${whileFull} flushed ${JSON.stringify(got)}`
    )
  }
  {
    const r = keptRig(canvas)
    r.input.pointerDown({ pointerType: "touch", pointerId: 5, ...at(7, 8) })
    r.drain()
    r.full()
    r.input.pointerUp({ pointerType: "touch", pointerId: 5, ...at(9, 10) })
    r.drain()
    r.input.flush()
    const got = r.records()
    check(
      "gfx: nish/page/gfx keeps a touch release a full ring refused and sends it at the next flush",
      JSON.stringify(got) === JSON.stringify(["16,0,0,0,3,9,10"]),
      JSON.stringify(got)
    )
  }
  {
    const r = keptRig(canvas)
    r.input.pointerDown({ pointerType: "mouse", pointerId: 1, button: 0, ...at(1, 1) })
    r.input.pointerDown({ pointerType: "mouse", pointerId: 1, button: 2, ...at(2, 2) })
    r.drain()
    r.full()
    r.input.pointerCancel({ pointerType: "mouse", pointerId: 1 })
    r.drain()
    r.input.flush()
    const got = r.records()
    check(
      "gfx: nish/page/gfx keeps the mouse releases a pointercancel made into a full ring and sends them at the next flush",
      JSON.stringify(got) === JSON.stringify(["2,1,0,0,3,1,1", "2,3,0,0,3,2,2"]),
      JSON.stringify(got)
    )
  }
  {
    const r = keptRig(canvas)
    r.full()
    r.input.pointerDown({ pointerType: "touch", pointerId: 9, ...at(1, 1) })
    r.drain()
    r.input.pointerMove({ pointerType: "touch", pointerId: 9, ...at(2, 2) })
    r.input.pointerDown({ pointerType: "touch", pointerId: 10, ...at(3, 3) })
    const got = r.records()
    check(
      "gfx: nish/page/gfx gives a finger its touch id only once its press is in the ring",
      JSON.stringify(got) === JSON.stringify(["16,0,0,0,1,3,3"]),
      JSON.stringify(got)
    )
  }
  {
    const r = keptRig(canvas)
    r.input.pointerDown({ pointerType: "touch", pointerId: 4, ...at(1, 1) })
    r.drain()
    r.full()
    r.input.pointerUp({ pointerType: "touch", pointerId: 4, ...at(2, 2) })
    r.drain()
    r.input.pointerDown({ pointerType: "touch", pointerId: 6, ...at(5, 5) })
    const got = r.records()
    check(
      "gfx: nish/page/gfx sends a touch release a full ring refused before a second finger's press takes the freed id",
      JSON.stringify(got) === JSON.stringify(["16,0,0,0,3,2,2", "16,0,0,0,1,5,5"]),
      JSON.stringify(got)
    )
  }
  {
    const r = keptRig(canvas)
    r.input.keyDown({ key: "a", code: "KeyA" })
    r.input.pointerDown({ pointerType: "mouse", pointerId: 1, button: 0, ...at(1, 1) })
    r.input.pointerDown({ pointerType: "touch", pointerId: 3, ...at(4, 4) })
    r.input.pointerMove({ pointerType: "touch", pointerId: 3, ...at(6, 7) })
    r.drain()
    r.full()
    r.input.focus(false)
    const whileFull = r.words.length
    r.drain()
    r.input.flush()
    const got = r.records()
    check(
      "gfx: nish/page/gfx's blur releases every held key, mouse button and touch, and keeps those a full ring refused for the next flush",
      whileFull === 0 &&
        got.length === 3 &&
        got[0].startsWith("1,") &&
        got[0].split(",")[4] === "3" &&
        got[1] === "2,1,0,0,3,1,1" &&
        got[2] === "16,0,0,0,3,6,7",
      `while full ${whileFull} flushed ${JSON.stringify(got)}`
    )
  }
  {
    const r = keptRig(canvas)
    r.full()
    r.input.resize(100, 50)
    r.input.resize(200, 80)
    r.drain()
    r.input.flush()
    const got = r.records()
    check(
      "gfx: nish/page/gfx keeps the newest resize a full ring refused and sends it once at the next flush",
      JSON.stringify(got) === JSON.stringify(["5,0,0,0,0,200,80"]),
      JSON.stringify(got)
    )
  }
  {
    const r = keptRig(canvas)
    const pad = { connected: true, buttons: [{ pressed: true }], axes: [0, 0, 0, 0] }
    r.full()
    withPads([pad], () => r.input.pollPads())
    const whileFull = r.words.length
    r.drain()
    withPads([pad], () => r.input.pollPads())
    const got = r.records()
    check(
      "gfx: nish/page/gfx reads again at the next poll a pad change a full ring refused",
      whileFull === 0 && JSON.stringify(got) === JSON.stringify(["19,0,0,0,1,0,0", "17,0,0,0,1,0,0"]),
      `while full ${whileFull} next poll ${JSON.stringify(got)}`
    )
  }
  {
    const r = keptRig(canvas)
    const pad = { connected: true, buttons: [], axes: [0, 0, 0, 0] }
    withPads([pad], () => r.input.pollPads())
    r.drain()
    r.full()
    pad.buttons = [{ pressed: true }]
    withPads([pad], () => r.input.pollPads())
    r.drain()
    withPads([pad], () => r.input.pollPads())
    const got = r.records()
    check(
      "gfx: nish/page/gfx reads again at the next poll a pad button a full ring refused on a pad it holds",
      JSON.stringify(got) === JSON.stringify(["17,0,0,0,1,0,0"]),
      JSON.stringify(got)
    )
  }
  {
    const r = keptRig(canvas)
    r.input.keyDown({ key: "a", code: "KeyA" })
    r.drain()
    r.full()
    r.input.keyUp({ key: "a", code: "KeyA" })
    r.drain()
    r.cap = 1
    r.input.pointerMove({ pointerType: "mouse", pointerId: 1, ...at(2, 2) })
    const got = r.records()
    check(
      "gfx: nish/page/gfx sends a kept release ahead of a later record, which waits behind it",
      got.length === 1 && got[0].startsWith("1,") && got[0].split(",")[4] === "3",
      JSON.stringify(got)
    )
  }
  const leak = spawnSync(process.execPath, [path.join(import.meta.dirname, "..", "start-leak.mjs")], {
    encoding: "utf8",
  })
  check(
    "gfx: nish/page/gfx's startGfx destroys the device it asked for when the canvas fails before the game runs, and rethrows",
    leak.status === 0 &&
      leak.stdout.trim() === JSON.stringify({ destroyed: 1, message: "no webgpu context" }),
    `exit ${leak.status} ${leak.stdout}${leak.stderr}`
  )
}

// nish/page/gfx's own bounds on what the module and the browser hand it:
// the frame's runs, the input ring, the touch ids and the pads, each over
// a stand-in ring, canvas and navigator.
const pageBoundsChecks = (check) => {
  const kept = frameRuns([7, 0, 0, 1, -1, 0, 1, 256, 0, 1, 1, -1, 1, 1, 0, 0, 1, 16383, 2, 1, 16383, 1])
  // A count of 9999 over five words: a read past the end is counted, not
  // only answered undefined.
  let past = 0
  const words5 = [9999, 0, 0, 1, 2]
  const shortRuns = new Proxy(words5, {
    get: (t, k) => {
      if (typeof k === "string" && /^[0-9]+$/.test(k) && Number(k) >= t.length) {
        past++
      }
      return Reflect.get(t, k)
    },
  })
  const short = frameRuns(shortRuns)
  check(
    "gfx: nish/page/gfx's frameRuns keeps a run only with a texture 0 to 255, a first of 0 or above, a count above 0 and an end within 16384, and reads no word past its array",
    JSON.stringify(kept) ===
      JSON.stringify({
        runs: [
          [0, 0, 1],
          [1, 16383, 1],
        ],
        instances: 16384,
      }) &&
      JSON.stringify(short) === JSON.stringify({ runs: [[0, 0, 1]], instances: 1 }) &&
      past === 0,
    `${JSON.stringify(kept)} ${JSON.stringify(short)} past ${past}`
  )

  // A ring of 14 words: two records of 7.
  const words = []
  let cap = 14
  const ring = { free: () => cap - words.length, push: (w) => words.push(w) }
  const canvas = {
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 640, height: 360 }),
    setPointerCapture: () => undefined,
  }
  const input = createGfxInput({ ring, canvas, size: () => [640, 360] })
  input.keyDown({ key: "a", code: "KeyA" })
  input.keyDown({ key: "b", code: "KeyB" })
  input.keyDown({ key: "c", code: "KeyC" })
  const full = words.length
  input.keyUp({ key: "a", code: "KeyA" })
  const whileFull = words.length
  words.length = 0
  input.flush()
  const released = words.length === 7 && words[4] === 3
  check(
    "gfx: nish/page/gfx's input drops a record a full ring cannot take whole, and sends a release it dropped before the next frame",
    full === 14 && whileFull === 14 && released,
    `full ${full} while full ${whileFull} flushed ${JSON.stringify(words)}`
  )

  keptReleaseChecks(check, canvas)

  words.length = 0
  cap = 7 * 20
  for (let i = 0; i < 11; i++) {
    input.pointerDown({ pointerType: "touch", pointerId: 100 + i, clientX: i, clientY: i })
  }
  const ids = []
  for (let k = 0; k < words.length; k += 7) {
    ids.push(words[k + 1])
  }
  check(
    "gfx: nish/page/gfx gives ten fingers touch ids 0 to 9 and the eleventh no record",
    JSON.stringify(ids) === JSON.stringify([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]),
    JSON.stringify(ids)
  )

  words.length = 0
  cap = 7 * 200
  const pad = { connected: true, buttons: [], axes: [7, -7, 0.5, 0] }
  const before = Object.getOwnPropertyDescriptor(globalThis, "navigator")
  Object.defineProperty(globalThis, "navigator", {
    value: { getGamepads: () => [pad, pad, pad, pad, pad, pad] },
    configurable: true,
  })
  try {
    input.pollPads()
  } finally {
    if (before === undefined) {
      delete globalThis.navigator
    } else {
      Object.defineProperty(globalThis, "navigator", before)
    }
  }
  const padsSeen = new Set()
  const axes = []
  for (let k = 0; k < words.length; k += 7) {
    padsSeen.add(words[k + 1])
    if (words[k] === 18 && words[k + 1] === 0) {
      axes.push(words[k + 5])
    }
  }
  check(
    "gfx: nish/page/gfx reads pads 0 to 3 only, and holds an axis to -32767 to 32767",
    JSON.stringify([...padsSeen]) === JSON.stringify([0, 1, 2, 3]) &&
      JSON.stringify(axes) === JSON.stringify([32767, -32767, 16384]),
    `pads ${JSON.stringify([...padsSeen])} axes ${JSON.stringify(axes)}`
  )
}

/** WP89 S8: `runGfxChecks` calls this with tests/run.js's helpers. */
// biome-ignore lint/style/noDefaultExport: tests/gfx.js calls each checks module's default export.
export default (helpers) => {
  clockChecks(helpers)
  boundsChecks(helpers)
  pageBoundsChecks(helpers.check)
  loopChecks(helpers.check)
  scaleLoopChecks(helpers.check)
  typeChecks(helpers)
  nativeChecks(helpers)
  browserChecks(helpers)
}
