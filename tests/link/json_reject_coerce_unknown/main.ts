// NL2901: a coerced decode answers OK and ignores an unknown key, so a
// `coerce` class does not also say what an unknown key does with `unknown`.
import { jsonDecode } from "nish/json-typed";

class User {
  static readonly json = { coerce: true, unknown: "error" };
  id: i32 = 0;
}

export const main = (): i32 => {
  const u = new User();
  return jsonDecode("{\"id\":1}", u).ok ? 0 : 1;
};
