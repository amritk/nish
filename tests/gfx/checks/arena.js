// WP101 S7's checks: examples/gfx/demos/arena.ts, the neon twin-stick
// shooter. Its 16x9 runs drive the action map as each device would, keys,
// a pad, the touch sticks and keys with the focus lost, and read the score,
// the ship's place, the device last read, the rumbles, the sounds and the
// pauses off its --held line. The bot plays 3600 steps with no window and
// must keep its lives, and 3600 frames of it must draw every sprite under
// GFX_MAX_SPRITES. A 320x180 frame on a fixed clock is matched as a 64x36
// grid against tests/gfx/grids/arena.txt, which a build whose floor lights
// blend by GFX_BLEND_NONE or GFX_BLEND_ADD for GFX_BLEND_ALPHA must miss, and
// examples/gfx/demos/web/arena.ts built for wasm32 and drawn in headless
// Chromium at the same size and step must give the same pixels. Each check
// reads the program's printed lines and exit status, never a tool's
// message. docs/security/gfx.md cites each check by its exact name.
import fs from "node:fs"
import path from "node:path"
import { spawnSync } from "node:child_process"
import { demoKit } from "../demo-kit.js"
import { gridDifference, parseGrid, readGrid } from "../grid.js"
import { gfxPrefix } from "./game.js"

const DEMOS = path.join("examples", "gfx", "demos")
const DEMO = path.join(DEMOS, "arena.ts")

// The behaviour runs: 120 frames at 16x9, one step a frame under --drive.
const BEHAVIOUR = ["--offscreen", "--size", "16x9", "--held"]

// The tall run: the behaviour run's window held upright, as a phone's is.
const TALL_SIZE = { w: 9, h: 16 }
const TALL = ["--offscreen", "--size", `${TALL_SIZE.w}x${TALL_SIZE.h}`, "--held"]

// Where arenaReset puts the ship: the arena's middle, 800 by 450.
const HOME = { x: 400, y: 225 }

// The devices the action map reports: keys, the mouse, a pad, a finger.
const DEVICE = { keys: 1, mouse: 2, pad: 3, touch: 4 }

// What the keys drive scores in 120 steps, and the pad drive, whose pad is
// unplugged at step 90 and so pauses the last 30.
const KEYS_SCORE = 150
const PAD_SCORE = 150
const PAD_PAUSED = 30
// The focus drive loses the focus at step 40, so 80 of 120 steps pause.
const FOCUS_PAUSED = 80
const FOCUS_LOST = 40

// Where arena-run.ts's drive reads what the platform sent, and that read with
// a window's focus lost and found again pushed first at step 20, as a real
// window may at any frame: it lets go of the keys and the mouse button.
const DRIVE_READ = "  const was = gfxReadInput()\n"
const DRIVE_READ_BLINK =
  "  if (t === 20.0) {\n" +
  "    gfxPushInput(EVENT_FOCUS, 0, 0, 0, 0, 0, 0)\n" +
  "    gfxPushInput(EVENT_FOCUS, 1, 0, 0, 0, 0, 0)\n" +
  "  }\n" +
  DRIVE_READ

// The step arena-run.ts skips while paused, and that step with its return
// cut, so a paused step runs the game on.
const PAUSE_RETURN = "HELD[H_PAUSED_STEPS] = HELD[H_PAUSED_STEPS] + 1.0\n    return\n"
const PAUSE_NO_RETURN = "HELD[H_PAUSED_STEPS] = HELD[H_PAUSED_STEPS] + 1.0\n"

// The bot's pinned round: 3600 steps (a minute at 60 a second) with no
// window, its score and wave, and every life kept.
const BOT_STEPS = 3600
const BOT_SCORE = 12500
const BOT_WAVE = 11
const LIVES = 3

// nish/gfx's SpriteBatch cap (std/gfx/sprites.ts): a batch past it drops sprites.
const GFX_MAX_SPRITES = 16384

// The fixed-clock frame: 2 seconds of steps held, at the compare's size,
// read as a grid and as raw pixels. A device's rounding moves a cell's mean
// by less than TOLERANCE.
const FRAME = [
  "--offscreen",
  "--size",
  "320x180",
  "--time",
  "2",
  "--frames",
  "3",
  "--grid",
  "--pixels",
  "--held",
]
const TOLERANCE = 4

// The light pipeline's blend, and the two it must not be.
const BLEND = "GFX_FORMAT_SCENE, GFX_BLEND_ALPHA))"
const BLEND_MUTANTS = [
  ["none", "GFX_BLEND_NONE", "GFX_FORMAT_SCENE, 0))"],
  ["add", "GFX_BLEND_ADD", "GFX_FORMAT_SCENE, 2))"],
]

