// SQL functions written in Nish: `Database.createFunction`, `stepWith` and
// `FunctionCall`. Every argument reader and every result setter, each refusal
// with its code and message, a dispatcher that calls back into the module, and
// what the schema of a file may not do. A dispatcher captures
// nothing, so a test that needs a value inside one passes it as a SQL argument.
import { Suite } from "nish/testing";
import {
  OPEN_CREATE,
  OPEN_MEMORY,
  OPEN_READWRITE,
  SEEK_GE,
  SQLITE_BLOB,
  SQLITE_BUSY,
  SQLITE_CONSTRAINT,
  SQLITE_ERROR,
  SQLITE_FLOAT,
  SQLITE_INTEGER,
  SQLITE_MISUSE,
  SQLITE_NULL,
  SQLITE_TEXT,
  Cursor,
  Database,
  FunctionCall,
  Statement,
  openDatabase,
  stepWith,
} from "nish/sqlite";
import { wrappingMul } from "nish:unsafe";

const DOUBLE: i32 = 1;
const DESCRIBE: i32 = 2;
const RESULT: i32 = 3;
const REENTER: i32 = 4;
const SLUG: i32 = 5;
const COUNT: i32 = 6;
const MINUS: i32 = -7;
const KEEP: i32 = 8;
const LATE: i32 = 9;
const INTO: i32 = 10;

/** `ok` or the code of a result, for a line of codes. */
const code = (r: Result<boolean, i32>): string => (r.isErr() ? `${r.error}` : "ok");
const codeOfVoid = (r: Result<void, i32>): string => (r.isErr() ? `${r.error}` : "ok");
const codeOfLength = (r: Result<i32, i32>): string => (r.isErr() ? `e${r.error}` : `${r.value}`);

/** Every reader on every argument, as text. */
const describe = (f: FunctionCall): void => {
  const parts: string[] = [`${f.argCount()}`];
  for (let i = -1; i <= f.argCount(); i++) {
    parts.push(`${f.argType(i)} ${f.argI64(i)} ${f.argF64(i)} ${f.argText(i) ?? "null"}`);
  }
  f.resultText(parts.join("|"));
};

/** Copies argument 0 into a buffer of 8 bytes at argument 1, and says what happened. */
const into = (f: FunctionCall): void => {
  const buf: u8[] = [0, 0, 0, 0, 0, 0, 0, 0];
  const type = f.argType(0);
  const n = f.argInto(0, buf, toI32(f.argI64(1)));
  const parts: string[] = [codeOfLength(n)];
  for (let i = 0; i < buf.length; i++) {
    parts.push(`${buf[i]}`);
  }
  parts.push(codeOfLength(f.argInto(9, buf, 0)));
  parts.push(codeOfLength(f.argInto(-1, buf, 0)));
  if (f.argType(0) !== type) {
    parts.push("the type changed");
  }
  f.resultText(parts.join(" "));
};

/** Sets the result argument 0 names. */
const result = (f: FunctionCall): void => {
  const bytes: u8[] = [97, 0, 98, 99];
  switch (toI32(f.argI64(0))) {
    case 0:
      break;
    case 1:
      f.resultI64(-9223372036854775807);
      break;
    case 2:
      f.resultF64(f.argF64(1));
      break;
    case 3:
      f.resultText("h\u00e9llo");
      break;
    case 4:
      f.resultTextBytes(bytes, 0, 4);
      break;
    case 5:
      f.resultBlob(bytes, 1, 3);
      break;
    case 6:
      f.resultText("set");
      f.resultNull();
      break;
    case 7:
      f.resultError("no such rule");
      break;
    case 8:
      f.resultText("a\u0000b");
      break;
    case 9:
      f.resultTextBytes(bytes, 2, 3);
      break;
    case 10:
      f.resultBlob(bytes, -1, 1);
      break;
    case 11:
      f.resultBlob(bytes, 1, -1);
      break;
    case 12:
      // The first failure stands: no setter after it changes the message.
      f.resultText("earlier");
      f.resultError("first");
      f.resultError("second");
      f.resultI64(1);
      f.resultF64(1);
      f.resultText("later");
      f.resultText("later\u0000");
      f.resultBlob(bytes, 0, 4);
      f.resultBlob(bytes, 0, 9);
      f.resultNull();
      break;
    case 13:
      f.resultTextBytes(bytes, 4, 0);
      break;
    case 14:
      f.resultBlob([], 0, 0);
      break;
    case 15:
      f.resultText("");
      break;
    case 16:
      f.resultI64(1);
      f.resultText("last");
      break;
    case 17:
      f.resultText("earlier");
      f.resultText("a\u0000b");
      break;
    case 18:
      f.resultText("earlier");
      f.resultError("a\u0000b");
      break;
    case 19:
      f.resultTextBytes(bytes, 1, -1);
      break;
    default:
      f.resultError(`unknown ${f.argI64(0)}`);
  }
};

