# WP95 — adopting the language's own features

The record of [WP95](../.claude/plans/wp95-adopt-new-features.plan.md):
which shipped constructs each stage adopts across `src/`, `std/`,
`examples/` and `bench/`, the gates every stage passes, and each stage's
results. Each stage appends its own section; earlier sections are not
rewritten.

## S0 — the gates

### The feature table

The seed is nish 0.73.0 (`bash scripts/fetch-seed.sh --force`,
`build/seed/bin/nish --version`). Every construct below shipped in 0.73.0 or
earlier, so the seed compiles all of them and the rolling freeze admits each
one into `src/`. The table is built from `CHANGELOG.md`'s `### Added`
entries under the `checker`, `codegen`, `interop` and `runtime` scopes,
from `docs/LANGUAGE.md`, and from the plans closed since this one was
written. Use counts are non-comment lines from `git grep` at the S0 base.

| Construct, builtin or module | Release | PR / plan | Use in `src/` / `std/` | Stage, or why it replaces nothing |
| --- | --- | --- | --- | --- |
| `??` on a nullable value | 0.19.0 | #596 | 10 / 4 | S2 (`nullish`) |
| `?.` chains | 0.19.0 | #603 | 3 / 0 | S2 (`nullish`) |
| `for…of` over arrays, strings, `Map` and `Set` | 0.11.0 and earlier | #237 | 2113 / 187 | S3 (`index-loop`) |
| numeric `enum`, then string enums | 0.2.0, 0.40.0 | #54, #1627 | `NodeKind`, 3 proto enums / 4 | S4 (`kind-consts`) |
| destructuring declarations | 0.40.0 | #1593 | 19 / 0 | S5 (`consecutive-loads`) |
| two modules may each keep a private function of one name | 0.44.0 | #1812, [WP57](../.claude/plans/wp57-module-scoped-names.plan.md) | — / — | S6 (`stem-prefix`) |
| `map`, `filter`, `some`, `every`, `findIndex`, `slice` | 0.38.0 | #1358 | 28 / 19 | S7 (`loop-push`) |
| `forEach` on arrays, `Map` and `Set` | 0.40.0 | #1589 | — | none: S3's `for…of` is the target spelling for a loop body, so no stage rewrites into `forEach` |
| the global `Map` and `Set` | 0.11.0 | #229, [WP32](../.claude/plans/wp32-map.plan.md) | 16 / 14 | S8 (`StringMap` → `Map`) |
| generic classes | 0.3.0 | `9000434` | 7 / 9 | S8 (hand-rolled list classes) |
| function references as arguments, `\| null` and `Map` values | 0.39.0 | #1428, [WP51](../.claude/plans/wp51-function-references.plan.md) | — | S8 (int-code dispatch) |
| capture-free arrows in value position | 0.72.0 | #3354 | — | S8 (int-code dispatch), with function references |
| capturing arrows as inline-environment closures | 0.73.0 | #3459, [WP93](../.claude/plans/wp93-closures.plan.md) | — | S8, partly: a dispatch that passes a context object becomes a closure only where `no-regress.mjs` holds |
| generic function-type aliases | 0.70.0 | #3287, WP93 S1 | — | none: a type alias names a type and emits no IR; the old spelling (the function type written out) compiles the same |
| function-typed class fields in sidecar builds | 0.73.0 | #3451 | — | none: lifts a sidecar refusal, so no shipped code spells a workaround for it |
| a field or element reference argument, read once at the call | 0.73.0 | #3448 | — | none: the local it saves is read once either way, so the IR is the same and a rewrite gains nothing |
| narrowing a `Map.get` value by its union tag | 0.68.0 | #3269 | — | none: lifts a refusal; no shipped code works around it |
| object spread in object literals | 0.39.0 | #1373 | — | none: it is lowered to the field copies it would replace, so the IR is identical and a sweep is cosmetic |
| string `switch` | before 0.44.0 (0.44.0 under `--compat`) | #1788 | 85 / 59 (all `switch`) | none: an `if` chain over `===` is not deprecated and compiles to the same compares; S1 can measure it if a later stage wants it |
| template literals | before 0.40.0 | — | — | none: both spellings are current |
| `Math.clz64`, `Math.ctz64`, `Math.popcount64`, `Math.ctz32`, `Math.popcount32` | 0.61.0 | #2907 | — | **S10 (new)**, rule `hand-builtin` |
| `putDecimalI32`, `putDecimalI64` in `nish/bytes` | 0.55.0 | #2686 | — | **S10 (new)**, rule `hand-builtin` |
| `bitsToF32` | 0.61.0 | #2905 | — | none left: its callers already use it |
| `mulHigh` | 0.45.0 | #1808 | — / 58 | none left: `std/crypto/p256.ts` already uses it |
| `indexOfByte`, `indexOfAny` | 0.71.0 | #3303 | — | none: no hand-written byte-search loop over a whole buffer was found outside the kernels that implement it |
| a literal takes a float sibling's type | 0.61.0 | #2908 | — | none: the cast it makes redundant folds to the same constant |
| module constants of every numeric type fold | 0.61.0 | #2911 | — | none: a compiler change, not a spelling |
| compact classes | 0.43.0–0.44.0 | #1744, #1786 | — | none: the compiler picks the layout; no source spelling changes |
| `using` on handle classes | 0.50.0 | #2397 | 108 / 124 | out of scope (the plan's "Out of scope": the remaining `close()` sites own no `CPtr`) |
| `wrappingAdd`, `wrappingSub`, `wrappingMul` (`nish:unsafe`) | 0.50.0 | [WP91](../.claude/plans/wp91-wrap-casts.plan.md) | — | out of scope: WP91 swept them |
| the `Error` base and `Failure`, cause chains | 0.55.0–0.56.0 | #2619, #2707, [WP67](../.claude/plans/wp67-error-causes.plan.md) | — | out of scope: an API change with its own error-path tests, like `Result` |
| `Temporal` | 0.55.0 | #2626, [WP64](../.claude/plans/wp64-temporal.plan.md) | — | out of scope: an API, not a spelling |
| Result-shaped file builtins | 0.61.0–0.67.0 | #2903, #3179 | — | out of scope: `Result` |
| `crypto.tryGetRandomValues` | 0.51.0 | #2463 | — | out of scope: an error-path change, like `Result` |
| typed JSON: unions, `$ref`, rest field, optional-field defaults | 0.67.0–0.73.0 | #3184, #3183, #3270, #3441 | — | none: options of the decoder's schema, not respellings of code |
| a UTC `Date`, optional parameters and overloads under `--compat` | 0.44.0, 0.73.0 | #1789, #3452 | — | none: the `--compat` dialect only; `src/` and `std/` are not compiled under it |
| a top-level function as a C callback | 0.72.0 | #3383 | — | none: an interop capability; no shipped code spells a trampoline in its place |
| `nish:` modules (`async`, `fs`, `io`, `net`, `panic`, `process`, `region`, `secret`, `simd`, `sqlite`, `term`, `unsafe`) | 0.13.0–0.50.0 | — | — | none: they are the APIs `std/` is built on, not newer spellings of older code |

