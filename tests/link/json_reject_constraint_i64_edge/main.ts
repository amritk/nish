// NL2888: an `i64` bound stops at 2^63 - 1 in magnitude, so the type's own minimum is refused, and the message says why.
import { JsonWriter } from "nish/json";
import { jsonEncode } from "nish/json-typed";

class Doc {
  static readonly json = { constraints: { n: { minimum: -9223372036854775808 } } };
  n: i64 = 0;
}

export const main = (): i32 => {
  const w = new JsonWriter(new Array<u8>(64), 0);
  jsonEncode(w, new Doc());
  return w.failed;
};
