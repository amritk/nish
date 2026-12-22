// What dropping the zero fill of a `new Array<i32>(n)` that a counted loop
// overwrites saves (WP65 S2, `src/analysis/fill-dead.ts`), and how much of a
// difference this machine can see at all.
//
//   npm run build && node bench/array-fill/run.mjs [--rounds N] [--arrays N] [--cpu <cpu>] [--compiler <nish>] [--base <nish>] [--ir]
//     --rounds N   timed rounds, rounded up to a multiple of the binaries so
//                  each goes first equally often (default 6), after one
//                  uncounted warm-up round
//     --arrays N   arrays of 4096 slots built per run (default 20,000)
//     --cpu <cpu>  passed to every build
//     --base <nish>  also build `main.ts` with this compiler (another
//                  checkout's, say `main`'s: a compiler links the runtime of
//                  its own checkout) and time it in the same rounds; its
//                  checksum must be the build's, and the band is then the
//                  base timed against its own byte-identical copy
//     --ir         also count each binary's instructions over one run under
//                  `valgrind --tool=cachegrind` (needs valgrind on PATH) and
//                  print the counts, which do not depend on the machine's load
//
// The build and the banded binary's copy run in rounds whose order turns, so a
// slow stretch of a shared machine falls on each. Each run times only the
// builds (`monotonicNanos` around each `fill`; the checksum over every slot is
// outside the clock) and prints them with the checksum. The report is ns per
// array, min, median and interquartile range over the rounds. Two
// byte-identical binaries differ only by what the machine did to them, so a
// change is a gain or a loss only outside the band they give.
import { spawnSync } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"

import { resolveSeed } from "../../tests/self/seed.js"
import { compileArgv, compilerFrom } from "../compiler.mjs"

const root = path.resolve(import.meta.dirname, "..", "..")
const outDir = path.join(root, "build", "bench", "array-fill")
// valgrind from PATH, or the one VALGRIND names.
const VALGRIND = process.env.VALGRIND ?? "valgrind"
const nishc = compilerFrom(process.argv)

const fail = (msg) => {
  console.error(`bench/array-fill/run.mjs: ${msg}`)
  process.exit(2)
}

let rounds = 6
let arrays = 20000
let cpu = null
let baseSpec = null
let ir = false
const argv = nishc.rest
for (let i = 2; i < argv.length; i++) {
  if (argv[i] === "--rounds") {
    rounds = Number(argv[++i])
  } else if (argv[i] === "--arrays") {
    arrays = Number(argv[++i])
  } else if (argv[i] === "--cpu" && argv[i + 1] !== undefined) {
    cpu = argv[++i]
  } else if (argv[i] === "--base" && argv[i + 1] !== undefined) {
    baseSpec = path.resolve(argv[++i])
  } else if (argv[i] === "--ir") {
    ir = true
  } else {
    fail(`unknown option ${argv[i]}`)
  }
}
if (!(rounds >= 2 && arrays >= 1)) {
  fail("--rounds needs at least 2 and --arrays at least 1")
}

fs.rmSync(outDir, { recursive: true, force: true })
fs.mkdirSync(outDir, { recursive: true })

/** Build `main.ts` with `compiler` (`{ cmd, prefix }`) into `bin`. */
const build = (compiler, bin, label) => {
  const dir = path.join(outDir, label)
  fs.mkdirSync(dir, { recursive: true })
  const built = spawnSync(
    compiler.cmd,
    compileArgv(compiler, [
      path.join(root, "bench", "array-fill", "main.ts"),
      "-o",
      `${dir}${path.sep}`,
      "--link",
      bin,
      ...(cpu === null ? [] : ["--cpu", cpu]),
    ]),
    { cwd: root, encoding: "utf8", timeout: 600000 }
  )
  if (built.status !== 0) {
    fail(`the ${label} build failed (exit ${built.status})\n${built.stderr}`)
  }
  // Whether the build kept the fill: the drop is the one thing this bench measures.
  const ll = fs.readFileSync(path.join(dir, "main.ll"), "utf8")
  return /call void @llvm\.memset/.test(ll) ? "keeps the zero fill" : "drops the zero fill"
}

const pattern = /^checksum (\d+) arrays (\d+) slots (\d+) ns (\d+)$/

/** One run of `bin` over `n` arrays: its answer without the time, and its ns per array. */
const runOnce = (bin, n) => {
  const r = spawnSync(bin, [String(n)], { encoding: "utf8", timeout: 600000 })
  const m = pattern.exec(r.stdout.trim())
  if (r.status !== 0 || m === null) {
    fail(`${bin} exited ${r.status} printing ${JSON.stringify(r.stdout)}${r.stderr}`)
  }
  return { answer: `checksum ${m[1]} arrays ${m[2]} slots ${m[3]}`, ns: Number(m[4]) / Number(m[2]) }
}

