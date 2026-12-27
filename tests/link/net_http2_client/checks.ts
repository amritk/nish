// The cases of the `nish/net/http2-client` test: what the client writes and
// what it answers when nothing goes wrong. The first half reads the exact
// frames against a scripted server; the second half drives the client against
// the `nish/net/http2` server connection, both in memory: a body larger than
// every window, trailers, a hundred streams at once, a reset and a GOAWAY.
import { Suite } from "nish/testing";
import {
  H2_AGAIN,
  H2_DATA,
  H2_NEED_MORE,
  H2_REQUEST,
  H2_RESET,
  H2_TRAILERS,
  Http2Config,
} from "nish/net/http2";
import {
  H2_CLIENT_AGAIN,
  H2_CLIENT_CLOSED,
  H2_CLIENT_DATA,
  H2_CLIENT_ERROR,
  H2_CLIENT_GOAWAY,
  H2_CLIENT_INVALID,
  H2_CLIENT_NEED_MORE,
  H2_CLIENT_RESET,
  H2_CLIENT_RESPONSE,
  H2_CLIENT_TRAILERS,
  Http2ClientConfig,
  Http2ClientConnection,
} from "nish/net/http2-client";
import {
  H2_CANCEL,
  H2_FLAG_END_HEADERS,
  H2_FLAG_END_STREAM,
  H2_INTERNAL_ERROR,
  H2_NO_ERROR,
  H2_REFUSED_STREAM,
  H2_SETTINGS_HEADER_TABLE_SIZE,
  H2_SETTINGS_INITIAL_WINDOW_SIZE,
  H2_SETTINGS_MAX_CONCURRENT_STREAMS,
  H2_SETTINGS_MAX_FRAME_SIZE,
} from "nish/net/http2-frame";
import { httpFieldBytes } from "nish/net/http-fields";
import { toHex } from "../crypto_x509/hex";
import { ZERO, filler, getOf, namesOf, postOf, textAt, valuesOf } from "../net_http2/peer";
import { PREFACE_LENGTH, Pair, Scripted } from "./peer";

const MS: i64 = 1000000;

/** An open client with the default limits. */
const fresh = (): Scripted => {
  const c: Scripted = new Scripted(new Http2ClientConfig());
  c.open();
  return c;
};

/** The server's SETTINGS of one parameter, acknowledged by nobody yet. */
const setting = (c: Scripted, id: i32, value: i64): void => {
  c.wire.settings([id], [value]);
};

/** `request` answered as a code: 0 for any stream. */
const codeOf = (id: i32): i32 => (id < 0 ? id : ZERO);

const openingChecks = (t: Suite): void => {
  const c: Scripted = new Scripted(new Http2ClientConfig());
  t.ok("nothing is owed before start", !c.conn.wantsWrite());
  c.conn.start();
  t.ok("start has bytes to write", c.conn.wantsWrite());
  c.drain();
  t.eqStr("the preface comes first", textAt(c.preface, ZERO, PREFACE_LENGTH), "PRI * HTTP/2.0\r\n\r\nSM\r\n\r\n");
  t.eqStr("then the settings, push off, and the connection window", c.takeFrames(), "SETTINGS 1=4096,2=0,4=65535,5=16384,6=16384; WINDOW_UPDATE 0 983041");
  c.conn.start();
  t.eqStr("a second start writes nothing", c.takeFrames(), "");

  const small: Http2ClientConfig = new Http2ClientConfig();
  small.connectionWindowSize = 65535;
  small.initialWindow = 1000;
  small.maxFrameSize = 20000;
  small.maxHeaderListSize = 500;
  small.headerTableSize = 0;
  const d: Scripted = new Scripted(small);
  d.conn.start();
  t.eqStr("the settings are the configuration's, and a default window needs no update", d.takeFrames(), "SETTINGS 1=0,2=0,4=1000,5=20000,6=500");

  const early: Scripted = new Scripted(new Http2ClientConfig());
  early.conn.start();
  t.eqI32("a request may go before the server speaks", early.request(getOf("/"), true), toI32(1));
};

