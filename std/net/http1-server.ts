/**
 * `nish/net/http1-server` — the server side of HTTP/1.1 (RFC 9112): a
 * sans-IO connection that drives `nish/net/http1-codec`'s parser, and two pools of
 * them for a program that owns its readiness loop, one on `nish:net`'s plain
 * TCP and one on `nish/net/tls-tcp` with ALPN `http/1.1`.
 *
 *     const listener = tcpListen("0.0.0.0", 8080, 128);
 *     const server = new Http1Server(new Http1Config(), listener, 64);
 *     // when the listener is readable:
 *     const slot: i32 = server.accept();
 *     if (slot >= 0) { pollAdd(loop, server.fd(slot), 1, slot); }
 *     // when a connection's token comes back:
 *     let wants: i32 = (events & 5) !== 0 ? server.readable(slot) : server.writable(slot);
 *     let event: i32 = server.next(slot);
 *     while (event !== H1_NEED_MORE && event !== H1_ERROR) {
 *       const conn: Http1Connection = server.connection(slot);
 *       // H1_REQUEST: conn.parser.methodIs("GET"), conn.parser.targetIs("/"), ...
 *       //   conn.respond(200, names, values, HTTP1_CHUNKED)
 *       // H1_BODY: conn.data[conn.dataStart .. conn.dataStart + conn.dataLength)
 *       // H1_END: conn.write(body, 0, n); conn.end()
 *       event = server.next(slot);
 *     }
 *     wants = server.flush(slot);
 *     if ((wants & H1_DONE) !== 0) { server.close(slot); }
 *     else if (server.rearm(slot, wants)) { pollModify(loop, server.fd(slot), wants & 3, slot); }
 *
 * **Events.** `next()` answers `H1_REQUEST` (a request's head: the parser's
 * spans and `...Is` methods read it), `H1_BODY` (some of its body, de-chunked,
 * a window that stays valid until the next `next()`), `H1_END` (the request
 * is complete), `H1_WRITE` (a write that was held back may be tried again),
 * `H1_WS_MESSAGE` and `H1_WS_CLOSE` once the slot has switched to WebSocket,
 * and `H1_ERROR`, final: the request broke a rule, the response that says so
 * is queued, and the connection closes once it is sent. `H1_NEED_MORE` asks
 * for more input, for the output to drain, or for the program to finish the
 * response it owes.
 *
 * **One exchange at a time.** A request is answered before the next one on
 * the connection is read: `respond`, any number of `write`s, `end`. A
 * response with a length is over once its last byte is written, and one with
 * no body (`Content-Length: 0`, HEAD, 204, 304) once its head is, so `end` is
 * optional for both; a chunked body, and an unframed one to HTTP/1.0, has no
 * length to count and is over only at `end`, without which the connection
 * waits and the next request is never answered. The program may answer at
 * once (before the body has arrived) or after `H1_END`; either way the
 * request's body is read to its end before the next request starts, which is
 * what keeps pipelined requests in order (§9.3.2).
 * Pipelined bytes wait in the parser's buffer, and once it holds
 * `inputLimit()` bytes the connection stops asking for input, so the client's
 * TCP window closes: back-pressure on the way in.
 *
 * **Streaming both ways.** A request body arrives a chunk at a time, at most
 * `chunkSize` bytes in each `H1_BODY`, whether it was sent with
 * `Content-Length` or chunked. A response is written with a length or chunked,
 * a `write` at a time into the output buffer; a `write` takes what fits and
 * answers how much, and when it could not take everything the connection
 * answers `H1_NEED_MORE` until the socket has drained half the output, then
 * `H1_WRITE`. Until then it reads nothing, so the window the program is writing
 * from stays valid: back-pressure on the way out.
 *
 *  Nothing buffers a whole body. On an `Http1Server` slot `sendBody` sends a
 *  body with a length from the program's own array, the queued output with it,
 *  and copies only what the socket did not take, under the same rules.
 *
 * **What the server decides.** The framing field (`Content-Length` or
 * `Transfer-Encoding: chunked`) and the `Connection` field are the server's;
 * the program's fields may not hold either, nor `Upgrade`, `Keep-Alive` or
 * `Content-Length`. A request that did not ask to keep the connection open
 * gets `Connection: close` and the connection closes after it; an HTTP/1.0
 * request that asked for keep-alive gets `Connection: keep-alive`; a chunked
 * response to an HTTP/1.0 request is sent unframed and ends with the
 * connection, since chunked is HTTP/1.1's. A response to HEAD, and a 204 or
 * 304, carries no body whatever the program writes (RFC 9110 §9.3.2, §15.3.5,
 * §15.4.5). A 1xx before the final response (100 Continue) is allowed; 101 is
 * `acceptWebSocket`'s.
 *
 * **The Date.** Every final response, an error included, carries a `Date`
 * field (RFC 9110 §6.6.1) from `HttpDate`, which formats the IMF-fixdate at
 * most once a second; a 1xx carries none. The pool's slots share one, so a
 * busy server formats a second once, not once a slot. A program that sets its
 * own `date` field sends that one instead, so a response has one `Date`.
 * `Http1Server` reads the clock once per serve call — from `readable` or
 * `writable` to the `flush` that ends it — and every response written in
 * between carries that reading; one written outside a serve call, an answer
 * given later, reads the clock then. `date.pin(unixMs)` fixes it, for a test
 * that compares bytes.
 *
 * **Refusals.** Every refusal of `nish/net/http1-codec`'s parser — the smuggling
 * shapes, a `Content-Length` with a `Transfer-Encoding`, two that disagree,
 * a malformed chunk size — is answered with its status (400, 413, 414, 431,
 * 501, 505), `Content-Length: 0` and `Connection: close`, and ends the
 * connection; so does a malformed WebSocket frame, with its close code.
 * `docs/security/http1-codec.md` is the record.
 *
 * **WebSocket.** A request that asked to upgrade reaches the program like any
 * other; `acceptWebSocket(protocol)` answers it with the 101 of
 * `nish/net/websocket` when it is a valid opening handshake (RFC 6455 §4.2),
 * and once its exchange is over the slot reads frames with a `WsDecoder`
 * instead of requests, the bytes that followed the request included. A ping
 * is answered with a pong and a close with a close, by the connection.
 *
 * **Caps are start-up numbers**, all in `Http1Config`: the request target, the
 * header section and its field count, a request body, the chunk handed over,
 * the output buffer, a WebSocket message, the idle timeout and the deadline for
 * a whole request head (`headTimeout`, against slowloris); the slots are the
 * pool's size.
 *
 *  `Http1Server` lends a connection to a slot only while it is busy and builds
 *  one only when none is spare, so a pool sized for its peak costs at start-up
 *  only what does not depend on the size, and holds as many connections as were
 *  busy at once; `Http1TlsServer` builds a slot's connection on its first
 *  accept and keeps it, with its TLS state through
 *  `TlsTcpServer`. Every buffer is allocated with its slot or
 *  grown to its cap on first use and kept, so a warmed slot serves request after
 *  request with `Arena.used()` flat. Accepting a WebSocket computes the accept
 *  key and writes the 101 into storage the slot keeps, built on its first
 *  accept, so later handshakes leave the arena flat too.
 *
 * **Output is borrowed.** The pools' slots share an `Http1OutputPool`: a
 * connection takes an `outputSize` buffer when it first needs room to write
 * and gives it back once its carrier has sent everything, so the output
 * memory a pool holds follows the connections the socket is holding back,
 * not its size. A pool that ever had `n` connections writing at once keeps
 * `n` buffers and allocates no more.
 *
 * Private helpers share the importing program's flat symbol namespace
 * (`docs/wp26-stdlib.md` §3e), which is why each one carries the module's name.
 *
 * Written from RFC 9112, RFC 9110 and RFC 6455, not ported from another
 * implementation.
 */
import { Secret } from "nish:secret"
import { tryCopyBytes } from "nish/bytes"
import {
  HTTP_CODING_GZIP,
  HTTP_CODING_IDENTITY,
  HTTP_CODING_NONE,
  HTTP_DEFAULT_MSS,
  HTTP_OFFER_GZIP,
  HttpCompressor,
  httpAcceptEncoding,
} from "nish/net/http-compress"
import { netClose, netMss, netRead, netShutdown, netWrite, netWrite2, tcpAccept } from "nish:net"
import {
  HTTP1_BAD_WINDOW,
  HTTP1_BODY,
  HTTP1_CHUNKED,
  HTTP1_CLOSED,
  HTTP1_END,
  HTTP1_ERROR,
  HTTP1_FIRST_HEAD,
  HTTP1_FIRST_INPUT,
  HTTP1_HEAD,
  HTTP1_NO_BODY,
  HTTP1_REFUSED,
  HTTP1_UPGRADE,
  Http1Parser,
  http1BytesAre,
  http1TryWriteChunk,
  http1WriteLastChunk,
  http1WriteResponseHead,
} from "nish/net/http1-codec"
import {
  WS_CLOSE,
  WS_ERROR,
  WS_MAX_CONTROL,
  WS_MESSAGE,
  WS_NEED_MORE,
  WS_OP_CLOSE,
  WS_OP_PONG,
  WS_PING,
  WsDecoder,
  websocketClosePayload,
  websocketFrameSize,
  WsAcceptKey,
  websocketRequestKeyField,
  websocketWriteFrame,
  websocketWriteUpgradeResponse,
} from "nish/net/websocket"
import { TlsServerConfig } from "nish/net/tls"
import { TLS_MAX_RECORD } from "nish/net/tls/record"
import { HTTP_DATE_LAST_SECOND, HTTP_DATE_SIZE, httpDateWrite } from "nish/net/http-fields"
import {
  TLS_RECORD_DATA,
  TLS_RECORD_DONE,
  TLS_RECORD_STATE_OPEN,
  TLS_RECORD_WANT_WRITE,
  TlsRecordServer,
} from "nish/net/tls/record-server"
import { TLS_TCP_POOL_FULL, TlsTcpServer } from "nish/net/tls-tcp"
import { any, loadU8x16, ne } from "nish:simd"

/** `next`: nothing to hand over until more input arrives, the output drains, or the program answers. */
export const H1_NEED_MORE: i32 = 0
/** A request's head was read: `parser` holds it. */
export const H1_REQUEST: i32 = 1
/** Request body bytes: `data[dataStart .. dataStart + dataLength)`, valid until the next `next()`. */
export const H1_BODY: i32 = 2
/** The request is complete. */
export const H1_END: i32 = 3
/** A `write`, `respond`, `end` or `sendFrame` that answered `H1_AGAIN` may be tried again. */
export const H1_WRITE: i32 = 4
/** A WebSocket message: `opcode`, `data[dataStart .. dataStart + dataLength)`. */
export const H1_WS_MESSAGE: i32 = 5
/** The WebSocket peer closed with `status` (1005 for none); the close is answered. Final. */
export const H1_WS_CLOSE: i32 = 6
/** The input broke a rule; `status` is the HTTP status or WebSocket close code sent. Final. */
export const H1_ERROR: i32 = 7

/** Nothing fits yet: Linux's EAGAIN, as `nish:net` spells it. */
export const H1_AGAIN: i32 = -11
/** Something the server may not send: Linux's EINVAL. */
export const H1_INVALID: i32 = -22
/** No exchange the call belongs to: Linux's EPIPE. */
export const H1_CLOSED: i32 = -32
/** `accept`: every slot was busy, so the connection was accepted and closed. Linux's ENOBUFS. */
export const H1_POOL_FULL: i32 = -105

/** Interest bits, the same as `nish/net/tls/record-server`'s: the low two are `pollModify`'s events. */
export const H1_WANT_READ: i32 = 1
/** The slot has output waiting for the socket: ask the readiness loop for writable. */
export const H1_WANT_WRITE: i32 = 2
/** The slot's connection is over and every byte is sent: `close` it. */
export const H1_DONE: i32 = 16

/** The ALPN protocol identifier of HTTP/1.1 (RFC 7301 §6). */
export const H1_ALPN: string = "http/1.1"

/** A typed zero: a bare literal is an `f64` under `--number-mode f64`. */
const H1_ZERO: i32 = 0

/** A free slot's descriptor. */
const H1_FREE: i32 = -1

/** The address form's length, from `nish:net`. */
const H1_ADDRESS_SIZE: i32 = 18

/**
 * Output kept free of response bytes and frames, so that what the connection
 * writes on its own — an error response, a pong, a close frame — always fits.
 */
const H1_CONTROL_RESERVE: i32 = 256

/** The most a chunk's framing adds: eight hex digits and two CRLFs. */
const H1_CHUNK_OVERHEAD: i32 = 12

/** The longest request line a head can need beyond the target: the method, two spaces, the version, CRLF. */
const H1_LINE_OVERHEAD: i32 = 44

/** The longest WebSocket frame header, which `WsDecoder` buffers with its whole frame: 2, 8 of length, 4 of mask. */
const H1_FRAME_HEADER: i32 = 14

// The connection's states.
const H1_S_HTTP: i32 = 0
const H1_S_WEBSOCKET: i32 = 1
/** Sending what is left, then done. */
const H1_S_CLOSING: i32 = 2
/** `H1_ERROR` was answered; sending what is left, then done. */
const H1_S_FAILED: i32 = 3

/** `netShutdown`'s write side, for the lingering close. */
const H1_SHUT_WRITE: i32 = 1

// Where the current exchange's response stands.
const H1_R_NONE: i32 = 0
const H1_R_BODY: i32 = 1
const H1_R_DONE: i32 = 2

/**
 * The longest final head `respond` keeps to write again (`Http1Connection`'s
 * `headBytes`, one buffer per connection made at its first kept head). A
 * longer head is written fresh every time.
 */
const H1_HEAD_KEEP: i32 = 1024

/**
 * What a kept head's buffer is rounded up to: a cache line, so that a head a
 * few bytes longer than the last (a `Content-Length` with one more digit)
 * fits the buffer it has rather than making another.
 */
const H1_HEAD_ROUND: i32 = 64

/** The most program fields a kept head carries: a head with more is written fresh every time. */
const H1_HEAD_FIELDS: i32 = 16

/**
 * How many responses in a row may miss the kept head before `respond` stops
 * comparing and keeping until the `Date` turns: past it, a head is written as
 * if nothing were kept, so heads that never repeat cost no more than that.
 */
const H1_HEAD_MISSES: i32 = 4

// `respond`'s `Connection` field, as the kept head records it.
const H1_CONN_NONE: i32 = 0
const H1_CONN_CLOSE: i32 = 1
const H1_CONN_KEEP_ALIVE: i32 = 2

/** Whether `kept[at ..)` begins with all of `bytes`, a byte at a time: the path for a range a word load cannot prove inside its array. */
const http1ServerSameByByte = (kept: readonly u8[], at: i32, bytes: readonly u8[]): boolean => {
  const n: i32 = toI32(bytes.length)
  const m: i32 = toI32(kept.length)
  if (at < 0 || at > m - n) {
    return false
  }
  // `j` walks `kept` beside `k`, inside it: `at + n` is at most its length.
  let j: i32 = at
  for (let k: i32 = 0; k < n; k += 1) {
    if (j < 0 || j >= m || kept[j] !== bytes[k]) {
      return false
    }
    j += 1
  }
  return true
}

/**
 * Whether `kept[at ..)` begins with all of `bytes`, eight to fifteen of them:
 * two eight-byte loads a side, the second overlapping the first. One range
 * check comes first and each load's ors are grouped in pairs, as `getU64BE`'s
 * are, so LLVM folds every eight loads into one.
 */
const http1ServerSame8 = (kept: readonly u8[], at: i32, bytes: readonly u8[]): boolean => {
  const n: i32 = toI32(bytes.length)
  // Both under 2^30, which every kept buffer is, so `at + n` cannot wrap.
  if (!(at >= 0 && at < 1073741824 && n >= 8 && n < 1073741824)) {
    return http1ServerSameByByte(kept, at, bytes)
  }
  const e: i32 = at + n - 8
  const f: i32 = n - 8
  if (
    !(at + 8 <= toI32(kept.length)) ||
    !(e >= 0 && e < 2147483640 && e + 8 <= toI32(kept.length)) ||
    !(toI32(bytes.length) >= 8 && f >= 0 && f < 2147483640 && f + 8 <= toI32(bytes.length))
  ) {
    return http1ServerSameByByte(kept, at, bytes)
  }
  return (
    ((toU64(kept[at]) << toU64(56)) |
      (toU64(kept[at + 1]) << toU64(48)) |
      ((toU64(kept[at + 2]) << toU64(40)) | (toU64(kept[at + 3]) << toU64(32))) |
      ((toU64(kept[at + 4]) << toU64(24)) |
        (toU64(kept[at + 5]) << toU64(16)) |
        ((toU64(kept[at + 6]) << toU64(8)) | toU64(kept[at + 7])))) ===
      ((toU64(bytes[0]) << toU64(56)) |
        (toU64(bytes[1]) << toU64(48)) |
        ((toU64(bytes[2]) << toU64(40)) | (toU64(bytes[3]) << toU64(32))) |
        ((toU64(bytes[4]) << toU64(24)) |
          (toU64(bytes[5]) << toU64(16)) |
          ((toU64(bytes[6]) << toU64(8)) | toU64(bytes[7])))) &&
    ((toU64(kept[e]) << toU64(56)) |
      (toU64(kept[e + 1]) << toU64(48)) |
      ((toU64(kept[e + 2]) << toU64(40)) | (toU64(kept[e + 3]) << toU64(32))) |
      ((toU64(kept[e + 4]) << toU64(24)) |
        (toU64(kept[e + 5]) << toU64(16)) |
        ((toU64(kept[e + 6]) << toU64(8)) | toU64(kept[e + 7])))) ===
      ((toU64(bytes[f]) << toU64(56)) |
        (toU64(bytes[f + 1]) << toU64(48)) |
        ((toU64(bytes[f + 2]) << toU64(40)) | (toU64(bytes[f + 3]) << toU64(32))) |
        ((toU64(bytes[f + 4]) << toU64(24)) |
          (toU64(bytes[f + 5]) << toU64(16)) |
          ((toU64(bytes[f + 6]) << toU64(8)) | toU64(bytes[f + 7]))))
  )
}

/** `http1ServerSame8` for four to seven bytes, with four-byte loads. */
const http1ServerSame4 = (kept: readonly u8[], at: i32, bytes: readonly u8[]): boolean => {
  const n: i32 = toI32(bytes.length)
  // Widened: the range check below holds `e` to `kept` whatever `at` is.
  const e: i32 = toI32(toI64(at) + toI64(n) - toI64(4))
  const f: i32 = n - 4
  if (
    !(at >= 0 && at < 2147483640 && at + 4 <= toI32(kept.length)) ||
    !(e >= 0 && e < 2147483640 && e + 4 <= toI32(kept.length)) ||
    !(toI32(bytes.length) >= 4 && f >= 0 && f < 2147483640 && f + 4 <= toI32(bytes.length))
  ) {
    return http1ServerSameByByte(kept, at, bytes)
  }
  return (
    ((toU32(kept[at]) << 24) |
      (toU32(kept[at + 1]) << 16) |
      ((toU32(kept[at + 2]) << 8) | toU32(kept[at + 3]))) ===
      ((toU32(bytes[0]) << 24) | (toU32(bytes[1]) << 16) | ((toU32(bytes[2]) << 8) | toU32(bytes[3]))) &&
    ((toU32(kept[e]) << 24) |
      (toU32(kept[e + 1]) << 16) |
      ((toU32(kept[e + 2]) << 8) | toU32(kept[e + 3]))) ===
      ((toU32(bytes[f]) << 24) |
        (toU32(bytes[f + 1]) << 16) |
        ((toU32(bytes[f + 2]) << 8) | toU32(bytes[f + 3])))
  )
}

/**
 * Whether `kept[at ..)` starts with `bytes`, sixteen or more bytes long:
 * sixteen at a time, with a last load that overlaps the one before. False
 * when `bytes` would run past `kept`. Its own function so that
 * `http1ServerKept`, which most field names reach through the shorter loads,
 * stays small enough to inline them.
 */
const http1ServerSame16 = (kept: readonly u8[], at: i32, bytes: readonly u8[]): boolean => {
  const n: i32 = toI32(bytes.length)
  const m: i32 = toI32(kept.length)
  let k: i32 = 0
  let j: i32 = at
  while (k < n - 16) {
    if (j < 0 || j > m - 16 || any(ne(loadU8x16(kept, j), loadU8x16(bytes, k)))) {
      return false
    }
    k += 16
    j += 16
  }
  // Widened: `at + n` is only inside `kept` once the checks below hold.
  const tail: i32 = toI32(toI64(at) + toI64(n) - toI64(16))
  const last: i32 = n - 16
  if (tail < 0 || tail > toI32(kept.length) - 16 || last < 0 || last > toI32(bytes.length) - 16) {
    return false
  }
  return !any(ne(loadU8x16(kept, tail), loadU8x16(bytes, last)))
}

/**
 * Where `kept[at ..)` holds `bytes` and then the byte `after`: the offset one
 * past the byte that follows `after` (the space of `: `, the LF of CR LF), or
 * -1 when it does not, or when `after` would be at or past `limit`. Sixteen
 * bytes at a time with a last load that overlaps the one before; a name or
 * value under sixteen bytes is two overlapping eight- or four-byte loads, and
 * one under four a byte at a time. A kept value holds no CR (it is field
 * text), so a value that matches is the whole kept value; a name is held to
 * the kept name's length by `sameHead`, since a kept value may hold a colon.
 */
