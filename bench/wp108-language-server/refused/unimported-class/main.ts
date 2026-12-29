// expect: exit 70 emitter: unknown struct `Found`
// A call-site arrow whose parameter type is a class this module does not import. The compiler stops with an internal error.
import { ask } from "./files"

export const main = (): i32 =>
  ask((found) => {
    found.pos = 1
  }) - 1
