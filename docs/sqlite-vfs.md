# SQLite's unix-excl VFS under `nish/sqlite`

`nish/sqlite` opens a file database on SQLite's default `unix` VFS. In WAL
mode that VFS keeps the log's index (the wal-index) in a `-shm` file that every
process sharing the database maps, and it takes and drops a POSIX record lock
(`fcntl`) around each transaction so those processes can see each other.
SQLite's `unix-excl` VFS is the same code with one difference: it takes its
lock once and holds it until the last connection to the file closes. The
wal-index then lives in heap memory and no `-shm` file is made.

This note records what `unix-excl` does when it is reached through
`openDatabase`, what it costs and saves, and the decision.

**Decision: offer it as an opt-in, and keep the default.** A program that
owns its database file alone opens it with `openDatabase(path, flags,
"unix-excl")`, or as `file:<path>?vfs=unix-excl` with `OPEN_URI`. A program
whose file another process reads keeps the default.

The first decision added no parameter and left the URI as the only route. The
parameter came later, so that a program asks for the VFS in a typed argument
that refuses a name outside SQLite's own unix VFSes, rather than in a string
it builds and percent-encodes.

## The routes

`openDatabase(path, flags, vfs = "")` passes `flags` to `sqlite3_open_v2`
with only `SQLITE_OPEN_EXRESCODE` added, and `vfs` as its VFS name
(`nishsqlite_open` in `runtime/sqlite/nish-sqlite.c`):

```ts
const db = openDatabase("app.db", OPEN_READWRITE | OPEN_CREATE, "unix-excl");
```

`vfs` takes `""` or `unix` (both the default), `unix-excl`, `unix-dotfile` or
`unix-none`: the four VFSes SQLite's `os_unix.c` registers on every Unix
build. The adapter refuses any other name with `SQLITE_MISUSE` and "openDatabase
takes unix, unix-excl, unix-dotfile or unix-none, not <name>" before it calls
SQLite, whether SQLite knows the name (`memdb`, Darwin's other locking styles,
a VFS the program registers itself) or not. The
match is exact, so `UNIX-EXCL` is refused too.

The URI route still works, and reaches any VFS SQLite has. With `OPEN_URI` in
`flags`, SQLite reads `path` as a URI, and its `vfs=` parameter picks the VFS
and wins over the argument, as `sqlite3_open_v2` has it:

```ts
const db = openDatabase("file:app.db?vfs=unix-excl", OPEN_READWRITE | OPEN_CREATE | OPEN_URI);
```

A path with `?` or `#` in it is percent-encoded in the URI (`%3F`, `%23`), as
`bench/sqlite/run.mjs` does. A VFS name SQLite does not know fails a URI open
with `SQLITE_ERROR` and "no such vfs: <name>" (`tests/link/std_sqlite_vfs_wasi`).

A new open flag was considered and not added: a flag would carry one VFS, where
the parameter names any of the four.

### The other two names

`unix-dotfile` locks with a `<path>.lock` directory instead of record locks;
`unix-none` takes no lock at all. On either, `PRAGMA journal_mode=WAL`
answers `delete` and leaves the file in rollback mode unless
`PRAGMA locking_mode=EXCLUSIVE` came first; with it, it answers `wal`. That was observed
by hand with a scratch program on this branch; no check pins it.

## What it does

Each fact is pinned by a test; the test names are the `tests/run.js` checks.

