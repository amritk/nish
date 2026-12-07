// An unsigned context reads its digits too, and past 2^64 - 1 the literal
// does not fit.
export const run = (): u64 => {
  const big: u64 = 123456789012345678901;
  return big;
};
