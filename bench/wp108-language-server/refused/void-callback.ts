// expect: NL2183
// The error is right that nothing comes out, and is reported inside std/region.ts instead of here.
import { enter, region } from "nish:region"

class Doc {
  uses: i32 = 0
}

const touch = (doc: Doc): void => {
  doc.uses = doc.uses + 1
}

export const main = (): i32 => {
  const r = region(() => new Doc())
  enter(r, touch)
  return 0
}
