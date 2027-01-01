// Drives the same addon where only `worker_threads` workers load it, one after
// another, so each time no environment is left that did and Node closes it. The
// pool's threads live on with what the calls left on them, and the next load has
// to find it again. Prints one `name: value` line per claim, as drive.mjs does.
import fs from "node:fs"
import { createRequire } from "node:module"
import path from "node:path"
import { isMainThread, parentPort, Worker, workerData } from "node:worker_threads"

const say = (name, value) => console.log(`${name}: ${JSON.stringify(value)}`)

/** Descriptors this process holds, or 0 where the system does not list them. */
const descriptors = () => (fs.existsSync("/proc/self/fd") ? fs.readdirSync("/proc/self/fd").length : 0)

/** Eight calls at once of each kind: waits on a socket for the descriptors, many tasks for the memory. */
const load = (file) =>
  new Promise((resolve, reject) => {
    const worker = new Worker(new URL(import.meta.url), { workerData: file })
    let right = 0
    worker.on("message", (value) => {
      right = value
    })
    worker.on("error", reject)
    worker.on("exit", () => resolve(right))
  })

if (isMainThread) {
  const file = path.resolve(process.argv[2])
  const loads = Number(process.argv[3] ?? 16)
  // The first few give every pool thread the tables it keeps.
  let right = 0
  for (let i = 0; i < 4; i++) {
    right += await load(file)
  }
  const before = descriptors()
  const held = process.memoryUsage.rss()
  for (let i = 0; i < loads; i++) {
    right += await load(file)
  }
  const grown = process.memoryUsage.rss() - held
  const opened = Math.max(0, descriptors() - before)
  if (process.argv[3] !== undefined) {
    console.log(`held ${held >> 20} MB, grown ${grown / 1048576} MB`)
  }
  say("right answers", right)
  say(`descriptors kept by ${loads} loads`, opened)
  say("under 100 MB kept by them", grown < 100 * 1024 * 1024 || grown)
} else {
  const addon = createRequire(import.meta.url)(workerData)
  const calls = [...Array(8).keys()]
  const bytes = await Promise.all(calls.map((n) => addon.receivedAsync(n, 1)))
  const ran = await Promise.all(calls.map(() => addon.crowdAsync(20000)))
  parentPort.postMessage(
    bytes.filter((byte, n) => byte === n).length + ran.filter((count) => count === 20000).length
  )
}
