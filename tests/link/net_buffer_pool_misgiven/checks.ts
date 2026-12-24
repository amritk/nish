// A pool that refuses a give-back (`give` and `giveSecret` answer false) is a
// borrower's bug, which no peer can cause. Each check causes it by hand: once
// the connection has borrowed, the pool's count of buffers made is set back
// to what is free, so it has none lent and refuses the next give. Every
// borrower then reports it, and holds no buffer afterwards.
import { Secret, secret, wipe } from "nish:secret";
import { Suite } from "nish/testing";
import { BufferPool } from "nish/net/buffer-pool";
import { TLS_ALERT_INTERNAL_ERROR, TLS_ALERT_UNEXPECTED_MESSAGE } from "nish/net/tls/codec";
import { TlsServer, tlsSignEcdsaP256 } from "nish/net/tls";
import { TLS_AES_128_GCM_SHA256 } from "nish/net/tls/schedule";
import { TLS_CONTENT_APPLICATION_DATA, TLS_CONTENT_HANDSHAKE, TLS_MAX_RECORD, TlsRecordProtection, TlsRecordReader } from "nish/net/tls/record";
import { TLS_RECORD_STATE_FAILED, TLS_RECORD_STATE_HANDSHAKE, TLS_RECORD_STATE_OPEN, TlsRecordPools, TlsRecordServer } from "nish/net/tls/record-server";
import { H2_ERROR, Http2Config, Http2Pools } from "nish/net/http2";
import { H2_FLAG_END_HEADERS, H2_FLAG_END_STREAM, H2_INTERNAL_ERROR, H2_PROTOCOL_ERROR } from "nish/net/http2-frame";
import { H3_DATA, H3_ERROR, H3_REQUEST } from "nish/net/http3";
import { H3_FRAME_DATA, H3_INTERNAL_ERROR, H3_REQUEST_CANCELLED } from "nish/net/http3-frame";
import { QUIC_ERROR_INTERNAL, quicPushStream } from "nish/net/quic-frame";
import { QUIC_STREAM_END, QuicStreamPools, QuicStreams } from "nish/net/quic-stream";
import { leafPrivate, serverEphemeral, serverRandom, tcpConfig } from "../net_tls_common/server";
import { Opened, drain, feed, join, openOne, protectionFor, range, sealOne } from "../net_tls_record_common/bytes";
import { ClientKeys, clearRecord, clientKeysFor, recordHello, splitRecords } from "../net_tls_record_common/client";
import { Client } from "../net_http2/peer";
import { H3Peer, h3Cat, h3Frame, h3Hex, h3Pattern, h3Ready } from "../net_http3/peer";
import { qcDrain, qcExchange, qcShort } from "../net_quic_conn/client";
import { n32, n64 } from "../net_quic_frame/typed";

const ZERO: i32 = 0;

/** Makes `pool` forget what it lent, so that it refuses every give until it lends again. */
const forget = (pool: BufferPool): void => {
  pool.made = toI32(pool.free.length);
};

/**
 * Makes `pool` forget one buffer more than it lent, so that it refuses the
 * give after its next take: for a buffer borrowed and given back in one call.
 */
const forgetNext = (pool: BufferPool): void => {
  pool.made = toI32(pool.free.length) - 1;
};

/** The first six bytes of a protected record: enough for a reader to borrow, not enough to finish. */
const partial = (): u8[] => [toU8(23), toU8(3), toU8(3), toU8(0), toU8(9), toU8(0)];

/** `TlsRecordReader`: `reset` and `borrowFrom` answer what the pool answered. */
const reader = (t: Suite): void => {
  const pool = new BufferPool("misgiven.reader", TLS_MAX_RECORD, n32(1));
  const r = new TlsRecordReader();
  t.ok("reader: borrowFrom with nothing held answers true", r.borrowFrom(pool));
  r.push(partial(), ZERO, n32(6));
  t.ok("reader: reset answers true when the pool takes the buffer", pool.lent() === 1 && r.reset() && pool.lent() === 0);
  r.push(partial(), ZERO, n32(6));
  forget(pool);
  t.ok("reader: reset answers false when the pool refuses it", !r.reset());
  t.ok("reader: the refused buffer is dropped, so a second reset has nothing to give", r.reset());
  r.push(partial(), ZERO, n32(6));
  forget(pool);
  t.ok("reader: borrowFrom answers false when the old pool refuses it", !r.borrowFrom(pool));
};

