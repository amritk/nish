// NL2884: a nested default is reset to what a new object holds, so its class
// may take no constructor arguments.
import { JsonWriter } from "nish/json";
import { jsonEncode } from "nish/json-typed";

class Inner {
  n: i32;

  constructor(n: i32) {
    this.n = n;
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
