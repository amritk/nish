// `nish/net/http-server` over HTTP/2 over TLS, h2c and HTTP/3, in one process
// over loopback: the scripted clients of `tests/link/net_interop_server`
// against one `HttpServer` holding all three listeners, so the program of
// `rig.ts` answers each carrier through the same calls.
//
//   1. HTTP/2 over TLS: a text route, a parameter as JSON, a body echoed, a
//      404 as problem+json, and `alt-svc` naming the HTTP/3 port on each.
//   2. h2c: the same requests, answered alike, with no `alt-svc`.
//   3. HTTP/3: the same requests, answered alike, with no `alt-svc`.
//   4. A stream reset while its response waits for flow-control window: the
//      request goes back to the pool, so a server whose pool holds one
//      request answers the next stream rather than refusing it.
//   5. `altSvcMaxAge` 0: `alt-svc: clear` over TLS, still none over h2c; an
//      h2c connection silent before its preface is closed by
//      `prefaceTimeout`, and one silent after it by `idleTimeout`.
//   6. A server with no TLS or QUIC listener turns by `wait`, no key lent.
//   7. Trailers over HTTP/2 over TLS and h2c: after a body, with no body, and
//      after a body that waits for flow-control window; more fields than
//      `maxResponseFields` and a section too large for the output each reset
//      the stream.
//   8. HTTP/3, a body that waits for stream credit: the server's turns offer
//      the full stream nothing until MAX_STREAM_DATA makes room, read the
//      clock once each, and then the whole body arrives.
//   9. The `date` of HTTP/2 over TLS and h2c: a request answered late, one
//      answered at the next turn and a fresh one each name the second they
//      are answered in; a turn reads the clock once, and each answer the
//      program gives once more. So do an answer the server gives by itself
//      and the 431 for a header list past the limit.
//  10. HTTP/3, answers later than the turn that took their requests: each
//      head carries the second it leaves in, and a response already started
//      reads no clock for the rest of its body.
import { Secret, secret, wipe } from "nish:secret"
import { Suite } from "nish/testing"
import { H2_CANCEL, H2_FLAG_END_STREAM } from "nish/net/http2-frame"
import { H3_FRAME_DATA, H3_FRAME_HEADERS, H3_STREAM_CONTROL, H3_STREAM_QPACK_DECODER, H3_STREAM_QPACK_ENCODER } from "nish/net/http3-frame"
import { QpackEncoder } from "nish/net/qpack"
import { QUIC_FRAME_PING } from "nish/net/quic-frame"
import { n32, n64 } from "../net_quic_frame/typed"
import { leafPrivate } from "../net_tls_common/server"
import { textOf } from "../crypto_x509/hex"
import { Wire, getOf, postOf } from "../net_http2/peer"
import { CLIENT_CONTROL, CLIENT_DECODER, CLIENT_ENCODER, H3Limits, h3Cat, h3ClientParams, h3ClientSettings, h3Frame, h3Section, h3Varint } from "../net_http3/peer"
import { H2cClient, H2TlsClient, QuicClient, TURNS, h3Answer } from "./client"
import { HANDLER_DROPPED, HANDLER_SENT } from "nish/net/handler"
import { HTTP1_CHUNKED } from "nish/net/http1-codec"
import { HttpDate } from "nish/net/http1-server"
import { HttpServerRequest } from "nish/net/http-server"
import { RIG_BIG, Rig, rigLimits } from "./rig"

/** The HEADERS frame of an HTTP/3 request with these pseudo-headers, then `names`/`values`. */
const request = (method: string, path: string, names: string[], values: string[]): u8[] => {
  const allNames: string[] = [":method", ":scheme", ":authority", ":path"]
  const allValues: string[] = [method, "https", "localhost", path]
  for (let k: i32 = 0; k < toI32(names.length) && k < toI32(values.length); k++) {
    allNames.push(names[k])
    allValues.push(values[k])
  }
  return h3Frame(H3_FRAME_HEADERS, h3Section(new QpackEncoder(), allNames, allValues))
}

