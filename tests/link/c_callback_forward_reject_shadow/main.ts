// WP66 S6: an arrow that names a function parameter of the function it is
// written in captures it. That is so when a top-level function has the same
// name too: C must not be given that one in its place.
declare function cb_each(n: i32, f: (i: i32) => i32): i32

const f = (i: i32): i32 => 1000 + i

const run = (g: () => i32): i32 => g()

const each = (n: i32, f: (i: i32) => i32): i32 => run(() => cb_each(n, f))

const twice = (i: i32): i32 => i * 2

export const main = (): i32 => each(3, twice) + f(0)
