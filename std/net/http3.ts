/**
 * `nish/net/http3` — the server side of an HTTP/3 connection (RFC 9114) on
 * the streams of a `QuicConnection` (`nish/net/quic`): the control stream
 * and SETTINGS both ways, the QPACK encoder and decoder streams, requests and
 * responses on bidirectional streams with their bodies streamed both ways,
 * GOAWAY, and RFC 9114's error codes.
 * Field sections are encoded and decoded by `nish/net/qpack` and checked by
 * `nish/net/http-fields`.
 *
 * It is sans-IO in the way the QUIC connection under it is: the carrier
 * hands the `QuicConnection` its datagrams and takes the ones it sends, and
 * this module reads and writes that connection's streams. `nish/net/http3-server`
 * runs it over a UDP socket with ALPN `h3`.
 *
 *     import { Http3Config, Http3Connection, H3_NEED_MORE, H3_ERROR, H3_END } from "nish/net/http3";
 *     import { httpFieldBytes } from "nish/net/http-fields";
 *     import { QuicConnection } from "nish/net/quic";
 *
 *     // Once per slot, beside a server QuicConnection; restart() per connection.
 *     const open = (quic: QuicConnection): Http3Connection => {
 *       return new Http3Connection(new Http3Config(), quic);
 *     }
 *
 *     // After each quic.receive(...):
 *     const serve = (h3: Http3Connection): void => {
 *       const names: u8[][] = [httpFieldBytes("content-type")];
 *       const values: u8[][] = [httpFieldBytes("text/plain")];
 *       const body: u8[] = httpFieldBytes("hello\n");
 *       let event: i32 = h3.next();
 *       while (event !== H3_NEED_MORE && event !== H3_ERROR) {
 *         // H3_REQUEST: h3.stream, h3.fields (method, path, get("accept"))
 *         // H3_DATA: h3.data[h3.dataStart .. h3.dataStart + h3.dataLength)
 *         if (event === H3_END) {   // the request is whole: respond
 *           h3.respond(h3.stream, 200, names, values, false);
 *           h3.writeData(h3.stream, body, 0, toI32(body.length), true);   // answers how much it took
 *         }
 *         event = h3.next();
 *       }
 *     }
 *
 * **Events.**
 *
 *  `next()` reads the streams the QUIC connection has news for and answers the
 *  first thing that means something to the program:
 *  - `H3_REQUEST` (a request's field section, in `fields`),
 *  - `H3_DATA` (a piece of its body, a window onto `data` valid until the next
 *    call),
 *  - `H3_TRAILERS`,
 *  - `H3_END` (the request ended, and its `content-length`, if any, matched),
 *  - `H3_RESET` (the stream is gone: the client reset it or stopped it, or it
 *    broke a rule that resets it — `errorCode` says which, `resetByPeer` who),
 *  - `H3_WRITABLE` (a stream whose write was held back can take more),
 *  - `H3_GOAWAY` (the client is going away; `lastStreamId` is its push ID),
 *  - and `H3_ERROR`, final: the connection broke a rule, it is closed with
 *    `errorCode`, and every later call answers it again.
 *
 *  `H3_NEED_MORE` asks for more datagrams. A request's events come in order —
 *  REQUEST, DATA…, TRAILERS, END — and after `H3_RESET` its stream has no more.
 *
 * **Back-pressure** is QUIC's flow control. A body is read only as the
 * program calls `next()`, `bodyChunk` bytes at most at a time, and QUIC gives
 * the client more credit only as its receive buffer is read. `writeData`
 * takes as much as the stream's send buffer has room for and answers how much;
 * when it took less, `H3_WRITABLE` names the stream once acknowledgements free
 * room. HEADERS and trailers go whole or not at all (`H3_AGAIN`).
 *
 * **ALPN.** A QUIC connection whose handshake chose anything but `h3` is
 * closed with CRYPTO_ERROR no_application_protocol (0x0178) on the first
 * `next()` after it connects, before any HTTP/3 byte (§3.1).
 *
 * **Streams** (§6). The connection opens its control stream, sends SETTINGS
 * first on it (SETTINGS_QPACK_MAX_TABLE_CAPACITY 0, SETTINGS_QPACK_BLOCKED_STREAMS
 * 0 and SETTINGS_MAX_FIELD_SECTION_SIZE), and opens its QPACK encoder and
 * decoder streams with their types. The decoder stream carries nothing more;
 * the encoder stream carries the `date` of a second with two responses or
 * more, once, to a client whose SETTINGS allow a table. The client's encoder
 * and decoder streams go to `nish/net/qpack`.
 * A unidirectional stream of a type it does not know is asked to stop
 * (H3_STREAM_CREATION_ERROR) and read to its end (§6.2).
 *
 * **What it refuses.**
 *
 *  A connection error closes the QUIC connection with the code:
 *  - a second control, encoder or decoder stream, or a push stream from a client
 *    (H3_STREAM_CREATION_ERROR, §6.2.1, §6.2.2);
 *  - a control stream whose first frame is not SETTINGS (H3_MISSING_SETTINGS);
 *  - the end, reset or STOP_SENDING of any critical stream, either side's
 *    (H3_CLOSED_CRITICAL_STREAM);
 *  - a frame where it may not be — DATA or HEADERS on the control stream, a
 *    control frame on a request stream, a second SETTINGS, DATA before HEADERS,
 *    anything but the end after trailers, any PUSH_PROMISE from a client, and an
 *    HTTP/2 type HTTP/3 reserves (H3_FRAME_UNEXPECTED, §7.2.8);
 *  - a frame cut off by its stream's end or a payload of the wrong length
 *    (H3_FRAME_ERROR, §7.1);
 *  - a SETTINGS frame `nish/net/http3-frame` refuses (H3_SETTINGS_ERROR);
 *  - a GOAWAY whose push ID rose, a MAX_PUSH_ID that fell, a CANCEL_PUSH past
 *    the push IDs allowed (H3_ID_ERROR, §5.2, §7.2.7, §7.2.3);
 *  - a control frame past `H3_CONTROL_FRAME_MAX` (H3_EXCESSIVE_LOAD);
 *  - a request reset past what `resetBudget` allows — by the client, or by
 *    this side for a stream error or a 431 the client caused, net of the
 *    requests this side answered (H3_EXCESSIVE_LOAD, §10.5);
 *  - and QPACK's three.
 *
 *  A stream error resets one request, both ways, and the connection lives: a
 *  field section `nish/net/http-fields` refuses, and a body that disagrees with
 *  `content-length` (H3_MESSAGE_ERROR, §4.1.2); a request stream that ends
 *  before its HEADERS (H3_REQUEST_INCOMPLETE, §4.1.1); a request on a stream at
 *  or past the ID of the GOAWAY this side sent (H3_REQUEST_REJECTED, §5.2). A
 *  request whose field section is longer than `maxFieldSectionSize` — the frame,
 *  or the section once decoded — is answered with a 431, never reaches the
 *  program, and its stream is asked to stop with H3_NO_ERROR (§4.2.2, §4.1.2).
 *
 * **No server push.** It never sends PUSH_PROMISE; a client's MAX_PUSH_ID is
 * allowed, checked and ignored.
 *
 * **Caps are start-up numbers**, all in `Http3Config`. The stream state for
 * every QUIC stream slot and the control frame are made by the constructor;
 * the body chunk and the field section are borrowed, around one read, from
 * pools that a server's connections share and that a standalone
 * connection keeps one buffer each of. A field section's
 * names and values are copied into arrays the connection keeps, which grow to
 * the largest section seen and are then reused, so a warm connection
 * allocates nothing per request (`docs/security/http3.md`, H3-2). A peer's
 * counters saturate, and the lookup of a stream's state is the QUIC
 * connection's own hash index (`QuicStreams.slotOf`), never a scan.
 *
 * **Extended CONNECT and WebTransport.** With `extendedConnect` the connection
 * sends SETTINGS_ENABLE_CONNECT_PROTOCOL 1 and a request may carry `:protocol`
 * (RFC 9220); without it `:protocol` is malformed, H3_MESSAGE_ERROR.
 *
 *  `webtransportSessions` above 0 turns that on and also sends
 *  SETTINGS_H3_DATAGRAM 1, draft-02's SETTINGS_ENABLE_WEBTRANSPORT 1 and
 *  draft-07's SETTINGS_WEBTRANSPORT_MAX_SESSIONS, and `nish/net/webtransport`
 *  runs its sessions on top: a request then waits for the client's SETTINGS
 *  (draft-02 §3.1), and a stream that opens with WebTransport's unidirectional
 *  type (0x54) or bidirectional signal (0x41) is read as far as its session ID,
 *  held unread and named in `H3_STREAM` until the program calls `acceptStream`
 *  (its bytes then come as H3_DATA, H3_END, H3_RESET and H3_STOPPED, and
 *  `writeStream` writes them as they are) or `refuseStream`.
 *
 *  `openStream` opens one of this side's; `writeDataWhole` writes a capsule; a
 *  GOAWAY still lets a session's new stream in, and `H3_DROPPED` names a request
 *  stream that ended before its request reached the program. The client's
 *  SETTINGS_ENABLE_CONNECT_PROTOCOL and SETTINGS_H3_DATAGRAM must be 0 or 1
 *  (H3_SETTINGS_ERROR), a session ID that is no client-initiated bidirectional
 *  stream is H3_ID_ERROR, and the signal anywhere but a stream's start is
 *  H3_FRAME_ERROR. Holding every request, not only an extended CONNECT, until
 *  the client's SETTINGS keeps a decoded field section from having to be held
 *  per stream; it costs a request only when the client's control stream is lost
 *  or reordered.
 *
 * Private helpers share the importing program's flat symbol namespace
 * (`docs/wp26-stdlib.md` §3e), which is why each one carries the module's name.
 *
 * **The Date.** A response carries the `date` in `conn.date`, 29 bytes of
 * IMF-fixdate, right after `:status`, unless the program's fields hold their
 * own; trailers carry none. It counts against the peer's
 * SETTINGS_MAX_FIELD_SECTION_SIZE. A bare connection has no clock, so `date`
 * starts empty and nothing is sent; `Http3Server` fills it from its
 * `HttpDate` (RFC 9110 §6.6.1). When the client's SETTINGS allow a QPACK
 * table, the second response of a second puts the date in it, and each later
 * one names it in a byte once the client has acknowledged it.
 *
 * Written from RFC 9114 and RFC 9204, not ported from another implementation.
 */
import {
  HTTP_FIELDS_OK,
  HttpFields,
  httpFieldBytes,
  httpFieldSensitive,
  httpFieldsCheckOutgoing,
} from "nish/net/http-fields"
import {
  QPACK_FIELD_OVERHEAD,
  QPACK_OK,
  QPACK_SECTION_TOO_LARGE,
  QpackDecoder,
  QpackEncoder,
} from "nish/net/qpack"
import {
  H3_CLOSED_CRITICAL_STREAM,
  H3_EXCESSIVE_LOAD,
  H3_FRAME_WEBTRANSPORT_STREAM,
  H3_FRAME_CANCEL_PUSH,
  H3_FRAME_DATA,
  H3_FRAME_ERROR,
  H3_FRAME_GOAWAY,
  H3_FRAME_HEADERS,
  H3_FRAME_MAX_PUSH_ID,
  H3_FRAME_PUSH_PROMISE,
  H3_FRAME_SETTINGS,
  H3_FRAME_UNEXPECTED,
  H3_ID_ERROR,
  H3_INTERNAL_ERROR,
  H3_MESSAGE_ERROR,
  H3_MISSING_SETTINGS,
  H3_NO_ERROR,
  H3_REQUEST_CANCELLED,
  H3_REQUEST_INCOMPLETE,
  H3_REQUEST_REJECTED,
  H3_SETTINGS_ENABLE_CONNECT_PROTOCOL,
  H3_SETTINGS_ENABLE_WEBTRANSPORT,
  H3_SETTINGS_ERROR,
  H3_SETTINGS_H3_DATAGRAM,
  H3_SETTINGS_MAX_FIELD_SECTION_SIZE,
  H3_SETTINGS_OK,
  H3_SETTINGS_QPACK_BLOCKED_STREAMS,
  H3_SETTINGS_QPACK_MAX_TABLE_CAPACITY,
  H3_SETTINGS_WEBTRANSPORT_MAX_SESSIONS,
  H3_STREAM_CONTROL,
  H3_STREAM_CREATION_ERROR,
  H3_STREAM_PUSH,
  H3_STREAM_QPACK_DECODER,
  H3_STREAM_QPACK_ENCODER,
  H3_STREAM_WEBTRANSPORT,
  H3_WT_SESSION_GONE,
  Http3FrameHeader,
  Http3Settings,
  h3Count,
  h3FrameHeaderSize,
  h3PutFrameHeader,
  h3PutIdFrame,
  h3PutSettings,
  h3PutVarint,
  h3ReadFrameHeader,
  h3ReadIdPayload,
  h3ReadSettings,
  h3ReadVarint,
  h3ReservedHttp2Frame,
  h3VarintLength,
} from "nish/net/http3-frame"
import { QUIC_STATE_CONNECTED, QuicConnection, QuicServerConfig, quicConnConfigFits } from "nish/net/quic"
import {
  QUIC_STREAM_END,
  QUIC_STREAM_ERR_RESET,
  QUIC_STREAM_ERR_UNKNOWN,
  QuicStream,
  quicStreamGrowFree,
} from "nish/net/quic-stream"
import { quicVarintPut } from "nish/net/quic-packet"
import { BufferPool } from "nish/net/buffer-pool"
import { tryCopyBytes } from "nish/bytes"

/** The ALPN protocol identifier of HTTP/3 (RFC 9114 §3.1). */
export const H3_ALPN: string = "h3"

/** `next` has nothing more until more datagrams arrive. */
export const H3_NEED_MORE: i32 = 0
/** A request's field section: `stream`, `fields`. */
export const H3_REQUEST: i32 = 1
/** Request body bytes: `stream`, `data[dataStart .. dataStart + dataLength)`. */
export const H3_DATA: i32 = 2
/** A trailer section: `stream`, `fields`. */
export const H3_TRAILERS: i32 = 3
/** The request ended whole: `stream`. */
export const H3_END: i32 = 4
/** The stream is gone: `stream`, `errorCode`, `resetByPeer`. */
export const H3_RESET: i32 = 5
/** A stream whose write was held back can take more: `stream`. */
export const H3_WRITABLE: i32 = 6
/** The client sent GOAWAY: `lastStreamId`, its push ID. */
export const H3_GOAWAY: i32 = 7
/** The connection failed with `errorCode` and is closed. Final. */
export const H3_ERROR: i32 = 8
/**
 * A WebTransport stream arrived (only with `webtransportSessions` on):
 * `stream`, and `session`, the session ID its first bytes named. It is held,
 * unread, until the program calls `acceptStream` or `refuseStream`.
 */
export const H3_STREAM: i32 = 9
/** The client sent STOP_SENDING for a WebTransport stream this side writes, and QUIC reset it: `stream`, `errorCode`. */
export const H3_STOPPED: i32 = 10
/**
 * A request stream ended before its request reached the program (only with
 * `webtransportSessions` on): `stream`. Nothing is owed the program; a
 * WebTransport layer lets go of the streams that waited for it as a session.
 */
export const H3_DROPPED: i32 = 11

/** A write that can take nothing yet: Linux's EAGAIN, as `nish:net` spells it. */
export const H3_AGAIN: i32 = -11
/** A write of fields or a status the program may not send, or out of order: Linux's EINVAL. */
export const H3_INVALID: i32 = -22
/** A write to a stream that is not an open request: Linux's EPIPE. */
export const H3_CLOSED: i32 = -32
/** A field section past what the client takes, or past a stream's buffer: Linux's EMSGSIZE. */
export const H3_TOO_LARGE: i32 = -90

/** CRYPTO_ERROR with TLS's no_application_protocol alert (RFC 9001 §4.8): a handshake that did not choose `h3`. */
export const H3_NO_APPLICATION_PROTOCOL: i64 = 0x0178

/** The largest control-stream frame read whole: SETTINGS, GOAWAY, MAX_PUSH_ID, CANCEL_PUSH. */
export const H3_CONTROL_FRAME_MAX: i32 = 1024

/** The most WebTransport sessions a configuration may advertise. */
export const H3_MAX_SESSIONS: i32 = 256

/** The request streams' phases, and the unidirectional streams'. */
const H3_PHASE_HEADERS: i32 = 0
const H3_PHASE_BODY: i32 = 1
const H3_PHASE_TRAILED: i32 = 2
const H3_PHASE_SKIP: i32 = 3
const H3_PHASE_DISCARD: i32 = 4
const H3_PHASE_DONE: i32 = 5
const H3_PHASE_UNI_TYPE: i32 = 6
const H3_PHASE_CONTROL: i32 = 7
const H3_PHASE_ENCODER: i32 = 8
const H3_PHASE_DECODER: i32 = 9
/** A WebTransport unidirectional stream whose session ID is being read, one held for the program, and one read raw. */
const H3_PHASE_WT_SESSION: i32 = 10
const H3_PHASE_WT_HELD: i32 = 11
const H3_PHASE_WT: i32 = 12

/** A stream slot's flags. */
const H3_FLAG_DELIVERED: i32 = 1
const H3_FLAG_HEADERS_SENT: i32 = 2
const H3_FLAG_SEND_DONE: i32 = 4
const H3_FLAG_RECV_DONE: i32 = 8
const H3_FLAG_BLOCKED: i32 = 32
const H3_FLAG_COUNTED: i32 = 64
/** On the ring of streams `next` steps again before asking QUIC, or waiting for the client's SETTINGS. */
const H3_FLAG_AGAIN: i32 = 128
const H3_FLAG_WAITING: i32 = 16
/** A WebTransport stream: its bytes are the session's, read and written raw. */
const H3_FLAG_WT: i32 = 256
/** A request stream past this side's GOAWAY, refused unless its first bytes make it a WebTransport stream. */
const H3_FLAG_LATE: i32 = 512
/** A request already charged to the reset budget: a client's RESET_STREAM and STOP_SENDING on one stream cost one. */
const H3_FLAG_CHARGED: i32 = 1024

