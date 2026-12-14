// `writeFileSync(path, bytes)` writes a `u8[]` as it is, every one of the
// 256 byte values included, and answers `Ok`. A second write truncates. A
// failure is `Err(errno)`, never an exit: a missing directory is `Err(2)` and
// a path holding a NUL is `Err(22)` (`EINVAL`), refused before the file
// system is asked.
const answer = (r: Result<void, i32>): string => (r.isOk() ? "ok" : `errno ${r.error}`);

export const main = (): number => {
  const path = "build/test/io_write_file_bytes.bin";
  const bytes: u8[] = [];
  for (let i = 0; i < 256; i++) {
    bytes.push(toU8(i));
  }
  console.log(`wrote: ${answer(writeFileSync(path, bytes))}`);
  const back = readBytesSync(path);
  let same = back.isOk() && back.value.length === 256;
  if (back.isOk() && same) {
    const got = back.value;
    for (let i = 0; i < got.length && i < bytes.length; i++) {
      if (got[i] !== bytes[i]) {
        same = false;
      }
    }
  }
  console.log(`read back: ${same}`);
  const short: u8[] = [0, 255];
  console.log(`truncated: ${answer(writeFileSync(path, short))}`);
  const again = readBytesSync(path);
  console.log(`length now: ${again.isOk() ? again.value.length : -1}`);
  console.log(`no directory: ${answer(writeFileSync("build/test/io_write_file_bytes_absent/x", short))}`);
  console.log(`nul in path: ${answer(writeFileSync("build/test/a\0b", short))}`);
  return 0;
};
