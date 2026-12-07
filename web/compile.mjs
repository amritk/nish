// Drive `web/worker.mjs` from Node: the same worker a page runs, in a
// `node:worker_threads` worker, so the browser path can be exercised (and
// tested) without a browser.
//
//   build/nish src/compile.ts --link build/nish.wasm --profile wasi --allow-panics
//   node web/compile.mjs build/nish.wasm examples/add.ts
//   node web/compile.mjs build/nish.wasm examples/nbody.ts --number-mode f64
//
// The IR goes to stdout and the compiler's diagnostics to stderr, so the exit
// code and the streams are the ones `nish` itself would have produced. Files
// are read here and handed over as text: the worker has no filesystem, which is
// the point — in a page the sources come from an editor buffer instead, and the
// library from a fetch (`web/modules.mjs` walks the imports either way).
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { Worker } from "node:worker_threads"

import { collectModules, STD_DIR } from "./modules.mjs"

const [wasmPath, entry, ...flags] = process.argv.slice(2)
if (!wasmPath || !entry) {
  console.error("usage: node web/compile.mjs <nish.wasm> <entry.ts> [flags...]")
  process.exit(2)
}

/** The library beside this script: `web/` sits next to `std/` in the repository and in the package. */
const LIBRARY = fileURLToPath(new URL(`../${STD_DIR}/`, import.meta.url))

/**
 * Keys stay relative to the working directory so that the IR carries the same
 * `source_filename` the native compiler would have written; an entry outside it
 * is rooted at its own directory instead, since the in-memory filesystem has no
 * way to spell a path above its preopen.
 */
const normalEntry = path.normalize(entry)
const fromCwd = path.relative(process.cwd(), normalEntry)
const root = fromCwd.startsWith("..") ? path.dirname(normalEntry) : process.cwd()
const entryKey = path.relative(root, normalEntry).split(path.sep).join("/")

/**
 * A key's text, or null. A `std/` key is the library's file, read from the
 * library beside this script, and anything else is the program's, read from
 * under `root`. A file that is not there is the compiler's diagnostic to give
 * (`readFileSync`'s `Err`, WP14 B3), not a Node stack trace: it is left out of
 * the filesystem and the message comes from the right place.
 */
const read = (key) => {
  const file = key.startsWith(`${STD_DIR}/`)
    ? path.join(LIBRARY, key.slice(STD_DIR.length + 1))
    : path.join(root, key)
  return fs.existsSync(file) ? fs.readFileSync(file, "utf8") : null
}

const files = await collectModules({ [entryKey]: fs.readFileSync(normalEntry, "utf8") }, read)
const worker = new Worker(new URL("./worker.mjs", import.meta.url))
const reply = (message) =>
  new Promise((resolve) => {
    worker.once("message", resolve)
    worker.postMessage(message)
  })

await reply({ id: "load", wasm: fs.readFileSync(wasmPath) })
const result = await reply({
  id: "compile",
  files,
  entry: entryKey,
  // A directory takes one module or many (`planOutputs` in src/compile.ts),
  // and how many a program writes is the compiler's to say: `nish/map` and
  // `nish/collections`, read for every program, write none of their own.
  output: "out/",
  args: flags,
})
await worker.terminate()

process.stderr.write(result.stderr)
const written = Object.entries(result.files)
for (const [name, text] of written) {
  if (written.length > 1) {
    process.stdout.write(`; ---- ${name} ----\n`)
  }
  process.stdout.write(text)
}
process.exitCode = result.status