/** A record connection waiting on the rest of its first record. */
const waiting = (): TlsRecordServer => {
  const conn = new TlsRecordServer(new TlsServer(tcpConfig([]), serverRandom(), serverEphemeral()));
  feed(conn, [toU8(22), toU8(3), toU8(1), toU8(0), toU8(9), toU8(1)]);
  return conn;
};

export const failedInternal = (conn: TlsRecordServer): boolean =>
  conn.state === TLS_RECORD_STATE_FAILED && conn.alert === TLS_ALERT_INTERNAL_ERROR;

export const SUITE: i32 = TLS_AES_128_GCM_SHA256;

/** A record connection that has answered a ClientHello nobody has read the answer to. */
const answered = (): TlsRecordServer => {
  const conn = new TlsRecordServer(new TlsServer(tcpConfig([]), serverRandom(), serverEphemeral()));
  feed(conn, clearRecord(recordHello([SUITE], false, false)));
  return conn;
};

/** A record connection past its handshake. Three bytes of application data for it, sealed, go on the end of `record`. */
export const opened = (record: u8[]): TlsRecordServer => {
  const hello: u8[] = recordHello([SUITE], false, false);
  const conn: TlsRecordServer = answered();
  const helloOut: u8[] = drain(conn);
  const keys: ClientKeys = clientKeysFor(n32(32), hello, range(helloOut, n32(5), toI32(helloOut.length)));
  const input: u8[] | null = conn.signatureInput();
  if (input === null) {
    panic("misgiven: the server asked for no signature");
  }
  const key: Secret<u8[]> = secret(leafPrivate());
  const signature: u8[] | null = tlsSignEcdsaP256(key, input);
  wipe(key);
  if (signature === null) {
    panic("misgiven: the test leaf signed nothing");
  }
  conn.sign(signature);
  const opener: TlsRecordProtection = protectionFor(SUITE, keys.serverHandshake);
  const pieces: u8[][] = [];
  while (conn.outputEnd > conn.outputStart) {
    for (const piece of splitRecords(drain(conn))) {
      const plain: Opened = openOne(opener, piece);
      if (plain.type === TLS_CONTENT_HANDSHAKE) {
        pieces.push(plain.content);
      }
    }
  }
  keys.finishWith(join(pieces));
  feed(conn, sealOne(protectionFor(SUITE, keys.clientHandshake), TLS_CONTENT_HANDSHAKE, keys.finished, ZERO));
  const sealed: u8[] = sealOne(protectionFor(SUITE, keys.clientApplication), TLS_CONTENT_APPLICATION_DATA, [toU8(1), toU8(2), toU8(3)], ZERO);
  for (const byte of sealed) {
    record.push(byte);
  }
  return conn;
};

/** A record connection past its handshake, holding three bytes of application data the caller has not read. */
const unread = (): TlsRecordServer => {
  const record: u8[] = [];
  const conn: TlsRecordServer = opened(record);
  feed(conn, record);
  return conn;
};

