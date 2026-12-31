// `nish/net/handler` decodes a `gzip` or `deflate` request body under
// `HandlerLimits.maxDecoded` before the program takes it, over loopback.
//
//   - A gzip, x-gzip or deflate body reaches the program decoded, byte for
//     byte, with `decodedFrom` naming its coding.
//   - A gzip or deflate body of exactly `maxDecoded` bytes decoded is taken;
//     one byte more is answered 413 by the handler, and so is a bomb, 4 MiB of zeros in about
//     4 KiB, under a 64 KiB cap: the program never takes either, and the
//     connection serves the next request.
//   - A gzip body whose CRC is wrong, a zlib body cut short, and a raw deflate
//     body with no zlib wrapper are answered 400.
//   - Under `maxDecoded` 0 a deflate body reaches the program as it arrived.
//   - An unknown coding, or two stacked, reach the program as they arrived.
//   - Two gzip members back to back decode to both, and the cap counts them
//     together; an empty body named gzip is taken empty, as identity.
//   - The body is decoded before the program answers the router's refusal: a
//     gzip body on a path no route takes reaches `refuse` decoded, and a bomb
//     there is answered 413 rather than 404.
//   - A body parked behind an answer its peer has not read is taken decoded
//     once the peer reads.
//   - Bombs sent over a warm connection, on a route and on a path no route
//     takes, leave `Arena.used()` flat.
import { DEFLATE_DEFAULT, compressBound } from "nish/compress/deflate"
import { gzipCompress } from "nish/compress/gzip"
import { zlibCompress } from "nish/compress/zlib"
import { HandlerLimits, HttpHandler, HttpRequest } from "nish/net/handler"
import { HTTP_CODING_DEFLATE, HTTP_CODING_GZIP, HTTP_CODING_IDENTITY } from "nish/net/http-compress"
import { Router, RouterLimits } from "nish/net/router"
import {
  connectResult,
  netAddress,
  netClose,
  netLocalPort,
  netRead,
  netWrite,
  pollAdd,
  pollCreate,
  pollRemove,
  pollWait,
  tcpConnect,
  tcpListen,
} from "nish:net"
import { Suite } from "nish/testing"
import { ascii, join, ZERO } from "../net_tls_record_common/bytes"

const FIVE_SECONDS: i64 = 5000000000
/** The decoded-body cap the server runs with. */
const CAP: i32 = 65536
/** What the bomb inflates to: 64 times the cap. */
const BOMB: i32 = 4194304
/** The route `GET /big`, and its answer's length: more than loopback's socket buffers hold. */
const BIG: i32 = 1
const BIG_LENGTH: i32 = 8388608

/** The server half: a handler with one route that answers how long the body was. */
class App {
  h: HttpHandler
  text: u8[]
  ok: u8[]
  big: u8[]
  /** The bytes the next request's body should be. */
  expect: u8[]
  port: i32 = 0
  /** How many `GET /big` the program has answered. */
  bigCount: i32 = 0
  /** How many requests the router refused that the program took, and answered with `refuse`. */
  refused: i32 = 0
  /** How many requests the program has taken. */
  taken: i32 = 0
  /** The last request's decoded length, its coding, and its body's first byte. */
  length: i32 = -1
  coding: i32 = -9
  first: i32 = -1
  /** Whether the last request's body was `expect`. */
  matched: boolean = false

  constructor(cap: i32) {
    const router = new Router(new RouterLimits())
    router.add("POST", "/")
    router.add("GET", "/big")
    const limits = new HandlerLimits()
    limits.slots = 4
    limits.maxDecoded = cap
    const listener: i32 = tcpListen("127.0.0.1", 0, 16)
    this.port = netLocalPort(listener)
    this.h = new HttpHandler(limits, listener, router)
    this.text = ascii("text/plain")
    this.ok = ascii("ok")
    this.big = new Array<u8>(BIG_LENGTH)
    this.expect = []
  }

