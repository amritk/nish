// One timing of bench/wasm-memories/run.mjs: loads a sweep module through its
// loader, warms both exports up, then times each for at least `ms`
// milliseconds and prints `touch <us> chatter <us>` (µs per call).
//
//   node bench/wasm-memories/call.mjs <loader.mjs> <module.wasm> <host.ts> <ms>
import { readFileSync } from "node:fs"
import { pathToFileURL } from "node:url"

const [loaderPath, wasmPath, hostPath, msArg] = process.argv.slice(2)
const ms = Number(msArg)
const { loadSync } = await import(pathToFileURL(loaderPath).href)
const host = await import(pathToFileURL(hostPath).href)
const m = loadSync(readFileSync(wasmPath), { host })

/** µs per call of `f`, over batches that double until `ms` has passed; checks each answer. */
const time = (f, ok) => {
  for (let i = 0; i < 20; i++) {
    ok(f())
  }
  let n = 1
  for (;;) {
    const start = process.hrtime.bigint()
    for (let i = 0; i < n; i++) {
      ok(f())
    }
    const took = Number(process.hrtime.bigint() - start) / 1e3
    if (took >= ms * 1000) {
      return took / n
    }
    n *= 2
  }
}

let last = 0
const touch = time(
  () => m.touch(),
  (got) => {
    if (got !== last + 1) {
      throw new Error(`touch answered ${got} after ${last}`)
    }
    last = got
  }
)
const chatter = time(
  () => m.chatter(),
  (got) => {
    if (got !== 499500) {
      throw new Error(`chatter answered ${got}`)
    }
  }
)
console.log(`touch ${touch} chatter ${chatter}`)
