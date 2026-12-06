// NL9027: a sort of the same array on every pass of a loop.
export const sortedGrowth = (xs: i32[]): i32 => {
  for (let i = 0; i < 3; i++) {
    xs.push(10 - i);
    xs.sort((a, b) => a - b);
  }
  return xs[0];
};
