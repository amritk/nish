// WP89 S17's checks: examples/gfx/demos/terrain.ts, a landscape that
// terrain-sim.ts renders on the CPU, a column band a thread, and the demo
// presents. With no GPU first: bench/gfx-terrain/
// main.ts draws the fixed frame (a 2048-texel map at 320x180, --time 40, where
// the camera faces the low sun) and its 16 by 9 grid matches
// tests/gfx/grids/terrain-bench.txt; a build of the renderer with any of its
// six looks taken out (the fog, the slope light, the shadows, the snow, the
// ridges, the sun's glow) misses it. The bench answers one hash on one thread
// and on three, and its C twin bench/gfx-terrain/frame.c, built as
// bench/gfx-terrain/run.mjs builds it, answers the same hash and grid plain
// and with pthreads; a one-op edit to the C misses the hash.
// Then on the GPU: the demo's frame, at --scale 1, reads back as the
// bench's golden and as this run's bench frame. The automatic scale, driven by --frame-ms or the
// closed-loop --frame-cost so no check depends on the runner's speed, holds
// at 16 ms, lowers at 40 ms, raises at 5 ms, rides out a stall every 7th
// frame, settles where a frame's cost meets the period, follows a mid-run
// slowdown, and never moves past the 960x540 cap; with --frame-work timing
// the work apart from the interval, it steers on the interval without
// --vsync (40 ms intervals of 2 ms work lower it) and on the work under it
// (16 ms intervals of 5 ms work raise it). Builds that move it inside the
// band, step it the wrong way or linearly, read the window's mean, drop
// either of the cap's clamps or steer on the wrong time miss those. A run
// leaves no arena bytes behind a frame, and
// a build whose frame keeps a string holds more a draw.
// Each check reads the program's printed lines and exit status, never a
// tool's message. docs/security/gfx.md cites each check by its exact name.
import fs from "node:fs"
import path from "node:path"
import { spawnSync } from "node:child_process"
import { gfxPrefix } from "./game.js"
import { matchGrid, readGrid, gridDifference } from "../grid.js"

const DEMOS = path.join("examples", "gfx", "demos")
const BENCH = path.join("bench", "gfx-terrain")

// The fixed frame: --time 40 is where the camera's path (a 64-second loop)
// faces the sun, so its glow, the shadows cast toward the camera and the
// snow are all in view; the default --side is the demo's 2048.
const TIME = "40"
const BENCH_RUN = ["--size", "320x180", "--frames", "1", "--time", TIME, "--grid"]
const RUN = [
  "--offscreen",
  "--size",
  "320x180",
  "--time",
  TIME,
  "--frames",
  "3",
  "--scale",
  "1",
  "--bench",
  "0",
  "--grid",
]

// How far a cell's mean may differ in a channel from its golden: each cell
// averages 20 by 20 pixels, so one device's rounding moves it by less.
const TOLERANCE = 3

// The hash checks' map and frame: a 256-texel map makes fast.
const HASH_RUN = ["--side", "256", "--size", "320x180", "--frames", "1", "--time", TIME]

// Three frames, so the bench's held (the arena bytes past its first frame)
// spans two, and a loop that makes a string each frame: held 32 in the
// recorded run.
const HELD_RUN = ["--side", "256", "--size", "320x180", "--frames", "3", "--time", TIME]
const HELD_MUTANT = [
  "    if (!drawOne(w, h, time)) {",
  "    if (!drawOne(w, h, time) || `${f}`.length < 0) {",
]

// The arena bytes a draw of terrain.ts holds between demoFrame and
// demoFrameEnd at --size 64x36 --scale 1: the renderer's eight column bands'
// answers (8 columns by 36 rows of i32 each) and their list, then the
// SpriteBatch and Camera2D: 9,800 measured, with 440 to spare. Measured where
// they fit in one arena chunk, since a mark is an address and two chunks'
// marks say nothing.
const DRAW_ARENA_BYTES = 10240
const ALLOC_RUN = ["--offscreen", "--size", "64x36", "--scale", "1", "--frames", "300", "--bench", "0"]

