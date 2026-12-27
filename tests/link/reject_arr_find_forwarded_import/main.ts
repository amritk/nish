// The arrow is written here and handed to a `find` in another module, which sees
// only the parameter it arrives through.
import { P, search } from "./lib"

export const main = (): i32 => {
  const ps: P[] = [{ x: 1 }]
  return search(ps, (p) => {
    ps[0] = { x: 9 }
    return p.x === 9
  })
}
