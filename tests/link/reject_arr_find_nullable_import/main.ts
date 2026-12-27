// The element type is bound here and the `find` is written in the other module,
// which is where the error has to be reported.
import { C, first } from "./lib"

export const main = (): i32 => {
  const cs: (C | null)[] = [null]
  const none: C | null = new C(7)
  const c = first(cs, none)
  return c === null ? 1 : 0
}
