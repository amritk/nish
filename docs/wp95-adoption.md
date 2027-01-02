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
the families S4 converted, so a constant that brings one back is counted.

<!-- kind-consts:begin -->

```text
src/analysis/arena-report.ts REST_
src/analysis/attributes.ts PAST_
src/analysis/escape.ts BLOCK_
src/analysis/escape.ts LOOP_
src/checker/program.ts MAP_
src/driver/manifest.ts ENGINE_
src/driver/upgrade.ts CHANNEL_
src/emit-ts/records.ts COPY_
src/features/builder/check.ts BUILDER_
src/features/failure/failure.ts ERROR_
src/features/failure/seams.ts FAILURE_
src/features/json/typed.ts JSON_UNKNOWN_
src/features/module-storage/storage.ts FAULT_
src/features/secret/secret.ts FRESH_
src/features/secret/secret.ts SECRET_
src/features/shm-window/window.ts SHM_
src/features/shm-window/window.ts SQLITE_
src/features/simd/kernels.ts AES_
src/features/simd/kernels.ts BYTES_
src/portability/records.ts SEEN_
src/tools/c-import/c-import.ts AS_
std/credential.ts PATH_
std/crypto/bcrypt-batch.ts BCRYPT_BATCH_HASH
std/crypto/bcrypt-batch.ts BCRYPT_BATCH_VERIFY
std/crypto/jwt.ts JWT_JSON_WANT_
std/crypto/x509.ts X509_EXT_
std/net/dns.ts DNS_FD_
std/net/grpc.ts GRPC_BEGUN
std/net/grpc.ts GRPC_IDLE
std/net/grpc.ts GRPC_OPEN
std/net/grpc.ts GRPC_OVER
std/net/http-server.ts HTTP_SERVER_H1
std/net/http-server.ts HTTP_SERVER_H2
std/net/http-server.ts HTTP_SERVER_H3
std/net/http1-client-codec.ts HTTP1_CLIENT_S_
std/net/http1-codec.ts HTTP1_FIELD_
std/net/http1-codec.ts HTTP1_S_
std/net/http3.ts H3_CLOCK_
std/net/postgres-carrier.ts PG_CARRIER_DISPATCH
std/net/postgres-carrier.ts PG_CARRIER_FLUSH
std/net/postgres-carrier.ts PG_CARRIER_POLL
std/net/postgres-carrier.ts PG_CARRIER_SLOTS
std/net/postgres-carrier.ts PG_CARRIER_TLS_ASK
std/net/postgres-carrier.ts PG_CARRIER_TLS_HANDSHAKE
std/net/postgres-carrier.ts PG_CARRIER_TLS_OFF
std/net/postgres-carrier.ts PG_CARRIER_TLS_OPEN
std/net/postgres.ts PG_SLOT_
std/net/serve.ts SERVE_FLUSHING
std/net/serve.ts SERVE_HELD
std/net/serve.ts SERVE_IDLE
std/net/serve.ts SERVE_PARKED
std/net/serve.ts SERVE_QUEUED
std/net/serve.ts SERVE_READING
std/net/static.ts STATIC_BR
std/net/static.ts STATIC_GZIP
std/net/static.ts STATIC_IDENTITY
std/net/tls.ts TLS_SERVER_STRIKE_
std/net/upstream.ts UPSTREAM_C_
std/net/websocket.ts WS_S_
std/net/webtransport.ts WT_ASKED
std/net/webtransport.ts WT_FREE
std/net/webtransport.ts WT_GONE
std/net/webtransport.ts WT_OPEN
std/temporal.ts TEMPORAL_COMPATIBLE
std/temporal.ts TEMPORAL_EARLIER
std/temporal.ts TEMPORAL_LATER
std/temporal.ts TEMPORAL_MODE_
std/temporal.ts TEMPORAL_REJECT
std/temporal.ts TEMPORAL_ROUND_
```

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
0.75.0 and 0.76.0 that a program can spell. The seed is 0.76.0, so
`src/` may use every row. Use counts are calls and imports in code, comments and strings left out, on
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

### Constant families and their verdicts

A family is two or more `i32` module constants of one file that share a prefix. The count is
the family's before S4. A family is an enum when its values are only assigned
and compared with `===`, `!==` and `switch`. It is kept, with the reason, when
a value is a flag, a wire code, a character code or a size, or when it is used
in arithmetic, an ordered test or an `i32` it shares with other values. An
enum has none of those operations. Where a prefix covers more than one
family, the enum took the closed one and `kept:` gives the reason for the rest.

"Runs under Node" is a reason of its own. A program runs under Node with its
types stripped (`docs/RUN_UNDER_NODE.md`), and Node refuses an `enum` there
(`ERR_UNSUPPORTED_TYPESCRIPT_SYNTAX`), so one enum in a `std/` module stops
that module and every module that imports it. A module that loads under Node
keeps its constants. The `std/` files with an enum below did not load before
S4 either, because they import a `nish:` module Node does not have or held an
enum already.

"Kept, cost" marks a closed family of `src/` whose enum raised the self-compile.
The IR of each file is the same with the enum, but `Kind.A` is three syntax
nodes where the constant was one, so the compiler does more work on its own
source. The plan lets no figure rise, so such a family keeps its constants. The
three figures after the enum's name are what that one enum did to the
self-compile: instructions, peak heap bytes and bytes allocated, measured on
683875afc with every other enum of `src/` reverted. The peak and the total move
in steps, so the costs of two enums do not add up. For that reason the enums
that stay were measured together, on b21815a26: 256,413 instructions, 652,376
bytes of peak heap and 894,408 bytes allocated below the same source without
them, with `.text` unchanged.

The converted families are on the list `kind-consts` reads, above. A family is
listed by its prefix, or by each constant's full name where a kept constant of
the same file has the same prefix.

#### In `src/`