const requestChecks = (t: Suite): void => {
  const c: Scripted = fresh();
  t.eqI32("the first request is stream 1", c.request(getOf("/"), true), toI32(1));
  t.eqStr("a GET is one HEADERS that ends the stream", c.takeFrames(), "HEADERS 1 end :method=GET :scheme=https :path=/ :authority=example.com");
  t.eqI32("the second is stream 3", c.request(postOf("/up", toI32(5)), false), toI32(3));
  t.eqI32("two streams are active", c.conn.active, toI32(2));
  c.takeFrames();
  t.eqI32("a body is taken whole", c.conn.writeData(toI32(3), filler(toI32(5)), ZERO, toI32(5), true), toI32(5));
  t.eqStr("and ends the stream", c.takeFrames(), "DATA 3 5 \"xxxxx\" end");
  t.eqI32("a stream that ended takes no more", c.conn.writeData(toI32(3), filler(toI32(1)), ZERO, toI32(1), true), H2_CLIENT_CLOSED);
  t.eqI32("nor trailers", c.conn.writeTrailers(toI32(3), namesOf(["a", "b"]), valuesOf(["a", "b"])), H2_CLIENT_CLOSED);
  t.eqI32("a stream never opened takes no data", c.conn.writeData(toI32(9), filler(toI32(1)), ZERO, toI32(1), true), H2_CLIENT_CLOSED);

  c.request(getOf("/"), false);
  c.takeFrames();
  t.eqI32("an empty write that ends the stream", c.conn.writeData(toI32(5), filler(ZERO), ZERO, ZERO, true), ZERO);
  t.eqStr("is one empty DATA", c.takeFrames(), "DATA 5 0 \"\" end");

  c.request(getOf("/"), false);
  c.takeFrames();
  t.eqI32("trailers after a body", c.conn.writeTrailers(toI32(7), namesOf(["x-sum", "1"]), valuesOf(["x-sum", "1"])), ZERO);
  t.eqStr("end the stream", c.takeFrames(), "HEADERS 7 end x-sum=1");

  c.request(getOf("/"), false);
  c.takeFrames();
  t.eqI32("trailers with a pseudo-header are refused", c.conn.writeTrailers(toI32(9), namesOf([":path", "/"]), valuesOf([":path", "/"])), H2_CLIENT_INVALID);
  t.eqStr("and nothing is written", c.takeFrames(), "");

  c.request([":method", "GET", ":scheme", "https", ":path", "/", ":authority", "a", "authorization", "s"], true);
  t.eqStr("a credential is never indexed", c.takeFrames(), "HEADERS 11 end :method=GET :scheme=https :path=/ :authority=a authorization=s (never indexed)");
};

const invalidChecks = (t: Suite): void => {
  const c: Scripted = fresh();
  t.eqI32("no pseudo-headers", c.request(["a", "b"], true), H2_CLIENT_INVALID);
  t.eqI32("a name in upper case", c.request([":method", "GET", ":scheme", "https", ":path", "/", ":authority", "a", "Accept", "b"], true), H2_CLIENT_INVALID);
  t.eqI32("a line break in a value", c.request([":method", "GET", ":scheme", "https", ":path", "/", ":authority", "a", "x", "a\r\nb: c"], true), H2_CLIENT_INVALID);
  t.eqI32("a connection field", c.request([":method", "GET", ":scheme", "https", ":path", "/", ":authority", "a", "connection", "close"], true), H2_CLIENT_INVALID);
  t.eqI32("a second date", c.request([":method", "GET", ":scheme", "https", ":path", "/", ":authority", "a", "date", "a", "date", "a"], true), H2_CLIENT_INVALID);
  t.eqI32("more names than values", c.conn.request(namesOf(getOf("/")), valuesOf(["a", "b"]), true), H2_CLIENT_INVALID);
  t.eqStr("none of them wrote a frame", c.takeFrames(), "");
  t.eqI32("or used up a stream id", c.get(), toI32(1));

  const config: Http2ClientConfig = new Http2ClientConfig();
  config.outputSize = 1024;
  const d: Scripted = new Scripted(config);
  d.open();
  const long: string = textAt(filler(toI32(3000)), ZERO, toI32(3000));
  t.eqI32("a head no output buffer could hold", d.request([":method", "GET", ":scheme", "https", ":path", "/", ":authority", "a", "x", long], true), H2_CLIENT_INVALID);
  const half: string = textAt(filler(toI32(500)), ZERO, toI32(500));
  const pairs: string[] = [":method", "GET", ":scheme", "https", ":path", "/", ":authority", "a", "x", half];
  t.eqI32("one that fits", d.request(pairs, true), toI32(1));
  t.eqI32("one that fits only once the first is written", d.request(pairs, true), H2_CLIENT_AGAIN);
  d.takeFrames();
  t.eqI32("goes then, with the next id", d.request(pairs, true), toI32(3));
};

const continuationChecks = (t: Suite): void => {
  const c: Scripted = fresh();
  const long: string = textAt(filler(toI32(40000)), ZERO, toI32(40000));
  t.eqI32("a head larger than a frame is sent", c.request([":method", "GET", ":scheme", "https", ":path", "/", ":authority", "a", "x", long], true), toI32(1));
  t.eqStr("as HEADERS and CONTINUATION", c.takeFrames(), "(fragment 1); (fragment 1); HEADERS 1 end +2 :method=GET :scheme=https :path=/ :authority=a x=(40000 bytes)");
};

