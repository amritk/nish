// expect: NL2611
// The message of an error cannot come out as a string.
import { enter, region } from "nish:region"

class Doc {
  message: string = "x is never used"
}

export const main = (): i32 => {
  const r = region(() => new Doc())
  return enter(r, (doc) => doc.message).length === 0 ? 1 : 0
}
