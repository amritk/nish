---
name: Cut the fixed cost of a std/sqlite Cursor call
overview: Every Cursor call into runtime/sqlite/nish-sqlite.c pays a handle lookup (slot_of, about 13 instructions) before SQLite runs, and an index cursor's rowid() pays an out-of-line record_of and serial_int (about 125 instructions). First give bench/sqlite a C cursor twin that calls sqlite3Btree* directly, so the adapter's per-call cost has a floor to be measured against. Then make the lookup's hot path one compare against a per-thread cache of the last cursor handle and read an index entry's integer rowid straight off its record. No safety check goes, nothing is kept across transactions, and the amalgamation is untouched. The last stage adds a combined step-and-rowid Cursor call.
priority: 0
labels: [ready]
stages:
  - id: twin-cursor-baseline
    title: A C cursor twin for bench/sqlite
    goal: bench/sqlite runs feed-cursor-walk against a C twin that calls sqlite3Btree* directly, one unit with sqlite3.c, and docs/BENCHMARKS.md records feed-cursor-walk's ns and instructions per call for the Nish build and for that twin, on the base commit
    verification: node bench/sqlite/run.mjs --validate && node tests/run.js sqlite && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs
    todos:
      - id: tw-c
        content: Add bench/sqlite/twin-cursor.c, one translation unit that includes sqlite3.c, walking feed through sqlite3BtreeFirst/Last/Next/Previous, sqlite3BtreeIntegerKey, sqlite3BtreeTableMoveto and sqlite3BtreeIndexMoveto exactly as main.ts's walkFeed does, and printing feed's line — see A C cursor twin for bench/sqlite
        status: pending
      - id: tw-wire
        content: Wire it into bench/sqlite/run.mjs as feed-cursor-walk's twin (both THREADSAFE groups), keep the other cursor workloads noTwin, and have the run print ns per call and, under --instructions or cachegrind, instructions per call for both sides — see A C cursor twin for bench/sqlite
        status: pending
      - id: tw-baseline
        content: Record the base commit's figures in docs/BENCHMARKS.md, naming the commit that produced them — see A C cursor twin for bench/sqlite
        status: pending
  - id: cursor-hot-path
    title: One-compare cursor handle lookup and an inline index-rowid read
    goal: A cursor call on the cursor handle used last costs one compare and one load before its work, and an index cursor's rowid() reads a 1- to 8-byte integer rowid off the record without record_of or serial_int; every stale, closed, invalidated, foreign or forged handle still answers SQLITE_MISUSE, and feed-cursor-walk closes part of its gap to the C cursor twin with no regression on any named bench or shape
    after: [twin-cursor-baseline]
    verification: node tests/run.js sqlite && node tests/run.js c-symbols && node tests/run.js budget && WASI_SYSROOT=/usr node tests/run.js wasi && node bench/run.mjs --instructions --check && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/security-scope.mjs
    todos:
      - id: hp-baseline
        content: Before any edit, take the before figures on every bench named in Measuring (bench/sqlite both THREADSAFE groups with its C cursor twin, json-writer, jwt-verify, http-server-ring, ring-inplace, runtime-copies, the cachegrind gate) — see Measuring
        status: pending
      - id: hp-lookup-cache
        content: Give cursor_of a per-thread (NISH_TLS) cache of the last handle and its cursor, checked by one compare and filled on a slot_of hit, and clear it wherever a cursor slot is given back (unlocked_cursor_close, cursors_invalidate, any other slot_give on nishsqlite_cursors) — see One-compare cursor handle lookup
        status: pending
      - id: hp-mutex-doc
        content: Change nothing in NISH_SQLITE_LOCKED; record in docs/sqlite-cursor.md, with the -O2 assembly, that at THREADSAFE=0 sqlite3_mutex_enter/leave are already empty macros, and that THREADSAFE=2 keeps its calls — see One-compare cursor handle lookup
        status: pending
      - id: hp-index-rowid
        content: Rewrite the index branch of unlocked_cursor_rowid to read the payload in place (sqlite3BtreePayloadFetch, no copy), and when the header is one byte (< 0x80) and the last serial type is 1 to 6, load the big-endian integer through a size table and sign-extend it; types 8 and 9, a longer header, an overflowing record or any bound that fails take the existing path — see One-compare cursor handle lookup
        status: pending
      - id: hp-test
        content: Add tests/runtime/sqlite-rowid-test.c (one unit with the adapter, as sqlite-pcache-test.c is) and its tests/run.js check, covering index rowids of 1, 2, 3, 4, 6 and 8 bytes (each sign), 0 and 1, a header >= 0x80, an index record that overflows its page, and a closed, invalidated, foreign-thread and forged handle answering MISUSE through the cache — see One-compare cursor handle lookup
        status: pending
      - id: hp-records
        content: Take the after figures on every bench in Measuring, move RUNTIME_SQLITE_TEXT_BUDGET and its docs/wp7-runtime.md row if .text grows, and update docs/sqlite-cursor.md, docs/security/sqlite.md and docs/BENCHMARKS.md — see Measuring
        status: pending
  - id: cursor-step-rowid
    title: A combined step-and-rowid cursor call
    goal: Cursor gains a documented, general move that steps next or previous and answers the new row's rowid in one adapter call, with an end and an error that no legal rowid can be mistaken for, and bench/sqlite's feed-cursor-walk and its C twin both use one step a walked row
    after: [cursor-hot-path]
    verification: node tests/run.js sqlite && node tests/run.js c-symbols && node tests/run.js budget && WASI_SYSROOT=/usr node tests/run.js wasi && node bench/run.mjs --instructions --check && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check && node scripts/security-scope.mjs && node tests/self/goldens.js && node tests/nish-cmp.js && node tests/nish-cmp.js --no-sidecars
    todos:
      - id: sr-shape
        content: Add nishsqlite_cursor_step_rowid(h, dir, io) answering an i32 move status (1 a row, 0 the end, the negated code on failure) with the rowid written to io's first 8 bytes, so no rowid is a sentinel — see A combined step-and-rowid cursor call
        status: pending
      - id: sr-build
        content: Add Cursor.nextRowid() and previousRowid() with doc comments, the guide page, docs/reference, goldens and std line pins, and a tests/link case for both directions, the ends and a MISUSE — see A combined step-and-rowid cursor call
        status: pending
      - id: sr-measure
        content: Take the after figures on every bench in Measuring and record them against the previous stage's — see Measuring
        status: pending
