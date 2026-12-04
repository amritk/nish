// `Cursor.nextRowid` and `previousRowid` against `next` and `previous` then
// `rowid`, in lockstep on two cursors over one table and over its index. The
// table's pages are 1024 bytes and its short records' payload alone is more
// than three pages' bytes, so the walk must cross leaf pages (the program
// checks that sum; this build has no dbstat to count the pages). Its rowids have gaps, and include 0, negatives, the greatest
// i64 and the least, -2^63: the adapter's no-row answer, which `nextRowid`
// then tells from a real row by asking for the step's status. Every 97th
// record spills onto overflow pages; `record` after each step must answer the
// same bytes on both cursors. Each end answers `Err(SQLITE_DONE)` once, then
// `SQLITE_MISUSE`, as does a cursor that `close` or `endRead` closed.
import { Suite } from "nish/testing";
import {
  OPEN_CREATE,
  OPEN_READWRITE,
  SQLITE_DONE,
  SQLITE_MISUSE,
  Cursor,
  Database,
  openDatabase,
} from "nish/sqlite";

/** -2^53, the widest `i64` literal; `* 1024` makes it -2^63. */
const MIN_LO: i64 = -9007199254740992;
/** The least `i64`, a rowid the table holds. */
const MIN_ROWID: i64 = MIN_LO * 1024;

/** `r` is `Err(code)`. */
const rowidErr = (r: Result<i64, i32>, code: i32): boolean => r.isErr() && r.error === code;

/** `r` is `Err(code)`. */
const boolErr = (r: Result<boolean, i32>, code: i32): boolean => r.isErr() && r.error === code;

/** Whether `a` and `b` hold records of the same bytes, each read into its own buffer. */
const sameRecord = (a: Cursor, b: Cursor, abuf: u8[], bbuf: u8[]): boolean => {
  const n = a.record(abuf);
  const m = b.record(bbuf);
  if (n.isErr() || m.isErr() || n.value !== m.value || n.value > abuf.length) return false;
  for (let i = 0; i < n.value; i++) {
    if (abuf[i] !== bbuf[i]) return false;
  }
  return true;
};

/** One SQL query's single integer answer, or -1. */
const scalar = (db: Database, sql: string): i64 => {
  const q = db.prepare(sql);
  if (q.isErr()) return toI64(-1);
  const s = q.value;
  const row = s.step();
  const v = row.isOk() && row.value ? s.columnI64(0) : toI64(-1);
  if (s.finalize().isErr()) return toI64(-1);
  return v;
};

/** Opens two cursors on `name` with `columns`, or reports why not. */
const pair = (t: Suite, db: Database, name: string, columns: string): Cursor[] => {
  const a = db.openCursor(name, columns);
  const b = db.openCursor(name, columns);
  if (a.isErr() || b.isErr()) {
    t.fail(`open ${name}`, a.isErr() ? a.error.message : b.isErr() ? b.error.message : "");
    return [];
  }
  return [a.value, b.value];
};

/**
 * Walks `a` with `next` (or `previous`) and `rowid`, and `b` with
 * `nextRowid` (or `previousRowid`), from the same first row, checking each
 * step's rowid and record. Answers the rows walked, or -1 on a difference.
 */
const walk = (t: Suite, label: string, a: Cursor, b: Cursor, forward: boolean, sawMin: boolean[]): i32 => {
  const abuf: u8[] = new Array<u8>(8192);
  const bbuf: u8[] = new Array<u8>(8192);
  const sa = forward ? a.first() : a.last();
  const sb = forward ? b.first() : b.last();
  if (sa.isErr() || sb.isErr() || !sa.value || !sb.value) return -1;
  let rows = 1;
  if (a.rowid() !== b.rowid() || !sameRecord(a, b, abuf, bbuf)) return -1;
  while (true) {
    const ra = forward ? a.next() : a.previous();
    const rb = forward ? b.nextRowid() : b.previousRowid();
    if (ra.isErr()) return -1;
    if (!ra.value) {
      t.ok(`${label}: the end is Err(SQLITE_DONE)`, rowidErr(rb, SQLITE_DONE));
      t.ok(
        `${label}: a step past the end is MISUSE`,
        rowidErr(forward ? b.nextRowid() : b.previousRowid(), SQLITE_MISUSE)
      );
      t.ok(`${label}: next's own step past the end is MISUSE`, boolErr(forward ? a.next() : a.previous(), SQLITE_MISUSE));
      return rows;
    }
    if (rb.isErr()) {
      t.fail(`${label}: row ${rows}`, `Err(${rb.error}) where rowid answers ${a.rowid()}`);
      return -1;
    }
    if (rb.value !== a.rowid() || rb.value !== b.rowid() || !sameRecord(a, b, abuf, bbuf)) {
      t.fail(`${label}: row ${rows}`, `${rb.value} where rowid answers ${a.rowid()}`);
      return -1;
    }
    if (rb.value === MIN_ROWID) sawMin[0] = true;
    rows = rows + 1;
  }
};