/** HTTP/2 over TLS, one request per stream. */
const h2Checks = (t: Suite, rig: Rig, key: Secret<u8[]>): void => {
  const h2 = new H2TlsClient(rig)
  t.ok("HTTP/2: a TLS handshake offering h2, the server's signature and Finished verified", h2.handshake(rig.h2.port, key) && h2.verified)
  const none: i32[] = []
  const noValues: i64[] = []
  h2.wire.preface()
  h2.wire.settings(none, noValues)
  h2.wire.settingsAck()
  h2.wire.headers(n32(1), getOf("/hello"), H2_FLAG_END_STREAM)
  h2.wire.headers(n32(3), getOf("/users/42"), H2_FLAG_END_STREAM)
  h2.wire.headers(n32(5), postOf("/echo", n32(5)), 0)
  h2.wire.data(n32(5), "hello", H2_FLAG_END_STREAM)
  h2.wire.headers(n32(7), getOf("/missing"), H2_FLAG_END_STREAM)
  h2.flush(key, null, null)
  // SETTINGS, WINDOW_UPDATE and the ack, then HEADERS and one DATA frame,
  // the body with END_STREAM on it, on each of the four streams.
  const frames: string = h2.awaitFrames(n32(11), key, null, null)
  const alt: string = `alt-svc=h3=":${rig.quicPort}"; ma=86400`
  t.ok("a GET of /hello: 200 and its body", frames.indexOf("HEADERS 1 :status=200 ") >= 0 && frames.indexOf(`DATA 1 6 "hello\n"`) >= 0)
  t.ok("with alt-svc naming the HTTP/3 port, and its content-length", frames.indexOf(`content-type=text/plain ${alt} content-length=6;`) >= 0)
  t.ok("a GET of /users/42: the parameter as JSON", frames.indexOf(`content-type=application/json ${alt} content-length=9;`) >= 0 && frames.indexOf(`DATA 3 9 "{"id":42}"`) >= 0)
  t.ok("a POST of /echo: its body echoed", frames.indexOf("HEADERS 5 :status=200 ") >= 0 && frames.indexOf(`DATA 5 5 "hello"`) >= 0)
  t.ok("a GET of a path no route has: 404 as problem+json", frames.indexOf("HEADERS 7 :status=404 ") >= 0 && frames.indexOf(`content-type=application/problem+json ${alt} content-length=55;`) >= 0 && frames.indexOf("DATA 7 55 end") >= 0)
  t.ok("every stream ended", frames.indexOf(`DATA 1 6 "hello\n" end`) >= 0 && frames.indexOf(`DATA 3 9 "{"id":42}" end`) >= 0 && frames.indexOf(`DATA 5 5 "hello" end`) >= 0 && frames.indexOf("DATA 7 55 end") >= 0)
}

/** The four requests of `h2Checks`, on streams 1, 3, 5 and 7 of `wire`, after the preface and SETTINGS. */
const fourRequests = (wire: Wire): void => {
  const none: i32[] = []
  const noValues: i64[] = []
  wire.preface()
  wire.settings(none, noValues)
  wire.settingsAck()
  wire.headers(n32(1), getOf("/hello"), H2_FLAG_END_STREAM)
  wire.headers(n32(3), getOf("/users/42"), H2_FLAG_END_STREAM)
  wire.headers(n32(5), postOf("/echo", n32(5)), 0)
  wire.data(n32(5), "hello", H2_FLAG_END_STREAM)
  wire.headers(n32(7), getOf("/missing"), H2_FLAG_END_STREAM)
}

/** h2c, prior knowledge: `h2Checks`'s requests, answered alike, with no `alt-svc`. */
const h2cChecks = (t: Suite, rig: Rig, key: Secret<u8[]>): void => {
  const c = new H2cClient(rig)
  t.ok("h2c: a connection to the cleartext listener", c.connect(rig.h2.h2cPort))
  fourRequests(c.wire)
  c.flush(key)
  const frames: string = c.awaitFrames(n32(11), key)
  t.ok("a GET of /hello: 200, its body, its content-length and no alt-svc", frames.indexOf("HEADERS 1 :status=200 ") >= 0 && frames.indexOf("content-type=text/plain content-length=6;") >= 0 && frames.indexOf(`DATA 1 6 "hello\n"`) >= 0)
  t.ok("a GET of /users/42: the parameter as JSON", frames.indexOf("content-type=application/json content-length=9;") >= 0 && frames.indexOf(`DATA 3 9 "{"id":42}"`) >= 0)
  t.ok("a POST of /echo: its body echoed", frames.indexOf("HEADERS 5 :status=200 ") >= 0 && frames.indexOf(`DATA 5 5 "hello"`) >= 0)
  t.ok("a GET of a path no route has: 404 as problem+json", frames.indexOf("HEADERS 7 :status=404 ") >= 0 && frames.indexOf("content-type=application/problem+json content-length=55;") >= 0 && frames.indexOf("DATA 7 55 end") >= 0)
  t.ok("every stream ended, and no alt-svc on any", frames.indexOf("DATA 7 55 end") >= 0 && frames.indexOf("alt-svc") < 0)
}

