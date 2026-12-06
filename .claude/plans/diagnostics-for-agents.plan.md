---
name: Diagnostics for agents — fix-its, correctness rules, performance rules and SIMD hints
overview: Make the compiler's diagnostics steer an LLM to correct, fast code. Every `--json` diagnostic names its reference page, the hygiene rules whose message already spells the rewrite carry a fix, a set of new performance warnings names quadratic and per-iteration patterns with their rewrite, a SIMD-hint warning names the loops LLVM leaves scalar that `nish:simd` would vectorise, and a set of new correctness rules catches code that compiles and is wrong.
priority: 60
labels: [ready]
stages:
  - id: s1-json-fixits
    title: Diagnostics S1 — `doc` in --json, and fixes for the hygiene rules
    goal: Every diagnostic `nish --json` prints carries a `doc` field naming its docs/reference/diagnostics page and anchor; NL2714 (self-assignment) and NL2713 (statement with no effect) carry a `fix` that `--fix` applies, NL2712 (unused local) carries a `review` edit, and each is pinned by a tests/link case.
    verification: npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node tests/run.js link && node tests/run.js fix && node tests/run.js wasi && node tests/run.js performance && node tests/self/goldens.js
    todos:
      - id: s1-doc-field
        content: Add `doc` (e.g. `docs/reference/diagnostics/nl2xxx.md#nl2714`) to every Diagnostic's --json object in src/diagnostics.ts, computed from its code; pin it with a tests/link case's expected.json
        status: pending
      - id: s1-hygiene-fixes
        content: Attach a fix edit to NL2714 and NL2713 and a review edit to NL2712 in src/hygiene.ts through src/context.ts; one tests/link case per rule whose expected.json shows the edit, plus a --fix round trip that then compiles clean
        status: pending
      - id: s1-docs
        content: Document `doc` and the new fixes in docs/guide/using-nish/cli.md ("--json, for tools" and "--fix"); regenerate tests/self/goldens/checked for the touched modules
        status: pending
  - id: s2-perf-rules
    title: Diagnostics S2 — performance warnings for quadratic and per-iteration patterns
    goal: Each pattern below compiles with its own NL9xxx performance warning naming the rewrite, its rewritten form compiles with none, and `--no-warn-performance` silences them all — `indexOf`/`includes`-style search of an array inside a loop, `shift()`/`splice(0, …)`/`unshift` in a loop, `has(k)` then `get(k)` on one Map and key, `filter(…).length` and `map(…).filter(…)` chains, a Map, Set or object literal built per iteration, `slice`/spread copy of an array per iteration, `sort` inside a loop, and a string key built by concatenation per Map lookup.
    verification: npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node tests/run.js perf && node tests/run.js wordings && node tests/run.js wasi && node tests/run.js performance && node scripts/gen-diagnostic-codes.mjs --check && node scripts/gen-reference.mjs --check && node tests/nish-cmp.js
    todos:
      - id: s2-rules
        content: Add the rules to the PerfWalk in src/checker.ts (loop depth from `walk.loops`), each a new code at the next free NL9xxx in src/codes.ts's performanceRules; a rule that cannot be made free of false positives on std/, src/ and examples/ is dropped and named in the PR body
        status: pending
      - id: s2-tests
        content: Per rule, a tests/cases/perf_* warned case and a quiet counterpart, the stderr and --json checks in tests/run.js, a tests/wordings/nl90xx_*.ts/.err pair, and a tests/link negative with expected.err
        status: pending
      - id: s2-docs
        content: Regenerate docs/reference (gen-reference.mjs), add each rule to docs/AI.md's mistakes table and to docs/guide/language/arrays-and-strings.md or maps-and-sets.md; regenerate goldens
        status: pending
  - id: s3-simd-hints
    title: Diagnostics S3 — warn on loops LLVM leaves scalar that nish:simd would vectorise
    goal: A counted loop that reduces an f32/f64 array with `+=` (strict FP order keeps it scalar) and a loop that searches a u8/i32 array with an early exit each compile with a new NL9xxx performance warning naming the nish:simd rewrite (f64x2/f32x4 with `sum`, u8x16 `eq` with `bitmask`/`any`); the warned loop's -O2 IR has no vector type and the suggested rewrite's has one, both pinned by tests; loops LLVM already vectorises get no warning.
    verification: npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node tests/run.js simd && node tests/run.js perf && node tests/run.js wordings && node tests/run.js wasi && node tests/run.js performance && node scripts/gen-diagnostic-codes.mjs --check && node scripts/gen-reference.mjs --check && node tests/nish-cmp.js
    todos:
      - id: s3-detect
        content: Add src/simd-hints.ts, called from the PerfWalk, recognising the two loop shapes on array element types nish:simd has lanes for; no warning on wasm32 without simd128 and none where the loop already vectorises (integer reductions, element-wise loops whose bounds check folds)
        status: pending
      - id: s3-prove
        content: tests/cases pairs (warned loop, nish:simd rewrite) whose golden .ll shows the scalar loop and the `<2 x double>`/`<16 x i8>` form, a tests/run.js check that the warned loop's -O2 IR carries no vector type and the rewrite's does, and that both print the same output
        status: pending
      - id: s3-docs
        content: Wordings pair, tests/link negative, regenerated reference, a "When the compiler suggests SIMD" section in docs/guide/language/simd.md and a docs/AI.md row; regenerate goldens
        status: pending
  - id: s4-correctness-rules
    title: Diagnostics S4 — correctness rules for code that compiles and is wrong
    goal: Identical if/else branches, identical ternary arms, an empty if/else block, `x % 2 === 1` (or `!== 1`) on a signed integer, and a switch over a union or enum that misses a member and has no default are each reported with their own NL2xxx code and the rewrite in the message (a fix where it is mechanical), as errors held with the hygiene rules (NL2712–NL2717), as decided at sign-off; std/, src/ and examples/ compile under them.
    verification: npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node tests/run.js link && node tests/run.js wordings && node tests/run.js wasi && node tests/run.js performance && node scripts/gen-diagnostic-codes.mjs --check && node scripts/gen-reference.mjs --check && node tests/nish-cmp.js
    todos:
      - id: s4-rules
        content: Add the rules to src/hygiene.ts (branches, empty block, signed remainder) and src/statements.ts (missing union/enum member, from switchCovered), each a new code at the next free NL2xxx in src/codes.ts
        status: pending
      - id: s4-sweep
        content: Fix every hit the rules find in std/, src/, examples/ and positive tests/cases (std/ line moves regenerate pinned LINE:COL sites per CLAUDE.md); add nish-cmp `file: "exit"` DECLARED entries for any corpus program the rules flip
        status: pending
      - id: s4-tests-docs
        content: Per rule, a tests/link negative with expected.err and a wordings pair; regenerate reference and goldens; add the rules to docs/AI.md's "mistakes with nothing wrong with their types" section and the guide's control-flow page
        status: pending
