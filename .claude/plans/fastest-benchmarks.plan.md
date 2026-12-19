---
name: Fastest benchmarks — beat every language on the headline, par and JSON tables
overview: Measure every published speed row with interleaved rounds and an A-vs-A band against C, Go, Rust -O3 and Rust -C target-cpu=native, attribute each row that loses past its band to a measured cause, then close those rows in the compiler, runtime or std with default checks on, no -march and no fast-math, using SIMD and CPU instructions wherever a measured route exists; a row that cannot get there honestly is escalated with its measured cause.
stages:
  - id: fb-s1-harness
    title: Fastest S1 — interleaved headline harness, fresh JSON baseline and gap attribution
    goal: bench/run.mjs measures the headline seven with interleaved rounds, a byte-identical copy as the A-vs-A band, a verdict per row against every column, a --base switch and a --gate exit status that honours escalated rows; the par twins gain Rust native columns and serde_json a native build; the par twins and bench/json-compare take --gate; the JSON table is re-measured at today's main; docs/perf-gaps.md attributes each row that loses past its band to its measured cause.
    verification: npm run lint && npm run lint:dead && node docs/check-links.mjs && node bench/run.mjs --interleaved --only fib,result --rounds 5 --out /tmp/fb-s1.md && grep -q "A-vs-A" /tmp/fb-s1.md && git diff --quiet docs/BENCHMARKS.md && node tests/run.js bench-verdict && node tests/run.js bench && node tests/run.js json-compare
    todos:
      - id: fb-s1-rounds
        content: Add --interleaved, --rounds (default 5), --base <compiler>, --gate and --no-regress to bench/run.mjs's headline rows, reusing the par twins' copy-band code (the twins already interleave), and add --gate to the par twins and to bench/json-compare/run.mjs; each prints per row each side's median, spread, the A-vs-A band, the CPU model string and a verdict (faster, level or slower) per column; --gate exits 1 on a row slower than any column past its band unless docs/perf-gaps.md marks it escalated, and an escalated row or a --no-regress row fails only when slower than --base past the band; --interleaved and --gate never write docs/BENCHMARKS.md, only --out — see Fastest S1
        status: pending
      - id: fb-s1-simdjson-full
        content: Add a simdjson On-Demand side to bench/json-compare whose typed citm decode, after readPerformance, walks and skips every remaining top-level member to the end of the document (the scan Nish, serde_json and Go do with ignoreUnknown), with the same checksum fold as today's side, which stays in the table labelled as a partial scan — see Fastest S1 and the decision
        status: pending
      - id: fb-s1-native
        content: Add a Rust -C target-cpu=native column to the par twins in bench/run.mjs (scope and rayon) and a native serde_json build in bench/json-compare/run.mjs (RUSTFLAGS, its own target dir), each labelled native, so every gate in S5 to S8 tests the native target — see Fastest S1
        status: pending
      - id: fb-s1-attribute
        content: Run the headline, par and JSON tables interleaved at main, and write docs/perf-gaps.md with one section per row that loses past its band, giving its table, perf or cachegrind per-call evidence of the cause, the SIMD or CPU-instruction route that applies, and the file the fix lands in; a row inside its band is recorded as level and gets no stage work — see Fastest S1
        status: pending
      - id: fb-s1-tests
        content: Add a tests/run.js check gated on the word bench-verdict (added to the bench section's selects list) that runs the verdict logic on fixed timing arrays (faster, level inside the band, slower past it, escalated and not slower than base, escalated and slower than base) and fails when the band, the escalation read or the native column is dropped — see Tests
        status: pending
  - id: fb-s2-fib
    title: Fastest S2 — fib level with C, Rust and Rust native
    goal: bench/fib.ts runs at or below C -O3, Rust -O3 and Rust native, or within the band, with its overflow check kept; if the remaining gap is the check itself, the row is escalated with the measurement (lead-approved) and gated against --base.
    verification: npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node tests/run.js performance && WASI_SYSROOT=/usr node tests/run.js wasi && node tests/run.js fb_s2_ && node tests/run.js acc_ && node tests/nish-cmp.js --no-sidecars && NISH=build/nish bash docs/cookbook/regen.sh --check && node bench/run.mjs --interleaved --only fib --rounds 7 --base build/base-nish --gate --out /tmp/fb-s2.md
    todos:
      - id: fb-s2-profile
        content: Starting from S1's interleaved fib figure (BENCHMARKS.md says 1.34x, a 7-run non-interleaved run here said 1.07x), compare Nish's fib asm with Rust's at both CPU settings (perf stat cycles, branch misses, instructions per call), noting that Rust's release profile has no overflow check and that only the X + fib(...) step is the accumulator loop while fib(n-1) stays a call, and record in docs/perf-gaps.md what the remaining gap is — see Fastest S2
        status: pending
      - id: fb-s2-fix
        content: Close the gap the attribution names, in src/accumulate.ts and src/emit-accumulate.ts (the existing deferred sign-test check, the call that stays a call, the base case), each candidate measured interleaved; a cause outside Owns blocks for an amend — see Fastest S2
        status: pending
      - id: fb-s2-tests
        content: Add tests/cases/fb_s2_* goldens (.ll, llvm-as, native round trip) including a negative where the sum overflows and must still panic, registered with tests/differential/goldens.js --update — see Tests
        status: pending
  - id: fb-s3-result-tune
    title: Fastest S3 — result loop and CPU tuning for the speed profile
    goal: bench/result.ts runs at or below Rust native (87.6 ms against Nish's 232 ms today) without -march, by code shape (branches LLVM can predict and unroll instead of a loop-carried cmov chain) and by any tuning the speed profile can take without changing the instruction set it targets; if the remaining gap is the overflow checks Rust's release build does not run, the row is escalated with the measurement (lead-approved) and gated against --base; a tuning change leaves every other row no slower than --base.
    verification: npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node tests/run.js performance && WASI_SYSROOT=/usr node tests/run.js wasi && node tests/run.js fb_s3_ && node tests/run.js res_ && node tests/run.js speed-flags && node tests/run.js wasm-size && node tests/run.js budget && node tests/nish-cmp.js --no-sidecars && NISH=build/nish bash docs/cookbook/regen.sh --check && node examples/break-web/build.mjs --check && node examples/gfx/demos/build.mjs --check && node bench/run.mjs --interleaved --only result --rounds 7 --base build/base-nish --gate --out /tmp/fb-s3.md && node bench/run.mjs --interleaved --only fib,nbody,spectral,sieve,strbuild,vec3 --rounds 5 --base build/base-nish --no-regress --out /tmp/fb-s3-rest.md
    todos:
      - id: fb-s3-profile
        content: Attribute the result gap with perf stat on Nish, Rust -O3 and Rust native (Rust native unrolls five times with branches where the others use a cmov chain), checking first what WP17's private { i1, T, E } ABI already gives, and record which of branch weights, unrolling, tuning or the overflow checks on acc + combine(...) and i + acc (which Rust release does not run) accounts for it — see Fastest S3
        status: pending
      - id: fb-s3-result
        content: If the attribution names the Result lowering, change src/emit-result.ts and src/result.ts (branch weights on the arms, a shape LLVM unrolls); if it names tuning only, skip to fb-s3-tune — see Fastest S3
        status: pending
      - id: fb-s3-tune
        content: Measure -mtune choices and the x86 cmov converter threshold for --profile speed in scripts/build.sh; adopt a setting only if no headline, par or JSON row gets slower than --base past its band (par and JSON measured with --base too) and the target ISA stays x86-64 baseline, and say in docs/guide/using-nish/cli.md what --profile speed passes — see Fastest S3
        status: pending
      - id: fb-s3-tests
        content: Add tests/cases/fb_s3_* goldens for any lowering change with a negative, and a tests/run.js check gated on the word speed-flags that pins the speed profile's flags and fails on a -march or fast-math flag — see Tests
        status: pending
  - id: fb-s4-loops
    title: Fastest S4 — vec3 (and sieve if it loses) level with C
    goal: bench/vec3.ts, and bench/sieve.ts if S1's interleaved run shows it slower past its band, run at or below C -O3, Rust -O3 and Rust native, with checks proved instead of dropped.
    verification: npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node tests/run.js performance && WASI_SYSROOT=/usr node tests/run.js wasi && node tests/run.js fb_s4_ && node tests/run.js arr_ && node tests/run.js std-panics && node tests/nish-cmp.js --no-sidecars && NISH=build/nish bash docs/cookbook/regen.sh --check && node bench/run.mjs --interleaved --only sieve,vec3 --rounds 7 --base build/base-nish --gate --out /tmp/fb-s4.md
    todos:
      - id: fb-s4-vec3
        content: Attribute vec3's gap against C (field loads and stores through the class pointer, method inlining, the energy reduction order) with perf annotate on both sides and fix it in the file the attribution names (src/emit-classes.ts, src/structs.ts, src/bounds.ts, src/ranges.ts or src/loop-flow.ts) — see Fastest S4
        status: pending
      - id: fb-s4-sieve
        content: Only if S1 shows sieve slower than a column past its band, attribute it (the runtime-stride store j += i cannot vectorise without scatter, so the route is the clearing and counting loops and the store's check) and fix it in Owns; otherwise record it as level — see Fastest S4
        status: pending
      - id: fb-s4-tests
        content: Add tests/cases/fb_s4_* goldens for each proved or reshaped site and a negative the prover must not discharge — see Tests
        status: pending
  - id: fb-s5-par-runtime
    title: Fastest S5 — par partitioner
    goal: par-nbody and par-compute run at or below Rust (scope and rayon) and Go, or within the band, by cutting the per-piece cost of the partitioner in runtime/runtime-parallel.c.
    verification: npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node tests/run.js c-symbols && node tests/run.js budget && node tests/run.js runtime-parallel && node tests/run.js par_map_large && node tests/run.js par_reduce_blocks && WASI_SYSROOT=/usr node tests/run.js wasi && node examples/gfx/demos/build.mjs --check && node bench/run.mjs --only par-nbody,par-compute --twin-runs 5 --gate --out /tmp/fb-s5.md
    todos:
      - id: fb-s5-partition
        content: Measure the piece count and claim path in runtime/runtime-parallel.c for par-nbody and par-compute (#731 splits into up to eight pieces per thread), and change the split (fewer pieces for an even body, one atomic claim per piece) so the cost is gone, each candidate measured interleaved — see Fastest S5
        status: pending
      - id: fb-s5-budget
        content: Move the RUNTIME_PARALLEL_TEXT_BUDGET ceiling in tests/runtime-budgets.js and its docs/wp7-runtime.md row with the measurement if .text grows, and reserve any new libc call in src/c-symbols.ts — see Fastest S5
        status: pending
      - id: fb-s5-records
        content: Re-check docs/security/codegen.md's partition row (contiguous, computed in i64; cited by tests/link par_map_large and par_reduce_blocks) and move docs/security/runtime.md's runtime/runtime-parallel.c:LINE pins (RT-8 at :112) to the new code — see Fastest S5
        status: pending
      - id: fb-s5-tests
        content: Add a tests/run.js check gated on runtime-parallel that runs an uneven parallel body and asserts an exact result and that every piece ran once, failing with the claim change reverted — see Tests
        status: pending
  - id: fb-s6-par-contended
    title: Fastest S6 — par-histogram mutex and atomic adds
    goal: par-histogram and par-histogram-atomic run at or below Rust and Go, or within the band, by a contended-lock path the attribution shows is faster and by proving or hoisting the bucket bounds check, with AtomicI32Array.add's wrapping semantics unchanged.
    verification: npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node tests/run.js performance && WASI_SYSROOT=/usr node tests/run.js wasi && node tests/run.js c-symbols && node tests/run.js budget && node tests/run.js runtime-parallel && node tests/run.js fb_s6_ && node tests/run.js caps_parallel && node scripts/gen-reference.mjs --check && node tests/nish-cmp.js --no-sidecars && NISH=build/nish bash docs/cookbook/regen.sh --check && node examples/gfx/demos/build.mjs --check && node bench/run.mjs --only par-histogram,par-histogram-atomic --twin-runs 5 --gate --out /tmp/fb-s6.md
    todos:
      - id: fb-s6-attribute
        content: Attribute par-histogram (sched_yield count, system time, lock hold time, against Rust's futex lock at about 0.46 s system time) and par-histogram-atomic (instructions per add against the Rust twin, naming the checkedFieldElement bounds check and any address recompute), across 5 or more interleaved rounds since par-histogram moves 2x between sessions — see Fastest S6
        status: pending
      - id: fb-s6-lock
        content: If the attribution shows a contended-lock change pays, change the lock in runtime/runtime-parallel.c, runtime/nish.h and the inline unlock in src/emit-parallel.ts together (a contended state so unlock wakes only when there are waiters), with a lost-wake check; if it does not pay, record that and leave the lock — see Fastest S6
        status: pending
      - id: fb-s6-atomic
        content: Lower AtomicI32Array.add at its call site with the site id, so emitBoundsCheck's nodeProvenIndex path applies instead of emitAtomicBody's unconditional checkedFieldElement range check; then discharge the check by a prover fact (the index's mask bound plus a length fact) or by versioning the task's loop on one length test with the checked body kept on the slow side, through src/bounds.ts, src/parallel.ts, src/emit-parallel.ts and src/emit-arrays.ts, keeping std/threads.ts's API and its wrapping add unchanged — see Fastest S6
        status: pending
      - id: fb-s6-tests
        content: Add tests/cases/fb_s6_* goldens (proved index, kept index with a negative that still panics out of range) and regenerate tests/link expected.panics and caps_parallel pins with --update-link-goldens — see Tests
        status: pending
  - id: fb-s7-json-tokenize
    title: Fastest S7 — SIMD JSON tokenizer and numbers
    goal: Tokenize twitter, citm and canada run at or below simdjson, yyjson, rapidjson, serde_json and Go, or within the band, through a 16-byte nish:simd structural classifier in std/json-tokenizer.ts and a faster number scan in std/json-number.ts, with every bounds proof kept.
    verification: npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node tests/run.js json && node tests/run.js std-panics && node scripts/gen-reference.mjs --check && node examples/break-web/build.mjs --check && node tests/nish-cmp.js --no-sidecars && node bench/json-compare/run.mjs --rounds 5 --base build/base-nish --gate
    todos:
      - id: fb-s7-classifier
        content: Classify 16 bytes at a time (quote, backslash, structural, whitespace) with nish:simd in std/json-tokenizer.ts and skip runs of plain string bytes and whitespace by mask, using only lane accesses src/bounds.ts proves; if wp38 S6c/S6d's "not reachable" still holds, record why with measurements and take the scalar wins — see Fastest S7
        status: pending
      - id: fb-s7-numbers
        content: Speed the integer and float scan in std/json-number.ts for canada (eight digits per step with SWAR or nish:simd, the Eisel-Lemire fast path) with output bit-identical to today's — see Fastest S7
        status: pending
      - id: fb-s7-pins
        content: Regenerate every std/json-tokenizer.ts and std/json-number.ts LINE:COL pin in tests/ (tests/run.js, tests/link expected.panics) and docs/security/json.md, leaving the docs/wp design notes to S9's sweep — see Fastest S7
        status: pending
  - id: fb-s8-json-typed-format
    title: Fastest S8 — typed decode and serialize
    goal: Typed citm and serialize citm run at or below every same-work column (simdjson's full-read side from S1, serde_json and Go for typed; simdjson's builder, yyjson and serde_json for serialize), or within the band, by decoding fields straight from the tokenizer's spans and writing with an escape table and one reserve per document.
    verification: npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node tests/run.js performance && WASI_SYSROOT=/usr node tests/run.js wasi && node tests/run.js json && node tests/run.js fb_s8_ && node scripts/gen-reference.mjs --check && node examples/break-web/build.mjs --check && node tests/nish-cmp.js --no-sidecars && NISH=build/nish bash docs/cookbook/regen.sh --check && node bench/json-compare/run.mjs --rounds 5 --base build/base-nish --gate
    todos:
      - id: fb-s8-typed
        content: Only once WP61 (#1869) and WP62 S1 (#1915), both in progress on std/json-typed.ts and the typed-JSON code in src/, have merged or released those files, attribute typed citm against the same-work columns (key match, allocation per object, number conversion) and fix it in src/emit-json.ts, src/json-typed.ts or std/json-typed.ts; until then this todo blocks for an amend and S8 ships serialize alone — see Fastest S8
        status: pending
      - id: fb-s8-format
        content: Serialize with a 256-entry escape class table, a nish:simd scan for bytes that need escaping, and one reserve per document in std/json-format.ts — see Fastest S8
        status: pending
      - id: fb-s8-tests
        content: Add tests/cases/fb_s8_* for the typed decoder change with a negative, checks for an escape at a block edge, and regenerate the std/json-typed.ts and std/json-format.ts pins — see Tests
        status: pending
  - id: fb-s9-record
    title: Fastest S9 — re-record the tables and close the gaps note
    goal: docs/BENCHMARKS.md's headline, par and JSON tables are re-recorded from main with interleaved evidence, the README speed sentence matches them, and every row still slower is listed in docs/perf-gaps.md with its measured cause.
    verification: npm run lint && npm run lint:dead && node docs/check-links.mjs && node bench/run.mjs --interleaved --only fib,nbody,spectral,sieve,strbuild,vec3,result --rounds 5 --base build/base-nish --gate --out /tmp/fb-s9.md
    todos:
      - id: fb-s9-tables
        content: Regenerate the headline, par twin and JSON tables in docs/BENCHMARKS.md from merged main with bench/run.mjs and bench/json-compare/run.mjs, each naming its commit, CPU model, rounds, medians, spread and band — see Fastest S9
        status: pending
      - id: fb-s9-readme
        content: Rewrite the speed claim in README.md from the new table, and settle each follow-up bullet in docs/BENCHMARKS.md the run answered with a link — see Fastest S9
        status: pending
      - id: fb-s9-citations
        content: Refresh every file LINE or LINE COL citation in docs/wp design notes and docs/security/codegen.md that points into a file this run's merges moved, by re-reading each cited line — see Fastest S9
        status: pending
      - id: fb-s9-gaps
        content: Finish docs/perf-gaps.md with a closed, level or escalated verdict per row, each escalated row giving its cachegrind per-call figure on both sides and the check or rule that blocks it — see Fastest S9
        status: pending
---

## Context

Measured on this container at `15fdf477` (7 runs, not interleaved, min/median ms; Intel Xeon with AVX-512, 4 cores). These disagree with [`docs/BENCHMARKS.md`](../../docs/BENCHMARKS.md), which records fib at 1.34x (440 ms against Rust's 327 ms). S1's interleaved run settles which holds, and every stage keys off S1's figures, not this table:

| Row | Nish | C -O3 | Go | Rust -O3 | Rust native | Reading |
| --- | --- | --- | --- | --- | --- | --- |
| fib | 278/279 | 259/266 | 421/421 | 261/262 | 259/263 | 1.07x slower |
| nbody | 783/801 | 824/828 | 1348/1365 | 823/840 | 788/793 | level |
| spectral | 380/385 | 380/382 | 459/474 | 379/380 | 379/384 | level |
| sieve | 687/715 | 641/791 | 866/971 | 925/1125 | 900/1132 | Nish's median wins; C's minimum is lower, inside overlapping spreads |
| strbuild | 11.4/14.0 | 23.1/29.6 | 24.6/25.9 | 12.5/18.2 | 12.3/12.7 | faster |
| vec3 | 281/292 | 268/269 | 338/340 | 293/295 | 294/298 | 1.05x vs C |
| result | 232/235 | 427/428 | 568/569 | 233/234 | 87.6/89.0 | 2.65x vs Rust native |

From [`docs/BENCHMARKS.md`](../../docs/BENCHMARKS.md):

- Par twins (2026-12-17, d8089f27a):
  - par-nbody is 1.15-1.18x slower than Rust scope.
  - par-histogram is 1.49-1.90x slower than Go. It moves 2x between sessions, and its sign is unstable ([`bench/README.md`](../../bench/README.md)).
  - par-histogram-atomic is 1.51-1.57x slower.
  - par-compute is 1.02-1.03x slower.
- JSON (2026-11-14, at 0.39.0, so stale):
  - tokenize twitter is 1.23x slower than simdjson and 1.64x slower than yyjson;
  - tokenize citm is 1.20x slower than yyjson;
  - tokenize canada is 1.34x slower than yyjson;
  - typed citm is 2.67x slower than simdjson. simdjson decodes every field of `performances` but never reads the members after it, where Nish (`ignoreUnknown`), serde_json and Go scan to the end of the document, so the work differs;
  - serialize citm is 2.64x slower than simdjson (a hand-written field-by-field builder that emits the same output) and 1.46x slower than serde_json.

The headline table is not interleaved today, so no row has an A-vs-A band, and a 5% gap cannot be told from noise. The JSON losses were measured 33 releases ago. S1 fixes both first, and every later stage gates on it.

### What already exists (so no stage re-does it)

- **fib** is already lowered to an accumulator loop with a deferred sign-test overflow check ([`src/emit-accumulate.ts`](../../src/emit-accumulate.ts), [`docs/wp9-optimisation.md`](../../docs/wp9-optimisation.md)). Only the `X + fib(...)` step is that loop; `fib(n-1)` stays a call. Rust's release profile has no overflow check, so part of the gap may be the check itself.
- **result** already has WP17's private `{ i1, T, E }` ABI. Rust `-O3` uses a cmov chain at 233 ms, and Nish matches it at 232 ms. Rust native unrolls five times with branches, at 87.6 ms. The gap is code shape and tuning, not the ABI or the instruction set.
- **sieve**: removing its bounds checks was worth 0.5% once LICM hoisted the header. Its `j += i` marking store has a runtime stride and does not vectorise without scatter, which needs `-march`.
- **`AtomicI32Array.add` wraps by design** (`wrappingAdd` in [`std/threads.ts`](../../std/threads.ts)), and so does the Rust twin's `fetch_add`. There is no overflow check to remove. The per-add cost is the bounds check (`checkedFieldElement` in [`src/emit-arrays.ts`](../../src/emit-arrays.ts)).
- **The mutex** unlock is an inline release store emitted in [`src/emit-parallel.ts`](../../src/emit-parallel.ts). `nish_mutex_wait` spins 64 times, then calls `sched_yield`. [`bench/README.md`](../../bench/README.md) records that Rust's futex lock spends about as much system time, so futex parking is not shown to be the cure.
- Rust `-C target-cpu=native` is a column only in the headline table ([`bench/run.mjs`](../../bench/run.mjs)). The par twins (`TWIN_COLUMNS`) and serde_json build without it, so S1 adds native columns there. The par twins already interleave with a byte-identical copy.
- **The verdict code** for the par twins (`judge`, `readAcross`, `BAND_EDGE`) lives in [`bench/par-reading.mjs`](../../bench/par-reading.mjs), and `tests/run.js` pins its wording, including the separate 1.10x WP9 target. This run's bar is a verdict beside that reading. The edge state and the 1.10x target keep their meaning.

## Approach

- **Rules stay.** Overflow and bounds checks stay on. There is no `-march` by default and no fast-math. Every language runs the same algorithm, the same work and the same output ([`bench/README.md`](../../bench/README.md) fairness rules). The target also includes Rust `-C target-cpu=native`, which Nish must meet without `-march`.
- **Bar.** A row passes when Nish's median is below every same-work column's, or within the A-vs-A band of the fastest. A row that cannot pass without dropping a check, or whose sign is not stable across rounds, is escalated with measured evidence in [`docs/perf-gaps.md`](../../docs/perf-gaps.md), never faked. A partial-read side is shown but is not a gate column (see the decision).
- **SIMD and CPU instructions.** Each stage tries the vector or CPU-instruction route for its row and records the measurement, whether the route is kept or rejected. Allowed routes:
  - `nish:simd` 16-byte vectors on the x86-64 baseline;
  - LLVM vectorisation unlocked by proved bounds;
  - CPUID-dispatched runtime kernels with a scalar fallback, as [`runtime/runtime-simd.c`](../../runtime/runtime-simd.c) does.

  The default binary still runs on baseline x86-64.
- **Profile first.** Every stage starts with an attribution todo, and S1's [`docs/perf-gaps.md`](../../docs/perf-gaps.md) is the map. A row S1 measures as level gets no stage work. A cause outside a stage's Owns blocks the worker for an amend, never a widened edit.
- **Escalation.** A row that cannot meet the bar honestly is escalated: the worker blocks with its cachegrind per-call figures on both sides, and the lead approves it in review. Then the row's `docs/perf-gaps.md` section carries an `escalated` verdict line, which `--gate` reads. An escalated row fails the gate only if it is slower than `--base` past the band. A worker never writes the verdict line without that approval.
- **`--base`.** `build/base-nish` is the compiler built from the stage's merge-base with main (`git worktree add` at the merge-base, `npm run build`, then copy `build/nish`). Every gate takes it, so a regression shows even where the row is level with the other languages. `--no-regress` checks rows against `--base` only. S3 uses it for the rows it does not own.
- **Gate runs never write the report.** Every gate line passes `--out /tmp/fb-<stage>.md`. S1 makes `--interleaved` and `--gate` leave `docs/BENCHMARKS.md` alone without `--out`. Today a non-par `--only` run overwrites it (`bench/run.mjs` writes `opts.out`, default `docs/BENCHMARKS.md`). Only S9 writes the report.
- **Each stage gates its own rows.** A stage's `--gate` names only the rows it owns. Concurrent stages' rows are not its to fail.
- **A gate is re-run after a sync.** A stage whose PR is open when another stage changes `scripts/build.sh`, `src/` or `runtime/` on main merges main and re-runs its own `--gate` before it merges. S3's tuning gate covers every headline, par and JSON row, because the tuning moves them all.
- **A filtered run must select something.** Every `node tests/run.js <filter>` in a verification line is read for its pass count, and a count of 0 fails the stage. A new standalone check gets a gate word, `!only || "<word>".includes(only)`, or a word added to its section's `selects(...)` list, and is run by that word.
- Crypto rows are out of scope. The close-out files them as follow-up issues.

**Shared (append-only):** every stage may edit these in addition to its Owns, under the rule in parentheses:

- [`tests/run.js`](../../tests/run.js): new checks and their gate words only. S6, S7 and S8 may also rewrite the `std/<file>.ts:LINE:COL` pins of files they own.
- [`tests/nish-cmp.js`](../../tests/nish-cmp.js) `DECLARED`.
- [`bench/README.md`](../../bench/README.md).
- [`docs/perf-gaps.md`](../../docs/perf-gaps.md): after S1 creates it, each stage edits only its own row's section.
- [`docs/security/README.md`](../../docs/security/README.md): own row only.

By row only: [`bench/instructions.json`](../../bench/instructions.json) and [`tests/std-panics.json`](../../tests/std-panics.json).

**Generated (regenerated, never hand-merged):** `tests/self/goldens/checked/`, `tests/differential/goldens/`, `docs/IR_COOKBOOK.md`, `docs/reference/`, `examples/break-web/help.ts`, `docs/site/break/`, `demos/manifest.json`, `tests/link/*/expected.panics`.

**Merge order:**

- S1 merges first.
- S2, S3, S4, S5 and S7 follow S1 and run concurrently with each other.
- S6 runs after S4 and S5, because it edits `src/bounds.ts` and `runtime/runtime-parallel.c` after them.
- S8 runs after S7, because both own the JSON record.
- S9 runs after all the others.

The critical path is S1, S4 (or S5), S6, S9, or S1, S7, S8, S9: four stages.

**Other plans.**

- [`json-lines-parallel`](json-lines-parallel.plan.md) is pending with no open PR. It adds rows to `bench/run.mjs`, `bench/README.md`, `docs/BENCHMARKS.md`'s par tables, `docs/security/json.md`, `tests/run.js` and `bench/instructions.json`. If it is picked up during this run, both runs add rows only and take in each other's work by merging main.
- **WP61** (#1869, [`wp61-json-typed-checks`](wp61-json-typed-checks.plan.md)) and **WP62 S1** (#1915, [`wp62-json-schema-classes`](wp62-json-schema-classes.plan.md)) are labelled in progress. They change `std/json-typed.ts` and the typed-JSON code in `src/`, which S8 owns. S8 does its typed todo only after both have merged or no longer touch those files. Until then S8 ships serialize alone, and the typed todo blocks for an amend. If the run's deadline arrives first, typed citm is escalated as a follow-up issue.
- `wp69-json-schema-runtime` is pending. S8 re-checks it before it starts.
- [`wp31-ranged-integers`](wp31-ranged-integers.plan.md) is pending and adds mask facts to `src/bounds.ts`. S6 adds only the fact its atomic add needs. If wp31 starts first, S6 uses wp31's fact instead of adding a second one.

### Decision needed

**Typed citm against simdjson.** simdjson On-Demand decodes every field of `performances`, then stops. Nish (`ignoreUnknown`), serde_json and Go scan the rest of the document to its end. Three options:

- **(a) Recommended.** S1 adds a simdjson side that, after `performances`, walks and skips every remaining top-level member, as the others do. Its checksum fold is unchanged. That full-scan side, serde_json and Go are the gate columns. Today's side stays in the table, labelled as a partial scan, as a reference.
- **(b)** Target the partial-read side as it is. Nish would then have to beat work it does more of, which the same-work rule forbids.
- **(c)** Drop simdjson from the typed row.

Serialize citm keeps simdjson's hand-written builder as a gate column: it writes the same output.

## Fastest S1 — interleaved headline harness, fresh JSON baseline and gap attribution

**Owns:**

- `bench/run.mjs` and `bench/par-reading.mjs` (new verdict code beside the existing reading, whose wording `tests/run.js` pins and which stays unchanged);
- `bench/headline/**` (new);
- `bench/json-compare/run.mjs`, `bench/json-compare/rounds.mjs`, `bench/json-compare/simdjson-bench.cpp` and `bench/json-compare/serde/**`;
- `docs/perf-gaps.md` (new);
- the `bench-verdict` word in the `tests/run.js` bench section.

**The headline runner.** `node bench/run.mjs --interleaved --only <rows> --rounds N [--base <compiler>] [--gate]`:

- Each round runs every column once, in rotated order, plus a second byte-identical copy of the Nish binary as the A-vs-A side.
- For each row it prints each side's median and spread, the band (the largest median gap between the two Nish copies), the CPU model and the verdict against each column.
- `--gate` exits 1 if any row is slower than any column past the band. A row whose `docs/perf-gaps.md` section has an `escalated` verdict line is checked against `--base` only.
- `--base` builds the Nish side with a second compiler, for before/after tables. `--no-regress` checks only against `--base`.
- `--interleaved` and `--gate` write only `--out`, never `docs/BENCHMARKS.md`.
- Rust native columns go into the par twins (scope and rayon) and serde_json, labelled as native.

The table format matches the par twins', which already interleave, so S9 can paste both. `--gate` also goes on the par twins and on json-compare.

**The simdjson full-read side** comes per the decision. Its checksum must agree with Nish's.

**[`docs/perf-gaps.md`](../../docs/perf-gaps.md)** has one section per row that loses past its band, giving:

- its interleaved table;
- the profiler evidence (`perf stat`, `perf annotate` or cachegrind per call);
- the SIMD or CPU-instruction route that applies;
- the file the fix lands in.

Rows inside their band are listed as level. Later stages update their own row's section.

## Fastest S2 — fib level with C, Rust and Rust native

**Owns:** `src/accumulate.ts`, `src/emit-accumulate.ts`, `tests/cases/fb_s2_*` and `docs/wp9-optimisation.md`.

- The accumulator loop and its deferred check already exist. The work is to find what the remaining 7% is. Candidates:
  - the `fib(n-1)` call that stays a call;
  - the base-case branch;
  - the `sadd.with.overflow` per add;
  - the loop shape.
- If the remaining cost is the overflow check itself, which Rust does not run, the row is escalated with per-call figures. The check stays.
- Start from S1's interleaved figure: [`docs/BENCHMARKS.md`](../../docs/BENCHMARKS.md) says 1.34x, while a 7-run uninterleaved run here said 1.07x.

## Fastest S3 — result loop and CPU tuning for the speed profile

**Owns:** `src/emit-result.ts`, `src/result.ts`, `scripts/build.sh`, `tests/cases/fb_s3_*` and `docs/guide/using-nish/cli.md`.

- **Route A** applies if the attribution names the Result lowering: `!prof` branch weights on the arms, or a shape LLVM unrolls with branches instead of a cmov chain.
- **Route B** is speed-profile tuning in [`scripts/build.sh`](../../scripts/build.sh) that keeps the baseline ISA, for example `-mtune=` or `-x86-cmov-converter-threshold`.
  - A setting is adopted only if every headline, par and JSON row holds within its band.
  - It is a flag change, so [`docs/guide/using-nish/cli.md`](../../docs/guide/using-nish/cli.md) says what `--profile speed` passes.
  - Open stages re-run their gate after it lands.
- **Escalation.** `bench/result.ts` checks overflow on `acc + combine(...)` and `i + acc`, and Rust's release build does not. If that accounts for the gap, the row is escalated with per-call figures, as fib's is.
- The flags are shared with other targets, so the verification runs `wasm-size` and `budget` too.

## Fastest S4 — vec3 (and sieve if it loses) level with C

**Owns:** `src/emit-classes.ts`, `src/structs.ts`, `src/bounds.ts`, `src/ranges.ts`, `src/loop-flow.ts`, `tests/cases/fb_s4_*` and `docs/wp15-performance.md`.

- **vec3:** attribute it first with `perf annotate` against the C twin.
- **sieve:** only if S1 shows it losing past its band. The marking store cannot vectorise at baseline, so the routes are the clearing and counting loops and the store's check.
- `node tests/run.js performance` ratchets NL9007, so a change must not add an unproven index.

## Fastest S5 — par partitioner

**Owns:** `runtime/runtime-parallel.c`, `src/c-symbols.ts`, `tests/runtime-budgets.js`, `docs/wp7-runtime.md`, `docs/security/runtime.md` (its `runtime-parallel.c` pins) and `docs/security/codegen.md` (its partition row).

- #731 splits work into up to eight pieces per thread, which costs 1.08-1.16x on par-nbody ([`bench/README.md`](../../bench/README.md)). Measure that cost against fewer pieces for even bodies, and against one atomic claim per piece.
- A `.text` growth moves `RUNTIME_PARALLEL_TEXT_BUDGET` and its `docs/wp7-runtime.md` row with the measurement.
- The partition row in `docs/security/codegen.md` (contiguous, computed in `i64`; `tests/link/par_map_large`, `par_reduce_blocks`) must still hold. `docs/security/runtime.md`'s `runtime-parallel.c:LINE` pins (RT-8 at `:112`) move with the code.

## Fastest S6 — par-histogram mutex and atomic adds

**Owns:** `runtime/runtime-parallel.c`, `runtime/nish.h`, `src/c-symbols.ts`, `tests/runtime-budgets.js`, `docs/wp7-runtime.md` and `docs/security/runtime.md` (all after S5); `src/bounds.ts` (after S4); `src/parallel.ts`, `src/emit-parallel.ts`, `src/emit-arrays.ts`, `tests/cases/fb_s6_*` and `tests/link/caps_parallel/**`.

- **The lock.** Attribute first, over 5 or more interleaved rounds, because par-histogram's sign has flipped between sessions.
  - A contended-lock change touches the runtime wait, the `runtime/nish.h` contract and the inline unlock in `src/emit-parallel.ts` together.
  - It lands with a lost-wake check and its `docs/security/runtime.md` row.
  - If no lock change beats the band, the row is escalated with the system-time figures on both sides.
- **The atomic add.** The cost is the bounds check. Today it cannot be proved away: `emitAtomicBody` calls `checkedFieldElement`, which calls `emitRangeCheck` unconditionally ([`src/emit-arrays.ts`](../../src/emit-arrays.ts)). Only the call-site path, `emitBoundsCheck`, reads `nodeProvenIndex`. The bench's index is `v & 15` into `j.bins`, whose length is a runtime value, and each seq_cst RMW reloads the header, so LLVM is unlikely to hoist the check on its own. The route:
  - lower `AtomicI32Array.add` at its call site with the site id, so the proven-index path applies;
  - then discharge the check with the mask bound plus a length fact, or by versioning the task's loop on one length test, keeping the checked body on the slow side.

  The add keeps wrapping, and `std/threads.ts` does not change.

## Fastest S7 — SIMD JSON tokenizer and numbers

**Owns:** `std/json-tokenizer.ts`, `std/json-number.ts`, `docs/security/json.md` and `bench/json-tokenizer/**`.

- wp38 S6c and S6d recorded the block classifier as "not reachable". Re-check that against today's `nish:simd`, using `movemask` equivalents and proved lane access.
- If it is still unreachable, record why with measurements, and take the scalar wins: a SWAR whitespace skip and a bounded string scan.
- Numbers round-trip bit-identically. The existing JSON tests and the `bench/json-compare` checksums are the oracle.

## Fastest S8 — typed decode and serialize

**Owns:** `src/emit-json.ts`, `src/json-typed.ts`, `std/json-typed.ts`, `std/json-format.ts`, `docs/security/json.md` (after S7), `tests/cases/fb_s8_*`, `bench/json-typed/**` and `bench/json-writer/**`.

- **Typed citm:** attribute first, against the same-work columns: key dispatch, allocation per object, or number conversion.
- **Serialize:** an escape table, a SIMD scan for bytes that need escaping, and a single reserve sized from the value.

## Fastest S9 — re-record the tables and close the gaps note

**Owns:** `docs/BENCHMARKS.md`, `README.md`, `bench/json-compare/README.md` (if any), `docs/wp*.md`, `docs/wp48-layout-survey.txt` and `docs/security/codegen.md` (after S5).

- **The citation sweep.** These design notes quote `file:LINE` positions in files that S2 to S8 edit:
  - `docs/wp42-multicore-server.md`;
  - `docs/wp48-layout-survey.txt`;
  - `docs/wp51-function-references.md`;
  - `docs/wp6[0-9]-*.md`;
  - `docs/wp70-linter-surface.md`;
  - `docs/security/codegen.md`.

  Concurrent stages editing them would collide, and no CI check reads them. So S9 refreshes every quoted position of a file this run moved, once, after the last merge.
- S9 runs on main after every other stage has merged. Each table names its commit (a main commit), rounds, medians, spread, band and CPU.

## Out of scope

- Crypto rows: these become follow-up issues.
- `--cpu native` as a default.
- Fast-math.
- Removing checks, including the semantics of `AtomicI32Array.add`.
- Changing a benchmark's algorithm or its work in any language.
- wasm targets.

## Tests

- **S1:** a verdict-logic check in [`tests/run.js`](../../tests/run.js), run by `bench-verdict`. It covers the escalated and `--base` paths. The existing `bench` and `json-compare` checks still pass.
- **S2, S3, S4, S6 and S8:** `tests/cases/fb_<stage>_*` with:
  - a golden `.ll`;
  - an `llvm-as` pass;
  - a native round trip;
  - a negative;
  - registration with `node tests/differential/goldens.js --update`.
- **S3:** a `speed-flags` check that pins the speed profile's flags.
- **S5 and S6:** `runtime-parallel` checks with exact final counts under contention. S6 adds a lost-wake check if it changes the lock.
- **S7 and S8:** the existing `json` section and the `bench/json-compare` checksums, plus new checks for boundary bytes at lanes 15 and 16 and for escapes at a block edge.
- Each cited test fails with its change reverted (CLAUDE.md). Each filtered run selects at least one check.

## Verification

Each stage runs its `verification` line in the frontmatter, plus `node bench/run.mjs --instructions --check`. That check is read against the same run at the base commit, in the same container.

A perf PR body carries its interleaved table: 5 or more rounds, medians, spread, the A-vs-A band and the CPU.
