// WP66 S6: one arrow given to a forwarder that makes two C calls is one
// mistake, reported once.
declare function cb_each(n: i32, f: (i: i32) => i32): i32

const both = (n: i32, f: (i: i32) => i32): i32 => {
  const first = cb_each(n, f)
  return first + cb_each(n + 1, f)
}

export const main = (): i32 => both(3, (i: i32): i32 => i * 2)
