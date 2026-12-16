---
name: Parallel NDJSON — a byte search kernel, nish/json-lines and its bench
overview: Newline-delimited JSON can be tokenized or decoded one record per thread now that a parallelFrom body may build a JsonTokenizer or JsonDecoder over its caller's bytes, since the checker learned per-field ownership in amritk/nish PRs 3047 and 3129. Add a lane-wise indexOfByte to std/bytes.ts, a nish/json-lines module that finds record spans serially and works on each record in parallel, and a seq/par bench that shows what that buys.
priority: -50
issue: 3162
stages:
  - id: s1-index-of-byte
    title: NDJSON S1 — indexOfByte, a lane-wise byte search in std/bytes.ts
    goal: std/bytes.ts exports indexOfByte(b, byte, from, to), comparing sixteen bytes at a time with nish:simd behind length guards src/bounds.ts proves, answering the first index of byte in [from, to) or -1, callable under --deny-panics, with its instruction count pinned by a counted program.
    verification: npm run build && node tests/run.js std_bytes_index_of_byte && node tests/run.js std_bytes && node tests/run.js performance && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check && node bench/run.mjs --instructions --check
    issue: 3163
    todos:
      - id: s1-kernel
        content: Add indexOfByte as an export const at the end of std/bytes.ts, lane-wise with guarded loads and a scalar tail, from and to clamped into the array — see NDJSON S1 — indexOfByte, a lane-wise byte search in std/bytes.ts
        status: pending
      - id: s1-twin
        content: Add tests/link/std_bytes_index_of_byte_simd comparing indexOfByte with a scalar loop at every from/to pair over the edge lengths — see NDJSON S1 — indexOfByte, a lane-wise byte search in std/bytes.ts
        status: pending
      - id: s1-deny
        content: Add tests/link/std_bytes_index_of_byte_deny_panics, a caller built with --deny-panics that compiles and runs — see NDJSON S1 — indexOfByte, a lane-wise byte search in std/bytes.ts
        status: pending
      - id: s1-count
        content: Add the counted program bench/std-bytes-index-of-byte.ts with its .args, its row in bench/run.mjs, and its bench/instructions.json row from --instructions --update — see NDJSON S1 — indexOfByte, a lane-wise byte search in std/bytes.ts
        status: pending
      - id: s1-regen
        content: Regenerate the goldens, docs/reference and (if game.ts reaches std/bytes.ts) the break-web build, and add nish-cmp DECLARED entries for any corpus program whose IR moves — see NDJSON S1 — indexOfByte, a lane-wise byte search in std/bytes.ts
        status: pending
  - id: s2-json-lines
    title: NDJSON S2 — nish/json-lines, records found serially and worked in parallel
    goal: std/json-lines.ts finds each record's span with indexOfByte (jsonLineSpans) and tokenizes the records with parallelFrom (jsonLinesCheck), answering per-line codes equal to a serial loop's at 1, 2 and 8 threads, with its guide page showing the caller-side parallel decode pattern, its reference page and its security scope row.
    verification: npm run build && node tests/run.js par_json_lines && node tests/run.js json_lines && node tests/run.js std_json && node tests/run.js guide && node tests/run.js performance && WASI_SYSROOT=/usr node tests/run.js wasi && node scripts/security-scope.mjs && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check && node bench/run.mjs --instructions --check && node examples/break-web/build.mjs --check
    issue: 3164
    todos:
      - id: s2-module
        content: Add std/json-lines.ts and the json-lines entry in the module list of src/std-modules.ts — see NDJSON S2 — nish/json-lines, records found serially and worked in parallel
        status: pending
      - id: s2-spans
        content: Add jsonLineSpans to std/json-lines.ts, the serial span finder over indexOfByte (CR before LF dropped, blank lines skipped, a last line with no LF kept) — see NDJSON S2 — nish/json-lines, records found serially and worked in parallel
        status: pending
      - id: s2-map
        content: Add jsonLinesCheck(src, spans) to std/json-lines.ts, tokenizing each record in a parallelFrom body and answering one code per line (0 or its JSON_TOK_ERR_*), the API settled at pickup — see NDJSON S2 — nish/json-lines, records found serially and worked in parallel
        status: pending
      - id: s2-par-test
        content: Add tests/link/par_json_lines, parallel against serial over a corpus long enough to divide, with a malformed line, CRLF, blank lines and an empty or unterminated last line — see NDJSON S2 — nish/json-lines, records found serially and worked in parallel
        status: pending
      - id: s2-deny
        content: Add tests/link/std_json_lines_deny_panics, a --deny-panics caller of jsonLineSpans — see NDJSON S2 — nish/json-lines, records found serially and worked in parallel
        status: pending
      - id: s2-wasi
        content: Add par_json_lines to the tests/run.js programs built as --profile wasi modules, answering as natively — see NDJSON S2 — nish/json-lines, records found serially and worked in parallel
        status: pending
      - id: s2-count
        content: Add the counted program bench/std-json-lines.ts so the instruction-coverage check reaches std/json-lines.ts, with its bench/run.mjs and bench/instructions.json rows — see NDJSON S2 — nish/json-lines, records found serially and worked in parallel
        status: pending
      - id: s2-security
        content: Add std/json-lines.ts to the scope of docs/security/json.md and its count in docs/security/README.md, each limit row citing the check that fails without it — see NDJSON S2 — nish/json-lines, records found serially and worked in parallel
        status: pending
      - id: s2-guide
        content: Write the guide page under docs/guide/using-nish/ with its scalar.config.json route, and the std/README.md row — see NDJSON S2 — nish/json-lines, records found serially and worked in parallel
        status: pending
      - id: s2-regen
        content: Write every doc comment, regenerate docs/reference and the goldens, and add nish-cmp DECLARED entries for corpus programs whose IR moves — see NDJSON S2 — nish/json-lines, records found serially and worked in parallel
        status: pending
  - id: s3-bench
    title: NDJSON S3 — the par-json-lines bench
    goal: A bench/par-json-lines.ts program in the data-parallel harness decodes a generated NDJSON corpus serially (seq) and with nish/json-lines (par), both printing the same checksum, and the Data parallelism table of docs/BENCHMARKS.md gains its row with the band and a commit main can reach.
    verification: npm run build && node bench/run.mjs --only par-json-lines --validate && node tests/run.js par-json-lines && npm run check && npm run lint && node docs/check-links.mjs
    issue: 3165
    todos:
      - id: s3-program
        content: Add bench/par-json-lines.ts and register it in bench/run.mjs beside par-alloc and in bench/README.md's data-parallelism table — see NDJSON S3 — the par-json-lines bench
        status: pending
      - id: s3-wiring
        content: Add par-json-lines to the tests/run.js lists that enumerate the data-parallel programs and to the tests/nish-cmp.js lists that name par-alloc, and regenerate its golden — see NDJSON S3 — the par-json-lines bench
        status: pending
      - id: s3-record
        content: Run node bench/run.mjs --only par and commit the rewritten Data parallelism tables of docs/BENCHMARKS.md, each quoted figure recomputed from the printed run — see NDJSON S3 — the par-json-lines bench
        status: pending
