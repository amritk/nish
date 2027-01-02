/**
 * `nish/net/http2` — the server side of an HTTP/2 connection (RFC 9113):
 * the connection preface, SETTINGS and their acknowledgement, the stream
 * state machine of §5.1, flow control on the connection and on every stream
 * with WINDOW_UPDATE, PING, RST_STREAM, GOAWAY with the last stream
 * identifier, header blocks across CONTINUATION frames decoded by
 * `nish/net/hpack`, and extended CONNECT (RFC 8441).
 *
 * It is sans-IO: bytes in, events and bytes out, and no socket anywhere.
 * `nish/net/http2-tls` runs it over TLS with ALPN `h2`.
 *
 *     import { H2_ERROR, H2_NEED_MORE, H2_REQUEST, Http2Config, Http2Connection } from "nish/net/http2";
 *     import { httpFieldBytes } from "nish/net/http-fields";
 *
 *     const names: u8[][] = [httpFieldBytes("content-type")];
 *     const values: u8[][] = [httpFieldBytes("text/plain")];
 *     const body: u8[] = httpFieldBytes("hello");
 *     const conn = new Http2Connection(new Http2Config());
 *
 *     // Hands the connection `received[0 .. n)`, read from the socket, and answers every request.
 *     const serve = (received: u8[], n: i32): void => {
 *       conn.feed(received, 0, n); // answers how much it took; feed the rest after `next`
 *       let event: i32 = conn.next();
 *       while (event !== H2_NEED_MORE && event !== H2_ERROR) {
 *         // H2_DATA: conn.data[conn.dataStart .. conn.dataStart + conn.dataLength), conn.endStream
 *         if (event === H2_REQUEST) {
 *           // conn.stream, conn.fields (method, path, get("accept")), conn.endStream
 *           conn.respond(conn.stream, 200, names, values, false);
 *           conn.writeData(conn.stream, body, 0, toI32(body.length), true);
 *         }
 *         event = conn.next();
 *       }
 *       // while conn.wantsWrite(): send conn.output[conn.outputStart .. conn.outputEnd),
 *       // then conn.consume(sent)
 *     };
 *
 * **Events.**
 *
 *  `next()` reads the frames `feed` handed it and answers the first that means
 *  something to the program:
 *  - `H2_REQUEST` (a stream opened with a request's header section; `fields`
 *    holds it until the next header block on the connection is read, for any
 *    stream, and a program copies what it keeps past that: the next block
 *    empties `fields` and reuses the arrays it pointed into),
 *  - `H2_DATA` (some of a request body, a window onto the input buffer that
 *    stays valid until the next `feed`),
 *  - `H2_TRAILERS`,
 *  - `H2_RESET` (the stream is gone: the peer reset it, or broke a rule that
 *    resets it — `errorCode` says which),
 *  - `H2_WINDOW` (a send window that held `writeData` back has opened: `stream`,
 *    or 0 for the connection's),
 *  - `H2_GOAWAY` (the peer is going away; `lastStreamId`),
 *  - and `H2_ERROR`, final: the connection broke a rule, a GOAWAY with
 *    `errorCode` is queued, and every later call answers it again.
 *
 *  `H2_NEED_MORE` asks for more input, or for the output to drain: a frame is
 *  read only while the output has room for whatever it makes the connection
 *  answer, so a peer that sends PINGs or SETTINGS and never reads the
 *  acknowledgements stops being read rather than growing a queue. Bodies move a
 *  frame at a time and nothing buffers a whole one.
 *
 * **What the connection refuses**, as RFC 9113 classes it.
 *
 *  A connection error sends GOAWAY and ends the connection:
 *  - a bad preface or a first frame that is not SETTINGS (PROTOCOL_ERROR, §3.4);
 *  - every refusal of `nish/net/http2-frame`;
 *  - a frame other than CONTINUATION inside a header block, or a CONTINUATION
 *    outside one (§6.10);
 *  - a stream identifier that is even or does not increase (§5.1.1);
 *  - DATA, WINDOW_UPDATE or RST_STREAM on an idle stream, and a PUSH_PROMISE
 *    from a client (PROTOCOL_ERROR);
 *  - HEADERS on a closed stream (STREAM_CLOSED);
 *  - a header block HPACK cannot decode (COMPRESSION_ERROR, RFC 7541 §2.3.2);
 *  - DATA past the connection window, or a window pushed past 2^31 − 1
 *    (FLOW_CONTROL_ERROR, §6.9);
 *  - a setting `http2SettingError` refuses;
 *  - a header block longer than `maxHeaderBlock` or cut into more than
 *    `H2_MAX_FRAGMENTS` frames, a header block that would make the HPACK table
 *    copy past its budget (`HPACK_ERR_COPY_BUDGET`), and more streams reset than
 *    `resetBudget` allows — by the peer, or by the server for a stream error the
 *    peer caused (ENHANCE_YOUR_CALM, §10.5).
 *
 *  A stream error resets one stream and the connection lives: a malformed
 *  request — any refusal of `nish/net/http-fields`, trailers without END_STREAM,
 *  a body that disagrees with `content-length` (PROTOCOL_ERROR, §8.1.1); DATA or
 *  HEADERS after the peer ended the stream (STREAM_CLOSED, §5.1); DATA past the
 *  stream's window, or its window pushed past 2^31 − 1 (FLOW_CONTROL_ERROR); a
 *  stream past `maxStreams` (REFUSED_STREAM, §5.1.2); a stream that depends on
 *  itself and a PRIORITY of the wrong length. A request whose header list is
 *  longer than `maxHeaderListSize` is answered with a 431 and never reaches the
 *  program (§10.5.1).
 *
 * **Caps are start-up numbers**, all in `Http2Config`: the streams open at
 * once, the windows, the largest frame and header block accepted, the header
 * list, the output buffer and the reset budget. Every stream slot is allocated
 * by the constructor; the input, output and header-block buffers are borrowed
 * from an `Http2Pools` when first needed and given back, zeroed as far as they
 * were written, once each is empty or the connection ends, so an idle
 * connection holds none.
 *
 *  A server shares one `Http2Pools` among its slots; a connection on its own
 *  makes a private one that holds one buffer of each. Once the pools are warm,
 *  reading DATA, writing DATA and every control frame allocate nothing, and
 *  neither does a header block once the decoder's arrays have grown to the
 *  largest block and header list seen: it decodes into storage the connection
 *  owns, bounded by `maxHeaderBlock` and `maxHeaderListSize` whether the stream
 *  is opened, refused or reset (`docs/security/http2.md`, H2-1).
 *
 * The server sends no PUSH_PROMISE and no PRIORITY, and reads PRIORITY only to
 * check it: RFC 9113 §5.3.2 deprecates the scheme. Every field it sends is a
 * literal without indexing, so its encoder's table stays empty and the peer's
 * SETTINGS_HEADER_TABLE_SIZE only ever asks it for a size update; a field
 * `httpFieldSensitive` names (`set-cookie`, `authorization`, …) is a
 * never-indexed literal, which no intermediary may index either (RFC 7541
 * §7.1.3).
 *
 * Private helpers share the importing program's flat symbol namespace
 * (`docs/wp26-stdlib.md` §3e), which is why each one carries the module's name.
 *
 * **The Date.** A final response carries the `date` in `conn.date`, 29
 * bytes of IMF-fixdate, right after `:status`, unless the program's fields
 * hold their own; a 1xx and trailers carry none. A bare connection has no
 * clock, so `date` starts empty and nothing is sent; `Http2TlsServer` fills
 * it from its `HttpDate` (RFC 9110 §6.6.1).
 *
 * Written from RFC 9113 and RFC 8441, not ported from another implementation.
 */
import { tryCopyBytes } from "nish/bytes"
import { BufferPool } from "nish/net/buffer-pool"
import {
  HPACK_DEFAULT_TABLE_SIZE,
  HPACK_ERR_COPY_BUDGET,
  HPACK_INDEX_NEVER,
  HPACK_INDEX_WITHOUT,
  HPACK_LIST_TOO_LARGE,
  HpackDecoder,
  HpackEncoder,
  HpackRepeat,
  hpackHuffmanLength,
} from "nish/net/hpack"
import {
  HTTP_FIELDS_OK,
  HttpFields,
  httpFieldBytes,
  httpFieldSensitive,
  httpFieldsCheckOutgoing,
} from "nish/net/http-fields"
import {
  H2_COMPRESSION_ERROR,
  H2_DEFAULT_MAX_FRAME,
  H2_DEFAULT_WINDOW,
  H2_ENHANCE_YOUR_CALM,
  H2_FLAG_ACK,
  H2_FLAG_END_HEADERS,
  H2_FLAG_END_STREAM,
  H2_FLOW_CONTROL_ERROR,
  H2_FRAME_CONTINUATION,
  H2_FRAME_DATA,
  H2_FRAME_GOAWAY,
  H2_FRAME_HEADER_SIZE,
  H2_FRAME_HEADERS,
  H2_FRAME_PING,
  H2_FRAME_PRIORITY,
  H2_FRAME_PUSH_PROMISE,
  H2_FRAME_RST_STREAM,
  H2_FRAME_SETTINGS,
  H2_FRAME_SIZE_ERROR,
  H2_FRAME_WINDOW_UPDATE,
  H2_INTERNAL_ERROR,
  H2_MAX_FRAME_LIMIT,
  H2_MAX_WINDOW,
  H2_NO_ERROR,
  H2_PROTOCOL_ERROR,
  H2_REFUSED_STREAM,
  H2_SETTINGS_ENABLE_CONNECT_PROTOCOL,
  H2_SETTINGS_HEADER_TABLE_SIZE,
  H2_SETTINGS_INITIAL_WINDOW_SIZE,
  H2_SETTINGS_MAX_CONCURRENT_STREAMS,
  H2_SETTINGS_MAX_FRAME_SIZE,
  H2_SETTINGS_MAX_HEADER_LIST_SIZE,
  H2_SETTINGS_TIMEOUT,
  H2_STREAM_CLOSED,
  Http2Frame,
  http2FrameHolds,
  http2ParseFrame,
  http2ReadHeader,
  http2SettingCount,
  http2SettingError,
  http2SettingId,
  http2SettingValue,
  http2WriteContinuation,
  http2WriteData,
  http2WriteGoaway,
  http2WriteHeaders,
  http2WritePing,
  http2WriteRstStream,
  http2WriteSettings,
  http2WriteSettingsAck,
  http2WriteWindowUpdate,
} from "nish/net/http2-frame"
import { Http2StreamIndex } from "nish/net/http2-stream-index"

/** `next` needs more input, or the output to drain. */
export const H2_NEED_MORE: i32 = 0
/** A stream opened with a request: `stream`, `fields`, `endStream`. */
export const H2_REQUEST: i32 = 1
/** Request body bytes: `stream`, `data[dataStart .. dataStart + dataLength)`, `endStream`. */
export const H2_DATA: i32 = 2
/** A trailer section, which ends the request: `stream`, `fields`. */
export const H2_TRAILERS: i32 = 3
/** The stream is gone, reset by the peer or for a rule it broke: `stream`, `errorCode`, `resetByPeer`. */
export const H2_RESET: i32 = 4
/** A send window that held `writeData` back has opened: `stream`, 0 for the connection's. */
export const H2_WINDOW: i32 = 5
/** The peer sent GOAWAY: `lastStreamId`, `errorCode`. */
export const H2_GOAWAY: i32 = 6
/** The connection failed with `errorCode` and a GOAWAY is queued. Final. */
export const H2_ERROR: i32 = 7

/** What `writeData` answers when nothing can be sent yet: Linux's EAGAIN, as `nish:net` spells it. */
export const H2_AGAIN: i32 = -11
/** What a write answers for fields or a status it may not send: Linux's EINVAL. */
export const H2_INVALID: i32 = -22
/** What a write answers for a stream it may not write to: Linux's EPIPE. */
export const H2_CLOSED: i32 = -32

/** The connection preface every client sends first (§3.4). */
const H2_PREFACE: string = "PRI * HTTP/2.0\r\n\r\nSM\r\n\r\n"

/** The preface's length. */
const H2_PREFACE_SIZE: i32 = 24

/** How many frames one header block may be cut into. */
export const H2_MAX_FRAGMENTS: i32 = 64

/**
 * Output kept free of DATA and HEADERS, so the control frames a read frame
 * can make the connection send — two WINDOW_UPDATEs, a RST_STREAM, a 431, a
 * PING or SETTINGS acknowledgement — and the GOAWAY after them always fit.
 */
const H2_CONTROL_RESERVE: i32 = 128

/**
 * How many stream identifiers the connection remembers having reset, and
 * having closed, beyond `maxStreams`: enough for the program to reset every
 * open stream at once and still ignore what the peer had in flight for each.
 */
const H2_RECENT_RESETS: i32 = 16

/** The connection's states. */
const H2_STATE_PREFACE: i32 = 0
const H2_STATE_SETTINGS: i32 = 1
const H2_STATE_OPEN: i32 = 2
const H2_STATE_FAILED: i32 = 3

/** A typed zero: a bare literal is an `f64` under `--number-mode f64`. */
const H2_ZERO: i32 = 0

