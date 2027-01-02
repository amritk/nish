#!/usr/bin/env bash
# Build an Nish .ll module (plus optional C sources) into a native binary.
#
#   scripts/build.sh <module.ll> [more .ll/.c files...] -o <out> [--profile debug|speed|size|wasm|wasm-host|wasi|napi] [--lib static|shared]
#
# The C runtime is eighteen translation units and is named as one: an input
# <dir>/runtime.c also compiles <dir>/runtime-text.c, the strings and the digits
# of numbers, <dir>/runtime-os.c, the half that wraps the
# system calls (files, directories, subprocesses, the environment, the clock),
# <dir>/runtime-parallel.c, the half that divides a range of work across
# threads, <dir>/runtime-cross.c, the copies that carry a string or an array
# from one thread's arena to another's, <dir>/runtime-host.c, the wall clock, entropy, file times and
# signals, <dir>/runtime-net.c, the sockets of `nish:net`,
# <dir>/runtime-uring.c, the io_uring rings that will hold them past RLIMIT_NOFILE,
# <dir>/runtime-simd.c, the byte searches that read a vector at a time and
# the SSE4.1 rounding of `Math.floor` and its kin,
# <dir>/runtime-aes.c, AES-GCM on the CPU's AES instructions,
# <dir>/runtime-sha256.c, SHA-256 on the CPU's SHA instructions,
# <dir>/runtime-chacha20.c, ChaCha20's keystream on AVX2 or NEON vectors,
# <dir>/runtime-checksum.c, CRC-32 on its carry-less multiply or CRC instructions
#   and Adler-32 on SSSE3 or NEON,
# <dir>/runtime-term.c, stdin and the terminal of `nish:term`,
# <dir>/runtime-bytes.c, the byte-class runs of `nish/bytes`,
# <dir>/runtime-sandbox.c, the confinement `--sandbox` applies,
# <dir>/runtime-shm.c, the shared-memory regions of `nish/sync/shm`, and
# <dir>/runtime-region.c, the arenas a program makes and frees one at a time, and,
# only for a program whose IR declares one of its functions,
# <dir>/runtime-async.c, the executor `spawn` and `nish:async`'s waits park tasks on, and
# <dir>/runtime-keychain.c, the macOS trust settings of `nish/crypto/pki-roots`. Each of those
# files says why they are compiled and measured apart.
#
# Profiles:
#   debug  clang defaults: no optimisation, symbols kept. The "before" number.
#   speed  -O3 + LTO + section GC + strip. Rust `--release` equivalent. With
#          lld, LTO code generation runs on every core.
#   size   -Oz + LTO + section GC + strip + no unwind tables. Rust
#          `opt-level="z"`, `panic="abort"`, `strip=true` equivalent.
#   wasm   wasm32 freestanding module exporting every non-internal function
#          (when the program asks its host for the hash key of a Map or Set,
#          the runtime's are the five that wasm-host exports);
#          load it from Node. Add runtime/runtime-wasm.c to the inputs when a
#          function uses arrays (the arena and the array cold paths, no libc);
#          strings and I/O still need a WASI runtime and are not available.
#   wasm-host  the wasm profile's module for a page (WP50 stage 1): the same
#          inputs, linked with an explicit export list instead of exporting
#          everything -- the program's own exported functions, never those of
#          a package or `nish/` module it imports, `memory`, and,
#          when runtime-wasm.c is linked or an input carries a
#          `; nish.arena` line, the arena entry points the
#          `--emit-dts` loader calls (nish_arena_mark, nish_arena_release,
#          nish_alloc_array, nish_reset_arena, nish_free_arena). The stack is
#          a fixed 64 KiB (-z stack-size=65536). Runs `wasm-opt -Oz
#          --strip-target-features` (-O2 under --opt speed) on the module
#          when wasm-opt (binaryen) is on PATH; the build line says whether
#          it ran. NISH_WASM_OPT=0
#          links without it even when it is installed (clang's own wasm-opt
#          call too): the module a machine without binaryen builds, which
#          the size guard measures. Three flags take this profile alone, and
#          any other refuses them with exit 2:
#            --memory <MiB>       memory fixed at <MiB> MiB (1 to 4096), the
#                                 initial size and the maximum both, so it
#                                 never grows and `memory.buffer` is one
#                                 ArrayBuffer for the module's life; an arena
#                                 that runs out traps. Without it (the
#                                 default) the memory starts at what the
#                                 module needs and grows on demand, as under
#                                 the wasm profile.
#            --memories 1|2       the module's memories (WP59). 2 keeps the
#                                 arena in memory 0, which the page never
#                                 sees, and exports memory 1 as `memory`; 1
#                                 is the one exported memory, for Safari.
#                                 Without it, NISH_WASM_MEMORIES; with
#                                 neither, 2 under wasm-host without
#                                 --threads and 1 otherwise, as nish
#                                 compiles a wasm32 module by default.
#                                 Compile with the same count.
#            --exchange <MiB>     the exchange area of memory 1 (1 to 4095,
#                                 default 1 MiB): the page's window that
#                                 strings, arrays and results cross through.
#                                 Takes a two-memory link alone (WP59).
#            --inline <file.mjs>  also write <file.mjs>, an ES module whose
#                                 `export const bytes = new Uint8Array([...])`
#                                 holds the .wasm's bytes, so a page loads the
#                                 module with `loadSync(bytes)` and no fetch.
#   wasi   wasm32-wasi command module: runtime.c linked against wasi-libc, so
#          string programs run under any WASI host (`_start` runs `main`;
#          `node examples/wasi-host.mjs app.wasm args...`). Needs a WASI
#          sysroot: WASI_SYSROOT=<dir>, or /usr/lib/wasi-sysroot,
#          /opt/wasi-sdk/share/wasi-sysroot, /usr/share/wasi-sysroot.
#   napi   Node addon (<out>.node): the speed flags plus -shared -fPIC, built
#          against the Node headers next to `node` (override: NODE_INCLUDE=<dir
#          containing node_api.h>). Inputs: <modules.ll> runtime/runtime.c and
#          the shim from `nish --emit-napi`.
#
# Profile-guided optimisation (WP9), for the speed, size and napi profiles:
#   --pgo-generate         instrumented build (-fprofile-generate); running the
#                          binary writes default_*.profraw into the current
#                          directory (or $LLVM_PROFILE_FILE)
#   --pgo-use <profdata>   optimise with a merged profile (-fprofile-use=<file>)
# Recipe:
#   scripts/build.sh app.ll runtime/runtime.c -o app.instr --profile speed --pgo-generate
#   ./app.instr <typical input>            # one or more training runs
#   llvm-profdata merge -o app.profdata default_*.profraw
#   scripts/build.sh app.ll runtime/runtime.c -o app --profile speed --pgo-use app.profdata
# The instrumented link needs the compiler-rt profile runtime (Ubuntu:
# libclang-rt-<ver>-dev; it ships with Apple clang and Homebrew llvm).
# docs/wp9-optimisation.md reports what PGO buys on the benchmark suite.
#
# Library (WP99 S14): `--lib static` writes <out> as an archive (.a) and `--lib
# shared` as a shared object (.so, or a .dylib on macOS), for a C program to
# link. Every input is compiled to native position-independent code, joined
# into one object, and every symbol is made local except the program's exports
# and the nish_* names runtime/nish.h declares, so nothing else of the runtime,
# a package or a --link-source file can clash with the host's own names.
#   --lib-exports <file>   the exports, one symbol a line; `nish --link --lib`
#                          writes it. Without it, every external function of
#                          the .ll inputs is an export.
# Native speed, size and debug profiles only, not Windows, with runtime.c among
# the inputs. There is no LTO: the host's linker need not be LLVM's. A static
# library's host links -lm, -pthread, each --link-lib and, for a C++
# --link-source, the C++ standard library itself
# (docs/guide/using-nish/building-a-library.md).
#
# Threads (WP20 T0): `--threads` compiles every input with -DNISH_THREADS, which
# makes the arena and the RNG seed in runtime/runtime.c thread-local. Pass it
# exactly when the IR was compiled with `nish --threads` (`nish --threads
# --link` does it for you): compiled modules reference `@nish_arena` as a
# thread-local global, and ELF will not link that against a non-TLS definition,
# so a half-threaded build fails at the link rather than at run time.
#
# Debug arena: `--debug-arena` compiles the runtime with -DNISH_ARENA_DEBUG, so
# every arena block gets pages of its own, never reused, and a release turns
# them PROT_NONE: a stale reference past its scope faults at the read and the
# runtime names it (docs/security/runtime.md, "The debug arena"). The IR is the
# same either way; `nish --debug-arena` passes it through. Native profiles only.
#
# Compact-class range (WP48 stage 1): `--arena-range` compiles the runtime with
# -DNISH_ARENA_RANGE, which carves arena chunks of 2 MiB or less from one
# 15 GiB reservation (at [1 GiB, 16 GiB) on Linux) so a compact class's 32-bit
# reference can name them. There is no user flag: nish passes it when the
# program has a compact class (docs/wp48-ref32-classes.md). Native profiles only.
#
# Debug info (WP10): `-g` compiles every input with -g and skips the strip
# step of the speed/size/napi profiles, so the DWARF that `nish -g`
# put in the .ll (line table, variables) reaches the binary. `nish
# --link -g` passes it through automatically. On the wasm, wasm-host and
# wasi profiles it drops -Wl,--strip-all and links objects compiled with
# -c, so clang's own wasm-opt run (which drops the `name` section) never
# happens; the module keeps its `name` section and DWARF, and wasm-host's
# own wasm-opt pass runs with -g (#3176).
#
# Build id: every native ELF binary carries an NT_GNU_BUILD_ID note
# (--build-id=sha1). A -g link hashes other bytes than a plain one, so strip
# the -g build to pair a binary with its debug file (docs/guide/using-nish/cli.md).
#
# CPU level (WP38 S2): `--cpu x86-64-v3` compiles and links every input --
# the module, the runtime and any other C -- with -march=x86-64-v3
# -ffp-contract=off, so the code generator may use AVX2, BMI2 and the other
# v3 instructions and still forms no fused multiply-add the IR did not write.
# It is the one native level taken; any other value is refused with exit 2, and
# so are the wasm, wasm-host and wasi profiles, which are not x86-64. A binary
# built with it stops with SIGILL on a CPU without AVX2. `nish --link --cpu
# x86-64-v3` passes it through.
#
# Wasm link modes, for the wasm, wasm-host and wasi profiles only (any other
# profile refuses both with exit 2; a native build picks --profile speed or
# size instead). Both are off by default, and a build without them is the
# same bytes as one before they existed:
#   --opt speed     compile at -O2 with -flto and link with -Wl,--lto-O2
#                   (clang's wasm driver passes wasm-ld no LTO level of its
#                   own), instead of -Oz without LTO; wasm-host's wasm-opt
#                   pass runs at -O2. Larger and faster
#                   (bench/wasm-host-json/run.mjs times both and prints the
#                   sizes). A page's own C takes LTO too, so a short
#                   function inlines into its Nish caller. SQLite, under wasi,
#                   compiles at -O2 without LTO. `--opt size` is the default,
#                   spelled out.
#   --cpu simd128   compile every C input with -msimd128, so the runtime's
#                   byte scans (runtime-bytes.c, runtime-simd.c) take their
#                   wasm SIMD paths and clang may vectorise the rest; wasm-opt
#                   runs with --enable-simd. The module then needs a host with
#                   wasm SIMD: current Chrome, Firefox and Node, Safari 16.4
#                   and later; an older one refuses to compile it. --threads
#                   already compiles with -msimd128, so with --threads this
#                   flag changes nothing.
#
# Cross linking (WP78 S1, WP79 S2): `--target <triple> --sysroot <dir>` builds
# from a Linux host for the other Linux architecture (x86_64-unknown-linux-gnu
# or aarch64-unknown-linux-gnu) or for Windows x86-64 (x86_64-w64-windows-gnu,
# whose sysroot is mingw-w64's; see the windows notes below). Every compile and the link take
# --target=<triple> and --sysroot=<dir>, so the module, the runtime, SQLite and
# a package's own C are all that triple's code, and the link is lld's
# (-fuse-ld=lld), which links every triple; GNU ld links only its own, so no
# ld.lld on PATH is refused with exit 2. The sysroot is the target's glibc and
# its headers: `/` on Debian and Ubuntu with libc6-dev-arm64-cross (or
# libc6-dev-amd64-cross) installed, whose libraries name themselves by absolute
# paths under /usr/<triple>/, or the root of a whole system of that
# architecture. Only the debug, speed and size profiles take it, never
# --pgo-*, and --cpu x86-64-v3 only for x86_64. `nish --link --target` passes
# it with the sysroot from NISH_SYSROOT (docs/guide/using-nish/cross-compiling.md).
#
# For Android (WP120 S1), `--target aarch64-linux-android` (phones) or
# x86_64-linux-android (the emulator) takes the NDK's directory as --sysroot:
# the NDK holds its own clang, lld, headers and static libc, so CC and an
# ld.lld on PATH are not read. The binary is static, for Android 10 (API 29,
# `android_api` below) and later. `nish --link --target` passes the NDK of
# ANDROID_NDK_HOME, or the one scripts/fetch-android.sh fetched.
#
# From a macOS host (WP78 S2), `--target x86_64-apple-darwin` or
# aarch64-apple-darwin builds for that macOS architecture. One SDK holds both,
# so every compile and the ld64 link take --target=<triple> and -isysroot with
# the SDK `xcrun --show-sdk-path` names; it takes no --sysroot and needs no lld.
#
# SQLite: an input .ll that declares an `sqlite3_*` or `nishsqlite_*` function
# also compiles and links runtime/sqlite/nish-sqlite.c, the adapter, which
# includes sqlite3.c, the vendored amalgamation (runtime/sqlite/README.md), so
# it can call SQLite's internal B-tree functions (docs/sqlite-cursor.md): every
# *.c there but sqlite3.c is a unit. Any other program compiles none of it.
# The unit is compiled to native code at the profile's level, even where the
# profile compiles to LTO bitcode. The options are most of SQLite's recommended
# set (see the defaults below), with THREADSAFE=0 (=2 under --threads).
# NISH_SQLITE_CFLAGS is appended to them: its first line, split on whitespace
# with no quoting, and a relative -I in it names a directory below
# runtime/sqlite/, where each unit is compiled. A -D or -U in it for one of
# their names replaces it. The napi profile compiles SQLite -fPIC and
# -fvisibility=hidden, so an addon does not export its symbols. Every profile
# but wasm links it; wasm has no libc to build it on and is refused with exit 2.
# On wasi, SQLite locks with dot files and has no WAL shared memory.
#
# The runtime compiled once (the debug, speed and size profiles only; `nish
# --link` and `nish run` use these through their runtime cache, src/compile.ts):
#   --runtime-objects <dir>  compile the runtime.c input, its halves, runtime-async.c and
#                            runtime-keychain.c (seventeen halves; thirteen for x86_64-w64-windows-gnu),
#                            one $CC -c each and all at once, into
#                            <dir>/<unit>.o with the profile's compile flags,
#                            and link nothing. speed and size store LTO bitcode,
#                            so the link can still inline the runtime into the
#                            program. No -o; prints nothing on success.
#   --runtime-from <dir>     link against <dir>/<unit>.o in place of a
#                            runtime.c input, after compiling every other input
#                            with its own $CC -c, all at once. The link line is
#                            the one the profile always uses.
#   --sqlite-objects <dir>   compile runtime/sqlite/'s units alone, into
#                            <dir>/<unit>.o, as a link of a program that calls
#                            SQLite would, and link nothing. Takes no inputs and
#                            no -o, and prints nothing on success.
#   --sqlite-from <dir>      link <dir>/<unit>.o in place of compiling
#                            runtime/sqlite/, when the IR calls SQLite.
# All four refuse the wasm, wasi and napi profiles and --pgo-*, with exit 2.
#   --module-objects <dir>   debug with --runtime-from only: the object of each
#                            input X.ll is <dir>/X.o, linked as it stands when
#                            the file is there and compiled into it when it is
#                            not, so the caller keeps every object it compiled
#                            (`nish run`'s module cache, src/driver/build-cache.ts).
#                            The inputs' file names must differ.
# The --link-* flags take the debug, speed and size profiles, and a page's, wasm
# and wasm-host, as "C in a page" below says. Any other refuses them, exit 2.
#   --link-file <file>       read --link-* flags from <file>, one argument a line,
#                            in the same order and under the same checks. An empty
#                            file is a program with no C.
#   --link-lib <name>        link the C library
#                            <name> (-l<name>, after the inputs and before -lm);
#                            <name> is [A-Za-z0-9_][A-Za-z0-9_.+-]*, so it is
#                            never a flag. A package's `nish.link.libraries`
#                            (WP66 S7, docs/security/package-link.md).
#   --link-source <file>     compile the C file (.c) or C++ file (.cpp, .cc), an
#                            absolute path, with the profile's flags and link
#                            it with the program. A C++ file is compiled by
#                            clang++, which is `$CC --driver-mode=g++`, and
#                            links the C++ standard library that names for the
#                            target. A page has none, so it takes C alone.
#                            A package's `nish.link.sources`.
#   --link-depends <file>    print, as a make rule
#                            (clang -M), the files it lists for the compile of
#                            that source with this profile's flags, and link
#                            nothing.
#                            `nish run` keys its cache on them.
#   --link-include <dir>     after a --link-source or --link-depends: compile
#                            that one source, and no other, with -I<dir>, an
#                            absolute path (`nish.link.includeDirs`, WP99 S11).
#   --link-define <define>   after the same two: compile that one source with
#                            -D<define>, NAME or NAME=VALUE (`nish.link.defines`).
#   --link-std <name>        after the same two: compile that one source with
#                            -std=<name> (`std` of a `nish.cImports` entry).
#   --link-host-imports <file>
#                            after the --link-source (or --link-depends) of that
#                            same file: a page may
#                            import what this C asks its host for. The compiler
#                            says it of the C file `nish c-import` wrote beside a
#                            `c:` module, whose header names each import, and of
#                            no other (WP99 S12).
#   --link-dir <dir>         no page: look for every
#                            --link-lib in <dir>, an absolute path, first
#                            (-L<dir>). `nish.link.libraryDirs`.
#   --link-prebuilt <file>   link the .a or .o file,
#                            an absolute path, as it is, after the sources.
#                            `nish.link.staticLibraries` and `objects`.
#   --link-framework <name>  a macOS link only: -framework <name>.
#                            `nish.link.frameworks`.
#   --link-rpath <path>      no page, and no Windows target:
#                            a run path of the binary, $ORIGIN, a path under
#                            $ORIGIN/ or an absolute one; macOS is given
#                            @loader_path for $ORIGIN. `nish.link.rpath`.
#
# C in a page (WP115): the wasm and wasm-host profiles compile each
# --link-source against a WASI sysroot's headers and link it with
# runtime/page-libc.c and that sysroot's libc.a, found as the wasi profile finds
# them; a --link-prebuilt is a wasm32 .o or .a, and --link-lib takes m, c and
# pthread, which name what is already there. The page still imports nothing for
# its C: printf writes to the console's stand-in, and C that reaches a file, a
# socket or anything else a page has not is refused by name, exit 2
# (runtime/page-libc/check.mjs). The stack is 1 MiB, below everything else, so
# an overflow traps. A page with C exports what its .ll defines, under wasm too,
# and `_initialize` when its C has constructors, for the loader to call first.
# --threads takes no C.
#   --c-heap <MiB>           what malloc has, 1 to 1024 and 16 by default. It is
#                            part of the page's memory from the start, so a
#                            --memory has to hold it.
#
# Works on Linux (clang + lld preferred, GNU ld tolerated) and macOS (Apple ld64
# or Homebrew llvm). Set CC to pick a compiler (default: clang on PATH).
set -euo pipefail

