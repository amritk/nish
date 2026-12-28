// WP51 stage 2: a reference local passed for a function parameter is read
// once every argument has run, so a later argument that assigns it would
// change which function the callee sees; JavaScript reads it first. The arrow
// is the form left: an assignment is a statement, so only a body holds one.
type F = (x: i32) => i32;
const sq = (x: i32): i32 => x * x;
const plus1 = (x: i32): i32 => x + 1;
const apply = (f: (x: i32) => i32, before: () => void): i32 => {
  before();
  return f(1);
};
export const main = (): i32 => {
  let r: F = sq;
  return apply(r, () => {
    r = plus1;
  });
};
