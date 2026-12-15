---
name: Cut the per-call cost of the SQLite cursor API on a read-heavy hot path
overview: Measure, then cut, what nish/sqlite's cursor calls (seekRowid, previousRowid, record, countRange) cost per call on the 300K-connection feed workload — five candidate changes in runtime/sqlite/nish-sqlite.c, each kept only when an interleaved x86-64-v3 before/after run beats its A-vs-A noise band — with byte-identical results and no API break.
stages:
  - id: s1-cursor-hot-path
    title: Measure and cut the cursor hot path
    goal: A new random-seek workload and feed-cursor-walk report ns per call before and after on x86-64-v3; every one of the five candidates is either kept with its measured gain or dropped with the measurement that dropped it; every cursor result is byte-identical
    verification: npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node tests/run.js sqlite && node tests/run.js c-symbols && node tests/run.js budget && node scripts/security-scope.mjs && node bench/sqlite/run.mjs --validate
    todos:
      - id: s1-bench
        content: Add the walk-seek-random workload to bench/sqlite/main.ts (20 random seekRowid into a 50,000-row, two-level table per call, checksum of rowids and a column) and to run.mjs, plus its twin-cursor.c side; take the baseline — see Benchmark
        status: pending
      - id: s1-lookup
        content: Item 1 — confirm with the asm that THREADSAFE=0 (and a NOMUTEX open) leaves no mutex call in the cursor entry points; make cursor_lookup's miss path (four cursors alternate on the feed walk) a direct index with the generation check inlined — see Candidates
        status: pending
      - id: s1-leaf-seek
        content: Item 2 — in unlocked_cursor_seek_rowid, when the cursor is valid on a table leaf and the key lies within that leaf's first and last rowid, binary-search that leaf only, with SQLite's own static helpers, skipping moveToRoot — see Candidates
        status: pending
      - id: s1-pinned
        content: Item 3 — find what the hot pointer walk at 0x18/0x28(%r15) in seek_rowid is (perf annotate or cachegrind); keep interior pages across seeks only if it can be done from the adapter without editing sqlite3.c — see Candidates
        status: pending
      - id: s1-record
        content: Item 4 — check cursor_record allocates nothing per call and copies once; the zero-copy form is the existing withRecord, so record keeps its copy contract unless a measured change needs no API break — see Candidates
        status: pending
      - id: s1-count
        content: Item 5 — measure count_range on a narrow likes span; try reading the entry's first integer in place instead of sqlite3VdbeRecordCompare per entry, as the rowid read does — see Candidates
        status: pending
      - id: s1-tests
        content: Add tests/runtime/sqlite-seek-test.c (one unit with the adapter) that checks every seek answer against a cold SQLite seek, with its tests/run.js check, and a mutant run that shows it fails when the leaf-range check is off by one — see Tests
        status: pending
      - id: s1-docs
        content: Record the outcome per item in docs/sqlite-cursor.md ("The hot path"), docs/BENCHMARKS.md (commit-named table), docs/security/sqlite.md, the sqlite .text budget row (tests/runtime-budgets.js, docs/wp7-runtime.md) — see Docs
        status: pending
---

# Cut the per-call cost of the SQLite cursor API

## Context

