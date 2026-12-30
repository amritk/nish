// Runs hash-seeded modules through their generated loaders, for the
// wasm-hash-seed checks:
//
//   node drive.mjs <loader.mjs>=<module.wasm> ...
//
// One JSON line per pair: what the module imports from `nish`, what `distinct`
// answered, how many random words the load and the calls drew, the keys where
// the module can read them back, and what a load with no source of its own
// did. The words come from `crypto.getRandomValues`, as in a page.
import { readFileSync } from "node:fs"
import { pathToFileURL } from "node:url"

const real = crypto.getRandomValues.bind(crypto)
let drawn = 0
let broken = false
crypto.getRandomValues = (into) => {
  if (broken) throw new Error("no entropy")
  drawn += 1
  return real(into)
}

const host = { counted() {} }
const numbers = Int32Array.of(7, 1, 7, 2, 1)
const outcome = (run) => {
  try {
    return run()
  } catch (e) {
    return `${e.constructor.name}: ${e.message}`
  }
}

for (const pair of process.argv.slice(2)) {
  const [loader, wasm] = pair.split("=")
  const { load, loadSync } = await import(pathToFileURL(loader).href)
  const bytes = readFileSync(wasm)
  const module = new WebAssembly.Module(bytes)
  const imports = WebAssembly.Module.imports(module)
    .filter((i) => i.module === "nish")
    .map((i) => i.name)
    .sort()

  drawn = 0
  const loaded = await load(bytes, { host })
  const answers = [loaded.distinct(numbers), loaded.distinct(numbers)]
  if (loaded.distinctNumbers !== undefined) answers.push(loaded.distinctNumbers(numbers))
  const words = drawn
  const keys =
    loaded.keyHalf === undefined
      ? null
      : [0, 1].map((integer) => [0, 1, 2, 3].map((half) => loaded.keyHalf(integer, half) >>> 0))

  // A source that throws: the call that needed the key throws, and no later
  // call runs without one. A module with C linked in needs it as it loads.
  broken = true
  let starved
  const refused = outcome(() => {
    starved = loadSync(module, { host })
  })
  const failures =
    starved === undefined ? [refused] : [0, 1].map(() => outcome(() => starved.distinct(numbers)))
  broken = false

  // A host that calls `_initialize` itself, with a source that throws once.
  let retried = null
  if (WebAssembly.Module.exports(module).some((e) => e.name === "_initialize")) {
    let calls = 0
    const entropy = () => {
      calls += 1
      if (calls === 1) throw new Error("no entropy")
      return crypto.getRandomValues(new Uint32Array(1))[0]
    }
    const raw = new WebAssembly.Instance(module, { host, nish: { panic() {}, entropy } }).exports
    const first = outcome(() => raw._initialize())
    raw._initialize()
    retried = { first, key: raw.keyHalf(0, 0) }
  }

  // A host that instantiates the module itself and leaves the import out.
  const bare = { host, nish: { panic() {} } }
  const withheld = outcome(() => new WebAssembly.Instance(module, bare) && "instantiated")
  console.log(JSON.stringify({ imports, answers, words, keys, failures, retried, withheld }))
}