/** `altSvcMaxAge` 0, and the two timeouts of an h2c connection. */
const clearChecks = (t: Suite, key: Secret<u8[]>): void => {
  const limits = rigLimits(n32(16))
  limits.altSvcMaxAge = 0
  const rig = new Rig(limits, true, toI32(4))
  const h2 = new H2TlsClient(rig)
  t.ok("altSvcMaxAge 0: the TLS handshake", h2.handshake(rig.h2.port, key) && h2.verified)
  fourRequests(h2.wire)
  h2.flush(key, null, null)
  t.ok("HTTP/2 over TLS says alt-svc: clear", h2.awaitFrames(n32(11), key, null, null).indexOf("content-type=text/plain alt-svc=clear content-length=6;") >= 0)
  const c = new H2cClient(rig)
  c.connect(rig.h2.h2cPort)
  fourRequests(c.wire)
  c.flush(key)
  const frames: string = c.awaitFrames(n32(11), key)
  t.ok("h2c says nothing of alt-svc", frames.indexOf("content-type=text/plain content-length=6;") >= 0 && frames.indexOf("alt-svc") < 0)
  // Each timer on its own server, the other one a minute: a close inside
  // `TURNS` is the short timer firing, not the other.
  const prefaceLimits = rigLimits(n32(16))
  prefaceLimits.prefaceTimeout = 300
  prefaceLimits.idleTimeout = 60000
  const prefaceRig = new Rig(prefaceLimits, true, toI32(4))
  const silent = new H2cClient(prefaceRig)
  silent.connect(prefaceRig.h2.h2cPort)
  t.ok("an h2c connection that never sends its preface is closed by prefaceTimeout", silent.awaitClose(TURNS, key))
  const idleLimits = rigLimits(n32(16))
  idleLimits.prefaceTimeout = 60000
  idleLimits.idleTimeout = 300
  const idleRig = new Rig(idleLimits, true, toI32(4))
  const idle = new H2cClient(idleRig)
  idle.connect(idleRig.h2.h2cPort)
  const none: i32[] = []
  const noValues: i64[] = []
  idle.wire.preface()
  idle.wire.settings(none, noValues)
  idle.flush(key)
  t.ok("one silent after its preface is closed by idleTimeout", idle.awaitClose(TURNS, key) && idle.log.take().indexOf("SETTINGS") >= 0)
}

/** A server with no TLS or QUIC listener needs no key: its loop turns by `wait`. */
const waitChecks = (t: Suite, key: Secret<u8[]>): void => {
  const rig = new Rig(rigLimits(n32(16)), false, toI32(4))
  const c = new H2cClient(rig)
  t.ok("no TLS listener: an h2c connection", c.connect(rig.h2.h2cPort))
  fourRequests(c.wire)
  c.flush(key)
  const frames: string = c.awaitFrames(n32(11), key)
  t.ok("wait serves it: /hello answered and every stream ended", frames.indexOf(`DATA 1 6 "hello\n"`) >= 0 && frames.indexOf("DATA 7 55 end") >= 0)
}

/** A reset of a stream still flushing its response hands its request back. */
const h2ResetFlushing = (t: Suite, key: Secret<u8[]>): void => {
  const rig = new Rig(rigLimits(n32(1)), true, toI32(4))
  const h2 = new H2TlsClient(rig)
  t.ok("a server with a pool of one: the TLS handshake", h2.handshake(rig.h2.port, key) && h2.verified)
  const none: i32[] = []
  const noValues: i64[] = []
  h2.wire.preface()
  h2.wire.settings(none, noValues)
  h2.wire.settingsAck()
  h2.wire.headers(n32(1), getOf("/big"), H2_FLAG_END_STREAM)
  h2.flush(key, null, null)
  // SETTINGS, WINDOW_UPDATE and the ack, then HEADERS and the first of the
  // 65535 bytes the stream's window lets out.
  const first: string = h2.awaitFrames(n32(5), key, null, null)
  t.ok("a GET of /big: 200, and the body waits for window", first.indexOf("HEADERS 1 :status=200 ") >= 0 && first.indexOf("DATA 1 ") >= 0 && first.indexOf(" end") < 0)
  h2.wire.rst(n32(1), H2_CANCEL)
  // /big spent the connection's window too: open it for stream 3's body.
  h2.wire.windowUpdate(n32(0), n32(65535))
  h2.wire.headers(n32(3), getOf("/hello"), H2_FLAG_END_STREAM)
  h2.flush(key, null, null)
  // The rest of the window's DATA may still come first: read until stream 3 ends.
  let next: string = ""
  for (let round: i32 = 0; round < 8 && next.indexOf(`DATA 3 6 "hello\n" end`) < 0 && !h2.closed; round++) {
    next = `${next}; ${h2.awaitFrames(n32(1), key, null, null)}`
  }
  t.ok("the reset handed the request back: the next stream is answered, not refused", next.indexOf("HEADERS 3 :status=200 ") >= 0 && next.indexOf(`DATA 3 6 "hello\n" end`) >= 0 && next.indexOf("RST_STREAM 3") < 0)
}

