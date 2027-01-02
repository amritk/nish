// `fileOpenNoLinks` opens a regular file whose path holds no symbolic link,
// and `fileMtime` answers the modified time of an open file. Each refusal is
// checked by its errno: 2 ENOENT, 20 ENOTDIR, 21 EISDIR, 22 EINVAL, 40 ELOOP,
// 9 EBADF. Only Linux has the call underneath, so elsewhere every open is
// `Err(38)` (ENOSYS) and that is what is checked there.
const onLinux = (): boolean => process.platform === "linux";

const refuses = (what: string, path: string, code: i32): void => {
  const r = fileOpenNoLinks(path);
  if (r.ok) {
    fileClose(r.value).isOk();
    console.log(`${what}: opened`);
    return;
  }
  const want: i32 = onLinux() ? code : 38;
  console.log(r.error === want ? `${what}: refused` : `${what}: err ${r.error}, want ${want}`);
};

// "ok" when the file opens, reads "hello", and has the time its name has.
const opens = (path: string): string => {
  const r = fileOpenNoLinks(path);
  if (!r.ok) {
    return !onLinux() && r.error === 38 ? "ok" : `err ${r.error}`;
  }
  const fd = r.value;
  const buf: u8[] = new Array<u8>(8);
  const n = fileReadAt(fd, buf, 0, 8, toI64(0)).unwrapOr(-1);
  const own = fileMtime(fd);
  const named = statMtimeSync(path);
  const closed = fileClose(fd).isOk();
  const sameTime = own.ok && named.ok && own.value === named.value;
  return n === 5 && sameTime && closed ? "ok" : `read ${n}, same time ${sameTime}, closed ${closed}`;
};

export const main = (): i32 => {
  const dir = "build/test/io_open_no_links.d";
  spawnSync(["rm", "-rf", dir]);
  // No `mkdir` program: Windows has none, and the first open must be reached there.
  for (const made of ["build", "build/test", dir, `${dir}/real`, `${dir}/real/sub`]) {
    mkdirSync(made).isOk();
  }
  if (writeFileSync(`${dir}/real/a.txt`, "hello").isErr()) {
    return 1;
  }
  spawnSync(["ln", "-s", "a.txt", `${dir}/real/link.txt`]);
  spawnSync(["ln", "-s", "real", `${dir}/linkdir`]);
  spawnSync(["ln", "-s", "nowhere", `${dir}/dangling`]);
  spawnSync(["ln", "-s", "loop", `${dir}/loop`]);
  spawnSync(["mkfifo", `${dir}/pipe`]);

  console.log(`a plain file: ${opens(`${dir}/real/a.txt`)}`);
  refuses("a link to a file beside it", `${dir}/real/link.txt`, 40);
  refuses("a linked directory on the way", `${dir}/linkdir/a.txt`, 40);
  refuses("a dangling link", `${dir}/dangling`, 40);
  refuses("a link to itself", `${dir}/loop`, 40);
  refuses("a missing file", `${dir}/real/no.txt`, 2);
  refuses("a path through a file", `${dir}/real/a.txt/b`, 20);
  refuses("a directory", `${dir}/real/sub`, 21);
  refuses("a pipe, without waiting for a writer", `${dir}/pipe`, 22);
  refuses("a device", "/dev/null", 22);
  refuses("an empty path", "", 2);
  refuses("a path with a NUL", `${dir}/real/a.txt${String.fromCharCode(0)}x`, 2);

  const shut = fileMtime(-1);
  console.log(shut.ok ? "no descriptor: a time" : `no descriptor: err ${shut.error}`);
  return 0;
};
