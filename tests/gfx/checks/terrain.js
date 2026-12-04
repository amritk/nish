// WP89 S17's checks: examples/gfx/demos/terrain.ts, a landscape that
// terrain-sim.ts renders on the CPU, a column band a thread, and the demo
// presents through the pixel-art chain. With no GPU first: bench/gfx-terrain/
// main.ts draws the fixed frame (a 2048-texel map at 320x180, --time 40, where
// the camera faces the low sun) and its 16 by 9 grid matches
// tests/gfx/grids/terrain-bench.txt; a build of the renderer with any of its
// six looks taken out (the fog, the slope light, the shadows, the snow, the
// ridges, the sun's glow) misses it. The bench answers one hash on one thread
// and on three, and its C twin bench/gfx-terrain/frame.c, built as
// bench/gfx-terrain/run.mjs builds it, answers the same hash and grid plain
// and with pthreads; a one-op edit to the C misses the hash.
// Then on the GPU: the demo's frame, at --scale 1, reads back as
// tests/gfx/grids/terrain-pixel.txt by default and terrain-none.txt under
// --style none, and the latter matches the bench's grid. The automatic
// scale, driven by --frame-ms so no check depends on the runner's speed,
// holds at 16 ms, lowers at 40 ms, raises at 5 ms and rides out a stall
// every 7th frame; builds that move it inside the band, step it the wrong
// way or read the window's mean miss those. A run leaves no arena bytes
// behind a frame, and a build whose frame keeps a string holds more a draw.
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

// The pixel-art frame's tolerance. The chain snaps each pixel to a palette
// and a dither, so a scene colour within 3 lands on another ink on another
// rasteriser: at --time 40 the recorded grid (lavapipe on LLVM 20.1.2) was
// 10 a channel from llvmpipe on LLVM 21.1.8 and from Metal in CI, which were
// 9 apart. The --style none frame misses the pixel grid by more than 12 in
// 125 of its 144 cells, and a check below holds that it misses.
const PIXEL_TOLERANCE = 12

// The hash checks' map and frame: a 256-texel map makes fast.
const HASH_RUN = ["--side", "256", "--size", "320x180", "--frames", "1", "--time", TIME]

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

// Each refused before the GPU opens.
const BAD_FLAGS = [
  ["--scale", "0"],
  ["--scale", "2"],
  ["--scale", "NaN"],
  ["--scale"],
  ["--frame-ms", "0"],
  ["--frame-ms", "1001"],
  ["--frame-ms", "NaN"],
  ["--frame-stall", "5"],
  ["--frame-stall", "5/1"],
  ["--frame-stall", "5/2.5"],
  ["--frame-stall", "0/7"],
]

