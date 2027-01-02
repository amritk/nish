#!/usr/bin/env node
// What sound costs as the page runs it, beside the native build. Timed: a block
// of `nish/sound/mixer` by the number of voices and which form of an ear's
// filter each target runs fastest (bench/sound-mixer.ts), and the full mix, 64
// moving voices in a room under a whole song (bench/sound-full.ts), as a share
// of a 3 GHz core. Counted: the instructions of one block of the full mix as
// simd128 WebAssembly. docs/BENCHMARKS.md keeps the times, and the count is the
// `wasm` field of bench/instructions.json.
//
//   npm run build && WASI_SYSROOT=/usr node bench/sound-wasm.mjs [options]
//     --runs N         timed rounds after one warm-up (default 5, at least 1),
//                      rounded up to a multiple of five so each side leads equally
//     --only time      only the voices, or with `race` only the filters, or
//                      with `full` only the full mix
//     --compiler <nish> the compiler (default build/nish)
//     --count          count instructions under valgrind's cachegrind instead,
//                      and time nothing. With --check, exit 1 when a count is
//                      above its baseline by more than the `wasm` tolerance;
//                      with --update, write the counts
//     --raise, --why, --pr  name and explain a count that --update may raise,
//                      as in `bench/run.mjs --instructions`: --raise wasm/sound-full
//     --baseline F, --counts F  for tests: another baseline file, and the counts
//                      to use instead of measuring, { "sound-full": N }
//
// Each program is compiled once for each target, and the wasm IR is linked
// twice, without and with the level, under `--opt speed`: a game that mixes in
// the page wants the fast build. `native` and `wasm` each have a byte-identical
// copy, and how far the medians of the two stray apart is that side's noise.
//
// Each run is its own Node process, for the native sides too, and the program
// times itself after a warm-up, so neither a start nor a compile is counted.
// Before anything is timed the program runs with no argument on every side,
// and the checksums of the samples have to agree.
//
// The budgets are shares of a 3 GHz core, and a cloud CPU neither runs at 3 GHz
// nor says what it runs at. So a loop of known length runs before and after
// each run, and its time gives the clock the run had.
//
// A count is the difference of two runs of different lengths, over the blocks
// between them, so Node's start and V8's compile of the module cancel. It holds
// for one Node version under flags that fix what V8 generates: one thread, the
// optimising compiler only and at once, fixed seeds, and none of the CPU
// features that differ between hosts. The baseline names both.
import { execFileSync, spawnSync } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { setFlagsFromString } from "node:v8"

import { compileArgv, compilerFrom } from "./compiler.mjs"
import { medianOf } from "./par-reading.mjs"
import { run as runAsync } from "../tests/pool.js"
import {
  baselineText,
  programsProblems,
  raisesProblems,
  updateRefusals,
  wasmProblems,
} from "../scripts/instruction-raises.mjs"

const TIMEOUT_MS = 600000
/** The nanoseconds a frame lasts, at 48,000 a second. */
const FRAME_NS = 1e9 / 48000
/** The clock of the core the budgets are a share of, in cycles a nanosecond. */
const BUDGET_GHZ = 3

/** Runs one module, which prints its own rows. */
const child = async (file, args) => {
  // As examples/wasi-host.mjs sets it, and before node:wasi is loaded.
  setFlagsFromString("--no-turbo-fast-api-calls")
  const { WASI } = await import("node:wasi")
  const wasi = new WASI({ version: "preview1", args: [file, ...args], env: {}, returnOnExit: true })
  const compiled = await WebAssembly.compile(fs.readFileSync(file))
  const instance = await WebAssembly.instantiate(compiled, wasi.getImportObject())
  process.exit(wasi.start(instance))
}
if (process.argv[2] === "--child") {
  await child(process.argv[3], process.argv.slice(4))
}

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
const outDir = path.join(root, "build", "bench", "sound-wasm")
const nishc = compilerFrom(process.argv)