---

# Diagnostics for agents

An LLM writing Nish reads the compiler's output and does what it says. A rule
that names the rewrite, a `fix` it can apply, and a `doc` link it can follow
turn a refusal into the next edit. This plan adds the fields, fixes for rules
that already spell their rewrite, new performance rules for the quadratic and
per-iteration patterns generated code reaches for, a SIMD hint for the loops
LLVM leaves scalar, and correctness rules for code that compiles and is wrong.

Out of scope, named so the run does not drift into them: related-location
notes (a `--json` schema change of its own), profile-ranked warnings, making
NL8006 a default warning, and LLVM optimisation remarks.

Every stage edits `tests/run.js` (S1's `doc` field moves exact `--json` lines
pinned there and in 184 `tests/link/*/expected.json` files), and S2 to S4 all
edit `src/codes.ts`, `docs/reference/` and `docs/AI.md`, so the stages run one
after another: S1 → S2 → S3 → S4. S4 goes last because its sweep may touch any
of `std/`, `src/` and `examples/`.

## s1-json-fixits

**Owns:** `src/diagnostics.ts`, `src/context.ts`, `src/hygiene.ts`, `src/compile.ts`, `src/compilation.ts`, `src/fix.ts`, `tests/run.js`, `tests/link/**`, `docs/guide/using-nish/cli.md`, `docs/AI.md`, `tests/self/goldens/checked/**`

