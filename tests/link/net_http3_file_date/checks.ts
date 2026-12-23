// The server's `date` in the client's QPACK dynamic table (RFC 9204): the only
// field `QpackEncoder` ever inserts. The encoder alone first, byte for byte:
// when it inserts, when a section may name the entry, what each decoder stream
// instruction does to it, and when an entry may be dropped. Then the same over
// a connected `Http3Connection`, reading the server's encoder stream and the
// HEADERS frames as they went out. `tests/link/net_http3_file_date_f64` runs
// every check again under `--number-mode f64`.
import { Suite } from "nish/testing";
import { H3_REQUEST } from "nish/net/http3";
import { H3_CLOSED_CRITICAL_STREAM, H3_NO_ERROR, H3_SETTINGS_QPACK_MAX_TABLE_CAPACITY, H3_STREAM_CONTROL, H3_STREAM_QPACK_DECODER, H3_STREAM_QPACK_ENCODER, h3PutSettings } from "nish/net/http3-frame";
import {
  QPACK_DECODER_STREAM_ERROR,
  QPACK_OK,
  QPACK_REASON_ACKNOWLEDGMENT,
  QPACK_REASON_INCREMENT,
  QpackDecoder,
  QpackEncoder,
} from "nish/net/qpack";
import { bytesOf, fromHex, textOf, toHex } from "../crypto_x509/hex";
import { CLIENT_CONTROL, CLIENT_DECODER, CLIENT_ENCODER, H3Limits, H3Peer, h3Cat, h3Config, h3Connect, h3Hello, h3Hex, h3Varint } from "../net_http3/peer";
import { quicPushConnectionClose, quicPushStream, quicPushStreamError } from "nish/net/quic-frame";
import { TLS_AES_128_GCM_SHA256 } from "nish/net/tls/schedule";
import { CLIENT_SCID, QcClient, qcConnect, qcDrain, qcExchange, qcShort } from "../net_quic_conn/client";
import { fixedEntropy } from "../net_quic_conn_replay/server";
import { n32, n64 } from "../net_quic_frame/typed";

/** The server's QPACK encoder stream: its second unidirectional stream. */
const SERVER_ENCODER: i64 = 7;

/** The date `second` seconds past 08:11, as an `HttpDate` formats it. */
const dateAt = (second: i32): u8[] => bytesOf(`Fri, 16 Oct 2026 08:11:${second < 10 ? "0" : ""}${second} GMT`);

/** Feeds `hex` to the encoder as the client's decoder stream. */
const feed = (enc: QpackEncoder, hex: string): i64 => {
  const bytes: u8[] = fromHex(hex);
  return enc.receiveDecoderStream(bytes, n32(0), toI32(bytes.length));
};

/** The bytes of `insertDate`, as hex. */
const inserted = (enc: QpackEncoder): string => {
  const out: u8[] = [];
  enc.insertDate(out);
  return toHex(out);
};

/** The section a response on `streamId` starts with: a reference if the table holds `date`, and `literal` if not. */
const section = (enc: QpackEncoder, date: u8[], streamId: i64): string => {
  if (!enc.holdsDate(date, streamId)) {
    return "literal";
  }
  const out: u8[] = [];
  enc.beginDatedSection(out);
  enc.encodeHeldDate(out);
  enc.sentDatedSection(streamId);
  return toHex(out);
};

/** The value an Insert with Name Reference carries, read by the decoder as the literal field line of the same index. */
const insertedValue = (hex: string): string => {
  const line: u8[] = h3Cat([fromHex("000056"), fromHex(hex)]);
  const dec = new QpackDecoder(n32(1000));
  if (dec.decode(line, n32(0), toI32(line.length)) !== QPACK_OK || dec.count !== 1) {
    return "undecodable";
  }
  const name: u8[] = [];
  for (let k: i32 = 0; k < dec.nameLength[0]; k++) {
    name.push(dec.bytes[dec.nameStart[0] + k]);
  }
  const value: u8[] = [];
  for (let k: i32 = 0; k < dec.valueLength[0]; k++) {
    value.push(dec.bytes[dec.valueStart[0] + k]);
  }
  return `${textOf(name)}: ${textOf(value)}`;
};

