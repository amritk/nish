# nish in a browser worker

The compiler compiled to WebAssembly, driven from a Web Worker. `src/` is an
Nish program, so the compiler compiles it and the `wasi` profile links it
against wasi-libc; the result is a 2.9 MB module (about 870 KB gzipped) that
lexes, checks and emits LLVM IR with no server involved.

```bash
npm run build
build/nish src/compile.ts --link web/nish.wasm --profile wasi --allow-panics
```

`--allow-panics` because the compiler is not yet held to no panic sites
(`src/` is compiled that way everywhere, `tests/run.js`'s `spawnNish`
included).

That needs a WASI sysroot and `wasm-ld` ([../docs/INSTALL.md](../docs/INSTALL.md), the WASI section). The module
is ignored by git: it is a build artefact like `build/`.

## Running it

Without a browser, through `node:worker_threads`:

```bash
node web/compile.mjs web/nish.wasm examples/add.ts
node web/compile.mjs web/nish.wasm examples/nbody.ts --number-mode f64
node web/compile.mjs web/nish.wasm src/compile.ts --allow-panics | head   # the compiler, compiled by itself, in wasm
```

`compile.mjs` reads the entry and every module it imports, the library's
included, hands them over as text, and prints the IR on stdout and the diagnostics on stderr — the same
streams and the same exit code `nish` itself would produce. The IR it writes
is byte-identical to what the native compiler writes for the same input; `tests/run.js`
checks that on every run where the toolchain is present.

In a browser, serve the repository's root with any static server that sends
`application/wasm` for `.wasm` and open `/web/`. The page fetches the library
modules a program imports from `../std/`, so `std/` has to be served beside
`web/`:

```bash
python3 -m http.server 8000     # then open http://localhost:8000/web/
```

## The library

The compiler reads its sources through WASI, whose calls are synchronous, so a
page cannot fetch a module at the moment the compiler asks for it.
`modules.mjs` walks the imports first, with a `read` that may be a `fetch`,
and the worker gets a filesystem that already holds everything:

- `./x` and `./x.js` are a module beside the importer, as in `src/support/paths.ts`.
- `nish/x` is `std/x.ts` at the filesystem's root, plus its wasm twin
  `std/x.wasm32.ts`. Most modules have no twin, so a page sees a 404 for each
  one it asks about; that is the answer "no such file", not a failure.
- `nish:secret` and `nish:region` are `std/secret.ts` and `std/region.ts`.
  `nish:string` needs no file: its source is in the compiler.
- `nish/array`, `nish/collections`, `nish/failure`, `nish/math` and
  `nish/sort` are read for every program, because the checker binds a program
  to them with no import: naming `Map` is enough (`IMPLICIT`; `tests/run.js`
  fails when the checker gains one the list lacks). `nish/temporal` is read for
  a file that names `Temporal`.

The compiler runs as plain `nish`, with no path to find a package by, so it
reads `nish/x` from `/std/x.ts` (`findPackage` in `src/compile.ts`).
`wasi.mjs` preopens both `.` and `/` onto the same in-memory root, so the key
`std/json.ts` answers both spellings.

## The pieces

| File | What it is |
| --- | --- |
| `wasi.mjs` | A WASI preview1 host over an in-memory filesystem. No imports at all, so the same file runs in a page, in a Node worker, and under `node --eval`. |
| `worker.mjs` | The compile worker: one request, one fresh instance, one reply. Bound to `self.onmessage` in a browser and to `parentPort` under Node. |
| `modules.mjs` | The import walk that gathers a compile's sources, the library's included, before it starts. |
| `compile.mjs` | A Node driver for the worker — the CLI above. |
| `index.html` | A playground: source on the left, IR or diagnostics on the right. |

The worker protocol is one message in, one message out, matched by `id`:

```js
{ id, files: { "main.ts": "export const main = (): number => 0;" },
  args: ["--number-mode", "f64"], entry: "main.ts", output: "main.ll" }

{ id, status: 0, stdout: "", stderr: "wrote main.ll\n", files: { "main.ll": "; ModuleID = …" } }
```

`status` is the compiler's exit code, and `--json` in `args` turns every
diagnostic into one flat object per line, which is the surface a real editor
integration would read ([../AGENTS.md](../AGENTS.md)).

## What it cannot do

- **It stops at the IR.** `nish` emits textual LLVM IR and hands the rest to
  `clang` and `wasm-ld`, and neither exists in a page. So a playground shows
  the IR; running the compiled program in the browser needs the link step done
  somewhere else.
- **No `--link`, and no `--profile`.** They shell out through `spawnSync`,
  which WASI answers with `-1`; the compiler reports that as a toolchain
  failure and exits 3, the same as a machine with no `bash`.
- **No `--target host`.** `process.platform` and `process.arch` are `unknown`
  under WASI, so the compiler refuses to guess a triple (`src/codegen/target.ts`).
  Name a triple instead: `--target wasm32-wasi`. With no `--target` at all
  the IR is the same as the native compiler's except where it depends on the
  machine the compiler runs on: on an x86-64 host `Math.floor` and kin call
  the runtime's SSE4.1 dispatch (`dispatchesRounding` in
  `src/codegen/builtins.ts`), and under WASI they keep the LLVM intrinsic. Name
  the target and the two agree byte for byte.
- **One instance per compile.** The arena only grows and `proc_exit` ends the
  instance that ran it, so each request is instantiated fresh. The module is
  compiled once, so this costs about a millisecond; compiling all 54 modules
  of `src/` peaks around 140 MiB of linear memory, and a single-file program
  is far below that.