Depends on nothing. `doc` is computed from the code, so a code with no
reference page is a test failure, not a missing field.

## s2-perf-rules

**Owns:** `src/checker.ts`, `src/codes.ts`, `tests/run.js`, `tests/nish-cmp.js`, `tests/cases/perf_*`, `tests/wordings/nl90*`, `tests/link/perf_*/**`, `tests/differential/**`, `docs/reference/**`, `scalar.config.json`, `docs/AI.md`, `docs/guide/language/arrays-and-strings.md`, `docs/guide/language/maps-and-sets.md`, `tests/self/goldens/checked/**` except S1's files

Depends on s1-json-fixits. A rule that fires on correct code
an agent cannot rewrite is worse than no rule: each rule is run over `std/`,
`src/` and `examples/` and its hits read before it ships.

## s3-simd-hints

**Owns:** `src/simd-hints.ts`, `src/checker.ts`, `src/codes.ts`, `tests/run.js`, `tests/nish-cmp.js`, `tests/cases/simd_hint_*`, `tests/wordings/nl90*`, `tests/link/simd_hint_*/**`, `tests/differential/**`, `docs/reference/**`, `scalar.config.json`, `docs/AI.md`, `docs/guide/language/simd.md`, `tests/self/goldens/checked/**`

Depends on s2-perf-rules (merge order and shared files). Without fast-math
(still pending in WP38), `acc += xs[i]` on floats keeps lane order and stays
scalar, and LLVM 18 does not vectorise an early-exit loop; both are what the
warning names, and the test proves each claim from the IR, not from prose.

## s4-correctness-rules

**Owns:** `src/hygiene.ts`, `src/statements.ts`, `src/codes.ts`, `src/**` hit by the sweep, `std/**`, `examples/**`, `tests/**`, `docs/reference/**`, `scalar.config.json`, `docs/AI.md`, `docs/guide/language/control-flow.md`, `docs/LANGUAGE.md`, `bench/**/*.ts`

Depends on s1-json-fixits and s3-simd-hints; runs alone, last.

## Acceptance criteria

1. `nish --json` on a program containing `x = x;` prints a diagnostic with a `fix` edit and a `doc` field naming an existing reference page; `nish --fix` on it leaves a program that compiles with no diagnostic.
2. Every diagnostic `nish --json` prints, error or warning, carries a `doc` field whose file and anchor exist under docs/reference/diagnostics/.
3. Each S2 pattern (search inside a loop, `shift` in a loop, `has`+`get`, `filter().length`, a Map/Set/object per iteration, a copy per iteration, `sort` in a loop, a concatenated key per lookup) compiles with a performance warning naming the rewrite; the rewritten program compiles with none.
4. A loop summing an `f64[]` and a loop searching a `u8` array for a byte each get a warning suggesting `nish:simd`; the suggested rewrite compiles with no warning, prints the same output, and its `-O2` IR contains a vector type the original's lacks.
5. A loop LLVM already vectorises (an `i32` element-wise copy with a folded bounds check) gets no SIMD warning.
6. `--no-warn-performance` silences every new performance warning.
7. Identical if/else branches, an empty if block, `x % 2 === 1` on a signed `i32`, and a switch over a union missing a member with no default are each reported with a code; their corrected forms compile clean.
8. `npm test`'s nine CI shards and the `bootstrap` job are green on `main` after the last merge: the compiler, `std/` and `examples/` compile under the new rules.
9. docs/AI.md and the user guide name each new diagnostic with its rewrite.
