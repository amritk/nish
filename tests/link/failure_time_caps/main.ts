// WP67 S2: `e.withTime()` reads the wall clock, so the program's capability
// report names `clock`, witnessed through `std/failure.ts`'s `Date.now()`.
import { AppCode, stamp } from "./stamp.ts"

export const main = (): i32 => {
  const base = Failure.internal(AppCode.Load, "cannot load")
  const stamped = stamp(base)
  return stamped.timed && !base.timed ? 0 : 1
}
