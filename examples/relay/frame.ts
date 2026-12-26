/**
 * The browser <-> relay wire format, ported from the Rust relay's
 * `services/relay/src/frame.rs`, which is itself a second implementation of
 * `packages/protocol/src/session.ts`. The numbers are read off those two, and
 * the tests in `tests/link/net_relay` decode the fixtures `session.ts`
 * produced, because a codec that only agrees with itself proves nothing.
 *
 * Little-endian throughout, and strings are NUL-terminated UTF-8, because that
 * is what `session.ts`'s `ByteWriter` writes. A frame is its type byte and a
 * body laid out per type:
 *
 * | Type | Byte | Body |
 * | --- | --- | --- |
 * | HELLO | 0x01 | version u8, token string |
 * | HELLO_OK | 0x02 | session id u32, max payload u16 |
 * | DATA | 0x03 | seq u16, the rest is the payload |
 * | PING | 0x04 | id u32, sent-at micros u64 |
 * | PONG | 0x05 | id u32, sent-at micros u64, relay dwell micros u32 |
 * | CLOSE | 0x06 | code u16, reason string |
 * | STATS | 0x07 | upstream RTT micros u32, client-to-relay u32, upstream u32 |
 *
 * **Decoding** reads a window `buf[off .. off + len)` into a `RelayFrame`
 * the caller owns, and never copies: DATA's payload and HELLO's token are
 * windows onto the same buffer, so forwarding a datagram costs a bounds check.
 * It answers the frame type, or one of the three errors frame.rs has —
 * `FRAME_TRUNCATED`, `FRAME_UNKNOWN_TYPE` (the byte in `type`) and
 * `FRAME_UNTERMINATED`. A HELLO_OK, PONG or STATS from a client is not
 * malformed but confused, so it is answered as its type with `fromRelay` set
 * and nothing after the type byte read, as frame.rs's `Frame::Unexpected`.
 * Invalid UTF-8 in a string (`nish/net/websocket`'s strict check) is read as
 * the empty string, as frame.rs reads it.
 *
 * **Encoding** writes into the caller's array at `at` and answers the frame's
 * length, or -1 when it does not fit or its window lies outside an array;
 * nothing allocates.
 */

import { quicPacketCopy } from "nish/net/quic-packet"
import { websocketIsUtf8 } from "nish/net/websocket"

/** The version a client states in its HELLO. */
export const RELAY_PROTOCOL_VERSION: i32 = 1

/** The largest DATA payload forwarded: a conservative sub-MTU, so a forwarded payload never fragments. */
export const MAX_PAYLOAD_BYTES: i32 = 1200

/** The frame types. */
export const RELAY_HELLO: i32 = 0x01
export const RELAY_HELLO_OK: i32 = 0x02
export const RELAY_DATA: i32 = 0x03
export const RELAY_PING: i32 = 0x04
export const RELAY_PONG: i32 = 0x05
export const RELAY_CLOSE: i32 = 0x06
export const RELAY_STATS: i32 = 0x07

/**
 * Why a session ended, the whole set of `session.ts`'s `CloseCode`, including
 * the codes only a shutting-down or misbehaving relay sends: an enum with
 * holes in it is how two implementations drift.
 */
export const CLOSE_NORMAL: i32 = 0
export const CLOSE_TOKEN_INVALID: i32 = 1
export const CLOSE_TOKEN_EXPIRED: i32 = 2
export const CLOSE_RATE_LIMITED: i32 = 3
export const CLOSE_UPSTREAM_UNREACHABLE: i32 = 4
export const CLOSE_IDLE: i32 = 5
export const CLOSE_SHUTDOWN: i32 = 6
export const CLOSE_PROTOCOL_ERROR: i32 = 7

/**
 * What `relayDecode` answers for a frame it cannot read; `FRAME_WINDOW` is a
 * window outside its buffer, the caller's mistake rather than the peer's.
 */
export const FRAME_TRUNCATED: i32 = -1
export const FRAME_UNKNOWN_TYPE: i32 = -2
export const FRAME_UNTERMINATED: i32 = -3
export const FRAME_WINDOW: i32 = -4

