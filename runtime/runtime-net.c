/* Nish runtime, the network half: addresses, non-blocking TCP and UDP, and
 * the readiness loop that waits on them (WP34 N5), the `nish:net` builtin
 * module. Every socket it makes is non-blocking
 * and close-on-exec, so a program owns the loop that waits on it, and a child
 * `spawnSync` starts inherits none of them.
 *
 * A translation unit of its own for the reason runtime-host.c is one: each
 * file carries its own measured `.text*` ceiling in tests/runtime-budgets.js,
 * and sockets are a surface that grows, which would push another unit past its
 * ceiling rather than into a new one. Section GC
 * means a program that calls none of these pays for none of them, and
 * scripts/build.sh pairs this file with runtime.c like the other halves, so a
 * link line still names one runtime.
 *
 * Errors take the shape `signalFd` set, an `i32` that is `>= 0` for success
 * (a descriptor, a byte count, 0) and negative for a failure, and add the
 * errno to it: where `signalFd` and `readSignal` answer a plain -1, a call
 * here answers the failure's errno, negated. The codes a loop branches on are Linux's numbers on every platform (-11
 * would block, -95 unsupported, -32 the peer is gone, -104 reset, -98 the
 * address is in use, -111 refused, -110 timed out, -22 a bad argument, -88
 * not a socket, -107 not connected), so
 * `nish_net_err` translates Darwin's; any other failure is the host's own
 * `-errno`. Nothing here allocates: the addresses a call reads or writes are
 * the caller's `u8[]`.
 *
 * An address is 18 bytes of that array: the 16 bytes of an IPv6 address, an
 * IPv4 one as `::ffff:a.b.c.d`, then the port, big-endian. An IPv4 address is
 * an `AF_INET` socket; any other is `AF_INET6` with `IPV6_V6ONLY` off, so
 * `::` hears both families, and when the kernel has no IPv6 at all
 * (`EAFNOSUPPORT`, as in many containers) `::` falls back to IPv4's
 * `0.0.0.0`.
 *
 * Linux and Darwin differ in nine places: `SOCK_NONBLOCK | SOCK_CLOEXEC` and
 * `accept4` against a `socket` or `accept` followed by `fcntl`, `MSG_NOSIGNAL`
 * against the `SO_NOSIGPIPE` socket option (a write to a gone peer is -32 on
 * both, never SIGPIPE), the errno numbers, UDP's segmentation offload
 * (`UDP_SEGMENT`, `UDP_GRO`) and ECN marks, which Linux has and for which
 * Darwin answers -95, and the readiness loop, which is epoll on Linux and
 * kqueue on Darwin, `TCP_QUICKACK`, which only Linux has (-95 on
 * Darwin), and the MSS, which `netMss` reads from Linux's `TCP_INFO` and from
 * `TCP_MAXSEG` on Darwin, a descriptor `recvFd` keeps, which Linux's
 * `MSG_CMSG_CLOEXEC` makes close-on-exec as it arrives and Darwin marks with
 * `fcntl` after `recvmsg` returns (the window RT-38 records), and
 * `peerCredentials`, which reads Linux's `SO_PEERCRED` and Darwin's
 * `getpeereid` with `LOCAL_PEERPID` (pid -1 where that refuses). Of the UDP calls, only the sending side and
 * the GRO bind say -95 on Darwin: a
 * receive leaves `meta` at 0, 0, and a `meta[1]` of 0 is also what a real
 * Not-ECT datagram reads as, so a program learns that Darwin has no ECN from
 * the send, never from the receive. The Darwin branch is compiled by CI's Darwin bootstrap
 * rows and run by its `runtime-net (macos-latest)` job: tests/runtime-test.c and
 * the `net_` sections of tests/run.js, on a mac. A WASI build has none of this (the checker refuses
 * every `nish:net` call on wasm but `netMss`, folded to -1), so the file is empty.
 *
 * Windows (WP79 S4, docs/wp79-windows-target.md §3, §4.8) has a branch of its
 * own below, on Winsock 2: `WSAStartup` once, at the first socket; sockets
 * made with `WSA_FLAG_NO_HANDLE_INHERIT`; the readiness loop a table of
 * sockets handed to one `WSAPoll` per wait; Winsock's errors translated to the
 * same Linux numbers; the batched UDP calls a loop of single sends and
 * receives; `unixSocketPair` a listener, a connect and an accept on a fresh
 * `AF_UNIX` path; and descriptor passing, peer credentials, `SO_REUSEPORT`
 * and the io_uring flags -95. docs/security/runtime.md's RT-W rows record
 * each difference.
 */
#if defined(__linux__)
/* Which sockets may have small writes held back and joined (`netSetOption`'s
   NET_TCP_JOINABLE and NET_TCP_HOLD): a mark a descriptor, so that
   HttpHandler can hold one turn of writes on a connection whose listener
   nobody is known to have made a choice about.

   `nish_net_listeners` holds the listeners `tcpListen` opened or a program
   marked; `nish_net_joinable` the connections accepted from one of those. An
   absent mark means the program chose, or that nothing is known, and both are
   left alone: that is the answer for a descriptor from `tcpListenFlags`, from
   `tcpConnect`, inherited, received with `recvFd` or past the end of its map.

   A descriptor's number is reused, so a mark must never outlive its socket.
   Every call here that hands a program a socket clears both first, and every
   call that closes a program's descriptor clears them before the close: after
   it the number may already be another thread's new socket, whose mark is not
   this call's to touch. A close the runtime never sees is the C library's own
   through `declare function`. A listener's mark is passed on to every
   connection with nobody asking, so it is not a bit but `nish_join_id`, which
   socket it was: a listener made in C on the same number is another one and
   is left alone. A connection's is a bit, and a stale one waits for a program
   that asks for NET_TCP_HOLD on that number itself.

   A program that sets TCP_NODELAY on a marked listener has chosen for that
   socket, and no later NET_TCP_JOINABLE undoes it: its entry becomes the same
   id with NISH_JOIN_CHOSEN set, until the socket is closed.

   The marks go by descriptor, so a choice made through another descriptor of
   the same socket (`recvFd`, C's `dup`) changes no mark. The socket itself
   shows one kind: an accepted connection has TCP_NODELAY off unless somebody
   turned it on, so a connection's first hold reads the option, and one that is
   on is a choice. Later the option is on because a hold ended, so the second
   bit of a connection's pair, NISH_JOIN_HELD, says that the first hold is
   over. What stays unseen is a 0 chosen that way, which looks like no choice,
   and any choice made that way after the first hold. Two threads that hold and
   choose at the same moment are not ordered: the last `setsockopt` stands, and
   the holds after it leave the connection alone.

   Linux only, because only Linux says which socket a descriptor is: macOS
   answers inode 0 for every one and Windows has no number but the handle. A
   mark there could outlive its listener, so there is none, and no socket is
   ever joinable.

   Zero pages until a mark is set: 256 KiB for the 2^20 descriptors below the
   io_uring slot handles, and 256 KiB for listeners on the first 2^16. Before
   every include, because the POSIX half defines `_GNU_SOURCE` ahead of its
   own. */
#ifndef NISH_JOIN_FDS /* A test of the first descriptor past the maps makes them small. */
#define NISH_JOIN_FDS (1u << 20)
#define NISH_JOIN_LISTENERS (1u << 16)
#endif
#define NISH_JOIN_CHOSEN (1u << 31) /* No id has this bit: `nish_join_id` keeps 31. */
static unsigned int nish_net_listeners[NISH_JOIN_LISTENERS];
#define NISH_JOIN_MARK 1u /* The connection may be held. */
#define NISH_JOIN_HELD 2u /* It has been, so its TCP_NODELAY is ours. */
static unsigned int nish_net_joinable[NISH_JOIN_FDS / 16];

/* Which socket `fd` is now, or 0 when that is not known. */
static unsigned int nish_join_id(int fd);

/* The maps are atomic because threads share them, and sixteen connections a
   word. Nothing is ordered by them: a descriptor reaches another thread
   through a channel of the program's, and that is what makes its mark visible
   there. */
static unsigned int nish_join_bits(int fd) {
  unsigned int at = (unsigned int)fd;
  if (fd < 0 || at >= NISH_JOIN_FDS) return 0;
  return (__atomic_load_n(&nish_net_joinable[at / 16], __ATOMIC_RELAXED) >> (at % 16 * 2)) & 3;
}

/* A connection's first hold: 0 when it is not marked any more, because another
   thread set TCP_NODELAY on `fd` since the caller read the mark. Setting the
   bit whatever it finds would leave it behind without the mark, and every hold
   after that would undo that thread's choice. `fd` is inside the map. */
static int nish_join_held(int fd) {
  unsigned int *word = &nish_net_joinable[(unsigned int)fd / 16], at = (unsigned int)fd % 16 * 2;
  unsigned int was = __atomic_load_n(word, __ATOMIC_RELAXED);
  do {
    if (!(was >> at & NISH_JOIN_MARK)) return 0;
  } while (!__atomic_compare_exchange_n(word, &was, was | NISH_JOIN_HELD << at, 1, __ATOMIC_RELAXED, __ATOMIC_RELAXED));
  return 1;
}

/* Marks a listener: 0 when it is past the map, nothing says which it is, or
   the program has chosen for this one. */
static int nish_join_listener(int fd) {
  unsigned int at = (unsigned int)fd;
  if (fd < 0 || at >= NISH_JOIN_LISTENERS) return 0;
  unsigned int id = nish_join_id(fd);
  if (id == 0 || __atomic_load_n(&nish_net_listeners[at], __ATOMIC_RELAXED) == (id | NISH_JOIN_CHOSEN)) return 0;
  __atomic_store_n(&nish_net_listeners[at], id, __ATOMIC_RELAXED);
  return 1;
}

/* Loaded first, so that the usual unmarked descriptor writes no shared word. */
static void nish_join_clear(int fd) {
  unsigned int at = (unsigned int)fd;
  if (fd >= 0 && at < NISH_JOIN_LISTENERS && __atomic_load_n(&nish_net_listeners[at], __ATOMIC_RELAXED) != 0)
    __atomic_store_n(&nish_net_listeners[at], 0, __ATOMIC_RELAXED);
  if (nish_join_bits(fd) != 0)
    __atomic_fetch_and(&nish_net_joinable[at / 16], ~(3u << (at % 16 * 2)), __ATOMIC_RELAXED);
}

/* The program set TCP_NODELAY on `fd`: a marked listener keeps which socket it
   is, so that it is not marked again. An unmarked one keeps nothing: telling it
   from a connection would cost a call on every connection that sets the option,
   and a mark the program asks for afterwards is its later word. */
static void nish_join_chosen(int fd) {
  unsigned int at = (unsigned int)fd;
  unsigned int id = fd >= 0 && at < NISH_JOIN_LISTENERS ? __atomic_load_n(&nish_net_listeners[at], __ATOMIC_RELAXED) : 0;
  nish_join_clear(fd);
  if (id != 0) __atomic_store_n(&nish_net_listeners[at], id | NISH_JOIN_CHOSEN, __ATOMIC_RELAXED);
}

/* The connection `c`, accepted from `fd`, whose own marks are cleared: joinable
   when `fd` is still the socket that was marked. */
static void nish_join_accepted(int fd, int c) {
  unsigned int from = (unsigned int)fd;
  if (fd < 0 || from >= NISH_JOIN_LISTENERS || (unsigned int)c >= NISH_JOIN_FDS) return;
  unsigned int id = __atomic_load_n(&nish_net_listeners[from], __ATOMIC_RELAXED);
  if (id != 0 && id == nish_join_id(fd))
    __atomic_fetch_or(&nish_net_joinable[(unsigned int)c / 16], NISH_JOIN_MARK << ((unsigned int)c % 16 * 2), __ATOMIC_RELAXED);
}
#else
#define nish_join_listener(fd) ((void)(fd))
#define nish_join_clear(fd) ((void)(fd))
#define nish_join_chosen(fd) ((void)(fd))
#define nish_join_accepted(fd, c) ((void)(fd), (void)(c))
#endif

#if defined(__wasi__) || defined(__wasm__)
/* ISO C wants at least one declaration in a translation unit. */
typedef int nish_net_unused;
#elif defined(_WIN32)
/* Windows: Winsock 2, every call below answering in Linux's numbering
   (`nish_net_err`). A socket is a `SOCKET` handle, a multiple of four, and is
   handed to the language as its low 32 bits; one above `INT32_MAX` is closed
   and answered -24, so every descriptor a program holds names a handle. A
   poll loop is no kernel object but an entry in `nish_loops`, named
   `(index << 2) | 3`, a value no handle takes, so `netClose` tells the two
   apart and a loop id passed where a socket belongs is `WSAENOTSOCK`, -9
   (docs/security/runtime.md, RT-W1). docs/wp79-windows-target.md §3. */
#include <winsock2.h>
#include <ws2tcpip.h>
#include <mswsock.h>
#include <mstcpip.h>
#include <afunix.h>
#include <windows.h>
#include <bcrypt.h>
#include <iphlpapi.h>
#include <limits.h>
#include <stddef.h>
#include <stdint.h>
#include <stdlib.h>
#include <string.h>
#include "nish.h"

/* The bytes an address takes in a caller's `u8[]`. */
#define NISH_ADDR_BYTES 18

/* Winsock's number for the option (ws2ipdef.h), which mingw's headers do not
   name. */
#ifndef TCP_MAXSEG
#define TCP_MAXSEG 4
#endif

/* One buffer big enough for any family this file uses. */
typedef union nish_sockaddr {
  struct sockaddr sa;
  struct sockaddr_in v4;
  struct sockaddr_in6 v6;
  struct sockaddr_un un;
} nish_sockaddr;

/* The first twelve bytes of an IPv4-mapped IPv6 address. */
static const unsigned char nish_mapped_prefix[12] = {0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0xff, 0xff};

/* A descriptor the language holds as the handle it names. */
#define NISH_SOCK(fd) ((SOCKET)(uint32_t)(fd))

/* A Winsock error as the language answers it: the Linux number of the same
   condition, so std/net's loops branch on one set of values everywhere. A
   non-blocking connect that has started is `WSAEWOULDBLOCK` here, and the
   callers that expect it test for it before this. `WSAENOTSOCK` is -9, not
   Linux's -88: a descriptor here is a socket or a loop id, so a value that is
   neither is one closed or never opened, which Linux answers -9. Anything
   unlisted is -5. */
static int32_t nish_net_err(int e) {
  switch (e) {
  case WSAEWOULDBLOCK: return -11;
  case WSAEINPROGRESS: return -115;
  case WSAECONNRESET: return -104;
  case WSAECONNABORTED: return -104;
  case WSAESHUTDOWN: return -32;
  case WSAEADDRINUSE: return -98;
  case WSAECONNREFUSED: return -111;
  case WSAETIMEDOUT: return -110;
  case WSAENOTSOCK: return -9;
  case WSAENOTCONN: return -107;
  case WSAEINVAL: return -22;
  case WSAEAFNOSUPPORT: return -97;
  case WSAEMFILE: return -24;
  case WSAEOPNOTSUPP: return -95;
  case WSAEBADF: return -9;
  case WSAENAMETOOLONG: return -36;
  case WSAEACCES: return -13;
  case WSAEADDRNOTAVAIL: return -99;
  case WSAENETUNREACH: return -101;
  case WSAEHOSTUNREACH: return -113;
  case WSAEISCONN: return -106;
  case WSAEMSGSIZE: return -90;
  case WSAENOBUFS: return -105;
  case WSAEFAULT: return -14;
  /* Winsock not started: every entry that takes a socket starts it first
     (`nish_net_sock`), so this is a start-up that failed, before which no
     socket can exist, and the descriptor is one never opened. */
  case WSANOTINITIALISED: return -9;
  default: return -5;
  }
}

/* The same for a call that has just failed. */
static int32_t nish_net_fail(void) { return nish_net_err(WSAGetLastError()); }

/* `WSAStartup`, once per process, before the first socket: `InitOnce` makes a
   second caller wait for the first, and the version asked for is 2.2. A
   refusal is remembered and every socket the process asks for is -5. The
   matching `WSACleanup` is never called: the process's exit releases it. */
static INIT_ONCE nish_wsa_once = INIT_ONCE_STATIC_INIT;
static int nish_wsa_ok;

static BOOL CALLBACK nish_wsa_init(PINIT_ONCE once, PVOID param, PVOID *ctx) {
  (void)once;
  (void)param;
  (void)ctx;
  WSADATA d;
  nish_wsa_ok = WSAStartup(MAKEWORD(2, 2), &d) == 0;
  return TRUE;
}

/* Starts Winsock if nothing has yet: 1 when it is up. */
static int nish_wsa(void) {
  InitOnceExecuteOnce(&nish_wsa_once, nish_wsa_init, NULL, NULL);
  return nish_wsa_ok;
}

/* 1 when `fd` may name a socket and Winsock is up, so a Winsock call may be
   made with it; every exported function that takes a socket asks this before
   its first Winsock call, and answers -9 when it is 0. A Winsock call made
   before `WSAStartup` fails with `WSANOTINITIALISED`, so without the start
   here a program whose first call takes a descriptor (`netRead` on a value
   it never opened) is not answered as the other platforms answer it. A loop
   id (`(fd & 3) == 3`) is never a socket: the kernel ignores a handle's two
   low bits, so loop id `(i << 2) | 3` names the same object as socket handle
   `i << 2`, and handing it to Winsock would read or write that socket (RT-W9).
   A negative value is no handle Winsock hands out. */
static int nish_net_sock(int32_t fd) { return fd >= 0 && (fd & 3) != 3 && nish_wsa(); }

/* A new socket that no child process inherits (`WSA_FLAG_NO_HANDLE_INHERIT`,
   set as it is made, so no `spawn` on another thread can catch it between
   two calls), still blocking, or `INVALID_SOCKET` with the error set. */
static SOCKET nish_net_raw(int af, int type) {
  InitOnceExecuteOnce(&nish_wsa_once, nish_wsa_init, NULL, NULL);
  if (!nish_wsa_ok) {
    WSASetLastError(WSASYSNOTREADY);
    return INVALID_SOCKET;
  }
  return WSASocketW(af, type, 0, NULL, 0, WSA_FLAG_OVERLAPPED | WSA_FLAG_NO_HANDLE_INHERIT);
}

/* `s` made non-blocking and handed out as a descriptor, or closed and the
   failure answered. */
static int32_t nish_net_own(SOCKET s) {
  if (s == INVALID_SOCKET) return nish_net_fail();
  u_long on = 1;
  if ((uint64_t)s > INT32_MAX) {
    closesocket(s);
    return -24;
  }
  if (ioctlsocket(s, FIONBIO, &on) != 0) {
    int32_t e = nish_net_fail();
    closesocket(s);
    return e;
  }
  return (int32_t)s;
}

/* A numeric host into the 16 address bytes: an IPv4 dotted quad as its mapped
   form, or an IPv6 literal. No name resolution. 1 when it parsed. A string
   with a NUL inside is not a literal, however the part before it reads.
   `inet_pton` needs `WSAStartup` like every Winsock call. */
static int nish_net_parse(const nish_str *s, unsigned char a[16]) {
  const char *host = s->data;
  if (strlen(host) != s->len) return 0;
  InitOnceExecuteOnce(&nish_wsa_once, nish_wsa_init, NULL, NULL);
  if (inet_pton(AF_INET, host, a + 12) == 1) {
    memcpy(a, nish_mapped_prefix, 12);
    return 1;
  }
  return inet_pton(AF_INET6, host, a) == 1;
}

/* `a` and `port` as a socket address of the family `v4` names. */
static int nish_net_sockaddr(nish_sockaddr *s, const unsigned char a[16], int32_t port, int v4) {
  memset(s, 0, sizeof *s);
  if (v4) {
    s->v4.sin_family = AF_INET;
    s->v4.sin_port = htons((uint16_t)port);
    memcpy(&s->v4.sin_addr, a + 12, 4);
    return sizeof s->v4;
  }
  s->v6.sin6_family = AF_INET6;
  s->v6.sin6_port = htons((uint16_t)port);
  memcpy(&s->v6.sin6_addr, a, 16);
  return sizeof s->v6;
}

/* A socket address into a caller's 18 bytes, as on the other platforms. */
static void nish_net_put(nish_array *out, const nish_sockaddr *s, int n) {
  unsigned char *p = (unsigned char *)out->data;
  uint16_t port = 0;
  memset(p, 0, NISH_ADDR_BYTES);
  if (n >= (int)sizeof s->v4 && s->sa.sa_family == AF_INET) {
    memcpy(p, nish_mapped_prefix, 12);
    memcpy(p + 12, &s->v4.sin_addr, 4);
    port = s->v4.sin_port;
  } else if (n >= (int)sizeof s->v6 && s->sa.sa_family == AF_INET6) {
    memcpy(p, &s->v6.sin6_addr, 16);
    port = s->v6.sin6_port;
  }
  memcpy(p + 16, &port, 2);
}

int32_t nish_net_address(nish_array *out, const nish_str *host, int32_t port) {
  unsigned char a[16];
  if (out->len < NISH_ADDR_BYTES || (uint32_t)port > 65535 || !nish_net_parse(host, a)) return -22;
  unsigned char *p = (unsigned char *)out->data;
  memcpy(p, a, 16);
  p[16] = (unsigned char)(port >> 8);
  p[17] = (unsigned char)(port & 255);
  return 0;
}

int32_t nish_net_local_port(int32_t fd) {
  if (!nish_net_sock(fd)) return -9;
  nish_sockaddr s;
  int n = sizeof s;
  if (getsockname(NISH_SOCK(fd), &s.sa, &n) != 0) return nish_net_fail();
  return ntohs(s.sa.sa_family == AF_INET ? s.v4.sin_port : s.v6.sin6_port);
}

/* A socket of `type` bound to a numeric host and port, or the failure, as on
   the other platforms, but a stream gets `SO_EXCLUSIVEADDRUSE` where they set
   `SO_REUSEADDR`: Windows' `SO_REUSEADDR` lets another socket bind the same
   port and take its connections, and the exclusive flag refuses that, while
   a port in TIME_WAIT still binds (RT-W2). A datagram socket gets
   `SIO_UDP_CONNRESET` off, so a port-unreachable ICMP reply to one send does
   not fail the next receive with a reset (RT-W3). `opts` bit 1
   (`SO_REUSEPORT`) never reaches here: its callers answer -95 first. */
static int32_t nish_net_bound(const nish_str *host, int32_t port, int type, int32_t arg, int32_t opts) {
  unsigned char a[16];
  if ((uint32_t)port > 65535 || !nish_net_parse(host, a)) return -22;
  int v4 = memcmp(a, nish_mapped_prefix, 12) == 0;
  SOCKET s = nish_net_raw(v4 ? AF_INET : AF_INET6, type);
  static const unsigned char any[16];
  if (s == INVALID_SOCKET && WSAGetLastError() == WSAEAFNOSUPPORT && memcmp(a, any, 16) == 0) {
    v4 = 1;
    s = nish_net_raw(AF_INET, type);
  }
  int32_t fd = nish_net_own(s);
  if (fd < 0) return fd;
  int one = 1;
  int zero = 0;
  int bad = 0;
  setsockopt(s, IPPROTO_IPV6, IPV6_V6ONLY, (const char *)&zero, sizeof zero);
  if (type == SOCK_STREAM) {
    bad |= setsockopt(s, SOL_SOCKET, SO_EXCLUSIVEADDRUSE, (const char *)&one, sizeof one);
    if (opts & 2) bad |= setsockopt(s, IPPROTO_TCP, TCP_NODELAY, (const char *)&one, sizeof one);
  } else {
    BOOL off = FALSE;
    DWORD got = 0;
    bad |= WSAIoctl(s, SIO_UDP_CONNRESET, &off, sizeof off, NULL, 0, &got, NULL, NULL);
  }
  nish_sockaddr sa;
  int n = nish_net_sockaddr(&sa, a, port, v4);
  if (bad != 0 || bind(s, &sa.sa, n) != 0 || (type == SOCK_STREAM && listen(s, arg) != 0)) {
    int32_t e = nish_net_fail();
    closesocket(s);
    return e;
  }
  return fd;
}

int32_t nish_tcp_listen(const nish_str *host, int32_t port, int32_t backlog) {
  return nish_net_bound(host, port, SOCK_STREAM, backlog, 0);
}

/* `tcpListenFlags`: the same checks as the other platforms, then -95 for
   `SO_REUSEPORT` (flag 1) and the CPU steering that needs it (flag 4):
   Windows has no port shared between listeners that the kernel balances,
   and its `SO_REUSEADDR` is the hijack `nish_net_bound` refuses. Flag 32
   needs flag 1, so it is -95 too; flags 8 and 16 ask for an io_uring ring and
   change nothing, as on Darwin (wp79 §3.2). */
int32_t nish_tcp_listen_flags(const nish_str *host, int32_t port, int32_t backlog, int32_t flags) {
  if ((uint32_t)flags > 63 || (flags & 5) == 4 || (flags & 24) == 16 || ((flags & 32) && (flags & 9) != 9))
    return -22;
  if (flags & 5) return -95;
  return nish_net_bound(host, port, SOCK_STREAM, backlog, flags & 7);
}

int32_t nish_net_ring_state(void) { return -95; }

int32_t nish_net_ring_premake(int32_t n, int32_t *fds) {
  (void)n;
  (void)fds;
  return -95;
}

/* `tcpAccept(fd, peer)`. An accepted socket inherits the listener's
   attributes, non-inheritance included, but not its non-blocking mode, so it
   is set again. A connection the peer reset before it was taken is
   `WSAECONNRESET` here, where Linux drops it from the queue unseen; it is
   answered -103, the abort serve() retries on, so one reset never stops an
   accept loop (RT-W4). */
int32_t nish_tcp_accept(int32_t fd, nish_array *peer) {
  if (peer->len < NISH_ADDR_BYTES) return -22;
  if (!nish_net_sock(fd)) return -9;
  nish_sockaddr s;
  int n = sizeof s;
  SOCKET c = accept(NISH_SOCK(fd), &s.sa, &n);
  if (c == INVALID_SOCKET) {
    int e = WSAGetLastError();
    return e == WSAECONNRESET || e == WSAECONNABORTED ? -103 : nish_net_err(e);
  }
  int32_t r = nish_net_own(c);
  if (r < 0) return r;
  int on = 0;
  int len = sizeof on;
  if (getsockopt(NISH_SOCK(fd), IPPROTO_TCP, TCP_NODELAY, (char *)&on, &len) == 0 && on &&
      setsockopt(c, IPPROTO_TCP, TCP_NODELAY, (const char *)&on, sizeof on) != 0) {
    int32_t e = nish_net_fail();
    closesocket(c);
    return e;
  }
  nish_net_put(peer, &s, n);
  return r;
}

