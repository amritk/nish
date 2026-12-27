// Responses whose bytes waiting for the client end one short of, on and one
// past an edge of the 16 KiB blocks they wait in, and one past the fourth,
// on every carrier: HTTP/1.1 with a content-length and in chunks, the
// `HttpHandler`, h2c ended by END_STREAM and by trailers, and HTTP/3
// (`net_http_server_block_edges_tls` has HTTP/1.1 over TLS). A carrier first
// takes what it can hold, so each response is written until `pending` says
// bytes wait and then up to the edge exactly.
// Every client checks each byte of the body and how the response ended.
import { Secret, secret, wipe } from "nish:secret"
import { netAddress, netClose, netLocalPort, netRead, netWrite, tcpConnect, tcpListen } from "nish:net"
import { Suite } from "nish/testing"
import { HandlerLimits, HttpHandler, HttpRequest } from "nish/net/handler"
import { HttpServer, HttpServerRequest } from "nish/net/http-server"
import { HTTP1_CHUNKED } from "nish/net/http1-codec"
import { httpFieldBytes } from "nish/net/http-fields"
import { H2_FLAG_END_STREAM } from "nish/net/http2-frame"
import { H3_FRAME_DATA, Http3FrameHeader, h3ReadFrameHeader } from "nish/net/http3-frame"
import { QuicTransportParameters, quicEncodeTransportParameters } from "nish/net/quic-conn-params"
import { Router, RouterLimits } from "nish/net/router"
import { fromHex } from "../crypto_x509/hex"
import { TURNS } from "../net_http_server_carriers/client"
import { Rig, rigLimits } from "../net_http_server_carriers/rig"
import { h2cHold, h2cOpen, h3Hold, h3Open, h3Request } from "../net_http_server_matrix/rows"
import { getOf } from "../net_http2/peer"
import { H3Limits } from "../net_http3/peer"
import { CLIENT_SCID } from "../net_quic_conn/client"
import { n32, n64 } from "../net_quic_frame/typed"
import { leafPrivate } from "../net_tls_common/server"
import { ZERO } from "../net_tls_record_common/bytes"
import { BLOCK, PIECE, bodyOf, edges, fill, fillPattern, isPattern, names, values } from "./pattern"

const WOULD_BLOCK: i32 = -11
/** A window update that is no part of a block, so a send stops inside one. */
const ODD_STEP: i32 = 997
/** More than a loopback socket takes at once, in as many digits as every length `overH1` declares. */
const PROBE: i32 = 9000000

/** `fill` for a request of the `HttpHandler`. */
const fillOwn = (h: HttpHandler, r: HttpRequest, edge: i32): i32 => {
  const piece: u8[] = new Array<u8>(PIECE)
  let total: i32 = 0
  while (r.waiting.length === 0 && total < 64 * BLOCK) {
    fillPattern(piece, total)
    h.write(r, piece, 0, PIECE)
    total += PIECE
  }
  while (r.waiting.length < edge) {
    const left: i32 = edge - r.waiting.length
    const n: i32 = left < PIECE ? left : PIECE
    fillPattern(piece, total)
    h.write(r, piece, 0, n)
    total += n
  }
  return r.waiting.length === edge ? total : -1
}

/** Writes exactly `size` bytes of the pattern to `r`. */
const writeAll = (h: HttpServer, r: HttpServerRequest, size: i32): void => {
  const piece: u8[] = new Array<u8>(PIECE)
  for (let at: i32 = 0; at < size; at += PIECE) {
    fillPattern(piece, at)
    h.write(r, piece, 0, size - at < PIECE ? size - at : PIECE)
  }
}

/** A loopback connection to `port` with `GET path` sent on it. */
const ask = (port: i32, path: string): i32 => {
  const addr: u8[] = new Array<u8>(18)
  netAddress(addr, "127.0.0.1", port)
  const fd: i32 = tcpConnect(addr)
  const out: u8[] = httpFieldBytes(`GET ${path} HTTP/1.1\r\nHost: localhost\r\nConnection: close\r\n\r\n`)
  return fd >= 0 && netWrite(fd, out, 0, toI32(out.length)) === toI32(out.length) ? fd : -1
}