/** Doubles, and nothing else: what a nested step would run if one could. */
const inner = (call: i32): void => {
  const f = new FunctionCall(call);
  f.resultI64(-1);
};

/** Tries every way back into the module; argument 0 is a connection's handle, 1 and 2 statements'. */
const reenter = (f: FunctionCall): void => {
  const db = new Database(toI32(f.argI64(0)));
  const running = new Statement(toI32(f.argI64(1)));
  const other = new Statement(toI32(f.argI64(2)));
  const cursor = new Cursor(toI32(f.argI64(3)));
  const parts: string[] = [`step ${code(running.step())} ${code(other.step())}`];
  parts.push(`with ${code(stepWith(running, inner))} ${code(stepWith(other, inner))}`);
  parts.push(`reset ${codeOfVoid(running.reset())} finalize ${codeOfVoid(running.finalize())}`);
  const prepared = db.prepare("SELECT 1");
  parts.push(`prepare ${prepared.isErr() ? prepared.error.code : 0}`);
  parts.push(`exec ${codeOfVoid(db.exec("DROP TABLE t"))} close ${codeOfVoid(db.close())}`);
  const opened = openDatabase(":memory:", OPEN_READWRITE | OPEN_CREATE | OPEN_MEMORY);
  parts.push(`open ${opened.isErr() ? opened.error.code : 0}`);
  parts.push(`create ${codeOfVoid(db.createFunction(DOUBLE, "double", 1, true))}`);
  parts.push(`bind ${codeOfVoid(other.bindI64(1, 1))} column ${other.columnI64(0)}`);
  parts.push(`clear ${codeOfVoid(other.clearBindings())} error ${other.error(SQLITE_ERROR).message}`);
  parts.push(`read ${codeOfVoid(db.beginRead())} ${codeOfVoid(db.endRead())}`);
  parts.push(`rowid ${db.lastInsertRowid()} changes ${db.changes()} error ${db.error(SQLITE_ERROR).message}`);
  const second = db.openCursor("t", "id");
  parts.push(`open cursor ${second.isErr() ? second.error.code : 0}`);
  const buf: u8[] = new Array<u8>(64);
  const longs: i64[] = [0, 0, 0, 0];
  parts.push(`cursor ${code(cursor.first())} ${code(cursor.next())} ${code(cursor.seekRowid(2))}`);
  parts.push(`key ${codeOfVoid(cursor.keyReset())} ${code(cursor.seek(SEEK_GE))}`);
  parts.push(`count ${codeOfLength(cursor.countRange(1, 2, longs))} record ${codeOfLength(cursor.record(buf))}`);
  parts.push(`row ${codeOfLength(cursor.readRow(longs, [0, 0, 0, 0, 0, 0, 0, 0], buf))} rowid ${cursor.rowid()}`);
  parts.push(`close ${codeOfVoid(cursor.close())}`);
  // The call is still this one after all of that.
  parts.push(`args ${f.argCount()} id ${f.id()}`);
  f.resultText(parts.join(" "));
};

/** Lower-cases argument 0 and turns each space into a `-`, over its bytes. */
const slug = (f: FunctionCall): void => {
  const buf: u8[] = new Array<u8>(64);
  const n = f.argInto(0, buf, 0).unwrapOr(0);
  if (n > buf.length) {
    f.resultError("too long");
    return;
  }
  for (let i = 0; i < n; i++) {
    const c = buf[i];
    buf[i] = c === 32 ? 45 : c >= 65 && c <= 90 ? c + 32 : c;
  }
  f.resultTextBytes(buf, 0, n);
};

/** The program's one dispatcher. */
const dispatch = (call: i32): void => {
  const f = new FunctionCall(call);
  switch (f.id()) {
    case DOUBLE:
      f.resultI64(wrappingMul(f.argI64(0), 2));
      break;
    case DESCRIBE:
      describe(f);
      break;
    case RESULT:
      result(f);
      break;
    case REENTER:
      reenter(f);
      break;
    case SLUG:
      slug(f);
      break;
    case COUNT:
    case MINUS:
      f.resultText(`id ${f.id()} args ${f.argCount()}`);
      break;
    case KEEP:
      f.resultI64(toI64(call));
      break;
    case LATE: {
      // A call that has returned: its setters do nothing and its readers
      // answer as for an argument that is not there.
      const old = new FunctionCall(toI32(f.argI64(0)));
      const buf: u8[] = [7];
      f.resultText("mine");
      old.resultText("theirs");
      old.resultI64(1);
      old.resultF64(1);
      old.resultNull();
      old.resultText("\u0000");
      old.resultBlob(buf, 0, 1);
      old.resultBlob(buf, 0, 9);
      old.resultError("theirs");
      const seen = `${old.id()} ${old.argCount()} ${old.argType(0)} ${old.argI64(0)} ${old.argF64(0)}`;
      if (seen !== `0 0 ${SQLITE_NULL} 0 0` || old.argText(0) !== null) {
        f.resultText(seen);
      }
      if (codeOfLength(old.argInto(0, buf, 0)) !== `e${SQLITE_MISUSE}` || buf[0] !== 7) {
        f.resultText("argInto");
      }
      break;
    }
    case INTO:
      into(f);
      break;
    default:
      f.resultError(`no function ${f.id()}`);
  }
};

