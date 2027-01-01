// An alias of a number named `ByValue`, in a C signature: the C function takes
// and returns the number.
type ByValue = i32

declare function abs(x: ByValue): ByValue

export const distance = (from: i32, to: i32): i32 => abs(to - from)
