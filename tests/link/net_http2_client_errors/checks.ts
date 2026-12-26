// The cases of the `nish/net/http2-client` refusal test: a scripted server
// that breaks one rule of RFC 9113 at a time, and the code the client answers
// it with; then one case for each bound a hostile server runs into. A
// connection error is an `error` event and a GOAWAY, a stream error a `reset`
// event marked `rule` and a RST_STREAM, with the connection still answering.
import { Suite } from "nish/testing";
import { H2_CLIENT_AGAIN, H2_CLIENT_CLOSED, H2_CLIENT_ERROR, H2_CLIENT_GOAWAY, H2_CLIENT_INVALID, Http2ClientConfig, Http2ClientConnection } from "nish/net/http2-client";
import {
  H2_CANCEL,
  H2_FLAG_ACK,
  H2_FLAG_END_HEADERS,
  H2_FLAG_END_STREAM,
  H2_FLAG_PADDED,
  H2_FLAG_PRIORITY,
  H2_FRAME_CONTINUATION,
  H2_FRAME_DATA,
  H2_FRAME_GOAWAY,
  H2_FRAME_HEADERS,
  H2_FRAME_HEADER_SIZE,
  H2_FRAME_PING,
  H2_FRAME_PRIORITY,
  H2_FRAME_PUSH_PROMISE,
  H2_FRAME_RST_STREAM,
  H2_FRAME_SETTINGS,
  H2_FRAME_WINDOW_UPDATE,
  H2_INTERNAL_ERROR,
  H2_NO_ERROR,
  H2_SETTINGS_ENABLE_PUSH,
  H2_SETTINGS_HEADER_TABLE_SIZE,
  H2_SETTINGS_INITIAL_WINDOW_SIZE,
  H2_SETTINGS_MAX_CONCURRENT_STREAMS,
  H2_SETTINGS_MAX_FRAME_SIZE,
  http2WriteHeader,
} from "nish/net/http2-frame";
import { fromHex, toHex } from "../crypto_x509/hex";
import { ZERO, filler, getOf, namesOf, postOf, textAt, valuesOf } from "../net_http2/peer";
import { Scripted } from "../net_http2_client/peer";

const MS: i64 = 1000000;
const ONE: i32 = 1;

/** An open client with the limits of `config`, and one GET waiting on stream 1. */
const waitingWith = (config: Http2ClientConfig): Scripted => {
  const c: Scripted = new Scripted(config);
  c.open();
  c.get();
  return c;
};

/** As `waitingWith`, with the default limits. */
const waiting = (): Scripted => waitingWith(new Http2ClientConfig());

/** As `waiting`, with a 200 already answered on stream 1 and its body to come. */
const answered = (): Scripted => {
  const c: Scripted = waiting();
  c.wire.headers(ONE, [":status", "200"], ZERO);
  c.outcome();
  return c;
};

/** A frame whose header says `length` bytes, then the payload `hex` spells. */
const frame = (c: Scripted, length: i32, type: i32, flags: i32, stream: i32, hex: string): void => {
  c.wire.add(http2WriteHeader(c.wire.scratch, ZERO, length, type, flags, stream));
  c.wire.hex(hex);
};

/** Whether the connection still answers a PING, and nothing else. */
const alive = (c: Scripted): boolean => {
  c.wire.ping("00000000000000aa");
  return c.outcome() === " | PING ack 00000000000000aa";
};

/** Sends what is on the wire and checks for a stream error of `code` on stream 1. */
const streamCase = (t: Suite, name: string, c: Scripted, before: string, code: i32): void => {
  t.eqStr(name, c.outcome(), `${before}reset 1 ${code} rule | RST_STREAM 1 ${code}`);
  t.ok(`${name}: the connection goes on`, alive(c));
};

/** Sends what is on the wire and checks for a connection error of `code`. */
const connectionCase = (t: Suite, name: string, c: Scripted, code: i32): void => {
  t.eqStr(name, c.outcome(), `error ${code} | GOAWAY 0 ${code}`);
};

const openingChecks = (t: Suite): void => {
  const a: Scripted = new Scripted(new Http2ClientConfig());
  a.conn.start();
  a.takeFrames();
  a.wire.ping("0102030405060708");
  connectionCase(t, "a first frame that is not SETTINGS", a, 1);
  const b: Scripted = new Scripted(new Http2ClientConfig());
  b.conn.start();
  b.takeFrames();
  b.wire.settingsAck();
  connectionCase(t, "a first SETTINGS that is an acknowledgement", b, 1);
  t.eqI32("a failed connection answers its error again", b.conn.next(), H2_CLIENT_ERROR);
  t.eqI32("and opens nothing", b.request(getOf("/"), true), H2_CLIENT_CLOSED);
  t.eqI32("and takes bytes it does not read", b.conn.feed(filler(toI32(9)), ZERO, toI32(9)), toI32(9));
  t.ok("and is done", b.conn.isDone());
};

const frameChecks = (t: Suite): void => {
  const a: Scripted = waiting();
  frame(a, toI32(16385), H2_FRAME_DATA, ZERO, ONE, "");
  connectionCase(t, "a frame over the size this end allows, from its header alone", a, 6);
  const b: Scripted = waiting();
  frame(b, toI32(7), H2_FRAME_PING, ZERO, ZERO, "00000000000000");
  connectionCase(t, "a PING of seven bytes", b, 6);
  const c: Scripted = waiting();
  frame(c, toI32(8), H2_FRAME_PING, ZERO, ONE, "0000000000000000");
  connectionCase(t, "a PING on a stream", c, 1);
  const d: Scripted = waiting();
  frame(d, toI32(5), H2_FRAME_SETTINGS, ZERO, ZERO, "0001000000");
  connectionCase(t, "SETTINGS of five bytes", d, 6);
  const e: Scripted = waiting();
  frame(e, toI32(2), H2_FRAME_DATA, H2_FLAG_PADDED, ONE, "0500");
  connectionCase(t, "padding past the end of its frame", e, 1);
  const f: Scripted = waiting();
  f.wire.headers(toI32(2), [":status", "200"], ZERO);
  connectionCase(t, "a response on an even stream", f, 1);
  const g: Scripted = waiting();
  frame(g, toI32(6), H2_FRAME_PUSH_PROMISE, H2_FLAG_END_HEADERS, ONE, "000000028800");
  connectionCase(t, "a PUSH_PROMISE", g, 1);
  const h: Scripted = waiting();
  frame(h, toI32(3), toI32(99), toI32(255), ONE, "010203");
  t.eqStr("a frame of an unknown type is dropped", h.outcome(), " | ");
  frame(h, toI32(8), H2_FRAME_PING, H2_FLAG_ACK, ZERO, "0000000000000000");
  t.eqStr("an acknowledged PING is not answered", h.outcome(), " | ");
  frame(h, toI32(4), H2_FRAME_PRIORITY, ZERO, ONE, "00000000");
  streamCase(t, "a PRIORITY of four bytes", h, "", 6);
  frame(h, toI32(4), H2_FRAME_PRIORITY, ZERO, ONE, "00000000");
  t.eqStr("which is nothing on a stream that closed", h.outcome(), " | ");
};

