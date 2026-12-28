// WP15 §2.4: an argument that rebinds the local an earlier argument read. What
// the state said about `i` at the call was then not about the value `pick` got,
// so the site carried nothing for `a`. An assignment is a statement (WP110 S2),
// so no argument can rebind a local and the call is refused.
const pick = (xs: i32[], a: i32, b: i32): i32 => xs[a] + b * 0;

export const main = (): number => {
  const xs = [1, 2, 3];
  let i = 50;
  console.log(`${pick(xs, 0, 0)}`);
  console.log(`${pick(xs, i, (i = 0))}`);
  return 0;
};
