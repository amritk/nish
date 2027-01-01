#!/usr/bin/env node
// WP38 S18: what LLVM's fast-math flags would buy a Nish program, and how many
// test programs would stop printing what Node prints (docs/wp38-simd.md §7).
// Nish emits strict float operations, so nothing here ships: the flags are
// written into the `.ll` the compiler already emits, just before clang reads it.
//
//   npm run build && node bench/fast-math.mjs [options]
//     --runs N          timed rounds per row after one warm-up (default 10), rounded
//                       up to a multiple of the builds, so each goes first equally often
//     --level L         `baseline` or `x86-64-v3`; repeat for more (default: both)
//     --sets R,F,X      the flag sets to build (default: all three)
//     --only a,b        only the rows whose name starts with one of these
//     --pin C           run the single-threaded rows under `taskset -c C`
//     --suite           every program `node bench/run.mjs` times, not only the float rows
//     --drift           time nothing: count the programs whose output moves
//     --compiler <nish> the compiler (default build/nish)
//
// The sets:
//
//   R   reassoc contract                 reductions vectorise, and a multiply and an
//                                        add fuse where the CPU level has FMA
//   F   reassoc contract arcp afn nsz    `fast` without `nnan` and `ninf`, which make
//                                        an operation on NaN or infinity poison
//   X   fast                             the ceiling, for information only
//
// A set goes on every `fadd`, `fsub`, `fmul`, `fdiv`, `frem` and `fneg` and on every
// float intrinsic call, and leaves alone what a shipped emitter would:
//
//   - every operation of a `std/` module, whose answers are the library's contract,
//     in its own `.ll` or copied into a program's: `std/math.ts` rounds by adding
//     and subtracting 6755399441055744, which `reassoc` folds to nothing
//   - `fadd x, 0.0`, which a `Map` and a `Set` use to store the key `-0` as `+0`:
//     `nsz` would fold it away. A program's own `x + 0` is spelled the same, so it
//     is left alone too, and a set's figure is a little low rather than unsound
//
// `nish --link` chooses the units, the flags and the runtime, as it does for a
// user; `CC` is a wrapper that rewrites each `.ll` it is handed. A row times the
// strict build, a byte-identical copy of it and one build per set, in rotating
// rounds, each run from spawn to exit. The band is the copy's distance from the
// strict build at the minimum or at the median, whichever is more.
//
// The bar: at least 10% at the minimum on a float row, and no row slower at the
// minimum by more than its band. A program that checks its own answer and exits
// non-zero under a set did not do the strict build's work, so it has no time under
// that set, and the set misses.
import { spawn, spawnSync } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { fileURLToPath } from "node:url"

import { compileArgv, compilerFrom } from "./compiler.mjs"
import { cpuModel, headCommit } from "./headline/gate.mjs"
import { medianOf, timeSpread } from "./par-reading.mjs"

const self = fileURLToPath(import.meta.url)
const benchDir = path.dirname(self)
const root = path.join(benchDir, "..")
const outDir = path.join(root, "build", "bench", "fast-math")

/** The flag sets, as they are written into the IR. */
export const SETS = {
  R: "reassoc contract",
  F: "reassoc contract arcp afn nsz",
  X: "fast",
}

/** The clang flags of each CPU level. */
const LEVELS = { baseline: [], "x86-64-v3": ["-march=x86-64-v3"] }

const fail = (message) => {
  console.error(`fast-math: ${message}`)
  process.exit(2)
}

// ---- The rewrite --------------------------------------------------------------------

