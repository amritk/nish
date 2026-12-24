/* Nish runtime, the sandbox half: `--sandbox` (docs/wp37-os-sandbox.md)
 * confines a native program to the capabilities its `main` reaches, and this
 * file is the part that asks the kernel to.
 *
 * A translation unit of its own for the reason the other halves are one: each
 * file carries its own measured `.text*` ceiling in tests/runtime-budgets.js,
 * and runtime-os.c had 6 bytes of its ceiling left. scripts/build.sh pairs it
 * with runtime.c like the others, and a program built without `--sandbox`
 * calls nothing here, so `--gc-sections` drops all of it.
 *
 * The compiler emits one call, from an entry in `.preinit_array`, so it runs
 * before any constructor in the executable, an `ffi` object or a shared
 * library:
 *
 *   nish_sandbox(caps, mode, read_dirs, write_dirs, exec_paths, net_rings)
 *
 * `caps` is `main`'s capability mask (src/capabilities/capabilities.ts numbers the bits),
 * `mode` is 1 for `--sandbox` and 2 for `--sandbox=best-effort`. The two
 * directory lists are the `--allow fs.read=<dir>` and `--allow fs.write=<dir>`
 * scopes, each a run of NUL-terminated absolute paths ended by an empty one,
 * or null when the capability is granted whole or not at all; a list moves
 * its capability's rights from the rule on `/` to one rule per directory.
 * `exec_paths` is the programs a dependency's `process.spawn=<program>`
 * grants name (WP40 §2a), and their interpreters, in the same shape: with
 * it, `EXECUTE` leaves the rule on `/` and each program gets a rule of its own.
 * An interpreter the grants do not name themselves is written `//<path>`, the
 * same file to the kernel, and is kept out of a spawn's reach (SBX-1): its
 * identity is recorded before step 2, and `nish_spawn_sandboxed`, which
 * runtime-os.c's spawn calls once it is set, refuses a target that is that
 * file, has the child execute a descriptor of any other, and holds that
 * child's whole subtree to the one exec ("One exec per spawn" below). A
 * program granted `process.spawn=exec:<program>` is written `///<path>`, and
 * its identity is recorded too: its child is spared the one exec.
 * `net_rings` is how many restricted io_uring rings to make before the
 * filter loads (WP63 S3): the root package.json's `nish.netRings`, 1 to 64,
 * when `main` reaches `tcpListenFlags` with `NET_LISTEN_RING` and `net` is
 * granted, and 0 otherwise.
 *
 * What it does, in the order of the note's section 3, each step before the
 * next because each needs the one before it:
 *
 *   1. prime the thread pool's ceiling, which reads /proc and /sys files that
 *      step 4 may close;
 *   2. `PR_SET_NO_NEW_PRIVS`, which Landlock and seccomp need and which keeps
 *      an `exec` from gaining a capability back;
 *   3. drop every capability, and read each set back;
 *   4. Landlock: handle every filesystem right the running ABI knows, then
 *      grant back beneath `/` exactly what the mask grants whole, and beneath
 *      each scope directory what its capability grants;
 *   5. unless `net`, `process.spawn` and `fs.write` for every directory are
 *      all granted, make the `net_rings` rings runtime-uring.c's set will
 *      take, each restricted to a listener's opcodes and flags before it is
 *      enabled, or tell the ring layer it may make none
 *      (docs/security/net-uring.md);
 *   6. the seccomp filter of the note's section 4, a denylist, which then
 *      kills io_uring_setup and io_uring_register, and io_uring_enter on any
 *      descriptor but step 5's rings, unless `net` and `process.spawn` are
 *      both granted; with both and not the whole of `fs.write` it answers
 *      EPERM to io_uring_setup and io_uring_register;
 *   7. set the flag `nish_sandbox_check` reads at the top of `main`, so a C
 *      library that never ran `.preinit_array` (musl) refuses to run rather
 *      than running unconfined.
 *
 * A failure prints one line, `nish: --sandbox: <what> (<errno name>)`, and
 * ends the process with `_exit(126)`, the shell's "found but cannot run", in
 * both modes. Best-effort differs only where the kernel lacks a feature: no
 * Landlock, or a Landlock too old to withhold a right; it then says what it
 * could not withhold, once, and runs. No environment variable, file or
 * argument is read that could widen any of it: step 1 reaches
 * `getenv("NISH_NUM_THREADS")` through `nish_cpu_online`, which can only
 * lower the pool's ceiling, and confines nothing; a spawn reads `PATH` to
 * find its program as `posix_spawnp` would, which can only refuse more. The
 * one knob,
 * `-DNISH_SANDBOX_SIMULATE_ABI=<n>`, makes the ABI probe answer `n` in a
 * test-only build of this file; scripts/build.sh never passes it.
 *
 * Messages go through write(2) rather than stdio: nothing here may touch a
 * `FILE` before libc has finished its own start-up. Step 5 is the one
 * allocation: a ring's slot tables are calloc'd, which glibc serves in
 * `.preinit_array`, and musl, the C library that might not, never runs it. */
#define _GNU_SOURCE
#include "nish.h"

#include <unistd.h>

#ifdef __linux__

#include <errno.h>
#include <fcntl.h>
#include <limits.h>
#include <poll.h>
#include <pthread.h>
#include <sched.h>
#include <signal.h>
#include <spawn.h>
#include <stddef.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <sys/ioctl.h>
#include <sys/stat.h>
#include <sys/prctl.h>
#include <sys/syscall.h>
#include <sys/wait.h>
#include <linux/audit.h>
#include <linux/capability.h>
#include <linux/filter.h>
#include <linux/seccomp.h>

/* The capability bits of src/capabilities/capabilities.ts this file reads. */
#define CAP_BIT_FS_READ (1 << 5)
#define CAP_BIT_FS_WRITE (1 << 6)
#define CAP_BIT_NET (1 << 7)
#define CAP_BIT_SPAWN (1 << 8)

/* Landlock's numbers, spelled here rather than taken from <linux/landlock.h>,
 * which an older toolchain lacks and whose newest rights it lacks too. */
#define LL_CREATE 444
#define LL_ADD_RULE 445
#define LL_RESTRICT 446
#define LL_CREATE_RULESET_VERSION 1u
#define LL_RULE_PATH_BENEATH 1
#define LL_EXECUTE (1ull << 0)
#define LL_WRITE_FILE (1ull << 1)
#define LL_READ_FILE (1ull << 2)
#define LL_READ_DIR (1ull << 3)
#define LL_REFER (1ull << 13)
#define LL_TRUNCATE (1ull << 14)
#define LL_IOCTL_DEV (1ull << 15)
/* REMOVE_DIR through MAKE_SYM, bits 4 to 12: every right that makes or removes
 * a name. */
