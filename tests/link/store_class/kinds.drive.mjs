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
console.log(`percent ${counter.actions.percent()}`)
step("shelf beside it", () => actions.setSmall(1))
for (const stop of off) stop()
step("unwatched", () => actions.both())
counter.dispose()
console.log(thrown(() => counter.actions.add(1)))
console.log(`shelf after it ${signals.small.read()} ${signals.on.read()}`)

// An arena reset ends every store, and the next one takes the first slot again:
// what is left of the old store neither reads it, disposes it nor hears from it.
const old = m.Counter.create()
const offOld = old.signals.count.watch(() => heard.push("old"))
m.nish_reset_arena()
const fresh = m.Counter.create()
fresh.signals.count.watch(() => heard.push("fresh"))
step("after a reset", () => fresh.actions.add(7))
console.log(thrown(() => old.signals.count.read()))
console.log(thrown(() => old.actions.add(1)))
offOld()
old.dispose()
step("old one disposed", () => fresh.actions.add(1))
console.log(`fresh reads ${fresh.signals.count.read()}`)

// A page that instantiates the bytes itself sends any number it likes (WH-15):
// each raw export answers as it does for a disposed store, and the live store
// keeps what it held.
const compiled = new WebAssembly.Module(readFileSync(new URL("./kinds.wasm", import.meta.url)))
const imports = {}
for (const { module, name } of WebAssembly.Module.imports(compiled)) {
  imports[module] = { ...imports[module], [name]: () => 0 }
}
const raw = new WebAssembly.Instance(compiled, imports).exports
raw._initialize?.()
const live = raw.Nb1new()
raw.Nb1m1(live, 5)
const forged = [-1, 1, 1023, 65535, live + 65536, live - 65536, 0x7fffffff, -0x80000000]
console.log(`forged adds ${forged.map((h) => raw.Nb1m1(h, 1)).join(" ")}`)
console.log(`forged reads ${forged.map((h) => raw.Nb1g0(h)).join(" ")}`)
for (const h of forged) {
  raw.Nb1watch(h, 0, 1)
  raw.Nb1free(h)
}
for (const j of [-1, 1, 0x7fffffff]) raw.Nb1watch(live, j, 1)
console.log(`live reads ${raw.Nb1g0(live)}`)

// A slot is one store's, whatever its class: the handle of a live `Shelf` does
// nothing in an export of `Counter`, and the handle of a `Counter` nothing in
// an export of `Shelf`.
const rack = raw.Nb0new()
console.log(`crossed adds ${raw.Nb1m1(rack, 1)} reads ${raw.Nb1g0(rack)}`)
raw.Nb1free(rack)
raw.Nb0free(live)
raw.Nb0m4(rack, 9)
console.log(`both live ${raw.Nb0g3(rack)} ${raw.Nb1g0(live)}`)

// The next store takes the slot a freed one left, and the old handle, one
// generation behind, reaches nothing in it.
raw.Nb1free(live)
const next = raw.Nb1new()
raw.Nb1m1(next, 3)
raw.Nb1watch(live, 0, 1)
console.log(`same slot ${(next & 0xffff) === (live & 0xffff)} same handle ${next === live}`)
console.log(`stale adds ${raw.Nb1m1(live, 1)} reads ${raw.Nb1g0(live)}`)
raw.Nb1free(live)
console.log(`next reads ${raw.Nb1g0(next)}`)

// A slot whose generations are spent is left out for good: every store of more
// than one slot can make has a handle no store before it had, and answers.
raw.Nb1free(next)
const seen = new Set()
let wrong = 0
for (let i = 0; i < 40000; i++) {
  const h = raw.Nb1new()
  if (h < 0 || seen.has(h) || raw.Nb1m1(h, 2) !== 2) wrong++
  seen.add(h)
  raw.Nb1free(h)
}
console.log(`40000 in turn, wrong ${wrong}, slots ${new Set([...seen].map((h) => h & 0xffff)).size}`)