const fail = (msg) => {
  console.error(`bench/sound-wasm.mjs: ${msg}`)
  process.exit(2)
}

/** What each mode runs: a program of bench/, the argument that prints its rows, and what a row is. */
const MODES = {
  time: { program: "sound-mixer", arg: "time", unit: "ns a frame", share: true },
  race: { program: "sound-mixer", arg: "race", unit: "ns a sample for one ear", share: false },
  full: { program: "sound-full", arg: "time", unit: "ns a frame", share: true },
}
const opts = {
  runs: 5,
  modes: Object.keys(MODES),
  count: false,
  check: false,
  update: false,
  raise: new Set(),
  why: null,
  pr: null,
  baseline: path.join(root, "bench", "instructions.json"),
  counts: null,
}
const argv = nishc.rest
for (let i = 2; i < argv.length; i++) {
  const value = () => argv[++i] ?? fail(`${argv[i - 1]} needs a value`)
  if (argv[i] === "--runs") {
    opts.runs = Number(value())
  } else if (argv[i] === "--only" && Object.hasOwn(MODES, argv[i + 1] ?? "")) {
    opts.modes = [value()]
  } else if (["--count", "--check", "--update"].includes(argv[i])) {
    opts[argv[i].slice(2)] = true
  } else if (argv[i] === "--raise") {
    opts.raise = new Set(value().split(","))
  } else if (argv[i] === "--pr") {
    opts.pr = Number(value())
  } else if (["--why", "--baseline", "--counts"].includes(argv[i])) {
    opts[argv[i].slice(2)] = value()
  } else {
    fail(`unknown option ${argv[i]}`)
  }
}
if (!(opts.runs >= 1)) {
  fail("--runs needs a positive count")
}
if (!opts.count && (opts.check || opts.update || opts.counts !== null)) {
  fail("--check, --update and --counts belong to --count")
}
if (opts.check && opts.update) {
  fail("--check and --update do not go together")
}
if (!opts.update && (opts.raise.size > 0 || opts.why !== null || opts.pr !== null)) {
  fail("--raise, --why and --pr belong to --count --update")
}
if (opts.raise.size > 0 !== (opts.why !== null && opts.why.trim() !== "")) {
  fail("--raise and --why go together")
}
if (opts.pr !== null && (opts.raise.size === 0 || !Number.isSafeInteger(opts.pr) || opts.pr < 1)) {
  fail("--pr expects the pull request number of a --raise")
}

const run = (cmd, args) => {
  // NISH_WASM_OPT=0: a wasm-opt that happens to be on PATH is not what is measured.
  const env = { ...process.env, NISH_WASM_OPT: "0" }
  const r = spawnSync(cmd, args, { cwd: root, encoding: "utf8", env, timeout: TIMEOUT_MS })
  if (r.status !== 0) {
    fail(`${cmd} ${args.join(" ")} failed (exit ${r.status})\n${r.stdout}${r.stderr}`)
  }
  return r.stdout
}

/** Read before anything is timed, so a commit made during a long run is not the one reported. */
const commit = (() => {
  try {
    return execFileSync("git", ["rev-parse", "--short", "HEAD"], { cwd: root, encoding: "utf8" }).trim()
  } catch {
    return "unknown"
  }
})()

const built = (program, name) => path.join("build", "bench", "sound-wasm", program, name)

/** Empties a program's directory, so nothing an earlier build left is linked. */
const clear = (program) => {
  fs.rmSync(path.join(outDir, program), { recursive: true, force: true })
  fs.mkdirSync(path.join(outDir, program), { recursive: true })
}

/**
 * Builds a program as WebAssembly.
 * @param {string} program the program of bench/
 * @param {Record<string, string[]>} links what each module is linked with beyond `--opt speed`, by file name
 */
