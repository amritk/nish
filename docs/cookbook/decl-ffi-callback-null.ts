declare function visitEach(n: i32, visit: ((i: i32) => i32) | null): i32

export const main = (): i32 => visitEach(3, null)
