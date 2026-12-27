// What an SQL function written in Nish costs a row, and what `stepWith` costs
// beside `step` (docs/guide/using-nish/sqlite.md, "SQL functions").
//
//   node bench/sqlite-functions/run.mjs [--compiler <nish>] [--base <tree>] [--rounds <n>] [--check]
//
// main.ts steps one `SELECT` over a recursive CTE, one row a step; its header
// lists the modes. step.ts is its `step` mode in a program that registers no
// function. Each binary runs under cachegrind at 100 and at 1,100 rows; the
// difference over 1,000 is instructions a row, so the open, the prepare and the
// process start cancel out. Each round measures every row once and then `step`
// again; that second one is the A-vs-A side, and the band is the largest gap
// between the two of any round. Each row reports its median over the rounds and
// its spread (max less min).
//
// --base names a checkout from before SQL functions, with its own `build/nish`,
// and adds step.ts built there: its `std/`, its C half, its compiler. --check
// fails when `step-with` costs more over `step` than STEP_WITH_OVER, the figure
// README.md records, by more than CHECK_SLACK.
import { spawnSync } from "node:child_process"
import fs from "node:fs"
import path from "node:path"

import { compileArgv, compilerFrom } from "../compiler.mjs"

const root = path.resolve(import.meta.dirname, "..", "..")
const benchDir = path.join(root, "bench", "sqlite-functions")
const outDir = path.join(root, "build", "bench", "sqlite-functions")
const ROWS = [100, 1100]
const MODES = ["step", "step-with", "builtin", "builtin-with", "nish", "nish-text"]
/** `step-with` less `step`, in instructions a row, README.md's table. */
const STEP_WITH_OVER = 13
/** How far past STEP_WITH_OVER --check lets a run go before it fails. */
const CHECK_SLACK = 2
const TIMEOUT_MS = 300_000
/** Rounds when --rounds is not given; the repository's rule asks for 5 or more. */
const DEFAULT_ROUNDS = 5

const fail = (msg) => {
  console.error(`bench/sqlite-functions/run.mjs: ${msg}`)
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
      fail("--base needs a checkout's path")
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

/** Builds `entry` with `compiler`, from `cwd`, into build/bench/sqlite-functions/<label>/main. */
const build = (compiler, cwd, entry, label) => {
  const dir = path.join(outDir, label)
  fs.mkdirSync(dir, { recursive: true })
  const bin = path.join(dir, "main")
  const args = compileArgv(compiler, [path.join(benchDir, entry), "-o", `${dir}/`, "--link", bin])
  const r = spawnSync(compiler.cmd, args, { cwd, encoding: "utf8", timeout: TIMEOUT_MS })
  if (r.status !== 0) {
    fail(`building ${entry} (${label}) failed\n${r.stdout}${r.stderr}`)
  }
  return bin
}

/** `{ instructions, out }` for one run of `bin ...args rows` under cachegrind. */
const count = (bin, args, rows) => {
  const file = path.join(outDir, `cg.${process.pid}.out`)
  const r = spawnSync(
    valgrind,
    ["--tool=cachegrind", "--cache-sim=no", `--cachegrind-out-file=${file}`, bin, ...args, String(rows)],
    { encoding: "utf8", timeout: TIMEOUT_MS }
  )
  if (r.status !== 0) {
    fail(
      `${path.relative(root, bin)} ${args.join(" ")} ${rows} exited ${r.status ?? r.signal}\n${r.stdout}${r.stderr}`
    )
  }
  const summary = /^summary: (\d+)$/m.exec(fs.readFileSync(file, "utf8"))
  fs.rmSync(file, { force: true })
  if (summary === null) {
    fail(`cachegrind wrote no summary for ${args.join(" ")} ${rows}`)
  }
  return { instructions: Number(summary[1]), out: r.stdout.trim() }
}

const main = build(nishc, root, "main.ts", "nish")
const sides = [
  ...MODES.map((mode) => ({ label: mode, bin: main, args: [mode] })),
  { label: "none registered", bin: build(nishc, root, "step.ts", "none"), args: [] },
]
if (base !== null) {
  const tree = path.resolve(base)
  const compiler = compilerFrom(["", "", "--compiler", path.join(tree, "build", "nish")])
  sides.push({ label: "before", bin: build(compiler, tree, "step.ts", "before"), args: [] })
}
sides.push({ label: "step again", bin: main, args: ["step"] })

/** The median of `xs`. */
const median = (xs) => {
  const sorted = [...xs].sort((a, b) => a - b)
  const mid = Math.floor(sorted.length / 2)
  return sorted.length % 2 === 1 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2
}
/** The spread of `xs`: max less min. */
const spread = (xs) => Math.max(...xs) - Math.min(...xs)

/** Column 0 of the row whose `x` is `x`, as `side`'s query selects it. */
const column = (side, x) => {
  if (side.label === "nish") {
    return 2 * x
  }
  return side.label === "nish-text" ? 1234567890 : x
}
/** What `side` must print over `rows`: main.ts folds column 0 with xor. */
const expected = (side, rows) => {
  let sum = 0
  for (let x = 1; x <= rows; x++) {
    sum ^= column(side, x)
  }
  return `sum ${sum}`
}

const runs = sides.map(() => [])
for (let k = 0; k < rounds; k++) {
  for (const [j, side] of sides.entries()) {
    const [lo, hi] = ROWS.map((rows) => {
      const run = count(side.bin, side.args, rows)
      if (run.out !== expected(side, rows)) {
        fail(`${side.label} over ${rows} rows printed ${run.out}, not ${expected(side, rows)}`)
      }
      return run.instructions
    })
    runs[j].push((hi - lo) / (ROWS[1] - ROWS[0]))
  }
}

const medians = runs.map(median)
const again = runs[runs.length - 1]
const band = Math.max(...runs[0].map((x, k) => Math.abs(x - again[k])))
console.log(
  `instructions a row (cachegrind, ${ROWS[0]} to ${ROWS[1]} rows), ${rounds} interleaved rounds, band ${band.toFixed(2)}`
)
console.log(`${"row".padEnd(18)}${"median".padStart(12)}${"spread".padStart(10)}${"less step".padStart(12)}`)
for (const [j, side] of sides.entries()) {
  const over = medians[j] - medians[0]
  console.log(
    `${side.label.padEnd(18)}${medians[j].toFixed(2).padStart(12)}${spread(runs[j]).toFixed(2).padStart(10)}${over.toFixed(2).padStart(12)}`
  )
}

if (check) {
  const over = medians[1] - medians[0]
  const limit = STEP_WITH_OVER + CHECK_SLACK
  if (over > limit) {
    console.error(
      `bench/sqlite-functions: stepWith costs ${over.toFixed(2)} instructions over step; recorded ${STEP_WITH_OVER}, limit ${limit}`
    )
    process.exit(1)
  }
  console.log(`check: stepWith ${over.toFixed(2)} over step, within ${limit}`)
}