const http1ServerKept = (kept: u8[], at: i32, limit: i32, bytes: u8[], after: i32): i32 => {
  const n: i32 = toI32(bytes.length)
  const m: i32 = toI32(kept.length)
  if (at < 0 || limit > m || toI64(n) > toI64(limit) - toI64(at) - toI64(2)) {
    return -1
  }
  // `at + n + 2` is at most `limit`, so `end` and `past` are inside `kept`.
  const end: i32 = toI32(toI64(at) + toI64(n))
  const past: i32 = toI32(toI64(end) + toI64(2))
  if (end < 0 || end >= m || toI32(kept[end]) !== after) {
    return -1
  }
  let same: boolean = false
  if (n >= 16) {
    same = http1ServerSame16(kept, at, bytes)
  } else if (n >= 8) {
    same = http1ServerSame8(kept, at, bytes)
  } else if (n >= 4) {
    same = http1ServerSame4(kept, at, bytes)
  } else {
    same = http1ServerSameByByte(kept, at, bytes)
  }
  return same ? past : -1
}

/** Why `value` is outside `low .. high` as the cap `name`, or "" when it is inside. */
const http1ServerCapFault = (name: string, value: i32, low: i32, high: i32): string =>
  value < low || value > high ? `Http1Config.${name}: ${value} is outside ${low} to ${high}` : ""

/**
 * The first cap of `config` outside what a connection can work with, as the
 * message `Http1Connection.whyRefused` answers with, or "" when every cap is
 * inside.
 * @param config the caps to check
 * @returns the message, or ""
 */
export const http1ServerConfigFault = (config: Http1Config): string => {
  const big: i32 = 1073741824
  const one: i32 = 1
  const smallest: i32 = 64
  const output: i32 = 1024
  // One cap at a time, the first fault answered: no list of the twelve
  // answers is built, so a check that passes costs comparisons alone.
  let fault: string = http1ServerCapFault("maxTarget", config.maxTarget, one, big)
  if (fault.length === 0) {
    fault = http1ServerCapFault("maxHeaderBytes", config.maxHeaderBytes, smallest, big)
  }
  if (fault.length === 0) {
    fault = http1ServerCapFault("maxHeaders", config.maxHeaders, one, big)
  }
  if (fault.length === 0) {
    fault = http1ServerCapFault("maxBody", config.maxBody, H1_ZERO, big)
  }
  if (fault.length === 0) {
    fault = http1ServerCapFault("chunkSize", config.chunkSize, one, big)
  }
  if (fault.length === 0) {
    fault = http1ServerCapFault("outputSize", config.outputSize, output, big)
  }
  if (fault.length === 0) {
    fault = http1ServerCapFault("maxMessage", config.maxMessage, H1_ZERO, big - H1_FRAME_HEADER)
  }
  if (fault.length === 0) {
    fault = http1ServerCapFault("idleTimeout", config.idleTimeout, one, big)
  }
  if (fault.length === 0) {
    fault = http1ServerCapFault("headTimeout", config.headTimeout, one, big)
  }
  if (fault.length === 0) {
    fault = http1ServerCapFault("lingerTimeout", config.lingerTimeout, one, big)
  }
  if (fault.length === 0) {
    fault = http1ServerCapFault("lingerBytes", config.lingerBytes, H1_ZERO, big)
  }
  if (fault.length === 0) {
    // The buffers the peer's bytes fill grow by doubling and stop at 2^30
    // (`Http1Parser`'s input and head, `WsDecoder`'s input), so a cap whose
    // buffer could need more is refused here rather than reached by a peer:
    // the head holds the request line and the header section together, and
    // the input never holds more than the larger of the two lines or a chunk.
    // Each is at most 2^30 here, so the sum wraps only at 2^31, to a
    // negative the check refuses as it would the sum itself.
    fault = http1ServerCapFault(
      "maxTarget + maxHeaderBytes",
      toI32(toI64(config.maxTarget) + toI64(config.maxHeaderBytes)),
      one,
      big - H1_LINE_OVERHEAD
    )
  }
  return fault
}

/**
 * `n` zeroed bytes, the length a `Http1Config` cap checked: one `new Array`
 * up to 65535, which a `u16` length proves, and pushes on that past it. A
 * negative `n` answers an empty buffer, by contract rather than by panic. No
 * caller in this module reaches it: they pass `outputSize` and `chunkSize`,
 * which `http1ServerConfigFault` holds above 0, the 0 of a server it refused,
 * and the positive constants `HTTP1_FIRST_INPUT` and `HTTP1_FIRST_HEAD`.
 */
const http1ServerBytes = (n: i32): u8[] => {
  if (n < 0) {
    return new Array<u8>(0)
  }
  if (n <= 65535) {
    return new Array<u8>(toU16(n))
  }
  const out: u8[] = new Array<u8>(65535)
  for (let i: i32 = 65535; i < n; i++) {
    out.push(0)
  }
  return out
}

/**
 * `a + b` worked in 64 bits and narrowed: the connection adds offsets and
 * counts its checked caps bound, each at most 2^30, so the sum fits; one
 * past that wraps to a negative the caller's range check refuses.
 */
const http1ServerAdd = (a: i32, b: i32): i32 => toI32(toI64(a) + toI64(b))

/** `a - b` worked in 64 bits and narrowed, for the same offsets and counts as `http1ServerAdd`. */
const http1ServerSub = (a: i32, b: i32): i32 => toI32(toI64(a) - toI64(b))

/**
 * Whether more than `ms` milliseconds lie between the `monotonicNanos`
 * instants `since` and `now`. Worked in `u64`, which has the bits of the
 * signed difference, and holds the timeout scaled to nanoseconds; a `now`
 * at or before `since` is no time at all, as the signed test answered.
 */
const http1ServerPast = (now: i64, since: i64, ms: i32): boolean =>
  now > since && toU64(now) - toU64(since) > toU64(ms) * toU64(1000000)

/**
 * The `monotonicNanos` instant `ms` milliseconds after `at`. An instant is
 * centuries short of 2^63 and the timeout a checked cap, so the sum is exact;
 * `http1ServerSum64` holds it at the `i64` range's ends only so that the
 * bounds prover sees no sum that can overflow.
 */
const http1ServerAfter = (at: i64, ms: i32): i64 => http1ServerSum64(at, toI64(ms) * 1000000)

/**
 * `a + b`, held at the `i64` range's ends where the sum would leave it. Two
 * values of opposite signs add in `i64`, as they cannot leave the range. Two
 * of one sign add as magnitudes in `u64`, where they are below 2^64 and so
 * exact: a sum of values at least 0 is the `u64` sum, and a sum of values
 * below 0 is `-1 - ((-1 - a) + (-1 - b) + 1)`. Each magnitude is held below
 * 2^63 before it is read back as an `i64`, so the read is exact too.
 */
const http1ServerSum64 = (a: i64, b: i64): i64 => {
  if (a >= 0) {
    if (b < 0) {
      return a + b
    }
    const sum: u64 = toU64(a) + toU64(b)
    return toI64(http1ServerBelow2p63(sum))
  }
  if (b >= 0) {
    return a + b
  }
  const past: u64 = toU64(-1 - a) + toU64(-1 - b) + toU64(1)
  const k: i64 = toI64(http1ServerBelow2p63(past))
  if (k < 0) {
    // Not taken: `k` is below 2^63. The test is what proves `-1 - k` fits.
    return -1
  }
  return -1 - k
}

/** `x`, or 2^63 - 1 where `x` is larger: the most an `i64` holds. */
const http1ServerBelow2p63 = (x: u64): u64 => {
  const most: u64 = (toU64(1) << toU64(63)) - toU64(1)
  if (x > most) {
    return most
  }
  return x
}

/** Copies `src[off .. off + n)` to `out` at `at`, which the caller has made sure holds it, and answers where it ends. */
const http1ServerCopy = (out: u8[], at: i32, src: readonly u8[], off: i32, n: i32): i32 => {
  if (n > 0 && at >= 0 && off >= 0 && at <= toI32(out.length) - n && off <= toI32(src.length) - n) {
    // Both windows fit, as they do for every caller: one move, not a byte loop.
    if (tryCopyBytes(out, at, src, off, n)) {
      return toI32(toI64(at) + toI64(n))
    }
  }
  // Widened: `at + k` and `off + k` are compared before either is an index.
  const outN: i32 = toI32(out.length)
  const srcN: i32 = toI32(src.length)
  for (let k: i32 = 0; k < n; k++) {
    const i: i64 = toI64(at) + toI64(k)
    const j: i64 = toI64(off) + toI64(k)
    if (i >= toI64(outN) || j >= toI64(srcN)) {
      break
    }
    const to: i32 = toI32(i)
    const from: i32 = toI32(j)
    if (to >= 0 && to < outN && from >= 0 && from < srcN) {
      out[to] = src[from]
    }
  }
  return toI32(toI64(at) + toI64(n))
}

/**
 * The `Date` field an origin server with a clock sends on every final
 * response (RFC 9110 §6.6.1): the IMF-fixdate of now, in 29 bytes the object
 * owns and rewrites in place, at most once a second.
 *
 * It reads the wall clock, `Date.now()`, which a wasm32 build has no host for,
 * so it lives here, in a module that is native already, while the formatting
 * it calls, `httpDateWrite`, stays in `nish/net/http-fields`, which compiles
 * for wasm32 (the split `nish/crypto/x509` and `x509-random` make). `pin`
 * replaces the clock with one instant, which is how a test asserts a response
 * byte for byte. `hold` reads the clock once for a run of responses, a serve
 * call's, until `unhold`; `pin` wins over it.
 */
export class HttpDate {
  /** The IMF-fixdate of `second`: what `current` answers, made once. */
  private bytes: u8[]
  /** The second `bytes` holds, since 1970; -1 before the first `current`. */
  private second: i64 = -1
  /** The instant `pin` fixed, in milliseconds since 1970, while `pinned`. */
  private pinnedMs: i64 = 0
  /** The clock reading `hold` took, in milliseconds since 1970, while `held`. */
  private heldMs: i64 = 0
  /** How many times `bytes` has been rewritten: unsigned, so the count wraps where a signed one could overflow. */
  private rewrites: u64 = 0
  /** How many times the wall clock has been read, unsigned as `rewrites` is. */
  private reads: u64 = 0
  private pinned: boolean = false
  private held: boolean = false

  /** A date on the wall clock, with nothing formatted yet. */
  constructor() {
    this.bytes = new Array<u8>(HTTP_DATE_SIZE)
  }

  /**
   * The 29 bytes for now, which are rewritten only when the second differs
   * from the one they hold — earlier as well as later, since a corrected clock
   * steps back. It allocates nothing, and the array is the same one each time,
   * so a caller copies it out rather than keeping it. A wall clock before 1970
   * or past 9999 answers the nearer of the two ends.
   *
   * @returns the object's own 29-byte IMF-fixdate of the current second, to copy before the next call rewrites it
   */
  current(): u8[] {
    let ms: i64 = this.pinnedMs
    if (!this.pinned) {
      ms = this.held ? this.heldMs : this.now()
    }
    let second: i64 = ms / 1000
    if (ms < 0) {
      second = 0
    } else if (second > HTTP_DATE_LAST_SECOND) {
      second = HTTP_DATE_LAST_SECOND
    }
    if (second !== this.second) {
      httpDateWrite(this.bytes, 0, second)
      this.second = second
      this.rewrites += toU64(1)
    }
    return this.bytes
  }

  /**
   * Makes `current` answer `unixMs`, milliseconds since 1970, until `unpin`.
   * False, and nothing changed, for an instant before 1970-01-01T00:00:00Z or
   * after 9999-12-31T23:59:59.999Z, which an IMF-fixdate cannot name.
   *
   * @param unixMs the instant every later `current` names, in milliseconds since 1970
   * @returns true once the date is pinned; false when the instant is out of the IMF-fixdate's range
   */
  pin(unixMs: i64): boolean {
    if (unixMs < 0 || unixMs / 1000 > HTTP_DATE_LAST_SECOND) {
      return false
    }
    this.pinnedMs = unixMs
    this.pinned = true
    return true
  }

  /** Puts `current` back on the wall clock. */
  unpin(): void {
    this.pinned = false
  }

  /**
   * Reads the wall clock once and makes `current` answer that reading until
   * `unhold`, so the responses of one serve call cost one read. A pinned date
   * reads nothing. A second `hold` takes a fresh reading.
   */
  hold(): void {
    if (!this.pinned) {
      this.heldMs = this.now()
    }
    this.held = true
  }

  /** Puts `current` back on a clock read per call, for a response written outside a serve call. */
  unhold(): void {
    this.held = false
  }

  /** The wall clock, in milliseconds since 1970. */
  private now(): i64 {
    this.reads += toU64(1)
    return toI64(Date.now())
  }

  /**
   * How many times the wall clock has been read: once per `hold`, and once per `current` outside one.
   *
   * @returns the count of `Date.now()` reads since the date was made, for a test that checks a serve call reads once
   */
  clockReads(): i64 {
    return toI64(this.reads)
  }

  /**
   * How many times the bytes have been rewritten: one per second that `current` was asked for, at most.
   *
   * @returns the count of IMF-fixdate formats since the date was made, for a test that checks the once-a-second promise
   */
  formats(): i64 {
    return toI64(this.rewrites)
  }
}

/**
 * The caps of every connection made from it, fixed when the connection is
 * made. Each is a number the program sets once, at start-up.
 */
export class Http1Config {
  /** The longest request target; past it, 414. With `maxHeaderBytes`, at most 2^30 − 44, the most a head buffer holds. */
  maxTarget: i32 = 8192
  /** The longest header section, and trailer section; past it, 431. */
  maxHeaderBytes: i32 = 16384
  /** The most fields in a header section, trailers counted; past it, 431. */
  maxHeaders: i32 = 100
  /** The longest request body, declared or de-chunked; past it, 413. */
  maxBody: i32 = 1073741824
  /** The most body bytes one `H1_BODY` hands over, and how much is read from the socket at once. */
  chunkSize: i32 = 16384
  /** The output buffer, in bytes: the most of a response waiting for the socket. */
  outputSize: i32 = 65536
  /** The longest WebSocket message, its fragments together; past it, close 1009. At most 2^30 − 14, so a whole frame fits the decoder's input. */
  maxMessage: i32 = 1048576
  /** Milliseconds without a byte read or written after which `expire` closes a slot. */
  idleTimeout: i32 = 60000
  /**
   * Milliseconds a request head may take, from its first byte to its blank
   * line, before `expire` closes the slot however steadily its bytes come. The
   * idle timeout alone restarts on every byte, so a client that sends one byte
   * of its head each `idleTimeout` would hold its slot for good (slowloris).
   */
  headTimeout: i32 = 30000
  /**
   * Milliseconds `Http1Server` keeps reading, and throwing away, what a
   * refused client still sends after its error response, before `expire`
   * closes the slot (RFC 9112 §9.6). The server shuts its write side and
   * drains rather than closing at once: a close with unread bytes resets the
   * connection, and the reset can destroy the response before the client
   * reads it.
   */
  lingerTimeout: i32 = 2000
  /**
   * The most bytes a refused slot drains before it is closed whatever is
   * left (RFC 9112 §9.6); 0 closes at once, without a lingering close. Over TLS
   * every close the server starts lingers: this is its limit too, but 0 turns
   * off only the wait of a graceful stop, and the others keep 65,536.
   */
  lingerBytes: i32 = 65536
  /**
   * Lend a slot's input and head buffers back to the server between
   * exchanges: once a response is sent and no byte of the next request has
   * come, the slot gives both to pools the server's slots share, and takes
   * them again with the next byte. The memory they hold then follows the
   * connections mid-request rather than every keep-alive connection open,
   * for two pool operations a request. On by default; false keeps each
   * slot's buffers across the rest, about 1.9 KB more an idle connection.
   */
  idleInput: boolean = true
}

/**
 * `config` when every cap is one a connection can work with: a program
 * reading its caps from a file or flags checks them here, before it builds
 * anything, and refuses the bad one with the message
 * `Http1Connection.whyRefused` would answer.
 *
 * @param config the caps to check, returned as they are when they pass
 * @returns `config`, or the first cap outside its range, named with the range it must lie in
 */
export const http1ConfigChecked = (config: Http1Config): Result<Http1Config, string> => {
  const fault: string = http1ServerConfigFault(config)
  return fault.length > 0 ? Err(fault) : Ok(config)
}

/** A copy of `config`, field for field: a snapshot whoever holds `config` cannot change. */
const http1ConfigCopy = (config: Http1Config): Http1Config => {
  const kept: Http1Config = new Http1Config()
  kept.maxTarget = config.maxTarget
  kept.maxHeaderBytes = config.maxHeaderBytes
  kept.maxHeaders = config.maxHeaders
  kept.maxBody = config.maxBody
  kept.chunkSize = config.chunkSize
  kept.outputSize = config.outputSize
  kept.maxMessage = config.maxMessage
  kept.idleTimeout = config.idleTimeout
  kept.headTimeout = config.headTimeout
  kept.lingerTimeout = config.lingerTimeout
  kept.lingerBytes = config.lingerBytes
  kept.idleInput = config.idleInput
  return kept
}

/**
 * A connection under a copy of `config`, checked once, the twin of
 * `Http1Connection`'s constructor that refuses a cap outside what the
 * connection can work with as an `Err` rather than making a refused one. The
 * connection keeps the copy, so a later change to `config` does not reach it.
 *
 * @param config the caps the connection is held to, copied and checked now
 * @param date the `Date` its responses carry, shared with other connections; null makes it one of its own
 * @returns the connection, or the first cap outside its range, named with the range it must lie in
 */
export const http1ConnectionChecked = (
  config: Http1Config,
  date: HttpDate | null = null
): Result<Http1Connection, string> => {
  const kept: Http1Config = http1ConfigCopy(config)
  const fault: string = http1ServerConfigFault(kept)
  if (fault.length > 0) {
    return Err(fault)
  }
  return Ok(new Http1Connection(kept, date))
}

/**
 * A server pool under a copy of `config`, checked once, the twin of
 * `Http1Server`'s constructor: a cap outside what a connection can work
 * with is an `Err` here, where the constructor makes a pool that serves
 * nobody. The pool keeps the copy, so a later change to
 * `config` reaches none of its connections.
 *
 * @param config the caps every slot's connection is held to, copied and checked now
 * @param listener the listening socket from `tcpListen`, which stays the program's to close
 * @param size how many connections the pool serves at once; less than 1 counts as 1
 * @returns the pool, or the first cap outside its range, named with the range it must lie in
 */
export const http1ServerChecked = (
  config: Http1Config,
  listener: i32,
  size: i32
): Result<Http1Server, string> => {
  const kept: Http1Config = http1ConfigCopy(config)
  const fault: string = http1ServerConfigFault(kept)
  if (fault.length > 0) {
    return Err(fault)
  }
  return Ok(new Http1Server(kept, listener, size))
}

/** The reason phrase a status is sent with; RFC 9112 §4 lets a client ignore it. */
const http1ServerReason = (status: i32): string => {
  switch (status) {
    case 100:
      return "Continue"
    case 101:
      return "Switching Protocols"
    case 200:
      return "OK"
    case 201:
      return "Created"
    case 204:
      return "No Content"
    case 206:
      return "Partial Content"
    case 301:
      return "Moved Permanently"
    case 302:
      return "Found"
    case 304:
      return "Not Modified"
    case 400:
      return "Bad Request"
    case 403:
      return "Forbidden"
    case 404:
      return "Not Found"
    case 405:
      return "Method Not Allowed"
    case 408:
      return "Request Timeout"
    case 413:
      return "Content Too Large"
    case 414:
      return "URI Too Long"
    case 426:
      return "Upgrade Required"
    case 431:
      return "Request Header Fields Too Large"
    case 500:
      return "Internal Server Error"
    case 501:
      return "Not Implemented"
    case 503:
      return "Service Unavailable"
    case 505:
      return "HTTP Version Not Supported"
    default:
      return "Status"
  }
}

/** Whether `name` is one of the fields the server decides and a program may not send. */
const http1ServerReserved = (name: u8[]): boolean =>
  http1BytesAre(name, "connection") ||
  http1BytesAre(name, "upgrade") ||
  http1BytesAre(name, "keep-alive") ||
  http1BytesAre(name, "transfer-encoding") ||
  http1BytesAre(name, "content-length")

/**
 * Output buffers shared by the connections of one pool, each `size` bytes. A
 * connection borrows one when it has something to write and gives it back
 * once its carrier has sent everything, so a pool's output memory follows the
 * connections the socket is holding back, not the slots: Go's `net/http`
 * pools its writers the same way, and uWebSockets shares one per loop. A
 * buffer is made only when none is free, so the pool grows to the most
 * connections ever writing at once and then allocates nothing.
 */
export class Http1OutputPool {
  // Widest first, so the layout packs without padding.
  /**
   * The buffers given back and not yet taken again; `made - free.length` is
   * how many are out, while `made` is below 2^31 - 1 (see `made`).
   */
  free: u8[][]
  private size: i32 = 0
  /**
   * How many buffers the pool has made, up to 2^31 - 1, where it stays: past
   * that it undercounts, and so does `made - free.length`. This module's
   * pools make buffers of 256 bytes or more, so reaching it takes 512 GiB of
   * buffers.
   */
  made: i32 = 0
  /** How many buffers `free` has room for without growing. */
  private room: i32 = 0

  /**
   * An empty pool: no buffer is made until the first `take`.
   *
   * @param size the length in bytes of every buffer the pool makes
   */
  constructor(size: i32) {
    this.size = size
    this.free = []
  }

