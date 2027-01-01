// An array's `indexOf` takes one argument: a search from an offset in a
// `u8[]` is `indexOfByte(b, byte, from, to)` from `nish/bytes`, which clamps
// its window instead of taking JavaScript's `fromIndex`.
const f = (b: u8[]): i32 => {
  return b.indexOf(10, 2);
};
