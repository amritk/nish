// The HTTP/2 site of `net_http_fetch_tls`'s servers: `nish/net/http2-tls`
// with the good certificate, offering `h2` alone by ALPN, so a client that
// does not offer it has its handshake refused. Every response carries
// `x-conn`, the number of the connection it came on. A path not listed here
// answers its request line and, for a body, how many bytes it had and the
// sum of them.
//
// `/fields` echoes the request's fields, `/trailers` ends with a trailer
// section, `/interim` sends a 103 first, `/moved` is a 302 to `/landed` and
// `/away` one to the good HTTP/1.1 site, `/big` is `H2_BIG` bytes, `/gzip`
// 100000 bytes in a gzip coding, `/empty` a 204. `/last` answers, then sends
// a GOAWAY; `/drop` answers, then drops the connection; `/cut` drops it half
// way through a body and `/reset` resets the stream there; `/refuse` resets
// every request with REFUSED_STREAM and `/refuse-once` only the first since
// a request that was answered; `/early` answers a request before its body;
// `/silent` never answers and `/stall` stops in the middle of its body.
// `/late-end`, for a HEAD, and `/unmodified`, a 304, have a length of 1234 and
// end with an empty DATA frame instead of with their head.
// `/interims-N` sends N 103s first, `/many-N` a head of N fields, `/wide` one
// of `H2_WIDE` bytes, `/wide-trailers` a trailer section of as many and
// `/heavy-N` a head of N fields of `H2_HEAVY` bytes each. `limits.ts` has the
// `/limits-` paths.
// `/refusals` answers how many requests to `/refuse` came since the last time.
// `/pings` never answers and sends a PING every 50 ms. `/idle` is answered as
// usual, and `/goodbye`, on another connection, first sends the one that asked
// for `/idle` the GOAWAY of a graceful shutdown (RFC 9113 §6.8), which names no
// last stream yet, so a request written after it is still answered. `/shut`
// closes the connection, close_notify included, instead of answering.

import { monotonicNanos } from "nish:process";
import { netLocalPort, netShutdown, pollAdd, pollModify, tcpListen } from "nish:net";
import { Secret, secret, wipe } from "nish:secret";
import { DEFLATE_FAST, compressBound } from "nish/compress/deflate";
import { gzipCompress } from "nish/compress/gzip";
import { TlsServerConfig } from "nish/net/tls";
import { TLS_SIGNATURE_ECDSA_SECP256R1_SHA256 } from "nish/net/tls/codec";
import { TLS_RECORD_DONE, TLS_RECORD_SIGN } from "nish/net/tls/record-server";
import { httpFieldBytes } from "nish/net/http-fields";
import { H2_AGAIN, H2_DATA, H2_ERROR, H2_NEED_MORE, H2_REQUEST, H2_TRAILERS, Http2Config, Http2Connection } from "nish/net/http2";
import { H2_ALPN, Http2TlsServer } from "nish/net/http2-tls";
import { leafPrivate, serverEphemeral, serverRandom } from "../net_tls_common/server";
import { goodLeaf } from "./certs";
import { limitsHttp2, limitsOf, sendAll } from "./limits";

/** The poll tokens of the site's listener and of its slot 0. */
export const H2_LISTEN: i32 = 30;
export const H2_SLOT: i32 = 2000;
/** How many bytes `/big` is: more than any window the client gives out. */
export const H2_BIG: i32 = 3000000;
/** The size of the value `/wide` sends in its head. */
export const H2_WIDE: i32 = 8000;
/** The size of each value `/heavy-N` sends. */
const H2_HEAVY: i32 = 310;
/**
 * The size of one field of a GET of `/head-room` whose head fits the
 * client's output of 65536 bytes only once the preface, SETTINGS and
 * WINDOW_UPDATE a new connection starts with, 76 bytes, are sent, and of one
 * whose head fits it at no time.
 */
export const H2_HEAD_ROOM: i32 = 65165;
export const H2_LONG_HEAD: i32 = 100000;

/** A field value of `n` bytes, which Huffman coding would only lengthen. */
export const headFill = (n: i32): string => {
  const out: u8[] = [];
  for (let i: i32 = 0; i < n; i++) {
    out.push(126);
  }
  return String.fromBytes(out, 0, toI32(out.length));
};

const H2_SLOTS: i32 = 16;
const REFUSED_STREAM: i32 = 7;
const INTERNAL_ERROR: i32 = 2;

/** The number a path ends in after `-`, 0 for none. */
const numberOf = (path: string): i32 => {
  let n: i32 = 0;
  for (let i: i32 = path.indexOf("-") + 1; i > 0 && i < toI32(path.length); i++) {
    n = (n * 10 + path.charCodeAt(i) - 48) % 100000;
  }
  return n;
};