---

# Parallel NDJSON (plan)

**Shared (append-only):** `tests/run.js`, `tests/nish-cmp.js`, `bench/run.mjs`, `bench/instructions.json`, `std/README.md`, `docs/guide/using-nish/standard-library.md`, `tests/std-panics.json`, `docs/reference/**`, `scalar.config.json`, `tests/self/goldens/checked/**`. The stages run as a chain (S1 → S2 → S3), so no two of them edit one of these at the same time.

## Context

NDJSON (one JSON value per line) is the shape of logs, exports and event streams, and it divides cleanly: find the newlines, then each record is independent. Until #3047 and #3129 merged, a `parallelFrom` body or a `scope().spawn` task that built a [`JsonTokenizer`](../../std/json-tokenizer.ts) or `JsonDecoder` over its caller's bytes was refused (NL2345, NL2352). It now compiles: [`tests/link/par_json_tokenizer`](../../tests/link/par_json_tokenizer), [`par_json_decode`](../../tests/link/par_json_decode) and [`thread_task_json_decode`](../../tests/link/thread_task_json_decode) show it.

What exists to build on:

- [`std/bytes.ts`](../../std/bytes.ts) has no byte search (it has `skipBlank`, `skipDigits`, `skipJsonText`, `skipJsonPlain`, `copyBytes`). Its exports are written `export const f = (…) => …`.
- [`std/text.ts`](../../std/text.ts) `splitLines` fills a 4,096-entry flag buffer per chunk and compares it sixteen lanes at a time, each load behind a length test `src/bounds.ts` proves; [`tests/link/std_text_split_lines_simd`](../../tests/link/std_text_split_lines_simd) checks it against a scalar twin. Its guarded-load pattern is the model for S1; S1 compares the bytes themselves, since its input is already a `u8[]`.
- A guarded `nish:simd` access counts as a proven panic site ([`tests/link/simd_deny_panics_guarded`](../../tests/link/simd_deny_panics_guarded)), so a `std/` kernel stays callable under `--deny-panics`.
- [`std/threads.ts`](../../std/threads.ts) `parallelFrom(n, (i) => …)` answers an array of what each body returns, dividing only when the length is worth it. A body writes nothing its caller can see and answers numbers; what it allocates is released after each element. `nish/threads` itself keeps panic sites no proof removes yet, so its callers build with `--allow-panics` ([threads guide](../../docs/guide/using-nish/threads.md)).
- `tests/run.js` reruns every `tests/link` case named `thread_*` or `par_*` at 1, 2 and 8 threads; a link case cannot set its own thread count.
- The data-parallel bench harness ([`bench/README.md`](../../bench/README.md) → "Data parallelism") runs one binary as `seq` and `par`, requires equal checksums, and times them interleaved with a band.
- Every `std/` module is reached by a program `node bench/run.mjs --instructions` counts, or listed in `bench/instructions-exempt.txt`, which only shrinks: a new module needs a counted program.