const FLOAT = String.raw`(?:<\d+ x (?:double|float)>|double|float)`
const OPERATION = new RegExp(String.raw`^(\s*%\S+ = (?:fadd|fsub|fmul|fdiv|frem|fneg) )(?=${FLOAT} )`)
// The intrinsics left out only move lanes or read memory.
const INTRINSIC = new RegExp(
  String.raw`^(\s*%\S+ = (?:tail |musttail |notail )?call )(?=${FLOAT} @llvm\.(?!masked\.|vector\.(?!reduce\.)))`
)
const PLUS_ZERO = new RegExp(String.raw`^\s*%\S+ = fadd ${FLOAT} \S+, 0\.0+e\+00$`)
const STD_MODULE = /^source_filename = "std\//m
// The compiler copies some `std/` code (`std/math.ts`, `std/sort.ts`, a `Map`) into
// the module that uses it. It names a function by its package, so a `std/` one starts
// `nish.`, which no name a program declares can: the root package has no prefix.
const FUNCTION = /^define /
const STD_FUNCTION = /^define [^(]*@"?nish\./

/** `ir` with `flags` on each operation a shipped emitter would put them on. */
export const withFastMath = (ir, flags) => {
  if (STD_MODULE.test(ir)) {
    return ir
  }
  let strict = false
  return ir
    .split("\n")
    .map((line) => {
      if (FUNCTION.test(line)) {
        strict = STD_FUNCTION.test(line)
      }
      return strict || PLUS_ZERO.test(line)
        ? line
        : line.replace(OPERATION, `$1${flags} `).replace(INTRINSIC, `$1${flags} `)
    })
    .join("\n")
}

// ---- The compiler wrapper -----------------------------------------------------------

const SET_VARIABLE = "NISH_BENCH_FAST_MATH"
const REWRITTEN = ".fast-math.ll"

/**
 * One `CC` per level. `nish` caches the runtime units it builds by the path of
 * `CC`, so the level is in the name, and the set, which the C units never see,
 * is in the environment. With a set chosen, a command that names a `.ll` comes
 * back to this file (`--cc`); every other goes straight to clang.
 */
const wrapperFor = (level) => {
  const file = path.join(outDir, `cc-${level}`)
  const clang = [process.env.CC || "clang", ...LEVELS[level], "-Wno-unused-command-line-argument"].join(" ")
  const script = `#!/bin/sh
if [ -n "$${SET_VARIABLE}" ]; then
  for arg in "$@"; do
    case "$arg" in
      *.ll) exec "${process.execPath}" "${self}" --cc ${clang} -- "$@" ;;
    esac
  done
fi
exec ${clang} "$@"
`
  fs.mkdirSync(outDir, { recursive: true })
  fs.writeFileSync(file, script, { mode: 0o755 })
  return file
}

/** The `--cc` half of the wrapper: clang, over the rewritten copy of each `.ll` the set changes. */
const compileRewritten = (argv) => {
  const at = argv.indexOf("--")
  const [clang, ...flags] = argv.slice(0, at)
  const args = argv.slice(at + 1).map((arg) => {
    if (!arg.endsWith(".ll")) {
      return arg
    }
    const ir = fs.readFileSync(arg, "utf8")
    const fast = withFastMath(ir, SETS[process.env[SET_VARIABLE]])
    if (fast === ir) {
      return arg
    }
    fs.writeFileSync(arg + REWRITTEN, fast)
    return arg + REWRITTEN
  })
  process.exit(spawnSync(clang, [...flags, ...args], { stdio: "inherit" }).status ?? 1)
}

// ---- Processes ----------------------------------------------------------------------

const RUN_TIMEOUT_MS = 60_000

const run = (cmd, args, options = {}) =>
  new Promise((resolve) => {
    const child = spawn(cmd, args, {
      cwd: root,
      stdio: ["ignore", "pipe", "pipe"],
      timeout: RUN_TIMEOUT_MS,
      killSignal: "SIGKILL",
      ...options,
    })
    const out = []
    const err = []
    child.stdout.on("data", (d) => out.push(d))
    child.stderr.on("data", (d) => err.push(d))
    child.on("error", (e) => err.push(Buffer.from(String(e))))
    child.on("close", (status, signal) =>
      resolve({
        status,
        signal,
        stdout: Buffer.concat(out).toString("latin1"),
        stderr: Buffer.concat(err).toString(),
      })
    )
  })

/** `work` over every item, one at a time per CPU; the answers in the items' order. */
const pooled = async (items, work) => {
  const answers = new Array(items.length)
  let next = 0
  const worker = async () => {
    while (next < items.length) {
      const i = next++
      answers[i] = await work(items[i])
    }
  }
  await Promise.all(Array.from({ length: os.availableParallelism() }, worker))
  return answers
}

/** The environment of one build: the level's wrapper, and the set it writes (none for strict). */
const buildEnv = (cc, set) => ({ ...process.env, CC: cc, [SET_VARIABLE]: set ?? "" })

/** Every `.ll` under `dir` that the compiler wrote. */
const irFiles = (dir) =>
  fs
    .readdirSync(dir, { recursive: true })
    .filter((f) => f.endsWith(".ll") && !f.endsWith(REWRITTEN))
    .map((f) => path.join(dir, f))

/** How many lines of the IR under `dir` the rewrite puts flags on. */
const flaggedLines = (dir) =>
  irFiles(dir).reduce((n, file) => {
    const before = fs.readFileSync(file, "utf8")
    const after = withFastMath(before, SETS.X).split("\n")
    return n + before.split("\n").filter((line, i) => line !== after[i]).length
  }, 0)

const freshDir = (...names) => {
  const dir = path.join(outDir, ...names)
  fs.rmSync(dir, { recursive: true, force: true })
  fs.mkdirSync(dir, { recursive: true })
  return dir
}

// ---- The programs -------------------------------------------------------------------

/** The flags in a program's `.args` sidecar, as bench/run.mjs reads them. */
const sidecarArgs = (file) => {
  const sidecar = path.join(benchDir, file.replace(/\.ts$/, ".args"))
  return fs.existsSync(sidecar) ? fs.readFileSync(sidecar, "utf8").split(/\s+/).filter(Boolean) : []
}

const own = (name, rows) => ({ name, file: `${name}.ts`, rows })
const kernels = (name, ids) =>
  own(
    name,
    ids.map((id) => ({ name: `${name}/${id}`, argv: [id] }))
  )
const parallel = (name) =>
  own(name, [
    { name: `${name}/seq`, argv: ["seq"] },
    { name: `${name}/par`, argv: ["par"], threads: true },
  ])
const mapAt = (size) => ({
  name: `map-presize-${size}`,
  file: "map-presize.ts",
  size,
  rows: ["grow", "reserve"].map((v) => ({ name: `map-presize-${size}/${v}`, argv: ["time", v] })),
})

/** The float programs the plan names: what the bar's 10% is read from. */
const FLOAT_PROGRAMS = [
  own("nbody", [{ name: "nbody", argv: [] }]),
  own("spectral", [{ name: "spectral", argv: [] }]),
  own("vec3", [{ name: "vec3", argv: [] }]),
  kernels("math", [
    "atan2",
    "tan",
    "hypot",
    "sign-int",
    "sign-float",
    "imul",
    "round",
    "min",
    "max",
    "f32-to-bits",
  ]),
  parallel("par-nbody"),
  kernels("fast-math", ["sum", "dot"]),
]

/** What `bench/run.mjs` times besides, and the rewrite changes. AWFY's seven share one binary. */
const OTHER_TIMED = [
  parallel("par-compute"),
  mapAt(65536),
  mapAt(1048576),
  {
    name: "awfy",
    file: "awfy/main.ts",
    rows: [
      ["Permute", 1000],
      ["Queens", 1000],
      ["Towers", 600],
      ["List", 1500],
      ["Bounce", 1500],
      ["Mandelbrot", 500],
      ["Storage", 1000],
    ].map(([name, inner]) => ({ name: `awfy/${name}`, argv: [name, "30", String(inner)] })),
  },
]

/**
 * What `bench/run.mjs` times besides, and the rewrite leaves byte for byte as
 * it was, so there is nothing to time. `--suite` emits each and fails when one
 * has gained a float operation, which then needs a row above.
 */
const UNCHANGED = [
  ...["fib", "sieve", "strbuild", "result", "treesum"],
  ...["par-alloc", "par-json-lines", "par-short", "par-regions", "par-histogram", "par-histogram-atomic"],
  ...["par-heavy", "par-heavy-fold", "par-heavy4", "par-scale", "par-single"],
  ...["map-proto-ordered", "map-proto-ordered-fp", "map-proto-ordered-fp32", "map-proto-unordered"],
  ...["map-wordcount", "map-vs-stringmap"],
  ...["aead", "hash", "curves", "handshake", "x509", "kem", "mldsa"].map((f) => `crypto/${f}/main`),
]

/** The source of `program`, with the number on its `bench:n` line replaced when it asks for a size. */
const sourceOf = (program, dir) => {
  const file = path.join(benchDir, program.file)
  if (program.size === undefined) {
    return path.relative(root, file)
  }
  const text = fs.readFileSync(file, "utf8")
  const sized = text.replace(/^(.*?= )\d+(.*\/\/ bench:n.*)$/m, `$1${program.size}$2`)
  if (!sized.includes(`= ${program.size}`)) {
    fail(`${program.file} has no bench:n line to set`)
  }
  const copy = path.join(dir, program.file)
  fs.writeFileSync(copy, sized)
  return path.relative(root, copy)
}

// ---- Timing -------------------------------------------------------------------------

/** One build of `program`: its executable, in a directory of its own. */
const buildProgram = async (nish, program, level, cc, set) => {
  const dir = freshDir(level, program.name, set ?? "strict")
  const exe = path.join(dir, program.name)
  const args = [
    sourceOf(program, dir),
    ...sidecarArgs(program.file),
    "-o",
    `${path.join(dir, "ir")}${path.sep}`,
    "--link",
    exe,
    "--profile",
    "speed",
  ]
  const r = await run(nish.cmd, compileArgv(nish, args), { env: buildEnv(cc, set), timeout: 600_000 })
  if (r.status !== 0) {
    fail(`${program.name} (${set ?? "strict"}, ${level}) did not build\n${r.stdout}${r.stderr}`)
  }
  const rewritten = fs
    .readdirSync(path.join(dir, "ir"), { recursive: true })
    .some((f) => f.endsWith(REWRITTEN))
  if (rewritten !== (set !== null)) {
    fail(`${program.name}: the ${set ?? "strict"} build ${rewritten ? "was" : "was not"} rewritten`)
  }
  return exe
}

/** What a run printed, less the times an AWFY harness prints beside its answer. */
const answerOf = (stdout) => stdout.replace(/\d+us/g, "us")

/** The largest relative gap between the numbers of two answers, or null when they differ in shape. */
const relativeGap = (a, b) => {
  const number = /-?\d+(?:\.\d+)?(?:e[+-]?\d+)?/g
  if (a.replace(number, "#") !== b.replace(number, "#")) {
    return null
  }
  const xs = (a.match(number) ?? []).map(Number)
  const ys = (b.match(number) ?? []).map(Number)
  return Math.max(
    0,
    ...xs.map((x, i) => (x === ys[i] ? 0 : Math.abs(x - ys[i]) / Math.max(Math.abs(x), Math.abs(ys[i]))))
  )
}

/** `row` timed over `builds` ({ id, exe }, strict and its copy first): { times, answers } by id, a null answer for a set that failed. */
const timeRow = (row, builds, options) => {
  const rounds = Math.ceil(options.runs / builds.length) * builds.length
  const times = Object.fromEntries(builds.map((b) => [b.id, []]))
  const answers = {}
  const prefix = options.pin === null || row.threads ? [] : ["taskset", "-c", options.pin]
  for (let round = 0; round <= rounds; round++) {
    for (let j = 0; j < builds.length; j++) {
      const { id, exe } = builds[(round + j) % builds.length]
      if (answers[id] === null) {
        continue
      }
      const [cmd, ...args] = [...prefix, exe, ...row.argv]
      const t0 = process.hrtime.bigint()
      const r = spawnSync(cmd, args, { cwd: root, encoding: "utf8" })
      const ms = Number(process.hrtime.bigint() - t0) / 1e6
      if (r.status > 0 && id in SETS) {
        answers[id] = null
        continue
      }
      if (r.status !== 0) {
        fail(`${row.name} (${id}) exited with ${r.status ?? r.signal}\n${r.stdout}${r.stderr}`)
      }
      const answer = answerOf(r.stdout)
      answers[id] ??= answer
      if (answers[id] !== answer) {
        fail(`${row.name} (${id}) printed two answers: ${answers[id]} and ${answer}`)
      }
      if (round > 0) {
        times[id].push(ms)
      }
    }
  }
  if (answers.copy !== answers.strict) {
    fail(`${row.name}: the strict build and its copy disagree`)
  }
  return { times, answers }
}

const percent = (x) => `${(x * 100).toFixed(1)}%`
const signed = (x) => `${x < 0 ? "-" : "+"}${percent(Math.abs(x))}`

/** One row read: the band, and each set's change at the minimum and the median. */
const readRow = (row, { times, answers }, sets) => {
  const low = (id) => Math.min(...times[id])
  const band = Math.max(
    Math.abs(low("copy") / low("strict") - 1),
    Math.abs(medianOf(times.copy) / medianOf(times.strict) - 1)
  )
  const cells = sets.map((set) => ({
    set,
    failed: answers[set] === null,
    atMin: low(set) / low("strict") - 1,
    atMedian: medianOf(times[set]) / medianOf(times.strict) - 1,
    min: low(set),
    spread: timeSpread(times[set]),
    gap: answers[set] === answers.strict ? 0 : relativeGap(answers.strict, answers[set] ?? ""),
  }))
  return {
    name: row.name,
    min: low("strict"),
    median: medianOf(times.strict),
    spread: timeSpread(times.strict),
    band,
    cells,
  }
}

const gapText = (gap) => {
  if (gap === null) {
    return "other text"
  }
  return gap === 0 ? "same" : gap.toExponential(1)
}

const printTable = (rows, sets) => {
  const heads = sets.flatMap((s) => [`${s} ms (spread)`, `${s} at min`, `${s} at median`, `${s} answer`])
  console.log(`| Row | strict ms: min, median (spread) | band | ${heads.join(" | ")} |`)
  console.log(`| --- | --- | --- | ${heads.map(() => "---").join(" | ")} |`)
  for (const r of rows) {
    const cells = r.cells.flatMap((c) =>
      c.failed
        ? ["-", "-", "-", "fails its own check"]
        : [`${c.min.toFixed(1)} (${percent(c.spread)})`, signed(c.atMin), signed(c.atMedian), gapText(c.gap)]
    )
    const strict = `${r.min.toFixed(1)}, ${r.median.toFixed(1)} (${percent(r.spread)})`
    console.log(`| \`${r.name}\` | ${strict} | ${percent(r.band)} | ${cells.join(" | ")} |`)
  }
}

/** The bar, read for each set over `rows`. */
const printVerdicts = (rows, sets) => {
  const floats = new Set(FLOAT_PROGRAMS.flatMap((p) => p.rows.map((r) => r.name)))
  for (const [i, set] of sets.entries()) {
    const list = (kept) =>
      kept.length === 0 ? "none" : kept.map((r) => `${r.name} ${signed(r.cells[i].atMin)}`).join(", ")
    const timed = rows.filter((r) => !r.cells[i].failed)
    const failed = rows.filter((r) => r.cells[i].failed).map((r) => r.name)
    const faster = timed.filter((r) => floats.has(r.name) && r.cells[i].atMin <= -0.1)
    const slower = timed.filter((r) => r.cells[i].atMin > r.band)
    const verdict = faster.length > 0 && slower.length + failed.length === 0 ? "clears" : "misses"
    console.log(
      `${set} ${verdict} the bar. At least 10% faster: ${list(faster)}. Slower past the band: ${list(slower)}.` +
        (failed.length > 0 ? ` Fails its own check: ${failed.join(", ")}.` : "")
    )
  }
}

/** Emit each `UNCHANGED` program and fail on one the rewrite would change. */
const holdUnchanged = async (nish) => {
  const counts = await pooled(UNCHANGED, async (name) => {
    const dir = freshDir("unchanged", name)
    const args = [`bench/${name}.ts`, ...sidecarArgs(`${name}.ts`), "-o", `${dir}${path.sep}`]
    const r = await run(nish.cmd, compileArgv(nish, args), { timeout: 600_000 })
    if (r.status !== 0 || irFiles(dir).length === 0) {
      fail(`${name} did not compile\n${r.stderr}`)
    }
    return flaggedLines(dir)
  })
  const moved = UNCHANGED.filter((_, i) => counts[i] > 0)
  if (moved.length > 0) {
    fail(`the rewrite changes ${moved.join(", ")}, which --suite has no row for`)
  }
  console.log(`Byte-identical IR under every set, so not timed: ${UNCHANGED.join(", ")}.\n`)
}

const timeAll = async (nish, options) => {
  const wanted = (name) => options.only === null || options.only.some((o) => name.startsWith(o))
  const programs = (options.suite ? [...FLOAT_PROGRAMS, ...OTHER_TIMED] : FLOAT_PROGRAMS)
    .map((p) => ({ ...p, rows: p.rows.filter((r) => wanted(r.name)) }))
    .filter((p) => p.rows.length > 0)
  if (programs.length === 0) {
    fail("--only names no row")
  }
  if (options.suite) {
    await holdUnchanged(nish)
  }
  for (const level of options.levels) {
    const cc = wrapperFor(level)
    // The first build alone, so the runtime units are cached before the rest ask for them.
    const jobs = programs.flatMap((p) => [null, ...options.sets].map((set) => ({ program: p, set })))
    const build = ({ program, set }) => buildProgram(nish, program, level, cc, set)
    const exes = [await build(jobs[0]), ...(await pooled(jobs.slice(1), build))]
    const columns = options.sets.length + 2
    console.log(`### ${level}: ${Math.ceil(options.runs / columns) * columns} rounds\n`)
    const rows = []
    for (const [p, program] of programs.entries()) {
      const [strict, ...fast] = exes.slice(p * (columns - 1), (p + 1) * (columns - 1))
      const copy = `${strict}-copy`
      fs.copyFileSync(strict, copy)
      const builds = [
        { id: "strict", exe: strict },
        { id: "copy", exe: copy },
        ...options.sets.map((id, i) => ({ id, exe: fast[i] })),
      ]
      for (const row of program.rows) {
        rows.push(readRow(row, timeRow(row, builds, options), options.sets))
      }
    }
    printTable(rows, options.sets)
    console.log("")
    printVerdicts(rows, options.sets)
    console.log("")
  }
}

// ---- Drift --------------------------------------------------------------------------

/**
 * A directory that stands in for the repository's root, as the differential
 * harness makes one: the programs write by relative path and run in parallel,
 * so each run gets a `build/` of its own and links to the rest.
 */
const standInRoot = (dir) => {
  fs.mkdirSync(path.join(dir, "build", "test", "differential"), { recursive: true })
  for (const entry of fs.readdirSync(root)) {
    if (entry !== "build") {
      fs.symlinkSync(path.join(root, entry), path.join(dir, entry))
    }
  }
  return dir
}

const sameRun = (a, b) => a.status === b.status && a.signal === b.signal && a.stdout === b.stdout

/**
 * How many of the differential harness's programs (`tests/cases` and
 * `tests/differential/corpus`) print something else under each set. The harness
 * says which of them agree with Node when built strictly; one of those that
 * then prints something else has moved away from Node.
 */
const countDrift = async (nish, options) => {
  const lib = await import("../tests/differential/lib.js")
  const context = { compiler: nish, rewriter: lib.rewriterFor() }
  if (context.rewriter.error !== undefined) {
    fail(context.rewriter.error)
  }
  const all = lib.discoverPrograms({ cases: true, corpus: true })
  const open = all.filter((p) => !p.args.includes("--deterministic"))
  const dirOf = (prog, ...rest) => ["drift", prog.name.replaceAll("/", "_"), ...rest]
  const touched = await pooled(open, async (prog) => {
    const dir = freshDir(...dirOf(prog))
    const r = await run(nish.cmd, compileArgv(nish, [prog.entry, "-o", `${dir}${path.sep}`, ...prog.args]))
    return r.status === 0 && irFiles(dir).length > 0 ? flaggedLines(dir) : -1
  })
  const failed = open.filter((_, i) => touched[i] < 0)
  const changed = open.filter((_, i) => touched[i] > 0)
  console.log(
    `${all.length} programs, ${all.length - open.length} of them built with --deterministic and set aside.`
  )
  console.log(`The rewrite changes the IR of ${changed.length}.`)
  if (failed.length > 0) {
    console.log(`Did not compile here, so not counted: ${failed.map((p) => p.name).join(", ")}.`)
  }
  const verdicts = new Map()
  for (const r of await pooled(changed, (prog) => lib.runProgram(prog, context))) {
    verdicts.set(r.prog.name, r.verdict)
  }
  const tally = (verdict) => changed.filter((p) => verdicts.get(p.name) === verdict)
  const agree = tally("match").length
  const unfrozen = tally("unfrozen").length
  console.log(
    `Built strictly, ${agree} agree with Node, ${tally("mismatch").length} do not, and ${unfrozen} have no Node recording.`
  )
  const broken = changed.filter((p) => !["match", "mismatch", "unfrozen"].includes(verdicts.get(p.name)))
  if (broken.length > 0) {
    fail(`no verdict for ${broken.map((p) => `${p.name} (${verdicts.get(p.name)})`).join(", ")}`)
  }

  for (const level of options.levels) {
    const cc = wrapperFor(level)
    /** `prog` built with `set` and run `times` times. */
    const outcomes = async (prog, set, times) => {
      const dir = freshDir(...dirOf(prog, level, set ?? "strict"))
      const exe = path.join(dir, "app")
      const args = [prog.entry, "-o", `${path.join(dir, "ir")}${path.sep}`, "--link", exe, ...prog.args]
      const r = await run(nish.cmd, compileArgv(nish, args), { env: buildEnv(cc, set), timeout: 600_000 })
      if (r.status !== 0) {
        fail(`${prog.name} (${set ?? "strict"}, ${level}) did not build\n${r.stderr}`)
      }
      const runs = []
      for (let i = 0; i < times; i++) {
        runs.push(await run(exe, prog.argv, { cwd: standInRoot(path.join(dir, `cwd${i}`)), env: prog.env }))
      }
      return runs
    }
    const strict = [
      await outcomes(changed[0], null, 2),
      ...(await pooled(changed.slice(1), (p) => outcomes(p, null, 2))),
    ]
    // A program that prints a clock or an address answers differently every time.
    const steady = changed.filter((_, i) => sameRun(strict[i][0], strict[i][1]))
    const unsteady = changed.filter((p) => !steady.includes(p))
    console.log(`\n### ${level}\n`)
    if (unsteady.length > 0) {
      console.log(`Two strict runs differ, so not counted: ${unsteady.map((p) => p.name).join(", ")}.\n`)
    }
    for (const set of options.sets) {
      const runs = await pooled(steady, async (p) => (await outcomes(p, set, 1))[0])
      const moved = steady
        .map((prog, i) => ({ prog, now: runs[i], before: strict[changed.indexOf(prog)][0] }))
        .filter(({ now, before }) => !sameRun(now, before))
      const from = (verdict) => moved.filter((m) => verdicts.get(m.prog.name) === verdict).length
      console.log(
        `${set}: ${moved.length} of ${steady.length} print something else. ${from("match")} moved away from Node, ` +
          `${from("mismatch")} already differed from Node, ${from("unfrozen")} have no Node recording.`
      )
      for (const { prog, now, before } of moved) {
        const was = before.stdout.split("\n")
        const is = now.stdout.split("\n")
        const at = was.findIndex((line, i) => line !== is[i])
        const how =
          at < 0
            ? `exit ${now.status ?? now.signal}, was ${before.status ?? before.signal}`
            : `line ${at + 1}: ${is[at]}, was ${was[at]}`
        console.log(`  - ${prog.name} (${verdicts.get(prog.name)}): ${how}`)
      }
    }
  }
}

// ---- The command line ---------------------------------------------------------------

const optionsOf = (argv) => {
  const options = {
    runs: 10,
    levels: [],
    sets: Object.keys(SETS),
    only: null,
    pin: null,
    suite: false,
    drift: false,
  }
  for (let i = 0; i < argv.length; i++) {
    const flag = argv[i]
    if (flag === "--suite" || flag === "--drift") {
      options[flag.slice(2)] = true
      continue
    }
    const value = argv[++i]
    if (value === undefined) {
      fail(`${flag} is no option, or needs a value`)
    }
    if (flag === "--runs" && /^[1-9]\d*$/.test(value)) {
      options.runs = Number(value)
    } else if (flag === "--level" && Object.hasOwn(LEVELS, value)) {
      options.levels.push(value)
    } else if (flag === "--sets" && value.split(",").every((s) => Object.hasOwn(SETS, s))) {
      options.sets = value.split(",")
    } else if (flag === "--only") {
      options.only = value.split(",")
    } else if (flag === "--pin" && /^\d+$/.test(value)) {
      options.pin = value
    } else {
      fail(`cannot read ${flag} ${value}`)
    }
  }
  if (options.levels.length === 0) {
    options.levels = Object.keys(LEVELS)
  }
  return options
}

const main = async () => {
  if (process.argv[2] === "--cc") {
    compileRewritten(process.argv.slice(3))
  }
  const { rest, ...nish } = compilerFrom(process.argv.slice(2))
  const options = optionsOf(rest)
  const pinned = options.pin === null ? "" : `, single-threaded rows on CPU ${options.pin} (taskset)`
  console.log(`${cpuModel()}, commit ${headCommit(root)}${pinned}\n`)
  await (options.drift ? countDrift(nish, options) : timeAll(nish, options))
}

// tests/run.js imports the rewrite and must not start a measurement.
if (process.argv[1] !== undefined && path.resolve(process.argv[1]) === self) {
  await main()
}
