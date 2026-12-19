// NL2889: bounds are ordered exactly, not as doubles: 2^53 + 1 and 2^53
// are one double, and as `i64` bounds the lower one is still the larger.
import { JsonWriter } from "nish/json";
import { jsonEncode } from "nish/json-typed";

class Doc {
  static readonly json = { constraints: { id: { minimum: 9007199254740993, maximum: 9007199254740992 } } };
  id: i64 = 0;
}

export const main = (): i32 => {
  const w = new JsonWriter(new Array<u8>(64), 0);
  jsonEncode(w, new Doc());
  return w.failed;
};
