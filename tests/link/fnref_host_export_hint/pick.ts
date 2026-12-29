// A function is named by itself.
type Step = (n: i32) => i32

const flip = (n: i32): i32 => n ^ 1

export const pick = (): Step => flip
