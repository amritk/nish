---
name: WP38 — SIMD, the open acceptance follow-ups and the reopened speed stages
overview: S0 to S15 and S17 have landed. Four stages are left — S18 measures fast-math as the default without touching the compiler, S19 lets a `--profile wasi` build take `--cpu simd128`, S16 builds the fast default only if S18 clears its bar, and S20 measures 256-bit vectors without touching the compiler.
spec: docs/wp38-simd.md
priority: 80
issue: 1865
labels: [ready]
stages:
  - id: s11-checksum-ll
    title: WP38 S11 — decide whether checksum.ll may move for every nish/compress importer
    goal: The owner's ruling on the shared checksum.ll is recorded with the size evidence it asks for and a CI shard log that confirms the wasi Adler-32 row on main, or, if a size grew, the seam is moved out of the shared module.
    verification: node tests/run.js adler32 && node tests/run.js compress_checksum && node tests/nish-cmp.js && npm run lint && node docs/check-links.mjs
    status: completed
    issue: 1494
    todos:
      - id: s11-decide
        content: Record the owner's ruling, its condition and the sizes in docs/wp38-simd.md section 7 — see WP38 S11 — decide whether checksum.ll may move
        status: completed
      - id: s11-sizes
        content: Build one nish/compress importer with the compiler at the seam's squash commit (#1451) and at its parent, and compare the linked .text and the wasm32 module size — see WP38 S11 — decide whether checksum.ll may move
        status: completed
      - id: s11-wasi-evidence
        content: Read the adler32 kernel wasi row in a CI shard log on main, built with a sysroot, and cite it in the issue — see WP38 S11 — decide whether checksum.ll may move
        status: completed
      - id: s11-move-seam
        content: Only if either size grew, move the nish_adler32_hw seam out of std/compress/checksum.ts so a program that does not call adler32Update keeps checksum.ll byte for byte — see WP38 S11 — decide whether checksum.ll may move
        status: completed
  - id: s12-sign-float
    title: WP38 S12 — Math.sign on floats at or below the C twin on bench/math sign-float
    goal: bench/math sign-float is at or below the C -O3 twin outside the noise band, with Math.sign of -0, NaN and +0 exact against Node.
    verification: node tests/run.js math && node tests/differential/run.js --compiler build/nish --only math && node tests/run.js performance && WASI_SYSROOT=/usr node tests/run.js wasi && npm run check && npm run lint
    status: completed
    issue: 1043
    todos:
      - id: s12-asm
        content: Compare the asm of the sign-float kernel with the C twin's to find the extra branch, NaN or -0 fix-up or lost select — see WP38 S12 — Math.sign on floats
        status: completed
      - id: s12-lowering
        content: Change the Math.sign float lowering in src/codegen/builtins.ts, keeping -0, NaN and +0 exact against Node, with a case that fails without the change — see WP38 S12 — Math.sign on floats
        status: completed
      - id: s12-cases
        content: Add +Infinity, -Infinity and a subnormal of each sign to tests/cases/math_sign.ts, which lacks them — see WP38 S12 — Math.sign on floats
        status: completed
      - id: s12-measure
        content: Measure the kernel interleaved with an A/A noise band and put the table in the PR body and the figures in the commit's Measured trailer — see WP38 S12 — Math.sign on floats
        status: completed
  - id: s13-rounding-acceptance
    title: WP38 S13 — the SSE4.1 rounding acceptance gaps, benches and edge tests
    goal: All 10 bench/math kernels are measured against main's A/A pair and the twins with the table posted, a whole-suite bench of the rounding change against its parent is recorded, and math_rounding checks which path ran and compares with Node.
    verification: node tests/run.js math_rounding && node tests/differential/run.js --compiler build/nish --only math_rounding && npm run lint
    status: completed
    issue: 1044
    todos:
      - id: s13-bench-math
        content: Measure all 10 bench/math kernels, atan2, tan, hypot, min, max and the sign-float median among them, against main's A/A pair and the C, Rust and Go twins — see WP38 S13 — the SSE4.1 rounding acceptance gaps
        status: completed
      - id: s13-whole-suite
        content: 'Run the whole-suite node bench/run.mjs with #960''s compiler against its parent''s and name any regression — see WP38 S13 — the SSE4.1 rounding acceptance gaps'
        status: completed
      - id: s13-post
        content: 'Post both tables as one comment on #1044, which its Done when asks for, naming each regression or saying there is none — see WP38 S13 — the SSE4.1 rounding acceptance gaps'
        status: completed
      - id: s13-edges
        content: 'Add the missing edges to tests/cases/math_rounding.ts (±1.5, ±2.5, ±0.49999999999999994, 2^52, the negative largest subnormal); landed with #1317 — see WP38 S13 — the SSE4.1 rounding acceptance gaps'
        status: done
      - id: s13-path
        content: Check which path ran, libm under NISH_SIMD=scalar and roundsd by default, in a check that fails when the dispatch is reverted — see WP38 S13 — the SSE4.1 rounding acceptance gaps
        status: completed
      - id: s13-node-compare
        content: Give math_rounding a main so a differential run compares it with Node — see WP38 S13 — the SSE4.1 rounding acceptance gaps
        status: completed
  - id: s14-v4-narrow
    title: WP38 S14 — re-measure x86-64-v4 with 256-bit vectors and no gathers
    goal: The v4 variants are measured against x86-64-v3 and recorded, either as measured and not built or, on the bar, as Q12 for the owner, who decides whether one ships as --cpu x86-64-v4.
    verification: node bench/simd-s0.mjs --only vec3 --self --runs 1 --level x86-64-v3 --level x86-64-v4+prefer256+nogather && node tests/run.js ct_asm && node tests/run.js simd && npm run lint && node docs/check-links.mjs
    status: completed
    issue: 2230
    todos:
      - id: s14-bench-variants
        content: Let bench/simd-s0.mjs take a level with extra clang flags, e.g. x86-64-v4+prefer256 and x86-64-v4+nogather — see WP38 S14 — re-measure x86-64-v4
        status: completed
      - id: s14-measure
        content: Measure v3, v4 and the three v4 variants in the same rotating rounds with a byte-identical copy as the band, two samples, on an AVX-512 machine named by CPU model — see WP38 S14 — re-measure x86-64-v4
        status: completed
      - id: s14-ct
        content: Only for a variant that clears the timing bar — read both constant-time checkers at its flags, without changing them, and record the answer — see WP38 S14 — re-measure x86-64-v4
        status: completed
      - id: s14-record
        content: Record the table and the verdict under S2's later levels in docs/wp38-simd.md section 7, and file Q12 in section 8 only if a variant clears the bar — see WP38 S14 — re-measure x86-64-v4
        status: completed
      - id: s14-ship
        content: Not in this stage's PR — on the bar and the owner's Q12 answer, file a new stage that adds the winning variant as x86-64-v4, with its own Owns — see WP38 S14 — re-measure x86-64-v4
        status: completed
  - id: s15-wasm-simd128
    title: WP38 S15 — the simd128 level for the wasm and wasi profiles
    goal: A measured bar decides whether --cpu simd128 ships; if it does, nish build takes the flag with its one wasm profile, wasi, as scripts/build.sh already does for all three of its own, and the capability report records it.
    verification: node bench/wasm-simd128.mjs --runs 1 && node tests/run.js simd && node tests/run.js wasm-host && WASI_SYSROOT=/usr node tests/run.js wasi && node tests/run.js wasm-size && node tests/run.js performance && npm run check && npm run lint && node examples/break-web/build.mjs --check
    status: completed
    issue: 2231
    todos:
      - id: s15-bench
        content: Add bench/wasm-simd128.mjs, which builds index-of-any, the nish/bytes runs, regex scan and the simd-s3a kernels for wasm32-wasi with and without -msimd128 and times them under Node WASI against a byte-identical copy — see WP38 S15 — the simd128 level
        status: completed
      - id: s15-measure
        content: Run it twice, with the module sizes, and record the table and verdict in docs/wp38-simd.md section 7 — see WP38 S15 — the simd128 level
        status: completed
      - id: s15-flag
        content: 'Only on the bar — accept --cpu simd128 with --profile wasi in src/compile.ts, refuse it natively and under nish run, which builds natively, and pass it to scripts/build.sh, which has it since #3271 — see WP38 S15 — the simd128 level'
        status: completed
      - id: s15-tests-docs
        content: Only on the bar — a wasi round trip, a native refusal and a cache-key and capability-report check for the flag, the LANGUAGE.md --cpu rule, docs/guide/language/simd.md and the CLI page, and the regenerated break-web help — see WP38 S15 — the simd128 level
        status: completed
  - id: s17-reduction-recipe
    title: WP38 S17 — the measured chunked-loop and several-accumulator recipe
    goal: The guide and the cookbook show how to write a float reduction and a checked loop that vectorise, each with the figures that prove it, or the stage records that the recipe missed its bar.
    verification: node bench/reduce-recipe.mjs on x86-64 and in the simd-arm64 CI job; node tests/run.js simd && NISH=build/nish bash docs/cookbook/regen.sh --check && node docs/check-links.mjs && npm run lint
    issue: 2233
    status: completed
    todos:
      - id: s17-bench
        content: Add bench/reduce-recipe.ts and its driver, timing a one-accumulator f64 sum against a four-accumulator and an f32x4 form, and an element loop against its chunked form, under --strict-float — see WP38 S17 — the measured chunked-loop and several-accumulator recipe
        status: done
      - id: s17-measure
        content: Measure on x86-64 and on CI's AArch64 runner, two samples each, and record the table in docs/wp38-simd.md section 7 — see WP38 S17 — the measured chunked-loop and several-accumulator recipe
        status: done
      - id: s17-check
        content: Only on the bar — a tests/run.js check that each recipe loop's IR holds a vector body, as the existing vectorisation checks do — see WP38 S17 — the measured chunked-loop and several-accumulator recipe
        status: done
      - id: s17-docs
        content: Only on the bar — a section in docs/guide/language/simd.md and a docs/cookbook entry, quoting the measured figures and the commit that produced them — see WP38 S17 — the measured chunked-loop and several-accumulator recipe
        status: done
  - id: s18-fast-math-measure
    title: WP38 S18 — measure fast-math as the default
    goal: Section 7 of docs/wp38-simd.md says, from two samples, whether flag set R or F clears the bar, what X would add, and how many test outputs each set moves away from Node.
    verification: npm run build && node bench/fast-math.mjs --runs 1 && node tests/run.js bench && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs
    status: pending
    issue: 4610
    todos:
      - id: s18-bench
        content: Write bench/fast-math.mjs, which rewrites emitted .ll with a flag set, and its kernel bench/fast-math.ts, with the exemptions a shipped emitter would make — see WP38 S18 — measure fast-math
        status: pending
      - id: s18-measure
        content: Measure R, F and X at the baseline and at x86-64-v3, two samples each, then a whole-suite run of the best of R and F against the strict build — see WP38 S18 — measure fast-math
        status: pending
      - id: s18-drift
        content: Count, for each set, the tests/differential cases and tests/cases programs whose output changes against Node without --deterministic — see WP38 S18 — measure fast-math
        status: pending
      - id: s18-record
        content: Record the tables, the verdict and the commands in docs/wp38-simd.md section 7, and the owner's answers as the next free Q row in section 8; on a miss, put the figures beside section 9's decline — see WP38 S18 — measure fast-math
        status: pending
  - id: s19-simd128-wasi
    title: WP38 S19 — a WASI build takes --cpu simd128
    goal: "`nish <file> --cpu simd128 --profile wasi --link out.wasm` builds a module that runs under Node's WASI with simd128 in its code; a native build still refuses the flag with exit 2."
    verification: npm run build && node tests/run.js simd && node tests/run.js cpu-level && node tests/run.js cli && node tests/run.js page-c && WASI_SYSROOT=/usr node tests/run.js wasi && node tests/run.js selfhost && node tests/run.js guide && node scripts/gen-reference.mjs --check && node examples/break-web/build.mjs --check && npm run check && npm run lint
    issue: 3712
    status: pending
    todos:
      - id: s19-accept
        content: Accept the level in src/compile.ts for --profile wasi, with and without --link, and pass it to the emitter and scripts/build.sh; keep the native, nish run and x86-64-v3-on-wasm refusals — see WP38 S19 — simd128 under --profile wasi
        status: pending
      - id: s19-tests
        content: A built module that runs under Node's WASI and holds v128 code, a check that the capability report carries the level, and the native refusal; each fails with its branch reverted — see WP38 S19 — simd128 under --profile wasi
        status: pending
      - id: s19-docs
        content: The --cpu rule in docs/LANGUAGE.md and the guide's CLI, interop and simd pages, with the slower rows and the host that refuses the module; fix the stale comments — see WP38 S19 — simd128 under --profile wasi
        status: pending
  - id: s20-simd256-measure
    title: WP38 S20 — measure 256-bit vectors against pairs of 128-bit ones
    goal: Section 7 of docs/wp38-simd.md says, from two samples, whether a 256-bit vector beats the same kernel written as pairs of 128-bit vectors by 1.5x at x86-64-v3 without losing at the default target, and Q4 carries the verdict.
    verification: npm run build && node bench/simd-s3a.mjs --runs 1 --self && node tests/run.js bench && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs
    issue: 4334
    status: pending
    todos:
      - id: s20-bench
        content: Add vector_size(32) forms and a mandelbrot kernel to bench/simd-s3a.mjs, each beside the same kernel written as pairs of 128-bit vectors, and a way to build the C forms at x86-64-v3 — see WP38 S20 — measure 256-bit vectors against pairs of 128-bit ones
        status: pending
      - id: s20-measure
        content: Take two samples at the default target and at x86-64-v3, each with a byte-identical copy as the noise band — see WP38 S20 — measure 256-bit vectors against pairs of 128-bit ones
        status: pending
      - id: s20-record
        content: Record the tables, the verdict and the commands in docs/wp38-simd.md section 7 and under Q4 in section 8; on a clear, write the decision for the owner with its build cost — see WP38 S20 — measure 256-bit vectors against pairs of 128-bit ones
        status: pending
  - id: s16-fast-math-default
    title: WP38 S16 — fast-math by default, strict under --strict-float and --deterministic
    goal: Only if S18 clears its bar, a default build emits the chosen flag set on a program's own float operations, and --strict-float or --deterministic gives Node's answers.
    verification: npm run build && node tests/run.js deterministic && node tests/run.js float-corpus && node tests/run.js simd && node tests/run.js cpu-level && node tests/run.js page-c && node tests/run.js guide && node scripts/gen-reference.mjs --check && node examples/break-web/build.mjs --check && node tests/differential/run.js --compiler build/nish && node tests/run.js selfhost && WASI_SYSROOT=/usr node tests/run.js wasi && node tests/nish-cmp.js && npm run check && npm run lint && NISH=build/nish bash docs/cookbook/regen.sh --check
    issue: 2232
    status: pending
    todos:
      - id: s16-strict-flag
        content: Add --strict-float to src/compile.ts, implied by --deterministic, with its cache key, capability report entry, docs and help — see WP38 S16 — fast-math by default
        status: pending
      - id: s16-emit
        content: Emit the chosen flags in src/codegen/ops.ts, src/features/simd/simd.ts (float ops and sum) and the float builtins, and drop them under --strict-float — see WP38 S16 — fast-math by default
        status: pending
      - id: s16-fallout
        content: Regenerate the goldens, the cookbook and the reference, add the nish-cmp DECLARED entries, move the differential harness to --strict-float, and check that the bootstrap compiler's output is unchanged — see WP38 S16 — fast-math by default
        status: pending
      - id: s16-docs
        content: Rewrite the no-fast-math rules in docs/LANGUAGE.md, docs/guide, bench/README.md, docs/wp9-optimisation.md and src/features/simd/simd.ts — see WP38 S16 — fast-math by default
        status: pending
