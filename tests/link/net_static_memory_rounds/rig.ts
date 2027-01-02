// The server half of `net_static_memory_rounds`: an `HttpServer` with an
// HTTP/1.1 and an h2c listener, and beside it an `HttpHandler`, each taking
// the same routes. One sends a file, one a body the program writes piece
// by piece, one the same body without ever ending it, and one never answers.
import { netClose, netLocalPort, tcpListen } from "nish:net"
import { HANDLER_REFUSED, HandlerLimits, HttpHandler, HttpRequest } from "nish/net/handler"
import { httpFieldBytes } from "nish/net/http-fields"
import { HttpServer, HttpServerLimits, HttpServerRequest } from "nish/net/http-server"
import { Http1Config } from "nish/net/http1-server"
import { Http2Config } from "nish/net/http2"
import { Router, RouterLimits } from "nish/net/router"
import { STATIC_NOT_FOUND, StaticFiles, StaticLimits } from "nish/net/static"

/** The directory the program writes and serves, relative to the repository root the suite runs it from. */
export const WWW: string = "build/link/net_static_memory_rounds/www"

/** The size of every body but those of `full.ts`, sent from the file or written by the program. */
export const SIZE: i32 = 16000000

/** One write of the file, which repeats from each to the next. */
export const FILE_BLOCK: i32 = 1000000

/** Byte `at` of the file: a letter, where the bodies the program writes are all zero bytes. */
export const fileByte = (at: i32): i32 => 97 + ((at % FILE_BLOCK) % 26)

/** What `maxWaitingBytes` allows beyond one body, so no request here is refused for it. */
const SPARE: i64 = 1000000

/** `idleTimeout` where it must not end a case. */
export const LONG_MS: i32 = 60000

/** How many bytes the program writes at a time, always from the same array. */
const PIECE: i32 = 65536

/** The routes, as `Router.add` numbers them. */
const ROUTE_FILE: i32 = 0
const ROUTE_MADE: i32 = 1
const ROUTE_OPEN: i32 = 2
const ROUTE_POSTED: i32 = 4

/** The most connections of one listener, and requests of the `HttpServer`: more than any case holds at once. */
const ROOM: i32 = 64

/** The routes, in the order the constants above number them: a file is also posted to, which `StaticFiles` refuses. */
const router = (): Router => {
  const routes = new Router(new RouterLimits())
  routes.add("GET", "/static/*")
  routes.add("GET", "/made")
  routes.add("GET", "/open")
  routes.add("GET", "/hold")
  routes.add("POST", "/static/*")
  return routes
}

/** Both servers, their listeners, and the program answering them. */
export class RoundRig {
  /** The size of the bodies the program writes, and of the largest file asked for. */
  size: i32
  h: HttpServer
  handler: HttpHandler
  files: StaticFiles
  listeners: i32[] = []
  h1Port: i32 = 0
  h2cPort: i32 = 0
  handlerPort: i32 = 0
  /** How many requests were taken, answered or not. */
  taken: i32 = 0
  /** How many arena bytes the calls into `files` have left allocated. */
  kept: i64 = 0
  /** Whether the handler's files go out through `tryServeHandler`, or `serveHandler`. */
  trying: boolean = true
  /** How long a step waits for a client with nothing to say. */
  waitMs: i32 = 1
  /** How many pieces of a body the `HttpHandler` refused: bytes its last response left on a request count against the next one's `content-length`. */
  refused: i32 = 0
  /** The last request of `HttpServer`'s the program wrote a body to. */
  private last: HttpServerRequest | null = null
  private names: u8[][] = [httpFieldBytes("content-type")]
  private values: u8[][] = [httpFieldBytes("text/plain")]
  private piece: u8[] = new Array<u8>(PIECE)

  /** `idleMs` is every carrier's timeout for a client that takes nothing, and `size` the size of a body. */
  constructor(idleMs: i32, size: i32) {
    this.size = size
    const limits = new HttpServerLimits()
    limits.requests = ROOM
    limits.idleTimeout = idleMs
    this.h = new HttpServer(limits, router())
    const config = new Http1Config()
    config.idleTimeout = idleMs
    const h1: i32 = tcpListen("127.0.0.1", 0, 16)
    this.h.listenHttp1(h1, config, ROOM)
    this.h1Port = netLocalPort(h1)
    const h2c: i32 = tcpListen("127.0.0.1", 0, 16)
    this.h.listenH2c(h2c, new Http2Config(), ROOM)
    this.h2cPort = netLocalPort(h2c)
    const own: i32 = tcpListen("127.0.0.1", 0, 16)
    this.handlerPort = netLocalPort(own)
    const handlerLimits = new HandlerLimits()
    handlerLimits.slots = ROOM
    handlerLimits.http.idleTimeout = idleMs
    this.handler = new HttpHandler(handlerLimits, own, router())
    const directory = new StaticLimits()
    directory.maxWaitingBytes = toI64(size) + SPARE
    this.files = new StaticFiles(WWW, directory)
    this.listeners.push(h1)
    this.listeners.push(h2c)
    this.listeners.push(own)
  }

