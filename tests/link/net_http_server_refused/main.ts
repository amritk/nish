// A program that echoes a client's bytes in a response field, over every
// version `nish/net/http-server` serves. The carrier refuses the head: a value
// holding CR LF would split it, and one longer than its output can never go.
// Neither may end the program, since the client chose the value. It is answered
// a bare 500, the call answers `HANDLER_REFUSED`, nothing of the value reaches
// the wire, and the same connection serves the next request.
// docs/security/http-server.md, HTTPSRV-40.
import { Secret, secret, wipe } from "nish:secret"
import { Suite } from "nish/testing"
import { netAddress, netClose, netRead, netWrite, tcpConnect } from "nish:net"
import { HANDLER_REFUSED } from "nish/net/handler"
import { H2_FLAG_END_STREAM } from "nish/net/http2-frame"
import { H3_FRAME_HEADERS, H3_STREAM_CONTROL, H3_STREAM_QPACK_DECODER, H3_STREAM_QPACK_ENCODER } from "nish/net/http3-frame"
import { QpackEncoder } from "nish/net/qpack"
import { n32, n64 } from "../net_quic_frame/typed"
import { leafPrivate } from "../net_tls_common/server"
import { getOf } from "../net_http2/peer"
import { CLIENT_CONTROL, CLIENT_DECODER, CLIENT_ENCODER, H3Limits, h3Cat, h3ClientParams, h3ClientSettings, h3Frame, h3Section, h3Varint } from "../net_http3/peer"
import { ascii, ZERO } from "../net_tls_record_common/bytes"
import { QuicClient, TURNS, h3Answer } from "../net_http_server_carriers/client"
import { h2cOpen, h2cUntil } from "../net_http_server_matrix/rows"
import { REFLECT_BOTH, REFLECT_SEND, REFLECT_STEP, REFLECT_STREAM, REFLECT_TRAILERS, REFLECT_TYPE, RIG_HUGE, Rig, rigLimits } from "../net_http_server_carriers/rig"

/** The pool: fewer requests than each version is refused, so one that was not handed back would run it dry. */
const POOL: i32 = 4

/** The reflected values: one that would split the head, and one longer than a carrier's whole output. */
const hostile = (long: boolean): u8[] => {
  if (!long) {
    return ascii("/a\r\nset-cookie: taken=1")
  }
  const out: u8[] = new Array<u8>(RIG_HUGE)
  for (let k: i32 = 0; k < RIG_HUGE; k++) {
    out[k] = 97
  }
  return out
}

const modeName = (mode: i32): string => {
  switch (mode) {
    case REFLECT_SEND:
      return "sendFields"
    case REFLECT_STREAM:
      return "start, write, end"
    case REFLECT_STEP:
      return "field, send"
    case REFLECT_BOTH:
      return "start, trailers"
    default:
      return "content type"
  }
}

/** One HTTP/1.1 connection, kept open across requests. */
class H1Client {
  fd: i32

  constructor(port: i32) {
    const addr: u8[] = new Array<u8>(18)
    netAddress(addr, "127.0.0.1", port)
    this.fd = tcpConnect(addr)
  }

  /** What one `method path` is answered: everything read until `needle` came, or the server closed. */
  ask(rig: Rig, key: Secret<u8[]>, method: string, path: string, needle: string): string {
    const out: u8[] = ascii(`${method} ${path} HTTP/1.1\r\nHost: localhost\r\n\r\n`)
    const size: i32 = toI32(out.length)
    const buf: u8[] = new Array<u8>(16384)
    let sent: i32 = 0
    let got: string = ""
    for (let turn: i32 = 0; turn < TURNS && got.indexOf(needle) < 0; turn++) {
      if (sent < size) {
        const w: i32 = netWrite(this.fd, out, sent, size - sent)
        sent = w > 0 ? sent + w : sent
      }
      rig.step(n32(1), key, null, null)
      const n: i32 = netRead(this.fd, buf, ZERO, toI32(buf.length))
      if (n === 0) {
        return `${got}<closed>`
      }
      for (let k: i32 = 0; k < n && k < toI32(buf.length); k++) {
        got = got + String.fromCharCode(toI32(buf[k]))
      }
    }
    return got
  }
}

