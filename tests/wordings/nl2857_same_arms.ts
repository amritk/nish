// NL2857: a conditional whose two arms are the same tests its condition for
// nothing.
const low = (n: i32): i32 => (n > 2 ? n & 1 : n & 1);

export const main = (): i32 => low(2);
