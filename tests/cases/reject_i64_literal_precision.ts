// A literal is read from its digits, so one past 2^63 - 1 is refused for the
// range it leaves, not for a double the parser rounded it to.
export const run = (): i64 => {
  const big: i64 = 123456789012345678901;
  return big;
};
