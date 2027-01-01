// What a request leaves in the arena once it is answered, on `HttpServer` over
// HTTP/1.1 and h2c and on `HttpHandler`, for each shape of route: a plain path,
// one with a parameter, one that reads a query, one that reads a header field,
// and the answers the user guide
// writes: JSON from a parameter, a problem, a number as text, and a path no
// route takes. The count covers all of the server's part: the wait, the request
// it takes, every accessor the route calls, and the answer. A server runs for
// months, so the only right number is none: one byte a request is a leak that
// no connection's end gives back.
//
// `RUNS` is well past the first requests, which make the arrays later ones use.
import { netAddress, netClose, netLocalPort, netRead, netWrite, tcpConnect, tcpListen } from "nish:net"
import { putDecimalI32, tryCopyBytes } from "nish/bytes"
import { HandlerLimits, HttpHandler, HttpRequest } from "nish/net/handler"
import { httpFieldBytes } from "nish/net/http-fields"
import { HttpServer, HttpServerLimits, HttpServerRequest } from "nish/net/http-server"
import { Http1Config } from "nish/net/http1-server"
import { Http2Config } from "nish/net/http2"
import { H2_FLAG_END_STREAM } from "nish/net/http2-frame"
import { ROUTER_NOT_FOUND, Router, RouterLimits } from "nish/net/router"
import { Suite } from "nish/testing"
import { FrameLog, Wire } from "../net_http2/peer"
import { n32 } from "../net_quic_frame/typed"

/** The routes, as `Router.add` numbers them. */
const ROUTE_PLAIN: i32 = 0
const ROUTE_PARAM: i32 = 1
const ROUTE_QUERY: i32 = 2
const ROUTE_USER: i32 = 3
const ROUTE_COUNT: i32 = 4
const ROUTE_FIELD: i32 = 5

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
  routes.add("GET", "/users/:id")
  routes.add("GET", "/count")
  routes.add("GET", "/field")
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
      const none: boolean = r.paramStart(1) === -1 && r.paramEnd(1) === -1
      const same: boolean = none && r.paramDecimal(0) === 1234 && !r.paramIs(0, "x")
      return same && end - start === r.param(0, out) ? end - start : 0
    }
    if (r.route === ROUTE_QUERY) {
      return r.hasQuery("q") ? r.query("q", out) : 0
    }
    if (r.route === ROUTE_FIELD) {
      const field: i32 = r.header("x-tag")
      const start: i32 = r.valueStart(field)
      const end: i32 = r.valueEnd(field)
      const none: boolean = r.valueStart(-1) === -1 && r.valueEnd(-1) === -1 && r.valueStart(99) === -1 && r.valueEnd(99) === -1
      return none && start >= 0 && tryCopyBytes(out, 0, r.head, start, end - start) ? end - start : 0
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
      const none: boolean = r.paramStart(1) === -1 && r.paramEnd(1) === -1
      const same: boolean = none && r.paramDecimal(0) === 1234 && !r.paramIs(0, "x")
      return same && end - start === r.param(0, out) ? end - start : 0
    }
    if (r.route === ROUTE_QUERY) {
      return r.hasQuery("q") ? r.query("q", out) : 0
    }
    if (r.route === ROUTE_FIELD) {
      const field: i32 = r.header("x-tag")
      const start: i32 = r.valueStart(field)
      const end: i32 = r.valueEnd(field)
      const none: boolean = r.valueStart(-1) === -1 && r.valueEnd(-1) === -1 && r.valueStart(99) === -1 && r.valueEnd(99) === -1
      return none && start >= 0 && tryCopyBytes(out, 0, r.head, start, end - start) ? end - start : 0
    }
    return 1
  }

  /** Answers `r` the way the guide's server does. */
  private answer(r: HttpServerRequest): void {
    const { h, out, text } = this
    switch (r.route) {
      case ROUTE_USER: {
        const id: i32 = r.paramDecimal(0)
        if (id < 0) {
          h.problem(r, 400, "Bad Request", "the id is a number")
          return
        }
        const w = h.json()
        w.beginObject()
        w.key("id")
        w.i32(id)
        w.endObject()
        h.sendJson(r, 200)
        return
      }
      case ROUTE_COUNT:
        h.send(r, 200, text, out, 0, putDecimalI32(out, 0, this.taken < 0 ? -1 : 1234567890))
        return
      case ROUTER_NOT_FOUND:
        h.refuse(r)
        return
      default: {
        const n: i32 = this.read(r)
        h.send(r, 200, text, out, 0, n < 0 ? 0 : n)
      }
    }
  }

  /** `answer`, for a request of the `HttpHandler`. */
  private answerOwn(r: HttpRequest): void {
    const { handler, out, text } = this
    switch (r.route) {
      case ROUTE_USER: {
        const id: i32 = r.paramDecimal(0)
        if (id < 0) {
          handler.problem(r, 400, "Bad Request", "the id is a number")
          return
        }
        const w = handler.json()
        w.beginObject()
        w.key("id")
        w.i32(id)
        w.endObject()
        handler.sendJson(r, 200)
        return
      }
      case ROUTE_COUNT:
        handler.send(r, 200, text, out, 0, putDecimalI32(out, 0, this.taken < 0 ? -1 : 1234567890))
        return
      case ROUTER_NOT_FOUND:
        handler.refuse(r)
        return
      default: {
        const n: i32 = this.readOwn(r)
        handler.send(r, 200, text, out, 0, n < 0 ? 0 : n)
      }
    }
  }

  /** One turn of both loops, counted. `Arena.mark()` moves whenever anything stays; `Arena.used()` is a place in the current chunk, so it falls when a call takes the next one, and then everything in the new chunk counts. */
  step(): void {
    const mark: i64 = Arena.mark()
    const before: i64 = Arena.used()
    const h: HttpServer = this.h
    h.wait(0)
    while (h.ready()) {
      const r: HttpServerRequest | null = h.take()
      if (r === null) {
        break
      }
      this.taken += 1
      this.answer(r)
    }
    const { handler } = this
    handler.wait(0)
    let req: HttpRequest | null = handler.take()
    while (req !== null) {
      this.taken += 1
      this.answerOwn(req)
      req = handler.take()
    }
    if (Arena.mark() !== mark) {
      const now: i64 = Arena.used()
      this.kept += now > before ? now - before : now
    }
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
      // Room for every body of the run: the connection's window starts at 65,535 bytes.
      this.wire.windowUpdate(n32(0), n32(16000000))
    }
  }

  /** Asks for `path` once: whether the answer has `status` and ends in `body`. */
  ask(path: string, status: i32, body: string): boolean {
    const until: i64 = monotonicNanos() + WAIT_NANOS
    const { rig } = this
    let out: u8[] = []
    if (this.h2c) {
      const pairs: string[] = [":method", "GET", ":scheme", "http", ":path", path, ":authority", "localhost", "x-tag", "blue"]
      this.wire.headers(n32(this.stream), pairs, H2_FLAG_END_STREAM)
      this.stream += 2
      out = this.wire.take()
    } else {
      out = httpFieldBytes(`GET ${path} HTTP/1.1\r\nHost: localhost\r\nX-Tag: blue\r\n\r\n`)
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
    // Either carrier's answer ends in its body: an h2c `DATA` frame has no padding here.
    const tail: i32 = toI32(body.length)
    if (got < tail || String.fromBytes(this.buf, got - tail, got) !== body) {
      return false
    }
    if (!this.h2c) {
      return String.fromBytes(this.buf, 0, got).startsWith(`HTTP/1.1 ${status} `)
    }
    const { log } = this
    const before: i32 = toI32(log.frames.length)
    log.push(this.buf, 0, got)
    const text: string = log.frames.slice(before).join("\n")
    return text.includes(`HEADERS ${this.stream - 2} `) && text.includes(`:status=${status} `)
  }

  close(): void {
    netClose(this.fd)
  }
}

