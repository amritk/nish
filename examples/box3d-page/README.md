# A page that runs Box3D

[Box3D](https://github.com/erincatto/box3d) is a physics engine written in C.
This page drops a stack of sixteen boxes on a floor and lets Box3D move them.
Nobody wrote any C for it: `nish c-import` writes the bindings from Box3D's own
header each time the page is built, all but [three functions](#how-it-is-bound).

The same scene is also built as a native program. Both print where every box
ended, and the two agree to the last bit.

This is an example and a test of what `nish c-import` can bind. It is not a
Box3D library for Nish.

## Build and run it

```bash
npm run build                                  # the compiler, once
node examples/box3d-page/build.mjs             # the page and the program, into build/ here
node examples/box3d-page/run.mjs               # ten seconds of the scene, in Node
examples/box3d-page/build/native/scene         # the same, natively
```

The build needs clang 18 with its wasm linker, `curl`, `tar`, and a WASI
sysroot. On Debian and Ubuntu:

```bash
apt install clang-18 lld-18 llvm-18 wasi-libc libclang-rt-18-dev-wasm32
export WASI_SYSROOT=/usr
```

[Installing Nish](../../docs/INSTALL.md#ubuntu--debian) has the few lines that
add these to your `PATH`, and the commands for other systems.

To see the boxes fall, build with `--page` and serve the directory it makes to a
browser that has WebGPU:

```bash
node examples/box3d-page/build.mjs --page
python3 -m http.server --directory examples/box3d-page/build/site
```

It is drawn flat, from the side, and a box is always drawn upright.

## Files

| File | What it is |
| --- | --- |
| [`scene.ts`](scene.ts) | the scene: it drops the boxes, moves them on, and reads the first contact |
| [`native.ts`](native.ts), [`run.mjs`](run.mjs) | ten seconds of it, as a program and in Node |
| [`draw.ts`](draw.ts), [`index.html`](index.html) | the page that draws it |
| [`box3d.overrides.json`](box3d.overrides.json) | the Box3D functions to bind |
| [`package.json`](package.json) | `nish.link`, which names Box3D's sources |
| [`fetch.sh`](fetch.sh) | the pinned version of Box3D, and the download |
| [`build.mjs`](build.mjs) | the build |

## How it is bound

`build.mjs` runs `nish c-import` on `box3d.h` once for the page and once for the
native program, because a struct can have another size in each. Then it puts
`scene.ts` below the bindings, in one module: only the module that declares a C
struct can name it.

- **A C `bool` is bound as a byte.** `-D '_Bool=unsigned char'` does that.
  Without it, every struct with a `bool` in it is left out, and so is every
  function that takes one.
- **Three functions are declared by hand**, at the top of `scene.ts`. One
  reads eight corners in a row where the header says one point, and the other two
  take the hull it made, which the written bindings cannot hand on.
  [#4464](https://github.com/amritk/nish/issues/4464) tracks the gap in
  `nish c-import`.
- **Box3D runs without SIMD.** `BOX3D_DISABLE_SIMD` in `package.json` picks its
  plain code, so the page and the native program do the same arithmetic.

[Binding a C library](../../docs/guide/using-nish/c-import.md) has the rest.

## What it costs

| | |
| --- | --- |
| `page.wasm` | 541,227 bytes, 230,620 gzipped |
| one step, averaged over the first 100 | 45 to 60 us |

Measured on 2026-12-29 with Node 22.24.0 on one `Intel(R) Xeon(R) Processor @
2.10GHz`, clang 18.1.3 and wasi-libc 0.0~git20230113.4362b18, when
[#4462](https://github.com/amritk/nish/pull/4462) added this page. The size
depends on the wasi-libc. There was no `wasm-opt` to shrink the module further. The boxes stop moving at step 106, so
the timed steps are the ones with work in them. A step with everything at rest
costs far less.

Each run below is 9 rounds, and a round plays the 100 steps 100 times. The two
sides that take turns in a round are the same page, so the gap between their
medians is what the machine cannot tell apart. The machine was shared and noisy,
and moved by a fifth from one run to the next, which is why the figure above is a
range:

| Run | A | Spread | B | Spread | A against B |
| --- | --- | --- | --- | --- | --- |
| 1 | 52.56 us | 24.9% | 53.15 us | 26.8% | 1.1% |
| 2 | 57.36 us | 17.9% | 58.05 us | 14.1% | 1.2% |
| 3 | 53.35 us | 25.2% | 55.79 us | 20.7% | 4.6% |
| 4 | 47.62 us | 32.7% | 48.77 us | 30.3% | 2.4% |
| 5 | 56.52 us | 3.8% | 56.72 us | 9.5% | 0.4% |

`node examples/box3d-page/run.mjs --time` measures it on yours.

## The version

[`fetch.sh`](fetch.sh) pins Box3D to a commit and to the sha256 of its archive.
To move it, change both together, then build. It is not copied into this
repository. Box3D is under the MIT licence, so a page you publish with it has to
carry its notice, as `build/site/` does.
