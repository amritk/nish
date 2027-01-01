// A builder's storage is the runtime's: outside `nish:string` only `length` and
// the methods exist, for a read, a write and a destructuring alike.
import { builder } from "nish:string"

export const main = (): i32 => {
  const b = builder()
  b.append("x")
  b.cap = 4
  const { data } = b
  return b.cell > data ? b.cap : b.length
}