  /** Writes `size` bytes to `r` from one array, and ends it unless the route leaves it open. */
  private make(r: HttpServerRequest): void {
    const h: HttpServer = this.h
    h.start(r, 200, this.names, this.values, this.size)
    for (let left: i32 = this.size; left > 0; left -= PIECE) {
      h.write(r, this.piece, 0, left < PIECE ? left : PIECE)
    }
    this.last = r
    if (r.route === ROUTE_MADE) {
      h.end(r)
    }
  }

  /** `make`, for a request of the `HttpHandler`. */
  private makeOwn(r: HttpRequest): void {
    const handler: HttpHandler = this.handler
    handler.start(r, 200, this.names, this.values, this.size)
    for (let left: i32 = this.size; left > 0; left -= PIECE) {
      if (handler.write(r, this.piece, 0, left < PIECE ? left : PIECE) === HANDLER_REFUSED) {
        this.refused += 1
      }
    }
    if (r.route === ROUTE_MADE) {
      handler.end(r)
    }
  }

  /**
   * Adds what a call left since `Arena.mark()` was `mark` and `Arena.used()`
   * was `used`. The address moves whenever anything stays. `used` is a place
   * in the current chunk, so it falls when a call takes the next one, and
   * then everything in the new chunk counts.
   */
  private count(mark: i64, used: i64): void {
    if (Arena.mark() !== mark) {
      const now: i64 = Arena.used()
      this.kept += now > used ? now - used : now
    }
  }

  /** One turn of both loops, and what its route says for every request either took. */
  step(): void {
    const h: HttpServer = this.h
    h.wait(this.waitMs)
    while (h.ready()) {
      const r: HttpServerRequest | null = h.take()
      if (r === null) {
        break
      }
      this.taken += 1
      if (r.route === ROUTE_FILE || r.route === ROUTE_POSTED) {
        const mark: i64 = Arena.mark()
        const used: i64 = Arena.used()
        const start: i32 = r.paramStart(0)
        const end: i32 = r.paramEnd(0)
        const served: i32 = this.files.serve(h, r, start, end)
        this.count(mark, used)
        if (served === STATIC_NOT_FOUND) {
          h.start(r, 404, this.names, this.values, 0)
          h.end(r)
        }
      } else if (r.route === ROUTE_MADE || r.route === ROUTE_OPEN) {
        this.make(r)
      }
    }
    const handler: HttpHandler = this.handler
    handler.wait(0)
    let req: HttpRequest | null = handler.take()
    while (req !== null) {
      this.taken += 1
      if (req.route === ROUTE_FILE || req.route === ROUTE_POSTED) {
        const mark: i64 = Arena.mark()
        const used: i64 = Arena.used()
        const start: i32 = req.paramStart(0)
        const end: i32 = req.paramEnd(0)
        const served: i32 = this.trying
          ? this.files.tryServeHandler(handler, req, start, end).unwrapOr(HANDLER_REFUSED)
          : this.files.serveHandler(handler, req, start, end)
        this.count(mark, used)
        if (served === STATIC_NOT_FOUND) {
          handler.start(req, 404, this.names, this.values, 0)
          handler.end(req)
        }
      } else if (req.route === ROUTE_MADE || req.route === ROUTE_OPEN) {
        this.makeOwn(req)
      }
      req = handler.take()
    }
  }

  /** Whether the server behind `port` has given up on the last response the program wrote: over h2c its stream may go first, and elsewhere its connection. */
  over(port: i32): boolean {
    if (port === this.handlerPort) {
      return this.handler.connections() === 0
    }
    const last: HttpServerRequest | null = this.last
    return last !== null && last.hung
  }

  /** The port of the `c`th carrier: HTTP/1.1 and h2c on `HttpServer`, then the `HttpHandler`. */
  port(c: i32): i32 {
    return c === 0 ? this.h1Port : c === 1 ? this.h2cPort : this.handlerPort
  }

  /** Closes the listeners, which are the program's. */
  unlisten(): void {
    for (const fd of this.listeners) {
      netClose(fd)
    }
  }
}
