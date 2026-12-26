// A pool at its ceiling with nothing free answers `tryTake` with null. The
// carriers size their pools so that no peer can bring that about, so each
// check does it by hand: `spend` leaves a pool nothing to lend. The borrower
// must then fail its own connection or stream, lose no buffer, and never
// panic, which would end every other connection with it.
import { Suite } from "nish/testing";
import { BufferPool } from "nish/net/buffer-pool";
import { TlsServer } from "nish/net/tls";
import { TlsRecordServer } from "nish/net/tls/record-server";
import { H2_CLOSED, H2_ERROR, Http2Config, Http2Pools } from "nish/net/http2";
import { H2_FLAG_END_HEADERS, H2_FLAG_END_STREAM, H2_INTERNAL_ERROR } from "nish/net/http2-frame";
import { H3_AGAIN, H3_CLOSED, H3_DATA, H3_ERROR, H3_REQUEST, H3_WRITABLE } from "nish/net/http3";
import { H3_FRAME_DATA, H3_INTERNAL_ERROR } from "nish/net/http3-frame";
import { QUIC_ERROR_INTERNAL } from "nish/net/quic-frame";
import { QUIC_STREAM_ERR_UNKNOWN, QuicStreamPools, QuicStreams } from "nish/net/quic-stream";
import { SUITE, closed, deliver, failedInternal, gap, get, h2Failed, opened, poolsOf, streamPools, table } from "../net_buffer_pool_misgiven/checks";
import { serverEphemeral, serverRandom, tcpConfig } from "../net_tls_common/server";
import { feed } from "../net_tls_record_common/bytes";
import { clearRecord, recordHello } from "../net_tls_record_common/client";
import { Client, filler } from "../net_http2/peer";
import { CLIENT_CONTROL, CLIENT_ENCODER, H3Peer, h3Cat, h3Frame, h3Hex, h3Pattern, h3Ready, h3Varint } from "../net_http3/peer";
import { WtLimits, WtPeer, wtReady, wtSaw } from "../net_webtransport/peer";
import { qcDrain, qcExchange, qcPushAppAck, qcShort } from "../net_quic_conn/client";
import { bytesOf } from "../crypto_x509/hex";
import { n32, n64 } from "../net_quic_frame/typed";

const ZERO: i32 = 0;

/** Leaves `pool` nothing to lend: the free buffers go, and no more may be made. */
const spend = (pool: BufferPool): void => {
  while (pool.free.length > 0) {
    pool.free.pop();
  }
  pool.ceiling = pool.made;
};

/** `TlsRecordServer`: with no buffer to borrow, the connection fails with internal_error. */
const recordServer = (t: Suite): void => {
  let conn = new TlsRecordServer(new TlsServer(tcpConfig([]), serverRandom(), serverEphemeral()));
  spend(conn.pools.reader);
  const hello: u8[] = clearRecord(recordHello([SUITE], false, false));
  t.eqI32("tls: receive with no reader buffer takes every byte", feed(conn, hello), toI32(hello.length));
  t.ok("tls: and is internal_error", failedInternal(conn));
  conn = new TlsRecordServer(new TlsServer(tcpConfig([]), serverRandom(), serverEphemeral()));
  spend(conn.pools.output);
  feed(conn, clearRecord(recordHello([SUITE], false, false)));
  t.ok("tls: no output buffer is internal_error", failedInternal(conn));
  let record: u8[] = [];
  conn = opened(record);
  conn.release();
  spend(conn.pools.plain);
  feed(conn, record);
  t.ok("tls: no plain buffer is internal_error", failedInternal(conn));
  record = [];
  conn = opened(record);
  conn.release();
  spend(conn.pools.scratch);
  feed(conn, record);
  t.ok("tls: no scratch buffer is internal_error", failedInternal(conn));
};

/** A client past both prefaces whose server holds no buffer. */
const resting = (): Client => {
  const c = new Client(new Http2Config());
  c.open();
  c.conn.rest();
  return c;
};

