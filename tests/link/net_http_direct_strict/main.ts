// The HTTP APIs WP80 S9 took off the panic list, called directly from a
// strict module: `copyBytes`, `Router`, `HttpHandler`'s answer methods and
// their `try*` twins, `HttpBodyDecoder`, `httpAcceptEncoding`,
// `httpContentEncoding`, `httpSegments`, `Http1Parser.feed`,
// `http1WriteChunk` and `http1Chunk`. Each window is proved by a guard at its
// call, a constant meets its contract, and a broken answer call is
// `HANDLER_REFUSED` with its reason, so the default rule builds this with no
// flag (the `strict` marker). This fails if any of them is a panic site
// again. It also pins the answers that replaced panics: `field` past
// `HANDLER_MAX_ADDED` and on a request no longer held (a second request,
// answered with no field added) answers false, and
// `Router.paramCount` and `Router.use` on a refused route's handle, or on
// another router's, answer -1 and false; dropping any of those guards changes the output.
// `HttpRequest`'s parameter reads answer an absent parameter (S12), and its
// `tryParamStart` and `tryValueEnd` an `Err`, for an index the request lacks.
// `HttpCompressor` is called from `net_http_compressor_direct` instead: its
// constructor and `compress` still reach `std/compress` panic sites.
import { copyBytes } from "nish/bytes"
import { netAddress, netLocalPort, netWrite, tcpConnect, tcpListen } from "nish:net"
import { HandlerLimits, HttpHandler, HttpRequest, openHttpHandler } from "nish/net/handler"
import {
  HTTP_CODING_GZIP,
  HttpBodyDecoder,
  httpAcceptEncoding,
  httpContentEncoding,
  httpSegments,
} from "nish/net/http-compress"
import { Http1Parser, http1Chunk, http1WriteChunk } from "nish/net/http1-codec"
import { ROUTER_MAX_STEPS, RouteHandle, Router, RouterLimits, routerChecked } from "nish/net/router"

/** The bytes of `s`, one per character; `s` is ASCII. */
const ascii = (s: string): u8[] => {
  const out: u8[] = new Array<u8>(s.length)
  for (let i: i32 = 0; i < toI32(out.length) && i < s.length; i++) {
    out[i] = toU8(s.charCodeAt(i))
  }
  return out
}

/** The pure functions: each guard proves the one call after it. */
const codec = (): void => {
  const a: u8[] = ascii("gzip")
  const b: u8[] = new Array<u8>(4)
  if (toI32(a.length) >= 4 && toI32(b.length) >= 4) {
    copyBytes(b, 0, a, 0, 4)
  }
  console.log(`copied: ${b[0]}`)
  const accept: u8[] = ascii("gzip")
  if (toI32(accept.length) >= 4) {
    console.log(`accept: ${httpAcceptEncoding(accept, 0, 4, 3)}`)
  }
  const content: u8[] = ascii("gzip")
  if (toI32(content.length) >= 4) {
    console.log(`content: ${httpContentEncoding(content, 0, 4)}`)
  }
  console.log(`segments: ${httpSegments(1000, 100)}`)
  const decoder = new HttpBodyDecoder(4096)
  const garbage: u8[] = new Array<u8>(10)
  if (toI32(garbage.length) >= 10) {
    console.log(`decode: ${decoder.decode(HTTP_CODING_GZIP, garbage, 0, 10)}`)
  }
  const parser = new Http1Parser(1024, 8192, 32, 65536)
  const head: u8[] = ascii("GET / HTTP/1.1\r\n")
  if (toI32(head.length) >= 16) {
    parser.feed(head, 0, 16)
  }
  const out: u8[] = new Array<u8>(64)
  const chunk: u8[] = ascii("abcd")
  if (toI32(chunk.length) >= 4) {
    console.log(`write chunk: ${http1WriteChunk(out, 0, chunk, 0, 4)}`)
  }
  const framed: u8[] = ascii("abcd")
  if (toI32(framed.length) >= 4) {
    console.log(`chunk: ${http1Chunk(framed, 0, 4).length}`)
  }
}

/** A `try*` answer as one word: its value, or its error. */
const shown = (r: Result<i32, string>): string => {
  if (r.ok) {
    return `ok ${r.value}`
  }
  return `err ${r.error}`
}