/** An encoder whose client allows `capacity` bytes and holds, acknowledged, the date of second 1. */
const holding = (capacity: i64): QpackEncoder => {
  const enc = new QpackEncoder();
  enc.allowCapacity(capacity);
  enc.wantsDate(dateAt(n32(1)));
  enc.wantsDate(dateAt(n32(1)));
  inserted(enc);
  feed(enc, "01");
  return enc;
};

/** Offers the date of `second` as two responses would, and answers whether it was inserted. */
const offered = (enc: QpackEncoder, second: i32): boolean => {
  enc.wantsDate(dateAt(second));
  if (!enc.wantsDate(dateAt(second))) {
    return false;
  }
  inserted(enc);
  return true;
};

const insertChecks = (t: Suite): void => {
  const enc = new QpackEncoder();
  const one: u8[] = dateAt(n32(1));
  t.eqBool("a client that sent no capacity is given no date", enc.wantsDate(one) || enc.wantsDate(one), false);
  enc.allowCapacity(n64(64));
  t.eqBool("nor is one whose table cannot hold a date, 65 bytes", enc.wantsDate(one) || enc.wantsDate(one), false);
  enc.allowCapacity(n64(4096));
  t.eqBool("a date is not inserted for the first response that carries it", enc.wantsDate(one), false);
  t.eqBool("it is for the second", enc.wantsDate(one), true);
  t.eqBool("a value that is not 29 bytes never is", enc.wantsDate(bytesOf("today")) || enc.wantsDate(bytesOf("today")), false);
  const first: string = inserted(enc);
  t.ok("the first insert sets a capacity of three dates, 195 bytes, and names static entry 6", first.startsWith("3fa401c6"));
  t.eqStr("and carries the date", insertedValue(first.slice(8)), "date: Fri, 16 Oct 2026 08:11:01 GMT");
  t.ok("in at most 34 bytes", toI32(first.length) <= n32(68));
  t.eqBool("a date in the table is not inserted again", enc.wantsDate(one), false);
  t.eqStr("no section names it before the client has acknowledged it", section(enc, one, n64(0)), "literal");
  t.eqI64("an Insert Count Increment of 1 is accepted", feed(enc, "01"), QPACK_OK);
  t.eqStr("then a section is its prefix and one byte", section(enc, one, n64(0)), "020080");
  t.eqStr("a stream with a section waiting names nothing more", section(enc, one, n64(0)), "literal");
  t.eqStr("nor does one 128 requests later, which shares its place", section(enc, one, n64(512)), "literal");
  t.eqStr("the next request does", section(enc, one, n64(4)), "020080");
  t.eqStr("another second's date is a literal", section(enc, dateAt(n32(2)), n64(8)), "literal");
  t.eqBool("which is met", enc.wantsDate(dateAt(n32(2))), false);
  t.eqBool("and wanted", enc.wantsDate(dateAt(n32(2))), true);
  const second: string = inserted(enc);
  t.ok("a later insert sets no capacity", second.startsWith("c6"));
  t.eqStr("and carries its own date", insertedValue(second.slice(2)), "date: Fri, 16 Oct 2026 08:11:02 GMT");
  t.eqI64("its increment is accepted", feed(enc, "01"), QPACK_OK);
  t.eqStr("and a section then requires two inserts", section(enc, dateAt(n32(2)), n64(8)), "030080");
};