A Nish 0.66.0 HTTP + SQLite server (one io_uring event loop, one vCPU) serves
~29,000 requests/s at 300,000 connections. A whole-machine `perf -a` profile
(20 s mid-hold, machine 80% busy; kernel ~75%, the app's user code ~21%) puts
these at % of the whole machine:

| symbol | share |
| --- | --- |
| `nishsqlite_cursor_seek_rowid` (TableMoveto inlined) | 4.51% |
| `sqlite3BtreeIndexMoveto` (from `cursor_count_range`) | 1.39% |
| `getAndInitPage` | 0.59% |
| `nishsqlite_cursor_record` | 0.41% |
| `sqlite3PcacheRelease` | 0.31% |
| `getCellInfo` | 0.25% |
| `cursor_previous_rowid` | 0.22% |
| `cursor_lookup` | 0.14% |
| `cursor_open` | 0.10% |
| `cursors_invalidate` | 0.07% |

Per request: 20 `seekRowid` on a 50,000-row, two-level table; 19
`previousRowid` + `record` on the posts table's tail; one `countRange` over a
likes index; cursors reopened once per read transaction (~6 feeds per
transaction).

What the code already does (read at `ae8f4320`):

- `runtime/sqlite/nish-sqlite.c` `#include`s `sqlite3.c`, so the adapter can
  call SQLite's `static` B-tree helpers. **`sqlite3.c` and `sqlite3.h` are
  never edited** (`runtime/sqlite/README.md`): every change here is in the
  adapter.
- Item 1 is largely there: `docs/sqlite-cursor.md` → "The hot path" shows
  `THREADSAFE=0` (the default build) compiles `NISH_SQLITE_LOCKED` to nothing,
  and `cursor_of` answers a repeat handle with one compare and one load. The
  feed walk alternates four cursors, so every switch misses the one-entry cache
  and calls the `noinline` `cursor_lookup` → `slot_of` — that is the 0.14%.
- `unlocked_cursor_seek_rowid` fast-paths only "rowid one below the current
  row" (a `sqlite3BtreePrevious`); everything else is
  `sqlite3BtreeTableMoveto`, whose own fast paths are "same key" and "next key".
- `unlocked_cursor_record` copies with one `memcpy` when the record is on its
  page and allocates nothing; the zero-copy form already exists as
  `Cursor.withRecord` (`nishsqlite_cursor_lend`).
- `unlocked_cursor_count_range` seeks once, then calls
  `sqlite3VdbeRecordCompare` per entry against a one-field unpacked key.

## Approach

- **Measure first, keep only what measures.** Each candidate is timed alone
  against the base with `node bench/sqlite/run.mjs --base <rev> --variant
  x86-64-v3` style interleaving: at least 5 interleaved pairs, median and
  spread, and an A-vs-A run (the build against a byte-identical copy) for the
  band. A candidate whose gain is inside the band is reverted and recorded as
  dropped, with its numbers.
- **No behaviour change.** Same rows, same `Result` codes, same moves, same
  durability; the public API of `std/sqlite.ts` and `runtime/nish.d.ts` does
  not change. If a candidate needs an API change it is not made here; it is
  recorded as a follow-up with its measurement.
- **One PR.** The five candidates share `nish-sqlite.c`, the bench and the
  docs, so they are one stage, done in the order the request gives.
- **Machine.** This container's Xeon supports x86-64-v3 (avx2, bmi2). The
  numbers are from it, at the build's `--cpu x86-64-v3`; the PR body names
  the commit, the CPU and the command.

## Measure and cut the cursor hot path

**Owns:** `runtime/sqlite/nish-sqlite.c`, `bench/sqlite/main.ts`,
`bench/sqlite/run.mjs`, `bench/sqlite/twin-cursor.c`, `bench/sqlite/profile.mjs`,
`tests/runtime/sqlite-seek-test.c` (new), `tests/runtime/sqlite-rowid-test.c`,
`tests/run.js`, `tests/runtime-budgets.js`, `tests/nish-cmp.js`,
`tests/link/std_sqlite*/**`, `tests/link/sqlite_*/**`, `docs/sqlite-cursor.md`,
`docs/BENCHMARKS.md`, `docs/wp7-runtime.md`, `docs/security/sqlite.md`,
`docs/sqlite-record-view.md`,
`docs/security/README.md`, `bench/instructions.json`

**Generated (regenerated, never hand-edited):** `tests/self/goldens/checked/**`
(`bench/sqlite/main.ts` is a pinned bench program)

**Not owned:** `std/sqlite.ts`, `runtime/nish.d.ts`,
`runtime/sqlite/sqlite3.c`, `runtime/sqlite/sqlite3.h`. Needing one is a
`Blocked:` PR, not an edit.

### Benchmark

Add `walk-seek-random` to `bench/sqlite/main.ts`: one read transaction and one
cursor on a 50,000-row table (two B-tree levels — check the depth with
`sqlite3_analyzer`-style page counts or `dbstat`, and say which table and
schema in the comment), opened before the timed loop; a call seeks 20 ids
from a fixed-seed generator, half present and spread over the whole table,
and folds each found row's rowid and one column into the checksum. Add it to
`run.mjs`'s workload list and to `twin-cursor.c`, so `--validate` checks that
both sides print the same line. Report ns per seek (ns per call / 20).

Baseline, before any change: `walk-seek-random` and `feed-cursor-walk` (and
`feed-cursor-count`, `notes` for items 4–5) at `--cpu x86-64-v3`, interleaved
build vs. its copy (the band), then each candidate vs. the base.

### Candidates

1. **Mutex and handle lookup.** Show with `clang -S` (as the doc does) that
   no mutex call is left in `nishsqlite_cursor_seek_rowid`,
   `_previous_rowid`, `_record` and `_count_range` under `THREADSAFE=0`, and
   that `THREADSAFE=2` with a NOMUTEX open skips both calls at run time.
   Then make the miss path a direct index: inline the slot check
   (`at[h & 0xffff]`, the length test, the generation compare) into
   `cursor_of` and fill the cached pair, so a switch between cursors is no
   call. Keep it only if `feed-cursor-walk` moves past its band.
2. **Seek inside the current leaf.** In `unlocked_cursor_seek_rowid`, before
   `sqlite3BtreeTableMoveto`: if the cursor is `CURSOR_VALID` on an intKey
   leaf, and the key lies between the leaf's first and last cell's rowid
   (read with SQLite's own `getCellInfo`/`btreeParseCell` helpers on cell 0
   and cell `nCell-1`), binary-search that page's cells only, set `ix`, the
   cell info and `curFlags` exactly as `sqlite3BtreeTableMoveto` leaves them
   on a hit and on a miss (`*pRes` sign, `BTCF_ValidNKey`, `BTCF_AtLast`),
   and skip `moveToRoot`. A key outside `[first, last]` takes the full path.
   The PR states, with the B-tree invariant, why a key strictly inside the
   leaf's range cannot belong to another page. Measure on
   `walk-seek-random` (mostly misses the current leaf on a 50,000-row table:
   the PR reports the hit rate) and on `feed-cursor-walk` (sequential author
   and post ids, where hits are likely).
3. **Pages released and re-acquired.** Identify the hot walk at
   `0x18(%r15)`/`0x28(%r15)`: under `perf annotate` if `perf` can be
   installed, else `valgrind --tool=cachegrind` with `--cache-sim=yes` on
   `walk-seek-random`. If it is `moveToRoot` releasing the leaf, item 2 is
   the adapter-side form of the fix. Keeping interior pages pinned beyond
   that needs `sqlite3.c` changed, which this plan does not do: record the
   finding and the projected saving as a follow-up instead.
4. **`cursor_record`.** Confirm by reading and by a 1,000,000-call peak-RSS
   check that it allocates nothing per call and copies once. Returning
   offsets into the page would change `record`'s contract; `withRecord`
   already is that form. Measure `notes` against `notesview` and record the
   difference; change nothing unless a measured gain needs no API change.
5. **`count_range`.** For a narrow span on `likes_post_id_idx`, read each
   entry's first field as an integer in place (one-byte header length,
   serial type 1–6, as the rowid read does) and compare integers, falling
   back to `sqlite3VdbeRecordCompare` for anything else. Measure on
   `feed-cursor-count`. Also time a `sqlite3BtreeCount`-style walk for
   reference; report it, but the answer must stay the per-key counts.

