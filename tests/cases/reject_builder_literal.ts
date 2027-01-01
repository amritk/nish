// A literal typed as a builder would be one no scope frees, so it is told to
// call `builder()`, not `new`, which is refused as well.
import { Builder, builder } from "nish:string"

export const main = (): i32 => {
  const out = builder()
  const copy: Builder = { ...out }
  return copy.length
}
