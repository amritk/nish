// `NET_TCP_JOINABLE` and `NET_TCP_HOLD`: which connections small writes may be
// held on, and that the answer never outlives the connection it was given for.
// What the kernel was told is read back with `getsockopt`, never timed.
//
// A descriptor's number is reused as soon as it is closed, so the checks under
// "reuse" make each call that hands out a descriptor take the number a marked
// connection just had. They close that connection with C's own `close`, which
// the runtime does not see, so that it is the new descriptor's call that has to
// clear the mark; "close" checks the other half, with a C `dup` that the
// runtime does not see either.
import {
  NET_LISTEN_RING,
  NET_TCP_HOLD,
  NET_TCP_JOINABLE,
  NET_TCP_NODELAY,
  netAddress,
  netClose,
  netLocalPort,
  netRingState,
  netSetOption,
  pollCreate,
  recvFd,
  sendFd,
  tcpAccept,
  tcpConnect,
  tcpListen,
  tcpListenFlags,
  udpBind,
  unixAccept,
  unixConnect,
  unixListen,
  unixSocketPair,
} from "nish:net"
import { fileClose } from "nish:fs"
import { Checks, choose, nodelay } from "./checks"

declare function close(fd: i32): i32
declare function dup(fd: i32): i32
declare function listen(fd: i32, backlog: i32): i32
declare function socket(domain: i32, kind: i32, protocol: i32): i32

/** Refusals the checks below expect, as the runtime answers them on Linux. */
const EBADF: i32 = -9
const EINVAL: i32 = -22
const ENOTSOCK: i32 = -88
const EOPNOTSUPP: i32 = -95

/** What each option answers, in the order its comment in `nish.d.ts` lists. */
const answers = (c: Checks): void => {
  const open: i32 = tcpListen("127.0.0.1", 0, 16)
  const from: i32 = c.dial(open)
  const conn: i32 = c.take(open)
  c.same("a connection tcpListen's listener accepted starts with Nagle's algorithm on", nodelay(conn), 0)
  c.same("hold 0 answers 0", netSetOption(conn, NET_TCP_HOLD, 0), 0)
  c.same("and turns TCP_NODELAY on", nodelay(conn), 1)
  c.same("hold 1 answers 0", netSetOption(conn, NET_TCP_HOLD, 1), 0)
  c.same("and turns TCP_NODELAY off", nodelay(conn), 0)
  c.same("hold 2 is no value", netSetOption(conn, NET_TCP_HOLD, 2), EINVAL)
  c.same("nor is -1", netSetOption(conn, NET_TCP_HOLD, -1), EINVAL)
  c.same("the value is read before the mark", netSetOption(open, NET_TCP_HOLD, 2), EINVAL)
  c.same("a listener holds nothing", netSetOption(open, NET_TCP_HOLD, 1), EOPNOTSUPP)
  c.same("nor does a closed descriptor", netSetOption(-1, NET_TCP_HOLD, 1), EOPNOTSUPP)
  c.same("nor the highest number a descriptor can have", netSetOption(1048575, NET_TCP_HOLD, 1), EOPNOTSUPP)
  c.same("nor the client's socket", netSetOption(from, NET_TCP_HOLD, 1), EOPNOTSUPP)
  c.same("which keeps TCP_NODELAY on", nodelay(from), 1)

  const file: i32 = pollCreate()
  const datagrams: i32 = udpBind("127.0.0.1", 0, 0)
  const local: i32 = unixListen("@nish-net-tcp-hold-answers", 4, 0)
  c.same("joinable 0 is no value", netSetOption(open, NET_TCP_JOINABLE, 0), EINVAL)
  c.same("nor is 2, read before the descriptor", netSetOption(-1, NET_TCP_JOINABLE, 2), EINVAL)
  c.same("joinable on a closed descriptor", netSetOption(-1, NET_TCP_JOINABLE, 1), EBADF)
  c.same("joinable on what is not a socket", netSetOption(file, NET_TCP_JOINABLE, 1), ENOTSOCK)
  c.same("joinable on a UDP socket", netSetOption(datagrams, NET_TCP_JOINABLE, 1), EOPNOTSUPP)
  c.same("joinable on a connection", netSetOption(from, NET_TCP_JOINABLE, 1), EOPNOTSUPP)
  c.same("joinable on a Unix listener", netSetOption(local, NET_TCP_JOINABLE, 1), EOPNOTSUPP)
  c.same("joinable on a listener that has the mark", netSetOption(open, NET_TCP_JOINABLE, 1), 0)
  netClose(local)
  netClose(datagrams)
  netClose(file)
  netClose(conn)
  netClose(from)
  netClose(open)
}

