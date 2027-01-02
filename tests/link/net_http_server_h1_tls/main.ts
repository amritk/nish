// `HttpServer.listenHttp1Tls`: HTTP/1.1 over TLS on its own port, beside a
// cleartext HTTP/1.1 listener and an HTTP/3 one, answered by the same program
// through the same calls, in one process over loopback.
//
//   1. A TLS handshake offering `http/1.1`, then a text route, a parameter as
//      JSON, a body echoed and a 404, keep-alive on one connection, each
//      response carrying `alt-svc` for the HTTP/3 port and each request
//      saying `secure`; a cleartext request beside it does not.
//   2. Warmed, a keep-alive request allocates nothing in the server's
//      `waitSigned` and `send`.
//   3. A client offering no ALPN is served as HTTP/1.1.
//   4. ALPN mismatch: a client offering only `h2` to a listener offering
//      only `http/1.1` is refused with no_application_protocol (alert 120);
//      to one offering both, it is shut down with close_notify after the
//      handshake. No request is taken from either.
//   5. Timeouts: a connection silent after its handshake is closed by the
//      carrier's `idleTimeout`, one whose head stops by its `headTimeout`,
//      and one whose body stops by the server's `bodyTimeout`.
//   6. `drain` closes an idle TLS connection, and one answering an 8 MiB
//      body to a client reading slowly only after its last byte is sent,
//      its next request unread and unanswered or not; a client that trickles
//      for ever goes at `lingerTimeout`, one that sends much at
//      `lingerBytes`, one quiet for `lingerTimeout` at once, unless its next
//      request waits unread or half of it was read; `lingerBytes: 0` leaves
//      the linger of a `Connection: close` answer alone.
//   7. The TLS listener listened first, so its records start at 0: a second
//      connection on record 1, a `Connection: close` answered and shut down
//      with close_notify, and a cleartext request on the records after.
import { Secret, secret, wipe } from "nish:secret"
import { netAddress, netRead, netWrite, tcpConnect } from "nish:net"
import { monotonicNanos } from "nish:process"
import { Suite } from "nish/testing"
import { HttpServerLimits } from "nish/net/http-server"
import { H1_ALPN, Http1Config } from "nish/net/http1-server"
import { H2_ALPN } from "nish/net/http2-tls"
import { TLS_CONTENT_APPLICATION_DATA } from "nish/net/tls/record"
import { leafPrivate } from "../net_tls_common/server"
import { ZERO, ascii, range, sealOne } from "../net_tls_record_common/bytes"
import { textOf } from "../crypto_x509/hex"
import { headerOf } from "../net_serve/client"
import { H1TlsClient } from "./client"
import { BIG_LENGTH, PART_LENGTH, Rig } from "./rig"

/**
 * The most milliseconds a stop may take with a `lingerTimeout` of 300: that
 * and the one-second sweep after it, with room for a slow machine. Under the
 * 9 seconds a linger of 30 times the setting would take.
 */
const STOPPED: i64 = 5000

/** Whether `response` is a 200 whose body is `body`, with `alt-svc` naming `quicPort`. */
const okWith = (response: string, body: string, quicPort: i32): boolean =>
  response.startsWith("HTTP/1.1 200") &&
  response.endsWith(`\r\n\r\n${body}`) &&
  response.indexOf(`alt-svc: h3=":${quicPort}"; ma=86400\r\n`) >= 0

/** One request over the cleartext listener at `port`; the response's text, or empty. */
const plainGet = (rig: Rig, port: i32, key: Secret<u8[]>): string => {
  const addr: u8[] = new Array<u8>(18)
  netAddress(addr, "127.0.0.1", port)
  const fd: i32 = tcpConnect(addr)
  if (fd < 0) {
    return ""
  }
  const out: u8[] = ascii("GET /hello HTTP/1.1\r\nHost: a\r\nConnection: close\r\n\r\n")
  let sent: i32 = 0
  const buf: u8[] = new Array<u8>(4096)
  const got: u8[] = []
  for (let turn: i32 = 0; turn < 2000; turn++) {
    if (sent < toI32(out.length)) {
      const w: i32 = netWrite(fd, out, sent, toI32(out.length) - sent)
      if (w > 0) {
        sent = sent + w
      }
    }
    rig.step(5, key)
    const n: i32 = netRead(fd, buf, ZERO, toI32(buf.length))
    if (n > 0) {
      for (let k: i32 = 0; k < n; k++) {
        got.push(buf[k])
      }
    } else if (n === 0) {
      break
    }
  }
  return textOf(got)
}

