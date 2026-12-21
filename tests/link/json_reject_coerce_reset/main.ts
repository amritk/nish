// NL2902: a class field of a `coerce` class takes its default by resetting
// its object in place, so the object's class builds with no arguments.
import { jsonDecode } from "nish/json-typed";

class Inner {
  static readonly json = { coerce: true };
  n: i32 = 0;
  constructor(n: i32) {
    this.n = n;
  }
}

class User {
  static readonly json = { coerce: true };
  id: i32 = 0;
  inner: Inner;
  constructor() {
    this.inner = new Inner(3);
  }
}

export const main = (): i32 => {
  const u = new User();
  return jsonDecode("{\"id\":1}", u).ok ? 0 : 1;
};