int32_t nish_net_read(int32_t fd, nish_array *buf, int64_t off, int64_t len) {
  if (!nish_net_sock(fd)) return -9;
  int n = recv(NISH_SOCK(fd), buf->data + off, len > INT_MAX ? INT_MAX : (int)len, 0);
  return n < 0 ? nish_net_fail() : n;
}

int32_t nish_net_write(int32_t fd, const nish_array *buf, int64_t off, int64_t len) {
  if (!nish_net_sock(fd)) return -9;
  int n = send(NISH_SOCK(fd), buf->data + off, len > INT_MAX ? INT_MAX : (int)len, 0);
  return n < 0 ? nish_net_fail() : n;
}

int32_t nish_net_write2(int32_t fd, const nish_array *a, int64_t aoff, int64_t alen, const nish_array *b,
                        int64_t boff, int64_t blen) {
  if (!nish_net_sock(fd)) return -9;
  if (blen > (int64_t)INT32_MAX - alen) blen = (int64_t)INT32_MAX - alen;
  WSABUF v[2] = {{(ULONG)alen, a->data + aoff}, {(ULONG)blen, b->data + boff}};
  DWORD sent = 0;
  if (WSASend(NISH_SOCK(fd), v, 2, &sent, 0, NULL, NULL) != 0) return nish_net_fail();
  return (int32_t)sent;
}

/* `SD_RECEIVE`, `SD_SEND` and `SD_BOTH` are 0, 1 and 2, as the SHUT_ names. */
int32_t nish_net_shutdown(int32_t fd, int32_t how) {
  if ((uint32_t)how > 2) return -22;
  if (!nish_net_sock(fd)) return -9;
  return shutdown(NISH_SOCK(fd), how) != 0 ? nish_net_fail() : 0;
}

/* The poll loops. One per `pollCreate`, each a table of the sockets it
   watches; `pollWait` hands the watched ones to one `WSAPoll`. Windows has
   readiness only through `WSAPoll` or `select`, and IOCP's completions do not
   fit std/net's readiness loop (wp79 §4.8). `WSAPoll` on Windows before 10
   2004 never reported a connect that failed, which is why the minimum is
   2004 (§1). The table is the runtime's, behind `nish_loops_lock`. */
typedef struct nish_poll_entry {
  SOCKET s;
  int32_t events;
  int32_t token;
} nish_poll_entry;

typedef struct nish_poll_loop {
  int used;
  nish_poll_entry *e;
  int32_t n, cap;
  /* Where the next wait starts reporting, so one busy socket at the front of
     the table cannot keep every later one from being answered. */
  int32_t start;
} nish_poll_loop;

static nish_poll_loop *nish_loops;
static int32_t nish_nloops;
static SRWLOCK nish_loops_lock = SRWLOCK_INIT;

/* The most events one wait reports, as on the other platforms. */
#define NISH_POLL_CHUNK 256

/* The loop `id` names, or NULL; the caller holds the lock. */
static nish_poll_loop *nish_poll_loop_at(int32_t id) {
  if (id < 0 || (id & 3) != 3) return NULL;
  int32_t i = id >> 2;
  return i < nish_nloops && nish_loops[i].used ? &nish_loops[i] : NULL;
}

int32_t nish_poll_create(void) {
  AcquireSRWLockExclusive(&nish_loops_lock);
  int32_t i = 0;
  while (i < nish_nloops && nish_loops[i].used) i++;
  if (i == nish_nloops) {
    nish_poll_loop *grown = i < (1 << 28) ? realloc(nish_loops, (size_t)(i + 1) * sizeof *grown) : NULL;
    if (grown == NULL) {
      ReleaseSRWLockExclusive(&nish_loops_lock);
      return -24;
    }
    nish_loops = grown;
    nish_nloops++;
  }
  memset(&nish_loops[i], 0, sizeof nish_loops[i]);
  nish_loops[i].used = 1;
  ReleaseSRWLockExclusive(&nish_loops_lock);
  return (i << 2) | 3;
}

/* Where `s` sits in `L`'s table, or -1. */
static int32_t nish_poll_find(const nish_poll_loop *L, SOCKET s) {
  for (int32_t i = 0; i < L->n; i++)
    if (L->e[i].s == s) return i;
  return -1;
}

/* Drops entry `i`, keeping the order of the rest. */
static void nish_poll_drop(nish_poll_loop *L, int32_t i) {
  memmove(&L->e[i], &L->e[i + 1], (size_t)(L->n - i - 1) * sizeof L->e[0]);
  L->n--;
}

#define NISH_POLL_ADD 1
#define NISH_POLL_MODIFY 2
#define NISH_POLL_REMOVE 3

/* `pollAdd`, `pollModify` and `pollRemove`, with epoll's answers: an added
   socket already there is -17, a modified or removed one that is not is -2,
   an `events` outside 0..3 is -22 and a descriptor that is no socket -9. */
static int32_t nish_poll_ctl(int32_t loop, int op, int32_t fd, int32_t events, int32_t token) {
  if (op != NISH_POLL_REMOVE && (uint32_t)events > 3) return -22;
  if (!nish_net_sock(fd)) return -9;
  SOCKET s = NISH_SOCK(fd);
  if (op == NISH_POLL_ADD) {
    int type = 0;
    int len = sizeof type;
    if (getsockopt(s, SOL_SOCKET, SO_TYPE, (char *)&type, &len) != 0) return nish_net_fail();
  }
  int32_t r = 0;
  AcquireSRWLockExclusive(&nish_loops_lock);
  nish_poll_loop *L = nish_poll_loop_at(loop);
  int32_t at = L ? nish_poll_find(L, s) : -1;
  if (L == NULL) r = -9;
  else if (op == NISH_POLL_ADD && at >= 0) r = -17;
  else if (op != NISH_POLL_ADD && at < 0) r = -2;
  else if (op == NISH_POLL_REMOVE) nish_poll_drop(L, at);
  else {
    if (at < 0) {
      if (L->n == L->cap) {
        int32_t cap = L->cap ? L->cap * 2 : 16;
        nish_poll_entry *grown = cap > 0 ? realloc(L->e, (size_t)cap * sizeof *grown) : NULL;
        if (grown == NULL) r = -12;
        else {
          L->e = grown;
          L->cap = cap;
        }
      }
      if (r == 0) at = L->n++;
    }
    if (r == 0) {
      L->e[at].s = s;
      L->e[at].events = events;
      L->e[at].token = token;
    }
  }
  ReleaseSRWLockExclusive(&nish_loops_lock);
  return r;
}

int32_t nish_poll_add(int32_t loop, int32_t fd, int32_t events, int32_t token) {
  return nish_poll_ctl(loop, NISH_POLL_ADD, fd, events, token);
}

int32_t nish_poll_modify(int32_t loop, int32_t fd, int32_t events, int32_t token) {
  return nish_poll_ctl(loop, NISH_POLL_MODIFY, fd, events, token);
}

int32_t nish_poll_remove(int32_t loop, int32_t fd) { return nish_poll_ctl(loop, NISH_POLL_REMOVE, fd, 0, 0); }

/* `pollWait(loop, ready, timeoutMs)`: one `WSAPoll` over every socket the loop
   watches for something, then up to `NISH_POLL_CHUNK` (token, events) pairs,
   1 readable, 2 writable, 4 hung up or failed. A loop that watches nothing
   sleeps the timeout instead, because `WSAPoll` refuses an empty set. The
   wait itself runs with the lock released, on `WSAPOLLFD`s this call owns:
   under `--threads` another thread may wait on the same loop, or close it,
   while `WSAPoll` reads them (RT-W10). */
int32_t nish_poll_wait(int32_t loop, nish_array *ready, int32_t timeout_ms) {
  uint64_t room = ready->len / 2;
  if (room == 0) return -22;
  int max = room < NISH_POLL_CHUNK ? (int)room : NISH_POLL_CHUNK;
  AcquireSRWLockExclusive(&nish_loops_lock);
  nish_poll_loop *L = nish_poll_loop_at(loop);
  if (L == NULL) {
    ReleaseSRWLockExclusive(&nish_loops_lock);
    return -9;
  }
  WSAPOLLFD *pfd = NULL;
  int32_t *tokens = NULL;
  if (L->n > 0) {
    pfd = malloc((size_t)L->n * sizeof *pfd);
    tokens = malloc((size_t)L->n * 2 * sizeof *tokens);
    if (pfd == NULL || tokens == NULL) {
      ReleaseSRWLockExclusive(&nish_loops_lock);
      free(pfd);
      free(tokens);
      return -12;
    }
  }
  int32_t k = 0;
  int32_t first = L->n > 0 ? L->start % L->n : 0;
  for (int32_t j = 0; j < L->n; j++) {
    int32_t i = (first + j) % L->n;
    const nish_poll_entry *E = &L->e[i];
    if (E->events == 0) continue;
    pfd[k].fd = E->s;
    pfd[k].events = (SHORT)(((E->events & 1) ? POLLRDNORM : 0) | ((E->events & 2) ? POLLWRNORM : 0));
    pfd[k].revents = 0;
    tokens[2 * k] = E->token;
    tokens[2 * k + 1] = i;
    k++;
  }
  ReleaseSRWLockExclusive(&nish_loops_lock);
  if (k == 0) {
    free(pfd);
    free(tokens);
    Sleep(timeout_ms < 0 ? INFINITE : (DWORD)timeout_ms);
    return 0;
  }
  int got = nish_wsa() ? WSAPoll(pfd, (ULONG)k, timeout_ms < 0 ? -1 : timeout_ms) : -2;
  if (got < 0) {
    int32_t r = got == -2 ? -5 : nish_net_fail();
    free(pfd);
    free(tokens);
    return r;
  }
  int32_t *out = (int32_t *)ready->data;
  int n = 0;
  int32_t last = -1;
  for (int32_t j = 0; j < k && n < max; j++) {
    SHORT r = pfd[j].revents;
    if (r == 0) continue;
    int32_t ev = ((r & (POLLRDNORM | POLLRDBAND)) ? 1 : 0) | ((r & POLLWRNORM) ? 2 : 0) |
                 ((r & (POLLHUP | POLLERR | POLLNVAL)) ? 4 : 0);
    out[2 * n] = tokens[2 * j];
    out[2 * n + 1] = ev;
    n++;
    last = tokens[2 * j + 1];
  }
  /* The next wait starts after the table entry last reported: `last` is its
     index in the table, not in `pfd`, which skips the entries that watch
     nothing. */
  free(pfd);
  free(tokens);
  AcquireSRWLockExclusive(&nish_loops_lock);
  L = nish_poll_loop_at(loop);
  if (L != NULL && last >= 0) L->start = last + 1;
  ReleaseSRWLockExclusive(&nish_loops_lock);
  return n;
}

/* No ring sets on Windows: the batch waits are `pollWait`. */
int32_t nish_poll_wait_batch(int32_t loop, nish_array *ready, int32_t timeout_ms, int32_t min_events,
                             int32_t max_wait_ms) {
  (void)min_events;
  (void)max_wait_ms;
  return nish_poll_wait(loop, ready, timeout_ms);
}

int32_t nish_poll_wait_batch_us(int32_t loop, nish_array *ready, int32_t timeout_ms, int32_t min_events,
                                int32_t max_wait_us) {
  (void)min_events;
  (void)max_wait_us;
  return nish_poll_wait(loop, ready, timeout_ms);
}

/* `netClose(fd)`. A loop id frees its loop. A socket leaves every loop that
   watches it first, as epoll forgets a closed descriptor, so a handle Windows
   hands out again later is never answered under the old token (RT-W5); that
   costs a scan of every loop's table per close, which a program with a few
   loops does not notice. */
int32_t nish_net_close(int32_t fd) {
  if (fd >= 0 && (fd & 3) == 3) {
    AcquireSRWLockExclusive(&nish_loops_lock);
    nish_poll_loop *L = nish_poll_loop_at(fd);
    if (L != NULL) {
      free(L->e);
      memset(L, 0, sizeof *L);
    }
    ReleaseSRWLockExclusive(&nish_loops_lock);
    return L != NULL ? 0 : -9;
  }
  SOCKET s = NISH_SOCK(fd);
  AcquireSRWLockExclusive(&nish_loops_lock);
  for (int32_t i = 0; i < nish_nloops; i++) {
    nish_poll_loop *L = &nish_loops[i];
    if (!L->used) continue;
    int32_t at = nish_poll_find(L, s);
    if (at >= 0) nish_poll_drop(L, at);
  }
  ReleaseSRWLockExclusive(&nish_loops_lock);
  return closesocket(s) != 0 ? nish_net_fail() : 0;
}

/* `netSetOption`: the same whitelist; Windows has no quick-ACK switch, so
   option 2 is -95, as on Darwin. */
int32_t nish_net_set_option(int32_t fd, int32_t option, int32_t value) {
  if (option == 6) return value < 0 ? -22 : -95;
  /* No socket is joinable here (`nish_net_listeners`). */
  if (option == 7) return value != 1 ? -22 : -95;
  if (option == 8) return (uint32_t)value > 1 ? -22 : -95;
  int level = SOL_SOCKET;
  int name;
  switch (option) {
  case 1:
    level = IPPROTO_TCP;
    name = TCP_NODELAY;
    break;
  case 2:
    return -95;
  case 3:
    name = SO_KEEPALIVE;
    break;
  case 4:
    name = SO_SNDBUF;
    break;
  case 5:
    name = SO_RCVBUF;
    break;
  default:
    return -22;
  }
  if (!nish_net_sock(fd)) return -9;
  return setsockopt(NISH_SOCK(fd), level, name, (const char *)&value, sizeof value) != 0 ? nish_net_fail() : 0;
}

/* `netMss(fd)`: `TCP_MAXSEG` of a connected socket, or -1. */
int32_t nish_net_mss(int32_t fd) {
  if (!nish_net_sock(fd)) return -1;
  nish_sockaddr peer;
  int len = sizeof peer;
  if (getpeername(NISH_SOCK(fd), &peer.sa, &len) != 0) return -1;
  int mss = 0;
  len = sizeof mss;
  if (getsockopt(NISH_SOCK(fd), IPPROTO_TCP, TCP_MAXSEG, (char *)&mss, &len) == 0 && len == sizeof mss && mss > 0)
    return mss;
  return -1;
}

/* `tcpConnect(addr)`: a non-blocking connect, whose start is
   `WSAEWOULDBLOCK` here; any other failure closes the socket. */
int32_t nish_tcp_connect(const nish_array *addr) {
  if (addr->len < NISH_ADDR_BYTES) return -22;
  const unsigned char *p = (const unsigned char *)addr->data;
  int v4 = memcmp(p, nish_mapped_prefix, 12) == 0;
  int32_t fd = nish_net_own(nish_net_raw(v4 ? AF_INET : AF_INET6, SOCK_STREAM));
  if (fd < 0) return fd;
  SOCKET s = NISH_SOCK(fd);
  int one = 1;
  setsockopt(s, IPPROTO_TCP, TCP_NODELAY, (const char *)&one, sizeof one);
  nish_sockaddr sa;
  int n = nish_net_sockaddr(&sa, p, (p[16] << 8) | p[17], v4);
  if (connect(s, &sa.sa, n) != 0 && WSAGetLastError() != WSAEWOULDBLOCK) {
    int32_t e = nish_net_fail();
    closesocket(s);
    return e;
  }
  return fd;
}

int32_t nish_connect_result(int32_t fd) {
  if (!nish_net_sock(fd)) return -9;
  int e = 0;
  int len = sizeof e;
  if (getsockopt(NISH_SOCK(fd), SOL_SOCKET, SO_ERROR, (char *)&e, &len) != 0) return nish_net_fail();
  return e == 0 ? 0 : nish_net_err(e);
}

/* `udpBind`: the same checks, then -95 for every flag: Windows has no
   `SO_REUSEPORT` (1), no GRO (2) and no reuseport program (4). */
int32_t nish_udp_bind(const nish_str *host, int32_t port, int32_t flags) {
  if ((flags & 4) ? (uint32_t)flags > 0xffff || flags < 0x100 || (flags & 0xfb) != 1 : (uint32_t)flags > 3)
    return -22;
  if (flags != 0) return -95;
  return nish_net_bound(host, port, SOCK_DGRAM, flags, 0);
}

/* The family of the socket `s`, so a mapped IPv4 destination is sent as an
   IPv4 address from an IPv4 socket and as its mapped form from an IPv6 one. */
static int nish_net_family(SOCKET s) {
  nish_sockaddr me;
  int n = sizeof me;
  return getsockname(s, &me.sa, &n) == 0 ? me.sa.sa_family : AF_INET6;
}

/* One datagram to the 18-byte address at `p`, through `s` of family `af`.
   An IPv6 destination from an IPv4 socket is `WSAEAFNOSUPPORT`, -97, before
   any `sendto`, as Linux answers it; Winsock's own answer varies. */
static int nish_net_send_one(SOCKET s, int af, const char *data, int64_t len, const unsigned char *p) {
  int v4 = af == AF_INET && memcmp(p, nish_mapped_prefix, 12) == 0;
  if (af == AF_INET && !v4) {
    WSASetLastError(WSAEAFNOSUPPORT);
    return -1;
  }
  nish_sockaddr sa;
  int n = nish_net_sockaddr(&sa, p, (p[16] << 8) | p[17], v4);
  return sendto(s, data, len > INT_MAX ? INT_MAX : (int)len, 0, &sa.sa, n);
}

/* `udpSendTo`: one `sendto`. Windows has neither UDP segmentation offload
   for a program to ask for nor an ECN mark it sets per datagram, so a
   `segment` or `ecn` above 0 is -95, as on Darwin. */
int32_t nish_udp_send_to(int32_t fd, const nish_array *buf, int64_t off, int64_t len, const nish_array *to,
                         int32_t segment, int32_t ecn) {
  if (to->len < NISH_ADDR_BYTES || (uint32_t)segment > 65535 || (uint32_t)ecn > 3) return -22;
  if (segment > 0 || ecn > 0) return -95;
  if (!nish_net_sock(fd)) return -9;
  SOCKET s = NISH_SOCK(fd);
  int n = nish_net_send_one(s, nish_net_family(s), buf->data + off, len, (const unsigned char *)to->data);
  return n < 0 ? nish_net_fail() : n;
}

/* `udpRecvFrom`: one `recvfrom`; `meta` is 0, 0, as on Darwin. A datagram
   longer than the room is `WSAEMSGSIZE` with the room filled, which Linux
   answers as the room's length, so it is answered that way here. */
int32_t nish_udp_recv_from(int32_t fd, nish_array *buf, int64_t off, int64_t len, nish_array *from,
                           nish_array *meta) {
  if (from->len < NISH_ADDR_BYTES || meta->len < 2) return -22;
  if (!nish_net_sock(fd)) return -9;
  nish_sockaddr s;
  int n = sizeof s;
  int room = len > INT_MAX ? INT_MAX : (int)len;
  int got = recvfrom(NISH_SOCK(fd), buf->data + off, room, 0, &s.sa, &n);
  if (got < 0) {
    if (WSAGetLastError() != WSAEMSGSIZE) return nish_net_fail();
    got = room;
  }
  int32_t info[2] = {0, 0};
  memcpy(meta->data, info, sizeof info);
  nish_net_put(from, &s, n);
  return got;
}

#define NISH_BATCH_MAX 1024

/* Element `i` of an `i32[]`. */
static int32_t nish_i32_at(const nish_array *a, int32_t i) {
  int32_t v;
  memcpy(&v, a->data + (size_t)i * 4, sizeof v);
  return v;
}

/* `udpSendBatch`: the same checks as Linux's, every one before the first
   send; then one `sendto` a datagram, since Winsock has no `sendmmsg`. A
   failure on the first is answered, on a later one the count sent. */
int32_t nish_udp_send_batch(int32_t fd, const nish_array *buf, const nish_array *offs, const nish_array *lens,
                            const nish_array *addrs, const nish_array *addr_offs, const nish_array *segs,
                            const nish_array *ecns, int32_t n) {
  if (n < 0) return -22;
  if (n > NISH_BATCH_MAX) n = NISH_BATCH_MAX;
  if (offs->len < (uint64_t)n || lens->len < (uint64_t)n || addr_offs->len < (uint64_t)n || segs->len < (uint64_t)n ||
      ecns->len < (uint64_t)n)
    return -22;
  int offload = 0;
  for (int32_t i = 0; i < n; i++) {
    int64_t o = nish_i32_at(offs, i), l = nish_i32_at(lens, i), a = nish_i32_at(addr_offs, i);
    int32_t sg = nish_i32_at(segs, i), e = nish_i32_at(ecns, i);
    if (o < 0 || l < 0 || (uint64_t)(o + l) > buf->len || a < 0 || (uint64_t)(a + NISH_ADDR_BYTES) > addrs->len ||
        (uint32_t)sg > 65535 || (uint32_t)e > 3)
      return -22;
    offload |= sg > 0 || e > 0;
  }
  if (offload) return -95;
  if (!nish_net_sock(fd)) return -9;
  SOCKET s = NISH_SOCK(fd);
  int af = n > 0 ? nish_net_family(s) : 0;
  int32_t done = 0;
  for (; done < n; done++) {
    const unsigned char *p = (const unsigned char *)addrs->data + nish_i32_at(addr_offs, done);
    if (nish_net_send_one(s, af, buf->data + nish_i32_at(offs, done), nish_i32_at(lens, done), p) < 0) {
      if (done == 0) return nish_net_fail();
      break;
    }
  }
  return done;
}

/* `udpRecvBatch`: the same checks, then one `recvfrom` a datagram until one
   would wait; a failure before the first is answered. */
int32_t nish_udp_recv_batch(int32_t fd, nish_array *buf, int32_t stride, int32_t n, nish_array *lens,
                            nish_array *from) {
  if (n < 0 || stride < 0 || (n > 0 && stride == 0)) return -22;
  if (n > NISH_BATCH_MAX) n = NISH_BATCH_MAX;
  if ((uint64_t)n * (uint64_t)stride > buf->len || lens->len < (uint64_t)n ||
      from->len < (uint64_t)n * NISH_ADDR_BYTES)
    return -22;
  if (!nish_net_sock(fd)) return -9;
  int32_t done = 0;
  for (; done < n; done++) {
    nish_sockaddr s;
    int sl = sizeof s;
    int got = recvfrom(NISH_SOCK(fd), buf->data + (size_t)done * (size_t)stride, stride, 0, &s.sa, &sl);
    if (got < 0) {
      if (WSAGetLastError() != WSAEMSGSIZE) {
        if (done == 0) return nish_net_fail();
        break;
      }
      got = stride;
    }
    int32_t g = got;
    memcpy(lens->data + (size_t)done * 4, &g, 4);
    nish_array one = {NISH_ADDR_BYTES, NISH_ADDR_BYTES, from->data + (size_t)done * NISH_ADDR_BYTES};
    nish_net_put(&one, &s, sl);
  }
  return done;
}

/* A Unix socket's path. Windows' `AF_UNIX` names a file and has no abstract
   namespace, so a leading `@` is -95, as on Darwin. The bytes go to Winsock
   as they are; it reads them in the ANSI code page, so a name outside ASCII
   may name a different file than its UTF-8 spelling would (RT-W6). */
static int32_t nish_unix_addr(const nish_str *path, struct sockaddr_un *s, int *n) {
  const char *p = path->data;
  uint64_t len = path->len;
  memset(s, 0, sizeof *s);
  s->sun_family = AF_UNIX;
  if (len == 0 || strlen(p) != len || (len == 1 && p[0] == '@')) return -22;
  if (p[0] == '@') return -95;
  if (len + 1 > sizeof s->sun_path) return -36;
  memcpy(s->sun_path, p, len);
  *n = (int)(offsetof(struct sockaddr_un, sun_path) + len + 1);
  return 0;
}

/* `unixListen` flag 1 after the path was found taken, as Darwin answers it:
   nothing there is 0 (bind again), a file that is not a socket's is -17, and
   a socket's file (a reparse point on Windows) is -95 and left alone, since
   no probe can tell a dead one from a full backlog. */
static int32_t nish_unix_stale(const char *path) {
  DWORD a = GetFileAttributesA(path);
  if (a == INVALID_FILE_ATTRIBUTES) return GetLastError() == ERROR_FILE_NOT_FOUND ? 0 : -5;
  return (a & FILE_ATTRIBUTE_REPARSE_POINT) ? -95 : -17;
}

/* A listening Unix stream socket at `path`. Windows has no mode bits for
   the socket's file: it takes the ACL its directory hands down, so the
   directory is the boundary the 0600 of the other platforms draws (RT-W7).
   A failure after the bind closes the socket and deletes the file. */
static int32_t nish_unix_bound(const nish_str *path, int32_t backlog, int32_t flags) {
  if ((uint32_t)flags > 1) return -22;
  struct sockaddr_un a;
  int n;
  int32_t e = nish_unix_addr(path, &a, &n);
  if (e < 0) return e;
  int32_t fd = nish_net_own(nish_net_raw(AF_UNIX, SOCK_STREAM));
  if (fd < 0) return fd;
  SOCKET s = NISH_SOCK(fd);
  int bound = bind(s, (struct sockaddr *)&a, n);
  if (bound != 0 && WSAGetLastError() == WSAEADDRINUSE && (flags & 1)) {
    int32_t stale = nish_unix_stale(a.sun_path);
    if (stale != 0) {
      closesocket(s);
      return stale;
    }
    bound = bind(s, (struct sockaddr *)&a, n);
  }
  if (bound != 0) {
    e = nish_net_fail();
    closesocket(s);
    return e;
  }
  if (listen(s, backlog) != 0) {
    e = nish_net_fail();
    closesocket(s);
    DeleteFileA(a.sun_path);
    return e;
  }
  return fd;
}

int32_t nish_unix_listen(const nish_str *path, int32_t backlog, int32_t flags) {
  return nish_unix_bound(path, backlog, flags);
}

/* `unixListenMode`: refused at compile time on Windows (wp79 §3.2); a call
   that gets here anyway is checked as elsewhere, then -95. */
int32_t nish_unix_listen_mode(const nish_str *path, int32_t backlog, int32_t flags, int32_t mode) {
  (void)backlog;
  (void)flags;
  if ((uint32_t)mode > 0777) return -22;
  if (path->len > 0 && path->data[0] == '@') return -22;
  return -95;
}

