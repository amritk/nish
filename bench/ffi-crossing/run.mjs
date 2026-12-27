#!/usr/bin/env node
// What one call from Nish into C costs, shape by shape, in instructions,
// against a C caller of the same library function (WP66 S9).
//
// lib.c is the library: one function per shape a `declare function` takes,
// compiled on its own into an object, with no LTO, so neither caller can
// inline it. main.ts calls each function `calls` times through
// `declare function`; twin.c makes the same calls from C. Both link the one
// object.
//
//   npm run build && node bench/ffi-crossing/run.mjs [options] [--compiler <nish>]
//     --base <nish>   also build main.ts with this compiler, as the column
//                     `base`: the before column of a change to src/ (a
//                     compiler built before it, copied into build/ so it
//                     finds this checkout's std/ and runtime/)
//     --check         fail when a scalar, CPtr or handle shape costs more than
//                     its C twin, or a string or buffer shape costs more over
//                     its twin than CEILINGS records
//     --shape <name>  count only this shape (repeatable)
//     --rounds <n>    count each shape n times (default 1) and print the
//                     median, with the widest spread any cell showed
//
// A count is valgrind's cachegrind with --cache-sim=no, NISH_SIMD=base and
// glibc's string functions pinned to the SSE2 baseline, as
// bench/runtime-copies/run.mjs counts: a run of 1,100 calls less a run of
// 100, over 1,000, so start-up and the shape's set-up cancel. Every run must
// print the same `sum` on both sides, or the script stops.
//
// The Nish build is main.ts to IR with `--allow-panics` (an unproven string
// argument and a `string` result carry the tests the default refuses, and
// those tests are what their rows measure), then scripts/build.sh's speed
// profile with runtime.c and the library's object. The twin is clang -O3
// with scripts/build.sh's hardening, as bench/compiler.mjs reads it.
import { spawnSync } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { fileURLToPath } from "node:url"

import { compileArgv, compilerFrom, hardeningFlags } from "../compiler.mjs"

const here = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(here, "..", "..")
const nishc = compilerFrom(process.argv)

/**
 * Each shape as `main <shape> <calls>` and `twin <shape> <calls>` take it,
 * what it passes, and the class `--check` reads it in: `free` must cost no
 * more than C, `ceiling` no more over C than CEILINGS records.
 */
const SHAPES = [
  { name: "i32", what: "i32 argument and result", check: "free" },
  { name: "f64", what: "f64 argument and result", check: "free" },
  { name: "u8", what: "u8 (zeroext) argument and result", check: "free" },
  { name: "cptr", what: "CPtr argument and result", check: "free" },
  { name: "handle", what: "opaque handle argument", check: "free" },
  { name: "str-literal", what: "string argument, a literal", check: "ceiling" },
  { name: "str-proven", what: "string argument, a proven NUL-free local", check: "ceiling" },
  { name: "str-16", what: "string argument, 16 bytes unproven", check: "ceiling" },
  { name: "str-1024", what: "string argument, 1,024 bytes unproven", check: "ceiling" },
  { name: "str-16-each", what: "another 16-byte string each call", check: "ceiling" },
  { name: "str-1024-each", what: "another 1,024-byte string each call", check: "ceiling" },
  { name: "result", what: "string result (16 bytes)", check: "ceiling" },
  { name: "result-or-null", what: "string | null result (16 bytes)", check: "ceiling" },
  { name: "buffer", what: "buffer pair (readonly u8[], u64)", check: "ceiling" },
]

/**
 * The instructions a call of each `ceiling` shape may cost over its C twin,
 * the figures docs/BENCHMARKS.md → "FFI crossings" records for this commit's
 * compiler, rounded up to the next whole instruction. A change that makes a
 * string crossing dearer fails `--check` until it records why.
 */
const CEILINGS = {
  "str-literal": 0,
  "str-proven": 0,
  "str-16": 0,
  "str-1024": 0,
  "str-16-each": 12,
  "str-1024-each": 205,
  result: 27,
  "result-or-null": 40,
  buffer: 0,
}

/**
 * How far past its figure a row may read before `--check` fails it: a count's
 * per-call figure carries a tenth or so of the run's start-up that the
 * subtraction does not cancel, never a whole instruction.
 */
const SLACK = 0.5

/** The two runs of a count: the longer less the shorter, over their difference. */
const SHORT = 100
const LONG = 1100

const fail = (msg) => {
  console.error(`bench/ffi-crossing/run.mjs: ${msg}`)
  process.exit(2)
}