/** Reads `fd` seven bytes at a time to its close, turning `rig`'s loop, or `own`'s, between reads. */
const drip = (fd: i32, rig: Rig | null, own: HttpHandler | null, key: Secret<u8[]>): u8[] => {
  const got: u8[] = []
  const buf: u8[] = new Array<u8>(7)
  let idle: i32 = 0
  for (let turn: i32 = 0; idle < TURNS; turn++) {
    const n: i32 = netRead(fd, buf, 0, 7)
    for (let k: i32 = 0; k < n && k < toI32(buf.length); k++) {
      got.push(buf[k])
    }
    if (n <= 0 && n !== WOULD_BLOCK) {
      break
    }
    idle = n > 0 ? 0 : idle + 1
    if (n <= 0 || turn % 16 === 0) {
      if (rig !== null) {
        rig.step(n > 0 ? 0 : 1, key, null, null)
      }
      if (own !== null) {
        own.wait(n > 0 ? 0 : 1)
      }
    }
  }
  netClose(fd)
  return got
}

/** The next `/slow` request of `rig`, taken out of its list; the client has sent one. */
const heldOf = (rig: Rig, key: Secret<u8[]>): HttpServerRequest | null => {
  for (let turn: i32 = 0; turn < TURNS && toI32(rig.held.length) === 0; turn++) {
    rig.step(1, key, null, null)
  }
  const held: HttpServerRequest[] = rig.held
  rig.held = []
  return toI32(held.length) > 0 ? held[0] : null
}

/** One HTTP/1.1 response of `size` declared bytes: how many of them waited, or -1 if the body did not arrive whole. */
const h1Counted = (rig: Rig, key: Secret<u8[]>, size: i32): i32 => {
  const fd: i32 = ask(rig.h2.h1Port, "/slow")
  const r: HttpServerRequest | null = heldOf(rig, key)
  if (fd < 0 || r === null) {
    return -1
  }
  rig.h.start(r, 200, names(), values(), size)
  writeAll(rig.h, r, size)
  const waits: i32 = rig.h.pending(r)
  rig.h.end(r)
  return isPattern(bodyOf(drip(fd, rig, null, key), false), size) ? waits : -1
}

/** HTTP/1.1 over TCP, by content-length, then in chunks. */
const overH1 = (t: Suite, rig: Rig, key: Secret<u8[]>, edge: i32): void => {
  // The length is declared before a byte is written, so what the socket takes
  // is learned from the response before. The kernel may take another amount
  // the next time, which is why a miss is corrected and tried again.
  let size: i32 = PROBE
  let waits: i32 = h1Counted(rig, key, size)
  for (let tries: i32 = 0; tries < 8 && waits >= 0 && waits !== edge; tries++) {
    size += edge - waits
    waits = h1Counted(rig, key, size)
  }
  t.ok(`HTTP/1.1, content-length: ${edge} bytes wait, and the body arrives whole`, waits === edge)
  const fd: i32 = ask(rig.h2.h1Port, "/slow")
  const r: HttpServerRequest | null = heldOf(rig, key)
  if (r !== null) {
    rig.h.start(r, 200, names(), values(), HTTP1_CHUNKED)
    const total: i32 = fill(rig.h, r, edge)
    rig.h.end(r)
    t.ok(`HTTP/1.1, chunked: ${edge} bytes wait, and the body arrives whole`, isPattern(bodyOf(drip(fd, rig, null, key), true), total))
  } else {
    t.ok("HTTP/1.1: a request to answer in chunks", false)
  }
}