/** Points the rig's `/reflect` at one value and one way to send it. */
const aim = (rig: Rig, mode: i32, value: u8[]): void => {
  rig.reflectMode = mode
  rig.reflected = value
  rig.reflectResult = 1
}

const h1Checks = (t: Suite, rig: Rig, key: Secret<u8[]>, long: boolean): void => {
  const value: u8[] = hostile(long)
  const what: string = long ? "too long" : "CR LF"
  const c = new H1Client(rig.h2.h1Port)
  for (const mode of [REFLECT_SEND, REFLECT_STREAM, REFLECT_STEP, REFLECT_TYPE]) {
    aim(rig, mode, value)
    const got: string = c.ask(rig, key, "GET", "/reflect", "\r\n\r\n")
    const label: string = `HTTP/1.1, ${what}, ${modeName(mode)}`
    t.ok(`${label}: 500 with no body`, got.indexOf("HTTP/1.1 500 ") === 0 && got.indexOf("\r\nContent-Length: 0\r\n") > 0 && got.indexOf("hello") < 0)
    t.ok(`${label}: nothing of the value is sent`, got.indexOf("set-cookie") < 0 && got.indexOf("aaaa") < 0)
    t.eqI32(`${label}: HANDLER_REFUSED`, rig.reflectResult, HANDLER_REFUSED)
    const next: string = c.ask(rig, key, "GET", "/hello", "hello\n")
    t.ok(`${label}: the connection serves the next request`, next.indexOf("HTTP/1.1 200 ") === 0)
  }
  aim(rig, REFLECT_SEND, value)
  const head: string = c.ask(rig, key, "HEAD", "/reflect", "\r\n\r\n")
  t.ok(`HTTP/1.1, ${what}, HEAD: 500`, head.indexOf("HTTP/1.1 500 ") === 0)
  t.ok(`HTTP/1.1, ${what}, after HEAD: 200`, c.ask(rig, key, "GET", "/hello", "hello\n").indexOf("HTTP/1.1 200 ") === 0)
  t.ok(`HTTP/1.1, ${what}: a refused answer leaves nothing in the arena`, rig.reflectKept === n64(0))
  netClose(c.fd)
}

const h2cChecks = (t: Suite, rig: Rig, key: Secret<u8[]>, long: boolean): void => {
  const none: i32[] = []
  const noValues: i64[] = []
  const value: u8[] = hostile(long)
  const what: string = long ? "too long" : "CR LF"
  const c = h2cOpen(rig, none, noValues)
  let id: i32 = 1
  for (const mode of [REFLECT_SEND, REFLECT_STREAM, REFLECT_STEP, REFLECT_TYPE, REFLECT_BOTH]) {
    aim(rig, mode, value)
    c.wire.headers(id, getOf("/reflect"), H2_FLAG_END_STREAM)
    const got: string = h2cUntil(c, key, `HEADERS ${id} end :status=500 `)
    const label: string = `h2c, ${what}, ${modeName(mode)}`
    t.ok(`${label}: 500 with no body`, got.indexOf(`HEADERS ${id} end :status=500 `) >= 0 && got.indexOf("DATA ") < 0)
    t.ok(`${label}: nothing of the value is sent`, got.indexOf("set-cookie") < 0 && got.indexOf("aaaa") < 0)
    t.eqI32(`${label}: HANDLER_REFUSED`, rig.reflectResult, HANDLER_REFUSED)
    c.wire.headers(id + 2, getOf("/hello"), H2_FLAG_END_STREAM)
    const next: string = h2cUntil(c, key, `DATA ${id + 2} 6 "hello\n" end`)
    t.ok(`${label}: the connection serves the next request`, next.indexOf(`HEADERS ${id + 2} :status=200 `) >= 0)
    id = id + 4
  }
  if (long) {
    return // a trailer section too long for the output is `net_http_server_carriers`' `/trailers-huge`
  }
  // The head is out, so nothing is left to answer: the stream is reset.
  aim(rig, REFLECT_TRAILERS, value)
  for (let k: i32 = 0; k <= POOL; k++) {
    c.wire.headers(id, getOf("/reflect"), H2_FLAG_END_STREAM)
    const got: string = h2cUntil(c, key, `RST_STREAM ${id}`)
    t.ok(`h2c, refused trailers ${k}: the stream is reset`, got.indexOf(`RST_STREAM ${id}`) >= 0 && got.indexOf("set-cookie") < 0)
    id = id + 2
  }
  t.eqI32("h2c, refused trailers: HANDLER_REFUSED", rig.reflectResult, HANDLER_REFUSED)
  t.ok("h2c, refused trailers: whyRefused names the call", rig.h.whyRefused().indexOf("HttpServer.trailers: ") === 0)
  c.wire.headers(id, getOf("/hello"), H2_FLAG_END_STREAM)
  t.ok("h2c, refused trailers: the connection serves the next request", h2cUntil(c, key, `DATA ${id} 6 "hello\n" end`).indexOf(`HEADERS ${id} :status=200 `) >= 0)
}

