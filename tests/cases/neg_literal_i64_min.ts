// A negated `i64` literal at 2^53, the widest a double holds exactly, and its
// hex spelling: `-9223372036854775808` is `wide_literal_i64`'s. -2^53 here
// it folds to its constant rather than a `sub nsw i64 0, <literal>`, and the
// minimum is reached from it by a shift the language defines.
export const main = (): number => {
  const lo: i64 = -9007199254740992;
  const hex: i64 = -0x20000000000000;
  const min: i64 = lo << 10;
  console.log(`${lo} ${hex === lo} ${min} ${min + 1}`);
  return 0;
};
