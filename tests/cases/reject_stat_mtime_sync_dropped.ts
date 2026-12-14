// `statMtimeSync` answers a `Result<f64, i32>` (#2981): a call whose answer is dropped is
// refused, so a missing path cannot pass unread.
export const main = (): i32 => {
  statMtimeSync("build/test");
  return 0;
};
