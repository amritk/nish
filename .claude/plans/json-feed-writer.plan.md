---
name: JSON feed writer — small copies, a one-pass string escape and a decimal writer
overview: A feed of 20 post objects costs about 8.3K instructions per feed in std copyBytes (2.4K), nish_json_put_string and its helpers (3.7K) and the integer writer (2.2K), where a hand-tuned writer spends about 410 per object. This plan makes copyBytes's copy a few loads and stores for short counts, makes nish_json_put_string one fused scan-and-copy pass with an AVX2 path for the 10-120 byte strings a feed carries, and adds a two-digits-at-a-time decimal writer to std/bytes that JsonWriter uses too, then pins the whole object write in an instructions row.
priority: 300
stages:
  - id: jf-s1-copy-small
    title: JSON feed S1 — copyBytes copies a short count with loads and stores, not a memmove call
    goal: A copyBytes whose count is not a compile-time constant copies up to 32 bytes with overlapping unaligned load/store pairs (every load before any store, so overlap keeps copyWithin's meaning) and calls llvm.memmove only past that, and a constant count stays the memmove LLVM already folds; the caller-contract range check is unchanged.
    verification: node tests/run.js bytes_copy && node tests/run.js std_bytes && node tests/run.js performance && WASI_SYSROOT=/usr node tests/run.js wasi && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node tests/nish-cmp.js && NISH=build/nish bash docs/cookbook/regen.sh --check && node tests/self/goldens.js checked
    todos:
      - id: jf-s1-measure
        content: Build a program that writes fixed fragments with copyBytes from module-constant u8[] arrays (the feed's shape) at --profile speed, read the optimised IR and a cachegrind run, and record in the PR body whether copyBytes is inlined and whether its count reaches LLVM as a constant; then take the before figures on the plan's bench set (see Measuring) — see JSON feed S1
        status: pending
      - id: jf-s1-emit
        content: In src/emit-arrays.ts emitBytesKernel's BYTES_WALK_COPY branch, emit the short-count path (0, 1, 2-3, 4-7, 8-16, 17-32 bytes as overlapping pairs, loads first) before the llvm.memmove fallback, for native and wasm32 — see JSON feed S1
        status: pending
      - id: jf-s1-tests
        content: Add tests/cases/bytes_copy_small (golden .ll, llvm-as, native round trip) and a tests/link/std_bytes_copy_lengths program that copies every count 0..64, forward, backward and overlapping inside one array, against a byte-at-a-time reference — see Tests
        status: pending
      - id: jf-s1-bench
        content: Rerun the bench set (see Measuring) on the branch against the plan's base, interleaved, and put both columns with their noise bands in the PR body; a copy above 32 bytes (bench/runtime-copies, ring-inplace's 1-10 KB records, sqlite's large rows) must not move beyond noise — see JSON feed S1
        status: pending
      - id: jf-s1-regen
        content: Regenerate tests/self/goldens/checked, the differential goldens, docs/IR_COOKBOOK.md where its copyBytes entry moves, and add the nish-cmp DECLARED entries for every corpus program whose IR moves — see JSON feed S1
        status: pending
  - id: jf-s2-json-string
    title: JSON feed S2 — nish_json_put_string scans and copies in one pass, with AVX2
    goal: nish_json_put_string copies each block of plain bytes as it scans it (one pass, not a scan then a copy), takes 32-byte AVX2 blocks where the CPU has AVX2 and NISH_SIMD does not pin another path, and writes a string of 32 bytes or fewer with no loop — the same bytes as today on every path, never a store outside [at, len).
    verification: node tests/run.js std_json_writer && node tests/run.js simd && node tests/run.js runtime && node tests/run.js c-symbols && node tests/run.js budget && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/security-scope.mjs
    todos:
      - id: jf-s2-measure
        content: Count nish_json_put_string's instructions per call today across the full length range (0..64 every length, then 128, 256, 1K, 4K and 8K) with no escape, one escape and dense escapes, under each NISH_SIMD path, take the before figures on bench/json-writer and the std-json-* cachegrind rows, and confirm in the PR body that today's path is SSE2-only (nish_json_plain_end never reaches nish_run_avx2) — see JSON feed S2
        status: pending
      - id: jf-s2-fuse
        content: Rewrite nish_json_put_string in runtime/runtime-bytes.c as a fused scan-and-copy — a block is stored before its stop mask is read when 16 (or 32) bytes of room remain, the cursor then advancing to the first stop — with an overlapping last block and a no-loop path for n <= 32 — see JSON feed S2
        status: pending
      - id: jf-s2-avx2
        content: Add the 32-byte AVX2 block behind a cached CPU check that honours NISH_SIMD=scalar and NISH_SIMD=base as nish_run_choose does, leaving the NEON and scalar paths' answers unchanged — see JSON feed S2
        status: pending
      - id: jf-s2-tests
        content: Add a test that writes every length 0..64 with no escape and with one escape (quote, backslash, each control byte, a high byte that passes through) at every position, the long lengths 128, 1K, 4K and 8K plain and with escapes spread through them, plus a destination one byte short at each length, under every NISH_SIMD path, against JSON.stringify — see Tests
        status: pending
      - id: jf-s2-bench
        content: Rerun the same length sweep, bench/json-writer and the std-json-* rows on the branch against the base, interleaved; a string longer than 32 bytes may not get slower on any NISH_SIMD path and no output byte may change — put the table in the PR body — see JSON feed S2
        status: pending
      - id: jf-s2-budget
        content: Move runtime-bytes.c's .text ceiling in tests/runtime-budgets.js and its row in docs/wp7-runtime.md with the measurement, and update the runtime file's docs/security record for the speculative block stores — see JSON feed S2
        status: pending
  - id: jf-s3-decimal
    title: JSON feed S3 — a decimal writer in std/bytes, two digits at a time
    goal: std/bytes exports putDecimalI32 and putDecimalI64, which write a value's decimal digits into a u8[] from a cursor two at a time from a 200-byte table, answer the new end or -1 with nothing written when the cursor or the room is wrong, and never panic; JsonWriter's i32, u32 and i64 use them.
    verification: node tests/run.js std_bytes && node tests/run.js std_json_writer && node tests/run.js std-panics && node tests/run.js performance && WASI_SYSROOT=/usr node tests/run.js wasi && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check && node tests/nish-cmp.js && node tests/self/goldens.js checked
    todos:
      - id: jf-s3-api
        content: Add putDecimalI32(dst, at, v) and putDecimalI64(dst, at, v) to std/bytes.ts with doc comments, a digit count from a compare ladder, and the 2-digit table indexed only at sites src/bounds.ts proves — see JSON feed S3
        status: pending
      - id: jf-s3-json
        content: Route jsonWriterPutDigits and jsonWriterPutDigits64 in std/json.ts through the new writers, keeping JsonWriter's output and its no-room failure unchanged — see JSON feed S3
        status: pending
      - id: jf-s3-tests
        content: Add tests/link/std_bytes_decimal covering 0, ±1, every digit count of both signs (each power of ten and its neighbours), i32 and i64 minimum and maximum, and a seeded random sweep, each checked against String(v) and against the output today's JsonWriter.i32/u32/i64 gives for the same value, plus the -1 cases (negative cursor, one byte short) with the destination unchanged — see Tests
        status: pending
      - id: jf-s3-bench
        content: Rerun bench/json-writer, the std-json-* rows and the instructions check against the base, interleaved, and put the table in the PR body; no row may rise — see JSON feed S3
        status: pending
      - id: jf-s3-docs
        content: Regenerate docs/reference, update docs/guide/using-nish/standard-library.md and copyBytes's doc comment where it still says the copy is one llvm.memmove (S1 changed that), and regenerate every std/bytes.ts and std/json.ts LINE:COL pin and expected.panics the edit moves — see JSON feed S3
        status: pending
  - id: jf-s4-feed-bench
    title: JSON feed S4 — the feed object write as an instructions row
    goal: bench/json-feed.ts writes 20 post objects per feed the way the HttpArena submission's Out does (fixed fragments by copyBytes, three strings by jsonPutString, the id by putDecimalI32), its row in bench/instructions.json is recorded at main after S1 to S3, and docs/BENCHMARKS.md states the per-object count before and after.
    verification: node bench/run.mjs --instructions --only json-feed && node bench/run.mjs --instructions --check && node tests/run.js instructions && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs
    todos:
      - id: jf-s4-bench
        content: Write bench/json-feed.ts sized to about 300 million instructions, with a check of its output against JSON.stringify of the same objects, and add its row — see JSON feed S4
        status: pending
      - id: jf-s4-record
        content: Measure the row at the plan's base commit and at main, record both per object in docs/BENCHMARKS.md naming the commits, and lock in any falls S1 to S3 left in other rows with --update — see JSON feed S4
        status: pending
      - id: jf-s4-report
        content: Write the plan's whole-run before/after table in docs/BENCHMARKS.md over the bench set (see Measuring), the json-feed row only as the shape that found the gap, naming the commits and noise bands — see JSON feed S4
        status: pending
---

# JSON feed writer

## Why

A feed answer writes 20 post objects. Per object the HttpArena submission's
`Out` calls `copyBytes` about six times for fixed fragments (`{"id":`,
`,"body":`, ...), `jsonPutString` for the body, the username and
`created_at`, and an integer writer for the id. Measured per feed:

| where | instructions |
| --- | --- |
| `copyBytes` (`std/bytes.ts:634-637`: the range check and the walk) | ~2.4K |
| `nish_plain_stops_sse2` + `nish_json_copy` + `nish_json_put_string` | ~3.7K |
| `Out.room` / `Out.int` | ~2.2K |

A hand-tuned writer spends about 410 instructions on the same object:
fixed-length literal copies, a two-digit table for integers and a 32-byte
AVX2 escape scan. The three stages below take each of those in turn in
`std/` and `runtime/`; the submission itself is not in this repository.

## Why for ordinary programs

The contest server is where the gap showed, not the target. Each change
earns its place on programs that have nothing to do with it:

- **Short copies** are what any record codec does: a SQLite reader copying
  a column into a row buffer, a ring server framing a header, an HTTP
  writer putting a status line and header names. Every one pays a libc
  `memmove` call today for a handful of bytes.
- **JSON strings** of 10-120 bytes are the common case of any JSON API
  (names, ids, timestamps, short messages); a fused pass also halves the
  reads of a long plain run, so long strings must gain or hold, never lose.
- **A decimal writer** is what every program that prints an integer into a
  buffer (a log line, a CSV, a `Content-Length`, a JSON number) writes by
  hand today with a divide loop. It is a general `std/bytes` function with
  the same `-1`-on-no-room contract as the rest of the module, not a JSON
  helper.

## Measuring

Measure first, on Nish's own benches, before any change and again on each
stage's branch, interleaved against the plan's base on one machine with the
noise band stated (`.claude/testing.md`, "A `Measured:` trailer"):

- `bench/sqlite` (`main.ts` against SQLite's C API in `twin.c`; `--validate`
  first, then `--rounds 12 --base origin/main`);
- `bench/json-writer` (`--base`);
- `bench/jwt-verify`;
- `bench/http-server-ring` and `bench/ring-inplace` (1, 4 and 10 KB records);
- `bench/runtime-copies` (`--instructions` and timed);
- the cachegrind gate, `node bench/run.mjs --instructions --check`, where
  any program past +0.1% fails `npm test`, read row by row for the
  `std-json-*` programs.

Each stage runs the members of this set that reach the code it changes and
says in its PR body which it skipped and why. The contest server's
`route.sh feed` figure is a second data point only, taken by the user after
merge.

**No regression on shapes unlike the feed.** Long strings (to several KB),
large and overflow records, wide scans, `THREADSAFE=2` (`--threads`)
builds, the epoll fallback, narrow (non-WIDE) rings, and the Darwin
(aarch64, NEON) and `wasi` builds of shared code all keep their figures
within noise and their output byte-identical. S1's emit path is shared by
native and `wasm32`; S2's runtime file is shared by x86-64, aarch64 Linux
and Darwin, so the AVX2 block is x86-64 only behind a target attribute and
the NEON and scalar paths change at most where the fused pass applies to
them too.

**The contest rules hold for any program built on this.** Nothing here
touches SQLite: the amalgamation is never modified, no SQLite private
struct or field is written (reading them and calling SQLite's own
functions is fine), only public plugin APIs such as
`SQLITE_CONFIG_PCACHE2` are used, and nothing keeps rows, records, query
results or cursor positions from one transaction for use by another.
Results stay byte-identical: a faster path that changes an output byte is
a bug, not a trade.

## What the code does today

- `copyBytes` (`std/bytes.ts:632`) checks five range conditions, then calls
  the private `copyBytesWalk`, which the emitter lowers to one
  `llvm.memmove` (`src/emit-arrays.ts`, `emitBytesKernel`). With a count
  LLVM cannot see as a constant that is a libc `memmove` call per fragment.
- `nish_json_put_string` (`runtime/runtime-bytes.c:628`) loops: find the
  next stop with `nish_json_plain_end` (SSE2 16-byte blocks, an overlapping
  last block, `nish_json_stops_short` for 4-15 bytes), then copy the run with
  `nish_json_copy` (16-byte moves). Two passes over each plain run, and no
  AVX2 path: `nish_run_avx2` serves the byte-run kernels only.
- `JsonWriter.i32`/`i64` write through `jsonWriterPutDigits`, one digit per
  divide; `std/bytes` has no integer-to-decimal writer, so programs write
  their own divide loops.

## JSON feed S1

Owns: `src/emit-arrays.ts`, `tests/cases/bytes_copy_small/**`,
`tests/link/std_bytes_copy_lengths/**`, `tests/nish-cmp.js`,
`docs/IR_COOKBOOK.md`, `docs/cookbook/**`, `tests/differential/**`
(goldens only), `tests/self/goldens/checked/**` (generated), and every file
that pins copyBytes's `llvm.memmove`: `tests/cases/*.ll` (the goldens the
change moves: `panics_slice`, `deny_panics_ranges`, `deny_panics_ranges_shapes`,
`secret_wipe`, `bytes_set_self`, `bytes_set_overlap` today),
`tests/link/std_bytes/bytes.ll`, `tests/link/sync_ring_inplace_memmove/**`,
`tests/run.js`, `docs/LANGUAGE.md` (the copyBytes lowering rule, line ~6680),
`docs/reference/**` (generated from it), and `docs/security/bytes.md` with
its row in `docs/security/README.md` (the record says "copyBytes lowers to
`llvm.memmove`"; S1 states the new lowering and its store bound).

Measure first (`jf-s1-measure`). If copyBytes is inlined and the count
already reaches LLVM as a constant, LLVM folds the memmove and the cost is
the range check plus whatever stops the fold (a fragment's length read from
memory, say); the PR then says which, and fixes that instead of, or as well
as, the emit path. Either way the short-count path is emitted for a count
that is not a constant: `count <= 32` takes overlapping pairs (both loads,
then both stores, so the overlap case keeps `copyWithin`'s meaning), above
that `llvm.memmove`. The range check stays as it is: `std/bytes.ts` is not
edited here, so its pins do not move.

A change to `src/`: the rolling freeze applies (no construct or builtin newer
than the seed), and `node tests/run.js wasi` and `performance` run before the
push. The PR shows the exact IR of every snippet it adds to the tests.

## JSON feed S2

Owns: `runtime/runtime-bytes.c`, `runtime/nish.h` (only if a declaration
changes), `tests/runtime-test.c`, `tests/simd/byte-runs.c`,
`tests/link/std_json_writer_lengths/**`, `tests/runtime-budgets.js`,
`docs/wp7-runtime.md`; and, **only after S1 has merged**,
`docs/security/bytes.md` (the record whose scope names
`runtime/runtime-bytes.c`) and its row in `docs/security/README.md`. S1 edits
that record too, so S2 merges after S1: it builds and tests its code in
parallel, then merges `main` once S1 lands and writes its record section
last. S2 does not edit `tests/run.js` (S1 owns it); its tests live in the C
test files and its `tests/link` directory.

The fused pass: while 16 (or, on AVX2, 32) bytes of room remain in `buf`,
load a block from `src`, store it to `buf + o` before reading the mask, then
advance `o` and `i` by the count of plain bytes before the first stop
(`ctz`). A stop is escaped as today. Where less room remains, or for the
last partial block, fall back to the overlapping block that lies inside
`[i, to)` and an exact-length copy, so no store ever lands at or past `len`.
A string of 32 bytes or fewer runs with no loop: one block (or two
overlapping 16-byte blocks without AVX2) and one copy.

The AVX2 choice is a cached CPU check read once, honouring `NISH_SIMD` the
way `nish_run_choose` does (`scalar`, `base`), so the `simd` agreement tests
can run every path on one machine. The aarch64 NEON path keeps its answers
(CI's `simd-arm64` job checks it). Any new libc call is reserved in
`src/c-symbols.ts` — that would put a `src/` file in this stage, so avoid
one. The record update states the store bound and cites the test that fails
when it is removed (a destination one byte short at every length).

## JSON feed S3

Owns: `std/bytes.ts`, `std/json.ts`, `tests/link/std_bytes_decimal/**`,
`docs/reference/**` and its routes in `scalar.config.json` (generated),
`docs/guide/using-nish/standard-library.md`, every pin of a `std/bytes.ts` or
`std/json.ts` line (`tests/link/*/expected.caps.json`,
`tests/link/*/expected.panics`, `tests/wordings/*.err`,
`docs/reference/diagnostics/`, the pins in `tests/run.js`),
`tests/std-panics.json`, `tests/nish-cmp.js` (after S1 merges),
`tests/self/goldens/checked/**` (generated).

`putDecimalI32(dst: u8[], at: i32, v: i32): i32` and
`putDecimalI64(dst: u8[], at: i32, v: i64): i32` answer the new end, or `-1`
with nothing written when `at` is negative or the digits do not fit. The
digit count comes first (a compare ladder against powers of ten), so the
room check is one compare and the digits are written right to left two at a
time from a 200-byte table. The minimum of each type is written without
negating it (the arithmetic stays on the negative side, as `JsonWriter.i64`
does today). Every table index is one `src/bounds.ts` proves; a strict
caller reaches no panic site. A wrap is never cast (`CLAUDE.md`).

`JsonWriter.i32`, `u32` and `i64` then call them, and the `std/json` tests
pin that their output is unchanged.

Develops after S1 merges: both stages add `DECLARED` entries to
`tests/nish-cmp.js`.

## JSON feed S4

Owns: `bench/json-feed.ts`, `bench/instructions.json`, `docs/BENCHMARKS.md`.

The program is written as a caller of the shipped functions: `copyBytes` on
module-constant fragment arrays, `jsonPutString` on the three strings,
`putDecimalI32` on the id, with 10-120 byte bodies, some needing escapes.
`docs/BENCHMARKS.md` names the commit of each figure (one `main` can reach)
and the noise band. Develops after S3 merges.

## Tests

- Every length 0..64 for the copy (S1) and for the string write (S2), plus
  strings needing escapes at every position (S2): the acceptance the request
  names.
- Each new error path (S3's `-1` returns, S2's no-room `-1`) has a check that
  fails when its guard is removed.
- `NISH_SIMD=scalar`, `base` and the AVX2 path agree byte for byte (S2).
- The long lengths (128 bytes to 8 KB, plain and with escapes) as well as
  0..64 (S2); the decimal writer against today's `JsonWriter` output for
  every digit count (S3).

## Acceptance criteria

1. A `copyBytes` whose count is not a compile-time constant and is at most 32
   compiles, at `--profile speed`, to load/store pairs with no call to
   `memmove`; a golden `.ll` shows it.
2. `copyBytes` gives the same bytes as a byte-at-a-time reference for every
   count 0..64, forward, backward and overlapping in one array.
3. `nish_json_put_string` takes a 32-byte AVX2 block on a CPU with AVX2 and
   no `NISH_SIMD` pin, and writes a string of 32 bytes or fewer with no loop.
4. `jsonPutString` writes the same bytes as `JSON.stringify` for every
   length 0..64, with no escape and with one escape at each position, under
   every `NISH_SIMD` path, and answers `-1` with no byte written past the
   destination when the room is one byte short.
5. `std/bytes` exports a documented decimal writer for `i32` and `i64` that
   matches `String(v)` on the boundary values and a random sweep, answers
   `-1` without writing when it does not fit, and has no panic site.
6. `JsonWriter.i32`, `u32` and `i64` output is unchanged.
7. A 20-object feed write costs fewer instructions per object than at the
   plan's base commit, recorded per object in `docs/BENCHMARKS.md` from
   `bench/json-feed.ts` (the in-repo stand-in for `route.sh feed`).
8. No row of `bench/instructions.json` rises.
9. The bench set under **Measuring** was run before and after each stage,
   interleaved, and no member regresses beyond its noise band; the
   no-regression shapes (long strings, large records, `--threads`, the
   epoll fallback, narrow rings, `wasi`) keep their figures and outputs.
10. `jsonPutString` writes long strings (128 bytes to 8 KB, plain and with
    escapes) byte-identically and no slower on any `NISH_SIMD` path.
11. The decimal writer matches today's `JsonWriter` output and `String(v)`
    for every digit count of both signs and both types' minimum and
    maximum.
12. No change touches SQLite's amalgamation, writes a SQLite private
    field, or keeps data across transactions.
