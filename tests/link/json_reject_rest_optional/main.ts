// NL2873: the rest field is not a key of the object, so no other option may
// name it, and `optional` does.
import { JsonWriter } from "nish/json";
import { JsonRaw, jsonEncode } from "nish/json-typed";

class Doc {
  static readonly json = { rest: "extra", optional: ["extra"] };
  name: string = "";
  extra: Map<string, JsonRaw> = new Map<string, JsonRaw>();
}

export const main = (): i32 => {
  const w = new JsonWriter(new Array<u8>(16), 0);
  jsonEncode(w, new Doc());
  return w.failed;
};
