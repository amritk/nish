---
name: SQLite step-and-rowid — a one-call table scan primitive, and the ascending-seek advice
overview: A program that walks a std/sqlite cursor and needs each row's rowid (pagination by rowid, an export, a join on rowid, an index walk that fetches each row by id) pays two native calls a row today, next() or previous() and then rowid(), and the second one repeats the cursor lookup, the lock and the moved check on a cell the step just reached. This plan adds Cursor.nextRowid() and Cursor.previousRowid(), Result<i64, i32> with Err(SQLITE_DONE) at the end, so a walk learns each rowid in the same call that moves it. It measures every way to read consecutive rows (step then rowid, step and rowid in one call, ascending seekRowid, descending seekRowid) in bench/sqlite on 20 rows and on a few thousand, and writes the result into docs/sqlite-cursor.md as general advice, including SQLite's own next-cell fast path for a seek to exactly the current rowid plus one. It changes no SQLite source, writes no SQLite struct, keeps nothing between transactions, and keeps every result byte-identical.
priority: 300
stages:
  - id: sr-s1
    title: "feat(runtime): Cursor.nextRowid and previousRowid — step and read the rowid in one call"
    goal: A std/sqlite cursor walk learns each row's rowid in the call that moves it, on table and index cursors alike, with the same answers as next()/previous() then rowid(), measured on Nish's own benches with no regression on any shape, and docs/sqlite-cursor.md says what each way of reading consecutive rows costs.
    verification: npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check && node tests/run.js sqlite && node tests/run.js c-symbols && node tests/run.js budget && node bench/run.mjs --instructions --check
    todos:
      - id: sr-s1-native
        content: Add nishsqlite_cursor_next_rowid and nishsqlite_cursor_previous_rowid to runtime/sqlite/nish-sqlite.c, one locked call each through NISH_SQLITE_CURSOR, that step with sqlite3BtreeNext / sqlite3BtreePrevious and on a row return its rowid read the way unlocked_cursor_rowid reads it (table: sqlite3BtreeIntegerKey; index: the record's trailing rowid), keeping the moved()/stepped() state rules — see Stage sr-s1 → Native
        status: pending
      - id: sr-s1-std
        content: Add Cursor.nextRowid() and Cursor.previousRowid() to std/sqlite.ts, Result<i64, i32> with Ok(rowid) on a row, Err(SQLITE_DONE) past the last (first) row and Err(rc) for every other failure exactly as next()/previous() report it; doc comment, @returns, and an example framed as a table scan (pagination, export, join on rowid) — see Stage sr-s1 → API
        status: pending
      - id: sr-s1-test
        content: Add tests/link/std_sqlite_cursor_rowid — a table that spans at least three leaf pages (proved in the test, not assumed), with gaps, rowid 0, negative rowids and overflow records — walking forward and backward with nextRowid/previousRowid and asserting the same rowid sequence next()/previous()+rowid() give, the same on an index cursor, Err(SQLITE_DONE) at both ends, then MISUSE as next() answers it, and MISUSE on a closed cursor and after endRead — see Stage sr-s1 → Tests
        status: pending
      - id: sr-s1-bench
        content: Add walk modes to bench/sqlite/main.ts (and their twin.c equivalents through SQL where one exists) that read N consecutive rowids four ways — next()+rowid(), nextRowid(), previous()+rowid() vs previousRowid(), ascending seekRowid(id+1), descending seekRowid(id-1) — at N=20 and N≈5,000, and record median ns per row with the noise band — see Stage sr-s1 → Measurement
        status: pending
      - id: sr-s1-regress
        content: Measure the change on the user's list (bench/sqlite all modes incl. --threads, bench/json-writer, bench/jwt-verify, bench/http-server-ring, bench/ring-inplace, bench/runtime-copies, node bench/run.mjs --instructions --check), and for each bench that cannot reach std/sqlite or nish-sqlite.c show it with git grep instead of a run — see Stage sr-s1 → No regression
        status: pending
      - id: sr-s1-docs
        content: Write the "Reading consecutive rows" advice into docs/sqlite-cursor.md (the four patterns, their measured cost at 20 and ≈5,000 rows, the exact condition of SQLite's next-cell fast path in sqlite3BtreeTableMoveto), the new calls into "The surface" and "What the adapter calls", the guide's "Reading through a cursor", and docs/security/sqlite.md's scope if it lists the entry points — see Stage sr-s1 → Docs
        status: pending
      - id: sr-s1-pins
        content: Regenerate what the edits move — std/sqlite.ts LINE:COL pins (tests/link/std_sqlite_deny_ffi/expected.err, tests/link/std_sqlite_caps/expected.caps.json), docs/reference, tests/self/goldens/checked, the runtime .text budget and its docs/wp7-runtime.md row if the unit grew, c-symbols, and DECLARED entries in tests/nish-cmp.js if a corpus program's IR moves — see Stage sr-s1 → Pins
        status: pending
---

# SQLite step-and-rowid

## Why, for any program

A `std/sqlite` cursor is the way a Nish program reads SQLite without SQL. Most
walks over a table or an index need each row's rowid: to page through results
by id (`WHERE id > last`), to export a table with its keys, to join one table
to another by rowid, or to walk an index and fetch each row it names. Today
that costs two native calls a row, `next()` (or `previous()`) and `rowid()`.
The second call repeats work the first just did: the handle-table lookup
(`cursor_of`), the database mutex on a `THREADSAFE=2` (`--threads`) build, the
`sqlite3BtreeCursorHasMoved` check, and the FFI crossing.

A call that steps and returns the rowid together removes that second crossing
from every row of every such walk. It does **not** remove SQLite's cell parse
(`sqlite3BtreeIntegerKey` → `getCellInfo` → `btreeParseCell`): the key has to
be parsed to be known, and the parse is cached in the cursor, so a record read
after it reuses it. The stage claims only what it measures.

The gap was seen in a contest server's feed route (about 1,600 instructions a
feed in `btreeParseCell` over 19 `rowid()` calls). That route is one data
point, not the target: the work is judged on Nish's own benches.

The second half is advice, not code. `sqlite3BtreeTableMoveto` has a fast path
when the cursor is valid with a known key (`BTCF_ValidNKey`) and the target is
exactly the current key plus one: it calls `sqlite3BtreeNext` and checks the
key instead of searching from the root. So a reader of consecutive rowids that
seeks them in ascending order gets a step's cost per seek, while one that
seeks descending, or steps backward and re-reads the rowid, does not. Programs
should know which pattern is cheap, with numbers.

## Rules this stage keeps

These hold for the change and for every program built on it:

- **SQLite's amalgamation is never modified** (`runtime/sqlite/sqlite3.c`).
- **No SQLite private struct or field is written.** Reading them and calling
  SQLite's own functions (`sqlite3BtreeNext`, `sqlite3BtreePrevious`,
  `sqlite3BtreeIntegerKey`, `sqlite3BtreeCursorHasMoved`, ...) is fine. Only
  public plugin APIs such as `SQLITE_CONFIG_PCACHE2` configure SQLite.
