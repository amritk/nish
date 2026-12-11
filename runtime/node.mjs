/**
 * The Node host (WP33 R3): importing this module installs, into
 * `runtime/core/host.mjs`, the output, exit, arguments and host-bound builtins
 * Node gives a rewritten program. Output is written with `fs.writeSync`, so
 * `process.exit` cannot lose it. What each builtin answers, and where it parts
 * from the native runtime (runtime/runtime-os.c, runtime/runtime-host.c), is
 * written beside it.
 */
import child_process from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import tty from "node:tty";
import { installHost } from "./core/host.mjs";

/**
 * The negative errno `runtime-os.c` answers for a failed whole-file read or
 * write: a path holding a NUL is -2 (`ENOENT`), as `nish_cpath` makes it, and
 * a file too long for one string is -27 (`EFBIG`); any other is `negErrno`'s.
 */
function fileErrno(path, e) {
  if (path.includes("\0")) return -2;
  if (e.code === "ERR_FS_FILE_TOO_LARGE" || e.code === "ERR_STRING_TOO_LONG") return -27;
  return negErrno(e);
}

/**
 * `readFileSync(path)`: the text, or the negative errno of the failed read,
 * which `runtime/core/host.mjs` makes the builtin's `Err`, as
 * `nish_read_file` answers it (a directory is -21, `EISDIR`).
 */
function readFileSync(path) {
  try {
    return fs.readFileSync(path, "utf8");
  } catch (e) {
    return fileErrno(path, e);
  }
}

/** `writeFileSync`'s and `appendFileSync`'s body: 0, or `fileErrno`'s answer. */
function putFile(path, f) {
  try {
    f();
    return 0;
  } catch (e) {
    return fileErrno(path, e);
  }
}

/** `readFileBytesSync(path)` (WP34 N2): the bytes as a plain array of numbers, or null. */
function readFileBytesSync(path) {
  try {
    return Array.from(fs.readFileSync(path));
  } catch {
    return null;
  }
}

/** `readBytesSync(path)`: the bytes as a plain array of numbers, or `fileErrno`'s answer. */
function readBytesSync(path) {
  try {
    return Array.from(fs.readFileSync(path));
  } catch (e) {
    return fileErrno(path, e);
  }
}

/**
 * The flags `runtime-os.c` opens a file it writes with, `O_NOFOLLOW` included
 * (docs/security/runtime.md, RT-4): a symbolic link as the last component of
 * the path is refused rather than followed, so `writeFileSync`,
 * `appendFileSync` and `spawnSyncTo` fail here where they fail natively. Node's
 * `"w"` and `"a"` follow the link. A link among the directories on the way is
 * still followed, as it is natively. Windows has no `O_NOFOLLOW`, and there the
 * flag is 0.
 */
const { O_WRONLY, O_CREAT, O_TRUNC, O_APPEND, O_NOFOLLOW = 0 } = fs.constants;
const WRITE_FLAGS = O_WRONLY | O_CREAT | O_TRUNC | O_NOFOLLOW;
const APPEND_FLAGS = O_WRONLY | O_CREAT | O_APPEND | O_NOFOLLOW;

/** `writeFileSync(path, data)`: 0, or a negative errno, which `runtime/core/host.mjs` makes the builtin's `Err`. */
function writeFileSync(path, data) {
  return putFile(path, () => fs.writeFileSync(path, data, { encoding: "utf8", flag: WRITE_FLAGS, mode: 0o644 }));
}

/** `appendFileSync(path, data)`: 0, or a negative errno, as `writeFileSync`. */
function appendFileSync(path, data) {
  return putFile(path, () => fs.appendFileSync(path, data, { encoding: "utf8", flag: APPEND_FLAGS, mode: 0o644 }));
}

/**
 * The negative errno a failed `fs` call names, as `runtime-os.c` answers it.
 * Node names the errno by its code; one it gives no number for, such as the
 * `ERR_INVALID_ARG_VALUE` a path holding a NUL throws, is -22 (`EINVAL`), the
 * runtime's answer to that path.
 */
