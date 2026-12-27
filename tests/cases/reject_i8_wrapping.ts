// `wrappingAdd` is i32's and i64's: an i8 that must wrap is an i32 sum and `toI8`.
import { wrappingAdd } from "nish:unsafe"

export const f = (a: i8, b: i8): i8 => wrappingAdd(a, b)
