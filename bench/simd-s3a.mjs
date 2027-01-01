#!/usr/bin/env node
// WP38 S3a and S3's bar: S3's bar kernels, first measured without a surface
// (docs/wp38-simd.md §2.3, §3.2.1) and now with one. It asks whether a portable
// 128-bit vector kernel beats a fair scalar Nish kernel by the 1.5x S3's bar
// names, on a numeric kernel and on a byte scan: S3a answered with C's vectors,
// and form 5 answers with the same kernel written in nish:simd (§7). After those
// rows it prints S20's: whether a 256-bit vector beats a pair of 128-bit ones.
//
//   npm run build && node bench/simd-s3a.mjs [--runs N] [--only a,b] [--self] [--width] [--compiler <nish>]
//     --runs N    timed rounds per row after one warm-up (default 7, the note's minimum),
//                 rounded up to a multiple of the row's columns so each form leads equally
//     --only a,b  kernels to run: mat-vec, depth, mandelbrot (default: all; mandelbrot has
//                 S20's rows alone)
//     --self      time a byte-identical copy of the Nish checked binary as a last column, and
//                 in S20's rows one of the paired binary at each target
//     --width     S20's rows alone, which need no Nish compiler (nor does --only mandelbrot)
//
// Each kernel is written five ways in bench/simd-s3a/:
//
//   1 C vector     *-vector.c: C's generic vectors (vector_size(16)), which lower
//                  to the LLVM vector IR a nish:simd kernel would; the file is
//                  refused untimed if its IR calls an llvm.x86 or llvm.aarch64
//                  intrinsic or its source names an intrinsic header, and that
//                  refusal is itself tested on an x86-64 and an AArch64 probe
//                  that do, so the check cannot pass by matching nothing
//   2 C scalar     *-scalar.c: the same work one element at a time
//   3 Nish checked *-checked.ts: §3.2.1's fair comparator, checked indexing
//   4 Nish unchecked *-unchecked.ts: the same through uncheckedGet
//   5 Nish simd    *-simd.ts: form 1's kernel in nish:simd, S3's bar being
//                  form 5 over form 3; refused untimed, as form 1 is, if its
//                  IR calls an llvm.x86 or llvm.aarch64 intrinsic
//
// The C forms are built with `clang -O3 -ffp-contract=off` and no -march, so
// they target the default CPU as `nish --link` does and no form contracts a
// multiply and an add into an FMA the others do not; the Nish forms with
// `nish --link --profile speed`. All forms of a row run in rotating rounds and
// must print the same checksum. The depth rows scan two documents (a dense
// one, S0's, and a sparse log), each one row; their setup-only run, which
// builds the document and scans it no times, is timed too, so the row can say
// how much of a process is the scan.
//
// After the table, a ratio of each form against Nish checked on the minimum
// and the median, the copy's ratio as the noise band with --self, and which
// loops clang's loop and SLP vectorizers turned into vector code in each
// scalar form at -O3: a scalar form the optimiser already vectorised is part of
// what a hand-written kernel has to beat.
//
// S20's rows (§7, Q4) time two C files a kernel, the same work in the same
// order, so the vector's width is all they differ in:
//
//   pair  mat-vec-vector.c, depth-pair.c, mandelbrot-pair.c: 128-bit vectors, two or
//         more of them where the wide form has one
//   wide  *-wide.c: vector_size(32)
//
// each built for the default target, where a 256-bit vector is two SSE2
// registers, and for x86-64-v3, where it is one AVX2 register. Both targets run
// in one rotation. The wide form has to gain at the second without losing at the
// first. -ffp-contract=off stays on at both, since x86-64-v3 has an FMA. The
// vectorizers are off, so that ymm arithmetic in a binary comes from the
// kernel's own vectors: a pair with any ymm arithmetic, or a wide form with none at
// x86-64-v3, is refused untimed. x86-64-v3 is left out, and said to be, unless
// /proc/cpuinfo lists its features, so it is measured on Linux alone.
import { execFileSync, spawnSync } from "node:child_process"
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

