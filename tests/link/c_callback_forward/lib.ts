// A library's half: C's function stays the library's own, and a program hands
// over a function through a parameter.
declare function cb_each(n: i32, f: (i: i32) => i32): i32

/** Calls `f` with 0 to n-1, from C, and adds up what it gives. */
export const each = (n: i32, f: (i: i32) => i32): i32 => cb_each(n, f)