  /**
   * A buffer of `size` bytes: the one given back last, or a new one.
   *
   * @internal Called by `Http1Connection` in this module, when it first needs room to write and when it unparks its input and head buffers.
   */
  take(): u8[] {
    const free: u8[][] = this.free
    const n: i32 = toI32(free.length)
    // `n` proves the index and the length test the `pop`.
    if (n > 0 && free.length > 0) {
      const buf: u8[] = free[n - 1]
      free.pop()
      return buf
    }
    // Held at 2^31 - 1 rather than wrapped: see `made`.
    const was: i32 = this.made
    const made: i32 = was < 2147483647 ? was + 1 : was
    this.made = made
    const buf: u8[] = http1ServerBytes(this.size)
    // `free` gets room for every buffer made here, while this allocates
    // anyway, so `give` never grows it: a slot's first park can come long
    // after its take, when the arena is meant to be flat.
    if (made > this.room) {
      const want: i32 = made >= 0 && made < 1073741823 ? made * 2 : 2147483647
      for (let i: i32 = 0; i < want; i++) {
        this.free.push(buf)
      }
      while (this.free.length > 0) {
        this.free.pop()
      }
      this.room = want
    }
    return buf
  }

  /**
   * Takes back a buffer `take` gave, into the room `take` made: it allocates nothing.
   *
   * @internal Called by `Http1Connection` in this module, from `release` and `park`, once a borrowed buffer holds nothing it still needs.
   */
  give(buf: u8[]): void {
    this.free.push(buf)
  }
}

/**
 * One connection's HTTP/1.1 server, sans-IO: bytes in through `feed`, events
 * out of `next`, and the response the program writes in
 * `output[outputStart .. outputEnd)` for its carrier to send.
 */
export class Http1Connection {
  // What a request reads and writes comes first, so that `inputRoom`, `feed`,
  // `next`, `respond`, `write`, `end`, `consume`, `release` and `park` touch
  // the front of the object: the parser, the output and its pool, the clocks,
  // the state and the flags. What a WebSocket, an error or a configured cap
  // needs follows. Within each part the layout packs as widest first does:
  // the narrow fields of the front end on a 4-byte boundary and the cold
  // 32-bit fields bring the references behind them to an 8-byte one.
  /**
   * The request parser: its head (`methodIs`, `targetIs`, `header`, spans) is
   * the current request's from its `H1_REQUEST` until its response is done,
   * `H1_END` included, however much of a pipelined request is fed behind it.
   */
  parser: Http1Parser
  /**
   * Bytes to send are `output[outputStart .. outputEnd)`. Empty until the
   * connection first needs room to write: then its own buffer, made once, or
   * one borrowed from `pool` and given back by `release` once sent.
   */
  output: u8[]
  /** The empty array `output` is while the connection holds no buffer. */
  noOutput: u8[]
  /** Where `output` is borrowed from, for a connection of a pool; null for one that keeps its own. */
  pool: Http1OutputPool | null
  /** Where the parser's input and head buffers go while the slot rests, with `Http1Config.idleInput`; null otherwise. */
  inputs: Http1OutputPool | null
  /** Where the parser's head buffer goes while the slot rests, beside `inputs`; null otherwise. */
  heads: Http1OutputPool | null
  /**
   * The `Date` every final response carries: the constructor's, or one the
   * connection makes when given none. `Http1Server` and `Http1TlsServer` give
   * theirs, so that every slot of a pool shares one, formats at most once a
   * second and makes no `Date` of its own. A program may put another, to
   * share it or to pin its clock.
   */
  date: HttpDate
  /** When the carrier last moved a byte for the connection, in `monotonicNanos`. */
  lastActive: i64 = 0
  /** When the head being read began to arrive, in `monotonicNanos`; meaningful while `headTimed`. */
  headSince: i64 = 0
  /** When the lingering close began, in `monotonicNanos`; meaningful while `lingering`. */
  lingerSince: i64 = 0
  private state: i32 = 0
  private response: i32 = 0
  /**
   * How the response's body is framed: a length (0 or more), `HTTP1_CHUNKED`,
   * or `HTTP1_NO_BODY` for one that ends with the connection.
   *
   * @internal Read by `std/net/handler.ts` to tell a sized response from a chunked one when it checks a write against what is owed.
   */
  responseFraming: i32 = 0
  /**
   * A response with a length: the bytes it still owes.
   *
   * @internal Read by `std/net/handler.ts` to know how much of a sized body is still to write.
   */
  responseLeft: i32 = 0
  /** Where the unsent bytes start in `output`; a carrier sends from here and calls `consume` with what it sent. */
  outputStart: i32 = 0
  /** Where the unsent bytes end in `output`, one past the last; equal to `outputStart` when nothing waits. */
  outputEnd: i32 = 0
  /**
   * `output.length`, kept beside the offsets so that `acquire` and `release`
   * learn whether the connection holds a buffer without reading an array:
   * the empty one is out of cache by the time a resting connection's next
   * request comes. Only the connection assigns `output`, and with it this.
   */
  private outputCap: i32 = 0
  /** The most input the connection buffers, unread: the cap `inputRoom` holds it to. */
  bufferLimit: i32 = 0
  /** A request's head has been read and its exchange is not over. */
  private requestOpen: boolean = false
  /** The request's body has been read to its end. */
  private requestEnded: boolean = false
  /** The response carries no body (HEAD, 204, 304): what is written is dropped. */
  responseEmpty: boolean = false
  /** The connection closes once this exchange is over. */
  closeAfter: boolean = false
  /** The program accepted the request's WebSocket handshake. */
  private upgraded: boolean = false
  /** A write was held back; `next` answers nothing but `H1_WRITE` until there is room. */
  writeHeld: boolean = false
  private pongPending: boolean = false
  /** The peer's byte stream has ended. */
  private inputEnded: boolean = false
  /** Whether a graceful stop is ending the connection (`finish`), so its last answer gets the lingering close too. */
  private finishing: boolean = false
  /** A head has begun to arrive and is not read whole yet: `headSince` is its deadline's start. */
  headTimed: boolean = false
  /** Whether a reader holds the parser's head and spans past the exchange: `restart` hands it them rather than reuse them. */
  private lentParsed: boolean = false
  /** Where the bytes `H1_BODY` or `H1_WS_MESSAGE` handed over start in `data`. */
  dataStart: i32 = 0
  /** How many bytes `H1_BODY` or `H1_WS_MESSAGE` handed over, from `data[dataStart]`. */
  dataLength: i32 = 0
  /** `H1_WS_MESSAGE`'s opcode: text or binary. */
  opcode: i32 = 0
  /** `H1_ERROR`'s HTTP status or WebSocket close code, or `H1_WS_CLOSE`'s close code. */
  status: i32 = 0
  private pongLength: i32 = 0
  /**
   * The TCP maximum segment size the program sets for this connection, for
   * `respondEncoded` under `HttpCompressor.segmentMode`; 0, the default,
   * leaves it to the compressor and the socket (`segmentMss`). Each accept
   * puts it back to 0.
   */
  mss: i32 = 0
  /** The MSS `Http1Server.accept` read from this connection's socket (`netMss`), or 0 when it reports none. */
  socketMss: i32 = 0
  /** How many bytes the lingering close has drained, or -1 while the connection does not linger. */
  private lingered: i32 = -1
  /**
   * The plain TCP socket the carrier sends `output` on, which `sendBody`
   * writes to directly: `Http1Server.accept` sets it, and `restart` and
   * `abort` put it back to -1. -1 for a connection with no such socket (a
   * sans-IO carrier, `Http1TlsServer`'s TLS records), where `sendBody` copies
   * as `write` does.
   */
  fd: i32 = -1
  private config: Http1Config
  /**
   * The frame decoder: made when the slot first switches to WebSocket, so a
   * slot that only ever speaks HTTP never holds its buffers, then kept for
   * the slot's later peers.
   */
  ws: WsDecoder | null
  /**
   * The accept key's storage: made on the slot's first WebSocket accept, like
   * `ws`, then kept, so a later handshake allocates nothing.
   */
  private acceptKey: WsAcceptKey | null
  /** `H1_BODY`'s and `H1_WS_MESSAGE`'s bytes. */
  data: u8[]
  /** A ping's payload, kept until its pong fits: empty until the first ping. */
  pong: u8[]
  /** No fields, for the responses the connection writes itself: made once. */
  private noFields: u8[][]
  /**
   * The last final head `respond` wrote, `headBytes[0 .. headLength)`, kept
   * so that a response asking for the same head is a copy of it: the same
   * status, the same field names and values byte for byte, the same framing
   * and `Connection`, and the same `date` not reformatted since (`formats`).
   * Empty until the first head that is kept (one of at most `H1_HEAD_KEEP`
   * bytes, after a head of the same shape); then made at that head's length
   * rounded up to `H1_HEAD_ROUND`, remade only for a longer one, and kept for
   * the slot's later peers, since what it holds is a function of those inputs
   * alone. An idle slot holds what its heads need, not `H1_HEAD_KEEP`.
   */
  private headBytes: u8[]
  /** How many bytes of `headBytes` the kept head is; 0 while none is kept. */
  private headLength: i32 = 0
  /** Where the kept head's first field line starts, past the status line. */
  private headFieldsAt: i32 = 0
  /** The kept head's status. */
  private headStatus: i32 = 0
  /** The kept head's framing: a length, `HTTP1_CHUNKED` or `HTTP1_NO_BODY`. */
  private headFraming: i32 = 0
  /** The kept head's `Connection` field: `H1_CONN_NONE`, `H1_CONN_CLOSE` or `H1_CONN_KEEP_ALIVE`. */
  private headConnection: i32 = 0
  /** How many of the program's fields the kept head carries. */
  private headFields: i32 = 0
  /**
   * The length of each of the kept head's field names and values, in order,
   * name then value: two per field, made at the first head kept with that
   * many fields and remade only for one with more.
   */
  private headLengths: i32[]
  /** The `HttpDate` the kept head's `Date` came from. */
  private headDate: HttpDate
  /** `headDate.formats()` when the kept head was written: a later format is a new second. */
  private headFormats: i64 = 0
  /** How many responses in a row have missed the kept head, up to `H1_HEAD_MISSES`. */
  private headMisses: i32 = 0
  /**
   * `date.formats()` when the misses reached `H1_HEAD_MISSES`: while the date
   * still has that count, `respond` neither compares nor keeps. -1 while on.
   */
  private headOff: i64 = -1
  /**
   * The accept serial of the peer whose responses the kept head was kept
   * for, -1 for none: `lendTo` drops a kept head lent to another peer.
   */
  private keptFor: i64 = -1
  /**
   * How many heads `respond` has copied from the kept one rather than written.
   *
   * @internal Read by `tests/link/net_http1_server_head_reuse` to tell a copied head from a written one.
   */
  headCopies: i64 = 0
  /**
   * The head and spans `restart` gives the parser while `lentParsed`, in
   * place of the ones a reader still holds: set by `lendParsed`.
   */
  private spareHead: u8[]
  private spareSpans: i32[]
  /** Why the caps refuse this connection, or "" for one that serves: `whyRefused`. */
  private fault: string

  /**
   * A connection under `config`. With a cap outside what the connection can
   * work with it is refused: it takes no input, sends nothing, `next`
   * answers `H1_ERROR`, `isDone` is true, and `whyRefused` names the cap.
   * `http1ConfigChecked` refuses the same caps as a `Result`.
   *
   * @param config the caps the connection is held to, read now and kept
   * @param date the `Date` its responses carry, shared with other connections; null makes it one of its own
   */
  constructor(config: Http1Config, date: HttpDate | null = null) {
    this.fault = http1ServerConfigFault(config)
    this.config = config
    // The parser is made first: the arena places each block after the last,
    // so its front fields sit on the lines just behind the connection's own.
    this.parser = new Http1Parser(config.maxTarget, config.maxHeaderBytes, config.maxHeaders, config.maxBody)
    this.date = date ?? new HttpDate()
    this.parser.keepText = false
    this.parser.maxChunk = config.chunkSize
    this.ws = null
    this.acceptKey = null
    this.noOutput = []
    this.output = this.noOutput
    this.spareHead = this.noOutput
    this.spareSpans = []
    this.pool = null
    this.inputs = null
    this.heads = null
    this.data = this.noOutput
    this.pong = this.noOutput
    this.noFields = []
    this.headBytes = this.noOutput
    this.headDate = this.date
    this.headLengths = []
    // A line must fit whole before the parser can read it, so the buffer
    // holds the longest request line or field line however small a chunk is.
    // Widened, though a connection that serves has every cap within 2^30: the
    // sums stay i32. A refused one holds nothing.
    let limit: i64 = toI64(config.chunkSize)
    const head: i64 = toI64(config.maxHeaderBytes) + toI64(2)
    const line: i64 = toI64(config.maxTarget) + toI64(H1_LINE_OVERHEAD)
    if (head > limit) {
      limit = head
    }
    if (line > limit) {
      limit = line
    }
    this.bufferLimit = this.fault.length > 0 ? 0 : toI32(limit)
    this.restart()
  }

  /**
   * Why this connection is refused: the cap of its `Http1Config` that no
   * connection can work with. `restart` keeps a refused connection refused.
   *
   * @returns the cap, its value and its range, or "" for a connection that serves
   */
  whyRefused(): string {
    return this.fault
  }

  /** Puts the connection back as the constructor left it, for the next peer. It allocates nothing. */
  restart(): void {
    if (this.lentParsed) {
      // A reader still holds the head and spans: the next peer's go in the
      // ones it gave, and the reader's stay its own.
      this.lentParsed = false
      this.parser.head = this.spareHead
      this.parser.spans = this.spareSpans
      this.spareHead = this.noOutput
    }
    this.parser.restart()
    const ws: WsDecoder | null = this.ws
    if (ws !== null) {
      ws.reset()
    }
    this.outputStart = 0
    this.outputEnd = 0
    this.data = this.noOutput
    this.dataStart = 0
    this.dataLength = 0
    this.opcode = 0
    this.status = 0
    this.pongLength = 0
    this.state = this.fault.length > 0 ? H1_S_FAILED : H1_S_HTTP
    this.response = H1_R_NONE
    this.responseFraming = 0
    this.responseLeft = 0
    this.responseEmpty = false
    this.requestOpen = false
    this.requestEnded = false
    this.closeAfter = false
    this.upgraded = false
    this.writeHeld = false
    this.pongPending = false
    this.inputEnded = false
    this.headTimed = false
    this.headSince = 0
    // A slot's next connection starts with no kept head, and its first
    // head is not taken for a repeat of the last connection's.
    this.headLength = 0
    this.headStatus = 0
    this.headMisses = 0
    this.headOff = -1
    this.keptFor = -1
    this.lingerSince = 0
    this.lingered = -1
    this.finishing = false
    this.mss = 0
    this.socketMss = 0
    this.fd = -1
    this.release()
    this.park()
  }

  /**
   * Lends the parser's head and spans to a reader that may hold them past
   * the connection: until `unlendParsed`, a `restart` gives the parser `head`
   * and `spans` in their place and leaves its own with the reader. While the
   * request is open they stay the parser's as well, unchanged.
   *
   * @param head an empty buffer, or one the reader is done with, that the parser takes as its head on a restart
   * @param spans the same for the parser's spans
   */
  lendParsed(head: u8[], spans: i32[]): void {
    this.spareHead = head
    this.spareSpans = spans
    this.lentParsed = true
  }

  /**
   * Ends `lendParsed`: the reader is done, and the parser's head and spans
   * are its own again. A connection resting meanwhile parks them now, as
   * `park` gives no lent head to the pool.
   *
   * @returns false when the connection restarted meanwhile, so the reader keeps what it was lent and the parser has the buffers it gave
   */
  unlendParsed(): boolean {
    const held: boolean = this.lentParsed
    this.lentParsed = false
    // `park` kept the head back while it was lent: a resting connection
    // gives it to the pool now.
    this.park()
    return held
  }

  /**
   * Gives the parser's input and head buffers to `inputs` and `heads` while
   * the connection rests between exchanges: speaking HTTP, no request open,
   * nothing fed and unread. Does nothing without the pools or otherwise,
   * and keeps a head lent by `lendParsed`.
   */
  park(): void {
    const inputs: Http1OutputPool | null = this.inputs
    const heads: Http1OutputPool | null = this.heads
    const p: Http1Parser = this.parser
    if (inputs === null || heads === null || this.state !== H1_S_HTTP || this.requestOpen || !p.resting()) {
      return
    }
    if (toI32(p.buf.length) > 0) {
      inputs.give(p.buf)
      p.buf = this.noOutput
      p.body = this.noOutput
      p.start = 0
      p.end = 0
      p.scan = 0
      p.lineStart = 0
      p.lineEnd = 0
    }
    // A lent head is the reader's too: it goes to the pool only once
    // `unlendParsed` ends the loan, or never, if a restart hands it over.
    if (toI32(p.head.length) > 0 && !this.lentParsed) {
      heads.give(p.head)
      p.head = this.noOutput
    }
  }

  /**
   * Takes back the buffers `park` gave away, before bytes are fed. A parked
   * buffer is `noOutput` itself, which a pointer compare finds without
   * loading the empty array's header from a line the request touches nowhere
   * else; any other empty buffer is still swapped for a lent one.
   */
  unpark(): void {
    const inputs: Http1OutputPool | null = this.inputs
    const heads: Http1OutputPool | null = this.heads
    const p: Http1Parser = this.parser
    const none: u8[] = this.noOutput
    if (inputs !== null && (p.buf === none || toI32(p.buf.length) === 0)) {
      p.buf = inputs.take()
      p.body = p.buf
    }
    if (heads !== null && (p.head === none || toI32(p.head.length) === 0)) {
      p.head = heads.take()
    }
  }

  // ---- Bytes in and out ---------------------------------------------------------

  /**
   * The most input the connection holds unread: what `inputRoom` counts against.
   *
   * @returns the cap in bytes on unread input: the buffer limit for HTTP, the message cap plus a frame header for WebSocket
   */
  inputLimit(): i32 {
    return this.state === H1_S_WEBSOCKET ? http1ServerAdd(this.config.maxMessage, 14) : this.bufferLimit
  }

  /**
   * How many bytes `feed` would take now: none while a write is held back or once the connection is closing.
   *
   * @returns how many more input bytes the connection takes now; 0 asks the carrier to stop reading
   */
  inputRoom(): i32 {
    if (this.writeHeld || this.inputEnded || this.state === H1_S_CLOSING || this.state === H1_S_FAILED) {
      return 0
    }
    let room: i32 = 0
    if (this.state === H1_S_WEBSOCKET) {
      // Only a WebSocket reads the decoder and the configured message cap,
      // so a request's check stays on the connection's front fields.
      const ws: WsDecoder | null = this.ws
      room = http1ServerSub(
        this.inputLimit(),
        ws !== null ? http1ServerSub(ws.end, ws.start) : this.parser.buffered()
      )
    } else {
      room = http1ServerSub(this.bufferLimit, this.parser.buffered())
    }
    return room > 0 ? room : 0
  }

  /**
   * Takes as much of `buf[off .. off + len)` as `inputRoom` allows and
   * answers how much; the rest is the caller's to feed again later. A window
   * outside `buf` takes nothing and answers `H1_INVALID`.
   *
   * @param buf the bytes the carrier read from the peer
   * @param off where in `buf` the new bytes start
   * @param len how many new bytes there are
   * @returns how many of them the connection took, from `off` (the rest is the caller's to feed again), or `H1_INVALID` for a window outside `buf`
   */
  feed(buf: u8[], off: i32, len: i32): i32 {
    // A window outside `buf` is the caller's mistake, answered rather than
    // read short; spelled inline so the prover keeps `off + len <= buf.length`.
    if (off < 0 || len < 0 || off > toI32(buf.length) || len > toI32(buf.length) - off) {
      return H1_INVALID
    }
    const room: i32 = this.inputRoom()
    const n: i32 = len < room ? len : room
    if (n <= 0) {
      return 0
    }
    if (this.state === H1_S_WEBSOCKET) {
      // `[off, off + n)` lies inside the window checked above, as `n <= len`;
      // spelled as `end - off` behind its test so the decoder's check is proven.
      const ws: WsDecoder = this.decoder()
      const end: i32 = toI32(toI64(off) + toI64(n))
      if (off < 0 || off > end || end > toI32(buf.length)) {
        this.abort()
        return 0
      }
      ws.feed(buf, off, end - off)
    } else {
      this.unpark()
      // In the window checked above, so `tryFeed` takes it; false would be a
      // window it refused, and the connection could not go on.
      if (!this.parser.tryFeed(buf, off, n)) {
        this.abort()
        return 0
      }
    }
    return n
  }

  /**
   * `feed` without the copy: reads at most `want` bytes from the socket `fd`
   * straight into the parser's input, and no more than `inputRoom` allows.
   * The parser makes the room (`Http1Parser.reserveInput`), so the read may
   * come back shorter than `want` because its window, not the socket, ran
   * out: then the parser's input has no free byte left after the read. A
   * WebSocket, and a parser that has closed or refused, read no window: the
   * carrier reads into a buffer of its own and calls `feed`, as before.
   *
   * @param fd the connection's socket
   * @param want the most bytes to read
   * @returns the count `netRead` answered (0 at end of input, a negative
   *   errno such as `H1_AGAIN`), or `H1_INVALID`, reading nothing, when the
   *   connection reads no window now
   */
  fillFrom(fd: i32, want: i32): i32 {
    const room: i32 = this.inputRoom()
    const most: i32 = want < room ? want : room
    if (most <= 0 || this.state === H1_S_WEBSOCKET) {
      return H1_INVALID
    }
    this.unpark()
    const p: Http1Parser = this.parser
    const ask: i32 = p.reserveInput(most)
    if (ask <= 0) {
      return H1_INVALID
    }
    const buf: u8[] = p.inputBytes()
    const off: i32 = p.inputEnd()
    // `reserveInput` left `ask` free bytes after `off`; spelled out so the
    // read's window is checked here rather than trusted across the call.
    if (off < 0 || off > toI32(buf.length) || ask > toI32(buf.length) - off) {
      return H1_INVALID
    }
    const n: i32 = netRead(fd, buf, off, ask)
    // `netRead` answers at most `ask`, which the parser made room for; a
    // count past it is a broken read, and the connection is aborted rather
    // than left holding bytes it never read.
    if (n > 0 && (n > ask || !p.commitInput(n))) {
      this.abort()
    }
    return n
  }

