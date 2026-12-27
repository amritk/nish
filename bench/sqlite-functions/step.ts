// main.ts's `step` mode in a program that registers no function and never names
// `stepWith`. It builds with a compiler from before SQL functions, so
// `run.mjs --base <nish>` says what they cost a program that has none.
import { OPEN_CREATE, OPEN_READWRITE, openDatabase } from "nish/sqlite"

export const main = (): i32 => {
  const args = process.argv
  if (args.length !== 2) {
    console.error("usage: step <rows>")
    return 2
  }
  const db = openDatabase(":memory:", OPEN_READWRITE | OPEN_CREATE).expect("open")
  const q = db
    .prepare(
      `WITH RECURSIVE c(x) AS (SELECT 1 UNION ALL SELECT x + 1 FROM c WHERE x < ${args[1]}) SELECT x FROM c`
    )
    .expect("prepare")
  let sum: i64 = 0
  while (q.step().unwrapOr(false)) {
    sum = sum ^ q.columnI64(0)
  }
  console.log(`sum ${sum}`)
  return q.finalize().isOk() && db.close().isOk() ? 0 : 1
}