function negErrno(e) {
  return -(os.constants.errno[e.code] ?? 22);
}

/** `ok` when `f` returns, or the negative errno of what it threw. */
function errnoOr(ok, f) {
  try {
    f();
    return ok;
  } catch (e) {
    return negErrno(e);
  }
}

/** `renameSync(from, to)`: 0, or a negative errno (-18 across file systems). */
const renameSync = (from, to) => errnoOr(0, () => fs.renameSync(from, to));

/** `unlinkSync(path)`: 0, or a negative errno; a directory is refused, not removed. */
const unlinkSync = (path) => errnoOr(0, () => fs.unlinkSync(path));

/** `writeFileBytesSync(path, bytes)`: the byte count, or a negative errno; mode 0644 and `WRITE_FLAGS`. */
const writeFileBytesSync = (path, bytes) =>
  errnoOr(bytes.length, () => fs.writeFileSync(path, Uint8Array.from(bytes), { flag: WRITE_FLAGS, mode: 0o644 }));

/**
 * `writeFileSyncMode` and `createFileExclusiveSync`'s shared body, as
 * `runtime-os.c`'s: the file opened with `flag`, `fchmod`ed to exactly `mode`
 * before a byte is written, then every byte of `data`, then the count, or a
 * negative errno. A mode outside 0..0o777 is -22 before the file is touched.
 * After an exclusive create (`"wx"`), any failure unlinks the file it made.
 */
function putFileMode(path, data, flag, mode) {
  if (!(mode >= 0 && mode <= 0o777)) return -22;
  let fd;
  try {
    fd = fs.openSync(path, flag, mode);
  } catch (e) {
    return negErrno(e);
  }
  let r;
  try {
    fs.fchmodSync(fd, mode);
    const buf = Buffer.from(data, "utf8");
    for (let done = 0; done < buf.length; ) done += fs.writeSync(fd, buf, done);
    r = buf.length;
  } catch (e) {
    r = negErrno(e);
  }
  const closed = errnoOr(0, () => fs.closeSync(fd));
  const answer = r >= 0 && closed < 0 ? closed : r;
  if (answer < 0 && flag === "wx") errnoOr(0, () => fs.unlinkSync(path));
  return answer;
}

/**
 * WP44's file errors as `runtime-os.c`'s `nish_fs_err` answers them: the
 * negated Linux errno of the set docs/wp44-streaming-files.md §3 names, by
 * Node's code rather than the platform's number, so a macOS run answers what
 * Linux does. Any other failure is -5 (`EIO`).
 */
const FILE_ERRNO = {
  ENOENT: -2,
  ENXIO: -6,
  EBADF: -9,
  EACCES: -13,
  ENOTDIR: -20,
  EISDIR: -21,
  EINVAL: -22,
  ENFILE: -23,
  EMFILE: -24,
  ESPIPE: -29,
  ENAMETOOLONG: -36,
  ELOOP: -40,
};
const fileErr = (e) => FILE_ERRNO[e.code] ?? -5;

/**
 * A negative descriptor is -9 (`EBADF`), as the kernel answers it natively:
 * Node throws `ERR_OUT_OF_RANGE` for one before it asks, which `fileErr` would
 * make -5.
 */
const EBADF = -9;

/**
 * `fileOpen(path)` (WP44): a descriptor on a regular file opened read-only and
 * non-blocking, or a negative errno; a directory is -21 and any other kind -22,
 * closed again first. A path holding a NUL is -2, as `nish_cpath` answers it.
 */
function fileOpen(path) {
  if (path.includes("\0")) return -2;
  let fd;
  try {
    fd = fs.openSync(path, fs.constants.O_RDONLY | (fs.constants.O_NONBLOCK ?? 0));
  } catch (e) {
    return fileErr(e);
  }
  let r;
  try {
    const st = fs.fstatSync(fd);
    r = st.isFile() ? 0 : st.isDirectory() ? -21 : -22;
  } catch (e) {
    r = fileErr(e);
  }
  if (r === 0) return fd;
  errnoOr(0, () => fs.closeSync(fd));
  return r;
}

