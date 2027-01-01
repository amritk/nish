import { JSON_DECODE_OK, jsonDecode } from "nish/json-typed"
import { decoderOf } from "./bytes"

class Row {
  id: i32 = 0
  tag: string = ""
}

export const readA = (text: string): string => {
  const row = new Row()
  const decoder = decoderOf(text)
  jsonDecode(decoder, row)
  return decoder.failed === JSON_DECODE_OK ? `${row.id}/${row.tag}` : "a failed"
}
