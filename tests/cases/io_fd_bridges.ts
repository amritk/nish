// The descriptor and stat bridges (#2889): `fileOpenResult`,
// `fileReadAtResult`, `fileSizeResult`, `fileCloseResult`,
// `lstatOwnerModeSyncResult` and `statMtimeSyncResult` answer their twins'
// calls as a `Result` whose `Err` is the positive errno. Each is reached once
// for `Ok` and once for `Err`, and the `Err` numbers are Linux's: 2 ENOENT,
// 9 EBADF, 20 ENOTDIR, 21 EISDIR, 22 EINVAL. A descriptor already closed is
// `Err(9)`, and each `Err` is its twin's failure on the same call (the
// "twin" rows, which print `differs` otherwise).
//
// The mtime and the owner are properties of the machine, so their shapes are
// pinned rather than their values, as `os_mtime` and `owner_checks` do.
const err = (what: string, ok: boolean, e: i32): void => {
  console.log(ok ? `${what}: ok` : `${what}: err ${e}`);
};

const same = (what: string, ok: boolean): void => {
  console.log(`twin ${what}: ${ok ? "same" : "differs"}`);
};

// A twin's failure, the errno negated; in `i64`, where every `i32` negates.
const negated = (e: i32): i64 => toI64(0) - toI64(e);

// Up to five bytes from `pos`, read into the middle of an eight-byte window,
// as the text they spell.
const readAt = (fd: i32, pos: i64): Result<string, i32> => {
  const buf: u8[] = new Array<u8>(8);
  const r = fileReadAtResult(fd, buf, 2, 5, pos);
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
  const dir = "build/test/io_fd_bridges.d";
  spawnSync(["rm", "-rf", dir]);
  mkdirSync("build");
  mkdirSync("build/test");
  mkdirSync(dir);
  const file = `${dir}/a.txt`;
  if (writeFileSync(file, "hello, file").isErr()) {
    return 1;
  }

  const opened = fileOpenResult(file);
  if (!opened.ok) {
    console.log(`open: err ${opened.error}`);
    return 1;
  }
  const fd = opened.value;
  console.log(`open: ${fd >= 0 ? "a descriptor" : "negative"}`);
  const missing = fileOpenResult(`${dir}/no.txt`);
  err("open missing", missing.ok, missing.ok ? 0 : missing.error);
  const isDir = fileOpenResult(dir);
  err("open a directory", isDir.ok, isDir.ok ? 0 : isDir.error);
  const nul = fileOpenResult(`${file}${String.fromCharCode(0)}x`);
  err("open with a NUL", nul.ok, nul.ok ? 0 : nul.error);

  const size = fileSizeResult(fd);
  console.log(size.ok ? `size: ${size.value === toI64(11)}` : `size: err ${size.error}`);

  const read = readAt(fd, toI64(6));
  console.log(read.ok ? `read: "${read.value}"` : `read: err ${read.error}`);
  const end = readAt(fd, toI64(11));
  console.log(end.ok ? `read at the end: "${end.value}"` : `read at the end: err ${end.error}`);
  const before = readAt(fd, toI64(-1));
  err("read before the start", before.ok, before.ok ? 0 : before.error);

  const closed = fileCloseResult(fd);
  err("close", closed.ok, closed.ok ? 0 : closed.error);
  // The descriptor is closed now: every call on it is EBADF.
  const again = fileCloseResult(fd);
  err("close again", again.ok, again.ok ? 0 : again.error);
  const sizeClosed = fileSizeResult(fd);
  err("size closed", sizeClosed.ok, sizeClosed.ok ? 0 : sizeClosed.error);
  const readClosed = readAt(fd, toI64(0));
  err("read closed", readClosed.ok, readClosed.ok ? 0 : readClosed.error);

  // Each `Err` is its twin's failure on the same call with the sign dropped:
  // the twins' negative numbers, `-1` and `NaN` stand where the bridges answer
  // the errno.
  const openTwin = fileOpenResult(`${dir}/no.txt`);
  same("open", !openTwin.ok && toI64(fileOpen(`${dir}/no.txt`)) === negated(openTwin.error));
  const sizeTwin = fileSizeResult(fd);
  same("size", !sizeTwin.ok && fileSize(fd) === negated(sizeTwin.error));
  const window: u8[] = new Array<u8>(8);
  const readTwin = fileReadAtResult(fd, window, 0, window.length, toI64(0));
  same("read", !readTwin.ok && toI64(fileReadAt(fd, window, 0, window.length, toI64(0))) === negated(readTwin.error));
  const closeTwin = fileCloseResult(fd);
  same("close", !closeTwin.ok && toI64(fileClose(fd)) === negated(closeTwin.error));

  // The errno is all a bridge adds: each `Ok` is its twin's answer.
  const om = lstatOwnerModeSyncResult(file);
  console.log(om.ok ? `lstat: ${om.value === lstatOwnerModeSync(file)}` : `lstat: err ${om.error}`);
  const omGone = lstatOwnerModeSyncResult(`${dir}/no.txt`);
  err("lstat missing", omGone.ok, omGone.ok ? 0 : omGone.error);
  const omNotDir = lstatOwnerModeSyncResult(`${file}/x`);
  err("lstat through a file", omNotDir.ok, omNotDir.ok ? 0 : omNotDir.error);
  const omNul = lstatOwnerModeSyncResult(`${file}${String.fromCharCode(0)}x`);
  err("lstat with a NUL", omNul.ok, omNul.ok ? 0 : omNul.error);
  same("lstat", !omGone.ok && lstatOwnerModeSync(`${dir}/no.txt`) === toI64(-1));

  const mt = statMtimeSyncResult(file);
  console.log(mt.ok ? `mtime: ${mt.value === statMtimeSync(file) && mt.value > 0}` : `mtime: err ${mt.error}`);
  const mtGone = statMtimeSyncResult(`${dir}/no.txt`);
  err("mtime missing", mtGone.ok, mtGone.ok ? 0 : mtGone.error);
  const mtNul = statMtimeSyncResult(`${file}${String.fromCharCode(0)}x`);
  err("mtime with a NUL", mtNul.ok, mtNul.ok ? 0 : mtNul.error);
  const mtTwin = statMtimeSync(`${dir}/no.txt`);
  // biome-ignore lint/suspicious/noSelfCompare: NaN is the only value that is not itself
  same("mtime", !mtGone.ok && mtTwin !== mtTwin);
  return 0;
};