/** `resting`, with `GET /` on stream 1 already handed to the program. */
const requested = (): Client => {
  const c: Client = resting();
  c.wire.headers(n32(1), get(), H2_FLAG_END_HEADERS | H2_FLAG_END_STREAM);
  c.send();
  c.takeEvents();
  c.conn.rest();
  return c;
};

/** `requested`, with the response head sent and the output given back. */
const responded = (): Client => {
  const c: Client = requested();
  const none: u8[][] = [];
  if (c.conn.respond(n32(1), n32(200), none, none, false) !== 0) {
    panic("spent: the response head was refused");
  }
  c.takeFrames();
  return c;
};

/** `Http2Connection`: with no buffer to borrow, the connection fails with INTERNAL_ERROR. */
const http2 = (t: Suite): void => {
  const failed: string = `error ${H2_INTERNAL_ERROR}`;
  const none: u8[][] = [];
  let c: Client = resting();
  spend(poolsOf(c).input);
  c.wire.ping("0102030405060708");
  c.send();
  t.eqStr("http2: no input fails the connection", c.takeEvents(), failed);
  t.eqStr("http2: and says so to the peer", c.takeFrames(), `GOAWAY 0 ${H2_INTERNAL_ERROR}`);
  c = resting();
  spend(poolsOf(c).input);
  t.eqI32("http2: feed with no input takes every byte, as a failed connection does", c.conn.feed(filler(n32(10)), ZERO, n32(10)), n32(10));
  c = resting();
  spend(poolsOf(c).output);
  c.wire.ping("0102030405060708");
  c.send();
  t.eqStr("http2: no output for a PING's answer fails the connection", c.takeEvents(), failed);
  t.eqStr("http2: with nowhere to write a GOAWAY", c.takeFrames(), "");
  c = resting();
  c.conn.feed(filler(n32(10)), ZERO, n32(10));
  spend(poolsOf(c).output);
  t.eqI32("http2: next with no output answers H2_ERROR on that call", c.conn.next(), H2_ERROR);
  c = resting();
  spend(poolsOf(c).block);
  c.wire.headersPart(n32(1), c.wire.block(get()), ZERO, n32(4), H2_FLAG_END_STREAM);
  c.send();
  t.eqStr("http2: no block for an unfinished header block fails the connection", c.takeEvents(), failed);
  c = new Client(new Http2Config());
  const pools = new Http2Pools("spent", new Http2Config(), n32(1));
  spend(pools.output);
  c.conn.pools = pools;
  t.ok("http2: no output for the SETTINGS a connection owes leaves nothing to send", !c.conn.wantsWrite());
  t.ok("http2: and the connection failed", h2Failed(c));
  pools.output.ceiling = pools.output.made + n32(1);
  t.ok("http2: and owes no SETTINGS once the pool can lend again", !c.conn.wantsWrite());
  c = requested();
  spend(poolsOf(c).output);
  t.eqI32("http2: respond with no output answers H2_CLOSED", c.conn.respond(n32(1), n32(200), none, none, true), H2_CLOSED);
  t.ok("http2: respond failed the connection", h2Failed(c));
  c = responded();
  spend(poolsOf(c).output);
  t.eqI32("http2: writeData with no output answers H2_CLOSED", c.conn.writeData(n32(1), filler(n32(10)), ZERO, n32(10), false), H2_CLOSED);
  t.ok("http2: writeData failed the connection", h2Failed(c));
  c = responded();
  spend(poolsOf(c).output);
  t.eqI32("http2: so does the empty DATA that ends a stream", c.conn.writeData(n32(1), filler(ZERO), ZERO, ZERO, true), H2_CLOSED);
  c = responded();
  spend(poolsOf(c).output);
  t.eqI32("http2: and writeTrailers", c.conn.writeTrailers(n32(1), none, none), H2_CLOSED);
  c = requested();
  spend(poolsOf(c).output);
  t.eqI32("http2: and reset", c.conn.reset(n32(1), H2_INTERNAL_ERROR), H2_CLOSED);
  c = requested();
  spend(poolsOf(c).output);
  t.eqI32("http2: goaway with no output answers 0", c.conn.goaway(), ZERO);
  t.ok("http2: goaway failed the connection", h2Failed(c));
  const small = new Http2Config();
  // One consumeBody of 100 bytes owes the stream a WINDOW_UPDATE.
  small.initialWindowSize = n32(100);
  c = new Client(small);
  c.open();
  c.wire.headers(n32(1), [":method", "POST", ":scheme", "https", ":authority", "localhost", ":path", "/"], H2_FLAG_END_HEADERS);
  c.send();
  c.conn.hold(n32(1));
  c.wire.dataN(n32(1), n32(100), ZERO);
  c.send();
  c.conn.rest();
  spend(poolsOf(c).output);
  t.eqI32("http2: consumeBody with no output answers 0", c.conn.consumeBody(n32(1), n32(100)), ZERO);
  t.ok("http2: consumeBody failed the connection", h2Failed(c));
};

