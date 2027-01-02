// A class that does not say `coerce` has no repairs for the coerced table decoder to make.
import { JsonLimits } from "nish/json-tokenizer"
import { JsonCoerceDecoder, JsonTable, jsonDecodeTableCoerce } from "nish/json-typed"

class Note {
  n: i32 = 0
}

export const main = (): i32 => {
  const src: u8[] = []
  const c = new JsonCoerceDecoder(src, 0, 0, new JsonLimits())
  return jsonDecodeTableCoerce(c, new JsonTable<Note>())
}