const open = (): Database => openDatabase(":memory:", OPEN_READWRITE | OPEN_CREATE | OPEN_MEMORY).expect("open");

/** A connection with every function of this file registered. */
const openAll = (): Database => {
  const db = open();
  db.createFunction(DOUBLE, "double", 1, true).expect("double");
  db.createFunction(DESCRIBE, "describe", -1, true).expect("describe");
  db.createFunction(RESULT, "result", -1, false).expect("result");
  db.createFunction(REENTER, "reenter", 4, false).expect("reenter");
  db.createFunction(SLUG, "slug", 1, true).expect("slug");
  db.createFunction(KEEP, "keep", 0, false).expect("keep");
  db.createFunction(LATE, "late", 1, false).expect("late");
  db.createFunction(INTO, "into_", 2, false).expect("into_");
  return db;
};

/** The first column of a query's first row as text, or the failure's code and message. */
const answer = (db: Database, sql: string): string => {
  const prepared = db.prepare(sql);
  if (prepared.isErr()) {
    return `prepare ${prepared.error.code}: ${prepared.error.message}`;
  }
  const q = prepared.value;
  const row = stepWith(q, dispatch);
  let said = "no row";
  if (row.isErr()) {
    said = `${row.error}: ${q.error(row.error).message}`;
  } else if (row.value) {
    said = q.columnText(0) ?? "null";
  }
  q.finalize().isOk();
  return said;
};

const readers = (t: Suite, db: Database): void => {
  t.eqStr("no arguments", answer(db, "SELECT describe()"), `0|${SQLITE_NULL} 0 0 null|${SQLITE_NULL} 0 0 null`);
  t.eqStr(
    "every type, and one past each end",
    answer(db, "SELECT describe(-5, 2.5, '7up', x'3432', NULL)"),
    `5|${SQLITE_NULL} 0 0 null|${SQLITE_INTEGER} -5 -5 -5|${SQLITE_FLOAT} 2 2.5 2.5|${SQLITE_TEXT} 7 7 7up` +
      `|${SQLITE_BLOB} 42 42 42|${SQLITE_NULL} 0 0 null|${SQLITE_NULL} 0 0 null`
  );
  t.eqStr("argText stops at a NUL", answer(db, "SELECT describe('a' || char(0) || 'b')"), "1|5 0 0 null|3 0 0 a|5 0 0 null");
  t.eqStr("argInto text", answer(db, "SELECT into_('abc', 2)"), "3 0 0 97 98 99 0 0 0 e25 e25");
  t.eqStr("argInto a NUL", answer(db, "SELECT into_('a' || char(0) || 'b', 0)"), "3 97 0 98 0 0 0 0 0 e25 e25");
  t.eqStr("argInto a blob to the end", answer(db, "SELECT into_(x'ff00fe', 5)"), "3 0 0 0 0 0 255 0 254 e25 e25");
  t.eqStr("argInto a number", answer(db, "SELECT into_(-12, 0)"), "3 45 49 50 0 0 0 0 0 e25 e25");
  t.eqStr("argInto NULL", answer(db, "SELECT into_(NULL, 0)"), "0 0 0 0 0 0 0 0 0 e25 e25");
  t.eqStr("argInto an empty blob at the end", answer(db, "SELECT into_(x'', 8)"), "0 0 0 0 0 0 0 0 0 e25 e25");
  t.eqStr("argInto too long writes nothing", answer(db, "SELECT into_('abc', 6)"), "3 0 0 0 0 0 0 0 0 e25 e25");
  t.eqStr("argInto below the buffer", answer(db, "SELECT into_('abc', -1)"), "e21 0 0 0 0 0 0 0 0 e25 e25");
  t.eqStr("argInto past the buffer", answer(db, "SELECT into_('', 9)"), "e21 0 0 0 0 0 0 0 0 e25 e25");
};

