// WP114 S7: a page call copies only the storage it touches. Each export is one
// row of the rules in docs/wp59-wasm-arena-memory.md, section 4.1, written so that
// a build which breaks the rule answers differently over two memories than over
// one. `tests/wasm-memories/lazy.mjs` drives it. Every storage but `small`,
// `level` and `secret` is over the 65,536 bytes above which one is copied by its
// hull.
import { GFX_PASS_COMMANDS, GFX_PASS_UNIFORMS } from "nish/gfx/pass"

export const alone = new Int32Array(20000)
export const other = new Int32Array(20000)
export const wide = new Float64Array(10000)
export const small = new Int32Array(8)
/** 65,536 bytes, the most that is still copied whole. */
export const level = new Float64Array(8192)
/** 70,540 bytes: its end is not on a 4 KiB edge, so its hull stops short of one. */
export const odd = new Int32Array(17635)
const secret = new Int32Array(2048)

/** Names no storage at all. */
export const nothing = (n: i32): i32 => n + 1

/** Names `other` alone. */
export const useOther = (i: i32): i32 => {
  other[i] = other[i] + 1
  return other[i]
}

/** Reads only a length, which is in the header. */
export const sizeOf = (): i32 => alone.length

/** Only reads, at an index that needs no check, so its touch is its one effect. */
export const first = (): i32 => alone[0]

/** Named in a branch alone. */
export const branch = (yes: boolean, i: i32): i32 => {
  if (yes) {
    return alone[i]
  }
  return -1
}

/** Named in a loop alone. */
export const loop = (n: i32): i32 => {
  let sum = 0
  for (let i = 0; i < n; i++) {
    if (i < alone.length) {
      sum += alone[i]
    }
  }
  return sum
}

/** Names a storage before the variables of its loop, whose allocas still come first. */
export const late = (n: i32): i32 => {
  alone[0] = 0
  let sum = 0
  for (let i = 0; i < n; i++) {
    sum += i
  }
  return sum
}

/** Read and written in one place. */
export const bump = (i: i32): i32 => {
  alone[i] += 1
  alone[i] += 10
  return alone[i]
}

const sumOf = (xs: Int32Array): i32 => {
  let sum = 0
  for (const x of xs) {
    sum += x
  }
  return sum
}

/** Lent to a function that never names it. */
export const lent = (): i32 => sumOf(alone)

const peek = (i: i32): i32 => alone[i]

/** Reads through a function that only reads, twice, with a write between. */
export const between = (i: i32): i32 => {
  const before = peek(i)
  alone[i] = before + 5
  return before * 1000 + peek(i)
}

/** Writes both ends, so what lies between must come in first. */
export const ends = (): void => {
  wide[0] = 1
  wide[9999] = 2
}

/**
 * Writes the first element of every other storage, then `odd` to its last byte.
 * A hull that ran past the end of `odd` would copy the page's bytes over what
 * follows it in memory 0, its own hull among them, and the page would never get
 * what was written to `odd`.
 */
export const edge = (): f64 => {
  alone[0] = 1
  other[0] = 2
  wide[0] = 4
  small[0] = 8
  secret[0] = 16
  odd[17634] = 7
  return toF64(alone[0]) + toF64(other[0]) + wide[0] + toF64(small[0]) + toF64(secret[0])
}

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
  GFX_PASS_COMMANDS[1536] = 3
  GFX_PASS_COMMANDS[3071] = 2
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
export const trap = (i: i32): i32 => {
  alone[1] = 77
  return other[i]
}
