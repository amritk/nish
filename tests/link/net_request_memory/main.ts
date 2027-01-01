// What a request leaves in the arena once it is answered, on `HttpServer` over
// HTTP/1.1 and h2c and on `HttpHandler`, for each shape of route: a plain path,
// one with a parameter, and one that reads a query. The count covers all of the
// server's part: the wait, the request it takes, every accessor the route
// calls, and the answer. A server runs for months, so the only right number
// is none: one byte a request is a leak that no connection's end gives back.
//
// `RUNS` is well past the first requests, which make the arrays later ones use.
import { netAddress, netClose, netLocalPort, netRead, netWrite, tcpConnect, tcpListen } from "nish:net"
import { HandlerLimits, HttpHandler, HttpRequest } from "nish/net/handler"
import { httpFieldBytes } from "nish/net/http-fields"
import { HttpServer, HttpServerLimits, HttpServerRequest } from "nish/net/http-server"
import { Http1Config } from "nish/net/http1-server"
import { Http2Config } from "nish/net/http2"
import { H2_FLAG_END_STREAM } from "nish/net/http2-frame"
import { Router, RouterLimits } from "nish/net/router"
import { Suite } from "nish/testing"
import { FrameLog, Wire } from "../net_http2/peer"
import { n32 } from "../net_quic_frame/typed"

/** The routes, as `Router.add` numbers them. */
const ROUTE_PLAIN: i32 = 0
const ROUTE_PARAM: i32 = 1
const ROUTE_QUERY: i32 = 2

/** Requests before the count starts, and while it runs. */
const WARM: i32 = 200
const RUNS: i32 = 1000

/** The longest one answer may take, far past any here. */
const WAIT_NANOS: i64 = 30000000000

/** The most connections and requests a server holds here. */
const ROOM: i32 = 8

const router = (): Router => {
  const routes = new Router(new RouterLimits())
  routes.add("GET", "/plain")
  routes.add("GET", "/item/:id/x")
  routes.add("GET", "/find")
  return routes
}

/** Both servers, and the program that answers them. */
class Rig {
  h: HttpServer
  handler: HttpHandler
  /** The ports of HTTP/1.1 and h2c on `HttpServer`, and of the `HttpHandler`. */
  ports: i32[] = []
  listeners: i32[] = []
  /** What the servers' part of every request has left allocated. */
  kept: i64 = 0
  taken: i32 = 0
  private out: u8[] = new Array<u8>(64)
  private text: u8[] = httpFieldBytes("text/plain")

  constructor() {
    const limits = new HttpServerLimits()
    limits.requests = ROOM
    this.h = new HttpServer(limits, router())
    const h1: i32 = tcpListen("127.0.0.1", 0, 16)
    this.h.listenHttp1(h1, new Http1Config(), ROOM)
    const h2c: i32 = tcpListen("127.0.0.1", 0, 16)
    this.h.listenH2c(h2c, new Http2Config(), ROOM)
    const own: i32 = tcpListen("127.0.0.1", 0, 16)
    const handlerLimits = new HandlerLimits()
    handlerLimits.slots = ROOM
    this.handler = new HttpHandler(handlerLimits, own, router())
    for (const fd of [h1, h2c, own]) {
      this.listeners.push(fd)
      this.ports.push(netLocalPort(fd))
    }
  }

  /** The bytes of `r`'s answer, written into `out`: a letter, or what the route read. */
  private read(r: HttpServerRequest): i32 {
    const out: u8[] = this.out
    out[0] = 112
    if (r.route === ROUTE_PARAM) {
      const start: i32 = r.paramStart(0)
      const end: i32 = r.paramEnd(0)
      const same: boolean = r.paramDecimal(0) === 1234 && !r.paramIs(0, "x")
      return same && end - start === r.param(0, out) ? end - start : 0
    }
    if (r.route === ROUTE_QUERY) {
      return r.hasQuery("q") ? r.query("q", out) : 0
    }
    return 1
  }

  /** `read`, for a request of the `HttpHandler`. */
  private readOwn(r: HttpRequest): i32 {
    const out: u8[] = this.out
    out[0] = 112
    if (r.route === ROUTE_PARAM) {
      const start: i32 = r.paramStart(0)
      const end: i32 = r.paramEnd(0)
      const same: boolean = r.paramDecimal(0) === 1234 && !r.paramIs(0, "x")
      return same && end - start === r.param(0, out) ? end - start : 0
    }
    if (r.route === ROUTE_QUERY) {
      return r.hasQuery("q") ? r.query("q", out) : 0
    }
    return 1
  }

