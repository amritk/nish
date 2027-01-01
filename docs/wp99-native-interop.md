# WP99: first-class C, C++ and Rust interop

**Status: S0 is built (the survey, §3.1); no other stage is.** The stages are in §8 and on the
plan's parent issue. [LANGUAGE.md](LANGUAGE.md#calling-c) stays normative.
WP66 S6 (C callbacks, [#1997](https://github.com/amritk/nish/issues/1997))
comes before every callback stage here and is not repeated.

Every claim about today's code is anchored at commit `c87ed1c4`, on `main`,
and was checked against the 0.55.0 compiler in `build/seed`, on x86-64 Linux
with clang 18.1.3, rustc 1.97.0 (LLVM 22.1.6) and the libstdc++ 13 headers.
The §3 measurements ran `nish c-import` over the system headers of that
container. Their output was not committed; S0 made the run repeatable
(§3.1, `scripts/interop-survey.mjs`).

Read [WP27](wp27-ffi.md) (calling C), [WP53](wp53-ffi-buffers-handles.md)
(buffers and handles) and [WP66](wp66-c-headers.md) (C libraries from their
headers) first. This package builds on them.

## 1. The problem

Nish can call a C library and be called from C. In both directions it covers
the common case, and it covers that case well: a call costs nothing over C's,
and every crossing is checked. The goal here is coverage. A C or Rust
programmer who brings a real library should not hit a wall. Today they hit one
in each of four places.

- **The C boundary refuses common shapes.** A struct passed by value, an
  `int16_t`, a `signed char`, a union, a bitfield, a variadic call, a C global
  and a stored callback are all refused. §3 counts how many functions each
  refusal costs in real headers. (S5 lifted the first of these, §6.3.)
- **c-import cannot reach a whole library.** It passes clang no `-I` or `-D`,
  so `pcre2.h` fails outright. It binds only the named file, so the umbrella
  header `lzma.h` binds 0 functions. A function-like macro such as zlib's
  `deflateInit`, or `png.h`'s 42 macros, is lost. `owned` writes a comment
  instead of a handle class.
- **Nish cannot ship as a library.** `scripts/build.sh` builds `-shared -fPIC`
  only for the `napi` profile (`scripts/build.sh:1334`). No profile writes a
  `.a` or a plain `.so`/`.dylib`. A panic inside an exported function exits
  the host's process (`runtime/runtime.c:141`, `runtime/nish.h:274`). The
  header left out enums, handle classes and `declare class` structs until S15.
- **Rust had no route of its own** until `--emit-rust` and `--emit-cargo` came
  with S16. It reached Nish only through the C header, by hand. C++ had none
  until `--emit-hpp` came with S18. `nish c-import --lang c++` and the `.cpp` and
  `.cc` sources of `nish.link` came with S19; its include paths, defines,
  search paths, static archives, frameworks and `pkg-config` with S11.

"First-class" is measured, not claimed. S0 records what fraction of a fixed
header corpus `nish c-import` binds, and every later stage reports how far
it moved that number.

## 2. What exists today

| Area | Today | Where |
| --- | --- | --- |
| Scalars | `boolean`, `u8` `u16` `u32` `u64` `i32` `i64` `f32` `f64`, with `zeroext` on narrow ones | `src/checker/types.ts:30`, `src/codegen/emit.ts:2498` |
| Strings | `string` borrowed with a NUL check (`ffi-nul`); a `string \| null` result is copied | `src/codegen/strings.ts:675`, `src/analysis/panics.ts:229` |
| Buffers | `u8[]` `u16[]` `u32[]` `i32[]` `f32[]` (and `readonly`) followed by a `u64` count; `CountedBy<T,"n">` | `src/checker/declarations.ts:130` |
| Pointers | `CPtr`, and `CPtr \| null` narrowed before use | `src/checker/types.ts:90` |
| Structs | a `declare class` laid out as C lays it out, passed by pointer; array fields `Record<integer<0,Hi>,T>`; opaque field-less classes | `src/checker/structs.ts:219`, `:1376`, `:562` |
| Reading and writing C memory | `readCString`, `readStruct`, `readCBytes`, `writeCBytes`, `cErrno` from `nish:unsafe` | `src/checker/builtins.ts:1100` |
| Resources | a handle class with `[Symbol.dispose]`, closed with `using` | `docs/LANGUAGE.md` |
| Headers to Nish | `nish c-import`, which reads the memory facts from the header's annotations (S12), with an overrides file (`allow`, `macros`); `--lang c++` for a C++ header (S19); a `c:` import the build generates from `nish.cImports` (S12) | `src/tools/c-import/c-import.ts`, `src/driver/c-modules.ts` |
| Linking | `nish.link`: `libraries` (`-l`), `.c`, `.cpp` and `.cc` `sources`, the keys of 6.7 (S11), dependency grants NL3059 to NL3061, the `ffi` capability | `src/driver/manifest.ts:589`, `src/capabilities/capabilities.ts:39` |
| Nish to C | `--emit-header` (`extern "C"`, `Result` as a struct, compact classes as opaque handles) | `src/interop/header.ts`, `src/interop/abi.ts:1424` |
| Nish to JS | `--emit-napi`, `--emit-napi-async`, `--emit-dts` | `scripts/build.sh:1319` |

What is refused today, and the refusal's tests, is in
[WP53 §8](wp53-ffi-buffers-handles.md) and LANGUAGE.md's `reject_ffi_*`
cases (411 `tests/cases/reject_ffi_*` directories).

Three of the answers when this was written were not refusals, and they were
the most dangerous ones.

- **A fixed-arity declaration of a variadic C function compiled.** On x86-64
  SysV it happens to work for integer arguments. On Apple arm64 the variadic
  arguments go on the stack, so the same program passes garbage. S7 refuses it
  (NL2986) for the C library's functions and for any the program also declares
  variadic, which is how a c-import module names one.
- **`owned` in an override only wrote a comment.** The generated module
  returned a bare `CPtr`, so a leak or a double free was the user's problem
  (S9 made it a handle class). Nothing compared the override with the library
  either, nor `buffer`, `nonnull` and `nullable`: S12 refuses all four and
  reads each fact from the header (D11).
- **A host must build with the library's `NISH_THREADS` setting**
  (`runtime/nish.h:49`). `nish_init` checks that it did (S14).

## 3. Measured: what `nish c-import` binds today

`nish c-import /usr/include/<h> -o out.ts` was run on each header. "Bound"
counts the `declare function` lines written. The other columns count the
entries of the module's `Not bound:` list, by reason.

| Header | Bound | Not bound | Function pointer | Variadic or `va_list` | Function-like macro | Other notable |
| --- | ---: | ---: | ---: | ---: | ---: | --- |
| `zlib.h` | 78 | 12 | 1 | 2 | 6 | a field pointing at an incomplete struct |
| `png.h` | 228 | 69 | 15 | 0 | 42 | 3 `noreturn`, plain `char` array field |
| `sqlite3.h` | 235 | 78 | 44 | 11 | 0 | 3 variables, 4 pointer-to-pointer |
| `expat.h` | 39 | 36 | 27 | 0 | 1 | 1 struct returned by value, plain `char` |
| `yaml.h` | 46 | 13 | 2 | 0 | 1 | 6 unnamed struct, union or enum fields |
| `ncurses.h` | 357 | 318 | 6 | 16 | 139 | 51 `bool`, 23 `short`, 11 variables |
| `openssl/sha.h` | 23 | 5 | 0 | 0 | 0 | — |
| `lzma.h` | **0** | 10 | 0 | 0 | 2 | an umbrella header: its functions are in `lzma/*.h` |
| `pcre2.h` | **fails** | — | — | — | — | needs `-DPCRE2_CODE_UNIT_WIDTH=8`; c-import passes no `-D` |
| `openssl/evp.h` | **fails** | — | — | — | — | clang's AST is over the 16 MiB cap (`src/tools/c-import/c-import.ts:1068`) |

What these numbers say:

- **Callbacks are the largest single gap**, with 95 entries across the
  corpus. That is WP66 S6 (#1997) for a callback that runs during the call,
  and S10 here for a stored callback with user data and a function-pointer
  field. `expat.h` loses 27 of its 75 declarations to them.
- **Macros come second**, with 191 entries. Most are constants a header
  wraps in a macro, or function-like aliases such as `deflateInit` and
  `png_jmpbuf`. S9 wraps them.
- **Small signed integers and `bool`** cost `ncurses.h` 74 entries, and
  `expat.h` and `png.h` one each (S2). `_Bool` is not mapped, even though a
  Nish `boolean` already crosses as `zeroext i1`.
- **Variadics cost 29 entries** (S7), and **variables 14** (S8).
- **Two headers fail completely, and one binds nothing** (S1). No change to
  the language fixes those; c-import needs flags and the ability to follow
  includes.

### 3.1 The survey (S0)

`node scripts/interop-survey.mjs` repeats the run above and adds two
measures to it. A stage reports against it, and `tests/run.js`'s `c-import`
section pins its figures for the two vendored headers, so a change that binds
less, types less or makes a call cost more fails there.

- **Typed** counts the bound functions with no `CPtr` and no `OutPtr` in
  their signature: the checker knows what each of their pointers points at.
  **Untyped positions** counts each parameter and result that is one of
  those. This is the type-safety measure; S9, S12 and S21 move it.
- **At C's cost** counts the bound functions whose call compiles, in the
  no-panic scope, to the call C itself makes. The survey writes one caller
  per bound function into the module, compiles it, and reads the caller's
  IR: a call is at C's cost when the caller names no symbol but the C
  function, a string literal and the survey's own C sources and sinks. It
  passes a buffer's count as `toU64(b.length)`, the one count the compiler
  proves, and a string as a literal it proves free of NUL.

The first run, on x86-64 Linux with clang 18.1.3, with S0's compiler (`main`
at `857ba2b8` and S0's change to `src/analysis/escape.ts`):

| Header | Bound | Typed | Untyped positions | At C's cost | Before S0 | Not bound |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| `zlib.h` | 78 | 57 | 26 | 75 | 75 | 12 |
| `png.h` | 228 | 3 | 406 | 223 | 223 | 69 |
| `sqlite3.h` | 235 | 63 | 239 | 214 | 193 | 78 |
| `expat.h` | 39 | 31 | 9 | 35 | 1 | 36 |
| `lzma.h` | 0 | 0 | 0 | 0 | 0 | 10 |
| `pcre2.h` | **fails** | | | | | |
| `yaml.h` | 46 | 2 | 67 | 45 | 45 | 13 |
| `ncurses.h` | 357 | 302 | 57 | 354 | 160 | 318 |
| `openssl/sha.h` | 23 | 3 | 35 | 23 | 23 | 5 |
| `openssl/evp.h` | **fails** | | | | | |
| `runtime/sqlite/sqlite3.h` (vendored) | 242 | 66 | 243 | 221 | 197 | 80 |
| `tests/c-import/survey.h` (fixture) | 25 | 18 | 7 | 24 | 21 | 17 |

"Before S0" is the same survey run with the 0.72.0 compiler in
`build/seed`. The difference is one cost the survey found: a function that
held an opaque class or a `declare class` a C function returned got an arena
scope, a `nish_arena_mark` and a `nish_arena_release` around its body,
because the escape pass counted every pointer result of a `declare function`
as an allocation. Only a `string` result is one (it is copied into the
arena), so S0 counts only that (`src/analysis/escape.ts`, `visitCall`). `expat.h`'s
`XML_Parser` and `ncurses.h`'s `WINDOW` are opaque classes, which is why
those two headers move most.

What the survey says now:

- **Every bound call but one shape costs what C's call costs.** The one left
  is a `const char *` result: Nish copies it into a `string` (`strchr` for
  its length, then `nish_str_new`), because C may free or change the bytes
  after the call and a `string` must stay valid. 3 `zlib.h` calls, 5
  `png.h`, 21 `sqlite3.h`, 4 `expat.h`, 1 `yaml.h` and 3 `ncurses.h` pay it.
  A borrowed form, valid only until the next call, is the way to avoid it;
  no stage plans one yet.
- **Types are the larger gap.** `png.h` types 3 of its 228 functions and
  `yaml.h` 2 of 46, because their handles (`png_structp`, `yaml_parser_t *`)
  stay a `CPtr` once any function takes a pointer to one. The handle classes
  of S9 and S12 are what move this column.
- `tests/c-import/survey.h` holds one declaration per shape a later stage
  binds (a `short`, a struct by value, a union, a bitfield, a variadic, a
  global, a macro, a stored callback), each in its `Not bound` list today,
  and an included header, `survey/part.h`, whose function c-import does not
  see until S1. A stage that binds a shape raises the fixture's pin.

#### After S1

The survey again with S1's compiler, on the same machine type and clang
18.1.3. The two flags it now passes are `--include <dir>/lzma` for `lzma.h`
and `-D PCRE2_CODE_UNIT_WIDTH=8` for `pcre2.h`; `openssl/evp.h` needs none.

| Header | Bound | Typed | Untyped positions | At C's cost | Not bound |
| --- | ---: | ---: | ---: | ---: | ---: |
| `lzma.h` | 107 | 57 | 63 | 105 | 22 |
| `pcre2.h` | 198 | 104 | 150 | 198 | 146 |
| `openssl/evp.h` | 658 | 9 | 1068 | 637 | 214 |

The other nine headers bind, type and cost what S0's table says, and the two
vendored headers' pins do not move. `survey/part.h`'s function still is not in
`survey.h`'s module: the survey passes that header no `--include`, and
`tests/c-import/umbrella.h` is the fixture for an umbrella.

`evp.h` failed because clang's AST of it, with every header it includes,
passed 16 MiB. The limit now counts the declarations the module binds; the
rest are read one at a time, for the types they name, and dropped.

What the sections before this one say of c-import describes the compiler
before S1: §1's bullet that it passes clang no `-I` or `-D` and binds only the
named file, the `lzma.h`, `pcre2.h` and `openssl/evp.h` rows of S0's table, and
the line that table cites for the cap, which is now `AST_BYTES_DEFAULT`. The
flags are described in the
[user guide](guide/using-nish/c-import.md).

#### After S2

`signed char`, `short`, `_Bool` and plain `char` have a type, so
`ncurses.h` binds 434 functions (371 typed, 65 untyped positions, 431 at
C's cost), where it bound 357. The rows below are the survey run with S2 and
S8 both in the compiler, because S8 landed first and binds the headers' C
variables. S2 alone took `ncurses.h` from 318 entries left out to 240, and
S8 took it to 231.

| Header | Bound | Typed | Untyped positions | At C's cost | Not bound |
| --- | ---: | ---: | ---: | ---: | ---: |
| `png.h` | 228 | 5 | 398 | 223 | 69 |
| `sqlite3.h` | 236 | 64 | 239 | 215 | 75 |
| `expat.h` | 40 | 32 | 9 | 36 | 35 |
| `ncurses.h` | 434 | 371 | 65 | 431 | 231 |
| `runtime/sqlite/sqlite3.h` (vendored) | 243 | 67 | 243 | 222 | 77 |
| `tests/c-import/survey.h` (fixture) | 28 | 21 | 7 | 27 | 13 |

The other headers' rows do not move. An `i8` and an `i16` cross `signext`, so a
call costs what C's own does; a result has none on AArch64 Linux and 64-bit
Windows, whose C ABI leaves its high bits undefined, and is extended by the
caller, as C's own caller does there.

#### After S9

The survey again with S9's compiler, on the same machine type and clang
18.1.3. Only `tests/c-import/survey.h` moves, by its `static inline`
function: 28 to 29 functions bound, 21 to 22 typed, 27 to 28 at C's cost, and
13 to 12 names not bound. The other headers bind, type and cost what the
tables above say, for two reasons:

- **No surveyed header marks who owns a result**, so none gets a handle
  class. S12 is where a library's author, or the package that wraps it, says
  it in a header of their own.
- **A macro is bound only when an overrides file types it**, and the survey
  passes none. With the signatures of `zlib.h`'s five `Init` macros
  (`deflateInit`, `inflateInit`, `deflateInit2`, `inflateInit2` and
  `inflateBackInit`), its 78 bound functions become 83 and one function-like
  macro stays in the list: `gzgetc`, which is also a function and is bound as
  one.

`tests/link/c_import_zlib_wrappers` calls `deflateInit` through the companion
and closes a `z_stream` in a handle class with `using`.

§1's bullets that `deflateInit` is lost and that a result can only be a bare
`CPtr` describe the compiler before S9. The user guide has
[handle classes](guide/using-nish/c-import.md#handle-classes-a-result-the-caller-owns)
and [the companion C file](guide/using-nish/c-import.md#macros-and-static-inline-functions-the-companion-c-file).

#### After S25

The survey with S9's compiler and with S25's, on the same machine type and
clang 18.1.3. A parameter that is a pointer to a function of scalars and
pointers binds, and so does a variable that is an array:

| Header | Bound | Typed | Untyped positions | At C's cost | Not bound |
| --- | ---: | ---: | ---: | ---: | ---: |
| `zlib.h` | 78 → 79 | 57 | 26 → 30 | 75 | 12 → 11 |
| `png.h` | 228 → 240 | 5 | 398 → 436 | 223 | 69 → 57 |
| `sqlite3.h` | 236 → 280 | 64 → 66 | 239 → 383 | 215 | 75 → 30 |
| `expat.h` | 40 → 67 | 32 | 9 → 41 | 36 | 35 → 8 |
| `pcre2.h` | 198 → 210 | 104 | 150 → 177 | 198 | 146 → 134 |
| `yaml.h` | 46 → 48 | 2 | 67 → 73 | 45 | 13 → 11 |
| `ncurses.h` | 434 → 440 | 371 → 372 | 65 → 72 | 431 | 231 → 223 |
| `openssl/evp.h` | 658 → 733 | 9 | 1068 → 1262 | 637 | 214 → 139 |
| `runtime/sqlite/sqlite3.h` (vendored) | 243 → 289 | 67 → 69 | 243 → 394 | 222 | 77 → 30 |
| `tests/c-import/survey.h` (fixture) | 29 → 30 | 22 | 7 → 10 | 28 | 12 → 11 |

The rows of `lzma.h` and `openssl/sha.h` do not move.

- **The three arrays are bound**: `sqlite3_version`, `acs_map` and `ttytype`
  are each a `declare const` of type `CAddress`, the address with no load.
- **The untyped positions grow with the functions.** A callback one of whose
  parameters is a `CPtr` counts as one position, and the `void *` a header
  pairs with it is another. S10 types the user data.
- **A call that lends a function is not at C's cost.** It raises and lowers
  the two counters that stop C calling the function later or on another
  thread, and that check is a panic site, so the survey compiles these calls
  outside the no-panic scope and names the counters as what they cost.
- **A callback is still in the lists** when it takes or returns a struct by
  value, is variadic, takes a function pointer of its own or returns a
  pointer.

What the sections before this one count under callbacks and arrays describes
the compiler before S25, §3's 95 callback entries among them. A callback C
keeps and a function-pointer field are still S10's.

#### After S5

The survey with S25's compiler and with S5's, on the same machine type and
clang 18.1.3. A function that takes or returns a struct by value binds, with
the struct written `ByValue<T>`. The rows of the other ten headers do not move:

| Header | Bound | Typed | Untyped positions | At C's cost | Not bound |
| --- | ---: | ---: | ---: | ---: | ---: |
| `expat.h` | 67 → 68 | 32 → 33 | 41 | 36 | 8 → 7 |
| `tests/c-import/survey.h` (fixture) | 30 → 32 | 22 → 24 | 10 | 28 → 29 | 11 → 9 |

- **A struct argument is at C's cost.** Its fields are loaded into the
  registers C reads, or copied to the memory it reads, as clang does.
- **A struct result is not.** `XML_ExpatVersionInfo` and the fixture's
  function copy the result into an object the caller owns, which is one
  allocation in the caller's arena.

#### After S6

The survey with S5's compiler and with S6's, on the same machine type and
clang 18.1.3. The rows of the other ten headers do not move:

| Header | Bound | Typed | Untyped positions | At C's cost | Not bound |
| --- | ---: | ---: | ---: | ---: | ---: |
| `yaml.h` | 48 | 2 → 33 | 73 → 22 | 45 | 11 → 21 |
| `tests/c-import/survey.h` (fixture) | 32 | 24 → 26 | 10 → 8 | 29 | 9 → 5 |

- **`yaml.h`'s six unnamed members are read.** The structs around them are
  classes now, so their functions take the class where they took a `CPtr`.
- **`yaml.h` lists more, not less, as not bound.** Its unions carry no
  annotation, so each member that holds a pointer is named on its own, where
  one line stood for the whole struct.
- **Clang decides every layout.** c-import asks clang for the offsets of a
  struct that holds a union or a bitfield, or is packed or over-aligned. It
  writes the markers `CPacked`, `CAligned`, `CSized`, `CAt` and `CBits`
  ([LANGUAGE.md](LANGUAGE.md#c-struct-layouts)) only where they are needed.
- **Bitfields on Windows follow Microsoft's rule**, not the Itanium one §6.3
  names, because clang does so for both Windows triples.
- **An enum member of an untagged union is its integer**, as an enum is
  everywhere else in an import, so a read of it has no range check.

#### After S7

The survey with S6's compiler and with S7's, on the same machine type and
clang 18.1.3. A variadic function binds, with C's `...` written
`...args: CVarArg[]`. The rows of the other seven headers do not move:

| Header | Bound | Typed | Untyped positions | At C's cost | Not bound |
| --- | ---: | ---: | ---: | ---: | ---: |
| `zlib.h` | 79 → 80 | 57 → 58 | 30 | 75 → 76 | 11 → 10 |
| `sqlite3.h` | 280 → 288 | 66 → 70 | 383 → 388 | 215 → 223 | 30 → 22 |
| `ncurses.h` | 440 → 452 | 372 → 381 | 72 → 75 | 431 → 443 | 223 → 211 |
| `openssl/evp.h` | 733 → 734 | 9 | 1262 → 1264 | 637 → 638 | 139 → 138 |
| `sqlite/sqlite3.h` (vendored) | 289 → 297 | 69 → 73 | 394 → 399 | 222 → 230 | 30 → 22 |

The fixture `tests/c-import/survey.h` moves too: 32 → 33 bound, 26 → 27 typed,
29 → 30 at C's cost and 5 → 4 not bound.

- **Every variadic function is at C's cost.** The survey calls each with its
  named arguments alone. A variable argument is passed as it is, or widened by
  the one instruction C's promotion is.
- **The functions with a `va_list` stay in the lists**, as §6.4 says.

## 4. What "first-class" means here

A library author in C, C++ or Rust should be able to do all of these.

1. Point `nish c-import` at the library's real entry header, with its real
   flags, and get a module that binds every function the header can type.
   Each one left out is listed with a reason the user can act on (S1, S2, S9).
   The build does this itself, per target, so the bindings always match the
   header that is linked (S12, S13).
2. Pass and return what C passes and returns: small signed integers, structs
   by value, unions, packed and bitfield layouts, variadic calls, globals,
   and callbacks that C keeps (S2 to S8, S10).
3. Own a C resource through a handle class that closes with `using`, never
   through a bare `CPtr` (S9).
4. Link a library the way its build system does: `pkg-config`, include
   paths, static archives, frameworks and C++ sources, each a grant (S11,
   S19).
5. Ship Nish as a static or shared library that a C, C++ or Rust host links.
   A panic must never silently take the host down, and the host must get a
   header in its own language (S14, S15, S16, S18).
6. Pay nothing at the boundary that the same C program would not pay. Where
   both sides are LLVM, inline across it (S17).

## 5. Principles every stage keeps

- **The C ABI is computed, not assumed.** clang lowers a struct passed by
  value in its frontend, not in LLVM. Nish emits LLVM IR directly, so it must
  classify each by-value aggregate the way the target's C ABI says (SysV
  x86-64, AAPCS64, Apple arm64, the wasm32 basic C ABI). S5's conformance
  harness proves each stage against clang-compiled C on every target CI runs.
- **A refusal stays a refusal until it is safe.** A stage that widens the
  boundary keeps a negative case for each shape it still refuses. When a
  refused program starts to compile, the stage adds `file: "exit"` entries to
  `tests/nish-cmp.js`
  ([selfhost.md, "The goldens"](../.claude/selfhost.md#the-goldens)).
- **Every crossing stays checked.** A NUL in a string panics (`ffi-nul`). A
  buffer's count comes from its length. A handle is used after close only if
  the type system allows it, and it does not. A new crossing adds its panic
  site to `src/analysis/panics.ts` or proves it cannot fail.
- **Everything at link time is a grant, and it fails closed.** A key in
  `nish.link` that the build does not know counts as a grant. A dependency's
  link needs the root package's grant (NL3059 to NL3061). That covers running
  `pkg-config`, compiling C++ and running cargo (§9).
- **No construct leaks into `src/`.** Every stage adds a language feature or
  a tool. Under the rolling freeze, `src/` uses none of them until a release
  ships them.

## 6. The design, by area

### 6.1 Types: `i8`, `i16`, `_Bool`, plain `char`

Add `i8` and `i16` beside `u8` and `u16`. They get the same checked
arithmetic, `toI8` and `toI16` conversions, `signext` on a foreign parameter
(`zeroext` is today's rule for unsigned narrow types), and buffers `i8[]` and
`i16[]`. That is a language change, not only an FFI one (WP66 D4), so S2
ships it with the full construct checklist. c-import then maps these:

- `signed char` and `short` to `i8` and `i16`;
- `_Bool` and `bool` to `boolean`;
- plain `char` to the target's signedness: `i8` on x86-64 and Apple arm64,
  `u8` on aarch64 Linux.

`DATA_MODEL_LINE` (`src/tools/c-import/model.ts`) already records the data model,
so a module generated for one signedness is refused on a target with the
other.

### 6.2 Memory: `readCBytes`, `writeCBytes`, wider buffers

- `readCBytes(p: CPtr, n: i32): u8[]` copies `n` bytes out of C memory, and
  `writeCBytes(p: CPtr, src: readonly u8[]): void` copies them in (the `C`
  keeps them apart from `nish:io`'s `writeBytes`). Both are in
  `nish:unsafe` and carry `unsafe`; the `CPtr` came from a `declare function`,
  so `--deny ffi` refuses a program that uses either. The count is an `i32`
  checked as `new Array`'s length is, so a negative one is the only panic and
  a guard proves it away (decided on
  [#2794](https://github.com/amritk/nish/issues/2794)). Before S3 the only
  ways to read C memory were a C string or a whole struct (`readCString`,
  `readStruct`). Together they
  replace the common hand-written C shim that copies a buffer result.
- Buffer parameters gain `i8[]`, `i16[]`, `i64[]`, `u64[]` and `f64[]`.
  `T[] | null` passes `NULL` with a count of 0. `readonly string[]` crosses
  as a NUL-terminated `char **` (argv), each element NUL-checked, the pointer
  array in the arena.
- A buffer *result* stays refused. The caller-owned destination of WP30 S2
  ([#1948](https://github.com/amritk/nish/issues/1948)) covers that case in
  the export direction, and `readCBytes` covers the import direction.

### 6.3 Structs by value, unions, bitfields, packed and aligned

- **By value (built, S5).** A `declare class` parameter is a pointer. A by-value
  one is spelled `ByValue<T>` (D2, decided), a global type in
  `runtime/nish.d.ts` beside `CPtr` and `CountedBy`, not in `nish:unsafe`. A
  by-value crossing is a copy of the fields, with no pointer, alias or
  lifetime, so it is the safest way a struct crosses. A struct returned by
  value lands in a Nish-owned value, which lifts NL2742's refusal for that
  case. c-import writes it wherever the C signature has a struct type rather
  than a pointer. The emitter classifies `T` per target:
  - SysV x86-64: INTEGER/SSE eightbytes, MEMORY above 16 bytes;
  - AAPCS64: HFA/HVA up to four members, indirect above 16 bytes;
  - Apple arm64: AAPCS64 with Apple's differences for variadics and small
    integers;
  - wasm32: a single scalar is passed directly, anything else indirectly.
- **Unions** are Nish's own [discriminated unions](LANGUAGE.md#discriminated-unions)
  (D3, decided). A C union almost always sits beside a field that says which
  member is live (`yaml_event_t.type` beside `yaml_event_t.data`). Where the
  header names that tag field and the value that selects each member
  (`annotate("nish:tag(type, YAML_SCALAR_EVENT)")` on the member, D11),
  c-import writes one variant class per member, each led by the tag, as
  `A | B`, so a `switch` on the tag narrows it as any Nish union does. The
  layouts differ: Nish's union is a pointer to a variant with an `i32` tag
  first, and C's is the tag beside overlapping inline storage. So the
  crossing is a copy, reading the tag to choose the variant, as `ByValue<T>`
  is. A union whose header names no tag binds only its members that hold no
  pointer, each as a copying accessor (a wrong read swaps bits, as `f64` to
  `u64` does, and cannot reach memory; an enum member is read as its integer,
  with no range check). A member holding a pointer is not bound: a wrong read would make
  one up.
- **Packed** and **aligned** are layout flags, spelled `CPacked` and
  `CAligned<N>` on the generated `declare class` and read by
  `computeLayout` (`src/checker/structs.ts:219`). Under D9 only c-import writes
  them, from clang's record layout.
- **Exporting a union.** A discriminated union at an export has no C
  spelling today (NL4009). S26 writes it as the same tag-plus-union struct,
  so the copy runs both ways.
- **Bitfields** become accessor properties that mask and shift on read and
  write. They follow the target's bitfield layout (Microsoft's rule on Windows,
  the Itanium rule on every other target), and c-import reads the offsets clang reports rather than
  recomputing them.
- **Anonymous nested structs and unions** (`yaml.h`'s six) are flattened
  into the parent with their offsets, as C does.

### 6.4 Variadics and globals

- **Variadic calls** are declared with a typed rest parameter (D4), for
  example `declare function printf(fmt: string, ...args: CVarArg[]): i32`.
  `CVarArg` is `i32 | i64 | u32 | u64 | f64 | string | CPtr`. Each argument's
  static type picks its C default promotion: `f32` is refused, and `string`
  is NUL-checked. The call is emitted against a `(ptr, ...)` function type,
  so LLVM's backend lays out the variadic part correctly on Apple arm64.
  `va_list` stays refused. Where the header says
  `__attribute__((format(printf, m, n)))`, the format must be a literal and
  each conversion must match its argument (S7). As built, the mark is a type on
  the format parameter, `CFormat<"printf">`, which c-import writes; the C
  library's own functions need none.
- **The hole S7 closes.** A fixed-arity `declare function` whose name is a
  known variadic is refused with a new diagnostic. Known variadics are the
  ones c-import saw and the libc ones `src/capabilities/c-symbols.ts` lists. This turns a
  compiling program into a refused one, so the stage adds `exit` entries to
  nish-cmp.
- **C globals**: `declare const x: T` reads a C `extern` variable, and
  `declare let x: T` reads and writes one. Both charge `ffi`. A write under
  `--threads` is refused, because a C global is shared. On wasm32 a global is
  refused: it lives in the C module's own memory.

### 6.5 Callbacks beyond WP66 S6

WP66 S6 ([#1997](https://github.com/amritk/nish/issues/1997)) passes a
top-level function as a C function pointer, which C may call while the
registering call runs. S10 adds what real libraries need on top.

- **Stored callbacks with user data.** C keeps the pointer (`sqlite3_exec`,
  `XML_SetElementHandler`). The `void *` user-data argument carries a typed
  Nish object through a handle table, and the callback receives it typed. It
  uses WP93's context-argument form
  ([#2409](https://github.com/amritk/nish/issues/2409)) where that has
  landed.
- **Function-pointer fields** in a `declare class`, for vtables such as
  `sqlite3_io_methods` and the handler structs C libraries use.
- **Calling a C function pointer from Nish**: a `CFn<(a: i32) => i32>` value
  that a library returns or stores.
- **Exports that take a callback**: an exported Nish function whose
  parameter is a C function pointer, written into the header (S26).

The rules that #1997 decides (threads, late calls, panics) apply unchanged.
S10 adds only the lifetime of the user-data entry: it is freed by a
`Symbol.dispose` on the registration handle.

### 6.6 c-import reaches the whole library

- **S1**: `-I`, `-D`, `--std` and `--include <prefix>`, which also binds
  declarations from included headers under that prefix (the umbrella-header
  case). It reads `includeDirs` and `defines` from `nish.link` when a package
  names them. clang runs with `-ast-dump-filter` or a main-file filter, so
  `openssl/evp.h` fits under the cap, and the cap becomes a flag.
- **S9**, ownership: a result the header marks `ownership_returns(T)`
  becomes a handle class whose `[Symbol.dispose]` calls the function marked
  `ownership_takes(T, n)` (D11; clang keeps both in the AST). The functions
  that take the object borrow the handle, and a function that frees it
  consumes it.
- **S9**, macros and `static inline`: c-import writes a companion C file
  with one real function per wrapped macro or inline function. The overrides
  give the macro's signature, for example
  `"macros": { "deflateInit": "int(z_streamp, int)" }`; the header cannot
  say it. That is shape, not a
  memory fact: clang compiles the companion with
  `-Werror=incompatible-pointer-types -Werror=int-conversion`, so a
  signature with the wrong kind of pointer, or an integer for a pointer, is
  refused; an arithmetic conversion passes, as in C. The package links the
  companion through `nish.link.sources`, which is how bindgen's
  `--wrap-static-fns` works.
### 6.6a The build generates the bindings, and only it may

A declaration someone wrote can drift from the header the program links
against, and a drifted signature is memory unsafety no check sees. So C is
reached only through modules the build generates (D9).

- **S12**: a package names its libraries in `nish.cImports`
  (`"zlib": { "header": "zlib.h", "pkgConfig": "zlib", "overrides": "c/zlib.json" }`)
  and imports `c:zlib`. The build runs c-import into
  `.nish/c/<target>/<name>.ts`, cached on a hash of every file clang read
  (`-MD`), the flags, the target, the clang version and the compiler version.
  The module is generated per target, so `long` is right on each. The
  compiler reads only a cache file it wrote and hashed. Overrides refine
  names and shape and are refused when they change the C type. A fact about
  memory (a count, ownership, nullability, an out extent, a union tag, a
  NUL-terminated result) comes only from the header's annotations or from
  S23's, and an override that states one is refused (D11).
  `nish c-import --sync` writes the host's modules and a `tsconfig.json`
  `paths` entry for `tsc` and editors.
- **S23**: Nish ships annotated prototypes for libc, zlib, sqlite and
  OpenSSL, whose headers state no memory fact, in `runtime/c-annotations/`.
  c-import reads one after the installed header, so clang refuses a prototype
  that does not match it, and only the memory facts are taken on trust, from
  Nish's review. A `u8[]` then crosses to `read` or `compress` with no copy
  and no C file. A function that keeps the pointer, or whose size is not one
  parameter, stays opaque. A buffer that must not share storage with another
  is marked, and a call that passes one array as both stops before C runs.
- **S24**: `sqlite3_open_v2` returns its handle through a `sqlite3 **`
  argument, which `ownership_returns` cannot mark. `annotate("nish:owns(T)")`
  on that parameter does. The function becomes the constructor of S9's handle
  class, through a companion C function that returns the handle and stores the
  C result in the class's `status`. A handle C gave is owned whatever the
  status, so a failed open is still closed. A function that uses the handle
  and cannot be a method, such as `sqlite3_exec` with its callback, takes the
  handle class itself as a parameter. For a handle type of Nish's own
  annotations, only a library function whose prototype Nish reviewed is bound,
  and the class's pointer is read only in its own module, so nothing that
  frees the handle a second time is reachable.
- **S13**: a `declare function`, `declare class` with fields, `declare const`
  or `declare let` that binds a C symbol outside a generated module is
  refused. There is no escape hatch. `std/sqlite.ts`, `std/gpu/sys.ts` and
  `std/sync/shm.ts` (163 declarations) move to `c:` modules; `nishshm_*` and
  each wasm32 host module get a header; the 225 `tests/cases` programs that
  declare C get a header fixture each. It is breaking, so it moves the 0.x
  minor.

### 6.7 Linking like the library's own build

`nish.link` gains these keys. Each is a grant, and a dependency's is asked
of the root package (S11):

| Key | Becomes |
| --- | --- |
| `pkgConfig: ["libpng"]` | runs `pkg-config --cflags --libs` at build time (D6) |
| `includeDirs`, `defines` | `-I`, `-D` for `sources` and for `c-import` |
| `libraryDirs` | `-L` |
| `staticLibraries`, `objects` | `.a` and `.o` paths inside the package |
| `frameworks` | `-framework` on macOS, refused elsewhere |
| `rpath` | `-Xlinker -rpath`; `$ORIGIN`, a path under it or an absolute one, and a dependency's always granted |
| `sources` with `.cpp`/`.cc` | compiled by `clang++`, linking the C++ standard library (S19) |

### 6.8 Nish as a library

- **S14**: `nish build --lib static|shared` writes a `.a` or a
  `.so`/`.dylib`. Every symbol is hidden except the exports and the
  `nish_*` runtime entry points the header names.
  - The header records the library's `NISH_THREADS` setting and its ABI
    version, and `nish_init` checks both. A host built otherwise fails at
    startup with a message, not with corrupt TLS.
  - A host can scope the arena per call (`nish_arena_mark`/`release`).
  - Landed as `nish <file> --link <out> --lib static|shared`: the compiler has
    no `build` subcommand, so `--lib` says what `--link` writes. It needs
    `--emit-header`, whose checks decide what C can call.
- **Panic policy at an export (D5, decided).** The host installs a hook
  (`nish_set_panic_hook`) that runs with the message before the process
  aborts. Recoverable errors are `Result`s. Nish does not unwind into the
  host, because the arena and every live object are in an unknown state
  after a panic.
- **S15**, header coverage: numeric enums become C `enum` declarations with a
  fixed `int32_t` underlying type; handle classes become opaque pointers with
  a generated `<name>_free` that runs `[Symbol.dispose]`; `declare class`
  structs become real struct definitions. Exports that take a callback or a
  discriminated union are S26's, after S6 and S10. A caller-owned destination is
  [#1948](https://github.com/amritk/nish/issues/1948)'s work, not repeated
  here.

### 6.9 Rust

- **S16**: `--emit-rust <file.rs>` writes:
  - an `extern "C"` block;
  - `#[repr(C)]` structs for `Result` and `declare class`;
  - `#[repr(i32)]` enums;
  - for each handle class, an owned newtype whose `Drop` calls `<name>_free`;
  - safe wrappers taking `&str` and `&[u8]`.

  A generated `build.rs` module, which `--emit-cargo <file.rs>` writes, runs
  the compile with `--lib static` and prints `cargo:rustc-link-lib=static=…`
  (D7: no helper crate is published). As built:
  [wp8-interop.md](wp8-interop.md#--emit-rust-filers). In the other direction, a Rust crate built as a `staticlib`
  links into a Nish program through `nish.link.staticLibraries`, and c-import
  reads the header that cbindgen writes for it.
- **S17**, cross-language LTO: Nish's IR and rustc's bitcode inline into each
  other only when their LLVM majors match. Nish is on 18 now, and WP94
  ([#2465](https://github.com/amritk/nish/issues/2465)) moves it to 21. The
  rustc here is on 22. The stage measures a call-heavy boundary bench with
  `-Clinker-plugin-lto`. Its gate is either a measured gain or a recorded "no
  gain, here is why". The same measurement covers C sources compiled with
  `-flto` beside Nish.

### 6.10 C++

- **S18**: `--emit-hpp` wraps the C header in a namespace:
  - handle classes become move-only RAII classes;
  - `Result<T, E>` becomes `std::expected<T, E>` under C++23, and a small
    `nish::result` under C++17;
  - `string` parameters take `std::string_view` and buffers take `std::span`.

  It is tested by compiling a host with `clang++ -std=c++17` and with
  `-std=c++23` (`node tests/run.js hpp`). Which type a host gets follows the
  library's feature-test macros and not `__cplusplus`: clang 18 with
  libstdc++ 13 has no `std::expected` under `-std=c++23`. As built:
  [wp8-interop.md](wp8-interop.md#--emit-hpp-filehpp).
- **S19**: `nish c-import --lang c++` reads clang's C++ AST and writes:
  - an `extern "C"` shim (`.cpp`) with one `noexcept` wrapper per free
    function and per non-template member function (`this` comes first);
  - constructor and destructor wrappers. A constructor's wrapper keeps the new
    object for the module's `newX` function to take, because a Nish constructor
    cannot return the `Err` of one that throws;
  - suffixed names for overloads;
  - the Nish module that binds the shim, with handle classes for the
    classes.

  Templates, operators other than `==`/`<`, and virtual inheritance are not
  bound and are listed, which is the subset (D8). The shim's exception rule
  (D8): every wrapper catches everything, and the Nish side returns a `Result`
  error with `what()`, or a fixed message for an exception that is not a
  `std::exception`. `.cpp` and `.cc` sources and the C++ standard library link through S11's keys.

### 6.11 Proof on every target

**S20** runs the conformance harness from S5 on every runner CI has:
`ubuntu-24.04` (x86-64 Linux), `ubuntu-24.04-arm` (aarch64 Linux) and
`macos-latest` (Apple arm64). The harness covers each scalar, by-value
struct, union, bitfield, variadic and callback shape, round-tripped through
clang-compiled C. It also proves the wasm32 basic C ABI against
`clang --target=wasm32-wasi`.

### 6.12 A generated wrapper in Nish's own shape

S12's `c:` module mirrors the header, so a caller still checks every status
code, passes a pointer for each result and spells the C prefixes. **S21**
generates a second layer on top, so the idiomatic API is generated too and
D9 holds:

- `c:zlib/sys` is the S12 mirror, the only layer checked against the header;
- `c:zlib` is ordinary Nish that imports the mirror and calls it, checked
  like any module. With no wrapper overrides it re-exports the mirror under
  converted names.

The overrides file gains `prefix`, `errors` and `functions`. They place a
function in the wrapper and name it; every fact about memory they rely on is
the header's or S23's (D11):

- **`errors`** names a failure convention (a status enum with an `ok` set,
  a negative `-errno`, a NULL pointer, a `false` `_Bool`). A function whose
  `returns` names it gives `Result<T, ZError>`.
- **`nish:out`** on a header parameter turns it into the result: one is
  the `T`, several a generated interface.
- **`self`** makes the function a method on S9's handle class, **`factory`**
  a top-level function that opens one (a Nish method may not return a
  handle) and whose result the header marks `ownership_returns`; the
  function marked `ownership_takes` is its `[Symbol.dispose]`.
- **`nish:string(len)`** on a header parameter passes one `string` as its
  bytes and length, with no NUL check, for C length APIs and Rust's `&str`.
- **A child opened from another handle** needs no key, since a key left
  out would be a hole: the wrapper passes every handle a factory's C
  function takes as a lent parameter, so S22's rule ties the child to each
  and a program that would close the parent first does not compile.

`nish c-import --suggest` reports what a header lacks, from name patterns
(`*_open`/`*_close`, a pointer followed by a `size_t`, a `*_OK` constant),
each with its reason. It drafts the shape keys as an overrides file and the
memory facts as a patch to the header for the library's author; the build
reads neither. S19's C++ shims and a Rust crate's cbindgen header get the
same keys: default arguments become default parameters, and a `#[repr(C)]`
status enum is an `errors` entry. cbindgen writes `_Nonnull` for a
reference (its `ptr.non_null_attribute`) and no count or ownership, so a
crate's handles and `&str` pairs bind once its header carries them.

What Nish lacks for this, measured against the 0.55.0 seed:

| Gap | Effect on the wrapper | Where it is closed |
| --- | --- | --- |
| a child handle opened from a lent parent may outlive it | a library whose child free reads the parent reads freed memory | S22 (D10) |
| an overrides file stated counts, ownership and nullability unchecked | a wrong entry was a buffer overrun or a double free | closed by S12 (D11), which refuses them |
| clang 18 drops `counted_by` and `sized_by` on a parameter | a header states a count as `annotate("nish:count(n)")` | closed by S12 (D11) |
| a method may not return a handle; no `static` | factories are top-level functions | not planned |
| a user class cannot declare `[Symbol.iterator]` (NL1041) | a C iterator wraps as `next(): T \| null` | not planned |
| no closure or function reference across the C ABI (NL2881) | a callback API is wrapped only once bound | WP93, #1997, S10 |
| no overloads, no optional parameters | C++ overloads get a suffix; defaults still work | not planned |
| no inheritance | a C++ hierarchy flattens to one handle class per class | D8 |
| a `string` crosses only NUL-terminated | Rust `&str` and length APIs need S21's pair | S21 |

## 7. Out of scope

- **Windows** (LLP64, MSVC ABI, `__stdcall`). The host triple refuses it
  (`src/codegen/target.ts:98`). A Windows target is its own package.
- **`va_list`** and **`setjmp`/`longjmp`** across the boundary.
- **C++ templates, exceptions crossing into Nish, and the RTTI ABI.** The
  shim stops them at the boundary.
- **Publishing a crate to crates.io or a C++ package to a registry** (D7).
- **Zig, Swift and Go interop.** Each reaches Nish through the C header S15
  writes.

## 8. Stages

Each stage is one pull request. The order is by dependency and by what it
unlocks in §3's table. The stages are built in the order the plan lists them,
which is not their number: S22 is first of the open ones, then S2, S5, S6, S7,
S8, S9, S25, S11, S12, S23, S24 and S13, then the rest (decided by the owner on
2026-12-22; S23 and S24 added on 2026-12-23, S25 on 2026-12-24). The owner put
C++ and Rust ahead of that order on 2026-12-27: S19 follows S25, S15 is built
beside it, then S18, then S16. S26 is what S15 leaves for after S6 and S10.

| Stage | Unlocks | Depends on |
| --- | --- | --- |
| S0 coverage survey | the measure every stage reports against | — |
| S1 c-import flags and includes | `pcre2.h`, `lzma.h`, `openssl/evp.h` | S0 |
| S2 `i8` `i16` `_Bool` `char` | 74 `ncurses.h` entries, plain `char` | S0 |
| S3 `readCBytes`, `writeCBytes` | buffer results without a C shim | — |
| S4 wider buffers | `f64[]` `i64[]` nullable, argv | S2 |
| S5 structs by value + conformance harness | by-value C APIs; ABI proof | S2 |
| S6 unions, bitfields, packed, aligned, anonymous | `yaml.h`, most system structs | S5 |
| S7 variadic calls; refuse the fixed-arity hole | 29 variadics; closes Apple arm64 UB | S5 |
| S8 C globals | 14 variables | — |
| S9 c-import handle classes from header ownership, macro and inline wrappers | 191 macros; no bare owned `CPtr` | S1, S2 |
| S25 callback parameters and C array globals from c-import | #1997's callbacks from a header; an array global as its address | S2, S8, S9, S22 |
| S10 stored callbacks, function-pointer fields, `CFn` | the 95 not covered by #1997 | #1997, S5 |
| S11 `nish.link` plumbing | real library builds | S1 |
| S12 `nish.cImports`, `c:` modules generated at build time | declarations that match the linked header | S1, S7, S9, S11, S19, S25 |
| S23 reviewed annotations for libc, zlib, sqlite, OpenSSL | `u8[]` and `null` straight to the common libraries | S12, S25 |
| S24 owned handles returned through a pointer argument | sqlite connections and statements from `sqlite3.h` | S9, S12, S22, S23, S25 |
| S13 C only through generated modules | no hand-written signature can drift | S6, S7, S8, S9, S12, S23, S24, S25 |
| S14 `--lib static\|shared`, panic hook, thread check | Nish as a library | — |
| S15 header coverage: enums, handles, structs | a C header for every nominal type | S14, S25 |
| S16 `--emit-rust` and cargo | Rust hosts; Rust static libraries in Nish | S11, S14, S15, S18, S19 |
| S17 cross-language LTO, measured | inlining across Nish/Rust/C | S16, WP94 |
| S18 `--emit-hpp` | C++ hosts | S15 |
| S19 C++ subset in c-import | C++ libraries | S9, S11, S25 |
| S26 callbacks and discriminated unions at an export | the rest of the C header, in C, C++ and Rust | S6, S10, S15, S16, S18 |
| S20 conformance on every CI target | the ABI on aarch64 and Apple arm64 | S5, S6, S7, S10, S13, S15, S16 |
| S21 typed wrapper layer and `--suggest` | `Result` errors, methods, factories | S9, S12, S16, S22, S24; S10 and S19 for their parts |
| S22 a child handle cannot outlive its parent | no C free of a parent before its child's | — |

## 9. Decisions for the owner

- **D1, the order against other work.** This note does not reorder WP66 S6
  (#1997). Every callback stage waits on it.
- **D2, how a by-value struct is spelled. Decided:** `ByValue<T>`, a
  global type beside `CPtr` and `CountedBy`. It is safe: a copy has no
  pointer to misuse. `nish:unsafe` keeps only what reads or writes through a
  raw `CPtr` (`readStruct`, `readCBytes`, `writeCBytes`). The rejected
  alternative was making a `declare class` parameter by value by default,
  with pointers spelled `Ref<T>`, which would have changed every compiling
  program's meaning.
- **D3, unions. Decided:** a C union is a regular discriminated union,
  narrowed by the tag field its header names (D11), and crossed by copy. An
  untagged union binds its pointer-free members as copying accessors; one
  holding a pointer is refused. `CPacked` and `CAligned<N>` stay as markers
  that only generated code writes. The rejected alternatives were a
  `CUnion` marker with every member readable, and refusing every untagged
  union.
- **D4, variadics. Decided:** a typed rest parameter, `...args: CVarArg[]`.
  `CVarArg` is a builtin the checker knows only in that position, not a
  general scalar union, which Nish refuses. S7 also refuses a fixed-arity
  declaration of a known variadic, a breaking change on 0.x that moves the
  minor. It closes the hole until S13, after which every declaration comes
  from a header that says `...`. The rejected alternative was fixed-arity
  instances listed in the overrides. Reviewed on 2026-12-22 and kept in full,
  as C globals with writes are (S8): no C function, variable or type a real
  header declares is dropped for the language's sake, and S13 and S22 carry
  the safety. What D11 does cost is directness: outside the four libraries S23
  annotates, a buffer the header does not size crosses by a copy or through
  a C function the package writes (S12).
- **D5, panic at an export. Decided:** a host hook, then abort.
  `nish_set_panic_hook` receives the message and runs before
  `nish_panic_claim` aborts; the arena is never reused. The rejected
  alternatives were abort with no hook, and `setjmp` recovery to an error
  code, which would leave the arena in an unknown state.
- **D6, `pkg-config`. Decided:** the root package's `pkgConfig` runs; a
  dependency's needs the root's grant, as `libraries` does today (NL3059). A
  name must be a plain package name, and the flags it prints are checked as
  `includeDirs` and `libraries` are. The rejected alternatives were a grant
  even for the root, and no `pkg-config` at all.
- **D7, Rust in CI and how cargo gets the helper. Decided:** stable rustc
  is installed in one CI job that runs only the S16 and S17 checks, and
  `--emit-cargo` generates the `build.rs` fragment; no crate is published.
  The rejected alternatives were a published `nish-build` crate, and rustc
  on every job.
- **D8, the C++ subset and its exception rule. Decided:** free functions,
  non-template classes and their non-virtual or virtual methods,
  constructors and destructors. Every shim catches everything and turns it
  into a `Result` error carrying `what()` (or a fixed message for a
  non-`std::exception`). The rejected alternatives were a `noexcept` shim
  that aborts, and free functions only.

- **D9, how a program reaches C. Decided:** only through `c:` modules the
  build generates from headers, with no escape hatch (S12, S13). A
  header-less symbol (a wasm32 host import, a runtime unit, a `.c` source)
  gets a header written for it. The generated modules are a per-target
  cache, not committed. The rejected alternatives were an escape in
  `nish:unsafe`, and hand-written declarations checked against a header when
  one is named.

- **D10, a child handle outliving its parent. Decided:** a compile-time
  rule, with no runtime fallback (S22). A program built from
  `tests/link/ffi_handle_lent`, with both classes owning a `CPtr`, returns a
  `VertexBuffer` from a function whose `using` closes the `Gpu` it was opened
  from, and the 0.55.0 seed compiles it. S22 ties a handle built from a lent
  handle to its lender and refuses every route by which it could outlive it:
  a return, a field, a collection, a capture, a wider `using`. The rejected
  alternatives were a deferred free through a shared table, as
  `sqlite3_close_v2` does, which protects only generated code and turns the
  misuse into a runtime error; and both, the table first and the rule later.
- **D11, where a fact about memory may come from. Decided:** only from the
  library's own header, or from the annotations Nish ships and reviews for
  libc, zlib, sqlite and OpenSSL (S23), never from the overrides file (S12).
  A memory fact is one that, if false, lets C read or write memory it should not: the
  count that bounds a pointer, who frees a pointer, whether a parameter may
  be NULL, how many elements an out pointer writes, which union member is
  live, whether a `char *` result ends in a NUL. Each is read from an
  annotation clang keeps in the AST: `_Nullable` and `_Nonnull`;
  `ownership_returns` and `ownership_takes`; `counted_by` and `sized_by`
  where the installed clang keeps them (clang 18.1 drops both on a
  parameter, with a warning); and `annotate("nish:…")`, which clang 18.1
  keeps on a parameter, field or function: `nish:count(n)`, `nish:size(n)`,
  `nish:out`, `nish:string`, `nish:string(n)`, `nish:strings`,
  `nish:keeps(ctx)`, `nish:tag(field, VALUE)`, `nish:apart(p)`,
  `nish:owns(T)`. clang's JSON
  dump leaves the text out, so c-import reads it from the text dump. An
  annotation counts in a header the library is built with: one on the
  system or `pkgConfig` include path, or a package header whose functions
  that package's own `nish.link.sources` define. One in a package header
  that declares a function defined elsewhere is an override by another name
  and is refused. Without the fact, the binding stays opaque: a pointer
  parameter is a non-null `CPtr`, so no Nish memory reaches it, a `char *`
  result is `CPtr | null`, and a union member holding a pointer is not
  bound. The overrides keep only names and wrapper shape (`allow`, `prefix`,
  `name`, `self`, `factory`, `errors`) and macro signatures, which clang
  checks. Refusing today's `buffer`, `nonnull`, `nullable` and `owned` keys
  is breaking on 0.x and moves the minor; `runtime/gfx/nish-gfx.h` gains
  the annotations. The rejected alternatives were trusting the overrides,
  as today, and a checked override behind a per-package grant. This does
  not make a C library safe: Nish still runs the library's code. It means
  no one but the library's author, and Nish's own review for those four
  libraries, is trusted about its memory. The owner added the second source
  on 2026-12-23, because their headers carry no annotation and every project
  would otherwise repeat the same C functions or take a copy.

## 10. Security

Every stage that widens what a package may do lands with its
`docs/security/` record in the same pull request (CLAUDE.md, "Attacker-facing
code ships with its security record").

- **S1 and S11 run tools on package input.** `-I`, `-D`, `pkg-config` and
  clang's include search read files the package names. Under SC-35 (fail
  closed), an unknown key or a path outside the package is a grant, asked of
  the root package. `rpath` outside `$ORIGIN` is a grant. Record:
  `docs/security/package-link.md`.
- **S12 parses headers at build time, and S13 closes the declaration gap.**
  clang only preprocesses and parses; nothing in a header runs. A
  dependency's `cImports` is a grant asked of the root package. S13's row
  states "a C symbol is bound only by a generated module" and cites the
  `tests/link` negative that fails without the refusal, and the cache test
  that fails when an edited cache file is read. Record:
  `docs/security/c-import.md`.
- **S12 takes memory facts only from the header, or from S23's reviewed
  annotations (D11).** Its row states "no
  count, ownership, nullability, out extent, union tag or NUL-terminated
  result is read from an overrides file" and cites a `tests/link` negative
  per refused key, and one for a memory annotation in a package header
  whose function the package does not define. What D11 leaves open is
  recorded as an open finding: an opaque `CPtr` parameter of an unannotated
  function may be freed by that function, and Nish cannot know it, so two
  such calls on one pointer are a double free no check sees. Record:
  `docs/security/c-import.md`.
- **S23 makes Nish a source of memory facts.** A wrong annotation is a buffer
  overflow in every program that calls the function, so each has a row naming
  the documentation it rests on, and a check that fails when a file in
  `runtime/c-annotations/` and the record disagree. A package cannot add to
  the set. Record: a new `docs/security/c-annotations.md`.
- **S24 makes Nish the source of ownership facts.** A function wrongly
  reviewed as leaving a handle open is a double free or a use after free. Its
  row states "a handle type of Nish's annotations is taken only by functions
  Nish reviewed" and cites the check that fails when one is bound without a
  prototype in the file. Records:
  `docs/security/c-annotations.md`, and `docs/security/c-import.md` for the
  annotation in any other header, which is trusted as `ownership_takes` is.
- **S9 writes C that the build compiles.** The companion file is generated
  from the header and the overrides; a macro body never runs at generation
  time. It is source the user reviews, like the module. Record:
  `docs/security/c-import.md`.
- **S14's panic hook is host code that runs after an invariant broke.** It
  receives only the message. The arena is not reused after it returns. Record:
  a new row in `docs/security/c-import.md`, or a new `ffi-export` record if
  the owner prefers.
- **S16 and S19 compile and run another language's build.** cargo and
  `clang++` run only through `nish.link` keys the root package grants.
  Nothing runs at `c-import` time but clang.
- **S22 closes a use after free in today's handle rules.** Its row states
  "a child handle is never closed after the handle it was opened from" and
  cites a `tests/link` negative per refused route. Record:
  `docs/security/c-import.md`.
- **S21's wrapper is generated code.** It calls only the S12 mirror, so it
  adds no declaration of C, and its child factories take their parent lent,
  so S22's rule covers them. Every memory fact it relies on is the
  header's or S23's (D11). `--suggest` never writes the overrides file the
  build reads. Record: `docs/security/c-import.md`.
- **S7 closes undefined behaviour.** Its record row states the property
  ("a variadic C function is reached only through a variadic call") and the
  `tests/link` negative that fails without the refusal.

## 11. S8: where a C global enters the compiler

Built. `declare const name: T` and `declare let name: T` parse to their own
node, and the C variable has its own side table, `cGlobals` in
`src/checker/program.ts`, so no reader of `nodeConstants` can take one for a
folded value.

| Step | Where | What it does |
| --- | --- | --- |
| Parse both forms, marked foreign | `src/syntax/parser.ts`, `DeclareVar` | `declare const enum` keeps its own path |
| Collect and judge the declaration | `src/checker/declarations.ts`, `checkCGlobal` | the type, wasm32, `string`, `errno`, the initialiser, an `export` of a struct |
| Read `x`; accept `x = e`, `x op= e`, `x++` | `src/checker/expressions.ts` | each access is recorded against the variable, and nothing narrows; a write to a `declare const` or through an import is refused |
| Refuse a write in a program with threads | `src/features/module-storage/c-global-rules.ts`, `refuseCGlobals`, called from `src/driver/compilation.ts` | over the recorded writes, once every body is checked |
| Refuse two types, or a function, for one symbol | `src/features/module-storage/c-global-rules.ts` | the linker has one symbol of a name across modules, so a private function of a module that names no such variable is allowed, except under `--no-strict-exports`, which makes none private |
| Declare `@x = external global T`, load and store it | `src/features/module-storage/c-globals.ts`, dispatched from `src/codegen/emit.ts` | never `constant`, and no attribute |
| Charge `ffi`, and count each access as a memory effect | `src/analysis/attributes.ts` | a function that reads a C variable is not pure |
| Bind an `extern` variable | `src/tools/c-import/c-import.ts` | and list, with the reason, one it does not bind |

The threads refusal is in the driver rather than a checker flag, as this
section first had it: a module checked later may be the one that imports
`nish/threads`, so no single module's check knows the answer.

`errno` stays refused. It is a macro over a thread-local accessor, so there is
no symbol to link, and `cErrno()` is its spelling: `declare let errno` is
NL2921 (`ffi_global_errno`, `reject_ffi_errno_let`), and `declare var errno` is still the parser's
refusal (`reject_ffi_errno_global`).

A `declare class` with fields names the struct itself, and `readStruct` copies
it. `runtime/nish.d.ts` types that parameter `CPtr`, so the variable is written
`Point & CPtr` and `tsc` accepts the call too. The parser takes an intersection
in a C variable alone, and `checkCGlobal` takes only that pair.

## 12. S22, as built

The rule is `handleTies` in `src/features/handles/ties.ts`, a pass after
`handleFindings` that returns at once for a program with no handle class.

- **A call is read by what it is lent.** A handle a `new` or a factory gives is
  tied to every handle argument it borrows, and to every handle whose pointer
  is among the arguments. No callee's body is read, so the answer does not
  depend on the order modules or functions are checked, and a recursive factory
  needs no fixpoint. The cost is that a call whose child keeps nothing of a
  lent handle is tied to it all the same.
- **The new refusals are the return and the field** (NL2939). A collection, a
  capture and a wider `using` were refused by the earlier handle rules, and
  `reject_handle_tie_array`, `_capture` and `_wider` pin that.
- **An owner tied to the lender may take the child.** A class whose constructor
  is lent a parent and opens a child from it into its own field is itself tied
  to that parent at its `new`, so nothing escapes.
- **An object that may hold a pointer carries the tie.** Lending a handle beside
  an object ties that object to the handle, and a handle opened from the object
  inherits it. Objects a body names together (an alias, a field, an element)
  are one group, and so are all parameters and `this`, since any of them may
  be another: a `using` opened from one parameter after the block of a handle
  that was lent beside a second is refused, though the two are unrelated at
  every call. What a type can hold is read from its declaration; an
  interface, a union or a function counts as able to hold a pointer, even an
  interface of plain numbers. A handle that keeps an object in a field is in
  that object's group, since the handle may outlive what fills the object in.
- **A `using` is checked as well as a `return`.** One opened from an object a
  closed handle filled in is refused: the lender's block has ended, or the
  object was declared outside the loop that opens the lender. The loop case
  also refuses a program that refills the object on every pass before it opens
  from it; declaring the object inside the loop is the way out. A lender that
  keeps such an object in a field is refused the same way: `gpu.submit(frame)`
  in a loop that opens each `frame` from `gpu` may have left the last frame's
  pointer in what `gpu` keeps. A lender that keeps only its native pointers,
  numbers and strings is not.
- **The object route stops at the function.** A helper that returns a struct
  filled in from its own `using` is not refused, since no callee's body is read
  and a struct's type says nothing of whose pointer it holds. A constructor that
  leaves its own pointer in an object it is given is the same case: tying every
  argument to the handle it opens would refuse one descriptor reused by a loop.

### S12: the header states the memory facts

The overrides file holds `header`, `allow` and `macros`, and any `"functions"`
key is refused. `annotations.ts` reads the facts from the header's own
attributes.

Three choices the plan left open:

- **The module stays an exact mirror.** `nish:out` is checked and keeps its
  out class, and `nish:string(n)` binds a counted `readonly u8[]`. Turning
  the first into a result and the second into one `string` is the wrapper
  layer's (S21), as are the `prefix` and `name` keys.
- **Words of later stages are refused, not skipped**: `nish:strings`,
  `nish:keeps`, `nish:owns`, `nish:apart`, `nish:size(64)` and
  `nish:size(*n)`.
- **A parameter with no annotation is never null**, and a result with none
  may be, so a library that takes `NULL` needs its `_Nullable`.

The survey of §3.1, run again with S12's compiler. None of the eleven library
headers carries an annotation, so a shape whose memory the C type does not
state is now opaque (D11): a pointer to a number or to a pointer is a `CPtr`,
where it was an out class, and a `const char *` result is a `CPtr | null`,
where it was a copied `string`. What the library headers
bind and leave out does not move; typed falls and untyped positions rise. More calls are at
C's cost, because the copy of a `const char *` result is gone until a header
asks for it with `nish:string`. The survey now also lists the functions it
counts as not typed, under "Bound opaque: needs annotation", and the last
column counts them:

| Header | Bound | Typed | Untyped positions | At C's cost | Not bound | Bound opaque |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| `zlib.h` | 80 | 54 | 43 | 79 | 10 | 26 |
| `png.h` | 240 | 5 | 512 | 228 | 57 | 235 |
| `sqlite3.h` | 288 | 58 | 424 | 244 | 22 | 230 |
| `expat.h` | 68 | 29 | 47 | 40 | 7 | 39 |
| `lzma.h` | 107 | 52 | 93 | 107 | 22 | 55 |
| `pcre2.h` | 210 | 93 | 225 | 198 | 134 | 117 |
| `yaml.h` | 48 | 31 | 27 | 46 | 21 | 17 |
| `ncurses.h` | 452 | 356 | 120 | 446 | 211 | 96 |
| `openssl/sha.h` | 23 | 5 | 28 | 23 | 4 | 18 |
| `openssl/evp.h` | 734 | 8 | 1343 | 659 | 138 | 726 |
| `sqlite/sqlite3.h` (vendored) | 297 | 61 | 437 | 251 | 22 | 236 |
| `tests/c-import/survey.h` (fixture) | 33 | 27 | 8 | 30 | 5 | 6 |
