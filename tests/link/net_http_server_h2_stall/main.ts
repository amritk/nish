// A waiting HTTP/2 response of `nish/net/http-server` whose client takes
// nothing of it for `idleTimeout`, over h2c: the stream is reset and its
// request freed, while a window that keeps opening, the stream's own or the
// connection's, keeps the response alive, and a request the program has not
// answered yet is left alone. A client that ends its input can open none.
// A request whose body the program was still reading comes back hung up when
// its response is reset while the program writes it, and not once the whole
// answer was given.
import { Secret, secret, wipe } from "nish:secret"
import { netClose, netShutdown } from "nish:net"
import { HANDLER_DROPPED } from "nish/net/handler"
import { H2_FLAG_END_STREAM } from "nish/net/http2-frame"
import { HttpServerLimits, HttpServerRequest } from "nish/net/http-server"
import { Suite } from "nish/testing"
import { H2cClient, TURNS } from "../net_http_server_carriers/client"
import { Rig, RIG_BIG, rigLimits } from "../net_http_server_carriers/rig"
import { H2_CANCEL_CODE, h2cHold, h2cOpen, h2cUntil } from "../net_http_server_matrix/rows"
import { StreamClient } from "../net_http_server_stream/client"
import { StreamRig } from "../net_http_server_stream/rig"
import { getOf } from "../net_http2/peer"
import { n32, n64 } from "../net_quic_frame/typed"
import { leafPrivate } from "../net_tls_common/server"

/** The servers' `idleTimeout`; `expireAll` runs once a second, so a stall is over within three. */
const IDLE_MS: i32 = 1000

/** How long a slowly opening window is kept up: past `IDLE_MS` and every pass that could end it. */
const SLOW_NANOS: i64 = 4000000000

/** Between two openings of a slow window. */
const GAP_NANOS: i64 = 100000000

/** `SETTINGS_INITIAL_WINDOW_SIZE` (RFC 9113 §6.5.2). */
const INITIAL_WINDOW: i32 = 4

/** The connection's window, which no setting moves (RFC 9113 §6.9.2). */
const CONNECTION_WINDOW: i32 = 65535

/** The servers' pool; one connection may hold a quarter of it, so two streams. */
const POOL: i32 = 8

/** A rig with cleartext listeners alone, a pool of `POOL` and room for four connections. */
const stallRig = (): Rig => {
  const limits = rigLimits(POOL)
  limits.idleTimeout = IDLE_MS
  return new Rig(limits, false, n32(4))
}

/** An h2c connection whose streams start with a window of `size` bytes. */
const windowed = (rig: Rig, size: i64): H2cClient => h2cOpen(rig, [INITIAL_WINDOW], [size])

/** Turns every client for `SLOW_NANOS`, opening its window in `opens` (a stream, 0 for the connection, -1 for none) a byte at a time; every frame each read. */
const trickle = (clients: H2cClient[], opens: i32[], key: Secret<u8[]>): string[] => {
  const until: i64 = monotonicNanos() + SLOW_NANOS
  let next: i64 = 0
  const read: string[] = clients.map((c: H2cClient): string => c.log.take())
  while (monotonicNanos() < until) {
    const open: boolean = monotonicNanos() >= next
    if (open) {
      next = monotonicNanos() + GAP_NANOS
    }
    for (let k: i32 = 0; k < toI32(clients.length); k++) {
      const c = clients[k]
      if (open && opens[k] >= 0 && !c.closed) {
        c.wire.windowUpdate(opens[k], n32(1))
        c.flush(key)
      }
      c.turn(key)
      read[k] = `${read[k]}; ${c.log.take()}`
    }
  }
  return read
}

/** The `/big` body's bytes on `stream` in `frames`, by the lengths its DATA frames give. */
const dataBytes = (frames: string, stream: i32): i64 => {
  const mark: string = `DATA ${stream} `
  let sum: i64 = 0
  let at: i32 = frames.indexOf(mark)
  while (at >= 0) {
    const rest: string = frames.slice(at + mark.length, frames.length)
    sum = sum + toI64(parseInt(rest.slice(0, rest.indexOf(" "))))
    const next: i32 = rest.indexOf(mark)
    at = next < 0 ? next : at + mark.length + next
  }
  return sum
}