int32_t nish_unix_connect(const nish_str *path) {
  struct sockaddr_un a;
  int n;
  int32_t e = nish_unix_addr(path, &a, &n);
  if (e < 0) return e;
  int32_t fd = nish_net_own(nish_net_raw(AF_UNIX, SOCK_STREAM));
  if (fd < 0) return fd;
  SOCKET s = NISH_SOCK(fd);
  if (connect(s, (struct sockaddr *)&a, n) != 0 && WSAGetLastError() != WSAEWOULDBLOCK) {
    e = nish_net_fail();
    closesocket(s);
    return e;
  }
  return fd;
}

int32_t nish_unix_accept(int32_t fd) {
  if (!nish_net_sock(fd)) return -9;
  SOCKET c = accept(NISH_SOCK(fd), NULL, NULL);
  return c == INVALID_SOCKET ? nish_net_fail() : nish_net_own(c);
}

/* `unixSocketPair(1, fds)`: Windows has no `socketpair`, so the pair is a
   listener on a fresh path in the temporary directory, named from 16 random
   bytes, one connect and one accept, all blocking, after which the listener
   is closed and its file deleted. Another process could connect to that
   path in the moment it exists, so the accepted end's peer process
   (`SIO_AF_UNIX_GETPEERPID`) must be this one, or both ends are closed and
   the pair is refused (RT-W8). When the AF_UNIX pair fails for any reason
   the pair is made over loopback TCP instead (`nish_net_pair_tcp`), which
   checks its own peer: a Windows without AF_UNIX (before 10 1803, and Wine)
   takes that form, and so does windows-latest, where the AF_UNIX pair
   answered -5 for a cause not yet found (docs/security/runtime.md, RT-W8).
   Kind 2 (`SOCK_SEQPACKET`) does not exist on Windows and is -95. */
static int32_t nish_net_pair_unix(SOCKET *pc, SOCKET *pd);
static int32_t nish_net_pair_tcp(SOCKET *pc, SOCKET *pd);
int32_t nish_unix_socket_pair(int32_t kind, nish_array *fds) {
  if ((kind != 1 && kind != 2) || fds->len < 2) return -22;
  if (kind == 2) return -95;
  SOCKET c = INVALID_SOCKET, d = INVALID_SOCKET;
  int32_t e = nish_net_pair_unix(&c, &d);
  if (e != 0) e = nish_net_pair_tcp(&c, &d);
  if (e != 0) return e;
  int32_t x = nish_net_own(c);
  if (x < 0) {
    closesocket(d);
    return x;
  }
  int32_t y = nish_net_own(d);
  if (y < 0) {
    closesocket(c);
    return y;
  }
  int32_t *out = (int32_t *)fds->data;
  out[0] = x;
  out[1] = y;
  return 0;
}

/* The AF_UNIX pair above: -97 when this Windows has no AF_UNIX, and -5 when
   the accepted end's peer is another process. */
static int32_t nish_net_pair_unix(SOCKET *pc, SOCKET *pd) {
  struct sockaddr_un a;
  memset(&a, 0, sizeof a);
  a.sun_family = AF_UNIX;
  DWORD dir = GetTempPathA(sizeof a.sun_path, a.sun_path);
  unsigned char r[16];
  if (dir == 0 || dir + 2 * sizeof r + 6 > sizeof a.sun_path) return -36;
  if (BCryptGenRandom(NULL, r, sizeof r, BCRYPT_USE_SYSTEM_PREFERRED_RNG) != 0) return -5;
  char *p = a.sun_path + dir;
  for (size_t i = 0; i < sizeof r; i++) {
    *p++ = "0123456789abcdef"[r[i] >> 4];
    *p++ = "0123456789abcdef"[r[i] & 15];
  }
  memcpy(p, ".sock", 6);
  int n = (int)(offsetof(struct sockaddr_un, sun_path) + strlen(a.sun_path) + 1);
  SOCKET l = nish_net_raw(AF_UNIX, SOCK_STREAM);
  if (l == INVALID_SOCKET) return nish_net_fail();
  int32_t e = 0;
  SOCKET c = INVALID_SOCKET, d = INVALID_SOCKET;
  if (bind(l, (struct sockaddr *)&a, n) != 0) {
    e = nish_net_fail();
    closesocket(l);
    return e;
  }
  if (listen(l, 1) != 0 || (c = nish_net_raw(AF_UNIX, SOCK_STREAM)) == INVALID_SOCKET ||
      connect(c, (struct sockaddr *)&a, n) != 0 || (d = accept(l, NULL, NULL)) == INVALID_SOCKET)
    e = nish_net_fail();
  closesocket(l);
  DeleteFileA(a.sun_path);
  if (e == 0) {
    ULONG pid = 0;
    DWORD got = 0;
    if (WSAIoctl(d, SIO_AF_UNIX_GETPEERPID, NULL, 0, &pid, sizeof pid, &got, NULL, NULL) != 0 ||
        got != sizeof pid || pid != GetCurrentProcessId())
      e = -5;
  }
  if (e != 0) {
    if (c != INVALID_SOCKET) closesocket(c);
    if (d != INVALID_SOCKET) closesocket(d);
    return e;
  }
  *pc = c;
  *pd = d;
  return 0;
}

/* The pair over loopback TCP: a listener on 127.0.0.1 at a port the system
   picks, held exclusively, one connect and one accept, all blocking. Another
   process could connect to that port in the moment it listens, so the
   accepted end's peer address and port must be the connecting end's own, or
   both ends are closed and the call is -5 (RT-W8): a TCP connection's four
   addresses are unique, so no other socket can have them. Both ends send
   at once (`TCP_NODELAY`), as a wake pair needs. */
static int32_t nish_net_pair_tcp(SOCKET *pc, SOCKET *pd) {
  struct sockaddr_in a, mine, peer;
  memset(&a, 0, sizeof a);
  a.sin_family = AF_INET;
  a.sin_addr.s_addr = htonl(INADDR_LOOPBACK);
  int n = (int)sizeof a, nm = (int)sizeof mine, np = (int)sizeof peer, one = 1;
  SOCKET l = nish_net_raw(AF_INET, SOCK_STREAM);
  if (l == INVALID_SOCKET) return nish_net_fail();
  int32_t e = 0;
  SOCKET c = INVALID_SOCKET, d = INVALID_SOCKET;
  if (setsockopt(l, SOL_SOCKET, SO_EXCLUSIVEADDRUSE, (const char *)&one, sizeof one) != 0 ||
      bind(l, (struct sockaddr *)&a, n) != 0 || listen(l, 1) != 0 ||
      getsockname(l, (struct sockaddr *)&a, &n) != 0 ||
      (c = nish_net_raw(AF_INET, SOCK_STREAM)) == INVALID_SOCKET ||
      connect(c, (struct sockaddr *)&a, n) != 0 ||
      (d = accept(l, (struct sockaddr *)&peer, &np)) == INVALID_SOCKET ||
      getsockname(c, (struct sockaddr *)&mine, &nm) != 0)
    e = nish_net_fail();
  closesocket(l);
  if (e == 0 && (np != (int)sizeof peer || peer.sin_family != AF_INET || peer.sin_port != mine.sin_port ||
                 peer.sin_addr.s_addr != mine.sin_addr.s_addr))
    e = -5;
  if (e == 0 && (setsockopt(c, IPPROTO_TCP, TCP_NODELAY, (const char *)&one, sizeof one) != 0 ||
                 setsockopt(d, IPPROTO_TCP, TCP_NODELAY, (const char *)&one, sizeof one) != 0))
    e = nish_net_fail();
  if (e != 0) {
    if (c != INVALID_SOCKET) closesocket(c);
    if (d != INVALID_SOCKET) closesocket(d);
    return e;
  }
  *pc = c;
  *pd = d;
  return 0;
}

/* Descriptor passing and peer credentials are refused at compile time on
   Windows (wp79 §3.2): Winsock has no `SCM_RIGHTS`. A call that gets here
   anyway is checked as elsewhere, then -95. */
int32_t nish_send_fd(int32_t sock, int32_t fd, const nish_array *buf, int64_t off, int64_t len) {
  (void)sock;
  (void)buf;
  (void)off;
  return len == 0 || fd < 0 ? -22 : -95;
}

int32_t nish_recv_fd(int32_t sock, nish_array *buf, int64_t off, int64_t len, nish_array *fd) {
  (void)sock;
  (void)buf;
  (void)off;
  if (len == 0 || fd->len < 1) return -22;
  ((int32_t *)fd->data)[0] = -1;
  return -95;
}

int32_t nish_peer_credentials(int32_t fd, nish_array *out) {
  (void)fd;
  return out->len < 3 ? -22 : -95;
}

/* The cap on what `nishdns_config_read` writes: 64 KiB, far past the
   `DNS_MAX_SERVERS` and `DNS_MAX_SEARCH_BYTES` a parse keeps (DNS-9). */
#define NISHDNS_CONFIG_MAX ((uint64_t)65536)

/* Appends `len` bytes of `text` at `*at`, or only counts them when `buf` is
   NULL. */
static void nishdns_put(uint8_t *buf, uint64_t *at, const char *text, size_t len) {
  if (buf != NULL) memcpy(buf + *at, text, len);
  *at += len;
}

/* Writes `info`'s servers and domain as resolv.conf lines into `buf`, which
   holds what a counting call (`buf` NULL) answered, and answers the bytes. */
static uint64_t nishdns_text(const FIXED_INFO *info, uint8_t *buf) {
  uint64_t at = 0;
  for (const IP_ADDR_STRING *s = &info->DnsServerList; s != NULL; s = s->Next) {
    size_t len = strnlen(s->IpAddress.String, sizeof s->IpAddress.String);
    if (len == 0) continue;
    nishdns_put(buf, &at, "nameserver ", 11);
    nishdns_put(buf, &at, s->IpAddress.String, len);
    nishdns_put(buf, &at, "\n", 1);
  }
  size_t dlen = strnlen(info->DomainName, sizeof info->DomainName);
  if (dlen > 0) {
    nishdns_put(buf, &at, "search ", 7);
    nishdns_put(buf, &at, info->DomainName, dlen);
    nishdns_put(buf, &at, "\n", 1);
  }
  return at;
}

/* The resolver settings `GetNetworkParams` reports, as the resolv.conf text
   `dnsParseResolvConf` reads, for `nish/net/dns-host` on Windows (WP79 S4,
   docs/security/dns.md DNS-8): one `nameserver` line per IPv4 server in the
   order Windows lists them, then `search` and the primary domain suffix when
   there is one. It answers the bytes the text needs and writes only when all
   of it fits in `n`, so a first call with `n` 0 sizes the buffer; past
   `NISHDNS_CONFIG_MAX` it answers -27 (EFBIG) and writes nothing. A
   `GetNetworkParams` that fails answers -5 (EIO), and a failed allocation
   -12 (ENOMEM). */
int32_t nishdns_config_read(uint8_t *buf, uint64_t n) {
  ULONG size = 0;
  DWORD r = GetNetworkParams(NULL, &size);
  if (r != ERROR_BUFFER_OVERFLOW && r != ERROR_SUCCESS) return -5;
  FIXED_INFO *info = NULL;
  for (int attempt = 0; attempt < 2; attempt++) {
    free(info);
    info = (FIXED_INFO *)malloc(size == 0 ? sizeof(FIXED_INFO) : size);
    if (info == NULL) return -12;
    r = GetNetworkParams(info, &size);
    if (r != ERROR_BUFFER_OVERFLOW) break;
  }
  if (r != ERROR_SUCCESS) {
    free(info);
    return -5;
  }
  uint64_t need = nishdns_text(info, NULL);
  if (need <= NISHDNS_CONFIG_MAX && need <= n && buf != NULL) nishdns_text(info, buf);
  free(info);
  return need > NISHDNS_CONFIG_MAX ? -27 : (int32_t)need;
}
#else
#if defined(__linux__)
/* glibc declares `accept4` only with this feature macro. */
#define _GNU_SOURCE
#endif
#include <arpa/inet.h>
#include <errno.h>
#include <fcntl.h>
#include <netinet/in.h>
#include <netinet/tcp.h>
#include <stddef.h>
#include <stdint.h>
#include <stdlib.h>
#include <string.h>
#include <sys/resource.h>
#include <sys/socket.h>
#include <sys/stat.h>
#include <sys/un.h>
#include <unistd.h>
#if defined(__linux__)
#include <linux/filter.h>
#include <netinet/udp.h>
#include <poll.h>
#include <signal.h>
#include <stdio.h>
#include <sys/epoll.h>
#include <time.h>
/* glibc before 2.29 names neither; the numbers are the kernel's ABI. */
#ifndef UDP_SEGMENT
#define UDP_SEGMENT 103
#endif
#ifndef UDP_GRO
#define UDP_GRO 104
#endif
/* Linux 4.5's; a header older than the kernel may not name it. */
#ifndef SO_ATTACH_REUSEPORT_CBPF
#define SO_ATTACH_REUSEPORT_CBPF 51
#endif
#else
#include <limits.h>
#include <sys/event.h>
#include <sys/time.h>
#endif

#include "nish.h"

#if defined(__linux__)
/* The inode number. Linux takes it from one counter (`get_next_ino`) that
   sockets share with pipes and other pseudo-filesystems, in batches per CPU, so
   it is neither dense nor in order. These 31 bits of one can come round again
   only once the counter has given out about 2^31 more. */
static unsigned int nish_join_id(int fd) {
  struct stat st;
  return fstat(fd, &st) == 0 ? (unsigned int)st.st_ino & ~NISH_JOIN_CHOSEN : 0;
}
#endif

/* The bytes an address takes in a caller's `u8[]`. */
#define NISH_ADDR_BYTES 18

/* One buffer big enough for either family, read as whichever it is. */
typedef union nish_sockaddr {
  struct sockaddr sa;
  struct sockaddr_in v4;
  struct sockaddr_in6 v6;
} nish_sockaddr;

/* The first twelve bytes of an IPv4-mapped IPv6 address. */
static const unsigned char nish_mapped_prefix[12] = {0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0xff, 0xff};

/* `errno` as the language answers it: negative, and in Linux's numbering for
   the codes a loop branches on. */
static int32_t nish_net_err(int e) {
#if !defined(__linux__)
  if (e == EAGAIN) return -11;
  if (e == EOPNOTSUPP || e == ENOTSUP) return -95;
  if (e == ECONNRESET) return -104;
  if (e == EADDRINUSE) return -98;
  if (e == ECONNREFUSED) return -111;
  if (e == ETIMEDOUT) return -110;
  if (e == ENOTSOCK) return -88;
  if (e == ENAMETOOLONG) return -36;
  if (e == ELOOP) return -40;
  if (e == ENOTCONN) return -107;
#endif
  return -e;
}

/* The same for a call that has just failed. */
static int32_t nish_net_fail(void) { return nish_net_err(errno); }

/* A numeric host into the 16 address bytes: an IPv4 dotted quad as its mapped
   form, or an IPv6 literal. No name resolution. 1 when it parsed. A string
   with a NUL inside is not a literal, however the part before it reads. */
static int nish_net_parse(const nish_str *s, unsigned char a[16]) {
  const char *host = s->data;
  if (strlen(host) != s->len) return 0;
  if (inet_pton(AF_INET, host, a + 12) == 1) {
    memcpy(a, nish_mapped_prefix, 12);
    return 1;
  }
  return inet_pton(AF_INET6, host, a) == 1;
}

/* `a` and `port` as a socket address of the family `v4` names. `noinline`:
   three calls share one body, which inlined into each was 42 bytes more of
   `.text` than the calls cost. */
__attribute__((noinline)) static socklen_t nish_net_sockaddr(nish_sockaddr *s, const unsigned char a[16],
                                                             int32_t port, int v4) {
  memset(s, 0, sizeof *s);
  if (v4) {
    s->v4.sin_family = AF_INET;
    s->v4.sin_port = htons((uint16_t)port);
    memcpy(&s->v4.sin_addr, a + 12, 4);
    return sizeof s->v4;
  }
  s->v6.sin6_family = AF_INET6;
  s->v6.sin6_port = htons((uint16_t)port);
  memcpy(&s->v6.sin6_addr, a, 16);
  return sizeof s->v6;
}

/* A socket that is non-blocking and close-on-exec from the moment it exists
   on Linux, and from the `fcntl` after it on Darwin, where a child another
   thread spawns in between can inherit it. Darwin's `SO_NOSIGPIPE` is set
   here too, because it is a property of the socket rather than of the call. */
#if !defined(__linux__)
static int nish_net_setup(int fd) {
  int one = 1;
  if (fd >= 0) {
    fcntl(fd, F_SETFD, FD_CLOEXEC);
    fcntl(fd, F_SETFL, O_NONBLOCK);
    setsockopt(fd, SOL_SOCKET, SO_NOSIGPIPE, &one, sizeof one);
  }
  return fd;
}
#define NISH_NOSIGNAL 0
#else
#define NISH_NOSIGNAL MSG_NOSIGNAL
#endif

/* Raises the soft `RLIMIT_NOFILE` to the hard limit, once per process, as Go
   and Node do at start-up: a server is otherwise held to the soft limit it
   inherits, often 1024 (256 on macOS), though the hard limit is usually far
   higher. Every call here that makes a descriptor out of nothing calls it
   first, so a program that never touches `nish:net` keeps the limit it was
   given. Darwin's `setrlimit` refuses a soft limit above `OPEN_MAX`, and an
   unlimited hard limit is the usual case there, so the raise stops at
   `OPEN_MAX`. A failure is ignored: the program keeps the limit it had, and
   the call that wanted a descriptor answers -24 when it meets it. The flag is
   claimed atomically because `scope()` tasks can make their first sockets at
   the same moment; a task that loses the claim goes on before the raise lands,
   and holds no more descriptors than it could before. Children `spawn` starts
   inherit the raised soft limit (docs/security/runtime.md, RT-54). */
static void nish_net_raise_nofile(void) {
  static int raised;
  if (__atomic_exchange_n(&raised, 1, __ATOMIC_RELAXED)) return;
  struct rlimit r;
  if (getrlimit(RLIMIT_NOFILE, &r) != 0) return;
  rlim_t want = r.rlim_max;
#if !defined(__linux__)
  if (want > (rlim_t)OPEN_MAX) want = (rlim_t)OPEN_MAX;
#else
  /* Every descriptor stays below 2^20, where slot handles begin. */
  if (want > (rlim_t)(1 << 20)) want = (rlim_t)(1 << 20);
#endif
  if (r.rlim_cur >= want) return;
  r.rlim_cur = want;
  setrlimit(RLIMIT_NOFILE, &r);
}

static int nish_net_socket(int family, int type) {
  nish_net_raise_nofile();
#if defined(__linux__)
  int fd = socket(family, type | SOCK_NONBLOCK | SOCK_CLOEXEC, 0);
#else
  int fd = nish_net_setup(socket(family, type, 0));
#endif
  nish_join_clear(fd);
  return fd;
}

/* `netAddress(out, host, port)`: the 18-byte form of a numeric host and a
   port, or -22 for a host that is not a literal, a port outside 0..65535 or
   an `out` shorter than 18 bytes. */
int32_t nish_net_address(nish_array *out, const nish_str *host, int32_t port) {
  unsigned char a[16];
  if (out->len < NISH_ADDR_BYTES || (uint32_t)port > 65535 || !nish_net_parse(host, a)) return -22;
  memcpy(out->data, a, 16);
  out->data[16] = (char)(port >> 8);
  out->data[17] = (char)port;
  return 0;
}

/* Slot handles (WP63 S2, docs/wp63-iouring-net.md §5). A listener opened
   with `tcpListenFlags` flag 8 on Linux accepts into an io_uring set
   (runtime-uring.c) rather than into descriptors, so a connection costs a
   slot in a ring's file table instead of an entry in the process's: a set of
   N rings holds N times RLIMIT_NOFILE connections in N + 1 descriptors.

   A handle is still an `i32`. Below 2^20 it is a descriptor, which is why
   `nish_net_raise_nofile` stops the soft limit at 2^20 on Linux. At or above
   it, `2^20 + set * 2^26 + ring * 2^B + field` names a slot: each ring
   listener's set has 2^26 handles, split into 2^(26 - B) rings of 2^B, and
   `field` is `slot | (gen % G) << S`, with S the least power of two's
   exponent that holds `slots` and `G = 2^(B - S)` the generations a slot's
   handles cycle through, so decoding is a shift and two masks, no division,
   and a slot field at or past `slots` (possible when `slots` is not a power
   of two) is refused. B is `max(20, S + 6)`, which leaves G at 64 or more:
   20 for a ring of up to 16,384 slots, so 64 rings (`NR_RINGS`) a set, and
   22 for one of 65,536, so 16. A set
   holds about 2^20 connections either way. A close moves the slot's
   generation on, so the handle a program closed answers -9 at once and does
   not reach the next connection in that slot until the slot has been reused
   G times (1,024 at a limit of 1,024, 64 at one of 20,000; never fewer
   than 64; NURING-54). At
   most `NR_SETS` ring listeners exist in a process, which keeps every handle
   below 2^31; their ids are not reused, so a closed listener's handles
   answer -9 for good.

   A ring holds RLIMIT_NOFILE slots, the most io_uring lets one ring's table
   have, up to 16,384 (`NR_SLOTS_MAX`), or up to 65,536 (`NR_SLOTS_WIDE`) for
   a listener opened with `NET_LISTEN_RING_WIDE`. Each ring is a pass's
   io_uring_enter and its eventfd, so fewer, wider rings cost a busy loop
   less (measured: 3.5 points of one CPU at 250,000 connections); each slot
   costs about 110 bytes a ring up front, so a ring of 65,536 is about 7 MB
   where one of 16,384 is about 1.8 MB, which is why it is asked for.

   `netShutdown` queues an io_uring SHUTDOWN behind the slot's sends, so the
   peer reads every byte written before it and then the FIN (NURING-39);
   `netMss` answers -1, its "not known", for a slot. Every other call that
   takes a handle and is not one of the slot paths here (`sendFd`,
   `connectResult`, `peerCredentials`, ...) passes it to the kernel as a
   descriptor, which no process holds at 2^20 or above, so it answers -9
   (EBADF) with nothing to check.

   Readiness keeps the descriptor contract: a read with nothing queued, a write
   to a full send area and an accept with nothing accepted answer -11, and the
   loop reports a slot level-triggered, in the order it became ready. The set
   receives on its own (a multishot recv per slot). A receive of at least
   `NR_VIEW_MIN` bytes that arrives while the slot's receive queue is empty
   stays in the ring's buffer as a view
   (`nish_uring_keep`), and `netRead` copies it straight into the caller's
   array, one copy rather than two; the buffer goes back when the view is read
   out, when the slot closes, or when the program next waits, which copies any
   view still unread into the receive queue first, so a buffer is never held
   across a wait the program did not see. Anything else, and anything a ring
   will not lend (half its buffers are kept for receives), is copied into the
   receive queue at once and the ring's buffer goes back. A write is copied
   into the set's send queue; `NR_AREA` bounds what one slot may hold there
   (NURING-2), and a full area is -11 until the kernel has sent enough. The
   write keeps its copy: the program may reuse its array as soon as netWrite
   returns. A full set, every ring's table full and no ring left to make, is
   -23 from `tcpAccept` (NURING-6): the connection waits in the backlog until a
   close frees a slot. */
#if defined(__linux__)
struct nish_uring_set;
struct nish_uring_event {
  int16_t kind;
  int16_t lent;
  int32_t ring;
  int32_t slot;
  int32_t res;
  const uint8_t *data;
};
_Static_assert(sizeof(struct nish_uring_event) == 24 && offsetof(struct nish_uring_event, lent) == 2 && offsetof(struct nish_uring_event, data) == 16, "runtime-uring.c's event is 24 bytes");
struct nish_uring_opts {
  int32_t slots;
  int32_t rings_max;
  int32_t sq_entries;
  int32_t cq_entries;
  int32_t buf_count;
  int32_t buf_size;
  int32_t taskrun_worth;
};
int32_t nish_uring_probe(void);
int32_t nish_uring_premake(int32_t n, int32_t slots, int32_t *fds);
int32_t nish_uring_pooled(void);
int32_t nish_uring_reserve(struct nish_uring_set *s, int32_t conns);
int32_t nish_uring_open(struct nish_uring_set **out, int32_t listener, const struct nish_uring_opts *opts);
int32_t nish_uring_fd(const struct nish_uring_set *s);
int32_t nish_uring_add_listener(struct nish_uring_set *s, int32_t fd);
int32_t nish_uring_sleep_ms(const struct nish_uring_set *s, int32_t timeout_ms);
int32_t nish_uring_wait(struct nish_uring_set *s, int32_t timeout_ms, struct nish_uring_event *ev, int32_t cap);
int32_t nish_uring_poll(struct nish_uring_set *s, struct nish_uring_event *ev, int32_t cap);
void nish_uring_drain_efd(struct nish_uring_set *s);
int32_t nish_uring_wait_direct(struct nish_uring_set *s, int32_t watch_fd, int32_t min_complete, int64_t timeout_us,
                               int64_t bound_us);
int32_t nish_uring_poll_events(struct nish_uring_set *s, int32_t take);
int32_t nish_uring_send(struct nish_uring_set *s, int32_t ring, int32_t slot, const uint8_t *p, int32_t n);
int32_t nish_uring_close(struct nish_uring_set *s, int32_t ring, int32_t slot);
int32_t nish_uring_shutdown(struct nish_uring_set *s, int32_t ring, int32_t slot, int32_t how);
int64_t nish_uring_queued(const struct nish_uring_set *s, int32_t ring, int32_t slot);
uint8_t *nish_uring_users(const struct nish_uring_set *s, int32_t ring, int32_t *stride);
int32_t nish_uring_full(const struct nish_uring_set *s);
int32_t nish_uring_hold(struct nish_uring_set *s, int32_t ring, int32_t slot, int32_t on);
void nish_uring_destroy(struct nish_uring_set *s);
/* runtime-uring.c's counters; the dump below prints eleven of them. */
struct nish_uring_stats {
  int64_t rings, live, accepting, slots, taskrun_reentries, overflow_drains, nobufs_rearms, send_requeues;
  int64_t accept_errors, accept_pauses, bound_violations, max_accepting_rings, direct_waits, sends;
  int64_t pool_new, pool_held, pool_cached, enters, parked, parked_peak, parked_rearms, taskrun_stale;
  int64_t enters_by[5]; /* submit, wait, taskrun, overflow, wake */
  int64_t arena_sends, arena_pages, arena_capped;
};
void nish_uring_stats(const struct nish_uring_set *s, struct nish_uring_stats *st);
int32_t nish_uring_keep(struct nish_uring_set *s, int32_t lent);
void nish_uring_give(struct nish_uring_set *s, int32_t token);

