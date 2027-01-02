# Calling Nish from other languages

Nish never embeds a JavaScript engine and never runs inside one. The way to
combine it with other code is the other way round: compile the hot part —
the parsing, the maths, the data transforms — with Nish, and call it from
Node, from a WebAssembly host or from C. In the opposite direction, a Nish
program can call a C function you declare.

The examples on this page that keep a check build with
[`--allow-panics`](cli.md#asking-what-a-program-can-do), which tests it as the
program runs and stops the program if it fails. Under the default each is a
compile error: a string a handle class passes to C before a guard can test it
for a NUL, and a `readCString` or `readStruct` call, whose `NULL` test no
proof removes. The
rest are written the way the default asks: a string passed to C is a literal
or one the code searched with `s.indexOf("\u0000")`, and a C result is
declared `| null` and narrowed.

Each direction starts from an ordinary module that `export`s the functions to
call. This one is used throughout the page:

<!-- nish:ok -->
```ts
export const add = (a: f64, b: f64): f64 => a + b;

export const mean = (xs: Float64Array): f64 => {
  let total: f64 = 0.0;
  for (const x of xs) {
    total = total + x;
  }
  return xs.length > 0 ? total / toF64(xs.length) : 0.0;
};
```

`Float64Array` is the Nish spelling of `f64[]` — one layout under two names —
and is the name a JavaScript caller sees. `Int32Array` and `BigInt64Array` are
`i32[]` and `i64[]` the same way. Spell the widths (`i32`, `f64`) in an
exported signature, so it means the same thing whatever `--number-mode` the
module is compiled in.

A host calls the exported function as it is compiled, with every argument: a
[default](../language/functions.md#default-and-rest-parameters) is filled in only by a Nish caller, so a
JavaScript or C caller passes it, and a rest parameter `...xs: f64[]` takes one
plain `Float64Array`.

**A host gets the functions exported by the files you name on the command.** An
exported function of a file yours only imports stays inside the program: no file
the flags below write declares it, and C code that calls it does not link. The
header may still define the struct of a class or interface from that file. To
hand the function out too, name its file as well, `nish api.ts util.ts …`, or
export a function that calls it from a file you name. `--no-strict-exports`
hands over every function of your package instead.

A compile writes the IR and, with these flags, the file each host needs:

| Flag | Writes | For |
| --- | --- | --- |
| `--emit-header <file.h>` | C prototypes for every exported function of the files you name, or for every function of your package under `--no-strict-exports` | a C or C++ host |
| `--emit-hpp <file.hpp>` | a C++17 header over that one: owning handle classes, `std::string_view`, spans and results | a C++ host |
| `--emit-rust <file.rs>` | Rust bindings over that one, with no `unsafe` for the caller | [a Rust host](rust.md) |
| `--emit-napi <shim.c>` | an N-API shim, compiled into a `.node` addon | Node, as native code |
| `--emit-napi-async <shim.c>` | the same shim, plus a promise-returning form of each export run off the event loop | Node |
| `--emit-dts <file.d.ts>` | TypeScript typings, and beside them `<file>.mjs`, a loader | Node or a browser, through WebAssembly |

The commands below link with `scripts/build.sh` and the C files in
`runtime/`. Both ship in the `nish` package next to the compiler (in a
checkout they are at the repository root); write `$NISH` below for that
directory.

## Node, as a native addon

The N-API shim turns each export into a JavaScript function that checks its
arguments and calls the compiled code. Build it with the `napi` profile:

```console
$ nish stats.ts -o stats.ll --emit-napi stats-napi.c
$ $NISH/scripts/build.sh stats.ll $NISH/runtime/runtime.c stats-napi.c -o stats.node --profile napi
stats.node: 45208 bytes (napi)
```

```js
import { createRequire } from "node:module";

const require = createRequire(import.meta.url); // an addon is a CommonJS module
const stats = require("./stats.node");

console.log(stats.add(2, 3));                                  // 5
console.log(stats.mean(new Float64Array([1, 2, 3, 4])));       // 2.5
stats.add("2", 3); // TypeError: add: argument 1 (a) must be a number
```

A typed array crosses without a copy: the addon reads, and writes, the
array's own bytes, so a function that fills an `Int32Array` parameter changes
the caller's array in place. A returned array is a fresh typed array, and a
string crosses as a copy. The addon links against Node's stable ABI, so it
keeps working across Node upgrades.

The promise-returning form, `<name>Async`, works on a copy of each typed array,
made when you call it. What the function writes to an array parameter stays in
the copy, so return the array you want back.

### Exporting an `async` function

An exported [`async` function](../language/async.md) gets the same two forms, and
both run it to its end, tasks it started with `spawn` included:

```ts
import { sleep } from "nish:async"

export const greet = async (name: string): Promise<string> => {
  await sleep(50)
  return `hello ${name}`
}
```

```js
addon.greet("Ada");            // "hello Ada", after blocking Node for 50 ms
await addon.greetAsync("Ada"); // "hello Ada", with Node free meanwhile
```

`greet` returns the value itself, not a promise, and holds Node's event loop while
the function waits. Call `greetAsync` instead, which waits on one of Node's pool
threads. There are four by default, so a fifth call that waits starts once one of
them is free; `UV_THREADPOOL_SIZE` sets the number. Pass `--threads` to both `nish`
and `build.sh` for an addon with `<name>Async` forms.

A task that never ends keeps the export from returning, and a promise from
settling. Give a wait that may never finish [a
deadline](../language/async.md#waiting-on-a-timer-or-a-socket).

An addon built with `--threads` whose exported `async` functions wait stays
loaded until the process ends, even after the last `worker_threads` worker that
used it has ended. Each thread keeps the memory its largest call needed for its
tasks and uses it again for the next call. A worker gives its share back when it
ends. A pool thread does not.

On Linux with glibc, a process that loads several different addons built with
`--threads` can run out of the space glibc sets aside for their thread-local
state. The load then fails with `cannot allocate memory in static TLS block`.
Raise the space with an environment variable when you start Node:
`GLIBC_TUNABLES=glibc.rtld.optional_static_tls=8192`.

## WebAssembly

`--emit-dts` writes typings and a loader that copies typed arrays into the
module's memory for each call and copies results back out. Build the module
with the `wasm` profile, and add `runtime-wasm.c` when a function takes or
returns an array:

```console
$ nish stats.ts -o stats.ll --emit-dts stats.d.ts
$ $NISH/scripts/build.sh stats.ll $NISH/runtime/runtime-wasm.c -o stats.wasm --profile wasm
stats.wasm: 1699 bytes (wasm)
```

```js
import { readFileSync } from "node:fs";
import { load } from "./stats.mjs";

const stats = await load(readFileSync("stats.wasm"));
console.log(stats.add(2, 3));                                  // 5
console.log(stats.mean(new Float64Array([1, 2, 3, 4])));       // 2.5
```

`load(source, imports)` takes the bytes or a compiled `WebAssembly.Module`, and
an import object. It defaults to `{}`, unless the module imports a host module
(below): then it is required, `{ host }`, and the `.d.ts` types it. The `wasm` profile
is freestanding — no C library — yet `Math.sin`, `cos`, `exp`, `log`, `pow`
and a float `%` still work: the compiler copies Nish's own versions into the
module, about 0.6 to 2.3 KB each (raw; 0.4 to 1.3 KB gzipped), and only into a
module that calls them. Their answers match a browser's `Math` or differ from it in
the last bit only, and `%` is exact. `parseFloat`, `Number(s)` and
`parseInt`, and so the numbers typed JSON decodes, read the same bits as a
native build does, correctly rounded; `process.platform` and `process.arch`
answer `"unknown"`. An overflow-checked `i64` multiply, which on wasm32 calls
compiler-rt's `__multi3`, links too: `scripts/build.sh` links
`runtime-wasm.c`'s copy into a module that calls it, and into no other. The
byte searches under `indexOfAny` and `nish/regex` are linked the same way.

An export may take and return a `string`, which the loader encodes from and
decodes into a JS string, and a host import may take one (see
[Strings and the page](#strings-and-the-page) below).
Functions that take a `string[]` or a `string | null`, or do I/O, are not
callable from it; the generated `.d.ts` lists them as comments. A `--target wasm32`
build that reaches a builtin the freestanding runtime has none of — a file
read, `getenv`, a clock, a spawn — is refused at compile time rather than at
the link, at your call that leads there, and names the dependency when it is
a package's code that makes the call:

```log
main.ts:6:32: error: `getenv` reaches the operating system, and a wasm32 build has none to reach; the dependency `pkg_conf` calls it in `load` — the chain that reaches it: main.ts:6:32 calls configSize, node_modules/pkg_conf/src/index.ts:9:38 calls load, node_modules/pkg_conf/src/index.ts:5:17 calls getenv
```

What decides is what your exported functions reach, so importing a module
that uses `getenv` somewhere you never call is fine. `nish/sqlite`,
`nish/sync/shm`, `nish/sync/ring`, and `Mutex` and `Channel` from
`nish/threads` are refused at the import, because a page has nothing under
them. A whole program that does need them can be built for WASI instead,
with `nish app.ts --link app.wasm --profile wasi` (which needs a WASI sysroot;
see [INSTALL.md](../../INSTALL.md#wasi-optional-for---profile-wasi)), and run
under any WASI host.

#### SIMD in a WASI build

Add `--cpu simd128` to let the module use wasm's 128-bit vector instructions:

```console
$ nish app.ts --link app.wasm --profile wasi --cpu simd128
```

Your functions and the runtime are both compiled with it, so
[`nish:simd`](../language/simd.md) gets real vectors and the runtime's byte
scans take their vector paths.

- **A host without wasm SIMD refuses the whole module**, even if the vector code
  would never run. Use the flag only where you know the host.
- **Not every program gets faster.** Under Node, most byte scans we timed gained
  1.5x or more, and the best 8.5x. A matrix-vector product with checked indexes
  (`mat-vec-checked`) ran about 8% slower. A regular expression over a Unicode
  property (`regex-property`) ran at the same speed, and 0.6% slower with Node's
  `--no-liftoff`, which skips the baseline compiler. Time your program both ways.

### In a browser

A game — a framebuffer, keys, sounds, a loop at the display's rate — has a
page of its own: [Writing a browser game](browser-games.md).

For a page, compile with `--target wasm32` and link with the `wasm-host`
profile instead. It exports the exported functions of the files you name (every function of your
package, under `--no-strict-exports`), `memory`,
and the runtime's entry points a loader may call: the arena's (`nish_arena_mark`,
`nish_arena_release` and the rest) when `runtime-wasm.c` is among the inputs. A
two-memory module also has the page helpers (`nish_page_copy_in` and the
others), and one whose loader calls the arena's entry points has those without
naming the runtime. The
one-memory module (`--memories 1`, below) is smaller than the `wasm` profile's
(`examples/arrays.ts`: 3,148 bytes down to 2,249); the default two-memory
module carries the code that copies each value across memories, about 1.5 KB
more (3,741 bytes). `--inline` also writes the bytes as an ES module, so the
page needs no `fetch` and no `await`:

```console
$ nish stats.ts --target wasm32 -o stats.ll --emit-dts stats.d.ts
$ $NISH/scripts/build.sh stats.ll $NISH/runtime/runtime-wasm.c -o stats.wasm \
    --profile wasm-host --inline stats.bytes.mjs
stats.wasm: 2230 bytes (wasm-host, no wasm-opt)
```

```js
import { loadSync } from "./stats.mjs";
import { bytes } from "./stats.bytes.mjs";

const stats = loadSync(bytes);
console.log(stats.add(2, 3));                                  // 5
```

`loadSync` compiles on the calling thread. Chromium refuses to compile a module
over 8 MB that way on the main thread; for one that large, `await load(bytes)`
compiles in the background instead. The loader imports nothing and reads no
URL, so a bundler can take it as it is.

Two flags work with `wasm-host` only. `--memory <MiB>` fixes the memory size,
initial and maximum (1 to 4096); an allocation that outgrows it is a panic
of kind `memory` ([below](#when-the-module-panics)) in a program that keeps
storage or imports a host module, and a bare `RuntimeError` in one that does
neither. In a two-memory module (below) it fixes the
[exchange area](#the-exchange-area) too. Without the flag the
memory grows on demand. `--inline <file.mjs>` writes the bytes
module. Any other profile refuses either flag with exit 2.

A `wasm-host` module has two memories. The arena, storage and stack live
in memory 0, which the module does not export, so the page cannot read or
overwrite the arena or the stack. The module exports a second memory as
`memory`: every string, array and result crosses through an exchange area
there, and it holds the copy of [module storage](#sharing-memory-with-the-page)
that the page reads and writes. That is
the default for a `--target wasm32` compile and for a `wasm-host` link
without `--threads`: compile for wasm32, as
[Writing a browser game](browser-games.md) does, and link with no flag.
Chrome and Edge 120, Firefox 125, Node 22 and Deno 1.38 run it; stable
Safari does not yet. A page that must run in Safari builds the one-memory
module instead, its memory exported whole: pass `--memories 1` to `nish`
and to `build.sh`. A `--threads` link has one memory too, since a threaded
page's memory is shared. The compile and the link must agree: a link
refuses IR compiled for two memories with exit 2 when it is asked for one
(the `wasm` profile is always one). A `wasm-host` link with no flag follows
the IR: IR compiled for one memory, such as the `stats.ll` a host
`--emit-dts` compile writes above, links one, with no warning, and a link
that asks for two with `--memories 2` or `NISH_WASM_MEMORIES=2` warns
about it: only numbers and booleans cross between that module and the page,
not an array, a string or its module storage.
The stack is a fixed 64 KiB. If `wasm-opt` (binaryen) is on `PATH`,
`build.sh` runs `wasm-opt -Oz --strip-target-features` on the module (`-O2`
under `--opt speed`, below; `examples/arrays.ts`, one memory: 2,249 bytes
down to 1,851), and the build line says whether it ran.
`NISH_WASM_OPT=0` skips it even when binaryen is installed, and so does
clang's own `wasm-opt` call after the link:

```console
$ NISH_WASM_OPT=0 $NISH/scripts/build.sh stats.ll $NISH/runtime/runtime-wasm.c \
    -o stats.wasm --profile wasm-host
stats.wasm: 2230 bytes (wasm-host, no wasm-opt, NISH_WASM_OPT=0)
```

#### Maps and sets in a page

A `Map` or `Set` keyed by a string, integer, `boolean` or enum hashes its keys
with [a random secret](../language/maps-and-sets.md), which a page's module
asks its host for. Compile with `--target wasm32` and load the module with the
generated loader, and there is nothing to do: the loader answers from
`crypto.getRandomValues`.

- **A host of your own supplies the import.** A module that needs the secret
  imports `entropy` from `nish`: a function that takes nothing and returns 32
  random bits. Answer it from a cryptographic source, never a constant:

  ```js
  const nish = { entropy: () => crypto.getRandomValues(new Uint32Array(1))[0] };
  const { exports } = new WebAssembly.Instance(module, { nish });
  ```

  Without it, `new WebAssembly.Instance` throws. A module that links C also
  exports `_initialize`, which draws the secret: call it once, before any other
  export, or the secret stays zero.
- **A compile without `--target wasm32` does not link for a page.** Its IR reads
  the operating system's entropy source, so `build.sh` stops with
  `undefined symbol: getentropy`.

#### The exchange area

The strings and arrays a call passes and returns cross a two-memory module
through its exchange area, 1 MiB unless `--exchange <MiB>` (1 to 4095) says
otherwise. A one-memory link refuses the flag with exit 2.

Without `--memory` the area grows when a call needs more. With `--memory`
it cannot, however much room the arena has: a call whose values do not fit
panics with `exchange area full` in a program that keeps storage or imports a
host module, and ends in a bare `RuntimeError: unreachable` in one that does
neither. Under `--memory 16`, an export that sums a `Float64Array` takes
100,000 elements (800 KB) and not 200,000 (1.6 MB). A string argument asks
for three bytes for each unit of its JS `length`, the most UTF-8 can take, so
1 MiB holds one of about 349,000 units, whatever it encodes to. Raise the
area with `--exchange` to fit the largest call you make:

```console
$ $NISH/scripts/build.sh stats.ll $NISH/runtime/runtime-wasm.c \
    -o stats.wasm --profile wasm-host --memory 16 --exchange 4
```

#### Size or speed

A wasm build is linked for size by default. Two `build.sh` flags trade some
of that for speed, on the `wasm`, `wasm-host` and `wasi` profiles; any other
profile refuses them with exit 2, and a build without them is the same bytes
as before they existed:

- **`--opt speed`** compiles at `-O2` with link-time optimisation instead of
  `-Oz`, and the `wasm-opt` pass above runs at `-O2`. On
  `bench/wasm-host-json/run.mjs`, which decodes a 410 KB document of typed
  orders in a `wasm-host` module, the median decode fell from 2.85 ms to
  1.63 ms (Intel Xeon at 2.10 GHz, Node 22, no `wasm-opt`), and the module grew
  from 30,102 to 31,810 bytes (20,229 to 20,601 gzipped). `--opt size`
  is the default, spelled out.
- **`--cpu simd128`** compiles the module and runtime with wasm SIMD, so the
  runtime's byte scans take their vector paths. On the same bench it gains less
  alone (2.85 ms to 2.60 ms, +410 bytes) and most on top of `--opt speed`
  (1.40 ms, 32,555 bytes, 20,793 gzipped). It needs a host
  with wasm SIMD: current Chrome, Firefox and Node, and Safari 16.4 or later.
  An older host refuses to compile the module, so use it only where you know
  what loads it. `--threads` already turns SIMD on, so the two together build
  what `--threads` alone does.

```console
$ $NISH/scripts/build.sh stats.ll $NISH/runtime/runtime-wasm.c \
    -o stats.wasm --profile wasm-host --opt speed --cpu simd128
```

For [C in your page](c-in-a-page.md#speed) or
[`nish:simd`](../language/simd.md), give `nish` the `--cpu simd128` as well.
`--opt speed` is `build.sh`'s alone. `nish --link` takes `--cpu simd128` only with
`--profile wasi`.

### Profiling a wasm module

The `wasm`, `wasm-host` and `wasi` profiles strip the module: no function
names and no debug information, so a CPU profile shows each function as
`wasm-function[N]`. Pass `-g` to `build.sh`, and compile the `.ll` with
`nish -g` for your own source lines too, and the link keeps the module's
`name` section and its DWARF:

```console
$ nish stats.ts --target wasm32 -g --emit-dts stats.d.ts -o stats.ll
$ $NISH/scripts/build.sh -g stats.ll $NISH/runtime/runtime-wasm.c \
    -o stats.wasm --profile wasm-host
```

Then `node --cpu-prof` on the page's code, or the browser's Performance
panel, names each Nish function, and devtools can step through the `.ts`
source. With `wasm-opt` on `PATH`, `-g` still runs it, as `wasm-opt -Oz -g`,
which keeps the names and carries the DWARF through its passes, so you
profile the code a plain build ships, functions it inlines included; the
build line says `wasm-opt -Oz -g`. `--strip-target-features` runs as before.
`--inline` writes the `-g` module's bytes, names and DWARF included. A `-g`
module is several times larger, so ship the build without `-g`; without it,
the module is the same bytes as before.

#### Building with Vite

With Vite, `nish/vite` does all of this in `vite build`:

```js
// vite.config.js
import nish from "nish/vite";

export default { plugins: [nish({ entries: ["src/stats.ts"] })] };
```

In a build, `import { add } from "./stats.ts"` gets the wasm build, compiled,
linked with `--profile wasm-host --inline` and loaded with `loadSync`. Entries
are paths from the project root. An import of a file listed in `entries` may
leave out the `.ts` (`"../stats"`) or name the directory whose `index.ts` it
is; any other import is left to Vite. Vite's extension order still holds: with
a `stats.js` beside `stats.ts`, `"../stats"` is the JavaScript file.

The wasm build has two memories, which stable Safari does not run yet. For a
page that must run there, set `NISH_WASM_MEMORIES=1` in the environment of both
the dev server and the build: the plugin's compile and link both read it, and
the module has one memory. The plugin has no option for it.

```console
$ NISH_WASM_MEMORIES=1 npx vite
$ NISH_WASM_MEMORIES=1 npx vite build
```

The generated module calls the loader's `loadSync`, which a compiler older
than 0.36.0 does not write. With one, the build stops with an error
naming it:

```log
Error: nish/vite: the compiler /usr/local/bin/nish (nish 0.34.1) wrote a loader with no `loadSync` export: it predates `loadSync` (nish 0.36.0), which the generated module calls. Use a newer one: update the nish package, or pass its path as `nish({ compiler })`.
```

An entry can import your other Nish files, npm packages and the standard
library: they are all linked into its one wasm module. List only the files the
page imports. An edit to any of your files an entry reads loads its module
again, under `vite serve` and `vite build --watch`.

Under `vite serve` the import stays the TypeScript itself, unless the entry
reads a `nish/` package module, such as `nish/signals`, directly or through
another file. The library calls builtins a browser lacks, so that entry is
compiled and runs as the wasm build does. Any other entry runs with
JavaScript's own arithmetic there, so try a `vite build` too. Vite finds the
npm packages such an entry imports, so one whose `exports` has only a `nish`
condition fails there: it needs a `default` as well.

A page cannot tell when a call changed the state a module keeps. Export a class
of signals instead, and `createStore` from `nish/store` makes stores of it that
React, Vue, Solid and Svelte render from:
[The Nish store: sharing state with a page](store.md). The plugin's `store`
option does the same for a module that keeps its state in module storage.

#### Putting a framebuffer on a canvas: `nish/page/frame`

A program that draws into an `Int32Array` of 0xRRGGBB pixels, row by row,
can show it on a `<canvas>` with `nish/page/frame`. Like `nish/page`, it is
plain JavaScript with no imports and no build step. It has two exports:

**`createPresenter(canvas, options?)`** draws on the canvas through
WebGPU. Its `present(pixels, width, height)` uploads the pixels and draws them
scaled with nearest-neighbour sampling, letterboxed in black to keep their
aspect. Pass the module's own
view: the presenter reads it in place and copies nothing first. It keeps
its textures, buffers and descriptors from frame to frame, making them
again only when the framebuffer's size changes.

**`runFixedStep({ stepsPerSecond, step, render })`** calls `step` at a
fixed rate and `render(alpha, frameMs)` on every animation frame, so a
120 Hz or 240 Hz display gets that many renders even when the program
steps 60 times a second. `alpha` is how far the frame is between two
steps. A frame over a quarter second (a hidden tab, a debugger pause)
counts as a quarter second, and at most `maxStepsPerFrame` steps (8 by
default) run in one frame; the backlog past that is dropped. The loop's
`refreshHz` reads the display's rate from the fastest recent frames, its
`fps` counts renders a second, and `stop()` ends it.

The program keeps the pixels in [module storage](#sharing-memory-with-the-page):

```ts
// screen.ts
export const frame = new Int32Array(320 * 180);

export const step = (): void => {
  for (let i = 0; i < frame.length; i++) {
    frame[i] = (frame[i] + 0x010203) & 0xffffff;
  }
};
```

```js
import { createPresenter, runFixedStep } from "nish/page/frame";
import { loadSync } from "./screen.mjs";
import { bytes } from "./screen.bytes.mjs";

const screen = loadSync(bytes);
const canvas = document.querySelector("canvas");
const presenter = await createPresenter(canvas, {
  onLost: (error) => {
    loop.stop();
    console.error(error);
  },
});
const fit = () => {
  const box = presenter.canvas.getBoundingClientRect();
  presenter.resize(box.width, box.height, devicePixelRatio);
};
addEventListener("resize", fit);
fit();

const loop = runFixedStep({
  stepsPerSecond: 60,
  step: () => screen.step(),
  // views() after the step: a memory that grew has a new buffer.
  render: () => presenter.present(screen.views().storage.frame, 320, 180),
});
```

In a browser that gives the page no WebGPU, `createPresenter` rejects with an
error whose `code` is `"no-adapter"`, whose `reason` is `"insecure"`,
`"no-webgpu"`, `"no-adapter"` or `"no-device"`, and whose message names what the
browser answered. Nothing else draws the frames: show the viewer
[how to get WebGPU](browser-games.md#browsers-without-webgpu) instead. Any
other failure, such as a canvas that already has a `2d` context, rejects with an
error that has no `reason`.

WebGPU can also be lost while the page runs, by a device lost or an error
nothing captured. `onLost` is then called once with the error, and `present`
draws nothing from there on: stop the loop, and call `createPresenter` again to
go on. Without `onLost` the error goes to `reportError`.

`presenter.destroy()` releases the device.
`presenter.resize` throws a `RangeError` on a size that is not a finite
number of at least 0, or a pixel ratio that is not above 0.

The pixels are read as little-endian words, the byte order of wasm memory.
The top byte of each word is ignored and every pixel is drawn opaque.

### Functions the page supplies: host modules

A module that calls back into the page imports those functions from an
ordinary TypeScript file the page owns, a *host module*. Name it with
`--host`, or in the root `package.json` as `"nish": { "host": ["web/host.ts"] }`;
an import from any other file is an ordinary Nish import:

```ts
// web/host.ts: the page's own file, checked by tsc and bundled as usual
import type { f64, HostHandle, u32 } from "nish";
export type Canvas = HostHandle<"canvas">;

export const nowMs = (): f64 => { return performance.now(); };
export const fill = (c: Canvas, rgb: u32): void => { canvases[c].fill(rgb); };
```

```ts
// draw.ts: the Nish module
import { Canvas, fill, nowMs } from "./web/host.ts";

export const frame = (c: Canvas): f64 => {
  fill(c, 0x336699);
  return nowMs();
};
```

```console
$ nish draw.ts --target wasm32 --host web/host.ts --emit-dts draw.d.ts -o draw.ll
$ $NISH/scripts/build.sh draw.ll -o draw.wasm --profile wasm-host
```

```js
import * as host from "./web/host.ts";
import { load } from "./draw.mjs";

const draw = await load(await (await fetch("draw.wasm")).arrayBuffer(), { host });
```

Write a host function as an arrow with its result type, as above, or as an
`export function`: the compiler reads both the same.

Each `host` entry is a path relative to the `package.json`, naming a file
inside the package that exists: a value that is not a list of strings
(NL2694), an entry that is empty, absolute or climbs out of the package with
`..` (NL2695) and one that names no file (NL2696) are refused where the
`package.json` writes them. An entry naming the program's own entry file
changes nothing: the entry is compiled as Nish all the same. The
[`package.json` reference](../../reference/config/package-json.md#host)
lists the field beside every other one Nish reads.

Nish reads only the host module's exported signatures, and skips each
function body unread, so a body may use the DOM, closures, classes and
promises. Each function becomes a wasm import from module `host` under its
own name. The `.d.ts` gains
`Imports = { host: typeof import("./web/host") }`, so `tsc` refuses a page that
passes a host object short of a function.

The loader passes a function through as it stands when every value crosses
unchanged (`i32`, `i64`, `f32`, `f64`, an enum, a handle, and a `u8`, `u16`,
`i8` or `i16` argument), and wraps it once, at `load`, when a value needs
converting: a `u32` or `u64` argument is read unsigned, a `u8` or `u16` result is
masked to its width and an `i8` or `i16` one sign-extended from it (a `u32` or
`u64` one wraps as wasm's own conversion to `i32` or `i64` makes it), a `boolean` crosses as 0 or 1, and a ranged integer result is
range-checked (`RangeError` naming the function).

`HostHandle<"kind">` names an object the page keeps in its own table: an `i32`
index of its own nominal type. Handles of different kinds do not mix, under
Nish and under `tsc` alike; a handle compares with `===` and `!==` against one
of its kind or `0` ("none"), and supports nothing else. A field or parameter
of a handle type may only default to `0` (NL2670).

Only the exports the Nish source imports are checked for what crosses, so a
host module may export page-only functions beside them, such as create-vite's
`setupCounter(element: HTMLElement)`. Nish still reads the signature of every
exported function, in either spelling, and may refuse the file for a signature
the program never imports, such as one with an optional parameter or no written
result type. Leave a function it refuses unexported, or put it in another module.

An import is a value import, `import { f } from "./web/host.ts"`:
`import type` from a host module is refused like any type-only import, so it
never selects an export either. What an import names and cannot cross is
refused with the explicit form: an object, a class, a function or `any`
(NL2661), a generic function (NL2662), a `Promise` (NL2663)
and a `string` result (NL2667). A `string` *argument* crosses: the page's
function receives a JS string, decoded from the module's UTF-8 bytes. An array
crosses only as a
[buffer window](#lending-an-array-to-the-page). A host-module body the lexer cannot read, such as a regex
literal or JSX, is refused with a message to move that code into a module the
host file imports (NL3049).

A host module exists only in a freestanding wasm
build: a native or WASI build that imports one is refused (NL3050). In a page,
a `declare function` is not one of the page's functions but
[C, linked into the module](c-in-a-page.md). A call to a host function is an `ffi` call, so `--deny ffi` refuses it.

`--emit-ts` keeps the `import` as written, so the TypeScript reading calls the
page's own functions. With Vite, list the host modules in the plugin's `host`
option (or the `package.json` field); the plugin passes them to the compiler and
the loader, and the page passes nothing:

```js
export default { plugins: [nish({ entries: ["src/draw.ts"], host: ["web/host.ts"] })] };
```

The standard library has one host module of its own, `nish/gfx/page`, which a
`nish/gfx` program never imports: `gfxPresentPixels` calls it to lend your
pixel array to the page, and `runtime/page-gfx.mjs` supplies it, so a gfx
page passes nothing extra: the module's functions are wasm imports from
`nish/page/gfx`, the same name as the page's runtime module. A native build links `runtime/gfx/nish-gfx.c`'s
definition, and any other build gets one that answers 0, so the frame is
copied as before. Calling it is not an `ffi` call, so a `--deterministic`
build that presents pixels still compiles. Importing it yourself is refused
(NL3064): present pixels through `nish/gfx`.

**Cross the boundary once per batch, not once per element.** A call into a
`.node` addon costs about 30 ns and a call into wasm about 2 ns before any work
is done, so pass whole buffers and let the loop run on the Nish side.

**Do not name an exported function `memory`:** the module `build.sh
--profile wasm` or `wasm-host` links exports its linear memory under that name, so a wasm
`--target`, `--profile wasi` or `--emit-dts` compile refuses the function
(NL3038), and `build.sh` refuses IR that defines one with the `wasm` or `wasi`
profile. The wasi module does not export the function, but the name is
reserved there too, so a program that builds for wasi also builds as a
freestanding wasm module.

### Sharing memory with the page

A module keeps its state in [module storage](../language/arrays-and-strings.md#module-storage),
and under `--profile wasm-host` the page reads and writes that storage as
plain memory, with no call into the module
([Host modules](../../reference/language/declarations.md#host-modules-the-functions-a-page-supplies)).
With two memories, what it reads and writes is a copy the loader keeps in
step at each crossing. The module's writes reach the page when an export
returns or the module calls a host function; the page's writes reach the
module when the page next calls an export, or when the host function that
made them returns. With `--memories 1` both sides share the storage itself.
The loaded module carries two things for it, and `--emit-dts` types both:

- **`layout`** has one entry per storage, under its name:
  `{ at, length, stride, fields? }`. `at` is its byte address in `memory`,
  `stride` the size of one element, and `fields` the byte offset of each
  field of a record element. In the `.d.ts`, `length`, `stride` and each
  offset are literal types, so a page that spells one by hand, or reads a
  field the module no longer has, fails `tsc` when the module changes.
- **`views()`** answers the whole memory as `buffer` and as each typed array
  (`u8`, `i8`, `u16`, `i16`, `u32`, `i32`, `f32`, `f64`, `i64`, `u64`), plus
  `storage.<name>`, a typed array over each storage of numbers. It answers
  the same object until a growing memory replaces `memory.buffer`, so call
  it again after each call into the module rather than keeping a view.

Both names are the loader's, so a program with module storage cannot export
a function called `layout` or `views`; the compiler refuses one and asks you
to rename it. A program without storage keeps both names.

```ts
// sim.ts
interface Body {
  x: f32;
  y: f32;
}

export const bodies = new Array<Body>(256);
export const scores = new Int32Array(8);

export const step = (): void => {
  for (let i = 0; i < bodies.length; i++) {
    bodies[i].y = bodies[i].y + 1;
  }
};
```

```js
const sim = loadSync(bytes);
sim.step();
const v = sim.views();
const b = sim.layout.bodies;
const y3 = v.f32[(b.at + 3 * b.stride + b.fields.y) >> 2];   // 1
v.storage.scores[0] = 42;                                    // the module sees 42
```

The TypeScript reading behaves the same: `--emit-ts` writes one more file,
`nish-storage.ts`, holding a buffer laid out as `layout` says. It exports
`memory`, `layout` and `views` as the loader does, and `loadSync(exports)` and
`load(exports)`, which add those three to the module's exports, so a page
written against `memory.buffer`, `layout` and `views` runs against either build.
It differs from the wasm build in five places:

- `loadSync` and `load` take the module's exports, not wasm bytes; `load` is
  `loadSync` behind a promise.
- Its memory is fixed: `memory.grow` throws a `RangeError`.
- Its `memory.buffer` holds only the storages, so the first one sits at
  `at` 0. Read offsets from `layout`, never as constants.
- There is no `NishPanic`, `onPanic` or `NishReentry`. A panic is the
  TypeScript build's own throw, and the module is not ended by it.
- An export never refuses an argument the way the loader's `TypeError` does:
  the type checker is the guard.

### Keeping objects between calls: root storage

Typed arrays are enough for a few numbers. For a whole object graph — a game
world, a document, a list — declare module storage whose element is a class
or `null`. Each slot is a *root*: the object in it, and everything that
object reaches, outlives the call that built it.

<!-- nish:ok --target wasm32 -->
```ts
class Node {
  value: i32
  next: Node | null = null

  constructor(value: i32) {
    this.value = value
  }
}

const head = new Array<Node | null>(1)

export const push = (value: i32): void => {
  const n = new Node(value)
  n.next = head[0]
  head[0] = n
}

export const total = (): f64 => {
  let sum: f64 = 0
  let n = head[0]
  while (n !== null) {
    sum = sum + toF64(n.value)
    n = n.next
  }
  return sum
}
```

After each export call, the loader keeps what the roots reach and frees the
rest of what the call allocated. Once the kept objects take more than twice
the room they need (and 64 KiB), the runtime moves them together and rewrites
every pointer to them, so memory stays bounded however long the page runs:
200,000 calls to `push` above build a list of 1.6 MB (8 bytes a node), and
memory peaks at about 14 MB, 8.8 times that.

The moving needs room of its own, so a graph of many small objects needs
several times its size. At worst the peak is

    static data + 3 × live + 64 KiB + one call's allocations
                + 220 B × objects + 32 B × pointer slots

where an array counts as two objects (its header and its data). That bound
is loose but safe, so use it when you cannot measure. The peak grows with the
live graph, so a measurement holds only for a graph as large as the one
measured: compile and link the module once with `--memories 1` and without
`--memory`, run it through the largest session the program will reach (the
longest game, the biggest level), read the largest
`memory.buffer.byteLength` it reaches, and give `--memory` about 1.5 times
that. The measuring build needs `--memories 1` because with two memories the
page's `memory` is the second one, whose size says nothing about the graph.

- What a root reaches must be numbers, booleans, enums, strings, arrays,
  classes and unions of classes. A `Map`, a `Set`, an interface or a C type
  is refused with NL2766.
- Root storage is not exported and has no `layout` entry: its objects move,
  so the page reads them through exported functions (NL2767).
- The page cannot reach kept objects: they are in the module's own memory,
  not in `memory`. Under `--memories 1` they are in the one memory, and the
  page must not write into them. If it points
  one outside the module's heap or gives an array a length past its end, the
  next compaction refuses it: the call throws a `NishPanic` of kind `panic`
  ("root storage: a pointer in the kept graph names memory outside the
  arena", or "... a length in the kept graph runs past its block") and the
  module is dead.
- A program that loads `nish/threads` or `nish:region` cannot have root
  storage (NL2768).
- A native program keeps root storage like any module storage, with nothing
  to free between calls. A build that writes a native shim (`--emit-napi`,
  `--emit-napi-async`, `--emit-header`) cannot: the shim frees what a call
  allocated when the call passes a string or an array (NL2769). Nor can a
  `--profile wasi` build with `--emit-dts`, whose loader frees everything a
  call allocated (NL2770).
- A `--target wasm32` build without `--emit-dts` writes no loader. If your
  own host calls its exports, call `nish_root_keep(mark)` after each call
  where you would call `nish_arena_release(mark)`; releasing frees what the
  roots reach.

The rules and the IR: [LANGUAGE.md → Root storage](../../reference/language/declarations.md#root-storage-an-object-graph-kept-between-calls).

### Exporting a store: signals a page can watch

Root storage leaves you to write the exported functions. When the state is
made of signals from `nish/signals`, export the class instead. A class whose
constructor's first parameter is `Rt` is a *store class*: the page creates
instances, calls their public methods and watches their public signals.

**A page built with Vite does not need this loader.** It imports the class and
calls `createStore`, as [The Nish store](store.md) shows. This section is for
a page that loads the module itself.

<!-- nish:ok --target wasm32 --emit-dts build/counter.d.ts -->
```ts
// counter.ts
import { Ref, Rt, Signal, Store, signal } from "nish/signals"
import { wrappingAdd, wrappingMul } from "nish:unsafe"

const twice = (n: Signal<i32>): i32 => wrappingMul(n.get(), 2)

export class Counter {
  readonly count: Signal<i32>
  readonly double: Ref<i32>

  constructor(rt: Rt, counts: Store<Signal<i32>>) {
    this.count = signal(rt, toI32(0))
    this.double = counts.computedI32(this.count, twice)
  }

  add(n: i32): void {
    this.count.set(wrappingAdd(this.count.peek(), n))
  }
}
```

```console
$ nish counter.ts --target wasm32 -o build/ --emit-dts build/counter.d.ts
$ $NISH/scripts/build.sh build/*.ll $NISH/runtime/runtime-wasm.c \
    -o build/counter.wasm --profile wasm-host --inline build/counter.bytes.mjs
```

```js
import { loadSync } from "./build/counter.mjs";
import { bytes } from "./build/counter.bytes.mjs";

const app = loadSync(bytes);
const counter = app.Counter.create();
const stop = counter.signals.double.watch(() => {
  console.log(counter.signals.double.read());
});
counter.actions.add(2); // logs 4
stop();
counter.dispose();
```

The constructor's other parameters are `Store<X>`, and the module makes them:
the page passes nothing to `create()`. Take a starting value in a method the
page calls afterwards.

| In the class | In `create()`'s result |
| --- | --- |
| `Signal<T>` or `Ref<T>` of a number, a boolean or a string | `signals.name`, with `read()` and `watch(run)` |
| `ListSignal<string>` | the same, where `read()` gives an array of strings |
| `ListSignal<Item>` | the same, where `read()` gives an array of plain objects |
| a public method over numbers, booleans and strings | `actions.name(…)` |
| a `private` or `protected` member | absent, from the `.d.ts` too |

- `watch(run)` calls `run` after an action that changed the signal, once for
  each action, and answers a function that stops it. It does not call `run`
  at once.
- A computed signal nobody watches is computed when `read()` asks for it.
- Each method is one batch: a method that writes three signals calls each
  listener once, after it returns.
- If a listener throws, the other listeners still run. The action then throws
  its error, or an `AggregateError` of them when several threw.
- A list also has `stamps()`, `epoch()` and `item(i)`. While `epoch()` stays
  the same, two equal stamps are the same item, unchanged, so a page can skip
  reading it again.
- A public field of `Item` is `readonly` (NL4030). To change an item,
  replace it: `items.set(i, new Item(…))`.
- Call `dispose()` when the page is done with a store: the module keeps a
  store until then. After it, reading a signal, watching one or calling an
  action throws an `Error`. A second `dispose()` does nothing.
- A panic ends the module, so every store it made throws from then on.
- `nish_reset_arena()` disposes every store, so an old one throws and its
  listeners are not called again. Create new ones after it.

Anything the page cannot be given is refused where you wrote it, with the
rewrite in the message. The one that surprises people is NL4026: a `Map`, a
`Set` or an interface that a class implements cannot be a field even when it is
`private`, because the runtime moves a store's objects between calls. Keep an
array of a class instead.

Four more limits:

- An enum does not cross. Keep it `private`, and give the page a `string` or an
  `i32` that stands for it.
- An `integer<lo, hi>` can be a signal's value, an item's field or a method's
  result, but not a method's parameter (NL4036): take an `i32` and check it. A
  `Signal` of one needs `--allow-panics`, because `set` checks the range.
- A program that loads `nish:region` or `nish/threads` cannot export a store
  class (NL4034).
- Export it from the entry, the first file you give the build. The page does not
  get a store class from a file the program only imports.

`--emit-dts` writes the loader the page calls. `-o` names a directory,
because the compiler writes `counter.store.ll` beside `counter.ll`, and the
link takes every `.ll` there. A native build, or one with
`--no-strict-exports`, has no page to give a store to, so it refuses the export
(NL2733).

The rules: [LANGUAGE.md → Store classes](../../reference/language/declarations.md#store-classes-a-class-of-signals-the-page-holds).

### Lending an array to the page

A host function may take an array as a *buffer window*: the array, then two
`u32` parameters, `at` and `n`. The page works on elements `[at, at + n)`, and
what it writes there is in the program's array once the host function returns:

```ts
// web/host.ts
import type { u32 } from "nish";

export const scale = (xs: Float32Array, at: u32, n: u32): void => {
  for (let i = at; i < at + n; i++) xs[i] *= 2;
};
```

```ts
// the module
import { scale } from "./web/host.ts";

const DATA = new Float32Array(64);
export const tick = (): void => {
  scale(DATA, 16, 8);
};
```

**Six element types lend**: `u8[]`, `u16[]`, `u32[]`, `i32[]`, `f32[]` and
`f64[]`, their `readonly` forms and their typed-array names (`Uint8Array`,
`Float32Array`, …). Any other array is refused (NL2681); so is a window
without `at: u32, n: u32` after it (NL2682), or with them of another type
(NL2683). Module storage and a local array both lend; a storage of records
does not.

**The module checks the window before the page runs.** A window the
compiler cannot prove in bounds is a compile error under the default; under
`--allow-panics`, one that reaches past the end of the array panics, naming
your parameters:
`` `scale`: argument 2 (at) plus argument 3 (n) reaches past the end of argument 1 (xs) ``.
`at + n` is added in 64 bits, so huge values cannot wrap around the check.
Lending `0, toU32(xs.length)` of a local array `xs` is proven in bounds
and costs no check. A window of module storage, such as `DATA` here,
always keeps the check, even `0, toU32(DATA.length)`, so lending one needs
`--allow-panics`: a window is proven from facts about locals, not about
storage, though an index into storage is proven like a local's.

**The page is handed a view of all of `memory` and an index**, which is
not the `at` the program passed: its `xs[at]` is the program's `DATA[at]`.
The window is a copy, made before the host function runs and copied back
after it, so do not keep the view. Read and write only `[at, at + n)`: past
it are the module's other storage copies and the values that are crossing.

Under `--memories 1` the window is the array itself, with no copy, and past
it is the rest of the module's memory
([security record](../../security/wasm-host.md)).

### Strings and the page

An export takes and returns a `string` as an ordinary JS string, and a host
function takes one. A formatter's page module is one function:

```ts
// format.ts
export const format = (path: string, source: string): string => {
  return path.endsWith(".ts") ? source.replaceAll("\t", "  ") : source;
};
```

```js
const app = loadSync(bytes);
app.format("a.ts", "\tlet x = 1"); // "  let x = 1"
```

**Going in**, the loader encodes the argument as UTF-8, so its `length` in the
module counts bytes: `"é"` has length 2. A lone surrogate, which UTF-8 cannot
hold, arrives as U+FFFD. An argument that is not a string, `null` included, is
a `TypeError` before the module runs, and the next call works.

**Coming out**, the loader decodes the module's bytes with `TextDecoder`, so
`"😀é"` arrives as `"😀é"` and a byte sequence that is not UTF-8 arrives as
U+FFFD. A template formats a number the way JavaScript does: `${0.1 + 0.2}` is
`0.30000000000000004`, `${1e21}` is `1e+21`.

```ts
// app.ts
import { say } from "./web/host.ts";

export const label = (n: i32): string => {
  return `item ${n}`;
};
export const greet = (n: i32): void => {
  say(`hello ${n}`);
};
```

```js
const app = loadSync(bytes, { host });
app.label(7); // "item 7"
```

A string the module builds during a call lives only until that call returns:
the loader decodes the result first, so `label` can be called in a loop and
the module's memory stays where it was. A string argument lives as long: one
the module keeps in [root storage](#keeping-objects-between-calls-root-storage) is copied
with the rest of what the root reaches, and every other is released.

**What an argument costs** is one allocation and one copy for each string on
each call, beside the encoding itself. A path and a 50 KB ASCII source file
take 2.8 µs a call in Node 22 on a 2.3 GHz Xeon. Encoding both in the page and
passing `u8[]` takes 18.4 µs, and passing bytes that are already encoded 2.3 µs.
Where the file holds text that is not ASCII, the three are 22.0, 33.8 and 2.3 µs
([the measurement](https://github.com/amritk/nish/blob/main/bench/wasm-string-param/README.md)).

An export that may have no string to give returns `string | null`, or a
`Result<string, E>` that says why:

```ts
// app.ts
export const nameOf = (id: i32): string | null => {
  return id === 0 ? "ada" : id === 1 ? "grace" : null;
};
export const greeting = (id: i32): Result<string, i32> => {
  const name = nameOf(id);
  return name === null ? Err(id) : Ok(`hello ${name}`);
};
```

```js
app.nameOf(0);   // "ada"
app.nameOf(9);   // null
app.greeting(1); // { ok: true, value: "hello grace" }
app.greeting(9); // { ok: false, error: 9 }
```

An empty string arrives as `""`, never as `null`. The `.d.ts` declares each
as a union, so `tsc` makes the page check `ok`, or for `null`, before it reads
the text.

The error can be a number of any width, a `boolean`, a `string`, a typed array
or a host handle, and arrives as a result of that type does: an `i64` is a
`bigint`. A `boolean` error is `true` or `false`. An error that is a class,
another `Result` or a `T | null` does not cross.

A `Result` whose value is not a string crosses only when each arm is a
`boolean` or a number of at most 32 bits, or the value is `void`. The `.d.ts`
lists any other function as a comment.

With two memories, the default, an export that answers text or a typed array
and calls itself can overflow the stack when the recursion is deep. Recurse in
a function you do not export, and let the export call it.

Text that crosses every frame can skip both. Declare a `u8[]`
storage, have the page write into it with `TextEncoder.encodeInto`, and pass
the byte count. `nish/host/text` is the module's half of both directions:

```ts
// app.ts
import { textRead, textWrite, textWriteInt } from "nish/host/text";

export const INBOX = new Array<u8>(256);
export const OUTBOX = new Array<u8>(256);

export const echo = (n: i32): i32 => {
  const text = textRead(INBOX, n);
  if (text === null) return -1;
  return textWriteInt(OUTBOX, textWrite(OUTBOX, 0, text), toI64(n));
};
```

```js
const app = loadSync(bytes);
const n = new TextEncoder().encodeInto("héllo", app.views().storage.INBOX).written;
const end = app.echo(n);
if (end === -1) throw new Error("echo: the text did not fit"); // subarray(0, -1) would read the rest
new TextDecoder().decode(app.views().storage.OUTBOX.subarray(0, end)); // "héllo6"
```

`textRead(buf, n)` answers the first `n` bytes as a string, or `null` when
`n` is negative or past the buffer. Each writer (`textWrite`, `textWriteInt`,
`textWriteF64`) takes the offset to write at and answers the offset after
what it wrote, so writes chain; text that does not fit writes nothing and
answers -1, and every writer passes a -1 offset straight through. The storage
is lent to these functions as a `u8[]` parameter, which they only index, take
the `.length` of, or copy out of with `String.fromBytes`.

### When the module panics

A native program that panics prints a message and stops. A module in a page
cannot stop the page, so under `--profile wasm-host` a program that keeps
[module storage](#sharing-memory-with-the-page) or imports a
[host module](#functions-the-page-supplies-host-modules) reports every panic
(a check `--allow-panics` left to run time, such as an index out of range, an
overflow or a `panic(...)`; an allocation `--memory` cannot hold; a
`process.exit`): it unwinds out of the module and
the call that started it throws `NishPanic`, exported by the generated
loader. A program with neither gets a plainer loader: a panic is the bare
`RuntimeError` a trap is, what the call allocated is released, and the next
call runs as before.

```js
import { loadSync, NishPanic } from "./sim.mjs";

const sim = loadSync(bytes, { onPanic: (p) => showError(p.message) });
try {
  sim.step();
} catch (e) {
  if (e instanceof NishPanic) console.log(e.kind);   // "index", "overflow", …
}
```

**`kind`** is one of `panic`, `index`, `slice`, `overflow`, `divide`,
`memory` and `exit` for a panic the program reports, `trap` for a bare
WebAssembly trap, `reentry` for a call back into a busy module left
uncaught, and `exception` for anything else a host function throws that
escapes the module.

**`onPanic`** is called with `{ message, kind, site }` before the
exception is thrown. Without one, the loader writes `nish: <message>` to
the console, as `reportPanic` from `nish/page` does.

**Where it happened.** `build.sh` writes `<out>.sites.json` beside the
module (`app.wasm.sites.json` for `-o app.wasm`), a list of `{ kind, at }` with `at` a `path:line:col`. Pass the
parsed list as `sites` and each message ends with ` at <path:line:col>`;
`site` is the index into that list, or -1.

**A panicked module is dead.** Its memory is left as it was, for a page
that wants to read it, but every later call throws `NishPanic` ("the
module is dead: …") before the module runs. Load the bytes again to start
over. An exception a host function throws that escapes the module kills it
the same way.

**A bad argument does not.** A number of the wrong type, a `Result` that is
not `{ ok: true, value }` or `{ ok: false, error }` with a payload of the
right type, or an array argument that is not the typed array it names (a
`Proxy` and a re-prototyped `DataView` included) throws a `TypeError`
before the module runs, and the module stays alive. A typed array whose
buffer is detached is not refused: it reads as length 0 and is passed as
an empty array. So does a
getter on a `Result` argument that throws: its own error reaches the
caller.

**One call at a time.** A host function that calls back into the module
while a call is still running gets `NishReentry`, and the inner call never
runs. Left uncaught, it kills the module too. `onPanic` runs once the
module is already dead, so a call it makes throws `NishPanic` instead.

### `nish/page` and `nish/host/ring`

`nish/page` is a small plain-JavaScript module for the page side:

- **`HostTable`** keeps the objects a host module hands the program as
  `HostHandle` values. `add(value)` stores one and answers its handle (never
  0), `get(handle)` reads it, `take(handle)` removes and answers it, and
  `size` counts what it holds. A handle that names nothing (0, one already
  taken, a number `add` never answered) throws a `RangeError` rather than
  answering `undefined`; thrown inside a host function, that kills the
  module. A taken slot is reused by a later `add`.
- **`ringOver(memory, entry)`** is the page's half of a ring the program
  keeps with `nish/host/ring`.
- **`byteRingOver(memory, entry)`** is the page's half of a byte ring: the
  same, for whole messages of bytes.
- **`reportPanic`** is the default `onPanic`.

```ts
// web/host.ts
import { HostTable } from "nish/page";
import type { HostHandle, u32 } from "nish";

export type Canvas = HostHandle<"canvas">;
const canvases = new HostTable<HTMLCanvasElement>();

export const openCanvas = (id: u32): Canvas => {
  return canvases.add(document.getElementById(`c${id}`) as HTMLCanvasElement);
};
export const closeCanvas = (c: Canvas): void => {
  canvases.take(c);
};
```

Only the exported function signatures are read, so the table, the import
of `nish/page` and the bodies are the page's own code.

A ring passes a stream of `i32` words between the page and the program
through module storage, with no call: the program declares an
`Int32Array(2 + N)` (two counts, then `N` slots) and uses `nish/host/ring`'s
`ringPush`, `ringShift`, `ringSize`, `ringFree`, `ringCapacity` and
`ringClear` on it; the page wraps the same storage with `ringOver`, whose
`push`, `shift`, `size()`, `free()`, `capacity` and `clear()` agree with
them. `push` answers `false` when the ring is full, and `shift` answers 0
when it is empty. A ring has at most 2^30 - 1 (1,073,741,823) slots, so `ringCapacity`
answers no more than that: a longer native array leaves the slots past it
unused, and wasm memory cannot hold one.

```ts
// game.ts
import { ringShift, ringSize } from "nish/host/ring";
import { steer } from "./web/host.ts";

const INPUT = new Int32Array(2 + 64);

export const tick = (): void => {
  while (ringSize(INPUT) > 0) {
    steer(ringShift(INPUT));
  }
};
```

```js
import { ringOver } from "nish/page";

const game = loadSync(bytes);
const input = ringOver(game.memory, game.layout.INPUT);
addEventListener("keydown", (e) => input.push(e.key === "ArrowLeft" ? -1 : 1));
requestAnimationFrame(function frame() {
  game.tick();
  requestAnimationFrame(frame);
});
```

A byte ring passes whole messages of bytes the same way. The program
declares a `Uint8Array(8 + N)` (two four-byte counts, then `N` slots) and
uses `byteRingPush`, `byteRingShift`, `byteRingPeekLength` and
`byteRingFree` on it; the page wraps the same storage with `byteRingOver`,
whose `push`, `shift`, `peekLength()`, `free()` and `capacity` agree with
them. Each message is queued as a record: its length in four bytes, then its
bytes, so a message of `n` bytes takes `4 + n` slots and an empty message is
a record too.

- `byteRingPush(ring, src, at, n)` puts the `n` bytes of `src` from `at` as
  one record and answers `true`, or changes nothing and answers `false` when
  the record does not fit. The page's `push(record)` takes a `Uint8Array`.
- `byteRingShift(ring, dst, at)` copies the next record into `dst` from `at`
  and answers its length. It answers -1 when the ring is empty, and -2 when
  `dst` is too short from `at`: the record stays queued, so read it again
  with a longer `dst`. The page's `shift(dst, at)` answers the same.
- `byteRingPeekLength(ring)` answers the next record's length (or -1) without
  taking it, which is how to size `dst`.
- `byteRingFree(ring)` answers the longest record that fits now, or -1 when
  not even an empty one does.

Either side can write anything into the storage, so a reader does not trust
it: a record whose length is more than the bytes waiting makes `shift` empty
the ring and answer -3 (`peekLength` answers -3 and changes nothing). A
message is never split or joined, and no read or write leaves the slots.

```ts
// chat.ts
import { byteRingShift } from "nish/host/ring";
import { show } from "./web/host.ts";

const INBOX = new Uint8Array(8 + 4096);
const LINE = new Uint8Array(1024);

export const tick = (): void => {
  let n = byteRingShift(INBOX, LINE, 0);
  while (n >= 0) {
    show(LINE, 0, toU32(n));
    n = byteRingShift(INBOX, LINE, 0);
  }
};
```

```js
import { byteRingOver } from "nish/page";

const chat = loadSync(bytes);
const inbox = byteRingOver(chat.memory, chat.layout.INBOX);
socket.onmessage = (e) => inbox.push(new Uint8Array(e.data));
```

### A whole page: `examples/wasm-arena`

[`examples/wasm-arena`](https://github.com/amritk/nish/tree/main/examples/wasm-arena)
puts the pieces above together: a fixed-step arena of a few hundred bodies
that a page drives every frame. `sim.ts` is the simulation, in module
storage; `client.ts` reads the input ring once per tick, steps it and writes
the instance list the page draws; `host.ts` is the host module that creates
the WebGPU shader from the text the module generates; `page.ts` makes its views once, pushes key
presses into the ring and draws with `queue.writeBuffer` over the instance
list. `build.mjs` writes the page, ready to serve, and a native replay:

```console
$ node examples/wasm-arena/build.mjs --nish $NISH/build/nish --out build/arena
$ cd build/arena/web && python3 -m http.server 8000
```

Open `http://localhost:8000/` in a browser with WebGPU, which the page needs.
WebGPU needs a secure context, which `localhost` is and a `file:` or `data:`
page is not. Memory is fixed with
`--memory 4`, so its `byteLength` never changes and the page's views stay
valid for as long as it runs. The page loads its 12 KB module with
`loadSync`, far under the 8 MB Chromium allows on the main thread (above);
the soak in CI checks that limit is still where this page says.

A page that sends bytes out of the module's memory over WebTransport can reuse its view as
soon as `write` returns: a datagram write copies the bytes it is given, so
overwriting the view before the write's promise settles changes nothing that
was sent. The soak checks that in Chromium too.

The same input gives the same state bit for bit in the browser, natively
and under `--emit-ts`. The native replay is built with `--deterministic`; the
page module cannot be, because the flag refuses the host import `client.ts`
makes (NL3054). Its bits agree anyway: a page module computes `Math.sin`,
`Math.cos`, `Math.exp`, `Math.log`, `Math.pow` and a float `%` with the same
Nish functions `--deterministic` uses, `Math.sqrt` is exact everywhere, and
`sim.ts`'s hash reads every NaN as the one quiet NaN.
`build/arena/replay` replays a recorded input — a seed, a tick count, and
run-length words, `44x1` for the word 1 held for 44 ticks — and prints the
hash the page's `hashHi` and `hashLo` give after the same ticks:

```console
$ build/arena/replay 1 120 44x1 36x5 39x1
ticks 120 hash d26f9b16ccb7478a
```

That is the check for a game whose server and client must agree: record the
client's input, replay it on the server's build, and compare one hash.

## C

`--emit-header` writes a prototype for each exported function. It includes
`nish.h`, the runtime's public header in `$NISH/runtime`:

```console
$ nish stats.ts -o stats.ll --emit-header stats.h
$ grep -A1 '^/\* add' stats.h
/* add(a: number, b: number): number */
double add(double a, double b);
```

```c
#include <stdio.h>
#include "stats.h"

int main(void) {
  printf("add(2, 3) = %g\n", add(2, 3));
  return 0;
}
```

```console
$ $NISH/scripts/build.sh stats.ll $NISH/runtime/runtime.c host.c -o host -I$NISH/runtime
$ ./host
add(2, 3) = 5
```

For a C++ host, `--emit-hpp stats.hpp` beside it writes a header with handles
that close themselves and text and buffers in the C++ library's types:
[From C++](building-a-library.md#from-c). For a Rust one, `--emit-rust` does the
same, and cargo can build the library: [Nish and Rust](rust.md).

An array is a `nish_array` (a length, a capacity and a data pointer), and a
string is a `nish_str`. Both live in the runtime's arena: a value a function
returns stays valid until you call `nish_reset_arena()` or
`nish_arena_release()`. The comment at the top of the header says how to pass
a buffer of your own.

A [string builder](../../reference/nish-string.md) keeps its text outside the
arena. An exported function that builds with one frees it before it returns, if
you built with `--emit-header`, `--emit-napi` or `--emit-napi-async` and nothing
but the answer outlives the call. A function whose answer can hold a closure
does not free it, because the closure may use the builder: a function that
answers an `Error` is one if any `Error` class of the program has a closure
field. Where the function does not free it, a C host calls `nish_builders_release(0)` where it
calls `nish_reset_arena()`, or the text stays allocated until the program ends.
Node has no such call: there, build the text in a function that answers the
`string`, and nothing is left behind.

A function that returns a `readonly T[]` returns a `const nish_array *`: the
array may be a
[constant table](../language/arrays-and-strings.md#lookup-tables) in read-only
memory, so the host must not write through it.

Only an exported class or interface has a stable C name: the header renames a
private one's `struct` when another file of the program declares a class or
interface of the same name. Export any class or interface your C code uses.

A `Result` crosses too: the header gives it a C struct, and the addon and the
wasm loader turn it into `{ ok: true, value }` or `{ ok: false, error }`. See
[Interop](../../reference/language/result-and-error-handling.md#interop) for which `Result`s each host takes.

A numeric enum crosses to C. The header gives it a fixed-width `typedef` and a
constant for each member, so `enum Kind { Leaf, Branch = 4 }` is:

```c
typedef int32_t Kind;
enum {
  Kind_Leaf = 0,
  Kind_Branch = 4,
};
```

The header includes `<stdint.h>`, `<stddef.h>`, `<stdbool.h>` and `nish.h`. A
typedef or constant that would take a name of theirs gets `nish_enum_` in front:
`SIZE.MAX` is `nish_enum_SIZE_MAX`. So does a constant that joins into a
keyword: `thread.local` is `nish_enum_thread_local`. A class gets `nish_struct_`, for a C keyword
too, so a class `size_t` is `struct nish_struct_size_t`.

C does not check the value it passes, so pass a member. The typings and the
addon have no spelling for a numeric enum: a function that takes or returns
one is left out of them, and each writes a comment naming the signature where
the declaration would be.

A `declare class` crosses to C as the struct it describes. The header defines
the struct for an export that takes, returns or holds one, and asserts its size
and the offset of every field, so a C compiler that lays it out differently
stops there. A `struct Point *` a function returns is in Nish's arena: read it
before you reset the arena, and never `free` it. Your C file cannot also include
a header that defines a struct of the same name.

A string enum has no spelling in C or in the typings yet,
and a function that takes or returns one is refused under `--emit-header`,
`--emit-dts`, `--emit-napi` and `--emit-napi-async`:

<!-- nish:err NL4019 --emit-header build/docs-ai/nl4019.h -->
```ts
enum Role {
  Admin = "admin",
  Guest = "guest",
}

export const roleOf = (admin: boolean): Role => (admin ? Role.Admin : Role.Guest);
```

Give the host the member's text instead, a `string` from `String(r)`, or an
`i32` of your own choosing.

A [function reference](../language/function-references.md) does not cross:
an exported function that takes or returns one, or a class it reaches with a
field of one, is refused (NL2733). The header still lists every class, so a
class no exported function reaches can keep such a field, and the header
shows it as an `int32_t` with its signature in a comment:

```c
struct Stage {
  int32_t op; /* op: (f64) => f64 */
  struct Stage *next;
};
```

The number is a tag only your program's code can read. C never gets a
`Stage` from an exported function, so leave the field alone: a value C wrote
there would call one of the program's functions, not one of yours.

A compact class crosses as an opaque handle, and its host links the range
runtime: see [A compact class in a C host](../language/compact-classes.md#a-compact-class-in-a-c-host).

To hand a C host one `.a`, `.so` or `.dylib` instead of IR to build, see
[Building a library for C](building-a-library.md).

### Handles in the header

A [handle class](#calling-c-from-nish-declare-function) crosses to C as an opaque
struct and a function that closes it. For an exported `openLog` that returns a
handle class `Log`, and a `logLines` that borrows one, the header holds:

```c
typedef struct Log Log;
void Log_free(struct Log *handle);

struct Log *openLog(int32_t id);
int32_t logLines(struct Log *log);
```

`Log_free` runs the class's `[Symbol.dispose]`, as leaving a `using` block
does.

- **A handle a function returns is yours.** Pass it to `Log_free` once. Nothing
  else closes it, and a second call closes it twice.
- **A handle you pass stays yours,** unless the function keeps it in a handle it
  makes or fills. Freeing that one closes both, so do not free the one you passed.
- **`Log_free(NULL)` does nothing,** so a function that returns `Log | null`
  needs no test before the free.
- **Free it before you reset the arena.** The object is in Nish's arena; only
  what it owns is outside.
- **Get one from a function that returns it.** The header declares the
  constructor too, but it fills in an object only Nish can allocate.
- **Name the file that declares the handle to get its methods.** With `Log` in
  `log.ts`, compile `nish api.ts log.ts …`. Without `log.ts`, the header has
  `Log_free` when a function of `api.ts` takes or returns a `Log`, and no other
  method of it. With `--no-strict-exports` it has them all either way.

## Calling C from Nish: `declare function`

`declare function` names a C function the program calls but does not define.
The symbol is the name as written, and the call is an ordinary call:

<!-- nish:ok -->
```ts
declare function abs(n: i32): i32;

export const main = (): i32 => {
  console.log(`${abs(-5)}`); // 5
  return 0;
};
```

A package or a `std/` module may declare C functions too, and they bind to the
same C name: `declare function abs` in a package calls C's `abs`, not a symbol
of the package. Every declaration of one name must give it the same types.
A function you define may not take a declared name either, since its symbol
would be the C one, unless it is private and named like a C library function
(`abs`, `free`, …): those always get a symbol of their own.

A page's module calls C in the same way, linked by a command of its own:
[C in a page](c-in-a-page.md). The functions your page's own TypeScript supplies
come from a [host module](#functions-the-page-supplies-host-modules) instead.

For a whole library, `nish c-import` writes these declarations from its
header, and `--lang c++` reads a C++ one: see
[Binding a C library](c-import.md).

A function from the C library links with `nish run` or `--link` as it is.
Your own C, and any other library, is named in the `nish.link` field of the
nearest `package.json` above the entry file. Every compile that emits IR
reads it, and `nish run` and `--link` link what it names:

```json package.json
{
  "name": "app",
  "nish": {
    "link": { "libraries": ["z"], "sources": ["c/mylib.c"] }
  }
}
```

- `libraries` are passed to the linker as `-l<name>`, so `"z"` links
  `libz`. A name is printable ASCII letters, digits, `_`, `.`, `+` and `-`,
  and starts with a letter, digit or `_` (so not with `-`, `.` or `+`).
  Nothing in it can become a flag. A library outside the linker's default
  search path needs `libraryDirs` or `pkgConfig`, below. The run cache does
  not follow a library the linker finds on its default path: after rebuilding
  one or changing `LIBRARY_PATH`, clear the cache.
- `sources` are C (`.c`) or C++ (`.cpp`, `.cc`) files inside the package, by
  their path relative to `package.json`. Each is compiled with clang beside the
  runtime, and a C++ one also links the target's C++ standard library. A path that
  is absolute, holds a backslash or a character outside printable ASCII,
  climbs out with `..`, or resolves outside the package through a symbolic
  link is refused (NL3060).
- The keys for a library that needs more than that are in the next table. Any
  other key in `link` is refused (NL3059), not skipped.
- The run cache key holds the link set, each source's bytes and the files
  `clang -M` lists for its compile, so editing `c/mylib.c`, a header, or any
  other file it `#include`s makes the next `nish run` link again. A file
  clang does not list is not in the key: one an assembler `.incbin` pulls
  in, or a header you add later that would be found ahead of one already
  included. After such a change, edit the source too, or clear the cache.
- These refusals (NL3059, NL3060, NL3061) come from every compile that
  emits IR, a compile to IR or `--json` too, not only from `nish run` and
  `--link`.
- The native profiles (`speed`, `size`, `debug`) link it, and so does
  [a page](c-in-a-page.md#what-nishlink-may-name), which takes some of the
  keys. `--link --profile wasi` refuses each entry of a `nish.link` (NL3060).

A library that its own build links with more than a name takes these keys
beside `libraries` and `sources`. Each is an array of strings:

| Key | What it does | What an entry is |
| --- | --- | --- |
| `pkgConfig` | asks `pkg-config --cflags --libs` for the flags | a package name, such as `"libpng"` |
| `includeDirs` | `-I` for this package's `sources` | a directory |
| `defines` | `-D` for this package's `sources` | `NAME` or `NAME=VALUE` |
| `libraryDirs` | `-L`, where `libraries` are looked for | a directory |
| `staticLibraries` | links the archive | a `.a` file inside the package |
| `objects` | links the object file | a `.o` file inside the package |
| `frameworks` | `-framework`, for a macOS link | a framework name, such as `"Cocoa"` |
| `rpath` | where the binary looks for shared libraries when it starts | `$ORIGIN` (the binary's directory), a path under `$ORIGIN/`, or an absolute path |

```json package.json
{
  "name": "app",
  "nish": {
    "link": {
      "sources": ["c/shim.c"],
      "includeDirs": ["vendor/include"],
      "defines": ["SHIM_LEVEL=2"],
      "staticLibraries": ["vendor/libcodec.a"],
      "pkgConfig": ["libpng"]
    }
  }
}
```

- `pkgConfig` needs `pkg-config` on your `PATH`. It runs for `nish run` and
  `--link`, and not for a compile to IR. Its answer may hold `-I` and `-L` with
  an absolute directory, `-D` and `-l`. Any other word, `-pthread` and
  `-Wl,…` included, refuses the entry (NL3060) and names the word; write what
  the library needs in the other keys instead. A directory it names that does
  not exist is ignored, as a C compiler ignores it.
- `includeDirs` and `defines` do nothing in a package that has no `sources`. A
  C file that two packages list in `sources` is refused when their
  `includeDirs` or `defines` differ.
- A directory is relative to `package.json`, and may be absolute or climb out
  with `..`. One written as inside the package that a symbolic link carries
  out of it is refused.
- A `.a` or `.o` file is refused when its contents are not an archive or an
  object file. A thin archive (`ar rcT`) is refused.
- A macOS link takes `frameworks` and any other link refuses them; a Windows
  link refuses `rpath`. A compile to IR takes both.
- `nish run` links again when an archive, an object, a header `clang -M`
  lists, a define, or `pkg-config`'s answer changes, and when a file named
  after one of your `libraries` changes in a `libraryDirs` directory.

A dependency's `nish.link` takes effect only when your root `package.json`
grants it, entry by entry, under `nish.link.dependencies`, and every key above
needs its own grant. Each entry a dependency names that you have not granted
in the same words is refused (NL3061). A `libraryDirs` entry you grant is
searched for every library of the link, not only that dependency's. A
grant is for the package your root resolves that name to, not for another copy
nested inside a dependency. If only another dependency can resolve the package,
as under pnpm, add it to your own `dependencies` so that your grant applies. The
dependency still needs the `ffi` capability to call its C:

```json package.json
{
  "name": "app",
  "nish": {
    "capabilities": { "dependencies": { "zstd-bind": ["ffi"] } },
    "link": {
      "dependencies": {
        "zstd-bind": { "libraries": ["zstd"], "sources": ["c/shim.c"] }
      }
    }
  }
}
```

`nish/sqlite` needs none of this: the standard library links SQLite itself
when a program calls it. What a link can and cannot confine is recorded in
[`docs/security/package-link.md`](../../security/package-link.md).

Without a `package.json`, your own C still goes on the build line beside the
runtime:

```console
$ nish app.ts -o app.ll
$ $NISH/scripts/build.sh app.ll $NISH/runtime/runtime.c mylib.c -o app
```

Scalars cross: the integer and float widths (`i32`, `u8`, `u64`, `f64` and
the rest), `boolean` and `void`. A `u8`, `u16` and `boolean` are C's
`unsigned char`, `unsigned short` and `_Bool`, an `i8` and `i16` are its
`signed char` and `short`, and Nish widens them at the call
as the C ABI expects, so `toU8(511)` reaches C as 255. So does a `string` *parameter*, which C reads
as a NUL-terminated `const char *`:

<!-- nish:ok -->
```ts
declare function puts(s: string): i32;
declare function strlen(s: string): u64;

export const main = (): i32 => {
  puts("hello");
  const word = "nish" + "!";
  if (word.indexOf("\u0000") < 0) {
    console.log(`${strlen(word)}`); // 5
  }
  return 0;
};
```

C *borrows* the string: it may read the bytes until it returns, and may not
keep the address or write through it. Nothing is copied, so a C function that
keeps its argument (`putenv`) or writes into it (`strtok`) must be declared to
take a `CPtr` instead, and handed memory C allocated. A `string | null`
parameter passes `NULL` for `null`.

A Nish string can hold a NUL byte, and C would stop reading at it, so a string
that is neither a literal nor a local the code searched for a NUL, as `word`
is above, is a compile error under the default, and under `--allow-panics`
one that holds a NUL stops the program before the call instead:

```log
`strlen`: argument 1 (s) holds a NUL byte, which C would read as the end of the string
```

A literal with no NUL in it is checked at compile time and costs nothing at run
time, and so does a local on the branch where `indexOf("\u0000")` found none
and that nothing assigned since; any other string is checked with one scan of
its bytes. Inside a loop that never assigns it, a local is scanned on the first
pass that makes the call and not on the passes after. `--emit-panics`
lists each checked call as an `ffi-nul` site.

A `string` *result* crosses the other way, as a copy. C answers a
`const char *` into a buffer it keeps, and the program copies the bytes into a
string of its own at the call, so a later call that overwrites C's buffer
changes nothing the program holds. Each call makes a new copy, which lives
like any other string the function makes, in a loop as anywhere else. Declare
the result `string | null`, even for a function such as `strerror` that should
never answer `NULL`: nothing proves C keeps that promise, so the default
refuses a plain `string` result. `NULL` arrives as `null`:

<!-- nish:ok -->
```ts
declare function strerror(errnum: i32): string | null;
declare function getenv(name: string): string | null;

export const main = (): i32 => {
  console.log(strerror(2) ?? "unknown error"); // No such file or directory
  const home = getenv("HOME");
  console.log(home === null ? "no HOME" : "HOME is set");
  return 0;
};
```

Under `--allow-panics`, a result declared `string` that is `NULL` after all
stops the program, because a `string` cannot hold it (the default refuses the
call, since no proof removes the test), and `--emit-panics` lists the call as
an `ffi-null`
site:

```log
`getenv` returned NULL for a `string` result; declare it `string | null`
```

A string C allocated for the caller to free (`strdup`) is a `CPtr`, not a
`string`: the copy would leave C's allocation with no one to free it.

A class other than a `declare class` (below), an interface or an array other
than the typed buffers below is refused, in either direction, because nothing else the Nish compiler allocated
may reach code it cannot see:

<!-- nish:err NL2551 -->
```ts
declare function execvp(file: string, argv: string[]): i32;

export const main = (): i32 => {
  return 0;
};
```

A `u8[]` parameter is a byte buffer C writes into, and a `readonly u8[]` one
C only reads, as C's `const`. `u16[]`, `u32[]`, `i32[]` and `f32[]` cross the
same way, as C's `uint16_t *`, `uint32_t *`, `int32_t *` and `float *`. A run
of one or more buffers is followed by one `u64`, the number of elements C may
touch in each of them (bytes, for a `u8[]`):

<!-- nish:ok -->
```ts
declare function memcpy(dst: u8[], src: readonly u8[], n: u64): CPtr;
declare function getentropy(buf: u8[], n: u64): i32;
declare function scale(xs: f32[], n: u64, k: f32): void;

export const main = (): i32 => {
  return 0;
};
```

The count is paired by position, so it is your word, not the compiler's proof.
`fwrite(ptr, size, nmemb, stream)` touches `size * nmemb` bytes: declare it
`fwrite(buf: readonly u8[], n: u64, one: u64, f: CPtr)` and call it with `1`
as the third argument, so the one count is the whole size. Every buffer of a
run has the same element type, since its one count is in elements: an
`f32[]` and a `u8[]` before one count are refused (NL2824), so give each its
own count. A buffer with no `u64` after it (NL2549), a count of another type
(NL2550), an `f64[]` or `i64[]` (whose alignment is not the same on every
target, NL2551), a `u8[] | null` (NL2552) and a buffer result are each
refused; a count of another width, or one elsewhere in
the declaration, is named with `CountedBy` (below).

A call passes a pointer to the array's first element, not a copy, and checks
the count against each buffer first: under `--allow-panics`, a count larger
than the array stops the program before C runs, with
`` `write`: argument 3 (n) counts more bytes than argument 2 (buf) holds ``
(`counts more elements than` for a buffer that is not a `u8[]`) and exit 1.
Pass `toU64(buf.length)` of the buffer itself and the compiler
proves the count, so the call carries no check and compiles in a module
held to no panic, as every module of your package is by default:

<!-- nish:ok -->
```ts
declare function write(fd: i32, buf: readonly u8[], n: u64): i64;

export const main = (): i32 => {
  const bytes: u8[] = [104, 105, 10];
  write(1, bytes, toU64(bytes.length));
  return 0;
};
```

C borrows the elements for the length of the call, and may write a `u8[]` or
`f32[]` (not a `readonly` one), so `read(fd, buf, toU64(buf.length))` fills
`buf` in place. A `Float32Array` module storage does not lend to C: copy it
into an `f32[]` and pass that.
A task a scope spawns may not call such a function: C's body is unseen, so the
call could write memory the parent is reading.

When a library's count is not a `u64` straight after the buffer, name it.
`CountedBy<u8[], "n">` on the buffer says which parameter is its count, and
that count can be a `u8`, `u16`, `u32` or `u64`, sit anywhere in the
declaration, or be an out class with one unsigned field, as zlib's `uInt`
counts and `compress`'s `uLongf *destLen` are:

<!-- nish:ok -->
```ts
declare class OutLen {
  value: u64;
}

declare function crc32(crc: u32, buf: CountedBy<readonly u8[], "len">, len: u32): u32;
declare function compress(
  dest: CountedBy<u8[], "destLen">,
  destLen: OutLen,
  source: CountedBy<readonly u8[], "sourceLen">,
  sourceLen: u64
): i32;

export const main = (): i32 => {
  return 0;
};
```

The call checks a named count the same way, widening a narrow one or reading
the out class's field first, and `toU32(buf.length)` of the buffer itself, at
whatever width the count is declared, is proved and carries no check. A name
that is not one of the declaration's parameters is refused:

<!-- nish:err NL2811 -->
```ts
declare function fill(dst: CountedBy<u8[], "len">, n: u32): i32;

export const main = (): i32 => {
  return 0;
};
```

`CountedBy` is only for a `declare function`. `nish c-import` writes it for
a buffer the overrides file pairs with a count
([Binding a C library](c-import.md)). To check such a file with `tsc`,
declare the alias in a `.d.ts` file that only `tsc` reads, since Nish refuses a generic type alias:
`type CountedBy<T, N extends string> = T`.

The one exception is `CPtr`, an address that C owns. A declared function can
take or return one, a local can hold one, and nothing else can: no field, no
array, no arithmetic. A `CPtr | null` from C is narrowed before it goes back:

<!-- nish:ok -->
```ts
declare function calloc(count: u64, size: u64): CPtr | null;
declare function free(block: CPtr): void;

export const main = (): i32 => {
  const block = calloc(16, 8);
  if (block !== null) {
    free(block);
    console.log("allocated and freed");
  }
  return 0;
};
```

That is how a string C allocated comes back. Declare it `CPtr | null`, narrow
it, copy it with `readCString` from `nish:unsafe`, and free C's buffer
yourself. A parameter declared `CPtr | null` takes the literal `null`, which is
how `realpath` is asked to allocate:

<!-- allow-panics: copies C's string with `readCString`, whose `NULL` test the checker keeps after `p === null` narrows the pointer yet -->
<!-- nish:ok --allow-panics -->
```ts
import { readCString } from "nish:unsafe";

declare function realpath(path: string, resolved: CPtr | null): CPtr | null;
declare function free(p: CPtr): void;

export const main = (): i32 => {
  const p = realpath(".", null);
  if (p === null) {
    return 1;
  }
  const dir = readCString(p);
  free(p);
  console.log(dir.length > 0 ? "resolved" : "empty");
  return 0;
};
```

The copy is an ordinary Nish string, so it outlives `free(p)`. `readCString`
is in `nish:unsafe` because nothing proves the pointer is live or that its
bytes end in a NUL: reading a freed or unterminated buffer is undefined
behaviour, and the import is where a module says it takes that on. In your own
package the compiler warns at that import, and still builds the program. `readCString` takes a
`CPtr`, not a `CPtr | null`, so an unnarrowed pointer is refused. A C function
declared to answer `CPtr` may still answer `NULL`, so `readCString` tests its
pointer first: `NULL` stops the program with
`` `readCString` read a NULL pointer `` on stderr and exit status 1, and
the no-panic default refuses the call for that reason. Declare a result that may be
`NULL` as `CPtr | null` and narrow it instead.

Bytes that are not a C string are copied with `readCBytes` and `writeCBytes`,
also from `nish:unsafe`, and importing either warns in the same way. `readCBytes(p, n)`
answers a new `u8[]` of the `n` bytes at `p`, and `writeCBytes(p, src)` stores every byte of `src` at `p`:

<!-- nish:ok -->
```ts
import { readCBytes, writeCBytes } from "nish:unsafe";

declare function calloc(count: u64, size: u64): CPtr | null;
declare function free(p: CPtr): void;

export const main = (): i32 => {
  const p = calloc(4, 1);
  if (p === null) {
    return 1;
  }
  const sent: u8[] = [1, 0, 255];
  writeCBytes(p, sent);
  const back = readCBytes(p, 4);
  free(p);
  for (const byte of back) {
    console.log(`${byte}`);
  }
  return 0;
};
```

`back` is an ordinary array, so it outlives `free(p)`. Nothing checks the
memory at `p`: a freed pointer, or fewer bytes there than the count, is
undefined behaviour. Neither function tests for `NULL` either, so declare a
result that may be `NULL` as `CPtr | null`. The count is an `i32`, and a
negative one stops the program with `array length out of range`; the no-panic
default asks for a count it can prove, such as a literal, a `.length`, or one
inside `if (n >= 0)`. A `size_t` that C answered is a `u64`, and `toI32` keeps
only its low 32 bits: compare it with the most bytes the program expects,
convert it, then guard the result.

A `NULL` reaches C only where the source spells it. A nullable pointer held in
a variable is refused, because the path that passes it `NULL` is one nobody
wrote on purpose:

<!-- nish:err NL2539 -->
```ts
declare function free(p: CPtr | null): void;
declare function getcwd(buf: CPtr | null, size: u64): CPtr | null;

export const main = (): i32 => {
  const p = getcwd(null, 0);
  free(p);
  return 0;
};
```

```log
Argument 1 of `free` is a `CPtr | null` the program holds: a nullable foreign parameter takes the literal `null` or a pointer narrowed with `!== null`, so C is never handed a null by a path nobody tested
```

A class with a `CPtr` field is a *handle class*: it owns the C resource, and
its `[Symbol.dispose]` is exactly the call that closes it. Open one with
`using`, and the compiler closes it for you, once, at every exit of the
block — falling off its end, an early `return`, `break`, `continue`, or an
`orReturn()` that propagates:

<!-- allow-panics: passes C a string from a handle class's constructor, which opens its resource before any statement, so no guard the checker reads proves the string free of NUL yet -->
<!-- nish:ok --allow-panics -->
```ts
declare function fopen(path: string, mode: string): CPtr | null;
declare function fclose(p: CPtr): i32;
declare function fgetc(p: CPtr): i32;

class File {
  readonly file: CPtr | null;
  constructor(path: string) {
    this.file = fopen(path, "r");
  }
  read(): i32 {
    const p = this.file;
    if (p === null) {
      return -1;
    }
    return fgetc(p);
  }
  [Symbol.dispose](): void {
    const p = this.file;
    if (p !== null) {
      fclose(p);
    }
  }
}

const firstByte = (path: string): i32 => {
  using f = new File(path);
  return f.read();
};

export const main = (): i32 => {
  console.log(firstByte("/dev/null"));
  return 0;
};
```

```console
-1
```

A handle is never copied into a local or captured: you call its methods,
lend it to a parameter of its own type, or hand it on to something that owns
it. `new File(path)` is written only as a `using` initialiser, as the result
of a top-level factory, or as the argument of a constructor that owns it.
Each owned field is `readonly` and written once at the top of the constructor.
Its pointer is read as `this.file` in the class's own methods, or, in a
constructor or method of any class, as `f.file` of a handle `f` lent to it or
held by a `using` in it.

A resource with one owner is shaped this way. Keep an id into a table
instead, as `nish/sqlite` does, only for an object that is shared, kept in a
collection or owned by the page.

A class may own several native objects — `CPtr` fields, opaque
`declare class` pointers, `HostHandle`s — and other handle classes, and a
library module can export it, with a top-level factory that returns it as
the class, `| null`, or a `Result`, and functions that borrow it. A C host is
given each handle class with a function that closes it
([Handles in the header](#handles-in-the-header)). JavaScript closes nothing,
so a build that writes `--emit-dts` or `--emit-napi`, and a wasm module,
refuses a handle in the entry's exports (NL2827). Mark the class and those
functions `export` in a module the entry imports instead: they link to the
modules that import them, and the typings and the addon leave them out:

<!-- nish:ok -->
```ts
declare function slot_open(): CPtr;
declare function slot_close(p: CPtr): i32;
declare function slot_read(p: CPtr): i32;

class Pair {
  readonly first: CPtr;
  readonly second: CPtr;
  constructor() {
    this.first = slot_open();
    this.second = slot_open();
  }
  read(): i32 {
    return slot_read(this.second);
  }
  [Symbol.dispose](): void {
    slot_close(this.second);
    slot_close(this.first);
  }
}

class Stack {
  readonly pair: Pair;
  readonly top: CPtr;
  constructor(pair: Pair) {
    this.pair = pair;
    this.top = slot_open();
  }
  [Symbol.dispose](): void {
    slot_close(this.top);
  }
}

function openStack(): Stack {
  return new Stack(new Pair());
}

const depth = (s: Stack): i32 => s.pair.read();
```

A caller in another module writes `using s = openStack()`. At every exit
`Stack` closes its fields in reverse declaration order: its dispose closes
`top`, and then the `Pair` it owns closes `second` and `first`. A handle a
class owns is closed in its field's place in that order, so a `Stack` that
declared `top` before `pair` would close the `Pair` first. `s.pair.read()` is one load of the field and the C
call. Several declarators in one `using` open
one at a time, so an `orReturn()` in a later initialiser closes the ones
before it. Falling off the end, `break` and `continue` close them in reverse
order beside an `arena()`, a `scope()` or a lock.

Many native objects are opened from another: a buffer from its device, a
statement from its database. A constructor may pass a pointer field it has
already written straight to a `declare function`, and a constructor or method
may pass the pointer field of a handle lent to it, or held by a `using` in
it, the same way. A pointer that may be `null` is bound once to a `const` and tested
first, and the constructor writes its own field with a conditional whose arms
are `declare function` calls or `null`:

<!-- nish:ok -->
```ts
declare class Device {}
declare class Buf {}
declare function device_open(): Device | null;
declare function device_close(d: Device): void;
declare function buf_open(d: Device, size: i32): Buf | null;
declare function buf_close(b: Buf): void;

class Gpu {
  readonly device: Device | null;
  constructor() {
    this.device = device_open();
  }
  [Symbol.dispose](): void {
    const d = this.device;
    if (d !== null) {
      device_close(d);
    }
  }
}

class VertexBuffer {
  readonly buf: Buf | null;
  constructor(gpu: Gpu, size: i32) {
    const d = gpu.device;
    this.buf = d !== null ? buf_open(d, size) : null;
  }
  [Symbol.dispose](): void {
    const b = this.buf;
    if (b !== null) {
      buf_close(b);
    }
  }
}

const fill = (gpu: Gpu): void => {
  using v = new VertexBuffer(gpu, 64);
};
```

The `const` is the only name the pointer gets, and it ends with the call:
passing it to a Nish function, storing it in a field of another object or
handing it to the parent's close function is refused, so the child never
keeps its parent's pointer past the call that opened it.

A `VertexBuffer` also has to close before the `Gpu` it was opened from, and the
compiler holds you to it. In one block, open the parent first: `using` closes
in reverse. A function that opens its own `Gpu` cannot return a buffer opened
from it:

```ts
const leak = (): VertexBuffer => {
  using g = new Gpu();
  return new VertexBuffer(g, 64); // refused: `g` closes as this returns
};
```

Take the `Gpu` as a parameter instead, and the caller, who owns it, gets the
same check. A handle class can own both, with the parent's field declared
first, since fields close in reverse order too. The compiler does not see a C
function that stores one open handle inside another, a pointer that C hands back
as an integer, nor what a function you call left behind in a C struct you passed
it, so for calls like those the order is yours to keep.

It also refuses some programs that are safe. A parent that keeps a C struct or
another object in a field may hold on to a child you pass it, so after
`gpu.submit(frame)` a second buffer opened from that `gpu` once `frame`'s block
has ended is refused. A function's parameters count as one object in the same
way: fill one in from a handle, and a handle opened from another after that
block is refused. Open both handles in one block instead.

A `return` or an
`orReturn()` first waits for every `scope()`'s tasks, then computes its value,
then closes the handles and gives back the locks, innermost first, and only
then releases the arenas. A panic or `process.exit` ends
the process without the close; the operating system takes the descriptor
back, but a bounds panic does not flush what C still buffers, so call
`fflush` on a `FILE *` you wrote before code that may panic. The rules are in
[A handle class](../../reference/language/declarations.md#a-handle-class-a-class-that-owns-a-cptr).

A C function that fills a struct takes it through a pointer, and a
`declare class` is that struct. Its fields are laid out in the order you write
them, each at its natural alignment, as a C compiler lays out the same fields.
`new` takes no arguments and zero-fills it, and a parameter typed with it
passes C its address:

<!-- nish:ok -->
```ts
declare class Rlimit {
  cur: u64;
  max: u64;
}
declare function getrlimit(resource: i32, limit: Rlimit): i32;

export const main = (): i32 => {
  const limit = new Rlimit();
  // 7 is RLIMIT_NOFILE on Linux; macOS and the BSDs number it 8.
  if (getrlimit(7, limit) !== 0) {
    return 1;
  }
  console.log(limit.cur <= limit.max); // true
  return 0;
};
```

A field is `i32`, `i64`, `i8`, `i16`, `u8`, `u16`, `u32`, `u64`, `f32`, `f64`, `CPtr`,
`CPtr | null`, or another `declare class`, which is embedded by value as C
embeds one struct in another. `stamp.at.sec` reads a field of the embedded
struct in place, and `clock_gettime(1, stamp.at)` hands C its address inside
`stamp`. The class has fields and nothing else: no initialiser, no method or
constructor, no `readonly`, no `extends`, no `export` (NL2746). An exported
function or class may name it, or a type that holds it, and
[the C header defines the struct](#c). JavaScript has no struct to
read, so a build that writes `--emit-dts` or `--emit-napi`, or makes a wasm
module, refuses that signature (NL2756). A `CPtr` field is the
target's pointer, four bytes under `--profile wasi` and `--target wasm32`. A
build with `--emit-dts` and no `--target` cannot tell which it is, so it refuses
one (NL2952). Any other field type is refused,
since it has no C spelling; that includes `number`, whose width `--number-mode` picks, written
directly or through a type alias (NL2755):

<!-- nish:err NL2752 -->
```ts
declare class Flags {
  ok: boolean;
}

export const main = (): i32 => {
  return 0;
};
```

A C struct that holds an array, such as OpenSSL's `SHA_CTX` with its
`unsigned int h[5]`, or Linux's `struct utsname` with its `char` arrays, spells
that field `Record<integer<0, Hi>, T>`: `T name[Hi + 1]`, laid out inside the
struct as C lays it out. `T` is `i32`, `i64`, `i8`, `i16`, `u8`, `u16`, `u32`, `u64`, `f32`
or `f64`. Read and write it by index:

<!-- nish:ok -->
```ts
// glibc's `struct utsname`: six `char` arrays of 65 bytes.
declare class Utsname {
  sysname: Record<integer<0, 64>, u8>;
  nodename: Record<integer<0, 64>, u8>;
  release: Record<integer<0, 64>, u8>;
  version: Record<integer<0, 64>, u8>;
  machine: Record<integer<0, 64>, u8>;
  domainname: Record<integer<0, 64>, u8>;
}
declare function uname(buf: Utsname): i32;

export const main = (): i32 => {
  const name = new Utsname();
  if (uname(name) !== 0) {
    return 1;
  }
  let length = 0;
  while (length < 65 && name.sysname[length] !== 0) {
    length++;
  }
  console.log(length); // 5, for "Linux"
  return 0;
};
```

Every index is checked against the length. A constant outside it, such as
`name.sysname[65]`, does not compile; any other index the compiler cannot
prove inside it is a compile error under the default and, under
`--allow-panics`, panics before it reads or writes outside it; and an index
the compiler can prove is inside it,
like a constant or a counter the loop keeps below 65, costs no check:
`--emit-panics` lists the `name.sysname[length]` read above as `proven`. The
field is part of the struct, not a Nish array: you cannot hold it in a
variable, pass it to a function, read its `.length` or walk it with
`for...of`, and you write it one element at a time. The rules
are in [A `declare class`](../../reference/language/declarations.md#a-declare-class-a-c-struct-lent-by-pointer).

C borrows the struct for the call, as it borrows a string: it reads and
writes the fields until it returns, and may not keep the address. It
cannot be an array element or built from an object literal. A parameter
typed `Rlimit | null` passes `NULL` for `null`, under the same rule as a
`CPtr | null`. The rules are in
[A `declare class`](../../reference/language/declarations.md#a-declare-class-a-c-struct-lent-by-pointer).

Some C functions take or return the struct itself, not a pointer to it, as
`div_t div(int, int)` does. Write `ByValue<T>` there, on the parameter or on
the result:

<!-- nish:ok -->
```ts
declare class DivT {
  quot: i32;
  rem: i32;
}
declare function div(numer: i32, denom: i32): ByValue<DivT>;

export const main = (): i32 => {
  const d = div(17, 5);
  console.log(`${d.quot} ${d.rem}`); // 3 2
  return 0;
};
```

The struct is copied in each direction. What C writes to its parameter does not
change yours, and a result is a new object your program owns. A result
written `DivT` alone is refused, because it would read as a pointer into
memory C owns (NL2742); `ByValue` anywhere but on a `declare function` is
refused too (NL2960), and so is `ByValue` of anything but a `declare class`
with fields (NL2961). The rules, and where each target puts the struct, are in
[Structs by value](../../reference/language/declarations.md#structs-by-value).

#### Unions, bitfields and packed structs

C can lay a struct out in ways a list of fields does not say. Five global types
say them in a `declare class`; `nish c-import` writes them for you, with the
numbers clang gives:

| Write | For |
| --- | --- |
| `implements CPacked` | `__attribute__((packed))` |
| `implements CAligned<16>` | `__attribute__((aligned(16)))` |
| `implements CSized<48>` | a struct larger than the fields you list |
| `f: CBits<u32, 3>` | a bitfield, `unsigned f : 3` |
| `f: CAt<f64, 8>` | a field at byte 8: each member of a union has the same offset |

<!-- nish:ok -->
```ts
declare class Header implements CPacked {
  tag: u8
  length: u32
}

declare class Flags {
  ready: CBits<u32, 1>
  mode: CBits<u32, 3>
}

declare class Value {
  // struct value { int kind; union { int32_t i; double d; } u; };
  kind: i32
  i: CAt<i32, 8>
  d: CAt<f64, 8>
}

export const main = (): i32 => {
  const h = new Header()
  h.length = 7
  const f = new Flags()
  f.mode = 9 // three bits hold 1
  const v = new Value()
  v.i = 5
  console.log(`${h.length} ${f.mode} ${v.i}`) // 7 1 5
  return 0
}
```

A field is a plain `u32` or `f64` to the rest of the program. Four rules keep
this safe:

- A pointer may not share its bytes with another field (NL2972), since writing
  the other field would make up an address.
- An exported function may not name one of these classes (NL2976).
- An offset is a fact of one target, so a struct with a pointer or a `long`
  before the field needs one class per target. Windows places bitfields by
  another rule, so a class with them may be refused there, for example when
  its fields no longer fit in `CSized` (NL2973).
- A class passed with `ByValue` lists every member C has, since the members
  choose the register. A missing one is not refused, and C then reads a wrong
  value. A field you only read through a pointer may be left out.

When the struct has a tag that says which member of the union is there, make
the field a [discriminated union](../language/unions.md)
instead. Each variant holds the tag and one member, and a pointer is allowed.
C may write a tag you list no variant for, and reading `e.data` is then an
`ffi-tag` panic, so this program is built with `--allow-panics`:

<!-- allow-panics: reads a C union by its tag, which C may set to a value the class lists no variant for, a test which nothing proves away -->
<!-- nish:ok --allow-panics -->
```ts
enum Tag { KEY = 1, TXT = 2 }

declare class Text {
  value: CPtr | null
}
interface EvKey { readonly type: Tag.KEY; key: i32 }
interface EvTxt { readonly type: Tag.TXT; text: Text }

declare class Event {
  type: i32
  data: EvKey | EvTxt
}

const put = (e: Event, data: EvKey | EvTxt): void => {
  e.data = data // also sets e.type
}

export const main = (): i32 => {
  const e = new Event()
  const key: EvKey = { type: Tag.KEY, key: 65 }
  put(e, key)
  const data = e.data // a copy of the member e.type names
  if (data.type === Tag.KEY) {
    console.log(`${e.type} ${data.key}`) // 1 65
  }
  return 0
}
```

The rules are in
[C struct layouts](../../reference/language/declarations.md#c-struct-layouts).

A C function that answers a pointer to a struct it owns, such as `localeconv`
or `gmtime`, often answers the same static buffer every call. `readStruct`
from `nish:unsafe` copies that struct into a `declare class` instance the
program owns, so a later call that overwrites C's buffer leaves the copy
alone. The type to copy into comes from the context, an annotation or a
return type, and the copy is the class's size in bytes. Write the annotation:
`readStruct<Lconv>(p)` is refused (NL2763), and so is a call whose context
names no class (NL2764):

<!-- allow-panics: copies the struct with `readStruct`, whose `NULL` test the checker keeps after `p === null` narrows the pointer yet; follows a `CPtr` field C may leave `NULL` with `readCString`, a test which nothing proves away -->
<!-- nish:ok --allow-panics -->
```ts
import { readCString, readStruct } from "nish:unsafe";

declare class Lconv {
  decimalPoint: CPtr;
  thousandsSep: CPtr;
}
declare function localeconv(): CPtr | null;

export const main = (): i32 => {
  const p = localeconv();
  if (p === null) {
    return 1;
  }
  const lc: Lconv = readStruct(p);
  console.log(readCString(lc.decimalPoint)); // .
  return 0;
};
```

A `NULL` pointer stops the program before the copy, with
`` `readStruct` read a NULL pointer into a `Lconv` `` on stderr and exit
status 1, and the no-panic default refuses the call for that reason. Nothing else
is checked: the pointer must be live, and the class must declare C's fields
in C's order, or the copy reads the wrong bytes. That is why `readStruct`
comes from `nish:unsafe`: a call to it gives the function the `unsafe`
capability, a build with `--deny unsafe` refuses it, and importing it in your own
package warns. A `CPtr` field is copied as C's address, not followed, so read what it points
at, with `readCString` here, while C still holds it. A `CPtr | null` result
is narrowed with `!== null` before the call. The rules are in
[`readStruct`](../../reference/language/declarations.md#readstruct-a-struct-out-of-memory-c-owns).

A C function that takes a function pointer, such as `sqlite3_exec`'s row
callback or `qsort`'s comparator, is declared with a function type for that
parameter, and the call names a top-level function of yours whose signature
matches it. C is given that function's address and calls it with its own
arguments:

<!-- allow-panics: shows a callback, whose entry panics if C calls it on another thread or after `cb_each` returns, which nothing proves away -->
<!-- nish:ok --allow-panics -->
```ts
// C: void cb_each(int n, void (*visit)(int));
declare function cb_each(n: i32, visit: (i: i32) => void): void;

function visit(i: i32): void {
  console.log(`visited ${i}`);
}

export const main = (): i32 => {
  cb_each(3, visit);
  return 0;
};
```

C may call it only while the call that handed it over is running, and only
on the thread that made that call. A C library that calls it from a thread of
its own, or keeps the pointer and calls it later, stops the program with exit
status 1 and one of these on stderr:

```log
C called the callback `visit` on a thread other than the one that registered it
C called the callback `visit` after the call that registered it returned
```

Where C accepts a `NULL` function pointer, write the parameter
`((i: i32) => void) | null`, and the call may name a function or pass `null`.
Without the `| null`, passing `null` is a compile error, because C may call the
pointer without testing it.
[`nish c-import`](c-import.md) writes the function type, with `| null` for a
parameter the header marks `_Nullable`.

So a callback a library keeps after the call returns, as
`sqlite3_create_function` keeps one, is not something to hand it. For SQLite,
[`nish/sqlite`](sqlite.md#sql-functions) registers a C function of its own and
lends yours for each step. A panic
inside the callback ends the program as any panic does; it never unwinds
through C, and a build with `--deny-panics` refuses a call that hands C a
callback, because nothing can prove C keeps those rules. The callback's
parameters are numbers, `boolean` or `CPtr`, and its result a number,
`boolean` or `void`, which is all C passes, and a callback is the one function you define
that may take a `CPtr`: the pointers C hands it, a user-data argument
included, are read with `readCString`, `readStruct` and `readCBytes` as
above. Name the function at the call itself: an arrow, a method, a generic function, or a
function reference kept in a variable is refused, since none of them is one
function with one address. The exception is a function parameter of your own,
which may be passed on, so a module can keep the C declaration private and
take the callback from its caller:

<!-- allow-panics: shows a callback, whose entry panics if C calls it on another thread or after `cb_each` returns, which nothing proves away -->
<!-- nish:ok --allow-panics -->
```ts
declare function cb_each(n: i32, visit: (i: i32) => void): void;

const each = (n: i32, visit: (i: i32) => void): void => cb_each(n, visit);

const show = (i: i32): void => {
  console.log(`visited ${i}`);
};

export const main = (): i32 => {
  each(3, show);
  return 0;
};
```

The caller still has to give `each` a top-level function: an arrow is refused
where it is written. The rules are in
[A C callback](../../reference/language/declarations.md#a-c-callback-a-top-level-function-c-calls-back).

Many C libraries hand out a pointer to a struct they never show you:
`sqlite3 *`, `FILE *`, `DIR *`. A `declare class` with no fields is that
pointer's type. A `declare function` can take it and return it, as `FILE` or
as `FILE | null`, and it is passed to C as a plain pointer. What it adds over
`CPtr` is its name: a `FILE` cannot be passed where a `DIR` is wanted, though
both are pointers.

<!-- nish:ok -->
```ts
declare class FILE {}
declare function fopen(path: string, mode: string): FILE | null;
declare function fputs(text: string, stream: FILE): i32;
declare function fclose(stream: FILE): i32;

export const main = (): i32 => {
  const out = fopen("/dev/null", "w");
  if (out === null) {
    return 1;
  }
  fputs("hello\n", out);
  return fclose(out);
};
```

It holds no fields, so it has no members and no `new`: only C makes one and
only C reads it. Like a `CPtr`, it lives in a local and goes to and from C,
and is refused as a field, an array element, a `Result` arm, a type argument
of a generic, a capture of an arrow you pass to a call, or a parameter or
return type of a function your program defines. A `declare function` that returns `FILE`
rather than `FILE | null` promises C never answers `NULL`, and a `NULL`
stops the program with `` `fopen` returned NULL for a `FILE` result; declare
it `FILE | null` `` on stderr and exit status 1:

<!-- nish:err NL2806 -->
```ts
declare class FILE {}
declare function fclose(stream: FILE): i32;

export const main = (): i32 => {
  return fclose(new FILE());
};
```

This is new in WP66 S3. Before it, `declare class FILE {}` was an empty
struct your program built with `new FILE()` and lent to C. A program that
did that now gets the error above: declare the C function that makes the
value, or give the class the fields C lays out.

The rules are in
[An opaque `declare class`](../../reference/language/declarations.md#an-opaque-declare-class-a-c-pointer-type).

A C function that fails through `errno` is checked with `cErrno` from
`nish:unsafe`. It answers the errno the most recent `declare function` call on
this thread left, and naming it makes the compiler set errno to 0 just before
every C call, so a function like `strtol`, which reports an out-of-range number
only through errno, can be told apart from a success. It reads one number and
cannot break memory, so importing it does not warn:

<!-- nish:ok -->
```ts
import { cErrno } from "nish:unsafe";

declare function strtol(s: string, end: CPtr | null, base: i32): i64;

export const main = (): i32 => {
  const big = strtol("99999999999999999999", null, 10);
  console.log(`${cErrno()}`);
  const small = strtol("42", null, 10);
  console.log(`${small} ${cErrno()}`);
  return big > 0 ? 0 : 1;
};
```

```console
34
42 0
```

The compiler saves errno the moment C returns, before it copies a `string`
result or allocates, so nothing Nish does afterwards moves the value you read.
Each thread reads its own. A program that never names `cErrno` pays nothing;
one that does pays a store and a load around every C call in the program. A
page refuses `cErrno`: have a C function return the value instead. The rules are in
[`cErrno`](../../reference/language/declarations.md#cerrno-the-errno-a-c-call-left).

### Variadic C functions: `printf` and its kind

A C function whose prototype ends in `...` is declared with a rest parameter of
type `CVarArg[]`, and called with as many arguments as the call needs:

<!-- nish:ok -->
```ts
declare function printf(format: string, ...args: CVarArg[]): i32;

export const main = (): i32 => {
  const share: f64 = 12.5;
  printf("%s: %d files, %.1f%%\n", "src", 3, share);
  return 0;
};
```

```console
src: 3 files, 12.5%
```

An argument is an `i32`, `i64`, `u32`, `u64`, `f64`, `string` or `CPtr`. A
`boolean` and the 8- and 16-bit integers widen to an `i32`, as they do in C. An
`f32` is refused: write `toF64(x)`, which is the conversion C would make. So is
a pointer that may be `null`, and `null` itself.

The compiler reads a `printf` format and checks each argument against its
conversion, so the format has to be a string literal:

<!-- nish:err NL2994 -->
```ts
declare function printf(format: string, ...args: CVarArg[]): i32;

export const show = (n: i64): i32 => printf("%d\n", n); // error: `%d` reads an `i32`; write `%lld`
```

It knows the `printf` and `scanf` families of the C library, but not the wide
ones such as `wprintf`, whose calls it does not check. For a function of
your own that takes a format, write `CFormat<"printf">` in place of `string`,
which is what [`nish c-import`](c-import.md) does for one the header marks.
`scanf` writes through its arguments, so each has to be a `CPtr`; how many you
pass is not checked against the format. A variadic function with no format,
such as `fcntl`, takes any argument of the types above, and nothing checks that
it is the one C reads. `execl`, `execlp` and `execle` end their arguments with a
`NULL`, which you cannot pass here, so do not call them.

Declaring one of the C library's variadic functions the compiler lists without
the `...` is an error, `declare function open(path: string, flags: i32): i32`
included. `ptrace` and `shm_open` are not on that list, because each is variadic
on one system and fixed on another: declare them as your target's header does.

A fixed declaration of a variadic function works on some processors and passes
garbage on others, Apple's arm64 among them. For a library of your own, let
`nish c-import` write the declaration: a fixed one written by hand is refused
only when another module of the program declares the function variadic. The rules are in
[A variadic C function](../../reference/language/declarations.md#a-variadic-c-function).

### C variables: `declare const` and `declare let`

A variable a C library defines is declared the same way: `declare const` to
read it, `declare let` to read and write it. The type is written, there is no
initialiser, and the name is the C symbol:

<!-- nish:ok -->
```ts
declare const limit: i32;
declare let level: i32;
declare function reload(): void;

export const main = (): i32 => {
  level = limit;
  reload();
  return level;
};
```

Each read loads what C holds at that moment, and each assignment stores to it.
A test does not narrow a C variable, because C may change it before the next
read, so copy a pointer to a local first: `const held = handle`, then
`if (held !== null)`. A `char *` variable is a `CPtr`, not a `string`: copy it
with `readCString`. A `declare class` with fields is the struct itself. Write
its type with `& CPtr`, `declare const origin: Point & CPtr`, and copy it out
with `readStruct(origin)`. That call panics on a `NULL` pointer, so it needs a
build with `--allow-panics`.

An array a C library defines, such as SQLite's `const char sqlite3_version[]`,
is a `CAddress`. The name is the address of the first element: a `CPtr` that is
never `null`. Read a text with `readCString`, and any other array with
`readCBytes` and a length you know, because the declaration does not carry one:

<!-- allow-panics: reads C's array with `readCString`, whose `NULL` test the checker keeps although a `CAddress` is never `null` yet -->
<!-- nish:ok --allow-panics -->
```ts
import { readCString } from "nish:unsafe";

// C: extern const char sqlite3_version[];
declare const sqlite3_version: CAddress;

export const main = (): i32 => {
  console.log(readCString(sqlite3_version));
  return 0;
};
```

Declaring an array as a `CPtr` compiles and reads the wrong thing: the first
bytes of the array, taken as an address. `CAddress` is only the type of a
`declare const`. Nothing is assigned to it, and a function that receives the
address takes a `CPtr`.

A write is refused in a program with threads, because another thread may be
using the variable: set it through a C function that takes the library's lock.
A wasm32 module links no C variable, so there each one is refused; declare a
function that returns the value. C's `errno` is a macro rather than a
variable, and is read with `cErrno()`. The rules and every refusal are in
[A C variable](../../reference/language/declarations.md#a-c-variable-declare-const-and-declare-let).

### Sharing one binding between modules

A declared function has no body. One module can bind a library and export
its functions and opaque classes for the others to import: each module that
calls one is charged `ffi`, and a `declare class` with fields stays in the
module that declares it, as
[A binding exported from one module](../../reference/language/declarations.md#a-binding-exported-from-one-module)
sets out. A C variable is exported and imported the same way, but an importer
only reads it: to change one, export a function that assigns it from the module
that declares it. A struct variable is not exported. A module that imports a
binding cannot export it again. Calling C
has a cost beyond the call: the compiler cannot prove anything about code it
cannot see, so it drops the optimisation facts (LLVM's `readnone` and
`willreturn`) it would otherwise give the caller and everything that calls it. The rules are in
[Calling C](../../reference/language/declarations.md#calling-c).
