// A `ServeLimits.server` holding a control byte would let CR and LF end the
// field and add another, so `serveOn` returns -22 (EINVAL) as it starts,
// before it accepts a connection; limits it cannot serve with (`connections`
// below 1) answer the same. Each case would serve and wait for a request
// without its check, so the case times out when a guard goes.
// docs/security/serve.md, SERVE-15. The directory keeps the name from when
// the bad value panicked.
import { netClose, tcpListen } from "nish:net"
import { Router, RouterLimits } from "nish/net/router"
import { Request, Response, ServeLimits, ServeStats, serveOn } from "nish/net/serve"

// biome-ignore lint/suspicious/useAwait: `serveOn` takes an async handler, and this answer waits on nothing
async function answer(_req: Request): Promise<Response> {
  return new Response(204)
}

export async function main(): Promise<i32> {
  const router: Router = new Router(new RouterLimits())
  router.add("GET", "/")
  const listener: i32 = tcpListen("127.0.0.1", 0, 16)
  console.log("listening")
  const named: ServeLimits = new ServeLimits()
  named.maxRequests = 1
  named.server = "nish\r\nx-injected: 1"
  const bad: i32 = await serveOn(listener, router, named, answer, new ServeStats())
  console.log(`control byte: ${bad}`)
  const none: ServeLimits = new ServeLimits()
  none.maxRequests = 1
  none.connections = 0
  const empty: i32 = await serveOn(listener, router, none, answer, new ServeStats())
  console.log(`no connections: ${empty}`)
  netClose(listener)
  return 0
}
