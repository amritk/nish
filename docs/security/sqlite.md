# Security record: the SQLite amalgamation

The record of the SQLite that `nish build` links into a program that calls it
([runtime/sqlite/README.md](https://github.com/amritk/nish/blob/main/runtime/sqlite/README.md)). It says what is
vendored and from where, which inputs SQLite trusts and which are an
attacker's, the options it is compiled with, and how it is bumped for a CVE.
It is written when the C lands, not after an audit, so that an audit starts
from evidence.

`sqlite3.c` and `sqlite3.h` are as vendored at `46559bf`; the compile options
are named by the "SQLite's compile-time options" section of
`scripts/build.sh`.

**Result.** SQLite 3.54.1, byte for byte as upstream publishes it; no line of
it is patched. There are three Medium findings, two fixed and one open, and
ten Low: three fixed, six open and one decided ([Findings](#findings)). The
expression depth limit bounds an expression as written (SQL-10, fixed), not one
SQLite builds out of several (SQL-11, open).

## Scope

| File | What |
| --- | --- |
| `runtime/sqlite/sqlite3.c` | The amalgamation, upstream 3.54.1, unchanged |
| `runtime/sqlite/sqlite3.h` | Its public header, upstream 3.54.1, unchanged |
| `runtime/sqlite/nish-sqlite.c` | The `nishsqlite_*` adapters `nish/sqlite` calls: handles, and the bounds of a buffer SQLite reads or writes; the B-tree cursors (`nishsqlite_cursor_*`, `nishsqlite_key_*`, `nishsqlite_begin_read`, `nishsqlite_end_read`) and the authorizer that invalidates them; the allocator hook that puts a large page cache's pages on huge pages (`nsh_*`, `nishsqlite_huge_want`); the one function SQLite is given for every SQL function of the program, its registration and its calls (`function_call`, `nishsqlite_create_function`, `nishsqlite_step_with`, `nishsqlite_arg_*`, `nishsqlite_result_*`); the `#include "sqlite3.c"` that makes it SQLite's one unit |
| `std/sqlite.ts` | `nish/sqlite`, the module over the adapters, `Cursor` and `Database.beginRead`, `endRead`, `openCursor` among them, and the SQL functions: `Database.createFunction`, `stepWith` and `FunctionCall` |

Out of scope: the program's own SQL.

## The adapter

`nish/sqlite` never holds a C pointer. A connection or a statement is an `i32`
handle, `(generation << 16) | index` into a thread-local table, and every
adapter looks it up before it touches SQLite: an index past the table, an empty
slot or a stale generation is `SQLITE_MISUSE`, so a handle used after `close`
or `finalize`, or forged, reaches no freed or foreign object. Slot 0 is never
handed out, so the zero handle names nothing.

A freed slot's generation moves on, and a slot whose generation reaches 32,767,
the field's width, is retired rather than restarted, so no handle is ever
handed out twice and a stale one can never come to name a live object. A table
whose 65,535 slots are all live or retired answers `SQLITE_NOMEM`. Tests:
`tests/link/std_sqlite` (a handle after `close` and after `finalize`, a forged
handle).

The tables are per thread: a handle passed to another thread indexes that
thread's own table. It answers `SQLITE_MISUSE` there unless that thread holds a
live object in the slot of the same index and generation, which it then names
(a thread's first connection has the same handle value as another's); it never
reaches the first thread's memory. A thread's tables are not freed when it
exits, so connections a thread leaves open stay allocated with their files
open; that is a leak, not a use after free, since no other thread can name
them.

Errors carry the connection's message only when SQLite set it. A code the
adapter answers without SQLite — `SQLITE_MISUSE`, `SQLITE_RANGE`, and
`SQLITE_NOMEM` from a full table or a value SQLite could not convert to text
in `columnInto` — takes `sqlite3_errstr`'s message for the code instead of the
connection's, which is still that of some earlier call.

A read of a column that is not there, or of any column when no row is current
(before the first `step`, or after the last), is answered before SQLite and
leaves the connection's message as it was. `close` frees the handle only when
`sqlite3_close_v2` succeeds, so a close that fails leaves the connection and
its message readable; its statements are already finalized. `columnText` reads
a value SQLite fails to convert under memory pressure as `null`, the same as
SQL `NULL` (SQL-2).

SQL text, file names, the VFS name, a cursor's table and column names, an SQL
function's name, and the strings `bindText`, `keyText`, `resultText` and
`resultError` take reach C as `const char *`, where a NUL byte would end them
early. Each of those functions looks for a NUL byte before the call and
answers `SQLITE_MISUSE`, binding, appending or opening nothing, rather than
passing a shortened string (`resultText` and `resultError` answer nothing, and
fail the statement with that code). The check is what proves the FFI's own
`ffi-nul` site, so the module has none.

`tests/link/std_sqlite_nul` compiles under `--deny-panics`, so the compile
fails when any of the eleven checks is removed. It reads `SQLITE_MISUSE` from
nine of them (`openDatabase` on its path and its VFS name, `exec`, `prepare`,
`bindText`, `openCursor` on its name and its columns, `keyText`,
`createFunction`). `tests/link/std_sqlite_functions` reads the other two inside
a call ("text with a NUL", "a message with a NUL over a value").
`bindTextBytes` and `bindBlob` take a length and pass NUL bytes through.

An adapter answer below 0 carries its code negated, and `std/sqlite.ts` reads
it back as `-(r + 1) + 1` (`codeOf`), a form with no overflow site. An answer
of 0 or more, or the least `i32`, where a code is expected is read as
`SQLITE_INTERNAL`; the adapter gives neither, so no test reaches that answer
(untested).

The adapter bounds every buffer it is given with the buffer's length: a bind of
`buf[off, off + len)` outside `0..n` is `SQLITE_MISUSE` and binds nothing, and
`columnInto` copies only when the whole column fits after `at`, otherwise
answering the length it needs and writing nothing. Text and blobs are bound
`SQLITE_TRANSIENT`, so SQLite copies them and no Nish array is read after the
call returns. Tests: `tests/link/std_sqlite` (stale and forged handles, windows
out of range, a buffer too small).

`columnI64` and `columnInto` read the current row's `Mem` (`pResultRow[c]`)
in place, with no `sqlite3_column_*` call, after the same handle, column and
current-row checks as before; they write no field of the `Vdbe` or the `Mem`.
`columnInto` copies from the `Mem` only a value held as UTF-8 text and nothing
else, and hands every other value to SQLite's calls, which convert it and
answer a failed conversion with `SQLITE_NOMEM` as before. Tests:
`tests/link/std_sqlite` ("columnI64: a REAL converts", "columnI64: TEXT
converts", "columnI64: NULL is 0", "columnInto: NULL answers 0", "columnInto:
an INTEGER as its text", "columnInto: a REAL as its text", "columnInto: UTF-16
text answers its UTF-8 length"). The UTF-16 check fails when the encoding
test is removed, and the INTEGER, REAL and UTF-16 checks when the fallback is.
A NULL's `Mem` holds no bytes, so its check passes either way, and the
`columnI64` checks pin `sqlite3VdbeIntValue`'s conversion, which has no branch
of the adapter's to remove.

### Cursors

A `Cursor` reads one table or index of `main` through SQLite's own B-tree
cursor and record decoder, called from the same unit
([docs/sqlite-cursor.md](https://github.com/amritk/nish/blob/main/docs/sqlite-cursor.md)). The adapter has no reader of
its own for the file format or the record format, and writes no field of
`BtCursor`, `Btree`, `BtShared`, `Mem` or `sqlite3`.

A cursor is an `i32` handle in its own slot table, with the generation scheme
above, and the slot records the connection that owns it. A closed, forged or
invalidated handle is `SQLITE_MISUSE`. `nishsqlite_close` frees a
connection's cursors before its statements and its `sqlite3`, so no handle
outlives the B-tree it reads.

A raw B-tree cursor is outside SQLite's statement bookkeeping, so the
transaction could end, or pages move, under it. The adapter frees every
cursor of a connection before that can happen:

- at `endRead`, before its `COMMIT`;
- in `nishsqlite_exec`, before it runs anything;
- in `nishsqlite_step`, before it steps a statement that is not a plain read.
  The authorizer `nishsqlite_open` installs classifies each statement at
  prepare: a plain read authorized `SQLITE_SELECT` and nothing but
  `SQLITE_SELECT`, `SQLITE_READ`, `SQLITE_FUNCTION` and `SQLITE_RECURSIVE`;
- in the authorizer itself, when an action off that list is authorized
  outside a prepare it classifies (a re-prepare inside `sqlite3_step`);
- in the rollback hook (`sqlite3_rollback_hook`) `nishsqlite_open` installs,
  on every rollback, including one SQLite makes by itself after an
  `SQLITE_NOMEM`, `SQLITE_IOERR` or `SQLITE_FULL` mid-read.

A cursor call therefore checks only that its handle names a live slot (one
array index and a generation compare) and locks the mutex the cursor read
from its connection when it opened. The handle the thread's last call named
skips the slot check: the adapter keeps that handle and its cursor object, per
thread, and answers a call that names the same handle with one compare and one
load. Only a slot check that finds a live cursor, or an open that has just
taken a slot for its cursor, fills the pair, and
`unlocked_cursor_close` and `cursors_invalidate`, the only places a cursor slot
is given back, clear it first, so the pair never names a freed cursor; the
cleared pair answers handle 0 with no cursor, which is `SQLITE_MISUSE`.

An index entry's `rowid()` reads the rowid in place, off the end of the record
SQLite's `sqlite3BtreePayloadFetch` answers, when the record is on its page
([docs/sqlite-cursor.md](https://github.com/amritk/nish/blob/main/docs/sqlite-cursor.md#the-hot-path)). Four bounds keep
that read inside the record: the header is at least the 3 bytes a key and a
rowid take (`a[0] >= 3`), its length is at most the record's
(`a[0] <= sz`), the record holds the header and the rowid's bytes
(`sz >= a[0] + sqlite3SmallTypeSizes[t]`), and the one 8-byte load is taken
only for a record of at least 8 bytes. `tests/runtime/sqlite-rowid-test.c`
forges index records with header lengths 0, 1 and 2 and records shorter than
their rowid's type says, and checks that each forged one answers 0, as the
slow read does: without the first bound or the third it exits 28. Without the second or the fourth the
answer is unchanged and only the read moves, past the record's end or up to 5
bytes before its start; those reads land on the page or in the slack the page
cache allocates after each page buffer, where AddressSanitizer does not see
them, so those two are untested (SQL-3 under [Findings](#findings)).

A handle the program carries to another
thread under `--threads` indexes that thread's own table, since the tables
are thread-local: it names that thread's cursor of the same index and
generation if there is one, and otherwise no slot. A closed connection's
cursor handle names a freed slot.

The authorizer never refuses an action; it only watches. A statement it
cannot classify as a plain read is treated as one that invalidates.

`openCursor` takes the root page from `sqlite_schema` on the same
connection, never from the caller. It refuses with `SQLITE_SCHEMA` an object
it cannot read as a plain rowid B-tree of known shape: a view, a trigger, a
virtual table and its shadow tables, a `WITHOUT ROWID` table or an index on
one, a generated column, an expression or non-`BINARY` index column, a
declared column list that differs from the schema's, and a database whose
encoding is not UTF-8. The encoding is the file's own text-encoding header
(`BTREE_TEXT_ENCODING`, read with `sqlite3BtreeGetMeta`; 0, a file with
nothing written yet, counts as UTF-8), not `PRAGMA main.encoding`, so the check
no longer depends on a pragma `SQLITE_OMIT_UTF16` compiles out. In the default
build, "sqlite-link: a UTF-16 file the default build wrote reads as UTF-8
there with its cursor refused (SQLITE_SCHEMA), and answers SQLITE_CORRUPT to a
prepare under -DSQLITE_OMIT_UTF16" fails when the refusal is removed. Under
the opt-in that check never reaches this refusal: SQLite's own prepare refuses
the file first (`SQLITE_CORRUPT`), so no check pins the cursor's encoding
refusal there.

A connection keeps up to eight shapes the check passed (name, declared
columns, root page, alias, the index's `KeyInfo`), each with the schema
cookie (`BTREE_SCHEMA_VERSION`, read with `sqlite3BtreeGetMeta`) it was
checked under. An open answers from a kept shape, without the check's
queries, only when the `main` transaction is `SQLITE_TXN_READ` and its cookie
equals the shape's; a shape is kept only from such an open, so its cookie is a
committed one. A write transaction's open always runs the check and keeps
nothing, so a DDL it rolls back, followed by as many DDL statements
committed, cannot bring a shape checked against the rolled-back schema back
under the same cookie. The cache is SQLite's own test of whether a prepared
statement still matches the schema; it does not cover a change to the file
made outside SQLite's locking, which a prepared statement does not catch
either. A kept `KeyInfo` holds one reference (`sqlite3KeyInfoRef`), released
at eviction and at `nishsqlite_close`, which frees it under the connection's
mutex.

A closed cursor's block (the cursor, its `BtCursor`, its key's `Mem`s, its
`KeyInfo` reference and its buffers) is kept as its shape entry's one spare,
and the next open answered from that entry takes it in place of an allocation
([docs/sqlite-cursor.md](https://github.com/amritk/nish/blob/main/docs/sqlite-cursor.md#kept-shapes)).
Its `BtCursor` is closed first, as before, so a spare holds no page and no
place in the B-tree's cursor list. The open takes a new slot and handle for it
from `slot_take`, so a reused block never brings back a handle: the handle it
had before still answers `SQLITE_MISUSE`. A spare is kept only by the entry
that built it, under the same `gen`, which moves on every time the entry is
emptied or replaced, so a block of an evicted shape is freed, never handed to
the shape that took its entry. An index cursor's key values are released
when it closes, so a spare holds no key memory, and a copy or count buffer
past 64 KiB is freed when the block is kept. `nishsqlite_close` frees every
spare with the shapes, under the connection's mutex. A cursor opened in a
write transaction has no entry and is freed at its close. "sqlite-link: a
closed cursor's block is its shape's next open, with a new handle, no key
memory kept, no stale shape and nothing leaked (AddressSanitizer,
SQLITE_DEBUG)" (`tests/runtime/sqlite-cursor-reuse-test.c`) fails at step 13
when `slot_give` stops moving a generation on, at step 74 (and at step 76,
a seek through the wrong `KeyInfo`, with the spare check taken out) when the
`gen` compare is removed or `gen` is not moved on, at step 82 when a kept
shape is answered under another cookie, at step 37 when the key is not
released, at step 63 when the buffer cap is removed, at step 19 when no block
is kept, and aborts (LeakSanitizer) when `nishsqlite_close` leaves a spare.

`beginRead` and `endRead` run their `BEGIN`, `PRAGMA main.schema_version`
and `COMMIT` from statements prepared once per connection
(`SQLITE_PREPARE_PERSISTENT`) and
reset after each run; they are finalized at `nishsqlite_close`, before the
statement table. A schema change re-prepares them inside `sqlite3_step`
under the adapter's `internal` flag, which the authorizer passes without
classifying; no cursor is open then (`BEGIN` runs in autocommit, and
`endRead` frees its cursors before `COMMIT`).

Column reads are bounded twice. A column number outside the declared list is
`SQLITE_RANGE`, and one past the fields the row's record holds is
`SQLITE_SCHEMA`. `columnInto` and `keyTextBytes` bound the caller's buffer as
`columnInto` and `bindTextBytes` do: an `at` past the buffer, or a window
outside it, is `SQLITE_MISUSE`, and a value is copied only when it fits.
`selectRow` and `readRow` keep these bounds, each pinned by a line of
`tests/link/std_sqlite_cursor_row`'s `expected.out`, so removing it fails
"link/std_sqlite_cursor_row: exits with 0 and stdout matches
expected.out":

| Bound | Where | Line that fails without it |
| --- | --- | --- |
| A chosen column past the cursor's is `SQLITE_RANGE` when `readRow` reads it, and writes no `ints` or `spans` | `nishsqlite_cursor_read_row`, `Cursor.readRow` (`n < 0`) | "and readRow is RANGE for column 7", "and leaves ints and spans as they were", "selectRow -1, readRow is RANGE", "selectRow 70000, readRow is RANGE" |
| An index outside 0..65,535 reaches the adapter as 65,535, not as its low 16 bits, so 65,537 and -65,535 do not read column 1 | `Cursor.selectRow` | "selectRow 65537, readRow is RANGE", "selectRow -65535, readRow is RANGE" |
| Over 65,535 columns is `SQLITE_MISUSE`, so a column index fits the adapter's `u16` | `Cursor.selectRow` | "selectRow of 65536 columns is MISUSE" |
| A refused list leaves the chosen one | `Cursor.selectRow` refuses before it replaces its buffer | "and a refused list keeps the one chosen" |
| `ints` shorter than the list or `spans` shorter than 3 a column is `SQLITE_MISUSE`, and nothing is written | `Cursor.readRow` | "ints shorter than the list is MISUSE", "spans shorter than 3 per column is MISUSE", "and none of them writes" |
| No `selectRow` before it, no row, or a closed cursor is `SQLITE_MISUSE`, an empty list among them | `Cursor.readRow` (`nsel`), `nishsqlite_cursor_read_row` (`has_row`), `NISH_SQLITE_CURSOR` | "readRow before any selectRow is MISUSE", "and no row with no columns is MISUSE", "even with columns chosen", "which readRow refuses with MISUSE" |
| A record too short for a chosen column is `SQLITE_SCHEMA`, and writes no `ints` or `spans` | `nishsqlite_cursor_read_row`, `Cursor.readRow` (`n < 0`) | "a short record is SCHEMA for the row", "and writes nothing" |
| A row whose bytes exceed `text` writes nothing to `ints` or `spans` | `Cursor.readRow` (`n > text.length`) | "and writes no ints or spans" |
| A row whose TEXT and BLOB bytes pass 2^31 - 1 is `SQLITE_TOOBIG`, and writes no `ints` or `spans` | `nishsqlite_cursor_read_row`, `Cursor.readRow` (`n < 0`) | "readRow is TOOBIG" |

The adapter's own bound, that `readRow` writes no byte of `text` past its
length, is pinned from C, since a Nish program cannot see past its array:
`tests/runtime/sqlite-moved-row-test.c` (below) guards the bytes after
`ntext`. The adapter also forms no pointer past the end of `text`; no check
fails on one that is formed and never read or written.

**The adapter reads records itself.** A column read, `readRow` and an
index's `rowid()` decode the row's record in the adapter (`row_of`,
`field_value`) rather than through `sqlite3VdbeRecordUnpack`, so the bytes of
a database file reach code SQLite did not write. The header walk keeps that
function's bounds, test for test: a field is read only while its start lies
within the record (`d <= sz`), at most as many as the cursor's columns and
the rowid, and a last field whose bytes would run past the record's end
reads as NULL; a header longer than the record reads no field. A field is
then read from its own bytes, which lie inside the record. A varint is read
where its first byte lies before the header's end and may run on up to 8
bytes past it, as SQLite's own may: a record on its page has the page after
it, and one copied off its overflow pages lies in the cursor's buffer with
`NISH_SQLITE_SLACK` zero bytes after it. The index rowid's shortcut reads the
header's last byte as the rowid's serial type, as `sqlite3VdbeIdxRowid` does,
only when the header is at least 3 bytes and within the record, and the
value only when the record holds it after the header. `record` copies the
payload only when all of it fits the caller's buffer, and answers its length
either way. `RowRecord` in `std/sqlite.ts` checks every index against both
its buffer and the record's length, so no record, however corrupt, makes it
read past either (std/sqlite.ts has no unproven index site).
`tests/link/std_sqlite_cursor_record/corrupt-record.c`, run by `tests/run.js`
(`sqlite-link`) under AddressSanitizer, sets each of the 16 bytes before every
row's text, on its page and on overflow pages, to each of 14 values and walks
the table and its index with every read a cursor offers: "sqlite-link: every
cursor read of a corrupt record stays inside it (AddressSanitizer)". Without
`row_of`'s `d <= sz` bound it reports a heap-buffer-overflow at once. The
check's name says more than AddressSanitizer sees: it reports a read past the
page cache's allocation, not one past a record that stays on its page or in
the slack the cache allocates after each page buffer, so the in-place rowid
read's `a[0] <= sz` and 8-byte-load bounds go unseen by it (SQL-3).

`readRow`'s answers travel in the `Cursor`'s byte buffer, which `selectRow`
sizes at 11 bytes a column; the adapter takes the column count from its
length (`n / 11`) and writes only the slots behind the indices. Its text and
blob bytes are copied into `text` at the running offset, only while they fit,
so a row longer than `text`, or a refusal, can leave the columns before it
there.

A record's length is read with `sqlite3BtreePayloadSize`. Over
`SQLITE_MAX_LENGTH` it is `SQLITE_CORRUPT`, which keeps the decoder's `u32`
offsets from wrapping. `sqlite3VdbeRecordUnpack` checks each field's start
against the record's length and sets the field that runs past the end to
NULL, so no value a read answers reaches past the record. On a corrupt
record it can still read a header varint and an 8-byte value past the end.

Where the decoded bytes lie:

- A record wholly on its page is decoded where it lies. That is the read
  SQLite's own VDBE and `sqlite3BtreeIndexMoveto` make, into the overrun area
  the page cache keeps after each page buffer.
- A record that spills onto overflow pages is copied whole with
  `sqlite3BtreePayload` into the cursor's buffer. 18 zeroed bytes are kept
  after it: the padding `sqlite3BtreeIndexMoveto` gives the copy it decodes.

A seek key is built only with `sqlite3VdbeMemSetInt64` and
`sqlite3VdbeMemSetStr` (text copied, `SQLITE_TRANSIENT`), and no more key
parts than the index has key columns: one more is `SQLITE_RANGE`. The
`UnpackedRecord` that hands it to SQLite is the cursor's own, filled at open
and given only `nField`, `default_rc`, `errCode` and `eqSeen` before each use.

`countRange(lo, hi, out)` reads each index entry's record where it lies, on
the leaf the cursor holds (`cell_local`: found as `sqlite3BtreeIndexMoveto`
finds a cell, read only when its record is all on the page and non-empty, by
the record-size varint's one- and two-byte forms and `maxLocal`, and ends at
or before `aDataEnd`), or, for an entry it cannot read that way (an interior
page's, an overflowing or empty record), through `record_of`, on the same
bytes a column read decodes (on its page, or copied with the slack above).
An entry whose first field `first_int` reads as an integer is placed in the
span by its value; any other is compared with a one-value key by
`sqlite3VdbeRecordCompare`. The walk stops on the compare's `errCode` (a
corrupt record), and refuses a zero-length record as `SQLITE_CORRUPT`: the
compare reads a record's header size from its first byte, which an empty one
lacks, and an index entry always holds its rowid. A column read takes the
same empty record as zero fields. An entry is counted at `at`, its value less
`lo`, only after its value is checked to lie in `[lo, hi]`, so the count
buffer is written only inside the span. That buffer holds one `i64` per key
of the span: a span longer than `out` is `SQLITE_RANGE` before any
allocation, so the buffer is never larger than the caller's own array, and
the span is computed in unsigned 64-bit arithmetic, so `MIN..MAX` is
refused, not wrapped. Nish reads the buffer back with one call,
`nishsqlite_cursor_counts_into(h, io, n)`, which copies the first
`min(span, n)` counts into the `Cursor`'s own `i32[]` (each count fits: a
count answers at most `INT32_MAX` entries in all) and answers the span, 0
once a count fails past its refusals; `countRange` calls it only after a
count succeeds, grows that array to the span when it is shorter and the span
fits `out`, and writes `out` only below the span, `out`'s length and the
array's.

An integer first field is read without `sqlite3VdbeRecordCompare`:
`first_int` reads it in place only when its header length is a one-byte
varint of 2 to 127 and less than the record's size, the field's serial type
is 1 to 6, 8 or 9, and the record holds the field's bytes after the header
(`sqlite3SmallTypeSizes[t] <= sz - hdr`). A field of type 1 to 6 is read as
the 8 bytes ending where the field ends when those start at or after the
first byte of the memory the record lies in (its page, or the copy), and by
the adapter's `serial_int` otherwise. Every other entry takes
`sqlite3VdbeRecordCompare` as before. The bytes it reads are those the
compare would read for the same entry, from the same buffer, and up to 7
before the field, inside the record's page or copy.

A count's seek starts from the leaf the cursor is on when the leaf brackets
its key (`leaf_seek`), and its walk steps within a leaf itself and stops on
the index's last entry (`count_next`). Both run only on a cursor in
`CURSOR_VALID`, whose pages are current: a write through the adapter frees
every cursor (`nishsqlite_authorize`), as do a rollback and `endRead`, and
any other write leaves SQLite's cursors on the changed tree in
`CURSOR_REQUIRESEEK`, which both decline. They read the leaf the cursor
holds and set only the fields `sqlite3BtreeIndexMoveto` and
`sqlite3BtreeNext` set for the same move (`ix`, `info.nSize` and the
`BTCF_ValidNKey`, `BTCF_ValidOvfl` and `BTCF_AtLast` flags); any other move
is SQLite's own call. The compare (`cell_order`) finds a cell as
`sqlite3BtreeIndexMoveto` does (`findCellPastPtr`, an offset masked to the
page) and reads its record only when it is all on the page, by the
record-size varint's one- and two-byte forms and `maxLocal`, and ends at or
before `aDataEnd`, the bounds `indexCellCompare` applies; any other cell
stops the leaf seek and the count seeks from the root. An integer first
field of serial type 1 to 6 is read as the 8 bytes ending where the field
ends, only when the field lies inside the record (`hdr + w <= n`) and those
8 bytes start at or after the page's first byte; every other record goes to
`sqlite3VdbeRecordCompare`, whose `errCode` also stops the leaf seek. Four
of these guards are read from the code only (SQL-7).

On a leaf, the count's forward walk and its walk back (below) read each cell
with `leaf_int`, which makes `cell_local`'s and `first_int`'s reads and
bounds together from the leaf's fields copied once (`leaf_view`): the
offset masked to the page, the record all on the page and non-empty, ending
at or before `aDataEnd`, a one-byte header length of 2 to 127, the field
inside the record (`hdr + w <= n`; for types 8 and 9, a header shorter than
the record), and the 8-byte load starting at or after the page's first
byte. Where `first_int` falls back to `serial_int` for a field whose load
would start before the page, `leaf_int` declines the cell, which then takes
the general read. A walk that would pass `INT32_MAX` entries on a leaf is
handed to the general read, which counts one entry at a time and answers
`SQLITE_TOOBIG`.

A count can be made with no seek, back from where the cursor stands
(`count_back`): only on a cursor in `CURSOR_VALID` on an index leaf, whose
entry is past the span or is the index's last (`cursorOnLastPage`), on a
leaf whose first entry is before the span (or that is the root), and with
the entry eight cells back from the cursor's not past the span. The walk
reads only cells 0 to `ix` of that leaf, each by `leaf_int`; it counts an
entry only after its value is checked to lie in `[lo, hi]`, so it too writes
the count buffer only inside the span; and it declines, with the counts
cleared before the seek's count, on any cell `leaf_int` declines and on an
entry past the span after one in it or after eight others, which only a
corrupt page's order gives. It moves the cursor only within that leaf, to
the first entry past the span, with `leaf_seek`'s `leaf_place`, setting the
fields `sqlite3BtreeIndexMoveto` sets there.

Tests:

- `tests/link/std_sqlite_cursor`: the moves, the seeks and the column reads,
  checked against SQL, with 142 records spilling onto overflow pages; a
  closed cursor, a column out of range, an `at` past the buffer, a
  `keyTextBytes` window outside it, one key part too many, and a buffer too
  small.
- `tests/link/std_sqlite_cursor_stale`: a cursor open across `COMMIT`,
  `ROLLBACK`, `commit()`, `rollback()`, a write through `exec` and through a
  prepared statement, a prepared `ROLLBACK`, `endRead`, a `SELECT` on a
  `pragma_*` function and `close` answers `SQLITE_MISUSE`; so does one open
  inside a read across a prepared `UPDATE`, an `exec` `DELETE`, DDL through
  `exec` and a prepared statement, `SAVEPOINT` then `RELEASE` and a
  `PRAGMA x = y`, and a closed cursor's handle once a new cursor takes its
  slot. It runs again with `-DSQLITE_DEBUG`, so SQLite's assertions check the
  same sequences.
- `tests/link/std_sqlite_cursor_shapes`: a kept table and index shape read
  again; a kept shape refused after `ALTER TABLE ADD COLUMN` (same root page),
  a `DROP` then `CREATE`, another connection's `DROP` then `CREATE` on a file
  database, and a write transaction's two DDL statements that are rolled back
  and then matched by two committed ones; twelve shapes, past the eight kept,
  each read right twice over; and `close` with shapes kept. It runs again
  with `-DSQLITE_DEBUG`, whose assertions check that `close` frees the kept
  `KeyInfo` under the connection's mutex.
- `tests/link/std_sqlite_cursor_sql`: every walk of a table and an index in
  both directions, and each seek, checked row by row against the `SELECT`
  that answers the same question, with index keys and records on overflow
  pages and `NULL` keys.
- `tests/run.js` (`sqlite-link`, "a cursor answers SQLITE_MISUSE after SQLite
  rolls its read back on its own, on another thread, and after its connection
  closes"): a C helper whose allocator refuses a large block while a
  `group_concat` steps, so SQLite rolls the read back by itself; the cursor
  then answers `SQLITE_MISUSE` from every call. The same handle on another
  thread under `NISH_THREADS` that has opened no cursor (an empty table), and
  a closed connection's handle once a later connection opens a cursor, answer
  it too. Without the rollback hook the
  helper exits 5.
- `tests/run.js` (`sqlite-link`): the adapter built with `-DSQLITE_DEBUG` and
  `THREADSAFE=1` under a C helper that calls every exported cursor and key
  function, so SQLite's assertions check that each holds the connection's
  mutex; and, with memory statistics on, two passes of index seeks and a
  backward walk over overflow rows that leave SQLite's memory in use and its
  high-water mark where the first pass left them.
- `tests/link/std_sqlite_cursor_rowid`: `nextRowid` and `previousRowid`
  against `next` and `previous` then `rowid`, in lockstep on two cursors over
  a table whose walk crosses leaf and overflow pages and over its index, with
  each step's record compared byte for byte. Its rowids include -2^63, the
  adapter's no-row answer, which must still answer `Ok`; each end answers
  `Err(SQLITE_DONE)` once and `SQLITE_MISUSE` after, as does a cursor with no
  row, one `close` closed and one `endRead` closed. The `sqlite-link` C helper
  above calls both under SQLite's mutex assertions.
- `tests/link/std_sqlite_cursor_schema`: each refused object, and a column
  whose name holds a comma or ends in ` DESC`. It runs again
  with `-DSQLITE_ENABLE_RTREE`, for an rtree table and its shadow table.
- `tests/link/std_sqlite_cursor_feed`: a feed read through four cursors,
  equal byte for byte to SQL's.
- `tests/run.js` (`sqlite-link`, "an index cursor's rowid is SQL's at every
  integer width, and a cached cursor handle answers SQLITE_MISUSE once closed,
  its read ended, from another thread, lent or forged"):
  `tests/runtime/sqlite-rowid-test.c`, built in one unit with the adapter
  under `THREADSAFE=2` and `NISH_THREADS`. It walks three indexes whose rowids
  take every integer serial type at both ends of each width, with records of
  3 to 11 bytes, a header-length varint of two bytes and keys on overflow
  pages, and checks each rowid, read twice, against SQL's `ORDER BY`; it walks
  each index again by `nextRowid`, whose read is the same in-place one. Then,
  while the cache holds the cursor it asks about, a closed cursor, a forged
  handle (the cached slot with the generation one above or below, the index
  bits alone, 0, -1, the negated handle, `INT32_MIN`, the cached generation
  with the top index, and the top generation, 0x7fff, with the cached index),
  the cursor on another thread, the cursor inside its own lend
  (`nishsqlite_cursor_lend`, `withRecord`'s callback, which hides the tables)
  and the cursor after `endRead` each answer `SQLITE_MISUSE` from `next` and
  `close` and 0 from `rowid`, and the lent cursor steps again once given back.
  Without the clear in `unlocked_cursor_close` it exits 14, without the one in
  `cursors_invalidate` 23 and without the one in `nishsqlite_cursor_lend` 26;
  filling the pair with the failed handle and a NULL cursor exits 16 and a pair
  without `NISH_TLS` 20. The in-place read taken for a record on overflow pages exits
  11, for a two-byte header length 12, and for serial types 7 to 9, with its
  width off by one or with no sign extension 10. Forged index records, with header lengths 0, 1 and 2 and with a
  rowid type wider than the record holds, must each answer 0 by `rowid` and
  `nextRowid`: without `a[0] >= 3` or the record-size check it exits 28. The
  header-length-within-record bound and the 8-byte load's record-size bound
  are untested (SQL-3 under [Findings](#findings)).
- `tests/runtime/sqlite-seek-test.c`: `seekRowid` checked against a fresh
  cursor's cold `sqlite3BtreeTableMoveto` on tables of one, two and three
  levels, with gaps, deleted rows and the `INT64_MIN` and `INT64_MAX` keys:
  every present rowid, every gap and both ends, in random order, comparing the
  answer, the rowid, the record bytes and the `next`, `previous`, `nextRowid`
  and `previousRowid` after each seek ("sqlite-link: seekRowid lands where a
  cold sqlite3BtreeTableMoveto does on one, two and three levels, and the next
  move and record match, from a stepped or cleared cursor's old key too"). It
  failed (exit 15) on a seek-within-the-current-leaf
  fast path with its range widened by one cell. That mutant was run against
  the fast-path prototype, before it was dropped, and cannot be re-run from
  this tree, which no longer has the fast path; the fast path was measured
  and not kept (`docs/sqlite-cursor.md`, "What a seek costs, and what was
  tried"), so the adapter's seek is SQLite's own descent, less two answers it
  makes from the `BtCursor`'s cached key first: a seek to the row the cursor
  is on, and to the row just before it, one `sqlite3BtreePrevious` away. The
  cached key is taken only with `eState == CURSOR_VALID` and `BTCF_ValidNKey`
  set, and the test seeks to the old key of a cursor stepped with no read (the
  flag clear, the key stale) and of one `sqlite3BtreeClearCursor` left
  invalid (the flag still set): it exits 14 without either check, and 15
  when the on-the-row answer or the step back skips its key compare. A
  window of 2 in place of 1 is not caught: the step back's key check turns
  the extra case down, and the seek descends as before.
- `tests/link/std_sqlite_cursor_count`: `countRange` checked against
  `SELECT count(*)` for every key of each span, ascending, `DESC`, on a
  two-column index and under NUMERIC affinity, with NULL, REAL and TEXT
  values, spans at both ends of `i64` and keys with no entries; every element
  of `out` past the span is checked untouched. Each refusal: a table cursor
  (`SQLITE_MISUSE`), a TEXT first column (`SQLITE_MISMATCH`), `lo > hi`, a
  span one longer than `out`, `MIN..MAX` and an empty `out` (`SQLITE_RANGE`).
  Its keys stored in one, two, three, four, six and eight bytes (`-1`,
  `-300`, 2^23−1 and 2^23, 2^31−1 and 2^31, 2^47−1 and 2^47, `INT64_MIN`), in
  both orders, fail it when the in-place compare drops the `DESC` reversal,
  stops sign-extending, decodes a three- or six-byte key as a shorter one, or
  takes serial type 7 (a REAL) as an integer. Its
  record-size bound and its refusal of serial types 10 and 11 are untested
  (SQL-6 under [Findings](#findings)).
  `tests/run.js` (`sqlite-link`, "std_sqlite_cursor_count's countRange
  reuses its buffer: no allocation after the first pass") links it with
  memory statistics on and
  `-DSQLITE_DEBUG`, and pins `countRange`'s buffer reuse: a second pass of
  integer seeks and counts leaves SQLite's memory in use and its high-water
  mark where the first pass left them.
- `tests/link/std_sqlite_cursor_row`: `readRow` against `columnType`,
  `columnI64` and `columnInto` on every row of a table with overflow rows,
  short records, NULLs, the rowid alias, text that reads as a number and a
  column chosen twice, and through an index; the bounds in the table above.
  `tests/run.js` (`sqlite-link`) runs it again with `-DSQLITE_DEBUG`, and
  checks that two `readRow` walks over 2,000 rows, 500 on overflow pages,
  keep SQLite's memory in use and its high-water mark where a first pass
  left them. That check reads `sqlite3_memory_used`, SQLite's allocator
  only: it says nothing of the Nish heap, where `readRow`'s answer buffer
  lives.

- `tests/link/std_sqlite_cursor_record`: `Cursor.record` and `RowRecord`
  against `columnType`, `columnI64` and `columnInto` (and a REAL against
  SQL's `columnF64`) on every row of a table holding every serial type, a
  295-byte text whose serial type is two varint bytes, overflow rows longer
  than the decoder's first buffer and short records, and through an index
  whose record ends with the rowid; `record` into no room, one byte short
  (nothing copied) and an exact fit; `MISUSE` on a closed cursor, handed on
  by `RowRecord.read`; and `reopenCursor` over 200 read transactions, with
  the arena grown by one 16-byte `Ok()` a reopen, and `reopenCursorCode` over
  200 more, each choosing two columns with `selectRow` and reading them, with
  the arena no bigger after them (SQL-9), while the cursor is
  open, and refused for other columns, a missing table (with `openCursor`'s
  message) or a NUL byte, which leaves it closed.
  `tests/run.js` (`sqlite-link`) runs it again with `-DSQLITE_DEBUG`.

- `tests/run.js` (`sqlite-link`, "a row a write has moved is SQLITE_ABORT to column_into, column_type, read_row, record and lend, and its rowid is 0; read_row writes no byte of text past its length"):
  `tests/runtime/sqlite-moved-row-test.c`, built in one unit with the adapter
  as `sqlite-rowid-test.c` is, since only a write the adapter makes itself
  leaves a cursor open on a row it moved. The write moves a table row nothing
  has read yet. Taking out any one of the six `sqlite3BtreeCursorHasMoved`
  checks it reaches fails it: the INTEGER PRIMARY KEY's in `column_value` and
  in `readRow`, the record header's in `row_of`, and those of `record`,
  `withRecord`'s lend and a table's `rowid`.

When the row's record header was read before the write, a later read of any
column but the INTEGER PRIMARY KEY makes no moved check (`row_of` returns at
`unpacked`), so it is not `SQLITE_ABORT`. The INTEGER PRIMARY KEY column is the
row's key, not a field of the record: `column_value` and `readRow` check
`sqlite3BtreeCursorHasMoved` on every read of it, so it is still refused with
`SQLITE_ABORT` (`columnI64` answers 0, as for any refusal). For the others, the
adapter keeps only the header's types and offsets and a
pointer to the record. For a record that lies whole on its page, the bytes are
read from that page as it is at the time of the read, so the answer can be
made of another row's bytes. A record that overflows its page is read from the
cursor's own copy. A Nish program cannot get there: a write through `exec` or a
statement closes the connection's cursors first.

Untested: an index entry's rowid of 0 for a moved row; `SQLITE_CORRUPT`
for an oversized record, and the `SQLITE_NOMEM` paths, each of which needs a
corrupt file or a failing allocator the suite has no harness for; the
invalidation by a re-prepare whose statement now authorizes an action off the
allowlist, which needs another connection to change the schema between a
prepare and its step. `countRange`'s `SQLITE_TOOBIG` past 2,147,483,647
counted entries, which needs an index that large; its `SQLITE_CORRUPT` and
`errCode` stops, which need a corrupt file. The give-back's restore of the
lent cursor's cached pair (`nishsqlite_lent_h`, `nishsqlite_lent_cur` back
into `nishsqlite_last_h`, `nishsqlite_last_cur`) is untested too, read only
from the code: without it the next call on the cursor misses and
`cursor_slot` fills the pair again with the same answer, so the restore
changes speed only, and `tests/runtime/sqlite-rowid-test.c`'s call after the
give-back (`nishsqlite_cursor_next(d)`) answers the same either way. A check
that pins it would read `nishsqlite_last_h` right after the give-back.

Untested in `readRow`, read only from the code: the adapter reads `n / 11`
columns from a buffer of `n` bytes, so it never reads or writes past it.
`std/sqlite.ts` always passes 11 bytes a column, so no test passes another
length.

Open: under `-DSQLITE_DEBUG`, a rollback SQLite makes by itself while a
cursor is open trips SQLite's own assertion in `unlockBtreeIfUnused`, inside
`sqlite3BtreeRollback` (`btreeEndTransaction`), before the hook runs: a read
cursor stays valid across SQLite's own rollback, so the B-tree still has it
open there. The trip predates this adapter's rollback hook; a `-DSQLITE_DEBUG`
build of the adapter without the hook trips it the same way. A release build
has no such assertion, and the hook frees the cursor before any later call
reads it;
the helper above is built without `SQLITE_DEBUG` for that reason. The suite's
`-DSQLITE_DEBUG` runs do not reach this path.

### The record view (`withRecord`)

`Cursor.withRecord(fn)` hands `fn` a `readonly u8[]` whose data is SQLite's
own memory: the cursor's page for a record on one page, or the cursor's
buffer (`record_of`) for one on overflow pages. `nishsqlite_cursor_lend`
builds the view and `nishsqlite_cursor_give_back` ends it. Only
`withRecord` calls them, through `std/sqlite.ts`'s unexported `sqliteLend`
and `sqliteGiveBack`, whose bodies the compiler writes
(`src/features/shm-window/emit.ts`). On wasm32 the view is lent in place as well:
the `wasm` and `wasm-host` profiles cannot link SQLite (`scripts/build.sh`
refuses them), and under `--profile wasi` the same runtime builds the view
over linear memory. What keeps the view from outliving the bytes, each with
the check that fails without it:

| Property | Where | Check that fails without it |
| --- | --- | --- |
| No row, before the first step, is `SQLITE_MISUSE`, and `fn` is not called | `unlocked_cursor_lend` (`has_row`) | "link/std_sqlite_with_record: exits with 0 and stdout matches expected.out" ("before the first step: MISUSE") |
| A closed cursor is `SQLITE_MISUSE` | `unlocked_cursor_lend` (`cur == NULL`) | the same check ("on a closed cursor: MISUSE") |
| The view holds exactly the bytes `record` copies, on a page, on overflow pages and through an index | `unlocked_cursor_lend`, `record_of` | the same check ("table: every row lends the bytes record copies", "index: every entry lends the bytes record copies") |
| While `fn` runs every other call on the thread answers `SQLITE_MISUSE` (`rowid` 0): the same cursor's `record`, another cursor, `openDatabase` and `exec`, so nothing on the thread moves the page or ends the read | `nishsqlite_cursor_lend` hides the three handle tables (`.len = 0`); `nishsqlite_open` checks `nishsqlite_lending` | the same check ("every other call answers MISUSE", one bit a call) |
| A nested `withRecord` is `SQLITE_MISUSE`, so the thread's one window is never lent twice | the hidden tables (`cursor_of` answers NULL) | the same check ("every other call answers MISUSE", bit 4) |
| After `fn` the tables come back and the cursor reads again | `nishsqlite_cursor_give_back` | the same check ("after it the cursor reads again", "the database answers after the call") |
| The same lend, MISUSE answers and give-back in a `--threads` build (`SQLITE_THREADSAFE=2`) | the `NISH_TLS` build of `nishsqlite_cursor_lend` and `nishsqlite_cursor_give_back` | "link/std_sqlite_with_record_threads: exits with 0 and stdout matches expected.out" (one thread: it shows the build lends and answers the same, not the two thread properties under Untested) |
| `fn`, and every function or method it lends the view on to, never binds, returns, stores or captures the view or passes it to a parameter that does (NL2842); `fn` is an arrow written at the call or a bound top-level function, and any other reader is refused at the call | `checkWithRecordReader`, `lentViewStays`, `lentQueueStays` (`src/features/module-storage/storage.ts`) | "link/reject_with_record_view: --json reports every diagnostic in expected.json, and no other": one diagnostic each for a bound, a returned, a stored and a captured view, one each for a function and a method it is passed to that stores it, and one for a top-level function named as the reader that returns it (`same`); `reads`, which lends it to a function and a method that only read it, and `readsNamed`, which names one that only reads it, are accepted. "link/reject_with_record_forward: --json reports every diagnostic in expected.json, and no other": a reader forwarded as a parameter (`peek`'s `fn`) is refused at the call. "link/reject_with_record_routes: --json reports every diagnostic in expected.json, and no other": a reader named through a `const` alias and one imported from another module (NL2842), a capture in the reader's own nested arrow (NL2501), an assignment to an outer variable (NL2586), a push onto an outer array and a method of another module that pushes the view onto a field (NL2842) are each refused |

Untested:

- `SQLITE_CORRUPT` for an oversized record, as for `record` above: it needs a
  corrupt file the suite has no harness for.
- The emptying of the view on return (`len`, `cap` and `data` cleared in
  `nishsqlite_cursor_give_back`): NL2842 refuses every program that could
  keep the view, so no test can observe it; it is a second line under the
  checker.
- The `async` refusal in `lentViewStays`: an `async` reader is refused first
  by NL2639 (its type does not return `R`), and a call to an `async`
  function the reader does not await by NL2645, so no program reaches it.
- `nishsqlite_cursor_give_back`'s `SQLITE_MISUSE` for a window that is not
  the thread's lent one: the compiler passes only the lent one.
- Under `--threads`, that the lend state (`nishsqlite_lending`, the window
  and the hidden table lengths) is thread-local (`static NISH_TLS`), so a
  lend on one thread hides nothing on another: the `--threads` test runs on
  one thread, and passes with the state shared.
- Under `--threads`, that the lend holds the connection's mutex
  (`sqlite3_mutex_enter` in `nishsqlite_cursor_lend`, `sqlite3_mutex_leave`
  in `nishsqlite_cursor_give_back`), so another thread blocks on it while
  `fn` runs: the same one-thread test passes without either call.
- That only `withRecord` can make a view: a program's own `declare function`
  cannot take or answer a `u8[]` as its `nish_array` header, so it cannot
  call `nishsqlite_cursor_lend` or `nishsqlite_cursor_give_back` itself. This
  is read from the FFI rules, and no `tests/link` negative declares either.

The lend refuses every handle call on the thread, not only those on the
cursor's connection: one flag and three lengths, with no check on any
call's path, where a per-connection refusal would add one to each.

### The unix-excl VFS

`openDatabase(path, flags, "unix-excl")` opens the file on SQLite's
`unix-excl` VFS, and so does a `file:<path>?vfs=unix-excl` name under
`OPEN_URI`, which `openDatabase` passes through to `sqlite3_open_v2`
([docs/sqlite-vfs.md](https://github.com/amritk/nish/blob/main/docs/sqlite-vfs.md)).
The adapter's only code for it is the list of names the `vfs` argument takes
(`nishsqlite_vfs_names` in `nish-sqlite.c`). What it changes, each with the
check that fails without it:

| What | Check |
| --- | --- |
| A WAL database makes no `-shm` file, so no other process can map its wal-index | "link/std_sqlite_excl: exits with 0 and stdout matches expected.out" |
| A second process that reads the file while it is open is refused with `SQLITE_BUSY`; on the default VFS the same read succeeds | the same check |
| A same-process second connection shares the file and can checkpoint it | "link/std_sqlite_excl_second: exits with 0 and stdout matches expected.out" |
| The `vfs` argument reaches the same VFS as the URI: the same `-wal`, no `-shm`, the second process refused | "link/std_sqlite_excl: exits with 0 and stdout matches expected.out", its `option:` lines |
| The `vfs` argument takes only `""`, `unix`, `unix-excl`, `unix-dotfile` and `unix-none`, matched exactly, and answers `SQLITE_MISUSE` to any other name, one SQLite has (`memdb`) or not (`nope`), and to another case (`UNIX-EXCL`) | the same check, its `vfs` lines |
| Under `--profile wasi` it opens and the first lock answers `SQLITE_IOERR_LOCK`, so a WAL database there takes no write; an unknown VFS name fails the open | ``link/std_sqlite_vfs_wasi: on `--profile wasi` `?vfs=unix-excl` opens and its first lock answers SQLITE_IOERR_LOCK (expected.wasi.out)``; the unknown name natively, "link/std_sqlite_vfs_wasi: exits with 0 and stdout matches expected.out" |

The exclusive lock is advisory, like every SQLite lock: it keeps out another
SQLite, not a process that writes the file without locking.
`--capabilities` cannot see the VFS, which is a runtime string handed to C, so
a program reports the same grants on either one.

### The nish-wal VFS

On Linux, `openDatabase` with `vfs` `""` opens through `nish-wal`
(`nw_xOpen` in `nish-sqlite.c`, [docs/sqlite-vfs.md](https://github.com/amritk/nish/blob/main/docs/sqlite-vfs.md#the-default-on-linux)),
SQLite's `unix` VFS with the WAL file's write, read, sync, truncate, size and
close methods and the main database's barrier, wal-index lock, sync and close
methods replaced. Sequential WAL writes are held in a per-thread 124 KiB buffer
and written with one `pwrite` when it flushes. A write error from a flush that
cannot answer it (the barrier's, an unlock's) is kept and answered by the next
WAL write, or by a flush from a WAL sync, truncate, size query or close or a
main-database sync or close.
The buffer is the calling thread's, as the connection is
([the adapter](#the-adapter)), and a thread's buffer is not freed when it
exits.

| What | Check |
| --- | --- |
| A commit whose frame write fails answers an error, and every commit that answered `SQLITE_OK` is in the file | "sqlite_wal_full: a WAL commit whose frame write fails answers an error, and every commit that answered OK is in the file" |

What is read from the code only: that a flush runs before every barrier and
every wal-index unlock, so another connection never reads a frame index the
file does not hold yet. No check in the suite fails without it.

### SQL functions

`Database.createFunction` gives SQLite a name, a number of arguments, the
program's own number for the function and one C function, `function_call`. It
gives SQLite no function of the program. `stepWith` lends the program's
dispatcher to `function_call` for one step and puts the outer one back after
it. A call that comes with no dispatcher lent, from `step` or `exec`, is an
error of the statement.

SQLite forbids a function to close or step its own connection beneath the
call. While the dispatcher runs, the thread's handle tables are hidden, as
inside a `withRecord` lend, so every handle names nothing and every call of the
module on it answers `SQLITE_MISUSE`.

Each check below is one of `tests/link/std_sqlite_functions`, and fails, or ends
the program, when what it is cited for is removed.

| What | Check |
| --- | --- |
| A plain `step` or `exec` that reaches a function fails with SQLite's error | "step fails", "exec fails", "a plain step of the second row fails" |
| The outer dispatcher is back after a `stepWith` refused inside a call | "every call in the dispatcher is refused", "the call after it reaches the same dispatcher" |
| Every handle is refused while the dispatcher runs, and answers again after it | "every call in the dispatcher is refused", "the cursor's handle answers outside the call", "the cursor still has its row", "the cursor beside it still has its row", "the other statement still has its row" |
| A view, a trigger, a new index or a column default of a file cannot call a function: each is `SQLITE_DIRECTONLY` | "a view", "a trigger", "its message", "a column default" |
| Nor can a `CHECK`, a generated column or an index in a schema read before the function was registered: SQLite applies that flag to these only while it parses the schema, so `createFunction` drops the parsed schemas | "a CHECK: refused", "a stored column: refused", "a virtual column: refused", "an indexed expression: refused", "a partial index: refused", "REINDEX: refused", "integrity_check: refused", "a replaced built-in" |
| A registration while a statement of the connection runs is `SQLITE_BUSY`, since that statement points into the schema it would drop | "a new name while a statement runs" |
| A prepared statement holds no pointer into the dropped schema: a registration expires it, so its next step compiles it again. `EXPLAIN` is the one that would not notice by itself | "a prepared EXPLAIN names its table" |
| A table made in a transaction that a registration falls in is forgotten when it rolls back | "after the rollback" |
| A call's number names it while it runs: a call that has returned, or was never made, reads nothing and sets nothing | "a call that has returned", "a call never made", "read after it" |
| An argument index outside the call's is answered before SQLite | "every type, and one past each end" |
| `argInto` writes only a value that fits the buffer after `at` | "argInto too long writes nothing", "argInto below the buffer", "argInto past the buffer" |
| `resultTextBytes` and `resultBlob` read only inside the buffer | "a window past the buffer", "a window before the buffer", "a window of negative length", "a text window of negative length" |
| The first failure of a call stands, whatever is set after it | "the first failure stands" |
| A registration on a closed connection is refused | "a closed connection" |

A result is handed over `SQLITE_TRANSIENT`, so SQLite copies it and reads no
Nish memory after the setter returns: "text bytes with a NUL" and "a blob"
read back a buffer that was the dispatcher's own, after it returned. `resultText`'s
copy is read from the code only (SQL-12). `argText` answers a Nish string of its
own. A result longer than SQLite's limit fails the step with `SQLITE_TOOBIG`
("sqlite-link: under a limit of 1000 bytes, an SQL function's result of 1001
fails the step with SQLITE_TOOBIG, set as text, as text bytes and as a blob").

A panic in the dispatcher ends the program, as one in any callback does: it
does not unwind through SQLite. The dispatcher's arguments can come from an
untrusted file's rows, so a dispatcher that panics on one ends the program at
that file's choosing.

What no check reaches is SQL-12.

### The page cache's memory

The adapter's constructor wraps SQLite's default allocator
(`SQLITE_CONFIG_MALLOC`, `nsh_malloc`, `nsh_free`, `nsh_realloc`,
`nsh_size`). Once a page cache of 2 MiB or more is asked for, a
`sqlite3_malloc` of exactly that cache's page allocation is a slot of a
2 MiB chunk advised `MADV_HUGEPAGE`, inside one range reserved
`PROT_NONE` and `MAP_NORESERVE`: 16 GiB, or an eighth of a finite
`RLIMIT_AS`, which counts the reservation in full. A pointer is a slot when
it lies in that range, and every other pointer goes to the default allocator
as before. `nsh_mine` asks that with no lock, since `sqlite3_free` and
`sqlite3_msize` take no mutex in a `--threads` build (memstat is off), so the
range's start is published last, with release, after its end, and read with
acquire: a reader that sees no start sees no range. A
slot's size is the call's, so `sqlite3_msize` answers it, and a realloc past
it moves the bytes to the default allocator. Under `SQLITE_THREADSAFE` the
slabs are behind a spin lock of their own, not one of SQLite's mutexes,
since a call can arrive holding `SQLITE_MUTEX_STATIC_MEM`. A chunk is
committed whole (`MADV_POPULATE_WRITE`) before it is advised, so no write to
it faults in an advised range, which compacts memory synchronously under THP
defrag `madvise`; a chunk given back is advised `MADV_NOHUGEPAGE` until it is
made again. `NISH_HUGE_PAGES=eager` advises first, as 0.70.0 did, and
`NISH_HUGE_PAGES=0` engages no slab. What this keeps is recorded as SQL-8.

### Windows (WP79 S3b)

On the Windows triple (`x86_64-w64-windows-gnu`) the amalgamation builds
with `SQLITE_OS_WIN`, which `_WIN32` selects, so its only VFS is `os_win.c`'s,
registered under the name `win32`; none of the `unix` VFSes exist. The
adapter keeps one name in `nishsqlite_vfs_names` there, `unix`, and opens it
with a NULL VFS, SQLite's default: a program written for Linux opens the same
way. `nish-wal` is Linux-only (`#if defined(__linux__)`), so a `""` open
takes the default VFS too. Each with the check that fails without it:

| What | Check |
| --- | --- |
| `openDatabase(path, flags, "unix")` opens a file database on Windows | "windows: tests/nish/windows-sqlite.ts (openDatabase takes unix alone on Windows (docs/security/sqlite.md SQL-W1)) links and exits 0 under Wine", check 1 |
| `unix-excl`, `unix-dotfile` and `unix-none` answer `SQLITE_MISUSE` with a message that names the one name Windows takes, never a silent open on the default VFS | the same check, checks 2 to 4: with the four Linux names listed, the `unix-excl` open succeeds on the default VFS and the harness exits 2 (`"unix-excl" opened`) |
| A `file:<path>?vfs=unix-excl` name under `OPEN_URI` answers `SQLITE_ERROR` (`no such vfs: unix-excl`), so the URI cannot reach a lock the program did not get either | the same check, check 5 |

What is not tested: that `os_win.c`'s locking keeps out another process as
`unix-excl` does on Linux. The harness opens one connection, and a Windows
program that wants an exclusive file has no VFS name to ask for it (SQL-W1).

## Findings

| ID | Severity | Where | Finding | Status |
| --- | --- | --- | --- | --- |
| SQL-1 | Low | `runtime/sqlite/nish-sqlite.c` (`slot_give`) | A freed slot's 15-bit generation wrapped back to 1, so after 32,767 reuses of one slot a stale handle named the live object then in it: a statement or connection the holder never opened. | **Fixed.** A slot whose generation reaches 32,767 is retired, never handed out again. |
| SQL-2 | Low | `std/sqlite.ts` (`columnText`) | `sqlite3_column_text` answers NULL both for SQL `NULL` and when converting the value to text runs out of memory, and `columnText` reads either as `null`. A program can take a value it failed to read for an empty column. `columnInto` tells the two apart and answers `SQLITE_NOMEM`. | **Open.** Telling them apart in `columnText` needs a `Result` answer, a change to the API. |
| SQL-4 | Low | `std/sqlite.ts` (`openDatabase`), SQLite's `unix-excl` VFS | The `unix-excl` lock is the process's, kept on the file's inode, and a connection the same process opens to the file on another VFS can release it. In `journal_mode=DELETE`, a default-VFS connection that reads the file and closes drops the lock, and another process then reads the file while the `unix-excl` connection is still open; in WAL that connection keeps its own shared lock and the other process stays refused ("link/std_sqlite_excl: exits with 0 and stdout matches expected.out", its `mixed` lines). The documentation tells a program to name `unix-excl` on every connection to the file; nothing enforces it. | **Open.** Refusing a second VFS on a file the process holds under `unix-excl` needs the adapter to track each open file's identity and VFS, which it does not. |
| SQL-5 | Medium | `runtime/sqlite/nish-sqlite.c` (`nw_wal_write`, `nw_db_shm_barrier`) | Under `SQLITE_DEFAULT_WAL_SYNCHRONOUS=1` a commit does not sync the WAL, so `nish-wal`'s first flush of a commit's frames was the barrier inside `walIndexWriteHdr`, which returns nothing: a write error there (a full disk, `RLIMIT_FSIZE`) was dropped, the commit answered `SQLITE_OK`, and the wal-index published frames the file did not hold. With `ulimit -f 64` the writer saw 5 commits answer OK and a reader found 4 rows. | **Fixed.** The page after a commit frame's header (a non-zero `nTruncate`) is flushed before its `xWrite` returns, so the error fails the commit: 4 OK, 4 rows ("sqlite_wal_full: a WAL commit whose frame write fails answers an error, and every commit that answered OK is in the file", which fails without it). |
| SQL-3 | Low | `runtime/sqlite/nish-sqlite.c` (`unlocked_cursor_rowid`) | Two of the in-place index-rowid read's four bounds on a corrupt record are read from the code only, and no check fails without either. The header length is at most the record's (`a[0] <= sz`): without it the type byte is read up to 123 bytes past a 3-byte record's end, and the record-size check then turns the read down, so the answer is unchanged. The 8-byte load is taken only for a record of at least 8 bytes: without it the load starts up to 5 bytes before the record, on its page, and the shift keeps only the record's bytes, so the answer is unchanged. The in-place read is taken only for a record all on its page (`amt >= sz`), so each of those reads lands on the page or just past it, in the slack the page cache allocates after each page, and AddressSanitizer reports nothing in the corrupt-record walk (`corrupt-record.c`): that silence rests on the slack, not on the bounds. The other two are tested: `tests/runtime/sqlite-rowid-test.c` forges index records with header lengths 0, 1 and 2 and with a rowid type wider than the record holds, and exits 28 without the header's 3-byte minimum (`a[0] >= 3`) or the record-size check (`sz >= a[0] + sqlite3SmallTypeSizes[t]`). | **Open.** A check of the two needs a read that crosses into memory AddressSanitizer guards, or an answer that changes, and neither bound's removal gives one. |
| SQL-6 | Low | `runtime/sqlite/nish-sqlite.c` (`first_int`) | Two of the in-place integer compare's guards in `countRange` are read from the code only, and no check fails without either: the record holds the field's bytes after its header, and serial types 10 and 11 are refused. A valid database stores neither a record shorter than its first field nor those types, so only a corrupt page reaches them; without the size check `serial_int` reads up to 7 bytes past the record's end (an 8-byte field starting at its last byte), on its page or in the slack after it. | **Open.** A check needs a forged index record on a page `countRange` walks, which no test builds yet. |
| SQL-7 | Low | `runtime/sqlite/nish-sqlite.c` (`cell_local`, `cell_order`, `leaf_int`) | Four of the guards on `countRange`'s in-place reads of a leaf (the leaf-seek compare's, and the walks' through `leaf_int`, which makes the same checks) are read from the code only, and no check fails without any of them: a cell whose record leaves its page is refused, the record ends at or before `aDataEnd`, the in-place integer lies inside the record (`hdr + w <= n`), and the 8-byte load starts at or after the page's first byte. `tests/runtime/sqlite-leaf-seek-test.c` compares each count and each leaf seek with SQL and a cold descent on an index whose every entry overflows its page and on non-integer keys, and passes with each guard removed, under AddressSanitizer too: a valid database stores no record that reaches past its page's cell area, and a record that overflows has a size varint over `maxLocal`, which the parse turns down before the first guard is reached. Without them a corrupt page could be read up to 7 bytes before its first byte or past `aDataEnd`, into the page cache's slack. | **Open.** A check needs a forged index page under a cursor, which no test builds yet. |
| SQL-W1 | Low | `runtime/sqlite/nish-sqlite.c` (`nishsqlite_vfs_names`), Windows triple | The `vfs` argument takes `unix-excl`, `unix-dotfile` and `unix-none` on Linux, and SQLite on Windows has none of them. Passed through, each name failed the open or, as a NULL, fell back to the default VFS with none of the lock it names. | **Fixed.** On Windows the list holds `unix` alone and any other name answers `SQLITE_MISUSE` naming it ("windows: tests/nish/windows-sqlite.ts (openDatabase takes unix alone on Windows (docs/security/sqlite.md SQL-W1)) links and exits 0 under Wine", which exits 2 with the Linux list). A Windows program has no name for an exclusive lock. |
| SQL-8 | Low | `runtime/sqlite/nish-sqlite.c` (`nsh_take`, `nsh_ready`, `nsh_give`, `nishsqlite_huge_want`) | Once a page cache of 2 MiB or more is asked for, its pages come from 2 MiB chunks, and a chunk is committed whole when it is made, where glibc committed a page's 4 KiB at a time. As landed in 0.70.0 (#3289) a chunk was advised `MADV_HUGEPAGE` first and its huge page faulted in by its header's write, as the cache filled, which in a server is while it serves: under THP defrag `madvise` (Ubuntu 24.04's) that fault compacts memory synchronously, and a 1 vCPU, 2 GB box holding 300,000 connections with 100 to 180 MB free showed 51 to 63 `compact_stall` in five minutes on 0.70.0 against 0 on 0.69.0, nearly all failed (the ring's tables and the chunks together; NURING-69 in net-uring.md has the figures). Now `nsh_ready` commits a chunk with `MADV_POPULATE_WRITE` and advises it only after, so `khugepaged` collapses it later; one whose commit fails is not advised; a chunk given back is advised `MADV_NOHUGEPAGE` until it is made again. `NISH_HUGE_PAGES=eager` advises first, as 0.70.0 did; `NISH_HUGE_PAGES=0` engages no slab. A chunk whose slots are all free is given back unless it is the last of its size, which stays committed, up to 2 MiB a page size, for the process's life; the classes, at most four page sizes, stay for the process's life too. The range, 16 GiB or an eighth of a finite `RLIMIT_AS`, commits no memory (`PROT_NONE`, `MAP_NORESERVE`) until a chunk is made writable, but a finite `RLIMIT_AS` counts all of it; a cache past it, or a fifth page size, is the default allocator's. | **Decided.** The bound is a chunk a page size and the range: "sqlite-link: a default cache engages no slab; a 64 MiB cache's pages are slots of 2 MiB-aligned chunks, each committed whole before it is advised, and read back as the small cache's; a slot's size, realloc and other sizes answer as the default allocator would; a close frees every slot and gives back every chunk but one, and a chunk made again is committed again before it is advised; four threads share the slabs; under a 64 GiB address-space limit the range is an eighth of it; with THP off, the range out of reach, a commit refused or NISH_HUGE_PAGES=0 the work runs the same; under NISH_HUGE_PAGES=eager each chunk is advised first, on huge pages where THP is on" fails when a freed chunk is kept (the give-back mutated out: "a closed cache left more than one chunk resident"); it fails when the range ignores a finite `RLIMIT_AS` (16 GiB under a 64 GiB limit: "under a 64 GiB address-space limit, the range was not an eighth of it on slabs"), and, built with memstat off as a `--threads` build is, when the slabs' lock is taken out (a thread's work fails, or the run crashes). Its `madvise` stand-in counts every commit of a chunk `/proc/self/smaps` shows advised (`hg`), and the commit-first order has a failing case for each guard: with the advice moved before the commit, the refused-commit child fails ("a chunk whose commit was refused was advised"); with the `MADV_NOHUGEPAGE` at give-back removed, the second large cache's reused chunks are committed while advised ("a chunk given back was faulted in again while advised"); with `NISH_HUGE_PAGES=0` ignored, "with NISH_HUGE_PAGES=0, a slab was engaged"; with `eager` ignored, the eager child commits ("with NISH_HUGE_PAGES=eager, the slabs were not on huge pages where THP is on"). The four-class cap and the range's end are read from the code, untested, and so is the order the range is published in, a window of two stores no check widens. |
| SQL-9 | Low | `std/sqlite.ts` (`Database.reopenCursor`, `reopenCursorCode`, `cursorHandle`, `Cursor.selectRow`) | `reopenCursor`, whose doc said it allocates nothing, left two `Result`s in the caller's arena on every success: `cursorHandle`'s `Ok(h)` and its own `Ok()`. Each is a `Result` whose error is the class `SqliteError`, so neither packs into a word and each is an arena object, 16 bytes apiece. A server whose event loop never returns reopens its cursors on every read and grew without end: on the code before the fix, the check below reads 12,800 bytes after 200 passes of two reopens, 32 a reopen. A reopen also forgets the columns `selectRow` chose, and `selectRow` built a new buffer on every call, so a loop that chose them again after each reopen grew by that buffer a pass. | **Fixed.** `cursorHandle` answers a plain `i32`, negative for its refusal, so `reopenCursor` leaves only its own `Ok()`, 16 bytes a success, and its doc says so; `reopenCursorCode`, the reopen a loop that never returns uses, answers `Result<void, i32>`, which packs into a word, and allocates nothing, a refusal included. `reopenCursor`'s own `Ok()` stays: the type cannot change, a shared `Ok()` would make two answers `===`, and a `Result` field on `Database` would stop an arrow capturing the connection. `selectRow` empties and refills its buffer, which keeps its storage, so it allocates only for a list longer than any before. "link/std_sqlite_cursor_record: exits with 0 and stdout matches expected.out" fails without each part: its line "and the arena grows by one 16-byte Ok a reopen" reads 12,800 with a boxed `cursorHandle`, and "and the arena does not grow" fails with `reopenCursorCode` built on `reopenCursor`, and reads 11,200 with a `selectRow` that builds a new buffer, each reading `Arena.used()` around 200 passes that reopen two cursors each. |
| SQL-10 | Medium | `scripts/build.sh` (SQLite's compile options) | `SQLITE_MAX_EXPR_DEPTH=0` removed SQLite's limit on expression depth. The text of a database file's schema goes through the same parser as a statement, so a file could hold one expression written deep enough to overflow the stack and end the process, `PRAGMA quick_check` included, since it reads the schema first. | **Fixed** for an expression as written; SQL-11 is one SQLite builds out of several. The limit is 100 ([Compile options](#compile-options)). A schema with an expression written deeper answers `SQLITE_CORRUPT` to the first statement that reads it, and `quick_check` answers the same. "link/std_sqlite_expr_depth: exits with 0 and stdout matches expected.out" ends on a signal with the option at `0`, and fails with it at `1000`. |
| SQL-11 | Medium | `runtime/sqlite/sqlite3.c` (`sqlite3ExprCodeGeneratedColumn`; `flattenSubquery`, `substExpr`) | `SQLITE_MAX_EXPR_DEPTH` is checked on each expression as it is written. SQLite then puts one expression inside another without checking the depth of the result: a generated column that reads another generated column, and a subquery in a `FROM` clause or a view that SQLite merges into the query that reads it. A schema whose every expression is within the limit can so make SQLite recurse deep enough to overflow the stack, and `PRAGMA quick_check` can reach it too. In a native build that ends the process, and nothing shows more than that. Under `--profile wasi` the 64 KiB stack has no guard (as GFX-23 in [gfx.md](https://github.com/amritk/nish/blob/main/docs/security/gfx.md) records for wasm) and sits above static data, so the overflow can write over that data: the program can trap, stop on a wrong error, hang, or carry on with wrong results. Medium, as SQL-10 was: a file's author can end a native process that reads the file, and in a wasi build can corrupt memory, all of it inside the module's own. It is the same with the limit at `0`. | **Open.** No compile option in `scripts/build.sh` bounds it without taking a SQLite feature away: a lower limit is still checked on one expression at a time. A bound belongs in SQLite's own code, which is vendored unchanged. Until then a native build opens a file from an untrusted source in a process of its own, and a wasi build does not open one ([Trust model](#trust-model)). |
| SQL-12 | Low | `runtime/sqlite/nish-sqlite.c` (`nishsqlite_arg_into`, `call_of`, `nishsqlite_result_text`) | Three points of an SQL function's call are read from the code only, and no check fails without any: `argInto`'s `SQLITE_NOMEM` when SQLite cannot convert an argument to text, a call's number after it wraps, and SQLite's copy of `resultText`'s string, which no program can free or change during the call. The number has 32 bits, so a `FunctionCall` kept past its call could name a running one again after 2^32 calls on the thread. It would read or answer that call, never freed memory. `argText` reads a failed conversion as `null`, as `columnText` does (SQL-2). `argInto` of a `zeroblob(n)` SQLite cannot expand answers `n` with nothing written, as `columnInto` does | **Open.** A check needs an allocation that fails inside the call, and 2^32 calls. |

## Trust model

SQL text is the program's and is trusted: SQLite runs whatever statement it is
given, so a program that splices an attacker's string into SQL has handed them
the database. Values reach a statement through bound parameters, never through
its text.

A database file is not. A file from an untrusted source — a download, an
upload, anything another party could have written — is attacker input to
SQLite's parser, and SQLite's own guidance for it applies
([sqlite.org/security.html](https://sqlite.org/security.html)): open it with
`SQLITE_DBCONFIG_DEFENSIVE` set, which refuses the writes that can corrupt a
file (`PRAGMA writable_schema`, writes to shadow tables, direct page writes),
and run `PRAGMA quick_check` or `integrity_check` before trusting its content.
The file's schema is SQL text, and SQLite parses it before the first statement
that needs it, those two checks included: a schema the parser refuses is an
error from the check, not a row it reports. Neither check protects against a
schema whose expressions overflow the stack when SQLite combines them (SQL-11):
the check can itself overflow it. So a native program that must survive such a
file opens it, checks included, in a separate process, and treats that process
ending on a signal as a refusal of the file. That holds for a native build only.
Under `--profile wasi` the 64 KiB stack has no guard (GFX-23 in
[gfx.md](https://github.com/amritk/nish/blob/main/docs/security/gfx.md)) and sits above static data, so an overflow need not end the
program: it can overwrite that data and carry on with wrong results, or hang. Do
not open an untrusted file there.
A file's schema cannot call a function the program registers with
`createFunction` ([SQL functions](#sql-functions)), whether SQLite read the
schema before or after the call. One that names a function is an error: in a
view, a trigger or a column default, for the statement that uses it; in a
`CHECK`, a generated column or an index, for every statement that names a table.
Loadable extensions are compiled out (below), so a database or a statement
cannot load code.

## Compile options

Every unit in `runtime/sqlite/` is compiled with:

| Option | Why |
| --- | --- |
| `SQLITE_DQS=0` | A double-quoted string is an identifier only, never a string literal |
| `SQLITE_DEFAULT_MEMSTATUS=0` | No memory statistics, and no mutex to keep them |
| `SQLITE_DEFAULT_WAL_SYNCHRONOUS=1` | `synchronous=NORMAL` in WAL mode |
| `SQLITE_LIKE_DOESNT_MATCH_BLOBS` | `LIKE` and `GLOB` do not match a blob |
| `SQLITE_MAX_EXPR_DEPTH=100` | An expression written more than 100 levels deep is an error, in a statement and in a file's schema (SQL-10). One SQLite builds out of several is not bounded (SQL-11) |
| `SQLITE_OMIT_DEPRECATED` | No deprecated interface |
| `SQLITE_OMIT_PROGRESS_CALLBACK` | No progress callback |
| `SQLITE_OMIT_SHARED_CACHE` | No shared cache. The cursors rely on it: with a shared cache another connection could free pages under one, so `nish-sqlite.c` refuses to build without it (`#error`) |
| `SQLITE_USE_ALLOCA` | Scratch space on the stack where SQLite allows it |
| `SQLITE_OMIT_LOAD_EXTENSION` | No `load_extension`: nothing can load code |
| `SQLITE_THREADSAFE=0`, or `=2` with `--threads` | Single-thread mode, or multi-thread mode: no mutex guards a connection, so a program must not share one across threads (serialized mode is `1`); always `0` on wasi |

`NISH_SQLITE_CFLAGS` is appended, and a `-D` or `-U` in it for one of these
names replaces the default. A program built with it is compiled with what its
builder chose, and this record covers only the defaults.

`SQLITE_OMIT_UTF16` is not a default; `NISH_SQLITE_CFLAGS=-DSQLITE_OMIT_UTF16`
is the documented opt-in, and besides the defaults this record tests it and
`-DSQLITE_THREADSAFE=1` (below). No call in `std/sqlite.ts` or `nish-sqlite.c`
uses a UTF-16 function or constant, but a program may declare any of the 22
`sqlite3_*16` functions the default defines (`sqlite3.h` lists 26; one is for
Windows and three need `SQLITE_ENABLE_COLUMN_METADATA`), and the default keeps
them: "sqlite-link: the default SQLite keeps its UTF-16 functions: a program
declaring sqlite3_column_text16 and sqlite3_errmsg16 links and runs" fails
when the option becomes a default. Under the opt-in:

- the UTF-16 functions are gone, so a program that declares one fails to
  link. The check pins two of them, `sqlite3_column_text16` and
  `sqlite3_errmsg16`, by the linker naming each as undefined: "sqlite-link:
  under NISH_SQLITE_CFLAGS=-DSQLITE_OMIT_UTF16, a program declaring
  sqlite3_column_text16 and sqlite3_errmsg16 fails to link on both symbols".
  That 20 of the 22 go (`sqlite3_column_bytes16` and `sqlite3_value_bytes16`
  stay) is a measurement, an `nm` of the two `sqlite3.o` builds, and no check
  pins the other 18;
- SQLite takes every database to be UTF-8 (`sqlite3.c` compiles out the 34
  `#ifndef SQLITE_OMIT_UTF16` blocks, the encoding read and the conversions
  among them), so a UTF-16 file the default build wrote, whose schema is
  UTF-16 text, answers `SQLITE_CORRUPT` (11) to a prepare, where the default
  reads its text back as UTF-8: "sqlite-link: a UTF-16 file the default build
  wrote reads as UTF-8 there with its cursor refused (SQLITE_SCHEMA), and
  answers SQLITE_CORRUPT to a prepare under -DSQLITE_OMIT_UTF16". That check
  covers one file, one table and one row written as `UTF-16le`; a `UTF-16be`
  file and a UTF-16 file whose schema happens to parse are untested. A
  UTF-16 file with no schema yet has no schema text to misread, so it is
  expected not to be refused at all; that case is untested too.

Statements and cursors answer as the default does: "sqlite-link: under
NISH_SQLITE_CFLAGS=-DSQLITE_OMIT_UTF16, std_sqlite prints its expected
output", and "sqlite-link: NISH_SQLITE_CFLAGS=-DSQLITE_OMIT_UTF16 links
nish/sqlite, reads OMIT_UTF16 1, and answers SQL and cursors (in a read and a
write transaction) byte for byte as the default does" pins the same rows from
both builds, through a cursor opened in a read transaction (the shape it passes is
kept) and in a write transaction (none is kept). That
check fails when the cursor's encoding check asks `PRAGMA main.encoding`,
which the opt-in compiles out. It builds with no compiler warning: "sqlite-link:
under NISH_SQLITE_CFLAGS=-DSQLITE_OMIT_UTF16, runtime/sqlite/ compiles with no
compiler warning, and no opt-in link prints one" reads the stderr of the link
that compiles `runtime/sqlite/` under the option, and fails on a
`#define SQLITE_OMIT_UTF16 2` added to `nish-sqlite.c` under
`#ifdef SQLITE_OMIT_UTF16` (`-Wmacro-redefined`). The compile turns on no
warning group past clang's defaults (`-Wall` is not among its flags), so
the check sees only those: an unused static
function, which needs `-Wunused-function`, passes it unwarned. It saves 3,344 bytes of `.text` (0.3%) in
`tests/link/std_sqlite` linked under `speed` and 2,192 (0.4%) under `size`.
It can cost time on `insert`. Over five interleaved runs of
`node bench/sqlite/run.mjs --no-rust --only lookup,feed,insert,insert-txn`
for each build (the opt-in with `NISH_SQLITE_CFLAGS=-DSQLITE_OMIT_UTF16`),
the median of the five per-run medians, default against opt-in, in ns per call:

| workload | nish | nish copy | C | noise band, median of five |
| --- | --- | --- | --- | --- |
| `lookup` | 5,845 → 5,858 (+0.2%) | 5,633 → 5,908 (+4.9%) | 5,799 → 5,769 (−0.5%) | 3.7% / 0.8% |
| `feed` | 18,074 → 18,786 (+3.9%) | 18,214 → 18,601 (+2.1%) | 17,188 → 17,696 (+3.0%) | 1.8% / 2.6% |
| `insert` | 16,683 → 17,738 (+6.3%) | 17,396 → 17,654 (+1.5%) | 17,186 → 17,382 (+1.1%) | 3.8% / 3.4% |
| `insert-txn` | 5,206 → 5,343 (+2.6%) | 5,240 → 5,238 (0.0%) | 5,286 → 5,194 (−1.7%) | 2.6% / 3.1% |

The noise band is the bench's own (the program against its byte-identical
copy), default / opt-in, as the median of the five runs' median bands; the
widest single run's median band was 13.1% (`insert`, default) and its
minimum band reached 13.8% (`insert-txn`, default). The nish
program's `insert` rose 6.3%, outside that band, and its five runs under each
build do not overlap (15,493–16,954 ns against 16,996–17,955 ns); `feed`'s
+3.9% is also outside its band. But the copy, which links the same build,
rose only 1.5% on `insert`, and the copy's `lookup` rose 4.9%, above its
3.7% band, with no change to the code it runs. So whether the opt-in costs
time, and how much, is not settled by this run.

`SQLITE_MAX_EXPR_DEPTH=100` bounds how deeply each expression nests as it is
written, because SQLite walks one by recursion. SQLite applies it to every SQL
text it parses: the program's own statements, and the schema of a database
file, which is the file's author's text rather than the program's. It does not
bound every expression SQLite walks (SQL-11, below). A statement past it answers
`SQLITE_ERROR`; a schema past it answers `SQLITE_CORRUPT`.

SQLite compares the same number with other counts as well: the depth of nested
subqueries added together, the views and common table expressions being
expanded, and the cursors a statement has opened by the time it reads a common
table expression. So a statement can answer `SQLITE_ERROR` with no expression
near 100 deep. The test pins one boundary of each ([Tests](#tests)). A view in a
file that is past one of these is refused when a statement reads the view, not
when the schema is read.

The limit is 100 and not SQLite's default of 1000 because 1000 does not fit
every stack a program runs SQLite on. The most stack one statement used, in
KiB, by filling it with a pattern first, over an expression of additions and
over views nested in views, each with a `LIMIT`, which keeps SQLite from
merging it into the one that reads it:

| Build | Additions, 990 deep | Views, 990 deep | Additions, 98 deep | Views, 98 deep |
| --- | --- | --- | --- | --- |
| x86-64, `-O3` | 487 | 581 | 55 | 65 |
| x86-64, `-O0` | 721 | 876 | 80 | 95 |
| arm64, `-O0` (under qemu) | 769 | 940 | 86 | 103 |
| wasm32, `-O3` | 234 | 374 | 25 | 39 |

A thread other than the main one has 512 KiB on macOS, and a wasi module has
64 KiB. At 98 the two together, 98 such views with an expression 98 deep in the
innermost alone, took 177 KiB in the largest build and 48 KiB on wasm32. The figures are
measurements, not checks: the test pins the limit on a 256 KiB stack.

The limit is not a bound on the stack a statement or a schema uses. SQLite
builds a deeper expression out of several that each pass it, and does not check
the result (SQL-11, open), in at least these kinds of schema and statement:

- generated columns that read other generated columns;
- subqueries nested in `FROM` clauses;
- views that read views.

The test pins none of them: whether one fits depends on the stack and the
target.

`NISH_SQLITE_CFLAGS=-DSQLITE_MAX_EXPR_DEPTH=1000` gives a program whose own SQL
nests deeper SQLite's default back, and needs the stack above; `=0` removes the
limit, and with it the fix for SQL-10. `nish/sqlite` has no call that changes
the limit for one connection.

`HAVE_USLEEP` is not defined, and need not be. In 3.54.1 the default busy
handler (`sqliteDefaultBusyCallback`, `sqlite3.c:190106`) and `unixSleep`
(`sqlite3.c:47805`) key on `HAVE_NANOSLEEP`, which is on unless a build defines
it to `0`. The default build therefore backs off in 1 to 100 ms steps, and
`PRAGMA busy_timeout` honours a timeout under a second. The whole-second
handler returns `SQLITE_BUSY` at once for any such timeout. A SQLite bump or a
changed default that brings it back fails "link/sqlite_busy_backoff"
(`tests/link/sqlite_busy_backoff`): a second connection that waits 300 ms on an
exclusive lock must give up after at least 250 ms.

## Bumping for a CVE

Follow "Updating" in [runtime/sqlite/README.md](https://github.com/amritk/nish/blob/main/runtime/sqlite/README.md):
it lists every file the version lives in and the sections to run. Then update
the version and the commit in this record, and the version in
`docs/guide/using-nish/cli.md`. The changed sources change the SQLite cache
key, so every program relinks against the new objects.

## Not yet covered by the scope check

`scripts/security-scope.mjs` reads top-level `runtime/*.c` and does not descend
into `runtime/sqlite/`, so it does not yet require these files to be named
here. Widening its surface is a `scripts/` change for a later pull request.

## Tests

Besides the cursor tests under [Cursors](#cursors):

`tests/link/sqlite_busy_backoff` pins the lock-wait backoff above
("link/sqlite_busy_backoff: exits with 0 and stdout matches expected.out").

`tests/link/std_sqlite_expr_depth` pins the expression depth limit
("link/std_sqlite_expr_depth: exits with 0 and stdout matches expected.out"):
a view, a partial index and a generated column in a file's schema, and a
statement of the program's, are read at 99 levels and refused at 101 and at
200,000. A chain of 99 views is read and one of 100 refused, 12 nested scalar
subqueries are accepted and 13 refused, and a common table expression is read
50 times and refused at 51.

`tests/link/std_sqlite_functions` pins the [SQL functions](#sql-functions)
("link/std_sqlite_functions: exits with 0 and stdout matches expected.out").

In `tests/run.js`, section `sqlite-link`:

- "sqlite-link: runtime/sqlite/README.md records the SHA3-256 of sqlite3.c and sqlite3.h as they are"
  — the vendored files are the ones the README's hashes name, so an edit to
  either fails it.
- "sqlite-link: NISH_SQLITE_CFLAGS=-DSQLITE_THREADSAFE=1 compiles runtime/sqlite/ alone again, into a new entry, and replaces the default"
  — a builder's option replaces the default rather than joining it.
- "sqlite-link: the default SQLite keeps its UTF-16 functions: a program declaring sqlite3_column_text16 and sqlite3_errmsg16 links and runs"
  — `SQLITE_OMIT_UTF16` stays out of the defaults.
- "sqlite-link: under NISH_SQLITE_CFLAGS=-DSQLITE_OMIT_UTF16, std_sqlite prints its expected output"
  and "sqlite-link: NISH_SQLITE_CFLAGS=-DSQLITE_OMIT_UTF16 links nish/sqlite, reads OMIT_UTF16 1, and answers SQL and cursors (in a read and a write transaction) byte for byte as the default does"
  — the opt-in builds and answers statements and cursors as the default does.
- "sqlite-link: under NISH_SQLITE_CFLAGS=-DSQLITE_OMIT_UTF16, a program declaring sqlite3_column_text16 and sqlite3_errmsg16 fails to link on both symbols"
  — the opt-in removes the UTF-16 functions it says it removes.
- "sqlite-link: a UTF-16 file the default build wrote reads as UTF-8 there with its cursor refused (SQLITE_SCHEMA), and answers SQLITE_CORRUPT to a prepare under -DSQLITE_OMIT_UTF16"
  — the cursor refuses a UTF-16 file in the default build, from the file's header; under the opt-in SQLite's prepare refuses it first.
- "sqlite-link: a program that does not call SQLite compiles no C, adds no entry and links no SQLite symbol"
  — a program that never names SQLite carries none of its code.
- "sqlite-link: a string constant that names `@sqlite3_open` does not link SQLite"
  and "sqlite-link: a string constant that names `@nishsqlite_open` does not link SQLite"
  — only a declaration triggers the link, not text in the program.
- "sqlite-link: the napi addon exports no `sqlite3_` symbol"
  — an addon keeps SQLite's API out of the Node process's namespace.
- "sqlite-link: a default cache engages no slab; a 64 MiB cache's pages are slots of 2 MiB-aligned chunks, each committed whole before it is advised, and read back as the small cache's; a slot's size, realloc and other sizes answer as the default allocator would; a close frees every slot and gives back every chunk but one, and a chunk made again is committed again before it is advised; four threads share the slabs; under a 64 GiB address-space limit the range is an eighth of it; with THP off, the range out of reach, a commit refused or NISH_HUGE_PAGES=0 the work runs the same; under NISH_HUGE_PAGES=eager each chunk is advised first, on huge pages where THP is on"
  — the page cache's memory (SQL-8).
- "sqlite-link: the page cache's slabs, engaged, written, freed and shared by four threads, run clean under ASan and UBSan"
  — the same test under the sanitizers, less the `RLIMIT_AS` child.
- "sqlite-link: under --threads, std_sqlite_functions prints its expected output"
  — the build with threads lends the dispatcher and answers the same. The program has one thread: that the state of a call is the thread's own (`NISH_TLS`) is read from the code only.
- "sqlite-link: under a limit of 1000 bytes, an SQL function's result of 1001 fails the step with SQLITE_TOOBIG, set as text, as text bytes and as a blob"
  — SQLite's length limit holds on a function's result.

## WP67 S5: `SqliteError` is an `Error`

`SqliteError` implements `Error`: `name` (`SqliteError`), `message` and a
`cause` that is always null, since SQLite's result code is where the failure
starts, then `code` and `extendedCode`. A caller wraps it in a `Failure` and
reaches it with `findCause`: `tests/link/std_sqlite_cause`
("link/std_sqlite_cause: exits with 0 and stdout matches expected.out") opens a missing file read-only and finds code
14 under the caller's link. No other field and no message changed.

`Database.reopenCursor` built its `SqliteError` from the close's code inside
the branch that narrowed the close's `Err`, the shape WP67 S6's guard
refuses. It now reads the code out first and builds the error from it, so
the `SqliteError`'s `code` still carries all the close answered.
**Untested:** the native adapter's cursor close answers only `SQLITE_OK` or
`SQLITE_MISUSE` (`unlocked_cursor_close`), and `reopenCursor` passes over
`SQLITE_MISUSE`, so no run reaches that `Err`.
