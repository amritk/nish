/* Nish runtime, the host half: the wall clock, entropy, a file's modification
 * time and a descriptor that becomes readable when SIGTERM or SIGINT arrives
 * (WP34 N3) — the four facts a program that runs for days asks of the machine
 * it runs on — and who owns a path and whether it runs, which a driver asks
 * before it trusts one.
 *
 * A translation unit of its own for the reason runtime-os.c is one: each file
 * carries its own measured `.text*` ceiling in tests/runtime-budgets.js.
 * runtime-os.c had 143 bytes of its ceiling left when these arrived, the
 * four measure more than that, and a ceiling is not raised to make room
 * (docs/MASTER_PLAN.md §2 has the numbers). Section GC still means a program that
 * calls none of them pays for none of them, and scripts/build.sh pairs this file
 * with runtime.c like the other two halves, so a link line still names one runtime.
 *
 * Every function here is platform code, and the two platforms differ in three
 * places: `getrandom` on Linux and `getentropy` elsewhere, `st_mtim`
 * against Darwin's `st_mtimespec`, and `pipe2` against `pipe` for the signal
 * descriptor. A WASI build has none of this
 * (the checker refuses all four under a wasm target), so there the file is
 * empty.
 */
#if defined(__wasi__) || defined(__wasm__)
/* ISO C wants at least one declaration in a translation unit. */
typedef int nish_host_unused;
#elif defined(_WIN32)
/* Windows (WP79 S2): the wall clock and entropy, the two a program that only
   prints and computes reaches. `GetSystemTimePreciseAsFileTime` counts 100 ns
   ticks from 1601, so the Unix epoch is 11,644,473,600 seconds in, and
   `BCryptGenRandom` with the system-preferred RNG is the kernel's CSPRNG with
   no algorithm handle to open or leak. A file's modification time
   (`statMtimeSync`, S3) is defined in runtime-os.c's Windows block beside the
   other file calls. The rest of this file (a file's owner and mode, the
   effective user and the signal descriptor) is refused at compile time on this
   target (src/capabilities/capabilities.ts) and is not defined here. */
#include <windows.h>
#include <bcrypt.h>
#include <errno.h>
#include <stdint.h>

#include "nish.h"

/* 100 ns ticks between 1601-01-01 and 1970-01-01. */
#define NISH_FILETIME_UNIX 116444736000000000LL

/* `Date.now()`: whole milliseconds since the Unix epoch, floored as
   JavaScript floors them. */
double nish_date_now(void) {
  FILETIME ft;
  GetSystemTimePreciseAsFileTime(&ft);
  int64_t t = (int64_t)(((uint64_t)ft.dwHighDateTime << 32) | ft.dwLowDateTime) - NISH_FILETIME_UNIX;
  int64_t ms = t / 10000;
  if (t % 10000 < 0) ms -= 1;
  return (double)ms;
}

/* `crypto.getRandomValues(bytes)`: the contract runtime-host.c states for the
   POSIX branch below, with `EIO` when `BCryptGenRandom` fails, since it
   answers an NTSTATUS rather than an errno. One call fills the whole
   request: the 65,536-byte limit is far below the ULONG it takes. */
int32_t nish_random_fill(nish_array *bytes) {
  uint64_t n = bytes->len;
  if (n > 65536) return EINVAL;
  if (n == 0) return 0;
  NTSTATUS st = BCryptGenRandom(NULL, (PUCHAR)bytes->data, (ULONG)n, BCRYPT_USE_SYSTEM_PREFERRED_RNG);
  return st == 0 ? 0 : EIO;
}
#else
#if defined(__linux__)
/* glibc declares `clock_gettime`, `sigaction` and `pipe2` under `-std=c11`
   only with a feature macro, and `pipe2` only with this one. Darwin declares
   everything by default and hides `getentropy` and the `st_mtimespec`
   spelling behind a strict feature level, so it gets none. */
#define _GNU_SOURCE
#endif
#include <errno.h>
#include <signal.h>
#include <stdint.h>
#include <stdio.h>
#include <string.h>
#include <sys/stat.h>
#include <time.h>
#include <unistd.h>
#include <fcntl.h>
#include <sys/random.h>
#if defined(__linux__)
#include <sys/syscall.h>
#endif

