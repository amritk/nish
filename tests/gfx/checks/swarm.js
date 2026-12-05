// WP89 S16's checks: examples/gfx/demos/swarm.ts, a hundred thousand boids
// stepped by swarm-sim.ts and drawn as paper cut-outs through the riso chain.
// The demo is drawn natively offscreen at 320x180 at a fixed --time, and its
// readback, averaged into a 16 by 9 grid that the program prints with --grid,
// is matched against tests/gfx/grids/swarm-riso.txt; a build with one ink
// changed must miss it, and so must one with the cover camera or any of
// the frame's four readings of the flock taken out: the speed tint, the
// speed stretch, the streaks and the density fade. The hash the demo prints after the run must equal
// the one bench/gfx-swarm/main.ts prints for the same count and steps, a
// lane at a time on one thread, in every one of the demo's four step modes.
// Before any of that, with no GPU: the bench answers that hash in all four
// modes at a count that is no multiple of four, its C twin
// bench/gfx-swarm/step.c answers it too, built as bench/gfx-swarm/run.mjs
// builds it, and a one-op edit to the C, to the SIMD lane mask or to the
// parallel unpack each misses it.
// A 300-frame run that steps live must leave no arena bytes behind and hold
// no more per draw than the camera and the batch, and a build whose frame
// keeps a string must exceed that. Each check reads the program's printed
// lines and exit status, never a tool's message. docs/security/gfx.md cites
// each check by its exact name.
import fs from "node:fs"
import path from "node:path"
import { spawnSync } from "node:child_process"
import { gfxPrefix } from "./game.js"
import { matchGrid, readGrid, gridDifference } from "../grid.js"

const DEMOS = path.join("examples", "gfx", "demos")
const RUN = ["--offscreen", "--size", "320x180", "--time", "4", "--frames", "3", "--bench", "0", "--grid"]

// How far a cell's mean may differ in a channel from its golden: each cell
// averages 20 by 20 pixels, so one device's rounding moves it by less.
const TOLERANCE = 3

// The arena bytes a draw of swarm.ts holds between demoFrame and
// demoFrameEnd: its SpriteBatch and Camera2D, 48 under lavapipe, the same
// as styles.ts. The one Sprite every boid reuses is not an arena allocation.
const DRAW_ARENA_BYTES = 48

// The boids and steps the hash checks run: --time 1 pre-steps 120 steps at
// 120 Hz before the first frame, and the bench runs the same 120.
const HASH_COUNT = "2000"
const HASH_STEPS = "120"
const HASH_RUN = ["--offscreen", "--size", "320x180", "--time", "1", "--frames", "2", "--count", HASH_COUNT]

// A count no multiple of four, so the SIMD kernel's last run of four is
// partly masked off, and one a parallel map splits unevenly across workers.
const ODD_COUNT = "2003"

// The bench's four step modes, each by its flags.
const BENCH_MODES = [
  ["SIMD on one thread", ["--threads", "1"]],
  ["scalar on every core", ["--scalar"]],
  ["SIMD on every core", []],
]

// bench/gfx-swarm/run.mjs's flags for step.c, plain and threaded.
const C_FLAGS = ["-O3", "-ffp-contract=off"]
const C_THREADED = ["-DSWARM_PTHREADS", "-pthread"]

// One op changed in step.c's steer: alignment pulls away from the mean
// heading instead of toward it.
const C_MUTANT = ["fx = fx + (ax / n - vx) * ALIGN", "fx = fx + (ax / n + vx) * ALIGN"]

// The SIMD kernel's lane mask let lanes past a run's end through: a neighbour
// from the next run, or past the last boid, is summed. (`ne` keeps the
// operand the prover already bounds; `hi - j + 1` would not compile.)
const SIMD_MUTANT = ["lt(lanes, splatI32x4(hi - j))", "ne(lanes, splatI32x4(hi - j))"]

