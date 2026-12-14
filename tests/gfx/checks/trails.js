// The neon trails demo's checks: examples/gfx/demos/trails.ts, four light
// runners on a grid arena drawn through an HDR scene pass, a five-level
// bloom chain and one ACES final pass. Its 16x9 runs drive the action map as
// each device would, keys, a pad, a tap and keys with the focus lost, and
// read the score, the steps, the device last read and the pauses off its
// --held line. A 320x180 frame on a fixed clock is matched as a 64x36 grid
// against tests/gfx/grids/trails.txt, which a build with no bloom threshold,
// no fog or trails drawn without the depth test must miss; a later frame,
// after each trail has wrapped its ring, is matched against
// tests/gfx/grids/trails-ring.txt, which a build that does not wrap must
// miss. The --held line pins the frame's draws, targets, shaders and storage
// buffers and the size of each trail write; the `created` line pins that no
// frame makes a GPU buffer or texture and what one resize remakes; a mid-grey
// scene pins the final pass's one sRGB encode. examples/gfx/demos/web/trails.ts
// built for wasm32 and drawn in headless Chromium at the same size and step
// must give the native frame. Each check reads the program's printed lines
// and exit status, never a tool's message. docs/security/gfx.md cites each
// check by its exact name.
import fs from "node:fs"
import path from "node:path"
import { spawnSync } from "node:child_process"
import { demoKit } from "../demo-kit.js"
import { gridDifference, parseGrid, readGrid } from "../grid.js"
import { gfxPrefix } from "./game.js"

const DEMOS = path.join("examples", "gfx", "demos")
const DEMO = path.join(DEMOS, "trails.ts")

// What the runner itself remakes on a resize, for the resize check to take away.
const RESIZE_BASE = path.join("tests", "gfx", "trails-resize-base.ts")

// The behaviour runs: 120 frames at 16x9, one step a frame under --drive.
const BEHAVIOUR = ["--offscreen", "--size", "16x9", "--held"]

// The devices the action map reports: keys, a pad, a finger.
const DEVICE = { keys: 1, pad: 3, touch: 4 }

// What a runner still moving scores in 120 steps, and in the pad drive's 90:
// its pad is unplugged at step 90 and so pauses the last 30.
const RIDE_SCORE = 20
const PAD_SCORE = 15
const PAD_PAUSED = 30
// The focus drive loses the focus at step 40, so 80 of 120 steps pause.
const FOCUS_PAUSED = 80
const FOCUS_LOST = 40
const FOCUS_SCORE = 6

// The step trails-run.ts skips while paused, and that step with its return
// cut, so a paused step runs the game on.
const PAUSE_RETURN = "HELD[H_PAUSED_STEPS] = HELD[H_PAUSED_STEPS] + 1.0\n    return\n"
const PAUSE_NO_RETURN = "HELD[H_PAUSED_STEPS] = HELD[H_PAUSED_STEPS] + 1.0\n"

// The bot's pinned minute: 3600 steps with no window, into its second round.
const BOT_STEPS = 3600
const BOT_SCORE = 824
const BOT_ROUND = 2
const BOT_BEST = 578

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

// The frame's pinned cost (trails-draw.ts): five scene draws, five bloom
// levels down, four up and the final pass; the scene target and five bloom
// targets; eight shaders; the instance rows and the trail rows.
const DRAWS = 15
const TARGETS = 6
const SHADERS = 8
const STORAGES = 2

// A trail row: eight floats, 32 bytes, and 4 runners' rings of 96 of them.
const ROW_FLOATS = 8
const ROW_BYTES = 32
const TRAIL_BYTES = 4 * 96 * ROW_BYTES

// The ring's frame: 20 seconds held, when every runner still moving has laid
// more than its ring's 96 segments, and 16 frames for the catch-up of 32
// writes a frame to send them all. The last row written is runner 3's slot
// 47, its segment 143 wrapped; a build that does not wrap stops at slot 95.
const RING = ["--offscreen", "--size", "320x180", "--time", "20", "--frames", "16", "--grid", "--held"]
const RING_LAST = (3 * 96 + 47) * ROW_BYTES