- **Nothing outlives its transaction.** No row, record, query result or
  cursor position is kept from one transaction for use by another. Cursor
  objects, prepared statements and plans may be reused; a cursor after
  `endRead` answers MISUSE as it does today.
- **Results are byte-identical.** Every rowid the new calls return is the one
  `next()`/`previous()` then `rowid()` returns, and every bench mode prints
  the same checksum line as the pattern it replaces.
- **No regression** on shapes unlike the feed: long strings, large and
  overflow records, wide scans, `THREADSAFE=2` (`--threads`) builds, the
  epoll fallback, narrow (non-WIDE) rings, and the Darwin and wasi builds
  wherever this code is compiled.

## Stage sr-s1

**Owns:** `std/sqlite.ts`, `runtime/sqlite/nish-sqlite.c`,
`tests/link/std_sqlite_cursor_rowid/**`, `tests/link/std_sqlite_cursor*/**`,
`tests/link/std_sqlite_deny_ffi/**`, `tests/link/std_sqlite_caps/**`,
`tests/run.js`, `tests/runtime-budgets.js`, `tests/nish-cmp.js`,
`bench/sqlite/**`, `bench/README.md`, `bench/instructions.json`,
`docs/sqlite-cursor.md`, `docs/guide/using-nish/sqlite.md`,
`docs/security/sqlite.md`, `docs/security/README.md`, `docs/wp7-runtime.md`,
`docs/BENCHMARKS.md`

**Generated (regenerate, never hand-edit):** `tests/self/goldens/checked/**`,
`docs/reference/**`, `scalar.config.json`, `tests/differential/**`

### Native

Two entry points beside `nishsqlite_cursor_next` and
`nishsqlite_cursor_previous`, each one `NISH_SQLITE_CURSOR` call:

- On a row, return its rowid and leave the cursor exactly as `next()` /
  `previous()` leaves it (`has_row` set, `unpacked` cleared).
- At the end, the cursor is left as `next()` leaves it at the end, and the
  call reports `SQLITE_DONE`. On any other failure, report the code `next()`
  reports.
- A table cursor reads the key with `sqlite3BtreeIntegerKey` straight after
  the step (no `HasMoved` check is needed on a cursor the same call just
  moved). An index cursor reads the record's trailing rowid the way
  `unlocked_cursor_rowid` does, so `readFeedCursors`-style index walks gain
  too. Share that code with `unlocked_cursor_rowid` rather than copying it.
