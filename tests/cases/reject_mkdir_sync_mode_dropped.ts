// `mkdirSyncMode` answers a `Result<void, i32>` (#2981): a call whose answer is dropped is
// refused, so an existing directory cannot pass unread.
export const main = (): i32 => {
  mkdirSyncMode("build/test/reject_mkdir_sync_mode_dropped.d", 448);
  return 0;
};
