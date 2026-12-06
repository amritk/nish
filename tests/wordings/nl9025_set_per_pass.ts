// NL9025: a `Set` built on every pass of a loop and dropped at its end
// allocates and grows a table from empty each time.
export const distinctPerPass = (xs: i32[]): i32 => {
  let n = 0;
  for (const x of xs) {
    const seen = new Set<i32>();
    seen.add(x);
    seen.add(x + 1);
    n += seen.size;
  }
  return n;
};