  /** The peer's byte stream has ended: once what it sent is answered, the connection is done. */
  endInput(): void {
    this.inputEnded = true
  }

  /**
   * Whether the peer's byte stream has ended (`endInput`): a request still
   * held on the connection is one its client hung up on, or half-closed.
   *
   * @returns true once the carrier read the end of the peer's stream
   */
  ended(): boolean {
    return this.inputEnded
  }

  /** The socket failed: nothing more is sent or read, and the connection is done. */
  abort(): void {
    this.state = H1_S_FAILED
    this.lingered = -1
    this.finishing = false
    this.outputStart = 0
    this.outputEnd = 0
    this.pongPending = false
    this.writeHeld = false
    this.fd = -1
    this.release()
  }

  /**
   * Borrows `output` from the pool between connections of one, for a
   * connection that keeps its own makes it the first time: before anything
   * is written into it, which is why `room` calls it. It allocates only when
   * the pool has no free buffer, or for a connection's own, once.
   */
  private acquire(): void {
    if (this.outputCap > 0) {
      return
    }
    const pool: Http1OutputPool | null = this.pool
    const output: u8[] = pool !== null ? pool.take() : http1ServerBytes(this.config.outputSize)
    this.output = output
    this.outputCap = toI32(output.length)
    this.outputStart = 0
    this.outputEnd = 0
  }

  /**
   * Gives `output` back to the pool once nothing in it is waiting: no bytes
   * to send, no write held back for room. The carrier calls it after each
   * send; a connection that keeps its own buffer keeps it.
   */
  release(): void {
    const pool: Http1OutputPool | null = this.pool
    if (pool === null || this.outputCap === 0 || this.outputEnd > this.outputStart || this.writeHeld) {
      return
    }
    pool.give(this.output)
    this.output = this.noOutput
    this.outputCap = 0
    this.outputStart = 0
    this.outputEnd = 0
  }

  /**
   * Marks the first `n` bytes of the output sent.
   *
   * @param n how many bytes from `outputStart` the carrier sent; more than are waiting counts as all of them
   */
  consume(n: i32): void {
    const pending: i32 = http1ServerSub(this.outputEnd, this.outputStart)
    this.outputStart = http1ServerAdd(this.outputStart, n < pending ? n : pending)
    if (this.outputStart === this.outputEnd) {
      this.outputStart = 0
      this.outputEnd = 0
    }
  }

  /**
   * Whether the output holds bytes to send.
   *
   * @returns true while `output[outputStart .. outputEnd)` is not empty, so the carrier should wait for writable
   */
  wantsWrite(): boolean {
    return this.outputEnd > this.outputStart
  }

  /**
   * Whether the connection is over and everything is sent: the carrier closes it.
   *
   * @returns true once the connection is closing or failed and no byte or pong is left to send
   */
  isDone(): boolean {
    return (
      (this.state === H1_S_CLOSING || this.state === H1_S_FAILED) && !this.wantsWrite() && !this.pongPending
    )
  }

  /**
   * Whether the connection is between requests, so that a server draining
   * gracefully may close it without cutting a request short: it speaks HTTP,
   * not upgraded or closing, no request is open, no next head has begun to
   * arrive (its `headTimeout` clock has not started), and every byte of the
   * last response is sent.
   *
   * @returns true while closing the connection loses nothing its client sent or is owed
   */
  betweenRequests(): boolean {
    return this.state === H1_S_HTTP && !this.requestOpen && !this.headTimed && !this.wantsWrite()
  }

  /**
   * Whether the connection holds nothing its peer needs kept between
   * requests: `betweenRequests`, with no output borrowed, no write held back
   * or pong owed, the peer's stream not ended, no close asked for, no
   * lingering close, no program-set `mss`, and no byte fed and unread. Such a
   * connection is the same for any peer, so `Http1Server` lends it to the
   * next slot that reads and keeps only the slot's `lastActive` and
   * `socketMss` while it rests.
   *
   * @returns true when the connection may serve another peer's next request as it is
   * @internal Called by `Http1Server.flush` in this module to free a resting slot's connection.
   */
  /**
   * Takes the connection for the peer accepted as `owner`, dropping its kept
   * head unless that peer's own responses wrote it, so that how long
   * `respond` takes tells one peer nothing of another's heads (H1-7).
   *
   * @param owner the accept serial of the peer the connection serves next
   * @internal Called by `Http1Server` in this module as it lends a connection to a slot.
   */
  lendTo(owner: i64): void {
    if (this.keptFor !== owner) {
      this.headLength = 0
      this.headStatus = 0
      this.headMisses = 0
      this.headOff = -1
      this.keptFor = owner
    }
  }

  /**
   * Whether the connection holds nothing a resting keep-alive slot must keep:
   * speaking HTTP with no request open, no head clock started, no output
   * borrowed or unsent, no write held or pong owed, the peer's stream not
   * ended, no close asked for or lingering, no program-set `mss`, and its
   * parser at rest. `Http1Server` then gives the connection back for another
   * busy slot.
   *
   * @returns true when the connection may be lent to another slot.
   * @internal Called by `Http1Server` in this module at `flush`.
   */
  rests(): boolean {
    return (
      this.state === H1_S_HTTP &&
      !this.requestOpen &&
      !this.headTimed &&
      this.outputCap === 0 &&
      this.outputEnd === this.outputStart &&
      !this.writeHeld &&
      !this.pongPending &&
      !this.inputEnded &&
      !this.closeAfter &&
      this.lingered < 0 &&
      this.mss === 0 &&
      this.parser.resting()
    )
  }

  /** The room at the end of the output, once what was sent is moved out of the way. */
  private room(): i32 {
    // Tested here, so that the usual case, an output already held, is no call.
    if (this.outputCap === 0) {
      this.acquire()
    }
    const output: u8[] = this.output
    const live: i32 = http1ServerSub(this.outputEnd, this.outputStart)
    // The live bytes lie inside the output, so the move always succeeds; were
    // they not, the output stays as it is and only its end is room.
    if (this.outputStart > 0 && (live <= 0 || tryCopyBytes(output, 0, output, this.outputStart, live))) {
      this.outputStart = 0
      this.outputEnd = live > 0 ? live : 0
    }
    return http1ServerSub(toI32(output.length), this.outputEnd)
  }

  /** The room a response or a frame may use: all but the control reserve. */
  private bodyRoom(): i32 {
    const r: i32 = http1ServerSub(this.room(), H1_CONTROL_RESERVE)
    return r > 0 ? r : 0
  }

  // ---- Events -------------------------------------------------------------------

  /**
   * The next event; see the module comment.
   *
   * @returns one of the `H1_` events: `H1_NEED_MORE` when there is nothing to hand over yet, `H1_ERROR` once the connection has failed
   */
  next(): i32 {
    if (this.state === H1_S_FAILED) {
      return H1_ERROR
    }
    if (this.writeHeld) {
      // Half the output free before the program is asked to write again, so
      // that a slow reader is not answered one small write at a time.
      if (toI64(this.bodyRoom()) * toI64(2) < toI64(this.config.outputSize) - toI64(H1_CONTROL_RESERVE)) {
        return H1_NEED_MORE
      }
      this.writeHeld = false
      return H1_WRITE
    }
    if (this.state === H1_S_CLOSING) {
      return H1_NEED_MORE
    }
    if (this.state === H1_S_WEBSOCKET) {
      return this.nextFrame()
    }
    return this.nextRequest()
  }

  /** `next` while the connection speaks HTTP. */
  private nextRequest(): i32 {
    while (true) {
      if (this.requestEnded) {
        // A body with nothing left to send is over, `end()` or not: no body
        // at all, or a length met in full. Chunked and unframed bodies have
        // no length to count, so only `end()` finishes them.
        const counted: boolean = this.responseFraming >= 0 && this.responseLeft === 0
        if (this.response === H1_R_BODY && (this.responseEmpty || counted)) {
          this.response = H1_R_DONE
        }
        if (this.response !== H1_R_DONE) {
          return H1_NEED_MORE
        }
        // The exchange is over: the next request, a WebSocket, or the close.
        this.requestOpen = false
        this.requestEnded = false
        this.response = H1_R_NONE
        if (this.upgraded) {
          const p: Http1Parser = this.parser
          const ws: WsDecoder = this.decoder()
          ws.reset()
          // What the parser holds past the head: its own buffer's window,
          // tested so the decoder's window check is proven. A parser that
          // broke it is a connection that cannot go on.
          const held: u8[] = p.buf
          const from: i32 = p.start
          const end: i32 = toI32(toI64(from) + toI64(p.buffered()))
          if (from < 0 || from > end || end > toI32(held.length)) {
            this.abort()
            return H1_ERROR
          }
          ws.feed(held, from, end - from)
          this.state = H1_S_WEBSOCKET
          return this.nextFrame()
        }
        if (this.closeAfter) {
          this.state = H1_S_CLOSING
          return H1_NEED_MORE
        }
        // A pipelined head that waited behind the exchange starts its clock
        // now that it is the one being read. The carrier stamped `lastActive`
        // when it last moved a byte, which is no earlier than these bytes came.
        this.headArrived(this.lastActive)
      }
      const event: i32 = this.parser.next()
      if (event === HTTP1_HEAD) {
        // The head is whole, so its deadline is met; the next head's starts
        // when its first byte is fed (`headArrived`).
        this.headTimed = false
        this.requestOpen = true
        this.response = H1_R_NONE
        this.closeAfter = !this.parser.keepAlive
        this.upgraded = false
        return H1_REQUEST
      }
      if (event === HTTP1_BODY) {
        this.data = this.parser.body
        this.dataStart = this.parser.bodyOff
        this.dataLength = this.parser.bodyLen
        return H1_BODY
      }
      if (event === HTTP1_END) {
        this.requestEnded = true
        return H1_END
      }
      if (event === HTTP1_UPGRADE) {
        // Reached only once a response that did not switch is over.
        this.parser.declineUpgrade()
      } else if (event === HTTP1_ERROR) {
        return this.fail(this.parser.status)
      } else if (event === HTTP1_CLOSED) {
        this.state = H1_S_CLOSING
        return H1_NEED_MORE
      } else {
        // HTTP1_NEED_MORE. A request cut off by the end of the stream is
        // over: there is no one left to answer.
        if (this.inputEnded) {
          this.state = H1_S_CLOSING
        }
        return H1_NEED_MORE
      }
    }
  }

  /**
   * Refuses the request with `status`: the response that says so, when none
   * has started, and the close after it. Answers `H1_ERROR`.
   */
  private fail(status: i32): i32 {
    this.status = status
    if (this.response === H1_R_NONE) {
      // The control reserve keeps room for this whatever the output holds.
      this.room()
      const end: i32 = http1WriteResponseHead(
        this.output,
        this.outputEnd,
        status,
        http1ServerReason(status),
        this.noFields,
        this.noFields,
        H1_ZERO,
        "close",
        this.date.current()
      )
      if (end >= 0) {
        this.outputEnd = end
      }
    }
    this.state = H1_S_FAILED
    this.writeHeld = false
    return H1_ERROR
  }

  /** The frame decoder, made on the slot's first switch to WebSocket. */
  private decoder(): WsDecoder {
    const ws: WsDecoder | null = this.ws
    if (ws !== null) {
      return ws
    }
    const made: WsDecoder = new WsDecoder(true, this.config.maxMessage)
    this.ws = made
    return made
  }

  /** `next` once the slot has switched to WebSocket. */
  private nextFrame(): i32 {
    while (true) {
      if (this.pongPending && !this.sendPong()) {
        return H1_NEED_MORE
      }
      const ws: WsDecoder = this.decoder()
      const event: i32 = ws.next()
      if (event === WS_MESSAGE) {
        this.opcode = ws.opcode
        this.data = ws.data
        this.dataStart = 0
        this.dataLength = ws.dataLen
        return H1_WS_MESSAGE
      }
      if (event === WS_PING) {
        const n: i32 = ws.dataLen
        if (this.pong.length === 0) {
          this.pong = new Array<u8>(WS_MAX_CONTROL)
        }
        for (let k: i32 = 0; k < n && k < toI32(this.pong.length) && k < toI32(ws.data.length); k++) {
          this.pong[k] = ws.data[k]
        }
        this.pongLength = n
        this.pongPending = true
      } else if (event === WS_CLOSE) {
        this.status = ws.closeCode
        this.sendClose(ws.closeCode)
        this.state = H1_S_CLOSING
        return H1_WS_CLOSE
      } else if (event === WS_ERROR) {
        this.status = ws.closeCode
        this.sendClose(ws.closeCode)
        this.state = H1_S_FAILED
        return H1_ERROR
      } else if (event === WS_NEED_MORE) {
        if (this.inputEnded) {
          this.state = H1_S_CLOSING
        }
        return H1_NEED_MORE
      }
      // A pong needs no answer: read on.
    }
  }

  /** Writes the pending pong if it fits, from the control reserve; answers whether it went. */
  private sendPong(): boolean {
    this.room()
    const end: i32 = websocketWriteFrame(
      this.output,
      this.outputEnd,
      true,
      WS_OP_PONG,
      this.pong,
      H1_ZERO,
      this.pongLength,
      null
    )
    if (end < 0) {
      return false
    }
    this.outputEnd = end
    this.pongPending = false
    return true
  }

  /** Writes a close frame with `code` (none for 1005), from the control reserve. */
  private sendClose(code: i32): void {
    this.room()
    const payload: u8[] | null = websocketClosePayload(code, "")
    // A code that may not be sent (1005, for a close that had none) is
    // answered with an empty close.
    const body: u8[] = payload ?? this.noOutput
    const n: i32 = payload === null ? H1_ZERO : toI32(body.length)
    const end: i32 = websocketWriteFrame(
      this.output,
      this.outputEnd,
      true,
      WS_OP_CLOSE,
      body,
      H1_ZERO,
      n,
      null
    )
    if (end >= 0) {
      this.outputEnd = end
    }
  }

  // ---- The response -------------------------------------------------------------

  /**
   * Whether the program may answer the current request now.
   *
   * @returns true while a request's head has been read and no response to it has been started
   */
  answerable(): boolean {
    return this.state === H1_S_HTTP && this.requestOpen && this.response === H1_R_NONE
  }

  /**
   * Answers the current request with `status` and the fields `names[k]`:
   * `values[k]`, and the framing `bodyLength` asks for: a length, or
   * `HTTP1_CHUNKED`, or `HTTP1_NO_BODY` for a 1xx, a 204 or a 304. A 1xx
   * (but 101) is interim and the final status follows it. Answers 0;
   * `H1_INVALID` for a status outside 100 to 599 or 101, a reserved field, a
   * name or value `http1WriteResponseHead` refuses, or a head larger than the
   * output; `H1_AGAIN` when the output has no room for it yet (`H1_WRITE`
   * says when to try again); `H1_CLOSED` with no request to answer.
   *
   * A response with no body (a `bodyLength` of 0, a HEAD, a 204 or a 304) is
   * finished once this returns 0, and one with a length once `write` or
   * `sendBody` has taken all of it: `end` is optional for both. A chunked
   * body is finished only by `end`.
   *
   * @param status the HTTP status code to send, 100 to 599 but not 101
   * @param names the program's field names, one per field; nothing checks their
   *   case, and the reserved names are refused in any ASCII case
   * @param values each field's value, at the same index as its name
   * @param bodyLength the body's length in bytes, `HTTP1_CHUNKED`, or `HTTP1_NO_BODY`
   * @returns 0 once the head is queued, else `H1_INVALID`, `H1_AGAIN` or `H1_CLOSED` as above
   */
  respond(status: i32, names: u8[][], values: u8[][], bodyLength: i32): i32 {
    if (!this.answerable()) {
      return H1_CLOSED
    }
    if (status < 100 || status > 599 || status === 101) {
      return H1_INVALID
    }
    const interim: boolean = status < 200
    const empty: boolean = interim || status === 204 || status === 304 || this.parser.methodIs("HEAD")
    if (!empty && bodyLength === HTTP1_NO_BODY) {
      return H1_INVALID
    }
    let framing: i32 = bodyLength
    let close: boolean = this.closeAfter
    // Chunked is HTTP/1.1's: an HTTP/1.0 client reads the body to the close.
    if (!empty && bodyLength === HTTP1_CHUNKED && this.parser.minor === 0) {
      framing = HTTP1_NO_BODY
      close = true
    }
    let connection: string = ""
    let code: i32 = H1_CONN_NONE
    if (!interim && close) {
      connection = "close"
      code = H1_CONN_CLOSE
    } else if (!interim && this.parser.minor === 0) {
      connection = "keep-alive"
      code = H1_CONN_KEEP_ALIVE
    }
    // Asked first, so that a second that has turned is a new head.
    const date: u8[] = this.date.current()
    // Off for the rest of the second once heads stop repeating, so that a
    // program whose heads differ pays this test and no more.
    if (!interim && this.date.formats() !== this.headOff) {
      if (this.sameHead(status, names, values, framing, code)) {
        // `bodyRoom` stops short of the output's end, so the copy fits; a
        // copy that did not would write the head out afresh below.
        if (
          this.headLength <= this.bodyRoom() &&
          tryCopyBytes(this.output, this.outputEnd, this.headBytes, H1_ZERO, this.headLength)
        ) {
          this.outputEnd = http1ServerAdd(this.outputEnd, this.headLength)
          this.headMisses = 0
          // A count past 2^31 - 2 heads stays there: no server lives that long.
          const copies: i64 = this.headCopies
          this.headCopies = copies < 2147483646 ? copies + 1 : copies
          return this.begin(close, framing, empty)
        }
      }
    }
    const count: i32 = toI32(names.length)
    for (let k: i32 = 0; k < count; k++) {
      if (http1ServerReserved(names[k])) {
        return H1_INVALID
      }
    }
    const room: i32 = this.bodyRoom()
    const start: i32 = this.outputEnd
    const reason: string = http1ServerReason(status)
    const end: i32 = http1WriteResponseHead(
      this.output,
      start,
      status,
      reason,
      names,
      values,
      framing,
      connection,
      date
    )
    if (end === HTTP1_REFUSED) {
      return H1_INVALID
    }
    if (end < 0 || http1ServerSub(end, start) > room) {
      // The head was not written, or ate into the reserve: take it back.
      if (http1ServerSub(end, start) > http1ServerSub(this.config.outputSize, H1_CONTROL_RESERVE)) {
        return H1_INVALID
      }
      if (start === 0) {
        return H1_INVALID
      }
      this.writeHeld = true
      return H1_AGAIN
    }
    this.outputEnd = end
    if (interim) {
      return 0
    }
    if (this.date.formats() !== this.headOff) {
      // A head written here is a miss: the kept one did not match.
      const was: i32 = this.headMisses
      const misses: i32 = was < H1_HEAD_MISSES ? was + 1 : H1_HEAD_MISSES
      this.headMisses = misses
      if (misses < H1_HEAD_MISSES) {
        this.keepHead(start, end, status, reason, names, values, framing, code)
      } else {
        this.headMisses = 0
        this.headOff = this.date.formats()
        this.headShape(status, framing, code, count)
      }
    } else {
      this.headShape(status, framing, code, count)
    }
    return this.begin(close, framing, empty)
  }

  /** The final response's head is queued: the exchange now owes its body. Answers 0. */
  private begin(close: boolean, framing: i32, empty: boolean): i32 {
    this.closeAfter = close
    this.response = H1_R_BODY
    this.responseFraming = framing
    this.responseLeft = framing >= 0 ? framing : 0
    this.responseEmpty = empty
    return 0
  }

  /**
   * Whether the kept head is the one `respond` would write now: the same
   * status, framing and `Connection`, the same `date` not reformatted since,
   * and the program's fields the same in number and, one by one, byte for
   * byte. Its cost is a compare of the fields' bytes, which stops at the
   * first that differs.
   */
  private sameHead(status: i32, names: u8[][], values: u8[][], framing: i32, connection: i32): boolean {
    const count: i32 = toI32(names.length)
    if (
      this.headLength === 0 ||
      status !== this.headStatus ||
      framing !== this.headFraming ||
      connection !== this.headConnection ||
      count !== this.headFields ||
      toI32(values.length) !== count ||
      this.date !== this.headDate ||
      this.date.formats() !== this.headFormats
    ) {
      return false
    }
    const kept: u8[] = this.headBytes
    const limit: i32 = this.headLength
    let at: i32 = this.headFieldsAt
    const lengths: i32[] = this.headLengths
    const kinds: i32 = toI32(lengths.length)
    // `count` is both arrays' length; testing each proves every access, and
    // `j` walks `lengths` two to a field, inside it.
    let j: i32 = 0
    for (let i: i32 = 0; i < toI32(names.length) && i < toI32(values.length) && at >= 0; i += 1) {
      if (j < 0 || j >= kinds - 1) {
        return false
      }
      // Both lengths, so that a value cannot match the kept bytes past its
      // own field and pass for the kept head without its text checks.
      const name: u8[] = names[i]
      const value: u8[] = values[i]
      if (toI32(name.length) !== lengths[j] || toI32(value.length) !== lengths[j + 1]) {
        return false
      }
      at = http1ServerKept(kept, at, limit, name, 58)
      at = http1ServerKept(kept, at, limit, value, 13)
      j += 2
    }
    return at >= 0
  }

