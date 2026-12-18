// NL2883: a default assigned under a condition is not one value a missing key
// can reset to.
import { JsonWriter } from "nish/json";
import { jsonEncode } from "nish/json-typed";

class List {
  static readonly json = { optional: ["xs"] };
  xs: i32[];

  constructor() {
    if (true) {
      this.xs = [];
    } else {
      this.xs = [1];
    }
  }
}

export const main = (): i32 => {
  const w = new JsonWriter(new Array<u8>(64), 0);
  jsonEncode(w, new List());
  return w.failed;
};