/** The scratch a positional read lands in before its bytes are copied to the array. */
let fileScratch = Buffer.alloc(0);

/**
 * `fileReadAt(fd, buf, off, len, pos)` (WP44): up to `len` bytes from offset
 * `pos` into `buf[off..]`, the count (0 at end of file) or a negative errno.
 * The window is checked by the caller (`core/host.mjs`); `pos` is a bigint.
 */
function fileReadAt(fd, buf, off, len, pos) {
  if (pos < 0n || BigInt(len) > 0x7fffffffffffffffn - pos) return -22;
  if (len === 0) return 0;
  if (fd < 0) return EBADF;
  let n;
  try {
    if (fileScratch.length < len) fileScratch = Buffer.alloc(len);
    n = fs.readSync(fd, fileScratch, 0, len, pos);
  } catch (e) {
    return fileErr(e);
  }
  for (let i = 0; i < n; i++) buf[off + i] = fileScratch[i];
  return n;
}

/** `fileSize(fd)` (WP44): the size in bytes as a bigint, or a negative errno. */
function fileSize(fd) {
  if (fd < 0) return BigInt(EBADF);
  try {
    return fs.fstatSync(fd, { bigint: true }).size;
  } catch (e) {
    return BigInt(fileErr(e));
  }
}

/** `fileClose(fd)` (WP44): 0, or a negative errno. */
function fileClose(fd) {
  if (fd < 0) return EBADF;
  try {
    fs.closeSync(fd);
    return 0;
  } catch (e) {
    return fileErr(e);
  }
}

/** `writeFileSyncMode(path, data, mode)`: `WRITE_FLAGS`, so a link at the path is refused. */
const writeFileSyncMode = (path, data, mode) => putFileMode(path, data, WRITE_FLAGS, mode);

/** `createFileExclusiveSync(path, data, mode)`: `"wx"`, -17 when anything is at the path. */
const createFileExclusiveSync = (path, data, mode) => putFileMode(path, data, "wx", mode);

/** `mkdirSyncMode(path, mode)`: 0, or a negative errno; -17 for a path already there. */
const mkdirSyncMode = (path, mode) =>
  mode >= 0 && mode <= 0o777 ? errnoOr(0, () => fs.mkdirSync(path, { mode })) : -22;

/**
 * `writeBytes`'s write, after the core checked the range `[from, to)`: every
 * byte to stdout, then the count, or a negative errno. `fs.writeSync` may
 * write less than it was given, so it is asked again for the rest.
 */
function writeBytes(bytes, from, to) {
  const buf = Uint8Array.from(bytes.slice(from, to));
  return errnoOr(buf.length, () => {
    for (let at = 0; at < buf.length; ) at += fs.writeSync(1, buf, at, buf.length - at);
  });
}

/**
 * `mkdirSync(path)` (WP14 D4): one directory, not recursive, answering whether
 * a directory is there afterwards. Node throws where the runtime answers
 * false, and `EEXIST` on a plain file is a failure here as it is there, so the
 * `statSync` decides rather than the exception.
 */
function mkdirSync(path) {
  return mkdirSyncResult(path) === 0;
}

/**
 * `mkdirSyncResult(path)`: `mkdirSync`'s answer with the reason kept, 0 when
 * a directory is there afterwards or the negative errno of the `mkdir`, as
 * `nish_mkdir_status` answers it.
 */
function mkdirSyncResult(path) {
  let made;
  try {
    fs.mkdirSync(path);
    return 0;
  } catch (e) {
    made = fileErrno(path, e);
  }
  try {
    return fs.statSync(path).isDirectory() ? 0 : made;
  } catch {
    return made;
  }
}

