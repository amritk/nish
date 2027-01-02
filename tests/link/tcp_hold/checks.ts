// What the checks in `main.ts` share: the loop their accepts wait on, and the
// connection's own `TCP_NODELAY`, which Nish has no call to read.
import {
  NET_TCP_HOLD,
  netAddress,
  netClose,
  netLocalPort,
  netSetOption,
  pollAdd,
  pollCreate,
  pollRemove,
  pollWait,
  tcpAccept,
  tcpConnect,
} from "nish:net"

/** The `int` C's `getsockopt` writes the option to. */
declare class OptionValue {
  value: i32
}

/** The `socklen_t` that says how long the option's value is. */
declare class OptionSize {
  bytes: u32
}

declare function getsockopt(fd: i32, level: i32, name: i32, value: OptionValue, size: OptionSize): i32
declare function setsockopt(fd: i32, level: i32, name: i32, value: OptionValue, size: u32): i32

/** `IPPROTO_TCP` and `TCP_NODELAY`, the same numbers on Linux and Darwin. */
const LEVEL_TCP: i32 = 6
const TCP_NODELAY: i32 = 1

/** 1 with `TCP_NODELAY` on, 0 with it off, -1 when `fd` is no TCP socket. */
export const nodelay = (fd: i32): i32 => {
  const option: OptionValue = new OptionValue()
  const size: OptionSize = new OptionSize()
  size.bytes = 4
  if (getsockopt(fd, LEVEL_TCP, TCP_NODELAY, option, size) !== 0) {
    return -1
  }
  return option.value === 0 ? 0 : 1
}

/** Turns `TCP_NODELAY` on through C, which the runtime does not see. */
export const choose = (fd: i32): void => {
  const on: OptionValue = new OptionValue()
  on.value = 1
  setsockopt(fd, LEVEL_TCP, TCP_NODELAY, on, 4)
}

/** The checks' shared state: the loop accepts wait on, and how many failed. */
export class Checks {
  loop: i32 = pollCreate()
  ready: i32[] = new Array<i32>(2)
  peer: u8[] = new Array<u8>(18)
  failed: i32 = 0

  /** Print one check, with what it got when that is not `want`. */
  same(name: string, got: i32, want: i32): void {
    if (got === want) {
      console.log(`PASS  ${name}`)
      return
    }
    this.failed = this.failed + 1
    console.log(`FAIL  ${name}: ${got}, not ${want}`)
  }

  /** A client of `listener`, its connection waiting to be accepted. */
  dial(listener: i32): i32 {
    const to: u8[] = new Array<u8>(18)
    netAddress(to, "127.0.0.1", netLocalPort(listener))
    return tcpConnect(to)
  }

  /** The connection waiting on `listener`, -110 if none comes within five seconds. */
  take(listener: i32): i32 {
    pollAdd(this.loop, listener, 1, 0)
    const n: i32 = pollWait(this.loop, this.ready, 5000)
    pollRemove(this.loop, listener)
    return n === 1 ? tcpAccept(listener, this.peer) : -110
  }

  /** What `NET_TCP_HOLD` answers on the next connection of `listener`. */
  holdNext(listener: i32): i32 {
    const from: i32 = this.dial(listener)
    const conn: i32 = this.take(listener)
    const answer: i32 = conn < 0 ? conn : netSetOption(conn, NET_TCP_HOLD, 1)
    netClose(conn)
    netClose(from)
    return answer
  }
}
