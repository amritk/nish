// The private function that hands out a reference, and the export that uses it.
type Step = (n: i32) => i32

const flip = (n: i32): i32 => n ^ 1

const pick = (): Step => flip

export const flipped = (n: i32): i32 => pick()(n)
