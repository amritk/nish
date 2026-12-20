// NL2901: `coerce` is `true` or `false`; a coerced decode answers OK, so the
// class cannot also refuse an unknown key with `unknown`.
import { jsonDecode } from "nish/json-typed";

class User {
  static readonly json = { coerce: 1 };
  id: i32 = 0;
}

export const main = (): i32 => {
  const u = new User();
  return jsonDecode("{\"id\":1}", u).ok ? 0 : 1;
};
