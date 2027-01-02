# Networking

`nish:net` gives a program TCP and UDP sockets and a loop that waits for
whichever of them is ready. It is a thin layer: every socket is non-blocking,
there is no callback: your `main` is the loop, or an
[`async` function](../language/async.md) waits on a socket with `readable` and
`writable` from `nish:async`. The protocol
stack on top of it (TLS, HTTP/1.1, HTTP/2, HTTP/3) is in the
[standard library](standard-library.md); this page is about the sockets
themselves, and [Unix sockets](unix-sockets.md) covers the Unix-domain
listeners, connections and pairs, passing a descriptor over one, and naming
the process at the other end. The rules are in the reference,
[`nish:net`](../../reference/language/builtins.md#nishnet-addresses-non-blocking-tcp-and-udp-and-the-readiness-loop).

Every function is also a global, as every `nish:` export is, but importing them
says where they come from. They are native only: a `wasm32` build has no
sockets, and the compiler refuses a call to any of them there.

## Errors are numbers

Every call but the two [batch calls](#many-datagrams-a-call-udpsendbatch-and-udprecvbatch)
answers an `i32`. Zero or more is success: a descriptor, a count of
bytes, or `0`. A negative number is the failure's error number, negated, and
the ones a loop branches on are the same on every platform:

| Answer | Meaning |
| --- | --- |
| `-11` | would block: nothing to read, no room to write, nobody waiting to be accepted. Call again once the loop says the socket is ready |
| `-32` | the peer has gone. Writing to it never kills the process with `SIGPIPE` |
| `-98` | the port is already in use |
| `-111` | the connection was refused |
| `-22` | a bad argument: a host that is not a numeric address, a flag that does not exist |

Hosts are numeric literals, `"127.0.0.1"` or `"::1"`: the socket calls never
look a name up. To reach a name, resolve it first with
[`nish/net/dns`](#names-nishnetdns). `"::"` listens on every address, IPv4 and
IPv6 both.

## A server

`tcpListen(host, port, backlog)` opens a listening socket; port `0` lets the
kernel choose one, and `netLocalPort(fd)` tells you which. `tcpAccept(fd,
peer)` takes the next waiting connection and writes its address into `peer`,
an 18-byte `u8[]`. `netRead` and `netWrite` move bytes between a socket and a
range of a `u8[]`, and `netClose` closes it.

To wait, make a loop with `pollCreate()`, watch each socket with
`pollAdd(loop, fd, events, token)` — `1` for readable, `2` for writable, and a
`token` you choose to tell the sockets apart — and call
`pollWait(loop, ready, timeoutMs)`. It fills `ready` with pairs, a token and
its events, and answers how many, `0` when the timeout passed.

The range of a `u8[]` that `netRead` and `netWrite` take is checked while
the program runs unless the compiler can see the window is inside the buffer
(`buf, 0, buf.length`, or an offset of 0 and a count tested with
`n >= 0 && n <= buf.length`, or a window `buf, start, end - start` under
`start >= 0 && start <= end && end <= buf.length`), so the examples test a
count before they pass it on, as the echo below does. `nish/net/prefork` calls standard-library code that keeps
panic sites until the standard library is made panic-free, so the example
that uses it builds with
[`--allow-panics`](cli.md#asking-what-a-program-can-do) for now.

<!-- nish:ok -->
```ts
import { netClose, netLocalPort, netRead, netWrite, pollAdd, pollCreate, pollWait, tcpAccept, tcpListen } from "nish:net";

export const main = (): i32 => {
  const server = tcpListen("127.0.0.1", 0, 16);
  if (server < 0) {
    return 1;
  }
  console.log(`listening on ${netLocalPort(server)}`);
  const loop = pollCreate();
  pollAdd(loop, server, 1, 0);
  const ready: i32[] = [0, 0];
  const peer = new Array<u8>(18);
  const buf = new Array<u8>(4096);
  // Wait up to a second for one client, and echo back what it sends first.
  if (pollWait(loop, ready, 1000) > 0) {
    const conn = tcpAccept(server, peer);
    if (conn >= 0) {
      pollAdd(loop, conn, 1, 1);
      if (pollWait(loop, ready, 1000) > 0) {
        const n = netRead(conn, buf, 0, buf.length);
        if (n > 0 && n <= buf.length) {
          netWrite(conn, buf, 0, n);
        }
      }
      netClose(conn);
    }
  }
  netClose(server);
  netClose(loop);
  return 0;
};
```

A real server keeps accepting until `tcpAccept` answers `-11`, keeps reading
until `netRead` does, and holds on to what `netWrite` could not send yet. The
loop is level-triggered: anything you leave unread is reported again on the
next `pollWait`.

To log a client or limit how many connections it holds, accept with
`Http1Server`'s `acceptFrom(peer)` instead of `accept()`. It writes the
client's address into `peer`, an array of at least 18 bytes, in the form
`netAddress` writes. Behind a proxy that is the proxy's address, and a
`NET_LISTEN_RING` listener writes 18 zeros for every client, so neither can
tell clients apart.

The protocol servers in `nish/net` keep no timer of their own: your loop owns
the clock. Call their `expire(monotonicNanos())` once a turn, with a
`pollWait` timeout no longer than the shortest deadline, and they close what
has gone on too long. `Http1Server` closes an idle slot, a head past
`headTimeout`, and a refused client still draining past `lingerTimeout`
(it shuts its write side and reads what the client still sends, up to
`lingerBytes`, so the error response is not lost to a reset).
`Http2TlsServer` closes a client that has not acknowledged its SETTINGS
within `settingsTimeout`, or is quiet past `idleTimeout`. `Http3Server`
needs no `expire`: its timer wheel already runs on the clock your loop hands
`tick`, so it closes a slot with no request open past
`Http3Config.idleTimeout` (60 s), and one whose client trickles a request's
head past `headTimeout` (30 s), by itself. A QUIC PING keeps the connection,
not the slot. A WebTransport layer ends a session quiet past its
`idleTimeout` and drops datagrams past `maxDatagramsPerSecond`; dropping is
the whole defence, as datagrams may be lost anyway, so a burst never closes
the session. Each limit has a default and is checked at start-up.
`http1ServerChecked(config, listener, size)` checks an `Http1Config` once
and answers a cap outside its range as an `Err`, where `new Http1Server`
makes a server whose `whyRefused()` names the cap and whose `accept` closes
each socket and answers `H1_POOL_FULL`. On that server `tryConnection(slot)`
answers null, and `connection(slot)` a connection that reads and sends nothing
(`http1ConnectionChecked` is the same check for one connection);
`examples/file-server.ts` and `examples/prefork-server.ts` are built this way
and need no `--allow-panics`. HTTP/3 has the same pair:
`openHttp3Server(quicConfig, config, fd, size, entropy)` answers a slot count
outside 1 to 65,536 as an `Err`, where `new Http3Server` makes a server of no
slots, which accepts no connection, and a bad worker pair as an `Err`, where
`new Http3Server` panics. It also answers an `Err` for a configuration every
connection would refuse (a cap out of range, an `idleTimeout` or `headTimeout`
below one millisecond, WebTransport without QUIC datagrams, a connection
window too small for the request streams), naming the rule as
`http3ConfigFault(config, quicConfig)` does; `new Http3Server` accepts one,
and then closes every connection it accepts with H3_INTERNAL_ERROR.
`openWebTransport(config, h3)` answers a cap outside its range, or an
`Http3Connection` with `webtransportSessions` 0, as an `Err`; over such a
connection `new WebTransport` makes a layer with no sessions, which answers
every request for one 501.
[The standard library's `nish/net` section](standard-library.md#nishnet) has
the details.

### Keeping a request loop's memory flat

A server's loop runs until it is stopped, so whatever a pass allocates and
does not give back grows for as long as it serves. A pass that calls
`accept` or `respond` stores into the server's memory, and the compiler then
keeps everything the pass allocated until the loop ends: a reply text built
with a template on every request piles up. The compiler warns (NL9018) and
names the line. Build the temporary inside a block that opens with
`using a = arena()`, copying what must outlive it into a buffer you made
before the loop, and answer after the block:

```ts
while (event !== H1_NEED_MORE && event !== H1_ERROR) {
  if (event === H1_END) {
    {
      using a = arena();
      fill(heads, `request ${heads.served}\n`); // copies into heads.reply
    }
    answer(server.connection(slot), heads); // calls respond, outside the block
  }
  event = server.next(slot);
}
```

Over 20,000 requests the first version grew 1,252 kB and this one none. The
compiler refuses the block if anything allocated in it could outlive it, so
the rewrite cannot lose a value you still need. `--deny-retention` turns the
warning into an error, as it does for the
[other retention warnings](../language/memory.md#what-you-do-have-to-think-about).

The same holds when the text is built in a handler the loop calls. A helper
that builds the reply and also answers stores into the server's memory, so it
has no scope of its own either, and what it drops piles up in the loop. The
warning sits on the loop and names the helper's line. Put the block inside the
helper, around the work that builds the text:

```ts
const readPost = (conn: Http1Connection, heads: Heads): void => {
  {
    using a = arena();
    fill(heads, `request ${heads.served}\n`);
  }
  answer(conn, heads);
};
```

## How many connections: the descriptor limit

Every connection a server holds is a file descriptor, and the operating
system caps how many one process may have open with two limits: a soft one,
which the process may raise itself, and a hard one above it, which only the
operator may. Shells and service managers often start a program with a soft
limit of 1024 (256 on macOS), far below a hard limit of 65536 or more.

A native program's first `nish:net` call that makes a descriptor
(`tcpListen`, `tcpConnect`, `udpBind`, `unixListen`, `unixConnect`,
`unixSocketPair` or `pollCreate`) raises the soft limit to the hard one, once
for the whole process, as Node and Go do at start-up. On macOS it stops at
`OPEN_MAX` (10240); where `kern.maxfilesperproc` is set lower, the raise
fails and the program keeps the limit it had. A program that never calls
`nish:net` keeps the limit it was given, and so does one that only accepts on
a listener it was handed (`recvFd`, socket activation) without making a
descriptor of its own.

Past the hard limit is the operator's to set: `ulimit -Hn` in the shell that
starts the server, `LimitNOFILE=` in a systemd unit, or the container's
`nofile` limit (`docker run --ulimit nofile=…`). At the limit, a call that
wants a descriptor answers -24 (`EMFILE`), and `nish/net/handler` waits for
one to close rather than spin (on `-23`, a full set of ring slots, too). On
Linux a listener can serve past the limit instead: see
[More connections than descriptors](#more-connections-than-descriptors-net_listen_ring).

A child the program starts with `spawn` inherits the raised soft limit, as
it would under Node. A child that relies on the lower one should lower it
itself.

## Sharing a port and turning Nagle off: `tcpListenFlags`

`tcpListenFlags(host, port, backlog, flags)` is `tcpListen` with one more
argument, a set of flags added together. Flag `1` sets `SO_REUSEPORT`, which lets several listeners that all
ask for it open the same port, each with its own queue of waiting connections:

- **On Linux** the kernel spreads new connections across them. Start the same
  server several times, each process with its own listener on one port, and
  the connections are shared between the processes without a load balancer in
  front. Only listeners started by the same user may share.
- **On macOS** they share the port, but one listener takes the connections. It
  still lets a new copy of a server open the port before the old one closes,
  so a restart drops nothing.

Flag `2` sets `TCP_NODELAY` on every connection `tcpAccept` takes from the
listener, on every platform. Without it the kernel may hold a small write back
until the peer acknowledges the last one (Nagle's algorithm), which saves
packets for a stream of tiny writes and costs a round trip for a server that
answers each request with one small write. The bytes that arrive are the same
either way; only when they leave changes.

A socket `tcpConnect` opens holds `TCP_NODELAY` already, as libpq and Go set
it on every client socket: a client sends a whole request and waits on the
answer, so there is nothing for Nagle to save.

Flag `0` opens the listener `tcpListen` does and `3` is both. Flag `4` steers connections
for [`nish/net/prefork`](#a-server-on-every-core-nishnetprefork), and flag
`8` is the next section's. Any other bit answers `-22`.
A listener without flag `1` cannot open a port a listener with it holds, nor
the other way round: both answer `-98`.

Calling `tcpListenFlags` is a choice about small writes, even when the flags
say nothing of them. Its connections hold a small write back while an earlier
one is unacknowledged, unless flag `2` is there, and `HttpHandler` leaves them
so. That goes for flag `1` and for `HandlerLimits.listen` too. On a listener
from `tcpListen`, `HttpHandler`
[joins the pieces of one turn](#two-writes-in-one-turn) instead.

<!-- nish:ok -->
```ts
import { netClose, netLocalPort, tcpListenFlags } from "nish:net";

export const main = (): i32 => {
  const first = tcpListenFlags("127.0.0.1", 0, 64, 1);
  if (first < 0) {
    return 1;
  }
  const port = netLocalPort(first);
  // The same port again: allowed, because both listeners asked for it.
  const second = tcpListenFlags("127.0.0.1", port, 64, 1);
  console.log(`${second >= 0}`); // true
  console.log(`${tcpListenFlags("127.0.0.1", port, 64, 4)}`); // -22
  netClose(second);
  netClose(first);
  return 0;
};
```

A program can watch both listeners in one loop, as in the server above, and
accept from whichever is ready. A server that wants both the shared port and
its small answers sent at once opens each listener with `3`.

<a id="more-connections-than-descriptors-net_listen_ring"></a>

## More connections than descriptors: `NET_LISTEN_RING`

On Linux a listener opened with the flag `NET_LISTEN_RING` (`8`) takes its
connections into io_uring rings instead of the descriptor table. What
`tcpAccept` answers is then a **slot handle**, a number from `1048576` up,
and the descriptor limit no longer bounds how many a process holds: one
listener serves thousands of connections under a `nofile` limit of 1024,
with only a few dozen descriptors open.

A slot handle goes wherever a server loop puts a connection. `netRead`,
`netWrite`, `netWrite2`, `netClose`, `netLocalPort` and the poll calls take
it as they take a descriptor, with the same answers: `-11` until `pollWait`
reports the handle ready, then progress, and `0` at the end of the stream. A
loop written for descriptors runs unchanged. What differs:

- `netShutdown` queues the shutdown behind the bytes already written, so the
  peer reads them and then the end of the stream. After the write side is
  shut, `netWrite` answers `-32`; after the read side is, `netRead` answers
  what is queued and then `0`. `Http1Server`'s lingering close works on a
  slot as on a descriptor.
- `netMss` answers `-1`: the ring cannot ask the socket for its segment
  size, so take your fallback.
- `netSetOption` answers `-95`, and every call that needs a real descriptor
  (`sendFd`, `peerCredentials`) answers `-9`, as does any call on a handle
  after its `netClose`.
- `tcpAccept` writes the peer's address as zeros.
- A slot handle is in one poll loop at a time: `pollAdd` to a second loop
  answers `-17` until the first removes it or is closed.
- Once a connection has failed, by a peer's reset or a failed send,
  `netWrite` answers the errno (`-104` for a reset), and `netRead` answers it
  on every read once the queued bytes are read, where a descriptor answers it
  once and then `0`.
- When every slot the listener may hold is taken, `tcpAccept` answers `-23`.
  Each ring listener holds up to 64 rings of as many slots as the descriptor
  limit, at most 16,384 a ring. Close a connection and the next waiting one
  takes its slot.
- If the kernel is short of memory for a new connection, `tcpAccept`
  answers `-12` or `-105` once, as it does for a plain listener. The
  listener then pauses for a moment (10 ms, doubling to 640 ms while the
  shortage lasts) and goes on accepting; waiting connections stay queued.
- If the listener's accept fails with any other error but `-11`, `-4`,
  `-103` or `-71`, the listener is broken: it stops accepting and
  `tcpAccept` answers that error from then on. Close the listener and listen
  again.
- A process opens at most 31 ring listeners in its life, closed ones
  included; the 32nd `tcpListenFlags` with `NET_LISTEN_RING` answers `-23`.
- Each connection holds at most 256 KiB that the peer has not taken yet. A
  `netWrite` past that copies what fits; a full connection answers `-11`
  until the peer reads, as a full socket buffer does.

The kernel may refuse rings: a seccomp filter (some container runtimes), a
kernel without io_uring, or `io_uring_disabled` set. Then the listener
serves descriptors as if the flag were not there, and `netRingState()` says
what happened: `1` for rings, `0` until a listener has found rings or a
refusal, or the refusal as a negative errno (`-1` when a filter or
`io_uring_disabled` forbids it, `-38` for a kernel without io_uring). The
first listener that finds rings or a refusal decides for the whole process.
A listener whose rings fail for want of descriptors or memory serves
descriptors itself, and a later listener asks again.
On macOS the flag is accepted and does nothing.

To see what a ring server's rings are doing, start it with the environment
variable `NISH_URING_STATS` set to anything but an empty string or `0`. The
first ring listener reads it when it opens. Then `kill -USR1` the process and
the loop's next `pollWait` prints one line a ring listener on stderr:

```log
uring-stats signal port=8080 sends=3000 pool_new=497 pool_held=0 pool_cached=68 live=3000 slots=3072 enters=9120 windows=410 window_waits=820 nobufs=0 parked=0 parked_peak=0 parked_rearms=0 taskrun_stale=0
```

`sends` counts the sends the rings have made, `pool_new` the send buffers
they have allocated, `pool_held` those queued on a connection now and
`pool_cached` those kept for reuse; `live` is the open connections and
`slots` the slots the rings hold. `enters` counts the
`io_uring_enter` calls on the listener's rings, `windows` the
`pollWaitBatch` and `pollWaitBatchUs` calls that opened a batch window on it and `window_waits`
the sleeps those windows took. `nobufs` counts the receives that found
every one of the ring's receive buffers lent out; each such connection waits
its turn on a queue, `parked` is how many wait now over all the rings,
`parked_peak` the longest any one ring's queue has been, and `parked_rearms`
counts the turns given to waiting connections. Each wait wakes at most as many as the
ring has buffers free, oldest first, so a burst of uploads past the buffers
slows those connections down without losing or reordering a byte.
`taskrun_stale` counts the times the kernel flagged a ring as having work
for it and the ring found none; each such ring is looked at again within
10 ms rather than on every wait. Closing a ring listener prints its line
once more, marked `close`. The handler, once installed, stays for the rest
of the process; after the last ring listener closes, `SIGUSR1` prints
nothing. Without the variable the runtime installs no handler and `SIGUSR1`
ends the process, as it would anyway. `signalFd()` reports only `SIGINT`
and `SIGTERM`, so it never takes `SIGUSR1` from the dump.

<!-- nish:ok -->
```ts
import { NET_LISTEN_RING, netClose, netRingState, tcpListenFlags } from "nish:net";

export const main = (): i32 => {
  const listener = tcpListenFlags("127.0.0.1", 0, 1024, 1 | NET_LISTEN_RING);
  if (listener < 0) {
    return 1;
  }
  const state = netRingState();
  if (state === 1) {
    console.log("connections go into rings");
  } else {
    console.log(`descriptors, because rings answered ${state}`);
  }
  netClose(listener);
  return 0;
};
```

Use the flag when a server needs more connections than its limit allows and
nothing it does with a connection needs a descriptor. A server that hands
connections to another process with `sendFd` keeps descriptors.

`nish/net/handler` takes the flag through its limits. Set
`HandlerLimits.ring` and open the listener with `limits.listen(host, port,
backlog, flags)`, which is `tcpListenFlags` with `NET_LISTEN_RING` added when
`ring` is set, then hand it to `openHttpHandler(limits, listener, router)`,
which answers a limit below its least, or a readiness loop it could not make,
as an `Err`, as with any listener. `HandlerLimits.slots` is then the cap on connections, not the
descriptor limit: set it to what the server should hold. When every ring slot
is taken, the handler rests its listener on the `-23`, as it does on `-24`
for descriptors, until a connection closes or 100 ms pass, so a full server
waits rather than spin. `h.resting()` is true while it does, for a server
that wants to log or count the times it is full:

<!-- nish:ok -->
```ts
import { HandlerLimits, openHttpHandler } from "nish/net/handler";
import { RouterLimits, routerChecked } from "nish/net/router";
import { netClose, netRingState } from "nish:net";

export const main = (): i32 => {
  const limits = new HandlerLimits();
  limits.ring = true;
  limits.slots = 100000;
  const listener = limits.listen("127.0.0.1", 0, 4096, 0);
  if (listener < 0) {
    return 1;
  }
  const router = routerChecked(new RouterLimits());
  if (router.isErr()) {
    netClose(listener);
    return 1;
  }
  const opened = openHttpHandler(limits, listener, router.value);
  if (opened.isErr()) {
    console.error(opened.error);
    netClose(listener);
    return 1;
  }
  const h = opened.value;
  console.log(netRingState() === 1 ? "connections go into rings" : "descriptors");
  h.drain();
  netClose(listener);
  return 0;
};
```

A handler that serves names its routes with `router.addRoute(method,
pattern)`, which answers a `RouteHandle`, a value only the router makes
(neither `new RouteHandle(...)` nor an object literal shaped like one
compiles in your program), and takes each request with `h.take()`, which
answers `null` when none is ready.
A request's `route` is an `i32`, the route's index: it equals the `id` of the
handle `addRoute` answered for the route it matched, so the program compares
the two:

<!-- nish:ok -->
```ts
import { HandlerLimits, openHttpHandler } from "nish/net/handler";
import { RouterLimits, routerChecked } from "nish/net/router";
import { netClose, tcpListen } from "nish:net";

export const main = (): i32 => {
  const made = routerChecked(new RouterLimits());
  if (made.isErr()) {
    return 1;
  }
  const router = made.value;
  const hello = router.addRoute("GET", "/hello");
  const listener = tcpListen("127.0.0.1", 0, 16);
  if (listener < 0) {
    return 1;
  }
  const opened = openHttpHandler(new HandlerLimits(), listener, router);
  if (opened.isErr()) {
    netClose(listener);
    return 1;
  }
  const h = opened.value;
  h.wait(0);
  let r = h.take();
  while (r !== null) {
    if (r.route === hello.id) {
      h.empty(r, 204);
    } else {
      h.refuse(r);
    }
    r = h.take();
  }
  h.drain();
  netClose(listener);
  return 0;
};
```

The handler's answer methods answer `HANDLER_REFUSED` for a call they
cannot make, such as a second answer to one request, and their `try` twins
an `Err` with the reason; for an index the route lacks, the request's
`param` answers `HANDLER_ABSENT`, `paramDecimal` -1 and `paramIs` `false`.
[Your first API server](api-server.md) walks through a whole one.

### Taking events in batches: `pollWaitBatch` and `pollWaitBatchUs`

A busy ring server wakes once per event if its loop waits with `pollWait`:
each wait answers the one connection that is ready, the program serves it,
and waits again. `pollWaitBatch(loop, ready, timeoutMs, minEvents,
maxWaitMs)` waits as `pollWait` does for the first event, up to
`timeoutMs`, and then up to `maxWaitMs` more for `minEvents` pairs, so one
wake serves several connections:

<!-- nish:ok -->
```ts
import { NET_LISTEN_RING, netClose, pollAdd, pollCreate, pollWaitBatch, tcpListenFlags } from "nish:net";

export const main = (): i32 => {
  const listener = tcpListenFlags("127.0.0.1", 0, 1024, NET_LISTEN_RING);
  if (listener < 0) {
    return 1;
  }
  const loop = pollCreate();
  pollAdd(loop, listener, 1, -1);
  const ready: i32[] = new Array<i32>(64);
  // Up to 100 ms for a first event, then up to 2 ms more for 16 of them.
  const n = pollWaitBatch(loop, ready, 100, 16, 2);
  console.log(n === 0 ? "idle" : `${n} ready`);
  netClose(listener);
  netClose(loop);
  return 0;
};
```

- An idle loop is not woken every `maxWaitMs`: with nothing ready the call
  sleeps to `timeoutMs` and answers `0`, as `pollWait` does.
- `ready`'s length caps the batch. A `ready` of 8 answers at most 4 pairs
  whatever `minEvents` asks for.
- `maxWaitMs` is what the batch costs in latency. The second wait sleeps
  in the ring and wakes once the ring has finished as many operations as
  pairs are still missing, so a batch that fills ends then, not at the
  window's end. A send's completion counts too, so a wake can come short of
  `minEvents`, and the wait goes on for the rest. A window that does not
  fill is slept out in steps of `maxWaitMs / 8` or 10 ms, whichever is
  longer, so at most eight.
- The second wait watches no other descriptor, so any other descriptor in
  the loop, `signalFd()` included, that becomes ready during it is left to
  the next call. That call takes it at once, but if its own batch is short
  it waits its own window too, so a loop that calls `pollWaitBatch` sees
  the event up to twice `maxWaitMs` after it came.
  On a loop whose only other descriptor is `signalFd()`, a signal ends the
  batch within 10 ms, unless `signalFd()` was closed; then it waits as any
  other descriptor does.
- With no ring listener, or with a `minEvents` of 1 or a `maxWaitMs` of 0,
  it is `pollWait`. On macOS the code makes it `pollWait` too, but no test
  has run there: the project's macOS network CI job is off.
- The runtime fills a batch from at most 256 events, so a `minEvents` above
  256 waits as 256 does. A process with two or more open ring listeners does
  not batch: each call answers as `pollWait` would.

A millisecond is long next to a request a server answers in tens of
microseconds. `pollWaitBatchUs(loop, ready, timeoutMs, minEvents,
maxWaitUs)` is the same call with the window in microseconds:

<!-- nish:ok -->
```ts
import { NET_LISTEN_RING, netClose, pollAdd, pollCreate, pollWaitBatchUs, tcpListenFlags } from "nish:net";

export const main = (): i32 => {
  const listener = tcpListenFlags("127.0.0.1", 0, 1024, NET_LISTEN_RING);
  if (listener < 0) {
    return 1;
  }
  const loop = pollCreate();
  pollAdd(loop, listener, 1, -1);
  const ready: i32[] = new Array<i32>(64);
  // Up to 100 ms for a first event, then up to 200 µs more for 32 of them.
  const n = pollWaitBatchUs(loop, ready, 100, 32, 200);
  console.log(n === 0 ? "idle" : `${n} ready`);
  netClose(listener);
  netClose(loop);
  return 0;
};
```

A window under 10 ms is one sleep in the ring unless the batch fills
first. Pick one by load. A window that fills, or nearly fills, saves
wakes and CPU. One that a light load does not fill costs a wake at its
end, so it buys nothing. Measure before you set it (below).

`HttpHandler` takes the same two numbers through its limits:
`HandlerLimits.minEvents` (default 1) and `HandlerLimits.maxWaitMs` (default
0). With `minEvents` above 1 and `maxWaitMs` above 0, `h.wait(timeout)` is
`pollWaitBatch(loop, ready, timeout, minEvents, maxWaitMs)`; a `wait(0)`,
which must not block, and the defaults are `pollWait`, the loop the handler
always ran. A `minEvents` under 1 or a `maxWaitMs` outside 0 to 1000 is a
panic in `new HttpHandler` and an `Err` naming both from
`openHttpHandler`. Set them on a ring
server whose CPU per request matters more to it than `maxWaitMs` of added
latency on a quiet connection; leave them at the defaults otherwise. On
one 4-vCPU box at 30,000 requests a second, `minEvents` 64 with
`maxWaitMs` 1 cut the server's CPU a request by a quarter to a third at
18,000 connections across two runs, showed no saving at 96,000 outside the
run-to-run noise, and added about 2 ms to the median latency at both
([the benchmarks](../../BENCHMARKS.md#batched-ring-waits-minevents-and-maxwaitms)).

Two more limits say what `HttpHandler` does when requests arrive faster than
the program answers them. Both are in milliseconds, and both are 0, which is
off, by default:

- `HandlerLimits.lifoAfterMs`: while the oldest queued request has waited
  longer than this, `h.take()` gives out the newest one. Below it, the oldest
  goes first as always. A pipelined request may count as new or wait behind
  the other connections' requests, and which is not promised, so `lifoAfterMs`
  alone does not share the server fairly between connections.
- `HandlerLimits.shedAfterMs`: before it returns, `h.wait()` answers `503` with
  `Retry-After: 1` to every request queued longer than this, and those are not
  handed to the program. `h.shed()` counts them.

Set `shedAfterMs` above `lifoAfterMs` whenever you set the latter. Newest
first alone leaves an old request waiting while newer ones keep arriving.

Both compare a request's age as of the last `h.wait()`, and only `h.wait()`
sheds, so a request that passes the limit after it can still be handed over.
Time spent in the kernel before the handler read the request does not count.
To use them, take a bounded number of requests a turn, and call `h.wait(0)`
instead of a longer wait while `h.ready()` is true: a wait that blocks with a
request queued can shed it when it returns. Ask `h.ready()` after the last
answer of the turn, because an answer can queue its connection's next
request. `h.oldestWaitMs()` is
the age of the oldest queued request, which is worth exporting as a metric
either way. One connection's answers always go out in the order it asked.

A loop that holds nothing but one ring listener's connections, and at most
`signalFd()`, waits on the ring itself on Linux 5.11 and later, with either
call, while the listener uses one ring (rings it reserved and has not
filled yet do not count). With `signalFd()` in
the loop it also needs a ring `--sandbox` does not restrict and a
`signalFd()` the program has not closed. Otherwise the call waits as before;
nothing about the answers changes, only the cost of the wait.

### Two writes in one turn

On Linux, when an `HttpHandler` program writes an answer in several pieces
between two calls of `wait`, small pieces can share packets. A small piece may
wait until the client acknowledges what was sent before it, which can take
40 ms, or until the answer or the turn ends, whichever comes first. So a
handler that writes a piece and then works for a long time before it returns
to `wait` should not count on the client having that piece.

Nothing is asked of the program. It costs two system calls for each answer
sent in two or more pieces, and each answer to a pipelined request counts, so a
program that has the whole answer should still write it once.
Answers to pipelined requests can take a packet each where they shared one
before. An answer that leaves in one send costs no more calls.

Some answers are not joined, and their last bytes can still wait for the
acknowledgement:

- an answer of no stated length made of one `write` and an `end`: the mark
  that ends it is a second, small send;
- a `write` in one turn and the `end` in a later one, when nothing of that
  connection was joined before: each turn sends one piece;
- any answer on a listener from `tcpListenFlags`, or from
  `HandlerLimits.listen`, without flag `2`. That includes flag `1` alone,
  chosen only to share a port: add `2` to it to send small writes at once;
- any answer on macOS or Windows, where nothing is joined.

To choose for yourself, set `NET_TCP_NODELAY` on the connection's own
descriptor: that choice is always kept. Through another descriptor of the same
socket, such as a `dup`, a 1 set before the first joined answer is kept and a 0
is not.

After an answer that was joined, the connection sends small pieces as soon as
they are written, in later turns too. A stream that writes one small piece a
turn then sends a packet for each, where pieces could share one before. Each
piece arrives sooner, and the server does more work for it.

With one 20-byte piece every millisecond to a client 20 ms away, the middle
piece took 10.4 ms to arrive, not 19.7, and cost 9.8 µs of CPU, not 5.3:
about half a percent more of one core for each such stream. With a piece every
10 ms it took 10.6 ms, not 20.9, and cost 17 µs, not 9. Pieces written as fast
as the loop turns cost about 2.4 times the CPU and 6 times the packets: gather
those before writing.

<a id="reserving-rings-for-a-burst-net_ring_reserve"></a>

### Reserving rings for a burst: `NET_RING_RESERVE`

A ring listener makes its rings as connections arrive: the first when it
opens, the next when the one taking connections is full. Each new ring maps
its queues, registers its slots with the kernel and sets up a pool of receive
buffers, so a server that grows through a burst asks for memory, and faults
it in, at the moment it is busiest. `netSetOption(listener, NET_RING_RESERVE,
n)` makes the rings `n` connections need at once, with their buffers and slot
records written, and the burst then fills them in order:

<!-- nish:ok -->
```ts
import { NET_LISTEN_RING, NET_RING_RESERVE, netClose, netSetOption, tcpListenFlags } from "nish:net";

export const main = (): i32 => {
  const listener = tcpListenFlags("127.0.0.1", 0, 1024, NET_LISTEN_RING);
  if (listener < 0) {
    return 1;
  }
  // Rings for 4,096 connections now, rather than as they arrive.
  const reserved = netSetOption(listener, NET_RING_RESERVE, 4096);
  console.log(reserved === 0 ? "reserved" : `no reserve (${reserved}); rings, if any, grow on demand`);
  netClose(listener);
  return 0;
};
```

What a reserve costs is memory, from the call on, whether connections come
or not. A ring is about 2.3 MiB once its pages are written at 1,024 slots and
4.1 MiB at 16,384: 2 MiB of receive buffers, about 200 KiB of queues and
about 120 bytes a slot. A ring has as many slots as the descriptor limit, up
to 16,384, so a reserve of 10,000 under a `nofile` limit of 1,024 makes ten
rings, about 23 MiB; under a limit of 16,384 it makes one, about 4.1 MiB.
A `NET_LISTEN_RING_WIDE` ring of 65,536 slots is about 10 MiB written: its
receive buffers, its slot records and its connection table are each 2 MiB or
more, so each is mapped in whole 2 MiB pages, written in full when it is
made and advised for transparent huge pages. A table the reserve makes, and
the listener's first ring, is advised first and then written, so a kernel
whose THP is `always` or `madvise` backs each 2 MiB with one huge page and
one TLB entry from the start, and any work the kernel does to find those
pages happens in the call. A table made while the server serves (a ring a
burst of connections adds, a ring's connection table at its first accept) is
written first, on whatever pages the kernel has free, and advised after, so
the kernel's own `khugepaged` thread turns it into huge pages later: under
THP defrag `madvise`, Ubuntu's default, a page fault in an advised range
compacts memory on the spot, which on a machine short of free memory stalls
the server for milliseconds at a time. With THP `never` the tables are the
same mappings on 4 KiB pages. The environment variable `NISH_HUGE_PAGES`
changes this: `0` puts no table on huge pages (as before 0.70), and `eager`
advises every table first, the reserve's way, wherever it is made. It does
the same for the pages of a SQLite page cache of 2 MiB or more, which
`nish/sqlite` keeps in 2 MiB chunks written in full as the cache grows and
advised after, unless `eager` (`0` keeps them on the default allocator).
Rings reserved and not yet used cost the loop nothing: a wait visits only the
rings in use. Without the call nothing is reserved, as before.

- It answers `0`, or `-28` when `n` is more than the listener's rings can
  hold (64 rings, or 16 with `NET_LISTEN_RING_WIDE`), and then makes none.
- Under `--sandbox` the rings come from those the sandbox made before the
  program started; a reserve past them answers `-28` and keeps the rings it
  took. A ring or table there is no memory for answers `-12`, and the
  descriptor limit `-24`; the rings made before it stay, used as
  connections arrive.
- The socket is checked before `n`: a connection's own handle answers `-95`
  (`-9` once closed) whatever `n` is. Then a negative `n` is `-22`, on any
  other socket.
- Then any other socket that is not a ring listener answers `-95`: a listener
  without the flag, one the kernel refused rings for and serves on
  descriptors, and on macOS. Take `-95` as "serve anyway"; there is nothing
  to reserve.

Reserve once, before the first accept, for the burst the server expects to
take at once, not for every connection it will ever hold: rings past the
reserve are still made as before.

Rings are off by default. What one ring process costs against five processes
on descriptors, with an SQLite lookup per request, is measured in
[the benchmarks](../../BENCHMARKS.md#io_uring-under-the-handler-wp63-s4).

## Many datagrams a call: `udpSendBatch` and `udpRecvBatch`

A UDP server that answers many peers pays one system call a datagram with
`udpSendTo` and `udpRecvFrom`. The batch calls move up to 1,024 datagrams a
call instead: on Linux one `sendmmsg` or `recvmmsg` for every 64.

`udpSendBatch` takes the bytes of every message in one buffer, with each
message's offset and length, and the addresses in another, with each message's
offset into it, so messages to one peer share its 18 bytes. `segs[i]` above
`0` cuts message `i` into datagrams of that size, as `udpSendTo`'s `segment`
does, and `0` sends it as one datagram. `ecns[i]` is the message's ECN mark,
`0` to `3`, as `udpSendTo`'s `ecn` is. `udpRecvBatch` takes whatever is
waiting, never blocking: datagram `i` lands in its own `stride`-byte slot of
`buf`, cut to `stride` if it is longer, with its length in `lens[i]` and its
sender at `from[i * 18]`. On a socket bound with flag 2 (`UDP_GRO`) one slot
can hold several datagrams the kernel joined, with no word of their size, so
read such a socket with `udpRecvFrom`, which reports it.

```ts
import { netAddress, udpBind, udpRecvBatch, udpSendBatch } from "nish:net"

const fd = udpBind("127.0.0.1", 9000, 0)
const peer: u8[] = new Array<u8>(18)
netAddress(peer, "127.0.0.1", 9001)

// Two messages to one peer: "hi" and "there".
const out: u8[] = [104, 105, 116, 104, 101, 114, 101]
const sent = udpSendBatch(fd, out, [0, 2], [2, 5], peer, [0, 0], [0, 0], [0, 0], 2)
if (sent.ok) {
  console.log(`sent ${sent.value}`)
}

// Up to 32 datagrams of up to 1,500 bytes each.
const buf: u8[] = new Array<u8>(48000)
const lens: i32[] = new Array<i32>(32)
const from: u8[] = new Array<u8>(576)
const got = udpRecvBatch(fd, buf, 1500, 32, lens, from)
if (got.ok) {
  console.log(`took ${got.value}`)
} else if (got.error === 11) {
  console.log("nothing waiting")
}
```

Both answer a `Result<i32, i32>` rather than a negative number: `Ok` with the
count of messages sent or taken, and `Err` with the error number, positive,
when the first one failed: `Err(11)` when nothing is waiting, and for a send
whatever the kernel refused its first message with, such as `Err(97)` for an
IPv6 address on an IPv4 socket on Linux. A count below `n` is not an error:
the kernel took what it had room for, or refused the message after the last
one counted, and the rest are yours to send again. Since the answer is a
`Result`, the compiler refuses a call whose answer you drop.

Every array is checked before anything is sent: an index array shorter than
`n`, a message that runs past `buf`, an address that runs past `addrs`, a
segment size above 65,535, an ECN mark above 3, a `stride` of `0`, or a `buf` too small for `n`
slots of `stride` is
`Err(22)`, and nothing goes. A larger `n` than 1,024 is cut to 1,024, which the
count shows. On macOS each message is its own `sendmsg` or `recvmsg`, and any
segment size or ECN mark above `0` is `Err(95)`, again before anything is sent.

## Socket options: `netSetOption`

`netSetOption(fd, option, value)` sets one option on a socket. The option is
one of eight ids `nish:net` exports, and any other number answers `-22`:

| Option | `value` |
| --- | --- |
| `NET_TCP_NODELAY` | `1` sends small writes at once, `0` lets Nagle batch them |
| `NET_TCP_QUICKACK` | `1` acknowledges what arrives at once, `0` delays the ACK; Linux only, `-95` on macOS |
| `NET_SO_KEEPALIVE` | `1` probes a connection that has gone quiet |
| `NET_SO_SNDBUF` | the send buffer, in bytes (Linux stores twice the value) |
| `NET_SO_RCVBUF` | the receive buffer, in bytes (Linux stores twice the value) |
| `NET_RING_RESERVE` | connections to make a ring listener's rings for now ([above](#reserving-rings-for-a-burst-net_ring_reserve)); `-95` on a connection whatever the value, then `-22` for a negative value, then `-95` on any other socket |
| `NET_TCP_JOINABLE` | `1` marks a listener a program got by other means as one `tcpListen` opened, so a library may use the next option on its connections. Do not mark a listener whose `NET_TCP_NODELAY` you set to 0 yourself: a 0 set before the mark is not seen. `-95` on anything but a listening TCP socket, on one whose `NET_TCP_NODELAY` is 1 or was set after an earlier mark, and everywhere but on Linux |
| `NET_TCP_HOLD` | for a library that knows another write is coming: `1` holds small writes, `0` sends them at once; `-95` on a connection that is not marked as joinable, and everywhere but on Linux |

It answers `0`, or a negative error: `-9` for a closed descriptor, `-88` for
one that is not a socket.

On Linux a keep-alive connection already delays its ACKs: once the server
has sent its first response, the kernel waits to acknowledge the next request
until it can ride on that request's response. Most servers need no call at
all. Setting `NET_TCP_QUICKACK` changes that, and the trade runs both ways:

- **`1` after each response** turns delayed ACKs off until the kernel next
  turns them on, so every request is acknowledged at once in a segment of its
  own. That is one more system call and one more packet per request, worth it
  only for a peer that waits on the ACK before it sends more.
- **`0` once, after accept,** keeps delayed ACKs on from the first request.
  It costs one call per connection. The kernel still switches them off for
  the next request when a response took longer than its ACK timer (tens of
  milliseconds) or a segment arrived out of order, and nothing short of a
  call after each response turns them back on that early. On a connection
  answered quickly, that call after each response changes nothing.
- **No call** behaves like `0` once from the second request on.

`bench/quickack/` in the repository measures each way. On four cores
running Linux, at 256 keep-alive connections over loopback, `1` after
each response added one system call and one segment per request and served
13 to 18% fewer requests per second than no call. `0` after each response and
`0` once stayed within the noise, since `0` saves an ACK only after a slow
response. A server that wants the delayed ACKs from the
first request sets the option once, as it accepts:

<!-- nish:ok -->
```ts
import { NET_TCP_QUICKACK, netSetOption, tcpAccept } from "nish:net";

export const acceptOne = (listener: i32, peer: u8[]): i32 => {
  const conn = tcpAccept(listener, peer);
  if (conn >= 0) {
    // Delay ACKs from the first request, so each one rides on its response.
    // On macOS this answers -95, which a server can ignore.
    netSetOption(conn, NET_TCP_QUICKACK, 0);
  }
  return conn;
};
```

The ids are plain `i32`s you pass straight to the call. They are not module
constants, so `const MODE = NET_TCP_QUICKACK;` at the top of a module is an
error; write the id where you call `netSetOption`.

## A connection's segment size: `netMss`

`netMss(fd)` answers how many bytes of payload one TCP segment on a connected
socket carries, the maximum segment size the kernel is sending with now. A
program that batches writes can size each batch to whole segments. It
answers `-1` when there is no MSS to read: a socket that is not connected yet,
a listener, a UDP socket, a closed descriptor or one that is not a socket,
and a `NET_LISTEN_RING` slot handle.
`-1` is not an error code, so check for a positive answer and fall back to a
size of your own:

<!-- nish:ok -->
```ts
import { netMss } from "nish:net";

// Bytes to gather before one write: four full segments, or 4096 when the
// socket has no MSS to tell. An MSS is a 16-bit field, so four fit an `i32`.
export const batchSize = (conn: i32): i32 => {
  const mss = netMss(conn);
  return mss > 0 && mss <= 65535 ? mss * 4 : 4096;
};
```

The kernel can change the MSS during a connection, as it learns the path, so
read it again rather than keeping the first answer. On Linux it comes from
`TCP_INFO`, on macOS from `TCP_MAXSEG`; over loopback it is large (tens of
kilobytes), and over Ethernet about 1,448. A wasm build, which has no sockets,
compiles `netMss` to `-1`, so the same code builds there and takes the
fallback.

## A server on every core: `nish/net/prefork`

A Nish server is one thread. To use every core of a multicore machine, run
one copy of it per core, each with its own `SO_REUSEPORT` listener on the same
port: that is what `nish/net/prefork` does. Call
`tryPreforkWorkers(process.argv)` at the top of `main`, before you open a
listener:

```ts
import { netClose, tcpListenFlags } from "nish:net";
import { PREFORK_STOPPED, tryPreforkWorkers } from "nish/net/prefork";

export const main = (): i32 => {
  const started = tryPreforkWorkers(process.argv);
  if (!started.ok) {
    return 1;
  }
  const worker = started.value;
  if (worker < 0) {
    // The process you started: every worker has exited.
    return worker === PREFORK_STOPPED ? 0 : 1;
  }
  // A worker, numbered from 0: open its own listener and serve.
  const listener = tcpListenFlags("0.0.0.0", 8080, 1024, 1);
  if (listener < 0) {
    return 1;
  }
  // ... the readiness loop of a one-process server, unchanged ...
  netClose(listener);
  return 0;
};
```

The program runs in two roles. The process you start becomes the supervisor:
it starts the program again once per worker, and `tryPreforkWorkers` answers it
only when they have all exited, with `-1` (`PREFORK_STOPPED`) after a shutdown
or `-2` (`PREFORK_SPAWN_FAILED`) when a worker's first start failed or the
supervisor could not set up its signal handling, in which case no worker
starts.

In each worker it answers that worker's index, `0` up to one less than the
count, at once. A worker is told its index by one extra argument at the end of
its arguments; `preforkArgs(process.argv)` gives you the arguments without it,
the same list in every process, so read your port and options from that.
Workers share nothing, so each one is the single-threaded server it was before.

- **How many workers.** The `NISH_WORKERS` environment variable when it is a
  positive whole number, such as `NISH_WORKERS=2`; anything else in it is
  ignored. Otherwise one per core on Linux, and one on macOS, which lets the
  listeners share the port but does not spread connections across them. The
  count has no upper bound, so set `NISH_WORKERS` yourself; never pass it on
  from a client.
- **Restarts.** A worker that exits, whatever its exit code, or is killed, is
  started again at the same index. One that dies within a second of starting
  waits first: 100 ms, then twice as long each time it does so again, up to
  5 s. A server that crashes on start costs one start every few seconds, not
  a core. A restart the system refuses (out of processes or memory) waits the
  same way and is tried again.
- **Stopping.** SIGTERM or SIGINT (Ctrl-C) to the supervisor sends SIGTERM to
  every worker and waits up to 5 s for them, then kills the rest; a second
  signal kills them at once. The supervisor then exits with the `-1` path
  above. A supervisor stopped any other way (SIGKILL, the out-of-memory
  killer, SIGHUP or SIGQUIT) leaves its workers running; stop it with SIGTERM.

`preforkWith(process.argv, config)` takes a `PreforkConfig` to change those
numbers: `workers`, `backoffMs`, `backoffCapMs`, `quickExitMs` (what counts as
dying young), `graceMs` and `tickMs` (how often the supervisor looks for a
restart that is due). A negative number, a `tickMs` or `backoffMs` of zero,
or a `backoffCapMs` below `backoffMs` stops the program with a panic naming
the field; `tryPreforkWith(process.argv, config)` answers the same config as
an `Err` with that reason instead, before any worker starts, and otherwise
`Ok` with what `preforkWith` would; `tryPreforkWorkers(process.argv)` and
`tryPreforkSupervise` are the same twins of `preforkWorkers` and
`preforkSupervise`. `examples/prefork-server.ts` is a whole HTTP server built this way:
each answer names the worker that sent it, so a few `curl`s show the spread.

By default the workers are not pinned to cores. Each one binds the port with
`SO_REUSEPORT`, the kernel picks a worker for each new connection by hashing
its address, and the scheduler runs each worker on any core it allows. To keep
each worker on its own core and steer each connection to it, use a
config-owned listener with `pin`, below.

### One core per worker

Set `listenPort` and the supervisor binds the listeners itself, one per
worker, before any worker starts: worker `k` takes its own with
`preforkListener(process.argv)` and accepts from it, and gets the same one
back after a restart. `listenHost`, `listenBacklog` and `listenFlags`
shape them. Left alone, `listenFlags` means what `tcpListen` does; assign `0` or `2`
(`TCP_NODELAY`) to choose for yourself, and do not mask bits off the default; port `0` picks a free port for the whole
group, and with `listenUdp` one that no UDP or TCP socket holds, so two
groups on port `0` never share a port and never receive each other's
datagrams.

Add `pin = true` and worker `k` also pins itself to CPU `k`
(`setCpuAffinity`), and on Linux the listeners steer each connection to the
worker on the CPU that received it, so a connection's packets and the worker
that answers it share a core's caches:

```ts
import { PREFORK_STOPPED, PreforkConfig, preforkListener, tryPreforkWith } from "nish/net/prefork";

export const main = (): i32 => {
  const config = new PreforkConfig();
  config.listenPort = 8080;
  config.pin = true;
  const started = tryPreforkWith(process.argv, config);
  if (!started.ok) {
    return 1;
  }
  const worker = started.value;
  if (worker === PREFORK_STOPPED) {
    return 0;
  }
  if (worker < 0) {
    return 1;
  }
  const listener = preforkListener(process.argv);
  // Accept and serve on `listener` here.
  return listener >= 0 ? 0 : 1;
};
```

Pinning is for a machine the server has to itself: each worker owns a core,
so `workers` should be at most `availableParallelism()`, and on Linux **more pinned
workers than CPUs is refused**: `preforkWith` says so on stderr and answers
`PREFORK_SPAWN_FAILED` before it starts any worker, rather than doubling two
workers up on one core. That count is `availableParallelism()`, which a
container's CPU quota or `NISH_NUM_THREADS` lowers.

A CPU outside the ones the program may run on (`taskset`, a container's cpuset)
is never taken, and worker `k` asks for CPU *number* `k`, not the `k`-th CPU
allowed: under `taskset -c 4-7` every pin fails, each worker says so on stderr
and runs unpinned, and a connection received on CPU 4 or above, past the
listeners, falls back to the kernel's hash. Run a pinned server on CPUs that
start at 0. Off Linux the workers run unpinned and unsteered, and the
supervisor says so on stderr. A `listenPort` outside `-1..65535`, a
`listenBacklog` of 0 or less, or other `listenFlags` are refused the same way.

### QUIC on every core: `listenUdp`

A QUIC connection is named by its connection ID, not by the client's address,
so it survives the client moving to a new port or network. Over several
workers that only holds if each datagram reaches the worker that holds its
connection. Set `listenUdp` with `listenPort` and the supervisor binds one UDP
socket per worker on that port, as a group the kernel steers by connection ID:
a datagram whose destination connection ID starts with byte `k` goes to worker
`k`. Worker `k` takes its socket with `preforkUdpListener(process.argv)` and
the group's size with `preforkUdpCount(process.argv)`, and puts both in its
`QuicServerConfig`, so every connection ID it hands out starts with `k`:

```ts
import { PREFORK_STOPPED, PreforkConfig, preforkUdpCount, preforkUdpListener, tryPreforkWith } from "nish/net/prefork";
import { QuicServerConfig } from "nish/net/quic";

/** Worker `worker`'s QUIC settings: every connection ID it issues starts with its index. */
export const steered = (config: QuicServerConfig, worker: i32): QuicServerConfig => {
  config.workerIndex = worker;
  config.workerCount = preforkUdpCount(process.argv);
  return config;
};

export const main = (): i32 => {
  const config = new PreforkConfig();
  config.listenPort = 4433;
  config.listenUdp = true;
  const started = tryPreforkWith(process.argv, config);
  if (!started.ok) {
    return 1;
  }
  const worker = started.value;
  if (worker === PREFORK_STOPPED) {
    return 0;
  }
  if (worker < 0) {
    return 1;
  }
  const udp = preforkUdpListener(process.argv);
  // Serve HTTP/3 here: `new Http3Server(steered(quicConfig, worker), h3Config, udp, slots, entropy)`.
  return udp >= 0 ? 0 : 1;
};
```

A server that is not part of a group leaves `workerIndex` at `-1` and
`workerCount` at `0`. Any other pair outside `0 <= workerIndex < workerCount
<= 255` stops the program with a panic when the `QuicListener` or
`Http3Server` is built, naming the pair (`openHttp3Server` answers the same
words as an `Err` instead):

```log
nish/net/quic: workerIndex 2 and workerCount 2, not 0 <= k < n <= 255
```

Two more things change in a group. A worker that receives a packet for a
connection ID that another worker issued drops it instead of answering with a
stateless reset, since that reset would end the other worker's live
connection. And the group holds at most 255 workers, as the steering reads one
byte: with more, the supervisor says so on stderr and answers
`PREFORK_SPAWN_FAILED` before it starts any worker.

Steering needs Linux. Where the kernel refuses it (off Linux, or under a
seccomp profile that forbids the program), the supervisor says so on stderr,
`nish/net/prefork: QUIC steering refused (-95), running one worker`, and runs
a single worker on a plain socket, with `preforkUdpCount` answering `1`.
A `serviceWorker` other than `0` has no place in that one-worker run, so
there the supervisor starts nothing and answers `PREFORK_SPAWN_FAILED`.
The underlying call is `udpBind` with flag `4`
([`nish:net`](../../reference/language/builtins.md#nishnet-addresses-non-blocking-tcp-and-udp-and-the-readiness-loop)).

### QUIC congestion control: `congestion`

`QuicServerConfig.congestion` picks the congestion controller every
connection runs: `QUIC_RECOVERY_NEWRENO` (`0`, RFC 9002) or
`QUIC_RECOVERY_CUBIC` (`1`, RFC 9438), both from `nish/net/quic-recovery`.
The field is required; pass `QUIC_RECOVERY_DEFAULT`, which names CUBIC,
unless you have a reason to pick. Any other value is refused: a connection
built with it closes at once, as one with any other limit out of range does.
CUBIC regrows the window faster after a loss on a long, lossy path, and on a
transfer of one bandwidth-delay product the two finish level. The
measurement is in
[the QUIC security record](../../security/quic.md#congestion-control).

### QUIC and ECN: `arrivalEcn`

`Http3Server` uses Explicit Congestion Notification (ECN) in both
directions without any setup. It marks its packets ECT(0) wherever the
platform sends the ECN bits, and halves its window when the client reports
congestion (CE). Its ACKs also report the bits each client packet arrived
with: from the first marked packet on, the ACKs of that packet-number space
are ACK_ECN frames, with ECT(0), ECT(1) and CE counts for the space (RFC 9000
§13.4.1). A client that validates its own path needs those counts, or it
stops marking.

A program that drives `QuicListener` itself reads the arrival bits from
`udpRecvFrom`'s `meta[1]` and sets them on the connection before it hands
the datagram over:

```ts
conn.arrivalEcn = meta[1] & 3;
quicListenerReceiveSegments(conn, buf, 0, n, segment, now);
```

If `arrivalEcn` stays `0`, which means Not-ECT, the connection counts
nothing and its ACKs stay plain. That is always the case on macOS, where
`meta[1]` is always `0`. A packet delivered twice is counted once.

### Workers that are not restarted

Set `restart` to `false` when something else restarts the service, such as
systemd or a container runtime, and a worker that exits should stay
down rather than come back on its own. It then stays gone,
and the others carry on. Once every worker has exited, the supervisor returns
`-3` (`PREFORK_WORKERS_EXITED`), so the program can exit and let its own
supervisor decide:

```ts
import { PREFORK_STOPPED, PreforkConfig, preforkWith } from "nish/net/prefork";

export const main = (): i32 => {
  const config = new PreforkConfig();
  config.restart = false;
  const worker = preforkWith(process.argv, config);
  if (worker < 0) {
    return worker === PREFORK_STOPPED ? 0 : 1;
  }
  // ... serve as worker `worker` ...
  return 0;
};
```

SIGTERM and SIGINT still stop the workers that are left, and still give `-1`.

### Channels to the supervisor and to a service worker

Workers share nothing, but some servers need one thing in one place: a cache,
a connection pool, a counter. Two more `PreforkConfig` fields give the
processes a Unix socketpair to talk over
([Unix sockets](unix-sockets.md#a-connected-pair)):

- **`supervisorChannels`**, `true`: each worker gets a pair to the supervisor.
  Supervise with `preforkSupervise(process.argv, config, state, onChannel)`
  instead of `preforkWith` to hear from them; `preforkWith` reads what a
  worker sends and drops it.
- **`serviceWorker`**, a worker's index: every other worker gets a pair to
  that one. `-1`, the default, gives none.
- **`channelKind`**: `NET_UNIX_STREAM` (`1`, the default), or
  `NET_UNIX_SEQPACKET` (`2`) to keep each write one message. Only Linux has
  seqpacket pairs, so stream is the default: it works on macOS too. On macOS
  a seqpacket channel stops the program with a panic, `seqpacket channels
  need Linux`, before any worker starts.

A worker finds its ends with three calls, each taking `process.argv` and
answering a descriptor, or `-1` when it has no such end:

| Call | Answers |
| --- | --- |
| `preforkSupervisorChannel(process.argv)` | its end to the supervisor |
| `preforkServiceChannel(process.argv)` | its end to the service worker |
| `preforkServiceChannelOf(process.argv, index)` | in the service worker, its end to worker `index` |

The ends start at descriptor 3, the supervisor channel first. A worker holds
those ends and no other descriptor of the supervisor's. Like every `nish:net` socket they
never block, so wait for one in the readiness loop alongside the listener.
Where they are rides in one more argument, `--nish-prefork-channels=`, just
before the worker's index; `preforkArgs` drops it with the index.

<!-- allow-panics: calls `std/net/prefork.ts` code that keeps panic sites no proof removes yet -->
<!-- nish:ok --allow-panics -->
```ts
import { NET_UNIX_STREAM, netRead } from "nish:net";
import {
  PREFORK_STOPPED,
  PreforkConfig,
  preforkServiceChannel,
  preforkServiceChannelOf,
  preforkSupervise,
} from "nish/net/prefork";

class Log {
  lines: i32 = 0;
}

// The supervisor: worker `index` wrote on `fd`, or hung up (`events & 4`).
const heard = (log: Log, index: i32, fd: i32, events: i32): void => {
  const buf = new Array<u8>(256);
  while (netRead(fd, buf, 0, buf.length) > 0) {
    const lines = log.lines;
    log.lines = lines < 2147483647 ? lines + 1 : lines;
  }
};

export const main = (): i32 => {
  const config = new PreforkConfig();
  config.supervisorChannels = true;
  config.serviceWorker = 0;
  config.channelKind = NET_UNIX_STREAM;
  const worker = preforkSupervise(process.argv, config, new Log(), heard);
  if (worker < 0) {
    return worker === PREFORK_STOPPED ? 0 : 1;
  }
  if (worker === 0) {
    // The service worker: its end to worker 1, say.
    const one = preforkServiceChannelOf(process.argv, 1);
    // ... serve the others over their ends ...
    console.log(`worker 1 is on descriptor ${one}`);
  } else {
    const service = preforkServiceChannel(process.argv);
    // ... ask the service worker over `service`, serve clients ...
    console.log(`the service worker is on descriptor ${service}`);
  }
  return 0;
};
```

The callback runs in the supervisor each time a worker's end is readable or
has hung up, with `events` as `pollWait` gives it: `1` readable, `4` added on
a hang-up. Read everything waiting, since an end left readable calls it again
at once; write back if you like; never close the end. The supervisor closes
it when the worker hangs up or is reaped, and a restarted worker comes with a
new one. The state is whatever you pass, a class instance to keep counts in.
The callback may be an arrow that reads `const` locals of the function around
it, but it cannot write them, so what it changes lives in the state.

**A restart restarts the group.** A socketpair cannot be handed to a process
that is already running, so with a service worker the workers live and die
together: when any of them exits, the supervisor sends the rest SIGTERM
(SIGKILL after `graceMs`), and once none is left starts them all again on
fresh pairs, after the backoff of the one that exited first. No worker is left
holding an end to a peer that is gone. With only supervisor channels, a
worker restarts on its own with a new pair. With `restart` off nothing is
signalled: a worker sees its peer's exit as a hang-up on its end.

A `serviceWorker` below `-1`, `listenUdp` with a negative `listenPort`, a
`channelKind` that is neither kind, or seqpacket channels off Linux stop the
program with a panic (`tryPreforkSupervise` answers them as an `Err`). A
worker count the supervisor cannot run with, which `NISH_WORKERS` or the
machine's cores can set, is said on stderr and answered as
`PREFORK_SPAWN_FAILED` before any worker starts: a `serviceWorker` not below
the count, or more than 64 workers with a service worker (the most
descriptors one child is handed: 63 with `listenPort`, 62 with `listenUdp`
too).

## Serving a file

A file bigger than you want in memory goes out the way it is read: a window
at a time. Open it once with `fileOpen`, answer with `fileSize` as the
length, and move each window from `fileReadAt` into the response with
`Http1Connection.write`. Each connection keeps only an `i64`, how far into the
file it has got, and every connection shares one window, so a server that
sends a 1 GiB file holds what it holds for a 64 KiB one. All three answer a
`Result` whose `Err` is the errno, so the descriptor and the size are read
from their `Ok`, and below an `Err` from `fileReadAt` reads as `-1`.

The output is the bound. `write` takes as much of the window as there is room
for and answers how much, or `H1_AGAIN` when there is none; stop there, keep
the position, and go on from it when `next(slot)` answers `H1_WRITE`, which
it does once half the output is free. A window taken in part is read again
from the new position:

```ts
const pump = (conn: Http1Connection, file: i32, size: i64, window: u8[], at: i64): i64 => {
  let pos: i64 = at
  while (pos < size) {
    const left: i64 = size - pos
    const want: i32 = left < toI64(window.length) ? toI32(left) : toI32(window.length)
    const n: i32 = fileReadAt(file, window, toI32(0), want, pos).unwrapOr(toI32(-1))
    if (n <= 0) {
      conn.abort() // the file shrank or failed: the length can no longer be met
      return toI64(-1)
    }
    const took: i32 = conn.write(window, toI32(0), n)
    if (took === H1_AGAIN) {
      return pos // the output is full: wait for H1_WRITE
    }
    if (took < 0) {
      conn.abort()
      return toI64(-1)
    }
    pos = pos + toI64(took)
    if (took < n) {
      return pos
    }
  }
  conn.end()
  return toI64(-1) // done
}
```

This `pump` moves the body only, and answers `-1` alike when the body is sent
and when it aborted, since either way the connection owes nothing more. The
example also keeps a position for a response head that found no room in the
output and retries `respond` at the next `H1_WRITE`.

`respond` takes the body's length as an `i32`, so one response carries at most
2^31 - 1 bytes; refuse a larger file before you listen. A read that comes back
short of the length you announced means the file changed under you, and
`abort()` closes the connection rather than leave the client waiting for bytes
that will not come. A `HEAD` request (`conn.parser.methodIs("HEAD")`) needs
the head and no reads at all.
[`examples/file-server.ts`](https://github.com/amritk/nish/blob/main/examples/file-server.ts)
is the whole server: `file-server big.mp4 8080`, then
`curl -s http://127.0.0.1:8080/ | cmp - big.mp4`. Serving a 64 MiB file to a
slow reader, its peak memory is the same as serving a 64 KiB one.

## Names: `nish/net/dns`

A socket call takes an address. `nish/net/dns` turns a name into addresses
without leaving your loop: a `DnsClient` joins the loop you made with
`pollCreate`, under a range of tokens of its own, sends its queries on sockets
it opens, and answers each lookup with the 18-byte addresses `tcpConnect` and
`udpSendTo` take, the port you gave already in them. Your loop hands it the
tokens it owns and the time; it never waits and never reads the clock itself,
so a slow lookup costs your other sockets nothing.

<!-- nish:ok -->
```ts
import { DnsClient } from "nish/net/dns";
import { DNS_RESOLVE_PENDING, DnsResolver } from "nish/net/dns-resolver";
import { DnsConfig, dnsParseResolvConf } from "nish/net/dns-config";
import { DNS_ADDRESS_BYTES } from "nish/net/dns-message";
import { pollCreate, pollWait, tcpConnect } from "nish:net";
import { monotonicNanos } from "nish:process";

export const main = (): i32 => {
  // No file read here: an empty resolv.conf means the servers on 127.0.0.1 and ::1.
  const config = new DnsConfig();
  dnsParseResolvConf(new Array<u8>(0), 0, 0, config);
  const loop: i32 = pollCreate();
  const dns = new DnsClient(new DnsResolver(config, null, 4), loop, 1000);
  const lookup: i32 = dns.start("example.com", 443, monotonicNanos());
  if (lookup < 0) {
    console.log(`not started: ${lookup}`);
    return 1;
  }
  // A length must be proven non-negative; a product with a constant is not.
  const size = 16 * DNS_ADDRESS_BYTES;
  if (size < 0) {
    return 1;
  }
  const out: u8[] = new Array<u8>(size);
  const ttls: i32[] = new Array<i32>(16);
  const ready: i32[] = new Array<i32>(16);
  let found: i32 = dns.result(lookup, out, ttls);
  while (found === DNS_RESOLVE_PENDING) {
    const count: i32 = pollWait(loop, ready, dns.timeoutMs(monotonicNanos(), -1));
    const now: i64 = monotonicNanos();
    // `ready` holds 8 pairs; the test on `at` proves both reads are inside it.
    for (let k: i32 = 0; k < count && k < 8; k++) {
      const at: i32 = 2 * k;
      if (at + 1 < ready.length && dns.owns(ready[at])) {
        dns.ready(ready[at], ready[at + 1], now);
      }
    }
    dns.tick(now);
    found = dns.result(lookup, out, ttls);
  }
  if (found <= 0) {
    console.log(`no address: ${found}`);
    return 1;
  }
  // The first address, port 443 already in it, is what tcpConnect takes.
  const addr: u8[] = new Array<u8>(DNS_ADDRESS_BYTES);
  for (let i: i32 = 0; i < addr.length && i < out.length; i++) {
    addr[i] = out[i];
  }
  const fd: i32 = tcpConnect(addr);
  console.log(`${found} addresses, connecting: ${fd >= 0}`);
  return 0;
};
```

`start` answers a lookup number, or a negative code when it cannot start one:
`-44` every slot is in use, and `-1` to `-6` (`DNS_ERR_*` of
`nish/net/dns-message`) the name is not one, such as `""` or a label over 63
bytes. Check it before you pass it to `result`, which panics on a number that is
not a lookup.

A lookup answers its address count, A records first, or a negative code:
`-41` the name has no address (it does not exist, or exists with no A or AAAA
record), `-42` no server answered, `-43` an alias chain ran past eight aliases
or led back to the name asked (a loop inside one reply reads as `-41`), and from
`resolveHost` `-45` its time ran out. Another negative number is the errno of a
socket or of `pollWait` that failed.

`resolveHost` answers `start`'s codes too, and waits for both the A and the
AAAA answer until the time runs out; then a family that answered with
addresses is returned on its own, and only a lookup with none yet is `-45`.
`localhost`, an address literal and a name in the hosts table answer at once,
with no packet. For a command-line tool or a program's
start-up, `resolveHost(name, timeoutMs, port, out, ttls)` reads
`/etc/resolv.conf` and `/etc/hosts` and blocks until the lookup ends. The
[standard library page](standard-library.md#nishnetdns) has both in full.

## TLS to a server: `tlsConnect`

`nish/net/tls-tcp`'s `tlsConnect(addr, serverName, alpn, timeoutMs)` takes an
address like `tcpConnect`'s, connects, runs a TLS 1.3 handshake and checks
the server's certificate for `serverName`, blocking until it has or the time
has run out. Like the socket calls it never looks a name up: resolve one
first, as above, and pass the name you meant as `serverName`. The client's
`writeAll` and `readWait` then write and read under a timeout, for a program
with no loop of its own. Their answers, and how to drive the client from
your own loop instead, are on
[TLS client](tls-client.md#connecting-tlsconnect), with how to trust roots
other than the system's.

## HTTP/2 without TLS: `nish/net/http2-cleartext`

> **Cleartext has no confidentiality and no integrity.** Anyone on the path
> reads every request and response, cookies included, and can change them.
> Serve h2c only behind a proxy that terminates TLS, on loopback, or on a
> private network. For an open network use `nish/net/http2-tls`.

`Http2CleartextServer` serves HTTP/2 over plain TCP to a client that already
knows the port speaks it ("prior knowledge", RFC 9113 §3.3): the client's
first bytes are HTTP/2's 24-byte connection preface. There is no
`Upgrade: h2c`, which RFC 9113 deprecates, and no HTTP/1.1 on the same port.
It is `nish/net/http2-tls`'s loop with TCP in place of TLS: the same
`accept`, `readable`, `writable`, `next`, `flush`, `close` and `rest`, and
the same interest bits (read 1, write 2, done 16).

```ts
import { pollAdd, pollModify, tcpListen } from "nish:net";
import { H2_ERROR, H2_NEED_MORE, H2_REQUEST, Http2Config, Http2Connection } from "nish/net/http2";
import { H2C_DONE, Http2CleartextServer } from "nish/net/http2-cleartext";

const LISTENER: i32 = 64; // past every slot's token

const start = (loop: i32): Http2CleartextServer => {
  const listener: i32 = tcpListen("127.0.0.1", 8080, 128);
  pollAdd(loop, listener, 1, LISTENER);
  // 64 slots; a client has 10 seconds to send its preface.
  return new Http2CleartextServer(new Http2Config(), listener, 64, 10000);
};

const serve = (loop: i32, server: Http2CleartextServer, slot: i32, events: i32): void => {
  let wants: i32 = (events & 5) !== 0 ? server.readable(slot) : server.writable(slot);
  const none: u8[][] = [];
  let event: i32 = server.next(slot);
  while (event !== H2_NEED_MORE && event !== H2_ERROR) {
    const conn: Http2Connection = server.connection(slot);
    if (event === H2_REQUEST) {
      conn.respond(conn.stream, 200, none, none, true);
    }
    event = server.next(slot);
  }
  wants = server.flush(slot);
  if ((wants & H2C_DONE) !== 0) {
    server.close(slot);
  } else {
    pollModify(loop, server.fd(slot), wants & 3, slot);
  }
};
```

When the listener's token comes back, `server.accept()` answers the new
slot, which you `pollAdd` under its own number as the token, or `-105`
(`H2C_POOL_FULL`) when every slot is busy, having closed that connection.
A client that sends anything but the preface, an HTTP/1.1 request line
included, is closed at the first byte that differs and is sent nothing.
One that sends part of it and stops holds its slot until you call
`server.expire(monotonicNanos())` past the timeout the constructor took;
call it every so often, say whenever `pollWait` returns. Once the preface is
in, the slot has no clock of its own: close one you judge idle yourself.
`curl --http2-prior-knowledge http://127.0.0.1:8080/` talks to it. What it
refuses and why is its [security record](../../security/http2-cleartext.md).

To serve HTTP/1.1 and h2c on one port, give the `HttpServer` façade's
`listenHttp1` an `Http2Config`
([Cleartext HTTP/2](http-server.md#cleartext-http2)).
A slot there takes HTTP/2 stream state only once its first 24 bytes are the
preface, and gives it back when the connection closes, so a port holding
many idle HTTP/1.1 connections costs about what it would with no h2c at all
([HTTPSRV-33](../../security/http-server.md)).

## Trusting a peer's address

A TCP peer's address is proven: the handshake that `tcpAccept` completes needs
answers sent to it. A UDP datagram's source address is only what its sender
wrote, so anyone can send one that names another host. A server that caps or
allows clients by address keys that on a UDP address only once a handshake has
proven it.

For QUIC, `Http3Server.addresses[slot]` is the source of the slot's
first datagram, and it is proven once `server.quic(slot).addressValidated` is
set: by a Handshake packet from the client, or by a Retry token when the
server's config turns `retry` on. The relay example in `examples/relay` counts
a client against its per-address cap only from that point.

## Under Node

A program that uses `nish:net` type-checks with `npm run check`, but it has no
reading under Node: Node's sockets become ready only to Node's own event loop,
which a program that owns its loop never returns to, so each call throws there,
`netMss` included. Run it natively.