/** HTTP/3, one request per stream. */
const h3Checks = (t: Suite, rig: Rig, key: Secret<u8[]>): void => {
  const h3 = new QuicClient(rig)
  t.ok("HTTP/3: the handshake through the listener into a slot, ALPN h3", h3.connect("h3", h3ClientParams(new H3Limits()), key))
  h3.send(CLIENT_CONTROL, h3Cat([h3Varint(H3_STREAM_CONTROL), h3ClientSettings(n64(-1))]), false)
  h3.send(CLIENT_ENCODER, h3Varint(H3_STREAM_QPACK_ENCODER), false)
  h3.send(CLIENT_DECODER, h3Varint(H3_STREAM_QPACK_DECODER), false)
  const noNames: string[] = []
  h3.send(n64(0), request("GET", "/hello", noNames, noNames), true)
  t.ok("a GET of /hello answered and ended", h3.turnUntil(key, n64(0), false))
  const hello = h3Answer(h3.stream(n64(0)))
  t.eqStr("200 hello", `${hello.status} ${hello.body}`, "200 hello\n")
  h3.send(n64(4), request("GET", "/users/42", noNames, noNames), true)
  t.ok("a GET of /users/42 answered and ended", h3.turnUntil(key, n64(4), false))
  const user = h3Answer(h3.stream(n64(4)))
  t.eqStr("200 with the parameter as JSON", `${user.status} ${user.body}`, `200 {"id":42}`)
  h3.send(n64(8), h3Cat([request("POST", "/echo", ["content-length"], ["5"]), h3Frame(H3_FRAME_DATA, [104, 101, 108, 108, 111])]), true)
  t.ok("a POST of /echo answered and ended", h3.turnUntil(key, n64(8), false))
  const echo = h3Answer(h3.stream(n64(8)))
  t.eqStr("200 with its body echoed", `${echo.status} ${echo.body}`, "200 hello")
  h3.send(n64(12), request("GET", "/missing", noNames, noNames), true)
  t.ok("a GET of a path no route has answered and ended", h3.turnUntil(key, n64(12), false))
  const missing = h3Answer(h3.stream(n64(12)))
  t.eqStr("404 as problem+json", `${missing.status} ${missing.body}`, `404 {"type":"about:blank","title":"Not Found","status":404}`)
}

/**
 * Turns the server, acknowledging what it sent, until stream 0 has carried
 * `size` bytes, or for `TURNS` turns. Answers how many it has.
 */
const h3Fill = (h3: QuicClient, key: Secret<u8[]>, size: i32): i32 => {
  for (let turn: i32 = 0; turn < TURNS && toI32(h3.stream(n64(0)).data.length) < size; turn++) {
    h3.packet([toU8(QUIC_FRAME_PING)])
    h3.pump(key)
    // Nothing wakes this one early, so a packet the pacer holds has time to go.
    h3.pump(key)
  }
  return toI32(h3.stream(n64(0)).data.length)
}

/** The turns a waiting stream is watched for. */
const WATCHED: i32 = 8

/** A body longer than the credit the client gives its stream: offered again only once there is room. */
const h3BlockedBody = (t: Suite, rig: Rig, key: Secret<u8[]>): void => {
  const limits = new H3Limits()
  limits.clientStreamData = n64(20000)
  const h3 = new QuicClient(rig)
  t.ok("HTTP/3, 20000 bytes of credit a stream: the handshake", h3.connect("h3", h3ClientParams(limits), key))
  h3.send(CLIENT_CONTROL, h3Cat([h3Varint(H3_STREAM_CONTROL), h3ClientSettings(n64(-1))]), false)
  h3.send(CLIENT_ENCODER, h3Varint(H3_STREAM_QPACK_ENCODER), false)
  h3.send(CLIENT_DECODER, h3Varint(H3_STREAM_QPACK_DECODER), false)
  const noNames: string[] = []
  h3.send(n64(0), request("GET", "/big", noNames, noNames), true)
  t.eqI32("a GET of /big: the stream carries its credit and stops", h3Fill(h3, key, n32(20000)), n32(20000))
  // The last bytes' acknowledgement empties the send buffer, which the body then fills.
  for (let turn: i32 = 0; turn < WATCHED; turn++) {
    h3.packet([toU8(QUIC_FRAME_PING)])
    h3.pump(key)
  }
  const offers: i64 = rig.h.http3BodyOffers()
  let once: boolean = true
  for (let turn: i32 = 0; turn < WATCHED; turn++) {
    const reads: i64 = rig.h.http3ClockReads()
    h3.packet([toU8(QUIC_FRAME_PING)])
    h3.pump(key)
    once = once && rig.h.http3ClockReads() - reads === n64(1)
  }
  t.ok("turns that serve the connection meanwhile offer the full stream nothing", offers > n64(0) && rig.h.http3BodyOffers() === offers)
  t.ok("and each reads the clock for the Date once", once)
  h3.credit(n64(0), n64(200000))
  h3Fill(h3, key, RIG_BIG)
  t.ok("MAX_STREAM_DATA: the rest of the body, and the stream ended", h3.stream(n64(0)).fin)
  const big = h3Answer(h3.stream(n64(0)))
  t.eqStr("200 with every byte of it", `${big.status} ${big.body.length}`, `200 ${RIG_BIG}`)
}

/** How long the program holds its answers: over two seconds, so a `Date` kept from the turn that took them names another second. */
const LATE_MS: i64 = 2100

/** The response's `date` names a second from `since` to now, both in milliseconds since 1970. */
const datedSince = (answer: string, since: i64): boolean => {
  const date = new HttpDate()
  const now: i64 = toI64(Date.now())
  for (let ms: i64 = since; ms / 1000 <= now / 1000; ms += 1000) {
    date.pin(ms)
    if (answer.indexOf(`date=${textOf(date.current())}`) >= 0) {
      return true
    }
  }
  return false
}

