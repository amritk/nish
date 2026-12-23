// Where one server of the bench spends its CPU time: V8's profiler over
// server.mjs while load.mjs drives one case.
//
//   node bench/vite-route/run.mjs --validate      # builds what this reads
//   node bench/vite-route/profile.mjs nish|ts empty|upload|echo
//
// Prints the functions with the most time of their own, in microseconds a
// request. The profiler slows the server, so read the split between functions
// from here and the cost of a request from run.mjs.
import fs from "node:fs"
import path from "node:path"

import { childOf } from "./child.mjs"
import { CASES } from "./load.mjs"

const outDir = path.resolve(import.meta.dirname, "..", "..", "build", "bench", "vite-route")
const [side, name] = process.argv.slice(2)
if (!["nish", "ts"].includes(side) || !(name in CASES)) {
  console.error(`profile.mjs: pass nish or ts, then one of ${Object.keys(CASES).join(", ")}`)
  process.exit(2)
}
if (!fs.existsSync(path.join(outDir, "dist", "server", "entry-server.js"))) {
  console.error("profile.mjs: nothing is built; run bench/vite-route/run.mjs --validate first")
  process.exit(2)
}

const dir = path.join(outDir, `profile-${side}-${name}`)
fs.rmSync(dir, { recursive: true, force: true })
fs.mkdirSync(dir, { recursive: true })
const server = childOf(
  "server.mjs",
  [path.join(outDir, "dist"), side],
  ["--cpu-prof", `--cpu-prof-dir=${dir}`]
)
const { port } = await server.next()
const load = childOf("load.mjs", [])
const drive = (ms) => load.ask({ port, name, connections: 16, ms })
const warm = await drive(1000)
const timed = await drive(4000)
await load.stop()
await server.stop()

const [file] = fs.readdirSync(dir)
const { nodes, samples, timeDeltas } = JSON.parse(fs.readFileSync(path.join(dir, file), "utf8"))
const nodeOf = new Map(nodes.map((n) => [n.id, n]))
const self = new Map()
samples.forEach((id, i) => {
  const { functionName, url, lineNumber } = nodeOf.get(id).callFrame
  if (functionName === "(idle)") {
    return
  }
  const at = url === "" ? "" : ` ${url.split("/").slice(-2).join("/")}:${lineNumber + 1}`
  const key = `${functionName || "(anonymous)"}${at}`
  self.set(key, (self.get(key) ?? 0) + timeDeltas[i])
})
// The profile covers the warm-up as well, so its requests count too.
const requests = warm.requests + timed.requests
console.log(`${side} ${name}: ${Math.round(timed.requests / (timed.ns / 1e9))} requests/s under the profiler`)
for (const [key, us] of [...self].sort((a, b) => b[1] - a[1]).slice(0, 16)) {
  console.log(`${(us / requests).toFixed(1).padStart(8)}  ${key}`)
}