#define NR_BASE (1 << 20)
#define NR_RINGS 64
/* The layout's widths, as the comment above gives them: 2^26 handles a set,
   B at least 20, and at least 6 bits of generation, so B = max(20, S + 6). */
#define NR_SET_BITS 26
#define NR_RBITS_MIN 20
#define NR_GEN_BITS_MIN 6
#define NR_SETS 31
/* The most bytes one slot may have queued and not yet sent (NURING-2), and
   the receive queue at which the slot's receive is held (NURING-9). */
#define NR_AREA (256 * 1024)
/* What a held slot's queue may still take from the kernel before the cancel
   lands; past it the connection ends with -105 (ENOBUFS). */
#define NR_RECV_MAX (16 * 1024 * 1024)
/* A slot's first receive queue, doubled as it fills: sized for typical small
   HTTP/text requests so a backlog across hundreds of thousands of connections
   does not inflate heap RSS, and freed once drained (NURING-38). */
#define NR_RECV_FIRST 256
/* The most slots per ring: a table is the kernel's memory, sized up front,
   and so is the set's record of each slot. NET_LISTEN_RING_WIDE asks for
   the larger. */
#define NR_SLOTS_MAX 16384
#define NR_SLOTS_WIDE 65536
#define NR_EVENTS 256
/* The most received buffers a set reads in place (views, below) at once. */
#ifndef NR_VIEWS
#define NR_VIEWS 512
#endif
/* The fewest bytes a receive brings for it to be read in place. Below it a
   copy costs less than a view costs to keep and give back: in
   bench/runtime-copies' ring echo cases a view gains from 512 bytes and
   costs instructions at 16 and 200 bytes, so the floor sits at 256, the
   lowest of the floors swept (0, 128, 256, 1,024) that raised no case. A
   second sweep (0, 64, 128, 256) that counts each case's memcpy kept it:
   below 256 a view cuts the receive's copy by about a third and adds more
   than that saves (the README's "The floor swept again"). A copied
   receive also gives its buffer back to the ring at once, which a server
   of many connections sending small requests wants. */
#ifndef NR_VIEW_MIN
#define NR_VIEW_MIN 256
#endif

/* A loop's record of one virtual source, a slot or a ring listener: the loop
   it is in (-1 for none), what it watches and its token, and its place on
   the list of sources that are ready, kept in the order they became so. */
struct nr_vent {
  int32_t loop, events, token;
  uint32_t seen; /* the `nr_epoch` of the batch that last reported it */
  uint8_t listed, is_listener;
  struct nr_vent *prev, *next;
};

/* One slot's connection. `gen` counts the slot's closes; `lingering` is a
   close the program made while bytes were still queued, which ends when they
   are sent, the peer goes or a send fails. `wshut` is a shutdown of the
   write side, after which a write answers -32 as send's EPIPE would.
   What it has received and not yet read is `rbuf` from `roff` to `rlen`,
   or, only while that is empty, its chain of views from `vhead` to `vtail`
   (indices into the set's `views`, plus 1; 0 for none) holding `vbytes`.
   The view fields sit in the record's padding, so a slot costs no more.
   It lives in the user area of its ring slot's record (`nish_uring_users`),
   NR_REC_BYTES apart, after the ring layer's NR_REC_HEAD bytes of the
   slot's own entry. The fields a request reads and writes every time, all
   but `rbuf` and the ready-list entry `v`, come first, so they share the
   record's first 64-byte line with that entry (WP63 §5.9). */
struct nr_conn {
  uint32_t gen;
  uint8_t open, lingering, hup, wblocked, rheld, wshut;
  uint16_t vhead;
  int32_t hup_res, werr;
  uint32_t vbytes;
  uint32_t rlen, roff, rcap;
  uint16_t vtail;
  uint8_t *rbuf;
  struct nr_vent v;
};
_Static_assert(sizeof(void *) != 8 || sizeof(struct nr_conn) == 88, "the view fields fit nr_conn's padding");
/* runtime-uring.c's record: UR_REC_BYTES, its `struct ur_slot` head of 24
   bytes, and a user area of NISH_URING_USER_BYTES. nr_dispatch checks the
   stride the ring answers against NR_REC_BYTES. */
#define NR_REC_BYTES 128
#define NR_REC_HEAD 24
_Static_assert(sizeof(struct nr_conn) <= NR_REC_BYTES - NR_REC_HEAD, "a connection fits its ring slot's user area");
_Static_assert(NR_REC_HEAD + offsetof(struct nr_conn, rbuf) <= 64, "a connection's per-request scalars share the record's first line with the slot's entry");

/* A view: received bytes a read copies from the ring's buffer itself, which
   `nish_uring_keep` holds out of the ring until the read has taken them all
   (`token` gives it back). `conn` is the slot it belongs to (NULL while the
   record is free) and `next` the slot's next view, plus 1. */
struct nr_view {
  struct nr_conn *conn;
  const uint8_t *data;
  uint32_t off, len;
  int32_t token;
  uint16_t next;
};

/* The listeners a `NET_LISTEN_RING_SPREAD` listener accepts from: eight
   SO_REUSEPORT sockets of its port, so eight accept queues, each capped at
   net.core.somaxconn, hold a burst of connections before the kernel drops a
   handshake's last ACK (NURING-57). */
#define NR_SPREAD 8

struct nr_set {
  struct nish_uring_set *u;
  struct nr_vent v; /* the listener's own entry */
  int32_t listener, port, slots, dead, accept_err;
  int32_t rbits; /* B above: log2 of each ring's share of the set's 2^26 handles */
  int32_t sbits; /* S above: the bits of `field` that hold the slot */
  uint32_t smask, gmask; /* 2^S - 1 and G - 1 */
  int32_t accept_once; /* an accept that found memory short, answered by the next tcpAccept */
  int32_t extra[NR_SPREAD - 1], nextra; /* the listeners past the first the set accepts from (flag 32), closed with it */
  uint8_t *conns[NR_RINGS]; /* each ring's slot 0 user area (nr_at), set at its first event */
  uint32_t *fifo; /* accepted (ring << 20 | slot), not yet taken */
  uint32_t fhead, flen, fcap;
  uint32_t *pend; /* wblocked or lingering slots, checked after each pump */
  uint32_t npend, pcap;
  int64_t windows, window_waits; /* batch windows, and the ring waits inside them, for the stats line */
  uint8_t **rcache; /* first-size receive queues given back, reused last in, first out */
  uint32_t nrcache;
  uint8_t **rcache2; /* second-size (NR_RECV_SECOND) queues given back, the same way */
  uint32_t nrcache2;
  struct nr_view *views; /* NR_VIEWS of them, made at the first view */
  uint16_t vfree;        /* the first free view, plus 1 */
  uint32_t nviews;       /* views in use */
};

/* Slot `sl`'s connection in ring `ri`, whose records the set has (conns). */
static inline struct nr_conn *nr_at(const struct nr_set *S, uint32_t ri, uint32_t sl) {
  return (struct nr_conn *)(void *)(S->conns[ri] + (size_t)sl * NR_REC_BYTES);
}

/* Receive queues of NR_RECV_FIRST bytes a set keeps for reuse. Nearly every
   request is one receive into a fresh queue that its read drains and frees,
   and a pass holds more of them than malloc's per-thread cache keeps, so
   kept here they come back hot and cost no allocator call. A pass of 10,000
   keep-alive connections drains about that many at once, so 4,096 sent the
   rest to malloc and free, about 300 instructions a request; 16,384 keep
   them all, at most 4 MiB a set after a burst (NURING-53). */
#define NR_RCACHE 16384

/* The queue a first doubling makes, and how many of them a set keeps: a
   request a little over NR_RECV_FIRST takes one from the cache rather than
   malloc's, at most NR_RCACHE2 * NR_RECV_SECOND bytes, 512 KiB (NURING-53). */
#define NR_RECV_SECOND (NR_RECV_FIRST * 2)
#define NR_RCACHE2 1024

/* A slot's first queue, of `nc` bytes: a kept one of that size, else malloc's. */
static uint8_t *nr_rbuf_take_sz(struct nr_set *S, uint32_t nc) {
  if (nc == NR_RECV_FIRST) {
    if (S->nrcache > 0) return S->rcache[--S->nrcache];
    return malloc(NR_RECV_FIRST);
  }
  if (nc == NR_RECV_SECOND) {
    if (S->nrcache2 > 0) return S->rcache2[--S->nrcache2];
    return malloc(NR_RECV_SECOND);
  }
  return malloc(nc);
}

/* `c`'s queue given back: kept when it is first- or second-size and there is room. */
static void nr_rbuf_give(struct nr_set *S, struct nr_conn *c) {
  if (c->rbuf && c->rcap == NR_RECV_FIRST) {
    if (!S->rcache) S->rcache = malloc(NR_RCACHE * sizeof *S->rcache);
    if (S->rcache && S->nrcache < NR_RCACHE) {
      S->rcache[S->nrcache++] = c->rbuf;
      c->rbuf = NULL;
      return;
    }
  } else if (c->rbuf && c->rcap == NR_RECV_SECOND) {
    if (!S->rcache2) S->rcache2 = malloc(NR_RCACHE2 * sizeof *S->rcache2);
    if (S->rcache2 && S->nrcache2 < NR_RCACHE2) {
      S->rcache2[S->nrcache2++] = c->rbuf;
      c->rbuf = NULL;
      return;
    }
  }
  free(c->rbuf);
  c->rbuf = NULL;
}

/* Views in use across every set: a pollWait with none spills nothing and
   need not look at each set. */
static uint32_t nr_views_live;

/* Received bytes `c` holds and has not read: its queue's and its views'. */
static uint32_t nr_unread(const struct nr_conn *c) { return c->rlen - c->roff + c->vbytes; }

/* `c`'s first view given back to its ring and to the set's free list. */
static void nr_view_drop(struct nr_set *S, struct nr_conn *c) {
  uint16_t i = c->vhead;
  struct nr_view *w = &S->views[i - 1];
  nish_uring_give(S->u, w->token);
  c->vbytes -= w->len - w->off;
  c->vhead = w->next;
  if (!c->vhead) c->vtail = 0;
  w->conn = NULL;
  w->next = S->vfree;
  S->vfree = i;
  S->nviews--;
  nr_views_live--;
}

/* Every view of `c` given back, unread: a close's. */
static void nr_views_drop(struct nr_set *S, struct nr_conn *c) {
  while (c->vhead) nr_view_drop(S, c);
}

/* Reads in place what a DATA event brought, when the set has a view free and
   its ring lets the buffer be kept; the caller has checked that it is at
   least `NR_VIEW_MIN` bytes and that `c`'s queue is empty (so the views stay
   in arrival order behind it). 1 when it did; 0 leaves the bytes to be
   copied, as before views. */
static int nr_view_take(struct nr_set *S, struct nr_conn *c, const struct nish_uring_event *e) {
  if (!S->views) {
    S->views = malloc(NR_VIEWS * sizeof *S->views);
    if (!S->views) return 0;
    for (uint32_t i = 0; i < NR_VIEWS; i++) {
      S->views[i].conn = NULL;
      S->views[i].next = (uint16_t)(i + 2 <= NR_VIEWS ? i + 2 : 0);
    }
    S->vfree = 1;
  }
  if (!S->vfree) return 0;
  int32_t token = nish_uring_keep(S->u, e->lent);
  if (token < 0) return 0;
  uint16_t i = S->vfree;
  struct nr_view *w = &S->views[i - 1];
  S->vfree = w->next;
  S->nviews++;
  nr_views_live++;
  w->conn = c;
  w->data = e->data;
  w->off = 0;
  w->len = (uint32_t)e->res;
  w->token = token;
  w->next = 0;
  if (c->vtail) S->views[c->vtail - 1].next = i; else c->vhead = i;
  c->vtail = i;
  c->vbytes += w->len;
  return 1;
}

/* Copies `c`'s views into its queue, which is empty while it has any, and
   gives their buffers back. -12 when the queue cannot be had, and the views
   stay. */
static int32_t nr_views_spill(struct nr_set *S, struct nr_conn *c) {
  uint32_t n = c->vbytes;
  if (!n) return 0;
  c->rlen = c->roff = 0;
  if (n > c->rcap) {
    uint32_t nc = c->rcap ? c->rcap : NR_RECV_FIRST;
    while (nc < n) nc *= 2;
    uint8_t *p = c->rcap == 0 ? nr_rbuf_take_sz(S, nc) : realloc(c->rbuf, nc);
    if (!p) return -12;
    c->rbuf = p;
    c->rcap = nc;
  }
  while (c->vhead) {
    struct nr_view *w = &S->views[c->vhead - 1];
    memcpy(c->rbuf + c->rlen, w->data + w->off, w->len - w->off);
    c->rlen += w->len - w->off;
    nr_view_drop(S, c);
  }
  return 0;
}

/* A DATA event's receive for `c` when `c` has views or the receive may be
   one: 1 when it is read in place, 0 when it is to be copied (and `c` has no
   views left before it), or the fault that hangs the slot up: -105 past
   `NR_RECV_MAX` unread, -12 when the views cannot be copied out. Out of line,
   so a short receive to a slot with no views takes the path it took before
   views. */
__attribute__((noinline)) static int32_t nr_view_receive(struct nr_set *S, struct nr_conn *c, const struct nish_uring_event *e) {
  uint32_t n = (uint32_t)e->res;
  if ((uint64_t)nr_unread(c) + n > NR_RECV_MAX) return -105;
  if (n >= NR_VIEW_MIN && c->rlen == c->roff && nr_view_take(S, c, e)) return 1;
  /* Bytes that cannot be a view go behind the views in the queue. */
  if (c->vhead && nr_views_spill(S, c) != 0) return -12;
  return 0;
}

/* Every view of the set copied into its slot's queue, so no ring buffer
   stays out longer than one `pollWait` of the program's: the views a wait
   made are for the reads that answer it, and what those leave is copied as
   it was before views. A view whose queue cannot be had stays for its read. */
static void nr_views_spill_all(struct nr_set *S) {
  for (uint32_t i = 0; i < NR_VIEWS && S->nviews > 0; i++) {
    struct nr_conn *c = S->views[i].conn;
    if (c && c->vhead == i + 1) (void)nr_views_spill(S, c);
  }
}

static struct nr_set *nr_sets[NR_SETS];
static int32_t nr_nsets;
/* `netRingState()`: 0 until a listener opens a set (1) or meets a refusal. */
static int32_t nr_state;
static struct nr_vent *nr_head, *nr_tail;

static void nr_unlist(struct nr_vent *v) {
  if (!v->listed) return;
  if (v->prev) v->prev->next = v->next; else nr_head = v->next;
  if (v->next) v->next->prev = v->prev; else nr_tail = v->prev;
  v->prev = v->next = NULL;
  v->listed = 0;
}

static void nr_append(struct nr_vent *v) {
  v->prev = nr_tail;
  v->next = NULL;
  if (nr_tail) nr_tail->next = v; else nr_head = v;
  nr_tail = v;
  v->listed = 1;
}

/* Puts a listed source at the head, so the next wait reports it first. */
static void nr_to_head(struct nr_vent *v) {
  nr_unlist(v);
  v->next = nr_head;
  if (nr_head) nr_head->prev = v; else nr_tail = v;
  nr_head = v;
  v->listed = 1;
}

static struct nr_conn *nr_conn_of(struct nr_vent *v) {
  return (struct nr_conn *)(void *)((char *)v - offsetof(struct nr_conn, v));
}
static struct nr_set *nr_set_of(struct nr_vent *v) {
  return (struct nr_set *)(void *)((char *)v - offsetof(struct nr_set, v));
}

/* Whether the slot's connection has failed: a receive's error or a send's.
   A peer's FIN alone (`hup_res` 0) is not a failure. */
static int nr_failed(const struct nr_conn *c) {
  return c->werr || (c->hup && c->hup_res < 0);
}

/* The readiness bits a source holds now: 1 readable, 2 writable, 4 an error. */
static int32_t nr_bits(struct nr_vent *v) {
  if (v->is_listener) {
    struct nr_set *S = nr_set_of(v);
    return (S->flen > 0 || S->accept_err || S->accept_once) ? 1 : 0;
  }
  struct nr_conn *c = nr_conn_of(v);
  int32_t b = 0;
  if (c->rlen > c->roff || c->vhead || c->hup || c->werr) b |= 1;
  if (nr_failed(c)) b |= 4;
  else if (!c->wblocked) b |= 2;
  return b;
}

/* Puts a source that has become ready at the tail of the list. Inlined: it
   runs on every receive, and a call costs a small one more than its test. */
static inline __attribute__((always_inline)) void nr_touch(struct nr_vent *v) {
  if (v->loop >= 0 && !v->listed && (nr_bits(v) & (v->events | 4))) nr_append(v);
}

static void nr_unregister(struct nr_vent *v) {
  if (v->loop < 0) return;
  nr_unlist(v);
  v->loop = -1;
}

static int nr_push(uint32_t **a, uint32_t *n, uint32_t *cap, uint32_t x) {
  if (*n == *cap) {
    uint32_t c = *cap ? *cap * 2 : 64;
    uint32_t *p = realloc(*a, (size_t)c * sizeof *p);
    if (!p) return -12;
    *a = p;
    *cap = c;
  }
  (*a)[(*n)++] = x;
  return 0;
}

/* The connection a handle names, or NULL for a stale or foreign one. */
static struct nr_conn *nr_decode(int32_t h, struct nr_set **set, int32_t *ring, int32_t *slot) {
  if (h < NR_BASE) return NULL;
  uint32_t x = (uint32_t)h - NR_BASE;
  uint32_t si = x >> NR_SET_BITS;
  if (si >= (uint32_t)nr_nsets) return NULL;
  struct nr_set *S = nr_sets[si];
  uint32_t y = x & ((1u << NR_SET_BITS) - 1);
  uint32_t ri = y >> S->rbits, field = y & ((1u << S->rbits) - 1);
  /* No `ri >= NR_RINGS` test: y is under 2^NR_SET_BITS and nr_layout keeps
     rbits within [NR_RBITS_MIN, NR_SET_BITS], so ri is under NR_RINGS. The
     floor is nr_layout's own; the cap holds while the widest slot count
     leaves NR_GEN_BITS_MIN bits of generation inside a set's handles. */
  _Static_assert(NR_RINGS == 1 << (NR_SET_BITS - NR_RBITS_MIN), "a ring index under the floor of rbits fits NR_RINGS");
  _Static_assert(NR_SLOTS_WIDE <= 1 << (NR_SET_BITS - NR_GEN_BITS_MIN), "nr_layout's rbits for the widest ring stays within a set's handles");
  if (S->dead || !S->conns[ri]) return NULL;
  uint32_t sl = field & S->smask, gm = field >> S->sbits;
  if (sl >= (uint32_t)S->slots) return NULL;
  struct nr_conn *c = nr_at(S, ri, sl);
  if (!c->open || c->lingering || (c->gen & S->gmask) != gm) return NULL;
  *set = S;
  *ring = (int32_t)ri;
  *slot = (int32_t)sl;
  return c;
}

static int32_t nr_encode(const struct nr_set *S, int32_t si, uint32_t ring, uint32_t slot) {
  const struct nr_conn *c = nr_at(S, ring, slot);
  uint32_t field = slot | (c->gen & S->gmask) << S->sbits;
  return (int32_t)((uint32_t)NR_BASE + ((uint32_t)si << NR_SET_BITS) + (ring << S->rbits) + field);
}

/* Ends a slot for good: the set closes it and the slot goes back to the
   accepting job. 1 when done, 0 when the set had no room and it is retried. */
static int nr_finish(struct nr_set *S, uint32_t ring, uint32_t slot) {
  struct nr_conn *c = nr_at(S, ring, slot);
  if (nish_uring_close(S->u, (int32_t)ring, (int32_t)slot) == -11) return 0;
  c->open = 0;
  c->lingering = 0;
  return 1;
}

static void nr_dispatch(struct nr_set *S, const struct nish_uring_event *e) {
  if (e->kind == 5) {
    S->accept_err = e->res < 0 ? e->res : -5;
    nr_touch(&S->v);
    return;
  }
  if (e->kind == 6) {
    /* Memory was short for an accept; the set pauses and accepts again. A
       descriptor's accept answers the errno once, and so does tcpAccept. */
    S->accept_once = e->res < 0 ? e->res : -12;
    nr_touch(&S->v);
    return;
  }
  if (e->ring < 0 || e->ring >= NR_RINGS || e->slot < 0 || e->slot >= S->slots) return;
  if (!S->conns[e->ring]) {
    /* The ring's records hold its connections. A ring whose records are not
       laid out as nr_at reads them (no ring, or another stride) records
       nothing, and an accepted slot is closed at once rather than left open
       in the ring for good. */
    int32_t stride = 0;
    uint8_t *users = nish_uring_users(S->u, e->ring, &stride);
    if (!users || stride != NR_REC_BYTES) {
      if (e->kind == 1) (void)nish_uring_close(S->u, e->ring, e->slot);
      return;
    }
    S->conns[e->ring] = users;
  }
  struct nr_conn *c = nr_at(S, (uint32_t)e->ring, (uint32_t)e->slot);
  if (e->kind == 1) {
    /* nr_close freed the queue of a slot reused here (NURING-38). */
    uint32_t gen = c->gen;
    memset(c, 0, sizeof *c);
    c->gen = gen;
    c->open = 1;
    c->v.loop = -1;
    uint32_t i = (S->fhead + S->flen) % (S->fcap ? S->fcap : 1);
    if (S->flen == S->fcap) {
      /* Grow the ring buffer, unrolled into the new array from its head. */
      uint32_t nc = S->fcap ? S->fcap * 2 : 64;
      uint32_t *p = malloc((size_t)nc * sizeof *p);
      if (!p) {
        (void)nr_finish(S, (uint32_t)e->ring, (uint32_t)e->slot);
        return;
      }
      for (uint32_t k = 0; k < S->flen; k++) p[k] = S->fifo[(S->fhead + k) % S->fcap];
      free(S->fifo);
      S->fifo = p;
      S->fcap = nc;
      S->fhead = 0;
      i = S->flen;
    }
    S->fifo[i] = (uint32_t)e->ring << 20 | (uint32_t)e->slot;
    S->flen++;
    nr_touch(&S->v);
    return;
  }
  if (!c->open) return;
  if (e->kind == 2) {
    /* Bytes after the slot has hung up, here or by the kernel, are dropped,
       so a read never runs past the failure it reports. */
    if (c->lingering || c->hup || e->res <= 0) return;
    uint32_t n = (uint32_t)e->res;
    int32_t fault;
    if (c->vhead || n >= NR_VIEW_MIN) {
      fault = nr_view_receive(S, c, e);
      if (fault > 0) goto queued;
      if (fault < 0) goto failed;
    }
    fault = -105;
    if ((uint64_t)(c->rlen - c->roff) + n > NR_RECV_MAX) goto failed;
    fault = -12;
    if (c->rlen + n > c->rcap) {
      if (c->roff > 0) {
        memmove(c->rbuf, c->rbuf + c->roff, c->rlen - c->roff);
        c->rlen -= c->roff;
        c->roff = 0;
      }
      if (c->rlen + n > c->rcap) {
        uint32_t nc = c->rcap ? c->rcap : NR_RECV_FIRST;
        while (nc < c->rlen + n) nc *= 2;
        uint8_t *p = c->rcap == 0 ? nr_rbuf_take_sz(S, nc) : realloc(c->rbuf, nc);
        if (!p) goto failed;
        c->rbuf = p;
        c->rcap = nc;
      }
    }
    memcpy(c->rbuf + c->rlen, e->data, n);
    c->rlen += n;
    goto queued;
  failed:
    c->hup = 1;
    c->hup_res = fault;
    nr_touch(&c->v);
    return;
  queued:
    if (!c->rheld && nr_unread(c) >= NR_AREA && nish_uring_hold(S->u, e->ring, e->slot, 1) == 0) c->rheld = 1;
  } else if (e->kind == 3) {
    /* The first hangup is the one a read reports: a later one, such as the
       kernel's after a -105 here, does not overwrite it (NURING-27). */
    if (!c->hup) {
      c->hup = 1;
      c->hup_res = e->res;
    }
  } else if (e->kind == 4) {
    if (!c->werr) c->werr = e->res < 0 ? e->res : -5;
  }
  if (c->lingering && nr_failed(c)) (void)nr_finish(S, (uint32_t)e->ring, (uint32_t)e->slot);
  else nr_touch(&c->v);
}

/* How many events ahead of the one being dispatched nr_pump asks the cache
   for that one's connection. */
#define NR_AHEAD 8

/* Asks the cache for both lines of the slot record `e` names: the slot's
   entry and the connection's scalars in the first, `rbuf` and the ready-list
   entry in the second. nr_dispatch checks the event itself. */
static void nr_prefetch(const struct nr_set *S, const struct nish_uring_event *e) {
  if (e->ring < 0 || e->ring >= NR_RINGS || e->slot < 0 || e->slot >= S->slots || !S->conns[e->ring]) return;
  const char *c = (const char *)nr_at(S, (uint32_t)e->ring, (uint32_t)e->slot);
  __builtin_prefetch(c, 1);
  __builtin_prefetch(c + sizeof(struct nr_conn) - 1, 1);
}

/* Takes every event the set holds, and hands the set what it has queued.
   Then the slots waiting on their send areas: a write-blocked one whose area
   has room is ready again, and a lingering close whose bytes are gone ends. */