// The browser against the native frame. Sparks are 2.5 world units and a
// shot's core a pixel or two at 320x180, and SwiftShader and a native adapter
// cover and filter them differently, so one channel of a spark, a shot's core
// or a glow's edge may differ by up to COMPARE_TOLERANCE (a shot's core 99
// apart, measured); past that is a different frame. A frame a step apart, or
// drawn at the wrong view, moves thousands of pixels by more than 8 (3056,
// measured, against 33 for the same step), so at most NEAR_MOST may.
const COMPARE_TOLERANCE = 128
const NEAR = 8
const NEAR_MOST = 64

// The page's edits for the compare: its clock fixed at the native frame's
// 2 seconds, and its view the canvas's 320x180, since the check's page has
// no ResizeObserver to tell it the canvas's size.
const PAGE_EDITS = [
  ["arenaRunClock(app.stepsPerSecond, -1.0)", "arenaRunClock(app.stepsPerSecond, 2.0)"],
  ["const PAGE_WIDTH: i32 = 960", "const PAGE_WIDTH: i32 = 320"],
  ["const PAGE_HEIGHT: i32 = 540", "const PAGE_HEIGHT: i32 = 180"],
]

/** The --held line a run printed, parsed, or null. */
const heldOf = (ran) => {
  const line = (ran.stdout ?? "").split("\n").find((l) => l.startsWith('{"score"'))
  try {
    return line ? JSON.parse(line) : null
  } catch {
    return null
  }
}

/** The grid rows a --grid run printed: the 36 lines after its --held line. */
const gridOf = (ran) => {
  const lines = (ran.stdout ?? "").split("\n")
  const at = lines.findIndex((l) => l.startsWith('{"score"'))
  return at < 0 ? "" : `${lines.slice(at + 1, at + 37).join("\n")}\n`
}

/** The RGBA bytes a --pixels run printed as its last line. */
const pixelsOf = (ran) => {
  const lines = (ran.stdout ?? "").trim().split("\n")
  return [...Buffer.from(lines[lines.length - 1] ?? "", "base64")]
}

/** Whether a grid's text is 64x36 cells, so a miss is its colours and not its shape. */
const whole = (text) => {
  const rows = parseGrid(text)
  return rows.length === 36 && rows.every((row) => row.length === 64)
}

/**
 * The fields of two --held lines that differ, but soundsPlayed: the mixer's
 * count of what reached the audio device, which no step reads.
 */
const heldDiffers = (a, b) =>
  a === null || b === null ? ["--held"] : Object.keys(a).filter((k) => k !== "soundsPlayed" && a[k] !== b[k])

/** Whether the ship left the arena's middle, by more than 10 pixels. */
const moved = (h) => h !== null && Math.hypot(h.shipX - HOME.x, h.shipY - HOME.y) > 10

