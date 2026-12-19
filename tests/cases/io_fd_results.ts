// The descriptor and stat builtins (#2889, #2981): `fileOpen`, `fileReadAt`,
// `fileSize`, `fileClose`, `lstatOwnerModeSync` and `statMtimeSync` each
// answer a `Result` whose `Err` is the positive errno. Each is reached once
// for `Ok` and once for `Err`, and the `Err` numbers are Linux's: 2 ENOENT,
// 9 EBADF, 20 ENOTDIR, 21 EISDIR, 22 EINVAL. A descriptor already closed is
// `Err(9)`.
//
// The mtime and the owner are properties of the machine, so their shapes are
// pinned rather than their values, as `os_mtime` and `owner_checks` do.
const err = (what: string, ok: boolean, e: i32): void => {
  console.log(ok ? `${what}: ok` : `${what}: err ${e}`);
};

// Up to five bytes from `pos`, read into the middle of an eight-byte window,
// as the text they spell.
const readAt = (fd: i32, pos: i64): Result<string, i32> => {
  const buf: u8[] = new Array<u8>(8);
  const r = fileReadAt(fd, buf, 2, 5, pos);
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
  const dir = "build/test/io_fd_results.d";
  spawnSync(["rm", "-rf", dir]);
  mkdirSync("build").isOk();
  mkdirSync("build/test").isOk();
  mkdirSync(dir).isOk();
  const file = `${dir}/a.txt`;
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
  const missing = fileOpen(`${dir}/no.txt`);
  err("open missing", missing.ok, missing.ok ? 0 : missing.error);
  const isDir = fileOpen(dir);
  err("open a directory", isDir.ok, isDir.ok ? 0 : isDir.error);
  const nul = fileOpen(`${file}${String.fromCharCode(0)}x`);
  err("open with a NUL", nul.ok, nul.ok ? 0 : nul.error);

  const size = fileSize(fd);
  console.log(size.ok ? `size: ${size.value === toI64(11)}` : `size: err ${size.error}`);

  const read = readAt(fd, toI64(6));
  console.log(read.ok ? `read: "${read.value}"` : `read: err ${read.error}`);
  const end = readAt(fd, toI64(11));
  console.log(end.ok ? `read at the end: "${end.value}"` : `read at the end: err ${end.error}`);
  const before = readAt(fd, toI64(-1));
  err("read before the start", before.ok, before.ok ? 0 : before.error);

  const closed = fileClose(fd);
  err("close", closed.ok, closed.ok ? 0 : closed.error);
  // The descriptor is closed now: every call on it is EBADF.
  const again = fileClose(fd);
  err("close again", again.ok, again.ok ? 0 : again.error);
  const sizeClosed = fileSize(fd);
  err("size closed", sizeClosed.ok, sizeClosed.ok ? 0 : sizeClosed.error);
  const readClosed = readAt(fd, toI64(0));
  err("read closed", readClosed.ok, readClosed.ok ? 0 : readClosed.error);

  // The owner-and-mode word of a regular file, and a positive mtime.
  const om = lstatOwnerModeSync(file);
  console.log(om.ok ? `lstat: ${(om.value & toI64(0xf000)) === toI64(0x8000)}` : `lstat: err ${om.error}`);
  const omGone = lstatOwnerModeSync(`${dir}/no.txt`);
  err("lstat missing", omGone.ok, omGone.ok ? 0 : omGone.error);
  const omNotDir = lstatOwnerModeSync(`${file}/x`);
  err("lstat through a file", omNotDir.ok, omNotDir.ok ? 0 : omNotDir.error);
  const omNul = lstatOwnerModeSync(`${file}${String.fromCharCode(0)}x`);
  err("lstat with a NUL", omNul.ok, omNul.ok ? 0 : omNul.error);

  const mt = statMtimeSync(file);
  console.log(mt.ok ? `mtime: ${mt.value > 0}` : `mtime: err ${mt.error}`);
  const mtGone = statMtimeSync(`${dir}/no.txt`);
  err("mtime missing", mtGone.ok, mtGone.ok ? 0 : mtGone.error);
  const mtNul = statMtimeSync(`${file}${String.fromCharCode(0)}x`);
  err("mtime with a NUL", mtNul.ok, mtNul.ok ? 0 : mtNul.error);
  return 0;
};
