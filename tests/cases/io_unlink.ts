// `unlinkSync(path)` is unlink(2): the name is removed and `Ok` answered. A
// missing path is `Err(2)` (`ENOENT`), and a directory is refused, `Err(21)`
// (`EISDIR`) on Linux and `Err(1)` (`EPERM`) on the BSDs and macOS, with no
// fall back to rmdir(2): removing a directory is a different request.
const answer = (r: Result<void, i32>): string => (r.ok ? "ok" : `err ${r.error}`);

export const main = (): number => {
  const file = "build/test/io_unlink.txt";
  if (writeFileSync(file, "doomed\n").isErr()) {
    return 1;
  }
  console.log(`unlink: ${answer(unlinkSync(file))}`);
  console.log(`gone: ${readFileSync(file).isErr()}`);
  console.log(`missing: ${answer(unlinkSync(file))}`);
  const dir = "build/test/io_unlink_dir";
  mkdirSync(dir).isOk();
  const refused = unlinkSync(dir);
  console.log(`directory refused: ${refused.isErr() && (refused.error === 21 || refused.error === 1)}`);
  console.log(`directory kept: ${isDirectorySync(dir)}`);
  return 0;
};
