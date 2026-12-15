// NL2860: `Math.popcount32` counts the set bits of a 32-bit integer, so a 64-bit one is refused.
export const main = (): i32 => {
  const x: i64 = 1;
  return Math.popcount32(x);
};
