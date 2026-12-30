// The literal takes the other operand's type from either side (#4504), so a
// fraction beside an `i32` is refused on the left as it is on the right.
const up = (n: i32): i32 => Math.max(0.5, n);

export const main = (): i32 => up(1);
