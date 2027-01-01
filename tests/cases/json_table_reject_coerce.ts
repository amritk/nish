// A `coerce` class is repaired as it is read, so its table has a decoder of its own.
import { JsonLimits } from "nish/json-tokenizer"
import { JsonDecoder, JsonTable, jsonDecodeTable } from "nish/json-typed"

class Note {
  static readonly json = { coerce: true }
  n: i32 = 0
}

export const main = (): i32 => {
  const src: u8[] = []
  const d = new JsonDecoder(src, 0, 0, new JsonLimits())
  return jsonDecodeTable(d, new JsonTable<Note>())
}