| File | Prefix | Constants | Verdict |
| --- | --- | ---: | --- |
| `src/analysis/arena-report.ts` | `SCOPE_` | 3 | kept, cost: `ScopeKind` +77,989 / +130,960 / +262,208 |
| `src/analysis/arena-report.ts` | `DROPS_` | 4 | kept, sentinel: negative codes that share an `i32` with real ids |
| `src/analysis/arena-report.ts` | `REST_` | 3 | enum `RestOf` |
| `src/analysis/attributes.ts` | `ROOT_` | 4 | kept, cost: `PathRoot` +899,460 / +136,416 / -643,344 |
| `src/analysis/attributes.ts` | `DIRT_` | 4 | kept, cost: `DirtKind` +399,624 / +131,152 / -653,480 |
| `src/analysis/attributes.ts` | `COMPOSE_` | 4 | kept, cost: `Compose` +388,759 / +131,080 / -459,752; kept: `COMPOSE_DEPTH` is a limit |
| `src/analysis/attributes.ts` | `WALK_` | 3 | kept, cost: `WalkAnswer` +343,414 / +67,344 / -453,232 |
| `src/analysis/attributes.ts` | `USE_` | 5 | kept, cost: `RefUse` +1,130,156 / +138,080 / -709,416 |
| `src/analysis/attributes.ts` | `ANSWER_` | 3 | kept, ordered: joined with `Math.max` |
| `src/analysis/attributes.ts` | `STANCE_` | 7 | kept, ordered, and printed |
| `src/analysis/attributes.ts` | `PAST_` | 3 | enum `PastWrite` |
| `src/analysis/bounds.ts` | `FACT_` | 10 | kept, cost: `FactKind` +655,535 / +71,536 / -316,368 |
| `src/analysis/escape.ts` | `FLOW_` | 3 | kept, ordered: tested with `>=` and `<` |
| `src/analysis/escape.ts` | `LOOP_` | 8 | enum `ScopeBar` |
| `src/analysis/escape.ts` | `BLOCK_` | 3 | enum `ScopeBar` |
| `src/analysis/escape.ts` | `CALLEE_` | 2 | kept, cost: `CalleeLook` +83,532 / +65,488 / -393,024 |
| `src/analysis/panics.ts` | `PANIC_` | 26 | kept, wire: `--emit-panics` prints them, and a site tests `>= 0` |
| `src/break/break.ts` | `WALL_` | 2 | kept, sizes |
| `src/break/director.ts` | `DIRECTOR_` | 4 | kept, step counts, rows and sizes |
| `src/break/director.ts` | `SCENE_` | 3 | kept, cost: `Scene` +389,238 / +131,128 / -65,384 |
| `src/break/game.ts` | `GAME_` | 4 | kept, cost: `GameStatus` +402,213 / +130,736 / -458,864 |
| `src/break/game.ts` | `PHASE_` | 6 | kept, cost: `GamePhase` +617,149 / +131,704 / -326,504 |
| `src/break/game.ts` | `SOUND_` | 14 | kept, arithmetic: an index into the sound counts |
| `src/break/game.ts` | `MAX_` | 8 | kept, limits |
| `src/break/game.ts` | `CAPSULE_` | 6 | kept, cost: `CapsuleKind` +496,861 / +131,544 / -129,976 |
| `src/break/game.ts` | `HIT_` | 5 | kept, sentinel: codes that share an `i32` with brick indexes |
| `src/break/intro.ts` | `INTRO_` | 4 | kept, cost: `IntroStep` +344,897 / +131,128 / -130,936; kept: `INTRO_STEPS` is a step count |
| `src/break/intro.ts` | `SPEED_` | 2 | kept, step counts |
| `src/break/intro.ts` | `SPLIT_` | 3 | kept, step counts |
| `src/break/intro.ts` | `RING_` | 2 | kept, a step count and a colour |
| `src/break/intro.ts` | `TRAIL_` | 2 | kept, colours |
| `src/break/levels.ts` | `LEVEL_` | 2 | kept, sizes |
| `src/break/levels.ts` | `BRICK_` | 5 | kept, cost: `Brick` +370,726 / -66,808 / +195,896 |
| `src/break/menu.ts` | `MENU_` | 5 | kept, sentinel: codes that share an `i32` with level numbers; the rest are counts |
| `src/break/menu.ts` | `SCREEN_` | 4 | kept, cost: `MenuScreen` +514,611 / +131,352 / -196,264 |
| `src/break/menu.ts` | `ITEM_` | 5 | kept, arithmetic: a cursor wrapped by `ITEM_COUNT` |
| `src/break/menu.ts` | `ROW_` | 9 | kept, arithmetic: a cursor wrapped by `ROW_COUNT` |
| `src/break/menu.ts` | `WALL_` | 2 | kept, sizes |
| `src/break/menu.ts` | `BG_` | 3 | kept, colours |
| `src/break/menu.ts` | `ACT_` | 8 | kept, cost: `MenuAct` +571,363 / +66,808 / -719,672 |
| `src/capabilities/capabilities.ts` | `CAP_` | 14 | kept, flag: each is a bit position in a mask, and an index into the names |
| `src/capabilities/lock.ts` | `DIGIT_` | 2 | kept, character codes |
| `src/capabilities/lock.ts` | `OPEN_` | 2 | kept, character codes |
| `src/capabilities/lock.ts` | `CLOSE_` | 2 | kept, character codes |
| `src/capabilities/lock.ts` | `LOWER_` | 6 | kept, character codes |
| `src/checker/context.ts` | `NUMBER_` | 2 | kept, cost: `NumberMode` +732,379 / +262,728 / -196,088 |
| `src/checker/context.ts` | `LOOP_` | 3 | kept, cost: `LoopKind` +455,198 / +65,864 / -851,712 |
| `src/checker/expressions.ts` | `WANT_` | 3 | kept, sentinel: negative codes that share an `i32` with type ids, tested `< 0` |
| `src/checker/generics.ts` | `MAX_` | 2 | kept, limits |
| `src/checker/loop-flow.ts` | `FLOW_` | 3 | kept, packing constants and a limit |
| `src/checker/nish-modules.ts` | `NET_` | 8 | kept, character codes |
| `src/checker/program.ts` | `ROLE_` | 3 | kept, cost: `FunctionRole` +670,931 / +197,896 / -524,272 |
| `src/checker/program.ts` | `STRUCT_` | 2 | kept, cost: `StructKind` +747,591 / +265,088 / +141,824 |
| `src/checker/program.ts` | `SWITCH_` | 2 | kept, cost: `SwitchCover` +463,026 / +196,360 / -501,688 |
| `src/checker/program.ts` | `PAR_` | 8 | kept, cost: `ParallelKind` +259,713 / +131,968 / -108,760 |
| `src/checker/program.ts` | `MAP_` | 6 | enum `MapCall` |
| `src/checker/program.ts` | `JSON_` | 4 | kept, cost: `JsonCall` not measured apart from `FuseRole` |
| `src/checker/program.ts` | `FUSE_` | 6 | kept, cost: `FuseRole` +485,104 / +63,280 / -466,056 |
| `src/checker/program.ts` | `ACC_` | 3 | kept, cost: `FuseRole` +485,104 / +63,280 / -466,056 |
| `src/checker/symbols.ts` | `STORAGE_` | 2 | kept, cost: `Storage` +587,102 / +199,640 / +1,115,048 |
| `src/checker/types.ts` | `T_` | 16 | kept, arithmetic: ids into the type table, range-tested |
| `src/checker/types.ts` | `K_` | 15 | kept, arithmetic: range-tested, and printed into the intern key |
| `src/checker/types.ts` | `R_` | 3 | kept, printed into the intern key, and held in a column shared with ids |
| `src/checker/types.ts` | `ABI_` | 3 | kept, cost: `CallAbi` +352,895 / +66,512 / -517,448 |
| `src/codegen/ops.ts` | `OVERFLOW_` | 4 | kept, printed into the emitted names |
| `src/codegen/runtime.ts` | `EFFECT_` | 3 | kept, ordered |
| `src/codegen/runtime.ts` | `WRITES_` | 4 | kept, cost: `Writes` +200,122 / +131,144 / -327,384 |
| `src/compile.ts` | `PROFILE_` | 2 | kept, wire: what the runtime answers |
| `src/compile.ts` | `DISTRUST_` | 5 | kept, wire: what the runtime answers |
| `src/contracts/caller.ts` | `ATOM_` | 13 | kept, packed: opcodes held as words beside their operands in one `i32[]` |
| `src/contracts/fault-eval.ts` | `FV_` | 4 | kept, cost: `FaultValueKind` +410,627 / +131,128 / -262,040 |
| `src/contracts/fault-eval.ts` | `FAULT_` | 3 | kept, limits |
| `src/contracts/fault-eval.ts` | `S_` | 5 | kept, cost: `FaultFlow` +209,220 / +131,128 / +65,720 |
| `src/contracts/violation.ts` | `ATOM_` | 2 | kept, packed: the opcodes of `src/contracts/caller.ts` |
| `src/diagnostics/diagnostics.ts` | `CH_` | 4 | kept, character codes |
| `src/driver/manifest.ts` | `UPPER_` | 2 | kept, character codes |
| `src/driver/manifest.ts` | `LOWER_` | 8 | kept, character codes |
| `src/driver/manifest.ts` | `MANIFEST_` | 6 | kept, cost: `ManifestAnswer` +201,598 / +196,704 / +65,840; the `_LIMIT` members are limits |
| `src/driver/manifest.ts` | `OPEN_` | 2 | kept, character codes |
| `src/driver/manifest.ts` | `CLOSE_` | 2 | kept, character codes |
| `src/driver/manifest.ts` | `SCAN_` | 2 | kept, cost: `ManifestScan` +102,793 / +131,152 / +432 |
| `src/driver/manifest.ts` | `ENGINE_` | 3 | enum `EngineFloor` |
| `src/driver/packages.ts` | `DIGIT_` | 2 | kept, character codes |
| `src/driver/packages.ts` | `UPPER_` | 2 | kept, character codes |
| `src/driver/packages.ts` | `LOWER_` | 2 | kept, character codes |
| `src/driver/upgrade.ts` | `CHANNEL_` | 3 | enum `ChannelKind` |
| `src/driver/upgrade.ts` | `PROBE_` | 2 | kept, wire: exit statuses of the probe |
| `src/emit-ts/records.ts` | `COPY_` | 3 | enum `CopyKind` |
| `src/features/accumulate/check.ts` | `TAIL_` | 3 | kept, flag |
| `src/features/async/check.ts` | `AWAIT_` | 2 | kept, limits |
| `src/features/async/emit.ts` | `ASYNC_` | 3 | kept, cost: `AsyncCall` +125,087 / +65,440 / +131,968 |
| `src/features/builder/check.ts` | `BUILDER_` | 8 | enum `BuilderCall` |
| `src/features/failure/failure.ts` | `ERROR_` | 3 | enum `ErrorKind` |
| `src/features/failure/seams.ts` | `FAILURE_` | 5 | enum `FailureSeam` |
| `src/features/json/emit.ts` | `PART_` | 10 | kept, cost: `JsonPartKind` +502,846 / +199,520 / +331,312 |
| `src/features/json/emit.ts` | `JSON_` | 2 | kept, thresholds |
| `src/features/json/typed.ts` | `JSON_` | 41 | enum `JsonUnknown`; kept, cost: `JsonFieldKind` +821,312 / +199,216 / +723,888, `JsonHolds` -46,800 / -192 / +130,224; kept: `JSON_KEYWORD_` and `JSON_KIND_` are arithmetic: shifted, indexed and printed |
| `src/features/module-storage/root.ts` | `KIND_` | 4 | kept, printed into the emitted tracer record |
| `src/features/module-storage/root.ts` | `ELEMS_` | 3 | kept, sentinel: codes that share an `i32` with counts, printed into the IR |
| `src/features/module-storage/storage.ts` | `STORAGE_` | 2 | kept, limits |
| `src/features/module-storage/storage.ts` | `FAULT_` | 5 | enum `StorageFault` |
| `src/features/module-storage/twins.ts` | `TWIN_` | 4 | kept, character codes |
| `src/features/parallel/parallel.ts` | `CAPTURE_` | 6 | kept, cost: `CaptureRule` +542,349 / +130,520 / +1,004,872 |
| `src/features/parallel/parallel.ts` | `REF_` | 3 | kept, cost: `ChannelRefKind` +123,869 / +131,240 / -193,800 |
| `src/features/region/check.ts` | `REGION_` | 14 | kept, ordered: range-tested |
| `src/features/region/rules.ts` | `ORIGIN_` | 10 | kept, cost: `Origin` +757,681 / +69,624 / +70,280 |
| `src/features/secret/secret.ts` | `SECRET_` | 5 | enum `SecretCall` |
| `src/features/secret/secret.ts` | `ROLE_` | 8 | kept, cost: `SecretRole` +294,339 / +67,232 / -452,984 |
| `src/features/secret/secret.ts` | `FRESH_` | 2 | enum `FreshUse` |
| `src/features/shm-window/window.ts` | `SHM_` | 3 | enum `WindowCall` |
| `src/features/shm-window/window.ts` | `SQLITE_` | 2 | enum `WindowCall` |
| `src/features/simd/kernels.ts` | `AES_` | 5 | enum `AesSeam` |
| `src/features/simd/kernels.ts` | `BYTES_` | 6 | enum `BytesWalk` |
| `src/interop/abi.ts` | `POS_` | 2 | kept, cost: `AbiPosition` +217,707 / +197,056 / +197,712 |
| `src/interop/abi.ts` | `CHAR_` | 10 | kept, character codes |
| `src/interop/napi.ts` | `READ_` | 4 | kept, cost: `NapiRead` +162,067 / +196,680 / +262,376 |
| `src/interop/napi.ts` | `FAIL_` | 3 | kept, cost: `NapiFail` +125,953 / +131,128 / +262,376 |
| `src/interop/napi.ts` | `BOX_` | 4 | kept, cost: `NapiBox` +185,176 / +196,680 / +131,272 |
| `src/portability/records.ts` | `SEEN_` | 4 | enum `SeenBy` |
| `src/portability/records.ts` | `EFFECT_` | 5 | kept, flag |
| `src/portability/strings.ts` | `NOT_A_SOURCE`, `OFFSET`, `CODE_UNIT` | 3 | kept, no shared prefix: outside this table's rule, and private to one walk |
| `src/syntax/lexer.ts` | `CH_` | 61 | kept, character codes |
| `src/syntax/nodes.ts` | `FLAG_` | 34 | kept, flag |
| `src/syntax/parser.ts` | `CH_` | 2 | kept, character codes |
| `src/syntax/tokens.ts` | `TOK_` | 97 | kept, ordered: range-tested |
| `src/tools/c-import/ast-stream.ts` | `AST_` | 5 | kept, cost: `AstNext` +207,350 / +196,848 / -196,312; kept: `AST_CHUNK` is a size |
| `src/tools/c-import/c-import.ts` | `PROBE_` | 2 | kept, sizes |
| `src/tools/c-import/c-import.ts` | `BASE_` | 8 | kept, cost: `CBase` +818,592 / +199,400 / +2,888 |
| `src/tools/c-import/c-import.ts` | `CHAR_` | 3 | kept, cost: `CharSign` +192,581 / +196,648 / +131,288 |
| `src/tools/c-import/c-import.ts` | `RETURN_` | 4 | kept, cost: `ReturnRule` +226,680 / +196,880 / +131,552 |
| `src/tools/c-import/c-import.ts` | `FIT_` | 4 | kept, cost: `Fit` +168,926 / +196,320 / -272 |
| `src/tools/c-import/c-import.ts` | `AS_` | 4 | enum `WordKind` |
| `src/tools/c-import/cjson.ts` | `CJ_` | 8 | kept, cost: `CJsonKind` +317,455 / +197,736 / +1,416; kept: the `CJ_MAX_` members are limits |
| `src/tools/c-import/cpp-import.ts` | `NAME_` | 4 | kept, cost: `CppNameKind` +191,600 / +196,728 / -196,280 |
| `src/tools/c-import/cpp.ts` | `CPP_` | 5 | kept, cost: `CppKind` +309,262 / +197,576 / -195,536 |
| `src/tools/c-import/cpp.ts` | `REF_` | 3 | kept, cost: `CppReference` +260,808 / +197,472 / -64,416 |
| `src/tools/c-import/handles.ts` | `HANDLE_` | 6 | kept, cost: `ParamRole` +287,975 / +196,288 / -197,024 |
| `src/tools/proto/parse.ts` | `MAX_` | 2 | kept, limits |

