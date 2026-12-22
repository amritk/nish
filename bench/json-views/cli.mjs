// bench/json-views under Node, from inside a built bundle (bundle.mjs).
//
//   node cli.mjs [--cases orders,openapi] [--sizes 10,1000,10000] [--rounds 7]
//                [--target-ms 60] [--docs <dir>] [--json <file>]
//
// `--docs` is where fetch-openapi.mjs wrote the OpenAPI documents; by default
// build/json-views-docs/, beside the bundle's build/json-views/.
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { fileURLToPath } from "node:url"

import { makeCases, runAll } from "./harness.mjs"

const here = path.dirname(fileURLToPath(import.meta.url))

export const OPENAPI_DOCS = ["digitalocean", "cloudflare"]

/** Runs every row under this Node and answers `{ env, rows }`. */
export const runNode = async ({
  which = ["orders", "openapi"],
  sizes = [10, 1000, 10000],
  rounds = 7,
  targetMs = 60,
  docs = path.join(here, "..", "json-views-docs"),
  log = console.log,
} = {}) => {
  const piece = async (name, sideFile, wasmOf) => {
    const sidecode = []
    for (let k = 0; k < 6; k++) {
      sidecode.push(await import(`./${sideFile}-${k}.mjs`))
    }
    const modules = {}
    for (const mode of ["strict", "coerce"]) {
      modules[mode] = new WebAssembly.Module(fs.readFileSync(path.join(here, wasmOf(mode))))
    }
    const { loadSync } = await import(`./${name}.mjs`)
    return { sidecode, modules, loadSync }
  }
  const orders = which.includes("orders") ? await piece("orders", "side", (m) => `${m}.wasm`) : null
  const openapi = which.includes("openapi")
    ? await piece("openapi", "openapi-side", (m) => `openapi-${m}.wasm`)
    : null
  if (openapi !== null) {
    openapi.docs = OPENAPI_DOCS.map((name) => {
      const file = path.join(docs, `${name}.json`)
      if (!fs.existsSync(file)) {
        throw new Error(`cli: no ${file}; run bench/json-views/fetch-openapi.mjs first`)
      }
      return { name, bytes: new Uint8Array(fs.readFileSync(file)) }
    })
  }
  const env = {
    where: "node",
    node: process.version,
    v8: process.versions.v8,
    cpu: os.cpus()[0]?.model ?? "unknown",
    cores: os.cpus().length,
    platform: `${os.platform()} ${os.release()}`,
  }
  log(`node ${env.node} (V8 ${env.v8}) on ${env.cpu} ×${env.cores}`)
  const rows = await runAll({
    cases: makeCases({ which, sizes, orders, openapi }),
    now: () => performance.now(),
    rounds,
    targetMs,
    log,
  })
  return { env, rows }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const argv = process.argv.slice(2)
  const opt = (name, def) => {
    const at = argv.indexOf(name)
    return at >= 0 ? argv[at + 1] : def
  }
  const result = await runNode({
    which: opt("--cases", "orders,openapi").split(","),
    sizes: opt("--sizes", "10,1000,10000").split(",").map(Number),
    rounds: Number(opt("--rounds", "7")),
    targetMs: Number(opt("--target-ms", "60")),
    docs: path.resolve(opt("--docs", path.join(here, "..", "json-views-docs"))),
  })
  const json = opt("--json", null)
  if (json !== null) {
    fs.writeFileSync(json, JSON.stringify(result, null, 1))
  }
}
