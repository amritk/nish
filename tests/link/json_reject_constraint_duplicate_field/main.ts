// A field constrained twice is refused, not merged.
import { JsonWriter } from "nish/json";
import { jsonEncode } from "nish/json-typed";

class Doc {
  static readonly json = { constraints: { n: { minimum: 1 }, n: { maximum: 2 } } };
  n: i32 = 0;
}

export const main = (): i32 => {
  const w = new JsonWriter(new Array<u8>(64), 0);
  jsonEncode(w, new Doc());
  return w.failed;
};
