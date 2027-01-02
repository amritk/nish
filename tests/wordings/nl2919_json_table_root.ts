// NL2919: A table names one row of a class with fields as its root, so a raw value, a number or a tagged union has no row to be.
import { JsonLimits } from "nish/json-tokenizer"
import { JsonDecoder, JsonRaw, JsonTable, jsonDecodeTable } from "nish/json-typed"

export const main = (): i32 => {
  const src: u8[] = []
  const d = new JsonDecoder(src, 0, 0, new JsonLimits())
  return jsonDecodeTable(d, new JsonTable<JsonRaw>())
}