const results = (t: Suite, db: Database): void => {
  const typed = (n: i32, rest: string): string => `SELECT typeof(r) || ' ' || quote(r) FROM (SELECT result(${n}${rest}) AS r)`;
  t.eqStr("nothing set is NULL", answer(db, "SELECT quote(result(0))"), "NULL");
  t.eqStr("an integer", answer(db, "SELECT quote(result(1))"), "-9223372036854775807");
  t.eqStr("a float", answer(db, "SELECT quote(result(2, 2.5))"), "2.5");
  t.eqStr("a whole float stays one", answer(db, "SELECT typeof(result(2, 2.0))"), "real");
  t.eqStr("an infinity", answer(db, "SELECT quote(result(2, 9e999))"), "9.0e+999");
  t.eqStr("text", answer(db, "SELECT quote(result(3))"), "'h\u00e9llo'");
  t.eqStr("text is counted in characters", answer(db, "SELECT length(result(3))"), "5");
  t.eqStr("text bytes with a NUL", answer(db, "SELECT typeof(result(4)) || hex(result(4))"), "text61006263");
  t.eqStr("a blob", answer(db, "SELECT quote(result(5))"), "X'006263'");
  t.eqStr("NULL over a value", answer(db, "SELECT quote(result(6))"), "NULL");
  t.eqStr("empty text bytes", answer(db, "SELECT quote(result(13))"), "''");
  t.eqStr("an empty blob", answer(db, "SELECT quote(result(14))"), "X''");
  t.eqStr("empty text", answer(db, "SELECT quote(result(15))"), "''");
  t.eqStr("the last value set", answer(db, "SELECT quote(result(16))"), "'last'");
  t.eqStr("through a subquery", answer(db, typed(5, "")), "blob X'006263'");
};

const failures = (t: Suite, db: Database): void => {
  const misuse = `${SQLITE_MISUSE}: bad parameter or other API misuse`;
  t.eqStr("an error", answer(db, "SELECT result(7)"), `${SQLITE_ERROR}: no such rule`);
  t.eqStr("text with a NUL", answer(db, "SELECT result(8)"), misuse);
  t.eqStr("text with a NUL over a value", answer(db, "SELECT result(17)"), misuse);
  t.eqStr("a message with a NUL over a value", answer(db, "SELECT result(18)"), misuse);
  t.eqStr("a window past the buffer", answer(db, "SELECT result(9)"), misuse);
  t.eqStr("a window before the buffer", answer(db, "SELECT result(10)"), misuse);
  t.eqStr("a window of negative length", answer(db, "SELECT result(11)"), misuse);
  t.eqStr("a text window of negative length", answer(db, "SELECT result(19)"), misuse);
  t.eqStr("the first failure stands", answer(db, "SELECT result(12)"), `${SQLITE_ERROR}: first`);
  t.eqStr(
    "too few arguments",
    answer(db, "SELECT double()"),
    `prepare ${SQLITE_ERROR}: wrong number of arguments to function double()`
  );
  t.eqStr(
    "too many arguments",
    answer(db, "SELECT double(1, 2)"),
    `prepare ${SQLITE_ERROR}: wrong number of arguments to function double()`
  );
};

/** A plain `step` and an `exec` that reach a function, before and after a `stepWith`. */
const plain = (t: Suite, db: Database): void => {
  const need = "a statement that calls a function of the program needs stepWith";
  t.eqStr("exec fails", codeOfVoid(db.exec("SELECT double(1)")), `${SQLITE_ERROR}`);
  t.eqStr("exec: its message", db.error(SQLITE_ERROR).message, need);
  const q = db.prepare("SELECT double(value) FROM json_each('[1,2,3]')").expect("prepare");
  t.eqStr("step fails", code(q.step()), `${SQLITE_ERROR}`);
  t.eqStr("step: its message", q.error(SQLITE_ERROR).message, need);
  q.reset().isOk();
  t.ok("stepWith answers after it", stepWith(q, dispatch).unwrapOr(false));
  t.eqI64("the first row", q.columnI64(0), 2);
  t.eqStr("a plain step of the second row fails", code(q.step()), `${SQLITE_ERROR}`);
  t.eqStr("its message too", q.error(SQLITE_ERROR).message, need);
  q.reset().isOk();
  // Each step may lend another dispatcher.
  t.ok("a first dispatcher", stepWith(q, inner).unwrapOr(false));
  t.eqI64("its answer", q.columnI64(0), -1);
  t.ok("a second dispatcher", stepWith(q, dispatch).unwrapOr(false));
  t.eqI64("its answer for the second row", q.columnI64(0), 4);
  t.ok("to the end", stepWith(q, dispatch).unwrapOr(false) && !stepWith(q, dispatch).unwrapOr(true));
  t.ok("finalize", q.finalize().isOk());
  t.eqStr("stepWith on a finalized statement", code(stepWith(q, dispatch)), `${SQLITE_MISUSE}`);
  const none = db.prepare("SELECT 7").expect("prepare");
  t.ok("stepWith with no function called", stepWith(none, dispatch).unwrapOr(false));
  t.eqI64("its row", none.columnI64(0), 7);
  t.ok("its end", !none.step().unwrapOr(true));
  none.finalize().isOk();
};

