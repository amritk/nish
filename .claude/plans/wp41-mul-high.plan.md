---
name: WP41 — a 64×64→128 high product with a wasm fallback
overview: The mulHigh and mulHighIsNative builtins land in PR 1808 (S1), with P-256 and the JSON tokenizer moved onto mulHigh. Two measured stages remain — X25519 on five 51-bit limbs and Poly1305 on 64-bit limbs, each chosen by mulHighIsNative with today's narrow-limb code kept for wasm32 and Node, each landing only if it clears its bar — plus PR 1808's two follow-ups, a cheaper wasm32 lowering and the P-256 constant-time fixture on mulHigh.
priority: 70
labels: [ready]
issue: 2046
spec: docs/wp41-mul-high.md
stages:
  - id: mul-high
    title: WP41 S1 — the mulHigh and mulHighIsNative builtins, with P-256 and the JSON tokenizer on mulHigh
    goal: mulHigh and mulHighIsNative exist as builtins with a native, wasm32 and TypeScript lowering, and P-256 and the JSON tokenizer call mulHigh in place of their hand-built four-product helpers
    verification: PR 1808 merged with CI green on its head
    status: completed
    todos:
      - id: mul-high-pr
        content: Land the builtins, the P-256 and JSON drop-ins and the design note through PR 1808 — see WP41 S1 — the mulHigh and mulHighIsNative builtins, with P-256 and the JSON tokenizer on mulHigh
        status: completed
  - id: x25519-fe51
    title: WP41 S2 — X25519 on five 51-bit limbs where the wide multiply is native
    goal: std/crypto/x25519.ts gains a five-limb 51-bit field on mulHigh, chosen by mulHighIsNative, with the ten-limb field kept as the wasm32 and Node path, landed only if it clears its bar
    verification: node tests/run.js x25519 && node tests/run.js ct_asm && node tests/run.js secret && WASI_SYSROOT=/usr node tests/run.js wasi && node tests/run.js performance && node tests/nish-cmp.js && npm run check && npm run lint && node scripts/gen-reference.mjs --check && node bench/crypto/run.mjs --only x25519,x25519-base
    issue: 2048
    todos:
      - id: fe51-baseline
        content: Measure x25519 and x25519-base natively and on wasm32 at the base SHA before any change, with the noise band of a byte-identical copy — see WP41 S2 — X25519 on five 51-bit limbs where the wide multiply is native
        status: completed
      - id: fe51-field
        content: Write the 51-bit field (mul, square, carry, reduce, invert) in std/crypto/x25519.ts on mulHigh and select it with mulHighIsNative, keeping Secret and wipe discipline — see WP41 S2 — X25519 on five 51-bit limbs where the wide multiply is native
        status: completed
      - id: fe51-ct
        content: Point the x25519 constant-time disassembly fixtures at the new field and confirm tests/ct-asm.js reads mul, mulx or umulh on secret data as constant time — see WP41 S2 — X25519 on five 51-bit limbs where the wide multiply is native
        status: completed
      - id: fe51-tests
        content: Run the RFC 7748 vectors and the 1000-iteration check on both fields natively, on wasm32 and under Node, plus a test that calls the ten-limb field directly in a native build — see WP41 S2 — X25519 on five 51-bit limbs where the wide multiply is native
        status: completed
      - id: fe51-docs
        content: Record the measurement in docs/BENCHMARKS.md and docs/crypto-performance.md, update docs/security/crypto-ecc.md and the S2 state in docs/wp41-mul-high.md — see WP41 S2 — X25519 on five 51-bit limbs where the wide multiply is native
        status: completed
  - id: poly1305-wide
    title: WP41 S3 — Poly1305 on 64-bit limbs where the wide multiply is native
    goal: Poly1305 in std/crypto/chacha20poly1305.ts gains a 64-bit-limb block function on mulHigh chosen by mulHighIsNative, with the 26-bit limbs kept for wasm32 and Node, landed only if it clears its bar
    verification: node tests/run.js chacha20 && node tests/run.js poly1305 && node tests/run.js ct_asm && WASI_SYSROOT=/usr node tests/run.js wasi && node tests/run.js performance && node tests/nish-cmp.js && npm run check && npm run lint && node scripts/gen-reference.mjs --check && node bench/crypto/run.mjs --only aead
    issue: 2049
    todos:
      - id: poly-baseline
        content: Measure ChaCha20-Poly1305 seal and open natively and on wasm32 at the base SHA, with the noise band of a byte-identical copy — see WP41 S3 — Poly1305 on 64-bit limbs where the wide multiply is native
        status: pending
      - id: poly-block
        content: Write the 44-bit and the full 64-bit radix Poly1305 block and finalize in std/crypto/chacha20poly1305.ts on mulHigh, measure both and keep the faster one that clears the bar, selected by mulHighIsNative — see WP41 S3 — Poly1305 on 64-bit limbs where the wide multiply is native
        status: pending
      - id: poly-ct
        content: Point the chacha20poly1305 constant-time disassembly fixture at the new block function and confirm tests/ct-asm.js reads it as constant time — see WP41 S3 — Poly1305 on 64-bit limbs where the wide multiply is native
        status: pending
      - id: poly-tests
        content: Run the RFC 8439 vectors and the existing AEAD tests on both block functions natively, on wasm32 and under Node — see WP41 S3 — Poly1305 on 64-bit limbs where the wide multiply is native
        status: pending
      - id: poly-docs
        content: Record the measurement in docs/BENCHMARKS.md, docs/crypto-performance.md and the Poly1305 note in docs/wp38-simd.md, update crypto-aead.md, crypto-chacha20-hw.md and the S3 state in docs/wp41-mul-high.md — see WP41 S3 — Poly1305 on 64-bit limbs where the wide multiply is native
        status: pending
  - id: wasm-mul-high-lowering
    title: WP41 S4 — a cheaper wasm32 lowering for mulHigh, with one middle-column product left unmasked
    goal: The wasm32 lowering of mulHigh in src/codegen/builtins.ts adds one cross product to the middle column unmasked, as jsonTokMulHigh did, which is proven exact for every u64 pair and recovers the wasm32 instructions jsonTokEiselLemire gained in PR 1808
    verification: node tests/run.js mul_high && node tests/run.js json && WASI_SYSROOT=/usr node tests/run.js wasi && node tests/run.js performance && node tests/nish-cmp.js && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs
    issue: 2061
    todos:
      - id: wasm-lowering-baseline
        content: Count the wasm32 instructions of jsonTokEiselLemire at the commit before PR 1808 and at the base, and time json tokenize on wasm32 at the base with the noise band of a byte-identical copy — see WP41 S4 — a cheaper wasm32 lowering for mulHigh, with one middle-column product left unmasked
        status: completed
      - id: wasm-lowering-emit
        content: Rewrite the wasm32 path of emitMulHigh so the middle column is (p00 >> 32) + (p10 & mask) + p01 and the high half is p11 + (p10 >> 32) + (mid >> 32), with the bound that proves it exact in a comment — see WP41 S4 — a cheaper wasm32 lowering for mulHigh, with one middle-column product left unmasked
        status: completed
      - id: wasm-lowering-tests
        content: Regenerate tests/cases/mul_high_wasm32.ll and the builtin-mul-high-wasm32 cookbook IR, and add boundary operands to the wasm32 run of mul_high_basic so the new sum is checked at its maximum — see WP41 S4 — a cheaper wasm32 lowering for mulHigh, with one middle-column product left unmasked
        status: completed
      - id: wasm-lowering-docs
        content: Update the wasm32 lowering row and S4's state in docs/wp41-mul-high.md and the wasm32 entry in docs/IR_COOKBOOK.md — see WP41 S4 — a cheaper wasm32 lowering for mulHigh, with one middle-column product left unmasked
        status: completed
  - id: ct-asm-p256-mul-high
    title: WP41 S5 — the P-256 constant-time fixture on mulHigh instead of its own four-product helper
    goal: tests/cases/ct_asm_p256.ts calls mulHigh where it now calls its own copy of the four-product p256FiatMulxU64Hi, so its field copies are again the std module's functions and the assembly check holds the product std ships
    verification: node tests/run.js ct_asm && node tests/run.js p256 && node tests/differential/goldens.js && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs
    issue: 2062
    todos:
      - id: ct-p256-swap
        content: Replace p256FiatMulxU64Hi in tests/cases/ct_asm_p256.ts with mulHigh at every call, delete the helper and its ct-check line, and reword the header comment — see WP41 S5 — the P-256 constant-time fixture on mulHigh instead of its own four-product helper
        status: completed
      - id: ct-p256-check
        content: Regenerate ct_asm_p256.ll and the goldens, confirm tests/ct-asm.js still holds every remaining ct-check function on x86-64 and aarch64 with the mul, mulx or umulh inline, and that ct_asm_p256.out is unchanged — see WP41 S5 — the P-256 constant-time fixture on mulHigh instead of its own four-product helper
        status: completed
      - id: ct-p256-docs
        content: Update the P-256 fixture's description in docs/security/crypto-ecc.md to say it multiplies through mulHigh — see WP41 S5 — the P-256 constant-time fixture on mulHigh instead of its own four-product helper
        status: completed