profile=speed
out=""
inputs=()
pgo=()                                 # -fprofile-generate / -fprofile-use=<file>
debug=0                                # -g: keep DWARF (nish -g emits it in the IR; runtime.c gets it here)
threads=0                              # --threads: -DNISH_THREADS, the thread-local arena (WP20 T0)
debug_arena=0                          # --debug-arena: -DNISH_ARENA_DEBUG, the arena that traps a stale reference
arena_range=0                          # --arena-range: -DNISH_ARENA_RANGE, the compact-class range (WP48)
objects_to=""                          # --runtime-objects <dir>: compile the runtime alone, into <dir>
objects_from=""                        # --runtime-from <dir>: link against the runtime compiled there
cpu=""                                 # --cpu x86-64-v3 (WP38 S2), or simd128 on the wasm profiles
opt=""                                 # --opt size|speed: the wasm profiles' -O2 + LTO link instead of -Oz
sqlite_to=""                           # --sqlite-objects <dir>: compile runtime/sqlite/ alone, into <dir>
sqlite_from=""                         # --sqlite-from <dir>: link runtime/sqlite/ compiled there
modules_at=""                          # --module-objects <dir>: each X.ll's object is <dir>/X.o
memory_mib=""                          # --memory <MiB>: wasm-host's fixed memory (WP50 stage 1)
exchange_mib=""                        # --exchange <MiB>: memory 1's exchange area (WP59 S3)
memories_flag=""                       # --memories 1|2: the wasm-host memories (WP59 S3)
wasm_opt=""                            # what the build line says of wasm-opt; set only by wasm-host
inline_to=""                           # --inline <file.mjs>: wasm-host's bytes as an ES module
link_libs=()                           # --link-lib <name>: -l<name> on the link line (WP66 S7)
link_sources=()                        # --link-source <file>: a package's own C or C++, compiled into the link
link_hosts=()                          # --link-host-imports: for each of link_sources, 1 or empty
link_flags=()                          # --link-include, --link-define, --link-std: the -I, -D and -std of one source ...
link_flag_of=()                        # ... and which it is, counted from 1 (0: --link-depends)
link_dirs=()                           # --link-dir <dir>: -L<dir>, before every link_libs
link_prebuilt=()                       # --link-prebuilt <file>: a .a or .o a package ships
link_frameworks=()                     # --link-framework <name>
link_rpaths=()                         # --link-rpath <path>
c_heap_mib=""                          # --c-heap <MiB>: malloc's memory in a page that links C (WP115)
link_depends=""                        # --link-depends <file>: print what its compile reads, then stop
cross_target=""                        # --target <triple>: another machine to build for (WP78, WP79)
cross_sysroot=""                       # --sysroot <dir>: that triple's glibc and headers
lib=""                                 # --lib static|shared: a library for a C host (WP99 S14)
lib_exports=""                         # --lib-exports <file>: the library's exports, one symbol a line
windows=0                              # 1 for --target x86_64-w64-windows-gnu (WP79 S2)
darwin=0                               # 1 for --target <arch>-apple-darwin (WP78 S2)
android=0                              # 1 for --target <arch>-linux-android (WP120 S1)
android_api=29                         # the oldest Android a binary runs on: 29 is Android 10
cross_flags=()                         # what --target adds to every compile and the link
while [ $# -gt 0 ]; do
  case "$1" in
    -o) out="$2"; shift 2 ;;
    --profile) profile="$2"; shift 2 ;;
    -g) debug=1; shift ;;
    --threads) threads=1; shift ;;
    --debug-arena) debug_arena=1; shift ;;
    --arena-range) arena_range=1; shift ;;
    --cpu)
      [ -n "${2-}" ] || { echo "error: --cpu needs a level: x86-64-v3, or simd128 on the wasm profiles" >&2; exit 2; }
      cpu="$2"; shift 2 ;;
    --opt)
      [ -n "${2-}" ] || { echo "error: --opt needs size or speed" >&2; exit 2; }
      opt="$2"; shift 2 ;;
    --target)
      [ -n "${2-}" ] || { echo "error: --target needs a triple" >&2; exit 2; }
      cross_target="$2"; shift 2 ;;
    --sysroot)
      [ -n "${2-}" ] || { echo "error: --sysroot needs a directory" >&2; exit 2; }
      cross_sysroot="$2"; shift 2 ;;
    --lib)
      case "${2-}" in
        static|shared) ;;
        *) echo "error: --lib takes static or shared, not '${2-}'" >&2; exit 2 ;;
      esac
      lib="$2"; shift 2 ;;
    --lib-exports)
      [ -f "${2-}" ] || { echo "error: --lib-exports: '${2-}' is not a file" >&2; exit 2; }
      lib_exports="$2"; shift 2 ;;
    --runtime-objects) objects_to="$2"; shift 2 ;;
    --runtime-from) objects_from="$2"; shift 2 ;;
    --sqlite-objects) sqlite_to="$2"; shift 2 ;;
    --sqlite-from) sqlite_from="$2"; shift 2 ;;
    --module-objects) modules_at="$2"; shift 2 ;;
    --memory)
      [ -n "${2-}" ] || { echo "error: --memory needs a size in MiB" >&2; exit 2; }
      memory_mib="$2"; shift 2 ;;
    --exchange)
      [ -n "${2-}" ] || { echo "error: --exchange needs a size in MiB" >&2; exit 2; }
      exchange_mib="$2"; shift 2 ;;
    --memories)
      case "${2-}" in
        1|2) memories_flag="$2"; shift 2 ;;
        *) echo "error: --memories takes 1 (one memory, the Safari fallback) or 2, not '${2-}'" >&2; exit 2 ;;
      esac ;;
    --inline)
      [ -n "${2-}" ] || { echo "error: --inline needs a file to write" >&2; exit 2; }
      inline_to="$2"; shift 2 ;;
    --c-heap)
      [ -n "${2-}" ] || { echo "error: --c-heap needs a size in MiB" >&2; exit 2; }
      c_heap_mib="$2"; shift 2 ;;
    --link-file)
      # Its arguments take the place of the flag, so each meets the checks below.
      # Only the --link-* flags, which all take one value: a file of them is
      # what a package's `nish.link` became, and says nothing of the build.
      [ -f "${2-}" ] || { echo "error: --link-file: '${2-}' is not a file" >&2; exit 2; }
      link_file="$2"; shift 2
      file_args=()
      while IFS= read -r flag || [ -n "$flag" ]; do
        case "$flag" in
          --link-lib|--link-source|--link-depends|--link-include|--link-define|--link-std|--link-host-imports|--link-dir|--link-prebuilt|--link-framework|--link-rpath) ;;
          *) echo "error: --link-file: $link_file has '$flag' where a --link- flag belongs" >&2; exit 2 ;;
        esac
        IFS= read -r value || [ -n "$value" ] || { echo "error: --link-file: $link_file ends after $flag, which takes a value" >&2; exit 2; }
        file_args+=("$flag" "$value")
      done < "$link_file"
      set -- ${file_args[@]+"${file_args[@]}"} "$@" ;;
    --link-lib)
      [[ "${2-}" =~ ^[A-Za-z0-9_][A-Za-z0-9_.+-]*$ ]] || { echo "error: --link-lib takes a library name of letters, digits, _ . + and -, not '${2-}'" >&2; exit 2; }
      link_libs+=("-l$2"); shift 2 ;;
    --link-source)
      case "${2-}" in
        /*.c|/*.cpp|/*.cc) [ -f "$2" ] || { echo "error: --link-source: $2 is not a file" >&2; exit 2; } ;;
        *) echo "error: --link-source takes the absolute path of a .c, .cpp or .cc file, not '${2-}'" >&2; exit 2 ;;
      esac
      link_sources+=("$2"); link_hosts+=(""); shift 2 ;;
    --link-host-imports)
      # A --link-depends compile links nothing, so there it only has to name the same file.
      marked="$link_depends"
      if [ ${#link_sources[@]} -gt 0 ]; then
        marked="${link_sources[${#link_sources[@]} - 1]}"
        link_hosts[${#link_sources[@]} - 1]=1
      fi
      [ -n "$marked" ] && [ "$marked" = "${2-}" ] ||
        { echo "error: --link-host-imports follows the --link-source or --link-depends of the same file, which '${2-}' is not" >&2; exit 2; }
      shift 2 ;;
    --link-depends)
      case "${2-}" in
        /*.c|/*.cpp|/*.cc) [ -f "$2" ] || { echo "error: --link-depends: $2 is not a file" >&2; exit 2; } ;;
        *) echo "error: --link-depends takes the absolute path of a .c, .cpp or .cc file, not '${2-}'" >&2; exit 2 ;;
      esac
      link_depends="$2"; shift 2 ;;
    --link-include|--link-define|--link-std)
      [ ${#link_sources[@]} -gt 0 ] || [ -n "$link_depends" ] || { echo "error: $1 follows the --link-source or --link-depends it is for" >&2; exit 2; }
      if [ "$1" = --link-include ]; then
        case "${2-}" in
          /*) [ -d "$2" ] || { echo "error: --link-include: $2 is not a directory" >&2; exit 2; } ;;
          *) echo "error: --link-include takes the absolute path of a directory, not '${2-}'" >&2; exit 2 ;;
        esac
        link_flags+=("-I$2")
      elif [ "$1" = --link-std ]; then
        [[ "${2-}" =~ ^[a-z0-9:+]+$ ]] || { echo "error: --link-std takes the name of a C or C++ standard, not '${2-}'" >&2; exit 2; }
        link_flags+=("-std=$2")
      else
        [[ "${2-}" =~ ^[A-Za-z_][A-Za-z0-9_]*(=.*)?$ ]] || { echo "error: --link-define takes NAME or NAME=VALUE, not '${2-}'" >&2; exit 2; }
        link_flags+=("-D$2")
      fi
      link_flag_of+=(${#link_sources[@]}); shift 2 ;;
    --link-dir)
      case "${2-}" in
        /*) [ -d "$2" ] || { echo "error: --link-dir: $2 is not a directory" >&2; exit 2; } ;;
        *) echo "error: --link-dir takes the absolute path of a directory, not '${2-}'" >&2; exit 2 ;;
      esac
      link_dirs+=("-L$2"); shift 2 ;;
    --link-prebuilt)
      case "${2-}" in
        /*.a|/*.o) [ -f "$2" ] || { echo "error: --link-prebuilt: $2 is not a file" >&2; exit 2; } ;;
        *) echo "error: --link-prebuilt takes the absolute path of a .a or .o file, not '${2-}'" >&2; exit 2 ;;
      esac
      link_prebuilt+=("$2"); shift 2 ;;
    --link-framework)
      [[ "${2-}" =~ ^[A-Za-z0-9_][A-Za-z0-9_.+-]*$ ]] || { echo "error: --link-framework takes a framework name of letters, digits, _ . + and -, not '${2-}'" >&2; exit 2; }
      link_frameworks+=(-framework "$2"); shift 2 ;;
    --link-rpath)
      # shellcheck disable=SC2016 # $ORIGIN is the loader's word, not the shell's
      case "${2-}" in
        /*|'$ORIGIN'|'$ORIGIN/'*) ;;
        *) echo "error: --link-rpath takes \$ORIGIN, a path under \$ORIGIN/ or an absolute path, not '${2-}'" >&2; exit 2 ;;
      esac
      link_rpaths+=("$2"); shift 2 ;;
    --pgo-generate) pgo=(-fprofile-generate); shift ;;
    --pgo-use)
      [ -f "$2" ] || { echo "error: --pgo-use: profile '$2' not found (run the instrumented binary, then llvm-profdata merge)" >&2; exit 2; }
      pgo=("-fprofile-use=$2"); shift 2 ;;
    -h|--help) sed -n '2,/^set -euo pipefail$/{/^set -euo pipefail$/!p;}' "$0"; exit 0 ;;   # the header, to the first command
    *) inputs+=("$1"); shift ;;
  esac
done
[ ${#inputs[@]} -gt 0 ] || [ -n "$sqlite_to" ] || [ -n "$link_depends" ] || { echo "error: no input files" >&2; exit 2; }
if [ -n "$cpu" ]; then
  [ "$cpu" != native ] || { echo "error: --cpu native is refused: under clang 18 the constant-time check (CT-16) refuses the assembly made for some CPUs native names (znver2 to znver4, sapphirerapids); --cpu takes x86-64-v3" >&2; exit 2; }
  case "$cpu" in
    x86-64-v3)
      case "$profile" in
        wasm|wasm-host|wasi) echo "error: --cpu x86-64-v3 is an x86-64 level, so the $profile profile does not take it; a wasm module takes --cpu simd128" >&2; exit 2 ;;
      esac ;;
    simd128)
      case "$profile" in
        wasm|wasm-host|wasi) ;;
        *) echo "error: --cpu simd128 is a wasm level, so the $profile profile does not take it; the wasm, wasm-host and wasi profiles do" >&2; exit 2 ;;
      esac ;;
    *) echo "error: --cpu takes x86-64-v3, or simd128 on the wasm profiles, not '$cpu'" >&2; exit 2 ;;
  esac
fi
if [ -n "$opt" ]; then
  [ "$opt" = size ] || [ "$opt" = speed ] || { echo "error: --opt takes size or speed, not '$opt'" >&2; exit 2; }
  case "$profile" in
    wasm|wasm-host|wasi) ;;
    *) echo "error: --opt takes the wasm, wasm-host and wasi profiles, not '$profile' (a native build picks --profile speed or size)" >&2; exit 2 ;;
  esac
fi
if [ -n "$cross_target" ] || [ -n "$cross_sysroot" ]; then
  [ -n "$cross_target" ] || { echo "error: --sysroot takes --target" >&2; exit 2; }
  cross_host=Linux; cross_host_name=Linux
  case "$cross_target" in
    x86_64-unknown-linux-gnu|aarch64-unknown-linux-gnu) ;;
    x86_64-w64-windows-gnu) windows=1 ;;
    aarch64-linux-android|x86_64-linux-android) android=1 ;;
    x86_64-apple-darwin|aarch64-apple-darwin) darwin=1; cross_host=Darwin; cross_host_name=macOS ;;
    *) echo "error: --target takes x86_64-unknown-linux-gnu, aarch64-unknown-linux-gnu, aarch64-linux-android, x86_64-linux-android, x86_64-w64-windows-gnu, x86_64-apple-darwin or aarch64-apple-darwin, not '$cross_target'" >&2; exit 2 ;;
  esac
  [ "$(uname -s)" = "$cross_host" ] || { echo "error: --target $cross_target links on a $cross_host_name host, not $(uname -s)" >&2; exit 2; }
  case "$profile" in
    debug|speed|size) ;;
    *) echo "error: --target takes the debug, speed and size profiles, not '$profile'" >&2; exit 2 ;;
  esac
  [ ${#pgo[@]} -eq 0 ] || { echo "error: --target does not take --pgo-*: the instrumented binary would run on another machine" >&2; exit 2; }
  [ -z "$cpu" ] || [ "${cross_target#aarch64-}" = "$cross_target" ] || { echo "error: --cpu x86-64-v3 is an x86-64 level, so --target $cross_target does not take it" >&2; exit 2; }
  if [ "$windows" = 1 ]; then
    # Windows (WP79 S2): the sysroot is mingw-w64's, `/usr` on Debian and
    # Ubuntu with gcc-mingw-w64-x86-64 installed (its headers and import
    # libraries under /usr/x86_64-w64-mingw32, libgcc under /usr/lib/gcc),
    # which is the layout clang's mingw driver searches from that root. What
    # the Windows runtime does not have yet is refused here, before a compile.
    [ -n "$cross_sysroot" ] || { echo "error: --target $cross_target needs --sysroot <dir>, mingw-w64's root (/usr with gcc-mingw-w64-x86-64 installed)" >&2; exit 2; }
    [ "$debug_arena" = 0 ] || { echo "error: --debug-arena is not yet ported to --target $cross_target (docs/wp79-windows-target.md)" >&2; exit 2; }
  fi
  if [ "$darwin" = 1 ]; then
    # macOS (WP78 S2): the SDK is the installed one, never a directory the
    # caller names, and ld64 links both architectures.
    [ -z "$cross_sysroot" ] || { echo "error: --target $cross_target takes no --sysroot: its SDK is the one xcrun --show-sdk-path names" >&2; exit 2; }
    darwin_sdk="$(xcrun --show-sdk-path 2>/dev/null)" || darwin_sdk=""
    [ -d "$darwin_sdk" ] || { echo "error: --target $cross_target needs the macOS SDK, and xcrun --show-sdk-path names none; run xcode-select --install" >&2; exit 2; }
    cross_flags=("--target=$cross_target" -isysroot "$darwin_sdk")
  elif [ "$android" = 1 ]; then
    # Android (WP120 S1): the NDK's clang finds its own sysroot and its own lld
    # from where it stands, so the triple with the API level is all it is told.
    [ -n "$cross_sysroot" ] || { echo "error: --target $cross_target needs --sysroot <dir>, the Android NDK's directory" >&2; exit 2; }
    [ -d "$cross_sysroot" ] || { echo "error: --sysroot: $cross_sysroot is not a directory" >&2; exit 2; }
    cross_sysroot="$(cd "$cross_sysroot" && pwd)"
    CC="$cross_sysroot/toolchains/llvm/prebuilt/linux-x86_64/bin/clang"
    [ -x "$CC" ] || { echo "error: --sysroot: $cross_sysroot is not an Android NDK: $CC is not there" >&2; exit 2; }
    cross_flags=("--target=$cross_target$android_api")
  else
    [ -n "$cross_sysroot" ] || { echo "error: --target $cross_target needs --sysroot <dir>, that triple's glibc and headers" >&2; exit 2; }
    [ -d "$cross_sysroot" ] || { echo "error: --sysroot: $cross_sysroot is not a directory" >&2; exit 2; }
    # The runtime and SQLite compile from inside runtime/, so a relative sysroot
    # is made absolute here, before any cd.
    cross_sysroot="$(cd "$cross_sysroot" && pwd)"
    command -v ld.lld >/dev/null 2>&1 || { echo "error: --target $cross_target links with lld, and ld.lld is not on PATH; install lld" >&2; exit 2; }
    cross_flags=("--target=$cross_target" "--sysroot=$cross_sysroot")
  fi
fi
if [ "$debug_arena" = 1 ]; then
  case "$profile" in
    wasm|wasm-host|wasi|napi) echo "error: --debug-arena maps pages and catches SIGSEGV, so the $profile profile does not take it" >&2; exit 2 ;;
  esac
fi
if [ "$arena_range" = 1 ]; then
  case "$profile" in
    wasm|wasm-host|wasi|napi) echo "error: --arena-range reserves a fixed address range, so the $profile profile does not take it" >&2; exit 2 ;;
  esac
fi
if [ -n "$memory_mib" ] || [ -n "$inline_to" ]; then
  [ "$profile" = wasm-host ] || { echo "error: --memory and --inline take the wasm-host profile, not '$profile'" >&2; exit 2; }
fi
if [ -n "$memory_mib" ]; then
  case "$memory_mib" in
    *[!0-9]*|0*) memory_ok=0 ;;
    *) if [ "${#memory_mib}" -le 4 ] && [ "$memory_mib" -le 4096 ]; then memory_ok=1; else memory_ok=0; fi ;;
  esac
  [ "$memory_ok" = 1 ] || { echo "error: --memory takes a whole number of MiB from 1 to 4096, not '$memory_mib'" >&2; exit 2; }
fi
# Whether a --link-source is C++, by the names --link-source takes.
is_cxx() {                             # <file>
  case "$1" in *.cpp|*.cc) return 0 ;; *) return 1 ;; esac
}
# C in a page (WP115). `page_c` is 1 for a page that links any: a package's
# source, a library it ships built, or the C library by one of its names.
page_c=0
case "$profile" in
  wasm|wasm-host)
    for i in ${link_sources[@]+"${link_sources[@]}"} ${link_depends:+"$link_depends"}; do
      if is_cxx "$i"; then
        echo "error: $i is C++, and a page has no C++ standard library to link: a page's sources are .c files" >&2
        exit 2
      fi
    done
    if [ $((${#link_dirs[@]} + ${#link_frameworks[@]} + ${#link_rpaths[@]})) -gt 0 ]; then
      echo "error: --link-dir, --link-framework and --link-rpath find a library the system has, and a page has none: name the library's sources with --link-source instead" >&2
      exit 2
    fi
    for i in ${link_libs[@]+"${link_libs[@]}"}; do
      case "$i" in
        -lm|-lc|-lpthread) ;;
        *) echo "error: --link-lib ${i#-l}: a page has no system libraries to link: name the library's sources with --link-source instead" >&2; exit 2 ;;
      esac
    done
    if [ $((${#link_libs[@]} + ${#link_sources[@]} + ${#link_prebuilt[@]})) -gt 0 ]; then page_c=1; fi
    if [ "$page_c" = 1 ] && [ "$threads" = 1 ]; then
      echo "error: a --threads page cannot link C: its C library has one thread" >&2
      exit 2
    fi ;;
esac
if [ -n "$c_heap_mib" ]; then
  [ "$page_c" = 1 ] || { echo "error: --c-heap is malloc's memory in a page that links C (--profile wasm or wasm-host, with a --link-source, --link-prebuilt or --link-lib), and this links none" >&2; exit 2; }
  case "$c_heap_mib" in
    *[!0-9]*|0*) heap_ok=0 ;;
    *) if [ "${#c_heap_mib}" -le 4 ] && [ "$c_heap_mib" -le 1024 ]; then heap_ok=1; else heap_ok=0; fi ;;
  esac
  [ "$heap_ok" = 1 ] || { echo "error: --c-heap takes a whole number of MiB from 1 to 1024, not '$c_heap_mib'" >&2; exit 2; }
fi
# The memories (WP59): --memories, else NISH_WASM_MEMORIES, else the default
# (S3): two under wasm-host without --threads, the module `nish --target
# wasm32` compiles by default, unless the IR was compiled for one (below),
# and one everywhere else (a threaded page's
# memory is shared and imported, which the rewrite does not take). A 2 under
# a profile other than wasm-host,
# which would link one memory under a flag that asked for two, is refused; the
# check at the link below holds the compile and the link to one answer.
one_memory_ir=""
if [ -n "$memories_flag" ]; then
  wasm_memories="$memories_flag"
  memories_named="--memories $memories_flag"
elif [ -n "${NISH_WASM_MEMORIES-}" ]; then
  wasm_memories="$NISH_WASM_MEMORIES"
  memories_named="NISH_WASM_MEMORIES=$wasm_memories"
elif [ "$profile" = wasm-host ] && [ "$threads" = 0 ]; then
  # With neither, the link follows the IR, so the compile's default and the
  # link's agree: IR with code and no `; nish.memories 2` mark, such as a
  # host `--emit-dts` compile's (whose IR is also the native build's, which
  # has no second memory), links one memory; anything else links two.
  wasm_memories=2
  for i in ${inputs[@]+"${inputs[@]}"}; do
    case "$i" in
      *.ll)
        if ! grep -q '^; nish\.memories 2$' "$i" && grep -q '^define ' "$i"; then
          wasm_memories=1
          one_memory_ir="$i"
          break
        fi ;;
    esac
  done
else
  wasm_memories=1
fi
case "$wasm_memories" in
  1) ;;
  2) [ "$profile" = wasm-host ] || { echo "error: $memories_named links only --profile wasm-host, not '$profile'" >&2; exit 2; } ;;
  *) echo "error: NISH_WASM_MEMORIES must be 1 or 2, not '$NISH_WASM_MEMORIES'" >&2; exit 2 ;;
esac
# --exchange sizes the exchange area of memory 1, which only a two-memory
# wasm-host link has; a one-memory link would ignore it, so it is refused.
# 4095 MiB is the most: memory 1 also holds the storage mirror and its
# static data, so 4096 MiB of exchange would pass wasm32's 4 GiB.
if [ -n "$exchange_mib" ]; then
  [ "$profile" = wasm-host ] || { echo "error: --exchange takes the wasm-host profile, not '$profile'" >&2; exit 2; }
  if [ -n "$one_memory_ir" ]; then
    echo "error: --exchange sizes memory 1, which only a two-memory link has, and $one_memory_ir was compiled for one memory: compile it with --target wasm32 and without --threads, --memories 1 or NISH_WASM_MEMORIES=1" >&2
    exit 2
  fi
  [ "$wasm_memories" = 2 ] || { echo "error: --exchange sizes memory 1, which only a two-memory link has: drop --threads, --memories 1 or NISH_WASM_MEMORIES=1" >&2; exit 2; }
  case "$exchange_mib" in
    *[!0-9]*|0*) exchange_ok=0 ;;
    *) if [ "${#exchange_mib}" -le 4 ] && [ "$exchange_mib" -le 4095 ]; then exchange_ok=1; else exchange_ok=0; fi ;;
  esac
  [ "$exchange_ok" = 1 ] || { echo "error: --exchange takes a whole number of MiB from 1 to 4095, not '$exchange_mib'" >&2; exit 2; }
fi
# wasm-ld exports a wasm module's linear memory as `memory`, so under the wasm
# profile's `--export-all` a function of that name makes a module Node refuses
# to compile ("Duplicate export name 'memory'", #643). The wasi module exports
# only `memory` and `_start`, but the name is reserved there too, so a program
# that links for wasi also links for wasm. The compiler refuses one (NL3038)
# when it knows the build is wasm, but IR compiled for the host with `-o` alone
# reaches these profiles without telling it, so the IR is read here too.
case "$profile" in
  wasm|wasm-host|wasi)
    for i in ${inputs[@]+"${inputs[@]}"}; do
      case "$i" in
        *.ll)
          # An `internal` or `private` definition is not exported, so it is left alone.
          if grep -E '^define [^@]*@memory\(' "$i" | grep -Evq '^define (internal|private) '; then
            echo "error: $i defines a function named \`memory\`, the name the $profile profile's module exports its linear memory under; rename the function" >&2
            exit 2
          fi
          # `--sandbox` IR compiled for the host confines through Linux system
          # calls a wasm module has none of; the compiler emits no call for a
          # wasm target, so only IR that never told it reaches this. The match
          # is the call instruction, not the name: the compiler's own IR holds
          # the name as string data.
          if grep -Eq '^[[:space:]]+call void @nish_sandbox\(' "$i"; then
            echo "error: $i was compiled with --sandbox, and a $profile module has no sandbox; compile it with --target wasm32 and without --sandbox" >&2
            exit 2
          fi ;;
      esac
    done ;;
esac
if [ -n "$objects_to" ] || [ -n "$objects_from" ]; then
  # A cached runtime is the profile's ordinary compile, so it exists only for
  # the profiles that compile the runtime with nothing but these flags.
  case "$profile" in
    debug|speed|size) ;;
    *) echo "error: --runtime-objects and --runtime-from take the debug, speed and size profiles, not '$profile'" >&2; exit 2 ;;
  esac
  [ ${#pgo[@]} -eq 0 ] || { echo "error: --runtime-objects and --runtime-from do not take --pgo-*" >&2; exit 2; }
  [ -z "$objects_to" ] || [ -z "$objects_from" ] || { echo "error: --runtime-objects and --runtime-from are two different builds" >&2; exit 2; }
fi
if [ -n "$modules_at" ]; then
  [ -n "$objects_from" ] || { echo "error: --module-objects takes --runtime-from" >&2; exit 2; }
  [ -d "$modules_at" ] || { echo "error: --module-objects: $modules_at is not a directory" >&2; exit 2; }
  # Speed and size compile a module to LTO bitcode, not the native object kept there.
  [ "$profile" = debug ] || { echo "error: --module-objects takes the debug profile, not '$profile'" >&2; exit 2; }
fi
if [ -n "$sqlite_to" ] || [ -n "$sqlite_from" ]; then
  # The cached SQLite objects sit beside the cached runtime and take what it takes.
  case "$profile" in
    debug|speed|size) ;;
    *) echo "error: --sqlite-objects and --sqlite-from take the debug, speed and size profiles, not '$profile'" >&2; exit 2 ;;
  esac
  [ ${#pgo[@]} -eq 0 ] || { echo "error: --sqlite-objects and --sqlite-from do not take --pgo-*" >&2; exit 2; }
  [ -z "$sqlite_to" ] || [ -z "$sqlite_from" ] || { echo "error: --sqlite-objects and --sqlite-from are two different builds" >&2; exit 2; }
  [ -z "$sqlite_to" ] || [ -z "$objects_to$objects_from" ] || { echo "error: --sqlite-objects compiles runtime/sqlite/ alone, without --runtime-objects or --runtime-from" >&2; exit 2; }
fi
[ -z "$lib_exports" ] || [ -n "$lib" ] || { echo "error: --lib-exports takes --lib" >&2; exit 2; }
if [ -n "$lib" ]; then
  case "$profile" in
    debug|speed|size) ;;
    *) echo "error: --lib takes the debug, speed and size profiles, not '$profile'" >&2; exit 2 ;;
  esac
  [ "$windows" = 0 ] || { echo "error: --lib does not take --target $cross_target: a Windows library is not supported" >&2; exit 2; }
  [ "$android" = 0 ] || { echo "error: --lib does not take --target $cross_target: an Android library is not supported" >&2; exit 2; }
  [ ${#pgo[@]} -eq 0 ] || { echo "error: --lib does not take --pgo-*" >&2; exit 2; }
  [ -z "$objects_to$objects_from$modules_at$sqlite_to$sqlite_from" ] || { echo "error: --lib compiles its own objects, without --runtime-objects, --runtime-from, --module-objects, --sqlite-objects or --sqlite-from" >&2; exit 2; }
  # The nish_* names a library exports are read from the nish.h beside it.
  lib_runtime=""
  for i in "${inputs[@]}"; do
    case "$i" in */runtime.c|runtime.c) lib_runtime="$(dirname -- "$i")" ;; esac
  done
  [ -n "$lib_runtime" ] || { echo "error: --lib needs runtime/runtime.c among its inputs" >&2; exit 2; }
