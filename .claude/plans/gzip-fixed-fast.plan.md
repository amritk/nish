---
name: Fast fixed-Huffman gzip for small bodies (gzipInto)
overview: Rework the Nish fixed-Huffman gzip encoder (FixedDeflater, GzipFixedCompressor) so a 3.6 KB JSON feed gzips in under 3 µs at x86-64-v3 to under 1,100 bytes, add an allocation-free gzipInto, and then benchmark the tuned Nish encoder against a C twin of the same scheme and zlib -1.
stages:
  - id: s1-encoder
    title: Tune FixedDeflater and add gzipInto
    goal: The fixed-Huffman encoder uses a 32 KB window, a small table cleared cheaply, 8-byte flushes and two insertions per match, and gzipInto writes one gzip member with no allocation per call
    verification: npm run check && npm run lint && node tests/run.js std_gzip_into && node tests/run.js reject_gzip_into_parallel && node tests/run.js std_compress && node tests/run.js std_gzip_window_codes && node tests/run.js std_bytes_copy_held_gzip && node tests/run.js std_http_compress && node tests/run.js httparena_entry
    todos:
      - id: s1-window-hash
        content: Move the FixedDeflater.compress loop in std/compress/deflate.ts into one free function over a caller-given table — distance checks dd <= 16384 and dv > 16384 raised to 32768, FIXED_HASH_BITS and FIXED_HASH_SIZE cut to 12–13 bits, a per-call base instead of head.fill, last two positions of each match inserted — see Encoder
        status: pending
      - id: s1-flush64
        content: Flush the bit accumulator 8 bytes at a time in FixedDeflater.compress, with the room check moved to the 8-byte step — see Encoder
        status: pending
      - id: s1-gzip-into
        content: Add gzipInto(src, srcOff, srcLen, dst, dstOff) to std/compress/gzip.ts with its table and base in module storage, returning the member length, -1 or GZIP_ERR_WINDOW, with its doc comment — see gzipInto
        status: pending
      - id: s1-threads
        content: Add tests/cases/reject_gzip_into_parallel.ts and .err — a parallelMap body that calls gzipInto is refused as a shared write — see gzipInto
        status: pending
      - id: s1-tests
        content: Add tests/link/std_gzip_into (edge cases, the -1 and GZIP_ERR_WINDOW paths, a seeded property sweep) judged by Node zlib and Python gzip.decompress, and its tests/run.js check — see Tests
        status: pending
      - id: s1-perf
        content: Add a --cpu flag and the seeded 20-object feed (bench/gzip/feed-small.mjs) to bench/gzip/small.mjs, and quote its x86-64-v3 row for the fixed encoder in the PR body — see Measuring stage 1
        status: pending
      - id: s1-pins
        content: Regenerate every pin the edit moves (std line pins, expected.panics, goldens, docs/reference, nish-cmp DECLARED, std-panics, break-web) — see Pins
        status: pending
      - id: s1-docs
        content: Update the gzip module doc, every 16 KB window sentence (gzip.ts, deflate.ts, http-compress.ts, the guide), std/README.md and docs/security/compress.md — see Docs
        status: pending
  - id: s2-bench
    title: Benchmark tuned Nish against a C twin and zlib -1
    goal: One bench run reports µs per call and output bytes for gzipInto, a C loop of the same scheme, and zlib -1 on the user-shaped 3.6 KB feed and the repo feeds
    verification: node bench/gzip/small.mjs --rounds 5 --calls 20000 --cpu x86-64-v3
    todos:
      - id: s2-nish-side
        content: Make bench/gzip/small.ts time gzipInto itself (the shipped function) next to GzipFixedCompressor, print its size, and fix its 16 KB comment — see Benchmark
        status: pending
      - id: s2-c-twin
        content: Add bench/gzip/fixed.c, a C loop of the same scheme, built by small.mjs at the -march its --cpu names, and check its output with Node zlib — see Benchmark
        status: pending
      - id: s2-zlib1
        content: Time zlib level 1 (a reused z_stream, as bench/gzip/gzip.c does) on the same inputs in the same run — see Benchmark
        status: pending
      - id: s2-readme
        content: Record the table in bench/gzip/README.md with the machine, the -march, the commit and the noise band, and say which side is faster — see Benchmark
        status: pending
