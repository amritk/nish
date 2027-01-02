// What a client still gets from `serveOn` as it stops (#4673): with
// `maxRequests` answered it drains, and the connection it ends carries an
// answer larger than the socket buffers hold, to a client that has sent its
// next request before reading it. Closed at once, that connection was reset
// and the rest of the answer lost. The next request is neither handled nor
// answered, whether it comes before the drain or after it.
import { sleep, spawn } from "nish:async"
import { netClose, netLocalPort, tcpListen } from "nish:net"
import { Router, RouterLimits } from "nish/net/router"
import { Request, Response, ServeLimits, ServeStats, refuse, serveOn } from "nish/net/serve"
import { Conn, dial, hangUp, readResponse, sendText } from "../net_serve/client"

/** How long the answer is. */
const BODY: i32 = 300000

const GET: string = "GET /big HTTP/1.1\r\nhost: t\r\n\r\n"

const handle = async (req: Request): Promise<Response> => {
  if (req.route === 0) {
    console.log("handled")
    const body: u8[] = new Array<u8>(BODY)
    body.fill(toU8(120))
    return new Response(200).text(String.fromBytes(body, 0, BODY))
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

export const main = async (): Promise<i32> => {
  // Too soon for the first answer to have gone, so it waits in the server's socket.
  await run(0)
  // Long after the drain began.
  await run(100)
  return 0
};