/** Steps `rig` until it holds no connection; whether it got there. */
const settles = (rig: Rig, key: Secret<u8[]>): boolean => {
  for (let turn: i32 = 0; turn < 400 && rig.h.connections() > 0; turn++) {
    rig.step(5, key)
  }
  return rig.h.connections() === 0
}

/** 1 and 2: requests over TLS, then the warmed loop. */
const served = (t: Suite, rig: Rig, key: Secret<u8[]>): void => {
  const c = new H1TlsClient(rig)
  t.ok("a TLS handshake offering http/1.1, the server's signature and Finished verified", c.handshake(rig.port, [H1_ALPN], key) && c.verified)
  c.request("GET /hello HTTP/1.1\r\nHost: a\r\n\r\n", key)
  t.ok("a GET of /hello: 200 and its body, with alt-svc naming the HTTP/3 port", okWith(c.response(key), "hello", rig.quicPort))
  c.request("GET /users/42 HTTP/1.1\r\nHost: a\r\n\r\n", key)
  t.ok("a GET of /users/42 on the same connection: the parameter as JSON", okWith(c.response(key), `{"id":42}`, rig.quicPort))
  c.request("POST /echo HTTP/1.1\r\nHost: a\r\nContent-Length: 5\r\n\r\nworld", key)
  t.ok("a POST of /echo: its body echoed", okWith(c.response(key), "world", rig.quicPort))
  c.request("GET /missing HTTP/1.1\r\nHost: a\r\n\r\n", key)
  t.ok("a GET of a path no route has: 404", c.response(key).startsWith("HTTP/1.1 404"))
  t.eqI32("every request was taken, and said secure", rig.secure, 4)
  t.eqI32("of 4 taken", rig.taken, 4)
  const plain: string = plainGet(rig, rig.plainPort, key)
  t.ok("a cleartext GET beside it: 200 hello", plain.startsWith("HTTP/1.1 200") && plain.endsWith("\r\n\r\nhello"))
  t.ok("which did not say secure", rig.taken === 5 && rig.secure === 4)

  // Warm the connection and the server's buffers, then count what the next requests keep.
  for (let k: i32 = 0; k < 4; k++) {
    c.request("GET /hello HTTP/1.1\r\nHost: a\r\n\r\n", key)
    c.response(key)
  }
  const warmed: i64 = rig.kept
  let answered: i32 = 0
  for (let k: i32 = 0; k < 32; k++) {
    c.request("GET /hello HTTP/1.1\r\nHost: a\r\n\r\n", key)
    if (okWith(c.response(key), "hello", rig.quicPort)) {
      answered = answered + 1
    }
  }
  t.eqI32("32 warmed keep-alive requests over TLS, each answered", answered, 32)
  t.eqI64("and the server's waitSigned and send kept 0 arena bytes for them", rig.kept - warmed, toI64(0))
  t.ok("no alert on the connection", toI32(c.alerts.length) === 0 && !c.closed)

  const bare = new H1TlsClient(rig)
  const none: string[] = []
  t.ok("a TLS handshake offering no ALPN", bare.handshake(rig.port, none, key) && bare.verified)
  bare.request("GET /hello HTTP/1.1\r\nHost: a\r\n\r\n", key)
  t.ok("is served as HTTP/1.1: 200 hello", okWith(bare.response(key), "hello", rig.quicPort))

  // 6: drain closes both idle connections.
  rig.h.drain()
  t.ok("drain closes the idle TLS connections", settles(rig, key) && c.untilClosed(key) && bare.untilClosed(key))
}