/** The connection's states: `i32` constants, not an enum, because the public `state` holds one and callers compare it with 0. */
const H3_STATE_OPEN: i32 = 0
const H3_STATE_FAILED: i32 = 1

/** The clock's modes. */
enum H3Clock {
  /** No `next` has found `h3` chosen yet, so nothing is timed. */
  Off = -1,
  /** No request in hand; timed by `idleTimeout`. */
  Idle = 0,
  /** A request short of its head; timed by `headTimeout` and `idleTimeout`. */
  Head = 1,
  /** Every request in hand past its head; not timed. */
  Busy = 2,
}

/** What `requestFrame` answers when it read a frame header and the stream has more to read. */
const H3_CONTINUE: i32 = -1

/** A frame type no frame has, for a payload being skipped. */
const H3_SKIP_TYPE: i64 = -1

/** A reserved frame type (0x1f * 0 + 0x21) the connection pads a stream's send buffer with to be told when it drains. */
const H3_FILLER_TYPE: i32 = 0x21

/** The room a date's QPACK instructions are given on the encoder stream; `QpackEncoder.insertDate` writes at most 34 bytes. */
const H3_DATE_ROOM: i64 = 64

/** Typed constants, since a bare literal is an `f64` under `--number-mode f64`. */
const H3_ZERO: i32 = 0
const H3_ONE: i32 = 1

const H3_NONE: i64 = -1
const H3_NONE32: i32 = -1
const H3_STATUS_TOO_LARGE: i32 = 431
const H3_DIGIT_ZERO: i32 = 48

/** The largest body chunk or DATA frame a configuration may ask for. */
const H3_MAX_CHUNK: i32 = 1048576

/** The size classes of a field's copy: up to 2^23 bytes, past any stream buffer QUIC allows. */
const H3_FIELD_CLASSES: i32 = 24

/** The bytes a slot keeps for a frame header being read or written. */
const H3_HEAD: i32 = 16

/**
 * The connection's caps, fixed when it is made. `maxFieldSectionSize` is
 * advertised in SETTINGS and is the largest HEADERS frame read and the
 * largest section decoded; `bodyChunk` the most body handed to the program at
 * once; `writeChunk` the largest DATA frame written.
 */
export class Http3Config {
  /** SETTINGS_MAX_FIELD_SECTION_SIZE (§4.2.2): past it a request is answered with a 431. */
  maxFieldSectionSize: i32 = 16384
  /** The body buffer: the largest `H3_DATA` window. */
  bodyChunk: i32 = 16384
  /** The largest DATA frame `writeData` starts. */
  writeChunk: i32 = 16384
  /**
   * The WebTransport sessions this side takes at once
   * (`nish/net/webtransport`), 0 for none. Above 0 it turns on extended
   * CONNECT and sends SETTINGS_H3_DATAGRAM, SETTINGS_ENABLE_WEBTRANSPORT and
   * SETTINGS_WEBTRANSPORT_MAX_SESSIONS, and the QUIC connection must take
   * DATAGRAM frames; at 0 it must not (RFC 9297 §2.1.1).
   */
  webtransportSessions: i32 = 0
  /**
   * The milliseconds a connection may go without progress while no request
   * is in hand before `clock` closes it (H3-5), 1 to 2^31 - 1. Progress is
   * the connection starting, a request's head arriving whole, and the last
   * request in hand finishing. With no request open the close is H3_NO_ERROR;
   * with one still short of its head it is H3_EXCESSIVE_LOAD.
   */
  idleTimeout: i32 = 60000
  /**
   * The milliseconds a request's head may take to arrive whole, from its
   * first byte or the last head before it, before `clock` closes the
   * connection with H3_EXCESSIVE_LOAD (H3-5), 1 to 2^31 - 1. A body that
   * trickles after its head is the program's to time, as a long response is.
   */
  headTimeout: i32 = 30000
  /**
   * Whether `:protocol` is accepted (RFC 9220's extended CONNECT), and
   * SETTINGS_ENABLE_CONNECT_PROTOCOL sent. WebTransport turns it on.
   */
  extendedConnect: boolean = false
  /**
   * How many requests may be reset before the connection is closed with
   * H3_EXCESSIVE_LOAD, net of those this side answered: each request the
   * client resets or stops, and each this side resets for a stream error or
   * answers with a 431, costs one; each response this side ends with a FIN
   * earns one back, up to this. Rapid reset (CVE-2023-44487) and MadeYouReset
   * (CVE-2025-8671) over HTTP/3.
   */
  resetBudget: i32 = 100
}

/** Why `value` is not in `[low, high]`, or "" when it is. */
const http3CapFault = (what: string, value: i64, low: i64, high: i64): string =>
  value < low || value > high ? `Http3Connection: ${what} of ${value}, outside ${low} to ${high}` : ""

/**
 * Why `config` cannot run over a QUIC connection whose stream table has
 * `bufferSize`-byte buffers, `bidi` client bidirectional, `uni` client
 * unidirectional and `local` own streams, a `windowData`-byte connection
 * window, and datagram rings exactly when `datagrams`, or "" when it can.
 */
const http3ShapeFault = (
  config: Http3Config,
  bufferSize: i64,
  bidi: i64,
  uni: i64,
  local: i64,
  windowData: i64,
  datagrams: boolean
): string => {
  // The most a section may be: half a buffer less a frame header.
  const room: i64 = bufferSize / 2 - toI64(H3_HEAD)
  // A HEADERS frame is read once all of it is in the stream's buffer, and QUIC
  // gives more credit only once half a buffer has been read, so the frame
  // may be at most half a buffer, its header aside, or it could stall.
  const caps: string[] = [
    http3CapFault("maxFieldSectionSize", toI64(config.maxFieldSectionSize), toI64(1), room),
    http3CapFault("the QUIC bidirectional stream limit", bidi, toI64(0), toI64(1024)),
    http3CapFault("bodyChunk", toI64(config.bodyChunk), toI64(1), toI64(H3_MAX_CHUNK)),
    http3CapFault("writeChunk", toI64(config.writeChunk), toI64(1), toI64(H3_MAX_CHUNK)),
    http3CapFault("the QUIC unidirectional stream limit", uni, toI64(3), toI64(1024)),
    http3CapFault("the QUIC local stream limit", local, toI64(3), toI64(1024)),
    http3CapFault(
      "webtransportSessions",
      toI64(config.webtransportSessions),
      toI64(0),
      toI64(H3_MAX_SESSIONS)
    ),
    http3CapFault("resetBudget", toI64(config.resetBudget), toI64(0), toI64(2147483647)),
    http3CapFault("idleTimeout", toI64(config.idleTimeout), toI64(1), toI64(2147483647)),
    http3CapFault("headTimeout", toI64(config.headTimeout), toI64(1), toI64(2147483647)),
  ]
  for (const fault of caps) {
    if (fault.length > 0) {
      return fault
    }
  }
  // The connection's credit too: every request stream may hold a HEADERS
  // frame not yet whole, and QUIC raises MAX_DATA once half the window is read.
  // The window must hold `bidi` times `each`; dividing tests that with no product to overflow.
  const each: i64 = toI64(2) * toI64(config.maxFieldSectionSize) + toI64(2) * toI64(H3_HEAD)
  if (bidi > 0 && windowData / bidi < each) {
    return `Http3Connection: a connection window of ${windowData}, under ${each} bytes for each of ${bidi} request streams' field sections`
  }
  // RFC 9297 §2.1.1: QUIC datagrams carry HTTP datagrams, which only WebTransport uses here.
  if (config.webtransportSessions > 0 && !datagrams) {
    return "Http3Connection: WebTransport needs QUIC datagrams, and the QUIC maxDatagramFrameSize is 0"
  }
  if (config.webtransportSessions === 0 && datagrams) {
    return "Http3Connection: QUIC datagrams advertised with WebTransport off (webtransportSessions 0)"
  }
  return ""
}

/**
 * Why `config` over `quic` is not a connection this module can run, or ""
 * when it is: the rules the `Http3Connection` constructor documents, the
 * first broken one named.
 */
const http3ConnectionFault = (config: Http3Config, quic: QuicConnection): string =>
  http3ShapeFault(
    config,
    toI64(quic.streams.bufferSize),
    quic.streams.maxBidi,
    quic.streams.maxUni,
    quic.streams.localStreams,
    quic.streams.windowData,
    quic.datagramsIn.capacity() > 0
  )

/**
 * Why `config` is not an HTTP/3 configuration every `Http3Connection` over a
 * `QuicConnection` made under `quicConfig` can run, or "" when it is: the
 * `fault` each such connection would name, read from the two configurations
 * before any connection is made. A `quicConfig` `QuicConnection` itself
 * refuses is named as that.
 * @param config The HTTP/3 configuration each connection would keep.
 * @param quicConfig The QUIC configuration each connection's `QuicConnection` would be made under.
 * @returns The first rule broken, or "" when there is none.
 */
export const http3ConfigFault = (config: Http3Config, quicConfig: QuicServerConfig): string => {
  if (!quicConnConfigFits(quicConfig)) {
    return "Http3Connection: the QUIC configuration has limits QuicConnection refuses, so it gets no streams"
  }
  // The stream table and datagram rings `QuicConnection` makes under a configuration that fits.
  return http3ShapeFault(
    config,
    quicConfig.maxStreamData,
    quicConfig.maxStreamsBidi,
    quicConfig.maxStreamsUni,
    quicConfig.localStreams,
    quicConfig.maxData,
    quicConfig.maxDatagramFrameSize > 0
  )
}

/**
 * The millisecond `wait` after `since`. The sum is taken in `f64`, exact for
 * any clock below 2^53 ms, and saturates at the last millisecond an `i64`
 * holds: a deadline no clock reaches, where the `i64` sum would overflow.
 */
const http3Deadline = (since: i64, wait: i32): i64 => toI64(toF64(since) + toF64(wait))

