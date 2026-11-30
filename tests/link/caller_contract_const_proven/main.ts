// Caller contracts that test a parameter against a constant (docs/LANGUAGE.md,
// "Panic sites"). `deflate` panics on a level outside `[0, MAX_LEVEL]` and
// `window` on bits outside `[8, 15]`, each test a comparison of the parameter
// with a literal, `toI32` of one or a module `const`, and some written with
// the constant first. Every call proves each comparison false: with literals,
// with the module constant itself, with a variable a guard before the call
// bounded (`if (level > 9) { return 0 }`), and with `toI32` of a `u8` masked
// to a nibble. Neither callee is exported, so these calls are every route into
// them, and their `panic`s are listed as proven (`expected.panics`).
// `caller_contract_const_unproven` is a call nothing proves. `done.ts` is
// only the cross-module call every linked case makes.
import { done } from "./done"

const MAX_LEVEL: i32 = 9
const MIN_BITS: i32 = 8

const deflate = (level: i32): i32 => {
  if (level < 0 || level > MAX_LEVEL) {
    panic("deflate: the level is outside [0, 9]")
  }
  return level * 2
}

const window = (bits: i32): i32 => {
  if (MIN_BITS > bits || 15 < bits) {
    panic("window: the bits are outside [8, 15]")
  }
  if (bits <= toI32(7) || bits >= 16) {
    panic("window: unreachable past the first test")
  }
  return bits - 8
}

const guarded = (level: i32): i32 => {
  if (level < 0 || level > 9) {
    return 0
  }
  return deflate(level)
}

const nibble = (b: u8): i32 => window(toI32(b & 7) + 8)

export const main = (): i32 => {
  console.log(`${deflate(0)}`)
  console.log(`${deflate(MAX_LEVEL)}`)
  console.log(`${window(MIN_BITS)}`)
  console.log(`${window(15)}`)
  console.log(`${guarded(4)}`)
  console.log(`${guarded(12)}`)
  console.log(`${nibble(255)}`)
  console.log(done())
  return 0
}