#### In `std/`

An exported constant keeps its name, type and value, so only private families
convert.

| File | Prefix | Constants | Verdict |
| --- | --- | ---: | --- |
| `std/bytes.ts` | `BYTES_` | 11 | kept, character codes |
| `std/cli-args.ts` | `NO_` | 2 | kept, sentinel; exported members stay |
| `std/cli-args.ts` | `VALUE_` | 3 | kept, runs under Node |
| `std/cli.ts` | `PALETTE_` | 2 | kept, wire: exit statuses of a generated script |
| `std/collate.ts` | `GAP_` | 2 | kept, code points |
| `std/collate.ts` | `GAP2_` | 2 | kept, code points |
| `std/compress/checksum.ts` | `CRC32_` | 3 | kept, sizes and limits |
| `std/compress/deflate.ts` | `DEFLATE_` | 21 | kept, sizes, limits and a hash multiplier; exported members stay |
| `std/compress/deflate.ts` | `SMALL_` | 2 | kept, sizes and limits |
| `std/compress/deflate.ts` | `FIXED_` | 6 | kept, sizes and limits; exported members stay |
| `std/compress/deflate.ts` | `INF_` | 19 | kept, runs under Node: `INF_S_` and `INF_TABLE_`; the rest are packed into table entries, or sizes |
| `std/compress/gzip.ts` | `GZIP_` | 15 | kept, sizes and limits; exported members stay |
| `std/credential.ts` | `MAX_` | 4 | kept, sizes and limits |
| `std/credential.ts` | `SECURITY_` | 2 | kept, wire: exit statuses of `security` |
| `std/credential.ts` | `PATH_` | 3 | enum `PathState` |
| `std/crypto/aes.ts` | `AES_` | 3 | kept, sizes and limits; exported members stay |
| `std/crypto/bcrypt-batch.ts` | `BCRYPT_` | 3 | enum `BcryptRequest`; kept: sizes and limits |
| `std/crypto/bcrypt.ts` | `BCRYPT_` | 10 | kept, sizes and limits; exported members stay |
| `std/crypto/chacha20poly1305.ts` | `POLY1305_` | 3 | kept, sizes and limits; exported members stay |
| `std/crypto/ed25519.ts` | `ED25519_` | 5 | kept, sizes and limits; exported members stay |
| `std/crypto/hkdf.ts` | `HKDF_` | 3 | kept, sizes and limits |
| `std/crypto/hmac.ts` | `HMAC_` | 5 | kept, pad bytes and sizes |
| `std/crypto/jwt.ts` | `JWT_` | 63 | enum `JwtJsonWant`; kept: sentinels that share an `i32` with offsets; exported members stay |
| `std/crypto/mldsa.ts` | `MLDSA_` | 5 | kept, sizes and limits |
| `std/crypto/mlkem.ts` | `MLKEM_` | 2 | kept, sizes and limits |
| `std/crypto/p256.ts` | `P256_` | 12 | kept, sizes and limits; exported members stay |
| `std/crypto/pki-roots-host.windows.ts` | `PKI_` | 2 | kept, sizes and limits |
| `std/crypto/pki.ts` | `PKI_` | 27 | kept, a limit; exported members stay |
| `std/crypto/rsa.ts` | `RSA_` | 6 | kept, sizes and limits; exported members stay |
| `std/crypto/sha3.ts` | `SHA3_` | 7 | kept, domain bytes and rates; exported members stay |
| `std/crypto/x509.ts` | `X509_` | 54 | enum `X509Ext`; kept: wire: tag bytes; the key-usage values are flags; the rest are limits and sentinels; exported members stay |
| `std/font/raster.ts` | `MAX_` | 2 | kept, sizes and limits |
| `std/font/ttf.ts` | `PAIR_` | 2 | kept, sizes |
| `std/font/ttf.ts` | `X_` | 2 | kept, flag, in the font file |
| `std/font/ttf.ts` | `Y_` | 2 | kept, flag, in the font file |
| `std/font/ttf.ts` | `ARGS_` | 2 | kept, flag, in the font file |
| `std/font/ttf.ts` | `HAS_` | 3 | kept, flag, in the font file |
| `std/gfx.ts` | `GFX_` | 44 | kept, indexes into the status array, and sizes; exported members stay |
| `std/gfx.wasm32.ts` | `GFX_` | 11 | kept, indexes and limits; exported members stay |
| `std/gfx/actions.ts` | `GFX_` | 12 | kept, `GFX_BIND_` stays because a mutation check in `tests/gfx/` quotes it; exported members stay |
| `std/gfx/bloom.ts` | `SCENE_` | 2 | kept, offsets |
| `std/gfx/framebuffer.ts` | `GFX_` | 3 | kept, sizes and limits; exported members stay |
| `std/gfx/input.ts` | `GFX_` | 164 | kept, offsets; exported members stay |
| `std/gfx/pass.ts` | `GFX_` | 96 | kept, offsets; exported members stay |
| `std/gfx/scale.ts` | `GFX_` | 6 | kept, an index and a limit; exported members stay |
| `std/gfx/sprite.ts` | `GFX_` | 9 | kept, an index and limits; exported members stay |
| `std/gfx/texture.ts` | `GFX_` | 4 | kept, sizes and limits; exported members stay |
| `std/glob.ts` | `GLOB_` | 6 | kept, sizes and sentinels; exported members stay |
| `std/glob.ts` | `CHAR_` | 22 | kept, character codes |
| `std/glob.ts` | `OP_` | 22 | kept, runs under Node |
| `std/glob.ts` | `STATE_` | 2 | kept, arithmetic: the first two ids of the state table |
| `std/glob.ts` | `ITEM_` | 16 | kept, ordered: range-tested |
| `std/glob.ts` | `AFTER_` | 12 | kept, runs under Node |
| `std/glob.ts` | `NODE_` | 4 | kept, held in an `i32[]` read through the shared `slotOf` |
| `std/glob.ts` | `BRACES_` | 4 | kept, held in an `i32[]` read through the shared `slotOf`, with -1 for text |
| `std/glob.ts` | `ROLE_` | 9 | kept, arithmetic: an index base |
| `std/glob.ts` | `LAYER_` | 2 | kept, arithmetic: an offset added to a role |
| `std/host/datagram.ts` | `DATAGRAM_` | 17 | kept, an offset; exported members stay |
| `std/host/datagram.wasm32.ts` | `DATAGRAM_` | 27 | kept, offsets; the request values are wire, read by the page; exported members stay |
| `std/host/device.wasm32.ts` | `DEVICE_` | 11 | kept, offsets and a limit; the state values are written by the page; exported members stay |
| `std/host/fetch.ts` | `FETCH_` | 12 | kept, an offset; exported members stay |
| `std/host/fetch.wasm32.ts` | `FETCH_` | 23 | kept, offsets; exported members stay |
| `std/host/socket.ts` | `SOCKET_` | 10 | kept, an offset; exported members stay |
| `std/host/socket.wasm32.ts` | `SOCKET_` | 18 | kept, offsets; exported members stay |
| `std/json-format.ts` | `JF_` | 6 | kept, runs under Node |
| `std/json-number.ts` | `JSON_` | 13 | kept, character codes and sizes; exported members stay |
| `std/json-pointer.ts` | `JSON_` | 10 | kept, character codes and sizes; exported members stay |
| `std/json-recover.ts` | `JSON_` | 43 | kept, runs under Node: `JSON_RECOVER_AT_`; the rest share one `i32` with character codes, or are a sentinel; exported members stay |
| `std/json-schema.ts` | `JSON_` | 73 | kept, flags, arithmetic, sizes and limits; exported members stay |
| `std/json-tokenizer.ts` | `JSON_` | 101 | kept, `JSON_TOK_WANT_` and `JSON_TOK_IN_` are held in `u8` storage; the rest are character codes, UTF-8 bounds and sizes; exported members stay |
| `std/json-typed.ts` | `JSON_` | 48 | kept, runs under Node: `JSON_NUMERIC_`; the rest are character codes and sizes; exported members stay |
| `std/json-value.ts` | `JSON_` | 32 | kept, packing widths and masks, character codes and sizes; exported members stay |
| `std/json.ts` | `JSON_` | 49 | kept, `JSON_WRITER_SEP_` are flags; the rest are character codes and sizes; exported members stay |
| `std/net/dns-config.ts` | `DNS_` | 23 | kept, character codes; exported members stay |
| `std/net/dns-message.ts` | `DNS_` | 39 | kept, wire: header flags; the rest are sizes; exported members stay |
| `std/net/dns-resolver.ts` | `DNS_` | 19 | kept, runs under Node: `DNS_L_` and `DNS_Q_`; exported members stay |
| `std/net/dns.ts` | `DNS_` | 6 | enum `DnsFd`; kept: exported members stay |
| `std/net/fetch.ts` | `HTTP_` | 45 | kept, arguments of `shutdown`, and ordered codes with -1; exported members stay |
| `std/net/grpc.ts` | `GRPC_` | 33 | enum `GrpcState`; kept: HTTP statuses and sizes; exported members stay |
| `std/net/handler.ts` | `HANDLER_` | 25 | kept, printed in a message, and a limit; exported members stay |
| `std/net/hpack.ts` | `HPACK_` | 30 | kept, runs under Node: `HPACK_REP_`; the rest are sizes and limits; exported members stay |
| `std/net/http-compress.ts` | `HTTP_` | 27 | kept, sizes and results of the compressor; exported members stay |
| `std/net/http-fields.ts` | `HTTP_` | 23 | kept, flag; exported members stay |
| `std/net/http-server.ts` | `HTTP_` | 44 | enum `HttpVersion`; kept: the slot states are printed in a message; the rest are statuses, offsets, tokens and limits |
| `std/net/http1-client-codec.ts` | `HTTP1_` | 36 | enum `Http1ClientState`; kept: sizes and limits; exported members stay |
| `std/net/http1-codec.ts` | `HTTP1_` | 40 | enum `Http1State`, `Http1Field`; kept: `HTTP1_CONNECTION_` are flags; the rest are byte masks and sizes; exported members stay |
| `std/net/http1-server.ts` | `H1_` | 37 | kept: `H1_S_`, `H1_R_` and `H1_CONN_` as enums, +32 bytes of `std-http1` and `pg-carrier` `.text`; the rest are an argument of `shutdown`, sentinels, sizes and exported members |
| `std/net/http2-cleartext.ts` | `H2C_` | 9 | kept, errno values and sizes; exported members stay |
| `std/net/http2-client.ts` | `H2_` | 23 | kept, runs under Node: `H2_CLIENT_STATE_`; sizes and limits; exported members stay |
| `std/net/http2-frame.ts` | `H2_` | 45 | kept, arithmetic, a wire flag and a sentinel; exported members stay |
| `std/net/http2.ts` | `H2_` | 23 | kept, runs under Node: `H2_STATE_`; the rest are sizes, a status and a sentinel; exported members stay |
| `std/net/http3-frame.ts` | `H3_` | 6 | kept, flag; exported members stay |
| `std/net/http3-server.ts` | `H3_` | 13 | kept, `H3_SERVER_FREE` and `_BUSY` fill an `i32[]` through a shared helper; the rest are errno values, sizes and sentinels; exported members stay |
| `std/net/http3.ts` | `H3_` | 58 | enum `H3Clock`; kept: `H3_STATE_` is the type of the public field `state`, which callers compare with 0; `H3_FLAG_` are flags and `H3_PHASE_` is ordered; the rest are sizes; exported members stay |
| `std/net/multipart.ts` | `MULTIPART_` | 16 | kept, runs under Node: the delimiter kinds; the rest are sizes and limits; exported members stay |
| `std/net/oidc.ts` | `OIDC_` | 31 | kept, character codes, sizes, a status and a wire byte; exported members stay |
| `std/net/outbound.ts` | `OUTBOUND_` | 3 | kept, sizes and limits |
| `std/net/postgres-async.ts` | `PG_` | 24 | kept, errno values, masks and sizes; exported members stay |
| `std/net/postgres-carrier.ts` | `PG_` | 28 | enum `CarrierPhase`, `CarrierTls`; kept: errno values and sizes; exported members stay |
| `std/net/postgres.ts` | `PG_` | 106 | enum `PgSlot`; kept: `PG_STATE_` is ordered; the rest are sizes; exported members stay |
| `std/net/prefork.ts` | `PREFORK_` | 6 | kept, wire: signal numbers, and a limit; exported members stay |
| `std/net/qpack.ts` | `QPACK_` | 26 | kept, runs under Node: `QPACK_READING_`; the rest are sizes and limits; exported members stay |
| `std/net/quic-listener.ts` | `QUIC_` | 18 | kept, a wire byte and sizes; exported members stay |
| `std/net/quic-packet.ts` | `QUIC_` | 25 | kept, sizes and limits; exported members stay |
| `std/net/quic-recovery.ts` | `QUIC_` | 26 | kept, packed into a `u8[]`; exported members stay |
| `std/net/quic-stream.ts` | `QUIC_` | 36 | kept, arithmetic, and a limit; exported members stay |
| `std/net/quic.ts` | `QUIC_` | 36 | kept, indexes and a count; `QUIC_CONN_CONTROL_` is held in a narrow column shared with the stream kinds; exported members stay |
| `std/net/router.ts` | `ROUTER_` | 18 | kept, the segment kinds share an `i32` with the negative error `routerSegmentKind` answers, tested `< 0`; the rest are a limit and a sentinel; exported members stay |
| `std/net/serve.ts` | `SERVE_` | 18 | enum `ExchangeState`; kept: errno values, statuses, sizes and sentinels |
| `std/net/sse.ts` | `SSE_` | 12 | kept, runs under Node: `SSE_IN_`; the rest is a limit; exported members stay |
| `std/net/static.ts` | `STATIC_` | 7 | enum `StaticCoding`; kept: sizes and limits; exported members stay |
| `std/net/tls-tcp.ts` | `TLS_` | 14 | kept, errno values, event masks, sizes and sentinels; exported members stay |
| `std/net/tls.ts` | `TLS_` | 38 | enum `StrikeSlot`; kept: a version, a limit and an offset; exported members stay |
| `std/net/tls/client.ts` | `TLS_` | 14 | kept, sizes and limits; exported members stay |
| `std/net/tls/codec.ts` | `TLS_` | 52 | kept, sizes and an offset; exported members stay |
| `std/net/tls/prf12.ts` | `TLS12_` | 14 | kept, sizes and limits; exported members stay |
| `std/net/tls/record-client.ts` | `TLS_` | 4 | kept, sizes and limits; exported members stay |
| `std/net/tls/record-server.ts` | `TLS_` | 19 | kept, sizes and limits; exported members stay |
| `std/net/tls/record.ts` | `TLS_` | 18 | kept, sizes and limits; exported members stay |
| `std/net/tls/record12.ts` | `TLS12_` | 3 | kept, sizes and limits; exported members stay |
| `std/net/tls/schedule.ts` | `TLS_` | 5 | kept, sizes and limits; exported members stay |
| `std/net/tls/ticket.ts` | `TLS_` | 7 | kept, sizes and limits; exported members stay |
| `std/net/tls/verify.ts` | `TLS_` | 5 | kept, sizes and limits; exported members stay |
| `std/net/upstream.ts` | `UPSTREAM_` | 18 | enum `UpstreamState`; kept: `UPSTREAM_READ` and `_WRITE` are flags; the rest are errno values and sizes; exported members stay |
| `std/net/url.ts` | `URL_` | 30 | kept, character codes and a sentinel; exported members stay |
| `std/net/websocket.ts` | `WS_` | 40 | enum `WsState`; kept: a sentinel and sizes; exported members stay |
| `std/net/webtransport.ts` | `WT_` | 27 | enum `WtState`; kept: `WT_SENT` and `WT_RECEIVED` are flags; the rest are limits; exported members stay |
| `std/png.ts` | `HAS_` | 2 | kept, flag: bits of a colour type |
| `std/random.ts` | `MIX_` | 2 | kept, multipliers |
| `std/regex.ts` | `REGEX_` | 23 | kept, `REGEX_WANT_` is ordered: range-tested; the rest are sizes and sentinels; exported members stay |
| `std/regex.ts` | `OP_` | 12 | kept, ordered: tested `>= OP_SPLIT` |
| `std/regex.ts` | `ASSERT_` | 10 | kept, flag: each is a bit position |
| `std/regex.ts` | `NODE_` | 9 | kept, held in an `i32[]` read through the shared `regexItem` |
| `std/regex.ts` | `SET_` | 3 | kept, runs under Node |
| `std/regex.ts` | `DFA_` | 22 | kept, flags, modes used as indexes, and sentinels |
| `std/regex.ts` | `CTX_` | 7 | kept, arithmetic: an index into the mask columns |
| `std/signals.ts` | `COMPUTED_` | 4 | kept, ordered: tested `>= COMPUTED_I32`, and it continues the exported kinds |
| `std/sound/ears.ts` | `LAST_` | 2 | kept, sizes and limits |
| `std/sync/ring.ts` | `RING_` | 20 | kept, offsets; `RING_AWAKE` and `RING_ASLEEP` are words of shared memory read and written atomically; exported members stay |
| `std/synth.ts` | `SYNTH_` | 4 | kept, sizes and limits; exported members stay |
| `std/temporal-tzif.ts` | `TZIF_` | 2 | kept, sizes and limits; exported members stay |
| `std/temporal.ts` | `TEMPORAL_` | 33 | enum `TemporalRound`, `TemporalDisambiguation`, `TemporalMode`; kept: `TEMPORAL_UNIT_` is ordered, with -1 and -2; the rest are limits |
| `std/term-io.ts` | `TERM_` | 5 | kept, sizes and limits |
| `std/term-pixels.ts` | `SIXEL_` | 6 | kept, character codes; exported members stay |
| `std/term-pixels.ts` | `PIXELS_` | 11 | kept, character codes and sizes |
| `std/term.ts` | `TERM_` | 25 | kept, character codes and SGR numbers |
| `std/testing.ts` | `TESTING_` | 2 | kept, sizes and limits |
| `std/text.ts` | `ASCII_` | 8 | kept, character codes |
| `std/text.ts` | `UTF8_` | 2 | kept, byte masks |
| `std/ui/atlas.ts` | `SHELF_` | 6 | kept, offsets |
| `std/ui/layout.ts` | `LINE_` | 2 | kept, offsets |
| `std/ui/layout.ts` | `AT_` | 2 | kept, offsets |
| `std/ui/paint-cpu.ts` | `GLYPH_` | 5 | kept, sizes and limits |
| `std/ui/paint-cpu.ts` | `FONT_` | 2 | kept, sizes and limits |
| `std/ui/paint.ts` | `BYTE_` | 3 | kept, offsets |
| `std/yaml-json.ts` | `YAML_` | 24 | kept, character codes and sizes; exported members stay |
| `std/yaml-lines.ts` | `YAML_` | 5 | kept, character codes and sizes |
| `std/yaml-write.ts` | `YAML_` | 6 | kept, character codes and sizes |
| `std/yaml.ts` | `YAML_` | 98 | kept, `YAML_SAW_` are flags; `YAML_CLIP`, `_STRIP` and `_KEEP` are packed in two bits; the rest are character codes, limits and sentinels; exported members stay |