/** The character `0`, typed, which a status digit is added to. */
const H2_DIGIT_ZERO: i32 = 48

/** 431 Request Header Fields Too Large (RFC 6585 §5), typed. */
const H2_STATUS_TOO_LARGE: i32 = 431

/** A typed -1, for no padding. */
const H2_NO_PAD: i32 = -1

/**
 * The connection's caps, fixed when it is made. The defaults are RFC 9113's
 * where it has one; each is advertised in the server's SETTINGS where a
 * setting names it.
 */
export class Http2Config {
  /** SETTINGS_MAX_CONCURRENT_STREAMS, and the stream slots the connection allocates. */
  maxStreams: i32 = 100
  /** SETTINGS_INITIAL_WINDOW_SIZE: what each stream may send before the server credits it. */
  initialWindowSize: i32 = 65535
  /** The connection's receive window, raised from 65,535 by a WINDOW_UPDATE at the start. */
  connectionWindowSize: i32 = 1048576
  /** SETTINGS_MAX_FRAME_SIZE: the largest frame payload read, which sizes the input buffer. */
  maxFrameSize: i32 = 16384
  /** SETTINGS_MAX_HEADER_LIST_SIZE: past it a request is answered with a 431. */
  maxHeaderListSize: i32 = 16384
  /** The largest header block, compressed, across HEADERS and CONTINUATION. */
  maxHeaderBlock: i32 = 16384
  /**
   * SETTINGS_HEADER_TABLE_SIZE, in bytes: the largest HPACK dynamic table the peer's header blocks may
   * make the decoder keep. It is in force once the peer acknowledges the server's SETTINGS; until then
   * the table is 4,096 bytes, RFC 7541's default. A size update past it is a COMPRESSION_ERROR.
   */
  headerTableSize: i32 = 4096
  /** SETTINGS_ENABLE_CONNECT_PROTOCOL (RFC 8441): whether `:protocol` is accepted. */
  enableConnectProtocol: boolean = false
  /** The output buffer, in bytes. */
  outputSize: i32 = 65536
  /**
   * How many streams may be reset — by the peer, or by the server for a
   * stream error the peer caused — net of the ones the server finishes.
   */
  resetBudget: i32 = 100
  /**
   * Milliseconds the peer has, from `begin`, to acknowledge the server's SETTINGS: past them
   * `expired` answers true and `timeOut` ends the connection with SETTINGS_TIMEOUT (RFC 9113 §6.5.3).
   */
  settingsTimeout: i32 = 10000
  /**
   * Milliseconds without a byte read or written, counted from `lastActive`, after which `expired`
   * answers true and `timeOut` ends the connection with GOAWAY NO_ERROR, streams open or not.
   */
  idleTimeout: i32 = 60000
}

/**
 * The three buffers a connection borrows — its input, its output and the
 * header block it gathers — as one pool each, sized from one `Http2Config`.
 * `Http2TlsServer` owns one with a ceiling of its slot count and shares it
 * with every slot; a bare connection makes its own, of ceiling 1, the first
 * time it needs a buffer.
 */
export class Http2Pools {
  /** `maxFrameSize` and a frame header: the largest frame `next` reads. */
  input: BufferPool
  /** `outputSize`. */
  output: BufferPool
  /** `maxHeaderBlock`. */
  block: BufferPool

  /**
   * Pools of at most `ceiling` buffers each, for connections under `config`. Allocates no buffer.
   *
   * @param name prefixes each pool's own name, as `name.input`, `name.output` and `name.block`
   * @param config sizes the buffers: `maxFrameSize` plus a frame header, `outputSize` and `maxHeaderBlock`
   *   bytes; read here only
   * @param ceiling how many buffers of each kind may be lent at once
   */
  constructor(name: string, config: Http2Config, ceiling: i32) {
    // A frame size the connection accepts is at most 2^24 - 1, so the header fits beside it; any other is
    // passed on unchanged, and the connection built on that config refuses it.
    const frame: i32 = config.maxFrameSize
    const inputSize: i32 = frame >= 0 && frame <= 16777215 ? frame + H2_FRAME_HEADER_SIZE : frame
    this.input = new BufferPool(`${name}.input`, inputSize, ceiling)
    this.output = new BufferPool(`${name}.output`, config.outputSize, ceiling)
    this.block = new BufferPool(`${name}.block`, config.maxHeaderBlock, ceiling)
  }

  /**
   * How many buffers of the three kinds are lent now.
   *
   * @returns the buffers lent and not given back yet, of all three pools together
   */
  lent(): i32 {
    // Each count is a live buffer of one pool, far below 2^31 together; the sum is taken in i64.
    return toI32(toI64(this.input.lent()) + toI64(this.output.lent()) + toI64(this.block.lent()))
  }

  /**
   * How many buffers of the three kinds have ever been made.
   *
   * @returns the buffers the three pools have allocated, together; at most three times the ceiling
   */
  made(): i32 {
    // Each count is at most its pool's ceiling, far below 2^31 together; the sum is taken in i64.
    return toI32(toI64(this.input.made) + toI64(this.output.made) + toI64(this.block.made))
  }
}

/** One stream's slot. `id` is 0 while the slot is free. */
export class Http2Stream {
  /** What the server may still send on the stream. */
  sendWindow: i64 = 0
  /** What the peer may still send on it. */
  recvWindow: i64 = 0
  /** The request's `content-length`, or -1. */
  contentLength: i64 = -1
  /** The body bytes received. */
  received: i64 = 0
  /** The stream's identifier, odd since a client opened it, or 0 while the slot is free. */
  id: i32 = 0
  /**
   * What the program has been handed since the last WINDOW_UPDATE for it.
   * @internal Read by `Http2Connection` to credit the stream's window; not for callers.
   */
  recvUnacked: i32 = 0
  /** The peer sent END_STREAM: half-closed (remote). */
  remoteEnded: boolean = false
  /** The server sent END_STREAM: half-closed (local). */
  localEnded: boolean = false
  /** A final (non-1xx) response head was sent. */
  responded: boolean = false
  /**
   * `writeData` was held back by this stream's window.
   * @internal Read by `Http2Connection` to answer H2_WINDOW; not for callers.
   */
  blocked: boolean = false
  /** `hold` marked the stream: its window is credited by `consumeBody`, not as its DATA arrives. */
  held: boolean = false
  /** Body bytes of a held stream that arrived and that `consumeBody` has not credited yet. */
  owed: i32 = 0
  /**
   * The slot the stream's identifier is filed under while it is open.
   * @internal Read by `Http2Connection` to close the stream without looking it up; not for callers.
   */
  slot: i32 = -1
}

/** Whether `buf[off ..]` holds the whole preface; a buffer that ends before it is not one. */
const http2IsPreface = (buf: u8[], off: i32): boolean => {
  const preface: string = H2_PREFACE
  const length: i32 = toI32(buf.length)
  // `at` walks `buf` beside `k`; it stays in `[0, length)` when read, so `at + 1` cannot wrap.
  let at: i32 = off
  for (let k: i32 = 0; k < toI32(preface.length); k++) {
    if (at < 0 || at >= length) {
      return false
    }
    if (toI32(buf[at]) !== toI32(preface.charCodeAt(k))) {
      return false
    }
    at = at + 1
  }
  return true
}

/** Moves `buf[start, end)` to the front of `buf` and answers where it now ends. */
const http2Compact = (buf: u8[], start: i32, end: i32): i32 => {
  // The connection keeps `0 <= start <= end`; a span outside that is left where it is.
  if (start < 0 || end < 0 || end < start) {
    return end
  }
  const keep: i32 = end - start
  // A span past `buf` is not copied; the connection keeps `end` inside its buffer, so the copy runs.
  if (start > 0) {
    tryCopyBytes(buf, 0, buf, start, keep)
  }
  return keep
}

/** Writes `id` at `at` in the ring `ring` and answers where the next one goes. */
const http2Remember = (ring: i32[], at: i32, id: i32): i32 => {
  const size: i32 = toI32(ring.length)
  if (size <= 0) {
    return 0
  }
  const slot: i32 = at % size
  if (slot < 0 || slot >= size) {
    return 0
  }
  ring[slot] = id
  return slot + 1
}

/** A ring of `count` zeroed identifiers, none when `count` is not positive. */
const http2Ring = (count: i32): i32[] => {
  const ring: i32[] = []
  for (let k: i32 = 0; k < count; k++) {
    ring.push(0)
  }
  return ring
}

/**
 * How long before `now` the instant `since` was, both `monotonicNanos` readings. Two readings of one
 * monotonic clock are under 2^63 apart, so `http2Minus` gives the exact difference.
 */
const http2Since = (now: i64, since: i64): i64 => http2Minus(now, since)

/**
 * The `monotonicNanos` instant `ms` milliseconds after `since`. The product is under 2^52 in size for an
 * `i32` `ms`, and a reading plus it stays far below 2^63, so `http2Plus` gives the exact sum.
 */
const http2After = (since: i64, ms: i32): i64 => http2Plus(since, toI64(ms) * 1000000)

/**
 * `a + b` for flow-control figures, clock readings and byte counts, held at the `i64` range's ends where
 * the sum would leave it. None of them does: a flow-control figure (a window, the bytes owed to one, or
 * the change a SETTINGS makes to every window) stays within 2^33 either side of 0, since a window that
 * passes 2^31 - 1 fails its stream or the connection and no frame moves one by more than 2^31 - 1; a
 * clock is centuries short of 2^63; and 2^63 bytes cannot arrive. Two values of opposite signs add in
 * `i64`, as they cannot leave the range. Two of one sign add as magnitudes in `u64`, where they are below
 * 2^64 and so exact: a sum of values at least 0 is the `u64` sum, and a sum of values below 0 is
 * `-1 - ((-1 - a) + (-1 - b) + 1)`. Each magnitude is held below 2^63 before it is read back as an
 * `i64`, so the read is exact too, and the bounds prover sees no sum that can overflow.
 */
const http2Plus = (a: i64, b: i64): i64 => {
  if (a >= 0) {
    if (b < 0) {
      return a + b
    }
    const sum: u64 = toU64(a) + toU64(b)
    return toI64(http2Below2p63(sum))
  }
  if (b >= 0) {
    return a + b
  }
  const past: u64 = toU64(-1 - a) + toU64(-1 - b) + toU64(1)
  const k: i64 = toI64(http2Below2p63(past))
  if (k < 0) {
    // Not taken: `k` is below 2^63. The test is what proves `-1 - k` fits.
    return -1
  }
  return -1 - k
}

/**
 * `a - b` for the figures `http2Plus` takes, held at the range's ends the same way. Two values of one
 * sign subtract in `i64`. Otherwise the difference is a sum of magnitudes: `a + (-1 - b) + 1` for `a` at
 * least 0, and `-1 - ((-1 - a) + b)` for `a` below 0.
 */
const http2Minus = (a: i64, b: i64): i64 => {
  if (a >= 0) {
    if (b >= 0) {
      return a - b
    }
    const sum: u64 = toU64(a) + toU64(-1 - b) + toU64(1)
    return toI64(http2Below2p63(sum))
  }
  if (b < 0) {
    return a - b
  }
  const past: u64 = toU64(-1 - a) + toU64(b)
  const k: i64 = toI64(http2Below2p63(past))
  if (k < 0) {
    // Not taken: `k` is below 2^63. The test is what proves `-1 - k` fits.
    return -1
  }
  return -1 - k
}

/** `x`, or 2^63 - 1 where `x` is larger: the most an `i64` holds. */
const http2Below2p63 = (x: u64): u64 => {
  const most: u64 = (toU64(1) << toU64(63)) - toU64(1)
  if (x > most) {
    return most
  }
  return x
}

/** Whether one of `names` is `date` in any ASCII case (RFC 9110 §5.1). */
const http2NamesHoldDate = (names: u8[][]): boolean => {
  // An ASCII letter's case is its 0x20 bit, and every octet of `date` is a letter.
  const bit: i32 = 32
  for (const name of names) {
    if (toI32(name.length) === 4) {
      const d: boolean = (toI32(name[0]) | bit) === 100 && (toI32(name[1]) | bit) === 97
      if (d && (toI32(name[2]) | bit) === 116 && (toI32(name[3]) | bit) === 101) {
        return true
      }
    }
  }
  return false
}

/** `earlier` when it names a fault; else what is wrong with a cap of `value`, "" when it lies in `[low, high]`. */
const http2CapFault = (earlier: string, what: string, value: i32, low: i32, high: i32): string => {
  if (earlier.length > 0 || (value >= low && value <= high)) {
    return earlier
  }
  return `Http2Connection: ${what} of ${value}, outside ${low} to ${high}`
}

/**
 * What is wrong with `config`, in words, for a program that reads its caps from outside. A connection
 * or a server made under a config this finds fault with is refused, and its `whyRefused` says the same.
 *
 * @param config the caps to check, against what RFC 9113 and this module allow; read, not kept
 * @returns the first cap out of range with its range, as
 *   `Http2Connection: maxFrameSize of 1024, outside 16384 to 16777215`; "" when every cap is allowed
 */
