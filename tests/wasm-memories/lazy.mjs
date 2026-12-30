// Drives tests/module-storage/lazy.ts through the loader --emit-dts wrote: one
// line for each rule by which a page call copies only the storage it touches
// (docs/wp59-wasm-arena-memory.md, §4.1). Each line is the
// same over one memory and two; `raw` is what only a mirror can get wrong.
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
const during = (value) => {
  if (raw.nish_exchange_reset) {
    raw.nish_mirror_in()
    raw.nothing(1)
  }
  s.alone[9] = value
  if (raw.nish_exchange_reset) {
    raw.nish_exchange_reset()
  }
  return s.alone[9]
}
line("raw", during(41))

s.alone[9] = 42
line("untouched", m.nothing(1), m.useOther(3), s.other[3], s.alone[9], m.sizeOf(), s.alone[9])
line("branch", m.branch(false, 9), m.branch(true, 9), s.alone[9])
s.alone[19999] = 8
line("loop", m.loop(0), m.loop(20000))
line("bump", m.bump(9), s.alone[9], s.alone[19999])
line("raw after a call that touched it", during(54))
line("lent", m.lent())
s.alone[5] = 3
line("between", m.between(5), s.alone[5])

s.wide[5000] = 0.5
m.ends()
line("gap", s.wide[0], s.wide[5000], s.wide[9999])

s.small[7] = 6
m.nothing(1)
line("small", s.small[7])

// A hull is rounded outward to 4 KiB and stops at its storage's end. `neighbour`
// says another storage starts where an unclamped one would reach, so a copy past
// the end is a copy into that one.
s.odd[0] = 5
const end = s.odd.byteOffset + s.odd.byteLength
const reach = s.odd.byteOffset + 73728
const neighbour = Object.values(s).some((v) => v.byteOffset >= end && v.byteOffset < reach)
line("edge", m.edge(), s.odd[0], s.odd[17634], neighbour)

const commands = s.GFX_PASS_COMMANDS
commands[3071] = 9
commands[1500] = 4
line("record", m.record(2), commands[0], commands[12], commands[1500], commands[3071])
line("lend", m.lendCommands())
s.GFX_PASS_UNIFORMS[4095] = 3
m.recordUniform(5)
line("uniform", s.GFX_PASS_UNIFORMS[0], s.GFX_PASS_UNIFORMS[4095])
commands[1000] = 6
commands[2500] = 7
m.recordEnds()
line("record ends", commands[0], commands[1000], commands[1536], commands[2500], commands[3071])

s.other[2] = 12
let trapped = false
try {
  m.trap(20000)
} catch {
  trapped = true
}
line("trap", trapped, s.alone[1], s.other[2])
