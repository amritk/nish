---
name: WAL write path and HS256 verify cost
overview: Cut what an HS256 JWT verification spends outside the SHA-256 compression (the midstate copy, the digest allocations, the per-block work) in std/crypto/hmac.ts and jwt.ts with every wipe kept, and measure the SQLite WAL write path (a vectorised checksum prototype and walMerge's cadence) without editing the vendored sqlite3.c. Every claim rests on interleaved before/after runs on x86-64-v3 with an A-vs-A band.
stages:
  - id: s1-hs256-verify
    title: HS256 verify — cut the per-verify overhead
    goal: An HS256 verify of the bench's tokens takes fewer ns under NISH_SHA256=avx2 on an x86-64-v3 build, outside the A-vs-A band, with byte-identical verdicts, claims and error codes and every wipe of the keyed path kept; or, where no profiled cut clears the band, a measured no-change result with no source change
    verification: node tests/run.js crypto_hmac && node tests/run.js crypto_jwt && node tests/run.js secret && NISH_SHA256=avx2 node bench/jwt-verify/run.mjs --base origin/main --rounds 11
    todos:
      - id: s1-bench-v3-base
        content: Extend bench/jwt-verify/run.mjs so the base column and an A-vs-A copy exist for the x86-64-v3 build under NISH_SHA256=avx2, and take the baseline before any source change — see S1 bench
        status: pending
      - id: s1-profile
        content: Profile the verify and midstate kernels under NISH_SHA256=avx2 at x86-64-v3 and list the cost outside nish_sha256_block_avx2 by function — see S1 profile
        status: pending
      - id: s1-keyed-tag
        content: Cut in hmacKeyedTag (SHA-256 branch first) the costs the profile ranks outside the compression, one candidate at a time, keeping each only if the bench moves it outside the A-vs-A band — done when every candidate is kept or recorded as left with its measured delta — see S1 the keyed path
        status: pending
      - id: s1-jwt-call
        content: Trim the HS verify call in std/crypto/jwt.ts (JwtVerifier's HS branch) only where the profile shows cost outside hmacKeyedVerify — see S1 the keyed path
        status: pending
      - id: s1-identical
        content: Add a tests/run.js check that HS256, HS384 and HS512 tags and verdicts from the keyed path equal the one-shot hmacSha256 or hmacSha384 or HMAC-SHA512 on seeded random keys and messages, and fails with the change mutated — see S1 tests
        status: pending
      - id: s1-wipes
        content: Re-derive the exact post-O2 wipe counts in tests/wipes/crypto.js (crypto_jwt check) for every root the change moves, explain each count change in its comment, and show a wipe turned into fill(0) still drops the count — see S1 tests
        status: pending
      - id: s1-pins
        content: Regenerate every pin the std line moves touch (expected.panics incl. crypto_hkdf_sha256_default, caps, wordings, diagnostics, crypto-k1 and wp68 line cites, goldens, docs/reference) and lock the instruction fall with --instructions --update — see S1 pins
        status: pending
      - id: s1-record
        content: Update docs/security/crypto-jwt.md (scope anchors, the wipe list) and its docs/security/README.md row — see S1 record
        status: pending
      - id: s1-numbers
        content: Put the interleaved numbers (median, spread, A-vs-A band, both token shapes) in bench/jwt-verify/README.md and the PR body, with the projected machine share — see S1 bench
        status: pending
  - id: s2-wal-measure
    title: SQLite WAL write path — measure, do not patch
    goal: A committed write-up with measured numbers for a vectorised WAL checksum against upstream's loop, a commit of 50 single-row inserts against upstream and against a scratch build with the prototype spliced in, and how often walMerge runs per commit, with runtime/sqlite untouched
    verification: node bench/sqlite-wal/run.mjs --validate && node bench/sqlite-wal/run.mjs --pairs 7 && git diff --exit-code origin/main -- runtime/sqlite && node tests/run.js sqlite-link
    todos:
      - id: s2-cksum-proto
        content: Write bench/sqlite-wal/cksum.c — upstream walChecksumBytes reached by including runtime/sqlite/sqlite3.c, against an AVX2 closed-form prototype, checked equal on random inputs in both byte orders — see S2 checksum
        status: pending
      - id: s2-cksum-time
        content: Time both checksums per 4 KiB page and per 8-byte frame header in interleaved pairs with an A-vs-A pair, built with -march=x86-64-v3 — see S2 checksum
        status: pending
      - id: s2-commit-bench
        content: Write bench/sqlite-wal/commit.c, a commit of 50 single-row inserts in WAL with synchronous=NORMAL, built with scripts/build.sh's SQLite options, against upstream and a scratch copy with the prototype spliced in by the run script — see S2 commit bench
        status: pending
      - id: s2-walmerge
        content: Count checkpoints, walIteratorInit and walMerge calls per commit over at least 2000 commits at the default autocheckpoint, from a counting scratch build — see S2 walMerge
        status: pending
      - id: s2-run-script
        content: Write bench/sqlite-wal/run.mjs (validate, pairs, A-vs-A, median and spread) and add the bench to bench/README.md — see S2 commit bench
        status: pending
      - id: s2-writeup
        content: Write bench/sqlite-wal/README.md with every figure, the projected machine share of each item and the route to land a checksum change upstream — see S2 write-up
        status: pending
---

## Context

A Nish 0.66.0 HTTP + SQLite server (one io_uring event loop, one vCPU) serves about 29,000 req/s at 300,000 connections. A whole-machine profile (`perf -a`, 20 s, machine 80% busy) puts the kernel at about 75% and the app's user code at about 21%. The shares named in the request, as % of the whole machine: `walChecksumBytes` 0.41, `walMerge` 0.10, `pagerWalFrames` 0.07, `walEncodeFrame` 0.04, `sqlite3BtreeInsert`/`balance_nonroot` about 0.16; `nish_sha256_block_avx2` 0.27, `jwtDecode` 0.06. HS256 runs on every authenticated request, about 17% of requests write, and the target box has no SHA-NI.

What the code already does, read at `ae8f4320`:

- **The HMAC midstates already exist.** [`HmacKey`](../../std/crypto/hmac.ts) keeps the inner and outer chaining values in `pads: Secret<u64[]>` and four work hashers. Each tag in `hmacKeyedTag` does the following:
  - copies the 16 words out of the `Secret` (`expose(key.pads, hmacCopyWords)`, a fresh array);
  - resumes both hashers (`hmacResume256` wipes each, then writes its state), then wipes the copy;
  - feeds the message, then `inner.digest()` allocates 32 bytes, which the outer hasher absorbs, then `outer.digest()` allocates the tag;
  - wipes the inner digest and both hashers.

  `hmacKeyedVerify` wraps this in `using _scope = arena()` and compares with `timingSafeEqualAt`. So look-at item 3 is shipped. What is left per verify is the overhead around the compression.
- **The WAL code cannot be patched here.** [`runtime/sqlite/README.md`](../../runtime/sqlite/README.md) says `sqlite3.c` and `sqlite3.h` are never edited. `walChecksumBytes` (`sqlite3.c:67760`) and `walMerge` (`:68735`) are `static`, so no macro or wrapper in `nish-sqlite.c` can replace them, and the `sqlite-link` check pins the files' hashes.
- **`walMerge` is not on the commit path.** It is called only from `walMergesort`, which is called only from `walIteratorInit` (`:68872`), which runs at checkpoint. With the default `wal_autocheckpoint` of 1000 pages, that is once per roughly 1000 frames, not once per commit.
- **The WAL checksum recurrence is `s1 += x + s2; s2 += y + s1` over 32-bit words.** It is linear mod 2^32, so a block of k pairs is an affine map of (s1, s2). A vector loop can sum weighted words per block and apply the block's 2×2 matrix power. The scalar loop is a two-deep dependency chain of about 2 cycles per 8 bytes.

## Approach

Decided with the owner at scoping:

- **WAL: measure, do not patch.** `runtime/sqlite/**` stays byte-for-byte. The WAL half is a committed bench and write-up: a prototype timed against upstream's own function, an end-to-end commit bench against a scratch copy with the prototype spliced in (made in `build/` by the run script, never committed), walMerge's measured cadence, and the projected machine share of each. The write-up names the route a real change would take: upstream to SQLite, or a vendoring-rule change that is the owner's call.
- **JWT: per-verify overhead only.** Changes go to `std/crypto/hmac.ts` and `std/crypto/jwt.ts`, and to `bench/jwt-verify` for the numbers. SHA-256 and its runtime kernel stay as they are. **Every wipe stays.** A wipe may move, but each byte of secret material wiped at base is still wiped before the function returns.
- **Benchmarks.** Every figure comes from interleaved before/after pairs, at least 5 (the scripts default to 7 or more), with median and spread (max minus min). An A-vs-A pair of the same build gives the noise band. All builds use x86-64-v3 (`--cpu x86-64-v3` for Nish, `-march=x86-64-v3` for C). The JWT figures run under `NISH_SHA256=avx2`, because this container has SHA-NI and the target box does not. A gain inside the A-vs-A band is reported as no change.
- **Projected machine share.** Each saving is computed from the request's profile share and the measured ratio: share × (1 − after/before). It is stated as a projection, since this container is not the target box.

Two stages run in parallel. They own disjoint files and neither waits on the other.

## S1 — HS256 verify per-verify overhead

**Owns:**
- `std/crypto/hmac.ts`, `std/crypto/jwt.ts`, `bench/jwt-verify/**`
- `docs/security/crypto-jwt.md`, `docs/security/crypto-k1.md` (its `hmac.ts` line pins), `docs/security/ct-verification.md` (its list of `hmac.ts` functions), `docs/security/README.md`, `docs/wp68-shared-libraries.md` (its `jwt.ts` line cites)
- `tests/wipes/crypto.js` (the `crypto_jwt` wipe counts)
- `tests/run.js`, `tests/nish-cmp.js`, `tests/std-panics.json`, `bench/instructions.json`
- `tests/link/*/expected.panics`, `tests/link/*/expected.caps.json`, `tests/wordings/*.err`, `docs/reference/diagnostics/**`
- `contracts/rfc4231-hmac-sha2.survivors.json`
- generated: `tests/self/goldens/checked/**`, `docs/reference/**`, `examples/break-web/help.ts`, `docs/site/break/**`

**Sensitive path:** `std/crypto` is crypto. This stage ends as a reviewed PR escalated with `sensitive paths: awaiting human merge`. That is the expected outcome, not a failure.

### S1 bench

[`bench/jwt-verify/run.mjs`](../../bench/jwt-verify/run.mjs) already has a `v3 avx2` column, but builds `base` (`--base REV`, `baseColumn`) for baseline x86-64 only, and its `nish-copy` A-vs-A column copies the baseline build. Add `base v3` / `base v3 avx2` (the base built with `--cpu x86-64-v3`) and `v3-copy avx2` (the A-vs-A band at v3), which means touching the column table, `againstOf`, the report and the `--instructions` path's copy-column handling. Keep the existing columns and their meaning. `bench/jwt-verify/main.ts` is a goldens and nish-cmp corpus program: do not edit it. Report the `verify` and `midstate` kernels for both token shapes (0: 148 B token, 104 B signing input; 1: 507 B token, 463 B input) as median ns per token, spread, and the delta against base and against the A-vs-A band. Put the table in [`bench/jwt-verify/README.md`](../../bench/jwt-verify/README.md) with the commit that produced it and the command, and in the PR body. The same run's `v3` against `base v3` without `NISH_SHA256` (SHA-NI here) shows the change does not slow the hardware path.

### S1 profile

Before changing code, `perf record` the `verify` and `midstate` kernels of the v3 build under `NISH_SHA256=avx2`. List the self time of everything other than `nish_sha256_block_avx2`: the copy, the resumes, the wipes, digest allocation, the arena, padding and finalisation, the per-block dispatch, and `timingSafeEqualAt`. The list goes in the PR body. It decides what the keyed-path todo cuts.

### S1 the keyed path

Candidates, in the order the profile ranks them. The worker tries one at a time, SHA-256 branch first, and keeps a cut only when the bench puts it outside the A-vs-A band; the rest are recorded with their measured delta. If no cut clears the band, the PR ships the bench columns, the profile and the no-change table, with `hmac.ts` and `jwt.ts` unchanged (the brief's "report as no change").

- **The midstate copy.** Resume both hashers straight from the `Secret` inside one `expose` or `exposeWith` callback, instead of copying 16 words into a fresh array and wiping it. The hashers' state is wiped at the end as now.
- **The digest allocations.** Finish the inner hash into key-owned scratch with `digestInto`, then the outer hash into the tag window, or into scratch that the constant-time compare reads. Scratch held on the key is wiped after each tag and by `HmacKey.wipe`.
- **The final blocks.** The outer hash is always one block: 32 digest bytes, then padding, then the fixed length (64 + 32) × 8. Building it in place saves the general `update`/`digest` path, if the profile says that path costs.
- **The arena block.** Once nothing allocates per tag, `using _scope = arena()` can go if it costs. An `.ll` or `tests/run.js` check then pins the no-allocation claim (CLAUDE.md, "allocates nothing").

Fixed rules:
- No exported name, parameter or return changes. If one must change, the PR carries a migration note.
- The constant-time compare stays constant time: no new data-dependent branch.
- `sha256.ts` and `runtime/runtime-sha256.c` are not edited. If the per-block dispatch can only be cut there, the PR body records that as a follow-up instead of doing it.
- In `jwt.ts`, the HS branch of `JwtVerifier` changes only where the profile shows cost outside `hmacKeyedVerify`. Verdicts, claims and `JWT_*` codes stay byte-identical.

### S1 tests

- A new `tests/run.js` check compares the keyed path with the one-shot functions for HS256, HS384 and HS512. Over at least 500 seeded keys (empty, 1 byte, 64, 65, 200 bytes) and messages (0 to 600 bytes, including 55, 56, 63, 64 and 119), it checks that `hmacKeyedInto` equals `hmacSha256` or `hmacSha384` or the SHA-512 tag, and that `hmacKeyedVerify` accepts it and refuses each one-bit flip. Run it once with the change reverted, and once against a mutant (an outer final block with a wrong length), and see it fail on the mutant.
- The existing `crypto_hmac*` and `crypto_jwt*` link cases and the `nish:secret` wipe check ("the wipe survives opt -O2") pass.
- `tests/wipes/crypto.js` pins exact post-`-O2` wipe counts for the keyed path ("crypto_jwt: the wipes survive opt -O2": `hmacKeyedTag` 28, `hmacKeyedInto`/`hmacKeyedVerify` 29, `HmacKey.wipe` 13, `jwtHmacKey` 49, ...). Dropping the midstate copy or the inner digest moves its wipe, so the counts change: re-derive each from the compiler, rewrite the comment's arithmetic so every count is accounted for, and run once with one keyed-path wipe turned into `fill(0)` to see the count drop and the check fail. The `crypto_jwt` filter runs it. `docs/security/crypto-jwt.md` cites this check for its wipe list; keep the two in step.
- Rerun vector's `check` and `mutate` on `contracts/rfc4231-hmac-sha2.json`, since `hmac.ts` has a spec.

### S1 pins

The std line moves in `hmac.ts` and `jwt.ts` move the following, so regenerate them all from the compiler (CLAUDE.md, "`std/` line moves and panic proofs are pinned"):
- every `std/crypto/hmac.ts:LINE` and `std/crypto/jwt.ts:LINE` in `tests/` and `docs/` (grep both forms, and `"module":"std/crypto/hmac.ts"`): today `docs/security/crypto-k1.md`, `docs/wp68-shared-libraries.md` and `tests/link/crypto_hkdf_sha256_default/expected.panics`. The historical survey `docs/wp48-layout-survey.txt` is a dated snapshot and is left as is;
- `expected.panics` (`--update-link-goldens`);
- the goldens (`node tests/self/goldens.js --update`) and `docs/reference/` (`node scripts/gen-reference.mjs`);
- break-web (`node examples/break-web/build.mjs`) if its manifest hashes either file;
- `tests/nish-cmp.js` `DECLARED` entries for any corpus program whose IR moves.

`crypto-hmac-sha256` and `crypto-jwt-verify` in [`bench/instructions.json`](../../bench/instructions.json) may not rise. Lock their fall with `node bench/run.mjs --instructions --update`.

### S1 record

In [`docs/security/crypto-jwt.md`](../../docs/security/crypto-jwt.md), update the scope anchors for any helper added or removed, and the list of what each tag wipes. Each property the change keeps ("every intermediate wiped", "no allocation") cites the check that fails without it. Update the `docs/security/README.md` row if the counts change.

## S2 — SQLite WAL write path, measured

**Owns:** `bench/sqlite-wal/**` (new), `bench/README.md`. Not `runtime/sqlite/**`: the stage's verification fails on any diff there. The stage writes C and a Node script only, no `bench/<dir>/main.ts` Nish program, so `tests/self/goldens/checked/` does not move and stays S1's.

### S2 checksum

`bench/sqlite-wal/cksum.c` includes `../../runtime/sqlite/sqlite3.c` with the same `-D` options [`scripts/build.sh`](../../scripts/build.sh) uses, so upstream's `static walChecksumBytes` is called as shipped, with no copy. The prototype is AVX2 at `-march=x86-64-v3`, our own code. It uses the closed form: per block of k word pairs, weighted lane sums, then the 2×2 transition matrix to the k-th power, mod 2^32. It handles both byte orders (`nativeCksum` and the byte-swapped path) and lengths that are a multiple of 8, including ones that are not multiples of 64.

`--validate` checks the prototype equals upstream on at least 100,000 random inputs: lengths from 8 to 65,536, random seeds `aIn`, both orders, and the real call shapes (the 24-byte header, 8 + 4096 for a frame). Timing covers a 4096-byte page and an 8-byte frame header: ns per call, interleaved pairs with an A-vs-A pair, median and spread.

### S2 commit bench

`bench/sqlite-wal/commit.c` opens a fresh database in WAL mode with `synchronous=NORMAL` (the server's settings; same durability on both sides). It times `BEGIN; 50 × INSERT one row; COMMIT` as one op, in ns per commit, over enough commits to cross several autocheckpoints. Two builds:
- `upstream`: the vendored `sqlite3.c`;
- `proto`: a copy the run script makes in `build/bench/sqlite-wal/`, with `walChecksumBytes`'s body replaced by the prototype.

Both are built with the same options and `-march=x86-64-v3`. `run.mjs` interleaves `upstream`/`proto` pairs (at least 7) and an `upstream`/`upstream` A-vs-A pair. It prints median, spread and the band. Before timing, it checks the WAL files both builds write for one fixed workload are byte-identical. That proves the checksum the prototype writes is the one upstream writes. If `perf` is available, it records each build's share of `walChecksumBytes` within a commit.

### S2 walMerge

A second scratch copy adds counters to `walIteratorInit`, `walMergesort` and `walMerge` (made in `build/`, never committed). Over at least 2000 commits of the bench workload, report:
- frames per commit;
- checkpoints per commit;
- walMerge calls and elements sorted per checkpoint;
- whether any of it runs on a commit with no checkpoint.

The write-up answers look-at item 2 from these counts: what the sort costs per commit, amortised, and whether it sorts more than the checkpoint needs. It names the knobs (`wal_autocheckpoint`, a checkpoint off the request path) as options with their trade-off, not as changes.

### S2 write-up

[`bench/sqlite-wal/README.md`](../../bench/sqlite-wal/README.md) holds:
- every figure, with the commit and command that produced it and this container's CPU;
- the projected machine share per item (0.41% × (1 − proto/upstream) for the checksum, and the commit-level ratio against the 0.41 + 0.10 + 0.07 + 0.04 total);
- what this container cannot show (the target box, io_uring, fsync cost on its disk);
- the route to land a checksum change: a patch offered upstream to SQLite, or an owner decision to relax the vendoring rule. Neither is taken here.

Add a section for the bench to `bench/README.md`.

## Out of scope

- Any edit under `runtime/sqlite/` and `runtime/runtime-sha256.c`, and any edit to `std/crypto/sha256.ts`.
- `jwtDecode`'s base64url and JSON parsing, and the non-HS algorithms.
- Server configuration (`wal_autocheckpoint`, `synchronous`): recorded as options, not changed.
- `docs/BENCHMARKS.md`: its tables must name a commit `main` reaches, so the figures live in each bench's README and the PR body.

## Tests

S1: a new `tests/run.js` keyed-vs-one-shot check (see S1 tests), plus the existing `crypto_hmac*` and `crypto_jwt*` link cases and `nish:secret`'s `-O2` wipe check. S2: `run.mjs --validate`, which checks prototype equality on random inputs and byte-identical WAL files, plus `sqlite-link`, which pins the vendored hashes.

## Verification

```bash
# S1
npm run build && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs
node tests/run.js crypto_hmac && node tests/run.js crypto_jwt && node tests/run.js secret
node scripts/gen-reference.mjs --check && node examples/break-web/build.mjs --check
node bench/run.mjs --instructions --check
NISH_SHA256=avx2 node bench/jwt-verify/run.mjs --base origin/main --rounds 11
# S2
node bench/sqlite-wal/run.mjs --validate && node bench/sqlite-wal/run.mjs --pairs 7
git diff --exit-code origin/main -- runtime/sqlite && node tests/run.js sqlite-link
npm run lint && node docs/check-links.mjs
```
