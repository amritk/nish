// bench/record-json.ts under two compilers: how many instructions and how much
// wall time the record-to-JSON loop takes when built by `--base` and by the
// compiler under test, and how far apart two byte-identical builds fall.
//
//   node bench/record-json/run.mjs --base <nish> [--compiler <nish>] [--pairs N] [--rounds N] [--cpu <cpu>]
//     --base <nish>   the base compiler (another checkout's build/nish, say
//                     main's); required
//     --compiler      the compiler under test (default build/nish)
//     --pairs N       interleaved base/head pairs (default 5), after one
//                     uncounted warm-up pair
//     --rounds N      rounds each timed run writes (default 100000)
//     --cpu <cpu>     passed to both builds as `--cpu <cpu>`
//
// Both builds take bench/record-json.args and `--profile speed`, as the counted
// row does. Before anything is measured, each build's `check` output must be
// `JSON.stringify` of the same records (records.mjs beside this file), byte
// for byte, and every run of every build must print the same checksum; any
// difference exits 1. A pair counts the instructions of the base and the head
// at the source's own size (`valgrind --tool=cachegrind --cache-sim=no`,
// whole process) and times one run of each at `--rounds`, base and head in
// turn, the first of the pair alternating. A byte-identical copy of the base
// runs in every pair too: the A-vs-A band is the base against its copy, so a
// change is a gain or a loss only outside it. The report gives the median,
// the min-max spread and the change against the base, for the counts and the
// times.
import { spawnSync } from "node:child_process"
import fs from "node:fs"
import path from "node:path"

import { resolveSeed } from "../../tests/self/seed.js"
import { compileArgv, compilerFrom } from "../compiler.mjs"
import { expectedJson } from "./records.mjs"

const root = path.resolve(import.meta.dirname, "..", "..")
const outDir = path.join(root, "build", "bench", "record-json")
const nishc = compilerFrom(process.argv)

const fail = (msg, code = 2) => {
  console.error(`bench/record-json/run.mjs: ${msg}`)
  process.exit(code)
}

let pairs = 5
let rounds = 100000
let cpu = null
let baseSpec = null
const argv = nishc.rest
for (let i = 2; i < argv.length; i++) {
  if (argv[i] === "--pairs") {
    pairs = Number(argv[++i])
  } else if (argv[i] === "--rounds") {
    rounds = Number(argv[++i])
  } else if (argv[i] === "--cpu" && argv[i + 1] !== undefined) {
    cpu = argv[++i]
  } else if (argv[i] === "--base" && argv[i + 1] !== undefined) {
    baseSpec = path.resolve(argv[++i])
  } else {
    fail(`unknown option ${argv[i]}`)
  }
}
if (baseSpec === null) {
  fail("--base <nish> is required")
}
if (!(Number.isInteger(pairs) && pairs >= 1 && Number.isInteger(rounds) && rounds >= 1)) {
  fail("--pairs and --rounds need a whole number of at least 1")
}
/** The counter, named once; `bench/run.mjs` finds it on PATH the same way. */
const VALGRIND = "valgrind"
if (spawnSync(VALGRIND, ["--version"]).status !== 0) {
  fail("the counts need valgrind")
}

fs.rmSync(outDir, { recursive: true, force: true })
fs.mkdirSync(outDir, { recursive: true })
const flags = [
  ...fs
    .readFileSync(path.join(root, "bench", "record-json.args"), "utf8")
    .trim()
    .split(/\s+/),
  "--profile",
  "speed",
  ...(cpu === null ? [] : ["--cpu", cpu]),
]

/** Build bench/record-json.ts with `compiler` (`{ cmd, prefix }`) into `outDir/<label>`. */
const build = (compiler, label) => {
  const dir = path.join(outDir, `${label}-ll`)
  const bin = path.join(outDir, label)
  fs.mkdirSync(dir, { recursive: true })
  const built = spawnSync(
    compiler.cmd,
    compileArgv(compiler, [
      path.join(root, "bench", "record-json.ts"),
      ...flags,
      "-o",
      `${dir}${path.sep}`,
      "--link",
      bin,
    ]),
    { cwd: root, encoding: "utf8", timeout: 600_000 }
  )
  if (built.status !== 0) {
    fail(`the ${label} build failed (exit ${built.status})\n${built.stderr}`)
  }
  return bin
}
const baseCompiler = resolveSeed(baseSpec)
if (baseCompiler.error !== undefined) {
  fail(`--base: ${baseCompiler.error}`)
}
const head = build(nishc, "head")
const base = build(baseCompiler, "base")
const copy = path.join(outDir, "base-copy")
fs.copyFileSync(base, copy)
if (!fs.readFileSync(base).equals(fs.readFileSync(copy))) {
  fail("the copy is not byte-identical to the base")
}