/** Sends one frame to a client waiting on stream 1 and checks for a connection error of `code`. */
const frameCase = (t: Suite, name: string, length: i32, type: i32, flags: i32, stream: i32, hex: string, code: i32): void => {
  const c: Scripted = waiting();
  frame(c, length, type, flags, stream, hex);
  connectionCase(t, name, c, code);
};

/** Each frame is whole and well formed but for the one rule its name gives. */
const layoutChecks = (t: Suite): void => {
  frameCase(t, "DATA on stream 0", ONE, H2_FRAME_DATA, ZERO, ZERO, "61", 1);
  frameCase(t, "HEADERS on stream 0", ONE, H2_FRAME_HEADERS, H2_FLAG_END_HEADERS, ZERO, "88", 1);
  frameCase(t, "a PRIORITY on stream 0", toI32(5), H2_FRAME_PRIORITY, ZERO, ZERO, "0000000110", 1);
  frameCase(t, "a RST_STREAM on stream 0", toI32(4), H2_FRAME_RST_STREAM, ZERO, ZERO, "00000008", 1);
  frameCase(t, "a PUSH_PROMISE on stream 0", toI32(5), H2_FRAME_PUSH_PROMISE, H2_FLAG_END_HEADERS, ZERO, "0000000282", 1);
  frameCase(t, "a CONTINUATION on stream 0", ONE, H2_FRAME_CONTINUATION, H2_FLAG_END_HEADERS, ZERO, "88", 1);
  frameCase(t, "SETTINGS on a stream", ZERO, H2_FRAME_SETTINGS, ZERO, ONE, "", 1);
  frameCase(t, "a GOAWAY on a stream", toI32(8), H2_FRAME_GOAWAY, ZERO, ONE, "0000000100000000", 1);

  frameCase(t, "a SETTINGS acknowledgement with a payload", toI32(6), H2_FRAME_SETTINGS, H2_FLAG_ACK, ZERO, "000300000064", 6);
  frameCase(t, "a GOAWAY of seven bytes", toI32(7), H2_FRAME_GOAWAY, ZERO, ZERO, "00000001000000", 6);
  frameCase(t, "a WINDOW_UPDATE of three bytes", toI32(3), H2_FRAME_WINDOW_UPDATE, ZERO, ONE, "000001", 6);
  frameCase(t, "a WINDOW_UPDATE of five bytes", toI32(5), H2_FRAME_WINDOW_UPDATE, ZERO, ONE, "0000000100", 6);
  frameCase(t, "padded DATA with no pad length", ZERO, H2_FRAME_DATA, H2_FLAG_PADDED, ONE, "", 6);
  frameCase(t, "HEADERS too short for its priority", toI32(4), H2_FRAME_HEADERS, H2_FLAG_END_HEADERS | H2_FLAG_PRIORITY, ONE, "00000000", 6);
  frameCase(t, "a PUSH_PROMISE too short for its stream", toI32(3), H2_FRAME_PUSH_PROMISE, H2_FLAG_END_HEADERS, ONE, "000000", 6);

  const c: Scripted = waiting();
  frame(c, toI32(5), H2_FRAME_PRIORITY, ZERO, ONE, "0000000110");
  streamCase(t, "a PRIORITY that depends on its own stream", c, "", 1);
};

const blockChecks = (t: Suite): void => {
  const a: Scripted = waiting();
  const block: u8[] = a.wire.block([":status", "200", "x", "y"]);
  const size: i32 = toI32(block.length);
  a.wire.headersPart(ONE, block, ZERO, ONE, ZERO);
  a.wire.ping("0102030405060708");
  connectionCase(t, "another frame inside a header block", a, 1);
  const b: Scripted = waiting();
  b.get();
  b.wire.headersPart(ONE, block, ZERO, ONE, ZERO);
  b.wire.continuation(toI32(3), block, ONE, size - 1, H2_FLAG_END_HEADERS);
  connectionCase(t, "a CONTINUATION of another stream", b, 1);
  const c: Scripted = waiting();
  c.wire.continuation(ONE, block, ZERO, size, H2_FLAG_END_HEADERS);
  connectionCase(t, "a CONTINUATION of nothing", c, 1);
  const d: Scripted = waiting();
  d.wire.headersPart(ONE, block, ZERO, ONE, H2_FLAG_END_STREAM);
  d.wire.continuation(ONE, block, ONE, ONE, ZERO);
  d.wire.continuation(ONE, block, toI32(2), size - 2, H2_FLAG_END_HEADERS);
  t.eqStr("a block in three frames is one response", d.outcome(), "response 1 200 end | ");

  const e: Scripted = waiting();
  frame(e, ONE, H2_FRAME_HEADERS, H2_FLAG_END_HEADERS, ONE, "80");
  connectionCase(t, "a header block that does not decode", e, 9);
  const f: Scripted = waiting();
  f.wire.headers(toI32(3), [":status", "200"], ZERO);
  connectionCase(t, "a response to a stream not opened", f, 1);
  const g: Scripted = waiting();
  g.wire.headers(ONE, [":status", "200"], H2_FLAG_END_STREAM);
  g.outcome();
  g.wire.headers(ONE, ["x", "y"], H2_FLAG_END_STREAM);
  connectionCase(t, "HEADERS after the response ended", g, 5);
  const h: Scripted = waiting();
  h.request(postOf("/", toI32(5)), false);
  h.takeFrames();
  h.wire.headers(toI32(3), [":status", "200"], H2_FLAG_END_STREAM);
  h.wire.headers(toI32(3), ["x", "y"], H2_FLAG_END_STREAM);
  t.eqStr("and while its request is still going", h.outcome(), "response 3 200 end; reset 3 5 rule | RST_STREAM 3 5");
  const i: Scripted = waiting();
  i.wire.headersWithPriority(ONE, [":status", "200"], toI32(3));
  t.eqStr("a HEADERS with a priority is read", i.outcome(), "response 1 200 end | ");
  const j: Scripted = waiting();
  j.wire.headersWithPriority(ONE, [":status", "200"], ONE);
  streamCase(t, "a stream that depends on itself", j, "", 1);
};

const responseCase = (t: Suite, name: string, pairs: string[], flags: i32): void => {
  const c: Scripted = waiting();
  c.wire.headers(ONE, pairs, flags);
  streamCase(t, name, c, "", 1);
};