/** 6: a drain while a response larger than the socket buffers is in flight. */
const drainsLarge = (t: Suite, key: Secret<u8[]>): void => {
  const rig = new Rig(new HttpServerLimits(), [H1_ALPN], new Http1Config(), 4, false)
  const c = new H1TlsClient(rig)
  t.ok("a TLS handshake, then a GET of an 8 MiB body", c.handshake(rig.port, [H1_ALPN], key) && c.verified)
  c.request("GET /big HTTP/1.1\r\nHost: a\r\n\r\n", key)
  // The client reads nothing yet, so the server's socket fills.
  for (let turn: i32 = 0; turn < 50; turn++) {
    rig.step(5, key)
  }
  rig.h.drain()
  const total: i32 = c.count(key)
  const head: string = textOf(c.plain)
  const end: i32 = toI32(head.indexOf("\r\n\r\n"))
  t.ok("drained meanwhile, the server ends the connection once the client has read it all", c.closed)
  c.hangUp()
  t.ok("and closes the slot once the client hangs up", settles(rig, key))
  t.ok("a 200 declaring the whole body", head.startsWith("HTTP/1.1 200") && end > 0 && headerOf(head.slice(0, end), "content-length") === `${BIG_LENGTH}`)
  t.eqI32("every body byte arrived", total - (end + 4), BIG_LENGTH)
  t.eqStr("then close_notify", c.alerts.join(","), "1 0")
}

/** 6: a drain behind an answer whose client has sent its next request, before the drain or `after` it, and reads only then. */
const drainsLate = (t: Suite, key: Secret<u8[]>, after: boolean): void => {
  const what: string = after ? "after the drain" : "before the drain"
  const rig = new Rig(new HttpServerLimits(), [H1_ALPN], new Http1Config(), 4, false)
  const c = new H1TlsClient(rig)
  t.ok(`a GET of a 300,000-byte body, and another request sent ${what}`, c.handshake(rig.port, [H1_ALPN], key))
  c.request("GET /part HTTP/1.1\r\nHost: a\r\n\r\n", key)
  for (let turn: i32 = 0; turn < 50; turn++) {
    rig.step(5, key)
  }
  if (!after) {
    c.request("GET /hello HTTP/1.1\r\nHost: a\r\n\r\n", key)
  }
  rig.h.drain()
  if (after) {
    rig.step(5, key)
    c.request("GET /hello HTTP/1.1\r\nHost: a\r\n\r\n", key)
  }
  const total: i32 = c.count(key)
  const end: i32 = toI32(textOf(c.plain).indexOf("\r\n\r\n"))
  t.eqI32("every body byte still arrives", total - (end + 4), PART_LENGTH)
  t.eqStr("then close_notify", c.alerts.join(","), "1 0")
  t.eqI32("and the late request is not taken", rig.taken, 1)
  c.hangUp()
  t.ok("the slot closes once the client hangs up", settles(rig, key))
}

/** 6: a drain behind an answer its client has left unread for longer than `lingerTimeout`, with its next request just sent, and one more sent `again` after the drain. */
const drainsQuietLate = (t: Suite, key: Secret<u8[]>, again: boolean): void => {
  const config = new Http1Config()
  config.lingerTimeout = 300
  const rig = new Rig(new HttpServerLimits(), [H1_ALPN], config, 4, false)
  const c = new H1TlsClient(rig)
  const what: string = again ? "two more requests, one before the drain and one after" : "another request before the drain"
  t.ok(`lingerTimeout 300: a 300,000-byte answer left unread for longer, then ${what}`, c.handshake(rig.port, [H1_ALPN], key))
  c.request("GET /part HTTP/1.1\r\nHost: a\r\n\r\n", key)
  const until: i64 = monotonicNanos() + 600000000
  while (monotonicNanos() < until) {
    rig.step(20, key)
  }
  c.request("GET /hello HTTP/1.1\r\nHost: a\r\n\r\n", key)
  rig.h.drain()
  if (again) {
    c.request("GET /hello HTTP/1.1\r\nHost: a\r\n\r\n", key)
  }
  const total: i32 = c.count(key)
  const end: i32 = toI32(textOf(c.plain).indexOf("\r\n\r\n"))
  t.eqI32("every body byte still arrives", total - (end + 4), PART_LENGTH)
  t.eqStr("then close_notify", c.alerts.join(","), "1 0")
  t.eqI32("and no late request is taken", rig.taken, 1)
  c.hangUp()
  t.ok("the slot closes once the client hangs up", settles(rig, key))
}

