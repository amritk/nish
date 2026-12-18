// `nish/sqlite` end to end: every call of the module, each once where it
// succeeds and once where it fails, and the failure's code and message, on an
// in-memory database; a file database in WAL mode; one statement reused 1,000
// times; and 100,000 rows read with the arena flat. The messages are SQLite's
// own and pin the extended codes the adapter opens connections with.
import { Suite } from "nish/testing";
import {
  OPEN_CREATE,
  OPEN_READONLY,
  OPEN_READWRITE,
  SQLITE_BLOB,
  SQLITE_CONSTRAINT,
  SQLITE_ERROR,
  SQLITE_FLOAT,
  SQLITE_INTEGER,
  SQLITE_MISUSE,
  SQLITE_NULL,
  SQLITE_RANGE,
  SQLITE_TEXT,
  Database,
  openDatabase,
  sqliteVersion,
} from "nish/sqlite";
import { readBytesSync, unlinkSync } from "nish:fs";

const opens = (t: Suite): void => {
  t.ok("version", sqliteVersion().startsWith("3."));
  const bad = openDatabase(":memory:", OPEN_CREATE);
  if (bad.isErr()) {
    t.eqI32("open: CREATE alone is MISUSE", bad.error.code, SQLITE_MISUSE);
    t.eqStr("open: its message", bad.error.message, "bad parameter or other API misuse");
  } else {
    t.fail("open: CREATE alone is MISUSE", "it opened");
  }
  const missing = openDatabase("/nonexistent-dir/x.db", OPEN_READWRITE | OPEN_CREATE);
  if (missing.isErr()) {
    t.eqI32("open: a missing directory is CANTOPEN", missing.error.code, 14);
    t.eqStr("open: its message", missing.error.message, "unable to open database file");
  } else {
    t.fail("open: a missing directory is CANTOPEN", "it opened");
  }
  const absent = "build/std_sqlite_absent.db";
  unlinkSync(absent).isOk();
  const gone = openDatabase(absent, OPEN_READONLY);
  if (gone.isErr()) {
    t.eqI32("open: READONLY of a missing file is CANTOPEN", gone.error.code, 14);
    t.eqStr("open: its message", gone.error.message, "unable to open database file");
  } else {
    t.fail("open: READONLY of a missing file is CANTOPEN", "it opened");
  }
  t.ok("open: READONLY makes no file", readBytesSync(absent).isErr());
  const ro = openDatabase(":memory:", OPEN_READONLY);
  if (ro.isOk()) {
    t.pass("open: READONLY");
    t.eqI32("close: READONLY", ro.value.close().ok ? 0 : 1, 0);
  } else {
    t.fail("open: READONLY", ro.error.message);
  }
};

const execs = (t: Suite, db: Database): void => {
  const made = db.exec("CREATE TABLE t (id INTEGER PRIMARY KEY, name TEXT UNIQUE, score REAL, data BLOB)");
  t.ok("exec: CREATE", made.isOk());
  const typo = db.exec("CREAT TABLE u (x)");
  if (typo.isErr()) {
    t.eqI32("exec: a syntax error is ERROR", typo.error, SQLITE_ERROR);
    t.eqStr("exec: its message", db.error(typo.error).message, `near "CREAT": syntax error`);
  } else {
    t.fail("exec: a syntax error is ERROR", "it ran");
  }
  t.ok("begin", db.begin().isOk());
  t.ok("exec: INSERT", db.exec("INSERT INTO t (name, score) VALUES ('ada', 1.5)").isOk());
  t.eqI64("lastInsertRowid", db.lastInsertRowid(), toI64(1));
  t.eqI64("changes", db.changes(), toI64(1));
  t.ok("commit", db.commit().isOk());
  t.ok("commit: none open is ERROR", db.commit().isErr());
  t.ok("begin again", db.begin().isOk());
  t.ok("exec: INSERT to roll back", db.exec("INSERT INTO t (name) VALUES ('gone')").isOk());
  t.ok("rollback", db.rollback().isOk());
  t.ok("rollback: none open is ERROR", db.rollback().isErr());
};