const responseChecks = (t: Suite): void => {
  responseCase(t, "a response with no status", ["x", "y"], ZERO);
  responseCase(t, "two statuses", [":status", "200", ":status", "200"], ZERO);
  responseCase(t, "a status after a field", ["x", "y", ":status", "200"], ZERO);
  responseCase(t, "a status that is no number", [":status", "2x0"], ZERO);
  responseCase(t, "a status below 100", [":status", "099"], ZERO);
  responseCase(t, "a request's pseudo-header", [":status", "200", ":path", "/"], ZERO);
  responseCase(t, "a field name in upper case", [":status", "200", "Server", "x"], ZERO);
  responseCase(t, "a connection field", [":status", "200", "connection", "close"], ZERO);
  responseCase(t, "a te field, which only a request may carry", [":status", "200", "te", "trailers"], ZERO);
  responseCase(t, "a field value with a line break", [":status", "200", "x", "a\r\nb: c"], ZERO);
  responseCase(t, "two lengths that differ", [":status", "200", "content-length", "1", "content-length", "2"], ZERO);
  responseCase(t, "a 101", [":status", "101"], ZERO);
  responseCase(t, "an interim response that ends the stream", [":status", "103"], H2_FLAG_END_STREAM);
  responseCase(t, "a length with no body", [":status", "200", "content-length", "5"], H2_FLAG_END_STREAM);

  const a: Scripted = answered();
  a.wire.headers(ONE, ["x", "y"], ZERO);
  streamCase(t, "trailers that do not end the stream", a, "", 1);
  const b: Scripted = answered();
  b.wire.headers(ONE, [":status", "200"], H2_FLAG_END_STREAM);
  streamCase(t, "a pseudo-header in trailers", b, "", 1);
  const c: Scripted = waiting();
  c.wire.headers(ONE, [":status", "200", "content-length", "5"], ZERO);
  c.wire.data(ONE, "four", ZERO);
  c.wire.headers(ONE, ["x", "y"], H2_FLAG_END_STREAM);
  streamCase(t, "trailers before the body's length is reached", c, "response 1 200; data 1 \"four\"; ", 1);
};

const dataChecks = (t: Suite): void => {
  const a: Scripted = waiting();
  a.wire.data(ONE, "x", ZERO);
  streamCase(t, "DATA before the response", a, "", 1);
  const b: Scripted = waiting();
  b.wire.headers(ONE, [":status", "103"], ZERO);
  b.wire.data(ONE, "x", ZERO);
  streamCase(t, "DATA after an interim response alone", b, "response 1 103; ", 1);
  const c: Scripted = waiting();
  c.wire.data(toI32(3), "x", ZERO);
  connectionCase(t, "DATA on a stream not opened", c, 1);
  const d: Scripted = waiting();
  d.wire.headers(ONE, [":status", "200", "content-length", "3"], ZERO);
  d.wire.data(ONE, "four", ZERO);
  streamCase(t, "DATA past the content-length", d, "response 1 200; ", 1);
  const e: Scripted = waiting();
  e.wire.headers(ONE, [":status", "200", "content-length", "5"], ZERO);
  e.wire.data(ONE, "four", H2_FLAG_END_STREAM);
  streamCase(t, "DATA that ends short of it", e, "response 1 200; ", 1);
  const f: Scripted = new Scripted(new Http2ClientConfig());
  f.open();
  f.request([":method", "HEAD", ":scheme", "https", ":path", "/", ":authority", "a"], true);
  f.takeFrames();
  f.wire.headers(ONE, [":status", "200", "content-length", "5"], ZERO);
  f.wire.data(ONE, "hello", H2_FLAG_END_STREAM);
  streamCase(t, "a body to a HEAD", f, "response 1 200; ", 1);
  const g: Scripted = waiting();
  g.wire.headers(ONE, [":status", "204"], ZERO);
  g.wire.data(ONE, "x", H2_FLAG_END_STREAM);
  streamCase(t, "a body to a 204", g, "response 1 204; ", 1);
  const h: Scripted = waiting();
  h.request(postOf("/", toI32(5)), false);
  h.takeFrames();
  h.wire.headers(toI32(3), [":status", "200"], H2_FLAG_END_STREAM);
  h.wire.data(toI32(3), "x", ZERO);
  t.eqStr("DATA after the response ended", h.outcome(), "response 3 200 end; reset 3 5 rule | RST_STREAM 3 5");
  h.wire.headers(ONE, [":status", "200"], H2_FLAG_END_STREAM);
  h.wire.data(ONE, "x", ZERO);
  t.eqStr("and once the whole exchange has", h.outcome(), "response 1 200 end | RST_STREAM 1 5");
};

const windowChecks = (t: Suite): void => {
  const small: Http2ClientConfig = new Http2ClientConfig();
  small.initialWindow = 10;
  const a: Scripted = waitingWith(small);
  a.wire.headers(ONE, [":status", "200"], ZERO);
  a.wire.dataN(ONE, toI32(11), ZERO);
  streamCase(t, "DATA past the stream's window", a, "response 1 200; ", 3);

  // A connection window smaller than the stream's, and a server that ignores it.
  const narrow: Http2ClientConfig = new Http2ClientConfig();
  narrow.connectionWindowSize = 65535;
  narrow.maxFrameSize = 65536;
  narrow.initialWindow = 200000;
  const b: Scripted = waitingWith(narrow);
  b.wire.headers(ONE, [":status", "200"], ZERO);
  b.wire.dataN(ONE, toI32(65536), ZERO);
  t.eqStr("DATA past the connection's window", b.outcome(), "response 1 200; error 3 | GOAWAY 0 3");

  // Each window is held against all the DATA so far, not one frame at a time.
  const twice: Scripted = waitingWith(small);
  twice.wire.headers(ONE, [":status", "200"], ZERO);
  twice.wire.data(ONE, "xxxx", ZERO);
  twice.wire.dataN(ONE, toI32(7), ZERO);
  streamCase(t, "two DATA that pass the stream's window together", twice, 'response 1 200; data 1 "xxxx"; ', 3);
  const sum: Scripted = waitingWith(narrow);
  sum.wire.headers(ONE, [":status", "200"], ZERO);
  sum.wire.dataN(ONE, toI32(30000), ZERO);
  sum.wire.dataN(ONE, toI32(40000), ZERO);
  t.eqStr("two that pass the connection's together", sum.outcome(), "response 1 200; data 1 (30000); error 3 | GOAWAY 0 3");

  // Until it acknowledges a smaller window, the server may use the default one.
  const c: Scripted = new Scripted(small);
  const ids: i32[] = [];
  const values: i64[] = [];
  c.conn.start();
  c.wire.settings(ids, values);
  c.request(getOf("/"), true);
  c.wire.headers(ONE, [":status", "200"], ZERO);
  c.wire.dataN(ONE, toI32(100), ZERO);
  c.send();
  t.eqStr("a window not yet acknowledged is not held against the server", c.takeEvents(), "response 1 200; data 1 (100)");
  c.wire.settingsAck();
  c.takeFrames();
  c.wire.dataN(ONE, toI32(11), ZERO);
  t.eqStr("and is from its acknowledgement, on a stream already open", c.outcome(), "reset 1 3 rule | RST_STREAM 1 3");

  // A connection's window is owed for DATA that no program sees, too.
  const owed: Http2ClientConfig = new Http2ClientConfig();
  owed.connectionWindowSize = 65535;
  const dropped: Scripted = waitingWith(owed);
  dropped.conn.reset(ONE, H2_CANCEL);
  dropped.takeFrames();
  dropped.wire.dataN(ONE, toI32(16384), ZERO);
  dropped.wire.dataN(ONE, toI32(16384), ZERO);
  t.eqStr("DATA on a stream the program reset is credited to the connection", dropped.outcome(), " | WINDOW_UPDATE 0 32768");
  const refused: Scripted = waitingWith(owed);
  refused.get();
  refused.wire.dataN(ONE, toI32(16384), ZERO);
  refused.wire.dataN(toI32(3), toI32(16384), ZERO);
  t.eqStr("and so is DATA that is a stream error", refused.outcome(), "reset 1 1 rule; reset 3 1 rule | RST_STREAM 1 1; WINDOW_UPDATE 0 32768; RST_STREAM 3 1");

  // What a stream had not credited yet is not the next one's in its slot.
  const slot: Scripted = answered();
  slot.wire.dataN(ONE, toI32(16384), ZERO);
  slot.wire.dataN(ONE, toI32(16000), H2_FLAG_END_STREAM);
  slot.outcome();
  slot.get();
  slot.wire.headers(toI32(3), [":status", "200"], ZERO);
  slot.wire.dataN(toI32(3), toI32(16384), ZERO);
  t.eqStr("a stream starts with nothing owed on its window", slot.outcome(), "response 3 200; data 3 (16384) | ");

  const d: Scripted = waiting();
  d.wire.windowUpdate(ZERO, toI32(2147483647));
  connectionCase(t, "a connection window past 2^31 - 1", d, 3);
  const e: Scripted = waiting();
  e.request(postOf("/", toI32(5)), false);
  e.takeFrames();
  e.wire.windowUpdate(toI32(3), toI32(2147483647));
  t.eqStr("a stream window past it", e.outcome(), "reset 3 3 rule | RST_STREAM 3 3");
  const f: Scripted = waiting();
  frame(f, toI32(4), H2_FRAME_WINDOW_UPDATE, ZERO, ONE, "00000000");
  streamCase(t, "a WINDOW_UPDATE of nothing", f, "", 1);
  const g: Scripted = waiting();
  frame(g, toI32(4), H2_FRAME_WINDOW_UPDATE, ZERO, ZERO, "00000000");
  connectionCase(t, "and of nothing for the connection", g, 1);
  const h: Scripted = waiting();
  h.wire.windowUpdate(toI32(3), ONE);
  connectionCase(t, "a WINDOW_UPDATE of a stream not opened", h, 1);
  const i: Scripted = waiting();
  i.wire.headers(ONE, [":status", "200"], H2_FLAG_END_STREAM);
  i.wire.windowUpdate(ONE, ONE);
  t.eqStr("one of a stream that closed is ignored", i.outcome(), "response 1 200 end | ");
};

