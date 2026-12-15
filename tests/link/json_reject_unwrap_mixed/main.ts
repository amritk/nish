// NL2865: a decoder picks a union's variant either by the JSON kind of its
// value or by its tag key, so `Shape`, a tagged variant, cannot join an
// unwrapped one.
import { JsonLimits } from "nish/json-tokenizer";
import { JsonDecoder } from "nish/json-typed";
import { jsonDecodeUnion } from "nish/json-typed";

enum Kind {
  Name,
  Shape,
}

class Name {
  static readonly json = { unwrap: "name" };
  readonly kind: Kind.Name = Kind.Name;
  name: string = "";
}

class Shape {
  readonly kind: Kind.Shape = Kind.Shape;
  sides: i32 = 0;
}

const first = (): Name | Shape => new Name();

export const main = (): i32 => {
  const d = new JsonDecoder(new Array<u8>(1), 0, 1, new JsonLimits());
  const prev: Name | Shape = first();
  jsonDecodeUnion(d, prev);
  return d.failed;
};
