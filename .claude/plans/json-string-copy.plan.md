---
name: Cut what writing JSON strings and copying buffers costs on the feed workload
overview: Measure, then cut, the per-string cost of nish_json_put_string (put_short, put_avx2 and their dispatch) for the feed's field mix, account for every libc memcpy/memmove the feed path makes, and confirm fixed keys compile to inline stores. Each change is kept only when an interleaved x86-64-v3 before/after run beats its A-vs-A noise band, with byte-identical output and no API break.
stages:
  - id: s1-json-put
    title: Measure and cut the JSON string writer and the feed's copies
    goal: A new field-mix bench reports ns and instructions per object before and after on x86-64-v3 with byte-identical output. Every candidate in items 1-3 is either kept with its measured gain or dropped with the measurement that dropped it. The libc memcpy/memmove calls on the feed path are attributed to their callers in a committed record.
    verification: npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node tests/run.js runtime_test && node tests/run.js simd && node tests/run.js json_string_seam && node tests/run.js std_json_writer && node tests/run.js c-symbols && node tests/run.js budget && node scripts/security-scope.mjs && node bench/json-fields/run.mjs --validate && node examples/break-web/build.mjs --check
    todos:
      - id: s1-bench
        content: Add bench/json-fields/ (main.ts + run.mjs). It writes the feed's field mix through jsonPutString and copyBytes with interleaved build/copy rounds and --base, reports ns/object min, median and IQR, and checks that output is byte-identical to the base. Register its instructions row (bench/run.mjs, bench/instructions.json). Take the baseline. See Benchmark.
        status: pending
      - id: s1-routing
        content: Item 1, routing. Count which walk each field length takes (tiny <4, short 4..32, the indirect nish_json_long call above 32) and cost each per call with callgrind on a -g build. Record the table. See Candidates.
        status: pending
      - id: s1-scan
        content: Item 1, the scan. Try (a) widening the loop-free short path to 64 bytes (two overlapping 32-byte or four 16-byte blocks plus one stop mask), (b) a direct call instead of the indirect nish_json_long call where the build's --cpu already has AVX2, and (c) a 16/32-byte chunk scan with a masked tail and no scalar loop for the long path, against the current walks. Keep each only when it beats the A-vs-A band. See Candidates.
        status: pending
      - id: s1-memcpy
        content: Item 2. On -g builds of bench/sqlite-feed (before and after forms), attribute libc memcpy/memmove self-cost to its direct callers (callgrind --separate-callers or the caller tree, self Ir only). Measure the double copy (Cursor.record → Rec → output) against the in-place withRecord form on this field mix. Record the result. No change to runtime/sqlite/nish-sqlite.c; a candidate there becomes a follow-up with its numbers. See Candidates.
        status: pending
      - id: s1-keys
        content: Item 3. Confirm from the -g disassembly of the new bench and bench/sqlite-feed that every fixed key copy (`,"created_at":"` and the like) compiles to inline stores with no memcpy/memmove call. If any site calls libc, find why and fix it within Owns, or record it as a follow-up. See Candidates.
        status: pending
      - id: s1-tests
        content: Keep tests/runtime-test.c's every-length check (0..64, 128, 1K) passing. Extend it to every length 0..96 and every escape position for any new walk, and add a mutant run that shows the check fails when the new walk's tail mask is off by one. See Tests.
        status: pending
      - id: s1-docs
        content: Record the outcome per item in docs/BENCHMARKS.md (a commit-named table under json-feed-writer), docs/security/bytes.md (the walk rows, and its README row if counts move), and the runtime-bytes .text budget (tests/runtime-budgets.js, docs/wp7-runtime.md) if it grows. See Docs.
        status: pending
---

# Cut what writing JSON strings and copying buffers costs

## Context