---

# WP38 — SIMD, the open acceptance follow-ups

## Context
All 10 of 10 roadmap stages have landed (S0 to S10, `--cpu x86-64-v3`, `nish:simd`, the AES-GCM, SHA-256, ChaCha20, CRC-32 and Adler-32 kernels, and the measured-not-built `--cpu` levels) — see [the design note](../../docs/wp38-simd.md). No roadmap box is open. Design note: [docs/wp38-simd.md](../../docs/wp38-simd.md). S11 to S15 and S17 have since landed. S18, S19, S20 and S16 are what is left.

S14 to S17 reopen WP38 after [The state of SIMD in Rust in 2026](https://shnatsel.github.io/state-of-simd-rust-2026/) was read against this design. The survey confirms most of what WP38 decided: generic LLVM vector IR rather than target intrinsics, 128-bit vectors (SVE is "effectively 128-bit"), a baseline default with run-time dispatch in the runtime, and no AVX-512 by default. It points at four gaps, and these stages take them. The owner has also reversed one decline: fast-math should be the default for a build that does not have to match its TypeScript reading, not an opt-in (S16).

**Shared (append-only):**
- `docs/wp38-simd.md`: each stage adds its own subsection to section 7 and its own row to section 8 (S18 takes the next free Q number when it lands). Section 9 and any other sentence a result contradicts belong to the stage whose result it is.
- `tests/run.js` and `tests/suite/*.js`: a stage adds its checks beside the section they extend. A sentence a stage makes false may be edited by that stage.
- `tests/nish-cmp/`: `DECLARED` entries, one new file per stage.
- `docs/LANGUAGE.md`: each stage edits only the rule its change moves.
- `bench/README.md`: a stage that adds or extends a bench edits only that bench's entry, except the twin rule, which is S16's.
- `docs/cookbook/`: a stage adds or edits only its own entry.
- `THIRD_PARTY_NOTICES.md`, `tests/section-reads.json`, `scalar.config.json`: a stage adds only the rows its own files need.
- `bench/instructions.json`: rows written by `node bench/run.mjs --instructions --update`.

## Acceptance
Derived from the six open issues, before the stages were built. Each is checked on `main` after the last merge.

1. Section 7 of `docs/wp38-simd.md` gives, for #1451's squash commit and its parent, the linked `.text` and the wasm32 module size of a `nish/compress` importer that never calls `adler32Update`, with the commands. Rerunning them gives the same answer: neither size grew, or the seam now sits outside `checksum.ll`. It also quotes a wasi row from a CI log on `main`.
2. `bench/math` `sign-float` on `main`, in 5 or more interleaved rounds, has a minimum at or below the C twin's plus the copy's band, or section 7 records the best lowering found, with both sides' figures and asm.
3. `Math.sign` of `-0`, `+0`, NaN, both infinities, a subnormal, and a positive and a negative number prints the same as Node.
4. Section 7 holds the `bench/math` table for all ten kernels against the copy and the C, Rust and Go twins, and the whole-suite table, each with rounds, medians, spreads, band and CPU model.
5. A rounding program prints the same under Node, by default and under `NISH_SIMD=scalar`, and a named check fails when either of the two builds takes the other's path.
6. `node bench/simd-s0.mjs --level x86-64-v4+prefer256+nogather --only nbody --runs 1` runs, and section 7 records a verdict on each v4 variant from two samples.
7. `nish <file> --cpu simd128 --profile wasi --link out.wasm` builds a module that runs under Node's WASI, prints what the plain module prints, and holds `v128` instructions. The same flag on a native build, and under `nish run`, exits 2. `docs/LANGUAGE.md` and the guide say which rows are slower and that a host without simd128 refuses the whole module.
8. `node bench/fast-math.mjs --runs 1` runs, and section 7 records the verdict on sets R, F and X with the count of outputs that drift from Node.
9. If S18's bar cleared, an f64 sum is faster by default than under `--strict-float`; `--strict-float` and `--deterministic` print what Node prints; `x !== x` and `Number.isNaN(NaN)` still answer true by default. If it did not clear, no float operation in emitted IR carries a fast-math flag, and section 9 keeps its decline with the figures beside it.
10. `node bench/simd-s3a.mjs --runs 1 --self` runs the 256-bit forms beside their 128-bit pairs, and `docs/wp38-simd.md` records the verdict in section 7 and under Q4 from two samples at the default target and at `x86-64-v3`, saying what was not measured. #4334 is closed on a miss, or carries the owner's decision with its build cost on a clear. No 256-bit type is added to `nish:simd` by this run.

**Merge order:** S18, S19 and S20 are independent and run together. S16 starts only after S18 has merged with its bar cleared, and after S19, because both edit `src/compile.ts` and the CLI pages. If the bar misses, S16 is not built: S18's PR closes #2232 with the figures.

## WP38 S11 — decide whether checksum.ll may move for every nish/compress importer
#1494, escalated from the #1429 run: 6 of 7 acceptance criteria were met. Criterion 4 is partial: a program's own module does not move, but `checksum.ll`, which every importer of `nish/compress` writes, gains the `nish_adler32_hw` branch in `adler32Update`. `tests/nish-cmp.js` declares it; section GC drops the unused function so binaries are unaffected. CRC-32's seam (#1062) moved `checksum.ll` the same way. The wasi half was run only in the s8 worker's container (30/0); the acceptance container had no `libclang_rt.builtins-wasm32.a`.
Likely files: `std/compress/checksum.ts`, `tests/nish-cmp.js`.

**Owns:** `std/compress/checksum.ts`, `src/features/simd/kernels.ts`, `src/checker/std-modules.ts`, `tests/cases/simd_adler32.*`, `tests/link/std_compress_adler_*/**`, `tests/link/compress_checksum_window/**`

### Decided (2026-12-21, by the owner)
Accept, on size evidence ([#1494](https://github.com/amritk/nish/issues/1494)): the shared `checksum.ll` move stays accepted on condition that the PR quotes one `nish/compress` importer's linked `.text` and its wasm32 module size at both commits, and reads the wasi row from a CI shard log on `main` built with a sysroot. If either size grows, the answer switches to putting the seam outside the shared module.

**Measure.** The two commits are the squash commit of #1451 (which added the seam) and its parent; a fresh cloud clone is shallow, so fetch both by SHA. Take an importer that does not call `adler32Update`, so the figure shows what an unrelated user pays, and one that does, for contrast. The condition is on the first. Record the commands, both sizes, the job and the log line in section 7.

**If a size grew**, move the `nish_adler32_hw` seam to its own module in `std/compress/`, with `checksum.ll` back to its bytes before #1451 apart from later changes, and update the `DECLARED` entry in `tests/nish-cmp.js` to match. That module is a new file this stage owns. The compiler finds the seam by module name, so the move also changes `isAdler32Seam` in `src/features/simd/kernels.ts` and the module predicate beside `isCompressChecksumModule` in `src/checker/std-modules.ts`; without them the kernel call is lost with no error. Neither file changes if no size grew.

## WP38 S12 — Math.sign on floats at or below the C twin on bench/math sign-float
#1043: at the default x86-64 target Nish's sign-float min is 347 to 352 ms against C's 334, about 4 to 5 percent behind and outside the roughly 1 ms band on the min; main's two byte-identical builds measure 348, so #960 did not introduce it. The suspect is the `Math.sign` float lowering in `src/codegen/builtins.ts`. The bar from #943 is at or below the fastest same-baseline twin on every `bench/math` kernel.

The lowering is `emitMathSign`: `llvm.copysign(1.0, x)`, `fcmp ueq x, 0.0` and a `select`. The C twin is `bench/math.c`. If the best lowering found does not reach the bar, the PR says so with the table and the asm of both sides, and changes the lowering only if it is still faster outside the band. The twin's source and flags do not change to close the gap.

**Owns:** `src/codegen/builtins.ts`, `tests/cases/math_sign.*`

## WP38 S13 — the SSE4.1 rounding acceptance gaps, benches and edge tests
#1044, from #960's acceptance pass (#949): criteria 5 and 7 are partial and the code has no known defect. atan2, tan, hypot, min and max were never benchmarked on #960's head; sign-float's median is 377 against main A's 355, outside main's own A/A spread of 16 ms (the mins agree, 347 against 348); round's C and Rust twin figures come from the earlier race and no Go figure is given. No whole-suite run was posted. Test gaps: nothing checks that the libm path ran under `NISH_SIMD=scalar` or that the default run took `roundsd`; `math_rounding` exports `test()`, not `main`, so no Node differential runs. The "Done when" boxes in the issue: kernels measured and table posted, whole-suite bench posted, and optionally the edges and path check. The edges landed with #1317.

The bench/math table is measured on `main` after S12, against a byte-identical copy as the band and the C, Rust and Go twins, in 5 or more interleaved rounds. The whole-suite run is history: the compiler at #960's squash commit against the one at its parent, fetched by SHA. If one of them no longer builds with today's tools, record the error and run `main` against `main` under `NISH_SIMD=scalar` instead, and say that is what was run. Both tables go in section 7.

**Owns:** `tests/cases/math_rounding.*`

## Approach — measure, then build
Each of S14 to S17 follows WP38's own pattern ([docs/wp38-simd.md](../../docs/wp38-simd.md) section 7, S2 and S3a): the stage first builds the bench, measures it, and records the table and verdict in section 7. It writes code a user sees only when the bar clears. A bar that misses is a finished stage too: its result is a "measured, not built" entry in section 7, as the AArch64 levels and v4 got. Each figure is a minimum and median against a byte-identical copy, so the copy's spread is the noise band, in two samples, on a named machine, with the commit that produced it (`CLAUDE.md` → "A bench side is the code it names"). Where a stage changes a decision recorded in section 8 or a decline in section 9, it adds the figures and files a new question (Q12 onward) for the owner before it builds. S16's question is already decided (below), so S16 records it and builds on the bar; S14's is not, so S14 stops at the record.

S14, S15 and S16 are independent while they measure; S16's ship half waits for S15, because both edit `src/compile.ts`. S17 waits for S16, because whether LLVM reassociates a one-accumulator sum by itself decides who the recipe is for. S17 landed first anyway (#2233, closed 2026-12-17), measured under the default build, which is the strict IEEE build while S16 is pending; if S16 ships, the recipe's float half is re-measured under `--strict-float` and the page says it applies there only.

## WP38 S14 — re-measure x86-64-v4 with 256-bit vectors and no gathers
Q11 (2026-11-12) kept `x86-64-v4` out: it is 3.6–7.4% slower than `x86-64-v3` on spectral and gains on neither nbody nor vec3 ([docs/wp38-simd.md](../../docs/wp38-simd.md), "S2's later levels"). That run never isolated why. The survey names two known causes. One is 512-bit code on its own. The other is LLVM's AVX-512 autovectoriser emitting gathers and scatters, which it reports as 1.75x slower on Intel (llvm#70259) and 4x slower on AMD (llvm#91370). clang 18, the version CI uses, accepts both remedies: `-mprefer-vector-width=256` and `-mno-gather -mno-scatter`.

**Measure.** Extend `--level` in [bench/simd-s0.mjs](../../bench/simd-s0.mjs) to take extra clang flags (for example `x86-64-v4+prefer256`, `x86-64-v4+nogather`, `x86-64-v4+prefer256+nogather`). `bench/simd-s0.mjs` is the only code it changes. Run `--only nbody,vec3,spectral --self --runs 15` with v3, v4 and the three variants in the same rotating rounds, twice. This container has AVX-512 F, BW, CD, DQ, IFMA, VBMI and VL; name the CPU model in the record.

**Bar.** This is Q11's criterion. A variant must beat `x86-64-v3` outside the copy's band at the minimum on at least one of the three programs, in both samples, and be no slower than v3 beyond the band on any of them. It must also clear S2's original bar against the baseline, and both constant-time checkers must read it cleanly (`node tests/run.js ct_asm`'s reads made at the variant's flags in a scratch run; CT-16 in [docs/security/ct-verification.md](../../docs/security/ct-verification.md)).

**In the run that measures it,** the stage ends at the record. If a variant clears the bar, the PR files Q12 with the figures and leaves #2230 open for the owner's answer; if none does, the PR closes #2230 as measured, not built.

**Owns:** `bench/simd-s0.mjs`

**Ship, only on the bar and the owner's Q12 answer.** This stage does not write it. The owner's yes to Q12 files a new stage under #1865, ordered after whichever of S15 and S16 last edits `src/compile.ts`. It adds the variant to `CPU_LEVEL` in [src/compile.ts](../../src/compile.ts) as `x86-64-v4`, with its flags in [scripts/build.sh](../../scripts/build.sh). It keys the variant in the caches and `nish run`, records it in the capability report, and changes the CT-16 reads, the `--cpu` rule in `docs/LANGUAGE.md`, the CLI guide page and the regenerated break-web help.

## WP38 S15 — the simd128 level for the wasm and wasi profiles
[docs/wp38-simd.md](../../docs/wp38-simd.md) section 5 plans `-msimd128` as a level for the wasm and wasi profiles "behind the same flag". Half of it has shipped: since #3271, `scripts/build.sh --cpu simd128` builds the module and the runtime units with `-msimd128` for `wasm`, `wasm-host` and `wasi`, and `bench/wasm-host-json` measured JSON decoding with it. The other half has not. `nish build --cpu simd128 --profile wasi` still answers "unknown cpu level `simd128`; the one accepted is x86-64-v3" and exits 2, and nobody has measured the kernels the runtime holds simd128 paths for ([runtime/runtime-bytes.c](../../runtime/runtime-bytes.c), [runtime/runtime-simd.c](../../runtime/runtime-simd.c)). wasm has no run-time feature detection, so the level has to be chosen at build time, and an opt-in flag is the right shape.

**Measure.** Add `bench/wasm-simd128.mjs`. It builds `bench/index-of-any.ts`, a `nish/bytes` run, the regex scan and the `bench/simd-s3a` kernels for wasm32-wasi with and without `-msimd128`, and times them under Node's WASI against a copy. It builds through `scripts/build.sh --cpu simd128`, the path a user takes. It also reports the module and runtime sizes against the `wasm-size` budgets.

**Bar.** S3's bar: at least 1.5x at the minimum on at least one kernel, in both samples, with no kernel slower beyond the band and the size growth within the `wasm-size` budgets.

**Ship, only on the bar.** [src/compile.ts](../../src/compile.ts) accepts `--cpu simd128` with `--profile wasi`, the only wasm profile the CLI has (`PROFILE_NAMES`), and refuses it natively, under `nish run` (which builds natively), and refuses `x86-64-v3` on wasm as it does today. `wasm` and `wasm-host` are `scripts/build.sh` profiles and already take the level there. The refusal is a command-line usage error with exit 2, like the other `--cpu` refusals, checked in `tests/run.js`. #2231 asks for a new diagnostic with a `tests/link` negative; this departs from it on purpose, because no `--cpu` refusal has a code, and the PR says so. The run-cache key and the capability report's `"cpu"` already carry whatever level was given; a check pins that they carry this one. `scripts/build.sh` needs no change. The flag also gets `docs/LANGUAGE.md`, [docs/guide/language/simd.md](../../docs/guide/language/simd.md), the CLI guide page and the regenerated break-web help. The page says that a host without simd128 refuses the whole module.

**Owns:** `bench/wasm-simd128.mjs`, `src/compile.ts`, `src/driver/cli-style.ts`, `docs/guide/using-nish/cli.md`, `docs/guide/using-nish/interop.md`, `docs/guide/using-nish/c-in-a-page.md`, `docs/guide/language/simd.md`, `tests/nish/cli.ts`

## WP38 S17 — the measured chunked-loop and several-accumulator recipe
The survey's practical answer to fragile autovectorisation is to loop over fixed-size chunks and read the assembly. In Nish, two things block vectorisation: the extra exits that the overflow and bounds checks add (wp38 section 2.2), and IEEE order on a float accumulator. wp38 already measured the accumulator effect in C, 1.9x from a second accumulator and 2.3x from four (section 3), but no Nish user is told. After S16, the float half of the recipe matters only under `--strict-float`; the chunked-loop half matters everywhere.

**Measure.** `bench/reduce-recipe.ts` and its driver time, under `--strict-float` (or the default build, if S16 did not ship):
- a one-accumulator f64 sum against a four-accumulator form and an `f32x4`/`f64x2` form;
- an element loop with checked indexing against its chunked form, where one guard per chunk lets the prover discharge the inner indices.

Run it on x86-64 here and on CI's `ubuntu-24.04-arm` runner, in a step added to the `simd-arm64` job for one run, two samples each.

**Bar.** At least 1.5x at the minimum for each form the page recommends, on both architectures. A form that misses it is left out of the page, with its figures in section 7.

**Ship, only on the bar.** Add a "Writing loops that vectorise" section to [docs/guide/language/simd.md](../../docs/guide/language/simd.md) and a cookbook entry under `docs/cookbook/` (regenerated with `docs/cookbook/regen.sh`), each quoting the figures and the commit that produced them. Add a `tests/run.js` check that each recommended loop's IR holds a vector body, beside the existing vectorisation checks ([docs/ARCHITECTURE.md](../../docs/ARCHITECTURE.md)).

## WP38 S18 — measure fast-math
Split out of S16 (#2232), because the measurement needs no `src/` change and so waits for nobody. [docs/wp38-simd.md](../../docs/wp38-simd.md) section 9 declines fast-math because its answers change with the optimiser. The owner has reversed the principle: a build for Nish alone should be as fast as it can be, and must agree with Node only when asked to. What it would buy is the wp9 gap: an i32 sum vectorises to about 0.24 cycles per element, while an f64 sum is one serial `addsd` at about 3.4 ([docs/wp9-optimisation.md](../../docs/wp9-optimisation.md)).

**Measure.** `bench/fast-math.mjs` takes each float bench program's `.ll` from the current compiler and adds a flag set to every `fadd`, `fsub`, `fmul`, `fdiv`, `frem` and `fneg`, to the float intrinsic calls and to `llvm.vector.reduce.fadd`. It links each at the baseline and at `x86-64-v3`, and times them against the strict build and a byte-identical copy. The rewrite leaves alone what a shipped emitter would: every op in a `std/` module, and the `fadd x, 0.0` of `src/features/collections/emit.ts` that turns `-0` into `+0`, which `nsz` would fold away. The programs are `bench/nbody.ts`, `bench/spectral.ts`, `bench/vec3.ts`, `bench/math.ts`, `bench/par-nbody.ts` and the f64 sum and dot kernel in `bench/fast-math.ts`.

| Set | Flags | Why it is measured |
| --- | --- | --- |
| R | `reassoc contract` | Reductions vectorise, and FMA fuses at v3 |
| F | `reassoc contract arcp afn nsz` | LLVM's `fast` without the NaN and infinity assumptions |
| X | `fast` | For information only: the ceiling |

The stage also counts, for each set, the `tests/differential` cases and `tests/cases` programs whose output changes against Node without `--deterministic`. That count is the cost.

**Bar.** At least 10% at the minimum on at least one float program, in both samples, and no program slower than the copy's band over every program `node bench/run.mjs` times, its `.ll` rewritten the same way. F is the set to clear it; R is the fallback if F adds nothing beyond the band. On a miss the PR closes #2232, and section 9's decline stands with the figures.

`bench/README.md` gets one entry for the new bench.

**Owns:** `bench/fast-math.mjs`, `bench/fast-math.ts`

## WP38 S19 — simd128 under --profile wasi
#3712. S15 measured simd128 and missed its bar, which judged it as a default. On 2026-12-22 the owner had it judged again as an opt-in flag: the size ceilings of default builds do not apply, and slower rows are documented rather than disqualifying.

Most of it has landed since. #4479 accepts `nish --target wasm32 --cpu simd128` for a page's module and marks every function `+simd128`, and `scripts/build.sh` takes the level on `wasm`, `wasm-host` and `wasi`. What is left is the driver: [src/compile.ts](../../src/compile.ts) still refuses the level with `--profile wasi`, with `--link` and with `--target wasm32-wasi`.

- Accept it for `--profile wasi`, with and without `--link`, and for `--target wasm32-wasi` without `--link`. Set `opts.simd128` and pass the level to `scripts/build.sh`, which needs no change.
- `--link` with `--target wasm32-wasi` and no `--profile wasi` stays refused: today that command links a native executable, whatever the level (recorded as its own follow-up, not fixed here). `--link` beside a page's `--target wasm32` stays refused too.
- Keep the refusals: natively and under `nish run`, a usage error with exit 2 and no diagnostic code, as every other `--cpu` refusal; and `x86-64-v3` on wasm.
- The capability report's `"cpu"` already carries the level; a check pins that it carries this one. The run cache serves only `nish run`, which refuses the level.
- `tests/page-c/calls.js` pins the refusals this stage removes: move those rows to accepts, and keep the native row with its new wording.
- Document the slower rows S15 recorded (`mat-vec-checked` about 8%, `regex-property` 0.6%) and that a host without simd128 refuses the whole module.
- NL9029 and NL9030 stay silent on wasm. Their comment in `src/features/simd/hints.ts` says wasm32 is built without simd128, which is no longer always true: correct it.

If the help text changes, regenerate `docs/site/break/`. 
**Owns:** `src/compile.ts`, `src/driver/cli-style.ts`, `src/driver/options.ts`, `src/features/simd/hints.ts`, `tests/page-c/calls.js`, `tests/nish/cli.ts`, `docs/guide/using-nish/cli.md`, `docs/guide/using-nish/interop.md`, `docs/guide/using-nish/c-in-a-page.md`, `docs/guide/language/simd.md`

## WP38 S16 — fast-math by default
#2232. **Built only if S18 clears its bar.** The strict reading stays under `--deterministic`, which already promises Node's answers, and under a new `--strict-float`; the default becomes fast.

### Decided (2026-11-24, by the owner)
1. **The flag set is F**, `reassoc contract arcp afn nsz`, falling back to R if F adds nothing over R beyond the band. `nnan` and `ninf` are never emitted. They do not change the rounding; they make an operation on a NaN or an infinity poison. LLVM then folds `x !== x`, `Number.isNaN` and `isFinite` to constants, and a branch or index on poison is undefined behaviour, which would put the bounds prover's guarantees behind the user's floats. Set X is measured for information only.
2. **The strict trigger is a new `--strict-float` flag**, which `--deterministic` implies. It turns fast-math off and changes nothing else, so a program that must match Node can still use the clock, the file system or the network that `--deterministic` refuses. The differential harness passes it.

S18 records these in section 8 with the stage's figures. If the bar misses, they lapse with section 9's decline.

**Ship.** The owner's answer above is the decision; no further question is asked.
- Add `--strict-float` to [src/compile.ts](../../src/compile.ts), implied by `--deterministic`, keyed in the caches and `nish run`, recorded in the capability report, with its `docs/LANGUAGE.md` rule, CLI guide page and regenerated break-web help.
- Emit the chosen flags from `floatOpcode` and its callers in [src/codegen/ops.ts](../../src/codegen/ops.ts), the float ops and `sum` in [src/features/simd/simd.ts](../../src/features/simd/simd.ts), and the float builtins. Omit them under `--strict-float`.
- Keep every float op of a `std/` module strict in every build. `std/math.ts` rounds by adding and subtracting 6755399441055744, and `reassoc` folds that pair to its input, so `nish/math`'s trigonometry would answer wrongly, not just less exactly. The flags are per instruction, so a strict op stays strict when it is inlined into a program. The `fadd x, 0.0` in `src/features/collections/emit.ts` stays strict for the same reason. A `tests/run.js` check holds both, and fails when either exemption is removed. The PR and `docs/LANGUAGE.md` state the rule, and that a program which writes such a rounding pair itself needs `--strict-float`.
- Keep `-ffp-contract=off` on the C runtime: its float code is exact or integer-only, and nothing has measured a gain there.
- `--cpu x86-64-v3` stops promising the baseline's floats in a default build, because `contract` lets the backend fuse a multiply and an add there. The promise holds under `--strict-float`: rewrite it in `docs/LANGUAGE.md` and the `scripts/build.sh` comment, and give the `cpu-level` checks the flag.
- `tests/gfx/checks/raytrace.js` requires `bench/gfx-raytrace/main.ts` to draw the same bits as its C twin: build it with `--strict-float`.
- The stage may change any existing check in `tests/suite/` that the new default makes false, by passing `--strict-float` where the check is about Node's answers. It never loosens an expected value.
- Pinned outputs move with it. Regenerate the goldens and the cookbook; add `nish-cmp` `DECLARED` entries for every corpus program whose IR moves; check that `tests/self/goldens` and CI's `bootstrap` job show the self-built compiler's output unchanged.
- Rewrite every rule that says "no fast-math flags": the simd operation table and `--deterministic` in `docs/LANGUAGE.md`, the guide's float and CLI pages, the twin rule in [bench/README.md](../../bench/README.md) (C gets a column with the same flags, so the race stays fair), [docs/wp9-optimisation.md](../../docs/wp9-optimisation.md), `runtime/nish.d.ts` (and the reference pages generated from it), the "not emitted anywhere" sentence in [docs/security/codegen.md](../../docs/security/codegen.md), and the comment in `src/features/simd/simd.ts` that says no operation carries "a fast-math flag".

The stage also takes the fast-math bullet out of section 9 of the design note, re-measures the float half of S17's recipe under `--strict-float`, and says on the simd guide page that it applies there only.

**Owns:** `src/compile.ts`, `src/driver/**`, `src/capabilities/**`, `src/codegen/**`, `src/features/simd/**`, `src/features/collections/emit.ts`, `src/features/async/emit.ts`, `src/features/module-storage/c-globals.ts`, `scripts/build.sh`, `tests/gfx/**`, `bench/gfx-raytrace/**`, `src/checker/builtins.ts`, `tests/cases/**`, `tests/link/**`, `tests/page-c/calls.js`, `tests/differential/**`, `tests/nish/**`, `docs/guide/**`, `tests/capabilities.js`, `docs/wp9-optimisation.md`, `docs/wp50-wasm-host.md`, `docs/FAQ.md`, `docs/security/codegen.md`, `runtime/nish.d.ts`, `bench/run.mjs`, `bench/reduce-recipe.mjs`

## WP38 S20 — measure 256-bit vectors against pairs of 128-bit ones
#4334. `nish:simd` has 128-bit types only, which Q4 in [docs/wp38-simd.md](../../docs/wp38-simd.md) chose because it is the width every target shares. Should it also get `f64x4`, `u8x32` and the like? The owner asked for 256-bit SIMD to join this run; this stage measures it and changes no compiler file. WebAssembly has no 256-bit vectors, and the default x86-64 target and NEON split each one into two 128-bit ones, so only `--cpu x86-64-v3` can gain.

The evidence so far is against it: in the Blood comparison (#4333) 256-bit vectors were slower than 128-bit ones on nbody and spectral-norm, and 1.25x faster on mandelbrot, across two compilers.

**Measure.** `bench/simd-s3a.mjs` already times C kernels written with `vector_size(16)`, which stand in for `nish:simd`. Add, for each kernel, a `vector_size(32)` form and the same kernel written as pairs of 128-bit vectors, so width is the only difference. The mat-vec kernel already is a pair of `f64x2`. The kernels are mat-vec, the byte-depth scan and a new mandelbrot. Build the C forms at the default target and at `x86-64-v3`, with `-ffp-contract=off` kept at both so neither form gains an FMA. All forms of a row print one checksum, and the bench's refusal of target intrinsics covers the new files. Take two samples of at least 7 rounds, each with a byte-identical copy of the paired form as the noise band. What the bench does today without a new flag keeps its rows and its comparators: other benches and documents cite them.

**Bar.** At least 1.5x over the paired form at `x86-64-v3`, at the minimum, on a numeric kernel or the byte scan, in both samples; and no slower than the pairs, beyond the band, at the default target. ARM and wasm are measured where a machine is available, and otherwise recorded as unmeasured.

- **On a miss**, the figures go under Q4 and the PR closes #4334.
- **On a clear**, the PR still merges as a bench and a record, and does not close #4334. Its body holds the decision for the owner with the build cost: `vectorOf` and `laneCount` in `src/checker/types.ts`, 32-byte alignment in the arena, `src/features/simd/simd.ts`, `src/checker/nish-modules.ts`, `runtime/core.mjs`, the tests, the goldens and the guide page. Building the types is not part of this run.

A file adapted from a third-party program keeps its notice and gets its row in `THIRD_PARTY_NOTICES.md`. `bench/README.md` gets one entry for this bench.

**Owns:** `bench/simd-s3a.mjs`, `bench/simd-s3a/**`

## Out of scope
- 256-bit types in `nish:simd`: S20 measures them, and building them is a decision for the owner.
- Function multiversioning of compiled Nish code: it conflicts with Q2's one binary per triple and the instruction gate, and the survey reports that it blocks inlining at the boundary.
- SVE, SVE2 and RVV levels: the survey finds SVE effectively 128-bit and RVV irrelevant in 2026, and the AArch64 levels already measured flat.
- Flush-to-zero or denormals-are-zero: they change JS number semantics, beyond what a fast-math flag set changes.
- Target intrinsics as a language surface: still declined (section 9).
- Teaching the vectorisation hints (NL9029, NL9030) to speak on wasm32 under simd128.

## Running beside other work
- S18 and S20 touch no file another run owns, so they start at once.
- S19 and S16 edit `src/compile.ts`, which other runs edit too. Each is checked when it is about to start: it waits only for a stage of another run that has a session, branch or PR and really edits one of the same files. A pending row holds nobody, and neither does a wildcard such as `src/**`. Where two do collide, the live runs and then the parents ahead of this one in the owner's order merge first, and this run's stage merges `main` in.
- The deadline counts this run's own work. Time a stage spends held for another run does not count.

## Decisions
- **Approved:** by the owner, 2027-01-01, against main @ b29ba072d3fee1017975dcc950eb35b8a49490ea. S20 (#4334, a measurement only) was added at the owner's request just after.
- **Run:** merges on its own; report as a file; deadline 12 h of this run's own work; no merge needs the owner's yes, because no stage edits a sensitive path.
