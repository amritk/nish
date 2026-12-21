// NL2902: a coerced decode has no repair for an array element no variant
// reads, so a `coerce` class holds a union only as a `| null` field of its own.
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
  shapes: Shape[];
  constructor() {
    const none: Shape[] = [];
    this.shapes = none;
  }
}

export const main = (): i32 => {
  const b = new Box();
  return jsonDecode("{\"shapes\":[]}", b).ok ? 0 : 1;
};