/**
 * `isDirectorySync(path)` (WP14 §7a): one stat, and a boolean out of it rather
 * than an exception, which is what the runtime's `stat` answers too.
 */
function isDirectorySync(path) {
  try {
    return fs.statSync(path).isDirectory();
  } catch {
    return false;
  }
}

/**
 * `readdirSync(path)`: the entries, sorted ascending by bytes, or `null` when
 * the directory cannot be read. Node throws where the runtime answers a value,
 * so the `catch` is what makes the two agree, and a directory that exists and
 * is empty answers an empty array on both sides. Node's readdir never yields
 * `.` or `..` — the pair `runtime-os.c` skips explicitly — so there is nothing
 * to filter out here.
 *
 * The sort is the semantic point. `runtime-os.c` orders the names with
 * `strcmp`, which compares UTF-8 bytes, and `Array#sort` compares UTF-16 code
 * units. The two agree on ASCII names and part company above the BMP, where a
 * surrogate pair sorts below `U+E000`..`U+FFFF` in UTF-16 and above them in
 * UTF-8. So the comparison is over the encoded bytes, which is the native order
 * exactly rather than the native order for the names that happen to be ASCII.
 */
function readdirSync(path) {
  const names = readdirSyncResult(path);
  return typeof names === "number" ? null : names;
}

/** `readdirSyncResult(path)`: `readdirSync`'s listing, or the negative errno it threw (`fileErrno`'s, so a NUL is -2 as natively). */
function readdirSyncResult(path) {
  let names;
  try {
    names = fs.readdirSync(path);
  } catch (e) {
    return fileErrno(path, e);
  }
  return names.sort((a, b) => Buffer.compare(Buffer.from(a, "utf8"), Buffer.from(b, "utf8")));
}

/**
 * `realpathSync(path)` (WP19 §5a item 4): `path` with its symbolic links
 * resolved, or `null` when it does not resolve.
 *
 * `fs.realpathSync` throws where the native `realpath` answers NULL — a
 * missing path, a loop, a component that is not a directory — so the `catch`
 * is what makes the two runtimes agree, exactly as it does for `readdirSync`
 * above. Node's own answer is already absolute and already normalised, which
 * is what POSIX `realpath` guarantees, so nothing here has to normalise it.
 */
function realpathSync(path) {
  const resolved = realpathSyncResult(path);
  return typeof resolved === "number" ? null : resolved;
}

/** `realpathSyncResult(path)`: `realpathSync`'s path, or the negative errno it threw (`fileErrno`'s). */
function realpathSyncResult(path) {
  try {
    return fs.realpathSync(path);
  } catch (e) {
    return fileErrno(path, e);
  }
}

/**
 * `process.platform` / `process.arch` (WP14 §7a). Node's spellings are the
 * ones `runtime-os.c` answers with, so on any machine this compiler has a
 * triple for the two runtimes give the same string; elsewhere the native build
 * says `unknown` where Node names the platform, which is the one place they
 * part.
 */
function platform() {
  return process.platform;
}

function arch() {
  return process.arch;
}

/**
 * `getenv(name)` (WP19 R1): the value, or `null` when the variable is unset.
 * Node answers `undefined` there and the language has no `undefined`, so the
 * `??` is what makes the two runtimes agree; an empty value stays an empty
 * string on both sides, because `CC=` is set and `CC` unset is not.
 */
function getenv(name) {
  return process.env[name] ?? null;
}

/**
 * `spawnSync(argv)` and `spawnSyncTo(argv, out, err)` (WP14 D4), which are one
 * run with its streams answered differently: the child's exit status, 128 + n
 * when signal n killed it, -1 for an empty vector or a program that would not
 * start. `runtime-os.c` puts one `static nish_spawn_impl` behind both builtins
 * for the same reason this module puts one function behind both helpers — the
 * argument vector, the wait and the signal convention are written once and
 * cannot drift between the two.
 *
 * `out` and `err` are paths for the child's stdout and stderr, and an **empty**
 * string leaves that stream inherited. Each file is created or truncated at
 * 0644 with `WRITE_FLAGS`, which is what the runtime's file actions ask for:
 * `O_WRONLY | O_CREAT | O_TRUNC | O_NOFOLLOW`, so a symbolic link at the path
 * is refused and the answer is -1, on both sides. The descriptors opened here are
 * closed again whichever way the child went; natively the child opens them and
 * its exit drops them.
 */