import { compileArgv, compilerFrom } from "./compiler.mjs"

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
const srcDir = path.join(root, "bench", "simd-s3a")
const outDir = path.join(root, "build", "bench", "simd-s3a")

const fail = (msg) => {
  console.error(`bench/simd-s3a.mjs: ${msg}`)
  process.exit(2)
}

const KERNELS = ["mat-vec", "depth"]
/** The arguments each kernel's rows run with: one row per entry. */
const ROWS = { "mat-vec": [[]], depth: [["s0"], ["log"]], mandelbrot: [[]] }
const FORMS = ["vector", "scalar", "checked", "unchecked", "simd"]
const LABEL = {
  vector: "1 C vector",
  scalar: "2 C scalar",
  checked: "3 Nish checked",
  unchecked: "4 Nish unchecked",
  simd: "5 Nish simd",
}
const CC = process.env.CC || "clang"
const CFLAGS = ["-O3", "-ffp-contract=off"]

/** S20's kernels, and the C file of each of their two forms. */
const WIDTH = {
  "mat-vec": { pair: "mat-vec-vector.c", wide: "mat-vec-wide.c" },
  depth: { pair: "depth-pair.c", wide: "depth-wide.c" },
  mandelbrot: { pair: "mandelbrot-pair.c", wide: "mandelbrot-wide.c" },
}
const WIDTH_FLAGS = [...CFLAGS, "-fno-vectorize", "-fno-slp-vectorize"]
const ALL_KERNELS = Object.keys(WIDTH)

let runs = 7
let only = new Set(ALL_KERNELS)
let self = false
let widthOnly = false
const argv = process.argv
for (let i = 2; i < argv.length; i++) {
  if (argv[i] === "--runs") {
    runs = Number(argv[++i])
  } else if (argv[i] === "--only") {
    only = new Set((argv[++i] ?? "").split(",").filter(Boolean))
  } else if (argv[i] === "--self") {
    self = true
  } else if (argv[i] === "--width") {
    widthOnly = true
  } else if (argv[i] === "--compiler") {
    // compilerFrom reads the path, when a Nish form is to be built.
    if (argv[++i] === undefined) {
      fail("--compiler needs a path")
    }
  } else {
    fail(`unknown option ${argv[i]}`)
  }
}
if (!(runs >= 1)) {
  fail("--runs needs a positive count")
}
if (only.size === 0) {
  fail(`--only needs at least one kernel (kernels: ${ALL_KERNELS.join(", ")})`)
}
for (const name of only) {
  if (!ALL_KERNELS.includes(name)) {
    fail(`unknown kernel ${name} (kernels: ${ALL_KERNELS.join(", ")})`)
  }
}
const formKernels = widthOnly ? [] : KERNELS.filter((k) => only.has(k))
const widthKernels = ALL_KERNELS.filter((k) => only.has(k))
const nishc = formKernels.length > 0 ? compilerFrom(argv) : null

const cpuinfo = (() => {
  try {
    return fs.readFileSync("/proc/cpuinfo", "utf8")
  } catch {
    return ""
  }
})()
const V3_FLAGS = ["avx2", "bmi1", "bmi2", "f16c", "fma", "abm", "movbe"]
const cpuFlags = (cpuinfo.match(/^flags\s*:\s*(.+)$/m)?.[1] ?? "").split(/\s+/)
const hasV3 = process.arch === "x64" && V3_FLAGS.every((flag) => cpuFlags.includes(flag))
/** The targets S20's rows are built for, and clang's flags for each. */
const LEVELS = hasV3 ? { default: [], "x86-64-v3": ["-march=x86-64-v3"] } : { default: [] }

/** Read before anything is timed, so a commit made during a long run is not the one reported. */
const commit = (() => {
  try {
    return execFileSync("git", ["rev-parse", "--short", "HEAD"], { cwd: root, encoding: "utf8" }).trim()
  } catch {
    return "unknown"
  }
})()

