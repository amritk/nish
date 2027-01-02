#!/usr/bin/env node
// The bar WP111's realtime 3D pages are held to: every row's median and noise
// band beside its budget, and which rows are over.
//
//   node bench/realtime/run.mjs [--only <group or row>] [--rounds N] [--gpu]
//                               [--quick] [--rows <folder>]
//
// Each bench/realtime/rows/*.mjs exports `rows`, one or more of the page's, and
// bench/realtime/server/rows.mjs exports the server's. A row with no
// `measure` has no code to run yet, and is listed with the stage that fills it.
// Every round (default 5) times each row twice, as A and A′, with all the rows
// interleaved. README.md says how a row is written and how to read a result.
//
// --gpu runs only the rows that need GPU timestamps, because the timer adds
// work of its own to every frame. --quick is CI's run: one round, in which a row
// may shorten itself, to see that every row still answers. It leaves the `big`
// group out and says so, and --quick --only big runs that. --rows reads another
// folder laid out like this one (tests/run.js reads fixtures/ with it).
//
// A row over its budget does not fail the run: a shared machine's timing is a
// reading, not a gate. It exits 1 when a row is malformed, throws, or runs past
// its deadline, or when its page throws, logs an error, starts a worker that does
// not load or asks for a file that is not there, and 2 when the command line is wrong.
import { spawnSync } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { fileURLToPath, pathToFileURL } from "node:url"
import { parseArgs } from "node:util"
import { createPages, within } from "./page.mjs"
import {
  budgetText,
  deadlineOf,
  readMetric,
  rowProblems,
  SIDES,
  sampleProblem,
  table,
  title,
} from "./reading.mjs"

const here = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(here, "..", "..")

const usage = (message) => {
  console.error(`bench/realtime: ${message}`)
  process.exit(2)
}

const readFlags = () => {
  try {
    const { values, tokens } = parseArgs({
      tokens: true,
      options: {
        only: { type: "string" },
        rounds: { type: "string", default: "5" },
        gpu: { type: "boolean", default: false },
        quick: { type: "boolean", default: false },
        rows: { type: "string", default: here },
      },
    })
    // parseArgs keeps the last of a repeated flag, so `--only a --only b` would
    // leave out a row that was asked for.
    const names = tokens.map((token) => token.name)
    const repeated = names.find((name, i) => names.indexOf(name) !== i)
    return repeated === undefined ? values : usage(`--${repeated} is given twice`)
  } catch (error) {
    return usage(error.message)
  }
}

const flags = readFlags()
const asked = Number(flags.rounds)
if (!Number.isInteger(asked) || asked < 1) {
  usage(`--rounds takes a whole number of at least 1, not "${flags.rounds}"`)
}
const rounds = flags.quick ? 1 : asked
if (!fs.existsSync(flags.rows)) {
  usage(`--rows: there is no folder ${flags.rows}`)
}

const failed = []

/** Every well formed row under `folder`; what is wrong with the others goes to `failed`. */
const loadRows = async (folder) => {
  const pageRows = path.join(folder, "rows")
  const files = fs.existsSync(pageRows)
    ? fs
        .readdirSync(pageRows)
        .filter((name) => name.endsWith(".mjs"))
        .sort()
        .map((name) => path.join(pageRows, name))
    : []
  const serverRows = path.join(folder, "server", "rows.mjs")
  if (fs.existsSync(serverRows)) {
    files.push(serverRows)
  }
  const found = []
  for (const file of files) {
    const name = path.relative(folder, file)
    try {
      const module = await import(pathToFileURL(path.resolve(file)).href)
      if (!Array.isArray(module.rows) || module.rows.length === 0) {
        failed.push(`${name}: it exports no list called rows`)
        continue
      }
      for (const row of module.rows) {
        const problems = rowProblems(row)
        if (problems.length === 0 && found.some((other) => other.id === row.id)) {
          problems.push(`another row is already called ${row.id}`)
        }
        if (problems.length > 0) {
          failed.push(`${name}, ${row?.id ?? "a row with no id"}: ${problems.join("; ")}`)
        } else {
          found.push(row)
        }
      }
    } catch (error) {
      failed.push(`${name}: ${error.message}`)
    }
  }
  return found
}

const loaded = await loadRows(flags.rows)
/** Whether a plain --quick leaves `row` out: the big scene is CI's second run, with a limit of its own. */
const leftOut = (row) => flags.quick && flags.only === undefined && row.group === "big"
const rows = loaded.filter(
  (row) => !leftOut(row) && (flags.only === undefined || row.group === flags.only || row.id === flags.only)
)
if (loaded.length === 0 && failed.length === 0) {
  usage(`--rows: there are no rows in ${flags.rows}`)
}
if (rows.length === 0 && failed.length === 0 && flags.only !== undefined) {
  const names = [...new Set(loaded.flatMap((row) => [row.group, row.id]))]
  usage(`no row or group is called "${flags.only}"; there are ${names.join(", ")}`)
}

const git = (...args) =>
  spawnSync("git", args, { cwd: root, encoding: "utf8", timeout: 30_000 }).stdout?.trim() ?? ""
const cpus = os.cpus()
const changed = git("status", "--porcelain", "--untracked-files=no") === "" ? "" : " with local changes"
console.log(
  `bench/realtime at ${git("rev-parse", "--short=8", "HEAD") || "an unknown commit"}${changed}, ${rounds} ${rounds === 1 ? "round" : "rounds"} of A and A′`
)
console.log(
  `${cpus[0]?.model ?? "unknown CPU"}, ${cpus.length} cores, ${os.type()} ${os.arch()}, Node ${process.version}\n`
)

if (flags.quick) {
  console.log("A --quick run: it shows that every row answers, and its figures are no reading.\n")
}

