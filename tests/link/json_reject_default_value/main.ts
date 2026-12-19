// NL2883: an optional field's default is what its constructor assigns, and
// only `[]`, `new Map()` or `new C()` with no arguments can be reset in
// place, so a string assigned there is refused: it needs an initializer.
import { JsonWriter } from "nish/json";
import { jsonEncode } from "nish/json-typed";

class User {
  static readonly json = { optional: ["name"] };
  id: i32 = 0;
  name: string;

  constructor() {
    this.name = "";
  }
}

export const main = (): i32 => {
  const w = new JsonWriter(new Array<u8>(64), 0);
  jsonEncode(w, new User());
  return w.failed;
};
