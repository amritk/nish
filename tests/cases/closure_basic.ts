// WP93 S4: an arrow that captures, stored as a value, carries a copy of what it
// reads inline: in a local, a returned value, a class field, an array element
// and a Map value, and through a call of the dispatcher.
type Pick = (x: i32) => i32;

const atLeast = (k: i32): Pick => (x: i32): i32 => (x > k ? x : k);

class Stage {
  op: Pick;
  constructor(op: Pick) {
    this.op = op;
  }
}

const double = (x: i32): i32 => (x < 1000 && x > -1000 ? x * 2 : 0);

export const main = (): i32 => {
  const base = 5;
  const name = "pick";
  const near: Pick = (x: i32): i32 => (x < base ? base : x);
  const three = atLeast(3);
  const s = new Stage(atLeast(10));
  const ops: Pick[] = [three, near, double];
  const byName = new Map<string, Pick>();
  byName.set(name, near);
  console.log(`${three(1)} ${three(7)} ${near(2)} ${s.op(4)}`);
  for (const op of ops) {
    console.log(`${op(4)}`);
  }
  const got = byName.get(name);
  if (got !== undefined) {
    console.log(`${name} ${got(9)}`);
  }
  s.op = double;
  console.log(`${s.op(4)}`);
  return 0;
};
