// The same holds for an `i64` and `!==`: this even test is true for every
// negative odd number (NL2859).
const isEven = (n: i64): boolean => n % 2 !== 1;

export const main = (): i32 => (isEven(toI64(-3)) ? 1 : 0);
