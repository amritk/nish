// Two instances of threaded.ts on one shared memory, the page's through its
// loader and a worker's that is given no entropy, as `runtime/page-gfx.mjs`
// gives its workers none:
//
//   node shared.mjs <loader.mjs> <module.wasm>
import { readFileSync } from "node:fs"
import { pathToFileURL } from "node:url"

const [loader, wasm] = process.argv.slice(2)
const { loadSync } = await import(pathToFileURL(loader).href)
const module = new WebAssembly.Module(readFileSync(wasm))
const memory = new WebAssembly.Memory({ initial: 64, maximum: 16384, shared: true })
const page = loadSync(module, { env: { memory } })
const refuse = () => {
  throw new Error("a worker reached a page import")
}
const worker = new WebAssembly.Instance(module, {
  env: { memory },
  nish: { panic: refuse, entropy: refuse },
}).exports
const keysOf = (side) =>
  [0, 1].flatMap((integer) => [0, 1, 2, 3].map((half) => side.keyHalf(integer, half) >>> 0))

let early = "ran"
try {
  worker.keyHalf(0, 0)
} catch (e) {
  early = e.message
}
// What the page calls for a worker's stack, before it starts one.
page.threads.block(1024)
console.log(JSON.stringify({ early, worker: keysOf(worker), page: keysOf(page) }))