fs.mkdirSync(outDir, { recursive: true })
const rel = (p) => path.relative(root, p)

const run = (cmd, args, what) => {
  const r = spawnSync(cmd, args, { cwd: root, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] })
  if (r.status !== 0) {
    fail(`${what}: ${cmd} ${args.join(" ")} failed (exit ${r.status})\n${r.stdout}${r.stderr}`)
  }
  return r
}

// ---- Portability -----------------------------------------------------------------------------

/** The target intrinsics a portable kernel may not reach, by the name LLVM gives their calls. */
const TARGET_INTRINSIC = /@llvm\.(x86|aarch64)\./
/** The ways C source reaches them by name, which a host-target IR check would miss on the other target's branch of an #ifdef. */
const TARGET_SOURCE =
  /#\s*include\s*[<"](\w*intrin|arm_neon|arm_sve|wasm_simd128|altivec)\.h[>"]|__builtin_(ia32|neon|aarch64)_|__attribute__\s*\(\(\s*target\s*\(/

/** `file`'s LLVM IR at -O2, for `target` (the host's when omitted): the code clang generates, before the backend. */
const irOf = (file, target = []) =>
  run(CC, [...target, "-O2", "-S", "-emit-llvm", rel(file), "-o", "-"], `IR of ${rel(file)}`).stdout

/**
 * Probes that do call a target intrinsic, one for each architecture, compiled
 * for that architecture freestanding so either host tests both: the check has
 * to catch each, or a clean answer on a vector file means nothing. They use
 * intrinsics clang keeps as calls: clang 18 already lowers _mm_movemask_epi8
 * and vaddvq_u8 to generic IR, which is why those are not the probes.
 */
const PROBES = [
  [
    "x86_64-linux-gnu",
    "#include <emmintrin.h>\n__m128i probe(__m128i x, __m128i y) { return _mm_sad_epu8(x, y); }\n",
  ],
  [
    "aarch64-linux-gnu",
    "#include <arm_neon.h>\nuint8x16_t probe(uint8x16_t t, uint8x16_t i) { return vqtbl1q_u8(t, i); }\n",
  ],
]
for (const [target, source] of PROBES) {
  const probe = path.join(outDir, `probe-${target.split("-")[0]}.c`)
  fs.writeFileSync(probe, source)
  if (!TARGET_INTRINSIC.test(irOf(probe, [`--target=${target}`, "-ffreestanding"]))) {
    fail(`the portability check missed the target intrinsic in ${rel(probe)}`)
  }
  if (!TARGET_SOURCE.test(source)) {
    fail(`the portability check missed the intrinsic header in ${rel(probe)}`)
  }
}

