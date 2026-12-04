// WP89 S15's checks: the particles demo's kernels. tests/gfx/particles-step.ts
// seeds 1,024 particles and steps them 60 times on the GPU with
// examples/gfx/demos/particles-kernel.ts's WGSL, reads them back and compares
// them with tests/gfx/particles-reference.ts, the same seed and step in
// Nish; then 8 attractor steps, each from the GPU's own particles; then the
// splat of those particles into 64x48 u32 sums, after a clear, against the
// Nish splat, and 1,024 particles on one pixel, whose sums must fit a u32.
// Builds with one term of the WGSL changed must then miss the reference, so
// the comparison cannot pass whatever the kernel computes.
//
// Then the demo, examples/gfx/demos/particles.ts: each mode and each draw
// (the splat at 2^20 particles, the sprites at 2^16) drawn offscreen at
// 320x180 and --time 2 matches its grid in tests/gfx/grids/, a build with the
// draw's palette changed misses both splat grids, and so does a build with
// no clear dispatch before the splat; its frames leave no arena
// bytes behind at 1,024 and at 2^20 particles, and their CPU time stays
// flat across that 1,024-fold count, which a build that walks the particles
// on the CPU each frame breaks. Each check reads the program's printed lines
// and exit status, never a tool's message. docs/security/gfx.md cites each
// check by its exact name.
import fs from "node:fs"
import path from "node:path"
import { spawnSync } from "node:child_process"
import { gfxPrefix } from "./game.js"
import { gridDifference, matchGrid, readGrid } from "../grid.js"

const STEP = path.join("tests", "gfx", "particles-step.ts")
const REFERENCE = path.join("tests", "gfx", "particles-reference.ts")
const KERNEL = path.join("examples", "gfx", "demos", "particles-kernel.ts")

// The verdict lines a mutant of each kernel must print.
const STEP_MISS = "particles differ from the reference over 60 steps of 1024: worst "
const ATTRACT_MISS = "attract steps differ from the reference over 8 steps of 1024: worst "
const SPLAT_MISS = "splat differs from the reference"

// One term of the WGSL changed, the GPU's particles must leave the
// reference: the attractors' falloff and the noise derivative's cross term in
// `step`, and the map's c term and the respawn's share in `attract`.
const MUTANTS = [
  [
    "the attractors' falloff",
    "return d * (strength * s * s * s);",
    "return d * (strength * s * s);",
    STEP_MISS,
  ],
  [
    "the noise's y derivative",
    "let dy = dy0 + uy * (dy1 - dy0) + duy * (n1 - n0);",
    "let dy = dy0 + uy * (dy1 - dy0);",
    STEP_MISS,
  ],
  [
    "the attractor map's c term",
    "let nx = (sin(k.x * y) + k.z * cos(k.x * x)) / s;",
    "let nx = (sin(k.x * y) + k.w * cos(k.x * x)) / s;",
    ATTRACT_MISS,
  ],
  ["the attractor's respawn share", "if ((h & 127u) == 0u) {", "if ((h & 63u) == 0u) {", ATTRACT_MISS],
  // The splat's scale without its count term: 1,024 particles on one pixel
  // then sum past 2^32, which the GPU's atomicAdd wraps and the reference's
  // f64 sum shows.
  [
    "the splat scale's count term",
    "return Math.max(Math.min(Math.floor(4294967295.0 / toF64(count)), SPLAT_SCALE_MAX), 1.0)",
    "return Math.max(Math.min(Math.floor(4294967295.0 / toF64(1)), SPLAT_SCALE_MAX), 1.0)",
    SPLAT_MISS,
  ],
  [
    "the splat's clear",
    "atomicStore(&acc[i], 0u);",
    "atomicStore(&acc[i], atomicLoad(&acc[i]));",
    SPLAT_MISS,
  ],
  [
    "the splat's green channel",
    "atomicAdd(&acc[at + 1u], u32(colour.g * s));",
    "atomicAdd(&acc[at + 1u], u32(colour.r * s));",
    SPLAT_MISS,
  ],
]

const DEMOS = path.join("examples", "gfx", "demos")
const MODES = ["attract", "flow"]
/** The grid run of `draw` with `count` particles in `mode`. */
const gridRun = (draw, count, mode) => [
  "--offscreen",
  "--size",
  "320x180",
  "--time",
  "2",
  "--frames",
  "3",
  "--bench",
  "0",
  "--count",
  count,
  "--draw",
  draw,
  "--mode",
  mode,
  "--grid",
]

// How far a cell's mean may differ in a channel from its golden. Each cell
// averages 20 by 20 pixels of 2^20 additive dots after 40 steps of a chaotic
// map, so a device's rounding moves a dot, not a cell's mean, by more than
// styles.js's 3. At 65,536 dots Metal moved a sparse cell by 7; on lavapipe
// the attractor's sine scaled by 1.0001 moved a cell by up to 9 at 65,536 and
// by 2 at 2^20.
const GRID_TOLERANCE = 6

// The arena bytes a draw holds between demoFrame and demoFrameEnd: the HUD's
// SpriteBatch and Camera2D, as in styles.js.
const DRAW_ARENA_BYTES = 48

// The counts the flat-CPU check compares, and the most the larger's
// cpuMsMedian may be: FLAT_RATIO times the smaller's, or FLAT_FLOOR_MS when
// that is more, so a run whose 1,024 frame records in 0.01 ms is not held to
// timer noise. Walking 2^20 particles on the CPU costs milliseconds a frame.
const FLAT_COUNTS = [1024, 1048576]
const FLAT_RATIO = 4
const FLAT_FLOOR_MS = 0.25
const FLAT_FRAMES = "30"