/** The `HttpHandler`, in chunks. */
const overHandler = (t: Suite, own: HttpHandler, port: i32, key: Secret<u8[]>, edge: i32): void => {
  const fd: i32 = ask(port, "/")
  let r: HttpRequest | null = null
  for (let turn: i32 = 0; turn < TURNS && r === null; turn++) {
    own.wait(1)
    r = own.take()
  }
  if (r === null) {
    t.ok("HttpHandler: a request to answer", false)
    return
  }
  own.start(r, 200, names(), values(), HTTP1_CHUNKED)
  const total: i32 = fillOwn(own, r, edge)
  own.end(r)
  t.ok(`HttpHandler, chunked: ${edge} bytes wait, and the body arrives whole`, isPattern(bodyOf(drip(fd, null, own, key), true), total))
}

/** What an h2c client has read of stream 1: its DATA joined, and how it ended. */
class H2Body {
  raw: u8[] = []
  at: i32 = 0
  body: u8[] = []
  /** How many frames carried END_STREAM, and whether the last DATA, not empty, or a HEADERS did. */
  ends: i32 = 0
  onData: boolean = false
  onHeaders: boolean = false

  /** Reads every whole frame `raw` holds past `at`. */
  parse(): void {
    const raw: u8[] = this.raw
    while (this.at >= 0 && this.at + 9 <= toI32(raw.length)) {
      const p: i32 = this.at
      const length: i32 = toI32(raw[p]) * 65536 + toI32(raw[p + 1]) * 256 + toI32(raw[p + 2])
      const type: i32 = toI32(raw[p + 3])
      const end: i32 = p + 9 + length
      if (end > toI32(raw.length)) {
        return
      }
      if (type === 0) {
        for (let k: i32 = p + 9; k < end; k++) {
          this.body.push(raw[k])
        }
      }
      if (type <= 1 && (toI32(raw[p + 4]) & toI32(H2_FLAG_END_STREAM)) !== 0) {
        this.ends += 1
        this.onData = type === 0 && length > 0
        this.onHeaders = type === 1
      }
      this.at = end
    }
  }
}

/** h2c with nothing of the stream's window open until the body waits, then opened `step` bytes at a time. */
const overH2 = (t: Suite, rig: Rig, key: Secret<u8[]>, edge: i32, step: i32, trailing: boolean): void => {
  // SETTINGS_INITIAL_WINDOW_SIZE 0: the carrier takes no byte of the body.
  const c = h2cOpen(rig, [4], [n64(0)])
  c.wire.windowUpdate(ZERO, n32(16777216))
  c.wire.headers(n32(1), getOf("/slow"), H2_FLAG_END_STREAM)
  const held: boolean = h2cHold(c, key, rig, 1)
  const r: HttpServerRequest | null = heldOf(rig, key)
  const how: string = `h2c, ${trailing ? "trailers" : "END_STREAM"}, ${step} bytes of window at a time`
  if (!held || r === null) {
    t.ok(`${how}: a request to answer`, false)
    return
  }
  rig.h.start(r, 200, names(), values(), HTTP1_CHUNKED)
  const total: i32 = fill(rig.h, r, edge)
  if (trailing) {
    rig.h.trailers(r, rig.trailerNames, rig.trailerValues)
  } else {
    rig.h.end(r)
  }
  const got = new H2Body()
  const buf: u8[] = new Array<u8>(PIECE)
  for (let turn: i32 = 0; turn < TURNS && got.ends === 0; turn++) {
    if (turn * step < edge) {
      c.wire.windowUpdate(n32(1), step)
      c.flush(key)
    }
    rig.step(1, key, null, null)
    let n: i32 = netRead(c.fd, buf, 0, PIECE)
    while (n > 0) {
      for (let k: i32 = 0; k < n && k < toI32(buf.length); k++) {
        got.raw.push(buf[k])
      }
      n = netRead(c.fd, buf, 0, PIECE)
    }
    got.parse()
  }
  const ended: boolean = got.ends === 1 && (trailing ? got.onHeaders : got.onData)
  netClose(c.fd)
  t.ok(`${how}: ${edge} bytes wait, arrive whole, and end the stream once`, total === edge && isPattern(got.body, total) && ended)
}