function spawnImpl(argv, out, err) {
  if (argv.length === 0) return -1;
  const opened = [];
  const stream = (target) => {
    if (target.length === 0) return "inherit";
    const fd = fs.openSync(target, WRITE_FLAGS, 0o644);
    opened.push(fd);
    return fd;
  };
  try {
    const r = child_process.spawnSync(argv[0], argv.slice(1), {
      stdio: ["inherit", stream(out), stream(err)],
    });
    if (r.error !== undefined) return -1;
    if (r.signal !== null && r.signal !== undefined) return 128 + (os.constants.signals[r.signal] ?? 0);
    return r.status === null ? -1 : r.status;
  } catch {
    // A path that cannot be opened is, natively, a file action the child could
    // not perform, and `posix_spawnp` reports that through its return value:
    // -1, with no child having run. Opening the second path is what can fail
    // after the first file was already created, so the truncation a caller can
    // observe happens on both sides.
    return -1;
  } finally {
    for (const fd of opened) fs.closeSync(fd);
  }
}

/** `spawnSync(argv)`: the child inherits this process's streams, as it does natively. */
function spawnSync(argv) {
  return spawnImpl(argv, "", "");
}

/** `spawnSyncTo(argv, stdoutPath, stderrPath)`: the same run with a stream sent to a file. */
function spawnSyncTo(argv, out, err) {
  return spawnImpl(argv, out, err);
}

/** The bytes `spawnPiped` keeps of one stream, as `runtime-os.c`'s `NISH_PIPED_CAP`. */
const PIPED_CAP = 16 * 1024 * 1024;

/**
 * `spawnPiped(argv, stdin)`'s run, after the core took it apart: the status
 * and the two streams' bytes, which the core appends to the caller's arrays.
 * The status is `spawnImpl`'s, and -2 when a stream passed `PIPED_CAP`: Node
 * then kills the child with `SIGKILL`, as the runtime does, and reports
 * `ENOBUFS`, and what it read is cut to the cap here as the runtime keeps it.
 * A child that exits without reading its stdin is not an error on either side.
 */
function spawnPiped(argv, input) {
  return spawnPipedWithin(argv, input, -1);
}

/**
 * `spawnPipedWithin(argv, stdin, timeoutMs)`'s run: `spawnPiped`'s, with
 * Node's `timeout` set when `timeoutMs` is not negative. Node kills the child
 * with `SIGKILL` when it passes and reports `ETIMEDOUT`, which is -3 here as
 * in the runtime, with the bytes Node read before the kill kept. Node reads a
 * `timeout` of 0 as none, so a deadline of zero is passed as 1 ms: already
 * past for any child that has to start a program.
 */
function spawnPipedWithin(argv, input, timeoutMs) {
  if (argv.length === 0) return [-1, [], []];
  let r;
  // Node throws, rather than reporting, for an empty command or a NUL in any
  // argument, which the runtime answers -1 for without starting a child.
  try {
    r = child_process.spawnSync(argv[0], argv.slice(1), {
      input: Uint8Array.from(input),
      maxBuffer: PIPED_CAP,
      killSignal: "SIGKILL",
      ...(timeoutMs >= 0 ? { timeout: Math.max(timeoutMs, 1) } : {}),
    });
  } catch {
    return [-1, [], []];
  }
  const bytes = (b) => (b === null || b === undefined ? [] : Array.from(b.subarray(0, PIPED_CAP)));
  const out = bytes(r.stdout);
  const err = bytes(r.stderr);
  // `EPIPE` is the child closing its stdin unread, which Node reports with
  // the status it still waited for; the runtime ignores it the same way.
  if (r.error !== undefined && r.error.code === "ETIMEDOUT") return [-3, out, err];
  if (r.error !== undefined && r.error.code !== "EPIPE") return [r.error.code === "ENOBUFS" ? -2 : -1, out, err];
  if (r.signal !== null && r.signal !== undefined) return [128 + (os.constants.signals[r.signal] ?? 0), out, err];
  return [r.status === null ? -1 : r.status, out, err];
}