/** What the server closed with when its data pool was spent before it read `bytes` on stream `id`. */
const unreadable = (id: i64, bytes: u8[]): string => {
  const p: H3Peer = h3Ready();
  spend(p.h3.dataPool);
  deliver(p, id, bytes);
  return `${p.h3.next() === H3_ERROR ? "H3_ERROR" : "no error"}, ${closed(p)}`;
};

/** Leaves `pools` no pair to lend: neither pool has a buffer, nor the reserve a frame's first bytes would come from. */
const spendStreams = (pools: QuicStreamPools): void => {
  spend(pools.data);
  spend(pools.bits);
  pools.ready = 0;
};

/** A server that has handed `GET /` on stream 0 to the program, with no send buffer left in its QUIC pools. */
const unsendable = (): H3Peer => {
  const p: H3Peer = h3Ready();
  const none: string[] = [];
  deliver(p, n64(0), p.headers("GET", "/", none, none));
  if (p.h3.next() !== H3_REQUEST) {
    panic("spent: the server saw no request");
  }
  spendStreams(streamPools(p.conn.streams));
  return p;
};

/**
 * A server with the response head on stream 0 sent and acknowledged, and no
 * send buffer in any stream or pool. A stream keeps its buffer until it ends,
 * so `giveBack` stands in for whatever could take it sooner.
 */
const headSent = (): H3Peer => {
  const p: H3Peer = h3Ready();
  const none: string[] = [];
  const fields: u8[][] = [];
  deliver(p, n64(0), p.headers("GET", "/", none, none));
  if (p.h3.next() !== H3_REQUEST || p.h3.respond(n64(0), n32(200), fields, fields, false) !== 0) {
    panic("spent: the response head was refused");
  }
  p.settle();
  p.conn.streams.giveBack();
  spendStreams(streamPools(p.conn.streams));
  return p;
};

/**
 * A server with 100 body bytes unread on stream 0 and its response body held
 * back, then given room again: the next step reads, then wakes the writer.
 */
const wakeable = (): H3Peer => {
  const p: H3Peer = h3Ready();
  const none: string[] = [];
  const fields: u8[][] = [];
  deliver(p, n64(0), h3Cat([p.headers("POST", "/", none, none), h3Frame(H3_FRAME_DATA, h3Pattern(n32(100)))]));
  if (p.h3.next() !== H3_REQUEST || p.h3.respond(n64(0), n32(200), fields, fields, false) !== 0) {
    panic("spent: the response head was refused");
  }
  const body: u8[] = filler(n32(100000));
  let taken: i32 = n32(1);
  while (taken > 0) {
    taken = p.h3.writeData(n64(0), body, ZERO, toI32(body.length), false);
  }
  if (taken !== H3_AGAIN) {
    panic("spent: the response body was not held back");
  }
  // The client reads and acknowledges, and the application is not run.
  for (let k: i32 = 0; k < 8; k++) {
    qcDrain(p.conn, p.c);
    const ack: u8[] = [];
    qcPushAppAck(ack, p.c);
    qcExchange(p.conn, p.c, qcShort(p.c, ack));
  }
  return p;
};

