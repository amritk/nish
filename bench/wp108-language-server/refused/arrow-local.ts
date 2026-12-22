// expect: NL0000
// NL2335 in docs/LANGUAGE.md, which --json reports with no code. An arrow given to a region reads no local: `at` has to be the one argument, or a field of it.
import { enter, region } from "nish:region"

class Doc {
  marks: i32 = 0
}

export const main = (): i32 => {
  const at = process.argv.length - 1
  const r = region(() => new Doc())
  return enter(r, (doc) => doc.marks + at)
}
