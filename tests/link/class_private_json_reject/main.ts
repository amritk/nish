// WP57 S3d: one decoding reaches two private classes called `Row`, this
// module's and the one `Sheet` holds. Only the second takes a parameter, so a
// walk that kept the classes it had seen by source name would step over it and
// let the decoder make one without its constructor's argument.
import { JSON_DECODE_OK, jsonDecode } from "nish/json-typed"
import { Sheet } from "./b"
import { decoderOf } from "./bytes"

class Row {
  id: i32 = 0
}

class Both {
  own: Row[] = []
  sheet: Sheet = new Sheet()
}

export const main = (): i32 => {
  const both = new Both()
  const decoder = decoderOf("{\"own\":[{\"id\":3}],\"sheet\":{\"rows\":[{\"scale\":1.5}]}}")
  jsonDecode(decoder, both)
  return decoder.failed === JSON_DECODE_OK ? both.sheet.size() : 1
}