const binds = (t: Suite, db: Database): void => {
  const empty = db.prepare("  -- nothing");
  if (empty.isErr()) {
    t.eqI32("prepare: no statement is MISUSE", empty.error.code, SQLITE_MISUSE);
  } else {
    t.fail("prepare: no statement is MISUSE", "it prepared");
  }
  const wrong = db.prepare("SELECT nope FROM t");
  if (wrong.isErr()) {
    t.eqI32("prepare: an unknown column is ERROR", wrong.error.code, SQLITE_ERROR);
    t.eqStr("prepare: its message", wrong.error.message, "no such column: nope");
  } else {
    t.fail("prepare: an unknown column is ERROR", "it prepared");
  }
  const p = db.prepare("INSERT INTO t (name, score, data, id) VALUES (?1, ?2, ?3, ?4)");
  if (p.isErr()) {
    t.fail("prepare: INSERT", p.error.message);
    return;
  }
  const ins = p.value;
  const bytes: u8[] = [104, 105, 33, 0, 255];
  t.ok("bindText", ins.bindText(1, "bob").isOk());
  t.ok("bindF64", ins.bindF64(2, toF64(9) / toF64(4)).isOk());
  t.ok("bindBlob", ins.bindBlob(3, bytes, 3, 2).isOk());
  t.ok("bindI64", ins.bindI64(4, toI64(10)).isOk());
  const stepped = ins.step();
  t.ok("step: INSERT is done", stepped.isOk() && !stepped.value);
  t.ok("reset", ins.reset().isOk());
  t.ok("bindTextBytes", ins.bindTextBytes(1, bytes, 0, 3).isOk());
  t.ok("bindNull", ins.bindNull(2).isOk());
  t.ok("bindBlob: empty is a blob, not NULL", ins.bindBlob(3, bytes, 5, 0).isOk());
  t.ok("bindI64 again", ins.bindI64(4, toI64(11)).isOk());
  t.ok("step: second INSERT", ins.step().isOk());
  t.ok("reset again", ins.reset().isOk());
  const dup = ins.step();
  if (dup.isErr()) {
    t.eqI32("step: a duplicate key is CONSTRAINT", dup.error & 0xff, SQLITE_CONSTRAINT);
    t.eqI32("step: extended CONSTRAINT_PRIMARYKEY", dup.error, 1555);
    t.eqStr("step: its message", ins.error(dup.error).message, "UNIQUE constraint failed: t.id");
  } else {
    t.fail("step: a duplicate key is CONSTRAINT", "it inserted");
  }
  t.ok("reset after a failed step", ins.reset().isOk());
  t.ok("clearBindings", ins.clearBindings().isOk());
  const range = ins.bindI64(5, toI64(1));
  t.ok("bindI64: index 5 of 4 is RANGE", range.isErr() && range.error === SQLITE_RANGE);
  const win = ins.bindBlob(3, bytes, 4, 2);
  t.ok("bindBlob: a window past the end is MISUSE", win.isErr() && win.error === SQLITE_MISUSE);
  const neg = ins.bindTextBytes(1, bytes, -1, 1);
  t.ok("bindTextBytes: a negative offset is MISUSE", neg.isErr() && neg.error === SQLITE_MISUSE);
  const text0 = ins.bindText(0, "x");
  t.ok("bindText: index 0 is RANGE", text0.isErr() && text0.error === SQLITE_RANGE);
  const f640 = ins.bindF64(0, toF64(1));
  t.ok("bindF64: index 0 is RANGE", f640.isErr() && f640.error === SQLITE_RANGE);
  const null0 = ins.bindNull(0);
  t.ok("bindNull: index 0 is RANGE", null0.isErr() && null0.error === SQLITE_RANGE);
  t.ok("finalize", ins.finalize().isOk());
  const twice = ins.finalize();
  t.ok("finalize: twice is MISUSE", twice.isErr() && twice.error === SQLITE_MISUSE);
  const stale = ins.bindI64(1, toI64(1));
  t.ok("bindI64: after finalize is MISUSE", stale.isErr() && stale.error === SQLITE_MISUSE);
  const stepStale = ins.step();
  t.ok("step: after finalize is MISUSE", stepStale.isErr() && stepStale.error === SQLITE_MISUSE);
  const resetStale = ins.reset();
  t.ok("reset: after finalize is MISUSE", resetStale.isErr() && resetStale.error === SQLITE_MISUSE);
  const clearStale = ins.clearBindings();
  t.ok("clearBindings: after finalize is MISUSE", clearStale.isErr() && clearStale.error === SQLITE_MISUSE);
  t.eqStr("error: after finalize", ins.error(SQLITE_MISUSE).message, "bad parameter or other API misuse");
};