const instructionChecks = (t: Suite): void => {
  const enc: QpackEncoder = holding(n64(4096));
  const one: u8[] = dateAt(n32(1));
  section(enc, one, n64(0));
  t.eqI64("a Section Acknowledgment of a waiting section is accepted", feed(enc, "80"), QPACK_OK);
  t.eqStr("and frees the stream's place", section(enc, one, n64(512)), "020080");
  t.eqI64("a Stream Cancellation split after its first byte is accepted", feed(enc, "7f"), QPACK_OK);
  t.eqStr("with nothing freed before its last byte", section(enc, one, n64(0)), "literal");
  t.eqI64("which ends it", feed(enc, "c103"), QPACK_OK);
  t.eqStr("and frees the place too", section(enc, one, n64(0)), "020080");
  section(enc, one, n64(508));
  t.eqI64("a Section Acknowledgment split after every byte is accepted", feed(enc, "ff"), QPACK_OK);
  feed(enc, "fd");
  t.eqI64("to its end", feed(enc, "02"), QPACK_OK);
  t.eqStr("and frees the stream it named", section(enc, one, n64(508)), "020080");

  t.eqI64("an acknowledgment of a stream with no section waiting is refused", feed(enc, "84"), QPACK_DECODER_STREAM_ERROR);
  t.eqI32("as an acknowledgment", enc.reason, QPACK_REASON_ACKNOWLEDGMENT);
  t.eqI64("and the refusal sticks", feed(enc, "80"), QPACK_DECODER_STREAM_ERROR);
  const twice: QpackEncoder = holding(n64(4096));
  section(twice, one, n64(0));
  feed(twice, "80");
  t.eqI64("a second acknowledgment of one section is refused", feed(twice, "80"), QPACK_DECODER_STREAM_ERROR);
  const shared: QpackEncoder = holding(n64(4096));
  section(shared, one, n64(0));
  t.eqI64("an acknowledgment of another stream of the same place is refused", feed(shared, "ff8103"), QPACK_DECODER_STREAM_ERROR);
  const more: QpackEncoder = holding(n64(4096));
  t.eqI64("an increment past what was inserted is refused", feed(more, "01"), QPACK_DECODER_STREAM_ERROR);
  t.eqI32("as an increment", more.reason, QPACK_REASON_INCREMENT);
  const zero: QpackEncoder = new QpackEncoder();
  zero.allowCapacity(n64(4096));
  offered(zero, n32(1));
  t.eqI64("an increment of 0 is refused", feed(zero, "00"), QPACK_DECODER_STREAM_ERROR);
  const early: QpackEncoder = new QpackEncoder();
  early.allowCapacity(n64(4096));
  t.eqI64("before any insert, an increment is refused on its first byte", feed(early, "3f"), QPACK_DECODER_STREAM_ERROR);
};

const evictionChecks = (t: Suite): void => {
  // One row: 65 bytes hold one date, whose section keeps it there.
  const enc: QpackEncoder = holding(n64(65));
  t.eqStr("a table of one date is named", section(enc, dateAt(n32(1)), n64(0)), "020080");
  t.eqBool("a date a section still needs is not dropped", offered(enc, n32(2)), false);
  t.eqStr("and the new one is a literal", section(enc, dateAt(n32(2)), n64(4)), "literal");
  feed(enc, "80");
  t.eqBool("once the section is acknowledged it is", offered(enc, n32(2)), true);
  t.eqBool("an insert the client has not acknowledged is not dropped", offered(enc, n32(3)), false);
  feed(enc, "01");
  t.eqBool("one it has is", offered(enc, n32(3)), true);
  feed(enc, "01");
  t.eqStr("the third insert", section(enc, dateAt(n32(3)), n64(4)), "040080");
  feed(enc, "84");
  offered(enc, n32(4));
  feed(enc, "01");
  t.eqStr("the fourth wraps the insert count, whose modulus is 4 at this capacity (§4.5.1.1)", section(enc, dateAt(n32(4)), n64(8)), "010080");

  const three: QpackEncoder = holding(n64(4096));
  section(three, dateAt(n32(1)), n64(0));
  t.ok("a table of three takes two more dates while a section names the first", offered(three, n32(2)) && offered(three, n32(3)));
  feed(three, "02");
  t.eqBool("and not a third", offered(three, n32(4)), false);
  feed(three, "40");
  t.eqBool("until that section's stream is cancelled", offered(three, n32(4)), true);

  const again: QpackEncoder = holding(n64(4096));
  section(again, dateAt(n32(1)), n64(0));
  again.reset();
  t.eqBool("an encoder reset for another client has no table", offered(again, n32(1)), false);
  again.allowCapacity(n64(4096));
  t.eqBool("meets the date anew", again.wantsDate(dateAt(n32(1))), false);
  t.eqBool("and wants it", again.wantsDate(dateAt(n32(1))), true);
  t.ok("sets the capacity again", inserted(again).startsWith("3fa401c6"));
  feed(again, "01");
  t.eqStr("and has no section waiting from the client before", section(again, dateAt(n32(1)), n64(0)), "020080");
};

