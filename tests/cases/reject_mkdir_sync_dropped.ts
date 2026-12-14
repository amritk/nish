// `mkdirSync` answers a `Result<void, i32>` (#2981): a call whose answer is dropped is
// refused, so a failed mkdir cannot pass unread.
export const main = (): i32 => {
  mkdirSync("build/test/reject_mkdir_sync_dropped.d");
  return 0;
};
