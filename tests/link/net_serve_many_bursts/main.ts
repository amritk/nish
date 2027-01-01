// Many connections each send a pipelined burst in the same turn, as a load
// generator's do. `serve` serves one connection's burst through before the
// next one's and sends answered bursts together, 32 connections at a time,
// so the output buffers it holds stay a batch's worth: the process's peak
// resident set (VmHWM in /proc/self/status) rises by less than `BAND` over
// the bursts, where serving the connections breadth-first holds a buffer for
// each of them. VmHWM is Linux's: elsewhere nothing is measured, the
// comparison reads 0 twice, and the probe says so on stderr.
import { readable, spawn } from "nish:async"
import { NET_UNIX_STREAM, netClose, netLocalPort, netRead, netWrite, tcpListen, unixSocketPair } from "nish:net"
import { platform } from "nish:process"
import { Router, RouterLimits } from "nish/net/router"
import { Request, Response, ServeLimits, ServeStats, refuse, serveOn } from "nish/net/serve"
import { Conn, dial, hangUp, readResponse, sendText } from "../net_serve/client"

const CONNS: i32 = 128
const BURST: i32 = 4
/** How far the peak may rise over the bursts, in KiB. */
const BAND: i64 = 8192

const handle = async (req: Request): Promise<Response> => {
  if (req.route === 0) {
    return new Response(200).text(`item ${req.paramNumber(0)}`)
  }
  return refuse(req)
};

declare function open(path: string, flags: i32, ...args: CVarArg[]): i32
declare function read(fd: i32, buf: u8[], n: u64): i64
declare function close(fd: i32): i32

/** This process's peak resident set in KiB, the `VmHWM` line of /proc/self/status (which reads as empty to a sized read); 0 off Linux, -1 unread. */
const peakKib = (): i64 => {
  if (platform !== "linux") {
    return 0
  }
  const fd: i32 = open("/proc/self/status", 0)
  if (fd < 0) {
    return -1
  }
  const buf: u8[] = new Array<u8>(8192)
  const n: i32 = toI32(read(fd, buf, toU64(buf.length)))
  close(fd)
  if (n <= 0) {
    return -1
  }
  const status: string = String.fromBytes(buf, 0, n)
  const at: i32 = status.indexOf("VmHWM:")
  if (at < 0) {
    return -1
  }
  let from: i32 = at + 6
  while (from < status.length && (status.charCodeAt(from) === 32 || status.charCodeAt(from) === 9)) {
    from += 1
  }
  return toI64(parseInt(status.substring(from, status.indexOf(" kB", at))))
};

const client = async (port: i32, doneFd: i32): Promise<void> => {
  const conns: Conn[] = []
  for (let k: i32 = 0; k < CONNS; k++) {
    const c: Conn = new Conn(8192)
    await dial(c, port)
    conns.push(c)
  }
  // One request at a time first, so the pools are warm before the bursts.
  let ok: i32 = 0
  let bad: i32 = 0
  for (let k: i32 = 0; k < CONNS; k++) {
    await sendText(conns[k], `GET /items/${k} HTTP/1.1\r\nhost: t\r\n\r\n`)
    const r: string = await readResponse(conns[k])
    if (r === `200 [text/plain; charset=utf-8] item ${k}`) {
      ok++
    } else {
      bad++
    }
  }
  const warm: i64 = peakKib()
  // Every connection's burst is written before any answer is read.
  for (let k: i32 = 0; k < CONNS; k++) {
    let burst: string = ""
    for (let i: i32 = 0; i < BURST; i++) {
      burst = `${burst}GET /items/${k * BURST + i} HTTP/1.1\r\nhost: t\r\n\r\n`
    }
    await sendText(conns[k], burst)
  }
  for (let k: i32 = 0; k < CONNS; k++) {
    for (let i: i32 = 0; i < BURST; i++) {
      const r: string = await readResponse(conns[k])
      if (r === `200 [text/plain; charset=utf-8] item ${k * BURST + i}`) {
        ok++
      } else {
        bad++
      }
    }
    hangUp(conns[k])
  }
  const last: i64 = peakKib()
  if (platform !== "linux") {
    console.error(`peak RSS: skipped, not measured on ${platform} (no VmHWM)`)
  }
  console.log(`client: ${ok} answered in order, ${bad} not`)
  console.log(`peak RSS read: ${warm >= 0 && last >= 0}`)
  console.log(`peak RSS over the bursts within ${BAND} KiB: ${last - warm <= BAND}`)
  console.error(`peak RSS: ${warm} KiB before the bursts, ${last} KiB after`)
  const one: u8[] = [1]
  netWrite(doneFd, one, 0, 1)
};

export const main = async (): Promise<i32> => {
  const router: Router = new Router(new RouterLimits())
  router.add("GET", "/items/:n")
  const limits: ServeLimits = new ServeLimits()
  limits.maxRequests = CONNS + CONNS * BURST
  const listener: i32 = tcpListen("127.0.0.1", 0, CONNS)
  const port: i32 = netLocalPort(listener)
  const stats: ServeStats = new ServeStats()
  const fds: i32[] = [0, 0]
  unixSocketPair(NET_UNIX_STREAM, fds)
  spawn(client(port, fds[1]))
  const done: i32 = await serveOn(listener, router, limits, handle, stats)
  await readable(fds[0])
  const got: u8[] = [0]
  netRead(fds[0], got, 0, 1)
  netClose(fds[0])
  netClose(fds[1])
  netClose(listener)
  console.log(`serve: ${done}, answered ${stats.answered}, failed ${stats.failed}`)
  return 0
};
