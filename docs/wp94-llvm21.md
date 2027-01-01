# WP94: LLVM 21 in place of 18

**Status: S1, the trial lane and the probe.** CI and the releases still use
LLVM 18. Plan: `.claude/plans/wp94-llvm21.plan.md` (issue
[#2465](https://github.com/amritk/nish/issues/2465)).

[`llvm-next.yml`](../.github/workflows/llvm-next.yml) runs the whole suite on
Ubuntu 26.04 with that release's own LLVM 21, weekly and on demand. It blocks
nothing. `node scripts/llvm-probe.mjs --clang clang-21` prints what one clang
disagrees with in the compiler.

## What to know first

**Under LLVM 21, arm64 code from nish has no BTI landing pads and no signed
return addresses, and nothing says so.** `src/codegen/target.ts` asks for both
with the module flags `branch-target-enforcement` and `sign-return-address`.
LLVM 18 reads those flags; LLVM 21 reads attributes on each function instead,
which clang 21 writes and nish does not. The same nish IR through `llc` gives
four hint instructions under 18 and none under 21, on Linux, macOS and Android
arm64. The linked file still says it has BTI, so on a machine that enforces it
the first indirect call into nish code dies with SIGILL: this is why the
`cross_link` programs fail. x86-64's `endbr64` is not affected.

`docs/INSTALL.md` recommends LLVM 18 but takes any clang, so a person who links
arm64 programs with clang 21 today already gets this. The security record has
the gap as [RT-66](security/runtime.md), for Android alone; under LLVM 21 it is
also Linux and macOS on arm64.

The spelling to use is `"branch-target-enforcement"="true"`: with it 18 and 21
both give the four instructions. The bare `"branch-target-enforcement"` that
clang 21 prints is refused by LLVM 18's verifier. `examples/hello.ts` built for
arm64 Linux shows both halves: under 21 nish's own IR dies with SIGILL in
`qemu-aarch64`, and the same IR with that attribute,
`"sign-return-address"="non-leaf"` and `"sign-return-address-key"="a_key"` on
its functions prints its line. With them it also runs under 18.

## The run

| | |
| --- | --- |
| Lane and probe | [run 53035229715](https://github.com/amritk/nish/actions/runs/53035229715), at `a27e883766f216c9f64e15af7a1daee0717cab7e` |
| Based on `main` at | `118895ce6b51eab3ecd8b090f8d59e190bfb583a` |
| x64 images | `ubuntu26 20261220.41.1`, all nine shards and the probe |
| arm64 image (probe only) | `ubuntu26-arm64 20261213.214.1` |
| clang-21 | `1:21.1.8-6ubuntu1` on both, from Ubuntu's `resolute/universe` |
| clang-18, for the probe's comparison | 18.1.8 (20ubuntu8), from the same archive |
| Result | 149 checks fail, all of them because of LLVM 21; shard 5 is green |

GitHub offers both `ubuntu-26.04` and `ubuntu-26.04-arm`. The nine shards ran on
x64 only, so an arm64 host's own suite has not been run on LLVM 21.

An earlier run,
[53027306998](https://github.com/amritk/nish/actions/runs/53027306998) at
`a08e55c24bd29277f1b0aa1adf4c896b07b16844`, separates LLVM 21 from the lane's
own mistakes. It had no plain-named `llvm-size`, `llvm-profdata`,
`llvm-dwarfdump` or `llvm-readelf`, and 147 checks failed. With the tools there:

- One failure went away: the `hardening` check of a debug link. The lane caused
  it, not LLVM 21.
- Five skipped checks ran. The two on debug information, the profile-guided one
  and the size of `runtime/page-libc.c` pass. The fifth, the threaded wasm32
  runtime's sizes, fails for three units, which are in the table below.
- The other 146 failures are the same in both runs.

## The failing checks

A *pinned* check compares a measurement with a recorded number, and S3 records
the new one. A *code* check needs a change that passes under 18 and 21, in S2.
Each section name is the one `node tests/run.js <section>` takes, or the words
the check's name starts with.

| Section | Failing | Kind | Cause | File to change |
| --- | --: | --- | --- | --- |
| `cross_link` | 3 | code | arm64 functions lose BTI and return-address signing ([above](#what-to-know-first)) | `src/codegen/target.ts`, `src/codegen/emit.ts`, `src/features/async/emit.ts`, `scripts/build.sh` ([below](#the-arm64-attributes)) |
| `runtime-region.c`, compact-class range, compact header, debug arena, `runtime-parallel`, `layout`, `-Werror` and `-pedantic` C drivers, `nish_f64_format`, runtime compiled warning-free, `-DNISH_THREADS` | 77 | code | One line: clang 21 warns that a 200-byte array is initialised with a 201-byte string (`-Wunterminated-string-initialization`), and these compile with `-Werror` | `runtime/runtime-text.c` (line 975) |
| `arrays.ts` at its edges, `arrays.ts` refuses | 2 | code | They run the program one of those C drivers failed to build | the same line |
| `abi-conformance` | 6 | code | On arm64, clang 21 passes a pointer-sized struct that holds a pointer as `ptr`; nish writes `i64` | `src/codegen/c-abi.ts` |
| `ffi_c_layout_registers` | 1 | code | With the SSE registers full, clang 21 passes a struct whose one SSE half follows eight bytes of padding whole, on the stack (`byval`); 18 passed a plain `double` or `float`. nish follows 18, so it reads wrong values | `src/codegen/c-abi.ts` (`classifySysvArgument`), and the case's `.ll` and `.out` |
| `c-symbols` | 5 | code | LLVM 21 knows two more library functions, `reallocarray` and `sincosl`, on all five triples | `src/capabilities/c-symbols.ts` |
| `ct_asm`, `p256NonceKeyExposed$` | 2 | code | The reader, not a leak: the branch tests lengths and offsets only. 21 computes the test in one-byte registers, and the reader keeps the old secret taint of the rest of the register | `tests/ct-asm.js` |
| `ct_asm`, `nish_chacha20_xor` | 2 | code | The reader, not a leak: the branch and the addresses use the length, the pointers and the byte counter. 21 keeps them on a stack frame aligned with `andq $-32, %rsp`, after which the reader takes any reload for a secret | `tests/ct-asm.js` |
| `const_table_load` | 1 | code | Still one load; the `getelementptr` now says `nuw` and the pattern does not allow it | `tests/suite/runtime.js` |
| `c-import` | 1 | code | clang 21's AST dump leaves `btf_type_tag` out of a type, so the importer refuses the header for its raw pointer instead | `tests/c-import/cxx-hostile.ts.expected`, or a spelling in `cxx-hostile.hpp` that 21 still prints |
| `page-jolt` | 1 | code | The page's own `std::lock_guard` and `std::unique_lock` clash with the ones libc++ 21 declares | `examples/jolt-page/one-thread/mutex` |
| `tls`, `quic`: the wipes survive `opt -O2` | 3 | pinned | 21 joins two paths that make the same calls, so a path is counted once ([below](#the-wipes)) | `tests/wipes/` |
| `runtime*.c`: `.text*` at `-Oz` | 9 | pinned | Sizes ([below](#the-sizes)) | `tests/runtime-budgets.js`, `docs/wp7-runtime.md` |
| `runtime-*.c` for wasm32 with threads: `CODE` at `-Oz` | 3 | pinned | Sizes ([below](#the-sizes)) | `tests/runtime-budgets.js`, `docs/wp7-runtime.md` |
| `wasm-size` | 17 | pinned | Sizes and digests | `tests/runtime-budgets.js` |
| `host-import` | 3 | pinned | The same digests | `tests/runtime-budgets.js` |
| `gfx-demos` | 12 | pinned | The six demos build smaller | `demos/`, by `node examples/gfx/demos/build.mjs` |
| `instructions` | 1 | pinned | Counts ([below](#the-instruction-counts)) | `bench/instructions.json` |

Both `ct_asm` causes were tested by editing 21's assembly. Clearing the three
registers before their one-byte writes makes `p256.ts` pass, and removing the
`andq` makes `nish_chacha20_xor` pass. A fix to the reader needs a hand-written leak of
each shape that it must still refuse.

### The arm64 attributes

The three attributes belong beside `"probe-stack"` in `HARDENING_ATTRS`
(`src/codegen/target.ts`), and must be on every definition nish emits:

- `src/codegen/emit.ts` sets `definitionAttrs` alone for a native build, which
  misses the definitions written as raw text. Of 14,398 definitions in the
  `tests/cases/` corpus on arm64 Linux it misses 151: `@nish.hash.seed` (70),
  `@nish.int.hash.seed` (38), `@nish.ffi.nul` (18), the C callback entries
  `@<name>.cb.entry` (17) and `@nish.ffi.str` (8). C calls the callback entries
  through a pointer, so each needs its landing pad. Setting `rawAttrs` too
  reaches them all.
- `src/features/async/emit.ts` writes the constant into its driver's text. If S2
  makes the attributes arm64's alone, the constant becomes a function of the
  target, and this file changes with it.
- `scripts/build.sh` gives Android's C units `-mbranch-protection=pac-ret` and
  not `standard`, because nish's own functions have no landing pad there. With
  the attributes that reason goes, and RT-66 can close.

Tried in a scratch copy of the compiler with the constant extended and `rawAttrs`
set: about 1,500 cases compiled for each of arm64 Linux, macOS and Android, no
definition was without `"branch-target-enforcement"`, and `llvm-as` 18 read every
module. Through `llc -O2`, `c_callback` gives 13 hint instructions under both
LLVMs, where today's compiler gives 13 under 18 and none under 21.
`async_spawn_shared` gives 35 under 18 and 21 under 21: the 14 that 21 leaves out
are landing pads of functions local to the module. Not tried: running
those programs, `cross_link` or any other section with that compiler, and what
the attributes do to x86-64 output.

### The wipes

No wipe is lost. Where the two arms of an `if` make the same calls on different
fields (`readTraffic384` or `readTraffic256`), 21 makes one path that selects the
field, so a count that added both arms falls. This is read from the IR of
`keepRead` and `updateWriteKeys`; for `afterTls` it is inferred from its counts.

| Function | 18 | 21 |
| --- | --: | --: |
| `TlsTcpServer.close` | 717 | 685 |
| `TlsRecordServer.advance` | 775 | 711 |
| `TlsRecordClient.advance` | 1196 | 1132 |
| `QuicConnection.updateWriteKeys` | 24 | 14 |
| `QuicConnection.afterTls` | 242 | 220 |
| `QuicConnection.applyPhase` | 26 | 16 |
| `QuicConnection.openPacket` | 406 | 374 |

### The sizes

| Unit, `.text*` at `-Oz` | Budget | 21 |
| --- | --: | --: |
| `runtime-chacha20.c` | 3840 | 4331 |
| `runtime.c` | 2980 | 3007 |
| `runtime.c -DNISH_THREADS=1` | 3185 | 3191 |
| `runtime.c -DNISH_ARENA_RANGE=1` | 3581 | 3619 |
| `runtime.c -DNISH_ARENA_RANGE=1 -DNISH_THREADS=1` | 3802 | 3812 |
| `runtime-text.c` | 2304 | 2325 |
| `runtime-text.c -DNISH_THREADS=1` | 2304 | 2339 |
| `runtime-os.c` | 6144 | 6167 |
| `runtime-bytes.c` | 5504 | 5512 |

`runtime-chacha20.c` is 491 bytes over; the other eight by 6 to 38.

| Unit, `CODE` for wasm32 with threads at `-Oz` | Budget | 21 |
| --- | --: | --: |
| `runtime-wasm.c` | 3464 | 3504 |
| `runtime-parallel.c` | 1828 | 1869 |
| `runtime-cross.c` | 1936 | 1969 |

### The instruction counts

46 rows rise past their tolerance and fail. The largest are `std-ui-app` (+11.6%), `std-router`
(+10.9%), `std-ui-layout` (+9.2%), `std-case` (+8.0%), `std-ui-node` (+6.9%),
`std-net-protobuf` (+5.1%), `std-signals` (+4.4%) and `std-yaml-json` (+4.2%).
Others fall, the most `std-net-qpack` (-33.1%), `sieve` (-27.3%),
`std-net-http2-client` (-18.3%), `result` (-17.6%) and `fib` (-17.3%). The rises
are the compiler's, not a change in `std/`, but each still needs a `raises`
entry with a reason.

### The checked array loop

WP4's `arr_sum` checks all pass under 21, and its answer is 18's: `opt -O2`
vectorises the loop only once it is inlined into `main` and the bounds check
folds away. 21 does not vectorise `cf_sum_loop_checked` either.

## What did not run

81 checks were skipped, none for want of an LLVM tool. They need what the runner
does not have: graphics libraries, a way to run an AArch64 binary directly,
unprivileged user namespaces, macOS, `h2load`. A few belong to another job of
`ci.yml` or to `--slow`. So the NEON and ARMv8 paths of `simd` have not run on 21.

These files look a tool up as `-18` and then by its plain name, or the other way
round. S2 replaces each: `scripts/check-hardening.mjs`, `tests/gfx.js`, and
`bench.js`, `cli.js`, `link.js`, `net.js`, `runtime.js`, `simd.js` and
`sqlite.js` in `tests/suite/`. `scripts/check-hardening.mjs` can also fall back to
GNU `readelf`, whose output it misreads: it takes the `(4)` in
`__stack_chk_fail@GLIBC_2.4 (4)` for the name and reports the import missing.

## The probe

The x64 and arm64 reports are the same. Under LLVM 18 every layout matches, no
module is refused, no library name is unreserved and the wasm default features
are `+mutable-globals` and `+sign-ext`.

Under LLVM 21:

- **Layouts.** All x86-64 layouts match. The differing ones are:

  | Triple | nish | clang 21 |
  | --- | --- | --- |
  | `aarch64-unknown-linux-gnu`, `aarch64-linux-android` | `e-m:e-i8:8:32-i16:16:32-i64:64-i128:128-n32:64-S128` | `e-m:e-p270:32:32-p271:32:32-p272:64:64-i8:8:32-i16:16:32-i64:64-i128:128-n32:64-S128-Fn32` |
  | `aarch64-apple-darwin` | `e-m:o-i64:64-i128:128-n32:64-S128` | `e-m:o-p270:32:32-p271:32:32-p272:64:64-i64:64-i128:128-n32:64-S128-Fn32` |
  | `wasm32-unknown-unknown`, `wasm32-wasi` | `e-m:e-p:32:32-p10:8:8-p20:8:8-i64:64-n32:64-S128-ni:1:10:20` | `e-m:e-p:32:32-p10:8:8-p20:8:8-i64:64-i128:128-n32:64-S128-ni:1:10:20` |

- **Module flags.** nish writes no flag that clang 21 gives another value. On
  every arm64 triple clang now also writes `branch-target-enforcement` and
  `sign-return-address` on each function, which is the change at the top of this
  page. On Windows clang now writes `Debug Info Version`, and on x86-64 Android
  its `frame-pointer` goes from 2 to 1; nish writes neither flag.
- **IR.** `llvm-as` 21 reads every module of the sample: 118 programs from the
  seed and 120 from `build/nish`. The seed does not compile `ffi_errno` and
  `ffi_variadic`, under either LLVM.
- **Library functions.** `reallocarray` and `sincosl` are not reserved, on all
  five triples.
- **wasm.** clang 21 warns about none of `wasm32-wasi`, `wasm32-wasip1` and
  `wasm32-unknown-unknown`. Its default features gain `+bulk-memory`,
  `+bulk-memory-opt`, `+call-indirect-overlong`, `+multivalue`,
  `+nontrapping-fptoint` and `+reference-types`.