fi
[ -n "$out" ] || [ -n "$objects_to" ] || [ -n "$sqlite_to" ] || [ -n "$link_depends" ] || { echo "error: -o <out> is required" >&2; exit 2; }

# The runtime is eighteen translation units, and a caller names one: whoever passes
# <dir>/runtime.c gets <dir>/runtime-text.c, <dir>/runtime-os.c, <dir>/runtime-parallel.c,
# <dir>/runtime-cross.c, <dir>/runtime-host.c, <dir>/runtime-net.c, <dir>/runtime-uring.c, <dir>/runtime-simd.c,
# <dir>/runtime-aes.c, <dir>/runtime-sha256.c, <dir>/runtime-chacha20.c, <dir>/runtime-checksum.c, <dir>/runtime-term.c,
# <dir>/runtime-bytes.c, <dir>/runtime-sandbox.c, <dir>/runtime-shm.c and <dir>/runtime-region.c compiled beside it, on every profile,
# wasi included: runtime-simd.c and runtime-bytes.c take their scalar paths there
# unless the build adds -msimd128,
# runtime-aes.c, runtime-sha256.c, runtime-chacha20.c and runtime-checksum.c compile to an answer of 0 and
# stubs that nothing calls, because the compiler emits no call to their kernels for wasm32, and
# runtime-term.c reads stdin and answers "not a terminal", and runtime-sandbox.c
# compiles to two functions that refuse to run, which no wasm build calls, and
# runtime-shm.c answers -95 for every region, and runtime-uring.c compiles to nothing. They were one file until the
# operating-system half was split out for its own size budget, and the parallel
# and text halves followed for the same reason (each file's header comment says why), and
# a link line is where those splits
# would otherwise leak: `nish --link` builds its command line in
# src/compile.ts, the published package's recipe in every document and
# README names runtime.c, and a user's own clang line does too. Pairing them
# here keeps every one of those correct, and keeps "the runtime" one thing to
# name from the outside. A caller that names one itself is left alone, because
# naming one object twice is a duplicate-symbol error.
halves="runtime-text.c runtime-os.c runtime-parallel.c runtime-cross.c runtime-host.c runtime-net.c runtime-uring.c runtime-simd.c runtime-aes.c runtime-sha256.c runtime-chacha20.c runtime-checksum.c runtime-term.c runtime-bytes.c runtime-sandbox.c runtime-shm.c runtime-region.c"
# Windows (WP79 S2) links the halves its runtime has. The io_uring,
# terminal, sandbox and shared-memory halves are POSIX through and through,
# and the compiler refuses every builtin that reaches them on that triple
# (src/capabilities/capabilities.ts), so no Windows module calls into one. The terminal
# builtins' console form (S3) is in runtime-os.c; the network half has a
# Winsock branch (S4).
if [ "$windows" = 1 ]; then
  halves="runtime-text.c runtime-os.c runtime-parallel.c runtime-cross.c runtime-host.c runtime-net.c runtime-simd.c runtime-aes.c runtime-sha256.c runtime-chacha20.c runtime-checksum.c runtime-bytes.c runtime-region.c"
fi
# Android leaves out the sandbox and shared-memory halves: the compiler refuses
# --sandbox and nish/sync/shm there, so no module calls into either.
# One rule with `runtimeEntryUnits` in src/driver/run-cache.ts; change both.
if [ "$android" = 1 ]; then
  halves="${halves/ runtime-sandbox.c/}"
  halves="${halves/ runtime-shm.c/}"
fi
for i in ${inputs[@]+"${inputs[@]}"}; do
  case "$i" in
    */runtime.c|runtime.c)
      for half in $halves; do
        side="${i%runtime.c}$half"
        have=0
        for j in "${inputs[@]}"; do
          if [ "$j" = "$side" ]; then have=1; fi
        done
        if [ "$have" = 0 ] && [ -f "$side" ]; then inputs+=("$side"); fi
      done ;;
  esac
done

# SQLite (runtime/sqlite/) is an optional unit, and the IR selects it. A module
# that declares a function of SQLite's C API (`sqlite3_*`) or of the adapter
# beside it (`nishsqlite_*`) gets runtime/sqlite/'s units (`sqlite_units`)
# compiled and linked. Any other program compiles none of it, so its link line and binary
# stay as they were. The test reads `declare` lines, and only before the first
# `"` on one, rather than any `@sqlite3_` in the file, because a string
# constant or a quoted name may hold one. It is one rule with `callsSqlite` in
# src/driver/run-cache.ts, which decides whether a link asks the runtime cache for
# SQLite's objects; change both or neither. A caller
# that names a runtime/sqlite/*.c input itself is left alone, as `halves`
# leaves a runtime half: naming one object twice is a duplicate-symbol error.
# A tree without the directory still links every program that does not call it.
sqlite_dir="$(cd "$(dirname "$0")/../runtime/sqlite" 2>/dev/null && pwd -P)" || sqlite_dir=""
sqlite_wanted=0
if [ -n "$sqlite_to" ]; then
  if [ ${#inputs[@]} -gt 0 ]; then
    echo "error: --sqlite-objects compiles runtime/sqlite/ alone, not ${inputs[0]}" >&2; exit 2
  fi
  sqlite_wanted=1
fi
# One grep reads every module, not one grep each: a program of forty modules
# spent a third of a second here starting greps.
lls=()
for i in ${inputs[@]+"${inputs[@]}"}; do
  case "$i" in *.ll) lls+=("$i") ;; esac
done
if [ ${#lls[@]} -gt 0 ] && grep -Eq '^declare [^"]*@(sqlite3|nishsqlite)_' "${lls[@]}"; then
  sqlite_wanted=1
fi
for i in ${inputs[@]+"${inputs[@]}"}; do
  case "$i" in
    *.c) if [ -n "$sqlite_dir" ] && [ "$(cd "$(dirname -- "$i")" && pwd -P)" = "$sqlite_dir" ]; then sqlite_wanted=0; break; fi ;;
  esac
done
# Adds the runtime unit $1 beside runtime.c, unless --runtime-from supplies its
# object. Fails, adding nothing, when the caller named the unit itself.
side_unit() {
  local i side
  for i in ${inputs[@]+"${inputs[@]}"}; do
    case "$i" in */"$1"|"$1") return 1 ;; esac
  done
  if [ -n "$objects_from" ]; then return 0; fi
  for i in ${inputs[@]+"${inputs[@]}"}; do
    case "$i" in
      */runtime.c|runtime.c)
        side="${i%runtime.c}$1"
        if [ -f "$side" ]; then inputs+=("$side"); fi ;;
    esac
  done
}
# The async executor (runtime-async.c) is selected by the IR the same way: a
# module that declares one of its `nish_async_*` functions -- every program
# that spawns, awaits a kernel wait or runs an async main does -- gets it
# compiled and linked beside runtime.c. Any other program links none of it, so
# its binary holds no `nish_async` symbol and its bytes stay as they were.
# `--runtime-objects` compiles it with the rest, so the runtime cache holds it,
# and `--runtime-from` links its object only when it is wanted. A caller that
# names it itself is left alone, as `halves` leaves a half.
async_wanted=0
if [ ${#lls[@]} -gt 0 ] && grep -Eq '^declare [^"]*@nish_async_' "${lls[@]}"; then
  async_wanted=1
fi
if [ "$async_wanted" = 1 ] && ! side_unit runtime-async.c; then async_wanted=0; fi
# The reader of the macOS trust settings (runtime-keychain.c) is selected by the
# IR as the executor is: only a macOS build of a program that reaches
# std/crypto/pki-roots-host, itself or through an import, declares
# `nishpki_trust_read`, so only its link names the two Apple frameworks that
# unit calls. The host that links a `--lib static` archive names them itself.
keychain_wanted=0
keychain_libs=()
if [ ${#lls[@]} -gt 0 ] && grep -Eq '^declare [^"]*@nishpki_trust_read\(' "${lls[@]}"; then
  keychain_wanted=1
  if [ "$darwin" = 1 ] || { [ -z "$cross_target" ] && [ "$(uname -s)" = Darwin ]; }; then
    keychain_libs=(-framework Security -framework CoreFoundation)
  fi
fi
if [ "$keychain_wanted" = 1 ] && ! side_unit runtime-keychain.c; then keychain_wanted=0; fi
# The graphics shim (runtime/gfx/) is selected by the IR the same way: a module
# that declares one of its `nishgfx_*` functions gets runtime/gfx/'s units
# compiled and linked against SDL3 and wgpu-native (`gfx_objects`). Any other
# program compiles and links none of it, so its link line and binary stay as
# they were. It is one rule with `callsGfx` in src/driver/run-cache.ts, which keys a
# run's binary on runtime/gfx/ and the libraries; change both or neither. The
# libraries are not in the tree: they are read from $NISH_GFX_PREFIX/{include,lib},
# or from build/gfx/<platform>/, where scripts/fetch-gfx.sh puts them.
gfx_wanted=0
if [ ${#lls[@]} -gt 0 ] && grep -Eq '^declare [^"]*@nishgfx_' "${lls[@]}"; then
  gfx_wanted=1
fi
gfx_dir=""
gfx_prefix=""
if [ "$gfx_wanted" = 1 ]; then
  [ -z "$lib" ] || { echo "error: the module calls runtime/gfx/, which --lib cannot put in a library" >&2; exit 2; }
  [ "$android" = 0 ] || { echo "error: the module calls runtime/gfx/, which --target $cross_target cannot link yet: a program with a window is not supported on Android" >&2; exit 2; }
  case "$profile" in
    debug|speed|size) ;;
    *) echo "error: the module calls runtime/gfx/, which the $profile profile cannot link: SDL3 and wgpu-native are native libraries; use the debug, speed or size profile" >&2
       exit 2 ;;
  esac
  gfx_dir="$(cd "$(dirname "$0")/../runtime/gfx" 2>/dev/null && pwd -P)" || gfx_dir=""
  if [ -z "$gfx_dir" ]; then
    echo "error: the module calls runtime/gfx/, and $(dirname "$0")/../runtime/gfx/ is not there" >&2
    exit 2
  fi
  # The platform is the target's: the host's own, or Windows for
  # --target x86_64-w64-windows-gnu (WP89 S10), or the other architecture for
  # a macOS --target (WP78 S2). A Linux --target links against the host's
  # install, as it always has.
  gfx_fetch="scripts/fetch-gfx.sh"
  if [ "$windows" = 1 ]; then gfx_fetch="scripts/fetch-gfx.sh --target $cross_target"; fi
  if [ "$darwin" = 1 ]; then gfx_fetch="scripts/fetch-gfx.sh on a Mac of that architecture"; fi
  if [ -n "${NISH_GFX_PREFIX:-}" ]; then
    gfx_prefix=$NISH_GFX_PREFIX
  elif [ "$windows" = 1 ]; then
    gfx_prefix="$(cd "$(dirname "$0")/.." && pwd -P)/build/gfx/windows-x86_64"
  else
    gfx_arch="$(uname -m)"
    if [ "$darwin" = 1 ]; then gfx_arch="${cross_target%%-*}"; fi
    case "$(uname -s)-$gfx_arch" in
      Linux-x86_64) gfx_platform=linux-x86_64 ;;
      Linux-aarch64|Linux-arm64) gfx_platform=linux-aarch64 ;;
      Darwin-x86_64) gfx_platform=macos-x86_64 ;;
      Darwin-arm64|Darwin-aarch64) gfx_platform=macos-aarch64 ;;
      *) echo "error: the module calls runtime/gfx/, and scripts/fetch-gfx.sh pins no SDL3 or wgpu-native for $(uname -s)-$(uname -m); set NISH_GFX_PREFIX to an install of both" >&2
         exit 2 ;;
    esac
    gfx_prefix="$(cd "$(dirname "$0")/.." && pwd -P)/build/gfx/$gfx_platform"
  fi
  for need in include/SDL3/SDL.h include/webgpu/webgpu.h include/webgpu/wgpu.h lib/libSDL3.a lib/libwgpu_native.a; do
    if [ ! -f "$gfx_prefix/$need" ]; then
      echo "error: the module calls runtime/gfx/, and $gfx_prefix/$need is not there: run $gfx_fetch, or set NISH_GFX_PREFIX to an install of SDL3 and wgpu-native" >&2
      exit 2
    fi
  done
