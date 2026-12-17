// What a C library pays to call a Nish function it was handed as a callback,
// against a C callback doing the same work (docs/wp66-c-headers.md, S6).
//
//   node bench/c-callback/run.mjs [--compiler <nish>] [--base <nish>] [--rounds <n>] [--check]
//
// main.ts runs one `SELECT` over a recursive CTE through `sqlite3_exec`,
// passing a top-level Nish function as the row callback; its `c-*` modes run
// the same query through twin.c, whose static C callbacks do the same work.
// Every callback ends in the same noinline sink in sink.c, so both sides do
// identical work past the read. Three rows: `scalar` reads only the column
// count, `struct` reads the `char **` values through `readStruct`, `cstring`
// also reads a `char *` through `readCString` (twin.c uses `strlen`).
//
// Each binary runs under cachegrind at 100 and at 1,100 rows; the difference
// over 1,000 is instructions per callback, so the open, the prepare and the
// process start cancel out. Each round measures every side once, in the
// order C, Nish (and base), then C again; the second C is the A-vs-A side,
// and the band is the largest gap between the two C runs of any round.
// Each side reports its median over the rounds and its spread (max less
// min). Both sides must print the same rows and checksum.
//
// --base builds main.ts with a second compiler and adds its column. --check
// fails when the scalar row's Nish less C exceeds RECORDED_SCALAR_OVER, the
// figure bench/c-callback/README.md records, by more than CHECK_SLACK.
import { spawnSync } from "node:child_process"
import fs from "node:fs"
import path from "node:path"

import { compileArgv, compilerFrom } from "../compiler.mjs"

const root = path.resolve(import.meta.dirname, "..", "..")
const entry = path.join(root, "bench", "c-callback", "main.ts")
const outDir = path.join(root, "build", "bench", "c-callback")
const ROWS = [100, 1100]
const KINDS = ["scalar", "struct", "cstring"]
/** The scalar row's Nish less C, in instructions per callback, README.md's table. */
const RECORDED_SCALAR_OVER = 2
/** How far past RECORDED_SCALAR_OVER --check lets a run go before it fails. */
const CHECK_SLACK = 1
const TIMEOUT_MS = 300_000
/** Rounds when --rounds is not given; the repository's rule asks for 5 or more. */
const DEFAULT_ROUNDS = 5

const fail = (msg) => {
  console.error(`bench/c-callback/run.mjs: ${msg}`)
  process.exit(2)
}

const nishc = compilerFrom(process.argv)
let base = null
let check = false
let rounds = DEFAULT_ROUNDS
const argv = nishc.rest
for (let i = 2; i < argv.length; i++) {
  if (argv[i] === "--base") {
    base = argv[++i]
    if (base === undefined) {
      fail("--base needs a compiler path")
    }
  } else if (argv[i] === "--rounds") {
    rounds = Number(argv[++i])
    if (!Number.isInteger(rounds) || rounds < 1) {
      fail("--rounds needs a positive whole number")
    }
  } else if (argv[i] === "--check") {
    check = true
  } else {
    fail(`unknown option ${argv[i]}`)
  }
}

/** valgrind on PATH, or null. */
const valgrind =
  (process.env.PATH ?? "")
    .split(path.delimiter)
    .map((dir) => path.join(dir, "valgrind"))
    .find((p) => path.isAbsolute(p) && fs.existsSync(p)) ?? null
if (valgrind === null) {
  fail("needs valgrind (cachegrind) on PATH")
}

/** Builds main.ts with `compiler` into build/bench/c-callback/<label>/main. */
const build = (compiler, label) => {
  const dir = path.join(outDir, label)
  fs.mkdirSync(dir, { recursive: true })
  const bin = path.join(dir, "main")
  const r = spawnSync(compiler.cmd, compileArgv(compiler, [entry, "-o", `${dir}/`, "--link", bin]), {
    cwd: root,
    encoding: "utf8",
    timeout: TIMEOUT_MS,
  })
  if (r.status !== 0) {
    fail(`building main.ts (${label}) failed\n${r.stdout}${r.stderr}`)
  }
  return bin
}