export const http2ConfigFault = (config: Http2Config): string => {
  let fault: string = http2CapFault("", "maxStreams", config.maxStreams, 1, 65536)
  fault = http2CapFault(fault, "initialWindowSize", config.initialWindowSize, 1, H2_MAX_WINDOW)
  fault = http2CapFault(
    fault,
    "connectionWindowSize",
    config.connectionWindowSize,
    H2_DEFAULT_WINDOW,
    H2_MAX_WINDOW
  )
  fault = http2CapFault(fault, "maxFrameSize", config.maxFrameSize, H2_DEFAULT_MAX_FRAME, H2_MAX_FRAME_LIMIT)
  fault = http2CapFault(fault, "maxHeaderListSize", config.maxHeaderListSize, 0, H2_MAX_WINDOW)
  fault = http2CapFault(fault, "maxHeaderBlock", config.maxHeaderBlock, 1, H2_MAX_WINDOW)
  fault = http2CapFault(fault, "headerTableSize", config.headerTableSize, 0, H2_MAX_WINDOW)
  fault = http2CapFault(fault, "outputSize", config.outputSize, 1024, H2_MAX_WINDOW)
  fault = http2CapFault(fault, "resetBudget", config.resetBudget, 0, H2_MAX_WINDOW)
  fault = http2CapFault(fault, "settingsTimeout", config.settingsTimeout, 1, H2_MAX_WINDOW)
  fault = http2CapFault(fault, "idleTimeout", config.idleTimeout, 1, H2_MAX_WINDOW)
  return fault
}

/**
 * One HTTP/2 connection, server side. The fields after the buffers are the
 * last event's; the module comment says which event sets which.
 */
export class Http2Connection {
  // Pointers and 64-bit fields first, then 32-bit ones, then flags: the
  // order the layout packs without padding.
  private config: Http2Config
  private frame: Http2Frame
  /**
   * Where the connection borrows its input, its output and the header block it gathers: the pools
   * `Http2TlsServer` shares among its slots, or, while this is `null` when a buffer is first needed,
   * pools of one of each the connection makes itself. While the connection holds no input or no
   * output buffer, `input` or `output` is an empty array.
   */
  pools: Http2Pools | null = null
  /** Bytes fed and not read yet are `input[inputStart .. inputEnd)`. */
  input: u8[]
  /** Bytes to send are `output[outputStart .. outputEnd)`. */
  output: u8[]
  /** The header block being gathered across CONTINUATION frames. */
  private block: u8[]
  /**
   * Where a response's header block is encoded, and the last one, which a response that repeats it sends again.
   * @internal Read by `tests/link/net_hpack_repeat`; not for callers.
   */
  headBlock: HpackRepeat
  /**
   * The same for trailers, apart because a response with them sends both blocks in turn.
   * @internal Read by `tests/link/net_hpack_repeat`; not for callers.
   */
  trailerBlock: HpackRepeat
  /** No fields, for a block that is only `:status` and `date`. */
  private noFields: u8[][]
  /** The HPACK decoder for the peer's header blocks; `restart` empties its table. */
  decoder: HpackDecoder
  /** The HPACK encoder for responses; every field is a literal without indexing, so its table stays empty. */
  encoder: HpackEncoder
  /**
   * The last request's or trailers' fields, valid until the next header block
   * on the connection, for any stream: that block empties them and reuses
   * their arrays, so a program copies what it keeps (`docs/security/http2.md`, H2-1).
   */
  fields: HttpFields
  private streams: Http2Stream[]
  /** Which of `streams` holds which identifier; it takes and frees their slots. */
  private index: Http2StreamIndex
  /** The identifiers the server reset most recently, a ring. */
  private resets: i32[]
  /** The identifiers of the streams closed most recently, however they closed, a ring. */
  private closed: i32[]
  /** The bytes of `:status` and of a three-digit status, reused for every response. */
  private statusName: u8[]
  private statusValue: u8[]
  /**
   * The `date` every final response carries (RFC 9110 §6.6.1), as the 29
   * bytes of an IMF-fixdate, or empty for none. A bare connection has no
   * clock, so it starts empty; `Http2TlsServer` points it at its `HttpDate`'s
   * bytes, which that rewrites in place once a second.
   */
  date: u8[]
  /** The bytes of `date`, the field's name, made once. */
  private dateName: u8[]
  /**
   * One empty array, made once: GOAWAY's debug data, which the server never
   * sends, and `input`, `output` and `block` while the connection holds none.
   */
  private empty: u8[]
  /** The server's SETTINGS, made once and sent by every `restart`. */
  private settingIds: i32[]
  private settingValues: i64[]
  /** The peer's SETTINGS_INITIAL_WINDOW_SIZE. */
  private peerInitialWindow: i64 = 65535
  /**
   * The peer's SETTINGS_MAX_HEADER_LIST_SIZE, advisory; -1 until it sends one.
   * @internal Unused: written from the peer's SETTINGS, and nothing reads it; tsc's noUnusedLocals
   *   refuses it as private.
   */
  peerMaxHeaderList: i64 = -1
  /** The window a new stream starts with on the receiving side. */
  private localInitialWindow: i64 = 65535
  /** The connection's send window. */
  private sendWindow: i64 = 65535
  /** The connection's receive window, and what has been handed on since it was last credited. */
  private recvWindow: i64 = 65535
  private recvUnacked: i64 = 0
  /** H2_DATA's bytes: the input buffer, valid until the next `feed`. */
  data: u8[]
  /** H2_RESET's, H2_GOAWAY's and H2_ERROR's code. */
  errorCode: i64 = 0
  /** When the carrier last moved a byte for the connection, in `monotonicNanos`; `begin` starts it. */
  lastActive: i64 = 0
  /** When the server's SETTINGS began to wait for their acknowledgement, in `monotonicNanos`; `begin` sets it. */
  settingsSince: i64 = 0
  /** What is wrong with the config, "" when nothing is: with a fault the connection has failed for good. */
  private fault: string = ""
  /** Where the bytes fed and not read yet start in `input`. */
  inputStart: i32 = 0
  /** Where the bytes fed and not read yet end in `input`. */
  inputEnd: i32 = 0
  /** Where the bytes to send start in `output`; `consume` moves it. */
  outputStart: i32 = 0
  /** Where the bytes to send end in `output`. */
  outputEnd: i32 = 0
  /** The stream whose DATA frame ends the output, none of it sent yet, or 0: `endData` may still mark it. */
  private lastDataOn: i32 = 0
  /** Where that frame starts in `output`. */
  private lastDataAt: i32 = 0
  private blockLength: i32 = 0
  /** The stream the open header block is on, or 0 when none is open. */
  private blockStream: i32 = 0
  /** A stream error the HEADERS that opened the block carried. */
  private blockError: i32 = 0
  private blockFragments: i32 = 0
  private resetAt: i32 = 0
  private closedAt: i32 = 0
  private state: i32 = 0
  /** The highest stream identifier the peer has opened. */
  lastPeerStream: i32 = 0
  /** Streams with a slot. */
  active: i32 = 0
  /** The peer's SETTINGS_MAX_FRAME_SIZE. */
  peerMaxFrameSize: i32 = 16384
  /** What is left of `config.resetBudget`. */
  private resetCredit: i32 = 0
  /** The last event's stream. */
  stream: i32 = 0
  /** H2_DATA's window onto `data`. */
  dataStart: i32 = 0
  /** How many bytes of `data`, from `dataStart`, H2_DATA hands the program; 0 for an empty DATA. */
  dataLength: i32 = 0
  /** H2_GOAWAY's last stream identifier. */
  lastStreamId: i32 = 0
  /** The last stream identifier the server's first GOAWAY named, which no later one may raise (§6.8). */
  private sentLast: i32 = 0
  /** How far into `input` the connection has written since it borrowed it: what giving it back zeroes. */
  inputUsed: i32 = 0
  private outputUsed: i32 = 0
  private blockUsed: i32 = 0
  private blockEndStream: boolean = false
  /** Whether the peer has acknowledged the server's SETTINGS. */
  settingsAcked: boolean = false
  /** `writeData` was held back by the connection's window. */
  private sendBlocked: boolean = false
  /** Whether a GOAWAY from the server is in the output: by `goaway`, `sendGoaway` or a connection error. */
  goawaySent: boolean = false
  private goawayReceived: boolean = false
  /**
   * The peer's byte stream has ended (`endInput`).
   * @internal Read by `http2-tls.ts`'s server loop; not for callers.
   */
  inputEnded: boolean = false
  /** Whether the last H2_REQUEST, H2_DATA or H2_TRAILERS ended its stream. */
  endStream: boolean = false
  /** Whether H2_RESET came from the peer's RST_STREAM rather than a rule its stream broke. */
  resetByPeer: boolean = false
  /** The server's SETTINGS are not written yet: the first `holdOutput` writes them. */
  private prefaceOwed: boolean = false
  /** A held stream's WINDOW_UPDATE did not fit in the output, so `next` or `settleCredit` sends it. */
  private owing: boolean = false

  /**
   * A connection under `config`, owing its SETTINGS — and the WINDOW_UPDATE
   * that raises the connection's window, when `connectionWindowSize` asks
   * for one — since a server's preface is its SETTINGS (§3.4): the first
   * `wantsWrite`, `next` or response writes them into `output`. It holds no
   * buffer until then, so `output` is empty after the constructor and after
   * `restart`: a caller that reads `output` itself calls `wantsWrite` first.
   * A cap outside what RFC 9113 allows makes a refused connection: it has failed from the start with
   * `errorCode` H2_INTERNAL_ERROR, `restart` leaves it so, it holds no stream and no buffer, and it
   * sends nothing. `whyRefused` names the cap.
   *
   * @param config the caps, checked here and kept, not copied: the connection reads it for as long as
   *   it lives, so a program does not change it afterwards
   */
  constructor(config: Http2Config) {
    const fault: string = http2ConfigFault(config)
    this.fault = fault
    this.config = config
    this.frame = new Http2Frame()
    this.empty = []
    this.input = this.empty
    this.output = this.empty
    this.block = this.empty
    this.headBlock = new HpackRepeat()
    this.trailerBlock = new HpackRepeat()
    this.noFields = []
    this.decoder = new HpackDecoder(HPACK_DEFAULT_TABLE_SIZE, config.maxHeaderListSize)
    this.encoder = new HpackEncoder(HPACK_DEFAULT_TABLE_SIZE)
    this.fields = new HttpFields()
    this.streams = []
    // A refused config's maxStreams may be any number, so none of it is allocated.
    const streams: i32 = fault.length > 0 ? 0 : config.maxStreams
    for (let k: i32 = 0; k < streams; k++) {
      this.streams.push(new Http2Stream())
    }
    this.index = new Http2StreamIndex(streams)
    // http2ConfigFault held maxStreams to [1, 65536], so the first arm is the one taken and cannot wrap.
    const remembered: i32 = streams >= 0 && streams <= 65536 ? streams + H2_RECENT_RESETS : H2_RECENT_RESETS
    this.resets = http2Ring(remembered)
    this.closed = http2Ring(remembered)
    this.statusName = httpFieldBytes(":status")
    this.statusValue = [48, 48, 48]
    this.date = []
    this.dateName = httpFieldBytes("date")
    this.data = this.empty
    this.settingIds = [
      H2_SETTINGS_HEADER_TABLE_SIZE,
      H2_SETTINGS_MAX_CONCURRENT_STREAMS,
      H2_SETTINGS_INITIAL_WINDOW_SIZE,
      H2_SETTINGS_MAX_FRAME_SIZE,
      H2_SETTINGS_MAX_HEADER_LIST_SIZE,
    ]
    this.settingValues = [
      toI64(config.headerTableSize),
      toI64(config.maxStreams),
      toI64(config.initialWindowSize),
      toI64(config.maxFrameSize),
      toI64(config.maxHeaderListSize),
    ]
    if (config.enableConnectProtocol) {
      this.settingIds.push(H2_SETTINGS_ENABLE_CONNECT_PROTOCOL)
      this.settingValues.push(toI64(1))
    }
    this.restart()
  }

  /**
   * Why the connection serves nobody: the cap of its config that is out of range.
   *
   * @returns what `http2ConfigFault` found when the connection was made; "" for a config it accepts
   */
  whyRefused(): string {
    return this.fault
  }

