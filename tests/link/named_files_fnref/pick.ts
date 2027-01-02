// Not named on the command line: only this program gets the reference.
type Step = (n: i32) => i32

const flip = (n: i32): i32 => n ^ 1

export const pick = (): Step => flip