const responseChecks = (t: Suite): void => {
  const c: Scripted = fresh();
  c.get();
  c.wire.headers(toI32(1), [":status", "103", "link", "a"], ZERO);
  c.wire.headers(toI32(1), [":status", "200", "content-length", "5"], ZERO);
  c.wire.data(toI32(1), "he", ZERO);
  c.wire.data(toI32(1), "", ZERO);
  c.wire.data(toI32(1), "llo", ZERO);
  c.wire.headers(toI32(1), ["x-sum", "1"], H2_FLAG_END_STREAM);
  t.eqStr("a whole response, an interim one first", c.outcome(), "response 1 103; response 1 200; data 1 \"he\"; data 1 \"llo\"; trailers 1 1 | ");
  t.eqI32("ends the stream", c.conn.active, ZERO);

  c.get();
  c.wire.headers(toI32(3), [":status", "404"], H2_FLAG_END_STREAM);
  t.eqStr("a response with no body", c.outcome(), "response 3 404 end | ");
  c.get();
  c.wire.headers(toI32(5), [":status", "200"], ZERO);
  c.wire.data(toI32(5), "hi", H2_FLAG_END_STREAM);
  t.eqStr("a response whose last DATA ends it", c.outcome(), "response 5 200; data 5 \"hi\" end | ");
  c.get();
  c.wire.headers(toI32(7), [":status", "200"], ZERO);
  c.wire.data(toI32(7), "", H2_FLAG_END_STREAM);
  t.eqStr("an empty DATA that ends it is an event", c.outcome(), "response 7 200; data 7 \"\" end | ");

  c.request([":method", "HEAD", ":scheme", "https", ":path", "/", ":authority", "a"], true);
  c.takeFrames();
  c.wire.headers(toI32(9), [":status", "200", "content-length", "5"], H2_FLAG_END_STREAM);
  t.eqStr("a HEAD keeps its content-length without a body", c.outcome(), "response 9 200 end | ");
  c.get();
  c.wire.headers(toI32(11), [":status", "304", "content-length", "5"], H2_FLAG_END_STREAM);
  t.eqStr("so does a 304", c.outcome(), "response 11 304 end | ");
  c.request([":method", "CONNECT", ":authority", "a:1"], false);
  c.takeFrames();
  c.wire.headers(toI32(13), [":status", "200", "content-length", "0"], ZERO);
  c.wire.data(toI32(13), "tunnel", ZERO);
  t.eqStr("a tunnel has no length", c.outcome(), "response 13 200; data 13 \"tunnel\" | ");

  const b: Scripted = fresh();
  b.get();
  b.wire.headers(toI32(1), [":status", "200", "content-length", "5"], ZERO);
  b.wire.data(toI32(1), "hello", H2_FLAG_END_STREAM);
  b.sendBy(toI32(1));
  t.eqStr("the same events a byte at a time", b.takeEvents(), "response 1 200; data 1 \"hello\" end");

  const early: Scripted = fresh();
  early.request(getOf("/"), false);
  early.takeFrames();
  early.wire.headers(toI32(1), [":status", "413"], H2_FLAG_END_STREAM);
  t.eqStr("a response may end before the request", early.outcome(), "response 1 413 end | ");
  t.eqI32("whose stream is still held", early.conn.active, toI32(1));
  t.eqI32("until the body ends", early.conn.writeData(toI32(1), filler(ZERO), ZERO, ZERO, true), ZERO);
  t.eqI32("and is then free", early.conn.active, ZERO);

  const split: Scripted = fresh();
  split.get();
  const block: u8[] = split.wire.block([":status", "200", "x", "y"]);
  const size: i32 = toI32(block.length);
  split.wire.headersPart(toI32(1), block, ZERO, toI32(1), H2_FLAG_END_STREAM);
  split.wire.headersPart(toI32(1), block, toI32(1), size - 1, H2_FLAG_END_HEADERS);
  t.eqStr("a HEADERS inside another's block is refused", split.outcome(), "error 1 | GOAWAY 0 1");
};

const controlChecks = (t: Suite): void => {
  const c: Scripted = fresh();
  c.wire.ping("0102030405060708");
  t.eqStr("a PING is answered", c.outcome(), " | PING ack 0102030405060708");
  c.wire.settings([H2_SETTINGS_MAX_FRAME_SIZE], [toI64(20000)]);
  t.eqStr("SETTINGS are acknowledged", c.outcome(), " | SETTINGS ack");
  c.request(getOf("/"), false);
  c.takeFrames();
  t.eqI32("a body of one larger frame", c.conn.writeData(toI32(1), filler(toI32(20000)), ZERO, toI32(20000), false), toI32(20000));
  t.eqStr("is sent as one", c.takeFrames(), "DATA 1 20000");
  c.wire.priority(toI32(1), toI32(3));
  t.eqStr("PRIORITY is read and ignored", c.outcome(), " | ");

  // A smaller header table is answered by a size update, which the server reads before the next request's fields.
  setting(c, H2_SETTINGS_HEADER_TABLE_SIZE, toI64(0));
  c.outcome();
  c.request(getOf("/"), true);
  t.eqStr("a request after a smaller header table still decodes", c.takeFrames(), "HEADERS 3 end :method=GET :scheme=https :path=/ :authority=example.com");
};

