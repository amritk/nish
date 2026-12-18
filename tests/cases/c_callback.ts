// WP66 S6: a top-level function named at a call of a `declare function` is a
// C function pointer. C (`c_callback.c`) calls each one while the registering
// call runs: a void callback, ones that answer an `i32`, an `f64` and a
// `boolean`, a callback that registers another, and one handed a `CPtr`.
declare function cb_each(n: i32, f: (i: i32) => void): void
declare function cb_fold(n: i32, f: (acc: i32, i: i32) => i32): i32
declare function cb_scale(x: f64, f: (x: f64) => f64): f64
declare function cb_count(n: i32, keep: (i: i32) => boolean): i32
declare function cb_with_box(f: (box: CPtr | null) => i32): i32

// A void callback's effect is kept by C: a Nish module holds no mutable
// global for it to add into.
declare function cb_note(i: i32): void
declare function cb_noted(): i32
declare function cb_reset(): void

const visit = (i: i32): void => {
  cb_note(i)
};

const add = (acc: i32, i: i32): i32 => {
  return acc + i * i
};

const half = (x: f64): f64 => {
  return x / 2.0
};

const even = (i: i32): boolean => {
  return i % 2 === 0
};

const nested = (i: i32): void => {
  cb_each(i, visit)
};

const readBox = (box: CPtr | null): i32 => {
  return box === null ? -1 : 1
};

export const run = (): i32 => {
  cb_each(4, visit)
  console.log(`each: ${cb_noted()}`)
  console.log(`fold: ${cb_fold(4, add)}`)
  console.log(`scale: ${cb_scale(9.0, half)}`)
  console.log(`count: ${cb_count(10, even)}`)
  cb_reset()
  cb_each(4, nested)
  console.log(`nested: ${cb_noted()}`)
  console.log(`box: ${cb_with_box(readBox)}`)
  return 0
}
