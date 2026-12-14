// `renameSync` answers a `Result<void, i32>` (#2981): a call whose answer is dropped is
// refused, so a failed rename cannot pass unread.
export const main = (): i32 => {
  renameSync("build/test/reject_rename_sync_dropped.a", "build/test/reject_rename_sync_dropped.b");
  return 0;
};
