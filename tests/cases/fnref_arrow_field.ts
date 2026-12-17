// WP51 stage 3: capture-free arrows stored in a field, an array element and
// an object literal's field, alongside top-level functions of the same type.
type F = (x: i32) => i32;

const neg = (x: i32): i32 => 0 - x;

class Op {
  run: F;
  constructor(run: F) {
    this.run = run;
  }
}

interface Pair {
  left: F;
  right: F;
}

export const main = (): void => {
  const op = new Op((x) => x * 3);
  console.log(op.run(5));
  op.run = neg;
  console.log(op.run(5));
  const fs: F[] = [neg, (x) => x + 1];
  fs.push((x: i32): i32 => x * 10);
  for (const f of fs) {
    console.log(f(2));
  }
  const p: Pair = { left: (x) => x - 1, right: neg };
  console.log(p.left(8));
  console.log(p.right(8));
};
