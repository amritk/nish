// WP66 S6: each call that passes a C callback is an `ffi-callback` panic
// site (the entry's thread and lifetime guard), never proven, so a
// `--deny-panics` build that reaches one is refused.
declare function cb_call(f: (i: i32) => void): void

const visit = (i: i32): void => {
  console.log(`visited ${i}`)
};

export const main = (): i32 => {
  cb_call(visit)
  return 0
}
