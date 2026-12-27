declare function cb_each(n: i32, f: (i: i32) => i32): i32

export const each = (n: i32, f: (i: i32) => i32): i32 => cb_each(n, f)
