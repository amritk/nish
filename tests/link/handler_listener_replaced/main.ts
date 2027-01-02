// A program closes a listener with C's own `close`, which the runtime does not
// see, and C makes the next listener on its number with `TCP_NODELAY` chosen.
// `HttpHandler` must leave that choice alone on every connection it accepts
// there, though the number is one `tcpListen` gave. The answer's small pieces
// would show a hold as a 0, as the listener before it does.
//
// Linux only, and so not under a `net_` name, which macOS runs too: a socket
// that does not block is made with Linux's number for it, and only epoll goes
// on waking for a closed descriptor while a copy of it is open.
import { netAddress, netClose, netLocalPort, tcpConnect, tcpListen } from "nish:net"
import { HoldRig, three } from "../handler_hold/rig"

/** The `int` C's `setsockopt` reads the option from. */
declare class ChosenValue {
  value: i32
}
declare function close(fd: i32): i32
declare function dup(fd: i32): i32
declare function listen(fd: i32, backlog: i32): i32
declare function setsockopt(fd: i32, level: i32, name: i32, value: ChosenValue, size: u32): i32
declare function socket(domain: i32, kind: i32, protocol: i32): i32

const AF_INET: i32 = 2
/** `SOCK_STREAM | SOCK_NONBLOCK`: a handler accepts until no connection is waiting. */
const STREAM: i32 = 2049
const LEVEL_TCP: i32 = 6
const TCP_NODELAY: i32 = 1

/** Closes `listener` and makes another on its number, by C alone. */
const replace = (listener: i32): void => {
  close(listener)
  const made: i32 = socket(AF_INET, STREAM, 0)
  const on: ChosenValue = new ChosenValue()
  on.value = 1
  if (made !== listener || setsockopt(made, LEVEL_TCP, TCP_NODELAY, on, 4) !== 0 || listen(made, 8) !== 0) {
    panic("C made no listener on the number")
  }
}

/** Connects to `listener`'s port. */
const dial = (listener: i32): i32 => {
  const addr: u8[] = new Array<u8>(18)
  netAddress(addr, "127.0.0.1", netLocalPort(listener))
  return tcpConnect(addr)
}

export const main = (): i32 => {
  const first: i32 = tcpListen("127.0.0.1", 0, 8)
  replace(first)
  const late: HoldRig = new HoldRig(first)
  three(late, "replaced before the handler")
  late.close()

  const under: HoldRig = new HoldRig(tcpListen("127.0.0.1", 0, 8))
  three(under, "before it is replaced")
  under.close()
  // A copy, as a program that hands its listener to another has, keeps the old one in the handler's poll set.
  const copy: i32 = dup(under.listener)
  replace(under.listener)
  under.dial()
  // Only this wakes the handler, which then accepts from the number, and so from the new one.
  const waker: i32 = dial(copy)
  three(under, "replaced under the handler")
  under.close()
  netClose(waker)
  netClose(copy)
  return 0
}