let check = false
let rounds = 1
let baseCompiler = null
const only = []
const argv = nishc.rest
for (let i = 2; i < argv.length; i++) {
  const a = argv[i]
  if (a === "--check") {
    check = true
  } else if (a === "--base") {
    baseCompiler = path.resolve(argv[++i] ?? "")
  } else if (a === "--rounds") {
    rounds = Number(argv[++i])
    if (!Number.isInteger(rounds) || rounds < 1) {
      fail("--rounds takes a whole number of at least 1")
    }
  } else if (a === "--shape") {
    only.push(argv[++i] ?? "")
  } else {
    fail(`unknown option ${a}`)
  }
}
for (const name of only) {
  if (!SHAPES.some((s) => s.name === name)) {
    fail(`--shape ${name}: no such shape (${SHAPES.map((s) => s.name).join(", ")})`)
  }
}
if (baseCompiler !== null && !fs.existsSync(baseCompiler)) {
  fail(`--base ${baseCompiler}: no such file`)
}
const shapes = only.length === 0 ? SHAPES : SHAPES.filter((s) => only.includes(s.name))

/** Runs `cmd` to completion in the checkout and stops the script if it fails. */
const run = (cmd, args) => {
  const r = spawnSync(cmd, args, { cwd: root, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] })
  if (r.error !== undefined || r.status !== 0) {
    fail(`${cmd} ${args.join(" ")}: ${r.error?.message ?? `exit ${r.status}`}\n${r.stdout}${r.stderr}`)
  }
  return r.stdout
}

const CC = process.env.CC ?? "clang"
const out = path.join(root, "build", "bench", "ffi-crossing")
fs.mkdirSync(out, { recursive: true })
const hardening = hardeningFlags(CC)
const lib = path.join(out, "lib.o")
run(CC, [...hardening, "-O3", "-fno-lto", "-c", path.join(here, "lib.c"), "-o", lib])
const twin = path.join(out, "twin")
run(CC, [...hardening, "-O3", path.join(here, "twin.c"), lib, "-o", twin])

/** main.ts built by `cmd prefix` into `dir`, linked with the library's object. */
const buildNish = (cmd, prefix, dir) => {
  fs.mkdirSync(dir, { recursive: true })
  const ir = path.join(dir, "main.ll")
  const exe = path.join(dir, "main")
  run(cmd, compileArgv({ cmd, prefix }, ["bench/ffi-crossing/main.ts", "--allow-panics", "-o", ir]))
  run("bash", ["scripts/build.sh", ir, "runtime/runtime.c", lib, "-o", exe, "--profile", "speed"])
  return exe
}

/** The columns, each `{ id, bin }`: the C twin, the build, and the base build when asked for. */
const columns = [
  { id: "c", bin: twin },
  { id: "nish", bin: buildNish(nishc.cmd, nishc.prefix, path.join(out, "nish")) },
]
if (baseCompiler !== null) {
  columns.push({ id: "base", bin: buildNish(baseCompiler, [], path.join(out, "base")) })
}

/**
 * glibc's choice of `memchr`, `strlen` and `memcpy`, pinned to the SSE2
 * baseline as bench/run.mjs pins it for its counts, so a count does not
 * depend on the host's AVX2 or ERMS.
 */
const PINNED_LIBC = [
  "glibc.cpu.hwcaps=-AVX_Fast_Unaligned_Load,-AVX2,-AVX512F,-AVX512VL,-ERMS,-FSRM,-SSSE3",
  "glibc.cpu.x86_non_temporal_threshold=0x0fffffffffffffff",
  "glibc.cpu.x86_rep_movsb_threshold=0x0fffffffffffffff",
  "glibc.cpu.x86_rep_stosb_threshold=0x0fffffffffffffff",
].join(":")

/** The `nish:simd` dispatch every count runs under, as bench/run.mjs pins it. */
const PINNED_SIMD = "base"

/** The instruction counter, named once (knip reads a literal in a spawn as an unlisted binary). */
const VALGRIND = "valgrind"

/**
 * `tool` as an absolute path from this process's PATH, or null: a count's
 * environment is the pinned variables alone, PATH dropped, so the child is
 * named by its path, as bench/run.mjs names it.
 */
const which = (tool) => {
  for (const dir of (process.env.PATH ?? "").split(path.delimiter)) {
    const p = path.join(dir, tool)
    try {
      fs.accessSync(p, fs.constants.X_OK)
      return p
    } catch {
      // Not there, or not executable: try the next directory.
    }
  }
  return null
}

const valgrind = which(VALGRIND)
if (valgrind === null || spawnSync(valgrind, ["--version"], { timeout: 30_000 }).status !== 0) {
  fail("needs valgrind on PATH")
}

