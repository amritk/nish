// The forms of `main.ts`'s header, one function each, imported so the case
// links across modules. Each bounds its operand with a guard in its own body,
// so the form is proved for every value the guard lets through and no
// caller's constant helps.

// `dividedRange`: a quotient by a divisor of at least two is at least half the
// least `i64`, so stepping it down one cannot overflow.
export const quotientLess = (a: i64, d: i64): i64 => {
  if (d < 2 || d > 1000000000) {
    return 0
  }
  return a / d - 1
}

// `dividedRange`: a remainder is below its divisor's top, so one more fits.
export const remainderMore = (a: i64, d: i64): i64 => {
  if (d < 2 || d > 1000000000) {
    return 0
  }
  return (a % d) + 1
}

// `rangeVar`: a `const` keeps its initialiser's range for the line that reads it.
export const floorDiv = (a: i64, d: i64): i64 => {
  if (d < 2 || d > 1000000000) {
    return 0
  }
  const q: i64 = a / d
  return a % d < 0 ? q - 1 : q
}

// The conditional hull: either arm is below 101, so one more fits in an `i32`.
export const pickMore = (flag: boolean, a: i32): i32 => {
  if (a < 0 || a > 100) {
    return 0
  }
  const n: i32 = flag ? a : 7
  return n + 1
}

// A literal divisor wider than an `i32` is neither zero nor `-1`.
export const minutes = (nanos: i64): i64 => nanos / 60000000000

// `xs.length === 0` false is a length of at least one.
export const firstOr = (xs: i64[]): i64 => (xs.length === 0 ? -1 : xs[0])

// `xs[xs.length - 1]` under a length of at least one.
export const lastOr = (xs: i64[]): i64 => (xs.length > 0 ? xs[xs.length - 1] : -1)