const windowChecks = (t: Suite): void => {
  // Room for a whole window of DATA, so that the window is what stops it.
  const roomy: Http2ClientConfig = new Http2ClientConfig();
  roomy.outputSize = 131072;
  const c: Scripted = new Scripted(roomy);
  c.open();
  c.request(getOf("/"), false);
  c.request(getOf("/"), false);
  c.takeFrames();
  const body: u8[] = filler(toI32(70000));
  t.eqI32("a body stops at the stream's window", c.conn.writeData(toI32(1), body, ZERO, toI32(70000), true), toI32(65535));
  t.eqStr("in frames of the server's size, none ending the stream", c.takeFrames(), "DATA 1 16384; DATA 1 16384; DATA 1 16384; DATA 1 16383");
  t.eqI32("then takes nothing", c.conn.writeData(toI32(1), body, ZERO, toI32(10), true), H2_CLIENT_AGAIN);
  t.eqI32("nor does another stream, the connection's window being spent", c.conn.writeData(toI32(3), body, ZERO, toI32(10), true), H2_CLIENT_AGAIN);
  c.wire.windowUpdate(ZERO, toI32(10));
  t.eqStr("the connection's window opening is an event", c.outcome(), "window 0 | ");
  t.eqI32("the stream that has one of its own goes", c.conn.writeData(toI32(3), body, ZERO, toI32(10), true), toI32(10));
  c.takeFrames();
  c.wire.windowUpdate(ZERO, toI32(100));
  c.wire.windowUpdate(toI32(1), toI32(20));
  t.eqStr("the stream's window opening is an event", c.outcome(), "window 1 | ");
  t.eqI32("and both let it go on", c.conn.writeData(toI32(1), body, ZERO, toI32(20), true), toI32(20));
  c.takeFrames();

  // Both windows spent: only the one that opens last lets anything go, whichever that is.
  const b: Scripted = new Scripted(roomy);
  b.open();
  b.request(getOf("/"), false);
  b.request(getOf("/"), false);
  b.conn.writeData(toI32(1), body, ZERO, toI32(70000), false);
  b.takeFrames();
  b.wire.windowUpdate(toI32(1), toI32(1000));
  t.eqStr("a stream's window opening while the connection's is shut is no event", b.outcome(), " | ");
  t.eqI32("as nothing can go", b.conn.writeData(toI32(3), body, ZERO, toI32(10), false), H2_CLIENT_AGAIN);
  b.wire.windowUpdate(ZERO, toI32(5));
  t.eqStr("the connection's own opening is", b.outcome(), "window 0 | ");
  t.eqI32("and lets the stream go on", b.conn.writeData(toI32(1), body, ZERO, toI32(10), false), toI32(5));

  // A SETTINGS that shuts the stream's window while its write waits for the connection's.
  const both: Scripted = new Scripted(roomy);
  both.open();
  both.request(getOf("/"), false);
  both.request(getOf("/"), false);
  both.conn.writeData(toI32(1), body, ZERO, toI32(70000), false);
  both.conn.writeData(toI32(3), body, ZERO, toI32(10), false);
  both.takeFrames();
  setting(both, H2_SETTINGS_INITIAL_WINDOW_SIZE, toI64(0));
  both.outcome();
  both.wire.windowUpdate(ZERO, toI32(10));
  t.eqStr("the window a write waited for opens, the other shut since", both.outcome(), "window 0 | ");
  t.eqI32("so the write waits again", both.conn.writeData(toI32(3), body, ZERO, toI32(10), false), H2_CLIENT_AGAIN);
  both.wire.windowUpdate(toI32(3), toI32(10));
  t.eqStr("and hears of the other", both.outcome(), "window 3 | ");
  t.eqI32("which lets it go", both.conn.writeData(toI32(3), body, ZERO, toI32(10), false), toI32(10));

  const s: Scripted = new Scripted(roomy);
  s.open();
  s.request(getOf("/"), false);
  s.conn.writeData(toI32(1), body, ZERO, toI32(70000), false);
  s.takeFrames();
  s.wire.windowUpdate(ZERO, toI32(1000));
  t.eqStr("the connection's opening while the stream's is shut is no event", s.outcome(), " | ");
  s.wire.windowUpdate(toI32(1), toI32(1000));
  t.eqStr("and the stream's then is", s.outcome(), "window 1 | ");

  // Only the first of two streams is held back, and the one after it must not hide that.
  const v: Scripted = fresh();
  v.request(getOf("/"), false);
  v.request(getOf("/"), false);
  setting(v, H2_SETTINGS_INITIAL_WINDOW_SIZE, toI64(0));
  v.outcome();
  v.conn.writeData(toI32(1), body, ZERO, toI32(10), false);
  setting(v, H2_SETTINGS_INITIAL_WINDOW_SIZE, toI64(10));
  t.eqStr("a larger initial window that frees one stream of two is an event", v.outcome(), "window 0 | SETTINGS ack");

  const w: Scripted = new Scripted(roomy);
  w.open();
  w.request(getOf("/"), false);
  w.conn.writeData(toI32(1), body, ZERO, toI32(70000), false);
  w.takeFrames();
  setting(w, H2_SETTINGS_INITIAL_WINDOW_SIZE, toI64(65536));
  t.eqStr("a larger initial window is none while the connection's is shut", w.outcome(), " | SETTINGS ack");
  w.wire.windowUpdate(ZERO, toI32(1));
  t.eqStr("and the update that opens it is", w.outcome(), "window 0 | ");

  // A new initial window moves the windows of the streams already open, below zero if it must (§6.9.2).
  const d: Scripted = fresh();
  d.request(getOf("/"), false);
  d.conn.writeData(toI32(1), body, ZERO, toI32(100), false);
  d.takeFrames();
  setting(d, H2_SETTINGS_INITIAL_WINDOW_SIZE, toI64(50));
  d.outcome();
  t.eqI32("a smaller initial window closes an open stream", d.conn.writeData(toI32(1), body, ZERO, toI32(10), false), H2_CLIENT_AGAIN);
  setting(d, H2_SETTINGS_INITIAL_WINDOW_SIZE, toI64(110));
  t.eqStr("and a larger one opens it, which is an event", d.outcome(), "window 0 | SETTINGS ack");

  const n: Scripted = fresh();
  n.request(postOf("/", toI32(200)), false);
  n.takeFrames();
  n.conn.writeData(toI32(1), body, ZERO, toI32(100), false);
  n.wire.settings([H2_SETTINGS_INITIAL_WINDOW_SIZE], [toI64(10)]);
  n.outcome();
  t.eqI32("a window below zero takes nothing", n.conn.writeData(toI32(1), body, ZERO, toI32(10), false), H2_CLIENT_AGAIN);
  n.wire.windowUpdate(toI32(1), toI32(90));
  t.eqStr("an update that leaves it shut is no event", n.outcome(), " | ");
  n.wire.windowUpdate(toI32(1), toI32(1));
  t.eqStr("and the one that opens it is", n.outcome(), "window 1 | ");
  t.eqI32("for exactly the difference", d.conn.writeData(toI32(1), body, ZERO, toI32(100), false), toI32(10));

  // The other way round: what the client takes is given back once it is half a window.
  const small: Http2ClientConfig = new Http2ClientConfig();
  small.initialWindow = 1000;
  small.connectionWindowSize = 65535;
  const e: Scripted = new Scripted(small);
  e.open();
  e.get();
  e.wire.headers(toI32(1), [":status", "200"], ZERO);
  e.wire.dataN(toI32(1), toI32(499), ZERO);
  t.eqStr("under half a window is not given back yet", e.outcome(), "response 1 200; data 1 (499) | ");
  e.wire.dataN(toI32(1), toI32(1), ZERO);
  t.eqStr("half a window is", e.outcome(), "data 1 \"x\" | WINDOW_UPDATE 1 500");
  for (let i: i32 = ZERO; i < 65; i++) {
    e.wire.dataN(toI32(1), toI32(500), ZERO);
    e.send();
  }
  e.takeEvents();
  t.ok("so is half the connection's", e.takeFrames().indexOf("WINDOW_UPDATE 0 ") >= 0);
  // 68,000 bytes by the end of these: more than the connection's window held to begin with.
  for (let i: i32 = ZERO; i < 70; i++) {
    e.wire.dataN(toI32(1), toI32(500), ZERO);
    e.send();
  }
  t.ok("and what is given back may be sent again", e.takeEvents().indexOf("error") < 0);
};