/** The client's transport parameters with a window of one byte on each stream it opens. */
const oneByteParams = (): u8[] => {
  const p = new QuicTransportParameters()
  p.initialScid = fromHex(CLIENT_SCID)
  p.hasInitialScid = true
  p.initialMaxData = n64(67108864)
  p.initialMaxStreamDataBidiLocal = n64(1)
  p.initialMaxStreamDataBidiRemote = n64(65536)
  p.initialMaxStreamDataUni = n64(65536)
  p.initialMaxStreamsBidi = n64(0)
  p.initialMaxStreamsUni = new H3Limits().clientUniStreams
  p.activeConnectionIdLimit = n64(4)
  return quicEncodeTransportParameters(p)
}

/** The DATA payloads of the HTTP/3 frames in `data`, joined. */
const h3Body = (data: u8[]): u8[] => {
  const header = new Http3FrameHeader()
  const body: u8[] = []
  const n: i32 = toI32(data.length)
  let at: i32 = 0
  while (at < n) {
    const size: i32 = h3ReadFrameHeader(header, data, at, n - at)
    const length: i32 = toI32(header.length)
    if (size === 0 || length > n - at - size) {
      break
    }
    if (header.type === H3_FRAME_DATA) {
      for (let k: i32 = at + size; k < at + size + length; k++) {
        body.push(data[k])
      }
    }
    at += size + length
  }
  return body
}

/** HTTP/3 with a stream window of one byte, then opened `step` bytes at a time. */
const overH3 = (t: Suite, rig: Rig, key: Secret<u8[]>, edge: i32, step: i32): void => {
  const q = h3Open(rig, key, oneByteParams())
  q.send(n64(0), h3Request("GET", "/slow", 0), true)
  const held: boolean = h3Hold(q, key, rig, 1)
  const r: HttpServerRequest | null = heldOf(rig, key)
  if (!held || r === null) {
    t.ok("HTTP/3: a request to answer", false)
    return
  }
  rig.h.start(r, 200, names(), values(), HTTP1_CHUNKED)
  const total: i32 = fill(rig.h, r, edge)
  rig.h.end(r)
  let limit: i64 = n64(1)
  for (let turn: i32 = 0; turn < TURNS && !q.stream(n64(0)).fin; turn++) {
    // Only as data arrives: with a packet of credit on every turn this test
    // client stopped receiving part way, whatever the server kept waiting.
    const next: i64 = toI64(q.stream(n64(0)).data.length) + toI64(step)
    if (next > limit) {
      limit = next
      q.credit(n64(0), limit)
    }
    q.pump(key)
  }
  const s = q.stream(n64(0))
  t.ok(`HTTP/3, ${step} bytes of window at a time: ${edge} bytes wait, arrive whole, and end the stream`, s.fin && isPattern(h3Body(s.data), total))
  q.close(n64(256))
}

export const main = (): number => {
  const t = new Suite("net_http_server_block_edges")
  const key: Secret<u8[]> = secret(leafPrivate())
  const rig = new Rig(rigLimits(8), true, 8)
  const listener: i32 = tcpListen("127.0.0.1", 0, 16)
  const routes = new Router(new RouterLimits())
  routes.add("GET", "/")
  const own = new HttpHandler(new HandlerLimits(), listener, routes)
  for (const edge of edges()) {
    overH1(t, rig, key, edge)
    overHandler(t, own, netLocalPort(listener), key, edge)
    overH2(t, rig, key, edge, ODD_STEP, false)
    overH2(t, rig, key, edge, 1048576, false)
    overH2(t, rig, key, edge, ODD_STEP, true)
    overH2(t, rig, key, edge, 1048576, true)
    overH3(t, rig, key, edge, ODD_STEP)
  }
  wipe(key)
  return t.done()
}