// The automatic count's runs, under --draw sprites: frames with no --count,
// and frames fixed at the count it starts from. On lavapipe at 320x180 the
// fixed run's fpsMedian was 7.0 and 120 automatic frames' 64.8. The live
// check is that the count the automatic run ends at lands: at the floor or
// the cap, or a fixed run at that count frames within the band, widened by
// AUTO_LAND_SLACK each way for a shared runner's noise. It runs under
// sprites because lavapipe splats the start count at about 80 fps, inside
// the band where the count holds, so under the splat there is nothing to
// lower. The controller itself is checked apart from any device's speed,
// under synthetic frame times (AUTO_STEPS).
const AUTO_DRAW = ["--draw", "sprites"]
const AUTO_FRAMES = "120"
const AUTO_FIXED = ["--count", "262144"]
const AUTO_FIXED_FRAMES = "12"
const AUTO_LAND_SLACK = 1.5
const AUTO_FLOOR = 1024
// The demo's AUTO_HELPED: a drop whose frame stays above this share of the
// one before did not help.
const AUTO_HELPED = 0.75
// The fpsMedian above which the start count already fits the frame: the
// demo's 60 Hz default over its AUTO_LOW of 0.7, where it raises the count
// instead. Metal held 262144 at 357 to 619 fps; there the check is that
// AUTO_FAST_FRAMES automatic frames raise it above the start, as 120 frames at
// 619 fps do not fill one 250 ms window.
const AUTO_HELD_FPS = 60 / 0.7
const AUTO_FAST_FRAMES = "600"
// The automatic count under `--frame-ms`, a synthetic frame time against
// the 60 Hz default, whose band is 60 Hz's 16.7 ms over the demo's AUTO_LOW
// of 0.7 to over its AUTO_HIGH of 1.1, 11.7 to 18.3 ms. Each run: its name,
// its frame time, its frames, and what its count line must show from the
// start of 262144. A 5 ms window of 250 ms is 50 frames after the 2 the
// demo skips, so 240 frames make three doublings, the last held at the cap.
// The stalled run reads every tenth frame of 5 ms as 200 ms instead, about
// one stall in each window: their mean of 24.5 ms would lower the count, and
// the median the demo moves by is 5 ms, so it raises it as the fast run does.
// A stall every 30 frames leaves a mean near 11.5 ms, at the band's lower
// edge of 11.7, where the plain mean holds or raises the count too, so that
// pattern could not tell the two apart.
const AUTO_START = 262144
const AUTO_CAP = 2097152
// The most one window lowers the count by: the demo's AUTO_DOWN.
const AUTO_DOWN = 0.25
// The frames at a run's end in which a settled count must not move: at the
// 14 ms frame a settled `--frame-cost` run draws, about 16 windows.
const AUTO_QUIET = 300
const AUTO_SETTLED_FRAMES = "600"
// The 60 Hz band in ms, the demo's AUTO_LOW and AUTO_HIGH of 16.7 ms.
const AUTO_BAND = [(1000 / 60) * 0.7, (1000 / 60) * 1.1]
// The band a live fixed run's frame must land in, AUTO_BAND widened.
const AUTO_LAND = [AUTO_BAND[0] / AUTO_LAND_SLACK, AUTO_BAND[1] * AUTO_LAND_SLACK]
/** Whether `--frame-cost` of `cost` ms per AUTO_START particles puts `count`'s frame in the band. */
const fits = (cost, count) => {
  const ms = (cost * count) / AUTO_START
  return ms >= AUTO_BAND[0] && ms <= AUTO_BAND[1]
}
// The most moves a `--frame-cost` run may make to settle: the 5 ms run makes
// 2 and the 1000 ms run 3, so a count that hunts around the band fails.
const AUTO_MOVES = 5
// The frame from which the rising run's cost doubles, past where its 500 ms
// cost has settled (7168, at 13.7 ms, after 3 drops by frame 19).
const AUTO_RISE_FRAME = 600
/** Whether a run of `frames` frames last moved its count before its last AUTO_QUIET. */
const quiet = (frames, moved) => moved <= Number(frames) - AUTO_QUIET
// Each run: its name, its frames, its synthetic frame flags, and what its
// count line (count, least, most, the frame it last moved at, its moves)
// must show.
const AUTO_STEPS = [
  [
    "an in-band frame never lowers it",
    "120",
    ["--frame-ms", "16"],
    (count, least) => least >= AUTO_START && count === AUTO_START,
  ],
  [
    `a fast frame raises it to ${AUTO_CAP}, no further, and holds it there for the last ${AUTO_QUIET} of ${AUTO_SETTLED_FRAMES} frames`,
    AUTO_SETTLED_FRAMES,
    ["--frame-ms", "5"],
    (count, _least, _most, moved) => count === AUTO_CAP && quiet(AUTO_SETTLED_FRAMES, moved),
  ],
  [
    "a fast frame with a 200 ms stall every 10 frames still raises it",
    "240",
    ["--frame-ms", "5", "--frame-stall", "200/10"],
    (count, least) => least >= AUTO_START && count === AUTO_CAP,
  ],
  // A frame the particles do not cost, as a stalled runner's: the first drop
  // does not speed it, so the count holds there and never falls to its floor.
  [
    `a slow frame that lowering does not speed lowers it once and holds it for the last ${AUTO_QUIET} of ${AUTO_SETTLED_FRAMES} frames`,
    AUTO_SETTLED_FRAMES,
    ["--frame-ms", "40"],
    (count, least, _most, moved) =>
      least < AUTO_START &&
      least > AUTO_START * AUTO_DOWN &&
      count === least &&
      quiet(AUTO_SETTLED_FRAMES, moved),
  ],
  // A frame the count sets, as a CPU-only machine's: 5 ms for AUTO_START is
  // under the band, so the count climbs, past where a doubling overshoots
  // it, and settles where its frame fits (742400, at 14.2 ms).
  [
    `a frame of 5 ms per ${AUTO_START} particles raises it into the band and holds it there for the last ${AUTO_QUIET} of ${AUTO_SETTLED_FRAMES} frames`,
    AUTO_SETTLED_FRAMES,
    ["--frame-cost", "5"],
    (count, least, most, moved, moves) =>
      least === AUTO_START &&
      most < 1048576 &&
      fits(5, count) &&
      moves <= AUTO_MOVES &&
      quiet(AUTO_SETTLED_FRAMES, moved),
  ],
  // A machine 60 times too slow for AUTO_START: each drop speeds the frame,
  // so the count keeps falling, to the floor where it fits (4096, at
  // 15.6 ms), and stays there.
  [
    `a frame of 1000 ms per ${AUTO_START} particles lowers it to where it fits and holds it there for the last ${AUTO_QUIET} of ${AUTO_SETTLED_FRAMES} frames`,
    AUTO_SETTLED_FRAMES,
    ["--frame-cost", "1000"],
    (count, least, _most, moved, moves) =>
      count === least && fits(1000, count) && moves <= AUTO_MOVES && quiet(AUTO_SETTLED_FRAMES, moved),
  ],
  // A load that worsens after the count settled, as a device that slows: the
  // 500 ms cost settles at 7168 by frame 19, and from AUTO_RISE_FRAME each
  // frame costs twice that, 27.3 ms, inside the 0.75 to 1.25 times of the
  // last drop's 31.3 ms that holds a drop which did not help. The count must
  // lower again (to 3072, at 11.7 ms) and settle there.
  [
    `a frame of 500 ms per ${AUTO_START} particles that doubles at frame ${AUTO_RISE_FRAME}, after the count settled, lowers it again to where it fits and holds it there for the last ${AUTO_QUIET} of ${AUTO_RISE_FRAME * 2} frames`,
    `${AUTO_RISE_FRAME * 2}`,
    ["--frame-cost", "500", "--frame-rise", `${AUTO_RISE_FRAME}/2`],
    (count, least, _most, moved, moves) =>
      count === least &&
      moved > AUTO_RISE_FRAME &&
      fits(1000, count) &&
      moves <= AUTO_MOVES &&
      quiet(`${AUTO_RISE_FRAME * 2}`, moved),
  ],
  // A load that worsens while a drop is held, as a stalled device that slows
  // further: the 40 ms frame is held after one drop, and from AUTO_RISE_FRAME
  // it takes 75 ms, past 1.25 times the held 40, so the count lowers again
  // (to about a quarter) and holds there.
  [
    `a slow frame held after a drop that did not help, that worsens from 40 to 75 ms at frame ${AUTO_RISE_FRAME}, lowers it again and holds it for the last ${AUTO_QUIET} of ${AUTO_RISE_FRAME * 2} frames`,
    `${AUTO_RISE_FRAME * 2}`,
    ["--frame-ms", "40", "--frame-rise", `${AUTO_RISE_FRAME}/1.875`],
    (count, least, _most, moved, moves) =>
      moves === 2 &&
      moved > AUTO_RISE_FRAME &&
      count === least &&
      count > AUTO_FLOOR &&
      quiet(`${AUTO_RISE_FRAME * 2}`, moved),
  ],
]
// The automatic count that reads each frame as twice what it took: an
// in-band frame then lowers it.
const AUTO_SLOW = ["      autoStep(ms)\n", "      autoStep(ms * 2.0)\n"]

