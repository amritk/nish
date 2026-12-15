// WP79 S3b: what openDatabase's `vfs` answers on a Windows build, where
// SQLite has only os_win.c's VFS (docs/security/sqlite.md, SQL-W1). The
// windows section of tests/run.js links it as `nish_sqlite.exe` and runs it
// under Wine; CI's windows job runs the same file natively. The answer is the
// exit status: 0, or the number of the first check that failed, with a line
// on stderr naming it.

import { OPEN_CREATE, OPEN_READWRITE, OPEN_URI, SQLITE_ERROR, SQLITE_MISUSE, openDatabase } from "nish/sqlite"
import { unlinkSync } from "nish:fs"

const PATH: string = "build/test/nish_sqlite_windows.db"

const fail = (n: number, what: string): number => {
  writeError(`nish_sqlite: check ${n} failed: ${what}\n`);
  return n;
};

const remove = (): void => {
  for (const file of [PATH, `${PATH}-wal`, `${PATH}-shm`, `${PATH}-journal`]) {
    unlinkSync(file).isOk();
  }
};

export const main = (): number => {
  remove();
  // 1: `unix` names SQLite's default VFS, so a file database opens on it and
  // takes WAL.
  const opened = openDatabase(PATH, OPEN_READWRITE | OPEN_CREATE, "unix");
  if (opened.isErr()) {
    return fail(1, `"unix" answered ${opened.error.extendedCode}: ${opened.error.message}`);
  }
  const db = opened.value;
  if (db.exec("PRAGMA journal_mode=WAL; CREATE TABLE t(x INTEGER); INSERT INTO t VALUES (7)").isErr()) {
    db.close().isOk();
    return fail(1, "the WAL write on \"unix\" failed");
  }
  if (db.close().isErr()) {
    return fail(1, "the close failed");
  }
  // 2 to 4: the three other unix VFSes have no Windows form, so each is
  // SQLITE_MISUSE with the message that says so, before SQLite looks it up.
  const names: string[] = ["unix-excl", "unix-dotfile", "unix-none"];
  for (let i = 0; i < names.length; i++) {
    const refused = openDatabase(PATH, OPEN_READWRITE, names[i]);
    if (refused.isOk()) {
      refused.value.close().isOk();
      return fail(2 + i, `"${names[i]}" opened`);
    }
    const want = `openDatabase on Windows takes unix (SQLite's default VFS) only, not ${names[i]}`;
    if (refused.error.code !== SQLITE_MISUSE || refused.error.message !== want) {
      return fail(2 + i, `"${names[i]}" answered ${refused.error.code}: ${refused.error.message}`);
    }
  }
  // 5: a URI's `vfs=` is SQLite's own to look up, and it finds no unix-excl.
  const uri = openDatabase(`file:${PATH}?vfs=unix-excl`, OPEN_READWRITE | OPEN_URI);
  if (uri.isOk()) {
    uri.value.close().isOk();
    return fail(5, "?vfs=unix-excl opened");
  }
  if (uri.error.code !== SQLITE_ERROR || uri.error.message !== "no such vfs: unix-excl") {
    return fail(5, `?vfs=unix-excl answered ${uri.error.code}: ${uri.error.message}`);
  }
  remove();
  return 0;
};
