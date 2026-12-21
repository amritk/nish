// A `u64` literal at or above 2^63 reaches the bounds prover's index, mask,
// divisor and comparison positions, where `parseIntegerLiteral` reads it
// below zero, which every `anyLiteral` caller takes as no literal (src/analysis/bounds.ts),
// so none of these sites may come out proven. `.panics` pins each verdict, not
// that guard: removing the guard leaves every verdict here as it is.
export const masked = (xs: i32[], x: u64): i32 => {
  const i = x & 9223372036854775808
  return xs[i]
}

export const below = (xs: i32[], x: u64): i32 => {
  if (x < 18446744073709551615) {
    return xs[x]
  }
  return -1
}

export const rem = (xs: i32[], x: u64): i32 => {
  const i = x % 18446744073709551615
  return xs[i]
}

// `i64`'s minimum as a lower bound proves nothing below zero, and its maximum
// as an upper bound leaves the proof the other tests give.
export const above = (xs: i32[], k: i64): i32 => {
  if (k > -9223372036854775808 && k < 3) {
    return xs[k]
  }
  return -1
}

export const within = (xs: i32[], k: i64): i32 => {
  if (xs.length >= 3 && k >= 0 && k < 3 && k < 9223372036854775807) {
    return xs[k]
  }
  return -1
}

export const main = (): number => {
  const xs: i32[] = [10, 20, 30]
  console.log(masked(xs, 7))
  console.log(below(xs, 1))
  console.log(rem(xs, 2))
  console.log(above(xs, 2))
  console.log(within(xs, 1))
  return 0
}
