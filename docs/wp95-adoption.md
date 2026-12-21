# WP95 — adopting the language's own features

The record of [WP95](../.claude/plans/wp95-adopt-new-features.plan.md):
which shipped constructs each stage adopts across `src/`, `std/`,
`examples/` and `bench/`, the gates every stage passes, and each stage's
results. Each stage appends its own section; earlier sections are not
rewritten.

## S0 — the gates

### The feature table

The seed is nish 0.74.0 (`bash scripts/fetch-seed.sh --force`,
`build/seed/bin/nish --version`). Every construct below shipped in 0.74.0 or
earlier, so the seed compiles all of them and the rolling freeze admits each
one into `src/`. The table is built from `CHANGELOG.md`'s `### Added`
entries under the `checker`, `codegen`, `interop` and `runtime` scopes,
from `docs/LANGUAGE.md`, and from the plans closed since this one was
written. Use counts are code, counted by the TypeScript parser over `src/` and
`std/` at 0.74.0: comments, strings and template text are not counted, and
the `Map` and `Set` row counts `new Map` and `new Set`.

| Construct, builtin or module | Release | PR / plan | Use in `src/` / `std/` | Stage, or why it replaces nothing |
| --- | --- | --- | --- | --- |
| `??` on a nullable value | 0.19.0 | #596 | 1 / 4 | S2 (`nullish`) |
| `?.` chains | 0.19.0 | #603 | 0 / 0 | S2 (`nullish`) |
| `for…of` over arrays, strings, `Map` and `Set` | 0.11.0 and earlier | #237 | 2078 / 178 | S3 (`index-loop`) |
| numeric `enum`, then string enums | 0.2.0, 0.40.0 | #54, #1627 | `NodeKind`, 3 proto enums / 4 | S4 (`kind-consts`) |
| destructuring declarations | 0.40.0 | #1593 | 0 / 0 | S5 (`consecutive-loads`) |
| two modules may each keep a private function of one name | 0.44.0 | #1812, [WP57](../.claude/plans/wp57-module-scoped-names.plan.md) | — / — | S6 (`stem-prefix`) |
| `map`, `filter`, `some`, `every`, `findIndex`, `slice` | 0.38.0 | #1358 | 122 / 18 | S7 (`loop-push`) |
| `forEach` on arrays, `Map` and `Set` | 0.40.0 | #1589 | — | none: S3's `for…of` is the target spelling for a loop body, so no stage rewrites into `forEach` |
| the global `Map` and `Set` | 0.11.0 | #229, [WP32](../.claude/plans/wp32-map.plan.md) | 1 / 9 | S8 (`StringMap` → `Map`) |
| generic classes | 0.3.0 | `9000434` | 0 / 9 | S8 (hand-rolled list classes) |
| function references as arguments, `\| null` and `Map` values | 0.39.0 | #1428, [WP51](../.claude/plans/wp51-function-references.plan.md) | — | S8 (int-code dispatch) |
| capture-free arrows in value position | 0.72.0 | #3354 | — | S8 (int-code dispatch), with function references |
| capturing arrows as inline-environment closures | 0.73.0 | #3459, [WP93](../.claude/plans/wp93-closures.plan.md) | — | S8, partly: a dispatch that passes a context object becomes a closure only where `no-regress.mjs` holds |
| generic function-type aliases | 0.70.0 | #3287, WP93 S1 | — | none: a type alias names a type and emits no IR; the old spelling (the function type written out) compiles the same |
| function-typed class fields in sidecar builds | 0.73.0 | #3451 | — | none: lifts a sidecar refusal, so no shipped code spells a workaround for it |
| a field or element reference argument, read once at the call | 0.73.0 | #3448 | — | none: the local it saves is read once either way, so the IR is the same and a rewrite gains nothing |
| narrowing a `Map.get` value by its union tag | 0.68.0 | #3269 | — | none: lifts a refusal; no shipped code works around it |
| object spread in object literals | 0.39.0 | #1373 | — | none: it is lowered to the field copies it would replace, so the IR is identical and a sweep is cosmetic |
| string `switch` | before 0.44.0 (0.44.0 under `--compat`) | #1788 | 76 / 51 (all `switch`) | none: an `if` chain over `===` is not deprecated and compiles to the same compares; S1 can measure it if a later stage wants it |
| template literals | before 0.40.0 | — | — | none: both spellings are current |
| `Math.clz64`, `Math.ctz64`, `Math.popcount64`, `Math.ctz32`, `Math.popcount32` | 0.61.0 | #2907 | — | **S10 (new)**, rule `hand-builtin` |
| `putDecimalI32`, `putDecimalI64` in `nish/bytes` | 0.55.0 | #2686 | — | **S10 (new)**, rule `hand-builtin` |
| `bitsToF32` | 0.61.0 | #2905 | — | none left: its callers already use it |
| `mulHigh` | 0.45.0 | #1808 | — / 58 | none left: `std/crypto/p256.ts` already uses it |
| `indexOfByte`, `indexOfAny` | 0.71.0 | #3303 | — | none: no hand-written byte-search loop over a whole buffer was found outside the kernels that implement it |
| a literal takes a float sibling's type | 0.61.0 | #2908 | — | none: the cast it makes redundant folds to the same constant |
| module constants of every numeric type fold | 0.61.0 | #2911 | — | none: a compiler change, not a spelling |
| compact classes | 0.43.0–0.44.0 | #1744, #1786 | — | none: the compiler picks the layout; no source spelling changes |
| `using` on handle classes | 0.50.0 | #2397 | 4 / 78 | out of scope (the plan's "Out of scope": the remaining `close()` sites own no `CPtr`) |
| `wrappingAdd`, `wrappingSub`, `wrappingMul` (`nish:unsafe`) | 0.50.0 | [WP91](../.claude/plans/wp91-wrap-casts.plan.md) | — | out of scope: WP91 swept them |
| the `Error` base and `Failure`, cause chains | 0.55.0–0.56.0 | #2619, #2707, [WP67](../.claude/plans/wp67-error-causes.plan.md) | — | out of scope: an API change with its own error-path tests, like `Result` |
| `Temporal` | 0.55.0 | #2626, [WP64](../.claude/plans/wp64-temporal.plan.md) | — | out of scope: an API, not a spelling |
| Result-shaped file builtins | 0.61.0–0.67.0 | #2903, #3179 | — | out of scope: `Result` |
| `crypto.tryGetRandomValues` | 0.51.0 | #2463 | — | out of scope: an error-path change, like `Result` |
| typed JSON: unions, `$ref`, rest field, optional-field defaults, constraints, coercion | 0.67.0–0.74.0 | #3184, #3183, #3270, #3441, #3474, #3510 | — | none: options of the decoder's schema, not respellings of code |
| a second wasm32 memory for host crossings, behind a build flag | 0.74.0 | #3526, #3542, [WP59](../.claude/plans/wp59-wasm-arena-memory.plan.md) | — | none: a build flag of the wasm32 runtime, not a spelling of source code |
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
`scripts/old-idioms.txt`, in `npm run lint`: a count above its line fails, and
so does a line left above a count that fell. `--update` only lowers lines; a
hand-added line is not refused, so review reads the file's diff. At S0 the
baseline holds:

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

