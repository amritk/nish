// WP93 S4: a closure carries its captures inline, so making one, keeping it in
// a local, a stack array or a stack object's field, returning it and calling
// it allocate nothing: the module calls no allocator (`tests/run.js`,
// "closure_no_alloc").
type Pick = (x: i32) => i32;

const atLeast = (k: i32): Pick => (x: i32): i32 => (x > k ? x : k);

const either = (a: i32, b: i32, low: boolean): Pick => (low ? atLeast(a) : atLeast(b));

class Stage {
  op: Pick;
  constructor(op: Pick) {
    this.op = op;
  }
}

export const main = (): i32 => {
  const base = 5;
  const name = "near";
  const near: Pick = (x: i32): i32 => (x < base ? base : x);
  const three = atLeast(3);
  const s = new Stage(either(10, 20, true));
  const ops: Pick[] = [three, near];
  console.log(`${name} ${near(2)} ${three(1)} ${three(7)} ${s.op(4)}`);
  let total = 0;
  for (const op of ops) {
    total = total + op(4);
  }
  console.log(`${total}`);
  return 0;
};