/**
 * `kill(pid, sig)`: 0, or a negative errno, as `runtime-os.c`'s `nish_kill`
 * answers. Only 0, 2, 9 and 15 are sent and a pid of 0 or below is refused,
 * both -22, before Node is asked; Node's error then names its errno, which
 * `os.constants.errno` turns back into the number (-3 for no such process).
 */
function kill(pid, sig) {
  if (pid <= 0 || !(sig === 0 || sig === 2 || sig === 9 || sig === 15)) return -22;
  return errnoOr(0, () => process.kill(pid, sig));
}

/**
 * `availableParallelism()`: Node's own count, which reads the affinity mask as
 * the native one does, lowered by a positive `NISH_NUM_THREADS` the way the
 * native count is. The native count also reads a cgroup v2 CPU quota, which
 * Node does not, so inside a container with a quota the two may differ; both
 * are at least 1.
 */
function availableParallelism() {
  const n = os.availableParallelism();
  const want = /^[0-9]+$/.test(process.env.NISH_NUM_THREADS ?? "") ? Number(process.env.NISH_NUM_THREADS) : 0;
  return want > 0 && want < n ? want : n;
}

/** `totalMemory()`: `os.totalmem()`, as a BigInt because an `i64` is held as one here. */
function totalMemory() {
  return BigInt(os.totalmem());
}

/**
 * `monotonicNanos()`: `process.hrtime.bigint()`, a monotonic clock in
 * nanoseconds (`CLOCK_MONOTONIC` on every platform that has it, which is the
 * one `runtime-os.c` reads). The value is a BigInt because that is how an `i64`
 * is held on this side.
 *
 * No rewrite can make a *reading* agree with a native run: both origins are
 * arbitrary and neither is the other's. Only the difference between two reads
 * means anything, so a differential program may compare two readings and must
 * never print one.
 */
function monotonicNanos() {
  return process.hrtime.bigint();
}

/**
 * `wallClockNanos()`: the wall clock in nanoseconds since the epoch, a BigInt
 * like `monotonicNanos`'s. Node's wall clock is `Date.now`, whole
 * milliseconds, so the last six digits are zeros where a native run has them.
 */
function wallClockNanos() {
  return BigInt(Date.now()) * 1000000n;
}

/**
 * `statMtimeSync(path)`: Node's `mtimeMs` for the path, or NaN when it cannot
 * be stat'd, which is the native answer too. `mtimeMs` is the same arithmetic
 * `runtime-host.c` does, so the two print the same digits, fraction and all.
 */
function statMtimeSync(path) {
  const st = fs.statSync(path, { throwIfNoEntry: false });
  if (st === undefined) {
    return Number.NaN;
  }
  return st.mtimeMs;
}

/**
 * `statMtimeSyncResult(path)` (#2889): `mtimeMs`, or the negative errno the
 * `stat` threw (`fileErrno`'s, so a NUL is -2 as natively) as a bigint, so a
 * time before 1970, a negative number, is never read as one.
 */
function statMtimeSyncResult(path) {
  try {
    return fs.statSync(path).mtimeMs;
  } catch (e) {
    return BigInt(fileErrno(path, e));
  }
}

/**
 * `lstatOwnerModeSyncResult(path)` (#2889): `lstatOwnerModeSync`'s word as a
 * bigint, or the negative errno the `lstat` threw as a number (`fileErrno`'s).
 */
