// Drives the addon `tests/suite/cli.js` builds from bytes.ts
// and probe.c, and prints one `name: value` line per claim; the check
// compares them with drive.expected. The worker it starts is this file again,
// terminated with calls in flight.
import { createRequire } from "node:module"
import path from "node:path"
import { isMainThread, parentPort, Worker, workerData } from "node:worker_threads"

const require = createRequire(import.meta.url)
const file = isMainThread ? path.resolve(process.argv[2]) : workerData
const addon = require(file)

if (isMainThread) {
  const say = (name, value) => console.log(`${name}: ${JSON.stringify(value)}`)
  const bytes = (...xs) => Uint8Array.from(xs)
  /** What a promise did: `=` and its value, or `!` and its error's message. */
  const settle = (promise) =>
    promise.then(
      (value) => ({ "=": value instanceof Object && "length" in value ? [...value] : value }),
      (err) => ({ "!": err.message })
    )
  /** A `Result` object with its typed array spelled as a plain one, and a bigint as text. */
  const plain = (r) =>
    Object.fromEntries(
      Object.entries(r).map(([key, x]) => [
        key,
        x instanceof Uint8Array ? [...x] : typeof x === "bigint" ? `${x}n` : x,
      ])
    )
  /** JSON, with a bigint as text because JSON has none. */
  const spell = (value) => JSON.stringify(value, (_, x) => (typeof x === "bigint" ? `${x}n` : x))

  // The answer of each shape, beside its synchronous twin's.
  const agree = async (name, ...args) => {
    const sync = addon[name](...args)
    const promised = addon[`${name}Async`](...args)
    const same = spell(await promised) === spell(sync)
    say(`${name}(${args.map((a) => JSON.stringify(a)).join(",")}) agrees`, same)
    return promised
  }
  const reversed = await agree("reverse", bytes(1, 2, 255))
  say("reverse is a Uint8Array", reversed instanceof Uint8Array && [...reversed].join() === "255,2,1")
  await agree("reverse", bytes())
  await agree("same", bytes(4, 5))
  await agree("same", bytes())
  await agree("reverse", bytes(0, 1, 2, 3).subarray(1, 3))
  await agree("shout", "héllo 🎉")
  await agree("shout", "")
  await agree("echo", "")
  await agree("echo", "a\0b")
  await agree("describe", "w", bytes(1, 2, 3), 7)
  await agree("halves", Float64Array.from([1, 3]))
  say("doubled", [...(await agree("doubled", Uint16Array.from([1, 300])))])
  say("words", [...(await agree("words", Int32Array.from([0, 70000])))])
  say("head ok", plain(await agree("head", bytes(7, 8, 9), 2)))
  say("head error", await agree("head", bytes(), 1))
  say("reject ok", plain(await agree("reject", bytes(1, 2), 1)))
  say("reject error", plain(await agree("reject", bytes(1, 2), 3)))
  say("wide ok", plain(await agree("wide", 3)))
  say("wide error", plain(await agree("wide", -3)))
  say("check ok", Object.keys(await agree("check", "x")))
  say("check error", await agree("check", ""))
  say("count ok", await agree("count", bytes(1, 2), 1))
  say("count error", await agree("count", bytes(), 2))
  say("pick", await agree("pick", bytes(1, 2), "t", { ok: true, value: 5 }))
  await agree("twice", 5)
  for (const name of ["string_copy", "string_own", "array_copy"]) {
    await agree(name, 1)
  }
  for (const step of ["drop", "work", "exec", "done", "async"]) {
    await agree(`${step}_reverse`, 1)
  }
  const large = new Uint8Array(1 << 20).fill(3)
  const back = await addon.sameAsync(large)
  say("a megabyte each way", back.length === large.length && back.every((x) => x === 3))
  const borrowed = bytes(1, 2)
  await addon.fillAsync(borrowed, 9)
  const untouched = [...borrowed]
  addon.fill(borrowed, 9)
  say("fillAsync writes its copy, fill the caller's array", [untouched, [...borrowed]])

  // The copy is taken at the call: what the caller does next does not reach it.
  const written = bytes(1, 2, 3)
  const afterWrite = addon.sameAsync(written)
  written.fill(9)
  say("a write after the call", await settle(afterWrite))
  const moved = bytes(1, 2, 3)
  const afterMove = addon.sameAsync(moved)
  structuredClone(moved.buffer, { transfer: [moved.buffer] })
  say("a detach after the call", [moved.length, await settle(afterMove)])

  // A `Result` argument's getter runs JavaScript in the middle of the reading.
  const detacher = (lent) => ({
    get ok() {
      structuredClone(lent.buffer, { transfer: [lent.buffer] })
      return true
    },
    value: 5,
  })
  const lentSync = bytes(1, 2, 4)
  say("a getter that detaches, sync", addon.pick(lentSync, "t", detacher(lentSync)))
  const lentAsync = bytes(1, 2, 4)
  say("a getter that detaches, async", await settle(addon.pickAsync(lentAsync, "t", detacher(lentAsync))))

  // A getter can also take the arena back to its start and allocate from there. A
  // string or a mark the synchronous wrapper took before it ran would be over
  // memory that is by then something else's.
  const rewinder = {
    get ok() {
      addon.nish_reset_arena()
      addon.shout("x".repeat(64))
      return true
    },
    value: 5,
  }
  say("a getter that resets the arena", addon.pick(bytes(1, 2), "a string of its own", rewinder))

  // A bad argument rejects, after a good one as well as alone.
  say("a number for bytes", await settle(addon.reverseAsync(1)))
  say("a float array for bytes", await settle(addon.reverseAsync(Float64Array.of(1))))
  say("a number for a string", await settle(addon.shoutAsync(1)))
  say("bad after good", await settle(addon.describeAsync("w", bytes(1), "n")))

  // Reading a `Result` argument can throw. The promise rejects with what the
  // synchronous call throws, and the call itself returns.
  const trap = (name, rest = {}) =>
    Object.defineProperty({ ...rest }, name, {
      get: () => {
        throw new Error(`the ${name} getter`)
      },
    })
  const thrown = (call) => {
    try {
      return { "=": call() }
    } catch (err) {
      return { "!": err.message }
    }
  }
  for (const [what, by] of [
    ["undefined", undefined],
    ["null", null],
    ["a throwing ok", trap("ok")],
    ["a throwing value", trap("value", { ok: true })],
    ["a throwing error", trap("error", { ok: false })],
  ]) {
    const sync = thrown(() => addon.pick(bytes(1), "t", by))
    const call = thrown(() => addon.pickAsync(bytes(1), "t", by))
    const settled = "=" in call ? await settle(call["="]) : "threw"
    say(`${what} for a Result`, [settled, JSON.stringify(settled) === JSON.stringify(sync)])
  }

  // Building a `Result` object runs JavaScript too, when something has put a
  // setter where the object inherits from. What it throws belongs to the promise.
  Object.defineProperty(Object.prototype, "value", {
    configurable: true,
    set: () => {
      throw new Error("the value setter")
    },
  })
  const boxedSync = thrown(() => addon.head(bytes(1), 1))
  const boxedAsync = await addon.headAsync(bytes(1), 1).then(
    () => "resolved",
    (err) => err.message
  )
  delete Object.prototype.value
  say("a throwing setter while the result is built", [boxedAsync, boxedAsync === boxedSync["!"]])
  say("live after settling", addon.live())

  // Each allocation of a call fails in turn: the item, each argument, the result.
  const failing = async (name, ...args) => {
    const seen = []
    for (let nth = 1; nth < 10; nth++) {
      addon.failAt(nth)
      const answer = await settle(addon[`${name}Async`](...args))
      addon.failAt(0)
      if (!("!" in answer)) {
        break
      }
      seen.push(answer["!"].replace(`${name}Async: `, ""))
    }
    say(`${name} failing`, seen)
  }
  await failing("reverse", bytes(1))
  await failing("shout", "x")
  await failing("describe", "w", bytes(1), 1)
  await failing("head", bytes(1), 1)
  await failing("head", bytes(1), 2)
  await failing("check", "")
  await failing("check", "x")
  await failing("twice", 1)
  say("live after failing", addon.live())

  // Node refuses each step in turn. `refuse` counts them as probe.c names them.
  for (const [i, step] of ["creating", "queueing", "running", "boxing"].entries()) {
    addon.refuse(i + 1)
    say(`refused while ${step}`, await settle(addon.reverseAsync(bytes(1))))
  }
  say("live after refusing", addon.live())

  const many = await Promise.all(Array.from({ length: 64 }, (_, i) => addon.shoutAsync(`n${i}`)))
  say("64 at once", many.every((s, i) => s === `n${i}!`))

  // A worker torn down with calls queued and running.
  const worker = new Worker(new URL(import.meta.url), { workerData: file })
  const inFlight = await new Promise((resolve) => worker.once("message", resolve))
  await worker.terminate()
  say("the worker had calls in flight", inFlight > 0)
  say("live after a terminated worker", addon.live())
} else {
  const input = new Uint8Array(1 << 20)
  for (let i = 0; i < 64; i++) {
    addon.headAsync(input, input.length)
    addon.describeAsync("w", input, i)
  }
  parentPort.postMessage(addon.live())
}
