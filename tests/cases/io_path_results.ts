// The path builtins (#2888, #2981): `renameSync`, `unlinkSync`, `mkdirSync`,
// `mkdirSyncMode`, `readdirSync` and `realpathSync` each answer a `Result`
// whose `Err` is the positive errno. Each is reached once for `Ok` and once
// for `Err`, and the `Err` numbers are Linux's: 17 EEXIST, 2 ENOENT,
// 22 EINVAL, 20 ENOTDIR.
//
// The resolved path is a property of the machine, so its shape is pinned
// rather than its bytes, as `io_realpath` does.
const show = (what: string, r: Result<void, i32>): void => {
  console.log(r.ok ? `${what}: ok` : `${what}: err ${r.error}`);
};

export const main = (): number => {
  const dir = "build/test/io_path_results.d";
  spawnSync(["rm", "-rf", dir]);
  show("mkdir", mkdirSync(dir));
  // A directory already there is the answer `mkdirSync` promised: `Ok`.
  show("mkdir again", mkdirSync(dir));
  show("mkdir missing parent", mkdirSync(`${dir}/no/such`));
  if (writeFileSync(`${dir}/a.txt`, "a").isErr()) {
    return 1;
  }
  // A plain file at the path is not a directory: EEXIST.
  show("mkdir over a file", mkdirSync(`${dir}/a.txt`));

  show("mkdir mode", mkdirSyncMode(`${dir}/m`, 0o700));
  // Unlike `mkdirSync`, a directory already there is EEXIST.
  show("mkdir mode again", mkdirSyncMode(`${dir}/m`, 0o700));
  show("mkdir bad mode", mkdirSyncMode(`${dir}/n`, -1));

  show("rename", renameSync(`${dir}/a.txt`, `${dir}/b.txt`));
  show("rename missing", renameSync(`${dir}/a.txt`, `${dir}/c.txt`));

  const listed = readdirSync(dir);
  console.log(
    listed.ok
      ? `readdir: ${listed.value.join(",")}`
      : `readdir: err ${listed.error}`,
  );
  const missing = readdirSync(`${dir}/no`);
  console.log(
    missing.ok
      ? "readdir missing: ok"
      : `readdir missing: err ${missing.error}`,
  );
  const file = readdirSync(`${dir}/b.txt`);
  console.log(
    file.ok ? "readdir a file: ok" : `readdir a file: err ${file.error}`,
  );

  const real = realpathSync(`${dir}/m/../b.txt`);
  if (real.ok) {
    // A drive letter and `/` is absolute on Windows (`C:/x/y`).
    const shaped =
      (real.value.startsWith("/") || real.value.slice(1, 3) === ":/") &&
      real.value.endsWith("/io_path_results.d/b.txt");
    console.log(`realpath: ${shaped ? "absolute" : real.value}`);
  } else {
    console.log(`realpath: err ${real.error}`);
  }
  const gone = realpathSync(`${dir}/no`);
  console.log(
    gone.ok ? "realpath missing: ok" : `realpath missing: err ${gone.error}`,
  );

  // A NUL in a path names nothing (RT-3's `nish_cpath`), never the file its
  // first bytes name: ENOENT from `mkdirSync`, `readdirSync` and
  // `realpathSync`, and EINVAL from `renameSync` (a NUL in either path),
  // `mkdirSyncMode` and `unlinkSync`.
  const nul = `${dir}/b.txt${String.fromCharCode(0)}x`;
  show("mkdir with a NUL", mkdirSync(nul));
  const nulList = readdirSync(`${dir}${String.fromCharCode(0)}x`);
  console.log(
    nulList.ok
      ? "readdir with a NUL: ok"
      : `readdir with a NUL: err ${nulList.error}`,
  );
  const nulReal = realpathSync(nul);
  console.log(
    nulReal.ok
      ? "realpath with a NUL: ok"
      : `realpath with a NUL: err ${nulReal.error}`,
  );
  show("unlink with a NUL", unlinkSync(nul));
  show("rename from a NUL", renameSync(nul, `${dir}/c.txt`));
  show("rename to a NUL", renameSync(`${dir}/b.txt`, nul));
  show("mkdir mode with a NUL", mkdirSyncMode(nul, 0o700));

  show("unlink", unlinkSync(`${dir}/b.txt`));
  show("unlink again", unlinkSync(`${dir}/b.txt`));
  return 0;
};
