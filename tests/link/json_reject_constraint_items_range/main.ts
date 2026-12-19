// NL2897: a `minItems` above the `maxItems` leaves no array that passes.
import { JsonWriter } from "nish/json";
import { jsonEncode } from "nish/json-typed";

class Doc {
  static readonly json = { constraints: { ids: { minItems: 3, maxItems: 1 } } };
  ids: i32[] = [];
}

export const main = (): i32 => {
  const w = new JsonWriter(new Array<u8>(64), 0);
  jsonEncode(w, new Doc());
  return w.failed;
};
