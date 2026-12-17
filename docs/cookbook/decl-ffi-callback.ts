declare function visitEach(n: i32, visit: (i: i32) => i32): i32

const odd = (i: i32): i32 => i & 1

export const main = (): i32 => visitEach(3, odd)