/** 6: a drain behind an unread answer whose client sent half its next request and was then quiet for longer than `lingerTimeout`; it sends the `rest` or never does. */
const drainsHalfHead = (t: Suite, key: Secret<u8[]>, rest: boolean): void => {
  const config = new Http1Config()
  config.lingerTimeout = 300
  const rig = new Rig(new HttpServerLimits(), [H1_ALPN], config, 4, false)
  const c = new H1TlsClient(rig)
  const what: string = rest ? "the rest of it after the drain" : "nothing more"
  t.ok(`lingerTimeout 300: a 300,000-byte answer left unread, half a request, a longer quiet, then ${what}`, c.handshake(rig.port, [H1_ALPN], key))
  c.request("GET /part HTTP/1.1\r\nHost: a\r\n\r\n", key)
  for (let turn: i32 = 0; turn < 50; turn++) {
    rig.step(5, key)
  }
  c.request("GET /hello HTTP/1.1\r\nHo", key)
  const until: i64 = monotonicNanos() + 700000000
  while (monotonicNanos() < until) {
    rig.step(20, key)
  }
  const from: i64 = monotonicNanos()
  rig.h.drain()
  if (rest) {
    c.request("st: a\r\n\r\n", key)
  }
  const total: i32 = c.count(key)
  const end: i32 = toI32(textOf(c.plain).indexOf("\r\n\r\n"))
  t.eqI32("every body byte still arrives", total - (end + 4), PART_LENGTH)
  t.eqStr("then close_notify", c.alerts.join(","), "1 0")
  t.eqI32("and the half request is not taken", rig.taken, 1)
  if (!rest) {
    // The client stays connected: only `lingerTimeout` ends this.
    while (rig.h.connections() > 0 && (monotonicNanos() - from) / 1000000 < STOPPED) {
      rig.step(20, key)
    }
    t.eqI32("the server closes at lingerTimeout and the sweep after it", rig.h.connections(), 0)
  }
  c.hangUp()
  t.ok("the slot closes once the client hangs up", settles(rig, key))
}

/**
 * 6: a drain that finds a client whose handshake is done, quiet for longer than
 * `lingerTimeout`, with no request asked: a browser's spare connection. It is
 * waited for only when it has sent `part` of a record.
 */
const drainsSpare = (t: Suite, key: Secret<u8[]>, part: boolean): void => {
  const config = new Http1Config()
  config.lingerTimeout = 300
  const rig = new Rig(new HttpServerLimits(), [H1_ALPN], config, 4, false)
  const c = new H1TlsClient(rig)
  const what: string = part ? "part of a record" : "nothing"
  t.ok(`lingerTimeout 300: a handshake, then ${what}, and a longer quiet`, c.handshake(rig.port, [H1_ALPN], key))
  if (part) {
    c.send([23, 3, 3, 0, 60, 1, 2, 3], key)
  }
  const until: i64 = monotonicNanos() + 700000000
  while (monotonicNanos() < until) {
    rig.step(20, key)
  }
  t.eqI32("the client is still connected", rig.h.connections(), 1)
  const from: i64 = monotonicNanos()
  rig.h.drain()
  t.eqI32(part ? "the drain waits for the rest" : "the drain ends it at once", rig.h.connections(), part ? 1 : 0)
  while (rig.h.connections() > 0 && (monotonicNanos() - from) / 1000000 < STOPPED) {
    rig.step(20, key)
  }
  t.eqI32("and it is closed by lingerTimeout and the sweep after it", rig.h.connections(), 0)
  t.ok("with close_notify", c.untilClosed(key) && c.alerts.join(",") === "1 0")
  c.hangUp()
}