A Nish 0.66.0 HTTP + SQLite server (one io_uring event loop, one vCPU) serves
about 29,000 requests/s at 300,000 connections. A whole-machine `perf -a` profile
(20 s mid-hold, machine 80% busy; kernel about 75%, the app's user code about 21%) gives
these shares of the whole machine:

| symbol | share |
| --- | --- |
| `nish_json_put_short` | 0.50% |
| `nish_json_put_avx2` | 0.50% |
| libc `memmove`/`memcpy` (the 0x1988xx cluster) | ~1.2% |

Each feed response is about 3.6-5 KB: 20 objects, each with a body (40-250 B), a
timestamp (24 B), a username (~15-20 B) and two integers.

### What the lead measured before planning (at main, this container, x86-64-v3)

- **Routing.** `nish_json_put_string` (`runtime/runtime-bytes.c`) splits by
  length:
  - n < 4: `put_tiny`.
  - 4..32: `put_short`, an overlapping copy plus one stop mask, with no loop.
  - n > 32: an indirect call through `nish_json_long`, which points to
    `put_avx2` at run level 2 and to the SSE2 `put_base` otherwise. The AVX2
    walk takes 32-byte blocks and ends with an overlapping tail block, so there
    is no scalar loop.

  For the feed mix, the username and timestamp go to `put_short` and the body
  goes to `put_avx2`. The 15-60 B strings already run without a scalar loop.
  What they cost is per call.
- **Per call** (callgrind, `bench/sqlite-feed` `before` form, 2,000 feeds):

  | walk | calls | Ir | Ir per call |
  | --- | ---: | ---: | ---: |
  | `put_short` | 84,000 | 4.78M | ~57 |
  | `put_avx2` | 36,000 | 4.58M | ~127 |

  The app's `Out.string` around them costs ~111 Ir per string inclusive. Of
  that, 3.24M is its own and 1.44M is the `jsonPutString` wrapper's.
- **Fixed keys.** In `bench/json-feed.ts`'s `-g` build, `writeFeed` makes no
  memcpy/memmove call. LTO turns its constant-length `copyBytes` into inline
  stores and calls `put_short`/`put_tiny` directly. In `bench/sqlite-feed`,
  `Out.bytes` makes no libc call either.
- **libc memcpy** is ~1% of the feed path's Ir (1.63M of 168.5M). Its callers
  are SQLite's own `sqlite3BtreeTableMoveto` and `nishsqlite_cursor_count_range`,
  `nishsqlite_cursor_record` (the page → `Rec` copy, 80,000 calls), and
  `cursor_first`. The exact self-only split is s1-memcpy's job.
- **The double copy** already has its single-copy form, `Cursor.withRecord`.
  On this repo's port of the contest feed it measures **6% slower** (after/before
  1.060, A-vs-A band ±0.9%). `docs/sqlite-record-view.md` records why: a fixed
  55.7 Ir closure cost against a copy of 27.6 Ir + 0.098 Ir/byte, which breaks
  even near 287 B. The feed's rows are smaller than that.

So items 2 and 3 may end as "measured, no change". Item 1's room is the
per-call overhead, not a scalar loop.

## Approach

- **Measure first, keep only what measures.** Time each candidate alone
  against the base. Use at least 5 interleaved pairs, report median and spread,
  and add an A-vs-A run (the build against a byte-identical copy of itself) for
  the noise band. Revert a candidate whose gain is inside the band and record it
  as dropped, with its numbers.
- **No behaviour change.** Every byte `nish_json_put_string` writes stays the
  same, including the same `-1` cases. The public API of `std/json.ts`,
  `std/bytes.ts`, `std/sqlite.ts` and `runtime/nish.d.ts` does not change.
- **One PR**, because the candidates share `runtime-bytes.c`, the bench and the
  record.
- **Machine.** This container's CPU has avx2 and bmi2. Builds use
  `--cpu x86-64-v3`. The PR body names the commit, the CPU and the commands.

## Measure and cut the JSON string writer and the feed's copies

**Owns:** `runtime/runtime-bytes.c`, `bench/json-fields/**` (new),
`bench/run.mjs`, `bench/instructions.json`, `tests/runtime-test.c`,
`tests/simd/byte-runs.c`, `tests/run.js`, `tests/runtime-budgets.js`,
`tests/nish-cmp.js`, `tests/link/std_json_writer/**`, `docs/BENCHMARKS.md`,
`docs/wp7-runtime.md`, `docs/security/bytes.md`, `docs/security/README.md`

**Generated (regenerated, never hand-edited):**
`tests/self/goldens/checked/**` (it pins `bench/json-fields/main.ts`),
`examples/break-web/help.ts`, `docs/site/break/**`, `docs/IR_COOKBOOK.md`

**Not owned:** `std/**`, `src/**`, `runtime/nish.d.ts`,
`runtime/sqlite/**` (run `sqlite-cursor-hot-path`, #3188, owns
`nish-sqlite.c`), `bench/sqlite-feed/**` (read and run it, never edit it),
`bench/json-feed.ts`. If one of these is needed, open the PR as `Blocked:`
instead of editing it.

### Benchmark

`bench/json-fields/main.ts` writes N feeds of 20 objects into one reused
buffer. Each object is `{"id":<int>,"body":"<40-250 B>","created_at":"<24 B>",
"username":"<15-20 B>","like_count":<int>}`. The strings come from a fixed
seed, and about 1 in 50 contains a `"` or `\n`, so the escape path is hit at
the real rate.