---

# Fast fixed-Huffman gzip for small bodies

## Context

`GzipFixedCompressor` ([std/compress/gzip.ts](std/compress/gzip.ts), l.348) already writes one gzip member holding a single final fixed-Huffman block, through `FixedDeflater` ([std/compress/deflate.ts](std/compress/deflate.ts), l.2504). `HttpCompressor` ([std/net/http-compress.ts](std/net/http-compress.ts)) uses it for bodies up to 16 KB. CRC-32 already runs on the native PCLMULQDQ / ARMv8 kernel ([runtime/runtime-checksum.c](runtime/runtime-checksum.c), through the seam in [src/kernels.ts](src/kernels.ts)), so the CRC part of the request is met today.

Measured on this container (Xeon 2.3 GHz, avx2/bmi2/pclmulqdq), seed 0.66.0, on a 3,481-byte feed of 20 objects shaped as the request gives:

| encoder | µs per call | bytes |
| --- | --- | --- |
| `GzipFixedCompressor`, baseline x86-64 | 3.6 | 1,071 |
| `GzipFixedCompressor`, `--cpu x86-64-v3` | 3.25–3.93 | 1,071 |
| `GzipCompressor(DEFLATE_FAST)` | 10.4 | 830 |
| Python zlib level 1 (with Python's call cost) | 34.4 | 863 |

The size target (under 1,100) already holds; the time target (under 3 µs at x86-64-v3) is missed by 10–30 %.

Today's encoder: a 14-bit table sized down to the input and filled with zeros each call (`head.fill`), distances capped at 16,384, one insertion per match (the position two before its end), and 4-byte flushes.

## Approach

- **Nish only, no C in the runtime** (the owner's choice at sign-off). If the tuned encoder misses 3 µs, a native kernel is a follow-up, and stage 2's C twin says how much it would buy.
- **Keep the output deterministic** across machines, as the module doc promises (XFL 4, OS 255, mtime 0, no name).
- **`gzipInto` returns -1 when the member does not fit**, as asked. A source window or `dstOff` outside its array answers `GZIP_ERR_WINDOW` (-21), as the existing encoders do, so a caller that tests `< 0` sends the body uncompressed either way. This is a reading of the request, which names only -1.
- **The reused state is module storage** ([LANGUAGE.md → Module storage](docs/LANGUAGE.md#module-storage)): top-level `const` typed arrays, zero-filled before the first call, allocated never. `gzipInto`'s hash table and its base word live there. The fixed code tables (bit-reversed codes and extra-bit counts) are module storage too, built on the first call behind a flag word, so no call allocates.
- **One loop, two owners.** The body of `FixedDeflater.compress` becomes one free function that takes the hash table and the base as arguments. `FixedDeflater` (still `private readonly head`) keeps a per-instance base field and calls it; `gzipInto` calls it with the module-storage table. `GzipFixedCompressor` keeps its API and gets the same speed-up, and so does `HttpCompressor`, with no change of its own. `FixedDeflater`'s doc ("carries nothing from one call to the next") is reworded: it carries the base, and the output still depends only on the input.
- **Threads.** The compiler already refuses a `parallelMap` body that writes module storage, directly or through a call (checked on 0.66.0: a body calling a function that writes `HITS[0]` is refused with "writes memory its caller can see through `bump`"). So `gzipInto` cannot race. The stage pins that with a negative rather than documenting a one-thread rule.
- **Changelog and release.** The squash subject is the changelog line (`feat(std): ...`, naming `gzipInto`). The release goes out through the release-please PR, which this run never merges; the close-out hands it to the owner.

## Tune FixedDeflater and add gzipInto

**Owns:** `std/compress/deflate.ts`, `std/compress/gzip.ts`, `std/net/http-compress.ts`, `std/README.md`, `bench/gzip/small.mjs`, `bench/gzip/feed-small.mjs` (new), `tests/link/std_gzip_into/**` (new), `tests/link/std_compress*/**`, `tests/link/std_gzip_window_codes/**`, `tests/link/std_http_compress*/**`, `tests/link/httparena_entry/**`, `tests/link/net_http_compress*/**`, `tests/link/std_bytes_copy_held_gzip/**`, `tests/link/*/expected.panics`, `tests/cases/reject_gzip_into*` (new), `tests/run.js`, `tests/nish-cmp.js`, `tests/std-panics.json`, `bench/instructions.json`, `docs/guide/using-nish/compression.md`, `docs/security/compress.md`, `docs/security/README.md`, `docs/wp48-layout-survey.txt`

**Generated (regenerated, never hand-edited):** `tests/self/goldens/checked/**`, `docs/reference/**`, `examples/break-web/help.ts`, `docs/site/break/**`

### Encoder

In `FixedDeflater.compress` ([std/compress/deflate.ts](std/compress/deflate.ts)):

- **Window.** Accept distances 1..32,768: the checks `dd >= 1 && dd <= 16384` (about l.2681) and `dv < 1 || dv > 16384` (about l.2717) move to 32768. `distSymbol` already covers 32,768.
- **Table.** `FIXED_HASH_BITS` (14, l.137) and `FIXED_HASH_SIZE` (16384, l.139) drop to 12 or 13 hash bits (the worker measures both on the user-shaped feed and keeps the faster at under 1,100 bytes). Entries hold `base + position`. `base` advances by the input length (plus the window) on every call, so stale entries are out of range and need no clearing. The table is zeroed only when `base` would overflow `i32`. No `fill` on the hot path.
- **Insertion.** Insert the last two positions of each match (`end - 2`, `end - 1`, where a 4-byte read fits), not one.
- **Flush.** Write 8 bytes when the accumulator holds 32 bits or more, and check room against `outEnd - 8`. Finishing writes the remaining whole bytes as today.
- **Wraps.** Any hash multiply is `wrappingMul` from `nish:unsafe`, never a `u32` cast round trip ([CLAUDE.md](CLAUDE.md), "A wrap is spelled").
- **Bounds.** Every new index is proved by `src/bounds.ts` or goes through the existing `uncheckedGet` guards. Proving a panic site may not raise `bench/instructions.json` (`std-compress-gzip` row).

### gzipInto

```ts
/**
 * Writes `src[srcOff .. srcOff + srcLen)` as one gzip member (RFC 1952) holding
 * one final fixed-Huffman deflate block (RFC 1951 BTYPE=01) into `dst` from
 * `dstOff`. Meant for small bodies (up to tens of KB) on a hot path. Allocates nothing.
 * @returns the member's length, or -1 when it does not fit in `dst` from `dstOff`
 *   (nothing after `dstOff` means anything then), or GZIP_ERR_WINDOW.
 */
export const gzipInto = (src: u8[], srcOff: i32, srcLen: i32, dst: u8[], dstOff: i32): i32
```

- The header is 10 bytes, with no name, mtime 0 and OS 255, then the block, CRC-32 and ISIZE, as `GzipFixedCompressor.compress` writes them.
- It gives up as soon as the output passes `dst.length`, as `compress` does with `room`, so an incompressible body costs a partial pass, not a full one.
- **Threads.** Module storage is one copy per process, and a `parallelMap` body that writes it, even through a call, is refused (LANGUAGE.md, "It is memory every function reaches"). `tests/cases/reject_gzip_into_parallel.ts` calls `gzipInto` from a `parallelMap` body and its `.err` pins the refusal. The worker also checks `parallelMapInto`, `parallelFrom`, `parallelReduce` and `ThreadScope` in [std/threads.ts](std/threads.ts); any entry point that accepts such a body is a compiler finding, which goes in the PR body and `docs/security/compress.md` as open, not something this stage fixes.

### Tests

New `tests/link/std_gzip_into/`, modelled on [tests/link/std_compress_node](tests/link/std_compress_node) (a program that prints `gzip <name> <hex>` lines, judged by a `check.mjs` that `gunzipSync`s each against its input). It covers:

- empty input; 1 byte; 3 bytes;
- a run of one byte (64 KB of `a`: distance 1, matches of 258);
- 64 KB of seeded random bytes, into a `dst` of `gzipFixedBound(n)` (a valid member) and into one too small (-1);
- a match of exactly 258 bytes and one of 259 (split);
- a repeat at distance exactly 32,768 that must be coded as a match (the check decodes the block's symbols, or compares the size with a 32,769-distance twin that must stay literals);
- the user-shaped feed into a `dst` of exactly the member's length (fits) and one byte less (-1, `dst` past its end untouched);
- -1 leaves `dst` before `dstOff` untouched (the program fills `dst` with a marker, calls with a `dstOff` of 7 and too little room, and prints the first 7 bytes);
- a source window or `dstOff` outside its array answers `GZIP_ERR_WINDOW` (-21), each guard provoked by its own case (the new error path rule);
- a seeded property sweep: about 500 inputs, sizes 0..70,000, mixing random, repetitive and JSON-like text, each judged by Node zlib.

Every member is also judged by Python's `gzip.decompress` (`python3 -I`, the way `tests/run.js` already spawns `python3`); when `python3` is missing, the check prints a skip line for that half and still fails on Node's verdict.

The `tests/run.js` check names the cases it judged, and fails if any line fails to inflate or if fewer lines come back than expected. The existing `std_compress_node`, `std_compress_gzip_errors`, `std_gzip_window_codes`, `std_compress_deflate_bounds`, `std_http_compress` and `httparena_entry` keep passing; any whose `expected.out` pins a compressed size is updated from the program's output, with the new sizes named in the PR body.

### Pins

The edit moves lines in two `std/` files, so the worker:

- greps `std/compress/gzip.ts:[0-9]`, `std/compress/deflate.ts:[0-9]` and `"module":"std/compress/` across `tests/` and `docs/`, and regenerates them from the compiler (`node tests/run.js <name> --update-link-goldens` for `expected.panics`). Known sites today: the `tests/run.js` layout pin `std/compress/deflate.ts:909:14` and panic pin `std/compress/gzip.ts:97:5`, `tests/link/std_bytes_copy_held_gzip/expected.panics`, and [docs/wp48-layout-survey.txt](docs/wp48-layout-survey.txt) (about l.3568–3570);
- regenerates `tests/self/goldens/checked/` (`node tests/self/goldens.js --update`) and `docs/reference/` (`node scripts/gen-reference.mjs`);
- runs nish-cmp and adds narrow `DECLARED` entries to [tests/nish-cmp.js](tests/nish-cmp.js) for every corpus program whose IR moves, with `changelog` words the squash subject will contain;
- runs `node tests/run.js std-panics` and updates [tests/std-panics.json](tests/std-panics.json) with `--update-std-panics` if a count falls (a rise fails: every new index is proved or guarded);
- runs `node bench/run.mjs --instructions --check` (no rise in `std-compress-gzip`, or one recorded with `--raise` and a measured reason);
- runs `node examples/break-web/build.mjs --check`, and regenerates if it fails.

### Measuring stage 1

`bench/gzip/small.mjs` gains `--cpu <level>`, passed to the Nish compile as `--cpu` (unknown flags are ignored today, so this is new), and `bench/gzip/feed-small.mjs` writes the 20-object feed (seeded: ids, adjective_noun_NNN authors, 2026 timestamps, `like_count` 0–9) at about 3.6 KB, which `small.mjs` runs next to the repo's feeds. The PR body quotes `node bench/gzip/small.mjs --cpu x86-64-v3 --rounds 5 --calls 20000` before and after, for the fixed encoder (which shares `gzipInto`'s loop) on that feed: µs per call, bytes, and the spread. Missing 3 µs does not block the merge; the PR body says so and stage 2 measures it again with the C twin.

### Docs

- The `std/compress/gzip.ts` module doc gets a `gzipInto` paragraph: the format, small payloads, and the -1 contract.
- The guide page [docs/guide/using-nish/compression.md](docs/guide/using-nish/compression.md) gets a "Small responses" section with a `gzipInto` example that falls back to the plain body on `< 0`.
- [std/README.md](std/README.md) gets its listing.
- Every "16 KB window" sentence moves to 32 KB: [std/compress/gzip.ts](std/compress/gzip.ts) l.345, [std/compress/deflate.ts](std/compress/deflate.ts) l.2499, [std/net/http-compress.ts](std/net/http-compress.ts) l.42–45 (the `fixedLimit` 16 KB body cap at l.596 and l.650 stays: it is a body size, not the window), and the guide l.343–344. `std/net/http-compress.ts` moving regenerates `docs/reference/` and possibly break-web.
- [docs/security/compress.md](docs/security/compress.md) adds `gzipInto` to its scope, with the bound it states (no write past `dst.length`) citing the `std_gzip_into` check that fails without it, and the threads finding.

## Benchmark tuned Nish against a C twin and zlib -1

**Owns:** `bench/gzip/**` (except `bench/gzip/main.ts`, whose golden the encoder stage moves)

**Generated:** `tests/self/goldens/checked/**`

Depends on s1-encoder (it times `gzipInto`), so it starts once that stage merges. It stays a separate stage on purpose. The encoder is worth merging on its own if the comparison stalls, and the owner asked for the Nish-against-C comparison to run on the tuned code.

### Benchmark

- The user-shaped feed and `--cpu` come from stage 1. `--cpu` also sets `-march` for the C builds.
- The Nish side calls `gzipInto` itself, as callers will, with a `dst` reused across calls.
- `bench/gzip/fixed.c` is a C loop **written for this bench**, not a shipped kernel (the README says so). It uses the same scheme: the same hash bits and multiplier, the 32 KB window, two insertions per match, 8-byte flushes, fixed tables, and zlib's `crc32` for the checksum. It is built with `clang -O2 -march=<the same --cpu>`. Its output is gunzipped by Node, and its size is printed next to Nish's (the sizes should match byte for byte if the schemes match; any difference is stated).
- The zlib -1 side uses a reused `z_stream` with `deflateReset`, windowBits 31, level 1, as [bench/gzip/gzip.c](bench/gzip/gzip.c) does.
- `small.mjs --cpu x86-64-v3` builds all three sides at that level. The table has, per input: Nish `gzipInto` µs and bytes, C twin µs and bytes, zlib -1 µs and bytes, and Nish ÷ C. The sides are interleaved within each round, and the median of 5 rounds is reported with its spread.
- [bench/gzip/README.md](bench/gzip/README.md) records the run: the machine, `--cpu`, the commit main can reach, and the noise band. It says plainly which is faster and by how much, and whether Nish met 3 µs.

## Out of scope

Decompression, streaming, dynamic Huffman blocks, compression levels, raw deflate or zlib-wrapper encodings, HTTP negotiation (`Accept-Encoding`, `Content-Encoding`, `Vary`), and a C kernel in the runtime. That last one is a follow-up, if stage 2 shows Nish misses 3 µs and C does not.

## Tests

| file | role |
| --- | --- |
| `tests/link/std_gzip_into/` (new) | edge cases and the property sweep, judged by Node zlib |
| `tests/link/std_compress_node/` | existing fixed raw and gzip lines still inflate |
| `tests/link/std_http_compress/`, `httparena_entry/` | `HttpCompressor` still answers |
| `tests/cases/reject_gzip_into_parallel` (new) | a `parallelMap` body calling `gzipInto` is refused |
| `bench/gzip/small.mjs` | C twin and Nish outputs gunzip to their input |

## Verification

Stage 1:

```
npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs
node tests/run.js std_gzip_into && node tests/run.js reject_gzip_into_parallel && node tests/run.js std_compress && node tests/run.js std_http_compress && node tests/run.js httparena_entry && node tests/run.js std_gzip_window_codes && node tests/run.js std_bytes_copy_held_gzip && node tests/run.js std_compress_deflate_bounds
node tests/run.js std-panics
node tests/nish-cmp.js   # DECLARED entries for every corpus program whose IR moves
node scripts/gen-reference.mjs --check && node examples/break-web/build.mjs --check && node scripts/security-scope.mjs && node scripts/rfc-specs.mjs
node bench/run.mjs --instructions --check
node bench/gzip/small.mjs --cpu x86-64-v3 --rounds 5 --calls 20000   # the PR body quotes the fixed row
```

Stage 2:

```
node bench/gzip/small.mjs --rounds 5 --calls 20000 --cpu x86-64-v3
npm run lint
```
