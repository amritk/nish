// An index that writes is refused: the range proof that removes a bounds check
// does not follow a write made while the index is evaluated.
export const f = (xs: i32[], start: i32): i32 => {
  let k = start
  return xs[k = 1] + k
}
