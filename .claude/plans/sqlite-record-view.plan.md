---
name: Read a SQLite row's record in place, through a view no program can keep
overview: Cursor.record copies a row's whole record into a Nish u8[] on every call; a reader that only decodes a few fields pays for the copy, the adapter call around it and its own decode. Add Cursor.withRecord(fn), which lends the record where SQLite holds it, as a readonly u8[], for the length of one call, with a checker rule that keeps the view from outliving it and a copy for overflow records. Measure on Nish's own benches first; the contest server is a second data point only.
priority: 0
labels: [ready]
stages:
  - id: measure
    title: Measure where Cursor.record's instructions go, on small, multi-KB and overflow rows
    goal: bench/sqlite has a walk that reads each feed row with Cursor.record and decodes it in Nish (the shape a record reader writes), over databases of small rows, rows of several KB and rows with overflow pages, beside its twin.c reads; a per-row breakdown of Cursor.record (adapter entry, lock, has-moved check, payload fetch, memcpy, Result) and baselines of every bench this plan may move are recorded in docs/sqlite-record-view.md, which says whether an in-place read is worth an API for ordinary programs
    verification: node bench/sqlite/run.mjs && node bench/run.mjs --instructions --check && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs
    todos:
      - id: m-shapes
        content: Add the record walk and the three row shapes (small, several KB, overflow) to bench/sqlite, twin.c reading the same rows through SQLite's C API — see Measure
        status: pending
      - id: m-profile
        content: Profile Cursor.record per row with cachegrind/callgrind on each shape and write the breakdown — see Measure
        status: pending
      - id: m-baselines
        content: Record baselines of bench/sqlite, json-writer, jwt-verify, http-server-ring, ring-inplace, runtime-copies and the instructions gate, at the base commit, in the design note — see Measure
        status: pending
  - id: with-record
    title: Cursor.withRecord lends the row's record in place for one call, and the checker keeps the view in it
    goal: Cursor.withRecord(fn) calls fn with the current row's record as a readonly u8[] whose data is SQLite's local payload (or the cursor's own copy for an overflow record), holds the adapter's cursor lock for the call, answers SQLITE_MISUSE for every other call on that connection made inside it, and empties the window when fn returns; a program that binds, stores, returns, captures or passes on the view beyond indexing it is refused with a new diagnostic; Cursor.record is unchanged and no slower
    after: [measure]
    verification: npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node tests/run.js sqlite && node tests/run.js std_sqlite && node tests/run.js storage_lend && node tests/run.js c-symbols && node tests/run.js budget && WASI_SYSROOT=/usr node tests/run.js wasi && node tests/run.js performance && node scripts/gen-reference.mjs --check && node scripts/gen-diagnostic-codes.mjs --check && node scripts/security-scope.mjs && node tests/self/goldens.js && NISH=build/nish bash docs/cookbook/regen.sh --check && node tests/nish-cmp.js && node tests/nish-cmp.js --no-sidecars && node bench/run.mjs --instructions --check && git diff --exit-code origin/main -- runtime/sqlite/sqlite3.c runtime/sqlite/sqlite3.h
    todos:
      - id: w-runtime
        content: In runtime/sqlite/nish-sqlite.c, lend a window over sqlite3BtreePayloadFetch's local payload (the cursor's own copy when it is shorter than sqlite3BtreePayloadSize), mark the connection as lending so every other entry point answers MISUSE, and empty and release on return; reads SQLite's structs and calls its functions only, writes none of them — see Cursor.withRecord
        status: pending
      - id: w-intrinsic
        content: Make the lend and give-back compiler-known as SharedRegion.lend's are (src/shm-window.ts, src/emit-shm-window.ts), known by package and path — see Cursor.withRecord
        status: pending
      - id: w-checker
        content: Extend NL2684's keeps-the-parameter-in-place rule to the arrow (or declared function) passed to a lending std method, with a new diagnostic code and its tests/link negatives (bind, store, return, capture, pass to a non-lent parameter, async) — see Cursor.withRecord
        status: pending
      - id: w-std
        content: Add Cursor.withRecord to std/sqlite.ts with its doc comment, and its wasm32 path (a copy where no in-place read exists, the same answer) — see Cursor.withRecord
        status: pending
      - id: w-tests
        content: Decode-equality tests against Cursor.record for every serial type (0 to 9, BLOB and TEXT of length 0, short, several KB and overflow), table and index cursors, MISUSE inside the call, a --threads build, and a has-moved row — see Cursor.withRecord
        status: pending
      - id: w-docs
        content: docs/LANGUAGE.md rule, guide page, cookbook entry with golden .ll, docs/sqlite-cursor.md, docs/security/sqlite.md, docs/reference, runtime budget row in docs/wp7-runtime.md, and the regenerated pins of std/sqlite.ts lines — see Cursor.withRecord
        status: pending
  - id: adopt
    title: Read with withRecord in bench/sqlite and a port of the contest feed, and record the figures
    goal: bench/sqlite's record walk has a withRecord twin, and a port of the contest submission's feed path (its Rec decoder and feed loop, switched to withRecord) runs as bench/sqlite-feed; docs/BENCHMARKS.md records, against the measure stage's baselines and twin.c, instructions per row on small, several-KB and overflow rows for record and withRecord, shows the copy path no slower, every listed bench and the instructions gate unchanged or better, and the contest-shaped feed's before/after as a second data point
    after: [with-record]
    verification: node bench/sqlite/run.mjs && node bench/sqlite-feed/run.mjs && node bench/run.mjs --instructions --check && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node tests/self/goldens.js
    todos:
      - id: a-bench
        content: Add the withRecord walk to bench/sqlite beside the record walk and twin.c — see Adopt
        status: pending
      - id: a-feed
        content: Port the submission's feed path (rec.ts and the feed loop) into bench/sqlite-feed in both forms, with a driver that checks both answer byte for byte the same — see Adopt
        status: pending
      - id: a-figures
        content: Measure every shape and every listed bench against the baselines, record them in docs/BENCHMARKS.md naming the main commit, and update docs/sqlite-record-view.md with the result — see Adopt
        status: pending
