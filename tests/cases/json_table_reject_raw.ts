// `JsonRaw` is a class `jsonDecode` takes, and it has no fields for a record to hold.
import { JsonLimits } from "nish/json-tokenizer"
import { JsonDecoder, JsonRaw, JsonTable, jsonDecodeTable } from "nish/json-typed"

export const main = (): i32 => {
  const src: u8[] = []
  const d = new JsonDecoder(src, 0, 0, new JsonLimits())
  return jsonDecodeTable(d, new JsonTable<JsonRaw>())
}
