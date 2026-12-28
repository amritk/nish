#!/usr/bin/env node
// Nish against Blood (https://blood-lang.org) on the five Benchmarks Game
// kernels of Blood's own suite, each ported to Nish beside this script. Builds
// both and Blood's C reference, checks that they print the same bytes, and
// reports wall time, peak resident set and stripped binary size. See
// bench/blood/README.md.
//
//   node bench/blood/run.mjs [options]
//     --blood <bin>     the Blood compiler (default `blood` on the PATH)
//     --suite <dir>     a checkout of anomalyco/blood-benchmarks
//                       (default build/blood-benchmarks)
//     --rounds N        timed rounds after one warm-up (default 11, at least 5)
//     --only a,b        programs to include (default: all)
//     --validate        build and compare the output only: no timing
//     --out <file>      also write the report there (markdown)
//     --compiler <nish> the compiler under test (default build/nish)
//
// Every column targets x86-64-v3, Blood's default there: Nish with `--profile
// speed --cpu x86-64-v3`, Blood with `build --release`, C with `clang -O3`,
// scripts/build.sh's hardening and `-ffp-contract=off`, since neither compiler
// fuses a multiply and an add. Each round runs every column once, the order
// rotating, and a byte-identical copy of the Nish binary is one of them: the
// ratio between the two is the noise band. Times are whole-process wall clock
// with stdout discarded.
import { spawnSync } from "node:child_process"
import fs from "node:fs"
import path from "node:path"

import { compileArgv, compilerFrom, hardeningFlags, unhardened } from "../compiler.mjs"

const here = import.meta.dirname
const root = path.resolve(here, "..", "..")
const outDir = path.join(root, "build", "blood-bench")
const nishc = compilerFrom(process.argv)
const CPU = "x86-64-v3"
const CC = process.env.CC || "clang"

/**
 * Each program: its Nish port (`<name>.ts`), Blood's default N, and the Blood
 * kernels it is timed against. `binary-trees-arena` is the tier Blood keeps
 * apart from its strict one: the whole tree in one `Vec` of 32-bit links.
 */
const PROGRAMS = [
  { name: "nbody", n: 5000000, blood: ["nbody"] },
  { name: "spectral-norm", n: 2500, blood: ["spectral-norm"] },
  { name: "fannkuch-redux", n: 10, blood: ["fannkuch-redux"] },
  { name: "mandelbrot", n: 4000, blood: ["mandelbrot"] },
  { name: "binary-trees", n: 16, blood: ["binary-trees", "binary-trees-arena"] },
]

const fail = (msg) => {
  console.error(`bench/blood/run.mjs: ${msg}`)
  process.exit(2)
}

const opts = {
  blood: "blood",
  suite: path.join(root, "build", "blood-benchmarks"),
  rounds: 11,
  only: null,
  validate: false,
  out: null,
}
const argv = nishc.rest.slice(2)
for (let i = 0; i < argv.length; i++) {
  const a = argv[i]
  const next = () => argv[++i] ?? fail(`${a} needs a value`)
  if (a === "--blood") {
    opts.blood = path.resolve(next())
  } else if (a === "--suite") {
    opts.suite = path.resolve(next())
  } else if (a === "--rounds") {
    opts.rounds = Number(next())
  } else if (a === "--only") {
    opts.only = new Set(next().split(","))
  } else if (a === "--validate") {
    opts.validate = true
  } else if (a === "--out") {
    opts.out = path.resolve(next())
  } else {
    fail(`unknown option ${a}`)
  }
}
if (!Number.isInteger(opts.rounds) || opts.rounds < 5) {
  fail("--rounds is a whole number, 5 or more")
}
for (const name of opts.only ?? []) {
  if (!PROGRAMS.some((p) => p.name === name)) {
    fail(`--only names no program ${name}: ${PROGRAMS.map((p) => p.name).join(", ")}`)
  }
}
if (process.arch !== "x64") {
  fail(`every column is built for ${CPU}; this machine is ${process.arch}`)
}