static void nr_pump(struct nr_set *S) {
  struct nish_uring_event ev[NR_EVENTS];
  for (int round = 0; round < 64; round++) {
    int n = nish_uring_poll(S->u, ev, NR_EVENTS);
    if (n <= 0) break;
    /* Each event's connection is one record among the set's thousands, read
       at random, so at 100,000 connections nr_dispatch stalls on it: asked
       for NR_AHEAD events early, it arrives while the ones between are
       handled (runtime-uring.c's ur_reap does the same for its slots). */
    for (int i = 0; i < n && i < NR_AHEAD; i++) nr_prefetch(S, &ev[i]);
    for (int i = 0; i < n; i++) {
      if (i + NR_AHEAD < n) nr_prefetch(S, &ev[i + NR_AHEAD]);
      nr_dispatch(S, &ev[i]);
    }
    /* No break on a short pass: the pass that answers 0 is the one whose
       catch-up gives back what the last lent. Left lent, they are work
       `nish_uring_sleep_ms` answers 0 for, so a batch window's ring wait
       answers at once and the window sleeps a whole-millisecond poll(2)
       slice instead. With no ring holding work that pass makes no syscall. */
  }
  int full = S->npend > 0 && nish_uring_full(S->u);
  uint32_t keep = 0;
  for (uint32_t i = 0; i < S->npend; i++) {
    uint32_t x = S->pend[i], ring = x >> 20, slot = x & (NR_BASE - 1);
    struct nr_conn *c = nr_at(S, (uint32_t)ring, (uint32_t)slot);
    int64_t q = nish_uring_queued(S->u, (int32_t)ring, (int32_t)slot);
    if (!c->open) continue;
    if (c->lingering) {
      if ((q <= 0 || nr_failed(c) || full) && nr_finish(S, ring, slot)) continue;
    } else if (c->wblocked) {
      if (q >= NR_AREA) {
        S->pend[keep++] = x;
        continue;
      }
      c->wblocked = 0;
      nr_touch(&c->v);
      continue;
    } else {
      continue;
    }
    S->pend[keep++] = x;
  }
  S->npend = keep;
}

/* The stats dump. With NISH_URING_STATS set to a value other than "" or
   "0" when the first ring listener opens, SIGUSR1 asks for one line per
   open set on stderr, printed by the next pump of the loop, and closing a
   ring listener prints its set's line before the set goes. Without it no
   handler is installed and SIGUSR1 keeps its default action. The handler
   stays installed once set; with no set open, a signal prints nothing.
   signalFd's pipe (runtime-host.c) handles only SIGINT and SIGTERM, so it
   never claims SIGUSR1. */
static int nr_stats_on = -1; /* -1 until the first open reads the knob */
static volatile sig_atomic_t nr_stats_asked;

static void nr_stats_signal(int sig) {
  (void)sig;
  nr_stats_asked = 1;
}

static void nr_stats_setup(void) {
  if (nr_stats_on >= 0) return;
  const char *v = getenv("NISH_URING_STATS");
  nr_stats_on = v && v[0] && !(v[0] == '0' && !v[1]);
  if (!nr_stats_on) return;
  struct sigaction sa;
  memset(&sa, 0, sizeof sa);
  sa.sa_handler = nr_stats_signal;
  sa.sa_flags = SA_RESTART;
  sigemptyset(&sa.sa_mask);
  if (sigaction(SIGUSR1, &sa, NULL) != 0) nr_stats_on = 0;
}

static void nr_stats_print(const struct nr_set *S, const char *why) {
  struct nish_uring_stats st;
  nish_uring_stats(S->u, &st);
  dprintf(2,
          "uring-stats %s port=%d sends=%lld pool_new=%lld pool_held=%lld pool_cached=%lld live=%lld slots=%lld "
          "enters=%lld windows=%lld window_waits=%lld nobufs=%lld parked=%lld parked_peak=%lld parked_rearms=%lld "
          "taskrun_stale=%lld\n",
          why, (int)S->port, (long long)st.sends, (long long)st.pool_new, (long long)st.pool_held,
          (long long)st.pool_cached, (long long)st.live, (long long)st.slots, (long long)st.enters,
          (long long)S->windows, (long long)S->window_waits, (long long)st.nobufs_rearms,
          (long long)st.parked, (long long)st.parked_peak, (long long)st.parked_rearms,
          (long long)st.taskrun_stale);
  /* The same enters by cause, on a line of their own so `uring-stats` keeps
     its fields. */
  dprintf(2, "uring-enters %s port=%d enters=%lld submit=%lld wait=%lld taskrun=%lld overflow=%lld wake=%lld\n", why,
          (int)S->port, (long long)st.enters, (long long)st.enters_by[0], (long long)st.enters_by[1],
          (long long)st.enters_by[2], (long long)st.enters_by[3], (long long)st.enters_by[4]);
}

static void nr_pump_all(void) {
  for (int32_t i = 0; i < nr_nsets; i++)
    if (!nr_sets[i]->dead) nr_pump(nr_sets[i]);
  if (nr_stats_asked) {
    nr_stats_asked = 0;
    for (int32_t i = 0; i < nr_nsets; i++)
      if (!nr_sets[i]->dead) nr_stats_print(nr_sets[i], "signal");
  }
}

static struct nr_set *nr_listener(int32_t fd) {
  for (int32_t i = 0; i < nr_nsets; i++)
    if (!nr_sets[i]->dead && nr_sets[i]->listener == fd) return nr_sets[i];
  return NULL;
}

/* `netSetOption(fd, NET_RING_RESERVE, conns)` on a ring listener: the set's
   rings for `conns` connections made now, with their memory touched
   (nish_uring_reserve), each slot's record among it, which holds the slot's
   connection (nr_conn), so no table is left to fault in at first use.
   Answers 0 or nish_uring_reserve's errno; what was made by then stays with
   the set. */
static int32_t nr_reserve(struct nr_set *S, int32_t conns) {
  int32_t made = nish_uring_reserve(S->u, conns);
  return made < 0 ? made : 0;
}

/* Whether `r`, from the probe or the first set's open, refuses io_uring for
   the process: EPERM, ENOSYS, EINVAL or EOPNOTSUPP, the answers
   nish_uring_probe keeps (NURING-20). Any other failure, such as EMFILE or
   ENOMEM, may pass, and a later listen asks again. */
static int nr_refused(int32_t r) { return r == -1 || r == -38 || r == -22 || r == -95; }

/* A ring listener for `fd`: 1 when it has one, 0 when it stays on
   descriptors, or -23 when the process has opened every set it may hold.
   Whatever else fails, the probe or this set's open, the listener falls back
   to descriptors (§5.4); a refusal before any set has opened also decides for
   every later listen, and any other failure, such as -24 or -12, only for
   this one (NURING-20, NURING-22). */
static int32_t nr_slots(int wide) {
  struct rlimit rl;
  if (getrlimit(RLIMIT_NOFILE, &rl) != 0) return -1;
  int32_t cap = wide ? NR_SLOTS_WIDE : NR_SLOTS_MAX;
  int32_t n = rl.rlim_cur == RLIM_INFINITY || rl.rlim_cur > (rlim_t)cap ? cap : (int32_t)rl.rlim_cur;
  return n < 1 ? 1 : n;
}

/* A set's handle layout for `slots` slots a ring: S and B above, so each
   ring's handles hold 2^(B - S), at least 64, generations of every slot. */
static void nr_layout(struct nr_set *S, int32_t slots) {
  int32_t sbits = 0;
  while (((int64_t)1 << sbits) < (int64_t)slots) sbits++;
  S->slots = slots;
  S->sbits = sbits;
  S->rbits = sbits + NR_GEN_BITS_MIN > NR_RBITS_MIN ? sbits + NR_GEN_BITS_MIN : NR_RBITS_MIN;
  S->smask = (1u << sbits) - 1;
  S->gmask = (1u << (S->rbits - sbits)) - 1;
}

static int32_t nr_open(int32_t fd, int32_t port, int wide) {
  if (nr_state < 0) return 0;
  /* Under `--sandbox` every set takes the rings made before the filter, so
     any failure of theirs, a refusal or not, decides for good: no ring can be
     made again (WP63 S3). */
  int32_t pooled = nish_uring_pooled();
  if (nr_state == 0) {
    int32_t p = nish_uring_probe();
    if (p < 0) {
      if (pooled != 0 || nr_refused(p)) nr_state = p;
      return 0;
    }
  }
  if (nr_nsets >= NR_SETS) return -23;
  struct nish_uring_opts o;
  memset(&o, 0, sizeof o);
  o.slots = pooled > 0 ? pooled : nr_slots(wide);
  if (o.slots < 0) return 0;
  struct nr_set *S = calloc(1, sizeof *S);
  if (!S) return 0;
  nr_layout(S, o.slots);
  o.rings_max = 1 << (NR_SET_BITS - S->rbits);
  int32_t r = nish_uring_open(&S->u, fd, &o);
  if (r < 0) {
    free(S);
    if (nr_state == 0 && (pooled != 0 || nr_refused(r))) nr_state = r;
    return 0;
  }
  /* Only an open set decides for rings: a probe that passed before a set
     that ran short leaves the state at 0 (NURING-26). */
  nr_state = 1;
  nr_stats_setup();
  S->listener = fd;
  S->port = port;
  S->v.loop = -1;
  S->v.is_listener = 1;
  nr_sets[nr_nsets++] = S;
  return 1;
}

/* Closes a ring listener: the set and every slot in it, then the descriptor.
   The record stays, dead, so its handles answer -9. */
static int32_t nr_close_listener(struct nr_set *S) {
  if (nr_stats_on > 0) nr_stats_print(S, "close");
  nr_unregister(&S->v);
  for (int ri = 0; ri < NR_RINGS; ri++) {
    if (!S->conns[ri]) continue;
    for (int32_t sl = 0; sl < S->slots; sl++) {
      struct nr_conn *c = nr_at(S, (uint32_t)ri, (uint32_t)sl);
      nr_unregister(&c->v);
      if (S->nviews) nr_views_drop(S, c);
      free(c->rbuf);
    }
    /* The records go with the ring, in nish_uring_destroy below. */
    S->conns[ri] = NULL;
  }
  nish_uring_destroy(S->u);
  for (int32_t i = 0; i < S->nextra; i++) close(S->extra[i]);
  S->nextra = 0;
  S->u = NULL;
  free(S->fifo);
  free(S->pend);
  S->fifo = S->pend = NULL;
  for (uint32_t i = 0; i < S->nrcache; i++) free(S->rcache[i]);
  free(S->rcache);
  S->rcache = NULL;
  S->nrcache = 0;
  for (uint32_t i = 0; i < S->nrcache2; i++) free(S->rcache2[i]);
  free(S->rcache2);
  S->rcache2 = NULL;
  S->nrcache2 = 0;
  free(S->views);
  S->views = NULL;
  S->dead = 1;
  return close(S->listener) != 0 ? nish_net_fail() : 0;
}

static int32_t nr_accept(struct nr_set *S, nish_array *peer) {
  int32_t si = 0;
  while (nr_sets[si] != S) si++;
  nr_pump(S);
  while (S->flen > 0) {
    uint32_t x = S->fifo[S->fhead];
    S->fhead = (S->fhead + 1) % S->fcap;
    S->flen--;
    uint32_t ring = x >> 20, slot = x & (NR_BASE - 1);
    if (!nr_at(S, ring, slot)->open) continue;
    /* A slot has no descriptor to ask its peer of, so the address is the
       18 zeros `recvmsg` gives for one it does not know. */
    memset(peer->data, 0, NISH_ADDR_BYTES);
    return nr_encode(S, si, ring, slot);
  }
  if (S->accept_err) return S->accept_err;
  if (S->accept_once) {
    int32_t r = S->accept_once;
    S->accept_once = 0;
    return r;
  }
  return nish_uring_full(S->u) ? -23 : -11;
}

/* `nr_read` from `c`'s views, which it has only while its queue is empty. */
__attribute__((noinline)) static int32_t nr_read_views(struct nr_set *S, struct nr_conn *c, int32_t ring, int32_t slot,
                                                       nish_array *buf, int64_t off, int64_t len) {
  /* Straight from the ring's buffers into the program's array: one copy
     where the queue takes two. Each buffer read to its end goes back. */
  uint32_t n = 0;
  while (c->vhead && n < len) {
    struct nr_view *w = &S->views[c->vhead - 1];
    uint32_t k = w->len - w->off;
    if ((int64_t)k > len - n) k = (uint32_t)(len - n);
    memcpy(buf->data + off + n, w->data + w->off, k);
    w->off += k;
    n += k;
    c->vbytes -= k;
    if (w->off == w->len) nr_view_drop(S, c);
  }
  if (c->rheld && c->vbytes < NR_AREA / 2 && nish_uring_hold(S->u, ring, slot, 0) == 0) c->rheld = 0;
  if (!c->vhead && c->v.listed && !(nr_bits(&c->v) & (c->v.events | 4))) nr_unlist(&c->v);
  return (int32_t)n;
}

static int32_t nr_read(struct nr_set *S, struct nr_conn *c, int32_t ring, int32_t slot, nish_array *buf, int64_t off,
                       int64_t len) {
  if (c->rlen == c->roff && !c->vhead && !c->hup) nr_pump(S);
  uint32_t have = c->rlen - c->roff;
  if (have > 0) {
    uint32_t n = len < (int64_t)have ? (uint32_t)len : have;
    memcpy(buf->data + off, c->rbuf + c->roff, n);
    c->roff += n;
    /* A held receive goes again once the program has read half the queue. */
    if (c->rheld && c->rlen - c->roff < NR_AREA / 2 && nish_uring_hold(S->u, ring, slot, 0) == 0) c->rheld = 0;
    /* A drained queue is freed and emptied, so an idle slot holds none
       (NURING-38) and a receive never finds roff at rlen past 0. */
    if (c->roff == c->rlen) {
      /* The request is read whole. Its answer's send reads the slot's ring
         entry, which shares this record's first line with c's scalars just
         read, so it needs no prefetch of its own (§5.9). */
      nr_rbuf_give(S, c);
      c->rcap = c->roff = c->rlen = 0;
      /* Drained, the slot is not ready, so it leaves the ready list now,
         while its entry is in cache, rather than when the next collect
         walks to it to find that out (one cache miss a request at
         150,000 connections). */
      if (c->v.listed && !(nr_bits(&c->v) & (c->v.events | 4))) nr_unlist(&c->v);
    }
    return (int32_t)n;
  }
  if (c->vhead) return nr_read_views(S, c, ring, slot, buf, off, len);
  if (c->hup) return c->hup_res < 0 ? c->hup_res : 0;
  /* A failed send ends the read side too, as recv's error would. */
  if (c->werr) return c->werr;
  return len == 0 ? 0 : -11;
}

/* The errno a failed slot answers a write with: its send's, else its
   receive's, such as -104 for a peer's reset. */
static int32_t nr_fail_code(const struct nr_conn *c) {
  return c->werr ? c->werr : c->hup_res;
}

/* Copies at most what the slot's send area has room for into the set's send
   queue. -11 when it has none, or the connection's errno once it has failed. */
static int32_t nr_send(struct nr_set *S, struct nr_conn *c, int32_t ring, int32_t slot, const char *p, int64_t len) {
  if (nr_failed(c)) return nr_fail_code(c);
  if (c->wshut) return -32;
  int64_t q = nish_uring_queued(S->u, ring, slot);
  if (q < 0) return -9;
  if (q >= NR_AREA) {
    nr_pump(S);
    if (nr_failed(c)) return nr_fail_code(c);
    q = nish_uring_queued(S->u, ring, slot);
  }
  int64_t room = NR_AREA - q;
  int32_t n = room <= 0 ? 0 : (int32_t)(len < room ? len : room);
  int32_t r = n > 0 ? nish_uring_send(S->u, ring, slot, (const uint8_t *)p, n) : 0;
  if (r < 0) return r;
  if (q + n >= NR_AREA && !c->wblocked) {
    c->wblocked = 1;
    if (nr_push(&S->pend, &S->npend, &S->pcap, (uint32_t)ring << 20 | (uint32_t)slot) != 0) c->wblocked = 0;
  }
  return len > 0 && n == 0 ? -11 : n;
}

/* Half-closes a slot (NURING-39). The SHUTDOWN goes behind the queued sends,
   so the peer reads them and then the FIN. A shut read side reads as the
   peer's end: what is queued, then 0, with later bytes dropped. */
static int32_t nr_shutdown(struct nr_set *S, struct nr_conn *c, int32_t ring, int32_t slot, int32_t how) {
  if (nr_failed(c)) return -107;
  int32_t r = nish_uring_shutdown(S->u, ring, slot, how);
  if (r < 0) return r;
  if (how != 0) c->wshut = 1;
  if (how != 1 && !c->hup) {
    c->hup = 1;
    c->hup_res = 0;
    nr_touch(&c->v);
  }
  return 0;
}

static int32_t nr_close(struct nr_set *S, struct nr_conn *c, int32_t ring, int32_t slot) {
  nr_unregister(&c->v);
  c->gen++;
  nr_views_drop(S, c);
  c->roff = c->rlen = 0;
  nr_rbuf_give(S, c);
  c->rcap = 0;
  int64_t q = nish_uring_queued(S->u, ring, slot);
  /* A peer that only stopped sending (a FIN) still takes what is queued, so
     only a failure ends the slot before its bytes are sent. */
  if ((q <= 0 || nr_failed(c)) && nr_finish(S, (uint32_t)ring, (uint32_t)slot)) {
    nr_pump(S);
    return 0;
  }
  c->lingering = 1;
  if (!c->wblocked && nr_push(&S->pend, &S->npend, &S->pcap, (uint32_t)ring << 20 | (uint32_t)slot) != 0) {
    while (!nr_finish(S, (uint32_t)ring, (uint32_t)slot)) nr_pump(S);
    return 0;
  }
  nr_pump(S);
  return 0;
}

/* The loops a virtual source has joined, so a close of any other descriptor
   skips the scan below; past NR_LOOPS of them every close scans. */
#define NR_LOOPS 64
static int32_t nr_loops[NR_LOOPS];
static int32_t nr_nloops, nr_loops_spilled;

static void nr_note_loop(int32_t loop) {
  for (int32_t i = 0; i < nr_nloops; i++)
    if (nr_loops[i] == loop) return;
  if (nr_nloops < NR_LOOPS) nr_loops[nr_nloops++] = loop;
  else nr_loops_spilled = 1;
}

/* A closed descriptor may have been a loop: every virtual source in it leaves
   it, as epoll drops its registrations, so a later loop that gets the same
   number reports none of them. */
static void nr_forget_loop(int32_t fd) {
  int32_t at = -1;
  for (int32_t i = 0; i < nr_nloops; i++)
    if (nr_loops[i] == fd) at = i;
  if (at < 0 && !nr_loops_spilled) return;
  if (at >= 0) nr_loops[at] = nr_loops[--nr_nloops];
  for (int32_t si = 0; si < nr_nsets; si++) {
    struct nr_set *S = nr_sets[si];
    if (S->v.loop == fd) nr_unregister(&S->v);
    for (int32_t ring = 0; ring < NR_RINGS; ring++) {
      if (!S->conns[ring]) continue;
      for (int32_t slot = 0; slot < S->slots; slot++) {
        struct nr_conn *c = nr_at(S, (uint32_t)ring, (uint32_t)slot);
        if (c->v.loop == fd) nr_unregister(&c->v);
      }
    }
  }
}

/* The virtual source `fd` names in a loop, or NULL for a descriptor. A stale
   slot handle sets `*stale`. */
static struct nr_vent *nr_vent_for(int32_t fd, int *stale, struct nr_set **set) {
  *stale = 0;
  if (fd >= NR_BASE) {
    int32_t ring, slot;
    struct nr_conn *c = nr_decode(fd, set, &ring, &slot);
    if (!c) *stale = 1;
    return c ? &c->v : NULL;
  }
  struct nr_set *S = nr_listener(fd);
  *set = S;
  return S ? &S->v : NULL;
}

static int32_t nr_ctl(int32_t loop, int op, struct nr_vent *v, struct nr_set *S, int32_t events, int32_t token) {
  if (op == EPOLL_CTL_ADD) {
    if (v->loop >= 0) return -17;
    /* The set's own epoll descriptor joins the loop, marked so a wake on it
       is taken as the set's, never reported as a token. */
    struct epoll_event e;
    memset(&e, 0, sizeof e);
    e.events = EPOLLIN;
    int32_t si = 0;
    while (nr_sets[si] != S) si++;
    e.data.u64 = (uint64_t)1 << 32 | (uint32_t)si;
    if (epoll_ctl(loop, EPOLL_CTL_ADD, nish_uring_fd(S->u), &e) != 0 && errno != EEXIST) return nish_net_fail();
    v->loop = loop;
    nr_note_loop(loop);
  } else if (v->loop != loop) {
    return -2;
  }
  if (op == EPOLL_CTL_DEL) {
    nr_unregister(v);
    return 0;
  }
  v->events = events;
  v->token = token;
  nr_unlist(v);
  nr_touch(v);
  return 0;
}

/* Writes the loop's ready virtual sources into `out`, at most `max`, in the
   order they became ready. One reported and still ready goes to the tail,
   so a busy source does not starve the rest. */
static uint32_t nr_epoch;

static int nr_collect_from(int32_t loop, int32_t *out, int max, int skip_seen) {
  int n = 0;
  struct nr_vent *again = NULL, *again_tail = NULL;
  for (struct nr_vent *v = nr_head, *next; v && n < max; v = next) {
    next = v->next;
    if (v->loop != loop) continue;
    /* A batch's second wait passes over what its first already reported,
       which stays listed for the next call. */
    if (skip_seen && v->seen == nr_epoch) continue;
    int32_t bits = nr_bits(v) & (v->events | 4);
    nr_unlist(v);
    if (bits == 0) continue;
    out[2 * n] = v->token;
    out[2 * n + 1] = bits;
    v->seen = nr_epoch;
    n++;
    v->next = NULL;
    if (again_tail) again_tail->next = v; else again = v;
    again_tail = v;
  }
  for (struct nr_vent *v = again, *next; v; v = next) {
    next = v->next;
    nr_append(v);
  }
  return n;
}

static int nr_collect(int32_t loop, int32_t *out, int max) { return nr_collect_from(loop, out, max, 0); }

static int64_t nr_now_ms(void) {
  struct timespec t;
  clock_gettime(CLOCK_MONOTONIC, &t);
  return (int64_t)t.tv_sec * 1000 + t.tv_nsec / 1000000;
}

/* Whose turn a full wait with room for one gives: 1 the epoll set's. */
static int nr_turn;

/* The ordinary descriptors each loop watches, as `pollAdd` and `pollModify`
   left them, so a wait can tell a loop that holds nothing but ring slots and
   `signalFd()` from one that must sleep in epoll_wait. A close without
   `pollRemove` may leave an entry behind, which only keeps that loop on
   epoll; past NR_FDS entries no loop waits on its ring directly. */
#define NR_FDS 64
static struct {
  int32_t loop, fd, events;
} nr_fds[NR_FDS];
static int32_t nr_nfds, nr_fds_spilled;

static void nr_fd_note(int32_t loop, int op, int32_t fd, int32_t events) {
  int32_t at = -1;
  for (int32_t i = 0; i < nr_nfds; i++)
    if (nr_fds[i].loop == loop && nr_fds[i].fd == fd) at = i;
  if (op == EPOLL_CTL_DEL) {
    if (at >= 0) nr_fds[at] = nr_fds[--nr_nfds];
    return;
  }
  if (at < 0) {
    if (nr_nfds == NR_FDS) {
      nr_fds_spilled = 1;
      return;
    }
    at = nr_nfds++;
    nr_fds[at].loop = loop;
    nr_fds[at].fd = fd;
  }
  nr_fds[at].events = events;
}

/* `fd` is closed or new: it watches nothing and is in no loop. */
static void nr_fd_forget(int32_t fd) {
  for (int32_t i = 0; i < nr_nfds;)
    if (nr_fds[i].loop == fd || nr_fds[i].fd == fd) nr_fds[i] = nr_fds[--nr_nfds];
    else i++;
}

/* The set a wait on `loop` may sleep on directly, in io_uring_enter rather
   than epoll_wait, and in `*watch` the one descriptor its ring must watch
   for it, or -1: there is one live set, no other loop holds a virtual
   source, and the loop's only ordinary descriptor, if any, is `signalFd()`
   watched for reading. NULL otherwise, and the wait uses epoll. Once
   `netClose` or `fileClose` has closed the signal descriptor its number may
   name a new socket, which the ring's poll, still armed on the old pipe,
   would never report; `nish_signal_fd_made` answers -1 from then on, so no
   loop with an ordinary descriptor waits directly again. */

static struct nr_set *nr_direct(int32_t loop, int32_t *watch) {
  if (nr_fds_spilled || nr_loops_spilled || nr_nloops != 1 || nr_loops[0] != loop) return NULL;
  struct nr_set *D = NULL;
  for (int32_t i = 0; i < nr_nsets; i++) {
    if (nr_sets[i]->dead) continue;
    if (D) return NULL;
    D = nr_sets[i];
  }
  *watch = -1;
  for (int32_t i = 0; i < nr_nfds; i++) {
    if (nr_fds[i].loop != loop) continue;
    if (*watch >= 0 || nr_fds[i].fd != nish_signal_fd_made() || nr_fds[i].events != 1)
      return NULL;
    *watch = nr_fds[i].fd;
  }
  return D;
}

/* `pollWait` for a loop that may hold virtual sources: pump every set, take
   what is ready, and sleep on the loop's epoll set, which holds each set's
   descriptor, no longer than the sets allow (NURING-8). A wake by the bound,
   or an EINTR, with nothing to report sleeps again until the caller's timeout
   is spent. */
