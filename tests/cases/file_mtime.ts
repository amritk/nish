// `fileMtime` answers the modified time of an open file: the one `statMtimeSync`
// answers for its name, and an error for a closed file and for no file. The
// file is opened with plain `fileOpen` and nothing here starts a program, so
// this runs the call under Node and on every system, where `fileOpenNoLinks`
// (`io_open_no_links`) opens nothing outside Linux.
export const main = (): i32 => {
  const path = "build/test/file_mtime.txt";
  mkdirSync("build").isOk();
  mkdirSync("build/test").isOk();
  if (writeFileSync(path, "hello").isErr()) {
    return 1;
  }
  const fd = fileOpen(path).unwrapOr(-1);
  const own = fileMtime(fd);
  const named = statMtimeSync(path);
  const same = own.ok && named.ok && own.value === named.value;
  console.log(`as its name: ${same}, after 1970: ${own.unwrapOr(toF64(0)) > toF64(0)}`);
  console.log(`closed: ${fileClose(fd).isOk()}, then an error: ${fileMtime(fd).isErr()}`);
  const shut = fileMtime(-1);
  console.log(shut.ok ? "no descriptor: a time" : `no descriptor: err ${shut.error}`);
  return 0;
};
