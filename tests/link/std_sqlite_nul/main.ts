// A string holding a NUL byte is `SQLITE_MISUSE` at every call that hands one
// to the C adapter, which would read the NUL as the string's end: the SQL
// "CREATE TABLE a(x)\0junk" would run as its first half. Nothing runs, binds
// or opens, and the connection goes on working. Built with `--deny-panics`:
// open, exec, prepare, bind, step, a cursor and its seek key, registering a
// function and setting its result leave no panic site, `ffi-nul` and the
// negated adapter codes included. (`stepWith` has one, `ffi-callback`; what a
// result holding a NUL does to a step is in std_sqlite_functions.)
import {
  FunctionCall,
  OPEN_CREATE,
  OPEN_READWRITE,
  SEEK_GE,
  SQLITE_MISUSE,
  openDatabase,
} from "nish/sqlite";

export const main = (): i32 => {
  const nul = String.fromCharCode(0)
  const bad = openDatabase(":memory:" + nul + "x", OPEN_READWRITE | OPEN_CREATE)
  console.log(`open path: ${bad.isErr() && bad.error.code === SQLITE_MISUSE}`)
  const badVfs = openDatabase(":memory:", OPEN_READWRITE | OPEN_CREATE, "unix" + nul)
  console.log(`open vfs: ${badVfs.isErr() && badVfs.error.code === SQLITE_MISUSE}`)
  const opened = openDatabase(":memory:", OPEN_READWRITE | OPEN_CREATE)
  if (opened.isErr()) return 2
  const db = opened.value
  const exec = db.exec("CREATE TABLE a(x)" + nul + "junk")
  console.log(`exec: ${exec.isErr() && exec.error === SQLITE_MISUSE}`)
  const prep = db.prepare("SELECT 1" + nul)
  console.log(`prepare: ${prep.isErr() && prep.error.code === SQLITE_MISUSE}`)
  // The exec above ran nothing: the table is created here for the first time.
  if (db.exec("CREATE TABLE a(x TEXT); CREATE INDEX ax ON a(x)").isErr()) return 3
  const ins = db.prepare("INSERT INTO a VALUES (?)")
  if (ins.isErr()) return 4
  const st = ins.value
  const bound = st.bindText(1, "b" + nul + "c")
  console.log(`bindText: ${bound.isErr() && bound.error === SQLITE_MISUSE}`)
  if (st.bindText(1, "bc").isErr()) return 5
  const stepped = st.step()
  console.log(`step: ${stepped.isOk() && !stepped.value}`)
  const count = db.prepare("SELECT count(*) FROM a")
  if (count.isErr()) return 6
  const row = count.value.step()
  console.log(`one row: ${row.isOk() && row.value && count.value.columnI64(0) === 1}`)
  if (db.beginRead().isErr()) return 7
  const badName = db.openCursor("ax" + nul, "x,rowid")
  console.log(`openCursor name: ${badName.isErr() && badName.error.code === SQLITE_MISUSE}`)
  const badColumns = db.openCursor("ax", "x" + nul + ",rowid")
  console.log(`openCursor columns: ${badColumns.isErr() && badColumns.error.code === SQLITE_MISUSE}`)
  const cur = db.openCursor("ax", "x,rowid")
  if (cur.isErr()) return 8
  const key = cur.value.keyText("b" + nul)
  console.log(`keyText: ${key.isErr() && key.error === SQLITE_MISUSE}`)
  if (cur.value.keyText("bc").isErr()) return 9
  const found = cur.value.seek(SEEK_GE)
  console.log(`seek: ${found.isOk() && found.value}`)
  if (db.endRead().isErr()) return 10
  const badFunction = db.createFunction(1, "f" + nul, 0, false)
  console.log(`createFunction: ${badFunction.isErr() && badFunction.error === SQLITE_MISUSE}`)
  // No call is running, so both do nothing; without their NUL check the
  // compile fails.
  const call = new FunctionCall(0)
  call.resultText("a" + nul)
  call.resultError("b" + nul)
  console.log(`no call: ${call.argCount() === 0}`)
  return db.close().isOk() ? 0 : 11
};
