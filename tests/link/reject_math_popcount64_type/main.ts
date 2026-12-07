// NL2858: `Math.popcount64` counts the set bits of a 64-bit integer, so a 32-bit one is refused.
export const main = (): i32 => {
  const x: i32 = 1;
  return Math.popcount64(x);
};