const settingsCase = (t: Suite, name: string, hex: string, code: i32): void => {
  const c: Scripted = waiting();
  frame(c, toI32(6), H2_FRAME_SETTINGS, ZERO, ZERO, hex);
  connectionCase(t, name, c, code);
};

const settingsChecks = (t: Suite): void => {
  settingsCase(t, "an ENABLE_PUSH of 2", "000200000002", 1);
  settingsCase(t, "an ENABLE_PUSH of 1, which no server may send", "000200000001", 1);
  settingsCase(t, "an initial window past 2^31 - 1", "000480000000", 3);
  settingsCase(t, "a frame size under 16384", "000500003fff", 1);
  settingsCase(t, "a frame size over 2^24 - 1", "000501000000", 1);
  const a: Scripted = waiting();
  a.wire.settings([H2_SETTINGS_ENABLE_PUSH], [toI64(0)]);
  t.eqStr("an ENABLE_PUSH of 0 is taken", a.outcome(), " | SETTINGS ack");
  a.request(postOf("/", toI32(5)), false);
  a.takeFrames();
  a.wire.windowUpdate(toI32(3), toI32(1000));
  a.outcome();
  a.wire.settings([H2_SETTINGS_INITIAL_WINDOW_SIZE], [toI64(2147483647)]);
  connectionCase(t, "an initial window that takes an open stream past 2^31 - 1", a, 3);

  // Two values in one frame are applied in order, so the higher one counts although a lower one follows.
  const b: Scripted = waiting();
  b.request(postOf("/", toI32(5)), false);
  b.takeFrames();
  b.wire.windowUpdate(toI32(3), toI32(1000));
  b.outcome();
  b.wire.settings([H2_SETTINGS_INITIAL_WINDOW_SIZE, H2_SETTINGS_INITIAL_WINDOW_SIZE], [toI64(2147483647), toI64(100)]);
  connectionCase(t, "even when a smaller one follows it in the frame", b, 3);
  const c: Scripted = waiting();
  c.wire.settings([H2_SETTINGS_MAX_FRAME_SIZE, H2_SETTINGS_MAX_CONCURRENT_STREAMS], [toI64(16384), toI64(0)]);
  c.outcome();
  t.eqI32("no stream at all may be allowed", c.request(getOf("/"), true), H2_CLIENT_AGAIN);
};

const resetChecks = (t: Suite): void => {
  const a: Scripted = waiting();
  a.wire.rst(toI32(3), H2_CANCEL);
  connectionCase(t, "a RST_STREAM of a stream not opened", a, 1);
  const b: Scripted = waiting();
  frame(b, toI32(3), H2_FRAME_RST_STREAM, ZERO, ONE, "000000");
  connectionCase(t, "a RST_STREAM of three bytes", b, 6);
  const c: Scripted = waiting();
  frame(c, toI32(4), H2_FRAME_RST_STREAM, ZERO, ONE, "f0000001");
  t.eqStr("a reset code past 2^31 is read whole", c.outcome(), "reset 1 4026531841 peer | ");
  const d: Scripted = waiting();
  d.wire.goaway(ONE, H2_NO_ERROR);
  d.wire.goaway(toI32(3), H2_NO_ERROR);
  t.eqStr("a GOAWAY that raises the last stream", d.outcome(), "goaway 1 0; error 1 | GOAWAY 0 1");
};

/** The bounds, each with the traffic that runs into it. */
/**
 * Whether a client with an output of `size` bytes, sent PINGs by a server that reads no answer until
 * it stops taking them, still has room for its GOAWAY.
 */
const floodEnds = (size: i32): boolean => {
  const tight: Http2ClientConfig = new Http2ClientConfig();
  tight.outputSize = size;
  const c: Scripted = waitingWith(tight);
  c.reading = false;
  for (let k: i32 = ZERO; k < 200; k++) {
    c.wire.ping("0102030405060708");
  }
  c.send();
  c.conn.timeOut(toI64(0));
  return c.takeFrames().endsWith("; GOAWAY 0 0");
};