// The automatic scale's runs: 120 frames, each timed at --frame-ms, against
// the 60 Hz period an offscreen run assumes. The scale starts at 32 64ths.
const AUTO_RUN = ["--offscreen", "--size", "64x36", "--frames", "120", "--bench", "0"]
const AUTO_CASES = [
  ["16 ms frames hold the scale at 32 64ths", ["--frame-ms", "16"], { scale: 32, least: 32 }],
  ["40 ms frames lower the scale to 8 64ths", ["--frame-ms", "40"], { scale: 8, least: 8 }],
  ["5 ms frames raise the scale to 63 64ths", ["--frame-ms", "5"], { scale: 63, least: 32 }],
  [
    "5 ms frames with a 200 ms stall every 7th raise the scale to 64 64ths and never lower it",
    ["--frame-ms", "5", "--frame-stall", "200/7"],
    { scale: 64, least: 32 },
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
 * beside it there, linked to `exe`: the build's result, or null when the
 * import's text is not in main.ts exactly once.
 */
const linkBenchIn = (nish, root, dir, exe) => {
  const from = "../../examples/gfx/demos/terrain-sim.ts"
  const text = fs.readFileSync(path.join(root, BENCH, "main.ts"), "utf8")
  if (text.split(from).length !== 2) {
    return null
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

/** The grid the run printed after its --bench line. */
const gridOfRun = (ran) => {
  const lines = (ran.stdout ?? "").split("\n")
  const at = lines.findIndex((l) => l.startsWith("{"))
  return at < 0 ? "" : lines.slice(at + 1).join("\n")
}

/** The `scale S, least L` line's two 64ths, or null. */
const scaleOf = (ran) => {
  const m = (ran?.stdout ?? "").match(/^scale (\d+), least (\d+)$/m)
  return m ? { scale: Number(m[1]), least: Number(m[2]) } : null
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
  // A malformed --scale, --frame-ms or --frame-stall is refused before the GPU opens.
  const refusals = BAD_FLAGS.map((argv) => [argv, spawnSync(exe, argv, { encoding: "utf8", timeout: 60000 })])
  const accepted = refusals.filter(
    ([, ran]) => !(ran.status === 2 && ran.stdout === "" && ran.stderr.trim().split("\n").length === 1)
  )
  check(
    "gfx: a malformed --scale, --frame-ms or --frame-stall value of examples/gfx/demos/terrain.ts (0, past its top, NaN, missing, a stall with no slash, a fraction or 1 for EVERY) exits 2 with one line on stderr and nothing on stdout",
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

  // The default run, pixel art, and --style none against their goldens.
  const firstBench = benchOf(first)
  const pixelDiffers =
    first.status === 0 && firstBench?.style === "pixel" && firstBench?.scale === 1
      ? matchGrid("terrain-pixel", gridOfRun(first), PIXEL_TOLERANCE)
      : "not run"
  check(
    `gfx: examples/gfx/demos/terrain.ts at 320x180, --scale 1 and --time ${TIME} reads back as tests/gfx/grids/terrain-pixel.txt, its --bench line naming style pixel`,
    pixelDiffers === null,
    `${pixelDiffers}\n${shown(first)}`
  )
  const plain = run(exe, [...RUN, "--style", "none"])
  const plainBench = benchOf(plain)
  const plainGrid = plain.status === 0 && plainBench?.style === "none" ? gridOfRun(plain) : null
  const plainDiffers = plainGrid === null ? "not run" : matchGrid("terrain-none", plainGrid, TOLERANCE)
  check(
    `gfx: examples/gfx/demos/terrain.ts --style none at 320x180, --scale 1 and --time ${TIME} reads back as tests/gfx/grids/terrain-none.txt`,
    plainDiffers === null,
    `${plainDiffers}\n${shown(plain)}`
  )
  const sameDiffers =
    plainGrid !== null && benchGrid !== null ? gridDifference(benchGrid, plainGrid, TOLERANCE) : "not run"
  check(
    `gfx: examples/gfx/demos/terrain.ts --style none presents the frame bench/gfx-terrain/main.ts draws, its grid within ${TOLERANCE} of the bench's in every channel`,
    sameDiffers === null,
    `${sameDiffers}\n${shown(plain)}`
  )
  const pixelWant = readGrid("terrain-pixel")
  check(
    `gfx: examples/gfx/demos/terrain.ts --style none misses tests/gfx/grids/terrain-pixel.txt within its ${PIXEL_TOLERANCE}, so that tolerance still sees the style chain`,
    plainGrid !== null &&
      pixelWant !== null &&
      gridDifference(pixelWant, plainGrid, PIXEL_TOLERANCE) !== null,
    shown(plain)
  )

  // The automatic scale, by --frame-ms, and its mutants.
  const autoRuns = AUTO_CASES.map(([, flags]) => run(exe, [...AUTO_RUN, ...flags]))
  AUTO_CASES.forEach(([name, flags, wantScale], n) => {
    const ran = autoRuns[n]
    const got = ran.status === 0 ? scaleOf(ran) : null
    check(
      `gfx: examples/gfx/demos/terrain.ts --frame-ms: ${name} over 120 frames (${flags.join(" ")}), allocating nothing a frame`,
      got !== null &&
        got.scale === wantScale.scale &&
        got.least === wantScale.least &&
        benchOf(ran)?.allocsPerFrame === 0,
      shown(ran)
    )
  })
  AUTO_MUTANTS.forEach(([what, edit, against], n) => {
    const [name, flags, wantScale] = AUTO_CASES[against]
    const dir = path.join(buildDir, `terrain-auto-${n}`)
    const applied = mutate(root, dir, "terrain.ts", [edit])
    const mutantExe = path.join(buildDir, `terrain-auto-${n}-exe`)
    const mutantBuilt = applied ? link(nish, root, prefix, path.join(dir, "terrain.ts"), mutantExe) : null
    const ran = mutantBuilt?.status === 0 ? run(mutantExe, [...AUTO_RUN, ...flags]) : null
    const got = ran?.status === 0 ? scaleOf(ran) : null
    check(
      `gfx: examples/gfx/demos/terrain.ts built with ${what} fails "${name}" (${flags.join(" ")})`,
      got !== null && (got.scale !== wantScale.scale || got.least !== wantScale.least),
      applied ? shown(ran ?? mutantBuilt) : `the mutation for ${what} is not in terrain.ts exactly once`
    )
  })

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
  const allocApplied = mutate(root, allocDir, "terrain.ts", [FRAME_ALLOC])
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
      : "the frame mutation's text is not in terrain.ts exactly once"
  )
}