const reads = (t: Suite, db: Database): void => {
  const p = db.prepare("SELECT id, name, score, data FROM t ORDER BY id");
  if (p.isErr()) {
    t.fail("prepare: SELECT", p.error.message);
    return;
  }
  const q = p.value;
  t.eqI32("columnCount", q.columnCount(), 4);
  const buf: u8[] = [0, 0, 0, 0, 0, 0, 0, 0];
  const idle = db.error(SQLITE_ERROR).message;
  t.eqI64("columnI64: before the first step is 0", q.columnI64(0), toI64(0));
  const early = q.columnInto(1, buf, 0);
  t.ok("columnInto: before the first step answers 0", early.isOk() && early.value === 0);
  t.eqStr("column: a read with no row leaves the connection's message", db.error(SQLITE_ERROR).message, idle);
  let rows: i32 = 0;
  let sum: i64 = 0;
  // The loop keeps a flag, not the last `Result`: a pass's arena is rewound
  // when it ends, so a `Result` stepped inside it does not outlive the loop
  // (#899). Carry the `Result` again once #899 is fixed.
  let done = false;
  for (;;) {
    const r = q.step();
    if (r.isErr() || !r.value) {
      done = r.isOk();
      break;
    }
    rows += 1;
    sum += q.columnI64(0);
  }
  t.ok("step: the rows end in DONE", done);
  t.eqI32("step: three rows", rows, 3);
  t.eqI64("columnI64: the ids", sum, toI64(22));
  t.ok("reset: to read again", q.reset().isOk());
  const first = q.step();
  t.ok("step: the first row", first.isOk() && first.value);
  t.eqI32("columnType: INTEGER", q.columnType(0), SQLITE_INTEGER);
  t.eqI32("columnType: TEXT", q.columnType(1), SQLITE_TEXT);
  t.eqI32("columnType: FLOAT", q.columnType(2), SQLITE_FLOAT);
  t.eqI32("columnType: NULL", q.columnType(3), SQLITE_NULL);
  const said = db.error(SQLITE_ERROR).message;
  t.eqI32("columnType: past the end is NULL", q.columnType(9), SQLITE_NULL);
  t.eqF64("columnF64", q.columnF64(2), toF64(3) / toF64(2));
  t.eqF64("columnF64: past the end is 0", q.columnF64(9), toF64(0));
  t.eqI64("columnI64: past the end is 0", q.columnI64(9), toI64(0));
  t.eqStr("column: a read past the end leaves the connection's message", db.error(SQLITE_ERROR).message, said);
  t.eqI32("columnBytes", q.columnBytes(1), 3);
  t.eqI32("columnBytes: NULL is 0", q.columnBytes(3), 0);
  const name = q.columnText(1);
  t.eqStr("columnText", name === null ? "<null>" : name, "ada");
  t.ok("columnText: NULL is null", q.columnText(3) === null);
  // The adapter answers an integer, UTF-8 text and NULL from the row itself
  // and gives every other read to SQLite to convert: these reach both.
  t.eqI64("columnI64: a REAL converts", q.columnI64(2), toI64(1));
  t.eqI64("columnI64: TEXT converts", q.columnI64(1), toI64(0));
  t.eqI64("columnI64: NULL is 0", q.columnI64(3), toI64(0));
  buf[0] = 7;
  const none = q.columnInto(3, buf, 0);
  t.ok("columnInto: NULL answers 0", none.isOk() && none.value === 0);
  t.eqI32("columnInto: and writes nothing", toI32(buf[0]), 7);
  const id = q.columnInto(0, buf, 0);
  t.ok("columnInto: an INTEGER as its text", id.isOk() && id.value === 1);
  t.eqStr("columnInto: its digits", String.fromBytes(buf, 0, 1), "1");
  const real = q.columnInto(2, buf, 0);
  t.ok("columnInto: a REAL as its text", real.isOk() && real.value === 3);
  t.eqStr("columnInto: its digits", String.fromBytes(buf, 0, 3), "1.5");
  const got = q.columnInto(1, buf, 2);
  t.ok("columnInto: text", got.isOk() && got.value === 3);
  t.eqStr("columnInto: the bytes", String.fromBytes(buf, 2, 5), "ada");
  const tight = q.columnInto(1, buf, 6);
  t.ok("columnInto: too little room answers the length", tight.isOk() && tight.value === 3);
  t.eqI32("columnInto: and writes nothing", toI32(buf[6]), 0);
  const past = q.columnInto(9, buf, 0);
  t.ok("columnInto: past the end is RANGE", past.isErr() && past.error === SQLITE_RANGE);
  const at = q.columnInto(1, buf, 9);
  t.ok("columnInto: an offset past the buffer is MISUSE", at.isErr() && at.error === SQLITE_MISUSE);
  const second = q.step();
  t.ok("step: the second row", second.isOk() && second.value);
  const bob = q.columnText(1);
  t.eqStr("columnText: bound by bindText", bob === null ? "<null>" : bob, "bob");
  t.eqI32("columnType: bound by bindText is TEXT", q.columnType(1), SQLITE_TEXT);
  t.eqI32("columnType: bound by bindF64 is FLOAT", q.columnType(2), SQLITE_FLOAT);
  t.eqF64("columnF64: bound by bindF64", q.columnF64(2), toF64(9) / toF64(4));
  t.eqI32("columnType: BLOB", q.columnType(3), SQLITE_BLOB);
  buf[0] = 7;
  buf[1] = 7;
  const blob = q.columnInto(3, buf, 0);
  t.ok("columnInto: blob", blob.isOk() && blob.value === 2);
  t.eqI32("columnInto: blob byte 0", toI32(buf[0]), 0);
  t.eqI32("columnInto: blob byte 1", toI32(buf[1]), 255);
  const third = q.step();
  t.ok("step: the third row", third.isOk() && third.value);
  const bound = q.columnText(1);
  t.eqStr("columnText: the bytes bound as text", bound === null ? "<null>" : bound, "hi!");
  t.eqI32("columnType: bound by bindTextBytes is TEXT", q.columnType(1), SQLITE_TEXT);
  t.eqI32("columnType: bound by bindNull is NULL", q.columnType(2), SQLITE_NULL);
  t.eqI32("columnType: an empty blob is BLOB", q.columnType(3), SQLITE_BLOB);
  t.eqI32("columnBytes: an empty blob", q.columnBytes(3), 0);
  const nothing = q.columnInto(3, buf, 8);
  t.ok("columnInto: an empty blob at the end", nothing.isOk() && nothing.value === 0);
  const nul = db.prepare("SELECT ?1").expect("prepare a NUL");
  const anb = new Array<u8>(3);
  anb[0] = 97;
  anb[2] = 98;
  nul.bindTextBytes(1, anb, 0, 3).expect("bind a NUL");
  nul.step().expect("step a NUL");
  t.eqI32("columnBytes: a NUL inside text is counted", nul.columnBytes(0), 3);
  const cut = nul.columnText(0);
  t.eqStr("columnText: stops at a NUL", cut === null ? "<null>" : cut, "a");
  t.ok("close: with a statement open", db.close().isOk());
  t.ok("close: twice is MISUSE", db.close().isErr());
  t.eqI32("columnCount: after close is 0", q.columnCount(), 0);
  t.ok("step: a statement closed with its database is MISUSE", q.step().isErr());
  t.ok("finalize: after close is MISUSE", q.finalize().isErr());
  t.ok("exec: after close is MISUSE", db.exec("SELECT 1").isErr());
  t.ok("prepare: after close is MISUSE", db.prepare("SELECT 1").isErr());
  // Generation 1 of slot 0, which no connection is ever given.
  t.ok("exec: a handle naming slot 0 is MISUSE", new Database(65536).exec("SELECT 1").isErr());
  t.eqStr("error: after close", db.error(SQLITE_MISUSE).message, "bad parameter or other API misuse");
  t.eqI64("lastInsertRowid: after close is 0", db.lastInsertRowid(), toI64(0));
  t.eqI64("changes: after close is 0", db.changes(), toI64(0));
};

