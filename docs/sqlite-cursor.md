# Reading SQLite through B-tree cursors

`nish/sqlite` answers every query through SQLite's virtual machine (the VDBE):
prepare, bind, step, read columns. For a hot read such as a feed of the newest
posts, the VDBE's opcode loop is a large part of the cost. This note describes
a second way to read a table or index from `nish/sqlite`: a cursor on SQLite's
own B-tree, moved and read through SQLite's own internal functions, with no
VDBE program in between.

The rule that bounds the whole design: **SQLite stays unmodified, and the
adapter only calls SQLite's functions.** It does not patch `sqlite3.c`. It does
not read the database file format or the record format itself. It never writes
a `BtCursor` member, and it reads none except through a function. Records are
decoded only by `sqlite3VdbeRecordUnpack` and compared only by
`sqlite3VdbeRecordCompare`, and values are read from the decoded `Mem`s
through the public `sqlite3_value_*` accessors.

Opening a database on SQLite's `unix-excl` VFS, which drops the per-transaction
file locks the rest of a short read pays for, is decided in
[sqlite-vfs.md](sqlite-vfs.md).

## The surface

A `Cursor` is an `i32` handle, like `Database` and `Statement`. Every call
answers a bare scalar or a `Result` whose payloads are `i32`s, which a Nish
function returns in registers, so a row loop allocates nothing.

```ts
db.beginRead(): Result<void, i32>     // BEGIN, then start the main database's read transaction
db.endRead(): Result<void, i32>       // close every cursor on the connection, then COMMIT
db.openCursor(name: string, columns: string): Result<Cursor, SqliteError>
db.reopenCursor(cur: Cursor, name: string, columns: string): Result<void, SqliteError>
db.reopenCursorCode(cur: Cursor, name: string, columns: string): Result<void, i32>  // the bare code; allocates nothing
//   db.openCursor("posts", "id,user_id,body,created_at")
//   db.openCursor("posts_created_at_id_idx", "created_at DESC,id DESC,rowid")

class Cursor {
  first(): Result<boolean, i32>       // Ok(true) on a row, Ok(false) when there is none
  last(): Result<boolean, i32>
  next(): Result<boolean, i32>        // Ok(false) past the end
  previous(): Result<boolean, i32>    // Ok(false) before the start
  nextRowid(): Result<i64, i32>       // next, then rowid: Err(SQLITE_DONE) past the end
  previousRowid(): Result<i64, i32>   // previous, then rowid: Err(SQLITE_DONE) before the start
  seekRowid(rowid: i64): Result<boolean, i32>   // table cursor: Ok(true) when the row exists
  keyReset(): Result<void, i32>       // index cursor: start a new key prefix
  keyI64(v: i64): Result<void, i32>   // append an integer to the prefix
  keyText(s: string): Result<void, i32>
  keyTextBytes(buf: readonly u8[], off: i32, len: i32): Result<void, i32>
  seek(op: i32): Result<boolean, i32> // SEEK_GE | SEEK_GT | SEEK_LE | SEEK_LT on the prefix
  countRange(lo: i64, hi: i64, out: i64[]): Result<i32, i32> // index cursor: entries per first key
  rowid(): i64
  columnType(n: i32): Result<i32, i32>
  columnI64(n: i32): i64
  columnInto(n: i32, buf: u8[], at: i32): Result<i32, i32>
  selectRow(cols: readonly i32[]): Result<void, i32>
  readRow(ints: i64[], spans: i32[], text: u8[]): Result<i32, i32>
  record(buf: u8[]): Result<i32, i32> // the row's record, as stored, into buf
  withRecord<R>(fn: (record: readonly u8[]) => R): Result<R, i32> // fn over the record in place
  close(): Result<void, i32>
}

class RowRecord {                     // a record `record` copied, decoded
  constructor(capacity: i32, maxFields: i32)
  buf: u8[]; length: i32; fields: i32
  read(cur: Cursor): Result<void, i32>
  type(k: i32): i32                   // SQLITE_INTEGER .. SQLITE_NULL, NULL past `fields`
  int(k: i32): i64
  float(k: i32): f64
  start(k: i32): i32                  // a field's bytes in `buf`
  size(k: i32): i32                   // a TEXT's or BLOB's length
}
```

- `columns` names the columns the caller reads, in the schema's order, as one
  comma-separated string. Column `n` of a cursor is the `n`th name in it. For an
  index, the key columns come first, each with `DESC` where the index has it,
  and then `rowid`.
- `rowid()` answers the current row's rowid: the key of a table cursor, the last
  field of an index record. It answers 0 when the cursor has no row.