- A rowid is any `i64`, 0 and negatives included, so the status cannot travel
  in the return value. Choose how the two values cross the FFI. Only `u8[]`
  buffers cross, and `i64[]` does not, so the choices are a status return with
  the rowid written into a caller buffer, or a second slot the cursor keeps
  for its last answer. Pick the cheaper one by measurement, and record why in
  "What the adapter calls". A kept slot is written and read within one
  call pair and cleared when the cursor closes or its transaction ends, so no
  position crosses a transaction.

### API

```ts
/** … one call steps and returns the rowid; Err(SQLITE_DONE) past the end … */
nextRowid(): Result<i64, i32>
previousRowid(): Result<i64, i32>
```

- `Ok(rowid)` on a row.
- `Err(SQLITE_DONE)` past the last row (`nextRowid`) or the first row
  (`previousRowid`). This matches `sqlite3_step`, and it keeps 0 and negative
  rowids unambiguous.
- `Err(rc)` for everything else, with the same codes `next()`/`previous()`
  give: `SQLITE_MISUSE` on a cursor with no row, a closed cursor, or one
  invalidated by `endRead`.
- The doc comment frames it as a scan primitive (pagination, export, a join on
  rowid, an index walk that fetches rows). It shows a loop with `.value` /
  `.error` the way the guide's other cursor examples do. It says when to use
  it rather than `next()` (when the loop needs the rowid) and when not to
  (when it reads only columns).

### Tests

New `tests/link/std_sqlite_cursor_rowid`:

- **The table spans at least three leaf pages, and the test proves it.** For
  example, from `PRAGMA page_size` and `PRAGMA page_count` and stated record
  sizes, or from a row count it prints and checks. It is never assumed.
- Rowids with gaps, rowid 0, negative rowids, and some records large enough to
  spill to overflow pages.
- A forward walk with `nextRowid` from `first()` and a backward walk with
  `previousRowid` from `last()`. Each gives exactly the sequence
  `next()`/`previous()` then `rowid()` gives on the same data. The test also
  checks that a record read after `nextRowid` gives the same bytes as after
  `next()`.
- The same on an index cursor.
- `Err(SQLITE_DONE)` at each end, then the code a further step gets (as
  `next()` answers it). MISUSE on a closed cursor and on one used after
  `endRead`.
- It runs on the `--threads` (`THREADSAFE=2`) build as the other cursor cases
  do. If they do not, add a run that does.
- `expected.out` pins the output. Each check fails if its guard is removed
  (CLAUDE.md, "A new error path lands with the check that provokes it").

### Measurement

New modes in `bench/sqlite/main.ts`, named in its header comment and
`bench/README.md` → "SQLite":

- A walk of N consecutive rows on the posts table: `next()`+`rowid()`, then
  `nextRowid()`, then `previous()`+`rowid()`, then `previousRowid()`.
- Ascending `seekRowid(id + 1)` and descending `seekRowid(id - 1)` over the
  same N ids.
- Each at N = 20 (the feed) and N ≈ 5,000 (a wide scan). Every mode reads the
  same rows and folds the same checksum, so the lines compare.
- Twin.c equivalents through SQLite's C API where one exists, for example
  `SELECT id … ORDER BY id LIMIT N` stepped with `sqlite3_column_int64`.
  Where none exists, say so in the header, as `feed-cursor` does today.
- Run with `node bench/sqlite/run.mjs` at the rounds `bench/README.md` uses,
  plain and `--threads`. Report the median ns per row with IQR and the noise
  band (`.claude/testing.md` → "A `Measured:` trailer"). Claim a gain only
  where it is larger than the noise band. Where it is not, the docs say the
  two patterns cost the same.
- If the bench can count instructions per row (cachegrind on the walk alone),
  add those figures. They are steadier than ns.

### No regression

- `node bench/run.mjs --instructions --check` passes. CI fails past +0.1% on
  any of its programs, and a fall is locked in with `--update` only if it is
  real.
- `bench/sqlite`, every existing mode, plain and `--threads`, before and after
  on the same machine, interleaved. No mode's median rises past its noise
  band.
- `bench/json-writer`, `bench/jwt-verify`, `bench/http-server-ring`,
  `bench/ring-inplace` and `bench/runtime-copies`: for each, either run it
  before and after, or show with `git grep` through every wrapper that it
  cannot reach `std/sqlite.ts` or `runtime/sqlite/`. The PR body says which,
  for each one. Shared code is the only route to a regression in a program
  that does not call the new functions. Show that the only shared changes
  are the new entry points (plus any helper factored out of
  `unlocked_cursor_rowid`) and that the existing calls compile to the same
  code: the nish-cmp run and the instructions check are the evidence.
- The epoll fallback, narrow rings, and Darwin and wasi builds: the change
  touches no ring or net code. Confirm `runtime/sqlite/` builds wherever it
  built before (the `tests/run.js` sqlite and c-symbols sections), and say in
  the PR body which targets this container could not build.