/** `Http3Connection`: with no buffer to borrow, the connection closes with H3_INTERNAL_ERROR. */
const http3 = (t: Suite): void => {
  const want: string = `app 0x${h3Hex(H3_INTERNAL_ERROR)}`;
  const none: string[] = [];
  const fields: u8[][] = [];
  let p: H3Peer = h3Ready();
  spend(p.h3.sectionPool);
  deliver(p, n64(0), p.headers("GET", "/", none, none));
  t.eqI32("http3: no section buffer is H3_ERROR", p.h3.next(), H3_ERROR);
  t.eqStr("http3: which closes with H3_INTERNAL_ERROR", closed(p), want);
  p = h3Ready();
  deliver(p, n64(0), h3Cat([p.headers("POST", "/", none, none), h3Frame(H3_FRAME_DATA, h3Pattern(n32(100)))]));
  t.eqI32("http3: a request with a body is seen", p.h3.next(), H3_REQUEST);
  spend(p.h3.dataPool);
  t.eqI32("http3: no body buffer is H3_ERROR", p.h3.next(), H3_ERROR);
  t.eqStr("http3: which closes the same way", closed(p), want);
  t.eqStr("http3: so does an unknown control frame with none to skip it in", unreadable(CLIENT_CONTROL, h3Frame(n64(33), h3Pattern(n32(8)))), `H3_ERROR, ${want}`);
  t.eqStr("http3: and a QPACK encoder instruction", unreadable(CLIENT_ENCODER, [toU8(32)]), `H3_ERROR, ${want}`);
  t.eqStr("http3: and a stream of an unknown type", unreadable(n64(14), h3Cat([h3Varint(n64(33)), h3Pattern(n32(8))])), `H3_ERROR, ${want}`);
  p = unsendable();
  t.eqI32("http3: respond with no send buffer answers H3_CLOSED", p.h3.respond(n64(0), n32(200), fields, fields, true), H3_CLOSED);
  t.eqStr("http3: respond closes the connection", closed(p), want);
  p = headSent();
  t.eqI32("http3: goaway with no send buffer answers H3_AGAIN", p.h3.goaway(), H3_AGAIN);
  t.eqStr("http3: goaway closes the connection", closed(p), want);
  p = headSent();
  t.eqI32("http3: writeData with no send buffer answers H3_AGAIN", p.h3.writeData(n64(0), filler(n32(10)), ZERO, n32(10), false), H3_AGAIN);
  t.eqStr("http3: writeData closes the connection", closed(p), want);
  p = headSent();
  t.eqI32("http3: writeDataWhole with no send buffer answers H3_CLOSED", p.h3.writeDataWhole(n64(0), filler(n32(10)), ZERO, n32(10), false), H3_CLOSED);
  t.eqStr("http3: writeDataWhole closes the connection", closed(p), want);
  p = wakeable();
  spend(p.h3.dataPool);
  t.eqI32("http3: a read with no body buffer does not wake a held-back writer", p.h3.next(), H3_ERROR);
  p = wakeable();
  t.eqI32("http3: with one the read goes through", p.h3.next(), H3_DATA);
  t.eqI32("http3: on the step after it", p.h3.next(), H3_WRITABLE);
  p = wakeable();
  p.conn.streams.giveBack();
  spendStreams(streamPools(p.conn.streams));
  t.eqI32("http3: writeData partway through a frame answers H3_CLOSED", p.h3.writeData(n64(0), filler(n32(10)), ZERO, n32(10), false), H3_CLOSED);
  t.eqStr("http3: and closes the connection", closed(p), want);
};

