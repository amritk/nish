// A program that ends every response with `HttpServer.trailers`, over every
// version `nish/net/http-server` serves. Only HTTP/2 carries the trailers. On
// HTTP/1.1 and HTTP/3 the client gets the whole response without them and the
// call answers `HANDLER_REFUSED`: the client chose the version, so the call may
// not end the program, and the same connection serves the next request. An
// HTTP/2 head that declared a body length of 0 answers the same way: that head
// ended the stream, and an echo declares 0 when a client's body is empty.
// docs/security/http-server.md, HTTPSRV-42 and HTTPSRV-44.
import { Secret, secret, wipe } from "nish:secret"
import { Suite } from "nish/testing"
import { netClose } from "nish:net"
import { HANDLER_DROPPED, HANDLER_REFUSED, HANDLER_SENT } from "nish/net/handler"
import { HTTP1_CHUNKED } from "nish/net/http1-codec"
import { H2_FLAG_END_STREAM } from "nish/net/http2-frame"
import { n32, n64 } from "../net_quic_frame/typed"
import { leafPrivate } from "../net_tls_common/server"
import { getOf } from "../net_http2/peer"
import { H3Limits, h3ClientParams } from "../net_http3/peer"
import { ascii, ZERO } from "../net_tls_record_common/bytes"
import { QuicClient, TURNS, h3Answer } from "../net_http_server_carriers/client"
import { H1Client, H3_NO_ERROR, h2cHold, h2cOpen, h2cUntil, h3Hold, h3Open, h3Request } from "../net_http_server_matrix/rows"
import { REFLECT_BOTH, Rig, rigLimits } from "../net_http_server_carriers/rig"

/** The pool: fewer requests than each version is answered, so one that was not handed back would run it dry. */
const POOL: i32 = 4

const UNSENT: string =
  "HttpServer.trailers: the trailers were not sent, since only an HTTP/2 response carries them here; the response ended without them"

const ENDED: string =
  "HttpServer.trailers: the trailers were not sent, since the head declared a body length of 0, which ended the HTTP/2 stream; HTTP1_CHUNKED leaves it open for them"

/** The code of the rig's last `trailers` call, or -1, which is no `HANDLER_` code, when it has made none since the last look. */
const lastCode = (rig: Rig): i32 => {
  const n: i32 = toI32(rig.trailerResults.length)
  const code: i32 = n > 0 ? rig.trailerResults[n - 1] : -1
  rig.trailerResults = []
  return code
}

/** One response that declares its length: what is asked, and the body written, all of `length` or, on the HEAD, none of it. */
class Declared {
  name: string
  method: string
  length: i32
  body: string

  constructor(name: string, method: string, length: i32, body: string) {
    this.name = name
    this.method = method
    this.length = length
    this.body = body
  }
}

const declaredCases = (): Declared[] => [
  new Declared("HEAD, 6 declared and none written", "HEAD", 6, ""),
  new Declared("6 declared and written", "GET", 6, "hello\n"),
  new Declared("0 declared", "GET", 0, "")
]

/** Has the rig's `/trailers` declare `d`'s length and write its body. */
const declare = (rig: Rig, d: Declared): void => {
  rig.trailerLength = d.length
  rig.trailerBody = ascii(d.body)
}

/** Has the rig's `/trailers` declare and write a body longer than an HTTP/3 stream's 32 KiB send buffer, so some of it waits; that body. */
const declareLong = (rig: Rig): string => {
  let body: string = "a"
  while (body.length < 65536) {
    body = body + body
  }
  body = body + "\n"
  rig.trailerLength = toI32(body.length)
  rig.trailerBody = ascii(body)
  return body
}

/** Has the rig's `/trailers` write `/hello`'s body in chunks again. */
const undeclare = (rig: Rig): void => {
  rig.trailerLength = HTTP1_CHUNKED
  rig.trailerBody = rig.hello
}

/** Points the rig's `/reflect` at a head the carrier refuses, before its `trailers`. */
const aimSplit = (rig: Rig): void => {
  rig.reflectMode = REFLECT_BOTH
  rig.reflected = ascii("/a\r\nset-cookie: taken=1")
}

/**
 * Starts the held request with a length it does not reach, then writes until
 * the server knows the client is gone. The body is still short then, which
 * must not panic either: `trailers` answers `HANDLER_DROPPED`. `client`
 * turns the rig when it is given.
 */