fi
if [ "$sqlite_wanted" = 1 ] && [ -z "$sqlite_dir" ]; then
  echo "error: the module calls SQLite, and $(dirname "$0")/../runtime/sqlite/ is not there" >&2
  exit 2
fi
if [ "$sqlite_wanted" = 1 ] && { [ "$profile" = wasm ] || [ "$profile" = wasm-host ]; }; then
  echo "error: the module calls SQLite, which the $profile profile cannot link: it has no libc for runtime/sqlite/sqlite3.c to build on; use --profile wasi" >&2
  exit 2
fi

CC=${CC:-clang}
common=(-Wno-override-module)          # our IR is target-neutral; clang fills the triple in
# -ffp-contract=off on every unit, every profile (WP50 S5): clang's default
# contracts a*b+c in C into one fused multiply-add wherever the target has one
# (arm64 always, x86-64 at v3), which rounds once where the source rounds
# twice, so the runtime would print another float on arm64 than on x86-64.
# Nish's own IR asks for no contraction, so the flag changes only the C units.
common+=(-ffp-contract=off)
elf=()                                 # flags that only make sense for ELF targets
syslibs=(-lm)                          # the system libraries every native link names last
lld=0                                  # 1 when the link goes through ld.lld

# Platform-specific dead-stripping, symbol stripping and LTO linker selection.
case "$(uname -s)" in
  Darwin)
    # ld64: -dead_strip is the --gc-sections equivalent, -x drops local symbols
    # (-s is deprecated on macOS). No -fuse-ld=lld: ld64 does LTO natively.
    #
    # NOT -no_uuid, however tempting it looks from the reproducibility side.
    # LC_UUID is what made two links of one input differ here -- measured, on
    # both darwin rows (docs/wp10-ci.md#ci-matrix) -- and dropping it does make
    # them identical, and the binary then does not run: on arm64 dyld refuses
    # an image with no LC_UUID outright, `missing LC_UUID load command`
    # followed by SIGABRT, so the stage1 that linked went on to abort the
    # moment the bootstrap ran it. Measured too, on the run after the one that
    # named the UUID. An unloadable compiler is worse than any reproducibility,
    # so the UUID stays. ELF's twin is the build-id note below, which ELF's
    # loader never asks for and which is a hash of the output's bytes anyway.
    #
    # It costs nothing, because the UUID was measured stable across two links
    # of one input to one output path, and differing on a link to another. That
    # is what scripts/bootstrap.sh links every comparable stage at one path for,
    # and it is why `stage3 == stage2` holds on Mach-O with the load command in.
    # shellcheck disable=SC2054 # -Wl,<flag> is one argument: the comma is the linker's
    gc=(-Wl,-dead_strip)
    # shellcheck disable=SC2054
    strip_flag=(-Wl,-x) ;;
  *)
    # shellcheck disable=SC2054 # -Wl,<flag> is one argument: the comma is the linker's
    gc=(-Wl,--gc-sections -Wl,--as-needed -Wl,-O2); strip_flag=(-s)
    elf=(-fno-plt)
    # A GNU build-id note on every native link, debug included, so perf, gdb
    # and debuginfod can match a stripped binary to its debug file. sha1 is a
    # hash of the output's own bytes in lld, GNU ld and gold, so one input
    # links to one id and `stage3 == stage2` holds; uuid would be random.
    # shellcheck disable=SC2054
    common+=(-Wl,--build-id=sha1)
    # GNU ld needs the gold plugin for LTO; prefer lld when clang can find it.
    # The NDK's clang finds the ld.lld beside it.
    if [ "$android" = 1 ] || command -v ld.lld >/dev/null 2>&1; then common+=(-fuse-ld=lld); lld=1; fi ;;
esac
# --target: every compile and the link are the other triple's, against its
# sysroot; ld.lld was required above, so the link is lld's. A macOS triple's
# are against the SDK, and the link stays ld64's.
common+=(${cross_flags[@]+"${cross_flags[@]}"})
# Windows links a PE through lld's mingw driver: --gc-sections and -s are all
# it shares with the ELF line above (no --as-needed, -O2, -fno-plt or build-id
# note, which are ELF's). The runtime's entropy comes from bcrypt.dll and the
# owner-only DACL of a private file (S3) from advapi32.dll, the sockets (S4)
# from ws2_32.dll, the trusted roots of the certificate store from
# crypt32.dll and the DNS servers from iphlpapi.dll, whose import libraries
# mingw-w64 ships; clang's mingw driver names shell32 (argv) and kernel32 on
# every link already. The runtime's objects link whole, so every program
# imports all eight DLLs, each on every Windows install (tests/run.js pins
# the list).
if [ "$windows" = 1 ]; then
  # shellcheck disable=SC2054 # -Wl,<flag> is one argument: the comma is the linker's
  gc=(-Wl,--gc-sections); strip_flag=(-s); elf=()
  kept=()
  for flag in "${common[@]}"; do
    if [ "$flag" != -Wl,--build-id=sha1 ]; then kept+=("$flag"); fi
  done
  # -static: -fstack-protector-strong makes the mingw driver add -lssp, which
  # otherwise resolves to libssp-0.dll, a DLL no Windows install carries; the
  # .exe takes libssp and libgcc in, and imports only system DLLs.
  common=("${kept[@]}" -static)
  syslibs=(-lws2_32 -lcrypt32 -liphlpapi -lbcrypt -ladvapi32 -lm)
fi

# Android links static: the binary then names no loader, so it runs from
# `adb shell` and under qemu-aarch64 alike. An app's library is WP120 S2's.
if [ "$android" = 1 ]; then common+=(-static); fi

# -g: compile everything with debug info and never strip, whatever the profile,
# so the line table nish emitted survives into the binary.
if [ "$debug" = 1 ]; then common+=(-g); strip_flag=(); fi

# --threads: the storage class of the arena is ABI, so every input is compiled
# with the same macro -- C runtime and generated N-API shim alike.
#
# -ftls-model=initial-exec names, for the C side, the model the IR already
# names. Without it a -fPIC build (the napi profile) reaches the arena through
# a __tls_get_addr call, so the two halves of one inlined allocator would use
# two different models; it is also smaller (4,759 bytes of runtime.c `.text*`
# against 4,820 at -Oz -fPIC) and free where the model was local-exec anyway.
#
# `tls` is the same pair again for the wasm and wasi profiles, which build their
# own command line instead of using `common`; it is empty on every ordinary
# build, hence the bash 3.2 expansion spelling explained below.
#
# -pthread is here for runtime-parallel.c, the translation unit that divides a range
# of work across threads: it is compiled in either configuration and only spawns
# under this macro, so this is the build where it needs the flag on the command
# line. (Every Linux build has the flag already, for runtime-sandbox.c; see
# where `common` gets its hardening flags below.) On a current glibc the library half is already inside libc and the link
# would succeed without it; passing it is what makes that an implementation
# detail rather than something the build depends on.
#
# It is deliberately in `common` and not in `tls`: `tls` is the wasm and wasi
# command lines, which have no threads to link against, and where
# runtime-parallel.c compiles to its sequential fallback because it tests
# __wasi__ and __wasm__ as well as the macro.
# --cpu: every unit at the one level, so the module, the runtime and the link
# (LTO generates code there) agree. v3 has FMA, and the -ffp-contract=off every
# unit has above keeps a*b+c two roundings, so it prints the float the baseline
# build does (docs/LANGUAGE.md, "The CPU level").
if [ "$cpu" = x86-64-v3 ]; then common+=(-march=x86-64-v3); fi

# Hardening, on every native profile (the wasm and wasi ones build their own
# command line and have none of these to give). docs/security/runtime.md
# records what each one closes and what it costs.
#
# The control-flow flag names the target's own scheme: -fcf-protection is an
# error on arm64 and -mbranch-protection one on x86, so the triple decides.
# Nish's IR carries both targets' module flags, and each backend reads its own;
# these make clang's C units agree, because the linker marks the binary only
# when every object asks for it. -fstack-clash-protection is ELF's alone: on
# Mach-O clang ignores it with a warning, and the kernel's guard is the stack
# itself. -z relro -z now leaves the GOT read-only after relocation, and
# -z noexecstack says so even when an object without the note slips in.
#
# -fstack-protector-strong and _FORTIFY_SOURCE reach the C runtime alone: on a
# .ll input clang adds no ssp attribute and the macro has no source to change,
# so one flag list serves the one-command link too. FORTIFY wants an optimiser
# and is left out of debug, where it would only warn. -U first, because a
# distribution clang may already define it at another level.
case "${cross_target:-$("$CC" -dumpmachine 2>/dev/null)}" in
  x86_64*|amd64*) common+=(-fcf-protection=full); landing=1 ;;
  # The NDK's clang 21 writes a landing pad only in a function that carries the
  # attribute, and not for the module flag Nish's IR has. A binary marked BTI
  # with a function that lacks one stops at its first indirect call, so on
  # Android the C units sign returns only, and the linker leaves the mark off.
  aarch64-linux-android) common+=(-mbranch-protection=pac-ret); landing=1 ;;
  aarch64*|arm64*) common+=(-mbranch-protection=standard); landing=1 ;;
  *) landing=0 ;;
esac
common+=(-fstack-protector-strong)
if [ "$profile" != debug ]; then common+=(-U_FORTIFY_SOURCE -D_FORTIFY_SOURCE=3); fi
case "$(uname -s)-$windows" in
  Darwin-*) ;;
  # The PE linker has no relro, now or noexecstack (a PE's sections say what
  # they are), there is no sandbox to spawn threads for, and mingw-w64 has no
  # stack-clash probe to give: its stack grows through a guard page that
  # ___chkstk_ms touches page by page, which clang emits on its own.
  *-1) ;;
  *)
    common+=(-fstack-clash-protection)
    # runtime-sandbox.c runs each spawn under an exec allowlist on threads of
    # its own, and a glibc before 2.34 keeps pthread_create outside libc. The
    # flag is on every build rather than the sandboxed ones because this
    # script cannot tell them apart: an input may be an object file, where
    # the call of `nish_sandbox` is not there to be read. A build without
    # `--sandbox` is the binary it was: on glibc 2.34 and later the flag adds
    # nothing to the link (measured on 2.39: `arena_placement` and
    # `caps_process_spawn` at debug, speed and size are byte for byte the
    # same with and without it). Before 2.34 it names libpthread to the
    # linker, and a build without `--sandbox` can then carry a DT_NEEDED on
    # libpthread.so.0 that it did not have: the debug profile always (its link
    # line has no --as-needed), speed and size wherever the linker still sees
    # the runtime's reference to pthread_create. That is one more library of
    # the same glibc loaded at start, and not measured: no machine the tests
    # run on has such a glibc.
    common+=(-pthread)
    # shellcheck disable=SC2054 # -Wl,<flag> is one argument: the comma is the linker's
    common+=(-Wl,-z,relro,-z,now -Wl,-z,noexecstack) ;;
esac

tls=()
if [ "$threads" = 1 ]; then
  common+=(-DNISH_THREADS=1 -ftls-model=initial-exec -pthread)
  tls=(-DNISH_THREADS=1 -ftls-model=initial-exec)
fi
if [ "$debug_arena" = 1 ]; then common+=(-DNISH_ARENA_DEBUG=1); fi
if [ "$arena_range" = 1 ]; then common+=(-DNISH_ARENA_RANGE=1); fi

# What the speed and size profiles compile every input with, beside `common`.
# One list per profile, because the runtime cache below compiles with exactly
# what the one-command link does, and two copies of a flag set drift.
#
# Speed turns off one seed of LLVM's SLP vectorizer: the horizontal reduction
# (`a.x*b.x + a.y*b.y + a.z*b.z`, a sum of lanes into one scalar). Its cost
# model scores a two-lane pack of a three-field value as cheaper than scalar
# code, and on a loop-carried chain the shuffles that pull the third lane back
# in cost more than the pack saves: vec3 runs 8% slower with it, and C built
# with -ffp-contract=off (which leaves SLP the same unfused multiplies) packs
# the same trees and slows the same way (docs/perf-gaps.md, "vec3"). Stores,
# PHIs and every other seed still vectorize, which is where nbody's packs come
# from. The option is LLVM's, not a float or CPU flag: the arithmetic and its
# order are the same, so the output is too. The pre-link compile and the LTO
# link each run SLP, so both get it: `slp` on the program's and the runtime's
# compiles (sqlite and gfx, native objects outside LTO, keep LLVM's default), and
# `lto_opts` below on the link; either alone still packs. `slp` is its own list
# because a link of objects alone compiles nothing, and clang warns that an
# -mllvm it had no compile for went unused.
slp=()
if [ "$profile" = speed ]; then slp=(-mllvm -slp-vectorize-hor=false); fi
optimise=()
case "$profile" in
  speed)
    optimise=(-O3 -flto -DNDEBUG ${pgo[@]+"${pgo[@]}"}
      -ffunction-sections -fdata-sections -fomit-frame-pointer
      -fno-asynchronous-unwind-tables -fno-unwind-tables ${elf[@]+"${elf[@]}"}) ;;
  size)
    optimise=(-Oz -flto -DNDEBUG ${pgo[@]+"${pgo[@]}"}
      -ffunction-sections -fdata-sections -fomit-frame-pointer
      -fno-asynchronous-unwind-tables -fno-unwind-tables ${elf[@]+"${elf[@]}"}
      -fvisibility=hidden) ;;
  napi)
    optimise=(-O3 -flto -DNDEBUG ${pgo[@]+"${pgo[@]}"}
      -ffunction-sections -fdata-sections -fomit-frame-pointer
      -fno-asynchronous-unwind-tables -fno-unwind-tables ${elf[@]+"${elf[@]}"}) ;;
esac

# --link-depends: the files clang -M lists for a package source's compile,
# every header and every #included file of any name, with the flags the link
# line compiles that source with (`common` and the profile's `optimise`), so
# `nish run` keys those rather than guessing at them by name. clang -M does
# not list a file an assembler `.incbin` reads, nor a header that would shadow
# a listed one if it appeared later (docs/security/package-link.md, PL-6, PL-10).
if [ -n "$link_depends" ]; then
  depends_cc=("$CC")
  if is_cxx "$link_depends"; then depends_cc+=(--driver-mode=g++); fi
  depends=(${link_flags[@]+"${link_flags[@]}"} -Wno-unused-command-line-argument -M "$link_depends")
  case "$profile" in
    debug) exec "${depends_cc[@]}" "${common[@]}" "${depends[@]}" ;;
    speed|size) exec "${depends_cc[@]}" "${common[@]}" "${optimise[@]}" "${depends[@]}" ;;
    wasm|wasm-host) ;;                 # below, where a page's flags are known
    *) echo "error: --link-depends takes the debug, speed, size, wasm and wasm-host profiles, not '$profile'" >&2; exit 2 ;;
  esac
fi

# The speed link splits full LTO's code generation into one partition per core,
# run in parallel: lld's --lto-partitions, after the whole program is optimised
# as one module, so inlining does not change. But a partition boundary promotes
# the internal functions called across it to external ones, and under the
# control-flow hardening above every external function opens with a landing pad
# (endbr64, or bti c), which the hot calls then run: fib runs 6.5% more
# instructions with two partitions than with one. So a target with landing pads
# links in one partition, and the split is left to the rest. The bytes depend
# on the count, so one machine links one input to one output, as
# scripts/bootstrap.sh needs. ld64 and GNU ld have no such flag and link as
# before, and so does every other profile. The count comes from nproc (Linux),
# else getconf (both), else sysctl (macOS).
lto_parts=()
# The speed profile's SLP choice (`slp` above), handed to the LTO code
# generator, which clang's driver does not forward -mllvm to. lld and ld64
# both take -mllvm; GNU ld without lld links with the compile's half alone.
lto_opts=()
if [ "$profile" = speed ] && { [ "$lld" = 1 ] || [ "$(uname -s)" = Darwin ]; }; then
  # shellcheck disable=SC2054 # -Wl,<flag> is one argument: the comma is the linker's
  lto_opts=(-Wl,-mllvm,-slp-vectorize-hor=false)
fi
if [ "$profile" = speed ] && [ "$lld" = 1 ] && [ "$landing" = 0 ]; then
  cores=$(nproc 2>/dev/null || getconf _NPROCESSORS_ONLN 2>/dev/null ||
    sysctl -n hw.ncpu 2>/dev/null || echo 1)
  # shellcheck disable=SC2054 # -Wl,<flag> is one argument: the comma is the linker's
  lto_parts=(-Wl,--lto-partitions="$cores")
fi

# --runtime-objects and --runtime-from: the one-command link split in two, with
# every compile it held run at once. A `$CC -c` takes `common` and `optimise`,
# which is what the one command compiles each input with -- less
# -fuse-ld=lld and the -Wl, flags, which only speak to the linker -- so a
# runtime unit compiles to the same object either way: native code for debug,
# -flto bitcode for speed and size, which the link still optimises together
# with the program. The link takes the same line the profile always uses, with
# objects for sources.
compile=()
for flag in "${common[@]}"; do
  case "$flag" in -fuse-ld=*|-Wl,*) ;; *) compile+=("$flag") ;; esac
done
compile+=(${optimise[@]+"${optimise[@]}"})
# SQLite and gfx compile to native objects outside LTO, with `compile` less
# `slp`: they keep LLVM's default, which no bench of theirs was measured off.
native_compile=("${compile[@]}")
compile+=(${slp[@]+"${slp[@]}"})
# A program's modules are .ll alone, and clang warns that a -U it cannot
# apply to one went unused, so their compile leaves the FORTIFY pair out.
module_compile=()
for flag in "${compile[@]}"; do
  case "$flag" in -U_FORTIFY_SOURCE|-D_FORTIFY_SOURCE=*) ;; *) module_compile+=("$flag") ;; esac