Every constant of these families is exported, so all of them stay:

- `std/cli-args.ts`: `PARSE_`, `SOURCE_`
- `std/cli-flags.ts`: `FLAG_`
- `std/compress/deflate.ts`: `INFLATE_`
- `std/compress/zlib.ts`: `ZLIB_`
- `std/credential.ts`: `CRED_`
- `std/crypto/chacha20poly1305.ts`: `CHACHA20_`
- `std/crypto/mldsa.ts`: `MLDSA65_`
- `std/crypto/mlkem.ts`: `MLKEM768_`
- `std/crypto/p384.ts`: `P384_`
- `std/crypto/pki-roots.ts`: `PKI_`
- `std/crypto/rsa-sign.ts`: `RSA_`
- `std/crypto/sha1.ts`: `SHA1_`
- `std/crypto/sha256.ts`: `SHA256_`
- `std/crypto/sha512.ts`: `SHA512_`
- `std/font/raster.ts`: `COVERAGE_`
- `std/font/ttf.ts`: `FONT_`
- `std/gfx/audio.ts`: `GFX_`
- `std/gfx/clock.ts`: `GFX_`
- `std/gfx/image.ts`: `GFX_`
- `std/gfx/mesh.ts`: `GFX_`
- `std/gfx/stream.ts`: `GFX_`
- `std/gfx/stream.wasm32.ts`: `GFX_`
- `std/gpu/buffer.ts`: `GPU_`
- `std/gpu/buffer.wasm32.ts`: `GPU_`
- `std/gpu/context.ts`: `GPU_`
- `std/gpu/context.wasm32.ts`: `GPU_`
- `std/gpu/frame.ts`: `GPU_`
- `std/gpu/frame.wasm32.ts`: `GPU_`
- `std/gpu/pipeline.ts`: `GPU_`
- `std/gpu/pipeline.wasm32.ts`: `GPU_`
- `std/gpu/sys.ts`: `NISHGFX_`
- `std/gpu/texture.ts`: `GPU_`
- `std/gpu/texture.wasm32.ts`: `GPU_`
- `std/host/device.ts`: `DEVICE_`
- `std/host/game.ts`: `GAME_`
- `std/json-format.ts`: `JSON_`
- `std/json-schema.ts`: `SCHEMA_`
- `std/net/protobuf.ts`: `PROTO_`
- `std/net/quic-conn-params.ts`: `QUIC_`
- `std/net/quic-frame.ts`: `QUIC_`
- `std/raster.ts`: `RASTER_`
- `std/sound/ears.ts`: `EAR_`
- `std/sound/mixer.ts`: `SOUND_`
- `std/sqlite.ts`: `SQLITE_`, `OPEN_`, `SEEK_`
- `std/sync/shm.ts`: `SHM_`
- `std/term-pixels.ts`: `GRAPHICS_`
- `std/term-rate.ts`: `BACKEND_`, `CORNER_`
- `std/term.ts`: `ATTR_`, `KEY_`, `EVENT_`, `ACTION_`, `MOD_`, `MOUSE_`
- `std/ui/atlas.ts`: `ATLAS_`
- `std/ui/display-list.ts`: `OP_`
- `std/ui/layout.ts`: `PACK_`, `ALIGN_`, `FLOW_`, `WRAP_`

