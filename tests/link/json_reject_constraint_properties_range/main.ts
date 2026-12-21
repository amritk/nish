// NL2897: a `minProperties` above the `maxProperties` leaves no map that passes.
import { JsonWriter } from "nish/json";
import { jsonEncode } from "nish/json-typed";

class Doc {
  static readonly json = { constraints: { props: { minProperties: 3, maxProperties: 1 } } };
  props: Map<string, i32> = new Map<string, i32>();
}

export const main = (): i32 => {
  const w = new JsonWriter(new Array<u8>(64), 0);
  jsonEncode(w, new Doc());
  return w.failed;
};