/** The fixed lengths of the frames the relay writes. */
export const RELAY_HELLO_OK_SIZE: i32 = 7
export const RELAY_DATA_HEADER: i32 = 3
export const RELAY_PONG_SIZE: i32 = 17
export const RELAY_STATS_SIZE: i32 = 13

/** The low 32 bits, for a field written as a u32, and where a u32 counter stops. */
export const RELAY_U32: i64 = 0xffffffff

/** One decoded frame: every field any type has, each set by the type that has it. */
export class RelayFrame {
  /** PING's id (a u32) and the client's clock in microseconds (a u64, its bits). */
  id: i64 = 0
  sentAtMicros: i64 = 0
  /** The type byte, also when `FRAME_UNKNOWN_TYPE` is answered for it. */
  type: i32 = 0
  /** HELLO's version. */
  version: i32 = 0
  /** HELLO's token or CLOSE's reason: a window onto the buffer decoded, without its NUL. */
  textStart: i32 = 0
  textLength: i32 = 0
  /** DATA's sequence number, and its payload, a window onto the buffer decoded. */
  seq: i32 = 0
  payloadStart: i32 = 0
  payloadLength: i32 = 0
  /** CLOSE's code. */
  code: i32 = 0
  /** A HELLO_OK, PONG or STATS from a client: named rather than read. */
  fromRelay: boolean = false
}

/**
 * The largest offset and window length a frame call takes, just under 2^30
 * each, so an offset plus a length plus a header fits an `i32` and the reads
 * below are proved from the guards alone. No buffer the relay decodes or fills
 * comes near it; a window past it is answered as one outside its array.
 */
const RELAY_WINDOW_MAX: i32 = 0x3ffffff0

/**
 * Reads the NUL-terminated string at `buf[at .. end)` into `f`'s text window
 * and answers the offset past its NUL, or `FRAME_UNTERMINATED`; a window
 * outside `buf` is answered as unterminated.
 */
const relayString = (f: RelayFrame, buf: u8[], at: i32, end: i32): i32 => {
  if (at < 0 || at > end || end > toI32(buf.length)) {
    return FRAME_UNTERMINATED
  }
  let p: i32 = at
  while (p < end && p < toI32(buf.length) && buf[p] !== 0) {
    p = p + 1
  }
  if (p >= end) {
    return FRAME_UNTERMINATED
  }
  f.textStart = at
  f.textLength = websocketIsUtf8(buf, at, p - at) ? p - at : 0
  return p + 1
}

/** Whether `type` is a frame only a relay sends. */
const relaySentByRelay = (type: i32): boolean =>
  type === RELAY_HELLO_OK || type === RELAY_PONG || type === RELAY_STATS

/** The little-endian 16-bit value of two bytes. */
const relayU16 = (b0: u8, b1: u8): i32 => toI32(b0) | (toI32(b1) << 8)

/** The little-endian value of four bytes. */
const relayU32 = (b0: u8, b1: u8, b2: u8, b3: u8): i64 =>
  toI64(b0) | (toI64(b1) << 8) | (toI64(b2) << 16) | (toI64(b3) << 24)

/**
 * A PING's id and send time, from its 13 bytes at `buf[off]`: `RELAY_PING`,
 * or `FRAME_TRUNCATED` when they are not all inside `buf`.
 */
const relayPingDecode = (f: RelayFrame, buf: u8[], off: i32): i32 => {
  if (off < 0 || off > RELAY_WINDOW_MAX || off + 12 >= toI32(buf.length)) {
    return FRAME_TRUNCATED
  }
  // A call ends what the checker knows of `buf`'s length, so all twelve bytes are read first.
  const i0: u8 = buf[off + 1]
  const i1: u8 = buf[off + 2]
  const i2: u8 = buf[off + 3]
  const i3: u8 = buf[off + 4]
  const t0: u8 = buf[off + 5]
  const t1: u8 = buf[off + 6]
  const t2: u8 = buf[off + 7]
  const t3: u8 = buf[off + 8]
  const t4: u8 = buf[off + 9]
  const t5: u8 = buf[off + 10]
  const t6: u8 = buf[off + 11]
  const t7: u8 = buf[off + 12]
  f.id = relayU32(i0, i1, i2, i3)
  f.sentAtMicros = relayU32(t0, t1, t2, t3) | (relayU32(t4, t5, t6, t7) << 32)
  return RELAY_PING
}

