---
name: WP84 — std panic-free for std/compress
overview: std/compress holds 550 distinct unproven, non-OOM, non-call, non-unchecked panic sites as of 071ed014 (compress/checksum 27, compress/zlib 22, compress/gzip 103, compress/deflate 398); deflate alone has 322 overflow sites on bit-buffer and window arithmetic. This package removes or proves them - a corrupt or truncated stream is a Result, and the bit and window arithmetic gets bounds the compiler proves. Its first todo adds deflate and inflate instruction-count benches, baselined before any site changes; no PR may raise a count. S3, from the owner's decision on #2219, replaces the u32-cast wrapping sums, masks and loop caps S2 left in deflate.ts with sums the compiler proves or with an error result; S4 fixes the compression guide's stale wording.
priority: 210
labels: [ready]
issue: 2151
stages:
  - id: s1-wrappers
    title: WP84 S1 — checksum, zlib and gzip
    goal: The checksum and container sites are cleared; the deflate and inflate benches land first and are baselined. Waits for WP96 S1 (#2500) for the caller contract sites of `GzipDecompressor.decompress`, `GzipReader.constructor`.
    verification: node tests/run.js std-panics && node tests/run.js instructions && node tests/run.js performance && node tests/run.js compress && node tests/run.js link && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check && node tests/nish-cmp.js
    issue: 2152
    todos:
      - id: s1-bench
        content: Add instruction-count programs to bench/instructions.json (see bench/README.md, Instruction counts, and bench/run.mjs) that call the functions this package changes - deflate and inflate of a fixed corpus buffer, crc32 and adler32, a gzip round trip; baseline them on CI's runner before any site is changed, and take every count from CI's table, never a local run — see WP84 S1
        status: pending
      - id: s1-fix
        content: 'Remove or prove every site in std/compress/checksum.ts, std/compress/zlib.ts, std/compress/gzip.ts the way #2103 did (no nish:unsafe, no made-up-value guards, a Result where the failure is real, a proof where unreachable) — see WP84 S1'
        status: pending
      - id: s1-pins
        content: Regenerate the pinned std line numbers, the checked goldens and docs/reference, and add the nish-cmp DECLARED and file exit entries the PR's IR moves need — see WP84 S1
        status: pending
      - id: s1-ratchet
        content: Lower tests/std-panics.json to the new exact per-module counts and lower each instruction count that fell to CI's figure, with the before and after table in the PR body — see WP84 S1
        status: pending
  - id: s2-deflate
    title: WP84 S2 — deflate and inflate
    goal: deflate.ts is cleared without raising the deflate or inflate count. Waits for WP96 S1 (#2500) for the caller contract sites of `Deflater.constructor`.
    verification: node tests/run.js std-panics && node tests/run.js instructions && node tests/run.js performance && node tests/run.js compress && node tests/run.js link && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check && node tests/nish-cmp.js
    issue: 2153
    todos:
      - id: s2-fix
        content: 'Remove or prove every site in std/compress/deflate.ts the way #2103 did (no nish:unsafe, no made-up-value guards, a Result where the failure is real, a proof where unreachable) — see WP84 S2'
        status: pending
      - id: s2-pins
        content: Regenerate the pinned std line numbers, the checked goldens and docs/reference, and add the nish-cmp DECLARED and file exit entries the PR's IR moves need — see WP84 S2
        status: pending
      - id: s2-ratchet
        content: Lower tests/std-panics.json to the new exact per-module counts and lower each instruction count that fell to CI's figure, with the before and after table in the PR body — see WP84 S2
        status: pending
  - id: s3-checked-sums
    title: WP84 S3 — deflate, checked sums instead of wrapping ones
    goal: Every u32-cast wrapping sum, assumed-maximum mask and silent loop cap in deflate.ts is gone; each is a sum src/bounds.ts proves or a negative error code, and no instruction count rises.
    verification: node tests/run.js std-panics && node tests/run.js instructions && node tests/run.js performance && node tests/run.js compress && node tests/run.js link && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check && node tests/nish-cmp.js
    issue: 2285
    todos:
      - id: s3-inventory
        content: List every toU32 use, mask and loop cap in std/compress/deflate.ts at the stage's base with its function, its kind (wrapping sum, assumed-maximum mask, loop cap, or a genuine unsigned operation) and whether corrupt, truncated or oversized input can reach it; the table goes in the PR body — see WP84 S3
        status: pending
      - id: s3-check
        content: Add a tests/run.js std-panics check that fails on any u32-cast wrapping sum in std/compress/*.ts, multi-line and any spacing included, with a listed reason for each kept genuine unsigned operation and a self-test that feeds it a missed site — see WP84 S3
        status: pending
      - id: s3-fix
        content: Replace every wrapping sum, mask and loop cap in std/compress/deflate.ts with an i32 sum src/bounds.ts proves (only where it cannot overflow) or a negative DEFLATE_ERR code where input can reach it, adding no panic site and raising no bench/instructions.json count — see WP84 S3
        status: pending
      - id: s3-tests
        content: Add a tests/run.js compress check per new error path, a corrupt, truncated or oversized input that reached a former wrap answering its code, and repeat the 16,304-stream corrupt and truncated sweep of gzip, zlib and raw inflate with its result in the PR body — see WP84 S3
        status: pending
      - id: s3-record
        content: Record the wrapping-sum finding in docs/security/compress.md as fixed, citing the checks that fail without each guard, and update its row in docs/security/README.md — see WP84 S3
        status: pending
      - id: s3-pins
        content: Regenerate the pinned std line numbers, the checked goldens and docs/reference, and add the nish-cmp DECLARED and file exit entries the PR's IR moves need — see WP84 S3
        status: pending
      - id: s3-ratchet
        content: Lower tests/std-panics.json to the new exact counts and each instruction count that fell to CI's figure, with the before and after table and the criterion 5 verdict in the PR body — see WP84 S3
        status: pending
  - id: s4-guide
    title: WP84 S4 — compression guide wording
    goal: docs/guide/using-nish/compression.md states what gzip keeps today and that compressBound and deflateBound answer -1 past their largest n.
    verification: node tests/run.js guide && node tests/run.js performance && node docs/check-links.mjs && npm run lint
    issue: 2286
    todos:
      - id: s4-wording
        content: Rewrite the gzip panic sentence at docs/guide/using-nish/compression.md:17 and the allow-panics reasons at :29, :95 and :132 to say gzip keeps only its contract panics, as deflate does — see WP84 S4
        status: pending
      - id: s4-bounds
        content: State in docs/guide/using-nish/compression.md, by the compressBound example at :46 and :58, that compressBound answers -1 past 2,146,664,726 and deflateBound past 2,146,664,744, and what a caller does then — see WP84 S4
        status: pending
  - id: s5-streaming-sweep
    title: WP84 S5 — a committed sweep of the streaming decoders at main's head
    goal: A tests/link case sweeps GzipReader, Inflater, ZlibDecompressor and GzipDecompressor's streaming paths with truncations and corruptions at main's head and pins its counts, closing acceptance criterion 2; the oversized-input guards stay COMP-21's recorded open finding.
    issue: 2331
    verification: node tests/run.js link && node tests/run.js compress && node tests/nish-cmp.js && npm run lint && node docs/check-links.mjs
    todos:
      - id: s5-sweep-case
        content: Add tests/link/std_compress_stream_sweep driving GzipReader and Inflater chunk by chunk over truncated and corrupted streams, pinning wrong 0, truncated-accepted 0 and a hash of the return codes — see WP84 S5
        status: pending
      - id: s5-record
        content: Cite the new case in docs/security/compress.md COMP-6, COMP-7 and COMP-21, keeping the oversized guards as untested — see WP84 S5
        status: pending
  - id: s6-gzip-raise
    title: WP84 S6 — gzip's declared instruction raise, the BAD_CALL arm and the Inflater.inflate doc
    goal: 'The std-compress-gzip raise #2460 recorded is brought back to its base or re-measured with a reason, HttpBodyDecoder''s DEFLATE_ERR_WINDOW to HTTP_DECODE_BAD_CALL arm has a check that fails without it, and Inflater.inflate''s doc comment states what it answers.'
    after: [s5-streaming-sweep]
    verification: node tests/run.js std-panics && node tests/run.js instructions && node tests/run.js performance && node tests/run.js compress && node tests/run.js link && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check && node tests/nish-cmp.js && node bench/run.mjs --instructions --check && node scripts/instruction-raises.mjs && WASI_SYSROOT=/usr node tests/run.js wasi && NISH=build/nish bash docs/cookbook/regen.sh --check
    issue: 2655
    todos:
      - id: s6-raise
        content: Bring std-compress-gzip in bench/instructions.json back toward 162136060 by teaching the prover the window tests in Crc32.ofRange and inflateAll, or re-measure and keep the raises entry with its reason — see WP84 S6
        status: pending
      - id: s6-bad-call
        content: Add a tests/run.js check or tests/link case that reaches HTTP_DECODE_BAD_CALL from DEFLATE_ERR_WINDOW in std/net/http-compress.ts — see WP84 S6
        status: pending
      - id: s6-doc
        content: Rewrite Inflater.inflate's doc comment in std/compress/deflate.ts with its error codes and regenerate docs/reference — see WP84 S6
        status: pending
---

# WP84 — std panic-free for std/compress

## Context

std/compress holds 550 distinct unproven, non-OOM, non-call, non-unchecked panic sites as of 071ed014 (compress/checksum 27, compress/zlib 22, compress/gzip 103, compress/deflate 398); deflate alone has 322 overflow sites on bit-buffer and window arithmetic. This package removes or proves them: a corrupt or truncated stream is a Result, and the bit and window arithmetic gets bounds the compiler proves. Its first todo adds deflate and inflate instruction-count benches, baselined before any site changes; no PR may raise a count.

Examples unblocked: none named.

## Rules every stage of this package follows

1. **The panic order is WP80's rule 1** ([wp80-std-panics-examples.plan.md](wp80-std-panics-examples.plan.md)): a compile error where the compiler can know (types, a caller contract, a total call), then a `Result`, and no `misuse` and no `kept` panic. A slice, index, overflow or array-length site is a proof first, and a prover gap stays counted. A wrap is spelled, never cast (`CLAUDE.md`). The compiler work is WP96 (#2499): comparisons against a constant are S1 (#2500), a fault check on a literal config is S2 (#2501). A `u32`-cast wrapping sum (`toI32(toU32(a) + toU32(b))`), or a mask or loop cap no wider than a maximum an invariant assumes (`per[l] & 511`, `depth < 288`), is a made-up-value guard, not a proof: when the invariant breaks it answers a wrong value instead of failing, and the site leaves the panic count without the compiler proving anything. Use a bound `src/bounds.ts` proves only where the sum really cannot overflow; where it can, return a Result (owner's decision on #2219). A wrap that is the intended answer is spelled `wrappingAdd`, `wrappingSub` or `wrappingMul` from `nish:unsafe`, never cast through `u32`.
2. Each PR lowers `tests/std-panics.json` to the new exact counts (`node tests/run.js std-panics` fails on a fall that is not written back).
3. Drop every opt-out the PR makes unneeded: the example's header comment, its `// smoke: args --allow-panics`, the guide markers and their sentences. The stale opt-out check (`node tests/run.js performance`) fails otherwise.
4. Regenerate every pinned `std/<file>.ts:LINE:COL` (`tests/link/*/expected.caps.json`, `tests/wordings/*.err`, `docs/reference/diagnostics/`; grep `std/<file>.ts:[0-9]`), the checked goldens (`node tests/self/goldens.js --update`) and the reference (`node scripts/gen-reference.mjs`).
5. Declare nish-cmp moves: `DECLARED` entries in `tests/nish-cmp.js` for every corpus program whose IR moves, and `file: "exit"` entries for a program that flips between refused and compiled or calls a new `std/` export (the seed refuses it). Run nish-cmp locally with `MAX_ROWS` raised in an uncommitted scratch copy to see every row.
6. Performance must improve as the work goes. A PR that removes a panic site may not raise any count in `bench/instructions.json` (`CLAUDE.md`, "Definition of done"); a count that falls is lowered in that PR. Where a proof needs a slower form, teach the prover instead, as #2303 did for `new Array` lengths and slice ranges; only where that cannot be done is the raise recorded in the file's `raises`, with a measured reason (`node bench/run.mjs --instructions --update --raise <row> --why "..."`; `bench/README.md`, "Raising a baseline"). CI's `lint` job compares every row against the merge-base's file and fails on a raise `raises` does not record. Every new or lowered count is taken from the table CI's runner prints (the instructions check in the bench shard), never from a local cachegrind run, and `bench/instructions.json` is never lowered from a local run. Each PR body shows the before and after table.

## The tier each former kept panic takes

Each function below held an explicit panic the old policy kept as a caller's contract. Under WP80's rule 1 it takes one of these tiers, and none stays as `misuse` or `kept`.

- **caller contract (waits for WP96 S1 (#2500))**, the check stays in the callee as a caller contract: `GzipDecompressor.decompress`, `GzipReader.constructor`, `Deflater.constructor`.
- **Result**, an error code, `null`, `false` or a `Result`: `checksumWindow`, `gzipWindow`, `GzipReader.commit`, `GzipReader.read`, `zlibWindow`, `ZlibDecompressor.decompress`, `deflateWindow`, `Inflater.inflate`.

The types, total, `Result` and proof work starts now; a stage's caller-contract and compile-time-config sites wait for the WP96 stage named in its section.

## Stages

### S1 — checksum, zlib and gzip

The checksum and container sites are cleared; the deflate and inflate benches land first and are baselined.

Sites as of 071ed014 (152): compress/checksum 27, compress/zlib 22, compress/gzip 103. Kinds: overflow 96, index 36, panic 16, divide 2, array-length 2.

Waits for WP96 S1 (#2500) for the caller contract sites of `GzipDecompressor.decompress`, `GzipReader.constructor`.

Explicit panics to fix, not kept (their reasons were internal invariants or unreachable guards, not a contract the doc states): `Crc32.update`, `GzipWriter.write`, `GzipWriter.flush`, `GzipWriter.finish`.

### S2 — deflate and inflate

deflate.ts is cleared without raising the deflate or inflate count.

Sites as of 071ed014 (398): compress/deflate 398. Kinds: overflow 322, index 35, panic 31, range 7, array-length 3.

Waits for WP96 S1 (#2500) for the caller contract sites of `Deflater.constructor`.

Explicit panics to fix, not kept (their reasons were internal invariants or unreachable guards, not a contract the doc states): `deflateMatchLength`, `deflateRoom`, `inflateDouble`, `Deflater.addLiteral`, `Deflater.addMatch`, `Deflater.buildRle`, `Deflater.collectGreedy`, `Deflater.compressRange`, `Deflater.insert`, `Deflater.longest`, `Deflater.writeBlock`, `Deflater.writeSymbols`, `FixedDeflater.compress`, `Inflater.build`, `Inflater.constructor`, `Inflater.fill`, `Inflater.huffman`, `Inflater.readDynamic`, `deflateCanonical`, `deflateLengths`.

## WP84 S3 — deflate, checked sums instead of wrapping ones

Every u32-cast wrapping sum, assumed-maximum mask and silent loop cap in deflate.ts is gone; each is a sum `src/bounds.ts` proves or a negative error code, and no instruction count rises.

**Why.** The owner's decision on #2219 ([comment](https://github.com/amritk/nish/issues/2219#issuecomment-7149155077)) is "Require checked bounds", with "result is much better": where a sum cannot be proven in range, return a Result rather than force a prover-bounded rewrite. S2 (#2217, 659dca57) cleared deflate.ts's overflow sites largely by casting through `u32`, which wraps, so those sites left the panic count without a proof. Rule 1 now names that idiom a made-up-value guard.

**What is there now** (main at 1908baed, the same as 659dca57 for this file):

| measure                                                                     | count                                                                                                       |
| --------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| `toU32(` uses in [`std/compress/deflate.ts`](../../std/compress/deflate.ts) | 167 (31 at 3f5be0d7, before S2)                                                                             |
| `toI32(toU32(` uses                                                         | 119                                                                                                         |
| the two-operand `toI32(toU32(a) + toU32(b))` form, #2219's count            | 113 (1 before S2), e.g. `deflate.ts:997`                                                                    |
| masks and loop caps S2 added, examples                                      | `deflate.ts:688` `while (avail > 0 && depth < 288)`, `deflate.ts:718` `per[limit] = (per[limit] & 511) - 1` |
| `Deflater.bitCount`                                                         | made `u32` in a9abb2a6, "its sums carry no overflow check"                                                  |

The 31 uses from before S2 are genuine unsigned operations (little-endian loads at `deflateLoad32`, hash multiplies by `DEFLATE_HASH_MUL`, `Math.clz32` arguments, bit packing into the `u64` bit buffer). The inventory confirms each one; any that stands in for a proof is replaced too.

**What to do.**

1. **Inventory** every `toU32` use, mask and loop cap at the stage's base: its function, its kind, and whether corrupt, truncated or oversized input reaches it (an `Inflater` path does, and so does a `Deflater` length or window sum that grows with the input; a Huffman-tree sum over the encoder's own counts is bounded by the 288-leaf alphabet). The table goes in the PR body.
2. **The check first.** A `tests/run.js` std-panics check, "std/compress has no u32-cast wrapping sum", scans `std/compress/*.ts` for a `toU32(...)` operand of `+`, `-` or `*` whose result goes back through `toI32`, tolerant of line breaks and spacing. It keeps a list of the genuine unsigned operations, each with its reason (a hash multiply that is meant to wrap, say), and fails on anything else. A self-test feeds it a multi-line missed site and asserts that it fails. Masks and loop caps cannot be matched mechanically. Each one is a row in the inventory table, and the PR body says which line replaced it.
3. **Replace** each site with one of:
   - **A proven `i32` sum,** only where the sum really cannot overflow, and with the bound `src/bounds.ts` reads from a guard or a range the code already has (a window length checked at entry, a code length at most 15, a bit count at most 63). `Deflater.bitCount` goes back to `i32` with its range proven.
   - **An error result** wherever input can reach it. deflate.ts's Result is its negative `DEFLATE_ERR_*` code, which every decoder and `Deflater.compress` already answer; zlib and gzip pass it on. An existing code is used where one fits (`DEFLATE_ERR_HUFFMAN` for an impossible tree, `DEFLATE_ERR_OUTPUT_LIMIT` or `DEFLATE_NO_ROOM` for an oversized length). A new code gets a doc comment, its guide row and the reference regeneration.
   - **An `Inflater` or `Deflater` loop cap or mask** (`depth < 288`, `& 511`) becomes a proof that the bound holds, or a check that answers the error code when it would not. It never becomes a silent stop or truncation.

   No site becomes a checked sum that can panic: a sum that input can reach is a negative `DEFLATE_ERR_*` code (the Result tier of WP80's rule 1), and a sum no input can reach is a proof. `tests/std-panics.json`'s deflate row may not rise above S2's, and no kept panic is added to it.

4. **Hot loops.** Rule 6 holds: no count in [`bench/instructions.json`](../../bench/instructions.json) may rise, and counts come only from CI's table. Hoist a check rather than add one per iteration: test a length or window once at a block or call boundary so the sums inside are provable from it. A site whose only form that fits the budget would be a wrap stops the stage and goes to the owner as a `needs-decision`. It is not shipped as a wrap.
5. **Tests.** For each new error path, a `tests/run.js` compress check feeds a corrupt, truncated or oversized input that reached a former wrap site and asserts its code, failing when the guard is removed. Repeat the acceptance session's sweep from #2213 (16,304 corrupt or truncated streams through gzip, zlib and raw inflate: no wrong output, no panic) at the PR's head, and put its counts in the PR body.
6. **Security record.** [`docs/security/compress.md`](../../docs/security/compress.md) records the wrapping arithmetic S2 left as a finding, fixed in this stage, citing the check that fails without each guard. Its row in [`docs/security/README.md`](../../docs/security/README.md) moves with the counts. Run `node scripts/security-scope.mjs`.
7. **Pins and ratchet,** as in S1 and S2: rules 2 to 5.

**Acceptance.** WP84's acceptance criterion 5 (run #2213: "no `nish:unsafe` and no made-up-value guard added to any `std/compress` module") is checked again at S3's head under the amended rule 1. The PR body states the verdict with the inventory table and the new check's output.

Out of scope: the same idiom in other modules (`std/regex.ts` 111 at 3f5be0d7, `std/json-value.ts` 27, `std/net/hpack.ts` 26, `std/net/http1-codec.ts` 25). Those belong to WP85–WP87 under the same rule, per the decision.

## WP84 S4 — compression guide wording

docs/guide/using-nish/compression.md states what gzip keeps today and that `compressBound` and `deflateBound` answer -1 past their largest `n`. This is WP84's acceptance criterion 8 from #2213. It does not depend on S3 and may land before it.

- [`docs/guide/using-nish/compression.md`](../../docs/guide/using-nish/compression.md)`:17` says `nish/compress/gzip` "keeps panic sites no proof removes yet", and so do the `allow-panics` reasons at `:29`, `:95` and `:132`. Since S1 and S2, gzip's remaining panics are its `limit` and `max` caller contracts, and WP80 S11 (#2450) turns its window panic into `GZIP_ERR_WINDOW`; deflate's remaining panic is its level contract. Rewrite the sentence and the three reasons to say so. Each reason still names what its snippet does: the guide check requires the reason line above every `--allow-panics` marker, and `performance` fails on a marker the snippet no longer needs.
- The example at `:46` sizes its output with `new Array<u8>(compressBound(n))`, and `:58` calls `compressBound` "the most any level writes". Neither says that [`compressBound`](../../std/compress/deflate.ts) answers -1 for `n` past 2,146,664,726, or `deflateBound` past 2,146,664,744, as their doc comments do. Say it there, and what a caller does with a -1: refuse the body, or send it uncompressed, as COMP-20 in [`docs/security/compress.md`](../../docs/security/compress.md) records for `HttpCompressor`.
- WP84's acceptance criterion 8 ("no stale opt-out; the guide states changed API; `performance` passes") is checked again at S4's head, and the PR body states the verdict.

## WP84 S5 — a committed sweep of the streaming decoders at main's head

Issue #2331. Acceptance criterion 2 came out partial on feature run #2213. The one-shot sweep `tests/link/std_compress_sweep` passes at main 307ee8ca (53,552 inputs, 0 wrong outputs). But the 16,304-stream sweep of the streaming decoders (`Inflater`, `ZlibDecompressor`, `GzipDecompressor`, the `GzipReader` loop) was last run at S2 (659dca57), before #2320 rewrote [`std/compress/deflate.ts`](../../std/compress/deflate.ts) (+1371/−704). Its harness was never committed.

The owner chose option 1 on #2331: the streaming sweep now, oversized input recorded.

- Add `tests/link/std_compress_stream_sweep`, modelled on [`tests/link/std_compress_sweep`](../../tests/link/std_compress_sweep). It feeds each truncated and corrupted raw, zlib and gzip stream through the streaming paths in small chunks (1 byte, 7 bytes, the reader's 16 KB input) and checks that each one answers a negative `DEFLATE_ERR_*` or `GZIP_ERR_*` code, never a wrong output, an accepted prefix or a panic. It pins the counts and a hash of every return code, as the one-shot sweep does.
- The oversized-input guards (input near 2 GiB) stay recorded as untested under COMP-21 in [`docs/security/compress.md`](../../docs/security/compress.md). This stage adds no large-memory test.
- Cite the new case in COMP-6, COMP-7 and COMP-21.

**Owns:** `tests/link/std_compress_stream_sweep/**`, `docs/security/compress.md` (the COMP-6, COMP-7 and COMP-21 rows and their evidence bullets only), `docs/security/README.md`, `tests/nish-cmp.js` (only a `file: "exit"` entry for the new program, if the seed refuses it)

**Acceptance.** The case fails when a streaming decoder accepts a truncated stream, answers a wrong output, or answers any return code other than the pinned one; its counts (inputs, wrong 0, truncated-accepted 0) are in the PR body; COMP-21's oversized-input guards stay listed as untested.

## WP84 S6 — gzip's declared instruction raise, the BAD_CALL arm and the Inflater.inflate doc

From #2497 (the compress part of the http-get-json follow-ups).

- **The raise.** #2460 recorded a raise of `std-compress-gzip` in [`bench/instructions.json`](../../bench/instructions.json) `raises`, from 162,136,060 to 162,303,005 (+0.10%). The reason: the reader checks its trailer through `Crc32.ofRange` and inflates through `inflateAll`'s window tests. That breaks the package's rule 6 (performance must improve as the work goes). Teach the prover the window tests so they fold away, as #2303 did for `new Array` lengths and slice ranges, and lower the row with `node bench/run.mjs --instructions --update`. If they cannot fold, re-measure and keep the `raises` entry with a measured reason.
- **The BAD_CALL arm.** [`std/net/http-compress.ts`](../../std/net/http-compress.ts) maps `DEFLATE_ERR_WINDOW` to `HTTP_DECODE_BAD_CALL` (~1155 and ~1262), and no test reaches that arm. Add a check that fails when the mapping is removed. The five `caller_contract` `file: "exit"` `DECLARED` entries #2497 asked for already exist in [`tests/nish-cmp.js`](../../tests/nish-cmp.js).
- **The doc.** `Inflater.inflate` ([`std/compress/deflate.ts`](../../std/compress/deflate.ts) ~3711) states the error codes it answers, and `docs/reference/` is regenerated.

**Owns:** `std/compress/**`, `std/net/http-compress.ts`, `src/**`, `bench/instructions.json`, `tests/run.js`, `tests/cases/**`, `tests/std-panics.json`, `tests/nish-cmp.js`, `tests/link/std_http_compress_bad_call*/**`, `docs/security/compress.md` (the COMP-18 row and its evidence bullet only), `docs/guide/**`, `docs/LANGUAGE.md`

Merges after S5: the two stages share `docs/security/compress.md` and `tests/nish-cmp.js` by row, not by line, and S6 updates from `main` once S5 has merged.

**Acceptance.** `std-compress-gzip` in `bench/instructions.json` is at or below 162,136,060 with its `raises` entry gone, or the entry stays with a reason re-measured on CI's table; a check fails when `http-compress.ts`'s `DEFLATE_ERR_WINDOW` to `HTTP_DECODE_BAD_CALL` mapping is removed, or COMP-18 names the arm as untested with the reason no input reaches it; `Inflater.inflate`'s doc comment lists every code it answers and `node scripts/gen-reference.mjs --check` passes.
