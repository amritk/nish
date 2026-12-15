// NL2867: `ref: true` on a class whose `ref` field is a plain `string`, so a
// schema with no `$ref` key has nothing to leave its field at.
import { JsonLimits } from "nish/json-tokenizer";
import { JsonDecoder, jsonDecode } from "nish/json-typed";

class Schema {
  static readonly json = { ref: true };
  ref: string = "";
  type: string = "";
}

export const main = (): i32 => {
  const src = new Array<u8>(2);
  const d = new JsonDecoder(src, 0, 2, new JsonLimits());
  jsonDecode(d, new Schema());
  return d.failed;
};
