// NL2863: an unwrapped variant is one field's value alone, not an object, so
// it has no keys for a `rest` field to keep.
import { JsonWriter } from "nish/json";
import { JsonRaw, jsonEncode } from "nish/json-typed";

enum Kind {
  Named,
}

class Named {
  static readonly json = { unwrap: "name", rest: "extra" };
  readonly kind: Kind.Named = Kind.Named;
  name: string = "";
  extra: Map<string, JsonRaw> = new Map<string, JsonRaw>();
}

export const main = (): i32 => {
  const w = new JsonWriter(new Array<u8>(16), 0);
  jsonEncode(w, new Named());
  return w.failed;
};
