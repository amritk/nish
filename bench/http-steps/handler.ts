// `HttpHandler`'s `before` and `after` on routes bound to no step, the twin
// of bench/http-steps/server.ts (bench/http-steps/run.mjs; docs/BENCHMARKS.md,
// "Steps on a route bound to none (WP43 S5)"): `nish/net/handler` over
// HTTP/1.1, one process, the same routes, arguments and answers.
//
//   GET /plaintext          200, `Hello, World!` as text/plain
//   GET /id/:id?name=<name> 200, `<id> <name>` as text/plain
//   anything else           refused
//
// Usage: handler <port> <requests> <steps 0|1>, as server.ts.
import { HANDLER_NEXT, HandlerLimits, HttpHandler, HttpRequest } from "nish/net/handler"
import { Router, RouterLimits } from "nish/net/router"
import { Args, bytes, readArgs, spaced } from "./common"

/** How long one `wait` blocks with nothing ready, in milliseconds. */
const WAIT_MS: i32 = 100

export const main = (): i32 => {
  const args: Args = readArgs(process.argv)
  if (!args.ok) {
    console.log("usage: handler <port> <requests> <steps 0|1>")
    return 2
  }
  const limits: HandlerLimits = new HandlerLimits()
  limits.slots = 16
  const listener: i32 = limits.listen("127.0.0.1", args.port, 4096, 0)
  if (listener < 0) {
    console.log(`listen failed: ${listener}`)
    return 1
  }
  const router = new Router(new RouterLimits())
  const PLAINTEXT: i32 = router.add("GET", "/plaintext")
  const ID: i32 = router.add("GET", "/id/:id")
  const h = new HttpHandler(limits, listener, router)
  console.log(`listening ${args.port}`)
  const textPlain: u8[] = bytes("text/plain")
  const hello: u8[] = bytes("Hello, World!")
  const id: u8[] = new Array<u8>(32)
  const name: u8[] = new Array<u8>(32)
  const out: u8[] = new Array<u8>(68)
  let answered: i32 = 0
  while (answered < args.requests) {
    h.wait(WAIT_MS)
    let r: HttpRequest | null = h.take()
    while (r !== null) {
      answered += 1
      let s: i32 = HANDLER_NEXT
      if (args.steps) {
        s = h.before(r)
        while (s >= 0) {
          s = h.before(r)
        }
        if (s === HANDLER_NEXT) {
          s = h.after(r)
          while (s >= 0) {
            s = h.after(r)
          }
        }
      }
      if (s === HANDLER_NEXT) {
        if (r.route === PLAINTEXT) {
          h.send(r, 200, textPlain, hello, 0, toI32(hello.length))
        } else if (r.route === ID) {
          const n: i32 = spaced(out, id, r.param(0, id), name, r.query("name", name))
          h.send(r, 200, textPlain, out, 0, n)
        } else {
          h.refuse(r)
        }
      }
      r = answered < args.requests ? h.take() : null
    }
  }
  return 0
}