/**
 * Responses the program answers over two seconds after the turn that took their
 * requests, with no turn of the loop between: `send` and `start` from outside
 * the loop, and `/defer`'s `send` ahead of the next turn.
 */
const h3LateDates = (t: Suite, rig: Rig, key: Secret<u8[]>): void => {
  const h3 = new QuicClient(rig)
  t.ok("HTTP/3, late answers: the handshake", h3.connect("h3", h3ClientParams(new H3Limits()), key))
  h3.send(CLIENT_CONTROL, h3Cat([h3Varint(H3_STREAM_CONTROL), h3ClientSettings(n64(-1))]), false)
  h3.send(CLIENT_ENCODER, h3Varint(H3_STREAM_QPACK_ENCODER), false)
  h3.send(CLIENT_DECODER, h3Varint(H3_STREAM_QPACK_DECODER), false)
  const noNames: string[] = []
  const noFields: u8[][] = []
  h3.send(n64(0), request("GET", "/slow", noNames, noNames), true)
  h3.send(n64(4), request("GET", "/slow", noNames, noNames), true)
  for (let turn: i32 = 0; turn < TURNS && toI32(rig.held.length) < 2; turn++) {
    h3.pump(key)
  }
  // Last, and one turn at a time: the turn after the one that takes it answers it.
  h3.send(n64(8), request("GET", "/defer", noNames, noNames), true)
  for (let turn: i32 = 0; turn < TURNS && toI32(rig.deferred.length) < 1; turn++) {
    h3.pump(key)
  }
  const waiting: boolean = toI32(rig.held.length) === 2 && toI32(rig.deferred.length) === 1
  t.ok("two requests held and one deferred", waiting)
  if (!waiting) {
    return
  }
  const until: i64 = toI64(Date.now()) + LATE_MS
  while (toI64(Date.now()) < until) {
    // The program is busy elsewhere: the server's loop does not turn.
  }
  const since: i64 = toI64(Date.now())
  const streamed: HttpServerRequest = rig.held[1]
  rig.held.pop()
  const started: boolean = rig.h.start(streamed, 200, noFields, noFields, HTTP1_CHUNKED) === HANDLER_SENT
  const reads: i64 = rig.h.http3ClockReads()
  const wrote: boolean = rig.h.write(streamed, rig.hello, n32(0), toI32(rig.hello.length)) === HANDLER_SENT
  const ended: boolean = rig.h.end(streamed) === HANDLER_SENT
  t.ok("a streamed answer's body and end read no clock", started && wrote && ended && rig.h.http3ClockReads() === reads)
  rig.answerHeld()
  t.ok("and a whole answer outside the loop reads it once", rig.h.http3ClockReads() - reads === n64(1))
  t.ok("the three answered and ended", h3.turnUntil(key, n64(0), false) && h3.turnUntil(key, n64(4), false) && h3.turnUntil(key, n64(8), false))
  const whole = h3Answer(h3.stream(n64(0)))
  const parts = h3Answer(h3.stream(n64(4)))
  const deferred = h3Answer(h3.stream(n64(8)))
  t.eqStr("each 200 hello", `${whole.status} ${whole.body}${parts.status} ${parts.body}${deferred.status} ${deferred.body}`, "200 hello\n200 hello\n200 hello\n")
  t.ok("send from outside the loop: the Date is the second it left in", datedSince(whole.fields, since))
  t.ok("start from outside the loop: likewise", datedSince(parts.fields, since))
  t.ok("send ahead of the next turn: likewise", datedSince(deferred.fields, since))
}

/** The five trailer requests on streams 1, 3, 5, 7 and 9 of `wire`, after the preface and SETTINGS: the last a HEAD. */
const trailerRequests = (wire: Wire): void => {
  const none: i32[] = []
  const noValues: i64[] = []
  wire.preface()
  wire.settings(none, noValues)
  wire.settingsAck()
  wire.headers(n32(1), getOf("/trailers"), H2_FLAG_END_STREAM)
  wire.headers(n32(3), getOf("/trailers-bare"), H2_FLAG_END_STREAM)
  wire.headers(n32(5), getOf("/trailers-many"), H2_FLAG_END_STREAM)
  wire.headers(n32(7), getOf("/trailers-huge"), H2_FLAG_END_STREAM)
  wire.headers(n32(9), [":method", "HEAD", ":scheme", "https", ":path", "/trailers", ":authority", "example.com"], H2_FLAG_END_STREAM)
}