// The automatic count that never moves: a fast frame then does not raise it.
const AUTO_STILL = ["      autoStep(ms)\n", "      STATE[AUTO_SUM] = STATE[AUTO_SUM] + 0.0 * ms\n"]

// The automatic count moved by its window's mean frame, not its median: a
// stalled window of fast frames then lowers it.
const AUTO_MEAN = ["windowMedian(toI32(measured))", "sum / measured"]

// The automatic count that lowers again after a drop that did not speed the
// frame: a slow frame the particles do not cost then walks it to its floor.
const AUTO_UNHELD = ["AUTO_WORSE) {\n    return count\n", "AUTO_WORSE) {\n    return next\n"]

// The automatic count moved by a fixed doubling or quartering, not toward
// the frame it aims at: a frame the count sets then overshoots the band each
// way and the count never settles.
const AUTO_BANG = [
  "Math.min(Math.max((periodMs * AUTO_AIM) / frameMs, AUTO_DOWN), AUTO_UP)",
  "frameMs < periodMs ? AUTO_UP : AUTO_DOWN",
]

// The automatic count that holds after any drop, even one that sped the
// frame: a machine too slow for the start then stops above where it fits.
const AUTO_OVERHELD = ["frameMs >= last * AUTO_HELPED && ", "frameMs >= 0.0 && "]

// The automatic count that keeps its last drop's frame after it settles: a
// load that then worsens within that drop's hold is held, not lowered.
const AUTO_STALE = ["  if (next >= count) {\n    STATE[DROP_MS] = 0.0\n", "  if (next >= count) {\n"]

// The automatic count whose hold never ends: held after a drop, it meets a
// load twice as slow and stays held, as a hold up to twice the drop's frame
// did.
const AUTO_ENDLESS = ["const AUTO_WORSE: f64 = 1.25", "const AUTO_WORSE: f64 = 2.0"]