const boundChecks = (t: Suite): void => {
  // CONTINUATION flood by size, then by count (CVE-2024-27316).
  const large: Http2ClientConfig = new Http2ClientConfig();
  large.maxHeaderBlock = 100;
  const a: Scripted = waitingWith(large);
  const padding: u8[] = filler(toI32(200));
  a.wire.headersPart(ONE, padding, ZERO, toI32(60), ZERO);
  a.wire.continuation(ONE, padding, ZERO, toI32(40), ZERO);
  t.eqStr("a header block at its limit is still read", a.outcome(), " | ");
  a.wire.continuation(ONE, padding, ZERO, ONE, ZERO);
  connectionCase(t, "a header block past maxHeaderBlock", a, 11);
  t.ok("which the connection says", a.conn.headersTooLarge && !a.conn.headersTooManyFrames);
  const b: Scripted = waiting();
  b.wire.headersPart(ONE, padding, ZERO, ZERO, ZERO);
  for (let k: i32 = ZERO; k < 63; k++) {
    frame(b, ZERO, H2_FRAME_CONTINUATION, ZERO, ONE, "");
  }
  t.eqStr("sixty-four frames of a header block are read", b.outcome(), " | ");
  frame(b, ZERO, H2_FRAME_CONTINUATION, ZERO, ONE, "");
  connectionCase(t, "the sixty-fifth is not", b, 11);
  t.ok("nor is it called too large", b.conn.headersTooManyFrames && !b.conn.headersTooLarge);

  // One frame more for each 1024 bytes that came, however large a block may be.
  const roomy: Http2ClientConfig = new Http2ClientConfig();
  roomy.maxHeaderBlock = 4194304;
  const many: Scripted = waitingWith(roomy);
  many.wire.headersPart(ONE, filler(toI32(2048)), ZERO, toI32(2048), ZERO);
  for (let k: i32 = ZERO; k < 65; k++) {
    frame(many, ZERO, H2_FRAME_CONTINUATION, ZERO, ONE, "");
  }
  t.eqStr("a block of 2048 bytes is read in sixty-six frames", many.outcome(), " | ");
  frame(many, ZERO, H2_FRAME_CONTINUATION, ZERO, ONE, "");
  connectionCase(t, "and not in sixty-seven, whatever maxHeaderBlock is", many, 11);

  // A list larger than announced costs its stream only, and the table stays in step.
  const list: Http2ClientConfig = new Http2ClientConfig();
  list.maxHeaderListSize = 100;
  const c: Scripted = waitingWith(list);
  c.wire.headers(ONE, [":status", "200", "x", textAt(filler(toI32(200)), ZERO, toI32(200))], ZERO);
  streamCase(t, "a header list past maxHeaderListSize", c, "", 11);
  const step: Scripted = waitingWith(list);
  step.get();
  step.indexed(ONE, [":status", "200", "x", textAt(filler(toI32(200)), ZERO, toI32(200)), "x-late", "a"], ZERO);
  step.indexed(toI32(3), [":status", "200", "x-late", "a"], ZERO);
  t.eqStr("and the next block may name a field that came after the limit", step.outcome(), "reset 1 11 rule; response 3 200 | RST_STREAM 1 11");
  t.eqStr("which has its value", step.field("x-late"), "a");

  // A field of about 4 KB copied out of the table and back in by two octets.
  const bomb: Scripted = waiting();
  const copies: u8[] = fromHex("88407fef1d");
  for (let k: i32 = ZERO; k < 3950; k++) {
    copies.push(toU8(120));
  }
  copies.push(toU8(0));
  for (let k: i32 = ZERO; k < 10; k++) {
    copies.push(toU8(126));
    copies.push(toU8(0));
  }
  bomb.wire.headersPart(ONE, copies, ZERO, toI32(copies.length), H2_FLAG_END_HEADERS);
  connectionCase(t, "a header block that copies its table over and over", bomb, 11);
  t.ok("whose list would be too large", bomb.conn.headersTooLarge);
  const ample: Http2ClientConfig = new Http2ClientConfig();
  // The list is 43802 octets, and the table copies 82950: nearly twice it, the most a list within the limit can cost.
  ample.maxHeaderListSize = 44000;
  const kept: Scripted = waitingWith(ample);
  kept.wire.headersPart(ONE, copies, ZERO, toI32(copies.length), H2_FLAG_END_HEADERS);
  t.eqStr("the same block is read where maxHeaderListSize has room for its list", kept.outcome(), "response 1 200 | ");

  // A PING flood from a server that does not read stops being read.
  const tight: Http2ClientConfig = new Http2ClientConfig();
  tight.outputSize = 1024;
  const d: Scripted = waitingWith(tight);
  d.reading = false;
  for (let k: i32 = ZERO; k < 5000; k++) {
    d.wire.ping("0102030405060708");
  }
  const flood: u8[] = d.wire.take();
  let taken: i32 = 0;
  for (let k: i32 = ZERO; k < 20; k++) {
    taken = taken + d.conn.feed(flood, taken, toI32(flood.length) - taken);
    d.run();
  }
  t.ok("a PING flood nobody reads the answers of stops being read", taken < toI32(flood.length));
  t.ok("and is no error", !d.failed);
  d.takeFrames();
  d.run();
  t.ok("and goes on once they are read", d.conn.feed(flood, taken, toI32(flood.length) - taken) > 0);
  d.run();
  d.conn.consume(d.conn.outputEnd - d.conn.outputStart);
  d.conn.timeOut(toI64(0));
  t.eqStr("and has room for its GOAWAY after them", d.takeFrames(), "GOAWAY 0 0");
  // An answer is 17 bytes, so these sizes leave every remainder there is.
  let ends: boolean = true;
  for (let k: i32 = ZERO; k < 17; k++) {
    ends = floodEnds(toI32(1024) + k) && ends;
  }
  t.ok("or behind them, unread", ends);

  // The reset budget, spent by the server's resets and by this end's.
  const budget: Http2ClientConfig = new Http2ClientConfig();
  budget.resetBudget = 2;
  const e: Scripted = waitingWith(budget);
  e.get();
  e.get();
  e.wire.rst(ONE, H2_CANCEL);
  e.wire.data(toI32(3), "x", ZERO);
  t.eqStr("resets within the budget", e.outcome(), "reset 1 8 peer; reset 3 1 rule | RST_STREAM 3 1");
  e.wire.rst(toI32(5), H2_CANCEL);
  connectionCase(t, "a reset past the budget", e, 11);
  const f: Scripted = waitingWith(budget);
  for (let k: i32 = ZERO; k < 6; k++) {
    f.wire.rst(f.conn.lastOpened, H2_CANCEL);
    f.get();
    f.wire.headers(f.conn.lastOpened, [":status", "200"], H2_FLAG_END_STREAM);
    f.send();
    f.get();
  }
  t.ok("a response that completes gives one back", !f.failed);
  const g: Scripted = waitingWith(budget);
  g.wire.headers(ONE, [":status", "200"], H2_FLAG_END_STREAM);
  for (let k: i32 = ZERO; k < 3; k++) {
    g.wire.data(ONE, "x", ZERO);
  }
  t.eqStr("DATA on a closed stream spends it too", g.outcome(), "response 1 200 end; error 11 | RST_STREAM 1 5; RST_STREAM 1 5; RST_STREAM 1 5; GOAWAY 0 11");
  const h: Scripted = waitingWith(budget);
  for (let k: i32 = ZERO; k < 5; k++) {
    h.conn.reset(h.conn.lastOpened, H2_CANCEL);
    h.get();
  }
  t.eqStr("the program's own resets do not", h.outcome(), " | ");

  // Responses that end before their requests, reset with NO_ERROR as §8.1 has a server do.
  const none: Http2ClientConfig = new Http2ClientConfig();
  none.resetBudget = 0;
  const i: Scripted = new Scripted(none);
  i.open();
  for (let k: i32 = ZERO; k < 5; k++) {
    const id: i32 = i.request(getOf("/"), false);
    i.wire.headers(id, [":status", "200"], H2_FLAG_END_STREAM);
    i.wire.rst(id, H2_NO_ERROR);
    i.send();
  }
  t.ok("nor does a NO_ERROR after a whole response", !i.failed);
  t.eqI32("which frees the stream", i.conn.active, ZERO);

  // A server that never acknowledges the SETTINGS.
  const late: Http2ClientConfig = new Http2ClientConfig();
  late.settingsTimeout = 50;
  const j: Scripted = new Scripted(late);
  j.conn.begin(toI64(0));
  j.conn.start();
  const ids: i32[] = [];
  const values: i64[] = [];
  j.wire.settings(ids, values);
  j.outcome();
  t.ok("SETTINGS not acknowledged in time", j.conn.expired(toI64(51) * MS));
  j.conn.timeOut(toI64(51) * MS);
  t.eqStr("are SETTINGS_TIMEOUT", j.outcome(), "error 4 | GOAWAY 0 4");
};

