// `unlinkSync` answers a `Result<void, i32>` (#2981): a call whose answer is dropped is
// refused, so a failed unlink cannot pass unread.
export const main = (): i32 => {
  unlinkSync("build/test/reject_unlink_sync_dropped.txt");
  return 0;
};
