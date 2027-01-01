// Drives the addon `tests/suite/cli.js` builds from later.ts, and prints one
// `name: value` line per claim; the check compares them with drive.expected.
// The worker it starts is this file again: a thread that calls the exports
// itself and then ends. The check runs it with a pool of sixteen threads, so the
// calls made together wait together.
import fs from "node:fs"
import { createRequire } from "node:module"
import path from "node:path"
import { isMainThread, parentPort, Worker, workerData } from "node:worker_threads"

const require = createRequire(import.meta.url)
const file = isMainThread ? path.resolve(process.argv[2]) : workerData
const addon = require(file)
// Loaded again in one environment, as a test runner that clears the cache does:
// the addon's init runs again, and must not register its cleanup twice.
delete require.cache[file]
const again = require(file)

const say = (name, value) => console.log(`${name}: ${JSON.stringify(value)}`)
const plain = (value) => (value instanceof Uint8Array ? [...value] : value)

/** Descriptors this process holds, or 0 where the system does not list them. */
const descriptors = () => (fs.existsSync("/proc/self/fd") ? fs.readdirSync("/proc/self/fd").length : 0)

if (isMainThread) {
  say("loaded twice", again !== addon && again.tagged(1, 0))

  // Every shape of answer, on this thread and on a pool thread.
  const calls = [
    ["later", Uint8Array.from([1, 2, 255])],
    ["later", new Uint8Array(0)],
    ["rest", 1],
    ["tagged", 5, 1],
    ["trail", "é", 1],
    ["half", 8],
    ["half", 7],
    ["quick", 1],
    ["drained", 5],
    ["nested", 5],
    ["both", 1],
    ["received", 200, 1],
  ]
  for (const [name, ...args] of calls) {
    say(name, plain(addon[name](...args)))
    say(`${name}Async`, plain(await addon[`${name}Async`](...args)))
  }

  // Twelve calls waiting at once for different times, each on a thread of its own,
  // with calls on this thread between: every one gets its own answer.
  const ids = [...Array(12).keys()]
  const numbers = ids.map((n) => addon.taggedAsync(n, (n * 5) % 13))
  const own = addon.tagged(100, 2)
  const answers = await Promise.all(numbers)
  say("twelve at once", answers)
  say("this thread meanwhile", own)
  const texts = await Promise.all(ids.map((n) => addon.trailAsync(`t${n}-`, (n * 7) % 11)))
  say(
    "twelve strings at once",
    texts.every((text, n) => text === `t${n}-0 t${n}-1 t${n}-2 end`)
  )
  const bytes = await Promise.all(ids.map((n) => addon.receivedAsync(n + 1, n % 5)))
  say("twelve sockets at once", bytes)

  // The same threads again and again: nothing of a finished call is left in their tables.
  let right = 0
  for (let round = 0; round < 25; round++) {
    const all = await Promise.all(
      ids.map((n) => (n % 2 === 0 ? addon.bothAsync(n % 3) : addon.nestedAsync(n % 3)))
    )
    for (const value of all) {
      const text = JSON.stringify(plain(value))
      right += text === "44" || text === "[1,7,7,7]" ? 1 : 0
    }
  }
  say("300 more on the same threads", right)

  // A thread that ran a loop and ended keeps no descriptor open, and not the
  // blocks its tasks were in: some 55 MB for the twenty workers when they are left behind.
  const work = () =>
    new Promise((resolve, reject) => {
      const worker = new Worker(new URL(import.meta.url), { workerData: file })
      let answer
      worker.on("message", (value) => {
        answer = value
      })
      worker.on("error", reject)
      worker.on("exit", () => resolve(answer))
    })
  say("a worker's own calls", await work())
  const before = descriptors()
  const held = process.memoryUsage.rss()
  for (let i = 0; i < 20; i++) {
    await work()
  }
  const grown = process.memoryUsage.rss() - held
  say("descriptors kept by 20 ended workers", Math.max(0, descriptors() - before))
  say("under 25 MB kept by them", grown < 25 * 1024 * 1024 || grown)
} else {
  parentPort.postMessage([addon.tagged(3, 1), addon.trail("w", 1), addon.received(9, 1), addon.crowd(20000)])
}
