// SQLite's expression depth limit (`SQLITE_MAX_EXPR_DEPTH`, scripts/build.sh)
// holds for the SQL in a database file's schema as for a statement's own.
// `writeFile` makes each file through an ordinary schema, whose stored text
// `PRAGMA writable_schema` then replaces, so nothing has parsed that text when
// `read` opens the file. The stack is 256 KiB (`ulimit`): a schema just under
// the limit is read on it, and one past the limit answers SQLite's error.
import { OPEN_CREATE, OPEN_READWRITE, Database, openDatabase } from "nish/sqlite";
import { Suite } from "nish/testing";
import { unlinkSync } from "nish:fs";

const PATH: string = "build/test/std_sqlite_expr_depth.db";
const MALFORMED: string =
  "error 11: malformed database schema (o) - Expression tree is too large (maximum depth 100)";
const TOO_DEEP: string = "error 1: Expression tree is too large (maximum depth 100)";
const TOO_NESTED: string = "error 1: VIEWs and/or subqueries nested too deep";

const remove = (): void => {
  unlinkSync(PATH).isOk();
  unlinkSync(`${PATH}-journal`).isOk();
};

/** `a+1+1…`, `depth` levels deep: the column is one and each `+` adds one. */
const sum = (depth: i32): string => {
  const terms: string[] = ["a"];
  for (let i = 1; i < depth; i++) terms.push("1");
  return terms.join("+");
};

/** `count` scalar subqueries, each directly inside the last. */
const nested = (count: i32): string => {
  const open: string[] = [];
  const close: string[] = [];
  for (let i = 0; i < count; i++) {
    open.push("(SELECT ");
    close.push(")");
  }
  return `SELECT ${open.join("")}1${close.join("")}`;
};

/** A statement that reads one common table expression `count` times. */
const readTimes = (count: i32): string => {
  const arms: string[] = [];
  for (let i = 0; i < count; i++) arms.push("SELECT a FROM c");
  return `WITH c AS (SELECT a FROM t) ${arms.join(" UNION ALL ")}`;
};

/** `sql` run on a new connection to the file: "ok", or the error it answers. */
const run = (sql: string): string => {
  const opened = openDatabase(PATH, OPEN_READWRITE | OPEN_CREATE);
  if (opened.isErr()) return `open: ${opened.error.message}`;
  const db = opened.value;
  const done = db.exec(sql);
  const answer = done.isErr() ? `error ${done.error}: ${db.error(done.error).message}` : "ok";
  return db.close().isOk() ? answer : `${answer}; close failed`;
};

/** Makes the file, with `stored` as the schema text of `o` in place of `create`. */
const writeFile = (create: string, stored: string): string => {
  remove();
  return run(
    `CREATE TABLE t (a); INSERT INTO t VALUES (1); ${create}; PRAGMA writable_schema=ON;` +
      `UPDATE sqlite_schema SET sql = '${stored}' WHERE name = 'o'`
  );
};

/** The first column of the first row of `sql`, or the error it answers. */
const first = (db: Database, sql: string): string => {
  const p = db.prepare(sql);
  if (p.isErr()) return `error ${p.error.code}: ${p.error.message}`;
  const step = p.value.step();
  if (step.isErr()) return `error ${step.error}: ${p.value.error(step.error).message}`;
  return step.value ? (p.value.columnText(0) ?? "NULL") : "no row";
};

/** The first column of the first row `sql` answers on a new connection to the file, or the error. */
const ask = (sql: string): string => {
  const opened = openDatabase(PATH, OPEN_READWRITE);
  if (opened.isErr()) return `open: ${opened.error.message}`;
  const db = opened.value;
  const answer = first(db, sql);
  return db.close().isOk() ? answer : `${answer}; close failed`;
};

/** Checks what `sql` and `PRAGMA quick_check` each answer. */
const read = (t: Suite, name: string, sql: string, want: string, check: string): void => {
  t.eqStr(`${name}: ${sql}`, ask(sql), want);
  t.eqStr(`${name}: PRAGMA quick_check`, ask("PRAGMA quick_check"), check);
};

export const main = (): i32 => {
  const t = new Suite("std_sqlite_expr_depth");
  for (const depth of [99, 101, 200000]) {
    const deep = sum(depth);
    const under = depth < 100;
    const check = under ? "ok" : MALFORMED;

    const view = `a view ${depth} deep`;
    t.eqStr(view, writeFile("CREATE VIEW o AS SELECT a FROM t", `CREATE VIEW o AS SELECT ${deep} AS a FROM t`), "ok");
    read(t, view, "SELECT a FROM o", under ? `${depth}` : MALFORMED, check);

    const index = `a partial index ${depth} deep`;
    t.eqStr(index, writeFile("CREATE INDEX o ON t (a) WHERE a", `CREATE INDEX o ON t (a) WHERE ${deep}`), "ok");
    read(t, index, "SELECT a FROM t", under ? "1" : MALFORMED, check);

    const column = `a generated column ${depth} deep`;
    const table = "CREATE TABLE o (a, b AS (a)); INSERT INTO o VALUES (1)";
    t.eqStr(column, writeFile(table, `CREATE TABLE o (a, b AS (${deep}))`), "ok");
    read(t, column, "SELECT b FROM o", under ? `${depth}` : MALFORMED, check);

    const own = under ? "ok" : TOO_DEEP;
    t.eqStr(`a statement ${depth} deep`, run(`SELECT ${deep} FROM t`), own);
  }

  // Views that select from views: each is shallow, and expanding them nests.
  const views: string[] = ["CREATE TABLE t (a); INSERT INTO t VALUES (1); CREATE VIEW v1 AS SELECT a FROM t"];
  for (let i = 2; i <= 100; i++) views.push(`CREATE VIEW v${i} AS SELECT a FROM v${i - 1}`);
  remove();
  t.eqStr("100 nested views", run(views.join(";")), "ok");
  t.eqStr("99 nested views: SELECT a FROM v99", ask("SELECT a FROM v99"), "1");
  read(t, "100 nested views", "SELECT a FROM v100", TOO_NESTED, "ok");

  // The same limit counts a subquery's depth in every expression around it, and
  // the tables a statement has opened when it reads a common table expression.
  t.eqStr("12 nested scalar subqueries", run(nested(12)), "ok");
  t.eqStr("13 nested scalar subqueries", run(nested(13)), TOO_DEEP);
  t.eqStr("a common table expression read 50 times", run(readTimes(50)), "ok");
  t.eqStr("a common table expression read 51 times", run(readTimes(51)), TOO_NESTED);
  remove();
  return t.done();
};
