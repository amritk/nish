// WP29 and WP66 S6: passing a function parameter on to C makes it no value: a
// forwarder may still not keep it.
declare function cb_each(n: i32, f: (i: i32) => i32): i32

const each = (n: i32, f: (i: i32) => i32): i32 => {
  const kept = f
  return cb_each(n, f)
}

const twice = (i: i32): i32 => i * 2

export const main = (): i32 => each(3, twice)
