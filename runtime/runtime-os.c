/* Nish runtime, the operating system half: files, directories, subprocesses,
 * the environment, the clock, and which machine this is.
 *
 * Split out of runtime.c so that the two halves can be measured apart. Every
 * function here wraps a system call, which is the reason it has to be C at all:
 * the language cannot express `openat` or `posix_spawnp`, so the surface a
 * program uses to reach the operating system grows in this file and nowhere
 * else. runtime.c holds what every program touches whatever it does — the
 * arena, strings, arrays, number formatting, the panics — and that is a closed
 * set. Before the split the two shared one `.text*` budget, so a new syscall
 * wrapper raised the ceiling over the arena and the string functions as well,
 * and the number a reader saw for "the runtime" moved for a reason that had
 * nothing to do with it. Each file now carries its own measured ceiling in
 * tests/runtime-budgets.js; docs/wp7-runtime.md §"Runtime additions and budget"
 * has both rows and the reasoning.
 *
 * What a linked binary pays is unchanged: `-ffunction-sections
 * -Wl,--gc-sections` drops every function no program calls, whichever
 * translation unit defined it, and the symbol names are the same frozen ABI
 * they were.
 *
 * The declarations come from nish.h, the public ABI header, rather than from a
 * private copy: this file calls three of the core's symbols (`nish_alloc_struct`,
 * `nish_str_new`, `nish_array_grow`) and shares two of its layouts, and
 * compiling against the header a C host sees is what keeps a definition here
 * from drifting from the contract it is published under.
 */
#ifdef _WIN32
/* Windows (WP79 S2): the part of this file a program that only prints and
   computes reaches -- the exit, `writeBytes` to stdout, the two clocks, the
   CPU and memory counts, and which machine this is. Files, directories,
   subprocesses, the environment, priorities and paths are later stages of WP79
   (docs/wp79-windows-target.md); until then the checker refuses each of
   their builtins on this target (src/capabilities.ts), so nothing here has
   to answer for them and none is defined. */
#include <windows.h>
#include <errno.h>
#include <io.h>
#include <stdint.h>
#include <stdlib.h>
#include <string.h>

#include "nish.h"

void nish_exit(int32_t code) { exit(code); }

/* Every active logical CPU on the machine, in every processor group, capped
   by a positive `NISH_NUM_THREADS` as on the other hosts, and at least 1. The
   process's affinity mask is not read: a process confined to fewer CPUs still
   sees the machine's count. */
int64_t nish_cpu_online(void) {
  int64_t n = (int64_t)GetActiveProcessorCount(ALL_PROCESSOR_GROUPS);
  if (n < 1) n = 1;
  const char *env = getenv("NISH_NUM_THREADS");
  if (env) {
    char *end;
    long long want = strtoll(env, &end, 10);
    if (end != env && *end == 0 && want > 0 && want < n) n = (int64_t)want;
  }
  return n;
}

/* `totalMemory()`: the machine's physical memory, or -1 when it does not say. */
int64_t nish_total_memory(void) {
  MEMORYSTATUSEX m;
  m.dwLength = sizeof m;
  return GlobalMemoryStatusEx(&m) ? (int64_t)m.ullTotalPhys : -1;
}

/* `monotonicNanos()`: the performance counter in nanoseconds. The counter's
   frequency is fixed at boot, and the split into whole seconds and a
   remainder keeps the multiply inside an i64 for any uptime. */
int64_t nish_monotonic_nanos(void) {
  LARGE_INTEGER c, f;
  QueryPerformanceCounter(&c);
  QueryPerformanceFrequency(&f);
  int64_t s = c.QuadPart / f.QuadPart, r = c.QuadPart % f.QuadPart;
  return s * 1000000000 + r * 1000000000 / f.QuadPart;
}

/* `wallClockNanos()`: nanoseconds since the Unix epoch, from the 100 ns ticks
   since 1601 that `GetSystemTimePreciseAsFileTime` answers. */
int64_t nish_wall_clock_nanos(void) {
  FILETIME ft;
  GetSystemTimePreciseAsFileTime(&ft);
  int64_t t = (int64_t)(((uint64_t)ft.dwHighDateTime << 32) | ft.dwLowDateTime);
  return (t - 116444736000000000LL) * 100;
}

/* `writeBytes(bytes, off, len)` (nish:io): the bytes `[off, off + len)` on
   stdout, which the runtime has put in binary mode, through msvcrt's `_write`
   in chunks its `unsigned` count holds, finishing a short write. It answers
   `len`, or the negative errno of the write that failed (`-EIO` for one that
   wrote nothing), as on the other hosts. */
int32_t nish_write_bytes(const nish_array *bytes, int64_t off, int64_t len) {
  if (len == 0) return 0;
  const char *p = bytes->data + off;
  int64_t done = 0;
  while (done < len) {
    int64_t left = len - done;
    int k = _write(1, p + done, (unsigned)(left < (1 << 30) ? left : (1 << 30)));
    if (k <= 0) return k < 0 && errno > 0 ? -errno : -EIO;
    done += k;
  }
  return (int32_t)len;
}

/* `process.platform` and `process.arch`: Node's spellings for this target. */
static const struct { uint64_t len; char data[6]; } nish_platform_text = { 5, "win32" };
static const struct { uint64_t len; char data[4]; } nish_arch_text = { 3, "x64" };
const nish_str *nish_platform(void) { return (const nish_str *)&nish_platform_text; }
const nish_str *nish_arch(void) { return (const nish_str *)&nish_arch_text; }
#else
#if defined(__linux__) && !defined(_GNU_SOURCE)
#define _GNU_SOURCE /* `sched_getaffinity`, `sched_setaffinity` and `CPU_COUNT`, for
                       `nish_cpu_online` and `nish_set_cpu_affinity` */
#endif
#define _POSIX_C_SOURCE 200809L
/* `realpath` is XSI rather than POSIX base, so _POSIX_C_SOURCE alone does not
   declare it (measured on glibc 2.39: undeclared, and clang then infers
   `int`, which is a pointer-truncating bug rather than a compile error before
   C99). Declaring it here by hand would be worse than this line on Darwin,
   where <stdlib.h> gives `realpath` an asm label -- a hand declaration binds
   the LEGACY symbol, for which a NULL second argument is undefined. */
#define _XOPEN_SOURCE 700
#include <dirent.h>
#include <errno.h>
#include <limits.h>
#include <fcntl.h>
#include <stdint.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <sys/stat.h>
#include <time.h>
#include <unistd.h>
#ifndef __wasi__
/* WASI has no processes, so `spawn.h` and `wait.h` do not exist there. */
#include <poll.h>
#include <signal.h>
#include <spawn.h>
#include <sys/resource.h>
#include <sys/wait.h>
extern char **environ;
#endif
#ifdef __linux__
#include <sched.h>
#endif

#include "nish.h"

/* Darwin's <fcntl.h> declares `O_NOFOLLOW` only at its full C level, and the
   strict level the two macros above select is the one that binds the right
   `realpath`, so the flag is spelled here with Darwin's own value
   (<sys/fcntl.h>: 0x00000100). Linux and WASI declare it at POSIX 2008. */
#if defined(__APPLE__) && !defined(O_NOFOLLOW)
#define O_NOFOLLOW 0x00000100
#endif
/* `O_CLOEXEC` is POSIX 2008 and declared at that level everywhere; the
   fallback is for an older Darwin SDK, with its value from the same header. */
#if defined(__APPLE__) && !defined(O_CLOEXEC)
#define O_CLOEXEC 0x01000000
#endif

/* The same spelling runtime.c uses for its own cold paths: a function that
   reports and exits is never on a path worth optimising for. */
#define NISH_COLD __attribute__((noreturn, cold, noinline))

/* ---- Process and files */
void nish_exit(int32_t code) { exit(code); }

/* The longest string or array a read hands back: 2^31 - 1, the same limit
   runtime.c's `NISH_ARRAY_MAX` puts on a push. Under --number-mode i32
   `length` is an `i32`, so one byte more reads back negative and bounds-check
   elimination trusts it (docs/security/runtime.md, RT-1). */
#define NISH_LENGTH_MAX 2147483647