/** The answer methods, broken calls first, on a request a loopback client sent. */
const answer = (h: HttpHandler, r: HttpRequest): void => {
  const none: u8[][] = []
  console.log(`start 99: ${h.start(r, 99, none, none, 0)} ${h.whyRefused()}`)
  console.log(`tryStart 99: ${shown(h.tryStart(r, 99, none, none, 0))}`)
  console.log(`sendJson: ${h.sendJson(r, 200)} ${h.whyRefused()}`)
  console.log(`trySendJson: ${shown(h.trySendJson(r, 200))}`)
  let added: i32 = 0
  for (let i: i32 = 0; i < 16; i++) {
    if (h.field(r, ascii("x-a"), ascii("1"))) {
      added++
    }
  }
  console.log(`fields: ${added} then ${h.field(r, ascii("x-b"), ascii("2"))}`)
  const body: u8[] = ascii("ok")
  if (toI32(body.length) >= 2) {
    console.log(`trySend: ${shown(h.trySend(r, 200, ascii("text/plain"), body, 0, 2))}`)
  }
  console.log(`field after: ${h.field(r, ascii("x-c"), ascii("3"))}`)
  console.log(`empty after: ${h.empty(r, 204)} ${h.whyRefused()}`)
  console.log(`tryEmpty after: ${shown(h.tryEmpty(r, 204))}`)
  console.log(`problem after: ${h.problem(r, 400, "t", "d")} ${shown(h.tryProblem(r, 400, "t", "d"))}`)
  console.log(`refuse after: ${h.refuse(r)} ${shown(h.tryRefuse(r))}`)
  console.log(`tryStart after: ${shown(h.tryStart(r, 200, none, none, 0))}`)
  const more: u8[] = ascii("x")
  if (toI32(more.length) >= 1) {
    console.log(`write after: ${h.write(r, more, 0, 1)} ${shown(h.tryWrite(r, more, 0, 1))}`)
  }
  console.log(`end after: ${h.end(r)} ${shown(h.tryEnd(r))}`)
  console.log(`sendFields after: ${h.sendFields(r, 200, none, none, body, 0, 0)}`)
  console.log(`trySendFields after: ${shown(h.trySendFields(r, 200, none, none, body, 0, 0))}`)
  console.log(`send after: ${h.send(r, 200, ascii("text/plain"), body, 0, 0)}`)
}

/** A request a fresh loopback client sends to `addr`, once `h` takes it. */
const taken = (h: HttpHandler, addr: u8[]): HttpRequest | null => {
  const fd: i32 = tcpConnect(addr)
  const request: u8[] = ascii("GET / HTTP/1.1\r\nHost: localhost\r\n\r\n")
  let sent: boolean = false
  for (let turn: i32 = 0; turn < 2000 && !h.ready(); turn++) {
    // 35 bytes to a fresh loopback socket go in one write.
    if (fd >= 0 && !sent) {
      sent = netWrite(fd, request, 0, toI32(request.length)) > 0
    }
    h.wait(5)
  }
  return h.take()
}

export const main = (): i32 => {
  codec()
  const made: Result<Router, string> = routerChecked(new RouterLimits())
  if (!made.ok) {
    console.log(made.error)
    return 1
  }
  const router: Router = made.value
  const home: RouteHandle = router.addRoute("GET", "/")
  const step: i32 = router.step()
  if (home.id < 0 || step < 0 || step >= ROUTER_MAX_STEPS) {
    console.log(`no route ${home.id} or step ${step}`)
    return 1
  }
  console.log(`use: ${router.use(home, step)} ${router.use(home, 30)}`)
  console.log(`params: ${router.paramCount(home)}`)
  // A second "GET /" is refused, so its handle holds a refusal code, not an
  // index; only `Router` makes handles, so that is the one off the table.
  const refused: RouteHandle = router.addRoute("GET", "/")
  console.log(`refused route: ${refused.id < 0} ${router.paramCount(refused)} ${router.use(refused, step)}`)
  const otherMade: Result<Router, string> = routerChecked(new RouterLimits())
  if (!otherMade.ok) {
    return 1
  }
  const foreign: RouteHandle = otherMade.value.addRoute("GET", "/")
  console.log(`another router's: ${router.paramCount(foreign)} ${router.use(foreign, step)}`)
  const listener: i32 = tcpListen("127.0.0.1", 0, 16)
  const opened: Result<HttpHandler, string> = openHttpHandler(new HandlerLimits(), listener, router)
  if (!opened.ok) {
    console.log(opened.error)
    return 1
  }
  const h: HttpHandler = opened.value
  const addr: u8[] = new Array<u8>(18)
  netAddress(addr, "127.0.0.1", netLocalPort(listener))
  const r: HttpRequest | null = taken(h, addr)
  if (r === null) {
    console.log("no request")
    return 1
  }
  // The request reads WP80 S12 took off the panic list: the route has no
  // parameter 0, and `Host` is the one field the client sent.
  const out: u8[] = new Array<u8>(8)
  console.log(`param 0: ${r.paramIs(0, "")} ${r.param(0, out)} ${r.paramDecimal(0)} ${shown(r.tryParamStart(0))}`)
  console.log(`host: ${shown(r.tryValueStart(r.header("host")))} ${shown(r.tryValueEnd(99))}`)
  answer(h, r)
  // A second request, answered with no field added: its `added` is 0, so
  // only the not-held guard makes the field after its answer false.
  const second: HttpRequest | null = taken(h, addr)
  if (second === null) {
    console.log("no second request")
    return 1
  }
  const none: u8[] = []
  console.log(`second trySend: ${shown(h.trySend(second, 200, ascii("text/plain"), none, 0, 0))}`)
  console.log(`answered field: ${h.field(second, ascii("x-d"), ascii("4"))}`)
  return 0
}