// bench/gfx-terrain/run.mjs's flags for frame.c, plain and threaded.
const C_FLAGS = ["-O3", "-ffp-contract=off"]
const C_THREADED = ["-DTERRAIN_PTHREADS", "-pthread"]

// One constant changed in frame.c's shading: the slope light's gain.
const C_MUTANT = ["double d = lit * sun * 1.55;", "double d = lit * sun * 1.50;"]

// Each of the renderer's looks taken out, one at a time, in terrain-sim.ts.
const LOOK_MUTANTS = [
  ["no fog", ["const f: f64 = FOG[k]", "const f: f64 = FOG[k] * 0.0"]],
  ["its slope light flat", ["const d: f64 = lit * sun * 1.55", "const d: f64 = 0.62 * sun * 1.55"]],
  ["no shadows", ["let sun: f64 = under / -6.0 + 1.0", "let sun: f64 = under / -6.0 * 0.0 + 1.0"]],
  ["no snow", ["h > snowLine && steep < 0.3", "h > snowLine + 9.0 && steep < 0.3"]],
  ["no ridges", ["ridge * lift * 0.9", "ridge * lift * 0.0"]],
  ["no sun glow", ["255.0 * glow * 0.9", "255.0 * glow * 0.0"]],
]

// Each refused before the GPU opens: each bound docs/security/gfx.md lists
// for --scale (an eighth up to 1), --frame-ms and --frame-work (more than 0
// up to 1000),
// --frame-stall (MS more than 0 up to 1000, EVERY a whole 2 to 1000) and
// --frame-cost (FULL and LATER more than 0 up to 1000, AT a whole 1 to
// 100000), on both sides, and each flag with no value.
const BAD_FLAGS = [
  ["--scale", "0"],
  ["--scale", "0.1"],
  ["--scale", "0.124"],
  ["--scale", "2"],
  ["--scale", "NaN"],
  ["--scale"],
  ["--frame-ms", "0"],
  ["--frame-ms", "1001"],
  ["--frame-ms", "NaN"],
  ["--frame-ms"],
  ["--frame-work", "0"],
  ["--frame-work", "1001"],
  ["--frame-work", "NaN"],
  ["--frame-work"],
  ["--frame-stall", "5"],
  ["--frame-stall", "5/1"],
  ["--frame-stall", "5/2.5"],
  ["--frame-stall", "0/7"],
  ["--frame-stall", "1001/7"],
  ["--frame-stall", "5/1001"],
  ["--frame-stall"],
  ["--frame-cost", "0"],
  ["--frame-cost", "1001"],
  ["--frame-cost", "40/60"],
  ["--frame-cost", "40/0/80"],
  ["--frame-cost", "40/100001/80"],
  ["--frame-cost", "40/1.5/80"],
  ["--frame-cost", "40/60/0"],
  ["--frame-cost", "40/60/1001"],
  ["--frame-cost"],
]