const buildWasm = (program, links) => {
  const source = path.join("bench", `${program}.ts`)
  const ir = built(program, "ir")
  run(
    nishc.cmd,
    compileArgv(nishc, [source, "--allow-panics", "--target", "wasm32-wasi", "-o", ir + path.sep])
  )
  const inputs = fs
    .readdirSync(path.join(root, ir))
    .filter((name) => name.endsWith(".ll"))
    .sort()
    .map((name) => path.join(ir, name))
  const script = path.join("scripts", "build.sh")
  const runtime = path.join("runtime", "runtime.c")
  for (const [name, flags] of Object.entries(links)) {
    const out = built(program, name)
    run("bash", [script, ...inputs, runtime, "-o", out, "--profile", "wasi", "--opt", "speed", ...flags])
  }
}

const SIMD = ["--cpu", "simd128"]
const self = path.join("bench", "sound-wasm.mjs")

// ---- The instruction count -----------------------------------------------------

/** The instructions of one block of a program, under cachegrind and the baseline's Node flags. */
const countBlock = async (program, blocks, flags) => {
  clear(program)
  buildWasm(program, { "simd128.wasm": SIMD })
  const totals = await Promise.all(
    blocks.map(async (n) => {
      const out = built(program, `cachegrind.${n}`)
      const args = [
        "--tool=cachegrind",
        "--cache-sim=no",
        `--cachegrind-out-file=${out}`,
        process.execPath,
        ...flags,
        self,
        "--child",
        built(program, "simd128.wasm"),
        String(n),
      ]
      // Only PATH, so nothing of the caller's environment reaches Node.
      const env = { PATH: process.env.PATH }
      const r = await runAsync("valgrind", args, { cwd: root, encoding: "utf8", env, timeout: TIMEOUT_MS })
      const total = r.status === 0 && /^summary: (\d+)$/m.exec(fs.readFileSync(path.join(root, out), "utf8"))
      if (!total) {
        fail(`valgrind ${args.join(" ")} failed (exit ${r.status})\n${r.stdout}${r.stderr}`)
      }
      return Number(total[1])
    })
  )
  return Math.round((totals[1] - totals[0]) / (blocks[1] - blocks[0]))
}

/** Counts the baseline's `wasm` programs and prints, checks or writes them. Answers the exit status. */
const countMode = async () => {
  const shown = path.relative(root, opts.baseline)
  const baseline = JSON.parse(fs.readFileSync(opts.baseline, "utf8"))
  const wasm = baseline.wasm ?? fail(`${shown} has no \`wasm\` field`)
  const problems = [
    ...programsProblems(baseline.programs),
    ...raisesProblems(baseline.raises),
    ...wasmProblems(wasm),
  ]
  if (problems.length > 0) {
    fail(`${shown}: ${problems.join("; ")}`)
  }
  for (const name of opts.raise) {
    if (!Object.keys(wasm.programs).some((p) => `wasm/${p}` === name)) {
      fail(`--raise names \`${name}\`, which is no \`wasm\` row of ${shown}`)
    }
  }
  const injected = opts.counts === null ? null : JSON.parse(fs.readFileSync(opts.counts, "utf8"))
  if (injected === null && process.version !== wasm.node) {
    const differs = `the counts hold for Node ${wasm.node}, and this is ${process.version}`
    if (opts.check || opts.update) {
      fail(differs)
    }
    console.log(`note: ${differs}`)
  }
  const pct = (x) => `${x >= 0 ? "+" : ""}${(x * 100).toFixed(3)}%`
  const num = (x) => x.toLocaleString("en-US")
  const valgrind = injected === null ? run("valgrind", ["--version"]).trim() : "valgrind-none (--counts)"
  console.log(
    `sound-wasm-count: ${valgrind} cachegrind, Node ${process.version}, instructions a block as simd128; tolerance ${pct(wasm.tolerance)}`
  )
  const rows = []
  for (const [program, p] of Object.entries(wasm.programs)) {
    const count = injected === null ? await countBlock(program, p.blocks, wasm.flags) : injected[program]
    if (!Number.isSafeInteger(count) || count < 1) {
      fail(`\`${program}\` has no positive integer count: ${count}`)
    }
    const base = p.instructions
    rows.push({ program, name: `wasm/${program}`, count, base, change: base && (count - base) / base })
  }
  const above = (r) => r.base !== undefined && r.change > wasm.tolerance
  for (const r of rows) {
    const against =
      r.base === undefined
        ? "no baseline"
        : `baseline ${num(r.base)}, ${pct(r.change)}${above(r) ? ", above the tolerance" : ""}`
    console.log(`${r.name}: ${num(r.count)} (${against})`)
  }
  if (opts.update) {
    const refused = updateRefusals(rows, wasm.tolerance, opts.raise)
    if (refused.length > 0) {
      console.log(`${refused.join("\n")}\nsound-wasm-count: ${shown} is left as it was`)
      return 1
    }
    for (const r of rows) {
      if (above(r)) {
        baseline.raises.push({ row: r.name, from: r.base, to: r.count, why: opts.why, pr: opts.pr })
      }
      Object.assign(wasm.programs[r.program], { instructions: r.count, commit, valgrind })
    }
    fs.writeFileSync(opts.baseline, baselineText(baseline))
    console.log(`wrote ${shown}`)
    return 0
  }
  if (opts.check && rows.some(above)) {
    console.log(
      'sound-wasm-count: FAILED. Make the block cheaper again, or record the raise: bench/README.md, "Raising a baseline"'
    )
    return 1
  }
  return 0
}
if (opts.count) {
  process.exit(await countMode())
}

