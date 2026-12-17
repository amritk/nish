#!/usr/bin/env node
// WP38 S17: the loop recipe, measured (docs/wp38-simd.md §7, "S17"). Times
// each row of bench/reduce-recipe.ts, one job written two or three ways,
// against itself, and reads which forms' optimised IR holds a vector body,
// so the guide recommends a form only where both the speed and the vector
// code are there.
//
//   npm run build && node bench/reduce-recipe.mjs [--runs N] [--only a,b] [--compiler <nish>]
//     --runs N    timed rounds per row after one warm-up (default 7), rounded
//                 up to a multiple of the row's columns so each column leads
//                 equally
//     --only a,b  rows to run: sum-f64, sum-f32, add, reverse, stencil (default: all)
//
// One binary holds every form (`reduce-recipe <row> <form>`), built with
// `nish --link --profile speed`, so the forms of a row differ only in their
// kernel. Each row also times a byte-identical copy of that binary running the
// row's first form: the copy's ratio is the row's noise band. All columns of a
// row run in rotating rounds and must print the same checksum.
//
// After the table: each form's ratio over the row's first form on the minimum
// and the median, then, per kernel, the vector types in its body and the panic
// calls left in it after `clang -O2` with the host's triple, which is what
// `--link` optimises with, each kernel kept out of line. The nish:simd forms are refused untimed if their IR
// calls an llvm.x86 or llvm.aarch64 intrinsic, as bench/simd-s3a.mjs refuses
// its own.
import { execFileSync, spawnSync } from "node:child_process"
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

import { compileArgv, compilerFrom } from "./compiler.mjs"

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
const src = path.join(root, "bench", "reduce-recipe.ts")
const outDir = path.join(root, "build", "bench", "reduce-recipe")
const nishc = compilerFrom(process.argv)

const fail = (msg) => {
  console.error(`bench/reduce-recipe.mjs: ${msg}`)
  process.exit(2)
}

/** Each row's forms, first the one the others are measured against, with the kernel each form calls. */
const ROWS = [
  { row: "sum-f64", forms: { one: "sumOne", four: "sumFour", f64x2: "sumF64x2" } },
  { row: "sum-f32", forms: { one: "sumOneF32", four: "sumFourF32", f32x4: "sumF32x4" } },
  { row: "add", forms: { checked: "addChecked", guard: "addGuard", chunk: "addChunk" } },
  { row: "reverse", forms: { checked: "reverseChecked", guard: "reverseGuard" } },
  { row: "stencil", forms: { plus: "stencilPlus", minus: "stencilMinus" } },
]
const NAMES = ROWS.map((r) => r.row)
const CC = process.env.CC || "clang"

let runs = 7
let only = new Set(NAMES)
const argv = nishc.rest
for (let i = 2; i < argv.length; i++) {
  if (argv[i] === "--runs") {
    runs = Number(argv[++i])
  } else if (argv[i] === "--only") {
    only = new Set((argv[++i] ?? "").split(",").filter(Boolean))
  } else {
    fail(`unknown option ${argv[i]}`)
  }
}
if (!(runs >= 1)) {
  fail("--runs needs a positive count")
}
if (only.size === 0) {
  fail(`--only needs at least one row (rows: ${NAMES.join(", ")})`)
}
for (const name of only) {
  if (!NAMES.includes(name)) {
    fail(`unknown row ${name} (rows: ${NAMES.join(", ")})`)
  }
}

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

// ---- Builds and IR ---------------------------------------------------------------------------

const exe = path.join(outDir, "reduce-recipe")
const ll = path.join(outDir, "reduce-recipe.ll")
run(nishc.cmd, compileArgv(nishc, [rel(src), "--link", rel(exe), "--profile", "speed"]), "the build")
run(nishc.cmd, compileArgv(nishc, [rel(src), "-o", rel(ll)]), "the IR")

/** The target intrinsics a portable kernel may not reach, by the name LLVM gives their calls. */
const TARGET_INTRINSIC = /@llvm\.(x86|aarch64)\./
const hit = fs
  .readFileSync(ll, "utf8")
  .split("\n")
  .find((line) => TARGET_INTRINSIC.test(line))
if (hit !== undefined) {
  fail(`${rel(ll)} is not portable, refusing to time it: its IR has\n  ${hit.trim()}`)
}

/**
 * The kernels' IR after clang -O2 at the host's triple, each kept out of line
 * (`noinline`): the binary inlines them into the driver, where their bodies
 * could not be told apart, and a kernel a real caller calls from elsewhere is
 * optimised on its own.
 */