/* The one read behind every file reader: 0 and the file's bytes in `*out`,
   or a positive errno and a null `*out`.
 *
 * The `S_ISDIR` guard is what makes a **directory** an error (`EISDIR`), which
 * `open(O_RDONLY)` accepts: `lseek` then answers `LONG_MAX` on Linux and the
 * arena is asked for that many bytes, so the program dies with `out of memory`
 * instead of answering an error. Node's `readFileSync` raises `EISDIR` and the
 * stage0 twin (the TypeScript compiler, deleted in R6) turned that into null,
 * so without this the two compilers answered differently for one tree — a
 * package whose `exports` names a directory, which WP21 S2 made reachable
 * (`tests/link/package_dir_target`).
 *
 * The test is `!S_ISDIR` rather than `S_ISREG` on purpose: a directory is the
 * only thing whose `lseek(SEEK_END)` answers `LONG_MAX`, and refusing anything
 * else would answer null where Node answers bytes. `/dev/null` is the case to
 * keep in mind — `readFileSync` there is `""` in Node and in `shim.mjs`, and a
 * narrower guard would have made it `null` here and split the two compilers
 * again for the entry a command line can name. `fstat` on the descriptor
 * rather than `stat` on the path, so the answer is about the file that was
 * opened and not about whatever the name means a moment later.
 *
 * The descriptor is `O_CLOEXEC` (docs/security/runtime.md, RT-12): a child
 * that a `scope()` task spawns while another task reads would otherwise
 * inherit it. A `pread` that a signal interrupts before it moves a byte is
 * retried rather than taken for the end of the file (RT-13). A local disk
 * never interrupts one, but FUSE and NFS can, and stopping there would hand
 * back the bytes so far as the whole file. */
static int32_t nish_read_into(const nish_str *path, nish_str **out) {
  *out = 0;
  int fd = open(nish_cpath(path), O_RDONLY | O_CLOEXEC);
  if (fd < 0) return errno;
  struct stat st;
  int32_t e = fstat(fd, &st) != 0 ? errno : S_ISDIR(st.st_mode) ? EISDIR : 0;
  if (e) {
    close(fd);
    return e;
  }
  off_t len = lseek(fd, 0, SEEK_END);
  /* A file longer than a length can say is refused before anything is
     allocated, as an unreadable one is: `EFBIG` here, which
     `nish_read_file_bytes` turns into null.
     The bytes read below are never more than `len`, so a file that grows
     meanwhile cannot pass the limit either. */
  if (len < 0 || len > NISH_LENGTH_MAX) {
    e = len < 0 ? errno : EFBIG;
    close(fd);
    return e;
  }
  nish_str *s = nish_alloc_struct(8 + len + 1);
  uint64_t got = 0;
  ssize_t n;
  while ((n = pread(fd, s->data + got, len - got, got)) != 0) {
    if (n > 0) {
      got += n;
    } else if (errno != EINTR) {
      e = errno;
      close(fd);
      return e;
    }
  }
  close(fd);
  s->len = got;
  s->data[got] = 0;
  *out = s;
  return 0;
}

/* `readBytesSync(path)`: the same read, handed to the language as a `u8[]`
   through `*out` with 0, or a positive errno and a null `*out`, as
   `nish_read_file` answers (WP34 N2 added it as `readFileBytesSync`). The
   bytes are not copied a second time: `nish_read_into` has already put them
   in the arena behind their 8-byte length, 8-aligned, so the header points
   `data` there with `len == cap`, and the NUL written after them is simply
   never indexed. Nothing on the way assumes UTF-8, so a zero
   byte and a byte of 0x80 or above come back as they are on disk. A `push`
   onto the result grows it into a fresh block, as it would any full array. */
int32_t nish_read_bytes(const nish_str *path, nish_array **out) {
  nish_str *s;
  *out = 0;
  int32_t e = nish_read_into(path, &s);
  if (e) return e;
  nish_array *a = nish_alloc_struct(sizeof *a);
  *a = (nish_array){ s->len, s->len, s->data };
  *out = a;
  return 0;
}

/* `readFileBytesSync(path)`: `readBytesSync`'s bytes, or null for its errno. */
nish_array *nish_read_file_bytes(const nish_str *path) {
  nish_array *a;
  nish_read_bytes(path, &a);
  return a;
}

/* `readFileSync(path)`: 0 and the file in `*out`, or a positive errno and a
   null `*out`, which the builtin makes its `Result`'s `Err` and never reads:
   `EISDIR` for a directory, `EFBIG` past `NISH_LENGTH_MAX`, else what `open`,
   `fstat`, `lseek` or `pread` answered (`ENOENT` for a path holding a NUL,
   which `nish_cpath` makes ""). A read that fails part way answers its errno,
   never the bytes so far as the whole file. */
int32_t nish_read_file(const nish_str *path, nish_str **out) { return nish_read_into(path, out); }

/* All `n` bytes of `p` to `fd`, answering 0 or the negative errno of the
   write that failed (-EIO for one that wrote nothing). A write cut short is
   finished and `EINTR` retried (RT-13). Every writer below shares it. */
static int32_t nish_put_all(int fd, const char *p, uint64_t n) {
  for (uint64_t done = 0; done < n;) {
    ssize_t k = write(fd, p + done, n - done);
    if (k > 0) done += k;
    else if (k == 0) return -EIO;
    else if (errno != EINTR) return -errno;
  }
  return 0;
}

/* `O_NOFOLLOW` (docs/security/runtime.md, RT-4): a symbolic link as the last
   component of the path is refused, as an unwritable file is, rather than
   followed to whatever file it names. `nish file.ts` writes `file.ll` beside
   its source, so a link planted at that name in a checkout would otherwise
   truncate any file the user can write. A link among the directories on the
   way is still followed.

   `O_CLOEXEC` for the reason the read has it (RT-12), and the bytes go out
   through `nish_put_all`, so a write that fails answers its errno, never
   success over a silently short file. `writeFileSync` and `appendFileSync`
   answer 0 or a positive errno, which the builtin makes its `Result`: what
   `open` or `write` answered (`ENOENT` for a path holding a NUL). */
static int32_t nish_put_file(const nish_str *path, const nish_str *data, int flags) {
  int fd = open(nish_cpath(path), O_WRONLY | O_CREAT | O_NOFOLLOW | O_CLOEXEC | flags, 0644);
  if (fd < 0) return errno;
  int32_t r = nish_put_all(fd, data->data, data->len);
  close(fd);
  return -r;
}
int32_t nish_write_file(const nish_str *path, const nish_str *data) { return nish_put_file(path, data, O_TRUNC); }
int32_t nish_append_file(const nish_str *path, const nish_str *data) { return nish_put_file(path, data, O_APPEND); }

/* ---- Replacing and removing files: `renameSync`, `unlinkSync` and
   `writeFileBytesSync`. Each answers 0
   (or the bytes written) on success and a negative errno otherwise, so a
   program that writes a file beside its target and renames it over the
   target owns its own diagnostic. A path holding a NUL answers -EINVAL before
   any system call, rather than reaching the file its prefix names
   (docs/security/runtime.md, RT-3). */

/* `renameSync(from, to)`: rename(2). On one file system it replaces `to`
   atomically, so a reader sees the old file or the new one and never a part;
   across two it answers -EXDEV and moves nothing, since a copy and a delete
   would not be atomic. A link at `from` is moved as a link, not followed. */
int32_t nish_rename(const nish_str *from, const nish_str *to) {
  const char *f = nish_cpath(from), *t = nish_cpath(to);
  if (f != from->data || t != to->data) return -EINVAL;
  return rename(f, t) == 0 ? 0 : -errno;
}

/* `unlinkSync(path)`: unlink(2). A directory is refused with whatever the
   kernel answers (-EISDIR on Linux, -EPERM elsewhere) and is never handed to
   rmdir. A link is removed, not the file it names. */
int32_t nish_unlink(const nish_str *path) {
  const char *p = nish_cpath(path);
  if (p != path->data) return -EINVAL;
  return unlink(p) == 0 ? 0 : -errno;
}

