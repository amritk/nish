// #386: the packed owner and mode is an i64 in either number mode, since the
// owner alone fills 32 bits; an i32 cannot hold it. The answer is a
// `Result<i64, i32>`, so its `Ok` payload is what is held to that.
export const test = (): number => {
  const om: i32 = lstatOwnerModeSync("x").unwrapOr(toI64(0));
  return 0;
};
