// The same shape with the function that hands out the reference exported.
type Step = (n: i32) => i32

const twist = (n: i32): i32 => n ^ 2

export const choice = (): Step => twist

export const choose = (n: i32): i32 => choice()(n)
