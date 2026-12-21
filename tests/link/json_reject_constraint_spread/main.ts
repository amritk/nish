// A spread in `constraints` is refused: the checker reads only literal keys.
import { JsonWriter } from "nish/json";
import { jsonEncode } from "nish/json-typed";

const extra: i32 = 1;

class Doc {
  static readonly json = { constraints: { ...extra } };
  n: i32 = 0;
}

export const main = (): i32 => {
  const w = new JsonWriter(new Array<u8>(64), 0);
  jsonEncode(w, new Doc());
  return w.failed;
};