### No-regress

`node scripts/no-regress.mjs`, base `b21815a26` against this branch after its
merge of that base. It measured 119 rows and none rises. It exits 1, on one
row whose base was not repeatable: std-net-multipart-random's two base runs
read 108,160,185 and 108,161,025 (840 apart), and `NONDETERMINISTIC` in the
script does not name the row. Six more runs of each side read 108,160,007 to 108,161,507
at the base and 108,159,181 to 108,161,103 here, so the row's noise is wider
than any difference between the two. S3 met the same row.

std-net-static is not among the 119. Its program adds `files.coding`, an `i32`
at the base and a `StaticCoding` here, so no one source of it builds on both
sides. It was measured on each side with that side's own source, twice at the
base: 14,335,491 instructions, 37,071 bytes of `.text`, 1,769,904 of peak heap
and 2,425,424 allocated, the same in all three runs.

| Row | Instructions | `.text` bytes | Peak heap | Total heap |
| --- | ---: | ---: | ---: | ---: |
| self-compile | 11,554,929,251 → 11,554,669,784 (−259,467) | 8,149,749 → 8,149,749 (0) | 2,325,736,497 → 2,325,019,009 (−717,488) | 2,496,877,853 → 2,496,290,957 (−586,896) |

Every other row held on all four figures, apart from the clock noise of the
rows `NONDETERMINISTIC` names.

