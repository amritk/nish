// WP66 S6: a function parameter passed on to C is bound to the function the
// caller named, so an arrow given to the forwarder is refused as one written
// at the C call is. The forwarder is `./lib`'s and right as it stands, so the
// arrow is what the message points at.
import { each } from "./lib"

export const main = (): i32 => each(3, (i: i32): i32 => i * 2)
