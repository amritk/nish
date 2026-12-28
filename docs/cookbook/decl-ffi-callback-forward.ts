declare function visitEach(n: i32, visit: (i: i32) => i32): i32

const each = (n: i32, visit: (i: i32) => i32): i32 => visitEach(n, visit)

const odd = (i: i32): i32 => i & 1

export const main = (): i32 => each(3, odd)