- The `.text` budget: `node tests/run.js budget`, including the check
  "sqlite/nish-sqlite.c less sqlite3.c: .text* at -Oz fits the … byte budget".
  If the unit grew, raise `RUNTIME_SQLITE_TEXT_BUDGET` with its
  `docs/wp7-runtime.md` row and the measurement.

### Docs

`docs/sqlite-cursor.md` gets a section, **Reading consecutive rows**. It is
general advice for any program, not about one route, and it gives:

- The four patterns and their measured cost at 20 and ≈5,000 rows, from the
  bench above, naming the commit and the command.
- SQLite's next-cell fast path, with its exact condition:
  `sqlite3BtreeTableMoveto` on a valid cursor with `BTCF_ValidNKey` set,
  target = current key + 1, which steps and checks instead of searching. The
  condition fails when the step lands on a gap, so a seek to a missing id
  falls back to a full search.
- The resulting rule: read consecutive rows forward, by `nextRowid()` or by
  ascending seeks, rather than stepping backward and re-reading the rowid.
  Where the data shows a pattern is no cheaper, the docs say so.

It also adds:

- the two calls under "The surface" and "What the adapter calls" (with the
  FFI choice and why);
- a short example in the guide (`docs/guide/using-nish/sqlite.md` → "Reading
  through a cursor");
- the regenerated `docs/reference/sqlite.md`;
- `docs/security/sqlite.md`, if its scope lists the adapter's entry points
  (with the count in `docs/security/README.md` if it changes).

### Pins

- `std/sqlite.ts` line moves shift `tests/link/std_sqlite_deny_ffi/expected.err`
  and `tests/link/std_sqlite_caps/expected.caps.json`. Regenerate them from
  the compiler's output.
- `node tests/self/goldens.js --update` regenerates the goldens (they pin
  `bench/**/*.ts` too).
- Regenerate `node scripts/gen-reference.mjs`.
- `node tests/nish-cmp.js` (and `--no-sidecars` per CLAUDE.md). Add narrow
  `DECLARED` entries if a corpus program's IR moves, with `changelog:` text
  the squash subject will contain.

## Acceptance criteria

1. A program can step a std/sqlite table or index cursor and learn the new
   row's rowid in one call: `Cursor.nextRowid()` and
   `Cursor.previousRowid()` return `Result<i64, i32>`, with `Ok(rowid)` on a
   row and `Err(SQLITE_DONE)` past the end. Each makes one native call per
   step.
2. On a table spanning at least three leaf pages (proved in the test), with
   gaps, rowid 0, negative rowids and overflow records, forward and backward
   walks with the new calls return exactly the rowids `next()`/`previous()`
   then `rowid()` return. An index cursor does the same. A record read after
   the new call is byte-identical to one read after `next()`. A test pins
   this, and it fails if the new call returns a wrong rowid.
3. At the end, and on a closed or `endRead`-invalidated cursor, the new calls
   report the codes `next()`/`previous()` report (`SQLITE_DONE` at the end,
   `SQLITE_MISUSE` otherwise). A test pins this on the `--threads` build too.
4. The calls are documented as a general table-scan primitive (pagination,
   export, joins on rowid, index walks) in their doc comment, in
   `docs/sqlite-cursor.md`, in the user guide, and in the regenerated
   reference.
5. `docs/sqlite-cursor.md` advises readers of consecutive rows. It gives the
   measured cost per row of step-then-rowid, step-and-rowid, ascending seek
   and descending seek, at 20 rows and at ≈5,000 rows. It states the exact
   condition of SQLite's next-cell fast path (a seek to current key + 1 on a
   valid cursor with a known key) and what breaks it (a gap). It names the
   commit and command that produced each figure.
6. `bench/sqlite` has walk modes at 20 and ≈5,000 rows that compare the
   patterns against `twin.c` where an equivalent exists. A gain is claimed
   only where it is larger than the noise band.
7. There is no regression. `node bench/run.mjs --instructions --check`
   passes. Every existing `bench/sqlite` mode, plain and `--threads`, stays
   within its noise band. For each of `bench/json-writer`, `bench/jwt-verify`,
   `bench/http-server-ring`, `bench/ring-inplace` and `bench/runtime-copies`,
   the PR shows either a before/after run or a `git grep` proof that it
   cannot reach the changed code. The runtime `.text` budget and c-symbols
   checks pass.
8. The contest rules hold: `runtime/sqlite/sqlite3.c` is unchanged, no SQLite
   private struct or field is written, nothing is kept across transactions,
   and every bench mode's checksum is unchanged.
9. The contest server's route.sh feed number is a second data point, taken
   after the next Nish release by a follow-up that switches the submission to
   the new call. It is not part of this stage.
