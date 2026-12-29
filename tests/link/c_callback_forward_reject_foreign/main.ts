// WP66 S6: a `declare function` is no top-level function of this program, so
// it is refused as a callback through a forwarder too, by its own name.
declare function cb_each(n: i32, f: (i: i32) => i32): i32
declare function c_abs(i: i32): i32

const each = (n: i32, f: (i: i32) => i32): i32 => cb_each(n, f)

export const main = (): i32 => each(3, c_abs)