### Tests

- `tests/runtime/sqlite-seek-test.c`, one unit with the adapter, as
  `sqlite-rowid-test.c` is: build tables of 1, 2 and 3 levels (with gaps,
  with deleted rows, with the smallest and largest rowids, `INT64_MIN` and
  `INT64_MAX` keys), and for a seeded random order of every present rowid,
  every gap, below the first and above the last, check that
  `nishsqlite_cursor_seek_rowid`'s answer, and the cursor's rowid, record
  bytes and following `next`/`previous`/`nextRowid`/`previousRowid` match a
  fresh cursor's cold `sqlite3BtreeTableMoveto`. Register it in
  `tests/run.js` next to the rowid test.
- Run the check once with item 2's range test widened by one cell (and with
  the miss's `*pRes` sign flipped) and record in the PR body that it fails.
- Every existing `tests/link/std_sqlite*` and `sqlite_*` case passes unchanged
  (`node tests/run.js sqlite`), including the `--threads` ones.

### Docs

- `docs/sqlite-cursor.md` → "The hot path": the new lookup and the leaf seek,
  with their conditions and the asm, and the dropped candidates with numbers.
- `docs/BENCHMARKS.md`: the before/after table, naming a commit `main` can
  reach (the squash commit is written after merge, so name the base commit
  for "before" and state "after" as this PR's change), the CPU, the command.
- `docs/security/sqlite.md`: the seek fast path reads cell pointers of a page
  SQLite already loaded and checked; state what guards a corrupt page (SQLite's
  `btreeInitPage` checks on the page, `nCell > 0`) and cite the test.
- `RUNTIME_SQLITE_TEXT_BUDGET` and its `docs/wp7-runtime.md` row only if
  `.text` grows past it, with the measurement.

## Out of scope

- Editing `sqlite3.c` (vendored byte for byte).
- Any change to `std/sqlite.ts`'s API, the VDBE path, or durability settings.
- The kernel's 75% share (io_uring, networking).