  /** One turn of both loops, counted. `Arena.used()` is a place in the current chunk, so it falls when a call takes the next one. */
  step(): void {
    const before: i64 = Arena.used()
    const h: HttpServer = this.h
    h.wait(0)
    while (h.ready()) {
      const r: HttpServerRequest | null = h.take()
      if (r === null) {
        break
      }
      this.taken += 1
      const n: i32 = this.read(r)
      h.send(r, 200, this.text, this.out, 0, n < 0 ? 0 : n)
    }
    const { handler } = this
    handler.wait(0)
    let req: HttpRequest | null = handler.take()
    while (req !== null) {
      this.taken += 1
      const n: i32 = this.readOwn(req)
      handler.send(req, 200, this.text, this.out, 0, n < 0 ? 0 : n)
      req = handler.take()
    }
    const left: i64 = Arena.used() - before
    this.kept += left > 0 ? left : 0
  }
}

/** One keep-alive connection, over HTTP/1.1 or h2c. */
class Client {
  private rig: Rig
  private h2c: boolean
  private wire: Wire = new Wire()
  private fd: i32
  private stream: i32 = 1
  private buf: u8[] = new Array<u8>(65536)
  private log: FrameLog = new FrameLog()

  constructor(rig: Rig, port: i32, h2c: boolean) {
    this.rig = rig
    this.h2c = h2c
    const addr: u8[] = new Array<u8>(18)
    netAddress(addr, "127.0.0.1", port)
    this.fd = tcpConnect(addr)
    if (h2c) {
      this.wire.preface()
      this.wire.settings([], [])
      this.wire.settingsAck()
    }
  }

  /** Asks for `path` once: whether the answer is a 200 that ends in `body`. */
  ask(path: string, body: string): boolean {
    const until: i64 = monotonicNanos() + WAIT_NANOS
    const { rig } = this
    let out: u8[] = []
    if (this.h2c) {
      const pairs: string[] = [":method", "GET", ":scheme", "http", ":path", path, ":authority", "localhost"]
      this.wire.headers(n32(this.stream), pairs, H2_FLAG_END_STREAM)
      this.stream += 2
      out = this.wire.take()
    } else {
      out = httpFieldBytes(`GET ${path} HTTP/1.1\r\nHost: localhost\r\n\r\n`)
    }
    const { taken } = rig
    let sent: i32 = 0
    while (sent < toI32(out.length) && monotonicNanos() < until) {
      const n: i32 = netWrite(this.fd, out, sent, toI32(out.length) - sent)
      sent = n > 0 ? sent + n : sent
      rig.step()
    }
    let got: i32 = 0
    let quiet: i32 = 0
    while ((rig.taken === taken || got === 0 || quiet < 3) && monotonicNanos() < until) {
      rig.step()
      const n: i32 = netRead(this.fd, this.buf, got, toI32(this.buf.length) - got)
      got = n > 0 ? got + n : got
      quiet = n > 0 ? 0 : quiet + 1
    }
    if (!this.h2c) {
      const text: string = String.fromBytes(this.buf, 0, got)
      return text.startsWith("HTTP/1.1 200 ") && text.endsWith(`\r\n\r\n${body}`)
    }
    const { log } = this
    const before: i32 = toI32(log.frames.length)
    log.push(this.buf, 0, got)
    const text: string = log.frames.slice(before).join("\n")
    return text.includes(`HEADERS ${this.stream - 2} `) && text.includes(":status=200 ") && text.includes(body)
  }

  close(): void {
    netClose(this.fd)
  }
}

export const main = (): i32 => {
  const t = new Suite("what a request leaves in the arena")
  const rig = new Rig()
  const carriers: string[] = ["HTTP/1.1", "h2c", "HttpHandler"]
  const shapes: string[] = ["a plain route", "a route with a parameter", "a route that reads a query"]
  const paths: string[] = ["/plain", "/item/1234/x", "/find?a=1&q=found"]
  const bodies: string[] = ["p", "1234", "found"]
  for (let c: i32 = 0; c < toI32(carriers.length); c++) {
    const client = new Client(rig, rig.ports[c], c === 1)
    for (let s: i32 = 0; s < toI32(shapes.length); s++) {
      let right: i32 = 0
      for (let k: i32 = 0; k < WARM; k++) {
        right += client.ask(paths[s], bodies[s]) ? 1 : 0
      }
      const before: i64 = rig.kept
      for (let k: i32 = 0; k < RUNS; k++) {
        right += client.ask(paths[s], bodies[s]) ? 1 : 0
      }
      const kept: i64 = rig.kept - before
      t.eqI32(`${carriers[c]}, ${shapes[s]}: every request is answered`, right, WARM + RUNS)
      t.ok(`${carriers[c]}, ${shapes[s]}: and none of them leaves a byte`, kept === 0)
      if (kept !== 0) {
        console.log(`      ${RUNS} requests left ${kept} bytes`)
      }
    }
    client.close()
  }
  for (const fd of rig.listeners) {
    netClose(fd)
  }
  return t.done()
}