// The demo's flags out of range, each run with a guard in main that must
// refuse it with exit status 2 before any frame: its name, its flags, and
// the guard (a key of UNGUARDED) that refuses it. Each bound is crossed
// just past its edge, and ACCEPTED holds the run just inside it.
const REFUSALS = [
  ["--count 0", ["--count", "0"], "count"],
  ["--count 4194305", ["--count", "4194305"], "count"],
  ["--count 1.5", ["--count", "1.5"], "count"],
  ["--frame-ms 0", ["--frame-ms", "0"], "ms"],
  ["--frame-ms 1001", ["--frame-ms", "1001"], "ms"],
  ["--frame-cost 0", ["--frame-cost", "0"], "cost"],
  ["--frame-cost 1001", ["--frame-cost", "1001"], "cost"],
  ["--frame-stall 0/10", ["--frame-stall", "0/10"], "stall"],
  ["--frame-stall 1001/10", ["--frame-stall", "1001/10"], "stall"],
  ["--frame-stall 5/1", ["--frame-stall", "5/1"], "stall"],
  ["--frame-stall 5/1001", ["--frame-stall", "5/1001"], "stall"],
  ["--frame-stall 5/2.5", ["--frame-stall", "5/2.5"], "stall"],
  ["--frame-rise 0/2", ["--frame-cost", "5", "--frame-rise", "0/2"], "rise"],
  ["--frame-rise 100001/2", ["--frame-cost", "5", "--frame-rise", "100001/2"], "rise"],
  ["--frame-rise 1.5/2", ["--frame-cost", "5", "--frame-rise", "1.5/2"], "rise"],
  ["--frame-rise 10/1", ["--frame-cost", "5", "--frame-rise", "10/1"], "rise"],
  ["--frame-rise 10/16.5", ["--frame-cost", "5", "--frame-rise", "10/16.5"], "rise"],
  ["--frame-rise 10/2 with no --frame-cost or --frame-ms", ["--frame-rise", "10/2"], "needs"],
  ["--frame-ms with no value after it, last", ["--frame-ms"], "valueless"],
  ['--count "", an empty value', ["--count", ""], "valueless"],
]
// The runs just inside each bound REFUSALS crosses: each draws its frames
// and exits 0.
const ACCEPTED = [
  ["--count 1", ["--count", "1"]],
  ["--count 4194304", ["--count", "4194304"]],
  ["--frame-ms 1000", ["--frame-ms", "1000"]],
  ["--frame-cost 1000", ["--frame-cost", "1000"]],
  ["--frame-stall 1000/2", ["--frame-stall", "1000/2"]],
  ["--frame-stall 1/1000", ["--frame-stall", "1/1000"]],
  ["--frame-rise 1/16", ["--frame-cost", "5", "--frame-rise", "1/16"]],
  ["--frame-rise 100000/1.5", ["--frame-cost", "5", "--frame-rise", "100000/1.5"]],
  ["--frame-rise 10/2 with --frame-ms", ["--frame-ms", "16", "--frame-rise", "10/2"]],
]
// Each guard of REFUSALS, by its key, and the edit that removes it alone:
// each run that guard refuses then draws its frames and exits 0, or fails
// past the flags, never with 2.
const UNGUARDED = {
  count: ["if (!(n >= 1.0 && n <= toF64(COUNT_MAX) && Math.floor(n) === n)) {", "if (n < -1.0) {"],
  ms: ["if (!(ms > 0.0 && ms <= 1000.0)) {", "if (ms < -1.0) {"],
  cost: ["if (!(cost > 0.0 && cost <= 1000.0)) {", "if (cost < -1.0) {"],
  stall: [
    "!(stallMs > 0.0 && stallMs <= 1000.0 && every >= 2.0 && every <= 1000.0 && Math.floor(every) === every)",
    "stallMs < -1.0",
  ],
  rise: [
    "!(at >= 1.0 && at <= 100000.0 && Math.floor(at) === at && times > 1.0 && times <= 16.0)",
    "at < -1.0",
  ],
  needs: ["if (!(STATE[FRAME_COST] > 0.0 || STATE[FRAME_MS] > 0.0)) {", "if (STATE[FRAME_COST] < -1.0) {"],
  valueless: ['if (bare !== "") {', 'if (bare === "-") {'],
}
// The refused runs' frames under UNGUARDED, offscreen and few.
const REFUSAL_RUN = ["--offscreen", "--size", "320x180", "--frames", "2"]

// The demo's frame without the clear dispatch: the sums keep the frames
// before, so the third frame is brighter than its golden.
const NO_CLEAR = [
  "    gfxDispatch(IDS[6], clearGroupsOf(toF64(sw) * toF64(sh) * toF64(SPLAT_WORDS)), 1, 1)\n",
  "",
]

// The sprites draw's runs: fewer particles, as an instanced quad each costs
// a draw's fill where the splat costs one atomic add.
const SPRITES_COUNT = "65536"
const SPLAT_COUNT = "1048576"
// Each draw's grid runs: its name, its count and its goldens' prefix.
const DRAWS = [
  ["splat", SPLAT_COUNT, "particles-"],
  ["sprites", SPRITES_COUNT, "particles-sprites-"],
]

// The draw's palette changed: every lit cell's colour moves.
const PALETTE = ["let phase = vec3<f32>(0.0, 0.18, 0.42);", "let phase = vec3<f32>(0.5, 0.18, 0.42);"]

// A sink of the mutants' own, so what they compute is kept and touches no
// state the demo reads.
const SINK = [
  "const U = new Float32Array(16)\n",
  "const U = new Float32Array(16)\nconst SINK = new Float64Array(1)\n",
]

// A frame that walks every particle on the CPU, as a demo that simulated
// them there would. Its sum reaches an output, or the optimizer drops the
// walk as dead.
const CPU_WALK = [
  "  const count: i32 = toI32(STATE[COUNT])\n",
  '  const count: i32 = toI32(STATE[COUNT])\n  let walk: f64 = 0.0\n  for (let k: i32 = 0; k < count; k++) {\n    walk = walk + Math.sin(toF64(k))\n  }\n  if (walk === 0.5) {\n    console.error("walk")\n  }\n',
]

// A frame that keeps a string in its scope.
const FRAME_ALLOC = [
  "  const batch = new SpriteBatch(",
  "  const label: string = `frame ${STATE[FRAME]}`\n  SINK[0] = toF64(label.length)\n  const batch = new SpriteBatch(",
]

/** The demos copied to `dir` with `edits` applied to `name`: whether every edit applied once. */
const mutateDemos = (root, dir, name, edits) => {
  fs.rmSync(dir, { recursive: true, force: true })
  fs.mkdirSync(dir, { recursive: true })
  for (const entry of fs.readdirSync(path.join(root, DEMOS))) {
    if (entry.endsWith(".ts")) {
      fs.copyFileSync(path.join(root, DEMOS, entry), path.join(dir, entry))
    }
  }
  const file = path.join(dir, name)
  let text = fs.readFileSync(file, "utf8")
  let applied = true
  for (const [from, to] of edits) {
    applied = applied && text.split(from).length === 2
    text = text.replace(from, to)
  }
  fs.writeFileSync(file, text)
  return applied
}

/** The run's --bench line parsed, or null. */
const benchOf = (ran) => {
  const line = (ran?.stdout ?? "").split("\n").find((l) => l.startsWith("{"))
  try {
    return line ? JSON.parse(line) : null
  } catch {
    return null
  }
}

/** The grid the run printed after its --bench line. */
const gridOfRun = (ran) => {
  const lines = (ran?.stdout ?? "").split("\n")
  const at = lines.findIndex((l) => l.startsWith("{"))
  return at < 0 ? "" : lines.slice(at + 1).join("\n")
}

/** `exe` run with `args`, or null when it was not built. */
const run = (exe, args, timeout = 300000) => spawnSync(exe, args, { encoding: "utf8", timeout })

/** The flat-CPU runs of `exe`: each count's --bench line. */
const flatRuns = (exe) =>
  FLAT_COUNTS.map((count) =>
    run(exe, [
      "--offscreen",
      "--size",
      "320x180",
      "--frames",
      FLAT_FRAMES,
      "--bench",
      "0",
      "--count",
      `${count}`,
    ])
  )

