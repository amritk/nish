// Driven by tests/run.js's store_class section: two todo stores through the
// loader, from the signals a page reads to the slot a disposed store leaves.
// Every line is the same with one memory and with two.
import { readFileSync } from "node:fs"
import { loadSync } from "./todos.mjs"

// The loader keeps the instance to itself. With two memories its `memory` is the
// page's, and the store heap's size is an export of the instance.
let raw
const Instance = WebAssembly.Instance
WebAssembly.Instance = class extends Instance {
  constructor(...args) {
    super(...args)
    raw = this.exports
  }
}
const heapBytes = () => Number(raw.nish_memory_bytes?.() ?? raw.memory.buffer.byteLength)

const m = loadSync(readFileSync(new URL("./todos.wasm", import.meta.url)), { onPanic: () => {} })
const show = (value) => JSON.stringify(value)
const thrown = (run) => {
  try {
    run()
    return "nothing thrown"
  } catch (error) {
    return `${error.constructor.name}: ${error.message}`
  }
}

console.log(`exports ${Object.keys(m).join(" ")}`)
const a = m.Todos.create()
const b = m.Todos.create()
console.log(`signals ${Object.keys(a.signals).join(" ")} actions ${Object.keys(a.actions).join(" ")}`)

// A listener runs once per action that changed its signal, after the action.
const heard = []
const offItems = a.signals.items.watch(() => heard.push("a.items"))
const offLeft = a.signals.left.watch(() => heard.push("a.left"))
b.signals.left.watch(() => heard.push("b.left"))
const step = (label, run) => {
  heard.length = 0
  run()
  console.log(`${label}: ${heard.join(" ")}`)
}
step("add milk", () => a.actions.add("milk"))
step("add to b", () => b.actions.add("é\u{1D11E}"))
step("add eggs", () => a.actions.add("eggs"))
step("toggle 1", () => a.actions.toggle(1))
step("rename 2", () => a.actions.rename(2, "six eggs"))
step("toggle nothing", () => a.actions.toggle(99))
console.log(`a ${show(a.signals.items.read())} left ${a.signals.left.read()}`)
console.log(`b ${show(b.signals.items.read())} left ${b.signals.left.read()}`)

// An item that did not change keeps its stamp, and one that did loses it.
const before = [...a.signals.items.stamps()]
const epoch = a.signals.items.epoch()
a.actions.rename(1, "oat milk")
const after = [...a.signals.items.stamps()]
console.log(`stamps changed ${after.map((stamp, i) => stamp !== before[i])} same epoch ${a.signals.items.epoch() === epoch}`)
console.log(`item ${show(a.signals.items.item(0))} outside ${show(a.signals.items.item(2))} ${show(a.signals.items.item(-1))}`)

// Two listeners on one signal: the second stays when the first goes.
const offSecond = a.signals.left.watch(() => heard.push("a.left again"))
step("two listeners", () => a.actions.toggle(1))
offLeft()
offLeft()
step("one left", () => a.actions.toggle(1))
offSecond()
offItems()
step("none left", () => a.actions.toggle(1))
console.log(`unwatched left ${a.signals.left.read()}`)

// A listener that calls an action: its changes join the round that runs.
const rounds = []
const offLoop = a.signals.left.watch(() => {
  const left = a.signals.left.read()
  rounds.push(left)
  if (left < 5) a.actions.add(`filler ${left}`)
})
a.actions.add("start")
console.log(`rounds ${rounds.join(" ")} items ${a.signals.items.stamps().length}`)
offLoop()

// A listener that throws does not keep the next one from running.
const offThrow = a.signals.left.watch(() => {
  throw new Error("from a listener")
})
const offNext = a.signals.left.watch(() => heard.push("next"))
heard.length = 0
console.log(`${thrown(() => a.actions.add("throws"))} then ${heard.join(" ")}`)
offNext()

// When two of them throw, the page gets both errors.
const offAlsoThrow = a.signals.items.watch(() => {
  throw new Error("from a second")
})
try {
  a.actions.add("throws twice")
} catch (error) {
  console.log(`${error.constructor.name}: ${error.errors?.map((e) => e.message).join(", ")}`)
}
offAlsoThrow()
offThrow()

// A disposed store refuses every call, and its slot's next store is its own.
const items = a.signals.items
a.signals.left.watch(() => heard.push("a.left after dispose"))
a.dispose()
a.dispose()
console.log(thrown(() => a.actions.add("gone")))
console.log(thrown(() => items.read()))
console.log(thrown(() => a.signals.left.watch(() => {})))
const c = m.Todos.create()
step("add to the reused slot", () => c.actions.add("fresh"))
console.log(`c ${show(c.signals.items.read())} left ${c.signals.left.read()}`)
console.log(thrown(() => a.signals.left.read()))
console.log(`b untouched ${show(b.signals.items.read())}`)

// Each pass leaves garbage in the kept heap, so the heap compacts many times
// with `b` and `c` alive: their items read the same and memory does not grow.
const churn = (times) => {
  for (let i = 0; i < times; i++) {
    const s = m.Todos.create()
    const off = s.signals.left.watch(() => {})
    s.actions.add(`item ${i}`)
    s.actions.toggle(1)
    if (s.signals.left.read() !== 0) throw new Error(`pass ${i} left an item open`)
    if (i % 2 === 0) off()
    s.dispose()
  }
}
churn(300)
const size = heapBytes()
churn(3000)
console.log(`3000 stores, memory flat ${heapBytes() === size}`)
console.log(`b ${show(b.signals.items.read())} c ${show(c.signals.items.read())}`)
step("b after the churn", () => b.actions.toggle(1))

// 64 stores at once is past the first table, and each answers for itself.
const many = Array.from({ length: 64 }, () => m.Todos.create())
many.forEach((s, i) => {
  for (let j = 0; j <= i % 3; j++) s.actions.add(`${i}.${j}`)
})
console.log(`many ${many.every((s, i) => s.signals.left.read() === (i % 3) + 1 && s.signals.items.read()[0].text === `${i}.0`)}`)
