// A bitwise operator does not admit a write in its left operand.
export const f = (xs: i32[], start: i32): i32 => {
  let k = start
  return xs[(k = 1) & 3] + k
}