const KERNELS = path.join(opts.suite, "benches", "clbg-kernels")
if (!fs.existsSync(KERNELS)) {
  fail(
    `no kernels at ${KERNELS}: git clone https://github.com/anomalyco/blood-benchmarks ` +
      "build/blood-benchmarks, or pass --suite <checkout>"
  )
}
const version = spawnSync(opts.blood, ["--version"], { encoding: "utf8" })
if (version.status !== 0) {
  fail(`no Blood compiler at ${opts.blood}: install it from https://blood-lang.org, or pass --blood <bin>`)
}

const run = (cmd, args, what, cwd = root) => {
  const env = { ...process.env, BLOOD_CPU: CPU }
  const r = spawnSync(cmd, args, { cwd, env, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] })
  if (r.status !== 0) {
    fail(`${what}: ${cmd} ${args.join(" ")} failed (exit ${r.status})\n${r.stdout}${r.stderr}`)
  }
}

fs.mkdirSync(outDir, { recursive: true })
const RSS = path.join(outDir, "rss")
run(CC, ["-O2", path.join(root, "bench", "rss.c"), "-o", RSS], "rss helper")

/** A stripped copy beside `exe`, which is what every column times and weighs. */
const stripped = (exe, what) => {
  const to = `${exe}.stripped`
  run("strip", ["-s", "-o", to, exe], what)
  return to
}

const buildBlood = (kernel) => {
  // `blood load` writes into the package, so it works on a copy of the kernel.
  const dir = path.join(outDir, "src", kernel)
  fs.rmSync(dir, { recursive: true, force: true })
  fs.cpSync(path.join(KERNELS, kernel), dir, { recursive: true })
  const exe = path.join(outDir, `${kernel}-blood`)
  run(opts.blood, ["load", "."], `${kernel}/blood load`, dir)
  const entry = `${kernel.replaceAll("-", "_")}.main`
  run(opts.blood, ["build", "--release", entry, "-o", exe], `${kernel}/blood`, dir)
  return stripped(exe, `${kernel}/strip`)
}

const buildC = (name) => {
  const exe = path.join(outDir, `${name}-c`)
  const src = path.join(KERNELS, name, "c", "main.c")
  const flags = ["-O3", `-march=${CPU}`, "-ffp-contract=off", ...hardeningFlags(CC)]
  run(CC, [...flags, src, "-lm", "-o", exe], `${name}/c`)
  const problem = unhardened(exe)
  if (problem !== null) {
    fail(problem)
  }
  return stripped(exe, `${name}/strip`)
}

/** The columns of one program, the Nish binary and its copy first. */
const build = (prog) => {
  const nish = path.join(outDir, `${prog.name}-nish`)
  const src = path.join(here, `${prog.name}.ts`)
  const flags = ["--link", nish, "--profile", "speed", "--cpu", CPU]
  run(nishc.cmd, compileArgv(nishc, [src, ...flags]), `${prog.name}/nish`)
  const copy = `${nish}.copy`
  fs.copyFileSync(nish, copy)
  return [
    { label: "Nish", exe: nish },
    { label: "Nish copy", exe: copy },
    ...prog.blood.map((k) => ({ label: k === prog.name ? "Blood" : "Blood, arena", exe: buildBlood(k) })),
    { label: "C", exe: buildC(prog.name) },
  ]
}

const outputOf = (exe, n) => {
  const r = spawnSync(exe, [String(n)], { maxBuffer: 1 << 28, stdio: ["ignore", "pipe", "pipe"] })
  if (r.status !== 0) {
    fail(`${exe} ${n} exited with ${r.status}\n${r.stderr}`)
  }
  return r.stdout
}

const timeOf = (exe, n) => {
  const t0 = process.hrtime.bigint()
  const r = spawnSync(exe, [String(n)], { stdio: "ignore" })
  const ms = Number(process.hrtime.bigint() - t0) / 1e6
  if (r.status !== 0) {
    fail(`${exe} ${n} exited with ${r.status}`)
  }
  return ms
}

const rssOf = (exe, n) => {
  const r = spawnSync(RSS, [exe, String(n)], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] })
  return r.status === 0 ? Number(r.stdout.trim()) : fail(`${exe} ${n} failed under the rss helper`)
}