/** The four drives, the pause's mutant, the bot's round and its long run. Answers whether a GPU answered. */
const behaviourChecks = ({ check, skip, shown }, kit, exe, env) => {
  const frames = kit.frames(120)
  const run = (drive) => {
    const ran = kit.run(exe, [...BEHAVIOUR, "--frames", `${frames}`, "--drive", drive])
    return { ran, h: heldOf(ran) }
  }
  const keys = run("keys")
  if (keys.ran.status === 77) {
    skip(
      `gfx: no GPU adapter answered (${keys.ran.stdout.trim()}), so examples/gfx/demos/arena.ts is not drawn`
    )
    return false
  }
  const { ran: k, h: kh } = keys
  check(
    `gfx: arena.ts driven by keys and the mouse for 120 frames reads the keys, moves the ship and scores ${KEYS_SCORE}`,
    k.status === 0 &&
      kh !== null &&
      kh.steps === frames &&
      kh.device === DEVICE.keys &&
      moved(kh) &&
      kh.shipX > HOME.x &&
      kh.shipY > HOME.y &&
      kh.score === KEYS_SCORE,
    shown(k)
  )
  // A second keys run, and one whose window blinks its focus at step 20,
  // must agree with the first field for field: the drive fixes every input
  // the step reads, whatever the platform sends.
  const { ran: k2, h: kh2 } = run("keys")
  const again = heldDiffers(kh, kh2)
  check(
    "gfx: arena.ts driven by keys twice gives the same --held line, but the sounds the device played",
    k2.status === 0 && again.length === 0,
    `differs in ${again.join(", ")}\n${shown(k2)}`
  )
  const blink = kit.mutant(
    "focus-blink",
    { from: DEMOS, program: "arena.ts", target: "arena-run.ts", edits: [[DRIVE_READ, DRIVE_READ_BLINK]] },
    env
  )
  const blinked =
    blink.exe === null ? null : kit.run(blink.exe, [...BEHAVIOUR, "--frames", `${frames}`, "--drive", "keys"])
  const blinkDiffers = blinked === null ? ["--held"] : heldDiffers(kh, heldOf(blinked))
  check(
    "gfx: arena.ts driven by keys gives the same --held line when the window loses and regains its focus at step 20",
    blinked !== null && blinked.status === 0 && blinkDiffers.length === 0,
    blinked === null ? blink.why : `differs in ${blinkDiffers.join(", ")}\n${shown(blinked)}`
  )
  const { ran: p, h: ph } = run("pad")
  check(
    `gfx: arena.ts driven by pad 0's sticks moves the ship through the action map and scores ${PAD_SCORE}, each kill asking the pad to rumble and asking its explosion sound, and the pad unplugged pauses the last ${PAD_PAUSED} steps`,
    p.status === 0 &&
      ph !== null &&
      ph.device === DEVICE.pad &&
      moved(ph) &&
      ph.shipX > HOME.x &&
      ph.score === PAD_SCORE &&
      ph.rumbles === PAD_SCORE / 50 &&
      ph.killSounds === PAD_SCORE / 50 &&
      ph.soundsPlayed > 0 &&
      ph.pauses === 1 &&
      ph.pausedSteps === PAD_PAUSED,
    shown(p)
  )
  const { ran: t, h: th } = run("touch")
  check(
    "gfx: arena.ts driven by the two on-screen touch sticks moves the ship through the action map",
    t.status === 0 &&
      th !== null &&
      th.device === DEVICE.touch &&
      moved(th) &&
      th.shipY > HOME.y &&
      th.botSteps === 0,
    shown(t)
  )
  // A phone held upright: the same touch drive in a window taller than wide
  // must leave both sticks' rings wholly on screen, so neither thumb's ring
  // runs off an edge.
  const tall = kit.run(exe, [...TALL, "--frames", `${frames}`, "--drive", "touch"])
  const tl = heldOf(tall)
  check(
    "gfx: arena.ts driven by the touch sticks in a 9x16 window keeps both sticks' rings inside the window",
    tall.status === 0 &&
      tl !== null &&
      tl.device === DEVICE.touch &&
      moved(tl) &&
      tl.stickLeft >= 0 &&
      tl.stickRight <= TALL_SIZE.w &&
      tl.stickFoot <= TALL_SIZE.h,
    shown(tall)
  )
  const { ran: f, h: fh } = run("focus")
  check(
    `gfx: arena.ts losing the focus at step 40 pauses, and skips the last ${FOCUS_PAUSED} of 120 steps`,
    f.status === 0 && fh !== null && fh.pauses === 1 && fh.paused === 1 && fh.pausedSteps === FOCUS_PAUSED,
    shown(f)
  )
  // The game as the first paused step found it, read in the same run: a
  // paused step that ran the game on would leave it elsewhere by step 120.
  check(
    `gfx: arena.ts paused by the lost focus leaves the game as it was at step ${FOCUS_LOST}: the score, the ship's place and the game's ${FOCUS_LOST} steps`,
    f.status === 0 &&
      fh !== null &&
      fh.pauses === 1 &&
      fh.gameSteps === FOCUS_LOST &&
      fh.score === fh.pauseScore &&
      fh.shipX === fh.pauseShipX &&
      fh.shipY === fh.pauseShipY,
    shown(f)
  )
  const unpaused = kit.mutant(
    "pause-steps",
    { from: DEMOS, program: "arena.ts", target: "arena-run.ts", edits: [[PAUSE_RETURN, PAUSE_NO_RETURN]] },
    env
  )
  const ranOn =
    unpaused.exe === null
      ? null
      : kit.run(unpaused.exe, [...BEHAVIOUR, "--frames", `${frames}`, "--drive", "focus"])
  const rh = ranOn === null ? null : heldOf(ranOn)
  check(
    `gfx: an arena.ts whose paused step does not return runs the game past step ${FOCUS_LOST} with the focus lost`,
    ranOn !== null && ranOn.status === 0 && rh !== null && rh.pauses === 1 && rh.gameSteps > FOCUS_LOST,
    ranOn === null ? unpaused.why : shown(ranOn)
  )

  // The bot's play with pad 0 plugged in: its kills shake no one's hands.
  const botPad = kit.run(exe, [...BEHAVIOUR, "--frames", `${frames}`, "--drive", "pad", "--bot"])
  const bp = heldOf(botPad)
  check(
    "gfx: arena.ts's bot playing with pad 0 connected kills and asks the pad for no rumble",
    botPad.status === 0 && bp !== null && bp.botSteps > 0 && bp.killSounds > 0 && bp.rumbles === 0,
    shown(botPad)
  )
  const bot = kit.run(exe, ["--steps", `${BOT_STEPS}`, "--bot"])
  const b = heldOf(bot)
  check(
    `gfx: arena.ts's bot plays ${BOT_STEPS} steps to wave ${BOT_WAVE} and ${BOT_SCORE} points with all ${LIVES} lives`,
    bot.status === 0 &&
      b !== null &&
      b.botSteps === BOT_STEPS &&
      b.score === BOT_SCORE &&
      b.wave === BOT_WAVE &&
      b.lives === LIVES &&
      b.rounds === 0,
    shown(bot)
  )

  const long = kit.frames(BOT_STEPS, { long: true })
  const drawn = kit.run(exe, [...BEHAVIOUR, "--frames", `${long}`, "--drive", "keys", "--bot"])
  const d = heldOf(drawn)
  check(
    `gfx: over ${long} frames of the bot, every arena.ts frame draws fewer than GFX_MAX_SPRITES (${GFX_MAX_SPRITES}) sprites and drops none`,
    drawn.status === 0 &&
      d !== null &&
      d.steps === long &&
      d.spritesMost > 0 &&
      d.spritesMost < GFX_MAX_SPRITES &&
      d.dropped === 0,
    shown(drawn)
  )
  return true
}

