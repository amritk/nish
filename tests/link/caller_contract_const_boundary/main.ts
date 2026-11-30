// Constant caller contracts one past their boundary (docs/LANGUAGE.md,
// "Contracts a call must meet"). Each of `below` to `differs` tests its
// parameter with one of `<`, `>`, `<=`, `>=`, `===` and `!==`, three written
// constant first, and its one call passes the first value that makes the test
// true, so the call always panics and is refused with NL2828, all six of them
// (`expected.json`). A fold loosened by one at any comparison drops one of
// those diagnostics. `atMostOk` to `notEnd` are the mirrored forms and the
// `=== -1` disequality proven: their calls make each test false, so none of
// them is refused.
const END: i32 = -1

const below = (n: i32): i32 => {
  if (n < 3) {
    panic("below: n is below 3")
  }
  return n
}

const above = (n: i32): i32 => {
  if (n > 9) {
    panic("above: n is above 9")
  }
  return n
}

const atMost = (n: i32): i32 => {
  if (7 >= n) {
    panic("atMost: n is at most 7")
  }
  return n
}

const atLeast = (n: i32): i32 => {
  if (16 <= n) {
    panic("atLeast: n is at least 16")
  }
  return n
}

const equals = (n: i32): i32 => {
  if (n === 5) {
    panic("equals: n is 5")
  }
  return n
}

const differs = (n: i32): i32 => {
  if (5 !== n) {
    panic("differs: n is not 5")
  }
  return n
}

const atMostOk = (n: i32): i32 => {
  if (7 >= n) {
    panic("atMostOk: n is at most 7")
  }
  return n
}

const atLeastOk = (n: i32): i32 => {
  if (16 <= n) {
    panic("atLeastOk: n is at least 16")
  }
  return n
}

const differsOk = (n: i32): i32 => {
  if (5 !== n) {
    panic("differsOk: n is not 5")
  }
  return n
}

const notEnd = (n: i32): i32 => {
  if (n === END) {
    panic("notEnd: n is the end marker")
  }
  return n
}

const last = (s: string): i32 => {
  const at = toI32(s.length) - 1
  if (at !== -1) {
    return notEnd(at)
  }
  return 0
}

export const main = (): i32 => {
  console.log(`${below(2)} ${above(10)} ${atMost(7)}`)
  console.log(`${atLeast(16)} ${equals(5)} ${differs(6)}`)
  console.log(`${atMostOk(8)} ${atLeastOk(15)} ${differsOk(5)} ${last("ab")}`)
  return 0
}