/** Whether one of `names` is `date` in any ASCII case (RFC 9110 §5.1). */
const http3NamesHoldDate = (names: u8[][]): boolean => {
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

/** Empties `bytes`, keeping its storage for the next fill. */
const http3Empty = (bytes: u8[]): void => {
  while (toI32(bytes.length) > 0) {
    bytes.pop()
  }
}

/** Empties `list`, keeping its storage for the next fill. */
const http3EmptyList = (list: u8[][]): void => {
  while (toI32(list.length) > 0) {
    list.pop()
  }
}

/** Whether `id` is a stream the client opened carrying data both ways: a request stream. */
const http3IsRequest = (id: i64): boolean => (id & 3) === 0

/** The smaller of two `i64`s. */
const http3Min = (a: i64, b: i64): i64 => (a < b ? a : b)

/**
 * One HTTP/3 connection, server side, over `quic`. The fields after the
 * buffers are the last event's; the module comment says which event sets
 * which.
 */
export class Http3Connection {
  // Pointers and 64-bit fields first, then 32-bit ones, then flags: the
  // order the layout packs without padding.
  /** @internal Read by `webtransport.ts` for `webtransportSessions`; callers keep their own `Http3Config`. */
  config: Http3Config
  /** The QUIC connection this one runs on, given to the constructor and kept for its life. */
  quic: QuicConnection
  /**
   * The QPACK decoder of the client's field sections, at dynamic table capacity 0; it also reads the
   * client's encoder stream.
   */
  decoder: QpackDecoder
  /** The QPACK encoder of this side's field sections; it also reads the client's decoder stream. */
  encoder: QpackEncoder
  /** The last request's or trailers' fields, valid until the next of either. */
  fields: HttpFields
  /** The client's SETTINGS. */
  peer: Http3Settings
  private header: Http3FrameHeader
  /**
   * H3_DATA's bytes, and where a payload being skipped is read to: a
   * `bodyChunk`-byte buffer borrowed from `dataPool` for the read that needs
   * it and held while an H3_DATA window is live, else an empty array. Any
   * event but H3_DATA gives the buffer back, zeroed as far as reads wrote.
   */
  data: u8[]
  /** A HEADERS payload read whole, for the decoder: a buffer borrowed from `sectionPool` around one read and decode, else `none`. */
  private section: u8[]
  /** The empty array `data` and `section` are while they hold nothing borrowed. */
  private none: u8[]
  /** Where `data` is borrowed from: the connection's own pool until its server lends it the server's. */
  dataPool: BufferPool
  /**
   * Where the buffer a HEADERS payload is read into whole, for the decoder, is borrowed from around one
   * read and decode: the connection's own pool until its server lends it the server's.
   */
  sectionPool: BufferPool
  /** A control frame's payload, read whole. */
  private control: u8[]
  /** Frame headers, SETTINGS and GOAWAY on their way out. */
  private scratch: u8[]
  /** Zeros, the payload of a filler frame. */
  private zeros: u8[]
  /** A response's field section, encoded, emptied and reused. */
  private encoded: u8[]
  /** Copies of the decoded names and values, in arrays by size class (`copyOf`), and the lists handed to `fields`. */
  private pools: u8[][][]
  private poolUsed: i32[]
  private nameList: u8[][]
  private valueList: u8[][]
  private statusName: u8[]
  private statusValue: u8[]
  /**
   * The `date` every response carries (RFC 9110 §6.6.1), as the 29 bytes of
   * an IMF-fixdate, or empty for none. A bare connection has no clock, so it
   * starts empty; `Http3Server` points it at its `HttpDate`'s bytes, which
   * that rewrites in place once a second.
   */
  date: u8[]
  /** The bytes of `date`, the field's name, made once. */
  private dateName: u8[]
  /** The identifiers of the SETTINGS this side sends, in the order sent; fixed by the constructor. */
  settingIds: i64[]
  private settingValues: i64[]
  /** Per QUIC stream slot: the stream the state is for, or -1. */
  private slotId: i64[]
  /** The frame being read: its type, and what is left of its payload (-1 between frames). */
  private frameType: i64[]
  private frameLeft: i64[]
  /** What the request's `content-length` still owes after the DATA received, or -1 without one. */
  private contentLeft: i64[]
  /** Bytes still owed on the stream: a filler's payload, and the DATA frame's payload the program is writing. */
  private fillLeft: i64[]
  private dataLeft: i64[]
  private phase: i32[]
  private flags: i32[]
  /** A frame header (or a stream type) being read, `headLen[k]` bytes of `head[k * 16 ..]`. */
  private headLen: i32[]
  private head: u8[]
  /** Frame-header bytes owed before anything else, `pendLen[k]` of `pend[k * 16 + pendAt[k] ..]`. */
  private pendAt: i32[]
  private pendLen: i32[]
  private pend: u8[]
  /**
   * Streams `next` steps again before asking QUIC for news, a ring of
   * `againCount` from `againHead`: WebTransport streams the program let go,
   * and requests that waited for the client's SETTINGS. And those waiting,
   * `waitCount` of them. A stream is on each at most once (its flags say),
   * so neither needs more room than there are stream slots.
   */
  private again: i64[]
  private waiting: i64[]
  /** This side's control, encoder and decoder streams; -1 until opened. */
  private ownControl: i64 = -1
  private ownEncoder: i64 = -1
  private ownDecoder: i64 = -1
  /** The ID of the client's control stream, or -1 until its stream type has been read. */
  peerControl: i64 = -1
  /** The ID of the client's QPACK encoder stream, or -1 until its stream type has been read. */
  peerEncoder: i64 = -1
  /** The ID of the client's QPACK decoder stream, or -1 until its stream type has been read. */
  peerDecoder: i64 = -1
  /** The stream `next` is reading, or -1. */
  private active: i64 = -1
  /** The ID this side's GOAWAY named, or -1; the client's last GOAWAY push ID. */
  private goawayId: i64 = -1
  private peerGoaway: i64 = -1
  /**
   * The client's MAX_PUSH_ID, or -1 until it sends one. It is checked (it may not fall, and bounds
   * CANCEL_PUSH) and otherwise unused, since this side never pushes.
   */
  maxPushId: i64 = -1
  /** The last event's stream. */
  stream: i64 = -1
  /** H3_RESET's, H3_STOPPED's and H3_ERROR's code. */
  errorCode: i64 = 0
  /** H3_GOAWAY's push ID. */
  lastStreamId: i64 = 0
  /** H3_STREAM's session ID. */
  session: i64 = -1
  /** When `clock` last saw progress, and when it first saw a head waiting since; -1 for not yet. */
  private clockSince: i64 = -1
  private headSince: i64 = -1
  /**
   * The QUIC stream slot of the last event's stream: still right when the read that made the event freed it.
   * @internal Read by `webtransport.ts` to find its own per-slot state; not for callers.
   */
  slot: i32 = -1
  /** Where H3_DATA's window onto `data` starts. */
  dataStart: i32 = 0
  /** H3_DATA's window length in bytes, 1 to `bodyChunk`; valid until the next `next()`. */
  dataLength: i32 = 0
  /** How much of `control` is filled. */
  private controlFill: i32 = 0
  /** How far into the borrowed `data` reads have written: what its give-back zeroes. */
  private dataUsed: i32 = 0
  /** 0 while the connection is open; 1 once it failed (H3_ERROR), which only `restart` undoes. */
  state: i32 = 0
  /**
   * Requests open, taken and not yet finished both ways, plus the bidirectional WebTransport streams held
   * after this side's GOAWAY for a session below it.
   */
  live: i32 = 0
  /**
   * Counters for a log or a test, each saturating and zeroed by `restart`. This one: request streams refused
   * because their ID is at or past the one this side's GOAWAY named, and WebTransport streams dropped
   * because their session's is.
   */
  rejected: i32 = 0
  /**
   * Requests whose field section was past `maxFieldSectionSize`: answered with a 431, or reset when the 431
   * did not fit.
   */
  tooLarge: i32 = 0
  /**
   * Requests reset for breaking a rule (a stream error, §8): a malformed message, a body that disagrees
   * with `content-length`, a stream that ends before its HEADERS, a trailer section too large.
   */
  streamErrors: i32 = 0
  /** What is left of `config.resetBudget`. */
  private resetCredit: i32 = 0
  private againHead: i32 = 0
  private againCount: i32 = 0
  private waitCount: i32 = 0
  /**
   * The heads delivered, wrapping, and the count and mode `clock` last saw. The mode is
   * `Off` from construction and `restart` until `next` finds `h3` chosen and sets it to `Idle`.
   */
  private heads: i32 = 0
  private clockHeads: i32 = 0
  private clockMode: H3Clock = H3Clock.Off
  /** How many times `restart` ran: a layer above that keeps state per connection compares it to know when to forget its own. */
  generation: i32 = 0
  /** Whether the client's SETTINGS have arrived. */
  settingsSeen: boolean = false
  /** Whether H3_RESET came from the client. */
  resetByPeer: boolean = false
  /** Whether extended CONNECT is on. */
  private connect: boolean = false
  /** Whether WebTransport is on: `webtransportSessions` above 0. Fixed by the constructor. */
  webtransport: boolean = false
  /**
   * Why the configuration does not fit the QUIC connection, the rule it
   * breaks, or "" when it fits. Fixed by the constructor; while it is set the
   * connection is failed with H3_INTERNAL_ERROR, and `restart` fails it again.
   */
  fault: string = ""

  /**
   * A connection under `config` over `quic`, whose configuration must let a
   * HEADERS frame of `maxFieldSectionSize` fit half a stream's buffer, and
   * one on every request stream fit half the connection's window, and let
   * the client open the three unidirectional streams it needs and this side
   * open its own three (§6.2). Each QUIC stream limit is at most 1,024. A
   * configuration that breaks one of these rules, a cap out of range, makes a
   * connection that is failed from the start with H3_INTERNAL_ERROR, QUIC
   * closing, and `fault` naming the rule.
   *
   * @param config The caps; kept, not copied, so it must not change after this call.
   * @param quic The server QUIC connection to run on, kept for this connection's life. Its stream caps
   *   are checked as above, and it must take DATAGRAM frames exactly when `webtransportSessions` is above
   *   0, or the connection fails as above.
   */
  constructor(config: Http3Config, quic: QuicConnection) {
    const fault: string = http3ConnectionFault(config, quic)
    const fits: boolean = fault.length === 0
    this.fault = fault
    // A configuration that does not fit fails the connection at once (below,
    // and again on every `restart`), so it gets the smallest buffers instead.
    const sectionSize: i32 = fits ? config.maxFieldSectionSize : H3_ONE
    const bodyChunk: i32 = fits ? config.bodyChunk : H3_ONE
    this.webtransport = fits && config.webtransportSessions > 0
    this.connect = config.extendedConnect || this.webtransport
    this.config = config
    this.quic = quic
    this.decoder = new QpackDecoder(sectionSize)
    this.encoder = new QpackEncoder()
    this.fields = new HttpFields()
    this.peer = new Http3Settings()
    this.header = new Http3FrameHeader()
    this.none = []
    this.data = this.none
    this.section = this.none
    this.dataPool = new BufferPool("Http3Connection.data", bodyChunk, 1)
    this.sectionPool = new BufferPool("Http3Connection.section", sectionSize, 1)
    quicStreamGrowFree(this.dataPool.free, 1, this.none)
    quicStreamGrowFree(this.sectionPool.free, 1, this.none)
    this.control = new Array<u8>(H3_CONTROL_FRAME_MAX)
    this.scratch = new Array<u8>(64)
    this.zeros = new Array<u8>(256)
    this.encoded = []
    this.pools = []
    for (let j: i32 = 0; j < H3_FIELD_CLASSES; j++) {
      const pool: u8[][] = []
      this.pools.push(pool)
    }
    this.poolUsed = new Array<i32>(H3_FIELD_CLASSES)
    this.nameList = []
    this.valueList = []
    this.statusName = httpFieldBytes(":status")
    this.statusValue = [48, 48, 48]
    this.date = []
    this.dateName = httpFieldBytes("date")
    this.settingIds = [
      H3_SETTINGS_QPACK_MAX_TABLE_CAPACITY,
      H3_SETTINGS_QPACK_BLOCKED_STREAMS,
      H3_SETTINGS_MAX_FIELD_SECTION_SIZE,
    ]
    this.settingValues = [toI64(0), toI64(0), toI64(sectionSize)]
    if (this.connect) {
      this.settingIds.push(H3_SETTINGS_ENABLE_CONNECT_PROTOCOL)
      this.settingValues.push(toI64(1))
    }
    if (this.webtransport) {
      this.settingIds.push(H3_SETTINGS_H3_DATAGRAM)
      this.settingValues.push(toI64(1))
      this.settingIds.push(H3_SETTINGS_ENABLE_WEBTRANSPORT)
      this.settingValues.push(toI64(1))
      this.settingIds.push(H3_SETTINGS_WEBTRANSPORT_MAX_SESSIONS)
      this.settingValues.push(toI64(config.webtransportSessions))
    }
    // `QuicStreams` builds one slot per stream its three limits allow, each
    // checked above to be at most 1,024, so the table holds at most 3,072
    // and the `u16` holds it and every table below exactly; a connection
    // that does not fit tracks no stream.
    const n: u16 = fits ? toU16(quic.streams.slots.length) : toU16(0)
    const bytes: u16 = toU16(toI32(n) * H3_HEAD)
    this.slotId = new Array<i64>(n)
    this.frameType = new Array<i64>(n)
    this.frameLeft = new Array<i64>(n)
    this.contentLeft = new Array<i64>(n)
    this.fillLeft = new Array<i64>(n)
    this.dataLeft = new Array<i64>(n)
    this.phase = new Array<i32>(n)
    this.flags = new Array<i32>(n)
    this.headLen = new Array<i32>(n)
    this.head = new Array<u8>(bytes)
    this.pendAt = new Array<i32>(n)
    this.pendLen = new Array<i32>(n)
    this.pend = new Array<u8>(bytes)
    this.again = new Array<i64>(n > 0 ? n : toU16(H3_ONE))
    this.waiting = new Array<i64>(n > 0 ? n : toU16(H3_ONE))
    this.restart()
  }

  /**
   * Puts the connection back as the constructor left it, for the QUIC
   * connection's next peer (call it after `quic.reset`): no stream known,
   * QPACK's state and the client's SETTINGS forgotten, and any buffer
   * still borrowed given back. It allocates nothing.
   */
  restart(): void {
    const taken: boolean = this.giveBack()
    this.slotId.fill(H3_NONE)
    this.flags.fill(H3_ZERO)
    this.headLen.fill(H3_ZERO)
    this.pendLen.fill(H3_ZERO)
    this.fillLeft.fill(toI64(0))
    this.dataLeft.fill(toI64(0))
    this.decoder.failed = QPACK_OK
    this.decoder.reason = 0
    this.decoder.capacityInstructions = 0
    this.encoder.reset()
    this.fields.clear()
    this.peer.reset()
    this.ownControl = -1
    this.ownEncoder = -1
    this.ownDecoder = -1
    this.peerControl = -1
    this.peerEncoder = -1
    this.peerDecoder = -1
    this.active = -1
    this.goawayId = -1
    this.peerGoaway = -1
    this.maxPushId = -1
    this.stream = -1
    this.errorCode = 0
    this.lastStreamId = 0
    this.session = -1
    this.clockSince = -1
    this.headSince = -1
    this.slot = -1
    this.againHead = 0
    this.againCount = 0
    this.waitCount = 0
    this.heads = 0
    this.clockHeads = 0
    this.clockMode = H3Clock.Off
    const generation: i32 = this.generation
    this.generation = generation < 2147483647 ? generation + 1 : H3_ONE
    this.dataStart = 0
    this.dataLength = 0
    this.controlFill = 0
    this.state = H3_STATE_OPEN
    this.live = 0
    this.rejected = 0
    this.tooLarge = 0
    this.streamErrors = 0
    this.resetCredit = this.config.resetBudget
    this.settingsSeen = false
    this.resetByPeer = false
    if (!taken || this.fault.length > 0) {
      this.fail(H3_INTERNAL_ERROR)
    }
  }

  // ---- The connection -----------------------------------------------------------

  /**
   * Closes the connection with `code` (a connection error) and answers H3_ERROR.
   * @internal Called by `webtransport.ts` to fail the connection on a malformed datagram; not for callers.
   */
  fail(code: i64): i32 {
    if (this.state !== H3_STATE_FAILED) {
      this.state = H3_STATE_FAILED
      this.errorCode = code
      this.quic.close(code)
    }
    return H3_ERROR
  }

  /**
   * Whether this side sent GOAWAY and every request it took has finished
   * both ways, every byte of each response acknowledged: the carrier may
   * close the connection.
   *
   * @returns True when this side's GOAWAY has gone out, `live` is 0 and QUIC has closed every request
   *   stream the client opened; false otherwise, and always before `goaway()` has sent one.
   */
  isDone(): boolean {
    const streams = this.quic.streams
    return this.goawayId >= 0 && this.live === 0 && streams.peerBidiClosed >= streams.peerBidiOpened
  }

  /**
   * Runs the connection's clock (H3-5): closes the QUIC connection once it
   * has gone `idleTimeout` without progress while no request is in hand, or a
   * request's head has waited `headTimeout`, and otherwise answers when to
   * look again. `Http3Server` calls it on every flush of the slot; a program
   * driving a connection itself calls it after each `next` and when the
   * time it answered comes. It allocates nothing. The clock starts on the
   * first `next` after the handshake chose `h3`, whether or not the client's
   * MAX_STREAMS has let this side's own streams open yet: a connection the
   * program runs another protocol on, and never asks for an event, is left
   * to QUIC's own idle timeout.
   *
   * @param now The current millisecond on the caller's monotonic clock.
   * @returns The millisecond the clock next needs a look, or -1 when it needs none: no `next` has
   *   found `h3` chosen yet, every request in hand is past its head, or the connection is closed (by this call too).
   */
  clock(now: i64): i64 {
    if (this.clockMode === H3Clock.Off || this.quic.closed()) {
      return -1
    }
    let mode: H3Clock = H3Clock.Busy
    if (this.live === 0) {
      mode = H3Clock.Idle
    } else if (this.awaitsHead()) {
      mode = H3Clock.Head
    }
    const finished: boolean = this.clockMode === H3Clock.Busy && mode !== H3Clock.Busy
    if (this.clockSince < 0 || this.heads !== this.clockHeads || finished) {
      this.clockSince = now
      this.clockHeads = this.heads
      this.headSince = -1
    }
    if (mode !== H3Clock.Head) {
      this.headSince = -1
    } else if (this.headSince < 0) {
      this.headSince = now
    }
    this.clockMode = mode
    if (mode === H3Clock.Busy) {
      return -1
    }
    let due: i64 = http3Deadline(this.clockSince, this.config.idleTimeout)
    if (mode === H3Clock.Head) {
      due = http3Min(due, http3Deadline(this.headSince, this.config.headTimeout))
    }
    if (now < due) {
      return due
    }
    this.quic.close(mode === H3Clock.Head ? H3_EXCESSIVE_LOAD : H3_NO_ERROR)
    return -1
  }

  /** Whether a request stream the client opened, counted in `live`, has not yet given its head. */
  private awaitsHead(): boolean {
    const skip: i32 = H3_FLAG_DELIVERED | H3_FLAG_WT
    const flagsOf: i32[] = this.flags
    const phases: i32[] = this.phase
    for (
      let k: i32 = 0;
      k < toI32(this.slotId.length) && k < toI32(flagsOf.length) && k < toI32(phases.length);
      k++
    ) {
      const flags: i32 = flagsOf[k]
      if (
        phases[k] === H3_PHASE_HEADERS &&
        (flags & H3_FLAG_COUNTED) !== 0 &&
        (flags & skip) === 0 &&
        http3IsRequest(this.slotId[k])
      ) {
        return true
      }
    }
    return false
  }

  /** Writes `buf[0 .. n)` to this side's stream `id` whole; answers whether it took all of them. */
  private writeWhole(id: i64, buf: u8[], n: i32): boolean {
    return n > 0 && this.quic.streamWrite(id, buf, H3_ZERO, n, false) === n
  }

  /**
   * Opens this side's control stream with its type and SETTINGS, and its
   * QPACK encoder and decoder streams with their types (§6.2.1, RFC 9204
   * §4.2). A stream the client's MAX_STREAMS does not allow yet is opened on
   * a later call.
   */
  private start(): void {
    const end: i32 = toI32(this.scratch.length)
    if (this.ownControl < 0) {
      const id: i64 = this.quic.openStream(false)
      if (id < 0) {
        return
      }
      this.ownControl = id
      const p: i32 = h3PutVarint(this.scratch, H3_ZERO, end, H3_STREAM_CONTROL)
      const q: i32 = h3PutSettings(this.scratch, p, end, this.settingIds, this.settingValues)
      if (!this.writeWhole(id, this.scratch, q)) {
        this.fail(H3_INTERNAL_ERROR)
        return
      }
    }
    if (this.ownEncoder < 0) {
      const id: i64 = this.quic.openStream(false)
      if (id < 0) {
        return
      }
      this.ownEncoder = id
      if (
        !this.writeWhole(id, this.scratch, h3PutVarint(this.scratch, H3_ZERO, end, H3_STREAM_QPACK_ENCODER))
      ) {
        this.fail(H3_INTERNAL_ERROR)
        return
      }
    }
    if (this.ownDecoder < 0) {
      const id: i64 = this.quic.openStream(false)
      if (id < 0) {
        return
      }
      this.ownDecoder = id
      if (
        !this.writeWhole(id, this.scratch, h3PutVarint(this.scratch, H3_ZERO, end, H3_STREAM_QPACK_DECODER))
      ) {
        this.fail(H3_INTERNAL_ERROR)
        return
      }
    }
  }

  /**
   * Reads what the QUIC connection has for the program and answers the next
   * event (see the module comment). Call it after every datagram the QUIC
   * connection takes, until it answers H3_NEED_MORE or H3_ERROR.
   *
   * @returns One of the `H3_*` events: H3_REQUEST, H3_DATA, H3_TRAILERS, H3_END, H3_RESET, H3_WRITABLE,
   *   H3_GOAWAY, and with WebTransport on H3_STREAM, H3_STOPPED and H3_DROPPED; H3_NEED_MORE when
   *   nothing more is there, or while the QUIC handshake is not done; H3_ERROR once the connection has
   *   failed, or the QUIC connection has closed, and on every call after.
   */
  next(): i32 {
    // The last H3_DATA window ends here. A body read chunk by chunk keeps the
    // one buffer; any other event, H3_NEED_MORE among them, gives it back.
    const event: i32 = this.nextEvent()
    if (event !== H3_DATA && !this.giveData()) {
      return this.fail(H3_INTERNAL_ERROR)
    }
    return event
  }

  /**
   * Lends this connection its server's pools in place of its own, giving
   * back to the old pools whatever it holds. Pools whose buffers are not
   * `bodyChunk` and `maxFieldSectionSize` bytes long, as this connection's
   * reads need, are not taken: the connection keeps its own.
   *
   * @param data The pool H3_DATA's buffer is borrowed from from now on; kept, not copied.
   * @param section The pool a HEADERS payload's buffer is borrowed from from now on; kept, not copied.
   * @internal Called by `http3-server.ts` when it builds a slot; not for callers.
   */
  share(data: BufferPool, section: BufferPool): void {
    if (data.size !== this.config.bodyChunk || section.size !== this.config.maxFieldSectionSize) {
      return
    }
    const taken: boolean = this.giveBack()
    this.dataPool = data
    this.sectionPool = section
    if (!taken) {
      this.fail(H3_INTERNAL_ERROR)
    }
  }

  /**
   * Releases the QUIC connection (`QuicConnection.release`) and gives back every pooled buffer this
   * connection holds.
   * @internal Called by `http3-server.ts` when it frees a slot or has stopped; not for callers.
   */
  release(): void {
    if (!this.giveBack()) {
      this.fail(H3_INTERNAL_ERROR)
    }
    this.quic.release()
  }

  /**
   * Gives back `data` and `section` if either is borrowed: the connection
   * holds no pooled buffer after it. Answers whether the pools took both.
   */
  private giveBack(): boolean {
    const data: boolean = this.giveData()
    return this.giveSection(H3_ZERO) && data
  }

  /** Borrows `data` from `dataPool` unless it is borrowed already; `false` when the pool has none to lend. */
  private borrowData(): boolean {
    if (this.data.length === 0) {
      const taken: u8[] | null = this.dataPool.tryTake()
      if (taken === null) {
        return false
      }
      this.data = taken
      this.dataUsed = 0
    }
    return true
  }

  /** Gives `data` back to `dataPool`, zeroed as far as reads wrote, if it is borrowed; `false` when the pool refuses it. */
  private giveData(): boolean {
    if (this.data.length === 0) {
      return true
    }
    const taken: boolean = this.dataPool.give(this.data, this.dataUsed)
    this.data = this.none
    this.dataUsed = 0
    return taken
  }

  /**
   * Reads up to `want` bytes of stream `id` into the start of `data`,
   * borrowed for it: `streamRead`'s answer. With no buffer to borrow it
   * fails the connection with H3_INTERNAL_ERROR and answers 0 with the
   * stream unread: a step then ends as if no bytes had come, and `nextEvent`,
   * which looks at `state` after each step, answers H3_ERROR.
   */
  private readData(id: i64, want: i32): i32 {
    if (!this.borrowData()) {
      this.fail(H3_INTERNAL_ERROR)
      return 0
    }
    const n: i32 = this.quic.streamRead(id, this.data, H3_ZERO, want)
    if (n > this.dataUsed) {
      this.dataUsed = n
    }
    return n
  }

  /**
   * `streamWrite` to a stream whose slot the caller holds, from a window
   * inside `buf`. That leaves QUIC_STREAM_ERR_UNKNOWN one meaning, that the
   * QUIC pools had no send buffer to lend, and it fails the connection with
   * H3_INTERNAL_ERROR.
   */
  private put(id: i64, buf: u8[], from: i32, length: i32, fin: boolean): i32 {
    const n: i32 = this.quic.streamWrite(id, buf, from, length, fin)
    if (n === QUIC_STREAM_ERR_UNKNOWN) {
      this.fail(H3_INTERNAL_ERROR)
    }
    return n
  }

  /** Borrows `section` from `sectionPool` unless it is borrowed already; `false` when the pool has none to lend. */
  private borrowSection(): boolean {
    if (this.section.length === 0) {
      const taken: u8[] | null = this.sectionPool.tryTake()
      if (taken === null) {
        return false
      }
      this.section = taken
    }
    return true
  }

  /** Gives `section` back to `sectionPool`, zeroed over `[0, used)`, if it is borrowed; `false` when the pool refuses it. */
  private giveSection(used: i32): boolean {
    if (this.section.length === 0) {
      return true
    }
    const taken: boolean = this.sectionPool.give(this.section, used)
    this.section = this.none
    return taken
  }

  /** `next`'s work: everything but the lending of `data` around it. */
  private nextEvent(): i32 {
    if (this.state === H3_STATE_FAILED) {
      return H3_ERROR
    }
    if (this.quic.closed()) {
      this.state = H3_STATE_FAILED
      this.errorCode = this.quic.error
      return H3_ERROR
    }
    if (this.quic.state !== QUIC_STATE_CONNECTED) {
      return H3_NEED_MORE
    }
    if (this.ownDecoder < 0) {
      // RFC 9114 §3.1: HTTP/3 only where the handshake chose it.
      if (this.quic.alpn !== H3_ALPN) {
        this.quic.fail(H3_NO_APPLICATION_PROTOCOL, toI64(0))
        return this.fail(H3_NO_APPLICATION_PROTOCOL)
      }
      // The clock runs from here, not from start() finishing: a client
      // whose MAX_STREAMS keeps this side's unidirectional streams unopened
      // is still served its requests, so it is still timed.
      if (this.clockMode === H3Clock.Off) {
        this.clockMode = H3Clock.Idle
      }
      this.start()
    }
    while (this.state !== H3_STATE_FAILED) {
      if (this.active < 0) {
        this.active = this.againCount > 0 ? this.takeAgain() : this.quic.nextStreamEvent()
        if (this.active < 0) {
          return H3_NEED_MORE
        }
      }
      const event: i32 = this.step(this.active)
      if (event !== H3_NEED_MORE) {
        return event
      }
      this.active = -1
    }
    return H3_ERROR
  }

  /** The oldest stream on the `again` ring, taken off it. */
  private takeAgain(): i64 {
    const again: i64[] = this.again
    const head: i32 = this.againHead
    const count: i32 = this.againCount
    // `nextEvent` asks only while the ring holds one, and the head stays on
    // the ring, so this never returns; H3_NONE is no stream.
    if (head < 0 || head >= toI32(again.length) || count <= 0) {
      return H3_NONE
    }
    const id: i64 = again[head]
    this.againHead = head + 1 < toI32(again.length) ? head + 1 : H3_ZERO
    this.againCount = count - 1
    const k: i32 = this.quic.streams.slotOf(id)
    if (k >= 0 && k < toI32(this.flags.length) && k < toI32(this.slotId.length) && this.slotId[k] === id) {
      this.flags[k] = this.flags[k] & ~H3_FLAG_AGAIN
    }
    return id
  }

  /** Puts stream `id`, slot `k`, on the `again` ring, unless it is there. */
  private stepAgain(k: i32, id: i64): void {
    const again: i64[] = this.again
    const size: i32 = toI32(again.length)
    const head: i32 = this.againHead
    const count: i32 = this.againCount
    // The ring has a place per slot, at most 3,072; a full ring
    // cannot happen, as a slot is on it at most once.
    if (
      k < 0 ||
      k >= toI32(this.flags.length) ||
      size > 3072 ||
      head < 0 ||
      head >= size ||
      count < 0 ||
      count >= size
    ) {
      this.fail(H3_INTERNAL_ERROR) // never, as above; a dropped re-step would strand the stream
      return
    }
    if ((this.flags[k] & H3_FLAG_AGAIN) !== 0) {
      return
    }
    // Both below `size`, so their sum wraps onto the ring at most once.
    if (head >= 3072 || count >= 3072) {
      this.fail(H3_INTERNAL_ERROR) // never: `size` is at most 3072
      return
    }
    const end: i32 = head + count
    const at: i32 = end < size ? end : end - size
    if (at < 0 || at >= size) {
      this.fail(H3_INTERNAL_ERROR) // never: see above
      return
    }
    again[at] = id
    this.againCount = count + 1
    this.flags[k] = this.flags[k] | H3_FLAG_AGAIN
  }

  /** The next event stream `id` has, or H3_NEED_MORE when it has nothing more to say now. */
  private step(id: i64): i32 {
    const k: i32 = this.quic.streams.slotOf(id)
    const phases: i32[] = this.phase
    if (
      k < 0 ||
      k >= toI32(this.slotId.length) ||
      k >= toI32(this.flags.length) ||
      k >= toI32(phases.length)
    ) {
      return H3_NEED_MORE
    }
    this.slot = k
    if (this.slotId[k] === id && (this.flags[k] & H3_FLAG_WT) !== 0) {
      return this.wtStep(k, id)
    }
    const kind: i64 = id & 3
    if (kind === 3) {
      return this.ownStream(k)
    }
    if (kind === 1) {
      return H3_NEED_MORE
    }
    if (this.slotId[k] !== id) {
      this.open(k, id)
    }
    if (k >= toI32(phases.length)) {
      return H3_NEED_MORE // never: `open` leaves the table as it was
    }
    const phase: i32 = phases[k]
    if (phase >= H3_PHASE_UNI_TYPE) {
      return this.uniStep(k, id)
    }
    return this.requestStep(k, id)
  }

  /** The state of a stream the client just opened in slot `k`. */
  private open(k: i32, id: i64): void {
    // `step` found `k` in the stream table every per-slot array is as long
    // as (the constructor), so this never returns.
    if (
      k < 0 ||
      k >= toI32(this.slotId.length) ||
      k >= toI32(this.frameType.length) ||
      k >= toI32(this.frameLeft.length) ||
      k >= toI32(this.contentLeft.length) ||
      k >= toI32(this.fillLeft.length) ||
      k >= toI32(this.dataLeft.length) ||
      k >= toI32(this.flags.length) ||
      k >= toI32(this.headLen.length) ||
      k >= toI32(this.pendAt.length) ||
      k >= toI32(this.pendLen.length) ||
      k >= toI32(this.phase.length)
    ) {
      return
    }
    this.slotId[k] = id
    this.frameType[k] = H3_SKIP_TYPE
    this.frameLeft[k] = -1
    this.contentLeft[k] = -1
    this.fillLeft[k] = 0
    this.dataLeft[k] = 0
    this.flags[k] = 0
    this.headLen[k] = 0
    this.pendAt[k] = 0
    this.pendLen[k] = 0
    if (!http3IsRequest(id)) {
      this.phase[k] = H3_PHASE_UNI_TYPE
      return
    }
    this.phase[k] = H3_PHASE_HEADERS
    if (this.goawayId >= 0 && id >= this.goawayId) {
      if (this.webtransport) {
        // A session's new stream may still come after GOAWAY: its first bytes decide.
        this.flags[k] = H3_FLAG_LATE
        return
      }
      this.reject(k, id)
      return
    }
    this.flags[k] = H3_FLAG_COUNTED
    // Below the table's size, so `h3Count` never saturates it.
    this.live = h3Count(this.live)
  }

  /** §5.2: a request past the GOAWAY this side sent is refused, both ways, unprocessed. */
  private reject(k: i32, id: i64): void {
    this.quic.streamReset(id, H3_REQUEST_REJECTED)
    this.quic.streamStopSending(id, H3_REQUEST_REJECTED)
    if (k < 0 || k >= toI32(this.flags.length) || k >= toI32(this.phase.length)) {
      return // never: `k` is the slot `open` checked
    }
    this.flags[k] = H3_FLAG_SEND_DONE
    this.phase[k] = H3_PHASE_DISCARD
    this.rejected = h3Count(this.rejected)
  }

  /** One of this side's own streams has news: the client may not stop it (§6.2.1, RFC 9204 §4.2). */
  private ownStream(k: i32): i32 {
    const slots: QuicStream[] = this.quic.streams.slots
    if (k < 0 || k >= toI32(slots.length)) {
      return H3_NEED_MORE // never: `slotOf` gave `k` from this table
    }
    const stream: QuicStream = slots[k]
    if (stream.stopCode >= 0) {
      return this.fail(H3_CLOSED_CRITICAL_STREAM)
    }
    return H3_NEED_MORE
  }

  /** Lets a slot's request count as finished once both of its sides are done. */
  private settle(k: i32): void {
    const done: i32 = H3_FLAG_SEND_DONE | H3_FLAG_RECV_DONE | H3_FLAG_COUNTED
    if (k < 0 || k >= toI32(this.flags.length)) {
      return // never: every caller holds a slot of the table
    }
    const live: i32 = this.live
    // A counted slot is one of `live`, so it is above 0 here.
    if ((this.flags[k] & done) === done && live > 0) {
      this.flags[k] = this.flags[k] & ~H3_FLAG_COUNTED
      this.live = live - 1
    }
  }

  /** Marks flags on slot `k` and settles it. */
  private mark(k: i32, bits: i32): void {
    if (k < 0 || k >= toI32(this.flags.length)) {
      return // never: every caller holds a slot of the table
    }
    this.flags[k] = this.flags[k] | bits
    this.settle(k)
  }

  /**
   * Reads a frame header of stream `id` into slot `k`'s `head`, a varint at
   * a time — its first byte, which says its size, then the rest — so a
   * header split across STREAM frames costs nothing to keep. Answers 1 with
   * `header` filled, 0 when more is needed, or the `QUIC_STREAM_*` answer
   * that ended the read.
   */
  private readHeader(k: i32, id: i64): i32 {
    // `k` is a slot of the table, at most 3,072 long, so this never returns.
    const headLens: i32[] = this.headLen
    if (k < 0 || k >= toI32(headLens.length) || k >= 3072) {
      return H3_ZERO
    }
    const base: i32 = k * H3_HEAD
    let have: i32 = headLens[k]
    // 16 is `H3_HEAD`, spelled out so the bound reaches the sums below.
    while (have >= 0 && have < 16) {
      // The type's size from its first byte, then the length's from its.
      let need: i32 = 1
      if (have > 0) {
        const typeSize: i32 = h3VarintLength(this.head, base)
        // A varint is 1 to 8 bytes, so neither size ever returns here.
        if (typeSize < 1 || typeSize > 8) {
          return H3_ZERO
        }
        need = have < typeSize ? typeSize - have : 1
        if (have > typeSize) {
          const lengthSize: i32 = h3VarintLength(this.head, base + typeSize)
          if (lengthSize < 1 || lengthSize > 8) {
            return H3_ZERO
          }
          need = typeSize + lengthSize - have
        }
      }
      const n: i32 = this.quic.streamRead(id, this.head, base + have, need)
      if (n <= 0) {
        return n
      }
      // Never: a read takes at most the bytes asked for, into the table's slot.
      if (n > need || n > 16 || k >= toI32(headLens.length)) {
        return H3_ZERO
      }
      have = have + n
      headLens[k] = have
      const end: i32 = base + have
      const head: u8[] = this.head
      // Never: slot `k`'s H3_HEAD bytes lie inside `head`, which nothing resizes.
      // Were it taken, the connection fails, as `controlFrame`'s does.
      if (base < 0 || base > end || end > toI32(head.length)) {
        this.fail(H3_INTERNAL_ERROR)
        return H3_ZERO
      }
      if (h3ReadFrameHeader(this.header, head, base, end - base) > 0) {
        if (k < toI32(headLens.length)) {
          headLens[k] = 0
        }
        return 1
      }
    }
    return H3_ZERO
  }

  // ---- Unidirectional streams ------------------------------------------------------

  /** The next event of the client's unidirectional stream `id` in slot `k`. */
  private uniStep(k: i32, id: i64): i32 {
    const phases: i32[] = this.phase
    const headLens: i32[] = this.headLen
    while (this.state !== H3_STATE_FAILED) {
      // `step` found `k` in the table, at most 3,072 long, and
      // nothing resizes it, so this never returns.
      if (k < 0 || k >= toI32(phases.length) || k >= toI32(headLens.length) || k >= 3072) {
        return H3_NEED_MORE
      }
      const phase: i32 = phases[k]
      if (phase === H3_PHASE_UNI_TYPE) {
        const base: i32 = k * H3_HEAD
        const have: i32 = headLens[k]
        // A type is a varint, read a byte at a time until it is whole: at
        // most 8 of the slot's 16 (`H3_HEAD`), so this never returns.
        if (have < 0 || have >= 16) {
          return H3_NEED_MORE
        }
        const n: i32 = this.quic.streamRead(id, this.head, base + have, H3_ONE)
        if (k >= toI32(phases.length) || k >= toI32(headLens.length)) {
          return H3_NEED_MORE // never, as above
        }
        if (n !== 1) {
          // §6.2: a stream may end or be reset before its type; nothing is owed.
          if (n < 0) {
            phases[k] = H3_PHASE_DONE
          }
          return H3_NEED_MORE
        }
        headLens[k] = have + 1
        const type: i64 = h3ReadVarint(this.head, base, base + have + 1)
        if (type >= 0 && k < toI32(headLens.length)) {
          headLens[k] = 0
          const event: i32 = this.typed(k, id, type)
          if (event !== H3_NEED_MORE) {
            return event
          }
        }
      } else if (phase === H3_PHASE_CONTROL) {
        return this.controlStep(k, id)
      } else if (phase === H3_PHASE_ENCODER || phase === H3_PHASE_DECODER) {
        const n: i32 = this.readData(id, this.config.bodyChunk)
        if (n === 0) {
          return H3_NEED_MORE
        }
        if (n < 0) {
          return this.fail(H3_CLOSED_CRITICAL_STREAM)
        }
        const data: u8[] = this.data
        if (n > toI32(data.length)) {
          return this.fail(H3_INTERNAL_ERROR) // never: `readData` reads at most the buffer it fills
        }
        const start: i32 = 0
        const result: i64 =
          phase === H3_PHASE_ENCODER
            ? this.decoder.receiveEncoderStream(data, start, n)
            : this.encoder.receiveDecoderStream(data, start, n)
        if (result !== QPACK_OK) {
          return this.fail(result)
        }
      } else if (phase === H3_PHASE_DISCARD) {
        return this.discard(k, id)
      } else {
        return H3_NEED_MORE
      }
    }
    return H3_ERROR
  }

  /** The client's unidirectional stream `id` turned out to be of `type` (§6.2). */
  private typed(k: i32, id: i64, type: i64): i32 {
    if (k < 0 || k >= toI32(this.phase.length) || k >= toI32(this.flags.length)) {
      return H3_NEED_MORE // never: `uniStep` holds a slot of the table
    }
    if (type === H3_STREAM_CONTROL) {
      if (this.peerControl >= 0) {
        return this.fail(H3_STREAM_CREATION_ERROR)
      }
      this.peerControl = id
      this.phase[k] = H3_PHASE_CONTROL
      return H3_NEED_MORE
    }
    if (type === H3_STREAM_QPACK_ENCODER) {
      if (this.peerEncoder >= 0) {
        return this.fail(H3_STREAM_CREATION_ERROR)
      }
      this.peerEncoder = id
      this.phase[k] = H3_PHASE_ENCODER
      return H3_NEED_MORE
    }
    if (type === H3_STREAM_QPACK_DECODER) {
      if (this.peerDecoder >= 0) {
        return this.fail(H3_STREAM_CREATION_ERROR)
      }
      this.peerDecoder = id
      this.phase[k] = H3_PHASE_DECODER
      return H3_NEED_MORE
    }
    if (type === H3_STREAM_PUSH) {
      // §6.2.2: only a server pushes.
      return this.fail(H3_STREAM_CREATION_ERROR)
    }
    if (type === H3_STREAM_WEBTRANSPORT && this.webtransport) {
      // draft-02 §4.1: the session ID follows the type. The stream has no side for this one to write.
      this.flags[k] = H3_FLAG_WT | H3_FLAG_SEND_DONE
      this.phase[k] = H3_PHASE_WT_SESSION
      return this.wtStep(k, id)
    }
    // §6.2: a type this side does not know is read and dropped, and its sender asked to stop.
    this.quic.streamStopSending(id, H3_STREAM_CREATION_ERROR)
    this.phase[k] = H3_PHASE_DISCARD
    return H3_NEED_MORE
  }

  /** Frames on the client's control stream (§6.2.1, §7.2). */
  private controlStep(k: i32, id: i64): i32 {
    while (this.state !== H3_STATE_FAILED) {
      if (k < 0 || k >= toI32(this.frameLeft.length) || k >= toI32(this.frameType.length)) {
        return H3_NEED_MORE // never: `uniStep` holds a slot of the table
      }
      if (this.frameLeft[k] < 0) {
        const got: i32 = this.readHeader(k, id)
        if (got === 0) {
          return H3_NEED_MORE
        }
        if (got < 0) {
          return this.fail(H3_CLOSED_CRITICAL_STREAM)
        }
        const type: i64 = this.header.type
        const length: i64 = this.header.length
        if (!this.settingsSeen && type !== H3_FRAME_SETTINGS) {
          return this.fail(H3_MISSING_SETTINGS)
        }
        if (
          type === H3_FRAME_DATA ||
          type === H3_FRAME_HEADERS ||
          type === H3_FRAME_PUSH_PROMISE ||
          h3ReservedHttp2Frame(type) ||
          (type === H3_FRAME_SETTINGS && this.settingsSeen)
        ) {
          return this.fail(H3_FRAME_UNEXPECTED)
        }
        const whole: boolean =
          type === H3_FRAME_SETTINGS ||
          type === H3_FRAME_GOAWAY ||
          type === H3_FRAME_MAX_PUSH_ID ||
          type === H3_FRAME_CANCEL_PUSH
        if (whole && length > toI64(H3_CONTROL_FRAME_MAX)) {
          return this.fail(type === H3_FRAME_SETTINGS ? H3_EXCESSIVE_LOAD : H3_FRAME_ERROR)
        }
        if (k >= toI32(this.frameLeft.length) || k >= toI32(this.frameType.length)) {
          return H3_NEED_MORE // never: nothing resizes the table
        }
        this.frameType[k] = whole ? type : H3_SKIP_TYPE
        this.frameLeft[k] = length
        this.controlFill = 0
      }
      const left: i64 = this.frameLeft[k]
      const fill: i32 = this.controlFill
      // `controlFill` stays within `control`, H3_CONTROL_FRAME_MAX (1024) bytes long.
      if (left > 0 && fill >= 0 && fill <= 1024 && fill <= toI32(this.control.length)) {
        const skip: boolean = this.frameType[k] === H3_SKIP_TYPE
        const room: i32 = skip ? this.config.bodyChunk : toI32(this.control.length) - fill
        const want: i32 = toI32(http3Min(left, toI64(room)))
        const n: i32 = skip ? this.readData(id, want) : this.quic.streamRead(id, this.control, fill, want)
        if (n === 0) {
          return H3_NEED_MORE
        }
        if (n < 0) {
          return this.fail(H3_CLOSED_CRITICAL_STREAM)
        }
        // Never: a read takes at most the bytes asked for, `room` at most
        // `control`'s 1024 when it fills that, and nothing resizes the table.
        if (n > want || n > room || k >= toI32(this.frameLeft.length)) {
          return this.fail(H3_INTERNAL_ERROR)
        }
        this.frameLeft[k] = left - toI64(n)
        if (!skip && n <= 1024) {
          this.controlFill = fill + n
        }
      }
      if (k >= toI32(this.frameLeft.length) || k >= toI32(this.frameType.length)) {
        return H3_NEED_MORE // never, as above
      }
      if (this.frameLeft[k] === 0) {
        this.frameLeft[k] = -1
        const event: i32 = this.controlFrame(this.frameType[k])
        if (event !== H3_NEED_MORE) {
          return event
        }
      }
    }
    return H3_ERROR
  }

  /** Acts on a whole control frame of `type` in `control[0 .. controlFill)`. */
  private controlFrame(type: i64): i32 {
    const control: u8[] = this.control
    const fill: i32 = this.controlFill
    // Never: `controlStep` keeps `controlFill` within `control`, which nothing resizes.
    if (fill < 0 || fill > toI32(control.length)) {
      return this.fail(H3_INTERNAL_ERROR)
    }
    if (type === H3_FRAME_SETTINGS) {
      const result: i64 = h3ReadSettings(this.peer, control, 0, fill)
      if (result !== H3_SETTINGS_OK) {
        return this.fail(result)
      }
      // RFC 9220 §5 and RFC 9297 §2.1.1: each is 0 or 1.
      if (this.peer.enableConnectProtocol > 1 || this.peer.h3Datagram > 1) {
        return this.fail(H3_SETTINGS_ERROR)
      }
      this.settingsSeen = true
      this.encoder.allowCapacity(this.peer.maxTableCapacity)
      // The requests that waited for these SETTINGS are stepped again.
      for (let j: i32 = 0; j < this.waitCount && j < toI32(this.waiting.length); j++) {
        const id: i64 = this.waiting[j]
        const w: i32 = this.quic.streams.slotOf(id)
        if (
          w >= 0 &&
          w < toI32(this.flags.length) &&
          w < toI32(this.slotId.length) &&
          this.slotId[w] === id
        ) {
          this.flags[w] = this.flags[w] & ~H3_FLAG_WAITING
          this.stepAgain(w, id)
        }
      }
      this.waitCount = 0
      return H3_NEED_MORE
    }
    if (type === H3_SKIP_TYPE) {
      return H3_NEED_MORE
    }
    const value: i64 = h3ReadIdPayload(control, 0, fill)
    if (value < 0) {
      return this.fail(H3_FRAME_ERROR)
    }
    if (type === H3_FRAME_GOAWAY) {
      // §5.2: a client's GOAWAY names a push ID, which may only fall.
      if (this.peerGoaway >= 0 && value > this.peerGoaway) {
        return this.fail(H3_ID_ERROR)
      }
      this.peerGoaway = value
      this.lastStreamId = value
      return H3_GOAWAY
    }
    if (type === H3_FRAME_MAX_PUSH_ID) {
      // §7.2.7: it may not fall. This side never pushes, so that is all it means.
      if (value < this.maxPushId) {
        return this.fail(H3_ID_ERROR)
      }
      this.maxPushId = value
      return H3_NEED_MORE
    }
    // CANCEL_PUSH (§7.2.3): no push was ever promised, so only one past the
    // push IDs allowed is an error; any other is a no-op.
    return value > this.maxPushId ? this.fail(H3_ID_ERROR) : H3_NEED_MORE
  }

  /** Reads and drops what is left of stream `id`, slot `k`, to its end or reset. */
  private discard(k: i32, id: i64): i32 {
    const n: i32 = this.drop(id)
    if (n < 0 && k >= 0 && k < toI32(this.phase.length)) {
      this.phase[k] = H3_PHASE_DONE
      this.mark(k, H3_FLAG_RECV_DONE)
    }
    return this.writable(k, id)
  }

  /** Reads stream `id` into `data` until nothing more is there; answers 0, or the `QUIC_STREAM_*` that ended it. */
  private drop(id: i64): i32 {
    let n: i32 = this.readData(id, this.config.bodyChunk)
    while (n > 0) {
      n = this.readData(id, this.config.bodyChunk)
    }
    return n
  }

  // ---- WebTransport streams ----------------------------------------------------------

  /**
   * Stream `id`, slot `k`, named session `session` in its first bytes: it is
   * held, unread, and the program told with H3_STREAM. A session ID that is
   * not a client-initiated bidirectional stream is H3_ID_ERROR (draft-02 §4).
   */
  private held(k: i32, id: i64, session: i64): i32 {
    if (!http3IsRequest(session)) {
      return this.fail(H3_ID_ERROR)
    }
    if (this.goawayId >= 0 && session >= this.goawayId) {
      // A session at or past this side's GOAWAY can never come (its CONNECT is refused), so its stream is gone.
      this.abandon(k, id, H3_WT_SESSION_GONE)
      this.stopReading(k, id, H3_WT_SESSION_GONE)
      this.rejected = h3Count(this.rejected)
      return H3_NEED_MORE
    }
    if (k < 0 || k >= toI32(this.phase.length) || k >= toI32(this.frameLeft.length)) {
      return H3_NEED_MORE // never: `wtStep` holds a slot of the table
    }
    this.phase[k] = H3_PHASE_WT_HELD
    this.frameLeft[k] = -1
    this.stream = id
    this.session = session
    return H3_STREAM
  }

  /**
   * The next event of WebTransport stream `id` in slot `k`: its session ID
   * (a unidirectional stream's), then its bytes as H3_DATA, H3_END at its
   * FIN and H3_RESET at the client's RESET_STREAM; H3_STOPPED once for the
   * client's STOP_SENDING; and H3_WRITABLE.
   */
  private wtStep(k: i32, id: i64): i32 {
    const slots: QuicStream[] = this.quic.streams.slots
    // `step` found `k` in the table, at most 3,072 long, so this never returns.
    if (
      k < 0 ||
      k >= toI32(slots.length) ||
      k >= toI32(this.flags.length) ||
      k >= toI32(this.phase.length) ||
      k >= 3072
    ) {
      return H3_NEED_MORE
    }
    const stream: QuicStream = slots[k]
    if (stream.stopCode >= 0 && (this.flags[k] & H3_FLAG_SEND_DONE) === 0) {
      this.mark(k, H3_FLAG_SEND_DONE)
      this.stream = id
      this.errorCode = stream.stopCode
      return H3_STOPPED
    }
    const phase: i32 = this.phase[k]
    if (phase === H3_PHASE_WT_SESSION) {
      const base: i32 = k * H3_HEAD
      const headLens: i32[] = this.headLen
      const phases: i32[] = this.phase
      // Never past the table, which nothing resizes; a session ID is a varint, at most 8 bytes.
      while (k < 3072 && k < toI32(headLens.length) && k < toI32(phases.length)) {
        const have: i32 = headLens[k]
        if (have < 0 || have >= 8) {
          return H3_NEED_MORE
        }
        const n: i32 = this.quic.streamRead(id, this.head, base + have, H3_ONE)
        if (n !== 1) {
          // Ended or reset before its session ID: nothing is owed (§6.2).
          if (n < 0 && k < toI32(phases.length)) {
            phases[k] = H3_PHASE_DONE
            this.mark(k, H3_FLAG_RECV_DONE)
          }
          return H3_NEED_MORE
        }
        if (k >= toI32(headLens.length)) {
          return H3_NEED_MORE // never, as above
        }
        headLens[k] = have + 1
        const session: i64 = h3ReadVarint(this.head, base, base + have + 1)
        if (session >= 0) {
          headLens[k] = 0
          return this.held(k, id, session)
        }
      }
      return H3_NEED_MORE
    }
    if (phase === H3_PHASE_WT) {
      if ((this.flags[k] & H3_FLAG_RECV_DONE) === 0) {
        const resetCode: i64 = stream.resetCode
        const n: i32 = this.readData(id, this.config.bodyChunk)
        if (n > 0) {
          this.stream = id
          this.dataStart = 0
          this.dataLength = n
          return H3_DATA
        }
        if (n < 0) {
          if (k < toI32(this.phase.length)) {
            this.phase[k] = H3_PHASE_DONE
          }
          this.mark(k, H3_FLAG_RECV_DONE)
          if (n === QUIC_STREAM_END) {
            this.stream = id
            return H3_END
          }
          if (n === QUIC_STREAM_ERR_RESET) {
            return this.resetEvent(id, resetCode, true)
          }
        }
      }
      return this.writable(k, id)
    }
    if (phase === H3_PHASE_DISCARD) {
      return this.discard(k, id)
    }
    return phase === H3_PHASE_DONE ? this.writable(k, id) : H3_NEED_MORE
  }

  /** The slot of WebTransport stream `id` when it is known here, else -1. */
  private wtSlot(id: i64): i32 {
    if (this.state === H3_STATE_FAILED) {
      return -1
    }
    const k: i32 = this.quic.streams.slotOf(id)
    if (
      k < 0 ||
      k >= toI32(this.slotId.length) ||
      k >= toI32(this.flags.length) ||
      k >= toI32(this.phase.length) ||
      this.slotId[k] !== id ||
      (this.flags[k] & H3_FLAG_WT) === 0
    ) {
      return -1
    }
    return k
  }

  /**
   * Lets a stream H3_STREAM held go: its bytes come as H3_DATA from the next
   * `next()`, and the program may write it. Answers 0, or H3_CLOSED for a
   * stream that is not one held.
   *
   * @param id The stream H3_STREAM named in `stream`.
   * @returns 0 once the stream is let go; H3_CLOSED for a stream not held, one already accepted, or
   *   any stream once the connection has failed.
   */
  acceptStream(id: i64): i32 {
    const k: i32 = this.wtSlot(id)
    const phases: i32[] = this.phase
    // `wtSlot` answers -1 or a slot of the table, so the length test never refuses.
    if (k < 0 || k >= toI32(phases.length) || phases[k] !== H3_PHASE_WT_HELD) {
      return H3_CLOSED
    }
    phases[k] = H3_PHASE_WT
    this.stepAgain(k, id)
    return 0
  }

  /**
   * Refuses WebTransport stream `id` with `code`: its side here is reset,
   * the client's asked to stop, and what it sent read and dropped. Answers 0,
   * or H3_CLOSED for a stream that is not a WebTransport one.
   *
   * @param id A WebTransport stream known here, held or accepted, the client's or this side's.
   * @param code The application error code its RESET_STREAM and STOP_SENDING carry. A side already
   *   finished, reset or being dropped is left as it is.
   * @returns 0; H3_CLOSED for a stream that is not a WebTransport one known here, or any stream once
   *   the connection has failed.
   */
  refuseStream(id: i64, code: i64): i32 {
    const k: i32 = this.wtSlot(id)
    if (k < 0) {
      return H3_CLOSED
    }
    this.abandon(k, id, code)
    this.stopReading(k, id, code)
    return 0
  }

  /** Asks the client to stop stream `id`, slot `k`, with `code`, and drops what it still sends, unless its side is over or being dropped. */
  private stopReading(k: i32, id: i64, code: i64): void {
    const phases: i32[] = this.phase
    // Every caller holds a slot of the table, so the length test never skips.
    if (k >= 0 && k < toI32(phases.length) && phases[k] !== H3_PHASE_DONE && phases[k] !== H3_PHASE_DISCARD) {
      this.quic.streamStopSending(id, code)
      if (k < toI32(phases.length)) {
        phases[k] = H3_PHASE_DISCARD
      }
      this.stepAgain(k, id)
    }
  }

  /**
   * Opens a WebTransport stream of this side's for `session` (draft-02
   * §4.1, §4.2): unidirectional with the type 0x54, or bidirectional with
   * the signal 0x41, and the session ID, which go before anything written.
   * Answers its ID, H3_AGAIN while the client's MAX_STREAMS allows no more,
   * or H3_CLOSED with WebTransport off or the connection failed.
   *
   * @param session The session's ID: the ID of the client-initiated bidirectional stream that carried
   *   its CONNECT. It is written as given; whether such a session is open here is not checked.
   * @param bidirectional True for a bidirectional stream (signal 0x41), false for a unidirectional one
   *   (type 0x54) this side only writes.
   * @returns The new stream's ID; H3_AGAIN when QUIC can open no stream of that kind now; H3_CLOSED
   *   with WebTransport off, the connection failed, or a `session` that is not a client-initiated
   *   bidirectional stream ID.
   */
  openStream(session: i64, bidirectional: boolean): i64 {
    if (!this.webtransport || this.state === H3_STATE_FAILED || !http3IsRequest(session) || session < 0) {
      return toI64(H3_CLOSED)
    }
    const id: i64 = this.quic.openStream(bidirectional)
    const k: i32 = id >= 0 ? this.quic.streams.slotOf(id) : H3_NONE32
    if (k < 0 || k >= toI32(this.slotId.length)) {
      return toI64(H3_AGAIN)
    }
    this.open(k, id)
    if (k >= toI32(this.flags.length) || k >= toI32(this.phase.length)) {
      return toI64(H3_AGAIN) // never: the table matches `slotId`, and nothing resizes it
    }
    // A unidirectional stream of this side's has no side for the client to write.
    this.flags[k] = bidirectional ? H3_FLAG_WT : H3_FLAG_WT | H3_FLAG_RECV_DONE
    this.phase[k] = bidirectional ? H3_PHASE_WT : H3_PHASE_DONE
    const end: i32 = toI32(this.scratch.length)
    const p: i32 = h3PutVarint(
      this.scratch,
      H3_ZERO,
      end,
      bidirectional ? H3_FRAME_WEBTRANSPORT_STREAM : H3_STREAM_WEBTRANSPORT
    )
    this.owe(k, this.scratch, h3PutVarint(this.scratch, p, end, session))
    if (!this.drain(k, id)) {
      this.mark(k, H3_FLAG_BLOCKED)
    }
    return id
  }

  /**
   * Writes up to `len` bytes of `buf` from `off` to WebTransport stream `id`,
   * as they are, and its FIN when `fin` and every byte was taken. Answers how
   * many it took — fewer only when the send buffer filled, and H3_WRITABLE
   * then names the stream — or H3_AGAIN when it took none, or H3_CLOSED for
   * a stream with no side here to write, finished, reset, held or stopped.
   * A window outside `buf` answers H3_INVALID, before anything about the stream is asked.
   *
   * @param id A WebTransport stream this side writes, accepted or opened by `openStream`.
   * @param buf The bytes; copied into the stream's send buffer, so the caller may reuse it.
   * @param off Where the bytes start in `buf`.
   * @param len How many bytes to offer; 0 with `fin` sends only the FIN.
   * @param fin True to finish this side of the stream once all `len` bytes are taken.
   * @returns The bytes taken, 1 to `len`, or 0 for a FIN alone; H3_AGAIN when it took none, a `len` of
   *   0 without `fin` among them; H3_CLOSED as above, or any stream once the connection has failed;
   *   H3_INVALID for a window outside `buf`.
   */
  writeStream(id: i64, buf: u8[], off: i32, len: i32, fin: boolean): i32 {
    const size: i32 = toI32(buf.length)
    if (off < 0 || len < 0 || off > size || len > size - off) {
      return H3_INVALID
    }
    const k: i32 = this.wtSlot(id)
    const slots: QuicStream[] = this.quic.streams.slots
    if (
      k < 0 ||
      k >= toI32(this.flags.length) ||
      k >= toI32(this.phase.length) ||
      k >= toI32(slots.length) ||
      (this.flags[k] & H3_FLAG_SEND_DONE) !== 0 ||
      this.phase[k] === H3_PHASE_WT_HELD ||
      slots[k].stopCode >= 0
    ) {
      return H3_CLOSED
    }
    if (!this.drain(k, id)) {
      this.mark(k, H3_FLAG_BLOCKED)
      return H3_AGAIN
    }
    const n: i32 = this.put(id, buf, off, len, fin)
    if (n < 0) {
      return H3_CLOSED
    }
    if (n < len) {
      this.mark(k, H3_FLAG_BLOCKED)
    } else if (fin) {
      this.mark(k, H3_FLAG_SEND_DONE)
    }
    return n > 0 || (fin && len === 0) ? n : H3_AGAIN
  }

  /**
   * Resets this side of WebTransport stream `id` with `code`; the client's side goes on.
   *
   * @param id A WebTransport stream known here.
   * @param code The application error code RESET_STREAM carries; nothing is sent when this side is
   *   already finished or reset.
   * @returns 0; H3_CLOSED for a stream that is not a WebTransport one known here, or any stream once
   *   the connection has failed.
   */
  resetStream(id: i64, code: i64): i32 {
    const k: i32 = this.wtSlot(id)
    if (k < 0) {
      return H3_CLOSED
    }
    this.abandon(k, id, code)
    return 0
  }

  /**
   * Asks the client to stop its side of WebTransport stream `id` with
   * `code`, and drops what it still sends; this side's goes on. Answers 0 or
   * H3_CLOSED.
   *
   * @param id A WebTransport stream known here.
   * @param code The application error code STOP_SENDING carries; nothing is sent when the client's
   *   side has already ended or is being dropped.
   * @returns 0; H3_CLOSED for a stream that is not a WebTransport one known here, or any stream once
   *   the connection has failed.
   */
  stopStream(id: i64, code: i64): i32 {
    const k: i32 = this.wtSlot(id)
    if (k < 0) {
      return H3_CLOSED
    }
    this.stopReading(k, id, code)
    return 0
  }

  // ---- Request streams ------------------------------------------------------------

  /** The next event of request stream `id` in slot `k`. */
  private requestStep(k: i32, id: i64): i32 {
    const slots: QuicStream[] = this.quic.streams.slots
    if (k < 0 || k >= toI32(slots.length)) {
      return this.fail(H3_INTERNAL_ERROR) // never: `step` found `k` in the table
    }
    const stream: QuicStream = slots[k]
    while (this.state !== H3_STATE_FAILED) {
      // Never: the table is as long as `slotId`, and nothing resizes it.
      if (k >= toI32(this.phase.length) || k >= toI32(this.flags.length)) {
        return this.fail(H3_INTERNAL_ERROR)
      }
      const phase: i32 = this.phase[k]
      if (stream.stopCode >= 0 && (this.flags[k] & H3_FLAG_SEND_DONE) === 0) {
        // The client stopped the response (QUIC answered with RESET_STREAM, §3.5 of RFC 9000).
        const told: boolean = (this.flags[k] & H3_FLAG_DELIVERED) !== 0
        this.mark(k, H3_FLAG_SEND_DONE)
        const charged: i32 = this.chargeReset(k)
        if (charged !== H3_NEED_MORE) {
          return charged
        }
        if (told) {
          if (phase !== H3_PHASE_DONE && k < toI32(this.phase.length)) {
            this.phase[k] = H3_PHASE_DISCARD
          }
          return this.resetEvent(id, stream.stopCode, true)
        }
      }
      if (phase === H3_PHASE_DONE) {
        return this.writable(k, id)
      }
      if (phase === H3_PHASE_DISCARD) {
        return this.discard(k, id)
      }
      if (
        k >= toI32(this.flags.length) ||
        k >= toI32(this.headLen.length) ||
        k >= toI32(this.frameLeft.length) ||
        k >= toI32(this.frameType.length)
      ) {
        return this.fail(H3_INTERNAL_ERROR) // never, as above
      }
      if (this.webtransport && !this.settingsSeen && phase === H3_PHASE_HEADERS && this.headLen[k] === 0) {
        // draft-02 §3.1: with WebTransport on, a request waits for the client's SETTINGS, which say whether it may be a session.
        const count: i32 = this.waitCount
        if ((this.flags[k] & H3_FLAG_WAITING) === 0 && count >= 0 && count < toI32(this.waiting.length)) {
          this.waiting[count] = id
          this.waitCount = count + 1
          this.flags[k] = this.flags[k] | H3_FLAG_WAITING
        }
        return H3_NEED_MORE
      }
      const left: i64 = this.frameLeft[k]
      if (left < 0) {
        const event: i32 = this.requestFrame(k, id)
        if (event === H3_CONTINUE) {
          continue
        }
        if (event !== H3_NEED_MORE) {
          return event
        }
        // The header is not all in yet, unless the stream moved on to another phase.
        if (k < toI32(this.phase.length) && this.phase[k] === phase) {
          return this.writable(k, id)
        }
        continue
      }
      const type: i64 = this.frameType[k]
      if (type === H3_FRAME_HEADERS) {
        // A field section is decoded whole: wait until all of it is in.
        if (stream.resetCode < 0 && stream.readable() < left) {
          const read: i64 = stream.recvRead
          const final: i64 = stream.recvFinal
          // The section runs past the stream's final size. `recvRead` is never negative.
          if (final >= 0 && read >= 0 && left > final - read) {
            return this.fail(H3_FRAME_ERROR)
          }
          return this.writable(k, id)
        }
        const length: i32 = toI32(left)
        if (!this.borrowSection()) {
          return this.fail(H3_INTERNAL_ERROR)
        }
        const n: i32 = this.quic.streamRead(id, this.section, H3_ZERO, length)
        if (n < 0) {
          return this.giveSection(H3_ZERO)
            ? this.ended(k, id, n, stream.resetCode)
            : this.fail(H3_INTERNAL_ERROR)
        }
        if (n !== length) {
          return this.giveSection(n) ? this.writable(k, id) : this.fail(H3_INTERNAL_ERROR)
        }
        if (k < toI32(this.frameLeft.length)) {
          this.frameLeft[k] = -1 // always: nothing resizes the table
        }
        // `fieldSection` copies what it keeps into `fields`: the section is not read after it.
        const event: i32 = this.fieldSection(k, id, length)
        if (!this.giveSection(length)) {
          return this.fail(H3_INTERNAL_ERROR)
        }
        if (event !== H3_NEED_MORE) {
          return event
        }
        continue
      }
      // DATA, a payload being skipped, or an unknown frame's.
      const want: i32 = toI32(http3Min(left, toI64(this.config.bodyChunk)))
      const resetCode: i64 = stream.resetCode
      const n: i32 = this.readData(id, want)
      if (n === 0) {
        return this.writable(k, id)
      }
      if (n < 0) {
        return n === QUIC_STREAM_END ? this.fail(H3_FRAME_ERROR) : this.ended(k, id, n, resetCode)
      }
      // Never: nothing resizes the table.
      if (
        k >= toI32(this.frameLeft.length) ||
        k >= toI32(this.contentLeft.length) ||
        k >= toI32(this.phase.length)
      ) {
        return this.fail(H3_INTERNAL_ERROR)
      }
      const rest: i64 = left - toI64(n)
      this.frameLeft[k] = rest
      if (type === H3_FRAME_DATA) {
        if (rest === 0) {
          this.frameLeft[k] = -1
        }
        const owed: i64 = this.contentLeft[k]
        if (owed >= 0) {
          if (toI64(n) > owed) {
            // §4.1.2: the body is longer than its content-length.
            return this.streamError(k, id, H3_MESSAGE_ERROR)
          }
          this.contentLeft[k] = owed - toI64(n)
        }
        this.stream = id
        this.dataStart = 0
        this.dataLength = n
        return H3_DATA
      }
      if (rest === 0) {
        this.frameLeft[k] = -1
        if (this.phase[k] === H3_PHASE_SKIP) {
          return this.answerTooLarge(k, id)
        }
      }
    }
    return H3_ERROR
  }

  /**
   * Reads the next frame header of request stream `id` and decides what its
   * payload is (§4.1, §7.2): DATA after HEADERS, HEADERS first or as
   * trailers, and anything else unknown and skipped, or refused where
   * RFC 9114 says so. A stream that ends here ends the request.
   */
  private requestFrame(k: i32, id: i64): i32 {
    const slots: QuicStream[] = this.quic.streams.slots
    if (k < 0 || k >= toI32(slots.length)) {
      return this.fail(H3_INTERNAL_ERROR) // never: `requestStep` holds a slot of the table
    }
    const resetCode: i64 = slots[k].resetCode
    const got: i32 = this.readHeader(k, id)
    if (got === 0) {
      return H3_NEED_MORE
    }
    // Never: the table is as long as `slotId`, and nothing resizes it.
    if (
      k >= toI32(this.headLen.length) ||
      k >= toI32(this.flags.length) ||
      k >= toI32(this.phase.length) ||
      k >= toI32(this.frameType.length) ||
      k >= toI32(this.frameLeft.length)
    ) {
      return this.fail(H3_INTERNAL_ERROR)
    }
    if (got < 0) {
      if (got === QUIC_STREAM_END && this.headLen[k] > 0) {
        return this.fail(H3_FRAME_ERROR)
      }
      if ((this.flags[k] & H3_FLAG_LATE) !== 0) {
        this.reject(k, id)
        return this.dropped(id)
      }
      return this.ended(k, id, got, resetCode)
    }
    const type: i64 = this.header.type
    const length: i64 = this.header.length
    const phase: i32 = this.phase[k]
    if (type === H3_FRAME_WEBTRANSPORT_STREAM && this.webtransport) {
      if (phase !== H3_PHASE_HEADERS) {
        // draft-02 §4.2: the signal opens a stream, and is nothing anywhere else.
        return this.fail(H3_FRAME_ERROR)
      }
      // Its "length" is the session ID. A stream past this side's GOAWAY counts once it is held, for a session below it.
      this.flags[k] = this.flags[k] | H3_FLAG_WT
      const event: i32 = this.held(k, id, length)
      if (event === H3_STREAM && k < toI32(this.flags.length) && (this.flags[k] & H3_FLAG_LATE) !== 0) {
        this.flags[k] = (this.flags[k] & ~H3_FLAG_LATE) | H3_FLAG_COUNTED
        this.live = h3Count(this.live)
      }
      return event
    }
    if ((this.flags[k] & H3_FLAG_LATE) !== 0) {
      this.reject(k, id)
      return this.dropped(id)
    }
    if (type === H3_FRAME_DATA) {
      if (phase !== H3_PHASE_BODY) {
        return this.fail(H3_FRAME_UNEXPECTED)
      }
      this.frameType[k] = type
      this.frameLeft[k] = length > 0 ? length : -1
      return H3_CONTINUE
    }
    if (type === H3_FRAME_HEADERS) {
      if (phase === H3_PHASE_TRAILED) {
        return this.fail(H3_FRAME_UNEXPECTED)
      }
      if (length > toI64(this.config.maxFieldSectionSize)) {
        if (phase === H3_PHASE_HEADERS) {
          // §4.2.2: the section is skipped and answered with a 431.
          this.phase[k] = H3_PHASE_SKIP
          this.frameType[k] = H3_SKIP_TYPE
          this.frameLeft[k] = length
          return H3_CONTINUE
        }
        return this.streamError(k, id, H3_EXCESSIVE_LOAD)
      }
      this.frameType[k] = type
      this.frameLeft[k] = length
      if (length === 0) {
        // An empty section has no prefix, which QPACK refuses.
        this.frameLeft[k] = -1
        return this.fieldSection(k, id, H3_ZERO)
      }
      return H3_CONTINUE
    }
    if (
      type === H3_FRAME_SETTINGS ||
      type === H3_FRAME_GOAWAY ||
      type === H3_FRAME_MAX_PUSH_ID ||
      type === H3_FRAME_CANCEL_PUSH ||
      type === H3_FRAME_PUSH_PROMISE ||
      h3ReservedHttp2Frame(type)
    ) {
      return this.fail(H3_FRAME_UNEXPECTED)
    }
    if (k >= toI32(this.frameType.length) || k >= toI32(this.frameLeft.length)) {
      return this.fail(H3_INTERNAL_ERROR) // never, as above
    }
    // §9: an unknown frame type is skipped, wherever it comes.
    this.frameType[k] = H3_SKIP_TYPE
    this.frameLeft[k] = length > 0 ? length : -1
    return H3_CONTINUE
  }

  /**
   * A whole HEADERS payload of `length` bytes is in `section`: the request's
   * field section, or its trailers. Decodes it, copies it into `fields` and
   * checks it there.
   */
  private fieldSection(k: i32, id: i64, length: i32): i32 {
    const section: u8[] = this.section
    if (length < 0 || length > toI32(section.length)) {
      return this.fail(H3_INTERNAL_ERROR) // never: `requestStep` passes a payload it holds whole in `section`
    }
    const start: i32 = 0
    const result: i64 = this.decoder.decode(section, start, length)
    if (k < 0 || k >= toI32(this.phase.length)) {
      return this.fail(H3_INTERNAL_ERROR) // never: `requestStep` holds a slot of the table, which nothing resizes
    }
    const first: boolean = this.phase[k] === H3_PHASE_HEADERS
    if (result === QPACK_SECTION_TOO_LARGE) {
      return first ? this.answerTooLarge(k, id) : this.streamError(k, id, H3_EXCESSIVE_LOAD)
    }
    if (result !== QPACK_OK) {
      return this.fail(result)
    }
    if (!this.copyFields()) {
      return this.fail(H3_INTERNAL_ERROR) // never: see `copyOf`
    }
    if (!first) {
      if (this.fields.readTrailers(this.nameList, this.valueList) !== HTTP_FIELDS_OK) {
        return this.streamError(k, id, H3_MESSAGE_ERROR)
      }
      if (k >= toI32(this.phase.length)) {
        return this.fail(H3_INTERNAL_ERROR) // never, as above
      }
      this.phase[k] = H3_PHASE_TRAILED
      this.stream = id
      return H3_TRAILERS
    }
    if (this.fields.readRequest(this.nameList, this.valueList, this.connect) !== HTTP_FIELDS_OK) {
      return this.streamError(k, id, H3_MESSAGE_ERROR)
    }
    // An extended CONNECT reaches the program like any request, `fields.protocol` set:
    // `nish/net/webtransport` makes a session of one whose protocol is `webtransport`.
    if (
      k >= toI32(this.contentLeft.length) ||
      k >= toI32(this.phase.length) ||
      k >= toI32(this.flags.length)
    ) {
      return this.fail(H3_INTERNAL_ERROR) // never, as above
    }
    this.contentLeft[k] = this.fields.contentLength
    this.phase[k] = H3_PHASE_BODY
    this.flags[k] = this.flags[k] | H3_FLAG_DELIVERED
    const heads: i32 = this.heads
    this.heads = heads >= 0 && heads < 2147483647 ? heads + 1 : H3_ZERO
    this.stream = id
    return H3_REQUEST
  }

  /**
   * Copies the decoder's fields into the connection's own arrays and the lists `fields` reads.
   * False, both lists emptied, if a copy could not be made (never: see `copyOf`).
   */
  private copyFields(): boolean {
    const d: QpackDecoder = this.decoder
    http3EmptyList(this.nameList)
    http3EmptyList(this.valueList)
    this.poolUsed.fill(H3_ZERO)
    // The decoder's four arrays hold `count` fields each, so the length tests never end the loop early.
    for (
      let i: i32 = 0;
      i < d.count &&
      i < toI32(d.nameStart.length) &&
      i < toI32(d.nameLength.length) &&
      i < toI32(d.valueStart.length) &&
      i < toI32(d.valueLength.length);
      i++
    ) {
      const valueStart: i32 = d.valueStart[i]
      const valueLength: i32 = d.valueLength[i]
      if (
        !this.copyOf(this.nameList, d, d.nameStart[i], d.nameLength[i]) ||
        !this.copyOf(this.valueList, d, valueStart, valueLength)
      ) {
        http3EmptyList(this.nameList)
        http3EmptyList(this.valueList)
        return false
      }
    }
    return true
  }

  /**
   * Pushes onto `list` a copy of the decoder's bytes `[start, start + length)`,
   * in an array of the size class `length` falls in: class `j` holds arrays
   * made with room for 2^j bytes, for strings shorter than that and at least
   * half as long. A section takes the arrays of each class in order and the
   * next takes the same ones again, so a class grows only when one section
   * needs more of its size than any before it, and the total stays bounded by
   * the field-section cap (`docs/security/http3.md`, H3-2). False, pushing nothing, where
   * the pools are not as built or the copy's windows do not fit (neither happens).
   */
  private copyOf(list: u8[][], d: QpackDecoder, start: i32, length: i32): boolean {
    let j: i32 = 0
    // 23 is H3_FIELD_CLASSES - 1, spelled out so the prover bounds `1 << j`.
    while (j < 23 && 1 << j <= length) {
      j++
    }
    const pools: u8[][][] = this.pools
    const poolUsed: i32[] = this.poolUsed
    // Never: both hold H3_FIELD_CLASSES entries, and `used` counts the arrays of its class this
    // section took, at most one past the class's last.
    if (j < 0 || j > 23 || j >= toI32(pools.length) || j >= toI32(poolUsed.length)) {
      return false
    }
    const pool: u8[][] = pools[j]
    const used: i32 = poolUsed[j]
    if (used < 0 || used > toI32(pool.length) || used >= 2147483646) {
      return false // never, as above
    }
    poolUsed[j] = used + 1
    if (used === toI32(pool.length)) {
      // Made with room for the class, then filled below like any reused one. A `u16` length
      // needs no check, and holds every class the default 16,384-byte cap reaches; a class past
      // 2^15, under a larger cap, starts at 2^15 and grows on the pushes below.
      const room: i32 = j <= 15 ? 1 << j : 32768
      pool.push(new Array<u8>(toU16(room)))
    }
    if (used >= toI32(pool.length)) {
      return false // never: the push above made it
    }
    const out: u8[] = pool[used]
    const bytes: u8[] = d.bytes
    if (length < 3) {
      // Fewer bytes than the bulk copy below repays its set-up for: a section of hundreds of
      // one-byte values, which a client is free to send, must not cost more for it.
      http3Empty(out)
      let at: i32 = start > 0 ? start : H3_ZERO
      for (let i: i32 = 0; i < length && at >= 0 && at < toI32(bytes.length); i++) {
        out.push(bytes[at])
        at = at + 1
      }
      list.push(out)
      return true
    }
    const held: i32 = toI32(bytes.length)
    let from: i32 = start
    if (from < 0 || from > held) {
      from = from < 0 ? 0 : held
    }
    // What is left of the decoder's bytes, where the field would run past them (never).
    let size: i32 = length
    if (from >= 0 && from <= held && size > held - from) {
      size = held - from
    }
    // The array keeps the length its last field had: brought to this one's, then written over
    // whole, so nothing of that field is left to read.
    while (toI32(out.length) > 0 && toI32(out.length) > size) {
      out.pop()
    }
    while (toI32(out.length) < size) {
      out.push(0)
    }
    if (!tryCopyBytes(out, 0, bytes, from, size)) {
      return false // never: both windows were fitted above
    }
    list.push(out)
    return true
  }

  /**
   * The request stream ended, cleanly (`n` is `QUIC_STREAM_END`) or by the
   * client's RESET_STREAM with `resetCode`, at a frame boundary.
   */
  private ended(k: i32, id: i64, n: i32, resetCode: i64): i32 {
    const phases: i32[] = this.phase
    if (
      k < 0 ||
      k >= toI32(phases.length) ||
      k >= toI32(this.flags.length) ||
      k >= toI32(this.contentLeft.length)
    ) {
      return H3_NEED_MORE // never: every caller holds a slot of the table
    }
    const phase: i32 = phases[k]
    phases[k] = H3_PHASE_DONE
    const delivered: boolean = (this.flags[k] & H3_FLAG_DELIVERED) !== 0
    const owed: i64 = this.contentLeft[k]
    this.mark(k, H3_FLAG_RECV_DONE)
    if (n === QUIC_STREAM_ERR_RESET) {
      // §4.1.1: a response to a request that will not finish is abandoned too.
      this.abandon(k, id, resetCode === H3_REQUEST_CANCELLED ? H3_REQUEST_CANCELLED : H3_REQUEST_INCOMPLETE)
      const charged: i32 = this.chargeReset(k)
      if (charged !== H3_NEED_MORE) {
        return charged
      }
      return delivered ? this.resetEvent(id, resetCode, true) : this.dropped(id)
    }
    if (n !== QUIC_STREAM_END) {
      return H3_NEED_MORE
    }
    if (phase === H3_PHASE_HEADERS || phase === H3_PHASE_SKIP) {
      // §4.1.1: the stream ended before a whole request.
      this.abandon(k, id, H3_REQUEST_INCOMPLETE)
      this.streamErrors = h3Count(this.streamErrors)
      const charged: i32 = this.chargeReset(k)
      return charged !== H3_NEED_MORE ? charged : this.dropped(id)
    }
    if (owed > 0) {
      // §4.1.2: the body is shorter than its content-length.
      this.abandon(k, id, H3_MESSAGE_ERROR)
      this.streamErrors = h3Count(this.streamErrors)
      const charged: i32 = this.chargeReset(k)
      return charged !== H3_NEED_MORE ? charged : this.resetEvent(id, H3_MESSAGE_ERROR, false)
    }
    this.stream = id
    return H3_END
  }

  /** Resets this side's half of request stream `id` with `code`, unless it is done already. */
  private abandon(k: i32, id: i64, code: i64): void {
    if (k < 0 || k >= toI32(this.flags.length)) {
      return // never: every caller holds a slot of the table
    }
    if ((this.flags[k] & H3_FLAG_SEND_DONE) === 0) {
      this.quic.streamReset(id, code)
    }
    this.mark(k, H3_FLAG_SEND_DONE)
  }

  /** A stream error (§8): the request is reset both ways with `code`, and the program told when it knew the request. */
  private streamError(k: i32, id: i64, code: i64): i32 {
    const phases: i32[] = this.phase
    if (k < 0 || k >= toI32(phases.length) || k >= toI32(this.flags.length)) {
      return H3_NEED_MORE // never: every caller holds a slot of the table
    }
    phases[k] = H3_PHASE_DISCARD
    const delivered: boolean = (this.flags[k] & H3_FLAG_DELIVERED) !== 0
    this.streamErrors = h3Count(this.streamErrors)
    this.abandon(k, id, code)
    this.quic.streamStopSending(id, code)
    const charged: i32 = this.chargeReset(k)
    if (charged !== H3_NEED_MORE) {
      return charged
    }
    if (delivered) {
      return this.resetEvent(id, code, false)
    }
    return this.dropped(id)
  }

  /**
   * Charges request `k` to the reset budget, once whatever reset it: a client
   * that cannot reset many requests itself provokes this side into it
   * (MadeYouReset, CVE-2025-8671). Answers H3_NEED_MORE, or once the budget
   * is spent the connection error H3_EXCESSIVE_LOAD (§10.5).
   */
  private chargeReset(k: i32): i32 {
    if (k < 0 || k >= toI32(this.flags.length)) {
      return H3_NEED_MORE // never: every caller holds a slot of the table
    }
    if ((this.flags[k] & H3_FLAG_CHARGED) !== 0) {
      return H3_NEED_MORE
    }
    this.flags[k] = this.flags[k] | H3_FLAG_CHARGED
    // A spent budget fails the connection, so the credit never goes below 0.
    const credit: i32 = this.resetCredit
    if (credit <= 0) {
      return this.fail(H3_EXCESSIVE_LOAD)
    }
    this.resetCredit = credit - 1
    return H3_NEED_MORE
  }

  /** This side ended request `k`'s response with a FIN: its send side is done, and a request the program answered earns the reset budget one back. */
  private answered(k: i32): void {
    if (k < 0 || k >= toI32(this.flags.length)) {
      return // never: every caller holds a slot of the table
    }
    const delivered: boolean = (this.flags[k] & H3_FLAG_DELIVERED) !== 0
    this.mark(k, H3_FLAG_SEND_DONE)
    const credit: i32 = this.resetCredit
    if (delivered && credit < this.config.resetBudget && credit < 2147483647) {
      this.resetCredit = credit + 1
    }
  }

  /** H3_DROPPED for request stream `id` with WebTransport on, which waits on such a stream; H3_NEED_MORE without. */
  private dropped(id: i64): i32 {
    if (!this.webtransport) {
      return H3_NEED_MORE
    }
    this.stream = id
    return H3_DROPPED
  }

  /** H3_RESET for `id` with `code`. */
  private resetEvent(id: i64, code: i64, byPeer: boolean): i32 {
    this.stream = id
    this.errorCode = code
    this.resetByPeer = byPeer
    return H3_RESET
  }

  /**
   * A request whose field section is past `maxFieldSectionSize`: answered
   * with a 431 and its stream asked to stop with H3_NO_ERROR (§4.2.2,
   * §4.1.2). The program never sees it. A peer whose own
   * SETTINGS_MAX_FIELD_SECTION_SIZE has room for a bare 431 but not for one
   * with the date gets it without the date rather than a reset.
   */
  private answerTooLarge(k: i32, id: i64): i32 {
    this.tooLarge = h3Count(this.tooLarge)
    const empty: u8[][] = this.nameList
    http3EmptyList(empty)
    let r: i32 = this.writeHead(k, id, H3_STATUS_TOO_LARGE, empty, empty, true, true)
    if (r === H3_TOO_LARGE) {
      r = this.writeHead(k, id, H3_STATUS_TOO_LARGE, empty, empty, true, false)
    }
    if (r !== 0) {
      this.abandon(k, id, H3_EXCESSIVE_LOAD)
    }
    this.quic.streamStopSending(id, H3_NO_ERROR)
    const phases: i32[] = this.phase
    if (k < 0 || k >= toI32(phases.length)) {
      return H3_NEED_MORE // never: every caller holds a slot of the table
    }
    phases[k] = H3_PHASE_DISCARD
    const charged: i32 = this.chargeReset(k)
    return charged !== H3_NEED_MORE ? charged : this.dropped(id)
  }

  /**
   * The stream's write side, when a write was held back: owed bytes are
   * written, and once the buffer has room again the program is told with
   * H3_WRITABLE. Answers that, or H3_NEED_MORE.
   */
  private writable(k: i32, id: i64): i32 {
    if (k < 0 || k >= toI32(this.flags.length)) {
      return H3_NEED_MORE // never: every caller holds a slot of the table
    }
    // The read before this may have failed the connection, which has no event left but H3_ERROR.
    if (this.state === H3_STATE_FAILED) {
      return H3_NEED_MORE
    }
    const flags: i32 = this.flags[k]
    if ((flags & H3_FLAG_BLOCKED) === 0 || (flags & H3_FLAG_SEND_DONE) !== 0 || !this.drain(k, id)) {
      return H3_NEED_MORE
    }
    const slots: QuicStream[] = this.quic.streams.slots
    if (k >= toI32(slots.length) || k >= toI32(this.flags.length)) {
      return H3_NEED_MORE // never: every caller holds a slot of the table
    }
    if (slots[k].room() <= 0) {
      // What was owed took all the room: a write that takes nothing asks QUIC for the event again.
      this.quic.streamWrite(id, this.zeros, H3_ZERO, H3_ONE, false)
      return H3_NEED_MORE
    }
    if (k >= toI32(this.flags.length)) {
      return H3_NEED_MORE // never: every caller holds a slot of the table
    }
    this.flags[k] = this.flags[k] & ~H3_FLAG_BLOCKED
    this.stream = id
    return H3_WRITABLE
  }

  // ---- Writing ----------------------------------------------------------------------

  /** The slot of request stream `id` when the program may write to it, else -1. */
  private writeSlot(id: i64): i32 {
    if (this.state === H3_STATE_FAILED || !http3IsRequest(id)) {
      return -1
    }
    const k: i32 = this.quic.streams.slotOf(id)
    if (k < 0 || k >= toI32(this.slotId.length) || this.slotId[k] !== id) {
      return -1
    }
    const slots: QuicStream[] = this.quic.streams.slots
    if (k >= toI32(this.flags.length) || k >= toI32(slots.length)) {
      return -1 // never: slotId, flags and the stream table hold a slot each
    }
    const flags: i32 = this.flags[k]
    if ((flags & H3_FLAG_DELIVERED) === 0 || (flags & H3_FLAG_SEND_DONE) !== 0) {
      return -1
    }
    return slots[k].stopCode >= 0 ? -1 : k
  }

  /**
   * Writes the bytes owed on stream `id` before anything else — the rest of
   * a frame header, a filler's payload — as far as the send buffer takes
   * them. Answers whether none are owed now.
   */
  private drain(k: i32, id: i64): boolean {
    // 3072 is the most slots and 16 H3_HEAD, spelled out so the prover bounds `base`.
    if (k < 0 || k >= 3072) {
      return false // never: every caller holds a slot of the table
    }
    const base: i32 = k * 16
    while (k < toI32(this.pendLen.length) && k < toI32(this.pendAt.length)) {
      const owed: i32 = this.pendLen[k]
      const at: i32 = this.pendAt[k]
      if (owed <= 0) {
        break
      }
      if (owed > 16 || at < 0 || at > 16) {
        return false // never: owe queues at most H3_HEAD bytes, and a write takes no more than asked
      }
      const n: i32 = this.put(id, this.pend, base + at, owed, false)
      if (n <= 0 || n > owed) {
        return false
      }
      if (k >= toI32(this.pendLen.length) || k >= toI32(this.pendAt.length)) {
        return false // never: nothing resizes the table
      }
      this.pendAt[k] = at + n
      this.pendLen[k] = owed - n
    }
    while (k < toI32(this.fillLeft.length)) {
      const fill: i64 = this.fillLeft[k]
      if (fill <= 0) {
        break
      }
      const want: i32 = toI32(http3Min(fill, toI64(toI32(this.zeros.length))))
      const n: i32 = this.quic.streamWrite(id, this.zeros, H3_ZERO, want, false)
      if (n <= 0) {
        return false
      }
      if (k >= toI32(this.fillLeft.length)) {
        return false // never: nothing resizes the table
      }
      this.fillLeft[k] = fill - toI64(n)
    }
    return true
  }

  /** Queues `buf[0 .. n)`, a frame header, as the bytes owed first on slot `k`. */
  private owe(k: i32, buf: u8[], n: i32): void {
    // 3072 is the most slots and 16 H3_HEAD, spelled out so the prover bounds `base`.
    if (k < 0 || k >= 3072 || k >= toI32(this.pendAt.length) || k >= toI32(this.pendLen.length)) {
      return // never: every caller holds a slot of the table
    }
    const base: i32 = k * 16
    const pend: u8[] = this.pend
    for (let j: i32 = 0; j < n && j < 16 && j < toI32(buf.length); j++) {
      const at: i32 = base + j
      if (at >= toI32(pend.length)) {
        break // never: pend holds H3_HEAD bytes a slot
      }
      pend[at] = buf[j]
    }
    this.pendAt[k] = 0
    this.pendLen[k] = n < 16 ? n : 16
  }

  /**
   * A frame of `need` bytes must go whole and the send buffer has less room:
   * the room left is filled with a reserved frame the client skips (§7.2.8),
   * so that QUIC names the stream again once acknowledgements free room.
   */
  private arm(k: i32, id: i64): void {
    const slots: QuicStream[] = this.quic.streams.slots
    if (k < 0 || k >= toI32(slots.length)) {
      return // never: every caller holds a slot of the table
    }
    const stream: QuicStream = slots[k]
    const room: i64 = stream.room()
    this.mark(k, H3_FLAG_BLOCKED)
    if (room > 0) {
      // A reserved frame of exactly `room` bytes: its type, its length in
      // the varint size that makes the sum come out (RFC 9000 §16 lets a
      // varint be longer than it needs), and zeros. One byte of room cannot
      // hold a frame, so it takes the type and owes the length.
      let size: i32 = 1
      if (room > 65) {
        size = 2
      }
      if (room > 16386) {
        size = 4
      }
      const payload: i64 = room > 1 ? room - toI64(1 + size) : toI64(0)
      const scratch: u8[] = this.scratch
      if (toI32(scratch.length) < 1) {
        return // never: the scratch holds 64 bytes
      }
      scratch[0] = toU8(H3_FILLER_TYPE)
      const n: i32 = quicVarintPut(scratch, H3_ONE, payload, size)
      this.owe(k, scratch, n)
      if (k >= toI32(this.fillLeft.length)) {
        return // never: nothing resizes the table
      }
      this.fillLeft[k] = payload
      if (!this.drain(k, id)) {
        return
      }
    }
    // The room is filled: a write that takes nothing asks QUIC for the event.
    if (stream.room() === toI64(0)) {
      this.quic.streamWrite(id, this.zeros, H3_ZERO, H3_ONE, false)
    }
  }

  /**
   * Puts this second's `date` into the client's QPACK table once a second
   * response needs it, on this side's encoder stream. The instructions go
   * whole or not at all: a stream without room for them keeps the date a
   * literal, and a later response tries again.
   */
  private offerDate(): void {
    if (this.ownEncoder < 0 || !this.encoder.wantsDate(this.date)) {
      return
    }
    const k: i32 = this.quic.streams.slotOf(this.ownEncoder)
    const slots: QuicStream[] = this.quic.streams.slots
    // A connection that is closing takes no bytes, nor does a stream the
    // client stopped: `ownStream` closes the connection for that once its
    // event is read.
    if (
      this.quic.state !== QUIC_STATE_CONNECTED ||
      k < 0 ||
      k >= toI32(slots.length) ||
      slots[k].stopCode >= 0 ||
      slots[k].room() < H3_DATE_ROOM
    ) {
      return
    }
    const out: u8[] = this.encoded
    http3Empty(out)
    this.encoder.insertDate(out)
    if (!this.writeWhole(this.ownEncoder, out, toI32(out.length))) {
      this.fail(H3_INTERNAL_ERROR) // never: the connection is up, and the stream has the room and was not stopped
    }
  }

  /**
   * Encodes `:status` (unless it is 0, for trailers), the server's `date`
   * for a final status when `dated` unless `names` holds one, and
   * `names`/`values` into a HEADERS frame and writes it whole to stream `id`,
   * with the FIN when `fin`. The date counts against the peer's
   * SETTINGS_MAX_FIELD_SECTION_SIZE as any field does. Answers 0, H3_AGAIN,
   * or H3_TOO_LARGE.
   */
  private writeHead(
    k: i32,
    id: i64,
    status: i32,
    names: u8[][],
    values: u8[][],
    fin: boolean,
    dated: boolean
  ): i32 {
    const out: u8[] = this.encoded
    const own: boolean = dated && status >= 200 && toI32(this.date.length) > 0 && !http3NamesHoldDate(names)
    if (own) {
      this.offerDate()
    }
    // One byte for a date the client already holds, in place of a literal's 24.
    const named: boolean = own && this.encoder.holdsDate(this.date, id)
    http3Empty(out)
    if (named) {
      this.encoder.beginDatedSection(out)
    } else {
      this.encoder.beginSection(out)
    }
    let size: i64 = 0
    const digits: u8[] = this.statusValue
    // Every caller passes 0 for trailers or a status of three digits.
    if (status > 0 && status < 1000 && toI32(digits.length) >= 3) {
      digits[0] = toU8(H3_DIGIT_ZERO + status / 100)
      digits[1] = toU8(H3_DIGIT_ZERO + ((status / 10) % 10))
      digits[2] = toU8(H3_DIGIT_ZERO + (status % 10))
      const nameLength: i32 = toI32(this.statusName.length)
      const valueLength: i32 = toI32(digits.length)
      this.encoder.encodeWholeField(out, this.statusName, digits, false, true)
      size = toI64(nameLength) + toI64(valueLength) + toI64(QPACK_FIELD_OVERHEAD)
    }
    if (own) {
      const nl: i32 = toI32(this.dateName.length)
      const vl: i32 = toI32(this.date.length)
      if (named) {
        this.encoder.encodeHeldDate(out)
      } else {
        this.encoder.encodeWholeField(out, this.dateName, this.date, false, true)
      }
      if (size >= 0 && size < 1073741824) {
        size = size + toI64(nl) + toI64(vl) + toI64(QPACK_FIELD_OVERHEAD)
      }
    }
    const n: i32 = toI32(names.length)
    for (let j: i32 = 0; j < n && j < toI32(names.length) && j < toI32(values.length); j++) {
      const name: u8[] = names[j]
      const value: u8[] = values[j]
      const nl: i32 = toI32(name.length)
      const vl: i32 = toI32(value.length)
      this.encoder.encodeWholeField(out, name, value, httpFieldSensitive(name), true)
      // The sum stops growing past 2^30 bytes: a section that size is past any stream buffer.
      if (size >= 0 && size < 1073741824) {
        size = size + toI64(nl) + toI64(vl) + toI64(QPACK_FIELD_OVERHEAD)
      }
    }
    const limit: i64 = this.peer.maxFieldSectionSize
    const encoded: i32 = toI32(out.length)
    const head: i32 = h3FrameHeaderSize(H3_FRAME_HEADERS, toI64(encoded))
    if (head < 0 || head > 16) {
      return H3_TOO_LARGE // never: a frame header is two varints, 16 bytes at most
    }
    const total: i64 = toI64(head) + toI64(encoded)
    if ((limit >= 0 && size > limit) || total > toI64(this.quic.streams.bufferSize)) {
      return H3_TOO_LARGE
    }
    if (!this.drain(k, id)) {
      this.mark(k, H3_FLAG_BLOCKED)
      return H3_AGAIN
    }
    const slots: QuicStream[] = this.quic.streams.slots
    if (k < 0 || k >= toI32(slots.length)) {
      return H3_AGAIN // never: every caller holds a slot of the table
    }
    if (slots[k].room() < total) {
      this.arm(k, id)
      return H3_AGAIN
    }
    const hp: i32 = h3PutFrameHeader(
      this.scratch,
      H3_ZERO,
      toI32(this.scratch.length),
      H3_FRAME_HEADERS,
      toI64(encoded)
    )
    this.put(id, this.scratch, H3_ZERO, hp, false)
    if (this.state === H3_STATE_FAILED) {
      return H3_CLOSED
    }
    const taken: i32 = this.quic.streamWrite(id, out, H3_ZERO, encoded, fin)
    // A section the client stopped the stream of never reaches it, so no
    // acknowledgment would come to free the date it names.
    if (named && taken === encoded) {
      this.encoder.sentDatedSection(id)
    }
    this.mark(k, H3_FLAG_HEADERS_SENT)
    if (fin) {
      this.answered(k)
    }
    return 0
  }

  /**
   * Sends the response head on request stream `id`: `status` (200 to 599)
   * and the fields `names`/`values` (lowercase names, no pseudo-headers),
   * ending the stream when `endStream`. Answers 0; H3_CLOSED for a stream
   * that is not an open request; H3_INVALID for a second head, a status out
   * of range or a field `httpFieldsCheckOutgoing` refuses; H3_TOO_LARGE for a
   * section past the client's SETTINGS_MAX_FIELD_SECTION_SIZE; or H3_AGAIN.
   *
   * @param id The request stream, as H3_REQUEST named it in `stream`.
   * @param status The final status, 200 to 599.
   * @param names The field names, lowercase and valid, as many as `values`; encoded, not kept.
   * @param values The field values, one per name; encoded, not kept.
   * @param endStream True to end the stream with the head, for a response with no body.
   * @returns 0 once the whole HEADERS frame is in the send buffer; H3_CLOSED for a stream that is not
   *   an open request: unknown, not yet handed to the program, its response finished or reset, stopped
   *   by the client, or any stream once the connection has failed;
   *   H3_INVALID as above; H3_TOO_LARGE for a section past the client's limit or a frame past the
   *   stream's buffer; H3_AGAIN while the send buffer lacks room for the frame, and H3_WRITABLE then
   *   names the stream.
   */
  respond(id: i64, status: i32, names: u8[][], values: u8[][], endStream: boolean): i32 {
    const k: i32 = this.writeSlot(id)
    if (k < 0) {
      return H3_CLOSED
    }
    if (k >= toI32(this.flags.length)) {
      return H3_CLOSED // never: writeSlot answers a slot of the table
    }
    if (
      (this.flags[k] & H3_FLAG_HEADERS_SENT) !== 0 ||
      status < 200 ||
      status > 599 ||
      httpFieldsCheckOutgoing(names, values) !== HTTP_FIELDS_OK
    ) {
      return H3_INVALID
    }
    return this.writeHead(k, id, status, names, values, endStream, true)
  }

  /**
   * Writes a trailer section on request stream `id` after its body, which
   * ends the stream. Answers as `respond` does; H3_INVALID before the head
   * or inside a DATA frame `writeData` has not finished.
   *
   * @param id The request stream, after `respond`.
   * @param names The trailer field names, lowercase and valid, as many as `values`; encoded, not kept.
   * @param values The trailer field values, one per name; encoded, not kept.
   * @returns 0 once the whole frame is in the send buffer and the stream ended; H3_CLOSED for a stream
   *   that is not an open request: unknown, not yet handed to the program, its response finished or
   *   reset, stopped by the client, or any stream once the connection has failed;
   *   H3_INVALID as above; H3_TOO_LARGE or H3_AGAIN as `respond` answers them.
   */
  writeTrailers(id: i64, names: u8[][], values: u8[][]): i32 {
    const k: i32 = this.writeSlot(id)
    if (k < 0) {
      return H3_CLOSED
    }
    if (k >= toI32(this.flags.length) || k >= toI32(this.dataLeft.length)) {
      return H3_CLOSED // never: writeSlot answers a slot of the table
    }
    if (
      (this.flags[k] & H3_FLAG_HEADERS_SENT) === 0 ||
      this.dataLeft[k] > 0 ||
      httpFieldsCheckOutgoing(names, values) !== HTTP_FIELDS_OK
    ) {
      return H3_INVALID
    }
    return this.writeHead(k, id, H3_ZERO, names, values, true, false)
  }

  /**
   * Writes up to `len` bytes of `buf` from `off` as the response body of
   * stream `id`, in DATA frames of at most `writeChunk`, and ends the stream
   * when `endStream` and every byte was taken. Answers how many bytes it
   * took — fewer than `len` only when the send buffer filled, and
   * H3_WRITABLE then names the stream once it has room — or H3_AGAIN when it
   * took none;
   * H3_CLOSED, or H3_INVALID before the head or when `endStream` would cut
   * short the DATA frame the last call started.
   * A window outside `buf` answers H3_INVALID, before anything about the stream is asked.
   *
   * @param id The request stream, after `respond`.
   * @param buf The body bytes; copied into the stream's send buffer, so the caller may reuse it.
   * @param off Where the bytes start in `buf`.
   * @param len How many bytes to offer; 0 with `endStream` sends only the end.
   * @param endStream True to end the stream once all `len` bytes are taken.
   * @returns The bytes taken, 1 to `len` — fewer when the send buffer filled, or when the stream closed
   *   partway — or 0 for a `len` of 0; H3_AGAIN when it took none, or while bytes an earlier call
   *   left owed cannot go; H3_CLOSED for a stream that is not an open request: unknown, not yet handed
   *   to the program, its response finished or reset, stopped by the client, or any stream once the
   *   connection has failed;
   *   H3_INVALID as above, or for a window outside `buf`.
   */
  writeData(id: i64, buf: u8[], off: i32, len: i32, endStream: boolean): i32 {
    const size: i32 = toI32(buf.length)
    if (off < 0 || len < 0 || off > size || len > size - off) {
      return H3_INVALID
    }
    const k: i32 = this.writeSlot(id)
    if (k < 0) {
      return H3_CLOSED
    }
    if (k >= toI32(this.flags.length) || k >= toI32(this.dataLeft.length)) {
      return H3_CLOSED // never: writeSlot answers a slot of the table
    }
    const owing: i64 = this.dataLeft[k]
    if ((this.flags[k] & H3_FLAG_HEADERS_SENT) === 0 || (endStream && toI64(len) < owing)) {
      return H3_INVALID
    }
    if (!this.drain(k, id)) {
      this.mark(k, H3_FLAG_BLOCKED)
      return H3_AGAIN
    }
    if (len === 0) {
      if (endStream && owing === 0) {
        this.quic.streamWrite(id, this.zeros, H3_ZERO, H3_ZERO, true)
        this.answered(k)
      }
      return 0
    }
    if (len < 0) {
      return H3_INVALID // never: the window test refused a negative length
    }
    // DATA frame after DATA frame, until every byte is taken or the send buffer is full.
    let total: i32 = 0
    while (total >= 0 && total < len) {
      if (k >= toI32(this.dataLeft.length)) {
        break // never: nothing resizes the table
      }
      if (this.dataLeft[k] === 0) {
        const rest: i32 = len - total
        const frame: i64 = toI64(rest < this.config.writeChunk ? rest : this.config.writeChunk)
        const n: i32 = h3PutFrameHeader(
          this.scratch,
          H3_ZERO,
          toI32(this.scratch.length),
          H3_FRAME_DATA,
          frame
        )
        this.owe(k, this.scratch, n)
        if (k >= toI32(this.dataLeft.length)) {
          break // never: nothing resizes the table
        }
        this.dataLeft[k] = frame
        if (!this.drain(k, id)) {
          this.mark(k, H3_FLAG_BLOCKED)
          break
        }
        if (k >= toI32(this.dataLeft.length)) {
          break // never: nothing resizes the table
        }
      }
      const want: i32 = len - total
      const left: i64 = this.dataLeft[k]
      if (left <= 0) {
        break // never: a DATA frame was just begun with writeChunk, at least 1, or fewer bytes owed
      }
      const take: i32 = left < toI64(want) ? toI32(left) : want
      const fin: boolean = endStream && take === want && toI64(take) === left
      const at: i64 = toI64(off) + toI64(total)
      if (at > 2147483647) {
        break // never: the window test put the window inside `buf`
      }
      const n: i32 = this.put(id, buf, toI32(at), take, fin)
      if (n < 0) {
        return total > 0 ? total : H3_CLOSED
      }
      if (k >= toI32(this.dataLeft.length)) {
        break // never: nothing resizes the table
      }
      this.dataLeft[k] = left - toI64(n)
      const next: i64 = toI64(total) + toI64(n)
      if (next > 2147483647) {
        break // never: a write takes no more than `take`
      }
      total = toI32(next)
      if (n < take) {
        this.mark(k, H3_FLAG_BLOCKED)
        break
      }
      if (fin) {
        this.answered(k)
      }
    }
    return total > 0 ? total : H3_AGAIN
  }

  /**
   * Writes `buf[off .. off + len)` as one DATA frame on request stream `id`,
   * whole or not at all, with the FIN when `fin`: a capsule (RFC 9297 §3.2)
   * goes this way, so the client never reads half of one. Answers 0;
   * H3_AGAIN while the send buffer lacks room, and H3_WRITABLE then names the
   * stream; or as `writeData` refuses, and H3_TOO_LARGE for a frame past the
   * stream's buffer.
   * A window outside `buf` answers H3_INVALID, before anything about the stream is asked.
   *
   * @param id The request stream, after `respond`.
   * @param buf The frame's payload; copied into the stream's send buffer, so the caller may reuse it.
   * @param off Where the payload starts in `buf`.
   * @param len The payload's length in bytes; the frame with its header must fit the stream's buffer.
   * @param fin True to end the stream after the frame.
   * @returns 0 once the whole frame is in the send buffer; H3_AGAIN while the send buffer lacks room for
   *   it, and H3_WRITABLE then names the stream; H3_CLOSED for a stream that is not an open request:
   *   unknown, not yet handed to the program, its response finished or reset, stopped by the client, or
   *   any stream once the connection has failed;
   *   H3_INVALID before the head, inside a DATA frame `writeData` has not finished, or for a window
   *   outside `buf`; H3_TOO_LARGE.
   */
  writeDataWhole(id: i64, buf: u8[], off: i32, len: i32, fin: boolean): i32 {
    const size: i32 = toI32(buf.length)
    if (off < 0 || len < 0 || off > size || len > size - off) {
      return H3_INVALID
    }
    const k: i32 = this.writeSlot(id)
    if (k < 0) {
      return H3_CLOSED
    }
    if (k >= toI32(this.flags.length) || k >= toI32(this.dataLeft.length)) {
      return H3_CLOSED // never: writeSlot answers a slot of the table
    }
    if ((this.flags[k] & H3_FLAG_HEADERS_SENT) === 0 || this.dataLeft[k] > 0) {
      return H3_INVALID
    }
    if (len < 0) {
      return H3_INVALID // never: the window test refused a negative length
    }
    const head: i32 = h3FrameHeaderSize(H3_FRAME_DATA, toI64(len))
    if (head < 0 || head > 16) {
      return H3_TOO_LARGE // never: a frame header is two varints, 16 bytes at most
    }
    const total: i64 = toI64(head) + toI64(len)
    if (total > toI64(this.quic.streams.bufferSize)) {
      return H3_TOO_LARGE
    }
    if (!this.drain(k, id)) {
      this.mark(k, H3_FLAG_BLOCKED)
      return H3_AGAIN
    }
    const slots: QuicStream[] = this.quic.streams.slots
    if (k >= toI32(slots.length)) {
      return H3_CLOSED // never: writeSlot answers a slot of the table
    }
    if (slots[k].room() < total) {
      this.arm(k, id)
      return H3_AGAIN
    }
    const hp: i32 = h3PutFrameHeader(
      this.scratch,
      H3_ZERO,
      toI32(this.scratch.length),
      H3_FRAME_DATA,
      toI64(len)
    )
    this.put(id, this.scratch, H3_ZERO, hp, false)
    if (this.state === H3_STATE_FAILED) {
      return H3_CLOSED
    }
    this.quic.streamWrite(id, buf, off, len, fin)
    if (fin) {
      this.answered(k)
    }
    return 0
  }

  /**
   * Resets request stream `id` both ways with `code` — H3_REQUEST_CANCELLED,
   * or H3_REQUEST_REJECTED for one the program did not process (§4.1.1).
   * Answers 0 or H3_CLOSED.
   *
   * @param id The request stream, as H3_REQUEST named it.
   * @param code The error code RESET_STREAM and STOP_SENDING carry; STOP_SENDING is not sent once the
   *   request has been read to its end.
   * @returns 0; H3_CLOSED for a stream that is not an open request: unknown, not yet handed to the
   *   program, its response finished or reset, stopped by the client, or any stream once the connection
   *   has failed.
   */
  reset(id: i64, code: i64): i32 {
    const k: i32 = this.writeSlot(id)
    if (k < 0) {
      return H3_CLOSED
    }
    const phases: i32[] = this.phase
    if (k >= toI32(phases.length)) {
      return H3_CLOSED // never: writeSlot answers a slot of the table
    }
    const done: boolean = phases[k] === H3_PHASE_DONE
    if (!done) {
      phases[k] = H3_PHASE_DISCARD
    }
    this.abandon(k, id, code)
    if (!done) {
      this.quic.streamStopSending(id, code)
    }
    return 0
  }

  /**
   * Whether request stream `id` has not yet had its field section read:
   * not opened, opened by a later stream's frame (RFC 9000 §3.2), or still
   * waiting for its HEADERS. A WebTransport stream that names it as its
   * session may wait for it.
   *
   * @param id A stream ID, as a WebTransport stream named its session.
   * @returns True while the request may still come: not opened and within what the client may open now,
   *   opened but not yet read here, or waiting for its HEADERS; false for an ID that is no
   *   client-initiated bidirectional stream, one at or past this side's GOAWAY, a WebTransport stream,
   *   or one whose field section has been read or refused.
   */
  awaitsRequest(id: i64): boolean {
    if (!http3IsRequest(id) || id < 0 || (this.goawayId >= 0 && id >= this.goawayId)) {
      return false
    }
    const k: i32 = this.quic.streams.slotOf(id)
    if (k < 0 || k >= toI32(this.slotId.length)) {
      // Not opened yet, and one the client's MAX_STREAMS lets it open now.
      const streams = this.quic.streams
      return id >= streams.peerBidiOpened << 2 && id < streams.peerBidiLimit << 2
    }
    if (this.slotId[k] !== id) {
      return true
    }
    if (k >= toI32(this.phase.length) || k >= toI32(this.flags.length)) {
      return false // never: slotId, phase and flags hold a slot each
    }
    return this.phase[k] === H3_PHASE_HEADERS && (this.flags[k] & H3_FLAG_WT) === 0
  }

  /**
   * Stops reading request stream `id`: the client is asked to stop with
   * `code` and what it still sends is dropped unseen, whether or not this
   * side has finished its response — a refused WebTransport session's
   * stream, after its status. Answers 0, or H3_CLOSED for a stream that is
   * not a request here.
   *
   * @param id The request stream.
   * @param code The error code STOP_SENDING carries; nothing is sent when the client's side has already
   *   ended or is being dropped.
   * @returns 0, also when there was nothing left to stop; H3_CLOSED for an ID that is no request stream
   *   known here, or any stream once the connection has failed.
   */
  discardRequest(id: i64, code: i64): i32 {
    if (this.state === H3_STATE_FAILED || !http3IsRequest(id)) {
      return H3_CLOSED
    }
    const k: i32 = this.quic.streams.slotOf(id)
    if (k < 0 || k >= toI32(this.slotId.length) || this.slotId[k] !== id) {
      return H3_CLOSED
    }
    this.stopReading(k, id, code)
    return 0
  }

  /**
   * Sends GOAWAY (§5.2): the client's requests on streams below the ID it
   * names — every stream the client has opened so far — are processed, and
   * any it opens from there on is refused with H3_REQUEST_REJECTED. A second
   * call never raises the ID, and sends nothing when the ID has not fallen.
   * Answers 0, or H3_AGAIN before this side's control stream is open or while
   * it has no room for the frame.
   *
   * @returns 0 once the frame is in the control stream's send buffer, or when there was nothing new to
   *   send; H3_AGAIN before this side's control stream is open, while it has no room for the whole
   *   frame, and on a connection that has failed.
   */
  goaway(): i32 {
    if (this.ownControl < 0 || this.state === H3_STATE_FAILED) {
      return H3_AGAIN
    }
    let id: i64 = this.quic.streams.peerBidiOpened << 2
    if (this.goawayId >= 0 && id > this.goawayId) {
      id = this.goawayId
    }
    if (id === this.goawayId) {
      // The client has this ID already: nothing new to say.
      return 0
    }
    const n: i32 = h3PutIdFrame(this.scratch, H3_ZERO, toI32(this.scratch.length), H3_FRAME_GOAWAY, id)
    const k: i32 = this.quic.streams.slotOf(this.ownControl)
    // Whole or not at all: half a GOAWAY on the control stream would be a frame error.
    if (k < 0 || k >= toI32(this.quic.streams.slots.length) || this.quic.streams.slots[k].room() < toI64(n)) {
      return H3_AGAIN
    }
    this.put(this.ownControl, this.scratch, H3_ZERO, n, false)
    if (this.state === H3_STATE_FAILED) {
      return H3_AGAIN
    }
    this.goawayId = id
    return 0
  }
}