`node scripts/same-ir.mjs` against the same base: 3,154 builds of 1,585
programs, with 115,721 functions identical and 47 changes. 42 of those are
seven functions of `std/temporal.ts` (`temporalParseMode`, the two settings
readers and four `round` methods) in three programs and two targets; the rows
that reach that file, std-temporal-arith, std-temporal-format and
std-temporal-parse, held on every figure. The other five are programs
`wasm32` refuses on both sides. The one compared by hand, std-credential, has
the same errors two lines lower.

### Sites kept from every rule

`scripts/old-idioms.mjs` reads this table and takes each row's sites out of
its count, so a rule whose rewrite is done has no line in
`scripts/old-idioms.txt`. It names a function, not a line, so an edit above
the site does not stale it. A row whose last cell holds no digit, a row naming
no site and a function whose sites are not the number its row says each fail
the lint. The digit is a measured figure, or the diagnostic, stage or issue
that settles the site: the lint cannot tell them apart, so review reads that
cell. The S2 and S3 sections above say how each figure was measured. The
`nullish` rows give the growth of one function, built without LTO. With LTO,
all seven sites together added 16 bytes to the self-compile `.text`.

<!-- kept-sites:begin -->

| Rule | File | Function | Sites | Figure that rose, or what refuses the rewrite |
| --- | --- | --- | ---: | --- |
| `nullish` | `src/analysis/attributes.ts` | `constructorOf` | 1 | +5 bytes in `constructorOf` |
| `nullish` | `src/checker/expressions.ts` | `callSiteTemplate` | 1 | +6 bytes in `callSiteTemplate` |
| `nullish` | `src/checker/generics.ts` | `originOf` | 3 | +15 bytes in `originOf` for one site; the other two share `receiverOf`'s +16 in `instantiate` |
| `nullish` | `src/checker/generics.ts` | `receiverOf` | 1 | +16 bytes in `instantiate`, with two of `originOf`'s |
| `nullish` | `src/checker/program.ts` | `CheckedProgram.structArguments` | 1 | +5 bytes in `CheckedProgram.structArguments` |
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
| `index-loop` | `std/net/hpack.ts` | `HpackHuffman.constructor` | 1 | +650,188 instructions and +240 bytes of std-net-qpack |
| `index-loop` | `std/net/quic.ts` | `QuicConnection.acksSkipped` | 1 | +16 bytes of crypto-tls13 `.text` |
| `index-loop` | `std/term.ts` | `KeyDecoder.merged` | 1 | moves the golden `tests/link/std_term/term.ll` (S3) |
| `index-loop` | `std/term.ts` | `KeyState.apply` | 1 | +3 bytes of `docs/site/break/game.wasm` |
| `index-loop` | `std/term.ts` | `termNamesKey` | 1 | moves the 5 lines `docs/security/term.md` cites (S3) |
| `consecutive-loads` | `src/analysis/arena-report.ts` | `dropOf` | 1 | +336 bytes of self-compile peak heap, +336 allocated |
| `consecutive-loads` | `src/analysis/arena-report.ts` | `dispatches` | 1 | +280 bytes of self-compile peak heap, +280 allocated |
| `consecutive-loads` | `src/analysis/panics.ts` | `forwardHolder` | 1 | +328 bytes of self-compile peak heap, +296 allocated |
| `consecutive-loads` | `src/analysis/panics.ts` | `refuseSite` | 1 | +312 bytes of self-compile peak heap, +131,320 allocated |
| `consecutive-loads` | `src/break/break.ts` | `wallRender` | 2 | +65,552 bytes allocated by the self-compile, both sites together |
| `consecutive-loads` | `src/break/menu.ts` | `actOnTap` | 1 | +224 bytes of self-compile peak heap, −65,328 allocated |
| `consecutive-loads` | `src/checker/constants.ts` | `foldBinary` | 1 | +65,552 bytes allocated by the self-compile |
| `consecutive-loads` | `src/checker/constants.ts` | `foldBits` | 1 | +65,552 bytes allocated by the self-compile |
| `consecutive-loads` | `src/checker/constants.ts` | `foldFloat` | 1 | +65,552 bytes allocated by the self-compile |
| `consecutive-loads` | `src/emit-ts/strings.ts` | `stringCallRewrite` | 1 | +327,760 bytes allocated by the self-compile |
| `consecutive-loads` | `src/emit-ts/strings.ts` | `literalComparison` | 1 | +327,760 bytes allocated by the self-compile |
| `consecutive-loads` | `src/features/async/emit.ts` | `emitAsyncCall` | 1 | +320 bytes of self-compile peak heap, +65,840 allocated |
| `consecutive-loads` | `src/features/async/emit.ts` | `emitSpawnedFrame` | 1 | +320 bytes of self-compile peak heap, +65,840 allocated |
| `consecutive-loads` | `src/features/async/emit.ts` | `emitKernelWait` | 1 | +320 bytes of self-compile peak heap, +65,840 allocated |
| `consecutive-loads` | `src/features/async/emit.ts` | `emitAwaitAll` | 1 | +328 bytes of self-compile peak heap, +65,864 allocated |
| `consecutive-loads` | `src/features/async/emit.ts` | `transformAsync` | 1 | +320 bytes of self-compile peak heap, +65,840 allocated |
| `consecutive-loads` | `src/features/collections/emit.ts` | `multiplyAddShift` | 1 | +208 bytes of self-compile peak heap, +112 allocated |
| `consecutive-loads` | `src/features/collections/emit.ts` | `foldedMultiply` | 1 | +208 bytes of self-compile peak heap, +112 allocated |
| `consecutive-loads` | `src/features/fnrefs/places.ts` | `RefPass.scanCall` | 1 | +280 bytes of self-compile peak heap, +280 allocated |
| `consecutive-loads` | `src/features/fnrefs/places.ts` | `checkSyntheticBody` | 1 | +336 bytes of self-compile peak heap, +336 allocated |
| `consecutive-loads` | `src/features/fnrefs/places.ts` | `shareSetInstances` | 1 | +336 bytes of self-compile peak heap, +336 allocated |
| `consecutive-loads` | `src/features/simd/hints.ts` | `checkSearch` | 1 | +262,208 bytes allocated by the self-compile once the 28 rewritten sites are in |
| `consecutive-loads` | `src/syntax/parser.ts` | `Parser.parseFunctionBlock` | 1 | +424 bytes of self-compile peak heap, +88 allocated |
| `consecutive-loads` | `src/tools/schema/emit.ts` | `SchemaGen.annotated` | 1 | +448 bytes of self-compile peak heap, +352 allocated |
| `consecutive-loads` | `std/json-value.ts` | `JsonDocument.newNode` | 1 | +589,168 bytes allocated by the self-compile, which reads this module |
| `consecutive-loads` | `std/json-value.ts` | `JsonDocument.storeSource` | 1 | +392,848 bytes allocated by the self-compile, all four sites of this module below `newNode` together |
| `consecutive-loads` | `std/json-value.ts` | `JsonDocument.storeSourceRanged` | 1 | +392,848 bytes allocated by the self-compile, all four sites of this module below `newNode` together |
| `consecutive-loads` | `std/json-value.ts` | `JsonDocument.keys` | 1 | +392,848 bytes allocated by the self-compile, all four sites of this module below `newNode` together |
| `consecutive-loads` | `std/json-value.ts` | `JsonDocument.moveKeyRanges` | 1 | +392,848 bytes allocated by the self-compile, all four sites of this module below `newNode` together |
| `consecutive-loads` | `std/regex.ts` | `Regex.dfaInit` | 1 | +196,656 bytes allocated by the self-compile, with `newNode` and `acked` kept |
| `consecutive-loads` | `std/term-io.ts` | `Terminal.acked` | 1 | +327,760 bytes allocated by the self-compile, with `newNode` kept |
| `consecutive-loads` | `std/term-io.ts` | `Terminal.lateReply` | 1 | +262,208 bytes allocated by the self-compile at one of four checkout path lengths, +65,552 at another, and 0 at the other two, with `newNode`, `dfaInit` and `acked` kept |