#include "nish.h"

/* `Date.now()`: `CLOCK_REALTIME` in whole milliseconds since the epoch, as
   JavaScript answers it — the milliseconds are counted in integers and then
   converted, so the answer is exact until the year 287,396 and a negative
   time floors the way `Date.now` does rather than rounding towards zero. */
double nish_date_now(void) {
  struct timespec ts;
  clock_gettime(CLOCK_REALTIME, &ts);
  return (double)((int64_t)ts.tv_sec * 1000 + ts.tv_nsec / 1000000);
}

/* `crypto.getRandomValues(bytes)`: every byte of `bytes` from the kernel's
   CSPRNG, answering 0, or a positive errno when it could not: 22 (`EINVAL`)
   for more than 65,536 bytes, before any byte is written, and the source's own
   `errno` when it fails, which may leave a prefix written. The builtin makes
   that the `Err` of its `Result<u8[], i32>`. There is no fallback to a weaker
   source, because a program handed predictable bytes for a key or a nonce
   cannot tell: on an error the bytes are not a key and the caller is told so.
   The Web API's limit of 65,536 bytes a call is kept, so a program behaves
   the same under Node. `getrandom` without flags blocks only until the pool is
   first initialised at boot and can return short or be interrupted, so it
   loops; `getentropy` fills at most 256 bytes a call and retries nothing
   itself. Nothing here exits. */
int32_t nish_random_fill(nish_array *bytes) {
  uint64_t n = bytes->len;
  char *p = bytes->data;
  if (n > 65536) return EINVAL;
  while (n > 0) {
#if defined(__linux__)
    ssize_t got = getrandom(p, n, 0);
    if (got < 0) {
      if (errno == EINTR) continue;
      return errno > 0 ? errno : EIO;
    }
#else
    size_t got = n < 256 ? n : 256;
    if (getentropy(p, got) != 0) return errno > 0 ? errno : EIO;
#endif
    p += got;
    n -= (uint64_t)got;
  }
  return 0;
}

static double nish_mtime_ms(const struct stat *st) {
#if defined(__APPLE__)
  struct timespec t = st->st_mtimespec;
#else
  struct timespec t = st->st_mtim;
#endif
  return (double)t.tv_sec * 1e3 + (double)t.tv_nsec / 1e6;
}

/* `statMtimeSync(path)`: the modification time in milliseconds, with the
   sub-millisecond part the file system keeps, or NaN when `stat` fails. The
   arithmetic is Node's `mtimeMs` operation for operation — seconds times 1e3
   plus nanoseconds over 1e6, in doubles — so the two readings print the same
   digits. `stat` follows a symbolic link, as `fs.statSync` does. */
double nish_stat_mtime(const nish_str *path) {
  double ms;
  return nish_stat_mtime_into(path, &ms) == 0 ? ms : __builtin_nan("");
}

/* `statMtimeSync(path)` (#2889): the same reading into `*out`,
   answering 0, or the positive errno `stat` set (5, `EIO`, should it set
   none), leaving `*out` unwritten. */
int32_t nish_stat_mtime_into(const nish_str *path, double *out) {
  struct stat st;
  if (stat(nish_cpath(path), &st) != 0) return errno > 0 ? errno : EIO;
  *out = nish_mtime_ms(&st);
  return 0;
}

/* `fileOpenNoLinks(path)`: `nish_file_open` for a path the caller believes
   names a file directly. `openat2` (Linux 5.6) resolves the whole path and
   fails with `ELOOP` at the first symbolic link in any component, in one
   lookup, so the file it opens is at exactly the path it was given. Nothing
   else is decided here: a kernel without the call, and every host that is not
   Linux, answers -38 (`ENOSYS`), a seccomp filter may answer -1 (`EPERM`),
   and the caller takes its other way. Android never makes the call: an app's
   filter may kill the process for one it does not list. The three constants
   are the kernel's interface and are spelled here because a libc's headers may
   predate them. */
