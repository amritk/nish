// NL2898: a pattern `regexCompile` refuses could never be tested.
import { JsonWriter } from "nish/json";
import { jsonEncode } from "nish/json-typed";

class Doc {
  static readonly json = { constraints: { name: { pattern: "(ab" } } };
  name: string = "";
}

export const main = (): i32 => {
  const w = new JsonWriter(new Array<u8>(64), 0);
  jsonEncode(w, new Doc());
  return w.failed;
};