/** `{ count, sum }`: the instructions `bin <shape> <calls>` executes, the whole process, and the sum it prints. */
const countRun = (column, shape, calls) => {
  const file = path.join(out, `${column.id}-${shape.name}-${calls}.cachegrind`)
  const r = spawnSync(
    valgrind,
    [
      "--tool=cachegrind",
      "--cache-sim=no",
      `--cachegrind-out-file=${file}`,
      column.bin,
      shape.name,
      String(calls),
    ],
    {
      env: { GLIBC_TUNABLES: PINNED_LIBC, NISH_SIMD: PINNED_SIMD },
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
      timeout: 120_000,
    }
  )
  const sum = /^sum (-?\d+)$/m.exec(r.stdout ?? "")
  if (r.error !== undefined || r.status !== 0 || sum === null) {
    fail(
      `cachegrind ${column.id} ${shape.name} ${calls}: ${r.error?.message ?? `exit ${r.status}`}\n${r.stdout}${r.stderr}`
    )
  }
  const m = /^summary: (\d+)$/m.exec(fs.readFileSync(file, "utf8"))
  fs.rmSync(file)
  if (m === null) {
    fail(`cachegrind ${column.id} ${shape.name}: no summary line`)
  }
  return { count: Number(m[1]), sum: sum[1] }
}

const info = fs.existsSync("/proc/cpuinfo") ? fs.readFileSync("/proc/cpuinfo", "utf8") : ""
const model = /^model name\s*:\s*(.*)$/m.exec(info)?.[1] ?? os.cpus()[0]?.model ?? "unknown"
console.log(`CPU: ${model}`)
console.log(
  `instructions a call: cachegrind --cache-sim=no, NISH_SIMD=${PINNED_SIMD}, glibc pinned;` +
    ` a run of ${LONG} calls less a run of ${SHORT}, over ${LONG - SHORT}` +
    (baseCompiler !== null ? `; base: built by ${path.relative(root, baseCompiler)}` : "")
)
const W = [16, 7, 7, 8, 7, 8]
const row = (cells) => cells.map((x, i) => (i === 0 ? x.padEnd(W[i]) : x.padStart(W[i]))).join(" ")
console.log(row(["shape", "c", "nish", "over c", ...(baseCompiler !== null ? ["base", "over c"] : [])]))

/** The middle of `xs`, or the mean of its middle two. */
const median = (xs) => {
  const s = [...xs].sort((a, b) => a - b)
  const m = Math.floor(s.length / 2)
  return s.length % 2 === 1 ? s[m] : (s[m - 1] + s[m]) / 2
}

const failures = []
let spread = 0
for (const shape of shapes) {
  const per = new Map()
  for (const col of columns) {
    const figures = []
    let sums = null
    for (let r = 0; r < rounds; r++) {
      const short = countRun(col, shape, SHORT)
      const long = countRun(col, shape, LONG)
      const twinSum = col.id === "c" ? null : per.get("c").sums
      if (twinSum !== null && (short.sum !== twinSum[0] || long.sum !== twinSum[1])) {
        fail(
          `${col.id} ${shape.name} printed sums ${short.sum}, ${long.sum}; the C twin printed ${twinSum.join(", ")}`
        )
      }
      sums = [short.sum, long.sum]
      figures.push((long.count - short.count) / (LONG - SHORT))
    }
    spread = Math.max(spread, Math.max(...figures) - Math.min(...figures))
    per.set(col.id, { calls: median(figures), sums })
  }
  const c = per.get("c").calls
  const over = (id) => per.get(id).calls - c
  const cells = [shape.name, c.toFixed(1), per.get("nish").calls.toFixed(1), over("nish").toFixed(1)]
  if (baseCompiler !== null) {
    cells.push(per.get("base").calls.toFixed(1), over("base").toFixed(1))
  }
  console.log(row(cells))
  const limit = shape.check === "free" ? 0 : CEILINGS[shape.name]
  if (over("nish") > limit + SLACK) {
    failures.push(
      `${shape.name} (${shape.what}): ${over("nish").toFixed(1)} instructions a call over C, past the ${limit} recorded`
    )
  }
}
console.log(
  "\nover c is the Nish call less the C call, in instructions; the loop around each call is in both."
)
console.log(`rounds: ${rounds}, median shown; widest spread of any cell across rounds: ${spread.toFixed(1)}`)
if (check) {
  if (failures.length > 0) {
    console.error(failures.join("\n"))
    process.exit(1)
  }
  console.log(`check: ${shapes.length} shapes within their figures`)
}
