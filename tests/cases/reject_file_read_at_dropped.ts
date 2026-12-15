// `fileReadAt` answers a `Result<i32, i32>` (#2981): a call whose answer is dropped is
// refused, so a failed read cannot pass unread.
export const main = (): i32 => {
  const buf: u8[] = [0, 0, 0, 0];
  fileReadAt(3, buf, 0, 4, 0);
  return 0;
};