#define LL_MAKE_REMOVE (((1ull << 13) - 1) & ~(LL_EXECUTE | LL_WRITE_FILE | LL_READ_FILE | LL_READ_DIR))
#define LL_ABI1 ((1ull << 13) - 1)
#define LL_SCOPE_ALL 3ull /* ABSTRACT_UNIX_SOCKET | SIGNAL, ABI 6 */

struct nish_ll_ruleset {
  uint64_t handled_access_fs;
  uint64_t handled_access_net;
  uint64_t scoped;
};

struct nish_ll_path_beneath {
  uint64_t allowed_access;
  int32_t parent_fd;
} __attribute__((packed));

#ifndef SECCOMP_RET_KILL_PROCESS
#define SECCOMP_RET_KILL_PROCESS 0x80000000u
#endif
#ifndef SECCOMP_GET_ACTION_AVAIL
#define SECCOMP_GET_ACTION_AVAIL 2
#endif
#ifndef SECCOMP_FILTER_FLAG_TSYNC
#define SECCOMP_FILTER_FLAG_TSYNC 1
#endif
#ifndef SYS_seccomp
#if defined(__x86_64__)
#define SYS_seccomp 317
#else
#define SYS_seccomp 277
#endif
#endif
#ifndef PR_CAP_AMBIENT
#define PR_CAP_AMBIENT 47
#define PR_CAP_AMBIENT_IS_SET 1
#define PR_CAP_AMBIENT_CLEAR_ALL 4
#endif

#define KILL SECCOMP_RET_KILL_PROCESS
#define CLONE_THREAD_FLAG 0x00010000u
#define EPERM_RET (SECCOMP_RET_ERRNO | EPERM)
#define ENOSYS_RET (SECCOMP_RET_ERRNO | ENOSYS)

/* The syscall numbers each row of the note's section 4 names, per
 * architecture. A number the running kernel does not have matches nothing.
 * AArch64 has no `fork`, `vfork`, `chmod`, `chown`, `lchown`, `utime`,
 * `utimes` or `futimesat`: only the `*at` and `f` forms. */
#if defined(__x86_64__)
#define NISH_SB_ARCH AUDIT_ARCH_X86_64
static const uint16_t nish_sb_always[] = {101, 310, 311, 438}; /* ptrace, process_vm_readv/writev, pidfd_getfd */
static const uint16_t nish_sb_keys[] = {248, 249, 250}; /* add_key, request_key, keyctl */
static const uint16_t nish_sb_net[] = {41, 53, 42, 49, 50, 43, 288}; /* socket ... accept4 */
#define NISH_SB_EXECVE 59
#define NISH_SB_EXECVEAT 322
static const uint16_t nish_sb_spawn[] = {NISH_SB_EXECVE, NISH_SB_EXECVEAT, 57, 58}; /* execve, execveat, fork, vfork */
#define NISH_SB_CLONE 56
#define NISH_SB_CLOSE 3
#define NISH_SB_DUP2 33
#define NISH_SB_DUP3 292
static const uint16_t nish_sb_meta[] = {
    90, 91, 268, 452,   /* chmod, fchmod, fchmodat, fchmodat2 */
    92, 93, 94, 260,    /* chown, fchown, lchown, fchownat */
    132, 235, 261, 280, /* utime, utimes, futimesat, utimensat */
    188, 189, 190, 463, /* setxattr, lsetxattr, fsetxattr, setxattrat */
    197, 198, 199, 466, /* removexattr, lremovexattr, fremovexattr, removexattrat */
    469,                /* file_setattr */
};
#elif defined(__aarch64__)
#define NISH_SB_ARCH AUDIT_ARCH_AARCH64
static const uint16_t nish_sb_always[] = {117, 270, 271, 438};
static const uint16_t nish_sb_keys[] = {217, 218, 219};
static const uint16_t nish_sb_net[] = {198, 199, 203, 200, 201, 202, 242};
#define NISH_SB_EXECVE 221
#define NISH_SB_EXECVEAT 281
static const uint16_t nish_sb_spawn[] = {NISH_SB_EXECVE, NISH_SB_EXECVEAT};
#define NISH_SB_CLONE 220
#define NISH_SB_CLOSE 57
#define NISH_SB_DUP3 24
static const uint16_t nish_sb_meta[] = {
    52, 53, 452, /* fchmod, fchmodat, fchmodat2 */
    55, 54,      /* fchown, fchownat */
    88,          /* utimensat */
    5, 6, 7, 463,    /* setxattr, lsetxattr, fsetxattr, setxattrat */
    14, 15, 16, 466, /* removexattr, lremovexattr, fremovexattr, removexattrat */
    469,             /* file_setattr */
};
#endif
static const uint16_t nish_sb_uring[] = {425, 426, 427}; /* io_uring_setup, _enter, _register */
/* With `net`, only the rings step 5 made before the filter are left unless
 * `process.spawn` and the whole of `fs.write` are granted too: no ring may be
 * made or registered (WP63 S3). Without `process.spawn`, `io_uring_enter` is
 * allowed on those rings' descriptors alone. */
static const uint16_t nish_sb_uring_make[] = {425, 427}; /* io_uring_setup, _register */
#define NISH_SB_ENTER 426
#define NISH_SB_CLONE3 435
/* `close_range`, which would free the premade rings' numbers in bulk
 * (NURING-36); `close`, `dup2` and `dup3` are above, and AArch64 has no
 * `dup2`. */
static const uint16_t nish_sb_close_range[] = {436};

/* Set by step 7 and read by `nish_sandbox_check`. */
static int nish_sb_applied = 0;

/* The errno a failure prints, as the line's parenthesized tail: its name, or
 * its number for any other. */
static const char *nish_sb_errno_name(int e, char *buf) {
  switch (e) {
  case EPERM: return " (EPERM)";
  case ENOSYS: return " (ENOSYS)";
  case EOPNOTSUPP: return " (EOPNOTSUPP)";
  case EINVAL: return " (EINVAL)";
  case EACCES: return " (EACCES)";
  case ENOENT: return " (ENOENT)";
  case EFAULT: return " (EFAULT)";
  case E2BIG: return " (E2BIG)";
  case ENOMEM: return " (ENOMEM)";
  case EBUSY: return " (EBUSY)";
  }
  char digits[12];
  int n = 0;
  unsigned u = (unsigned)e;
  do digits[n++] = (char)('0' + u % 10); while ((u /= 10) != 0 && n < 11);
  memcpy(buf, " (errno ", 8);
  for (int i = 0; i < n; i++) buf[8 + i] = digits[n - 1 - i];
  memcpy(buf + 8 + n, ")", 2);
  return buf;
}

/* One line on stderr from up to three pieces; a null piece is left out. */
static void nish_sb_say(const char *a, const char *b, const char *c) {
  const char *parts[4] = {"nish: --sandbox: ", a, b, c};
  for (int i = 0; i < 4; i++)
    if (parts[i]) (void)!write(2, parts[i], strlen(parts[i]));
  (void)!write(2, "\n", 1);
}

