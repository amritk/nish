// A bitwise operator does not admit a write in its right operand.
export const f = (xs: i32[], start: i32): i32 => {
  let k = start
  return xs[3 & (k = 1)] + k
}
