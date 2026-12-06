// `-3 % 2` is `-1`, so this odd test is false for every negative odd number
// (NL2859).
const isOdd = (n: i32): boolean => n % 2 === 1;

export const main = (): i32 => (isOdd(-3) ? 0 : 1);
