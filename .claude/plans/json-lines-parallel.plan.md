---
name: Parallel NDJSON — a byte search kernel, nish/json-lines and its bench
overview: Newline-delimited JSON can be tokenized or decoded one record per thread now that a parallelFrom body may build a JsonTokenizer or JsonDecoder over its caller's bytes (#3047, #3129). Add a lane-wise indexOfByte to std/bytes.ts, a nish/json-lines module that finds record spans serially and works on each record in parallel, and a seq/par bench that shows what that buys.
priority: -50
stages:
  - id: s1-index-of-byte
    title: NDJSON S1 — indexOfByte, a lane-wise byte search in std/bytes.ts
    goal: std/bytes.ts exports indexOfByte(b, byte, from, to), scanning sixteen bytes at a time with nish:simd as splitLines does, answering the first index of byte in [from, to) or -1, panic-free under --deny-panics.
    verification: npm run build && node tests/run.js std_bytes && node tests/run.js simd && node tests/run.js performance && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check && node bench/run.mjs --instructions --check
    todos:
      - id: s1-kernel
        content: Add indexOfByte to std/bytes.ts with a lane-wise body, a scalar tail and a clamp of from and to into the array — see NDJSON S1 — indexOfByte, a lane-wise byte search in std/bytes.ts
        status: pending
      - id: s1-tests
        content: Add tests/link/std_bytes_index_of_byte_simd comparing indexOfByte with a scalar twin at every from/to pair over edge lengths, and a --deny-panics caller case — see NDJSON S1 — indexOfByte, a lane-wise byte search in std/bytes.ts
        status: pending
      - id: s1-pins
        content: Regenerate every pinned std/bytes.ts LINE:COL site, the goldens, docs/reference and the break-web build, and record the instruction count — see NDJSON S1 — indexOfByte, a lane-wise byte search in std/bytes.ts
        status: pending
  - id: s2-json-lines
    title: NDJSON S2 — nish/json-lines, records found serially and worked in parallel
    goal: std/json-lines.ts finds each record's span with indexOfByte and tokenizes or decodes the records with parallelFrom, answering per-record numbers and error codes equal to a serial loop's at 1, 2 and 8 threads, with its guide page, reference page and security scope row.
    verification: npm run build && node tests/run.js json_lines && node tests/run.js json && node tests/run.js par && node tests/run.js guide && node scripts/security-scope.mjs && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check && node examples/break-web/build.mjs --check
    todos:
      - id: s2-spans
        content: Add jsonLineSpans to std/json-lines.ts, the serial span finder over indexOfByte (CR before LF dropped, blank lines skipped, a last line with no LF kept) — see NDJSON S2 — nish/json-lines, records found serially and worked in parallel
        status: pending
      - id: s2-map
        content: Add the parallel per-record entry points to std/json-lines.ts in the API settled at pickup — see NDJSON S2 — nish/json-lines, records found serially and worked in parallel
        status: pending
      - id: s2-tests
        content: Add tests/link/std_json_lines, parallel against serial at 1, 2 and 8 threads, with a malformed line, CRLF, blank lines and an empty or unterminated last line — see NDJSON S2 — nish/json-lines, records found serially and worked in parallel
        status: pending
      - id: s2-docs
        content: Write the doc comments, the std/README.md row, the guide page and its scalar.config.json route, the docs/security/json.md scope row, and regenerate docs/reference and the goldens — see NDJSON S2 — nish/json-lines, records found serially and worked in parallel
        status: pending
  - id: s3-bench
    title: NDJSON S3 — the par-json-lines bench
    goal: A bench/par-json-lines.ts program in the data-parallel harness decodes a generated NDJSON corpus serially (seq) and with nish/json-lines (par), both printing the same checksum, and docs/BENCHMARKS.md gains its row with the noise band and the commit main can reach.
    verification: npm run build && node bench/run.mjs --only par-json-lines --validate && npm run check && npm run lint && node docs/check-links.mjs
    todos:
      - id: s3-program
        content: Add bench/par-json-lines.ts and register it in bench/run.mjs beside par-alloc, with its row in bench/README.md — see NDJSON S3 — the par-json-lines bench
        status: pending
      - id: s3-record
        content: Run the harness and add the par-json-lines row to docs/BENCHMARKS.md, naming the commit and the band, each figure recomputed from the printed run — see NDJSON S3 — the par-json-lines bench
        status: pending