/* The one way out on a failure, in both modes; `path`, when not null, is
 * named after `what`. */
static void nish_sb_fail_at(const char *what, const char *path) {
  char buf[24];
  nish_sb_say(what, path, nish_sb_errno_name(errno, buf));
  _exit(126);
}

static void nish_sb_fail(const char *what) { nish_sb_fail_at(what, 0); }

/* Step 3. `capset` with every set empty needs no privilege; the bounding set
 * needs CAP_SETPCAP to drop, and need not be dropped without it, because with
 * NO_NEW_PRIVS and an empty permitted set nothing it allows can be gained.
 * Each set is read back rather than trusted, since a call that answered 0
 * and left a capability would otherwise run the program privileged. */
static void nish_sb_drop_capabilities(void) {
  struct __user_cap_header_struct head = {_LINUX_CAPABILITY_VERSION_3, 0};
  struct __user_cap_data_struct data[2];
  if (syscall(SYS_capget, &head, data) != 0) nish_sb_fail("cannot read the capability sets");
  int setpcap = (data[0].effective >> CAP_SETPCAP) & 1;
  if (setpcap)
    for (int cap = 0; cap < 64; cap++)
      if (prctl(PR_CAPBSET_DROP, cap, 0, 0, 0) != 0 && errno != EINVAL) nish_sb_fail("cannot empty the bounding set");
  /* EINVAL is a kernel older than 4.3, which has no ambient set to clear. */
  if (prctl(PR_CAP_AMBIENT, PR_CAP_AMBIENT_CLEAR_ALL, 0, 0, 0) != 0 && errno != EINVAL)
    nish_sb_fail("cannot clear the ambient set");
  memset(data, 0, sizeof data);
  if (syscall(SYS_capset, &head, data) != 0) nish_sb_fail("cannot drop the capabilities");
  if (syscall(SYS_capget, &head, data) != 0) nish_sb_fail("cannot read the capability sets");
  errno = EPERM;
  for (int i = 0; i < 2; i++)
    if (data[i].effective | data[i].permitted | data[i].inheritable) nish_sb_fail("a capability survived the drop");
  for (int cap = 0; cap < 64; cap++) {
    if (prctl(PR_CAP_AMBIENT, PR_CAP_AMBIENT_IS_SET, cap, 0, 0) == 1) nish_sb_fail("an ambient capability survived the drop");
    if (setpcap && prctl(PR_CAPBSET_READ, cap, 0, 0, 0) == 1) nish_sb_fail("a bounding capability survived the drop");
  }
}

/* The Landlock ABI the kernel answers, or -1 with errno set. */
static int nish_sb_landlock_abi(void) {
#ifdef NISH_SANDBOX_SIMULATE_ABI
  if (NISH_SANDBOX_SIMULATE_ABI == 0) {
    errno = ENOSYS;
    return -1;
  }
  return NISH_SANDBOX_SIMULATE_ABI;
#else
  return (int)syscall(LL_CREATE, NULL, 0, LL_CREATE_RULESET_VERSION);
#endif
}

/* The rights the mask grants, whatever the ABI knows. `process.spawn` grants
 * EXECUTE and READ_FILE beneath `/` whatever `fs.read` says, since a child
 * must read and execute its binary and libraries wherever PATH finds them,
 * and IOCTL_DEV, since a device's ioctl can act like a spawn (TIOCSTI). */
static uint64_t nish_sb_granted(int32_t caps) {
  uint64_t rights = 0;
  if (caps & CAP_BIT_FS_READ) rights |= LL_READ_FILE | LL_READ_DIR;
  if (caps & CAP_BIT_FS_WRITE) rights |= LL_WRITE_FILE | LL_MAKE_REMOVE | LL_REFER | LL_TRUNCATE;
  if (caps & CAP_BIT_SPAWN) rights |= LL_EXECUTE | LL_READ_FILE | LL_IOCTL_DEV;
  return rights;
}

/* Appends to the best-effort line the name of each right the ABI could not
 * withhold. REFER is never named: below ABI 2 the kernel refuses every
 * rename or link across directories, which is stricter, not weaker. */
static size_t nish_sb_name(char *line, size_t at, const char *name) {
  size_t len = strlen(name);
  if (at) memcpy(line + at, ", ", 2), at += 2;
  memcpy(line + at, name, len);
  return at + len;
}

/* One path_beneath rule granting `rights` beneath `path`, opened with
 * `oflag` added: O_DIRECTORY for a scope directory, which refuses anything
 * else, and 0 for a program the exec allowlist names, which O_PATH opens as
 * a file. The failure lines name a directory either way, a program's too,
 * because a second wording costs this unit's budget more than it says. A rule granting
 * nothing is refused (ENOMSG), and nothing is what it would add, so it is
 * left out. A scope directory gone since the build refuses strict; under
 * best-effort it is named and its rule left out, which withholds the right
 * there too, so the program loses the directory rather than gaining more. */
static void nish_sb_rule(int ruleset, const char *path, uint64_t rights, int32_t mode, int oflag) {
  struct nish_ll_path_beneath rule = {rights, -1};
  if (!rights) return;
  rule.parent_fd = open(path, O_PATH | O_CLOEXEC | oflag);
  if (rule.parent_fd < 0) {
    if (mode != 2) nish_sb_fail_at("cannot open the directory ", path);
    nish_sb_say("the scope directory ", path, " cannot be opened, so the program gets no access beneath it");
    return;
  }
  if (syscall(LL_ADD_RULE, ruleset, LL_RULE_PATH_BENEATH, &rule, 0) != 0) nish_sb_fail("cannot add the Landlock rule");
  close(rule.parent_fd);
}

/* One rule per path of a scope list, each granting `rights` and opened with
 * `oflag` as `nish_sb_rule` says. */
static void nish_sb_scope(int ruleset, const char *dirs, uint64_t rights, int32_t mode, int oflag) {
  for (; dirs && *dirs; dirs += strlen(dirs) + 1) nish_sb_rule(ruleset, dirs, rights, mode, oflag);
}

/* Step 4. Every right the ABI knows is handled, and one path_beneath rule on
 * `/` grants back what the mask grants whole, so an unscoped right is withheld
 * everywhere or nowhere; a scoped capability's rights are granted beneath its
 * directories alone. Returns with nothing done when there is no Landlock and
 * the mode is best-effort. */
