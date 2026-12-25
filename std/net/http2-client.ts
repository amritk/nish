/**
 * `nish/net/http2-client` — the client side of an HTTP/2 connection (RFC 9113):
 * the preface and SETTINGS, streams with odd identifiers, requests encoded and
 * responses decoded by `nish/net/hpack`, flow control in both directions on
 * the connection and on every stream, PING, RST_STREAM and GOAWAY.
 *
 * It is sans-IO: bytes in, events and bytes out, and no socket anywhere. The
 * server side is `nish/net/http2`.
 *
 *     import { httpFieldBytes } from "nish/net/http-fields";
 *     import { H2_CLIENT_ERROR, H2_CLIENT_NEED_MORE, Http2ClientConfig, Http2ClientConnection }
 *       from "nish/net/http2-client";
 *
 *     const connect = (): Http2ClientConnection => {
 *       const conn = new Http2ClientConnection(new Http2ClientConfig());
 *       const names: u8[][] = [":method", ":scheme", ":authority", ":path"].map(httpFieldBytes);
 *       const values: u8[][] = ["GET", "https", "example.com", "/"].map(httpFieldBytes);
 *       conn.start();
 *       conn.request(names, values, true); // the stream's id, or a negative code
 *       return conn;
 *     };
 *
 *     // Hands the connection `received[0 .. n)`, read from the socket.
 *     const take = (conn: Http2ClientConnection, received: u8[], n: i32): void => {
 *       conn.feed(received, 0, n); // answers how much it took; feed the rest after `next`
 *       let event: i32 = conn.next();
 *       while (event !== H2_CLIENT_NEED_MORE && event !== H2_CLIENT_ERROR) {
 *         // H2_CLIENT_RESPONSE: conn.stream, conn.status, conn.fields, conn.endStream
 *         // H2_CLIENT_DATA: conn.data[conn.dataStart .. conn.dataStart + conn.dataLength), conn.endStream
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
 *  - `H2_CLIENT_RESPONSE` (a response head: `status` and `fields`, which stay
 *    until the next header block is read, for any stream; a 1xx `status` is an
 *    interim one and the final head follows),
 *  - `H2_CLIENT_DATA` (some of a response body, a window onto the input buffer
 *    that stays valid until the next `feed`),
 *  - `H2_CLIENT_TRAILERS`, which ends the response,
 *  - `H2_CLIENT_RESET` (the stream is gone: `errorCode` says why, and
 *    `notProcessed` whether the server promised it never acted on the request,
 *    which it cannot once a response head, interim or final, has arrived),
 *  - `H2_CLIENT_WINDOW` (what held `writeData` or `request` back has opened:
 *    `stream`, or 0 for the whole connection),
 *  - `H2_CLIENT_GOAWAY` (the server is going away: `lastStreamId`; every open
 *    stream above it is answered next as an `H2_CLIENT_RESET`, with
 *    `notProcessed` unless the server had answered it),
 *  - and `H2_CLIENT_ERROR`, final: the connection broke a rule, a GOAWAY with
 *    `errorCode` is queued, every stream still open is lost, and every later
 *    `next` answers it again.
 *
 *  `H2_CLIENT_NEED_MORE` asks for more input, or for the output to drain: a
 *  frame is read only while the output has room for whatever it makes the
 *  connection answer, so a server that sends PINGs and never reads the
 *  acknowledgements stops being read rather than growing a queue. Bodies move
 *  a frame at a time and nothing buffers a whole one.
 *
 * **Limits.** Server push is refused: SETTINGS_ENABLE_PUSH is 0, and a
 * PUSH_PROMISE ends the connection. The receive windows are credited as each
 * `H2_CLIENT_DATA` is answered, so a program slows a server by not calling
 * `next`, which holds every stream back at once.
 *
 * Written from RFC 9113, not ported from another implementation.
 */
import { tryCopyBytes } from "nish/bytes"
import {
  HPACK_DEFAULT_TABLE_SIZE,
  HPACK_ERR_COPY_BUDGET,
  HPACK_LIST_TOO_LARGE,
  HpackDecoder,
  HpackHuffman,
  hpackHuffmanEncode,
  hpackHuffmanLength,
} from "nish/net/hpack"
import {
  HTTP_FIELDS_OK,
  HttpFields,
  httpFieldBytes,
  httpFieldIs,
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
  H2_FLAG_PADDED,
  H2_FLAG_PRIORITY,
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
  H2_SETTING_SIZE,
  H2_SETTINGS_ENABLE_PUSH,
  H2_SETTINGS_HEADER_TABLE_SIZE,
  H2_SETTINGS_INITIAL_WINDOW_SIZE,
  H2_SETTINGS_MAX_CONCURRENT_STREAMS,
  H2_SETTINGS_MAX_FRAME_SIZE,
  H2_SETTINGS_MAX_HEADER_LIST_SIZE,
  H2_SETTINGS_TIMEOUT,
  H2_STREAM_CLOSED,
  Http2Frame,
  http2SettingCount,
  http2SettingError,
  http2SettingId,
  http2SettingValue,
} from "nish/net/http2-frame"

/** `next` needs more input, or the output to drain. */
export const H2_CLIENT_NEED_MORE: i32 = 0
/** A response head: `stream`, `status`, `fields`, `endStream`. A 1xx `status` comes before the final one. */
export const H2_CLIENT_RESPONSE: i32 = 1
/** Response body bytes: `stream`, `data[dataStart .. dataStart + dataLength)`, `endStream`. */
export const H2_CLIENT_DATA: i32 = 2
/** A trailer section, which ends the response: `stream`, `fields`. */
export const H2_CLIENT_TRAILERS: i32 = 3
/** The stream is gone: `stream`, `errorCode`, `resetByPeer`, `notProcessed`. */
export const H2_CLIENT_RESET: i32 = 4
/** What held `writeData` or `request` back has opened: `stream`, 0 for the whole connection. */
export const H2_CLIENT_WINDOW: i32 = 5
/** The server sent GOAWAY: `lastStreamId`, `errorCode`. */
export const H2_CLIENT_GOAWAY: i32 = 6
/** The connection failed with `errorCode` and a GOAWAY is queued. Final. */
export const H2_CLIENT_ERROR: i32 = 7

/** What a write answers when nothing can be sent yet: Linux's EAGAIN, as `nish:net` spells it. */
export const H2_CLIENT_AGAIN: i32 = -11
/** What a write answers for fields or a code it may not send, or bytes outside their buffer: Linux's EINVAL. */
export const H2_CLIENT_INVALID: i32 = -22
/** What a write answers for a stream or a connection it may not write to: Linux's EPIPE. */
export const H2_CLIENT_CLOSED: i32 = -32

/** The connection preface, which goes before the first SETTINGS (§3.4). */
const H2_CLIENT_PREFACE: string = "PRI * HTTP/2.0\r\n\r\nSM\r\n\r\n"

/** How many frames one header block may be cut into. */
const H2_CLIENT_MAX_FRAGMENTS: i32 = 64

/**
 * Output kept free of DATA and HEADERS, so the control frames a read frame
 * can make the connection send — two WINDOW_UPDATEs, a RST_STREAM, a PING or
 * SETTINGS acknowledgement — and the GOAWAY after them always fit.
 */
const H2_CLIENT_CONTROL_RESERVE: i32 = 128

/** How many closed streams the connection remembers beyond `maxConcurrentStreams`. */
const H2_CLIENT_RECENT_CLOSED: i32 = 16

/** The highest stream identifier (§5.1.1): the last odd one a client can open. */
const H2_CLIENT_LAST_ID: i32 = 2147483647

/** The connection's states: waiting for the server's SETTINGS, open, and failed. */
const H2_CLIENT_STATE_SETTINGS: i32 = 0
const H2_CLIENT_STATE_OPEN: i32 = 1
const H2_CLIENT_STATE_FAILED: i32 = 2

/** A typed zero: a bare literal is an `f64` under `--number-mode f64`. */
const H2_CLIENT_ZERO: i32 = 0
/** The payload of the client's SETTINGS: the five settings `start` writes, six bytes each. */
const H2_CLIENT_SETTINGS_SIZE: i32 = 30

/** A dynamic table size update to 0 (RFC 7541 §6.3). */
const H2_CLIENT_TABLE_SIZE_ZERO: u8 = 32

/** The payload of a GOAWAY without debug data (§6.8). */
const H2_CLIENT_GOAWAY_SIZE: i32 = 8

/** The payload of a RST_STREAM (§6.4) or a WINDOW_UPDATE (§6.9). */
const H2_CLIENT_WORD_SIZE: i32 = 4

/**
 * The connection's caps, fixed when it is made. The defaults are RFC 9113's
 * where it has one; each is advertised in the client's SETTINGS where a
 * setting names it.
 */
export class Http2ClientConfig {
  /**
   * How many requests may be open at once, and the stream slots the connection allocates. The server's
   * own SETTINGS_MAX_CONCURRENT_STREAMS lowers it further when it is smaller.
   */
  maxConcurrentStreams: i32 = 100
  /** SETTINGS_INITIAL_WINDOW_SIZE: what the server may send on each stream before the client credits it. */
  initialWindow: i32 = 65535
  /** The connection's receive window, raised from 65,535 by a WINDOW_UPDATE at the start. */
  connectionWindowSize: i32 = 1048576
  /** SETTINGS_MAX_FRAME_SIZE: the largest frame payload read, which sizes the input buffer. */
  maxFrameSize: i32 = 16384
  /** SETTINGS_MAX_HEADER_LIST_SIZE: a response past it is reset with ENHANCE_YOUR_CALM. */
  maxHeaderListSize: i32 = 16384
  /**
   * SETTINGS_HEADER_TABLE_SIZE, in bytes: the largest HPACK dynamic table the server's header blocks
   * may make the decoder keep. It is in force once the server acknowledges the client's SETTINGS;
   * until then the table is 4,096 bytes, the default of RFC 9113 §6.5.2.
   */
  headerTableSize: i32 = 4096
  /** The largest header block, compressed, across HEADERS and CONTINUATION. */
  maxHeaderBlock: i32 = 16384
  /** The output buffer, in bytes. A request head has to fit in it whole. */
  outputSize: i32 = 65536
  /**
   * How many streams may be reset, by the server or for an error the server made, net of the responses
   * it completes. The next one ends the connection with ENHANCE_YOUR_CALM.
   */
  resetBudget: i32 = 100
  /**
   * Milliseconds the server has, from `begin`, to acknowledge the client's SETTINGS: past them
   * `expired` answers true and `timeOut` ends the connection with SETTINGS_TIMEOUT (§6.5.3).
   */
  settingsTimeout: i32 = 10000
  /**
   * Milliseconds counted from `lastActive`, which the program sets, after which `expired`
   * answers true and `timeOut` ends the connection with GOAWAY NO_ERROR, streams open or not.
   */
  idleTimeout: i32 = 60000