done
# Waits for every job, not just the last, and fails when any of them did.
# bash 3.2 has no `wait -n`, so the jobs are waited for in order.
pids=()
join_jobs() {
  local failed=0 pid
  for pid in ${pids[@]+"${pids[@]}"}; do
    wait "$pid" || failed=1
  done
  pids=()
  return "$failed"
}
# The compiles are this script's children, so a signal that stops it stops
# them too, before anything they write into is removed. A finished script
# has waited for every one of them, so there is nothing left to stop.
stop_jobs() {
  if [ ${#pids[@]} -gt 0 ]; then
    kill "${pids[@]}" 2>/dev/null || true
    wait "${pids[@]}" 2>/dev/null || true
    pids=()
  fi
}
work=""
trap 'stop_jobs; [ -z "$work" ] || rm -rf -- "$work"' EXIT
trap 'exit 130' INT
trap 'exit 143' TERM
# A link's own objects go in a private directory of its own and go with it.
make_work() {
  [ -n "$work" ] || work=$(mktemp -d "${TMPDIR:-/tmp}/nish-link.XXXXXX")
}
# -g on a wasm profile (wasm, wasm-host, wasi). The link keeps the `name`
# section and the DWARF (no --strip-all), but clang starts binaryen's wasm-opt
# itself after any wasm link that carries an -O flag, when wasm-opt is on PATH,
# and that run, told no -g, drops the `name` section. So a -g build compiles
# each input alone, `wasm_objects <compile flags...> -- <inputs...>`, and links
# the objects with no -O flag, as NISH_WASM_OPT=0 does: what clang compiles in
# a one-step link is compiled here (.ll, .c, .bc, .s, ...), and what it hands
# straight to wasm-ld (.o, .a) passes through. Sets `objects`.
wasm_objects() {
  local flags=()
  while [ "$1" != -- ]; do flags+=("$1"); shift; done
  shift
  make_work
  objects=()
  local i object
  for i in "$@"; do
    case "$i" in
      *.o|*.a) objects+=("$i") ;;
      *)
        object="$work/wasm-${#objects[@]}.o"
        "$CC" "${flags[@]}" -c "$i" -o "$object"
        objects+=("$object") ;;
    esac
  done
}
# What a wasm link strips: everything but what runs, unless -g keeps the names
# and the DWARF for a profiler or a debugger.
wasm_strip=("-Wl,--strip-all")
if [ "$debug" = 1 ]; then wasm_strip=(); fi
# The wasm profiles' level (#3267). By default every unit compiles -Oz on its
# own and the link only joins them: the smallest module. --opt speed compiles
# every unit -O2 -flto, so the inputs reach wasm-ld as bitcode and are
# optimised as one module there (-Wl,--lto-O2, which is wasm-ld's default,
# named so the link line says it): a decoder's calls into another module's
# tokenizer inline. SQLite, compiled to an object apart, takes -O2 alone.
# --cpu simd128 adds -msimd128 to every unit, which turns on the runtime's
# NISH_SIMD_WASM paths and lowers nish:simd to 128-bit lanes; --threads on
# wasm-host has it already, and adds it once.
wasm_level=(-Oz)
wasm_sqlite_level=(-Oz)
wasm_lto=()
if [ "$opt" = speed ]; then wasm_level=(-O2 -flto); wasm_sqlite_level=(-O2); wasm_lto=("-Wl,--lto-O2"); fi
wasm_simd=()
if [ "$cpu" = simd128 ]; then wasm_simd=(-msimd128); fi
# The WASI sysroot and compiler-rt's builtins, for the two links that stand on
# wasi-libc. <who> opens the message when one is missing.
find_wasi_sysroot() {                  # <who>: sets `sysroot`
  local d
  sysroot=${WASI_SYSROOT:-}
  for d in /usr/lib/wasi-sysroot /opt/wasi-sdk/share/wasi-sysroot /usr/share/wasi-sysroot; do
    [ -n "$sysroot" ] || { [ -d "$d" ] && sysroot=$d; }
  done
  if [ -z "$sysroot" ] || [ ! -d "$sysroot/lib" ]; then
    echo "error: $1 needs a WASI sysroot (wasi-libc headers and libc.a) and none was found." >&2
    echo "       Install wasi-sdk's sysroot (https://github.com/WebAssembly/wasi-sdk/releases: wasi-sysroot-<ver>.tar.gz," >&2
    echo "       or apt install wasi-libc) and set WASI_SYSROOT=<dir> if it is not in one of the default locations" >&2
    echo "       (/usr/lib/wasi-sysroot, /opt/wasi-sdk/share/wasi-sysroot, /usr/share/wasi-sysroot). See docs/INSTALL.md." >&2
    exit 2
  fi
}
find_wasi_builtins() {                 # <who>: sets `builtins`, the archive, and `libs`, empty when clang finds it itself
  local f
  # clang links compiler-rt's wasm32 builtins from its resource dir (wasi-sdk and Debian's
  # libclang-rt-<ver>-dev-wasm32 put it there); wasi-libc's strtoll needs its __multi3.
  # Otherwise look for wasi-sdk's separate libclang_rt.builtins-wasm32-wasi-<ver>.tar.gz
  # unpacked next to the sysroot, or WASI_BUILTINS=<file>, and name libc explicitly
  # (wasi-libc's libc.a includes libm) so clang stops looking for the archive itself.
  libs=()
  builtins="$("$CC" -print-resource-dir)/lib/wasi/libclang_rt.builtins-wasm32.a"
  if [ ! -f "$builtins" ]; then
    for f in "${WASI_BUILTINS:-}" "$sysroot/lib/wasm32-wasi/libclang_rt.builtins-wasm32.a" \
             "$sysroot/lib/libclang_rt.builtins-wasm32.a" "$sysroot"/../libclang_rt.builtins-wasm32*/libclang_rt.builtins-wasm32.a; do
      if [ -n "$f" ] && [ -f "$f" ]; then builtins=$f; libs=(-nodefaultlibs -lc "$f"); break; fi
    done
    if [ ${#libs[@]} -eq 0 ]; then
      echo "error: $1 needs compiler-rt's wasm32 builtins (libclang_rt.builtins-wasm32.a) and clang has none." >&2
      echo "       Install libclang-rt-<ver>-dev-wasm32, or unpack wasi-sdk's libclang_rt.builtins-wasm32-wasi-<ver>.tar.gz" >&2
      echo "       into $sysroot/lib/wasm32-wasi/ or point WASI_BUILTINS at the .a file. See docs/INSTALL.md." >&2
      exit 2
    fi
  fi
}
# What a package's C compiles with for a page.
if [ "$page_c" = 1 ] || { [ -n "$link_depends" ] && [[ "$profile" = wasm* ]]; }; then
  find_wasi_sysroot "a page that links C"
  page_libc="$(cd "$(dirname "$0")/../runtime" && pwd)/page-libc"
  page_compile=(--target=wasm32-wasi --sysroot="$sysroot" -isystem "$page_libc" -mbulk-memory -ffp-contract=off -ffunction-sections -fdata-sections)
  if [ "$debug" = 1 ]; then page_compile+=(-g); fi
  # An object, never LTO bitcode, whose triple would be the sysroot's: a page's
  # own sources take page_source instead.
  source_compile=("${page_compile[@]}" "${wasm_sqlite_level[@]}" ${wasm_simd[@]+"${wasm_simd[@]}"})
  if [ -n "$link_depends" ]; then exec "$CC" "${source_compile[@]}" "${depends[@]}"; fi
fi
# A CC named by a relative path is named from here, not from a unit's directory.
case "$CC" in /*) ;; */*) CC="$(pwd)/$CC" ;; esac

# Windows (WP79 S2) probes a large frame its own way, by calling mingw-w64's
# ___chkstk_ms, and x86-64's COFF backend reads a function's `probe-stack`
# attribute as the name of the function to call instead: left in, every frame
# past a page calls a symbol named `inline-asm` and the link fails. A module's
# copy without the attribute is linked in its place, under its own name so a
# --modules-at object keeps its key.
if [ "$windows" = 1 ] && [ ${#lls[@]} -gt 0 ]; then
  make_work
  for n in "${!inputs[@]}"; do
    case "${inputs[$n]}" in
      *.ll)
        mkdir -p -- "$work/coff/$n"
        unprobed="$work/coff/$n/${inputs[$n]##*/}"
        sed 's/ "probe-stack"="inline-asm"//g' -- "${inputs[$n]}" > "$unprobed"
        inputs[$n]=$unprobed ;;
    esac
  done
fi

# SQLite's compile-time options (https://sqlite.org/compile.html): the set the
# SQLite project recommends for a program that needs none of the legacy
# behaviours, less three of it. SQLITE_OMIT_DECLTYPE is left out because it
# removes sqlite3_column_decltype, which a binding reads to tell a column's
# declared type. SQLITE_OMIT_AUTOINIT is left out because it makes a call
# before sqlite3_initialize() undefined behaviour, and the check it saves is
# a branch in a few entry points. Double-quoted strings are identifiers only. There are no memory
# statistics, no progress callback, no shared cache and no loadable extensions.
# SQLITE_MAX_EXPR_DEPTH is 100 where that set has 0, which is no limit, because
# SQLite walks an expression by recursion. SQLite's own default is 1000, which
# takes about 490 KiB of stack at -O3: a macOS thread has 512 KiB, and a wasi
# module 64 KiB (docs/security/sqlite.md, "Compile options").
# A program has one thread unless it was built with --threads. SQLite takes no
# mutex for one thread (THREADSAFE=0). Under --threads it is multi-thread mode
# (=2): no mutex guards a connection, so a program must not share one across
# threads. wasi has no threads, so it gets 0 whatever the module says.
# NISH_SQLITE_CFLAGS is appended: `read` takes its first line and splits it on
# whitespace, so a word cannot hold a space and a quote is an ordinary character. A relative
# path in it (-Iinclude) resolves against runtime/sqlite/, the directory every
# unit is compiled from. A -D or -U in it for one of these names replaces the
# default, so the compile does not warn about a macro defined twice.
# SQLITE_OMIT_UTF16 is not a default, and NISH_SQLITE_CFLAGS=-DSQLITE_OMIT_UTF16
# is the documented opt-in (docs/guide/using-nish/cli.md). By nm it removes 20 of the
# 22 sqlite3_*16 functions the default defines (sqlite3_column_bytes16 and
# sqlite3_value_bytes16 stay), and SQLite then takes every database file to be
# UTF-8, so a UTF-16 file with tables answers SQLITE_CORRUPT. For that it saves
# about 3 KB of a linked program's .text (0.3% under speed, 0.4% under size),
# and may cost time: bench/sqlite's insert median rose 6.3%, but how much is
# not settled (docs/security/sqlite.md). tests/run.js pins both: the default
# keeps sqlite3_column_text16, and the opt-in links nish/sqlite.
if [ "$threads" = 1 ] && [ "$profile" != wasi ]; then sqlite_threadsafe=2; else sqlite_threadsafe=0; fi
sqlite_extra=()
read -r -a sqlite_extra <<< "${NISH_SQLITE_CFLAGS:-}"
sqlite_defs=()
for d in -DSQLITE_DQS=0 -DSQLITE_DEFAULT_MEMSTATUS=0 -DSQLITE_DEFAULT_WAL_SYNCHRONOUS=1 \
         -DSQLITE_LIKE_DOESNT_MATCH_BLOBS -DSQLITE_MAX_EXPR_DEPTH=100 -DSQLITE_OMIT_DEPRECATED \
         -DSQLITE_OMIT_PROGRESS_CALLBACK -DSQLITE_OMIT_SHARED_CACHE -DSQLITE_USE_ALLOCA \
         -DSQLITE_OMIT_LOAD_EXTENSION "-DSQLITE_THREADSAFE=$sqlite_threadsafe"; do
  name=${d#-D}; name=${name%%=*}
  keep=1
  for e in ${sqlite_extra[@]+"${sqlite_extra[@]}"}; do
    case "$e" in "-D$name"|"-D$name="*|"-U$name") keep=0 ;; esac
  done
  if [ "$keep" = 1 ]; then sqlite_defs+=("$d"); fi
done
sqlite_defs+=(${sqlite_extra[@]+"${sqlite_extra[@]}"})

# The units of runtime/sqlite/: every *.c but sqlite3.c, the amalgamation,
# which nish-sqlite.c compiles by including it. SQLite's B-tree and record
# functions are static there, and the cursor adapter calls them, so the two
# must be one translation unit (docs/sqlite-cursor.md, "The build decision").
# One name a line; callers read them with `while read`, so a name is never
# split on spaces.
sqlite_unit_names() {
  local unit
  for unit in "$sqlite_dir"/*.c; do
    unit=${unit##*/}
    [ "$unit" = sqlite3.c ] || printf '%s\n' "$unit"
  done
}
# Compiles every unit of runtime/sqlite/ with the flags given, all at once,
# into $1/<unit>.o. Each unit is compiled from inside runtime/sqlite/ by its
# bare name, as the runtime is, so -g's DWARF names no directory the link was
# started in. Each is compiled to native code even where the profile compiles
# to LTO bitcode, because nish-sqlite.c holds the 9.6 MB amalgamation. As
# bitcode, every link of a program that uses it would generate its code
# again: measured on a program that opens a database and runs a query, that
# is 10.6 s a link at -O3, against 0.04 s for the native object. So `-flto`
# comes off.
sqlite_units() {
  local to=$1 unit flag
  local -a flags
  shift
  while IFS= read -r unit; do
    flags=()
    for flag in "$@"; do
      case "$flag" in -flto) ;; *) flags+=("$flag") ;; esac
    done
    (cd -- "$sqlite_dir" && exec "$CC" "${flags[@]}" "${sqlite_defs[@]}" -I. -c "$unit" -o "$to/${unit%.c}.o") &
    pids+=("$!")
  done < <(sqlite_unit_names)
  join_jobs || { echo "error: runtime/sqlite/ did not compile" >&2; exit 1; }
}
# Adds the objects of runtime/sqlite/ to this link, in the order of the units.
# They are compiled into the link's own directory with the flags given, or
# taken from --sqlite-from. Nothing is added for a module that does not call
# SQLite.
sqlite_objects() {
  local from=$sqlite_from unit
  [ "$sqlite_wanted" = 1 ] || return 0
  if [ -z "$from" ]; then
    make_work
    from="$work/sqlite"
    mkdir -p -- "$from"
    sqlite_units "$from" "$@"
  fi
  while IFS= read -r unit; do
    [ -f "$from/${unit%.c}.o" ] || { echo "error: --sqlite-from: $from/${unit%.c}.o is missing" >&2; exit 2; }
    inputs+=("$from/${unit%.c}.o")
  done < <(sqlite_unit_names)
}

# The units of runtime/gfx/, by name, in the order they are linked.
gfx_unit_names() {
  (cd -- "$gfx_dir" && for unit in *.c; do [ -f "$unit" ] && printf '%s\n' "$unit"; done)
}
# Adds the objects of runtime/gfx/ and the libraries they call to this link.
# Each unit is compiled into the link's own directory, by its bare name from
# inside runtime/gfx/ as sqlite_units does, with the flags given less -flto:
# the shim is a thin layer over two native libraries, so there is nothing for
# LTO to see through. The libraries are static archives; what else each needs
# is the system's: on Linux, pthreads and dlopen (SDL opens its Wayland and
# X11 client libraries at run time) and libm; on macOS, the frameworks SDL's
# Cocoa and CoreAudio drivers and wgpu-native's Metal backend call; on Windows
# (`$windows`, whatever the host), the system DLLs' import libraries SDL's
# Windows and WASAPI drivers and wgpu-native's DX12 backend and Rust standard
# library reference, found by linking (docs/wp89-gfx.md, "S10"). The shim's
# pthread_mutex_* comes from mingw-w64's winpthreads under -static, and there
# is no dlopen to name. Nothing is added for a module that does not call
# runtime/gfx/.
gfx_libs=()
gfx_objects() {
  local unit flag
  local -a flags
  [ "$gfx_wanted" = 1 ] || return 0
  make_work
  mkdir -p -- "$work/gfx"
  flags=()
  for flag in "$@"; do
    case "$flag" in -flto) ;; *) flags+=("$flag") ;; esac
  done
  while IFS= read -r unit; do
    (cd -- "$gfx_dir" && exec "$CC" "${flags[@]}" -I. -I"$gfx_prefix/include" -c "$unit" -o "$work/gfx/${unit%.c}.o") ||
      { echo "error: runtime/gfx/$unit did not compile" >&2; exit 1; }
    # On Windows the shim goes ahead of the program's units: its strong
    # nishPageGfxPresent must reach lld before the module's weak default (the
    # compiler's page-module stub), or lld's COFF LTO reports the two as a
    # duplicate symbol rather than taking the strong one.
    if [ "$windows" = 1 ]; then inputs=("$work/gfx/${unit%.c}.o" "${inputs[@]}")
    else inputs+=("$work/gfx/${unit%.c}.o")
    fi
  done < <(gfx_unit_names)
  gfx_libs=(-L"$gfx_prefix/lib" -lSDL3 -lwgpu_native)
  case "$(uname -s)-$windows" in
    *-1)
      for flag in pthread ws2_32 userenv ntdll gdi32 ole32 winmm imm32 version uuid; do
        gfx_libs+=("-l$flag")
      done ;;
    Darwin-*)
      for flag in Cocoa CoreFoundation CoreVideo Foundation IOKit Carbon Metal QuartzCore CoreAudio AudioToolbox; do
        gfx_libs+=(-framework "$flag")
      done
      gfx_libs+=(-weak_framework UniformTypeIdentifiers) ;;
    *) gfx_libs+=(-pthread -ldl) ;;
  esac
}

if [ -n "$sqlite_to" ]; then
  mkdir -p -- "$sqlite_to"
  sqlite_to=$(cd -- "$sqlite_to" && pwd)
  sqlite_units "$sqlite_to" "${native_compile[@]}"
  exit 0
fi

if [ -n "$objects_to" ]; then
  runtime=""
  for i in "${inputs[@]}"; do
    case "$i" in
      */runtime.c|runtime.c) runtime="$i" ;;
      */runtime-*.c|runtime-*.c) ;;     # its siblings, added above
      *) echo "error: --runtime-objects compiles the runtime alone, not $i" >&2; exit 2 ;;
    esac
  done
  [ -n "$runtime" ] || { echo "error: --runtime-objects needs runtime/runtime.c" >&2; exit 2; }
  mkdir -p -- "$objects_to"
  objects_to=$(cd -- "$objects_to" && pwd)
  # Each unit is compiled from inside its own directory, by its bare name, so
  # an object holds no trace of where the compile was started: -g's DWARF names
  # the file `runtime.c` in the runtime's own directory, whichever directory
  # the first link that compiled it was run in.
  runtime_dir=$(dirname -- "$runtime")
  for unit in runtime.c $halves runtime-async.c runtime-keychain.c; do
    (cd -- "$runtime_dir" && exec "$CC" "${compile[@]}" -c "$unit" -o "$objects_to/${unit%.c}.o") &
    pids+=("$!")
  done
  join_jobs || { echo "error: the runtime did not compile" >&2; exit 1; }
  exit 0
fi

if [ -n "$objects_from" ]; then
  for unit in runtime.c $halves; do
    [ -f "$objects_from/${unit%.c}.o" ] || { echo "error: --runtime-from: $objects_from/${unit%.c}.o is missing" >&2; exit 2; }
  done
  make_work
  objects=()
  n=0
  for i in "${inputs[@]}"; do
    case "$i" in */runtime.c|runtime.c) echo "error: --runtime-from links the runtime in $objects_from, so $i is not an input" >&2; exit 2 ;; esac
    n=$((n + 1))
    object="$work/$n.o"
    if [ -n "$modules_at" ]; then
      case "$i" in
        *.ll)
          name=${i##*/}
          object="$modules_at/${name%.ll}.o"
          # An object the caller left there is this module's, compiled before.
          if [ -f "$object" ]; then objects+=("$object"); continue; fi ;;
      esac
    fi
    "$CC" "${module_compile[@]}" -c "$i" -o "$object" &
    pids+=("$!")
    objects+=("$object")
  done
  join_jobs || { echo "error: a module did not compile" >&2; exit 1; }
  # In the order the one-command link names them: the inputs, then runtime.c
  # and its siblings.
  for unit in runtime.c $halves; do
    objects+=("$objects_from/${unit%.c}.o")
  done
  wanted_units=""
  if [ "$async_wanted" = 1 ]; then wanted_units="runtime-async"; fi
  if [ "$keychain_wanted" = 1 ]; then wanted_units="$wanted_units runtime-keychain"; fi
  for unit in $wanted_units; do
    [ -f "$objects_from/$unit.o" ] || { echo "error: --runtime-from: $objects_from/$unit.o is missing" >&2; exit 2; }
    objects+=("$objects_from/$unit.o")
  done
  inputs=("${objects[@]}")
  # clang runs dsymutil itself when one command compiles and links with -g on
  # macOS; a link of objects does not, so it is run here, while the program's
  # objects the debug map points at are still there.
  if [ "$debug" = 1 ] && [ "$(uname -s)" = Darwin ]; then dsym=1; else dsym=0; fi
fi

# The ${arr[@]+"${arr[@]}"} spelling below is not a style tic: macOS ships bash
# 3.2 (Apple will not ship GPLv3), where expanding an empty array as "${arr[@]}"
# under `set -u` is a fatal "unbound variable" -- bash 4.4 made it legal, which is
# why Linux never noticed. `pgo`, `elf`, `strip_flag` and `libs` are all empty on
# ordinary builds, so please do not simplify these back.
if [ -n "$lib" ]; then
  # A native object in place of LTO bitcode, which a host's linker may not
  # read, and default visibility: what is not listed below is made local.
  native_compile=(-fPIC)
  for flag in "${compile[@]}"; do
    case "$flag" in -flto|-fvisibility=hidden) ;; *) native_compile+=("$flag") ;; esac
  done
