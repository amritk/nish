// `lstatOwnerModeSync` answers a `Result<i64, i32>` (#2981): a call whose answer is dropped is
// refused, so a missing path cannot pass unread.
export const main = (): i32 => {
  lstatOwnerModeSync("build/test");
  return 0;
};