  /**
   * Records the shape of the final head just written (its status, framing,
   * `Connection` and number of fields) as the head the next is compared
   * with, and drops the kept head's bytes. Called for every final head
   * written, kept or not, including while keeping is off, so that whether
   * the next head counts as a repeat depends on the head written before it,
   * not on where a second turned. Answers whether the shape repeats the last.
   */
  private headShape(status: i32, framing: i32, connection: i32, fields: i32): boolean {
    const again: boolean =
      status === this.headStatus && connection === this.headConnection && fields === this.headFields
    this.headStatus = status
    this.headFraming = framing
    this.headConnection = connection
    this.headFields = fields
    this.headLength = 0
    return again
  }

  /**
   * Records the final head just written at `output[start .. end)`, with what
   * it was written from, for `sameHead`. Its bytes are kept only when the
   * head before it had the same status, `Connection` and number of fields,
   * so that a program whose every head differs in those pays a few stores
   * per response and no copy; a head longer than `H1_HEAD_KEEP`, or with
   * more than `H1_HEAD_FIELDS` fields, is never kept. The framing is left
   * out of that test (`sameHead` still compares it): a body length that
   * varies would otherwise make the buffer's allocation wait for two equal
   * lengths in a row among the few heads kept each second, a moment set by
   * the clock rather than the program. The buffer is made at the first head
   * that is kept, so a connection whose heads never repeat their shape holds
   * none. `respond` stops calling it, and `sameHead`, for the
   * rest of the second once `H1_HEAD_MISSES` heads in a row are written.
   */
  private keepHead(
    start: i32,
    end: i32,
    status: i32,
    reason: string,
    names: u8[][],
    values: u8[][],
    framing: i32,
    connection: i32
  ): void {
    const n: i32 = http1ServerSub(end, start)
    const fields: i32 = toI32(names.length)
    const again: boolean = this.headShape(status, framing, connection, fields)
    if (n < 0 || n > H1_HEAD_KEEP || fields > H1_HEAD_FIELDS) {
      return
    }
    if (!again) {
      return
    }
    if (toI32(this.headBytes.length) < n) {
      // `n` is at most `H1_HEAD_KEEP`, so the rounded length is a `u16`.
      // A power of two: rounding up is adding one short of it and masking.
      this.headBytes = new Array<u8>(
        toU16((toU32(n) + toU32(H1_HEAD_ROUND) - toU32(1)) & (toU32(0) - toU32(H1_HEAD_ROUND)))
      )
    }
    // `fields` is at most `H1_HEAD_FIELDS`, so twice it is a `u16`.
    const kinds: u16 = toU16(toU32(fields) * toU32(2))
    if (toI32(this.headLengths.length) < toI32(kinds)) {
      this.headLengths = new Array<i32>(kinds)
    }
    const lengths: i32[] = this.headLengths
    const room: i32 = toI32(lengths.length)
    let j: i32 = 0
    for (let i: i32 = 0; i < fields && i < toI32(names.length) && i < toI32(values.length); i += 1) {
      if (j < 0 || j >= room - 1) {
        break
      }
      lengths[j] = toI32(names[i].length)
      lengths[j + 1] = toI32(values[i].length)
      j += 2
    }
    // A head that will not copy is not kept: `headLength` stays 0.
    if (!tryCopyBytes(this.headBytes, H1_ZERO, this.output, start, n)) {
      return
    }
    // The field lines start past "HTTP/1.1 NNN " reason CRLF.
    this.headFieldsAt = http1ServerAdd(15, toI32(reason.length))
    this.headLength = n
    this.headDate = this.date
    this.headFormats = this.date.formats()
  }

  /**
   * Writes `buf[off .. off + len)` of the response body, as much as the output
   * has room for, and answers how much: a chunk of a chunked body, or bytes
   * of one with a length (more than it still owes is `H1_INVALID`). When not
   * everything was taken, `H1_WRITE` says when to try the rest; `H1_AGAIN`
   * when nothing was. A response with no body takes everything and sends
   * nothing. `H1_CLOSED` with no response under way. A window outside `buf`
   * is `H1_INVALID`, before anything else is looked at. Once the bytes taken reach the `Content-Length`, the response is
   * finished whether or not `end` follows; a chunked body still needs `end`.
   *
   * @param buf the body bytes to send, which stay the caller's
   * @param off where in `buf` the window starts
   * @param len how many bytes the window holds
   * @returns how many bytes from `off` were taken, or `H1_AGAIN`, `H1_INVALID` (a window outside `buf` among them) or `H1_CLOSED` as above
   */
  write(buf: readonly u8[], off: i32, len: i32): i32 {
    // A window outside `buf` is the caller's mistake, answered rather than
    // read short; spelled inline so the prover keeps `off + len <= buf.length`.
    if (off < 0 || len < 0 || off > toI32(buf.length) || len > toI32(buf.length) - off) {
      return H1_INVALID
    }
    if (this.response !== H1_R_BODY || this.state !== H1_S_HTTP) {
      return H1_CLOSED
    }
    if (this.responseEmpty || len === 0) {
      return len
    }
    const chunked: boolean = this.responseFraming === HTTP1_CHUNKED
    if (this.responseFraming >= 0 && len > this.responseLeft) {
      return H1_INVALID
    }
    const room: i32 = this.bodyRoom()
    let take: i32 = len
    if (chunked) {
      const fits: i32 = http1ServerSub(room, H1_CHUNK_OVERHEAD)
      if (take > fits) {
        take = fits
      }
    } else if (take > room) {
      take = room
    }
    if (take <= 0) {
      this.writeHeld = true
      return H1_AGAIN
    }
    if (chunked) {
      // The window was checked on entry, and `take` only shortens it.
      const end: i32 = http1TryWriteChunk(this.output, this.outputEnd, buf, off, take)
      if (end === HTTP1_BAD_WINDOW) {
        return H1_INVALID
      }
      this.outputEnd = end
    } else {
      this.outputEnd = http1ServerCopy(this.output, this.outputEnd, buf, off, take)
      if (this.responseFraming >= 0) {
        this.responseLeft = http1ServerSub(this.responseLeft, take)
      }
    }
    if (take < len) {
      this.writeHeld = true
    }
    return take
  }

  /**
   * `write` of `buf[off .. off + len)`, sent from `buf` itself where it can be:
   * under a `Content-Length` response on a connection whose carrier named its
   * socket (`fd`, set by `Http1Server.accept`) and with no write held back, the
   * queued output and the body leave in one `netWrite2`, and only what the
   * socket did not take is copied into the output, the way `write` copies it
   * (what does not fit is answered short, and `H1_WRITE` says when to send the
   * rest).
   *
   * Once it returns the connection holds no reference to `buf`, so the caller
   * may reuse or give back its bytes at once. A chunked or empty response, a
   * write held back (`H1_AGAIN` or a short answer not yet followed by
   * `H1_WRITE`), and a connection with no socket (`Http1TlsServer`, a sans-IO
   * carrier) copy all of it: it is `write`, with the same bytes on the wire.
   * Answers what `write` answers, `H1_INVALID` for more than the response still
   * owes; `H1_CLOSED` also when the socket failed during the send, which aborts
   * the connection. A window outside `buf` is `H1_INVALID`, before the
   * socket or the response is looked at. As with `write`, a
   * `Content-Length` body sent in full needs no `end`.
   *
   * @param buf the body bytes to send, free for the caller to reuse once this returns
   * @param off where in `buf` the window starts
   * @param len how many bytes the window holds
   * @returns how many bytes from `off` were sent or queued, or the error `write` would answer (`H1_INVALID` for a window outside `buf`)
   */
  sendBody(buf: readonly u8[], off: i32, len: i32): i32 {
    // A window outside `buf` is the caller's mistake, answered rather than
    // read short; spelled inline so the prover keeps `off + len <= buf.length`.
    if (off < 0 || len < 0 || off > toI32(buf.length) || len > toI32(buf.length) - off) {
      return H1_INVALID
    }
    if (
      this.fd < 0 ||
      this.writeHeld ||
      this.response !== H1_R_BODY ||
      this.state !== H1_S_HTTP ||
      this.responseEmpty ||
      this.responseFraming < 0 ||
      len === 0 ||
      len > this.responseLeft
    ) {
      return this.write(buf, off, len)
    }
    const start: i32 = this.outputStart
    const end: i32 = this.outputEnd
    // `0 <= start <= end <= output.length` holds for every queued window; one
    // that broke it would make `netWrite2` panic, so it ends the connection.
    // `buf`'s window is the guard's above; no call comes between, so the
    // prover still holds it, and `end - start` is spelled inline for the same.
    if (start < 0 || start > end || end > toI32(this.output.length)) {
      this.abort()
      return H1_CLOSED
    }
    const pending: i32 = end - start
    const n: i32 = netWrite2(this.fd, this.output, start, end - start, buf, off, len)
    if (n < 0 && n !== H1_AGAIN) {
      this.abort()
      return H1_CLOSED
    }
    let sent: i32 = 0
    // pending + len > 0 here (len > 0 above), so netWrite2 never answers 0: it is a count, H1_AGAIN or a failure.
    if (n > 0) {
      this.lastActive = monotonicNanos()
      this.consume(n)
      sent = n > pending ? http1ServerSub(n, pending) : 0
      this.responseLeft = http1ServerSub(this.responseLeft, sent)
    }
    if (sent < len) {
      const copied: i32 = this.write(buf, http1ServerAdd(off, sent), http1ServerSub(len, sent))
      if (copied > 0) {
        sent = http1ServerAdd(sent, copied)
      } else if (sent === 0) {
        return copied
      }
    }
    this.release()
    return sent
  }

  /**
   * Ends the response: the last chunk of a chunked body. Answers 0;
   * `H1_INVALID` for a response with a length that still owes bytes;
   * `H1_AGAIN` when the last chunk does not fit yet; `H1_CLOSED` with no
   * response under way.
   *
   * Required for a chunked body, and for an unframed one (a chunked response
   * to HTTP/1.0), which only `end` can say is over: without it the connection
   * waits and the next request is never read. Optional for a response with
   * no body or a `Content-Length` written in full, which the connection
   * finishes itself when it moves to the next request; called before then it
   * answers 0, and after then `H1_CLOSED`.
   *
   * @returns 0 once the response is complete, else `H1_INVALID`, `H1_AGAIN` or `H1_CLOSED` as above
   */
  end(): i32 {
    if (this.response !== H1_R_BODY || this.state !== H1_S_HTTP) {
      return H1_CLOSED
    }
    if (this.responseEmpty) {
      this.response = H1_R_DONE
      return 0
    }
    if (this.responseFraming >= 0 && this.responseLeft > 0) {
      return H1_INVALID
    }
    if (this.responseFraming === HTTP1_CHUNKED) {
      // The last chunk comes out of the body's room, not the reserve.
      if (this.bodyRoom() < 5) {
        this.writeHeld = true
        return H1_AGAIN
      }
      this.outputEnd = http1WriteLastChunk(this.output, this.outputEnd)
    }
    this.response = H1_R_DONE
    // A response with neither a length nor chunks ends with the connection.
    if (this.responseFraming === HTTP1_NO_BODY) {
      this.closeAfter = true
    }
    return 0
  }

  // ---- Content coding -----------------------------------------------------------

  /**
   * The content coding to answer the current request with, read from its
   * `Accept-Encoding` with gzip alone offered (`httpAcceptEncoding`), never
   * deflate: `HTTP_CODING_GZIP`, `HTTP_CODING_IDENTITY` (also with no such
   * field), or `HTTP_CODING_NONE` when the client refuses identity and does
   * not take gzip. Allocates nothing. Read at `H1_REQUEST`, `H1_BODY` or `H1_END`
   * alike: the head stays the request's until its response is done.
   *
   * @returns the `HTTP_CODING_` value the response should use, ready to pass to `respondEncoded`
   */
  acceptEncoding(): i32 {
    return this.acceptEncodingOf(HTTP_OFFER_GZIP)
  }

  /**
   * Whether the current request's `Accept-Encoding` refuses the body as it
   * is (`httpIdentityRefused`); `respondEncoded` given gzip then gzips any body it can.
   *
   * @returns true when the client's `Accept-Encoding` rules out the body as it is, so only a compressed one is acceptable
   */
  identityRefused(): boolean {
    return this.acceptEncodingOf(toI32(0)) === HTTP_CODING_NONE
  }

  /** `httpAcceptEncoding` of the current request's `Accept-Encoding`, with `offered`. */
  private acceptEncodingOf(offered: i32): i32 {
    const parser: Http1Parser = this.parser
    const i: i32 = parser.headerIndex("accept-encoding")
    const spans: i32[] = parser.spans
    // Widened: a header's value span is `spans[4i + 2 .. 4i + 3]`, tested
    // against the array before either is read.
    const k: i32 = toI32(toI64(i) * toI64(4) + toI64(2))
    if (i < 0 || k < 0 || k >= toI32(spans.length) - 1) {
      return HTTP_CODING_IDENTITY
    }
    const start: i32 = spans[k]
    const end: i32 = spans[k + 1]
    if (start < 0 || start > end || end > toI32(parser.head.length)) {
      return HTTP_CODING_IDENTITY
    }
    return httpAcceptEncoding(parser.head, start, end, offered)
  }

  /**
   * The segment `respondEncoded` counts in under `enc.segmentMode`: this
   * connection's `mss` when the program set it, else `enc.mss` when the
   * program set it (above 0), else the socket's (`socketMss`), else
   * `HTTP_DEFAULT_MSS`.
   *
   * @param enc the compressor whose own `mss` is the fallback after this connection's
   * @returns the segment size in bytes that segment counting uses for this connection
   */
  segmentMss(enc: HttpCompressor): i32 {
    if (this.mss > 0) {
      return this.mss
    }
    if (enc.mss > 0) {
      return enc.mss
    }
    return this.socketMss > 0 ? this.socketMss : HTTP_DEFAULT_MSS
  }

  /**
   * Answers the current request with all of `body[off .. off + len)` in one
   * call: `respond`, `write` and `end`, the body compressed by `enc` when
   * `coding` is gzip or deflate and `enc.compress` takes it, with that coding's
   * `Content-Encoding` and the compressed `Content-Length`, and otherwise
   * sent as it is; `Vary: Accept-Encoding` while `enc.vary` is set and the
   * choice turned on the request (`HttpCompressor.varies`).
   *
   * Under `enc.segmentMode` the compressed response goes out only when, head
   * included, it takes fewer segments of `segmentMss(enc)` bytes than the body
   * as it is, and a response that fits one segment as it is goes so without
   * compressing (`enc.oneSegment`); `enc.decision` says what was chosen. A
   * request that refuses identity (`identityRefused`) is sent gzip whatever the
   * length, the saving or the segments (`enc.compressAnyway`); deflate keeps to
   * the policy. Fields may not name `Content-Encoding` or, with `enc.vary`, `Vary`.
   *
   * The whole response is written or none of it: `H1_AGAIN` when the output has
   * no room for it yet (`H1_WRITE` says when to try again, compressing again),
   * `H1_INVALID` for a response larger than the output could ever hold or one
   * `respond` refuses, `H1_CLOSED` with no request to answer (or, never for a
   * body the room was checked for, when `write` takes less than all of it, which
   * aborts the connection); 0 once it is queued. A window outside `body` is
   * `H1_INVALID` too, before anything is queued.
   *
   * @param status the HTTP status code to send, as `respond` takes it
   * @param names the program's field names, without `Content-Encoding` (or `Vary` under `enc.vary`)
   * @param values each field's value, at the same index as its name
   * @param body the program's bytes the body is in, read but not kept
   * @param off where in `body` the response body starts
   * @param len how many bytes the response body holds as it is
   * @param enc the compressor that gzips or deflates the body and adds the coding fields; its scratch output is reused per call
   * @param coding the coding chosen for this request: what `acceptEncoding` answered, or deflate from the program's own `httpAcceptEncoding`
   * @returns 0 once the whole response is queued, else `H1_AGAIN`, `H1_INVALID` or `H1_CLOSED` as above
   */
  respondEncoded(
    status: i32,
    names: u8[][],
    values: u8[][],
    body: u8[],
    off: i32,
    len: i32,
    enc: HttpCompressor,
    coding: i32
  ): i32 {
    if (off < 0 || len < 0 || toI64(off) + toI64(len) > toI64(body.length)) {
      return H1_INVALID
    }
    if (!this.answerable()) {
      return H1_CLOSED
    }
    const required: boolean = coding === HTTP_CODING_GZIP && this.identityRefused()
    // `respond` and the body together, or neither: what `respond` sets is
    // put back when the body does not fit behind the head. `room` first, so
    // that what was sent is already moved out of the way and the `outputEnd`
    // put back is one `respond` did not move.
    this.room()
    const outputEnd: i32 = this.outputEnd
    const closeAfter: boolean = this.closeAfter
    let packed: i32 = -1
    let n: i32 = len
    let r: i32 = 0
    let queued: boolean = false
    const mss: i32 = this.segmentMss(enc)
    if (!required && enc.segmentMode && enc.oneSegment(coding, len, mss)) {
      // A response that fits one segment as it is cannot take fewer
      // compressed, so it goes as it is with no encoder run, unless its head
      // pushes it past the segment: then it is taken back and decided below.
      enc.identityFields(names, values)
      r = this.respond(status, enc.names, enc.values, len)
      if (r !== 0) {
        return r
      }
      queued = toI64(this.outputEnd) - toI64(outputEnd) + toI64(len) <= toI64(enc.segmentSize(mss))
      if (!queued) {
        this.unrespond(outputEnd, closeAfter)
      }
    }
    if (!queued) {
      packed = required ? enc.compressAnyway(coding, body, off, len) : enc.compress(coding, body, off, len)
      if (packed >= 0) {
        enc.addFields(names, values)
        n = packed
      } else {
        enc.identityFields(names, values)
      }
      r = this.respond(status, enc.names, enc.values, n)
      if (r !== 0) {
        return r
      }
    }
    if (packed >= 0 && enc.segmentMode && !required) {
      // The head just written, and the one the body as it is would get.
      const head: i32 = http1ServerSub(this.outputEnd, outputEnd)
      const plain: i32 = enc.http1IdentityHead(head, packed, len)
      if (!enc.fewerSegments(http1ServerAdd(plain, len), http1ServerAdd(head, packed), mss)) {
        this.unrespond(outputEnd, closeAfter)
        enc.identityFields(names, values)
        packed = -1
        n = len
        r = this.respond(status, enc.names, enc.values, n)
        if (r !== 0) {
          return r
        }
      }
    }
    if (!this.responseEmpty && n > this.bodyRoom()) {
      const fits: boolean =
        toI64(this.outputEnd) - toI64(outputEnd) + toI64(n) <=
        toI64(this.config.outputSize) - toI64(H1_CONTROL_RESERVE)
      this.unrespond(outputEnd, closeAfter)
      if (!fits) {
        return H1_INVALID
      }
      this.writeHeld = true
      return H1_AGAIN
    }
    const w: i32 = packed >= 0 ? this.write(enc.output, toI32(0), n) : this.write(body, off, n)
    if (w !== n) {
      // `n` fit `bodyRoom` above, so `write` takes all of it; were it short,
      // the head would promise bytes the output does not hold, and the
      // connection is dropped rather than sent a body cut short.
      this.abort()
      return H1_CLOSED
    }
    return this.end()
  }

  /** Takes back a head `respond` just queued: `outputEnd` and `closeAfter` as they were before it. */
  private unrespond(outputEnd: i32, closeAfter: boolean): void {
    this.outputEnd = outputEnd
    this.closeAfter = closeAfter
    this.response = H1_R_NONE
    this.responseFraming = 0
    this.responseLeft = 0
    this.responseEmpty = false
  }

  // ---- WebSocket ----------------------------------------------------------------

  /**
   * Accepts the current request's WebSocket opening handshake (RFC 6455
   * §4.2.2) with `protocol`, empty for none: the 101 is queued, and once the
   * request has ended the slot reads frames. Answers 0; `H1_INVALID` when the
   * request is not a valid opening handshake (the program answers 400, or 426
   * for the wrong version) or `protocol` is not a token; `H1_AGAIN` when the
   * output has no room yet; `H1_CLOSED` with no request to answer.
   *
   * @param protocol the subprotocol to name in `Sec-WebSocket-Protocol`, one the client offered, or "" for none
   * @returns 0 once the 101 is queued, else `H1_INVALID`, `H1_AGAIN` or `H1_CLOSED` as above
   */
  acceptWebSocket(protocol: string): i32 {
    if (!this.answerable()) {
      return H1_CLOSED
    }
    const p: Http1Parser = this.parser
    const field: i32 = websocketRequestKeyField(p)
    const spans: i32[] = p.spans
    // Widened as in `acceptEncodingOf`: the key's span is `spans[4f + 2 .. 4f + 3]`.
    const k: i32 = toI32(toI64(field) * toI64(4) + toI64(2))
    if (field < 0 || k < 0 || k >= toI32(spans.length) - 1) {
      return H1_INVALID
    }
    const accept: WsAcceptKey = this.acceptStorage()
    if (!accept.compute(p.head, spans[k], spans[k + 1])) {
      return H1_INVALID
    }
    // Written past `outputEnd`, where nothing live is, and kept only when it
    // fits beside the control reserve.
    const room: i32 = this.bodyRoom()
    const end: i32 = websocketWriteUpgradeResponse(this.output, this.outputEnd, accept.value, protocol)
    if (end === HTTP1_REFUSED) {
      return H1_INVALID
    }
    if (end < 0 || http1ServerSub(end, this.outputEnd) > room) {
      this.writeHeld = true
      return H1_AGAIN
    }
    this.outputEnd = end
    this.response = H1_R_DONE
    this.upgraded = true
    this.closeAfter = false
    return 0
  }

  /** The slot's `WsAcceptKey`, made on its first WebSocket accept and kept. */
  private acceptStorage(): WsAcceptKey {
    const made: WsAcceptKey | null = this.acceptKey
    if (made !== null) {
      return made
    }
    const fresh: WsAcceptKey = new WsAcceptKey()
    this.acceptKey = fresh
    return fresh
  }

