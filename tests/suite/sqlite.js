/**
 * The SQLite binding.
 */
import { spawnSync } from "node:child_process"
import crypto from "node:crypto"
import fs from "node:fs"
import path from "node:path"
import { withAllowPanics } from "../allow-panics.js"
import {
  HAS_CLANG,
  NISH,
  buildDir,
  check,
  dealtHere,
  has,
  only,
  root,
  sanitizerProbe,
  shown,
  skip,
  spawnNish,
} from "./harness.js"

/**
 * The clang level of the ten test programs below that each compile all of
 * SQLite: `-O0`, because they check what the code does, not how fast it is, and
 * at `-O1` the optimiser was about half of this section's CPU time. The SQLite that
 * ships is still compiled by `scripts/build.sh` at its own level.
 */
const SQLITE_TEST_LEVEL = "-O0"

export const sqliteObjectsSections = () => {
  // ---- SQLite: the vendored amalgamation, linked when the IR calls it --------------------
  // scripts/build.sh compiles runtime/sqlite/*.c for a link whose IR declares an
  // `sqlite3_*` or `nishsqlite_*` function, and `--link` and `nish run` cache
  // those objects in an entry of their own beside the runtime's (src/compile.ts
  // `cachedRuntime`). The `CC` wrapper logs every `.c` the compiler is handed, so
  // "compiled" and "reused" are read off what reached it.
  if (dealtHere("sqliteObjects")) {
    if (!HAS_CLANG) {
      skip("sqlite-link: clang not on PATH, so nothing can be linked")
    } else {
      const sqDir = path.join(buildDir, "sqlite-link")
      fs.rmSync(sqDir, { recursive: true, force: true })
      const tools = path.join(sqDir, "tools")
      fs.mkdirSync(tools, { recursive: true })
      const ccLog = path.join(sqDir, "cc.log")
      fs.writeFileSync(
        path.join(tools, "cc-log"),
        `#!/bin/sh\nfor a in "$@"; do case "$a" in *.c) echo "$a" >> '${ccLog}' ;; esac; done\nexec clang "$@"\n`,
        { mode: 0o755 }
      )
      const compiledC = () => {
        const seen = fs.existsSync(ccLog)
          ? fs
              .readFileSync(ccLog, "utf8")
              .split("\n")
              .filter((l) => l.length > 0)
              .map((l) => path.basename(l))
              .sort()
          : []
        fs.rmSync(ccLog, { force: true })
        return seen
      }
      const cacheRoot = path.join(sqDir, "cache", "nish", "runtime")
      const entries = () => (fs.existsSync(cacheRoot) ? fs.readdirSync(cacheRoot).sort() : [])
      // The entries that hold SQLite's objects rather than the runtime's.
      const sqliteEntries = () =>
        entries().filter((e) => fs.existsSync(path.join(cacheRoot, e, "nish-sqlite.o")))
      const env = (extra = {}) => ({
        ...process.env,
        XDG_CACHE_HOME: path.join(sqDir, "cache"),
        CC: "cc-log",
        PATH: `${tools}:${process.env.PATH}`,
        ...extra,
      })
      const link = (source, out, flags = [], extra = {}) =>
        spawnNish([source, "--link", path.join(sqDir, out), "--profile", "debug", ...flags], {
          cwd: root,
          encoding: "utf8",
          env: env(extra),
        })
      const runOut = (out) => spawnSync(path.join(sqDir, out), [], { encoding: "utf8" })
      // Every runtime unit but the two a wasm page has, which a native link never compiles.
      const runtimeUnits = fs
        .readdirSync(path.join(root, "runtime"))
        .filter((f) => f.endsWith(".c") && !["runtime-wasm.c", "page-libc.c"].includes(f)).length
      const program = "tests/link/sqlite_link/main.ts"
      // The units of runtime/sqlite/: every `.c` but the amalgamation, which the
      // `nish/sqlite` adapter includes so its cursor calls reach SQLite's static
      // functions. `sqliteUnits` (src/driver/run-cache.ts) reads the directory, so a
      // unit added there compiles, lands in the entry and is linked.
      const sqliteC = fs
        .readdirSync(path.join(root, "runtime", "sqlite"))
        .filter((f) => f.endsWith(".c") && f !== "sqlite3.c")
        .sort()
      const vendored = sqliteC.map((f) => f.replace(/\.c$/, ".o"))

      const first = link(program, "first")
      const firstC = compiledC()
      const sq = sqliteEntries()
      const sqEntry = sq.length === 1 ? path.join(cacheRoot, sq[0]) : ""
      check(
        "sqlite-link: the first link of a program that calls SQLite compiles the runtime and runtime/sqlite/ once each",
        first.status === 0 &&
          runOut("first").stdout === "3.54.1 3054001 0\n" &&
          firstC.length === runtimeUnits + sqliteC.length &&
          !firstC.includes("sqlite3.c") &&
          sqliteC.every((u) => firstC.filter((c) => c === u).length === 1),
        first.stderr + firstC.join(", ")
      )
      check(
        "sqlite-link: SQLite's objects are an entry of their own, named by 64 hex digits, holding runtime/sqlite/'s objects and the key alone",
        entries().length === 2 &&
          sqEntry.length > 0 &&
          /^[0-9a-f]{64}$/.test(sq[0]) &&
          fs.readdirSync(sqEntry).sort().join(",") === ["key", ...vendored].join(","),
        entries().join(", ") + (sqEntry.length > 0 ? ` / ${fs.readdirSync(sqEntry).join(", ")}` : "")
      )
      check(
        "sqlite-link: the SQLite entry holds one object for every runtime/sqlite/*.c but sqlite3.c, which nish-sqlite.c includes",
        sqEntry.length > 0 &&
          fs
            .readdirSync(sqEntry)
            .filter((f) => f !== "key")
            .sort()
            .join(",") === vendored.join(","),
        vendored.join(", ")
      )

      // The cursors call SQLite's internal allocator, decoder and B-tree, which
      // expect the connection's mutex held as SQLite's own API holds it. A
      // SQLITE_DEBUG, THREADSAFE=1 build asserts that on every such call, so a
      // helper that calls every exported cursor and key function (walks a table
      // both ways, steps and reads the rowid in one call, seeks a rowid, reads
      // each kind of column, builds integer,
      // text and byte keys and seeks on them) exits 0 only if each takes it.
      {
        const helper = path.join(sqDir, "mutex-held.c")
        const exe = path.join(sqDir, "mutex-held")
        fs.writeFileSync(
          helper,
          `#include <stdint.h>
int32_t nishsqlite_open(const char *, int32_t, const char *);
int32_t nishsqlite_exec(int32_t, const char *);
int32_t nishsqlite_close(int32_t);
int32_t nishsqlite_begin_read(int32_t);
int32_t nishsqlite_end_read(int32_t);
int32_t nishsqlite_cursor_open(int32_t, const char *, const char *);
int32_t nishsqlite_cursor_first(int32_t);
int32_t nishsqlite_cursor_next(int32_t);
int32_t nishsqlite_cursor_close(int32_t);
int64_t nishsqlite_cursor_column_i64(int32_t, int32_t);
int32_t nishsqlite_cursor_column_into(int32_t, int32_t, uint8_t *, uint64_t, int32_t);
int32_t nishsqlite_key_reset(int32_t);
int32_t nishsqlite_key_text(int32_t, const char *);
int32_t nishsqlite_cursor_seek(int32_t, int32_t);
int32_t nishsqlite_cursor_last(int32_t);
int32_t nishsqlite_cursor_previous(int32_t);
int32_t nishsqlite_cursor_seek_rowid(int32_t, int64_t);
int32_t nishsqlite_key_i64(int32_t, int64_t);
int32_t nishsqlite_key_bytes(int32_t, const uint8_t *, uint64_t, int32_t, int32_t);
int32_t nishsqlite_cursor_column_type(int32_t, int32_t);
int64_t nishsqlite_cursor_rowid(int32_t);
int64_t nishsqlite_cursor_next_rowid(int32_t);
int64_t nishsqlite_cursor_previous_rowid(int32_t);
int32_t nishsqlite_cursor_step_status(int32_t);
int main(void) {
  uint8_t buf[512];
  int64_t sum = 0;
  int32_t db = nishsqlite_open(":memory:", 6, 0);
  if (db <= 0 || nishsqlite_exec(db, "CREATE TABLE t (a INTEGER, b TEXT); CREATE INDEX ti ON t (b);"
      " CREATE INDEX ta ON t (a);"
      " WITH RECURSIVE c(x) AS (SELECT 1 UNION ALL SELECT x + 1 FROM c WHERE x < 500)"
      " INSERT INTO t SELECT x, printf('%0300d', x) FROM c") != 0) return 2;
  if (nishsqlite_begin_read(db) != 0) return 3;
  int32_t c = nishsqlite_cursor_open(db, "t", "a,b");
  for (int32_t r = nishsqlite_cursor_first(c); r == 1; r = nishsqlite_cursor_next(c)) {
    sum += nishsqlite_cursor_column_i64(c, 0);
    if (nishsqlite_cursor_column_into(c, 1, buf, sizeof buf, 0) != 300) return 4;
  }
  if (sum != 125250) return 5;
  int32_t i = nishsqlite_cursor_open(db, "ti", "b,rowid");
  if (nishsqlite_key_reset(i) != 0 || nishsqlite_key_text(i, "0") != 0 || nishsqlite_cursor_seek(i, 1) != 1) return 6;
  if (nishsqlite_cursor_last(c) != 1 || nishsqlite_cursor_rowid(c) != 500) return 9;
  if (nishsqlite_cursor_previous(c) != 1 || nishsqlite_cursor_rowid(c) != 499) return 10;
  if (nishsqlite_cursor_column_type(c, 0) != 1 || nishsqlite_cursor_column_type(c, 1) != 3) return 11;
  if (nishsqlite_cursor_seek_rowid(c, 250) != 1 || nishsqlite_cursor_column_i64(c, 0) != 250) return 12;
  int32_t a = nishsqlite_cursor_open(db, "ta", "a,rowid");
  if (nishsqlite_key_reset(a) != 0 || nishsqlite_key_i64(a, 250) != 0 || nishsqlite_cursor_seek(a, 1) != 1 ||
      nishsqlite_cursor_rowid(a) != 250) return 13;
  for (int32_t k = 0; k < 300; k++) buf[k] = k == 299 ? '7' : '0';
  if (nishsqlite_key_reset(i) != 0 || nishsqlite_key_bytes(i, buf, sizeof buf, 0, 300) != 0 ||
      nishsqlite_cursor_seek(i, 1) != 1 || nishsqlite_cursor_rowid(i) != 7) return 14;
  if (nishsqlite_cursor_seek_rowid(c, 250) != 1 || nishsqlite_cursor_next_rowid(c) != 251 ||
      nishsqlite_cursor_previous_rowid(c) != 250 || nishsqlite_cursor_step_status(c) != 100) return 15;
  if (nishsqlite_cursor_last(c) != 1 || nishsqlite_cursor_next_rowid(c) != INT64_MIN ||
      nishsqlite_cursor_step_status(c) != 101) return 16;
  if (nishsqlite_cursor_close(c) != 0 || nishsqlite_end_read(db) != 0) return 7;
  return nishsqlite_close(db) == 0 ? 0 : 8;
}
`
        )
        const built = spawnSync(
          "clang",
          [
            "-O0",
            "-w",
            `-I${path.join(root, "runtime", "sqlite")}`,
            "-DSQLITE_OMIT_SHARED_CACHE",
            "-DSQLITE_DEBUG",
            "-DSQLITE_THREADSAFE=1",
            path.join(root, "runtime", "sqlite", "nish-sqlite.c"),
            helper,
            "-o",
            exe,
            "-lpthread",
            "-lm",
          ],
          { encoding: "utf8" }
        )
        const ran = built.status === 0 ? spawnSync(exe, [], { encoding: "utf8" }) : null
        check(
          "sqlite-link: under SQLITE_DEBUG and THREADSAFE=1 every cursor call holds its connection's mutex (SQLite's asserts pass)",
          ran !== null && ran.status === 0,
          built.stderr + (ran ? `exit ${ran.status} ${ran.signal ?? ""} ${ran.stderr}` : "")
        )
      }

      // A cursor call checks its handle alone, so every route that ends the
      // read must free the cursor first. Two routes no Nish program can provoke
      // on demand: SQLite rolling a read back on its own (an allocation failing
      // inside a statement, as NOMEM, IOERR or FULL do), which only the
      // connection's rollback hook sees; and a handle carried to another thread,
      // whose cursor table is its own under --threads (-DNISH_THREADS). A helper with an allocator that refuses
      // large blocks while one statement runs exits 0 only if the cursor then
      // answers SQLITE_MISUSE (21, negated where a call answers a row) to every
      // call, a thread given the handle gets
      // SQLITE_MISUSE, and a handle of a closed connection's cursor names none
      // of a later connection's. Built without SQLITE_DEBUG: SQLite's own
      // assert in unlockBtreeIfUnused fires on an automatic rollback with a
      // cursor open (docs/security/sqlite.md, open findings).
      {
        const helper = path.join(sqDir, "rolled-back.c")
        const exe = path.join(sqDir, "rolled-back")
        fs.writeFileSync(
          helper,
          `#include <pthread.h>
#include <stdint.h>
#include "sqlite3.h"
int32_t nishsqlite_open(const char *, int32_t, const char *);
int32_t nishsqlite_exec(int32_t, const char *);
int32_t nishsqlite_close(int32_t);
int32_t nishsqlite_begin_read(int32_t);
int32_t nishsqlite_end_read(int32_t);
int32_t nishsqlite_prepare(int32_t, const char *);
int32_t nishsqlite_step(int32_t);
int32_t nishsqlite_finalize(int32_t);
int32_t nishsqlite_cursor_open(int32_t, const char *, const char *);
int32_t nishsqlite_cursor_first(int32_t);
int32_t nishsqlite_cursor_next(int32_t);
int32_t nishsqlite_cursor_close(int32_t);
int64_t nishsqlite_cursor_column_i64(int32_t, int32_t);
int32_t nishsqlite_cursor_column_type(int32_t, int32_t);
int64_t nishsqlite_cursor_rowid(int32_t);
int32_t nishsqlite_key_i64(int32_t, int64_t);
static sqlite3_mem_methods real;
static int refusing;
static void *m_malloc(int n) { return refusing && n > 4096 ? 0 : real.xMalloc(n); }
static void *m_realloc(void *p, int n) { return refusing && n > 4096 ? 0 : real.xRealloc(p, n); }
static void *other_thread(void *h) {
  int32_t c = *(int32_t *)h;
  *(int32_t *)h = nishsqlite_cursor_next(c) == -21 && nishsqlite_cursor_close(c) == 21 ? 0 : 1;
  return 0;
}
static int32_t opened(int32_t db) {
  if (db <= 0 || nishsqlite_exec(db, "CREATE TABLE t (a INTEGER, b TEXT);"
      " WITH RECURSIVE c(x) AS (SELECT 1 UNION ALL SELECT x + 1 FROM c WHERE x < 2000)"
      " INSERT INTO t SELECT x, printf('%050d', x) FROM c") != 0 || nishsqlite_begin_read(db) != 0) return 0;
  int32_t c = nishsqlite_cursor_open(db, "t", "a,b");
  return c > 0 && nishsqlite_cursor_first(c) == 1 ? c : 0;
}
int main(void) {
  sqlite3_config(SQLITE_CONFIG_GETMALLOC, &real);
  sqlite3_mem_methods m = real;
  m.xMalloc = m_malloc;
  m.xRealloc = m_realloc;
  if (sqlite3_config(SQLITE_CONFIG_MALLOC, &m) != 0) return 2;
  int32_t db = nishsqlite_open(":memory:", 6, 0);
  int32_t c = opened(db);
  if (c == 0) return 3;
  int32_t s = nishsqlite_prepare(db, "SELECT length(group_concat(b)) FROM t");
  refusing = 1;
  int32_t stepped = nishsqlite_step(s);
  refusing = 0;
  if (stepped != 7) return 4;
  if (nishsqlite_cursor_next(c) != -21 || nishsqlite_cursor_rowid(c) != 0 || nishsqlite_cursor_column_i64(c, 0) != 0 ||
      nishsqlite_cursor_column_type(c, 0) != -21 || nishsqlite_key_i64(c, 1) != 21 || nishsqlite_cursor_close(c) != 21) return 5;
  if (nishsqlite_finalize(s) != 0 || nishsqlite_close(db) != 0) return 6;
  db = nishsqlite_open(":memory:", 6, 0);
  c = opened(db);
  if (c == 0) return 7;
  int32_t handed = c;
  pthread_t t;
  if (pthread_create(&t, 0, other_thread, &handed) != 0 || pthread_join(t, 0) != 0 || handed != 0) return 8;
  if (nishsqlite_cursor_next(c) != 1 || nishsqlite_close(db) != 0) return 9;
  int32_t later = nishsqlite_open(":memory:", 6, 0);
  int32_t d = opened(later);
  if (d == 0 || d == c || nishsqlite_cursor_next(c) != -21 || nishsqlite_cursor_next(d) != 1) return 10;
  if (nishsqlite_cursor_close(d) != 0 || nishsqlite_end_read(later) != 0) return 11;
  return nishsqlite_close(later) == 0 ? 0 : 12;
}
`
        )
        const built = spawnSync(
          "clang",
          [
            "-O0",
            "-w",
            `-I${path.join(root, "runtime", "sqlite")}`,
            "-DSQLITE_OMIT_SHARED_CACHE",
            "-DSQLITE_THREADSAFE=1",
            "-DNISH_THREADS=1",
            path.join(root, "runtime", "sqlite", "nish-sqlite.c"),
            helper,
            "-o",
            exe,
            "-lpthread",
            "-lm",
          ],
          { encoding: "utf8" }
        )
        const ran = built.status === 0 ? spawnSync(exe, [], { encoding: "utf8" }) : null
        check(
          "sqlite-link: a cursor answers SQLITE_MISUSE after SQLite rolls its read back on its own, on another thread, and after its connection closes",
          ran !== null && ran.status === 0,
          built.stderr + (ran ? `exit ${ran.status} ${ran.signal ?? ""} ${ran.stderr}` : "")
        )
      }

      // The page cache the adapter installs, the default one behind a handle of
      // its own, keeps a bound on its keys that comes back to the database's end
      // after B-tree splits swap page numbers through the lock-byte page's key,
      // so a commit's truncate, with nothing to drop, never reaches pcache1 and
      // its whole-table scan; a truncate with pages to drop still drops them.
      // tests/runtime/sqlite-pcache-test.c is one unit with the adapter and
      // records, under it, which keys the default cache holds.
      {
        const exe = path.join(sqDir, "pcache-park")
        const db = path.join(sqDir, "pcache-park.db")
        for (const f of [db, `${db}-wal`, `${db}-shm`]) {
          fs.rmSync(f, { force: true })
        }
        const built = spawnSync(
          "clang",
          [
            SQLITE_TEST_LEVEL,
            "-w",
            `-I${path.join(root, "runtime", "sqlite")}`,
            "-DSQLITE_OMIT_SHARED_CACHE",
            "-DSQLITE_THREADSAFE=1",
            path.join(root, "tests", "runtime", "sqlite-pcache-test.c"),
            "-o",
            exe,
            "-lpthread",
            "-lm",
          ],
          { encoding: "utf8" }
        )
        const ran = built.status === 0 ? spawnSync(exe, [db], { encoding: "utf8" }) : null
        check(
          "sqlite-link: a commit's truncate after random index keys never reaches pcache1, though splits parked pages past the end, and a rollback's still drops its pages",
          ran !== null && ran.status === 0 && /^\d+ \d+ \d+ \d+\n$/.test(ran.stdout),
          built.stderr + (ran ? `exit ${ran.status} ${ran.signal ?? ""} ${ran.stdout} ${ran.stderr}` : "")
        )
      }

      // The pages of a large page cache on 2 MiB transparent huge pages: the
      // adapter's allocator hook serves pcache1's page allocations from 2 MiB
      // slabs once a cache of 2 MiB or more is asked for, and nothing else.
      // tests/runtime/sqlite-huge-test.c is one unit with the adapter, built
      // with SQLITE_THREADSAFE=2 so four threads share the slabs, then again
      // under ASan and UBSan, where a report is a finding.
      if (process.platform === "linux") {
        const asanProbe = sanitizerProbe(["-fsanitize=address,undefined"])
        const builds = [
          {
            name: "huge-pages",
            flags: [],
            what: "sqlite-link: a default cache engages no slab; a 64 MiB cache's pages are slots of 2 MiB-aligned chunks, each committed whole before it is advised, and read back as the small cache's; a slot's size, realloc and other sizes answer as the default allocator would; a close frees every slot and gives back every chunk but one, and a chunk made again is committed again before it is advised; four threads share the slabs; under a 64 GiB address-space limit the range is an eighth of it; with THP off, the range out of reach, a commit refused or NISH_HUGE_PAGES=0 the work runs the same; under NISH_HUGE_PAGES=eager each chunk is advised first, on huge pages where THP is on",
          },
          {
            name: "huge-pages-asan",
            flags: ["-g", "-fsanitize=address,undefined", "-fno-sanitize-recover=undefined"],
            what: "sqlite-link: the page cache's slabs, engaged, written, freed and shared by four threads, run clean under ASan and UBSan",
            probe: asanProbe,
          },
        ]
        for (const b of builds) {
          if (b.probe) {
            b.probe.skip ? skip(`${b.what}: ${b.probe.skip}`) : check(b.what, false, b.probe.error)
            continue
          }
          const exe = path.join(sqDir, b.name)
          const db = path.join(sqDir, `${b.name}.db`)
          const files = [
            db,
            ...[".as", ".cap", ".off", ".eager", ".m0", ".m1", ".t0", ".t1", ".t2", ".t3"].map(
              (x) => `${db}${x}`
            ),
          ]
          for (const f of files) {
            fs.rmSync(f, { force: true })
          }
          const built = spawnSync(
            "clang",
            [
              SQLITE_TEST_LEVEL,
              "-w",
              ...b.flags,
              `-I${path.join(root, "runtime", "sqlite")}`,
              "-DSQLITE_OMIT_SHARED_CACHE",
              "-DSQLITE_THREADSAFE=2",
              // As a --threads build: memstat off, so no mutex of SQLite's
              // serializes the four threads' calls into the allocator hook.
              "-DSQLITE_DEFAULT_MEMSTATUS=0",
              path.join(root, "tests", "runtime", "sqlite-huge-test.c"),
              "-o",
              exe,
              "-lpthread",
              "-lm",
            ],
            { encoding: "utf8", timeout: 600_000 }
          )
          const ran = built.status === 0 ? spawnSync(exe, [db], { encoding: "utf8", timeout: 300_000 }) : null
          for (const f of files) {
            fs.rmSync(f, { force: true })
          }
          check(
            b.what,
            ran !== null && ran.status === 0 && /^\d+ \d+ \d+\n$/.test(ran.stdout),
            built.stderr + (ran ? `exit ${ran.status} ${ran.signal ?? ""} ${ran.stdout} ${ran.stderr}` : "")
          )
        }
      }

      // An index cursor's rowid, read in place off the record's end by
      // rowid() and by nextRowid's step-and-read, against SQL's rowid at
      // every integer width, past a two-byte record header and
      // off an overflowing record; and SQLITE_MISUSE from a cursor call while
      // the adapter's last-handle cache names that cursor: closed, its read
      // ended, from another thread, a forged generation of its slot.
      // tests/runtime/sqlite-rowid-test.c is one unit with the adapter.
      {
        const exe = path.join(sqDir, "rowid-cache")
        const built = spawnSync(
          "clang",
          [
            SQLITE_TEST_LEVEL,
            "-w",
            `-I${path.join(root, "runtime", "sqlite")}`,
            "-DSQLITE_OMIT_SHARED_CACHE",
            "-DSQLITE_THREADSAFE=2",
            "-DNISH_THREADS=1",
            path.join(root, "tests", "runtime", "sqlite-rowid-test.c"),
            "-o",
            exe,
            "-lpthread",
            "-lm",
          ],
          { encoding: "utf8" }
        )
        const ran =
          built.status === 0
            ? spawnSync(exe, [path.join(sqDir, "rowid-cache.db")], { encoding: "utf8" })
            : null
        check(
          "sqlite-link: an index cursor's rowid is SQL's at every integer width, and a cached cursor handle answers SQLITE_MISUSE once closed, its read ended, from another thread, lent or forged",
          ran !== null && ran.status === 0 && ran.stdout === "156\n",
          built.stderr + (ran ? `exit ${ran.status} ${ran.signal ?? ""} ${ran.stdout} ${ran.stderr}` : "")
        )
      }

      // A row a write has moved under an open cursor, and where readRow's copy
      // into `text` stops. Only a write the adapter makes itself leaves a cursor
      // open, so no Nish program gets here: tests/runtime/sqlite-moved-row-test.c
      // is one unit with the adapter.
      {
        const exe = path.join(sqDir, "moved-row")
        const built = spawnSync(
          "clang",
          [
            SQLITE_TEST_LEVEL,
            "-w",
            `-I${path.join(root, "runtime", "sqlite")}`,
            "-DSQLITE_OMIT_SHARED_CACHE",
            "-DSQLITE_THREADSAFE=2",
            "-DNISH_THREADS=1",
            path.join(root, "tests", "runtime", "sqlite-moved-row-test.c"),
            "-o",
            exe,
            "-lpthread",
            "-lm",
          ],
          { encoding: "utf8" }
        )
        const ran =
          built.status === 0 ? spawnSync(exe, [path.join(sqDir, "moved-row.db")], { encoding: "utf8" }) : null
        check(
          "sqlite-link: a row a write has moved is SQLITE_ABORT to column_into, column_type, read_row, record and lend, and its rowid is 0; read_row writes no byte of text past its length",
          ran !== null && ran.status === 0 && ran.stdout === "ok\n",
          built.stderr + (ran ? `exit ${ran.status} ${ran.signal ?? ""} ${ran.stdout} ${ran.stderr}` : "")
        )
      }

      // seekRowid against a fresh cursor's cold sqlite3BtreeTableMoveto on
      // tables of one, two and three levels (gaps, deleted runs, overflowing
      // records, INT64_MIN and INT64_MAX): every present rowid, every gap and
      // both ends in a seeded order, each followed by a near seek and a random
      // next, previous, nextRowid or previousRowid on both cursors, comparing
      // the answer, the cursor's page, cell and key, the rowid and the record's
      // bytes. tests/runtime/sqlite-seek-test.c is one unit with the adapter.
      {
        const exe = path.join(sqDir, "seek-cold")
        const built = spawnSync(
          "clang",
          [
            SQLITE_TEST_LEVEL,
            "-w",
            `-I${path.join(root, "runtime", "sqlite")}`,
            "-DSQLITE_OMIT_SHARED_CACHE",
            "-DSQLITE_THREADSAFE=2",
            "-DNISH_THREADS=1",
            path.join(root, "tests", "runtime", "sqlite-seek-test.c"),
            "-o",
            exe,
            "-lpthread",
            "-lm",
          ],
          { encoding: "utf8", timeout: 300_000 }
        )
        const ran =
          built.status === 0
            ? spawnSync(exe, [path.join(sqDir, "seek-cold.db")], { encoding: "utf8", timeout: 60_000 })
            : null
        check(
          "sqlite-link: seekRowid lands where a cold sqlite3BtreeTableMoveto does on one, two and three levels, and the next move and record match, from a stepped or cleared cursor's old key too",
          ran !== null && ran.status === 0 && ran.stdout === "21071\n",
          built.stderr + (ran ? `exit ${ran.status} ${ran.signal ?? ""} ${ran.stdout} ${ran.stderr}` : "")
        )
      }

      // countRange's seek from the leaf the cursor is on and its walk's stop on
      // the index's last entry (leaf_seek, count_next), and its count back from
      // where the cursor stands (count_back), against SQL's counts and
      // a cold descent from the root: ASC, DESC, overflowing, one-leaf and
      // empty indexes, every key and gap, near keys, runs of consecutive keys,
      // after first, last and a seek, and after a write saved the cursor.
      // tests/runtime/sqlite-leaf-seek-test.c is one unit with the adapter.
      {
        const exe = path.join(sqDir, "leaf-seek")
        const built = spawnSync(
          "clang",
          [
            SQLITE_TEST_LEVEL,
            "-w",
            `-I${path.join(root, "runtime", "sqlite")}`,
            "-DSQLITE_OMIT_SHARED_CACHE",
            "-DSQLITE_THREADSAFE=2",
            "-DNISH_THREADS=1",
            path.join(root, "tests", "runtime", "sqlite-leaf-seek-test.c"),
            "-o",
            exe,
            "-lpthread",
            "-lm",
          ],
          { encoding: "utf8", timeout: 300_000 }
        )
        const ran =
          built.status === 0
            ? spawnSync(exe, [path.join(sqDir, "leaf-seek.db")], { encoding: "utf8", timeout: 120_000 })
            : null
        check(
          "sqlite-link: countRange seeks from the cursor's own leaf to where a cold descent lands, and counts back from where the cursor stands to the same counts and the same place, with SQL's counts, on ASC, DESC, overflowing, one-leaf and empty indexes and after a write saves the cursor",
          ran !== null && ran.status === 0 && ran.stdout === "39350\n",
          built.stderr + (ran ? `exit ${ran.status} ${ran.signal ?? ""} ${ran.stdout} ${ran.stderr}` : "")
        )
      }

      // The adapter's own record decoding (row_of, field_value, the index
      // rowid's fast path and cursor_record) against corrupt records, under
      // AddressSanitizer: tests/link/std_sqlite_cursor_record/corrupt-record.c
      // says what it corrupts. A toolchain without the sanitizer runtimes is a
      // named skip, as the runtime's sanitizer run is.
      {
        const asan = ["-fsanitize=address,undefined", "-fno-sanitize-recover=undefined"]
        const probe = sanitizerProbe(asan)
        if (probe?.skip) {
          skip(`skipped: sqlite-link: the corrupt-record walk: ${probe.skip}`)
        } else {
          const exe = path.join(sqDir, "corrupt-record")
          const built = spawnSync(
            "clang",
            [
              SQLITE_TEST_LEVEL,
              "-g",
              "-w",
              ...asan,
              `-I${path.join(root, "runtime", "sqlite")}`,
              "-DSQLITE_OMIT_SHARED_CACHE",
              "-DSQLITE_THREADSAFE=1",
              path.join(root, "runtime", "sqlite", "nish-sqlite.c"),
              path.join(root, "tests", "link", "std_sqlite_cursor_record", "corrupt-record.c"),
              "-o",
              exe,
              "-lpthread",
              "-lm",
            ],
            { encoding: "utf8" }
          )
          const ran =
            built.status === 0 ? spawnSync(exe, [path.join(sqDir, "corrupt.db")], { encoding: "utf8" }) : null
          check(
            "sqlite-link: every cursor read of a corrupt record stays inside it (AddressSanitizer)",
            probe === null && ran !== null && ran.status === 0 && Number(ran.stdout) > 800,
            (probe?.error ?? "") +
              built.stderr +
              (ran ? `exit ${ran.status} ${ran.signal ?? ""} ${ran.stdout} ${ran.stderr.slice(0, 4000)}` : "")
          )
        }
      }

      // A cursor's block kept as its shape's spare and taken by the next open
      // (cursor_free, cursor_build): reuse over 1,000 reads with no memory
      // growth and a new handle every open, the old handles still SQLITE_MISUSE,
      // a key's memory released at close, interleaved shapes, a block whose
      // shape entry was replaced kept out of it, schema changes refused, the
      // buffer cap, a write transaction's cursor and the frees at close, under
      // AddressSanitizer (LeakSanitizer with it), UndefinedBehaviorSanitizer
      // and SQLite's asserts. tests/runtime/sqlite-cursor-reuse-test.c is one
      // unit with the adapter.
      {
        const asan = ["-fsanitize=address,undefined", "-fno-sanitize-recover=undefined"]
        const probe = sanitizerProbe(asan)
        if (probe?.skip) {
          skip(`skipped: sqlite-link: the cursor reuse run: ${probe.skip}`)
        } else {
          const exe = path.join(sqDir, "cursor-reuse")
          const built = spawnSync(
            "clang",
            [
              SQLITE_TEST_LEVEL,
              "-g",
              "-w",
              ...asan,
              `-I${path.join(root, "runtime", "sqlite")}`,
              "-DSQLITE_OMIT_SHARED_CACHE",
              "-DSQLITE_THREADSAFE=1",
              "-DSQLITE_DEBUG",
              "-DSQLITE_DEFAULT_MEMSTATUS=1",
              path.join(root, "tests", "runtime", "sqlite-cursor-reuse-test.c"),
              "-o",
              exe,
              "-lpthread",
              "-lm",
            ],
            { encoding: "utf8", timeout: 300_000 }
          )
          const ran =
            built.status === 0
              ? spawnSync(exe, [path.join(sqDir, "cursor-reuse.db")], { encoding: "utf8", timeout: 120_000 })
              : null
          check(
            "sqlite-link: a closed cursor's block is its shape's next open, with a new handle, no key memory kept, no stale shape and nothing leaked (AddressSanitizer, SQLITE_DEBUG)",
            probe === null && ran !== null && ran.status === 0 && ran.stdout === "ok\n",
            (probe?.error ?? "") +
              built.stderr +
              (ran ? `exit ${ran.status} ${ran.signal ?? ""} ${ran.stdout} ${ran.stderr.slice(0, 4000)}` : "")
          )
        }
      }

      // The pages a feed read asks the pager for: begin_read asks for page 1
      // once, and a seek to the row before the cursor's steps back within the
      // leaf instead of descending from the root, falling back to the full seek
      // at a gap or the first row. tests/link/std_sqlite_cursor_feed/feed-fetches.c
      // counts them with sqlite3_db_status and prints the table's depth.
      {
        const exe = path.join(sqDir, "feed-fetches")
        const built = spawnSync(
          "clang",
          [
            SQLITE_TEST_LEVEL,
            "-w",
            `-I${path.join(root, "runtime", "sqlite")}`,
            "-DSQLITE_OMIT_SHARED_CACHE",
            "-DSQLITE_THREADSAFE=1",
            path.join(root, "tests", "link", "std_sqlite_cursor_feed", "feed-fetches.c"),
            "-o",
            exe,
            "-lpthread",
            "-lm",
          ],
          { encoding: "utf8" }
        )
        const ran = built.status === 0 ? spawnSync(exe, [], { encoding: "utf8" }) : null
        check(
          "sqlite-link: begin_read fetches one page, and a seek to the row before steps back within its leaf but at a gap or the first row",
          ran !== null && ran.status === 0 && Number(ran.stdout) >= 2,
          built.stderr + (ran ? `exit ${ran.status} ${ran.signal ?? ""} ${ran.stdout} ${ran.stderr}` : "")
        )
      }

      // What ships of runtime/sqlite/: its units, its headers and its notice.
      // The README's SHA3-256 lines name the two vendored files' bytes, and each
      // of release.yml's presence gates names every shipped file.
      const sqliteSrc = path.join(root, "runtime", "sqlite")
      const shippedSqlite = fs
        .readdirSync(sqliteSrc)
        .filter((f) => /\.[ch]$|^LICENSE/.test(f))
        .map((f) => `runtime/sqlite/${f}`)
      const readme = fs.readFileSync(path.join(sqliteSrc, "README.md"), "utf8")
      const hashes = ["sqlite3.c", "sqlite3.h"].map((f) => [
        f,
        crypto
          .createHash("sha3-256")
          .update(fs.readFileSync(path.join(sqliteSrc, f)))
          .digest("hex"),
      ])
      const unrecorded = hashes.filter(
        ([f, h]) => !new RegExp(`SHA3-256 of \`${f.replace(".", "\\.")}\`.*${h}`).test(readme)
      )
      check(
        "sqlite-link: runtime/sqlite/README.md records the SHA3-256 of sqlite3.c and sqlite3.h as they are",
        unrecorded.length === 0,
        unrecorded.map(([f, h]) => `${f}: ${h}`).join("\n")
      )
      const gates = fs
        .readFileSync(path.join(root, ".github", "workflows", "release.yml"), "utf8")
        .split("\n")
        .filter((l) => /^\s*for f in \S+ /.test(l))
      const ungated = gates.flatMap((line) =>
        shippedSqlite
          .filter((f) => !line.split(/\s+/).includes(f))
          .map((f) => `${f} in: ${line.trim().slice(0, 80)}`)
      )
      check(
        `sqlite-link: each of release.yml's ${gates.length} presence gates names every shipped file of runtime/sqlite/ (${shippedSqlite.join(", ")})`,
        gates.length === 3 && shippedSqlite.length >= 3 && ungated.length === 0,
        gates.length !== 3 ? `expected 3 gates, found ${gates.length}` : ungated.join("\n")
      )

      const second = link(program, "second")
      check(
        "sqlite-link: a second link of it compiles no C and adds no entry",
        second.status === 0 &&
          runOut("second").stdout === "3.54.1 3054001 0\n" &&
          compiledC().length === 0 &&
          entries().length === 2,
        second.stderr
      )

      // A program that does not call SQLite compiles none of it and links none
      // of it: its debug binary, which keeps its symbol table, names no
      // `sqlite3_` function.
      const hello = link("examples/hello.ts", "hello")
      const helloBytes = fs.existsSync(path.join(sqDir, "hello"))
        ? fs.readFileSync(path.join(sqDir, "hello"))
        : null
      check(
        "sqlite-link: a program that does not call SQLite compiles no C, adds no entry and links no SQLite symbol",
        hello.status === 0 &&
          runOut("hello").stdout === "hello from Nish\n" &&
          compiledC().length === 0 &&
          entries().length === 2 &&
          helloBytes !== null &&
          !helloBytes.includes("sqlite3_"),
        hello.stderr
      )
      // A string that names a SQLite function is not a call to one.
      const named = path.join(sqDir, "named.ts")
      fs.writeFileSync(
        named,
        'declare function puts(s: string): i32;\n\nexport const main = (): i32 => {\n  puts("@sqlite3_open");\n  return 0;\n};\n'
      )
      const namedLink = link(named, "named")
      check(
        "sqlite-link: a string constant that names `@sqlite3_open` does not link SQLite",
        namedLink.status === 0 && runOut("named").stdout === "@sqlite3_open\n" && compiledC().length === 0,
        namedLink.stderr
      )
      const namedAdapter = path.join(sqDir, "named-adapter.ts")
      fs.writeFileSync(
        namedAdapter,
        'declare function puts(s: string): i32;\n\nexport const main = (): i32 => {\n  puts("@nishsqlite_open");\n  return 0;\n};\n'
      )
      const namedAdapterLink = link(namedAdapter, "named-adapter")
      check(
        "sqlite-link: a string constant that names `@nishsqlite_open` does not link SQLite",
        namedAdapterLink.status === 0 &&
          runOut("named-adapter").stdout === "@nishsqlite_open\n" &&
          compiledC().length === 0,
        namedAdapterLink.stderr
      )

      // NISH_SQLITE_CFLAGS is in the key, and a -D in it for a default replaces it.
      const flagged = link(program, "flagged", [], { NISH_SQLITE_CFLAGS: "-DSQLITE_THREADSAFE=1" })
      check(
        "sqlite-link: NISH_SQLITE_CFLAGS=-DSQLITE_THREADSAFE=1 compiles runtime/sqlite/ alone again, into a new entry, and replaces the default",
        flagged.status === 0 &&
          runOut("flagged").stdout === "3.54.1 3054001 1\n" &&
          compiledC().join(",") === sqliteC.join(",") &&
          sqliteEntries().length === 2 &&
          entries().length === 3,
        flagged.stderr
      )

      // `nish run` caches the linked program by a key that holds SQLite's
      // sources and flags when the program calls SQLite.
      const run = (extra = {}) =>
        spawnNish(["run", program], { cwd: root, encoding: "utf8", env: env(extra) })
      const ran = run()
      const ranC = compiledC()
      const again = run()
      check(
        "sqlite-link: `nish run` of it prints what the link prints and reuses the cached SQLite objects",
        ran.status === 0 && ran.stdout === "3.54.1 3054001 0\n" && ranC.length === 0,
        ran.stderr + ranC.join(", ")
      )
      check(
        "sqlite-link: a second `nish run` of it compiles no C",
        again.status === 0 && again.stdout === "3.54.1 3054001 0\n" && compiledC().length === 0,
        again.stderr
      )
      const ranFlagged = run({ NISH_SQLITE_CFLAGS: "-DSQLITE_THREADSAFE=1" })
      check(
        "sqlite-link: `nish run` under a different NISH_SQLITE_CFLAGS links again rather than run the program cached for the default",
        ranFlagged.status === 0 && ranFlagged.stdout === "3.54.1 3054001 1\n",
        ranFlagged.stderr
      )

      // build.sh by itself: the IR of the program, linked without the cache.
      const irDir = path.join(sqDir, "ir")
      const emitted = spawnNish(["-o", `${irDir}/`, program], { cwd: root, encoding: "utf8" })
      const lls = emitted.status === 0 ? fs.readdirSync(irDir).map((f) => path.join(irDir, f)) : []
      const buildSh = (args, extra = {}) =>
        spawnSync("bash", [path.join(root, "scripts", "build.sh"), ...args], {
          cwd: root,
          encoding: "utf8",
          env: { ...process.env, ...extra },
        })
      const runtimeC = path.join(root, "runtime", "runtime.c")
      const wasm = buildSh([...lls, "-o", path.join(sqDir, "refused.wasm"), "--profile", "wasm"])
      check(
        "sqlite-link: the wasm profile refuses a module that calls SQLite with exit 2, naming wasi",
        lls.length === 2 &&
          wasm.status === 2 &&
          wasm.stderr.includes("calls SQLite") &&
          wasm.stderr.includes("wasi"),
        emitted.stderr + wasm.stderr
      )
      // A tree with the script and the runtime but no runtime/sqlite/: a program
      // that does not call SQLite links as before, and one that does is refused.
      const bare = path.join(sqDir, "bare")
      fs.mkdirSync(path.join(bare, "scripts"), { recursive: true })
      fs.mkdirSync(path.join(bare, "runtime"), { recursive: true })
      fs.copyFileSync(path.join(root, "scripts", "build.sh"), path.join(bare, "scripts", "build.sh"))
      for (const file of fs.readdirSync(path.join(root, "runtime"))) {
        if (/\.(c|h)$/.test(file)) {
          fs.copyFileSync(path.join(root, "runtime", file), path.join(bare, "runtime", file))
        }
      }
      const helloIr = path.join(sqDir, "hello-ir")
      const helloEmitted = spawnNish(["-o", `${helloIr}/`, "examples/hello.ts"], {
        cwd: root,
        encoding: "utf8",
      })
      const helloLls =
        helloEmitted.status === 0 ? fs.readdirSync(helloIr).map((f) => path.join(helloIr, f)) : []
      const bareSh = (args) =>
        spawnSync(
          "bash",
          [path.join(bare, "scripts", "build.sh"), ...args, path.join(bare, "runtime", "runtime.c")],
          {
            cwd: root,
            encoding: "utf8",
          }
        )
      const bareHello = bareSh([...helloLls, "-o", path.join(sqDir, "bare-hello")])
      const bareHelloRan =
        bareHello.status === 0 ? spawnSync(path.join(sqDir, "bare-hello"), [], { encoding: "utf8" }) : null
      check(
        "sqlite-link: without runtime/sqlite/, build.sh still links a program that does not call SQLite",
        helloLls.length > 0 && bareHelloRan !== null && bareHelloRan.stdout === "hello from Nish\n",
        helloEmitted.stderr + bareHello.stderr
      )
      const bareSqlite = bareSh([...lls, "-o", path.join(sqDir, "bare-sqlite")])
      check(
        "sqlite-link: without runtime/sqlite/, build.sh refuses a program that calls SQLite with exit 2",
        lls.length === 2 &&
          bareSqlite.status === 2 &&
          bareSqlite.stderr.includes("runtime/sqlite/ is not there"),
        bareSqlite.stderr
      )
      const missing = buildSh([
        ...lls,
        runtimeC,
        "--sqlite-from",
        path.join(sqDir, "empty"),
        "-o",
        path.join(sqDir, "missing"),
      ])
      check(
        "sqlite-link: build.sh --sqlite-from a directory without runtime/sqlite/'s objects fails with exit 2, naming one",
        missing.status === 2 && vendored.some((o) => missing.stderr.includes(`${o} is missing`)),
        missing.stderr
      )
      const objects = path.join(sqDir, "objects")
      const compiled = buildSh(["--sqlite-objects", objects])
      const fromObjects = buildSh([
        ...lls,
        runtimeC,
        "--sqlite-from",
        objects,
        "-o",
        path.join(sqDir, "from"),
      ])
      check(
        "sqlite-link: build.sh --sqlite-objects compiles runtime/sqlite/ alone, printing nothing, and --sqlite-from links it",
        compiled.status === 0 &&
          compiled.stdout === "" &&
          fs.readdirSync(objects).sort().join(",") === vendored.join(",") &&
          fromObjects.status === 0 &&
          runOut("from").stdout === "3.54.1 3054001 0\n",
        compiled.stderr + fromObjects.stderr
      )
      for (const [what, args, says] of [
        ["an input", [runtimeC, "--sqlite-objects", objects], "alone"],
        ["--runtime-objects", ["--sqlite-objects", objects, "--runtime-objects", objects], "alone"],
        ["--sqlite-from", ["--sqlite-objects", objects, "--sqlite-from", objects], "two different builds"],
        ["--profile wasm", ["--sqlite-objects", objects, "--profile", "wasm"], "debug, speed and size"],
        ["--profile wasi", ["--sqlite-objects", objects, "--profile", "wasi"], "debug, speed and size"],
        ["--profile napi", ["--sqlite-objects", objects, "--profile", "napi"], "debug, speed and size"],
        ["--pgo-generate", ["--sqlite-objects", objects, "--profile", "speed", "--pgo-generate"], "--pgo-*"],
      ]) {
        const r = buildSh(args)
        check(
          `sqlite-link: build.sh --sqlite-objects refuses ${what} with exit 2`,
          r.status === 2 && r.stderr.includes(says),
          r.stderr
        )
      }

      // `--help` prints the script's whole header comment, so the lines that
      // document the SQLite flags, at its end, are in it.
      const help = buildSh(["--help"])
      check(
        "sqlite-link: build.sh --help prints its header comment to the end, the --sqlite-from lines included",
        help.status === 0 &&
          help.stdout.includes("#   --sqlite-from <dir>") &&
          help.stdout.includes(
            "# All four refuse the wasm, wasi and napi profiles and --pgo-*, with exit 2.\n"
          ) &&
          !help.stdout.includes("set -euo pipefail"),
        help.stdout.slice(-400)
      )

      // A unit and a header added to runtime/sqlite/, in a copied package so the
      // checkout's directory is never edited: each changes the SQLite entry's key,
      // the new object lands in the new entry, and a cached link still runs. The
      // program linked after the unit calls it, so the unit's object is linked
      // from the entry (build.sh's `--sqlite-from` loop), not only compiled.
      const sqCopy = path.join(sqDir, "package")
      fs.mkdirSync(path.join(sqCopy, "bin"), { recursive: true })
      fs.copyFileSync(NISH, path.join(sqCopy, "bin", "nish"))
      fs.chmodSync(path.join(sqCopy, "bin", "nish"), 0o755)
      for (const dir of ["scripts", "runtime", "std"]) {
        fs.cpSync(path.join(root, dir), path.join(sqCopy, dir), { recursive: true })
      }
      const linkSqCopy = (out, source = program) =>
        spawnSync(
          path.join(sqCopy, "bin", "nish"),
          withAllowPanics(path.join(sqCopy, "bin", "nish"), [
            source,
            "--link",
            path.join(sqDir, out),
            "--profile",
            "debug",
          ]),
          {
            cwd: root,
            encoding: "utf8",
            env: env(),
          }
        )
      const callsUnit = path.join(sqDir, "calls-unit.ts")
      fs.writeFileSync(
        callsUnit,
        [
          "declare function sqlite3_libversion(): string;",
          "declare function throwaway_unit(): i32;",
          "",
          "export const main = (): i32 => {",
          "  console.log(`${sqlite3_libversion()} ${throwaway_unit()}`);",
          "  return 0;",
          "};",
          "",
        ].join("\n")
      )
      const copyBase = linkSqCopy("copy-base")
      compiledC()
      const baseEntries = sqliteEntries()
      fs.writeFileSync(
        path.join(sqCopy, "runtime", "sqlite", "nish_throwaway.h"),
        "int throwaway_unit(void);\n"
      )
      const withHeader = linkSqCopy("copy-header")
      const headerC = compiledC()
      const headerEntries = sqliteEntries().filter((e) => !baseEntries.includes(e))
      check(
        "sqlite-link: a header added to runtime/sqlite/ changes the SQLite entry's key, and the link recompiles SQLite into a new entry",
        copyBase.status === 0 &&
          withHeader.status === 0 &&
          runOut("copy-header").stdout === "3.54.1 3054001 0\n" &&
          headerC.join(",") === sqliteC.join(",") &&
          headerEntries.length === 1,
        `${copyBase.stderr}${withHeader.stderr}compiled: ${headerC.join(", ")}; new entries: ${headerEntries.join(", ")}`
      )
      fs.writeFileSync(
        path.join(sqCopy, "runtime", "sqlite", "nish_throwaway.c"),
        '#include "nish_throwaway.h"\n\nint throwaway_unit(void) { return 7; }\n'
      )
      const withUnit = linkSqCopy("copy-unit", callsUnit)
      const unitC = compiledC()
      const unitEntries = sqliteEntries().filter(
        (e) => !baseEntries.includes(e) && !headerEntries.includes(e)
      )
      const unitEntry = unitEntries.length === 1 ? path.join(cacheRoot, unitEntries[0]) : ""
      const reused = linkSqCopy("copy-unit-again", callsUnit)
      const reusedC = compiledC()
      check(
        "sqlite-link: a unit added to runtime/sqlite/ compiles into a new SQLite entry beside nish-sqlite.o, links into a program that calls it, and a second link reuses it",
        withUnit.status === 0 &&
          runOut("copy-unit").stdout === "3.54.1 7\n" &&
          unitC.join(",") === [...sqliteC, "nish_throwaway.c"].sort().join(",") &&
          unitEntry.length > 0 &&
          fs.readdirSync(unitEntry).sort().join(",") ===
            ["key", ...vendored, "nish_throwaway.o"].sort().join(",") &&
          reused.status === 0 &&
          runOut("copy-unit-again").stdout === "3.54.1 7\n" &&
          reusedC.length === 0 &&
          sqliteEntries().length === baseEntries.length + 2,
        `${withUnit.stderr}${reused.stderr}compiled: ${unitC.join(", ")}, then ${reusedC.join(", ")}; new entries: ${unitEntries.join(", ")}` +
          (unitEntry.length > 0 ? ` / ${fs.readdirSync(unitEntry).join(", ")}` : "")
      )

      // The second prefix alone triggers the link: the program declares only an
      // adapter-style `nishsqlite_` function, defined in a unit added to the
      // copy's runtime/sqlite/, which answers SQLite's version number.
      fs.writeFileSync(
        path.join(sqCopy, "runtime", "sqlite", "nishsqlite_probe.c"),
        '#include "sqlite3.h"\n\nint nishsqlite_probe(void) { return sqlite3_libversion_number(); }\n'
      )
      const callsAdapter = path.join(sqDir, "calls-adapter.ts")
      fs.writeFileSync(
        callsAdapter,
        [
          "declare function nishsqlite_probe(): i32;",
          "",
          "export const main = (): i32 => {",
          "  console.log(`${nishsqlite_probe()}`);",
          "  return 0;",
          "};",
          "",
        ].join("\n")
      )
      const adapterLink = linkSqCopy("copy-adapter", callsAdapter)
      const adapterC = compiledC()
      check(
        "sqlite-link: a module whose only SQLite declaration is a `nishsqlite_` function links runtime/sqlite/ in",
        adapterLink.status === 0 &&
          runOut("copy-adapter").stdout === "3054001\n" &&
          adapterC.includes("nishsqlite_probe.c") &&
          adapterC.includes("nish-sqlite.c"),
        `${adapterLink.stderr}compiled: ${adapterC.join(", ")}`
      )

      // The cursor programs under flags the default build leaves off. Under
      // SQLITE_DEBUG SQLite's own asserts run, so a cursor left open across a
      // transaction's end, or a call on one it closed, would abort here rather
      // than read freed memory quietly.
      const staleDir = path.join("tests", "link", "std_sqlite_cursor_stale")
      const staleDebug = link(path.join(staleDir, "main.ts"), "stale-debug", [], {
        NISH_SQLITE_CFLAGS: "-DSQLITE_DEBUG",
      })
      const staleRun = staleDebug.status === 0 ? runOut("stale-debug") : null
      check(
        "sqlite-link: std_sqlite_cursor_stale passes with SQLite's asserts on (-DSQLITE_DEBUG)",
        staleRun !== null &&
          staleRun.status === 0 &&
          staleRun.stdout === fs.readFileSync(path.join(root, staleDir, "expected.out"), "utf8"),
        staleDebug.stderr + (staleRun ? staleRun.stdout.slice(-2000) + staleRun.stderr : "")
      )
      // The shape cache frees its KeyInfo references at close; SQLite asserts
      // that a free through a connection holds that connection's mutex.
      const shapesDir = path.join("tests", "link", "std_sqlite_cursor_shapes")
      const shapesDebug = link(path.join(shapesDir, "main.ts"), "shapes-debug", [], {
        NISH_SQLITE_CFLAGS: "-DSQLITE_DEBUG",
      })
      const shapesRun = shapesDebug.status === 0 ? runOut("shapes-debug") : null
      check(
        "sqlite-link: std_sqlite_cursor_shapes passes with SQLite's asserts on (-DSQLITE_DEBUG)",
        shapesRun !== null &&
          shapesRun.status === 0 &&
          shapesRun.stdout === fs.readFileSync(path.join(root, shapesDir, "expected.out"), "utf8"),
        shapesDebug.stderr + (shapesRun ? shapesRun.stdout.slice(-2000) + shapesRun.stderr : "")
      )

      // SQLITE_OMIT_UTF16 is not a default: a program may declare SQLite's
      // UTF-16 functions, and the default SQLite must still define them. The
      // calls take null handles, which SQLite answers without a connection
      // (columnMem's null value, errmsg16's static out-of-memory text).
      const utf16Source = path.join(sqDir, "utf16.ts")
      fs.writeFileSync(
        utf16Source,
        [
          "declare function sqlite3_column_text16(stmt: CPtr | null, i: i32): CPtr | null;",
          "declare function sqlite3_errmsg16(db: CPtr | null): CPtr | null;",
          "declare function sqlite3_compileoption_used(name: string): i32;",
          'console.log(`OMIT_UTF16 ${sqlite3_compileoption_used("OMIT_UTF16")}`);',
          "console.log(`column_text16 null ${sqlite3_column_text16(null, 0) === null ? 1 : 0}`);",
          "console.log(`errmsg16 set ${sqlite3_errmsg16(null) !== null ? 1 : 0}`);",
          "",
        ].join("\n")
      )
      const utf16 = link(utf16Source, "utf16")
      const utf16Run = utf16.status === 0 ? runOut("utf16") : null
      check(
        "sqlite-link: the default SQLite keeps its UTF-16 functions: a program declaring sqlite3_column_text16 and sqlite3_errmsg16 links and runs",
        utf16Run !== null &&
          utf16Run.status === 0 &&
          utf16Run.stdout === "OMIT_UTF16 0\ncolumn_text16 null 1\nerrmsg16 set 1\n",
        utf16.stderr + (utf16Run ? utf16Run.stdout + utf16Run.stderr : "")
      )
      // The UTF-16 functions are what the opt-in removes: the same program
      // built under it fails to link, and the link names both missing
      // symbols on an undefined-reference line (lld: "undefined symbol:", GNU
      // ld: "undefined reference to").
      const omit = { NISH_SQLITE_CFLAGS: "-DSQLITE_OMIT_UTF16" }
      compiledC()
      const utf16Omit = link(utf16Source, "utf16-omit", [], omit)
      // The first link under the opt-in compiles runtime/sqlite/ for it; every
      // later one reuses that entry and prints nothing of the compile.
      const omitC = compiledC()
      check(
        "sqlite-link: under NISH_SQLITE_CFLAGS=-DSQLITE_OMIT_UTF16, a program declaring sqlite3_column_text16 and sqlite3_errmsg16 fails to link on both symbols",
        utf16Omit.status !== 0 &&
          utf16Omit.status !== null &&
          /undefined (reference|symbol).*sqlite3_column_text16/.test(utf16Omit.stderr) &&
          /undefined (reference|symbol).*sqlite3_errmsg16/.test(utf16Omit.stderr),
        `status ${utf16Omit.status}\n${utf16Omit.stderr}`
      )
      // -DSQLITE_OMIT_UTF16 is the opt-in (docs/guide/using-nish/cli.md): the
      // whole statement API of nish/sqlite answers as it does by default
      // (std_sqlite's expected output), the option reads 1, and a cursor reads
      // the same bytes as the default build's. Its encoding check reads the
      // file's text-encoding header, not `PRAGMA main.encoding` (a pragma the
      // option removes), both inside a read transaction and inside a write one
      // (where the adapter caches no shape).
      const stdSqliteDir = path.join("tests", "link", "std_sqlite")
      const stdOmit = link(path.join(stdSqliteDir, "main.ts"), "std-omit-utf16", [], omit)
      const stdOmitRun = stdOmit.status === 0 ? runOut("std-omit-utf16") : null
      check(
        "sqlite-link: under NISH_SQLITE_CFLAGS=-DSQLITE_OMIT_UTF16, std_sqlite prints its expected output",
        stdOmitRun !== null &&
          stdOmitRun.status === 0 &&
          stdOmitRun.stdout === fs.readFileSync(path.join(root, stdSqliteDir, "expected.out"), "utf8"),
        stdOmit.stderr + (stdOmitRun ? stdOmitRun.stdout.slice(-2000) + stdOmitRun.stderr : "")
      )
      // SQL functions keep their state per thread, which `--threads` builds the
      // unit for: the same program answers the same.
      const functionsDir = path.join("tests", "link", "std_sqlite_functions")
      const functionsThreads = link(path.join(functionsDir, "main.ts"), "functions-threads", ["--threads"])
      const functionsRun = functionsThreads.status === 0 ? runOut("functions-threads") : null
      check(
        "sqlite-link: under --threads, std_sqlite_functions prints its expected output",
        functionsRun !== null &&
          functionsRun.status === 0 &&
          functionsRun.stdout === fs.readFileSync(path.join(root, functionsDir, "expected.out"), "utf8"),
        functionsThreads.stderr + (functionsRun ? functionsRun.stdout.slice(-2000) + functionsRun.stderr : "")
      )
      // A result SQLite holds no value for fails the step. The default limit is
      // 1,000,000,000 bytes, so this build lowers it: SQLite refuses to compile
      // with a longer statement than a value, hence the second define.
      const bigSource = path.join(sqDir, "function-too-big.ts")
      fs.writeFileSync(
        bigSource,
        [
          'import { FunctionCall, OPEN_CREATE, OPEN_READWRITE, openDatabase, stepWith } from "nish/sqlite";',
          "const filled = (call: i32): void => {",
          "  const f = new FunctionCall(call);",
          "  const n = toI32(f.argI64(1));",
          "  const buf = new Array<u8>(n);",
          "  for (let i = 0; i < buf.length; i++) buf[i] = 97;",
          "  switch (toI32(f.argI64(0))) {",
          "    case 1:",
          "      f.resultText(String.fromBytes(buf, 0, n));",
          "      break;",
          "    case 2:",
          "      f.resultTextBytes(buf, 0, n);",
          "      break;",
          "    default:",
          "      f.resultBlob(buf, 0, n);",
          "  }",
          "};",
          "export const main = (): i32 => {",
          '  const db = openDatabase(":memory:", OPEN_READWRITE | OPEN_CREATE).expect("open");',
          '  db.createFunction(1, "filled", 2, false).expect("createFunction");',
          '  const st = db.prepare("SELECT length(filled(?1, ?2))").expect("prepare");',
          "  for (let kind = 1; kind <= 3; kind++) {",
          "    for (let n = 1000; n <= 1001; n++) {",
          '      st.bindI64(1, toI64(kind)).expect("bind");',
          '      st.bindI64(2, toI64(n)).expect("bind");',
          "      const row = stepWith(st, filled);",
          "      console.log(row.isErr() ? `${kind} ${n} ${row.error} ${st.error(row.error).message}` : `${kind} ${n} ${st.columnI64(0)}`);",
          "      st.reset().isOk();",
          "    }",
          "  }",
          "  return 0;",
          "};",
          "",
        ].join("\n")
      )
      const big = link(bigSource, "function-too-big", [], {
        NISH_SQLITE_CFLAGS: "-DSQLITE_MAX_LENGTH=1000 -DSQLITE_MAX_SQL_LENGTH=1000",
      })
      const bigRun = big.status === 0 ? runOut("function-too-big") : null
      check(
        "sqlite-link: under a limit of 1000 bytes, an SQL function's result of 1001 fails the step with SQLITE_TOOBIG, set as text, as text bytes and as a blob",
        bigRun !== null &&
          bigRun.status === 0 &&
          bigRun.stdout ===
            [1, 2, 3].map((kind) => `${kind} 1000 1000\n${kind} 1001 18 string or blob too big\n`).join(""),
        big.stderr + (bigRun ? bigRun.stdout + bigRun.stderr : "")
      )
      const walkSource = [
        "const walk = (db: Database, buf: u8[], label: string): void => {",
        '  const cur = db.openCursor("t", "a,b");',
        "  if (!cur.isOk()) {",
        "    console.log(`${label} cursor refused ${cur.error.code}`);",
        "    return;",
        "  }",
        "  const c = cur.value;",
        '  let on = c.first().expect("first");',
        "  while (on) {",
        '    const n = c.columnInto(1, buf, 0).expect("columnInto");',
        "    console.log(`${label} ${c.rowid()} ${n} ${String.fromBytes(buf, 0, n)}`);",
        '    on = c.next().expect("next");',
        "  }",
        "};",
      ]
      const optInSource = path.join(sqDir, "omit-utf16.ts")
      fs.writeFileSync(
        optInSource,
        [
          'import { Database, OPEN_CREATE, OPEN_READWRITE, openDatabase } from "nish/sqlite";',
          ...walkSource,
          "export const main = (): i32 => {",
          '  const db = openDatabase(":memory:", OPEN_READWRITE | OPEN_CREATE).expect("open");',
          "  db.exec(\"CREATE TABLE t(a INTEGER PRIMARY KEY, b TEXT); INSERT INTO t VALUES (1, 'ünïcödé'), (2, 'plain')\").expect(\"exec\");",
          "  const st = db",
          "    .prepare(\"SELECT sqlite_compileoption_used('OMIT_UTF16'), upper(b), length(b), hex(b), b < 'z' FROM t WHERE a = 1\")",
          '    .expect("prepare");',
          '  st.step().expect("step");',
          "  console.log(`OMIT_UTF16 ${st.columnI64(0)}`);",
          '  console.log(`${st.columnText(1) ?? "null"} ${st.columnI64(2)} ${st.columnText(3) ?? "null"} ${st.columnI64(4)}`);',
          '  st.finalize().expect("finalize");',
          "  const buf = new Array<u8>(64);",
          '  db.beginRead().expect("beginRead");',
          '  walk(db, buf, "read");',
          '  db.endRead().expect("endRead");',
          '  db.begin().expect("begin");',
          '  db.exec("INSERT INTO t VALUES (3, \'ÿ€\')").expect("insert");',
          '  walk(db, buf, "write");',
          '  db.commit().expect("commit");',
          "  return 0;",
          "};",
          "",
        ].join("\n")
      )
      const optInDefault = link(optInSource, "omit-utf16-default")
      const optIn = link(optInSource, "omit-utf16", [], omit)
      const optInDefaultRun = optInDefault.status === 0 ? runOut("omit-utf16-default") : null
      const optInRun = optIn.status === 0 ? runOut("omit-utf16") : null
      const optInRows =
        "üNïCöDé 7 C3BC6EC3AF63C3B664C3A9 0\n" +
        "read 1 11 ünïcödé\nread 2 5 plain\n" +
        "write 1 11 ünïcödé\nwrite 2 5 plain\nwrite 3 5 ÿ€\n"
      check(
        "sqlite-link: NISH_SQLITE_CFLAGS=-DSQLITE_OMIT_UTF16 links nish/sqlite, reads OMIT_UTF16 1, and answers SQL and cursors (in a read and a write transaction) byte for byte as the default does",
        optInDefaultRun !== null &&
          optInDefaultRun.status === 0 &&
          optInDefaultRun.stdout === `OMIT_UTF16 0\n${optInRows}` &&
          optInRun !== null &&
          optInRun.status === 0 &&
          optInRun.stdout === `OMIT_UTF16 1\n${optInRows}`,
        optInDefault.stderr +
          optIn.stderr +
          (optInDefaultRun ? optInDefaultRun.stdout + optInDefaultRun.stderr : "") +
          (optInRun ? optInRun.stdout + optInRun.stderr : "")
      )
      // The opt-in builds with no warning (#2693): an option that leaves a
      // function or variable of the amalgamation or nish-sqlite.c unused, or a
      // macro defined twice, would show here. The compile is utf16Omit's, so
      // its stderr carries clang's output beside the two undefined symbols.
      const omitLinks = [utf16Omit, stdOmit, optIn]
      check(
        "sqlite-link: under NISH_SQLITE_CFLAGS=-DSQLITE_OMIT_UTF16, runtime/sqlite/ compiles with no compiler warning, and no opt-in link prints one",
        sqliteC.every((u) => omitC.includes(u)) && omitLinks.every((r) => !/warning:/i.test(r.stderr)),
        `compiled: ${omitC.join(", ")}\n${omitLinks.map((r) => r.stderr).join("")}`
      )
      // A UTF-16 file, written by the default build. The default reads its text
      // as UTF-8 and refuses a cursor on it (SQLITE_SCHEMA: a cursor answers
      // stored bytes as they are, so the header check refuses any encoding but
      // UTF-8). The opt-in cannot read the file at all: its schema text is
      // UTF-16, which it parses as UTF-8, so a prepare answers SQLITE_CORRUPT.
      const utf16Db = path.resolve(sqDir, "utf16le.db")
      fs.rmSync(utf16Db, { force: true })
      const utf16WriterSource = path.join(sqDir, "utf16-writer.ts")
      fs.writeFileSync(
        utf16WriterSource,
        [
          'import { OPEN_CREATE, OPEN_READWRITE, openDatabase } from "nish/sqlite";',
          `const db = openDatabase(${JSON.stringify(utf16Db)}, OPEN_READWRITE | OPEN_CREATE).expect("open");`,
          "db.exec(\"PRAGMA encoding = 'UTF-16le'; CREATE TABLE t(a INTEGER PRIMARY KEY, b TEXT); INSERT INTO t VALUES (1, 'é')\").expect(\"exec\");",
          'db.close().expect("close");',
          "",
        ].join("\n")
      )
      const utf16ReaderSource = path.join(sqDir, "utf16-reader.ts")
      fs.writeFileSync(
        utf16ReaderSource,
        [
          'import { Database, OPEN_READONLY, openDatabase } from "nish/sqlite";',
          ...walkSource,
          "export const main = (): i32 => {",
          `  const db = openDatabase(${JSON.stringify(utf16Db)}, OPEN_READONLY).expect("open");`,
          '  const prepared = db.prepare("SELECT b FROM t");',
          "  if (!prepared.isOk()) {",
          "    console.log(`prepare refused ${prepared.error.code}`);",
          "    return 0;",
          "  }",
          "  const st = prepared.value;",
          '  st.step().expect("step");',
          "  const buf = new Array<u8>(64);",
          '  const n = st.columnInto(0, buf, 0).expect("columnInto");',
          '  let bytes = "";',
          "  for (let i = 0; i < n; i++) {",
          "    bytes = `${bytes} ${buf[i]}`;",
          "  }",
          "  console.log(`bytes${bytes}`);",
          '  st.finalize().expect("finalize");',
          '  db.beginRead().expect("beginRead");',
          '  walk(db, buf, "utf16");',
          '  db.endRead().expect("endRead");',
          "  return 0;",
          "};",
          "",
        ].join("\n")
      )
      const utf16Writer = link(utf16WriterSource, "utf16-writer")
      const utf16WriterRun = utf16Writer.status === 0 ? runOut("utf16-writer") : null
      const utf16Reader = link(utf16ReaderSource, "utf16-reader")
      const utf16ReaderOmit = link(utf16ReaderSource, "utf16-reader-omit", [], omit)
      const utf16ReaderRun =
        utf16WriterRun?.status === 0 && utf16Reader.status === 0 ? runOut("utf16-reader") : null
      const utf16ReaderOmitRun =
        utf16WriterRun?.status === 0 && utf16ReaderOmit.status === 0 ? runOut("utf16-reader-omit") : null
      check(
        "sqlite-link: a UTF-16 file the default build wrote reads as UTF-8 there with its cursor refused (SQLITE_SCHEMA), and answers SQLITE_CORRUPT to a prepare under -DSQLITE_OMIT_UTF16",
        utf16ReaderRun !== null &&
          utf16ReaderRun.status === 0 &&
          utf16ReaderRun.stdout === "bytes 195 169\nutf16 cursor refused 17\n" &&
          utf16ReaderOmitRun !== null &&
          utf16ReaderOmitRun.status === 0 &&
          utf16ReaderOmitRun.stdout === "prepare refused 11\n",
        utf16Writer.stderr +
          (utf16WriterRun ? utf16WriterRun.stdout + utf16WriterRun.stderr : "") +
          utf16Reader.stderr +
          utf16ReaderOmit.stderr +
          (utf16ReaderRun ? utf16ReaderRun.stdout + utf16ReaderRun.stderr : "") +
          (utf16ReaderOmitRun ? utf16ReaderOmitRun.stdout + utf16ReaderOmitRun.stderr : "")
      )
      // countRange's program with SQLite's counters and asserts on. Its steady
      // seek and count loop is then measured, not trivially flat: its last line
      // says the counters ran, and the rest is the default build's output.
      const countDir = path.join("tests", "link", "std_sqlite_cursor_count")
      const countDebug = link(path.join(countDir, "main.ts"), "count-memstatus", [], {
        NISH_SQLITE_CFLAGS: "-DSQLITE_DEFAULT_MEMSTATUS=1 -DSQLITE_DEBUG",
      })
      const countRun = countDebug.status === 0 ? runOut("count-memstatus") : null
      check(
        "sqlite-link: std_sqlite_cursor_count's countRange reuses its buffer: no allocation after the first pass (SQLITE_DEFAULT_MEMSTATUS=1, -DSQLITE_DEBUG)",
        countRun !== null &&
          countRun.status === 0 &&
          countRun.stdout ===
            fs
              .readFileSync(path.join(root, countDir, "expected.out"), "utf8")
              .replace("memory counted: false\n", "memory counted: true\n"),
        countDebug.stderr + (countRun ? countRun.stdout.slice(-2000) + countRun.stderr : "")
      )
      // The default build has no virtual-table module, so the schema program
      // makes an rtree only when SQLite is built with one.
      const rtree = link(
        path.join("tests", "link", "std_sqlite_cursor_schema", "main.ts"),
        "schema-rtree",
        [],
        {
          NISH_SQLITE_CFLAGS: "-DSQLITE_ENABLE_RTREE",
        }
      )
      const rtreeRun = rtree.status === 0 ? runOut("schema-rtree") : null
      check(
        "sqlite-link: with -DSQLITE_ENABLE_RTREE, openCursor refuses an rtree virtual table and its shadow table",
        rtreeRun !== null &&
          rtreeRun.status === 0 &&
          rtreeRun.stdout.includes("PASS  rtree: a virtual table is refused") &&
          rtreeRun.stdout.includes("PASS  rtree: and its shadow table"),
        rtree.stderr + (rtreeRun ? rtreeRun.stdout.slice(-2000) + rtreeRun.stderr : "")
      )
      // A scan holds its memory flat: after the first row, stepping a cursor over
      // 10,000 rows and reading their columns allocates nothing SQLite's own
      // counters see (SQLITE_DEFAULT_MEMSTATUS=1 turns them on). The second line
      // is the other routes: integer-key seeks on an index, then a table walked
      // backwards from last() reading 5,000-byte text that spills past a 4 KiB
      // page onto overflow pages. The first such read grows the cursor's record
      // buffer and SQLite's overflow-page cache once, so this run measures two
      // passes after a first full one, and checks the first pass did grow.
      const memTs = path.join(sqDir, "cursor-memory.ts")
      fs.writeFileSync(
        memTs,
        [
          'import { Cursor, OPEN_CREATE, OPEN_READWRITE, SEEK_GE, openDatabase } from "nish/sqlite";',
          "",
          "declare function sqlite3_memory_used(): i64;",
          "declare function sqlite3_memory_highwater(reset: i32): i64;",
          "",
          "const pass = (idx: Cursor, tab: Cursor, buf: u8[]): i64 => {",
          "  let got = toI64(0);",
          "  for (let k = 0; k < 1000; k = k + 7) {",
          '    idx.keyReset().expect("keyReset");',
          '    idx.keyI64(toI64(k)).expect("keyI64");',
          '    if (idx.seek(SEEK_GE).expect("seek")) got = got + idx.rowid();',
          "  }",
          '  let more = tab.last().expect("last");',
          "  while (more) {",
          '    got = got + toI64(tab.columnInto(2, buf, 0).expect("big"));',
          '    more = tab.previous().expect("previous");',
          "  }",
          "  return got;",
          "};",
          "",
          "export const main = (): i32 => {",
          '  const db = openDatabase(":memory:", OPEN_READWRITE | OPEN_CREATE).expect("open");',
          "  db.exec(",
          '    "CREATE TABLE t (id INTEGER PRIMARY KEY, a INTEGER, b TEXT);" +',
          '      "WITH RECURSIVE c(x) AS (SELECT 1 UNION ALL SELECT x + 1 FROM c WHERE x < 10000)" +',
          "      \" INSERT INTO t SELECT x, x * 3, printf('%08d', x) FROM c\"",
          '  ).expect("fill");',
          '  db.beginRead().expect("beginRead");',
          '  const cur = db.openCursor("t", "id,a,b").expect("openCursor");',
          "  const buf = new Array<u8>(8192);",
          '  let r = cur.first().expect("first");',
          '  cur.columnInto(2, buf, 0).expect("columnInto");',
          "  const used = sqlite3_memory_used();",
          "  sqlite3_memory_highwater(1);",
          "  let rows = 0;",
          "  let sum = toI64(0);",
          "  while (r) {",
          "    sum = sum + cur.columnI64(1);",
          '    cur.columnInto(2, buf, 0).expect("columnInto");',
          "    rows = rows + 1;",
          '    r = cur.next().expect("next");',
          "  }",
          "  const peak = sqlite3_memory_highwater(0);",
          "  const after = sqlite3_memory_used();",
          "  console.log(`${rows} ${sum} ${used} ${peak} ${after}`);",
          '  cur.close().expect("close");',
          '  db.endRead().expect("endRead");',
          "  db.exec(",
          '    "CREATE TABLE w (id INTEGER PRIMARY KEY, a INTEGER, big TEXT); CREATE INDEX wa ON w (a);" +',
          '      "WITH RECURSIVE c(x) AS (SELECT 1 UNION ALL SELECT x + 1 FROM c WHERE x < 500)" +',
          "      \" INSERT INTO w SELECT x, x * 2, printf('%05000d', x) FROM c\"",
          '  ).expect("fill w");',
          '  db.beginRead().expect("beginRead w");',
          '  const idx = db.openCursor("wa", "a,rowid").expect("open wa");',
          '  const tab = db.openCursor("w", "id,a,big").expect("open w");',
          "  const before = sqlite3_memory_used();",
          "  const once = pass(idx, tab, buf);",
          "  const used2 = sqlite3_memory_used();",
          "  sqlite3_memory_highwater(1);",
          "  const twice = pass(idx, tab, buf) + pass(idx, tab, buf);",
          "  const peak2 = sqlite3_memory_highwater(0);",
          "  const after2 = sqlite3_memory_used();",
          "  console.log(`${once} ${twice} ${before} ${used2} ${peak2} ${after2}`);",
          '  idx.close().expect("close wa");',
          '  tab.close().expect("close w");',
          '  db.endRead().expect("endRead w");',
          '  db.close().expect("close the database");',
          "  return 0;",
          "};",
          "",
        ].join("\n")
      )
      const mem = link(memTs, "cursor-memory", [], { NISH_SQLITE_CFLAGS: "-DSQLITE_DEFAULT_MEMSTATUS=1" })
      const memRun = mem.status === 0 ? runOut("cursor-memory") : null
      const memLines = memRun ? memRun.stdout.trim().split("\n") : []
      const [memRows, memSum, memUsed, memPeak, memAfter] = (memLines[0] ?? "").split(" ")
      const [seekOnce, seekTwice, seekBefore, seekUsed, seekPeak, seekAfter] = (memLines[1] ?? "").split(" ")
      check(
        "sqlite-link: a cursor scan of 10,000 rows with column reads keeps SQLite's memory at what it held after the first row",
        memRun !== null &&
          memRun.status === 0 &&
          memRows === "10000" &&
          memSum === String(3 * 5000 * 10001) &&
          Number(memUsed) > 0 &&
          memPeak === memUsed &&
          memAfter === memUsed,
        mem.stderr + (memRun ? memRun.stdout + memRun.stderr : "")
      )
      // Rowids 1..500 sit at a = 2..1000; a seek for k from 0 by 7 finds the
      // first a >= k, rowid max(1, ceil(k / 2)), and each row's text is 5,000
      // bytes.
      let seekWant = 0
      for (let k = 0; k < 1000; k += 7) {
        seekWant += Math.max(1, Math.ceil(k / 2))
      }
      seekWant += 500 * 5000
      check(
        "sqlite-link: after a first pass grows the overflow buffers once, two more passes of index seeks and a backward walk over overflow rows keep SQLite's memory flat",
        memRun !== null &&
          memRun.status === 0 &&
          seekOnce === String(seekWant) &&
          seekTwice === String(2 * seekWant) &&
          Number(seekUsed) > Number(seekBefore) &&
          seekPeak === seekUsed &&
          seekAfter === seekUsed,
        mem.stderr + (memRun ? memRun.stdout + memRun.stderr : "")
      )
      // Cursor.readRow under SQLite's asserts: its columns are read through
      // the same record the per-column calls unpack, overflow copy included.
      const rowDir = path.join("tests", "link", "std_sqlite_cursor_row")
      const rowDebug = link(path.join(rowDir, "main.ts"), "row-debug", [], {
        NISH_SQLITE_CFLAGS: "-DSQLITE_DEBUG",
      })
      const rowDebugRun = rowDebug.status === 0 ? runOut("row-debug") : null
      check(
        "sqlite-link: std_sqlite_cursor_row passes with SQLite's asserts on (-DSQLITE_DEBUG)",
        rowDebugRun !== null &&
          rowDebugRun.status === 0 &&
          rowDebugRun.stdout === fs.readFileSync(path.join(root, rowDir, "expected.out"), "utf8"),
        rowDebug.stderr + (rowDebugRun ? rowDebugRun.stdout.slice(-2000) + rowDebugRun.stderr : "")
      )
      // Cursor.nextRowid and previousRowid under SQLite's asserts, on the
      // THREADSAFE=2 build `bench/sqlite/run.mjs --threads` measures: each step
      // reads the key of the row it landed on, across leaf and overflow pages.
      const rowidDir = path.join("tests", "link", "std_sqlite_cursor_rowid")
      const rowidDebug = link(path.join(rowidDir, "main.ts"), "rowid-debug", [], {
        NISH_SQLITE_CFLAGS: "-DSQLITE_DEBUG -DSQLITE_THREADSAFE=2",
      })
      const rowidDebugRun = rowidDebug.status === 0 ? runOut("rowid-debug") : null
      check(
        "sqlite-link: std_sqlite_cursor_rowid passes with SQLite's asserts on (-DSQLITE_DEBUG -DSQLITE_THREADSAFE=2)",
        rowidDebugRun !== null &&
          rowidDebugRun.status === 0 &&
          rowidDebugRun.stdout === fs.readFileSync(path.join(root, rowidDir, "expected.out"), "utf8"),
        rowidDebug.stderr + (rowidDebugRun ? rowidDebugRun.stdout.slice(-2000) + rowidDebugRun.stderr : "")
      )
      // A Result<i64, i32> from nextRowid and previousRowid lands in no arena:
      // its payloads are both scalars, so it passes by value between Nish
      // functions as its arms, `{ i1, i64, i64 }`, and the caller's loop holds no
      // allocation per call however long it runs. The program is the reported
      // shape: a method that pages a 100-row table with nextRowid, holding each
      // answer in a const read by an if / else if / else chain, then calls
      // previousRowid once; it stores a string into a field on a path the run
      // never takes, so it keeps no per-call scope of its own, and it is called
      // from a `while (true)` loop that breaks after 100,000 passes. That is
      // 2,100,000 Results, 24 bytes each while they were arena structs. It then
      // reads its own VmHWM.
      //
      // The bound. At --profile speed on Linux x64 this program peaked at
      // 51,940 to 51,956 kB over three runs built by the 0.57.0 seed, which kept
      // every Result, and at 2,744 to 2,812 kB once they pass by value. 8,192 kB
      // is under three times the fixed figure and under a sixth of the leaking
      // one: about 230,000 Results held anywhere (5,380 kB of headroom over 24
      // bytes each) fail it.
      // The IR half names where the arena struct went: none of the four
      // functions on the path allocates one, and the three std ones return the
      // arms, not a pointer.
      if (process.platform !== "linux") {
        skip("sqlite-link: the by-value Result check reads VmHWM from /proc, which only Linux has")
      } else {
        const RESULT_HWM_KB = 8192
        const wideDir = path.join(sqDir, "wide-result")
        fs.mkdirSync(wideDir, { recursive: true })
        const wideSrc = path.join(wideDir, "main.ts")
        fs.writeFileSync(
          wideSrc,
          `import { fileOpen, fileReadAt } from "nish:fs"
import { Cursor, OPEN_CREATE, OPEN_READWRITE, SQLITE_DONE, openDatabase } from "nish/sqlite"

/** The kB /proc/self/status gives as VmHWM, or -1. */
const peakKb = (): i64 => {
  const fd: i32 = fileOpen("/proc/self/status").unwrapOr(-1)
  const buf: u8[] = new Array<u8>(8192)
  const got: i32 = fd < 0 ? 0 : fileReadAt(fd, buf, 0, 8192, 0).unwrapOr(0)
  const field: string = "VmHWM:"
  for (let at: i32 = 0; at + 6 < got && at + 6 < buf.length; at++) {
    let same: boolean = true
    for (let j: i32 = 0; j < 6 && same; j++) {
      same = toI32(buf[at + j]) === field.charCodeAt(j)
    }
    if (same) {
      let kb: i64 = 0
      for (let k: i32 = at + 6; k < got && k < buf.length; k++) {
        const c: i32 = toI32(buf[k])
        if (c >= 48 && c <= 57) {
          kb = kb * 10 + toI64(c - 48)
        } else if (kb > 0) {
          return kb
        }
      }
    }
  }
  return -1
}

class Feed {
  ids: i64[] = []
  last: string = ""
  verbose: boolean = false
  page(ix: Cursor): i32 {
    let n: i32 = 0
    let on = true
    let ok = true
    const first = ix.first()
    if (first.isErr() || !first.value) {
      return -1
    }
    while (on && n < 20) {
      const s = ix.nextRowid()
      if (s.isOk()) {
        this.ids[n] = s.value
        n++
      } else if (s.error === SQLITE_DONE) {
        on = false
      } else {
        ok = false
        on = false
      }
      if (this.verbose) {
        this.last = \`\${n}\`
      }
    }
    const q = ix.previousRowid()
    if (q.isOk()) {
      n = n + (q.value === toI64(20) ? 1 : 0)
    } else if (q.error !== SQLITE_DONE) {
      return -1
    }
    return ok ? n : -1
  }
}

export const main = (): i32 => {
  const opened = openDatabase(":memory:", OPEN_READWRITE | OPEN_CREATE)
  if (opened.isErr()) {
    return 1
  }
  const db = opened.value
  if (db.exec("CREATE TABLE t (id INTEGER PRIMARY KEY, name TEXT)").isErr()) {
    return 1
  }
  const fill = "WITH RECURSIVE c(x) AS (SELECT 1 UNION ALL SELECT x+1 FROM c WHERE x<100) INSERT INTO t SELECT x, 'n' FROM c"
  if (db.exec(fill).isErr() || db.beginRead().isErr()) {
    return 1
  }
  const oc = db.openCursor("t", "id,name")
  if (oc.isErr()) {
    return 1
  }
  const cur = oc.value
  const feed = new Feed()
  // Read from /proc, so no fold can know it is false and drop the store.
  feed.verbose = peakKb() < 0
  for (let k = 0; k < 20; k++) {
    feed.ids.push(toI64(0))
  }
  let total: i64 = 0
  let i: i32 = 0
  while (true) {
    const got = feed.page(cur)
    total = total + toI64(got)
    i++
    if (i >= 100000) {
      break
    }
  }
  console.log(\`total \${total} peak \${peakKb()}\`)
  return 0
}
`
        )
        const wideExe = path.join(wideDir, "wide")
        const wideBuilt = spawnNish(
          [wideSrc, "-o", wideDir + path.sep, "--link", wideExe, "--profile", "speed"],
          {
            cwd: root,
            encoding: "utf8",
            env: env(),
          }
        )
        const wideRun =
          wideBuilt.status === 0 ? spawnSync(wideExe, [], { encoding: "utf8", timeout: 120_000 }) : null
        const wideOut = /^total (\d+) peak (-?\d+)\n$/.exec(wideRun?.stdout ?? "")
        check(
          `sqlite-link: 2,100,000 nextRowid and previousRowid Results from a method that returns each 21 keep VmHWM under ${RESULT_HWM_KB} kB`,
          wideRun !== null &&
            wideRun.status === 0 &&
            wideOut !== null &&
            wideOut[1] === "2100000" &&
            Number(wideOut[2]) > 0 &&
            Number(wideOut[2]) < RESULT_HWM_KB,
          wideBuilt.stderr.slice(-2000) +
            (wideRun
              ? `exit ${wideRun.status} ${wideRun.signal ?? ""} ${wideRun.stdout} ${wideRun.stderr}`
              : "")
        )
        // Each function's body, from its `define` to the closing brace.
        const bodies = (file) => {
          const text = fs.existsSync(file) ? fs.readFileSync(file, "utf8") : ""
          const out = new Map()
          for (const m of text.matchAll(/^define [^\n]*@([\w.]+)\([^\n]*\n([\s\S]*?)^\}$/gm)) {
            out.set(m[1], m[2])
          }
          return out
        }
        const sqliteIr = bodies(path.join(wideDir, "sqlite.ll"))
        const mainIr = bodies(path.join(wideDir, "main.ll"))
        const wideFns = [
          ["nish.steppedRowid", sqliteIr],
          ["nish.Cursor.nextRowid", sqliteIr],
          ["nish.Cursor.previousRowid", sqliteIr],
          ["Feed.page", mainIr],
        ]
        const allocating = wideFns.filter(
          ([name, ir]) => !ir.has(name) || ir.get(name).includes("@nish_alloc_struct")
        )
        check(
          "sqlite-link: steppedRowid, nextRowid, previousRowid and their caller allocate no Result struct",
          wideBuilt.status === 0 && allocating.length === 0,
          `missing or allocating: ${allocating.map(([name]) => name).join(", ")}`
        )
        const sqliteText = fs.existsSync(path.join(wideDir, "sqlite.ll"))
          ? fs.readFileSync(path.join(wideDir, "sqlite.ll"), "utf8")
          : ""
        const notArms = ["nish.steppedRowid", "nish.Cursor.nextRowid", "nish.Cursor.previousRowid"].filter(
          (name) =>
            !new RegExp(
              `^define (internal )?\\{ i1, i64, i64 \\} @${name.replaceAll(".", "\\.")}\\(`,
              "m"
            ).test(sqliteText)
        )
        check(
          "sqlite-link: steppedRowid, nextRowid and previousRowid return { i1, i64, i64 }, not a pointer",
          wideBuilt.status === 0 && notArms.length === 0,
          `not returning the arms: ${notArms.join(", ")}`
        )
        // A build that describes its exports to a host (a wasi module, a C
        // header, a Node-API shim) keeps the pointer only for the root's own
        // exports, which the host is handed; std's exports are not described,
        // so nextRowid stays by value there too.
        const hostDir = path.join(wideDir, "host")
        fs.mkdirSync(hostDir, { recursive: true })
        const hostSrc = path.join(hostDir, "lib.ts")
        fs.writeFileSync(
          hostSrc,
          `import { Cursor } from "nish/sqlite"

export const rowid = (cur: Cursor): Result<i64, i32> => {
  return cur.nextRowid()
};
`
        )
        for (const [label, flags] of [
          ["--profile wasi", ["--profile", "wasi"]],
          ["--emit-header", ["--emit-header", path.join(hostDir, "header", "lib.h")]],
          ["--emit-napi", ["--emit-napi", path.join(hostDir, "napi", "shim.c")]],
        ]) {
          const out = path.join(hostDir, label.replace(/^--(profile )?/, "").replace("emit-", ""))
          fs.mkdirSync(out, { recursive: true })
          const built = spawnNish([hostSrc, "-o", out + path.sep, ...flags], {
            cwd: root,
            encoding: "utf8",
            env: env(),
          })
          const read = (name) =>
            fs.existsSync(path.join(out, name)) ? fs.readFileSync(path.join(out, name), "utf8") : ""
          check(
            `sqlite-link: under ${label}, std's nextRowid returns { i1, i64, i64 } and the root's described rowid export keeps the pointer`,
            built.status === 0 &&
              /^define (internal )?\{ i1, i64, i64 \} @nish\.Cursor\.nextRowid\(/m.test(read("sqlite.ll")) &&
              /^define [^\n]*%struct\.nish_result\.i64\.i32\* @rowid\(/m.test(read("lib.ll")),
            built.stderr.slice(-2000)
          )
        }
      }
      // Cursor.record, RowRecord and reopenCursor under SQLite's asserts: the
      // record copy reads the payload as SQLite's own accessors do, overflow
      // pages included, and every reopen closes the cursor it replaces.
      const recDir = path.join("tests", "link", "std_sqlite_cursor_record")
      const recDebug = link(path.join(recDir, "main.ts"), "record-debug", [], {
        NISH_SQLITE_CFLAGS: "-DSQLITE_DEBUG",
      })
      const recDebugRun = recDebug.status === 0 ? runOut("record-debug") : null
      check(
        "sqlite-link: std_sqlite_cursor_record passes with SQLite's asserts on (-DSQLITE_DEBUG)",
        recDebugRun !== null &&
          recDebugRun.status === 0 &&
          recDebugRun.stdout === fs.readFileSync(path.join(root, recDir, "expected.out"), "utf8"),
        recDebug.stderr + (recDebugRun ? recDebugRun.stdout.slice(-2000) + recDebugRun.stderr : "")
      )
      // A readRow walk takes no more of SQLite's heap once warm. This watches
      // sqlite3_memory_used and its highwater only: SQLite's allocator, which
      // holds the cursor's record buffer and its overflow cache, not the Nish
      // heap, where selectRow's column list and readRow's answer slots live in
      // the Cursor's rowIo. The first pass reads every row, the 5,000-byte overflow ones
      // among them, so those reach their size; two more passes then keep
      // SQLite's memory where it was, and both the text bytes and the integers
      // sum to what the rows hold.
      const rowMemTs = path.join(sqDir, "cursor-row-memory.ts")
      fs.writeFileSync(
        rowMemTs,
        [
          'import { Cursor, OPEN_CREATE, OPEN_READWRITE, openDatabase } from "nish/sqlite";',
          "",
          "declare function sqlite3_memory_used(): i64;",
          "declare function sqlite3_memory_highwater(reset: i32): i64;",
          "",
          "const pass = (cur: Cursor, ints: i64[], spans: i32[], text: u8[]): i64 => {",
          "  let got = toI64(0);",
          '  let more = cur.first().expect("first");',
          "  while (more) {",
          '    got = got + toI64(cur.readRow(ints, spans, text).expect("readRow")) + ints[0] + ints[1];',
          '    more = cur.next().expect("next");',
          "  }",
          "  return got;",
          "};",
          "",
          "export const main = (): i32 => {",
          '  const db = openDatabase(":memory:", OPEN_READWRITE | OPEN_CREATE).expect("open");',
          "  db.exec(",
          '    "CREATE TABLE w (id INTEGER PRIMARY KEY, a INTEGER, big TEXT, s TEXT);" +',
          '      "WITH RECURSIVE c(x) AS (SELECT 1 UNION ALL SELECT x + 1 FROM c WHERE x < 2000)" +',
          "      \" INSERT INTO w SELECT x, x * 3, CASE WHEN x % 4 = 0 THEN printf('%05000d', x) ELSE 'ab' END, NULL FROM c\"",
          '  ).expect("fill");',
          '  db.beginRead().expect("beginRead");',
          '  const cur = db.openCursor("w", "id,a,big,s").expect("open w");',
          "  const cols: i32[] = [0, 1, 2, 3];",
          "  const ints = new Array<i64>(4);",
          "  const spans = new Array<i32>(12);",
          "  const text = new Array<u8>(8192);",
          '  cur.selectRow(cols).expect("selectRow");',
          "  const once = pass(cur, ints, spans, text);",
          "  const used = sqlite3_memory_used();",
          "  sqlite3_memory_highwater(1);",
          "  const twice = pass(cur, ints, spans, text) + pass(cur, ints, spans, text);",
          "  const peak = sqlite3_memory_highwater(0);",
          "  const after = sqlite3_memory_used();",
          "  console.log(`${once} ${twice} ${used} ${peak} ${after}`);",
          '  cur.close().expect("close");',
          '  db.endRead().expect("endRead");',
          '  db.close().expect("close the database");',
          "  return 0;",
          "};",
          "",
        ].join("\n")
      )
      const rowMem = link(rowMemTs, "cursor-row-memory", [], {
        NISH_SQLITE_CFLAGS: "-DSQLITE_DEFAULT_MEMSTATUS=1",
      })
      const rowMemRun = rowMem.status === 0 ? runOut("cursor-row-memory") : null
      const [rowOnce, rowTwice, rowUsed, rowPeak, rowAfter] = (
        rowMemRun ? rowMemRun.stdout.trim() : ""
      ).split(" ")
      // Rows 1..2000: id + 3 * id each, and text of 5,000 bytes on every
      // fourth row and 2 bytes on the rest.
      const rowWant = 4 * ((2000 * 2001) / 2) + 500 * 5000 + 1500 * 2
      check(
        "sqlite-link: after a first pass, two readRow walks over overflow rows keep SQLite's heap flat (sqlite3_memory_used, not the Nish heap)",
        rowMemRun !== null &&
          rowMemRun.status === 0 &&
          rowOnce === String(rowWant) &&
          rowTwice === String(2 * rowWant) &&
          Number(rowUsed) > 0 &&
          rowPeak === rowUsed &&
          rowAfter === rowUsed,
        rowMem.stderr + (rowMemRun ? rowMemRun.stdout + rowMemRun.stderr : "")
      )

      // A Node addon links SQLite too, and keeps its API to itself: a Node that
      // links a system libsqlite3 exports the same names.
      const nodeInclude =
        process.env.NODE_INCLUDE || path.join(path.dirname(process.execPath), "..", "include", "node")
      if (!fs.existsSync(path.join(nodeInclude, "node_api.h"))) {
        skip(
          `sqlite-link: Node headers not found (${path.join(nodeInclude, "node_api.h")}): the addon is not built`
        )
      } else {
        const addonTs = path.join(sqDir, "addon.ts")
        fs.writeFileSync(
          addonTs,
          "declare function sqlite3_libversion_number(): i32;\n\nexport const sqliteVersion = (): i32 => sqlite3_libversion_number();\n"
        )
        const addonLl = path.join(sqDir, "addon.ll")
        const shim = path.join(sqDir, "addon.napi.c")
        const addon = path.join(sqDir, "addon.node")
        const e = spawnNish([addonTs, "-o", addonLl, "--emit-napi", shim], { cwd: root, encoding: "utf8" })
        const b =
          e.status === 0
            ? buildSh([addonLl, runtimeC, shim, "-o", addon, "--profile", "napi"])
            : { status: -1, stderr: e.stderr }
        const loaded =
          b.status === 0
            ? spawnSync(
                "node",
                [
                  "-e",
                  `const a = require(${JSON.stringify(addon)}); console.log(a.sqliteVersion(), Object.keys(a).join(","))`,
                ],
                { encoding: "utf8" }
              )
            : null
        check(
          "sqlite-link: a napi addon whose module calls SQLite links it and answers from Node",
          loaded !== null && loaded.status === 0 && loaded.stdout.startsWith("3054001 "),
          b.stderr + (loaded ? loaded.stdout + loaded.stderr : "")
        )
        const nm = ["llvm-nm", "llvm-nm-18"].find(has)
        if (nm === undefined) {
          skip("sqlite-link: no llvm-nm on PATH, so the addon's dynamic symbols are not read")
        } else {
          const dynamic = spawnSync(nm, ["-D", addon], { encoding: "utf8" })
          check(
            "sqlite-link: the napi addon exports no `sqlite3_` symbol",
            b.status === 0 && dynamic.status === 0 && !dynamic.stdout.includes("sqlite3_"),
            b.stderr + dynamic.stderr + dynamic.stdout.slice(0, 2000)
          )
        }
      }
    }
  }
}

export const sqliteWalFullSections = () => {
  if (dealtHere("sqliteWalFull")) {
    // A WAL commit whose frame write fails is refused, not published. The default
    // VFS on Linux, `nish-wal` (runtime/sqlite/nish-sqlite.c), holds a commit's
    // frames in a buffer, and this build commits a WAL with
    // SQLITE_DEFAULT_WAL_SYNCHRONOUS=1, so no xSync flushes them: unless the
    // wrapper writes them out before `walIndexWriteHdr`, a failed write is
    // swallowed by `xShmBarrier`, the commit answers SQLITE_OK, and its frames are
    // not in the file. The probe inserts one 3,000-byte row per commit under
    // `ulimit -f 64` with SIGXFSZ ignored, so a write past 64 KiB answers EFBIG,
    // and prints how many commits answered OK before the first error. A second run
    // without the limit recovers the WAL and counts the rows: every commit that
    // answered OK is there. With the wrapper's commit-frame flush removed, the
    // writer counts one commit more than the file holds.
    if (!only || "sqlite_wal_full".includes(only)) {
      const dir = path.join(buildDir, "sqlite_wal_full")
      fs.rmSync(dir, { recursive: true, force: true })
      fs.mkdirSync(dir, { recursive: true })
      const probe = path.join(dir, "probe.ts")
      fs.writeFileSync(
        probe,
        `import { OPEN_CREATE, OPEN_READWRITE, openDatabase } from "nish/sqlite";

export const main = (): i32 => {
  if (process.argv.length < 3) {
    return 2;
  }
  const op = process.argv[1];
  const opened = openDatabase(process.argv[2], OPEN_READWRITE | OPEN_CREATE);
  if (opened.isErr()) {
    return 3;
  }
  const db = opened.value;
  if (op === "write") {
    if (db.exec("PRAGMA journal_mode=WAL").isErr() || db.exec("CREATE TABLE t(b BLOB)").isErr()) {
      return 4;
    }
    let ok = 0;
    for (let i = 0; i < 1000; i++) {
      const r = db.exec("INSERT INTO t VALUES (randomblob(3000))");
      if (r.isErr()) {
        console.log(\`ok \${ok} err \${r.error}\`);
        return 0;
      }
      ok++;
    }
    return 5;
  }
  const st = db.prepare("SELECT count(*) FROM t");
  if (st.isErr()) {
    return 6;
  }
  const row = st.value.step();
  if (row.isErr() || !row.value) {
    return 7;
  }
  const n = st.value.columnText(0);
  console.log(\`count \${n !== null ? n : "null"}\`);
  return 0;
};
`
      )
      const exe = path.join(dir, "probe")
      const built = HAS_CLANG ? spawnNish([probe, "--link", exe], { cwd: root, encoding: "utf8" }) : null
      if (built === null) {
        skip("skipped: sqlite_wal_full: no clang, so the probe cannot be built")
      } else if (built.status !== 0) {
        check("sqlite_wal_full: the probe builds natively", false, built.stderr)
      } else {
        const db = path.join(dir, "t.db")
        // bash's `ulimit -f` counts 1,024-byte blocks; `sh` may count 512.
        const wrote = spawnSync("bash", ["-c", `trap '' XFSZ; ulimit -f 64; exec "$0" write "$1"`, exe, db], {
          cwd: dir,
          encoding: "utf8",
        })
        const counted = spawnSync(exe, ["count", db], { cwd: dir, encoding: "utf8" })
        const ok = /^ok (\d+) err \d+$/.exec(wrote.stdout.trim())
        const count = /^count (\d+)$/.exec(counted.stdout.trim())
        check(
          "sqlite_wal_full: a WAL commit whose frame write fails answers an error, and every commit that answered OK is in the file",
          wrote.status === 0 &&
            counted.status === 0 &&
            ok !== null &&
            count !== null &&
            Number(ok[1]) > 0 &&
            ok[1] === count[1],
          `writer ${shown(wrote)}\nreader ${shown(counted)}`
        )
      }
    }
  }
}
