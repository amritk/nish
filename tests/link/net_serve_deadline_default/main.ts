// The default `ServeLimits.deadline` (SERVE-8) is 30 s, and it cancels a
// request's work without the program setting it: a handler parked on a 60 s
// `sleep` under a fresh `ServeLimits` sees that sleep answer false, and
// `cancelled()` true, 30 s after its task started, so it answers 503. The
// client times it: with no default the sleep runs out and the answer is 200
// after 60 s, a default of 33 s or more (35 s among them) answers at 33 s or
// later (the 3 s of headroom keeps a loaded runner from reading late), and a
// shorter default moves the cancel before 29.5 s.
import { cancelled, readable, sleep, spawn } from "nish:async"
import { NET_UNIX_STREAM, netClose, netLocalPort, netRead, netWrite, tcpListen, unixSocketPair } from "nish:net"
import { monotonicNanos } from "nish:process"
import { Router, RouterLimits } from "nish/net/router"
import { Request, Response, ServeLimits, ServeStats, refuse, serveOn } from "nish/net/serve"
import { Conn, dial, hangUp, readResponse, sendText } from "../net_serve/client"

const handle = async (req: Request): Promise<Response> => {
  if (req.route === 0) {
    const slept: boolean = await sleep(60000)
    if (!slept && cancelled()) {
      return new Response(503).text("past the default deadline")
    }
    return new Response(200).text("in time")
  }
  return refuse(req)
};

const client = async (port: i32, doneFd: i32): Promise<void> => {
  const c: Conn = new Conn(8192)
  await dial(c, port)
  const start: i64 = monotonicNanos()
  await sendText(c, "GET /slow HTTP/1.1\r\nhost: t\r\n\r\n")
  const b: string = await readResponse(c)
  const ms: i64 = (monotonicNanos() - start) / toI64(1000000)
  console.log(`slow: ${b}`)
  console.log(`cancelled no sooner than 29.5 s: ${ms >= toI64(29500)}`)
  console.log(`and before 33 s: ${ms < toI64(33000)}`)
  hangUp(c)
  const one: u8[] = [1]
  netWrite(doneFd, one, 0, 1)
};

export const main = async (): Promise<i32> => {
  const router: Router = new Router(new RouterLimits())
  router.add("GET", "/slow")
  // Only `maxRequests` is set, so that `serveOn` returns; the deadline is the default.
  const limits: ServeLimits = new ServeLimits()
  limits.maxRequests = 1
  const listener: i32 = tcpListen("127.0.0.1", 0, 16)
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
  console.log(`serve: ${done}, answered ${stats.answered}`)
  return 0
};