const limitChecks = (t: Suite): void => {
  const config: Http2ClientConfig = new Http2ClientConfig();
  config.maxConcurrentStreams = 2;
  const c: Scripted = new Scripted(config);
  c.open();
  c.get();
  c.get();
  t.eqI32("the configured stream limit", c.get(), H2_CLIENT_AGAIN);
  c.wire.headers(toI32(1), [":status", "200"], H2_FLAG_END_STREAM);
  c.outcome();
  t.eqI32("a finished stream makes room", c.get(), toI32(5));

  const d: Scripted = fresh();
  setting(d, H2_SETTINGS_MAX_CONCURRENT_STREAMS, toI64(1));
  d.outcome();
  d.get();
  t.eqI32("the server's stream limit", d.get(), H2_CLIENT_AGAIN);
  setting(d, H2_SETTINGS_MAX_CONCURRENT_STREAMS, toI64(2));
  t.eqStr("being raised is an event", d.outcome(), "window 0 | SETTINGS ack");
  t.eqI32("and the request goes", d.get(), toI32(3));
  setting(d, H2_SETTINGS_MAX_CONCURRENT_STREAMS, toI64(3));
  t.eqStr("raised with nothing waiting, it is none", d.outcome(), " | SETTINGS ack");

  // What a carrier that shares the connection asks before it hands a stream to the next request.
  const f: Scripted = new Scripted(new Http2ClientConfig());
  f.conn.start();
  t.eqI32("before the server's SETTINGS there is room for one stream", f.conn.openable(), toI32(1));
  f.get();
  t.eqI32("and for no second", f.conn.openable(), ZERO);
  const g: Scripted = fresh();
  setting(g, H2_SETTINGS_MAX_CONCURRENT_STREAMS, toI64(3));
  g.outcome();
  g.get();
  t.eqI32("after them there is room up to the server's limit", g.conn.openable(), toI32(2));
  setting(g, H2_SETTINGS_MAX_CONCURRENT_STREAMS, toI64(0));
  g.outcome();
  t.eqI32("a limit below what is open leaves none", g.conn.openable(), ZERO);
  setting(g, H2_SETTINGS_MAX_CONCURRENT_STREAMS, toI64(1000000));
  g.outcome();
  t.eqI32("a high one leaves the client's own", g.conn.openable(), toI32(g.conn.streams.length) - toI32(1));
  g.wire.goaway(toI32(1), H2_NO_ERROR);
  g.outcome();
  t.eqI32("a GOAWAY leaves none", g.conn.openable(), ZERO);

  const bad: Http2ClientConfig = new Http2ClientConfig();
  bad.maxFrameSize = 16777216;
  t.eqI32("a refused configuration has no room", new Http2ClientConnection(bad).openable(), ZERO);

  // The last stream id there is, reached by moving the connection next to it.
  const e: Scripted = fresh();
  t.ok("a connection with stream ids left has room", e.conn.openable() > 0);
  e.conn.lastOpened = 2147483645;
  t.eqI32("the last stream id", e.get(), toI32(2147483647));
  t.eqI32("has none after it", e.get(), H2_CLIENT_CLOSED);
  t.eqI32("nor room for one", e.conn.openable(), ZERO);
};