/** What the client's own settings change once the server has acknowledged them. */
const tableChecks = (t: Suite): void => {
  // A size update to 8,192, which RFC 7541 §4.2 allows an encoder only up to the limit in force.
  const big: Http2ClientConfig = new Http2ClientConfig();
  big.headerTableSize = 8192;
  const a: Scripted = waitingWith(big);
  a.wire.settingsAck();
  frame(a, toI32(4), H2_FRAME_HEADERS, H2_FLAG_END_HEADERS, ONE, "3fe13f88");
  t.eqStr("the client's own table size is in force once acknowledged", a.outcome(), "response 1 200 | ");
  const b: Scripted = waiting();
  frame(b, toI32(4), H2_FRAME_HEADERS, H2_FLAG_END_HEADERS, ONE, "3fe13f88");
  connectionCase(t, "and a size over it is refused", b, 9);
};

/** Frames that come for a stream after it is over, by who ended it. */
const lateChecks = (t: Suite): void => {
  const a: Scripted = waiting();
  a.wire.data(ONE, "x", ZERO);
  a.wire.data(ONE, "y", ZERO);
  a.wire.headers(ONE, [":status", "200"], H2_FLAG_END_STREAM);
  streamCase(t, "frames that crossed the RST_STREAM of a stream error are dropped", a, "", 1);
  const b: Scripted = waiting();
  b.wire.rst(ONE, H2_CANCEL);
  b.wire.data(ONE, "x", ZERO);
  t.eqStr("DATA after the server's own RST_STREAM", b.outcome(), "reset 1 8 peer | RST_STREAM 1 5");
  const c: Scripted = waiting();
  c.wire.rst(ONE, H2_CANCEL);
  c.wire.headers(ONE, [":status", "200"], ZERO);
  t.eqStr("and HEADERS after it", c.outcome(), "reset 1 8 peer; error 5 | GOAWAY 0 5");

  const one: Http2ClientConfig = new Http2ClientConfig();
  one.maxConcurrentStreams = 1;
  const d: Scripted = waitingWith(one);
  d.wire.headers(ONE, [":status", "200"], H2_FLAG_END_STREAM);
  d.outcome();
  for (let k: i32 = ZERO; k < 16; k++) {
    d.wire.headers(d.get(), [":status", "200"], H2_FLAG_END_STREAM);
    d.outcome();
  }
  d.wire.data(ONE, "x", ZERO);
  t.eqStr("a stream that closed sixteen closes ago is still known", d.outcome(), " | RST_STREAM 1 5");
  d.wire.headers(d.get(), [":status", "200"], H2_FLAG_END_STREAM);
  d.outcome();
  d.wire.data(ONE, "x", ZERO);
  d.wire.headers(ONE, [":status", "200"], ZERO);
  t.eqStr("and one more close forgets it, its frames dropped", d.outcome(), " | ");
};

/** Checks that `config` is refused for its cap `name`, and what its connection answers. */
const configCase = (t: Suite, name: string, config: Http2ClientConfig): void => {
  t.eqStr(`${name} out of range is named`, config.outOfRange(), name);
  const c: Http2ClientConnection = new Http2ClientConnection(config);
  c.start();
  t.ok(`and its connection has failed, with nothing to send`, c.isDone() && c.next() === H2_CLIENT_ERROR);
  t.eqI64("as an INTERNAL_ERROR", c.errorCode, toI64(H2_INTERNAL_ERROR));
  t.eqI32("and it opens nothing", c.request(namesOf(getOf("/")), valuesOf(getOf("/")), true), H2_CLIENT_CLOSED);
};

/** The caps at the ends of their ranges, which `configCase` steps over by one. */
const rangeChecks = (t: Suite): void => {
  const none: Http2ClientConfig = new Http2ClientConfig();
  none.maxConcurrentStreams = 0;
  t.eqStr("a client of no streams is out of range", none.outOfRange(), "maxConcurrentStreams");
  const wide: Http2ClientConfig = new Http2ClientConfig();
  wide.maxFrameSize = 16777216;
  t.eqStr("and a frame size past 2^24 - 1", wide.outOfRange(), "maxFrameSize");
  const low: Http2ClientConfig = new Http2ClientConfig();
  low.maxConcurrentStreams = 1;
  low.initialWindow = 1;
  low.connectionWindowSize = 65535;
  low.maxFrameSize = 16384;
  low.maxHeaderListSize = 0;
  low.headerTableSize = 0;
  low.maxHeaderBlock = 1;
  low.outputSize = 1024;
  low.resetBudget = 0;
  low.settingsTimeout = 1;
  low.idleTimeout = 1;
  t.eqStr("every cap at its lowest is in range", low.outOfRange(), "");
  const high: Http2ClientConfig = new Http2ClientConfig();
  high.maxConcurrentStreams = 65536;
  high.maxFrameSize = 16777215;
  t.eqStr("and the two that have a highest at it", high.outOfRange(), "");
};

/** A client with an output of 1,024 bytes and ninety streams, reset until one has to wait. */
const resetUntilFull = (): Scripted => {
  const tight: Http2ClientConfig = new Http2ClientConfig();
  tight.outputSize = 1024;
  const c: Scripted = new Scripted(tight);
  c.open();
  for (let k: i32 = ZERO; k < 90; k++) {
    c.get();
  }
  let id: i32 = 1;
  while (id < 179 && c.conn.reset(id, H2_CANCEL) === ZERO) {
    id = id + 2;
  }
  return c;
};

