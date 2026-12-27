// expect: NL2609
// A reference to a declaration in another file's region: that region may be freed first.
import { enterWith, region } from "nish:region"

class Decl {
  pos: i32 = 7
}

class Doc {
  decl: Decl = new Decl()
}

class Ref {
  target: Decl | null = null
}

export const main = (): i32 => {
  const a = region(() => new Doc())
  return enterWith(a, new Ref(), (doc, ref): i32 => {
    ref.target = doc.decl
    return 0
  })
}