  turn(): void {
    this.h.wait(toI32(1))
    let req: HttpRequest | null = this.h.take()
    while (req !== null) {
      if (req.route === BIG) {
        this.bigCount += 1
        this.h.send(req, 200, this.text, this.big, ZERO, BIG_LENGTH)
        req = this.h.take()
        continue
      }
      if (req.route < 0) {
        this.refused += 1
        this.coding = req.decodedFrom
        this.h.refuse(req)
        req = this.h.take()
        continue
      }
      this.taken += 1
      this.length = req.bodyLength
      this.coding = req.decodedFrom
      this.first = req.bodyLength > 0 ? toI32(req.body[0]) : -1
      this.matched = req.bodyLength === toI32(this.expect.length) && req.bodyLength <= toI32(req.body.length)
      for (let k: i32 = 0; this.matched && k < req.bodyLength && k < toI32(this.expect.length); k++) {
        this.matched = req.body[k] === this.expect[k]
      }
      this.h.send(req, 200, this.text, this.ok, ZERO, toI32(this.ok.length))
      req = this.h.take()
    }
  }
}

class Client {
  fd: i32 = -1
  buf: u8[]
  length: i32 = 0
  status: i32 = 0
  responseLength: i32 = 0
  closed: boolean = false

  constructor() {
    this.buf = new Array<u8>(65536)
  }
}

const startsWith = (buf: u8[], at: i32, end: i32, text: string): boolean => {
  const n: i32 = toI32(text.length)
  if (at < 0 || at + n > end || end > toI32(buf.length)) {
    return false
  }
  for (let k: i32 = 0; k < n; k++) {
    if (toI32(buf[at + k]) !== toI32(text.charCodeAt(k))) {
      return false
    }
  }
  return true
}

const find = (buf: u8[], from: i32, end: i32, text: string): i32 => {
  for (let at: i32 = from; at + toI32(text.length) <= end; at++) {
    if (startsWith(buf, at, end, text)) {
      return at
    }
  }
  return -1
}

const headerNumber = (buf: u8[], headEnd: i32, name: string): i32 => {
  const at: i32 = find(buf, ZERO, headEnd, name)
  if (at < 0) {
    return -1
  }
  let n: i32 = 0
  let k: i32 = at + toI32(name.length)
  while (k >= 0 && k < headEnd && k < toI32(buf.length) && toI32(buf[k]) >= 48 && toI32(buf[k]) <= 57) {
    n = n * 10 + toI32(buf[k]) - 48
    k += 1
  }
  return n
}

const connect = (app: App): Client => {
  const c = new Client()
  const addr: u8[] = new Array<u8>(18)
  netAddress(addr, "127.0.0.1", app.port)
  c.fd = tcpConnect(addr)
  const loop: i32 = pollCreate()
  const ready: i32[] = new Array<i32>(2)
  pollAdd(loop, c.fd, 2, ZERO)
  if (pollWait(loop, ready, 5000) !== 1 || connectResult(c.fd) !== 0) {
    panic("connect failed")
  }
  pollRemove(loop, c.fd)
  netClose(loop)
  return c
}

const sendAll = (app: App, c: Client, bytes: u8[]): void => {
  let at: i32 = 0
  const len: i32 = toI32(bytes.length)
  const deadline: i64 = monotonicNanos() + FIVE_SECONDS
  while (at < len && monotonicNanos() < deadline) {
    const n: i32 = netWrite(c.fd, bytes, at, len - at)
    if (n > 0) {
      at += n
    } else {
      app.turn()
    }
  }
}

/** Reads one response with a `content-length`: true with its status in `c`. */
const response = (app: App, c: Client): boolean => {
  const used: i32 = c.responseLength
  if (used > 0) {
    for (let k: i32 = 0; k < c.length - used; k++) {
      c.buf[k] = c.buf[used + k]
    }
    c.length -= used
    c.responseLength = 0
  }
  const deadline: i64 = monotonicNanos() + FIVE_SECONDS
  while (monotonicNanos() < deadline) {
    const headEnd: i32 = find(c.buf, ZERO, c.length, "\r\n\r\n")
    if (headEnd > 0) {
      c.status = headerNumber(c.buf, headEnd, "HTTP/1.1 ")
      const bodyStart: i32 = headEnd + 4
      const length: i32 = headerNumber(c.buf, headEnd, "\r\nContent-Length: ")
      if (length >= 0 && c.length - bodyStart >= length) {
        c.responseLength = bodyStart + length
        return true
      }
    }
    if (c.closed) {
      return false
    }
    app.turn()
    const room: i32 = toI32(c.buf.length) - c.length
    const n: i32 = room > 0 ? netRead(c.fd, c.buf, c.length, room) : -1
    if (n > 0) {
      c.length += n
    } else if (n === 0) {
      c.closed = true
    }
  }
  return false
}

