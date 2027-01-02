// `nish/net/http1-server`: Nish clients over loopback against both carriers
// in one loop, then one connection driven directly, with no socket.
//
//   1. Plain TCP: a GET answered byte for byte; a chunked POST cut at every
//      byte and fed a byte at a time, echoed whole every time; a pipelined
//      pair; a body larger than any buffer each way, streamed; HEAD; 100
//      Continue; an upgrade the program declines; HTTP/1.0 with and without
//      keep-alive; Connection: close.
//   2. WebSocket over the upgrade: the 101, an echo of text and binary, a
//      ping answered, the close answered; a frame the server refuses.
//   3. A warmed slot serves two hundred requests with the arena flat.
//   4. Every refusal of a request, each answered with its status and a close.
//   5. The end of the stream mid-request, a client gone mid-response, the
//      idle timeout, the pool, a free slot; a pool of three on a listener of
//      its own, built as it accepts; a pool of 16,384 with no slot built;
//      the same two for `Http1TlsServer`.
//   6. TLS: ALPN http/1.1, no ALPN, ALPN h2 shut down, the arena flat.
//   7. The connection alone: every refusal of `respond`, `write`, `end`,
//      `acceptWebSocket`, `sendFrame` and `closeWebSocket`.
//
// A third-party client drives the same servers in `serve` mode (`main.ts`).
import {
  netAddress,
  netClose,
  netLocalPort,
  netShutdown,
  pollAdd,
  pollCreate,
  pollModify,
  pollWait,
  tcpConnect,
  tcpListen,
} from "nish:net";
import { HTTP1_CHUNKED, HTTP1_FIRST_HEAD, HTTP1_FIRST_INPUT, HTTP1_NO_BODY } from "nish/net/http1-codec";
import { HTTP_DATE_SIZE, httpDateWrite } from "nish/net/http-fields";
import {
  H1_AGAIN,
  H1_ALPN,
  H1_BODY,
  H1_CLOSED,
  H1_DONE,
  H1_END,
  H1_ERROR,
  H1_INVALID,
  H1_NEED_MORE,
  H1_POOL_FULL,
  H1_REQUEST,
  H1_WANT_READ,
  H1_WANT_WRITE,
  H1_WRITE,
  H1_WS_CLOSE,
  H1_WS_MESSAGE,
  Http1Config,
  Http1Connection,
  Http1OutputPool,
  Http1Server,
  Http1TlsServer,
} from "nish/net/http1-server";
import { TLS_TCP_POOL_FULL } from "nish/net/tls-tcp";
import {
  WS_CLOSE,
  WS_CLOSE_NO_STATUS,
  WS_MESSAGE,
  WS_NEED_MORE,
  WS_OP_BINARY,
  WS_OP_CLOSE,
  WS_OP_PING,
  WS_OP_PONG,
  WS_OP_TEXT,
  WS_PONG,
  WsDecoder,
  websocketClosePayload,
  websocketFrame,
} from "nish/net/websocket";
import { TLS_CHACHA20_POLY1305_SHA256 } from "nish/net/tls/schedule";
import { TLS_CONTENT_ALERT, TLS_CONTENT_APPLICATION_DATA, TLS_CONTENT_HANDSHAKE, TlsRecordProtection } from "nish/net/tls/record";
import { TLS_GROUP_X25519, TLS_SIGNATURE_ECDSA_SECP256R1_SHA256, TLS_VERSION_13 } from "nish/net/tls/codec";
import { Suite } from "nish/testing";
import { leafPublic, tcpConfig } from "../net_tls_common/server";
import { GROUP_SECP256R1, clientFinish, clientHello, clientShare, extAlpn, extKeyShare, extSignatureAlgorithms, extSupportedGroups, extSupportedVersions } from "../net_tls_common/client";
import { Opened, ZERO, ascii, join, openOne, protectionFor, range, sealOne } from "../net_tls_record_common/bytes";
import { clearRecord, clientKeysFor } from "../net_tls_record_common/client";
import { BIG_SIZE, ClientReader, H1Loop, bigByte } from "./harness";

/** The caps every server here runs with: small buffers, so that every body is larger than all of them. */
export const testConfig = (): Http1Config => {
  const config = new Http1Config();
  config.maxTarget = 256;
  config.maxHeaderBytes = 1024;
  config.maxHeaders = 32;
  config.maxBody = 4194304;
  config.chunkSize = 4096;
  config.outputSize = 8192;
  config.maxMessage = 131072;
  config.idleTimeout = 1000;
  // Shorter than idleTimeout, so a check can tell the head deadline from it.
  config.headTimeout = 500;
  // Shorter than headTimeout, so a check can tell the linger deadline from both.
  config.lingerTimeout = 300;
  return config;
};

/** A client frame, masked with 01 02 03 04. */
const clientFrame = (opcode: i32, payload: u8[]): u8[] => {
  const mask: u8[] = [toU8(1), toU8(2), toU8(3), toU8(4)];
  const frame: u8[] | null = websocketFrame(true, opcode, payload, ZERO, toI32(payload.length), mask);
  return frame === null ? [] : frame;
};

/** The next WebSocket event client `index` reads, its bytes fed to `d` as they arrive. */
const wsEvent = (lb: H1Loop, index: i32, d: WsDecoder): i32 => {
  let event: i32 = d.next();
  while (event === WS_NEED_MORE && lb.failure === "") {
    const got: u8[] = lb.peers[index].got;
    if (toI32(got.length) > 0) {
      d.feed(got, ZERO, toI32(got.length));
      lb.peers[index].take(toI32(got.length));
    } else if (lb.peers[index].ended) {
      return WS_NEED_MORE;
    } else {
      lb.step(toI32(-1));
    }
    event = d.next();
  }
  return event;
};

/** `n` bytes of `/big`'s pattern, which a reader with `keep` off checks. */
const patterned = (n: i32): u8[] => {
  const out: u8[] = new Array<u8>(n);
  for (let k: i32 = 0; k < n; k++) {
    out[k] = toU8(bigByte(k));
  }
  return out;
};

/** A new plain client that sends `request` alone; the status it was answered with, or -1. */
const statusFor = (lb: H1Loop, request: string): i32 => {
  const c: i32 = lb.connect(false);
  lb.send(c, ascii(request));
  const r = lb.response(c, false);
  const ended: boolean = lb.awaitEnd(c);
  // The refused slot lingers, draining, until its client hangs up.
  lb.hangUp(c);
  return r.done && ended && r.has("Connection: close") && r.has("Content-Length: 0") ? r.status : toI32(-1);
};

/** The status of the first response `conn` holds in its output, or -1. */
const outputStatus = (conn: Http1Connection): i32 => {
  if (conn.outputEnd - conn.outputStart < 12) {
    return -1;
  }
  const at: i32 = conn.outputStart + 9;
  return (toI32(conn.output[at]) - 48) * 100 + (toI32(conn.output[at + 1]) - 48) * 10 + (toI32(conn.output[at + 2]) - 48);
};

/** The text of what `conn` holds to send, which is then marked sent. */
const sent = (conn: Http1Connection): string => {
  const parts: string[] = [];
  for (let k: i32 = conn.outputStart; k < conn.outputEnd; k++) {
    parts.push(String.fromCharCode(toI32(conn.output[k])));
  }
  conn.consume(conn.outputEnd - conn.outputStart);
  return parts.join("");
};

/** `bytes` as a string, one character a byte. */
const latin1 = (bytes: u8[]): string => {
  const parts: string[] = [];
  for (let k: i32 = 0; k < toI32(bytes.length); k++) {
    parts.push(String.fromCharCode(toI32(bytes[k])));
  }
  return parts.join("");
};

/** What `conn` holds to send, as hex, which is then marked sent. */
const sentHex = (conn: Http1Connection): string => {
  const digits: string = "0123456789abcdef";
  const parts: string[] = [];
  for (let k: i32 = conn.outputStart; k < conn.outputEnd; k++) {
    const v: i32 = toI32(conn.output[k]);
    parts.push(digits.substring(v >> 4, (v >> 4) + 1));
    parts.push(digits.substring(v & 15, (v & 15) + 1));
  }
  conn.consume(conn.outputEnd - conn.outputStart);
  return parts.join("");
};

/** The instant every server and connection here is pinned to, so that a response's bytes are fixed. */
const PINNED_MS: i64 = 1792138314000;
/** Its `Date` line. */
const PINNED_DATE: string = "Date: Fri, 16 Oct 2026 08:11:54 GMT\r\n";

/** A connection under `config`, its clock pinned, fed `text`, and its first event. */
class Driven {
  conn: Http1Connection;
  event: i32 = 0;
  constructor(config: Http1Config, text: string) {
    this.conn = new Http1Connection(config);
    this.conn.date.pin(PINNED_MS);
    const bytes: u8[] = ascii(text);
    this.conn.feed(bytes, ZERO, toI32(bytes.length));
    this.event = this.conn.next();
  }
}

/** Feeds `frame` to `conn` as its room allows, taking events until one is for the program; that event, or `H1_NEED_MORE`. */
const feedFrame = (conn: Http1Connection, frame: u8[]): i32 => {
  let at: i32 = 0;
  let event: i32 = H1_NEED_MORE;
  // Each turn takes a byte or ends the loop: a stalled connection takes none.
  for (let k: i32 = 0; k < toI32(frame.length) && event === H1_NEED_MORE && at < toI32(frame.length); k++) {
    const took: i32 = conn.feed(frame, at, toI32(frame.length) - at);
    if (took < 1) {
      break;
    }
    at = at + took;
    event = conn.next();
  }
  return event;
};

/** What a fresh WebSocket answers, in hex, to `bytes` offered in one read. */
const oneRead = (config: Http1Config, handshake: string, bytes: u8[]): string => {
  const ws = new Driven(config, handshake);
  ws.conn.acceptWebSocket("");
  ws.conn.next();
  ws.conn.next();
  sent(ws.conn);
  feedFrame(ws.conn, bytes);
  return sentHex(ws.conn);
};

/**
 * H1-12: a control frame may carry 125 bytes whatever `maxMessage` is, so a
 * small cap must not leave one waiting for room that never comes. The cap on
 * messages stays where it was set.
 */
const controlsFit = (t: Suite, handshake: string, cap: i32): void => {
  const config: Http1Config = testConfig();
  config.maxMessage = cap;
  const ws = new Driven(config, handshake);
  ws.conn.acceptWebSocket("");
  ws.conn.next();
  ws.conn.next();
  sent(ws.conn);
  let answered: i32 = 0;
  for (let n: i32 = 0; n <= 125; n++) {
    const quiet: boolean = feedFrame(ws.conn, clientFrame(WS_OP_PING, patterned(n))) === H1_NEED_MORE;
    if (quiet && ws.conn.outputEnd - ws.conn.outputStart === n + 2) {
      answered += 1;
    }
    sentHex(ws.conn);
  }
  t.eqI32(`maxMessage ${cap}: a ping of each length from 0 to 125 is answered`, answered, toI32(126));
  const first: u8[] | null = websocketFrame(false, WS_OP_BINARY, patterned(cap), ZERO, cap, [toU8(1), toU8(2), toU8(3), toU8(4)]);
  const part: i32 = feedFrame(ws.conn, first === null ? [] : first);
  const between: i32 = feedFrame(ws.conn, clientFrame(WS_OP_PING, patterned(toI32(125))));
  t.ok(
    `maxMessage ${cap}: and so is one of 125 between a message's fragments`,
    part === H1_NEED_MORE && between === H1_NEED_MORE && sentHex(ws.conn).length === 254
  );
  const last: i32 = feedFrame(ws.conn, clientFrame(toI32(0), []));
  t.ok(`maxMessage ${cap}: a message of ${cap} bytes still arrives`, last === H1_WS_MESSAGE && ws.conn.dataLength === cap);
  feedFrame(ws.conn, clientFrame(WS_OP_BINARY, patterned(cap + 1)));
  t.ok(`maxMessage ${cap}: one a byte longer is still refused with 1009`, sentHex(ws.conn) === "880203f1");

  // The room a control frame needs must not let a longer message in beside it.
  const over: u8[] = clientFrame(WS_OP_BINARY, patterned(cap + 1));
  const ping: u8[] = clientFrame(WS_OP_PING, patterned(toI32(125)));
  const pingFirst: string = oneRead(config, handshake, join([ping, over]));
  t.ok(
    `maxMessage ${cap}: and when one read brings it after a ping of 125, which is answered`,
    pingFirst.length === 262 && pingFirst.endsWith("880203f1")
  );
  t.ok(`maxMessage ${cap}: and when one read brings it before that ping`, oneRead(config, handshake, join([over, ping])) === "880203f1");

  const closing = new Driven(config, handshake);
  closing.conn.acceptWebSocket("");
  closing.conn.next();
  closing.conn.next();
  sent(closing.conn);
  const reason: u8[] = patterned(toI32(125));
  reason.fill(toU8(97));
  reason[0] = toU8(3);
  reason[1] = toU8(232);
  const ended: i32 = feedFrame(closing.conn, clientFrame(WS_OP_CLOSE, reason));
  t.ok(
    `maxMessage ${cap}: a close of 125 bytes ends the WebSocket with its status`,
    ended === H1_WS_CLOSE && closing.conn.status === 1000 && sentHex(closing.conn) === "880203e8"
  );
};

/**
 * H1-3: after a slot's first WebSocket accept, accepting again (a thousand
 * handshakes on the one connection, restarted between them) leaves
 * `Arena.mark()` where it was, the accept key and the 101 written into storage
 * the connection owns.
 */
