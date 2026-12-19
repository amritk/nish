// NL2883: a constructor that does more than assign defaults gives a new
// object a value (`[1]`) the reset of a missing key would not restore.
import { JsonWriter } from "nish/json";
import { jsonEncode } from "nish/json-typed";

class List {
  static readonly json = { optional: ["xs"] };
  xs: i32[];

  constructor() {
    this.xs = [];
    this.xs.push(1);
  }
}

export const main = (): i32 => {
  const w = new JsonWriter(new Array<u8>(64), 0);
  jsonEncode(w, new List());
  return w.failed;
};