  /**
   * Sends one WebSocket frame, unmasked as a server's are (§5.1): a whole
   * text or binary message, a fragment of one (`fin` false, then
   * continuations), a ping or a pong. Answers 0; `H1_INVALID` for a frame
   * `websocketWriteFrame` refuses, a close (that is `closeWebSocket`), or one
   * larger than the output; `H1_AGAIN` when it does not fit yet; `H1_CLOSED`
   * when the slot is not an open WebSocket. A window outside `buf` is
   * `H1_INVALID`, before the slot's state is looked at.
   *
   * @param fin true when this frame ends its message; false for a fragment that continuations follow
   * @param opcode the frame's `WS_OP_` opcode: text, binary, continuation, ping or pong, never close
   * @param buf the payload bytes, copied into the output
   * @param off where in `buf` the window starts
   * @param len how many bytes the window holds
   * @returns 0 once the frame is queued, else `H1_INVALID` (a window outside `buf` among them), `H1_AGAIN` or `H1_CLOSED` as above
   */
  sendFrame(fin: boolean, opcode: i32, buf: u8[], off: i32, len: i32): i32 {
    // A window outside `buf` is the caller's mistake, answered rather than
    // read short; spelled inline so the prover keeps `off + len <= buf.length`.
    if (off < 0 || len < 0 || off > toI32(buf.length) || len > toI32(buf.length) - off) {
      return H1_INVALID
    }
    if (this.state !== H1_S_WEBSOCKET) {
      return H1_CLOSED
    }
    if (
      opcode === WS_OP_CLOSE ||
      toI64(len) > toI64(this.config.outputSize) - toI64(H1_CONTROL_RESERVE) - toI64(14)
    ) {
      return H1_INVALID
    }
    if (websocketFrameSize(len, false) > this.bodyRoom()) {
      this.writeHeld = true
      return H1_AGAIN
    }
    const end: i32 = websocketWriteFrame(this.output, this.outputEnd, fin, opcode, buf, off, len, null)
    if (end < 0) {
      return H1_INVALID
    }
    this.outputEnd = end
    return 0
  }

  /**
   * Starts the closing handshake (§5.5.1, §7.1.2) with `code`: a close frame,
   * then the connection is done once it is sent. Answers 0, `H1_INVALID` for a
   * code that may not be sent, or `H1_CLOSED` when the slot is not an open
   * WebSocket.
   *
   * @param code the close status code to send (RFC 6455 §7.4), such as 1000 for a normal close
   * @returns 0 once the close frame is queued, else `H1_INVALID` or `H1_CLOSED` as above
   */
  closeWebSocket(code: i32): i32 {
    if (this.state !== H1_S_WEBSOCKET) {
      return H1_CLOSED
    }
    if (websocketClosePayload(code, "") === null) {
      return H1_INVALID
    }
    this.sendClose(code)
    this.state = H1_S_CLOSING
    return 0
  }

  /**
   * Whether the slot has switched to WebSocket and is open.
   *
   * @returns true while `next` reads frames rather than requests and `sendFrame` may be called
   */
  isWebSocket(): boolean {
    return this.state === H1_S_WEBSOCKET
  }

  /** Whether nothing has moved for longer than the idle timeout, at `now` (`monotonicNanos`). */
  private idle(now: i64): boolean {
    return http1ServerPast(now, this.lastActive, this.config.idleTimeout)
  }

  /**
   * Starts the head deadline at `now` (`monotonicNanos`) when bytes of a
   * request head wait to be read and its clock has not started. The carriers
   * call it after each `feed`; a program that feeds a connection itself calls
   * it the same way. Bytes that wait while the previous exchange is still
   * open start no clock: they count from when it is over (`nextRequest`).
   *
   * @param now the current time in `monotonicNanos`, which the deadline counts from
   */
  headArrived(now: i64): void {
    if (this.parser.buffered() > 0) {
      this.headAwaited(now)
    }
  }

  /**
   * Starts the head deadline at `now` (`monotonicNanos`) when the connection
   * waits for a head and its clock has not started, whether or not a byte of
   * it has been read. `Http1TlsServer` calls it when ciphertext arrives after
   * the handshake: a record trickled a byte at a time hands no plaintext to
   * `headArrived` until it is whole, so its bytes would otherwise only keep
   * the slot from going idle.
   *
   * @internal Called by `headArrived` and by `Http1TlsServer` in this module to start the slowloris clock on ciphertext.
   */
  headAwaited(now: i64): void {
    if (!this.headTimed && this.state === H1_S_HTTP && !this.requestOpen) {
      this.headTimed = true
      this.headSince = now
    }
  }

  /** Whether a head has been arriving for longer than `headTimeout` at `now` (`monotonicNanos`). */
  private headLate(now: i64): boolean {
    return this.headTimed && http1ServerPast(now, this.headSince, this.config.headTimeout)
  }

  /**
   * Ends the connection for a graceful stop, between requests: no request is
   * read or begun from here on, what is written is still sent, and the
   * carrier then lingers (`lingerStart`) instead of closing. A connection
   * that refused its peer keeps its refusal; an upgraded one is left as it
   * is, for its own closing handshake.
   *
   * @internal Called by `Http1Server.finish` and `Http1TlsServer.finish` in this module.
   */
  finish(): void {
    if (this.upgraded) {
      return
    }
    this.finishing = true
    if (this.state === H1_S_HTTP || this.state === H1_S_CLOSING) {
      this.closeAfter = true
      this.headTimed = false
      this.state = H1_S_CLOSING
    }
  }

  /**
   * Whether `finish` is ending the connection.
   *
   * @returns true from `finish` until the connection is restarted or aborted; never for an upgraded one
   * @internal Read by `Http1Server` and `Http1TlsServer` in this module.
   */
  isFinishing(): boolean {
    return this.finishing
  }

  /**
   * Starts the lingering close at `now` (`monotonicNanos`) when the
   * connection refused its peer (`H1_ERROR`) or is being finished (`finish`)
   * on a socket that still reads, its last bytes are sent, and the peer has
   * not ended its stream: the carrier then shuts its write side and drains
   * rather than closing.
   *
   * @param now the current time in `monotonicNanos`, which `lingerTimeout` counts from
   * @returns true when the lingering close began here; false when the connection should simply be closed
   * @internal Called by `Http1Server.flush` in this module once a refused or finished slot is done.
   */
  lingerStart(now: i64): boolean {
    if (
      this.lingered >= 0 ||
      (this.state !== H1_S_FAILED && !(this.finishing && this.state === H1_S_CLOSING)) ||
      this.fd < 0 ||
      this.inputEnded ||
      this.config.lingerBytes <= 0 ||
      !this.isDone()
    ) {
      return false
    }
    this.lingerFrom(now, 0)
    return true
  }

  /**
   * Marks the connection as lingering since `since` with `drained` bytes
   * thrown away, whoever reads them: `lingerTimeout` ends it from `since`.
   *
   * @param since the time in `monotonicNanos` the lingering close began
   * @param drained how many bytes it has drained so far, at least 0
   * @internal Called by `Http1Server` in this module for a slot that lingered without a connection, and by `Http1TlsServer`, whose TLS layer drains.
   */
  lingerFrom(since: i64, drained: i32): void {
    this.lingered = drained
    this.lingerSince = since
  }

  /**
   * Whether the connection is in its lingering close: its last answer is sent
   * and its carrier drains what the peer still sends.
   *
   * @returns true from `lingerStart` until the connection is restarted or aborted
   */
  lingering(): boolean {
    return this.lingered >= 0
  }

  /**
   * How many bytes the lingering close has drained.
   *
   * @returns the count, or -1 while the connection does not linger
   * @internal Read by `Http1Server` in this module as it drains a slot.
   */
  drained(): i32 {
    return this.lingered
  }

  /**
   * Records the lingering close's new total.
   *
   * @param drained how many bytes the carrier has read and thrown away since it began
   * @internal Called by `Http1Server` in this module as it drains a slot.
   */
  lingerOn(drained: i32): void {
    this.lingered = drained
  }

  /** Whether the lingering close has lasted longer than `lingerTimeout` at `now` (`monotonicNanos`). */
  private lingerLate(now: i64): boolean {
    return this.lingered >= 0 && http1ServerPast(now, this.lingerSince, this.config.lingerTimeout)
  }

  /**
   * Whether `expire` closes the slot at `now`: idle, a head past its
   * deadline, or a lingering close past `lingerTimeout`.
   *
   * @internal Called by `Http1Server.expire` and `Http1TlsServer.expire` in this module to pick the slots to close.
   */
  expired(now: i64): boolean {
    return this.idle(now) || this.headLate(now) || this.lingerLate(now)
  }

  /**
   * The soonest `expired` can turn true at or after `now` (`monotonicNanos`),
   * however the connection moves from here: `lastActive` only grows, and a
   * head clock not yet started starts no earlier than `now`, unless an
   * exchange is open: `nextRequest` starts a pipelined head's clock at
   * `lastActive` when it ends. Counting a quiet keep-alive's clock from
   * `lastActive` put it in the past once it was quiet for longer than
   * `headTimeout`, so each `expire` walked every slot.
   *
   * @param now the current time in `monotonicNanos`
   * @returns the earliest `monotonicNanos` instant at which `expired` could answer true, so `expire` can skip the slot until then
   * @internal Called by `Http1Server.expire` and `Http1TlsServer.expire` in this module to skip the slots that cannot expire yet.
   */
  expiresNoSooner(now: i64): i64 {
    const idle: i64 = http1ServerAfter(this.lastActive, this.config.idleTimeout)
    let start: i64 = now
    if (this.headTimed) {
      start = this.headSince
    } else if (this.requestOpen) {
      start = this.lastActive
    }
    const head: i64 = http1ServerAfter(start, this.config.headTimeout)
    const sooner: i64 = head < idle ? head : idle
    if (this.lingered >= 0) {
      const linger: i64 = http1ServerAfter(this.lingerSince, this.config.lingerTimeout)
      return linger < sooner ? linger : sooner
    }
    return sooner
  }
}

/**
 * The soonest any slot accepted after now can expire: no sooner than the
 * shorter of `idleTimeout` and `headTimeout` from now.
 */
const http1ExpireFloor = (config: Http1Config): i64 => {
  const shorter: i32 = config.headTimeout < config.idleTimeout ? config.headTimeout : config.idleTimeout
  return http1ServerAfter(monotonicNanos(), shorter)
}

// ---- Carriers -------------------------------------------------------------------

/**
 * A pool of HTTP/1.1 connections over plain TCP on one listening socket.
 * `slot`s are the indices `accept` answers; a slot is the program's from
 * `accept` until it calls `close`, and its descriptor is `fd(slot)`.
 *
 * A slot holds an `Http1Connection` only while it has something to keep: a
 * request read or answered, bytes fed and unread, output to send, or a
 * WebSocket. One that rests between requests (`Http1Connection.rests`) gives
 * its connection back at `flush` and keeps only its descriptor, its
 * interest, its `lastActive` and its socket's MSS; the next slot that reads
 * takes a resting connection, keeping its response head only if it was kept
 * for that slot's own peer (H1-7). So the pool builds
 * as many connections as are busy at once, not one per open slot, and an
 * idle keep-alive costs its slot a few words.
 */
export class Http1Server {
  private config: Http1Config
  /**
   * The connections built so far, as many as were ever busy at once: each is
   * a slot's (`at`) or spare.
   */
  connections: Http1Connection[]
  /** Each used slot's connection, an index into `connections`, or -1 while the slot rests. */
  private at: i32[]
  /** The indices in `connections` of the connections no slot holds, a stack. */
  private spare: i32[]
  /** Each resting slot's `lastActive` (`monotonicNanos`), which its connection carried. */
  private rested: i64[]
  /** Each resting slot's `socketMss`, which its connection carried. */
  private restedMss: i32[]
  /**
   * What each resting slot's lingering close has drained, -1 for a slot that
   * does not linger. A finished slot lingers without a connection, so a stop
   * lends no buffers to the idle ones; `rested` is then when it began.
   */
  private restedLinger: i32[]
  /** Each used slot's accept serial, which keys the kept head of a connection lent to it (H1-7). */
  private owner: i64[]
  /** How many connections `accept` has taken: the next one's serial. */
  private accepts: i64 = 0
  /**
   * The `Date` every slot's responses carry, formatted once a second for all
   * of them and read from the clock once per serve call: `readable` and
   * `writable` hold a reading and `flush` lets it go. `date.pin` fixes its clock.
   */
  date: HttpDate
  /**
   * Each slot's descriptor, or -1 while it is free, for the slots accepted
   * into so far: its length is the high-water mark, and a slot past it has
   * never been used.
   */
  fds: i32[]
  /** Each used slot's interest as the loop last armed it, for `rearm`. */
  private armed: i32[]
  /** The output buffers the slots borrow while they write. */
  outputs: Http1OutputPool
  /** The input and head buffers resting slots lend, with `Http1Config.idleInput`. */
  inputs: Http1OutputPool
  /** The head buffers resting slots lend, beside `inputs`; `made` counts how many the slots ever needed. */
  heads: Http1OutputPool
  /**
   * The slots closed since they were used, a stack whose top `accept` takes
   * before it builds a slot past the high-water mark: finding one costs the
   * same with every slot free as with all but one busy, where a scan of
   * `fds` walked the busy ones.
   */
  free: i32[]
  /** Where the socket is read into before the connection takes the bytes. */
  private scratch: u8[]
  /** The last accepted peer's address, in `nish:net`'s 18-byte form. */
  private peer: u8[]
  /** How many slots the pool may hold, which `size` answers. */
  private slots: i32 = 1
  /** The listening socket, which the program made with `tcpListen` and still owns. */
  private listener: i32 = -1
  /**
   * No slot can expire before this (`monotonicNanos`), so `expire` called
   * sooner walks none: it walks every slot only about once per the shorter
   * timeout, however many there are.
   */
  private expireAfter: i64 = 0
  /** How many calls of `expire` walked every slot, for a program measuring its cost. */
  expireScans: i32 = 0
  /** The instant `tick` gave, in `monotonicNanos`; 0 while the server reads the clock itself. */
  private ticked: i64 = 0
  /** Why the pool serves nobody, or "": `config` is the pool's own copy, so one check is enough. */
  private fault: string = ""

  /**
   * A pool of `size` slots, at least one, serving `config` on `listener`.
   * No slot is built here: a connection is built the first time a slot
   * reads and none rests spare, and kept, so a pool sized for a peak costs
   * at start-up only the read scratch, the shared `Date` and the output
   * pool, and at most as many connections as were ever busy at once.
   *
   * @param config the caps every slot's connection is held to
   * @param listener the listening socket from `tcpListen`, which stays the program's to close
   * @param size how many connections the pool serves at once; less than 1 counts as 1
   */
  constructor(config: Http1Config, listener: i32, size: i32) {
    // A copy: the caps each connection is built under are the ones given
    // here, whatever the caller sets on `config` later.
    this.config = http1ConfigCopy(config)
    this.listener = listener
    this.connections = []
    this.at = []
    this.spare = []
    this.rested = []
    this.restedMss = []
    this.restedLinger = []
    this.owner = []
    this.fds = []
    this.armed = []
    this.free = []
    this.slots = size < 1 ? 1 : size
    this.outputs = new Http1OutputPool(config.outputSize)
    this.inputs = new Http1OutputPool(HTTP1_FIRST_INPUT)
    this.heads = new Http1OutputPool(HTTP1_FIRST_HEAD)
    this.date = new HttpDate()
    this.fault = http1ServerConfigFault(config)
    // A refused pool reads nothing, and its `chunkSize` can be any number.
    this.scratch = http1ServerBytes(this.fault.length > 0 ? 0 : config.chunkSize)
    this.peer = new Array<u8>(H1_ADDRESS_SIZE)
  }

  /**
   * Why this pool serves nobody: the cap of its `Http1Config` that no
   * connection can work with. Each socket it accepts is closed.
   *
   * @returns the cap, its value and its range, or "" for a pool that serves
   */
  whyRefused(): string {
    return this.fault
  }

  /**
   * A new connection on this pool's outputs and `Date`, appended to
   * `connections`; null, building none, when the pool's caps are ones a
   * connection cannot work with.
   */
  private build(): Http1Connection | null {
    const config: Http1Config = this.config
    const date: HttpDate = this.date
    if (this.fault.length > 0) {
      return null
    }
    const conn: Http1Connection = new Http1Connection(config, date)
    conn.pool = this.outputs
    if (config.idleInput) {
      conn.inputs = this.inputs
      conn.heads = this.heads
    }
    this.connections.push(conn)
    return conn
  }

  /**
   * How many slots the pool has, built or not.
   *
   * @returns the pool's capacity in connections, as the constructor fixed it
   */
  size(): i32 {
    return this.slots
  }

  /**
   * How many slots hold a connection.
   *
   * @returns the count of slots accepted into and not yet closed
   */
  busy(): i32 {
    // Counted in u32, which wraps where an i32 would be a site: there are no
    // more busy slots than `fds` has entries, so the count fits an i32.
    let n: u32 = 0
    for (const fd of this.fds) {
      if (fd >= 0) {
        n = n + toU32(1)
      }
    }
    return toI32(n)
  }

  /**
   * Whether `slot` is a slot of this pool that holds a connection.
   *
   * @param slot the slot index to ask about, any value
   * @returns true when the slot is in range and accepted into, not closed
   */
  holds(slot: i32): boolean {
    return slot >= 0 && slot < toI32(this.fds.length) && this.fds[slot] >= 0
  }

  /**
   * The descriptor of `slot`, for `pollAdd`; -1 for a free or unknown one.
   *
   * @param slot the slot `accept` answered
   * @returns the slot's socket descriptor, which the pool owns and `close` closes; -1 when the slot holds none
   */
  fd(slot: i32): i32 {
    const fds: i32[] = this.fds
    if (slot < 0 || slot >= toI32(fds.length)) {
      return -1
    }
    const fd: i32 = fds[slot]
    return fd >= 0 ? fd : -1
  }

  /**
   * The connection of `slot`. A resting slot is given one here, a spare or
   * a new one, which it keeps until it rests again at a `flush`: so a
   * program holds the answer only within a serve call, and asks again in
   * the next. A free slot, or one out of range, names the first connection
   * built, which this builds when none has been; it is another slot's or
   * spare, so read nothing from it.
   *
   * @param slot the slot `accept` answered
   * @returns the slot's connection, which the pool keeps; read its events and write its response through it
   */
  connection(slot: i32): Http1Connection {
    const conn: Http1Connection | null = this.tryConnection(slot)
    // Null only for a free slot when no connection could be built: the
    // pool's caps are bad, so this one is refused.
    return conn ?? new Http1Connection(this.config, this.date)
  }

  /**
   * The connection `slot` holds, as `connection` answers it, or null where
   * `connection` answers a refused one: a pool made by `new Http1Server`
   * whose caps no connection can work with (`http1ServerChecked` makes a
   * pool that never answers null). A free slot, or one out of range, names
   * the first connection built, as `connection`'s does.
   *
   * @param slot the slot `accept` answered
   * @returns the slot's connection, which the pool keeps; null when none could be built
   */
  tryConnection(slot: i32): Http1Connection | null {
    const conn: Http1Connection | null = this.attach(slot)
    if (conn !== null) {
      return conn
    }
    const connections: Http1Connection[] = this.connections
    return connections.length > 0 ? connections[0] : this.build()
  }

  /**
   * Whether `slot` holds a connection that rests between requests and has
   * given its `Http1Connection` back: nothing is open, unread or unsent on
   * it, so closing it loses nothing. It does not give the slot a connection,
   * as `connection` does.
   *
   * @param slot the slot index to ask about, any value
   * @returns true when the slot is accepted into and resting; false when it is free, out of range or busy
   */
  resting(slot: i32): boolean {
    const at: i32[] = this.at
    return this.holds(slot) && slot >= 0 && slot < toI32(at.length) && at[slot] < 0
  }

  /**
   * How many connections no slot holds now, of the `connections` built.
   *
   * @returns the count of spare connections, which a resting slot that reads takes before one is built
   */
  spares(): i32 {
    return toI32(this.spare.length)
  }

  /**
   * The connection `slot` holds now, without giving a resting slot one: null
   * for a resting slot, and for one that is free or out of range.
   */
  private lent(slot: i32): Http1Connection | null {
    const fds: i32[] = this.fds
    const at: i32[] = this.at
    if (slot < 0 || slot >= toI32(fds.length) || slot >= toI32(at.length) || fds[slot] < 0) {
      return null
    }
    const k: i32 = at[slot]
    const connections: Http1Connection[] = this.connections
    return k >= 0 && k < toI32(connections.length) ? connections[k] : null
  }