/** What the trailer requests of `trailerRequests` read back as, on one carrier. */
const trailerFrames = (t: Suite, rig: Rig, carrier: string, frames: string): void => {
  const trailer: string = "grpc-status=0 grpc-message=ok"
  t.ok(`${carrier}: /trailers: its body, a DATA frame that does not end the stream`, frames.indexOf("HEADERS 1 :status=200 ") >= 0 && frames.indexOf(`DATA 1 6 "hello\n";`) >= 0 && frames.indexOf(`DATA 1 6 "hello\n" end`) < 0)
  t.ok(`${carrier}: then the trailer section, a HEADERS frame with END_STREAM`, frames.indexOf(`HEADERS 1 end ${trailer}`) >= 0 && frames.indexOf(`DATA 1 0`) < 0)
  t.ok(`${carrier}: /trailers-bare: the head, then the trailer section, and no DATA`, frames.indexOf("HEADERS 3 :status=200 ") >= 0 && frames.indexOf(`HEADERS 3 end ${trailer}`) >= 0 && frames.indexOf("DATA 3 ") < 0)
  t.ok(`${carrier}: more trailer fields than maxResponseFields reset the stream`, frames.indexOf("RST_STREAM 5") >= 0 && frames.indexOf("HEADERS 5 end") < 0)
  t.ok(`${carrier}: a trailer section too large for the output resets the stream`, frames.indexOf("RST_STREAM 7") >= 0 && frames.indexOf("HEADERS 7 end") < 0)
  t.ok(`${carrier}: a HEAD of /trailers: the head ends the stream, and no trailer section follows`, frames.indexOf("HEADERS 9 end :status=200 ") >= 0 && frames.indexOf(`HEADERS 9 end ${trailer}`) < 0 && frames.indexOf("DATA 9 ") < 0)
  const results: i32[] = rig.trailerResults
  t.ok(`${carrier}: trailers answered SENT, SENT, DROPPED, SENT, SENT`, toI32(results.length) === 5 && results[0] === HANDLER_SENT && results[1] === HANDLER_SENT && results[2] === HANDLER_DROPPED && results[3] === HANDLER_SENT && results[4] === HANDLER_SENT)
}

/** Trailers over HTTP/2 over TLS and over h2c, each on a server of its own. */
const trailerChecks = (t: Suite, key: Secret<u8[]>): void => {
  const rig = new Rig(rigLimits(n32(32)), true, toI32(4))
  const h2 = new H2TlsClient(rig)
  t.ok("trailers: the TLS handshake", h2.handshake(rig.h2.port, key) && h2.verified)
  trailerRequests(h2.wire)
  h2.flush(key, null, null)
  trailerFrames(t, rig, "HTTP/2", h2.awaitFrames(n32(13), key, null, null))
  const clear = new Rig(rigLimits(n32(32)), true, toI32(4))
  const c = new H2cClient(clear)
  t.ok("trailers: an h2c connection", c.connect(clear.h2.h2cPort))
  trailerRequests(c.wire)
  c.flush(key)
  trailerFrames(t, clear, "h2c", c.awaitFrames(n32(13), key))
}

/** Whether a DATA frame in the joined `frames` carries END_STREAM. */
const dataEnds = (frames: string): boolean => {
  let at: i32 = frames.indexOf("DATA ")
  while (at >= 0) {
    const stop: i32 = frames.indexOf("; ", at)
    const frame: string = stop < 0 ? frames.substring(at) : frames.substring(at, stop)
    if (frame.endsWith(" end")) {
      return true
    }
    at = frames.indexOf("DATA ", at + 1)
  }
  return false
}

/** Trailers behind a body that waits for flow-control window go once its last byte does. */
const trailerWindow = (t: Suite, key: Secret<u8[]>): void => {
  const rig = new Rig(rigLimits(n32(4)), true, toI32(4))
  const c = new H2cClient(rig)
  t.ok("trailers behind the window: an h2c connection", c.connect(rig.h2.h2cPort))
  const none: i32[] = []
  const noValues: i64[] = []
  c.wire.preface()
  c.wire.settings(none, noValues)
  c.wire.settingsAck()
  c.wire.headers(n32(1), getOf("/trailers-big"), H2_FLAG_END_STREAM)
  c.flush(key)
  const first: string = c.awaitFrames(n32(5), key)
  t.ok("a GET of /trailers-big: 200, the body waits for window, no trailers yet", first.indexOf("HEADERS 1 :status=200 ") >= 0 && first.indexOf("DATA 1 ") >= 0 && first.indexOf("HEADERS 1 end") < 0)
  t.ok("trailers answered SENT while the body waits", toI32(rig.trailerResults.length) === 1 && rig.trailerResults[0] === HANDLER_SENT)
  c.wire.windowUpdate(n32(0), n32(65535))
  c.wire.windowUpdate(n32(1), n32(65535))
  c.flush(key)
  let next: string = ""
  for (let round: i32 = 0; round < 8 && next.indexOf("HEADERS 1 end") < 0 && !c.closed; round++) {
    next = `${next}; ${c.awaitFrames(n32(1), key)}`
  }
  t.ok("the rest of the body, no DATA frame ending the stream", next.indexOf("DATA 1 ") >= 0 && !dataEnds(`${first}; ${next}`))
  t.ok("then the trailer section with END_STREAM", next.indexOf("HEADERS 1 end grpc-status=0 grpc-message=ok") >= 0)
}