function lstatOwnerModeSyncResult(path) {
  try {
    const st = fs.lstatSync(path);
    return BigInt.asIntN(64, (BigInt(st.uid >>> 0) << 32n) | BigInt(st.mode >>> 0));
  } catch (e) {
    return fileErrno(path, e);
  }
}

/**
 * The RT-9 owner checks (#386): `lstatOwnerModeSync(path)` is the owner's uid
 * in the high 32 bits and `st_mode` in the low 32 of one `lstat`, so a
 * symbolic link answers for itself, or -1 when the path does not resolve or
 * holds a NUL; `geteuid()` is the effective uid; `isExecutableSync(path)` is
 * `access(path, X_OK)`. Each answers what `runtime-host.c` answers, the two
 * `i64`s as BigInts because that is how an `i64` is held on this side. Node's
 * `fs` throws on a NUL in a path where the runtime names nothing, so the
 * `catch` is what makes the two agree there too.
 */
function lstatOwnerModeSync(path) {
  try {
    const st = fs.lstatSync(path);
    return BigInt.asIntN(64, (BigInt(st.uid >>> 0) << 32n) | BigInt(st.mode >>> 0));
  } catch {
    return -1n;
  }
}

function geteuid() {
  return BigInt(process.geteuid());
}

function isExecutableSync(path) {
  try {
    fs.accessSync(path, fs.constants.X_OK);
    return true;
  } catch {
    return false;
  }
}

/**
 * `isTerminal(fd)` and `terminalSize()` (`nish:term`): whether a descriptor is
 * a terminal, and the size Node already keeps for stdout's, or stderr's (a
 * `tty.ReadStream` keeps none, so stdin has no size here),
 * `[-25, 0]` when neither is one, as `runtime-term.c` answers.
 */
function isTerminal(fd) {
  return tty.isatty(fd);
}

function terminalSize() {
  for (const stream of [process.stdout, process.stderr]) {
    if (stream.isTTY && stream.columns !== undefined) return [stream.columns, stream.rows];
  }
  return [-25, 0];
}

/** The host-bound builtins by name, for the host's `call`. */
const CALLS = {
  readFileSync,
  readFileBytesSync,
  readBytesSync,
  fileOpen,
  fileReadAt,
  fileSize,
  fileClose,
  writeFileSync,
  appendFileSync,
  writeFileBytesSync,
  renameSync,
  unlinkSync,
  writeFileSyncMode,
  createFileExclusiveSync,
  mkdirSyncMode,
  writeBytes,
  mkdirSync,
  mkdirSyncResult,
  isDirectorySync,
  readdirSync,
  readdirSyncResult,
  realpathSync,
  realpathSyncResult,
  platform,
  arch,
  getenv,
  spawnSync,
  spawnSyncTo,
  spawnPiped,
  spawnPipedWithin,
  kill,
  availableParallelism,
  totalMemory,
  monotonicNanos,
  wallClockNanos,
  statMtimeSync,
  statMtimeSyncResult,
  lstatOwnerModeSync,
  lstatOwnerModeSyncResult,
  geteuid,
  isExecutableSync,
  isTerminal,
  terminalSize,
};

// A rewritten program prints most values with Node's own `console.log`, which
// queues a write to a pipe the reader has not drained, and `process.exit`
// drops what is queued: under load the tail of the output was lost with exit 0
// (`corpus/bit_fnv1a` under the emit-ts differential). Blocking writes make it
// as synchronous as `writeOut`.
for (const stream of [process.stdout, process.stderr]) {
  stream._handle?.setBlocking?.(true);
}

installHost({
  writeOut: (s) => fs.writeSync(1, s),
  writeErr: (s) => fs.writeSync(2, s),
  exit: (code) => process.exit(code),
  // Index 0 is the program on both sides: the executable natively, the entry
  // script here, which is one index later than Node's own `argv`. The global
  // is left as Node set it; the output reads `argv()` (`src/emit-ts/emit-ts-records.ts`).
  argv: () => process.argv.slice(1),
  call: (name, args) => CALLS[name](...args),
});
