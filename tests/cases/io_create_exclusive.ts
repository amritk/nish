// `createFileSync(path, data, mode)` creates the file only if nothing is at
// the path (`O_EXCL`): the first call answers `Ok`, every later one `Err(17)`
// (`EEXIST`) and leaves the first one's bytes in place. That is a lock: of
// several processes racing for one path exactly one wins, which the `fs_mode`
// block in tests/run.js races for.
const answer = (r: Result<void, i32>): string => (r.isOk() ? "ok" : `errno ${r.error}`);

export const main = (): number => {
  const path = "build/test/io_create_exclusive.lock";
  unlinkSync(path).isOk();
  console.log(`first: ${answer(createFileSync(path, "pid 1", 0o600))}`);
  console.log(`second: ${answer(createFileSync(path, "pid 2", 0o600))}`);
  console.log(`content: ${readFileSync(path).unwrapOr("")}`);
  console.log(`setgid bit: ${answer(createFileSync("build/test/io_create_exclusive.other", "x", 0o2600))}`);
  console.log(`other made: ${answer(unlinkSync("build/test/io_create_exclusive.other"))}`);
  console.log(`released: ${answer(unlinkSync(path))}`);
  console.log(`again: ${answer(createFileSync(path, "pid 3", 0o600))}`);
  return 0;
};