/** The request `POST path` with `body` and, when not empty, `Content-Encoding: coding`. */
const postTo = (path: string, coding: string, body: u8[]): u8[] => {
  const field: string = coding.length > 0 ? `Content-Encoding: ${coding}\r\n` : ""
  return join([ascii(`POST ${path} HTTP/1.1\r\nHost: t\r\n${field}Content-Length: ${body.length}\r\n\r\n`), body])
}

/** The request `POST /` with `body` and, when not empty, `Content-Encoding: coding`. */
const post = (coding: string, body: u8[]): u8[] => postTo("/", coding, body)

/** Reads past one response with a `content-length` too long for `c.buf`: true with its status in `c`. */
const skipResponse = (app: App, c: Client): boolean => {
  let total: i32 = -1
  const deadline: i64 = monotonicNanos() + FIVE_SECONDS
  while (total < 0 && monotonicNanos() < deadline && !c.closed) {
    const headEnd: i32 = find(c.buf, ZERO, c.length, "\r\n\r\n")
    if (headEnd > 0) {
      c.status = headerNumber(c.buf, headEnd, "HTTP/1.1 ")
      const length: i32 = headerNumber(c.buf, headEnd, "\r\nContent-Length: ")
      total = length >= 0 ? headEnd + 4 + length : -1
      if (total < 0) {
        return false
      }
    } else {
      app.turn()
      const n: i32 = netRead(c.fd, c.buf, c.length, toI32(c.buf.length) - c.length)
      if (n > 0) {
        c.length += n
      } else if (n === 0) {
        c.closed = true
      }
    }
  }
  while (total > 0 && monotonicNanos() < deadline) {
    const take: i32 = total < c.length ? total : c.length
    for (let k: i32 = 0; k < c.length - take; k++) {
      c.buf[k] = c.buf[take + k]
    }
    c.length -= take
    total -= take
    if (total > 0) {
      app.turn()
      const n: i32 = netRead(c.fd, c.buf, c.length, toI32(c.buf.length) - c.length)
      if (n > 0) {
        c.length += n
      } else if (n === 0) {
        return false
      }
    }
  }
  return total === 0
}

/** Sends `post(coding, body)` and reads the answer: its status, or -1 for none. */
const ask = (app: App, c: Client, coding: string, body: u8[]): i32 => {
  sendAll(app, c, post(coding, body))
  return response(app, c) ? c.status : -1
}

/** `n` bytes of `value`. */
const bytesOf = (n: i32, value: i32): u8[] => {
  const out: u8[] = new Array<u8>(n)
  for (let k: i32 = 0; k < n; k++) {
    out[k] = toU8(value)
  }
  return out
}

/** `data` as one gzip member. */
const gzipped = (data: u8[]): u8[] => {
  const out: u8[] = new Array<u8>(compressBound(toI32(data.length)))
  const end: i32 = gzipCompress(data, ZERO, toI32(data.length), out, ZERO, DEFLATE_DEFAULT)
  return out.slice(0, end)
}

/** `data` as one zlib stream. */
const zlibbed = (data: u8[]): u8[] => {
  const out: u8[] = new Array<u8>(compressBound(toI32(data.length)))
  const end: i32 = zlibCompress(data, ZERO, toI32(data.length), out, ZERO, DEFLATE_DEFAULT)
  return out.slice(0, end)
}