  /**
   * `slot`'s connection, given one when it rests, carrying its descriptor,
   * `lastActive` and MSS; null for a slot that is free or out of range, so
   * a caller that checked neither answers it as closed.
   */
  private attach(slot: i32): Http1Connection | null {
    const fds: i32[] = this.fds
    const at: i32[] = this.at
    const rested: i64[] = this.rested
    const restedMss: i32[] = this.restedMss
    const restedLinger: i32[] = this.restedLinger
    const owner: i64[] = this.owner
    // `accept` grows the six together, so a slot it answered is in range of each.
    if (
      slot < 0 ||
      slot >= toI32(fds.length) ||
      slot >= toI32(at.length) ||
      slot >= toI32(rested.length) ||
      slot >= toI32(restedMss.length) ||
      slot >= toI32(restedLinger.length) ||
      slot >= toI32(owner.length) ||
      fds[slot] < 0
    ) {
      return null
    }
    const held: Http1Connection | null = this.lent(slot)
    if (held !== null) {
      return held
    }
    const fd: i32 = fds[slot]
    const lastActive: i64 = rested[slot]
    const mss: i32 = restedMss[slot]
    const drained: i32 = restedLinger[slot]
    const serial: i64 = owner[slot]
    const spare: i32[] = this.spare
    const connections: Http1Connection[] = this.connections
    const top: i32 = toI32(spare.length) - 1
    let k: i32 = -1
    if (top >= 0 && top < toI32(spare.length) && spare.length > 0) {
      k = spare[top]
      spare.pop()
    }
    const taken: Http1Connection | null = k >= 0 && k < toI32(connections.length) ? connections[k] : null
    // No spare: a new one, at the end of `connections`.
    const conn: Http1Connection | null = taken ?? this.build()
    if (conn === null) {
      // Bad caps: no connection, so the slot reads as closed.
      return null
    }
    if (taken === null) {
      k = toI32(this.connections.length) - 1
    }
    const lent: i32[] = this.at
    if (slot < toI32(lent.length)) {
      lent[slot] = k
    }
    conn.fd = fd
    conn.lastActive = lastActive
    conn.socketMss = mss
    conn.lendTo(serial)
    if (drained >= 0) {
      // The slot lingered without a connection: this one goes on where it was.
      conn.finish()
      conn.lingerFrom(lastActive, drained)
      const was: i32[] = this.restedLinger
      if (slot < toI32(was.length)) {
        was[slot] = -1
      }
    }
    return conn
  }

  /** Gives back `slot`'s connection when it rests, keeping what the slot needs of it. */
  private rest(slot: i32): void {
    const at: i32[] = this.at
    const rested: i64[] = this.rested
    const restedMss: i32[] = this.restedMss
    if (
      slot < 0 ||
      slot >= toI32(at.length) ||
      slot >= toI32(rested.length) ||
      slot >= toI32(restedMss.length)
    ) {
      return
    }
    const k: i32 = at[slot]
    const connections: Http1Connection[] = this.connections
    if (k < 0 || k >= toI32(connections.length)) {
      return
    }
    const conn: Http1Connection = connections[k]
    if (!conn.rests()) {
      return
    }
    const fresh: i32[] = this.at
    const freshRested: i64[] = this.rested
    const freshMss: i32[] = this.restedMss
    if (slot >= toI32(fresh.length) || slot >= toI32(freshRested.length) || slot >= toI32(freshMss.length)) {
      return
    }
    freshRested[slot] = conn.lastActive
    freshMss[slot] = conn.socketMss
    conn.fd = -1
    conn.socketMss = 0
    fresh[slot] = -1
    this.spare.push(k)
  }

  /**
   * Accepts the next waiting connection into a free slot and answers the
   * slot, which the program adds to its loop with `H1_WANT_READ`; -11 when
   * none is waiting, `H1_POOL_FULL` when every slot is busy or `whyRefused`
   * names a cap (the connection is closed), or `tcpAccept`'s own failure.
   *
   * @returns the new connection's slot, or a negative code as above
   */
  accept(): i32 {
    return this.acceptFrom(this.peer)
  }

  /**
   * As `accept`, with the client's address written into `peer` in
   * `nish:net`'s 18-byte form: 16 address bytes, an IPv4 one mapped into
   * IPv6, then the port, high byte first. It is written for a connection
   * the server closes and answers with `H1_POOL_FULL` too. Behind a proxy it
   * is the proxy's address. A `NET_LISTEN_RING` listener does not learn it
   * and writes zeros.
   *
   * @param peer at least 18 bytes, receiving the address; the server does not keep it. A shorter one is -22 before anything is accepted
   * @returns the new connection's slot, or a negative code as `accept` answers
   */
  acceptFrom(peer: u8[]): i32 {
    const fd: i32 = tcpAccept(this.listener, peer)
    if (fd < 0) {
      return fd
    }
    if (this.fault.length > 0) {
      netClose(fd)
      return H1_POOL_FULL
    }
    // A slot closed before is taken first, then the next never used, so the
    // first accepts take slots 0, 1, 2 ... and a pool that never fills never
    // builds its last slots.
    let k: i32 = H1_POOL_FULL
    const free: i32[] = this.free
    const top: i32 = toI32(free.length) - 1
    if (top >= 0 && top < toI32(free.length) && free.length > 0) {
      k = free[top]
      free.pop()
    } else if (toI32(this.fds.length) < this.slots) {
      k = toI32(this.fds.length)
      this.fds.push(H1_FREE)
      this.armed.push(H1_WANT_READ)
      this.at.push(toI32(-1))
      this.rested.push(toI64(0))
      this.restedMss.push(toI32(0))
      this.restedLinger.push(toI32(-1))
      this.owner.push(toI64(0))
    }
    if (
      k < 0 ||
      k >= toI32(this.fds.length) ||
      k >= toI32(this.armed.length) ||
      k >= toI32(this.at.length) ||
      k >= toI32(this.rested.length) ||
      k >= toI32(this.restedMss.length) ||
      k >= toI32(this.restedLinger.length) ||
      k >= toI32(this.owner.length)
    ) {
      netClose(fd)
      return H1_POOL_FULL
    }
    this.fds[k] = fd
    this.armed[k] = H1_WANT_READ
    // The slot starts resting: it is given a connection when it first reads.
    this.at[k] = -1
    this.rested[k] = this.clock()
    this.restedLinger[k] = -1
    this.owner[k] = this.accepts
    // A serial only keys a kept head to its peer. It is held at 2^63 - 1
    // rather than overflowing, after more accepts than a server ever sees.
    this.accepts = http1ServerSum64(this.accepts, 1)
    // Once a connection, not a request, so a keep-alive request costs no
    // syscall: a path whose MSS moves after the handshake is not followed.
    const mss: i32 = netMss(fd)
    this.restedMss[k] = mss > 0 ? mss : 0
    return k
  }

  /**
   * Sets the instant, in `monotonicNanos`, that the server stamps activity
   * with until the next `tick`: a loop that calls it once a pass spares every
   * `readable` and `flush` of the pass its own clock read, and a timeout,
   * counted in seconds, moves by the pass's length at most. 0 goes back to
   * reading the clock at each stamp, which is what a server that is never
   * ticked does.
   *
   * @param now the current time in `monotonicNanos`, or 0
   */
  tick(now: i64): void {
    this.ticked = now
  }

  /** The instant `tick` gave, or the clock when it gave none. */
  private clock(): i64 {
    return this.ticked !== 0 ? this.ticked : monotonicNanos()
  }

  /**
   * The socket of `slot` is readable: reads it while the connection has room
   * and the socket has more, then sends. Answers the interest. It begins a
   * serve call, which the program's `flush` of the slot ends: the responses
   * written in between carry one clock reading as their `Date`.
   *
   * @param slot the slot `accept` answered
   * @returns the `H1_WANT_` bits the slot now waits for, with `H1_DONE` once it should be closed
   */
  readable(slot: i32): i32 {
    if (this.restedDrained(slot) >= 0) {
      // `flush` drains it, and it reads nothing a connection would keep.
      return H1_WANT_READ
    }
    const conn: Http1Connection | null = this.attach(slot)
    if (conn === null) {
      return H1_DONE
    }
    this.date.hold()
    const fd: i32 = conn.fd
    let moved: boolean = false
    const scratch: u8[] = this.scratch
    // The last read in place filled the parser's buffer: the next one goes
    // to the scratch, so the buffer grows only for bytes that came.
    let full: boolean = false
    while (true) {
      const room: i32 = conn.inputRoom()
      const size: i32 = toI32(scratch.length)
      const want: i32 = room < size ? room : size
      // `0 < want <= scratch.length`, spelled so the prover reads the window.
      if (want <= 0 || want > toI32(scratch.length)) {
        break
      }
      // Straight into the parser's input; a WebSocket, or a parser that has
      // closed or refused, reads into the scratch and is fed from it.
      let n: i32 = full ? H1_INVALID : conn.fillFrom(fd, want)
      const inPlace: boolean = n !== H1_INVALID
      if (!inPlace) {
        // Spelled again at the read: the prover does not carry the
        // scratch's length across the call to `fillFrom` above.
        if (want > toI32(scratch.length)) {
          break
        }
        n = netRead(fd, scratch, 0, want)
      }
      if (n <= 0) {
        if (n === 0) {
          conn.endInput()
        } else if (n !== H1_AGAIN) {
          conn.abort()
        }
        break
      }
      // `netRead` answers at most `want`; a count past the scratch is a
      // broken read, and the connection is aborted rather than fed it.
      if (n > toI32(scratch.length)) {
        conn.abort()
        break
      }
      moved = true
      if (!inPlace) {
        conn.feed(scratch, toI32(0), n)
      }
      // A short read emptied the socket. The loop's readiness is
      // level-triggered, so more input, or the peer's close, wakes it again;
      // reading once more here would only answer -11, at the price of a
      // system call on every request. A read in place is short also when
      // the parser's free tail ran out first; that one leaves no free byte,
      // and the loop reads again, into the scratch: reserving more room
      // first would grow the buffer for bytes the socket may not have.
      full = inPlace && conn.parser.inputEnd() >= toI32(conn.parser.inputBytes().length)
      if (n < want && !full) {
        break
      }
    }
    if (moved) {
      const now: i64 = this.clock()
      conn.lastActive = now
      conn.headArrived(now)
    }
    return this.settle(slot)
  }

  /**
   * The socket of `slot` is writable: sends, and begins a serve call as `readable` does. Answers the interest.
   *
   * @param slot the slot `accept` answered
   * @returns the `H1_WANT_` bits the slot now waits for, with `H1_DONE` once it should be closed
   */
  writable(slot: i32): i32 {
    if (!this.holds(slot)) {
      return H1_DONE
    }
    this.date.hold()
    return this.settle(slot)
  }

  /**
   * `slot`'s connection's next event; `H1_ERROR` for a free slot. While a
   * write is held back the output is sent first, so that the room it waits
   * for is made here and `H1_WRITE` comes in the same pass; otherwise what
   * the program writes in answer to one event and the next goes out together
   * at `flush`, as one segment rather than several.
   *
   * @param slot the slot `accept` answered
   * @returns the connection's next `H1_` event, as `Http1Connection.next` answers it
   */
  next(slot: i32): i32 {
    if (!this.holds(slot)) {
      return H1_ERROR
    }
    const conn: Http1Connection | null = this.lent(slot)
    if (conn === null) {
      // A resting slot has read nothing since it was answered.
      return H1_NEED_MORE
    }
    if (conn.lingering()) {
      // Its `H1_ERROR` was answered before the lingering close began.
      return H1_NEED_MORE
    }
    if (conn.writeHeld) {
      this.send(conn)
    }
    return conn.next()
  }

  /**
   * Sends what `slot`'s connection holds until the socket would block, and
   * answers the interest: `H1_DONE` once the connection is over and sent,
   * otherwise read while it has room and write while it holds bytes or a
   * write is held back (its `H1_WRITE` comes from `next` once the socket is
   * writable, even when this send emptied the output). It ends
   * the serve call, so a response written after it reads the clock anew.
   * Once a refusal (`H1_ERROR`) is sent, or the last answer of a slot being
   * finished (`finish`), the slot lingers: its write side is
   * shut and what the client still sends is drained, answering
   * `H1_WANT_READ` until the client's end of stream, `lingerBytes`, or
   * `expire` past `lingerTimeout`; `next` answers `H1_NEED_MORE` meanwhile.
   * A slot whose connection then rests gives it back (see the class comment).
   *
   * @param slot the slot `accept` answered
   * @returns the `H1_WANT_` bits to arm the slot with, or `H1_DONE` when the program should `close` it
   */
  flush(slot: i32): i32 {
    this.date.unhold()
    const wants: i32 = this.settle(slot)
    if (!this.holds(slot)) {
      return wants
    }
    if (wants !== H1_DONE) {
      this.rest(slot)
      return wants
    }
    if (this.restedDrained(slot) >= 0) {
      // Its lingering close is over, and it needs no connection to be closed.
      return H1_DONE
    }
    // A refusal, or a stop's last answer, is sent: shut the write side and
    // drain what the client still sends (RFC 9112 §9.6), for `lingerTimeout`
    // and `lingerBytes` at most.
    // Closed with those bytes unread, the socket would answer them with a
    // reset that can destroy the response before the client reads it (H1-2).
    const now: i64 = this.clock()
    const conn: Http1Connection | null = this.attach(slot)
    if (conn === null || !conn.lingerStart(now) || netShutdown(conn.fd, H1_SHUT_WRITE) < 0) {
      return H1_DONE
    }
    const deadline: i64 = conn.expiresNoSooner(now)
    if (deadline < this.expireAfter) {
      this.expireAfter = deadline
    }
    return this.drain(conn)
  }

  /** `swallow` for `conn`'s lingering close: `H1_WANT_READ` while it goes on, `H1_DONE` once it is over. */
  private drain(conn: Http1Connection): i32 {
    const drained: i32 = this.swallow(conn.fd, conn.drained())
    if (drained < 0) {
      // Over stays over, whoever asks again before the slot is closed.
      conn.lingerOn(this.config.lingerBytes)
      return H1_DONE
    }
    conn.lingerOn(drained)
    return H1_WANT_READ
  }

  /** `drain` for a resting slot's lingering close, which has no connection. */
  private drainRested(slot: i32): i32 {
    const fds: i32[] = this.fds
    const had: i32 = this.restedDrained(slot)
    if (had < 0 || slot < 0 || slot >= toI32(fds.length)) {
      return H1_DONE
    }
    const drained: i32 = this.swallow(fds[slot], had)
    const restedLinger: i32[] = this.restedLinger
    if (slot >= toI32(restedLinger.length)) {
      return H1_DONE
    }
    // Over stays over, as in `drain`.
    restedLinger[slot] = drained < 0 ? this.config.lingerBytes : drained
    return drained < 0 ? H1_DONE : H1_WANT_READ
  }

  /** What the resting `slot`'s lingering close has drained; -1 when it does not linger, or holds a connection. */
  private restedDrained(slot: i32): i32 {
    const restedLinger: i32[] = this.restedLinger
    return slot >= 0 && slot < toI32(restedLinger.length) ? restedLinger[slot] : -1
  }

  /**
   * Reads and throws away what a lingering peer sends on `fd` until the
   * socket would block, `had` bytes having gone the same way before, and
   * answers the new total; -1 at the peer's end of stream, an error, or at
   * `lingerBytes`. What it drains is not activity: `expire` closes the slot
   * past `lingerTimeout`, however steadily bytes come.
   */
  private swallow(fd: i32, had: i32): i32 {
    if (had >= this.config.lingerBytes) {
      return -1
    }
    let drained: i32 = had
    const scratch: u8[] = this.scratch
    while (true) {
      const size: i32 = toI32(scratch.length)
      // `0 <= 0 <= size <= scratch.length`: a scratch with no room drains nothing.
      if (size <= 0) {
        return -1
      }
      const n: i32 = netRead(fd, scratch, 0, size)
      if (n === H1_AGAIN) {
        return drained
      }
      if (n <= 0) {
        return -1
      }
      drained = http1ServerAdd(drained, n)
      if (drained >= this.config.lingerBytes) {
        return -1
      }
    }
  }

  /**
   * Ends `slot` for a graceful stop, when it is between requests: nothing
   * more is read as a request, what is written is still sent, and the slot
   * then lingers as a refused one does, for `lingerTimeout` and `lingerBytes`
   * at most. Closed at once, a socket the client is sending its next request
   * to answers with a reset, which destroys what the client has not yet read
   * of the last answer. Calling it again changes nothing.
   *
   * A slot at rest that has neither sent nor received for `lingerTimeout`, and
   * has nothing waiting to be read, does not linger: whether the kernel still
   * holds its last answer cannot be asked, and that long without a byte is
   * taken to mean that it does not. A slot that has read part of a request is
   * not at rest, and lingers however long it has been quiet.
   *
   * @param slot the slot `accept` answered, with no request open on it
   * @returns true when the slot is being finished, for `flush` to carry on with; false when the program should close it as it is: a free or quiet slot, one whose client has gone, a WebSocket, or `lingerBytes` of 0
   * @internal Called by `HttpServer` (`nish/net/http-server`) and `serve` (`nish/net/serve`) as they drain.
   */
  finish(slot: i32): boolean {
    if (!this.holds(slot) || this.config.lingerBytes <= 0) {
      return false
    }
    const conn: Http1Connection | null = this.lent(slot)
    if (conn === null) {
      return this.restedDrained(slot) >= 0 || this.finishRested(slot)
    }
    if (conn.isWebSocket()) {
      return false
    }
    conn.finish()
    return conn.isFinishing()
  }

  /** `finish` for a slot that rests: shuts its write side and lingers, lending it no connection. */
  private finishRested(slot: i32): boolean {
    const { fds, rested, restedLinger } = this
    if (slot < 0 || slot >= toI32(fds.length) || slot >= toI32(rested.length)) {
      return false
    }
    const now: i64 = this.clock()
    const quiet: boolean = http1ServerPast(now, rested[slot], this.config.lingerTimeout)
    if (netShutdown(fds[slot], H1_SHUT_WRITE) < 0) {
      return false
    }
    const drained: i32 = this.swallow(fds[slot], 0)
    if (drained < 0 || (quiet && drained === 0)) {
      return false
    }
    if (slot >= toI32(rested.length) || slot >= toI32(restedLinger.length)) {
      return false
    }
    rested[slot] = now
    restedLinger[slot] = drained
    const deadline: i64 = http1ServerAfter(now, this.config.lingerTimeout)
    if (deadline < this.expireAfter) {
      this.expireAfter = deadline
    }
    return true
  }

  /** `flush` within a serve call: sends, answers the interest, and keeps the clock reading. */
  private settle(slot: i32): i32 {
    if (!this.holds(slot)) {
      return H1_DONE
    }
    const conn: Http1Connection | null = this.lent(slot)
    if (conn === null) {
      // A resting slot holds nothing to send and has room to read.
      return this.restedDrained(slot) >= 0 ? this.drainRested(slot) : H1_WANT_READ
    }
    if (conn.lingering()) {
      return this.drain(conn)
    }
    this.send(conn)
    if (conn.isDone()) {
      return H1_DONE
    }
    conn.park()
    let wants: i32 = 0
    if (conn.inputRoom() > 0) {
      wants = wants | H1_WANT_READ
    }
    if (conn.wantsWrite() || conn.writeHeld) {
      // A held write's `H1_WRITE` comes only from `next`. A send here that
      // emptied the output, because the peer read between `next` and
      // `flush`, leaves no byte to wait on, and a held write reads nothing,
      // so without the write bit the slot would be armed for nothing and the
      // response would never finish. The empty socket is writable at once.
      wants = wants | H1_WANT_WRITE
    }
    return wants
  }

  /** Writes what a slot's connection `conn` holds until the socket would block. */
  private send(conn: Http1Connection): void {
    const fd: i32 = conn.fd
    const pending: i32 = http1ServerSub(conn.outputEnd, conn.outputStart)
    while (conn.wantsWrite()) {
      const start: i32 = conn.outputStart
      const end: i32 = conn.outputEnd
      // `0 <= start <= end <= output.length` holds for every queued window;
      // one that broke it would make `netWrite` panic, so it ends the connection.
      if (start < 0 || start > end || end > toI32(conn.output.length)) {
        conn.abort()
        break
      }
      const n: i32 = netWrite(fd, conn.output, start, end - start)
      if (n <= 0) {
        if (n !== H1_AGAIN) {
          conn.abort()
        }
        break
      }
      conn.consume(n)
    }
    if (http1ServerSub(conn.outputEnd, conn.outputStart) < pending) {
      conn.lastActive = this.clock()
    }
    conn.release()
  }

  /**
   * Whether the program must `pollModify` `slot`'s descriptor to `wants`, the
   * interest `readable`, `writable` or `flush` answered, and records it as
   * armed when it must. A keep-alive connection answers the same interest
   * request after request, and each `pollModify` is a system call
   * (`epoll_ctl`) that changes nothing.
   *
   * @param slot the slot `accept` answered
   * @param wants the interest bits a serve call answered; only `H1_WANT_READ` and `H1_WANT_WRITE` count
   * @returns true when the interest changed and the program should call
   *   `pollModify`; false when `slot` is already armed for it, or is free or
   *   out of range
   */
  rearm(slot: i32, wants: i32): boolean {
    const interest: i32 = wants & (H1_WANT_READ | H1_WANT_WRITE)
    if (!this.holds(slot)) {
      return false
    }
    const armed: i32[] = this.armed
    if (slot < 0 || slot >= toI32(armed.length) || armed[slot] === interest) {
      return false
    }
    armed[slot] = interest
    return true
  }

  /**
   * Frees `slot` without closing its socket, which is the caller's from now
   * on: for a program that moves a connection this pool has accepted but
   * not yet read to another carrier. A slot that has read, and so holds a
   * connection, is not released.
   *
   * @param slot the slot to free, as `accept` answered it
   * @returns the slot's socket, now the caller's to close; -1 for a free or unknown slot, or one that has read
   */
  release(slot: i32): i32 {
    const fds: i32[] = this.fds
    const at: i32[] = this.at
    if (
      slot < 0 ||
      slot >= toI32(fds.length) ||
      slot >= toI32(at.length) ||
      fds[slot] < 0 ||
      at[slot] >= 0 ||
      this.restedDrained(slot) >= 0
    ) {
      return -1
    }
    const fd: i32 = fds[slot]
    fds[slot] = H1_FREE
    this.free.push(slot)
    return fd
  }

