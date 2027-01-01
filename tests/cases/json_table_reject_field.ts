// A field that typed JSON does not read is refused for a table in `jsonDecode`'s words.
import { JsonLimits } from "nish/json-tokenizer"
import { JsonDecoder, JsonTable, jsonDecodeTable } from "nish/json-typed"

class Box {
  values: Set<string>

  constructor() {
    this.values = new Set<string>()
  }
}

export const main = (): i32 => {
  const src: u8[] = []
  const d = new JsonDecoder(src, 0, 0, new JsonLimits())
  return jsonDecodeTable(d, new JsonTable<Box>())
}
