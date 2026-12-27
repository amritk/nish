// WP105 S1: a callback of `reduce` takes the accumulator, the element and its
// index. The array JavaScript passes fourth is the receiver.
export const main = (): i32 => {
  const xs: i32[] = [3, 1, 2];
  return xs.reduce((sum, x, i, all) => sum + x + all.length, 0);
};