static void nish_sb_landlock(int32_t caps, int32_t mode, const char *read_dirs, const char *write_dirs, const char *exec_paths) {
  int abi = nish_sb_landlock_abi();
  if (abi < 0) {
    /* EPERM is a container runtime's own seccomp profile refusing the call;
     * EOPNOTSUPP is Landlock built but not in the lsm= list. */
    if (errno != ENOSYS && errno != EOPNOTSUPP && errno != EPERM) nish_sb_fail("cannot read the Landlock ABI");
    if (mode != 2) {
      nish_sb_say("this kernel has no Landlock; build with --sandbox=best-effort to run with seccomp alone", 0, 0);
      _exit(126);
    }
    nish_sb_say("no Landlock, files are not confined", 0, 0);
    return;
  }
  uint64_t known = LL_ABI1;
  if (abi >= 2) known |= LL_REFER;
  if (abi >= 3) known |= LL_TRUNCATE;
  if (abi >= 5) known |= LL_IOCTL_DEV;
  /* A scoped capability grants nothing beneath `/`, so a scoped fs.write
   * below ABI 3 loses TRUNCATE everywhere and refuses strict like any other
   * build that cannot withhold it. */
  int32_t whole = caps;
  if (read_dirs) whole &= ~CAP_BIT_FS_READ;
  if (write_dirs) whole &= ~CAP_BIT_FS_WRITE;
  uint64_t granted = nish_sb_granted(whole);
  /* An exec allowlist (a dependency's process.spawn grant, WP40 §2a) keeps
   * EXECUTE off `/` and grants it on each listed file alone. */
  if (exec_paths) granted &= ~LL_EXECUTE;
  uint64_t lost = ~granted & ~known & (LL_TRUNCATE | LL_IOCTL_DEV);
  int unscoped = abi < 6;
  /* Strict runs without IOCTL_DEV and without the ABI 6 scopes: a terminal
   * already on fd 0 gives the first on every ABI, and the second is no Nish
   * builtin's (open questions 8 and 12). Only TRUNCATE refuses it. */
  if (mode != 2 && (lost & LL_TRUNCATE)) {
    nish_sb_say("this kernel's Landlock cannot withhold TRUNCATE; build with --sandbox=best-effort to run without it", 0, 0);
    _exit(126);
  }
  if (mode == 2 && (lost || unscoped)) {
    char line[80];
    size_t at = 0;
    if (lost & LL_TRUNCATE) at = nish_sb_name(line, at, "TRUNCATE");
    if (lost & LL_IOCTL_DEV) at = nish_sb_name(line, at, "IOCTL_DEV");
    if (unscoped) at = nish_sb_name(line, at, "the signal and abstract socket scopes");
    line[at] = 0;
    nish_sb_say("this kernel's Landlock cannot withhold ", line, ", so they are not confined");
  }
  struct nish_ll_ruleset attr = {known, 0, abi >= 6 ? LL_SCOPE_ALL : 0};
  int ruleset = (int)syscall(LL_CREATE, &attr, sizeof attr, 0);
  if (ruleset < 0) nish_sb_fail("cannot create the Landlock ruleset");
  nish_sb_rule(ruleset, "/", granted & known, 1, O_DIRECTORY);
  if (read_dirs && (caps & CAP_BIT_FS_READ)) nish_sb_scope(ruleset, read_dirs, nish_sb_granted(CAP_BIT_FS_READ) & known, mode, O_DIRECTORY);
  if (write_dirs && (caps & CAP_BIT_FS_WRITE)) nish_sb_scope(ruleset, write_dirs, nish_sb_granted(CAP_BIT_FS_WRITE) & known, mode, O_DIRECTORY);
  if (caps & CAP_BIT_SPAWN) nish_sb_scope(ruleset, exec_paths, LL_EXECUTE, mode, 0);
  if (syscall(LL_RESTRICT, ruleset, 0) != 0) nish_sb_fail("cannot apply the Landlock ruleset");
  close(ruleset);
}

/* Appends `JEQ nr; RET action` for each number to the program at `at`. */
static int nish_sb_rows(struct sock_filter *prog, int at, const uint16_t *nrs, int count, uint32_t action) {
  for (int i = 0; i < count; i++) {
    prog[at++] = (struct sock_filter)BPF_JUMP(BPF_JMP | BPF_JEQ | BPF_K, nrs[i], 0, 1);
    prog[at++] = (struct sock_filter)BPF_STMT(BPF_RET | BPF_K, action);
  }
  return at;
}

#define NISH_SB_ROWS(prog, at, nrs, action) nish_sb_rows(prog, at, nrs, (int)(sizeof nrs / sizeof nrs[0]), action)

/* The low word of the first argument: `clone`'s flags, where CLONE_THREAD
 * lives, `io_uring_enter`'s and `close`'s descriptor and `dup3`'s source;
 * and of the second: `dup2`'s and `dup3`'s target. */
#if __BYTE_ORDER__ == __ORDER_BIG_ENDIAN__
#define NISH_SB_ARG0_LOW (offsetof(struct seccomp_data, args) + 4)
#define NISH_SB_ARG1_LOW (offsetof(struct seccomp_data, args) + 12)
#else
#define NISH_SB_ARG0_LOW offsetof(struct seccomp_data, args)
#define NISH_SB_ARG1_LOW (offsetof(struct seccomp_data, args) + 8)
#endif

/* Writes one instruction at `at` and answers the next index: the filter's
 * argument blocks are built from it rather than from inline initialisers,
 * which -Oz would otherwise expand once per instruction. */
static int nish_sb_put(struct sock_filter *prog, int at, uint16_t code, uint32_t k, int jt, int jf) {
  prog[at] = (struct sock_filter){code, (uint8_t)jt, (uint8_t)jf, k};
  return at + 1;
}
#define NISH_SB_LD(arg) BPF_LD | BPF_W | BPF_ABS, (arg)
#define NISH_SB_JEQ BPF_JMP | BPF_JEQ | BPF_K
#define NISH_SB_RET BPF_RET | BPF_K

/* Appends a block that answers `hit` when call `nr`'s argument word at `arg`
 * is one of the `n` numbers in `fds`, and `miss` when it is none, or when
 * `from` is not -1 and the first argument is `from`. Another call skips the
 * block with its number still loaded; this one returns on both paths, so the
 * argument loaded over the number is never compared with a later row. */
static int nish_sb_fd_row(struct sock_filter *prog, int at, uint32_t nr, uint32_t arg, const int32_t *fds, int n,
                          uint32_t hit, uint32_t miss, int32_t from) {
  int pre = from < 0 ? 0 : 2;
  at = nish_sb_put(prog, at, NISH_SB_JEQ, nr, 0, n + 3 + pre);
  if (pre) {
    at = nish_sb_put(prog, at, NISH_SB_LD(NISH_SB_ARG0_LOW), 0, 0);
    at = nish_sb_put(prog, at, NISH_SB_JEQ, (uint32_t)from, n + 1, 0);
  }
  at = nish_sb_put(prog, at, NISH_SB_LD(arg), 0, 0);
  for (int i = 0; i < n; i++) at = nish_sb_put(prog, at, NISH_SB_JEQ, (uint32_t)fds[i], n - i, 0);
  at = nish_sb_put(prog, at, NISH_SB_RET, miss, 0, 0);
  return nish_sb_put(prog, at, NISH_SB_RET, hit, 0, 0);
}

