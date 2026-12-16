// `writeFileSync(path, data, mode)` writes the file at exactly `mode`, set
// with fchmod before a byte is in it, and answers `Ok` or `Err(errno)`, never
// an exit. A file already there is truncated and rewritten, its mode
// replaced. A mode outside 0..0o777 is `Err(22)` (`EINVAL`), the setuid,
// setgid and sticky bits included, and the file is not touched. The modes
// themselves are read back by the `fs_mode` block in tests/run.js, with
// Node's `fs.statSync`.
const answer = (r: Result<void, i32>): string => (r.isOk() ? "ok" : `errno ${r.error}`);

export const main = (): number => {
  const path = "build/test/io_write_file_mode.txt";
  if (writeFileSync(path, "an older and longer text").isErr()) {
    return 1;
  }
  console.log(`write: ${answer(writeFileSync(path, "secret", 0o600))}`);
  console.log(`content: ${readFileSync(path).unwrapOr("")}`);
  console.log(`negative mode: ${answer(writeFileSync(path, "x", -1))}`);
  console.log(`setuid bit: ${answer(writeFileSync(path, "x", 0o4600))}`);
  console.log(`mode past 0o7777: ${answer(writeFileSync(path, "x", 0o10000))}`);
  console.log(`content kept: ${readFileSync(path).unwrapOr("")}`);
  console.log(`missing directory: ${answer(writeFileSync("build/test/io_write_file_mode.d/x", "x", 0o600))}`);
  return 0;
};