/** `TlsRecordServer`: a refused buffer fails the connection with internal_error. */
const recordServer = (t: Suite): void => {
  let conn: TlsRecordServer = waiting();
  conn.release();
  t.ok("tls: release with the buffers taken back leaves the connection as it was", conn.state === TLS_RECORD_STATE_HANDSHAKE && conn.pools.lent() === 0);
  conn = waiting();
  forget(conn.pools.reader);
  conn.release();
  t.ok("tls: release with the reader's buffer refused fails with internal_error", failedInternal(conn));
  conn = waiting();
  forget(conn.pools.reader);
  conn.start(new TlsServer(tcpConfig([]), serverRandom(), serverEphemeral()));
  t.ok("tls: start with the last connection's buffer refused fails the next one", failedInternal(conn));
  conn = waiting();
  forget(conn.pools.reader);
  conn.borrowFrom(new TlsRecordPools(n32(1)));
  t.ok("tls: borrowFrom with the old pool refusing fails with internal_error", failedInternal(conn));
  conn = answered();
  t.ok("tls: an answer nobody read holds an output buffer", conn.pools.output.lent() === 1);
  forget(conn.pools.output);
  conn.release();
  t.ok("tls: release with the output buffer refused fails with internal_error", failedInternal(conn));
  conn = unread();
  t.ok("tls: unread application data holds a plain and a scratch buffer", conn.state === TLS_RECORD_STATE_OPEN && conn.pools.plain.lent() === 1 && conn.pools.scratch.lent() === 1);
  forget(conn.pools.plain);
  conn.release();
  t.ok("tls: release with the plain buffer refused fails with internal_error", failedInternal(conn));
  conn = unread();
  forget(conn.pools.scratch);
  conn.release();
  t.ok("tls: release with the scratch buffer refused fails with internal_error", failedInternal(conn));
  conn = unread();
  conn.release();
  t.ok("tls: release with all three taken back leaves the connection open", conn.state === TLS_RECORD_STATE_OPEN && conn.pools.lent() === 0);
  conn = new TlsRecordServer(new TlsServer(tcpConfig([]), serverRandom(), serverEphemeral()));
  feed(conn, [toU8(99), toU8(3), toU8(3), toU8(0), toU8(1), toU8(0)]);
  t.ok("tls: a record of no known type fails with its alert queued", conn.alert === TLS_ALERT_UNEXPECTED_MESSAGE && conn.pools.output.lent() === 1);
  forget(conn.pools.output);
  conn.release();
  t.eqI32("tls: release with that buffer refused keeps the alert it failed with", conn.alert, TLS_ALERT_UNEXPECTED_MESSAGE);
  conn = waiting();
  conn.abort();
  t.ok("tls: abort with the buffers taken back is no internal_error", conn.alert !== TLS_ALERT_INTERNAL_ERROR);
};

export const get = (): string[] => [":method", "GET", ":scheme", "https", ":authority", "localhost", ":path", "/"];

/** The connection failed with INTERNAL_ERROR. */
export const h2Failed = (c: Client): boolean => c.conn.errorCode === toI64(H2_INTERNAL_ERROR);

/** The pools a connection of its own borrows from, which its first borrow made. */
export const poolsOf = (c: Client): Http2Pools => {
  const pools: Http2Pools | null = c.conn.pools;
  if (pools === null) {
    panic("misgiven: the connection has borrowed nothing yet");
  }
  return pools;
};

/** A client past both prefaces with half a frame header sent, so the server holds an input buffer. */
const halfFrame = (): Client => {
  const c = new Client(new Http2Config());
  c.open();
  c.wire.hex("000008");
  c.send();
  return c;
};

/** A client whose server holds the answer to a PING, not yet sent. */
const pinged = (): Client => {
  const c = new Client(new Http2Config());
  c.open();
  c.conn.rest();
  c.reading = false;
  c.wire.ping("0102030405060708");
  c.send();
  return c;
};

/** A client whose server holds a header block: HEADERS without END_HEADERS, its CONTINUATION still to come. */
const openBlock = (): Client => {
  const c = new Client(new Http2Config());
  c.open();
  const block: u8[] = c.wire.block(get());
  c.wire.headersPart(n32(1), block, ZERO, n32(4), H2_FLAG_END_STREAM);
  c.send();
  c.takeEvents();
  return c;
};

/** Sends the CONTINUATION that ends `openBlock`'s block, and answers the events. */
const endBlock = (c: Client): string => {
  const block: u8[] = c.wire.block(get());
  c.wire.continuation(n32(1), block, n32(4), toI32(block.length) - 4, H2_FLAG_END_HEADERS);
  c.send();
  return c.takeEvents();
};

