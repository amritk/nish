// `~` does not admit a write in its operand.
export const f = (xs: i32[], start: i32): i32 => {
  let k = start
  return xs[~(k = 1)] + k
}