/** `file` and every header of ours it includes, directly or not: a kernel may live in one. */
const sourcesOf = (file) => {
  const files = new Set([file])
  for (const f of files) {
    for (const [, header] of fs.readFileSync(f, "utf8").matchAll(/^\s*#\s*include\s*"([^"]+)"/gm)) {
      files.add(path.join(path.dirname(f), header))
    }
  }
  return [...files]
}
/** Refuse the run if a C vector form names a target intrinsic, or its IR for `target` calls one. */
const requirePortable = (file, target = []) => {
  for (const source of sourcesOf(file)) {
    const named = fs.readFileSync(source, "utf8").match(TARGET_SOURCE)
    if (named !== null) {
      fail(`${rel(source)} is not portable, refusing to time it: it names ${named[0]}`)
    }
  }
  const hit = irOf(file, target)
    .split("\n")
    .find((line) => TARGET_INTRINSIC.test(line))
  if (hit !== undefined) {
    fail(`${rel(file)} is not portable, refusing to time it: its IR has\n  ${hit.trim()}`)
  }
}
const vectorForms = new Set([
  ...formKernels.map((kernel) => `${kernel}-vector.c`),
  ...widthKernels.flatMap((kernel) => Object.values(WIDTH[kernel])),
])
for (const file of vectorForms) {
  for (const target of Object.values(LEVELS)) {
    requirePortable(path.join(srcDir, file), target)
  }
}
for (const kernel of formKernels) {
  const ll = path.join(outDir, `${kernel}-simd.ll`)
  run(
    nishc.cmd,
    compileArgv(nishc, [rel(path.join(srcDir, `${kernel}-simd.ts`)), "-o", rel(ll)]),
    `${kernel} simd IR`
  )
  const hit = fs
    .readFileSync(ll, "utf8")
    .split("\n")
    .find((line) => TARGET_INTRINSIC.test(line))
  if (hit !== undefined) {
    fail(`${rel(ll)} is not portable, refusing to time it: its IR has\n  ${hit.trim()}`)
  }
}
console.log(
  `portability: no target intrinsic in any vector form's source or IR, ${formKernels.length > 0 ? "C or nish:simd" : "C alone"} (the x86-64 and AArch64 probes are caught)`
)

// ---- Builds ----------------------------------------------------------------------------------

/** Each form of `kernel` built: { form: exe }. */
const build = (kernel) => {
  const exes = {}
  for (const form of FORMS) {
    const exe = path.join(outDir, `${kernel}-${form}`)
    if (form === "vector" || form === "scalar") {
      run(CC, [...CFLAGS, rel(path.join(srcDir, `${kernel}-${form}.c`)), "-o", rel(exe)], `${kernel} ${form}`)
    } else {
      const src = path.join(srcDir, `${kernel}-${form}.ts`)
      run(
        nishc.cmd,
        compileArgv(nishc, [rel(src), "--link", rel(exe), "--profile", "speed"]),
        `${kernel} ${form}`
      )
    }
    exes[form] = exe
  }
  return exes
}

/**
 * The loops clang's loop and SLP vectorizers turned into vector code in a
 * scalar form at -O3, as `file:line: text` with the source line beside it.
 * A Nish form is compiled to IR with -g so the remarks carry its lines.
 */
const vectorised = (kernel, form) => {
  let input
  let flags = ["-O3", "-g", "-c", "-Rpass=loop-vectorize|slp-vectorizer", "-o", "/dev/null"]
  if (form === "scalar") {
    input = path.join(srcDir, `${kernel}-scalar.c`)
    flags = [...flags, "-ffp-contract=off"]
  } else {
    input = path.join(outDir, `${kernel}-${form}.ll`)
    const src = path.join(srcDir, `${kernel}-${form}.ts`)
    run(nishc.cmd, compileArgv(nishc, [rel(src), "-g", "-o", rel(input)]), `${kernel} ${form} -g`)
  }
  const r = run(CC, [...flags, rel(input)], `vectorizer remarks for ${kernel} ${form}`)
  const remarks = []
  for (const m of r.stderr.matchAll(
    /([\w./-]+):(\d+):\d+: (?:remark: )?(vectorized loop[^[]*|SLP vectorized[^[]*)/g
  )) {
    const lines = fs.readFileSync(path.join(root, m[1]), "utf8").split("\n")
    remarks.push(`${path.basename(m[1])}:${m[2]}: ${m[3].trim()}: ${lines[Number(m[2]) - 1].trim()}`)
  }
  return remarks
}

// ---- Timing ----------------------------------------------------------------------------------

const median = (xs) => {
  const s = [...xs].sort((a, b) => a - b)
  const mid = s.length >> 1
  return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2
}

/** One process, timed from spawn to exit; its stdout is the answer. */
const timeProcess = (cmd, args) => () => {
  const t0 = process.hrtime.bigint()
  const r = spawnSync(cmd, args, { cwd: root, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] })
  const ms = Number(process.hrtime.bigint() - t0) / 1e6
  if (r.status !== 0) {
    fail(`${cmd} ${args.join(" ")} exited with ${r.status}\n${r.stdout}${r.stderr}`)
  }
  return { ms, answer: r.stdout.trim() }
}

/** `--runs`, rounded up so that each of `columns` builds goes first equally often. */
const roundsOf = (columns) => Math.ceil(runs / columns) * columns

/**
 * Builds timed against each other in rotating rounds, as bench/simd-s0.mjs
 * does, so a slow stretch of a shared machine falls on every column rather
 * than on whichever ran last. One warm-up of each, then `runs` rounds (rounded
 * up to a multiple of the count), each running all of them and rotating which
 * goes first. All must print the same answer: [{ min, median, answer }, ...].
 */
const timeAlternating = (what, builds) => {
  const n = builds.length
  const times = builds.map(() => [])
  let answer = null
  const rounds = roundsOf(n)
  for (let i = 0; i <= rounds; i++) {
    const order = builds.map((_, j) => (i + 1 + j) % n)
    for (const k of order) {
      const r = builds[k]()
      if (answer !== null && r.answer !== answer) {
        fail(
          `${what}: round ${i}, column ${k + 1} printed ${JSON.stringify(r.answer)}, not ${JSON.stringify(answer)}`
        )
      }
      answer = r.answer
      if (i > 0) {
        times[k].push(r.ms)
      }
    }
  }
  return times.map((t) => ({ min: Math.min(...t), median: median(t), answer }))
}

const fmt = (ms) => `${ms.toFixed(1).padStart(8)} ms`
/** How many times faster `to` is than `from`, on the minimum and the median. */
const ratio = (from, to) =>
  `${(from.min / to.min).toFixed(2)}x min, ${(from.median / to.median).toFixed(2)}x median`

const summary = []
for (const kernel of formKernels) {
  const exes = build(kernel)
  const columns = [...FORMS]
  const copies = { ...exes }
  if (self) {
    copies.copy = path.join(outDir, `${kernel}-checked-copy`)
    fs.copyFileSync(exes.checked, copies.copy)
    columns.push("copy")
  }
  for (const args of ROWS[kernel]) {
    const name = [kernel, ...args].join(" ")
    const r = timeAlternating(
      name,
      columns.map((c) => timeProcess(copies[c], args))
    )
    console.log(`\n${name}: checksum ${r[0].answer}, ${r.length} columns`)
    const byForm = Object.fromEntries(columns.map((c, i) => [c, r[i]]))
    for (const c of columns) {
      const label = c === "copy" ? "3 Nish checked (copy)" : LABEL[c]
      console.log(`  ${label.padEnd(22)} min ${fmt(byForm[c].min)}  median ${fmt(byForm[c].median)}`)
    }
    if (kernel === "depth") {
      const setup = (c) => {
        const t = timeAlternating(`${name} setup`, [timeProcess(exes[c], [...args, "setup"])])
        return t[0].min
      }
      console.log(
        `  setup only (document built, no scans): C vector ${fmt(setup("vector"))}, Nish checked ${fmt(setup("checked"))}`
      )
    }
    const lines = [
      `${name}: Nish simd over Nish checked (the bar) ${ratio(byForm.checked, byForm.simd)}`,
      `${name}: C vector over Nish simd ${ratio(byForm.simd, byForm.vector)}`,
      `${name}: C vector over Nish checked ${ratio(byForm.checked, byForm.vector)}`,
      `${name}: C vector over Nish unchecked ${ratio(byForm.unchecked, byForm.vector)}`,
      `${name}: C vector over C scalar ${ratio(byForm.scalar, byForm.vector)}`,
    ]
    if (self) {
      lines.push(`${name}: Nish checked over its copy (the noise band) ${ratio(byForm.copy, byForm.checked)}`)
    }
    summary.push(...lines)
  }
  for (const form of ["scalar", "checked", "unchecked"]) {
    const remarks = vectorised(kernel, form)
    summary.push(`${kernel} ${LABEL[form]} at -O3:${remarks.length === 0 ? " no loop vectorised" : ""}`)
    summary.push(...remarks.map((r) => `  ${r}`))
  }
}

// ---- Summary ---------------------------------------------------------------------------------

const cpu = cpuinfo.match(/^model name\s*:\s*(.+)$/m)?.[1].trim() ?? "unknown"
const clang = run(CC, ["--version"], "clang --version").stdout.split("\n")[0]
/** What a section's figures rest on: its rounds, the commit, the CPU and the compiler. */
const conditions = (columns) =>
  `${roundsOf(columns)} rotating rounds of ${columns} after one warm-up, at ${commit}, on ${cpu} (${process.arch}), ${clang}`
if (formKernels.length > 0) {
  console.log(`\n${conditions(FORMS.length + (self ? 1 : 0))}`)
  for (const line of summary) {
    console.log(line)
  }
}

// ---- S20: a 256-bit vector against a pair of 128-bit ones ------------------------------------

/**
 * The instructions in `file`'s assembly for `target` that compute in a ymm
 * register. Moves and broadcasts do not count: the backend joins mat-vec's
 * constant fill of `v` into ymm stores, in the pair's setup and not its kernel.
 */
const ymmCount = (file, target) =>
  run(CC, [...WIDTH_FLAGS, ...target, "-S", rel(file), "-o", "-"], `assembly of ${rel(file)}`)
    .stdout.split("\n")
    .filter((line) => /^\s*(?!v?mov|vp?broadcast)\w+\s[^#]*%ymm\d/.test(line)).length

/** One column per form and target of `kernel`, each built and its register width checked. */
const buildWidths = (kernel) => {
  const columns = []
  for (const [level, target] of Object.entries(LEVELS)) {
    for (const form of ["pair", "wide"]) {
      const file = path.join(srcDir, WIDTH[kernel][form])
      const exe = path.join(outDir, `${kernel}-${form}-${level}`)
      run(CC, [...WIDTH_FLAGS, ...target, rel(file), "-o", rel(exe)], `${kernel} ${form} ${level}`)
      const ymm = ymmCount(file, target)
      const expected = form === "wide" && level !== "default"
      if (ymm > 0 !== expected) {
        fail(
          `${rel(file)} at ${level} computes in ymm registers in ${ymm} instructions, so its row would not compare widths`
        )
      }
      columns.push({ level, form, exe, ymm })
      if (self && form === "pair") {
        const copy = `${exe}-copy`
        fs.copyFileSync(exe, copy)
        columns.push({ level, form: "copy", exe: copy, ymm })
      }
    }
  }
  return columns
}

const WIDTH_LABEL = { pair: "128-bit pair", copy: "128-bit pair (copy)", wide: "256-bit" }
console.log("\nS20: one 256-bit vector against a pair of 128-bit ones")
const widthSummary = []
let widthColumns = 0
for (const kernel of widthKernels) {
  const columns = buildWidths(kernel)
  widthColumns = columns.length
  for (const args of ROWS[kernel]) {
    const name = [kernel, ...args].join(" ")
    const r = timeAlternating(
      name,
      columns.map((c) => timeProcess(c.exe, args))
    )
    console.log(`\n${name}: checksum ${r[0].answer}, ${r.length} columns`)
    columns.forEach((c, i) => {
      console.log(
        `  ${c.level.padEnd(10)} ${WIDTH_LABEL[c.form].padEnd(20)} min ${fmt(r[i].min)}  median ${fmt(r[i].median)}  ${c.ymm} ymm ops`
      )
    })
    for (const level of Object.keys(LEVELS)) {
      const at = (form) => r[columns.findIndex((c) => c.level === level && c.form === form)]
      widthSummary.push(`${name} at ${level}: 256-bit over the pair ${ratio(at("pair"), at("wide"))}`)
      if (self) {
        widthSummary.push(
          `${name} at ${level}: the pair over its copy (the noise band) ${ratio(at("copy"), at("pair"))}`
        )
      }
    }
  }
}
console.log(`\n${conditions(widthColumns)}`)
for (const line of widthSummary) {
  console.log(line)
}
if (!hasV3) {
  console.log("x86-64-v3: not measured, /proc/cpuinfo does not list its features on this machine")
}