  /**
   * Puts the connection back as the constructor left it, for the next peer:
   * every stream closed, both HPACK tables empty, every buffer given back,
   * and the server's SETTINGS owed again. It allocates nothing, which is what
   * lets a carrier reuse one connection per slot (WP34 N9). A pool that
   * refuses a buffer fails the new connection at once with H2_INTERNAL_ERROR,
   * and one made under a config with a bad cap stays refused.
   */
  restart(): void {
    const config: Http2Config = this.config
    // Gives every buffer back and zeroes the cursors over them.
    const taken: boolean = this.giveAll()
    this.drop()
    this.blockEndStream = false
    this.blockError = 0
    this.blockFragments = 0
    for (const s of this.streams) {
      s.id = 0
    }
    this.index.clear()
    this.resets.fill(0)
    this.resetAt = 0
    this.closed.fill(0)
    this.closedAt = 0
    this.decoder.table.resize(H2_ZERO)
    this.decoder.table.resize(HPACK_DEFAULT_TABLE_SIZE)
    this.decoder.settingsLimit = HPACK_DEFAULT_TABLE_SIZE
    this.decoder.owedUpdate = -1
    this.decoder.failed = 0
    this.encoder.table.resize(H2_ZERO)
    this.encoder.table.resize(HPACK_DEFAULT_TABLE_SIZE)
    this.encoder.owedMinimum = -1
    this.state = H2_STATE_PREFACE
    this.lastPeerStream = 0
    this.active = 0
    this.peerInitialWindow = toI64(H2_DEFAULT_WINDOW)
    this.peerMaxFrameSize = H2_DEFAULT_MAX_FRAME
    this.peerMaxHeaderList = -1
    this.settingsAcked = false
    this.sendWindow = toI64(H2_DEFAULT_WINDOW)
    this.recvUnacked = 0
    this.sendBlocked = false
    this.goawaySent = false
    this.goawayReceived = false
    this.inputEnded = false
    this.stream = 0
    this.endStream = false
    this.dataStart = 0
    this.dataLength = 0
    this.errorCode = 0
    this.resetByPeer = false
    this.lastStreamId = 0
    this.sentLast = 0
    this.resetCredit = config.resetBudget
    const big: i64 = toI64(H2_DEFAULT_WINDOW)
    this.localInitialWindow = toI64(config.initialWindowSize) > big ? toI64(config.initialWindowSize) : big
    this.recvWindow = toI64(config.connectionWindowSize)
    if (this.fault.length > 0) {
      // Not through `fail`, which borrows an output for its GOAWAY: no buffer is sized by a bad cap.
      this.state = H2_STATE_FAILED
      this.errorCode = toI64(H2_INTERNAL_ERROR)
      this.prefaceOwed = false
      return
    }
    // A refused buffer ends this connection before its preface: it owes no SETTINGS.
    this.prefaceOwed = taken
    if (!taken) {
      this.fail(H2_INTERNAL_ERROR)
    }
  }

  // ---- The clock ----------------------------------------------------------------

  /**
   * Starts both of the connection's clocks at `now`: the deadline for the
   * peer's acknowledgement of the server's SETTINGS, and the idle one. The
   * connection reads no clock itself; a carrier calls this when it takes the
   * peer, stamps `lastActive` whenever bytes move, and asks `expired`.
   *
   * @param now the current time in `monotonicNanos`, which both timeouts count from
   */
  begin(now: i64): void {
    this.settingsSince = now
    this.lastActive = now
  }

  /** Whether the server's SETTINGS have waited longer than `settingsTimeout` at `now` (`monotonicNanos`). */
  private settingsLate(now: i64): boolean {
    return (
      !this.settingsAcked &&
      http2Since(now, this.settingsSince) > toI64(this.config.settingsTimeout) * toI64(1000000)
    )
  }

  /**
   * Whether the connection has outlived a timeout at `now`: the peer has not
   * acknowledged the server's SETTINGS within `settingsTimeout` of `begin`,
   * or nothing has moved for longer than `idleTimeout`.
   *
   * @param now the current time in `monotonicNanos`
   * @returns true when the carrier should end the connection, after `timeOut` has written its GOAWAY
   */
  expired(now: i64): boolean {
    return (
      this.settingsLate(now) ||
      http2Since(now, this.lastActive) > toI64(this.config.idleTimeout) * toI64(1000000)
    )
  }

  /**
   * The soonest `expired` can answer true at or after now, however the
   * connection moves from here: `lastActive` only grows, and the SETTINGS
   * deadline goes once they are acknowledged.
   *
   * @param now the current time in `monotonicNanos`
   * @returns the earliest `monotonicNanos` instant at which `expired` could answer true
   */
  expiresNoSooner(now: i64): i64 {
    let soonest: i64 = http2After(this.lastActive, this.config.idleTimeout)
    if (!this.settingsAcked) {
      const settings: i64 = http2After(this.settingsSince, this.config.settingsTimeout)
      soonest = settings < soonest ? settings : soonest
    }
    return soonest > now ? soonest : now
  }

  /**
   * Ends a connection `expired` at `now`: the connection fails with GOAWAY
   * SETTINGS_TIMEOUT when the peer never acknowledged the server's SETTINGS
   * in time (§6.5.3), and with GOAWAY NO_ERROR when it was idle. The
   * carrier sends what it can of the output, then closes.
   *
   * @param now the current time in `monotonicNanos`, as `expired` was asked at
   */
  timeOut(now: i64): void {
    if (this.state === H2_STATE_FAILED) {
      return
    }
    this.room()
    this.fail(this.settingsLate(now) ? H2_SETTINGS_TIMEOUT : H2_NO_ERROR)
  }

  // ---- Borrowed buffers ---------------------------------------------------------

  /** The pools the connection borrows from, made at ceiling 1 the first time a bare connection asks. */
  private lender(): Http2Pools {
    const pools: Http2Pools | null = this.pools
    if (pools !== null) {
      return pools
    }
    const own: Http2Pools = new Http2Pools("Http2Connection", this.config, 1)
    this.pools = own
    return own
  }

  /** Borrows `input` unless the connection holds it. Answers `false` when the pool has none to lend. */
  private holdInput(): boolean {
    if (this.input.length === 0) {
      const taken: u8[] | null = this.lender().input.tryTake()
      if (taken === null) {
        return false
      }
      this.input = taken
      this.inputUsed = 0
    }
    return true
  }

  /**
   * Borrows `output` unless the connection holds it, and writes the SETTINGS
   * it owes. With none to lend the connection fails with H2_INTERNAL_ERROR
   * and no GOAWAY, having nowhere to write one.
   */
  private holdOutput(): void {
    if (this.output.length === 0) {
      const taken: u8[] | null = this.lender().output.tryTake()
      if (taken === null) {
        this.prefaceOwed = false
        this.fail(H2_INTERNAL_ERROR)
        return
      }
      this.output = taken
      this.outputUsed = 0
    }
    if (this.prefaceOwed) {
      this.prefaceOwed = false
      this.wrote(http2WriteSettings(this.output, this.outputEnd, this.settingIds, this.settingValues))
      const size: i32 = this.config.connectionWindowSize
      if (size >= 0 && size > H2_DEFAULT_WINDOW) {
        this.wrote(http2WriteWindowUpdate(this.output, this.outputEnd, H2_ZERO, size - H2_DEFAULT_WINDOW))
      }
    }
  }

  /** Borrows `block` unless the connection holds it. Answers `false` when the pool has none to lend. */
  private holdBlock(): boolean {
    if (this.block.length === 0) {
      const taken: u8[] | null = this.lender().block.tryTake()
      if (taken === null) {
        return false
      }
      this.block = taken
      this.blockUsed = 0
    }
    return true
  }

  /**
   * Gives `input` back, zeroing what was written into it; ends the last
   * H2_DATA's window. Answers `false` when the pool refuses it.
   */
  private giveInput(): boolean {
    let taken: boolean = true
    if (this.input.length > 0) {
      taken = this.lender().input.give(this.input, this.inputUsed)
      this.input = this.empty
    }
    this.inputStart = 0
    this.inputEnd = 0
    this.inputUsed = 0
    this.data = this.empty
    this.dataStart = 0
    this.dataLength = 0
    return taken
  }

  /**
   * Gives `output` back, zeroing what was written into it, sent or not.
   * Answers `false` when the pool refuses it.
   */
  private giveOutput(): boolean {
    let taken: boolean = true
    if (this.output.length > 0) {
      taken = this.lender().output.give(this.output, this.outputUsed)
      this.output = this.empty
    }
    this.outputStart = 0
    this.outputEnd = 0
    this.outputUsed = 0
    this.lastDataOn = 0
    return taken
  }

  /** Gives `block` back, zeroing what was gathered into it. Answers `false` when the pool refuses it. */
  private giveBlock(): boolean {
    let taken: boolean = true
    if (this.block.length > 0) {
      taken = this.lender().block.give(this.block, this.blockUsed)
      this.block = this.empty
    }
    this.blockLength = 0
    this.blockUsed = 0
    return taken
  }

  /** Gives back all three buffers, read or sent or not. Answers `false` when a pool refuses one; the others still go back. */
  private giveAll(): boolean {
    const input: boolean = this.giveInput()
    const output: boolean = this.giveOutput()
    return this.giveBlock() && input && output
  }

  /**
   * Gives back every buffer the connection holds and does not need: the
   * input once all of it is read, which ends the last H2_DATA's window; the
   * output once all of it is sent; the header block while none is open. A
   * carrier calls it once the program is done with the last event, so a
   * connection waiting on its peer holds no buffer. A buffer its pool
   * refuses fails the connection with H2_INTERNAL_ERROR.
   */
  rest(): void {
    const input: boolean = this.inputEnd !== this.inputStart || this.giveInput()
    const output: boolean = this.outputEnd !== this.outputStart || this.giveOutput()
    const block: boolean = this.blockStream !== 0 || this.giveBlock()
    if (!input || !output || !block) {
      this.fail(H2_INTERNAL_ERROR)
    }
  }

  /**
   * Ends the connection where it stands, for a carrier that closes it: every
   * buffer is given back, zeroed, with what was unread or unsent, the header
   * blocks kept to repeat are emptied, and the connection answers H2_ERROR
   * until `restart`. `errorCode` is left as it was, unless a pool refuses a
   * buffer of a connection that had not failed, which makes it
   * H2_INTERNAL_ERROR.
   */
  drop(): void {
    // Set here rather than through `fail`, which borrows an output for its GOAWAY.
    if (!this.giveAll() && this.state !== H2_STATE_FAILED) {
      this.errorCode = toI64(H2_INTERNAL_ERROR)
    }
    this.blockStream = 0
    this.headBlock.cut(toU32(0))
    this.trailerBlock.cut(toU32(0))
    this.prefaceOwed = false
    this.state = H2_STATE_FAILED
  }

  // ---- Bytes in and out ---------------------------------------------------------

  /**
   * The room `feed` would find in the input buffer, counting the space its move to the front would free.
   * @returns Bytes `feed` could take now, 0 to `maxFrameSize` plus the 9-byte frame header.
   * @internal Unused: nothing calls it, and tsc's noUnusedLocals refuses a private member nothing reads.
   */
  inputRoom(): i32 {
    // Each term is an i32, so the i64 sum cannot wrap; it is the documented range once taken back to i32.
    const frame: i64 = toI64(this.config.maxFrameSize) + toI64(H2_FRAME_HEADER_SIZE)
    return toI32(http2Minus(frame, toI64(this.inputEnd) - toI64(this.inputStart)))
  }

  /**
   * Takes as much of `buf[off, off + len)` as the input buffer has room for,
   * and answers how much; the rest is the caller's to feed again once `next`
   * has read what is there. Moves the unread bytes to the front of the
   * buffer, which ends the last H2_DATA's window. Once the connection has
   * failed it takes everything and keeps nothing.
   *
   * @param buf the bytes the peer sent; copied, so the caller may reuse it once `feed` answers
   * @param off where they start in `buf`
   * @param len how many there are
   * @returns how many bytes it took, from 0 to `len`: at most the room left in the input buffer, which
   *   holds one frame of `maxFrameSize` and its header; `len` once the connection has failed;
   *   `H2_INVALID`, taking none, when the window does not lie inside `buf`
   */
  feed(buf: u8[], off: i32, len: i32): i32 {
    if (!http2FrameHolds(buf, off, toI64(len))) {
      return H2_INVALID
    }
    if (this.state === H2_STATE_FAILED) {
      return len
    }
    const room: i32 = this.inputTail()
    // `inputTail` fails the connection when it can borrow no input.
    if (this.state === H2_STATE_FAILED) {
      return len
    }
    const n: i32 = len < room ? len : room
    // `inputTail` left `room` bytes free from `inputEnd` and `[off, off + len)` lies inside
    // `buf`, so the copy runs; were either window wrong, nothing would be taken.
    if (!tryCopyBytes(this.input, this.inputEnd, buf, off, n)) {
      return 0
    }
    // `n` is at most the room after `inputEnd` in the input buffer, so the sum stays an i32.
    this.inputEnd = toI32(toI64(this.inputEnd) + toI64(n))
    this.inputUsed = this.inputEnd > this.inputUsed ? this.inputEnd : this.inputUsed
    return n
  }

  /**
   * Moves the unread input to the front of its buffer, which ends the last
   * H2_DATA's window, and answers the room after it: where a carrier may read
   * straight into `input` from `inputEnd`, then `received` what it read. With
   * no buffer to borrow it fails the connection and answers 0.
   * @internal Read by `http2-tls.ts`'s server loop; not for callers.
   */
  inputTail(): i32 {
    if (this.fault.length > 0) {
      return 0
    }
    if (!this.holdInput()) {
      // The GOAWAY goes at the end of the output, so an output must be held for it.
      this.room()
      this.fail(H2_INTERNAL_ERROR)
      return 0
    }
    const end: i32 = http2Compact(this.input, this.inputStart, this.inputEnd)
    this.inputEnd = end
    this.inputStart = 0
    const size: i32 = toI32(this.input.length)
    return end >= 0 && end <= size ? size - end : 0
  }

