// The HTTP APIs WP80 S9 took off the panic list, called directly from a
// strict module: `copyBytes`, `Router`, `HttpHandler`'s answer methods,
// `HttpBodyDecoder`, `httpAcceptEncoding`, `httpContentEncoding`,
// `httpSegments`, `Http1Parser.feed`, `http1WriteChunk` and `http1Chunk`.
// Each window is proved by a guard at its call, a constant meets its
// contract, and a broken answer call is `HANDLER_REFUSED` with its reason,
// so the default rule builds this with no flag (the `strict` marker). This
// fails if any of them is a panic site again.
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
import { ROUTER_MAX_STEPS, Router, RouterLimits, routerChecked } from "nish/net/router"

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

/** The answer methods, broken calls first, on a request a loopback client sent. */
const answer = (h: HttpHandler, r: HttpRequest): void => {
  const none: u8[][] = []
  console.log(`start 99: ${h.start(r, 99, none, none, 0)} ${h.whyRefused()}`)
  console.log(`sendJson: ${h.sendJson(r, 200)} ${h.whyRefused()}`)
  console.log(`field: ${h.field(r, ascii("x-a"), ascii("1"))}`)
  const body: u8[] = ascii("ok")
  if (toI32(body.length) >= 2) {
    console.log(`send: ${h.send(r, 200, ascii("text/plain"), body, 0, 2)}`)
  }
  console.log(`empty after: ${h.empty(r, 204)} ${h.whyRefused()}`)
  console.log(`problem after: ${h.problem(r, 400, "t", "d")}`)
  console.log(`refuse after: ${h.refuse(r)}`)
  const more: u8[] = ascii("x")
  if (toI32(more.length) >= 1) {
    console.log(`write after: ${h.write(r, more, 0, 1)}`)
  }
  console.log(`end after: ${h.end(r)}`)
  console.log(`sendFields after: ${h.sendFields(r, 200, none, none, body, 0, 0)}`)
}

export const main = (): i32 => {
  codec()
  const made: Result<Router, string> = routerChecked(new RouterLimits())
  if (!made.ok) {
    console.log(made.error)
    return 1
  }
  const router: Router = made.value
  const home: i32 = router.add("GET", "/")
  const step: i32 = router.step()
  if (home < 0 || step < 0 || step >= ROUTER_MAX_STEPS) {
    console.log(`no route ${home} or step ${step}`)
    return 1
  }
  console.log(`use: ${router.use(home, step)} ${router.use(home, 30)}`)
  console.log(`params: ${router.paramCount(home)}`)
  const listener: i32 = tcpListen("127.0.0.1", 0, 16)
  const opened: Result<HttpHandler, string> = openHttpHandler(new HandlerLimits(), listener, router)
  if (!opened.ok) {
    console.log(opened.error)
    return 1
  }
  const h: HttpHandler = opened.value
  const addr: u8[] = new Array<u8>(18)
  netAddress(addr, "127.0.0.1", netLocalPort(listener))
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
  const r: HttpRequest | null = h.next()
  if (r === null) {
    console.log("no request")
    return 1
  }
  answer(h, r)
  return 0
}
