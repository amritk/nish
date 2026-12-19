// NL2887: `uniqueItems` does not apply to an `f64[]`, whose equality NaN and -0 make unclear.
import { JsonWriter } from "nish/json";
import { jsonEncode } from "nish/json-typed";

class Doc {
  static readonly json = { constraints: { xs: { uniqueItems: true } } };
  xs: f64[] = [];
}

export const main = (): i32 => {
  const w = new JsonWriter(new Array<u8>(64), 0);
  jsonEncode(w, new Doc());
  return w.failed;
};