  /**
   * Takes `n` bytes a carrier read into `input` at `inputEnd`, after `inputTail` gave it the room.
   * Answers `false`, taking none, for `n` below 0 or past that room, which the carrier's read could
   * not have written.
   * @internal Read by `http2-tls.ts`'s server loop; not for callers.
   */
  received(n: i32): boolean {
    const end: i32 = this.inputEnd
    const size: i32 = toI32(this.input.length)
    const room: i32 = end >= 0 && end <= size ? size - end : 0
    if (n < 0 || n > room) {
      return false
    }
    // Both terms are i32s, so the i64 sum is exact; it is at most `size`, so it fits back in an i32.
    const after: i32 = toI32(toI64(end) + toI64(n))
    // A carrier's read wrote them whatever the state, so they are zeroed when the input goes back.
    this.inputUsed = after > this.inputUsed ? after : this.inputUsed
    if (this.state !== H2_STATE_FAILED) {
      this.inputEnd = after
    }
    return true
  }

  /**
   * Marks the first `n` bytes of the output sent; once all of it is, the output goes back to its pool.
   * A pool that refuses it fails the connection with `H2_INTERNAL_ERROR`.
   *
   * @param n how many bytes of `output[outputStart .. outputEnd)` were sent; more than that counts as all
   */
  consume(n: i32): void {
    const start: i32 = this.outputStart
    const end: i32 = this.outputEnd
    // The connection keeps `0 <= outputStart <= outputEnd`, and the i64 sum below cannot wrap.
    const pending: i32 = start >= 0 && end >= 0 ? end - start : 0
    this.outputStart = toI32(toI64(start) + toI64(n < pending ? n : pending))
    if (this.outputStart === this.outputEnd && !this.giveOutput()) {
      this.fail(H2_INTERNAL_ERROR)
    }
  }

  /**
   * Whether the output holds bytes to send; the SETTINGS a fresh connection owes are written first.
   *
   * @returns true when `output[outputStart .. outputEnd)` is not empty
   */
  wantsWrite(): boolean {
    if (this.prefaceOwed) {
      this.holdOutput()
    }
    return this.outputEnd > this.outputStart
  }

  /**
   * Whether the connection is over: everything is sent, and it failed, or no
   * stream is left after a GOAWAY went either way or after the peer's byte
   * stream ended (`endInput`) with nothing of it left unread.
   *
   * @returns true when the carrier may close the connection; false while anything is left to send
   */
  isDone(): boolean {
    if (this.wantsWrite()) {
      return false
    }
    const unread: boolean = this.inputEnd > this.inputStart
    const over: boolean = this.goawaySent || this.goawayReceived || (this.inputEnded && !unread)
    return this.state === H2_STATE_FAILED || (over && this.active === 0)
  }

  /**
   * The peer's byte stream has ended, so nothing more will be fed: once the
   * requests it already sent are answered, the connection is done.
   * @internal Read by `http2-tls.ts`'s server loop; not for callers.
   */
  endInput(): void {
    this.inputEnded = true
  }

  /** The room left at the end of the output, once what was sent is moved out of the way. */
  private room(): i32 {
    this.holdOutput()
    const { outputStart: start, lastDataAt: at } = this
    const end: i32 = http2Compact(this.output, start, this.outputEnd)
    // The last DATA frame moves with the rest, unless some of it has been sent.
    if (start >= 0 && at >= start) {
      this.lastDataAt = at - start
    } else {
      this.lastDataOn = 0
    }
    this.outputEnd = end
    this.outputStart = 0
    const size: i32 = toI32(this.output.length)
    return end >= 0 && end <= size ? size - end : 0
  }

  /** Makes the output ready for a control frame: `false` when none could be borrowed, which fails the connection. */
  private ready(): boolean {
    this.room()
    return this.state !== H2_STATE_FAILED
  }

  /** The room DATA and HEADERS may use: all but the control reserve. */
  private bodyRoom(): i32 {
    const r: i32 = this.room()
    return r >= 0 && r > H2_CONTROL_RESERVE ? r - H2_CONTROL_RESERVE : 0
  }

  /** Appends a frame a writer put at the end of the output, when it fit (`end >= 0`), and answers whether it did. */
  private wrote(end: i32): boolean {
    if (end >= 0) {
      this.lastDataOn = 0
      this.outputEnd = end
      this.outputUsed = end > this.outputUsed ? end : this.outputUsed
    }
    return end >= 0
  }

  // ---- Streams ------------------------------------------------------------------

  /**
   * The slot holding stream `id`, or `null`.
   *
   * @param id the stream identifier
   * @returns the stream's slot, which stays the connection's and holds another stream once this one
   *   closes; `null` when no open stream has that identifier, and for an `id` of 0 or less
   */
  find(id: i32): Http2Stream | null {
    return this.at(this.index.find(id))
  }

  /** The stream of slot `slot`, or `null` for the -1 that says there is none. */
  private at(slot: i32): Http2Stream | null {
    const streams: Http2Stream[] = this.streams
    return slot >= 0 && slot < toI32(streams.length) ? streams[slot] : null
  }

  /** Opens stream `id` in a free slot and answers it; null, opening nothing, when no slot is free. */
  private open(id: i32): Http2Stream | null {
    const slot: i32 = this.index.take(id)
    const s: Http2Stream | null = this.at(slot)
    if (s !== null) {
      s.id = id
      s.slot = slot
      s.sendWindow = this.peerInitialWindow
      s.recvWindow = this.localInitialWindow
      s.recvUnacked = 0
      s.contentLength = -1
      s.received = 0
      s.remoteEnded = false
      s.localEnded = false
      s.responded = false
      s.blocked = false
      s.held = false
      s.owed = 0
      // At most `maxStreams` slots are in use, so the i64 count fits back in an i32.
      this.active = toI32(toI64(this.active) + toI64(1))
    }
    return s
  }

  /** Frees the slot of a stream that is closed. */
  private release(s: Http2Stream): void {
    if (s.id !== 0) {
      this.closedAt = http2Remember(this.closed, this.closedAt, s.id)
      this.index.drop(s.id, s.slot)
      s.id = 0
      this.active = toI32(toI64(this.active) - toI64(1))
    }
  }

  /** The peer ended stream `s`; closes it when the server had too. */
  private remoteEnd(s: Http2Stream): void {
    s.remoteEnded = true
    if (s.localEnded) {
      this.release(s)
    }
  }

  /** The server ended stream `s`; closes it when the peer had too, and credits the reset budget. */
  private localEnd(s: Http2Stream): void {
    s.localEnded = true
    if (this.resetCredit < this.config.resetBudget) {
      this.resetCredit = toI32(toI64(this.resetCredit) + toI64(1))
    }
    if (s.remoteEnded) {
      this.release(s)
    }
  }

  /** Whether the server reset stream `id` recently, so frames still in flight for it are ignored (§5.4.2). */
  private recentlyReset(id: i32): boolean {
    return id > 0 && this.resets.indexOf(id) >= 0
  }

  /**
   * Whether stream `id` is one the connection remembers closing. A HEADERS
   * below the highest identifier on a stream it does not remember was never
   * opened, and is the out-of-order identifier §5.1.1 calls PROTOCOL_ERROR
   * rather than a frame on a closed stream (STREAM_CLOSED, §5.1).
   */
  private recentlyClosed(id: i32): boolean {
    return id > 0 && this.closed.indexOf(id) >= 0
  }

  /**
   * Sends RST_STREAM for `id` with `code`, frees its slot if it has one, and
   * remembers it; answers false, changing nothing, when the frame did not fit.
   */
  private resetStream(id: i32, code: i32): boolean {
    if (!this.wrote(http2WriteRstStream(this.output, this.outputEnd, id, toI64(code)))) {
      return false
    }
    const s: Http2Stream | null = this.find(id)
    if (s !== null) {
      this.release(s)
    }
    this.resetAt = http2Remember(this.resets, this.resetAt, id)
    return true
  }

  /**
   * Charges one stream the peer had reset to the reset budget, whichever side
   * sent the RST_STREAM: a client that cannot send one itself provokes the
   * server into it (MadeYouReset, CVE-2025-8671). Answers H2_NEED_MORE, or
   * once the budget is spent the connection error ENHANCE_YOUR_CALM (§10.5).
   */
  private chargeReset(): i32 {
    // The credit is at most `resetBudget` and falls by one per reset before the connection fails, so the
    // i64 count fits back in an i32.
    this.resetCredit = toI32(toI64(this.resetCredit) - toI64(1))
    return this.resetCredit < 0 ? this.fail(H2_ENHANCE_YOUR_CALM) : H2_NEED_MORE
  }

  /** A stream error the peer caused on `id`, which the program never saw: resets it and charges the budget. */
  private refuseStream(id: i32, code: i32): i32 {
    this.resetStream(id, code)
    return this.chargeReset()
  }

  /** A stream error on `s`: resets it, charges the budget, and answers the H2_RESET that tells the program. */
  private streamError(s: Http2Stream, code: i32): i32 {
    const id: i32 = s.id
    const charged: i32 = this.refuseStream(id, code)
    if (charged !== H2_NEED_MORE) {
      return charged
    }
    this.stream = id
    this.errorCode = toI64(code)
    this.resetByPeer = false
    return H2_RESET
  }

  /**
   * Writes GOAWAY with `code`, naming the last stream the peer had opened when
   * the server's first GOAWAY went: no later one may name a higher stream
   * (§6.8). Answers whether it fit.
   *
   * @param code the error code the GOAWAY carries (`H2_NO_ERROR` for a graceful close)
   * @returns true when the frame was written to the output; false, changing nothing, when it did not fit
   */
  sendGoaway(code: i32): boolean {
    const last: i32 = this.goawaySent ? this.sentLast : this.lastPeerStream
    if (
      !this.wrote(
        http2WriteGoaway(this.output, this.outputEnd, last, toI64(code), this.empty, H2_ZERO, H2_ZERO)
      )
    ) {
      return false
    }
    this.goawaySent = true
    this.sentLast = last
    return true
  }

  /** A connection error: queues GOAWAY with `code` and answers H2_ERROR. */
  private fail(code: i32): i32 {
    if (this.state !== H2_STATE_FAILED) {
      this.state = H2_STATE_FAILED
      this.errorCode = toI64(code)
      this.sendGoaway(code)
      this.inputStart = 0
      this.inputEnd = 0
      this.blockStream = 0
    }
    return H2_ERROR
  }

  /**
   * Hands `n` received bytes back to the connection's window, and to `s`'s
   * when it is still open for receiving, with a WINDOW_UPDATE once half a
   * window is owed.
   */
  private credit(s: Http2Stream | null, n: i32): void {
    this.recvUnacked = http2Plus(this.recvUnacked, toI64(n))
    const half: i64 = toI64(this.config.connectionWindowSize / 2)
    if (this.recvUnacked > toI64(0) && this.recvUnacked >= half) {
      const inc: i32 = toI32(this.recvUnacked)
      this.wrote(http2WriteWindowUpdate(this.output, this.outputEnd, H2_ZERO, inc))
      this.recvWindow = http2Plus(this.recvWindow, this.recvUnacked)
      this.recvUnacked = 0
    }
    if (s !== null) {
      this.creditStream(s, n)
    }
  }

  /**
   * Hands `n` bytes back to `s`'s window when it is still open for
   * receiving, with a WINDOW_UPDATE once half a window is owed. Answers
   * false when that frame did not fit, and the bytes stay owed.
   */
  private creditStream(s: Http2Stream, n: i32): boolean {
    if (s.remoteEnded) {
      return true
    }
    // Below half a window owed plus one frame's bytes: the i64 sum fits back in an i32.
    s.recvUnacked = toI32(toI64(s.recvUnacked) + toI64(n))
    if (s.recvUnacked > 0 && s.recvUnacked >= this.config.initialWindowSize / 2) {
      if (!this.wrote(http2WriteWindowUpdate(this.output, this.outputEnd, s.id, s.recvUnacked))) {
        this.owing = true
        return false
      }
      s.recvWindow = http2Plus(s.recvWindow, toI64(s.recvUnacked))
      s.recvUnacked = 0
    }
    return true
  }

  /** Sends the WINDOW_UPDATEs `consumeBody` owed when the output had no room for them. */
  private settleOwed(): void {
    this.owing = false
    for (const s of this.streams) {
      if (s.id !== 0 && s.held) {
        this.creditStream(s, toI32(0))
      }
    }
  }

  /**
   * Sends the WINDOW_UPDATEs `consumeBody` owed when the output had no room
   * for them, for a caller that has just drained the output and may call
   * `next` only once the peer sends more, which a peer at a closed window
   * never does.
   *
   * @returns whether any were owed, so the output may have grown
   */
  settleCredit(): boolean {
    if (!this.owing || this.state === H2_STATE_FAILED || this.room() < H2_CONTROL_RESERVE) {
      return false
    }
    this.settleOwed()
    return true
  }

  // ---- Reading ------------------------------------------------------------------

