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
| `std/testing.ts` | the test harness |

`std/failure.ts` and `std/json-constraints.ts` are linked into every
program that uses them without an import, and the `std-failure` and
`std-json-constraints` rows reach them.

## S1 — the zero-cost audit

Which of the new spellings compile to the same code as the idiom they
replace, or better. Each rewrite is a pair of `tests/cases` programs that
print the same line, `wp95_<idiom>_old.ts` and `wp95_<idiom>_new.ts`, both
run by `node tests/run.js wp95_`. A rewrite is **same** when both sides
build to the same native binary and the same `.wasm`. It is **better** when
at least one figure below fell and none rose. It is **worse** when any figure
rose, or the new side adds an allocation site or a pass. A worse rewrite is
not adopted by a later stage; its issue names what the compiler would have
to do first.

### Verdicts

Figures are old → new. Every pair allocates the same 65,552 bytes, at peak
and in total, in one block on both sides (dhat), so heap is one column.

| Rewrite | Pair | Instructions | `.text` bytes | `.wasm` bytes | Heap | Verdict |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `??` for `a !== null ? a : d` | `wp95_nullish_{old,new}.ts` | 372,274 → 372,274 | 1,453 → 1,453 | 15,276 → 15,276 | 65,552 → 65,552 | same: identical binary |
| `?.` for a `!== null` guard | `wp95_optional_chain_{old,new}.ts` | 331,520 → 331,520 | 1,395 → 1,395 | 15,262 → 15,262 | 65,552 → 65,552 | same: identical binary |
| destructuring for one `const` per field or index | `wp95_destructure_{old,new}.ts` | 327,033 → 327,033 | 1,379 → 1,379 | 15,282 → 15,282 | 65,552 → 65,552 | same: identical binary |
| `for … of` for an index loop | `wp95_for_of_{old,new}.ts` | 323,983 → 323,983 | 2,210 → 2,210 | 15,430 → 15,430 | 65,552 → 65,552 | same: identical binary |
| a numeric `enum` for `i32` constants | `wp95_enum_{old,new}.ts` | 355,011 → 355,011 | 1,427 → 1,427 | 15,272 → 15,272 | 65,552 → 65,552 | same: identical binary |
| a module-scoped short name for a stem-prefixed helper | `wp95_private_name_{old,new}.ts` | 284,735 → 284,735 | 1,059 → 1,059 | 15,155 → 15,155 | 65,552 → 65,552 | same: identical binary |
| `Math.clz64` / `Math.ctz64` for two `Math.clz32` halves | `wp95_bitcount_{old,new}.ts` | 361,613 → 335,215 (−7.3%) | 6,285 → 6,221 | 15,915 → 15,818 | 65,552 → 65,552 | **better** |
| `some` / `findIndex` for a search loop | `wp95_search_{old,new}.ts` | 341,936 → 341,936 | 1,693 → 1,693 | 15,311 → 15,370 (+59) | 65,552 → 65,552 | **worse** on wasm32 only: [#3591](https://github.com/amritk/nish/issues/3591) |
| `map` / `filter` for a push or presized loop | `wp95_map_filter_{old,new}.ts` | 939,357 → 1,033,547 (+10.0%) | 4,397 → 4,189 | 16,662 → 16,887 (+225) | 65,552 → 65,552 | **worse**: [#3592](https://github.com/amritk/nish/issues/3592), [#3591](https://github.com/amritk/nish/issues/3591) |
| `putDecimalI32` / `putDecimalI64` from `nish/bytes` for a digit loop | `wp95_put_decimal_old.ts`, `wp95_put_decimal_new/main.ts` | 1,245,410 → 997,244 (−19.9%) | 8,562 → 9,458 (+896) | 16,951 → 25,651 (+8,700) | 65,552 → 65,552 | **worse** on size: [#3593](https://github.com/amritk/nish/issues/3593) |

Instructions are cachegrind's `I refs` for the native binary, the median of
5 rounds per side, run alternately. Every side's spread was 0: the count is
deterministic under the pinned environment. The six identical-binary pairs
are each an A-vs-A run, and each measured a difference of 0, so the band is
0. A count that moves is a code change, not noise. CPU: Intel(R) Xeon(R)
Processor @ 2.30GHz. Compiler: `build/nish` built from main `1d9da1ba`.

### Allocation sites and functions

Sites are calls in the program's native `.ll`, summed over its modules:
`nish_alloc_struct` / `nish_arena_grow` / `nish_array_grow`, then inline
arena bumps (an offset load from `@nish_arena`). The wasm32 `.ll` counts
match the native ones for every side.

| Pair | Sites, old → new | Inline bumps | Function `.text` that moved (native) |
| --- | --- | ---: | --- |
| nullish, optional_chain, destructure, for_of, enum, private_name, search | unchanged (2/1/0, 2/1/0, 2/1/0, 4/1/0, 2/1/0, 0/0/0, 4/1/0) | unchanged | none |
| bitcount | 1/1/1 → 1/1/1 | 1 → 1 | `main` 5,300 → 5,236 |
| map_filter | 9/1/3 → 8/1/4 | 3 → 3 | `main` 3,014 → 2,849; `nish_panic_index` 37 → gone |
| put_decimal | 1/1/4 → 9/2/4 | 1 → 2 | `main` 7,131 → 6,705; `putI64` 338 → gone; `nish_panic_index` 37 → gone; `nish.putDecimalI32` + 443; `nish.putDecimalI64` + 949 |

- **search.** Natively the two binaries are the same. On wasm32 the
  template's arrows (`anyOver$arrow0`, `firstCostly$arrow0`) are defined
  `hidden`, not `internal`. `--profile wasm` exports every function the link
  defines, so both bodies stay after they are inlined: 2 more functions, 38
  more export bytes. Filed as #3591.
- **map_filter.** `main` is 165 bytes smaller, and the presized loop's bounds
  check (`nish_panic_index`) is gone. The new side runs 10.0% more
  instructions, though, and adds an `nish_array_grow` site. `nish.map` builds
  its result from `[]` and grows it while it pushes, where the old loop
  allocated `n` slots once. The template also reloads `xs.length` each
  iteration. Filed as #3592. The wasm rise also includes #3591's four
  arrows.
- **put_decimal.** The library's writers are faster, but a caller that uses
  both pays for both: `putDecimalI64` carries its own `u64` digit-pair loop
  and calls `putDecimalI32` as well. The eight added `nish_alloc_struct` sites
  are all in `nish/bytes` functions this program never calls. Native LTO
  drops them, but `--profile wasm` keeps every function of the imported
  module. Filed as #3593.
- **bitcount.** `Math.clz64` and `Math.ctz64` lower to `llvm.ctlz.i64` and
  `llvm.cttz.i64` (4 calls in the new `.ll`). They replace the hand
  version's 4 `llvm.ctlz.i32` calls on the two halves and the arithmetic that
  joins them.

### How it was measured

For each side, with `bench/run.mjs`'s pinned environment
(`GLIBC_TUNABLES`, `NISH_SIMD=base`, the crypto and checksum backends `soft`,
`NISH_NUM_THREADS=1`, `LD_PRELOAD` of `bench/fixed-key.c` built):

- native: `build/nish <side> --allow-panics --link app` at the default
  speed profile, then `llvm-size -A app` for `.text`. Calls are counted in
  `app.ll` (or `app.modules/*.ll`). A `-g` build gives each function's size
  with `llvm-nm -S --defined-only`.
- instructions: `valgrind --tool=cachegrind --cache-sim=no ./app`, 5 rounds.
- heap: `valgrind --tool=dhat ./app`. Peak is the sum of `gb`, total the
  sum of `tb`, and blocks the sum of `tbk`.
- wasm32: `build/nish <side> --allow-panics --target wasm32 -o x.ll` (`-o
  dir/` for the directory program), then
  `bash scripts/build.sh <every .ll> runtime/runtime-wasm.c -o x.wasm
  --profile wasm`, the same build `tests/run.js` uses for wasm32 cases.
  Section sizes come from `llvm-objdump -h`.

### Coverage

- `wp95_put_decimal_new/main.ts` is a directory program, because importing
  `nish/bytes` makes it two modules. `tests/run.js` runs `tests/cases/*.ts`
  files only, so it does not run this side. The measuring run built it
  natively and as wasm32, and checked that its output equals
  `wp95_put_decimal_old.out`, but no CI check pins that equality.
- The pairs are `tests/cases` programs. `scripts/old-idioms.mjs` reads only
  `src`, `std`, `examples` and `bench`, and `scripts/wrap-casts.mjs` only
  `std`, `src` and `examples`, so the pairs count nothing toward S0's idiom
  table.
- A verdict holds for the shapes its pair spells. `for … of` over a
  `Map` or a string, and `??` on a `Result`, are not in any pair.

## S2 — `??` and `?.` in place of null-test ternaries

### Kept because the rewrite grew the compiler

Seven read-to-null ternaries keep their old form. Rewritten, they made the
self-compile `.text` grow from 7,093,925 to 7,093,941 bytes (+16), and
`node scripts/no-regress.mjs --base origin/main` failed on that row. Nish
spells a guarded read as `a?.f ?? null`. It compiles to a second null test
on the loaded field, which the ternary does not have. In these functions
LLVM kept that test.

| Site | Function | Growth when rewritten |
| --- | --- | ---: |
| `src/checker/generics.ts:622` | `instantiate`'s owner lookup | +16 bytes in `instantiate` |
| `src/checker/generics.ts:4168`, `:4169` | `instantiate` | (same function) |
| `src/checker/generics.ts:4134` | `originOf` | +15 bytes |
| `src/checker/expressions.ts:1659` | `callSiteTemplate` | +6 bytes |
| `src/checker/program.ts:3059` | `CheckedProgram.structArguments` | +5 bytes |
| `src/analysis/attributes.ts:2207` | `constructorOf` | +5 bytes |

The per-function sizes come from `nm --size-sort` on each changed module.
Each module was built without LTO (`opt -O3 | llc -O3 -function-sections`)
from the base and the rewritten IR. With LTO, other functions shrank and
paid back all but 16 bytes. Those seven sites hold the `nullish` rows in
`scripts/old-idioms.txt`, so the rule cannot reach zero until `?.` emits no
second test for a field that cannot be null.

### Kept because Nish has no new spelling

The rule was narrowed so that these sites do not count:

- **A read whose last link is an element:** `src/contracts/fault.ts:831` and
  `src/driver/compilation.ts:5544`. Nish refuses `??` defaulting an element
  read.
- **A `Map.get` miss turned into `null`:** `std/cli-args.ts:1185`,
  `global !== undefined ? global : null`. `??` keeps its operand's type, so
  `global ?? null` is refused.
- **A null test after `&&` or `||`:** `src/analysis/escape.ts:1595`, where the
  ternary picks on more than its null test.

`node scripts/old-idioms.mjs --self-test` plants one line of each shape and
expects none of them to count.

### Rewritten

| Tree | Sites |
| --- | ---: |
| `src/` | 95 |
| `std/` | 21 |
| `examples/` | 2 |
| `bench/` | 2 |

The total is 120 of the 131 sites in S0's baseline. The other 11 are the 7
kept for size and the 4 that have no new spelling.

### No-regress

`node scripts/no-regress.mjs --base origin/main`, base `825f2acb9c` against
this branch. It covers 92 rows; none rises, and it exits 0. Each figure is
deterministic (a base-vs-base run moves none), so the band is 0. CPU:
Intel(R) Xeon(R) Processor @ 2.10GHz. This table lists only the rows that
moved; every other row held on all four figures.

| Row | Instructions | `.text` bytes | Peak heap | Total heap |
| --- | ---: | ---: | ---: | ---: |
| self-compile | 12,523,534,960 → 12,521,523,663 (−2,011,297) | 7,093,925 → 7,093,877 (−48) | 3,640,264,353 → 3,639,626,801 | 3,788,440,061 → 3,788,051,125 |
| Storage and 14 crypto rows | −120 each | 0 | 0 | 0 |
| gfx-raytrace | 26,844,757 → 26,844,693 (−64) | 0 | 0 | 0 |


## S3 — for-of in place of index loops that only read the element

### Kept because the rewrite grew a figure

Eight index loops keep their old form. Rewritten as for-of, each raised a
figure that `node scripts/no-regress.mjs --base origin/main` checks, and the
run failed on it. A for-of keeps an `i64` `forof.idx` counter and reloads the
length each pass; the index loop kept an `i32` index. In these functions
LLVM's code came out larger, and in `HpackHuffman` slower.

| Site | Function | Figure when rewritten |
| --- | --- | --- |
| `std/net/hpack.ts:502` | `HpackHuffman` constructor | std-net-qpack +650,188 instructions, +240 `.text` bytes; std-net-http2-frame +93,888 instructions, +304 bytes |
| `std/net/quic.ts:3237` | `QuicConnection.acksSkipped` | crypto-tls13 +16 `.text` bytes |
| `std/crypto/base64url.ts:299` | `base64StdPadEncode` | pg-codec +48 `.text` bytes, pg-carrier +16 |
| `std/crypto/x509.ts:1251` | `x509IsUtf8Name` | crypto-x509-parse +16 `.text` bytes |
| `std/cli-args.ts:183`, `:191` | `editDistance` | std-cli-args +240 `.text` bytes, with `:1189` |
| `std/cli-args.ts:1189` | `Cli.longNames` | (same row) |
| `src/tools/schema/emit.ts:1885` | `SchemaGen` | self-compile +176 `.text` bytes |

Each figure was found by reverting one site at a time on the rewritten tree
and rebuilding the row's program, so it is the growth that site alone caused.
The sizes do not add: the three `std/cli-args.ts` loops grew the row by +112,
+160 and +208 bytes alone, and only all three reverted together bring it
below the base (−16). With all eight kept, the self-compile is 240 bytes
smaller than the base and every row above is at or below it. These eight
sites hold the `index-loop` rows of `scripts/old-idioms.txt` that the code
size keeps.

Four more keep their old form because a figure no-regress does not check
rose on the rewrite: three failed CI, and one grew a built page:

| Site | Function | Figure when rewritten |
| --- | --- | --- |
| `std/gfx/input.ts:348` | `GfxInput.touchCount` | a new `overflow` panic site at its `n++`: `std/gfx/input.ts` gained its first panic site (`std-panics`, open-world and `--link`), and `tests/gfx/bounds.ts`, built with no panics allowed, refused its calls |
| `std/gfx/touch.ts:322` | `GfxDrag.update` | a new `overflow` panic site at its `count++`, failing the same `std-panics` checks for `std/gfx/touch.ts`; the two sites raised `closedWorld`'s count from 255 to 257 |
| `examples/wasm-arena/sim.ts:327` | `foldAll` | `wasm-size`: `client.bytes.mjs` 6,687 gzip bytes against its 6,686 ceiling (+1) |
| `std/term.ts:1870` | `KeyState.apply` | `docs/site/break/game.wasm`, built by `examples/break-web/build.mjs`, 110,192 → 110,195 bytes (+3); with this one site kept it is byte-for-byte the base's |

With the `i32` index, the prover bounds the counter, which grows at most
once a pass, by the index; the for-of's `i64` `forof.idx` gives it no `i32`
bound, so the counter's increment keeps its overflow check.

The gfx demos `examples/gfx/demos/build.mjs` writes are each smaller raw
than the base's. Under this container's `gzip -9`, `raytrace.wasm` is
65,041 → 65,030 raw bytes and 33,770 → 33,806 compressed (+36); no check pins
that figure and the stage does not bisect it.

### Kept because they are not S3's

- **The element read through a lock guard:** `examples/histogram.ts:109`
  and `examples/histogram-atomic.ts:183`. Nish refuses a for-of over an array
  read through a guard (NL2467).
- **Loops that build a new array:** `std/cli-args.ts:1208`, `:1406`,
  `:1743` and `std/gfx/actions.ts:517`. Their for-of form
  is a body the `loop-push` rule counts, so the rewrite belongs to S7.
- **`std/term.ts`, kept as the base has it:** `:1754` (`KeyDecoder.merged`)
  and `:2585` (`termNamesKey`). S3's first push rewrote `KeyDecoder.merged`
  and `KeyState.apply` (`:1870`, in the table above). CI's `link/std_term`
  check then failed, because `tests/link/std_term/term.ll` no longer matched
  the IR the rewrite emits; the stage did not regenerate that golden.
  Keeping all three loops leaves `std/term.ts`, that golden and `game.wasm`
  exactly as the base has them. This does not make
  `KeyDecoder.merged` different from the copy loops S3 rewrote elsewhere
  (`examples/relay/grant.ts:155`, `:200`); its push is also the file's one
  `loop-push` row. `termNamesKey` reads only `batch[k]` and returns early,
  so it has S3's shape. Its for-of drops the `const e = batch[k]` line,
  which moves every line after `:2585` up one. That stales the
  `std/term.ts:2940`–`:2995` citations in `docs/security/term.md` (the
  `termDecodeEvents` row), a file outside this stage's scope. It keeps its
  `index-loop` row for a stage that can move that record with it. A
  reviewer measured the rewrite alone at −6 bytes of `game.wasm`, with
  `.text` unchanged in std_term, std-term-frame, std-term-rate, term-io and
  gfx-raytrace.
- **Named comparators:** `bench/const-table.ts:30`, `:37`, `:57`
  (`tableA`, `tableB`, `chain`), `bench/scan.ts:34` (`scanJson`) and
  `bench/simd-s3a/depth-checked.ts:23`. Each is a scalar baseline another
  form is measured against: `depth-checked.ts` is "scalar Nish with checked
  indexing, the comparator S3's bar names" (WP38), `scanJson` is the state
  machine it copies, and the three `const-table.ts` kernels are timed
  against each other as written in #1628. Their indexed form stays the
  thing measured.

S0's rule blanked template literals whole, so it could not see what a
`${}` did with the index. It counted 8 loops that are not the exact form:
5 use the index itself in a template (`${i}`) and 3 read another array at
it there (`${names[k]}`). It also missed loops whose only element read sat
in a template (`${xs[i]}`). The rule now reads each `${}`: an element read
there is a read, and any other use of the index keeps the loop out. That
drops the 8 and counts 4 loops S0 missed, so the rule finds 215 sites on the
base, not 219. `node scripts/old-idioms.mjs --self-test` plants
``for (let i = 0; i < xs.length; i++) { f(`${i}`, xs[i]) }``, which must not
be counted, and ``for (let i = 0; i < xs.length; i++) { f(`${xs[i]}`) }``,
which must be; reverting either half of the change fails it.

### Rewritten

| Tree | Sites |
| --- | ---: |
| `src/` | 77 |
| `std/` | 56 |
| `examples/` | 17 |
| `bench/` | 40 |

The total is 190 of the 215 sites the rule finds on the base: 186 of S0's
219 and the 4 it missed. The other 25 are the 8 kept for size, the 4 kept
for a panic site or a built size, the 2 NL2467 sites, the 4 left to S7, the 2
`std/term.ts` sites and the 5 named comparators. `scripts/old-idioms.txt` keeps those 25
`index-loop` sites.

### No-regress

`node scripts/no-regress.mjs --base origin/main`, base `ef52af5279` against
this branch after its merge of that base. It covers 93 rows and none rises.
It exits 1, on two rows whose base was not repeatable: no-regress measures
the base twice, and std-net-multipart-random's base read 108,158,864 and
108,157,946 (918 apart) and json-fields' read 122,219,358 and 122,219,344
(14 apart); neither row names itself `NONDETERMINISTIC`. On both, the
branch's figure is at or below the lower base run. CPU: Intel(R) Xeon(R)
Processor @ 2.10GHz. For a row `NONDETERMINISTIC` names (Storage,
gfx-raytrace and the crypto rows, each with an instruction band of 120),
no-regress prints as `base` the lower base run plus that band, not a run it
measured; the figures below for those rows are against the measured base
runs, so the script's printed −120 on Storage and eleven crypto rows is no
change. This table lists only the rows that moved and those printed rows;
every other row held on all four figures.

| Row | Instructions | `.text` bytes | Peak heap | Total heap |
| --- | ---: | ---: | ---: | ---: |
| self-compile | 12,566,097,989 → 12,556,095,571 (−10,002,418) | 7,116,469 → 7,115,605 (−864) | 3,651,549,985 → 3,649,060,657 | 3,798,768,597 → 3,795,294,533 |
| std-cli-args | 77,817,127 → 77,510,461 (−306,666) | 57,602 → 57,586 (−16) | 0 | 0 |
| std-term-rate | 178,958,039 → 178,718,638 (−239,401) | 12,660 → 12,596 (−64) | 0 | 0 |
| pg-carrier | 82,226,383 → 82,196,381 (−30,002) | 635,346 → 635,314 (−32) | 0 | 0 |
| crypto-jwt-verify | 269,418,280 → 269,416,536 (−1,744, lower base run; band 120) | 0 | 0 | 0 |
| std-net-multipart-random | 108,158,864 → 108,157,346 (−1,518, base band 918) | 0 | 0 | 0 |
| crypto-x509-parse | 68,510,058 → 68,509,968 (−90, lower base run; band 120) | 0 | 0 | 0 |
| crypto-tls13 | 75,245,813 → 75,245,777 (−36, lower base run; band 120) | 0 | 0 | 0 |
| Storage and 11 crypto rows | 0 against the lower base run (printed −120; band 120) | 0 | 0 | 0 |
| gfx-raytrace | 26,844,295 / 26,844,302 → 26,844,304 (+9 / +2, inside its band of 120; A-vs-A spread 44) | 0 | 0 | 0 |
| json-fields | 122,219,358 → 122,219,344 (−14, base band 14) | 0 | 0 | 0 |

The branch changes no file the json-fields bench reaches
(`bench/json-fields/`, `std/json.ts`, `std/bytes.ts`), and its −14 equals
the base's own spread, so that row records the base measurement, not the
change.

## S4 — numeric enums for closed families of kind constants

### Features released since S0

S0's table stops at 0.74.0. These are the entries of `CHANGELOG.md` for
0.75.0 and 0.76.0 that a program can spell. The seed is 0.75.0, so the
0.76.0 rows cannot be used in `src/` until the next release ships them. Use
counts are calls and imports in code, comments and strings left out, on
2026-12-27.

| Construct, builtin or module | Release | PR / plan | Use in `src/` / `std/` | Old spelling, and the stage or why it replaces nothing |
| --- | --- | --- | --- | --- |
| `withCapacity` and `grow` on arrays (`nish/array`), and no zero fill where every element is written first | 0.75.0 | #3640 | — / — | S7: `[]` before a loop whose final length is known. S7 adds the S1-style pair first |
| `builder()` and `Builder` (`nish:string`) | 0.75.0 | #3707, WP56 | — / — | S7: `parts.push(…)` in a loop, then `parts.join("")`, and `s = s + piece` in a loop. S7 rewrites those loops already, and adds the pair first |
| a class or interface may be private to its module and share its name with another module's | 0.75.0 | #3974, [WP57](../.claude/plans/wp57-module-scoped-names.plan.md) | — | none now: a stem-prefixed class name. S6 renames functions only, and most of these classes are exported, so their names are API |
| a class or interface renamed on import | 0.76.0 | #3990 | — / — | none: it lifts a refusal. A name that would collide was made unique where it is exported, and those names stay |
| a field initializer that is not a literal | 0.75.0 | #3626, WP65 | — | none: the assignment in the constructor is not deprecated. The constructor runs an initializer as the store it would have held (`docs/LANGUAGE.md` → "Classes"), so a sweep is cosmetic |
| method signatures in an interface, and `T extends I` | 0.75.0 | #3597 | — | none: a new capability. Code that passes a function value beside the data is a design, not an old spelling |
| `Dyn` of an interface as a local, parameter, result or call | 0.76.0 | #3924, WP60 | — | none: a new capability. No shipped code hand-writes a method table |
| bitwise operators in an element index | 0.75.0 | #3837 | — | none: the prover now follows `xs[i & mask]`. The spelling is the one the code has |
| `equalBytes`, `compareBytes` on `u8[]` | 0.75.0 | #3609 | — | none: `indexOfByte`'s row above holds here. A comparison of secrets keeps its constant-time loop on purpose |
| `readCBytes`, `writeCBytes` (`nish:unsafe`) | 0.75.0 | #3646 | — | none: an interop capability for memory a C library owns |
| `i8` and `i16` | 0.76.0 | #3822 | — / — | none: they name C's types. Narrowing a field changes its layout, which is not a respelling |
| `declare const` and `declare let` for a C global | 0.76.0 | #3649 | — / — | none: an interop capability |
| a module constant that reads one declared below it is refused | 0.76.0 | #4103 | — | none: a refusal, not a spelling |
| constraints, coercion and `x-nish` in the classes `nish schema` writes | 0.75.0 | #3642, #3847, #3877 | — | none: options of the decoder's schema |
| `--lib`, and packages that link archives, objects and frameworks | 0.76.0 | #3682, #4156 | — | none: build flags |
| new `std/` modules: `net/multipart`, `net/url`, `net/sse`, `net/http2-client`, `collate`, `credential`, `signals`, `ui/*`, `gfx/mesh`, `host/*` (0.75.0); `crypto/mldsa`, `glob`, `font/*`, `compress/inflate-reader`, `sound/*` (0.76.0) | 0.75.0–0.76.0 | — | — | none: APIs, not spellings |

### Sites kept from every rule

`scripts/old-idioms.mjs` reads this table and takes each row's sites out of
its count, so a rule whose rewrite is done has no line in
`scripts/old-idioms.txt`. It names a function, not a line, so an edit above
the site does not stale it. A row with no figure, a row naming no site and a
function whose sites are not the number its row says each fail the lint. The
S2 and S3 sections above say how each figure was measured.

<!-- kept-sites:begin -->

| Rule | File | Function | Sites | Figure that rose, or what refuses the rewrite |
| --- | --- | --- | ---: | --- |
| `nullish` | `src/analysis/attributes.ts` | `constructorOf` | 1 | +5 bytes of self-compile `.text` |
| `nullish` | `src/checker/expressions.ts` | `callSiteTemplate` | 1 | +6 bytes of self-compile `.text` |
| `nullish` | `src/checker/generics.ts` | `originOf` | 3 | +31 bytes of self-compile `.text` (+15 and +16) |
| `nullish` | `src/checker/generics.ts` | `receiverOf` | 1 | +16 bytes of self-compile `.text`, with two of `originOf`'s |
| `nullish` | `src/checker/program.ts` | `CheckedProgram.structArguments` | 1 | +5 bytes of self-compile `.text` |
| `index-loop` | `bench/const-table.ts` | `chain` | 1 | kept as timed in #1628 |
| `index-loop` | `bench/const-table.ts` | `tableA` | 1 | kept as timed in #1628 |
| `index-loop` | `bench/const-table.ts` | `tableB` | 1 | kept as timed in #1628 |
| `index-loop` | `bench/scan.ts` | `scanJson` | 1 | the scalar baseline WP38 measures against |
| `index-loop` | `bench/simd-s3a/depth-checked.ts` | `scan` | 1 | the scalar baseline WP38 measures against |
| `index-loop` | `examples/histogram-atomic.ts` | `round` | 1 | refused: NL2467 |
| `index-loop` | `examples/histogram.ts` | `main` | 1 | refused: NL2467 |
| `index-loop` | `examples/wasm-arena/sim.ts` | `foldAll` | 1 | +1 gzip byte of `client.bytes.mjs`, over its ceiling |
| `index-loop` | `src/tools/schema/emit.ts` | `SchemaGen.checkDefaults` | 1 | +176 bytes of self-compile `.text` |
| `index-loop` | `std/cli-args.ts` | `Cli.childNames` | 1 | builds an array: S7 rewrites it |
| `index-loop` | `std/cli-args.ts` | `Cli.flagRows` | 1 | builds an array: S7 rewrites it |
| `index-loop` | `std/cli-args.ts` | `Cli.longNames` | 1 | +240 bytes of std-cli-args `.text`, with `editDistance` |
| `index-loop` | `std/cli-args.ts` | `ParseResult.readValues` | 1 | builds an array: S7 rewrites it |
| `index-loop` | `std/cli-args.ts` | `editDistance` | 2 | +240 bytes of std-cli-args `.text`, with `Cli.longNames` |
| `index-loop` | `std/crypto/base64url.ts` | `base64StdPadEncode` | 1 | +48 bytes of pg-codec `.text`, +16 of pg-carrier |
| `index-loop` | `std/crypto/x509.ts` | `x509IsUtf8Name` | 1 | +16 bytes of crypto-x509-parse `.text` |
| `index-loop` | `std/gfx/actions.ts` | `gfxBindingPressed` | 1 | one `if` that returns `true`: S7 rewrites it |
| `index-loop` | `std/gfx/input.ts` | `GfxInput.touchCount` | 1 | +1 `overflow` panic site |
| `index-loop` | `std/gfx/touch.ts` | `GfxDrag.update` | 1 | +1 `overflow` panic site |
| `index-loop` | `std/net/hpack.ts` | `HpackHuffman.constructor` | 1 | +650,188 instructions and +240 bytes of std-net-qpack |
| `index-loop` | `std/net/quic.ts` | `QuicConnection.acksSkipped` | 1 | +16 bytes of crypto-tls13 `.text` |
| `index-loop` | `std/term.ts` | `KeyDecoder.merged` | 1 | moves the golden `tests/link/std_term/term.ll` (S3) |
| `index-loop` | `std/term.ts` | `KeyState.apply` | 1 | +3 bytes of `docs/site/break/game.wasm` |
| `index-loop` | `std/term.ts` | `termNamesKey` | 1 | moves the 5 lines `docs/security/term.md` cites (S3) |

<!-- kept-sites:end -->
