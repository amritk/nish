// A path bridge answers a `Result`: one whose answer is dropped is refused,
// as `writeFileSync`'s is, so a failed `mkdir` cannot pass unread.
export const main = (): i32 => {
  mkdirSyncResult("build/test/reject_path_bridge_result_discarded.d");
  return 0;
};
