// WP44: a negative `pos`, and one where `pos + len` passes 2^63 - 1, answer
// `Err(22)` (`EINVAL`) before the kernel is asked. Under Node `fs.readSync`
// would take -1 to mean "from the current offset", so the shim refuses it
// first, as the C does. A read after `fileClose` answers `Err(9)` (`EBADF`),
// and so does a second close. A negative descriptor is `Err(9)` to each of
// the three, as the kernel answers it, under Node too, where `fs` throws a
// range error for one.
const read = (r: Result<i32, i32>): string => (r.ok ? `ok ${r.value}` : `err ${r.error}`);
const sized = (r: Result<i64, i32>): string => (r.ok ? `ok ${r.value}` : `err ${r.error}`);
const done = (r: Result<void, i32>): string => (r.ok ? "ok" : `err ${r.error}`);

export const main = (): number => {
  const path = "build/test/file_read_at_pos.bin";
  const bytes: u8[] = [9, 8, 7];
  if (writeFileSync(path, bytes).isErr()) {
    return 1;
  }
  const opened = fileOpen(path);
  if (opened.isErr()) {
    console.log(`fileOpen err ${opened.error}`);
    return 1;
  }
  const fd = opened.value;
  const buf: u8[] = new Array<u8>(4);
  const negative: i64 = -1;
  console.log(`negative pos: ${read(fileReadAt(fd, buf, 0, 4, negative))}`);
  // 2^63 - 3, the largest i64 less 2, so a 4-byte read would end past it.
  const top: i64 = ~(toI64(1) << 63) - toI64(2);
  console.log(`pos + len past 2^63 - 1: ${read(fileReadAt(fd, buf, 0, 4, top))}`);
  const start: i64 = 0;
  console.log(`in range: ${read(fileReadAt(fd, buf, 0, 4, start))}`);
  console.log(`closed: ${done(fileClose(fd))}`);
  console.log(`read after close: ${read(fileReadAt(fd, buf, 0, 4, start))}`);
  console.log(`size after close: ${sized(fileSize(fd))}`);
  console.log(`closed again: ${done(fileClose(fd))}`);
  const bad: i32 = -1;
  console.log(`read on -1: ${read(fileReadAt(bad, buf, 0, 4, start))}`);
  console.log(`size of -1: ${sized(fileSize(bad))}`);
  console.log(`close -1: ${done(fileClose(bad))}`);
  return 0;
};