  /**
   * The first cap outside its range, which `Http2ClientConnection` refuses. The ranges:
   * `maxConcurrentStreams` 1 to 65,536, `connectionWindowSize` from 65,535, `maxFrameSize` 16,384 to
   * 16,777,215, `outputSize` from 1,024, `maxHeaderListSize`, `headerTableSize` and `resetBudget` from
   * 0, and the rest from 1; every cap without another limit goes up to 2^31 - 1.
   *
   * @returns the field's name, or an empty string when every cap is in range
   */
  outOfRange(): string {
    const zero: i32 = 0
    const one: i32 = 1
    const streamsMost: i32 = 65536
    const outputLeast: i32 = 1024
    if (!withinRange(this.maxConcurrentStreams, one, streamsMost)) {
      return "maxConcurrentStreams"
    }
    if (this.initialWindow < one) {
      return "initialWindow"
    }
    if (this.connectionWindowSize < H2_DEFAULT_WINDOW) {
      return "connectionWindowSize"
    }
    if (!withinRange(this.maxFrameSize, H2_DEFAULT_MAX_FRAME, H2_MAX_FRAME_LIMIT)) {
      return "maxFrameSize"
    }
    if (this.maxHeaderListSize < zero) {
      return "maxHeaderListSize"
    }
    if (this.headerTableSize < zero) {
      return "headerTableSize"
    }
    if (this.maxHeaderBlock < one) {
      return "maxHeaderBlock"
    }
    if (this.outputSize < outputLeast) {
      return "outputSize"
    }
    if (this.resetBudget < zero) {
      return "resetBudget"
    }
    if (this.settingsTimeout < one) {
      return "settingsTimeout"
    }
    return this.idleTimeout < one ? "idleTimeout" : ""
  }
}

/** One open stream: its windows both ways, and how far its request and its response have come (§5.1). */
class Http2ClientStream {
  /** What the server lets this stream send; below 0 after a SETTINGS that shrank it (§6.9.2). */
  sendWindow: i64 = 0
  /** What this stream lets the server send. */
  recvWindow: i64 = 0
  /** The body length the response may have, -1 when it did not say. */
  contentLength: i64 = -1
  /** The body bytes received. */
  received: i64 = 0
  /** The stream's identifier, 0 for a free slot. */
  id: i32 = 0
  /** Body bytes received and not yet handed back with a WINDOW_UPDATE. */
  recvUnacked: i32 = 0
  /** Whether the request was a HEAD, whose response has no body whatever its fields say. */
  head: boolean = false
  /** Whether the request was a CONNECT, whose 2xx response is a tunnel without a length. */
  connect: boolean = false
  /** Whether a 2xx made a CONNECT a tunnel, which carries DATA and no trailers (§8.5). */
  tunnel: boolean = false
  /** Whether any response head has arrived, an interim one included: the server acted on the request. */
  answered: boolean = false
  /** Whether the final response head has arrived. */
  responded: boolean = false
  /** Whether the server has ended its side. */
  remoteEnded: boolean = false
  /** Whether the client has ended its side. */
  localEnded: boolean = false
  /** Whether this stream's own window stopped `writeData`. */
  blocked: boolean = false
}

// ---- Buffers, windows and counters ----------------------------------------------

/** A buffer of `size` bytes, empty for a size no cap `outOfRange` accepts leads to. */
const makeBuffer = (size: i32): u8[] => {
  if (size < 0) {
    return []
  }
  return new Array<u8>(size)
}

