# SQLite

`nish/sqlite` gives a program a [SQLite](https://sqlite.org/) database, in a
file or in memory. SQLite itself is compiled into the program, so there is no
library to install, and a program that does not import the module carries none
of it.

| You need | Reach for |
| --- | --- |
| a connection | [`openDatabase`](#opening-a-database) |
| SQL that returns no rows | [`exec`](#running-sql-exec) |
| one statement run many times | [`prepare`, then bind, `step` and `reset`](#prepare-once-run-many-times) |
| the rows a query returns | [`step` and the `column*` calls](#reading-rows) |
| several changes that land together | [`begin`, `commit`, `rollback`](#transactions) |
| a function of your own inside SQL | [`createFunction`, `stepWith`](#sql-functions) |
| hot reads of a table or index without SQL | [`beginRead`, `openCursor`](#reading-through-a-cursor) |
| what went wrong | [`SqliteError`](#errors) |

The reference is
[SQLite: `nish/sqlite`](../../reference/language/declarations.md#sqlite-nishsqlite).

## Opening a database

`openDatabase(path, flags)` opens the database at `path`. `flags` is
`OPEN_READONLY`, `OPEN_READWRITE`, or `OPEN_READWRITE | OPEN_CREATE` to make
the file when it is missing. The path `:memory:` is a database of its own that
lives as long as the connection. `close()` closes it.

Every call that can fail answers a `Result`, and the examples handle each
one: they test `r.isErr()` before reading `r.value`, and a function that
returns a `Result` passes a failure up with
[`orReturn()`](../language/errors.md#passing-a-failure-up). `nish/sqlite`
has no panic site left to answer for outside [`stepWith`](#sql-functions), so
the rest build as they are, without
[`--allow-panics`](cli.md#asking-what-a-program-can-do).

<!-- nish:ok -->
```ts
import { OPEN_CREATE, OPEN_READWRITE, openDatabase } from "nish/sqlite";

export const main = (): i32 => {
  const opened = openDatabase(":memory:", OPEN_READWRITE | OPEN_CREATE);
  if (opened.isErr()) {
    console.error(opened.error.message);
    return 1;
  }
  const db = opened.value;
  return db.close().isOk() ? 0 : 1;
};
```

Settings are SQL. A file database that many readers share usually wants
SQLite's write-ahead log, which `PRAGMA journal_mode=WAL` turns on and which
the file keeps; `PRAGMA synchronous=NORMAL` is the usual setting beside it.

<!-- nish:ok -->
```ts
import { OPEN_CREATE, OPEN_READWRITE, openDatabase } from "nish/sqlite";

export const main = (): i32 => {
  const opened = openDatabase("app.db", OPEN_READWRITE | OPEN_CREATE);
  if (opened.isErr()) {
    console.error(opened.error.message);
    return 1;
  }
  const db = opened.value;
  const set = db.exec("PRAGMA journal_mode=WAL; PRAGMA synchronous=NORMAL");
  if (set.isErr()) {
    console.error(db.error(set.error).message);
  }
  return db.close().isOk() && set.isOk() ? 0 : 1;
};
```

### A database only this program opens

When no other process reads the file while the program has it open, SQLite's
`unix-excl` VFS skips work the default one does for them. It locks the file
once, at the first statement, and holds the lock until the last connection
to it in this program closes.
A WAL database then keeps its index in memory, so there is no `-shm` file
beside it. Name the VFS as `openDatabase`'s third argument:

<!-- nish:ok -->
```ts
import { OPEN_CREATE, OPEN_READWRITE, openDatabase } from "nish/sqlite";

export const main = (): i32 => {
  const opened = openDatabase("app.db", OPEN_READWRITE | OPEN_CREATE, "unix-excl");
  if (opened.isErr()) {
    console.error(opened.error.message);
    return 1;
  }
  const db = opened.value;
  const set = db.exec("PRAGMA journal_mode=WAL; PRAGMA synchronous=NORMAL");
  if (set.isErr()) {
    console.error(db.error(set.error).message);
  }
  return db.close().isOk() && set.isOk() ? 0 : 1;
};
```

The argument takes `""` (the default, also spelled `"unix"`), `"unix-excl"`,
`"unix-dotfile"` or `"unix-none"`. Any other name fails the open with
`SQLITE_MISUSE`. A `file:` URI with `vfs=unix-excl`, opened with `OPEN_URI`,
does the same, and its `vfs=` wins over the argument. On Windows only `""`
and `"unix"` open: the other three are `SQLITE_MISUSE`, and a URI naming one
fails with `no such vfs` ([Cross-compiling](cross-compiling.md)).

Three things change:

- **Another process cannot use the file.** While it is open, any other process
  that reads it gets `SQLITE_BUSY`. That includes a separate checkpointer
  process, the `sqlite3` shell and a backup tool.
- **The program's connections share the lock.** The lock belongs to the
  process, so every connection the program opens to the file uses it, if it
  names `"unix-excl"` too. A `nish:threads` task cannot open a connection, so
  the second connection runs on the thread that opened the first. A connection that names another VFS
  can release the lock when it finishes, and let another process in.
- **The log is checkpointed from inside the program.** Two things can do it:
  the connection's automatic checkpoint, or a second connection on the same
  thread that runs `PRAGMA wal_checkpoint`. A `nish:threads` task cannot open a
  connection.
- **It does not work under `--profile wasi`.** The open succeeds, then the
  first statement that locks answers `SQLITE_IOERR_LOCK`.

It saves the lock calls of each short transaction. That is about two system
calls per read and six per single-statement write, and nothing inside an
explicit transaction. The figures and the reasons it is not the default are in
[the VFS decision](https://github.com/amritk/nish/blob/main/docs/sqlite-vfs.md).

## Running SQL: `exec`

`exec(sql)` runs every statement in `sql` in turn and discards any rows. It is
for schema changes, settings and one-off writes. `changes()` answers how many
rows the last `INSERT`, `UPDATE` or `DELETE` changed, and `lastInsertRowid()`
the rowid of the last row an `INSERT` made.

<!-- nish:ok -->
```ts
import { Database, OPEN_CREATE, OPEN_READWRITE, openDatabase } from "nish/sqlite";

const fill = (db: Database): Result<void, i32> => {
  db.exec("CREATE TABLE t (id INTEGER PRIMARY KEY, name TEXT)").orReturn();
  db.exec("INSERT INTO t (name) VALUES ('ada'), ('grace')").orReturn();
  console.log(`${db.changes()} rows, last id ${db.lastInsertRowid()}`);
  return Ok();
};

export const main = (): i32 => {
  const opened = openDatabase(":memory:", OPEN_READWRITE | OPEN_CREATE);
  if (opened.isErr()) {
    console.error(opened.error.message);
    return 1;
  }
  const db = opened.value;
  const done = fill(db);
  if (done.isErr()) {
    console.error(db.error(done.error).message);
  }
  return db.close().isOk() && done.isOk() ? 0 : 1;
};
```

## Prepare once, run many times

`prepare(sql)` compiles one statement into a `Statement`. Bind its
parameters, `step()` it, and `reset()` it to run it again: the statement is
compiled once however many times it runs. Parameters count from 1 (`?1`, or
the order of the `?`s), as in SQLite.

| Bind | Value |
| --- | --- |
| `bindI64(i, v)` | an integer |
| `bindF64(i, v)` | a floating-point number |
| `bindText(i, s)` | a string |
| `bindTextBytes(i, buf, off, len)` | `len` bytes of a `u8[]` from `off`, as text |
| `bindBlob(i, buf, off, len)` | the same bytes, as a blob |
| `bindNull(i)` | SQL `NULL` |

SQLite copies what it is given, so the string or array can change after the
call. `reset()` keeps the bindings; `clearBindings()` sets them all back to
`NULL`. A parameter index the statement does not have (they count from 1) answers
`SQLITE_RANGE`; an `off` and `len` that do not fit inside `buf` answer
`SQLITE_MISUSE`. A `string` passed to `bindText`, `exec`, `prepare`,
`openDatabase`, `openCursor`, `keyText` or `createFunction` that holds a NUL byte answers
`SQLITE_MISUSE` rather than cutting the SQL short; bind text with NUL bytes in
it through `bindTextBytes`.

`prepare` fails with a `SqliteError` and the calls a loop makes with a bare
code (see [Errors](#errors)), so the example below runs the loop in a helper
that answers the code, and `fill` answers a `SqliteError`: it hands on
`prepare`'s own and turns a code into one with `error(code)`. Returning
`Err(prepared.error.extendedCode)` instead would drop SQLite's message, and
the compiler refuses it
([NL2851](../../reference/diagnostics/nl2xxx.md#nl2851)).

<!-- nish:ok -->
```ts
import { Database, OPEN_CREATE, OPEN_READWRITE, SqliteError, Statement, openDatabase } from "nish/sqlite";

const insertAll = (insert: Statement): Result<void, i32> => {
  for (let n = 1; n <= 1000; n++) {
    insert.bindI64(1, toI64(n)).orReturn();
    insert.bindI64(2, toI64(n * n)).orReturn();
    insert.step().orReturn();
    insert.reset().orReturn();
  }
  return insert.finalize();
};

const fill = (db: Database): Result<void, SqliteError> => {
  const made = db.exec("CREATE TABLE squares (n INTEGER, sq INTEGER)");
  if (made.isErr()) {
    return Err(db.error(made.error));
  }
  const prepared = db.prepare("INSERT INTO squares VALUES (?1, ?2)");
  if (prepared.isErr()) {
    return Err(prepared.error);
  }
  const insert = prepared.value;
  const ran = insertAll(insert);
  return ran.isErr() ? Err(insert.error(ran.error)) : Ok();
};

export const main = (): i32 => {
  const opened = openDatabase(":memory:", OPEN_READWRITE | OPEN_CREATE);
  if (opened.isErr()) {
    console.error(opened.error.message);
    return 1;
  }
  const db = opened.value;
  const done = fill(db);
  if (done.isErr()) {
    console.error(done.error.message);
  }
  return db.close().isOk() && done.isOk() ? 0 : 1;
};
```

`finalize()` frees a statement you are done with. `close()` finalizes every
statement the connection still has, so a statement never outlives its
database; a statement or connection used after it is freed answers
`SQLITE_MISUSE` instead of crashing.

## Reading rows

`step()` answers `true` when a row is ready to read and `false` when the
statement has finished. Columns count from 0.

| Read | Answers |
| --- | --- |
| `columnCount()` | the number of columns in a row |
| `columnType(c)` | `SQLITE_INTEGER`, `SQLITE_FLOAT`, `SQLITE_TEXT`, `SQLITE_BLOB` or `SQLITE_NULL` |
| `columnI64(c)` | the column as an integer, 0 for `NULL` |
| `columnF64(c)` | the column as a floating-point number, 0 for `NULL` |
| `columnText(c)` | the column as a new string, `null` for `NULL`; it stops at a NUL byte |
| `columnBytes(c)` | the length `columnInto` would copy |
| `columnInto(c, buf, at)` | the column copied into `buf` at `at`, answering its length |

Reading a row allocates nothing unless you ask for a string. `columnText` makes
a new string each time; `columnInto` copies the bytes into an array you own,
so a loop over many rows can reuse one buffer. It copies only when the whole
column fits: an answer larger than `buf.length - at` means nothing was written,
and says how much room the column needs.

`columnInto` with `at` outside `0..buf.length` answers `Err(SQLITE_MISUSE)`,
and a column index past the last answers `Err(SQLITE_RANGE)`; the other reads
answer 0, `SQLITE_NULL` or `null` for a column that is not there. With no
current row, before the first `step` or after the last, every read answers as
for `NULL`: `columnInto` answers `Ok(0)`.

<!-- nish:ok -->
```ts
import { Database, OPEN_CREATE, OPEN_READWRITE, SqliteError, Statement, openDatabase } from "nish/sqlite";

const print = (rows: Statement): Result<void, i32> => {
  const buf = new Array<u8>(64);
  while (rows.step().orReturn()) {
    const n = rows.columnInto(1, buf, 0).orReturn();
    // A name longer than `buf` is not copied, and `n` is the room it needs.
    const name = n >= 0 && n <= buf.length ? String.fromBytes(buf, 0, n) : "(too long)";
    console.log(`${rows.columnI64(0)} ${name}`);
  }
  return Ok();
};

const list = (db: Database): Result<void, SqliteError> => {
  const made = db.exec("CREATE TABLE t (id INTEGER, name TEXT); INSERT INTO t VALUES (1, 'ada'), (2, 'grace')");
  if (made.isErr()) {
    return Err(db.error(made.error));
  }
  const prepared = db.prepare("SELECT id, name FROM t ORDER BY id");
  if (prepared.isErr()) {
    return Err(prepared.error);
  }
  const rows = prepared.value;
  const read = print(rows);
  return read.isErr() ? Err(rows.error(read.error)) : Ok();
};

export const main = (): i32 => {
  const opened = openDatabase(":memory:", OPEN_READWRITE | OPEN_CREATE);
  if (opened.isErr()) {
    console.error(opened.error.message);
    return 1;
  }
  const db = opened.value;
  const done = list(db);
  if (done.isErr()) {
    console.error(done.error.message);
  }
  return db.close().isOk() && done.isOk() ? 0 : 1;
};
```

## Transactions

`begin()`, `commit()` and `rollback()` run `BEGIN`, `COMMIT` and `ROLLBACK`.
Many inserts inside one transaction are written to the file once, at the
commit, rather than once each.

<!-- nish:ok -->
```ts
import { Database, OPEN_CREATE, OPEN_READWRITE, openDatabase } from "nish/sqlite";

const undo = (db: Database): Result<void, i32> => {
  db.exec("CREATE TABLE t (x INTEGER)").orReturn();
  db.begin().orReturn();
  db.exec("INSERT INTO t VALUES (1)").orReturn();
  return db.rollback();
};

export const main = (): i32 => {
  const opened = openDatabase(":memory:", OPEN_READWRITE | OPEN_CREATE);
  if (opened.isErr()) {
    console.error(opened.error.message);
    return 1;
  }
  const db = opened.value;
  const done = undo(db);
  if (done.isErr()) {
    console.error(db.error(done.error).message);
  }
  return db.close().isOk() && done.isOk() ? 0 : 1;
};
```

## SQL functions

A query can call a function of your program: a match, a slug, a value read out
of stored JSON. Without one, a program reads every row and filters in Nish.

`db.createFunction(id, name, args, deterministic)` registers the function, and
`stepWith(statement, dispatch)` steps a statement that calls it. SQLite keeps
no function of yours. `stepWith` lends it one, the dispatcher, for that step
only, and the dispatcher looks at `id` to tell which function SQL called.

<!-- allow-panics: `stepWith` in `std/sqlite.ts` hands C a callback, a panic site no proof removes yet -->
<!-- nish:ok --allow-panics -->
```ts
import {
  Database,
  FunctionCall,
  OPEN_CREATE,
  OPEN_READWRITE,
  SqliteError,
  Statement,
  openDatabase,
  stepWith,
} from "nish/sqlite";

const DOMAIN: i32 = 1;

const dispatch = (call: i32): void => {
  const f = new FunctionCall(call);
  if (f.id() === DOMAIN) {
    const email = f.argText(0) ?? "";
    const at = email.indexOf("@");
    if (at >= 0 && at < email.length) {
      f.resultText(email.slice(at + 1));
    }
  }
};

const setUp = (db: Database): Result<void, i32> => {
  db.createFunction(DOMAIN, "domain", 1, true).orReturn();
  db.exec("CREATE TABLE users (email TEXT)").orReturn();
  return db.exec("INSERT INTO users VALUES ('ada@example.com'), ('bob@example.org'), ('none')");
};

const printUsers = (q: Statement, domain: string): Result<void, i32> => {
  q.bindText(1, domain).orReturn();
  while (stepWith(q, dispatch).orReturn()) {
    console.log(q.columnText(0) ?? "");
  }
  return q.finalize();
};

const run = (db: Database): Result<void, SqliteError> => {
  const ready = setUp(db);
  if (ready.isErr()) {
    return Err(db.error(ready.error));
  }
  const q = db.prepare("SELECT email FROM users WHERE domain(email) = ?1").orReturn();
  const printed = printUsers(q, "example.com");
  if (printed.isErr()) {
    return Err(db.error(printed.error));
  }
  return Ok();
};

export const main = (): i32 => {
  const opened = openDatabase(":memory:", OPEN_READWRITE | OPEN_CREATE);
  if (opened.isErr()) {
    console.error(opened.error.message);
    return 1;
  }
  const db = opened.value;
  const done = run(db);
  if (done.isErr()) {
    console.error(done.error.message);
  }
  return db.close().isOk() && done.isOk() ? 0 : 1;
};
```

It prints `ada@example.com`. `domain('none')` sets no result, so SQL reads
`NULL`. The dispatcher is a top-level function: it sees the module's constants
and the call, and no local variable of the code that steps.

`stepWith` calls back from C, which is a
[panic site](../language/errors.md), so a program that uses it is built with
[`--allow-panics`](cli.md#asking-what-a-program-can-do). A panic inside the
dispatcher ends the program. A program that uses only `step` needs neither.

### Registering a function

- **`id`** is a number you choose, and what `f.id()` answers. Count from 1.
- **`args`** is how many arguments the function takes, or `-1` for any number.
  SQL that passes another number fails in `prepare` with `wrong number of
  arguments to function domain()`.
- **`deterministic`** says that the same arguments always give the same
  result. SQLite may then make one call where the arguments do not change from
  row to row. Pass `false` for a function that reads a clock or a counter.
- **The same name again** replaces the function when `args` is the same too,
  and is a second function when it is not. The name of a built-in replaces the
  built-in, on this connection.
- **While a statement of the connection is part way through its rows**,
  `createFunction` answers `Err(SQLITE_BUSY)`. Register your functions right
  after you open the connection.
- **A name over 255 bytes or holding a NUL**, or an `args` SQLite does not
  allow, answers `Err(SQLITE_MISUSE)`.

Only SQL your program runs can call the function. The schema in a database file
cannot, so opening a file someone else made does not let it call into your
program:

- **A view, a trigger or a column default** that names the function fails the
  statement that uses it, with `unsafe use of domain()`.
- **A `CHECK`, a generated column or an index** that names it fails every later
  statement that names a table, with `malformed database schema (…) - unsafe use
  of domain()`. The same happens when you replace a built-in, such as `abs`, that
  the file's schema uses. Pick a name no schema of yours uses.

A `TEMP` table, view or trigger is your program's own, not the file's, and can
call the function.

### Arguments and results

Arguments count from 0, unlike the `?1` of a bind.

| Call | Gives |
| --- | --- |
| `f.argCount()` | how many arguments the call has |
| `f.argType(i)` | `SQLITE_INTEGER` to `SQLITE_NULL` |
| `f.argI64(i)`, `f.argF64(i)` | the number, 0 for `NULL` |
| `f.argText(i)` | the text as a new string, or `null` |
| `f.argInto(i, buf, at)` | the text or blob copied into `buf`, answering its length, as `columnInto` does |
| `f.resultI64(v)`, `f.resultF64(v)`, `f.resultNull()` | sets the result |
| `f.resultText(text)` | sets the result to a string |
| `f.resultTextBytes(buf, off, len)`, `f.resultBlob(buf, off, len)` | sets the result to bytes of `buf` |
| `f.resultError(message)` | fails the statement |

Everything is copied. An `argText` string may outlive the call, and `buf` may
change as soon as a result call returns. The call itself does not last: once
the dispatcher returns, a `FunctionCall` you kept reads as no arguments, and
its result calls do nothing.

The last result set is the one SQL reads.

### When a function fails

The result calls answer nothing. A failure fails the statement instead, and
`stepWith` answers the code:

| What happened | `stepWith` answers |
| --- | --- |
| `f.resultError(message)` | `Err(SQLITE_ERROR)`, and `q.error(code)` holds the message |
| a string holding a NUL, or `off` and `len` outside `buf` | `Err(SQLITE_MISUSE)` |
| a result over 1,000,000,000 bytes | `Err(SQLITE_TOOBIG)` |

The first failure of a call stands: a result set after it does not hide it.

- **A plain `step` that reaches the function fails** with `SQLITE_ERROR` and a
  message naming `stepWith`. So does `exec`: prepare an `UPDATE` that calls a
  function, and step it with `stepWith`.
- **A dispatcher cannot use the database.** While it runs, every other call
  into `nish/sqlite` on this thread, on any connection, is refused, most with
  `SQLITE_MISUSE`. Read what it needs before the step.

A plain `step` costs the same whether or not the program registers functions,
and `stepWith` costs 13 instructions more a row. The figures are in
[bench/sqlite-functions](https://github.com/amritk/nish/blob/main/bench/sqlite-functions/README.md).

## Reading through a cursor

For a hot read, a `Cursor` walks one table or index directly, through
SQLite's own B-tree, without preparing or stepping a statement. A cursor
lives inside a read transaction: `beginRead()` starts one and `endRead()`
ends it, closing every cursor still open.

`openCursor(name, columns)` names the table or index and the columns you
read, comma-separated, in the order the schema has them. For a table, that is
every column. For an index, it is the key columns, each with `DESC` where the
index has it, and then `rowid`. Column `n` is the `n`th name. If the list
does not match the schema, the open fails with `SQLITE_SCHEMA`, so a
changed schema cannot be misread.

Each `openCursor` makes a new `Cursor`, which stays allocated, so a loop that
never returns, a server's, opens its cursors once and then reuses them:
`reopenCursor(cur, name, columns)` opens a cursor as `openCursor` does into the
`Cursor` you hold, closing the one it held. A refusal answers a `SqliteError`
and leaves `cur` closed. Its success still leaves a 16-byte `Ok()` in your
arena, as any `Result` whose error is a class does, so the loop itself reopens
with `reopenCursorCode`, which answers the bare result code as `exec` does and
allocates nothing:

```ts
db.beginRead().expect("begin")
const r = db.reopenCursorCode(cur, "t", "id,name")
if (r.isErr()) {
  console.log(db.error(r.error).message)
}
```

<!-- nish:ok -->
```ts
import { Cursor, Database, OPEN_CREATE, OPEN_READWRITE, SEEK_GE, SqliteError, openDatabase } from "nish/sqlite";

const setup = (db: Database): Result<void, i32> => {
  db.exec("CREATE TABLE t (id INTEGER PRIMARY KEY, name TEXT); CREATE INDEX t_name ON t (name)").orReturn();
  db.exec("INSERT INTO t (name) VALUES ('ada'), ('bo'), ('cy')").orReturn();
  return db.beginRead();
};

const walkIndex = (db: Database, ix: Cursor): Result<void, i32> => {
  ix.keyReset().orReturn();
  ix.keyText("b").orReturn();
  let found = ix.seek(SEEK_GE).orReturn();
  while (found) {
    console.log(`${ix.rowid()}`);
    found = ix.next().orReturn();
  }
  return db.endRead();
};

const walk = (db: Database): Result<void, SqliteError> => {
  const ready = setup(db);
  if (ready.isErr()) {
    return Err(db.error(ready.error));
  }
  const opened = db.openCursor("t_name", "name,rowid");
  if (opened.isErr()) {
    return Err(opened.error);
  }
  const read = walkIndex(db, opened.value);
  return read.isErr() ? Err(db.error(read.error)) : Ok();
};

export const main = (): i32 => {
  const opened = openDatabase(":memory:", OPEN_READWRITE | OPEN_CREATE);
  if (opened.isErr()) {
    console.error(opened.error.message);
    return 1;
  }
  const db = opened.value;
  const done = walk(db);
  if (done.isErr()) {
    console.error(done.error.message);
  }
  return db.close().isOk() && done.isOk() ? 0 : 1;
};
```

**Moves answer whether there is a row.** `first`, `last`, `next`,
`previous`, `seekRowid` (a table) and `seek` (an index) answer `Ok(true)` on
a row and `Ok(false)` when there is none.

**A seek to a neighbouring rowid is a step.** `seekRowid(r)` from the row
`r - 1` or `r + 1` moves one row, as `next` or `previous` does, so a walk
up or down the rowids reads a new page only at a leaf's edge. Any other
seek descends from the table's root.

**A seek compares a key prefix.** Build it with `keyReset` and then
`keyI64`, `keyText` or `keyTextBytes`, one per key column, in order.
`seek(SEEK_GE)`, `SEEK_GT`, `SEEK_LE` or `SEEK_LT` then lands on the first
entry at or past it, or the last at or before it.
A key gets no column affinity: `keyText("5")` on an `INTEGER` column sorts
after every number, so seek a number with `keyI64`.

**`countRange` counts an index's keys in one walk.** On an index whose
first column is `INTEGER` or `NUMERIC`, `countRange(lo, hi, out)` writes
how many entries have each key `lo`, `lo + 1`, ... `hi` into
`out[0..hi - lo]` and answers their total: on a full index, what
`SELECT count(*) ... WHERE col = k` answers for each key, and on a partial
index only the rows its `WHERE` admits. `lo > hi` or a span longer than
`out` is `Err(SQLITE_RANGE)`, a table cursor `Err(SQLITE_MISUSE)`, and
another first column `Err(SQLITE_MISMATCH)`; a refusal leaves `out`, the
seek key and the cursor's row as they were. A count that runs leaves the
cursor on no row, so seek again before reading.

**Reads take the stored value.** `columnI64` reads an integer.
`columnInto` copies text or blob bytes into a buffer, the way
`Statement.columnInto` does; for a number it answers
`Err(SQLITE_MISMATCH)`. `columnType` answers what the row stores. A row
written before `ALTER TABLE ADD COLUMN` added the column answers
`Err(SQLITE_SCHEMA)` there, not the column's default.

**`readRow` reads several columns in one call.**
Choose the columns once with `selectRow(cols)`; each `readRow(ints, spans,
text)` after it reads them from the current row. For column `cols[i]`,
`spans[3 * i]` is its type, `ints[i]` its integer for `INTEGER` and `REAL`
and 0 for text, blob and `NULL` (`readRow` does not turn the text `'42'`
into 42 the way `columnI64` does), and for text or blob, `spans[3 * i + 1]`
and `spans[3 * i + 2]` are the offset and length of its bytes in `text`.
It answers the bytes the row needs; when that is more than `text.length`
it writes nothing to `ints` or `spans`, so grow `text` and call again. A
refusal is the code `columnType` gives the first column it refuses, so a
column the cursor does not have is `Err(SQLITE_RANGE)` here, not from
`selectRow`; `readRow` before any `selectRow` is `Err(SQLITE_MISUSE)`.
A reopen forgets the choice, so choose again after one; `selectRow` reuses
its buffer and allocates only for a list longer than any chosen before.

**`record` copies a row's raw record; `withRecord` reads it in place.**
A program that decodes SQLite's record format itself reads the whole row
with `record(buf)`, which copies it into `buf` and answers its length (grow
`buf` and call again when that is more than `buf.length`). `withRecord(fn)`
calls `fn` with the same bytes where SQLite holds them and answers
`Ok(fn(view))`, copying nothing for a record on its page:

```typescript
const firstByte = (record: readonly u8[]): i32 =>
  record.length > 0 ? toI32(record[0]) : -1;

const head = cur.withRecord(firstByte); // Ok(the record's first byte)
```

The view lasts only while `fn` runs. Every other SQLite call the thread
makes inside `fn` answers `Err(SQLITE_MISUSE)`, a nested `withRecord`
included, and the view is empty once `fn` returns. So `fn`, and anything
it hands the view to, may index it, read its `length`, loop over it and
copy bytes out with `slice` or `String.fromBytes`, but not keep it: binding
it to another name, storing it, returning it or capturing it in an arrow is
error NL2842. `fn` is an arrow written at the call or a top-level function
named there, as above; a function that takes its own reader and passes it
on to `withRecord` is refused at that call, since the check cannot see what
the reader will be. It answers what `record` does with no row, a closed
cursor or a moved row. Use it for rows of a kilobyte and more: it saves
about 77 instructions a row at 1 KB and about 250 at 2.8 KB, while on
small rows the call costs about what the copy saves, and a record too long
for its page (an overflow record) is copied either way, so `record` stays
the reader for those. When `fn` answers a number or a `boolean`, the call
allocates nothing; any other answer (a string, an array, an object) comes
back in an `Ok` that stays in your arena, one a call.

**Anything that could change what a cursor reads closes it.** That includes
`exec`, `commit`, `rollback`, stepping a statement that writes, and
`endRead`. A closed cursor answers `Err(SQLITE_MISUSE)`, and `rowid` and
`columnI64` answer 0. Plain `SELECT` statements can run beside open
cursors, except one that reads a `pragma_*` function, which closes them.

**A read transaction does not forbid writes.** A write inside
`beginRead()` closes the open cursors, and `endRead()` commits it.

**Some objects cannot be read this way.** Views, virtual tables,
`WITHOUT ROWID` tables, generated columns, expression indexes, indexes with
a collation other than `BINARY`, columns whose name holds a comma or ends
in ` DESC`, and databases whose encoding is not UTF-8 are refused with
`SQLITE_SCHEMA`.

### Stepping and reading the rowid in one call

A loop that needs each row's rowid, and not only its columns, can step with
`nextRowid()` (or `previousRowid()`) where it would call `next()` (or
`previous()`) and then `rowid()`. It answers `Ok` with the rowid of the row it
moved to, and `Err(SQLITE_DONE)` past the last row (before the first). Any
other `Err` is the code `next` would answer: `SQLITE_MISUSE` when the cursor
has no row to move from or has been closed, or SQLite's own. The row's columns
read as they do after `next`.

<!-- nish:ok -->
```ts
import { Cursor, Database, OPEN_CREATE, OPEN_READWRITE, SQLITE_DONE, SqliteError, openDatabase } from "nish/sqlite";

const setup = (db: Database): Result<void, i32> => {
  db.exec("CREATE TABLE t (id INTEGER PRIMARY KEY, name TEXT)").orReturn();
  db.exec("INSERT INTO t VALUES (3, 'ada'), (8, 'bo'), (21, 'cy')").orReturn();
  return db.beginRead();
};

const after8 = (db: Database, cur: Cursor): Result<void, i32> => {
  const at: i64 = 8;
  if (cur.seekRowid(at).orReturn()) {
    const id = cur.nextRowid();
    if (id.isOk()) {
      console.log(`after 8: ${id.value}`);
    }
    const end = cur.nextRowid();
    if (end.isErr() && end.error === SQLITE_DONE) {
      console.log("21 is the last row");
    }
  }
  return db.endRead();
};

const ids = (db: Database): Result<void, SqliteError> => {
  const ready = setup(db);
  if (ready.isErr()) {
    return Err(db.error(ready.error));
  }
  const opened = db.openCursor("t", "id,name");
  if (opened.isErr()) {
    return Err(opened.error);
  }
  const read = after8(db, opened.value);
  return read.isErr() ? Err(db.error(read.error)) : Ok();
};

export const main = (): i32 => {
  const opened = openDatabase(":memory:", OPEN_READWRITE | OPEN_CREATE);
  if (opened.isErr()) {
    console.error(opened.error.message);
    return 1;
  }
  const db = opened.value;
  const done = ids(db);
  if (done.isErr()) {
    console.error(done.error.message);
  }
  return db.close().isOk() && done.isOk() ? 0 : 1;
};
```

`nextRowid` is the step of any scan that needs each row's key: a scan that
pages by rowid, an export that writes each row with its key, a join of
another table on rowid, or a walk of an index that fetches each row it names.
A scan that reads only columns steps with `next`. This one lists every
rowid of a table, from the first row to the last:

<!-- nish:ok -->
```ts
import { Cursor, Database, OPEN_CREATE, OPEN_READWRITE, SQLITE_DONE, SqliteError, openDatabase } from "nish/sqlite";

const setup = (db: Database): Result<void, i32> => {
  db.exec("CREATE TABLE t (id INTEGER PRIMARY KEY, name TEXT)").orReturn();
  db.exec("INSERT INTO t VALUES (3, 'ada'), (8, 'bo'), (21, 'cy')").orReturn();
  return db.beginRead();
};

const listRowids = (db: Database, cur: Cursor): Result<void, i32> => {
  let more: boolean = cur.first().orReturn();
  if (more) {
    console.log(`row ${cur.rowid()}`);
  }
  while (more) {
    const id = cur.nextRowid();
    more = id.isOk();
    if (id.isOk()) {
      console.log(`row ${id.value}`);
    } else if (id.error !== SQLITE_DONE) {
      return Err(id.error);
    }
  }
  return db.endRead();
};

const scan = (db: Database): Result<void, SqliteError> => {
  const ready = setup(db);
  if (ready.isErr()) {
    return Err(db.error(ready.error));
  }
  const opened = db.openCursor("t", "id,name");
  if (opened.isErr()) {
    return Err(opened.error);
  }
  const read = listRowids(db, opened.value);
  return read.isErr() ? Err(db.error(read.error)) : Ok();
};

export const main = (): i32 => {
  const opened = openDatabase(":memory:", OPEN_READWRITE | OPEN_CREATE);
  if (opened.isErr()) {
    console.error(opened.error.message);
    return 1;
  }
  const db = opened.value;
  const done = scan(db);
  if (done.isErr()) {
    console.error(done.error.message);
  }
  return db.close().isOk() && done.isOk() ? 0 : 1;
};
```

To read a run of consecutive rowids, step through them with `nextRowid`
rather than calling `seekRowid` once per rowid. The section
[Reading consecutive rows](https://github.com/amritk/nish/blob/main/docs/sqlite-cursor.md#reading-consecutive-rows)
has the measured costs.

How it works, and the rules the adapter keeps, are in
[Reading SQLite through B-tree cursors](https://github.com/amritk/nish/blob/main/docs/sqlite-cursor.md).

## Errors

Every call that can fail answers a `Result`. `openDatabase` and `prepare`
fail with a `SqliteError`; the calls a loop makes fail with SQLite's bare
result code, so a failure costs nothing until you ask about it. `error(code)`,
on the `Database` or `Statement` whose call failed, turns the code into a
`SqliteError`. Ask before the next call, which replaces the message.

A `SqliteError` implements `Error`, so `Failure.from` and `findCause` keep
and find it under your own error; its `name` is `SqliteError` and its `cause`
is null, since SQLite's code is where the failure starts. Its other fields:

- `extendedCode`, SQLite's extended result code, such as 2067 for
  `SQLITE_CONSTRAINT_UNIQUE`;
- `code`, the primary code, such as `SQLITE_CONSTRAINT`: the low byte of the
  extended one;
- `message`, SQLite's own text, such as `UNIQUE constraint failed: t.id`.

<!-- nish:ok -->
```ts
import { Database, OPEN_CREATE, OPEN_READWRITE, SQLITE_CONSTRAINT, SqliteError, Statement, openDatabase } from "nish/sqlite";

const clash = (insert: Statement): Result<void, i32> => {
  insert.bindI64(1, toI64(7)).orReturn();
  insert.step().orReturn();
  insert.reset().orReturn();
  const again = insert.step();
  if (again.isErr()) {
    const e = insert.error(again.error);
    console.log(`${e.code === SQLITE_CONSTRAINT} ${e.message}`);
  }
  return Ok();
};

const insertTwice = (db: Database): Result<void, SqliteError> => {
  const made = db.exec("CREATE TABLE t (id INTEGER PRIMARY KEY)");
  if (made.isErr()) {
    return Err(db.error(made.error));
  }
  const prepared = db.prepare("INSERT INTO t VALUES (?1)");
  if (prepared.isErr()) {
    return Err(prepared.error);
  }
  const insert = prepared.value;
  const ran = clash(insert);
  return ran.isErr() ? Err(insert.error(ran.error)) : Ok();
};

export const main = (): i32 => {
  const opened = openDatabase(":memory:", OPEN_READWRITE | OPEN_CREATE);
  if (opened.isErr()) {
    console.error(opened.error.message);
    return 1;
  }
  const db = opened.value;
  const done = insertTwice(db);
  if (done.isErr()) {
    console.error(done.error.message);
  }
  return db.close().isOk() && done.isOk() ? 0 : 1;
};
```

Some answers are not errors, or not the error you might expect:

**A read with no current row is not an error.** Before the first `step`, or
after `step` answers `false`, `columnInto` answers `Ok(0)` and writes
nothing, and the other reads answer 0, `SQLITE_NULL` or `null`, as for a
`NULL` column. Only a column index the statement does not have is
`Err(SQLITE_RANGE)`.

**Too many open handles is "out of memory".** A thread holds at most 65,535
open connections and 65,535 open statements, and a slot reused 32,767 times
is retired, which takes some two billion opens or prepares. When no slot is left, `openDatabase` and `prepare` fail with
`SQLITE_NOMEM` and the message `out of memory`. Close and finalize what you
are done with.

**An expression written more than 100 levels deep is refused.** `nish` builds SQLite
with a limit of 100, where SQLite's own default is 1000. `prepare` and `exec`
answer code 1 (`SQLITE_ERROR`) and the message `Expression tree is too large
(maximum depth 100)`. Each `+`, `AND`, `OR` or `||` in a chain is a level, so
a generated `id = 1 OR id = 2 OR …` reaches the limit at about a hundred
terms: write `id IN (1, 2, …)`, whose list is not counted by its length.
Nested subqueries, views that read views, and `WITH` tables count towards the
same limit in ways that are hard to predict, so a statement can be refused
with no expression that deep. 13 scalar subqueries nested one directly in
another are refused, and so is a chain of 100 views. The message is the one
above or `VIEWs and/or subqueries nested too deep`. To raise the limit, build
with `NISH_SQLITE_CFLAGS=-DSQLITE_MAX_EXPR_DEPTH=1000`
([compile-time options](cli.md#sqlite-is-linked-when-your-program-calls-it)); a deeper limit takes more stack.

**A database file can be refused for its schema.** An expression written more
than 100 levels deep in a view, index or generated column stored in a file is refused
too, whoever wrote the file. The first statement that reads the file's schema
answers code 11 (`SQLITE_CORRUPT`) and a message that starts `malformed
database schema`. A stored view that is refused for its nesting instead
answers code 1 when a statement reads the view.

**The limit does not make a file from someone you do not trust safe to open.**
SQLite can build a deeper expression out of several that each pass, and a
file made that way can overflow the stack, during `PRAGMA quick_check` too. In
a native build that ends your program, so open such a file in a separate
process, and treat that process crashing as a refusal of the file. Under
`--profile wasi` the program need not crash: its memory can be silently
corrupted, even in a separate process. Do not open a file from someone you do
not trust there.

## What it costs

A call through `nish/sqlite` costs about what the same call to SQLite's C API
costs. `bench/sqlite/` measures the challenge schema's queries both ways,
against the same SQLite with the same options. Each workload is judged by its
median per call: a difference is reported only when it is larger than the gap
between two byte-identical copies of the same Nish binary and than the spread
of either side's own runs. Otherwise it is "not measurable".

| Workload | Through `nish/sqlite` | Through C | Difference |
| --- | --- | --- | --- |
| Look up one post by id | 5,117 ns | 4,957 ns | not measurable |
| Read the 20 newest posts | 15,391 ns | 14,800 ns | +591 ns (4 %); +266 to +877 ns across three measurements |
| Insert a post, autocommit | 14,213 ns | 14,078 ns | not measurable (commit cost dominates) |
| Insert a post, in a transaction | 4,196 ns | 4,294 ns | not measurable |

The figures are medians per call, on four cores. The difference includes the
module's own checks.

- **Reading many columns is where the module shows.** Reading the 20 newest
  posts reads 100 columns, steps 21 times and resets once, and costs under
  1 µs more than in C. Across three measurements the difference ranged from
  about 2 to 6 % of the call. Which part of the call carries it, the column
  reads, the steps or the reset, is not measured.
- **An autocommit insert's cost is mostly the commit.** Its runs vary by more
  than the module could add; in a transaction the difference is not
  measurable.
- **SQLite's own work dominates everything else**: the B-tree search, the
  join and the commit.
- **The protocol and the full figures are in
  [bench/README.md](https://github.com/amritk/nish/blob/main/bench/README.md#sqlite).**

### In a loop that never returns

A server's event loop never returns, so what a pass leaves in its arena adds
up for as long as it runs. These calls leave something every time:

- `openDatabase`, `prepare` and `openCursor` make a new object. Call them
  once, before the loop, and reuse what they give back: `reset` a statement
  to run it again, and `reopenCursor` a cursor in each read transaction.
- `reopenCursor` leaves a 16-byte `Ok()` on each success. `reopenCursorCode`
  reopens the same way and allocates nothing, a refusal included.
- `error(code)` builds a `SqliteError` and its message. Keep the bare code
  in the loop, and ask for the error only on the path that reports it.
- `columnText` makes a new string. `columnInto` copies the bytes into a
  buffer you keep. In a [SQL function](#sql-functions), `argText` and `argInto`
  do the same.
- `withRecord` whose `fn` answers anything but a number or a `boolean`
  leaves that answer's `Ok`.

## Threads, capabilities and where it runs

- **A connection belongs to the thread that opened it.** Its statements do too:
  the handles live in tables kept per thread, so a handle passed to another
  thread is read against that thread's table: it names nothing there, or that
  thread's own object with the same handle value. Open one connection per thread that needs the
  database, and close it before the thread ends: a thread's open connections
  are not closed when it exits, and stay allocated.
- **It uses `ffi`.** The module calls SQLite's C code, so `--capabilities`
  reports a program that imports it with `ffi`, and `--deny ffi` refuses it. The files
  SQLite opens are opened by C, so the `fs.read` and `fs.write` capabilities
  do not see them.
- **It runs natively and under `--profile wasi`.**
- **Build settings** — the SQLite version, the compile-time options and how to
  add your own — are in
  [SQLite is linked when your program calls it](cli.md#sqlite-is-linked-when-your-program-calls-it).