/**
 * Decodes the frame in `buf[off .. off + len)` into `f`: its type, or
 * `FRAME_TRUNCATED`, `FRAME_UNKNOWN_TYPE`, `FRAME_UNTERMINATED` or, for a
 * window outside `buf`, `FRAME_WINDOW`. Never copies; see the module comment.
 */
export const relayDecode = (f: RelayFrame, buf: u8[], off: i32, len: i32): i32 => {
  if (off < 0 || off > RELAY_WINDOW_MAX || len < 0 || len > RELAY_WINDOW_MAX) {
    return FRAME_WINDOW
  }
  const end: i32 = off + len
  if (end > toI32(buf.length)) {
    return FRAME_WINDOW
  }
  f.fromRelay = false
  f.textStart = 0
  f.textLength = 0
  f.payloadStart = 0
  f.payloadLength = 0
  if (len < 1 || off >= toI32(buf.length)) {
    return FRAME_TRUNCATED
  }
  f.textStart = off
  f.payloadStart = off
  const type: i32 = toI32(buf[off])
  f.type = type
  if (type === RELAY_HELLO) {
    if (len < 2 || off + 1 >= toI32(buf.length)) {
      return FRAME_TRUNCATED
    }
    f.version = toI32(buf[off + 1])
    const past: i32 = relayString(f, buf, off + 2, end)
    return past < 0 ? past : type
  }
  if (type === RELAY_DATA) {
    if (len < RELAY_DATA_HEADER || off + 2 >= toI32(buf.length)) {
      return FRAME_TRUNCATED
    }
    f.seq = relayU16(buf[off + 1], buf[off + 2])
    f.payloadStart = off + RELAY_DATA_HEADER
    f.payloadLength = len - RELAY_DATA_HEADER
    return type
  }
  if (type === RELAY_PING) {
    if (len < 13) {
      return FRAME_TRUNCATED
    }
    return relayPingDecode(f, buf, off)
  }
  if (type === RELAY_CLOSE) {
    if (len < 3 || off + 2 >= toI32(buf.length)) {
      return FRAME_TRUNCATED
    }
    f.code = relayU16(buf[off + 1], buf[off + 2])
    const past: i32 = relayString(f, buf, off + 3, end)
    return past < 0 ? past : type
  }
  if (relaySentByRelay(type)) {
    f.fromRelay = true
    return type
  }
  return FRAME_UNKNOWN_TYPE
}

/** Byte `k` (0 for the lowest) of `v`. */
const relayByte = (v: i64, k: i64): u8 => toU8(toI32((v >> (k * 8)) & 255))

/** HELLO_OK: the session id and the largest payload the relay forwards. */
export const relayEncodeHelloOk = (out: u8[], at: i32, sessionId: i64, maxPayload: i32): i32 => {
  if (at < 0 || at > RELAY_WINDOW_MAX || at + 6 >= toI32(out.length)) {
    return -1
  }
  out[at] = toU8(RELAY_HELLO_OK)
  out[at + 1] = relayByte(sessionId, 0)
  out[at + 2] = relayByte(sessionId, 1)
  out[at + 3] = relayByte(sessionId, 2)
  out[at + 4] = relayByte(sessionId, 3)
  out[at + 5] = toU8(maxPayload & 0xff)
  out[at + 6] = toU8((maxPayload >> 8) & 0xff)
  return RELAY_HELLO_OK_SIZE
}

/**
 * DATA with `seq` (masked to 16 bits, so a caller keeps a plain counter) and
 * the payload `buf[off .. off + len)`. The one encode on the hot path, so it
 * fills a buffer the caller owns and writes nothing past the frame: a reused
 * buffer never leaks the previous payload into this one's length.
 */
export const relayEncodeData = (out: u8[], at: i32, seq: i32, buf: u8[], off: i32, len: i32): i32 => {
  if (
    off < 0 ||
    off > RELAY_WINDOW_MAX ||
    len < 0 ||
    len > RELAY_WINDOW_MAX ||
    off + len > toI32(buf.length)
  ) {
    return -1
  }
  if (
    at < 0 ||
    at > RELAY_WINDOW_MAX ||
    at + RELAY_DATA_HEADER + len > toI32(out.length) ||
    at + 2 >= toI32(out.length)
  ) {
    return -1
  }
  out[at] = toU8(RELAY_DATA)
  out[at + 1] = toU8(seq & 0xff)
  out[at + 2] = toU8((seq >> 8) & 0xff)
  quicPacketCopy(out, at + RELAY_DATA_HEADER, buf, off, len)
  return RELAY_DATA_HEADER + len
}

