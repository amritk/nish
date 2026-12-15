// NL2864: a decoder picks an unwrapped variant by the JSON kind of the value's
// first token, and an `i32` and an `f64` are both a number.
import { JsonLimits } from "nish/json-tokenizer";
import { JsonDecoder } from "nish/json-typed";
import { jsonDecodeUnion } from "nish/json-typed";

enum Kind {
  Int,
  Float,
}

class Int {
  static readonly json = { unwrap: "value" };
  readonly kind: Kind.Int = Kind.Int;
  value: i32 = 0;
}

class Float {
  static readonly json = { unwrap: "value" };
  readonly kind: Kind.Float = Kind.Float;
  value: f64 = 0;
}

const first = (): Int | Float => new Int();

export const main = (): i32 => {
  const d = new JsonDecoder(new Array<u8>(1), 0, 1, new JsonLimits());
  const prev: Int | Float = first();
  jsonDecodeUnion(d, prev);
  return d.failed;
};
