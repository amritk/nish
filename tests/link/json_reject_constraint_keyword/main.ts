// NL2894: a keyword that is not one of JSON Schema's validation keywords the option knows.
import { JsonWriter } from "nish/json";
import { jsonEncode } from "nish/json-typed";

class Doc {
  static readonly json = { constraints: { name: { minLen: 1 } } };
  name: string = "";
}

export const main = (): i32 => {
  const w = new JsonWriter(new Array<u8>(64), 0);
  jsonEncode(w, new Doc());
  return w.failed;
};
