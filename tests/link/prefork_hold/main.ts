// What `PreforkConfig.listenFlags` says about small writes reaches a worker,
// end to end: unset (the listener is as `tcpListen` opens one, so a
// connection's small writes may be held for a turn), 0 and 2 (the program's
// own choice, so they may not), and 2 added to the default with `|=`, which is
// that choice too. With no arguments this program is the driver; it runs itself
// again as a supervisor (`<flags> <port> <pid>`, the pid its own), and each
// supervisor runs it once more as its one worker.
//
// A worker connects to the listener it was handed, accepts that connection,
// reads its `TCP_NODELAY`, asks `NET_TCP_HOLD` of it and sends
// "h <answer>,<nodelay> <pid>" to the driver's UDP port. The driver then kills
// it with SIGKILL, and the worker the supervisor starts in its place, from the
// same argument, has to answer the same.
//
// Every wait is bounded. A worker that finds the driver gone exits, so no
// process outlives a driver the harness killed by more than a second.
import {
  NET_TCP_HOLD,
  netAddress,
  netClose,
  netLocalPort,
  netSetOption,
  pollAdd,
  pollCreate,
  pollWait,
  tcpAccept,
  tcpConnect,
  udpBind,
  udpRecvFrom,
  udpSendTo,
} from "nish:net"
import { kill, platform, spawn, waitPid } from "nish:process"
import { PREFORK_STOPPED, PreforkConfig, preforkArgs, preforkListener, preforkWith } from "nish/net/prefork"

/** The `int` C's `getsockopt` writes the option to. */
declare class OptionValue {
  value: i32
}

/** The `socklen_t` that says how long the option's value is. */
declare class OptionSize {
  bytes: u32
}

declare function getsockopt(fd: i32, level: i32, name: i32, value: OptionValue, size: OptionSize): i32

/** 1 with `TCP_NODELAY` on, 0 with it off, -1 when `fd` is no TCP socket. */
const nodelay = (fd: i32): i32 => {
  const option: OptionValue = new OptionValue()
  const size: OptionSize = new OptionSize()
  size.bytes = 4
  // IPPROTO_TCP is 6 and TCP_NODELAY 1, on Linux and Darwin.
  if (getsockopt(fd, 6, 1, option, size) !== 0) {
    return -1
  }
  return option.value === 0 ? 0 : 1
}

/** This process's pid on Linux, from `/proc/self`; 0 elsewhere. */
const selfPid = (): i32 => {
  const self = realpathSync("/proc/self")
  if (self.isErr()) {
    return 0
  }
  return toI32(parseInt(self.value.substring(6)))
}

/** This program's path, for running it again. */
const selfPath = (): string =>
  platform === "linux" ? realpathSync("/proc/self/exe").unwrapOr(process.argv[0]) : process.argv[0]

/** Sleep `ms` milliseconds on an empty poll loop. */
const pause = (ms: i32): void => {
  const loop: i32 = pollCreate()
  const ready: i32[] = new Array<i32>(2)
  pollWait(loop, ready, ms)
  netClose(loop)
}

/** `kill(pid, sig)` succeeded; false without a call for a pid that is not positive. */
const signal = (pid: i32, sig: i32): boolean => pid > 0 && kill(pid, sig) === 0

/** Send `text` to the driver's UDP `port`. */
const tell = (port: i32, text: string): void => {
  const fd: i32 = udpBind("127.0.0.1", 0, 0)
  const to: u8[] = new Array<u8>(18)
  netAddress(to, "127.0.0.1", port)
  const out: u8[] = new Array<u8>(32)
  let n: i32 = 0
  for (; n < toI32(text.length) && n < 32; n++) {
    out[n] = toU8(text.charCodeAt(n))
  }
  udpSendTo(fd, out, 0, n, to, 0, 0)
  netClose(fd)
}

/**
 * "<answer>,<nodelay>" of a connection `listener` accepts from this process:
 * what `NET_TCP_HOLD` answers on it, and its `TCP_NODELAY` before that call.
 */