// What one resize remakes of the demo's own: the scene target's colour and
// depth textures and the five bloom targets, and no buffer.
const RESIZE_TEXTURES = 7

// Mid-grey, 0.18 linear, through the bloom chain (under the threshold, so it
// adds nothing), ACES and one sRGB encode: 141. Encoded twice it is 196, and
// not at all 68, so GREY_NEAR tells the three apart on any device.
const GREY = ["--offscreen", "--size", "320x180", "--frames", "3", "--pixels", "--grey"]
const GREY_BYTE = 141
const GREY_NEAR = 3

// trails-draw.ts's lines the mutants change, each found exactly once.
const THRESHOLD = ["const THRESHOLD: f64 = 1.0", "const THRESHOLD: f64 = 0.0"]
const FOG = ["const FOG: f64 = 0.018", "const FOG: f64 = 0.0"]
const DEPTH = ["GFX_BLEND_ADD, GFX_DEPTH_TEST))", "GFX_BLEND_ADD, GFX_DEPTH_OFF))"]
const WRAP = ["toI32(serial % toF64(TRAILS_RING))", "toI32(serial)"]
const SKY_DRAW = "gfxDraw(id(ID_SKY), 3)"
const SKY_TWICE = [SKY_DRAW, `${SKY_DRAW}\n  ${SKY_DRAW}`]
const SKY_AND_STORAGE = [SKY_DRAW, `${SKY_DRAW}\n  gfxStorage(ROW_BYTES)`]
const ENCODE = ["encoded ? ENCODE_BY_TARGET : ENCODE_HERE", "encoded ? ENCODE_HERE : ENCODE_BY_TARGET"]
// Every trail row sent for one: the whole buffer, from its start.
const WHOLE_BUFFER = [
  ["new Float32Array(8) // ROW_FLOATS", "new Float32Array(3072)"],
  ["const floats: i32 = ROW_FLOATS", "const floats: i32 = 3072"],
  ["const offset: i32 = row * ROW_BYTES", "const offset: i32 = 0"],
]

// The browser against the native frame, by counts: the frame's grid lines and
// block outlines are a pixel wide at 320x180, and Chromium's software adapter
// and lavapipe put a few of those edges a pixel apart. Measured on the same
// step: 53 pixels more than NEAR apart, 2 of them more than FAR. Measured a
// step apart (2.02 seconds for 2): 17036 and 6554.
const NEAR = 8
const NEAR_MOST = 128
const FAR = 128
const FAR_MOST = 8

// The page's edits for the compare: its clock fixed at the native frame's
// 2 seconds, and its view the canvas's 320x180, since the check's page has
// no ResizeObserver to tell it the canvas's size.
const PAGE_EDITS = [
  ["trailsRunClock(app.stepsPerSecond, -1.0)", "trailsRunClock(app.stepsPerSecond, 2.0)"],
  ["const PAGE_WIDTH: i32 = 960", "const PAGE_WIDTH: i32 = 320"],
  ["const PAGE_HEIGHT: i32 = 540", "const PAGE_HEIGHT: i32 = 180"],
]

/** The --held line a run printed, parsed, or null. */
const heldOf = (ran) => {
  const line = (ran?.stdout ?? "").split("\n").find((l) => l.startsWith('{"score"'))
  try {
    return line ? JSON.parse(line) : null
  } catch {
    return null
  }
}

/** The `created B T` line a run printed, as `[buffers, textures]`, or null. */
const createdOf = (ran) => {
  const line = (ran?.stdout ?? "").split("\n").find((l) => l.startsWith("created "))
  const counts = line ? line.split(" ").slice(1).map(Number) : []
  return counts.length === 2 && counts.every(Number.isInteger) ? counts : null
}

