// NL2918: A `Builder` holds a handle to its bytes, so JSON has no form for one.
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
