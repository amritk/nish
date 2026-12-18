// NL2883: a default assigned twice is not one statement a reset can stand for.
import { JsonWriter } from "nish/json";
import { jsonEncode } from "nish/json-typed";

class List {
  static readonly json = { optional: ["xs"] };
  xs: i32[];

  constructor() {
    this.xs = [];
    this.xs = [];
  }
}

export const main = (): i32 => {
  const w = new JsonWriter(new Array<u8>(64), 0);
  jsonEncode(w, new List());
  return w.failed;
};
