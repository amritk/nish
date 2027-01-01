// A builder's fields are a handle's, so it has no JSON of its own: write the
// string it answers.
import { builder } from "nish:string"
import { JsonWriter } from "nish/json"
import { jsonEncode } from "nish/json-typed"

export const main = (): i32 => {
  const out = builder()
  out.append("hi")
  const buf: u8[] = []
  const w = new JsonWriter(buf, 0)
  jsonEncode(w, out)
  return 0
}