/** A choice the program made, on the listener or on one connection, is left alone. */
const choices = (c: Checks): void => {
  for (let flags: i32 = 0; flags < 4; flags++) {
    const chosen: i32 = tcpListenFlags("127.0.0.1", 0, 16, flags)
    const from: i32 = c.dial(chosen)
    const conn: i32 = c.take(chosen)
    const before: i32 = nodelay(conn)
    c.same(`tcpListenFlags ${flags}: its connection is refused`, netSetOption(conn, NET_TCP_HOLD, 1), EOPNOTSUPP)
    c.same(`tcpListenFlags ${flags}: and left as it was`, nodelay(conn), before)
    netClose(conn)
    netClose(from)
    // Flag 2 is `TCP_NODELAY`, which the mark reads and does not undo.
    const expected: i32 = (flags & 2) !== 0 ? EOPNOTSUPP : 0
    c.same(`tcpListenFlags ${flags}: the mark answers`, netSetOption(chosen, NET_TCP_JOINABLE, 1), expected)
    c.same(`tcpListenFlags ${flags}: a hold on its next connection answers`, c.holdNext(chosen), expected)
    netClose(chosen)
  }

  const open: i32 = tcpListen("127.0.0.1", 0, 16)
  const from: i32 = c.dial(open)
  const conn: i32 = c.take(open)
  c.same("TCP_NODELAY 0 set on one connection", netSetOption(conn, NET_TCP_NODELAY, 0), 0)
  c.same("is that connection's choice", netSetOption(conn, NET_TCP_HOLD, 0), EOPNOTSUPP)
  c.same("and stays", nodelay(conn), 0)
  c.same("while the next connection is held", c.holdNext(open), 0)
  c.same("TCP_NODELAY 0 set on the listener", netSetOption(open, NET_TCP_NODELAY, 0), 0)
  c.same("is every later connection's choice", c.holdNext(open), EOPNOTSUPP)
  netClose(conn)
  netClose(from)
  netClose(open)

  const ring: i32 = tcpListenFlags("127.0.0.1", 0, 16, NET_LISTEN_RING)
  if (netRingState() === 1) {
    c.same("a ring listener takes no mark", netSetOption(ring, NET_TCP_JOINABLE, 1), EOPNOTSUPP)
  } else {
    console.log("PASS  a ring listener takes no mark")
  }
  c.same("a ring listener's connection is refused", c.holdNext(ring), EOPNOTSUPP)
  netClose(ring)
}

