// `HttpServer`'s `before` and `after` on routes bound to no step
// (bench/http-steps/run.mjs; docs/BENCHMARKS.md, "Steps on a route bound to
// none (WP43 S5)"): `nish/net/http-server` over HTTP/1.1, one process.
//
//   GET /plaintext          200, `Hello, World!` as text/plain
//   GET /id/:id?name=<name> 200, `<id> <name>` as text/plain
//   anything else           refused
//
// Usage: server <port> <requests> <steps 0|1>. With steps 1 every request
// runs `before` until it answers a negative, and on `HANDLER_NEXT` `after`
// likewise, before the route answers; no route is bound to a step, so each
// runs once and answers `HANDLER_NEXT`. With 0 neither is called. One binary
// serves both, so the two sides differ only in those calls. It prints
// `listening <port>` once the server is built and returns from `main` once it
// has answered <requests> requests.
import { tcpListenFlags } from "nish:net"
import { HANDLER_NEXT } from "nish/net/handler"
import { HttpServer, HttpServerLimits, HttpServerRequest } from "nish/net/http-server"
import { Http1Config } from "nish/net/http1-server"
import { Router, RouterLimits } from "nish/net/router"
import { Args, bytes, readArgs, spaced } from "./common"

/** How long one `wait` blocks with nothing ready, in milliseconds. */
const WAIT_MS: i32 = 100

export const main = (): i32 => {
  const args: Args = readArgs(process.argv)
  if (!args.ok) {
    console.log("usage: server <port> <requests> <steps 0|1>")
    return 2
  }
  const listener: i32 = tcpListenFlags("127.0.0.1", args.port, 4096, 0)
  if (listener < 0) {
    console.log(`listen failed: ${listener}`)
    return 1
  }
  const router = new Router(new RouterLimits())
  const PLAINTEXT: i32 = router.add("GET", "/plaintext")
  const ID: i32 = router.add("GET", "/id/:id")
  const server = new HttpServer(new HttpServerLimits(), router)
  if (!server.listenHttp1(listener, new Http1Config(), 16)) {
    console.log(`listen refused: ${server.whyRefused()}`)
    return 1
  }
  console.log(`listening ${args.port}`)
  const textPlain: u8[] = bytes("text/plain")
  const hello: u8[] = bytes("Hello, World!")
  const id: u8[] = new Array<u8>(32)
  const name: u8[] = new Array<u8>(32)
  const out: u8[] = new Array<u8>(68)
  let answered: i32 = 0
  while (answered < args.requests) {
    server.wait(WAIT_MS)
    while (server.ready() && answered < args.requests) {
      const r: HttpServerRequest | null = server.take()
      if (r === null) {
        break
      }
      answered += 1
      let s: i32 = HANDLER_NEXT
      if (args.steps) {
        s = server.before(r)
        while (s >= 0) {
          s = server.before(r)
        }
        if (s === HANDLER_NEXT) {
          s = server.after(r)
          while (s >= 0) {
            s = server.after(r)
          }
        }
      }
      if (s !== HANDLER_NEXT) {
        continue
      }
      if (r.route === PLAINTEXT) {
        server.send(r, 200, textPlain, hello, 0, toI32(hello.length))
      } else if (r.route === ID) {
        const n: i32 = spaced(out, id, r.param(0, id), name, r.query("name", name))
        server.send(r, 200, textPlain, out, 0, n)
      } else {
        server.refuse(r)
      }
    }
  }
  return 0
}
