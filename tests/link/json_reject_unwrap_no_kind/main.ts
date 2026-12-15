// NL2866: an unwrapped variant is picked by the JSON kind of its value, and a
// `string | null` field is two kinds.
import { JsonLimits } from "nish/json-tokenizer";
import { JsonDecoder } from "nish/json-typed";
import { jsonDecodeUnion } from "nish/json-typed";

enum Kind {
  Name,
  Count,
}

class Name {
  static readonly json = { unwrap: "name" };
  readonly kind: Kind.Name = Kind.Name;
  name: string | null = null;
}

class Count {
  static readonly json = { unwrap: "count" };
  readonly kind: Kind.Count = Kind.Count;
  count: i32 = 0;
}

const first = (): Name | Count => new Name();

export const main = (): i32 => {
  const d = new JsonDecoder(new Array<u8>(1), 0, 1, new JsonLimits());
  const prev: Name | Count = first();
  jsonDecodeUnion(d, prev);
  return d.failed;
};