### The no-regress gate

`node scripts/no-regress.mjs --base <ref>` measures every row
`bench/run.mjs --instructions` counts, self-compile included, on `<ref>` and
on the working tree, and fails when any row rises on any of four metrics:
instructions (cachegrind), the binary's `.text` bytes (the compiler's own for
self-compile), and dhat's peak live bytes and total bytes allocated. It exits
1 on a rise and 2 when a row does not build on `<ref>`; `--only` names the
rows both sides can build.

Both sides are measured in one worktree, `build/no-regress/tree`, first at
`<ref>` and then with the head's files: an instruction count moves with the
tree's absolute path (self-compile measured 20263 instructions apart in two
trees whose files and compiler were identical), so two trees would report a
difference no source made.

The base is measured twice. A row that moves between those two runs fails
unless `NONDETERMINISTIC` names it with a band. Six A-vs-A runs of S0's head
in this container moved only `Storage` (56 instructions apart) and
`gfx-raytrace` (44), two programs that print a time they measured; a later
pair of base runs at `c5c6c6b8` moved `crypto-sha256` by 14, which prints its
loop's nanoseconds through `bench/crypto/lib/gen.ts`'s `report` as every
crypto kernel row and `crypto-jwt-verify` do. Those sixteen rows are banded at
120 instructions and every other row is held exactly.
`--self-test` plants a rise in each metric and checks the verdicts;
`tests/run.js`'s `wp95-gates` runs it.

### Coverage rows

A rewrite a later stage makes in a `std/` module is only measured if a
counted program reaches that module. Walking the imports of every counted
program, S0 found these modules the later stages list that none reached,
and added a row for each. Each row calls the shipped functions with the
argument shapes their callers in `std/`, `src/` and `examples/` pass:

| Row | Module it reaches |
| --- | --- |
| `std-cli-flags` | `std/cli-flags.ts` |
| `std-json-pointer` | `std/json-pointer.ts` |
| `std-release` | `std/release.ts` |
| `std-net-protobuf` | `std/net/protobuf.ts` |
| `std-net-multipart` | `std/net/multipart.ts` |
| `std-net-dns-config` | `std/net/dns-config.ts` |
| `std-crypto-bcrypt` | `std/crypto/bcrypt.ts` |
| `std-net-qpack` | `std/net/qpack.ts` |
| `std-term-rate` | `std/term-rate.ts` |
| `std-term-probe` | `std/term-probe.ts` |
| `std-gfx-scale` | `std/gfx/scale.ts` |

Six of them (`std-cli-flags`, `std-crypto-bcrypt`, `std-net-dns-config`,
`std-net-multipart`, `std-net-protobuf`, `std-net-qpack`) build with
`--allow-panics` through `bench/run.mjs`'s `EXTRA_ARGS`, because the
functions they call hold panic sites the prover does not discharge, as
their callers do. nish-cmp builds a program with its `.args` sidecar only,
so it reports those six as refused by both compilers.

These modules stay unreached, because a counted program cannot run them
in a cachegrind row:

| Module | Why |
| --- | --- |
| `std/crypto/bcrypt-batch.ts` | starts threads |
| `std/crypto/pki-roots-host.windows.ts` | Windows host only |
| `std/gfx.ts`, `std/gfx.wasm32.ts`, `std/gfx/{actions,audio,framebuffer,input,pass,sprite,texture,touch}.ts` | need a window or the page's GPU and input state |
| `std/gpu/{context,context.wasm32,frame,pipeline}.ts` | need a GPU device |
| `std/host/socket.ts`, `std/host/socket.wasm32.ts` | open sockets |
| `std/net/{grpc,http-server,http2-cleartext,http2-tls,http2,http3-server,http3,oidc,postgres-async,prefork,quic-listener,serve,static,upstream,webtransport}.ts` | serve or dial the network |
| `std/sqlite.ts` | links the native SQLite library |
| `std/term-io.ts` | needs a terminal |
| `std/testing.ts` | the test harness |

`std/failure.ts` and `std/json-constraints.ts` are linked into every
program that uses them without an import, and the `std-failure` and
`std-json-constraints` rows reach them.
