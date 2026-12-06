// NL9026: a copy of an array made on every pass of a loop that changes
// neither the copy nor the original.
export const firstSums = (xs: i32[]): i32 => {
  let n = 0;
  for (let i = 0; i < 3; i++) {
    const c = xs.slice();
    n += c[0] + xs.length;
  }
  return n;
};
