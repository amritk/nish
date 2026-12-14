// The four descriptor bridges (#2889) on their own, so the same program runs
// natively and under `--profile wasi` (the `fileWasi` list in tests/run.js);
// `io_fd_bridges` also calls the stat bridges, which no wasm32 build has.
// Each `Ok` is held to its twin's answer on the same call, and a descriptor
// already closed is `Err` of EBADF (9) and a missing path of ENOENT (2) on
// every target: runtime-os.c's `nish_fs_err` gives Linux's numbers under WASI
// too, so one .out serves both builds.
const same = (what: string, ok: boolean): void => {
  console.log(`twin ${what}: ${ok ? "same" : "differs"}`);
};

const err = (what: string, ok: boolean, e: i32): void => {
  console.log(ok ? `${what}: ok` : `${what}: err ${e}`);
};

// Up to five bytes at position 7, read into the window `[2, 7)` of an
// eight-byte buffer through the bridge, as the text they spell.
const readMine = (fd: i32): Result<string, i32> => {
  const buf: u8[] = new Array<u8>(8);
  const r = fileReadAtResult(fd, buf, 2, 5, toI64(7));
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

// The same read through the twin, or `failed`.
const readTheirs = (fd: i32): string => {
  const buf: u8[] = new Array<u8>(8);
  const r = fileReadAt(fd, buf, 2, 5, toI64(7));
  if (r.isErr()) {
    return "failed";
  }
  const n = r.value;
  if (n < 0 || n > 5) {
    return "failed";
  }
  const end = 2 + n;
  if (end > buf.length) {
    return "failed";
  }
  return String.fromBytes(buf, 2, end);
};

export const main = (): i32 => {
  const file = "build/test/file_fd_bridges.txt";
  mkdirSync("build").isOk();
  mkdirSync("build/test").isOk();
  if (writeFileSync(file, "hello, file").isErr()) {
    return 1;
  }

  // Open: the bridge's `Ok` is a descriptor where the twin's is one, and
  // both read the same file.
  const opened = fileOpenResult(file);
  if (!opened.ok) {
    console.log(`open: err ${opened.error}`);
    return 1;
  }
  const fd = opened.value;
  const twinFd = fileOpen(file).unwrapOr(-1);
  same("open", fd >= 0 && twinFd >= 0 && fileSize(fd).unwrapOr(toI64(-1)) === fileSize(twinFd).unwrapOr(toI64(-2)));

  // Size: the bridge's `Ok` is the twin's size.
  const size = fileSizeResult(fd);
  same("size", size.ok && size.value === fileSize(fd).unwrapOr(toI64(-1)));
  console.log(size.ok ? `size: ${size.value}` : `size: err ${size.error}`);

  // Read: the bridge's bytes are the twin's at the same position.
  const read = readMine(fd);
  same("read", read.ok && read.value === readTheirs(twinFd));
  console.log(read.ok ? `read: "${read.value}"` : `read: err ${read.error}`);

  // Close: the bridge's `Ok` where the twin's is `Ok` too.
  const closed = fileCloseResult(fd);
  same("close", closed.ok && fileClose(twinFd).ok);

  // The descriptor is closed now: each descriptor call on it is EBADF.
  const again = fileCloseResult(fd);
  err("close again", again.ok, again.ok ? 0 : again.error);
  const sizeClosed = fileSizeResult(fd);
  err("size closed", sizeClosed.ok, sizeClosed.ok ? 0 : sizeClosed.error);
  const spare: u8[] = new Array<u8>(4);
  const readClosed = fileReadAtResult(fd, spare, 0, spare.length, toI64(0));
  err("read closed", readClosed.ok, readClosed.ok ? 0 : readClosed.error);
  const missing = fileOpenResult("build/test/file_fd_bridges.none");
  err("open missing", missing.ok, missing.ok ? 0 : missing.error);
  return 0;
};