/** Moves `buf[start, end)` to the front of `buf` and answers where it now ends. */
const compactBuffer = (buf: u8[], start: i32, end: i32): i32 => {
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
const rememberId = (ring: i32[], at: i32, id: i32): i32 => {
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
const makeRing = (count: i32): i32[] => {
  const ring: i32[] = []
  for (let k: i32 = 0; k < count; k++) {
    ring.push(0)
  }
  return ring
}

/** The first static table index (RFC 7541 Appendix A) of the request field `name`, or 0 for one spelled out. */
const staticNameOf = (name: u8[]): i32 => {
  if (httpFieldIs(name, ":authority")) {
    return 1
  }
  if (httpFieldIs(name, ":method")) {
    return 2
  }
  if (httpFieldIs(name, ":path")) {
    return 4
  }
  if (httpFieldIs(name, ":scheme")) {
    return 6
  }
  if (httpFieldIs(name, "accept-encoding")) {
    return 16
  }
  if (httpFieldIs(name, "accept")) {
    return 19
  }
  if (httpFieldIs(name, "authorization")) {
    return 23
  }
  if (httpFieldIs(name, "content-length")) {
    return 28
  }
  if (httpFieldIs(name, "content-type")) {
    return 31
  }
  if (httpFieldIs(name, "cookie")) {
    return 32
  }
  return httpFieldIs(name, "user-agent") ? 58 : 0
}

/** The static table entry holding both the name at `named` and `value`, or 0 when none does. */
const staticFieldOf = (named: i32, value: u8[]): i32 => {
  switch (named) {
    case 2:
      if (httpFieldIs(value, "GET")) {
        return 2
      }
      return httpFieldIs(value, "POST") ? 3 : 0
    case 4:
      return httpFieldIs(value, "/") ? 4 : 0
    case 6:
      if (httpFieldIs(value, "https")) {
        return 7
      }
      return httpFieldIs(value, "http") ? 6 : 0
    default:
      return 0
  }
}

/** Appends `value`, at least 0, after the bits of `flags`, in a prefix whose highest value is `most` (RFC 7541 §5.1). */
const encodeInteger = (out: u8[], flags: i32, most: i32, value: i32): void => {
  if (value < most) {
    out.push(toU8((flags | value) & 255))
    return
  }
  out.push(toU8((flags | most) & 255))
  let left: i64 = toI64(value) - toI64(most)
  while (left >= toI64(128)) {
    out.push(toU8((left & toI64(127)) | toI64(128)))
    left = left >> toI64(7)
  }
  out.push(toU8(left & toI64(127)))
}

/** Appends `text` as a string literal, Huffman-coded when `huffman` (RFC 7541 §5.2). */
const encodeString = (h: HpackHuffman, out: u8[], text: u8[], huffman: boolean): void => {
  const n: i32 = toI32(text.length)
  if (huffman) {
    encodeInteger(out, 128, 127, hpackHuffmanLength(h, text, H2_CLIENT_ZERO, n))
    hpackHuffmanEncode(h, text, H2_CLIENT_ZERO, n, out)
    return
  }
  encodeInteger(out, 0, 127, n)
  let at: i32 = 0
  while (at < toI32(text.length)) {
    out.push(text[at])
    at += 1
  }
}

/**
 * Appends one request field to the header block in `out`: by its static table index, or as a literal that
 * enters no table (RFC 7541 §6.2.2), marked never indexed when it is a secret (§6.2.3). `HpackEncoder`
 * would write the same, but its checks panic, which would keep a program held to no panic from calling a
 * fetch; nothing here is ever put in the dynamic table, so there is no state to share with it.
 */
const encodeField = (h: HpackHuffman, out: u8[], name: u8[], value: u8[], huffman: boolean): void => {
  const named: i32 = staticNameOf(name)
  const full: i32 = staticFieldOf(named, value)
  if (full > 0) {
    encodeInteger(out, 128, 127, full)
    return
  }
  encodeInteger(out, httpFieldSensitive(name) ? 16 : 0, 15, named)
  if (named === 0) {
    encodeString(h, out, name, huffman)
  }
  encodeString(h, out, value, huffman)
}

/** The big-endian 32-bit value at `buf[at]`, or -1 when its four bytes are not all inside `buf`. */
const readU32 = (buf: u8[], at: i32): i64 => {
  if (at < 0 || at >= toI32(buf.length) - 3) {
    return toI64(-1)
  }
  return (
    (toI64(buf[at]) << toI64(24)) |
    (toI64(buf[at + 1]) << toI64(16)) |
    (toI64(buf[at + 2]) << toI64(8)) |
    toI64(buf[at + 3])
  )
}

/** The 31-bit value at `buf[at]`, its reserved bit dropped, or -1 when its bytes are not all inside `buf`. */
const readU31 = (buf: u8[], at: i32): i32 => {
  const value: i64 = readU32(buf, at)
  return value < toI64(0) ? -1 : toI32(value & toI64(H2_MAX_WINDOW))
}

/**
 * Reads the nine-byte frame header at `buf[at]` into `frame` (§4.1), and answers whether the `len` bytes
 * from there hold one. This and `parseFrame` are `http2ReadHeader` and `http2ParseFrame` without the
 * panic on a window outside `buf`, which would keep a program held to no panic from calling a fetch.
 */
const readHeader = (frame: Http2Frame, buf: u8[], at: i32, len: i32): boolean => {
  if (len < H2_FRAME_HEADER_SIZE || at < 0 || at >= toI32(buf.length) - 8) {
    return false
  }
  frame.length = (toI32(buf[at]) << 16) | (toI32(buf[at + 1]) << 8) | toI32(buf[at + 2])
  frame.type = toI32(buf[at + 3])
  frame.flags = toI32(buf[at + 4])
  frame.streamId = readU31(buf, at + 5)
  frame.payload = at + H2_FRAME_HEADER_SIZE
  return true
}

/**
 * Takes the padding and the priority fields off a DATA or HEADERS payload (§6.1, §6.2), leaving the
 * content window between them, and answers 0 or the connection error.
 */
const unpad = (frame: Http2Frame, buf: u8[], priority: boolean): i32 => {
  const p: i32 = frame.payload
  let head: i64 = toI64(priority ? 5 : 0)
  let pad: i64 = 0
  if (frame.has(H2_FLAG_PADDED)) {
    if (frame.length <= 0 || p < 0 || p >= toI32(buf.length)) {
      return H2_FRAME_SIZE_ERROR
    }
    pad = toI64(buf[p])
    head = head + toI64(1)
  }
  const left: i64 = toI64(frame.length) - head
  if (left < toI64(0)) {
    return H2_FRAME_SIZE_ERROR
  }
  if (pad > left) {
    return H2_PROTOCOL_ERROR
  }
  // The payload lies inside `buf`, so every offset in it fits an i32.
  const start: i32 = toI32(toI64(p) + head)
  frame.contentStart = start
  frame.contentLength = toI32(left - pad)
  if (priority) {
    checkPriority(frame, buf, toI32(toI64(start) - toI64(5)))
  }
  return H2_NO_ERROR
}

/** A stream may not depend on itself (§5.3.1): the priority fields at `buf[at]` that say so are a stream error. */
const checkPriority = (frame: Http2Frame, buf: u8[], at: i32): void => {
  if (readU31(buf, at) === frame.streamId) {
    frame.streamError = H2_PROTOCOL_ERROR
  }
}

/**
 * Checks the layout of the frame `readHeader` read, whose whole payload is in `buf`, and sets the fields
 * its type has. Answers 0, with any stream error in `streamError`, or the connection error. A
 * PUSH_PROMISE is left to `handleFrame`, which refuses every one.
 */
const parseFrame = (frame: Http2Frame, buf: u8[]): i32 => {
  const { length, payload: p } = frame
  const onStream: boolean = frame.streamId !== 0
  frame.contentStart = p
  frame.contentLength = length
  frame.streamError = 0
  switch (frame.type) {
    case H2_FRAME_DATA:
      return onStream ? unpad(frame, buf, false) : H2_PROTOCOL_ERROR
    case H2_FRAME_HEADERS:
      return onStream ? unpad(frame, buf, frame.has(H2_FLAG_PRIORITY)) : H2_PROTOCOL_ERROR
    case H2_FRAME_PUSH_PROMISE: {
      const padded: i32 = onStream ? unpad(frame, buf, false) : H2_PROTOCOL_ERROR
      // The promised stream's identifier comes first; the promise itself is refused by `next`.
      return padded === H2_NO_ERROR && frame.contentLength < 4 ? H2_FRAME_SIZE_ERROR : padded
    }
    case H2_FRAME_PRIORITY:
      if (!onStream) {
        return H2_PROTOCOL_ERROR
      }
      if (length === 5) {
        checkPriority(frame, buf, p)
      } else {
        frame.streamError = H2_FRAME_SIZE_ERROR
      }
      return H2_NO_ERROR
    case H2_FRAME_RST_STREAM:
      if (!onStream) {
        return H2_PROTOCOL_ERROR
      }
      frame.errorCode = readU32(buf, p)
      return length === 4 ? H2_NO_ERROR : H2_FRAME_SIZE_ERROR
    case H2_FRAME_SETTINGS:
      if (onStream) {
        return H2_PROTOCOL_ERROR
      }
      return (frame.has(H2_FLAG_ACK) ? length : length % H2_SETTING_SIZE) === 0
        ? H2_NO_ERROR
        : H2_FRAME_SIZE_ERROR
    case H2_FRAME_PING:
      if (onStream) {
        return H2_PROTOCOL_ERROR
      }
      return length === 8 ? H2_NO_ERROR : H2_FRAME_SIZE_ERROR
    case H2_FRAME_GOAWAY:
      if (onStream) {
        return H2_PROTOCOL_ERROR
      }
      if (length < 8) {
        return H2_FRAME_SIZE_ERROR
      }
      frame.lastStreamId = readU31(buf, p)
      // The eight bytes are inside `buf`, so the sum stays an i32.
      frame.errorCode = readU32(buf, toI32(toI64(p) + toI64(4)))
      return H2_NO_ERROR
    case H2_FRAME_WINDOW_UPDATE:
      if (length !== 4) {
        return H2_FRAME_SIZE_ERROR
      }
      frame.increment = readU31(buf, p)
      if (frame.increment !== 0) {
        return H2_NO_ERROR
      }
      frame.streamError = H2_PROTOCOL_ERROR
      return onStream ? H2_NO_ERROR : H2_PROTOCOL_ERROR
    case H2_FRAME_CONTINUATION:
      return onStream ? H2_NO_ERROR : H2_PROTOCOL_ERROR
    default:
      return H2_NO_ERROR
  }
}

/** Whether `[off, off + len)` lies inside `buf`. */
const spanInside = (buf: readonly u8[], off: i32, len: i32): boolean =>
  off >= 0 && len >= 0 && toI64(off) + toI64(len) <= toI64(buf.length)

/**
 * How long before `now` the instant `since` was, both `monotonicNanos` readings. Two readings of one
 * monotonic clock are under 2^63 apart, so `subtractHeld` gives the exact difference.
 */
const nanosSince = (now: i64, since: i64): i64 => subtractHeld(now, since)

/** Whether more than `ms` milliseconds went by between `since` and `now`, both `monotonicNanos` readings. */
const passed = (now: i64, since: i64, ms: i32): boolean => nanosSince(now, since) > toI64(ms) * 1000000

/**
 * The `monotonicNanos` instant `ms` milliseconds after `since`. The product is under 2^52 in size for an
 * `i32` `ms`, and a reading plus it stays far below 2^63, so `addHeld` gives the exact sum.
 */
const nanosAfter = (since: i64, ms: i32): i64 => addHeld(since, toI64(ms) * 1000000)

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
const addHeld = (a: i64, b: i64): i64 => {
  if (a >= 0) {
    if (b < 0) {
      return a + b
    }
    const sum: u64 = toU64(a) + toU64(b)
    return toI64(cappedBelow2p63(sum))
  }
  if (b >= 0) {
    return a + b
  }
  const past: u64 = toU64(-1 - a) + toU64(-1 - b) + toU64(1)
  const k: i64 = toI64(cappedBelow2p63(past))
  if (k < 0) {
    // Not taken: `k` is below 2^63. The test is what proves `-1 - k` fits.
    return -1
  }
  return -1 - k
}

/**
 * `a - b` for the figures `addHeld` takes, held at the range's ends the same way. Two values of one
 * sign subtract in `i64`. Otherwise the difference is a sum of magnitudes: `a + (-1 - b) + 1` for `a` at
 * least 0, and `-1 - ((-1 - a) + b)` for `a` below 0.
 */
const subtractHeld = (a: i64, b: i64): i64 => {
  if (a >= 0) {
    if (b >= 0) {
      return a - b
    }
    const sum: u64 = toU64(a) + toU64(-1 - b) + toU64(1)
    return toI64(cappedBelow2p63(sum))
  }
  if (b < 0) {
    return a - b
  }
  const past: u64 = toU64(-1 - a) + toU64(b)
  const k: i64 = toI64(cappedBelow2p63(past))
  if (k < 0) {
    // Not taken: `k` is below 2^63. The test is what proves `-1 - k` fits.
    return -1
  }
  return -1 - k
}

/** `x`, or 2^63 - 1 where `x` is larger: the most an `i64` holds. */
const cappedBelow2p63 = (x: u64): u64 => {
  const most: u64 = (toU64(1) << toU64(63)) - toU64(1)
  if (x > most) {
    return most
  }
  return x
}

/** Whether `value` lies in `[low, high]`. */
const withinRange = (value: i32, low: i32, high: i32): boolean => value >= low && value <= high

/**
 * One HTTP/2 connection, client side. The fields after the buffers are the
 * last event's; the module comment says which event sets which.
 *
 * A malformed frame is never a panic: it is an `H2_CLIENT_RESET` or the final
 * `H2_CLIENT_ERROR`. Nor is the program's own mistake: a window outside its
 * buffer is `H2_CLIENT_INVALID`, and a config with a cap out of range makes a
 * connection that has already failed.
 */
export class Http2ClientConnection {
  /** What waits to be sent is `output[outputStart .. outputEnd)`; `consume` says how much went. */
  output: u8[]
  /** The bytes `dataStart` and `dataLength` point into, the input buffer, until the next `feed`. */
  data: u8[]
  /** The last response head or trailers, until the next header block on any stream is read. */
  fields: HttpFields
  private config: Http2ClientConfig
  private input: u8[]
  private block: u8[]
  private frame: Http2Frame
  private decoder: HpackDecoder
  private huffman: HpackHuffman
  private encoded: u8[]
  private outgoing: HttpFields
  private streams: Http2ClientStream[]
  /** The streams the server closed last, by END_STREAM or RST_STREAM, 0 for an empty place. */
  private closed: i32[]
  /** The error code of an `H2_CLIENT_RESET`, `H2_CLIENT_GOAWAY` or `H2_CLIENT_ERROR`; a peer may send any 32 bits. */
  errorCode: i64 = 0
  /**
   * When bytes last moved for the connection, in `monotonicNanos`. `begin` starts it; set it to the
   * current time whenever you have read or written bytes, since the connection reads no clock. Left
   * alone, `idleTimeout` runs from `begin` however busy the connection is.
   */
  lastActive: i64 = 0
  private settingsSince: i64 = 0
  private sendWindow: i64
  private recvWindow: i64
  private recvUnacked: i64 = 0
  private peerInitialWindow: i64
  private localInitialWindow: i64
  private peerMaxStreams: i64
  private peerMaxFrameSize: i32
  /** Where what waits to be sent starts in `output`. */
  outputStart: i32 = 0
  /** Where what waits to be sent ends in `output`. */
  outputEnd: i32 = 0
  /** The stream the last event is about, 0 for the whole connection. */
  stream: i32 = 0
  /** The status of the last `H2_CLIENT_RESPONSE`, 100 to 999. */
  status: i32 = 0
  /** Where the body bytes of the last `H2_CLIENT_DATA` start in `data`. */
  dataStart: i32 = 0
  /** How many body bytes the last `H2_CLIENT_DATA` has. */
  dataLength: i32 = 0
  /** The highest stream the server says it may have acted on, from the last `H2_CLIENT_GOAWAY`. */
  lastStreamId: i32 = 0
  /** How many streams are open. */
  active: i32 = 0
  /**
   * The identifier of the last stream `request` opened, 0 before the first.
   * @internal Written by the test that reaches the last identifier; not for callers.
   */
  lastOpened: i32 = 0
  private inputStart: i32 = 0
  private inputEnd: i32 = 0
  private blockStream: i32 = 0
  private blockLength: i32 = 0
  private blockFragments: i32 = 0
  private blockError: i32 = 0
  private closedAt: i32 = 0
  private resetCredit: i32
  private state: i32 = H2_CLIENT_STATE_SETTINGS
  /** Whether the last response head or body bytes end the response. */
  endStream: boolean = false
  /** Whether the server reset the stream of the last `H2_CLIENT_RESET`, rather than the client. */
  resetByPeer: boolean = false
  /**
   * Whether the stream of the last `H2_CLIENT_RESET` was never acted on: the server refused it with
   * REFUSED_STREAM, or its GOAWAY left it out, and no response head, not even an interim one, had come.
   * Such a request may be sent again on another connection, whatever its method (§8.7). Go by this and
   * not by `errorCode`, which is REFUSED_STREAM for an answered request too.
   */
  notProcessed: boolean = false
  private started: boolean = false
  /** Whether the next header block begins with a table size update, and whether one has been sent. */
  private owesTableSize: boolean = false
  private toldTableSize: boolean = false
  private settingsAcked: boolean = false
  private blockEndStream: boolean = false
  private sendBlocked: boolean = false
  private openBlocked: boolean = false
  private goawaySent: boolean = false
  private goawayReceived: boolean = false
  private draining: boolean = false

  /**
   * A connection that has sent nothing yet. Every buffer it keeps is allocated here.
   *
   * @param given the caps, kept by reference and not to be changed afterwards. When `outOfRange` names
   *   one, the connection has failed from the start: it sends nothing, `isDone` is true, and `next`
   *   answers `H2_CLIENT_ERROR` with INTERNAL_ERROR
   */
  constructor(given: Http2ClientConfig) {
    // Every buffer is sized from a cap, so a refused config gives way to the defaults before the first.
    const refused: boolean = given.outOfRange() !== ""
    const config: Http2ClientConfig = refused ? new Http2ClientConfig() : given
    this.config = config
    // `maxFrameSize` is at most 2^24 - 1, so the header's nine bytes on top fit an i32.
    this.input = makeBuffer(toI32(toI64(config.maxFrameSize) + toI64(H2_FRAME_HEADER_SIZE)))
    this.data = this.input
    this.output = makeBuffer(config.outputSize)
    this.block = makeBuffer(config.maxHeaderBlock)
    this.frame = new Http2Frame()
    // `outOfRange` refused a negative one; read again so that the decoder's own check cannot panic.
    const listSize: i32 = config.maxHeaderListSize
    if (listSize >= 0) {
      this.decoder = new HpackDecoder(HPACK_DEFAULT_TABLE_SIZE, listSize)
    } else {
      this.decoder = new HpackDecoder(HPACK_DEFAULT_TABLE_SIZE, 0)
    }
    this.huffman = new HpackHuffman()
    this.encoded = []
    this.fields = new HttpFields()
    this.outgoing = new HttpFields()
    const streams: Http2ClientStream[] = []
    for (let k: i32 = 0; k < config.maxConcurrentStreams; k++) {
      streams.push(new Http2ClientStream())
    }
    this.streams = streams
    // At most 65,536 streams, so the sum stays an i32.
    this.closed = makeRing(toI32(toI64(config.maxConcurrentStreams) + toI64(H2_CLIENT_RECENT_CLOSED)))
    this.sendWindow = toI64(H2_DEFAULT_WINDOW)
    this.recvWindow = toI64(config.connectionWindowSize)
    this.peerInitialWindow = toI64(H2_DEFAULT_WINDOW)
    // Until the server acknowledges a smaller window it may still send against the default one.
    this.localInitialWindow = toI64(Math.max(config.initialWindow, H2_DEFAULT_WINDOW))
    // The server's limit has no value until it sends one (§6.5.2).
    this.peerMaxStreams = toI64(H2_MAX_WINDOW)
    this.peerMaxFrameSize = H2_DEFAULT_MAX_FRAME
    this.resetCredit = config.resetBudget
    if (refused) {
      this.errorCode = toI64(H2_INTERNAL_ERROR)
      this.state = H2_CLIENT_STATE_FAILED
    }
  }

  /**
   * Puts the connection preface and the client's SETTINGS in the output (§3.4), which go before anything
   * else. A request does not wait for the server's own SETTINGS. A second call does nothing, and the
   * first write calls it when the program has not.
   */
  start(): void {
    if (this.started || this.state === H2_CLIENT_STATE_FAILED) {
      return
    }
    this.started = true
    const preface: u8[] = httpFieldBytes(H2_CLIENT_PREFACE)
    const size: i32 = toI32(preface.length)
    // The output is at least 1,024 bytes and empty here, so the three frames after the preface fit too.
    if (tryCopyBytes(this.output, H2_CLIENT_ZERO, preface, H2_CLIENT_ZERO, size)) {
      this.outputEnd = size
    }
    // `outOfRange` has already checked the values.
    this.writeHeader(H2_CLIENT_SETTINGS_SIZE, H2_FRAME_SETTINGS, H2_CLIENT_ZERO, H2_CLIENT_ZERO)
    this.writeSetting(H2_SETTINGS_HEADER_TABLE_SIZE, this.config.headerTableSize)
    this.writeSetting(H2_SETTINGS_ENABLE_PUSH, H2_CLIENT_ZERO)
    this.writeSetting(H2_SETTINGS_INITIAL_WINDOW_SIZE, this.config.initialWindow)
    this.writeSetting(H2_SETTINGS_MAX_FRAME_SIZE, this.config.maxFrameSize)
    this.writeSetting(H2_SETTINGS_MAX_HEADER_LIST_SIZE, this.config.maxHeaderListSize)
    if (this.config.connectionWindowSize > H2_DEFAULT_WINDOW) {
      // Both are positive, so the difference stays an i32.
      const more: i32 = toI32(toI64(this.config.connectionWindowSize) - toI64(H2_DEFAULT_WINDOW))
      this.writeWord(H2_FRAME_WINDOW_UPDATE, H2_CLIENT_ZERO, toI64(more))
    }
  }

  /** Puts one setting at the end of the output: a 16-bit identifier and a 32-bit value (§6.5.1). */
  private writeSetting(id: i32, value: i32): void {
    const { output: out, outputEnd: at } = this
    if (at < 0 || at >= toI32(out.length) - 1) {
      return
    }
    out[at] = toU8((id >> 8) & 255)
    out[at + 1] = toU8(id & 255)
    this.outputEnd = at + 2
    this.writeU32(toI64(value))
  }

  // ---- Bytes in, bytes out ------------------------------------------------------

  /**
   * Hands the connection `buf[off, off + len)` as the next bytes the server sent, and answers how many it
   * took, which is fewer than `len` once its input buffer is full: call `next` until
   * `H2_CLIENT_NEED_MORE`, then feed the rest, or until `H2_CLIENT_ERROR`, which is final and is what
   * every later `next` answers. The last `H2_CLIENT_DATA` window ends here.
   *
   * @param buf the bytes received; copied, so the caller may reuse it once this answers
   * @param off where they start in `buf`
   * @param len how many there are
   * @returns how many bytes were taken, from 0 to `len`; `len` once the connection has failed, when they
   *   are dropped; `H2_CLIENT_INVALID`, taking none, when they do not lie inside `buf`
   */
  feed(buf: readonly u8[], off: i32, len: i32): i32 {
    if (!spanInside(buf, off, len)) {
      return H2_CLIENT_INVALID
    }
    if (this.state === H2_CLIENT_STATE_FAILED) {
      return len
    }
    const end: i32 = compactBuffer(this.input, this.inputStart, this.inputEnd)
    this.inputStart = 0
    this.inputEnd = end
    this.dataLength = 0
    const size: i32 = toI32(this.input.length)
    const room: i32 = end >= 0 && end <= size ? size - end : 0
    const n: i32 = Math.min(len, room)
    if (!tryCopyBytes(this.input, end, buf, off, n)) {
      return 0
    }
    // `end + n` is at most the input's length, so the sum stays an i32.
    this.inputEnd = toI32(toI64(end) + toI64(n))
    return n
  }

  /**
   * Says that the carrier sent `n` bytes from `outputStart`.
   *
   * @param n how many bytes went; more than were waiting counts as all of them, and below 0 as none
   */
  consume(n: i32): void {
    const { outputStart: start, outputEnd: end } = this
    const pending: i32 = start >= 0 && end >= start ? end - start : 0
    const sent: i32 = Math.max(H2_CLIENT_ZERO, Math.min(n, pending))
    // `start + sent` is at most `end`, so the sum stays an i32.
    this.outputStart = toI32(toI64(start) + toI64(sent))
  }

  /** @returns whether the output holds bytes to send */
  wantsWrite(): boolean {
    return this.outputEnd > this.outputStart
  }

  /**
   * Whether the connection has nothing left to do, so the carrier closes it: it failed, or a GOAWAY went
   * either way and no stream is open, and all of the output is sent.
   *
   * @returns true once the carrier should close the connection
   */
  isDone(): boolean {
    if (this.wantsWrite()) {
      return false
    }
    return this.state === H2_CLIENT_STATE_FAILED || (this.leaving() && this.active === 0)
  }

  /** Whether a GOAWAY went either way, so the connection opens no more streams. */
  private leaving(): boolean {
    return this.goawaySent || this.goawayReceived
  }

  // ---- The clock ----------------------------------------------------------------

  /**
   * Starts both of the connection's clocks at `now`: the deadline for the
   * server's acknowledgement of the client's SETTINGS, and the idle one. The
   * connection reads no clock itself: call this once you have connected, set
   * `lastActive` to the time whenever bytes were read or written, and ask
   * `expired`.
   *
   * @param now the current time in `monotonicNanos`, which both timeouts count from
   */
  begin(now: i64): void {
    this.settingsSince = now
    this.lastActive = now
  }

  /** Whether the client's SETTINGS have waited longer than `settingsTimeout` at `now` (`monotonicNanos`). */
  private settingsLate(now: i64): boolean {
    return !this.settingsAcked && passed(now, this.settingsSince, this.config.settingsTimeout)
  }

  /**
   * Whether the connection has outlived a timeout at `now`: the server has not
   * acknowledged the client's SETTINGS within `settingsTimeout` of `begin`,
   * or `lastActive`, which the program sets, is more than `idleTimeout` old.
   *
   * @param now the current time in `monotonicNanos`
   * @returns true when the carrier should end the connection, after `timeOut` has written its GOAWAY
   */
  expired(now: i64): boolean {
    return this.settingsLate(now) || passed(now, this.lastActive, this.config.idleTimeout)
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
    let soonest: i64 = nanosAfter(this.lastActive, this.config.idleTimeout)
    if (!this.settingsAcked) {
      const settings: i64 = nanosAfter(this.settingsSince, this.config.settingsTimeout)
      soonest = settings < soonest ? settings : soonest
    }
    return soonest > now ? soonest : now
  }

  /**
   * Ends a connection `expired` at `now`: the connection fails with GOAWAY
   * SETTINGS_TIMEOUT when the server never acknowledged the client's SETTINGS
   * in time (§6.5.3), and with GOAWAY NO_ERROR when it was idle. The
   * carrier sends what it can of the output, then closes.
   *
   * @param now the current time in `monotonicNanos`, as `expired` was asked at
   */
  timeOut(now: i64): void {
    if (this.state === H2_CLIENT_STATE_FAILED) {
      return
    }
    this.room()
    this.fail(this.settingsLate(now) ? H2_SETTINGS_TIMEOUT : H2_NO_ERROR)
  }

  /** The room left at the end of the output, once what was sent is moved out of the way. */
  private room(): i32 {
    // Every write asks here first, so nothing can go before the preface.
    this.start()
    const end: i32 = compactBuffer(this.output, this.outputStart, this.outputEnd)
    this.outputEnd = end
    this.outputStart = 0
    const size: i32 = toI32(this.output.length)
    return end >= 0 && end <= size ? size - end : 0
  }

  /** The room DATA and HEADERS may use: all but the control reserve. */
  private bodyRoom(): i32 {
    const r: i32 = this.room()
    return r >= 0 && r > H2_CLIENT_CONTROL_RESERVE ? r - H2_CLIENT_CONTROL_RESERVE : 0
  }

  // ---- Frames out ---------------------------------------------------------------

  // `nish/net/http2-frame` has these writers, but its checks panic and are not a contract a caller can
  // prove, so a program held to no panic could not call a fetch that reached them. These answer false
  // instead, and take only what the connection has already checked.

  /**
   * Puts a frame header at the end of the output for a payload of `length` bytes, which the caller
   * writes next (§4.1), and answers whether the whole frame has room; when not, the output is unchanged.
   */
  private writeHeader(length: i32, type: i32, flags: i32, id: i32): boolean {
    const { output: out, outputEnd: at } = this
    const size: i32 = toI32(out.length)
    if (at < 0 || length < 0 || length > H2_MAX_FRAME_LIMIT || id < 0 || at >= size - 8) {
      return false
    }
    if (toI64(at) + toI64(H2_FRAME_HEADER_SIZE) + toI64(length) > toI64(size)) {
      return false
    }
    out[at] = toU8((length >> 16) & 255)
    out[at + 1] = toU8((length >> 8) & 255)
    out[at + 2] = toU8(length & 255)
    out[at + 3] = toU8(type)
    out[at + 4] = toU8(flags)
    out[at + 5] = toU8((id >> 24) & 255)
    out[at + 6] = toU8((id >> 16) & 255)
    out[at + 7] = toU8((id >> 8) & 255)
    out[at + 8] = toU8(id & 255)
    this.outputEnd = at + H2_FRAME_HEADER_SIZE
    return true
  }

  /** Puts `value`, 0 to 2^32 - 1, big-endian at the end of the output, where `writeHeader` found room. */
  private writeU32(value: i64): void {
    const { output: out, outputEnd: at } = this
    if (at < 0 || at >= toI32(out.length) - 3) {
      return
    }
    out[at] = toU8((value >> toI64(24)) & toI64(255))
    out[at + 1] = toU8((value >> toI64(16)) & toI64(255))
    out[at + 2] = toU8((value >> toI64(8)) & toI64(255))
    out[at + 3] = toU8(value & toI64(255))
    this.outputEnd = at + 4
  }

  /** Puts a frame of one 32-bit value in the output: RST_STREAM (§6.4) or WINDOW_UPDATE (§6.9). */
  private writeWord(type: i32, id: i32, value: i64): void {
    if (this.writeHeader(H2_CLIENT_WORD_SIZE, type, H2_CLIENT_ZERO, id)) {
      this.writeU32(value)
    }
  }

  /** Puts a frame whose payload is `buf[off, off + n)` in the output, or nothing when it does not fit. */
  private writeFrame(type: i32, flags: i32, id: i32, buf: readonly u8[], off: i32, n: i32): void {
    const start: i32 = this.outputEnd
    if (!this.writeHeader(n, type, flags, id)) {
      return
    }
    const at: i32 = this.outputEnd
    if (tryCopyBytes(this.output, at, buf, off, n)) {
      // The copy fitted, so `at + n` is inside the output and an i32.
      this.outputEnd = toI32(toI64(at) + toI64(n))
    } else {
      this.outputEnd = start
    }
  }

  // ---- Streams ------------------------------------------------------------------

  /** The slot holding stream `id`, or `null`. */
  private find(id: i32): Http2ClientStream | null {
    if (id <= 0) {
      return null
    }
    for (const s of this.streams) {
      if (s.id === id) {
        return s
      }
    }
    return null
  }

  /** Whether stream `id` was never opened (§5.1): above the client's last, or even, which only a push opens. */
  private isIdle(id: i32): boolean {
    return id > this.lastOpened || id % 2 === 0
  }

  /** Whether the server closed stream `id` lately, so a frame on it now breaks §5.1. */
  private wasClosed(id: i32): boolean {
    return this.closed.indexOf(id) >= 0
  }

  /** Opens stream `id` in the free slot `s`. */
  private open(s: Http2ClientStream, id: i32, endStream: boolean): void {
    s.id = id
    s.sendWindow = this.peerInitialWindow
    s.recvWindow = this.localInitialWindow
    s.contentLength = -1
    s.received = 0
    s.recvUnacked = 0
    s.head = httpFieldIs(this.outgoing.method, "HEAD")
    s.connect = this.outgoing.isConnect()
    s.tunnel = false
    s.answered = false
    s.responded = false
    s.remoteEnded = false
    s.localEnded = endStream
    s.blocked = false
    this.lastOpened = id
    // At most `maxConcurrentStreams` are open, so the count stays an i32.
    this.active = toI32(toI64(this.active) + toI64(1))
  }

  /** Frees the slot of `s`. */
  private release(s: Http2ClientStream): void {
    s.id = 0
    this.active = toI32(toI64(this.active) - toI64(1))
  }

  /** Frees the slot of `s`, which the server closed, and remembers it did. */
  private close(s: Http2ClientStream): void {
    this.closedAt = rememberId(this.closed, this.closedAt, s.id)
    this.release(s)
  }

  /** The response on `s` is whole: one reset is paid back, and the stream closes once the request is sent too. */
  private remoteEnd(s: Http2ClientStream): void {
    s.remoteEnded = true
    if (this.resetCredit < this.config.resetBudget) {
      // Below `resetBudget`, so one more stays an i32.
      this.resetCredit = toI32(toI64(this.resetCredit) + toI64(1))
    }
    if (s.localEnded) {
      this.close(s)
    }
  }

  /** The request on `s` is whole; the stream closes when the response already is. */
  private localEnd(s: Http2ClientStream): void {
    s.localEnded = true
    if (s.remoteEnded) {
      this.close(s)
    }
  }

  // ---- Errors -------------------------------------------------------------------

  /** Queues GOAWAY with `code`, naming no server stream because a client accepts none (§6.8). */
  private sendGoaway(code: i32): boolean {
    // Two 32-bit words: the last stream, 0, and the code.
    this.goawaySent = this.writeHeader(H2_CLIENT_GOAWAY_SIZE, H2_FRAME_GOAWAY, H2_CLIENT_ZERO, H2_CLIENT_ZERO)
    if (this.goawaySent) {
      this.writeU32(toI64(0))
      this.writeU32(toI64(code))
    }
    return this.goawaySent
  }

  /** Ends the connection for good with GOAWAY `code` (§5.4.1), and answers `H2_CLIENT_ERROR`. */
  private fail(code: i32): i32 {
    this.state = H2_CLIENT_STATE_FAILED
    this.errorCode = toI64(code)
    this.stream = 0
    this.sendGoaway(code)
    this.inputStart = 0
    this.inputEnd = 0
    this.blockStream = 0
    return H2_CLIENT_ERROR
  }

  /** Takes one reset the server caused from the budget, and fails the connection when none was left. */
  private chargeReset(): i32 {
    if (this.resetCredit <= 0) {
      return this.fail(H2_ENHANCE_YOUR_CALM)
    }
    this.resetCredit = toI32(toI64(this.resetCredit) - toI64(1))
    return H2_CLIENT_NEED_MORE
  }

  /**
   * Fills in an `H2_CLIENT_RESET` for stream `id`, whose slot `s` was. REFUSED_STREAM is the promise that
   * the server did nothing with the request (§8.7), which a response head has already shown to be false.
   */
  private resetEvent(s: Http2ClientStream, id: i32, code: i64, byPeer: boolean): i32 {
    this.stream = id
    this.errorCode = code
    this.resetByPeer = byPeer
    this.notProcessed = !s.answered && code === toI64(H2_REFUSED_STREAM)
    return H2_CLIENT_RESET
  }

  /** A frame on stream `id`, which has no slot: a connection error when it was never opened (§5.1), else dropped. */
  private unknownStream(id: i32): i32 {
    return this.isIdle(id) ? this.fail(H2_PROTOCOL_ERROR) : H2_CLIENT_NEED_MORE
  }

  /** Resets `s` for a rule the server broke on it (§5.4.2), at the cost of one reset. */
  private streamError(s: Http2ClientStream, code: i32): i32 {
    const id: i32 = s.id
    this.writeWord(H2_FRAME_RST_STREAM, id, toI64(code))
    // Not remembered as closed: frames the server sent before the RST_STREAM reached it are dropped.
    this.release(s)
    const charged: i32 = this.chargeReset()
    return charged === H2_CLIENT_NEED_MORE ? this.resetEvent(s, id, toI64(code), false) : charged
  }

  /** The next stream the server's GOAWAY left out, as an `H2_CLIENT_RESET`: not processed, unless it was answered. */
  private drain(): i32 {
    for (const s of this.streams) {
      const id: i32 = s.id
      if (id > this.lastStreamId) {
        this.release(s)
        return this.resetEvent(s, id, toI64(H2_REFUSED_STREAM), false)
      }
    }
    this.draining = false
    return H2_CLIENT_NEED_MORE
  }

  // ---- Reading ------------------------------------------------------------------

  /**
   * Reads frames until one means something to the program, and answers its event; the module comment
   * says what each sets.
   *
   * @returns an `H2_CLIENT_*` event: `H2_CLIENT_NEED_MORE` when the input holds no whole frame or the
   *   output has too little room for what one could make the connection send, and `H2_CLIENT_ERROR` on
   *   every call once the connection has failed
   */
  next(): i32 {
    if (this.state === H2_CLIENT_STATE_FAILED) {
      // `fail` left its code in `errorCode`, and every open stream is lost, those a GOAWAY left out among them.
      return H2_CLIENT_ERROR
    }
    if (this.draining) {
      const left: i32 = this.drain()
      if (left !== H2_CLIENT_NEED_MORE) {
        return left
      }
    }
    while (true) {
      if (this.room() < H2_CLIENT_CONTROL_RESERVE) {
        return H2_CLIENT_NEED_MORE
      }
      const { inputStart: start, inputEnd: end } = this
      const available: i32 = start >= 0 && end >= 0 ? end - start : 0
      const f: Http2Frame = this.frame
      if (!readHeader(f, this.input, start, available)) {
        return H2_CLIENT_NEED_MORE
      }
      if (f.length > this.config.maxFrameSize) {
        return this.fail(H2_FRAME_SIZE_ERROR)
      }
      const frameSize: i64 = toI64(H2_FRAME_HEADER_SIZE) + toI64(f.length)
      if (toI64(available) < frameSize) {
        return H2_CLIENT_NEED_MORE
      }
      const error: i32 = parseFrame(f, this.input)
      // The whole frame is inside the input, so its end is an i32.
      this.inputStart = toI32(toI64(start) + toI64(toI32(frameSize)))
      if (error !== H2_NO_ERROR) {
        return this.fail(error)
      }
      const event: i32 = this.handleFrame(f)
      if (event !== H2_CLIENT_NEED_MORE) {
        return event
      }
    }
  }

  /** One whole frame, its layout checked: the order rules of §3.4 and §6.10, then its handler. */
  private handleFrame(f: Http2Frame): i32 {
    const type: i32 = f.type
    if (this.blockStream !== 0 && (type !== H2_FRAME_CONTINUATION || f.streamId !== this.blockStream)) {
      return this.fail(H2_PROTOCOL_ERROR)
    }
    if (this.state === H2_CLIENT_STATE_SETTINGS) {
      // The server's preface is a SETTINGS frame that is not an acknowledgement.
      if (type !== H2_FRAME_SETTINGS || f.has(H2_FLAG_ACK)) {
        return this.fail(H2_PROTOCOL_ERROR)
      }
      this.state = H2_CLIENT_STATE_OPEN
    }
    switch (type) {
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
        // SETTINGS_ENABLE_PUSH of 0 went first, so no push is ever allowed (§8.4).
        return this.fail(H2_PROTOCOL_ERROR)
      case H2_FRAME_PING:
        if (!f.has(H2_FLAG_ACK)) {
          this.writeFrame(
            H2_FRAME_PING,
            H2_FLAG_ACK,
            H2_CLIENT_ZERO,
            this.input,
            f.contentStart,
            f.contentLength
          )
        }
        return H2_CLIENT_NEED_MORE
      case H2_FRAME_GOAWAY:
        return this.handleGoaway(f)
      case H2_FRAME_WINDOW_UPDATE:
        return this.handleWindowUpdate(f)
      case H2_FRAME_CONTINUATION:
        return this.handleContinuation(f)
      default:
        // A frame of an unknown type is dropped (§4.1).
        return H2_CLIENT_NEED_MORE
    }
  }

  /** Hands `n` received bytes back to the connection's window, with a WINDOW_UPDATE once half a window is owed. */
  private credit(n: i32): void {
    this.recvUnacked = addHeld(this.recvUnacked, toI64(n))
    const half: i64 = toI64(this.config.connectionWindowSize / 2)
    if (this.recvUnacked > toI64(0) && this.recvUnacked >= half) {
      this.writeWord(H2_FRAME_WINDOW_UPDATE, H2_CLIENT_ZERO, this.recvUnacked)
      this.recvWindow = addHeld(this.recvWindow, this.recvUnacked)
      this.recvUnacked = 0
    }
  }

  /** Hands `n` received bytes back to the window of `s`, with a WINDOW_UPDATE once half a window is owed. */
  private creditStream(s: Http2ClientStream, n: i32): void {
    // Below half a window owed plus one frame's bytes: the i64 sum fits back in an i32.
    s.recvUnacked = toI32(toI64(s.recvUnacked) + toI64(n))
    if (s.recvUnacked > 0 && s.recvUnacked >= this.config.initialWindow / 2) {
      this.writeWord(H2_FRAME_WINDOW_UPDATE, s.id, toI64(s.recvUnacked))
      s.recvWindow = addHeld(s.recvWindow, toI64(s.recvUnacked))
      s.recvUnacked = 0
    }
  }

  /** DATA (§6.1): both windows pay for the whole payload, padding included, whatever becomes of it. */
  private handleData(f: Http2Frame): i32 {
    const { streamId: id, length: size } = f
    const s: Http2ClientStream | null = this.find(id)
    if (s === null && this.isIdle(id)) {
      return this.fail(H2_PROTOCOL_ERROR)
    }
    if (toI64(size) > this.recvWindow) {
      return this.fail(H2_FLOW_CONTROL_ERROR)
    }
    this.recvWindow = subtractHeld(this.recvWindow, toI64(size))
    this.credit(size)
    if (s === null) {
      if (!this.wasClosed(id)) {
        return H2_CLIENT_NEED_MORE
      }
      // The program was told this stream is over, so the RST_STREAM and its charge are all there is.
      this.writeWord(H2_FRAME_RST_STREAM, id, toI64(H2_STREAM_CLOSED))
      return this.chargeReset()
    }
    const end: boolean = f.has(H2_FLAG_END_STREAM)
    const received: i64 = addHeld(s.received, toI64(f.contentLength))
    const error: i32 = this.dataError(s, size, received, end)
    if (error !== H2_NO_ERROR) {
      return this.streamError(s, error)
    }
    s.recvWindow = subtractHeld(s.recvWindow, toI64(size))
    s.received = received
    this.stream = id
    this.endStream = end
    this.dataStart = f.contentStart
    this.dataLength = f.contentLength
    if (end) {
      this.remoteEnd(s)
      return H2_CLIENT_DATA
    }
    this.creditStream(s, size)
    return f.contentLength === 0 ? H2_CLIENT_NEED_MORE : H2_CLIENT_DATA
  }

  /** The stream error a DATA of `size` bytes makes on `s`, once `received` body bytes are in, or `H2_NO_ERROR`. */
  private dataError(s: Http2ClientStream, size: i32, received: i64, end: boolean): i32 {
    if (s.remoteEnded) {
      return H2_STREAM_CLOSED
    }
    if (!s.responded) {
      return H2_PROTOCOL_ERROR
    }
    if (toI64(size) > s.recvWindow) {
      return H2_FLOW_CONTROL_ERROR
    }
    const declared: i64 = s.contentLength
    const wrong: boolean = declared >= toI64(0) && (received > declared || (end && received !== declared))
    return wrong ? H2_PROTOCOL_ERROR : H2_NO_ERROR
  }

  /** Appends a fragment of a header block; a block past `maxHeaderBlock` or `H2_CLIENT_MAX_FRAGMENTS` ends the connection. */
  private gather(f: Http2Frame): boolean {
    // Past H2_CLIENT_MAX_FRAGMENTS the connection fails just below, so the i64 count fits back in an i32.
    this.blockFragments = toI32(toI64(this.blockFragments) + toI64(1))
    if (this.blockFragments > H2_CLIENT_MAX_FRAGMENTS) {
      return false
    }
    const start: i32 = this.blockLength
    const n: i32 = f.contentLength
    // The block buffer is `maxHeaderBlock` bytes, so a fragment that does not fit in what is left is past it.
    if (!tryCopyBytes(this.block, start, this.input, f.contentStart, n)) {
      return false
    }
    // The copy fitted, so `start + n` is at most the buffer's length and stays an i32.
    this.blockLength = toI32(toI64(start) + toI64(n))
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
    return f.has(H2_FLAG_END_HEADERS) ? this.endBlock() : H2_CLIENT_NEED_MORE
  }

  /**
   * A whole header block: decoded first, whatever becomes of its stream,
   * because the decoder's table must stay in step with the server's encoder
   * (§4.3); then a response head, or trailers.
   */
  private endBlock(): i32 {
    const id: i32 = this.blockStream
    this.blockStream = 0
    // The decoder takes back the arrays the last fields point into, so those
    // fields go first: a stale read finds nothing, never this block's octets.
    this.fields.clear()
    const decoded: i32 = this.decoder.decode(this.block, H2_CLIENT_ZERO, this.blockLength)
    if (decoded < 0) {
      // A block past the decoder's copy budget is valid HPACK used as a lever, not a broken one (§10.5).
      return this.fail(decoded === HPACK_ERR_COPY_BUDGET ? H2_ENHANCE_YOUR_CALM : H2_COMPRESSION_ERROR)
    }
    const s: Http2ClientStream | null = this.find(id)
    if (s === null) {
      if (this.isIdle(id)) {
        return this.fail(H2_PROTOCOL_ERROR)
      }
      // A stream the client reset, or that a GOAWAY left out, may have had this in flight.
      return this.wasClosed(id) ? this.fail(H2_STREAM_CLOSED) : H2_CLIENT_NEED_MORE
    }
    if (this.blockError !== 0) {
      return this.streamError(s, this.blockError)
    }
    if (s.remoteEnded) {
      return this.streamError(s, H2_STREAM_CLOSED)
    }
    if (decoded === HPACK_LIST_TOO_LARGE) {
      return this.streamError(s, H2_ENHANCE_YOUR_CALM)
    }
    this.stream = id
    this.endStream = this.blockEndStream
    return s.responded ? this.trailers(s) : this.response(s)
  }

  /** Whether the fields just read have a `te`, which only a request may carry (§8.2.2). */
  private hasTe(): boolean {
    return this.fields.get("te") !== null
  }

  /** A response head (§8.3.2): interim ones pass through, and the final one says how long the body may be. */
  private response(s: Http2ClientStream): i32 {
    if (
      this.fields.readResponse(this.decoder.names, this.decoder.values) !== HTTP_FIELDS_OK ||
      this.hasTe()
    ) {
      return this.streamError(s, H2_PROTOCOL_ERROR)
    }
    s.answered = true
    const status: i32 = this.fields.status
    this.status = status
    if (status < 200) {
      // 101 switches protocols, which HTTP/2 does not do (§8.6), and an interim head never ends a stream.
      const wrong: boolean = status === 101 || this.endStream
      return wrong ? this.streamError(s, H2_PROTOCOL_ERROR) : H2_CLIENT_RESPONSE
    }
    s.responded = true
    s.contentLength = this.fields.contentLength
    if (s.connect && status < 300) {
      // Any 2xx makes the stream a tunnel, whose bytes no content-length counts (RFC 9110 §9.3.6).
      s.tunnel = true
      s.contentLength = -1
    } else if (s.head || status === 204 || status === 304) {
      // These have no body, and a content-length is about the one a GET would have had (§8.1.1).
      s.contentLength = 0
    }
    if (this.endStream) {
      if (s.contentLength > toI64(0)) {
        return this.streamError(s, H2_PROTOCOL_ERROR)
      }
      this.remoteEnd(s)
    }
    return H2_CLIENT_RESPONSE
  }

  /** A trailer section (§8.1), which ends the response and so has to carry END_STREAM, and which no tunnel has. */
  private trailers(s: Http2ClientStream): i32 {
    const declared: i64 = s.contentLength
    if (
      s.tunnel ||
      !this.endStream ||
      this.fields.readTrailers(this.decoder.names, this.decoder.values) !== HTTP_FIELDS_OK ||
      this.hasTe() ||
      (declared >= toI64(0) && s.received !== declared)
    ) {
      return this.streamError(s, H2_PROTOCOL_ERROR)
    }
    this.remoteEnd(s)
    return H2_CLIENT_TRAILERS
  }

  /** PRIORITY (§6.3): ignored, but for the stream error a malformed one is. */
  private handlePriority(f: Http2Frame): i32 {
    const s: Http2ClientStream | null = this.find(f.streamId)
    return s !== null && f.streamError !== 0 ? this.streamError(s, f.streamError) : H2_CLIENT_NEED_MORE
  }

  /** RST_STREAM (§6.4): the stream is gone, at the cost of one reset. */
  private handleRstStream(f: Http2Frame): i32 {
    const id: i32 = f.streamId
    const s: Http2ClientStream | null = this.find(id)
    if (s === null) {
      return this.unknownStream(id)
    }
    // A server that has answered in full may ask for the rest of the request to stop (§8.1).
    const enough: boolean = s.remoteEnded && f.errorCode === toI64(H2_NO_ERROR)
    this.close(s)
    const charged: i32 = enough ? H2_CLIENT_NEED_MORE : this.chargeReset()
    if (charged !== H2_CLIENT_NEED_MORE) {
      return charged
    }
    return this.resetEvent(s, id, f.errorCode, true)
  }

  /** SETTINGS (§6.5): the server's take effect in order and are acknowledged; its acknowledgement puts the client's in force. */
  private handleSettings(f: Http2Frame): i32 {
    if (f.has(H2_FLAG_ACK)) {
      this.applyOwnSettings()
      return H2_CLIENT_NEED_MORE
    }
    let window: i64 = this.peerInitialWindow
    let highest: i64 = window
    let streams: i64 = this.peerMaxStreams
    const count: i32 = http2SettingCount(f)
    for (let k: i32 = 0; k < count; k++) {
      const id: i32 = http2SettingId(f, this.input, k)
      const value: i64 = http2SettingValue(f, this.input, k)
      const error: i32 = http2SettingError(id, value)
      if (error !== H2_NO_ERROR) {
        return this.fail(error)
      }
      if (id === H2_SETTINGS_ENABLE_PUSH && value !== toI64(0)) {
        // Only a client may allow pushes (§6.5.2).
        return this.fail(H2_PROTOCOL_ERROR)
      }
      if (id === H2_SETTINGS_HEADER_TABLE_SIZE) {
        // The table starts at 4,096 bytes and is never used, so one update to 0 meets any limit (RFC 7541 §4.2).
        this.owesTableSize = !this.toldTableSize
      } else if (id === H2_SETTINGS_MAX_CONCURRENT_STREAMS) {
        streams = value
      } else if (id === H2_SETTINGS_INITIAL_WINDOW_SIZE) {
        window = value
        highest = Math.max(highest, value)
      } else if (id === H2_SETTINGS_MAX_FRAME_SIZE) {
        // `http2SettingError` holds it to 2^24 - 1.
        this.peerMaxFrameSize = toI32(value)
      }
    }
    if (this.windowPassesMax(highest)) {
      return this.fail(H2_FLOW_CONTROL_ERROR)
    }
    this.writeHeader(H2_CLIENT_ZERO, H2_FRAME_SETTINGS, H2_FLAG_ACK, H2_CLIENT_ZERO)
    let opened: boolean = this.applyWindow(window)
    this.peerMaxStreams = streams
    if (this.openBlocked && toI64(this.active) < streams) {
      this.openBlocked = false
      opened = true
    }
    if (!opened) {
      return H2_CLIENT_NEED_MORE
    }
    this.stream = 0
    return H2_CLIENT_WINDOW
  }

  /** The client's SETTINGS are in force from here: its table size, and its window on the open streams (§6.9.2). */
  private applyOwnSettings(): void {
    this.settingsAcked = true
    // `outOfRange` has checked it. The test is what lets the compiler prove `setSettingsLimit` will not panic.
    const tableSize: i32 = this.config.headerTableSize
    if (tableSize >= 0) {
      this.decoder.setSettingsLimit(tableSize)
    }
    const window: i64 = toI64(this.config.initialWindow)
    const delta: i64 = subtractHeld(window, this.localInitialWindow)
    this.localInitialWindow = window
    for (const s of this.streams) {
      // A free slot's window is set again when it opens.
      s.recvWindow = addHeld(s.recvWindow, delta)
    }
  }

  /**
   * Moves the send window of `s` by `delta`, and answers whether a write it held back may go on. When the
   * connection's own window is spent the write waits for that one instead, whose opening is then the event.
   */
  private growSend(s: Http2ClientStream, delta: i64): boolean {
    s.sendWindow = addHeld(s.sendWindow, delta)
    if (!s.blocked || s.sendWindow <= toI64(0)) {
      return false
    }
    s.blocked = false
    if (this.sendWindow <= toI64(0)) {
      this.sendBlocked = true
      return false
    }
    return true
  }

  /** Moves every open stream's send window to the server's new initial one; answers whether a write one held back may go on. */
  private applyWindow(window: i64): boolean {
    const delta: i64 = subtractHeld(window, this.peerInitialWindow)
    this.peerInitialWindow = window
    let opened: boolean = false
    for (const s of this.streams) {
      if (s.id !== 0) {
        opened = this.growSend(s, delta) || opened
      }
    }
    return opened
  }

  /**
   * Whether SETTINGS_INITIAL_WINDOW_SIZE at `initial` would take an open
   * stream's send window past 2^31 - 1, the connection error of §6.9.2.
   */
  private windowPassesMax(initial: i64): boolean {
    const delta: i64 = subtractHeld(initial, this.peerInitialWindow)
    return this.streams.some((s) => s.id !== 0 && addHeld(s.sendWindow, delta) > toI64(H2_MAX_WINDOW))
  }

  /** GOAWAY (§6.8): no new requests, and the open ones above its last stream are answered next. */
  private handleGoaway(f: Http2Frame): i32 {
    // A later GOAWAY may only lower the last stream: requests above it may already run elsewhere.
    if (this.goawayReceived && f.lastStreamId > this.lastStreamId) {
      return this.fail(H2_PROTOCOL_ERROR)
    }
    this.goawayReceived = true
    this.draining = true
    this.lastStreamId = f.lastStreamId
    this.errorCode = f.errorCode
    this.stream = 0
    return H2_CLIENT_GOAWAY
  }

  /** WINDOW_UPDATE (§6.9): a send window grows, and a write it held back may go on. */
  private handleWindowUpdate(f: Http2Frame): i32 {
    const inc: i64 = toI64(f.increment)
    if (f.streamId === 0) {
      this.sendWindow = addHeld(this.sendWindow, inc)
      if (this.sendWindow > toI64(H2_MAX_WINDOW)) {
        return this.fail(H2_FLOW_CONTROL_ERROR)
      }
      if (this.sendBlocked) {
        this.sendBlocked = false
        this.stream = 0
        return H2_CLIENT_WINDOW
      }
      return H2_CLIENT_NEED_MORE
    }
    const s: Http2ClientStream | null = this.find(f.streamId)
    if (s === null) {
      return this.unknownStream(f.streamId)
    }
    if (f.streamError !== 0) {
      return this.streamError(s, f.streamError)
    }
    if (addHeld(s.sendWindow, inc) > toI64(H2_MAX_WINDOW)) {
      return this.streamError(s, H2_FLOW_CONTROL_ERROR)
    }
    if (!this.growSend(s, inc)) {
      return H2_CLIENT_NEED_MORE
    }
    this.stream = s.id
    return H2_CLIENT_WINDOW
  }

  // ---- Writing ------------------------------------------------------------------

  /** The stream the program may still send on, or `null`. */
  private writable(id: i32): Http2ClientStream | null {
    if (this.state === H2_CLIENT_STATE_FAILED) {
      return null
    }
    const s: Http2ClientStream | null = this.find(id)
    return s !== null && !s.localEnded ? s : null
  }

  /**
   * Encodes `names`/`values`, which the caller has checked, and sends the block as HEADERS on stream
   * `id` and as many CONTINUATION frames as the server's SETTINGS_MAX_FRAME_SIZE needs, with
   * END_STREAM when `endStream`. Answers 0, `H2_CLIENT_INVALID` for a block the output could never
   * hold, or `H2_CLIENT_AGAIN` when it has no room for it yet.
   * Nothing is encoded until it is sure to be sent, so the HPACK state never
   * moves for a block that was not.
   */
  private sendHead(id: i32, names: u8[][], values: u8[][], endStream: boolean): i32 {
    // A literal costs its strings and at most eleven bytes of prefixes; two
    // table size updates are inside the forty-eight on top.
    // The bound is unsigned: it counts bytes the program holds, far below 2^64, so it cannot wrap.
    let bound: u64 = toU64(48)
    for (let k: i32 = 0; k < toI32(names.length) && k < toI32(values.length); k++) {
      bound = bound + toU64(toI64(names[k].length)) + toU64(toI64(values[k].length)) + toU64(11)
    }
    // SETTINGS_MAX_FRAME_SIZE is at least 16,384 from the default and every value the server may send.
    const most: i32 = this.peerMaxFrameSize
    const divisor: u64 = toU64(toI64(most))
    if (most <= 0 || divisor === toU64(0)) {
      return H2_CLIENT_INVALID
    }
    const frames: u64 = bound / divisor + toU64(1)
    const need: u64 = bound + frames * toU64(H2_FRAME_HEADER_SIZE)
    if (need > toU64(toI64(this.bodyRoom()))) {
      return toU64(toI64(this.output.length)) < need + toU64(H2_CLIENT_CONTROL_RESERVE)
        ? H2_CLIENT_INVALID
        : H2_CLIENT_AGAIN
    }
    while (toI32(this.encoded.length) > 0) {
      this.encoded.pop()
    }
    if (this.owesTableSize) {
      this.encoded.push(H2_CLIENT_TABLE_SIZE_ZERO)
      this.owesTableSize = false
      this.toldTableSize = true
    }
    for (let k: i32 = 0; k < toI32(names.length) && k < toI32(values.length); k++) {
      const value: u8[] = values[k]
      // One choice covers the name and the value, so Huffman is taken only
      // when it shortens the value and does not lengthen the name: neither
      // string is then longer than the bound above counted it.
      const name: u8[] = names[k]
      const huffman: boolean =
        hpackHuffmanLength(this.huffman, value, H2_CLIENT_ZERO, toI32(value.length)) < toI32(value.length) &&
        hpackHuffmanLength(this.huffman, name, H2_CLIENT_ZERO, toI32(name.length)) <= toI32(name.length)
      encodeField(this.huffman, this.encoded, name, value, huffman)
    }
    const total: i32 = toI32(this.encoded.length)
    let at: i32 = 0
    let first: boolean = true
    while (first || at < total) {
      // `at` starts at 0 and moves by `chunk`, never past `total`.
      const left: i32 = at >= 0 && total >= 0 ? total - at : 0
      const chunk: i32 = left < most ? left : most
      const end: i32 = toI32(toI64(at) + toI64(chunk))
      const last: boolean = end >= total
      const flags: i32 =
        (last ? H2_FLAG_END_HEADERS : H2_CLIENT_ZERO) |
        (first && endStream ? H2_FLAG_END_STREAM : H2_CLIENT_ZERO)
      const type: i32 = first ? H2_FRAME_HEADERS : H2_FRAME_CONTINUATION
      this.writeFrame(type, flags, id, this.encoded, at, chunk)
      at = end
      first = false
    }
    return 0
  }

  /**
   * Opens a stream and sends a request's header section on it. The block is encoded into the output
   * before this answers, so the arrays may be reused.
   *
   * @param names the field names, lowercase, the pseudo-header fields first: `:method`, `:scheme`,
   *   `:path` and, where there is one, `:authority`; a CONNECT has `:method` and `:authority` alone
   * @param values the value for each name, at the same index
   * @param endStream whether the request has no body; otherwise `writeData` ends it, or
   *   `writeTrailers` unless it is a CONNECT
   * @returns the new stream's identifier, odd and higher than every earlier one; `H2_CLIENT_INVALID` for
   *   fields a request may not carry (names and values of different lengths among them) or a head too
   *   large for the output buffer even when empty; `H2_CLIENT_CLOSED` once the connection has failed, a
   *   GOAWAY went either way, or the identifiers are used up, so the request needs a new connection;
   *   `H2_CLIENT_AGAIN`, nothing sent, when as many streams are open as `maxConcurrentStreams` or the
   *   server allows, or the output has no room yet: try again once a stream has ended, after an
   *   `H2_CLIENT_WINDOW` for stream 0, or once the output has drained
   */
  request(names: u8[][], values: u8[][], endStream: boolean): i32 {
    const last: i32 = this.lastOpened
    if (this.state === H2_CLIENT_STATE_FAILED || this.leaving() || last >= H2_CLIENT_LAST_ID) {
      return H2_CLIENT_CLOSED
    }
    const outgoing: HttpFields = this.outgoing
    if (
      outgoing.readRequest(names, values, false) !== HTTP_FIELDS_OK ||
      httpFieldsCheckOutgoing(outgoing.names, outgoing.values) !== HTTP_FIELDS_OK
    ) {
      return H2_CLIENT_INVALID
    }
    if (toI64(this.active) >= this.peerMaxStreams) {
      this.openBlocked = true
      return H2_CLIENT_AGAIN
    }
    for (const s of this.streams) {
      if (s.id === 0) {
        // `last` is 0 or odd and below 2^31 - 1, so the sum stays an i32.
        const id: i32 = toI32(toI64(last) + toI64(last === 0 ? 1 : 2))
        const result: i32 = this.sendHead(id, names, values, endStream)
        if (result !== 0) {
          return result
        }
        this.open(s, id, endStream)
        return id
      }
    }
    return H2_CLIENT_AGAIN
  }

  /**
   * Ends the request on stream `id` with a trailer section (§8.1), encoded into the output before this
   * answers.
   *
   * @param id the stream to end
   * @param names the trailer field names, lowercase
   * @param values the value for each name, at the same index
   * @returns 0 when the trailers are in the output and the request is ended; `H2_CLIENT_CLOSED` when the
   *   stream has no slot, the client has ended it, or the connection has failed; `H2_CLIENT_INVALID` for
   *   a CONNECT, which `writeData` ends, for fields `httpFieldsCheckOutgoing` refuses (names and values
   *   of different lengths among them) or for a block too large for the output buffer even when empty;
   *   `H2_CLIENT_AGAIN` when the output has no room for it yet, nothing sent
   */
  writeTrailers(id: i32, names: u8[][], values: u8[][]): i32 {
    const s: Http2ClientStream | null = this.writable(id)
    if (s === null) {
      return H2_CLIENT_CLOSED
    }
    if (s.connect || httpFieldsCheckOutgoing(names, values) !== HTTP_FIELDS_OK) {
      return H2_CLIENT_INVALID
    }
    const result: i32 = this.sendHead(id, names, values, true)
    if (result === 0) {
      this.localEnd(s)
    }
    return result
  }

  /**
   * Sends as much of `buf[off, off + len)` on stream `id` as the stream's
   * window, the connection's window, and the output allow, in frames no
   * larger than the server's SETTINGS_MAX_FRAME_SIZE, and answers how much.
   * END_STREAM goes on the last frame when `endStream` and every byte was
   * taken; `len` 0 with `endStream` sends an empty DATA that ends the stream.
   * Answers `H2_CLIENT_AGAIN` when nothing could be taken — after H2_CLIENT_WINDOW for the
   * stream or the connection, or once the output has drained, it may be
   * tried again — and `H2_CLIENT_CLOSED` for a stream
   * that has ended.
   *
   * @param id the stream to send on
   * @param buf the body bytes; copied into the output, so the caller may reuse it once this answers
   * @param off where they start in `buf`
   * @param len how many to send
   * @param endStream whether these bytes end the body
   * @returns how many bytes were taken, from 0 to `len` (0 only when `len` is 0); `H2_CLIENT_AGAIN` when `len`
   *   is above 0 and none were taken, or when `len` is 0 with `endStream` and the empty DATA does not fit
   *   yet; `H2_CLIENT_CLOSED` for a stream with no slot or that the client has ended, and
   *   once the connection has failed; `H2_CLIENT_INVALID` when the bytes do not lie inside `buf`
   */
  writeData(id: i32, buf: readonly u8[], off: i32, len: i32, endStream: boolean): i32 {
    if (!spanInside(buf, off, len)) {
      return H2_CLIENT_INVALID
    }
    const s: Http2ClientStream | null = this.writable(id)
    if (s === null) {
      return H2_CLIENT_CLOSED
    }
    let sent: i32 = 0
    while (sent < len) {
      const body: i32 = this.bodyRoom()
      const room: i32 = body >= 0 && body > H2_FRAME_HEADER_SIZE ? body - H2_FRAME_HEADER_SIZE : 0
      let chunk: i64 = Math.min(toI64(len) - toI64(sent), toI64(this.peerMaxFrameSize))
      chunk = Math.min(chunk, Math.min(s.sendWindow, this.sendWindow))
      chunk = Math.min(chunk, toI64(room))
      if (chunk <= toI64(0)) {
        if (s.sendWindow <= toI64(0)) {
          // With both shut it waits for its own alone: `growSend` turns to the connection's if that is still shut.
          s.blocked = true
        } else if (this.sendWindow <= toI64(0)) {
          this.sendBlocked = true
        }
        break
      }
      const n: i32 = toI32(chunk)
      // `chunk` is at most `len - sent`, so each i64 sum below is inside `buf`'s window and fits an i32.
      const after: i32 = toI32(toI64(sent) + toI64(n))
      const flags: i32 = endStream && after === len ? H2_FLAG_END_STREAM : H2_CLIENT_ZERO
      this.writeFrame(H2_FRAME_DATA, flags, id, buf, toI32(toI64(off) + toI64(sent)), n)
      s.sendWindow = subtractHeld(s.sendWindow, chunk)
      this.sendWindow = subtractHeld(this.sendWindow, chunk)
      sent = after
    }
    if (len === 0 && endStream) {
      if (this.bodyRoom() < H2_FRAME_HEADER_SIZE) {
        return H2_CLIENT_AGAIN
      }
      this.writeFrame(H2_FRAME_DATA, H2_FLAG_END_STREAM, id, buf, off, H2_CLIENT_ZERO)
    }
    if (endStream && sent === len) {
      this.localEnd(s)
    }
    return sent === 0 && len > 0 ? H2_CLIENT_AGAIN : sent
  }

  /**
   * Resets stream `id` with RST_STREAM (§6.4), which cancels the request. No event follows for it, and
   * what the server still had in flight is dropped.
   *
   * @param id the stream to reset
   * @param code the error code sent, such as `H2_CANCEL`
   * @returns 0 when the RST_STREAM is in the output and the stream is gone; `H2_CLIENT_CLOSED` when the
   *   stream has no slot or the connection has failed; `H2_CLIENT_INVALID` for a `code` below 0;
   *   `H2_CLIENT_AGAIN` when the output has no room for it yet
   */
  reset(id: i32, code: i32): i32 {
    const s: Http2ClientStream | null = this.find(id)
    if (this.state === H2_CLIENT_STATE_FAILED || s === null) {
      return H2_CLIENT_CLOSED
    }
    if (code < 0) {
      return H2_CLIENT_INVALID
    }
    // The last bytes are kept for the GOAWAY that ends the connection.
    if (this.room() < H2_CLIENT_CONTROL_RESERVE) {
      return H2_CLIENT_AGAIN
    }
    this.writeWord(H2_FRAME_RST_STREAM, id, toI64(code))
    this.release(s)
    return 0
  }

  /**
   * Says the client is leaving (§6.8). With `H2_NO_ERROR` the open streams finish, `request` opens no
   * more, and `isDone` answers true once the last has closed; any other code ends the connection now, as
   * an error of the server's does.
   *
   * @param code the error code sent
   * @returns 0 when the GOAWAY is in the output, or one with `H2_NO_ERROR` already went;
   *   `H2_CLIENT_CLOSED` once the connection has failed; `H2_CLIENT_INVALID` for a `code` below 0;
   *   `H2_CLIENT_AGAIN` when the output has no room for it yet
   */
  goaway(code: i32): i32 {
    if (this.state === H2_CLIENT_STATE_FAILED) {
      return H2_CLIENT_CLOSED
    }
    if (code < 0) {
      return H2_CLIENT_INVALID
    }
    if (code === H2_NO_ERROR && this.goawaySent) {
      return 0
    }
    if (this.room() < H2_CLIENT_CONTROL_RESERVE) {
      return H2_CLIENT_AGAIN
    }
    if (code !== H2_NO_ERROR) {
      this.fail(code)
      return 0
    }
    return this.sendGoaway(code) ? 0 : H2_CLIENT_AGAIN
  }
}