/** 6: `lingerBytes: 0` turns off the drain's wait alone: a `Connection: close` answer still has the 64 KiB of `TlsTcpServer` behind it. */
const closesWithNoLinger = (t: Suite, key: Secret<u8[]>): void => {
  const config = new Http1Config()
  config.lingerBytes = 0
  const rig = new Rig(new HttpServerLimits(), [H1_ALPN], config, 4, false)
  const c = new H1TlsClient(rig)
  t.ok("lingerBytes 0: a request asking Connection: close", c.handshake(rig.port, [H1_ALPN], key))
  c.request("GET /hello HTTP/1.1\r\nHost: a\r\nConnection: close\r\n\r\n", key)
  for (let turn: i32 = 0; turn < 20; turn++) {
    rig.step(5, key)
  }
  c.request("GET /hello HTTP/1.1\r\nHost: a\r\n\r\n", key)
  for (let turn: i32 = 0; turn < 20; turn++) {
    rig.step(5, key)
  }
  t.eqI32("what the client sends after the answer does not end it", rig.h.connections(), 1)
  t.ok("200 hello", okWith(c.response(key), "hello", rig.quicPort))
  t.ok("then close_notify", c.untilClosed(key) && c.alerts.join(",") === "1 0")
  c.hangUp()
  t.ok("the slot closes once the client hangs up", settles(rig, key))
}

/** 6: what a TLS client sends after the drain is no progress on the answer it leaves unread: `idleTimeout` still ends it. */
const drainsUnread = (t: Suite, key: Secret<u8[]>): void => {
  const config = new Http1Config()
  config.lingerTimeout = 60000
  config.idleTimeout = 1000
  const rig = new Rig(new HttpServerLimits(), [H1_ALPN], config, 4, false)
  const c = new H1TlsClient(rig)
  t.ok("idleTimeout 1000: a 300,000-byte answer left unread", c.handshake(rig.port, [H1_ALPN], key))
  // One record, a few bytes at a time: of whole ones the server holds the first and then reads no more.
  const body: u8[] = new Array<u8>(16000)
  body.fill(toU8(71))
  const from: i64 = monotonicNanos()
  c.request("GET /part HTTP/1.1\r\nHost: a\r\n\r\n", key)
  const record: u8[] = sealOne(c.write, TLS_CONTENT_APPLICATION_DATA, body, ZERO)
  for (let turn: i32 = 0; turn < 20; turn++) {
    rig.step(5, key)
  }
  rig.h.drain()
  let ms: i64 = 0
  let sent: i32 = 0
  while (rig.h.connections() > 0 && ms < STOPPED) {
    if (toI32(ms / 20) >= sent / 50) {
      c.send(range(record, sent, sent + 50), key)
      sent = sent + 50
    }
    rig.step(5, key)
    ms = (monotonicNanos() - from) / 1000000
  }
  t.ok("a client that sends and does not read is closed at idleTimeout", ms >= 900 && ms < STOPPED)
  c.hangUp()
}

/** 6: a turn reads one record, `chunk` bytes of it at a time, so the client's others are still unread when the connection begins to close. */
const drainsRecords = (t: Suite, key: Secret<u8[]>, chunk: i32): void => {
  const config = new Http1Config()
  config.lingerTimeout = 60000
  config.chunkSize = chunk
  const rig = new Rig(new HttpServerLimits(), [H1_ALPN], config, 4, false)
  const c = new H1TlsClient(rig)
  t.ok(`lingerTimeout 60000, chunkSize ${chunk}: a request answered`, c.handshake(rig.port, [H1_ALPN], key))
  c.request("GET /hello HTTP/1.1\r\nHost: a\r\n\r\n", key)
  t.ok("200 hello", okWith(c.response(key), "hello", rig.quicPort))
  for (let k: i32 = 0; k < 3; k++) {
    c.request("GET /hello HTTP/1.1\r\nHost: a\r\n\r\n", key)
  }
  rig.h.drain()
  for (let turn: i32 = 0; turn < 20; turn++) {
    rig.step(5, key)
  }
  t.eqI32("three records unread at the drain are read, and the client waited for", rig.h.connections(), 1)
  t.eqI32("none of them is taken", rig.taken, 1)
  c.hangUp()
  t.ok("the slot closes once the client hangs up", settles(rig, key))
}