---

# WP41: a 64×64→128 high product with a wasm fallback

## Context

- Before WP41, Nish had no 64×64→128 product. std built the high half from four 32×32 products in `p256FiatMulxU64Hi` ([std/crypto/p256.ts](../../std/crypto/p256.ts)) and `jsonTokMulHigh` ([std/json-tokenizer.ts](../../std/json-tokenizer.ts)).
- [docs/crypto-performance.md](../../docs/crypto-performance.md) names the missing product as the larger lever for X25519 (ten 26/25-bit limbs, 100 products per multiply, against fe51's 25) and for Poly1305 ("five 26-bit limbs in `u64`, twenty-five products a block").
- Measured gaps ([docs/BENCHMARKS.md](../../docs/BENCHMARKS.md), Nish 0.42.0): x25519 12.5k op/s, 2.0x behind go-purego and 2.3x behind openssl-portable; ChaCha20-Poly1305 from 1350 B 2.3x to 2.5x behind openssl-portable, "mainly a Poly1305 floor".
- WP41 was first declined in one line on the old roadmap page ("Not built"): Poly1305 on 64-bit limbs measured 14% to 21% faster natively and 19% to 27% slower on wasm32. The wasm loss came from changing the algorithm, not from the product, so std now keeps both algorithms and `mulHighIsNative()`, a compile-time constant, lets the build keep one.
- The `/feature` run that reopened WP41 is tracked in [issue 1804](https://github.com/amritk/nish/issues/1804). Its stage 1 is [PR 1808](https://github.com/amritk/nish/pull/1808).

**Spec:** [docs/wp41-mul-high.md](../../docs/wp41-mul-high.md), "The bars" and "Decisions". It landed on `main` with PR 1808 (merged 2026-11-21, d24ae57e), and the `spec:` frontmatter field names it. The open work is tracked by this plan's issues, not a `docs/roadmap/` page (`main` retired those in #1998).

## Approach

The settled decisions are the spec's "Decisions" table. The ones the open stages lean on:

| Decision | Choice |
| --- | --- |
| Product | `mulHigh(a: u64, b: u64): u64`, one `mul`/`mulx` (x86-64) or `umulh` (AArch64) natively, the inline four-product sequence on wasm32, `(a * b) >> 64n` under Node |
| Algorithm fallback | `mulHighIsNative(): boolean`, constant `true` on 64-bit native targets, `false` on wasm32 and under Node; LLVM deletes the path a target does not take |
| Narrow-limb code | stays unchanged in std as the wasm32 and Node path |
| Constant time | `mulHigh` has no data-dependent branch on any lowering; `tests/ct-asm.js` models `mulx` (CT-5) |
| Bars | each std stage has a pre-registered bar; a stage that misses it lands its measurement and no std change, and is marked "measured, not built" |
| Rolling freeze | `src/` may not call `mulHigh` until the next release; std may |

## Files more than one stage touches

**Shared (append-only):** `tests/run.js`, `tests/nish-cmp.js`, `tests/shard-costs.json`, `tests/runner-costs.json`, `docs/BENCHMARKS.md`, `docs/security/README.md`, `.claude/plans/wp41-mul-high.plan.md`

- In `tests/run.js` and `tests/nish-cmp.js` a stage adds its own checks and `DECLARED` entries. An edit to a line already there needs the file in the stage's own Owns line.
- In `docs/BENCHMARKS.md` a stage adds its own section. In `docs/security/README.md` it updates only the rows of the records it owns.
- In this plan's own file a stage sets only its own `status` lines, in the PR that lands it.

**Generated:** `tests/self/goldens/checked/**`, `tests/differential/goldens/**`, `docs/reference/**` with its routes in `scalar.config.json`, `docs/IR_COOKBOOK.md`, `docs/wp48-layout-survey.txt`, `examples/break-web/help.ts`, `docs/site/break/**`, `demos/manifest.json`. Regenerated with their scripts, never merged by hand.

**Order.** S5 can start now and edits only the P-256 fixture and its description in `docs/security/crypto-ecc.md`. S2 needs `docs/security/ct-verification.md` and `tests/ct-timing.js`, which the credential-store run ([issue 3912](https://github.com/amritk/nish/issues/3912), stage s2-macos-keychain) holds, so S2 starts when that stage merges. If S5 is still open then, S5 merges first and S2 takes in `main`. S3 starts after S2 merges. S4 starts once no other work holds `src/codegen/builtins.ts`, and never edits a file S2 or S3 has open except the shared ones and `docs/wp41-mul-high.md`, where it edits only its own row.

## WP41 S1 — the mulHigh and mulHighIsNative builtins, with P-256 and the JSON tokenizer on mulHigh

Built in [PR 1808](https://github.com/amritk/nish/pull/1808) (`feat(checker): a mulHigh builtin for the 64×64→128 high product`), which is part of [issue 1804](https://github.com/amritk/nish/issues/1804). This stage has no issue of its own: the PR carries it.

What the PR lands: the two builtins with their native, wasm32 and TypeScript lowerings; the operand check (a non-`u64` operand is NL2823, with a `tests/link/mul_high_reject_operand` negative); `p256FiatMulxU64Hi` and `jsonTokMulHigh` replaced by `mulHigh`; the `docs/LANGUAGE.md` rule, IR cookbook entry, guide section and regenerated `docs/reference/`; the ECC-9 row in `docs/security/crypto-ecc.md`; the design note. Its measured result against the S1 bar: P-256 verify 1.330x and sign 1.357x at the minimum, outside the band; JSON tokenize within its band on every case; wasm32 P-256 assembly byte-identical.

S2 and S3 call `mulHigh`, so neither starts until PR 1808 is on `main`.

## WP41 S2 — X25519 on five 51-bit limbs where the wide multiply is native

Spec: [docs/wp41-mul-high.md](../../docs/wp41-mul-high.md), "The bars" (bar 2) and "Decisions". [PR 1808](https://github.com/amritk/nish/pull/1808) is merged. Held until stage s2-macos-keychain of [issue 3912](https://github.com/amritk/nish/issues/3912) merges, because both edit `docs/security/ct-verification.md` and `tests/ct-timing.js`. Merges after S5, which edits `docs/security/crypto-ecc.md` too.

**Owns:** `std/crypto/x25519.ts`, `tests/run.js`, `tests/cases/x25519_*`, `tests/cases/ct_asm_x25519*`, `tests/ct-asm.js`, `tests/ct-asm-runtime.js`, `tests/link/**`, `tests/wordings/**`, `tests/self/goldens/**`, `tests/differential/goldens/**`, `tests/nish-cmp.js`, `tests/shard-costs.json`, `docs/reference/**`, `docs/security/crypto-ecc.md`, `docs/security/ct-verification.md`, `docs/security/README.md`, `docs/BENCHMARKS.md`, `docs/crypto-performance.md`, `docs/wp41-mul-high.md`, `bench/crypto/curves/**`, `bench/crypto/handshake/**`, `contracts/rfc7748-x25519.json`, `test/spec/rfc7748-x25519.ts`, `docs/security/secret.md`, `docs/wp38-simd.md`, `docs/wp34-network-stack.md`, `std/README.md`, `tests/ct-memcheck/main.ts`, `tests/ct-timing.js`, `tests/wipes/**`, `tests/speed-link.txt`, `scripts/old-idioms.txt`, `.claude/plans/wp41-mul-high.plan.md`

Lowering the `crypto-x25519` count in `bench/instructions.json` is a baseline reduction, named on the PR's `Registered in:` line; that file, `bench/crypto/README.md` and `bench/run.mjs` belong to other live runs and are not otherwise edited.

### The field

- Five 51-bit limbs in `u64`. Each limb product is a (high, low) pair: `mulHigh(a, b)` and the wrapping low product `a * b`. Column sums accumulate as pairs, are carried at 51 bits, and the top is reduced by 19.
- `mul`, `square`, carry, reduce and invert on the new field; `x25519`, `x25519Base` and the ladder call it when `mulHighIsNative()` and the ten-limb field otherwise. The ten-limb code is unchanged.
- The private scalar stays a `Secret`, computed inside `expose`, and every new intermediate is wiped before return (CLAUDE.md → Security).
- **No allocation per field operation.** Today's ten-limb `f25519Mul` (`std/crypto/x25519.ts:324`) allocates three arrays a call (`new Array<i64>(10)`, `(19)`, `(10)`), thousands of times a ladder. The 51-bit `mul` and `square` write into an out-parameter and keep their column pairs in locals (five limbs fit), so the ladder allocates its limb arrays once, before the loop, and none inside it. The PR shows the 51-bit `mul`'s `.ll` with no `nish_alloc_struct`, `nish_arena_grow` or `nish_array_grow` call, and a `tests/run.js` check pins that, failing when an allocation comes back.

- **Ed25519 keeps the ten-limb field.** `std/crypto/ed25519.ts` imports the exported `f25519*` functions, and Ed25519 is out of scope, so those exports keep their names, signatures and behaviour.
- **The public entry points stay inside `ditEnter` / `ditLeave`** (`nish/crypto/ct`), on both fields.
- `std/crypto/rsa-sign.ts` already multiplies on `mulHigh` with carries that never branch. Follow its shape before inventing one. A deliberate wrap is `wrappingAdd` or `wrappingMul`, or `u64` all the way through, never a cast.

### Constant time

The x25519 disassembly fixture `tests/run.js` reads (`tests/cases/ct_asm_x25519.ts`) must cover the 51-bit field. A `mul`, `mulx` or `umulh` on secret data must be read as constant time (CT-5 already models `mulx`). Limb carries are a shift and a mask. A 128-bit column sum's low-half carry, which Nish has no add-with-carry builtin for, comes from a branch-free compare (`lo < addend`); the fixture must show it lowers to `setb`/`adc` or `cset`, never a branch. No branch on a limb anywhere.

`tests/run.js` holds the fixture to the module: "ct_asm: ct_asm_x25519's copies match std/crypto/x25519.ts" compares a fixed list of function names. The new field's functions join that list, so a fixture copy that drifts from std fails.

### Bar

Measured interleaved at the base SHA and the head on one machine, with the noise band of a byte-identical copy of the base:

- x25519 op/s natively at least **1.4x** the base at the minimum, beyond the band, in two runs.
- wasm32 x25519 not slower outside its band.
- **No larger.** The wasm32 module of an x25519 caller is no larger than at the base (the 51-bit field is behind `mulHighIsNative()`, which folds to false there, so its code must not be linked in). The native `.text` of the same caller at both SHAs goes in the PR body: the second field is a size cost every native importer pays, and the PR states it in bytes beside the speed figure.

Missed → no std change lands. The PR records the measurement in `docs/BENCHMARKS.md`, marks S2 "measured, not built" in `docs/wp41-mul-high.md`, and still closes this issue: the measured verdict is the deliverable.

### Tests

RFC 7748 §5.2 vectors and the 1,000-iteration check on both fields, natively, on wasm32 and under Node. A test that calls the ten-limb field directly in a native build, so it stays checked where it is not selected. Existing x25519, TLS and `secret` tests pass unchanged.

The module implements an RFC, so vector's `check` and `mutate` rerun on `contracts/rfc7748-x25519.json` (`.claude/architecture.md` → "A `std/` module that implements an RFC"). The `x25519.ts:N` line pins in `docs/security/crypto-ecc.md`, `docs/security/ct-verification.md` and `tests/run.js` move with the code.

### Docs

`docs/BENCHMARKS.md` rows naming their commit; `docs/crypto-performance.md`'s X25519 section; `docs/security/crypto-ecc.md` scope and findings (and its row in `docs/security/README.md` if counts change); the S2 state in `docs/wp41-mul-high.md`. The PR's `Measured:` trailer states the figures and band.

## WP41 S3 — Poly1305 on 64-bit limbs where the wide multiply is native

Spec: [docs/wp41-mul-high.md](../../docs/wp41-mul-high.md), "The bars" (bar 3) and "Decisions". S2, S4 and S5 are merged, so nothing holds it. It repeats S2's arrangement.

**Owns:** `std/crypto/chacha20poly1305.ts`, `tests/run.js`, `tests/cases/chacha*`, `tests/cases/poly1305*`, `tests/cases/ct_asm_chacha20poly1305*`, `tests/ct-asm.js`, `tests/link/**`, `tests/wordings/**`, `tests/self/goldens/**`, `tests/differential/goldens/**`, `tests/nish-cmp/**`, `tests/suite/crypto.js`, `tests/ct-asm-runtime.js`, `tests/link-groups.json`, `tests/section-reads.json`, `tests/shard-costs.json`, `docs/reference/**`, `docs/security/crypto-aead.md`, `docs/security/crypto-chacha20-hw.md`, `docs/security/ct-verification.md`, `docs/security/README.md`, `docs/BENCHMARKS.md`, `docs/crypto-performance.md`, `docs/wp38-simd.md`, `docs/wp41-mul-high.md`, `bench/crypto/aead/**`, `contracts/rfc8439-chacha20-poly1305.json`, `contracts/rfc9001-quic-chacha20.json`, `contracts/rfc9001-quic-chacha20.survivors.json`, `test/spec/rfc8439-chacha20-poly1305.ts`, `test/spec/rfc9001-quic-chacha20.ts`, `docs/security/tls.md`, `docs/security/quic.md`, `docs/wp68-shared-libraries.md`, `docs/wp34-network-stack.md`, `std/README.md`, `tests/ct-memcheck/main.ts`, `tests/ct-timing.js`, `tests/wipes/**`, `scripts/old-idioms.txt`, `.claude/plans/wp83-std-panics-crypto.plan.md`, `.claude/plans/wp41-mul-high.plan.md`

Lowering the `crypto-chacha20poly1305-seal` count in `bench/instructions.json` is a baseline reduction, named on the PR's `Registered in:` line; that file, `bench/crypto/README.md` and `bench/run.mjs` belong to other live runs and are not otherwise edited.

### The block function

- Poly1305's accumulator and `r` in 64-bit limbs, products through `mulHigh`, selected by `mulHighIsNative()`. The five 26-bit limbs stay as the wasm32 and Node path, unchanged.
- The radix is measured, not assumed: see "Radix (decided)" below.
- The ChaCha20 runtime kernel (`runtime/runtime-chacha20.c`) and its seam are untouched.
- No allocation per block: the 64-bit block function updates the accumulator in place and keeps its products in locals, and the PR's `.ll` of it shows no allocation call, as S2's field does.

### Radix (decided)

Both radixes sum (high, low) product pairs, and Nish has no add-with-carry builtin, so each 128-bit column sum takes its low-half carry from a branch-free compare (`lo < addend`). The two candidates:

- **44-bit radix, three limbs** (the poly1305-donna-64 layout): nine products a block, products below 2^93, limb carries by shift and mask, lazy reduction, a short carry chain.
- **Full 64-bit radix, two limbs plus two bits** (the OpenSSL 64-bit layout): fewer full-width products, a longer serial chain of compare-derived carries.

**Decision (owner, 2026-11-20): the worker's measured choice.** Build both behind `mulHighIsNative()`, measure each against the base with the bar below, and keep the faster one that clears it; the other is deleted before the PR is merged, and its figures go into the PR's `Measured:` trailer and `docs/BENCHMARKS.md`. Both must be branch-free on limb data and pass the RFC 8439 vectors before either is timed.

### Bar

Measured interleaved at the base SHA and the head on one machine, with the noise band of a byte-identical copy of the base:

- ChaCha20-Poly1305 seal at 16 KiB and 1 MiB natively at least **10% faster** than the base at the minimum, beyond the band, in two runs (WP41's first measurement found 14% to 21% on Poly1305 alone).
- wasm32 not slower outside its band.
- No larger: the wasm32 module of a seal caller is no larger than at the base, and the native `.text` at both SHAs is in the PR body, as for S2. The radix kept is the faster one only if it is also the one that clears this.

Missed → no std change lands. The PR records the measurement in `docs/BENCHMARKS.md`, marks S3 "measured, not built" in `docs/wp41-mul-high.md`, and still closes this issue.

### Tests

A change `nish-cmp` must be told about is a `DECLARED` entry in a file of its own under `tests/nish-cmp/`. A PR that adds a top-level block to `tests/run.js` names it in `AREAS` in `scripts/split-suite.mjs`, on its `Registered in:` line.

RFC 8439 §2.5.2 and §2.8.2 vectors and the existing AEAD tests on both block functions, natively, on wasm32 and under Node. The `ct_asm_chacha20poly1305` fixture covers the new block function, and the check in `tests/suite/crypto.js` that holds the fixture's copies to the module lists it.

vector's `check` and `mutate` rerun on `contracts/rfc8439-chacha20-poly1305.json` and `contracts/rfc9001-quic-chacha20.json`. The `chacha20poly1305.ts:N` line pins in the two security records, `docs/wp68-shared-libraries.md` and `.claude/plans/wp83-std-panics-crypto.plan.md` (line numbers only) move with the code.

### Docs

`docs/BENCHMARKS.md` rows naming their commit; `docs/crypto-performance.md`'s ChaCha20-Poly1305 section; the Poly1305 note in `docs/wp38-simd.md`; `docs/security/crypto-aead.md` and `docs/security/crypto-chacha20-hw.md` (and their rows in `docs/security/README.md`); the S3 state in `docs/wp41-mul-high.md`.

## WP41 S4 — a cheaper wasm32 lowering for mulHigh, with one middle-column product left unmasked

Spec: [docs/wp41-mul-high.md](../../docs/wp41-mul-high.md), "Decisions" (the wasm32 lowering row). A follow-up named in [PR 1808](https://github.com/amritk/nish/pull/1808)'s body. PR 1808 is merged. The hold on `src/codegen/builtins.ts` is lifted: the WP57 stage merged as [PR 3952](https://github.com/amritk/nish/pull/3952), and the owner approved starting beside [PR 3822](https://github.com/amritk/nish/pull/3822), which is still open and edits other parts of that file and of `docs/IR_COOKBOOK.md`. It touches `src/`, not `std/`, so it can run alongside S2 and S3; it shares `tests/nish-cmp.js` and the goldens with them, so whichever merges second takes in `main` and regenerates.

**Owns:** `src/codegen/builtins.ts`, `tests/run.js`, `tests/cases/mul_high_*`, `tests/self/goldens/**`, `tests/differential/goldens/**`, `tests/nish-cmp.js`, `tests/shard-costs.json`, `docs/cookbook/builtin-mul-high-wasm32.*`, `docs/IR_COOKBOOK.md`, `docs/wp41-mul-high.md`, `.claude/plans/wp41-mul-high.plan.md`

### The lowering

PR 1808's wasm32 path masks both cross products into the middle column:

```
mid    = (p00 >> 32) + (p01 & 0xffffffff) + (p10 & 0xffffffff)
result = p11 + (p01 >> 32) + (p10 >> 32) + (mid >> 32)
```

`jsonTokMulHigh`, which it replaced, left one cross product whole:

```
cross  = (ll >> 32) + (hl & 0xffffffff) + lh
result = (hl >> 32) + (cross >> 32) + aHi * bHi
```

That drops one `and`, one shift and one add, and `jsonTokEiselLemire` gained 14 wasm32 instructions when it moved onto `mulHigh`. The new sequence must stay exact for every `u64` pair: `(p00 >> 32)` and `(p10 & mask)` are each at most 2^32 − 1 and `p01` at most (2^32 − 1)^2 = 2^64 − 2^33 + 1, so `mid` is at most 2^64 − 1 and cannot wrap. That bound goes in the comment above the sequence. The native (`i128`) and TypeScript (`BigInt`) lowerings do not change, and the wasm32 path keeps no `i128` and no `__multi3`.

### Constant time

The sequence keeps no branch and no data-dependent memory access. wasm32 is not under `tests/ct-asm.js`, so there is no fixture to move. The PR says that in its body.

### Bar

- `jsonTokEiselLemire`'s wasm32 instruction count no higher than at the commit before PR 1808, read from the `.wasm` disassembly at both commits.
- The `mul_high_wasm32.ll` golden is shorter than PR 1808's by at least the `and` the unmasked product drops.
- json tokenize and P-256 on wasm32 not slower outside their band, measured interleaved at the base and the head with the noise band of a byte-identical copy.

Missed → no `src/` change lands. The PR records the counts and timings and marks S4 "measured, not built" in `docs/wp41-mul-high.md`.

### Tests

`mul_high_wasm32.ll` and the `builtin-mul-high-wasm32` cookbook IR are regenerated, and the PR body shows the new IR. The wasm32 run of `mul_high_basic` adds the operands that reach the bound: `2^64 − 1` against itself, `2^32 − 1` against `2^64 − 1`, and pairs whose low halves are all ones. Its expected stdout is the `BigInt` answer. `node tests/run.js wasi` and `node tests/run.js performance` pass (a `src/` change). Any nish-cmp corpus program whose IR moves gets a narrow `DECLARED` entry.

### Docs

The wasm32 lowering row and S4's state in `docs/wp41-mul-high.md`; the wasm32 `mulHigh` entry in `docs/IR_COOKBOOK.md`.

## WP41 S5 — the P-256 constant-time fixture on mulHigh instead of its own four-product helper

A follow-up named in [PR 1808](https://github.com/amritk/nish/pull/1808)'s body. PR 1808 is merged, so it can start. Test-only. It merges before S2, which edits `docs/security/crypto-ecc.md` too.

**Owns:** `tests/cases/ct_asm_p256.*`, `tests/self/goldens/**`, `tests/differential/goldens/**`, `docs/security/crypto-ecc.md`, `.claude/plans/wp41-mul-high.plan.md`

### The fixture

`tests/cases/ct_asm_p256.ts` holds copies of std's P-256 constant-time cores, each "the module's function of the same name", for the assembly check in `tests/ct-asm.js`. PR 1808 moved `std/crypto/p256.ts` onto `mulHigh`, but the fixture still defines and calls its own `p256FiatMulxU64Hi`, the four-product helper. So the check holds a product std no longer ships. This stage:

- calls `mulHigh(a, b)` at every `p256FiatMulxU64Hi(a, b)` call;
- deletes the helper and its `// ct-check: p256FiatMulxU64Hi` line, since the product is now inline in each caller and held there;
- rewords the header comment that lists "the 64-bit high multiply" among what is held.

### Constant time

Every remaining `ct-check` function passes on x86-64 and aarch64 with the native `mul`/`mulx` or `umulh` inline. CT-5 already models `mulx`. A function that stops passing is a finding, recorded in `docs/security/crypto-ecc.md`, not a check to relax.

### Tests

`ct_asm_p256.out` is unchanged: the known answers and RFC 6979 vectors the fixture runs still agree. `ct_asm_p256.ll` is regenerated and the PR body shows the IR diff. The self and differential goldens are regenerated.

### Docs

`docs/security/crypto-ecc.md` ("Constant-time fixtures" and "What ct_asm reads") says that the P-256 fixture now multiplies through `mulHigh`, as std does. Sentences that record what the module did before PR 1808 are history and stay. `docs/security/ct-verification.md` never names the helper, so it does not change. `docs/BENCHMARKS.md` and `docs/wp41-mul-high.md` name the helper only as history too, so they do not change.

## Acceptance criteria

Derived from the goals and bars above. A stage that misses its bar meets its criterion by the recorded verdict.

1. On a 64-bit native build X25519 agrees with the RFC 7748 §5.2 vectors and the 1,000-iteration value, and so does the ten-limb field when a native program calls it directly.
2. Either `bench/crypto` shows native x25519 at least 1.4x the base at the minimum in two runs, or `docs/wp41-mul-high.md` marks S2 "measured, not built" with the figures and `std/crypto/x25519.ts` is unchanged.
3. ChaCha20-Poly1305 seal and open agree with the RFC 8439 §2.8.2 vector natively, on wasm32 and under Node.
4. Either `bench/crypto` shows native seal at 16 KiB and 1 MiB at least 10% faster than the base at the minimum in two runs, or `docs/wp41-mul-high.md` marks S3 "measured, not built" with the figures and `std/crypto/chacha20poly1305.ts` is unchanged.
5. The wasm32 module of an x25519 caller and of a seal caller is no larger than the same program built at the base commit.
6. A wasm32 program calling `mulHigh` prints the exact high half for `2^64 - 1` against itself, `2^32 - 1` against `2^64 - 1`, and operands whose low halves are all ones.
7. Either `jsonTokEiselLemire` has no more wasm32 instructions than at the commit before PR 1808, or `docs/wp41-mul-high.md` marks S4 "measured, not built" with the counts.
8. `node tests/run.js ct_asm` passes with the P-256, X25519 and ChaCha20-Poly1305 fixtures reading the field code std ships, and no four-product helper is left in the P-256 fixture.

## Out of scope

- A 128-bit integer type, or a `mulWide` returning both halves.
- A signed high product.
- A `mulx`-only lowering behind a CPU flag.
- `src/` calling `mulHigh` (the rolling freeze).
- Ed25519, P-384, RSA, SHA-512 and AES-GCM.
- Any `.github/workflows/**` change.

## Verification

Each stage's `verification` line, plus: `node tests/self/goldens.js --update` with the diff read; `node tests/differential/goldens.js --update` for new positive cases; `std/` line pins regenerated (`grep std/<file>.ts:[0-9]` across `tests/link/*/expected.caps.json`, `tests/wordings/*.err` and `docs/reference/diagnostics/`); narrow `DECLARED` entries in `tests/nish-cmp.js` for any corpus program whose IR moves; `npm run lint:dead` and `node docs/check-links.mjs`; CI's nine `test` shards, `lint`, `bootstrap` and `nish-cmp` green on the head. Each bar is measured with the repo's interleaved method and stated in a `Measured:` trailer.
