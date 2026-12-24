// Drives examples/arrays.ts through the loader --emit-dts wrote and prints one
// JSON line of its answers: every array kind the loader moves in, out and back.
//
//   node arrays.mjs <arrays.mjs> <arrays.wasm>
import { readFileSync } from "node:fs"
import { pathToFileURL } from "node:url"

const [loaderPath, wasmPath] = process.argv.slice(2)
const { loadSync } = await import(pathToFileURL(loaderPath).href)
const page = loadSync(readFileSync(wasmPath))

const filled = new Int32Array(4)
page.fill(filled, 7)
let trap = null
try {
  page.squares(-1)
} catch (e) {
  trap = e instanceof WebAssembly.RuntimeError
}
for (let i = 0; i < 1000; i++) {
  page.scale(new Float64Array(1000), 2)
}
console.log(
  JSON.stringify({
    sumF64: page.sumF64(new Float64Array([1, 2, 3.5])),
    sumI32: page.sumI32(new Int32Array([1, 2, 3])),
    scale: [...page.scale(new Float64Array([1, 2, 3]), 2)],
    squares: [...page.squares(5)],
    filled: [...filled],
    widen: [...page.widen(new Int32Array([1, -2]))].map(String),
    sumI64: String(page.sumI64(new BigInt64Array([5n, 6n]))),
    trap,
    after: page.sumF64(new Float64Array([1])),
  })
)