/** Each maker in turn takes the number of a marked connection closed behind the runtime's back. */
const reuse = (c: Checks): void => {
  // The calls that hand out a descriptor.
  const makers: string[] = [
    "tcpConnect",
    "tcpListenFlags",
    "tcpAccept of a listener with flags",
    "udpBind",
    "unixListen",
    "unixConnect",
    "unixAccept",
    "unixSocketPair",
    "recvFd",
  ]
  const open: i32 = tcpListen("127.0.0.1", 0, 16)
  const chosen: i32 = tcpListenFlags("127.0.0.1", 0, 16, 0)
  const local: i32 = unixListen("@nish-net-tcp-hold-reuse", 16, 0)
  const pair: i32[] = new Array<i32>(2)
  unixSocketPair(1, pair)
  const byte: u8[] = new Array<u8>(1)
  for (let k: i32 = 0; k < toI32(makers.length); k++) {
    // What a maker consumes is made first, so that the number given back below
    // is the lowest one free when the maker runs.
    const waiting: i32 = c.dial(chosen)
    const neighbour: i32 = unixConnect("@nish-net-tcp-hold-reuse")
    sendFd(pair[0], open, byte, 0, 1)
    const to: u8[] = new Array<u8>(18)
    netAddress(to, "127.0.0.1", netLocalPort(open))
    const from: i32 = c.dial(open)
    const conn: i32 = c.take(open)
    const held: i32 = netSetOption(conn, NET_TCP_HOLD, 1)
    // A second one, whose number the other end of a pair takes.
    const second: i32 = c.dial(open)
    const other: i32 = c.take(open)
    close(conn)
    close(other)
    const made: i32[] = [-1, -1]
    if (k === 0) {
      made[0] = tcpConnect(to)
    } else if (k === 1) {
      made[0] = tcpListenFlags("127.0.0.1", 0, 16, 0)
    } else if (k === 2) {
      made[0] = c.take(chosen)
    } else if (k === 3) {
      made[0] = udpBind("127.0.0.1", 0, 0)
    } else if (k === 4) {
      made[0] = unixListen("@nish-net-tcp-hold-made", 4, 0)
    } else if (k === 5) {
      made[0] = unixConnect("@nish-net-tcp-hold-reuse")
    } else if (k === 6) {
      made[0] = unixAccept(local)
    } else if (k === 7) {
      unixSocketPair(1, made)
    } else {
      recvFd(pair[1], byte, 0, 1, made)
    }
    c.same(`reuse: ${makers[k]} takes the number`, held === 0 && made[0] === conn ? 1 : 0, 1)
    c.same(`reuse: ${makers[k]} does not take the mark`, netSetOption(made[0], NET_TCP_HOLD, 1), EOPNOTSUPP)
    // A Unix socket answers the same with the mark and without, so each number
    // goes on, by calls the runtime does not see, to a socket that would hold.
    for (let end: i32 = 0; end < 2; end++) {
      if (made[end] >= 0) {
        close(made[end])
        const copy: i32 = dup(from)
        c.same(`reuse: ${makers[k]} cleared number ${end}`, netSetOption(copy, NET_TCP_HOLD, 1), EOPNOTSUPP)
        c.same(`reuse: ${makers[k]} gave number ${end} back`, copy === made[end] && (end === 0 || copy === other) ? 1 : 0, 1)
      }
    }
    netClose(made[0])
    netClose(made[1])
    netClose(second)
    netClose(from)
    netClose(neighbour)
    netClose(waiting)
    if (k !== 8) {
      const extra: i32[] = [-1]
      recvFd(pair[1], byte, 0, 1, extra)
      netClose(extra[0])
    }
    if (k !== 6) {
      netClose(unixAccept(local))
    }
    if (k !== 2) {
      netClose(c.take(chosen))
    }
  }

  // The other order: a number nobody may hold, then a connection that may be.
  const plain: i32 = c.dial(open)
  const first: i32 = c.take(open)
  netSetOption(first, NET_TCP_NODELAY, 0)
  const next: i32 = c.dial(open)
  close(first)
  const second: i32 = c.take(open)
  c.same("reuse: a marked listener's connection takes the number", second, first)
  c.same("reuse: and is held", netSetOption(second, NET_TCP_HOLD, 1), 0)
  sendFd(pair[0], second, byte, 0, 1)
  const sent: i32[] = [-1]
  recvFd(pair[1], byte, 0, 1, sent)
  c.same("a copy another process would receive is refused", netSetOption(sent[0], NET_TCP_HOLD, 1), EOPNOTSUPP)
  c.same("while the connection that was sent is held still", netSetOption(second, NET_TCP_HOLD, 1), 0)
  netClose(sent[0])
  netClose(second)
  netClose(next)
  netClose(plain)

  // A listener's number: the next listener there was opened with flags.
  const old: i32 = tcpListen("127.0.0.1", 0, 16)
  close(old)
  const flagged: i32 = tcpListenFlags("127.0.0.1", 0, 16, 0)
  c.same("reuse: a listener with flags takes tcpListen's number", flagged, old)
  c.same("reuse: and its connections are refused", c.holdNext(flagged), EOPNOTSUPP)
  netClose(flagged)
  netClose(pair[0])
  netClose(pair[1])
  netClose(local)
  netClose(chosen)
  netClose(open)
}

/** `TCP_NODELAY` set on a marked listener is the program's choice, and a later mark does not undo it. */
const decided = (c: Checks): void => {
  const listener: i32 = tcpListen("127.0.0.1", 0, 16)
  for (let value: i32 = 0; value < 2; value++) {
    c.same(`decided: TCP_NODELAY ${value}`, netSetOption(listener, NET_TCP_NODELAY, value), 0)
    c.same("decided: marking it again is refused", netSetOption(listener, NET_TCP_JOINABLE, 1), EOPNOTSUPP)
    c.same("decided: and its connections are not held", c.holdNext(listener), EOPNOTSUPP)
  }
  netClose(listener)
  const next: i32 = socket(2, 1, 0)
  c.same("decided: a listener made in C takes its number", next, listener)
  c.same("decided: it listens", listen(next, 16), 0)
  c.same("decided: and may be marked", netSetOption(next, NET_TCP_JOINABLE, 1), 0)
  netClose(next)
  // The documented limit: a 0 is what the option starts at, so one set before the mark looks like no choice.
  const early: i32 = tcpListenFlags("127.0.0.1", 0, 16, 0)
  c.same("decided: TCP_NODELAY 0 before any mark", netSetOption(early, NET_TCP_NODELAY, 0), 0)
  c.same("decided: the mark comes later", netSetOption(early, NET_TCP_JOINABLE, 1), 0)
  c.same("decided: and is the last word", c.holdNext(early), 0)
  netClose(early)
}