/** Trailers for a stream the client reset after the head answer HANDLER_DROPPED. */
const trailerDropped = (t: Suite, key: Secret<u8[]>): void => {
  const rig = new Rig(rigLimits(n32(4)), true, toI32(4))
  const c = new H2cClient(rig)
  t.ok("trailers after a reset: an h2c connection", c.connect(rig.h2.h2cPort))
  const none: i32[] = []
  const noValues: i64[] = []
  c.wire.preface()
  c.wire.settings(none, noValues)
  c.wire.settingsAck()
  c.wire.headers(n32(1), getOf("/trailers-hold"), H2_FLAG_END_STREAM)
  c.flush(key)
  const head: string = c.awaitFrames(n32(4), key)
  t.ok("a GET of /trailers-hold: the head, and the stream left open", head.indexOf("HEADERS 1 :status=200 ") >= 0 && head.indexOf("HEADERS 1 end") < 0 && toI32(rig.streaming.length) === 1)
  if (toI32(rig.streaming.length) !== 1) {
    t.ok("once the client resets the stream, the held request reads hungUp", false)
    t.ok("and trailers answers HANDLER_DROPPED", false)
    return
  }
  const r: HttpServerRequest = rig.streaming[0]
  c.wire.rst(n32(1), H2_CANCEL)
  c.flush(key)
  for (let turn: i32 = 0; turn < TURNS && !rig.h.hungUp(r); turn++) {
    rig.step(n32(5), key, null, null)
  }
  t.ok("once the client resets the stream, the held request reads hungUp", rig.h.hungUp(r))
  t.ok("and trailers answers HANDLER_DROPPED", rig.h.trailers(r, rig.trailerNames, rig.trailerValues) === HANDLER_DROPPED)
}

/** Sun, 06 Nov 1994 08:49:37 GMT, in milliseconds since 1970: RFC 9110's own example. */
const DATE_BEFORE: i64 = 784111777000

/** How far the clock moves while an answer is owed, in milliseconds. */
const DATE_MOVED: i64 = 7000

/** Empty fields enough to pass the server's limit on a header list, which counts 32 bytes for each, in one frame. */
const LARGE_FIELDS: i32 = 600

/** How many requests the clock-read check sends at once. */
const BATCH: i32 = 4

/** Whether the HEADERS of stream `id` in the joined `frames` carry `date=` with `want`. */
const dated = (frames: string, id: i32, want: string): boolean => {
  const at: i32 = frames.indexOf(`HEADERS ${id} `)
  if (at < 0) {
    return false
  }
  const stop: i32 = frames.indexOf("; ", at)
  return (stop < 0 ? frames.substring(at) : frames.substring(at, stop)).indexOf(`date=${want}`) >= 0
}

/** One client connection of either HTTP/2 carrier, so each check below is written once for both. */
class DateClient {
  rig: Rig
  tls: H2TlsClient | null
  clear: H2cClient | null
  wire: Wire

  constructor(rig: Rig, tls: H2TlsClient | null, clear: H2cClient | null, wire: Wire) {
    this.rig = rig
    this.tls = tls
    this.clear = clear
    this.wire = wire
  }

  /** Sends what `wire` holds, then turns the server until `n` frames are back; answers them joined. */
  exchange(n: i32, key: Secret<u8[]>): string {
    const tls: H2TlsClient | null = this.tls
    if (tls !== null) {
      tls.flush(key, null, null)
      return tls.awaitFrames(n, key, null, null)
    }
    const clear: H2cClient | null = this.clear
    if (clear === null) {
      return ""
    }
    clear.flush(key)
    return clear.awaitFrames(n, key)
  }
}

