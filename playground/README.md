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
| `index.html`, `*.css` | the page, with xterm.js's stylesheet as `xterm.css` |
| `page.js` | `page/main.mjs` bundled with CodeMirror and xterm.js |
| `build-worker.js` | `worker/build.mjs` bundled: builds the editor's program on Run |
| `run-worker.js` | `worker/run.mjs` bundled: runs one linked program |
| `yowasp/*` | `@yowasp/clang`'s files, which `build-worker.js` loads on the first Run; the two large ones are gzipped (`*.gz`) and the worker inflates them |
| `phone-test/**` | a page nothing links to, for trying text we draw ourselves on a phone ([its README](phone-test/README.md)) |
| `licenses/**` | the licence text of everything the site ships, listed in its `index.html`; a package with no text fails the build |
| `cloudflare.sh`, `wrangler.jsonc` | the command Cloudflare builds the site with, and the Worker it deploys `dist/` to |
| `_headers`, `404.html` | what Cloudflare reads: every path's headers, and the answer to a path with no file |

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

## The page

```bash
node playground/build.mjs --serve     # http://127.0.0.1:8098/, --port 0 for any
```

`index.html` is an editor (`main.ts`), a terminal and a toolbar: the examples
menu (`playground/examples/*.ts`), Run (Ctrl- or Cmd-Enter), Stop and Share.
Run sends the source to the build worker, which runs `createPipeline` up to
the link, fetching the compiler and YoWASP with a progress bar on the first
Run; the linked module then runs in a run worker of its own, so Stop is that
worker's `terminate()`. A refused program's diagnostics mark the editor and
print as `main.ts:L:C` lines a click moves the cursor to; the note under Run
lists what the playground refuses and shows the compiler's own message for
the item a program hits. `--allow-panics` is the default, and the strict
toggle drops it.

A program reads stdin from the terminal: the run worker sleeps in
`Atomics.wait` on a `SharedArrayBuffer` until the page hands it a typed line,
and Ctrl-D ends the input. A `SharedArrayBuffer` needs the page to be
cross-origin isolated, which the COOP and COEP headers in `_headers` do, on the
deployed site and under `--serve` alike.

A program that prints faster than the terminal reads waits for it: past 256 Ki
of output not yet shown, the run worker sleeps in `Atomics.wait` until the page
says the terminal has taken some. An endless loop that prints therefore leaves
the page answering and Stop working, with bounded memory.

Share puts the source in the address's hash, deflate-raw and base64url, and
opening such a link fills the editor and runs nothing. The page's security
record is [`docs/security/playground.md`](../docs/security/playground.md).

YoWASP's LLVM (`llvm.core.wasm`) is about 74 MB. It ships gzipped, 22.6 MB,
which the first Run downloads: Cloudflare serves no file over 25 MiB.

## Deploying

Cloudflare deploys the site from `main`, and this repository holds no token for
it. Workers Builds is connected to the repository, as it is for
[`demos/`](../wrangler.jsonc): on a push to `main` that touches a watched path
it runs `cloudflare.sh`, which writes `dist/`, and then deploys that as the
Worker `nish-playground` (`wrangler.jsonc`). A build that fails leaves the last
site up.

`cloudflare.sh` needs Ubuntu 24.04, `gcc`, `curl` and Node, and no root: it
unpacks LLVM 18 and wasi-libc from Ubuntu's packages into `build/`. A pull
request that touches a file the build reads runs the same script
(`.github/workflows/playground.yml`) and deploys nothing.

The owner sets this up once, in Cloudflare:

1. Create a Worker from the `amritk/nish` repository, named `nish-playground`,
   with these build settings:

   | Setting | Value |
   | --- | --- |
   | Production branch | `main` |
   | Enable Preview Builds | off |
   | Root directory | `/` |
   | Build command | `bash playground/cloudflare.sh` |
   | Deploy command | `npx wrangler deploy --config playground/wrangler.jsonc` |
   | Build watch paths | `playground/*`, `package.json` |
   | Build variables | `SKIP_DEPENDENCY_INSTALL` = `1` |

2. Add `playground.nishlang.com` as the Worker's custom domain.

Merging the Release PR changes the version in `package.json`, so those watch
paths deploy the site then and whenever the page itself changes. Each deploy
ships the compiler as `main` has it, which can be ahead of the last release. A
change to `src/`, `std/`, `runtime/` or `web/` alone waits for the next deploy;
a deploy hook for `main` (Settings > Builds > Deploy Hooks) starts one by hand.

What this trusts Cloudflare's build with is SC-36 in
[`docs/security/supply-chain.md`](../docs/security/supply-chain.md).
