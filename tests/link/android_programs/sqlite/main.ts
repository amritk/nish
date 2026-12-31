// A SQLite database in the file the first argument's directory holds, written,
// closed and opened again.
import { OPEN_CREATE, OPEN_READWRITE, openDatabase } from "nish/sqlite"

export const main = (): i32 => {
  const args = process.argv
  if (args.length < 2) {
    return 2
  }
  const file = `${args[1]}/rows.db`
  const made = openDatabase(file, OPEN_READWRITE | OPEN_CREATE).expect("open")
  made.exec("CREATE TABLE t(name TEXT, n REAL)").expect("create")
  made.exec("INSERT INTO t VALUES ('one', 1.5), ('two', 2.25), ('three', 3.0)").expect("insert")
  made.close().expect("close")
  const db = openDatabase(file, OPEN_READWRITE).expect("reopen")
  const rows = db.prepare("SELECT count(*), max(length(name)), sum(n * 4) FROM t").expect("prepare")
  if (!rows.step().expect("step")) {
    return 3
  }
  console.log(`${rows.columnI64(0)} ${rows.columnI64(1)} ${rows.columnI64(2)}`)
  db.close().expect("close")
  return 0
}
