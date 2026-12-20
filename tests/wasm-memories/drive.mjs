// Drives tests/host-import/wasm-memories/crossings.ts through the loader --emit-dts wrote
// and prints one JSON line of what the page saw, so tests/run.js can hold a
// one-memory link and a two-memory link to the same answers.
//
//   node drive.mjs <crossings.mjs> <crossings.wasm>
//
// The loader keeps the raw exports to itself; the driver catches the instance
// it builds to read the exchange area's high-water mark and to hand the
// crossing helpers values that are not the program's.
import { readFileSync } from "node:fs"
import { pathToFileURL } from "node:url"

const [loaderPath, wasmPath] = process.argv.slice(2)
const Instance = WebAssembly.Instance
let raw = null
WebAssembly.Instance = function (module, imports) {
  const instance = new Instance(module, imports)
  raw = instance.exports
  return instance
}
const { loadSync } = await import(pathToFileURL(loaderPath).href)
const page = loadSync(readFileSync(wasmPath))
WebAssembly.Instance = Instance

/** The message of what `f` throws, or null when it returns. */
const thrown = (f) => {
  try {
    f()
    return null
  } catch (e) {
    return e instanceof WebAssembly.RuntimeError ? "trap" : String(e)
  }
}

const xs = new Int32Array([1, -2, 3, 2147483647])
page.bump(xs)
const answers = {
  greet: page.greet(42),
  motto: page.motto(),
  bumped: [...xs],
  repeat: [...page.repeat(3, 1.5)],
  empty: page.repeat(-1, 2).length,
}

// The exchange area is cut back after every call: a thousand calls that each
// copy a string and an array out leave its mark where one call left it.
const crossing = typeof raw.nish_exchange === "function"
let high = null
if (crossing) {
  page.greet(1)
  page.repeat(64, 2)
  const once = raw.nish_exchange_high()
  for (let i = 0; i < 1000; i++) {
    page.greet(i)
    page.repeat(64, 2)
  }
  high = { once: String(once), after: String(raw.nish_exchange_high()) }
}

// What the page hands the helpers is checked against what the program holds:
// a header the arena never gave, and a window past the exchange area, trap.
const forged = crossing
  ? {
      string: thrown(() => raw.nish_string_out(8)),
      array: thrown(() => raw.nish_export_out(8, 8n)),
      window: thrown(() => raw.nish_alloc_array_from(raw.memory.buffer.byteLength - 8, 8n, 2n)),
      // The page's own copies reach only memory 0's free space above the
      // arena: the static data at 16 is the program's, its last 8 bytes are not.
      copyIn: thrown(() => raw.nish_page_copy_in(16, 0, 8)),
      copyOut: thrown(() => raw.nish_page_copy_out(0, 16, 8)),
      free: thrown(() => raw.nish_page_copy_out(0, Number(raw.nish_memory_bytes()) - 8, 8)),
      after: page.greet(7),
    }
  : null

// Memory 0 is not the page's: `memory` is memory 1, smaller than the program's.
const memories = { exported: Object.keys(raw).filter((k) => raw[k] instanceof WebAssembly.Memory) }
if (crossing) {
  memories.apart = Number(raw.nish_memory_bytes()) !== raw.memory.buffer.byteLength
}

console.log(JSON.stringify({ answers, high, forged, memories }))