  /**
   * Reads frames until one is an event for the program, and answers it.
   *
   * @returns `H2_REQUEST`, `H2_DATA`, `H2_TRAILERS`, `H2_RESET`, `H2_WINDOW` or `H2_GOAWAY`, with the
   *   fields the module comment names for each; `H2_NEED_MORE` when the fed bytes hold no whole frame
   *   (or preface) or the output lacks room for what reading one may make the connection send;
   *   `H2_ERROR` once the connection has failed, now or before
   */
  next(): i32 {
    while (true) {
      if (this.state === H2_STATE_FAILED) {
        return H2_ERROR
      }
      if (this.room() < H2_CONTROL_RESERVE) {
        // Either a held output is full, or none could be borrowed and the connection has failed.
        return this.state === H2_STATE_FAILED ? H2_ERROR : H2_NEED_MORE
      }
      if (this.owing) {
        this.settleOwed()
      }
      const start: i32 = this.inputStart
      const end: i32 = this.inputEnd
      // The connection keeps `0 <= inputStart <= inputEnd`.
      const available: i32 = start >= 0 && end >= 0 ? end - start : 0
      if (this.state === H2_STATE_PREFACE) {
        if (available < H2_PREFACE_SIZE) {
          return H2_NEED_MORE
        }
        if (!http2IsPreface(this.input, this.inputStart)) {
          return this.fail(H2_PROTOCOL_ERROR)
        }
        // The preface lies inside `[inputStart, inputEnd)`, so the i64 sum fits back in an i32.
        this.inputStart = toI32(toI64(start) + toI64(H2_PREFACE_SIZE))
        this.state = H2_STATE_SETTINGS
        continue
      }
      const f: Http2Frame = this.frame
      if (!http2ReadHeader(f, this.input, this.inputStart, available)) {
        return H2_NEED_MORE
      }
      if (f.length > this.config.maxFrameSize) {
        return this.fail(H2_FRAME_SIZE_ERROR)
      }
      const frameSize: i64 = toI64(H2_FRAME_HEADER_SIZE) + toI64(f.length)
      if (toI64(available) < frameSize) {
        return H2_NEED_MORE
      }
      const error: i32 = http2ParseFrame(f, this.input, this.inputStart, this.config.maxFrameSize)
      // The frame lies inside `[inputStart, inputEnd)`, so the i64 sum fits back in an i32.
      this.inputStart = toI32(toI64(start) + toI64(toI32(frameSize)))
      if (error !== H2_NO_ERROR) {
        return this.fail(error)
      }
      const event: i32 = this.handleFrame(f)
      if (event !== H2_NEED_MORE) {
        return event
      }
    }
  }

  /** One frame that parsed: the rules no single frame type owns, then the type's own. */
  private handleFrame(f: Http2Frame): i32 {
    if (this.blockStream !== 0 && (f.type !== H2_FRAME_CONTINUATION || f.streamId !== this.blockStream)) {
      return this.fail(H2_PROTOCOL_ERROR)
    }
    if (this.state === H2_STATE_SETTINGS) {
      if (f.type !== H2_FRAME_SETTINGS || f.has(H2_FLAG_ACK)) {
        return this.fail(H2_PROTOCOL_ERROR)
      }
      this.state = H2_STATE_OPEN
    }
    switch (f.type) {
      case H2_FRAME_DATA:
        return this.handleData(f)
      case H2_FRAME_HEADERS:
        return this.handleHeaders(f)
      case H2_FRAME_PRIORITY:
        return this.handlePriority(f)
      case H2_FRAME_RST_STREAM:
        return this.handleRstStream(f)
      case H2_FRAME_SETTINGS:
        return this.handleSettings(f)
      case H2_FRAME_PUSH_PROMISE:
        return this.fail(H2_PROTOCOL_ERROR)
      case H2_FRAME_PING:
        if (!f.has(H2_FLAG_ACK)) {
          this.wrote(http2WritePing(this.output, this.outputEnd, this.input, f.contentStart, true))
        }
        return H2_NEED_MORE
      case H2_FRAME_GOAWAY:
        this.goawayReceived = true
        this.lastStreamId = f.lastStreamId
        this.errorCode = f.errorCode
        return H2_GOAWAY
      case H2_FRAME_WINDOW_UPDATE:
        return this.handleWindowUpdate(f)
      case H2_FRAME_CONTINUATION:
        return this.handleContinuation(f)
      default:
        return H2_NEED_MORE
    }
  }

  /** Whether `id` names an idle stream: one the peer has not opened yet. */
  private isIdle(id: i32): boolean {
    // An even identifier is the server's to open (§5.1.1), and this server
    // opens none, so every even stream is idle for as long as it lives.
    return id % 2 === 0 || id > this.lastPeerStream
  }

  /**
   * Whether frames on stream `id`, which has no slot, are dropped without a
   * word: the server reset it and these were in flight (§5.4.2), or it was
   * opened after the server's GOAWAY and so never opened at all (§6.8).
   */
  private discarded(id: i32): boolean {
    return this.recentlyReset(id) || (this.goawaySent && id > this.sentLast)
  }

  /** DATA (§6.1): flow control first, on the whole payload, then the stream's state. */
  private handleData(f: Http2Frame): i32 {
    const id: i32 = f.streamId
    const size: i32 = f.length
    const s: Http2Stream | null = this.find(id)
    if (s === null && this.isIdle(id)) {
      return this.fail(H2_PROTOCOL_ERROR)
    }
    if (toI64(size) > this.recvWindow) {
      return this.fail(H2_FLOW_CONTROL_ERROR)
    }
    this.recvWindow = http2Minus(this.recvWindow, toI64(size))
    if (s === null) {
      this.credit(null, size)
      return this.discarded(id) ? H2_NEED_MORE : this.refuseStream(id, H2_STREAM_CLOSED)
    }
    const end: boolean = f.has(H2_FLAG_END_STREAM)
    // A count of body bytes: 2^63 of them cannot arrive, so `http2Plus` gives the exact sum.
    const received: i64 = http2Plus(s.received, toI64(f.contentLength))
    const declared: boolean = s.contentLength >= toI64(0)
    let error: i32 = H2_NO_ERROR
    if (s.remoteEnded) {
      error = H2_STREAM_CLOSED
    } else if (toI64(size) > s.recvWindow) {
      error = H2_FLOW_CONTROL_ERROR
    } else if (declared && (received > s.contentLength || (end && received !== s.contentLength))) {
      error = H2_PROTOCOL_ERROR
    }
    if (error !== H2_NO_ERROR) {
      this.credit(null, size)
      return this.streamError(s, error)
    }
    s.recvWindow = http2Minus(s.recvWindow, toI64(size))
    s.received = received
    if (s.held && !end) {
      // The connection takes the whole frame back on arrival, as for every
      // stream; the stream only its padding, its body waiting for `consumeBody`.
      this.credit(null, size)
      // The body lies inside the frame, so both i64 figures fit back in an i32: the padding, and what the
      // stream owes, which its window bounds.
      this.creditStream(s, toI32(toI64(size) - toI64(f.contentLength)))
      s.owed = toI32(toI64(s.owed) + toI64(f.contentLength))
    } else {
      this.credit(end ? null : s, size)
    }
    this.stream = id
    this.endStream = end
    this.data = this.input
    this.dataStart = f.contentStart
    this.dataLength = f.contentLength
    if (end) {
      this.remoteEnd(s)
    } else if (f.contentLength === 0) {
      return H2_NEED_MORE
    }
    return H2_DATA
  }

  /** Appends a fragment of a header block; a block past `maxHeaderBlock` or `H2_MAX_FRAGMENTS` ends the connection. */
  private gather(f: Http2Frame): boolean {
    if (!this.holdBlock()) {
      this.fail(H2_INTERNAL_ERROR)
      return false
    }
    // Past H2_MAX_FRAGMENTS the connection fails just below, so the i64 count fits back in an i32.
    this.blockFragments = toI32(toI64(this.blockFragments) + toI64(1))
    const size: i32 = toI32(this.block.length)
    const start: i32 = this.blockLength
    const n: i32 = f.contentLength
    if (this.blockFragments > H2_MAX_FRAGMENTS || start < 0 || start > size || n > size - start) {
      return false
    }
    // The fragment fits after `blockLength` by the test above, and the frame's content lies inside the input.
    if (!tryCopyBytes(this.block, start, this.input, f.contentStart, n)) {
      return false
    }
    // `start + n <= size` by the test above, so the sum stays an i32.
    const to: i32 = toI32(toI64(start) + toI64(n))
    this.blockLength = to
    this.blockUsed = to > this.blockUsed ? to : this.blockUsed
    return true
  }

  /** HEADERS (§6.2): starts a header block, and ends it when END_HEADERS says so. */
  private handleHeaders(f: Http2Frame): i32 {
    this.blockStream = f.streamId
    this.blockEndStream = f.has(H2_FLAG_END_STREAM)
    this.blockError = f.streamError
    this.blockLength = 0
    this.blockFragments = 0
    return this.handleContinuation(f)
  }

  /** CONTINUATION (§6.10): only inside a header block, which `handleFrame` has checked it continues. */
  private handleContinuation(f: Http2Frame): i32 {
    if (this.blockStream === 0) {
      return this.fail(H2_PROTOCOL_ERROR)
    }
    if (!this.gather(f)) {
      return this.fail(H2_ENHANCE_YOUR_CALM)
    }
    return f.has(H2_FLAG_END_HEADERS) ? this.endBlock() : H2_NEED_MORE
  }

  /**
   * A whole header block: decoded first, whatever becomes of its stream,
   * because the decoder's table must stay in step with the peer's encoder
   * (§4.3); then a new stream's request, or an open stream's trailers.
   */
  private endBlock(): i32 {
    const id: i32 = this.blockStream
    this.blockStream = 0
    // The decoder takes back the arrays the last request's fields point into,
    // so those fields go first: a stale read finds nothing, never this block's octets.
    this.fields.clear()
    const decoded: i32 = this.decoder.decode(this.block, H2_ZERO, this.blockLength)
    // The decoder copied every field out, so the block goes back before the request is read.
    if (!this.giveBlock()) {
      return this.fail(H2_INTERNAL_ERROR)
    }
    if (decoded < 0) {
      // A block past the decoder's copy budget is valid HPACK used as a lever, not a broken one (§10.5).
      return this.fail(decoded === HPACK_ERR_COPY_BUDGET ? H2_ENHANCE_YOUR_CALM : H2_COMPRESSION_ERROR)
    }
    const s: Http2Stream | null = this.find(id)
    if (s !== null) {
      return this.trailers(s, decoded)
    }
    if (!this.isIdle(id)) {
      if (this.discarded(id)) {
        return H2_NEED_MORE
      }
      return this.fail(this.recentlyClosed(id) ? H2_STREAM_CLOSED : H2_PROTOCOL_ERROR)
    }
    if (id % 2 === 0) {
      return this.fail(H2_PROTOCOL_ERROR)
    }
    this.lastPeerStream = id
    if (this.goawaySent) {
      return H2_NEED_MORE
    }
    if (this.blockError !== 0) {
      return this.refuseStream(id, this.blockError)
    }
    if (decoded === HPACK_LIST_TOO_LARGE) {
      this.tooLarge(id)
      return this.chargeReset()
    }
    if (this.active >= this.config.maxStreams) {
      return this.refuseStream(id, H2_REFUSED_STREAM)
    }
    const shape: i32 = this.fields.readRequest(
      this.decoder.names,
      this.decoder.values,
      this.config.enableConnectProtocol
    )
    if (shape !== HTTP_FIELDS_OK || (this.blockEndStream && this.fields.contentLength > toI64(0))) {
      return this.refuseStream(id, H2_PROTOCOL_ERROR)
    }
    const opened: Http2Stream | null = this.open(id)
    if (opened === null) {
      return this.refuseStream(id, H2_REFUSED_STREAM)
    }
    opened.contentLength = this.fields.contentLength
    this.stream = id
    this.endStream = this.blockEndStream
    if (this.blockEndStream) {
      this.remoteEnd(opened)
    }
    return H2_REQUEST
  }

  /** A header block on an open stream: trailers, which must end it (§8.1). */
  private trailers(s: Http2Stream, decoded: i32): i32 {
    if (s.remoteEnded) {
      return this.streamError(s, H2_STREAM_CLOSED)
    }
    if (this.blockError !== 0) {
      return this.streamError(s, this.blockError)
    }
    if (
      !this.blockEndStream ||
      decoded === HPACK_LIST_TOO_LARGE ||
      this.fields.readTrailers(this.decoder.names, this.decoder.values) !== HTTP_FIELDS_OK ||
      (s.contentLength >= toI64(0) && s.received !== s.contentLength)
    ) {
      return this.streamError(s, H2_PROTOCOL_ERROR)
    }
    this.stream = s.id
    this.endStream = true
    this.remoteEnd(s)
    return H2_TRAILERS
  }

