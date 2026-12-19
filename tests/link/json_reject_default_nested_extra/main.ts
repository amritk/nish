// NL2884: a nested default whose constructor does more than assign defaults
// holds a value the reset of a missing key would not restore.
import { JsonWriter } from "nish/json";
import { jsonEncode } from "nish/json-typed";

class Inner {
  xs: i32[];

  constructor() {
    this.xs = [];
    this.xs.push(1);
  }
}

class Outer {
  static readonly json = { optional: ["inner"] };
  inner: Inner;

  constructor() {
    this.inner = new Inner();
  }
}

export const main = (): i32 => {
  const w = new JsonWriter(new Array<u8>(64), 0);
  jsonEncode(w, new Outer());
  return w.failed;
};