---

# Cut the fixed cost of a std/sqlite Cursor call

## Why

Any program that reads SQLite through `std/sqlite`'s `Cursor` (an index
walk, a range scan, a join done by hand, a feed or a timeline) pays a fixed
adapter cost on every call before SQLite does any work. A page of 20 items
with its authors and like counts is about 140 cursor calls. Two costs
dominate:

- **The handle lookup.** `slot_of` runs on every call: four branches and
  about 13 instructions, more than a cached `sqlite3BtreeNext` step on a
  leaf page needs.
- **An index cursor's `rowid()`.** It calls `record_of`,
  `sqlite3GetVarint32` and `serial_int` out of line, 149 instructions of
  code. SQLite's own `sqlite3VdbeIdxRowid` reads the same integer with a size
  table and one load.

Nothing in-repo bounds this overhead: `bench/sqlite`'s `twin.c` has no
cursor path, so the cursor workloads run `noTwin`. The first stage adds that
floor. The owner's contest server (c54g) is where the gap showed (59.8K
instructions a feed request), and it is reported only as a second data
point. The target is Nish's own benches.

**The mutex is already free.** Read from the unit's `-O2` assembly at
`SQLITE_THREADSAFE=0`, `nishsqlite_cursor_next` is `slot_of`, the
`has_row` test and the B-tree call, with **no mutex call**.
`nish-sqlite.c` includes `sqlite3.c`, whose `SQLITE_MUTEX_OMIT` makes
`sqlite3_mutex_enter/leave` empty macros. Under `--threads`
(`THREADSAFE=2`) the calls stay as they are. That group is measured only to
show it does not regress.

## Rules every stage keeps

These are the rules a program built on Nish is judged by, so a user's
program stays legal:

- Never modify SQLite's amalgamation (`runtime/sqlite/sqlite3.c`,
  `sqlite3.h`).