static int32_t nr_poll_wait(int32_t loop, int32_t *out, int max, int32_t timeout_ms) {
  int64_t deadline = timeout_ms > 0 ? nr_now_ms() + timeout_ms : 0;
  if (nr_views_live)
    for (int32_t i = 0; i < nr_nsets; i++)
      if (!nr_sets[i]->dead && nr_sets[i]->nviews > 0) nr_views_spill_all(nr_sets[i]);
  for (;;) {
    nr_pump_all();
    int n = nr_collect(loop, out, max);
    int32_t t = 0;
    if (n == 0) {
      t = timeout_ms < 0 ? -1 : timeout_ms == 0 ? 0 : (int32_t)(deadline - nr_now_ms());
      if (t < -1 || (timeout_ms > 0 && t < 0)) t = 0;
      for (int32_t i = 0; i < nr_nsets; i++)
        if (!nr_sets[i]->dead) t = nish_uring_sleep_ms(nr_sets[i]->u, t);
    }
    /* Ready slots that fill the batch still leave the epoll set a share of
       it, half, or every other wait with room for one, so a descriptor such
       as `signalFd()` is not starved by them (NURING-18). */
    int room = max - n;
    /* The last slot of a batch that filled: the collect left the batch's
       slots at the tail in order, and `nr_pump` below only adds after them. */
    struct nr_vent *last = NULL;
    if (room == 0) {
      room = max > 1 ? max / 2 : (nr_turn ^= 1);
      last = nr_tail;
    }
    struct epoll_event e[NR_EVENTS];
    int woke = 0, k = -2, watch;
    /* A loop of ring slots and at most `signalFd()` sleeps on its ring, and
       reads its epoll set only once the ring's poll says the signal
       descriptor is ready; that read takes the place of NURING-18's share. */
    struct nr_set *D = room > 0 ? nr_direct(loop, &watch) : NULL;
    /* With slots ready and no descriptor to watch, a direct wait of 0 would
       enter the ring for nothing the pump has not just taken. */
    if (D && n > 0 && watch < 0) return n;
    if (D) {
      int rc = nish_uring_wait_direct(D->u, watch, 1, t < 0 ? -1 : (int64_t)t * 1000, 0);
      if (rc != -EOPNOTSUPP) {
        if (rc < 0) {
          errno = -rc;
          return nish_net_fail();
        }
        nr_pump(D);
        woke = 1;
        k = watch >= 0 && nish_uring_poll_events(D->u, 1) ? epoll_wait(loop, e, room, 0) : 0;
      }
    }
    if (k == -2) {
      /* The pump's polls leave each eventfd's count unread, which would wake
         this sleep at once with nothing to do: read them first. A wake the
         read takes leaves its ring's TASKRUN flag up, so the bound is asked
         again after the read, and sleeps no longer than it allows for that
         ring (`nish_uring_drain_efd`, NURING-54). */
      if (room > 0 && t != 0) {
        for (int32_t i = 0; i < nr_nsets; i++)
          if (!nr_sets[i]->dead) nish_uring_drain_efd(nr_sets[i]->u);
        for (int32_t i = 0; i < nr_nsets; i++)
          if (!nr_sets[i]->dead) t = nish_uring_sleep_ms(nr_sets[i]->u, t);
      }
      k = room > 0 ? epoll_wait(loop, e, room, t) : 0;
    }
    /* io_uring's task work interrupts the wait with no signal behind it, so
       EINTR is a wake to pump for, not an answer of 0 before the timeout. */
    if (k < 0 && errno != EINTR) return nish_net_fail();
    if (k < 0) {
      k = 0;
      woke = 1;
    }
    int got_fds = 0;
    for (int i = 0; i < k; i++) got_fds += !(e[i].data.u64 >> 32);
    /* Only a full batch is cut, `room` being what is left otherwise. The slots
       it drops go back to the head, in order, for the next wait to report
       first: left at the tail behind the ones reported, the same slots were
       dropped again whenever the ready ones came round in step with the batch
       (NURING-72). */
    for (; n + got_fds > max; n--) {
      struct nr_vent *v = last;
      last = v->prev;
      nr_to_head(v);
    }
    for (int i = 0; i < k; i++) {
      if (e[i].data.u64 >> 32) {
        woke = 1;
        continue;
      }
      uint32_t got = e[i].events;
      out[2 * n] = (int32_t)e[i].data.u32;
      out[2 * n + 1] = ((got & EPOLLIN) ? 1 : 0) | ((got & EPOLLOUT) ? 2 : 0) | ((got & (EPOLLHUP | EPOLLERR)) ? 4 : 0);
      n++;
    }
    if (n > 0) return n;
    if (woke) {
      nr_pump_all();
      n = nr_collect(loop, out, max);
      if (n > 0) return n;
    }
    if (timeout_ms == 0 || (timeout_ms > 0 && nr_now_ms() >= deadline)) return 0;
  }
}
#endif

#if defined(__linux__)
static int64_t nr_now_us(void) {
  struct timespec t;
  clock_gettime(CLOCK_MONOTONIC, &t);
  return (int64_t)t.tv_sec * 1000000 + t.tv_nsec / 1000;
}

/* A batch's second wait: `n` pairs are in `out`, and it waits on the one
   live set, up to `max_wait_us`, until `min` are ready or `max` fill it.
   Each step is one enter on the set's ring (`nish_uring_wait_direct`) that
   submits what is queued and sleeps until the completions still missing,
   `min - n`, are in or the step's bound, carried in nanoseconds, comes:
   whichever is first. Then it pumps the set once and collects once. A step's
   bound is what is left of the window, at most a slice (an eighth of the
   window, but never under the ring's UR_SLEEP_MAX_MS), so a window that is
   never filled costs at most eight enters, as many as it took pumps when it
   slept its slices in poll(2). A loop that watches `signalFd()` keeps
   UR_SLEEP_MAX_MS a step: the poll's one completion ends no enter that waits
   for more, so the bound is what hears it. A completion is not always an
   event (a send's is not, and a second recv on a slot already ready adds
   none), so a window whose count was met by such completions enters again
   for what is still missing; a window whose completions trickle in returns
   from one enter per step, not once per completion. With work already
   queued (completions not yet reaped, buffers lent, a send marked) the enter
   does not sleep, and the pump takes it.

   The ring wait is refused on a kernel without IORING_FEAT_EXT_ARG, on a
   restricted ring that must watch `signalFd()`, and on a set of several
   rings once a sleep in its first ring found nothing (NURING-55; while busy,
   such a set sleeps there at most UR_DIRECT_BUSY_MS a step). Then, and after
   a ring wait that answered without entering and whose pump found nothing
   new, a step sleeps a slice instead, as before: an eighth of the window,
   rounded up to a whole millisecond, with poll(2) on `signalFd()` alone, so
   a window costs at most eight such pumps and cannot spin. It reads no
   epoll set, so an ordinary descriptor that becomes ready meanwhile waits for
   the next call, at most the window; that call's first wait takes it at once,
   but a batch that it leaves short waits its own window too, so a loop of
   batches reports it up to twice the window after it came (NURING-66); on a
   direct loop the ring's POLL_ADD on
   `signalFd()`, or the slice's poll(2), ends the batch as soon as it answers,
   and the next call reports it. */
static int nr_batch(int32_t loop, int32_t *out, int n, int max, int32_t min, int64_t max_wait_us) {
  struct nr_set *S = NULL;
  for (int32_t i = 0; i < nr_nsets; i++) {
    if (nr_sets[i]->dead) continue;
    if (S) return n; /* a batch waits on one ring set, never on several */
    S = nr_sets[i];
  }
  if (!S) return n;
  /* A loop no virtual source has joined has nothing the ring can add, so it
     answers as `pollWait` did rather than sleep out the window. */
  int held = nr_loops_spilled;
  for (int32_t i = 0; i < nr_nloops; i++)
    if (nr_loops[i] == loop) held = 1;
  if (!held) return n;
  int32_t watch = -1;
  int direct = nr_direct(loop, &watch) == S;
  if (!direct) watch = -1;
  /* max_wait_us is at most INT32_MAX * 1000 (`pollWaitBatch`'s milliseconds),
     so neither the end nor a slice overflows, and a slice in milliseconds,
     at most ceil(INT32_MAX / 8) + 1, fits poll(2)'s int timeout. */
  int64_t end = nr_now_us() + max_wait_us;
  int64_t slice = (max_wait_us + 7) / 8;
  S->windows++;
  while (n < min && n < max) {
    int64_t left = end - nr_now_us();
    if (left <= 0) break;
    S->window_waits++;
    int want = (min < max ? min : max) - n;
    int rc = nish_uring_wait_direct(S->u, watch, want, left, slice);
    if (rc >= 0) {
      nr_pump(S);
      int got = nr_collect_from(loop, out + 2 * n, max - n, 1);
      n += got;
      if (watch >= 0 && nish_uring_poll_events(S->u, 0)) break;
      if (rc == 1 || got > 0) continue;
    }
    /* poll(2) ignores a negative descriptor, so with no watch this sleeps. */
    int64_t ms = ((left < slice ? left : slice) + 999) / 1000;
    struct pollfd p = {watch, POLLIN, 0};
    int woke = poll(&p, 1, (int)ms) > 0;
    nr_pump(S);
    n += nr_collect_from(loop, out + 2 * n, max - n, 1);
    if (woke) break;
  }
  return n;
}
#endif


/* `netRingState()`: whether `tcpListenFlags` flag 8 gets rings. 0 before a
   listener has asked, 1 when it got them, or the negative errno that refused
   them, after which every listener in the process is a descriptor one: -1
   (EPERM) for a filter or `io_uring_disabled`, -38 for a kernel without
   io_uring, -22 or -95 for one too old for the features the set needs. Darwin
   has no io_uring, and answers -95. */
/* WP63 S3: `--sandbox`, before its filter, makes the `n` restricted rings
   every ring listener of this process takes, at the slots `nr_open` would
   give a set without `NET_LISTEN_RING_WIDE` (they are made before the
   program could ask for wider ones, so a sandboxed listener's rings are
   never wide), and writes each ring's descriptor to `fds` (64 of them).
   With `n` of 0 it records that no ring may be made. */
int32_t nish_net_ring_premake(int32_t n, int32_t *fds) {
#if defined(__linux__)
  int32_t slots = nr_slots(0);
  return nish_uring_premake(n, slots < 0 ? 1 : slots, fds);
#else
  (void)n;
  (void)fds;
  return -95;
#endif
}

int32_t nish_net_ring_state(void) {
#if defined(__linux__)
  return nr_state;
#else
  return -95;
#endif
}

/* `netLocalPort(fd)`: the port the socket is bound to, which is how a
   program that listened on port 0 learns the one the kernel chose. */
int32_t nish_net_local_port(int32_t fd) {
#if defined(__linux__)
  if (fd >= NR_BASE) {
    struct nr_set *S;
    int32_t ring, slot;
    return nr_decode(fd, &S, &ring, &slot) ? S->port : -9;
  }
#endif
  nish_sockaddr s;
  socklen_t n = sizeof s;
  if (getsockname(fd, &s.sa, &n) != 0) return nish_net_fail();
  return ntohs(s.sa.sa_family == AF_INET ? s.v4.sin_port : s.v6.sin6_port);
}

/* A socket of `type` bound to a numeric host and port, or the failure. An
   IPv4 host is an `AF_INET` socket; any other is `AF_INET6` with
   `IPV6_V6ONLY` off, so `::` hears both families. A stream gets
   `SO_REUSEADDR` and `arg` its backlog; a datagram socket's `arg` is
   `udpBind`'s flags. `opts` is a stream's `tcpListenFlags` word: bit 1 asks
   for `SO_REUSEPORT`, bit 2 for `TCP_NODELAY`. Every option is set before the
   bind, which is where `SO_REUSEPORT` has to be, and where `UDP_GRO` has to be
   for the first datagram to be coalesced. */
static int32_t nish_net_bound(const nish_str *host, int32_t port, int type, int32_t arg, int32_t opts) {
  unsigned char a[16];
  if ((uint32_t)port > 65535 || !nish_net_parse(host, a)) return -22;
  int v4 = memcmp(a, nish_mapped_prefix, 12) == 0;
  int fd = nish_net_socket(v4 ? AF_INET : AF_INET6, type);
  /* `::` on a kernel without IPv6: the same wildcard in the family there is.
     All sixteen bytes are zero, so the last four are already `0.0.0.0`. */
  static const unsigned char any[16];
  if (fd < 0 && errno == EAFNOSUPPORT && memcmp(a, any, 16) == 0) {
    v4 = 1;
    fd = nish_net_socket(AF_INET, type);
  }
  if (fd < 0) return nish_net_fail();
  int one = 1;
  int zero = 0;
  /* Both families at once on an IPv6 socket; on an IPv4 one this fails with
     `ENOPROTOOPT` and changes nothing, which is cheaper than asking. */
  setsockopt(fd, IPPROTO_IPV6, IPV6_V6ONLY, &zero, sizeof zero);
  int bad = (opts & 1) ? setsockopt(fd, SOL_SOCKET, SO_REUSEPORT, &one, sizeof one) : 0;
  if (type == SOCK_STREAM) {
    setsockopt(fd, SOL_SOCKET, SO_REUSEADDR, &one, sizeof one);
    if (opts & 2) bad |= setsockopt(fd, IPPROTO_TCP, TCP_NODELAY, &one, sizeof one);
  } else {
#if defined(__linux__)
    if (arg & 2) bad |= setsockopt(fd, IPPROTO_UDP, UDP_GRO, &one, sizeof one);
    /* ECN is always read. An IPv6 socket needs both: a datagram from an IPv4
       peer reports its TOS byte, one from an IPv6 peer its traffic class. */
    setsockopt(fd, IPPROTO_IP, IP_RECVTOS, &one, sizeof one);
    setsockopt(fd, IPPROTO_IPV6, IPV6_RECVTCLASS, &one, sizeof one);
#endif
  }
  nish_sockaddr s;
  socklen_t n = nish_net_sockaddr(&s, a, port, v4);
#if defined(__linux__)
  /* `tcpListenFlags` flag 4's program, two instructions, the kernel
     selftest's: load the receiving CPU, return it. It is the reuseport
     group's, so attaching it from every listener installs the same program
     each time, and it goes on after `listen`, once the socket is in its
     group. Only a stream listener's `opts` can hold 4. */
  static struct sock_filter cpu[] = {
      {BPF_LD | BPF_W | BPF_ABS, 0, 0, (uint32_t)(SKF_AD_OFF + SKF_AD_CPU)},
      {BPF_RET | BPF_A, 0, 0, 0},
  };
  static const struct sock_fprog steer = {2, cpu};
  /* `udpBind` flag 4's program (docs/h3-multicore.md §3.1): byte 0 of the
     Destination Connection ID, from byte 1 of a short header or byte 6 of a
     long one, modulo the group's count in bits 8-15 of the flags, so every
     datagram names a socket by its DCID alone and the kernel's address hash
     is never used. A load past a runt's end returns 0: socket 0. The count
     is the call's, so the program is built here and not shared. */
  static const struct sock_filter dcid0[] = {
      {BPF_LD | BPF_B | BPF_ABS, 0, 0, 0},
      {BPF_JMP | BPF_JSET | BPF_K, 2, 0, 0x80},
      {BPF_LD | BPF_B | BPF_ABS, 0, 0, 1},
      {BPF_JMP | BPF_JA, 0, 0, 1},
      {BPF_LD | BPF_B | BPF_ABS, 0, 0, 6},
      {BPF_ALU | BPF_MOD | BPF_K, 0, 0, 0},
      {BPF_RET | BPF_A, 0, 0, 0},
  };
  struct sock_filter dcid[7];
  memcpy(dcid, dcid0, sizeof dcid);
  dcid[5].k = (uint32_t)((arg >> 8) & 255);
  const struct sock_fprog quic = {7, dcid};
  int udp_steer = type == SOCK_DGRAM && (arg & 4);
#endif
  if (bad != 0 || bind(fd, &s.sa, n) != 0 || (type == SOCK_STREAM && listen(fd, arg) != 0)
#if defined(__linux__)
      || ((opts & 4) && setsockopt(fd, SOL_SOCKET, SO_ATTACH_REUSEPORT_CBPF, &steer, sizeof steer) != 0)
      || (udp_steer && setsockopt(fd, SOL_SOCKET, SO_ATTACH_REUSEPORT_CBPF, &quic, sizeof quic) != 0)
#endif
  ) {
    int e = errno;
    close(fd);
    return nish_net_err(e);
  }
  return fd;
}

/* `tcpListen(host, port, backlog)`: a listening socket with `SO_REUSEADDR`,
   so a restarted server rebinds a port whose old connections are still in
   TIME_WAIT. */
int32_t nish_tcp_listen(const nish_str *host, int32_t port, int32_t backlog) {
  int32_t fd = nish_net_bound(host, port, SOCK_STREAM, backlog, 0);
  nish_join_listener(fd);
  return fd;
}

/* `tcpListenFlags(host, port, backlog, flags)`: `tcpListen`'s socket, with
   `SO_REUSEPORT` for flag 1, so several listeners of one uid share the port
   (Linux spreads new connections across them; Darwin hands them all to one),
   and `TCP_NODELAY` for flag 2, which the listener carries so that
   `tcpAccept` sets it on each connection it takes. Flag 4, which needs flag
   1, steers by CPU: a reuseport program (`SO_ATTACH_REUSEPORT_CBPF`) hands a
   new connection to the group's listener whose index is the CPU that received
   it, the index being the order the group's sockets were bound in, and the
   kernel falls back to its hash when there is no such listener. Linux alone
   has it; elsewhere flag 4 is -95. Flag 8 asks for io_uring slots: on Linux
   with io_uring, `tcpAccept` hands out slot handles rather than descriptors,
   so the listener holds connections past RLIMIT_NOFILE (above). Where rings
   are refused the listener is a plain one and `netRingState()` says why;
   Darwin has none, and the flag does nothing there. Flag 16, which needs
   flag 8, makes the listener's rings as wide as RLIMIT_NOFILE allows up to
   65,536 slots rather than 16,384 (above). Flag 32, which needs flags 8
   and 1, accepts from eight listeners of the port rather than one: the
   others are bound beside it with SO_REUSEPORT, so a burst of connections
   fills eight accept queues, not one, before the kernel drops any (NR_SPREAD,
   NURING-57); where rings are refused it does nothing. Any other bit, 4
   without 1, 16 without 8, or 32 without 8 and 1, is -22. */
int32_t nish_tcp_listen_flags(const nish_str *host, int32_t port, int32_t backlog, int32_t flags) {
  if ((uint32_t)flags > 63 || (flags & 5) == 4 || (flags & 24) == 16 || ((flags & 32) && (flags & 9) != 9)) return -22;
#if !defined(__linux__)
  if (flags & 4) return -95;
#endif
  int32_t fd = nish_net_bound(host, port, SOCK_STREAM, backlog, flags & 7);
#if defined(__linux__)
  if (fd >= 0 && (flags & 8)) {
    int32_t r = nr_open(fd, nish_net_local_port(fd), (flags & 16) != 0);
    if (r < 0) {
      close(fd);
      return r;
    }
    /* Flag 32: seven more listeners on the port, each a queue of its own
       for the set to accept from (NR_SPREAD). One that cannot be made is
       done without: the set accepts from those it has. */
    if (r > 0 && (flags & 32) && nr_nsets > 0) {
      struct nr_set *S = nr_sets[nr_nsets - 1];
      int32_t at = nish_net_local_port(fd);
      while (S->nextra < NR_SPREAD - 1) {
        int32_t x = nish_net_bound(host, at, SOCK_STREAM, backlog, flags & 7);
        if (x < 0) break;
        if (nish_uring_add_listener(S->u, x) != 0) {
          close(x);
          break;
        }
        S->extra[S->nextra++] = x;
      }
    }
  }
#endif
  return fd;
}

/* A socket address of `n` bytes into the caller's 18-byte form. An IPv4 peer
   is written mapped, and the port is already in network order, which is the
   form's big-endian. Anything else -- no address at all, which is what
   `recvmsg` reports on a connected or Unix socket, or a family that is not
   IP -- is eighteen zeros: those bytes of `s` were never written, and copying
   them handed the caller whatever the stack held (docs/security/runtime.md,
   RT-6). */
static void nish_net_put(nish_array *out, const nish_sockaddr *s, socklen_t n) {
  unsigned char *p = (unsigned char *)out->data;
  uint16_t port = 0;
  memset(p, 0, NISH_ADDR_BYTES);
  if (n >= sizeof s->v4 && s->sa.sa_family == AF_INET) {
    memcpy(p, nish_mapped_prefix, 12);
    memcpy(p + 12, &s->v4.sin_addr, 4);
    port = s->v4.sin_port;
  } else if (n >= sizeof s->v6 && s->sa.sa_family == AF_INET6) {
    memcpy(p, &s->v6.sin6_addr, 16);
    port = s->v6.sin6_port;
  }
  memcpy(p + 16, &port, 2);
}

/* `tcpAccept(fd, peer)`: the next connection as a descriptor of its own,
   non-blocking and close-on-exec, with the peer's address written into
   `peer`; -11 when none is waiting. A `peer` shorter than 18 bytes is -22
   before anything is accepted, so no connection is taken and lost.

   A listener opened with `tcpListenFlags` flag 2 holds `TCP_NODELAY`, and the
   connection gets it here. Linux copies the option to an accepted socket,
   but that is not a rule other systems keep, so it is read off the listener
   and set on the connection everywhere. The listener is the record of the
   flag, rather than a table beside the descriptors, so it holds for a
   descriptor however the program came by it, and a closed listener's number
   reused leaves nothing stale behind. Whether the connection may have its
   writes joined has no such record in the kernel, so that one is a table
   (`nish_net_listeners`), which names the socket it was written for. A
   listener that cannot answer (not TCP) has no Nagle to turn off; a
   connection on which the set fails is closed and its failure answered, so a
   flag-2 listener never hands out a socket without it. */
int32_t nish_tcp_accept(int32_t fd, nish_array *peer) {
  if (peer->len < NISH_ADDR_BYTES) return -22;
#if defined(__linux__)
  struct nr_set *R = nr_nsets > 0 ? nr_listener(fd) : NULL;
  if (R) return nr_accept(R, peer);
#endif
  nish_sockaddr s;
  socklen_t n = sizeof s;
#if defined(__linux__)
  int c = accept4(fd, &s.sa, &n, SOCK_NONBLOCK | SOCK_CLOEXEC);
#else
  int c = nish_net_setup(accept(fd, &s.sa, &n));
#endif
  if (c < 0) return nish_net_fail();
  int nodelay = 0;
  socklen_t size = sizeof nodelay;
  if (getsockopt(fd, IPPROTO_TCP, TCP_NODELAY, &nodelay, &size) == 0 && nodelay != 0 &&
      setsockopt(c, IPPROTO_TCP, TCP_NODELAY, &nodelay, sizeof nodelay) != 0) {
    int e = errno;
    close(c);
    return nish_net_err(e);
  }
  nish_join_clear(c);
  nish_join_accepted(fd, c);
  nish_net_put(peer, &s, n);
  return c;
}

/* `tcpConnect(addr)`: a new socket, non-blocking and close-on-exec, connecting
   to the address in `addr`; an IPv4 one is an `AF_INET` socket, any other
   `AF_INET6`. A non-blocking `connect` seldom finishes at once (on Linux not
   even over loopback), and its `EINPROGRESS` (-115) is not a failure: the
   descriptor is answered all the same, and the connection is made once the
   loop reports it writable, when `connectResult` says how it went. Any other
   failure closes the socket and is answered instead of it. An `addr` shorter
   than 18 bytes is -22 before any socket exists. The socket holds
   `TCP_NODELAY` before it connects, as libpq and Go's net package set it on
   every client socket: a client writes whole requests and waits on the
   answer, and Nagle would hold a small write behind an unacknowledged one
   for a delayed ACK (#942). A refused option closes the socket and is
   answered instead of it. */
int32_t nish_tcp_connect(const nish_array *addr) {
  if (addr->len < NISH_ADDR_BYTES) return -22;
  const unsigned char *p = (const unsigned char *)addr->data;
  int v4 = memcmp(p, nish_mapped_prefix, 12) == 0;
  int fd = nish_net_socket(v4 ? AF_INET : AF_INET6, SOCK_STREAM);
  if (fd < 0) return nish_net_fail();
  int one = 1;
  if (setsockopt(fd, IPPROTO_TCP, TCP_NODELAY, &one, sizeof one) != 0) {
    int e = errno;
    close(fd);
    return nish_net_err(e);
  }
  nish_sockaddr s;
  socklen_t n = nish_net_sockaddr(&s, p, (p[16] << 8) | p[17], v4);
  if (connect(fd, &s.sa, n) != 0 && errno != EINPROGRESS) {
    int e = errno;
    close(fd);
    return nish_net_err(e);
  }
  return fd;
}

/* `connectResult(fd)`: how the connection `tcpConnect` started went, once the
   descriptor is writable: 0 when it is made, or its failure (-111 refused,
   -110 timed out) from `SO_ERROR`. The kernel clears `SO_ERROR` as it is
   read, so a failure is answered once. */
int32_t nish_connect_result(int32_t fd) {
  int e = 0;
  socklen_t n = sizeof e;
  if (getsockopt(fd, SOL_SOCKET, SO_ERROR, &e, &n) != 0) return nish_net_fail();
  return e != 0 ? nish_net_err(e) : 0;
}

/* `netRead(fd, buf, off, len)`: at most `len` bytes into `buf` from `off`.
   The compiled call has already checked `0 <= off <= off + len <=
   buf.length`. */
int32_t nish_net_read(int32_t fd, nish_array *buf, int64_t off, int64_t len) {
#if defined(__linux__)
  if (fd >= NR_BASE) {
    struct nr_set *S;
    int32_t ring, slot;
    struct nr_conn *c = nr_decode(fd, &S, &ring, &slot);
    return c ? nr_read(S, c, ring, slot, buf, off, len) : -9;
  }
#endif
  ssize_t n = recv(fd, buf->data + off, (size_t)len, 0);
  return n < 0 ? nish_net_fail() : (int32_t)n;
}

/* `netWrite(fd, buf, off, len)`: at most `len` bytes of `buf` from `off`,
   with a peer that has gone answering -32 rather than raising SIGPIPE. */
int32_t nish_net_write(int32_t fd, const nish_array *buf, int64_t off, int64_t len) {
#if defined(__linux__)
  if (fd >= NR_BASE) {
    struct nr_set *S;
    int32_t ring, slot;
    struct nr_conn *c = nr_decode(fd, &S, &ring, &slot);
    return c ? nr_send(S, c, ring, slot, buf->data + off, len) : -9;
  }
#endif
  ssize_t n = send(fd, buf->data + off, (size_t)len, NISH_NOSIGNAL);
  return n < 0 ? nish_net_fail() : (int32_t)n;
}

/* `netWrite2(fd, a, aoff, alen, b, boff, blen)`: `netWrite` of two ranges in
   one `sendmsg`, so a response head and its body leave in one system call
   without being copied together first. Both ranges are checked by the
   compiled call. The count is at most `alen + blen`; a sum past `INT32_MAX`
   is offered only up to it, so the answer always fits, and a short write is a
   count, as `netWrite`'s is. */
int32_t nish_net_write2(int32_t fd, const nish_array *a, int64_t aoff, int64_t alen, const nish_array *b,
                        int64_t boff, int64_t blen) {
  struct iovec iov[2];
  struct msghdr msg;
  if (blen > (int64_t)INT32_MAX - alen) blen = (int64_t)INT32_MAX - alen;
#if defined(__linux__)
  if (fd >= NR_BASE) {
    struct nr_set *S;
    int32_t ring, slot;
    struct nr_conn *c = nr_decode(fd, &S, &ring, &slot);
    if (!c) return -9;
    int32_t n = nr_send(S, c, ring, slot, a->data + aoff, alen);
    if (n < 0 || n < alen || blen == 0) return n;
    int32_t m = nr_send(S, c, ring, slot, b->data + boff, blen);
    /* With nothing of the first range sent, the second's answer is the
       call's, -11 included, as `sendmsg`'s would be. */
    return n == 0 ? m : m < 0 ? n : n + m;
  }
#endif
  iov[0].iov_base = a->data + aoff;
  iov[0].iov_len = (size_t)alen;
  iov[1].iov_base = b->data + boff;
  iov[1].iov_len = (size_t)blen;
  memset(&msg, 0, sizeof msg);
  msg.msg_iov = iov;
  msg.msg_iovlen = 2;
  ssize_t n = sendmsg(fd, &msg, NISH_NOSIGNAL);
  return n < 0 ? nish_net_fail() : (int32_t)n;
}