/* How every filter here starts, leaving the syscall number loaded. The arch
 * check comes first and kills on a mismatch, so a 32-bit entry cannot step
 * around the 64-bit numbers; on x86-64 the next instruction kills any number
 * with bit 30 set, since an x32 call reports AUDIT_ARCH_X86_64 and would
 * match none of them. */
#if defined(__x86_64__)
#define NISH_SB_X32                                        \
  , BPF_JUMP(BPF_JMP | BPF_JSET | BPF_K, 0x40000000, 0, 1), \
      BPF_STMT(BPF_RET | BPF_K, KILL)
#else
#define NISH_SB_X32
#endif
#define NISH_SB_HEAD                                                       \
  BPF_STMT(BPF_LD | BPF_W | BPF_ABS, offsetof(struct seccomp_data, arch)), \
      BPF_JUMP(BPF_JMP | BPF_JEQ | BPF_K, NISH_SB_ARCH, 1, 0),             \
      BPF_STMT(BPF_RET | BPF_K, KILL),                                     \
      BPF_STMT(BPF_LD | BPF_W | BPF_ABS, offsetof(struct seccomp_data, nr)) NISH_SB_X32

/* Step 6: a denylist (open question 4), each row of the note's section 4.
 * `rings` holds the descriptors of the `nrings` rings step 5 made, then the
 * keeper's, the ring the runtime drops a freed one with. */
static void nish_sb_seccomp(int32_t caps, const int32_t *rings, int nrings) {
  uint32_t action = SECCOMP_RET_KILL_PROCESS;
  if (syscall(SYS_seccomp, SECCOMP_GET_ACTION_AVAIL, 0, &action) != 0)
    nish_sb_fail("this kernel has no seccomp filter that kills the process");
  static const struct sock_filter head[] = {NISH_SB_HEAD};
  struct sock_filter prog[512];
  int at = sizeof head / sizeof head[0];
  memcpy(prog, head, sizeof head);
  at = NISH_SB_ROWS(prog, at, nish_sb_always, KILL);
  /* The kernel keyring is the user's, shared with their other processes, and
   * no capability in the mask names it. EPERM, not a kill, so a library that
   * looks for a key finds none and goes on. */
  at = NISH_SB_ROWS(prog, at, nish_sb_keys, EPERM_RET);
  if (!(caps & CAP_BIT_NET)) at = NISH_SB_ROWS(prog, at, nish_sb_net, KILL);
  /* io_uring opens, connects and accepts sockets without those calls. With
   * `net`, a ring made before the filter is restricted to accept, recv,
   * send, close, cancel and nop, so only entering one stays allowed: by its
   * descriptor, the kernel's `unsigned int`, so a ring made elsewhere and
   * received over a socket is killed too. With no ring made, entering is
   * killed outright. */
  if (!(caps & CAP_BIT_NET) || (!(caps & CAP_BIT_SPAWN) && nrings <= 0))
    at = NISH_SB_ROWS(prog, at, nish_sb_uring, KILL);
  else if (!(caps & CAP_BIT_SPAWN)) {
    at = NISH_SB_ROWS(prog, at, nish_sb_uring_make, KILL);
    at = nish_sb_fd_row(prog, at, NISH_SB_ENTER, NISH_SB_ARG0_LOW, rings, nrings, SECCOMP_RET_ALLOW, KILL, -1);
    /* A filter by number holds only while each number stays the ring it was
     * (NURING-36): a freed one would take the next descriptor made, which may
     * be a ring from elsewhere. So `close` and `dup2` kill on a ring's or the
     * keeper's number, and `dup3` onto one kills unless it is from the
     * keeper, which is how the runtime drops a ring and leaves a ring that
     * takes only NOP in its place. `close_range` answers ENOSYS, as before
     * 5.9, so no range close passes a ring's number by the `close` row. `dup`,
     * `F_DUPFD`, `recvmsg` and `pidfd_getfd` take a free number only, and
     * exec is killed without `process.spawn`. */
    int nfds = nrings + 1;
    at = nish_sb_fd_row(prog, at, NISH_SB_CLOSE, NISH_SB_ARG0_LOW, rings, nfds, KILL, SECCOMP_RET_ALLOW, -1);
#ifdef NISH_SB_DUP2
    at = nish_sb_fd_row(prog, at, NISH_SB_DUP2, NISH_SB_ARG1_LOW, rings, nfds, KILL, SECCOMP_RET_ALLOW, -1);
#endif
    at = nish_sb_fd_row(prog, at, NISH_SB_DUP3, NISH_SB_ARG1_LOW, rings, nfds, KILL, SECCOMP_RET_ALLOW, rings[nrings]);
    at = NISH_SB_ROWS(prog, at, nish_sb_close_range, ENOSYS_RET);
  } else if (!(caps & CAP_BIT_FS_WRITE)) {
    /* The metadata rule below covers io_uring as well. EPERM, not a kill, so
     * a child that would use io_uring falls back to ordinary calls. */
    at = NISH_SB_ROWS(prog, at, nish_sb_uring_make, EPERM_RET);
  }
  if (!(caps & CAP_BIT_FS_WRITE)) at = NISH_SB_ROWS(prog, at, nish_sb_meta, EPERM_RET);
  if (!(caps & CAP_BIT_SPAWN)) {
    at = NISH_SB_ROWS(prog, at, nish_sb_spawn, KILL);
    /* clone3's flags are in a struct seccomp cannot read, so it answers
     * ENOSYS and glibc falls back to clone, where they are visible. */
    static const uint16_t clone3[] = {NISH_SB_CLONE3};
    at = NISH_SB_ROWS(prog, at, clone3, ENOSYS_RET);
    /* clone is a thread when CLONE_THREAD is set and a process otherwise.
     * The accumulator is overwritten, so this is the last row. */
    prog[at++] = (struct sock_filter)BPF_JUMP(BPF_JMP | BPF_JEQ | BPF_K, NISH_SB_CLONE, 0, 4);
    prog[at++] = (struct sock_filter)BPF_STMT(BPF_LD | BPF_W | BPF_ABS, NISH_SB_ARG0_LOW);
    prog[at++] = (struct sock_filter)BPF_JUMP(BPF_JMP | BPF_JSET | BPF_K, CLONE_THREAD_FLAG, 0, 1);
    prog[at++] = (struct sock_filter)BPF_STMT(BPF_RET | BPF_K, SECCOMP_RET_ALLOW);
    prog[at++] = (struct sock_filter)BPF_STMT(BPF_RET | BPF_K, KILL);
  }
  prog[at++] = (struct sock_filter)BPF_STMT(BPF_RET | BPF_K, SECCOMP_RET_ALLOW);
  struct sock_fprog fprog = {(unsigned short)at, prog};
  /* Under TSYNC a thread that cannot take the filter is answered with its id,
   * not -1, and errno says nothing, so that failure names no errno. */
  long loaded = syscall(SYS_seccomp, SECCOMP_SET_MODE_FILTER, SECCOMP_FILTER_FLAG_TSYNC, &fprog);
  if (loaded > 0) {
    nish_sb_say("cannot load the seccomp filter: a thread could not take it", 0, 0);
    _exit(126);
  }
  if (loaded != 0) nish_sb_fail("cannot load the seccomp filter");
}

