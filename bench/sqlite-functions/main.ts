// What an SQL function written in Nish costs, and what `stepWith` costs beside
// `step`: one `SELECT` over a recursive CTE, a row a step. run.mjs counts each
// mode's instructions under cachegrind at two row counts, so the difference
// over the rows between is one row.
//
//   main <mode> <rows>, mode one of
//     step           a plain statement, by `step`
//     step-with      the same statement, by `stepWith`
//     builtin        SQLite's own `abs(x)`, by `step`
//     builtin-with   the same statement, by `stepWith`
//     nish           `twice(x)`, a Nish function, by `stepWith`
//     nish-text      `same(t)`, which reads a text argument of ten digits and
//                    gives it back; the read of the row turns it into a number
//
// Every mode registers both functions, so `step` here is a plain statement in a
// program that has some; step.ts is the program that has none.
import { wrappingMul } from "nish:unsafe"
import {
  Database,
  FunctionCall,
  OPEN_CREATE,
  OPEN_READWRITE,
  openDatabase,
  Statement,
  stepWith,
} from "nish/sqlite"

const TWICE: i32 = 1
const SAME: i32 = 2

const dispatch = (call: i32): void => {
  const f = new FunctionCall(call)
  if (f.id() === TWICE) {
    f.resultI64(wrappingMul(f.argI64(0), 2))
  } else {
    f.resultText(f.argText(0) ?? "")
  }
}

/** Steps `q` to its end, by `stepWith` when `lend` says so, folding column 0 into a checksum. */
const drain = (q: Statement, lend: boolean): i64 => {
  let sum: i64 = 0
  if (lend) {
    while (stepWith(q, dispatch).unwrapOr(false)) {
      sum = sum ^ q.columnI64(0)
    }
  } else {
    while (q.step().unwrapOr(false)) {
      sum = sum ^ q.columnI64(0)
    }
  }
  return sum
}

/** The column `mode` selects, or "" for a mode there is not. */
const columnOf = (mode: string): string => {
  if (mode === "step" || mode === "step-with") {
    return "x"
  }
  if (mode === "builtin" || mode === "builtin-with") {
    return "abs(x)"
  }
  if (mode === "nish") {
    return "twice(x)"
  }
  return mode === "nish-text" ? "same('1234567890')" : ""
}

const register = (db: Database): boolean =>
  db.createFunction(TWICE, "twice", 1, true).isOk() && db.createFunction(SAME, "same", 1, false).isOk()

export const main = (): i32 => {
  const args = process.argv
  if (args.length !== 3) {
    console.error("usage: main <mode> <rows>")
    return 2
  }
  const mode = args[1]
  const column = columnOf(mode)
  if (column === "") {
    console.error(`unknown mode ${mode}`)
    return 2
  }
  const db = openDatabase(":memory:", OPEN_READWRITE | OPEN_CREATE).expect("open")
  if (!register(db)) {
    return 1
  }
  const q = db
    .prepare(
      `WITH RECURSIVE c(x) AS (SELECT 1 UNION ALL SELECT x + 1 FROM c WHERE x < ${args[2]}) SELECT ${column} FROM c`
    )
    .expect("prepare")
  const sum = drain(q, mode !== "step" && mode !== "builtin")
  console.log(`sum ${sum}`)
  return q.finalize().isOk() && db.close().isOk() ? 0 : 1
}
