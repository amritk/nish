// WP105 S1: `reduce` with no first value starts from element 0 under Node and
// throws on an empty array, so it is refused, with the callback written either
// way.
const add = (sum: i32, x: i32): i32 => sum + x;

export const main = (): i32 => {
  const xs: i32[] = [3, 1, 2];
  const written = xs.reduce((sum, x) => sum + x);
  return written + xs.reduce(add);
};
