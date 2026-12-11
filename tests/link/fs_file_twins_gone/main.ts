// The four file twins are gone: each answered `null` or a negative errno
// where its replacement answers a `Result`. A call to one is refused by
// name, and the message names the form that replaces it.
export const main = (): i32 => {
  const bytes: u8[] = [1, 2]
  readFileBytesSync("x")
  writeFileBytesSync("x", bytes)
  writeFileSyncMode("x", "a", 0o600)
  createFileExclusiveSync("x", "a", 0o600)
  return 0
}