| Fact | Test |
| --- | --- |
| In WAL mode no `-shm` file is made; the `-wal` file is. The default VFS on the same file makes both. | `link/std_sqlite_excl: exits with 0 and stdout matches expected.out` |
| A second process that opens the file (on the default VFS) and reads is refused with `SQLITE_BUSY` while the first holds it open. On the default VFS the same read succeeds. | the same check; the child's answer is its exit status |
| `openDatabase(path, flags, "unix-excl")` behaves as the URI does: the same `-wal`, no `-shm`, the same refusal. | the same check, its `option:` lines |
| `vfs` names other than the four are refused with `SQLITE_MISUSE` and the message above, whether SQLite knows them (`memdb`) or not (`nope`), and in another case (`UNIX-EXCL`); `unix` opens. | the same check, its `vfs` lines |
| A connection on another VFS in the same process can release `unix-excl`'s lock. In `journal_mode=DELETE`, a default-VFS connection that reads and closes drops it, and a second process then reads the file. In WAL the `unix-excl` connection keeps its own shared lock and the second process is still refused. | the same check, its `mixed` lines |
| A second connection in the same process, on the same URI, reads the first one's rows, runs `PRAGMA wal_checkpoint(TRUNCATE)` (the `-wal` file is then 0 bytes) and closes; the first connection then writes again. | `link/std_sqlite_excl_second: exits with 0 and stdout matches expected.out` |
| A `nish:threads` task cannot be that second connection: `spawn` refuses a task that opens one on `?vfs=unix-excl`. | ``link/std_sqlite_excl_thread: rejected with "main.ts:24:5: error: `checkpointer` writes memory its caller can see through `openDatabase`, and `spawn` runs it beside the scope's other tasks"`` |
| Under `--profile wasi`, `?vfs=unix-excl` opens, but `PRAGMA journal_mode=WAL` and the first write answer `SQLITE_IOERR_LOCK` (3850): wasi-libc has no record locks. Natively both answer 0. | ``link/std_sqlite_vfs_wasi: on `--profile wasi` `?vfs=unix-excl` opens and its first lock answers SQLITE_IOERR_LOCK (expected.wasi.out)`` and `link/std_sqlite_vfs_wasi: exits with 0 and stdout matches expected.out` |

The lock is the process's, not the connection's, which is why a same-process
second connection is let in and a second process is not. SQLite keeps it on
the file's inode, which every connection the process has to that file shares,
so threads of one process share the file through one VFS: each connection,
whatever thread opens it, names `unix-excl`, and none holds a lock of its own.
A connection that names another VFS, as the `mixed` lines show, does not
share it and can undo it.

### The checkpointer

A WAL database needs something to checkpoint the log back into the main file.
On the default VFS that can be another process. Under `unix-excl` it cannot,
so it is one of:

