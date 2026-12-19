// NL2896: a bound is a number literal, never a string.
import { JsonWriter } from "nish/json";
import { jsonEncode } from "nish/json-typed";

class Doc {
  static readonly json = { constraints: { age: { maximum: "9" } } };
  age: i32 = 0;
}

export const main = (): i32 => {
  const w = new JsonWriter(new Array<u8>(64), 0);
  jsonEncode(w, new Doc());
  return w.failed;
};
