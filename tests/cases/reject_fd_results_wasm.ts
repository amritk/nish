// #2889, #2981: the Result-shaped file builtins read files and stat paths, so
// a freestanding wasm32 build refuses each one: the four descriptor builtins
// because it has no file system (NL2718; `--profile wasi` reads through WASI),
// the two stat builtins because no wasm32 build reaches the operating system.
export const probe = (buf: u8[]): i32 => {
  const opened = fileOpen("data.bin");
  const read = fileReadAt(3, buf, 0, buf.length, toI64(0));
  const size = fileSize(3);
  const closed = fileClose(3);
  const owner = lstatOwnerModeSync("data.bin");
  const mtime = statMtimeSync("data.bin");
  return opened.ok && read.ok && size.ok && closed.ok && owner.ok && mtime.ok ? 0 : 1;
};
