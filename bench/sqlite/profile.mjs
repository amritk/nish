// Where `Cursor.record`'s instructions go, a row, in bench/sqlite's record walk
// (main.ts's `notes` mode): callgrind's instruction counts for one run of each
// row shape, broken down by the step of the read that spends them
// (docs/sqlite-record-view.md).
//
//   npm run build && node bench/sqlite/run.mjs --validate && node bench/sqlite/profile.mjs [--compiler <nish>]
//
// It builds main.ts as run.mjs's Nish build is built (`--link`, the speed
// profile) with `-g` added, which keeps the symbols and line tables the
// breakdown reads, and once more with `--threads`, whose SQLite is built with
// THREADSAFE=2 and so takes the connection's lock. Each runs under
// `valgrind --tool=callgrind` on the databases run.mjs made in
// build/bench/sqlite/ (run.mjs --validate makes them): small at 2,000 calls,
// kb at 500 and overflow at 200, 20 rows a call, then the threads build on
// small. The counts are instructions retired (Ir), which no other load on
// the machine moves; no cache is simulated.
//
// `Cursor.record` is the Nish method, with the adapter's
// `nishsqlite_cursor_record` and what it calls. Its instructions are put in
// the step whose source line they come from, inlined lines included:
//   record      std/sqlite.ts's own lines: the call and the Result it makes
//   lookup      the adapter's entry and its handle lookup (`cursor_of`)
//   lock        sqlite3_mutex_enter and _leave
//   has_row     the adapter's test that the cursor is on a row
//   moved       sqlite3BtreeCursorHasMoved
//   size        sqlite3BtreePayloadSize, getCellInfo with it
//   checks      the adapter's two length tests
//   fetch       sqlite3BtreePayloadFetch and the test that the record is local
//   memcpy      the copy of a local record, its `sz > 0` test included
//   overflow    sqlite3BtreePayload: the read of a record that spills, and
//               the adapter's answer to it
//   unplaced    an inlined instruction callgrind gives no line
// A row's figure is the step's count over the rows the run read.
import { spawnSync } from "node:child_process"
import fs from "node:fs"
import path from "node:path"

import { compileArgv, compilerFrom } from "../compiler.mjs"

const root = path.resolve(import.meta.dirname, "..", "..")
const here = path.join(root, "bench", "sqlite")
const dbDir = path.join(root, "build", "bench", "sqlite")
const outDir = path.join(dbDir, "profile")
const nishc = compilerFrom(process.argv)

const fail = (msg) => {
  console.error(`profile: ${msg}`)
  process.exit(1)
}
const run = (cmd, args, what) => {
  const r = spawnSync(cmd, args, { encoding: "utf8", maxBuffer: 1 << 26 })
  if (r.status !== 0) {
    fail(`${what} failed (${r.error?.message ?? `exit ${r.status}`})\n${r.stdout ?? ""}${r.stderr ?? ""}`)
  }
  return r.stdout
}

// VALGRIND names another valgrind. A variable, as in bench/run.mjs, is also
// what keeps knip from asking for valgrind in package.json.
const valgrind = process.env.VALGRIND ?? "valgrind"
if (spawnSync(valgrind, ["--version"]).status !== 0) {
  fail("needs valgrind on PATH")
}
const ROWS = 20
const SHAPES = [
  { shape: "small", calls: 2000 },
  { shape: "kb", calls: 500 },
  { shape: "overflow", calls: 200 },
]
for (const { shape } of SHAPES) {
  if (!fs.existsSync(path.join(dbDir, `notes-${shape}.db`))) {
    fail(`no build/bench/sqlite/notes-${shape}.db: run node bench/sqlite/run.mjs --validate first`)
  }
}

fs.mkdirSync(outDir, { recursive: true })
const build = (name, extra) => {
  const out = path.join(outDir, name)
  const ir = `${out}.ir`
  fs.rmSync(ir, { recursive: true, force: true })
  run(
    nishc.cmd,
    compileArgv(nishc, [path.join(here, "main.ts"), "-o", `${ir}${path.sep}`, "--link", out, "-g", ...extra]),
    `the ${name} build`
  )
  return out
}
const exe = build("nish-g", [])
const exeMt = build("nish-threads-g", ["--threads"])

/**
 * Each function a C file defines, as `[first line, name]` in line order: a
 * line at column 0 that opens a definition, read well enough for sqlite3.c and
 * the adapter, which put every definition's name on its first line.
 */