/** The `date` of answers given after the clock moved, and the clock reads they cost, on one carrier. */
const dateChecks = (t: Suite, carrier: string, c: DateClient, key: Secret<u8[]>): void => {
  const rig: Rig = c.rig
  const wire: Wire = c.wire
  const none: i32[] = []
  const noValues: i64[] = []
  wire.preface()
  wire.settings(none, noValues)
  wire.settingsAck()
  c.exchange(n32(3), key)
  // The wall clock first: a pinned date reads none.
  const quiet: i64 = rig.h.http2ClockReads(c.tls !== null)
  wire.ping("0102030405060708")
  t.ok(`${carrier}: a PING is acknowledged`, c.exchange(n32(1), key).indexOf("PING") >= 0)
  t.eqI64(`${carrier}: and its turn reads the clock once`, rig.h.http2ClockReads(c.tls !== null) - quiet, n64(1))
  const before: i64 = rig.h.http2ClockReads(c.tls !== null)
  for (let k: i32 = 0; k < BATCH; k++) {
    wire.headers(toI32(1 + 2 * k), getOf("/hello"), H2_FLAG_END_STREAM)
  }
  const batch: string = c.exchange(2 * BATCH, key)
  t.ok(`${carrier}: ${BATCH} requests in one write are answered`, batch.indexOf("HEADERS 1 :status=200 ") >= 0 && batch.indexOf("HEADERS 7 :status=200 ") >= 0)
  t.eqI64(`${carrier}: with one clock read for the turn and one per answer`, rig.h.http2ClockReads(c.tls !== null) - before, toI64(1 + BATCH))
  t.ok(`${carrier}: the date pinned`, rig.h.pinHttp2Date(DATE_BEFORE))
  wire.headers(n32(9), getOf("/hello"), H2_FLAG_END_STREAM)
  t.ok(`${carrier}: an answer names the pinned second`, dated(c.exchange(n32(2), key), n32(9), "Sun, 06 Nov 1994 08:49:37 GMT"))
  wire.headers(n32(11), getOf("/slow"), H2_FLAG_END_STREAM)
  wire.ping("0102030405060708")
  c.exchange(n32(1), key)
  rig.h.pinHttp2Date(DATE_BEFORE + DATE_MOVED)
  t.eqI32(`${carrier}: seven seconds on, the held request is answered`, rig.answerHeld(), n32(1))
  t.ok(`${carrier}: and names the second it was answered in`, dated(c.exchange(n32(2), key), n32(11), "Sun, 06 Nov 1994 08:49:44 GMT"))
  wire.headers(n32(13), getOf("/defer"), H2_FLAG_END_STREAM)
  wire.ping("0102030405060708")
  c.exchange(n32(1), key)
  rig.h.pinHttp2Date(DATE_BEFORE + 2 * DATE_MOVED)
  t.ok(`${carrier}: so does one answered before the next turn`, dated(c.exchange(n32(2), key), n32(13), "Sun, 06 Nov 1994 08:49:51 GMT"))
  wire.headers(n32(15), getOf("/hello"), H2_FLAG_END_STREAM)
  rig.h.pinHttp2Date(DATE_BEFORE + 3 * DATE_MOVED)
  t.ok(`${carrier}: and one asked for after the clock moved`, dated(c.exchange(n32(2), key), n32(15), "Sun, 06 Nov 1994 08:49:58 GMT"))
  // Two heads the program never sees: a refusal of `HttpServer`'s own, and the
  // 431 the connection writes while it reads the header block.
  const star: string[] = [":method", "OPTIONS", ":scheme", "https", ":path", "*", ":authority", "example.com"]
  wire.headers(n32(17), star, H2_FLAG_END_STREAM)
  rig.h.pinHttp2Date(DATE_BEFORE + 4 * DATE_MOVED)
  const options: string = c.exchange(n32(1), key)
  t.ok(`${carrier}: an answer the server gives by itself names its second`, options.indexOf("HEADERS 17 end :status=204 ") >= 0 && dated(options, n32(17), "Sun, 06 Nov 1994 08:50:05 GMT"))
  const large: string[] = getOf("/hello")
  for (let k: i32 = 0; k < LARGE_FIELDS; k++) {
    large.push("x-large")
    large.push("")
  }
  wire.headers(n32(19), large, H2_FLAG_END_STREAM)
  rig.h.pinHttp2Date(DATE_BEFORE + 5 * DATE_MOVED)
  const refused: string = c.exchange(n32(1), key)
  t.ok(`${carrier}: and so does the 431 for a header list past the limit`, refused.indexOf("HEADERS 19 end :status=431 ") >= 0 && dated(refused, n32(19), "Sun, 06 Nov 1994 08:50:12 GMT"))
}

/** `dateChecks` over TLS and over h2c, each on a server of its own. */
const dates = (t: Suite, key: Secret<u8[]>): void => {
  const rig = new Rig(rigLimits(n32(16)), true, toI32(4))
  const h2 = new H2TlsClient(rig)
  t.ok("the date: the TLS handshake", h2.handshake(rig.h2.port, key) && h2.verified)
  dateChecks(t, "HTTP/2", new DateClient(rig, h2, null, h2.wire), key)
  const clear = new Rig(rigLimits(n32(16)), true, toI32(4))
  const c = new H2cClient(clear)
  t.ok("the date: an h2c connection", c.connect(clear.h2.h2cPort))
  dateChecks(t, "h2c", new DateClient(clear, null, c, c.wire), key)
}

export const main = (): i32 => {
  const t = new Suite("http server carriers")
  const key: Secret<u8[]> = secret(leafPrivate())
  const rig = new Rig(rigLimits(n32(1024)), true, toI32(4))
  t.ok("the server listens: HTTP/2 over TLS, h2c and HTTP/3", rig.h2.port > 0 && rig.h2.h2cPort > 0 && rig.quicPort > 0)
  h2Checks(t, rig, key)
  h2cChecks(t, rig, key)
  h3Checks(t, rig, key)
  h3BlockedBody(t, rig, key)
  h3LateDates(t, rig, key)
  h2ResetFlushing(t, key)
  clearChecks(t, key)
  waitChecks(t, key)
  trailerChecks(t, key)
  trailerWindow(t, key)
  trailerDropped(t, key)
  dates(t, key)
  wipe(key)
  return t.done()
}