// The automatic scale's runs, against the 60 Hz period a synthetic run
// assumes; the scale starts at 32 64ths and the output's last line is
// `scale S, least L, moves M`, M the times it changed. --frame-ms times every
// frame alike; --frame-cost closes the loop, a frame costing FULL ms times
// the drawn share squared (its pixels), LATER from frame AT on: a smooth
// scale settles in a move or two and does not hunt. --frame-work times the
// work apart from the interval, as a CPU-only host's frame (the upload and
// present on other threads) or a vsync-held one does.
const AUTO_RUN = ["--offscreen", "--size", "64x36", "--frames", "120", "--bench", "0"]
const CAP_RUN = ["--offscreen", "--size", "1920x1080", "--frames", "40", "--bench", "0"]
const AUTO_CASES = [
  [
    "16 ms frames hold the scale at 32 64ths",
    [...AUTO_RUN, "--frame-ms", "16"],
    { scale: 32, least: 32, moves: 0 },
  ],
  [
    "40 ms frames lower the scale to 8 64ths",
    [...AUTO_RUN, "--frame-ms", "40"],
    { scale: 8, least: 8, moves: 3 },
  ],
  [
    "5 ms frames raise the scale to 63 64ths",
    [...AUTO_RUN, "--frame-ms", "5"],
    { scale: 63, least: 32, moves: 2 },
  ],
  [
    "5 ms frames with a 200 ms stall every 7th raise the scale to 64 64ths and never lower it",
    [...AUTO_RUN, "--frame-ms", "5", "--frame-stall", "200/7"],
    { scale: 64, least: 32, moves: 3 },
  ],
  [
    "a frame costing 40 ms a full share settles at 38 64ths in one move",
    [...AUTO_RUN, "--frame-cost", "40"],
    { scale: 38, least: 32, moves: 1 },
  ],
  [
    "a frame costing 40 ms a full share, slowing to 80 at frame 60, settles at 27 64ths in two moves",
    [...AUTO_RUN, "--frame-cost", "40/60/80"],
    { scale: 27, least: 27, moves: 2 },
  ],
  [
    "1920x1080 frames of 10 ms hold the scale at the 960x540 cap's 32 64ths and never move it",
    [...CAP_RUN, "--frame-ms", "10"],
    { scale: 32, least: 32, moves: 0 },
  ],
  [
    "40 ms intervals of 2 ms work without vsync lower the scale to 8 64ths",
    [...AUTO_RUN, "--frame-ms", "40", "--frame-work", "2"],
    { scale: 8, least: 8, moves: 3 },
  ],
  [
    "16 ms intervals of 5 ms work under --vsync raise the scale to 64 64ths",
    [...AUTO_RUN, "--vsync", "--frame-ms", "16", "--frame-work", "5"],
    { scale: 64, least: 32, moves: 3 },
  ],
  [
    "3840x2160 frames of 16 ms start at the 960x540 cap's 16 64ths and never move it",
    ["--offscreen", "--size", "3840x2160", "--frames", "40", "--bench", "0", "--frame-ms", "16"],
    { scale: 16, least: 16, moves: 0 },
  ],
]

// The automatic scale's mutants, each with the case it must fail.
const AUTO_MUTANTS = [
  [
    "a scale that moves inside the band",
    [
      "if (frameMs <= periodMs * AUTO_HIGH && frameMs >= periodMs * AUTO_LOW) {",
      "if (frameMs <= periodMs * AUTO_HIGH && frameMs >= periodMs * 2.0) {",
    ],
    0,
  ],
  [
    "a scale stepped the wrong way",
    ["Math.sqrt((periodMs * AUTO_AIM) / frameMs)", "Math.sqrt(frameMs / (periodMs * AUTO_AIM))"],
    1,
  ],
  [
    "a scale stepped the wrong way",
    ["Math.sqrt((periodMs * AUTO_AIM) / frameMs)", "Math.sqrt(frameMs / (periodMs * AUTO_AIM))"],
    2,
  ],
  [
    "a window read by its mean",
    ["const typical: f64 = windowMedian(toI32(measured))", "const typical: f64 = sum / measured"],
    3,
  ],
  // Linear in the time, not its square root: it overshoots and hunts (45
  // 64ths in 5 moves, and 23 in 6 after the slowdown).
  [
    "a scale stepped linearly",
    ["Math.sqrt((periodMs * AUTO_AIM) / frameMs)", "((periodMs * AUTO_AIM) / frameMs)"],
    4,
  ],
  [
    "a scale stepped linearly",
    ["Math.sqrt((periodMs * AUTO_AIM) / frameMs)", "((periodMs * AUTO_AIM) / frameMs)"],
    5,
  ],
  // No clamp to the cap's share: the scale wanders where it changes nothing.
  [
    "no clamp to the cap's share",
    [
      "const next: f64 = Math.min(autoScale(STATE[SCALE], typical, 1000.0 / hz), top)",
      "const next: f64 = autoScale(STATE[SCALE], typical, 1000.0 / hz)",
    ],
    6,
  ],
  // The frame's clamp: without it a window past twice the cap starts above
  // its top and the window's clamp moves it once.
  [
    "no clamp to the cap's share before a frame",
    ["      STATE[SCALE] = Math.min(STATE[SCALE], top)\n", ""],
    9,
  ],
  // Without vsync the work leaves out what other threads spend on the frame.
  [
    "a scale steered on the work without vsync",
    ["const steer: f64 = demoVsync() ? work : ms", "const steer: f64 = work"],
    7,
  ],
  // Under vsync the interval is the refresh however light the work, so the
  // larger of the two is the interval there.
  [
    "a scale steered on the larger of the interval and the work under vsync",
    ["const steer: f64 = demoVsync() ? work : ms", "const steer: f64 = Math.max(ms, work)"],
    8,
  ],
]

