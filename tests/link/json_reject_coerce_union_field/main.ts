// NL2902: a union field that is not `| null` has no default a coerced
// decode can give it.
import { jsonDecode } from "nish/json-typed";

enum Kind {
  A,
  B,
}

class A {
  static readonly json = { coerce: true };
  readonly kind: Kind.A = Kind.A;
  n: i32 = 0;
}

class B {
  static readonly json = { coerce: true };
  readonly kind: Kind.B = Kind.B;
  s: string = "";
}

type Shape = A | B;

class Box {
  static readonly json = { coerce: true };
  shape: Shape;
  constructor() {
    this.shape = new A();
  }
}

export const main = (): i32 => {
  const b = new Box();
  return jsonDecode("{\"shape\":null}", b).ok ? 0 : 1;
};
