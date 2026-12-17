// WP51 stage 3: a capture-free arrow bound to a local is a function
// reference. It is lifted to a generated top-level function, and a call
// through the local goes through the place's dispatcher. An arrow and a
// top-level function stored into the same `let` share one set, so one
// dispatcher holds both.
type F = (x: i32) => i32;

const double = (x: i32): i32 => x * 2;

export const main = (): void => {
  const inc = (x: i32): i32 => x + 1;
  console.log(inc(1));
  // The place's type gives the parameter and the result.
  const sq: F = (x) => x * x;
  console.log(sq(5));
  let op: F = double;
  console.log(op(4));
  if (sq(2) > 3) {
    op = (x) => x - 10;
  }
  console.log(op(4));
  // An arrow called where it is written, and an arrow in a conditional.
  console.log(((x: i32): i32 => x * 7)(3));
  const pick: F = sq(1) > 0 ? (x) => x + 100 : double;
  console.log(pick(1));
  // A block body takes its result from the place's type.
  const clamp: F = (x) => {
    if (x > 9) {
      return 9;
    }
    return x;
  };
  console.log(clamp(12));
  console.log(clamp(4));
};