const droppedCode = (rig: Rig, key: Secret<u8[]>, client: QuicClient | null): i32 => {
  const none: u8[][] = []
  const body: u8[] = ascii("x")
  const r = rig.held[0]
  rig.held = []
  rig.h.start(r, 200, none, none, 1048576)
  let written: i32 = HANDLER_SENT
  for (let k: i32 = 0; k < TURNS && written === HANDLER_SENT; k++) {
    if (client !== null) {
      client.pump(key)
    } else {
      rig.step(n32(1), key, null, null)
    }
    written = rig.h.write(r, body, ZERO, toI32(1))
  }
  return written === HANDLER_DROPPED ? rig.h.trailers(r, [ascii("grpc-status")], [ascii("0")]) : 0
}

/** The same for a response that declared 0, whose head ended the HTTP/2 stream. */
const droppedEndedCode = (rig: Rig, key: Secret<u8[]>): i32 => {
  const none: u8[][] = []
  const body: u8[] = ascii("x")
  const r = rig.held[0]
  rig.held = []
  rig.h.start(r, 200, none, none, ZERO)
  let written: i32 = HANDLER_SENT
  for (let k: i32 = 0; k < TURNS && written === HANDLER_SENT; k++) {
    rig.step(n32(1), key, null, null)
    written = rig.h.write(r, body, ZERO, ZERO)
  }
  return written === HANDLER_DROPPED ? rig.h.trailers(r, [ascii("grpc-status")], [ascii("0")]) : 0
}

/** `c` still serves a request after the one `label` names. */
const h1Next = (t: Suite, c: H1Client, rig: Rig, key: Secret<u8[]>, label: string): void => {
  t.ok(`${label}: the connection serves the next request`, c.ask(rig, key, "GET", "/hello", "hello\n").indexOf("HTTP/1.1 200 ") === 0)
}

const h1Checks = (t: Suite, rig: Rig, key: Secret<u8[]>): void => {
  const c = new H1Client(rig.h2.h1Port)
  for (let k: i32 = 0; k <= POOL; k++) {
    const got: string = c.ask(rig, key, "GET", "/trailers", "\r\n0\r\n\r\n")
    t.ok(`HTTP/1.1, ${k}: 200 with the whole body`, got.indexOf("HTTP/1.1 200 ") === 0 && got.endsWith("\r\n\r\n6\r\nhello\n\r\n0\r\n\r\n"))
    t.ok(`HTTP/1.1, ${k}: no trailers`, got.indexOf("grpc-status") < 0)
    t.eqI32(`HTTP/1.1, ${k}: HANDLER_REFUSED`, lastCode(rig), HANDLER_REFUSED)
  }
  t.eqStr("HTTP/1.1: whyRefused", rig.h.whyRefused(), UNSENT)
  for (const status of [200, 204, 304]) {
    rig.trailerStatus = status
    const label: string = status === 200 ? "HTTP/1.1, HEAD" : `HTTP/1.1, ${status}`
    const got: string = c.ask(rig, key, status === 200 ? "HEAD" : "GET", "/trailers", "\r\n\r\n")
    t.ok(`${label}: the head alone`, got.indexOf(`HTTP/1.1 ${status} `) === 0 && got.endsWith("\r\n\r\n") && got.indexOf("hello") < 0)
    t.eqI32(`${label}: HANDLER_REFUSED`, lastCode(rig), HANDLER_REFUSED)
    h1Next(t, c, rig, key, label)
  }
  rig.trailerStatus = 200
  for (const d of declaredCases()) {
    declare(rig, d)
    const label: string = `HTTP/1.1, ${d.name}`
    const end: string = `\r\n\r\n${d.body}`
    const got: string = c.ask(rig, key, d.method, "/trailers", end)
    t.ok(`${label}: 200 and that body`, got.indexOf("HTTP/1.1 200 ") === 0 && got.indexOf(`Content-Length: ${d.length}\r\n`) > 0 && got.endsWith(end))
    t.eqI32(`${label}: HANDLER_REFUSED`, lastCode(rig), HANDLER_REFUSED)
    h1Next(t, c, rig, key, label)
  }
  undeclare(rig)
  aimSplit(rig)
  const split: string = c.ask(rig, key, "GET", "/reflect", "\r\n\r\n")
  t.ok("HTTP/1.1, a refused head, then trailers: a bare 500", split.indexOf("HTTP/1.1 500 ") === 0 && split.indexOf("set-cookie") < 0 && split.indexOf("hello") < 0)
  t.eqI32("HTTP/1.1, a refused head, then trailers: HANDLER_REFUSED", lastCode(rig), HANDLER_REFUSED)
  t.eqStr("HTTP/1.1, a refused head, then trailers: whyRefused", rig.h.whyRefused(), UNSENT)
  h1Next(t, c, rig, key, "HTTP/1.1, a refused head, then trailers")
  t.ok("HTTP/1.1: a trailers call leaves nothing in the arena", rig.trailersKept === n64(0))
  netClose(c.fd)
}

