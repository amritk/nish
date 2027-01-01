// NL2559 and NL2523 (#800): a union that names a refused variant is resolved again
// at every reference, and each refusal still prints once. `Both` and `Other` are
// each named three times; `tests/suite/cases.js` counts the errors.
enum Kind {
  A,
  B,
}

class First {
  readonly kind: Kind = Kind.A;
  x: i32 = 1;
}

class Second {
  readonly kind: Kind.B = Kind.B;
  y: i32 = 2;
}

class Bare {
  y: i32 = 2;
}

type Both = First | Second;
type Other = Bare | Second;

const one = (b: Both): i32 => 1;
const two = (b: Both): i32 => 2;
const three = (b: Other): i32 => 1;
const four = (b: Other): i32 => 2;

export const main = (): void => {
  const b: Both = new Second();
  const c: Other = new Second();
  console.log(one(b));
  console.log(three(c));
};