---

# Read a SQLite row's record in place

## Why, for ordinary programs

`Cursor.record(buf)` (`nishsqlite_cursor_record`) copies a row's whole record
into a Nish `u8[]` on every call. Any program that decodes records itself — a
reader that wants two fields of a wide row, a JSON API that writes a TEXT
column straight into its response, an index scan that reads only a key — pays
for a copy of bytes it never reads, and for growing a buffer to the largest
record it meets. SQLite's own C API readers (`sqlite3_column_*` over a
statement, or the B-tree read `sqlite3BtreePayloadFetch`) read the record
where the page cache holds it. The contest server is where the gap was seen
(record fetch about 2.4K instructions a feed against 0.8K for a C reader); it
is a second data point, never the target.

`withRecord` is opt-in: `record`, `readRow` and `RowRecord` are unchanged,
and a program that never calls it builds to the same IR.

## Rules every stage keeps

- **SQLite is not modified.** `runtime/sqlite/sqlite3.c` and `sqlite3.h` stay
  byte for byte. The adapter reads SQLite's structs and calls its functions;
  it writes none of SQLite's private structs or fields. Only public plugin
  APIs (such as `SQLITE_CONFIG_PCACHE2`) may change SQLite's behaviour.
- **Nothing crosses a transaction.** No row, record, query result or cursor
  position is kept from one transaction for use by another; cursor objects,
  prepared statements and plans may be reused. Results stay byte-identical.
- **No reference outlives the lend.** The view is reachable only inside the
  call (the checker) and is empty after it (the runtime). The connection
  cannot move the cursor, write, or end the transaction while it is lent.
- **No regression on shapes unlike the contest**: long strings, large and
  overflow records, wide scans, `--threads` (`SQLITE_THREADSAFE=2`) builds,
  the epoll fallback, narrow (non-WIDE) rings, Darwin and wasi builds where
  the code is shared. `node bench/run.mjs --instructions --check` fails past
  its tolerance on any row.

## Measure

Owns: `bench/sqlite/**`, `docs/sqlite-record-view.md`, `bench/README.md`

