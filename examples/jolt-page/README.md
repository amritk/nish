# A page that runs Jolt

[Jolt](https://github.com/jrouwe/JoltPhysics) is a physics engine written in
C++. This page drops a ball and sixteen boxes on a floor and lets Jolt move
them. The whole engine is inside the page's own `.wasm`, and the page asks its
host for nothing beyond what any Nish page asks for.

It is also the example to copy when you want
[another C++ library in a page](#add-a-c-library-to-a-page).

## Build and run it

```bash
npm run build                          # the compiler, once
node examples/jolt-page/build.mjs      # the page, into examples/jolt-page/build/
node examples/jolt-page/run.mjs        # ten seconds of the scene, in Node
```

The build needs clang 18 with its wasm linker, `curl`, `tar`, and a WASI sysroot
with a C++ library in it. On Debian and Ubuntu:

```bash
apt install clang-18 lld-18 llvm-18 wasi-libc libclang-rt-18-dev-wasm32 \
  libc++-18-dev-wasm32 libc++abi-18-dev-wasm32
export WASI_SYSROOT=/usr
```

These install `clang-18`, `clang++-18` and `wasm-ld-18`, and the build runs them
by their plain names. [Installing Nish](../../docs/INSTALL.md#ubuntu--debian) has
the few lines that add those to your `PATH`.

Elsewhere, use the sysroot and the builtins of
[wasi-sdk](https://github.com/WebAssembly/wasi-sdk) 24.
[Installing Nish](../../docs/INSTALL.md#wasi-optional-for---profile-wasi) has the
commands for both. It has to be 24: clang 18 cannot compile the C++ library of a
later release.

The first build compiles all of Jolt, which takes a minute or so on every core.
Later builds reuse it.

`run.mjs` prints where every body ended, to the last digit. Two runs print the
same.

## Files

| File | What it is |
| --- | --- |
| [`page.ts`](page.ts) | the page: it sets the scene, moves it on, and shows the host where everything is |
| [`jolt.h`](jolt.h), [`jolt.c`](jolt.c) | the few calls the page needs, written over joltc |
| [`jolt.ts`](jolt.ts), [`jolt.overrides.json`](jolt.overrides.json) | the bindings `nish c-import` writes from `jolt.h`, and what the header cannot tell it |
| [`package.json`](package.json) | `nish.link`, which names the C file and the libraries |
| [`fetch.mjs`](fetch.mjs) | the pinned versions of Jolt and joltc, and the download |
| [`build.mjs`](build.mjs), [`run.mjs`](run.mjs) | the build, and the scene in Node |
| [`one-thread/`](one-thread) | the C++ headers a build without threads leaves out |

## Add a C++ library to a page

[C in a page](../../docs/guide/using-nish/c-in-a-page.md) covers C. A C++ library
takes four more steps, and each has its file here.

### 1. Find or write a C interface

Nish calls C, so the library needs functions that are `extern "C"`. Many
libraries have such an interface already: Jolt's is
[joltc](https://github.com/amerkoleci/joltc).

Then write a small header of your own over it, with only what your page does.
[`jolt.h`](jolt.h) has eight functions where joltc has over a thousand. Keep to what a
Nish program can hold:

- **Pass numbers.** A Nish program keeps a C pointer in a local and nowhere
  else, so whatever must last from one frame to the next stays in the C file, as
  the world does in [`jolt.c`](jolt.c). Give Nish an id for it.
- **Let the caller lend the memory for an answer of several numbers.**
  `joltCentre` writes into an array the page lends it, and takes the array's
  length.
- **Answer failure with a value.** Printing is dropped in a page, and `abort`
  ends the call. Refuse what the library would abort on: `joltWorld` answers
  `false` for a world larger than the memory it has for one.

### 2. Build the library for wasm

`buildLibrary` in [`build.mjs`](build.mjs) compiles every source with clang and
puts the objects in one archive. These flags are the ones to keep:

| Flag | Why |
| --- | --- |
| `--target=wasm32-wasi` and `--sysroot` | what a page's C is built for |
| `-fno-exceptions` | a page has nowhere to unwind to |
| `-isystem runtime/page-libc` | Nish's own headers for a page's C, ahead of the sysroot's |
| `-ffp-contract=off` | no multiply and add is fused, so every engine computes the same numbers |

A page has one thread, and a C++ library built for one leaves out `std::mutex`,
`std::shared_mutex` and `std::thread`. A library that names them does not
compile, even when it can run without them. The headers in
[`one-thread/`](one-thread) fill that in: a lock is a flag, and code that starts
a thread does not compile. Copy them, with `shared-mutex` renamed to the
`shared_mutex` that C++ calls it, as `writeOneThread` does. Then look for your
library's own way to use no threads. Jolt starts none when it is built for wasm:
it runs each job where it would have waited for it.

Copy `libc++.a` and `libc++abi.a` from the sysroot beside your archive.
`nish.link` names files inside the package, and the sysroot is outside it.

### 3. Write the bindings

```bash
cd examples/jolt-page
../../build/nish c-import jolt.h --overrides jolt.overrides.json --target wasm32-wasi -o jolt.ts
```

Run it again when the header changes.
[`nish c-import`](../../docs/guide/using-nish/c-import.md) has the rest, the
overrides included.

### 4. Name it all in `package.json`

```json
{
  "nish": {
    "link": {
      "sources": ["jolt.c"],
      "includeDirs": ["build/joltc/include"],
      "staticLibraries": ["build/lib/libjolt.a", "build/lib/libc++.a", "build/lib/libc++abi.a"]
    }
  }
}
```

Your library comes before `libc++.a`, and that before `libc++abi.a`. From here
the page builds like any page with C in it.

If the link stops on a function that opens a file or a socket, the library
reaches for something a page does not have. Look for its own switch to leave that
part out.

## What it costs

| | |
| --- | --- |
| `page.wasm` | 1,109,084 bytes, 397,195 gzipped |
| one step, averaged over the first 300 | about 11 us |

Measured on 2026-12-28 with Node 22.24.0 on one `Intel(R) Xeon(R) Processor @
2.10GHz`, clang 18.1.3, at the commit that added this page. There was no
`wasm-opt` to shrink the module further. The boxes are at rest after about 40
steps, and the ball rolls until step 320, so most of the 300 are a ball rolling
over boxes that stand still. A step with everything at rest costs far less.

Each run below is 11 rounds, and a round plays the 300 steps 20 times. The two
sides that take turns in a round are the same page, so the gap between their
medians is what the machine cannot tell apart. The machine was shared and noisy,
which is why the figure above is a round one:

| Run | A | Spread | B | Spread | A against B |
| --- | --- | --- | --- | --- | --- |
| 1 | 11.11 us | 22.3% | 11.00 us | 26.1% | 1.0% |
| 2 | 11.17 us | 27.8% | 11.18 us | 25.2% | 0.1% |
| 3 | 11.32 us | 55.5% | 11.99 us | 45.0% | 5.9% |
| 4 | 11.20 us | 22.1% | 11.33 us | 26.8% | 1.2% |
| 5 | 10.67 us | 28.4% | 10.71 us | 25.8% | 0.4% |

`node examples/jolt-page/run.mjs --time 11` measures it on yours. This Jolt is
built without SIMD, for one thread.

## The versions

[`fetch.mjs`](fetch.mjs) pins both to a commit and to the sha256 of its archive:
Jolt 5.7.0, and the joltc commit that moved to it. To move one, change its commit
and its digest together, then build. Neither is copied into this repository. Both
are under the MIT licence, so a page you publish with them has to carry their
notices. The build does not add them for you.
