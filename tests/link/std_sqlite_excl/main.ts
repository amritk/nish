// SQLite's unix-excl VFS, reached both ways openDatabase has: OPEN_URI and
// `?vfs=unix-excl` in a `file:` name ("unix-excl"), and its `vfs` parameter
// on the plain path ("option") (docs/sqlite-vfs.md).
// Under it a WAL database keeps its wal-index in heap, so no `-shm` file is
// made, and the connection holds one file lock until it closes, so a second
// process that opens the file is refused with SQLITE_BUSY. The parent runs
// this program again as that second process; the child's answer is its exit
// status (0 refused with BUSY as expected, otherwise the step that differed),
// never its output. The default `unix` VFS on the same file is the control:
// it makes `-shm`, and a second process reads it.
//
// Then the parameter's refusal, and why every connection of the process to
// the file must name unix-excl: in rollback-journal mode, where the
// unix-excl connection holds no lock between transactions, a connection on
// the default VFS in the same process releases the process's lock when it
// unlocks, and a second process reads again. In WAL mode the unix-excl
// connection keeps its shared lock, so the same steps leave it held. Between
// the two, a URI's `vfs=unix` wins over the argument "unix-excl".
import { OPEN_CREATE, OPEN_READWRITE, OPEN_URI, SQLITE_BUSY, SQLITE_MISUSE, openDatabase } from "nish/sqlite";
import { readFileBytesSync } from "nish:fs";
import { platform, spawnSync } from "nish:process";

const PATH: string = "build/test/std_sqlite_excl.db";
const EXCL: string = "file:build/test/std_sqlite_excl.db?vfs=unix-excl";

/** This program's path, for running it again. */
const selfPath = (): string => {
  const exe: string | null = platform === "linux" ? realpathSync("/proc/self/exe") : null;
  return exe !== null ? exe : process.argv[0];
};

const remove = (): void => {
  spawnSync(["rm", "-f", PATH, `${PATH}-wal`, `${PATH}-shm`, `${PATH}-journal`]);
};

const exists = (path: string): boolean => readFileBytesSync(path) !== null;

/** The second process: open the file on the default VFS and read it. 0 when the read answers `want`. */
const child = (want: i32): i32 => {
  const opened = openDatabase(PATH, OPEN_READWRITE);
  if (opened.isErr()) {
    return 10;
  }
  const db = opened.value;
  const read = db.exec("SELECT count(*) FROM t");
  const got: i32 = read.isOk() ? 0 : read.error & 0xff;
  if (db.close().isErr()) {
    return 12;
  }
  return got === want ? 0 : 11;
};

export const main = (): i32 => {
  if (process.argv.length > 2 && process.argv[1] === "child") {
    return child(process.argv[2] === "busy" ? SQLITE_BUSY : 0);
  }
  for (const route of ["unix", "unix-excl", "option"]) {
    remove();
    const name = route === "unix-excl" ? EXCL : PATH;
    const flags = route === "unix-excl" ? OPEN_READWRITE | OPEN_CREATE | OPEN_URI : OPEN_READWRITE | OPEN_CREATE;
    const opened = openDatabase(name, flags, route === "option" ? "unix-excl" : "");
    if (opened.isErr()) {
      console.log(`${route}: open failed: ${opened.error.message}`);
      return 1;
    }
    const db = opened.value;
    console.log(`${route}: wal ${db.exec("PRAGMA journal_mode=WAL").isOk()}`);
    console.log(`${route}: write ${db.exec("CREATE TABLE t (x); INSERT INTO t VALUES (1)").isOk()}`);
    console.log(`${route}: -wal ${exists(`${PATH}-wal`)}`);
    console.log(`${route}: -shm ${exists(`${PATH}-shm`)}`);
    const status = spawnSync([selfPath(), "child", route === "unix" ? "ok" : "busy"]);
    console.log(`${route}: second process ${route === "unix" ? "reads" : "is refused with BUSY"} ${status === 0}`);
    console.log(`${route}: close ${db.close().isOk()}`);
  }

  remove();
  for (const vfs of ["nope", "memdb", "UNIX-EXCL"]) {
    const refused = openDatabase(PATH, OPEN_READWRITE | OPEN_CREATE, vfs);
    if (refused.isOk()) {
      console.log(`vfs "${vfs}": opened`);
      if (refused.value.close().isErr()) {
        return 1;
      }
    } else {
      console.log(`vfs "${vfs}": misuse ${refused.error.code === SQLITE_MISUSE}, ${refused.error.message}`);
    }
  }
  const nul = openDatabase(PATH, OPEN_READWRITE | OPEN_CREATE, "unix-excl\u0000x");
  console.log(`vfs "unix-excl\\0x": misuse ${nul.isErr() && nul.error.code === SQLITE_MISUSE}, ${nul.isErr() ? nul.error.message : "opened"}`);
  if (nul.isOk() && nul.value.close().isErr()) {
    return 1;
  }
  const named = openDatabase(PATH, OPEN_READWRITE | OPEN_CREATE, "unix");
  console.log(`vfs "unix": opens ${named.isOk()}`);
  if (named.isOk() && named.value.close().isErr()) {
    return 1;
  }

  // A URI's `vfs=` wins over the argument: `?vfs=unix` with "unix-excl" makes
  // `-shm`, and a second process reads while it is open.
  remove();
  const uri = openDatabase(`file:${PATH}?vfs=unix`, OPEN_READWRITE | OPEN_CREATE | OPEN_URI, "unix-excl");
  if (uri.isErr()) {
    return 1;
  }
  const uriDb = uri.value;
  const uriWrite = uriDb.exec("PRAGMA journal_mode=WAL").isOk() && uriDb.exec("CREATE TABLE t (x); INSERT INTO t VALUES (1)").isOk();
  console.log(`uri vfs=unix over "unix-excl": write ${uriWrite}, -shm ${exists(`${PATH}-shm`)}`);
  const uriStatus = spawnSync([selfPath(), "child", "ok"]);
  console.log(`uri vfs=unix over "unix-excl": a second process reads ${uriStatus === 0}`);
  console.log(`uri vfs=unix over "unix-excl": close ${uriDb.close().isOk()}`);

  for (const journal of ["DELETE", "WAL"]) {
    remove();
    const opened = openDatabase(PATH, OPEN_READWRITE | OPEN_CREATE, "unix-excl");
    if (opened.isErr()) {
      return 1;
    }
    const db = opened.value;
    const set = db.exec(`PRAGMA journal_mode=${journal}`).isOk();
    console.log(`mixed ${journal}: write ${set && db.exec("CREATE TABLE t (x); INSERT INTO t VALUES (1)").isOk()}`);
    const other = openDatabase(PATH, OPEN_READWRITE);
    if (other.isErr()) {
      return 1;
    }
    const read = other.value.exec("SELECT count(*) FROM t").isOk();
    console.log(`mixed ${journal}: a default-VFS connection reads and closes ${read && other.value.close().isOk()}`);
    const status = spawnSync([selfPath(), "child", journal === "WAL" ? "busy" : "ok"]);
    console.log(`mixed ${journal}: a second process then ${journal === "WAL" ? "is still refused with BUSY" : "reads"} ${status === 0}`);
    console.log(`mixed ${journal}: close ${db.close().isOk()}`);
  }
  remove();
  return 0;
};
