// expect: NL2610
// A template copies its operands, and is still taken for memory outside the region.
import { free, regionWith } from "nish:region"

class Doc {
  text: string
  constructor(text: string) {
    this.text = text
  }
}

export const main = (): i32 => {
  const typed = `let ${process.argv.length}`
  const r = regionWith(typed, (s) => new Doc(`${s}!`))
  free(r)
  return 0
}