const acceptsFlat = (t: Suite, config: Http1Config, handshake: string): void => {
  const conn = new Http1Connection(config);
  conn.date.pin(PINNED_MS);
  const bytes: u8[] = ascii(handshake);
  let moved: i32 = 0;
  let accepted: i32 = 0;
  let same: boolean = true;
  let first: string = "";
  for (let k: i32 = 0; k <= 1000; k++) {
    conn.restart();
    conn.feed(bytes, ZERO, toI32(bytes.length));
    conn.next();
    const before: i64 = Arena.mark();
    const answer: i32 = conn.acceptWebSocket("chat");
    if (k > 0 && Arena.mark() !== before) {
      moved += 1;
    }
    if (answer === 0) {
      accepted += 1;
    }
    const head: string = sent(conn);
    if (k === 0) {
      first = head;
    } else {
      same = same && head === first;
    }
  }
  t.ok(
    "H1-3: a thousand WebSocket accepts after a slot's first each answer the same 101 with RFC 6455's accept key",
    accepted === 1001 && same && toI32(first.indexOf("\r\nSec-WebSocket-Accept: s3pPLMBiTxaQ9kYGzzhZRbK+xOo=\r\n")) > 0
  );
  t.eqI32("H1-3: and none of them moves the arena", moved, ZERO);
};

/** A masked frame whose first byte is `first`, whatever a decoder thinks of it: `payload` is 65535 bytes at most. */
const rawFrame = (first: i32, payload: u8[]): u8[] => {
  const n: i32 = toI32(payload.length);
  const out: u8[] = [toU8(first)];
  if (n < 126) {
    out.push(toU8(128 + n));
  } else {
    out.push(toU8(254));
    out.push(toU8(n >> 8));
    out.push(toU8(n & 255));
  }
  for (let k: i32 = 1; k < 5; k++) {
    out.push(toU8(k));
  }
  for (let k: i32 = 0; k < n; k++) {
    out.push(toU8(toI32(payload[k]) ^ ((k & 3) + 1)));
  }
  return out;
};

/** A close payload: `code`, then `n` bytes of `fill`. */
const closeBytes = (code: i32, n: i32, fill: i32): u8[] => {
  const out: u8[] = [toU8(code >> 8), toU8(code & 255)];
  for (let k: i32 = 0; k < n; k++) {
    out.push(toU8(fill));
  }
  return out;
};

/** One way a WebSocket ends, and what the server must answer. */
class Ending {
  name: string;
  frames: u8[];
  /** The code the server closes with itself, or 0 when the client's frames end it. */
  own: i32;
  event: i32;
  status: i32;
  answer: string;
  constructor(name: string, frames: u8[], own: i32, event: i32, status: i32, answer: string) {
    this.name = name;
    this.frames = frames;
    this.own = own;
    this.event = event;
    this.status = status;
    this.answer = answer;
  }
}

/**
 * A connection's decoder drops a close's reason unless the program asks for it
 * after the accept, and its choice ends with the connection: the slot's next
 * one drops it again. The close is fed with the handshake, the earliest it can
 * come, and then after the switch.
 */
const reasonOptIn = (t: Suite, config: Http1Config, handshake: string): void => {
  const conn = new Http1Connection(config);
  conn.date.pin(PINNED_MS);
  const opening: u8[] = ascii(handshake);
  const close: u8[] = clientFrame(WS_OP_CLOSE, join([closeBytes(toI32(1000), ZERO, ZERO), ascii("bye")]));
  const both: u8[] = join([opening, close]);
  for (const early of [true, false]) {
    const when: string = early ? "with the handshake" : "after the switch";
    for (const keep of [false, true, false]) {
      conn.restart();
      conn.feed(early ? both : opening, ZERO, toI32(early ? both.length : opening.length));
      conn.next();
      conn.acceptWebSocket("chat");
      const ws: WsDecoder | null = conn.ws;
      if (ws === null) {
        t.ok("an accepted WebSocket has its decoder", false);
        return;
      }
      const started: boolean = ws.keepCloseReason;
      if (keep) {
        ws.keepCloseReason = true;
      }
      conn.next();
      if (!early) {
        conn.next();
        conn.feed(close, ZERO, toI32(close.length));
      }
      const event: i32 = conn.next();
      t.ok(
        `H1-11: a close ${when} ${keep ? "gives its reason to a program that asked" : "gives no reason by default"}`,
        !started && event === H1_WS_CLOSE && conn.status === 1000 && ws.closeReason === (keep ? "bye" : "")
      );
    }
  }
};

/**
 * The decoder is made at the accept, so a client that asks for a WebSocket and
 * goes away before the switch has one made for it: the slot keeps that one, and
 * a thousand such connections after the first keep nothing. An accept that is
 * refused or has no room makes none.
 */
const abandonedAccepts = (t: Suite, config: Http1Config, handshake: string): void => {
  const none: u8[][] = [];
  const conn = new Http1Connection(config);
  conn.date.pin(PINNED_MS);
  const opening: u8[] = ascii(handshake);
  const plain: u8[] = ascii("GET / HTTP/1.1\r\nHost: a\r\n\r\n");
  conn.feed(plain, ZERO, toI32(plain.length));
  conn.next();
  const notOne: i32 = conn.acceptWebSocket("chat");
  t.ok("H1-11: a request that is no opening handshake makes no decoder", notOne === H1_INVALID && conn.ws === null);
  conn.restart();
  conn.feed(opening, ZERO, toI32(opening.length));
  conn.next();
  const badName: i32 = conn.acceptWebSocket("not a token");
  t.ok("H1-11: nor does a subprotocol that is no token", badName === H1_INVALID && conn.ws === null);
  // Interim responses nobody reads fill the output until the 101 has no room.
  let filled: i32 = 0;
  while (filled < 1000 && conn.respond(toI32(103), none, none, HTTP1_NO_BODY) === 0) {
    filled += 1;
  }
  const noRoom: i32 = conn.acceptWebSocket("chat");
  t.ok("H1-11: nor does an accept whose 101 has no room yet", filled > 0 && noRoom === H1_AGAIN && conn.ws === null);

  let moved: i32 = 0;
  let accepted: i32 = 0;
  for (let k: i32 = 0; k <= 1000; k++) {
    const before: i64 = Arena.mark();
    conn.restart();
    conn.feed(opening, ZERO, toI32(opening.length));
    conn.next();
    if (conn.acceptWebSocket("chat") === 0) {
      accepted += 1;
    }
    // Every other client stops reading with the 101 unsent; the rest end their stream as well.
    if (k % 2 !== 0) {
      conn.endInput();
      conn.next();
    }
    if (k > 1 && Arena.mark() !== before) {
      moved += 1;
    }
  }
  t.eqI32("H1-11: a thousand clients gone between the accept and the switch are each accepted", accepted, toI32(1001));
  t.eqI32("H1-11: and keep nothing after the slot's first", moved, ZERO);
};

/**
 * A client chooses how a WebSocket ends and may reconnect for as long as it
 * likes, so an ending keeps nothing: a thousand connections on one slot, each
 * accepted and ended the same way, leave `Arena.mark()` where the first few put
 * it. The mark is read around every connection, so one 16-byte block is seen.
 */
const endsFlat = (t: Suite, config: Http1Config, handshake: string): void => {
  const close: i32 = 136;
  const none: u8[] = [];
  const two: u8[] = closeBytes(toI32(1000), ZERO, ZERO);
  const endings: Ending[] = [
    new Ending("a close with no status", rawFrame(close, none), ZERO, H1_WS_CLOSE, toI32(1005), "8800"),
    new Ending("a close with no reason", rawFrame(close, two), ZERO, H1_WS_CLOSE, toI32(1000), "880203e8"),
    new Ending("a close with a 1-byte reason", rawFrame(close, closeBytes(toI32(1000), toI32(1), toI32(97))), ZERO, H1_WS_CLOSE, toI32(1000), "880203e8"),
    new Ending("a close with a 123-byte reason", rawFrame(close, closeBytes(toI32(4999), toI32(123), toI32(97))), ZERO, H1_WS_CLOSE, toI32(4999), "88021387"),
    new Ending("a close with a 124-byte reason", rawFrame(close, closeBytes(toI32(1000), toI32(124), toI32(97))), ZERO, H1_ERROR, toI32(1002), "880203ea"),
    new Ending("a close whose reason is not UTF-8", rawFrame(close, closeBytes(toI32(1000), toI32(9), toI32(255))), ZERO, H1_ERROR, toI32(1007), "880203ef"),
    new Ending("a close with a 1-byte payload", rawFrame(close, ascii("x")), ZERO, H1_ERROR, toI32(1002), "880203ea"),
    new Ending("a close with a code that may not be sent", rawFrame(close, closeBytes(toI32(1006), ZERO, ZERO)), ZERO, H1_ERROR, toI32(1002), "880203ea"),
    new Ending("a fragmented close", rawFrame(toI32(8), two), ZERO, H1_ERROR, toI32(1002), "880203ea"),
    new Ending("a reserved bit", rawFrame(toI32(193), ascii("x")), ZERO, H1_ERROR, toI32(1002), "880203ea"),
    new Ending("a text message that is not UTF-8", rawFrame(toI32(129), closeBytes(toI32(65535), ZERO, ZERO)), ZERO, H1_ERROR, toI32(1007), "880203ef"),
    new Ending("a ping, a pong, a message in two frames, then a close", join([rawFrame(toI32(137), ascii("hi")), rawFrame(toI32(138), ascii("hi")), rawFrame(toI32(1), ascii("yo")), rawFrame(toI32(128), ascii("yo")), rawFrame(close, two)]), ZERO, H1_WS_CLOSE, toI32(1000), "8a026869880203e8"),
    new Ending("closeWebSocket", none, toI32(1001), H1_NEED_MORE, ZERO, "880203e9"),
    new Ending("the client's stream ending", none, ZERO, H1_NEED_MORE, ZERO, ""),
  ];
  const conn = new Http1Connection(config);
  conn.date.pin(PINNED_MS);
  const opening: u8[] = ascii(handshake);
  for (const ending of endings) {
    let moved: i32 = 0;
    let wrong: i32 = 0;
    for (let k: i32 = 0; k < 1000; k++) {
      const before: i64 = Arena.mark();
      conn.restart();
      conn.feed(opening, ZERO, toI32(opening.length));
      conn.next();
      conn.acceptWebSocket("chat");
      conn.next();
      conn.next();
      conn.consume(conn.outputEnd - conn.outputStart);
      if (toI32(ending.frames.length) > 0) {
        conn.feed(ending.frames, ZERO, toI32(ending.frames.length));
      } else if (ending.own > 0) {
        conn.closeWebSocket(toI32(1005));
        conn.closeWebSocket(ending.own);
      } else {
        conn.endInput();
      }
      let event: i32 = conn.next();
      while (event === H1_WS_MESSAGE) {
        event = conn.next();
      }
      // The first few grow the buffers the connection keeps.
      if (k > 2 && Arena.mark() !== before) {
        moved += 1;
      }
      const status: i32 = event === H1_NEED_MORE ? ZERO : conn.status;
      if (event !== ending.event || status !== ending.status || sentHex(conn) !== ending.answer || !conn.isDone()) {
        wrong += 1;
      }
    }
    t.eqI32(`H1-11: ${ending.name} is answered the same a thousand times`, wrong, ZERO);
    t.eqI32(`H1-11: ${ending.name} keeps nothing of any of them`, moved, ZERO);
  }
  let moved: i32 = 0;
  for (let k: i32 = 0; k < 1000; k++) {
    conn.restart();
    conn.feed(opening, ZERO, toI32(opening.length));
    conn.next();
    const before: i64 = Arena.mark();
    conn.acceptWebSocket("a b");
    if (Arena.mark() !== before) {
      moved += 1;
    }
  }
  t.eqI32("H1-11: nor does a refused accept", moved, ZERO);
};

/** The suite every TLS client here offers. */
const SUITE: i32 = TLS_CHACHA20_POLY1305_SHA256;

/** One TLS client: its socket in the loop, its record keys, and the plaintext it has read. */
class CheckTlsClient {
  lb: H1Loop;
  index: i32 = -1;
  read: TlsRecordProtection;
  write: TlsRecordProtection;
  plain: u8[];
  alerts: string[];
  verified: boolean = false;

  constructor(lb: H1Loop) {
    this.lb = lb;
    this.read = new TlsRecordProtection();
    this.write = new TlsRecordProtection();
    this.plain = [];
    this.alerts = [];
  }

  /** Connects and completes a TLS 1.3 handshake offering `alpn`; false when anything went wrong. */
  handshake(alpn: string[]): boolean {
    this.index = this.lb.connect(true);
    if (this.index < 0) {
      return false;
    }
    const extensions: u8[][] = [
      extSupportedVersions([TLS_VERSION_13]),
      extSupportedGroups([TLS_GROUP_X25519, GROUP_SECP256R1]),
      extSignatureAlgorithms([TLS_SIGNATURE_ECDSA_SECP256R1_SHA256]),
      extKeyShare([TLS_GROUP_X25519], [clientShare()]),
    ];
    if (toI32(alpn.length) > 0) {
      extensions.push(extAlpn(alpn));
    }
    const hello: u8[] = clientHello([SUITE], extensions);
    this.lb.send(this.index, clearRecord(hello));
    const serverHello: u8[] = this.lb.nextRecord(this.index);
    if (toI32(serverHello.length) < 5) {
      return false;
    }
    const helloBody: u8[] = range(serverHello, toI32(5), toI32(serverHello.length));
    const keys = clientKeysFor(32, hello, helloBody);
    const flight: Opened = openOne(protectionFor(SUITE, keys.serverHandshake), this.lb.nextRecord(this.index));
    const view = clientFinish(32, hello, helloBody, flight.content, leafPublic());
    this.verified = view.signatureVerifies && view.serverFinishedVerifies;
    keys.finishWith(flight.content);
    this.read.install(SUITE, keys.serverApplication);
    this.write.install(SUITE, keys.clientApplication);
    this.lb.send(this.index, sealOne(protectionFor(SUITE, keys.clientHandshake), TLS_CONTENT_HANDSHAKE, keys.finished, ZERO));
    return true;
  }

