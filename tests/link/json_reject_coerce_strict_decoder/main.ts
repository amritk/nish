// NL2903: `jsonDecode` reads through a strict `JsonDecoder`, which keeps no
// repair state, so a `coerce` class is decoded with `jsonDecodeCoerce`.
import { JsonDecoder, jsonDecode } from "nish/json-typed";
import { JsonLimits } from "nish/json-tokenizer";

class User {
  static readonly json = { coerce: true };
  id: i32 = 0;
}

export const main = (): i32 => {
  const src: u8[] = [123, 125];
  const d = new JsonDecoder(src, 0, 2, new JsonLimits());
  return jsonDecode(d, new User());
};
