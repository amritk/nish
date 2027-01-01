// The fields of a builder are the library's own, so a spread copies none of them.
import { builder } from "nish:string"

interface Raw {
  data: i64
  length: i32
  cap: i32
  cell: i64
}

export const main = (): i32 => {
  const out = builder()
  out.append("abc")
  const raw: Raw = { ...out }
  return raw.length
}
