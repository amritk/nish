// Built with `--threads` (SQLITE_THREADSAFE=2, real mutexes, the lend state
// thread-local): the same checks as std_sqlite_with_record.
// `Cursor.withRecord` against `Cursor.record`: the view it lends must hold
// the bytes `record` copies, for every row of a table whose records hold
// every serial type from 0 to 9, BLOB and TEXT of length 0, short, several
// KB and past a page (an overflow record, read from the cursor's buffer),
// and through an index. Inside the call every other SQLite call answers
// MISUSE, a nested call too; after it the cursor reads again.
import { Suite } from "nish/testing";
import { OPEN_CREATE, OPEN_READWRITE, SQLITE_MISUSE, Cursor, openDatabase } from "nish/sqlite";

/** Whether `cur`'s row lends what `record` copies into `copy`: 1 when it does, 0 when not, -1 on an error. */
const agrees = (cur: Cursor, copy: u8[]): i32 => {
  const n = cur.record(copy);
  if (n.isErr() || n.value > copy.length) return -1;
  const len = n.value;
  const r = cur.withRecord((record: readonly u8[]): boolean => {
    if (record.length !== len) return false;
    for (let i = 0; i < record.length && i < copy.length; i++) {
      if (record[i] !== copy[i]) return false;
    }
    return true;
  });
  if (r.isErr()) return -1;
  return r.value ? 1 : 0;
};

export const main = (): i32 => {
  const t = new Suite("std_sqlite_with_record_threads");
  const db = openDatabase(":memory:", OPEN_READWRITE | OPEN_CREATE).expect("open");
  t.ok(
    "fill",
    db
      .exec(
        "CREATE TABLE t (id INTEGER PRIMARY KEY, n, r REAL, s TEXT, b BLOB);" +
          "WITH RECURSIVE c(x) AS (SELECT 1 UNION ALL SELECT x + 1 FROM c WHERE x < 200)" +
          " INSERT INTO t SELECT x," +
          " CASE x % 10 WHEN 0 THEN NULL WHEN 1 THEN x - 100 WHEN 2 THEN (x - 100) * 1000" +
          "  WHEN 3 THEN (x - 100) * 100000 WHEN 4 THEN (x - 100) * 10000000" +
          "  WHEN 5 THEN (x - 100) * 10000000000 WHEN 6 THEN (x - 100) * 1000000000000000" +
          "  WHEN 7 THEN 1.5 * x WHEN 8 THEN 0 ELSE 1 END," +
          " x * 0.25," +
          " CASE x % 4 WHEN 0 THEN '' WHEN 1 THEN printf('s%d', x) WHEN 2 THEN printf('%.*c', 3000, 'k')" +
          "  ELSE printf('%.*c', 9000, 'o') END," +
          " CASE x % 5 WHEN 0 THEN x'' WHEN 1 THEN x'00ff' WHEN 2 THEN zeroblob(2500)" +
          "  WHEN 3 THEN CAST(printf('%.*c', 12000, 'b') AS BLOB) ELSE NULL END FROM c;" +
          "CREATE INDEX ts ON t (n, s);"
      )
      .isOk()
  );
  t.ok("beginRead", db.beginRead().isOk());
  const cur = db.openCursor("t", "id,n,r,s,b").expect("open t");
  const copy = new Array<u8>(32768);

  const none = cur.withRecord((record: readonly u8[]): i32 => record.length);
  t.ok("before the first step: MISUSE", none.isErr() && none.error === SQLITE_MISUSE);

  let rows = 0;
  let same = 0;
  let r = cur.first();
  while (r.isOk() && r.value) {
    rows = rows + 1;
    if (agrees(cur, copy) === 1) same = same + 1;
    r = cur.next();
  }
  t.eqI32("table: 200 rows", rows, 200);
  t.eqI32("table: every row lends the bytes record copies", same, 200);

  const ix = db.openCursor("ts", "n,s,rowid").expect("open ts");
  let entries = 0;
  same = 0;
  let m = ix.first();
  while (m.isOk() && m.value) {
    entries = entries + 1;
    if (agrees(ix, copy) === 1) same = same + 1;
    m = ix.next();
  }
  t.eqI32("index: 200 entries", entries, 200);
  t.eqI32("index: every entry lends the bytes record copies", same, 200);

  t.ok("seekRowid 7", cur.seekRowid(toI64(7)).expect("seek"));
  const inside = cur.withRecord((record: readonly u8[]): i32 => {
    let code = 0;
    if (cur.rowid() !== toI64(0)) code = code + 1;
    const again = cur.record(copy);
    if (again.isOk() || again.error !== SQLITE_MISUSE) code = code + 2;
    const nested = cur.withRecord((inner: readonly u8[]): i32 => inner.length);
    if (nested.isOk() || nested.error !== SQLITE_MISUSE) code = code + 4;
    const other = ix.first();
    if (other.isOk() || other.error !== SQLITE_MISUSE) code = code + 8;
    const opened = openDatabase(":memory:", OPEN_READWRITE | OPEN_CREATE);
    if (opened.isOk()) code = code + 16;
    if (db.exec("SELECT 1").isOk()) code = code + 32;
    return code + record.length * 0;
  });
  t.ok("inside the call", inside.isOk());
  t.eqI32("  every other call answers MISUSE", inside.isOk() ? inside.value : -1, 0);
  t.eqI64("after it the cursor reads again", cur.rowid(), toI64(7));

  t.ok("close", cur.close().isOk());
  const closed = cur.withRecord((record: readonly u8[]): i32 => record.length);
  t.ok("on a closed cursor: MISUSE", closed.isErr() && closed.error === SQLITE_MISUSE);
  t.ok("ix close", ix.close().isOk());
  // After the cursors close, since `exec` invalidates every open cursor.
  t.ok("the database answers after the call", db.exec("SELECT 1").isOk());
  t.ok("endRead", db.endRead().isOk());
  t.ok("db close", db.close().isOk());
  return t.done();
};
