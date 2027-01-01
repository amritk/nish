import { JsonLimits } from "nish/json-tokenizer"
import { JsonDecoder } from "nish/json-typed"

export const decoderOf = (text: string): JsonDecoder => {
  const out = new Array<u8>(toI32(text.length))
  for (let i: i32 = 0; i < toI32(out.length) && i < toI32(text.length); i += 1) {
    out[i] = toU8(text.charCodeAt(i))
  }
  return new JsonDecoder(out, 0, toI32(out.length), new JsonLimits())
}