export const main = (): i32 => {
  const t = new Suite("handler bomb limit")
  const app = new App(CAP)
  const c = connect(app)
  const hello: u8[] = ascii("hello, hello, hello, hello")
  app.expect = hello

  t.eqI32("a gzip body is taken", ask(app, c, "gzip", gzipped(hello)), toI32(200))
  t.eqI32("decoded", app.length, toI32(hello.length))
  t.ok("with decodedFrom gzip and the data's first byte", app.coding === HTTP_CODING_GZIP && app.first === 104)
  t.ok("to the bytes that were compressed", app.matched)
  t.eqI32("an x-gzip body in capitals is taken", ask(app, c, " X-GZIP ", gzipped(hello)), toI32(200))
  t.ok("decoded as gzip", app.length === toI32(hello.length) && app.coding === HTTP_CODING_GZIP)
  t.eqI32("a deflate body is taken", ask(app, c, "deflate", zlibbed(hello)), toI32(200))
  t.ok("decoded from the zlib format", app.length === toI32(hello.length) && app.coding === HTTP_CODING_DEFLATE)
  t.ok("to the bytes that were compressed, again", app.matched)
  t.eqI32("a plain body is taken", ask(app, c, "", hello), toI32(200))
  t.ok("as it arrived", app.length === toI32(hello.length) && app.coding === HTTP_CODING_IDENTITY)

  app.expect = bytesOf(CAP, 7)
  t.eqI32("a body decoding to exactly the cap is taken", ask(app, c, "gzip", gzipped(app.expect)), toI32(200))
  t.ok("whole", app.length === CAP && app.first === 7 && app.matched)
  let taken: i32 = app.taken
  t.eqI32("one byte past the cap is answered 413", ask(app, c, "gzip", gzipped(bytesOf(CAP + 1, 7))), toI32(413))
  t.eqI32("and the program never takes it", app.taken, taken)
  app.expect = bytesOf(CAP, 9)
  t.eqI32("a deflate body decoding to exactly the cap is taken", ask(app, c, "deflate", zlibbed(app.expect)), toI32(200))
  t.ok("whole, as deflate", app.length === CAP && app.coding === HTTP_CODING_DEFLATE && app.matched)
  taken = app.taken
  t.eqI32("a deflate body one byte past the cap is answered 413", ask(app, c, "deflate", zlibbed(bytesOf(CAP + 1, 9))), toI32(413))
  t.eqI32("and is not taken either", app.taken, taken)
  app.expect = hello

  const bomb: u8[] = gzipped(bytesOf(BOMB, 0))
  t.ok("the bomb is a thousandth of what it inflates to", toI32(bomb.length) * 1000 < BOMB)
  t.eqI32("the gzip bomb is answered 413", ask(app, c, "gzip", bomb), toI32(413))
  t.eqI32("untaken", app.taken, taken)
  t.ok("on a connection that stays open", !c.closed)
  t.eqI32("a deflate bomb is answered 413", ask(app, c, "deflate", zlibbed(bytesOf(BOMB, 0))), toI32(413))
  t.eqI32("the connection serves the next request", ask(app, c, "", hello), toI32(200))
  t.eqI32("which the program takes", app.taken, taken + 1)

  taken = app.taken
  const badCrc: u8[] = gzipped(hello)
  badCrc[toI32(badCrc.length) - 8] = toU8(toI32(badCrc[toI32(badCrc.length) - 8]) ^ 1)
  t.eqI32("a gzip body with a wrong CRC is answered 400", ask(app, c, "gzip", badCrc), toI32(400))
  const cut: u8[] = zlibbed(hello)
  t.eqI32("a zlib body cut short is answered 400", ask(app, c, "deflate", cut.slice(0, toI32(cut.length) - 3)), toI32(400))
  t.eqI32("a plain body sent as gzip is answered 400", ask(app, c, "gzip", hello), toI32(400))
  const wrapped: u8[] = zlibbed(hello)
  const raw: u8[] = wrapped.slice(2, toI32(wrapped.length) - 4)
  t.eqI32("a raw deflate body, no zlib wrapper, is answered 400", ask(app, c, "deflate", raw), toI32(400))
  t.eqI32("none of them taken", app.taken, taken)

  t.eqI32("an unknown coding is taken", ask(app, c, "br", hello), toI32(200))
  t.ok("as it arrived", app.length === toI32(hello.length) && app.coding === HTTP_CODING_IDENTITY)
  const twice: u8[] = gzipped(gzipped(hello))
  t.eqI32("two codings in one field are taken", ask(app, c, "gzip, gzip", twice), toI32(200))
  t.ok("as they arrived", app.length === toI32(twice.length) && app.coding === HTTP_CODING_IDENTITY)
  const split: u8[] = join([
    ascii(`POST / HTTP/1.1\r\nHost: t\r\nContent-Encoding: gzip\r\nContent-Encoding: gzip\r\nContent-Length: ${twice.length}\r\n\r\n`),
    twice,
  ])
  sendAll(app, c, split)
  t.ok("two codings in two fields are taken", response(app, c) && c.status === 200)
  t.ok("as they arrived", app.length === toI32(twice.length) && app.coding === HTTP_CODING_IDENTITY)

  const world: u8[] = ascii("world, world")
  app.expect = join([hello, world])
  t.eqI32("two gzip members back to back are taken", ask(app, c, "gzip", join([gzipped(hello), gzipped(world)])), toI32(200))
  t.ok("decoded to both, in order", app.coding === HTTP_CODING_GZIP && app.matched)
  taken = app.taken
  const half: u8[] = gzipped(bytesOf(CAP / 2 + 1, 5))
  t.eqI32("two members each under the cap but past it together are answered 413", ask(app, c, "gzip", join([half, half])), toI32(413))
  t.eqI32("untaken as well", app.taken, taken)
  app.expect = []
  t.eqI32("an empty body named gzip is taken", ask(app, c, "gzip", []), toI32(200))
  t.ok("empty, with decodedFrom identity", app.length === 0 && app.coding === HTTP_CODING_IDENTITY && app.matched)
  app.expect = hello

  // The decode runs as the body ends, before the program answers the
  // router's refusal: the decode's cost is spent on a path no route takes.
  sendAll(app, c, postTo("/nowhere", "gzip", gzipped(hello)))
  t.ok("a gzip body on a path no route takes is refused 404 by the program", response(app, c) && c.status === 404)
  t.ok("after its decode", app.refused === 1 && app.coding === HTTP_CODING_GZIP)
  sendAll(app, c, postTo("/nowhere", "gzip", bomb))
  t.ok("and a bomb on that path is answered 413, its decode ahead of the 404", response(app, c) && c.status === 413)
  t.eqI32("which the program never takes to refuse", app.refused, toI32(1))

  // Bombs and decoded bodies over a warm connection leave the arena flat,
  // a bomb on a path no route takes as well as one on a route.
  // A second that turns lets the connection keep a head again, and the first
  // 413 it keeps outgrows the buffer the checks above left it. The pin turns
  // the second before the first round and never after.
  t.ok("the server's date pins for the warm rounds", app.h.server.date.pin(toI64(1700000000) * toI64(1000)))
  const request: u8[] = post("gzip", gzipped(hello))
  const bombRequest: u8[] = post("gzip", bomb)
  const strayBomb: u8[] = postTo("/nowhere", "gzip", bomb)
  let good: i32 = 0
  let before: i64 = 0
  for (let round: i32 = 0; round < 40; round++) {
    sendAll(app, c, request)
    good += response(app, c) && c.status === 200 ? 1 : 0
    sendAll(app, c, bombRequest)
    good += response(app, c) && c.status === 413 ? 1 : 0
    sendAll(app, c, strayBomb)
    good += response(app, c) && c.status === 413 ? 1 : 0
    if (round === 9) {
      before = Arena.used()
    }
  }
  const kept: i64 = Arena.used() - before
  t.eqI32("a warm connection answers forty bodies and eighty bombs, half on a path no route takes", good, toI32(120))
  t.eqI64("and the arena stays flat", kept, toI64(0))
  netClose(c.fd)

  // A body behind an answer its peer does not read is parked whole, decoded.
  const p = connect(app)
  taken = app.taken
  sendAll(app, p, join([ascii("GET /big HTTP/1.1\r\nHost: t\r\n\r\n"), post("gzip", gzipped(hello))]))
  for (let k: i32 = 0; k < 20; k++) {
    app.turn()
  }
  t.ok("a gzip body behind an unread answer is not taken while it is unread", app.bigCount === 1 && app.taken === taken)
  t.ok("the answer before it is read whole", skipResponse(app, p) && p.status === 200)
  t.eqI32("then the parked body is answered", response(app, p) ? p.status : -1, toI32(200))
  t.ok("decoded, as gzip", app.taken === taken + 1 && app.coding === HTTP_CODING_GZIP && app.matched)
  netClose(p.fd)

  // `maxDecoded` 0 decodes nothing: a deflate body arrives as it was sent.
  const off = new App(toI32(0))
  const d = connect(off)
  off.expect = zlibbed(hello)
  t.eqI32("under maxDecoded 0 a deflate body is taken", ask(off, d, "deflate", off.expect), toI32(200))
  t.ok("undecoded, with decodedFrom identity", off.coding === HTTP_CODING_IDENTITY && off.matched)
  netClose(d.fd)
  return t.done()
}
