// The module that registers `row`: SQLite calls it once per result row of
// `sqlite3_exec`, on the calling thread and before the call returns. `values`
// and `names` are C's `char **`, read here as a struct of two pointers.
import { readCString, readStruct } from "nish:unsafe";

declare class Pair {
  first: CPtr
  second: CPtr
}

declare function cb_sqlite_open(): CPtr | null
declare function cb_sqlite_close(db: CPtr): i32
declare function sqlite3_exec(
  db: CPtr,
  sql: string,
  callback: (ctx: CPtr | null, n: i32, values: CPtr, names: CPtr) => i32,
  ctx: CPtr | null,
  errmsg: CPtr | null,
): i32

const row = (ctx: CPtr | null, n: i32, values: CPtr, names: CPtr): i32 => {
  const v: Pair = readStruct(values)
  const k: Pair = readStruct(names)
  console.log(`${n}: ${readCString(k.first)}=${readCString(v.first)} ${readCString(k.second)}=${readCString(v.second)}`)
  return 0
};

export const listRows = (): i32 => {
  const db = cb_sqlite_open()
  if (db === null) {
    return 1
  }
  const rc = sqlite3_exec(
    db,
    "CREATE TABLE t(id INTEGER, name TEXT); INSERT INTO t VALUES (1, 'one'), (2, 'two'), (3, 'three'); SELECT id, name FROM t ORDER BY id",
    row,
    null,
    null,
  )
  return rc + cb_sqlite_close(db)
}
