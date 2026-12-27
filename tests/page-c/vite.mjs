// tests/page-c/calls/main.ts built by nish/vite, whose hooks are driven as Vite
// would. Run by tests/page-c/calls.js in a process of its own, given the
// compiler and a directory to build in. It prints what the C constructor
// counted, what C answered, whether C's malloc has 8 MiB, and the C files the
// plugin asked to be watched: once with the plugin's own C heap, and once with
// `cHeap: 1`.
import { writeFileSync } from "node:fs"
import path from "node:path"
import { pathToFileURL } from "node:url"
import nish from "nish/vite"

const [compiler, out] = process.argv.slice(2)
const root = path.join(import.meta.dirname, "calls")
for (const cHeap of [undefined, 1]) {
  const plugin = nish({ compiler, entries: ["main.ts"], cHeap })
  const cacheDir = path.join(out, `cache-${cHeap}`)
  plugin.configResolved({ root, command: "build", cacheDir })
  const watched = []
  const hooks = { addWatchFile: (file) => watched.push(path.relative(root, file)) }
  const id = await plugin.resolveId("./main.ts", path.join(root, "index.ts"))
  const generated = path.join(cacheDir, "generated.mjs")
  writeFileSync(generated, await plugin.load.call({ ...plugin, ...hooks }, id))
  const page = await import(pathToFileURL(generated).href)
  console.log(page.constructed(), page.addGain(4), page.heapFits(8), watched.join(","))
}