// The parallel modes' unpack stop one place short, so the last sorted
// place keeps the answer of the step before.
const PARALLEL_MUTANT = [
  "for (let k: i32 = 0; k < answers.length && k < NVX.length",
  "for (let k: i32 = 0; k < answers.length - 1 && k < NVX.length",
]

// The demo's four step modes, each by its flags.
const MODES = [
  ["scalar on one thread", ["--scalar", "--threads", "1"]],
  ["SIMD on one thread", ["--threads", "1"]],
  ["scalar on every core", ["--scalar"]],
  ["SIMD on every core", []],
]

// Each refused before the GPU opens: a count of 0, one past SWARM_MAX, a
// fraction, NaN, an empty string, a flag in the value's place, none at all,
// and a thread count but 1.
const BAD_FLAGS = [
  ["--count", "0"],
  ["--count", "1048577"],
  ["--count", "2.5"],
  ["--count", "NaN"],
  ["--count", ""],
  ["--count", "--scalar"],
  ["--count"],
  ["--threads", "2"],
]

// One ink changed: the rose's red, the first of inkOf's nine channels.
const INK_MUTANT = ["    case 0:\n      return 1.0\n", "    case 0:\n      return 0.1\n"]

// Each of the frame's readings of the flock taken out, one at a time: the
// camera fitting the world inside the frame instead of covering it, the
// tint pinned to the heading's ink, the cut-out pinned to its rest size, no
// streak drawn, and every cell read as crowded.
const READING_MUTANTS = [
  [
    "its camera fitting the world inside the frame",
    [
      "  camera.zoom = side > 0.0 ? Math.max(w, h) / side : 1.0\n",
      "  camera.zoom = side > 0.0 ? Math.min(w, h) / side : 1.0\n",
    ],
  ],
  [
    "its speed tint pinned to the heading's ink",
    ["      const over: f64 = fast * FAST_INK\n", "      const over: f64 = fast * 0.0\n"],
  ],
  [
    "its speed stretch pinned to the rest size",
    ["      const stretch: f64 = fast * STRETCH\n", "      const stretch: f64 = fast * 0.0\n"],
  ],
  ["no streaks", ["      if (k % 3 === 0 && fast > 0.0) {\n", "      if (k % 3 === 0 && fast > 2.0) {\n"]],
  [
    "every density cell read as crowded",
    ["  return ratio >= 1.0 ? 1.0 : ratio\n", "  return ratio >= 1.0 ? 1.0 : 1.0\n"],
  ],
]

