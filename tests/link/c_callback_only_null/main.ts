// WP99 S25: a call that lends C no function runs none, so `null` alone brings
// no panic with it: the `strict` file builds this under the no-panic default,
// which refuses a call that passes a function to the same parameter.
import { onlyNull } from "./visits"

export const main = (): i32 => {
  console.log(`visited ${onlyNull()}`)
  return 0
}
