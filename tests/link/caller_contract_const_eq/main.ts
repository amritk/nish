// Caller contracts that test a parameter for equality with a constant
// (docs/LANGUAGE.md, "Panic sites"). `pick` panics on 0 and on `RESERVED`,
// and `only` on any kind but 2. A call to `pick` passes the module constant
// `FIRST`, the literal 4, or a value a guard holds to `[1, 2]`; a call to
// `only` passes exactly 2, as a literal or `toI32` of one. `divide` panics
// on 0, and `share` proves its call with `if (by === 0) { return 0 }`, which
// bounds nothing but keeps `by` off 0. Every route into all three is one of
// these calls, so their `panic`s are listed as proven (`expected.panics`).
// `done.ts` is only the cross-module call every linked case makes.
import { done } from "./done"

const RESERVED: i32 = 3
const FIRST: i32 = 1

const pick = (kind: i32): i32 => {
  if (kind === RESERVED || 0 === kind) {
    panic("pick: kind 0 and kind 3 are reserved")
  }
  return kind
}

const only = (kind: i32): i32 => {
  if (kind !== 2) {
    panic("only: the kind must be 2")
  }
  return kind
}

const small = (kind: i32): i32 => {
  if (kind < 1 || kind > 2) {
    return 0
  }
  return pick(kind)
}

const divide = (total: i32, by: i32): i32 => {
  if (by === 0) {
    panic("divide: by zero")
  }
  return by === -1 ? 0 : total / by
}

const share = (total: i32, by: i32): i32 => {
  if (by === 0) {
    return 0
  }
  return divide(total, by)
}

export const main = (): i32 => {
  console.log(`${pick(FIRST)}`)
  console.log(`${pick(4)}`)
  console.log(`${small(2)}`)
  console.log(`${only(2)}`)
  console.log(`${only(toI32(2))}`)
  console.log(`${share(12, 4)}`)
  console.log(done())
  return 0
}
