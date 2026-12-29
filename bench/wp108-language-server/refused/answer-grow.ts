// expect: NL2615
// Nor can it be pushed to a list outside: a reply has a fixed size while a region is entered.
import { enterWith, region } from "nish:region"

class Doc {
  message: string = "x is never used"
}

export const main = (): i32 => {
  const r = region(() => new Doc())
  const reply: u8[] = []
  return enterWith(r, reply, (doc, out): i32 => {
    out.push(toU8(doc.message.charCodeAt(0)))
    return 0
  })
}