const expected = expectedJson()
for (const bin of [base, head]) {
  const r = spawnSync(bin, ["check"], { encoding: "utf8", timeout: 60_000 })
  if (r.status !== 0 || r.stdout !== expected) {
    fail(
      `${path.basename(bin)} check is not JSON.stringify of the records (exit ${r.status})\n got: ${r.stdout.slice(0, 300)}\nwant: ${expected.slice(0, 300)}`,
      1
    )
  }
}

let answer = null
/** The checksum line `bin` prints for `args`; every run must print the same one per size. */
const answers = new Map()
const same = (bin, args, stdout) => {
  const key = args.join(" ")
  if (answers.has(key) && answers.get(key) !== stdout) {
    fail(
      `${path.basename(bin)} ${key} printed ${JSON.stringify(stdout)}, not ${JSON.stringify(answers.get(key))}`,
      1
    )
  }
  answers.set(key, stdout)
  answer = stdout.trim()
}

/** Instructions `bin` executes at the source's own size, whole process. */
const count = (bin) => {
  const out = path.join(outDir, "cachegrind.out")
  const r = spawnSync(
    VALGRIND,
    ["--tool=cachegrind", "--cache-sim=no", `--cachegrind-out-file=${out}`, bin],
    {
      encoding: "utf8",
      timeout: 300_000,
    }
  )
  const m = /I\s+refs:\s+([\d,]+)/.exec(r.stderr)
  if (r.status !== 0 || m === null) {
    fail(`valgrind on ${path.basename(bin)} failed (exit ${r.status})\n${r.stderr}`)
  }
  same(bin, [], r.stdout)
  return Number(m[1].replaceAll(",", ""))
}

/** Wall milliseconds of one run of `bin` at `--rounds`. */
const time = (bin) => {
  const t0 = process.hrtime.bigint()
  const r = spawnSync(bin, [String(rounds)], { encoding: "utf8", timeout: 300_000 })
  const ms = Number(process.hrtime.bigint() - t0) / 1e6
  if (r.status !== 0) {
    fail(`${path.basename(bin)} ${rounds} exited ${r.status}\n${r.stderr}`)
  }
  same(bin, [String(rounds)], r.stdout)
  return ms
}

const bins = { base, head, copy }
const counts = { base: [], head: [], copy: [] }
const times = { base: [], head: [], copy: [] }
// Pair 0 warms every binary and is not counted; the order turns each pair.
const order = ["base", "head", "copy"]
for (let p = 0; p <= pairs; p++) {
  for (let k = 0; k < order.length; k++) {
    const side = order[(k + p) % order.length]
    const c = count(bins[side])
    const t = time(bins[side])
    if (p > 0) {
      counts[side].push(c)
      times[side].push(t)
    }
  }
}

const median = (xs) => {
  const s = [...xs].sort((a, b) => a - b)
  const mid = s.length >> 1
  return s.length % 2 === 1 ? s[mid] : (s[mid - 1] + s[mid]) / 2
}
const pct = (from, to) => `${to >= from ? "+" : ""}${(((to - from) / from) * 100).toFixed(2)}%`
const fmt = (n, digits) =>
  n.toLocaleString("en-US", { maximumFractionDigits: digits, minimumFractionDigits: digits })

console.log(
  `record-json: ${pairs} pairs (base, head and the base's byte-identical copy in turn), counts at the source's n, times at ${rounds} rounds${cpu === null ? "" : `, --cpu ${cpu}`}`
)
console.log(
  `output: check equals JSON.stringify (${expected.length} bytes) for both; every run printed ${answer}`
)
console.log("| side | instructions median | min–max | vs base | wall ms median | min–max | vs base |")
console.log("| --- | ---: | ---: | ---: | ---: | ---: | ---: |")
for (const side of ["base", "head", "copy"]) {
  const c = counts[side]
  const t = times[side]
  const label = side === "copy" ? "base copy (A-vs-A)" : side
  console.log(
    `| ${label} | ${fmt(median(c), 0)} | ${fmt(Math.min(...c), 0)}–${fmt(Math.max(...c), 0)} | ${side === "base" ? "" : pct(median(counts.base), median(c))} | ${fmt(median(t), 2)} | ${fmt(Math.min(...t), 2)}–${fmt(Math.max(...t), 2)} | ${side === "base" ? "" : pct(median(times.base), median(t))} |`
  )
}
const band = Math.abs(median(times.copy) - median(times.base)) / median(times.base)
console.log(`A-vs-A band (base against its copy, wall median): ${(band * 100).toFixed(2)}%`)
