// NL2859: `n % 2 === 1` on a signed integer is false for every negative odd
// `n`, since `-3 % 2` is `-1`.
const isOdd = (n: i32): boolean => n % 2 === 1;

export const main = (): i32 => (isOdd(-3) ? 0 : 1);
