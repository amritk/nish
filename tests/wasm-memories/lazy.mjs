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
  s.GFX_PASS_SHADER_BYTES[9] = value
  if (raw.nish_exchange_reset) {
    raw.nish_exchange_reset()
  }
  return s.GFX_PASS_SHADER_BYTES[9]
}
line("raw", during(41))

s.GFX_PASS_SHADER_BYTES[9] = 42
line("untouched", m.nothing(1), m.useOther(3), s.GFX_TEXELS[3], s.GFX_PASS_SHADER_BYTES[9], m.sizeOf(), s.GFX_PASS_SHADER_BYTES[9])
line("branch", m.branch(false, 9), m.branch(true, 9), s.GFX_PASS_SHADER_BYTES[9])
s.GFX_PASS_SHADER_BYTES[65535] = 8
line("loop", m.loop(0), m.loop(65536))
line("bump", m.bump(9), s.GFX_PASS_SHADER_BYTES[9], s.GFX_PASS_SHADER_BYTES[65535])
line("raw after a call that touched it", during(54))
line("lent", m.lent())
s.GFX_PASS_SHADER_BYTES[5] = 3
line("between", m.between(5), s.GFX_PASS_SHADER_BYTES[5])

s.GFX_PASS_WRITES[30000] = 0.5
m.ends()
line("gap", s.GFX_PASS_WRITES[0], s.GFX_PASS_WRITES[30000], s.GFX_PASS_WRITES[65535])

s.small[7] = 6
m.nothing(1)
line("small", s.small[7])
s.own[19999] = 11
line("own", m.ownAt(19999))

// A hull is rounded outward to 4 KiB and stops at its storage's end. `neighbour`
// says GFX_SPRITES_USED starts where an unclamped one would reach, so a copy past
// the end is a copy into that one.
s.GFX_RUNS[0] = 5
const end = s.GFX_RUNS.byteOffset + s.GFX_RUNS.byteLength
const reach = s.GFX_RUNS.byteOffset + 200704
const used = s.GFX_SPRITES_USED
const neighbour = used.byteOffset >= end && used.byteOffset < reach
line("edge", m.edge(), s.GFX_RUNS[0], s.GFX_RUNS[49152], used[0], neighbour)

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

s.GFX_TEXELS[2] = 12
let trapped = false
try {
  m.trap(1048576)
} catch {
  trapped = true
}
line("trap", trapped, s.GFX_PASS_SHADER_BYTES[1], s.GFX_TEXELS[2])