const resetChecks = (t: Suite): void => {
  const c: Scripted = fresh();
  c.get();
  c.get();
  c.get();
  c.wire.rst(toI32(1), H2_CANCEL);
  c.wire.rst(toI32(3), H2_REFUSED_STREAM);
  t.eqStr("a reset by the server, and one that says it was not processed", c.outcome(), "reset 1 8 peer; reset 3 7 peer unprocessed | ");
  t.eqI32("a negative reset code is refused", c.conn.reset(toI32(5), toI32(-1)), H2_CLIENT_INVALID);
  t.eqI32("a reset by the program", c.conn.reset(toI32(5), H2_CANCEL), ZERO);
  t.eqStr("is a frame and no event", c.outcome(), " | RST_STREAM 5 8");
  t.eqI32("a second is refused", c.conn.reset(toI32(5), H2_CANCEL), H2_CLIENT_CLOSED);
  c.indexed(toI32(5), [":status", "200", "x-late", "a"], ZERO);
  c.wire.data(toI32(5), "late", H2_FLAG_END_STREAM);
  t.eqStr("frames that crossed the reset are dropped", c.outcome(), " | ");
  c.get();
  // The dropped head put `x-late: a` in the table, and this one names that entry.
  c.indexed(toI32(7), [":status", "200", "x-late", "a"], H2_FLAG_END_STREAM);
  t.eqStr("and the header table stayed in step", c.outcome(), "response 7 200 end | ");
  t.eqStr("with the entry the dropped head added", c.field("x-late"), "a");
  c.wire.rst(toI32(7), H2_CANCEL);
  t.eqStr("a reset of a finished stream is ignored", c.outcome(), " | ");

  const d: Scripted = fresh();
  d.get();
  d.get();
  d.wire.headers(toI32(1), [":status", "200"], ZERO);
  d.wire.headers(toI32(3), [":status", "200"], ZERO);
  d.wire.rst(toI32(1), H2_REFUSED_STREAM);
  d.wire.goaway(ZERO, H2_NO_ERROR);
  t.eqStr("a request the server answered is never said to be unprocessed", d.outcome(), "response 1 200; response 3 200; reset 1 7 peer; goaway 0 0; reset 3 7 rule | ");

  const e: Scripted = fresh();
  e.get();
  e.get();
  e.wire.headers(toI32(1), [":status", "103"], ZERO);
  e.wire.headers(toI32(3), [":status", "103"], ZERO);
  e.wire.rst(toI32(1), H2_REFUSED_STREAM);
  e.wire.goaway(ZERO, H2_NO_ERROR);
  const f: Scripted = fresh();
  f.get();
  f.wire.headers(toI32(1), [":status", "200"], H2_FLAG_END_STREAM);
  f.outcome();
  f.get();
  f.wire.rst(toI32(3), H2_REFUSED_STREAM);
  t.eqStr("which an answer to an earlier request does not change", f.outcome(), "reset 3 7 peer unprocessed | ");
  t.eqStr("nor one it sent an interim response for", e.outcome(), "response 1 103; response 3 103; reset 1 7 peer; goaway 0 0; reset 3 7 rule | ");
};

const goawayChecks = (t: Suite): void => {
  const c: Scripted = fresh();
  c.get();
  c.get();
  c.get();
  c.wire.goaway(toI32(1), H2_NO_ERROR);
  t.eqStr("GOAWAY, then each stream above it", c.outcome(), "goaway 1 0; reset 3 7 rule unprocessed; reset 5 7 rule unprocessed | ");
  t.eqI32("no request after it", c.get(), H2_CLIENT_CLOSED);
  t.ok("the connection is not done with a stream open", !c.conn.isDone());
  c.wire.headers(toI32(1), [":status", "200"], H2_FLAG_END_STREAM);
  t.eqStr("whose response still comes", c.outcome(), "response 1 200 end | ");
  t.ok("and is done after it", c.conn.isDone());

  const d: Scripted = fresh();
  d.get();
  d.wire.goaway(toI32(2147483647), H2_NO_ERROR);
  d.wire.goaway(toI32(1), H2_NO_ERROR);
  t.eqStr("a second GOAWAY may lower the last stream", d.outcome(), "goaway 2147483647 0; goaway 1 0 | ");

  const e: Scripted = fresh();
  e.get();
  t.eqI32("a program's own GOAWAY", e.conn.goaway(H2_NO_ERROR), ZERO);
  t.eqI32("is sent once", e.conn.goaway(H2_NO_ERROR), ZERO);
  t.eqStr("naming no stream of the server's", e.takeFrames(), "GOAWAY 0 0");
  t.eqI32("closes the connection to requests", e.get(), H2_CLIENT_CLOSED);
  e.wire.headers(toI32(1), [":status", "200"], H2_FLAG_END_STREAM);
  t.eqStr("and lets the open ones finish", e.outcome(), "response 1 200 end | ");
  t.eqI32("a negative code is refused", e.conn.goaway(toI32(-1)), H2_CLIENT_INVALID);
  t.eqI32("a GOAWAY with an error", e.conn.goaway(H2_INTERNAL_ERROR), ZERO);
  t.eqStr("ends the connection", e.outcome(), "error 2 | GOAWAY 0 2");
  t.eqI32("for good", e.conn.goaway(H2_NO_ERROR), H2_CLIENT_CLOSED);
};