/** A shut stream window: its response is reset; a request the program still holds beside it is answered after. */
const shutWindow = (t: Suite, key: Secret<u8[]>): void => {
  const rig = stallRig()
  const c = windowed(rig, n64(4))
  c.wire.headers(n32(1), getOf("/big"), H2_FLAG_END_STREAM)
  c.wire.headers(n32(3), getOf("/slow"), H2_FLAG_END_STREAM)
  t.ok("a stream window left shut: the program holds the other request", h2cHold(c, key, rig, n32(1)))
  const frames: string = h2cUntil(c, key, "RST_STREAM ")
  t.ok("the waiting response's stream is reset with CANCEL", frames.indexOf(`RST_STREAM 1 ${H2_CANCEL_CODE}`) >= 0)
  t.ok("the request the program holds is not", frames.indexOf("RST_STREAM 3") < 0 && !c.closed)
  c.wire.windowUpdate(n32(3), n32(100))
  c.flush(key)
  c.turn(key)
  rig.answerHeld()
  const answer: string = h2cUntil(c, key, "DATA 3 ")
  t.ok("and is answered on the same connection", answer.indexOf("HEADERS 3 :status=200 ") >= 0)
  // The eighth request of the pool is there only if the reset stream gave its own back.
  const others: H2cClient[] = [c]
  c.wire.headers(n32(5), getOf("/slow"), H2_FLAG_END_STREAM)
  c.wire.headers(n32(7), getOf("/slow"), H2_FLAG_END_STREAM)
  c.flush(key)
  for (let k: i32 = 1; k < POOL / 2; k++) {
    const o = windowed(rig, n64(4))
    o.wire.headers(n32(1), getOf("/slow"), H2_FLAG_END_STREAM)
    o.wire.headers(n32(3), getOf("/slow"), H2_FLAG_END_STREAM)
    o.flush(key)
    others.push(o)
  }
  t.ok("the reset stream's request is back in the pool", h2cHold(others[toI32(others.length) - 1], key, rig, POOL))
  for (const o of others) {
    netClose(o.fd)
  }
}

/**
 * Three responses that wait past `idleTimeout` and are kept, each on its own
 * connection: one whose stream window keeps opening, two whose connection's
 * window does, and one the program is still writing. Left shut, or once
 * bytes wait, the last three are reset.
 */
const slowWindows = (t: Suite, key: Secret<u8[]>): void => {
  const rig = stallRig()
  const s = windowed(rig, n64(4))
  s.wire.headers(n32(1), getOf("/big"), H2_FLAG_END_STREAM)
  s.flush(key)
  const c = windowed(rig, n64(1048576))
  c.wire.headers(n32(1), getOf("/big"), H2_FLAG_END_STREAM)
  c.wire.headers(n32(3), getOf("/big"), H2_FLAG_END_STREAM)
  c.flush(key)
  const p = windowed(rig, n64(4))
  p.wire.headers(n32(1), getOf("/trailers-hold"), H2_FLAG_END_STREAM)
  p.flush(key)
  for (let turn: i32 = 0; turn < TURNS && toI32(rig.streaming.length) < 1; turn++) {
    p.turn(key)
  }
  if (toI32(rig.streaming.length) < 1) {
    t.ok("a response the program streams: started", false)
    return
  }
  const r: HttpServerRequest = rig.streaming[0]
  const slow: string[] = trickle([s, c, p], [n32(1), n32(0), n32(-1)], key)

  t.ok("a stream window opened a byte at a time: no reset", slow[0].indexOf("RST_STREAM") < 0 && !s.closed)
  t.ok("the connection's window opened a byte at a time: neither stream is reset", slow[1].indexOf("RST_STREAM") < 0 && !c.closed)
  t.ok("and it was the connection's window that held them", dataBytes(slow[1], n32(1)) + dataBytes(slow[1], n32(3)) >= toI64(CONNECTION_WINDOW))
  t.ok("a streamed response with nothing to send yet is kept", !rig.h.hungUp(r) && !p.closed)

  s.wire.windowUpdate(n32(1), RIG_BIG)
  s.wire.windowUpdate(n32(0), RIG_BIG)
  const rest: string = h2cUntil(s, key, " end")
  t.ok("the slow stream's whole body arrives once it opens", dataBytes(`${slow[0]}; ${rest}`, n32(1)) === toI64(RIG_BIG))

  const taken: i32 = rig.taken
  t.ok("the streamed response's first bytes are taken to be sent", rig.h.write(r, rig.big, n32(0), RIG_BIG) === 0)
  const frames: string = h2cUntil(p, key, "RST_STREAM ")
  t.ok("and with the window left shut its stream is reset", frames.indexOf(`RST_STREAM 1 ${H2_CANCEL_CODE}`) >= 0 && rig.h.hungUp(r))
  t.ok("nothing is pending on it", rig.h.pending(r) === 0)
  t.ok("the program is not handed the request again", rig.taken === taken)
  t.ok("its next write answers HANDLER_DROPPED", rig.h.write(r, rig.big, n32(0), n32(1)) === HANDLER_DROPPED)

  let both: string = h2cUntil(c, key, "RST_STREAM ")
  if (both.indexOf("RST_STREAM 1 ") < 0 || both.indexOf("RST_STREAM 3 ") < 0) {
    both = `${both}; ${h2cUntil(c, key, "RST_STREAM ")}`
  }
  t.ok("the connection's window left shut, both its streams are", both.indexOf(`RST_STREAM 1 ${H2_CANCEL_CODE}`) >= 0 && both.indexOf(`RST_STREAM 3 ${H2_CANCEL_CODE}`) >= 0)
  netClose(s.fd)
  netClose(c.fd)
  netClose(p.fd)
}