/** What the site answers a request to `path` whose body is `body`. */
export const echoed = (method: string, path: string, body: u8[]): string => {
  let sum: i32 = 0;
  for (let i: i32 = 0; i < toI32(body.length); i++) {
    sum = (sum + toI32(body[i])) % 1000003;
  }
  return `${method} ${path} HTTP/2 ${toI32(body.length)} bytes sum ${sum}`;
};

const text = (b: u8[]): string => String.fromBytes(b, 0, toI32(b.length));

/** What one connection is answering: its client sends one request at a time. */
class H2Slot {
  path: string = "";
  method: string = "";
  out: u8[] = [];
  id: i32 = 0;
  stream: i32 = 0;
  at: i32 = 0;
  received: i32 = 0;
  sum: i32 = 0;
  writing: boolean = false;
}

export class H2Site {
  server: Http2TlsServer;
  slots: H2Slot[];
  loop: i32;
  listener: i32;
  port: i32;
  /** The port of the HTTP/1.1 site `/away` sends its client to. */
  goodPort: i32;
  connections: i32 = 0;
  refused: boolean = false;
  /** How many requests to `/refuse` came since `/refusals` was last asked for. */
  refusals: i32 = 0;
  /** When the last PINGs were sent. */
  pinged: i64 = toI64(0);

  constructor(loop: i32, goodPort: i32) {
    const none: u8[] = [];
    const config: TlsServerConfig = {
      certificateChain: [goodLeaf()],
      alpn: [H2_ALPN],
      quicTransportParameters: none,
      extraExtensions: none,
      signatureScheme: TLS_SIGNATURE_ECDSA_SECP256R1_SHA256,
      quic: false,
    };
    this.loop = loop;
    this.goodPort = goodPort;
    this.listener = tcpListen("127.0.0.1", 0, 8);
    this.port = netLocalPort(this.listener);
    const settings: Http2Config = new Http2Config();
    // Room for a request's head of `H2_LONG_HEAD` and for a response's of `/heavy-210`.
    settings.maxHeaderListSize = 120000;
    settings.maxHeaderBlock = 120000;
    settings.outputSize = 120000;
    this.server = new Http2TlsServer(config, settings, this.listener, H2_SLOTS);
    this.slots = [];
    for (let i: i32 = 0; i < H2_SLOTS; i++) {
      this.slots.push(new H2Slot());
    }
    pollAdd(loop, this.listener, 1, H2_LISTEN);
  }

  accept(): void {
    let slot: i32 = this.server.accept(serverRandom(), serverEphemeral());
    while (slot >= 0 && slot < H2_SLOTS) {
      this.connections += 1;
      this.slots[slot] = new H2Slot();
      this.slots[slot].id = this.connections;
      pollAdd(this.loop, this.server.fd(slot), 1, H2_SLOT + slot);
      slot = this.server.accept(serverRandom(), serverEphemeral());
    }
  }

  /** A slot's socket is ready: drive it, sign when asked, answer what it read, close it once it is done. */
  drive(slot: i32, events: i32): void {
    if (!this.server.holds(slot)) {
      return;
    }
    let wants: i32 = (events & 5) !== 0 ? this.server.readable(slot) : this.server.writable(slot);
    if ((wants & TLS_RECORD_SIGN) !== 0) {
      const key: Secret<u8[]> = secret(leafPrivate());
      wants = this.server.signP256(slot, key);
      wipe(key);
    }
    const s: H2Slot = this.slots[slot];
    const conn: Http2Connection = this.server.connection(slot);
    let event: i32 = this.server.next(slot);
    // `next` can answer H2_NEED_MORE inside a long head while TLS still holds the
    // rest of it, which no event of the socket announces: ask again before waiting.
    let idle: i32 = 0;
    while (event !== H2_ERROR && idle < 8) {
      idle = event === H2_NEED_MORE ? idle + 1 : 0;
      if (event !== H2_NEED_MORE && !this.answer(slot, s, conn, event)) {
        // Gone without a close_notify.
        this.server.flush(slot);
        this.server.tls.connection(slot).abort();
        this.server.close(slot);
        return;
      }
      event = this.server.next(slot);
    }
    wants = this.server.flush(slot);
    for (let pass: i32 = 0; pass < 4096 && this.server.holds(slot) && this.push(conn, s); pass++) {
      wants = this.server.flush(slot);
    }
    // A response sent behind the server's back leaves its stream open there, so the server waits for more.
    const over: boolean = conn.inputEnded && s.path.startsWith("/limits-");
    if (over || (wants & TLS_RECORD_DONE) !== 0) {
      this.server.close(slot);
      return;
    }
    pollModify(this.loop, this.server.fd(slot), wants & 3, H2_SLOT + slot);
  }