const consumeChecks = (t: Suite): void => {
  const c: Scripted = fresh();
  c.request(getOf("/"), true);
  const waiting: i32 = c.conn.outputEnd - c.conn.outputStart;
  c.conn.consume(toI32(-5));
  t.eqI32("fewer than none sent is none", c.conn.outputEnd - c.conn.outputStart, waiting);
  c.conn.consume(waiting + 1000);
  t.ok("more than were waiting is all of them", !c.conn.wantsWrite() && c.conn.outputStart === c.conn.outputEnd);
  t.eqI32("and the next request goes out whole", c.request(getOf("/"), true), toI32(3));
  t.eqStr("as its frame", c.takeFrames(), "HEADERS 3 end :method=GET :scheme=https :path=/ :authority=example.com");

  // Nothing may go before the preface (RFC 9113 §3.4), a GOAWAY included.
  const d: Scripted = new Scripted(new Http2ClientConfig());
  d.conn.timeOut(toI64(0));
  t.ok("a connection timed out before it started still opens with the preface", d.conn.output[d.conn.outputStart] === 0x50);
};

const clockChecks = (t: Suite): void => {
  const config: Http2ClientConfig = new Http2ClientConfig();
  config.settingsTimeout = 100;
  config.idleTimeout = 1000;
  const c: Scripted = new Scripted(config);
  c.conn.begin(toI64(0));
  c.conn.start();
  // Bytes moved since, which is the idle clock's business and not this one's.
  c.conn.lastActive = toI64(90) * MS;
  t.ok("the settings deadline is not past at its limit", !c.conn.expired(toI64(100) * MS));
  t.ok("and is just after", c.conn.expired(toI64(100) * MS + toI64(1)));
  const soonest: i64 = c.conn.expiresNoSooner(toI64(0));
  t.ok("no deadline is sooner than it says", soonest >= toI64(100) * MS);
  t.ok("nor much later", soonest <= toI64(100) * MS + toI64(1));
  t.eqI64("and one that is past is now", c.conn.expiresNoSooner(toI64(500) * MS), toI64(500) * MS);
  c.conn.timeOut(toI64(101) * MS);
  c.run();
  t.eqStr("unacknowledged settings end the connection", c.takeEvents(), "error 4");

  const d: Scripted = new Scripted(config);
  d.conn.begin(toI64(0));
  d.open();
  t.ok("acknowledged settings have no deadline", !d.conn.expired(toI64(1000) * MS));
  t.ok("so the soonest is the idle one", d.conn.expiresNoSooner(toI64(0)) >= toI64(1000) * MS);
  t.ok("an idle connection does", d.conn.expired(toI64(1000) * MS + toI64(1)));
  d.wire.ping("0102030405060708");
  d.outcome();
  t.ok("bytes alone do not put it off", d.conn.expired(toI64(1000) * MS + toI64(1)));
  d.conn.lastActive = toI64(1000) * MS;
  t.ok("the time the program sets does", !d.conn.expired(toI64(1500) * MS));
  d.conn.timeOut(toI64(3000) * MS);
  d.run();
  t.eqStr("and its end is no error of the server's", d.takeEvents(), "error 0");
  t.eqStr("said in a GOAWAY", d.takeFrames(), "GOAWAY 0 0");
  t.ok("after which the connection is done", d.conn.isDone());
};

/** The server half of an exchange: answers every request the way its path asks. */
const serve = (p: Pair, body: u8[], sent: i32[]): i64 => {
  let received: i64 = 0;
  const s = p.server;
  let event: i32 = s.next();
  while (event !== H2_NEED_MORE) {
    const id: i32 = s.stream;
    if (event === H2_DATA) {
      received = received + toI64(s.dataLength);
    }
    if ((event === H2_REQUEST || event === H2_DATA || event === H2_TRAILERS) && s.endStream) {
      s.respond(id, toI32(200), [httpFieldBytes("x-served")], [httpFieldBytes("yes")], false);
      sent.push(id);
      sent.push(ZERO);
    }
    event = s.next();
  }
  const size: i32 = toI32(body.length);
  for (let i: i32 = 0; i >= 0 && i + 1 < toI32(sent.length); i += 2) {
    const from: i32 = sent[i + 1];
    if (from >= 0 && from < size) {
      const n: i32 = s.writeData(sent[i], body, from, size - from, false);
      if (n !== H2_AGAIN && n >= 0) {
        sent[i + 1] = from + n;
      }
    } else if (from === size) {
      if (s.writeTrailers(sent[i], [httpFieldBytes("x-sum")], [httpFieldBytes("1")]) === 0) {
        sent[i + 1] = -1;
      }
    }
  }
  return received;
};

/** What the client saw of an exchange. */
class Tally {
  responses: i32 = 0;
  bytes: i64 = 0;
  trailers: i32 = 0;
  others: i32 = 0;
}

/** Runs the client's events into `seen`. */
const collect = (c: Http2ClientConnection, seen: Tally): void => {
  let event: i32 = c.next();
  while (event !== H2_CLIENT_NEED_MORE && event !== H2_CLIENT_ERROR) {
    if (event === H2_CLIENT_RESPONSE && c.status === 200) {
      seen.responses = seen.responses + 1;
    } else if (event === H2_CLIENT_DATA) {
      seen.bytes = seen.bytes + toI64(c.dataLength);
    } else if (event === H2_CLIENT_TRAILERS) {
      seen.trailers = seen.trailers + 1;
    } else if (event === H2_CLIENT_RESET || event === H2_CLIENT_GOAWAY) {
      seen.others = seen.others + 1;
    }
    event = c.next();
  }
};