export const main = (): i32 => {
  const t = new Suite("std/sqlite Cursor.nextRowid and previousRowid");
  const opened = openDatabase(":memory:", OPEN_READWRITE | OPEN_CREATE);
  if (opened.isErr()) {
    t.fail("open", opened.error.message);
    return t.done();
  }
  const db = opened.value;
  // Rowids 1 to 1500 less every fifth and 700 to 799; then -2^63, -7, -1, 0
  // and 2^63 - 1. Names cycle through the alphabet, and -2^63's sorts inside
  // the index's walk, not at an end.
  const schema =
    "PRAGMA page_size = 1024;" +
    "CREATE TABLE t (id INTEGER PRIMARY KEY, name TEXT, pad BLOB);" +
    "WITH RECURSIVE n(x) AS (SELECT 1 UNION ALL SELECT x + 1 FROM n WHERE x < 1500) " +
    "INSERT INTO t SELECT x, char(65 + x % 26), " +
    "CASE WHEN x % 97 = 0 THEN zeroblob(3000) ELSE replace(hex(zeroblob(30)), '0', char(97 + x % 26)) END " +
    "FROM n WHERE x % 5 <> 0 AND x NOT BETWEEN 700 AND 799;" +
    "INSERT INTO t VALUES (-9223372036854775808, 'M', x'00'), (-7, 'A', x'01'), (-1, 'Z', NULL), " +
    "(0, 'Q', ''), (9223372036854775807, 'Q', x'ff');" +
    "CREATE INDEX t_name ON t (name);";
  if (db.exec(schema).isErr()) {
    t.fail("schema", "exec failed");
    return t.done();
  }
  const pageSize = scalar(db, "PRAGMA page_size");
  t.eqI64("the pages are 1024 bytes", pageSize, toI64(1024));
  t.ok(
    "the short records' payload alone is more than three pages' bytes",
    scalar(db, "SELECT sum(length(pad)) FROM t WHERE length(pad) < 100") > toI64(3) * pageSize
  );
  t.eqI64("the least rowid is -2^63", scalar(db, "SELECT min(id) FROM t"), MIN_ROWID);
  const count = toI32(scalar(db, "SELECT count(*) FROM t"));
  t.eqI32("1125 rows", count, 1125);

  t.ok("beginRead", db.beginRead().isOk());
  const fresh = db.openCursor("t", "id,name,pad");
  if (fresh.isOk()) {
    t.ok("nextRowid with no row is MISUSE", rowidErr(fresh.value.nextRowid(), SQLITE_MISUSE));
    t.ok("previousRowid with no row is MISUSE", rowidErr(fresh.value.previousRowid(), SQLITE_MISUSE));
    t.ok("close the fresh cursor", fresh.value.close().isOk());
  }

  const sawMin: boolean[] = [false];
  const tc = pair(t, db, "t", "id,name,pad");
  if (tc.length === 2) {
    t.eqI32("table, forward: every row", walk(t, "table, forward", tc[0], tc[1], true, sawMin), count);
    sawMin[0] = false;
    t.eqI32("table, backward: every row", walk(t, "table, backward", tc[0], tc[1], false, sawMin), count);
    t.ok("table, backward: -2^63 is a row, through the step's status", sawMin[0]);
  }
  sawMin[0] = false;
  const ic = pair(t, db, "t_name", "name,rowid");
  if (ic.length === 2) {
    t.eqI32("index, forward: every entry", walk(t, "index, forward", ic[0], ic[1], true, sawMin), count);
    t.ok("index, forward: -2^63 is an entry, through the step's status", sawMin[0]);
    sawMin[0] = false;
    t.eqI32("index, backward: every entry", walk(t, "index, backward", ic[0], ic[1], false, sawMin), count);
    t.ok("index, backward: -2^63 is an entry, through the step's status", sawMin[0]);
  }

  // A step from a seek: the row after 699 is 701, after a gap of 100.
  if (tc.length === 2) {
    const c = tc[1];
    const at = c.seekRowid(toI64(699));
    t.ok("seekRowid(699)", at.isOk() && at.value);
    const after = c.nextRowid();
    t.ok("nextRowid after 699 is 801", after.isOk() && after.value === toI64(801));
    const before = c.previousRowid();
    t.ok("previousRowid from 801 is 699", before.isOk() && before.value === toI64(699));
    t.ok("close", c.close().isOk());
    t.ok("nextRowid on a closed cursor is MISUSE", rowidErr(c.nextRowid(), SQLITE_MISUSE));
    t.ok("previousRowid on a closed cursor is MISUSE", rowidErr(c.previousRowid(), SQLITE_MISUSE));
    t.ok("first", tc[0].first().isOk());
  }
  t.ok("endRead", db.endRead().isOk());
  if (tc.length === 2) {
    t.ok("nextRowid after endRead is MISUSE", rowidErr(tc[0].nextRowid(), SQLITE_MISUSE));
    t.ok("previousRowid after endRead is MISUSE", rowidErr(tc[0].previousRowid(), SQLITE_MISUSE));
  }
  t.ok("close", db.close().isOk());
  return t.done();
};