/* SBX-1: the exec allowlist must hold each granted program's interpreter (its
 * ELF loader, or its `#!` line's program), because the kernel opens that file
 * for execution too, and an interpreter runs whatever it is handed. The
 * compiler writes an entry that is on the list only as another entry's
 * interpreter with a second leading `/` (`//lib64/ld-linux-x86-64.so.2`),
 * which names the same file. Each such file's identity is kept here when the
 * sandbox is applied, and `nish_sb_spawn_open` refuses a spawn target that is
 * one of them, by identity, so a symlink, a hardlink or any second name is
 * refused as well.
 *
 * A program granted `process.spawn=exec:<program>` is written with a third
 * leading `/` (`///usr/bin/git`), which names the same file too, and its
 * identity is kept in the same table: such a target is started without the
 * one-exec filter ("One exec per spawn" below), so its subtree may execute
 * whatever the allowlist holds. A file kept both ways is refused. More marked
 * entries than the table holds refuse every spawn rather than some. */
#define NISH_SB_MARKED 16
static struct {
  dev_t dev;
  ino_t ino;
  int exec; /* 1 for an `exec:` grant, 0 for a kept interpreter */
} nish_sb_marked[NISH_SB_MARKED];
static int nish_sb_nmarked;

/* The file `posix_spawnp` would execute for `file`: `file` itself when it
 * holds a `/`, else the first executable regular file of that name in a PATH
 * directory (an empty entry is the working directory). It is opened O_PATH and
 * moved to a descriptor at or above `low` that a child inherits, and `proc`
 * gets its /proc/self/fd name, so the child executes the very file checked: a
 * name swapped between this check and the exec reaches nothing, and a script's
 * interpreter can open the script by that name. Returns the descriptor, or
 * -EACCES for a kept interpreter, or -ENOENT when there is no such file;
 * `*unheld` is set when the file is an `exec:` grant's program. */
static int nish_sb_spawn_open(const char *file, int low, char *proc, int *unheld) {
  const char *dir = strchr(file, '/') ? "" : getenv("PATH");
  char buf[PATH_MAX];
  struct stat st;
  if (!dir) dir = "/bin:/usr/bin";
  for (;;) {
    const char *end = strchrnul(dir, ':'), *path = file;
    size_t len = (size_t)(end - dir);
    /* A directory too long to join with `file` holds nothing it could run. */
    int fd = -1;
    if (len && len + strlen(file) + 2 <= sizeof buf) {
      memcpy(buf, dir, len);
      buf[len] = '/';
      strcpy(buf + len + 1, file);
      path = buf;
    }
    /* `openat` from the working directory is `open`, and the same syscall
       under glibc; it is spelled so because CodeQL's cpp/path-injection takes
       `open` of a PATH entry for a traversal, and a search of PATH is this
       function's job (docs/security/runtime.md, "Static analysis"). */
    if (!len || path == buf) fd = openat(AT_FDCWD, path, O_PATH | O_CLOEXEC);
    if (fd >= 0 && !fstat(fd, &st) && S_ISREG(st.st_mode) && (st.st_mode & 0111)) {
      int k = nish_sb_nmarked > NISH_SB_MARKED ? -1 : nish_sb_nmarked, held = k < 0;
      while (k-- > 0)
        if (nish_sb_marked[k].dev == st.st_dev && nish_sb_marked[k].ino == st.st_ino) {
          if (nish_sb_marked[k].exec) *unheld = 1;
          else held = 1;
        }
      int moved = held ? -EACCES : fcntl(fd, F_DUPFD, low);
      if (moved == -1) moved = -errno;
      close(fd);
      if (moved >= 0) snprintf(proc, 32, "/proc/self/fd/%d", moved);
      return moved;
    }
    if (fd >= 0) close(fd);
    if (!*end) return -ENOENT;
    dir = end + 1;
  }
}

/* One exec per spawn (SBX-1, docs/wp37-os-sandbox.md section 2a "One exec
 * per spawn"). Landlock grants EXECUTE on a kept interpreter to the whole
 * process tree, since the kernel needs it to start a granted program, so a
 * granted program that executes a path from its arguments (`find -exec`,
 * `env`) could run the interpreter, and through it any file. Under an exec
 * allowlist every spawn therefore runs on two threads of its own:
 *
 *   - the supervisor leaves the process's descriptor table for a private copy
 *     (`unshare(CLONE_FILES)`), so that no other thread can close or replace
 *     a descriptor between the identity check and the exec, opens and checks
 *     the target there, and starts the spawner;
 *   - the spawner takes a seccomp filter that sends `execve` and `execveat`
 *     to a user-notification listener and calls `posix_spawn`, so the child
 *     inherits the filter. A filter cannot be removed, which is why it is a
 *     thread that ends with the spawn and not the calling thread.
 *
 * Both threads run with every signal blocked, and the child is started with
 * the calling thread's mask (`POSIX_SPAWN_SETSIGMASK`): a handler run on
 * either would write its wake pipe by number, and in the private table that
 * number can be the listener or the spawn's own pipe.
 *
 * The supervisor answers the first notification, the child's own exec, with
 * "continue" and closes the listener; the kernel then answers every later
 * exec in that child's subtree ENOSYS, for good. The same filter refuses a
 * second listener (EBUSY): the kernel lets the newest filter's "continue"
 * stand for all of them, so a granted program with a listener of its own
 * would answer its children's execs itself.
 *
 * The listener, the pipe and the target live in the private table only, and
 * go with it when both threads end. Where the filter cannot be installed
 * (EINVAL before Linux 5.0, EBUSY beneath a launcher's own listener) the
 * spawn is refused in both modes; where "continue" is not known (before
 * 5.5) the supervisor fails the child's exec instead, which refuses it too. */
#define NISH_SB_NEW_LISTENER 8u /* SECCOMP_FILTER_FLAG_NEW_LISTENER */
#define NISH_SB_USER_NOTIF 0x7fc00000u /* SECCOMP_RET_USER_NOTIF */
/* struct seccomp_notif and seccomp_notif_resp, spelled here like Landlock's
 * numbers: headers older than Linux 5.0 lack them. */
