// NL2902: a coerced decode gives a field it cannot read the field's default,
// so a scalar field of a `coerce` class has an initializer.
import { jsonDecode } from "nish/json-typed";

class User {
  static readonly json = { coerce: true };
  id: i32;
  constructor() {
    this.id = 0;
  }
}

export const main = (): i32 => {
  const u = new User();
  return jsonDecode("{\"id\":\"7\"}", u).ok ? 0 : 1;
};
