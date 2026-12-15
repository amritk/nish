// NL2856: `Math.ctz64` counts the trailing zeros of a 64-bit integer, so a float is refused.
export const main = (): i32 => {
  const x: f64 = 1.5;
  return Math.ctz64(x);
};