/* `netShutdown(fd, how)`: 0 the read side, 1 the write side, 2 both, which
   are `SHUT_RD`, `SHUT_WR` and `SHUT_RDWR` on both platforms. */
int32_t nish_net_shutdown(int32_t fd, int32_t how) {
  if ((uint32_t)how > 2) return -22;
#if defined(__linux__)
  if (fd >= NR_BASE) { struct nr_set *S; int32_t ring, slot;
    struct nr_conn *c = nr_decode(fd, &S, &ring, &slot);
    return c ? nr_shutdown(S, c, ring, slot, how) : -9; }
#endif
  return shutdown(fd, how) != 0 ? nish_net_fail() : 0;
}

/* `fileClose` takes any descriptor, a socket's included, and is another unit's
   (runtime-os.c), which calls this before its `close` when it is linked. */
void nish_net_fd_closing(int32_t fd) { nish_join_clear(fd); }

/* `netClose(fd)`. The descriptor is gone whatever this answers, as `close`
   promises on Linux, so a failure is information rather than a retry. */
int32_t nish_net_close(int32_t fd) {
#if defined(__linux__)
  if (fd >= NR_BASE) {
    struct nr_set *S;
    int32_t ring, slot;
    struct nr_conn *c = nr_decode(fd, &S, &ring, &slot);
    return c ? nr_close(S, c, ring, slot) : -9;
  }
  struct nr_set *R = nr_nsets > 0 ? nr_listener(fd) : NULL;
  if (R) return nr_close_listener(R);
  if (nr_nsets > 0) nr_forget_loop(fd);
  nr_fd_forget(fd);
  nish_signal_fd_closing(fd);
#endif
  nish_join_clear(fd);
  return close(fd) != 0 ? nish_net_fail() : 0;
}

/* `netSetOption(fd, option, value)`: one option from a whitelist, named by
   the runtime's own id rather than a level and an option number, so a
   program can set these five, a ring listener's reserve and the two joining
   ids, and nothing else. `value` is 0 or 1 for the flags and a byte count for the buffers,
   passed to the kernel as it is
   (Linux stores twice a buffer size, to cover its bookkeeping). Linux does
   not keep quick-ACK mode: the kernel leaves it of its own accord, so a
   server that wants it on or off sets it again after each response. */
int32_t nish_net_set_option(int32_t fd, int32_t option, int32_t value) {
#if defined(__linux__)
  /* A slot's socket is the ring's; no option reaches it from here. */
  if (fd >= NR_BASE) {
    struct nr_set *S;
    int32_t ring, slot;
    return nr_decode(fd, &S, &ring, &slot) ? -95 : -9;
  }
#endif
  /* NET_RING_RESERVE is the ring listener's, not a socket option: -22 for a
     negative count, -95 for any descriptor that has no ring set, the epoll
     fallback's and every other platform's listeners included. */
  if (option == 6) {
    if (value < 0) return -22;
#if defined(__linux__)
    struct nr_set *R = nr_nsets > 0 ? nr_listener(fd) : NULL;
    if (R) return nr_reserve(R, value);
#endif
    return -95;
  }
  /* NET_TCP_JOINABLE marks a listener as `tcpListen` marks its own, for one
     opened some other way by a program that made no choice about Nagle:
     prefork's, opened by the supervisor and named to the worker. Only a
     listening TCP socket takes it. One with TCP_NODELAY on was opened by a
     program that chose, so it is refused and that is remembered. A ring
     listener's connections are slots no option reaches, so it is refused with
     the rest. */
  if (option == 7) {
    if (value != 1) return -22;
#if defined(__linux__)
    if (nr_nsets > 0 && nr_listener(fd)) return -95;
    int on = 0;
    socklen_t n = sizeof on;
    if (getsockopt(fd, SOL_SOCKET, SO_ACCEPTCONN, &on, &n) != 0) return nish_net_fail();
    if (on == 0) return -95;
    n = sizeof on;
    if (getsockopt(fd, IPPROTO_TCP, TCP_NODELAY, &on, &n) != 0 || !nish_join_listener(fd)) return -95;
    if (on == 0) return 0;
    nish_join_chosen(fd);
    return -95;
#else
    return -95;
#endif
  }
  /* NET_TCP_HOLD holds a connection's small writes back (1) or sends them at
     once (0), which pushes what is held. Only a connection accepted from a
     marked listener takes it. The bit says so without a system call, so a
     caller pays nothing to find out that it may not, and one `setsockopt` each
     way when it may. A connection's first call reads the option before that: a
     1 is a choice made through another descriptor, which takes the mark off,
     and a 0 is already the hold, so only a first 0 makes both calls. */
  if (option == 8) {
    if ((uint32_t)value > 1) return -22;
#if defined(__linux__)
    unsigned int bits = nish_join_bits(fd);
    if (bits == 0) return -95;
    int off = !value;
    if (bits == NISH_JOIN_MARK) {
      int on = 0;
      socklen_t n = sizeof on;
      if (getsockopt(fd, IPPROTO_TCP, TCP_NODELAY, &on, &n) != 0) return nish_net_fail();
      if (on != 0) {
        nish_join_clear(fd);
        return -95;
      }
      if (!nish_join_held(fd)) return -95;
      if (value == 1) return 0;
    }
    return setsockopt(fd, IPPROTO_TCP, TCP_NODELAY, &off, sizeof off) != 0 ? nish_net_fail() : 0;
#else
    return -95;
#endif
  }
  int level = SOL_SOCKET;
  int name;
  switch (option) {
  case 1:
    level = IPPROTO_TCP;
    name = TCP_NODELAY;
    break;
  case 2:
#if defined(__linux__)
    level = IPPROTO_TCP;
    name = TCP_QUICKACK;
    break;
#else
    return -95;
#endif
  case 3:
    name = SO_KEEPALIVE;
    break;
  case 4:
    name = SO_SNDBUF;
    break;
  case 5:
    name = SO_RCVBUF;
    break;
  default:
    return -22;
  }
  if (setsockopt(fd, level, name, &value, sizeof value) != 0) return nish_net_fail();
  /* The program has chosen for this socket, so nothing else decides now. */
  if (option == 1) nish_join_chosen(fd);
  return 0;
}

/* `netMss(fd)`: the segment size a connected TCP socket sends, the bytes of
   payload one packet carries, or a plain -1 when there is none to read: not
   an errno, because "no MSS" is one answer whatever the reason. A socket
   with no peer is -1 first, as a fresh one answers the default 536 to both
   options below. Linux's `TCP_INFO` answers the current `tcpi_snd_mss`; the
   kernel copies at most the struct it has and says how much, so an answer
   too short to reach the field is not read. `TCP_MAXSEG` is the fallback,
   and Darwin's only reading. A ring slot is -1 too (NURING-39): its socket
   is a fixed file with no descriptor to ask, and io_uring's getsockopt
   command reads only SOL_SOCKET options, not TCP's. */
int32_t nish_net_mss(int32_t fd) {
#if defined(__linux__)
  if (fd >= NR_BASE) return -1;
#endif
  struct sockaddr_storage peer;
  socklen_t len = sizeof peer;
  if (getpeername(fd, (struct sockaddr *)&peer, &len) != 0) return -1;
#if defined(TCP_INFO) && defined(__linux__)
  struct tcp_info info;
  memset(&info, 0, sizeof info);
  len = sizeof info;
  if (getsockopt(fd, IPPROTO_TCP, TCP_INFO, &info, &len) == 0 &&
      len >= offsetof(struct tcp_info, tcpi_snd_mss) + sizeof info.tcpi_snd_mss &&
      info.tcpi_snd_mss > 0 && info.tcpi_snd_mss <= INT32_MAX)
    return (int32_t)info.tcpi_snd_mss;
#endif
#if defined(TCP_MAXSEG)
  int mss = 0;
  len = sizeof mss;
  if (getsockopt(fd, IPPROTO_TCP, TCP_MAXSEG, &mss, &len) == 0 && len == sizeof mss && mss > 0) return mss;
#endif
  return -1;
}

/* `udpBind(host, port, flags)`: a datagram socket, non-blocking and
   close-on-exec, bound like `tcpListen`'s, with `SO_REUSEPORT` for flag 1
   and `UDP_GRO` for flag 2. Flag 4 steers QUIC (docs/h3-multicore.md): it
   needs flag 1 and a group count N from 1 to 255 in bits 8-15, refuses
   flag 2, and attaches a reuseport program that hands each datagram to the
   group's socket at index (DCID byte 0) mod N. A refused attach closes the
   socket and answers the error. Any other bit, flag 4 without 1, with 2 or
   with a count of 0, or a count without 4, is -22; Linux alone has 2 and 4,
   elsewhere they are -95. */
int32_t nish_udp_bind(const nish_str *host, int32_t port, int32_t flags) {
  /* Without flag 4, 0 to 3; with it, flag 1 alone below it and a count. */
  if ((flags & 4) ? (uint32_t)flags > 0xffff || flags < 0x100 || (flags & 0xfb) != 1 : (uint32_t)flags > 3)
    return -22;
#if !defined(__linux__)
  if (flags & 6) return -95;
#endif
  return nish_net_bound(host, port, SOCK_DGRAM, flags, flags & 1);
}

/* Room for the two control messages either direction carries: a segment size
   (a `uint16_t` out, an `int` in) and a TOS byte or traffic class (an `int`
   either way). A union, so the buffer is aligned as a `cmsghdr` must be. */
typedef union nish_cmsgs {
  struct cmsghdr h;
  char b[CMSG_SPACE(sizeof(int)) * 2];
} nish_cmsgs;

/* `udpSendTo(fd, buf, off, len, to, segment, ecn)`: `buf[off, off + len)` to
   the address in `to`, in one `sendmsg`. A `segment` above 0 is
   `UDP_SEGMENT`: the kernel cuts the payload into datagrams of that many
   bytes, the last one shorter, which is one system call for many datagrams.
   `ecn` is the two ECN bits of the IP header (0 not ECN-capable, 1 ECT(1),
   2 ECT(0), 3 CE). A `to` shorter than 18 bytes, a `segment` outside 0..65535
   or an `ecn` outside 0..3 is -22. */
int32_t nish_udp_send_to(int32_t fd, const nish_array *buf, int64_t off, int64_t len, const nish_array *to,
                         int32_t segment, int32_t ecn) {
  if (to->len < NISH_ADDR_BYTES || (uint32_t)segment > 65535 || (uint32_t)ecn > 3) return -22;
  const unsigned char *p = (const unsigned char *)to->data;
  int v4 = memcmp(p, nish_mapped_prefix, 12) == 0;
#if !defined(__linux__)
  if (segment > 0 || ecn > 0) return -95;
  /* Darwin's IPv6 socket takes an IPv4 peer only in its mapped form. */
  nish_sockaddr self;
  socklen_t k = sizeof self;
  if (v4 && getsockname(fd, &self.sa, &k) == 0 && self.sa.sa_family == AF_INET6) v4 = 0;
#endif
  /* Linux: an IPv4 peer as an `AF_INET` address, which an IPv4 socket needs
     and a dual-stack IPv6 one accepts, sending it as IPv4. */
  nish_sockaddr s;
  socklen_t n = nish_net_sockaddr(&s, p, (p[16] << 8) | p[17], v4);
  struct iovec iov = {buf->data + off, (size_t)len};
  struct msghdr m = {.msg_name = &s, .msg_namelen = n, .msg_iov = &iov, .msg_iovlen = 1};
#if defined(__linux__)
  /* Zeroed, so the padding `CMSG_SPACE` adds after each message is too. */
  nish_cmsgs c;
  memset(&c, 0, sizeof c);
  size_t used = 0;
  struct cmsghdr *h = &c.h;
  if (segment > 0) {
    uint16_t size = (uint16_t)segment;
    h->cmsg_level = SOL_UDP;
    h->cmsg_type = UDP_SEGMENT;
    h->cmsg_len = CMSG_LEN(sizeof size);
    memcpy(CMSG_DATA(h), &size, sizeof size);
    used = CMSG_SPACE(sizeof size);
    h = (struct cmsghdr *)(c.b + used);
  }
  if (ecn > 0) {
    /* The level follows the header the datagram leaves with: IPv4's TOS for
       an IPv4 peer, whatever the socket's family, IPv6's traffic class
       otherwise. */
    h->cmsg_level = v4 ? IPPROTO_IP : IPPROTO_IPV6;
    h->cmsg_type = v4 ? IP_TOS : IPV6_TCLASS;
    h->cmsg_len = CMSG_LEN(sizeof ecn);
    memcpy(CMSG_DATA(h), &ecn, sizeof ecn);
    used += CMSG_SPACE(sizeof ecn);
  }
  if (used > 0) {
    m.msg_control = c.b;
    m.msg_controllen = used;
  }
#endif
  ssize_t sent = sendmsg(fd, &m, 0);
  return sent < 0 ? nish_net_fail() : (int32_t)sent;
}

/* `udpRecvFrom(fd, buf, off, len, from, meta)`: the next datagram into
   `buf[off, off + len)` in one `recvmsg`, its sender's address into `from`,
   and into `meta` the segment size (`meta[0]`: the size of each datagram
   `UDP_GRO` coalesced into this one, 0 when it coalesced none) and the ECN
   bits it arrived with (`meta[1]`). A datagram longer than `len` is cut to
   it. -11 when none is waiting; a `from` shorter than 18 bytes or a `meta`
   shorter than 2 is -22 before anything is taken. */
int32_t nish_udp_recv_from(int32_t fd, nish_array *buf, int64_t off, int64_t len, nish_array *from,
                           nish_array *meta) {
  if (from->len < NISH_ADDR_BYTES || meta->len < 2) return -22;
  nish_sockaddr s;
  struct iovec iov = {buf->data + off, (size_t)len};
  nish_cmsgs c;
  struct msghdr m = {
      .msg_name = &s, .msg_namelen = sizeof s, .msg_iov = &iov, .msg_iovlen = 1, .msg_control = c.b, .msg_controllen = sizeof c};
  ssize_t got = recvmsg(fd, &m, 0);
  if (got < 0) return nish_net_fail();
  /* Darwin sets neither option, so both stay 0 there: a `meta[1]` that reads
     as Not-ECT whatever arrived, which is why the -95 of a marked send, not
     this, is how a program learns ECN is unsupported. */
  int32_t info[2] = {0, 0};
#if defined(__linux__)
  for (struct cmsghdr *h = CMSG_FIRSTHDR(&m); h != NULL; h = CMSG_NXTHDR(&m, h)) {
    /* `UDP_GRO` and `IPV6_TCLASS` carry an `int`, IPv4's `IP_TOS` one byte. */
    const unsigned char *d = CMSG_DATA(h);
    int v = *d;
    if (h->cmsg_len >= CMSG_LEN(sizeof v)) memcpy(&v, d, sizeof v);
    if (h->cmsg_level == SOL_UDP && h->cmsg_type == UDP_GRO) info[0] = v;
    if ((h->cmsg_level == IPPROTO_IP && h->cmsg_type == IP_TOS) ||
        (h->cmsg_level == IPPROTO_IPV6 && h->cmsg_type == IPV6_TCLASS))
      info[1] = v & 3;
  }
#endif
  memcpy(meta->data, info, sizeof info);
  nish_net_put(from, &s, m.msg_namelen);
  return (int32_t)got;
}

/* The batch calls. At most `NISH_BATCH_MAX` messages a call, a larger `n`
   clamped to it (the count answered is then short); the kernel's records for
   them are built on the stack, `NISH_BATCH_CHUNK` at a time, so nothing
   allocates. Every argument is checked before the first system call: a
   refused one is -22 and nothing is sent or taken. */
#define NISH_BATCH_MAX 1024
#define NISH_BATCH_CHUNK 64

/* Element `i` of an `i32[]`. */
static int32_t nish_i32_at(const nish_array *a, int32_t i) {
  int32_t v;
  memcpy(&v, a->data + (size_t)i * 4, sizeof v);
  return v;
}

/* `udpSendBatch(fd, buf, offs, lens, addrs, addrOffs, segs, ecns, n)`:
   message `i` is `buf[offs[i], offs[i] + lens[i])` to the 18-byte address at
   `addrs[addrOffs[i]]`, cut into `segs[i]`-byte datagrams by `UDP_SEGMENT`
   when `segs[i] > 0`, each with the ECN bits `ecns[i]`. Linux sends a chunk
   in one `sendmmsg` and stops at the first short chunk; Darwin sends each in
   a `sendmsg` and answers -95 for any segment or mark above 0 before it sends
   anything. The count of messages sent, or the negative errno of the first one
   when it failed; a later failure answers the count before it. */
int32_t nish_udp_send_batch(int32_t fd, const nish_array *buf, const nish_array *offs, const nish_array *lens,
                            const nish_array *addrs, const nish_array *addr_offs, const nish_array *segs,
                            const nish_array *ecns, int32_t n) {
  if (n < 0) return -22;
  if (n > NISH_BATCH_MAX) n = NISH_BATCH_MAX;
  if (offs->len < (uint64_t)n || lens->len < (uint64_t)n || addr_offs->len < (uint64_t)n || segs->len < (uint64_t)n ||
      ecns->len < (uint64_t)n)
    return -22;
  int offload = 0;
  for (int32_t i = 0; i < n; i++) {
    int64_t o = nish_i32_at(offs, i), l = nish_i32_at(lens, i), a = nish_i32_at(addr_offs, i);
    int32_t s = nish_i32_at(segs, i), e = nish_i32_at(ecns, i);
    if (o < 0 || l < 0 || (uint64_t)(o + l) > buf->len || a < 0 || (uint64_t)(a + NISH_ADDR_BYTES) > addrs->len ||
        (uint32_t)s > 65535 || (uint32_t)e > 3)
      return -22;
    offload |= s > 0 || e > 0;
  }
  int32_t done = 0;
#if defined(__linux__)
  (void)offload;
  while (done < n) {
    int k = n - done < NISH_BATCH_CHUNK ? n - done : NISH_BATCH_CHUNK;
    struct mmsghdr mm[NISH_BATCH_CHUNK];
    struct iovec iov[NISH_BATCH_CHUNK];
    nish_sockaddr sa[NISH_BATCH_CHUNK];
    /* Zeroed, so the padding `CMSG_SPACE` adds is too. */
    union {
      struct cmsghdr h;
      char b[CMSG_SPACE(sizeof(uint16_t)) + CMSG_SPACE(sizeof(int))];
    } cm[NISH_BATCH_CHUNK];
    memset(mm, 0, sizeof mm[0] * (size_t)k);
    memset(cm, 0, sizeof cm[0] * (size_t)k);
    for (int j = 0; j < k; j++) {
      int32_t i = done + j;
      const unsigned char *p = (const unsigned char *)addrs->data + nish_i32_at(addr_offs, i);
      /* An IPv4 peer as an `AF_INET` address, as `nish_udp_send_to` sends it. */
      struct msghdr *m = &mm[j].msg_hdr;
      m->msg_namelen = nish_net_sockaddr(&sa[j], p, (p[16] << 8) | p[17], memcmp(p, nish_mapped_prefix, 12) == 0);
      m->msg_name = &sa[j];
      iov[j].iov_base = buf->data + nish_i32_at(offs, i);
      iov[j].iov_len = (size_t)nish_i32_at(lens, i);
      m->msg_iov = &iov[j];
      m->msg_iovlen = 1;
      int32_t s = nish_i32_at(segs, i);
      int e = nish_i32_at(ecns, i);
      size_t used = 0;
      if (s > 0) {
        uint16_t size = (uint16_t)s;
        cm[j].h.cmsg_level = SOL_UDP;
        cm[j].h.cmsg_type = UDP_SEGMENT;
        cm[j].h.cmsg_len = CMSG_LEN(sizeof size);
        memcpy(CMSG_DATA(&cm[j].h), &size, sizeof size);
        used = CMSG_SPACE(sizeof size);
      }
      if (e > 0) {
        struct cmsghdr *h = (struct cmsghdr *)(cm[j].b + used);
        int v4 = sa[j].sa.sa_family == AF_INET;
        h->cmsg_level = v4 ? IPPROTO_IP : IPPROTO_IPV6;
        h->cmsg_type = v4 ? IP_TOS : IPV6_TCLASS;
        h->cmsg_len = CMSG_LEN(sizeof e);
        memcpy(CMSG_DATA(h), &e, sizeof e);
        used += CMSG_SPACE(sizeof e);
      }
      if (used > 0) {
        m->msg_control = cm[j].b;
        m->msg_controllen = used;
      }
    }
    int r = sendmmsg(fd, mm, (unsigned)k, 0);
    if (r < 0) return done == 0 ? nish_net_fail() : done;
    done += r;
    if (r < k) break;
  }
#else
  if (offload) return -95;
  if (n == 0) return 0;
  /* Darwin's IPv6 socket takes an IPv4 peer only in its mapped form. */
  nish_sockaddr self;
  socklen_t sk = sizeof self;
  int six = getsockname(fd, &self.sa, &sk) == 0 && self.sa.sa_family == AF_INET6;
  for (; done < n; done++) {
    const unsigned char *p = (const unsigned char *)addrs->data + nish_i32_at(addr_offs, done);
    nish_sockaddr s;
    socklen_t sl = nish_net_sockaddr(&s, p, (p[16] << 8) | p[17], !six && memcmp(p, nish_mapped_prefix, 12) == 0);
    struct iovec iov = {buf->data + nish_i32_at(offs, done), (size_t)nish_i32_at(lens, done)};
    struct msghdr m = {.msg_name = &s, .msg_namelen = sl, .msg_iov = &iov, .msg_iovlen = 1};
    if (sendmsg(fd, &m, 0) < 0) return done == 0 ? nish_net_fail() : done;
  }
#endif
  return done;
}

/* `udpRecvBatch(fd, buf, stride, n, lens, from)`: up to `n` waiting
   datagrams, never blocking. Datagram `i` lands in `buf[i * stride, +
   stride)`, cut to `stride` when longer, its length in `lens[i]` and its
   sender's 18 bytes at `from[i * 18]`. Linux takes a chunk in one
   `recvmmsg(MSG_DONTWAIT)`, Darwin each in a `recvmsg`; either stops at the
   first short chunk or empty queue. The count taken, -11 when none was
   waiting, or the negative errno of the first receive. No control buffer is
   passed, so on a `UDP_GRO` socket a slot can hold a coalesced run whose
   segment size is dropped. */
int32_t nish_udp_recv_batch(int32_t fd, nish_array *buf, int32_t stride, int32_t n, nish_array *lens,
                            nish_array *from) {
  if (n < 0 || stride < 0 || (n > 0 && stride == 0)) return -22;
  if (n > NISH_BATCH_MAX) n = NISH_BATCH_MAX;
  if ((uint64_t)n * (uint64_t)stride > buf->len || lens->len < (uint64_t)n ||
      from->len < (uint64_t)n * NISH_ADDR_BYTES)
    return -22;
  int32_t done = 0;
  while (done < n) {
    int k = n - done < NISH_BATCH_CHUNK ? n - done : NISH_BATCH_CHUNK;
    nish_sockaddr sa[NISH_BATCH_CHUNK];
    socklen_t sl[NISH_BATCH_CHUNK];
    int32_t got[NISH_BATCH_CHUNK];
    int r = 0;
#if defined(__linux__)
    struct mmsghdr mm[NISH_BATCH_CHUNK];
    struct iovec iov[NISH_BATCH_CHUNK];
    memset(mm, 0, sizeof mm[0] * (size_t)k);
    for (int j = 0; j < k; j++) {
      iov[j].iov_base = buf->data + (size_t)(done + j) * (size_t)stride;
      iov[j].iov_len = (size_t)stride;
      mm[j].msg_hdr.msg_name = &sa[j];
      mm[j].msg_hdr.msg_namelen = sizeof sa[j];
      mm[j].msg_hdr.msg_iov = &iov[j];
      mm[j].msg_hdr.msg_iovlen = 1;
    }
    r = recvmmsg(fd, mm, (unsigned)k, MSG_DONTWAIT, NULL);
    if (r < 0) return done == 0 ? nish_net_fail() : done;
    for (int j = 0; j < r; j++) {
      sl[j] = mm[j].msg_hdr.msg_namelen;
      got[j] = (int32_t)mm[j].msg_len;
    }
#else
    for (; r < k; r++) {
      struct iovec iov = {buf->data + (size_t)(done + r) * (size_t)stride, (size_t)stride};
      struct msghdr m = {.msg_name = &sa[r], .msg_namelen = sizeof sa[r], .msg_iov = &iov, .msg_iovlen = 1};
      ssize_t g = recvmsg(fd, &m, MSG_DONTWAIT);
      if (g < 0) {
        if (done + r == 0) return nish_net_fail();
        break;
      }
      sl[r] = m.msg_namelen;
      got[r] = (int32_t)g;
    }
#endif
    for (int j = 0; j < r; j++) {
      int32_t i = done + j, len = got[j] < stride ? got[j] : stride;
      memcpy(lens->data + (size_t)i * 4, &len, sizeof len);
      nish_array at = {NISH_ADDR_BYTES, NISH_ADDR_BYTES, from->data + (size_t)i * NISH_ADDR_BYTES};
      nish_net_put(&at, &sa[j], sl[j]);
    }
    done += r;
    if (r < k) break;
  }
  return done;
}

/* The readiness loop. Level-triggered: a descriptor that is still ready is
   reported again by the next wait, so a program that handles one event of
   many loses none. The events a program asks for and is told of are bits: 1
   readable, 2 writable, and, told only, 4 for a hang-up or an error. A token
   is the program's own `i32` for the descriptor, handed back as it was
   given. Nothing allocates: the kernel's records for one wait are on the
   stack, at most `NISH_POLL_CHUNK` of them, and whatever did not fit is still
   ready at the next wait. */
#define NISH_POLL_CHUNK 256
#if defined(__linux__)
#define NISH_POLL_ADD EPOLL_CTL_ADD
#define NISH_POLL_MODIFY EPOLL_CTL_MOD
#define NISH_POLL_REMOVE EPOLL_CTL_DEL
#else
#define NISH_POLL_ADD 0
#define NISH_POLL_MODIFY 1
#define NISH_POLL_REMOVE 2
#endif