const holds = (listener: i32): string => {
  const to: u8[] = new Array<u8>(18)
  netAddress(to, "127.0.0.1", netLocalPort(listener))
  const from: i32 = tcpConnect(to)
  const loop: i32 = pollCreate()
  pollAdd(loop, listener, 1, 0)
  const ready: i32[] = new Array<i32>(2)
  const peer: u8[] = new Array<u8>(18)
  const conn: i32 = pollWait(loop, ready, 5000) === 1 ? tcpAccept(listener, peer) : -1
  const own: i32 = nodelay(conn)
  const answer: i32 = conn >= 0 ? netSetOption(conn, NET_TCP_HOLD, 1) : -1
  netClose(conn)
  netClose(loop)
  netClose(from)
  return `${answer},${own}`
}

/** The supervisor, or its worker: whichever `preforkWith` says this process is. */
const supervise = (flags: string, port: i32, driver: i32): i32 => {
  const config: PreforkConfig = new PreforkConfig()
  config.workers = 1
  config.tickMs = 10
  config.graceMs = 2000
  config.backoffMs = 10
  config.listenHost = "127.0.0.1"
  config.listenPort = 0
  if (flags === "|=2") {
    config.listenFlags |= 2
  } else if (flags !== "unset") {
    config.listenFlags = parseInt(flags)
  }
  const listener: i32 = preforkListener(process.argv)
  const worker: i32 = preforkWith(process.argv, config)
  if (worker < 0) {
    return worker === PREFORK_STOPPED ? 0 : 1
  }
  tell(port, `h ${holds(listener)} ${selfPid()}`)
  for (let k: i32 = 0; k < 200 && signal(driver, 0); k++) {
    pause(50)
  }
  return 0
}

/** The next report on `fd` within 5 s, "<answer>,<nodelay> <pid>", or "" without one. */
const report = (fd: i32): string => {
  const loop: i32 = pollCreate()
  pollAdd(loop, fd, 1, 0)
  const ready: i32[] = new Array<i32>(2)
  const buf: u8[] = new Array<u8>(32)
  const from: u8[] = new Array<u8>(18)
  const meta: i32[] = new Array<i32>(2)
  const n: i32 = pollWait(loop, ready, 5000) === 1 ? udpRecvFrom(fd, buf, 0, 32, from, meta) : 0
  netClose(loop)
  return n > 2 ? String.fromBytes(buf, 2, n) : ""
}

/** True when child `pid` exits 0 within 5 s; past that it gets SIGKILL. */
const exitsZero = (pid: i32): boolean => {
  for (let k: i32 = 0; k < 600 && pid > 0; k++) {
    const status: i32[] = waitPid(pid, 1)
    if (status[0] !== 0) {
      return status[0] === pid && status[1] === 0 && k < 500
    }
    if (k === 500) {
      signal(pid, 9)
    }
    pause(10)
  }
  return false
}

/** One supervisor with `flags`: its first worker's answer, and its second's. */
const drive = (flags: string): void => {
  const fd: i32 = udpBind("127.0.0.1", 0, 0)
  const sup: i32 = spawn([selfPath(), flags, `${netLocalPort(fd)}`, `${selfPid()}`])
  const first: string = report(fd)
  const victim: i32 = parseInt(first.substring(first.indexOf(" ") + 1))
  const killed: boolean = signal(victim, 9)
  const second: string = report(fd)
  const next: i32 = parseInt(second.substring(second.indexOf(" ") + 1))
  console.log(`listenFlags ${flags}: the worker's answer and TCP_NODELAY ${first.substring(0, first.indexOf(" "))}`)
  console.log(`  killed ${killed}, another started ${next > 0 && next !== victim}`)
  console.log(`  its answers ${second.substring(0, second.indexOf(" "))}`)
  console.log(`  stopped ${signal(sup, 15) && exitsZero(sup)}`)
  netClose(fd)
}

export const main = (): i32 => {
  const args: string[] = preforkArgs(process.argv)
  if (args.length > 3) {
    return supervise(args[1], parseInt(args[2]), parseInt(args[3]))
  }
  drive("unset")
  drive("0")
  drive("2")
  drive("|=2")
  return 0
}
