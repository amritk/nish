// NL2760: a nullable function reference held in a field, passed for a
// function parameter. A test narrows a variable, not a field, so the message
// names the `const` that narrows it.
type F = (x: i32) => i32;

const inc = (x: i32): i32 => x + 1;

const apply = (f: (x: i32) => i32, x: i32): i32 => f(x);

class Box {
  op: F | null = null;
}

export const main = (): i32 => {
  const b = new Box();
  b.op = inc;
  return apply(b.op, 2);
};