/**
 * `TCP_NODELAY` turned on through another descriptor of a marked listener, or of
 * a connection it accepted: no call saw it, so the first hold reads the option.
 */
const elsewhere = (c: Checks): void => {
  const pair: i32[] = new Array<i32>(2)
  unixSocketPair(1, pair)
  const byte: u8[] = new Array<u8>(1)
  const open: i32 = tcpListen("127.0.0.1", 0, 16)

  const from: i32 = c.dial(open)
  const conn: i32 = c.take(open)
  const copy: i32[] = [-1]
  sendFd(pair[0], conn, byte, 0, 1)
  recvFd(pair[1], byte, 0, 1, copy)
  c.same("elsewhere: TCP_NODELAY 1 on a copy of a connection", netSetOption(copy[0], NET_TCP_NODELAY, 1), 0)
  c.same("elsewhere: the first hold on the connection is refused", netSetOption(conn, NET_TCP_HOLD, 1), EOPNOTSUPP)
  c.same("elsewhere: and leaves it on", nodelay(conn), 1)
  c.same("elsewhere: TCP_NODELAY 0 on the copy", netSetOption(copy[0], NET_TCP_NODELAY, 0), 0)
  c.same("elsewhere: the connection stays refused", netSetOption(conn, NET_TCP_HOLD, 0), EOPNOTSUPP)
  c.same("elsewhere: and leaves it off", nodelay(conn), 0)
  netClose(copy[0])
  netClose(conn)
  netClose(from)

  // A connection held once is known to be the runtime's: its option is no longer read.
  const again: i32 = c.dial(open)
  const held: i32 = c.take(open)
  c.same("elsewhere: a first hold 1 answers 0", netSetOption(held, NET_TCP_HOLD, 1), 0)
  c.same("elsewhere: and finds TCP_NODELAY off", nodelay(held), 0)
  c.same("elsewhere: hold 0 then turns it on", netSetOption(held, NET_TCP_HOLD, 0), 0)
  c.same("elsewhere: which reads back", nodelay(held), 1)
  c.same("elsewhere: and is not taken for a choice", netSetOption(held, NET_TCP_HOLD, 1), 0)
  c.same("elsewhere: so it goes off again", nodelay(held), 0)

  // The stated limit: 0 set through a copy before the first hold reads like the default, so it is not seen.
  const quiet: i32 = c.dial(open)
  const plain: i32 = c.take(open)
  const twin: i32 = dup(plain)
  c.same("elsewhere: TCP_NODELAY 0 on a copy before any hold", netSetOption(twin, NET_TCP_NODELAY, 0), 0)
  c.same("elsewhere: a first hold does not see it", netSetOption(plain, NET_TCP_HOLD, 1), 0)
  c.same("elsewhere: and hold 0 sends small writes at once", netSetOption(plain, NET_TCP_HOLD, 0), 0)
  c.same("elsewhere: which the copy reads back", nodelay(twin), 1)
  netClose(twin)
  netClose(plain)
  netClose(quiet)

  // The number of that connection, for one whose listener was given the option through a copy.
  const second: i32 = dup(open)
  c.same("elsewhere: TCP_NODELAY 1 on a copy of the listener", netSetOption(second, NET_TCP_NODELAY, 1), 0)
  const last: i32 = c.dial(open)
  close(held)
  const reborn: i32 = c.take(open)
  c.same("elsewhere: the next connection takes a held one's number", reborn, held)
  c.same("elsewhere: it starts with TCP_NODELAY on", nodelay(reborn), 1)
  c.same("elsewhere: and its first hold is refused", netSetOption(reborn, NET_TCP_HOLD, 1), EOPNOTSUPP)
  c.same("elsewhere: and leaves it on", nodelay(reborn), 1)
  netClose(reborn)
  netClose(last)
  netClose(again)
  netClose(second)
  netClose(open)
  netClose(pair[0])
  netClose(pair[1])
}

