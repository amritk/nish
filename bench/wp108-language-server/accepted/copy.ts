// The copy a region takes: bytes, through a helper that answers a new string.
import { enter, regionWith } from "nish:region"

class Doc {
  text: string
  constructor(text: string) {
    this.text = text
  }
}

const copy = (b: u8[]): string => String.fromBytes(b, 0, b.length)

export const main = (): i32 => {
  const typed: u8[] = [108, 101, 116]
  const r = regionWith(typed, (b) => new Doc(copy(b)))
  return enter(r, (doc) => doc.text.length) - 3
}