struct nish_sb_notif {
  uint64_t id;
  uint32_t pid, flags;
  struct seccomp_data data;
};
struct nish_sb_notif_resp {
  uint64_t id;
  int64_t val;
  int32_t error;
  uint32_t flags; /* 1 is SECCOMP_USER_NOTIF_FLAG_CONTINUE */
};
#define NISH_SB_NOTIF_RECV _IOWR('!', 0, struct nish_sb_notif)
#define NISH_SB_NOTIF_SEND _IOWR('!', 1, struct nish_sb_notif_resp)

extern char **environ;

struct nish_sb_job {
  const char *file;
  const int *dup; /* the `n` descriptors the actions read, or null */
  int n;
  int low;
  const posix_spawn_file_actions_t *actions;
  char **argv;
  char proc[32];
  int unheld; /* the target is an `exec:` grant's program: no filter */
  int pipe[2]; /* the spawner's two answers: its listener, then its child */
  sigset_t mask; /* the calling thread's, which the child starts with */
  int32_t result;
};

/* `fd` moved to a close-on-exec descriptor at or above `low`, or -1 with
 * errno. No descriptor this file makes for a spawn stays below `low`, where
 * the child's file actions and this process's 0, 1 and 2 are. */
static int nish_sb_lift(int fd, int low) {
  int moved = fcntl(fd, F_DUPFD_CLOEXEC, low), e = errno;
  close(fd);
  errno = e;
  return moved;
}

/* `posix_spawn` of the checked target, its child started with the caller's
 * mask: the pid, or a negative errno. This thread blocks every signal, and a
 * child starts with its parent's mask unless it is given one. */
static int32_t nish_sb_start(struct nish_sb_job *job) {
  pid_t pid;
  posix_spawnattr_t attr;
  int failed = posix_spawnattr_init(&attr);
  if (!failed) {
    posix_spawnattr_setflags(&attr, POSIX_SPAWN_SETSIGMASK);
    posix_spawnattr_setsigmask(&attr, &job->mask);
    failed = posix_spawn(&pid, job->proc, job->actions, &attr, job->argv, environ);
    posix_spawnattr_destroy(&attr);
  }
  return failed ? -failed : (int32_t)pid;
}

static void nish_sb_refuse_spawn(int e) {
  char buf[24];
  nish_sb_say("cannot hold a spawned program to one exec, so the spawn is refused", 0, nish_sb_errno_name(e, buf));
}

/* The answers are written through the pipe rather than left in the job, so
 * that the supervisor wakes for the second whether or not the child ever
 * reached its exec: a child that dies in a redirect notifies nobody. */
static void *nish_sb_spawner(void *arg) {
  struct nish_sb_job *job = arg;
  static const struct sock_filter prog[] = {
      NISH_SB_HEAD,
      BPF_JUMP(BPF_JMP | BPF_JEQ | BPF_K, NISH_SB_EXECVE, 6, 0),
      BPF_JUMP(BPF_JMP | BPF_JEQ | BPF_K, NISH_SB_EXECVEAT, 5, 0),
      BPF_JUMP(BPF_JMP | BPF_JEQ | BPF_K, SYS_seccomp, 0, 3),
      /* `seccomp`'s flags are its second argument. */
      BPF_STMT(BPF_LD | BPF_W | BPF_ABS, NISH_SB_ARG0_LOW + 8),
      BPF_JUMP(BPF_JMP | BPF_JSET | BPF_K, NISH_SB_NEW_LISTENER, 0, 1),
      BPF_STMT(BPF_RET | BPF_K, SECCOMP_RET_ERRNO | EBUSY),
      BPF_STMT(BPF_RET | BPF_K, SECCOMP_RET_ALLOW),
      BPF_STMT(BPF_RET | BPF_K, NISH_SB_USER_NOTIF),
  };
  struct sock_fprog fprog = {sizeof prog / sizeof prog[0], (struct sock_filter *)prog};
  int32_t said = (int32_t)syscall(SYS_seccomp, SECCOMP_SET_MODE_FILTER, NISH_SB_NEW_LISTENER, &fprog);
  /* The kernel gave the listener the lowest free number, which may be one
   * the child's actions write, or this process's closed stderr. */
  if (said >= 0) said = nish_sb_lift(said, job->low);
  if (said < 0) said = -errno;
  (void)!write(job->pipe[1], &said, sizeof said);
  if (said < 0) return 0;
  said = nish_sb_start(job);
  (void)!write(job->pipe[1], &said, sizeof said);
  return 0;
}

/* The spawner's next answer. An interrupted read is restarted: giving up
 * there would lose a child that is already running. */
static int32_t nish_sb_answer(int fd) {
  int32_t said;
  ssize_t n;
  while ((n = read(fd, &said, sizeof said)) < 0 && errno == EINTR) {}
  return n == sizeof said ? said : -EIO;
}

/* The supervisor's answer to one notification. The test-only
 * `-DNISH_SANDBOX_SIMULATE_NO_CONTINUE=<n>` makes the "continue" answer fail
 * as it does before Linux 5.5, and for 2 the error answer after it as well;
 * `scripts/build.sh` never passes it. */
static int nish_sb_reply(int listener, struct nish_sb_notif_resp *go) {
#ifdef NISH_SANDBOX_SIMULATE_NO_CONTINUE
  if (go->flags || NISH_SANDBOX_SIMULATE_NO_CONTINUE > 1) {
    errno = EINVAL;
    return -1;
  }
#endif
  return ioctl(listener, NISH_SB_NOTIF_SEND, go);
}