const median = (xs) => {
  const s = xs.toSorted((a, b) => a - b)
  const mid = s.length >> 1
  return s.length % 2 === 1 ? s[mid] : (s[mid - 1] + s[mid]) / 2
}
const geomean = (xs) => Math.exp(xs.reduce((s, x) => s + Math.log(x), 0) / xs.length)
const fmtMs = (ms) => (ms >= 100 ? ms.toFixed(0) : ms.toFixed(1))
const fmtInt = (x) => x.toLocaleString("en-US")
const fmtRange = (xs, fmt) => `${fmt(Math.min(...xs))}–${fmt(Math.max(...xs))}`
const fmtRatio = (x) => x.toFixed(2)

let failed = false
const results = []
for (const prog of PROGRAMS) {
  if (opts.only !== null && !opts.only.has(prog.name)) {
    continue
  }
  const columns = build(prog)
  const want = outputOf(columns[0].exe, prog.n)
  const differ = columns.filter((c) => !outputOf(c.exe, prog.n).equals(want)).map((c) => c.label)
  failed ||= differ.length > 0
  console.error(
    `${prog.name} n=${prog.n}: ${differ.length === 0 ? "same output" : `DIFFERENT from Nish: ${differ.join(", ")}`}`
  )
  if (opts.validate || differ.length > 0) {
    continue
  }
  for (const c of columns) {
    c.ms = []
    c.bytes = fs.statSync(c.exe).size
    c.rss = rssOf(c.exe, prog.n)
    timeOf(c.exe, prog.n)
  }
  for (let round = 0; round < opts.rounds; round++) {
    for (let i = 0; i < columns.length; i++) {
      const c = columns[(round + i) % columns.length]
      c.ms.push(timeOf(c.exe, prog.n))
    }
  }
  const nish = columns[0]
  for (const c of columns) {
    c.ratios = c.ms.map((ms, i) => ms / nish.ms[i])
  }
  results.push({ prog, columns })
}

const lines = []
if (results.length > 0) {
  lines.push(
    "| Program | Column | Median ms | Range ms | Time / Nish | Range | Peak RSS KB | Bytes |",
    "| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |"
  )
  for (const { prog, columns } of results) {
    for (const c of columns) {
      const self = c === columns[0]
      lines.push(
        `| ${prog.name} | ${c.label} | ${fmtMs(median(c.ms))} | ${fmtRange(c.ms, fmtMs)} | ` +
          `${self ? "1" : fmtRatio(median(c.ratios))} | ${self ? "-" : fmtRange(c.ratios, fmtRatio)} | ` +
          `${fmtInt(c.rss)} | ${fmtInt(c.bytes)} |`
      )
    }
  }
  // binary-trees stays out of the time mean: Nish frees a tree whole and
  // Blood's strict kernel node by node, so the row compares the two strategies.
  const loops = results.filter((r) => r.prog.name !== "binary-trees")
  const over = (rows, label, of) =>
    rows.length === 0
      ? "-"
      : geomean(rows.map((r) => of(r.columns.find((c) => c.label === label)) / of(r.columns[0]))).toFixed(2)
  const time = (label) =>
    loops.length === 0
      ? "-"
      : geomean(loops.map((r) => median(r.columns.find((c) => c.label === label).ratios))).toFixed(2)
  const names = loops.map((r) => r.prog.name).join(", ")
  lines.push(
    "",
    `Geometric means over Nish (above 1 is Nish ahead). Time, on ${names || "no program"}: ` +
      `Blood ${time("Blood")}, C ${time("C")}, Nish's own copy ${time("Nish copy")}. ` +
      `Stripped size, on every program: Blood ${over(results, "Blood", (c) => c.bytes)}, ` +
      `C ${over(results, "C", (c) => c.bytes)}.`,
    "",
    `${opts.rounds} rounds after one warm-up, the order rotating; "Time / Nish" is the median of the ` +
      `rounds' own ratios. ${version.stdout.trim()}.`
  )
}
const report = `${lines.join("\n")}\n`
if (lines.length > 0) {
  process.stdout.write(report)
  if (opts.out !== null) {
    fs.writeFileSync(opts.out, report)
  }
}
process.exit(failed ? 1 : 0)
