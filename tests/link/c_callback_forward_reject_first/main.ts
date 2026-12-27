// WP66 S6: a statement reports its first mistake, so the arrow the parameter
// `f` is bound to is not refused beside the count that is no number.
declare function cb_each(n: i32, f: (i: i32) => i32): i32

const each = (n: string, f: (i: i32) => i32): i32 => cb_each(n, f)

export const main = (): i32 => each("3", (i: i32): i32 => i * 2)