/** `{ instructions, out }` for one run of `bin mode rows` under cachegrind. */
const count = (bin, mode, rows) => {
  const file = path.join(outDir, `cg.${process.pid}.out`)
  const r = spawnSync(
    valgrind,
    ["--tool=cachegrind", "--cache-sim=no", `--cachegrind-out-file=${file}`, bin, mode, String(rows)],
    { encoding: "utf8", timeout: TIMEOUT_MS }
  )
  if (r.status !== 0) {
    fail(`${path.relative(root, bin)} ${mode} ${rows} exited ${r.status ?? r.signal}\n${r.stdout}${r.stderr}`)
  }
  const summary = /^summary: (\d+)$/m.exec(fs.readFileSync(file, "utf8"))
  fs.rmSync(file, { force: true })
  if (summary === null) {
    fail(`cachegrind wrote no summary for ${mode} ${rows}`)
  }
  return { instructions: Number(summary[1]), out: r.stdout.trim() }
}

/** Instructions per callback for `mode`, and what each row count printed. */
const perCallback = (bin, mode) => {
  const [lo, hi] = ROWS.map((rows) => count(bin, mode, rows))
  return { per: (hi.instructions - lo.instructions) / (ROWS[1] - ROWS[0]), outs: [lo.out, hi.out] }
}

const sides = [{ label: "nish", bin: build(nishc, "nish") }]
if (base !== null) {
  sides.push({ label: "base", bin: build(compilerFrom(["", "", "--compiler", base]), "base") })
}

/** The median of `xs`. */
const median = (xs) => {
  const sorted = [...xs].sort((a, b) => a - b)
  const mid = Math.floor(sorted.length / 2)
  return sorted.length % 2 === 1 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2
}
/** The spread of `xs`: max less min. */
const spread = (xs) => Math.max(...xs) - Math.min(...xs)

const fmt = (n) => n.toFixed(2).padStart(10)
const labels = ["C", ...sides.map((s) => s.label), "C (A-vs-A)"]
console.log(
  `instructions per callback (cachegrind, ${ROWS[0]} to ${ROWS[1]} rows), ${rounds} interleaved rounds`
)
console.log(
  `${"row".padEnd(8)}${labels.map((l) => `${l} median`.padStart(18)).join("")}${labels.map((l) => `${l} spread`.padStart(18)).join("")}${sides.map((s) => `${s.label}-C`.padStart(10)).join("")}${"band".padStart(8)}`
)
let scalarOver = null
for (const kind of KINDS) {
  // runs[j][k]: side j's figure in round k, sides in `labels` order.
  const runs = labels.map(() => [])
  for (let k = 0; k < rounds; k++) {
    const c = perCallback(sides[0].bin, `c-${kind}`)
    const nish = sides.map((s) => perCallback(s.bin, `nish-${kind}`))
    const again = perCallback(sides[0].bin, `c-${kind}`)
    for (const [i, n] of [...nish, again].entries()) {
      if (n.outs.join("|") !== c.outs.join("|")) {
        fail(`${labels[i + 1]} ${kind} printed ${n.outs.join(", ")}; C printed ${c.outs.join(", ")}`)
      }
    }
    for (const [j, m] of [c, ...nish, again].entries()) {
      runs[j].push(m.per)
    }
  }
  const medians = runs.map(median)
  const band = Math.max(...runs[0].map((x, k) => Math.abs(x - runs[labels.length - 1][k])))
  console.log(
    `${kind.padEnd(8)}${medians.map((m) => fmt(m).padStart(18)).join("")}${runs.map((r) => fmt(spread(r)).padStart(18)).join("")}${sides.map((_, i) => fmt(medians[i + 1] - medians[0])).join("")}${band.toFixed(2).padStart(8)}`
  )
  if (kind === "scalar") {
    scalarOver = medians[1] - medians[0]
  }
}

if (check) {
  const limit = RECORDED_SCALAR_OVER + CHECK_SLACK
  if (scalarOver > limit) {
    console.error(
      `bench/c-callback: the scalar callback costs ${scalarOver.toFixed(2)} instructions over C; recorded ${RECORDED_SCALAR_OVER}, limit ${limit}`
    )
    process.exit(1)
  }
  console.log(`check: scalar ${scalarOver.toFixed(2)} over C, within ${limit}`)
}
