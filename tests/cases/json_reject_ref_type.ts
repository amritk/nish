// Typed JSON's `ref` option: the field `ref` is a `string | null` (NL2867).
import { JsonLimits } from "nish/json-tokenizer";
import { JsonDecoder, jsonDecode } from "nish/json-typed";

class Schema {
  static readonly json = { ref: true };
  ref: string = "";
}

export const main = (): i32 => {
  const src = new Array<u8>(2);
  const d = new JsonDecoder(src, 0, 2, new JsonLimits());
  jsonDecode(d, new Schema());
  return d.failed;
};