/** A close the runtime cannot see, C's own, leaves a mark behind, and it reaches no other socket by itself. */
const unseen = (c: Checks): void => {
  // The listener that takes the number was given `TCP_NODELAY`, so a hold on its connection would show.
  const chosen: i32 = tcpListenFlags("127.0.0.1", 0, 16, 2)
  const open: i32 = tcpListen("127.0.0.1", 0, 16)
  close(open)
  const other: i32 = dup(chosen)
  c.same("unseen: another listener takes a listener's number", other, open)
  const from: i32 = c.dial(other)
  const conn: i32 = c.take(other)
  c.same("unseen: and its connection is refused", netSetOption(conn, NET_TCP_HOLD, 1), EOPNOTSUPP)
  c.same("unseen: and keeps TCP_NODELAY on", nodelay(conn), 1)
  netClose(conn)
  netClose(from)
  c.same("unseen: marking it is refused too", netSetOption(other, NET_TCP_JOINABLE, 1), EOPNOTSUPP)
  c.same("unseen: and its connections stay refused", c.holdNext(other), EOPNOTSUPP)
  netClose(other)
  netClose(chosen)

  // The same for a listener C made, which no call here has seen.
  const gone: i32 = tcpListen("127.0.0.1", 0, 16)
  close(gone)
  const made: i32 = socket(2, 1, 0)
  c.same("unseen: a listener made in C takes a listener's number", made, gone)
  c.same("unseen: it listens", listen(made, 16), 0)
  choose(made)
  const caller: i32 = c.dial(made)
  const taken: i32 = c.take(made)
  c.same("unseen: its connection is refused", netSetOption(taken, NET_TCP_HOLD, 1), EOPNOTSUPP)
  c.same("unseen: and keeps the TCP_NODELAY that C gave its listener", nodelay(taken), 1)
  netClose(taken)
  netClose(caller)
  netClose(made)

  // A number that is no socket now: the kernel refuses the option, and nothing else happens.
  const file: i32 = pollCreate()
  const marked: i32 = tcpListen("127.0.0.1", 0, 16)
  const client: i32 = c.dial(marked)
  const held: i32 = c.take(marked)
  close(held)
  const plain: i32 = dup(file)
  c.same("unseen: what is no socket takes a connection's number", plain, held)
  c.same("unseen: and the option is an error", netSetOption(plain, NET_TCP_HOLD, 1), ENOTSOCK)
  netClose(plain)
  netClose(client)
  netClose(marked)
  netClose(file)
}

/** A close the runtime makes takes the mark with it, so a descriptor made behind its back has none. */
const closes = (c: Checks): void => {
  const open: i32 = tcpListen("127.0.0.1", 0, 16)
  const from: i32 = c.dial(open)
  const conn: i32 = c.take(open)
  const spare: i32 = dup(conn)
  netClose(conn)
  const copy: i32 = dup(spare)
  c.same("close: a C dup takes a closed connection's number", copy, conn)
  c.same("close: and has no mark", netSetOption(copy, NET_TCP_HOLD, 1), EOPNOTSUPP)
  netClose(copy)
  netClose(spare)
  netClose(from)

  // `fileClose` takes any descriptor, so it clears the mark as `netClose` does.
  const filed: i32 = c.dial(open)
  const wasHeld: i32 = c.take(open)
  const keep: i32 = dup(wasHeld)
  c.same("fileClose: closes it", fileClose(wasHeld).isOk() ? 0 : 1, 0)
  const reborn: i32 = dup(keep)
  c.same("fileClose: a C dup takes the number", reborn, wasHeld)
  c.same("fileClose: and has no mark", netSetOption(reborn, NET_TCP_HOLD, 1), EOPNOTSUPP)
  netClose(reborn)
  netClose(keep)
  netClose(filed)
  const other: i32 = dup(open)
  netClose(open)
  const again: i32 = dup(other)
  c.same("close: a C dup takes a closed listener's number", again, open)
  c.same("close: and its connections are refused", c.holdNext(again), EOPNOTSUPP)
  netClose(again)
  netClose(other)
}

export const main = (): i32 => {
  const c: Checks = new Checks()
  answers(c)
  choices(c)
  reuse(c)
  closes(c)
  decided(c)
  elsewhere(c)
  unseen(c)
  console.log(`failed: ${c.failed}`)
  return c.failed === 0 ? 0 : 1
}
