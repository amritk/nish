// Driven by tests/run.js's store_class section: a panic in one store ends every
// store of the entry, and each later call says so.
import { readFileSync } from "node:fs"
import { loadSync } from "./panics.mjs"

const m = loadSync(readFileSync(new URL("./panics.wasm", import.meta.url)), { onPanic: () => {} })
const thrown = (run) => {
  try {
    return `no error, ${run()}`
  } catch (error) {
    return error.constructor.name
  }
}

const a = m.Shelf.create()
const b = m.Shelf.create()
const heard = []
const off = b.signals.picked.watch(() => heard.push("b"))
console.log(`pick ${a.actions.pick(1)} ${b.actions.pick(2)} heard ${heard.join(" ")}`)
console.log(`fill ${a.actions.fill(40)} ${a.actions.fill(101)} full ${a.signals.full.read()}`)
console.log(`outside ${thrown(() => a.actions.pick(3))}`)
console.log(`a read ${thrown(() => a.signals.picked.read())}`)
console.log(`b read ${thrown(() => b.signals.picked.read())}`)
console.log(`b action ${thrown(() => b.actions.pick(0))}`)
console.log(`create ${thrown(() => m.Shelf.create())}`)
console.log(`b off ${thrown(off)}`)
console.log(`b dispose ${thrown(() => b.dispose())}`)
console.log(`heard ${heard.join(" ")}`)
