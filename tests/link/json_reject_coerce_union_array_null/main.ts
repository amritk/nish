// NL2902: a nullable array of a union is still an array of one: a coerced
// decode holds a union only as a `| null` field of its own.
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
  shapes: Shape[] | null = null;
}

export const main = (): i32 => {
  const b = new Box();
  return jsonDecode("{\"shapes\":null}", b).ok ? 0 : 1;
};