  /** Sends `frame` on a slot's connection behind the HTTP/2 server's back, for what it has no call to send. */
  raw(slot: i32, frame: u8[]): void {
    this.server.flush(slot);
    this.server.tls.connection(slot).write(frame, 0, toI32(frame.length));
    this.server.tls.flush(slot);
  }

  /** Sends a PING on every connection that asked for `/pings`, at most once in 50 ms. */
  tick(): void {
    const now: i64 = monotonicNanos();
    if (now - this.pinged < toI64(50000000)) {
      return;
    }
    this.pinged = now;
    for (let slot: i32 = 0; slot < H2_SLOTS; slot++) {
      if (this.server.holds(slot) && this.slots[slot].path === "/pings") {
        this.raw(slot, [0, 0, 8, 6, 0, 0, 0, 0, 0, 1, 2, 3, 4, 5, 6, 7, 8]);
      }
    }
  }

  /** Writes what the windows and the output take of the response owed; whether that was anything. */
  push(conn: Http2Connection, s: H2Slot): boolean {
    if (!s.writing) {
      return false;
    }
    const length: i32 = toI32(s.out.length);
    const n: i32 = conn.writeData(s.stream, s.out, s.at, length - s.at, true);
    if (n < 0) {
      s.writing = n === H2_AGAIN;
      return false;
    }
    s.at += n;
    s.writing = s.at < length;
    return true;
  }

  /** Sends a `status` response head on `s`'s stream, with `x-conn` and one more field. */
  head(conn: Http2Connection, s: H2Slot, status: i32, name: string, value: string, end: boolean): void {
    conn.respond(s.stream, status, [httpFieldBytes("x-conn"), httpFieldBytes(name)], [httpFieldBytes(`${s.id}`), httpFieldBytes(value)], end);
  }

  /** Answers 200 with the body `out`. */
  reply(conn: Http2Connection, s: H2Slot, out: u8[]): void {
    this.head(conn, s, 200, "server", "h2", false);
    s.out = out;
    s.at = 0;
    s.writing = true;
    this.push(conn, s);
  }

  /** Takes one event of a slot's connection; false when the connection is to be dropped. */
  answer(slot: i32, s: H2Slot, conn: Http2Connection, event: i32): boolean {
    if (event === H2_REQUEST) {
      s.stream = conn.stream;
      s.path = text(conn.fields.path);
      s.method = text(conn.fields.method);
      s.received = 0;
      s.sum = 0;
      if (s.path === "/early") {
        this.reply(conn, s, httpFieldBytes("early"));
        return true;
      }
      return conn.endStream ? this.whole(slot, s, conn) : true;
    }
    if (conn.stream !== s.stream || s.path === "/early") {
      return true;
    }
    if (event === H2_DATA) {
      for (let i: i32 = 0; i < conn.dataLength; i++) {
        s.sum = (s.sum + toI32(conn.data[conn.dataStart + i])) % 1000003;
      }
      s.received += conn.dataLength;
      return conn.endStream ? this.whole(slot, s, conn) : true;
    }
    return event === H2_TRAILERS ? this.whole(slot, s, conn) : true;
  }

