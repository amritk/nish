// WP66 S6: a generic function has a body per instantiation and no one address
// for C to call, so it is never a C callback.
declare function cb_each(n: i32, f: (i: i32) => void): void

const visit = <T>(i: T): void => {};

export const main = (): i32 => {
  cb_each(3, visit)
  return 0
}