/** The mistakes that are the program's: a code, never a panic. */
const misuseChecks = (t: Suite): void => {
  const streams: Http2ClientConfig = new Http2ClientConfig();
  t.eqStr("the defaults are in range", streams.outOfRange(), "");
  streams.maxConcurrentStreams = 65537;
  configCase(t, "maxConcurrentStreams", streams);
  const window: Http2ClientConfig = new Http2ClientConfig();
  window.initialWindow = 0;
  configCase(t, "initialWindow", window);
  const connection: Http2ClientConfig = new Http2ClientConfig();
  connection.connectionWindowSize = 65534;
  configCase(t, "connectionWindowSize", connection);
  const frames: Http2ClientConfig = new Http2ClientConfig();
  frames.maxFrameSize = 16383;
  configCase(t, "maxFrameSize", frames);
  const list: Http2ClientConfig = new Http2ClientConfig();
  list.maxHeaderListSize = -1;
  configCase(t, "maxHeaderListSize", list);
  const table: Http2ClientConfig = new Http2ClientConfig();
  table.headerTableSize = -1;
  configCase(t, "headerTableSize", table);
  const block: Http2ClientConfig = new Http2ClientConfig();
  block.maxHeaderBlock = 0;
  configCase(t, "maxHeaderBlock", block);
  const output: Http2ClientConfig = new Http2ClientConfig();
  output.outputSize = 1023;
  configCase(t, "outputSize", output);
  const budget: Http2ClientConfig = new Http2ClientConfig();
  budget.resetBudget = -1;
  configCase(t, "resetBudget", budget);
  const settings: Http2ClientConfig = new Http2ClientConfig();
  settings.settingsTimeout = 0;
  configCase(t, "settingsTimeout", settings);
  const idle: Http2ClientConfig = new Http2ClientConfig();
  idle.idleTimeout = 0;
  configCase(t, "idleTimeout", idle);

  const c: Scripted = waiting();
  const id: i32 = c.request(postOf("/", toI32(5)), false);
  c.takeFrames();
  const ten: u8[] = filler(toI32(10));
  t.eqI32("bytes to read past the end of their buffer", c.conn.feed(ten, toI32(5), toI32(6)), H2_CLIENT_INVALID);
  t.eqI32("before its start", c.conn.feed(ten, toI32(-1), ONE), H2_CLIENT_INVALID);
  t.eqI32("or fewer than none", c.conn.feed(ten, ONE, toI32(-1)), H2_CLIENT_INVALID);
  t.eqI32("a body past the end of its buffer", c.conn.writeData(id, ten, toI32(5), toI32(6), true), H2_CLIENT_INVALID);
  t.ok("and nothing was read or written", !c.conn.wantsWrite() && alive(c));

  // With the output full, a reset and a GOAWAY wait as a request does.
  const d: Scripted = resetUntilFull();
  t.eqI32("a reset with no room for its frame waits", d.conn.reset(toI32(179), H2_CANCEL), H2_CLIENT_AGAIN);
  t.eqI32("as a GOAWAY does", d.conn.goaway(H2_NO_ERROR), H2_CLIENT_AGAIN);
  d.takeFrames();
  t.eqI32("and goes once the output has drained", d.conn.goaway(H2_NO_ERROR), ZERO);
  t.eqStr("last of all", d.takeFrames(), "GOAWAY 0 0");
  const e: Scripted = resetUntilFull();
  e.conn.timeOut(toI64(0));
  t.ok("resets nobody reads leave room for the GOAWAY of a deadline", e.takeFrames().endsWith("; GOAWAY 0 0"));
};

/** What a connection answers once it has failed, and once it is going away. */
const endedChecks = (t: Suite): void => {
  const a: Scripted = waiting();
  const id: i32 = a.request(postOf("/", toI32(5)), false);
  a.takeFrames();
  a.wire.data(toI32(2), "x", ZERO);
  a.reading = false;
  a.send();
  t.ok("a failed connection is not done while its GOAWAY waits", !a.conn.isDone() && a.conn.wantsWrite());
  t.eqStr("which names the error of a DATA on an even stream", a.outcome(), "error 1 | GOAWAY 0 1");
  t.ok("and is once it went, open streams or not", a.conn.isDone());
  const more: u8[] = filler(toI32(40000));
  t.eqI32("it takes more than its input buffer holds", a.conn.feed(more, ZERO, toI32(40000)), toI32(40000));
  a.conn.timeOut(toI64(0));
  t.eqStr("a deadline adds no second GOAWAY", a.takeFrames(), "");
  t.eqI32("no body goes on an open stream", a.conn.writeData(id, more, ZERO, ONE, false), H2_CLIENT_CLOSED);
  t.eqI32("nor a trailer", a.conn.writeTrailers(id, namesOf(["x", "y"]), valuesOf(["x", "y"])), H2_CLIENT_CLOSED);
  t.eqI32("nor a reset", a.conn.reset(id, H2_CANCEL), H2_CLIENT_CLOSED);
  t.eqStr("and none of them wrote", a.takeFrames(), "");

  const b: Scripted = waiting();
  t.eqI32("the program ends the connection", b.conn.goaway(H2_NO_ERROR), ZERO);
  b.takeFrames();
  t.ok("which is not done with a stream open", !b.conn.isDone());
  b.wire.headers(ONE, [":status", "200"], H2_FLAG_END_STREAM);
  b.outcome();
  t.ok("and is after its response", b.conn.isDone());

  const c: Scripted = waiting();
  t.eqI32("stream 0 takes no body", c.conn.writeData(ZERO, more, ZERO, ONE, false), H2_CLIENT_CLOSED);
  t.eqI32("and no reset", c.conn.reset(ZERO, H2_CANCEL), H2_CLIENT_CLOSED);
  t.ok("and the connection goes on", alive(c));
};

/** What moves a window or the stream limit without opening anything. */
const quietChecks = (t: Suite): void => {
  const body: u8[] = filler(toI32(100));
  const a: Scripted = new Scripted(new Http2ClientConfig());
  a.open();
  a.wire.settings([H2_SETTINGS_INITIAL_WINDOW_SIZE, H2_SETTINGS_MAX_CONCURRENT_STREAMS], [toI64(100), toI64(1)]);
  a.outcome();
  a.request(postOf("/", toI32(500)), false);
  a.conn.writeData(ONE, body, ZERO, toI32(100), false);
  t.eqI32("a spent window blocks its stream", a.conn.writeData(ONE, body, ZERO, ONE, false), H2_CLIENT_AGAIN);
  t.eqI32("and the limit a second request", a.request(getOf("/"), true), H2_CLIENT_AGAIN);
  a.takeFrames();
  a.wire.settings([H2_SETTINGS_MAX_CONCURRENT_STREAMS], [toI64(1)]);
  t.eqStr("the same limit again opens nothing", a.outcome(), " | SETTINGS ack");
  a.wire.settings([H2_SETTINGS_INITIAL_WINDOW_SIZE], [toI64(20)]);
  a.outcome();
  a.wire.settings([H2_SETTINGS_INITIAL_WINDOW_SIZE], [toI64(90)]);
  t.eqStr("nor does a window raised to less than was sent", a.outcome(), " | SETTINGS ack");
  a.conn.reset(ONE, H2_CANCEL);
  a.takeFrames();
  a.wire.settings([H2_SETTINGS_MAX_CONCURRENT_STREAMS], [toI64(1)]);
  t.eqStr("a SETTINGS after its reset says there is room for the second request", a.outcome(), "window 0 | SETTINGS ack");
  a.wire.settings([H2_SETTINGS_INITIAL_WINDOW_SIZE], [toI64(5000)]);
  t.eqStr("nor one raised after the blocked stream has gone", a.outcome(), " | SETTINGS ack");

  // A stream that closed with a window near 2^31 - 1: the slot it leaves is no open stream.
  const b: Scripted = waiting();
  b.wire.windowUpdate(ONE, toI32(2147418112));
  b.wire.headers(ONE, [":status", "200"], H2_FLAG_END_STREAM);
  b.outcome();
  b.wire.settings([H2_SETTINGS_INITIAL_WINDOW_SIZE], [toI64(65536)]);
  t.eqStr("a closed stream's window cannot overflow", b.outcome(), " | SETTINGS ack");

  // A header table size from the server is answered by a size update at the start of the next block (RFC 7541 §4.2).
  const c: Scripted = waiting();
  c.wire.settings([H2_SETTINGS_HEADER_TABLE_SIZE], [toI64(0)]);
  c.outcome();
  c.request(getOf("/"), true);
  const at: i32 = c.conn.outputStart + H2_FRAME_HEADER_SIZE;
  t.eqStr("a header table of 0 is a size update of 0", toHex([c.conn.output[at]]), "20");
};