/** A file database, so the pragmas answer what a file connection does. */
const files = (t: Suite): void => {
  const path = "build/std_sqlite_wal.db";
  // nish:fs, not a spawned `rm`, so the program runs on Windows too.
  for (const file of [path, `${path}-wal`, `${path}-shm`]) {
    unlinkSync(file).isOk();
  }
  const opened = openDatabase(path, OPEN_READWRITE | OPEN_CREATE);
  if (opened.isErr()) {
    t.fail("open: a file", opened.error.message);
    return;
  }
  const db = opened.value;
  const mode = db.prepare("PRAGMA journal_mode=WAL");
  if (mode.isOk() && mode.value.step().isOk()) {
    const answer = mode.value.columnText(0);
    t.eqStr("pragma: journal_mode=WAL answers wal", answer === null ? "<null>" : answer, "wal");
    t.ok("finalize: the pragma", mode.value.finalize().isOk());
  } else {
    t.fail("pragma: journal_mode=WAL answers wal", "it did not run");
  }
  t.ok("pragma: synchronous=NORMAL", db.exec("PRAGMA synchronous=NORMAL").isOk());
  t.ok("exec: a table in the file", db.exec("DROP TABLE IF EXISTS f; CREATE TABLE f (x)").isOk());
  t.ok("exec: a row in the file", db.exec("INSERT INTO f VALUES (1)").isOk());
  t.ok("close: the file", db.close().isOk());
  const again = openDatabase(path, OPEN_READWRITE);
  if (again.isErr()) {
    t.fail("open: the file again", again.error.message);
  } else {
    const kept = again.value.prepare("PRAGMA journal_mode");
    if (kept.isOk() && kept.value.step().isOk()) {
      const answer = kept.value.columnText(0);
      t.eqStr("pragma: WAL outlives the connection", answer === null ? "<null>" : answer, "wal");
      t.ok("finalize: the second pragma", kept.value.finalize().isOk());
    } else {
      t.fail("pragma: WAL outlives the connection", "it did not run");
    }
    const row = again.value.prepare("SELECT x FROM f");
    if (row.isOk() && row.value.step().isOk()) {
      t.eqI64("select: the row outlives the connection", row.value.columnI64(0), toI64(1));
      t.ok("finalize: the select", row.value.finalize().isOk());
    } else {
      t.fail("select: the row outlives the connection", "it did not run");
    }
    t.ok("close: the file again", again.value.close().isOk());
  }
  for (const file of [path, `${path}-wal`, `${path}-shm`]) {
    unlinkSync(file).isOk();
  }
  t.ok("the file database is removed", readBytesSync(path).isErr());
};

