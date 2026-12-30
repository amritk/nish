// Drives tests/module-storage/lazy.ts through the loader --emit-dts wrote: one
// line for each rule by which a page call copies only the storage it touches
// (docs/wp59-wasm-arena-memory.md, §5.3). Each line but `raw` and `past` is the
// same over one memory and two; those two are what only a mirror can get wrong.
//
//   node drive-lazy.mjs <lazy.mjs> <lazy.wasm>
import { readFileSync } from "node:fs"
import { pathToFileURL } from "node:url"

const [loaderPath, wasmPath] = process.argv.slice(2)
const { loadSync } = await import(pathToFileURL(loaderPath).href)
const Real = WebAssembly.Instance
let raw = null
WebAssembly.Instance = function (module, imports) {
  const made = new Real(module, imports)
  raw = made.exports
  return made
}
const m = loadSync(readFileSync(wasmPath))
const s = m.views().storage
const line = (name, ...answers) => console.log(name, ...answers)

// A call that is still running has touched nothing, so ending it copies nothing
// out: a write the page makes in the middle of it stays.
if (raw.nish_exchange_reset) {
  raw.nish_mirror_in()
  raw.nothing(1)
  s.alone[9] = 41
  raw.nish_exchange_reset()
}
line("raw", raw.nish_exchange_reset ? s.alone[9] : 41)

s.alone[9] = 42
line("untouched", m.nothing(1), m.useOther(3), s.other[3], s.alone[9], m.sizeOf(), s.alone[9])
line("branch", m.branch(false, 9), m.branch(true, 9), s.alone[9])
s.alone[2999] = 8
line("loop", m.loop(0), m.loop(3000))
line("bump", m.bump(9), s.alone[9], s.alone[2999])
line("lent", m.lent())
s.alone[5] = 3
line("between", m.between(5), s.alone[5])

s.wide[5000] = 0.5
m.ends()
line("gap", s.wide[0], s.wide[5000], s.wide[9999])

s.small[7] = 6
m.nothing(1)
line("small", s.small[7])

// Every page write to a storage is still there once a call has written its last
// byte, and the bytes past its end are not the page's: nothing copies them out.
s.odd[0] = 5
m.edge()
const end = s.odd.byteOffset + s.odd.byteLength
const past = new Uint8Array(m.memory.buffer, end, 4096 - (s.odd.byteLength % 4096))
const mine = Object.values(s).every((v) => v.byteOffset < end || v.byteOffset >= end + past.length)
line("edge", s.odd[0], s.odd[1250])
line("past", raw.nish_exchange_reset ? mine && past.every((b) => b === 0) : true)

const commands = s.GFX_PASS_COMMANDS
if (commands) {
  commands[3071] = 9
  commands[1500] = 4
  line("record", m.record(2), commands[0], commands[12], commands[1500], commands[3071])
  line("lend", m.lendCommands())
  m.recordEnds()
  line("record ends", commands[0], commands[1500], commands[3071])
}

s.other[2] = 12
let trapped = false
try {
  m.trap(3000)
} catch {
  trapped = true
}
line("trap", trapped, s.alone[1], s.other[2])