const registering = (t: Suite): void => {
  const db = open();
  const letters: string[] = [];
  for (let i = 0; i < 255; i++) {
    letters.push("n");
  }
  const name255 = letters.join("");
  t.eqStr("a name of 255 bytes", codeOfVoid(db.createFunction(COUNT, name255, 0, true)), "ok");
  t.eqStr("and its call", answer(db, `SELECT ${name255}()`), "id 6 args 0");
  t.eqStr("a name of 256 bytes", codeOfVoid(db.createFunction(COUNT, `${name255}n`, 0, true)), "21");
  t.eqStr("a name with a NUL", codeOfVoid(db.createFunction(COUNT, "a\u0000b", 0, true)), "21");
  t.ok("registers nothing", answer(db, "SELECT a()").startsWith("prepare 1: no such function: a"));
  t.eqStr("args -2", codeOfVoid(db.createFunction(COUNT, "f", -2, true)), "21");
  t.eqStr("args past the limit", codeOfVoid(db.createFunction(COUNT, "f", 100000, true)), "21");
  t.eqStr("args past an i16", codeOfVoid(db.createFunction(COUNT, "f", 65537, true)), "21");
  t.eqStr("not registered yet", answer(db, "SELECT f()"), "prepare 1: no such function: f");
  // One name with two numbers of arguments is two functions, and -1 takes the rest.
  t.eqStr("one argument", codeOfVoid(db.createFunction(COUNT, "f", 1, true)), "ok");
  t.eqStr("two arguments", codeOfVoid(db.createFunction(MINUS, "f", 2, true)), "ok");
  t.eqStr("the first", answer(db, "SELECT f(1)"), "id 6 args 1");
  t.eqStr("the second", answer(db, "SELECT F(1, 2)"), "id -7 args 2");
  t.eqStr("neither", answer(db, "SELECT f()"), "prepare 1: wrong number of arguments to function f()");
  // The same name and number again replaces the first, for a prepared statement too.
  const q = db.prepare("SELECT f(?1)").expect("prepare");
  t.ok("before", stepWith(q, dispatch).unwrapOr(false));
  t.eqStr("replacing while a statement runs", codeOfVoid(db.createFunction(DOUBLE, "f", 1, true)), `${SQLITE_BUSY}`);
  t.eqStr("a new name while a statement runs", codeOfVoid(db.createFunction(DOUBLE, "g", 1, true)), `${SQLITE_BUSY}`);
  t.contains("its message", db.error(SQLITE_BUSY).message, "due to active statements");
  t.eqStr("and it is not registered", answer(db, "SELECT g(1)"), "prepare 1: no such function: g");
  q.reset().isOk();
  t.eqStr("replacing after it", codeOfVoid(db.createFunction(DOUBLE, "f", 1, true)), "ok");
  q.bindI64(1, 21).isOk();
  t.ok("after", stepWith(q, dispatch).unwrapOr(false));
  t.eqI64("the new function", q.columnI64(0), 42);
  q.finalize().isOk();
  // A built-in's name, on this connection only.
  t.eqStr("a built-in", answer(db, "SELECT abs(-4)"), "4");
  t.eqStr("replaced", codeOfVoid(db.createFunction(DOUBLE, "abs", 1, true)), "ok");
  t.eqStr("answers the new one", answer(db, "SELECT abs(-4)"), "-8");
  const second = open();
  t.eqStr("another connection keeps it", answer(second, "SELECT abs(-4)"), "4");
  t.eqStr("and has no f", answer(second, "SELECT f(1)"), "prepare 1: no such function: f");
  t.ok("close", second.close().isOk() && db.close().isOk());
  t.eqStr("a closed connection", codeOfVoid(db.createFunction(DOUBLE, "f", 1, true)), "21");
};

/** SQLITE_DETERMINISTIC: a call with constant arguments is made once, not once for each row. */
const determinism = (t: Suite): void => {
  const db = open();
  db.createFunction(KEEP, "once", 0, true).expect("once");
  db.createFunction(KEEP, "each", 0, false).expect("each");
  const distinct = (f: string): string =>
    answer(db, `SELECT count(DISTINCT n) FROM (SELECT ${f}() AS n FROM json_each('[1,2,3,4]') LIMIT 4)`);
  t.eqStr("deterministic", distinct("once"), "1");
  t.eqStr("not deterministic", distinct("each"), "4");
  t.ok("close", db.close().isOk());
};

