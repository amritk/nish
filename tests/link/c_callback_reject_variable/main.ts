// WP66 S6: a function reference held in a variable is a tag no C caller can
// use, so a C callback is the top-level function named at the call.
declare function cb_each(n: i32, f: (i: i32) => void): void

const visit = (i: i32): void => {};

export const main = (): i32 => {
  const f = visit
  cb_each(3, f)
  return 0
}