/* `writeFileBytesSync(path, bytes)`: every element of a `u8[]` to the file,
   opened as `writeFileSync` opens it (`O_NOFOLLOW`, `O_CLOEXEC`, `O_TRUNC`,
   0644 before the umask) and written through `nish_put_all`, a short write
   finished and `EINTR` retried. It answers the length written or the negative
   errno of the `open` or `write` that failed (-EIO for a write that wrote
   nothing); a failed write leaves the file truncated to what got out. */
int32_t nish_write_file_bytes(const nish_str *path, const nish_array *bytes) {
  const char *p = nish_cpath(path);
  if (p != path->data) return -EINVAL;
  if (bytes->len > NISH_LENGTH_MAX) return -EFBIG;
  int fd = open(p, O_WRONLY | O_CREAT | O_TRUNC | O_NOFOLLOW | O_CLOEXEC, 0644);
  if (fd < 0) return -errno;
  int32_t r = nish_put_all(fd, bytes->data, bytes->len);
  /* A write NFS or a quota refuses can surface only at `close`, and the file
     is then short: an answer of the full length would let the caller rename
     it over the one it replaces. */
  if (close(fd) != 0 && r == 0 && errno != EINTR) r = -errno;
  return r < 0 ? r : (int32_t)bytes->len;
}

/* ---- Streaming reads (WP44, docs/wp44-streaming-files.md): `fileOpen`,
   `fileReadAt`, `fileSize` and `fileClose`. A program reads a regular file a
   window at a time into a `u8[]` it owns, so nothing here allocates and the
   arena follows the window, not the file. Every failure is a negated errno in
   Linux's numbering whatever the platform, through `nish_fs_err`, so Darwin's
   and WASI's numbers (WASI's `ENOENT` is 44) come out as Linux's and the Node
   shim, which maps `err.code` by the same names, answers the same bytes. */

/* The errno set of docs/wp44-streaming-files.md §3, by name; any other code,
   WASI's `ENOTCAPABLE` among them (§9 Q7), is -5, as the shim collapses it. */
static int32_t nish_fs_err(int e) {
  switch (e) {
  case ENOENT: return -2;
  case ENXIO: return -6;
  case EBADF: return -9;
  case EACCES: return -13;
  case ENOTDIR: return -20;
  case EISDIR: return -21;
  case EINVAL: return -22;
  case ENFILE: return -23;
  case EMFILE: return -24;
  case ESPIPE: return -29;
  case ENAMETOOLONG: return -36;
  case ELOOP: return -40;
  default: return -5;
  }
}

/* `fileOpen(path)`: a descriptor for a regular file, or the errno. A path
   holding a NUL, or none at all, answers -2, as a missing file does, before
   any system call (RT-3): `nish_cpath` gives the first as "", and WASI would
   resolve "" to the preopened directory rather than refuse it. `O_CLOEXEC`
   keeps the descriptor out of a spawned child (RT-12); `O_NONBLOCK` only stops
   a FIFO with no writer from hanging the open, and changes nothing for the
   regular file that is all this hands out: a directory is closed again and
   answers -21, anything else -22 (§9 Q6). `fstat` on the descriptor, so the
   answer is about the file opened. */
int32_t nish_file_open(const nish_str *path) {
  const char *p = nish_cpath(path);
  if (p != path->data || path->len == 0) return -2;
  int fd = open(p, O_RDONLY | O_CLOEXEC | O_NONBLOCK);
  if (fd < 0) return nish_fs_err(errno);
  struct stat st;
  int32_t r = fstat(fd, &st) != 0 ? nish_fs_err(errno) : S_ISREG(st.st_mode) ? 0 : S_ISDIR(st.st_mode) ? -21 : -22;
  if (r == 0) return fd;
  close(fd);
  return r;
}

/* `fileReadAt(fd, buf, off, len, pos)`: `pread` into `buf[off, off + len)`,
   which the compiled call has range-checked as `netRead`'s. A `pos` below 0 or
   a `pos + len` past 2^63 - 1 is -22 before the kernel is asked, as Linux
   would answer the second and Node could not be trusted to answer the first;
   `len` 0 is 0. A negative `fd` is -9 (`EBADF`) here and in the two calls
   below, before the kernel is asked: WASI's descriptor is unsigned, so -1
   would reach the host as 2^32 - 1, which uvwasi answers -22. An `EINTR` before a byte moves is retried (RT-13), and the
   count may still be short of `len` before the end. */
int32_t nish_file_read_at(int32_t fd, nish_array *buf, int64_t off, int64_t len, int64_t pos) {
  if (pos < 0 || len > INT64_MAX - pos) return -22;
  if (len == 0) return 0;
  if (fd < 0) return -9;
  ssize_t n;
  while ((n = pread(fd, buf->data + off, (size_t)len, (off_t)pos)) < 0 && errno == EINTR) {
  }
  return n < 0 ? nish_fs_err(errno) : (int32_t)n;
}

/* `fileSize(fd)`: `fstat`'s size now, which a later read may find changed. */
int64_t nish_file_size(int32_t fd) {
  if (fd < 0) return -9;
  struct stat st;
  return fstat(fd, &st) == 0 ? (int64_t)st.st_size : nish_fs_err(errno);
}

#if !defined(__wasi__) && !defined(__wasm__)
/* Weak, so that runtime.c, runtime-text.c and runtime-os.c still link as a set
   of their own: runtime-host.c defines it, and is linked wherever `signalFd()`
   can have made the pipe this hook watches for. */
extern void nish_signal_fd_closing(int32_t fd) __attribute__((weak));
#endif

/* `fileClose(fd)`: never retried on `EINTR`, because Linux has released the
   number by then and a retry could close a descriptor opened since. */
int32_t nish_file_close(int32_t fd) {
  if (fd < 0) return -9;
#if !defined(__wasi__) && !defined(__wasm__)
  /* The signal pipe's number is about to be free for reuse (NURING-49). */
  if (nish_signal_fd_closing) nish_signal_fd_closing(fd);
#endif
  return close(fd) == 0 ? 0 : nish_fs_err(errno);
}

/* ---- Files and directories with an explicit mode (docs/security/runtime.md,
   RT-24 to RT-26): `writeFileSyncMode`, `createFileExclusiveSync` and
   `mkdirSyncMode`. Each answers a value and never exits, as the writers just
   above do. A mode outside 0..0777 is -EINVAL before any system call: the
   setuid, setgid and sticky bits are refused, not applied, so the mode asked
   for is the mode the file has. WASI
   has no file modes to apply, so there each answers -ENOSYS and creates
   nothing rather than a file whose mode was not set. */

/* The two file writers' shared body: `open(p, O_WRONLY | O_CREAT |
   O_NOFOLLOW | O_CLOEXEC | flags, mode)`, then `fchmod(fd, mode)` before a
   byte is written, so the file is exactly `mode` whatever the umask and
   whatever mode a file already there had: no reader that opens it while it is
   written finds it wider (RT-24). Then the data through `nish_put_all` and a
   checked `close`, as `nish_write_file_bytes` does. The open truncates
   before the `fchmod`, so a file there that this process may write but does
   not own is emptied and then answers -EPERM. When `flags` holds `O_EXCL`,
   any failure after the create unlinks the file this call made, so a lock
   whose write failed does not stay taken. */
static int32_t nish_put_file_mode(const nish_str *path, const nish_str *data, int flags, int32_t mode) {
  const char *p = nish_cpath(path);
  if (p != path->data || mode < 0 || mode > 0777) return -EINVAL;
  if (data->len > NISH_LENGTH_MAX) return -EFBIG;
#ifdef __wasi__
  (void)flags;
  return -ENOSYS;
#else
  int fd = open(p, O_WRONLY | O_CREAT | O_NOFOLLOW | O_CLOEXEC | flags, (mode_t)mode);
  if (fd < 0) return -errno;
  int32_t r = fchmod(fd, (mode_t)mode) == 0 ? 0 : -errno;
  if (r == 0) r = nish_put_all(fd, data->data, data->len);
  if (close(fd) != 0 && r == 0 && errno != EINTR) r = -errno;
  if (r < 0 && (flags & O_EXCL)) unlink(p);
  return r < 0 ? r : (int32_t)data->len;
#endif
}

/* `writeFileSyncMode(path, data, mode)`: `writeFileSync` with the mode given
   and an answer instead of an exit. A link at the path is refused (-ELOOP on
   Linux) and the file it names is untouched (RT-25). */