/** The instructions one run of `bin` over `n` arrays retires, from cachegrind's summary. */
const countOnce = (bin, n) => {
  const out = path.join(outDir, `${path.basename(bin)}.cg`)
  const r = spawnSync(
    VALGRIND,
    ["--tool=cachegrind", "--cache-sim=no", `--cachegrind-out-file=${out}`, bin, String(n)],
    {
      encoding: "utf8",
      timeout: 600000,
    }
  )
  const m = /summary:\s+(\d+)/.exec(r.status === 0 ? fs.readFileSync(out, "utf8") : "")
  if (m === null) {
    fail(
      `cachegrind on ${bin} exited ${r.status}${r.error === undefined ? "" : ` (${r.error.message})`}\n${r.stderr}`
    )
  }
  return Number(m[1])
}

const exe = path.join(outDir, "app")
const base = path.join(outDir, "app-base")
// The binary the band copies: the base with `--base`, else the build.
const banded = baseSpec === null ? exe : base
const copy = path.join(outDir, baseSpec === null ? "app-copy" : "app-base-copy")
const fills = { build: build(nishc, exe, "build") }
if (baseSpec !== null) {
  const baseCompiler = resolveSeed(baseSpec)
  if (baseCompiler.error !== undefined) {
    fail(`--base: ${baseCompiler.error}`)
  }
  fills.base = build(baseCompiler, base, "base")
}
fs.copyFileSync(banded, copy)
if (!fs.readFileSync(banded).equals(fs.readFileSync(copy))) {
  fail(`the copy is not byte-identical to ${banded}`)
}

const sorted = (xs) => [...xs].sort((x, y) => x - y)
/** The `q` quantile of `xs`, linearly interpolated. */
const quantile = (xs, q) => {
  const s = sorted(xs)
  const at = (s.length - 1) * q
  const lo = Math.floor(at)
  return s[lo] + (s[Math.min(lo + 1, s.length - 1)] - s[lo]) * (at - lo)
}
const median = (xs) => quantile(xs, 0.5)
const iqr = (xs) => quantile(xs, 0.75) - quantile(xs, 0.25)

// Index 0 is the build; then the banded binary (with `--base`) and its copy.
const bins = baseSpec === null ? [exe, copy] : [exe, base, copy]
const times = bins.map(() => [])
let answer = null
// Round 0 warms every binary and is not counted. The order turns each round,
// and the timed rounds are a multiple of the binaries, so each goes first
// equally often.
const timed = Math.ceil(rounds / bins.length) * bins.length
for (let round = 0; round <= timed; round++) {
  for (const k of bins.map((_, j) => (j + round) % bins.length)) {
    const r = runOnce(bins[k], arrays)
    if (answer !== null && r.answer !== answer) {
      fail(`round ${round}: ${bins[k]} printed ${r.answer}, not ${answer}`)
    }
    answer = r.answer
    if (round > 0) {
      times[k].push(r.ns)
    }
  }
}

const row = (label, ts) =>
  `${label.padEnd(10)} min ${Math.min(...ts).toFixed(1)} ns/array, median ${median(ts).toFixed(1)}, IQR ${iqr(ts).toFixed(1)}`
const who = baseSpec === null ? "build" : "base"
const a = baseSpec === null ? times[0] : times[1]
const b = times[bins.length - 1]
const band = (f) => (Math.abs(f(a) - f(b)) / f(a)) * 100
console.log(`array-fill: ${answer}, ${timed} rounds${cpu === null ? "" : `, --cpu ${cpu}`}`)
console.log(`cpu: ${os.cpus()[0]?.model ?? "unknown"}`)
console.log(`build ${fills.build}${baseSpec === null ? "" : `; base ${fills.base}`}`)
console.log(row("build", times[0]))
if (baseSpec !== null) {
  console.log(row("base", times[1]))
}
console.log(row(`${who} copy`, b))
console.log(
  `noise band (${who} against its byte-identical copy): min ${band((xs) => Math.min(...xs)).toFixed(1)}%, median ${band(median).toFixed(1)}%`
)
if (baseSpec !== null) {
  const change = (f) => (((f(times[1]) - f(times[0])) / f(times[1])) * 100).toFixed(1)
  console.log(
    `build against base: min ${change((xs) => Math.min(...xs))}% faster, median ${change(median)}% faster, x${(median(times[1]) / median(times[0])).toFixed(3)}; same checksum`
  )
}
if (ir) {
  const counted =
    baseSpec === null
      ? [["build", exe]]
      : [
          ["build", exe],
          ["base", base],
        ]
  const irs = counted.map(([label, bin]) => [label, countOnce(bin, arrays)])
  for (const [label, n] of irs) {
    console.log(`${label.padEnd(10)} ${n.toLocaleString("en-US")} instructions over one run (cachegrind)`)
  }
  if (irs.length === 2) {
    console.log(`base against build: x${(irs[1][1] / irs[0][1]).toFixed(2)} instructions`)
  }
}