/** One statement prepared once and run 1,000 times, rebound each time. */
const reuses = (t: Suite, db: Database): void => {
  t.ok("exec: the reuse table", db.exec("CREATE TABLE r (k INTEGER PRIMARY KEY, v TEXT)").isOk());
  const p = db.prepare("INSERT INTO r (k, v) VALUES (?1, ?2) ON CONFLICT DO NOTHING");
  if (p.isErr()) {
    t.fail("prepare: the reused INSERT", p.error.message);
    return;
  }
  const ins = p.value;
  const text: u8[] = [97, 98, 99, 100];
  let failures: i32 = 0;
  // Measured inside each pass, as in `flat`: a pass's arena is rewound when
  // it ends.
  let grew: i32 = 0;
  for (let i: i32 = 0; i < 1000; i++) {
    const before: i64 = Arena.used();
    const bound = ins.bindI64(1, toI64(i)).isOk() && ins.bindTextBytes(2, text, i % 4, 1).isOk();
    const stepped = ins.step();
    if (!bound || stepped.isErr() || stepped.value || ins.reset().isErr()) {
      failures += 1;
    }
    if (Arena.used() !== before) {
      grew += 1;
    }
  }
  t.eqI32("reset and rebind: 1,000 inserts", failures, 0);
  t.eqI32("reset and rebind: no pass of 1,000 bumps the arena", grew, 0);
  t.ok("bindI64: a key already there", ins.bindI64(1, toI64(7)).isOk());
  t.ok("step: ON CONFLICT DO NOTHING", ins.step().isOk());
  t.eqI64("changes: DO NOTHING changed nothing", db.changes(), toI64(0));
  t.ok("finalize: the reused INSERT", ins.finalize().isOk());
  const count = db.prepare("SELECT count(*), sum(k) FROM r WHERE v = 'b'");
  if (count.isOk() && count.value.step().isOk()) {
    t.eqI64("columnI64: every fourth row is b", count.value.columnI64(0), toI64(250));
    t.eqI64("columnI64: their keys", count.value.columnI64(1), toI64(124750));
    t.ok("finalize: the count", count.value.finalize().isOk());
  } else {
    t.fail("columnI64: every fourth row is b", "the count did not run");
  }
};

