// WP66 S6: a forwarder's parameter type has to be the C function's own.
declare function cb_each(n: i32, f: (i: i32) => i32): i32

const each = (n: i32, f: (i: i64) => i32): i32 => cb_each(n, f)

const one = (i: i64): i32 => 1

export const main = (): i32 => each(3, one)