fi
case "$profile" in debug|speed|size) sqlite_objects "${native_compile[@]}"; gfx_objects "${native_compile[@]}" ;; esac
# A package's own C sources join the inputs here, after the runtime's halves
# and SQLite were decided from the IR alone, so a source can neither stand in
# for runtime.c nor be taken for one of its siblings. clang compiles each by
# its .c name on the one link line, with the profile's flags, unless it has a
# --link-include, --link-define or --link-std: those are one package's, and a flag on the
# link line is every input's, so such a source is compiled here on its own. So
# is each C++ source: `clang++` on the link line would read the C there as C++.
# The files a package ships built follow, then where to look and what for.
own_flags() {                          # <n>: sets `own`, the -I, -D and -std of link_sources[n]
  local i
  own=()
  for ((i = 0; i < ${#link_flags[@]}; i++)); do
    if [ "${link_flag_of[$i]}" = $(($1 + 1)) ]; then own+=("${link_flags[$i]}"); fi
  done
}
if [ "$page_c" = 0 ] && [ $((${#link_libs[@]} + ${#link_sources[@]} + ${#link_dirs[@]} + ${#link_prebuilt[@]} + ${#link_frameworks[@]} + ${#link_rpaths[@]})) -gt 0 ]; then
  case "$profile" in
    debug|speed|size) ;;
    *) echo "error: --link-lib, --link-source, --link-dir, --link-prebuilt, --link-framework and --link-rpath take the debug, speed, size, wasm and wasm-host profiles, not '$profile'" >&2; exit 2 ;;
  esac
  link_darwin="$darwin"
  if [ -z "$cross_target" ] && [ "$(uname -s)" = Darwin ]; then link_darwin=1; fi
  if [ ${#link_frameworks[@]} -gt 0 ] && [ "$link_darwin" = 0 ]; then
    echo "error: --link-framework takes a macOS link" >&2; exit 2
  fi
  if [ ${#link_rpaths[@]} -gt 0 ] && [ "$windows" = 1 ]; then
    echo "error: --link-rpath: a Windows binary has no run path" >&2; exit 2
  fi
  if [ ${#link_rpaths[@]} -gt 0 ] && [ "$android" = 1 ]; then
    echo "error: --link-rpath: a static Android binary has no run path" >&2; exit 2
  fi
  source_compile=("${compile[@]}")
  if [ -n "$lib" ]; then source_compile=("${native_compile[@]}"); fi
  cxx=0
  for ((n = 0; n < ${#link_sources[@]}; n++)); do
    own_flags "$n"
    source_cc=("$CC")
    if is_cxx "${link_sources[$n]}"; then
      source_cc+=(--driver-mode=g++)
      cxx=1
    elif [ ${#own[@]} = 0 ]; then
      inputs+=("${link_sources[$n]}"); continue
    fi
    make_work
    "${source_cc[@]}" "${source_compile[@]}" ${own[@]+"${own[@]}"} -c "${link_sources[$n]}" -o "$work/link$n.o" &
    pids+=("$!")
    inputs+=("$work/link$n.o")
    # As for the runtime's objects above: clang does not run dsymutil for these.
    # A static library is no linked image, and a shared one asks for its own.
    if [ "$debug" = 1 ] && [ -z "$lib" ] && [ "$(uname -s)" = Darwin ]; then dsym=1; fi
  done
  join_jobs || { echo "error: a --link-source did not compile" >&2; exit 1; }
  # Every object goes before every archive: GNU ld takes from an archive only
  # what an input before it asked for.
  for i in ${link_prebuilt[@]+"${link_prebuilt[@]}"}; do
    case "$i" in *.a) ;; *) inputs+=("$i") ;; esac
  done
  for i in ${link_prebuilt[@]+"${link_prebuilt[@]}"}; do
    case "$i" in *.a) inputs+=("$i") ;; esac
  done
  # The C++ standard library, by the name clang++ gives it for this target,
  # after the libraries that may ask for it. -### prints the link and runs none.
  cxx_lib=()
  if [ "$cxx" = 1 ]; then
    cxx_name=$("$CC" --driver-mode=g++ ${cross_flags[@]+"${cross_flags[@]}"} -### /dev/null 2>&1 | grep -Eo '"-l(std)?c[+][+]"' | head -n 1 || true)
    if [ -z "$cxx_name" ]; then
      echo "error: a --link-source is C++, and $CC names no C++ standard library for this target" >&2; exit 2
    fi
    cxx_name="${cxx_name#\"}"
    cxx_lib=("${cxx_name%\"}")
  fi
  link_libs=(${link_dirs[@]+"${link_dirs[@]}"} ${link_libs[@]+"${link_libs[@]}"} ${cxx_lib[@]+"${cxx_lib[@]}"} ${link_frameworks[@]+"${link_frameworks[@]}"})
  for i in ${link_rpaths[@]+"${link_rpaths[@]}"}; do
    # shellcheck disable=SC2016 # $ORIGIN is the loader's word, not the shell's
    if [ "$link_darwin" = 1 ]; then i="${i/#'$ORIGIN'/@loader_path}"; fi
    link_libs+=(-Xlinker -rpath -Xlinker "$i")
  done
fi
link_libs+=(${keychain_libs[@]+"${keychain_libs[@]}"})
# Compiles link_sources[<n>] for a page, with its `own` flags, to link<n>.o.
# Under --opt speed that is LTO bitcode, so a short C function inlines into the
# Nish that calls it. Clang writes the source's IR against the sysroot first,
# then compiles that IR for the page's own target, as it does the compiler's
# .ll: the linker warns of bitcode whose target is not the page's. LLVM inlines
# only into a caller with every wasm feature of the callee, and the compiler's
# .ll names simd128 at most, so the C asks for no other. The link gives the
# whole module the features of any one function, the runtime's among them.
page_source() {                        # <n>
  local compile=("$CC" "${source_compile[@]}" ${own[@]+"${own[@]}"} -c "${link_sources[$1]}")
  if [ "$opt" != speed ]; then "${compile[@]}" -o "$work/link$1.o"; return; fi
  "${compile[@]}" -mcpu=mvp -mno-bulk-memory -emit-llvm -Xclang -disable-llvm-passes -o "$work/link$1.bc" &&
    "$CC" "${wasm_compile[@]}" -c "$work/link$1.bc" -o "$work/link$1.o"
}
# Runs `page_link`, the link of a page with C, and says of a refusal what the
# page can do about it.
run_page_link() {
  local name undefined status=0
  "${page_link[@]}" "$@" 2> "$work/page.err" || status=$?
  if [ "$status" = 0 ]; then
    cat "$work/page.err" >&2
    # The linker only warns of this, and puts a trap where the call was.
    if grep -q 'function signature mismatch' "$work/page.err"; then
      rm -f "$out"
      echo "error: a declare function and its C function do not take or answer the same types: a page's size_t, long and pointer are 32 bits" >&2
      exit 2
    fi
    return
  fi
  # An object of another target stops the link; in an archive it is only passed
  # over, and what it defines is then undefined.
  if grep -Eq 'unknown file type|neither Wasm object file nor LLVM bitcode' "$work/page.err"; then
    cat "$work/page.err" >&2
    echo "error: a page links wasm: build that --link-prebuilt with --target=wasm32-wasi" >&2
    exit 2
  fi
  undefined=$(sed -nE 's/.*undefined symbol: (.*)$/\1/p' "$work/page.err" | sort -u)
  if [ -n "$undefined" ]; then
    while IFS= read -r name; do
      echo "error: nothing in the page defines $name: the source that does belongs in the package's nish.link sources, and a page's C library has no other" >&2
    done <<< "$undefined"
    exit 2
  fi
  cat "$work/page.err" >&2
  if grep -q 'initial memory too small' "$work/page.err"; then
    echo "error: a page with C has a 1 MiB stack and, where the C allocates, a heap of ${c_heap_mib:-16} MiB, which do not fit its --memory $memory_mib: name a larger --memory or a smaller --c-heap" >&2
    exit 2
  fi
  exit 1
}
# A page whose C has constructors exports `_initialize` (runtime/page-libc.c),
# which runs them once. The link map lists `__wasm_call_ctors` only when there
# is a constructor for it to call, so a page with none exports nothing of C's. A
# --link-prebuilt always has it, so what a library holds is not guessed at.
link_page_c() {
  join_jobs || { echo "error: a --link-source did not compile" >&2; exit 1; }
  if [ ${#link_prebuilt[@]} = 0 ]; then
    run_page_link "-Wl,-Map=$work/page.map"
    if ! grep -q '(__wasm_call_ctors)' "$work/page.map"; then return; fi
  fi
  run_page_link -Wl,--export=_initialize
}
# Refuses a page that still imports what its C asked for.
check_page_c() {
  local i lls=()
  for i in "${inputs[@]}"; do
    case "$i" in *.ll) lls+=("$i") ;; esac
  done
  # The IR of a companion says which imports the header gave its functions.
  for ((i = 0; i < ${#link_sources[@]}; i++)); do
    if [ -n "${link_hosts[$i]}" ]; then
      own_flags "$i"
      "$CC" "${source_compile[@]}" ${own[@]+"${own[@]}"} -S -emit-llvm "${link_sources[$i]}" -o "$work/host$i.ll" ||
        { rm -f "$out"; echo "error: a --link-source did not compile" >&2; exit 1; }
      lls+=("$work/host$i.ll")
    fi
  done
  if ! "${NODE:-node}" "$page_libc/check.mjs" "$out" ${lls[@]+"${lls[@]}"}; then
    rm -f "$out"
    exit 2
  fi
}
# --lib: one object holding every input, with nothing global but the names on
# `$work/keep`, then an archive of it or a shared object linked from it.
llvm_tool() {                          # <name>: LLVM's, beside $CC or on PATH, else the system's
  local tool
  tool=$("$CC" "-print-prog-name=llvm-$1")
  if command -v "$tool" >/dev/null 2>&1; then echo "$tool"; return; fi
  command -v "$1" || { echo "error: --lib needs llvm-$1 or $1" >&2; return 1; }
}
build_library() {
  local i n=0 darwin=0 objects=() joined=() flags=(${cross_flags[@]+"${cross_flags[@]}"}) defines=() name threaded nm ar objcopy
  case "$(uname -s)" in Darwin) darwin=1 ;; esac
  nm=$(llvm_tool nm)
  if [ "$lib" = static ]; then ar=$(llvm_tool ar); fi
  if [ "$darwin" = 0 ]; then objcopy=$(llvm_tool objcopy); fi
  # Joining objects does not compare a thread-local `nish_arena` with a plain
  # one, which the ordinary link refuses, so a half-threaded build stops here.
  for i in ${lls[@]+"${lls[@]}"}; do
    if grep -q '^@nish_arena = external thread_local' "$i"; then threaded=1; else threaded=0; fi
    if [ "$threaded" != "$threads" ] && grep -q '^@nish_arena = external ' "$i"; then
      echo "error: $i and the runtime differ on --threads: pass it to both nish and build.sh, or to neither" >&2
      exit 2
    fi
  done
  make_work
  for i in "${inputs[@]}"; do
    case "$i" in *.o|*.a) objects+=("$i"); continue ;; esac
    n=$((n + 1))
    objects+=("$work/lib$n.o")
    # clang warns of the C-only flags `native_compile` holds on a .ll.
    "$CC" "${native_compile[@]}" -Wno-unused-command-line-argument -c "$i" -o "$work/lib$n.o" &
    pids+=("$!")
  done
  join_jobs || { echo "error: a module did not compile" >&2; exit 1; }

  if [ -n "$lib_exports" ]; then
    cat -- "$lib_exports" > "$work/exports"
  else
    # An external definition has no linkage or visibility word after `define`.
    for i in ${lls[@]+"${lls[@]}"}; do
      { grep -E '^define ' "$i" || true; } |
        { grep -Ev '^define (dso_local )?(internal|private|linkonce|linkonce_odr|weak|weak_odr|available_externally|hidden|protected) ' || true; } |
        sed -nE 's/^[^@]*@"?([^"(]+)"?\(.*/\1/p'
    done > "$work/exports"
  fi
  # The preprocessor drops nish.h's comments, which name functions a host
  # cannot call.
  if [ "$threads" = 1 ]; then defines=(-DNISH_THREADS=1); fi
  "$CC" -E -P ${defines[@]+"${defines[@]}"} ${flags[@]+"${flags[@]}"} "$lib_runtime/nish.h" > "$work/nish.i" || exit 1
  grep -oE 'nish_[A-Za-z0-9_]+' "$work/nish.i" > "$work/entries"

  if [ "$lld" = 1 ]; then flags+=(-fuse-ld=lld); fi
  "$CC" ${flags[@]+"${flags[@]}"} -r -nostdlib "${objects[@]}" -o "$work/all.o" || exit 1
  # Mach-O spells a C name with a leading underscore, and ld64 fails on a
  # listed name nothing defines, so the list is cut to what is defined.
  "$nm" -g --defined-only "$work/all.o" | sed -nE 's/^[0-9a-fA-F]* *[A-Za-z] //p' > "$work/defined"
  if [ "$darwin" = 1 ]; then sed 's/^_//' "$work/defined" > "$work/plain"; mv "$work/plain" "$work/defined"; fi
  name=$(grep -vxFf "$work/defined" "$work/exports" | head -n 1 || true)
  [ -z "$name" ] || { echo "error: --lib-exports names '$name', which no input defines" >&2; exit 1; }
  # Not a pipe: grep reads none of its input when `$work/defined` is empty, and
  # pipefail would then fail the build on the SIGPIPE that stops sort.
  sort -u "$work/exports" "$work/entries" > "$work/names"
  grep -xFf "$work/defined" "$work/names" > "$work/keep" || true
  if [ "$darwin" = 1 ]; then
    sed 's/^/_/' "$work/keep" > "$work/plain"; mv "$work/plain" "$work/keep"
    "$CC" ${flags[@]+"${flags[@]}"} -r -nostdlib "-Wl,-exported_symbols_list,$work/keep" "$work/all.o" -o "$work/library.o" || exit 1
  else
    "$objcopy" "--keep-global-symbols=$work/keep" "$work/all.o" "$work/library.o" || exit 1
  fi

  if [ "$lib" = static ]; then
    # `ar` adds to an archive that exists, so it writes a new one.
    "$ar" rcs "$work/library.a" "$work/library.o" || exit 1
    mv -f -- "$work/library.a" "$out"
    return
  fi
  if [ "$darwin" = 1 ]; then
    joined=(-dynamiclib -Xlinker -install_name -Xlinker "@rpath/${out##*/}" "-Wl,-exported_symbols_list,$work/keep")
    if [ "$debug" = 1 ]; then dsym=1; fi
  else
    # A call from one function of the library to another stays inside it, so two
    # Nish libraries in one process do not run each other's runtime. Data is
    # left out of the rule: the host reads `nish_arena` through nish.h, and a
    # host built without -fPIC holds the one copy both sides must use.
    # shellcheck disable=SC2054 # -Wl,<flag> is one argument: the comma is the linker's
    joined=(-shared -Xlinker -soname -Xlinker "${out##*/}" -Wl,-Bsymbolic-functions -Wl,-z,defs)
  fi
  if [ "$profile" != debug ]; then joined+=("${gc[@]}" ${strip_flag[@]+"${strip_flag[@]}"}); fi
  "$CC" "${common[@]}" -Wno-unused-command-line-argument "${joined[@]}" "$work/library.o" \
    ${link_libs[@]+"${link_libs[@]}"} "${syslibs[@]}" -o "$out"
}
case "$profile${lib:+ library}" in
  *" library") build_library ;;
  debug)
    "$CC" "${common[@]}" "${inputs[@]}" ${link_libs[@]+"${link_libs[@]}"} ${gfx_libs[@]+"${gfx_libs[@]}"} "${syslibs[@]}" -o "$out" ;;
  speed|size)
    # A link of --runtime-from objects compiles nothing, so it takes no `slp`.
    if [ -n "$objects_from" ]; then slp=(); fi
    "$CC" "${common[@]}" "${optimise[@]}" ${slp[@]+"${slp[@]}"} ${lto_parts[@]+"${lto_parts[@]}"} ${lto_opts[@]+"${lto_opts[@]}"} \
      "${gc[@]}" ${strip_flag[@]+"${strip_flag[@]}"} "${inputs[@]}" ${link_libs[@]+"${link_libs[@]}"} ${gfx_libs[@]+"${gfx_libs[@]}"} "${syslibs[@]}" -o "$out" ;;
  wasm|wasm-host)
    # A region's chunks come from malloc, and the freestanding wasm runtime
    # (runtime-wasm.c) has none, so IR that makes or enters one is refused here
    # rather than failing at the link on an undefined `nish_region_*`. The wasi
    # profile links runtime-region.c with the rest of the runtime.
    for i in ${inputs[@]+"${inputs[@]}"}; do
      case "$i" in
        *.ll) if grep -q "@nish_region_" "$i"; then
          echo "error: $i uses regions, which the $profile profile cannot link (it has no malloc); build it with --profile wasi" >&2
          exit 2
        fi ;;
      esac
    done
    # clang resolves wasm-ld next to its own binary first, then on PATH; ask it
    # rather than probing PATH so a Homebrew llvm without a PATH entry still works.
    wasm_ld=$("$CC" -print-prog-name=wasm-ld)
    if [ ! -x "$wasm_ld" ]; then
      echo "error: the $profile profile needs wasm-ld (install lld; on macOS: brew install llvm@18)" >&2
      exit 2
    fi
    # IR compiled for the host rather than with `--target wasm32` calls std/crypto/aes.ts's
    # AES kernels behind `nish_aes_hw`, std/crypto/sha256.ts's block function behind
    # `nish_sha256_hw`, std/crypto/chacha20poly1305.ts's keystream loop behind
    # `nish_chacha20_hw` and std/compress/checksum.ts's CRC-32 and Adler-32
    # kernels behind `nish_crc32_hw` and `nish_adler32_hw` (src/features/simd/kernels.ts). runtime-aes.c's, runtime-sha256.c's,
    # runtime-chacha20.c's and runtime-checksum.c's wasm32 builds answer 0 there,
    # so the Nish code runs, and
    # each is added only for such IR: every other module links the bytes it always did.
    # runtime-chacha20.c also holds `nish_dit_enter`, which std/crypto/ct.ts
    # calls for every module that uses its pair, and which does nothing on wasm32.
    # Each pair is a unit and a symbol that asks for it; chacha20 and checksum have
    # two, and the second pair sees the unit the first added, so it is added once.
    # A caller that names the unit itself is left alone, as `halves` leaves it:
    # one object named twice is a duplicate-symbol error.
    for pair in aes:aes_hw sha256:sha256_hw chacha20:chacha20_hw chacha20:dit_enter checksum:crc32_hw checksum:adler32_hw; do
      unit=${pair%%:*}
      symbol=${pair#*:}
      named=0
      wanted=0
      for i in ${inputs[@]+"${inputs[@]}"}; do
        case "$i" in
          */runtime-"$unit".c|runtime-"$unit".c) named=1 ;;
          *.ll) if grep -q "@nish_${symbol}(" "$i"; then wanted=1; fi ;;
        esac
      done
      if [ "$wanted" = 1 ] && [ "$named" = 0 ]; then
        inputs+=("$(cd "$(dirname "$0")/../runtime" && pwd)/runtime-$unit.c")
      fi
    done
    # IR of either kind that imports std/json or calls nish/bytes's byte-class runs
    # calls runtime-bytes.c's kernels (src/features/simd/kernels.ts), which compile freestanding:
    # the scalar path, or the 128-bit one under -msimd128. It is added the same way,
    # only for such IR and only when the caller has not named it.
    bytes_named=0
    bytes_wanted=0
    for i in ${inputs[@]+"${inputs[@]}"}; do
      case "$i" in
        */runtime-bytes.c|runtime-bytes.c) bytes_named=1 ;;
        *.ll) if grep -qE '@nish_(bytes_skip_|json_put_string\()' "$i"; then bytes_wanted=1; fi ;;
      esac
    done
    if [ "$bytes_wanted" = 1 ] && [ "$bytes_named" = 0 ]; then
      inputs+=("$(cd "$(dirname "$0")/../runtime" && pwd)/runtime-bytes.c")
    fi
    # IR that builds a string (`+`, a template, `String(x)`, a number's digits)
    # or reads a number from one (`parseFloat`, `Number`, `parseInt`, #3178)
    # calls runtime-text.c, which compiles freestanding for wasm32 (WP50 stage 4).
    # It is added the same way, only for such IR and only when the caller has not
    # named it; it allocates through runtime-wasm.c's arena, so that is linked too.
    text_named=0
    text_wanted=0
    for i in ${inputs[@]+"${inputs[@]}"}; do
      case "$i" in
        */runtime-text.c|runtime-text.c) text_named=1 ;;
        *.ll) if grep -qE '@nish_(str_|f64_format|json_put_f64|parse_number)' "$i"; then text_wanted=1; fi ;;
      esac
    done
    if [ "$text_wanted" = 1 ] && [ "$text_named" = 0 ]; then
      inputs+=("$(cd "$(dirname "$0")/../runtime" && pwd)/runtime-text.c")
    fi
    # IR compiled for the host rounds through runtime-simd.c's `nish_floor` and its
    # kin behind the constructor `nish_round_init` (#943). runtime-wasm.c has their
    # wasm32 bodies, and it is added the same way when such IR does not name it;
    # so too for the four freestanding answers it gives in libc's place (#3178):
    # `console.log`'s `nish_print`, `secureZero`'s `nish_wipe`, and
    # `process.platform` and `process.arch`.
    wasm_named=0
    round_wanted=0
    for i in ${inputs[@]+"${inputs[@]}"}; do
      case "$i" in
        */runtime-wasm.c|runtime-wasm.c) wasm_named=1 ;;
        *.ll) if grep -qE '@nish_(round_init|print|wipe|platform|arch)\(' "$i"; then round_wanted=1; fi ;;
      esac
    done
    # `--profile wasm` exports every function the link defines, so the four
    # answers above and runtime-text.c's number reader are compiled only for IR
    # that names them; a module that does not keeps main's bytes (#3178).
    libc_wanted=0
    parse_wanted=0
    for i in ${inputs[@]+"${inputs[@]}"}; do
      case "$i" in
        *.ll)
          if grep -qE '@nish_(print|wipe|platform|arch)\(' "$i"; then libc_wanted=1; fi
          if grep -q '@nish_parse_number(' "$i"; then parse_wanted=1; fi ;;
      esac
    done
    if [ "$text_wanted" = 1 ]; then round_wanted=1; fi
    # Under wasm-host a program whose loader guards panics (one with module
    # storage or a host module: the compiler ends its IR with a
    # `; nish.sites <count>` line) reports each panic through the page's
    # `nish.panic` import, which runtime-wasm.c makes the call to when it is
    # compiled with NISH_WASM_HOST. Any other program links the bytes it always
    # did, with no import. IR with a tagged site links the runtime for the
    # import, or the panic would stay the silent trap of an undefined weak
    # stub; linked for that, it exports the arena entry points as any link of
    # runtime-wasm.c does, since a guarded loader that moves an array marks
    # and releases the arena around each call.
    host_panics=0
    if [ "$profile" = wasm-host ]; then
      for i in ${inputs[@]+"${inputs[@]}"}; do
        case "$i" in
          *.ll) if grep -qE '^; nish\.sites [0-9]+$' "$i"; then host_panics=1; fi ;;
        esac
      done
    fi
    if [ "$host_panics" = 1 ] && [ "$wasm_named" = 0 ] && [ "$round_wanted" = 0 ]; then
      for i in ${inputs[@]+"${inputs[@]}"}; do
        case "$i" in
          *.ll) if grep -qE '^[[:space:]]+call void @nish_panic[A-Za-z0-9_]*\(.*, !nish\.site !\{i32 ' "$i"; then round_wanted=1; fi ;;
        esac
      done
    fi
    # Root storage (WP55): a module with root storage defines its own
    # `nish_reset_arena`, which empties every root through the runtime's
    # nish_runtime_root_reset. Its IR links runtime-wasm.c, compiled with
    # NISH_WASM_ROOTS, which takes in the root keep and leaves the arena resets
    # to the IR. The definition is the trigger: a bare `declare` of the keep
    # (every `--runtime-decls` module has one) or a string spelling a name is
    # not. Without it the module links the bytes it always did: the wasm
    # profile exports every function it compiles.
    roots_wanted=0
    for i in ${inputs[@]+"${inputs[@]}"}; do
      case "$i" in
        *.ll) if grep -qE '^define void @nish_reset_arena\(' "$i"; then roots_wanted=1; round_wanted=1; fi ;;
      esac
    done
    # Wasm threads (WP89 §21): wasm-host under --threads links nish:parallel's
    # pool. runtime-parallel.c and runtime-cross.c are added for IR that runs a
    # range, a scope or a cross-thread copy, compiled with NISH_WASM_THREADS
    # beside runtime-wasm.c's locked heap; the memory is shared and imported
    # (and exported again, so a loader reads it as before), and the page
    # spawns the workers. A guarded program only: a worker's panic is raised
    # on the main thread through the loader's `nish.panic`. Roots are refused:
    # their reset empties one thread's arena while another allocates. Without
    # --threads such IR is refused here, as regions are, rather than at the link.
    wasm_threads=0
    par_wanted=0
    for i in ${inputs[@]+"${inputs[@]}"}; do
      case "$i" in
        *.ll) if grep -qE '@nish_(parallel_range|scope_|cross_)' "$i"; then par_wanted=1; fi ;;
      esac
    done
    # Two memories (WP59 S1, docs/wp59-wasm-arena-memory.md §3): linked with
    # two (resolved above) a wasm-host module keeps its own memory 0 to itself
    # and exports a second, memory 1, as `memory`, which only runtime-wasm.c's
    # nish_page_* helpers reach (LLVM loads and stores memory 0 alone). The
    # helpers are compiled with -mmultimemory and the runtime is linked for
    # them; the memory itself is added after wasm-ld, which declares one, by
    # runtime/wasm-memories.mjs. A threaded page's memory is shared and
    # imported, which the rewrite does not take. One memory links what it
    # always did.
    # A runtime linked only for the page helpers exports none of the arena's
    # entry points (WP59 S3, §5.8), unless the module's loader calls them,
    # which the compiler marks `; nish.arena` (src/codegen/emit.ts).
    page_only_runtime=0
    if [ "$wasm_memories" = 2 ]; then
      if [ "$threads" = 1 ]; then
        echo "error: $memories_named cannot link --threads: a threaded page's memory is shared and imported" >&2
        exit 2
      fi
      if [ "$round_wanted" = 0 ] && [ "$wasm_named" = 0 ]; then
        page_only_runtime=1
        for i in ${inputs[@]+"${inputs[@]}"}; do
          case "$i" in
            *.ll) if grep -q '^; nish\.arena$' "$i"; then page_only_runtime=0; break; fi ;;
          esac
        done
      fi
      round_wanted=1
    fi
    # The compile and the link must agree (WP59 S2): a module compiled for two
    # memories (by default under --target wasm32, or --memories 2 or
    # NISH_WASM_MEMORIES=2) marks its IR
    # `; nish.memories 2` (src/codegen/emit.ts), and its loader and exports copy
    # every value through memory 1. Linked with one, its exports would lend
    # into a memory the page does not read, so
    # the link refuses. A module compiled without the flag and linked with it
    # is warned about, not refused: its loader was written for one memory, so
    # it reads memory 1 for every value the module keeps in memory 0 (a returned
    # array or string, one handed to a host import, module storage), and it
    # writes an array argument there for an export that reads memory 0 (or
    # throws, where the link left out the arena it calls). The page gets wrong
    # answers but still cannot reach memory 0. Numbers and booleans cross as
    # before.
    for i in ${inputs[@]+"${inputs[@]}"}; do
      case "$i" in
        *.ll)
          if grep -q '^; nish\.memories 2$' "$i"; then
            if [ "$wasm_memories" != 2 ]; then
              echo "error: $i was compiled for two memories (the default for --target wasm32, --memories 2 or NISH_WASM_MEMORIES=2) but is linked with one: compile it with --memories 1, or link it with --profile wasm-host and the same setting (for a --threads page, compile it with --threads)" >&2
              exit 2
            fi
          elif [ "$wasm_memories" = 2 ] && grep -q '^define ' "$i"; then
            echo "warning: $i was compiled for one memory but is linked with two: no array, string or module storage will cross between it and the page, only numbers and booleans; compile it with --target wasm32 (or --memories 2), or link it with --memories 1" >&2
          fi ;;
      esac
    done
    if [ "$threads" = 1 ] && [ "$profile" = wasm-host ]; then
      if [ "$host_panics" = 0 ]; then
        echo "error: --threads under --profile wasm-host needs a program whose loader guards panics (module storage or a host module): a worker's panic is raised through it" >&2
        exit 2
      fi
      if [ "$roots_wanted" = 1 ]; then
        echo "error: --threads under --profile wasm-host cannot link root storage: a root reset empties one thread's arena while another allocates" >&2
        exit 2
      fi
      wasm_threads=1
      round_wanted=1
      if [ "$par_wanted" = 1 ]; then
        for unit in parallel cross; do
          named=0
          for i in ${inputs[@]+"${inputs[@]}"}; do
            case "$i" in */runtime-"$unit".c|runtime-"$unit".c) named=1 ;; esac
          done
          if [ "$named" = 0 ]; then inputs+=("$(cd "$(dirname "$0")/../runtime" && pwd)/runtime-$unit.c"); fi
        done
      fi
    elif [ "$par_wanted" = 1 ]; then
      echo "error: the IR runs nish:parallel, which the $profile profile links only as --profile wasm-host --threads" >&2
      exit 2
    fi
    if [ "$round_wanted" = 1 ] && [ "$wasm_named" = 0 ]; then
      inputs+=("$(cd "$(dirname "$0")/../runtime" && pwd)/runtime-wasm.c")
    fi
    # -mbulk-memory lowers llvm.memset/memcpy (`new Array<T>(n)`, `push` growth) to the
    # memory.fill/memory.copy instructions instead of libc calls the freestanding link lacks.
    wasm_compile=(-Wno-override-module --target=wasm32-unknown-unknown "${wasm_level[@]}" -nostdlib -mbulk-memory -ffp-contract=off)
    # The runtime's entry points a loader calls.
    arena_exports=(nish_arena_mark nish_arena_release nish_alloc_array nish_reset_arena nish_free_arena)
    # The wasm profile exports everything. --export-all exports the linker's own
    # __wasm_call_ctors too, and wasm-ld then takes the host to be the one that
    # runs the constructors: a Map's random hash key would stay all zeros
    # behind a host that does not. A program that asks for a key, which names
    # @nish_entropy (seedFromHost in src/features/collections/emit.ts) whether
    # it is handed over as IR, bitcode, an object or an archive, links
    # --export-dynamic, which exports what the inputs define with default
    # visibility and leaves wasm-ld to run the constructors before each export,
    # as it does under wasm-host. The runtime's functions are hidden, so the
    # ones a loader calls are named.
    wasm_exports=("-Wl,--export-all")
    for i in ${inputs[@]+"${inputs[@]}"}; do
      if LC_ALL=C grep -qa 'nish_entropy' "$i"; then
        wasm_exports=("-Wl,--export-dynamic")
        for name in "${arena_exports[@]}"; do wasm_exports+=("-Wl,--export-if-defined=$name"); done
        break
      fi
    done
    if [ "$roots_wanted" = 1 ]; then wasm_compile+=(-DNISH_WASM_ROOTS); fi
    if [ "$libc_wanted" = 1 ]; then wasm_compile+=(-DNISH_WASM_LIBC); fi
    if [ "$parse_wanted" = 1 ]; then wasm_compile+=(-DNISH_WASM_PARSE_NUMBER); fi
    # A threaded page also traces with simd (WP101 S4): -msimd128 lowers a nish:simd
    # vector to wasm's 128-bit lanes instead of one lane at a time. Every browser
    # with shared-memory threads runs simd128 too.
    if [ "$wasm_threads" = 1 ]; then wasm_compile+=(-matomics -msimd128 -DNISH_WASM_THREADS); fi
    if [ "$wasm_threads" = 0 ]; then wasm_compile+=(${wasm_simd[@]+"${wasm_simd[@]}"}); fi
    if [ "$debug" = 1 ]; then wasm_compile+=(-g); fi
    if [ "$wasm_memories" = 2 ]; then wasm_compile+=(-mmultimemory -DNISH_WASM_MEMORIES=2); fi
    # compiler-rt's `__multi3`, the 128-bit multiply: LLVM calls it on wasm32
    # for an overflow-checked i64 multiply, an i128 one, and a 32x32 high
    # product it folds back into one, and these links carry no compiler-rt
    # (the wasi profile does). runtime-wasm.c's copy is compiled alone and
    # handed to wasm-ld between --start-lib and --end-lib, as an archive
    # member is: it is linked only when an object leaves `__multi3`
    # undefined, so every other module links the bytes it always did, and a
    # program that defines its own keeps it.
    make_work
    "$CC" "${wasm_compile[@]}" -DNISH_WASM_MULTI3_ONLY -c "$(cd "$(dirname "$0")/../runtime" && pwd)/runtime-wasm.c" -o "$work/multi3.o"
    # runtime-simd.c's two searches, `nish/text`'s `indexOfAny` and the scan
    # `nish/regex` starts its matches with, are linked the same way: each an
    # object of its own, so a module that calls one does not carry the other.
    # They are compiled only for IR that names one, since most names neither.
    lazy_objects=("$work/multi3.o")
    for kernel in str_index_of_any:ANY regex_scan:SCAN; do
      for i in ${inputs[@]+"${inputs[@]}"}; do
        case "$i" in
          *.ll) if grep -q "@nish_${kernel%%:*}(" "$i"; then
            "$CC" "${wasm_compile[@]}" "-DNISH_SIMD_ONLY_${kernel#*:}" -c "$(cd "$(dirname "$0")/../runtime" && pwd)/runtime-simd.c" -o "$work/simd-${kernel#*:}.o"
            lazy_objects+=("$work/simd-${kernel#*:}.o")
            break
          fi ;;
        esac
      done
    done
    lazy_lib=("-Wl,--start-lib" "${lazy_objects[@]}" "-Wl,--end-lib")
    # A page's C: runtime/page-libc.c, each source, and what ships built, all
    # objects before the C library that answers them. page-libc.c is never LTO
    # bitcode, so the code generator's own calls find its malloc.
    page_objects=()
    if [ "$page_c" = 1 ]; then
      find_wasi_builtins "a page that links C"
      "$CC" "${source_compile[@]}" "-DNISH_C_HEAP_BYTES=$((${c_heap_mib:-16} * 1048576))" -c "$page_libc.c" -o "$work/page-libc.o" &
      pids+=("$!")
      page_objects=("$work/page-libc.o")
      for ((n = 0; n < ${#link_sources[@]}; n++)); do
        own_flags "$n"
        page_source "$n" &
        pids+=("$!")
        page_objects+=("$work/link$n.o")
      done
      # link_page_c waits for them, while the Nish side compiles.
      page_objects+=(${link_prebuilt[@]+"${link_prebuilt[@]}"}
        "$("$CC" --target=wasm32-wasi --sysroot="$sysroot" -print-file-name=libc.a)" "$builtins")
    fi
    # A page with C has the wasm-host export list under either profile.
    if [ "$profile" = wasm-host ] || [ "$page_c" = 1 ]; then
      # Panic sites (WP50 stage 3). For a program whose loader guards panics
      # the compiler tags each call of a runtime panic `!nish.site !{i32 N}`
      # and lists the sites at the end of the module as
      # `; nish.site N <kind> <path:line:col>` comments; code generation drops
      # both, so `--profile wasm` links what it always did. Here each tagged
      # call becomes its `_at` form taking the site as a first argument,
      # numbered across the inputs, runtime-wasm.c (compiled with
      # NISH_WASM_HOST) hands it to the page's `nish.panic` import, and the
      # sites are written to `<out>.sites.json` for the loader. A program
      # without the `; nish.sites` line has no tag, no import and no sidecar,
      # and its build never touches `<out>.sites.json`; a guarded build
      # removes the one an earlier build left before it writes its own.
      host_define=()
      host_inputs=("${inputs[@]}")
      if [ "$host_panics" = 1 ]; then
        rm -f "$out.sites.json"
        host_define=(-DNISH_WASM_HOST)
        make_work
        sites_dir="$work/sites"
        mkdir -p "$sites_dir"
        sites_base=0
        sites_json="$sites_dir/sites"
        : > "$sites_json"
        host_inputs=()
        for i in "${inputs[@]}"; do
          case "$i" in
            *.ll)
              rewritten="$sites_dir/${#host_inputs[@]}.ll"
              awk -v base="$sites_base" -v list="$sites_json" '
                # One tagged call: "call void @nish_panic<x>(<args>)<attrs>, !nish.site !{i32 N}<rest>".
                # (`close` is a builtin, so the brace is `shut`.)
                function untag(line,    at, rest, shut, n, head, open, args) {
                  at = index(line, ", !nish.site !{i32 ")
                  rest = substr(line, at + 19)
                  shut = index(rest, "}")
                  n = substr(rest, 1, shut - 1) + base
                  head = substr(line, 1, at - 1)
                  open = index(head, "(")
                  args = substr(head, open + 1)
                  return substr(head, 1, open - 1) "_at(i32 " n (substr(args, 1, 1) == ")" ? "" : ", ") args substr(rest, shut + 1)
                }
                /^; nish\.site [0-9]+ / {
                  kind = $4
                  where = $0
                  sub(/^; nish\.site [0-9]+ [a-z]+ /, "", where)
                  gsub(/\\/, "\\\\", where)
                  gsub(/"/, "\\\"", where)
                  printf "  { \"kind\": \"%s\", \"at\": \"%s\" }\n", kind, where >> list
                  count++
                  print
                  next
                }
                /^declare [a-z_ ]*void @nish_panic[a-z_]*\(/ {
                  print
                  open = index($0, "(")
                  print substr($0, 1, open - 1) "_at(i32" (substr($0, open + 1, 1) == ")" ? "" : ", ") substr($0, open + 1)
                  next
                }
                # Only a call line: a string constant may spell the tag in its bytes.
                /^[ \t]+call void @nish_panic[A-Za-z0-9_]*\(.*, !nish\.site !\{i32 [0-9]+\}/ { print untag($0); next }
                { print }
                END { print count + 0 > (list ".count") }
              ' "$i" > "$rewritten"
              sites_base=$((sites_base + $(cat "$sites_json.count")))
              host_inputs+=("$rewritten") ;;
            *) host_inputs+=("$i") ;;
          esac
        done
        {
          printf '['
          if [ -s "$sites_json" ]; then
            printf '\n'
            sed '$!s/$/,/' "$sites_json"
          fi
          printf ']\n'
        } > "$out.sites.json"
      fi
      # The export list. IR compiled for a page names the functions the page may
      # call on its `; nish.exports` line (src/codegen/emit.ts, `pageExports`):
      # those the generated loader and `.d.ts` list, so the root package's, and
      # none in a dependency package's module. An export is a root
      # `--gc-sections` keeps, so exporting a dependency's functions would ship
      # every one the program never calls. wasm-ld exports `memory` itself.
      #
      # IR without the line (compiled for the host with no loader, or not by
      # nish) exports its `define` lines with external linkage and default
      # visibility: the compiler gives everything else `internal` or `private`,
      # and the other linkages are listed for IR it did not write. There only a
      # standard library function is told apart, by its `nish.` prefix
      # (src/driver/packages.ts, `packageSymbolPrefix`): any other package's
      # reads like a class's method.
      exports=()
      runtime_linked=0
      for i in "${inputs[@]}"; do
        case "$i" in
          */runtime-wasm.c|runtime-wasm.c) runtime_linked=1 ;;
          *.ll)
            if grep -q '^; nish\.exports' "$i"; then
              while IFS= read -r name; do
                exports+=("-Wl,--export=$name")
              done < <(sed -nE 's/^; nish\.exports //p' "$i" | tr ' ' '\n')
            else
              while IFS= read -r name; do
                case "$name" in nish.*) continue ;; esac
                exports+=("-Wl,--export=$name")
              done < <(grep -E '^define ' "$i" \
                | grep -Ev '^define (internal|private|linkonce|linkonce_odr|weak|weak_odr|available_externally|extern_weak|common|hidden|protected) ' \
                | sed -nE 's/^[^@]*@"?([^"(]+)"?\(.*/\1/p')
            fi
            # Module storage (WP50 stage 3): each `@<name>.data` global is
            # exported, and wasm-ld exports a data symbol as a global holding
            # its address, which the loader reads into `layout.<name>.at`.
            while IFS= read -r name; do
              exports+=("-Wl,--export=$name")
            done < <(sed -nE 's/^@"?([^" =]+\.data)"? = global .*/\1/p' "$i") ;;
        esac
      done
      if [ "$runtime_linked" = 1 ] && [ "$page_only_runtime" = 0 ]; then
        for name in "${arena_exports[@]}"; do
          exports+=("-Wl,--export=$name")
        done
      fi
      # Root storage's keep, which the loader calls after each call in place of
      # nish_arena_release. The IR defines it (`rootTable`), for no source function.
      if [ "$roots_wanted" = 1 ]; then exports+=("-Wl,--export=nish_root_keep"); fi
      if [ "$wasm_memories" = 2 ]; then
        for name in nish_memory_bytes nish_page_copy_in nish_page_copy_out nish_page_fill nish_page_grow; do
          exports+=("-Wl,--export=$name")
        done
        # The exchange area and the mirror's sync are exported only for a
        # module that crosses a value or mirrors storage: the loader reads
        # their presence (`typeof raw.nish_exchange`) as "this call crosses",
        # and a module of numbers alone has nothing to cross.
        crosses_values=0
        for i in "${host_inputs[@]}"; do
          case "$i" in
            *.ll) if grep -qE '^; nish\.(crossing|mirror) ' "$i"; then crosses_values=1; fi ;;
          esac
        done
        if [ "$crosses_values" = 1 ]; then
          for name in nish_exchange nish_exchange_reset nish_mirror_in; do
            exports+=("-Wl,--export=$name")
          done
        fi
        # The helpers that copy a typed array or a string across are
        # exported only where the compiler marks `; nish.crossing <name>`
        # (src/codegen/emit.ts, `crossingHelpers`): a module whose exports
        # take and return numbers links none of their code (WP59 S3, §5.8).
        for i in "${host_inputs[@]}"; do
          case "$i" in
            *.ll)
              while read -r name; do
                case "$name" in
                  nish_alloc_array_from|nish_export_out|nish_string_from|nish_string_out|nish_arms_out|nish_exchange_high) exports+=("-Wl,--export=$name") ;;
                  *) echo "error: '$name' is not a crossing helper the runtime defines" >&2; exit 2 ;;
                esac
              done < <(sed -nE 's/^; nish\.crossing (.*)$/\1/p' "$i" | sort -u) ;;
          esac
        done
        # The storage mirror (WP59 S2, docs/wp59-wasm-arena-memory.md §5.3):
        # each block the compiler marks `; nish.mirror <symbol> <bytes>` is
        # copied to the same offset of memory 1 at a crossing's edge, and the
        # runtime walks this table of them. It always has a last, empty row,
        # so a program with no storage compiles an array of one. A third field
        # names the storage's hull, the bytes a call has touched, which is all
        # the runtime then copies; a row without one is copied whole. Only a
        # program with a hull compiles the code for them (NISH_WASM_HULLS).
        make_work
        mirror_c="$work/mirror.c"
        mirror_rows=""
        mirror_count=0
        hull_field=""
        {
          for i in "${host_inputs[@]}"; do
            case "$i" in
              *.ll)
                while read -r symbol bytes hull; do
                  case "$symbol" in *[!A-Za-z0-9_.]*|'') echo "error: storage symbol '$symbol' cannot be mirrored" >&2; exit 2 ;; esac
                  case "$bytes" in *[!0-9]*|'') echo "error: storage '$symbol' has no size to mirror" >&2; exit 2 ;; esac
                  case "$hull" in *[!A-Za-z0-9_.]*) echo "error: hull symbol '$hull' cannot be mirrored" >&2; exit 2 ;; esac
                  if [ "${#bytes}" -gt 10 ] || [ "$bytes" -gt 4294967295 ]; then
                    echo "error: storage '$symbol' is larger than memory 1 can mirror" >&2
                    exit 2
                  fi
                  printf 'extern unsigned char nish_m%d[] __asm__("%s");\n' "$mirror_count" "$symbol"
                  hull_ref=""
                  if [ -n "$hull" ]; then
                    printf 'extern unsigned int nish_h%d[] __asm__("%s");\n' "$mirror_count" "$hull"
                    hull_ref=", nish_h$mirror_count"
                    hull_field=" unsigned int *hull;"
                  fi
                  mirror_rows="$mirror_rows{nish_m$mirror_count, ${bytes}u$hull_ref}, "
                  mirror_count=$((mirror_count + 1))
                done < <(sed -nE 's/^; nish\.mirror ([^ ]+) ([0-9]+)( [^ ]+)?$/\1 \2\3/p' "$i") ;;
            esac
          done
          printf 'struct nish_mirror_region { unsigned char *at; unsigned int bytes;%s };\n' "$hull_field"
          printf 'const struct nish_mirror_region nish_mirror_regions[] = { %s{0, 0u} };\n' "$mirror_rows"
          printf 'const unsigned int nish_mirror_count = %du;\n' "$mirror_count"
        } > "$mirror_c"
        if [ -n "$hull_field" ]; then
          host_define+=(-DNISH_WASM_HULLS)
        fi
        host_inputs+=("$mirror_c")
        # Each host import the compiler marks `; nish.cross <name>` is called
        # through its `__wrap_<name>`, which copies its strings and windows
        # through the exchange area (src/codegen/emit.ts, `crossWrapperFor`).
        for i in "${host_inputs[@]}"; do
          case "$i" in
            *.ll)
              while read -r name; do
                case "$name" in *[!A-Za-z0-9_]*|'') echo "error: host import '$name' cannot be wrapped" >&2; exit 2 ;; esac
                exports+=("-Wl,--wrap=$name")
              done < <(sed -nE 's/^; nish\.cross ([^ ]+)$/\1/p' "$i" | sort -u) ;;
          esac
        done
      fi
      # A worker of the page's pool (runtime/page-gfx.mjs) sets its own
      # stack and thread-local block, both from `nish_thread_block`, then runs
      # `nish_worker_run` until the page closes it.
      if [ "$wasm_threads" = 1 ]; then
        for name in __stack_pointer __wasm_init_tls __tls_size __tls_align nish_thread_block \
                    nish_worker_run nish_worker_failed nish_worker_pieces; do
          exports+=("-Wl,--export=$name")
        done
      fi
      # shellcheck disable=SC2054 # -Wl,<flag> is one argument: the comma is the linker's
      memory=(-Wl,-z,stack-size=65536)
      # C keeps its arrays on the stack; below everything, an overflow leaves
      # memory and traps, where it would otherwise write over the data.
      # shellcheck disable=SC2054 # as above
      if [ "$page_c" = 1 ]; then memory=(-Wl,-z,stack-size=1048576 -Wl,--stack-first); fi
      if [ -n "$memory_mib" ]; then
        bytes=$((memory_mib * 1048576))
        memory+=("-Wl,--initial-memory=$bytes" "-Wl,--max-memory=$bytes")
      elif [ "$wasm_threads" = 1 ]; then
        # A shared memory declares its maximum; 1 GiB unless --memory names one.
        memory+=("-Wl,--max-memory=1073741824")
      fi
      if [ "$wasm_threads" = 1 ]; then
        memory+=("-Wl,--shared-memory" "-Wl,--import-memory" "-Wl,--export-memory")
      fi
      # binaryen's size pass is optional: the module is complete without it.
      # It runs twice when wasm-opt is installed. clang 18 runs it itself after
      # any link with an -O flag, finding it on PATH, and has wasm-ld keep the
      # `target_features` section for it: 48 bytes or more that nothing at
      # run time reads, which put add.wasm at 150 bytes against 102 without
      # wasm-opt (#1257). The pass below drops that section again.
      # NISH_WASM_OPT=0 runs neither: each source is compiled alone and the
      # objects linked with no -O flag, so clang starts no wasm-opt and the
      # module is byte for byte the one a machine without binaryen links.
      # That is the build the size guard pins.
      # -g links the same way as NISH_WASM_OPT=0 (see `wasm_objects`), then,
      # under NISH_WASM_OPT=1, runs the pass below told -g: binaryen then keeps
      # the `name` section and carries the DWARF through its passes.
      case "${NISH_WASM_OPT:-1}" in
        0|1) ;;
        *) echo "error: NISH_WASM_OPT must be 0 or 1, not '$NISH_WASM_OPT'" >&2; exit 2 ;;
      esac
      # Two memories link as NISH_WASM_OPT=0 does, with no -O flag: a wasm-opt
      # clang started would see one memory and the helpers' memory 1. The
      # link exports `__data_end`, the end of the static data, which sizes
      # memory 1 (under LTO neither the objects nor the map list data
      # symbols); the rewrite drops that export, and wasm-opt, below, runs on
      # the rewritten module.
      if [ "${NISH_WASM_OPT:-1}" = 0 ] || [ "$debug" = 1 ] || [ "$wasm_memories" = 2 ] || [ "$page_c" = 1 ]; then
        wasm_objects "${wasm_compile[@]}" ${host_define[@]+"${host_define[@]}"} ${tls[@]+"${tls[@]}"} -- "${host_inputs[@]}"
        data_end=()
        if [ "$wasm_memories" = 2 ]; then data_end=("-Wl,--export=__data_end"); fi
        # shellcheck disable=SC2054 # -Wl,<flag> is one argument: the comma is the linker's
        page_link=("$CC" --target=wasm32-unknown-unknown -nostdlib
          -Wl,--no-entry ${exports[@]+"${exports[@]}"} "${memory[@]}" ${wasm_strip[@]+"${wasm_strip[@]}"} -Wl,--gc-sections ${wasm_lto[@]+"${wasm_lto[@]}"}
          ${data_end[@]+"${data_end[@]}"} "${objects[@]}" "${lazy_lib[@]}" ${page_objects[@]+"${page_objects[@]}"} -o "$out")
        if [ "$page_c" = 1 ]; then link_page_c; check_page_c; else "${page_link[@]}"; fi
        if [ "$wasm_memories" = 2 ]; then
          # A --memory build's memory 1 is fixed as memory 0 is: it never
          # grows, so the page's views of it are never detached.
          fixed=()
          if [ -n "$memory_mib" ]; then fixed=(--fixed); fi
          # Without --exchange the rewrite keeps its own default, 1 MiB.
          if [ -n "$exchange_mib" ]; then fixed+=(--exchange "$((exchange_mib * 1048576))"); fi
          "${NODE:-node}" "$(cd "$(dirname "$0")/../runtime" && pwd)/wasm-memories.mjs" "$out" "$out" \
            ${fixed[@]+"${fixed[@]}"}
        fi
      else
        "$CC" "${wasm_compile[@]}" ${host_define[@]+"${host_define[@]}"} \
          ${tls[@]+"${tls[@]}"} \
          -Wl,--no-entry ${exports[@]+"${exports[@]}"} "${memory[@]}" -Wl,--strip-all -Wl,--gc-sections ${wasm_lto[@]+"${wasm_lto[@]}"} \
          "${host_inputs[@]}" "${lazy_lib[@]}" -o "$out"
      fi
      if [ "$profile" = wasm ]; then
        :                              # as without C: no pass of its own
      elif [ "${NISH_WASM_OPT:-1}" = 0 ]; then
        wasm_opt="no wasm-opt, NISH_WASM_OPT=0"
      elif command -v wasm-opt >/dev/null 2>&1; then
        # --opt speed runs wasm-opt at -O2, as the compile (-O3 and -O4 timed
        # inside the A-vs-A band on the JSON bench); a SIMD module needs
        # --enable-simd, or binaryen refuses its v128 instructions.
        wasm_opt_level=-Oz
        if [ "$opt" = speed ]; then wasm_opt_level=-O2; fi
        wasm_opt_flags=("$wasm_opt_level" --enable-bulk-memory)
        if [ "$wasm_threads" = 1 ]; then wasm_opt_flags+=(--enable-threads --enable-simd)
        elif [ "$cpu" = simd128 ]; then wasm_opt_flags+=(--enable-simd); fi
        if [ "$wasm_memories" = 2 ]; then wasm_opt_flags+=(--enable-multimemory); fi
        if [ "$debug" = 1 ]; then wasm_opt_flags+=(-g); fi
        wasm-opt "${wasm_opt_flags[@]}" --strip-target-features "$out" -o "$out"
        wasm_opt="wasm-opt $wasm_opt_level"
        if [ "$debug" = 1 ]; then wasm_opt="wasm-opt $wasm_opt_level -g"; fi
      else
        wasm_opt="no wasm-opt"
      fi
      if [ -n "$inline_to" ]; then
        # Decimal, one array literal: of the inline forms the smallest after
        # compression (docs/wp50-wasm-host.md, Q10). od prints each byte as an
        # unsigned decimal, and tr and sed join them with commas.
        {
          printf '// The bytes of %s, from scripts/build.sh --profile wasm-host --inline.\n' "${out##*/}"
          printf 'export const bytes = new Uint8Array(['
          od -An -v -tu1 "$out" | tr -s ' \n' '  ' | sed -E 's/^ //; s/ $//; s/ /,/g' | tr -d '\n'
          printf ']);\n'
        } > "$inline_to"
      fi
    elif [ "$debug" = 1 ]; then
      wasm_objects "${wasm_compile[@]}" ${tls[@]+"${tls[@]}"} -- "${inputs[@]}"
      "$CC" --target=wasm32-unknown-unknown -nostdlib \
        -Wl,--no-entry "${wasm_exports[@]}" -Wl,--gc-sections ${wasm_lto[@]+"${wasm_lto[@]}"} \
        "${objects[@]}" "${lazy_lib[@]}" -o "$out"
    else
      "$CC" "${wasm_compile[@]}" \
        ${tls[@]+"${tls[@]}"} \
        -Wl,--no-entry "${wasm_exports[@]}" -Wl,--strip-all -Wl,--gc-sections ${wasm_lto[@]+"${wasm_lto[@]}"} \
        "${inputs[@]}" "${lazy_lib[@]}" -o "$out"
    fi ;;
  wasi)
    find_wasi_sysroot "the wasi profile"
    wasm_ld=$("$CC" -print-prog-name=wasm-ld)
    if [ ! -x "$wasm_ld" ]; then
      echo "error: the wasi profile needs wasm-ld (install lld; on macOS: brew install llvm@18)" >&2
      exit 2
    fi
    find_wasi_builtins "the wasi profile"
    # SQLite builds on wasi-libc as it is: the amalgamation sees __wasi__ and
    # takes dot-file locking, no mmap and no WAL shared memory.
    sqlite_objects --target=wasm32-wasi --sysroot="$sysroot" "${wasm_sqlite_level[@]}" -DNDEBUG -ffp-contract=off \
      ${tls[@]+"${tls[@]}"} ${wasm_simd[@]+"${wasm_simd[@]}"} -ffunction-sections -fdata-sections
    if [ "$debug" = 1 ]; then
      wasm_objects -Wno-override-module --target=wasm32-wasi --sysroot="$sysroot" "${wasm_level[@]}" -DNDEBUG -ffp-contract=off \
        ${tls[@]+"${tls[@]}"} ${wasm_simd[@]+"${wasm_simd[@]}"} -ffunction-sections -fdata-sections -g -- "${inputs[@]}"
      "$CC" --target=wasm32-wasi --sysroot="$sysroot" -Wl,--gc-sections ${wasm_lto[@]+"${wasm_lto[@]}"} \
        "${objects[@]}" ${libs[@]+"${libs[@]}"} -o "$out"
    else
      "$CC" -Wno-override-module --target=wasm32-wasi --sysroot="$sysroot" "${wasm_level[@]}" -DNDEBUG -ffp-contract=off \
        ${tls[@]+"${tls[@]}"} ${wasm_simd[@]+"${wasm_simd[@]}"} \
        -ffunction-sections -fdata-sections -Wl,--gc-sections -Wl,--strip-all ${wasm_lto[@]+"${wasm_lto[@]}"} \
        "${inputs[@]}" ${libs[@]+"${libs[@]}"} -o "$out"
    fi ;;
  napi)
    # Node ships its C headers next to the binary: <prefix>/bin/node and
    # <prefix>/include/node/node_api.h (official tarballs, nvm, fnm, volta).
    # Distro packages put them in libnode-dev; NODE_INCLUDE overrides the guess.
    node_bin=${NODE:-node}
    node_inc=${NODE_INCLUDE:-}
    if [ -z "$node_inc" ]; then
      node_inc=$("$node_bin" -p "require('path').dirname(process.execPath) + '/../include/node'" 2>/dev/null || true)
    fi
    if [ -z "$node_inc" ] || [ ! -f "$node_inc/node_api.h" ]; then
      echo "error: the napi profile needs the Node headers, but ${node_inc:-<node not found>}/node_api.h does not exist." >&2
      echo "       Install Node from nodejs.org/nvm (they ship include/node), or apt install libnode-dev and" >&2
      echo "       set NODE_INCLUDE=/usr/include/node (any directory that contains node_api.h)." >&2
      exit 2
    fi
    shared=(-shared -fPIC)
    # macOS: the napi_* symbols come from the node binary at load time, so the
    # linker must not insist on resolving them. ELF shared objects allow this.
    # shellcheck disable=SC2054 # -Wl,<flag> is one argument: the comma is the linker's
    case "$(uname -s)" in Darwin) shared+=(-Wl,-undefined,dynamic_lookup) ;; esac
    # runtime/nish.h is the public ABI header the generated shim includes.
    runtime_inc="$(cd "$(dirname "$0")/../runtime" && pwd)"
    # SQLite's API stays inside the addon: a Node linked against a system
    # libsqlite3 exports the same names, and a call bound to that copy would
    # run another version with other options.
    sqlite_objects "${native_compile[@]}" -fPIC -fvisibility=hidden
    "$CC" "${common[@]}" "${optimise[@]}" -I"$node_inc" -I"$runtime_inc" \
      "${shared[@]}" "${gc[@]}" ${strip_flag[@]+"${strip_flag[@]}"} "${inputs[@]}" \
      ${keychain_libs[@]+"${keychain_libs[@]}"} -lm -o "$out" ;;
  *) echo "error: unknown profile '$profile'" >&2; exit 2 ;;
esac

if [ "${dsym:-0}" = 1 ]; then "$("$CC" -print-prog-name=dsymutil)" "$out"; fi

# `wc -c` pads with spaces on macOS; strip them so the number is clean.
printf '%s: %s bytes (%s%s)\n' "$out" "$(wc -c < "$out" | tr -d ' ')" "$profile" "${wasm_opt:+, $wasm_opt}"
