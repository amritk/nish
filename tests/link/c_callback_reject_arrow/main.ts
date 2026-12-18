// WP66 S6: an arrow is never a C callback, capture-free or not: C is given
// the address of a top-level function named at the call.
declare function cb_each(n: i32, f: (i: i32) => void): void

export const main = (): i32 => {
  cb_each(3, (i: i32): void => {})
  return 0
}