- the writing connection's own automatic checkpoint (`PRAGMA
  wal_autocheckpoint`, 1000 pages by default), which runs at the commit that
  crosses it; or
- a second connection opened on the same thread, on the same URI, that runs
  `PRAGMA wal_checkpoint(...)` when the program chooses
  (`tests/link/std_sqlite_excl_second`).

It cannot be a `nish:threads` task. The compiler counts every C call as a
write the task's caller can see, so `spawn` refuses a task that opens a
connection (`tests/link/std_sqlite_excl_thread`).

### Capabilities and the sandbox

`--capabilities` cannot see the VFS: the name is a runtime string handed to
C, so a program reports the same grants on either VFS (`ffi`, plus whatever
else it does). `std_sqlite_excl` reports `ffi, fs.read, process.spawn`, the
last two from its own child process and `-shm` checks. Under `--sandbox` with
those grants and `fs.write`, it printed its expected output on both VFSes;
under `--sandbox` alone the first open answers "unable to open database
file", which is the sandbox refusing SQLite's own `open` of the file, not the
VFS. Both were observed by hand on this branch, the refusal again at
`d33dd1d5`; no check runs the fixture under `--sandbox`, so neither is
pinned.

## What it saves

### System calls

`strace -c -f` on the bench's Nish build, opened on a copy of the bench's
database with and without `?vfs=unix-excl`, counting every system call at `n`
and `2n` calls of each workload; the table is (calls at 2n − calls at n) / n.

| Workload | n | unix | unix-excl | `fcntl` per call, unix |
| --- | --- | --- | --- | --- |
| lookup | 1000 | 5.696 | 3.697 | 2 (2026 at n, 4026 at 2n) |
| feed | 100 | 3.00 | 1.00 | 2 |
| insert | 1000 | 14.369 | 8.359 | 6 (6050 at n, 12050 at 2n) |
| insert-txn | 1000 | 1.042 | 1.043 | 0 (54 at both n) |

`unix-excl` makes one `fcntl` in all, at the open. The cursor feed
(`feed-cursor-walk`) reads inside one read transaction, so it takes its locks
once on either VFS (28 `fcntl` at both n). A read on the default VFS takes and
drops its shared lock, two `fcntl`; an autocommit insert takes six. One
transaction around many statements (insert-txn) already pays them once.

### Time

`node bench/sqlite/run.mjs --variant unix-excl` (12 rounds, bench code of
commit `f3a10584`) times a byte-identical copy of the Nish build opened on
`file:<db>?vfs=unix-excl` in the same rounds as the build on the plain path.
WAL and `synchronous=NORMAL` are the seed's on both. Medians, ns per call; the
band is the build against its own copy. The full table is in
[BENCHMARKS.md](BENCHMARKS.md#sqlites-unix-excl-vfs-against-the-default).

| Workload | unix | unix-excl | unix-excl − unix | Band |
| --- | --- | --- | --- | --- |
| lookup | 6,206 | 5,611 | −595 (−9.6%) | 78 (1.3%) |
| feed | 18,281 | 17,632 | −649 (−3.6%) | 365 (2.0%) |
| feed-cursor-walk | 12,704 | 12,692 | −12 (−0.1%) | 107 (0.8%) |
| feed-cursor | 16,981 | 14,241 | −2,740 (−16.1%) | 1,969 (11.6%) |
| insert | 16,992 | 15,394 | −1,598 (−9.4%) | 1,223 (7.2%) |
| insert-txn | 5,336 | 5,451 | +115 (+2.2%) | 56 (1.0%) |

The run's "unix-excl − unix" line prints −1,599 ns for insert, the difference
of the two unrounded medians.

- **A point lookup and an autocommit insert are about 9.5% faster.** Both
  gaps are past the band and past both sides' IQRs (574 and 338 for lookup,
  1,308 and 788 for insert). These are the workloads that pay the lock calls
  on every call.
- **The SQL feed and the per-call cursor feed are faster by more than the
  band but less than an IQR.** The feed's IQR on the plain path is 3,320, and
  `feed-cursor`'s is 5,562, so this run does not separate them from noise.
- **One read transaction (`feed-cursor-walk`) does not move**, as the
  system-call counts predict.
- **insert-txn is 115 ns slower, past its 56 ns band but inside both IQRs
  (478 and 423).** It makes the same system calls on both VFSes, so this run
  does not show a cost and cannot bound one smaller than its spread.

## Why opt-in, not the default

- **It changes what other processes can do.** A database opened on
  `unix-excl` cannot be read by the `sqlite3` shell, a backup tool or a second
  copy of the program while it is open: they get `SQLITE_BUSY`. A default that
  refuses them would surprise every program that shares its file.
- **The saving is on short transactions only.** It removes the lock calls a
  transaction pays once; a read or write inside an explicit transaction, and
  the cursor feed, saves nothing.
- **It does not work on wasi.** There `?vfs=unix-excl` opens and then answers
  `SQLITE_IOERR_LOCK` at the first lock, so a default would break every WAL
  database a `--profile wasi` program opens.

The parameter is not refused on wasi: a wasi program that names `unix-excl`
opens, and gets the I/O error above at its first statement that locks, as it
does through the URI.

## Tests

- `tests/link/std_sqlite_excl`: no `-shm`, a second process refused with
  `SQLITE_BUSY`, the default VFS as control, through the URI and the `vfs`
  argument; the names the argument refuses; a mixed-VFS connection releasing
  the lock in `DELETE` mode and not in WAL.
- `tests/link/std_sqlite_excl_second`: the same-thread checkpointer.
- `tests/link/std_sqlite_excl_thread`: a `nish:threads` checkpointer, refused.
- `tests/link/std_sqlite_vfs_wasi`: the native answers, a VFS SQLite does not
  know, and the wasi answers (`expected.wasi.out`, run by the `wasi` section).
- `node bench/sqlite/run.mjs --variant unix-excl`: the timing above.