const pairChecks = (t: Suite): void => {
  const p: Pair = new Pair(new Http2ClientConfig(), new Http2Config());
  t.ok("two connections open without an event", p.open());
  const size: i32 = 300000;
  const body: u8[] = filler(size);
  const id: i32 = p.client.request(namesOf(postOf("/up", size)), valuesOf(postOf("/up", size)), false);
  let at: i32 = 0;
  let received: i64 = 0;
  const sent: i32[] = [];
  const seen: Tally = new Tally();
  for (let round: i32 = ZERO; round < 200 && seen.trailers === 0; round++) {
    if (at < size) {
      const n: i32 = p.client.writeData(id, body, at, size - at, true);
      at = n > 0 ? at + n : at;
    }
    p.toServer();
    received = received + serve(p, body, sent);
    p.toClient();
    collect(p.client, seen);
  }
  t.eqI32("a body larger than every window is written", at, size);
  t.ok("and arrives", received === toI64(size));
  t.ok("and so does one the other way", seen.bytes === toI64(size));
  t.eqI32("with its trailers", seen.trailers, toI32(1));
  t.eqI32("no stream is left", p.client.active, ZERO);

  // A hundred streams, all open before the server reads the first.
  let opened: i32 = 0;
  for (let i: i32 = ZERO; i < 100; i++) {
    if (p.client.request(namesOf(getOf("/")), valuesOf(getOf("/")), true) > 0) {
      opened = opened + 1;
    }
  }
  t.eqI32("a hundred streams open at once", opened, toI32(100));
  t.eqI32("and no more", codeOf(p.client.request(namesOf(getOf("/")), valuesOf(getOf("/")), true)), H2_CLIENT_AGAIN);
  const small: u8[] = filler(toI32(1000));
  const each: i32[] = [];
  const all: Tally = new Tally();
  for (let round: i32 = ZERO; round < 200 && all.trailers < 100; round++) {
    p.toServer();
    serve(p, small, each);
    p.toClient();
    collect(p.client, all);
  }
  t.eqI32("a hundred responses", all.responses, toI32(100));
  t.ok("a hundred bodies", all.bytes === toI64(100000));
  t.eqI32("a hundred trailers", all.trailers, toI32(100));

  // A reset each way, then a GOAWAY.
  const first: i32 = p.client.request(namesOf(getOf("/")), valuesOf(getOf("/")), true);
  p.toServer();
  t.eqI32("the server sees the request", p.server.next(), H2_REQUEST);
  p.server.reset(first, H2_CANCEL);
  p.toClient();
  t.eqI32("its reset", p.client.next(), H2_CLIENT_RESET);
  t.ok("has its code", p.client.errorCode === toI64(H2_CANCEL) && p.client.resetByPeer);
  const second: i32 = p.client.request(namesOf(getOf("/")), valuesOf(getOf("/")), true);
  p.toServer();
  p.server.next();
  p.client.reset(second, H2_CANCEL);
  p.toServer();
  t.eqI32("the client's reset reaches the server", p.server.next(), H2_RESET);
  p.server.goaway();
  p.toClient();
  t.eqI32("the server's GOAWAY", p.client.next(), H2_CLIENT_GOAWAY);
  t.eqI32("names the last stream it took", p.client.lastStreamId, second);
  t.ok("and the connection is done", p.client.isDone());
};

/** The arena one steady-state exchange moves, after the first few have warmed the buffers. */
const allocationChecks = (t: Suite): void => {
  const c: Scripted = fresh();
  c.request(getOf("/"), true);
  c.takeFrames();
  c.wire.headers(toI32(1), [":status", "200"], ZERO);
  c.outcome();
  c.wire.dataN(toI32(1), toI32(1000), ZERO);
  c.wire.ping("0102030405060708");
  c.wire.windowUpdate(ZERO, toI32(1));
  const ids: i32[] = [H2_SETTINGS_INITIAL_WINDOW_SIZE];
  const values: i64[] = [toI64(65535)];
  c.wire.settings(ids, values);
  const bytes: u8[] = c.wire.take();
  const conn: Http2ClientConnection = c.conn;
  let moved: i64 = 0;
  let events: i32 = 0;
  for (let i: i32 = ZERO; i < 200; i++) {
    const before: i64 = toI64(Arena.used());
    conn.feed(bytes, ZERO, toI32(bytes.length));
    while (conn.next() !== H2_CLIENT_NEED_MORE && events < 1000) {
      events = events + 1;
    }
    conn.consume(conn.outputEnd - conn.outputStart);
    if (i >= 10) {
      moved = moved + (toI64(Arena.used()) - before);
    }
  }
  t.eqI32("two hundred rounds of events", events, toI32(200));
  t.ok("allocate nothing", moved === toI64(0));
};

/** Runs every case. */
export const http2ClientChecks = (): i32 => {
  const t: Suite = new Suite("http2 client");
  openingChecks(t);
  requestChecks(t);
  invalidChecks(t);
  continuationChecks(t);
  responseChecks(t);
  controlChecks(t);
  windowChecks(t);
  limitChecks(t);
  resetChecks(t);
  goawayChecks(t);
  consumeChecks(t);
  clockChecks(t);
  pairChecks(t);
  allocationChecks(t);
  return t.done();
};