const notMeasured = loaded
  .filter(leftOut)
  .map((row) => `${row.name}: a plain --quick leaves the big group out; add --only big`)
const tasks = []
for (const row of rows.filter((each) => each.measure !== undefined)) {
  if (Boolean(row.needsGpu) === flags.gpu) {
    for (const candidate of row.candidates ?? [""]) {
      tasks.push({ row, candidate, sides: [[], []], notes: new Set(), dropped: [], stopped: false })
    }
  } else {
    notMeasured.push(`${row.name}: ${flags.gpu ? "a --gpu run times only the GPU rows" : "it needs --gpu"}`)
  }
}

const pages = createPages({ gpu: flags.gpu })

/** The errors of the row being timed; `undefined` between two rows. */
let current
// A timer or a socket that a measure left behind throws outside its promise.
// Without this it would end the process, and every other row's reading with it.
const catchStray = (error) => {
  const said = `an error nobody caught: ${error?.message ?? error}`
  if (current === undefined) {
    failed.push(said)
  } else {
    current.add(`${said} (it may be left over from an earlier row)`)
  }
}

/**
 * Times `task` once. The pages it opened are closed whatever happened, so the
 * next row starts from nothing. What went wrong in a page fails the row even
 * when `measure` answers: a frame callback that throws is a very quick one.
 */
const timeOnce = async (task, side, round) => {
  const { row, candidate } = task
  const deadline = deadlineOf(row, flags.quick)
  const stop = new AbortController()
  const session = pages.session()
  const { errors } = session
  current = errors
  let sample
  try {
    sample = await within(`${row.id} answers`, deadline, () =>
      row.measure({
        candidate,
        round,
        quick: flags.quick,
        signal: stop.signal,
        openPage: session.open,
      })
    )
    const problem = sampleProblem(row, sample)
    if (problem !== "") {
      errors.add(problem)
    }
  } catch (error) {
    // The measure's own complaint first: what the page said explains it.
    const before = [...errors]
    errors.clear()
    for (const each of [error?.message ?? String(error), ...before]) {
      errors.add(each)
    }
  }
  stop.abort()
  await session.close().catch((error) => errors.add(`closing its pages: ${error.message}`))
  current = undefined
  if (errors.size > 0) {
    task.stopped = true
    failed.push(`${title(task)}: ${[...errors].join("; ")}`)
    return
  }
  if (sample.note !== undefined) {
    task.notes.add(sample.note)
  }
  if (sample.notMeasured === undefined) {
    task.sides[side].push(sample.values)
  } else {
    task.dropped.push(sample.notMeasured)
  }
}

// One row after another would let a slow minute of the machine land on a
// single row. Rotating the order, and swapping which side goes first, spreads
// it over all of them and over both sides. Every other round runs backwards,
// because a rotation alone always times a row after the same neighbour, and
// what that one leaves behind (a hot CPU, a full heap) would count as the row's.
// Each order runs forwards and then backwards before the next rotation. Turning
// on every round as well would undo the reversal of a pair, and one of the two
// would open them all.
process.on("uncaughtException", catchStray)
for (let round = 0; round < rounds; round++) {
  const turned = Math.floor(round / 2)
  const order = tasks.map((_, i) => tasks[(i + turned) % tasks.length])
  if (round % 2 === 1) {
    order.reverse()
  }
  for (const side of round % 2 === 0 ? [0, 1] : [1, 0]) {
    for (const task of order.filter((each) => !each.stopped)) {
      console.error(`round ${round + 1} of ${rounds}, ${SIDES[side]}: ${title(task)}`)
      await timeOnce(task, side, round)
    }
  }
}
await pages.close().catch((error) => failed.push(error.message))
process.off("uncaughtException", catchStray)

const readings = []
const notes = []
for (const task of tasks.filter((each) => !each.stopped)) {
  const reasons = [...new Set(task.dropped)].join("; ")
  if (task.sides.some((side) => side.length === 0)) {
    notMeasured.push(`${title(task)}: ${reasons}`)
    continue
  }
  for (const [name, metric] of Object.entries(task.row.metrics)) {
    const sides = task.sides.map((side) => side.map((values) => values[name]))
    readings.push({
      row: task.row,
      candidate: task.candidate,
      metric: name,
      reading: readMetric(metric, sides),
    })
  }
  if (task.dropped.length > 0) {
    notes.push(`${title(task)}: ${task.dropped.length} of ${2 * rounds} timings thrown away: ${reasons}`)
  }
  notes.push(...[...task.notes].map((note) => `${title(task)}: ${note}`))
}

const list = (heading, lines) => {
  if (lines.length > 0) {
    console.log(`\n${heading}\n${lines.map((line) => `- ${line}`).join("\n")}`)
  }
}

if (readings.length > 0) {
  console.log(table(readings))
}
list("Notes:", notes)
const over = readings.filter((each) => each.reading.over)
list(
  "Over budget:",
  over.map(
    ({ row, candidate, metric }) =>
      `${title({ row, candidate })}, ${metric}: the budget is ${budgetText(row.metrics[metric])}`
  )
)
if (readings.length > 0 && over.length === 0) {
  console.log("\nNo measured row is over its budget.")
}
list("Not measured:", notMeasured)
list(
  "No code to run yet:",
  rows
    .filter((row) => row.measure === undefined)
    .map((row) => {
      const budgets = Object.entries(row.metrics).map(([name, metric]) => `${name} ${budgetText(metric)}`)
      return `${row.name} (${row.id}), filled by ${row.stage}. Budget: ${budgets.join("; ")}`
    })
)
list("Failed:", failed)

// A measure that ran past its deadline may still hold a timer or a child, and
// would keep this process alive with nothing left to say.
process.exit(failed.length > 0 ? 1 : 0)
