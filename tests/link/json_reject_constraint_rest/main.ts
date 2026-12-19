// NL2873: the rest field keeps the keys no field declares, and a decoding
// never checks a constraint on it, so `constraints` may not name it.
import { JsonWriter } from "nish/json";
import { JsonRaw, jsonEncode } from "nish/json-typed";

class Doc {
  static readonly json = { rest: "extra", constraints: { extra: { maxProperties: 1 } } };
  name: string = "";
  extra: Map<string, JsonRaw>;

  constructor() {
    this.extra = new Map<string, JsonRaw>();
  }
}

export const main = (): i32 => {
  const w = new JsonWriter(new Array<u8>(16), 0);
  jsonEncode(w, new Doc());
  return w.failed;
};
