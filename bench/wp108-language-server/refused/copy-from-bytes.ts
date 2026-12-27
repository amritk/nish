// expect: NL2610
// `String.fromBytes` in place is refused; behind a one-line helper it is the copy that works (accepted/copy.ts).
import { free, regionWith } from "nish:region"

class Doc {
  text: string
  constructor(text: string) {
    this.text = text
  }
}

export const main = (): i32 => {
  const typed: u8[] = [108, 101, 116]
  const r = regionWith(typed, (b) => new Doc(String.fromBytes(b, 0, b.length)))
  free(r)
  return 0
}