/** 100,000 rows stepped and read into one buffer, and no pass bumps `Arena.used()`. */
const flat = (t: Suite, db: Database): void => {
  const p = db.prepare(
    "WITH RECURSIVE n(i) AS (VALUES (1) UNION ALL SELECT i + 1 FROM n WHERE i < 100000) SELECT i, 'row ' || i, i * 0.5 FROM n"
  );
  if (p.isErr()) {
    t.fail("prepare: 100,000 rows", p.error.message);
    return;
  }
  const q = p.value;
  const buf: u8[] = new Array<u8>(32);
  let sum: i64 = 0;
  let bytes: i64 = 0;
  let half: f64 = 0;
  let done = false;
  // Each pass rewinds its own arena when it ends, so the measure is taken
  // inside the pass: what its step and reads bumped before the rewind.
  let grew: i32 = 0;
  for (;;) {
    const before: i64 = Arena.used();
    const r = q.step();
    if (r.isErr() || !r.value) {
      done = r.isOk();
      break;
    }
    sum += q.columnI64(0);
    const got = q.columnInto(1, buf, 0);
    if (got.isOk()) {
      bytes += toI64(got.value);
    }
    half += q.columnF64(2);
    if (Arena.used() !== before) {
      grew += 1;
    }
  }
  t.eqI32("step: no pass of 100,000 bumps the arena", grew, 0);
  t.ok("step: the rows end in DONE", done);
  const ids: i64 = 5000050000;
  t.eqI64("columnI64: 100,000 rows", sum, ids);
  t.eqI64("columnInto: their text", bytes, toI64(888895));
  t.eqF64("columnF64: their halves", half, toF64(2500025000));
  t.ok("finalize: 100,000 rows", q.finalize().isOk());
};

// A UTF-16 database keeps its text as UTF-16, which the adapter leaves to
// SQLite to convert: columnInto copies the UTF-8 bytes, never the stored ones.
const utf16 = (t: Suite): void => {
  const opened = openDatabase(":memory:", OPEN_READWRITE | OPEN_CREATE);
  if (opened.isErr()) {
    t.fail("open: a UTF-16 database", opened.error.message);
    return;
  }
  const db = opened.value;
  t.ok("pragma: encoding UTF-16le", db.exec("PRAGMA encoding = 'UTF-16le'").isOk());
  t.ok("exec: a UTF-16 table", db.exec("CREATE TABLE w (s TEXT); INSERT INTO w VALUES ('h\u00e9')").isOk());
  const q = db.prepare("SELECT s FROM w").expect("prepare a UTF-16 read");
  const row = q.step();
  t.ok("step: a UTF-16 row", row.isOk() && row.value);
  const buf: u8[] = [0, 0, 0, 0, 0, 0];
  const got = q.columnInto(0, buf, 0);
  t.ok("columnInto: UTF-16 text answers its UTF-8 length", got.isOk() && got.value === 3);
  t.eqStr("columnInto: its UTF-8 bytes", String.fromBytes(buf, 0, 3), "h\u00e9");
  t.ok("finalize: the UTF-16 read", q.finalize().isOk());
  t.ok("close: the UTF-16 database", db.close().isOk());
};

export const main = (): i32 => {
  const t = new Suite("std_sqlite");
  opens(t);
  const opened = openDatabase(":memory:", OPEN_READWRITE | OPEN_CREATE);
  if (opened.isErr()) {
    t.fail("open", opened.error.message);
    return t.done();
  }
  const db = opened.value;
  files(t);
  reuses(t, db);
  flat(t, db);
  execs(t, db);
  binds(t, db);
  reads(t, db);
  utf16(t);
  return t.done();
};
