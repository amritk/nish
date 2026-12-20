// NL2903: jsonDecodeUnion refuses what no variant reads, so it does not
// decode a union of `coerce` classes.
import { JsonLimits } from "nish/json-tokenizer";
import { JsonDecoder, jsonDecodeUnion } from "nish/json-typed";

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

const decodeShape = (prev: Shape): Shape => {
  const src: u8[] = [123, 125];
  const d = new JsonDecoder(src, 0, 2, new JsonLimits());
  return jsonDecodeUnion(d, prev);
};

export const main = (): i32 => {
  const a = new A();
  return decodeShape(a) === a ? 0 : 1;
};