  /** Seals `text` into an application-data record and sends it. */
  send(text: string): void {
    this.lb.send(this.index, sealOne(this.write, TLS_CONTENT_APPLICATION_DATA, ascii(text), ZERO));
  }

  /** Reads records until `r` has a whole response, an alert arrives, or the stream ends; answers `r`. */
  response(r: ClientReader): ClientReader {
    while (!r.advance(this.plain) && toI32(this.alerts.length) === 0) {
      const record: u8[] = this.lb.nextRecord(this.index);
      if (toI32(record.length) === 0) {
        break;
      }
      const opened: Opened = openOne(this.read, record);
      if (opened.type === TLS_CONTENT_ALERT && toI32(opened.content.length) === 2) {
        this.alerts.push(`${opened.content[0]} ${opened.content[1]}`);
      } else if (opened.type === TLS_CONTENT_APPLICATION_DATA) {
        for (const b of opened.content) {
          this.plain.push(b);
        }
      }
    }
    this.plain = range(this.plain, r.pos, toI32(this.plain.length));
    return r;
  }
}

/** The first held slot of `lb`'s TLS server whose connection waits on a head deadline, or -1. */
const tlsTimedSlot = (lb: H1Loop): i32 => {
  for (let k: i32 = 0; k < toI32(lb.secure.connections.length); k++) {
    if (lb.secure.holds(k) && lb.secure.connections[k].headTimed) {
      return k;
    }
  }
  return -1;
};

/** The first held slot of `lb`'s plain server whose connection waits on a head deadline, or -1. */
const plainTimedSlot = (lb: H1Loop): i32 => {
  for (let k: i32 = 0; k < toI32(lb.plain.fds.length); k++) {
    if (lb.plain.holds(k) && !lb.plain.resting(k) && lb.plain.connection(k).headTimed) {
      return k;
    }
  }
  return -1;
};

/**
 * Waits up to half a second for `lb`'s loop to wake, then settles it: a
 * record can land after `settle` has seen a quiet millisecond. Nothing waking
 * is not a failure here, since a server that ignores the bytes has nothing
 * more to do.
 */
const settleLonger = (lb: H1Loop): void => {
  for (let k: i32 = 0; k < 10; k++) {
    const n: i32 = pollWait(lb.loop, lb.ready, toI32(50));
    if (n > 0) {
      lb.dispatch(n, toI32(-1));
      lb.settle();
      return;
    }
  }
};

/** `server`'s next accept, waiting on `loop` up to a second for the connection to arrive; the slot, or what `accept` answered last. */
const acceptWaiting = (server: Http1Server, loop: i32, ready: i32[]): i32 => {
  let slot: i32 = server.accept();
  for (let k: i32 = 0; k < 10 && slot === H1_AGAIN; k++) {
    pollWait(loop, ready, toI32(100));
    slot = server.accept();
  }
  return slot;
};

/** A pool of three on a listener of its own: the slots its accepts take and build, the pool full at three, a closed slot taken again. */
const acceptOrder = (t: Suite): void => {
  const listener: i32 = tcpListen("127.0.0.1", ZERO, toI32(16));
  const addr: u8[] = new Array<u8>(18);
  netAddress(addr, "127.0.0.1", netLocalPort(listener));
  const loop: i32 = pollCreate();
  pollAdd(loop, listener, toI32(1), ZERO);
  const ready: i32[] = new Array<i32>(8);
  const server = new Http1Server(testConfig(), listener, toI32(3));
  const clients: i32[] = [];
  const slots: i32[] = [];
  let firstGrowth: i64 = toI64(0);
  for (let k: i32 = 0; k < 4; k++) {
    clients.push(tcpConnect(addr));
    const before: i64 = Arena.used();
    slots.push(acceptWaiting(server, loop, ready));
    if (k === 0) {
      firstGrowth = Arena.used() - before;
    }
  }
  t.ok(
    "a pool built as it accepts takes slots 0, 1, 2 in order, building no connection for a slot that has read nothing",
    slots[0] === 0 && slots[1] === 1 && slots[2] === 2 && toI32(server.connections.length) === 0
  );
  t.ok(
    "with size slots busy the next is shed with H1_POOL_FULL and nothing more is built",
    slots[3] === H1_POOL_FULL && server.busy() === 3 && toI32(server.connections.length) === 0 && toI32(server.fds.length) === 3
  );
  const first: Http1Connection = server.connection(toI32(1));
  server.close(toI32(1));
  clients.push(tcpConnect(addr));
  const before: i64 = Arena.used();
  const again: i32 = acceptWaiting(server, loop, ready);
  const againGrowth: i64 = Arena.used() - before;
  t.ok(
    "a closed slot is taken again, the connection it was lent kept spare and lent again rather than built anew",
    again === 1 && server.connection(again) === first && server.busy() === 3 && toI32(server.connections.length) === 1
  );
  t.ok("the first accept into a slot grows the arena; closing it and accepting into it again grows it by nothing", firstGrowth > toI64(0) && againGrowth === toI64(0));
  server.close(toI32(2));
  t.ok(
    "expiring a pool with one of its three built slots free closes the other two",
    server.expire(monotonicNanos() + toI64(2000000000) * toI64(2)) === 2 && server.busy() === 0 && toI32(server.free.length) === 3
  );
  for (let k: i32 = 0; k < 3; k++) {
    server.close(k);
  }
  for (const fd of clients) {
    netClose(fd);
  }
  netClose(loop);
  netClose(listener);
};

/** A pool of 16,384 on no socket: a slot never built answers every reader as a free slot does, and only `connection` builds one. */
const neverBuilt = (t: Suite): void => {
  const server = new Http1Server(testConfig(), toI32(-1), toI32(16384));
  const last: i32 = toI32(16383);
  t.ok(
    "a pool of 16,384 reports its size with no slot built",
    server.size() === 16384 && server.busy() === 0 && toI32(server.connections.length) === 0 && toI32(server.fds.length) === 0
  );
  t.ok(
    "a slot never built holds nothing: no descriptor, H1_ERROR to next, done to the rest",
    !server.holds(last) &&
      server.fd(last) === -1 &&
      server.next(last) === H1_ERROR &&
      (server.flush(last) & H1_DONE) !== 0 &&
      (server.readable(last) & H1_DONE) !== 0 &&
      (server.writable(last) & H1_DONE) !== 0
  );
  server.close(last);
  t.ok(
    "closing it and rearming it change nothing",
    !server.rearm(last, H1_WANT_WRITE) && toI32(server.free.length) === 0 && server.busy() === 0
  );
  t.ok("an accept with no listener answers its error and builds nothing", server.accept() < 0 && toI32(server.connections.length) === 0 && toI32(server.fds.length) === 0);
  t.ok(
    "a never-built slot's connection is slot 0's, built once and holding nothing",
    server.connection(last) === server.connection(ZERO) && toI32(server.connections.length) === 1 && toI32(server.fds.length) === 0 && server.busy() === 0
  );
};

/** `server`'s next accept, as `acceptWaiting` waits for `Http1Server`'s, with an all-zero random and key: no handshake is run. */
const tlsAcceptWaiting = (server: Http1TlsServer, loop: i32, ready: i32[]): i32 => {
  const zeros: u8[] = new Array<u8>(32);
  const key: u8[] = new Array<u8>(64);
  let slot: i32 = server.accept(zeros, key);
  for (let k: i32 = 0; k < 10 && slot === -11; k++) {
    pollWait(loop, ready, toI32(100));
    slot = server.accept(zeros, key);
  }
  return slot;
};

/**
 * `tick`: a ticked server stamps an accept with the tick's instant rather
 * than reading the clock, so its idle timeout (1 s here) runs from there; a
 * tick of 0 goes back to the clock. The instant is 1 s after the clock's
 * epoch, long before now, so an accept stamped by the clock instead would
 * not expire at it.
 */
const tickedClock = (t: Suite): void => {
  const listener: i32 = tcpListen("127.0.0.1", ZERO, toI32(16));
  const addr: u8[] = new Array<u8>(18);
  netAddress(addr, "127.0.0.1", netLocalPort(listener));
  const loop: i32 = pollCreate();
  pollAdd(loop, listener, toI32(1), ZERO);
  const ready: i32[] = new Array<i32>(8);
  const server = new Http1Server(testConfig(), listener, toI32(2));
  const second: i64 = toI64(1000000000);
  server.tick(second);
  const first: i32 = tcpConnect(addr);
  const ticked: i32 = acceptWaiting(server, loop, ready);
  t.ok(
    "tick: an accept is stamped with the tick's instant, so it is idle a second after it and closed two seconds after",
    ticked >= 0 && server.expire(second + toI64(1)) === 0 && server.expire(second * toI64(3)) === 1 && server.busy() === 0
  );
  server.tick(toI64(0));
  const other: i32 = tcpConnect(addr);
  const clocked: i32 = acceptWaiting(server, loop, ready);
  t.ok(
    "tick: after a tick of 0 an accept reads the clock, so the old instant expires nothing and a time past now does",
    clocked >= 0 && server.expire(second * toI64(3)) === 0 && server.busy() === 1 && server.expire(monotonicNanos() + second * toI64(2)) === 1
  );
  netClose(first);
  netClose(other);
  netClose(loop);
  netClose(listener);
};

/** `acceptOrder` for `Http1TlsServer`: a slot's connection and TLS state built on its first accept, in order, and kept. */
const tlsAcceptOrder = (t: Suite): void => {
  const listener: i32 = tcpListen("127.0.0.1", ZERO, toI32(16));
  const addr: u8[] = new Array<u8>(18);
  netAddress(addr, "127.0.0.1", netLocalPort(listener));
  const loop: i32 = pollCreate();
  pollAdd(loop, listener, toI32(1), ZERO);
  const ready: i32[] = new Array<i32>(8);
  const server = new Http1TlsServer(tcpConfig([H1_ALPN]), testConfig(), listener, toI32(3));
  t.ok("TLS: a pool of three builds no slot before its first accept", toI32(server.connections.length) === 0 && toI32(server.tls.connections.length) === 0);
  const clients: i32[] = [];
  const slots: i32[] = [];
  // `Arena.mark()`, as `net_tls_record_tcp` reads it: a slot's TLS state may start a chunk.
  let firstMoved: boolean = true;
  for (let k: i32 = 0; k < 4; k++) {
    clients.push(tcpConnect(addr));
    const before: i64 = Arena.mark();
    const accepted: i32 = tlsAcceptWaiting(server, loop, ready);
    const after: i64 = Arena.mark();
    slots.push(accepted);
    if (k < 3) {
      firstMoved = firstMoved && after !== before;
    }
  }
  t.ok(
    "TLS: a pool built as it accepts takes slots 0, 1, 2 in order, building each slot's connection and TLS state on its first accept",
    slots[0] === 0 && slots[1] === 1 && slots[2] === 2 && toI32(server.connections.length) === 3 && toI32(server.tls.connections.length) === 3
  );
  t.ok(
    "TLS: with size slots busy the next is shed with TLS_TCP_POOL_FULL and nothing more is built",
    slots[3] === TLS_TCP_POOL_FULL && server.busy() === 3 && toI32(server.connections.length) === 3 && toI32(server.tls.connections.length) === 3
  );
  const first: Http1Connection = server.connection(toI32(1));
  server.close(toI32(1));
  clients.push(tcpConnect(addr));
  const before: i64 = Arena.mark();
  const again: i32 = tlsAcceptWaiting(server, loop, ready);
  const againMoved: boolean = Arena.mark() !== before;
  t.ok(
    "TLS: a closed slot is taken again, its connection kept rather than built anew",
    again === 1 && server.connection(again) === first && server.busy() === 3 && toI32(server.connections.length) === 3
  );
  t.ok(
    "TLS: the first accept into each slot moves Arena.mark(); closing one and accepting into it again leaves it where it was",
    firstMoved && !againMoved
  );
  for (let k: i32 = 0; k < 3; k++) {
    server.close(k);
  }
  t.ok("TLS: and every slot is free once closed", server.busy() === 0);
  for (const fd of clients) {
    netClose(fd);
  }
  netClose(loop);
  netClose(listener);
};

/** `neverBuilt` for `Http1TlsServer`: a pool of 16,384 on no socket, a slot never built answering every reader as a free one does. */
const tlsNeverBuilt = (t: Suite): void => {
  const server = new Http1TlsServer(tcpConfig([H1_ALPN]), testConfig(), toI32(-1), toI32(16384));
  const last: i32 = toI32(16383);
  t.ok(
    "TLS: a pool of 16,384 reports its size with no slot built",
    server.size() === 16384 && server.busy() === 0 && toI32(server.connections.length) === 0 && toI32(server.tls.connections.length) === 0
  );
  t.ok(
    "TLS: a slot never built holds nothing: no descriptor, H1_ERROR to next, done to the rest",
    !server.holds(last) &&
      server.fd(last) === -1 &&
      server.next(last) === H1_ERROR &&
      (server.flush(last) & H1_DONE) !== 0 &&
      (server.readable(last) & H1_DONE) !== 0 &&
      (server.writable(last) & H1_DONE) !== 0
  );
  server.close(last);
  const zeros: u8[] = new Array<u8>(32);
  const key: u8[] = new Array<u8>(64);
  t.ok(
    "TLS: closing it, expiring the pool and an accept with no listener build nothing",
    server.expire(monotonicNanos()) === 0 && server.accept(zeros, key) < 0 && toI32(server.connections.length) === 0 && toI32(server.tls.connections.length) === 0
  );
  const vacant: Http1Connection = server.connection(last);
  t.ok(
    "TLS: a never-built slot's connection is one no slot holds, made once, with no ALPN and building no slot",
    vacant === server.connection(ZERO) &&
      vacant === server.connection(toI32(16384)) &&
      server.alpn(last) === "" &&
      !server.refused(last) &&
      toI32(server.connections.length) === 0 &&
      toI32(server.tls.connections.length) === 0 &&
      server.busy() === 0
  );
};

