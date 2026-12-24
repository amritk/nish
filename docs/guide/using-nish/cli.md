# The CLI

Everything Nish does goes through one command, `nish`. It has two shapes:
`nish run`, which compiles a program and runs it at once, and the plain
`nish <files>`, which writes LLVM IR, a native binary or the files another
language needs to call your code. This page covers the flags you will reach
for; `nish --help` prints the whole list on stdout and exits 0, grouped by what
the flags are for (Dialect, Build, Output, Diagnostics, Policy, Agents) and
followed by the exit codes and a few examples. The
[command-line reference](../../reference/command-line.md) is that list as a
page, generated from the same source.

```
usage: nish <file.ts> [more.ts ...] [flags]   compile to LLVM IR
       nish run [flags] <file.ts> [args ...]  build, cache and run it
       nish run --watch <file.ts> [args ...]  rebuild and rerun it on each edit
       nish upgrade [<version>] [--check]     install a newer release
       nish c-import <header> -o <file.ts>    write declarations from a C header
       nish proto <file.proto> -o <out.ts>    write message classes from .proto
       nish schema <schema.json> -o <out.ts>  write JSON classes from a schema
       nish -v, --version | -h, --help
```

## Running a program: `nish run`

`nish run` is the shape for scripts and for trying things out. It compiles the
file, links it into a cache, and starts it with the rest of the command line
as its arguments:

<!-- nish:ok -->
```ts
export const main = (): i32 => {
  const args = process.argv;
  for (let i: i32 = 1; i < args.length; i++) {
    console.log(`argument ${i}: ${args[i]}`);
  }
  return 0;
};
```

```console
$ nish run args.ts one two --help
argument 1: one
argument 2: two
argument 3: --help
```

- **Flags before the file are the compiler's, everything after it is the
  program's**, `--help` included. `nish run --number-mode f64 tool.ts x`
  compiles in f64 mode and hands the program `x`.
- **The program owns the terminal.** Its stdin, stdout and stderr are the
  program's, and so is the exit status once it starts. Performance warnings
  are not printed under `nish run`, because stderr belongs to the program; run
  `nish tool.ts` without `run` to see them.
- **Every run compiles, and a link happens only when something changed.**
  The first run after an edit links the program (with the fast `debug`
  profile, unless you pass `--profile`), and every run after that starts the
  binary it already linked. Under `debug`, the link compiles only the modules
  your edit changed: a one-line edit to a 5,000-line server rebuilds in about
  a second and a half on four cores, against about five seconds for the
  first link.
- **What `nish run` caches**, under `$XDG_CACHE_HOME/nish`, or `~/.cache/nish`
  when that is unset:

  | Directory | Holds | Kept for |
  | --- | --- | --- |
  | `run` | one linked binary per program | the same program, built the same way |
  | `runtime` | the C runtime, compiled once per profile | every link with that profile |
  | `module` | each module's object, `debug` profile only | the same module, unchanged |

  An entry is used only when everything it was built from is unchanged: the
  compiler, the profile and its flags, the C compiler, and the code itself.
  A package's modules are cached the same way, keyed by their code rather
  than their version, so an edit under `node_modules` is rebuilt even when the
  version stays the same. `nish app.ts --link app --profile debug` uses
  `module` too, so a debug build after a small edit compiles only what
  changed. The `speed` and `size` profiles (and `--link` without
  `--profile debug`, which builds with `speed`) do not use `module`, so their
  binaries are exactly what a build without a cache makes. Without an absolute
  `XDG_CACHE_HOME` or `HOME`, or when `nish/module` cannot be made private to
  you (mode 700, owned by you), the link skips `module` and compiles every
  module, as the first link does.
- **The cache is safe to delete.** Removing any of these directories costs
  one rebuild and nothing else. Nothing prunes them, so delete `nish/module`
  now and then if a program you edit often has grown it.

Flags that write a file the run would keep to itself — `-o`, `--link`,
`--target`, the `--emit-*` sidecars and `--profile wasi` — are usage errors
under `nish run`.

### Rebuilding on each edit: `--watch`

`nish run --watch` builds and runs the program as `nish run` does, then
watches every file the program was built from. When one changes it builds
again and puts the new program in place of the running one:

```console
$ nish run --watch server.ts 8080
watch: built in 1830 ms
listening on 8080
watch: rebuilt in 412 ms
listening on 8080
```

- **What is watched** is the entry file and every module it imports, as far
  as the last build got to load them, so a build that fails in an imported
  module rebuilds when you fix that module. The standard library is left out, since an installed `nish` does not change
  under you; run from a checkout of the compiler, `std/` is watched too.
- **A failed build changes nothing.** Its diagnostics are printed, as plain
  `nish run` prints them (one JSON object per line under `--json`), followed
  by `watch: the build failed; the running program keeps running`, and the
  program you had keeps running until the next edit builds. When no program
  is running yet, the line ends `waiting for a change` instead.
- **Edits are gathered, and the newest wins.** A change waits a tenth of a
  second for the editor's next write before it builds, and an edit during a
  build stops that build and starts a new one, so the program that runs is
  always built from the files as they are.
- **A server is started before the old one stops.** A program that uses the
  network is taken for a server: the new build starts while the old one still
  runs, and once the new one has lasted a moment the old one is sent SIGTERM,
  then SIGKILL if it has not exited after five seconds. Listen with
  `SO_REUSEPORT` (`tcpListenFlags(host, port, backlog, 1)`) so both can hold
  the port at once, and answer SIGTERM by accepting what is queued and
  finishing the connections you have accepted.

  On Linux, also turn on
  `sudo sysctl -w net.ipv4.tcp_migrate_req=1` (Linux 5.14 and later): without
  it, closing the old listener resets any connection the kernel queued on it
  after the server's last accept, so an occasional request across a rebuild
  fails with a reset. A server that does all three loses no request. A
  server that does not set `SO_REUSEPORT` cannot bind beside the old one: the
  new build exits as it starts, that is reported, and the old one keeps
  serving the old code. A network client is taken for a server too, so for a
  moment after each rebuild the old and the new copy both run.
- **Any other program is stopped, then started again**, with the same
  SIGTERM and SIGKILL, because two copies would write the same terminal and
  files. A program that exits on its own leaves the watch waiting for an edit.
- **Each run sees `NISH_WATCH=1`** in its environment, so a program can tell
  it is being watched, and each build prints how long it took.
- **Ctrl-C stops the watch and the program** and leaves nothing running.
  The exit status is the one an interrupted program has (130 in a shell).
  If the `nish run --watch` process itself is killed, the watch stops the
  program and exits as a hangup does (129).

`--watch` is a flag of `nish run`; `nish --watch app.ts` is a usage error
(exit 2).

## Compiling: IR and binaries

Without `run`, `nish` compiles the entry file and every module it imports.

| Command | What it writes |
| --- | --- |
| `nish app.ts` | `app.ll`, the LLVM IR, beside the source |
| `nish app.ts -o out.ll` | the IR at that path (one module only) |
| `nish app.ts -o build/` | one `.ll` per module in `build/` (the trailing `/` matters) |
| `nish app.ts --link app` | a native binary `app`, plus its IR; the entry must `export const main` |

`--link` needs `clang` and `lld` on your `PATH`; installing them is in
[Installation](../getting-started/installation.md). The flags you are most
likely to add to it:

- **`--profile speed|size|debug|wasi`** — `speed` (the default) is `-O3` with
  link-time optimisation (its code generation spread over every core when
  the link goes through lld) and a stripped binary; `size` optimises for
  bytes; `debug` links fastest and keeps symbols; `wasi` builds a `wasm32-wasi`
  module instead of a native binary.
  `speed` hands clang `-O3`, link-time optimisation and `-DNDEBUG` (which
  drops the C runtime's own asserts), and drops unused sections and unwind
  tables. It targets the baseline CPU of your architecture and tunes for no
  particular core, so the binary runs on every CPU of that architecture
  (only `--cpu x86-64-v3` below changes that). No profile adds `-march` of
  its own or a fast-math flag, and your program's bounds and overflow checks
  stay in.
  Every native profile links a hardened binary: position independent, with a
  read-only GOT (full RELRO), a non-executable stack, stack-clash probes,
  control-flow protection (CET on x86-64, BTI and pointer authentication on
  arm64) and the stack protector in the C runtime.

  You do not need a flag for
  it, and `node scripts/check-hardening.mjs <binary>` in a checkout reads the
  protections back from a binary's headers.
  On Linux every native binary also carries a GNU build id (an
  `NT_GNU_BUILD_ID` note; `readelf -n app` shows it), which `perf`, `gdb` and
  debuginfod use to match a binary with its debug information. The id is a
  hash of the binary's bytes, so linking the same program twice gives the
  same id, while two different builds (a `-g` link and a plain one, or two
  profiles) give different ones.
- **`--cpu x86-64-v3`** — compiles your program, the runtime and SQLite (when
  your program uses it) for x86-64 CPUs with AVX2 (Intel Haswell, AMD
  Excavator and later), which can make tight loops faster. It is the one level
  `nish` accepts; anything else, and the flag with `--profile wasi` or a
  non-x86-64 `--target`, is refused with exit 2. `--cpu native` is refused
  too: on some CPUs (AMD Zen 2 to Zen 4, Intel Sapphire Rapids) the
  constant-time check does not pass the code clang 18 makes for that CPU, so
  `nish` does not build it. What your program computes does not change. A
  binary built with it **crashes with `SIGILL` on a CPU without AVX2**, so use it only for binaries
  that stay on machines you know; ship anything else without it.
  A wasm module's counterparts, `--cpu simd128` and `--opt speed`, are
  `scripts/build.sh` flags that `nish` does not take yet:
  [Interop](interop.md#in-a-browser) covers them and SIMD's
  browser requirement.
- **`--debug-arena`** — links a runtime that catches a stale reference to
  arena memory. Every allocation gets memory pages of its own, and when the
  scope that made it ends, those pages are made unreadable and never handed
  out again. A program that still reads such a value stops at that read
  instead of seeing whatever was allocated there next:

  ```log
  nish: --debug-arena: stale arena reference at 0x00007e9a73001010: the memory was released by the scope that allocated it
  ```

  and it dies of `SIGSEGV` (exit status 139 in a shell). The compiler's
  escape rules mean a correct compiler never builds such a program, so this
  is a mode for tests and fuzzing, to catch a compiler or runtime bug, not for
  a binary you ship: each allocation takes at least a page and no address is
  reused, so a program runs slower and uses more memory under it. It needs
  `--link` or `nish run`, and is refused with `--profile wasi`.
- **`-g`** — DWARF debug info, so `gdb` and `lldb` step through your `.ts`
  source.

  To ship a binary without its debug information and keep that information
  beside it, split the `-g` build rather than linking twice, since a second
  link would carry a different build id:

  ```sh
  nish app.ts --link app -g
  objcopy --only-keep-debug app app.debug
  strip -g app
  objcopy --add-gnu-debuglink=app.debug app
  ```

  `app` and `app.debug` share one build id, so `gdb`, debuginfod or
  `perf buildid-cache -a app.debug` match the shipped `app` with the DWARF
  in `app.debug`, and source lines come back for it. (`strip -g` keeps the
  symbol table, so function names resolve without the debug file.)

  A wasm module built with `-g` (`--profile wasi` here, and `scripts/build.sh
  -g` with `wasm` or `wasm-host`) keeps its `name` section and its DWARF, so a
  V8 CPU profile and the browser's devtools name each function instead of
  showing `wasm-function[N]`. A module built without `-g` has neither:
  [Profiling a wasm module](interop.md#profiling-a-wasm-module).
- **`--number-mode f64`** — makes a bare `number` a 64-bit float rather than
  the default `i32`. Code that spells its widths (`i32`, `f64`) means the same
  thing in both modes. [`--compat`](compat.md) implies it.
- **`--target <triple>` or `--target host`** — stamps the IR with a target's
  data layout, for cross-compiling or for reading optimised IR by hand.
  `--link` does not need it for the machine you are on. With `--link` and the
  other Linux architecture's triple (`aarch64-unknown-linux-gnu` on x86-64,
  `x86_64-unknown-linux-gnu` on ARM64), it links a binary for that machine,
  given its C library in `NISH_SYSROOT` and `ld.lld` on `PATH`:
  [Cross-compiling](cross-compiling.md).
- **`--host <file.ts>`** — makes that file a host module: a TypeScript file
  of the page's whose exported functions a `--target wasm32` build imports
  from the page. Repeat it for each one; a root `package.json`'s
  `"nish": { "host": [...] }` names them too. A native or WASI build that
  imports one is refused.

### Optimizing a build with a profile

A profile-guided build links your program twice. The first link is an
instrumented binary: it counts which branches and calls your program takes.
You run it on real work, and the second link uses those counts to lay out
and inline the code. Four commands:

```bash
nish app.ts -o build/app.ir/ --link build/app.instr --pgo-generate
LLVM_PROFILE_FILE=build/app-%p.profraw build/app.instr <a representative run>
llvm-profdata merge -o build/app.profdata build/app-*.profraw
nish app.ts -o build/app.ir/ --link build/app --pgo-use build/app.profdata
```

- **The profile covers the whole binary.** The runtime and, when your
  program calls it, SQLite are compiled with the same flag, so the hot
  paths in them are optimised too. Such a link compiles every unit itself
  rather than reusing the runtime cache, so it takes longer, and it never
  leaves an instrumented object behind for a plain link to pick up.
- **Train on what production sees.** Run the instrumented binary on input
  shaped like the real thing: the binary is fast where the training was.
  Each run writes one `.profraw` (`%p` puts the process id in the name);
  merge them all.
- **A profile belongs to one machine and one LLVM.** Train and link on the
  same toolchain; `llvm-profdata` and `clang` of another LLVM version may
  refuse the file. Don't commit a `.profdata`: regenerate it.
- **What is refused.** Each flag needs `--link` and the `speed` or `size`
  profile, builds for this machine only, and `nish run` does not take it; a
  `--pgo-use` file must be the merged `.profdata` (a raw `.profraw` is
  refused with the `merge` command to run). Each is a usage error, exit 2.
  `llvm-profdata` must be on your `PATH` (Ubuntu's `llvm-18` installs it as
  `llvm-profdata-18`; link that as `llvm-profdata`); without it the link
  stops with exit 3. The instrumented link also needs compiler-rt's profile
  runtime (`libclang-rt-18-dev` on Ubuntu).

The rules are in the language reference, [Profile-guided
builds](../../LANGUAGE.md#profile-guided-builds).

The sidecars that let C, Node and WebAssembly call your code —
`--emit-header`, `--emit-napi`, `--emit-dts` — and host modules have a page of
their own: [Calling Nish from other languages](interop.md).

### SQLite is linked when your program calls it

`nish` ships [SQLite](https://sqlite.org/) 3.54.1 as source, and `--link`
compiles it into a program that calls a SQLite C function (`sqlite3_open`, or
any other `sqlite3_*`). You need no SQLite library on your system, and a
program that does not call SQLite gets none of it.

The example declares C's `const char *` result `string | null` and tests it
for `null`: a plain `string` result would be tested for `NULL` as the program
runs, a check no proof removes, so the default refuses it.

<!-- nish:ok -->
```ts
declare function sqlite3_libversion(): string | null;

export const main = (): i32 => {
  const version = sqlite3_libversion();
  if (version === null) {
    return 1;
  }
  console.log(version);
  return 0;
};
```

```console
$ nish run version.ts
3.54.1
```

- **The first link that uses it is slower.** SQLite is about 9.6 MB of C. The
  first link compiles it once, which takes about 1.5 s under `debug` (and
  `nish run`) and about 18 s under `speed`. `nish` keeps the result in the
  runtime cache, so every later link takes about as long as one without
  SQLite.
- **One thread, unless you build with `--threads`.** SQLite is compiled with
  `SQLITE_THREADSAFE=0`, and with `=2` under `--threads`: multi-thread mode,
  where no mutex guards a connection, so open one per thread and never share it.
- **The defaults are most of SQLite's
  [recommended options](https://sqlite.org/compile.html#recommended_compile_time_options).**
  Two are left out. `SQLITE_OMIT_DECLTYPE` would remove
  `sqlite3_column_decltype`, which reports a column's declared type.
  `SQLITE_OMIT_AUTOINIT` would make any call before `sqlite3_initialize()`
  undefined behaviour.
- **`NISH_SQLITE_CFLAGS` adds compile-time options.** Its words are added to
  SQLite's compile line, and a `-D` or `-U` for an option `nish` already sets
  replaces it. For example, `NISH_SQLITE_CFLAGS="-DSQLITE_ENABLE_FTS5"` adds
  full-text search. The cache keeps a separate copy for each value. Only the
  first line is read, and it is split on whitespace: quotes are not removed,
  so a word cannot hold a space. A relative `-I` path is taken from
  `runtime/sqlite/`, where SQLite is compiled, so give an absolute one.
- **`NISH_SQLITE_CFLAGS=-DSQLITE_OMIT_UTF16` drops UTF-16 support.** It is
  not a default because it changes what a program gets:
  - the `sqlite3_*16` functions (`sqlite3_column_text16`,
    `sqlite3_open16` and the rest; by an `nm` of the build, 20 of the 22,
    with `sqlite3_column_bytes16` and `sqlite3_value_bytes16` kept) are gone,
    so a program that declares one fails to link;
  - SQLite takes every database file to be UTF-8, so a file stored as UTF-16
    (one the default build or another tool wrote) is not read as UTF-16. The
    case that is tested, a `UTF-16le` file with a table in it, fails a query
    with `SQLITE_CORRUPT` (11). A `UTF-16be` file is untested, and so is a
    UTF-16 file with no tables yet, which is expected not to be refused at
    all.

  Statements and `nish/sqlite`'s cursors answer as they do without it. What
  it saves is small: about 3 KB of a linked program's code (3,344 bytes of
  `.text`, 0.3%, under `speed`; 2,192 bytes, 0.4%, under `size`), and it can
  cost time: in `bench/sqlite` the `insert` workload's median was 6.3%
  higher with it, though the copy of the same program rose 1.5% on
  `insert` and the copy's `lookup` rose 4.9%, so how much it costs is not
  settled. Use it for a program that
  creates its own databases and declares no `*16` function.
- **`scripts/build.sh --profile napi` links it with hidden visibility.** The addon uses SQLite
  but does not export its functions to Node or to other addons.
- **`--profile wasi` links it.** There SQLite locks a database with lock
  files and has no WAL mode across processes. `scripts/build.sh --profile
  wasm`, which links no C library, refuses a module that calls SQLite with
  exit 2.

<a id="writing-typescript---emit-ts" style="scroll-margin-top: 65px"></a>

## Writing TypeScript: `--emit-ts`

`nish app.ts --emit-ts out/` writes your program back out as TypeScript that
Node runs, one file per module, and no IR:

```sh
nish app.ts --emit-ts out/
node out/entry.ts
```

The output imports its runtime from the `nish` package, as `nish/runtime`, so
Node has to find `nish` from `out/`, the way it finds any dependency. Node
22.18 or newer runs it, with the type stripping it has on by default. A program that uses `using` needs Node 24, or
`--js-explicit-resource-management` on Node 22.

Inside `out/`:

- **Your modules** keep their paths relative to the directory they share:
  `app.ts` and `lib/tally.ts` are written as `out/app.ts` and
  `out/lib/tally.ts`.
- **Each standard-library module** your program imports is written under
  `nish/`, so `nish/pair` becomes `out/nish/pair.ts`.
- **`entry.ts`** runs your `main` and exits with the number it returns. In a
  program with an `async` function it awaits `main`, then every task `spawn`
  started, before it exits.
- **`nish-storage.ts`**, in a program with module storage, holds that storage
  as the wasm loader lays it out: it exports `memory`, `layout`, `views`,
  `loadSync` and `load`, so a page written against the loader runs against
  this reading too.

Imports are rewritten so Node can follow them. A `nish:` builtin becomes
`nish/runtime`, the one package the output imports, `nish:secret` included
(`nish:async` alone becomes `nish/runtime/async.mjs`): its `wipe` is the
runtime's, and `std/secret.ts` is not written. A `nish/x` or relative import
becomes a relative path ending in `.ts`. A host module (`--host`) is not
written: the import points back at the page's own file, relative to `out/`. An
imported interface or type alias is marked `import { type Pair }`.

A module that needs none of this, and none of the rewrites below, is written
byte for byte; one rewrite that reaches an otherwise plain module is `const s =
"hi"`, written `const s: string = "hi"` so TypeScript does not narrow `s` to
the literal.

Some constructs JavaScript spells differently are rewritten too:

- **`x.orReturn()`** becomes a local, `const __t0 = x;`, and
  `if (__t0.isErr()) return Err(__t0.error);` before its statement, with
  `__t0.value` in its place. Where that would change when the call runs —
  the right of `&&`, a branch of `?:`, a loop's condition, after a call in
  the same statement — it stays a call, and the function around it gets a
  `try` that turns the call's throw into the `Err` it returns.
- **An `enum`** becomes a `const` object of its members' values and a type of
  the same name: `enum Shape { Circle, Square = 4 }` is written as
  `const Shape = { Circle: 0, Square: 4 } as const;` and
  `type Shape = (typeof Shape)[keyof typeof Shape];`. A string enum's
  members keep their strings: `enum Role { Admin = "admin", Guest = "guest" }`
  is written as `const Role = { Admin: "admin", Guest: "guest" } as const;`
  with the same `type Role`, and `String(r)` stays as it is, since
  JavaScript's `String` of a string is that string.
- **`Arena.used()`** and `Arena.mark()` become `nish/runtime`'s `arenaUsed`
  and `arenaMark`, and a `Result` annotation
  imports `Result` from it.
- **An element read `a[i]`** whose index the compiler cannot prove in range
  becomes `idx(a, i)`, and a store `a[i] = v` becomes `setIdx(a, i, v)`.
  Both panic out of range as the native check does, where JavaScript would
  read `undefined` or grow the array. A compound store `a[i] += v` checks
  the index again after `v` runs, at a proven index too, since `v` can
  shrink the array.
- **`new Array<T>(n)`** becomes `newArray(n, zero)`, filled with `T`'s zero
  (`0`, `0n`, `false`, or `null` for a nullable `T`) where JavaScript would
  leave holes. An `i64` or `u64` length goes through `Number`.
- **A record an array holds inline** is copied as it goes in:
  `xs.push(p)` pushes `{ ...p }`, and `xs[i] = p` writes `p`'s fields into
  the record already in the slot, so a later change to `p` leaves `xs`
  alone, as it does natively. A `(P | null)[]` holds references and copies
  nothing.
- **`i32` arithmetic** that can overflow, `a + b`, `a - b`, `a * b` and
  `-a`, becomes `checkedAdd(a, b)`, `checkedSub`, `checkedMul` and
  `checkedNeg`, which panic as the native build does; where the compiler
  proved the result fits, it is `(a + b) | 0` or
  `Math.imul(a, b)`. `/` and `%` become `idiv` and `irem`.
- **`dst.set(src, at)`** between two arrays of one type becomes
  `arraySetAt(dst, src, at)`, the copy a plain JavaScript array lacks, which
  panics past the end as the native one does.

The flag also turns on `--warn-portability`. Those warnings name the places
where your program can answer differently under Node.

Eight kinds of module cannot be written. In each case `nish` exits 1 and
writes no file:

```log
app.ts:4:1: error: --emit-ts cannot write a module that declares C functions; keep it native and import it through --emit-napi
app.ts:4:1: error: --emit-ts cannot yet write signalFd, readSignal or nish:net, whose translation is not local to its statement
app.ts:6:3: error: --emit-ts cannot write this compound assignment, whose target it would read twice and which holds a call, a step or an element read: hoist the index into a const
app.ts:9:1: error: --emit-ts cannot write this generic, whose instances would be written as different TypeScript: an element held inline in one and by reference in another, or two element types with different zeros; write a function per element type
app.ts:12:15: error: --emit-ts cannot write this generic, which no instance reaches: its body copies or zero-fills an element whose type only an instance would say; call it with the element type it is for, or write a function per element type
app.ts:1:1: error: --emit-ts cannot yet write a module that imports nish:region, whose regions the TypeScript runtime does not answer; keep it native
app.ts:5:13: error: --emit-ts cannot write readable or writable from nish:async: Node has no wait on a descriptor's readiness that a task can await; keep the program native
app.ts:7:9: error: --emit-ts cannot write readableWithin, writableWithin, taskId, cancel, cancelled or cancelAfter from nish:async: a Node promise is not a task the executor can cancel; keep the program native
```

The second is reported at each `nish:net` import and at each call to a
`nish:net` function, `signalFd` or `readSignal`, imported or not.

The third is reported at an `x op= e` that Node needs written as
`x = x op e`, such as `+=` on a `u8` that has to wrap, when the index in `x`
holds a call, a `++`, or another array read: `hist[data[0]] += 10`. Read the
index into a `const` first, `const at = data[0]`, then `hist[at] += 10`.

The fourth is reported at a generic function that TypeScript writes once
for all the types it is called at, when those types need different code: a
record held inline in one call and a `P | null` reference in another, or an
`i32` and an `i64` element in `new Array<T>(n)`, whose zeros differ. Write a
function per element type.

A generic nothing calls is written too: a function or method, or the methods
and constructor of a class no type argument list names. The native build
compiles no body for it, so there are no types to translate by. Where no type
would change its text, it is written as it is, with only the rewrites that
need no type, such as the bounds check on `a[i]`.

Where a type would (a 64-bit integer, an `f32`, a builtin call such as `toU32`,
arithmetic whose width wraps, a string's `.length` or methods), it is written
with a body that throws instead, and a warning (`portability:`, NL8012) names
it and its line when it is the program's own; the standard library's are
written without one.

The fifth refusal (NL4014) is a generic of your own whose body fills `new
Array<T>(n)` with `T`'s zero, or copies an element into an array slot in a
program that keeps records inline: which code those need depends on a `T` no
call names, so it is refused rather than stubbed, even where a 64-bit integer
or a builtin call in the same body would have made it a stub. Call it, or write
a function per element type. `new Array<T>(0)` fills no slot, and pushing a
literal that is no record (a number, a string, a boolean or `null`) copies
nothing whatever `T` is, so neither is refused.

The same body in the standard library is a stub, and the program is written.
The sixth (NL4015) is a program that imports `nish:region`: the TypeScript
runtime has no regions to allocate into yet, so keep that program native.
The seventh (NL4017) is a program that awaits `readable` or `writable` from
`nish:async`, and the eighth (NL4018) one that calls `readableWithin`,
`writableWithin`, `taskId`, `cancel`, `cancelled` or `cancelAfter`: Node has no
wait on a descriptor and a Node promise is not a task the executor can cancel,
so keep that program native. An `async` function that only awaits other
`async` functions and `sleep` is written as Node async/await.

The `nish:unsafe` functions are imports from `nish/runtime` too:
`uncheckedGet`, `uncheckedSet` and the `wrapping*` arithmetic run under Node,
and `readCString`, `readStruct`, `readCBytes` and `writeCBytes`, which copy C
memory, have no export, so a program that calls one does not run under Node.

The `nish:term` functions are written as imports from `nish/runtime` too, and
they resolve. Under Node, `isTerminal` and `terminalSize` answer, and
`readStdin`, `waitStdin`, `setRawMode` and `setTerminalRestore` throw, naming themselves, as they do
when a program is [run under Node](terminal.md#where-it-runs).

`--emit-ts` writes a directory instead of IR, so it exits 2 if you also
pass `-o`, `--link`, `--emit-ast`, `--emit-checked`, `--emit-header`,
`--emit-dts`, `--emit-napi` or `--emit-napi-async`, or give it an empty
directory. It also exits 2 when a
module lies above the directory of the others (`../shared/s.ts`), or when two
modules would land on one file — a module of your own at `nish/pair.ts` and
the standard library's `nish/pair`, say. And it exits 2, before writing
anything, when a file it would write is one of your own sources: `--emit-ts .`
next to `app.ts` would write over it, so give it a directory of its own.

`--emit-panics`, `--emit-arena` and `--emit-capabilities` still write their
files alongside `--emit-ts`, and they are written before the TypeScript, so
they are there even when the program is refused or its modules cannot be laid
out.

## Reading diagnostics

An error prints with its position and an excerpt, and the compile exits 1:

<!-- nish:err NL1047 -->
```ts
export const main = (): i32 => {
  const x: i32 = 1;
  if (x == 1) {
    return 1;
  }
  return 0;
};
```

```console
$ nish bad.ts
bad.ts:3:7: error: Loose equality is forbidden; use === / !==
  3 |   if (x == 1) {
    |       ^~~~~~
```

Every code, with its rule and an example program that provokes it, is in the
[diagnostic index](../../reference/diagnostics.md).

A compile reports every error it finds, in source order, up to 20. Besides
errors there are **performance warnings** — the compiler took a slow path and
names the faster one — which are on by default, print on stderr and never
change the exit code. `--no-warn-performance` silences them.

<a id="--json-for-tools" style="scroll-margin-top: 65px"></a>

### `--json`, for tools

`--json` prints each diagnostic as one flat JSON object per line on stdout,
with nothing else on stdout:

```console
$ nish bad.ts --json
{"file":"bad.ts","line":3,"column":7,"endLine":3,"endColumn":13,"severity":"error","code":"NL1047","doc":"docs/reference/diagnostics/nl1xxx.md#nl1047","message":"Loose equality is forbidden; use === / !==","fix":[{"line":3,"column":9,"endLine":3,"endColumn":11,"text":"==="}]}
```

- Lines and columns are 1-based, and `endLine` / `endColumn` are exclusive.
- **`code` is the field to match on.** `NL1047` will mean the same rule in the
  next release; the wording of `message` may improve. The first digit names
  the stage that found it: `NL1xxx` forbidden syntax, `NL2xxx` the type
  checker, `NL3xxx` modules and the driver, `NL4xxx` the interop sidecars,
  `NL7xxx` deprecations, `NL8xxx` portability, `NL9xxx` performance; the
  [diagnostic index](../../reference/diagnostics.md) lists them all.
- **`doc`**, after `code`, is the path, from the root of the Nish
  repository, of the code's entry in the
  [diagnostic reference](../../reference/diagnostics.md): its page and its
  anchor, `docs/reference/diagnostics/nl1xxx.md#nl1047` for `NL1047`. Open it
  for the rule's explanation and an example of what it refuses.
- **`severity`** is `"error"`, `"performance"`, `"portability"` or
  `"deprecation"`. Only errors fail a compile.
- **`package`**, after `message`, names the dependency when the diagnostic is
  in a package's own source (`node_modules/<pkg>/…`); it is absent for your
  program's files and the standard library's.
- Failures with no source position — no usable `clang`, an internal error —
  are JSON objects too, so under `--json` you never need to read stderr.
- **`review`**, after `fix`, is on some portability warnings
  ([`--warn-portability`](to-typescript.md)): the same kind of edit list, for
  a rewrite that makes the line mean the same under Node and compiles to the
  same native code, but changes what your source says. `nish --fix` never
  applies it; see [below](#--fix).
- The standard library has a reader for these objects:
  [`nish/json`](standard-library.md#nishjson).

<a id="--fix" style="scroll-margin-top: 65px"></a>

### `--fix`

Some diagnostics carry a `fix`: the edits that make them go away, attached
only when the rewrite plainly means what you wrote. `nish --fix <files>`
applies them to the files you name, recompiles, and repeats until nothing
changes, then reports what is left exactly as a plain run would, and exits
with that run's code:

```console
$ nish --fix bad.ts
fixed bad.ts (1 edit)
$ grep '===' bad.ts
  if (x === 1) {
```

Three of the rules that catch a line doing nothing carry edits too. A
self-assignment, `x = x` (`NL2714`), and a statement whose value is thrown
away, `a + b;` (`NL2713`), get a `fix` that deletes the statement, or, for an
`x = x` inside a larger expression, replaces it with `x`; neither gets one
where deleting would leave an `if` or a loop with no body. A statement `a === b;` is
likelier a typo for `a = b`, so its deletion is a `review` instead (below).
So is a deletion that would take away a local's only read, which would leave
it unread, or an index such as `xs[i];`, whose bounds check can stop the
program: `--fix` leaves a program that compiles, and changes nothing it does.
A local whose value is never read (`NL2712`) gets a `review` that renames it `_name` at its declaration and at every use, the
spelling that says it is unused on purpose.

It never edits a standard-library module or anything under `node_modules`,
and it writes no IR, so `-o` and `--link` are usage errors beside it. **It
rewrites your files in place with no backup**, so run it on a tree you have
committed.

`--fix` applies `fix` and nothing else. A portability warning's `review` is
a suggestion for you, or the agent driving `nish`, to read and apply by hand:
an integer division wrapped in its own type's conversion, which truncates
under Node as it does natively and adds no instruction. For a `half.ts` of

```ts
const half = (n: i32): i32 => n / 2;
```

`--json` prints:

```console
$ nish half.ts --warn-portability --json
{"file":"half.ts","line":1,"column":31,"endLine":1,"endColumn":36,"severity":"portability","code":"NL8006","doc":"docs/reference/diagnostics/nl8xxx.md#nl8006","message":"this `/` on i32 truncates here, and TypeScript divides exactly","review":[{"line":1,"column":31,"endLine":1,"endColumn":31,"text":"toI32("},{"line":1,"column":36,"endLine":1,"endColumn":36,"text":")"}]}
```

Applied, `n / 2` reads `toI32(n / 2)`, and the warning is gone. Apply a
run's edits together, from the end of the file back, each placed in the
original text: `a / b / c` gets two edits that both insert `toI32(` at one
place, and applied that way they nest, `toI32(toI32(a / b) / c)`. Wrapping
arithmetic (`NL8007`) and `>>>` on an `i32` (`NL8008`) get no `review`: no
spelling of them reads the same under Node without costing an instruction
here. A division gets none either in a generic function; where an operand's
type differs from the conversion's; for an `i64` or `u64`, which no
conversion leaves alone; for a `/=` on a field, an element or a ranged
target, or with a comment before it; or in a file that binds a name
`toI32`, `toU8`, `toU16` or `toU32` of its own (a function, `const`,
parameter, loop variable, field, method or import), which the edit would
call instead of the conversion. The full list is NL8006's row in
[the language reference](../../reference/language/semantics-decisions.md#diagnostics-and-debugging-flags).

## Colour, and when an agent runs `nish`

`nish --help` and the compiler's errors and warnings are coloured when they
print to a terminal and plain when they are piped or redirected, so
`nish --help | less` and `nish app.ts 2> errors.txt` hold no escape
codes, and `--json` never has any. A diagnostic shows its location in bold,
`error:` in red or a warning's label in yellow, the message in bold with each
`` `name` `` in cyan, the line-number gutter faint, and the offending code and
its `^~~` underline in the label's colour; with the escapes taken out it is
the plain text byte for byte. These variables change when colour is used:

| Variable | Effect |
| --- | --- |
| `NO_COLOR`, not empty | never colour; it wins over everything below |
| `FORCE_COLOR` set to `0`, `false`, `no` or `off`, in any case | never colour, even on a terminal |
| `FORCE_COLOR` or `CLICOLOR_FORCE`, neither empty nor one of those | colour even when piped, unless an agent is running `nish` |
| `CLICOLOR` set to one of those, or `TERM=dumb` | no colour, unless one of the two above forces it |

The colours are your terminal's own: the basic ANSI colours, bold and faint,
which your theme defines, so the help takes on whatever palette you chose (a
terminal with no theme shows its built-in defaults). On a terminal whose
`TERM` terminfo entry declares no colours at all (`tput colors` prints fewer
than 8, as it does for `TERM=vt100`), the help marks headings and flags in
bold and placeholders with an underline instead, and a diagnostic keeps its
bold and faint parts without the colours, which a monochrome terminal still
shows.

Forced colour (`FORCE_COLOR`, `CLICOLOR_FORCE`) is always the theme's,
whatever `TERM` says, because what reads it is a pager or an editor that
paints the escapes itself. Your own tools can print a help that behaves the
same way with [`nish/cli`](standard-library.md#nishcli).

**Coding agents get plain output and a help with an extra section.** When
`nish` runs under an agent — `CLAUDECODE` or `GEMINI_CLI` is set to anything
but empty or a no (`0`, `false`, `no`, `off`), or you set `NISH_AGENT` the
same way (`NISH_AGENT=1`) — neither the help nor a diagnostic has colour, even
on a terminal or with `FORCE_COLOR` set, and the help ends with an **Agents**
section: the absolute path of `docs/AI.md` (the language as rules, traps
first) in the installed package, and the flags an agent's loop needs —
`--json`, `--fix` and `nish run`.

`NISH_AGENT=0` (or `false`, `no`, `off`) turns this off when one of those
variables is set for some other reason. If the package's `docs/AI.md` cannot
be found, the section names it without a path.

## Staying up to date: `nish upgrade`

`nish upgrade` installs the latest release when it is newer than the compiler
you are running, and does nothing when it is not:

```bash
nish upgrade            # the latest release, if it is newer
nish upgrade 0.40.0     # a version you name, newer or older
nish upgrade --check    # print the version you have and the latest; install nothing
```

`--check` prints two lines, `current 0.39.0` and `latest  0.40.0`, and exits
0, or 3 when the latest cannot be found: no network, GitHub refusing or slow
to answer (it waits at most two seconds).

How it installs depends on how you installed:

- **With the install script** (`~/.nish` or your `--dir`): it fetches the
  release's own `install.sh`, from that release's tag and never `main`, into a
  private file, and runs it as `sh install.sh <version> --dir <your install>`.
  The script checks the download and swaps the new compiler in only once it
  runs, as [Installation](../getting-started/installation.md) describes. With no
  version named it never installs an older release, or the same one; a
  version you name that is older is installed, with a line saying it is a
  downgrade.
- **With npm**: npm owns the files, so it prints the command to run,
  `npm install -g nish@<version>`, and exits 2 without changing anything.
- **From a checkout**: it refuses with exit 2. Pull and rebuild instead.

A version must be a semantic version, such as `0.40.0` or `1.0.0-rc.1`:
three numbers with no leading zeros, then an optional `-prerelease` and
`+build`. Anything else, such as `1.2` or `1.0.0/../x`, is a usage error
(exit 2) before anything is fetched.

### The update notice

When a newer release is out, a command run on a terminal that exits 0 or 1
(a compile, `nish --version`, `nish --help`, `--describe` and the like) ends
with one line on stderr:

```log
nish 0.40.0 is available (you have 0.39.0); run `nish upgrade`
```

It never changes stdout or the exit code. Finding out costs nothing you wait
for: the answer comes from a cache under `~/.cache/nish/release` (or
`$XDG_CACHE_HOME`), and when that is missing or more than a day old a check
runs in the background, so GitHub is asked at most once a day. The line is
never shown:

- when stderr is not a terminal (piped, redirected, or under a script),
- with `--json`,
- in `nish run`, whose stderr is your program's,
- in CI (`CI` set to anything but empty, `0` or `false`),
- with `NISH_NO_UPDATE_CHECK=1`, which also stops the check itself.

A cache another user could have written is ignored and replaced, so nobody
else chooses what the line says. What the check trusts is in the
[security record](../../security/release.md).

## Binding a C header: `nish c-import`

`nish c-import <header> -o <file.ts>` reads a C header through `clang` and
writes a Nish module of `declare function`s, `declare class`es and constants
for it, with a comment listing what it could not bind. `--overrides <file>`
adds what the header cannot say (which pointers may be `NULL`, which results
must be freed), and `--target <triple>` writes the module for another target.
`-I <dir>`, `-D <name>[=<value>]` and `--std <name>` tell `clang` how to read
the header, `--include <path>` also binds the headers it includes from there,
and `--max-ast-bytes <n>` raises the limit on what `clang` may write.
[Binding a C library](c-import.md) is the whole story.

## Generating message classes: `nish proto`

`nish proto <file.proto> -o <file.ts>` reads a proto3 file and writes a Nish
module with a class per message, each with an `encode` and a `decode` over
[`nish/net/protobuf`](standard-library.md#nishnetprotobuf). A construct it
does not support is refused by name and line, and nothing is written.
`--check` writes nothing and exits 1 when the module on disk is not the one it
would write. [Message classes from a .proto file](protobuf-classes.md) is the
whole story.

## Generating typed JSON classes: `nish schema`

`nish schema <schema.json> -o <file.ts>` reads a JSON Schema (draft 2020-12,
or draft-07) and writes a Nish module of
[typed JSON](standard-library.md#nishjson-typed) classes: one class per object
schema, one field per property, ready for `jsonDecode` and `jsonEncode`.

From this `user.schema.json`:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "title": "User",
  "description": "A user of the service.",
  "type": "object",
  "additionalProperties": false,
  "required": ["id", "name", "tags"],
  "properties": {
    "id": { "type": "integer", "minimum": 0, "maximum": 4294967295 },
    "name": { "type": "string", "minLength": 1, "maxLength": 80 },
    "nickname": { "type": "string" },
    "role": { "enum": ["admin", "member"], "default": "member" },
    "tags": { "type": "array", "items": { "type": "string" }, "maxItems": 10, "uniqueItems": true }
  }
}
```

```sh
nish schema user.schema.json -o user.ts
```

writes `user.ts`:

```ts
// Generated by nish schema from user.schema.json; do not edit.
// Schema sha256: 0bff24596f2dea2b8b68bc436a78286567999e407926a598dc4a39080ff1ff44
// Flags: (none)

/**
 * User
 *
 * A user of the service.
 */
export class User {
  static readonly json = {
    optional: ["nickname", "role"],
    unknown: "error",
    constraints: {
      name: { minLength: 1, maxLength: 80 },
      role: { enum: ["admin", "member"] },
      tags: { maxItems: 10, uniqueItems: true },
    },
  };
  id: u32 = 0;
  name: string = "a";
  /** Written by encode even when the input left it out. */
  nickname: string = "";
  /** @default "member" */
  role: string = "member";
  tags: string[];

  constructor() {
    this.tags = [];
  }
}
```

What it maps today:

- `integer` is `i64`, or the first of `u32`, `i32`, `u64` and `i64` that holds
  everything from its `minimum` to its `maximum`; a lone `minimum` of 0 or more
  is a `u64`. `number` is `f64`. `--exact-numbers` makes both `JsonNumber`, so
  no digit is lost. An `integer` field then gets `multipleOf: 1`, so `1.5`
  still fails the decode. An `integer` array element or map value has nowhere
  to put that check and is refused under the flag.
- The validation keywords become the class's
  [`constraints`](standard-library.md#nishjson-typed), which `jsonDecode`
  checks: `minimum`, `maximum`, `exclusiveMinimum`, `exclusiveMaximum` and
  `multipleOf` on a number; `minLength`, `maxLength`, `pattern` and `format` on
  a string; `minItems`, `maxItems` and `uniqueItems` on an array;
  `minProperties` and `maxProperties` on a map; `enum` and `const` on a string
  or an integer. A bound the field's type already enforces is left out.
  `format` is checked by default; `--formats-as-tags` keeps it as a `@format`
  tag instead. A rule the class cannot check (`uniqueItems` on objects, an
  `enum` of mixed types, a `pattern` `nish/regex` does not take, bounds no
  value meets) is refused.
- A machine integer reads integer spellings only: `1.0` and `1e2` fail the
  decode with `JSON_DECODE_RANGE`, though JSON Schema calls them integers.
  `--exact-numbers` reads them.
- A `number` with a bound that is not exactly an `f64` (`0.01`) is a
  `JsonNumber`, checked exactly. A program that decodes a `JsonNumber` with
  bounds has to be compiled with `--allow-panics` for now.
- `string`, `boolean`, and `array` with `items` of any of these or of an
  object schema, which becomes a class of its own.
- A property `required` does not list is optional, and `encode` writes it
  either way. The field starts at the first of these that meets its
  constraints: its `default`, its `const`, its first `enum` value, an entry of
  its `examples`, or its type's zero moved inside them (`"a"` for a `minLength`
  of 1). An optional field
  for which none of these gives a valid value is refused; a required one starts
  at its type's zero with a comment saying so, since a decode always replaces
  it. A `default` the field cannot hold is a warning on
  stderr naming its pointer; the run still writes the module. An `integer`
  default is spelled in digits: `1E2` or `100.0` is refused.
- `additionalProperties: false` makes an unknown key fail the decode in that
  class; absent or `true`, the key is stepped over. An object whose only
  members are an `additionalProperties` schema is a `Map<string, T>`.
- A `$ref` to a pointer in the same document (`#`, `#/$defs/Name`,
  `#/definitions/Name`, `#/components/schemas/Name`) is the type of the schema
  it names; a schema named twice is one class, and every object schema in
  `$defs` gets a class even when nothing names it. A class may reach itself through a
  `| null` field, an array or a map; a `$ref` to another file or an `$anchor`
  is refused.
- `[T, "null"]`, OpenAPI's `nullable: true`, and `oneOf` or `anyOf` of `null`
  and one schema make a `T | null` field (a nullable `boolean` is refused: a
  string enum names its three states). `nullable: true` beside `allOf`,
  `oneOf` or `anyOf` makes the merged class or the union nullable; beside a
  `$ref` or at the root it is refused.
- An OpenAPI document (an `openapi` key at the root) has no root class: each
  `components.schemas` entry is a class named by its key.
- A `oneOf` or `anyOf` of object schemas is a tagged union when one property
  tells the branches apart: every branch gives it one value with `const` (or a
  one-entry `enum`), or the schema carries an OpenAPI `discriminator` (its
  `propertyName`, and `mapping` or each branch's name as the values). The union
  is `type Pet = Cat | Dog`, an enum `PetTag`, and in each class a
  `readonly kind` field whose typed-JSON `tag` is the branch's value, renamed
  to the JSON key; `decode` picks the class by that key. A branch reached
  twice, an untagged or optional union, and two tags that name the same enum
  member are refused.
- `allOf` of object schemas (a `$ref` to one among them) is one class with
  every branch's properties and `required`; two branches that define the same
  property or set the same class keyword are refused, and so is a branch
  that sets `additionalProperties: false` while another adds properties. A
  `$ref` branch that is closed keeps the merged class closed.
- A nested object's `default` is kept only when it is what a new value of
  its class already holds: `{}`, or members that each equal the default of
  their field. Any other object default is a warning, and the field starts
  as a new value of its class.
- One schema writes at most 1000 classes; a schema that needs more is
  refused.
- `title`, `description`, `examples`, `deprecated`, `readOnly`, `writeOnly`,
  `externalDocs` and every `x-*` keyword but `x-nish` become the class's or
  field's JSDoc; `$comment` becomes a `//` line above it. One of the wrong
  kind (a `title` that is not a string, a `deprecated` that is not a boolean,
  `examples` that is not an array) is refused rather than dropped.

Any other keyword (`not`, an untagged `oneOf`, `patternProperties`,
`contains`, ...) is refused with its JSON Pointer, and nothing is
written:

```
schema: user.schema.json: #/properties/name/not: `not` has no typed-JSON form
```

An annotation on the `items` of an array of scalars is refused too, since a
field has nowhere to keep it, and so is an object class whose name a decoding
program already has (`Error`, `Array`, `Map`, `Result`, `JsonNumber`, ...):
give the class another name with `--root`, or `--name` for a nested one.

A property whose name is not an identifier is renamed (`first-name` becomes
`firstName`, `class` becomes `class_`) and the class's `rename` keeps its JSON
key.

A schema says what the module needs beyond JSON Schema in `x-nish`, an object
of up to three hints:

```json
{
  "title": "Order",
  "type": "object",
  "x-nish": { "coerce": true },
  "properties": {
    "id": { "type": "integer", "x-nish": { "type": "i32" } },
    "first-name": { "type": "string", "x-nish": { "name": "given" } }
  }
}
```

- `type` is the field's number type. An `integer` takes `i32`, `u32`, `i64`,
  `u64` or `JsonNumber`; a `number` takes `f64` or `JsonNumber`. One that
  cannot hold a bound or an `enum` value of the schema, such as `i32` under
  `"maximum": 2147483648`, is refused. A side the schema leaves unbounded is
  free: `i32` there makes a larger integer a `RANGE` error.
- `name` names the class, the union or the field; `--name` and `--root` win
  over it. On a property that writes an object in place it names the class
  alone. `--name` differs there when the object's `type` is a list, such as
  `["object", "null"]`, or `allOf` merges it: it names the field as well, and
  keeps the JSON name with a `rename`. A class cannot be called by a reserved
  word, a built-in type such as `number`, or a name that starts with `nish_`.
- `coerce` marks one class, as `--coerce` marks them all.

A hint that has nothing to apply to is refused, and so is any other key.

A coerce class repairs a bad value to its field's default, so each of its
fields needs a valid one: a field with none is refused, and so is a union
that does not allow `null`. A coerce class holds only coerce classes and a
strict class only strict ones, through arrays, maps and unions too; a mix is
refused with both classes and the path between them:

```
schema: order.schema.json: #: coerce class `Order` reaches strict class `Address` (#/$defs/Address) through `ship`; mark it `"x-nish": { "coerce": true }` too, or mark every class with --coerce
```

The flags:

| Flag | What it does |
| --- | --- |
| `--check` | write nothing; exit 1 if the module is missing or not what this run would write |
| `--root <Name>` | the root class's name (else the schema's `title`, else the file name) |
| `--name <#pointer>=<Name>` | the class or field name for the schema at a pointer, such as `--name '#/properties/home=Place'`; the last `=` ends the pointer, and a pointer named twice is a usage error |
| `--omit <#pointer>` | leave out the property at a pointer, such as `--omit '#/properties/avatar'`; one in a class with `additionalProperties: false`, or that names no property, is refused |
| `--exact-numbers` | `JsonNumber` for every number and integer |
| `--camel` | `snake_case` properties as `camelCase` fields |
| `--coerce` | mark every class `coerce: true`, so [`jsonDecodeCoerce`](standard-library.md#taking-what-can-be-read-coerce) repairs a bad value instead of failing |
| `--allow-unknown <name>` | keep an unknown keyword as a JSDoc tag instead of refusing it |
| `--drop-vendor` | leave `x-*` keywords out of the JSDoc |
| `--formats-as-tags` | keep `format` as a `@format` tag in the JSDoc instead of checking it |

The module's header names the schema's file, its `$id`, its SHA-256 and the
flags that shaped it, quoted so the line pastes back into a shell, so
`--check` in CI fails when either the schema or the
command line moved since the module was written.

## Exit codes

| Code | Meaning |
| ---: | --- |
| 0 | success |
| 1 | the program was rejected: a compile error, or an input file that does not exist; for `nish proto` and `nish schema`, a refused `.proto` file or schema, or `--check` finding the module stale |
| 2 | usage error: an unknown flag, a missing argument, no input files |
| 3 | toolchain error: no usable `clang`, or the link failed (the `.ll` files are still written); for `nish upgrade`, no answer from the release server, or the installer failed; for `nish c-import`, `clang` cannot run |
| 70 | internal compiler error: a bug in `nish`, not in your program — please [report it](https://github.com/amritk/nish/issues) with the input, the command line and the message it printed |

`nish run` answers these codes until the program starts, and the program's own
exit status after that — the value `main` returns, `1` for a panic such as an
index out of range in a program built with `--allow-panics`, or `128 + n` for a
signal.

## Asking what a program can do

A few flags report on a program rather than build it; each but `--sandbox`
leaves the IR unchanged.

- **`--capabilities`** prints, on stderr, what the program can reach — files,
  processes, the network, the environment, the clock and so on — and
  `--allow <cap>` / `--deny <cap>` refuse a program that reaches more than you
  grant. A call to a `nish:unsafe` function, in your code or in a
  dependency's, shows up as `unsafe`, and `--deny unsafe` refuses it.
  `nish run --capabilities hello.ts` prints
  `capabilities: none (deterministic)` before the program's own output. See
  [Capabilities](../../reference/language/builtins.md#capabilities).
- **A dependency needs your grant** for `unsafe`, `ffi`, `net` and
  `process.spawn`. A package under `node_modules` that reaches one of them,
  itself or through anything it calls, stops the build until your
  `package.json` names it:

  ```json
  { "nish": { "capabilities": { "dependencies": { "pkg_http": ["net"] } } } }
  ```

  Without it the build stops with exit code 1, and the error names the
  grant to add and the calls that reach the capability:

  ```log
  node_modules/pkg_http/src/index.ts:6:10: error: the dependency `pkg_http` reaches `net` through `dial`, which the root package does not grant it; grant it with "nish": { "capabilities": { "dependencies": { "pkg_http": ["net"] } } } — the chain that reaches it: node_modules/pkg_http/src/index.ts:6:10 calls netAddress
  ```

  A grant is for one package: the one your own `package.json` resolves the
  name to. If a dependency brings its own copy, such as
  `node_modules/pkg_app/node_modules/pkg_http`, that copy has no grant, and the
  error names both directories. A name your package cannot resolve grants
  nothing, so add the package to your own dependencies to grant it.

  A source file outside every package, such as one a workspace shares between
  packages, counts toward each dependency that uses it: a dependency needs a
  grant for what it names in that file, even when it only passes a function on.

  A dependency linked from another directory finds its own imports from that
  directory, whether you import it by name or by a path into it.
  A file that is itself a symbolic link, or a linked directory with no
  `package.json` of its own, finds them from the first path that reaches it, so
  the order of your imports can decide which package it gets.

  Only your own `package.json` grants: `--allow` does not, and neither does
  the dependency's. The standard library needs no grant. See
  [A dependency's capabilities](../../reference/language/builtins.md#a-dependencys-capabilities).
- **`--update-capability-lock`** writes `nish-capabilities.lock.json` beside
  your `package.json`: every capability each dependency reaches, granted or
  not. Commit it. While it exists, an upgrade that makes a dependency reach
  something new stops the build with exit code 1, naming the dependency, the
  capability and the calls, until you read the chain and run the flag again:

  ```log
  node_modules/pkg_http/src/index.ts:6:10: error: the dependency `pkg_http` reaches `net` through `dial`, which `nish-capabilities.lock.json` does not record for it; review the chain, then record it with `--update-capability-lock` — the chain that reaches it: node_modules/pkg_http/src/index.ts:6:10 calls netAddress
  ```

  When the program loads two packages of one name, the one your own import of
  that name finds keeps the plain name. The other's row is `name@./path`, with
  its directory from your `package.json`.

  A dependency that reaches less than its row records is fine. A build the
  grants refuse writes no lockfile. `nish run` takes the flag; `--fix` and
  `--emit-ast` do not. See
  [The capability lockfile](../../reference/language/builtins.md#the-capability-lockfile).
- **`--sandbox`** goes one step further on Linux: the built program asks the
  kernel, before `main` runs, to refuse the files, processes and sockets its
  `main` does not reach — C code it links included. It adds a few lines to the
  IR. With it, `--allow fs.read=<dir>` and `--allow fs.write=<dir>` grant a
  capability beneath one directory. See [The sandbox](sandbox.md).
- **`--deterministic`** makes floats answer the same bits on every target:
  natively on x86-64 and Arm, in a wasm build, and in the `--emit-ts`
  reading under Node. `Math.sin`, `cos`, `exp`, `log`, `pow` and a float `%`
  run the standard library's own versions instead of the platform's, and
  `f64ToBits` gives one bit pattern for every NaN. `Number(s)`,
  `parseFloat(s)` and `parseInt(s)` read a string the way the `--emit-ts`
  reading does, so a hex float such as `"0x1p3"` is not read as 8. A program
  that reads the clock, a random number, the environment, a file, the
  network, another process, the terminal, C code or a page's host import is
  refused, because those answer differently on every run. Exit code 1, naming
  the call:

  ```log
  main.ts:2:15: error: `main` reaches `clock`, which `--deterministic` refuses: the clock and the random source answer differently on every run; the chain that reaches it: main.ts:2:15 calls Date.now
  ```

  Use it for a simulation a server and a browser both run and must agree on
  ([`--deterministic`](../../reference/language/builtins.md#--deterministic)).
- **`--embed-tzdata`** compiles the IANA time zone database into the
  program, so `nish/temporal` resolves a zone such as `Europe/Paris` without
  reading the host's zone files. A `wasm32` build, which has no files to
  read, and a `--deterministic` one, which may not read them, refuse a
  program that reaches those files unless it is given.
  `--embed-tzdata=named` embeds only the zones the source names in a string
  or a `[...]` annotation. See
  [Time zones](dates-and-times.md#time-zones).
- **`--compat`** selects the compatibility dialect, which accepts more of
  TypeScript than Nish does by default: a bare `number` is a 64-bit float, as
  `--number-mode f64` makes it, and its features (`nullish`,
  `optional-chaining`, `string-switch`, `for-of-string`, `optional-params`,
  `overloads`) admit forms the strict dialect refuses.
  `--compat=<feature>,...` allows only the features it names, and a
  name that is no feature is a usage error (exit 2). `"compat"` in your
  `package.json`'s `"nish"` field selects the dialect without the flag.
  `nish run` and `--fix` take it too
  ([The compatibility dialect](compat.md)).
- **Every module of your package is held to no panic by default.** A panic
  the compiler cannot prove away is an error that names the guard which
  proves it, and `--emit-panics <file.json>` lists every site. The proof reads
  a test that reaches the site, a `const` bound to an integer literal (never a
  `let`), a mask `x & 255` or shift `x >>> 8`, the byte `charCodeAt`
  answers, and a loop counting down from `s.length` under `end > 0`. A call to
  `readCString` or `readStruct` from `nish:unsafe` is refused there: each
  tests its pointer and panics with `ffi-null` on `NULL`, a check no proof
  removes. So is a descriptor wait from `nish:async`
  (`readable`, `writable` and their `Within` forms), which exits when the
  system's poller fails
  ([Errors and Result](../language/errors.md#when-failure-is-not-an-option-panic)).
  `Map`, `Set`, `split` and most JSON reads pass, but the standard library is
  not yet panic-free: a call such as `base64urlEncode` from
  `nish/crypto/base64url` is refused too, for now
  ([The no-panic scope](../../reference/language/semantics-decisions.md#the-no-panic-scope)).
  Its count of panic sites only falls, and a `panic` it keeps on purpose
  means the call broke a contract the function's doc states, such as an
  index outside an array the caller sized
  ([Panics the standard library keeps](../../reference/language/semantics-decisions.md#panics-the-standard-library-keeps)). A
  function, arrow `const` or method that checks a window `(buf, off, len)`
  with the one guard shape the compiler reads moves that check to each call,
  and so does a *forwarder*, one whose first statement calls such a guard
  with its own parameters, so a caller that has proved `off` and `len` inside `buf` calls it under the
  default. A forwarder that passes a fixed count, `check(b, off, 4)`, leaves
  only `off` to its caller, and `off >= 0 && off + 4 <= b.length` proves it;
  after the guard's own call, the reads `b[off]` to `b[off + 3]` need no proof
  of their own
  ([Panic sites](../../reference/language/semantics-decisions.md#panic-sites),
  `window`). So does a function or method whose first statements are
  `if (…) { panic(m) }` guards comparing its own integer parameters with `0`,
  each other, an array's or string's length (`toI32(b.length)`), a constant
  (`p < C`, `p > C`, `p <= C`, `p >= C`, `p === C` or `p !== C`, either
  side first, `C` a decimal literal no larger than `2147483647`, `toI32` of
  one, or an `i32` module `const` whose value the compiler folds), or their
  product with a constant: a call whose arguments you have
  proved make each comparison false is accepted, once every call to it in
  the program is. A constructor's guards count, and so does a leading call
  that passes its own parameters on to another function with such guards.
  Sizes you only know at run time prove a product guard when you test them
  first, `if (w < 0 || h < 0 || toI64(w) * toI64(h) > toI64(limit)) { return … }`,
  with `limit` no larger than the callee's
  ([Panic sites](../../reference/language/semantics-decisions.md#panic-sites),
  `contract`).
- **`--allow-panics`** relaxes the default: only the modules a `"noPanic"`
  list in your `package.json`'s `"nish"` field names are still held to no
  panic, and with no list, none is. **`--deny-panics`** spells the default
  out; of the two, the last one written wins, and neither changes the
  program the compiler builds. `--emit-ast`, which stops before the check,
  holds nothing to it and takes `--allow-panics` but not `--deny-panics`.
- **`--deny-misuse`** refuses a `misuse` call from `nish:panic`, which the
  default allows, wherever a module held to no panic reaches it, as it refuses
  a `panic` ([Panicking on misuse](../language/panic-on-misuse.md)).
- **`--explain-memory`** prints every loop and function that keeps the memory
  it allocates past its arena scope, and why
  ([Memory](../language/memory.md#what-you-do-have-to-think-about)). `nish run`
  takes the flag; `--emit-ast`, `--json` and `--fix` do not.
- **`--explain-layout`** prints one line for each class: whether the
  compact-class rule picks it, or the first of the rule's five tests
  that refuses it (test 3 names the saving it found too small, or a holder
  whose saving does not count; test 4 says the class itself is not made in a
  loop or recursion), with its size in bytes now and with its links narrowed
  to 4 bytes ([Memory](../language/memory.md#a-tree-links-its-children-not-an-array-of-them)).
  A generic class gets one line for each of its instantiations, named as
  written in a type (`TNode<i32>`), at the generic class's declaration. An
  instantiation from the standard library is marked `(std)`. A generic class
  that nothing instantiates gets no line.
  The flag changes no byte of the build: the picks it prints are the ones
  the build makes either way.
  Only a native executable can pick a class: a build with `--link`, or
  `nish run`. Every other build refuses every class at the first test: IR
  alone (`-o` with no `--link`), which a host may link; a wasm32 target;
  `--emit-ts`, `--emit-header`, `--emit-napi`, `--emit-napi-async` and
  `--emit-dts`; and a program that declares a C function. Under
  `--emit-header` the line is the automatic rule's verdict
  (`native: --emit-header`), not the layout an explicit `implements Compact`
  class gets in the header build: that class still narrows its links
  ([Compact classes](../language/compact-classes.md)). The report is
  printed once the program checks cleanly and passes the build's own
  refusals, so a program with errors prints none, and nor does one with no
  `main` under `--link`, `--emit-ts`, `--sandbox` or `nish run`.
  `nish run` takes the flag; `--emit-ast`, `--json` and `--fix` do not.
- **`--compact on|off`** picks whether a native build compacts classes
  ([Compact classes](../language/compact-classes.md#classes-the-compiler-picks-for-you)).
  `on`, the default, compacts each class the rule picks and each written
  `implements Compact`; `off` keeps every class's links full pointers, so the
  IR is that of a program with no compact class. `--explain-layout` then
  refuses every class with `off: --compact off`. `nish run` takes the flag.
- **`--emit-ast`** and **`--emit-checked`** print what the compiler parsed and
  what its checker recorded, one line per node.

The reference for diagnostics and the flags that shape them is
[Diagnostics and debugging flags](../../reference/language/semantics-decisions.md#diagnostics-and-debugging-flags);
the exit codes and the caches are also described in
[INSTALL.md](../../INSTALL.md#4-exit-codes).