/** The automatic count's two runs of `exe` under `draw` (sprites by default): no --count, then --count fixed at its start. */
const autoRuns = (exe, draw = AUTO_DRAW) =>
  [
    [AUTO_FRAMES, []],
    [AUTO_FIXED_FRAMES, AUTO_FIXED],
  ].map(([frames, extra]) =>
    run(exe, ["--offscreen", "--size", "320x180", "--frames", frames, "--bench", "0", ...draw, ...extra])
  )

/** The count a run's count line (`count N, least M, most K, moved F, moves V`) says it ended at, the least and the most it drew, the frame it last moved at and its moves, or null when there is none. */
const countsOf = (ran) => {
  const found = /^count (\d+), least (\d+), most (\d+), moved (\d+), moves (\d+)$/m.exec(ran?.stdout ?? "")
  return found ? [1, 2, 3, 4, 5].map((i) => Number(found[i])) : null
}

/** AUTO_STEPS (or only those at `only`) run on `exe` under the splat: each one's name, count line and whether that line shows what it must. */
const stepRuns = (exe, only = AUTO_STEPS.map((_, i) => i)) =>
  only.map((i) => {
    const [name, frames, flags, holds] = AUTO_STEPS[i]
    const ran = run(exe, [
      "--offscreen",
      "--size",
      "320x180",
      "--frames",
      frames,
      "--bench",
      "0",
      "--draw",
      "splat",
      ...flags,
    ])
    const counts = ran.status === 0 ? countsOf(ran) : null
    return {
      name,
      line: counts
        ? `${flags.join(" ")}: count ${counts[0]}, least ${counts[1]}, most ${counts[2]}, moved ${counts[3]}, moves ${counts[4]}`
        : null,
      ran,
      ok: counts !== null && holds(...counts),
    }
  })

/**
 * The count `exe`'s automatic run ended at, and the fixed run at that count's
 * frame in ms (null at the cap, which needs none): with whether the count
 * lands, and the lines it was judged on. `startMs` is the fixed AUTO_START
 * run's frame. The floor lands only when that frame was above the band, so a
 * count lowered there had to fall. A count lowered once and held lands when
 * its fixed frame is no faster than AUTO_HELPED of the start's: the drop did
 * not help, as on a device whose frame is mostly not the particles, and the
 * demo holds rather than empty the screen.
 */
const autoLanding = (exe, startMs) => {
  const ran = run(exe, [
    "--offscreen",
    "--size",
    "320x180",
    "--frames",
    AUTO_FRAMES,
    "--bench",
    "0",
    ...AUTO_DRAW,
  ])
  const counts = ran.status === 0 ? countsOf(ran) : null
  if (counts === null) {
    return {
      lands: false,
      detail: (ran.stdout ?? "").split("\n")[0] || `exit ${ran.status}: ${ran.stderr ?? ""}`,
    }
  }
  const count = counts[0]
  const line = `auto ended at count ${count} (least ${counts[1]}, most ${counts[2]}, moves ${counts[4]})`
  if (count >= AUTO_CAP) {
    return { lands: true, detail: `${line}, at the cap` }
  }
  const start = startMs === null ? "no fixed start frame" : `fixed ${AUTO_START} at ${startMs.toFixed(2)} ms`
  if (count <= AUTO_FLOOR) {
    return {
      lands: startMs !== null && startMs > AUTO_LAND[1],
      detail: `${line}, at the floor; ${start}, band ${AUTO_LAND[0].toFixed(2)} to ${AUTO_LAND[1].toFixed(2)} ms`,
    }
  }
  const fixed = run(exe, [
    "--offscreen",
    "--size",
    "320x180",
    "--frames",
    AUTO_FIXED_FRAMES,
    "--bench",
    "0",
    ...AUTO_DRAW,
    "--count",
    `${count}`,
  ])
  const bench = benchOf(fixed)
  const ms = bench !== null && bench.fpsMedian > 0 ? 1000 / bench.fpsMedian : null
  const inBand = ms !== null && ms >= AUTO_LAND[0] && ms <= AUTO_LAND[1]
  const unhelped =
    counts[4] === 1 &&
    counts[1] === count &&
    count < AUTO_START &&
    ms !== null &&
    startMs !== null &&
    ms >= startMs * AUTO_HELPED
  return {
    lands: fixed.status === 0 && (inBand || unhelped),
    detail: `${line}; fixed there: ${ms === null ? shownFixed(fixed) : `${ms.toFixed(2)} ms a frame on ${bench.adapter}`}, band ${AUTO_LAND[0].toFixed(2)} to ${AUTO_LAND[1].toFixed(2)} ms; ${start}${unhelped ? ", held after a drop that did not help" : ""}`,
  }
}

/** A fixed run's failure, briefly. */
const shownFixed = (ran) => `exit ${ran.status}: ${(ran.stderr ?? "").split("\n")[0]}`

/** Whether the larger count's cpuMsMedian stays within the flat bound of the smaller's. */
const flat = (small, large) =>
  small !== null &&
  large !== null &&
  large.cpuMsMedian <= Math.max(FLAT_RATIO * small.cpuMsMedian, FLAT_FLOOR_MS)

/** `file` linked to `exe` against the gfx libraries in `prefix`. */
const link = (nish, cwd, prefix, file, exe) =>
  spawnSync(nish, [file, "--link", exe], {
    cwd,
    encoding: "utf8",
    env: { ...process.env, NISH_GFX_PREFIX: prefix },
  })

/**
 * The step check and its two imports copied under `dir` at their own paths,
 * with `from` replaced by `to` in the kernel: whether the edit applied once.
 */
const mutate = (root, dir, from, to) => {
  fs.rmSync(dir, { recursive: true, force: true })
  for (const file of [STEP, REFERENCE, KERNEL]) {
    fs.mkdirSync(path.join(dir, path.dirname(file)), { recursive: true })
    fs.copyFileSync(path.join(root, file), path.join(dir, file))
  }
  const kernel = path.join(dir, KERNEL)
  const text = fs.readFileSync(kernel, "utf8")
  fs.writeFileSync(kernel, text.replace(from, to))
  return text.split(from).length === 2
}