/** The fixed-clock frame against its golden, and each blend mutant against it. Answers the frame's pixels. */
const frameChecks = ({ check, shown }, kit, exe, env) => {
  const ran = kit.run(exe, FRAME)
  const h = heldOf(ran)
  const miss = ran.status === 0 ? kit.grid("arena", gridOf(ran), TOLERANCE) : "the run failed"
  check(
    "gfx: arena.ts's frame of 2 held seconds at 320x180, its floor lit through GFX_BLEND_ALPHA lights, matches tests/gfx/grids/arena.txt as a 64x36 grid",
    miss === null && h !== null && h.lights > 0 && h.dropped === 0,
    miss === null ? shown(ran) : `${miss}\n${shown(ran)}`
  )
  for (const [name, blend, to] of BLEND_MUTANTS) {
    const mutant = kit.mutant(
      `blend-${name}`,
      { from: DEMOS, program: "arena.ts", target: "arena-draw.ts", edits: [[BLEND, to]] },
      env
    )
    const missed = mutant.exe === null ? null : kit.run(mutant.exe, FRAME)
    // Read against the golden, never through kit.grid: under
    // UPDATE_GFX_GRIDS=1 that would write the mutant's frame as the golden.
    const golden = readGrid("arena")
    const differs =
      missed !== null && missed.status === 0 && golden !== null && whole(gridOf(missed))
        ? gridDifference(golden, gridOf(missed), TOLERANCE)
        : null
    check(
      `gfx: an arena.ts whose floor lights blend by ${blend} for GFX_BLEND_ALPHA misses tests/gfx/grids/arena.txt`,
      differs !== null,
      missed === null ? mutant.why : `${differs}\n${shown(missed)}`
    )
  }
  return ran.status === 0 ? pixelsOf(ran) : null
}