  /**
   * A request whose header list passed `maxHeaderListSize`: a 431 with
   * END_STREAM, then a RST_STREAM with NO_ERROR when the peer is still
   * sending (§8.1), so the stream never reaches the program.
   */
  private tooLarge(id: i32): void {
    // The control reserve holds this with its date: under fifty bytes.
    const head: HpackRepeat = this.headBlock
    const withDate: boolean = toI32(this.date.length) > 0
    const same: u32 = this.repeated(head, H2_STATUS_TOO_LARGE, withDate, this.noFields, this.noFields)
    this.encodeBlock(head, same, H2_STATUS_TOO_LARGE, withDate, this.noFields, this.noFields)
    const n: i32 = toI32(head.block.length)
    this.wrote(
      http2WriteHeaders(
        this.output,
        this.outputEnd,
        id,
        head.block,
        H2_ZERO,
        n,
        H2_FLAG_END_STREAM | H2_FLAG_END_HEADERS,
        H2_NO_PAD
      )
    )
    if (!this.blockEndStream) {
      this.resetStream(id, H2_NO_ERROR)
    }
  }

  /**
   * How many leading fields of the block `encodeBlock` would make from the
   * same arguments are the ones `kept` holds. It changes nothing the block
   * depends on, so a caller may still decide not to send. A block that owes a
   * table size update repeats nothing: the update goes before its first field.
   * `statusValue` spells `status` afterwards, for `encodeBlock` to encode.
   */
  private repeated(kept: HpackRepeat, status: i32, withDate: boolean, names: u8[][], values: u8[][]): u32 {
    let same: u32 = 0
    if (status > 0) {
      this.spellStatus(status)
    }
    if (this.encoder.owedMinimum >= 0) {
      return same
    }
    if (status > 0) {
      if (!kept.holds(same, this.statusName, this.statusValue)) {
        return same
      }
      same += 1
    }
    if (withDate) {
      if (!kept.holds(same, this.dateName, this.date)) {
        return same
      }
      same += 1
    }
    for (let k: i32 = 0; k < toI32(names.length) && k < toI32(values.length); k++) {
      if (!kept.holds(same, names[k], values[k])) {
        return same
      }
      same += 1
    }
    return same
  }

  /**
   * Makes `kept.block` the block of `:status`, or nothing for 0 (trailers),
   * then `date` when `withDate`, then `names`/`values`, encoding only what
   * follows the first `same` fields, which `repeated` found there already, just
   * before, from the same arguments.
   * Every field is a literal without indexing or one the static table holds,
   * so the dynamic table never moves and a field's bytes are the same in any
   * block. A sensitive field (`httpFieldSensitive`) ends what is kept.
   */
  private encodeBlock(
    kept: HpackRepeat,
    same: u32,
    status: i32,
    withDate: boolean,
    names: u8[][],
    values: u8[][]
  ): void {
    const owed: boolean = this.encoder.owedMinimum >= 0
    kept.cut(same)
    let at: u32 = 0
    if (status > 0) {
      if (at >= same) {
        this.encoder.encodeField(kept.block, this.statusName, this.statusValue, HPACK_INDEX_WITHOUT, false)
        kept.keep(this.statusName, this.statusValue)
      }
      at += 1
    }
    if (withDate) {
      if (at >= same) {
        this.encodeOne(kept, this.dateName, this.date)
      }
      at += 1
    }
    for (let k: i32 = 0; k < toI32(names.length) && k < toI32(values.length); k++) {
      if (at >= same) {
        this.encodeOne(kept, names[k], values[k])
      }
      at += 1
    }
    if (owed) {
      // The first field's bytes hold the size update, which only this block sends.
      kept.forget()
    }
  }

  /** Encodes one field onto `kept.block`, and keeps it unless it is sensitive. */
  private encodeOne(kept: HpackRepeat, name: u8[], value: u8[]): void {
    // One choice covers the name and the value, so Huffman is taken only
    // when it shortens the value and does not lengthen the name: neither
    // string is then longer than `sendHead`'s bound counted it.
    const huffman: boolean =
      hpackHuffmanLength(this.encoder.huffman, value, H2_ZERO, toI32(value.length)) < toI32(value.length) &&
      hpackHuffmanLength(this.encoder.huffman, name, H2_ZERO, toI32(name.length)) <= toI32(name.length)
    if (httpFieldSensitive(name)) {
      kept.stop()
      this.encoder.encodeField(kept.block, name, value, HPACK_INDEX_NEVER, huffman)
    } else {
      this.encoder.encodeField(kept.block, name, value, HPACK_INDEX_WITHOUT, huffman)
      kept.keep(name, value)
    }
  }

  /** Writes `status`, 100 to 999, into `statusValue`. */
  private spellStatus(status: i32): void {
    // `statusValue` is made with three digits and never resized.
    const digits: u8[] = this.statusValue
    if (status > 0 && toI32(digits.length) >= 3) {
      digits[0] = toU8(status / 100 + H2_DIGIT_ZERO)
      digits[1] = toU8(((status / 10) % 10) + H2_DIGIT_ZERO)
      digits[2] = toU8((status % 10) + H2_DIGIT_ZERO)
    }
  }

  /** PRIORITY (§6.3): checked and otherwise ignored, and it opens nothing. */
  private handlePriority(f: Http2Frame): i32 {
    if (f.streamError === 0) {
      return H2_NEED_MORE
    }
    const s: Http2Stream | null = this.find(f.streamId)
    if (s !== null) {
      return this.streamError(s, f.streamError)
    }
    return this.refuseStream(f.streamId, f.streamError)
  }

  /** RST_STREAM (§6.4): the stream is closed; on an idle one it is a connection error. */
  private handleRstStream(f: Http2Frame): i32 {
    if (this.isIdle(f.streamId)) {
      return this.fail(H2_PROTOCOL_ERROR)
    }
    const s: Http2Stream | null = this.find(f.streamId)
    if (s === null) {
      return H2_NEED_MORE
    }
    this.release(s)
    const charged: i32 = this.chargeReset()
    if (charged !== H2_NEED_MORE) {
      return charged
    }
    this.stream = f.streamId
    this.errorCode = f.errorCode
    this.resetByPeer = true
    return H2_RESET
  }

  /**
   * SETTINGS (§6.5): the peer's acknowledgement puts the server's own
   * settings in force; anything else is the peer's, each value checked, then
   * acknowledged. A new SETTINGS_INITIAL_WINDOW_SIZE moves every stream's send
   * window by the difference (§6.9.2), and opening one answers H2_WINDOW.
   */
  private handleSettings(f: Http2Frame): i32 {
    if (f.has(H2_FLAG_ACK)) {
      if (!this.settingsAcked) {
        this.settingsAcked = true
        this.decoder.setSettingsLimit(this.config.headerTableSize)
        const delta: i64 = http2Minus(toI64(this.config.initialWindowSize), this.localInitialWindow)
        this.localInitialWindow = toI64(this.config.initialWindowSize)
        for (const s of this.streams) {
          if (s.id !== 0) {
            s.recvWindow = http2Plus(s.recvWindow, delta)
          }
        }
      }
      return H2_NEED_MORE
    }
    let opened: boolean = false
    // INITIAL_WINDOW_SIZE moves every stream's window, so the streams are
    // walked once, after every entry has been checked: a walk per entry let
    // one frame of 2,730 of them cost 2,730 walks (H2-5). The windows end at
    // the frame's last value, as they would entry by entry, and since every
    // window moves by the same amount, one passes 2^31 - 1 at some entry
    // (§6.9.2, the entries taken in order, §6.5.3) exactly when it would at
    // the frame's largest value.
    let window: i64 = this.peerInitialWindow
    let highest: i64 = this.peerInitialWindow
    const n: i32 = http2SettingCount(f)
    for (let k: i32 = 0; k < n; k++) {
      const id: i32 = http2SettingId(f, this.input, k)
      const value: i64 = http2SettingValue(f, this.input, k)
      const error: i32 = http2SettingError(id, value)
      if (error !== H2_NO_ERROR) {
        // An earlier entry that took a window past 2^31 - 1 was the first error.
        return this.fail(this.windowPassesMax(highest) ? H2_FLOW_CONTROL_ERROR : error)
      }
      if (id === H2_SETTINGS_HEADER_TABLE_SIZE) {
        const size: i32 = toI32(Math.min(value, toI64(HPACK_DEFAULT_TABLE_SIZE)))
        if (size !== this.encoder.table.maxSize) {
          this.encoder.setMaxTableSize(size)
        }
      } else if (id === H2_SETTINGS_INITIAL_WINDOW_SIZE) {
        window = value
        if (value > highest) {
          highest = value
        }
      } else if (id === H2_SETTINGS_MAX_FRAME_SIZE) {
        this.peerMaxFrameSize = toI32(value)
      } else if (id === H2_SETTINGS_MAX_HEADER_LIST_SIZE) {
        this.peerMaxHeaderList = value
      }
    }
    if (this.windowPassesMax(highest)) {
      return this.fail(H2_FLOW_CONTROL_ERROR)
    }
    if (window !== this.peerInitialWindow) {
      const delta: i64 = http2Minus(window, this.peerInitialWindow)
      this.peerInitialWindow = window
      for (const s of this.streams) {
        if (s.id !== 0) {
          s.sendWindow = http2Plus(s.sendWindow, delta)
          if (delta > toI64(0) && s.blocked) {
            s.blocked = false
            opened = true
          }
        }
      }
    }
    this.wrote(http2WriteSettingsAck(this.output, this.outputEnd))
    if (opened) {
      this.stream = 0
      return H2_WINDOW
    }
    return H2_NEED_MORE
  }

  /**
   * Whether SETTINGS_INITIAL_WINDOW_SIZE at `initial` would take an open
   * stream's send window past 2^31 - 1, the connection error of §6.9.2.
   */
  private windowPassesMax(initial: i64): boolean {
    if (initial <= this.peerInitialWindow) {
      return false
    }
    const delta: i64 = http2Minus(initial, this.peerInitialWindow)
    for (const s of this.streams) {
      if (s.id !== 0 && http2Plus(s.sendWindow, delta) > toI64(H2_MAX_WINDOW)) {
        return true
      }
    }
    return false
  }

  /** WINDOW_UPDATE (§6.9): a send window grows, and a write it held back may go on. */
  private handleWindowUpdate(f: Http2Frame): i32 {
    const inc: i64 = toI64(f.increment)
    if (f.streamId === 0) {
      this.sendWindow = http2Plus(this.sendWindow, inc)
      if (this.sendWindow > toI64(H2_MAX_WINDOW)) {
        return this.fail(H2_FLOW_CONTROL_ERROR)
      }
      if (this.sendBlocked) {
        this.sendBlocked = false
        this.stream = 0
        return H2_WINDOW
      }
      return H2_NEED_MORE
    }
    const s: Http2Stream | null = this.find(f.streamId)
    if (s === null) {
      return this.isIdle(f.streamId) ? this.fail(H2_PROTOCOL_ERROR) : H2_NEED_MORE
    }
    if (f.streamError !== 0) {
      return this.streamError(s, f.streamError)
    }
    s.sendWindow = http2Plus(s.sendWindow, inc)
    if (s.sendWindow > toI64(H2_MAX_WINDOW)) {
      return this.streamError(s, H2_FLOW_CONTROL_ERROR)
    }
    if (s.blocked) {
      s.blocked = false
      this.stream = s.id
      return H2_WINDOW
    }
    return H2_NEED_MORE
  }

  // ---- Writing ------------------------------------------------------------------

  /** The stream the program may still send on, or `null`. */
  private writable(id: i32): Http2Stream | null {
    if (this.state === H2_STATE_FAILED) {
      return null
    }
    const s: Http2Stream | null = this.find(id)
    return s !== null && !s.localEnded ? s : null
  }