/**
 * Runs every check and answers the exit code. A function of its own so that
 * `tests/link/net_http1_server_f64` runs the same checks under
 * `--number-mode f64`.
 */
export const serverChecks = (): i32 => {
  const t = new Suite("http1 server");
  const lb = new H1Loop(testConfig(), tcpConfig([H1_ALPN, "h2"]), 4, ZERO, ZERO);
  lb.plain.date.pin(PINNED_MS);
  lb.secure.date.pin(PINNED_MS);
  const get: string = "GET /hello HTTP/1.1\r\nHost: a\r\n\r\n";

  // --- 1. Plain TCP ----------------------------------------------------------------------------
  t.ok("a pool of four builds no slot before its first accept", lb.plain.size() === 4 && toI32(lb.plain.connections.length) === 0 && lb.plain.busy() === 0);
  const a: i32 = lb.connect(false);
  t.ok("the first accept holds slot 0 and builds no connection before it reads", lb.plain.holds(ZERO) && lb.plain.resting(ZERO) && toI32(lb.plain.connections.length) === 0);
  lb.send(a, ascii(get));
  const hello = lb.response(a, false);
  t.ok(
    "once answered, the keep-alive slot rests and gives back the one connection it was lent",
    lb.plain.holds(ZERO) && lb.plain.resting(ZERO) && toI32(lb.plain.connections.length) === 1 && lb.plain.spares() === 1
  );
  t.eqStr(
    "a GET is answered with its length, byte for byte",
    `${hello.head}\r\n${hello.text()}`,
    `HTTP/1.1 200 OK\r\nContent-Type: text/plain\r\n${PINNED_DATE}Content-Length: 26\r\n\r\nhello from nish/net/http1\n`
  );

  const post: u8[] = ascii("POST /echo HTTP/1.1\r\nHost: a\r\nTransfer-Encoding: chunked\r\n\r\n5;x=y\r\nhello\r\n6\r\n world\r\n0\r\n\r\n");
  const postLength: i32 = toI32(post.length);
  let badCut: i32 = -1;
  for (let cut: i32 = 1; cut < postLength && badCut < 0; cut++) {
    lb.sendRange(a, post, ZERO, cut);
    lb.settle();
    lb.sendRange(a, post, cut, postLength);
    const r = lb.response(a, false);
    if (r.status !== 200 || r.text() !== "hello world" || !r.has("Transfer-Encoding: chunked")) {
      badCut = cut;
    }
  }
  t.eqI32("a chunked POST cut in two at every byte is echoed whole every time", badCut, toI32(-1));
  for (let k: i32 = 0; k < postLength; k++) {
    lb.sendRange(a, post, k, k + 1);
    lb.settle();
  }
  t.eqStr("and so is one sent a byte at a time", lb.response(a, false).text(), "hello world");

  lb.send(a, ascii(`${get}POST /echo HTTP/1.1\r\nHost: a\r\nContent-Length: 5\r\n\r\nabcde`));
  const first = lb.response(a, false);
  const second = lb.response(a, false);
  t.eqStr("a pipelined pair is answered in order", `${first.text()}|${second.text()}`, "hello from nish/net/http1\n|abcde");

  const bigBody: u8[] = patterned(BIG_SIZE);
  lb.send(a, ascii(`POST /echo HTTP/1.1\r\nHost: a\r\nContent-Length: ${BIG_SIZE}\r\n\r\n`));
  const upload = new ClientReader(false);
  upload.keep = false;
  for (let at: i32 = 0; at < BIG_SIZE; at += 65536) {
    lb.sendRange(a, bigBody, at, at + 65536 < BIG_SIZE ? at + 65536 : BIG_SIZE);
  }
  lb.read(a, upload);
  lb.peers[a].take(upload.pos);
  t.ok(
    "a 2 MiB body with a length streams through 4 KiB chunks and an 8 KiB output and comes back whole",
    upload.done && upload.received === BIG_SIZE && !upload.patternMismatch && upload.chunks > 1
  );
  t.ok(`and no H1_BODY was larger than chunkSize (${lb.app.largestChunk} bytes)`, lb.app.largestChunk > 0 && lb.app.largestChunk <= 4096);

  const chunkedParts: u8[][] = [ascii("POST /echo HTTP/1.1\r\nHost: a\r\nTransfer-Encoding: chunked\r\n\r\n")];
  const piece: u8[] = patterned(toI32(1000));
  for (let k: i32 = 0; k < 300; k++) {
    chunkedParts.push(ascii("3e8\r\n"));
    chunkedParts.push(piece);
    chunkedParts.push(ascii("\r\n"));
  }
  chunkedParts.push(ascii("0\r\n\r\n"));
  lb.send(a, join(chunkedParts));
  const chunkedEcho = lb.response(a, false);
  let same: boolean = chunkedEcho.done && toI32(chunkedEcho.body.length) === 300000;
  for (let k: i32 = 0; k < toI32(chunkedEcho.body.length) && same; k++) {
    same = chunkedEcho.body[k] === piece[k % 1000];
  }
  t.ok("three hundred chunks in come back as chunks", same);

  lb.send(a, ascii("GET /big HTTP/1.1\r\nHost: a\r\n\r\n"));
  const big = new ClientReader(false);
  big.keep = false;
  lb.read(a, big);
  lb.peers[a].take(big.pos);
  t.ok(
    "a 2 MiB chunked response goes out through an 8 KiB output as the socket drains",
    big.done && big.received === BIG_SIZE && !big.patternMismatch && big.chunks > 1
  );

  // Loopback's buffers take a 2 MiB response whole, so only a client that
  // stops reading fills the socket: the slot's interest turns to writing,
  // and back to reading once the client drains it.
  const stall: i32 = lb.connect(false);
  const rearmedStall: i32 = lb.rearmed;
  const stallPeer = lb.peers[stall];
  pollModify(lb.loop, stallPeer.fd, ZERO, stallPeer.token);
  const fourBig: string[] = [];
  for (let k: i32 = 0; k < 4; k++) {
    fourBig.push("GET /big HTTP/1.1\r\nHost: a\r\n\r\n");
  }
  lb.send(stall, ascii(fourBig.join("")));
  lb.settle();
  const outputs = lb.plain.outputs;
  t.eqI32("the stalled slot holds one output buffer, borrowed from the pool", outputs.made - toI32(outputs.free.length), toI32(1));
  t.ok("four 2 MiB responses to a client that reads none fill the socket, and rearm asks for writing", lb.rearmed - rearmedStall >= 1);
  pollModify(lb.loop, stallPeer.fd, toI32(1), stallPeer.token);
  let wholes: i32 = 0;
  for (let k: i32 = 0; k < 4; k++) {
    const r = new ClientReader(false);
    r.keep = false;
    lb.read(stall, r);
    lb.peers[stall].take(r.pos);
    if (r.done && r.received === BIG_SIZE && !r.patternMismatch) {
      wholes = wholes + 1;
    }
  }
  lb.settle();
  t.ok("read again, all four arrive whole, and rearm asks for reading once the slot has drained", wholes === 4 && lb.rearmed - rearmedStall >= 2);
  t.eqI32("and drained, it has given the buffer back", outputs.made - toI32(outputs.free.length), ZERO);
  lb.hangUp(stall);

  lb.send(a, ascii(`HEAD /hello HTTP/1.1\r\nHost: a\r\n\r\n${get}`));
  const head = lb.response(a, true);
  t.ok("HEAD has the length of the GET and no body", head.status === 200 && head.has("Content-Length: 26"));
  t.eqStr("so the next response on the connection is read right", lb.response(a, false).text(), "hello from nish/net/http1\n");

  lb.send(a, ascii("POST /echo HTTP/1.1\r\nHost: a\r\nExpect: 100-continue\r\nContent-Length: 5\r\n\r\n"));
  const proceed = lb.response(a, false);
  t.eqStr("Expect: 100-continue is answered with 100 before the body is sent", proceed.head, "HTTP/1.1 100 Continue\r\n");
  lb.send(a, ascii("fghij"));
  t.eqStr("and then the final response", lb.response(a, false).text(), "fghij");

  lb.send(a, ascii(`GET /hello HTTP/1.1\r\nHost: a\r\nConnection: upgrade\r\nUpgrade: websocket\r\n\r\n${get}`));
  const declined = lb.response(a, false);
  t.ok("an upgrade the program answers without switching is a plain response", declined.status === 200 && !declined.has("Connection: close"));
  t.eqStr("and the next request on the connection is HTTP again", lb.response(a, false).text(), "hello from nish/net/http1\n");

  lb.send(a, ascii("GET /missing HTTP/1.1\r\nHost: a\r\nConnection: close\r\n\r\n"));
  const missing = lb.response(a, false);
  t.ok("a request with Connection: close is answered with it", missing.status === 404 && missing.has("Connection: close"));
  t.ok("and the server closes the connection", lb.awaitEnd(a));

  const old: i32 = lb.connect(false);
  lb.send(old, ascii("GET /hello HTTP/1.0\r\nConnection: keep-alive\r\n\r\n"));
  const keep10 = lb.response(old, false);
  t.ok("an HTTP/1.0 request asking for keep-alive gets it", keep10.has("Connection: keep-alive") && keep10.text() === "hello from nish/net/http1\n");
  lb.send(old, ascii("POST /echo HTTP/1.0\r\nConnection: keep-alive\r\nContent-Length: 4\r\n\r\nold!"));
  const unframed = lb.response(old, false);
  t.ok(
    "a chunked response to HTTP/1.0 is sent unframed and ends with the connection",
    unframed.done && unframed.text() === "old!" && unframed.has("Connection: close") && !unframed.has("Transfer-Encoding: chunked")
  );
  const plain10: i32 = lb.connect(false);
  lb.send(plain10, ascii("GET /hello HTTP/1.0\r\n\r\n"));
  t.ok("an HTTP/1.0 request without keep-alive gets Connection: close and a close", lb.response(plain10, false).has("Connection: close") && lb.awaitEnd(plain10));

  // --- 2. WebSocket over the upgrade --------------------------------------------------------------
  const w: i32 = lb.connect(false);
  const handshake: string =
    "GET /ws HTTP/1.1\r\nHost: a\r\nConnection: Upgrade\r\nUpgrade: websocket\r\nSec-WebSocket-Version: 13\r\nSec-WebSocket-Key: dGhlIHNhbXBsZSBub25jZQ==\r\n\r\n";
  lb.send(w, join([ascii(handshake), clientFrame(WS_OP_TEXT, ascii("Hello"))]));
  const switched = lb.response(w, false);
  t.ok(
    "the opening handshake is answered with 101 and RFC 6455 §1.3's accept key",
    switched.status === 101 && switched.has("Sec-WebSocket-Accept: s3pPLMBiTxaQ9kYGzzhZRbK+xOo=") && switched.has("Upgrade: websocket")
  );
  const d = new WsDecoder(false, 1048576);
  t.ok("a frame sent with the handshake is echoed, unmasked", wsEvent(lb, w, d) === WS_MESSAGE && d.opcode === WS_OP_TEXT && d.dataLen === 5);
  const binary: u8[] = patterned(toI32(5000));
  lb.send(w, join([clientFrame(WS_OP_PING, ascii("p")), clientFrame(WS_OP_BINARY, binary)]));
  t.ok("a ping is answered with a pong carrying its payload", wsEvent(lb, w, d) === WS_PONG && d.dataLen === 1 && d.data[0] === toU8(112));
  t.ok("a 5000-byte binary message is echoed", wsEvent(lb, w, d) === WS_MESSAGE && d.opcode === WS_OP_BINARY && d.dataLen === 5000 && d.data[4999] === binary[4999]);
  const bye: u8[] | null = websocketClosePayload(toI32(1000), "bye");
  lb.send(w, clientFrame(WS_OP_CLOSE, bye === null ? [] : bye));
  t.ok("a close is answered with a close of its code", wsEvent(lb, w, d) === WS_CLOSE && d.closeCode === 1000);
  t.ok("and the server closes the connection", lb.awaitEnd(w) && lb.app.closeStatus === 1000);

  const w2: i32 = lb.connect(false);
  const unmasked: u8[] | null = websocketFrame(true, WS_OP_TEXT, ascii("x"), ZERO, toI32(1), null);
  lb.send(w2, join([ascii(handshake), unmasked === null ? [] : unmasked]));
  lb.response(w2, false);
  const d2 = new WsDecoder(false, 1048576);
  t.ok("an unmasked frame from a client is answered with close 1002", wsEvent(lb, w2, d2) === WS_CLOSE && d2.closeCode === 1002);
  t.ok("and the connection ends, H1_ERROR telling the program", lb.awaitEnd(w2) && lb.app.errorStatus === 1002);
  lb.hangUp(w2);

  const w3: i32 = lb.connect(false);
  lb.send(w3, join([ascii(handshake), clientFrame(WS_OP_BINARY, patterned(toI32(140000)))]));
  lb.response(w3, false);
  const d3 = new WsDecoder(false, 1048576);
  t.ok("a message past maxMessage is answered with close 1009", wsEvent(lb, w3, d3) === WS_CLOSE && d3.closeCode === 1009 && lb.awaitEnd(w3));
  lb.hangUp(w3);

  const w4: i32 = lb.connect(false);
  lb.send(w4, ascii("GET /ws HTTP/1.1\r\nHost: a\r\nConnection: Upgrade\r\nUpgrade: websocket\r\nSec-WebSocket-Version: 8\r\nSec-WebSocket-Key: dGhlIHNhbXBsZSBub25jZQ==\r\n\r\n"));
  t.eqI32("a handshake the server cannot accept gets the program's 400", lb.response(w4, false).status, toI32(400));
  lb.hangUp(w4);

  // --- 3. A warmed slot, the arena flat ----------------------------------------------------------
  const warm: i32 = lb.connect(false);
  const exchange: u8[] = ascii(`${get}POST /echo HTTP/1.1\r\nHost: a\r\nTransfer-Encoding: chunked\r\n\r\n4\r\nwarm\r\n0\r\n\r\n`);
  for (let k: i32 = 0; k < 4; k++) {
    lb.send(warm, exchange);
    lb.response(warm, false);
    lb.response(warm, false);
  }
  const formatted: i64 = lb.plain.date.formats();
  lb.measuring = true;
  const rearmedWarm: i32 = lb.rearmed;
  let answered: i32 = 0;
  for (let k: i32 = 0; k < 100; k++) {
    if (k === 50) {
      lb.plain.date.pin(PINNED_MS + toI64(1000));
    }
    lb.send(warm, exchange);
    if (lb.response(warm, false).status === 200 && lb.response(warm, false).text() === "warm") {
      answered = answered + 1;
    }
  }
  lb.measuring = false;
  t.eqI32("a warmed slot answers a hundred GETs and a hundred chunked POSTs", answered, toI32(100));
  t.ok(`and the server's calls and its program's answers moved the arena not at all (${lb.growth} bytes)`, lb.growth === toI64(0));
  t.eqI32("and its interest never changed, so rearm never asked for a pollModify", lb.rearmed - rearmedWarm, ZERO);
  t.ok("the date crossed a second among them and was formatted once for the two hundred", lb.plain.date.formats() - formatted === toI64(1));
  lb.hangUp(warm);
  const shared: i64 = lb.plain.date.formats();
  lb.plain.connections[0].date.pin(PINNED_MS + toI64(2000));
  const seen: string = latin1(lb.plain.date.current());
  t.ok(
    "the server's connections share its one date: a second set through one is formatted once and read through the server",
    lb.plain.date.formats() - shared === toI64(1) && seen === "Fri, 16 Oct 2026 08:11:56 GMT"
  );
  lb.plain.date.pin(PINNED_MS);

  // --- 3b. The clock, read once per serve call --------------------------------------------------
  lb.plain.date.unpin();
  const burst: i32 = lb.connect(false);
  const readsBefore: i64 = lb.plain.date.clockReads();
  const servedBefore: i32 = lb.served;
  const eight: string[] = [];
  for (let k: i32 = 0; k < 8; k++) {
    eight.push(get);
  }
  lb.send(burst, ascii(eight.join("")));
  let dated: i32 = 0;
  for (let k: i32 = 0; k < 8; k++) {
    const r = lb.response(burst, false);
    if (r.status === 200 && r.head.indexOf("\r\nDate: ") >= 0) {
      dated = dated + 1;
    }
  }
  const reads: i64 = lb.plain.date.clockReads() - readsBefore;
  t.ok(
    "eight pipelined responses, each with a Date, read the clock once per serve call, fewer times than they were answered",
    dated === 8 && reads <= toI64(lb.served - servedBefore) && reads < toI64(8)
  );
  lb.hangUp(burst);

  const later: i32 = lb.connect(false);
  lb.send(later, ascii("GET /later HTTP/1.1\r\nHost: a\r\n\r\n"));
  lb.settle();
  let laterSlot: i32 = -1;
  for (let k: i32 = 0; k < toI32(lb.app.plainStates.length); k++) {
    if (lb.plain.holds(k) && lb.app.plainStates[k].mode === 5) {
      laterSlot = k;
    }
  }
  const readsLater: i64 = lb.plain.date.clockReads();
  const fromSecond: i64 = toI64(Date.now()) / toI64(1000);
  if (laterSlot >= 0) {
    const laterConn: Http1Connection = lb.plain.connection(laterSlot);
    laterConn.respond(toI32(204), lb.app.none, lb.app.none, HTTP1_NO_BODY);
    laterConn.end();
    lb.plain.flush(laterSlot);
    lb.app.plainStates[laterSlot].reset();
  }
  const toSecond: i64 = toI64(Date.now()) / toI64(1000);
  const answer = lb.response(later, false);
  const fromDate: u8[] = new Array<u8>(HTTP_DATE_SIZE);
  const toDate: u8[] = new Array<u8>(HTTP_DATE_SIZE);
  httpDateWrite(fromDate, ZERO, fromSecond);
  httpDateWrite(toDate, ZERO, toSecond);
  t.ok(
    "an answer given later, outside a serve call, reads the clock and carries the current second",
    laterSlot >= 0 &&
      answer.status === 204 &&
      lb.plain.date.clockReads() - readsLater === toI64(1) &&
      (answer.has(`Date: ${latin1(fromDate)}`) || answer.has(`Date: ${latin1(toDate)}`))
  );
  lb.hangUp(later);
  lb.plain.date.pin(PINNED_MS);

  // --- 4. The refusals ----------------------------------------------------------------------------
  const bigField: string[] = [];
  for (let k: i32 = 0; k < 1100; k++) {
    bigField.push("x");
  }
  const longTarget: string[] = [];
  for (let k: i32 = 0; k < 300; k++) {
    longTarget.push("a");
  }
  t.eqI32("refused with 431: a header section past maxHeaderBytes", statusFor(lb, `GET / HTTP/1.1\r\nHost: a\r\nX-Big: ${bigField.join("")}\r\n\r\n`), toI32(431));
  t.eqI32("refused with 400: a chunk size that is not hex", statusFor(lb, "POST /sink HTTP/1.1\r\nHost: a\r\nTransfer-Encoding: chunked\r\n\r\nzz\r\nhello\r\n0\r\n\r\n"), toI32(400));
  const midway: i32 = lb.connect(false);
  lb.send(midway, ascii("POST /echo HTTP/1.1\r\nHost: a\r\nTransfer-Encoding: chunked\r\n\r\n2\r\nok\r\nzz\r\n"));
  const cutShort = lb.response(midway, false);
  t.ok(
    "a bad chunk size once the response has started: no second response, and the connection ends",
    cutShort.status === 200 && !cutShort.done && cutShort.text() === "ok" && lb.peers[midway].ended
  );
  lb.hangUp(midway);
  t.eqI32(
    "refused with 400: Content-Length and Transfer-Encoding together (RFC 9112 §6.1)",
    statusFor(lb, "POST /echo HTTP/1.1\r\nHost: a\r\nContent-Length: 5\r\nTransfer-Encoding: chunked\r\n\r\n0\r\n\r\n"),
    toI32(400)
  );
  t.eqI32(
    "refused with 400: two Content-Length fields that disagree",
    statusFor(lb, "POST /echo HTTP/1.1\r\nHost: a\r\nContent-Length: 5\r\nContent-Length: 6\r\n\r\nabcdef"),
    toI32(400)
  );
  t.eqI32("refused with 400: an obs-fold", statusFor(lb, "GET / HTTP/1.1\r\nHost: a\r\nX: y\r\n z\r\n\r\n"), toI32(400));
  // The target is scanned sixteen bytes at a time: a bad byte in the second
  // vector, on its first lane and past it, is refused as one in the first is.
  t.eqI32("refused with 400: a non-ASCII byte 17 bytes into the target", statusFor(lb, "GET /0123456789abcdef\u00e9 HTTP/1.1\r\nHost: a\r\n\r\n"), toI32(400));
  t.eqI32("refused with 400: a DEL 16 bytes into the target", statusFor(lb, "GET /0123456789abcde\u007f HTTP/1.1\r\nHost: a\r\n\r\n"), toI32(400));
  t.eqI32("refused with 400: a tab 21 bytes into the target", statusFor(lb, "GET /0123456789abcdefghij\tk HTTP/1.1\r\nHost: a\r\n\r\n"), toI32(400));
  t.eqI32("refused with 414: a target past maxTarget", statusFor(lb, `GET /${longTarget.join("")} HTTP/1.1\r\nHost: a\r\n\r\n`), toI32(414));
  t.eqI32("refused with 413: a Content-Length past maxBody", statusFor(lb, "POST /echo HTTP/1.1\r\nHost: a\r\nContent-Length: 99999999\r\n\r\n"), toI32(413));
  t.eqI32("refused with 501: a transfer coding other than chunked", statusFor(lb, "POST /echo HTTP/1.1\r\nHost: a\r\nTransfer-Encoding: gzip, chunked\r\n\r\n0\r\n\r\n"), toI32(501));
  t.eqI32("refused with 505: HTTP/2.0 in a request line", statusFor(lb, "GET / HTTP/2.0\r\nHost: a\r\n\r\n"), toI32(505));
  const after: i32 = lb.connect(false);
  lb.send(after, ascii(`${get}GET / HTTP/1.1\r\n\r\n`));
  const good = lb.response(after, false);
  const bad = lb.response(after, false);
  t.ok("a refusal after a good pipelined request: the good one is answered first", good.status === 200 && bad.status === 400 && lb.awaitEnd(after));
  lb.hangUp(after);

  // H1-2: a refusal is a lingering close (RFC 9112 §9.6). Closed while the
  // client's body was still arriving, the slot's socket answered the unread
  // bytes with a reset, which could destroy the 413 before the client read it.
  const pushyBody: u8[] = [];
  for (let k: i32 = 0; k < 32768; k++) {
    pushyBody.push(toU8(120));
  }
  lb.settle();
  const pushy: i32 = lb.connect(false);
  lb.send(pushy, join([ascii("POST /echo HTTP/1.1\r\nHost: a\r\nContent-Length: 99999999\r\n\r\n"), pushyBody]));
  const pushyAnswer = lb.response(pushy, false);
  t.ok(
    "a client still sending its body reads the 413, then the end of the stream, not a reset",
    pushyAnswer.status === 413 && lb.awaitEnd(pushy) && lb.peers[pushy].failure === 0
  );
  let pushySlot: i32 = toI32(-1);
  for (let k: i32 = 0; k < toI32(lb.plain.fds.length); k++) {
    if (lb.plain.holds(k) && !lb.plain.resting(k) && lb.plain.connection(k).lingering()) {
      pushySlot = k;
    }
  }
  t.ok("and the slot lingers, draining what it still sends", lb.plain.busy() === 1 && pushySlot >= 0 && lb.plain.connection(pushySlot).lingering());
  const pushySince: i64 = lb.plain.connection(pushySlot).lastActive;
  lb.send(pushy, ascii("more"));
  lb.settle();
  t.ok(
    "the drained bytes neither reach the program nor move the idle clock",
    lb.plain.connection(pushySlot).lingering() && lb.plain.next(pushySlot) === H1_NEED_MORE && lb.plain.connection(pushySlot).lastActive === pushySince
  );
  t.eqI32("past lingerTimeout, before headTimeout and idleTimeout, it is closed", lb.plain.expire(monotonicNanos() + toI64(400000000)), toI32(1));
  t.ok("and the slot is free", lb.plain.busy() === 0);
  lb.hangUp(pushy);

  const flooder: i32 = lb.connect(false);
  lb.send(flooder, ascii("GET / HTTP/2.0\r\nHost: a\r\n\r\n"));
  t.ok("a refused client that floods the linger reads its 505 first", lb.response(flooder, false).status === 505 && lb.awaitEnd(flooder));
  const floodClosed: i32 = lb.closed;
  const torrent: u8[] = [];
  for (let k: i32 = 0; k < 70000; k++) {
    torrent.push(toU8(120));
  }
  lb.send(flooder, torrent);
  t.ok("past lingerBytes it is closed whatever it still sends", lb.awaitClosed(floodClosed + 1) && lb.plain.busy() === 0);
  lb.hangUp(flooder);

  const leaver: i32 = lb.connect(false);
  lb.send(leaver, ascii("GET / HTTP/2.0\r\nHost: a\r\n\r\n"));
  const leaverClosed: i32 = lb.closed;
  t.ok("a refused client that hangs up ends the linger at once", lb.response(leaver, false).status === 505 && lb.awaitEnd(leaver));
  lb.hangUp(leaver);
  t.ok("and its slot is closed", lb.awaitClosed(leaverClosed + 1) && lb.plain.busy() === 0);

  // --- 5. Ends, the clock and the pool ---------------------------------------------------------------
  const closedBefore: i32 = lb.closed;
  const cut: i32 = lb.connect(false);
  lb.send(cut, ascii("POST /echo HTTP/1.1\r\nHost: a\r\nContent-Length: 10\r\n\r\nabc"));
  lb.settle();
  netShutdown(lb.peers[cut].fd, toI32(1));
  t.ok("a request cut short by the end of the stream ends the connection", lb.awaitEnd(cut) && lb.awaitClosed(closedBefore + 1));
  lb.hangUp(cut);

  const gone: i32 = lb.connect(false);
  lb.send(gone, ascii("GET /big HTTP/1.1\r\nHost: a\r\n\r\n"));
  lb.awaitBytes(gone, toI32(100));
  lb.hangUp(gone);
  t.ok("a client gone in the middle of a response: the write fails and the slot is closed", lb.awaitClosed(closedBefore + 2));

  lb.settle();
  const idle: i32 = lb.connect(false);
  lb.settle();
  t.eqI32("a slot that has just moved is not idle", lb.plain.expire(monotonicNanos()), ZERO);
  t.eqI32("past idleTimeout it is closed", lb.plain.expire(monotonicNanos() + toI64(2000000000)), toI32(1));
  t.ok("and its client sees the end", lb.awaitEnd(idle) && lb.plain.busy() === 0);
  // A walk records when the soonest slot can be due, so calls before then
  // cost nothing however many slots there are, and a slot accepted after the
  // walk is still closed on time.
  const walks: i32 = lb.plain.expireScans;
  lb.plain.expire(monotonicNanos());
  lb.plain.expire(monotonicNanos());
  t.eqI32("an expire before any slot can be due walks no slot", lb.plain.expireScans, walks);
  const late: i32 = lb.connect(false);
  lb.settle();
  t.eqI32("a slot accepted after a walk is closed past idleTimeout", lb.plain.expire(monotonicNanos() + toI64(2000000000)), toI32(1));
  t.ok("and its client sees the end too", lb.awaitEnd(late) && lb.plain.busy() === 0);

  // A slowloris client keeps its slot moving, so it is never idle, but its
  // head never ends; a keep-alive client whose exchange is over has no head
  // to wait for, so the deadline leaves it alone.
  const kept: i32 = lb.connect(false);
  lb.send(kept, ascii("GET /hello HTTP/1.1\r\nHost: a\r\n\r\n"));
  lb.response(kept, false);
  const slow: i32 = lb.connect(false);
  lb.send(slow, ascii("GET /hello HTTP/1.1\r\n"));
  lb.settle();
  const slowSlot: i32 = plainTimedSlot(lb);
  const slowSince: i64 = slowSlot >= 0 ? lb.plain.connection(slowSlot).headSince : toI64(-1);
  lb.send(slow, ascii("Host: a\r\n"));
  lb.settle();
  t.ok(
    "a second piece of a head leaves its clock where the first piece started it",
    slowSlot >= 0 && lb.plain.connection(slowSlot).headTimed && lb.plain.connection(slowSlot).headSince === slowSince
  );
  // Each instant is counted from the head's own clock, not the wall's, so a
  // runner that stalls between the pieces does not age the head past the
  // 500 ms `headTimeout` before the first check.
  t.eqI32("a head that has just begun is not past headTimeout", lb.plain.expire(slowSince + toI64(250000000)), ZERO);
  t.eqI32(
    "a head still unfinished past headTimeout closes its slot, though the slot is not idle",
    lb.plain.expire(slowSince + toI64(750000000)),
    toI32(1)
  );
  t.ok("and its client sees the end, while the kept-alive client's slot stays open", lb.awaitEnd(slow) && lb.plain.busy() === 1);
  lb.plain.expire(monotonicNanos() + toI64(2000000000));
  lb.awaitEnd(kept);

  // A head that comes in pieces but ends within headTimeout is served, and
  // its slot then waits for the next head under the idle timeout alone.
  const patient: i32 = lb.connect(false);
  lb.send(patient, ascii("GET /hello HTTP/1.1\r\n"));
  lb.settle();
  lb.send(patient, ascii("Host: a\r\n\r\n"));
  t.eqStr("a head finished in pieces within headTimeout is answered", lb.response(patient, false).text(), "hello from nish/net/http1\n");
  t.eqI32("and its slot outlives headTimeout", lb.plain.expire(monotonicNanos() + toI64(750000000)), ZERO);
  // A kept-alive slot quiet past headTimeout waits for no head: a head clock
  // it starts later starts no sooner than now, so the slot is not yet due.
  // Counted from its last move instead, its bound was already past, and every
  // expire walked every slot while any keep-alive was that quiet.
  let quietSlot: i32 = -1;
  for (let k: i32 = 0; k < toI32(lb.plain.connections.length); k++) {
    if (lb.plain.holds(k)) {
      quietSlot = k;
    }
  }
  const quietAt: i64 = monotonicNanos() + toI64(750000000);
  t.ok(
    "a kept-alive slot quiet past headTimeout is due no sooner than later",
    quietSlot >= 0 && lb.plain.connection(quietSlot).expiresNoSooner(quietAt) > quietAt
  );
  lb.plain.expire(monotonicNanos() + toI64(2000000000));
  lb.awaitEnd(patient);

  // A head pipelined behind a request waits without a clock while that
  // exchange is open, and starts one when the exchange is over.
  const piped: i32 = lb.connect(false);
  lb.send(piped, ascii("GET /hello HTTP/1.1\r\nHost: a\r\n\r\nGET /hello HTTP/1.1\r\n"));
  t.eqStr("a request with an unfinished head pipelined behind it is answered", lb.response(piped, false).text(), "hello from nish/net/http1\n");
  lb.settle();
  t.eqI32(
    "and the pipelined head, still unfinished past headTimeout, closes the slot",
    lb.plain.expire(monotonicNanos() + toI64(750000000)),
    toI32(1)
  );
  t.ok("and its client sees the end", lb.awaitEnd(piped) && lb.plain.busy() === 0);

  const builtBefore: i32 = toI32(lb.plain.connections.length);
  const pool: i32[] = [];
  for (let k: i32 = 0; k < 4; k++) {
    pool.push(lb.connect(false));
  }
  lb.settle();
  t.eqI32("four clients fill the pool", lb.plain.busy(), toI32(4));
  t.eqI32("which builds no connection for them while they read nothing", toI32(lb.plain.connections.length), builtBefore);
  lb.hangUp(pool[1]);
  t.ok("one of them hangs up", lb.awaitClosed(lb.closed + 1) && lb.plain.busy() === 3);
  let freed: i32 = -1;
  for (let k: i32 = 0; k < 4; k++) {
    if (!lb.plain.holds(k)) {
      freed = k;
    }
  }
  pool[1] = lb.connect(false);
  lb.settle();
  t.ok("the slot it freed is the one the next connection takes", freed >= 0 && lb.plain.holds(freed) && lb.plain.busy() === 4);
  t.ok("rearm: a slot's interest as accepted needs no pollModify", !lb.plain.rearm(freed, H1_WANT_READ));
  t.ok("rearm: a new interest does, once", lb.plain.rearm(freed, H1_WANT_READ | H1_WANT_WRITE) && !lb.plain.rearm(freed, H1_WANT_READ | H1_WANT_WRITE));
  t.ok("rearm: H1_DONE is not interest", !lb.plain.rearm(freed, H1_WANT_READ | H1_WANT_WRITE | H1_DONE));
  t.ok("rearm: and back to what the loop holds", lb.plain.rearm(freed, H1_WANT_READ));
  const refusedBefore: i32 = lb.refused;
  const shed: i32 = lb.connect(false);
  t.ok("a fifth is accepted and shed", lb.awaitEnd(shed) && lb.refused === refusedBefore + 1);
  t.ok("and no slot or connection past the four is built", toI32(lb.plain.connections.length) === builtBefore && toI32(lb.plain.fds.length) === 4);
  for (const k of pool) {
    lb.send(k, ascii("GET /hello HTTP/1.1\r\nHost: a\r\nConnection: close\r\n\r\n"));
    lb.response(k, false);
  }
  lb.settle();
  t.ok("and they all close", lb.plain.busy() === 0);
  t.ok("rearm: a free slot never needs a pollModify", !lb.plain.rearm(ZERO, H1_WANT_WRITE) && !lb.plain.rearm(toI32(9), H1_WANT_WRITE));
  lb.growth = 0;
  lb.measuring = true;
  let churned: i32 = 0;
  for (let k: i32 = 0; k < 50; k++) {
    const c: i32 = lb.connect(false);
    lb.send(c, ascii("GET /hello HTTP/1.1\r\nHost: a\r\nConnection: close\r\n\r\n"));
    if (lb.response(c, false).status === 200 && lb.awaitEnd(c)) {
      churned = churned + 1;
    }
    lb.hangUp(c);
  }
  lb.settle();
  lb.measuring = false;
  t.eqI32("fifty connections, one after another, each answered", churned, toI32(50));
  t.ok(
    `every output buffer is back in the pool, and it made no more than the most slots ever writing at once (${lb.plain.outputs.made})`,
    lb.plain.outputs.made === toI32(lb.plain.outputs.free.length) && lb.plain.outputs.made <= lb.plain.size()
  );
  t.ok(`and accepting and freeing their slots moved the arena not at all (${lb.growth} bytes)`, lb.growth === toI64(0) && lb.plain.busy() === 0);
  t.ok(
    "a free slot answers H1_ERROR to next and done to the rest",
    lb.plain.next(ZERO) === H1_ERROR && (lb.plain.flush(ZERO) & H1_DONE) !== 0 && (lb.plain.readable(ZERO) & H1_DONE) !== 0 && lb.plain.fd(ZERO) === -1 && !lb.plain.holds(toI32(9))
  );
  t.ok("a slot out of range names the first connection", lb.plain.connection(toI32(9)) === lb.plain.connection(ZERO) && lb.plain.size() === 4);
  acceptOrder(t);
  tickedClock(t);
  neverBuilt(t);
  tlsAcceptOrder(t);
  tlsNeverBuilt(t);

  // --- 6. TLS -------------------------------------------------------------------------------------
  const s = new CheckTlsClient(lb);
  t.ok("a client offering http/1.1 completes the handshake, the server's signature and Finished verified", s.handshake([H1_ALPN]) && s.verified);
  t.eqStr("ALPN chose http/1.1", lb.secure.alpn(ZERO), "http/1.1");
  t.ok(
    "TLS: while slot 0 is open, a slot never built reads as a free one: not held, no descriptor, no ALPN, not refused, not slot 0's connection",
    toI32(lb.secure.connections.length) === 1 &&
      !lb.secure.holds(toI32(3)) &&
      lb.secure.fd(toI32(3)) === -1 &&
      lb.secure.alpn(toI32(3)) === "" &&
      !lb.secure.refused(toI32(3)) &&
      lb.secure.connection(toI32(3)) !== lb.secure.connection(ZERO) &&
      lb.secure.tls.connection(toI32(3)) !== lb.secure.tls.connection(ZERO)
  );
  s.send(get);
  t.eqStr("a GET over TLS", s.response(new ClientReader(false)).text(), "hello from nish/net/http1\n");
  const tlsExchange: string = `${get}POST /echo HTTP/1.1\r\nHost: a\r\nTransfer-Encoding: chunked\r\n\r\n4\r\nwarm\r\n0\r\n\r\n`;
  s.send(tlsExchange);
  s.response(new ClientReader(false));
  t.eqStr("a chunked POST echoed over TLS", s.response(new ClientReader(false)).text(), "warm");
  lb.growth = 0;
  lb.measuring = true;
  let tlsAnswered: i32 = 0;
  for (let k: i32 = 0; k < 50; k++) {
    s.send(tlsExchange);
    if (s.response(new ClientReader(false)).status === 200 && s.response(new ClientReader(false)).text() === "warm") {
      tlsAnswered = tlsAnswered + 1;
    }
  }
  lb.measuring = false;
  t.eqI32("fifty exchanges over TLS on the warmed slot", tlsAnswered, toI32(50));
  t.eqI32("and between them the TLS slot holds no output buffer", lb.secure.outputs.made - toI32(lb.secure.outputs.free.length), ZERO);
  t.ok(`and the arena did not move (${lb.growth} bytes)`, lb.growth === toI64(0));
  s.send("GET /hello HTTP/1.1\r\nHost: a\r\nConnection: close\r\n\r\n");
  s.response(new ClientReader(false));
  s.response(new ClientReader(false));
  t.ok("Connection: close over TLS ends with close_notify", s.alerts.join(",") === "1 0" && lb.awaitEnd(s.index));
  t.ok("then the end of the stream, not a reset, while the slot waits for the client to hang up", lb.peers[s.index].failure === 0 && lb.secure.busy() === 1);
  let lingerSlot: i32 = toI32(-1);
  for (let k: i32 = 0; k < toI32(lb.secure.connections.length); k++) {
    if (lb.secure.holds(k)) {
      lingerSlot = k;
    }
  }
  const lingerSince: i64 = lingerSlot >= 0 ? lb.secure.connection(lingerSlot).lastActive : toI64(-1);
  lb.send(s.index, ascii("x"));
  lb.settle();
  t.ok(
    "a byte the client trickles to the lingering slot is drained without moving its idle clock",
    lingerSlot >= 0 && lb.secure.tls.lingering(lingerSlot) && lb.secure.connection(lingerSlot).lastActive === lingerSince
  );
  t.eqI32("so idleTimeout still bounds the linger", lb.secure.expire(monotonicNanos() + toI64(2000000000)), toI32(1));
  t.ok("and the slot is closed", !lb.secure.holds(lingerSlot) && lb.secure.busy() === 0);

  const flood = new CheckTlsClient(lb);
  t.ok("a client that will flood the linger completes the handshake", flood.handshake([H1_ALPN]));
  flood.send("GET /hello HTTP/1.1\r\nHost: a\r\nConnection: close\r\n\r\n");
  flood.response(new ClientReader(false));
  t.ok("its Connection: close ends with close_notify, and the slot lingers", lb.awaitEnd(flood.index) && lb.secure.busy() === 1);
  const junk: u8[] = [];
  for (let k: i32 = 0; k < 70000; k++) {
    junk.push(toU8(120));
  }
  const closedBeforeFlood: i32 = lb.closed;
  lb.send(flood.index, junk);
  t.ok("a client that sends more than the linger limit after the close is closed anyway", lb.awaitClosed(closedBeforeFlood + 1) && lb.secure.busy() === 0);
  lb.hangUp(flood.index);

  const n = new CheckTlsClient(lb);
  const noAlpn: string[] = [];
  t.ok("a client offering no ALPN completes the handshake", n.handshake(noAlpn));
  n.send(get);
  t.eqStr("and is served HTTP/1.1", n.response(new ClientReader(false)).text(), "hello from nish/net/http1\n");
  lb.settle();
  t.eqI32("an idle TLS slot is closed past idleTimeout", lb.secure.expire(monotonicNanos() + toI64(2000000000)), toI32(1));
  t.ok("and its client sees the end", lb.awaitEnd(n.index) && lb.secure.busy() === 0);
  const tlsWalks: i32 = lb.secure.expireScans;
  lb.secure.expire(monotonicNanos());
  t.eqI32("a TLS expire before any slot can be due walks no slot", lb.secure.expireScans, tlsWalks);

  const sl = new CheckTlsClient(lb);
  sl.handshake(noAlpn);
  sl.send("GET /hello HTTP/1.1\r\n");
  settleLonger(lb);
  const slSlot: i32 = tlsTimedSlot(lb);
  const slSince: i64 = slSlot >= 0 ? lb.secure.connection(slSlot).headSince : toI64(-1);
  sl.send("Host: a\r\n");
  settleLonger(lb);
  t.ok(
    "a second TLS record of a head leaves its clock where it started",
    slSlot >= 0 && lb.secure.connection(slSlot).headTimed && lb.secure.connection(slSlot).headSince === slSince
  );
  // From the head's clock, as the plain head's checks are.
  t.eqI32("a TLS head that has just begun is not past headTimeout", lb.secure.expire(slSince + toI64(250000000)), ZERO);
  t.eqI32("a TLS head still unfinished past headTimeout closes its slot", lb.secure.expire(slSince + toI64(750000000)), toI32(1));
  t.ok("and its client sees the end", lb.awaitEnd(sl.index) && lb.secure.busy() === 0);

  // A record trickled a byte at a time hands the connection no plaintext
  // until it is whole, so the clock must start on its ciphertext.
  const rec = new CheckTlsClient(lb);
  rec.handshake(noAlpn);
  const sealed: u8[] = sealOne(rec.write, TLS_CONTENT_APPLICATION_DATA, ascii("GET /hello HTTP/1.1\r\nHost: a\r\n\r\n"), ZERO);
  lb.send(rec.index, range(sealed, ZERO, toI32(3)));
  settleLonger(lb);
  const recSlot: i32 = tlsTimedSlot(lb);
  const recSince: i64 = recSlot >= 0 ? lb.secure.connection(recSlot).headSince : toI64(-1);
  t.eqI32("a TLS record that has just begun is not past headTimeout", lb.secure.expire(recSince + toI64(250000000)), ZERO);
  t.eqI32(
    "a TLS record still unfinished past headTimeout closes its slot, though it has handed over no plaintext",
    lb.secure.expire(recSince + toI64(750000000)),
    toI32(1)
  );
  t.ok("and its client sees the end", lb.awaitEnd(rec.index) && lb.secure.busy() === 0);

  const h = new CheckTlsClient(lb);
  t.ok("a client offering only h2 completes the handshake", h.handshake(["h2"]));
  h.send(get);
  const refusedResponse = h.response(new ClientReader(false));
  t.ok("but ALPN h2 is shut down with close_notify, before any HTTP/1.1 byte", !refusedResponse.done && h.alerts.join(",") === "1 0" && toI32(h.plain.length) === 0);
  const closedBeforeRefusal: i32 = lb.closed;
  t.ok("then the end of the stream, not a reset", lb.awaitEnd(h.index) && lb.peers[h.index].failure === 0);
  lb.hangUp(h.index);
  t.ok("and closed once the client hangs up", lb.awaitClosed(closedBeforeRefusal + 1) && lb.secure.busy() === 0 && lb.secure.size() === 4);
  t.ok(
    "a free TLS slot answers H1_ERROR to next and done to flush",
    lb.secure.next(ZERO) === H1_ERROR && (lb.secure.flush(ZERO) & 16) !== 0 && lb.secure.fd(ZERO) === -1 && lb.secure.connection(toI32(9)) === lb.secure.connection(ZERO)
  );
  t.eqStr("with nothing gone wrong in the loop", lb.failure, "");
  t.ok("on the default config the slots lent their input and head buffers to the pools", lb.plain.inputs.made > 0 && lb.plain.heads.made > 0);
  lb.shutdown();

  // With idleInput, the default, a slot that has answered its request and has no byte of
  // the next lends its input and head buffers to the server's pools, and the
  // next request takes them back: the pools grow to the slots mid-request,
  // not to the connections open.
  const lendConfig: Http1Config = testConfig();
  const ll = new H1Loop(lendConfig, tcpConfig([H1_ALPN]), 4, ZERO, ZERO);
  ll.plain.date.pin(PINNED_MS);
  const l1: i32 = ll.connect(false);
  const l2: i32 = ll.connect(false);
  ll.send(l1, ascii(get));
  const lent1 = ll.response(l1, false);
  ll.send(l2, ascii(get));
  const lent2 = ll.response(l2, false);
  ll.settle();
  t.ok("two slots served one after the other share one input and one head buffer", lent1.status === 200 && lent2.status === 200 && ll.plain.inputs.made === 1 && ll.plain.heads.made === 1);
  t.ok(
    "and both rest with none of their own",
    ll.plain.inputs.free.length === 1 && ll.plain.connection(ZERO).parser.buf.length === 0 && ll.plain.connection(toI32(1)).parser.head.length === 0
  );
  ll.send(l1, ascii(`${get}${get}`));
  const again1 = ll.response(l1, false);
  const again2 = ll.response(l1, false);
  t.ok("a pipelined pair on a slot that lent its buffers is answered in order", again1.text() === hello.text() && again2.text() === hello.text());
  ll.settle();
  // A parked buffer is the connection's own empty array, not a fresh one:
  // `unpark` finds it by identity, without reading its length.
  const lc: Http1Connection = ll.plain.connection(ZERO);
  t.ok("a slot that lent its buffers holds its noOutput in their place", lc.parser.buf === lc.noOutput && lc.parser.body === lc.noOutput && lc.parser.head === lc.noOutput);
  const split: u8[] = ascii(get);
  ll.sendRange(l1, split, ZERO, toI32(9));
  ll.settle();
  t.ok("the first part of a request split across reads takes a lent buffer back", lc.parser.buf !== lc.noOutput && toI32(lc.parser.buf.length) === HTTP1_FIRST_INPUT && ll.plain.inputs.free.length === 0);
  ll.sendRange(l1, split, toI32(9), toI32(split.length));
  const splitRest = ll.response(l1, false);
  ll.settle();
  t.ok("and the rest of it is answered, the buffer lent again after", splitRest.text() === hello.text() && ll.plain.inputs.made === 1 && lc.parser.buf === lc.noOutput);
  // A request read whole in one feed that is longer than the lent input
  // buffer: the parser grows its own past it, and lends the grown one next.
  const longValue: string[] = [];
  for (let k: i32 = 0; k < 800; k++) {
    longValue.push("v");
  }
  const longBody: string[] = [];
  for (let k: i32 = 0; k < 300; k++) {
    longBody.push("b");
  }
  ll.send(l1, ascii(`POST /echo HTTP/1.1\r\nHost: a\r\nX-Long: ${longValue.join("")}\r\nContent-Length: 300\r\n\r\n${longBody.join("")}`));
  const grownReply = ll.response(l1, false);
  ll.settle();
  t.ok(
    "a request that grows past the lent input buffer is answered, and its slot lends the grown one",
    grownReply.text() === longBody.join("") && lc.parser.buf === lc.noOutput && toI32(ll.plain.inputs.free[ll.plain.inputs.free.length - 1].length) > HTTP1_FIRST_INPUT
  );
  ll.send(l2, ascii(get));
  t.ok("the next request on the other slot takes the grown buffer and is answered", ll.response(l2, false).text() === hello.text() && ll.plain.inputs.made === 1);
  ll.settle();
  t.eqI32("both slots resting with their buffers lent are closed past idleTimeout", ll.plain.expire(monotonicNanos() + toI64(2000000000)), toI32(2));
  t.ok(
    "and their clients see the end, what they lent still in the pools",
    ll.awaitEnd(l1) && ll.awaitEnd(l2) && ll.plain.busy() === 0 && ll.plain.inputs.free.length === 1 && ll.plain.heads.free.length === 1
  );
  const l3: i32 = ll.connect(false);
  ll.send(l3, ascii(get));
  t.ok("a peer on a freed slot is served from the pools", ll.response(l3, false).text() === hello.text() && ll.plain.inputs.made === 1 && ll.plain.heads.made === 1);
  const lendShake: string =
    "GET /ws HTTP/1.1\r\nHost: a\r\nConnection: Upgrade\r\nUpgrade: websocket\r\nSec-WebSocket-Version: 13\r\nSec-WebSocket-Key: dGhlIHNhbXBsZSBub25jZQ==\r\n\r\n";
  ll.settle();
  ll.send(l3, join([ascii(lendShake), clientFrame(WS_OP_TEXT, ascii("lent"))]));
  const lentSwitch = ll.response(l3, false);
  const ld = new WsDecoder(false, 1048576);
  t.ok("a WebSocket handshake on a slot that lent its buffers switches", lentSwitch.status === 101 && wsEvent(ll, l3, ld) === WS_MESSAGE && ld.dataLen === 4);
  const lentBye: u8[] | null = websocketClosePayload(toI32(1000), "bye");
  ll.send(l3, clientFrame(WS_OP_CLOSE, lentBye === null ? [] : lentBye));
  t.ok("and closes on a close", wsEvent(ll, l3, ld) === WS_CLOSE && ll.awaitEnd(l3));
  t.eqStr("with nothing gone wrong in that loop", ll.failure, "");
  ll.shutdown();

  // With idleInput off, a resting slot keeps its own buffers and the pools
  // make none.
  const keepConfig: Http1Config = testConfig();
  keepConfig.idleInput = false;
  const lk = new H1Loop(keepConfig, tcpConfig([H1_ALPN]), 4, ZERO, ZERO);
  lk.plain.date.pin(PINNED_MS);
  const k1: i32 = lk.connect(false);
  lk.send(k1, ascii(get));
  const restOff = lk.response(k1, false);
  lk.settle();
  t.ok(
    "without idleInput a resting slot keeps its input buffer",
    restOff.status === 200 && lk.plain.connection(ZERO).parser.buf.length > 0 && lk.plain.inputs.made === 0 && lk.plain.heads.made === 0
  );
  t.eqStr("with nothing gone wrong in the loop that keeps them", lk.failure, "");
  lk.shutdown();

  // --- 7. The connection alone ---------------------------------------------------------------------
  const config: Http1Config = testConfig();
  config.outputSize = 1024;
  const none: u8[][] = [];
  const fresh = new Http1Connection(config);
  t.eqI32("respond with no request is H1_CLOSED", fresh.respond(toI32(200), none, none, ZERO), H1_CLOSED);
  t.eqI32("so are write and end", fresh.write(ascii("x"), ZERO, toI32(1)) + fresh.end(), H1_CLOSED + H1_CLOSED);
  t.eqI32("so is acceptWebSocket", fresh.acceptWebSocket(""), H1_CLOSED);
  t.eqI32("and sendFrame and closeWebSocket on a slot that is not a WebSocket", fresh.sendFrame(true, WS_OP_TEXT, ascii("x"), ZERO, toI32(1)) + fresh.closeWebSocket(toI32(1000)), H1_CLOSED + H1_CLOSED);
  t.eqI32("an empty connection needs more", fresh.next(), H1_NEED_MORE);

  const g = new Driven(config, get);
  t.eqI32("a request reaches the program", g.event, H1_REQUEST);
  t.ok("a slot that has spoken only HTTP holds no WebSocket decoder and no pong buffer", g.conn.ws === null && g.conn.pong.length === 0);
  t.eqI32("refused: status 101 through respond", g.conn.respond(toI32(101), none, none, HTTP1_NO_BODY), H1_INVALID);
  t.eqI32("refused: status 99", g.conn.respond(toI32(99), none, none, ZERO), H1_INVALID);
  t.eqI32("refused: status 600", g.conn.respond(toI32(600), none, none, ZERO), H1_INVALID);
  t.eqI32("refused: a Connection field of the program's", g.conn.respond(toI32(200), [ascii("Connection")], [ascii("close")], ZERO), H1_INVALID);
  t.eqI32("refused: an Upgrade field", g.conn.respond(toI32(200), [ascii("upgrade")], [ascii("x")], ZERO), H1_INVALID);
  t.eqI32("refused: a CR in a value", g.conn.respond(toI32(200), [ascii("x")], [ascii("a\rb")], ZERO), H1_INVALID);
  t.eqI32("refused: no body on a 200 to a GET", g.conn.respond(toI32(200), none, none, HTTP1_NO_BODY), H1_INVALID);
  const huge: string[] = [];
  for (let k: i32 = 0; k < 900; k++) {
    huge.push("v");
  }
  t.eqI32("refused: a head larger than the output", g.conn.respond(toI32(200), [ascii("x")], [ascii(huge.join(""))], ZERO), H1_INVALID);
  t.eqI32("refused: acceptWebSocket on a request that is not a handshake", g.conn.acceptWebSocket(""), H1_INVALID);
  t.eqI32("nothing was written by any of them", g.conn.outputEnd, ZERO);
  t.eqI32("a response with a length", g.conn.respond(toI32(200), none, none, toI32(3)), ZERO);
  t.eqI32("refused: a second response", g.conn.respond(toI32(200), none, none, ZERO), H1_CLOSED);
  t.eqI32("refused: more body than the length", g.conn.write(ascii("abcd"), ZERO, toI32(4)), H1_INVALID);
  t.eqI32("refused: end while the length is owed", g.conn.end(), H1_INVALID);
  t.eqI32("an empty write takes nothing", g.conn.write(ascii("abc"), ZERO, ZERO), ZERO);
  t.eqI32("the body", g.conn.write(ascii("abc"), ZERO, toI32(3)), toI32(3));
  t.eqI32("the end", g.conn.end(), ZERO);
  t.eqI32("the request ends after", g.conn.next(), H1_END);
  t.eqI32("refused: end twice", g.conn.end(), H1_CLOSED);
  t.eqStr("what it sent", sent(g.conn), `HTTP/1.1 200 OK\r\n${PINNED_DATE}Content-Length: 3\r\n\r\nabc`);

  // A head pipelined behind an open exchange starts its clock from the
  // connection's last move when the exchange ends (`nextRequest`), which can
  // be before the `now` an `expire` passed while the exchange was open; so
  // the bound counts that clock from `lastActive`, not `now`.
  const behind = new Driven(config, "GET /hello HTTP/1.1\r\nHost: a\r\n\r\nGET /hello HTTP/1.1\r\n");
  const behindMoved: i64 = toI64(1000000000);
  behind.conn.lastActive = behindMoved;
  const behindBound: i64 = behind.conn.expiresNoSooner(behindMoved + toI64(400000000));
  behind.conn.respond(toI32(200), none, none, ZERO);
  behind.conn.end();
  behind.conn.next();
  behind.conn.next();
  t.ok(
    "a head pipelined behind an open exchange is due no later than its bound says",
    behind.conn.headTimed && behind.conn.headSince === behindMoved && behindBound <= behindMoved + toI64(500000000)
  );

  // A 663-byte response left unsent, then a pipelined request: no room for its head.
  const p = new Driven(config, `${get}${get}`);
  p.conn.respond(toI32(200), none, none, toI32(663));
  p.conn.write(patterned(toI32(663)), ZERO, toI32(663));
  p.conn.end();
  t.ok("the next pipelined request is read once the first is answered", p.conn.next() === H1_END && p.conn.next() === H1_REQUEST);
  t.eqI32("its head does not fit beside the unsent response: H1_AGAIN", p.conn.respond(toI32(200), none, none, ZERO), H1_AGAIN);
  t.eqI32("and the connection waits for the output", p.conn.next(), H1_NEED_MORE);
  t.eqI32("feed takes nothing while a write is held", p.conn.feed(ascii(get), ZERO, toI32(5)), ZERO);
  p.conn.consume(toI32(200));
  t.eqI32("until half the output is free", p.conn.next(), H1_NEED_MORE);
  p.conn.consume(toI32(1000));
  t.eqI32("then H1_WRITE", p.conn.next(), H1_WRITE);
  t.eqI32("and the head goes", p.conn.respond(toI32(200), none, none, ZERO), ZERO);

  // A chunked head that leaves less than the last chunk's five bytes.
  const tightValue: string[] = [];
  for (let k: i32 = 0; k < 677; k++) {
    tightValue.push("t");
  }
  const e = new Driven(config, get);
  t.eqI32("a chunked head that fills the output to four bytes", e.conn.respond(toI32(200), [ascii("x")], [ascii(tightValue.join(""))], HTTP1_CHUNKED), ZERO);
  t.eqI32("a write that cannot fit a chunk is H1_AGAIN", e.conn.write(ascii("abc"), ZERO, toI32(3)), H1_AGAIN);
  t.eqI32("and so is the last chunk", e.conn.end(), H1_AGAIN);
  e.conn.consume(toI32(2000));
  t.eqI32("H1_WRITE once it drains", e.conn.next(), H1_WRITE);
  t.eqI32("a write that only partly fits takes what fits", e.conn.write(patterned(toI32(800)), ZERO, toI32(800)), toI32(756));
  t.eqI32("and the last chunk still fits beside it", e.conn.end(), ZERO);

  const headRequest = new Driven(config, "HEAD /x HTTP/1.1\r\nHost: a\r\n\r\n");
  headRequest.conn.respond(toI32(200), none, none, HTTP1_CHUNKED);
  t.eqI32("a write to a response to HEAD takes everything", headRequest.conn.write(ascii("dropped"), ZERO, toI32(7)), toI32(7));
  headRequest.conn.end();
  t.eqStr("and sends no body, not even the last chunk", sent(headRequest.conn), `HTTP/1.1 200 OK\r\n${PINNED_DATE}Transfer-Encoding: chunked\r\n\r\n`);
  const ownDate = new Driven(config, get);
  ownDate.conn.respond(toI32(200), [ascii("DATE")], [ascii("Thu, 01 Jan 1970 00:00:00 GMT")], ZERO);
  ownDate.conn.end();
  t.eqStr(
    "a program's own date field, in any case, is the response's only Date",
    sent(ownDate.conn),
    "HTTP/1.1 200 OK\r\nDATE: Thu, 01 Jan 1970 00:00:00 GMT\r\nContent-Length: 0\r\n\r\n"
  );
  for (const name of ["date", "dAtE"]) {
    const own = new Driven(config, get);
    own.conn.respond(toI32(200), [ascii(name)], [ascii("x")], ZERO);
    own.conn.end();
    t.eqStr(`and so is one named ${name}`, sent(own.conn), `HTTP/1.1 200 OK\r\n${name}: x\r\nContent-Length: 0\r\n\r\n`);
  }
  const early = new Driven(config, get);
  early.conn.respond(toI32(103), none, none, HTTP1_NO_BODY);
  early.conn.respond(toI32(200), none, none, ZERO);
  early.conn.end();
  t.eqStr(
    "an interim 1xx carries no Date, and the final status after it does",
    sent(early.conn),
    `HTTP/1.1 103 Status\r\n\r\nHTTP/1.1 200 OK\r\n${PINNED_DATE}Content-Length: 0\r\n\r\n`
  );
  const noContent = new Driven(config, get);
  t.ok("a 204 takes HTTP1_NO_BODY", noContent.conn.respond(toI32(204), none, none, HTTP1_NO_BODY) === 0 && noContent.conn.end() === 0);
  const toClose = new Driven(config, "GET / HTTP/1.0\r\n\r\n");
  toClose.conn.respond(toI32(200), none, none, HTTP1_CHUNKED);
  toClose.conn.write(ascii("to the close"), ZERO, toI32(12));
  toClose.conn.end();
  toClose.conn.next();
  t.ok("a body sent to the close ends the connection with its exchange", toClose.conn.next() === H1_NEED_MORE && toClose.conn.isDone() === false);
  sent(toClose.conn);
  t.ok("once sent", toClose.conn.isDone());

  const refusal = new Driven(config, "GET / HTTP/1.1\r\n\r\n");
  t.ok(
    "a refused request is H1_ERROR with its status, and the response is queued",
    refusal.event === H1_ERROR && refusal.conn.status === 400 && outputStatus(refusal.conn) === 400
  );
  t.ok("H1_ERROR is final and nothing more is read", refusal.conn.next() === H1_ERROR && refusal.conn.inputRoom() === 0 && refusal.conn.respond(toI32(200), none, none, ZERO) === H1_CLOSED);

  const ws = new Driven(config, handshake);
  t.eqI32("refused: a protocol that is not a token", ws.conn.acceptWebSocket("a\r\nb"), H1_INVALID);
  t.eqI32("the handshake is accepted", ws.conn.acceptWebSocket("chat"), ZERO);
  t.eqI32("refused: answering it twice", ws.conn.respond(toI32(200), none, none, ZERO), H1_CLOSED);
  t.ok("the slot reads frames once the request has ended", ws.conn.next() === H1_END && ws.conn.next() === H1_NEED_MORE && ws.conn.isWebSocket());
  t.ok("the 101 names the protocol", toI32(sent(ws.conn).indexOf("\r\nSec-WebSocket-Protocol: chat\r\n")) > 0);
  t.eqI32("refused: sendFrame with a close", ws.conn.sendFrame(true, WS_OP_CLOSE, ascii(""), ZERO, ZERO), H1_INVALID);
  t.eqI32("refused: a frame larger than the output", ws.conn.sendFrame(true, WS_OP_BINARY, patterned(toI32(1000)), ZERO, toI32(1000)), H1_INVALID);
  t.eqI32("refused: a fragmented ping", ws.conn.sendFrame(false, WS_OP_PING, ascii(""), ZERO, ZERO), H1_INVALID);
  t.eqI32("a frame", ws.conn.sendFrame(true, WS_OP_BINARY, patterned(toI32(700)), ZERO, toI32(700)), ZERO);
  t.eqI32("one that does not fit beside it is H1_AGAIN", ws.conn.sendFrame(true, WS_OP_BINARY, patterned(toI32(100)), ZERO, toI32(100)), H1_AGAIN);
  ws.conn.consume(toI32(2000));
  t.eqI32("H1_WRITE once it drains", ws.conn.next(), H1_WRITE);
  const ping: u8[] = clientFrame(WS_OP_PING, ascii("hi"));
  ws.conn.feed(ping, ZERO, toI32(ping.length));
  t.ok("a ping is answered by the connection", ws.conn.next() === H1_NEED_MORE && sentHex(ws.conn) === "8a026869");
  const pong: u8[] = clientFrame(WS_OP_PONG, ascii("hi"));
  const text: u8[] = clientFrame(WS_OP_TEXT, ascii("yo"));
  ws.conn.feed(join([pong, text]), ZERO, toI32(pong.length + text.length));
  t.ok("a pong is read past, and a message reaches the program", ws.conn.next() === H1_WS_MESSAGE && ws.conn.dataLength === 2 && ws.conn.opcode === WS_OP_TEXT);
  t.eqI32("refused: closeWebSocket with 1005", ws.conn.closeWebSocket(WS_CLOSE_NO_STATUS), H1_INVALID);
  t.eqI32("closeWebSocket sends the close", ws.conn.closeWebSocket(toI32(1001)), ZERO);
  t.ok("and the connection is done once it is sent", sentHex(ws.conn) === "880203e9" && ws.conn.isDone() && ws.conn.next() === H1_NEED_MORE);
  acceptsFlat(t, config, handshake);
  endsFlat(t, config, handshake);
  reasonOptIn(t, config, handshake);
  abandonedAccepts(t, config, handshake);
  controlsFit(t, handshake, ZERO);
  controlsFit(t, handshake, toI32(45));
  controlsFit(t, handshake, toI32(116));

  const wsEnd = new Driven(config, handshake);
  wsEnd.conn.acceptWebSocket("");
  wsEnd.conn.next();
  wsEnd.conn.next();
  wsEnd.conn.endInput();
  t.ok("a WebSocket whose stream ends is done", wsEnd.conn.next() === H1_NEED_MORE && sent(wsEnd.conn) !== "" && wsEnd.conn.isDone());
  const wsPeerClose = new Driven(config, handshake);
  wsPeerClose.conn.acceptWebSocket("");
  wsPeerClose.conn.next();
  wsPeerClose.conn.next();
  sent(wsPeerClose.conn);
  const empty: u8[] = clientFrame(WS_OP_CLOSE, ascii(""));
  wsPeerClose.conn.feed(empty, ZERO, toI32(empty.length));
  t.ok(
    "a close with no status is H1_WS_CLOSE with 1005, answered with an empty close",
    wsPeerClose.conn.next() === H1_WS_CLOSE && wsPeerClose.conn.status === 1005 && sentHex(wsPeerClose.conn) === "8800"
  );

  // The largest caps the constructor accepts fit the buffers a peer fills,
  // which stop growing at 2^30: a whole frame of maxMessage bytes, and the
  // longest request line beside the longest header section.
  const widest: Http1Config = testConfig();
  widest.maxMessage = 1073741810;
  widest.maxTarget = 1073740756;
  widest.maxHeaderBytes = 1024;
  const edge = new Driven(widest, handshake);
  t.ok("the largest maxMessage and maxTarget + maxHeaderBytes are accepted", edge.event === H1_REQUEST && edge.conn.inputLimit() === 1073740800);
  edge.conn.acceptWebSocket("");
  edge.conn.next();
  edge.conn.next();
  t.ok("and an upgraded slot buffers at most 2^30 bytes, what WsDecoder's input can hold", edge.conn.isWebSocket() && edge.conn.inputLimit() === 1073741824);

  const aborted = new Driven(config, get);
  aborted.conn.abort();
  t.ok("an aborted connection is done at once", aborted.conn.isDone() && aborted.conn.next() === H1_ERROR);

  const body = new Driven(config, "POST / HTTP/1.1\r\nHost: a\r\nContent-Length: 4\r\n\r\nab");
  t.ok("a body event is a window onto the parser's buffer", body.conn.next() === H1_BODY && body.conn.dataLength === 2);
  body.conn.endInput();
  t.ok("a body cut by the end of the stream ends the connection", body.conn.next() === H1_NEED_MORE && body.conn.isDone());

  // park and unpark alone: what a resting connection gives back, and what it keeps.
  const lending = new Http1Connection(config);
  lending.date.pin(PINNED_MS);
  const inputs = new Http1OutputPool(HTTP1_FIRST_INPUT);
  const heads = new Http1OutputPool(HTTP1_FIRST_HEAD);
  lending.inputs = inputs;
  lending.heads = heads;
  t.ok("a connection never fed holds no input or head buffer", lending.parser.buf.length === 0 && lending.parser.head.length === 0);
  const twice: u8[] = ascii(`${get}GE`);
  lending.feed(twice, ZERO, toI32(twice.length));
  t.ok("its first byte takes one of each from the pools", lending.next() === H1_REQUEST && inputs.made === 1 && heads.made === 1);
  lending.park();
  t.ok("a connection with a request open keeps them", lending.parser.buf.length > 0 && inputs.free.length === 0);
  lending.respond(toI32(204), none, none, HTTP1_NO_BODY);
  lending.end();
  t.eqI32("answered at its head, the request still ends", lending.next(), H1_END);
  t.eqI32("the next request's first bytes wait", lending.next(), H1_NEED_MORE);
  lending.park();
  t.ok("so do they while a byte of the next request is unread", lending.parser.buf.length > 0 && inputs.free.length === 0);
  const rest: u8[] = ascii(get.substring(2));
  lending.feed(rest, ZERO, toI32(rest.length));
  t.eqI32("which is read whole", lending.next(), H1_REQUEST);
  lending.respond(toI32(204), none, none, HTTP1_NO_BODY);
  lending.end();
  lending.next();
  lending.next();
  lending.park();
  t.ok("and once nothing is open or unread both go back", lending.parser.buf.length === 0 && lending.parser.head.length === 0 && inputs.free.length === 1 && heads.free.length === 1);
  const third: u8[] = ascii(get);
  lending.feed(third, ZERO, toI32(third.length));
  t.ok("the next byte takes them again, making none", lending.next() === H1_REQUEST && lending.parser.targetIs("/hello") && inputs.made === 1 && inputs.free.length === 0);
  return t.done();
};
