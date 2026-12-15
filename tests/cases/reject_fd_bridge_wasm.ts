// #2889: the Result-shaped bridges read files and stat paths like their twins,
// so a freestanding wasm32 build refuses each one: the four descriptor bridges
// because it has no file system (NL2718; `--profile wasi` reads through WASI),
// the two stat bridges because no wasm32 build reaches the operating system.
export const probe = (buf: u8[]): i32 => {
  const opened = fileOpenResult("data.bin");
  const read = fileReadAtResult(3, buf, 0, buf.length, toI64(0));
  const size = fileSizeResult(3);
  const closed = fileCloseResult(3);
  const owner = lstatOwnerModeSyncResult("data.bin");
  const mtime = statMtimeSyncResult("data.bin");
  return opened.ok && read.ok && size.ok && closed.ok && owner.ok && mtime.ok ? 0 : 1;
};