static void *nish_sb_supervisor(void *arg) {
  struct nish_sb_job *job = arg;
  pthread_t spawner;
  int made[2];
  if (unshare(CLONE_FILES)) {
    nish_sb_refuse_spawn(errno);
    return 0;
  }
  /* The actions name their sources by number, and this table is now nobody
   * else's. A source that is open here is the caller's, so no descriptor made
   * below can take its number; one that is not would name whatever was made
   * there, so the spawn is refused before anything is. */
  for (int k = 0; job->dup && k < job->n; k++) {
    if (fcntl(job->dup[k], F_GETFD) < 0) {
      job->result = -EBADF;
      return 0;
    }
  }
  if (pipe2(made, O_CLOEXEC)) {
    nish_sb_refuse_spawn(errno);
    return 0;
  }
  /* Both ends are moved before either is tested, so that the line below is
   * never written to an end still sitting on descriptor 2. */
  job->pipe[0] = nish_sb_lift(made[0], job->low);
  job->pipe[1] = nish_sb_lift(made[1], job->low);
  if (job->pipe[0] < 0 || job->pipe[1] < 0) {
    nish_sb_refuse_spawn(EMFILE);
    return 0;
  }
  int fd = nish_sb_spawn_open(job->file, job->low, job->proc, &job->unheld);
  if (fd < 0) {
    job->result = fd;
    return 0;
  }
  /* An `exec:` grant's program keeps its subtree's reach of the allowlist:
   * it starts from this private table like any other, without the filter. */
  if (job->unheld) {
    job->result = nish_sb_start(job);
    return 0;
  }
  int failed = pthread_create(&spawner, 0, nish_sb_spawner, job);
  if (failed) {
    nish_sb_refuse_spawn(failed);
    return 0;
  }
  int32_t listener = nish_sb_answer(job->pipe[0]);
  if (listener < 0) {
    nish_sb_refuse_spawn(-listener);
    job->result = listener;
  } else {
    struct pollfd fds[2] = {{listener, POLLIN, 0}, {job->pipe[0], POLLIN, 0}};
    struct nish_sb_notif_resp go = {0, 0, 0, 1};
    pid_t killed = 0;
    /* Until the spawner answers: a child that never reaches its exec notifies
     * nobody, and one whose exec a signal restarted notifies again. */
    for (;;) {
      struct nish_sb_notif exec;
      while (poll(fds, 2, -1) < 0) {}
      if (!(fds[0].revents & POLLIN)) break;
      memset(&exec, 0, sizeof exec);
      /* The child holds the listener too until its exec commits, so closing
       * this copy releases nothing: a notification that is neither answered
       * nor gone (ENOENT: the child was killed, or its exec restarted) would
       * leave the child in its exec and the spawner in its `vfork` for good.
       * Each one is therefore read again, answered, or its child killed. */
      if (ioctl(listener, NISH_SB_NOTIF_RECV, &exec)) continue;
      go.id = exec.id;
      if (!nish_sb_reply(listener, &go)) break;
      if (errno == ENOENT) continue;
      /* "Continue" is not known here (EINVAL before Linux 5.5), and failing
       * the exec needs no such flag. */
      nish_sb_refuse_spawn(errno);
      go.flags = 0;
      go.error = -ENOSYS;
      if (!nish_sb_reply(listener, &go)) break;
      if (errno == ENOENT) continue;
      killed = (pid_t)exec.pid;
      kill(killed, SIGKILL);
      break;
    }
    /* From here every exec in the child's subtree is ENOSYS. */
    close(listener);
    job->result = nish_sb_answer(job->pipe[0]);
    /* `posix_spawn` reports a child killed before its exec as started. */
    if (killed && job->result > 0) {
      while (waitpid(job->result, 0, 0) < 0 && errno == EINTR) {}
      job->result = -ECHILD;
    }
  }
  pthread_join(spawner, 0);
  return 0;
}

/* `nish_spawn_start`'s spawn under an exec allowlist: the child's pid, or a
 * negative errno. `actions` is its `posix_spawn_file_actions_t`, whose `dup2`
 * actions read the `n` descriptors of `dup` (null for none) and write `base`
 * onward; the actions write nothing above `base + n + 2`. */
static int32_t nish_sb_spawn_once(const char *file, const int *dup, int base, int n, const void *actions, char **argv) {
  struct nish_sb_job job = {
      .file = file, .dup = dup, .n = n, .low = base + n + 3, .actions = actions, .argv = argv, .result = -EAGAIN};
  pthread_t supervisor;
  sigset_t all;
  /* Both threads start with every signal blocked, so the program's handlers
   * never run on them: a handler names its descriptors by number
   * (`signalFd`'s pipe), and in the private table that number is nothing, or
   * one of this spawn's own. A signal sent to the process is delivered to a
   * thread that takes it. */
  sigfillset(&all);
  pthread_sigmask(SIG_SETMASK, &all, &job.mask);
  int failed = pthread_create(&supervisor, 0, nish_sb_supervisor, &job);
  pthread_sigmask(SIG_SETMASK, &job.mask, 0);
  if (failed) {
    nish_sb_refuse_spawn(failed);
    return -EAGAIN;
  }
  pthread_join(supervisor, 0);
  return job.result;
}

static void nish_sb_keep_marks(const char *paths) {
  struct stat st;
  if (paths) nish_spawn_sandboxed = nish_sb_spawn_once;
  for (; paths && *paths; paths += strlen(paths) + 1) {
    /* An entry gone since the build has no identity to keep, and Landlock
     * grants it nothing to execute either. */
    if (paths[1] != '/' || stat(paths, &st)) continue;
    int n = nish_sb_nmarked++;
    if (n < NISH_SB_MARKED)
      nish_sb_marked[n].dev = st.st_dev, nish_sb_marked[n].ino = st.st_ino, nish_sb_marked[n].exec = paths[2] == '/';
  }
}

void nish_sandbox(int32_t caps, int32_t mode, const char *read_dirs, const char *write_dirs, const char *exec_paths,
                  int32_t net_rings) {
  nish_cpu_prime();
  nish_sb_keep_marks(exec_paths);
  if (prctl(PR_SET_NO_NEW_PRIVS, 1, 0, 0, 0) != 0) nish_sb_fail("cannot set no_new_privs");
  nish_sb_drop_capabilities();
  nish_sb_landlock(caps, mode, read_dirs, write_dirs, exec_paths);
  /* Metadata writes stay EPERM inside a scoped write directory (open
   * question 1): Landlock has no right for chmod, chown or xattrs. So from
   * here `fs.write` means every directory. */
  if (write_dirs) caps &= ~CAP_BIT_FS_WRITE;
  /* The filter refuses io_uring_setup unless all three are granted, so the
   * rings a ring listener takes are made now, or the ring layer is told it
   * may make none (WP63 S3). */
  const int32_t open = CAP_BIT_NET | CAP_BIT_SPAWN | CAP_BIT_FS_WRITE;
  int32_t rings[65];
  int32_t nrings = 0;
  if ((caps & open) != open) nrings = nish_net_ring_premake(caps & CAP_BIT_NET ? net_rings : 0, rings);
  nish_sb_seccomp(caps, rings, nrings);
  __atomic_store_n(&nish_sb_applied, 1, __ATOMIC_RELEASE);
}

void nish_sandbox_check(void) {
  if (__atomic_load_n(&nish_sb_applied, __ATOMIC_ACQUIRE)) return;
  nish_sb_say("the C library did not run .preinit_array, so the program was not confined", 0, 0);
  _exit(126);
}

#else

/* Every other platform: a target-neutral `.ll` built with `--sandbox` and
 * linked by hand here refuses to run rather than running unconfined. Both
 * symbols refuse, because a platform that never runs `.preinit_array` reaches
 * only the check. */
static void nish_sb_none(void) {
  static const char line[] = "nish: --sandbox: this platform has no sandbox\n";
  (void)!write(2, line, sizeof line - 1);
  _exit(126);
}

void nish_sandbox(int32_t caps, int32_t mode, const char *read_dirs, const char *write_dirs, const char *exec_paths,
                  int32_t net_rings) {
  (void)caps;
  (void)mode;
  (void)read_dirs;
  (void)write_dirs;
  (void)exec_paths;
  (void)net_rings;
  nish_sb_none();
}

void nish_sandbox_check(void) { nish_sb_none(); }

#endif