// A frame that allocates: a string built into the frame's scope each draw.
const FRAME_ALLOC = [
  "  const batch = new SpriteBatch(camera)\n",
  // biome-ignore lint/suspicious/noTemplateCurlyInString: Nish source text; the template is the program's
  '  const batch = new SpriteBatch(camera)\n  const label: string = "boids " + `${swarmCount()}`\n  CFG[CFG_MODE] = CFG[CFG_MODE] + toF64(label.length) * 0.0\n',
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
 * bench/gfx-swarm/main.ts copied to `dir`, importing the swarm-sim.ts beside
 * it there, linked to `exe`: the build's result, or null when the import's
 * text is not in main.ts exactly once.
 */
const linkBenchIn = (nish, root, dir, exe) => {
  const from = "../../examples/gfx/demos/swarm-sim.ts"
  const text = fs.readFileSync(path.join(root, "bench", "gfx-swarm", "main.ts"), "utf8")
  if (text.split(from).length !== 2) {
    return null
  }
  const main = path.join(dir, "bench-main.ts")
  fs.writeFileSync(main, text.replace(from, "./swarm-sim.ts"))
  return spawnSync(nish, [main, "--link", exe, "--profile", "speed"], { cwd: root, encoding: "utf8" })
}

/** `exe` run with `args`, then `--count` and `--steps`. */
const step = (exe, args, count, steps) =>
  spawnSync(exe, [...args, "--count", count, "--steps", steps], { encoding: "utf8", timeout: 120000 })

/** The `swarm-c count N steps N ... hash H` line's count, steps and hash, or null. */
const twinOf = (ran) => {
  const m = (ran?.stdout ?? "").match(/^swarm-c count (\d+) steps (\d+)\b.*\bhash (\d+)/m)
  return m ? { count: m[1], steps: m[2], hash: m[3] } : null
}

/** `file` linked to `exe` against the gfx libraries in `prefix`, at the profile the demo ships with. */
const link = (nish, root, prefix, file, exe) =>
  spawnSync(nish, [file, "--link", exe, "--profile", "speed"], {
    cwd: root,
    encoding: "utf8",
    env: { ...process.env, NISH_GFX_PREFIX: prefix },
  })

/** The run's --bench line parsed, or null. */
const benchOf = (ran) => {
  const line = (ran.stdout ?? "").split("\n").find((l) => l.startsWith("{"))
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

/** The `swarm count N steps N ... hash H [drawn D]` line's count, steps, hash and drawn count, or null. */
const swarmOf = (ran) => {
  const m = (ran.stdout ?? "").match(/^swarm count (\d+) steps (\d+)\b.*\bhash (\d+)(?: drawn (\d+))?/m)
  return m ? { count: m[1], steps: m[2], hash: m[3], drawn: m[4] ?? null } : null
}

/**
 * The checks that need no GPU: the bench's step modes and its C twin against
 * the bench's scalar one-thread hash, and their mutants. Answers that
 * reference run's `swarm` line, or null.
 */
const stepChecks = ({ check, skip, shown, nish, root, buildDir }) => {
  // The bench's scalar one-thread hash is the reference.
  const benchExe = path.join(buildDir, "swarm-bench")
  const benchBuilt = spawnSync(
    nish,
    [path.join("bench", "gfx-swarm", "main.ts"), "--link", benchExe, "--profile", "speed"],
    { cwd: root, encoding: "utf8" }
  )
  const SCALAR_ONE = ["--scalar", "--threads", "1"]
  const benchRan = benchBuilt.status === 0 ? step(benchExe, SCALAR_ONE, HASH_COUNT, HASH_STEPS) : null
  const reference = benchRan?.status === 0 ? swarmOf(benchRan) : null
  check(
    `gfx: bench/gfx-swarm/main.ts --scalar --threads 1 steps ${HASH_COUNT} boids ${HASH_STEPS} steps and prints their hash`,
    reference !== null && reference.count === HASH_COUNT && reference.steps === HASH_STEPS,
    shown(benchRan ?? benchBuilt)
  )
  const oddRan = benchBuilt.status === 0 ? step(benchExe, SCALAR_ONE, ODD_COUNT, HASH_STEPS) : null
  const odd = oddRan?.status === 0 ? swarmOf(oddRan) : null
  for (const [name, flags] of BENCH_MODES) {
    const ran = benchBuilt.status === 0 ? step(benchExe, flags, ODD_COUNT, HASH_STEPS) : null
    const got = ran?.status === 0 ? swarmOf(ran) : null
    check(
      `gfx: bench/gfx-swarm/main.ts stepped ${name} (${flags.join(" ") || "no flags"}) prints the hash it prints a lane at a time on one thread, for ${ODD_COUNT} boids and ${HASH_STEPS} steps`,
      odd !== null &&
        odd.count === ODD_COUNT &&
        got !== null &&
        got.count === ODD_COUNT &&
        got.hash === odd.hash,
      `scalar on one thread: ${shown(oddRan ?? benchBuilt)}\n${shown(ran ?? benchBuilt)}`
    )
  }
  // A SIMD lane mask or a parallel unpack changed by one op misses that hash.
  for (const [what, edit, flags] of [
    ["SIMD lane mask that lets lanes past a run's end", SIMD_MUTANT, ["--threads", "1"]],
    ["parallel unpack that stops one place short", PARALLEL_MUTANT, ["--scalar"]],
  ]) {
    const tag = flags.includes("--scalar") ? "parallel" : "simd"
    const dir = path.join(buildDir, `swarm-sim-${tag}-mutant`)
    const applied = mutate(root, dir, "swarm-sim.ts", [edit])
    const exe = path.join(buildDir, `swarm-sim-${tag}-mutant-exe`)
    const built = applied ? linkBenchIn(nish, root, dir, exe) : null
    const ran = built?.status === 0 ? step(exe, flags, ODD_COUNT, HASH_STEPS) : null
    const got = ran?.status === 0 ? swarmOf(ran) : null
    check(
      `gfx: bench/gfx-swarm/main.ts built with a ${what} in swarm-sim.ts and stepped ${flags.join(" ")} prints another hash than it prints a lane at a time on one thread, for ${ODD_COUNT} boids and ${HASH_STEPS} steps`,
      odd !== null && got !== null && got.count === ODD_COUNT && got.hash !== odd.hash,
      applied && built !== null
        ? shown(ran ?? built)
        : "the mutation's text is not in swarm-sim.ts or main.ts exactly once"
    )
  }

  // The C twin, built as bench/gfx-swarm/run.mjs builds it, answers the same
  // hash, plain and with pthreads, and a one-op edit to it does not.
  const cc = process.env.CC || "clang"
  const ccThere = spawnSync(cc, ["--version"], { encoding: "utf8" })
  if (ccThere.error || ccThere.status !== 0) {
    skip(
      `gfx: no C compiler ${cc} answered --version, so bench/gfx-swarm/step.c is not checked against the Nish step`
    )
  } else {
    const stepC = path.join(root, "bench", "gfx-swarm", "step.c")
    const buildC = (src, extra, exe) =>
      spawnSync(cc, [...C_FLAGS, src, ...extra, "-o", exe, "-lm"], { cwd: root, encoding: "utf8" })
    for (const [name, extra, args] of [
      ["on one thread", [], []],
      ["with pthreads on 3 threads", C_THREADED, ["--threads", "3"]],
    ]) {
      const exe = path.join(buildDir, `swarm-c-${extra.length === 0 ? "1t" : "pthreads"}`)
      const built = buildC(stepC, extra, exe)
      for (const [count, want] of [
        [HASH_COUNT, reference],
        [ODD_COUNT, odd],
      ]) {
        const ran = built.status === 0 ? step(exe, args, count, HASH_STEPS) : null
        const got = twinOf(ran)
        check(
          `gfx: bench/gfx-swarm/step.c built at -O3 -ffp-contract=off and stepped ${name} prints the hash bench/gfx-swarm/main.ts prints a lane at a time on one thread, for ${count} boids and ${HASH_STEPS} steps`,
          ran?.status === 0 && want !== null && got !== null && got.count === count && got.hash === want.hash,
          `bench: ${JSON.stringify(want)}\n${shown(ran ?? built)}`
        )
      }
    }
    const mutantC = path.join(buildDir, "swarm-c-mutant.c")
    const cText = fs.readFileSync(stepC, "utf8")
    const cApplied = cText.split(C_MUTANT[0]).length === 2
    fs.writeFileSync(mutantC, cText.replace(C_MUTANT[0], C_MUTANT[1]))
    const mutantCExe = path.join(buildDir, "swarm-c-mutant")
    const mutantCBuilt = cApplied ? buildC(mutantC, [], mutantCExe) : null
    const mutantCRan = mutantCBuilt?.status === 0 ? step(mutantCExe, [], HASH_COUNT, HASH_STEPS) : null
    const mutantCGot = twinOf(mutantCRan)
    check(
      `gfx: bench/gfx-swarm/step.c with one op of steer changed prints another hash than bench/gfx-swarm/main.ts, for ${HASH_COUNT} boids and ${HASH_STEPS} steps`,
      reference !== null && mutantCGot !== null && mutantCGot.hash !== reference.hash,
      cApplied ? shown(mutantCRan ?? mutantCBuilt) : "the C mutation's text is not in step.c exactly once"
    )
  }

  return reference
}

// biome-ignore lint/style/noDefaultExport: tests/gfx.js calls each checks module's default export.
export default (harness) => {
  const { check, skip, shown, nish, root, buildDir } = harness
  const reference = stepChecks(harness)
  const prefix = gfxPrefix(root)
  if (!prefix) {
    skip(
      "gfx: SDL3 and wgpu-native are not installed, so examples/gfx/demos/swarm.ts is not drawn: run scripts/fetch-gfx.sh"
    )
    return
  }
  const exe = path.join(buildDir, "swarm")
  const built = link(nish, root, prefix, path.join(DEMOS, "swarm.ts"), exe)
  check(
    "gfx: examples/gfx/demos/swarm.ts links natively on the demo harness",
    built.status === 0,
    shown(built)
  )
  if (built.status !== 0) {
    return
  }
  // A malformed --count or --threads is refused before the GPU opens.
  const refusals = BAD_FLAGS.map((argv) => [argv, spawnSync(exe, argv, { encoding: "utf8", timeout: 60000 })])
  const accepted = refusals.filter(
    ([, ran]) => !(ran.status === 2 && ran.stdout === "" && ran.stderr.trim().split("\n").length === 1)
  )
  check(
    "gfx: a malformed --count or --threads value of examples/gfx/demos/swarm.ts (0, past 1048576, a fraction, NaN, empty, missing, --threads 2) exits 2 with one line on stderr and nothing on stdout",
    accepted.length === 0,
    accepted.map(([argv, ran]) => `${argv.join(" ")}: ${shown(ran)}`).join("\n")
  )
  const first = spawnSync(exe, RUN, { encoding: "utf8", timeout: 300000 })
  if (first.status === 77) {
    skip(`gfx: no GPU adapter answered (${first.stderr.trim()}), so examples/gfx/demos/swarm.ts is not drawn`)
    return
  }

  // The default run against its golden.
  const firstBench = benchOf(first)
  const differs =
    first.status === 0 && firstBench?.style === "riso"
      ? matchGrid("swarm-riso", gridOfRun(first), TOLERANCE)
      : "not run"
  check(
    "gfx: examples/gfx/demos/swarm.ts, 100000 boids at 320x180 and --time 4, reads back as tests/gfx/grids/swarm-riso.txt, its --bench line naming style riso",
    differs === null,
    `${differs}\n${shown(first)}`
  )
  const firstSwarm = first.status === 0 ? swarmOf(first) : null
  check(
    "gfx: examples/gfx/demos/swarm.ts steps 100000 boids and draws a stride sample of BODY_MAX 12288 of them a frame (drawn 12288), leaving the rest of GFX_MAX_SPRITES to their streaks",
    firstSwarm?.count === "100000" && firstSwarm?.drawn === "12288",
    shown(first)
  )
  const undrawn = spawnSync(exe, [...HASH_RUN, "--no-draw"], { encoding: "utf8", timeout: 120000 })
  const undrawnSwarm = undrawn.status === 0 ? swarmOf(undrawn) : null
  check(
    `gfx: examples/gfx/demos/swarm.ts --no-draw steps ${HASH_COUNT} boids and draws none of them (drawn 0)`,
    undrawnSwarm?.count === HASH_COUNT && undrawnSwarm?.drawn === "0",
    shown(undrawn)
  )
  const mutantDir = path.join(buildDir, "swarm-mutant")
  const applied = mutate(root, mutantDir, "swarm-run.ts", [INK_MUTANT])
  const mutantExe = path.join(buildDir, "swarm-mutant-exe")
  const mutantBuilt = applied ? link(nish, root, prefix, path.join(mutantDir, "swarm.ts"), mutantExe) : null
  const mutantRan =
    mutantBuilt?.status === 0 ? spawnSync(mutantExe, RUN, { encoding: "utf8", timeout: 300000 }) : null
  const want = readGrid("swarm-riso")
  check(
    "gfx: examples/gfx/demos/swarm.ts with one ink changed misses tests/gfx/grids/swarm-riso.txt",
    mutantRan?.status === 0 &&
      want !== null &&
      gridDifference(want, gridOfRun(mutantRan), TOLERANCE) !== null,
    applied ? shown(mutantRan ?? mutantBuilt) : "the ink mutation's text is not in swarm-run.ts exactly once"
  )
  READING_MUTANTS.forEach(([name, edit], n) => {
    const dir = path.join(buildDir, `swarm-reading-${n}`)
    const editApplied = mutate(root, dir, "swarm-run.ts", [edit])
    const readingExe = path.join(buildDir, `swarm-reading-${n}-exe`)
    const readingBuilt = editApplied ? link(nish, root, prefix, path.join(dir, "swarm.ts"), readingExe) : null
    const readingRan =
      readingBuilt?.status === 0 ? spawnSync(readingExe, RUN, { encoding: "utf8", timeout: 300000 }) : null
    check(
      `gfx: examples/gfx/demos/swarm.ts with ${name} misses tests/gfx/grids/swarm-riso.txt`,
      readingRan?.status === 0 &&
        want !== null &&
        gridDifference(want, gridOfRun(readingRan), TOLERANCE) !== null,
      editApplied
        ? shown(readingRan ?? readingBuilt)
        : `the mutation for ${name} is not in swarm-run.ts exactly once`
    )
  })

  // Every step mode answers the bench's scalar one-thread hash.
  for (const [name, flags] of MODES) {
    const ran = spawnSync(exe, [...HASH_RUN, ...flags], { encoding: "utf8", timeout: 120000 })
    const got = ran.status === 0 ? swarmOf(ran) : null
    check(
      `gfx: examples/gfx/demos/swarm.ts stepped ${name} (${flags.join(" ") || "no flags"}) prints the hash bench/gfx-swarm/main.ts prints a lane at a time on one thread, for ${HASH_COUNT} boids and ${HASH_STEPS} steps, drawing all ${HASH_COUNT}`,
      reference !== null &&
        got !== null &&
        got.count === HASH_COUNT &&
        got.steps === HASH_STEPS &&
        got.hash === reference.hash &&
        got.drawn === HASH_COUNT,
      `bench: ${JSON.stringify(reference)}\n${shown(ran)}`
    )
  }

  // A live run allocates nothing a frame.
  const live = ["--offscreen", "--size", "320x180", "--count", "20000", "--frames", "300", "--bench", "0"]
  const lived = spawnSync(exe, live, { encoding: "utf8", timeout: 300000 })
  const livedBench = benchOf(lived)
  check(
    `gfx: 300 frames of examples/gfx/demos/swarm.ts stepping 20000 boids live leave no arena bytes behind (allocsPerFrame 0) and a draw holds more than 0 and at most ${DRAW_ARENA_BYTES} arena bytes (drawArenaBytes)`,
    lived.status === 0 &&
      livedBench?.frames === 300 &&
      livedBench?.allocsPerFrame === 0 &&
      livedBench?.drawArenaBytes > 0 &&
      livedBench?.drawArenaBytes <= DRAW_ARENA_BYTES,
    shown(lived)
  )
  const allocDir = path.join(buildDir, "swarm-frame-alloc")
  const allocApplied = mutate(root, allocDir, "swarm-run.ts", [FRAME_ALLOC])
  const allocExe = path.join(buildDir, "swarm-frame-alloc-exe")
  const allocBuilt = allocApplied ? link(nish, root, prefix, path.join(allocDir, "swarm.ts"), allocExe) : null
  const allocRan =
    allocBuilt?.status === 0 ? spawnSync(allocExe, live, { encoding: "utf8", timeout: 300000 }) : null
  const allocBench = allocRan ? benchOf(allocRan) : null
  check(
    `gfx: a frame of examples/gfx/demos/swarm.ts that keeps a string holds more than ${DRAW_ARENA_BYTES} arena bytes a draw over 300 live frames`,
    allocBench !== null && allocBench.drawArenaBytes > DRAW_ARENA_BYTES,
    allocApplied
      ? shown(allocRan ?? allocBuilt)
      : "the frame mutation's text is not in swarm-run.ts exactly once"
  )
}