// ---- The times -----------------------------------------------------------------

// Each add waits for the one before it and takes one cycle, and both operands are
// registers because newer cores drop an add of a constant before it executes.
const CLOCK_ADDS = 16
const CLOCK_TURNS = 4_000_000
const CLOCK_C = `#include <stdio.h>
#include <time.h>
#if defined(__x86_64__)
#define ADD "add %1, %0\\n\\t"
#elif defined(__aarch64__)
#define ADD "add %0, %0, %1\\n\\t"
#endif
#define FOUR ADD ADD ADD ADD
int main(void) {
  struct timespec a, b;
  unsigned long x = 0, one = 1;
  clock_gettime(CLOCK_MONOTONIC, &a);
  for (long i = 0; i < ${CLOCK_TURNS}; i++) {
    __asm__ volatile(FOUR FOUR FOUR FOUR : "+r"(x) : "r"(one) : "cc");
  }
  clock_gettime(CLOCK_MONOTONIC, &b);
  double ns = (b.tv_sec - a.tv_sec) * 1e9 + (b.tv_nsec - a.tv_nsec);
  printf("%.4f\\n", ${CLOCK_TURNS * CLOCK_ADDS}.0 / ns);
  return 0;
}
`
const clockExe = path.join(outDir, "clock")
/** The clock this process's CPU runs at now, in GHz. */
const clock = () => Number(run(clockExe, []))

const SIDES = [
  { name: "native", file: "native" },
  { name: "native copy", file: "native-copy" },
  { name: "wasm", file: "base.wasm" },
  { name: "wasm copy", file: "base-copy.wasm" },
  { name: "simd128", file: "simd128.wasm" },
]
const once = (program, side, args) => {
  const file = built(program, side.file)
  return file.endsWith(".wasm")
    ? run(process.execPath, [self, "--child", file, ...args])
    : run(path.join(root, file), args)
}

