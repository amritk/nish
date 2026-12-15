// NL2864: `Boxed` unwraps a field whose class is itself unwrapped, so it is
// written as that class's `i32`, a number, the kind `Float` is written as too.
import { JsonLimits } from "nish/json-tokenizer";
import { JsonDecoder } from "nish/json-typed";
import { jsonDecodeUnion } from "nish/json-typed";

enum Kind {
  Int,
  Boxed,
  Float,
}

class Int {
  static readonly json = { unwrap: "value" };
  readonly kind: Kind.Int = Kind.Int;
  value: i32 = 0;
}

class Boxed {
  static readonly json = { unwrap: "inner" };
  readonly kind: Kind.Boxed = Kind.Boxed;
  inner: Int = new Int();
}

class Float {
  static readonly json = { unwrap: "value" };
  readonly kind: Kind.Float = Kind.Float;
  value: f64 = 0;
}

const first = (): Boxed | Float => new Boxed();

export const main = (): i32 => {
  const d = new JsonDecoder(new Array<u8>(1), 0, 1, new JsonLimits());
  const prev: Boxed | Float = first();
  jsonDecodeUnion(d, prev);
  return d.failed;
};
