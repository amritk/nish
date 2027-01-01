// The server half of `net_static_slow_reader`: an `HttpServer` with an
// HTTP/1.1 and an h2c listener, and beside it an `HttpHandler`, both serving
// one directory through one `StaticFiles`.
import { netClose, netLocalPort, tcpListen } from "nish:net"
import { HandlerLimits, HttpHandler, HttpRequest } from "nish/net/handler"
import { HttpServer, HttpServerLimits, HttpServerRequest } from "nish/net/http-server"
import { Http1Config } from "nish/net/http1-server"
import { Http2Config } from "nish/net/http2"
import { Router, RouterLimits } from "nish/net/router"
import { STATIC_NOT_FOUND, StaticFiles, StaticLimits } from "nish/net/static"

/** The directory the program writes and serves, relative to the repository root the suite runs it from. */
export const WWW: string = "build/link/net_static_slow_reader/www"

/** `GET /static/*`, the one route both servers take. */
const router = (): Router => {
  const routes = new Router(new RouterLimits())
  routes.add("GET", "/static/*")
  return routes
}

/** Both servers, their listeners, and the program answering them. */
export class SlowRig {
  h: HttpServer
  handler: HttpHandler
  files: StaticFiles
  listeners: i32[] = []
  h1Port: i32 = 0
  h2cPort: i32 = 0
  handlerPort: i32 = 0
  /** How many requests were answered from the directory. */
  served: i32 = 0

  /** `idleMs` is every carrier's timeout for a client that takes nothing, `waiting` the directory's `maxWaitingBytes`, `cached` its `maxCachedBytes`. */
  constructor(idleMs: i32, waiting: i64, cached: i32) {
    const limits = new HttpServerLimits()
    limits.requests = 16
    limits.idleTimeout = idleMs
    this.h = new HttpServer(limits, router())
    const config = new Http1Config()
    config.idleTimeout = idleMs
    const h1: i32 = tcpListen("127.0.0.1", 0, 16)
    this.h.listenHttp1(h1, config, 8)
    this.h1Port = netLocalPort(h1)
    const h2c: i32 = tcpListen("127.0.0.1", 0, 16)
    this.h.listenH2c(h2c, new Http2Config(), 8)
    this.h2cPort = netLocalPort(h2c)
    const own: i32 = tcpListen("127.0.0.1", 0, 16)
    this.handlerPort = netLocalPort(own)
    const handlerLimits = new HandlerLimits()
    handlerLimits.slots = 8
    handlerLimits.http.idleTimeout = idleMs
    this.handler = new HttpHandler(handlerLimits, own, router())
    const directory = new StaticLimits()
    directory.maxWaitingBytes = waiting
    directory.maxCachedBytes = cached
    this.files = new StaticFiles(WWW, directory)
    this.listeners.push(h1)
    this.listeners.push(h2c)
    this.listeners.push(own)
  }

  /** One turn of both loops, and an answer to every request either took. */
  step(): void {
    const h: HttpServer = this.h
    h.wait(1)
    while (h.ready()) {
      const r: HttpServerRequest | null = h.take()
      if (r === null) {
        break
      }
      const start: Result<i32, string> = r.tryParamStart(0)
      const end: Result<i32, string> = r.tryParamEnd(0)
      if (start.isErr() || end.isErr() || this.files.serve(h, r, start.value, end.value) === STATIC_NOT_FOUND) {
        h.refuse(r)
      } else {
        this.served += 1
      }
    }
    const handler: HttpHandler = this.handler
    handler.wait(0)
    let req: HttpRequest | null = handler.take()
    while (req !== null) {
      const start: Result<i32, string> = req.tryParamStart(0)
      const end: Result<i32, string> = req.tryParamEnd(0)
      if (start.isErr() || end.isErr()) {
        handler.refuse(req)
      } else {
        const served: Result<i32, string> = this.files.tryServeHandler(handler, req, start.value, end.value)
        if (served.isErr() || served.value === STATIC_NOT_FOUND) {
          handler.refuse(req)
        } else {
          this.served += 1
        }
      }
      req = handler.take()
    }
  }

  /** How many body bytes the server behind `port` counts as waiting. */
  held(port: i32): i64 {
    return port === this.handlerPort ? this.handler.heldBytes() : this.h.heldBytes()
  }

  /** Closes the listeners, which are the program's. */
  unlisten(): void {
    for (const fd of this.listeners) {
      netClose(fd)
    }
  }
}
