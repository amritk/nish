// `realpathSync` answers a `Result<string, i32>` (#2981): a call whose answer is dropped is
// refused, so a missing path cannot pass unread.
export const main = (): i32 => {
  realpathSync("build/test");
  return 0;
};