const h2cChecks = (t: Suite, rig: Rig, key: Secret<u8[]>): void => {
  const none: i32[] = []
  const noValues: i64[] = []
  const c = h2cOpen(rig, none, noValues)
  let id: i32 = 1
  for (let k: i32 = 0; k <= POOL; k++) {
    c.wire.headers(id, getOf("/trailers"), H2_FLAG_END_STREAM)
    const trailers: string = `HEADERS ${id} end grpc-status=0 grpc-message=ok`
    const got: string = h2cUntil(c, key, trailers)
    t.ok(`h2c, ${k}: the whole body, then the trailers`, got.indexOf(`DATA ${id} 6 "hello\n";`) >= 0 && got.indexOf(trailers) >= 0)
    t.eqI32(`h2c, ${k}: HANDLER_SENT`, lastCode(rig), HANDLER_SENT)
    if (k === 0) {
      rig.trailersKept = 0 // the connection's first call keeps 144 bytes, and no later one does
    }
    id = id + 2
  }
  for (const status of [200, 204, 304]) {
    rig.trailerStatus = status
    const label: string = status === 200 ? "h2c, HEAD" : `h2c, ${status}`
    const method: string = status === 200 ? "HEAD" : "GET"
    const head: string = `HEADERS ${id} end :status=${status} `
    c.wire.headers(id, [":method", method, ":scheme", "https", ":path", "/trailers", ":authority", "example.com"], H2_FLAG_END_STREAM)
    const got: string = h2cUntil(c, key, head)
    t.ok(`${label}: the head alone`, got.indexOf(head) >= 0 && got.indexOf("DATA ") < 0)
    t.eqI32(`${label}: HANDLER_SENT`, lastCode(rig), HANDLER_SENT)
    c.wire.headers(id + 2, getOf("/hello"), H2_FLAG_END_STREAM)
    t.ok(`${label}: the connection serves the next request`, h2cUntil(c, key, `DATA ${id + 2} 6 "hello\n" end`).indexOf(`HEADERS ${id + 2} :status=200 `) >= 0)
    id = id + 4
  }
  rig.trailerStatus = 200
  for (const d of declaredCases()) {
    if (d.length === 0) {
      continue // that head has ended the stream: `h2cEndedChecks`
    }
    declare(rig, d)
    const label: string = `h2c, ${d.name}`
    const end: string = d.body === "" ? `HEADERS ${id} end :status=200 ` : `HEADERS ${id} end grpc-status=0 grpc-message=ok`
    c.wire.headers(id, [":method", d.method, ":scheme", "https", ":path", "/trailers", ":authority", "example.com"], H2_FLAG_END_STREAM)
    const got: string = h2cUntil(c, key, end)
    const head: string = `HEADERS ${id} ${d.body === "" ? "end " : ""}:status=200 `
    // Only HTTP/1.1 names a length in the answer to a HEAD request.
    t.ok(`${label}: that length`, got.indexOf(` content-length=${d.length};`) >= 0 === (d.method !== "HEAD"))
    t.ok(`${label}: 200 and that body`, got.indexOf(head) >= 0 && got.indexOf(end) >= 0 && got.indexOf(`DATA ${id} 6 "hello\n";`) >= 0 === (d.body !== ""))
    t.eqI32(`${label}: HANDLER_SENT`, lastCode(rig), HANDLER_SENT)
    id = id + 2
  }
  undeclare(rig)
  aimSplit(rig)
  const bare: string = `HEADERS ${id} end :status=500 `
  c.wire.headers(id, getOf("/reflect"), H2_FLAG_END_STREAM)
  t.ok("h2c, a refused head, then trailers: a bare 500", h2cUntil(c, key, bare).indexOf(bare) >= 0)
  t.eqI32("h2c, a refused head, then trailers: HANDLER_SENT", lastCode(rig), HANDLER_SENT)
  // It also replaces what the HTTP/1.1 calls left, which the HTTP/3 calls answer with too.
  t.ok("h2c, a refused head, then trailers: whyRefused is the head's", rig.h.whyRefused().indexOf("HttpServer.start: ") === 0)
  t.ok("h2c: a trailers call after the first leaves nothing in the arena", rig.trailersKept === n64(0))
}

