// A cap the HTTP/1.1 carrier refuses ends `serveOn` with -22 before anything
// is served: a pool of refused connections would close every client it took.
import { netClose, tcpListen } from "nish:net"
import { Request, Response, refuse, ServeLimits, ServeStats, serveOn } from "nish/net/serve"
import { Router, RouterLimits } from "nish/net/router"

// biome-ignore lint/suspicious/useAwait: `serveOn` takes an async handler, and this answer waits on nothing
const answer = async (req: Request): Promise<Response> => {
  return refuse(req)
};

/** What `serveOn` answers under `limits`, with no client ever connecting. */
const round = async (name: string, limits: ServeLimits): Promise<void> => {
  const router: Router = new Router(new RouterLimits())
  router.add("GET", "/")
  const listener: i32 = tcpListen("127.0.0.1", 0, 16)
  const stats: ServeStats = new ServeStats()
  const code: i32 = await serveOn(listener, router, limits, answer, stats)
  console.log(`${name}: ${code}, answered ${stats.answered}`)
  netClose(listener)
};

export const main = async (): Promise<i32> => {
  const head: ServeLimits = new ServeLimits()
  head.headerBytes = 0
  await round("headerBytes 0", head)
  const body: ServeLimits = new ServeLimits()
  body.bodyBytes = -1
  await round("bodyBytes -1", body)
  const first: ServeLimits = new ServeLimits()
  first.headTimeout = 0
  await round("headTimeout 0", first)
  const idle: ServeLimits = new ServeLimits()
  idle.idleTimeout = 0
  await round("idleTimeout 0", idle)
  return 0
};