## Approach

- Spans are found serially. A newline search is memory-bound and one lane-wise pass over the buffer is a small fraction of tokenizing it; splitting the search itself across threads would need a merge of partial spans for no measured gain. S3 measures it, so the claim is checked, not assumed.
- Each record is worked in a `parallelFrom` body, so the module inherits the checker's proof that no body writes shared memory; it adds no `unsafe` and no builtin.
- `wasm32` runs `parallelFrom`'s chunks serially ([`docs/LANGUAGE.md`](../../docs/LANGUAGE.md)); the module must answer the same there, so its link test also runs as a `--profile wasi` module.
- [WP65 S1](https://github.com/amritk/nish/issues/1629) plans the same `indexOfByte(b, byte, from, to)` through `memchr`. S1 here ships it lane-wise with that exact signature, and WP65 S1 keeps the signature and may change the body. That stage is open, unclaimed and not in progress (checked 2026-12-16).
- `indexOfByte` goes at the end of `std/bytes.ts` (1,241 lines; the highest pinned line is 1,237), so no existing `std/bytes.ts:LINE:COL` pin moves; [`std-panics-closed-world.plan.md`](std-panics-closed-world.plan.md) and [`examples-strict.plan.md`](examples-strict.plan.md) pin lines in that file and keep their numbers.
- The parallel entry points inherit `nish/threads`' `--allow-panics`; the `--deny-panics` claim is for `indexOfByte` and `jsonLineSpans`, which are serial.

## NDJSON S1 — indexOfByte, a lane-wise byte search in std/bytes.ts

**Owns:** [`std/bytes.ts`](../../std/bytes.ts) (an addition at its end), the new `tests/link/std_bytes_index_of_byte_simd/` and `tests/link/std_bytes_index_of_byte_deny_panics/`, the new counted program `bench/std-bytes-index-of-byte.ts` with its `.args`, its rows in [`bench/run.mjs`](../../bench/run.mjs) and [`bench/instructions.json`](../../bench/instructions.json), its `docs/reference/` page, the `bytes.ts` row of [`std/README.md`](../../std/README.md) and the `nish/bytes` lines of [`docs/guide/using-nish/standard-library.md`](../../docs/guide/using-nish/standard-library.md), `tests/std-panics.json` if its `std/bytes.ts` count moves, and `tests/self/goldens/checked/`. `examples/break-web/game.ts` does not reach `std/bytes.ts` (checked 2026-12-16), so the break-web build does not move.

```ts
/**
 * The index of the first `byte` in `b[from, to)`, or -1 when there is none.
 * `from` and `to` are clamped into `[0, b.length]`; an empty range answers -1.
 * @param b the bytes to search
 * @param byte the byte to find
 * @param from the first index searched
 * @param to one past the last index searched
 * @returns the index of the first match, or -1
 */
export const indexOfByte = (b: u8[], byte: u8, from: i32, to: i32): i32 => …
```

- The body splats `byte`, compares sixteen bytes of `b` at a time and finds the first set lane from the mask; the tail under sixteen bytes is scalar. Every load sits behind a length test `src/bounds.ts` proves, so the function has no unproven panic site.
- `tests/link/std_bytes_index_of_byte_simd` compares it with a scalar loop at every `from`/`to` pair over buffers of length 0, 1, 15, 16, 17, 31, 32, 33 and 1,000, with the byte at each position and absent, plus `from > to`, a negative `from` and a `to` past the end.
- `tests/link/std_bytes_index_of_byte_deny_panics` is a caller built with `--deny-panics` that compiles and prints its answers.
- The counted program `bench/std-bytes-index-of-byte.ts` searches a fixed buffer many times, so `bench/instructions.json` pins the kernel's count; no existing row rises.
- Check after the change that no `std/bytes.ts:[0-9]` or `"module":"std/bytes.ts"` pin in `tests/` or `docs/` moved; if one did, regenerate it (`--update-link-goldens` for `expected.panics`).

## NDJSON S2 — nish/json-lines, records found serially and worked in parallel

**Owns:** the new `std/json-lines.ts`, the `json-lines` entry in [`src/std-modules.ts`](../../src/std-modules.ts), the new `tests/link/par_json_lines/` and `tests/link/std_json_lines_deny_panics/`, its line in the `--profile wasi` programs of `tests/run.js`, the new counted program `bench/std-json-lines.ts` with its rows, its `std/README.md` row, a new guide page under [`docs/guide/using-nish/`](../../docs/guide/using-nish/) and its route in `scalar.config.json`, its row and section in [`docs/guide/using-nish/standard-library.md`](../../docs/guide/using-nish/standard-library.md), the module's entry in [`tests/std-panics.json`](../../tests/std-panics.json) if it keeps a panic site, `docs/reference/`, the `std/json-lines.ts` scope row in [`docs/security/json.md`](../../docs/security/json.md) and its count in [`docs/security/README.md`](../../docs/security/README.md), the goldens, and any `tests/nish-cmp.js` `DECLARED` entries. Depends on S1.

- `src/std-modules.ts` is a `src/` change, so this stage also runs `node tests/run.js performance` and the `wasi` section before it pushes; the entry is a string in a literal list and uses no new construct.
- `jsonLineSpans(src: u8[]): i32[]` answers offset/length pairs, found with `indexOfByte(src, 10, …)`: a CR before the LF is dropped from the record, a line of only blanks is skipped, a last line without an LF is kept.
- `jsonLinesCheck` takes the spans and runs one record per `parallelFrom` element, each building its own `JsonTokenizer` over the caller's `src`. A malformed record answers its `JSON_TOK_ERR_*` code for that line and never stops the others; no input panics.
- Untrusted input: the module joins `docs/security/json.md`'s scope (lines 28–37). `scripts/security-scope.mjs` walks only `std/net`, `std/crypto`, `runtime/*.c` and a few host files, so nothing enforces this row; it is still required by the record's rules. Any limit it adds (a cap on records, a per-record `JsonLimits`) gets a row citing the check that fails without it.
- `tests/link/par_json_lines` compares every per-line code (and, through the caller-side pattern, a decoded number per record) with a serial loop's over a corpus long enough that `parallelFrom` divides it (several times its grain), holding valid records, a malformed one in the middle, CRLF endings, blank lines, an empty last line and an unterminated last line. Its `par_` name makes `tests/run.js` rerun it at 1, 2 and 8 threads.
- `tests/link/std_json_lines_deny_panics` builds a caller of `jsonLineSpans` with `--deny-panics`.
- `bench/std-json-lines.ts` is a counted program over the serial path at one thread, so the instruction-coverage check reaches the module without an exemption line.

### Decided at pickup

**Decision (owner, via /feature, 2026-12-16), recorded on #3164:** spans, a parallel check and a documented pattern.

- `jsonLineSpans(src)` finds the spans serially.
- `jsonLinesCheck(src, spans): i32[]` tokenizes each record in a `parallelFrom` body and answers one code per line, `0` or that line's `JSON_TOK_ERR_*`.
- The guide page shows a caller writing its own `parallelFrom` over the spans with a top-level decode function, as [`tests/link/par_json_decode`](../../tests/link/par_json_decode) does.
- There is no generic `jsonLinesMap(src, spans, f)`. A `parallelFrom` arrow that calls a function parameter of its enclosing function is refused with NL2587 ([`docs/LANGUAGE.md`](../../docs/LANGUAGE.md), [`tests/cases/reject_fnarg_capture_function_param.ts`](../../tests/cases/reject_fnarg_capture_function_param.ts)), so the plan's earlier recommendation cannot compile.
- The guide page's example and S3's `par` side are both that caller-side pattern.

## NDJSON S3 — the par-json-lines bench

**Owns:** the new `bench/par-json-lines.ts`, its entry in [`bench/run.mjs`](../../bench/run.mjs) beside `par-alloc`, its row in [`bench/README.md`](../../bench/README.md)'s data-parallelism table, any `tests/run.js` list that names the data-parallel programs (the `par-compute=4096,par-alloc=4096,…` line near 14049 is a harness self-test's `--n`; add the program where that test enumerates them), its entries in the `tests/nish-cmp.js` lists that name `bench/par-alloc.ts`, its golden under `tests/self/goldens/checked/bench/`, and the Data parallelism tables, the Checksums row and the Commands lines of [`docs/BENCHMARKS.md`](../../docs/BENCHMARKS.md). Depends on S2.

