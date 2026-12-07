// The path bridges (#2888): `renameSyncResult`, `unlinkSyncResult`,
// `mkdirSyncResult`, `mkdirSyncModeResult`, `readdirSyncResult` and
// `realpathSyncResult` answer their twins' calls as a `Result` whose `Err` is
// the positive errno. Each is reached once for `Ok` and once for `Err`, and the
// `Err` numbers are Linux's: 17 EEXIST, 2 ENOENT, 22 EINVAL, 20 ENOTDIR.
//
// The resolved path is a property of the machine, so its shape is pinned
// rather than its bytes, as `io_realpath` does.
const show = (what: string, r: Result<void, i32>): void => {
  console.log(r.ok ? `${what}: ok` : `${what}: err ${r.error}`);
};

export const main = (): number => {
  const dir = "build/test/io_path_bridges.d";
  spawnSync(["rm", "-rf", dir]);
  show("mkdir", mkdirSyncResult(dir));
  // A directory already there is the answer `mkdirSync` promised: `Ok`.
  show("mkdir again", mkdirSyncResult(dir));
  show("mkdir missing parent", mkdirSyncResult(`${dir}/no/such`));
  if (writeFileSync(`${dir}/a.txt`, "a").isErr()) {
    return 1;
  }
  // A plain file at the path is not a directory: EEXIST.
  show("mkdir over a file", mkdirSyncResult(`${dir}/a.txt`));

  show("mkdir mode", mkdirSyncModeResult(`${dir}/m`, 0o700));
  // Unlike `mkdirSyncResult`, a directory already there is EEXIST.
  show("mkdir mode again", mkdirSyncModeResult(`${dir}/m`, 0o700));
  show("mkdir bad mode", mkdirSyncModeResult(`${dir}/n`, -1));

  show("rename", renameSyncResult(`${dir}/a.txt`, `${dir}/b.txt`));
  show("rename missing", renameSyncResult(`${dir}/a.txt`, `${dir}/c.txt`));

  const listed = readdirSyncResult(dir);
  console.log(listed.ok ? `readdir: ${listed.value.join(",")}` : `readdir: err ${listed.error}`);
  const missing = readdirSyncResult(`${dir}/no`);
  console.log(missing.ok ? "readdir missing: ok" : `readdir missing: err ${missing.error}`);
  const file = readdirSyncResult(`${dir}/b.txt`);
  console.log(file.ok ? "readdir a file: ok" : `readdir a file: err ${file.error}`);

  const real = realpathSyncResult(`${dir}/m/../b.txt`);
  if (real.ok) {
    const shaped = real.value.startsWith("/") && real.value.endsWith("/io_path_bridges.d/b.txt");
    console.log(`realpath: ${shaped ? "absolute" : real.value}`);
  } else {
    console.log(`realpath: err ${real.error}`);
  }
  const gone = realpathSyncResult(`${dir}/no`);
  console.log(gone.ok ? "realpath missing: ok" : `realpath missing: err ${gone.error}`);

  // A NUL in a path names nothing (RT-3's `nish_cpath`), never the file its
  // first bytes name: ENOENT from the new entries, and `unlinkSync`'s own
  // EINVAL from `unlinkSyncResult`, which calls the same runtime entry.
  const nul = `${dir}/b.txt${String.fromCharCode(0)}x`;
  show("mkdir with a NUL", mkdirSyncResult(nul));
  const nulList = readdirSyncResult(`${dir}${String.fromCharCode(0)}x`);
  console.log(nulList.ok ? "readdir with a NUL: ok" : `readdir with a NUL: err ${nulList.error}`);
  const nulReal = realpathSyncResult(nul);
  console.log(nulReal.ok ? "realpath with a NUL: ok" : `realpath with a NUL: err ${nulReal.error}`);
  show("unlink with a NUL", unlinkSyncResult(nul));

  show("unlink", unlinkSyncResult(`${dir}/b.txt`));
  show("unlink again", unlinkSyncResult(`${dir}/b.txt`));
  return 0;
};
