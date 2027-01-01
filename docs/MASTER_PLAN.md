# Nish Master Plan

What Nish is, what exists, what remains, and how the work is cut into
packages. §5 lists the packages, each with the note that records it; each
package's open stages, and the order of the open work, are GitHub issues
under the [Roadmap issue](https://github.com/amritk/nish/issues/1849).
`docs/LANGUAGE.md` is normative for the language; where this plan or a
`wp*.md` note disagrees with it, LANGUAGE.md wins.

Repo: `amritk/nish`, default branch `main`.

---

## 1. Vision

Nish is an ahead-of-time compiler for a strictly static subset of
TypeScript. It parses source with its own lexer and parser, written, like the
rest of the compiler, in the language it compiles; it hard fails on anything
dynamic, and emits LLVM IR that clang/LLVM turn into native
binaries for x86_64, ARM64, and WebAssembly.

Targets, in priority order:

1. **Correctness by construction.** No `any`, no dynamic properties, no GC.
   If it compiles, memory layout is fixed and known.
2. **Rust-class output.** Sub-megabyte (in practice sub-100 KB) binaries,
   `-O3` loop/math speed, zero-cost abstractions, LTO and dead-stripping.
3. **Zero-GC memory.** Arena/bump allocation by default, explicit reset,
   optional reference counting only for objects that must outlive an arena
   ([wp46](wp46-long-running-memory.md) weighs it against regions).
4. **Node/npm interop in one direction only.** Nish exports `.wasm` /
   native addons that Node imports. Nish never embeds a JS engine.

Non-goals: running arbitrary TypeScript, JS semantics for `number` overflow,
prototypes, `eval`, reflection, exceptions as control flow.

## 2. Architecture: the three-layer stack

```
┌──────────────────────────────────────────────────────────────────┐
│ 1. Developer UX                                                  │
│    Biome: format-on-save, style lint. Advisory only. Never a     │
│    correctness gate.                                             │
└───────────────────────────────┬──────────────────────────────────┘
                                ▼
┌──────────────────────────────────────────────────────────────────┐
│ 2. Compiler frontend (this repo, src/, written in Nish)          │
│    Phase A  lexer.ts, parser.ts   one Node tree, dense ids       │
│    Phase 0  validator.ts   forbidden-syntax sweep, hard fail     │
│    Phase B  checker.ts + families   types, scopes, side tables   │
└───────────────────────────────┬──────────────────────────────────┘
                                ▼
┌──────────────────────────────────────────────────────────────────┐
│ 3. Compiler backend                                              │
│    Phase C  attributes.ts   purity / escape / loop facts         │
│             emit*.ts        AST -> LLVM IR text                  │
│             runtime.ts      runtime ABI, inline allocator        │
│    runtime/runtime.c            arena + strings (C, 3.6 KB)      │
│    runtime/runtime-os.c         files, spawn, env (C, 1.5 KB)    │
│    runtime/runtime-host.c       clock, rng, signals (C, 0.8 KB)  │
│    runtime/runtime-net.c        sockets (C, 2.3 KB)              │
│    runtime/runtime-parallel.c   range partitioner (C, 0.3 KB)    │
│    runtime/runtime-cross.c      copy-at-join (C, 1.1 KB)         │
│    runtime/runtime-simd.c       vector byte search (C, 0.7 KB)   │
│    runtime/runtime-aes.c        AES-NI/PMULL AES-GCM (C, 2.5 KB) │
│    runtime/runtime-sha256.c     SHA-NI/ARMv8 SHA-256 (C, 0.5 KB) │
│    runtime/runtime-chacha20.c   AVX2/NEON ChaCha20 (C, 3.7 KB)   │
│    runtime/runtime-term.c       stdin, raw mode (C, 0.7 KB)      │
│    runtime/runtime-bytes.c      JSON byte-class runs (C, 1.3 KB) │
│    runtime/runtime-checksum.c   CRC-32/Adler-32 (C, 1.2 KB)      │
│    scripts/build.sh             clang -O3/-Oz, LTO, gc-sections  │
└──────────────────────────────────────────────────────────────────┘
```

Design rules that every WP must respect:

- **Checker records, emitter reads.** The checker writes types and bindings
  into side tables (`src/checker/program.ts`). The emitter contains no user-facing
  error handling; any node it sees is valid, and an unexpected one is exit 70.
- **Attributes are guarantees.** An LLVM attribute is emitted only when the
  checker has proved it. A wrong attribute is undefined behaviour.
- **ABI is a contract.** Struct layouts in `src/codegen/runtime.ts` and
  `runtime/runtime.c` / `runtime/nish.h` must match byte for byte, and
  `tests/run.js` fails when they disagree.
- **Every construct ships with a golden test** (`.ts` in, `.ll` out) and a
  native round trip (link with clang, run, compare stdout).
- **Runtime stays tiny.** Each translation unit has its own ceiling on every
  `.text*` section summed at `clang -Oz`, measured by `tests/run.js` on every
  run (`node tests/run.js budget`) rather than by a reviewer. The core,
  `runtime.c`, is a closed set whose ceiling should only come down; the
  OS-facing units grow with the surface, and an addition that does not fit
  becomes a unit of its own rather than borrowing room. Measured with clang 18
  on linux-x64 on 2026-10-05, or on the date a row gives:

  | Unit | Today | Ceiling |
  | --- | ---: | ---: |
  | `runtime.c` | 3,698 (3,899 with `-DNISH_THREADS=1`) (2026-10-23) | 3,698 (3,899) |
  | `runtime-os.c` | 1,530 | 1,536 |
  | `runtime-parallel.c` | 610 (3,097 threaded) (2026-10-20) | 768 (3,328) |
  | `runtime-cross.c` | 1,427 (1,508 threaded) (2026-10-17) | 1,536 (1,536) |
  | `runtime-host.c` | 764 | 768 |
  | `runtime-net.c` | 2,303 | 2,304 |
  | `runtime-simd.c` | 2,337 (2026-10-23) | 2,560 |
  | `runtime-aes.c` | 2,709 (2026-11-13) | 2,816 |
  | `runtime-sha256.c` | 495 (2026-10-30) | 512 |
  | `runtime-chacha20.c` | 3,771 (2026-11-03) | 3,840 |
  | `runtime-term.c` | 1,825 (2026-10-24) | 2,048 |
  | `runtime-bytes.c` | 1,525 (2026-10-24) | 1,536 |
  | `runtime-checksum.c` | 1,153 (2026-11-11) | 1,280 |

  `-ffunction-sections -Wl,--gc-sections` means a binary pays only for the
  functions it calls. [wp7-runtime.md](wp7-runtime.md#runtime-additions-and-budget)
  records each measurement, why the single ceiling became one per unit, and
  every time a ceiling moved.

## 3. Consolidated language specification (Nish)

A summary. [LANGUAGE.md](LANGUAGE.md) is the normative statement of every
rule here.

### 3.1 Types

| Nish | LLVM | Notes |
| --- | --- | --- |
| `number` | `i32` (default) or `double` (`--number-mode f64`) | Signed overflow is a checked panic (#426). |
| `i32`, `f64`, `i64` | `i32`, `double`, `i64` | Explicit, always available. |
| `u8`, `u16`, `u32`, `u64` | `i8` … `i64` | Unsigned; overflow wraps (WP15 item 4). |
| `integer<Lo, Hi>` | `i32` | A ranged integer; entry into the range is checked (WP31). |
| `boolean` | `i1` | `zeroext` at ABI boundaries. |
| `string` | `i8*` to `{ i64 len, i8 data[len], i8 0 }` | Immutable, UTF-8, 8-aligned, arena or constant. |
| `void` | `void` | |
| `class` / `interface` | `%struct.Name = type { ... }` | Fixed fields, declared order, natural alignment. WP2. |
| `T[]` | `%array.T = type { i64 len, T* data }` | Fixed element type, bounds-checked; an `interface` element is stored inline (WP15 item 7). WP4. |
| `T \| null` | nullable pointer | WP6, pointer types only. |
| `Result<T, E>` | a struct, or one `i64` when both arms are small scalars | WP16, WP17. |
| `Map<K, V>`, `Set<T>` | generic classes written in Nish (`std/collections.ts`) | Insertion-ordered, as JavaScript's. WP32. |
| generic functions, classes, interfaces, methods | one instantiation per type argument list | WP18. |

### 3.2 Forbidden (Phase 0 validator, hard compile error)

Everything dynamic is refused before the checker runs, each with a message
and a `reject_*` case: `any`, `unknown`, `symbol`, `bigint`, `undefined` as a
type or value, union types other than `T | null` and discriminated unions of
tagged classes and interfaces, `eval`, `Function`, `Proxy`,
`Reflect`, `Symbol`, `globalThis`, `arguments`, `with`, `delete`, `typeof`,
`instanceof`, `in`, `for...in`, `==`/`!=`, comma expressions, `void expr`,
`var`, `try`/`catch`/`finally` and `throw` (a failure is a `Result<T, E>`,
WP16), a label on anything but a loop, a block or a `switch`, generators and `yield`, `async` on a method, a field or a constructor (a top-level `async` function or arrow compiles, WP49),
decorators, enum members that are not numeric literals, namespaces and
`declare global`, computed property names, prototype access,
`Object.assign` and its relatives, string-keyed element access, `?.` outside a
chain that ends in `??`, `?.[i]` and `f?.()`, `??` except on a `T | null`, a
`?.` chain or a `Map.get` result, regex literals, dynamic `import()`,
`import.meta`, and type parameters on a type alias or a constructor.
[LANGUAGE.md](LANGUAGE.md#forbidden-constructs-phase-0-validator) has the
table with each message and the idiom to write instead.

### 3.3 Semantics decisions already made

- Signed integer overflow is a checked panic: an operation the bounds walk
  cannot prove fits is `llvm.s*.with.overflow` and a branch to
  `nish_panic_overflow`, and one it can is `nsw` (#426). `wrappingAdd`,
  `wrappingSub` and `wrappingMul` from `nish:unsafe` wrap at one site, and no
  flag makes a whole program wrap: `--nsw` and `--wrapping` are refused. Unsigned overflow wraps. Was "overflow wraps" until WP15 §3 made it
  `nsw` undefined behaviour, and that until #426 made it checked.
- Strings are immutable and shared by pointer; equality is by content.
- Functions are `nounwind`; there is no `throw` (WP16), and `panic(message)`
  prints and exits 1. `--deny-panics` and the manifest's `noPanic` refuse every
  panic site the checker cannot prove away (#443).
- Parameters are immutable (`const` semantics) and used as SSA values.
- Locals use `alloca`/`load`/`store` with natural alignment; `opt -mem2reg`
  promotes them, so this is free.
- Only `export`ed functions carry the C ABI; every other top-level function is
  `internal`, so LLVM may inline, specialise or drop it. `--no-strict-exports`
  makes them all external again (WP15 §3).
- An out-of-range index panics. `uncheckedGet` and `uncheckedSet` from
  `nish:unsafe` opt one site out; `--unchecked-indexing`, which dropped every
  check, was removed before 1.0.

### 3.4 Open decisions

| Question | Options | Recommendation |
| --- | --- | --- |
| Default `number` mode | `i32` (fast, current) vs `f64` (JS semantics) | Keep `i32` default; document loudly; `f64` via flag. [wp28](wp28-compatibility-mode.md) §5.3 proposes the answer that a second dialect forces: `i32` in strict, `f64` in compat, because a ported codebase that truncates at 2\*\*31 diverges quietly. Measured since (wp28 §7.8): the flag costs 1.10x to 1.19x on two integer-heavy programs and nothing measurable on ten others, and refuses 20 of the 34 benchmark programs as written, so whether compat implies it is open (wp28 §10). |
| Overflow | wrap / trap / `nsw` UB | **Decided (#426): trap — a checked panic by default, `nsw` only where proven, `wrapping*` from `nish:unsafe` to opt out at one site.** WP15 §3 had chosen `nsw` UB. |
| Class inheritance | none / single with prefix layout / interfaces only | **Decided (WP25): none.** `extends` was built and then removed; the field-prefix layout it bought survives as a prefix-checked `implements`. |
| Object lifetime | arena only / arena + RC / escape-analysed stack | **Decided:** arena + escape-analysed `alloca` (WP6), with `using a = arena()` as the explicit bracket (#420). Reference counting is not built. |
| String encoding | UTF-8 bytes (current) vs UTF-16 (JS) | UTF-8; `.length` is byte length, documented. [wp33](wp33-round-trip.md) §7 Q1 keeps it: UTF-16 offsets would cost the native build, so this stays a translated difference between the two readings, flagged on the way in. |
| SIMD surface | runtime kernels behind `std` functions / a `nish:simd` module of 128-bit vector types / target intrinsics / auto-vectorisation with an opt-in CPU level | **Decided ([wp38](wp38-simd.md) §8): kernels first, chosen at run time; the default target stays the baseline CPU; `nish:simd` only once it clears a measured bar; no target intrinsics.** `nish:simd` cleared it and is built (S3, #1171). The first kernel and `indexOfAny` are built; the opt-in CPU level met its bar on a re-measurement and is decided with `x86-64-v3` only, planned and unbuilt (§7, Q7). |

## 4. What exists today

There is **one compiler**, and it is written in the language it compiles:
`src/`, 119 modules (`ls src/*.ts | wc -l`) and 126,175 lines of Nish
(`cat src/*.ts | wc -l`, 2026-11-08), built by the last released `nish`, the seed (M6).
`.claude/orientation.md` is the ninety-second map, and
[ARCHITECTURE.md](ARCHITECTURE.md)'s pipeline table maps each stage to its
modules; the table below is the inventory.

| Area | State | Where |
| --- | --- | --- |
| CLI and driver: `-o`, `--link`, `nish run`, `--profile`, `--number-mode`, `--target`, `-g`, `--json`, `--fix`, the dumps, the interop sidecars, `--emit-panics`, `--deny-panics`, `--emit-capabilities`, `--allow`/`--deny`, `--version`, exit codes 0/1/2/3/70 | done | `src/compile.ts`, `compilation.ts`, `fix.ts`, `ice.ts`, `branding.ts` |
| Parse and Phase 0 validate | done (WP0) | `src/syntax/lexer.ts`, `parser.ts`, `validator.ts` |
| Checker: pass 1 signatures, pass 1b imports, pass 2 bodies; generics, `Result`, ranged integers, bounds facts, panic sites, capabilities | done | `src/checker/checker.ts` and its families |
| Emitter, attributes and escape analysis | done (WP1–WP9, WP15) | `src/codegen/`, `src/analysis/attributes.ts`, `escape.ts`, `bounds.ts` |
| Debug info | done (WP10, WP17) | `src/codegen/debug.ts` |
| Interop: C header, `.d.ts` and loader, N-API (sync and async), wasm, C calls through `declare function` | done (WP8, WP17, WP24, WP27, WP30) | `src/interop/*.ts` |
| Packages: `package.json` `exports`, bare specifiers, real-path identity, the manifest's `nish` field | S1–S2 and half of S3 (WP21) | `src/driver/manifest.ts`, `paths.ts` |
| Runtime: eighteen C translation units (`runtime/*.c`, the freestanding wasm one among them), the WASI twin, the Node, browser and page shims and prelude | done | `runtime/` |
| Threads: `parallelMapInto`, `parallelReduce`, `parallelMap`, `parallelFrom`, `using s = scope()`, `Mutex<T>`, `AtomicI32`/`AtomicI64`, `Channel<T>` | done (WP20, WP29) | `std/threads.ts`, `runtime/runtime-parallel.c` |
| Standard library: testing, text, json, pair, collections, secret, threads, `nish/crypto/*`, `nish/net/*` | growing (WP26, WP34) | `std/`, [std/README.md](../std/README.md) |
| Build profiles `debug`, `speed`, `size`, `wasm`, `wasi`, `napi`, PGO | done (WP9) | `scripts/build.sh` |
| Tests: 3,384 golden cases (2,362 of them `reject_*`), 991 `tests/link/` programs, `llvm-as`, native round trips, layout, runtime budgets, interop, packaging, `tests/fix/` | done | `tests/run.js`, `tests/cases/`, `link/`, `fix/` |
| Differential testing against Node, and against the last release or, on a pull request, its base commit | done (WP13, WP19) | `tests/differential/`, `tests/nish-cmp.js` |
| The bootstrap and the goldens that succeeded the stage0 oracles | done (WP14, WP19) | `scripts/bootstrap.sh`, `tests/self/` |
| Benchmarks in Nish, C, Go and Rust | done (WP9) | `bench/`, [BENCHMARKS.md](BENCHMARKS.md) |

Measured 2026-10-05: `examples/hello.ts` links to 4,712 bytes at the `size`
profile on linux-x64.

## 5. Work packages

Sizes, where a package was given one: S = under a day of agent work, M = one
to two days, L = several days. Each package has a note, `docs/wpN-*.md`; a
landed package's note is a summary of what shipped and why, and an open one's
is its plan. [README.md](README.md) indexes them, and an open package's
work is its parent issue under the [Roadmap issue](https://github.com/amritk/nish/issues/1849).

| WP | Package | Note |
| --- | --- | --- |
| P | Pipeline prep: dispatch tables, the golden harness, `npm run check` | — |
| 0 | Phase 0 validator, Biome | [wp0](wp0-validator.md) |
| 1 | Control flow | [wp1](wp1-control-flow.md) |
| 2 | Classes, interfaces, structs | [wp2](wp2-classes.md) |
| 3 | Strings | [wp3](wp3-strings.md) |
| 4 | Arrays | [wp4](wp4-arrays.md) |
| 5 | Modules, entry point, linkage | [wp5](wp5-modules.md) |
| 6 | Memory: escape-analysed stack, arena scopes, `T \| null` | [wp6](wp6-memory.md) |
| 7 | Runtime and intrinsics | [wp7](wp7-runtime.md) |
| 8 | Interop: wasm, N-API, headers | [wp8](wp8-interop.md) |
| 9 | Optimisation and benchmarks | [wp9](wp9-optimisation.md) |
| 10 | CI, diagnostics, the code registry | [wp10](wp10-ci.md) |
| 11 | Documentation | — |
| 12 | Release engineering | [wp12](wp12-release.md) |
| 13 | Differential testing against Node | [wp13](wp13-differential.md) |
| 14 | Self-hosting | [wp14](wp14-selfhost.md) |
| 15 | Performance first | [wp15](wp15-performance.md) |
| 16 | `Result<T, E>` and the end of `throw` | [wp16](wp16-results.md) |
| 17 | `Result` across the ABI | [wp17](wp17-result-abi.md) |
| 18 | Generics by monomorphisation | [wp18](wp18-generics.md) |
| 19 | Stage0 retirement | [wp19](wp19-stage0-retirement.md) |
| 20 | Threads: the runtime half | [wp20](wp20-threads.md) |
| 21 | Packages | [wp21](wp21-packages.md) |
| 22 | Arrow functions as the declaration form | [wp22](wp22-arrow-functions.md) |
| 23 | The language surface a corpus review asked for | [wp23](wp23-language-surface.md) |
| 24 | `async`/`await` | [wp24](wp24-async.md) |
| 25 | Remove inheritance, widen `implements` | [wp25](wp25-inheritance.md) |
| 26 | The standard library | [wp26](wp26-stdlib.md) |
| 27 | Calling C | [wp27](wp27-ffi.md) |
| 28 | Compatibility mode | [wp28](wp28-compatibility-mode.md) |
| 29 | The thread surface | [wp29](wp29-thread-surface.md) |
| 30 | Bytes across the interop boundary | [wp30](wp30-bytes-interop.md) |
| 31 | Ranged integers | [wp31](wp31-ranged-integers.md) |
| 32 | `Map` and `Set` | [wp32](wp32-map.md) |
| 33 | The round trip to TypeScript | [wp33](wp33-round-trip.md) |
| 34 | The network stack | [wp34](wp34-network-stack.md) |
| 35 | The capability report | [wp35](wp35-capabilities.md) |
| 36 | The capability policy | [wp36](wp36-capability-policy.md) |
| 37 | The OS sandbox | [wp37](wp37-os-sandbox.md) |
| 38 | SIMD | [wp38](wp38-simd.md) |
| 39 | The HTTP server: a TechEmpower entry, then a general-purpose server | [wp39](wp39-http-server.md) |
| 40 | Dependency capabilities: per-dependency grants in the root manifest | [wp40](wp40-dependency-capabilities.md) |
| 41 | A wide multiply, measured and declined; no note kept | — |
| 42 | A multi-core server from pre-forked processes | [wp42](wp42-multicore-server.md) |
| 43 | The HTTP application layer: router, handler interface, static files, compression | [wp43](wp43-http-app-layer.md) |
| 44 | Streaming file reads: a descriptor, a positional read, a size and a close | [wp44](wp44-streaming-files.md) |
| 45 | Name resolution for `nish:net`: a DNS stub resolver | [wp45](wp45-name-resolution.md) |
| 46 | Memory for programs that do not exit: regions | [wp46](wp46-long-running-memory.md) |
| 47 | Shared work across cores: regions, atomics and rings | [wp47](wp47-shared-memory.md) |
| 48 | 32-bit references for linked classes: the compiler picks compact classes (`implements Compact`, `implements Wide`, `--compact off`); the whole-program design was measured and declined | [wp48](wp48-ref32-classes.md) |
| 49 | `async`/`await` on the server, and the TechEmpower top | [wp49](wp49-async-server.md) |
| 50 | A WebAssembly module a TypeScript page drives: imports, handles, shared memory, strings, determinism, size | [wp50](wp50-wasm-host.md) |
| 51 | References to capture-free top-level functions: a tag and a `switch` over a closed set, measured | [wp51](wp51-function-references.md) |
| 52 | Fast rebuilds for `nish run` | [wp52](wp52-run-rebuilds.md) |
| 53 | Buffers and handles across `declare function` | [wp53](wp53-ffi-buffers-handles.md) |
| 54 | `async` on wasm, with the page as the executor: proposed, for a service that runs on Workers | [wp54](wp54-async-wasm.md) |
| 55 | An object graph a WebAssembly module keeps between calls | [wp55](wp55-persistent-root.md) |
| 56 | Generators whose memory stays flat: a string builder, and a scope per file | [wp56](wp56-flat-memory-generators.md) |
| 57 | Module-scoped names: a private function's symbol qualified by its module when it would clash (S1, built); a struct's symbol separate from its source name, then private classes and interfaces qualified the same way (S3a–S3e) | [wp57](wp57-module-scoped-names.md) |
| 59 | The wasm arena in a second, unexported memory: the page holds only module storage and an exchange area | [wp59](wp59-wasm-arena-memory.md) |
| 60 | Dynamic dispatch over interfaces: `Dyn<I>`, a tag and a pointer, a call lowered to a `switch` of direct calls | [wp60](wp60-dyn-dispatch.md) |
| 61 | Typed JSON, constraints and coercion in one pass: `constraints` checked and opt-in `coerce` applied inside `jsonDecode`'s one walk; the schema-to-class generator is WP62 | [wp61](wp61-json-typed-checks.md) |
| 62 | Nish classes from a JSON Schema: `nish schema` writes typed JSON classes keeping every keyword as a type, a WP61 constraint or JSDoc, or refusing it; `--emit-schema` writes the schema back from such a module | [wp62](wp62-json-schema-classes.md) |
| 65 | The surface a lexer port asked for: byte search through `memchr` and `memcmp`, allocation without the zero fill and a standard `grow`, non-literal field initializers, and whether a number gets `toString` | [wp65](wp65-lexer-surface.md) |
| 66 | C libraries from their headers: `nish c-import` writes a header's functions, structs and constants as Nish declarations through clang, with the language stages that would bind the rest | [wp66](wp66-c-headers.md) |
| 67 | Error as the base and every error keeps its cause: TypeScript's `Error` reached by `implements`, a built-in `Failure<C>` for applications, `r.context` and `wrap` that keep the original, `expect` printing the chain, and a guard that refuses a conversion dropping it | [wp67](wp67-error-causes.md) |
| 68 | Shared libraries layered like atomic design: the helpers std/ and src/ each write for themselves (character classes, digits, quoting, byte codecs, builders, hashing) measured, then extracted one cluster per stage into atoms, molecules and organisms, each the fastest existing copy or faster | [wp68](wp68-shared-libraries.md) |
| 69 | JSON Schema validation at run time: `nish/json-schema` validates a `JsonDocument` against a schema read at run time, every dialect from draft-04 to 2020-12 as ajv reads them, with external references loaded by file and HTTP loaders outside the validator | [wp69](wp69-json-schema-runtime.md) |
| 70 | The surface a Spectral-compatible linter asks for: JSON with source ranges and jsonc-parser's recovery, YAML loaded as Spectral loads it, UTF-16 columns, Unicode collation, and globs; regex stays linear | [wp70](wp70-linter-surface.md) |
| 71 | An HttpArena entry, and what it asks of `std/net`: the entry, and each scored profile against the package it waits on | [wp71](wp71-httparena.md) |
| 72 | gRPC over the HTTP/2 server: `nish/net/protobuf`, trailers on the façade, unary calls in `nish/net/grpc` | [wp72](wp72-grpc.md) |
| 73 | Brotli, measured first, then an encoder and `br` responses | [wp73](wp73-brotli.md) |
| 75 | TLS client reach: client certificates, macOS Keychain roots, and an opt-in TLS 1.2 client profile | [wp75](wp75-tls-client-reach.md) |
| 79 | Windows as a target: `x86_64-w64-windows-gnu` through mingw-w64, cross-linked from Linux; what each runtime file and builtin becomes, what Windows refuses at compile time, and CI under Wine and on `windows-latest` | [wp79](wp79-windows-target.md) |
| 94 | LLVM 21 in place of 18: a trial lane and a probe of what changes, the code correct under both, then the switch | [wp94](wp94-llvm21.md) |
| 103 | Why an async wait ended, and joins that cancel: `WaitOutcome` from the bounded waits, an `awaitAll` of `Result`s that cancels on the first `Err`, and `raceAll` | [wp103](wp103-async-outcomes.md) |
| 108 | What a long-lived, compiler-shaped program needs: a language-server probe, a region for each lifetime, and closures across modules | [wp108](wp108-language-server-memory.md) |

A package's plan said where its work would be done, which for everything up
to WP19 was often stage0's `src/`, the TypeScript compiler R6 deleted. Each
piece now lives in `src/`.

## 6. Dependency graph and waves

The original cut forked like this, and every wave of it has landed:

```
WP-P ─┬─► WP0 ─────────────────────────────────────────┐
      ├─► WP1 ─┬─► WP2 ─┬─► WP4 ─┬─► WP6              │
      │        │        │        ├─► WP9 (needs 1,2,4)  │
      ├─► WP3 ─┘        │        │                      │
      ├─► WP5 ──────────┴─► WP8 ─┘                      │
      ├─► WP7                                           │
      ├─► WP10                                          │
      └─► WP11 (continuous) ◄───────────────────────────┘
```

Everything after it was cut as the work turned up and did not fork:
WP12 and WP13 need a working compiler rather than a construct, WP14 needs all
of it, WP16 to WP19 followed in order, and since then a package is one agent
at a time on whichever part of `src/` it touches. `src/` is the whole tree, so
two packages that edit the checker do not run in parallel.

## 7. Conventions for every agent

1. Work on a branch off `main` and open a pull request into it.
   [AGENTS.md](../AGENTS.md#shipping-a-change-what-a-pull-request-must-be-and-who-merges-it)
   says what a pull request must be and who merges it.
2. The [definition of done](../CLAUDE.md#definition-of-done) holds: `npm run
   check`, `npm run lint` and the touched `node tests/run.js` sections locally,
   and every CI `test` shard green and undegraded. Every new construct needs: a
   golden `.ll`, an `llvm-as` pass, a native round trip with expected stdout,
   and at least one negative test. Run `opt -passes=verify` on every emitted
   module.
2a. There is one compiler, so a construct is implemented once, in
   `src/` ([ARCHITECTURE.md](ARCHITECTURE.md), "How to add a construct"). Under
   the rolling freeze `src/` may not *use* it in its own source until the seed
   compiles it, which is the next release; CI's `test` job, which builds stage1
   from the released seed, is what checks that. A new diagnostic is an entry
   added by hand to `src/diagnostics/codes.ts` with the number its plan
   reserves, or else the next free number in its band that no plan reserves,
   never a renumbered or reused one, and it needs a case that *reaches its
   words* (`tests/diagnostic-coverage.js`, inside `npm test`), not only a code.
3. Do not emit an attribute you cannot cite a checker proof for. Write the
   reason in `src/analysis/attributes.ts` alongside the code.
4. Any change to a struct layout touches `src/codegen/runtime.ts` and the C runtime in
   the same commit and adds or extends a layout smoke test.
5. Keep every runtime translation unit within its ceiling (§2). Report the
   size of whichever you changed in the pull request.
6. Update `docs/LANGUAGE.md`, the IR cookbook and the user guide for what you
   added. The cookbook is regenerated by `docs/cookbook/regen.sh` against
   `build/nish`, so its entry lands with the construct; the guide page that
   describes a user-visible change moves in the same pull request
   ([README.md](README.md#writing-a-guide-page)).
7. Commit messages follow the convention in `CLAUDE.md`: a conventional
   subject and a body in prose, because `scripts/changelog-gen.mjs` writes
   `CHANGELOG.md` from them and nothing edits it by hand. No model names in
   commits, code, or pull request text.
8. Never widen scope into another package's files; leave a TODO referencing
   the WP number instead.

## 8. Agent brief template

```
You are implementing <WP-N: title> for Nish, a TypeScript-to-LLVM-IR AOT
compiler. The compiler is src/, written in Nish and built by the last
released nish (the seed): `npm run build` leaves build/nish. Read
.claude/orientation.md, .claude/selfhost.md, docs/MASTER_PLAN.md (§2 design
rules, §7 conventions), docs/ARCHITECTURE.md and the package's note
docs/wp<N>-*.md first.

Scope: <the note's stage being built>.
Out of scope: <neighbouring packages>.

Definition of done:
- <acceptance criteria from the note>
- `npm run check`, `npm run lint` and the touched `node tests/run.js`
  sections green locally, every CI `test` shard green and undegraded
  (CLAUDE.md, "Definition of done"), new goldens under tests/cases/, docs
  updated.
- src/ does not use the new construct in its own source until the next
  release (the rolling freeze).
- A pull request into `main` with the IR for each new construct shown in its
  body.

Show the exact LLVM IR for every TypeScript snippet you add to the tests.
```

## 9. Milestones

| Milestone | Contents | Proof |
| --- | --- | --- |
| M1 "Programs" | WP-P, WP0, WP1, WP3, WP5, WP10 | fib/gcd/string CLI builds with `nish --link`, under 20 KB. |
| M2 "Data" | WP2, WP4, WP7 | nbody with structs and arrays, matches C output bit for bit. |
| M3 "Rust parity" | WP6, WP9, WP8 | benchmark table within 10 % of Rust; wasm and N-API demos. |
| M4 "1.0" | stabilised spec | tagged release, language reference frozen. |
| M5 "Self-hosting" | WP14 | `src/` compiles `src/`, and stage3 is byte-identical to stage2 (`tests/self/bootstrap.js`). |
| M6 "One compiler" | WP19 | stage0 deleted rather than frozen, after the six gates of [wp19 §3](wp19-stage0-retirement.md) closed: parity, oracle succession, the seed protocol, the seed policy, distribution without Node, and the provenance tag. |

M1, M2, M3, M5 and M6 are met. M4 is open: Nish stays on 0.x, and a breaking change moves the minor, until the owner declares 1.0.

### What remains

**Nish stays on 0.x until 1.0 is declared, and no date is set.** Until
then a release may change the language, and a break moves the minor. The rule
for after 1.0 is written at the head of [LANGUAGE.md](LANGUAGE.md) so that it
is not invented under pressure: a minor may add a rule or turn a refusal into
an acceptance, and withdrawing or narrowing an accepted construct, or changing
what one means, needs a major. The changelog generator never computes 1.0.0 on
its own; when 1.0 is declared it is chosen with a `Release-As:` trailer,
which `scripts/changelog-gen.mjs` has honoured since
[#200](https://github.com/amritk/nish/pull/200), followed by the Release PR,
which a human merges.

Breaking changes taken while a break is still a minor: the reserved name
`integer` (0.10.0, [#201](https://github.com/amritk/nish/pull/201)), which let
ranged integers land in 0.13.0 without breaking anything; a module is its
real path and a package its real directory (0.10.0,
[#202](https://github.com/amritk/nish/pull/202)); `Secret<T>`
([#418](https://github.com/amritk/nish/pull/418)); and signed overflow as a
checked panic ([#426](https://github.com/amritk/nish/pull/426)).

**The WP15 list is closed.** Every item landed, was closed by measurement
(item 3, slice iterators: a `for...of` loop and the checked indexed loop
already compile to identical binaries) or was closed by decision (item 7's
class elements: an array of classes is one pointer per slot, and the
contiguous shape is spelled `interface`). Item 1b, the invariant array header,
shipped as an emitter hoist (#104) and property-path length facts (#179) after
`!invariant.load` was refuted as a miscompile.
[wp15-performance.md](wp15-performance.md) §9 is the record, and
[BENCHMARKS.md](BENCHMARKS.md), regenerated by `node bench/run.mjs`, is the only
place the numbers are current.

**One language question is open: WP22 stage D.**
[wp22-arrow-functions.md](wp22-arrow-functions.md) made arrows the declaration
form and `src/` is arrows, and stage D would reject a `function` definition.
That withdraws an accepted construct: on 0.x a breaking minor, after 1.0 a
major. Whether it happens at all is still wp22 §10's open question.

#### Next, and every package's state

What each package has built is in its note. The order of the open work,
what each package has left and its open questions are GitHub issues under the
[Roadmap issue](https://github.com/amritk/nish/issues/1849), a sub-issue per stage. A pull request that lands a
stage closes its issue with `Fixes`.

#### Settled, with the note that settles it

- **`async`/`await` was refused** ([wp24-async.md](wp24-async.md)), because
  there was nothing in either runtime to wait for, and is admitted in a
  restricted form — no promise values, every call awaited where it is made —
  by [wp49-async-server.md](wp49-async-server.md). The one item WP24
  recommended, `--emit-napi-async`, is built.
- **Inheritance is removed** and `implements` is a field prefix
  ([wp25-inheritance.md](wp25-inheritance.md)).
- **The rest of the surface a corpus review asked for** is answered row by row
  in [wp23-language-surface.md](wp23-language-surface.md): aliases, `enum` and
  `Pair<A, B>` landed, module-level mutable state is *no*, and a string
  `switch` and `for...of` over a string are declined. `?.` was declined
  there too, and landed later in the one form that needs no `undefined`, a
  chain that ends in `??` (§9's reversal note).
