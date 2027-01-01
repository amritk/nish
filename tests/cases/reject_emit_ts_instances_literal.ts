// NL4013: `reduce`'s start value is written `0` for `i32[]` and `0n` for
// `i64[]`, and a generic is written once.
const count = <T>(xs: T[]): void => {
  xs.reduce((a, x, i) => a + 1, 0);
};

export const main = (): i32 => {
  const small: i32[] = [1];
  const big: i64[] = [];
  count(small);
  count(big);
  return 0;
};
