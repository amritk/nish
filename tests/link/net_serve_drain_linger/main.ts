// What a client still gets from `serveOn` as it stops (#4673): with
// `maxRequests` answered it drains, and the connection it ends carries an
// answer larger than the socket buffers hold, to a client that has sent its
// next request before reading it. Closed at once, that connection was reset
// and the rest of the answer lost. The next request is neither handled nor
// answered, whether it comes before the drain or after it. Last, what
// `ServeStats.sends` counts at a stop with many clients idle, and what another
// request from each of them costs the server's arena: no connection is built for it.
import { sleep, spawn } from "nish:async"
import { netClose, netLocalPort, tcpListen } from "nish:net"
import { Router, RouterLimits } from "nish/net/router"
import { Request, Response, ServeLimits, ServeStats, refuse, serveOn } from "nish/net/serve"
import { Conn, dial, hangUp, readResponse, sendText } from "../net_serve/client"

/** How long the answer is. */
const BODY: i32 = 300000

/** An answer no socket buffer holds, so that part of it waits in the server. */
const HUGE: i32 = 8388608

/** How many clients are idle when the drain begins. */
const IDLE: i32 = 50

const GET: string = "GET /big HTTP/1.1\r\nhost: t\r\n\r\n"

const handle = async (req: Request): Promise<Response> => {
  if (req.route === 0) {
    console.log("handled")
    const body: u8[] = new Array<u8>(BODY)
    body.fill(toU8(120))
    return new Response(200).text(String.fromBytes(body, 0, BODY))
  }
  if (req.route === 1) {
    return new Response(200).text("small")
  }
  if (req.route === 2) {
    const body: u8[] = new Array<u8>(HUGE)
    body.fill(toU8(120))
    return new Response(200).text(String.fromBytes(body, 0, HUGE))
  }
  return refuse(req)
};

/** Sends one request, then another `gap` ms later, and reads nothing until 100 ms after that. */
const client = async (port: i32, gap: i32): Promise<void> => {
  const conn: Conn = new Conn(BODY + 8192)
  await dial(conn, port)
  await sendText(conn, GET)
  await sleep(gap)
  await sendText(conn, GET)
  await sleep(100)
  const first: string = await readResponse(conn)
  console.log(`first: ${first.length > BODY ? first.slice(0, 3) : "cut short"}`)
  const second: string = await readResponse(conn)
  console.log(`second: ${second}`)
  hangUp(conn)
};

const run = async (gap: i32): Promise<void> => {
  const router: Router = new Router(new RouterLimits())
  router.add("GET", "/big")
  const limits: ServeLimits = new ServeLimits()
  limits.maxRequests = 1
  limits.responseBytes = BODY + 8192
  const listener: i32 = tcpListen("127.0.0.1", 0, 16)
  const stats: ServeStats = new ServeStats()
  spawn(client(netLocalPort(listener), gap))
  const done: i32 = await serveOn(listener, router, limits, handle, stats)
  console.log(`serve: ${done}, answered ${stats.answered}`)
  netClose(listener)
};

/**
 * `IDLE` clients answered one after another and left open, so that each was
 * lent the same connection, then one that asks for `path` on it and reads
 * nothing: for `/huge`, the drain begins with that connection's output waiting.
 * Each idle client then sends another request to the server that is stopping.
 */
const crowd = async (port: i32, path: string): Promise<void> => {
  const conns: Conn[] = []
  for (let i: i32 = 0; i < IDLE; i++) {
    const conn: Conn = new Conn(1024)
    await dial(conn, port)
    await sendText(conn, "GET /small HTTP/1.1\r\nhost: t\r\n\r\n")
    await readResponse(conn)
    conns.push(conn)
  }
  const last: Conn = new Conn(1024)
  await dial(last, port)
  await sendText(last, `GET ${path} HTTP/1.1\r\nhost: t\r\n\r\n`)
  await sleep(100)
  for (const conn of conns) {
    await sendText(conn, "GET /small HTTP/1.1\r\nhost: t\r\n\r\n")
  }
  await sleep(100)
  hangUp(last)
  for (const conn of conns) {
    hangUp(conn)
  }
};

/** An idle client's slot, settled as the drain begins, sends nothing and is not counted. */
const idle = async (path: string): Promise<void> => {
  const router: Router = new Router(new RouterLimits())
  router.add("GET", "/big")
  router.add("GET", "/small")
  router.add("GET", "/huge")
  const limits: ServeLimits = new ServeLimits()
  limits.maxRequests = IDLE + 1
  limits.responseBytes = HUGE + 8192
  const listener: i32 = tcpListen("127.0.0.1", 0, 16)
  const stats: ServeStats = new ServeStats()
  spawn(crowd(netLocalPort(listener), path))
  const done: i32 = await serveOn(listener, router, limits, handle, stats)
  // One for each answer, and a few more for the one that did not fit.
  const few: boolean = stats.sends > toI64(IDLE) && stats.sends < toI64(IDLE) + toI64(10)
  console.log(`serve: ${done}, answered ${stats.answered}, sends ${few ? "one an answer" : `${stats.sends}`}`)
  // The arena gives the 8 MiB answer back as the server stops, which would hide the rest.
  if (path === "/small") {
    const cost: i64 = stats.usedStop - stats.usedEnd
    // One connection built for each idle client would be about 40 KB.
    console.log(`arena the stop cost: ${cost < toI64(1024) ? "under 1 KB" : `${cost} bytes`}`)
  }
  netClose(listener)
};

export const main = async (): Promise<i32> => {
  // Too soon for the first answer to have gone, so it waits in the server's socket.
  await run(0)
  // Long after the drain began.
  await run(100)
  await idle("/huge")
  await idle("/small")
  return 0
};