The bench writes in the same way the feed does: keys with `copyBytes` of
module constants, strings with `jsonPutString`, ints with `putDecimalI32`. It
prints ns/object and a checksum (FNV or CRC) of every byte written.

`run.mjs` follows `bench/json-writer/run.mjs`:

- It builds with `--link --cpu x86-64-v3` and makes a byte-identical copy.
- It runs interleaved rounds (at least 10, so at least 5 pairs) after a warm-up,
  and reports min, median and IQR of ns/object.
- `--base <nish>` builds the base's runtime into the same rounds. The band is
  the base against its copy, and every round's checksum must match the base's.
- `--validate` times nothing. It checks the checksum and compares the output
  bytes with a Node `JSON.stringify` of the same objects.

The instructions row is taken with `node bench/run.mjs --instructions`
(callgrind). Divide it by the object count for instructions per object.

Report it all twice: on the field mix, and on `node bench/sqlite-feed/run.mjs`
(ns per feed). The second is the end-to-end check that a gain on the micro-bench
survives in the real path.

### Candidates

1. **Routing and the scan** (`runtime/runtime-bytes.c`):
   - (a) Widen the loop-free short path to cover 33..64 B: two overlapping
     32-byte AVX2 blocks under `__AVX2__`, or four 16-byte SSE2 blocks. Merge
     their stop masks into one bit scan, so that 33-64 B strings skip the
     indirect call.
   - (b) Where the runtime is compiled for a CPU that already has AVX2
     (`__AVX2__` defined at `--cpu x86-64-v3`), call `put_avx2` directly, so
     LTO can inline it and the `nish_json_long` load and indirect call go away.
     Check how `scripts/build.sh` compiles `runtime-bytes.c` for the
     `--cpu` given.
   - (c) For the long path, a 16/32-byte chunk scan whose last chunk is a
     masked tail (no overlap, no scalar loop), against the current
     overlapping-tail walk.
   - (d) Read `put_short`'s asm for its ~57 Ir per call and cut setup that does
     not need to happen for a short string.

   Try each alone against the base, then keep the set that measures together.
   Never add a scalar byte loop.
2. **memcpy sources.** Attribute self-cost and call counts per direct caller,
   on `-g` builds of both `bench/sqlite-feed` forms. State plainly what part of
   the profile's ~1.2% is SQLite's own B-tree work (not ours to change here),
   what is `cursor_record`'s copy, and what is anything on the JSON side. The
   double-copy removal exists as `withRecord`. Re-measure it on this mix, then
   record it as kept or not; the contract's reader choice is not changed here. A
   `nish-sqlite.c` change (an inline small copy in `cursor_record`, say) is
   filed as a follow-up with its numbers, because run #3188 owns that file.
3. **Fixed keys.** Confirm there is no libc call per key in both benches'
   disassembly (`objdump -d` on the `-g` builds, grep `memcpy|memmove` within the
   writer functions). If a variable-length site in the bench reaches libc,
   say which one and why.

### Tests

- `tests/runtime-test.c`'s "nish_json_put_string across its walks" covers
  every length 0..64 and 128, 1K, with escapes at each position, plus every
  too-small `len`. Extend it to every length 0..96, so the band across any new
  short/long boundary is exhaustive. The output must equal a scalar reference
  byte for byte, and the `-1` cases must be the same.
- Add a mutant entry or `tests/run.js` check: rebuild the unit with the new
  walk's tail mask or boundary off by one, and expect the check to fail.
- `tests/simd/byte-runs.c` and `node tests/run.js simd` must still pass at
  each run level (SSE2 base and AVX2).

### Docs

- `docs/BENCHMARKS.md`, under the `json-feed-writer` section: a table naming
  the commit that `main` can reach, the CPU and the commands. Per candidate:
  ns/object (median, IQR), the A-vs-A band, instructions per object, and the
  verdict (kept or dropped). Add the memcpy attribution table and the item 3
  finding.
- `docs/security/bytes.md`: the walk rows, if the walks change (lengths, the
  run-level gate). Each new bound cites the check that fails without it.
- `tests/runtime-budgets.js` and the `docs/wp7-runtime.md` row, if
  `runtime-bytes.c`'s `-Oz` `.text` grows, with the measurement.

### PR body

The interleaved tables (field mix and sqlite-feed), the A-vs-A bands, the
instructions per object, the byte-identical check, and per item: kept, dropped
or follow-up. Commit type `perf(runtime)` if anything is kept, `docs(runtime)`
or `test(runtime)` if nothing is, with a `Measured:` trailer.