int32_t nish_write_file_mode(const nish_str *path, const nish_str *data, int32_t mode) {
  return nish_put_file_mode(path, data, O_TRUNC, mode);
}

/* `createFileExclusiveSync(path, data, mode)`: `O_EXCL`, so the path is
   created by this call or the call answers -EEXIST, a link there included,
   dangling or not. Of N processes racing for one path exactly one wins, which
   is what a lock file needs; a winner whose write then fails removes the file
   and answers the error. */
int32_t nish_create_file_exclusive(const nish_str *path, const nish_str *data, int32_t mode) {
  return nish_put_file_mode(path, data, O_EXCL, mode);
}

/* `mkdirSyncMode(path, mode)`: mkdir(2) with `mode`, one directory, not
   recursive. A path already there is -EEXIST and its mode is left as it was.
   The kernel applies the umask, so the directory is `mode & ~umask`: 0700 is
   exact under any umask that leaves the owner's bits (RT-26). */
int32_t nish_mkdir_mode(const nish_str *path, int32_t mode) {
  const char *p = nish_cpath(path);
  if (p != path->data || mode < 0 || mode > 0777) return -EINVAL;
#ifdef __wasi__
  return -ENOSYS;
#else
  return mkdir(p, (mode_t)mode) == 0 ? 0 : -errno;
#endif
}

/* `writeBytes(bytes, off, len)` (nish:io): the bytes `[off, off + len)` of a
   `u8[]` on stdout, through `nish_put_all`, so a short write is finished and `EINTR` retried. The
   emitter has range-checked `off` and `len` against `bytes->len`
   (`emitNetCall`). It answers `len`, every byte out, or the negative errno of
   the write that failed (`-EIO` for one that wrote nothing), and never exits:
   how much of a failed call reached the descriptor is not said. A pipe whose
   reader has gone raises SIGPIPE, as it does for `write`. */
int32_t nish_write_bytes(const nish_array *bytes, int64_t off, int64_t len) {
  /* An empty array's data may be NULL, and NULL + 0 is undefined. */
  if (len == 0) return 0;
  int32_t r = nish_put_all(1, bytes->data + off, (uint64_t)len);
  return r < 0 ? r : (int32_t)len;
}

/* ---- Directories and subprocesses (WP14 D4): what a driver needs to create
   its own output directory and shell out for `--link`. Both answer a value
   instead of exiting, as `nish_read_file` does — there are no
   exceptions, so the caller owns the diagnostic — and so does the `stat`
   beside them (WP14 §7a), which is what tells `-o <dir>` from `-o <file>`.
   Contracts: nish.h. */

/* `isDirectorySync(path)` (WP14 §7a): the one question a driver asks of a path
   it was handed — is there a directory here? A missing path, a plain file and
   a parent it cannot search are the same false, because they are the same
   answer to that question. */
_Bool nish_is_dir(const nish_str *path) {
  struct stat st;
  return stat(nish_cpath(path), &st) == 0 && S_ISDIR(st.st_mode);
}

/* One directory, not recursive. The retry is the `stat` above rather than
   `errno == EEXIST` so that a plain file at the path answers false, which is
   what the promise "a directory is there afterwards" means. */
_Bool nish_mkdir(const nish_str *path) { return nish_mkdir_status(path) == 0; }

/* `mkdirSyncResult(path)`: `nish_mkdir`'s promise with the reason kept. 0
   when a directory is there afterwards, else the errno of the
   `mkdir` that failed, positive (a plain file at the path is EEXIST). The
   errno is read before the `stat`, which may set its own. */
int32_t nish_mkdir_status(const nish_str *path) {
  if (mkdir(nish_cpath(path), 0777) == 0) return 0;
  int32_t e = errno;
  return nish_is_dir(path) ? 0 : e;
}

#ifdef __linux__
/* Set by `nish_sandbox` (runtime-sandbox.c) when the program has an exec
   allowlist (SBX-1); null otherwise, so a spawn outside `--sandbox` is the
   one `posix_spawnp` call it always was. */
int32_t (*nish_spawn_sandboxed)(const char *file, const int *dup, int base, int n, const void *actions, char **argv);
#endif

/* `posix_spawnp` is one libc call where fork/execvp/waitpid would be three,
   it searches PATH, and glibc reports a failed exec through its return
   value rather than through a child that has already run.

   `out` and `err` are paths for the child's stdout and stderr, or NULL to let
   it inherit this process's; `dup`, when not NULL, is `n` descriptors the
   child takes as `base`, `base + 1`, ...: its stdin, stdout and stderr for
   `spawnPiped`'s pipes, and 3 onward for `spawnWithFds`. Every spawn builtin
   starts its child here, so the argv vector and the redirects are written once; it is `static`, so a program
   that spawns nothing loses it to `--gc-sections`. The answer is the child's
   pid, or a negative errno: -EINVAL for an empty argv or an argument holding a
   NUL, and `posix_spawnp`'s own error otherwise (-ENOENT for a command that is
   not on PATH, on glibc). Under `--sandbox` with an exec allowlist the child
   execs the checked file through `/proc/self/fd/N`, not the name in `argv[0]`,
   and that is the one exec its subtree gets. */
static int32_t nish_spawn_start(const nish_array *argv, const nish_str *out, const nish_str *err, const int *dup,
                                int base, int n) {
#ifdef __wasi__
  (void)argv;
  (void)out;
  (void)err;
  (void)dup;
  (void)base;
  (void)n;
  return -ENOSYS;
#else
  if (!argv->len) return -EINVAL; /* argv[0] would read past an empty array */
  nish_str **s = (nish_str **)argv->data;
  /* NULL-terminated, borrowing each string's bytes; the arena owns it, so no
     path out of here has anything to free. */
  char **v = nish_alloc_struct((argv->len + 1) * sizeof *v);
  uint64_t i = 0;
  /* An argument holding a NUL is refused rather than cut short at it, which
     would run a different command line from the one the program built: it is
     the one whose C string is not its own bytes. */
  for (; i < argv->len; i++) {
    v[i] = (char *)nish_cpath(s[i]);
    if (v[i] != s[i]->data) return -EINVAL;
  }
  v[i] = 0;
  /* One list of file actions whether or not a stream is redirected: an empty
     list is the same spawn as none, and one path through is less code than
     creating the list only when a stream needs it. */
  posix_spawn_file_actions_t fa;
  int failed = posix_spawn_file_actions_init(&fa);
  if (failed) return -failed;
  /* A `dup2` action that could not be recorded would start the child on this
     process's own stream in its place, so it fails the spawn. */
  for (int k = 0; dup && k < n && !failed; k++) failed = posix_spawn_file_actions_adddup2(&fa, dup[k], base + k);
  if (failed) {
    posix_spawn_file_actions_destroy(&fa);
    return -failed;
  }
  const nish_str *to[2] = { out, err };
  for (int k = 0; k < 2; k++) {
    /* The child opens the file, not this process: a redirect that this process
       performed would have to be undone afterwards, and a failed open would
       leave its own stdout pointing at the file. */
    if (to[k]) posix_spawn_file_actions_addopen(&fa, k + 1, nish_cpath(to[k]), O_WRONLY | O_CREAT | O_TRUNC | O_NOFOLLOW, 0644);
  }
  pid_t pid;
#ifdef __linux__
  /* The sandbox starts the child itself: it executes the file checked, and
     nothing after. It is told which descriptors the actions read and write,
     and keeps every one of its own off those numbers. */
  if (nish_spawn_sandboxed) {
    int32_t started = nish_spawn_sandboxed(v[0], dup, base, n, &fa, v);
    posix_spawn_file_actions_destroy(&fa);
    return started;
  }
#endif
  failed = posix_spawnp(&pid, v[0], &fa, 0, v, environ);
  posix_spawn_file_actions_destroy(&fa);
  return failed ? -failed : (int32_t)pid;
#endif
}

#ifndef __wasi__
/* A wait status in spawnSync's convention: the exit code, or 128 plus the
   signal that ended the child, as a shell reports it. */
