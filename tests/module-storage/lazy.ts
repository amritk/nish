// WP114 S7: a page call copies only the storage it touches. Each export is one
// row of the rules in docs/wp59-wasm-arena-memory.md, section 5.3, written so that
// a build which breaks the rule answers differently over two memories than over
// one. `tests/wasm-memories/lazy.mjs` drives it. Every storage but `small` is
// over the 4,096 bytes above which a storage is copied by its hull.
import { GFX_PASS_COMMANDS } from "nish/gfx/pass"

export const alone = new Int32Array(3000)
export const other = new Int32Array(3000)
export const wide = new Float64Array(10000)
export const small = new Int32Array(8)
/** 5,004 bytes: its end is not on a 4 KiB edge, and its neighbour is not the page's to read. */
export const odd = new Int32Array(1251)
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

/** Read and written in one place. */
export const bump = (i: i32): i32 => {
  alone[i]++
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

/** Fills storage no page may read, then writes `odd` to its last byte. */
export const edge = (): i32 => {
  for (let i = 0; i < secret.length; i++) {
    secret[i] = 0x5ec2e7
  }
  odd[1250] = 7
  return secret[0]
}

/** Two commands recorded by element, as a frame that draws twice does. */
export const record = (v: f64): f64 => {
  GFX_PASS_COMMANDS[0] = v
  GFX_PASS_COMMANDS[12] = v + 1
  GFX_PASS_COMMANDS[12] += 1
  return GFX_PASS_COMMANDS[12]
}

/** The ends of the command array, whose middle must come in with them. */
export const recordEnds = (): void => {
  GFX_PASS_COMMANDS[0] = 1
  GFX_PASS_COMMANDS[3071] = 2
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
