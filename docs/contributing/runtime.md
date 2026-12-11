# The runtime

`runtime/` holds everything a compiled program links or loads that the compiler
does not write itself. It comes in three parts, for the three places a Nish
program runs:

- **The C runtime.** C translation units that `scripts/build.sh` compiles and
  links next to the LLVM IR the compiler emits. A native program, a WASI
  module and a freestanding wasm module all get their arena, strings, output,
  files, sockets and threads from here.
- **The JavaScript builtins.** ES modules that answer the same builtins when a
  Nish program runs as TypeScript: unmodified under Node, as `nish --emit-ts`
  output, or in the differential runner that checks the compiler against Node.
- **The page glue.** ES modules a web page imports to load a wasm module built
  with `--profile wasm-host`, hold its host objects, and drive its frame loop.

The compiler's side of the same contract lives in `src/`: `src/runtime.ts`
declares every runtime symbol and struct layout the IR uses, and
[The compiler](compiler.md) maps the rest.

## The C runtime

`runtime/runtime.c` is the unit every program links. Passing it to
`scripts/build.sh` brings seventeen *halves* along with it. Each is its own
translation unit, so that its size can be measured and budgeted apart. The
eighteen are named as one: a command that names `runtime/runtime.c` gets all of
them, and the linker drops what a program does not call.

| Unit | What it holds |
| --- | --- |
| `runtime.c` | The core: the arena and its growth path, writing strings out, panics and the error chain, array cold paths. It has the tightest size budget because every program pays for it. |
| `runtime-text.c` | Strings: building, comparing and searching them, and spelling integers and doubles the way JavaScript's `String(x)` does (the Zmij formatter, under `LICENSE-zmij`). It also compiles freestanding for wasm32. |
| `runtime-os.c` | Files, directories, subprocesses, the environment, the clock, and which machine this is. Each function wraps a system call. |
| `runtime-host.c` | The wall clock, entropy, a file's modification time, and a descriptor that becomes readable on `SIGTERM` or `SIGINT`: what a long-running program asks of its host. |
| `runtime-parallel.c` | Splitting a range of work across threads (`parallel for`), the scope task list, and thread-local state. |
| `runtime-cross.c` | Copying a string or scalar array from one thread's arena to another's at a join, and the strings a `Mutex` keeps. |
| `runtime-region.c` | Regions: arenas a program makes, enters, leaves and frees one at a time, so a server can give back one connection's memory. |
| `runtime-net.c` | `nish:net`: addresses, non-blocking TCP and UDP, and the readiness loop that waits on them. |
| `runtime-uring.c` | The io_uring network layer, which keeps connections in registered file tables so that one process can hold more than its descriptor limit. |
| `runtime-term.c` | `nish:term`: reading stdin without blocking, and a terminal's size and raw mode. |
| `runtime-sandbox.c` | `--sandbox`: asks the kernel to confine a native program to the capabilities its `main` reaches. |
| `runtime-shm.c` | `nish/sync/shm` and `nish/sync/ring`: memory that several processes map at once, its atomics, and the futex wait. |
| `runtime-simd.c` | Byte searches sixteen or thirty-two bytes at a time, and the SSE4.1 rounding behind `Math.floor`, `Math.ceil` and `Math.trunc`. |
| `runtime-bytes.c` | The byte-class runs that `nish/bytes` and the JSON reader and writer step over, read a vector at a time. |
| `runtime-checksum.c` | CRC-32 and Adler-32 on the CPU's carry-less multiply, CRC or vector instructions, for `std/compress`. |
| `runtime-aes.c` | AES counter mode and GHASH on the CPU's AES instructions: a faster body for private functions of `std/crypto/aes.ts`. |
| `runtime-sha256.c` | The SHA-256 block function on the CPU's SHA instructions, for `std/crypto/sha256.ts`. |
| `runtime-chacha20.c` | The ChaCha20 keystream, several blocks at once in vector registers, for `std/crypto/chacha20poly1305.ts`. |

Three more units are linked only when a program needs them. `scripts/build.sh`
decides this by reading the IR, so no flag asks for them:

| Unit | Linked when |
| --- | --- |
| `runtime-async.c` | The IR declares one of the async executor's functions (`spawn`, `nish:async`'s waits). It resumes tasks when a descriptor is ready or a timer is due. |
| `sqlite/` | The IR declares an `sqlite3_*` or `nishsqlite_*` function. `nish-sqlite.c` is the shim `std/sqlite.ts` calls, and it includes the vendored amalgamation `sqlite3.c`. Its version and hashes are in `sqlite/README.md`. The wasm profiles refuse it. |
| `gfx/` | The IR declares a `nishgfx_*` function. `nish-gfx.c` and `nish-gfx.h` are a thin synchronous layer over wgpu-native and SDL3, which `scripts/fetch-gfx.sh` downloads and pins into `build/gfx/<platform>/`. `nish-gfx.overrides.json` adjusts how the C import reads the header. `gfx/README.md` has the versions and licences. |

`runtime-wasm.c` is the runtime for the freestanding wasm profile, which has no
libc. It provides the arena, the array cold paths, and the wasm32 bodies of the
rounding functions. The `wasm` and `wasm-host` profiles link it, and
`runtime-text.c` and `runtime-bytes.c` with it, when the IR calls them.

### Which profile links what

`scripts/build.sh --profile <name>` chooses the target and the units. Its
header comment is the full reference:

| Profile | Target | Runtime |
| --- | --- | --- |
| `debug`, `speed`, `size` | The host's native target | `runtime.c` and its halves, plus whatever the IR selects |
| `wasm` | wasm32, freestanding | `runtime-wasm.c`, plus `runtime-text.c` and `runtime-bytes.c` when the IR calls them |
| `wasm-host` | wasm32 for a web page, with an explicit export list | The `wasm` profile's units, with panics reported through the page's `nish.panic` import |
| `wasi` | wasm32-wasi | `runtime.c` against wasi-libc (`WASI_SYSROOT`) |
| `napi` | A Node add-on (`.node`) | `runtime.c` and its halves, with the shim that `nish --emit-napi` writes |

`--threads` compiles every unit with `-DNISH_THREADS`, which makes the arena
and the random seed thread-local. It must match `nish --threads` on the IR side,
or the link fails. `--debug-arena` builds the runtime with `-DNISH_ARENA_DEBUG`:
every arena block gets pages of its own, and a release makes them
inaccessible, so a stale reference faults at the read.

### The ABI is written twice

`nish.h` is the runtime's public C header: the struct layouts, such as the
arena, the string and the array header, and the entry points that C drivers and
N-API shims call. The same layouts are written a second time, as LLVM types, in
`src/runtime.ts`. The order of that file's function table is the order the IR's
prelude declares them in. A change to a layout changes both files in the same
commit. The C side holds itself to the header with `_Static_assert`s.

The arena's fast path is not a call into C. The compiler emits an
`alwaysinline` bump of `@nish_arena`, and only the overflow path calls
`nish_arena_grow` in `runtime.c`. This is why threads are a code-generation
question: `--threads` declares `@nish_arena` thread-local, and the allocator's
body does not change.

### Changing a C unit

A change to `runtime/*.c` has more checks to pass than a change to `src/`:

- **Its libc calls are reserved.** `node tests/run.js c-symbols` fails on a new
  libc call until `src/c-symbols.ts` reserves the name. Without that, a
  program's exported function of the same name would capture the runtime's
  call.
- **Its size is budgeted.** Every unit has a `.text` ceiling in
  `tests/runtime-budgets.js`, measured at `-Oz`, with variants for
  `-DNISH_THREADS=1` and `-DNISH_ARENA_RANGE=1`. Each ceiling has a row with
  its measurement in
  [`docs/wp7-runtime.md`](https://github.com/amritk/nish/blob/main/docs/wp7-runtime.md#runtime-additions-and-budget).
  A change that grows a unit moves both in the same pull request
  (`node tests/run.js budget`).
- **It has C unit tests.** `tests/runtime/` holds tests that link a unit on its
  own: the debug arena (`debug-arena-test.c`, `debug-arena-grow-test.c`), the
  compact-class range (`range-test.c`), regions (`region-test.c`), io_uring
  (`uring-test.c`), and SQLite's page cache and row ids (`sqlite-pcache-test.c`,
  `sqlite-rowid-test.c`).
