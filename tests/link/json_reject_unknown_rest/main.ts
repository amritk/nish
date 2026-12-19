// NL2885: a class with `rest` keeps every unknown key, so `unknown` has
// nothing to decide.
import { JsonWriter } from "nish/json";
import { JsonRaw, jsonEncode } from "nish/json-typed";

class Doc {
  static readonly json = { rest: "extra", unknown: "error" };
  name: string = "";
  extra: Map<string, JsonRaw> = new Map<string, JsonRaw>();
}

export const main = (): i32 => {
  const w = new JsonWriter(new Array<u8>(16), 0);
  jsonEncode(w, new Doc());
  return w.failed;
};