static int32_t nish_exit_code(int status) {
  return WIFSIGNALED(status) ? 128 + WTERMSIG(status) : WEXITSTATUS(status);
}
#endif

/* The two blocking builtins: start, then wait for that one child. A failed
   start is -1, the answer they have always given. */
static int32_t nish_spawn_impl(const nish_array *argv, const nish_str *out, const nish_str *err) {
  int32_t pid = nish_spawn_start(argv, out, err, 0, 0, 0);
  if (pid < 0) return -1;
#ifdef __wasi__
  return -1;
#else
  int status;
  if (waitpid(pid, &status, 0) < 0) return -1;
  return nish_exit_code(status);
#endif
}

int32_t nish_spawn(const nish_array *argv) { return nish_spawn_impl(argv, 0, 0); }

/* `spawnSyncTo(argv, stdoutPath, stderrPath)`: the same run with a stream sent
   to a file, which is what comparing a program's output against a golden needs
   — `nish_spawn` answers a status and the output is gone. An **empty** path
   leaves that stream inherited, so one call can capture stdout and let stderr
   through to the terminal. Each file is created or truncated at 0644 and a
   symbolic link at its name is refused, as `writeFileSync` does; the child
   then fails to start, and the answer is -1.

   Two streams must not name one path: each would be opened separately, with
   its own offset, and the two would overwrite each other rather than
   interleave. Capturing them apart and concatenating is the way to merge. */
int32_t nish_spawn_to(const nish_array *argv, const nish_str *out, const nish_str *err) {
  return nish_spawn_impl(argv, out->len ? out : 0, err->len ? err : 0);
}

/* `spawn(argv)`: the child's pid, or a negative errno, without waiting. The
   child is this process's until a `waitPid` reaps it; one never reaped stays
   a zombie until the program exits, as it would in C. */
int32_t nish_spawn_child(const nish_array *argv) { return nish_spawn_start(argv, 0, 0, 0, 0, 0); }

/* The most descriptors `spawnWithFds` hands on in one call. */
#define NISH_SPAWN_FDS 64

/* `spawnWithFds(argv, fds)`: `spawn`, with the child holding `fds[i]` as
   descriptor `3 + i`, close-on-exec cleared there, and its pid or a negative
   errno back. More than NISH_SPAWN_FDS descriptors, or a negative one, is
   -EINVAL before anything is opened or started. Each source is first
   duplicated, close-on-exec, to a scratch descriptor at or above `3 + n`, and
   the child's `dup2` actions read only the scratch ones: a source that is
   already its own target (`fds[0] == 3`) is then a `dup2` between two
   different descriptors, which clears close-on-exec on every libc where a
   `dup2` onto itself leaves it set, and a source that is an earlier entry's
   target (`fds = [4, 3]`) is not overwritten before it is read. A source that
   is not open is the `F_DUPFD_CLOEXEC`'s -EBADF. The scratch descriptors are
   closed on every path out, so this process holds what it held before; every
   descriptor of its own stays as it was, so the child also inherits whatever
   this process holds without close-on-exec, which nothing the runtime opens
   is (docs/security/runtime.md, RT-17, and RT-40 for what this call hands
   on). The child shares each descriptor's open file: its offset and its
   status flags, `O_NONBLOCK` among them. */
int32_t nish_spawn_with_fds(const nish_array *argv, const nish_array *fds) {
#ifdef __wasi__
  (void)argv;
  (void)fds;
  return -ENOSYS;
#else
  const int32_t *src = (const int32_t *)fds->data;
  int n = (int)fds->len;
  if (fds->len > NISH_SPAWN_FDS) return -EINVAL;
  for (int k = 0; k < n; k++)
    if (src[k] < 0) return -EINVAL;
  int scratch[NISH_SPAWN_FDS];
  int32_t rc = 0;
  int made = 0;
  for (; made < n; made++) {
    scratch[made] = fcntl(src[made], F_DUPFD_CLOEXEC, 3 + n);
    if (scratch[made] < 0) {
      rc = -errno;
      break;
    }
  }
  if (!rc) rc = nish_spawn_start(argv, 0, 0, scratch, 3, n);
  while (made-- > 0) close(scratch[made]);
  return rc;
#endif
}

#define NISH_PIPED_CAP (16u << 20)
#ifndef __wasi__
static int nish_pipe(int *p) {
#ifdef __linux__
  if (pipe2(p, O_CLOEXEC)) return -1;
#else
  if (pipe(p)) return -1;
#endif
  for (int k = 0; k < 2; k++) {
#ifdef __linux__
    if (p[k] > 2) continue;
#endif
    int moved = fcntl(p[k], F_DUPFD_CLOEXEC, 3);
    close(p[k]);
    p[k] = moved;
    if (moved < 0) return -1;
  }
  return 0;
}

#endif

/* `spawnPiped(argv, stdin, stdout, stderr)`: run the child as `nish_spawn`
   does, with `stdin`'s bytes on its standard input and its standard output
   and error appended to `stdout` and `stderr`, and answer its status. -1 is
   `nish_spawn`'s failure (an empty argv, a NUL, a child that cannot start or
   be waited for, a pipe or `poll` that fails), and -2 is a stream that passed
   NISH_PIPED_CAP bytes: the child is killed with SIGKILL and reaped, and the
   array holds the first NISH_PIPED_CAP bytes of that stream.

   The three pipes are close-on-exec, so no other child this process starts
   inherits an end, and each end is moved off descriptors 0 to 2, where a
   `dup2` onto itself would leave close-on-exec set and the child without
   that stream. Darwin has no `pipe2`, so there an end is close-on-exec only
   once `F_DUPFD_CLOEXEC` has moved it: a child another thread starts in
   that window inherits it (docs/security/runtime.md, RT-30).

   One `poll` loop over non-blocking ends writes stdin and reads both outputs
   as each is ready, so a child that fills its stdout before it reads all its
   stdin, or the reverse, cannot deadlock against this process. A child that
   exits, or closes its stdin, before reading everything ends the writing
   with EPIPE rather than SIGPIPE: the signal is blocked on this thread once
   the child has started, the one a write raised is taken off the pending
   set, and the mask is put back before the answer (docs/security/runtime.md,
   RT-29). Ignoring it instead would be process-wide, and every child
   started meanwhile, this one included, would inherit SIGPIPE ignored and
   never die of a reader that has gone.

   The bytes are written from the caller's array as they stand, and nothing
   copies them: the only copies are the kernel's pipe buffer and the child.
   The length is read once, so `stdout` being the same array as `stdin`
   appends to it without feeding the output back in, and the pointer at each
   write, because that array moves when it grows and its stdin bytes stay
   its first `n`. */
/* `spawnPipedWithin(argv, stdin, stdout, stderr, timeoutMs)`: the same run,
   killed when `timeout_ms` milliseconds have passed since it started, and a
   negative `timeout_ms` is no deadline, as `pollWait`'s is. The answers are
   `spawnPiped`'s, plus -3 for a run the deadline ended: the child is killed
   with SIGKILL and reaped, and the arrays keep the bytes read before the kill.

   The deadline is CLOCK_MONOTONIC's, so a wall clock set back cannot stretch
   it. Each `poll` waits the milliseconds left, rounded up, and an EINTR goes
   round the loop to recompute them. A child that closes both outputs and then
   hangs leaves the loop with no stream to wait on, so with a deadline the
   final wait is a `WNOHANG` poll with a backoff of 1 ms doubling to 64 ms, up
   to the deadline. Only the child's pid is killed, never a group: a grandchild
   that holds a pipe open keeps the loop waiting until the deadline, and is not
   killed with the child (docs/security/runtime.md, RT-49). */
