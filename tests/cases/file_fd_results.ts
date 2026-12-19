// The four descriptor builtins (#2889, #2981) on their own, so the same
// program runs natively and under `--profile wasi` (the `fileWasi` list in
// tests/run.js); `io_fd_results` also calls the stat builtins, which no wasm32
// build has. A descriptor already closed is `Err` of EBADF (9) and a missing
// path of ENOENT (2) on every target: runtime-os.c's `nish_fs_err` gives
// Linux's numbers under WASI too, so one .out serves both builds.
const err = (what: string, ok: boolean, e: i32): void => {
  console.log(ok ? `${what}: ok` : `${what}: err ${e}`);
};

// Up to five bytes at position 7, read into the window `[2, 7)` of an
// eight-byte buffer, as the text they spell.
const readWindow = (fd: i32): Result<string, i32> => {
  const buf: u8[] = new Array<u8>(8);
  const r = fileReadAt(fd, buf, 2, 5, toI64(7));
  if (!r.ok) {
    return Err(r.error);
  }
  const n = r.value;
  if (n < 0 || n > 5) {
    return Err(-1);
  }
  const end = 2 + n;
  if (end > buf.length) {
    return Err(-1);
  }
  return Ok(String.fromBytes(buf, 2, end));
};

export const main = (): i32 => {
  const file = "build/test/file_fd_results.txt";
  mkdirSync("build").isOk();
  mkdirSync("build/test").isOk();
  if (writeFileSync(file, "hello, file").isErr()) {
    return 1;
  }

  const opened = fileOpen(file);
  if (!opened.ok) {
    console.log(`open: err ${opened.error}`);
    return 1;
  }
  const fd = opened.value;
  console.log(`open: ${fd >= 0 ? "a descriptor" : "negative"}`);

  const size = fileSize(fd);
  console.log(size.ok ? `size: ${size.value}` : `size: err ${size.error}`);

  const read = readWindow(fd);
  console.log(read.ok ? `read: "${read.value}"` : `read: err ${read.error}`);

  const closed = fileClose(fd);
  err("close", closed.ok, closed.ok ? 0 : closed.error);

  // The descriptor is closed now: each descriptor call on it is EBADF.
  const again = fileClose(fd);
  err("close again", again.ok, again.ok ? 0 : again.error);
  const sizeClosed = fileSize(fd);
  err("size closed", sizeClosed.ok, sizeClosed.ok ? 0 : sizeClosed.error);
  const spare: u8[] = new Array<u8>(4);
  const readClosed = fileReadAt(fd, spare, 0, spare.length, toI64(0));
  err("read closed", readClosed.ok, readClosed.ok ? 0 : readClosed.error);
  const missing = fileOpen("build/test/file_fd_results.none");
  err("open missing", missing.ok, missing.ok ? 0 : missing.error);
  return 0;
};
