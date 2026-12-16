// NL2873: the rest field keeps each key's value verbatim, so it is a
// `Map<string, JsonRaw>`, and a `Map<string, string>` would decode the values.
import { JsonWriter } from "nish/json";
import { jsonEncode } from "nish/json-typed";

class Doc {
  static readonly json = { rest: "extra" };
  name: string = "";
  extra: Map<string, string>;

  constructor() {
    this.extra = new Map<string, string>();
  }
}

export const main = (): i32 => {
  const w = new JsonWriter(new Array<u8>(16), 0);
  jsonEncode(w, new Doc());
  return w.failed;
};
