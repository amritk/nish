// `new Builder()` outside `nish:string` would make a builder no scope frees.
import { Builder } from "nish:string"

export const main = (): i32 => {
  const b = new Builder()
  b.append("x")
  return b.length
}