/** `Http2Connection`: a refused input, output or block fails with INTERNAL_ERROR. */
const http2 = (t: Suite): void => {
  let c: Client = halfFrame();
  forget(poolsOf(c).input);
  c.conn.drop();
  t.ok("http2: drop with the input refused is INTERNAL_ERROR", h2Failed(c));
  c = halfFrame();
  c.conn.drop();
  t.ok("http2: drop with the input taken back is not", !h2Failed(c));
  c = halfFrame();
  // The rest of a PING, on stream 1, where no PING may be (RFC 9113 §6.7).
  c.wire.hex("0600000000010102030405060708");
  c.send();
  t.ok("http2: a connection that failed on a frame still holds its input", c.conn.errorCode === toI64(H2_PROTOCOL_ERROR) && poolsOf(c).input.lent() === 1);
  forget(poolsOf(c).input);
  c.conn.drop();
  t.ok("http2: drop with that input refused keeps the error it failed with", c.conn.errorCode === toI64(H2_PROTOCOL_ERROR));
  c = halfFrame();
  forget(poolsOf(c).input);
  c.conn.restart();
  t.ok("http2: restart with the input refused fails the next connection", c.conn.next() === H2_ERROR && h2Failed(c));
  t.ok("http2: which owes no SETTINGS", !c.conn.wantsWrite());
  c = halfFrame();
  c.conn.restart();
  t.ok("http2: restart with the input taken back does not", c.conn.next() !== H2_ERROR);
  c = new Client(new Http2Config());
  c.open();
  t.ok("http2: a connection between frames holds its input", poolsOf(c).input.lent() === 1);
  forget(poolsOf(c).input);
  c.conn.rest();
  t.ok("http2: rest with the input refused is INTERNAL_ERROR", c.conn.next() === H2_ERROR && h2Failed(c));
  c = pinged();
  forget(poolsOf(c).output);
  c.conn.consume(c.conn.outputEnd - c.conn.outputStart);
  t.ok("http2: the last byte sent with the output refused is INTERNAL_ERROR", c.conn.next() === H2_ERROR && h2Failed(c));
  c = pinged();
  c.conn.consume(c.conn.outputEnd - c.conn.outputStart);
  t.ok("http2: with the output taken back it is not", poolsOf(c).output.lent() === 0 && c.conn.next() !== H2_ERROR);
  c = pinged();
  t.ok("http2: a PING's answer is held to be sent", c.conn.outputEnd > c.conn.outputStart);
  forget(poolsOf(c).output);
  c.conn.drop();
  t.ok("http2: drop with the output refused is INTERNAL_ERROR", h2Failed(c));
  // `consume` gives the output back with its last byte, so `rest` meets a held one only if that byte is marked sent by hand.
  c = pinged();
  c.conn.outputStart = c.conn.outputEnd;
  c.conn.rest();
  t.ok("http2: rest with the output taken back is no failure", poolsOf(c).output.lent() === 0 && c.conn.next() !== H2_ERROR);
  c = pinged();
  forget(poolsOf(c).output);
  c.conn.outputStart = c.conn.outputEnd;
  c.conn.rest();
  t.ok("http2: rest with the output refused is INTERNAL_ERROR", c.conn.next() === H2_ERROR && h2Failed(c));
  c = openBlock();
  c.conn.rest();
  forget(poolsOf(c).block);
  c.conn.drop();
  t.ok("http2: drop with the header block refused is INTERNAL_ERROR", h2Failed(c));
  c = openBlock();
  c.conn.rest();
  c.conn.drop();
  t.ok("http2: drop with the header block taken back is not", poolsOf(c).block.lent() === 0 && !h2Failed(c));
  c = openBlock();
  t.eqStr("http2: a header block that ends with its buffer taken back is a request", endBlock(c), "request 1 GET / end");
  c = openBlock();
  forget(poolsOf(c).block);
  t.eqStr("http2: one whose buffer is refused is INTERNAL_ERROR and no request", endBlock(c), `error ${H2_INTERNAL_ERROR}`);
};

/** The close code the client saw. */
const closeOf = (p: H3Peer): string => (p.closeCode < 0 ? "open" : `${p.closeApp ? "app" : "transport"} 0x${h3Hex(p.closeCode)}`);

/** Hands the server `bytes` on stream `id` and leaves the events to the caller. */
export const deliver = (p: H3Peer, id: i64, bytes: u8[]): void => {
  const n: i32 = toI32(bytes.length);
  const payload: u8[] = [];
  quicPushStream(payload, id, p.offsetOf(id), bytes, ZERO, n, false);
  p.advance(id, toI64(n));
  qcExchange(p.conn, p.c, qcShort(p.c, payload));
};

/** A server that has answered H3_DATA, so it holds the body buffer until the next event. */
const midBody = (): H3Peer => {
  const p: H3Peer = h3Ready();
  const none: string[] = [];
  deliver(p, n64(0), h3Cat([p.headers("POST", "/echo", none, none), h3Frame(H3_FRAME_DATA, h3Pattern(n32(100)))]));
  if (p.h3.next() !== H3_REQUEST || p.h3.next() !== H3_DATA) {
    panic("misgiven: the server answered no body");
  }
  return p;
};

