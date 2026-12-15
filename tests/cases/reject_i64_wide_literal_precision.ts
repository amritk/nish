// 2^63 spells `i64`'s minimum only under a minus: written bare it is one past
// the maximum, and one more than it does not fit even negated.
export const run = (): i64 => {
  const a: i64 = 9223372036854775808;
  const b: i64 = -9223372036854775809;
  return a + b;
};