/** Heads that declare 0 on one kept connection, more than the pool holds: each is the whole response, and never a reset. */
const h2cEndedChecks = (t: Suite, rig: Rig, key: Secret<u8[]>): void => {
  const none: i32[] = []
  const noValues: i64[] = []
  const c = h2cOpen(rig, none, noValues)
  const values: u8[][] = rig.trailerValues
  rig.trailerLength = 0
  rig.trailerBody = []
  rig.trailersKept = 0
  let id: i32 = 1
  for (let k: i32 = 0; k <= POOL + 1; k++) {
    const split: boolean = k > POOL
    if (split) {
      rig.trailerValues = [ascii("0\r\nset-cookie: taken=1"), ascii("ok")]
    }
    const label: string = split ? "h2c, 0 declared, fields HTTP/2 refuses" : `h2c, 0 declared, ${k}`
    c.wire.headers(id, getOf("/trailers"), H2_FLAG_END_STREAM)
    const head: string = h2cUntil(c, key, " content-length=0")
    c.wire.headers(id + 2, getOf("/hello"), H2_FLAG_END_STREAM)
    const got: string = `${head}${h2cUntil(c, key, `DATA ${id + 2} 6 "hello\n" end`)}`
    t.ok(`${label}: the head is the whole response`, got.indexOf(`HEADERS ${id} end :status=200 `) >= 0 && got.indexOf(" content-length=0;") >= 0)
    t.ok(`${label}: no trailers and no reset`, got.indexOf("grpc-status") < 0 && got.indexOf("RST_STREAM") < 0)
    t.eqI32(`${label}: HANDLER_REFUSED`, lastCode(rig), HANDLER_REFUSED)
    t.eqStr(`${label}: whyRefused`, rig.h.whyRefused(), ENDED)
    t.ok(`${label}: the connection serves the next request`, got.indexOf(`HEADERS ${id + 2} :status=200 `) >= 0 && got.indexOf(`DATA ${id + 2} 6 "hello\n" end`) >= 0)
    id = id + 4
  }
  t.ok("h2c, 0 declared: a trailers call leaves nothing in the arena", rig.trailersKept === n64(0))
  rig.trailerValues = values
  undeclare(rig)
  netClose(c.fd)
}

/** One HTTP/3 request on stream `id`, and whether its answer has this status and body and ended the stream. */
const h3Ask = (c: QuicClient, key: Secret<u8[]>, id: i64, method: string, path: string, status: string, body: string): boolean => {
  const nothing: u8[] = []
  c.send(id, h3Request(method, path, n32(0)), true)
  for (let turn: i32 = 0; turn < TURNS && !c.stream(id).fin; turn++) {
    if (c.pump(key) > 0) {
      c.packet(nothing) // the ACK that opens the server's congestion window again
    }
  }
  const got = h3Answer(c.stream(id))
  return c.stream(id).fin && got.status === status && got.body === body && got.fields.indexOf("grpc-status") < 0 && got.fields.indexOf("set-cookie") < 0
}

/** `c` still serves a request, on stream `id`, after the one `label` names. */
const h3Next = (t: Suite, c: QuicClient, key: Secret<u8[]>, id: i64, label: string): void => {
  t.ok(`${label}: the connection serves the next request`, h3Ask(c, key, id, "GET", "/hello", "200", "hello\n"))
}