---

# Parallel NDJSON (plan)

## Context

NDJSON (one JSON value per line) is the shape of logs, exports and event streams, and it divides cleanly: find the newlines, then each record is independent. Until #3047 and #3129 merged, a `parallelFrom` body or a `scope().spawn` task that built a [`JsonTokenizer`](../../std/json-tokenizer.ts) or `JsonDecoder` over its caller's bytes was refused (NL2345, NL2352). It now compiles: [`tests/link/par_json_tokenizer`](../../tests/link/par_json_tokenizer), [`par_json_decode`](../../tests/link/par_json_decode) and [`thread_task_json_decode`](../../tests/link/thread_task_json_decode) show it.

What exists to build on:

- [`std/bytes.ts`](../../std/bytes.ts) has no byte search (it has `skipBlank`, `skipDigits`, `skipJsonText`, `skipJsonPlain`, `copyBytes`).
- [`std/text.ts`](../../std/text.ts) `splitLines` already scans sixteen bytes at a time with `nish:simd`, with a length test that proves each load's lanes in range; [`tests/link/std_text_split_lines_simd`](../../tests/link/std_text_split_lines_simd) checks it against a scalar twin. That is the model for S1.
- A guarded `nish:simd` access counts as a proven panic site ([`tests/link/simd_deny_panics_guarded`](../../tests/link/simd_deny_panics_guarded)), so a `std/` kernel stays callable under `--deny-panics`.
- [`std/threads.ts`](../../std/threads.ts) `parallelFrom(n, (i) => …)` answers an array of what each body returns. A body writes nothing its caller can see and answers numbers; what it allocates is released after each element.
- The data-parallel bench harness ([`bench/README.md`](../../bench/README.md) → "Data parallelism") runs one binary as `seq` and `par`, requires equal checksums, and times them interleaved with a band.

## Approach

- Spans are found serially. A newline search is memory-bound and one lane-wise pass over the buffer is a small fraction of tokenizing it; splitting the search itself across threads would need a merge of partial spans for no measured gain. S3 measures the split so the claim is checked, not assumed.
- Each record is worked in a `parallelFrom` body, so the module inherits the checker's proof that no body writes shared memory; the module adds no `unsafe` and no new builtin.
- `wasm32` runs `parallelFrom` on one thread; the module must give the same answers there, so the link tests run under the wasm sidecar as well as natively.

## NDJSON S1 — indexOfByte, a lane-wise byte search in std/bytes.ts

**Owns:** [`std/bytes.ts`](../../std/bytes.ts), the new `tests/link/std_bytes_index_of_byte_simd/`, every pinned `std/bytes.ts:LINE:COL` site and `"module":"std/bytes.ts"` line in `tests/` and `docs/`, its `docs/reference/` page, `tests/self/goldens/checked/`, and the `examples/break-web` build if `game.ts` reaches `std/bytes.ts`.

```ts
/**
 * The index of the first `byte` in `b[from, to)`, or -1 when there is none.
 * `from` and `to` are clamped into `[0, b.length]`; an empty range answers -1.
 */
export function indexOfByte(b: u8[], byte: u8, from: i32, to: i32): i32
```

- The body splats `byte`, compares sixteen lanes at a time, and finds the first set lane from the mask, as `splitLines` does; the tail under sixteen bytes is scalar.
- Every load is guarded by a length test `src/bounds.ts` proves, so the function has no unproven panic site: a `--deny-panics` caller compiles.
- Tests: `tests/link/std_bytes_index_of_byte_simd` compares it with a scalar loop at every `from`/`to` pair over buffers of length 0, 1, 15, 16, 17, 31, 32, 33 and 1,000, with the byte at each position and absent; a `--deny-panics` caller; `from > to`, negative `from` and `to` past the end.
- Adding lines to `std/bytes.ts` moves its pins: grep `std/bytes.ts:[0-9]` and `"module":"std/bytes.ts"` across `tests/` and `docs/`, and regenerate (`--update-link-goldens` for `expected.panics`).
- Record the kernel's instruction count if a bench reaches it (`bench/instructions.json`); S1 raises no existing row.