<!-- kept-sites:end -->

## S5 — destructuring in place of consecutive field and index loads

### Features released since S4

S4's table stops at 0.76.0. These are the entries of `CHANGELOG.md` for 0.77.0
and 0.78.0 that a program can spell. The seed was 0.78.0 when it was written,
so `src/` may use every row; 0.79.0 came out during review and is not in it.
Counts of old sites are lines that are not comments, on 2027-01-01.

| Construct, builtin or module | Release | PR / plan | Use in `src/` / `std/` | Old spelling, and the stage or why it replaces nothing |
| --- | --- | --- | --- | --- |
| `includes` on arrays and strings | 0.78.0 | #4314, WP105 | — / 3 sites, in `ui/tokens` and `sound/compose` | S7: `xs.indexOf(x) >= 0` and `< 0`, and the same over a string. 361 lines of `src/` and 61 of `std/` test an `indexOf` that way. S7 adds the S1-style pair first |
| `find` on arrays | 0.77.0 | #4225 | — / — | S7: a loop that returns the first element a test accepts, or `null`. `loop-push` counts the loops that return `true` or the index, not these, so S7 adds the pair and the shape |
| `reduce` with a start value | 0.77.0 | #4225 | — / — | S7: a loop that folds an array into one local. S7 adds the pair first |
| `enumOrdinal` and `enumCount` | 0.77.0 | #4224 | — / `fsm`, `sound/compose`, `sound/instruments` | none now: a count kept by hand beside a family, such as `CAPABILITY_COUNT` or `CTX_KINDS`. Each belongs to a family that is still `const` integers, so there is no enum to count, and a module constant cannot be initialized from either builtin |
| `raceAll` | 0.78.0 | #4421 | — / — | none: a new capability, not another spelling of one |
| bounded waits answer a `WaitOutcome` | 0.78.0 | #4257 | — | none: the change was breaking, so its own pull request rewrote every caller |
| an `awaitAll` of `Result`s cancels its other calls on the first `Err` | 0.78.0 | #4419 | — | none: a change of meaning, not a spelling |
| `toUpperCase` and `toLowerCase` on strings | 0.78.0 | #4381 | — / — | none: they map all of Unicode. The case folds in `std/` are ASCII only, because their formats say so |
| a `switch` case that runs into the next is refused, an assignment is a statement, and labels need a compat feature | 0.77.0, 0.78.0 | #4249, #4313, #4331, WP110 | — | none: refusals, and their own pull requests rewrote every site |
| a bare `number` warns, and so does importing a memory function from `nish:unsafe` | 0.78.0, 0.77.0 | #4380, #4259 | — | none: warnings that the shipped code already answers |
| a handle that outlives the handle it was opened from is refused | 0.77.0 | #4182 | — | none: a refusal |
| structs by value, unions, bitfields and packed structs in `c-import`, C callback parameters and array globals, and strings and `Result` through a wasm export | 0.77.0–0.78.0 | #4404, #4475, #4227, #4388, #4410, WP99 | — | none: interop capabilities |
| new `std/` modules, among them `fsm`, `json-schema`, `png`, `gfx/picture`, `host/device` (0.77.0), `host/save` and `page/gfx-help` (0.78.0) | 0.77.0–0.78.0 | — | — | none: APIs, not spellings. `std/fsm` is a table in place of a hand-written transition `switch`, which is a design change. #4286 already moved the Postgres connection to it |

