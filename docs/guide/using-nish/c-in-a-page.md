# C in a page

A page's module can call C. You declare the C function as a native program
does, name its source in `package.json`, and the build links the C into the
same `.wasm`. The page needs no WASI host, and imports nothing extra unless
[a header says so](#calling-the-page-from-a-c-header).

This page is about a module a browser or Node loads.
[Calling Nish from other languages](interop.md#calling-c-from-nish-declare-function)
covers the declarations themselves, and
[LANGUAGE.md → C in a page](../../reference/language/declarations.md#c-in-a-page)
is the rule.

A page with C needs clang's wasm target, a WASI sysroot for C's headers and
library ([INSTALL.md](../../INSTALL.md#c-in-a-page)), and `node` on your `PATH`.

## Build one

The C, in `ripple.c`:

```c ripple.c
#include <stddef.h>

struct Drop {
  float x;
  int hits;
};

void land(struct Drop *drop) {
  drop->x *= SCALE;
  drop->hits += 1;
}

float fade(float *heights, size_t n, float by) {
  float sum = 0;
  for (size_t i = 0; i < n; i++) {
    heights[i] *= by;
    sum += heights[i];
  }
  return sum;
}
```

The module that calls it, in `pond.ts`. A `declare class` is the C struct,
field for field:

<!-- nish:ok --target wasm32 -->
```ts pond.ts
declare class Drop {
  x: f32;
  hits: i32;
}

declare function land(drop: Drop): void;
declare function fade(heights: CountedBy<Float32Array, "n">, n: u32, by: f32): f32;

export const landAt = (x: f32): f32 => {
  const drop = new Drop();
  drop.x = x;
  land(drop);
  return drop.x;
};

export const fadeAll = (heights: Float32Array, by: f32): f32 =>
  fade(heights, toU32(heights.length), by);
```

A `size_t` is 32 bits in a page, so the count is a `u32`. Natively it is a
`u64`.

What to link, in the `package.json` beside it:

```json package.json
{
  "name": "pond",
  "private": true,
  "nish": {
    "link": { "sources": ["ripple.c"], "defines": ["SCALE=2"] }
  }
}
```

Compile with `--emit-link`, which writes what the build must link, and hand
that file to `build.sh`:

```console
$ nish pond.ts --target wasm32 --emit-dts pond.d.ts --emit-link pond.link -o pond.ll
$ $NISH/scripts/build.sh pond.ll $NISH/runtime/runtime-wasm.c -o pond.wasm \
    --profile wasm-host --link-file pond.link
```

Load it as any other module:

```js main.mjs
import { readFileSync } from "node:fs";
import { load } from "./pond.mjs";

const pond = await load(readFileSync("pond.wasm"));
const heights = new Float32Array([1, 2, 3]);
console.log(pond.landAt(1.5), pond.fadeAll(heights, 0.5), heights);
// 3 3 Float32Array(3) [ 0.5, 1, 1.5 ]
```

Pass `--emit-link` in every build: with nothing to link the file is empty, and
an empty file changes no byte of the page. A page that has C to link and no
`--emit-link` is refused:

```log
compile: this page links what `nish.link` names, and nothing would tell its build: pass `--emit-link <file>`, and `--link-file <file>` to scripts/build.sh
```

`--profile wasm` takes the same file, for a module compiled with
`--memories 1`.

## Lending memory to C

Arrays and structs reach C as pointers to the program's own memory, uncopied,
so what C writes is there when the call returns. This holds with one memory and
with two.

A top-level array is [module storage](../../reference/language/declarations.md#module-storage),
which cannot be lent to C:

<!-- nish:err NL2677 --target wasm32 -->
```ts
declare function fade(heights: CountedBy<Float32Array, "n">, n: u32, by: f32): f32;

const pond = new Float32Array(64);

export const settle = (by: f32): f32 => fade(pond, toU32(pond.length), by);
```

Copy its elements to an array made in the function, lend that one, and copy
back what C wrote:

<!-- nish:ok --target wasm32 -->
```ts
declare function fade(heights: CountedBy<Float32Array, "n">, n: u32, by: f32): f32;

const pond = new Float32Array(64);

export const settle = (by: f32): f32 => {
  const lent = new Float32Array(pond.length);
  for (let i = 0; i < pond.length && i < lent.length; i++) {
    lent[i] = pond[i];
  }
  const sum = fade(lent, toU32(lent.length), by);
  for (let i = 0; i < pond.length && i < lent.length; i++) {
    pond[i] = lent[i];
  }
  return sum;
};
```

C and Nish allocate apart. `malloc` has a heap of its own, 16 MiB unless
`build.sh` is given `--c-heap <MiB>`, up to 1024. A `malloc` past it returns
`NULL`. The page's stack is 1 MiB, and a call chain that overflows it traps.

<a id="what-nishlink-may-name" style="scroll-margin-top: 65px"></a>
## What `nish.link` may name

| Key | In a page |
| --- | --- |
| `sources`, `includeDirs`, `defines` | as natively |
| `objects`, `staticLibraries` | as natively, built for wasm32 |
| `libraries` | `m`, `c` and `pthread` only, which the page's C library already has |
| `libraryDirs`, `pkgConfig`, `frameworks`, `rpath` | refused |

What the table refuses names native code, which a page cannot load. The fix is
to list the library's own C files in `sources`:

```log
`z` in `libraries` is native code's, and a page is a wasm module: name the library's C files in `sources`
```

A dependency's C is linked only when your own `package.json` grants it, as in a
native build: see
[Linking a C library](interop.md#calling-c-from-nish-declare-function).

## What C can do there

There is no operating system under a page, so the C library has less to offer:

- `printf` and other writes to standard output or error are counted and
  dropped. Return a value and log it from the page.
- The clock and the random source answer an error.
- `exit` and `abort` trap, which ends the call with an error.
- C that opens a file or a socket is refused when the page is linked, by name.
- C constructors run once, before the first call into the module.

A C variable and [`cErrno`](interop.md#calling-c-from-nish-declare-function)
are refused in a page. Write a C function that returns the value. A
`--threads` page cannot link C.

A [host module](interop.md#functions-the-page-supplies-host-modules)'s function and a C function cannot share a name,
in one file or in two (NL3074). Rename the host module's.

The link stops, naming the function, when a declaration and its C function
differ in wasm's types: a `size_t` declared `u64`, say, or a missing parameter.
A pointer and a 32-bit integer are one type there, so that mistake links, and
`--opt speed` checks nothing.

## Binding a library

[`nish c-import`](c-import.md) writes the declarations from a header. Name the
page's target and the sysroot's headers:

```console
$ nish c-import ripple.h --target wasm32-wasi -I /usr/include/wasm32-wasi -o ripple.wasm32.ts
```

A type's size differs between a page and a 64-bit host, so a module written for
one is refused in the other (NL3062). A program built for both keeps one file
per target, such as `ripple.wasm32.ts` and `ripple.lp64.ts`.

## Calling the page from a C header

A C header can declare a function that the page supplies, with clang's
`import_module` and `import_name`. Name the header in
[`nish.cImports`](c-build-imports.md), in your `package.json`:

```c page.h
#define FROM_PAGE(name) __attribute__((import_module("page"), import_name(name)))
FROM_PAGE("log-it") int host_log(int value);
```

```json
{
  "name": "pond",
  "private": true,
  "nish": { "cImports": { "page": { "header": "page.h" } } }
}
```

The function's name in Nish ends in `_import`:

```ts logged.ts
import { host_log_import } from "c:page"

export const logged = (value: i32): i32 => host_log_import(value)
```

Build it as [above](#build-one), and pass the functions to `load` under the
header's names:

```js
const page = await load(readFileSync("logged.wasm"), {
  page: { "log-it": (value) => value * 2 },
});
console.log(page.logged(21));
// 42
```

- Give both attributes. A function with one of them is not bound, and neither
  is one that takes a `...`.
- Your page gets what C passed: a pointer arrives as an address in the
  module's memory, and an `unsigned` one above 2147483647 arrives negative.
- The `.d.ts` does not describe these functions. It types `load` as taking the
  bytes alone, so a TypeScript page has to cast `load` to pass them.
- Name the header in `nish.cImports`. The page build refuses the same header
  turned into a module by hand with `nish c-import`.
- A [memory annotation](c-import.md#annotations-what-a-type-does-not-say) on
  one is refused, since no C file of yours defines the function (NL3079).
- C in `nish.link.sources` still cannot ask the page for anything.

When the page's functions are TypeScript of your own, a
[host module](interop.md#functions-the-page-supplies-host-modules) is simpler
and is type-checked.

## Speed

A page's C is compiled for size. `--opt speed` on `build.sh` compiles it with
`-O2` and lets a small C function be inlined into the Nish that calls it.

C built for SIMD is inlined only into Nish built for SIMD, so give `--cpu simd128`
to both commands:

```console
$ nish pond.ts --target wasm32 --cpu simd128 --emit-dts pond.d.ts --emit-link pond.link -o pond.ll
$ $NISH/scripts/build.sh pond.ll $NISH/runtime/runtime-wasm.c -o pond.wasm \
    --profile wasm-host --link-file pond.link --opt speed --cpu simd128
```

A browser without wasm SIMD refuses to compile that module.

## With Vite

[`nish/vite`](interop.md#building-with-vite) does both steps in `vite build`,
and `vite build --watch` rebuilds when a C source that `nish.link` names
changes. A change to a header alone does not rebuild. The plugin's `cHeap` option is `--c-heap`:

```js
// vite.config.js
import nish from "nish/vite";

export default { plugins: [nish({ entries: ["src/pond.ts"], cHeap: 64 })] };
```

`vite serve` runs the entry as TypeScript, where there is no C to call: a call
to a declared function throws. Use `vite build` for a page that calls C.