/** A client that ends its input can open no window: what waits on one is reset at once, and a request the program still holds is answered. */
const endedInput = (t: Suite, key: Secret<u8[]>): void => {
  const rig = stallRig()
  const c = windowed(rig, n64(4))
  c.wire.headers(n32(1), getOf("/big"), H2_FLAG_END_STREAM)
  c.wire.headers(n32(3), getOf("/slow"), H2_FLAG_END_STREAM)
  c.wire.windowUpdate(n32(3), n32(100))
  t.ok("a client about to end its input: the program holds the other request", h2cHold(c, key, rig, n32(1)))
  const from: i64 = monotonicNanos()
  netShutdown(c.fd, n32(1))
  const frames: string = h2cUntil(c, key, "RST_STREAM ")
  t.ok("its input ended, the waiting response is reset", frames.indexOf(`RST_STREAM 1 ${H2_CANCEL_CODE}`) >= 0)
  t.ok("without waiting for idleTimeout", monotonicNanos() - from < toI64(IDLE_MS) * 1000000)
  t.ok("the request the program holds is not", frames.indexOf("RST_STREAM 3") < 0 && !c.closed)
  rig.answerHeld()
  t.ok("and is answered", h2cUntil(c, key, "DATA 3 ").indexOf("HEADERS 3 :status=200 ") >= 0)
  netClose(c.fd)
}

/** Turns `rig` for `IDLE_MS`, past the pass after a reset. */
const settle = (rig: StreamRig, key: Secret<u8[]>): void => {
  const until: i64 = monotonicNanos() + toI64(IDLE_MS) * 1000000
  while (monotonicNanos() < until) {
    rig.step(n32(5), key)
  }
}

/** Turns `rig`'s server until it hands over a request, which must be `r`, hung up and part answered: whether `end` then says the answer was dropped. */
const comesBack = (rig: StreamRig, r: HttpServerRequest, key: Secret<u8[]>): boolean => {
  const until: i64 = monotonicNanos() + SLOW_NANOS
  while (monotonicNanos() < until) {
    rig.h.waitSigned(n32(5), key)
    if (rig.h.ready()) {
      const back: HttpServerRequest | null = rig.h.take()
      return back !== null && back === r && rig.h.hungUp(r) && rig.h.end(r) === HANDLER_DROPPED
    }
  }
  return false
}

/** Opens a stream on `/lazy`, whose body `streamBody` hands over in pieces, and leaves the body unfinished: the request the program is then reading, or null. */
const unread = (rig: StreamRig, c: StreamClient, key: Secret<u8[]>): HttpServerRequest | null => {
  if (!c.connect(key)) {
    return null
  }
  c.open(n32(1), "/lazy", n32(1000), key)
  for (let turn: i32 = 0; turn < TURNS && toI32(rig.reading.length) < 1; turn++) {
    c.turn(key)
  }
  if (toI32(rig.reading.length) < 1) {
    return null
  }
  const r: HttpServerRequest = rig.reading[0]
  rig.forget(r)
  return r
}

/** What a program reading a request's body is told when the response it wrote, more than the client's window, is reset. */
const streamedRequests = (t: Suite, key: Secret<u8[]>): void => {
  const limits = new HttpServerLimits()
  limits.idleTimeout = IDLE_MS
  const rig = new StreamRig(limits, n32(4))
  const big: u8[] = new Array<u8>(RIG_BIG)
  const none: u8[][] = []
  const reset: string = `RST_STREAM 1 ${H2_CANCEL_CODE}`

  const pieces = new StreamClient(rig, false)
  const written: HttpServerRequest | null = unread(rig, pieces, key)
  t.ok("an answer written before the body ends: the program holds the request", written !== null)
  if (written !== null) {
    rig.h.start(written, n32(200), none, none, RIG_BIG)
    rig.h.write(written, big, n32(0), RIG_BIG)
    t.ok("and is handed it again, hung up, once the client takes nothing", comesBack(rig, written, key))
    t.ok("its stream reset with CANCEL", pieces.awaitFrame(reset, key))
    settle(rig, key)
    t.ok("and only once", rig.hung === 0)
  }
  pieces.close()

  const whole = new StreamClient(rig, false)
  const sent: HttpServerRequest | null = unread(rig, whole, key)
  t.ok("an answer sent whole before the body ends: the program held the request", sent !== null)
  if (sent !== null) {
    rig.h.send(sent, n32(200), rig.text, big, n32(0), RIG_BIG)
    t.ok("its stream is reset with CANCEL once the client takes nothing", whole.awaitFrame(reset, key))
    settle(rig, key)
    t.ok("and the program is not handed the request", rig.hung === 0)
  }
  whole.close()
}

export const main = (): i32 => {
  const t = new Suite("http server h2 stall")
  const key: Secret<u8[]> = secret(leafPrivate())
  shutWindow(t, key)
  slowWindows(t, key)
  endedInput(t, key)
  streamedRequests(t, key)
  wipe(key)
  return t.done()
}