const KERNELS = ROWS.flatMap((r) => Object.values(r.forms))
const outOfLine = path.join(outDir, "reduce-recipe.noinline.ll")
let kept = 0
fs.writeFileSync(
  outOfLine,
  fs
    .readFileSync(ll, "utf8")
    .replace(/^(define internal [^\n]*@(\w+)\([^\n]*\)) (#\d+ \{)$/gm, (line, head, fn, tail) => {
      if (!KERNELS.includes(fn)) {
        return line
      }
      kept++
      return `${head} noinline ${tail}`
    })
)
if (kept !== KERNELS.length) {
  fail(`marked ${kept} of the ${KERNELS.length} kernels noinline in ${rel(ll)}`)
}
const optimised = run(
  CC,
  ["-O2", "-S", "-emit-llvm", rel(outOfLine), "-o", "-"],
  "clang -O2 of the IR"
).stdout

/** `fn`'s body after clang -O2: its vector types, counted, and its panic calls. */
const vectorBody = (fn) => {
  const body = optimised.match(new RegExp(`\\ndefine[^\\n]*@${fn}\\([\\s\\S]*?\\n}`))?.[0]
  if (body === undefined) {
    fail(`no function ${fn} in the optimised IR`)
  }
  const types = new Map()
  for (const m of body.matchAll(/<(?:vscale x )?\d+ x (?:double|float|i\d+)>/g)) {
    types.set(m[0], (types.get(m[0]) ?? 0) + 1)
  }
  const panics = (body.match(/call[^\n]*panic/g) ?? []).length
  const shown = [...types].map(([t, n]) => `${t} x${n}`).join(", ")
  return {
    vector: types.size > 0,
    text: `${types.size > 0 ? shown : "no vector type"}; panic calls: ${panics}`,
  }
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

/**
 * Columns timed against each other in rotating rounds, so a slow stretch of a
 * shared machine falls on every column rather than on whichever ran last. One
 * warm-up of each, then `runs` rounds (rounded up to a multiple of the count),
 * each running all of them and rotating which goes first. All must print the
 * same answer: [{ min, median, answer }, ...].
 */
const timeAlternating = (what, columns) => {
  const n = columns.length
  const times = columns.map(() => [])
  let answer = null
  const rounds = Math.ceil(runs / n) * n
  for (let i = 0; i <= rounds; i++) {
    for (let j = 0; j < n; j++) {
      const k = (i + j) % n
      const r = columns[k]()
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
  return { rounds, results: times.map((t) => ({ min: Math.min(...t), median: median(t), answer })) }
}

const fmt = (ms) => `${ms.toFixed(1).padStart(8)} ms`
/** How many times faster `to` is than `from`, on the minimum and the median. */
const ratio = (from, to) =>
  `${(from.min / to.min).toFixed(2)}x min, ${(from.median / to.median).toFixed(2)}x median`

const copy = path.join(outDir, "reduce-recipe-copy")
fs.copyFileSync(exe, copy)

const summary = []
const roundsRun = new Set()
for (const { row, forms } of ROWS.filter((r) => only.has(r.row))) {
  const names = Object.keys(forms)
  const base = names[0]
  const columns = [...names.map((form) => timeProcess(exe, [row, form])), timeProcess(copy, [row, base])]
  const { rounds, results } = timeAlternating(row, columns)
  roundsRun.add(`${rounds} of ${columns.length}`)
  console.log(`\n${row}: checksum ${results[0].answer}, ${rounds} rotating rounds of ${columns.length}`)
  names.forEach((form, i) => {
    console.log(`  ${form.padEnd(16)} min ${fmt(results[i].min)}  median ${fmt(results[i].median)}`)
  })
  const c = results[names.length]
  console.log(`  ${`${base} (copy)`.padEnd(16)} min ${fmt(c.min)}  median ${fmt(c.median)}`)
  summary.push(`${row}: ${base} over its copy (the noise band) ${ratio(c, results[0])}`)
  names.slice(1).forEach((form, i) => {
    summary.push(`${row}: ${form} over ${base} ${ratio(results[0], results[i + 1])}`)
  })
  for (const form of names) {
    const v = vectorBody(forms[form])
    summary.push(`${row} ${form} (${forms[form]}) after clang -O2: ${v.text}`)
  }
}

// ---- Summary ---------------------------------------------------------------------------------

const cpu = (() => {
  try {
    const text = fs.readFileSync("/proc/cpuinfo", "utf8")
    const m = text.match(/^model name\s*:\s*(.+)$/m) ?? text.match(/^CPU part\s*:\s*(.+)$/m)
    return m ? m[1].trim() : "unknown"
  } catch {
    return "unknown"
  }
})()
const clang = run(CC, ["--version"], "clang --version").stdout.split("\n")[0]
console.log(
  `\nportability: no target intrinsic in the IR\n${[...roundsRun].join(", ")} rotating rounds after one warm-up, at ${commit}, on ${cpu} (${process.arch}), ${clang}`
)
for (const line of summary) {
  console.log(line)
}