// biome-ignore lint/style/noDefaultExport: tests/gfx.js calls each checks module's default export.
export default ({ check, skip, shown, nish, root, buildDir }) => {
  const prefix = gfxPrefix(root)
  if (!prefix) {
    skip(
      "gfx: SDL3 and wgpu-native are not installed, so tests/gfx/particles-step.ts is not run: run scripts/fetch-gfx.sh"
    )
    return
  }
  const exe = path.join(buildDir, "particles-step")
  const built = link(nish, root, prefix, STEP, exe)
  check("gfx: tests/gfx/particles-step.ts links natively", built.status === 0, shown(built))
  if (built.status !== 0) {
    return
  }
  const ran = spawnSync(exe, [], { encoding: "utf8", timeout: 120000 })
  if (ran.status === 77) {
    skip(`gfx: no GPU adapter answered (${ran.stdout.trim()}), so tests/gfx/particles-step.ts is not run`)
    return
  }
  check(
    "gfx: the particles kernels' seed and 60 steps of 1024 particles on the GPU match the Nish reference within 0.0005",
    ran.status === 0 &&
      ran.stdout.includes("moved yes\n") &&
      ran.stdout.includes("particles match the reference over 60 steps of 1024: worst "),
    shown(ran)
  )
  check(
    "gfx: the particles kernels' 8 attractor steps of 1024 particles on the GPU each match the Nish reference within 0.002",
    ran.status === 0 &&
      ran.stdout.includes("attract moved yes\n") &&
      ran.stdout.includes("attract steps match the reference over 8 steps of 1024: worst "),
    shown(ran)
  )
  check(
    "gfx: the particles splat of 1024 stepped particles into 64x48 sums the GPU's clear first wiped matches the Nish reference within 0.002 of the scale a particle but for at most 24 sums, and 1024 particles on one pixel sum to at most 2^32 - 1",
    ran.status === 0 &&
      ran.stdout.includes("largest sum 4294966272, fits a u32 yes\n") &&
      ran.stdout.includes("splat matches the reference\n"),
    shown(ran)
  )

  for (const [what, from, to, miss] of MUTANTS) {
    const dir = path.join(buildDir, "particles-mutant")
    const applied = mutate(root, dir, from, to)
    const mutantExe = path.join(dir, "particles-step")
    const linked = applied ? link(nish, dir, prefix, STEP, mutantExe) : { status: 1, stdout: "", stderr: "" }
    const mutant =
      linked.status === 0 ? spawnSync(mutantExe, [], { encoding: "utf8", timeout: 120000 }) : linked
    check(
      `gfx: a particles kernel with ${what} changed misses the Nish reference`,
      applied && linked.status === 0 && mutant.status === 1 && mutant.stdout.includes(miss),
      applied ? shown(mutant) : `the edit of ${what} did not apply once to ${KERNEL}`
    )
  }
  demoChecks({ check, skip, shown, nish, root, buildDir, prefix })
}