## NDJSON S2 — nish/json-lines, records found serially and worked in parallel

**Owns:** the new `std/json-lines.ts`, `tests/link/std_json_lines/`, its `std/README.md` row, a new guide page under [`docs/guide/using-nish/`](../../docs/guide/using-nish/) and its route in `scalar.config.json`, `docs/reference/`, the `std/json-lines.ts` scope row in [`docs/security/json.md`](../../docs/security/json.md) and its count in [`docs/security/README.md`](../../docs/security/README.md), and the goldens. Depends on S1.

- `jsonLineSpans(src: u8[]): i32[]` answers offset/length pairs, found with `indexOfByte(src, 10, …)`: a CR before the LF is dropped from the record, a line of only blanks is skipped, a last line without an LF is kept.
- The parallel entry points take the spans and run one record per `parallelFrom` element, each building its own `JsonTokenizer` or `JsonDecoder` over the caller's `src`.
- A malformed record answers its `JSON_TOK_ERR_*` or `JSON_DECODE_*` code for that line; it never stops the others, and no input panics.
- Untrusted input: the module joins [`docs/security/json.md`](../../docs/security/json.md)'s scope (`node scripts/security-scope.mjs` refuses a `std/` file no record names). Any limit it adds (a cap on records, a per-record `JsonLimits`) gets a row citing the check that fails without it.
- Tests: `tests/link/std_json_lines` runs the same corpus with `NISH_NUM_THREADS` at 1, 2 and 8 and compares every per-record answer with a serial loop's: valid records, a malformed one in the middle, CRLF endings, blank lines, an empty last line and an unterminated last line.

### Decision needed

A `parallelFrom` body may answer only numbers, so the surface is a choice the owner makes at pickup:

- **(Recommended) spans plus a number map.** `jsonLineSpans(src)`, then `jsonLinesMap(src, spans, f)` where `f(src, off, len)` answers a number per record (the caller builds its own tokenizer or decoder inside `f`), plus a typed helper that decodes each record into caller-owned number columns with a per-line error code array. Smallest surface; the caller keeps full control of what each record yields.
- **A fixed decode only.** `jsonLinesDecode(src, columns, codes)` for one schema shape, and no general map. Simpler to call; any other per-record work needs a new entry point.
- **Spans only.** Ship `jsonLineSpans` and document the `parallelFrom` pattern in the guide; no parallel entry point in `std/`.

If skipped, build the recommended one.

## NDJSON S3 — the par-json-lines bench

**Owns:** the new `bench/par-json-lines.ts`, its entry in [`bench/run.mjs`](../../bench/run.mjs) beside `par-alloc`, its row in [`bench/README.md`](../../bench/README.md)'s data-parallelism table, and its row in [`docs/BENCHMARKS.md`](../../docs/BENCHMARKS.md). Depends on S2.

- One binary: `seq` decodes every record of a generated corpus (a fixed seed, a few hundred thousand records of mixed widths) in a loop; `par` does the same through `nish/json-lines`. Both print the same checksum, which the harness requires.
- The row records the loop's time, the parallel time at the harness's thread count, the ratio and its band, the peak memory of both, and the commit `main` can reach (the PR's squash commit, never a branch commit).
- Each figure the row or any prose quotes is recomputed from the printed run; a gain is claimed only outside the band.

## Out of scope

- A parallel newline search (see Approach); revisit only if S3 shows the serial pass is a large share of the time.
- Streaming input that arrives in pieces (records split across reads); the module works on a buffer that holds whole records.
- Answering strings or objects from a parallel body; the checker allows numbers only, and changing that is a language change.
- A `JsonDocument`-per-record path (`std/json-value.ts`).

## Verification

- Each stage's `verification` line, run bare with its exit status read.
- `node tests/run.js wasi` (with `WASI_SYSROOT=/usr`) for S1 and S2, since both touch `std/`; a local run without wasm32 builtins leaves it to CI's shards.
- CI: every `test (…, shard N/9)` row green on the head, each shard's skip count compared with `main`'s.
- Acceptance for the plan: parallel answers equal serial answers record for record at 1, 2 and 8 threads; a `--deny-panics` caller of `indexOfByte` and of `jsonLineSpans` compiles; the bench row shows the ratio with its band; every test the docs cite exists.
