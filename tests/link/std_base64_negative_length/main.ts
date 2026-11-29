// `nish/base64`: a negative byte count, and one whose encoding would pass
// 2^31 - 1 characters, have no encoded length and answer -1. Without the
// check -1 would answer 0, and 1,610,612,734 would overflow the multiply.
import { base64EncodedLength } from "nish/base64"

export const main = (): i32 => {
  console.log(`${base64EncodedLength(3)}`)
  console.log(`${base64EncodedLength(-1)}`)
  console.log(`${base64EncodedLength(1610612733)}`)
  console.log(`${base64EncodedLength(1610612734)}`)
  return 0
}