/** WebTransport's own reads and writes of a stream, which skip HTTP/3's framing. */
const webTransport = (t: Suite): void => {
  const error: string = `error 0x${h3Hex(H3_INTERNAL_ERROR)}`;
  let p: WtPeer = wtReady(new WtLimits());
  spend(p.h3.dataPool);
  p.bidi(n64(4), n64(0), bytesOf("x"), false);
  t.ok("webtransport: a stream with no buffer to read into fails the connection", wtSaw(p, error));
  p = wtReady(new WtLimits());
  p.echo = false;
  p.bidi(n64(4), n64(0), bytesOf("x"), false);
  p.settle();
  spendStreams(streamPools(p.conn.streams));
  t.eqI32("webtransport: a write with no send buffer answers H3_CLOSED", p.h3.writeStream(n64(4), bytesOf("y"), ZERO, n32(1), false), H3_CLOSED);
  t.ok("webtransport: and fails the connection", p.h3.errorCode === H3_INTERNAL_ERROR);
};

/** `gap` on stream 4 of a table that holds stream 0's buffers, once `spend` has emptied its data pool, or its bitmaps. */
const unprimed = (data: boolean): string => {
  const s: QuicStreams = table();
  gap(s, ZERO);
  const pools: QuicStreamPools = streamPools(s);
  pools.drain(ZERO);
  // The other pool still lends, so half a pair is what must come back.
  spend(data ? pools.data : pools.bits);
  const lent: i32 = pools.data.lent() + pools.bits.lent();
  const answer: i64 = gap(s, n32(4));
  return `${answer}, ${pools.data.lent() + pools.bits.lent() - lent} more lent`;
};

/** A packet that finds the data pool spent and carries no stream frame, then a stream frame once the pool lends again. */
const primedShort = (): i64 => {
  const s: QuicStreams = table();
  gap(s, ZERO);
  const pools: QuicStreamPools = streamPools(s);
  pools.drain(ZERO);
  spend(pools.data);
  s.prime(n32(1200));
  pools.data.ceiling = n32(64);
  return gap(s, n32(4));
};

/** A write on stream 0 with the data pool spent, or the bitmaps, then the next stream frame. */
const unwritten = (data: boolean): string => {
  const s: QuicStreams = table();
  gap(s, ZERO);
  const pools: QuicStreamPools = streamPools(s);
  pools.drain(ZERO);
  spend(data ? pools.data : pools.bits);
  const lent: i32 = pools.data.lent() + pools.bits.lent();
  const wrote: i32 = s.write(n64(0), [toU8(1)], ZERO, n32(1), false);
  const leaked: i32 = pools.data.lent() + pools.bits.lent() - lent;
  // Lending again, so that only the failed write can be what the frame reports.
  pools.data.ceiling = n32(64);
  pools.bits.ceiling = n32(64);
  return `${wrote === QUIC_STREAM_ERR_UNKNOWN ? "refused" : "taken"}, ${leaked} more lent, then ${gap(s, n32(4))}`;
};

/** `QuicStreams`: with no pair of buffers to lend, nothing leaks and the connection ends with INTERNAL_ERROR. */
const quicStreams = (t: Suite): void => {
  const frame: string = `${QUIC_ERROR_INTERNAL}, 0 more lent`;
  t.eqStr("quic: no receive buffer is INTERNAL_ERROR, and the bitmap goes back", unprimed(true), frame);
  t.eqStr("quic: no bitmap is too, and the buffer goes back", unprimed(false), frame);
  t.eqI64("quic: a packet that could not be primed for fails the next stream frame", primedShort(), QUIC_ERROR_INTERNAL);
  const write: string = `refused, 0 more lent, then ${QUIC_ERROR_INTERNAL}`;
  t.eqStr("quic: a write with no send buffer takes no byte", unwritten(true), write);
  t.eqStr("quic: nor with no bitmap", unwritten(false), write);
};

export const spentChecks = (): i32 => {
  const t = new Suite("spent");
  recordServer(t);
  http2(t);
  http3(t);
  webTransport(t);
  quicStreams(t);
  return t.done();
};
