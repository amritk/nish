// Every call sits behind the comparison its callee opens with, and that is not
// what decides it: the callee's checks have to be held as its `contract` and
// the guard has to prove them (docs/LANGUAGE.md, "Panic sites"). `need`, and
// `longer` and `below` where `ofLocals` and `ofRange` call them, are accepted;
// each of the others is refused (NL2458), for the reason its declaration in
// `pkg_need` or its line here gives. So the message says a guard *can* remove
// the site, never that repeating the comparison does.
import { below, fits, longer, need, needAt, needValue, notFive, pick } from "pkg_need"

class Box {
  w: i32
  h: i32

  constructor(w: i32, h: i32) {
    this.w = w
    this.h = h
  }
}

const ofFields = (b: Box): i32 => {
  if (b.w < 0 || b.h < 0) {
    return 0
  }
  // A check on a field is not carried to the call.
  return longer(b.w, b.h)
}

const ofLocals = (b: Box): i32 => {
  const w = b.w
  const h = b.h
  if (w < 0 || h < 0) {
    return 0
  }
  return longer(w, h)
}

const ofRange = (xs: i32[], n: i32): i32 => (n >= 0 && n < toI32(xs.length) ? below(xs, n) : 0)

const ofUpper = (xs: i32[], n: i32): i32 => {
  if (n >= toI32(xs.length)) {
    return 0
  }
  // No lower bound, which `ofRange`'s guard gives.
  return below(xs, n)
}

const ofSum = (xs: i32[], n: i32): i32 => {
  if (toI64(n) + toI64(n) > toI64(xs.length)) {
    return 0
  }
  // The same, of a widened sum.
  return fits(xs, n, n)
}

const ofConstant = (n: i32): i32 => {
  if (n === 5) {
    return 0
  }
  // `!== C` leaves `n` a range that still holds 5.
  return notFive(n)
}

export const main = (): i32 => {
  const xs: i32[] = [4, 5]
  const n = parseInt("1")
  if (n < 0) {
    return 1
  }
  const b = new Box(n, n)
  console.log(ofFields(b))
  console.log(ofLocals(b))
  console.log(need(n))
  console.log(ofRange(xs, n))
  console.log(ofUpper(xs, n))
  console.log(ofSum(xs, n))
  console.log(ofConstant(n))
  console.log(pick(n, n))
  console.log(needValue(n))
  return needAt(n, xs, n)
}
