// NL2873: `rest` names its field as a string literal, and `true` is not one.
import { JsonWriter } from "nish/json";
import { JsonRaw, jsonEncode } from "nish/json-typed";

class Doc {
  static readonly json = { rest: true };
  name: string = "";
  extra: Map<string, JsonRaw> = new Map<string, JsonRaw>();
}

export const main = (): i32 => {
  const w = new JsonWriter(new Array<u8>(16), 0);
  jsonEncode(w, new Doc());
  return w.failed;
};
