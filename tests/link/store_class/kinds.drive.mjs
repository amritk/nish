// Driven by tests/run.js's store_class section: every type that crosses from a
// store class, through the loader, with each type's ends.
import { readFileSync } from "node:fs"
import { loadSync } from "./kinds.mjs"

const m = loadSync(readFileSync(new URL("./kinds.wasm", import.meta.url)), { onPanic: () => {} })
const show = (value) => JSON.stringify(value, (_, v) => (typeof v === "bigint" ? `${v}n` : v))
const thrown = (run) => {
  try {
    return `no error, ${show(run())}`
  } catch (error) {
    return `${error.constructor.name}: ${error.message}`
  }
}

console.log(`exports ${Object.keys(m).join(" ")}`)
console.log(`answer ${m.answer()}`)
const shelf = m.Shelf.create()
const { signals, actions } = shelf
console.log(`signals ${Object.keys(signals).join(" ")}`)
console.log(`actions ${Object.keys(actions).join(" ")}`)
const values = () =>
  Object.entries(signals)
    .filter(([name]) => name !== "readings")
    .map(([name, signal]) => `${name}=${show(signal.read())}`)
    .join(" ")
console.log(`at first ${values()}`)

console.log(`setLevel ${show(actions.setLevel(10.25))}`)
console.log(`setOn ${actions.setOn(true)} ${actions.setOn(false)} ${actions.setOn(true)}`)
console.log(`setName ${show(actions.setName("né\u{1F33F}\0end"))}`)
console.log(`setWide ${actions.setWide(-(2n ** 63n), 2n ** 64n - 1n, 4294967295)}`)
actions.setSmall(-2147483648)
console.log(`then ${values()}`)

// A computed that is not watched is not computed until it is read; watched, it
// tells the page only when its own value moved.
const heard = []
const off = ["level", "high", "double", "small", "on"].map((name) =>
  signals[name].watch(() => heard.push(name)),
)
const step = (label, run) => {
  heard.length = 0
  run()
  console.log(`${label}: ${heard.join(" ")}`)
}
step("level up", () => actions.setLevel(12))
step("level down", () => actions.setLevel(3))
step("level same", () => actions.setLevel(3))
step("both", () => actions.both())

for (const name of ["", "one", "two \u{1D11E}"]) actions.addName(name)
console.log(`names ${show(signals.names.read())} count ${signals.nameCount.read()}`)
console.log(`name ${show(signals.names.item(1))} outside ${show(signals.names.item(3))}`)
actions.addReading(-0.5, 4294967295, 2n ** 63n - 1n, "probe", true)
actions.addReading(1e300, 0, -1n, "", false)
console.log(`readings ${show(signals.readings.read())}`)

// What a page passes wrong is refused before the store sees it.
console.log(thrown(() => actions.setName(1)))
console.log(thrown(() => actions.addReading(0, 0, 1, "", true)))
console.log(thrown(() => actions.setOn("yes")))
console.log(thrown(() => signals.names.item("first")))
console.log(`still ${show(signals.name.read())} ${signals.readings.stamps().length}`)

// The second class has signal numbers of its own, so neither wakes the other.
const counter = m.Counter.create()
counter.signals.count.watch(() => heard.push("count"))
step("counter", () => console.log(`add ${counter.actions.add(5)} ${counter.actions.add(0)}`))
step("shelf beside it", () => actions.setSmall(1))
for (const stop of off) stop()
step("unwatched", () => actions.both())
counter.dispose()
console.log(thrown(() => counter.actions.add(1)))
console.log(`shelf after it ${signals.small.read()} ${signals.on.read()}`)