/** examples/gfx/demos/web/arena.ts built for wasm32, drawn in Chromium and compared with the native frame. */
const browserChecks = ({ has, check, skip, shown, nish, root, buildDir }, kit, native) => {
  if (!has("clang") || !(has("wasm-ld") || has("wasm-ld-18"))) {
    skip("gfx: clang or wasm-ld not on PATH, so examples/gfx/demos/web/arena.ts is not built for the browser")
    return
  }
  const dir = path.join(buildDir, "gfx-arena-web")
  const src = path.join(dir, "demos")
  const out = path.join(dir, "out")
  fs.rmSync(dir, { recursive: true, force: true })
  fs.mkdirSync(path.join(src, "web"), { recursive: true })
  fs.mkdirSync(out, { recursive: true })
  for (const f of fs.readdirSync(path.join(root, DEMOS))) {
    if (f.endsWith(".ts")) {
      fs.copyFileSync(path.join(root, DEMOS, f), path.join(src, f))
    }
  }
  let page = fs.readFileSync(path.join(root, DEMOS, "web", "arena.ts"), "utf8")
  const unmatched = PAGE_EDITS.filter(([was]) => page.split(was).length !== 2)
  for (const [was, to] of PAGE_EDITS) {
    page = page.replace(was, () => to)
  }
  fs.writeFileSync(path.join(src, "web", "arena.ts"), page)
  const compiled =
    unmatched.length > 0
      ? { status: 1, stdout: "", stderr: `not in web/arena.ts exactly once: ${JSON.stringify(unmatched)}` }
      : spawnSync(
          nish,
          [
            path.join(src, "web", "arena.ts"),
            "--target",
            "wasm32",
            "--emit-dts",
            path.join(out, "main.d.ts"),
            "-o",
            `${out}${path.sep}`,
          ],
          { cwd: root, encoding: "utf8" }
        )
  const lls = compiled.status === 0 ? fs.readdirSync(out).filter((f) => f.endsWith(".ll")) : []
  const linked =
    compiled.status === 0
      ? spawnSync(
          "bash",
          [
            path.join(root, "scripts", "build.sh"),
            ...lls.map((f) => path.join(out, f)),
            path.join(root, "runtime", "runtime-wasm.c"),
            "-o",
            path.join(out, "main.wasm"),
            "--profile",
            "wasm-host",
          ],
          { cwd: root, encoding: "utf8" }
        )
      : compiled
  check(
    "gfx: examples/gfx/demos/web/arena.ts builds for wasm32 at 320x180 on a fixed clock",
    linked.status === 0 && fs.existsSync(path.join(out, "main.wasm")),
    shown(linked)
  )
  if (linked.status !== 0) {
    return
  }
  const [width, height] = kit.sizes.compare
  const read = spawnSync(
    process.execPath,
    [
      path.join(root, "tests", "gfx", "chromium.js"),
      out,
      "--gfx",
      "--frames",
      "3",
      "--scale",
      "1",
      "--box",
      `${width}x${height}`,
    ],
    { cwd: root, encoding: "utf8", timeout: 180000, maxBuffer: 64 * 1024 * 1024 }
  )
  let answer = null
  try {
    answer = JSON.parse(read.stdout)
  } catch {
    answer = { error: shown(read) }
  }
  if (answer.skip !== undefined) {
    skip(`gfx: ${answer.skip}, so examples/gfx/demos/web/arena.ts is not drawn in the browser`)
    return
  }
  if (answer.adapter === false) {
    skip(
      "gfx: no GPU adapter answered (Chromium's WebGPU), so examples/gfx/demos/web/arena.ts is not drawn in the browser"
    )
    return
  }
  const pixels = answer.pixels ?? []
  const detail = JSON.stringify({ ...answer, pixels: pixels.length })
  let near = 0
  for (let i = 0; i < Math.min(pixels.length, native.length); i += 4) {
    let apart = 0
    for (let c = 0; c < 4; c++) {
      apart = Math.max(apart, Math.abs(pixels[i + c] - native[i + c]))
    }
    if (apart > NEAR) {
      near++
    }
  }
  const differs = kit.compare(pixels, native, COMPARE_TOLERANCE)
  console.log(
    `      arena browser against native: ${near} pixels differ by more than ${NEAR}; ${differs ?? "none past the tolerance"}`
  )
  check(
    `gfx: in the browser, examples/gfx/demos/web/arena.ts's 320x180 frame of 2 held seconds is the native frame: no channel more than ${COMPARE_TOLERANCE} apart, and at most ${NEAR_MOST} pixels more than ${NEAR}`,
    answer.error === undefined && answer.errors?.length === 0 && differs === null && near <= NEAR_MOST,
    `${differs ?? ""} ${near} pixels more than ${NEAR} apart; ${detail}`
  )
}

/** WP101 S7: `runGfxChecks` calls this with tests/run.js's helpers. */
// biome-ignore lint/style/noDefaultExport: tests/gfx.js calls each checks module's default export.
export default (helpers) => {
  const prefix = gfxPrefix(helpers.root)
  if (!prefix) {
    helpers.skip(
      "gfx: SDL3 and wgpu-native are not installed, so examples/gfx/demos/arena.ts is not run: run scripts/fetch-gfx.sh"
    )
    return
  }
  const kit = demoKit(helpers, "arena.js")
  const env = { NISH_GFX_PREFIX: prefix }
  const { exe, result } = kit.link(DEMO, env)
  helpers.check("gfx: examples/gfx/demos/arena.ts links natively", exe !== null, helpers.shown(result))
  if (exe !== null && behaviourChecks(helpers, kit, exe, env)) {
    const native = frameChecks(helpers, kit, exe, env)
    if (native !== null) {
      browserChecks(helpers, kit, native)
    }
  }
  kit.done()
}
