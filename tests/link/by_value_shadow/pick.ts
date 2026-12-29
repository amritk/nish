type ByValue<T> = (x: T) => T

const applied = (f: ByValue<i32>, x: i32): i32 => f(x)

export const picked = (x: i32): i32 => applied((y: i32): i32 => y * 2, x)
