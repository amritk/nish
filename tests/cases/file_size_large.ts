// WP44: positions and sizes are `i64`, so a file past 2^31 bytes is sized and
// read where the whole-file builtins cannot reach. `tests/run.js` makes
// `build/test/file_size_large.bin` sparse, 2^32 + 16 bytes of zeroes with
// `fs.truncateSync`, before the case runs; the last window reads its end.
const read = (r: Result<i32, i32>): string => (r.ok ? `ok ${r.value}` : `err ${r.error}`);
const done = (r: Result<void, i32>): string => (r.ok ? "ok" : `err ${r.error}`);

export const main = (): number => {
  const opened = fileOpen("build/test/file_size_large.bin");
  if (opened.isErr()) {
    console.log(`fileOpen err ${opened.error}`);
    return 1;
  }
  const fd = opened.value;
  const sized = fileSize(fd);
  if (sized.isErr()) {
    console.log(`fileSize err ${sized.error}`);
    return 1;
  }
  const size = sized.value;
  console.log(`size: ${size}`);
  const buf: u8[] = [7, 7, 7, 7, 7, 7, 7, 7];
  const n = fileReadAt(fd, buf, 0, 8, size - toI64(4));
  console.log(`last window: ${read(n)}, first byte ${buf[0]}, untouched ${buf[4]}`);
  console.log(`at the end: ${read(fileReadAt(fd, buf, 0, 8, size))}`);
  console.log(`closed: ${done(fileClose(fd))}`);
  return 0;
};
