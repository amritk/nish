// `mkdirSync` (WP14 D4): one directory, never recursive, answering `Ok` when a
// directory is there afterwards and `Err` with the errno otherwise rather than
// exiting — the same bargain `readFileSync`'s `Result` makes, so a driver
// phrases its own diagnostic. A directory already there is `Ok`. The last two
// cases are the failures: no parent to create it in, and a plain file already
// sitting at the path.
const answer = (r: Result<void, i32>): string => (r.isOk() ? "ok" : `err ${r.error}`);

export const main = (): number => {
  const dir = "build/test/io_mkdir_dir";
  console.log(`fresh: ${answer(mkdirSync(dir))}`);
  console.log(`already there: ${answer(mkdirSync(dir))}`);
  console.log(`no parent: ${answer(mkdirSync("build/test/io_mkdir_absent/child"))}`);
  const file = "build/test/io_mkdir_file";
  if (writeFileSync(file, "not a directory\n").isErr()) {
    return 1;
  }
  console.log(`over a file: ${answer(mkdirSync(file))}`);
  return 0;
};