/** A server that has read the head of a HEADERS frame and not all of its section, for the caller to reset. */
const cutSection = (): H3Peer => {
  const p: H3Peer = h3Ready();
  const none: string[] = [];
  const head: u8[] = p.headers("GET", "/hello", none, none);
  deliver(p, n64(0), head.slice(0, toI32(head.length) - 1));
  p.settle();
  return p;
};

/** What the server closed with, once the client has read all it sent. */
export const closed = (p: H3Peer): string => {
  qcDrain(p.conn, p.c);
  p.absorb();
  return closeOf(p);
};

/** Moves `p`'s server to pools of its own size. */
const reshare = (p: H3Peer): void => {
  p.h3.share(
    new BufferPool("misgiven.data", p.h3.config.bodyChunk, n32(1)),
    new BufferPool("misgiven.section", p.h3.config.maxFieldSectionSize, n32(1)),
  );
};

/** `Http3Connection`: a refused section or body buffer closes with H3_INTERNAL_ERROR. */
const http3 = (t: Suite): void => {
  const want: string = `app 0x${h3Hex(H3_INTERNAL_ERROR)}`;
  let p: H3Peer = h3Ready();
  p.get(n64(0), "/hello");
  p.settle();
  p.get(n64(4), "/hello");
  p.settle();
  t.eqStr("http3: a section whose buffer is taken back is served", `${p.log.join("; ")}: ${closeOf(p)}`, "request 0 GET /hello; end 0; request 4 GET /hello; end 4: open");
  p = h3Ready();
  p.get(n64(0), "/hello");
  p.settle();
  forgetNext(p.h3.sectionPool);
  p.get(n64(4), "/hello");
  p.settle();
  t.eqStr("http3: one whose buffer is refused is H3_INTERNAL_ERROR", closeOf(p), want);
  p = cutSection();
  p.cancelOnly(n64(0), H3_REQUEST_CANCELLED);
  p.settle();
  t.eqStr("http3: a section the client reset, its buffer taken back, is no error", closed(p), "open");
  p = cutSection();
  forgetNext(p.h3.sectionPool);
  p.cancelOnly(n64(0), H3_REQUEST_CANCELLED);
  p.settle();
  t.eqStr("http3: one the client reset, its buffer refused, is H3_INTERNAL_ERROR", closed(p), want);
  p = midBody();
  t.eqI32("http3: a body event holds a buffer", p.h3.dataPool.lent(), n32(1));
  p.h3.next();
  t.eqStr("http3: the next event with the buffer taken back is no error", closed(p), "open");
  p = midBody();
  forget(p.h3.dataPool);
  t.eqI32("http3: the next event with the buffer refused is H3_ERROR", p.h3.next(), H3_ERROR);
  t.eqStr("http3: which is H3_INTERNAL_ERROR", closed(p), want);
  p = midBody();
  reshare(p);
  t.eqStr("http3: a change of pools with the buffer taken back is no error", closed(p), "open");
  p = midBody();
  forget(p.h3.dataPool);
  reshare(p);
  t.eqStr("http3: with it refused it is H3_INTERNAL_ERROR", closed(p), want);
  p = midBody();
  p.h3.release();
  t.ok("http3: release with the buffer taken back is no error", p.h3.errorCode !== H3_INTERNAL_ERROR);
  p = midBody();
  forget(p.h3.dataPool);
  p.h3.release();
  t.ok("http3: with it refused it is H3_INTERNAL_ERROR", p.h3.errorCode === H3_INTERNAL_ERROR);
  p = midBody();
  p.h3.restart();
  t.ok("http3: restart with the buffer taken back is no error", p.h3.errorCode !== H3_INTERNAL_ERROR);
  p = midBody();
  forget(p.h3.dataPool);
  p.h3.restart();
  t.ok("http3: with it refused it fails the next connection", p.h3.errorCode === H3_INTERNAL_ERROR);
};

