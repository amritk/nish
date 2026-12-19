// Typed JSON's `constraints` option: each keyword is checked right after its
// field is read, and only when the read succeeded. A `minimum` is one
// `fcmp ult` against the bound (so a NaN fails it) and, on failure, a call to
// `constraintFailed` with the keyword's number (1) and the value's offset,
// which makes the decode answer JSON_DECODE_CONSTRAINT (-27); a `maxLength`
// is one call to `checkLength`. A class with no `constraints` keeps the
// listing it had before.
import { JsonDecoder, jsonDecode } from "nish/json-typed"

class Reading {
  static readonly json = { constraints: { celsius: { minimum: -40.5 }, label: { maxLength: 16 } } }
  celsius: f64 = 0
  label: string = ""
}

export const valid = (d: JsonDecoder): boolean => {
  const r = new Reading()
  return jsonDecode(d, r) === 0
}