### S10 — builtins replace hand-rolled helpers (new)

The table found two builtins with hand-written copies still in `std/`. They
get the `hand-builtin` rule in `scripts/old-idioms.mjs`, an S1 pair each and
stage S10 in the plan:

| Site | Hand copy | Builtin |
| --- | --- | --- |
| `std/math.ts` `clz64` | two `Math.clz32` halves | `Math.clz64` |
| `std/compress/deflate.ts` `deflateCtz64` | two halves | `Math.ctz64` |
| `std/json-tokenizer.ts` `jsonTokLeadingZeros` | two halves | `Math.clz64` |
| `std/net/http1-codec.ts` `http1PutDecimal` | `% 10` digit loop over `i32` | `putDecimalI32` |
| `std/net/http1-client-codec.ts` `http1ClientPutDecimal` | `% 10` digit loop over `i64` | `putDecimalI64` |
| `std/temporal.ts` `temporalPutNumber` | `% 10` digit loop over `i64` | `putDecimalI64` |

The rule leaves these alone on purpose:

- `pgPutDecimal` (`std/net/postgres.ts`): it takes a fixed width and writes
  two digits a step.
- `pgDigits`: it writes fixed-width, zero-padded digits.
- `jsonEncodeU64`: its value is a `u64` past the `i64` range.
- `temporalPutFraction`: it has no loop.
- `bench/wp68-decimal.ts`: its sides are the hand copies on purpose, so
  `bench/` is not scanned by this rule.

Where a hand copy's failure answer differs from the builtin's (`-1` when the
bytes do not fit; `http1ClientPutDecimal` answers `at`), S10 keeps the
caller's answer at the call site.

### The old-idiom baseline

`scripts/old-idioms.mjs` counts each rule per file against
`scripts/old-idioms.txt`. At S0 the baseline holds:

| Rule | `src/` | `std/` | `examples/` | `bench/` |
| --- | --- | --- | --- | --- |
| `nullish` | 105 | 22 | 2 | 2 |
| `index-loop` | 78 | 72 | 20 | 49 |
| `kind-consts` | 0 | 0 | 0 | 0 |
| `consecutive-loads` | 110 | 529 | 20 | 36 |
| `stem-prefix` | 0 | 1993 | 0 | 0 |
| `loop-push` | 554 | 55 | 12 | 24 |
| `hand-builtin` | 0 | 6 | 0 | 0 |

These differ from the plan's survey because each rule matches only the
exact forms its stage may rewrite, not every line that resembles one.
`kind-consts` reads its families from the list between the markers below,
which S4 fills; until then it counts nothing.

<!-- kind-consts:begin -->
<!-- kind-consts:end -->

### The same-IR report

A stage that rewrites spellings and claims nothing else moved shows it with
`node scripts/same-ir.mjs --base <ref>`. The script checks `<ref>` out into a
worktree under `build/same-ir/base` and copies `build/nish` into both trees,
so each side compiles its own `std/`. It then compiles every program
`bench/run.mjs --entries` counts, every `tests/cases` program and every
`examples/*.ts`, each with its own flags, plus `--profile speed`, and builds
each native and wasm32 unless its flags name a target. Last, it compares the
two sides' `.ll` function by function.

A function whose body differs only in its private-module prefix, its string
constants' numbering or its metadata numbering counts as renamed. One whose
code differs is named as `program [target] module.ll @function`.
`--base-dir A --head-dir B --files p.ts` compares two plain trees instead.
`tests/run.js`'s `wp95-gates` check holds it to no change for a copy and to
exactly the edited function for an edit.

Run on S0's own head against itself, it reported 1413 programs, 2813
builds, 64599 identical functions, 0 renamed-only, 0 changed, and 244 builds
that both compilers refuse with the same exit status and message. The run
took 28 s on a 4-core Intel Xeon at 2.10GHz.