  /** The request on `s` is whole: answers it; false when the connection is to be dropped. */
  whole(slot: i32, s: H2Slot, conn: Http2Connection): boolean {
    const path: string = s.path;
    if (path === "/silent" || path === "/pings") {
      return true;
    }
    if (path === "/shut") {
      this.server.flush(slot);
      this.server.tls.connection(slot).close();
      this.server.tls.flush(slot);
      return true;
    }
    if (path === "/refuse") {
      this.refusals += 1;
    }
    if (path === "/refuse" || (path === "/refuse-once" && !this.refused)) {
      this.refused = true;
      conn.reset(s.stream, REFUSED_STREAM);
      return true;
    }
    this.refused = false;
    if (path.startsWith("/limits-")) {
      this.server.flush(slot);
      sendAll(this.server.tls, slot, limitsHttp2(limitsOf(path), s.stream));
      return true;
    }
    for (let i: i32 = 0; path === "/goodbye" && i < H2_SLOTS; i++) {
      if (this.server.holds(i) && this.slots[i].path === "/idle") {
        this.raw(i, [0, 0, 8, 7, 0, 0, 0, 0, 0, 127, 255, 255, 255, 0, 0, 0, 0]);
      }
    }
    if (path === "/cut" || path === "/reset" || path === "/stall") {
      this.head(conn, s, 200, "content-length", "10", false);
      conn.writeData(s.stream, httpFieldBytes("half."), 0, 5, false);
      if (path === "/cut") {
        // Only the write side ends: a close with bytes of the client's unread is a reset, which the
        // client would report instead of the missing close_notify.
        this.server.flush(slot);
        netShutdown(this.server.fd(slot), 1);
        return true;
      }
      if (path === "/reset") {
        this.server.flush(slot);
        conn.reset(s.stream, INTERNAL_ERROR);
      }
      return true;
    }
    if (path === "/late-end" || path === "/unmodified") {
      this.head(conn, s, path === "/late-end" ? 200 : 304, "content-length", "1234", false);
      conn.writeData(s.stream, httpFieldBytes(""), 0, 0, true);
    } else if (s.method === "HEAD") {
      this.head(conn, s, 200, "content-length", "1234", true);
    } else if (path === "/empty") {
      this.head(conn, s, 204, "server", "h2", true);
    } else if (path === "/moved") {
      this.head(conn, s, 302, "location", "/landed", true);
    } else if (path === "/away") {
      this.head(conn, s, 302, "location", `https://localhost:${this.goodPort}/crossed`, true);
    } else if (path === "/trailers") {
      this.head(conn, s, 200, "trailer", "x-after", false);
      conn.writeData(s.stream, httpFieldBytes("before"), 0, 6, false);
      conn.writeTrailers(s.stream, [httpFieldBytes("x-after")], [httpFieldBytes("late")]);
    } else if (path === "/wide-trailers") {
      const wide: u8[] = new Array<u8>(H2_WIDE);
      wide.fill(toU8(97));
      this.head(conn, s, 200, "trailer", "x-after", false);
      conn.writeTrailers(s.stream, [httpFieldBytes("x-after")], [wide]);
    } else if (path === "/refusals") {
      this.reply(conn, s, httpFieldBytes(`${this.refusals}`));
      this.refusals = 0;
    } else if (path.startsWith("/heavy-")) {
      const heavy: u8[] = new Array<u8>(H2_HEAVY);
      heavy.fill(toU8(97));
      const names: u8[][] = [];
      const values: u8[][] = [];
      for (let i: i32 = 0; i < numberOf(path); i++) {
        names.push(httpFieldBytes("x"));
        values.push(heavy);
      }
      conn.respond(s.stream, 200, names, values, true);
    } else if (path === "/gzip") {
      const plain: u8[] = new Array<u8>(100000);
      plain.fill(toU8(97));
      const packed: u8[] = new Array<u8>(compressBound(toI32(plain.length)) + 32);
      const end: i32 = gzipCompress(plain, 0, toI32(plain.length), packed, 0, DEFLATE_FAST);
      this.head(conn, s, 200, "content-encoding", "gzip", false);
      conn.writeData(s.stream, packed, 0, end, true);
    } else if (path === "/big") {
      const big: u8[] = new Array<u8>(H2_BIG);
      for (let i: i32 = 0; i < toI32(big.length); i++) {
        big[i] = toU8(i % 251);
      }
      this.reply(conn, s, big);
    } else if (path.startsWith("/many-")) {
      const names: u8[][] = [];
      const values: u8[][] = [];
      for (let i: i32 = 0; i < numberOf(path); i++) {
        // One is the date, which the server otherwise adds.
        names.push(httpFieldBytes(i === 0 ? "date" : "x"));
        values.push(httpFieldBytes("1"));
      }
      conn.respond(s.stream, 200, names, values, true);
    } else if (path === "/wide") {
      const wide: u8[] = new Array<u8>(H2_WIDE);
      wide.fill(toU8(97));
      conn.respond(s.stream, 200, [httpFieldBytes("x-wide")], [wide], true);
    } else if (path === "/fields") {
      let list: string = `:authority=${text(conn.fields.authority)}\n`;
      for (let i: i32 = 0; i < toI32(conn.fields.names.length); i++) {
        list = `${list}${text(conn.fields.names[i])}=${text(conn.fields.values[i])}\n`;
      }
      this.reply(conn, s, httpFieldBytes(list));
    } else {
      if (path === "/interim") {
        this.head(conn, s, 103, "link", "</a.css>", false);
      }
      for (let i: i32 = 0; path.startsWith("/interims-") && i < numberOf(path); i++) {
        this.head(conn, s, 103, "link", "</a.css>", false);
      }
      const body: string = s.received > 0 ? ` ${s.received} bytes sum ${s.sum}` : "";
      this.reply(conn, s, httpFieldBytes(`${s.method} ${path} HTTP/2${body}`));
    }
    if (path === "/last") {
      conn.goaway();
    }
    return path !== "/drop";
  }
}
