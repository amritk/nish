// `fileOpen` answers a `Result<i32, i32>` (#2981): a call whose answer is dropped is
// refused, so a failed open cannot pass unread.
export const main = (): i32 => {
  fileOpen("build/test/reject_file_open_dropped.txt");
  return 0;
};