/* `pollCreate()`: a loop descriptor, close-on-exec from the moment it exists
   on Linux, where `epoll_create1(EPOLL_CLOEXEC)` sets it atomically, and from
   the `fcntl` after `kqueue()` on Darwin, where a child another thread spawns
   in between can inherit it, as `nish_net_setup`'s sockets can. */
int32_t nish_poll_create(void) {
  nish_net_raise_nofile();
#if defined(__linux__)
  int fd = epoll_create1(EPOLL_CLOEXEC);
  if (fd >= 0) nr_fd_forget(fd);
#else
  int fd = kqueue();
  if (fd >= 0) fcntl(fd, F_SETFD, FD_CLOEXEC);
#endif
  return fd < 0 ? nish_net_fail() : fd;
}

#if !defined(__linux__)
/* One kqueue change, answered as an errno or 0. `EV_RECEIPT` returns each
   change's own result rather than failing the whole call, and takes no event
   off the queue. */
static int nish_poll_change(int32_t loop, int32_t fd, int filter, int flags, int32_t token) {
  struct kevent k;
  EV_SET(&k, fd, filter, flags | EV_RECEIPT, 0, 0, (void *)(intptr_t)token);
  if (kevent(loop, &k, 1, &k, 1, NULL) < 0) return errno;
  return (k.flags & EV_ERROR) ? (int)k.data : 0;
}
#endif

/* Add, modify or remove `fd` in `loop`. epoll does each in one call, with
   the token in `data.u32`. kqueue has a filter per direction rather than a
   set of events, so the answers epoll gives are built from filters: a
   descriptor in the loop has at least one, a disabled read filter standing for
   one added watching nothing; an add first touches both filters with no flags,
   which answers ENOENT for a filter not there, and is EEXIST when either is;
   a modification or a removal deletes both, and is ENOENT when neither was
   there; a modification then adds the ones asked for, each carrying the token
   in `udata`. A touch rewrites the filter's `udata`, and the add touches both
   filters, so the add that answers -17 leaves the descriptor watched for its
   old events, both ways, under the token it gave rather than the old one. */
static int32_t nish_poll_ctl(int32_t loop, int op, int32_t fd, int32_t events, int32_t token) {
  if ((uint32_t)events > 3) return -22;
#if defined(__linux__)
  if (nr_nsets > 0) {
    int stale;
    struct nr_set *S;
    struct nr_vent *v = nr_vent_for(fd, &stale, &S);
    if (stale) return -9;
    if (v) return nr_ctl(loop, op, v, S, events, token);
  }
  struct epoll_event e;
  memset(&e, 0, sizeof e);
  e.events = ((events & 1) ? EPOLLIN : 0) | ((events & 2) ? EPOLLOUT : 0);
  /* The high word is 0 for a descriptor, and 1 for a ring set's own. */
  e.data.u64 = (uint32_t)token;
  if (epoll_ctl(loop, op, fd, &e) != 0) return nish_net_fail();
  nr_fd_note(loop, op, fd, events);
  return 0;
#else
  int r, w;
  if (op == NISH_POLL_ADD) {
    r = nish_poll_change(loop, fd, EVFILT_READ, 0, token);
    w = nish_poll_change(loop, fd, EVFILT_WRITE, 0, token);
    if (r == 0 || w == 0) return -17;
    if (r != ENOENT) return nish_net_err(r);
    if (w != ENOENT) return nish_net_err(w);
  } else {
    r = nish_poll_change(loop, fd, EVFILT_READ, EV_DELETE, 0);
    w = nish_poll_change(loop, fd, EVFILT_WRITE, EV_DELETE, 0);
    if (r != 0 && w != 0) return nish_net_err(r);
    if (op == NISH_POLL_REMOVE) return 0;
  }
  int e = 0;
  if (events & 1) e = nish_poll_change(loop, fd, EVFILT_READ, EV_ADD | EV_ENABLE, token);
  if (e == 0 && (events & 2)) e = nish_poll_change(loop, fd, EVFILT_WRITE, EV_ADD | EV_ENABLE, token);
  if (events == 0) e = nish_poll_change(loop, fd, EVFILT_READ, EV_ADD | EV_DISABLE, token);
  return e != 0 ? nish_net_err(e) : 0;
#endif
}

/* `pollAdd(loop, fd, events, token)`: watch `fd` for `events` under `token`. */
int32_t nish_poll_add(int32_t loop, int32_t fd, int32_t events, int32_t token) {
  return nish_poll_ctl(loop, NISH_POLL_ADD, fd, events, token);
}

/* `pollModify(loop, fd, events, token)`: the same descriptor, new events or a new token. */
int32_t nish_poll_modify(int32_t loop, int32_t fd, int32_t events, int32_t token) {
  return nish_poll_ctl(loop, NISH_POLL_MODIFY, fd, events, token);
}

/* `pollRemove(loop, fd)`: stop watching `fd`. Closing it does the same. */
int32_t nish_poll_remove(int32_t loop, int32_t fd) { return nish_poll_ctl(loop, NISH_POLL_REMOVE, fd, 0, 0); }

/* `pollWait(loop, ready, timeoutMs)`: wait until a descriptor is ready or
   `timeout_ms` milliseconds pass, a negative one never, and write a token and
   its events into `ready` per ready descriptor, `ready[2k]` and
   `ready[2k + 1]`. The count is at most `ready.length / 2` and at most
   `NISH_POLL_CHUNK`. Until the process has opened a ring listener, a signal
   that interrupts the wait answers 0, as a timeout does, rather than waiting
   again past the deadline; the program's loop comes round and, if it watches
   `signalFd()`, finds the signal ready. From then on, for the rest of the
   process's life, an interrupted wait sleeps again (NURING-14).
   A `ready` shorter than 2 is -22. */
int32_t nish_poll_wait(int32_t loop, nish_array *ready, int32_t timeout_ms) {
  uint64_t room = ready->len / 2;
  if (room == 0) return -22;
  int max = room < NISH_POLL_CHUNK ? (int)room : NISH_POLL_CHUNK;
  int32_t *out = (int32_t *)ready->data;
#if defined(__linux__)
  if (nr_nsets > 0) return nr_poll_wait(loop, out, max, timeout_ms);
  struct epoll_event e[NISH_POLL_CHUNK];
  /* epoll waits forever for any negative timeout, as the language does. */
  int n = epoll_wait(loop, e, max, timeout_ms);
  if (n < 0) return errno == EINTR ? 0 : nish_net_fail();
  for (int i = 0; i < n; i++) {
    uint32_t got = e[i].events;
    out[2 * i] = (int32_t)e[i].data.u32;
    out[2 * i + 1] = ((got & EPOLLIN) ? 1 : 0) | ((got & EPOLLOUT) ? 2 : 0) | ((got & (EPOLLHUP | EPOLLERR)) ? 4 : 0);
  }
  return n;
#else
  /* A record per filter, so a descriptor ready both ways is two, folded here
     into one pair as epoll's one event is. Twice the room is asked for, so a
     full `ready` is not cut short by the folding; a descriptor that finds no
     pair free is still ready at the next wait. */
  struct kevent e[NISH_POLL_CHUNK];
  struct timespec t = {timeout_ms / 1000, (long)(timeout_ms % 1000) * 1000000};
  int got = kevent(loop, NULL, 0, e, 2 * max < NISH_POLL_CHUNK ? 2 * max : NISH_POLL_CHUNK, timeout_ms < 0 ? NULL : &t);
  if (got < 0) return errno == EINTR ? 0 : nish_net_fail();
  int n = 0;
  for (int i = 0; i < got; i++) {
    int32_t bits = (e[i].filter == EVFILT_READ ? 1 : 2) | ((e[i].flags & (EV_EOF | EV_ERROR)) ? 4 : 0);
    int k = 0;
    while (k < n && e[k].ident != e[i].ident) k++;
    if (k == n) {
      if (n == max) continue;
      e[n] = e[i];
      out[2 * n] = (int32_t)(intptr_t)e[i].udata;
      out[2 * n + 1] = 0;
      n++;
    }
    out[2 * k + 1] |= bits;
  }
  return n;
#endif
}

/* `pollWaitBatchUs(loop, ready, timeoutMs, minEvents, maxWaitUs)`: wait as
   `pollWait` does for the first event, then, on a loop with one ring set,
   up to `max_wait_us` more until `minEvents` are ready (nr_batch). */
static int32_t nr_poll_wait_batch(int32_t loop, nish_array *ready, int32_t timeout_ms, int32_t min_events,
                                  int64_t max_wait_us) {
#if defined(__linux__)
  uint64_t room = ready->len / 2;
  if (nr_nsets > 0 && min_events > 1 && max_wait_us > 0 && room > 0) {
    int max = room < NISH_POLL_CHUNK ? (int)room : NISH_POLL_CHUNK;
    int32_t *out = (int32_t *)ready->data;
    nr_epoch++;
    int n = nr_poll_wait(loop, out, max, timeout_ms);
    if (n <= 0 || n >= min_events || n >= max) return n;
    return nr_batch(loop, out, n, max, min_events, max_wait_us);
  }
#else
  (void)min_events;
  (void)max_wait_us;
#endif
  return nish_poll_wait(loop, ready, timeout_ms);
}

/* `pollWaitBatch`: the window in milliseconds, widened before the multiply
   so INT32_MAX stays a window, not an overflow. */
int32_t nish_poll_wait_batch(int32_t loop, nish_array *ready, int32_t timeout_ms, int32_t min_events,
                             int32_t max_wait_ms) {
  return nr_poll_wait_batch(loop, ready, timeout_ms, min_events, (int64_t)max_wait_ms * 1000);
}

int32_t nish_poll_wait_batch_us(int32_t loop, nish_array *ready, int32_t timeout_ms, int32_t min_events,
                                int32_t max_wait_us) {
  return nr_poll_wait_batch(loop, ready, timeout_ms, min_events, max_wait_us);
}

/* The Unix-domain address `path` names into `s`, its length into `n`, and 1
   or 0 for whether it is abstract; or the failure, before any socket exists.
   An empty path or one with a NUL inside is -22, and so is a bare `@`. A path
   too long for `sun_path` with its NUL is -36: the kernel would cut it short
   or refuse it, and a cut one binds a file the program never named
   (docs/security/runtime.md, RT-33). A leading `@` is Linux's abstract
   namespace: the rest, at most `sizeof sun_path - 1` bytes, follows a NUL,
   and the length is exact, because the name is every byte the length covers.
   Darwin has no abstract namespace, so there `@` is -95. */
static int32_t nish_unix_addr(const nish_str *path, struct sockaddr_un *s, socklen_t *n) {
  const char *p = path->data;
  uint64_t len = path->len;
  memset(s, 0, sizeof *s);
  s->sun_family = AF_UNIX;
  if (len == 0 || strlen(p) != len || (len == 1 && p[0] == '@')) return -22;
  int abstract = p[0] == '@';
#if !defined(__linux__)
  if (abstract) return -95;
#endif
  if (len + !abstract > sizeof s->sun_path) return -36;
  memcpy(s->sun_path, p, len);
  if (abstract) s->sun_path[0] = 0;
  *n = (socklen_t)(offsetof(struct sockaddr_un, sun_path) + len + !abstract);
#if !defined(__linux__)
  s->sun_len = (unsigned char)*n;
#endif
  return abstract;
}

/* Whether the socket file at `s` (`n` bytes) is stale, for `unixListen` flag
   1 after a bind found the path taken: 0 once it is unlinked, else the
   failure. Anything but a socket is -17 and left alone. A probe connects to
   it: a refusal means nothing listens, and only then is the file unlinked; a
   connect that succeeds or would wait (a full backlog) is a live listener,
   -98. The probe is a connection the live listener sees and that closes at
   once. Between the probe and the unlink another process may bind the path,
   and that file is the one unlinked: the socket's directory is the trust
   boundary (RT-34). Darwin refuses a connect to a listener whose backlog is
   full with the same `ECONNREFUSED` as one to a dead file, so the probe
   cannot tell them apart there, and a socket file in the way is -95 and left
   alone: the flag never removes a live listener's file. */
static int32_t nish_unix_stale(const struct sockaddr_un *s, socklen_t n) {
  struct stat st;
  if (lstat(s->sun_path, &st) != 0) return errno == ENOENT ? 0 : nish_net_fail();
  if (!S_ISSOCK(st.st_mode)) return -17;
#if !defined(__linux__)
  (void)n;
  return -95;
#else
  int probe = nish_net_socket(AF_UNIX, SOCK_STREAM);
  if (probe < 0) return nish_net_fail();
  int e = connect(probe, (const struct sockaddr *)s, n) == 0 ? 0 : errno;
  close(probe);
  if (e != ECONNREFUSED) return e == 0 || e == EAGAIN || e == EINPROGRESS ? -98 : nish_net_err(e);
  return unlink(s->sun_path) != 0 && errno != ENOENT ? nish_net_fail() : 0;
#endif
}

/* A listening Unix stream socket at `path`, or the failure. A path that
   exists is -98, unless flag 1 asks `nish_unix_stale` to clear a socket file
   nothing listens on, after which the bind is tried once more; any other bit
   is -22, and an abstract name ignores the flag, since no file is left
   behind. A pathname socket's file gets `mode` between the bind and the
   listen: a connect needs write permission on it, and until the listen every
   connect is refused, so the umask's mode the bind gave it never admits
   anyone (RT-35; `tests/cases/net_unix_paths` checks the order under umask
   0). A failure after the bind closes the socket and unlinks the
   file it made, so no failure leaves a descriptor or a file behind
   (RT-36). */
static int32_t nish_unix_bound(const nish_str *path, int32_t backlog, int32_t flags, int32_t mode) {
  if ((uint32_t)flags > 1) return -22;
  struct sockaddr_un s;
  socklen_t n;
  int32_t abstract = nish_unix_addr(path, &s, &n);
  if (abstract < 0) return abstract;
  int fd = nish_net_socket(AF_UNIX, SOCK_STREAM);
  if (fd < 0) return nish_net_fail();
  int bound = bind(fd, (struct sockaddr *)&s, n);
  if (bound != 0 && errno == EADDRINUSE && (flags & 1) && !abstract) {
    int32_t stale = nish_unix_stale(&s, n);
    if (stale != 0) {
      close(fd);
      return stale;
    }
    bound = bind(fd, (struct sockaddr *)&s, n);
  }
  if (bound != 0) {
    int e = errno;
    close(fd);
    return nish_net_err(e);
  }
  if ((!abstract && chmod(s.sun_path, (mode_t)mode) != 0) || listen(fd, backlog) != 0) {
    int e = errno;
    close(fd);
    if (!abstract) unlink(s.sun_path);
    return nish_net_err(e);
  }
  return fd;
}

/* `unixListen(path, backlog, flags)`: a listening Unix stream socket whose
   file only its owner may connect to (0600). */
int32_t nish_unix_listen(const nish_str *path, int32_t backlog, int32_t flags) {
  return nish_unix_bound(path, backlog, flags, 0600);
}

/* `unixListenMode(path, backlog, flags, mode)`: the same with the file's mode
   chosen, 0 to 0o777 and no other bits; an abstract name has no file to give
   one, so it is -22, as a mode outside the range is. */
int32_t nish_unix_listen_mode(const nish_str *path, int32_t backlog, int32_t flags, int32_t mode) {
  if ((uint32_t)mode > 0777) return -22;
  if (path->len > 0 && path->data[0] == '@') return -22;
  return nish_unix_bound(path, backlog, flags, mode);
}

/* `unixConnect(path)`: a new socket, non-blocking and close-on-exec,
   connecting to the listener at `path`. A Unix connect finishes at once or
   fails; a full backlog is -11 on Linux (`EAGAIN`) and -111 on Darwin, which
   answers it as it answers a dead file, and either closes the socket, so the
   caller tries again later. `EINPROGRESS` is answered as `tcpConnect`
   answers it: the descriptor, with `connectResult` to say how it went once it
   is writable. Any other failure closes the socket and is answered. */
int32_t nish_unix_connect(const nish_str *path) {
  struct sockaddr_un s;
  socklen_t n;
  int32_t abstract = nish_unix_addr(path, &s, &n);
  if (abstract < 0) return abstract;
  int fd = nish_net_socket(AF_UNIX, SOCK_STREAM);
  if (fd < 0) return nish_net_fail();
  if (connect(fd, (struct sockaddr *)&s, n) != 0 && errno != EINPROGRESS) {
    int e = errno;
    close(fd);
    return nish_net_err(e);
  }
  return fd;
}

/* `unixAccept(fd)`: the next connection, non-blocking and close-on-exec; -11
   when none is waiting. A Unix peer has no address worth the name (a client
   is seldom bound), so none is written. */
int32_t nish_unix_accept(int32_t fd) {
#if defined(__linux__)
  int c = accept4(fd, NULL, NULL, SOCK_NONBLOCK | SOCK_CLOEXEC);
#else
  int c = nish_net_setup(accept(fd, NULL, NULL));
#endif
  nish_join_clear(c);
  return c < 0 ? nish_net_fail() : c;
}

/* `unixSocketPair(kind, fds)`: two connected sockets into `fds[0]` and
   `fds[1]`, non-blocking and close-on-exec, and 0. Kind 1 is a byte stream,
   kind 2 keeps each write one message (`SOCK_SEQPACKET`), and any other kind,
   or an `fds` shorter than two, is -22 before any socket exists. Darwin has
   no Unix `SOCK_SEQPACKET`, so kind 2 there is -95. */
int32_t nish_unix_socket_pair(int32_t kind, nish_array *fds) {
  if ((kind != 1 && kind != 2) || fds->len < 2) return -22;
  int sv[2];
  nish_net_raise_nofile();
#if defined(__linux__)
  if (socketpair(AF_UNIX, (kind == 1 ? SOCK_STREAM : SOCK_SEQPACKET) | SOCK_NONBLOCK | SOCK_CLOEXEC, 0, sv) != 0)
    return nish_net_fail();
#else
  if (socketpair(AF_UNIX, kind == 1 ? SOCK_STREAM : SOCK_SEQPACKET, 0, sv) != 0)
    return errno == EPROTONOSUPPORT || errno == EPROTOTYPE ? -95 : nish_net_fail();
  nish_net_setup(sv[0]);
  nish_net_setup(sv[1]);
#endif
  int32_t *out = (int32_t *)fds->data;
  nish_join_clear(sv[0]);
  nish_join_clear(sv[1]);
  out[0] = sv[0];
  out[1] = sv[1];
  return 0;
}

/* 0 when `fd` is a Unix-domain socket, the one kind a descriptor or a
   credential passes over; else the refusal: -88 for a descriptor that is not
   a socket, -95 for a socket of another family, and the host's failure for a
   descriptor that is not open (-9). Asked before the call rather than read
   from it, because a TCP socket does not refuse `SCM_RIGHTS` as such: Linux
   answers -22 for the control message, and `SO_PEERCRED` on one succeeds with
   no peer behind it. */
static int32_t nish_unix_only(int32_t fd) {
  struct sockaddr_un s;
  socklen_t n = sizeof s;
  if (getsockname(fd, (struct sockaddr *)&s, &n) != 0) return nish_net_fail();
  return s.sun_family == AF_UNIX ? 0 : -95;
}

/* The most descriptors one `recvFd` makes room for: one is kept and every
   other is closed, so the room only decides how many the kernel installs to
   be closed rather than drops itself (docs/security/runtime.md, RT-37). */
#define NISH_RECV_FDS 8

/* Linux marks a received descriptor close-on-exec as it arrives; Darwin has
   no such flag, and `nish_recv_fd` marks it after (RT-38). */
#if defined(__linux__)
#define NISH_RECV_CLOEXEC MSG_CMSG_CLOEXEC
#else
#define NISH_RECV_CLOEXEC 0
#endif

/* `sendFd(sock, fd, buf, off, len)`: `len` bytes of `buf` from `off`, with
   one `SCM_RIGHTS` copy of `fd` riding on them, and the bytes sent or the
   failure. A descriptor travels with data, so `len` 0 is -22, and so is a
   negative `fd`; one that is not open is the kernel's -9. Only a Unix socket
   carries one (`nish_unix_only`). A gone peer is -32, as `netWrite`'s is.
   The descriptor stays open here: the receiver gets its own. */
int32_t nish_send_fd(int32_t sock, int32_t fd, const nish_array *buf, int64_t off, int64_t len) {
  if (len == 0 || fd < 0) return -22;
  int32_t kind = nish_unix_only(sock);
  if (kind != 0) return kind;
  union {
    struct cmsghdr h;
    char room[CMSG_SPACE(sizeof(int))];
  } c;
  memset(&c, 0, sizeof c);
  struct iovec v = {buf->data + off, (size_t)len};
  struct msghdr m;
  memset(&m, 0, sizeof m);
  m.msg_iov = &v;
  m.msg_iovlen = 1;
  m.msg_control = c.room;
  m.msg_controllen = sizeof c.room;
  struct cmsghdr *h = CMSG_FIRSTHDR(&m);
  h->cmsg_level = SOL_SOCKET;
  h->cmsg_type = SCM_RIGHTS;
  h->cmsg_len = CMSG_LEN(sizeof(int));
  int one = fd;
  memcpy(CMSG_DATA(h), &one, sizeof one);
  ssize_t n = sendmsg(sock, &m, NISH_NOSIGNAL);
  return n < 0 ? nish_net_fail() : (int32_t)n;
}

/* `recvFd(sock, buf, off, len, fd)`: at most `len` bytes into `buf` from
   `off`, and the bytes read (0 at end of stream) or the failure. `fd[0]` is
   the first descriptor the message carried, or -1 when it carried none; every
   further one is closed before the answer, so a peer cannot make this process
   hold descriptors it never asked for (RT-37). A message carrying more than
   NISH_RECV_FDS has the rest dropped by the kernel (`MSG_CTRUNC`), and the
   bytes and the first descriptor are answered under the same rule. `len` 0 is
   -22, as `sendFd`'s is, and so is an empty `fd`, both before anything is
   read. The descriptor kept is close-on-exec: from the receive on Linux
   (`MSG_CMSG_CLOEXEC`), and from the `fcntl` after it on Darwin, where a child
   another thread spawns in between inherits it (RT-38); a Darwin `fcntl`
   that fails closes it and answers the failure, so no descriptor is handed
   out without the flag. It is not made
   non-blocking: its status flags are the open file's, which the sender
   shares. */
int32_t nish_recv_fd(int32_t sock, nish_array *buf, int64_t off, int64_t len, nish_array *fd) {
  if (len == 0 || fd->len < 1) return -22;
  int32_t *out = (int32_t *)fd->data;
  out[0] = -1;
  int32_t kind = nish_unix_only(sock);
  if (kind != 0) return kind;
  union {
    struct cmsghdr h;
    char room[CMSG_SPACE(NISH_RECV_FDS * sizeof(int))];
  } c;
  struct iovec v = {buf->data + off, (size_t)len};
  struct msghdr m;
  memset(&m, 0, sizeof m);
  m.msg_iov = &v;
  m.msg_iovlen = 1;
  m.msg_control = c.room;
  m.msg_controllen = sizeof c.room;
  ssize_t n = recvmsg(sock, &m, NISH_RECV_CLOEXEC);
  if (n < 0) return nish_net_fail();
  int32_t err = 0;
  int kept = 0;
  for (struct cmsghdr *h = CMSG_FIRSTHDR(&m); h; h = CMSG_NXTHDR(&m, h)) {
    if (h->cmsg_level != SOL_SOCKET || h->cmsg_type != SCM_RIGHTS) continue;
    /* Counted from the header, but never past the room the kernel filled:
       a truncated message's last header may claim more than arrived. */
    size_t room = (size_t)((char *)m.msg_control + m.msg_controllen - (char *)CMSG_DATA(h));
    size_t claim = h->cmsg_len > CMSG_LEN(0) ? h->cmsg_len - CMSG_LEN(0) : 0;
    size_t count = (claim < room ? claim : room) / sizeof(int);
    for (size_t k = 0; k < count; k++) {
      int got;
      memcpy(&got, CMSG_DATA(h) + k * sizeof(int), sizeof got);
      if (!kept) {
        kept = 1;
#if !defined(__linux__)
        if (fcntl(got, F_SETFD, FD_CLOEXEC) != 0) {
          err = nish_net_fail();
          close(got);
          continue;
        }
#endif
        nish_join_clear(got);
        out[0] = got;
      } else {
        close(got);
      }
    }
  }
  return err != 0 ? err : (int32_t)n;
}

/* `peerCredentials(fd, out)`: the process at the other end of a connected
   Unix socket, as `out[0..2]` = pid, uid, gid, and 0; an `out` shorter than
   three is -22 before anything is asked. The kernel recorded them when the
   connection was made (`connect`, or `socketpair` for a pair), so a peer that
   has since changed its uid, or passed the socket to another process, still
   reads as it was then (RT-39). A socket with no peer, listening or never
   connected, is -107 (ENOTCONN) on both: Linux's `SO_PEERCRED` would answer
   the listener's own credentials, or none, so `getpeername` is asked first;
   a peer that has since closed keeps its connect-time answer. Linux reads
   `SO_PEERCRED`. Darwin reads uid
   and gid from `getpeereid` and the pid from `LOCAL_PEERPID` where the SDK
   names it, else -1. */
int32_t nish_peer_credentials(int32_t fd, nish_array *out) {
  if (out->len < 3) return -22;
  int32_t kind = nish_unix_only(fd);
  if (kind != 0) return kind;
  int32_t *o = (int32_t *)out->data;
#if defined(__linux__)
  struct sockaddr_un a;
  socklen_t an = sizeof a;
  if (getpeername(fd, (struct sockaddr *)&a, &an) != 0) return nish_net_fail();
  struct ucred c;
  socklen_t n = sizeof c;
  if (getsockopt(fd, SOL_SOCKET, SO_PEERCRED, &c, &n) != 0) return nish_net_fail();
  o[0] = (int32_t)c.pid;
  o[1] = (int32_t)c.uid;
  o[2] = (int32_t)c.gid;
#else
  uid_t uid;
  gid_t gid;
  if (getpeereid(fd, &uid, &gid) != 0) return nish_net_fail();
  int32_t pid = -1;
#if defined(LOCAL_PEERPID)
  pid_t p;
  socklen_t n = sizeof p;
  if (getsockopt(fd, SOL_LOCAL, LOCAL_PEERPID, &p, &n) == 0) pid = (int32_t)p;
#endif
  o[0] = pid;
  o[1] = (int32_t)uid;
  o[2] = (int32_t)gid;
#endif
  return 0;
}
#endif