/** The first `count` bytes of `bytes`, or all of them when there are fewer. */
const firstOf = (bytes: u8[], count: i32): u8[] => {
  const out: u8[] = [];
  for (let i: i32 = 0; i < count && i < toI32(bytes.length); i += 1) {
    out.push(bytes[i]);
  }
  return out;
};

/** Opens the client's streams on `p`, allowing a table of `capacity`, and gives the server a date. */
const opened = (p: H3Peer, capacity: i64): H3Peer => {
  const ids: i64[] = [H3_SETTINGS_QPACK_MAX_TABLE_CAPACITY];
  const values: i64[] = [capacity];
  const buf: u8[] = new Array<u8>(64);
  const n: i32 = h3PutSettings(buf, n32(0), n32(64), ids, values);
  p.send(CLIENT_CONTROL, h3Cat([h3Varint(H3_STREAM_CONTROL), firstOf(buf, n)]), false);
  p.send(CLIENT_ENCODER, h3Varint(H3_STREAM_QPACK_ENCODER), false);
  p.send(CLIENT_DECODER, h3Varint(H3_STREAM_QPACK_DECODER), false);
  p.settle();
  p.h3.date = dateAt(n32(1));
  return p;
};

/** A connected pair whose client allows a table of `capacity`, with every stream open. */
const connected = (capacity: i64): H3Peer => opened(h3Connect(new H3Limits(), h3Config()), capacity);

/** The next client of `p`'s slot, connected the same way once its QUIC and HTTP/3 connections start again. */
const nextClient = (p: H3Peer, capacity: i64): H3Peer => {
  p.conn.reset(fixedEntropy());
  p.h3.restart();
  const c = new QcClient(TLS_AES_128_GCM_SHA256, fromHex(CLIENT_SCID));
  qcConnect(p.conn, c, h3Hello(new H3Limits()));
  const next = new H3Peer(p.conn, p.h3, c);
  next.serve();
  qcDrain(p.conn, c);
  next.absorb();
  return opened(next, capacity);
};

/** GETs `/hello` on `id` and answers the first `count` bytes of the response, as hex. */
const got = (p: H3Peer, id: i64, count: i32): string => {
  p.get(id, "/hello");
  p.settle();
  return toHex(firstOf(p.stream(id).data, count));
};