  /**
   * Closes `slot`'s socket, whatever is left unsent, and frees the slot. Its
   * connection, when it holds one, is aborted and restarted, and is spare.
   *
   * @param slot the slot to close; a free or unknown one is ignored
   */
  close(slot: i32): void {
    const fds: i32[] = this.fds
    const at: i32[] = this.at
    if (slot < 0 || slot >= toI32(fds.length) || slot >= toI32(at.length) || fds[slot] < 0) {
      return
    }
    const fd: i32 = fds[slot]
    const k: i32 = at[slot]
    fds[slot] = H1_FREE
    at[slot] = -1
    const restedLinger: i32[] = this.restedLinger
    if (slot < toI32(restedLinger.length)) {
      restedLinger[slot] = -1
    }
    netClose(fd)
    this.free.push(slot)
    const connections: Http1Connection[] = this.connections
    if (k >= 0 && k < toI32(connections.length)) {
      const conn: Http1Connection = connections[k]
      conn.abort()
      conn.restart()
      this.spare.push(k)
    }
  }

  /**
   * Closes every slot that has been idle past `idleTimeout`, or reading one
   * head for longer than `headTimeout`, or lingering past `lingerTimeout`, at `now` (`monotonicNanos`); answers how many.
   *
   * @param now the current time in `monotonicNanos`, which every timeout is measured against
   * @returns how many slots this call closed
   */
  expire(now: i64): i32 {
    if (now < this.expireAfter) {
      return 0
    }
    const scans: i32 = this.expireScans
    this.expireScans = scans < 2147483647 ? scans + 1 : scans
    let soonest: i64 = http1ExpireFloor(this.config)
    // Counted in u32, which wraps where an i32 would be a site: no more slots
    // close than there are, so the count fits an i32.
    let n: u32 = 0
    const idle: i32 = this.config.idleTimeout
    const head: i64 = http1ServerAfter(now, this.config.headTimeout)
    // `close` changes neither array's length, but each pass checks `k` again.
    for (let k: i32 = 0; k >= 0 && k < toI32(this.fds.length) && k < toI32(this.rested.length); k++) {
      const fds: i32[] = this.fds
      const rested: i64[] = this.rested
      if (k < toI32(fds.length) && k < toI32(rested.length) && fds[k] >= 0) {
        const since: i64 = rested[k]
        const conn: Http1Connection | null = this.lent(k)
        if (conn === null) {
          // A resting slot is idle past `idleTimeout`, and a head that
          // starts arriving no sooner than now has `headTimeout` from now.
          // One that lingers has `lingerTimeout` from when it began.
          const lingers: boolean = this.restedDrained(k) >= 0
          const most: i32 = lingers ? this.config.lingerTimeout : idle
          if (http1ServerPast(now, since, most)) {
            this.close(k)
            n = n + toU32(1)
          } else {
            const quiet: i64 = http1ServerAfter(since, most)
            const sooner: i64 = quiet < head || lingers ? quiet : head
            if (sooner < soonest) {
              soonest = sooner
            }
          }
        } else if (conn.expired(now)) {
          this.close(k)
          n = n + toU32(1)
        } else if (conn.expiresNoSooner(now) < soonest) {
          soonest = conn.expiresNoSooner(now)
        }
      }
    }
    this.expireAfter = soonest
    return toI32(n)
  }
}

/**
 * A pool of HTTP/1.1 connections over TLS 1.3 on one listening socket: one
 * `Http1Connection` beside each slot of a `TlsTcpServer`, run the way
 * `nish/net/http2-tls` runs HTTP/2. A handshake that chose ALPN `http/1.1`,
 * or none (a client that does not send ALPN speaks HTTP/1.1), reaches its
 * connection; any other protocol is shut down with `close_notify`. A slot's
 * connection is built on the first accept into it and kept, as
 * `Http1Server`'s is.
 */
export class Http1TlsServer {
  private config: Http1Config
  /** The TLS 1.3 pool underneath, one slot beside each connection; read it for a slot's TLS connection. */
  tls: TlsTcpServer
  /**
   * The connections built so far, slot `k`'s at `k`: one per slot ever
   * accepted into. `connection` never adds to it; a slot never built reads
   * `vacant` instead.
   */
  connections: Http1Connection[]
  /**
   * What `connection` answers for every slot never built: one connection no
   * slot holds and every such slot shares, so the slot never reads as
   * another slot's live request. Its first read allocates it, once per
   * server, and a caller must not change it.
   */
  private vacant: Http1Connection | null = null
  /** The `Date` every slot's responses carry, as `Http1Server.date` is. */
  date: HttpDate
  /** Where TLS decrypts into before the connection takes the bytes. */
  private scratch: u8[]
  /** The output buffers the slots borrow while they write. */
  outputs: Http1OutputPool
  /** The input and head buffers resting slots lend, with `Http1Config.idleInput`. */
  private inputs: Http1OutputPool
  private heads: Http1OutputPool
  /** No slot can expire before this (`monotonicNanos`): `Http1Server.expireAfter`. */
  private expireAfter: i64 = 0
  /** How many calls of `expire` walked every slot. */
  expireScans: i32 = 0
  /** Why `config` serves nobody, or "": `whyRefused`. */
  private fault: string = ""

  /**
   * A pool of `size` slots, at least one, serving `config` over TLS under
   * `tlsConfig` on `listener`. No slot is built here: the first `accept` into
   * a slot builds its connection and, in `tls`, its handshake state, and
   * keeps them, so a pool sized for a peak costs at start-up only the read
   * scratches, the shared `Date` and the empty pools.
   *
   * @param tlsConfig the certificate chain and TLS settings every handshake uses
   * @param config the caps every slot's connection is held to
   * @param listener the listening socket from `tcpListen`, which stays the program's to close
   * @param size how many connections the pool serves at once
   */
  constructor(tlsConfig: TlsServerConfig, config: Http1Config, listener: i32, size: i32) {
    // A copy, as `Http1Server` keeps: a cap the caller sets on `config` later
    // reaches no connection built here.
    this.config = http1ConfigCopy(config)
    this.tls = new TlsTcpServer(tlsConfig, listener, size)
    if (config.lingerBytes > 0) {
      this.tls.lingerLimit = config.lingerBytes
    }
    this.connections = []
    this.outputs = new Http1OutputPool(config.outputSize)
    this.inputs = new Http1OutputPool(HTTP1_FIRST_INPUT)
    this.heads = new Http1OutputPool(HTTP1_FIRST_HEAD)
    this.date = new HttpDate()
    this.fault = http1ServerConfigFault(config)
    // A refused pool reads nothing, and its `chunkSize` can be any number.
    this.scratch = http1ServerBytes(this.fault.length > 0 ? 0 : config.chunkSize)
  }

  /**
   * Why this pool serves nobody: the cap of its `Http1Config` that no
   * connection can work with. `accept` closes each client it takes.
   *
   * @returns the cap, its value and its range, or "" for a pool that serves
   */
  whyRefused(): string {
    return this.fault
  }

  /**
   * A new connection on this pool's outputs and `Date`, for the next slot
   * built. Called by `accept` alone, as `tls` builds slots: slot `k`'s
   * connection must sit at index `k` of `connections`.
   */
  private build(): Http1Connection {
    const conn: Http1Connection = this.make()
    this.connections.push(conn)
    return conn
  }

  /** A connection on this pool's outputs and `Date` that no slot holds yet. */
  private make(): Http1Connection {
    const conn: Http1Connection = new Http1Connection(this.config, this.date)
    conn.pool = this.outputs
    if (this.config.idleInput) {
      conn.inputs = this.inputs
      conn.heads = this.heads
    }
    return conn
  }

  /**
   * How many slots the pool has, built or not.
   *
   * @returns the pool's capacity in connections, as `tls` holds it
   */
  size(): i32 {
    return this.tls.size()
  }

  /**
   * How many slots hold a connection.
   *
   * @returns the count of slots accepted into and not yet closed, handshakes included
   */
  busy(): i32 {
    return this.tls.busy()
  }

  /**
   * Whether `slot` holds a connection.
   *
   * @param slot the slot index to ask about, any value
   * @returns true when the slot is in range and accepted into, not closed
   */
  holds(slot: i32): boolean {
    return this.tls.holds(slot)
  }

  /**
   * The descriptor of `slot`, for `pollAdd`; -1 for a free one.
   *
   * @param slot the slot `accept` answered
   * @returns the slot's socket descriptor, which the pool owns and `close` closes; -1 when the slot holds none
   */
  fd(slot: i32): i32 {
    return this.tls.fd(slot)
  }

  /**
   * `slot`'s HTTP/1.1 connection when it holds one and has it built, as
   * `Http2TlsServer.live` asks; otherwise null: a slot accepted on `tls`
   * directly holds a TLS session and no `Http1Connection`, and reads as free
   * here.
   */
  private live(slot: i32): Http1Connection | null {
    if (!this.tls.holds(slot)) {
      return null
    }
    const connections: Http1Connection[] = this.connections
    return slot >= 0 && slot < toI32(connections.length) ? connections[slot] : null
  }

  /**
   * The HTTP/1.1 connection of `slot`. A slot never accepted into answers
   * `vacant`, as a free slot answers a connection that holds nothing, and
   * builds no slot; a slot out of range names slot 0's.
   *
   * @param slot the slot `accept` answered
   * @returns the slot's connection, which the pool keeps; the shared `vacant` one, not to be changed, for a slot never built
   */
  connection(slot: i32): Http1Connection {
    const index: i32 = slot >= 0 && slot < this.tls.size() ? slot : 0
    if (index >= 0 && index < toI32(this.connections.length)) {
      return this.connections[index]
    }
    const vacant: Http1Connection | null = this.vacant
    if (vacant !== null) {
      return vacant
    }
    const made: Http1Connection = this.make()
    this.vacant = made
    return made
  }

  /**
   * The ALPN protocol `slot`'s handshake chose, or empty.
   *
   * @param slot the slot `accept` answered
   * @returns the protocol identifier the handshake agreed on, such as "http/1.1", or "" when none was chosen yet or at all
   */
  alpn(slot: i32): string {
    return this.tls.connection(slot).tls.alpn
  }

  /**
   * Whether `slot`'s handshake is done and chose a protocol other than `http/1.1`.
   *
   * @param slot the slot `accept` answered
   * @returns true when the slot will be shut down rather than served, because its client wants another protocol
   */
  refused(slot: i32): boolean {
    const chosen: string = this.alpn(slot)
    return this.tls.connection(slot).state === TLS_RECORD_STATE_OPEN && chosen !== "" && chosen !== H1_ALPN
  }

  /**
   * Accepts the next waiting connection as `TlsTcpServer.accept` does, with
   * the caller's 32-byte server random and 64 bytes of handshake entropy, and gives it a fresh
   * connection, building the slot's on its first accept. Answers the slot, or
   * what `TlsTcpServer.accept` answers. A pool `whyRefused` names a cap of
   * closes the client and answers `TLS_TCP_POOL_FULL`, with
   * `ephemeralPrivate` wiped.
   *
   * @param serverRandom 32 fresh random bytes for the ServerHello
   * @param ephemeralPrivate 64 fresh random bytes for this handshake alone: its key share's private key, then its ML-KEM-768 randomness
   * @returns the new connection's slot, or the negative code `TlsTcpServer.accept` answers
   */
  accept(serverRandom: u8[], ephemeralPrivate: u8[]): i32 {
    const slot: i32 = this.tls.accept(serverRandom, ephemeralPrivate)
    if (slot >= 0) {
      if (this.fault.length > 0) {
        this.tls.close(slot)
        return TLS_TCP_POOL_FULL
      }
      // `tls` builds a slot past its high-water mark one at a time, so this
      // builds at most the one connection, keeping slot `k`'s at `k`.
      while (toI32(this.connections.length) <= slot) {
        this.build()
      }
      const connections: Http1Connection[] = this.connections
      if (slot < toI32(connections.length)) {
        const conn: Http1Connection = connections[slot]
        conn.restart()
        conn.lastActive = monotonicNanos()
      }
    }
    return slot
  }

  /**
   * The socket of `slot` is readable: TLS reads it, and what the connection has to send goes after. Answers the interest.
   *
   * @param slot the slot `accept` answered
   * @returns the TLS interest bits the slot now waits for (`H1_WANT_` values), with `TLS_RECORD_DONE` once it should be closed
   */
  readable(slot: i32): i32 {
    const live: Http1Connection | null = this.live(slot)
    const now: i64 = monotonicNanos()
    // What a lingering slot drains is not activity, so `idleTimeout` bounds
    // how long a client that trickles bytes after the close can hold it.
    if (live !== null && !this.tls.lingering(slot) && !live.isFinishing()) {
      live.lastActive = now
    }
    this.tls.readable(slot)
    // Ciphertext after the handshake is the start of a head, or of a record
    // that will hold one, so the head's clock starts here; a record trickled
    // a byte at a time would hand `next` no plaintext until it is whole. The
    // handshake itself is bounded by `idleTimeout` alone (TLS-4).
    if (live !== null && this.tls.connection(slot).state === TLS_RECORD_STATE_OPEN) {
      live.headAwaited(now)
    }
    return this.flush(slot)
  }

  /**
   * The socket of `slot` is writable. Answers the interest.
   *
   * @param slot the slot `accept` answered
   * @returns the TLS interest bits the slot now waits for (`H1_WANT_` values), with `TLS_RECORD_DONE` once it should be closed
   */
  writable(slot: i32): i32 {
    this.tls.writable(slot)
    return this.flush(slot)
  }

  /**
   * Signs `slot`'s CertificateVerify with `key`, as `TlsTcpServer.signP256` does. Answers the interest.
   *
   * @param slot the slot whose handshake waits for its signature
   * @param key the certificate's private key, P-256 or RSA as `signatureScheme` says, which stays the caller's to wipe
   * @returns the TLS interest bits the slot now waits for (`H1_WANT_` values), with `TLS_RECORD_DONE` once it should be closed
   */
  signP256(slot: i32, key: Secret<u8[]>): i32 {
    this.tls.signP256(slot, key)
    return this.flush(slot)
  }

  /**
   * Moves what TLS has decrypted for `slot` into its connection, as far as
   * the connection has room, and answers the connection's next event. A free
   * slot, or one whose ALPN was another protocol, answers `H1_ERROR`; so does
   * a read TLS answered past the scratch buffer, which ends the connection.
   *
   * @param slot the slot `accept` answered
   * @returns the connection's next `H1_` event, as `Http1Connection.next` answers it
   */
  next(slot: i32): i32 {
    const conn: Http1Connection | null = this.live(slot)
    if (conn === null || this.refused(slot)) {
      return H1_ERROR
    }
    while (true) {
      const room: i32 = conn.inputRoom()
      const want: i32 = room < toI32(this.scratch.length) ? room : toI32(this.scratch.length)
      if (want <= 0) {
        break
      }
      const n: i32 = this.tls.read(slot, this.scratch, H1_ZERO, want)
      if (n === 0) {
        conn.endInput()
      }
      if (n <= 0) {
        break
      }
      // `tls.read` answers at most `want`, so the window is in the scratch;
      // were it not, `feed` answers `H1_INVALID` and the slot is ended.
      if (conn.feed(this.scratch, H1_ZERO, n) < 0) {
        conn.abort()
        return H1_ERROR
      }
    }
    // A held-back write finds its room here, as in `Http1Server.next`.
    if (conn.writeHeld) {
      this.send(slot, conn)
    }
    return conn.next()
  }

  /**
   * Writes what `slot`'s connection holds into TLS, as far as TLS takes it,
   * and sends it; shuts TLS down once the connection is over or ALPN chose
   * another protocol. Answers TLS's interest, with the write bit while the
   * connection still holds bytes or a write is held back.
   *
   * @param slot the slot `accept` answered
   * @returns the TLS interest bits the slot now waits for (`H1_WANT_` values), with `TLS_RECORD_DONE` once it should be closed
   */
  flush(slot: i32): i32 {
    const conn: Http1Connection | null = this.live(slot)
    if (conn === null) {
      return TLS_RECORD_DONE
    }
    if (this.refused(slot)) {
      return this.tls.shutdown(slot)
    }
    this.send(slot, conn)
    if (conn.isDone()) {
      const closing: i32 = this.tls.shutdown(slot)
      return conn.isFinishing() ? this.lingerOut(slot, conn, closing) : closing
    }
    conn.park()
    const wants: i32 = this.tls.interest(slot)
    // A held write waits on the write bit even with nothing queued, as `Http1Server.flush` explains.
    return (conn.wantsWrite() || conn.writeHeld) && (wants & TLS_RECORD_DONE) === 0
      ? wants | TLS_RECORD_WANT_WRITE
      : wants
  }

  /**
   * Carries a finished slot from `close_notify` into TLS's lingering close,
   * `closing` being the interest `shutdown` answered, and answers the new
   * one. TLS lingers only with no plaintext waiting, so what the client sent
   * after its last request is thrown away first, once every record is sent.
   * TLS's own lingering close has a byte limit and no clock: `lingerTimeout`
   * counts from here, as it does on `Http1Server`.
   */
  private lingerOut(slot: i32, conn: Http1Connection, closing: i32): i32 {
    let wants: i32 = closing
    if ((wants & TLS_RECORD_DONE) !== 0 && (wants & TLS_RECORD_DATA) !== 0) {
      let more: boolean = true
      while (more) {
        more = this.tls.read(slot, this.scratch, H1_ZERO, toI32(this.scratch.length)) > 0
      }
      wants = this.tls.interest(slot)
    }
    if (this.tls.lingering(slot) && !conn.lingering()) {
      const now: i64 = monotonicNanos()
      conn.lingerFrom(now, 0)
      const deadline: i64 = conn.expiresNoSooner(now)
      if (deadline < this.expireAfter) {
        this.expireAfter = deadline
      }
    }
    return wants
  }

  /**
   * `Http1Server.finish` for a TLS slot: the answer's records and
   * `close_notify` are sent, and then the slot lingers. A slot whose
   * handshake is not finished, or chose another protocol, is the program's
   * to close, and so is one that is quiet with nothing of the client's waiting
   * to be read and no part of a head or a record read, which is sent
   * `close_notify` here, one that has yet to ask for anything included.
   * A client that has sent half a head will send the other half, and a closed
   * socket would answer that with a reset.
   *
   * @param slot the slot `accept` answered, with no request open on it
   * @returns true when the slot is being finished, for `flush` to carry on with; false when the program should close it as it is
   * @internal Called by `HttpServer` (`nish/net/http-server`) as it drains.
   */
  finish(slot: i32): boolean {
    const conn: Http1Connection | null = this.live(slot)
    if (conn === null || this.config.lingerBytes <= 0 || conn.isWebSocket()) {
      return false
    }
    if (conn.isFinishing()) {
      return true
    }
    const tls: TlsRecordServer = this.tls.connection(slot)
    if (tls.state !== TLS_RECORD_STATE_OPEN || this.refused(slot)) {
      return false
    }
    const sent: boolean = !conn.wantsWrite() && (tls.interest() & TLS_RECORD_WANT_WRITE) === 0
    // Not `headTimed`, which starts with the client's Finished as well, and so
    // says nothing about one that has yet to ask for anything.
    const asked: boolean =
      tls.space() < TLS_MAX_RECORD || (tls.interest() & TLS_RECORD_DATA) !== 0 || !conn.parser.resting()
    const quiet: boolean = http1ServerPast(monotonicNanos(), conn.lastActive, this.config.lingerTimeout)
    if (sent && quiet && !asked) {
      // `shutdown` has read what the client sent meanwhile: nothing, or a
      // linger already over, closes now. Anything else says that the client is
      // still there, and a close here would answer its next byte with a reset.
      if (this.tls.shutdown(slot) === TLS_RECORD_DONE || this.tls.drained(slot) === 0) {
        return false
      }
    }
    conn.finish()
    return conn.isFinishing()
  }

  /** Writes what `slot`'s connection `conn` holds into TLS, as far as TLS takes it. */
  private send(slot: i32, conn: Http1Connection): void {
    const pending: i32 = http1ServerSub(conn.outputEnd, conn.outputStart)
    while (conn.wantsWrite()) {
      const n: i32 = this.tls.write(
        slot,
        conn.output,
        conn.outputStart,
        http1ServerSub(conn.outputEnd, conn.outputStart)
      )
      if (n <= 0) {
        break
      }
      conn.consume(n)
    }
    if (http1ServerSub(conn.outputEnd, conn.outputStart) < pending) {
      conn.lastActive = monotonicNanos()
    }
    conn.release()
  }

  /**
   * Ends `slot`'s connection and frees the slot at once, as `TlsTcpServer.close` does.
   *
   * @param slot the slot to close
   */
  close(slot: i32): void {
    this.tls.close(slot)
    const connections: Http1Connection[] = this.connections
    if (slot >= 0 && slot < toI32(connections.length)) {
      connections[slot].abort()
    }
  }

  /**
   * Closes every slot that has been idle past `idleTimeout`, or reading one
   * head for longer than `headTimeout`, at `now` (`monotonicNanos`); answers how many.
   *
   * @param now the current time in `monotonicNanos`, which every timeout is measured against
   * @returns how many slots this call closed
   */
  expire(now: i64): i32 {
    if (now < this.expireAfter) {
      return 0
    }
    const scans: i32 = this.expireScans
    this.expireScans = scans < 2147483647 ? scans + 1 : scans
    let soonest: i64 = http1ExpireFloor(this.config)
    // In u32, as `Http1Server.expire` counts.
    let n: u32 = 0
    for (let k: i32 = 0; k < this.tls.size() && k < toI32(this.connections.length); k++) {
      const conn: Http1Connection | null = this.live(k)
      if (conn !== null) {
        if (conn.expired(now)) {
          this.tls.close(k)
          n = n + toU32(1)
        } else if (conn.expiresNoSooner(now) < soonest) {
          soonest = conn.expiresNoSooner(now)
        }
      }
    }
    this.expireAfter = soonest
    return toI32(n)
  }
}
