// WP114 S7: a page call copies only the storage it touches. Each export is one
// row of the rules in docs/wp59-wasm-arena-memory.md, section 4.1, written so that
// a build which breaks the rule answers differently over two memories than over
// one. `tests/wasm-memories/lazy.mjs` drives it. The storages of `std/gfx`
// named here are the ones with a hull, and the program's own have none, whatever
// their size.
import {
  GFX_PASS_COMMANDS,
  GFX_PASS_SHADER_BYTES,
  GFX_PASS_UNIFORMS,
  GFX_PASS_WRITES,
} from "nish/gfx/pass"

export const small = new Int32Array(8)
/** 80,000 bytes of the program's own, copied whole at every call. */
export const own = new Int32Array(20000)

/** Names no storage at all. */
export const nothing = (n: i32): i32 => n + 1

/** Names `GFX_PASS_WRITES` alone. */
export const useOther = (i: i32): f32 => {
  GFX_PASS_WRITES[i] = GFX_PASS_WRITES[i] + 1
  return GFX_PASS_WRITES[i]
}

/** Reads only a length, which is in the header. */
export const sizeOf = (): i32 => GFX_PASS_SHADER_BYTES.length

/** Only reads, at an index that needs no check, so its touch is its one effect. */
export const first = (): i32 => GFX_PASS_SHADER_BYTES[0]

/** Names `GFX_PASS_SHADER_BYTES` in a branch only. */
export const branch = (yes: boolean, i: i32): i32 => {
  if (yes) {
    return GFX_PASS_SHADER_BYTES[i]
  }
  return -1
}

/** Names `GFX_PASS_SHADER_BYTES` in a loop only. */
export const loop = (n: i32): i32 => {
  let sum = 0
  for (let i = 0; i < n; i++) {
    if (i < GFX_PASS_SHADER_BYTES.length) {
      sum += GFX_PASS_SHADER_BYTES[i]
    }
  }
  return sum
}

/** Names a storage before the variables of its loop, whose allocas still come first. */
export const late = (n: i32): i32 => {
  GFX_PASS_SHADER_BYTES[0] = 0
  let sum = 0
  for (let i = 0; i < n; i++) {
    sum += i
  }
  return sum
}

/** Read and written in one place. */
export const bump = (i: i32): i32 => {
  GFX_PASS_SHADER_BYTES[i] += 1
  GFX_PASS_SHADER_BYTES[i] += 10
  return GFX_PASS_SHADER_BYTES[i]
}

const sumOf = (xs: Int32Array): i32 => {
  let sum = 0
  for (const x of xs) {
    sum += x
  }
  return sum
}

/** Lent to a function that never names it. */
export const lent = (): i32 => sumOf(GFX_PASS_SHADER_BYTES)

const peek = (i: i32): i32 => GFX_PASS_SHADER_BYTES[i]

/** Reads through a function that only reads, twice, with a write between. */
export const between = (i: i32): i32 => {
  const before = peek(i)
  GFX_PASS_SHADER_BYTES[i] = before + 5
  return before * 1000 + peek(i)
}

/** Writes both ends, so what lies between must come in first. */
export const ends = (): void => {
  GFX_PASS_WRITES[0] = 1
  GFX_PASS_WRITES[65535] = 2
}

/** A small function that names a large storage of the program's own. */
export const ownAt = (i: i32): i32 => own[i]

/** Two commands recorded by element, as a frame that draws twice does. */
export const record = (v: f64): f64 => {
  GFX_PASS_COMMANDS[0] = v
  GFX_PASS_COMMANDS[12] = v + 1
  GFX_PASS_COMMANDS[12] += 1
  return GFX_PASS_COMMANDS[12]
}

/** A uniform, which is touched by element like a command. */
export const recordUniform = (v: f32): void => {
  GFX_PASS_UNIFORMS[0] = v
}

/** Its middle, its end and its start: the hull widens upwards, then downwards. */
export const recordEnds = (): void => {
  GFX_PASS_COMMANDS[12288] = 3
  GFX_PASS_COMMANDS[24575] = 2
  GFX_PASS_COMMANDS[0] = 1
}

const total = (xs: Float64Array): f64 => {
  let sum: f64 = 0
  for (const x of xs) {
    sum += x
  }
  return sum
}

/** Lends the command array, so the whole of it is copied. */
export const lendCommands = (): f64 => total(GFX_PASS_COMMANDS)

/** Traps after a write, which the page sees as it does over one memory. */
export const trap = (i: i32): f32 => {
  GFX_PASS_SHADER_BYTES[1] = 77
  return GFX_PASS_WRITES[i]
}