/** The grid rows a --grid run printed: the 36 lines after its --held and `created` lines. */
const gridOf = (ran) => {
  const lines = (ran.stdout ?? "").split("\n")
  const at = lines.findIndex((l) => l.startsWith("created "))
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

/** The furthest a frame's red, green and blue bytes are from `byte`, and its first pixel. */
const greyOf = (pixels) => {
  let apart = pixels.length === 320 * 180 * 4 ? 0 : 255
  for (let i = 0; i < pixels.length; i += 4) {
    for (let c = 0; c < 3; c++) {
      apart = Math.max(apart, Math.abs(pixels[i + c] - GREY_BYTE))
    }
  }
  return { apart, first: pixels.slice(0, 4).join(" ") }
}

/** A trails.ts with `edits` made to `target`, linked: the kit's mutant. */
const mutantOf = (kit, env, name, edits, target = "trails-draw.ts") =>
  kit.mutant(name, { from: DEMOS, program: "trails.ts", target, edits }, env)

/** The four drives, the pause's mutant and the bot's minute. Answers whether a GPU answered. */
const behaviourChecks = ({ check, skip, shown }, kit, exe, env) => {
  const frames = kit.frames(120)
  const run = (drive) => {
    const ran = kit.run(exe, [...BEHAVIOUR, "--frames", `${frames}`, "--drive", drive])
    return { ran, h: heldOf(ran) }
  }
  const keys = run("keys")
  if (keys.ran.status === 77) {
    skip(
      `gfx: no GPU adapter answered (${keys.ran.stdout.trim()}), so examples/gfx/demos/trails.ts is not drawn`
    )
    return false
  }
  const { ran: k, h: kh } = keys
  check(
    `gfx: trails.ts driven by the keys for 120 frames reads the keys, turns the runner once, asks the turn's sound and scores ${RIDE_SCORE}`,
    k.status === 0 &&
      kh !== null &&
      kh.steps === frames &&
      kh.gameSteps === frames &&
      kh.device === DEVICE.keys &&
      kh.turns === 1 &&
      kh.soundsAsked === 1 &&
      kh.botSteps === 0 &&
      kh.score === RIDE_SCORE,
    shown(k)
  )
  // The drive fixes every input the step reads, whatever the platform sends.
  const { ran: k2, h: kh2 } = run("keys")
  const again = heldDiffers(kh, kh2)
  check(
    "gfx: trails.ts driven by keys twice gives the same --held line, but the sounds the device played",
    k2.status === 0 && again.length === 0,
    `differs in ${again.join(", ")}\n${shown(k2)}`
  )
  const { ran: p, h: ph } = run("pad")
  check(
    `gfx: trails.ts driven by pad 0's left stick turns the runner through the action map, and the pad unplugged at step 90 pauses the last ${PAD_PAUSED} steps at a score of ${PAD_SCORE}`,
    p.status === 0 &&
      ph !== null &&
      ph.device === DEVICE.pad &&
      ph.turns === 1 &&
      ph.pauses === 1 &&
      ph.paused === 1 &&
      ph.pausedSteps === PAD_PAUSED &&
      ph.gameSteps === frames - PAD_PAUSED &&
      ph.score === PAD_SCORE,
    shown(p)
  )
  const { ran: t, h: th } = run("touch")
  check(
    "gfx: trails.ts driven by a tap on a half of the window turns the runner through the action map",
    t.status === 0 &&
      th !== null &&
      th.device === DEVICE.touch &&
      th.turns === 1 &&
      th.botSteps === 0 &&
      th.score === RIDE_SCORE,
    shown(t)
  )
  const { ran: f, h: fh } = run("focus")
  check(
    `gfx: trails.ts losing the focus at step ${FOCUS_LOST} pauses, skips the last ${FOCUS_PAUSED} of 120 steps and leaves the game at its ${FOCUS_LOST} steps and a score of ${FOCUS_SCORE}`,
    f.status === 0 &&
      fh !== null &&
      fh.pauses === 1 &&
      fh.paused === 1 &&
      fh.pausedSteps === FOCUS_PAUSED &&
      fh.gameSteps === FOCUS_LOST &&
      fh.score === FOCUS_SCORE,
    shown(f)
  )
  const unpaused = mutantOf(kit, env, "pause-steps", [[PAUSE_RETURN, PAUSE_NO_RETURN]], "trails-run.ts")
  const ranOn =
    unpaused.exe === null
      ? null
      : kit.run(unpaused.exe, [...BEHAVIOUR, "--frames", `${frames}`, "--drive", "focus"])
  const rh = heldOf(ranOn)
  check(
    `gfx: a trails.ts whose paused step does not return runs the game past step ${FOCUS_LOST} with the focus lost`,
    ranOn !== null && ranOn.status === 0 && rh !== null && rh.pauses === 1 && rh.gameSteps > FOCUS_LOST,
    ranOn === null ? unpaused.why : shown(ranOn)
  )
  const bot = kit.run(exe, ["--steps", `${BOT_STEPS}`, "--bot"])
  const b = heldOf(bot)
  check(
    `gfx: trails.ts's bot rides ${BOT_STEPS} steps with no window into round ${BOT_ROUND}, to ${BOT_SCORE} points and a best of ${BOT_BEST}`,
    bot.status === 0 &&
      b !== null &&
      b.botSteps === BOT_STEPS &&
      b.gameSteps === BOT_STEPS &&
      b.score === BOT_SCORE &&
      b.round === BOT_ROUND &&
      b.best === BOT_BEST,
    shown(bot)
  )
  return true
}

/**
 * A mutant's frame against a golden: the miss, or null when it matches or
 * did not run. Read against the golden, never through kit.grid: under
 * UPDATE_GFX_GRIDS=1 that would write the mutant's frame as the golden.
 */
const missOf = (kit, mutant, args, name) => {
  const ran = mutant.exe === null ? null : kit.run(mutant.exe, args)
  const golden = readGrid(name)
  const differs =
    ran !== null && ran.status === 0 && golden !== null && whole(gridOf(ran))
      ? gridDifference(golden, gridOf(ran), TOLERANCE)
      : null
  return { ran, differs }
}

/** The fixed-clock frame and the ring's against their goldens, the frame's cost and its mutants. Answers the frame's pixels. */
const frameChecks = ({ check, shown }, kit, exe, env) => {
  const ran = kit.run(exe, FRAME)
  const h = heldOf(ran)
  const miss = ran.status === 0 ? kit.grid("trails", gridOf(ran), TOLERANCE) : "the run failed"
  check(
    "gfx: trails.ts's frame of 2 held seconds at 320x180, its scene fogged and its bloom thresholded, matches tests/gfx/grids/trails.txt as a 64x36 grid",
    miss === null,
    miss === null ? shown(ran) : `${miss}\n${shown(ran)}`
  )
  check(
    `gfx: a trails.ts frame is ${DRAWS} draws into ${TARGETS} targets with ${SHADERS} shaders and ${STORAGES} storage buffers`,
    h !== null &&
      h.draws === DRAWS &&
      h.targets === TARGETS &&
      h.shaders === SHADERS &&
      h.storages === STORAGES,
    shown(ran)
  )
  const twice = mutantOf(kit, env, "draw-twice", [SKY_TWICE])
  const drawn = twice.exe === null ? null : kit.run(twice.exe, FRAME)
  const dh = heldOf(drawn)
  check(
    `gfx: a trails.ts that draws its sky twice reports ${DRAWS + 1} draws`,
    drawn !== null && drawn.status === 0 && dh !== null && dh.draws === DRAWS + 1,
    drawn === null ? twice.why : shown(drawn)
  )
  check(
    `gfx: trails.ts sends each appended trail segment as one write of its own row: ${ROW_FLOATS} floats, at a multiple of ${ROW_BYTES} bytes inside the trail buffer`,
    h !== null &&
      h.writes > 0 &&
      h.writeMost === ROW_FLOATS &&
      h.writeFloats === h.writes * ROW_FLOATS &&
      h.writeOffset % ROW_BYTES === 0 &&
      h.writeOffset >= 0 &&
      h.writeOffset < TRAIL_BYTES,
    shown(ran)
  )
  const rewrite = mutantOf(kit, env, "whole-buffer", WHOLE_BUFFER)
  const rewritten = rewrite.exe === null ? null : kit.run(rewrite.exe, FRAME)
  const wh = heldOf(rewritten)
  check(
    `gfx: a trails.ts that rewrites the whole trail buffer for each segment reports a write of more than ${ROW_FLOATS} floats`,
    rewritten !== null && rewritten.status === 0 && wh !== null && wh.writeMost > ROW_FLOATS,
    rewritten === null ? rewrite.why : shown(rewritten)
  )
  for (const [name, edit, what] of [
    ["threshold", THRESHOLD, "whose bloom keeps every colour, with a threshold of 0,"],
    ["fog", FOG, "with no fog"],
  ]) {
    const mutant = mutantOf(kit, env, name, [edit])
    const { ran: missed, differs } = missOf(kit, mutant, FRAME, "trails")
    check(
      `gfx: a trails.ts ${what} misses tests/gfx/grids/trails.txt`,
      differs !== null,
      missed === null ? mutant.why : `${differs}\n${shown(missed)}`
    )
  }

  const ring = kit.run(exe, RING)
  const r = heldOf(ring)
  const ringMiss = ring.status === 0 ? kit.grid("trails-ring", gridOf(ring), TOLERANCE) : "the run failed"
  check(
    "gfx: trails.ts's frame of 20 held seconds, each trail past its ring's 96 segments and wrapped onto its oldest rows, matches tests/gfx/grids/trails-ring.txt, its last write runner 3's slot 47",
    ringMiss === null && r !== null && r.writeOffset === RING_LAST,
    ringMiss === null ? shown(ring) : `${ringMiss}\n${shown(ring)}`
  )
  // The 2-second frame hides no trail behind a block; this one does.
  const through = mutantOf(kit, env, "depth", [DEPTH])
  const { ran: seen, differs: depthDiffers } = missOf(kit, through, RING, "trails-ring")
  check(
    "gfx: a trails.ts whose trails are drawn by GFX_DEPTH_OFF for GFX_DEPTH_TEST, through the blocks in front of them, misses tests/gfx/grids/trails-ring.txt",
    depthDiffers !== null,
    seen === null ? through.why : `${depthDiffers}\n${shown(seen)}`
  )
  const wrapless = mutantOf(kit, env, "ring-wrap", [WRAP])
  const { ran: unwrapped, differs: ringDiffers } = missOf(kit, wrapless, RING, "trails-ring")
  check(
    "gfx: a trails.ts whose trail rows do not wrap their ring misses tests/gfx/grids/trails-ring.txt",
    ringDiffers !== null,
    unwrapped === null ? wrapless.why : `${ringDiffers}\n${shown(unwrapped)}`
  )
  return ran.status === 0 ? pixelsOf(ran) : null
}

/** What the app creates: nothing between two frames, and across one resize its seven textures. */
const createdChecks = ({ check, shown }, kit, exe, env) => {
  const counted = (from, args) => {
    const ran = from === null ? null : kit.run(from, args)
    return { ran, made: ran !== null && ran.status === 0 ? createdOf(ran) : null }
  }
  const few = kit.frames(2)
  const many = kit.frames(30)
  const short = counted(exe, [...BEHAVIOUR, "--frames", `${few}`])
  const long = counted(exe, [...BEHAVIOUR, "--frames", `${many}`])
  check(
    `gfx: trails.ts creates no GPU buffer or texture after its setup: ${many} frames have made what ${few} had`,
    short.made !== null && long.made !== null && short.made.join() === long.made.join(),
    `${shown(short.ran)}\n${shown(long.ran)}`
  )
  // The runner makes only what setup declared, so no edit to the demo makes
  // a buffer later: what a declaration in draw moves is the declared count.
  const maker = mutantOf(kit, env, "storage-a-frame", [SKY_AND_STORAGE])
  const declared = maker.exe === null ? null : kit.run(maker.exe, [...BEHAVIOUR, "--frames", "3"])
  const dh = heldOf(declared)
  check(
    `gfx: a trails.ts that declares a storage in each frame reports more than its ${STORAGES} storages`,
    declared !== null && declared.status === 0 && dh !== null && dh.storages > STORAGES,
    declared === null ? maker.why : shown(declared)
  )

  // The runner remakes its own target and readback at a resize; what the
  // baseline app remakes is taken away, leaving the demo's own.
  const base = kit.link(RESIZE_BASE, env)
  const resizeArgs = [...BEHAVIOUR, "--frames", "4"]
  const plain = counted(exe, resizeArgs)
  const resized = counted(exe, [...resizeArgs, "--resize"])
  const basePlain = counted(base.exe, [])
  const baseResized = counted(base.exe, ["--resize"])
  const all = [plain, resized, basePlain, baseResized]
  const own = all.every((c) => c.made !== null)
    ? [0, 1].map((i) => resized.made[i] - plain.made[i] - (baseResized.made[i] - basePlain.made[i]))
    : null
  check(
    `gfx: one resize of trails.ts remakes ${RESIZE_TEXTURES} textures past the runner's own, its scene target's colour and depth and its five bloom targets, and no buffer`,
    own !== null && baseResized.made[1] > basePlain.made[1] && own[0] === 0 && own[1] === RESIZE_TEXTURES,
    base.exe === null
      ? shown(base.result)
      : `own ${own}; ${all.map((c) => (c.made === null ? shown(c.ran) : c.made.join(" "))).join("; ")}`
  )
}

/** Mid-grey through the final pass, encoded once, and a build that leaves the encode to the wrong side. */
const greyChecks = ({ check, shown }, kit, exe, env) => {
  const ran = kit.run(exe, GREY)
  const grey = greyOf(ran.status === 0 ? pixelsOf(ran) : [])
  check(
    `gfx: trails.ts's final pass shows a 0.18 linear grey scene as ${GREY_BYTE} in every pixel, within ${GREY_NEAR}: ACES and one sRGB encode`,
    ran.status === 0 && grey.apart <= GREY_NEAR,
    `furthest ${grey.apart} from ${GREY_BYTE}; first pixel ${grey.first}; status ${ran.status}\n${ran.stderr}`
  )
  const swapped = mutantOf(kit, env, "encode", [ENCODE])
  const swappedRan = swapped.exe === null ? null : kit.run(swapped.exe, GREY)
  const off = greyOf(swappedRan !== null && swappedRan.status === 0 ? pixelsOf(swappedRan) : [])
  check(
    `gfx: a trails.ts whose final pass encodes sRGB when the target also does, and not when it does not, shows the grey scene more than ${GREY_NEAR} from ${GREY_BYTE}`,
    swappedRan !== null && swappedRan.status === 0 && off.apart > GREY_NEAR,
    swappedRan === null
      ? swapped.why
      : `furthest ${off.apart}; first pixel ${off.first}\n${shown(swappedRan)}`
  )
}

/** examples/gfx/demos/web/trails.ts built for wasm32, drawn in Chromium and compared with the native frame. */
const browserChecks = ({ has, check, skip, shown, nish, root, buildDir }, kit, native) => {
  if (!has("clang") || !(has("wasm-ld") || has("wasm-ld-18"))) {
    skip(
      "gfx: clang or wasm-ld not on PATH, so examples/gfx/demos/web/trails.ts is not built for the browser"
    )
    return
  }
  const dir = path.join(buildDir, "gfx-trails-web")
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
  let page = fs.readFileSync(path.join(root, DEMOS, "web", "trails.ts"), "utf8")
  const unmatched = PAGE_EDITS.filter(([was]) => page.split(was).length !== 2)
  for (const [was, to] of PAGE_EDITS) {
    page = page.replace(was, () => to)
  }
  fs.writeFileSync(path.join(src, "web", "trails.ts"), page)
  const compiled =
    unmatched.length > 0
      ? { status: 1, stdout: "", stderr: `not in web/trails.ts exactly once: ${JSON.stringify(unmatched)}` }
      : spawnSync(
          nish,
          [
            path.join(src, "web", "trails.ts"),
            "--target",
            "wasm32",
            "--emit-dts",
            path.join(out, "main.d.ts"),
            "-o",
            `${out}${path.sep}`,
          ],
          { cwd: root, encoding: "utf8", timeout: 300000 }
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
          { cwd: root, encoding: "utf8", timeout: 300000 }
        )
      : compiled
  check(
    "gfx: examples/gfx/demos/web/trails.ts builds for wasm32 at 320x180 on a fixed clock",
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
    skip(`gfx: ${answer.skip}, so examples/gfx/demos/web/trails.ts is not drawn in the browser`)
    return
  }
  if (answer.adapter === false) {
    skip(
      "gfx: no GPU adapter answered (Chromium's WebGPU), so examples/gfx/demos/web/trails.ts is not drawn in the browser"
    )
    return
  }
  const pixels = answer.pixels ?? []
  const detail = JSON.stringify({ ...answer, pixels: pixels.length })
  let near = 0
  let far = 0
  for (let i = 0; i < Math.min(pixels.length, native.length); i += 4) {
    let apart = 0
    for (let c = 0; c < 4; c++) {
      apart = Math.max(apart, Math.abs(pixels[i + c] - native[i + c]))
    }
    if (apart > NEAR) {
      near++
    }
    if (apart > FAR) {
      far++
    }
  }
  const counts = `${near} pixels more than ${NEAR} apart, ${far} more than ${FAR}`
  console.log(`      trails browser against native: ${counts}`)
  check(
    `gfx: in the browser, examples/gfx/demos/web/trails.ts's 320x180 frame of 2 held seconds is the native frame: at most ${NEAR_MOST} pixels more than ${NEAR} apart, and at most ${FAR_MOST} more than ${FAR}`,
    answer.error === undefined &&
      answer.errors?.length === 0 &&
      pixels.length === native.length &&
      pixels.length > 0 &&
      near <= NEAR_MOST &&
      far <= FAR_MOST,
    `${counts}; ${detail}`
  )
}

/** The neon trails demo: `runGfxChecks` calls this with tests/run.js's helpers. */
// biome-ignore lint/style/noDefaultExport: tests/gfx.js calls each checks module's default export.
export default (helpers) => {
  const prefix = gfxPrefix(helpers.root)
  if (!prefix) {
    helpers.skip(
      "gfx: SDL3 and wgpu-native are not installed, so examples/gfx/demos/trails.ts is not run: run scripts/fetch-gfx.sh"
    )
    return
  }
  const kit = demoKit(helpers, "trails.js")
  const env = { NISH_GFX_PREFIX: prefix }
  const { exe, result } = kit.link(DEMO, env)
  helpers.check("gfx: examples/gfx/demos/trails.ts links natively", exe !== null, helpers.shown(result))
  if (exe !== null && behaviourChecks(helpers, kit, exe, env)) {
    const native = frameChecks(helpers, kit, exe, env)
    createdChecks(helpers, kit, exe, env)
    greyChecks(helpers, kit, exe, env)
    if (native !== null) {
      browserChecks(helpers, kit, native)
    }
  }
  kit.done()
}
