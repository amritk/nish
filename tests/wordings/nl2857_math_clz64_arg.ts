// NL2857: `Math.clz64` counts the leading zeros of a 64-bit integer, so a 32-bit one is refused.
export const main = (): i32 => {
  const x: i32 = 1;
  return Math.clz64(x);
};
