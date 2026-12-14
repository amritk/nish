// `fileSize` answers a `Result<i64, i32>` (#2981): a call whose answer is dropped is
// refused, so a failed fstat cannot pass unread.
export const main = (): i32 => {
  fileSize(3);
  return 0;
};
