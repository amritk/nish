// WP99 S8: the binding module. An exported C variable is C's own symbol under
// the importer's name for it, so nothing here defines it.
import { readStruct } from "nish:unsafe"

declare class Spot {
  x: i32
  y: i32
}
export declare const limit: i32
export declare let level: i32
export const setLevel = (n: i32): void => {
  level = n
}
declare const origin: Spot & CPtr
export declare function level_in_c(): i32

// A struct's layout stays in its module, so an importer gets the copy's fields.
export const originSum = (): i32 => {
  const at: Spot = readStruct(origin)
  return at.x * 10 + at.y
}
