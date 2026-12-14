// `mkdirSyncMode(path, mode)` makes one directory with `mode` less the umask
// and answers `Ok` or `Err` with the errno: it is exclusive, so a path already
// there is `Err(17)` (`EEXIST`), its mode left as it was, and a mode outside
// 0..0o777 is `Err(22)`, the sticky bit included. The mode is read back by the
// `fs_mode` block in tests/run.js.
const answer = (r: Result<void, i32>): string => (r.isOk() ? "ok" : `err ${r.error}`);

export const main = (): number => {
  const dir = "build/test/io_mkdir_mode.d";
  spawnSync(["rm", "-rf", dir]);
  console.log(`first: ${answer(mkdirSyncMode(dir, 0o700))}`);
  console.log(`second: ${answer(mkdirSyncMode(dir, 0o700))}`);
  console.log(`a directory: ${isDirectorySync(dir)}`);
  console.log(`bad mode: ${answer(mkdirSyncMode("build/test/io_mkdir_mode.e", -1))}`);
  console.log(`sticky bit: ${answer(mkdirSyncMode("build/test/io_mkdir_mode.e", 0o1700))}`);
  console.log(`missing parent: ${answer(mkdirSyncMode("build/test/io_mkdir_mode.e/f", 0o700))}`);
  return 0;
};