/** 6: what TLS has opened and the connection has no room for, more than one read of `chunkSize`, is thrown away whole before the linger. */
const drainsOpened = (t: Suite, key: Secret<u8[]>): void => {
  const config = new Http1Config()
  config.lingerTimeout = 60000
  config.chunkSize = 16
  const rig = new Rig(new HttpServerLimits(), [H1_ALPN], config, 4, false)
  const c = new H1TlsClient(rig)
  t.ok("chunkSize 16: an 8 MiB answer left unread, and 32,000 bytes after the drain", c.handshake(rig.port, [H1_ALPN], key))
  c.request("GET /big HTTP/1.1\r\nHost: a\r\n\r\n", key)
  for (let turn: i32 = 0; turn < 20; turn++) {
    rig.step(5, key)
  }
  rig.h.drain()
  const body: u8[] = new Array<u8>(16000)
  body.fill(toU8(71))
  for (let k: i32 = 0; k < 2; k++) {
    c.send(sealOne(c.write, TLS_CONTENT_APPLICATION_DATA, body, ZERO), key)
  }
  for (let turn: i32 = 0; turn < 20; turn++) {
    rig.step(5, key)
  }
  const total: i32 = c.count(key)
  const end: i32 = toI32(textOf(c.plain).indexOf("\r\n\r\n"))
  t.eqI32("every body byte still arrives", total - (end + 4), BIG_LENGTH)
  for (let turn: i32 = 0; turn < 20; turn++) {
    rig.step(5, key)
  }
  t.eqI32("the client is waited for", rig.h.connections(), 1)
  t.eqI32("nothing of it is taken", rig.taken, 1)
  c.hangUp()
  t.ok("the slot closes once the client hangs up", settles(rig, key))
}

/** 6: how long a TLS client can keep a stopping server. */
const drainsBounded = (t: Suite, key: Secret<u8[]>): void => {
  const config = new Http1Config()
  config.lingerTimeout = 300
  const rig = new Rig(new HttpServerLimits(), [H1_ALPN], config, 4, false)
  const c = new H1TlsClient(rig)
  t.ok("lingerTimeout 300: a request answered", c.handshake(rig.port, [H1_ALPN], key))
  c.request("GET /hello HTTP/1.1\r\nHost: a\r\n\r\n", key)
  t.ok("200 hello", okWith(c.response(key), "hello", rig.quicPort))
  rig.h.drain()
  const from: i64 = monotonicNanos()
  let ms: i64 = 0
  let sent: i64 = 0
  while (rig.h.connections() > 0 && ms < STOPPED) {
    // A record every 10 ms: sent as fast as the loop turns, they would reach `lingerBytes` first.
    if (ms / 10 >= sent) {
      c.request("G", key)
      sent = ms / 10 + 1
    }
    rig.step(5, key)
    ms = (monotonicNanos() - from) / 1000000
  }
  t.ok("a client that trickles after the drain is given lingerTimeout", ms >= 300)
  t.ok("and no longer than that and the sweep after it", ms < STOPPED)
  c.hangUp()

  const quiet = new Rig(new HttpServerLimits(), [H1_ALPN], config, 4, false)
  const q = new H1TlsClient(quiet)
  t.ok("lingerTimeout 300: another request answered", q.handshake(quiet.port, [H1_ALPN], key))
  q.request("GET /hello HTTP/1.1\r\nHost: a\r\n\r\n", key)
  t.ok("200 hello", okWith(q.response(key), "hello", quiet.quicPort))
  const until: i64 = monotonicNanos() + 400000000
  while (monotonicNanos() < until) {
    quiet.step(20, key)
  }
  quiet.h.drain()
  t.eqI32("a client quiet that long is ended by the drain at once", quiet.h.connections(), 0)
  t.ok("with close_notify", q.untilClosed(key) && q.alerts.join(",") === "1 0")
  q.hangUp()
}