/** SQLITE_DIRECTONLY: nothing in the schema calls a function of the program. */
const schema = (t: Suite, db: Database): void => {
  db.exec(
    "CREATE TABLE t (id INTEGER PRIMARY KEY, name TEXT, slug TEXT, UNIQUE (slug));" +
      "INSERT INTO t (name) VALUES ('Ada Lovelace'), ('Grace Hopper'), ('Mary Somerville');" +
      "CREATE VIEW v AS SELECT double(id) AS n FROM t;" +
      "CREATE TRIGGER tr AFTER DELETE ON t BEGIN UPDATE t SET name = slug(name); END;"
  ).expect("schema");
  t.eqStr("a view", answer(db, "SELECT n FROM v"), 'prepare 1: unsafe use of double()');
  t.eqStr("a trigger", answer(db, "DELETE FROM t WHERE id = 3"), 'prepare 1: unsafe use of slug()');
  db.exec("DROP TRIGGER tr").expect("drop");
  const index = db.exec("CREATE INDEX ix ON t (slug(name))");
  t.eqStr("an index", codeOfVoid(index), `${SQLITE_ERROR}`);
  t.contains("its message", db.error(SQLITE_ERROR).message, "unsafe use of slug()");
  db.exec("CREATE TABLE d (a, b DEFAULT (double(4)))").expect("a table with a default");
  t.eqStr("a column default", answer(db, "INSERT INTO d (a) VALUES (1)"), "prepare 1: unsafe use of double()");
  // A temp view is the program's own: no file holds it.
  db.exec("CREATE TEMP VIEW tv AS SELECT double(4) AS n").expect("a temp view");
  t.eqStr("a temp view", answer(db, "SELECT n FROM tv"), "8");
  // The statement itself may: in WHERE, in ORDER BY, and to write.
  t.eqStr("WHERE", answer(db, "SELECT id FROM t WHERE slug(name) = 'grace-hopper'"), "2");
  t.eqStr("ORDER BY", answer(db, "SELECT id FROM t ORDER BY slug(name) DESC"), "3");
  t.eqStr("UPDATE", answer(db, "UPDATE t SET slug = slug(name)"), "no row");
  t.eqStr("what it wrote", answer(db, "SELECT group_concat(slug) FROM t"), "ada-lovelace,grace-hopper,mary-somerville");
  // A statement that fails part way writes nothing.
  t.eqStr(
    "an UPDATE a function fails",
    answer(db, "UPDATE t SET slug = CASE id WHEN 2 THEN result(7) ELSE 'x' || id END"),
    `${SQLITE_ERROR}: no such rule`
  );
  t.eqStr("wrote nothing", answer(db, "SELECT group_concat(slug) FROM t"), "ada-lovelace,grace-hopper,mary-somerville");
  t.ok("a constraint is still its own code", answer(db, "UPDATE t SET slug = slug('X')").startsWith("2067: "));
  t.eqI32("whose family is CONSTRAINT", 2067 & 0xff, SQLITE_CONSTRAINT);
};

/** A connection whose schema, already read, holds `create` with `mark(` for each `abs(`. */
const marked = (create: string): Database => {
  const db = open();
  db.exec(`CREATE TABLE plain (a); INSERT INTO plain VALUES (1); ${create}; PRAGMA writable_schema = ON`).expect("tables");
  db.exec("UPDATE sqlite_schema SET sql = replace(sql, 'abs(', 'mark(')").expect("rename");
  db.exec("PRAGMA writable_schema = RESET").expect("reset");
  return db;
};