int32_t nish_spawn_piped_within(const nish_array *argv, const nish_array *in, nish_array *out, nish_array *err,
                                int32_t timeout_ms) {
#ifdef __wasi__
  (void)argv;
  (void)in;
  (void)out;
  (void)err;
  (void)timeout_ms;
  return -1;
#else
  int timed = timeout_ms >= 0;
  int64_t deadline = timed ? nish_monotonic_nanos() + (int64_t)timeout_ms * 1000000 : 0;
  uint64_t n = in->len, sent = 0, got[3] = { 0, 0, 0 };
  int p[6] = { -1, -1, -1, -1, -1, -1 };
  int32_t rc = -1;
  if (nish_pipe(p) || nish_pipe(p + 2) || nish_pipe(p + 4)) goto done;
  int child[3] = { p[0], p[3], p[5] };
  int32_t pid = nish_spawn_start(argv, 0, 0, child, 0, 3);
  /* The child holds its ends now; this process keeps only its own. */
  for (int k = 0; k < 3; k++) {
    close(child[k]);
    p[k ? 2 * k + 1 : 0] = -1;
  }
  if (pid < 0) goto done;
  sigset_t pipe_sig, mask, pending;
  sigemptyset(&pipe_sig);
  sigaddset(&pipe_sig, SIGPIPE);
  pthread_sigmask(SIG_BLOCK, &pipe_sig, &mask);
  sigpending(&pending);
  int queued = sigismember(&pending, SIGPIPE);
  struct pollfd f[3] = { { p[1], POLLOUT, 0 }, { p[2], POLLIN, 0 }, { p[4], POLLIN, 0 } };
  p[1] = p[2] = p[4] = -1;
  /* A blocking end could stall the loop on one stream while the child fills
     another, so an end that stays blocking fails the run: the loop is skipped
     and the child killed. */
  rc = 0;
  for (int k = 0; k < 3; k++)
    if (fcntl(f[k].fd, F_SETFL, O_NONBLOCK) < 0) rc = -1;
  if (!n) {
    close(f[0].fd);
    f[0].fd = -1;
  }
  nish_array *to[3] = { 0, out, err };
  while (!rc && (f[0].fd >= 0 || f[1].fd >= 0 || f[2].fd >= 0)) {
    int wait = -1;
    if (timed) {
      int64_t left = deadline - nish_monotonic_nanos();
      if (left <= 0) {
        rc = -3;
        break;
      }
      wait = (int)((left + 999999) / 1000000);
    }
    if (poll(f, 3, wait) < 0) {
      if (errno != EINTR) rc = -1;
      continue;
    }
    if (f[0].revents) {
      ssize_t k = write(f[0].fd, in->data + sent, n - sent);
      if (k > 0) sent += k;
      if (sent == n || (k < 0 && errno != EINTR && errno != EAGAIN)) {
        close(f[0].fd);
        f[0].fd = -1;
      }
    }
    for (int s = 1; s < 3 && !rc; s++) {
      if (!f[s].revents) continue;
      nish_array *a = to[s];
      /* Grown as `push` grows it, so the array keeps the shape every other
         array has, and an ASan build tracks the block the same way. */
      if (a->len == a->cap) nish_array_grow(a, 1);
      /* One byte past the cap at most, which is how a stream that ends at
         exactly the cap is told from one that goes on. */
      uint64_t room = a->cap - a->len, left = NISH_PIPED_CAP + 1 - got[s];
      ssize_t k = read(f[s].fd, a->data + a->len, room < left ? room : left);
      if (k > 0) {
        a->len += k;
        got[s] += k;
        if (got[s] > NISH_PIPED_CAP) {
          a->len--;
          rc = -2;
        }
      } else if (!k || (errno != EINTR && errno != EAGAIN)) {
        close(f[s].fd);
        f[s].fd = -1;
      }
    }
  }
  sigpending(&pending);
  if (!queued && sigismember(&pending, SIGPIPE)) {
    int sig;
    sigwait(&pipe_sig, &sig);
  }
  pthread_sigmask(SIG_SETMASK, &mask, 0);
  if (rc) kill(pid, SIGKILL);
  for (int k = 0; k < 3; k++)
    if (f[k].fd >= 0) close(f[k].fd);
  int status = 0, reaped = 0;
  for (long nap = 1000000; timed && !rc && !reaped;) {
    pid_t w = waitpid(pid, &status, WNOHANG);
    if (w == pid) {
      reaped = 1;
    } else if (w < 0 && errno != EINTR) {
      rc = -1;
    } else {
      int64_t left = deadline - nish_monotonic_nanos();
      if (left <= 0) {
        rc = -3;
        kill(pid, SIGKILL);
      } else {
        struct timespec ts = { 0, left < nap ? (long)left : nap };
        nanosleep(&ts, 0);
        if (nap < 64000000) nap *= 2;
      }
    }
  }
  while (!reaped && waitpid(pid, &status, 0) < 0) {
    if (errno != EINTR) {
      rc = -1;
      break;
    }
  }
  if (!rc) rc = nish_exit_code(status);
done:
  for (int k = 0; k < 6; k++)
    if (p[k] >= 0) close(p[k]);
  return rc;
#endif
}

/* `spawnPiped` is `spawnPipedWithin` with no deadline. */
int32_t nish_spawn_piped(const nish_array *argv, const nish_array *in, nish_array *out, nish_array *err) {
  return nish_spawn_piped_within(argv, in, out, err, -1);
}

/* `kill(pid, sig)`: 0, or a negative errno. Only the four signals a program
   asks a child to stop or report with are sent -- 0 (is it there), SIGINT,
   SIGKILL and SIGTERM, whose numbers are the same on Linux and Darwin -- and
   any other is -EINVAL, so the number a program writes means the same signal
   on every host. A pid of 0 or below is -EINVAL too: `kill(2)` reads those as
   a process group or every process the user owns, which is not one process.
   A positive pid may be any process of this uid, not only a child: the same
   reach `kill(1)` has (docs/security/runtime.md, RT-19). */
int32_t nish_kill(int32_t pid, int32_t sig) {
#ifdef __wasi__
  (void)pid;
  (void)sig;
  return -ENOSYS;
#else
  if (pid <= 0 || !(sig == 0 || sig == SIGINT || sig == SIGKILL || sig == SIGTERM)) return -EINVAL;
  return kill(pid, sig) == 0 ? 0 : -errno;
#endif
}

/* `waitPid(pid, flags)`: `[pid, status]`, a fresh two-element `i32[]`. `pid`
   is a child's or -1 for any child; flag 1 is WNOHANG, and any other bit, like
   a pid of 0 or below -1 (a process group), is -EINVAL. The status is
   spawnSync's: the exit code, or 128 plus the signal. `[0, 0]` is a WNOHANG
   wait with a child left and none exited, and a failure is `[-errno, 0]`:
   -ECHILD with no child to wait for, -EINTR when a signal interrupted it. */
nish_array *nish_wait_pid(int32_t pid, int32_t flags) {
  nish_array *out = nish_alloc_array(sizeof(int32_t), 2);
  int32_t *w = (int32_t *)out->data;
  w[1] = 0;
#ifdef __wasi__
  (void)pid;
  (void)flags;
  w[0] = -ENOSYS;
#else
  if ((pid <= 0 && pid != -1) || (flags & ~1)) {
    w[0] = -EINVAL;
    return out;
  }
  int status = 0;
  pid_t got = waitpid(pid, &status, flags ? WNOHANG : 0);
  w[0] = got < 0 ? -errno : (int32_t)got;
  if (got > 0) w[1] = nish_exit_code(status);
#endif
  return out;
}

#ifdef __linux__
/* Reads up to `cap - 1` bytes of a small file into `buf`, terminated; 0 bytes
 * when it cannot be opened. */
static void nish_read_small(const char *path, char *buf, size_t cap) {
  ssize_t got = -1;
  int fd = open(path, O_RDONLY | O_CLOEXEC);
  if (fd >= 0) {
    got = read(fd, buf, cap - 1);
    close(fd);
  }
  buf[got > 0 ? got : 0] = 0;
}

/* The cgroup v2 CPU quota of this process and of every cgroup above it, as a
 * whole number of CPUs rounded up, and `n` when it is lower or there is none.
 * A container limited to 1.5 CPUs on a 64-core host is what this is for: its
 * affinity mask still names all 64, and 63 workers time-sliced into a budget
 * of 1.5 cores is the slowest way there is to run a loop. `cpu.max` reads
 * `<quota> <period>`, or `max <period>` when there is no limit, which the
 * digit test leaves out. The path is the `0::` line of /proc/self/cgroup under
 * /sys/fs/cgroup, where a v2-only system and a container mount the hierarchy;
 * a v1 system has no `cpu.max` there and keeps `n`. */
