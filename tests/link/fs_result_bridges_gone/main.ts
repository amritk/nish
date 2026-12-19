// The twelve `…Result` names are gone: each was a second name for a path,
// descriptor or stat builtin that answers the same `Result` under its own
// name. A call to one is refused by name, and the message names the call
// that replaces it and its answer. Each answer is checked and the read window
// is proved, so the seed, which still has the names, compiles this program.
export const main = (): i32 => {
  const buf: u8[] = [0, 0]
  if (renameSyncResult("a", "b").isErr()) return 1
  if (unlinkSyncResult("a").isErr()) return 2
  if (mkdirSyncResult("d").isErr()) return 3
  if (mkdirSyncModeResult("d", 0o700).isErr()) return 4
  if (readdirSyncResult("d").isErr()) return 5
  if (realpathSyncResult("d").isErr()) return 6
  if (fileOpenResult("a").isErr()) return 7
  if (fileReadAtResult(3, buf, 0, buf.length, toI64(0)).isErr()) return 8
  if (fileSizeResult(3).isErr()) return 9
  if (fileCloseResult(3).isErr()) return 10
  if (lstatOwnerModeSyncResult("a").isErr()) return 11
  if (statMtimeSyncResult("a").isErr()) return 12
  return 0
}
