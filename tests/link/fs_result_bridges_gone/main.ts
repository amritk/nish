// The twelve `…Result` names are gone: each was a second name for a path,
// descriptor or stat builtin that answers the same `Result` under its own
// name. A call to one is refused by name, and the message names the call
// that replaces it and its answer.
export const main = (): i32 => {
  const buf: u8[] = [0, 0]
  renameSyncResult("a", "b")
  unlinkSyncResult("a")
  mkdirSyncResult("d")
  mkdirSyncModeResult("d", 0o700)
  readdirSyncResult("d")
  realpathSyncResult("d")
  fileOpenResult("a")
  fileReadAtResult(3, buf, 0, 2, toI64(0))
  fileSizeResult(3)
  fileCloseResult(3)
  lstatOwnerModeSyncResult("a")
  statMtimeSyncResult("a")
  return 0
}
