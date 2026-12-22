// bench/json-views under Node, from inside a built bundle (bundle.mjs): run.mjs
// calls it here, and a machine with only Node and the bundle (the droplet)
// runs it as it is.
//
//   node cli.mjs [--sizes 10,1000,10000] [--rounds 7] [--target-ms 60] [--json <file>]
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { fileURLToPath } from "node:url"

import { runAll } from "./harness.mjs"
import { loadSync } from "./orders.mjs"

const here = path.dirname(fileURLToPath(import.meta.url))

/** Runs every row under this Node and answers `{ env, rows }`. */
export const runNode = async ({ sizes = [10, 1000, 10000], rounds = 7, targetMs = 60, log = console.log } = {}) => {
  const sidecode = []
  for (let k = 0; k < 6; k++) sidecode.push(await import(`./side-${k}.mjs`))
  const modules = {}
  for (const mode of ["strict", "coerce"]) {
    modules[mode] = new WebAssembly.Module(fs.readFileSync(path.join(here, `${mode}.wasm`)))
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
    sidecode,
    modulesFor: (mode) => [modules[mode], modules[mode], modules[mode]],
    loadSync,
    now: () => performance.now(),
    sizes,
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
    sizes: opt("--sizes", "10,1000,10000").split(",").map(Number),
    rounds: Number(opt("--rounds", "7")),
    targetMs: Number(opt("--target-ms", "60")),
  })
  const json = opt("--json", null)
  if (json !== null) fs.writeFileSync(json, JSON.stringify(result, null, 1))
}
