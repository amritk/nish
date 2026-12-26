// The arrow is written here and handed to a `find` in another module: its body
// is read as written, not by the types this module's numbering gives it.
import { P, search } from "./lib"

export const main = (): i32 => {
  const ps: P[] = [{ x: 1 }]
  return search(ps, (p) => {
    ps[0] = { x: 9 }
    return p.x === 9
  })
}