static int64_t nish_cgroup_cpus(int64_t n) {
  char text[512];
  char path[512] = "/sys/fs/cgroup";
  nish_read_small("/proc/self/cgroup", text, sizeof text);
  char *at = strstr(text, "0::/");
  if (!at || (at != text && at[-1] != '\n')) return n;
  size_t len = strcspn(at + 3, "\n");
  if (len > sizeof path - 24) return n;
  memcpy(path + 14, at + 3, len);
  for (;;) {
    memcpy(path + 14 + len, "/cpu.max", 9);
    nish_read_small(path, text, sizeof text);
    if (text[0] >= '1' && text[0] <= '9') {
      char *rest;
      int64_t quota = strtoll(text, &rest, 10);
      int64_t period = strtoll(rest, 0, 10);
      if (period > 0) {
        int64_t cpus = quota / period + (quota % period != 0);
        if (cpus < n) n = cpus;
      }
    }
    /* Up one level, by dropping the last component, until the root is read. */
    if (len <= 1) return n;
    while (len > 1 && path[14 + len - 1] != '/') len--;
    if (len > 1) len--;
  }
}
#endif

#ifdef __APPLE__
/* <sys/sysctl.h> does not compile at the strict feature level this file
   selects, so the one function is declared by hand, as Darwin's libc has it. */
int sysctlbyname(const char *, void *, size_t *, void *, size_t);
#endif

/* The CPUs this program may use: the smallest of the CPUs online, the ones
   this thread may run on (`taskset`, a container's cpuset), the cgroup quota,
   and `NISH_NUM_THREADS` when it is a positive number. The variable can lower
   the count and never raise it, so it caps a program's threads (a CI job
   sharing its machine, a benchmark pinned to one core) without ever putting
   more of them on the machine than it has. At least 1, and 1 on WASI.

   It lives here rather than in runtime-parallel.c because two builtins read
   it: `availableParallelism`, in every build, and `nish_cpu_count`, which
   divides regions by it under `--threads` and answers 1 without, as a
   sequential build divides nothing. Uncached: runtime-parallel.c caches its
   own answer, and a program asking how many workers to start asks once. */
int64_t nish_cpu_online(void) {
#ifdef __wasi__
  return 1;
#else
#ifdef __APPLE__
  /* `_SC_NPROCESSORS_ONLN` is hidden on Darwin at this file's feature level. */
  int got = 0;
  size_t size = sizeof got;
  if (sysctlbyname("hw.activecpu", &got, &size, 0, 0) != 0) got = 0;
#else
  long got = sysconf(_SC_NPROCESSORS_ONLN);
#endif
  int64_t n = got > 0 ? (int64_t)got : 1;
#ifdef __linux__
  cpu_set_t set;
  if (sched_getaffinity(0, sizeof set, &set) == 0) {
    int mine = CPU_COUNT(&set);
    if (mine > 0 && mine < n) n = mine;
  }
  n = nish_cgroup_cpus(n);
#endif
  const char *env = getenv("NISH_NUM_THREADS");
  if (env) {
    char *end;
    long long want = strtoll(env, &end, 10);
    if (end != env && *end == 0 && want > 0 && want < n) n = (int64_t)want;
  }
  return n;
#endif
}

/* `totalMemory()`: bytes of physical memory, or -1 when the host does not say.
   The machine's, not a cgroup's limit: what a container may use is a policy
   the program reads elsewhere. */
int64_t nish_total_memory(void) {
#if defined(__APPLE__)
  uint64_t bytes = 0;
  size_t size = sizeof bytes;
  return sysctlbyname("hw.memsize", &bytes, &size, 0, 0) == 0 ? (int64_t)bytes : -1;
#elif defined(__linux__)
  long pages = sysconf(_SC_PHYS_PAGES);
  long page = sysconf(_SC_PAGESIZE);
  return pages > 0 && page > 0 ? (int64_t)pages * page : -1;
#else
  return -1;
#endif
}

/* `setNice(n)`: this process's nice value set to `n`, 0 or a negative errno.
   Lower-only, even as root: `n` takes 0..19 (-EINVAL outside it, with no system
   call), and a value below the current one is -EACCES (Linux, Darwin) without
   a `setpriority` call, so the priority never rises. Linux keeps the value per
   thread, so it is the calling thread's and every thread started after it. */
int32_t nish_set_nice(int32_t n) {
#ifdef __wasi__
  (void)n;
  return -ENOSYS;
#else
  if (n < 0 || n > 19) return -EINVAL;
  errno = 0;
  int current = getpriority(PRIO_PROCESS, 0);
  if (current == -1 && errno != 0) return -errno;
  if (n < current) return -EACCES;
  return setpriority(PRIO_PROCESS, 0, n) == 0 ? 0 : -errno;
#endif
}

/* `setIdlePriority()`: this process moved to `SCHED_IDLE`, which runs it only
   when nothing else wants the CPU. Linux alone has the policy; elsewhere the
   answer is -EOPNOTSUPP's Linux number, -95, as runtime-net.c answers it. An
   unprivileged process cannot leave the policy again. Like the nice value, the
   policy is the calling thread's. */
int32_t nish_set_idle_priority(void) {
#if defined(__linux__)
  struct sched_param param = {0};
  return sched_setscheduler(0, SCHED_IDLE, &param) == 0 ? 0 : -errno;
#elif defined(__wasi__)
  return -ENOSYS;
#else
  return -95;
#endif
}

/* `setCpuAffinity(cpu)`: this process pinned to CPU `cpu` alone, 0 or a
   negative errno. Narrow-only: `cpu` must be in the mask the process already
   has (`sched_getaffinity`), so a pin never escapes an operator's `taskset` or
   cpuset; a CPU outside it, a negative one, or one past `CPU_SETSIZE` is
   -EINVAL with no `sched_setaffinity` call. Linux alone has the call; Darwin
   answers -95 as `setIdlePriority` does, WASI -ENOSYS. Like the nice value,
   the mask is the calling thread's and every thread started after it. */
int32_t nish_set_cpu_affinity(int32_t cpu) {
#if defined(__linux__)
  /* The mask as words: the set to pin is the word holding `cpu` with only its
     bit, the words below it zero, and the kernel zero-fills a shorter mask.
     `sched_getaffinity` fails only on a bad pid or size, neither of which
     this call can pass, so its failure shares the range check's answer. */
  unsigned long m[CPU_SETSIZE / (8 * sizeof(unsigned long))];
  uint32_t w = (uint32_t)cpu / (8 * sizeof m[0]);
  unsigned long bit = 1UL << ((uint32_t)cpu % (8 * sizeof m[0]));
  if ((uint32_t)cpu >= CPU_SETSIZE || sched_getaffinity(0, sizeof m, (cpu_set_t *)m) != 0 ||
      !(m[w] & bit))
    return -EINVAL;
  for (uint32_t i = 0; i < w; i++) m[i] = 0;
  m[w] = bit;
  return sched_setaffinity(0, (w + 1) * sizeof m[0], (cpu_set_t *)m) == 0 ? 0 : -errno;
#elif defined(__wasi__)
  (void)cpu;
  return -ENOSYS;
#else
  (void)cpu;
  return -95;
#endif
}

/* `readdirSync(path)`: the listing a driver needs to discover its own inputs.

   **Sorted by bytes**, which `readdir(3)` and Node are not, for two reasons
   that both belong to this language rather than to taste: there is no `sort`,
   so every caller of an unsorted listing would have to write one, and an order
   that is the file system's is an order that differs between two machines
   running the same suite. `.` and `..` are dropped, as Node drops them; every
   other dotfile is kept.

   NULL when the directory cannot be read — the language's `string[] | null` —
   so a missing directory is a diagnostic the caller writes and not an exit. An
   empty directory is an empty array, which is a different answer. */
nish_array *nish_readdir(const nish_str *path) {
  nish_array *a;
  nish_readdir_list(path, &a);
  return a;
}

/* `readdirSyncResult(path)`: the listing `nish_readdir` answers, into `*out`,
   with 0, or NULL there and the errno of the `opendir` that failed. */