- **It is attacker-facing.** Every `runtime/*.c` file is in the scope of a
  security record, and `node scripts/security-scope.mjs` fails on one that is
  not. The core, text, OS, host, parallel and copy-at-join units are covered by
  [the C runtime's record](../security/runtime.md). The others have records of
  their own: [async](../security/async.md), [sandbox](../security/sandbox.md),
  [terminal](../security/term.md), [shared memory](../security/shm.md),
  [byte classes](../security/bytes.md),
  [io_uring](https://github.com/amritk/nish/blob/main/docs/security/net-uring.md),
  [SHA-256](../security/crypto-sha256-hw.md),
  [ChaCha20](../security/crypto-chacha20-hw.md),
  [AES-GCM](../security/crypto-aead.md), [SQLite](../security/sqlite.md),
  [graphics](https://github.com/amritk/nish/blob/main/docs/security/gfx.md) and
  [wasm-host](../security/wasm-host.md).

## The JavaScript builtins

The same program can run as TypeScript. These modules answer its builtins
there. The host-agnostic part is kept apart from the host, so that one core
serves both Node and a browser.

| File | What it is |
| --- | --- |
| `core.mjs`, `core.d.ts` | `nish/runtime`: the host-agnostic builtins (strings, numbers, arrays, `Result`), re-exported from `core/`. Its header lists the semantics, and where they part from the native runtime. |
| `core/` | The core split by topic: `arrays`, `numbers`, `result`, `strings` and `host` (the slot a host installs itself into), each an `.mjs` with its `.d.ts`, plus `checks.mjs`. |
| `node.mjs`, `host.d.ts` | `nish/runtime/node`: importing it installs the Node host, which provides output, exit, arguments and the host-bound builtins. |
| `browser.mjs`, `browser.d.ts` | `nish/runtime/browser`: the browser host. It reads only web globals, so it loads in a page, a worker or any engine that has them. |
| `shim.mjs` | The core with the Node host installed. The differential runner and `nish.mjs` import it. |
| `nish.mjs` | Runs a Nish program under Node unmodified: `node --experimental-strip-types --import ./runtime/nish.mjs prog.ts`. |
| `async.mjs`, `async.d.mts` | `nish:async` under Node: what `--emit-ts` writes an async program against. |
| `nish.d.ts` | The ambient declarations for every builtin and `nish:` module. This makes a Nish program type-check under `tsc`, and `scripts/gen-reference.mjs` builds [the reference](../reference/index.md) from it. |

[Running under Node](../guide/using-nish/to-typescript.md) is the user's view of
these modules.

## The page glue

A module built with `--profile wasm-host` runs in a page. The page has its own
half of the contract, written in plain ECMAScript so that a browser loads it as
it is. Each file comes with its `.d.ts`.

| File | What it is |
| --- | --- |
| `page.mjs` | `nish/page`: the typed handle table that a host module keeps its objects in, the page's half of `nish/host/ring`, and the default `onPanic` reporter. |
| `page-frame.mjs` | `nish/page/frame`: puts the framebuffer a module draws into on a canvas, and drives it with a fixed-step loop. |
| `page-game.mjs` | `nish/page/game`: runs a game written over `nish/host/game` with one call, including input and WebAudio. |
| `page-gfx.mjs` | `nish/page/gfx`: runs a `nish/gfx` program on a canvas, calling its `step`, `update` and `draw` exports on the native loop's clock. |
| `page-gpu.mjs` | `nish/page/gpu`: the page's half of `std/gpu` on wasm32. Every WebGPU object stays on the page, and crosses to the module as a handle. |
| `vite.mjs`, `vite.d.ts` | `nish/vite`: a Vite plugin that lets a page import a Nish module as TypeScript in development, and get its wasm build in production. |

[Browser games](../guide/using-nish/browser-games.md) shows them in use.

## Keeping this page whole

`node scripts/contributing-maps.mjs`, part of `npm run lint`, fails when a
top-level entry of `runtime/` is not named on this page, or when the page names
one that no longer exists.