No row needs a stage the plan does not have.

### Rewritten

349 runs in 90 files are destructuring declarations: 301 in 65 files of
`std/`, 28 in 15 of `src/`, 14 in 6 of `examples/` and 6 in 4 of `bench/`. Each
was `const a = o.a` lines over one receiver, or `const a = xs[0]` lines over one array, and is
now one `const { a, b: c } = o` or `const [a, b] = xs`. S1 found the two
spellings identical, and the IR of every function here bears that out
([No-regress](#no-regress-3)).

- **The rule read a decimal as an index load.** `const a = 0.07` beside
  `const b = 0.13` counted as a run over the array `0`. The rule now asks for
  a base that starts as a name does, and its self-test plants the near miss.
  That alone took out the only site of five files. Three are this stage's
  (`examples/gfx/demos/fluid-step.ts`, `nave-motion.ts` and
  `raytrace-kernel.ts`) and two are on the plan's "Left out of S5" list:
  `bench/gfx-idle/main.ts` and `bench/gfx-sprites/main.ts` had no run to leave.
- **The rows still in `scripts/old-idioms.txt`** are the 58 other files of that
  list, at the counts they had. S7 rewrites them.
- **A run the rule does not see.** It reads no load whose annotation holds a
  comma, such as `const mask: integer<0, 1073741823> = this.mask`. Three runs
  hide that way, all in files this stage does not own:
  `std/sync/ring.ts:546` and `:577`, and `std/net/postgres.ts:3039`.

### Kept because the pattern costs the compiler memory

25 sites in 24 functions of `src/` and 8 in 8 functions of `std/` stay as they
were, in the `consecutive-loads` rows of [the kept-sites table](#sites-kept-from-every-rule).
Those in `std/` are in modules the compiler reads while it compiles itself. The generated code
is the same either way; what rises is the heap the compiler needs to compile
itself. The parser builds a `BindingPattern` node, and for an object pattern a
`Property` node and its child for each name, and `lowerPattern` then writes one ordinary
declarator a name beside them. So a pattern keeps nodes that separate `const`s
do not. Those nodes come from an arena that grows in chunks of 64 KiB or
more, so one pattern may cost a few hundred bytes of peak, a whole chunk, or nothing.

A first pass rewrote all 53 sites of `src/`, and `no-regress` refused it:
self-compile peak heap rose by 3,656 bytes and the total allocated by 58,752.
Each site was then measured alone over the base, and the sites that raised
neither figure were added one at a time. The figures in the table come from a
counter around `malloc`, `realloc` and `free`, not from dhat, so they can
differ from dhat's by a few bytes a block. `checkSearch` raised nothing alone
and is measured with the 28 rewritten sites in.

The `std/` sites came later, as merges of `main` moved the total. At one merge
it stood 906,496 bytes above the base, and keeping `newNode`, `dfaInit`, `acked`
and `lateReply` brought it back. At the next it stood 251,776 above, and
keeping the other four sites of `std/json-value.ts` took it to 141,072 below.

The total moves in steps of 65,552 bytes, one arena chunk, and where the steps
fall depends on the length of the checkout's path. So the second choice was also
measured at 13 path lengths, from 1 to 32 characters, on base `23ba861c7`. The
total fell at 12 of them, `no-regress`'s own among them, and rose by 55,584 bytes at 11 characters. Peak heap fell
by 1,768 bytes at 12 of them and rose by 63,784 at 1 character. With the four
sites rewritten, the total rose at 12 of the 13. Keeping
the site in `summedInto` (`src/features/simd/hints.ts`) as well failed at the
same two lengths, so it stays rewritten.

S3's citations of its own kept sites by line moved with this rewrite:
`std/cli-args.ts:1743` and `std/term.ts:1754`, `:1870`, `:2585` and
`:2940`–`:2995` above name lines as they were at S3. The function names beside them still hold.

A parser that kept the slot's own `Ident` in `lowerPattern`
(`src/syntax/parser.ts`) in place of a new one might remove part of that cost.
That changes the compiler's tree and is not measured here.

### No-regress

`node scripts/no-regress.mjs --base b41d5cc235f0`, against this branch at
`0661977f6`, which has merged that base. It measured 140 rows and exits 1 on
three of them. None is a rise of this branch:

- std-net-multipart-random does not repeat. Its base read 108,159,633 to
  108,161,915 instructions over 14 runs, and this branch 108,158,627 to
  108,160,985 over 7. It draws a random boundary each round. S3 and S4 met the
  same row.
- std-net-static: the two base runs read 9,300,307 and 9,300,328, and this
  branch 9,300,328. In three more runs all nine readings were 9,300,328.
- std-json-schema-file: the two base runs read 65,241,575 and 65,241,656, and
  this branch 65,241,656. In three more runs all nine readings were 65,241,656.

Their other three figures are equal in every run. json-fields, which failed
this way on an older base, repeats here: 14 base runs and 7 of this branch all
read 121,137,372.

| Row | Instructions | `.text` bytes | Peak heap | Total heap |
| --- | ---: | ---: | ---: | ---: |
| self-compile | 12,758,395,995 → 12,757,603,926 (−792,069) | 8,730,197 → 8,730,197 (0) | 2,516,216,961 → 2,516,215,193 (−1,768) | 2,707,812,413 → 2,707,736,893 (−75,520) |

Every other row held on all four figures, apart from the clock noise of the
rows `NONDETERMINISTIC` names.

`node scripts/same-ir.mjs` against the same base: 3,316 builds of 1,671
programs, with 136,421 functions identical and none changed. The 10 entries it
lists as changed are `wasm32` builds of programs that target refuses on both
sides, so they have no IR to compare.