// A frame that allocates: a string grown 16 times in the frame's scope each
// draw, kilobytes the frame's scope frees at its end.
const FRAME_ALLOC = [
  "  const batch = new SpriteBatch(new Camera2D(w, h))\n",
  // biome-ignore lint/suspicious/noTemplateCurlyInString: Nish source text; the template is the program's
  '  const batch = new SpriteBatch(new Camera2D(w, h))\n  let label: string = ""\n  for (let i: i32 = 0; i < 16; i++) {\n    label = label + `frame ${STATE[FRAME]} `\n  }\n  STATE[FRAME] = STATE[FRAME] + toF64(label.length) * 0.0\n',
]

/** The demos copied to `dir` with `edits` applied to `name`: whether every edit applied. */
const mutate = (root, dir, name, edits) => {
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

/**
 * bench/gfx-terrain/main.ts copied to `dir`, importing the terrain-sim.ts
 * beside it there, with `edit` ([from, to]) made to it when given, linked to
 * `exe`: the build's result, or null when the import's or the edit's text is
 * not in main.ts exactly once.
 */
const linkBenchIn = (nish, root, dir, exe, edit = null) => {
  const from = "../../examples/gfx/demos/terrain-sim.ts"
  let text = fs.readFileSync(path.join(root, BENCH, "main.ts"), "utf8")
  if (text.split(from).length !== 2 || (edit !== null && text.split(edit[0]).length !== 2)) {
    return null
  }
  if (edit !== null) {
    text = text.replace(edit[0], edit[1])
  }
  const main = path.join(dir, "bench-main.ts")
  fs.writeFileSync(main, text.replace(from, "./terrain-sim.ts"))
  return spawnSync(nish, [main, "--link", exe, "--profile", "speed"], { cwd: root, encoding: "utf8" })
}

/** `file` linked to `exe` against the gfx libraries in `prefix`, at the profile the demo ships with. */
const link = (nish, root, prefix, file, exe) =>
  spawnSync(nish, [file, "--link", exe, "--profile", "speed"], {
    cwd: root,
    encoding: "utf8",
    env: { ...process.env, NISH_GFX_PREFIX: prefix },
  })

/** `exe` run with `args`, with `env` added. */
const run = (exe, args, env = {}) =>
  spawnSync(exe, args, { encoding: "utf8", timeout: 300000, env: { ...process.env, ...env } })

/** The bench's or the twin's `terrain[-c] side N size WxH ... hash H` line, or null. */
const frameOf = (ran) => {
  const m = (ran?.stdout ?? "").match(/^terrain(?:-c)? side (\d+) size (\d+x\d+)\b.*\bhash (\d+)/m)
  return m ? { side: m[1], size: m[2], hash: m[3] } : null
}

/** The grid a bench or twin run printed after its first line. */
const gridAfterLine = (ran) => (ran?.stdout ?? "").split("\n").slice(1).join("\n")

/** The run's --bench line parsed, or null. */
const benchOf = (ran) => {
  const line = (ran?.stdout ?? "").split("\n").find((l) => l.startsWith("{"))
  try {
    return line ? JSON.parse(line) : null
  } catch {
    return null
  }
}

/** The grid the run printed after its --bench line, up to its `inks` line. */
const gridOfRun = (ran) => {
  const lines = (ran.stdout ?? "").split("\n")
  const at = lines.findIndex((l) => l.startsWith("{"))
  return at < 0
    ? ""
    : lines
        .slice(at + 1)
        .filter((l) => !l.startsWith("inks "))
        .join("\n")
}

/** The `scale S, least L, moves M` line's three counts, or null. */
const scaleOf = (ran) => {
  const m = (ran?.stdout ?? "").match(/^scale (\d+), least (\d+), moves (\d+)$/m)
  return m ? { scale: Number(m[1]), least: Number(m[2]), moves: Number(m[3]) } : null
}

/**
 * The checks that need no GPU: the bench's frame against its golden and the
 * looks' mutants, its hash across thread counts, and its C twin. Answers the
 * bench's grid, or null.
 */
const renderChecks = ({ check, skip, shown, nish, root, buildDir }) => {
  const benchExe = path.join(buildDir, "terrain-bench")
  const benchBuilt = spawnSync(
    nish,
    [path.join(BENCH, "main.ts"), "--link", benchExe, "--profile", "speed"],
    {
      cwd: root,
      encoding: "utf8",
    }
  )
  const framed = benchBuilt.status === 0 ? run(benchExe, BENCH_RUN) : null
  const benchGrid = framed?.status === 0 && frameOf(framed)?.size === "320x180" ? gridAfterLine(framed) : null
  const differs = benchGrid === null ? "not run" : matchGrid("terrain-bench", benchGrid, TOLERANCE)
  check(
    `gfx: bench/gfx-terrain/main.ts draws a 2048-texel map at 320x180 and --time ${TIME} that reads back as tests/gfx/grids/terrain-bench.txt`,
    differs === null,
    `${differs}\n${shown(framed ?? benchBuilt)}`
  )
  const want = readGrid("terrain-bench")
  LOOK_MUTANTS.forEach(([name, edit], n) => {
    const dir = path.join(buildDir, `terrain-look-${n}`)
    const applied = mutate(root, dir, "terrain-sim.ts", [edit])
    const exe = path.join(buildDir, `terrain-look-${n}-exe`)
    const built = applied ? linkBenchIn(nish, root, dir, exe) : null
    const ran = built?.status === 0 ? run(exe, BENCH_RUN) : null
    check(
      `gfx: bench/gfx-terrain/main.ts built with ${name} in terrain-sim.ts misses tests/gfx/grids/terrain-bench.txt`,
      ran?.status === 0 && want !== null && gridDifference(want, gridAfterLine(ran), TOLERANCE) !== null,
      applied && built !== null
        ? shown(ran ?? built)
        : `the mutation for ${name} is not in terrain-sim.ts or main.ts exactly once`
    )
  })

  // One thread and three answer the same bits.
  const one = benchBuilt.status === 0 ? run(benchExe, HASH_RUN, { NISH_NUM_THREADS: "1" }) : null
  const reference = one?.status === 0 ? frameOf(one) : null
  const three = benchBuilt.status === 0 ? run(benchExe, HASH_RUN, { NISH_NUM_THREADS: "3" }) : null
  const threeGot = three?.status === 0 ? frameOf(three) : null
  check(
    "gfx: bench/gfx-terrain/main.ts draws a 256-texel map at 320x180 to the same hash on one thread and on three (NISH_NUM_THREADS)",
    reference !== null && reference.side === "256" && threeGot !== null && threeGot.hash === reference.hash,
    `${shown(one ?? benchBuilt)}\n${shown(three ?? benchBuilt)}`
  )

  // The bench's frames leave nothing in the arena past the first.
  const heldOf = (ran) => {
    const m = (ran?.stdout ?? "").match(/^terrain side \d+ size \S+ frames (\d+)\b.*\bheld (\S+)$/m)
    return m ? { frames: Number(m[1]), held: Number(m[2]) } : null
  }
  const heldRan = benchBuilt.status === 0 ? run(benchExe, HELD_RUN) : null
  const held = heldOf(heldRan)
  check(
    "gfx: bench/gfx-terrain/main.ts holds 0 arena bytes past its first frame over 3 frames of a 256-texel map at 320x180 (held)",
    held !== null && held.frames === 3 && held.held === 0,
    shown(heldRan ?? benchBuilt)
  )
  const heldDir = path.join(buildDir, "terrain-bench-held")
  mutate(root, heldDir, "terrain-sim.ts", [])
  const heldExe = path.join(buildDir, "terrain-bench-held-exe")
  const heldBuilt = linkBenchIn(nish, root, heldDir, heldExe, HELD_MUTANT)
  const heldMutant = heldBuilt?.status === 0 ? heldOf(run(heldExe, HELD_RUN)) : null
  check(
    "gfx: bench/gfx-terrain/main.ts with a string made each frame holds more than 0 arena bytes past its first frame over 3 frames (held)",
    heldMutant !== null && heldMutant.held > 0,
    heldBuilt === null
      ? "the held mutation's text is not in bench/gfx-terrain/main.ts exactly once"
      : `${JSON.stringify(heldMutant)}\n${shown(heldBuilt)}`
  )

  // The C twin, built as bench/gfx-terrain/run.mjs builds it, answers the
  // same hash and grid, plain and with pthreads, and a one-op edit does not.
  const cc = process.env.CC || "clang"
  const ccThere = spawnSync(cc, ["--version"], { encoding: "utf8" })
  if (ccThere.error || ccThere.status !== 0) {
    skip(
      `gfx: no C compiler ${cc} answered --version, so bench/gfx-terrain/frame.c is not checked against the Nish renderer`
    )
    return benchGrid
  }
  const frameC = path.join(root, BENCH, "frame.c")
  const buildC = (src, extra, exe) =>
    spawnSync(cc, [...C_FLAGS, ...extra, src, "-o", exe, "-lm"], { cwd: root, encoding: "utf8" })
  for (const [name, extra, args] of [
    ["on one thread", [], []],
    ["with pthreads on 3 threads", C_THREADED, ["--threads", "3"]],
  ]) {
    const exe = path.join(buildDir, `terrain-c-${extra.length === 0 ? "1t" : "pthreads"}`)
    const built = buildC(frameC, extra, exe)
    const ran = built.status === 0 ? run(exe, [...args, ...HASH_RUN]) : null
    const got = ran?.status === 0 ? frameOf(ran) : null
    check(
      `gfx: bench/gfx-terrain/frame.c built at -O3 -ffp-contract=off and run ${name} prints the hash bench/gfx-terrain/main.ts prints, for a 256-texel map at 320x180`,
      reference !== null && got !== null && got.side === "256" && got.hash === reference.hash,
      `bench: ${JSON.stringify(reference)}\n${shown(ran ?? built)}`
    )
    const gridRan = built.status === 0 ? run(exe, [...args, ...BENCH_RUN]) : null
    const gridDiffers =
      gridRan?.status === 0 && benchGrid !== null
        ? gridDifference(benchGrid, gridAfterLine(gridRan), 0)
        : "not run"
    check(
      `gfx: bench/gfx-terrain/frame.c run ${name} prints the grid bench/gfx-terrain/main.ts prints, cell for cell, for a 2048-texel map at 320x180 and --time ${TIME}`,
      gridDiffers === null,
      `${gridDiffers}\n${shown(gridRan ?? built)}`
    )
  }
  const mutantC = path.join(buildDir, "terrain-c-mutant.c")
  const cText = fs.readFileSync(frameC, "utf8")
  const cApplied = cText.split(C_MUTANT[0]).length === 2
  fs.writeFileSync(mutantC, cText.replace(C_MUTANT[0], C_MUTANT[1]))
  const mutantCExe = path.join(buildDir, "terrain-c-mutant")
  const mutantCBuilt = cApplied ? buildC(mutantC, [], mutantCExe) : null
  const mutantCRan = mutantCBuilt?.status === 0 ? run(mutantCExe, HASH_RUN) : null
  const mutantCGot = mutantCRan?.status === 0 ? frameOf(mutantCRan) : null
  check(
    "gfx: bench/gfx-terrain/frame.c with its slope light's gain changed prints another hash than bench/gfx-terrain/main.ts, for a 256-texel map at 320x180",
    reference !== null && mutantCGot !== null && mutantCGot.hash !== reference.hash,
    cApplied ? shown(mutantCRan ?? mutantCBuilt) : "the C mutation's text is not in frame.c exactly once"
  )
  return benchGrid
}

// biome-ignore lint/style/noDefaultExport: tests/gfx.js calls each checks module's default export.
export default (harness) => {
  const { check, skip, shown, nish, root, buildDir } = harness
  const benchGrid = renderChecks(harness)
  const prefix = gfxPrefix(root)
  if (!prefix) {
    skip(
      "gfx: SDL3 and wgpu-native are not installed, so examples/gfx/demos/terrain.ts is not drawn: run scripts/fetch-gfx.sh"
    )
    return
  }
  const exe = path.join(buildDir, "terrain")
  const built = link(nish, root, prefix, path.join(DEMOS, "terrain.ts"), exe)
  check(
    "gfx: examples/gfx/demos/terrain.ts links natively on the demo harness",
    built.status === 0,
    shown(built)
  )
  if (built.status !== 0) {
    return
  }
  // A malformed --scale, --frame-ms, --frame-work, --frame-stall or --frame-cost is refused before the GPU opens.
  const refusals = BAD_FLAGS.map((argv) => [argv, spawnSync(exe, argv, { encoding: "utf8", timeout: 60000 })])
  const accepted = refusals.filter(
    ([, ran]) => !(ran.status === 2 && ran.stdout === "" && ran.stderr.trim().split("\n").length === 1)
  )
  check(
    "gfx: a malformed --scale, --frame-ms, --frame-work, --frame-stall or --frame-cost value of examples/gfx/demos/terrain.ts (below its least or past its top on each side, NaN, missing, too few parts or a fraction for a count) exits 2 with one line on stderr and nothing on stdout",
    accepted.length === 0,
    accepted.map(([argv, ran]) => `${argv.join(" ")}: ${shown(ran)}`).join("\n")
  )
  const first = run(exe, RUN)
  if (first.status === 77) {
    skip(
      `gfx: no GPU adapter answered (${first.stderr.trim()}), so examples/gfx/demos/terrain.ts is not drawn`
    )
    return
  }

  // The default run against the bench's golden: the demo presents the frame
  // bench/gfx-terrain/main.ts draws.
  const firstBench = benchOf(first)
  const firstGrid = first.status === 0 && firstBench?.scale === 1 ? gridOfRun(first) : null
  const benchWant = readGrid("terrain-bench")
  const plainDiffers =
    firstGrid === null || benchWant === null ? "not run" : gridDifference(benchWant, firstGrid, TOLERANCE)
  check(
    `gfx: examples/gfx/demos/terrain.ts at 320x180, --scale 1 and --time ${TIME} reads back as tests/gfx/grids/terrain-bench.txt`,
    plainDiffers === null,
    `${plainDiffers}\n${shown(first)}`
  )
  const sameDiffers =
    firstGrid !== null && benchGrid !== null ? gridDifference(benchGrid, firstGrid, TOLERANCE) : "not run"
  check(
    `gfx: examples/gfx/demos/terrain.ts presents the frame bench/gfx-terrain/main.ts draws, its grid within ${TOLERANCE} of the bench's in every channel`,
    sameDiffers === null,
    `${sameDiffers}\n${shown(first)}`
  )

  // The automatic scale, by --frame-ms, --frame-work and --frame-cost, and its mutants.
  const sameScale = (got, want) =>
    got !== null && got.scale === want.scale && got.least === want.least && got.moves === want.moves
  for (const [name, args, wantScale] of AUTO_CASES) {
    const ran = run(exe, args)
    const got = ran.status === 0 ? scaleOf(ran) : null
    check(
      `gfx: examples/gfx/demos/terrain.ts's automatic scale: ${name} (${args.slice(1).join(" ")}), allocating nothing a frame`,
      sameScale(got, wantScale) && benchOf(ran)?.allocsPerFrame === 0,
      shown(ran)
    )
  }
  for (const [n, [what, edit, against]] of AUTO_MUTANTS.entries()) {
    const [name, args, wantScale] = AUTO_CASES[against]
    const dir = path.join(buildDir, `terrain-auto-${n}`)
    const applied = mutate(root, dir, "terrain-run.ts", [edit])
    const mutantExe = path.join(buildDir, `terrain-auto-${n}-exe`)
    const mutantBuilt = applied ? link(nish, root, prefix, path.join(dir, "terrain.ts"), mutantExe) : null
    const ran = mutantBuilt?.status === 0 ? run(mutantExe, args) : null
    const got = ran?.status === 0 ? scaleOf(ran) : null
    check(
      `gfx: examples/gfx/demos/terrain.ts built with ${what} fails "${name}" (${args.slice(1).join(" ")})`,
      got !== null && !sameScale(got, wantScale),
      applied ? shown(ran ?? mutantBuilt) : `the mutation for ${what} is not in terrain-run.ts exactly once`
    )
  }

  // A run allocates nothing a frame, and a draw holds only its bands' answers,
  // its batch and its camera.
  const lived = run(exe, ALLOC_RUN)
  const livedBench = benchOf(lived)
  check(
    `gfx: 300 frames of examples/gfx/demos/terrain.ts at 64x36 leave no arena bytes behind (allocsPerFrame 0) and a draw holds more than 0 and at most ${DRAW_ARENA_BYTES} arena bytes (drawArenaBytes)`,
    lived.status === 0 &&
      livedBench?.frames === 300 &&
      livedBench?.allocsPerFrame === 0 &&
      livedBench?.drawArenaBytes > 0 &&
      livedBench?.drawArenaBytes <= DRAW_ARENA_BYTES,
    shown(lived)
  )
  const allocDir = path.join(buildDir, "terrain-frame-alloc")
  const allocApplied = mutate(root, allocDir, "terrain-run.ts", [FRAME_ALLOC])
  const allocExe = path.join(buildDir, "terrain-frame-alloc-exe")
  const allocBuilt = allocApplied
    ? link(nish, root, prefix, path.join(allocDir, "terrain.ts"), allocExe)
    : null
  const allocRan = allocBuilt?.status === 0 ? run(allocExe, ALLOC_RUN) : null
  const allocBench = allocRan ? benchOf(allocRan) : null
  check(
    `gfx: a frame of examples/gfx/demos/terrain.ts that grows a string holds more than ${DRAW_ARENA_BYTES} arena bytes a draw over 300 frames at 64x36`,
    allocBench !== null && allocBench.drawArenaBytes > DRAW_ARENA_BYTES,
    allocApplied
      ? shown(allocRan ?? allocBuilt)
      : "the frame mutation's text is not in terrain-run.ts exactly once"
  )
}