int32_t nish_readdir_list(const nish_str *path, nish_array **out) {
  *out = 0;
#ifdef __wasi__
  /* The WASI form of this is a different contract, not a port of this one:
     `fd_readdir` lists a preopened directory rather than a path, and the wasi
     profile has no check in the default run. ENOSYS until it has both. */
  (void)path;
  return ENOSYS;
#else
  DIR *d = opendir(nish_cpath(path));
  if (!d) return errno;
  nish_array *a = nish_alloc_struct(sizeof *a);
  *a = (nish_array){ 0, 0, 0 };
  const struct dirent *e;
  while ((e = readdir(d))) {
    const char *n = e->d_name;
    if (n[0] == '.' && (!n[1] || (n[1] == '.' && !n[2]))) continue;
    if (a->len == a->cap) nish_array_grow(a, sizeof(nish_str *));
    ((nish_str **)a->data)[a->len++] = nish_str_new(n, strlen(n));
  }
  closedir(d);
  /* Heapsort over pointers, in place. It was an insertion sort, on the theory
     that a directory is short, but whoever fills the directory decides that:
     100,000 names took 2.5 billion compares and 12.5 s, where this takes 3.0
     million and 0.07 s (docs/security/runtime.md, RT-5). It needs no scratch
     memory, and unlike `qsort` costs no comparator symbol or unwind entry. */
  nish_str **v = (nish_str **)a->data;
  /* Each pass sifts one name down the max-heap `v[0, end)`: first every
     parent from the middle up, which builds the heap, then the name the
     largest is swapped out for, which shrinks the heap by one. */
  uint64_t i = a->len / 2, end = a->len;
  while (end > 1) {
    nish_str *s;
    if (i) {
      s = v[--i];
    } else {
      s = v[--end];
      v[end] = v[0];
    }
    uint64_t j = i, c;
    while ((c = 2 * j + 1) < end) {
      if (c + 1 < end && strcmp(v[c]->data, v[c + 1]->data) < 0) c++;
      if (strcmp(s->data, v[c]->data) >= 0) break;
      v[j] = v[c];
      j = c;
    }
    v[j] = s;
  }
  *out = a;
  return 0;
#endif
}

/* `monotonicNanos()`: `CLOCK_MONOTONIC` in nanoseconds, which is what timing a
   run needs. Not the wall clock: a wall clock corrected mid-run can go
   backwards and make an elapsed time negative. Only the difference between two
   reads means anything — the origin is arbitrary and is not comparable across
   processes or machines — and an i64 of nanoseconds is 292 years of it. */
static int64_t nish_clock_nanos(clockid_t clock) {
  struct timespec ts;
  clock_gettime(clock, &ts);
  return (int64_t)ts.tv_sec * 1000000000 + ts.tv_nsec;
}
int64_t nish_monotonic_nanos(void) { return nish_clock_nanos(CLOCK_MONOTONIC); }

/* `wallClockNanos()`: `CLOCK_REALTIME`, nanoseconds since the Unix epoch, for
   dating an event. It steps when the system time is set, so a duration is
   `monotonicNanos`'s to measure. */
int64_t nish_wall_clock_nanos(void) { return nish_clock_nanos(CLOCK_REALTIME); }

/* A C string copied into the arena, or NULL for NULL: the shape of every
   answer libc hands back by pointer, `getenv`'s here. */
static nish_str *nish_str_or_null(const char *v) { return v ? nish_str_new(v, strlen(v)) : 0; }

/* ---- The environment (WP19 R1): `getenv(name)`, the one environment read the
   language has. A driver needs it to honour `CC` the way `scripts/build.sh`
   does before it spawns that script, which is the whole reason it exists.

   The bytes are copied into the arena rather than handed back where libc put
   them: `getenv` answers a pointer into `environ`, and a later `setenv` in the
   same process may move or overwrite that block, so a string the program is
   still holding would change under it. Copying makes it an ordinary arena
   string with the lifetime every other one has. NULL for an unset variable,
   which is the language's `string | null`. Contract: nish.h. */
nish_str *nish_getenv(const nish_str *name) {
  return nish_str_or_null(getenv(nish_cpath(name)));
}

/* ---- Symlinks (WP19 §5a item 4): `realpathSync(path)`, the one path
   resolution the language has. A compiler that finds `scripts/build.sh` and
   `std/` relative to its own `argv[0]` cannot do it through a symlink without
   this: `ln -s /opt/nish/bin/nish /usr/local/bin/nish` is the ordinary way a
   binary reaches `$PATH`, and npm links every command the same way, so the
   directory `argv[0]` names is the link's rather than the package's.

   A PATH_MAX buffer rather than `realpath(p, NULL)`, which is the shorter
   spelling and the wrong one here. Allocating the result is POSIX 2008, and
   on Darwin it is the `__DARWIN_EXTSN` variant that implements it -- the
   legacy symbol of the same name leaves a NULL second argument undefined. A
   caller-supplied buffer is defined for both, so it is the spelling that
   cannot depend on which variant a given feature-macro level binds.

   The result is copied into the arena, for the reason `nish_getenv` copies:
   what the arena owns has the lifetime every other string in the program has,
   and the stack buffer is gone at the return. NULL when the path does not
   resolve -- a path that does not exist included -- which is the language's
   `string | null` rather than an error, because the caller is asking whether
   it resolves. Contract: nish.h.

   A wasi-libc from before 2024, which is what Ubuntu and Debian package,
   neither declares nor defines `realpath`, so there every path is one that
   does not resolve and the answer is NULL. WebAssembly/wasi-libc#463 declared
   it and #473 defined it a month later, with no wasi-sdk release between, and
   #463 also gave `<dirent.h>` its `DT_SOCK`, which the old headers spell only
   for upstream musl. So a missing `DT_SOCK` is the test: it names the libc
   without the function, and wasi-sdk 22 and later keep the real `realpath`.
   It is a preprocessor test rather than a declaration of our own because the
   old libc.a has no definition to link. */
nish_str *nish_realpath(const nish_str *path) {
  nish_str *s;
  nish_realpath_into(path, &s);
  return s;
}

/* `realpathSyncResult(path)`: the resolved path into `*out`, with 0, or NULL
   there and the errno of the `realpath` that failed (ENOSYS on the old
   wasi-libc above, which has none). */
int32_t nish_realpath_into(const nish_str *path, nish_str **out) {
  *out = 0;
#if defined(__wasi__) && !defined(DT_SOCK)
  (void)path;
  return ENOSYS;
#else
  char buf[PATH_MAX];
  const char *r = realpath(nish_cpath(path), buf);
  if (!r) return errno;
  *out = nish_str_new(r, strlen(r));
  return 0;
#endif
}

/* ---- What machine this is (WP14 §7a): `process.platform` and `process.arch`,
   the two halves `--target host` composes a triple from. Both are settled when
   this file is compiled — a cross build compiles the runtime for the target,
   so the answer is the target's — which is why each is a string in constant
   data handed back by address: no allocation and no load, and `readnone` on
   the declaration (src/runtime.ts) is a fact rather than a hope. The
   spellings are Node's, so a program reads the same answer from this runtime
   and from `runtime/shim.mjs`; anything neither branch names is "unknown",
   which is what `--target host` then refuses. Contracts: nish.h.

   The static object is spelled with a sized array because a flexible array
   member cannot be initialised, and handed out as an `nish_str *`: the two
   layouts are the same bytes, and nothing anywhere writes through either
   pointer, so there is no aliasing question to answer. */
#define NISH_TEXT(name, s) \
  static const struct { uint64_t len; char data[sizeof s]; } name = { sizeof s - 1, s }

#if defined(__APPLE__)
NISH_TEXT(nish_platform_text, "darwin");
#elif defined(__linux__)
NISH_TEXT(nish_platform_text, "linux");
#else
NISH_TEXT(nish_platform_text, "unknown");
#endif

#if defined(__x86_64__)
NISH_TEXT(nish_arch_text, "x64");
#elif defined(__aarch64__)
NISH_TEXT(nish_arch_text, "arm64");
#else
NISH_TEXT(nish_arch_text, "unknown");
#endif

const nish_str *nish_platform(void) { return (const nish_str *)&nish_platform_text; }
const nish_str *nish_arch(void) { return (const nish_str *)&nish_arch_text; }
#endif /* _WIN32 */