/** Builds every side of a program, and answers the checksum all of them print. */
const buildSides = (program) => {
  clear(program)
  const source = path.join("bench", `${program}.ts`)
  const native = ["--profile", "speed", "--allow-panics", "--link", built(program, "native")]
  run(nishc.cmd, compileArgv(nishc, [source, ...native]))
  buildWasm(program, { "base.wasm": [], "simd128.wasm": SIMD })
  const copy = (from, to) => fs.copyFileSync(path.join(outDir, program, from), path.join(outDir, program, to))
  copy("native", "native-copy")
  copy("base.wasm", "base-copy.wasm")
  const sums = SIDES.map((side) => once(program, side, []).trim())
  if (new Set(sums).size !== 1) {
    fail(
      `${program}: the sides mix different samples: ${SIDES.map((side, i) => `${side.name} ${sums[i]}`).join(", ")}`
    )
  }
  return sums[0]
}

fs.mkdirSync(outDir, { recursive: true })
fs.writeFileSync(`${clockExe}.c`, CLOCK_C)
run("clang", ["-O2", `${clockExe}.c`, "-o", clockExe])
const checksums = [...new Set(opts.modes.map((mode) => MODES[mode].program))].map(
  (program) => `${program} checksum ${buildSides(program)}`
)
const cpu = os.cpus()
console.log(
  `commit ${commit}, ${cpu[0]?.model ?? "unknown CPU"}, ${cpu.length} CPUs, Node ${process.version}, ${checksums.join(", ")}`
)

const rounds = Math.ceil(opts.runs / SIDES.length) * SIDES.length
const tableRow = (cells) => console.log(`| ${cells.join(" | ")} |`)
const shown = (x) => (x < 100 ? x.toFixed(2) : x.toFixed(0))
const spread = (xs) => `${shown(medianOf(xs))} (${shown(Math.min(...xs))} to ${shown(Math.max(...xs))})`

/** Times one mode on every side in rotating rounds, the first uncounted, and prints a row for each of its lines. */
const timeMode = (mode) => {
  const { program, arg, unit, share } = MODES[mode]
  const times = new Map()
  const clocks = []
  for (let i = 0; i <= rounds; i++) {
    for (let j = 0; j < SIDES.length; j++) {
      const at = (i + j) % SIDES.length
      const before = clock()
      const printed = once(program, SIDES[at], [arg])
      const ghz = (before + clock()) / 2
      if (i > 0) {
        clocks.push(ghz)
      }
      for (const [, row, ns] of printed.matchAll(/^(.+): ([\d.]+(?:e-?\d+)?)$/gm)) {
        const sides = times.get(row) ?? SIDES.map(() => ({ ns: [], share: [] }))
        times.set(row, sides)
        if (i > 0) {
          sides[at].ns.push(Number(ns))
          // The cycles of a frame, over the ones a 3 GHz core has for it.
          sides[at].share.push(((Number(ns) * ghz) / (BUDGET_GHZ * FRAME_NS)) * 100)
        }
      }
    }
  }
  if (times.size === 0) {
    fail(`${mode} printed no row`)
  }
  // By place in `SIDES`: what is reported. The other two are each a copy of the one before.
  const kept = [0, 2, 4]
  console.log(`\n${mode}, ${unit}: median (least to most) of ${rounds} rounds; clock ${spread(clocks)} GHz\n`)
  const shares = share ? [`% of a ${BUDGET_GHZ} GHz core: native`, "wasm", "simd128"] : []
  tableRow([mode, ...kept.map((at) => SIDES[at].name), "native A-vs-A", "wasm A-vs-A", ...shares])
  tableRow(["---", ...Array(5 + shares.length).fill("---:")])
  for (const [row, sides] of times) {
    const apart = (a, b) =>
      `${(Math.abs(medianOf(sides[a].ns) / medianOf(sides[b].ns) - 1) * 100).toFixed(1)} %`
    tableRow([
      row,
      ...kept.map((at) => spread(sides[at].ns)),
      apart(1, 0),
      apart(3, 2),
      ...(share ? kept.map((at) => spread(sides[at].share)) : []),
    ])
  }
}

for (const mode of opts.modes) {
  timeMode(mode)
}