- `nextRowid()` and `previousRowid()` make the step `next()` and `previous()`
  make and answer the new row's `rowid()`, in one adapter call where the pair
  is two: `Ok(rowid)` on a row, `Err(SQLITE_DONE)` past the end, and
  otherwise the code the step answers (`SQLITE_MISUSE` for a cursor with no
  row or a closed one). The row's columns then read as after `next()`. How
  the answer crosses the FFI is under
  [What the adapter calls](#what-the-adapter-calls).
- `columnType(n)` answers what the record stores (`SQLITE_INTEGER`,
  `SQLITE_FLOAT`, `SQLITE_TEXT`, `SQLITE_BLOB`, `SQLITE_NULL`), or `Err` with
  the code of why the column cannot be read. `columnI64(n)` answers the value as
  an integer, and 0 for any column `columnType` refuses: a caller that can meet
  a missing column reads `columnType` first. `i64` is not returned in a
  `Result` because a `Result<i64, i32>` is a heap value in Nish.
- `columnInto(n, buf, at)` has `Statement.columnInto`'s contract: it copies a
  TEXT or BLOB value's bytes into `buf` at `at` only when they fit, and answers
  their length either way, so a caller whose buffer is too small grows it and
  calls again. A NULL is 0 bytes. It refuses first what `columnType` refuses,
  the moved row's `SQLITE_ABORT` for the INTEGER PRIMARY KEY column among
  them; any other INTEGER or FLOAT is `Err(SQLITE_MISMATCH)`:
  turning a number into text would allocate inside SQLite, and `columnI64`
  reads it.
- `countRange(lo, hi, out)` counts an index's entries whose first key column
  is `k`, for each `k` from `lo` to `hi`, into `out[k - lo]`, and answers their
  total. It is one seek and one forward walk inside the adapter, each entry's
  record read where it lies and never unpacked: an integer first field is
  read in place and the entry tallied at its value, any other record
  compared with `k` by `sqlite3VdbeRecordCompare`; a key with no entries
  costs nothing on an integer walk, and `out` holds 0 for it. On a full index it agrees with
  `SELECT count(*) … WHERE col = k` for every `k`, under an ascending or `DESC`
  first column; a partial index holds, and counts, only the rows its `WHERE`
  admits. The counts reach `out` in one more adapter call, through an
  `i32[]` the `Cursor` keeps and grows to the longest span asked. It refuses with
  `Err(SQLITE_MISUSE)` on a table cursor, `Err(SQLITE_MISMATCH)` when the
  first key column's affinity is neither INTEGER nor NUMERIC (under TEXT
  affinity SQL's `col = k` compares as text), and `Err(SQLITE_RANGE)` when
  `lo > hi` or the span is longer than `out`; `out` is then left as it was,
  and so is every element past the span. A count
  that reaches its walk clears the seek key and leaves the cursor on no row,
  as a failed seek does, whatever it answers; a refusal, or `SQLITE_NOMEM` for
  its buffer, comes first and leaves both as they were.
- `selectRow(cols)` chooses the columns `readRow` reads, in that order and
  repeats allowed, once for every row after it: the `Cursor` keeps the list,
  with no adapter call. Over 65,535 columns is `MISUSE`, and a refused list
  leaves the one chosen before; it checks no index, so a column past the
  cursor's is `RANGE` from `readRow`.
- `readRow(ints, spans, text)` reads the chosen columns of the current row
  with one adapter call, in one pass over them. Column `cols[i]` answers its
  type in `spans[3i]`; an INTEGER or FLOAT its integer in `ints[i]` as
  `columnI64` reads it (the INTEGER PRIMARY KEY column its rowid); a TEXT or
  BLOB the offset and length of its bytes in `text` in `spans[3i + 1]` and
  `spans[3i + 2]`, each column's bytes after the one before. `ints[i]` is 0
  for TEXT, BLOB and NULL: unlike `columnI64`, `readRow` converts no TEXT or
  BLOB to a number, so a caller that wants `'42'` as 42 calls `columnI64`.
  Other types answer offset and length 0. It answers `Ok` with the bytes the
  row's columns hold, 0 for an empty list on a row. When that is more than
  `text.length` it writes nothing to `ints` or `spans` (`text` may hold the
  columns that fit before it), so a caller grows `text` and calls again. A
  refusal is the code `columnType` answers for the first column it refuses
  (`RANGE`, `SCHEMA`, or `MISUSE` with no row or a closed cursor, even for
  an empty list), and
  writes nothing to `ints` or `spans`, though `text` may hold the bytes of
  the columns before it; no `selectRow` before it, `ints` shorter than the
  list or `spans` shorter than 3 per column is `MISUSE`, and over 2^31 - 1
  bytes is `TOOBIG`. On the feed
  walk it replaces a post's four column calls (three on the post, one on its
  author) with two
  ([docs/BENCHMARKS.md](BENCHMARKS.md#one-call-per-row-readrow) has what that
  measured).
- `record(buf)` copies the current row's record into `buf` as SQLite stores
  it ([the record format](https://sqlite.org/fileformat2.html#record_format)):
  a header of varints, one serial type a field, then the fields' bytes. It
  answers the record's length, and copies nothing when that is more than
  `buf.length`, so a caller grows `buf` and calls again; `MISUSE` with no
  row, `ABORT` when the row moved, `CORRUPT` for a record longer than SQLite
  allows. It is the whole row in one call and one `memcpy` (one
  `sqlite3BtreePayload` for a row on overflow pages), for a program that
  reads many fields of many rows. A table row's record holds NULL for an
  INTEGER PRIMARY KEY column, whose value is `rowid()`; an index entry's ends
  with its rowid.
- `withRecord(fn)` calls `fn` with the current row's record where SQLite
  holds it, with no copy: a view into the page for a record on one page, or
  into the cursor's own buffer, which `sqlite3BtreePayload` fills, for one on
  overflow pages. It answers `Ok(fn(view))`; `MISUSE` with no row, on a
  closed cursor or for a call inside another `withRecord`, `ABORT` when the
  row moved and `CORRUPT` for a record longer than SQLite allows, as
  `record` does, and then `fn` is not called. While `fn` runs the runtime
  holds the cursor's lock and hides the thread's three handle tables, so
  every other SQLite call on the thread, on any connection, answers
  `MISUSE` (`rowid` 0): nothing can move the page under the view. On return
  the view is emptied (length 0, no data) before the tables come back. On
  wasm32 it lends in place too, not a copy as the plan first said: the
  `wasm` and `wasm-host` profiles cannot link SQLite at all
  (`scripts/build.sh` refuses them), and under `--profile wasi` the same
  `nish-sqlite.c` runs in linear memory, so the view points into the page
  there as it does natively. The
  checker keeps the view in `fn` (NL2842,
  [docs/LANGUAGE.md](LANGUAGE.md#function-parameters)): `fn` reads it by
  index, `length`, `for of`, the read-only methods and `slice` or
  `String.fromBytes`, which copy, and may lend it on to a function that does
  the same; it may not bind, return, store or capture it. `fn` is an arrow
  written at the call or a top-level function named there; one forwarded as a
  value, such as a caller's own parameter, is refused, since its body is not
  known at the call. The lend, the
  closure call and the give-back cost about 51 instructions a row, which the
  dropped copy repays from about 235 bytes of record on, and an overflow
  record is copied either way
  ([docs/sqlite-record-view.md](sqlite-record-view.md)); `record` and
  `RowRecord` are unchanged.
- `RowRecord` is the decoder for it in `nish/sqlite`: `read(cur)` takes the
  record into its own buffer, growing it when a record is longer, and reads
  the header as `sqlite3VdbeRecordUnpack` does, bound for bound (a last field
  that would run past the record reads as NULL; a varint past the record, a
  serial type past 2^31 or a header longer than the record is `CORRUPT`).
  Its fields then read without an adapter call: `type`, `int` and `float`
  decode an integer or a REAL, and `start` and `size` give a TEXT's or BLOB's
  bytes in `buf`, which a program copies or compares in place. Its fields are
  the record's, so field `k` is the table's `k`th column only when the cursor
  was opened on every column in order; a record written before `ALTER TABLE
  ADD COLUMN` holds fewer, and `fields` says how many.
- `db.reopenCursor(cur, name, columns)` opens a cursor as `openCursor` does
  into a `Cursor` the program already holds, closing the one it held first
  (one already ended with its read is fine). Nish has no garbage collector, so
  a server that opens its cursors in every read transaction keeps one object
  for each this way, where a new `Cursor` a transaction would stay allocated.
  A success leaves its 16-byte `Ok()` in the caller's arena, since a `Result`
  whose error is a class is an arena object; `reopenCursorCode` answers the
  bare code instead and allocates nothing, so the arena does not grow however
  many reads reopen (`tests/link/std_sqlite_cursor_record`, "and the arena
  does not grow"). A refused open allocates `reopenCursor`'s `SqliteError` and
  leaves `cur` closed, and its calls answer `MISUSE`.
- A cursor call on a closed, stale or invalidated cursor answers `MISUSE`
  (`Err(SQLITE_MISUSE)`, or 0 from `rowid` and `columnI64`). So does `next` or
  `previous` when the cursor has no current row, and a column read then.

## Transactions and invalidation

A cursor reads one snapshot, so it lives inside a read transaction:

- `db.beginRead()` runs `BEGIN` and then `PRAGMA main.schema_version`, so the main
  database's read transaction is current (`sqlite3_txn_state(db, "main")` is
  `SQLITE_TXN_READ`) and the snapshot and schema it reads are fixed.
- `db.openCursor` answers `MISUSE` unless the main database is in a read
  transaction: autocommit off (`sqlite3_get_autocommit(db) == 0`) and
  `sqlite3_txn_state(db, "main") >= SQLITE_TXN_READ`, read as
  `sqlite3BtreeTxnState` of the connection's database 0, which is `main`
  whatever `SQLITE_DBCONFIG_MAINDBNAME` calls it, with no name lookup. A
  deferred `BEGIN` that has not read yet is therefore refused too.
- `db.endRead()` closes every cursor on the connection, then runs `COMMIT`.
- `beginRead` does not make the transaction read-only. A write run inside it
  invalidates the cursors like any other write, and `endRead`'s `COMMIT`
  commits it.

A raw B-tree cursor is not counted by SQLite's statement bookkeeping
(`nVdbeRead`, `nVdbeActive`), so a `COMMIT` or `ROLLBACK` run while one is open
would end the transaction under it, and a write would move pages under it. The
adapter therefore **invalidates** every cursor on a connection, closing its
`BtCursor` and freeing it (its handle then answers `MISUSE`), *before*
anything other than a plain read runs:

- **The adapter owns the connection's authorizer.** `nishsqlite_open` installs
  one with `sqlite3_set_authorizer`; `nish/sqlite` exposes no authorizer of its
  own. At `nishsqlite_prepare` the callback classifies the statement: it is a
  plain read only if it authorized `SQLITE_SELECT` and every action it
  authorized is on an allowlist (`SQLITE_SELECT`, `SQLITE_READ`,
  `SQLITE_FUNCTION`, `SQLITE_RECURSIVE`). Anything else — `SQLITE_TRANSACTION`,
  `SQLITE_SAVEPOINT`, every write, DDL, `PRAGMA`, `ATTACH`, `ANALYZE`, or a
  statement that authorized nothing, such as `VACUUM` — makes it a statement
  that invalidates. A `SELECT` from a `pragma_*` table-valued function
  authorizes `SQLITE_PRAGMA`, so it invalidates too.
- **`nishsqlite_step` invalidates** before it steps a statement that is not a
  plain read.
- **`nishsqlite_exec` invalidates** before it runs anything: it answers no rows,
  so a plain read through it has no use, and it runs `db.begin`, `db.commit`
  and `db.rollback`.
- **A re-prepare cannot slip past.** When `sqlite3_step` re-prepares a statement
  after a schema change, the authorizer runs again; outside the adapter's own
  prepare, an action off the allowlist invalidates on the spot.
- **An end the adapter did not start is caught.** SQLite rolls the whole
  transaction back by itself when a statement fails with `SQLITE_NOMEM`,
  `SQLITE_IOERR` or `SQLITE_FULL`, a plain `SELECT` included. `nishsqlite_open`
  installs a rollback hook (`sqlite3_rollback_hook`) that SQLite calls at the
  end of every rollback of the transaction, and it invalidates the cursors. A
  C helper whose allocator refuses large blocks while one `SELECT` runs checks
  that its cursor then answers `MISUSE`; without the hook the cursor goes on
  reading rows.

Since every route that ends the read invalidates as it does so, a cursor whose
slot is live is inside its read. A cursor call therefore checks one thing: that
its handle names a live slot (one compare with the handle the thread found
last, and on a miss `cursor_slot`'s full slot check, an index and a
generation compare; [the hot path](#the-hot-path)). It
reads no transaction state. A handle carried to another thread under
`--threads` indexes that thread's own table: it names that thread's cursor of
the same index and generation if there is one (a thread's first cursor has the
same handle value as another's), and otherwise answers `MISUSE`, never reaching
the first thread's memory. The same helper checks the `MISUSE` answer on a
thread that has opened no cursor, and that a closed connection's cursor handle
names none of a later connection's cursors.

The adapter's own statements (the schema check, `beginRead`'s `BEGIN` and
read) run with the callback told they are internal, so they do not invalidate
the cursors they serve.

A build with `-DSQLITE_DEBUG` (SQLite's assertions on) runs
`tests/link/std_sqlite_cursor_stale` without an assertion failure; a test pins
it.

Every cursor entry point holds the connection's `db->mutex` as SQLite's own API
functions do, since the internal functions it calls expect it held. The cursor
keeps the mutex (`sqlite3_db_mutex`, read when it opens), so a call looks its
handle up once and then enters and leaves the mutex around the work. The mutex
is recursive, and NULL (a no-op) in the default `THREADSAFE=0` build and under
`--threads` (`THREADSAFE=2`). A `SQLITE_DEBUG`, `THREADSAFE=1` build of the
adapter with a C helper that walks, reads and seeks asserts it; a test pins it.

## The schema check

At `openCursor`, inside the read transaction, through the public API on the
same connection:

1. `PRAGMA main.encoding` must answer `UTF-8`: text is read as bytes and keys
   are compared as bytes.
2. `SELECT type, rootpage, tbl_name FROM main.sqlite_schema WHERE name = ?1`
   finds the object, which must be a `table` or an `index` with a root page
   above 0. The root page comes from this row, never from the caller.
3. `SELECT type, wr FROM pragma_table_list WHERE schema = 'main' AND name = ?1`,
   on the table (or the index's table), must answer `type = 'table'` and
   `wr = 0`: not a view, a virtual table or a `WITHOUT ROWID` table.
4. For a table, `pragma_table_xinfo` lists its columns; for an index,
   `pragma_index_xinfo` lists its key columns and then the rowid, with each
   one's `desc` and collation. `pragma_index_list(table)` says whether a
   table's primary key is an index (`origin = 'pk'`).

The open is refused with `SqliteError` and `SQLITE_SCHEMA` when:

- the name is missing, or names a view, a trigger, a virtual table or a
  `WITHOUT ROWID` table (or an index on one);
- the declared names differ from the schema's in any name, in their order or in
  their count; for an index, `DESC` is written exactly where `index_xinfo` says
  `desc`, and the last name is `rowid`;
- a table has a generated column (`hidden` 2 or 3), or an index has an
  expression column (`cid` -2) or a collation other than `BINARY`;
- a schema name holds a comma or ends in ` DESC`, which the joined list could
  not tell apart from a separator or a sort flag;
- the database's encoding is not UTF-8.

A column of a table is the rowid's alias when the table's primary key is that
single column and no index implements it (`index_list` has no `origin = 'pk'`
row): that is how SQLite itself decides, `INTEGER PRIMARY KEY DESC` included.

### Kept shapes

The check costs seven queries, so a connection keeps the last eight shapes it
passed: the name and declared columns, the root page, the alias column and,
for an index, its `KeyInfo` (one reference, `sqlite3KeyInfoRef`). Each is
stamped with the schema cookie it was checked under, read from the `main`
B-tree with `sqlite3BtreeGetMeta(BTREE_SCHEMA_VERSION)`. An open answers from
a kept shape only when the `main` transaction is `SQLITE_TXN_READ` and the
cookie is the shape's; a miss runs the check and keeps the result, replacing
the entries in turn. A write transaction's open runs the check and keeps
nothing: its cookie may belong to a schema it later rolls back, and a
committed change of as many DDL statements reaches the same cookie. This is
SQLite's own test of whether a prepared statement still matches the schema.
`nishsqlite_close` releases the kept references under the connection's mutex.
An entry is compared on its cookie and the first byte of each string before
`strcmp` runs on the two.

Each entry also keeps one spare cursor block: the block of the last cursor
built from it that closed, by `close`, `endRead` or any other route that frees
cursors. Its `BtCursor` is closed and its key's values released, but the block
keeps its `KeyInfo` reference and its copy and count buffers (each freed
instead when past 64 KiB). An open answered from the entry takes the spare,
so it allocates nothing, takes no `KeyInfo` reference and sets no `Mem` up:
it zeroes the cursor's head and its `BtCursor`, opens the `BtCursor` and
takes a new slot, so the handle is a new one and the old one still answers
`MISUSE`. A cursor closing while its entry has a spare, two of one shape open
at once, is freed. Each entry has a `gen`, moved on whenever it is emptied
or replaced, and a cursor keeps the `gen` it was built under, so a block whose
entry was replaced while it was open is freed at its close and never becomes
the new shape's spare, whose `KeyInfo` or width it may not have. A write
transaction's cursor has no entry and is freed. `nishsqlite_close` frees the
spares with the shapes. `tests/runtime/sqlite-cursor-reuse-test.c`, built
with AddressSanitizer, UndefinedBehaviorSanitizer and `SQLITE_DEBUG`, checks
the reuse over 1,000 reads with no change in SQLite's memory in use, a new
handle for every open, the old handles' `MISUSE`, the key's release, four
interleaved shapes, a replaced entry, schema changes, the buffer cap, a write
transaction's open and the frees at close; each guard's mutant fails it
([docs/security/sqlite.md](security/sqlite.md#cursors)).

`beginRead` and `endRead` prepare their `BEGIN`, `PRAGMA schema_version` and `COMMIT`
once per connection (`SQLITE_PREPARE_PERSISTENT`) and reset them after each
run. On `bench/sqlite`'s database, one read transaction per call, that took a
point lookup from 72.0 to 6.2 µs and a feed read from 84.5 to 16.1 µs; the same
work through SQL in autocommit takes 5.9 and 19.1 µs.

## The traps

| Trap | Rule |
| --- | --- |
| INTEGER PRIMARY KEY alias | the record stores NULL in its place: the alias column answers the rowid, as `SQLITE_INTEGER` |
| record shorter than the table (`ALTER TABLE ADD COLUMN`) | a column past the end of the record answers `Err(SQLITE_SCHEMA)` (0 from `columnI64`), never the column's default |
| index rowid | the last field of an index record: `rowid()` on an index cursor answers it, as does the declared `rowid` column |
| DESC index columns | the cursor's `KeyInfo.aSortFlags` follow `index_xinfo`'s `desc`, so a seek compares as the index sorts |
| overflow payload | `sqlite3BtreePayloadFetch` gives only the part on the B-tree page: when it is shorter than `sqlite3BtreePayloadSize`, `sqlite3BtreePayload` copies the whole record into the cursor's buffer |
| REAL affinity holding an integer | the record stores an integer: `columnType` answers `SQLITE_INTEGER` and `columnI64` its value |
| text read | `sqlite3_value_blob` + `sqlite3_value_bytes`, never `sqlite3_value_text`, which can convert and allocate |
| seek key affinity | a key part is compared as given, with no column affinity: `keyText("5")` on an INTEGER column sorts after every number, as SQLite's text sorts after its integers |

## Memory

Per cursor, allocated at its shape's first open and kept as the shape's
spare when it closes ([Kept shapes](#kept-shapes)), or freed when it has no
kept shape or its shape has a spare already: one `sqlite3_malloc64`
block holding the cursor, its `BtCursor` (`sqlite3BtreeCursorSize` bytes,
zeroed with `sqlite3BtreeCursorZero`) and the `Mem`s of its seek key
(`sqlite3VdbeMemInit`) and the `UnpackedRecord` a seek hands SQLite over
them, filled once at open; the `KeyInfo` (`sqlite3KeyInfoAlloc`); and one
`UnpackedRecord` for the current row (`sqlite3VdbeAllocUnpackedRecord`). A
seek on integer key parts sets those `Mem`s and the record's few per-seek
fields, and allocates nothing. A
count buffer (`sqlite3_realloc64`) is allocated by the first `countRange`,
grows to the longest span asked (never past `out.length`), and is kept; so is
the `Cursor`'s `i32[]` the counts are copied back through, on the Nish heap,
4 bytes a key of that span. A payload
buffer (`sqlite3_realloc64`) is allocated only when a record is not wholly on
its page, grows geometrically, and keeps 18 zeroed bytes past the record, the
slack SQLite's record decoder may read past a corrupt record's end. The current row is
unpacked lazily, on the first column read after a move, and cached until the
cursor moves. A steady-state row loop therefore allocates nothing; a test
reads 10,000 rows under `SQLITE_DEFAULT_MEMSTATUS=1` and checks that SQLite's
memory high-water mark does not move. Another
(`tests/link/std_sqlite_cursor_count`, linked with
`SQLITE_DEFAULT_MEMSTATUS=1`) pins `countRange`'s buffer reuse: a second pass
of integer seeks and range counts leaves SQLite's memory in use and its
high-water mark where the first pass left them. `selectRow` allocates the `Cursor`'s
byte buffer, 11 bytes a column: the list's indices, 2 bytes each, then a
9-byte slot each for `readRow`'s answers. It empties and refills that
buffer, which keeps its storage, so it allocates only for a list longer than
any chosen before, and a loop that reopens the cursor (which forgets the
choice) and chooses the same columns again allocates nothing; `readRow` then copies text and blob bytes into the caller's
`text` and allocates nothing. A test walks 2,000 rows, one in four
on overflow pages, with `readRow` twice after a first pass and checks the
same high-water mark, which counts SQLite's allocator only, not the Nish
heap.

`nishsqlite_close` closes a connection's cursors before its statements.

## What the adapter calls

SQLite's internal functions are `static` in the amalgamation
(`SQLITE_PRIVATE`), so the adapter can call them only from the same
translation unit. The calls, all of them:

- B-tree: `main`'s `Btree` read from the connection's `aDb[0]`,
  `sqlite3BtreeTxnState`, `sqlite3BtreeCursorSize`,
  `sqlite3BtreeCursorZero`, `sqlite3BtreeCursor`, `sqlite3BtreeCloseCursor`,
  `sqlite3BtreeCursorHasMoved`, `sqlite3BtreeGetMeta`,
  `sqlite3BtreeFirst`, `sqlite3BtreeLast`, `sqlite3BtreeNext`,
  `sqlite3BtreePrevious`, `sqlite3BtreeEof`, `sqlite3BtreeTableMoveto`,
  `sqlite3BtreeIndexMoveto`, `sqlite3BtreeIntegerKey`,
  `sqlite3BtreePayloadSize`, `sqlite3BtreePayloadFetch`, `sqlite3BtreePayload`.
- Schema: `sqlite3FindIndex` and `sqlite3TableColumnAffinity`, at open, for the
  affinity of an index's first key column, which `countRange` checks.
- Records and keys: `sqlite3KeyInfoAlloc`, `sqlite3KeyInfoRef`,
  `sqlite3KeyInfoUnref`,
  `sqlite3VdbeRecordCompare`, `sqlite3VdbeSerialTypeLen`,
  `sqlite3VdbeSerialGet`, `sqlite3Get8byte`, `sqlite3GetVarint32` (through
  `getVarint32`) and the table `sqlite3SmallTypeSizes`,
  `sqlite3VdbeMemInit`, `sqlite3VdbeMemSetInt64`, `sqlite3VdbeMemSetStr`,
  `sqlite3VdbeMemSetNull`, `sqlite3VdbeMemRelease`.
- Public API: `sqlite3_set_authorizer`, `sqlite3_rollback_hook`,
  `sqlite3_get_autocommit`, `sqlite3_db_mutex`, `sqlite3_mutex_enter`,
  `sqlite3_mutex_leave`, `sqlite3_malloc64`, `sqlite3_realloc64`,
  `sqlite3_free`, the `sqlite3_value_*` accessors, and the statement and
  `sqlite3_str` API for the schema check (with `sqlite3_prepare_v3` for
  `beginRead`'s and `endRead`'s kept statements).

A row's record is read once, on the first column read of the row: `row_of`
walks its header into the cursor's two field tables, each field's serial
type and where its bytes start, with `sqlite3VdbeRecordUnpack`'s bounds and
no `Mem` a field, and `field_value` then decodes a column from its serial
type when it is read: an integer, NULL, or a TEXT's or BLOB's bytes in
place, as `sqlite3VdbeSerialGet` reads them, and anything else (a REAL, or a
TEXT or BLOB read as an integer) through `sqlite3VdbeSerialGet` and
`sqlite3_value_int64`, so every answer is the one a `Mem` gave before. An
index entry's `rowid()` is read off the record's end without the walk, as
`sqlite3VdbeIdxRowid` reads it: the header's last byte is the rowid's serial
type ([The hot path](#the-hot-path) has the in-place read). `readRow` (`nishsqlite_cursor_read_row`) calls nothing the
per-column reads do not: under the connection's mutex, taken once for the
row, it reads the header once and each chosen column with `field_value`.
`record` (`nishsqlite_cursor_record`) copies the payload with
`sqlite3BtreePayloadFetch` or `sqlite3BtreePayload` and decodes nothing.
`selectRow` calls no adapter function.

`nextRowid` and `previousRowid` (`nishsqlite_cursor_next_rowid` and
`nishsqlite_cursor_previous_rowid`) call what `next` and `previous` call, and
on a row what `rowid` calls, under one take of the mutex; on a table row
they skip `rowid`'s `sqlite3BtreeCursorHasMoved`, since a step that answered
a row left the cursor valid on it. A rowid is any
`i64`, so the one `i64` they answer cannot also carry the status: on a step
that lands on no row they answer `INT64_MIN`, and keep the step's status
(`SQLITE_ROW`, `SQLITE_DONE` or the failing code) in the cursor's
`step_rc`. Only when the answer is `INT64_MIN` does `std/sqlite.ts` make a
second call, `nishsqlite_cursor_step_status`, which reads that kept slot
(`SQLITE_MISUSE` for a closed cursor), so a row whose rowid really is -2^63
answers `Ok` and every other row costs one call. The status does not ride
in a `Result<i64, i32>` across the FFI, which is a heap value in Nish. The slot
is the cursor's own, written by every `nextRowid` or `previousRowid`, so it
holds nothing across a close or an `endRead`; the two calls are made back to
back in `std/sqlite.ts`, with no other call on the cursor between them.

The step and the status read are two calls, and each takes and releases the
mutex on its own, so the pair is not one locked section. Under `--threads`
that leaves no window another thread can use: the cursor table is the
thread's own (above), so a handle carried to another thread names that
thread's cursor or answers `MISUSE`, and no other thread's call can write
this cursor's `step_rc` between the two.

What it writes, all of it: its own allocations, and the caller's buffers a
`readRow` passes; in the `KeyInfo` it allocated,
`aSortFlags` (the per-column `DESC` flags `sqlite3KeyInfoAlloc` leaves zero,
the way SQLite's own code generator fills them; `aColl` stays zero, which is
`BINARY`); in the row's `UnpackedRecord`, `nField`, which SQLite's caller
sets before an unpack; and the cursor's seek `UnpackedRecord`, zeroed at open
and given `pKeyInfo` and `aMem` then, and `nField`, `default_rc`, `errCode` and
`eqSeen` before each seek or count, as the VDBE's `OP_SeekGE` fills its own.
It writes no member of `BtCursor`, `Btree`, `BtShared`, `Mem` (only through
`sqlite3VdbeMem*`) or `sqlite3`. Of `BtCursor` it reads `eState`, `curFlags`
and `info.nKey`, for `seekRowid`'s answer on the row it is on and its step
back.

The seek follows `OP_SeekGE`/`OP_SeekGT`/`OP_SeekLE`/`OP_SeekLT`:
`sqlite3BtreeIndexMoveto` with `default_rc` +1 for GE and LT and -1 for GT and
LE, then one `sqlite3BtreeNext` or `sqlite3BtreePrevious` when the cursor
landed on the wrong side.

`countRange` seeks the same way to the first entry at or after `lo` (`hi`
under `DESC`), sets `default_rc` to 0, and walks with `sqlite3BtreeNext`; a
seek whose key the cursor's own leaf brackets searches that leaf alone, and
the walk steps within a leaf itself (see "Seeking from the cursor's own
leaf"). Each
entry's record (read off its leaf in place, or through
`sqlite3BtreePayloadFetch`, or copied as a column read copies it) is compared
with the one-value key: equal counts it, after it moves `k` on in index order
and compares again, and past the last `k` the walk ends; an integer first
field read in place makes the same decision from its value alone. A
NULL sorts before every number and a TEXT or BLOB after, so neither is
counted, and a REAL compares with `k` by value; `col = k` counts the same.

## What a read fetches

Every page a B-tree call reads is one `sqlite3PagerGet`, and one
`sqlite3PcacheFetch` under it, a hit or a miss. A cursor keeps its table's
root page, so a seek from elsewhere fetches one page per level below the root
and a step within a leaf fetches none. Beyond that:

- `beginRead`'s `PRAGMA main.schema_version` takes the read lock, which
  fetches page 1, and reads the cookie from it. It replaced a
  `SELECT 1 FROM main.sqlite_schema LIMIT 1`, whose cursor fetched page 1 a
  second time. The schema needs no check here: an open checks the cookie under
  the transaction (see "The schema check").
- `seekRowid(r)` from the row `r + 1` steps back with `sqlite3BtreePrevious`,
  the mirror of `sqlite3BtreeTableMoveto`'s own step on from `r - 1`: a walk
  down the rowids fetches a page only at a leaf's edge. When the row before is
  not `r` (a gap) or there is none (the first row), it seeks from the root as
  before.

The step back can cost more than the plain descent it replaces. At a gap
where `r + 1` is the first cell of its leaf, `sqlite3BtreePrevious` fetches
the previous leaf (and the interior page above it) to find the row before
`r` is not there. The fallback seek then starts from that row, `r - 1`, so
`sqlite3BtreeTableMoveto`'s own step on from `r - 1` fetches the leaf of
`r + 1` again before it descends. A seek to such a gap fetches two pages more
than a descent from elsewhere; `feed-fetches.c` pins exactly that (exit 20).
Where `r + 1` begins a subtree rather than a leaf, each step crosses the
levels above it too: on a three-level table the scratch run measured four
pages more, and the bound is 2 × (levels − 1). Such a seek answers 0 either
way. A step back that lands below `r` already proves `r` absent, so answering
0 there without the fallback seek would remove the cost; it is not made here.

The counts below are those of the page cache path, which `:memory:` and a
file database take unless a caller sets `PRAGMA mmap_size` (the adapter sets
none). A file read through mmap fetches its pages above page 1 with
`getPageMMap`, which bumps neither count, so there they read lower.

A feed read (20 index entries newest first, 20 posts down the rowids, 20
authors, one like count) on the contest seed, each suspect measured on its
own under `sqlite3_db_status` (`CACHE_HIT + CACHE_MISS`). "previous" moves to
the next post with `previous()`; "seek-only" with `seekRowid`, as
`bench/sqlite`'s `walkFeed` does. A 0 is a measured zero:

| Cursor op | Before, previous | Before, seek-only | After, previous | After, seek-only |
| --- | ---: | ---: | ---: | ---: |
| `beginRead` | 2 | 2 | 1 | 1 |
| `reopenCursor`, 4 per pass | 0 | 0 | 0 | 0 |
| index `first` (3 levels) | 3 | 3 | 3 | 3 |
| index `next` × 19, index `rowid` × 20 | 0 | 0 | 0 | 0 |
| `countRange`: its index seek | 3 | 3 | 3 | 3 |
| `countRange`: its walk | 0 | 0 | 0 | 0 |
| posts: first `seekRowid` | 3 | 3 | 3 | 3 |
| posts: 19 moves on | 1 (`previous`) | 38 | 1 (`previous`) | 1 |
| authors: 20 `seekRowid`s | 41 | 41 | 41 | 41 |
| moved and restore checks | 0 | 0 | 0 | 0 |
| record, `columnI64`, `columnInto`, `readRow` | 0 | 0 | 0 | 0 |
| `endRead` | 0 | 0 | 0 | 0 |
| **Total** | **53** | **90** | **52** | **52** |

On `bench/sqlite`'s database the index has four levels, so `first` costs 4
and the totals are 54 and 91 before, 53 after. Why each kept source is
inherent:

- **`beginRead`, 1:** the read lock fetches page 1 and the cookie is read from
  it; no read can take the lock without it.
- **`reopenCursor`, 0:** a close and an open. The open's shape check is keyed
  on the cookie, which page 1 already gave, and opening fetches no page until
  the first move.
- **Index `first`, one per level:** a descent from a fresh cursor fetches the
  root and every level below it. `next` and `rowid` then stay in the leaf.
- **`countRange`, one per level:** all of it is the seek to `k`; the walk over
  the like entries stays in the leaf it lands in. The feed's count is the
  first move of a reopened cursor, so it descends; a count on a cursor whose
  last count stopped on the leaf that holds `k` fetches no page.
- **Posts, 3 + 1:** the first post is a fresh descent, root and two levels;
  the 19 after it step back within leaves and cross one leaf edge.
- **Authors, 41:** 20 unrelated rowids. The first descent is 3; each of the
  19 after it restarts at the held root and fetches an interior page and a
  leaf, 2. Saving them would mean keeping positions beyond one cursor's own,
  or writing SQLite's cursor, which the adapter does not do.
- **Moved and restore checks, 0:** `sqlite3BtreeCursorHasMoved` reads the
  cursor's state only, and the adapter never calls `sqlite3BtreeCursorRestore`:
  with no write in the read transaction, no cursor is left needing a reseek.
- **Column and record reads, 0:** they read the cell on the page the cursor
  holds. A record that overflows would fetch its overflow pages; the feed's do
  not.

`tests/link/std_sqlite_cursor_feed/feed-fetches.c` counts `beginRead`, the
walk down the rowids and the leaf-edge gap with `sqlite3_db_status`.

## The hot path

A cursor call answers for its handle with one compare and one load when the
handle is the one the thread's last call named. The adapter keeps, per thread
(`NISH_TLS`, `_Thread_local` under `--threads`), the last handle a lookup
answered and its cursor object (`nishsqlite_last_h`, `nishsqlite_last_cur`).
Each cursor entry (`NISH_SQLITE_CURSOR_ENTRY`), `close` and
`nishsqlite_cursor_lend` look the handle up through `cursor_of`: it compares
the handle with the first and loads the second, and on a miss makes the full
slot check inline (`cursor_slot`: index, generation, live slot), which fills
the pair only when it finds the cursor.
An open fills it too, with the handle and cursor it has just made, so the program's
next call, most often on the cursor it opened, compares and loads. The pair
holds nothing else. Every place a cursor slot goes back, `unlocked_cursor_close`
and `cursors_invalidate` (`endRead`, `exec`, a writing `step`, the authorizer
and the rollback hook), clears it before the slot is given, so a cached handle
names a live cursor or nothing: a closed, invalidated or other thread's cursor
misses the cache and the slot check answers `SQLITE_MISUSE`, and a forged
handle equals the cached one only if it is that cursor's own handle. Handle 0
compares equal to the cleared pair, whose cursor is NULL, so it is
`SQLITE_MISUSE` too. `withRecord`'s lend (`nishsqlite_cursor_lend`) hides the
thread's tables for its callback by setting their lengths to 0, which the pair
would answer past, so the lend clears it too; inside the callback every handle,
the lent cursor's own included, misses and the slot check answers
`SQLITE_MISUSE`.
The give-back (`nishsqlite_cursor_give_back`) puts back the pair the lend
held, copied from the pair itself only once the lend has succeeded, so a lend
refused inside another lend keeps nothing and the walk's next call on the lent
cursor hits as it did before. Without it every `withRecord` cost the next call
a miss: `bench/sqlite`'s `notesview` on `notes-overflow.db` made 61,269
instructions a call against base's 60,899, and with it 60,916 (`notes-small.db`
39,098 against 39,081; cachegrind, 20 against 120 calls).
`tests/link/std_sqlite_with_record` fails ("after it the cursor reads again")
when the pair is kept before the lend succeeds.

The entries `NISH_SQLITE_CURSOR_ENTRY` makes (`next`, `previous`, `first`,
`seekRowid`, `columnInto` and the rest), and `rowid`, make the miss in the
entry, with no call. `cursor_slot` indexes the thread's slot table, compares
the slot's generation with the handle's and tests its object, and only when
all three hold sets the pair to the handle and the object; the entry then
runs on that object. A handle that names nothing answers NULL and leaves the
pair as it was, and the entry answers `SQLITE_MISUSE` (or its NULL answer)
from the NULL cursor exactly as a hit on a cleared pair does. A handle that
names nothing so displaces nothing: the next call on the cached cursor still
hits (`tests/runtime/sqlite-cursor-reuse-test.c` and `sqlite-rowid-test.c`
pin it). `cursor_slot` makes no `h > 0` test, which `slot_of` makes: the
generation compare makes it. A negative handle's `h >> 16` is negative and
no slot's generation is, and handle 0 indexes slot 0, which is never handed
out and has generation 0 and no object. The slot check uses only scratch
registers and calls nothing, so where an entry's work is a leaf compare (a
seek to the current row or the one before, an in-place `rowid`, a column of
the current record) it pushes nothing and has no stack canary on either
path, and the work that needs a frame (`seek_rowid_descend`,
`seek_rowid_back`, `index_rowid_walk`, `field_value_mem`, the cell parse
`parse_cell`) is in noinline helpers it tail-calls or calls only when the
leaf answer does not hold.

`clang -O2 -S -Iruntime -Iruntime/sqlite -DSQLITE_OMIT_SHARED_CACHE
-DSQLITE_THREADSAFE=0 runtime/sqlite/nish-sqlite.c` gives `nishsqlite_cursor_next`
and `nishsqlite_cursor_seek_rowid` (the default build), each with its miss
inline (the last block of each):

```asm
nishsqlite_cursor_next:
	pushq	%rbx
	cmpl	nishsqlite_last_h(%rip), %edi
	jne	.LBB423_6
	movq	nishsqlite_last_cur(%rip), %rbx
	testq	%rbx, %rbx
	je	.LBB423_9
	cmpl	$0, 176(%rbx)
	je	.LBB423_9
.LBB423_3:
	movq	24(%rbx), %rdi
	callq	sqlite3BtreeNext
	...
.LBB423_4:
	popq	%rbx
	retq
.LBB423_6:
	movzwl	%di, %ecx
	movl	$-21, %eax
	cmpl	nishsqlite_cursors+8(%rip), %ecx
	jge	.LBB423_4
	movq	nishsqlite_cursors(%rip), %rdx
	movl	%ecx, %ecx
	leaq	(%rcx,%rcx,2), %rcx
	movq	(%rdx,%rcx,8), %rbx
	movl	%edi, %esi
	sarl	$16, %esi
	cmpl	%esi, 8(%rdx,%rcx,8)
	setne	%cl
	testq	%rbx, %rbx
	sete	%dl
	orb	%cl, %dl
	jne	.LBB423_4
	movl	%edi, nishsqlite_last_h(%rip)
	movq	%rbx, nishsqlite_last_cur(%rip)
	cmpl	$0, 176(%rbx)
	jne	.LBB423_3
.LBB423_9:
	movl	$-21, %eax
	popq	%rbx
	retq
nishsqlite_cursor_seek_rowid:
	cmpl	nishsqlite_last_h(%rip), %edi
	jne	.LBB425_1
	movq	nishsqlite_last_cur(%rip), %rdi
	testq	%rdi, %rdi
	je	.LBB425_11
.LBB425_4:
	movl	$-21, %eax
	cmpl	$0, 168(%rdi)
	je	.LBB425_5
.LBB425_9:
	retq
.LBB425_11:
	movl	$-21, %eax
	retq
.LBB425_5:
	movq	24(%rdi), %rax
	cmpb	$0, (%rax)
	jne	seek_rowid_descend              # TAILCALL
	testb	$2, 1(%rax)
	je	seek_rowid_descend              # TAILCALL
	movq	48(%rax), %rax
	subq	%rsi, %rax
	jne	.LBB425_12
	movq	$1, 176(%rdi)
	movl	$1, %eax
	retq
.LBB425_12:
	cmpq	$1, %rax
	je	seek_rowid_back                 # TAILCALL
	jmp	seek_rowid_descend              # TAILCALL
.LBB425_1:
	movzwl	%di, %ecx
	movl	$-21, %eax
	cmpl	nishsqlite_cursors+8(%rip), %ecx
	jge	.LBB425_9
	movq	nishsqlite_cursors(%rip), %rdx
	movl	%ecx, %ecx
	leaq	(%rcx,%rcx,2), %r8
	movl	%edi, %r9d
	movq	(%rdx,%r8,8), %rdi
	movl	%r9d, %ecx
	sarl	$16, %r9d
	cmpl	%r9d, 8(%rdx,%r8,8)
	setne	%dl
	testq	%rdi, %rdi
	sete	%r8b
	orb	%dl, %r8b
	jne	.LBB425_9
	movl	%ecx, nishsqlite_last_h(%rip)
	movq	%rdi, nishsqlite_last_cur(%rip)
	jmp	.LBB425_4
```

`next` pushes `%rbx` before the compare, for the cursor it holds across its
`sqlite3BtreeNext` call and its miss; `seekRowid` pushes nothing on either
path. The miss is 18 instructions up to the pair's store, with no call,
where the outlined path called `<entry>_miss`, then `cursor_refresh`, then
ran the entry again.
On `bench/sqlite`'s `feed-cursor-walk` it makes 119,700 instructions a call
against 121,861 with the outlined miss (cachegrind, 100 against 1,100 calls),
level with the C cursor twin's 119,986.

`THREADSAFE=0` defines `sqlite3_mutex_enter` and `sqlite3_mutex_leave` as
empty, so `NISH_SQLITE_LOCKED` compiles to nothing there. `THREADSAFE=2` (the
`--threads` build) keeps both calls, each behind a NULL test of the mutex the
cursor read at open; the same compile with `-DSQLITE_THREADSAFE=2` gives:

```asm
	movq	8(%r14), %rbx
	testq	%rbx, %rbx
	je	.LBB420_5
	movq	%rbx, %rdi
	callq	*sqlite3Config+128(%rip)
	...
	testq	%rbx, %rbx
	je	.LBB420_10
.LBB420_9:
	movq	%rbx, %rdi
	callq	*sqlite3Config+144(%rip)
```

Multi-thread mode allocates no connection mutex, so the mutex is NULL and both
calls are skipped at run time; the adapter changes nothing here. With
`-DNISH_THREADS=1` the compare and the load read the pair through `%fs`
(`cmpl %edi, %fs:nishsqlite_last_h@TPOFF`).

An index entry's `rowid()` is read in place when the record is all on its
page and its header-length varint is one byte (a header under 128 bytes): the
header's last byte is the serial type, and a type of 1 to 6 names a 1, 2, 3,
4, 6 or 8-byte big-endian integer at the record's end, read with one 8-byte
`memcpy` and `__builtin_bswap64` when the record is at least 8 bytes long and
byte by byte otherwise, then sign-extended from its width. Anything else (a
longer header, a record on overflow pages, a rowid of serial type 8 or 9, or a
header longer than the record) takes the old path: `record_of`,
`getVarint32` and `serial_int`. `nextRowid` and `previousRowid` read through
the same function (`step_rowid` calls `unlocked_cursor_rowid`), so an index
walk by either takes the in-place read too. The answer is the same either way;
`tests/runtime/sqlite-rowid-test.c` walks an index of each kind (records of 3
to 11 bytes, a 130-column header, keys on overflow pages) at every integer
width, by `next` and `rowid` and again by `nextRowid`, and checks every rowid
against SQL's.

### The hit paths with no frame

What the outlining saves, per call, is cachegrind's instruction count (valgrind
3.22) on a micro that makes one cursor call a loop (a loop written for this
measurement, not in the repository; `bench/sqlite`'s `--base` runs in
[BENCHMARKS.md](BENCHMARKS.md#sqlite-cursor-hit-paths-with-no-frame) are the
ones that rerun from `main`), as (Ir at 21,000 calls −
Ir at 1,000) / 20,000, against base `e0a77ddd`; each mode's output at 2,000
calls is byte-identical on both sides:

| Call | Base | This change |
| --- | ---: | ---: |
| `seekRowid`, the cached row | 62.00 | 44.00 |
| `seekRowid`, the row before | 148.80 | 130.84 |
| `seekRowid`, a far row | 1,041.61 | 1,039.70 |
| `rowid`, an index entry | 86.00 | 68.00 |
| `rowid`, a table row | 42.00 | 28.00 |
| `next`, a table | 80.67 | 80.67 |
| `next`, an index | 75.81 | 75.81 |
| `previous` | 63.87 | 63.87 |
| `previousRowid` | 120.94 | 120.94 |
| `record` | 93.00 | 79.00 |
| `columnI64` | 129.00 | 99.00 |
| `columnType` | 122.00 | 84.00 |
| `columnInto` | 163.00 | 135.00 |
| two cursors, alternating (every call a miss) | 118.00 | 116.00 |

`next`, `previous` and `previousRowid` spend their call in SQLite's
`sqlite3BtreeNext` and `sqlite3BtreePrevious`, which keep their frames, so
they do not move. In the `--profile speed` build (`-O3`,
`-fstack-protector-strong`), `nishsqlite_cursor_` `column_into`,
`column_type`, `count_at`, `counts_into`, `first`, `next`, `previous`,
`seek_rowid`, `step_status`, `record` and the `key_` entries make their
compare with no push and no canary (read from `objdump -d`; `next` and
`previous` push after it). These keep one: `rowid` pushes one register before
its compare (the stack alignment for its cold `parse_cell` call);
`column_i64` saves three registers and `close` one; `last`, `seek`, `lend`
and `count_range` keep a stack canary; `next_rowid`, `previous_rowid` and
`read_row` keep a frame for the calls on their path.

Measured and dropped, each against the same micro:

- A miss that ran the entry on a NULL body instead of a second call:
  +1,770 bytes of `.text` at `-Oz`.
- The slot lookup inside each entry's miss: +2,004 bytes.
- One refresh shared in the entry rather than a per-entry miss: the cached
  seek at 46 against 44, and +871 bytes.
- `field_value` and `columnI64` forced inline: no instruction fewer, +221
  bytes. With no forcing at all, `columnType` 130 and `columnInto` 167, both
  above base.
- `rowid` outlined before its cell parse: an index entry 80 and a table row
  35, against 68 and 28.
- `preserve_most` on the helpers' callers too: no gain.
- `cursor_refresh` through `cursor_lookup`: the alternating pair at 166
  against base's 118; with the slot check inlined, 128; with the live miss a
  tail call, 124. Writing the check by hand, the generation first, leaves
  one register to save and gives 116.
- `close` through the entry macro: a close forgets the cached pair, so the
  next close in `bench/sqlite`'s `open-close` misses, and the refresh and
  second run of the entry cost 670 instructions an open and close against
  base's 628 (cachegrind on the build with `close` through the macro, this
  branch's 605214df, in an earlier container than the figures below).
  `close` keeps the base lookup (`cursor_of`). On the final code `open-close`
  costs 1,289 instructions a call on both sides and `open-close-read` 9,409
  against 9,455 (`node bench/sqlite/run.mjs --instructions --base e0a77ddd`,
  cachegrind, 100 against 1,100 calls).

Kept: `parse_cell` outlined, `record` 82 → 79 for 40 bytes. The cuts dropped
before this one, and not redone, are the 16-entry handle cache, reading
records in place or as JSON from C, `withRecord` lending (#3195), a
leaf-local `seekRowid` (#3261, below) and an inline cache miss (below),
which the next section takes up again against this design.

### The miss inline

The outlined miss above makes a missed call cost two calls more than a hit:
`<entry>_miss`, `cursor_refresh` and the entry run again. Making the slot
check in the entry instead (`cursor_slot`, inlined into `cursor_of`) leaves
the hits as they were and takes 16 to 18 instructions off each miss.
Cachegrind (valgrind 3.22) on a micro that makes one cursor call a loop
(written for this measurement, not in the repository; both sides `clang -O3
-fstack-protector-strong` with `scripts/build.sh`'s SQLite options), as
(Ir at 21,000 calls − Ir at 1,000) / 20,000, the loop included, against base
`fd376eba`:

| Call | Base | This change |
| --- | ---: | ---: |
| `rowid`, the cached handle | 23.00 | 23.00 |
| `rowid`, two cursors alternating (every call a miss) | 59.00 | 41.00 |
| `seekRowid`, the cached handle and row | 25.00 | 25.00 |
| `seekRowid`, two cursors alternating | 61.00 | 45.00 |
| `rowid`, alternating with a handle that names nothing | 38.50 | 21.50 |
| `rowid`, an index entry | 158.00 | 158.00 |

`bench/sqlite`'s `--instructions` gives `feed-cursor-walk` 119,700
instructions a call against base's 121,861, level with the C cursor twin's
119,986. Timed, `node bench/sqlite/run.mjs --cpu x86-64-v3 --base fd376eba8
--no-rust --rounds 12` on an AMD Ryzen 9 9950X (base minus this change,
median, then the build-against-its-copy band): `feed` +534 ns (4.9%, band
0.9%), `feed-cursor-count` +146 ns (3.7%, band 0.2%), `feed-cursor-walk`
+96 ns (1.7%, band 0.5%), `feed-cursor-row` +49 ns (0.8%, band 0.1%);
`walk-seek-random`, `feed-cursor-record` and `feed-cursor` within their
bands, and `walk-next` −26 ns against a 24 ns band (its hit runs the same
instructions on both sides; only its push moves before the compare). At
`-Oz` the adapter is 1,074 bytes smaller ([`tests/runtime-budgets.js`](../tests/runtime-budgets.js)):
the 22 misses and the refresh pair go, and `cursor_of`, which `-Oz` leaves
out of line, takes the check.

### What a seek costs, and what was tried

`walk-seek-random` (`bench/sqlite/main.ts`) makes 20 `seekRowid` calls a
call on the `users` table, each to a rowid drawn by a xorshift from 1 to
100,000, twice the 50,000 users. The table's rowids are 1 to 50,000 with no
gap, so about half the seeks hit a row and half miss past the last one. That
table is three levels deep on 4 KiB pages (a root, an interior level, the
leaves), so a seek from the root reads three pages. In each of the three runs in
[BENCHMARKS.md](BENCHMARKS.md#the-cursor-hot-path-item-by-item), base Nish
and the C cursor twin, which calls `sqlite3BtreeTableMoveto` with no adapter
between, lie within 13 ns a seek of each other (0.1, 6.3 and 13.0 ns, at
medians of 307.6 to 322.0 ns for the twin): nearly all of a seek is SQLite's
descent, not the adapter.

Where the descent goes comes from valgrind 3.22's cachegrind and callgrind on
the C twin's `walk-seek-random`, as the difference between a 1,000-call and a
2,000-call run: about 1,246 instructions and 6 L1 data read misses a seek,
the record read on a hit included (the runs are in
[BENCHMARKS.md](BENCHMARKS.md#the-cursor-hot-path-item-by-item)):

- In the 2,000-call run, `sqlite3BtreeTableMoveto`'s own lines take 65% of
  the read misses. Most of them are on the line that skips a cell's
  payload-size varint (`while( 0x80 <= *(pCell++) )`, 41% of all misses),
  which is the first touch of each cell the binary search probes. A miss is
  cell content the search has not read before, not page bookkeeping.
- `moveToChild`, with the page fetch under it (`getAndInitPage`, then
  `getPageNormal` and `pcache1Fetch`), takes about 298 instructions a seek,
  and `moveToRoot` about 99, both inclusive.

Five changes were measured against `ae8f4320`, each in interleaved rounds
beside a byte-identical copy of the build (the A-vs-A band). One shipped:

- **The handle lookup.** Under `THREADSAFE=0`, `seekRowid`,
  `previousRowid`, `record` and `countRange` make no mutex call (read from
  the `clang -S` output for the adapter). Under `THREADSAFE=2` each of the two calls sits behind a
  NULL test, which a `NOMUTEX` open passes. A cache miss that indexed the slot
  table inline, rather than calling `cursor_lookup`, left `feed-cursor-walk`
  4 ns from base against a 47 ns band. It was dropped.
- **A seek on the current leaf.** A fast path in
  `unlocked_cursor_seek_rowid` searched only the cursor's leaf when the cursor
  was valid on an intKey leaf and the key lay between that leaf's first and
  last rowids. It set `ix`, `info` and the flags as `sqlite3BtreeTableMoveto`
  would, and skipped `moveToRoot`. It rested on this B-tree invariant:
  - a table's leaves hold disjoint, ordered rowid ranges, and their cells are
    in ascending order;
  - so a key between a leaf's first and last cells is on that leaf or in no
    leaf;
  - so a descent from the root ends on the same page at the same cell.

  The cursor being `CURSOR_VALID` means the page is still current, since a
  write saves or invalidates every cursor on the table. It ran
  `walk-seek-random` 2.4% slower, more than the band, and gained nothing on
  `feed-cursor-walk`, so it was dropped.
  SQLite's own shortcuts already answer a seek to the current row or the next
  one. A second version, bounded by the parent's cells either side of the
  leaf (so a key in the gap past a leaf's last cell is placed there too) and
  left to SQLite for its own same-row, next-row and last-row cases, was
  measured beside `countRange`'s leaf seek (see "Seeking from the cursor's
  own leaf"). It made 20 seeks within 8 rowids of each other 38% faster
  (2,184 → 1,356 ns a call), and `walk-seek-random` 2.3 to 2.8% slower across
  two runs against bands of 0.6%; a version that always declined the leaf
  search ran it 2 to 3% slower too, so the cost is as much the code's
  placement as its work. Far seeks must not slow, so it was dropped again.
- **Keeping interior pages pinned.** The profile points away from this. A seek
  rarely stays on its leaf, so `moveToRoot` releasing that leaf costs little.
  Pinning the interior pages could save at most the fetch path, about 397 of
  the 1,246 instructions a seek. It would leave the cell misses, which are
  most of the time. It needs edits to `sqlite3.c` and is a follow-up, not done
  here.
- **The record copy.** `record()` copies the payload once (one `memcpy` from
  `sqlite3BtreePayloadFetch`, or `sqlite3BtreePayload` across overflow pages)
  into the cursor's buffer, which grows only to the largest record and is
  kept (read from the code). This change does not touch it, and it was not
  measured here.
- **The range count**, the one change kept, follows.

`countRange` seeks once with `sqlite3BtreeIndexMoveto`, then walks forward.
Each entry's first field is read in place by `first_int` when the record's
header-length varint is one byte and the field's serial type is an integer: 1
to 6 (a sign-extended big-endian integer of 1, 2, 3, 4, 6 or 8 bytes), 8 (0) or
9 (1). Any other entry (NULL, a REAL, text, a blob, a longer header, or
a record shorter than its field) takes `sqlite3VdbeRecordCompare` as before. The
two agree on every integer-typed first field, so the counts are the same.
[The range count's walk, entry by entry](#the-range-counts-walk-entry-by-entry)
has how the walk reads and tallies an entry now.

On `feed-cursor-count` a call takes 7,926 ns against 8,580 on base, a gain
that clears the 188 ns band by more than three times
([`docs/BENCHMARKS.md`](BENCHMARKS.md#the-cursor-hot-path-item-by-item)).

`tests/link/std_sqlite_cursor_count` counts over keys stored in one, two,
three, four, six and eight bytes (`-1`, `-300`, 2^23−1 and 2^23, 2^31−1 and
2^31, 2^47−1 and 2^47, `INT64_MIN`), in both orders, beside NULLs, a REAL and
text. It fails when `int_order` drops the `DESC` reversal, when `serial_int`
stops sign-extending or decodes a three- or six-byte key as a shorter one, and
when `first_int` lets type 7 (a REAL) through. `first_int`'s other refusals are untested: a record shorter than its
first field and a serial type of 10 or 11. A valid database never stores
either, so no test reaches them; they guard a corrupt page.

### The range count's walk, entry by entry

A feed's one `countRange` walks about three entries of `likes_post_id_idx` a
post, so its cost is mostly the walk's per-entry work. On a leaf the cursor
is valid on, the walk reads its entries in a loop of its own, each with no
call into SQLite:

- **The record in place.** `cell_local` finds the cell as
  `sqlite3BtreeIndexMoveto` does (`findCellPastPtr`) and reads its
  record-size varint (one or two bytes, at most `maxLocal`), so a record all
  on the page is read there, with no `sqlite3BtreePayloadSize` and no parse
  of the cell into the cursor's cached `CellInfo` (`getCellInfo`), which the
  step clears again. `cell_order`, the leaf seek's compare, reads cells the
  same way.
- **The first field in place.** `first_int` reads a field of type 1 to 6 as
  the 8 bytes ending where it ends, byte swapped and shifted down with its
  sign, as `cell_order` does, when those 8 bytes start inside the page (or
  the copy) the record lies in; otherwise by `serial_int`.
- **The tally by value.** An integer entry past `hi` (below `lo` under
  `DESC`) ends the count; one before the `k` the walk is on is not counted;
  any other is counted at `out[v - lo]`, with `k` moved on to it. That is
  what the record compare answers for it, without setting `k`'s `Mem` per
  key: the `Mem` is set only before a compare that reads it.
- **The step.** The loop moves its own cell index and writes it back to the
  cursor once, with the cached cell cleared, as `count_next` does a step at a
  time; at the leaf's last cell `count_next` takes over.
- **The leaf's fields once.** The loop (`leaf_count`) reads each cell by
  `leaf_int`, which makes `cell_local`'s and `first_int`'s reads together
  from the leaf's fields copied once into a `leaf_view`: the page, its end,
  its cell index, the offset mask, `maxLocal` and `max1bytePayload`. Read
  through the `MemPage`, the compiler loaded each again for every cell,
  since the loop stores into the counts, an `int64_t` array that might be
  any of them; it also kept the `DESC` test and the `INT32_MAX` check in the
  loop. `leaf_count` is inlined once per order, so each has no `DESC` test
  per cell, and the room below `INT32_MAX` is checked once a leaf: a leaf
  that could pass it is handed to the general read, which checks each entry.
  A cell's offset is read as one 2-byte load, byte swapped, where SQLite's
  `get2byteAligned` reads two bytes under clang (its `GCC_VERSION` test).
  On the challenge server's request mix (callgrind, 5,000 iterations of
  its load) an entry costs 44 instructions in the walk, against 57, and
  `nishsqlite_cursor_count_range` 4,273 instructions an iteration, against
  5,461.

An entry the loop cannot read in place (an interior page's, a record that
overflows or is empty, a first field that is not an integer) stops it on that
entry, which takes the general read: `record_of` and the record compare, as
before. The counts are copied back to Nish in one call,
`nishsqlite_cursor_counts_into`, into the `Cursor`'s own `i32[]`, in place of
one `nishsqlite_cursor_count_at` call a key: `std/sqlite.ts` cannot pass an
`i64[]` to C (`docs/LANGUAGE.md` lists the array types a declared function
takes), and no count exceeds `INT32_MAX`, the most entries a count answers.

`tests/runtime/sqlite-leaf-seek-test.c` compares every count with SQL's on
ASC, DESC, overflowing, one-leaf and empty indexes with NULL, REAL and TEXT
keys beside the integers, and each cursor's final place with a cold
cursor's. It fails (MUTANTS_B) when the walk ends one key early, ignores
`DESC`, leaves its cell index unwritten, stops sign-extending, stops a leaf
one cell early, or leaves `k`'s `Mem` behind before a compare. Two of the
loop's guards are read from the code only: an integer entry before the `k`
the walk is on, which an index's order gives only on a corrupt page, and the
record's end against `aDataEnd` (SQL-7 in
[security/sqlite.md](security/sqlite.md)).

`tests/runtime/sqlite-seek-test.c` checks `seekRowid` against a fresh
cursor's cold `sqlite3BtreeTableMoveto`. It covers tables of one, two and
three levels, with gaps, deleted rows and the `INT64_MIN` and `INT64_MAX`
keys. Every present rowid, every gap, one below the first and one above the
last are sought in random order. For each seek it compares the answer, the
rowid and the record bytes, then the `next`, `previous`, `nextRowid` and
`previousRowid` that follow. On rows spread over each table it then seeks
to the old key of a cursor stepped with no read and of one SQLite has
cleared, which the cursor's cached key still names: the answers from that key
(a seek to the row the cursor is on, or one row back) fail it (exit 14)
without their `eState` or `BTCF_ValidNKey` check. It failed (exit 15) on the leaf fast path with
its range widened by one cell. That mutant ran against the fast-path
prototype before it was dropped; this tree has no fast path, so it cannot be
re-run here.

### Seeking from the cursor's own leaf

A feed page counts each post's likes with `countRange(id, id)` on one
cursor, newest post first, so each count's key is just below the last one's.
Before this change every count descended from the root: the walk ended on
the entry past the last key, or, past the index's last entry,
`sqlite3BtreeNext` left the cursor at the root on no row. SQLite's
`sqlite3BtreeIndexMoveto` shortcuts only a key at or after the cursor's last
cell, or on the index's last leaf. Two changes keep the next count on the
leaf, in `runtime/sqlite/nish-sqlite.c`:

- **`leaf_seek`.** When the cursor is `CURSOR_VALID` on an index leaf, it
  compares the key with the cell the cursor is on, then with the leaf's
  first cell (key before it) or last (key after it). A key the leaf brackets
  is binary-searched between those cells, and the cursor is placed on the
  first cell at or after the key, as `sqlite3BtreeIndexMoveto` with
  `default_rc` +1 places it (answering res > 0). A key before the leaf's
  first cell is left to SQLite unless the leaf is the root. A key after its
  last cell, when no leaf follows (`cursorOnLastPage`), places the cursor on
  that last cell with res < 0, so the count's step past it ends the count as
  before; on any other leaf it is left to SQLite. A neighbouring leaf, read
  through the parent's divider cells, was tried too, and added more compares
  to the common path than it saved.
- **`count_next`.** The walk steps within a leaf by moving `ix` on and
  clearing the cached cell, which is what `sqlite3BtreeNext` does there, and
  on the index's last entry (the last cell of the last leaf) it ends the walk
  without moving, so the cursor stays on that entry instead of the root.
  Anywhere else it is `sqlite3BtreeNext`.

The compare (`cell_order`) reads an integer first field of serial type 1 to
6 in place, as `first_int` does, and any other record through
`sqlite3VdbeRecordCompare`; a cell whose record leaves its page, or a
compare that sets `errCode`, stops the leaf seek and the count descends from
the root. The answer cannot change. The leaf seek runs on a cursor whose
pages are current: a write through the adapter frees every cursor
(`nishsqlite_authorize`), and a write that bypasses it leaves SQLite's
cursors on the changed tree in `CURSOR_REQUIRESEEK`, which the leaf seek
declines. Index entries are unique and ordered across a B-tree's leaves, so
the first entry at or after a key the leaf brackets is on that leaf, and on
the last leaf an entry after its last cell is in no leaf.

The Nish contract is the same: a count leaves the `Cursor` on no row, so
`next`, `previous` and the column reads answer `SQLITE_MISUSE` after it. Only
the B-tree cursor under it keeps the entry the walk stopped on, which no
Nish call reads.

This reads and sets fields of SQLite's own structures that are not its API:
`BtCursor`'s `eState`, `ix`, `iPage`, `pPage`, `info.nSize` and `curFlags`
(`BTCF_ValidNKey`, `BTCF_ValidOvfl`, `BTCF_AtLast`), `MemPage`'s `leaf`,
`intKey`, `isInit`, `nCell`, `maxLocal`, `aData`, `aDataEnd` and its cell
index, and the static `findCellPastPtr` and `cursorOnLastPage`, as they are
in SQLite 3.54.1, the amalgamation `runtime/sqlite/sqlite3.c` holds. A new
SQLite needs `tests/runtime/sqlite-leaf-seek-test.c` to pass before it is
taken.

`tests/runtime/sqlite-leaf-seek-test.c` builds ASC, DESC, overflowing,
one-leaf and empty indexes on 512-byte pages and counts every key and gap,
near keys, spans, runs of 40 consecutive keys down and up, and counts after
`first`, `last`, a seek, a write that saved the cursor, and on a fresh
cursor. Each count is compared with SQL's `count(*)`, each cursor's final
place with a cold cursor's, and wherever `leaf_seek` answers, its entry with
`sqlite3BtreeIndexMoveto`'s from the root. Each of these mutants fails it: a
binary search that lands a cell early, a key equal to a cell sorting before
it, no first-cell guard off the root, no last-page check past the leaf,
`DESC` ignored, no sign extension of the in-place integer, the leaf seek
taken on a `CURSOR_REQUIRESEEK` cursor, and `count_next` ending the walk at
any leaf's end. Four of `cell_order`'s guards are read from the code only (a
record that leaves its page, one past `aDataEnd`, an integer field past the
record's end, an 8-byte load before the page's start): a valid database
gives none of them, and no test fails without them
([security/sqlite.md](security/sqlite.md) SQL-7). Neither does
`count_next` keeping the cached cell size, since the walk reads the
payload afresh.

`bench/sqlite`'s `count-near` makes 20 one-key counts a call on
`likes_post_id_idx`, from a post near the newest down one post at a time;
`count-random` makes 20 at random posts, which the leaf seek rarely
places. Interleaved against main
([BENCHMARKS.md](BENCHMARKS.md#countrange-from-the-cursors-own-leaf)):
`count-near` 3,565 → 1,961 ns a call, `feed-cursor-count` 4,830 → 4,636,
and `count-random` 15,039 → 15,181, inside its band.

### Counting back from where the cursor stands

A count of the span the last count covered, or of one just before it, finds
the cursor just past that span: the last count's walk stopped on the first
entry past it, or on the index's last entry. A feed of the newest posts asks
the first; `count-near`'s one post at a time, newest first, asks the
second. Both seek anyway: `leaf_seek` binary-searches the leaf for the
span's first entry (about seven compares on a full leaf), and the walk then
reads forward over the entries the cursor had just passed.
`count_back` counts them backward from where the cursor stands instead,
with no seek, when:

- the cursor is `CURSOR_VALID` on an index leaf, and its entry is past the
  span in index order (above hi, below lo under `DESC`), or is the index's
  last entry (the last cell of the last leaf, `cursorOnLastPage`), where no
  entry of the span can lie after it;
- the leaf's first entry is before the span, so every entry of the span is
  on this leaf, between that entry and the cursor's, or the leaf is the
  root, which holds the whole index;
- and the entry `COUNT_BACK_SKIP` (8) cells back from the cursor's is not
  past the span, so the walk steps over at most eight entries before it
  reaches the span. A cursor further past it leaves the count to the seek,
  whose binary search costs about as much as that many steps.

Each check reads one cell (`leaf_int`), so a count that cannot be made this
way declines after at most three reads with the counts untouched, and
counts from a seek as before; `count-random`'s counts, which rarely land on
the cursor's leaf, decline this way. The walk back (`leaf_count_back`) reads
cells from the cursor's down: an entry past the span is stepped over, one in
it counted at its value, and one before it (or the leaf's start) ends the
walk. An entry past the span after one in it, or after eight others, and a
cell `leaf_int` declines, which only a corrupt page or a non-integer key
gives, make it decline with the counts written, which are cleared before
the seek's count.

The cursor ends where the forward count would leave it, so the count after
it finds the same place either way: on the first entry past the span when
the walk stepped over one (`leaf_place`, as `leaf_seek` places a cursor),
else on the index's last entry, where it was. The Nish contract is
unchanged: the count leaves the `Cursor` on no row. `count_back` reads and
sets the fields `leaf_seek` reads and sets, of SQLite 3.54.1.

`tests/runtime/sqlite-leaf-seek-test.c` calls `count_back` on the `twin`
cursor before each count, where it stands, which is where `warm` stands:
wherever it answers, its counts must be SQL's key by key, and every count's
cursors must end on the same entry. It must count at least 1,000 times and
decline at least 100. Each of these mutants fails it: no first-entry guard
off the root, a first-entry guard that admits an entry in the span, no
last-page check on the index's last entry, the cursor left where it was
instead of on the first entry past the span, the lowest skipped entry not
the one placed, `DESC` ignored in the walk back or in the forward
`leaf_count`, no sign extension in `leaf_int`, and a walk back that stops
one cell above the leaf's start. The skip guard is a speed guard, and the
test passes without it: the walk declines on the ninth entry it would step
over instead.

`bench/sqlite`'s `count-near`, one-key counts newest first, falls from
1,562 to 1,131 ns a call (21.1% fewer instructions), `feed-cursor-count`
from 4,008 to 3,957, and `count-random` stays inside its band with 1.9%
more instructions
([BENCHMARKS.md](BENCHMARKS.md#countrange-counted-back-from-the-cursor-and-its-leaf-loop)).
The challenge server's feeds gain little from it: its writes commit every
few milliseconds and close the read's cursors, so a feed's count mostly
starts on a fresh cursor. On its request mix, built against this branch, a
second likes cursor kept for feeds saved about 120 instructions an iteration
over the loop's change alone, against a run-to-run spread of about 80.

## The build decision

`runtime/sqlite/nish-sqlite.c` starts with `#include "sqlite3.c"`, and
`sqlite3.c` is no longer a unit of its own (otherwise every SQLite symbol would
be defined twice). `scripts/build.sh` and `src/driver/run-cache.ts` (`sqliteUnits`)
compile every `.c` in `runtime/sqlite/` except `sqlite3.c`, so the one unit is
`nish-sqlite.c`. It is compiled as `sqlite3.c` was: a native object with
`-flto` stripped, the same `-DSQLITE_*` options and `NISH_SQLITE_CFLAGS`. The
cache fingerprint still covers every `.c` and `.h` there, `sqlite3.c`
included. No file is added to `runtime/sqlite/`, and `sqlite3.c` and
`sqlite3.h` keep the hashes in [its README](../runtime/sqlite/README.md).

The consequence: the adapter's wrappers (`nishsqlite_step`,
`nishsqlite_column_*`) no longer inline into the program under LTO, but
SQLite's own `sqlite3_column_*` and `sqlite3_step` now inline into them.

Link cost of `tests/link/sqlite_link/main.ts` (`--link`, a cold SQLite cache
entry and then two cached links; seconds, wall clock, 4-core cloud container).
Before is `4d0faa4b` (SQLite compiled as its own unit); after is `3765b270`
(SQLite compiled inside the adapter, cursors included):

| Profile | Before, cold | Before, cached | After, cold | After, cached |
| --- | --- | --- | --- | --- |
| debug | 2.64 | 0.21–0.23 | 2.81 | 0.24–0.27 |
| speed | 27.6 | 0.28–0.29 | 28.0 | 0.31–0.34 |

A cold link is one sample per profile; an earlier after-run at the same code
took 2.72 s (debug) and 26.73 s (speed). For speed, the cold difference is
inside the spread of single runs. For debug it is not: the before sample is
below both after samples, so the cold debug link measured about 0.1 s slower.
The cached ranges do not overlap either: a cached link measured about 0.03
to 0.05 s slower in both profiles, and is under 0.35 s in both.

`3765b270` is not reachable from `main`: it is a commit of the branch that
`7144c1f0` (#1771) landed as a squash. The row was taken again from commits
`main` holds, with
`node scripts/sqlite-link-cost.mjs --base abadc9f9 --head 14084446 --rounds 6`.
Before is `abadc9f9`, the parent of `9996c9b1` (#1801), which changed the
adapter; after is `14084446`, `main` when it was measured. Six interleaved
rounds of one cold and two cached links a side, on an Intel(R) Xeon(R)
Processor @ 2.10GHz with 4 cores; seconds, median (min–max). The band is the
gap between the medians of the before side and a copy of it:

| Profile | Link | Before | Before, copy | After | After − before | A-vs-A band |
| --- | --- | --- | --- | --- | --- | --- |
| debug | cold | 1.76 (1.55–2.29) | 1.79 (1.70–1.90) | 1.86 (1.76–1.98) | +0.10 (+5.7%) | 0.04 |
| debug | cached | 0.222 (0.210–0.272) | 0.228 (0.205–0.285) | 0.218 (0.204–0.255) | −0.004 (−1.8%) | 0.007 |
| speed | cold | 23.46 (22.84–28.66) | 24.42 (21.74–29.35) | 24.19 (22.10–31.73) | +0.73 (+3.1%) | 0.96 |
| speed | cached | 0.264 (0.247–0.317) | 0.269 (0.247–0.304) | 0.273 (0.260–0.316) | +0.009 (+3.3%) | 0.005 |

Each side is its commit's compiler, runtime and `scripts/build.sh`, so the
difference covers everything `main` took between the two, not #1801 alone: the
adapter grew from 1,188 lines to 3,116 over it.

- **Cold:** the speed link shows no measured change (+0.73 s, inside the 0.96 s
  band). The debug link's median is 0.10 s slower, outside its 0.04 s band, but
  the two sides' ranges overlap.
- **Cached:** the debug link shows no measured change. The speed link's median
  is 0.009 s slower against a band of 0.005 s, with overlapping ranges.
- **Against the row above:** both cold medians left the spread of its after
  runs (2.72–2.81 s debug, 26.73–28.0 s speed), and both are below it: 1.86 s
  and 24.19 s. The before side is lower than the older before by about as
  much, and the older run did not record its CPU, so this is no evidence that
  the link got cheaper. Compare sides within one table only.

`bench/sqlite/run.mjs` before (`4d0faa4b`) and after (`3765b270`), median
ns per call over 12 rounds. The bench reads only through the VDBE (prepared
statements); it is here to check that compiling SQLite inside the adapter did
not move that path. Each run's checksums match. "Band" is the run's own noise
band (the build timed against a copy of itself, median):

| Workload | Nish | C | Nish − C | Band | Nish, after | C, after | Nish − C, after | Band, after |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| lookup | 6631 | 6529 | +1.6% | 0.7% | 7187 | 7435 | −3.3% | 0.8% |
| feed | 22246 | 22966 | −3.1% | 0.8% | 22490 | 21990 | +2.3% | 20.5% |
| insert | 21149 | 22899 | −7.6% | 3.2% | 23320 | 23269 | +0.2% | 1.1% |
| insert-txn | 6987 | 6526 | +7.1% | 6.3% | 7053 | 7232 | −2.5% | 0.5% |

Absolute figures move between the two runs on this container by more than
either run's band: the C program, which this change does not touch, is 14%
slower in the after run on lookup and 4% faster on feed (it builds
`sqlite3.c` and `twin.c` itself, not through the adapter). So the comparison
is Nish against C within one run. That gap moved by −4.9, +5.4, +7.8 and −9.6
points, in both directions, and on lookup, insert and insert-txn by more than
either run's band. The check finds no consistent slowdown of the VDBE path; it does not
bound a change smaller than the run-to-run spread.

## Reading consecutive rows

There are four ways to read a run of rows by rowid: step and read
(`next` then `rowid`, or `previous` then `rowid`), step and read in one call
(`nextRowid`, `previousRowid`), seek each rowid in ascending order, and seek
each rowid in descending order.

`nextRowid` and `previousRowid` are not only for runs of consecutive rowids:
they are the step of any table scan that needs each row's key, such as a
scan that pages by rowid, an export that writes each row with its key, a
join of another table on rowid, or a walk of an index that fetches each row
it names. A scan that reads only columns steps with `next`.

```ts
let row = cur.first();
let more: boolean = row.isOk() && row.value;
if (more) {
  emit(cur.rowid());                // the first row's key
}
while (more) {
  const id = cur.nextRowid();       // step and key in one call
  more = id.isOk();
  if (id.isOk()) {
    emit(id.value);
  } else if (id.error !== SQLITE_DONE) {
    return Err(id.error);
  }
}
```

Where the rowids are dense, an ascending seek costs no more than a step,
because of a fast path in `sqlite3BtreeTableMoveto`, which `seekRowid`
reaches through `nishsqlite_cursor_seek_rowid`. When the cursor is valid and
its cached key is current (`BTCF_ValidNKey`):

- a seek to the key it is on returns at once; the adapter makes this check
  itself, on the same fields, before it calls `sqlite3BtreeTableMoveto`, so
  such a seek costs no call into SQLite;
- a seek past the last row returns at once (`BTCF_AtLast`), when the cached
  key is also below the target;
- a seek to the cached key plus one calls `sqlite3BtreeNext` and returns if
  the row it lands on has that key.

If a rowid is missing, so the target is a gap, the `Next` it took is wasted
and it then does the full search from the root. `BTCF_ValidNKey` is set only
by a seek that hits its key exactly on a leaf or by reading the cell's info,
so a seek that misses leaves it clear and the next seek is a full descent
too. A seek to the cached key minus one steps back with
`sqlite3BtreePrevious` and returns if the row it lands on has that key (the
adapter's own step, "What a read fetches"); a gap there wastes the step and
then searches from the root, as an ascending one does.

`bench/sqlite/run.mjs` (the `walk-*` workloads, `bench/README.md`) times all
six forms on the dense rowids of `posts`. Each walk reads the same rows and
prints the same checksum. A walk of 20 rows includes its one opening seek; a
walk of 5000 rows (`-wide`) spreads that seek out. The table gives the median
ns per row over 12 rounds, for the build and its byte-identical copy, then
the `--threads` build (SQLite `THREADSAFE=2`, where each cursor call takes
the connection mutex). Both tables were measured with
`node bench/sqlite/run.mjs` on a 4-core cloud container, with the bench code
of `4b36ebb2`, the squash commit that added this section to `main`. The
first ran before the adapter's step back for a descending seek was merged
in:

| Walk | 20 rows | 20, copy | 20, threads | 5000 rows | 5000, copy | 5000, threads |
| --- | --- | --- | --- | --- | --- | --- |
| `next` + `rowid` | 149.9 | 151.7 | 143.2 | 67.2 | 67.7 | 67.3 |
| `nextRowid` | 134.5 | 134.0 | 139.0 | 63.0 | 62.6 | 67.0 |
| `previous` + `rowid` | 143.9 | 127.0 | 132.9 | 61.1 | 61.4 | 65.1 |
| `previousRowid` | 132.6 | 141.3 | 132.7 | 63.4 | 64.4 | 67.1 |
| seek, ascending | 130.1 | 123.5 | 140.3 | 64.2 | 64.7 | 66.8 |
| seek, descending | 264.4 | 256.2 | 261.6 | 176.8 | 176.1 | 179.9 |

The second ran with the step back in (`--only` the twelve `walk-*`
workloads):

| Walk | 20 rows | 20, copy | 20, threads | 5000 rows | 5000, copy | 5000, threads |
| --- | --- | --- | --- | --- | --- | --- |
| `next` + `rowid` | 129.7 | 134.3 | 143.5 | 65.6 | 64.6 | 66.3 |
| `nextRowid` | 143.7 | 132.0 | 131.9 | 63.0 | 63.5 | 65.3 |
| `previous` + `rowid` | 131.3 | 129.9 | 130.7 | 63.1 | 64.7 | 67.9 |
| `previousRowid` | 127.5 | 130.9 | 125.9 | 61.9 | 62.9 | 64.9 |
| seek, ascending | 137.1 | 133.4 | 127.3 | 68.7 | 64.3 | 65.2 |
| seek, descending | 132.6 | 131.7 | 138.0 | 64.0 | 61.2 | 65.7 |

What the tables show:

- **A descending seek cost about 2.8 times a step without the step back**
  at 5000 rows (176.8 against 63.0) and about twice at 20 rows. With it, it
  costs what a step does: 64.0 and 61.2 against `previousRowid`'s 61.9 and
  62.9 at 5000 rows, 132.6 and 131.7 against 127.5 and 130.9 at 20.
- **`nextRowid` measured faster than `next` + `rowid` at 5000 rows in the
  default build in these two runs:** 6% in the first (63.0 against 67.2,
  copies 62.6 against 67.7) and 4% in the second (63.0 against 65.6, copies
  63.5 against 64.6), outside those runs' noise bands (build against copy:
  0.6% and 0.8% for `nextRowid`, 0.7% and 1.5% for `next` + `rowid`). A
  later re-run at `4b36ebb2` measured 60.8 against 61.6, 1.3%, inside its
  5.2% band, so the gain is not separable from run-to-run noise until it is
  re-measured. At 20 rows the first run
  measured 10% (134.5 against 149.9, copies 134.0 against 151.7); the second
  did not reproduce it (143.7 and 132.0 against 129.7 and 134.3), nor did a
  rerun of those two walks (133.6 and 131.9 against 131.6 and 132.9), so no
  gain is claimed at 20 rows. In the `--threads` build the difference is
  inside the rows' per-row IQRs in both runs, so no gain is claimed there.
- **`previousRowid` shows no gain over `previous` + `rowid`.** In the first
  run the copies cross at 20 rows (143.9 and 127.0 against 132.6 and 141.3)
  and it measured 4 to 5% slower at 5000 (63.4 and 64.4 against 61.1 and
  61.4); in the second it measured 2% faster at 5000 (61.9 and 62.9 against
  63.1 and 64.7), inside the second's noise band for `previous` (2.5%).
- **An ascending seek and `nextRowid` cost the same within each run's
  spread:** 130.1 and 123.5 against 134.5 and 134.0 at 20 rows, 64.2 and
  64.7 against 63.0 and 62.6 at 5000, in the first run.

The rule: read forward, either with `nextRowid` or with ascending
`seekRowid`. They cost the same where the rowids are dense. Where the rowids
have gaps, each missing rowid costs the ascending seek a wasted step and a
full search (read from the code; the bench has no gaps), so walk with
`nextRowid`. Read backwards the same way: `previousRowid` and a descending
`seekRowid` cost the same where the rowids are dense, and each missing rowid
costs the descending seek a wasted step back and a full search, so where the
rowids have gaps walk with `previous` or `previousRowid`.

## Out of scope

Writes through cursors; seeking on REAL keys or non-BINARY collations; a cursor
on an attached database; `WITHOUT ROWID` tables; the wasm profile, which stays
refused (`--threads` and the napi build keep working).