int32_t nish_file_open_no_links(const nish_str *path) {
#if defined(__linux__) && !defined(__ANDROID__)
  const char *p = nish_cpath(path);
  if (p != path->data || path->len == 0) return -ENOENT;
  /* struct open_how: flags, mode, and resolve, which is
     RESOLVE_NO_SYMLINKS (4) | RESOLVE_NO_MAGICLINKS (2). */
  uint64_t how[3] = { O_RDONLY | O_CLOEXEC | O_NONBLOCK, 0, 6 };
  int fd = (int)syscall(437 /* SYS_openat2 */, AT_FDCWD, p, how, sizeof how);
  if (fd < 0) return errno > 0 ? -errno : -EIO;
  struct stat st;
  int32_t r = fstat(fd, &st) != 0 ? -EIO : S_ISREG(st.st_mode) ? 0 : S_ISDIR(st.st_mode) ? -EISDIR : -EINVAL;
  if (r == 0) return fd;
  close(fd);
  return r;
#else
  (void)path;
  return -38;
#endif
}

/* `fileMtime(fd)`: `nish_stat_mtime_into`'s reading of the open file, so it
   is the time of the file the bytes come from whatever its name leads to now.
   0, or the positive errno, leaving `*out` unwritten. */
int32_t nish_file_mtime(int32_t fd, double *out) {
  struct stat st;
  if (fstat(fd, &st) != 0) return errno > 0 ? errno : EIO;
  *out = nish_mtime_ms(&st);
  return 0;
}

/* ---- Who owns a path, and whether it runs (docs/security/runtime.md, RT-9)
 *
 * The primitives a driver needs before it trusts a directory or a program it
 * found on its own. `nish_lstat_owner_mode` answers for the path itself, a
 * symbolic link included, rather than for what it names: the owner's uid in
 * the high 32 bits and `st_mode` in the low 32, or exactly -1 when the path
 * does not resolve or holds a NUL. `nish_euid` is the user to compare the
 * owner with, and `nish_is_executable` is `access(X_OK)`: whether the real
 * user may run the file, which is what tells an executable `PATH` entry from
 * one that is only readable. Nothing in the language reaches them yet: `src/` may call
 * a runtime function only once the last release declares it, so they are here
 * for the change after the next release (docs/security/cli.md, CLI-7 and
 * CLI-9). */
int64_t nish_lstat_owner_mode(const nish_str *path) {
  int64_t v;
  return nish_lstat_owner_mode_into(path, &v) == 0 ? v : -1;
}

/* `lstatOwnerModeSync(path)` (#2889): the same word into `*out`,
   answering 0, or the positive errno `lstat` set (5, `EIO`, should it set
   none), leaving `*out` unwritten. */
int32_t nish_lstat_owner_mode_into(const nish_str *path, int64_t *out) {
  struct stat st;
  if (lstat(nish_cpath(path), &st) != 0) return errno > 0 ? errno : EIO;
  *out = (int64_t)((uint64_t)(uint32_t)st.st_uid << 32 | (uint32_t)st.st_mode);
  return 0;
}

int64_t nish_euid(void) { return (int64_t)geteuid(); }

_Bool nish_is_executable(const nish_str *path) {
  return access(nish_cpath(path), X_OK) == 0;
}

/* ---- Signals: `signalFd()` and `readSignal(fd)`
 *
 * A descriptor rather than a handler in the language, because a handler would
 * be a function value the language does not have, and because a descriptor is
 * what a loop waiting in `epoll` or `poll` can wait on beside its sockets.
 *
 * Underneath it is a C handler writing each signal's number, one byte, to a
 * pipe. It is not a `signalfd` on Linux, deliberately: a `signalfd` only
 * hears a signal that is blocked in **every** thread, and a mask reaches only
 * the calling thread, so a `scope()` task or a parallel worker already
 * running when `signalFd()` was called would take the signal at its default
 * action and end the process. A handler runs in whichever thread the kernel
 * picks, so no thread's mask matters, and nothing is blocked for a child
 * `spawnSync` starts to inherit: `exec` resets a caught signal to its
 * default. Installing the handler also overrides a disposition the process
 * was started with, so a signal its parent ignored is heard, as
 * `process.on('SIGTERM')` hears it under Node.
 *
 * The handler is the whole of what runs in signal context, and `write` is
 * async-signal-safe. The write end is non-blocking, so a thousand unread
 * signals lose the newest rather than wedge the handler, and `errno` is put
 * back for the code the signal interrupted. The descriptor is made once and
 * every later `signalFd()` answers the same one.
 *
 * Both ends live in one word, the read end in the high half and the write end
 * in the low, -1 until the pipe exists, so that publishing them is a single
 * compare-and-swap (docs/security/runtime.md, RT-10). Two threads whose first
 * calls overlap can each make a pipe; one swap wins, the other caller closes
 * its own pipe and answers the winner's read end. With two separate words the
 * call that finished last answered its own pipe while the handler wrote to
 * the other, so one caller never heard a signal and a pipe leaked. Each first
 * caller installs the handler itself before it returns, so neither can hand
 * back a descriptor before a signal reaches it. */
