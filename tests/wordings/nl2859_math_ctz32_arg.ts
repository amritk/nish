// NL2859: `Math.ctz32` counts the trailing zeros of a 32-bit integer, so a 64-bit one is refused.
export const main = (): i32 => {
  const x: i64 = 1;
  return Math.ctz32(x);
};
