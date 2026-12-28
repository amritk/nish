// The module of tests/page-c/calls/main.ts started by runtime/page-gfx.mjs, with
// the module's own generated loader. Run by tests/page-c/calls.js in a process
// of its own, as startGfx is async and the checks are not. It is given the
// loader and the .wasm, and prints what the C constructor counted.
import { readFileSync } from "node:fs"
import { startGfx } from "../../runtime/page-gfx.mjs"

const [loaderFile, wasmFile] = process.argv.slice(2)
const wasm = readFileSync(wasmFile)
globalThis.fetch = async () => new Response(wasm, { headers: { "content-type": "application/wasm" } })
const loader = await import(loaderFile)
const names = ["GFX_APP", "GFX_INSTANCES", "GFX_RUNS", "GFX_FRAME"]
let counted = "the page never started"
// The storage and the exports nish/gfx would give; `start` is the first call
// the page makes, so what it reads is what the module had by then.
const load = async (bytes, imports) => {
  const module = await loader.load(bytes, imports)
  return {
    start: () => {
      counted = module.constructed()
    },
    draw: () => {},
    layout: Object.fromEntries(names.map((name, i) => [name, i * 64])),
    views: () => ({ storage: { GFX_APP: [60, 8, 2, 0, 0, 1, 0, 64, 64] } }),
  }
}
// It stops at the canvas, which Node has none of, after `start`.
await startGfx({}, "http://page.test/main.wasm", { loader: { load }, gpu: null }).catch(() => {})
console.log(counted)