/** A table of four streams, 1,024-byte buffers. */
export const table = (): QuicStreams => {
  const s = new QuicStreams(n64(4), n64(0), n64(0), n32(1024), n64(65536));
  s.setPeerLimits(n64(65536), n64(1024), n64(1024), n64(1024), n64(4), n64(0));
  return s;
};

/** The pools a table of its own borrows from, which its first borrow made. */
export const streamPools = (s: QuicStreams): QuicStreamPools => {
  const pools: QuicStreamPools | null = s.pools;
  if (pools === null) {
    panic("misgiven: the table has borrowed nothing yet");
  }
  return pools;
};

/** Hands the table a byte of stream `id` at offset 1, which it must keep until offset 0 comes; the answer is 0 or the error. */
export const gap = (s: QuicStreams, id: i32): i64 => {
  s.prime(n32(1200));
  return s.onStream(toI64(id), n64(1), [toU8(7)], ZERO, n32(1), false);
};

/** `table()` with a byte of stream 0 kept and one more buffer in reserve than a rest keeps, which the next give-back sheds. */
const overfull = (): QuicStreams => {
  const s: QuicStreams = table();
  gap(s, ZERO);
  streamPools(s).prime(n32(5));
  return s;
};

/** Reads stream 4 to its end over a reserve as `overfull()`'s, its data pool refusing the shed buffer when `refuse`: both reads, then the next frame's answer. */
const readToEnd = (refuse: boolean): string => {
  const s: QuicStreams = table();
  gap(s, ZERO);
  s.onStream(n64(4), n64(0), [toU8(7)], ZERO, n32(1), true);
  streamPools(s).prime(n32(5));
  if (refuse) {
    forget(streamPools(s).data);
  }
  const buf: u8[] = new Array<u8>(8);
  const first: i32 = s.read(n64(4), buf, ZERO, n32(8));
  const last: i32 = s.read(n64(4), buf, ZERO, n32(8));
  // No `prime` first: its own drain would report the refusal.
  const next: i64 = s.onStream(n64(8), n64(1), [toU8(7)], ZERO, n32(1), false);
  return `${first} ${last === QUIC_STREAM_END ? "end" : "more"} ${next}`;
};

/** `QuicStreams`: a refused stream buffer is INTERNAL_ERROR on the next stream frame. */
const quicStreams = (t: Suite): void => {
  let s: QuicStreams = table();
  t.eqStr("quic: a stream frame is taken", `${gap(s, ZERO)}`, "0");
  s.giveBack();
  t.eqStr("quic: and the next, with the buffers taken back", `${gap(s, n32(4))}`, "0");
  s = table();
  gap(s, ZERO);
  forget(streamPools(s).data);
  s.giveBack();
  t.eqStr("quic: with a data buffer refused the next is INTERNAL_ERROR", `${gap(s, n32(4))}`, `${QUIC_ERROR_INTERNAL}`);
  s = table();
  gap(s, ZERO);
  forget(streamPools(s).bits);
  s.giveBack();
  t.eqStr("quic: with a bitmap refused too", `${gap(s, n32(4))}`, `${QUIC_ERROR_INTERNAL}`);
  s = table();
  gap(s, ZERO);
  forget(streamPools(s).data);
  s.reset();
  t.eqStr("quic: a refusal in reset fails the next connection", `${gap(s, ZERO)}`, `${QUIC_ERROR_INTERNAL}`);
  s.reset();
  t.eqStr("quic: and a clean reset clears it", `${gap(s, ZERO)}`, "0");
  s = overfull();
  t.eqStr("quic: a reserve past its size sheds a buffer the pool takes back", `${gap(s, n32(4))}`, "0");
  s = overfull();
  forget(streamPools(s).data);
  t.eqStr("quic: with that buffer refused the stream frame is INTERNAL_ERROR", `${gap(s, n32(4))}`, `${QUIC_ERROR_INTERNAL}`);
  t.eqStr("quic: a stream read to its end sheds one the pool takes back", readToEnd(false), "1 end 0");
  t.eqStr("quic: with that one refused the next stream frame is INTERNAL_ERROR", readToEnd(true), `1 end ${QUIC_ERROR_INTERNAL}`);
};

export const misgivenChecks = (): i32 => {
  const t = new Suite("misgiven");
  reader(t);
  recordServer(t);
  http2(t);
  http3(t);
  quicStreams(t);
  return t.done();
};
