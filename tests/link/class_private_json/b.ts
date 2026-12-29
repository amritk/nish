import { JSON_DECODE_OK, jsonDecode } from "nish/json-typed"
import { decoderOf } from "./bytes"

class Row {
  scale: f64 = 0
  on: boolean = false
  id: i32 = 0
}

export const readB = (text: string): string => {
  const row = new Row()
  const decoder = decoderOf(text)
  jsonDecode(decoder, row)
  return decoder.failed === JSON_DECODE_OK ? `${row.scale}/${row.on}/${row.id}` : "b failed"
}