/** PONG: the PING's id and clock echoed, and how long the PING spent in the relay. */
export const relayEncodePong = (out: u8[], at: i32, id: i64, sentAtMicros: i64, dwellMicros: i64): i32 => {
  if (at < 0 || at > RELAY_WINDOW_MAX || at + 16 >= toI32(out.length)) {
    return -1
  }
  out[at] = toU8(RELAY_PONG)
  out[at + 1] = relayByte(id, 0)
  out[at + 2] = relayByte(id, 1)
  out[at + 3] = relayByte(id, 2)
  out[at + 4] = relayByte(id, 3)
  out[at + 5] = relayByte(sentAtMicros, 0)
  out[at + 6] = relayByte(sentAtMicros, 1)
  out[at + 7] = relayByte(sentAtMicros, 2)
  out[at + 8] = relayByte(sentAtMicros, 3)
  out[at + 9] = relayByte(sentAtMicros, 4)
  out[at + 10] = relayByte(sentAtMicros, 5)
  out[at + 11] = relayByte(sentAtMicros, 6)
  out[at + 12] = relayByte(sentAtMicros, 7)
  out[at + 13] = relayByte(dwellMicros, 0)
  out[at + 14] = relayByte(dwellMicros, 1)
  out[at + 15] = relayByte(dwellMicros, 2)
  out[at + 16] = relayByte(dwellMicros, 3)
  return RELAY_PONG_SIZE
}

/**
 * CLOSE: `code` and `reason`, which is ASCII without a NUL (every reason the
 * relay writes is a literal); -1 for one that is not, or that does not fit.
 */
export const relayEncodeClose = (out: u8[], at: i32, code: i32, reason: string): i32 => {
  if (reason.length > 0xffff) {
    return -1
  }
  // The mask keeps every length the test above lets through, and gives `n`
  // the range the sums below are proved by.
  const n: i32 = toI32(reason.length) & 0xffff
  if (at < 0 || at > RELAY_WINDOW_MAX || at + 2 >= toI32(out.length)) {
    return -1
  }
  const size: i32 = n + 4
  if (at + size > toI32(out.length)) {
    return -1
  }
  out[at] = toU8(RELAY_CLOSE)
  out[at + 1] = toU8(code & 0xff)
  out[at + 2] = toU8((code >> 8) & 0xff)
  let w: i32 = at + 3
  for (let k: i32 = 0; k < toI32(reason.length); k++) {
    const c: i32 = toI32(reason.charCodeAt(k))
    if (c < 1 || c > 127 || w >= toI32(out.length)) {
      return -1
    }
    out[w] = toU8(c)
    w = w + 1
  }
  if (w >= toI32(out.length)) {
    return -1
  }
  out[w] = 0
  return size
}

/** STATS: the path RTT in microseconds and the datagrams each way since the last STATS. */
export const relayEncodeStats = (
  out: u8[],
  at: i32,
  rttMicros: i64,
  fromClient: i64,
  fromUpstream: i64
): i32 => {
  if (at < 0 || at > RELAY_WINDOW_MAX || at + 12 >= toI32(out.length)) {
    return -1
  }
  out[at] = toU8(RELAY_STATS)
  out[at + 1] = relayByte(rttMicros, 0)
  out[at + 2] = relayByte(rttMicros, 1)
  out[at + 3] = relayByte(rttMicros, 2)
  out[at + 4] = relayByte(rttMicros, 3)
  out[at + 5] = relayByte(fromClient, 0)
  out[at + 6] = relayByte(fromClient, 1)
  out[at + 7] = relayByte(fromClient, 2)
  out[at + 8] = relayByte(fromClient, 3)
  out[at + 9] = relayByte(fromUpstream, 0)
  out[at + 10] = relayByte(fromUpstream, 1)
  out[at + 11] = relayByte(fromUpstream, 2)
  out[at + 12] = relayByte(fromUpstream, 3)
  return RELAY_STATS_SIZE
}