- One binary: `seq` decodes every record of a generated corpus (a fixed seed, a few hundred thousand records of mixed widths) in a loop; `par` does the same through `nish/json-lines`. Both print the same checksum, which the harness requires.
- The tables are rewritten only by a run of every data-parallel kernel: `node bench/run.mjs --only par`. The row records the loop's time, the parallel time at the harness's thread count, the ratio and its band, the peak memory of both, and the commit `main` can reach (the `main` commit the branch grew from, as the harness stamps it).
- Each figure the row or any prose quotes is recomputed from the printed run; a gain is claimed only outside the band.

## Out of scope

- A parallel newline search (see Approach); revisit only if S3 shows the serial pass is a large share of the time.
- Streaming input that arrives in pieces (records split across reads); the module works on a buffer that holds whole records.
- Answering strings or objects from a parallel body; the checker allows numbers only, and changing that is a language change.
- A `JsonDocument`-per-record path (`std/json-value.ts`).
- Making `nish/threads` callable under `--deny-panics`.

## Verification

- Each stage's `verification` line, run bare with its exit status read.
- S1 and S2 touch `std/`: `WASI_SYSROOT=/usr node tests/run.js wasi`; a container without wasm32 builtins leaves it to CI's shards and says so in the PR body.
- CI: every `test (…, shard N/9)` row green on the head, each shard's skip count compared with `main`'s.
- Acceptance for the plan: parallel answers equal serial answers record for record at 1, 2 and 8 threads; a `--deny-panics` caller of `indexOfByte` and of `jsonLineSpans` compiles; the bench row shows the ratio with its band; every test the docs cite exists.