/** The demo's checks: its goldens, its palette mutant, its arena and its flat CPU time. */
const demoChecks = ({ check, skip, shown, nish, root, buildDir, prefix }) => {
  const exe = path.join(buildDir, "particles")
  const built = link(nish, root, prefix, path.join(DEMOS, "particles.ts"), exe)
  check(
    "gfx: examples/gfx/demos/particles.ts links natively on the demo harness",
    built.status === 0,
    shown(built)
  )
  if (built.status !== 0) {
    return
  }
  const grids = {}
  for (const [draw, count, golden] of DRAWS) {
    for (const mode of MODES) {
      const ran = run(exe, gridRun(draw, count, mode), 120000)
      if (ran.status === 77) {
        skip(
          `gfx: no GPU adapter answered (${ran.stderr.trim()}), so examples/gfx/demos/particles.ts is not drawn`
        )
        return
      }
      grids[`${golden}${mode}`] = gridOfRun(ran)
      const bench = benchOf(ran)
      const verdict =
        ran.status === 0 && bench?.style === "neon"
          ? matchGrid(`${golden}${mode}`, grids[`${golden}${mode}`], GRID_TOLERANCE)
          : shown(ran)
      check(
        `gfx: examples/gfx/demos/particles.ts --draw ${draw} --mode ${mode} with ${count} particles at 320x180 and --time 2 reads back as tests/gfx/grids/${golden}${mode}.txt in the neon style`,
        verdict === null,
        verdict ?? ""
      )
    }
  }
  check(
    "gfx: the two modes of examples/gfx/demos/particles.ts read back as two different grids, and so do its two draws",
    grids["particles-attract"] !== grids["particles-flow"] &&
      grids["particles-attract"] !== "" &&
      grids["particles-attract"] !== grids["particles-sprites-attract"],
    Object.entries(grids)
      .map(([k, g]) => `${k}:\n${g}`)
      .join("\n")
  )

  const clearDir = path.join(buildDir, "particles-no-clear")
  const clearApplied = mutateDemos(root, clearDir, "particles.ts", [NO_CLEAR])
  const clearExe = path.join(buildDir, "particles-no-clear-exe")
  const clearBuilt = clearApplied
    ? link(nish, root, prefix, path.join(clearDir, "particles.ts"), clearExe)
    : null
  for (const mode of MODES) {
    const ran = clearBuilt?.status === 0 ? run(clearExe, gridRun("splat", SPLAT_COUNT, mode), 120000) : null
    const want = readGrid(`particles-${mode}`)
    check(
      `gfx: examples/gfx/demos/particles.ts with no clear dispatch before the splat misses tests/gfx/grids/particles-${mode}.txt`,
      ran?.status === 0 && want !== null && gridDifference(want, gridOfRun(ran), GRID_TOLERANCE) !== null,
      clearApplied
        ? shown(ran ?? clearBuilt)
        : "the clear dispatch's text is not in particles.ts exactly once"
    )
  }

  const paletteDir = path.join(buildDir, "particles-palette")
  const paletteApplied = mutateDemos(root, paletteDir, "particles-kernel.ts", [PALETTE])
  const paletteExe = path.join(buildDir, "particles-palette-exe")
  const paletteBuilt = paletteApplied
    ? link(nish, root, prefix, path.join(paletteDir, "particles.ts"), paletteExe)
    : null
  for (const mode of MODES) {
    const ran =
      paletteBuilt?.status === 0 ? run(paletteExe, gridRun("splat", SPLAT_COUNT, mode), 120000) : null
    const want = readGrid(`particles-${mode}`)
    check(
      `gfx: examples/gfx/demos/particles.ts with the draw's palette changed misses tests/gfx/grids/particles-${mode}.txt`,
      ran?.status === 0 && want !== null && gridDifference(want, gridOfRun(ran), GRID_TOLERANCE) !== null,
      paletteApplied
        ? shown(ran ?? paletteBuilt)
        : "the palette's text is not in particles-kernel.ts exactly once"
    )
  }

  const runs = flatRuns(exe)
  const benches = runs.map(benchOf)
  for (const [i, count] of FLAT_COUNTS.entries()) {
    check(
      `gfx: ${FLAT_FRAMES} frames of examples/gfx/demos/particles.ts --count ${count} leave no arena bytes behind (allocsPerFrame 0) and a draw holds more than 0 and at most ${DRAW_ARENA_BYTES} arena bytes (drawArenaBytes)`,
      runs[i].status === 0 &&
        benches[i]?.frames === Number(FLAT_FRAMES) &&
        benches[i]?.allocsPerFrame === 0 &&
        benches[i]?.drawArenaBytes > 0 &&
        benches[i]?.drawArenaBytes <= DRAW_ARENA_BYTES,
      shown(runs[i])
    )
  }
  check(
    `gfx: a frame of examples/gfx/demos/particles.ts records in at most ${FLAT_RATIO} times the CPU time (cpuMsMedian, or ${FLAT_FLOOR_MS} ms) at --count 1048576 as at --count 1024`,
    flat(benches[0], benches[1]),
    runs.map((r) => (r.stdout ?? "").split("\n")[0]).join("\n")
  )

  const allocDir = path.join(buildDir, "particles-alloc")
  const allocApplied = mutateDemos(root, allocDir, "particles.ts", [SINK, FRAME_ALLOC])
  const allocExe = path.join(buildDir, "particles-alloc-exe")
  const allocBuilt = allocApplied
    ? link(nish, root, prefix, path.join(allocDir, "particles.ts"), allocExe)
    : null
  const allocRan =
    allocBuilt?.status === 0
      ? run(allocExe, [
          "--offscreen",
          "--size",
          "320x180",
          "--frames",
          FLAT_FRAMES,
          "--bench",
          "0",
          "--count",
          "1024",
        ])
      : null
  const allocBench = benchOf(allocRan)
  check(
    `gfx: a frame of examples/gfx/demos/particles.ts that keeps a string in its scope holds more than ${DRAW_ARENA_BYTES} arena bytes a draw`,
    allocBench !== null && allocBench.drawArenaBytes > DRAW_ARENA_BYTES,
    allocApplied
      ? shown(allocRan ?? allocBuilt)
      : "the frame mutation's text is not in particles.ts exactly once"
  )

  const walkDir = path.join(buildDir, "particles-walk")
  const walkApplied = mutateDemos(root, walkDir, "particles.ts", [CPU_WALK])
  const walkExe = path.join(buildDir, "particles-walk-exe")
  const walkBuilt = walkApplied ? link(nish, root, prefix, path.join(walkDir, "particles.ts"), walkExe) : null
  const walkRuns = walkBuilt?.status === 0 ? flatRuns(walkExe) : null
  const walkBenches = walkRuns ? walkRuns.map(benchOf) : [null, null]
  check(
    "gfx: examples/gfx/demos/particles.ts with a frame that walks every particle on the CPU fails the flat CPU time bound",
    walkBenches[0] !== null && walkBenches[1] !== null && !flat(walkBenches[0], walkBenches[1]),
    walkDetail(walkApplied, walkRuns, walkBuilt, shown)
  )
  autoChecks({ check, shown, nish, root, buildDir, prefix, exe })
  stepChecks({ check, shown, nish, root, buildDir, prefix, exe })
  refusalChecks({ check, shown, nish, root, buildDir, prefix, exe })
}

/** Each of REFUSALS exits 2 on the demo and none does with its own guard removed alone; each of ACCEPTED exits 0. */
const refusalChecks = ({ check, shown, nish, root, buildDir, prefix, exe }) => {
  for (const [name, flags] of REFUSALS) {
    const ran = run(exe, [...REFUSAL_RUN, ...flags], 60000)
    check(
      `gfx: examples/gfx/demos/particles.ts refuses ${name} with exit status 2`,
      ran.status === 2,
      `exit ${ran.status}: ${(ran.stderr ?? "").trim()}`
    )
  }
  for (const [name, flags] of ACCEPTED) {
    const ran = run(exe, [...REFUSAL_RUN, ...flags], 120000)
    check(
      `gfx: examples/gfx/demos/particles.ts takes ${name}, just inside its bound, and exits 0`,
      ran.status === 0,
      `exit ${ran.status}: ${(ran.stderr ?? "").trim()}`
    )
  }
  for (const [key, edit] of Object.entries(UNGUARDED)) {
    const mutantDir = path.join(buildDir, `particles-unguarded-${key}`)
    const applied = mutateDemos(root, mutantDir, "particles.ts", [edit])
    const mutantExe = path.join(buildDir, `particles-unguarded-${key}-exe`)
    const built = applied ? link(nish, root, prefix, path.join(mutantDir, "particles.ts"), mutantExe) : null
    for (const [name, flags] of REFUSALS.filter((r) => r[2] === key)) {
      const ran = built?.status === 0 ? run(mutantExe, [...REFUSAL_RUN, ...flags], 120000) : null
      let detail = "the guard's text is not in particles.ts exactly once"
      if (applied) {
        detail = ran ? `exit ${ran.status}: ${(ran.stderr ?? "").trim()}` : shown(built)
      }
      check(
        `gfx: examples/gfx/demos/particles.ts with only its ${key} guard removed does not refuse ${name} with exit status 2`,
        ran !== null && ran.status !== null && ran.status !== 2,
        detail
      )
    }
  }
}

