// The module of tests/page-c/calls/main.ts through its own generated loader,
// `load` and `loadSync` both. Run by tests/page-c/calls.js in a process of its
// own, given the loader and the .wasm. It prints one line a loader: what C
// answered, and what C wrote in the arrays it was lent.
import { readFileSync } from "node:fs"

const [loaderFile, wasmFile] = process.argv.slice(2)
const { load, loadSync } = await import(loaderFile)
const wasm = readFileSync(wasmFile)
for (const page of [await load(wasm), loadSync(wasm)]) {
  const mine = new Float32Array([1, 1.5])
  const answers = [page.constructed(), page.addGain(4), page.hitPoint(1.5), page.amplifyLent(mine, 4)]
  console.log([...answers, `[${mine}]`, `[${page.views().storage.totals}]`, page.amplifyOwn(2)].join(" "))
}