/** A schema that was read before the function was registered calls it no more than one read after. */
const schemaFirst = (t: Suite): void => {
  const refused = (what: string, create: string, sql: string): void => {
    const db = marked(create);
    t.eqStr(`${what}: the schema is read`, answer(db, "SELECT count(*) FROM plain"), "1");
    db.createFunction(DOUBLE, "mark", 1, true).expect("mark");
    const said = answer(db, sql);
    t.ok(`${what}: refused`, said.startsWith("prepare 11: malformed database schema ("));
    t.contains(`${what}: its message`, said, "unsafe use of mark()");
    t.ok(`${what}: close`, db.close().isOk());
  };
  refused("a CHECK", "CREATE TABLE c (a CHECK (abs(a) > 0))", "INSERT INTO c VALUES (1)");
  refused("a stored column", "CREATE TABLE g (a, b AS (abs(a)) STORED)", "INSERT INTO g (a) VALUES (1)");
  refused("a virtual column", "CREATE TABLE v (a, b AS (abs(a))); INSERT INTO v VALUES (1)", "SELECT b FROM v");
  refused("an indexed expression", "CREATE TABLE e (a); CREATE INDEX ei ON e (abs(a))", "INSERT INTO e VALUES (1)");
  refused("a partial index", "CREATE TABLE p (a); CREATE INDEX pi ON p (a) WHERE abs(a) > 0", "INSERT INTO p VALUES (1)");
  refused("REINDEX", "CREATE TABLE r (a); INSERT INTO r VALUES (1); CREATE INDEX ri ON r (abs(a))", "REINDEX");
  refused("integrity_check", "CREATE TABLE k (a CHECK (abs(a) > 0)); INSERT INTO k VALUES (1)", "PRAGMA integrity_check");
  refused("another table", "CREATE TABLE c (a CHECK (abs(a) > 0))", "SELECT a FROM plain");
  // The same for a built-in the schema uses, once the program replaces it.
  const db = open();
  db.exec("CREATE TABLE c (a CHECK (abs(a) > 0)); INSERT INTO c VALUES (-1)").expect("a CHECK on abs");
  db.createFunction(DOUBLE, "abs", 1, true).expect("abs");
  t.contains("a replaced built-in", answer(db, "SELECT a FROM c"), "unsafe use of abs()");
  t.ok("close", db.close().isOk());
};

/** Dropping the schema read so far leaves everything else on the connection as it was. */
const schemaKept = (t: Suite): void => {
  const db = open();
  db.exec("CREATE TABLE t (id INTEGER PRIMARY KEY, a); INSERT INTO t VALUES (1, 'one'), (2, 'two')").expect("t");
  db.exec("CREATE TEMP TABLE tt (a CHECK (abs(a) > 0)); INSERT INTO tt VALUES (5)").expect("a temp table");
  // A statement prepared before is prepared again by its next step, with its bindings.
  const q = db.prepare("SELECT a FROM t WHERE id = ?1").expect("prepare");
  q.bindI64(1, 2).isOk();
  db.beginRead().expect("read");
  const cursor = db.openCursor("t", "id,a").expect("cursor");
  t.ok("the cursor has a row", cursor.first().unwrapOr(false));
  t.eqStr("inside a read", codeOfVoid(db.createFunction(DOUBLE, "double", 1, true)), "ok");
  t.eqI64("the cursor keeps it", cursor.rowid(), 1);
  t.ok("and moves", cursor.next().unwrapOr(false));
  t.eqI64("to the next", cursor.rowid(), 2);
  const again = db.openCursor("t", "id,a").expect("a cursor opened after it");
  t.ok("which has a row", again.last().unwrapOr(false));
  t.ok("the end of the read", again.close().isOk() && cursor.close().isOk() && db.endRead().isOk());
  t.ok("the statement steps", q.step().unwrapOr(false));
  t.eqStr("with its binding", q.columnText(0) ?? "null", "two");
  t.ok("finalize", q.finalize().isOk());
  t.eqStr("the temp table", answer(db, "SELECT double(a) FROM tt"), "10");
  // EXPLAIN prints the compiled program without checking the schema, and an
  // INSERT's holds its table: it is compiled again, not read from what was freed.
  const explain = db.prepare("EXPLAIN INSERT INTO t (a) VALUES (9)").expect("explain");
  t.eqStr("a new name beside it", codeOfVoid(db.createFunction(DOUBLE, "fresh", 1, true)), "ok");
  let table = "none";
  while (explain.step().unwrapOr(false)) {
    if ((explain.columnText(1) ?? "") === "Insert") {
      table = explain.columnText(5) ?? "null";
    }
  }
  t.eqStr("a prepared EXPLAIN names its table", table, "t");
  explain.finalize().isOk();
  // A temp table is the program's own, so its CHECK may call the function.
  db.exec("CREATE TEMP TABLE own (a CHECK (double(a) > 0))").expect("a temp CHECK");
  t.ok("a temp CHECK calls it", answer(db, "INSERT INTO own VALUES (-1)").startsWith("275: "));
  // A table the open transaction made is seen, and gone with it.
  db.exec("BEGIN; CREATE TABLE gone (a); INSERT INTO gone VALUES (7)").expect("begin");
  t.eqStr("inside a transaction", codeOfVoid(db.createFunction(DOUBLE, "double", 1, true)), "ok");
  t.eqStr("its table", answer(db, "SELECT double(a) FROM gone"), "14");
  db.exec("ROLLBACK").expect("rollback");
  t.eqStr("after the rollback", answer(db, "SELECT a FROM gone"), "prepare 1: no such table: gone");
  t.eqStr("the others are left", answer(db, "SELECT count(*) FROM t"), "2");
  t.ok("close", db.close().isOk());
};