const definitions = (file) => {
  const defs = []
  fs.readFileSync(file, "utf8")
    .split("\n")
    .forEach((line, i) => {
      const m = /^(?:[A-Za-z_][\w ]*\*?\s*)\b(\w+)\(/.exec(line)
      if (
        m !== null &&
        !line.startsWith("#") &&
        !/;\s*$/.test(line) &&
        !/^(?:if|for|while|return)\b/.test(line)
      ) {
        defs.push([i + 1, m[1]])
      }
    })
  return defs
}
const sources = {
  "nish-sqlite.c": path.join(root, "runtime", "sqlite", "nish-sqlite.c"),
  "sqlite3.c": path.join(root, "runtime", "sqlite", "sqlite3.c"),
}
const defs = Object.fromEntries(Object.entries(sources).map(([k, f]) => [k, definitions(f)]))
const text = Object.fromEntries(
  Object.entries(sources).map(([k, f]) => [k, fs.readFileSync(f, "utf8").split("\n")])
)
/** The function of `file` whose definition holds `line`. */
const enclosing = (file, line) => {
  let name = null
  for (const [at, n] of defs[file]) {
    if (at > line) {
      break
    }
    name = n
  }
  return name
}

const SQLITE_STEP = new Map([
  ["sqlite3_mutex_enter", "lock"],
  ["sqlite3_mutex_leave", "lock"],
  ["sqlite3BtreeCursorHasMoved", "moved"],
  ["sqlite3BtreePayloadSize", "size"],
  ["getCellInfo", "size"],
  ["sqlite3BtreePayloadFetch", "fetch"],
  ["fetchPayload", "fetch"],
  ["sqlite3BtreePayload", "overflow"],
  ["accessPayload", "overflow"],
])
/** The step an instruction at `file:line` belongs to. */
const stepOf = (file, line) => {
  if (file === "sqlite.ts") {
    return "record"
  }
  if (line === 0) {
    return file === "nish-sqlite.c" ? "lookup" : "unplaced"
  }
  if (file === "string_fortified.h") {
    return "memcpy"
  }
  const fn = enclosing(file, line)
  if (file === "sqlite3.c") {
    return SQLITE_STEP.get(fn) ?? `sqlite3.c ${fn}`
  }
  if (file !== "nish-sqlite.c") {
    return `${file}:${line}`
  }
  if (fn !== "unlocked_cursor_record") {
    return "lookup"
  }
  const src = text[file][line - 1]
  if (/has_row/.test(src)) {
    return "has_row"
  }
  if (/CursorHasMoved/.test(src)) {
    return "moved"
  }
  if (/PayloadSize/.test(src)) {
    return "size"
  }
  if (/SQLITE_MAX_LENGTH|sz > n/.test(src)) {
    return "checks"
  }
  if (/memcpy/.test(src)) {
    return "memcpy"
  }
  if (/PayloadFetch|amt >= sz|u32 amt/.test(src)) {
    return "fetch"
  }
  if (/sqlite3BtreePayload\(|rc == SQLITE_OK/.test(src)) {
    return "overflow"
  }
  return `nish-sqlite.c:${line}`
}
/** The step a call out of the read belongs to, by the callee's name. */
const calleeStep = (fn) => {
  if (/^nishsqlite_cursor_record$/.test(fn)) {
    return null
  }
  if (/memcpy|memmove/.test(fn)) {
    return "memcpy"
  }
  if (/mutex/i.test(fn)) {
    return "lock"
  }
  return SQLITE_STEP.get(fn) ?? `call ${fn}`
}

/**
 * The read's instructions by step, from a callgrind output: the self cost of
 * every line of the functions in `scope`, and the inclusive cost of each call
 * they make out of it. Also the run's total and the calls of `Cursor.record`.
 */
const breakdown = (file) => {
  const names = { fl: new Map(), fn: new Map() }
  const named = (table, v) => {
    const m = /^\((\d+)\)(?: (.*))?$/.exec(v)
    if (m === null) {
      return v
    }
    if (m[2] !== undefined) {
      table.set(m[1], m[2])
    }
    return table.get(m[1])
  }
  const inScope = (name) => /Cursor\.record$/.test(name) || name === "nishsqlite_cursor_record"
  const steps = new Map()
  const add = (step, n) => steps.set(step, (steps.get(step) ?? 0) + n)
  let fl = ""
  let fi = ""
  let fn = ""
  let cfn = ""
  let callCount = null
  let line = 0
  let total = 0
  let records = 0
  for (const row of fs.readFileSync(file, "utf8").split("\n")) {
    const m = /^(fl|fi|fe|fn|cfn|cfi|cfl)=(.*)$/.exec(row)
    if (m !== null) {
      const v = named(m[1] === "fn" || m[1] === "cfn" ? names.fn : names.fl, m[2])
      if (m[1] === "fl") {
        fl = fi = v
      } else if (m[1] === "fi" || m[1] === "fe") {
        fi = v
      } else if (m[1] === "fn") {
        fn = v
        fi = fl
      } else if (m[1] === "cfn") {
        cfn = v
      }
      continue
    }
    const totals = /^totals: (\d+)/.exec(row)
    if (totals !== null) {
      total = Number(totals[1])
    }
    const calls = /^calls=(\d+)/.exec(row)
    if (calls !== null) {
      callCount = Number(calls[1])
      continue
    }
    if (!/^[0-9+\-*]/.test(row)) {
      continue
    }
    const [pos, cost = "0"] = row.trim().split(/\s+/)
    if (pos === "*") {
      // the same line as the last
    } else if (/^[+-]/.test(pos)) {
      line += Number(pos)
    } else {
      line = Number(pos)
    }
    const n = Number(cost)
    if (callCount !== null) {
      if (inScope(fn) && !inScope(cfn)) {
        const step = calleeStep(cfn)
        if (step !== null) {
          add(step, n)
        }
      }
      if (/Cursor\.record$/.test(cfn)) {
        records += callCount
      }
      callCount = null
      continue
    }
    if (inScope(fn)) {
      add(stepOf(path.basename(fi), line), n)
    }
  }
  return { steps, total, records }
}

const ORDER = [
  "record",
  "lookup",
  "lock",
  "has_row",
  "moved",
  "size",
  "checks",
  "fetch",
  "memcpy",
  "overflow",
  "unplaced",
]
const report = (label, bin, shape, calls) => {
  const out = path.join(outDir, `callgrind-${label}.out`)
  const db = path.join(dbDir, `notes-${shape}.db`)
  const got = run(
    valgrind,
    [
      "--tool=callgrind",
      "--dump-instr=no",
      "--dump-line=yes",
      "--compress-pos=no",
      `--callgrind-out-file=${out}`,
      bin,
      "notes",
      db,
      `${calls}`,
    ],
    `callgrind on ${label}`
  )
  const rows = calls * ROWS
  if (!new RegExp(`^rows ${rows} `).test(got)) {
    fail(`${label} read ${got.trim()}, not ${rows} rows`)
  }
  // A failed read takes another path through the adapter, so a run with one
  // does not measure the read.
  const failed = /\bfailed (\d+)\b/.exec(got)
  if (failed === null || failed[1] !== "0") {
    fail(`${label} printed ${got.trim()}, not failed 0`)
  }
  const { steps, total, records } = breakdown(out)
  const sum = [...steps.values()].reduce((a, b) => a + b, 0)
  // Every row is one Cursor.record call, and one more each time NoteRecord's
  // buffer grows (a handful a run): far more or fewer means the breakdown
  // counted another function's calls.
  if (records < rows || records > rows + calls + 1) {
    fail(
      `${label} made ${records} Cursor.record calls for ${rows} rows: the breakdown read the wrong function`
    )
  }
  // Every read passes these steps; a zero is a breakdown that lost its lines.
  const placed = (k) => (steps.get(k) ?? 0) > 0
  const missing = ["record", "lookup", "size", "fetch"].filter((k) => !placed(k))
  if (!placed("memcpy") && !placed("overflow")) {
    missing.push("memcpy or overflow")
  }
  if (sum === 0 || total === 0 || missing.length > 0) {
    fail(`${label}: an empty breakdown (${sum} of ${total} Ir; no ${missing.join(", ")})`)
  }
  const per = (n) => (n / rows).toFixed(1).padStart(7)
  console.log(
    `${label}: ${rows} rows, ${records} record calls; Cursor.record ${sum} Ir (${per(sum).trim()} a row) of the run's ${total} (${per(total).trim()} a row)`
  )
  const keys = [...ORDER.filter((k) => steps.has(k)), ...[...steps.keys()].filter((k) => !ORDER.includes(k))]
  for (const k of keys) {
    const n = steps.get(k)
    console.log(
      `  ${k.padEnd(10)} ${String(n).padStart(10)} Ir ${per(n)} a row  ${((100 * n) / sum).toFixed(1).padStart(5)}%`
    )
  }
}

for (const { shape, calls } of SHAPES) {
  report(shape, exe, shape, calls)
}
report("small-threads", exeMt, "small", SHAPES[0].calls)
