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

// Whether a bridge's answer is its twin's status with the errno kept: `Ok`
// for 0, `Err(e)` for -e.
const twin = (what: string, r: Result<void, i32>, status: i32): void => {
  const same = r.ok ? status === 0 : status === -r.error;
  console.log(`twin ${what}: ${same ? "same" : `differs (${status})`}`);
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
  console.log(
    listed.ok
      ? `readdir: ${listed.value.join(",")}`
      : `readdir: err ${listed.error}`,
  );
  const missing = readdirSyncResult(`${dir}/no`);
  console.log(
    missing.ok
      ? "readdir missing: ok"
      : `readdir missing: err ${missing.error}`,
  );
  const file = readdirSyncResult(`${dir}/b.txt`);
  console.log(
    file.ok ? "readdir a file: ok" : `readdir a file: err ${file.error}`,
  );

  const real = realpathSyncResult(`${dir}/m/../b.txt`);
  if (real.ok) {
    // A drive letter and `/` is absolute on Windows (`C:/x/y`).
    const shaped =
      (real.value.startsWith("/") || real.value.slice(1, 3) === ":/") &&
      real.value.endsWith("/io_path_bridges.d/b.txt");
    console.log(`realpath: ${shaped ? "absolute" : real.value}`);
  } else {
    console.log(`realpath: err ${real.error}`);
  }
  const gone = realpathSyncResult(`${dir}/no`);
  console.log(
    gone.ok ? "realpath missing: ok" : `realpath missing: err ${gone.error}`,
  );

  // A NUL in a path names nothing (RT-3's `nish_cpath`), never the file its
  // first bytes name: ENOENT from the new entries (`mkdirSyncResult`,
  // `readdirSyncResult`, `realpathSyncResult`), and their twins' own EINVAL
  // from `renameSyncResult` (a NUL in either path), `mkdirSyncModeResult` and
  // `unlinkSyncResult`, which call the same runtime entries.
  const nul = `${dir}/b.txt${String.fromCharCode(0)}x`;
  show("mkdir with a NUL", mkdirSyncResult(nul));
  const nulList = readdirSyncResult(`${dir}${String.fromCharCode(0)}x`);
  console.log(
    nulList.ok
      ? "readdir with a NUL: ok"
      : `readdir with a NUL: err ${nulList.error}`,
  );
  const nulReal = realpathSyncResult(nul);
  console.log(
    nulReal.ok
      ? "realpath with a NUL: ok"
      : `realpath with a NUL: err ${nulReal.error}`,
  );
  show("unlink with a NUL", unlinkSyncResult(nul));
  show("rename from a NUL", renameSyncResult(nul, `${dir}/c.txt`));
  show("rename to a NUL", renameSyncResult(`${dir}/b.txt`, nul));
  show("mkdir mode with a NUL", mkdirSyncModeResult(nul, 0o700));

  // The errno is all a bridge adds: each answer is its twin's on the same
  // call, the `Ok` listing and resolved path its twin's own, and an `Err` its
  // twin's failure (the negative status, `false` or `null`).
  twin(
    "rename missing",
    renameSyncResult(`${dir}/a.txt`, `${dir}/c.txt`),
    renameSync(`${dir}/a.txt`, `${dir}/c.txt`),
  );
  twin(
    "rename from a NUL",
    renameSyncResult(nul, `${dir}/c.txt`),
    renameSync(nul, `${dir}/c.txt`),
  );
  twin(
    "rename to a NUL",
    renameSyncResult(`${dir}/b.txt`, nul),
    renameSync(`${dir}/b.txt`, nul),
  );
  twin("unlink with a NUL", unlinkSyncResult(nul), unlinkSync(nul));
  twin(
    "unlink missing",
    unlinkSyncResult(`${dir}/a.txt`),
    unlinkSync(`${dir}/a.txt`),
  );
  twin(
    "mkdir mode again",
    mkdirSyncModeResult(`${dir}/m`, 0o700),
    mkdirSyncMode(`${dir}/m`, 0o700),
  );
  twin(
    "mkdir mode with a NUL",
    mkdirSyncModeResult(nul, 0o700),
    mkdirSyncMode(nul, 0o700),
  );
  for (const p of [dir, `${dir}/no/such`, `${dir}/b.txt`, nul]) {
    console.log(
      `twin mkdir: ${mkdirSyncResult(p).ok === mkdirSync(p) ? "same" : "differs"}`,
    );
  }
  for (const p of [
    dir,
    `${dir}/no`,
    `${dir}/b.txt`,
    `${dir}${String.fromCharCode(0)}x`,
  ]) {
    const bridged = readdirSyncResult(p);
    const plain = readdirSync(p);
    const same = bridged.ok
      ? plain !== null && plain.join("/") === bridged.value.join("/")
      : plain === null;
    console.log(`twin readdir: ${same ? "same" : "differs"}`);
  }
  for (const p of [`${dir}/m/../b.txt`, `${dir}/no`, nul]) {
    const bridged = realpathSyncResult(p);
    const plain = realpathSync(p);
    const same = bridged.ok
      ? plain !== null && plain === bridged.value
      : plain === null;
    console.log(`twin realpath: ${same ? "same" : "differs"}`);
  }

  show("unlink", unlinkSyncResult(`${dir}/b.txt`));
  show("unlink again", unlinkSyncResult(`${dir}/b.txt`));
  return 0;
};
