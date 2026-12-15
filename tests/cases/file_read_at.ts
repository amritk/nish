// WP44: `fileReadAt` reads a regular file a window at a time into a `u8[]`
// the caller owns. The file is written first, then read back four bytes at a
// time from a running offset until a read answers `Ok(0)`, each window's
// bytes decoded and printed. `fileSize` agrees with what was written, and
// `fileClose` answers `Ok`.
const read = (r: Result<i32, i32>): string => (r.ok ? `ok ${r.value}` : `err ${r.error}`);
const done = (r: Result<void, i32>): string => (r.ok ? "ok" : `err ${r.error}`);

export const main = (): number => {
  const path = "build/test/file_read_at.txt";
  const text = "streamed a window at a time\n";
  const bytes: u8[] = [];
  for (let i = 0; i < text.length; i++) {
    bytes.push(toU8(text.charCodeAt(i)));
  }
  console.log(`wrote: ${writeFileSync(path, bytes).isOk()}`);
  const opened = fileOpen(path);
  if (opened.isErr()) {
    console.log(`fileOpen err ${opened.error}`);
    return 1;
  }
  const fd = opened.value;
  const size = fileSize(fd);
  console.log(`size: ${size.ok ? `ok ${size.value}` : `err ${size.error}`}`);
  const window: u8[] = new Array<u8>(4);
  let pos: i64 = 0;
  const pieces: string[] = [];
  let n = fileReadAt(fd, window, 0, 4, pos);
  while (n.isOk() && n.value > 0) {
    pieces.push(String.fromBytes(window, 0, n.value));
    pos = pos + toI64(n.value);
    n = fileReadAt(fd, window, 0, 4, pos);
  }
  console.log(`last: ${read(n)}`);
  console.log(`read: ${pos} bytes`);
  console.log(pieces.join(""));
  console.log(`closed: ${done(fileClose(fd))}`);
  return 0;
};