/** 6: a TLS client that sends `bytes` after the drain, held to a `lingerBytes` of `limit` alone: whether that `ends` it. */
const drainsBytes = (t: Suite, key: Secret<u8[]>, limit: i32, bytes: i32, ends: boolean): void => {
  const config = new Http1Config()
  config.lingerTimeout = 60000
  config.lingerBytes = limit
  const rig = new Rig(new HttpServerLimits(), [H1_ALPN], config, 4, false)
  const c = new H1TlsClient(rig)
  t.ok(`lingerBytes ${limit}: a request answered`, c.handshake(rig.port, [H1_ALPN], key))
  c.request("GET /hello HTTP/1.1\r\nHost: a\r\n\r\n", key)
  t.ok("200 hello", okWith(c.response(key), "hello", rig.quicPort))
  rig.h.drain()
  const g: string[] = []
  for (let i: i32 = 0; i < 1024; i++) {
    g.push("G")
  }
  const some: string = g.join("")
  for (let sent: i32 = 0; sent < bytes && rig.h.connections() > 0; sent += 1024) {
    c.request(some, key)
    rig.step(5, key)
  }
  const until: i64 = monotonicNanos() + 300000000
  while (rig.h.connections() > 0 && monotonicNanos() < until) {
    rig.step(20, key)
  }
  t.eqI32(`${bytes} bytes sent after the drain ${ends ? "end it" : "do not end it"}`, rig.h.connections(), ends ? 0 : 1)
  c.hangUp()
  t.ok("the slot closes once the client hangs up", settles(rig, key))
}

/** 7: the TLS listener listened before the cleartext one. */
const tlsFirst = (t: Suite, key: Secret<u8[]>): void => {
  const rig = new Rig(new HttpServerLimits(), [H1_ALPN], new Http1Config(), 4, true)
  const a = new H1TlsClient(rig)
  const b = new H1TlsClient(rig)
  t.ok("TLS listened first: two TLS handshakes", a.handshake(rig.port, [H1_ALPN], key) && b.handshake(rig.port, [H1_ALPN], key))
  b.request("GET /users/7 HTTP/1.1\r\nHost: a\r\n\r\n", key)
  t.ok("the second connection, on the TLS carrier's record 1, is answered", okWith(b.response(key), `{"id":7}`, rig.quicPort))
  a.request("GET /hello HTTP/1.1\r\nHost: a\r\nConnection: close\r\n\r\n", key)
  const closing: string = a.response(key)
  t.ok("the first, asking Connection: close, is answered", okWith(closing, "hello", rig.quicPort))
  t.ok("then shut down with close_notify", a.untilClosed(key) && a.alerts.join(",") === "1 0")
  a.hangUp()
  const plain: string = plainGet(rig, rig.plainPort, key)
  t.ok("a cleartext GET, on the records after the TLS ones: 200 hello", plain.startsWith("HTTP/1.1 200") && plain.endsWith("\r\n\r\nhello"))
  t.ok("3 taken, the 2 over TLS secure", rig.taken === 3 && rig.secure === 2)
  rig.h.drain()
  t.ok("drain closes the idle TLS connection left", settles(rig, key) && b.untilClosed(key))
}

