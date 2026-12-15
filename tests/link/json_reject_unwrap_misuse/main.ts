// NL2863: an unwrapped variant is read and written as one field's value
// alone, so `unwrap` names the one field it has besides its tag, and `Named`
// has two.
import { JsonWriter } from "nish/json";
import { jsonEncode } from "nish/json-typed";

enum Kind {
  Named,
}

class Named {
  static readonly json = { unwrap: "name" };
  readonly kind: Kind.Named = Kind.Named;
  name: string = "";
  extra: i32 = 0;
}

export const main = (): i32 => {
  const w = new JsonWriter(new Array<u8>(16), 0);
  jsonEncode(w, new Named());
  return w.failed;
};