/** The automatic count under synthetic frame times: each of AUTO_STEPS holds, and each mutant fails the step it names. */
const stepChecks = ({ check, shown, nish, root, buildDir, prefix, exe }) => {
  for (const step of stepRuns(exe)) {
    check(
      `gfx: examples/gfx/demos/particles.ts's automatic count under a synthetic frame: ${step.name}`,
      step.ok,
      step.line ?? shown(step.ran)
    )
  }
  for (const [what, edit, step, dir] of [
    ["reads each frame as twice as slow", AUTO_SLOW, 0, "particles-slow"],
    ["never moves", AUTO_STILL, 1, "particles-still-steps"],
    ["takes its window's mean frame", AUTO_MEAN, 2, "particles-mean-steps"],
    ["lowers again after a drop that did not help", AUTO_UNHELD, 3, "particles-unheld-steps"],
    ["doubles or quarters it, not toward its aim", AUTO_BANG, 4, "particles-bang-steps"],
    ["holds after a drop that helped", AUTO_OVERHELD, 5, "particles-overheld-steps"],
    ["keeps its last drop's frame after it settles", AUTO_STALE, 6, "particles-stale-steps"],
    ["holds a drop up to twice its frame", AUTO_ENDLESS, 7, "particles-endless-steps"],
  ]) {
    const mutantDir = path.join(buildDir, dir)
    const applied = mutateDemos(root, mutantDir, "particles.ts", [edit])
    const mutantExe = path.join(buildDir, `${dir}-exe`)
    const built = applied ? link(nish, root, prefix, path.join(mutantDir, "particles.ts"), mutantExe) : null
    const runs = built?.status === 0 ? stepRuns(mutantExe, [step]) : null
    let detail = "the mutation's text is not in particles.ts exactly once"
    if (applied) {
      detail = runs ? runs.map((r) => r.line ?? shown(r.ran)).join("\n") : shown(built)
    }
    check(
      `gfx: examples/gfx/demos/particles.ts with an automatic count that ${what} fails "${AUTO_STEPS[step][0]}"`,
      runs !== null && runs[0].line !== null && !runs[0].ok,
      detail
    )
  }
}

/** The automatic count's checks: it lowers a count the frame cannot hold, and its mutant that never moves does not. */
const autoChecks = ({ check, shown, nish, root, buildDir, prefix, exe }) => {
  const runs = autoRuns(exe)
  const benches = runs.map(benchOf)
  const fast = benches[1] !== null && benches[1].fpsMedian > AUTO_HELD_FPS
  const startMs = benches[1] !== null && benches[1].fpsMedian > 0 ? 1000 / benches[1].fpsMedian : null
  const fastRun = (binary) =>
    run(binary, [
      "--offscreen",
      "--size",
      "320x180",
      "--frames",
      AUTO_FAST_FRAMES,
      "--bench",
      "0",
      ...AUTO_DRAW,
    ])
  // The most the run drew, not where it ended: a shared runner that slows
  // after the raise lowers the count again, as it must (Metal's raised run
  // ended at 261120 after a slow stretch at fpsMedian 138, against 657 fixed).
  const raises = (ran) => ran.status === 0 && (countsOf(ran)?.[2] ?? 0) > AUTO_START
  if (fast) {
    const ran = fastRun(exe)
    check(
      `gfx: examples/gfx/demos/particles.ts --draw sprites with no --count, on a device that runs --count ${AUTO_START} above ${AUTO_HELD_FPS.toFixed(1)} fps, raises it above ${AUTO_START}, the count it starts from, within ${AUTO_FAST_FRAMES} frames`,
      raises(ran),
      `${benches[1].adapter}, --count ${AUTO_START} at an fpsMedian of ${benches[1].fpsMedian.toFixed(1)}\n${
        (ran.stdout ?? "")
          .split("\n")
          .filter((l) => l.startsWith("{") || l.startsWith("count "))
          .join("\n") || shown(ran)
      }`
    )
  } else {
    const landing = autoLanding(exe, startMs)
    check(
      `gfx: examples/gfx/demos/particles.ts --draw sprites with no --count ends ${AUTO_FRAMES} frames at 320x180 at a count whose frame lands in the band (${AUTO_LAND[0].toFixed(1)} to ${AUTO_LAND[1].toFixed(1)} ms), at the cap, at the floor from a start above the band, or held after one drop that did not speed the frame`,
      landing.lands,
      `${runs.map((r) => (r.stdout ?? "").split("\n")[0] || shown(r)).join("\n")}\n${landing.detail}`
    )
  }
  const stillDir = path.join(buildDir, "particles-still")
  const stillApplied = mutateDemos(root, stillDir, "particles.ts", [AUTO_STILL])
  const stillExe = path.join(buildDir, "particles-still-exe")
  const stillBuilt = stillApplied
    ? link(nish, root, prefix, path.join(stillDir, "particles.ts"), stillExe)
    : null
  const built = stillBuilt?.status === 0
  if (fast) {
    const ran = built ? fastRun(stillExe) : null
    check(
      "gfx: examples/gfx/demos/particles.ts with an automatic count that never moves fails the automatic count's raise above its start",
      ran !== null && ran.status === 0 && countsOf(ran) !== null && !raises(ran),
      walkDetail(stillApplied, ran ? [ran] : null, stillBuilt, shown) + (ran ? `\n${ran.stdout}` : "")
    )
    return
  }
  // Where the start count already lands on this device, a count that never
  // moves lands too: there the mutant is judged on the synthetic fast step,
  // which moves the count whatever the device.
  if (startMs !== null && startMs >= AUTO_LAND[0] && startMs <= AUTO_LAND[1]) {
    const steps = built ? stepRuns(stillExe, [1]) : null
    check(
      `gfx: examples/gfx/demos/particles.ts with an automatic count that never moves, on a device where --count ${AUTO_START} already lands, fails "${AUTO_STEPS[1][0]}"`,
      steps !== null && steps[0].line !== null && !steps[0].ok,
      steps ? (steps[0].line ?? shown(steps[0].ran)) : walkDetail(stillApplied, null, stillBuilt, shown)
    )
    return
  }
  const landing = built ? autoLanding(stillExe, startMs) : null
  check(
    "gfx: examples/gfx/demos/particles.ts with an automatic count that never moves fails the automatic count's landing in the band",
    landing !== null && !landing.lands,
    landing ? landing.detail : walkDetail(stillApplied, null, stillBuilt, shown)
  )
}

/** Why a particles.ts mutant's check failed: its edit not applied, its build (through `shown`), or its runs' --bench lines. */
const walkDetail = (applied, runs, built, shown) => {
  if (!applied) {
    return "the mutation's text is not in particles.ts exactly once"
  }
  if (!runs) {
    return shown(built)
  }
  return runs.map((r) => (r.stdout ?? "").split("\n")[0]).join("\n")
}