/** 4: a client offering only h2. */
const mismatched = (t: Suite, key: Secret<u8[]>): void => {
  const only = new Rig(new HttpServerLimits(), [H1_ALPN], new Http1Config(), 4, false)
  const a = new H1TlsClient(only)
  t.ok("ALPN h2 to a listener offering http/1.1 alone: no handshake", !a.handshake(only.port, [H2_ALPN], key))
  t.eqStr("but a fatal no_application_protocol alert", a.alerts.join(","), "2 120")
  t.ok("and the connection closed, no request taken", a.untilClosed(key) && settles(only, key) && only.taken === 0)

  const both = new Rig(new HttpServerLimits(), [H1_ALPN, H2_ALPN], new Http1Config(), 4, false)
  const b = new H1TlsClient(both)
  t.ok("ALPN h2 to a listener offering http/1.1 and h2: the handshake completes", b.handshake(both.port, [H2_ALPN], key) && b.verified)
  b.request("GET /hello HTTP/1.1\r\nHost: a\r\n\r\n", key)
  t.ok("then the server closes", b.untilClosed(key) && settles(both, key))
  t.eqStr("with close_notify, and no HTTP byte", `${b.alerts.join(",")} ${toI32(b.plain.length)}`, "1 0 0")
  t.eqI32("no request taken", both.taken, 0)
}

/** 5: the carrier's idleTimeout and the server's bodyTimeout. */
const timeouts = (t: Suite, key: Secret<u8[]>): void => {
  const config = new Http1Config()
  config.idleTimeout = 100
  const idle = new Rig(new HttpServerLimits(), [H1_ALPN], config, 4, false)
  const a = new H1TlsClient(idle)
  t.ok("idleTimeout 100: a handshake, then silence", a.handshake(idle.port, [H1_ALPN], key))
  t.ok("is closed by the server", a.untilClosed(key) && settles(idle, key))

  const heads = new Http1Config()
  heads.headTimeout = 100
  const late = new Rig(new HttpServerLimits(), [H1_ALPN], heads, 4, false)
  const h = new H1TlsClient(late)
  t.ok("headTimeout 100: a handshake", h.handshake(late.port, [H1_ALPN], key))
  h.request("GET /hello HTTP/1.1\r\nHo", key)
  t.ok("a head that stops part way is closed by the server", h.untilClosed(key) && settles(late, key))
  t.eqI32("and not handed to the program", late.taken, 0)

  const limits = new HttpServerLimits()
  limits.bodyTimeout = 100
  const slow = new Rig(limits, [H1_ALPN], new Http1Config(), 4, false)
  const b = new H1TlsClient(slow)
  t.ok("bodyTimeout 100: a handshake", b.handshake(slow.port, [H1_ALPN], key))
  b.request("POST /echo HTTP/1.1\r\nHost: a\r\nContent-Length: 10\r\n\r\nab", key)
  t.ok("a body that stops after 2 of 10 bytes is closed by the server", b.untilClosed(key) && settles(slow, key))
  t.eqI32("never handed to the program", slow.taken, 0)
}

export const main = (): i32 => {
  const t = new Suite("net_http_server_h1_tls")
  const key: Secret<u8[]> = secret(leafPrivate())
  const rig = new Rig(new HttpServerLimits(), [H1_ALPN], new Http1Config(), 4, false)
  t.ok("the server listens: HTTP/1.1, HTTP/1.1 over TLS and HTTP/3", rig.port > 0 && rig.plainPort > 0 && rig.quicPort > 0)
  served(t, rig, key)
  mismatched(t, key)
  timeouts(t, key)
  drainsLarge(t, key)
  drainsLate(t, key, false)
  drainsLate(t, key, true)
  drainsQuietLate(t, key, false)
  drainsQuietLate(t, key, true)
  drainsHalfHead(t, key, true)
  drainsHalfHead(t, key, false)
  drainsSpare(t, key, false)
  drainsSpare(t, key, true)
  closesWithNoLinger(t, key)
  drainsUnread(t, key)
  drainsRecords(t, key, 16384)
  // And one record that takes more than one read.
  drainsRecords(t, key, 16)
  drainsOpened(t, key)
  drainsBounded(t, key)
  drainsBytes(t, key, 1024, 4096, true)
  drainsBytes(t, key, 262144, 131072, false)
  tlsFirst(t, key)
  wipe(key)
  return t.done()
}
