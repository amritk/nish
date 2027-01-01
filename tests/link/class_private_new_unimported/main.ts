// `new C()` finds a class this module reaches without importing it, by the name
// it was exported under. Neither `./a`'s `Node` nor `./b`'s is exported and both
// are reached here, so `new Node()` is refused rather than answered with one of
// them (WP57 S3d).
import { makeA } from "./a"
import { makeB } from "./b"

export const main = (): i32 => {
  const a = makeA()
  const b = makeB()
  const which = new Node()
  return a.a + toI32(b.b.length)
}
