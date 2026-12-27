// WP99 S15: the header gives a handle class a typedef, `Conn`, which a function
// `Conn` in another module may not share.
import { openConn } from "./conn"

export const first = (): i32 => {
  using conn = openConn()
  return 1
}
export const Conn = (x: i32): i32 => x
export const main = (): i32 => first()