Add to `bench/sqlite` a walk that reads each feed row with `Cursor.record`
and decodes the fields it needs in Nish (the shape of a record reader; the
contest's `Rec` is one), over three databases: the existing small rows, rows
of several KB (on the page, no overflow), and rows with overflow pages.
`twin.c` reads the same rows with SQLite's C API. Profile `Cursor.record` per
row with callgrind and break the instructions down: the adapter entry and
handle lookup, the lock, `sqlite3BtreeCursorHasMoved`, the payload fetch,
the `memcpy`, the `Result`. Record, at the base commit, the figures of
`bench/sqlite`, `bench/json-writer`, `bench/jwt-verify`,
`bench/http-server-ring`, `bench/ring-inplace`, `bench/runtime-copies` and
the instructions gate, in a new design note `docs/sqlite-record-view.md`.
The note ends with the verdict: what an in-place read can save for each row
shape, and whether that justifies the `with-record` stage. A verdict of "not
worth it" stops the plan there.

## Cursor.withRecord

Owns: `src/**`, `runtime/sqlite/nish-sqlite.c`, `runtime/nish.d.ts`,
`std/sqlite.ts`, `tests/link/std_sqlite_with_record*/**`,
`tests/link/reject_*record*/**`, `tests/cases/**` (new cases only),
`tests/run.js`, `tests/runtime-budgets.js`, `tests/nish-cmp.js`,
`tests/self/goldens/**`, `tests/differential/**`, `tests/link/*/expected.*`
and `tests/wordings/**` (the regenerated `std/sqlite.ts` line pins only),
`docs/LANGUAGE.md`, `docs/guide/**`, `docs/IR_COOKBOOK.md`, `docs/cookbook/**`,
`docs/reference/**`, `scalar.config.json`, `docs/sqlite-cursor.md`,
`docs/security/sqlite.md`, `docs/wp7-runtime.md`, `docs/sqlite-record-view.md`

The API: `withRecord<R>(fn: (record: readonly u8[]) => R): Result<R, i32>`
on `Cursor`. With a row, it lends the row's record in SQLite's record format
(the bytes `record` copies) and answers `Ok(fn(view))`; `SQLITE_MISUSE` with
no row or a closed cursor, `SQLITE_ABORT` when the row moved,
`SQLITE_CORRUPT` for a record longer than SQLite allows, as `record` does.

The runtime: a window like `SharedRegion.lend`'s, a reused `nish_array`
header per cursor re-pointed at `sqlite3BtreePayloadFetch`'s bytes when the
local payload holds the whole record, or at the cursor's own copy (the
buffer the column reads already grow) when it does not. The adapter takes
its cursor lock for the call, marks the connection as lending, and every
adapter entry point on that connection answers `SQLITE_MISUSE` until the
window is given back, which empties it. A nested `withRecord` is MISUSE too.
The intrinsic is compiler-known by package and path, as `src/shm-window.ts`
knows `nish/sync/shm`'s.

The checker: the function passed to a lending method keeps its parameter in
place, by NL2684's rule (index it, read `.length`, `for of`, read-only
methods, copy out with `copyBytes` or `String.fromBytes`, lend it on to a
parameter that keeps it in place), and anything else — binding it under
another name, storing it, returning it, capturing it in a closure that
outlives the call, passing it to a parameter that does not keep it in place,
an `async` function — is a new diagnostic. Copying bytes out is the way to
keep them. The rule is the general mechanism, so a later lending API
(`SpscRing.peek`'s window) can use it.

Wasm32 has no in-place payload: `withRecord` copies there and gives the same
answer. Every `std/sqlite.ts` line pin the edit moves is regenerated.

## Adopt

Owns: `bench/sqlite/**`, `bench/sqlite-feed/**`, `bench/instructions.json`,
`bench/README.md`, `docs/BENCHMARKS.md`, `docs/sqlite-record-view.md`

Give `bench/sqlite`'s record walk a `withRecord` twin. Port the contest
submission's feed path (`submissions/nish-std-amritk/src/rec.ts` and the feed
loop of `src/server.ts`, branch `claude/nish-054` of
`amritk/twelve-dollar-server-challenge`, the owner's own code) into
`bench/sqlite-feed`, in both forms, with a driver that checks the two answer
byte for byte alike. Measure every shape and every listed bench against the
measure stage's baselines, record them in `docs/BENCHMARKS.md` naming the
`main` commit whose bench code produced them, and finish the design note.
The fork itself switches after the release that ships `withRecord`; that is
a follow-up, not this plan.