  /**
   * Encodes `:status` and `names`/`values` and sends the block as HEADERS and
   * as many CONTINUATION frames as the peer's SETTINGS_MAX_FRAME_SIZE needs,
   * with END_STREAM when `endStream`; a `status` of 0 sends no `:status`.
   * Answers 0, `H2_INVALID` for fields `httpFieldsCheckOutgoing` refuses or
   * a block the output could never hold, or `H2_AGAIN` when the output has
   * no room for it yet.
   * Nothing is encoded until it is sure to be sent, so the HPACK state never
   * moves for a block that was not.
   */
  private sendHead(s: Http2Stream, status: i32, names: u8[][], values: u8[][], endStream: boolean): i32 {
    // The server's `date` goes on a final response unless the program sent
    // its own, so a response never carries two.
    const withDate: boolean = status >= 200 && toI32(this.date.length) > 0 && !http2NamesHoldDate(names)
    const kept: HpackRepeat = status > 0 ? this.headBlock : this.trailerBlock
    const same: u32 = this.repeated(kept, status, withDate, names, values)
    // The check reads nothing but the fields, so ones that all match a block already sent pass it again.
    const lead: u64 = toU64(status > 0 ? 1 : 0) + toU64(withDate ? 1 : 0)
    const checked: boolean =
      toI32(names.length) === toI32(values.length) && toU64(same) === lead + toU64(toI64(names.length))
    if (!checked && httpFieldsCheckOutgoing(names, values) !== HTTP_FIELDS_OK) {
      return H2_INVALID
    }
    // A literal costs its strings and at most eleven bytes of prefixes; two
    // table size updates and `:status` are inside the forty-eight on top.
    // The bound is unsigned: it counts bytes the program holds, far below 2^64, so it cannot wrap.
    let bound: u64 = toU64(48)
    for (let k: i32 = 0; k < toI32(names.length) && k < toI32(values.length); k++) {
      bound = bound + toU64(toI64(names[k].length)) + toU64(toI64(values[k].length)) + toU64(11)
    }
    if (withDate) {
      bound = bound + toU64(toI64(this.dateName.length)) + toU64(toI64(this.date.length)) + toU64(11)
    }
    // SETTINGS_MAX_FRAME_SIZE is at least 16,384 from the default and every value the peer may send.
    const most: i32 = this.peerMaxFrameSize
    const divisor: u64 = toU64(toI64(most))
    if (most <= 0 || divisor === toU64(0)) {
      return H2_INVALID
    }
    const frames: u64 = bound / divisor + toU64(1)
    const need: u64 = bound + frames * toU64(H2_FRAME_HEADER_SIZE)
    const body: i32 = this.bodyRoom()
    if (this.state === H2_STATE_FAILED) {
      return H2_CLOSED
    }
    if (need > toU64(toI64(body))) {
      return toU64(toI64(this.output.length)) < need + toU64(H2_CONTROL_RESERVE) ? H2_INVALID : H2_AGAIN
    }
    this.encodeBlock(kept, same, status, withDate, names, values)
    const block: u8[] = kept.block
    const total: i32 = toI32(block.length)
    let at: i32 = 0
    let first: boolean = true
    while (first || at < total) {
      // `at` starts at 0 and moves by `chunk`, never past `total`.
      const left: i32 = at >= 0 && total >= 0 ? total - at : 0
      const chunk: i32 = left < most ? left : most
      const end: i32 = toI32(toI64(at) + toI64(chunk))
      const last: boolean = end >= total
      const flags: i32 =
        (last ? H2_FLAG_END_HEADERS : H2_ZERO) | (first && endStream ? H2_FLAG_END_STREAM : H2_ZERO)
      this.wrote(
        first
          ? http2WriteHeaders(this.output, this.outputEnd, s.id, block, at, chunk, flags, H2_NO_PAD)
          : http2WriteContinuation(this.output, this.outputEnd, s.id, block, at, chunk, flags)
      )
      at = end
      first = false
    }
    if (endStream) {
      this.localEnd(s)
    }
    return 0
  }

  /**
   * Answers stream `id` with `status` and the fields `names[k]`: `values[k]`,
   * lowercase and none of them connection-specific; END_STREAM when
   * `endStream`. A 1xx status but 101 may come before the final one and may
   * not end the stream. The block is encoded into the output before it answers.
   *
   * @param id the stream to answer
   * @param status the status code, 100 to 599 but not 101
   * @param names the field names, lowercase; `:status` goes before them, and on a final response the
   *   connection's `date` unless one of them is `date`
   * @param values the value for each name, at the same index
   * @param endStream whether the response has no body, which a 1xx may not ask
   * @returns 0 when the head is in the output; `H2_CLOSED` when the stream has no slot, the server has
   *   ended it, or the connection has failed; `H2_INVALID` for a status out of range or 101, a second
   *   final response, a 1xx with `endStream`, fields `httpFieldsCheckOutgoing` refuses (names and values
   *   of different lengths among them), or a head too large for the output buffer even when empty;
   *   `H2_AGAIN` when the output has no room for it yet, nothing sent
   */
  respond(id: i32, status: i32, names: u8[][], values: u8[][], endStream: boolean): i32 {
    const s: Http2Stream | null = this.writable(id)
    if (s === null) {
      return H2_CLOSED
    }
    const interim: boolean = status >= 100 && status < 200
    // 101 switches protocols, which HTTP/2 does not do (§8.6).
    if (status < 100 || status > 599 || status === 101 || s.responded || (interim && endStream)) {
      return H2_INVALID
    }
    const result: i32 = this.sendHead(s, status, names, values, endStream)
    if (result === 0 && !interim) {
      s.responded = true
    }
    return result
  }

  /**
   * Ends stream `id` with a trailer section, after its response head (§8.1). The block carries no
   * `:status` and no `date`, and is encoded into the output before it answers.
   *
   * @param id the stream to end
   * @param names the trailer field names, lowercase
   * @param values the value for each name, at the same index
   * @returns 0 when the trailers are in the output and the stream is ended; `H2_CLOSED` when the stream
   *   has no slot, the server has ended it, or the connection has failed; `H2_INVALID` before a final
   *   response head, for fields `httpFieldsCheckOutgoing` refuses (names and values of different
   *   lengths among them), or a block too large for the output buffer even when empty; `H2_AGAIN` when
   *   the output has no room for it yet, nothing sent
   */
  writeTrailers(id: i32, names: u8[][], values: u8[][]): i32 {
    const s: Http2Stream | null = this.writable(id)
    if (s === null) {
      return H2_CLOSED
    }
    if (!s.responded) {
      return H2_INVALID
    }
    return this.sendHead(s, H2_ZERO, names, values, true)
  }

  /**
   * Sends as much of `buf[off, off + len)` on stream `id` as the stream's
   * window, the connection's window, and the output allow, in frames no
   * larger than the peer's SETTINGS_MAX_FRAME_SIZE, and answers how much.
   * END_STREAM goes on the last frame when `endStream` and every byte was
   * taken. `len` 0 with `endStream` ends the stream: on its last DATA frame
   * while that is the newest frame in the output and unsent, and otherwise
   * with an empty DATA frame.
   * Answers `H2_AGAIN` when nothing could be taken — after H2_WINDOW for the
   * stream or the connection, or once the output has drained, it may be
   * tried again — and `H2_CLOSED` for a stream with no final response head
   * or that has ended.
   *
   * @param id the stream to send on
   * @param buf the body bytes; copied into the output, so the caller may reuse it once this answers
   * @param off where they start in `buf`
   * @param len how many to send
   * @param endStream whether these bytes end the body
   * @returns how many bytes were taken, from 0 to `len` (0 only when `len` is 0); `H2_AGAIN` when `len`
   *   is above 0 and none were taken, or when `len` is 0 with `endStream` and the empty DATA does not fit
   *   yet; `H2_CLOSED` for a stream with no slot, no final response head, or that the server has ended,
   *   and once the connection has failed; `H2_INVALID`, sending nothing, when the window does not lie
   *   inside `buf`
   */
  writeData(id: i32, buf: u8[], off: i32, len: i32, endStream: boolean): i32 {
    if (!http2FrameHolds(buf, off, toI64(len))) {
      return H2_INVALID
    }
    const s: Http2Stream | null = this.writable(id)
    if (s === null || !s.responded) {
      return H2_CLOSED
    }
    let sent: i32 = 0
    while (sent < len) {
      const body: i32 = this.bodyRoom()
      if (this.state === H2_STATE_FAILED) {
        return H2_CLOSED
      }
      const room: i32 = body >= 0 && body > H2_FRAME_HEADER_SIZE ? body - H2_FRAME_HEADER_SIZE : 0
      let chunk: i64 = Math.min(toI64(len) - toI64(sent), toI64(this.peerMaxFrameSize))
      chunk = Math.min(chunk, Math.min(s.sendWindow, this.sendWindow))
      chunk = Math.min(chunk, toI64(room))
      if (chunk <= toI64(0)) {
        if (s.sendWindow <= toI64(0)) {
          s.blocked = true
        }
        if (this.sendWindow <= toI64(0)) {
          this.sendBlocked = true
        }
        break
      }
      const n: i32 = toI32(chunk)
      // `chunk` is at most `len - sent`, so each i64 sum below is inside `buf`'s window and fits an i32.
      const after: i32 = toI32(toI64(sent) + toI64(n))
      const last: boolean = endStream && after === len
      const start: i32 = this.outputEnd
      const wrote: boolean = this.wrote(
        http2WriteData(
          this.output,
          this.outputEnd,
          id,
          buf,
          toI32(toI64(off) + toI64(sent)),
          n,
          last ? H2_FLAG_END_STREAM : 0,
          H2_NO_PAD
        )
      )
      if (wrote) {
        this.lastDataOn = id
        this.lastDataAt = start
      }
      s.sendWindow = http2Minus(s.sendWindow, chunk)
      this.sendWindow = http2Minus(this.sendWindow, chunk)
      sent = after
    }
    if (len === 0 && endStream) {
      if (this.bodyRoom() < H2_FRAME_HEADER_SIZE) {
        return this.state === H2_STATE_FAILED ? H2_CLOSED : H2_AGAIN
      }
      if (!this.endData(id)) {
        this.wrote(
          http2WriteData(this.output, this.outputEnd, id, buf, off, H2_ZERO, H2_FLAG_END_STREAM, H2_NO_PAD)
        )
      }
    }
    if (endStream && sent === len) {
      this.localEnd(s)
    }
    return sent === 0 && len > 0 ? H2_AGAIN : sent
  }

  /**
   * Sets END_STREAM on stream `id`'s last DATA frame when that frame still
   * ends the output and none of it has been sent: whether it did. `room`,
   * called just before, has already let go of a frame partly sent.
   */
  private endData(id: i32): boolean {
    const { output, lastDataAt: at } = this
    if (
      this.lastDataOn !== id ||
      at < 0 ||
      toI32(output.length) < H2_FRAME_HEADER_SIZE ||
      at > toI32(output.length) - 9
    ) {
      return false
    }
    // The flags follow the 24-bit length and the type (RFC 9113 §4.1).
    output[at + 4] = toU8(H2_FLAG_END_STREAM)
    return true
  }

  /**
   * The window each stream this side opens advertises:
   * `max(initialWindowSize, 65535)`, and so the most body a held stream can
   * have unconsumed.
   * @returns the stream receive window, in bytes
   */
  streamWindow(): i32 {
    return toI32(this.localInitialWindow)
  }

  /**
   * Holds back stream `id`'s window: from now on its DATA credits the
   * connection's window on arrival, as every stream's does, but the
   * stream's own only when `consumeBody` says the program read the bytes. A
   * peer that sends past the window gets RST_STREAM FLOW_CONTROL_ERROR, so
   * at most the stream's initial window is ever unconsumed.
   *
   * @param id the stream identifier
   * @returns true, or false when no open stream has that identifier
   */
  hold(id: i32): boolean {
    const s: Http2Stream | null = this.find(id)
    if (s === null) {
      return false
    }
    s.held = true
    return true
  }

  /**
   * Credits `n` bytes of held stream `id`'s body back to its window, with a
   * WINDOW_UPDATE once half a window is owed. `n` is cut to what the stream
   * owes, so a stream gets back no more than it was sent; nothing happens
   * once the stream is closed, not held, or ended by the peer.
   *
   * @param id the stream identifier, held by `hold`
   * @param n how many of its body bytes the program consumed
   * @returns 0, or `H2_AGAIN` when the output has no room for the WINDOW_UPDATE yet; the connection sends it
   *   from a later `next`
   */
  consumeBody(id: i32, n: i32): i32 {
    const s: Http2Stream | null = this.find(id)
    if (this.state === H2_STATE_FAILED || s === null || !s.held || n <= 0) {
      return 0
    }
    const owed: i32 = s.owed
    const k: i32 = n < owed ? n : owed
    s.owed = toI32(toI64(owed) - toI64(k))
    if (!this.ready()) {
      return 0
    }
    return this.creditStream(s, k) ? 0 : H2_AGAIN
  }

  /**
   * Resets stream `id` with `code` (§6.4), from the program's side: CANCEL,
   * say. Answers 0, `H2_AGAIN` when the output has no room for the frame yet
   * (the stream stays open), or `H2_CLOSED`.
   *
   * @param id the stream to reset
   * @param code the error code the RST_STREAM carries, such as CANCEL (`H2_CANCEL` in `nish/net/http2-frame`)
   * @returns 0 when the RST_STREAM is in the output and the stream's slot is free; `H2_AGAIN` when it
   *   did not fit, the stream left open; `H2_CLOSED` when no open stream has that identifier or the
   *   connection has failed
   */
  reset(id: i32, code: i32): i32 {
    if (this.state === H2_STATE_FAILED || this.find(id) === null) {
      return H2_CLOSED
    }
    if (!this.ready()) {
      return H2_CLOSED
    }
    return this.resetStream(id, code) ? 0 : H2_AGAIN
  }

  /**
   * Starts a graceful close (§6.8): GOAWAY with NO_ERROR naming the last
   * stream the peer opened. Streams already open finish; newer ones are
   * ignored; `isDone` once the last has closed and everything is sent.
   * Answers 0, also when a GOAWAY was already sent or the connection has
   * failed, or `H2_AGAIN` when the output has no room for the frame yet.
   *
   * @returns 0 when the GOAWAY is in the output, was already sent, or the connection has failed;
   *   `H2_AGAIN` when the output has no room for it yet
   */
  goaway(): i32 {
    if (this.state === H2_STATE_FAILED || this.goawaySent) {
      return 0
    }
    if (!this.ready()) {
      return 0
    }
    return this.sendGoaway(H2_NO_ERROR) ? 0 : H2_AGAIN
  }
}