const h3Get = (path: string): u8[] =>
  h3Frame(H3_FRAME_HEADERS, h3Section(new QpackEncoder(), [":method", ":scheme", ":authority", ":path"], ["GET", "https", "localhost", path]))

/** HTTP/3 holds a long value to the client's own limit and resets the stream past it, so only the split value is refused. */
const h3Checks = (t: Suite, rig: Rig, key: Secret<u8[]>): void => {
  const value: u8[] = hostile(false)
  const c = new QuicClient(rig)
  t.ok("HTTP/3: the handshake, ALPN h3", c.connect("h3", h3ClientParams(new H3Limits()), key))
  c.send(CLIENT_CONTROL, h3Cat([h3Varint(H3_STREAM_CONTROL), h3ClientSettings(n64(-1))]), false)
  c.send(CLIENT_ENCODER, h3Varint(H3_STREAM_QPACK_ENCODER), false)
  c.send(CLIENT_DECODER, h3Varint(H3_STREAM_QPACK_DECODER), false)
  let id: i64 = 0
  for (const mode of [REFLECT_SEND, REFLECT_STREAM, REFLECT_STEP, REFLECT_TYPE]) {
    aim(rig, mode, value)
    c.send(id, h3Get("/reflect"), true)
    const label: string = `HTTP/3, CR LF, ${modeName(mode)}`
    t.ok(`${label}: answered and ended`, c.turnUntil(key, id, false))
    const got = h3Answer(c.stream(id))
    t.eqStr(`${label}: 500`, got.status, "500")
    t.ok(`${label}: nothing of the value is sent`, got.fields.indexOf("set-cookie") < 0)
    t.eqI32(`${label}: HANDLER_REFUSED`, rig.reflectResult, HANDLER_REFUSED)
    c.send(id + 4, h3Get("/hello"), true)
    c.turnUntil(key, id + 4, false)
    t.eqStr(`${label}: the connection serves the next request`, h3Answer(c.stream(id + 4)).status, "200")
    id = id + 8
  }
}

export const main = (): i32 => {
  const t = new Suite("http server refused")
  const key: Secret<u8[]> = secret(leafPrivate())
  const rig = new Rig(rigLimits(POOL), true, toI32(4))
  t.eqStr("whyRefused before any refusal", rig.h.whyRefused(), "")
  h1Checks(t, rig, key, false)
  h1Checks(t, rig, key, true)
  t.ok("whyRefused names the call", rig.h.whyRefused().indexOf("HttpServer.start: ") === 0)
  h2cChecks(t, rig, key, false)
  h2cChecks(t, rig, key, true)
  h3Checks(t, rig, key)
  wipe(key)
  return t.done()
}
