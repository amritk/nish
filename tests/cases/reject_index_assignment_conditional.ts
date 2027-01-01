// A conditional index is refused as an index that writes is: the range proof
// does not read a conditional. Write `c ? xs[0] : xs[1]`.
export const f = (xs: i32[], start: i32): i32 => {
  let k = start
  return xs[k > 0 ? 0 : 1] + k
}
