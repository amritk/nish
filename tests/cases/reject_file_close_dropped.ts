// `fileClose` answers a `Result<void, i32>` (#2981): a call whose answer is dropped is
// refused, so a failed close cannot pass unread.
export const main = (): i32 => {
  fileClose(3);
  return 0;
};
