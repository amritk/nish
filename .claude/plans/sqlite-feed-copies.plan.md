---
id: sqlite-feed-copies
title: Cut the sqlite feed's remaining copies (#3217)
goal: >-
  Give bench/sqlite-feed/run.mjs a --base mode and record ns per feed of main
  against 93e32903; make the after path's fixed JSON keys inline stores; and
  measure whether the Nish-side record copy in nish-sqlite.c can cut
  copyPayload. Each item ends kept with its measured gain, or "no change" with
  the measurement, in docs/BENCHMARKS.md. No behaviour change, no patch to and
  no cache in front of SQLite.
stages:
  - id: s1-feed-base
    title: "perf(runtime): time the sqlite feed against a base checkout"
    goal: >-
      bench/sqlite-feed/run.mjs takes --base and times another checkout's
      build in the same interleaved rounds, with byte-identical output checked
      and an A-vs-A band; docs/BENCHMARKS.md records main against 93e32903 in
      ns per feed.
    verification: "npm run build && node bench/sqlite-feed/run.mjs --validate && node bench/sqlite-feed/run.mjs --rounds 2 --base build/nish"
    todos:
      - id: s1-base-flag
        content: "Add --base <nish> to bench/sqlite-feed/run.mjs, after bench/json-fields/run.mjs (resolveSeed, a base build, the band as the base against its own byte-identical copy). The base side builds the base checkout's own bench/sqlite-feed sources with that checkout's compiler and runtime (a compiler links the runtime of its own checkout), so a change to the bench's .ts, to std/ or src/, or to runtime/ is each rerunnable from main with --base alone. Fail when the base's output differs from the build's by a byte on any database and form."
        status: pending
      - id: s1-report
        content: "Report per database (feed.db, overflow.db) and per form (before, after): ns per feed, min, median and IQR over the rounds, build against base and the A-vs-A band, rounds at least 5 pairs by default under --base. Print the CPU model and both checkouts' commits in the report header."
        status: pending
      - id: s1-record
        content: "Build 93e32903 in a separate worktree, run --base against it from main on x86-64-v3, and record the table in docs/BENCHMARKS.md under the sqlite-feed copies section: CPU model, both commits (main's as a commit main reaches), pairs, median, spread, band, and the verdict on the earlier 'after ~1.5% slower by min' reading. The PR carries Fixes #3215 and Part of #3217."
        status: pending
  - id: s2-key-stores
    title: "perf(runtime): write the sqlite feed's fixed keys as inline stores"
    goal: >-
      The after path's fixed keys in writePost are written without
      out-of-line Out.bytes calls or libc memmove, the feed's bytes unchanged,
      kept with its measured gain or ended as "no change" with the measurement.
    verification: "npm run build && node bench/sqlite-feed/run.mjs --validate && node bench/sqlite-feed/run.mjs --base <main's build/nish> && node tests/nish-cmp.js"
    todos:
      - id: s2-keys
        content: "Make the fixed keys of the after form (bench/sqlite-feed/main.ts writePost's lent arrow, the out.bytes(this.frag[..]) and feedOpen sites, via bench/sqlite-feed/out.ts) inline stores: 0 calls to Out.bytes/copyBytes/memmove for them in callgrind --separate-callers=1 on a -g x86-64-v3 build, against 80 calls and 1,080 Ir a feed today. Output byte-identical on both databases."
        status: pending
      - id: s2-measure
        content: "Measure with run.mjs --base against main's build (5+ interleaved pairs, median and spread, A-vs-A band, x86-64-v3, CPU model and both commits) plus callgrind Ir per feed; record kept or 'no change' in docs/BENCHMARKS.md. Regenerate tests/self/goldens/checked/bench/sqlite-feed/ and add tests/nish-cmp.js DECLARED entries for the moved IR."
        status: pending
  - id: s3-copy-payload
    title: "perf(runtime): measure the Nish-side record copy under copyPayload"
    goal: >-
      Measure whether copyPayload (31,813 Ir a feed on overflow.db after) can
      be cut by changing only the Nish-side copy in nish-sqlite.c (record_of
      and its callers); keep it with its measured gain, or end as "no change"
      with the measurement, in docs/BENCHMARKS.md.
    verification: "npm run build && node bench/sqlite-feed/run.mjs --validate && node tests/run.js sqlite-link && node tests/run.js std_sqlite_cursor && node tests/run.js budget && node tests/run.js c-symbols"
    todos:
      - id: s3-measure
        content: "Callgrind the overflow.db after feed and attribute copyPayload by caller (record_of's sqlite3BtreePayload whole-record copy); try a Nish-side copy that reads less (only the fields the row reads, or fetching in place where SQLite's public/btree API already allows) without changing runtime/sqlite/sqlite3.c, its compile options, or adding any cache of rows, records or results."
        status: pending
      - id: s3-verdict
        content: "If kept: same bytes, same error codes (SQLITE_CORRUPT/NOMEM/ABORT paths), a tests/link or tests/run.js case that fails when the change is reverted, the sqlite .text budget and docs/wp7-runtime.md row moved with the measurement, docs/security/sqlite.md rows updated, and run.mjs --base against main (5+ pairs, band, CPU, commits). If not: 'no change' with the measurement. Either way one docs/BENCHMARKS.md entry."
        status: pending
---