/** Which resets the budget counts, one at a time against a budget of none. */
const chargeChecks = (t: Suite): void => {
  const none: Http2ClientConfig = new Http2ClientConfig();
  none.resetBudget = 0;
  const a: Scripted = waitingWith(none);
  a.wire.rst(ONE, H2_NO_ERROR);
  t.eqStr("a NO_ERROR before the response ended is counted", a.outcome(), "error 11 | GOAWAY 0 11");
  const b: Scripted = new Scripted(none);
  b.open();
  b.request(postOf("/", toI32(5)), false);
  b.takeFrames();
  b.wire.headers(ONE, [":status", "200"], H2_FLAG_END_STREAM);
  b.wire.rst(ONE, H2_CANCEL);
  t.eqStr("so is another code after it", b.outcome(), "response 1 200 end; error 11 | GOAWAY 0 11");
  const c: Scripted = waitingWith(none);
  c.wire.data(ONE, "x", ZERO);
  t.eqStr("and a stream error, which then ends the connection", c.outcome(), "error 11 | RST_STREAM 1 1; GOAWAY 0 11");
};

/** The ends of a request that has been written, or has no room to end in. */
const endingChecks = (t: Suite): void => {
  const none: u8[] = [];
  const a: Scripted = waiting();
  const id: i32 = a.request(postOf("/", toI32(5)), false);
  a.takeFrames();
  t.eqI32("an empty write that ends nothing", a.conn.writeData(id, none, ZERO, ZERO, false), ZERO);
  t.eqStr("is no frame", a.takeFrames(), "");
  t.eqI32("trailers end a request", a.conn.writeTrailers(id, namesOf(["x", "y"]), valuesOf(["x", "y"])), ZERO);
  t.eqI32("once", a.conn.writeTrailers(id, namesOf(["x", "y"]), valuesOf(["x", "y"])), H2_CLIENT_CLOSED);

  const tight: Http2ClientConfig = new Http2ClientConfig();
  tight.outputSize = 1024;
  const b: Scripted = new Scripted(tight);
  b.open();
  b.request(postOf("/", toI32(5000)), false);
  const body: u8[] = filler(toI32(2000));
  let wrote: i32 = ONE;
  while (wrote > 0) {
    wrote = b.conn.writeData(ONE, body, ZERO, toI32(2000), false);
  }
  t.eqI32("an empty write waits for room to end the request in", b.conn.writeData(ONE, none, ZERO, ZERO, true), H2_CLIENT_AGAIN);
  b.takeFrames();
  t.eqI32("and goes once there is", b.conn.writeData(ONE, none, ZERO, ZERO, true), ZERO);
  t.eqStr("as an empty DATA", b.takeFrames(), "DATA 1 0 \"\" end");

  const c: Scripted = new Scripted(new Http2ClientConfig());
  c.open();
  c.request([":method", "CONNECT", ":authority", "a:1"], false);
  c.takeFrames();
  c.wire.headers(ONE, [":status", "404", "content-length", "5"], ZERO);
  c.wire.data(ONE, "no", H2_FLAG_END_STREAM);
  streamCase(t, "a refused CONNECT has a body with a length", c, "response 1 404; ", 1);

  const e: Scripted = new Scripted(new Http2ClientConfig());
  e.open();
  e.request([":method", "CONNECT", ":authority", "a:1"], false);
  e.takeFrames();
  t.eqI32("a CONNECT takes no trailers", e.conn.writeTrailers(ONE, namesOf(["x", "y"]), valuesOf(["x", "y"])), H2_CLIENT_INVALID);
  t.eqStr("and none were sent", e.takeFrames(), "");
  e.wire.headers(ONE, [":status", "200"], ZERO);
  e.wire.headers(ONE, ["x", "y"], H2_FLAG_END_STREAM);
  streamCase(t, "nor does a tunnel carry the server's", e, "response 1 200; ", 1);
  e.request([":method", "CONNECT", ":authority", "a:1"], false);
  e.takeFrames();
  e.wire.headers(toI32(3), [":status", "404"], ZERO);
  e.wire.headers(toI32(3), ["x", "y"], H2_FLAG_END_STREAM);
  t.eqStr("but a refused CONNECT may end in trailers", e.outcome(), "response 3 404; trailers 3 1 | ");

  const f: Scripted = answered();
  f.wire.headers(ONE, ["te", "trailers"], H2_FLAG_END_STREAM);
  streamCase(t, "a te field in trailers", f, "", 1);

  const g: Scripted = waiting();
  g.get();
  g.wire.goaway(ZERO, H2_NO_ERROR);
  const bytes: u8[] = g.wire.take();
  g.conn.feed(bytes, ZERO, toI32(bytes.length));
  t.eqI32("a GOAWAY that leaves two requests out", g.conn.next(), H2_CLIENT_GOAWAY);
  t.eqI32("and the program ending the connection before it hears of them", g.conn.goaway(H2_INTERNAL_ERROR), ZERO);
  t.eqI32("has only the error to answer", g.conn.next(), H2_CLIENT_ERROR);

  const d: Scripted = waiting();
  d.wire.continuation(ONE, fromHex("88"), ZERO, ONE, ZERO);
  connectionCase(t, "a CONTINUATION of no block, itself unfinished", d, 1);
};

/** Runs every case. */
export const http2ClientErrorChecks = (): i32 => {
  const t: Suite = new Suite("http2 client refusals");
  openingChecks(t);
  frameChecks(t);
  layoutChecks(t);
  blockChecks(t);
  responseChecks(t);
  dataChecks(t);
  windowChecks(t);
  settingsChecks(t);
  resetChecks(t);
  boundChecks(t);
  tableChecks(t);
  lateChecks(t);
  rangeChecks(t);
  misuseChecks(t);
  endedChecks(t);
  quietChecks(t);
  chargeChecks(t);
  endingChecks(t);
  return t.done();
};
