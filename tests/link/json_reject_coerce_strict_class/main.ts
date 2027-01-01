// NL2903: `jsonDecodeCoerce` repairs what it reads, so the class it decodes
// must say `coerce: true`; a strict class is decoded with `jsonDecode`.
import { JsonCoerceDecoder, jsonDecodeCoerce } from "nish/json-typed";
import { JsonLimits } from "nish/json-tokenizer";

class User {
  id: i32 = 0;
}

export const main = (): i32 => {
  const src: u8[] = [123, 125];
  const c = new JsonCoerceDecoder(src, 0, 2, new JsonLimits());
  return jsonDecodeCoerce(c, new User());
};
