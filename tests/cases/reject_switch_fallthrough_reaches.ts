// Writing the `break` the first clause lacks would let an `A` reach the `return`,
// so `s` is read there as `A | B` and its `y` is refused in the same compile
// rather than only once the `break` is there.
enum Kind {
  A,
  B,
  C,
}

class A {
  readonly kind: Kind.A = Kind.A;
  x: i32;
  constructor(x: i32) {
    this.x = x;
  }
}

class B {
  readonly kind: Kind.B = Kind.B;
  y: i32;
  constructor(y: i32) {
    this.y = y;
  }
}

class C {
  readonly kind: Kind.C = Kind.C;
}

type Shape = A | B | C;

const size = (s: Shape): i32 => {
  let n: i32 = 0;
  switch (s.kind) {
    case Kind.A:
      n = s.x;
    case Kind.B:
      n = s.y;
      break;
    default:
      return 0;
  }
  return n + s.y;
};

export const test = (): number => size(new B(3));