- Never write SQLite's private structs or fields. Reading them, and calling
  SQLite's own functions (`sqlite3BtreePayloadFetch`, `sqlite3GetVarint32`),
  is allowed. Use only public plugin APIs, such as
  `SQLITE_CONFIG_PCACHE2`.
- Nothing may keep rows, records, query results or cursor positions from one
  transaction for use by another. Cursor objects, prepared statements and
  plans may be reused. The lookup cache holds only the adapter's own
  (handle, cursor object) pair. It is cleared whenever a cursor slot is given
  back, and every cursor is invalidated at a read's end.
- Results stay byte-identical: every bench prints the same lines before and
  after.
- The handle check stays a real check. A stale, closed, invalidated,
  foreign-thread or forged handle is refused with `SQLITE_MISUSE`. The gain
  comes from the common path, not from dropping a check.
- Shared code stays portable. The adapter builds for Linux, Darwin and wasi,
  so use `__builtin_bswap64`, no OS headers and no unaligned loads the target
  forbids. Copy bytes with `memcpy`.

## Measuring

The figures are taken on this machine, interleaved before and after, three
runs each, with the spread stated (`.claude/testing.md` → "A `Measured:`
trailer"). Every stage that changes code records the before and after of
each of the following:

- `bench/sqlite` (`main.ts` against `twin.c` and the new cursor twin), in
  both the `THREADSAFE=0` group and the `THREADSAFE=2` group (`mt`, which
  needs cargo). For `feed-cursor-walk`, report ns per call and instructions
  per call under cachegrind, for the Nish build and the C cursor twin, and
  the gap between them.
- `bench/json-writer`, `bench/jwt-verify`, `bench/http-server-ring`,
  `bench/ring-inplace` and `bench/runtime-copies`.
- The cachegrind gate: `node bench/run.mjs --instructions --check`. No row
  may rise. `npm test` fails at more than 0.1% on any of its programs.

No regression is allowed on shapes unlike the feed:

- long strings and large records;
- overflow records, where the rowid fast path must fall back;
- wide scans;
- `THREADSAFE=2` (`--threads`) builds;
- the epoll fallback and narrow (non-`WIDE`) rings, through
  `http-server-ring` and `ring-inplace`;
- wasi (`WASI_SYSROOT=/usr node tests/run.js wasi`) and the Darwin build of
  the shared code. Darwin cannot run here, so keep its code path identical
  to Linux's and say so in the PR.

Each change is justified for ordinary programs, not for the contest. The c54g
route (`./route.sh c54g feed 200000`, on the owner's machine) is a second
data point the owner takes. This run does not check it.

## A C cursor twin for bench/sqlite

Owns: `bench/sqlite/**`, `docs/BENCHMARKS.md`.

SQLite's B-tree functions are `static` in the amalgamation, so `twin.c`
(compiled apart from `sqlite3.c`) cannot call them.
`bench/sqlite/twin-cursor.c` is one translation unit that `#include`s
`runtime/sqlite/sqlite3.c`, the way `csrc/shim.c` in rust-iouring-kensac
does. It uses the same compile flags as the adapter, including
`SQLITE_OMIT_SHARED_CACHE` and each group's `THREADSAFE`.

It opens the bench's database with the public API, begins a read
transaction, and opens B-tree cursors on the same tables and indexes
`main.ts`'s `walkFeed` uses. It reaches them through the `Btree*` and the
root pages read from `sqlite_schema`, using SQLite's own functions only, and
writes no private field. It then does exactly `walkFeed`'s calls: the index
walk, the rowid seeks and the like counts. It prints feed's line, so
`run.mjs`'s `same: "feed"` check covers it.

`run.mjs` drops `noTwin` for `feed-cursor-walk` only and runs this twin in
both THREADSAFE groups. Each `feed-cursor-walk` row prints ns per call (per
walked row as well as per request) for the build and the twin. Under
cachegrind it prints instructions per call too. `docs/BENCHMARKS.md`
records the base commit's figures and names the commit that produced them.
No `runtime/` or `std/` file changes in this stage.

## One-compare cursor handle lookup and an inline index-rowid read

Owns: `runtime/sqlite/nish-sqlite.c`, `tests/runtime/sqlite-rowid-test.c`,
`tests/run.js`, `tests/runtime-budgets.js`, `docs/wp7-runtime.md`,
`docs/sqlite-cursor.md`, `docs/security/sqlite.md`, `runtime/sqlite/README.md`,
`docs/BENCHMARKS.md`, and `docs/security/README.md` (its SQLite index row only,
whose counts move with the record's findings).

**The lookup.** A handle's generation is never reused: a slot whose
generation reaches 32,767 is retired. So a `(handle, cursor)` pair stays
true until that slot is given back.

- `cursor_of` compares the handle with the cached one and returns the cached
  cursor on a match. Otherwise it runs `slot_of` and, on a hit, fills the
  cache.
- Every place that gives a cursor slot back clears the cache, either when it
  held that slot or unconditionally if that is smaller.
- The cache is `NISH_TLS`, like the tables, so a handle from another thread
  still names nothing.
- A handle that is 0, negative, out of range, of a freed slot or of a wrong
  generation must miss the cache and answer `SQLITE_MISUSE` as before.

A cursor pointer in the Nish object was considered and rejected. Validating
a raw pointer needs the slot anyway, and reading its generation from a freed
cursor is a use after free.

**The mutex.** No code change. `docs/sqlite-cursor.md` records, with the
assembly, that `THREADSAFE=0` already compiles the calls out and that
`THREADSAFE=2` keeps them.

**The index rowid.** Do what `sqlite3VdbeIdxRowid` does. Fetch the payload
in place. Take the fast path when all of these hold:

- `amt >= sz`;
- the header varint is one byte (`a[0] < 0x80`);
- `hdr` is within `[3, sz]`;
- the last serial type `t = a[hdr - 1]` is 1 to 6;
- `sz >= hdr + size[t]`.

Then read `size[t]` big-endian bytes ending at `a + sz` and sign-extend them.
There is no switch, only a size table and one load, byte swap and arithmetic
shift. An 8-byte load ending at the record's end is in bounds only when
`sz >= 8`; otherwise assemble the bytes. Everything else takes the existing
path. The ASan check over corrupt records
(`tests/link/std_sqlite_cursor_record/corrupt-record.c`) must stay green.

**What stays.** The `moved`/`stepped` checks (`sqlite3BtreeCursorHasMoved`)
guard a row changed under the cursor and are not removed.

**The test.** `tests/runtime/sqlite-rowid-test.c` builds a database with:

- an index whose rowids span each integer width: 127, 32,767, 8,388,607,
  2,147,483,647, 140,737,488,355,327 and 9,223,372,036,854,775,807, their
  negatives, 0 and 1;
- an index with enough columns that its record header is 128 bytes or more;
- an index whose key is long enough that its record overflows the page.

It reads every rowid through the adapter's cursor calls and compares it with
SQL's. It then checks that each of these handles answers `MISUSE`:

- a closed cursor's handle, while the cache holds it;
- a handle after an invalidation (`endRead`);
- a handle from another thread, built with `THREADSAFE=2`;
- a forged handle with the right slot and the wrong generation.

## A combined step-and-rowid cursor call

Owns: `runtime/sqlite/nish-sqlite.c`, `std/sqlite.ts`, `bench/sqlite/**`,
`tests/link/std_sqlite_cursor_step_rowid/**`, `tests/run.js`,
`tests/runtime-budgets.js`, `docs/wp7-runtime.md`, `docs/sqlite-cursor.md`,
`docs/security/sqlite.md`, `docs/guide/**`, `docs/reference/**`,
`scalar.config.json`, `tests/self/goldens/checked/**`, `tests/link/*/expected.*`,
`tests/wordings/**`, `docs/reference/diagnostics/**`, `tests/nish-cmp.js`,
`docs/BENCHMARKS.md`.

Any walk that wants each row's id (an index scan feeding rowid seeks, a
pager, a dedupe pass) calls `next()` and then `rowid()`: two adapter calls a
row. One call saves a lookup and a `has_row` test a row. The API is general,
works on table and index cursors in both directions, and has no setting to
tune.

**The C call.** Any i64 is a legal rowid, so no i64 can mean the end. The
call is `nishsqlite_cursor_step_rowid(h, dir, io)`:

- `dir` is 1 for next and -1 for previous.
- It answers an i32 move status, as `next`/`previous` do: 1 a row, 0 the
  end, the negated code on failure.
- It writes the new row's rowid into `io`'s first 8 bytes (little-endian),
  and only when it answers 1.

**The Nish side.** `Cursor.nextRowid()` and `Cursor.previousRowid()` each
answer a `Result<i64, i32>`:

- `Ok(rowid)` for a row;
- `Err(SQLITE_DONE)` (101) at the end;
- `Err(code)` on failure;
- `Err(SQLITE_MISUSE)` when the handle names no cursor.

They read the rowid out of a buffer the cursor keeps (as `rowIo` is kept),
so a call allocates nothing. Each has a doc comment with a `@returns` that
names all four answers.

**The benches.** `bench/sqlite`'s `feed-cursor-walk` uses the new call for
its index walk. The C cursor twin keeps its `Next` then `IntegerKey`, which
is already one call into SQLite each. The `docs/BENCHMARKS.md` row names the
commit that produced it.

**Regenerated files.** A `std/` edit moves line pins (`CLAUDE.md`,
"`std/` line moves"), so regenerate them, the checked goldens and
`docs/reference` from the compiler. The API is user-visible, so the guide's
SQLite cursor page gains it too.

## Acceptance criteria

1. `bench/sqlite` runs `feed-cursor-walk` against a C twin that calls
   `sqlite3Btree*` directly and prints feed's line. Both THREADSAFE groups
   report ns per call, and under cachegrind instructions per call, for the
   build and the twin. `docs/BENCHMARKS.md` records the base, the result
   after `cursor-hot-path` and the result after `cursor-step-rowid`, each
   naming its commit.
2. A cursor call on a handle that names no live cursor answers
   `SQLITE_MISUSE` (0 from `rowid`). This covers a handle that is 0,
   negative, out of range or of a wrong generation; a closed cursor's handle
   while the lookup cache holds it; a cursor's handle after its read ended;
   and a handle from another thread.
3. An index cursor's `rowid()` equals SQL's rowid in each of these cases:
   rowids stored in 1, 2, 3, 4, 6 and 8 bytes (both signs), 0 and 1, an index
   whose record header is 128 bytes or more, and an index record that
   overflows its page.
4. A cursor call on the last-used handle makes one compare before the
   adapter's work, shown in the unit's `-O2` assembly in the PR. No cursor
   entry point calls `sqlite3_mutex_enter` or `sqlite3_mutex_leave` at
   `THREADSAFE=0`. `THREADSAFE=2` builds keep their mutex calls and do not
   regress.
5. `feed-cursor-walk` runs in fewer instructions under cachegrind than on
   the base commit, and its gap to the C cursor twin shrinks. Before, after
   and spread are stated in each PR.
6. No regression on any of the following, each figure stated in the PR:
   - `node bench/run.mjs --instructions --check`;
   - `bench/json-writer`, `bench/jwt-verify`, `bench/http-server-ring`,
     `bench/ring-inplace` and `bench/runtime-copies`;
   - `bench/sqlite`'s other workloads, in both THREADSAFE groups.
7. `node tests/run.js sqlite`, the corrupt-record ASan check, `c-symbols`,
   `budget` and `wasi` all pass. Any `.text` growth is recorded in
   `tests/runtime-budgets.js` and `docs/wp7-runtime.md`.
8. The diff modifies neither `runtime/sqlite/sqlite3.c` nor `sqlite3.h`. No
   adapter line writes a field of an SQLite struct. No adapter state outlives
   the transaction whose cursors it names.
9. `Cursor.nextRowid()` and `previousRowid()` walk an index and a table in
   both directions. They answer each row's rowid (including `INT64_MIN`,
   `INT64_MAX`, 0 and -1), `Err(101)` at either end, and `Err(21)` on a
   closed cursor. This is a `tests/link` case with expected stdout.
10. The new methods have doc comments, a guide entry and a `docs/reference`
    page. `feed-cursor-walk` makes one adapter call per walked index row
    instead of two.
11. Not checked by this run: the c54g feed route on the owner's machine
    (59.8K instructions a request today).
