// NL2888: an `i32` bound is an integer an `i32` holds, and 3000000000 is past its maximum.
import { JsonWriter } from "nish/json";
import { jsonEncode } from "nish/json-typed";

class Doc {
  static readonly json = { constraints: { n: { maximum: 3000000000 } } };
  n: i32 = 0;
}

export const main = (): i32 => {
  const w = new JsonWriter(new Array<u8>(64), 0);
  jsonEncode(w, new Doc());
  return w.failed;
};
