# The playground's build

A program's source in, what it printed out, with every step in WebAssembly:
the compiler (`nish.wasm`, the same module [`web/`](../web/README.md) runs in
a worker), clang and wasm-ld compiled to WebAssembly by
[YoWASP](https://yowasp.org/) (`@yowasp/clang` 22.0.0-git20695-13, pinned by
`package-lock.json`), and the WASI host in `web/wasi.mjs`. A page and Node
call the same function, `createPipeline` in `pipeline.mjs`.

```bash
npm run build                         # build/nish, which builds nish.wasm
npm ci --prefix playground            # YoWASP
WASI_SYSROOT=/usr node playground/build.mjs
```

`build.mjs` writes `playground/dist/`, which git ignores:

| Path | What it is |
| --- | --- |
| `nish.wasm` | `src/compile.ts`, built with `--profile wasi --allow-panics` |
| `std/**` | the library, every module `web/modules.mjs` may fetch |
| `runtime/*.o` | the runtime's C, compiled by the host's clang for wasm32-wasi |
| `lib/*` | wasi-libc's `crt1-command.o` and `libc.a`, and compiler-rt's builtins |
| `manifest.json` | the runtime objects and libraries, in link order |

The runtime is compiled ahead of time because YoWASP ships no wasi-libc
headers, and the objects are the same for every program. That build needs
clang and a WASI sysroot (`WASI_SYSROOT`, or one of the places
`scripts/build.sh` looks). `--check` rebuilds into a temporary directory and
fails on any file that differs; `--out <dir>` builds somewhere else, and
`--nish <path>` names the compiler that builds `nish.wasm`.

## Running a program

```js
import { readFile } from "node:fs/promises"
import * as toolchain from "@yowasp/clang"
import { createPipeline } from "./pipeline.mjs"

const asset = (file) =>
  readFile(`playground/dist/${file}`).then((bytes) => new Uint8Array(bytes), () => null)
const run = await createPipeline({ compiler: await asset("nish.wasm"), toolchain, asset })
const result = await run({ files: { "main.ts": 'console.log("hi")' } })
// { stage: "run", status: 0, stdout: "hi\n", stderr: "", diagnostics: [] }
```

`stage` is the last step reached: `check` for a refused program (its
diagnostics are in `diagnostics`), `compile` or `link` for a toolchain
failure, `run` once it ran. A trap exits 134. The flags default to
`PAGE_FLAGS` (`--allow-panics`); the clang and wasm-ld flags are
`nish --profile wasi`'s.

## What holds it to `nish`

`node tests/run.js playground` reads `scripts/build.sh`'s wasi link line and
fails when its flags and `pipeline.mjs`'s differ, runs `build.mjs` and its
`--check`, and runs a sample of the differential corpus and every program in
`examples/` through the pipeline, comparing stdout and exit status with what
`nish --profile wasi` builds print under Node's WASI. Without YoWASP, clang or
a sysroot the pipeline half is a counted skip; CI's shard 1 installs all three.

`examples/` holds short programs a page can offer, written under the page's
flags. A new one is run by that section as soon as it is added.