const connectionChecks = (t: Suite): void => {
  const p: H3Peer = connected(n64(4096));
  got(p, n64(0), n32(0));
  t.eqStr("the first response carries the date as a literal", p.response(n64(0)).fields, "date: Fri, 16 Oct 2026 08:11:01 GMT; content-type: text/plain; server: nish");
  t.eqStr("and the encoder stream is its type alone", toHex(p.stream(SERVER_ENCODER).data), "02");
  const literal: i32 = toI32(p.stream(n64(0)).data.length);
  got(p, n64(4), n32(0));
  t.ok("the second puts the date on the encoder stream", toHex(p.stream(SERVER_ENCODER).data).startsWith("023fa401c6"));
  t.eqStr("and still carries it itself", p.response(n64(4)).fields, "date: Fri, 16 Oct 2026 08:11:01 GMT; content-type: text/plain; server: nish");
  p.send(CLIENT_DECODER, fromHex("01"), false);
  const head: string = got(p, n64(8), n32(6));
  t.ok("once acknowledged, a section is the prefix, `:status: 200` and the one byte", head.startsWith("01") && head.slice(4) === "0200d980");
  t.eqI32("23 bytes shorter", literal - toI32(p.stream(n64(8)).data.length), n32(23));
  p.send(CLIENT_DECODER, fromHex("88"), false);
  p.h3.date = dateAt(n32(2));
  got(p, n64(12), n32(0));
  t.eqStr("the next second's date starts as a literal again", p.response(n64(12)).fields, "date: Fri, 16 Oct 2026 08:11:02 GMT; content-type: text/plain; server: nish");
  t.ok("and nothing closed the connection", p.closeCode < 0);
  got(p, n64(16), n32(0));
  p.send(CLIENT_DECODER, fromHex("01"), false);
  p.get(n64(20), "/trailers");
  p.settle();
  const trailed: string = toHex(p.stream(n64(20)).data);
  t.eqStr("trailers after a section that named the date are literals", trailed, "010b0300d980f55f4d83a8c89f000d7769746820747261696c657273011900002f01f2b127293aa2da7f841c6408992df2b10f6d490130");
  p.send(CLIENT_DECODER, fromHex("94"), false);
  p.send(CLIENT_DECODER, fromHex("88"), false);
  p.settle();
  t.eqStr("an acknowledgment of nothing closes it: QPACK_DECODER_STREAM_ERROR", h3Hex(p.closeCode), h3Hex(QPACK_DECODER_STREAM_ERROR));

  const own: H3Peer = connected(n64(4096));
  got(own, n64(0), n32(0));
  got(own, n64(4), n32(0));
  own.send(CLIENT_DECODER, fromHex("01"), false);
  const plain: u8[][] = own.names;
  const values: u8[][] = own.values;
  own.names = [bytesOf("date")];
  own.values = [dateAt(n32(1))];
  got(own, n64(8), n32(0));
  t.eqStr("the program's own date is a literal, the table's or not", own.response(n64(8)).fields, "date: Fri, 16 Oct 2026 08:11:01 GMT");
  own.names = plain;
  own.values = values;

  // A client that takes the inserts and never acknowledges the packets they
  // came in leaves the stream's buffer full: stood in for by filling it.
  const full: H3Peer = connected(n64(4096));
  got(full, n64(0), n32(0));
  const filler: u8[] = new Array<u8>(32768 - 20);
  t.eqI32("an encoder stream with 20 bytes of room left, fewer than an insert takes", full.conn.streamWrite(SERVER_ENCODER, filler, n32(0), toI32(filler.length), false), toI32(filler.length));
  got(full, n64(4), n32(0));
  t.eqStr("is given no date, which stays a literal", full.response(n64(4)).fields, "date: Fri, 16 Oct 2026 08:11:01 GMT; content-type: text/plain; server: nish");
  t.ok("with the connection open", full.closeCode < 0);
  got(full, n64(8), n32(0));
  t.eqI32("until there is room", toI32(full.stream(SERVER_ENCODER).data.length), n32(32776));

  // The insert is due while the program answers, before the connection reads
  // that the client stopped the stream it goes on.
  const stopped: H3Peer = connected(n64(4096));
  got(stopped, n64(0), n32(0));
  const none: string[] = [];
  const request: u8[] = stopped.headers("GET", "/hello", none, none);
  const both: u8[] = [];
  quicPushStream(both, n64(4), n64(0), request, n32(0), toI32(request.length), true);
  quicPushStreamError(both, SERVER_ENCODER, n64(0), n64(-1));
  stopped.packet(both);
  stopped.settle();
  t.eqStr("a client that stops the encoder stream as an insert is due closes it: H3_CLOSED_CRITICAL_STREAM", h3Hex(stopped.closeCode), h3Hex(H3_CLOSED_CRITICAL_STREAM));

  // A request already read, answered after the client closed the connection:
  // the close is the client's, not an error of this side's.
  const gone: H3Peer = connected(n64(4096));
  got(gone, n64(0), n32(0));
  const late: u8[] = [];
  quicPushStream(late, n64(4), n64(0), request, n32(0), toI32(request.length), true);
  qcExchange(gone.conn, gone.c, qcShort(gone.c, late));
  t.eqI32("a request is waiting for its response", gone.h3.next(), H3_REQUEST);
  const bye: u8[] = [];
  const reason: u8[] = [];
  quicPushConnectionClose(bye, true, H3_NO_ERROR, n64(0), reason);
  qcExchange(gone.conn, gone.c, qcShort(gone.c, bye));
  const before: i64 = gone.h3.errorCode;
  gone.h3.respond(n64(4), n32(200), gone.names, gone.values, false);
  t.eqStr("a date due once the client has closed the connection is no error of this side's", h3Hex(gone.h3.errorCode), h3Hex(before));

  // A request too large, its response stopped in the same packet: the 431
  // never leaves, so the only date the table holds must not wait for it.
  const never: H3Peer = connected(n64(65));
  got(never, n64(0), n32(0));
  got(never, n64(4), n32(0));
  never.send(CLIENT_DECODER, fromHex("01"), false);
  const past: string[] = ["x-big"];
  const letters: u8[] = new Array<u8>(20000);
  letters.fill(97);
  const wide: string[] = [textOf(letters)];
  const large: u8[] = never.headers("GET", "/hello", past, wide);
  const most: i32 = toI32(large.length) - n32(100);
  never.send(n64(8), firstOf(large, most), false);
  never.settle();
  const last: u8[] = [];
  quicPushStreamError(last, n64(8), n64(0), n64(-1));
  quicPushStream(last, n64(8), toI64(most), large, most, n32(100), true);
  never.packet(last);
  never.settle();
  t.ok("a request too large whose response the client stopped is answered with nothing", never.h3.tooLarge === 1 && never.stream(n64(8)).data.length === 0);
  const held: i32 = toI32(never.stream(SERVER_ENCODER).data.length);
  never.h3.date = dateAt(n32(2));
  got(never, n64(12), n32(0));
  got(never, n64(16), n32(0));
  t.ok("and the table's only date makes way for the next", toI32(never.stream(SERVER_ENCODER).data.length) > held);

  const slot: H3Peer = connected(n64(4096));
  got(slot, n64(0), n32(0));
  got(slot, n64(4), n32(0));
  slot.send(CLIENT_DECODER, fromHex("01"), false);
  t.ok("a client that holds the date", got(slot, n64(8), n32(6)).slice(4) === "0200d980");
  const next: H3Peer = nextClient(slot, n64(4096));
  got(next, n64(0), n32(0));
  t.eqStr("the next client of its slot is sent it as a literal", next.response(n64(0)).fields, "date: Fri, 16 Oct 2026 08:11:01 GMT; content-type: text/plain; server: nish");
  t.eqStr("with nothing inserted", toHex(next.stream(SERVER_ENCODER).data), "02");
  got(next, n64(4), n32(0));
  t.ok("and gets a table of its own with the second response", toHex(next.stream(SERVER_ENCODER).data).startsWith("023fa401c6"));

  const off: H3Peer = connected(n64(0));
  for (let id: i64 = 0; id < 16; id += 4) {
    got(off, id, n32(0));
  }
  t.eqStr("a client that allows no table gets nothing on the encoder stream", toHex(off.stream(SERVER_ENCODER).data), "02");
  t.eqStr("and every date as a literal", off.response(n64(12)).fields, "date: Fri, 16 Oct 2026 08:11:01 GMT; content-type: text/plain; server: nish");
};

/** Every check, in one suite. */
export const http3DateTableChecks = (): i32 => {
  const t = new Suite("http3 date table");
  insertChecks(t);
  instructionChecks(t);
  evictionChecks(t);
  connectionChecks(t);
  return t.done();
};