const FIRST: i32 = 65537;

/** The handle of the one cursor that is open, which `Cursor` keeps to itself: a slot under a generation. */
const openCursorHandle = (): i32 => {
  for (let generation: i32 = 1; generation < 100; generation++) {
    for (let slot: i32 = 1; slot < 9; slot++) {
      const handle: i32 = generation * 65536 + slot;
      if (new Cursor(handle).first().isOk()) return handle;
    }
  }
  return 0;
};

const refusedRow = (t: Suite, q: Statement, said: string): void => {
  t.ok("a row", stepWith(q, dispatch).unwrapOr(false));
  t.eqStr("every call in the dispatcher is refused", q.columnText(0) ?? "null", said);
  t.eqI64("the call after it reaches the same dispatcher", q.columnI64(1), 8);
};

const reentering = (t: Suite, db: Database): void => {
  // The first connection of the program has this handle; `reenter` is told it.
  const same = new Database(FIRST);
  t.ok("the handle is this connection's", same.exec("CREATE TABLE mark (n)").isOk());
  t.ok("seen from it", db.exec("DROP TABLE mark").isOk());
  const other = db.prepare("SELECT ?1 + 5").expect("other");
  t.ok("the other statement has a row", other.step().unwrapOr(false));
  db.beginRead().expect("read");
  const cursor = db.openCursor("t", "id,name,slug").expect("cursor");
  t.ok("the cursor has a row", cursor.first().unwrapOr(false));
  // Refused in the dispatcher below, so it has to be one that answers here.
  const open = openCursorHandle();
  const aside = db.openCursor("t", "id,name,slug").expect("cursor aside");
  t.ok("the cursor beside it has a row", aside.first().unwrapOr(false));
  t.eqI64("the cursor's handle answers outside the call", new Cursor(open).rowid(), 1);
  const q = db.prepare("SELECT reenter(?1, ?2, ?3, ?4), double(4) FROM t LIMIT 2").expect("prepare");
  q.bindI64(1, toI64(FIRST)).isOk();
  q.bindI64(2, toI64(q.handle)).isOk();
  q.bindI64(3, toI64(other.handle)).isOk();
  q.bindI64(4, toI64(open)).isOk();
  const said =
    "step 21 21 with 21 21 reset 21 finalize 21 prepare 21 exec 21 close 21 open 21 create 21 bind 21" +
    " column 0 clear 21 error bad parameter or other API misuse read 21 21 rowid 0 changes 0" +
    " error bad parameter or other API misuse open cursor 21 cursor 21 21 21 key 21 21 count e21 record e21" +
    " row e21 rowid 0 close 21 args 4 id 4";
  refusedRow(t, q, said);
  refusedRow(t, q, said);
  t.ok("the end", !stepWith(q, dispatch).unwrapOr(true));
  t.eqI64("the cursor still has its row", cursor.rowid(), 1);
  t.eqI64("the cursor beside it still has its row", aside.rowid(), 1);
  t.ok("the cursor beside it closes", aside.close().isOk());
  t.ok("and moves", cursor.next().unwrapOr(false));
  t.ok("the other statement still has its row", !other.step().unwrapOr(true));
  // Inside a record's lend no statement steps, so no function is called.
  const inLend = cursor.withRecord((record: readonly u8[]): boolean => stepWith(q, dispatch).isErr());
  t.ok("stepWith inside withRecord is refused", inLend.unwrapOr(false));
  t.ok("cursor close", cursor.close().isOk() && db.endRead().isOk());
  t.ok("finalize", q.finalize().isOk() && other.finalize().isOk());
};

const stale = (t: Suite, db: Database): void => {
  t.eqStr("a call that has returned", answer(db, "SELECT late(keep())"), "mine");
  t.eqStr("a call never made", answer(db, "SELECT late(-1)"), "mine");
  t.eqI32("its id outside any call", new FunctionCall(1).id(), 0);
  const q = db.prepare("SELECT keep()").expect("keep");
  t.ok("a call in its last step", stepWith(q, dispatch).unwrapOr(false));
  const last = new FunctionCall(toI32(q.columnI64(0)));
  t.eqStr("read after it", codeOfLength(last.argInto(0, new Array<u8>(1), 0)), `e${SQLITE_MISUSE}`);
  t.ok("finalize keep", q.finalize().isOk());
};

export const main = (): i32 => {
  const t = new Suite("std_sqlite_functions");
  const db = openAll();
  readers(t, db);
  results(t, db);
  failures(t, db);
  plain(t, db);
  registering(t);
  determinism(t);
  schema(t, db);
  schemaFirst(t);
  schemaKept(t);
  reentering(t, db);
  stale(t, db);
  t.ok("close", db.close().isOk());
  return t.done();
};