# Cut the sqlite feed's remaining copies

## Context

Issue #3217 (label `follow-up`), opened at the close-out of #3191
(json-string-copy, PR #3195 merged as `cc6483b3`). Its three items and its
rules are the requirements; #3215 was decided "Measure it in the next step",
which is item 1.

Rules from the issue, binding on every stage: no behaviour change
(byte-identical outputs, same error codes, same durability), no API break
without a migration note, every claim backed by an interleaved before/after
benchmark (5+ pairs, median and spread, plus an A-vs-A run for the noise
band) on x86-64-v3, naming the CPU model and both commits, rerunnable from
main with `--base`. **Do not patch SQLite**: `runtime/sqlite/sqlite3.c` and
its compile options stay as they are. **Do not cache SQLite**: no cache of
rows, records, statement results or rendered responses in front of or beside
it; every feed still reads SQLite as it does today.

Where things are:

- `Out` is `bench/sqlite-feed/out.ts`; `Out.bytes` (line 62) calls
  `copyBytes` from `nish/bytes`. `main.ts` calls it at 442–450 and 510–516
  (`out.bytes(this.frag[0..4], 0, n)`) and 474, 541, 562 (`feedOpen`,
  `frag[4]`). docs/BENCHMARKS.md "What the sqlite-feed copies" has the
  80 calls / 1,080 Ir figure.
- `copyPayload` is SQLite's (sqlite3.c:77832, under `accessPayload`). The
  Nish side reaches it through `record_of` in
  `runtime/sqlite/nish-sqlite.c` (~1526), which copies the whole record into
  `cur->buf` with `sqlite3BtreePayload` when it is not on its page.
- `bench/json-fields/run.mjs` is the `--base` pattern to follow.

## Approach

s1 lands first: s2 and s3 both need `--base` for their claims. s2 and s3 then
run in parallel; their Owns are disjoint. s2 and s3 may each end "no change"
— that is a valid, recorded result, not a failure.

## Stages

### s1-feed-base

**Owns:** `bench/sqlite-feed/run.mjs`

**Generated (regenerated, never hand-edited):** none

**Not owned:** `bench/json-fields/**`, `tests/self/seed.js`,
`bench/compiler.mjs` (import from them, do not change them)

Fixes #3215; Part of #3217.

### s2-key-stores

Depends on s1-feed-base (merge and start).

**Owns:** `bench/sqlite-feed/main.ts`, `bench/sqlite-feed/out.ts`,
`bench/sqlite-feed/rec.ts`, `bench/sqlite-feed/run.mjs`

**Generated (regenerated, never hand-edited):**
`tests/self/goldens/checked/bench/sqlite-feed/**`

**Not owned:** `std/**`, `src/**` (a key form that needs a compiler or
std change is a `Blocked:` line, not a widening)

### s3-copy-payload

Depends on s1-feed-base (merge and start). Runs alongside s2.

**Owns:** `runtime/sqlite/nish-sqlite.c`, `tests/runtime-budgets.js`,
`docs/wp7-runtime.md`, `docs/security/sqlite.md`, `docs/sqlite-cursor.md`,
`docs/sqlite-record-view.md`, `tests/link/std_sqlite_cursor_*/**`

**Generated (regenerated, never hand-edited):** none expected
(`docs/IR_COOKBOOK.md` with `docs/cookbook/regen.sh` only if a check says so)

**Not owned:** `runtime/sqlite/sqlite3.c`, `scripts/build.sh` (SQLite's
compile options), `src/c-symbols.ts`, `bench/sqlite-feed/**`

**Shared (append-only):** `docs/BENCHMARKS.md`, `tests/run.js`,
`tests/nish-cmp.js`

## Acceptance criteria

1. On main, `node bench/sqlite-feed/run.mjs --base <another checkout's build/nish>` builds both sides, times them in interleaved rounds (at least 5 pairs by default), and prints ns per feed min, median and spread per database and form, an A-vs-A band, the CPU model and both commits.
2. The same `--base` run fails (non-zero exit, names the database and form) when the base's feed output differs from the build's by a byte.
3. docs/BENCHMARKS.md on main records ns per feed of main against 93e32903 on x86-64-v3 with the CPU model, both commits (each reachable from main), pairs, median, spread and band, and states whether the earlier "after ~1.5% slower by min" reading holds.
4. docs/BENCHMARKS.md on main has exactly one verdict for each of #3217's items 2 and 3: kept with its measured gain (median outside the A-vs-A band, rerunnable with `--base`), or "no change" with the measurement.
5. If item 2 is kept: callgrind on a `-g` x86-64-v3 build of the merged `after` form shows no `Out.bytes`/`copyBytes`/`memmove` call for the fixed keys (against 80 calls and 1,080 Ir a feed before).
6. `node bench/sqlite-feed/run.mjs --validate` passes on main: both forms' answers on feed.db and overflow.db are unchanged, byte for byte, from 93e32903's.
7. `git diff 93e32903 origin/main -- runtime/sqlite/sqlite3.c` is empty and SQLite's compile options in `scripts/build.sh` are unchanged; no new structure in runtime/ or bench/sqlite-feed/ holds rows, records or results across feeds.
8. `node tests/run.js sqlite-link`, `node tests/run.js std_sqlite_cursor` and `node tests/run.js budget` pass on main as merged.
