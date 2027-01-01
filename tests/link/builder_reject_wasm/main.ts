// `nish:string` is refused on wasm32: the module has no memory beside its arena.
import { builder } from "nish:string"

export const size = (): i32 => {
  const b = builder()
  b.append("x")
  return b.length
}
