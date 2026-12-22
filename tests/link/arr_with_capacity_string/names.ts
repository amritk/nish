import { withCapacity } from "nish/array"

/** A copy of `names` with room for `n`: `withCapacity` on a `string[]`. */
export const roomy = (names: string[], n: i32): string[] => withCapacity(names, n)