const h3Checks = (t: Suite, rig: Rig, key: Secret<u8[]>): void => {
  const c = h3Open(rig, key, h3ClientParams(new H3Limits()))
  let id: i64 = 0
  for (let k: i32 = 0; k <= POOL; k++) {
    t.ok(`HTTP/3, ${k}: 200 with the whole body and no trailers`, h3Ask(c, key, id, "GET", "/trailers", "200", "hello\n"))
    t.eqI32(`HTTP/3, ${k}: HANDLER_REFUSED`, lastCode(rig), HANDLER_REFUSED)
    id = id + 4
  }
  t.eqStr("HTTP/3: whyRefused", rig.h.whyRefused(), UNSENT)
  for (const status of [200, 204, 304]) {
    rig.trailerStatus = status
    const label: string = status === 200 ? "HTTP/3, HEAD" : `HTTP/3, ${status}`
    t.ok(`${label}: the head alone`, h3Ask(c, key, id, status === 200 ? "HEAD" : "GET", "/trailers", `${status}`, ""))
    t.eqI32(`${label}: HANDLER_REFUSED`, lastCode(rig), HANDLER_REFUSED)
    h3Next(t, c, key, id + 4, label)
    id = id + 8
  }
  rig.trailerStatus = 200
  for (const d of declaredCases()) {
    declare(rig, d)
    const label: string = `HTTP/3, ${d.name}`
    t.ok(`${label}: 200 and that body`, h3Ask(c, key, id, d.method, "/trailers", "200", d.body))
    t.ok(`${label}: that length`, h3Answer(c.stream(id)).fields.endsWith(` content-length=${d.length}`) === (d.method !== "HEAD"))
    t.eqI32(`${label}: HANDLER_REFUSED`, lastCode(rig), HANDLER_REFUSED)
    h3Next(t, c, key, id + 4, label)
    id = id + 8
  }
  const long: string = declareLong(rig)
  t.ok("HTTP/3, a body still waiting: the client gets all of it", h3Ask(c, key, id, "GET", "/trailers", "200", long))
  t.ok("HTTP/3, a body still waiting: it was, when trailers was called", rig.trailersPending > 0)
  t.eqI32("HTTP/3, a body still waiting: HANDLER_REFUSED", lastCode(rig), HANDLER_REFUSED)
  h3Next(t, c, key, id + 4, "HTTP/3, a body still waiting")
  id = id + 8
  undeclare(rig)
  aimSplit(rig)
  t.ok("HTTP/3, a refused head, then trailers: a bare 500", h3Ask(c, key, id, "GET", "/reflect", "500", ""))
  t.eqI32("HTTP/3, a refused head, then trailers: HANDLER_REFUSED", lastCode(rig), HANDLER_REFUSED)
  t.eqStr("HTTP/3, a refused head, then trailers: whyRefused", rig.h.whyRefused(), UNSENT)
  h3Next(t, c, key, id + 4, "HTTP/3, a refused head, then trailers")
  t.ok("HTTP/3: a trailers call leaves nothing in the arena", rig.trailersKept === n64(0))
}

/** Clients leave while their response is short of the length it declared, more of them on each version than the pool holds. */
const goneChecks = (t: Suite, rig: Rig, key: Secret<u8[]>): void => {
  for (let k: i32 = 0; k <= POOL; k++) {
    const h1 = new H1Client(rig.h2.h1Port)
    t.ok(`HTTP/1.1, client gone, ${k}: the request is held`, h1.hold(rig, key))
    netClose(h1.fd)
    t.eqI32(`HTTP/1.1, client gone, ${k}: HANDLER_DROPPED`, droppedCode(rig, key, null), HANDLER_DROPPED)
  }
  for (let k: i32 = 0; k <= POOL; k++) {
    const h3 = h3Open(rig, key, h3ClientParams(new H3Limits()))
    h3.send(n64(0), h3Request("GET", "/slow", n32(0)), true)
    t.ok(`HTTP/3, client gone, ${k}: the request is held`, h3Hold(h3, key, rig, n32(1)))
    h3.close(H3_NO_ERROR)
    t.eqI32(`HTTP/3, client gone, ${k}: HANDLER_DROPPED`, droppedCode(rig, key, h3), HANDLER_DROPPED)
  }
  const none: i32[] = []
  const noValues: i64[] = []
  for (let k: i32 = 0; k <= POOL; k++) {
    const h2 = h2cOpen(rig, none, noValues)
    h2.wire.headers(n32(1), getOf("/slow"), H2_FLAG_END_STREAM)
    t.ok(`h2c, 0 declared, client gone, ${k}: the request is held`, h2cHold(h2, key, rig, n32(1)))
    netClose(h2.fd)
    t.eqI32(`h2c, 0 declared, client gone, ${k}: HANDLER_DROPPED`, droppedEndedCode(rig, key), HANDLER_DROPPED)
  }
  t.eqStr("client gone: whyRefused is left alone", rig.h.whyRefused(), "")
}

export const main = (): i32 => {
  const t = new Suite("http server trailers unsent")
  const key: Secret<u8[]> = secret(leafPrivate())
  const rig = new Rig(rigLimits(POOL), true, toI32(4))
  goneChecks(t, rig, key)
  h1Checks(t, rig, key)
  h2cChecks(t, rig, key)
  h2cEndedChecks(t, rig, key)
  h3Checks(t, rig, key)
  wipe(key)
  return t.done()
}
