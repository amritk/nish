// `xs[i] = (i = 0)` on a local: the store reads `i` before the value and checks
// after it, so a value that writes `i` once proved the new `i` and stored
// through the old one. An assignment is a statement (WP110 S2), so the shape is
// refused and the order of the two never matters.
const poke = (xs: i32[], start: i32): i32 => {
  let i = start;
  if (xs.length >= 1) {
    xs[i] = (i = 0);
  }
  return i;
};

export const main = (): number => {
  console.log(`${poke([1, 2, 3], 1000000)}`);
  return 0;
};
