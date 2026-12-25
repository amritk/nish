// expect: NL2610
// So does `slice`, in a helper as much as in place.
import { free, regionWith } from "nish:region"

class Doc {
  text: string
  constructor(text: string) {
    this.text = text
  }
}

const copy = (s: string): string => s.slice(0, s.length)

export const main = (): i32 => {
  const typed = `let ${process.argv.length}`
  const r = regionWith(typed, (s) => new Doc(copy(s)))
  free(r)
  return 0
}