static int64_t nish_signal_pipe = -1;

static void nish_on_signal(int sig) {
  int saved = errno;
  unsigned char b = (unsigned char)sig;
  /* The low half: the write end. */
  (void)!write((int)__atomic_load_n(&nish_signal_pipe, __ATOMIC_RELAXED), &b, 1);
  errno = saved;
}

int32_t nish_signal_fd(void) {
  int64_t cur = __atomic_load_n(&nish_signal_pipe, __ATOMIC_ACQUIRE);
  if (cur < 0) {
    int p[2];
#if defined(__linux__)
    /* Both ends close-on-exec from the moment they exist, so a child a sibling
       thread spawns meanwhile cannot inherit either. */
    if (pipe2(p, O_CLOEXEC) != 0) return -1;
#else
    /* Darwin has no `pipe2`, so there is a window between `pipe` and the two
       `fcntl`s in which a child spawned by another thread inherits the ends. */
    if (pipe(p) != 0) return -1;
    fcntl(p[0], F_SETFD, FD_CLOEXEC);
    fcntl(p[1], F_SETFD, FD_CLOEXEC);
#endif
    fcntl(p[1], F_SETFL, O_NONBLOCK);
    int64_t mine = (int64_t)p[0] << 32 | (uint32_t)p[1];
    /* A failed swap leaves the winner's pair in `cur`. */
    if (__atomic_compare_exchange_n(&nish_signal_pipe, &cur, mine, 0, __ATOMIC_ACQ_REL, __ATOMIC_ACQUIRE)) {
      cur = mine;
    } else {
      close(p[0]);
      close(p[1]);
    }
    struct sigaction sa;
    sa.sa_handler = nish_on_signal;
    sa.sa_flags = SA_RESTART;
    sigemptyset(&sa.sa_mask);
    sigaction(SIGINT, &sa, 0);
    sigaction(SIGTERM, &sa, 0);
  }
  return (int32_t)(cur >> 32);
}

/* Set once a closer (`netClose`, `fileClose`) is handed the read end: from
   then on its number may name any descriptor opened since, so
   `nish_signal_fd_made` answers -1 rather than a number that is no longer the
   signal pipe (docs/security/net-uring.md, NURING-48 and NURING-49). */
static int32_t nish_signal_closed;

int32_t nish_signal_fd_made(void) {
  int64_t cur = __atomic_load_n(&nish_signal_pipe, __ATOMIC_ACQUIRE);
  return cur < 0 || __atomic_load_n(&nish_signal_closed, __ATOMIC_ACQUIRE) ? -1 : (int32_t)(cur >> 32);
}

void nish_signal_fd_closing(int32_t fd) {
  if (fd >= 0 && fd == nish_signal_fd_made()) __atomic_store_n(&nish_signal_closed, 1, __ATOMIC_RELEASE);
}

/* Block until a signal's byte arrives and answer it: 15 or 2, or -1 for any
   `fd` that is not the signal descriptor and for a read that fails. */
int32_t nish_read_signal(int32_t fd) {
  if (fd != (int32_t)(__atomic_load_n(&nish_signal_pipe, __ATOMIC_ACQUIRE) >> 32)) return -1;
  unsigned char b;
  ssize_t n;
  do n = read(fd, &b, 1);
  while (n < 0 && errno == EINTR);
  return n == 1 ? (int32_t)b : -1;
}
#endif