export const main = (): i32 => {
  const t = new Suite("what a request leaves in the arena")
  const rig = new Rig()
  const carriers: string[] = ["HTTP/1.1", "h2c", "HttpHandler"]
  const shapes: string[] = [
    "a plain route",
    "a route with a parameter",
    "a route that reads a query",
    "a route that reads a field",
    "JSON from a parameter",
    "a problem",
    "a number as text",
    "a path no route takes",
  ]
  const paths: string[] = [
    "/plain",
    "/item/1234/x",
    "/find?a=1&q=found",
    "/field",
    "/users/1234",
    "/users/me",
    "/count",
    "/nowhere",
  ]
  const statuses: i32[] = [200, 200, 200, 200, 200, 400, 200, 404]
  const bodies: string[] = [
    "p",
    "1234",
    "found",
    "blue",
    '{"id":1234}',
    '"detail":"the id is a number"}',
    "1234567890",
    "}",
  ]
  for (let c: i32 = 0; c < toI32(carriers.length); c++) {
    const client = new Client(rig, rig.ports[c], c === 1)
    for (let s: i32 = 0; s < toI32(shapes.length); s++) {
      let right: i32 = 0
      for (let k: i32 = 0; k < WARM; k++) {
        right += client.ask(paths[s], statuses[s], bodies[s]) ? 1 : 0
      }
      const before: i64 = rig.kept
      for (let k: i32 = 0; k < RUNS; k++) {
        right += client.ask(paths[s], statuses[s], bodies[s]) ? 1 : 0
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
