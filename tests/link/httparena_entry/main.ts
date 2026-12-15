// The HttpArena entry (bench/httparena) against the rules HttpArena's
// validate.sh applies to the profiles it serves, over loopback. The test runs
// itself as `serve`, `arenaMain` with one worker on ports the kernel picks on
// 0.0.0.0, as HttpArena runs it, and the eight-item dataset beside this file,
// and as `pg`, the stand-in PostgreSQL of pg.ts that `DATABASE_URL` names; the
// driver is a plain client of the server:
//
//   1. GET /baseline11 with a random `a` and `b` answers their sum,
//      `text/plain`; a POST adds its body's number, sent with
//      `Content-Length`, with a lower-cased `content-length`, and chunked.
//   2. A request split inside its request line, after the request line, and
//      between its head and its body is answered as one.
//   3. 16 pipelined requests in one write, /pipeline and /baseline11 by
//      turns, are answered in the order sent: `ok`, then each its own sum.
//   4. 32 overlapping /delay requests on 32 connections, watched together,
//      are each answered with their own `ms`, none before that long since it
//      was sent, and all of them in well under the time the delays add up to:
//      the timer holds them, not the loop. /delay/abc answers 400.
//   5. /json/2?m=3 without Accept-Encoding is the exact body, uncompressed,
//      `application/json`; with `Accept-Encoding: gzip` it is gzip, whose
//      inflation is that body. /json/abc answers 400, and an `m` of 18
//      digits is capped, not an overflow.
//   6. /async-db answers the stand-in's rows priced in [min, max] as the
//      exact body, past the limit's row; without parameters ids 1 to 5,
//      the rows its default min 10 and max 50 select; without a limit, 50 of
//      60 rows in range; its limit clamped to 1 .. 50; and, with the query
//      refused, 200 `application/json` with no items. pg.ts refuses a Parse of
//      any text but the spec's query, so a wrong query fails the exact bodies.
//   7. Another path answers 404.
//   8. Over h2c with prior knowledge, /baseline2 answers `:status` 200 and the
//      sum, and /json/2?m=3 the exact body; unary-grpc's
//      benchmark.BenchmarkService/GetSum with a random `a` and `b` answers a
//      SumReply holding their sum and trailers carrying `grpc-status` 0; a
//      SumRequest whose field 1 is not a varint answers `grpc-status` 3, and
//      one whose sum is past int32's range `grpc-status` 11; a negative
//      operand, a 10-byte varint, sums to a negative reply.
//   9. connections-1m's addresses: GET /baseline11?a=13&b=42 answers 55 on
//      127.0.0.2, on 127.0.0.32 (the last of the 32 its load generator
//      spreads over) and on 127.0.0.160 (validate.sh's); connections-1m-tls's:
//      over TLS 1.3 on the TLS port, the same GET answers 55 on 127.0.0.2 and
//      on 127.0.0.32, the two validate.sh asks. A host whose loopback does not
//      hold an address (no UDP socket binds it) records a skip for it.
//  10. Held connections: 200 keep-alive connections, each answered once, are
//      held idle for 6 s, past the 5 s no idle close may fall under, and each
//      is answered again; `arenaSlots` sizes a worker's HTTP/1.1 slots at its
//      share of the million with headroom, between 16384 and 1048576, and a
//      `slots` above 0 as given; no workers counts as one, a share rounds up,
//      and each clamp is checked on both sides of its edge.
//  11. json-tls and 8gbit, over TLS 1.3 on the third port with the RSA-2048
//      pair the driver hands the entry, as HttpArena mounts /certs: the
//      handshake offers `http/1.1` and settles on it with a TLS 1.3 suite, the
//      server's chain is that one certificate and its RSA-PSS signature
//      verifies under its key; /json/2?m=3 is the exact body,
//      `application/json`; POST /echo answers a chunked 10 KB body, a
//      chunked 100 KB body and a 1 KB `Content-Length` body byte for byte,
//      `application/octet-stream`, and an empty body with 200 and nothing.
//  12. baseline-h2 and baseline-h3, on the fourth port with the same pair:
//      over TCP the handshake offers `h2` and settles on it with a TLS 1.3
//      suite, the chain and signature are checked as in 11, and /baseline2
//      answers `:status` 200 and the sum, and unary-grpc-tls's GetSum
//      answers the sum with `grpc-status` 0; an HTTP/1.1 answer carries
//      `alt-svc: h3=":<that port>"; ma=86400`; and over QUIC on the same
//      port's UDP the handshake completes, the server's Certificate holds
//      exactly that certificate, its RSA-PSS signature verifies under its
//      key, and /baseline2 answers 200 and the sum (not asked when the
//      handshake failed).
//  12a. static-h2 and static-h3, on that port from a static root the driver
//      writes (reset.css with a gzip and a stand-in br sibling, app.js,
//      manifest.json): over HTTP/2 on TLS reset.css is its exact bytes,
//      `text/css`, with no coding when the request offers none, its gzip
//      sibling (inflating to those bytes) for `gzip`, and its br sibling for
//      `br, gzip`; app.js is `text/javascript` and manifest.json
//      `application/json`; a missing file and a `..` path out of the root
//      answer 404. Over HTTP/3, on a connection of its own, reset.css offered
//      `br` is the br sibling, `text/css`.
//  13. echo-ws, echo-ws-pipeline and echo-ws-limited, as validate-ws.py
//      checks them: GET /ws with RFC 6455's sample key upgrades with 101 and
//      the key's accept; a masked text `hello` comes back as one unmasked
//      text frame; 256 bytes come back as binary; 16 text messages in one
//      write come back in the order sent; a 40000-byte message comes back
//      whole in frames of at most 16384 bytes, its opcode then
//      continuations; a close with 1000 is answered with a close carrying
//      1000; 3 connections held open together each upgrade, echo 10
//      messages each, interleaved, and close; an upgrade asking for version
//      8 answers 426 naming 13; and a GET /ws with no upgrade answers 400 on
//      a connection that then answers the next request.
//  14. SIGTERM stops the server and it exits 0, and the server, started with
//      `slots` 0 as the CMD starts it and TLS on, had half of 1048576 slots
//      for HTTP/1.1 and half for TLS (its fleet share, clamped to half),
//      16384 for h2c, 16384 for HTTP/2 over TLS and 256 for HTTP/3.
//  15. Without the certificate and key, as HttpArena starts it for every
//      profile that is not a TLS one, the entry still starts, opens neither
//      TLS port, answers /baseline11 with no `alt-svc`, keeps all 1048576
//      slots for HTTP/1.1 and none for TLS, HTTP/2 over TLS or HTTP/3, and
//      exits 0 on SIGTERM.
//  16. Ports as the image's two processes take them: with h2c port -1, GetSum
//      over h2c with prior knowledge on the HTTP/1.1 port answers the sum and
//      `grpc-status` 0 beside /baseline11 and a chunked POST whose head is cut
//      after "PO" (where `POST` and `PRI` part) on the same port, and SIGTERM finds
//      no h2c slots of its own; with port -1 the entry serves h2c alone, its
//      GetSum answers, it has no HTTP/1.1 slots, and it exits 0; with both
//      -1 it exits 1.
//
// Every wait is bounded: five seconds without a wake is a failure, never a
// hang; section 10's 6 s idle is a pause, not a wait. The driver kills and
// reaps both children whatever its checks found; a driver that died leaves the
// stand-in to exit once idle for 20 seconds, and the server to answer until it
// is stopped.
import {
  connectResult,
  netAddress,
  netClose,
  netLocalPort,
  netRead,
  netWrite,
  pollAdd,
  pollCreate,
  pollModify,
  pollWait,
  tcpConnect,
  udpBind,
  udpRecvFrom,
  udpSendTo,
} from "nish:net";
import { mkdirSync, writeFileSync } from "nish:fs";
import { kill, platform, spawn, waitPid } from "nish:process";
import { GzipFixedCompressor, gzipDecompress, gzipFixedBound } from "nish/compress/gzip";
import { preforkArgs } from "nish/net/prefork";
import { Suite } from "nish/testing";
import {
  ARENA_FLEET,
  ArenaServer,
  arenaH1Slots,
  arenaSlotSplit,
  arenaH2TlsSlots,
  arenaMain,
  arenaSlots,
  arenaTlsSlots,
} from "../../../bench/httparena/server";
import { http1Chunk, http1LastChunk } from "nish/net/http1-codec";
import { HPACK_OK, HpackDecoder, HpackHuffman, hpackHuffmanEncode } from "nish/net/hpack";
import { WS_OP_BINARY, WS_OP_CLOSE, WS_OP_CONTINUATION, WS_OP_TEXT } from "nish/net/websocket";
import { sameBytes } from "../crypto_x509/hex";
import { ZERO, ascii } from "../net_tls_record_common/bytes";
import { rsaCertPem, rsaKeyPkcs8 } from "../net_tls_rsa_server/fixtures";
import { pgStandIn } from "./pg";
import { ArenaQuicClient, ArenaH3Answer } from "./h3";
import { TlsPipe } from "./tls";

const WOULD_BLOCK: i32 = -11;
/** RFC 6455's sample Sec-WebSocket-Key (section 1.3) and the accept it gives. */
const WS_KEY: string = "dGhlIHNhbXBsZSBub25jZQ==";
const WS_ACCEPT: string = "s3pPLMBiTxaQ9kYGzzhZRbK+xOo=";
const DATASET: string = "tests/link/httparena_entry/dataset.json";
/** Where the driver writes the RSA-2048 pair the entry serves TLS with, as HttpArena mounts /certs. */
const CERTS: string = "build/httparena-entry-certs";
/** Where the driver writes the static root the entry serves at /static/*, as HttpArena mounts /data/static. */
const STATIC_ROOT: string = "build/httparena-entry-static";
/** reset.css as the static root holds it. */
const RESET_CSS: string = "html,body{margin:0;padding:0}\n*{box-sizing:border-box}\nbody{font:16px/1.5 sans-serif}\n";
/** reset.css.br: stand-in bytes, not Brotli, which the server sends as they are and the driver compares. */
const RESET_BR: string = "brotli stand-in for reset.css";
/** The suites `nish/net/tls` offers: TLS_AES_128_GCM_SHA256 .. TLS_CHACHA20_POLY1305_SHA256. */
const SUITE_FIRST: i32 = 0x1301;
const SUITE_LAST: i32 = 0x1303;
/** /json/2?m=3 over the dataset's first two items. */
const JSON_BODY: string =
  '{"items":[{"id":1,"name":"Alpha Widget","category":"electronics","price":328,"quantity":15,"active":true,' +
  '"tags":["sale","heavy-duty","popular"],"rating":{"score":48,"count":53},"total":14760},' +
  '{"id":2,"name":"Pro Valve","category":"tools","price":347,"quantity":95,"active":true,' +
  '"tags":["fast","heavy-duty","new","wireless"],"rating":{"score":15,"count":259},"total":98895}],"count":2}';
const EMPTY_DB: string = '{"items":[],"count":0}';
/** /async-db?min=20&max=50&limit=3 over pg.ts's rows: 2 to 4, as row 5, priced 50, is past the limit. */
const DB_BODY: string =
  '{"items":[{"id":2,"name":"Item 2","category":"tools","price":20,"quantity":7,"active":true,' +
  '"tags":["t2", "x"],"rating":{"score":2,"count":14}},' +
  '{"id":3,"name":"Item 3","category":"toys","price":30,"quantity":8,"active":false,' +
  '"tags":["t3", "x"],"rating":{"score":3,"count":21}},' +
  '{"id":4,"name":"Item 4","category":"tools","price":40,"quantity":9,"active":true,' +
  '"tags":["t4", "x"],"rating":{"score":4,"count":28}}],"count":3}';

/** How many items an /async-db body holds, by its `"id":` keys, or -1 when its `count` is not that. */
const dbItems = (body: string): i32 => {
  let n: i32 = 0;
  let at: i32 = toI32(body.indexOf('{"id":'));
  while (at >= 0) {
    n = n + 1;
    at = toI32(body.indexOf('{"id":', at + 1));
  }
  return body.endsWith(`],"count":${n}}`) ? n : toI32(-1);
};

/** `s` with its ASCII capitals lowered. */
const lower = (s: string): string => {
  let out: string = "";
  for (let k: i32 = 0; k < toI32(s.length); k++) {
    const c: i32 = toI32(s.charCodeAt(k));
    out = out + String.fromCharCode(c >= 65 && c <= 90 ? c + 32 : c);
  }
  return out;
};

/** `bytes[from .. to)` as a string, one character per byte. */
const text = (bytes: u8[], from: i32, to: i32): string => {
  let out: string = "";
  for (let k: i32 = from; k < to && k < toI32(bytes.length); k++) {
    out = out + String.fromCharCode(toI32(bytes[k]));
  }
  return out;
};

/** The decimal number `s` spells, or -1. */
const decimal = (s: string): i32 => {
  if (s.length === 0 || s.length > 9) {
    return -1;
  }
  let n: i32 = 0;
  for (let k: i32 = 0; k < toI32(s.length); k++) {
    const digit: i32 = toI32(s.charCodeAt(k)) - 48;
    if (digit < 0 || digit > 9) {
      return -1;
    }
    n = n * 10 + digit;
  }
  return n;
};

/** Where the head of the response at the start of `bytes` ends, past its blank line; -1 while it has not. */
const headEnd = (bytes: u8[]): i32 => {
  for (let k: i32 = 3; k < toI32(bytes.length); k++) {
    if (bytes[k - 3] === 13 && bytes[k - 2] === 10 && bytes[k - 1] === 13 && bytes[k] === 10) {
      return k + 1;
    }
  }
  return -1;
};

/** Milliseconds on the monotonic clock. */
const nowMs = (): i64 => monotonicNanos() / toI64(1000000);

/** Wait `ms` milliseconds. */
const pause = (ms: i32): void => {
  const loop: i32 = pollCreate();
  const ready: i32[] = new Array<i32>(2);
  pollWait(loop, ready, ms);
  netClose(loop);
};

/** One response as a client reads it: the status, the header fields, the body's bytes. */
class Response {
  status: i32 = 0;
  names: string[];
  values: string[];
  body: u8[];

  constructor() {
    this.names = [];
    this.values = [];
    this.body = [];
  }

  /** The value of the field `name` (matched without case), or empty. */
  field(name: string): string {
    for (let k: i32 = 0; k < toI32(this.names.length); k++) {
      if (lower(this.names[k]) === lower(name)) {
        return this.values[k];
      }
    }
    return "";
  }

  text(): string {
    return text(this.body, ZERO, toI32(this.body.length));
  }
}

/** One client connection with its own loop; every wait on it is five seconds at most. */
class Conn {
  fd: i32 = -1;
  loop: i32 = -1;
  got: u8[];
  ended: boolean = false;
  buf: u8[];
  ready: i32[];
  /** The TLS 1.3 session `send` and `fill` go through, once `secure` has opened one. */
  tls: TlsPipe | null = null;

  constructor(port: i32, host: string = "127.0.0.1") {
    this.got = [];
    this.buf = new Array<u8>(65536);
    this.ready = new Array<i32>(2);
    const addr: u8[] = new Array<u8>(18);
    netAddress(addr, host, port);
    this.loop = pollCreate();
    this.fd = tcpConnect(addr);
    if (this.fd < 0) {
      this.ended = true;
      return;
    }
    pollAdd(this.loop, this.fd, 2, ZERO);
    if (pollWait(this.loop, this.ready, 5000) <= 0 || connectResult(this.fd) !== 0) {
      this.ended = true;
    }
    pollModify(this.loop, this.fd, 1, ZERO);
  }

  /** Runs a TLS 1.3 handshake offering `alpn` on the connection, which then carries `send` and `fill`; the session, opened or not. */
  secure(seed: i32, alpn: string = "http/1.1"): TlsPipe {
    const pipe = new TlsPipe(this.fd, this.loop, seed, alpn);
    this.tls = pipe;
    if (this.ended || !pipe.handshake()) {
      this.ended = true;
    }
    return pipe;
  }

  /** Writes every byte of `bytes`, waiting while the socket is full. */
  send(bytes: u8[]): void {
    const pipe: TlsPipe | null = this.tls;
    if (pipe !== null) {
      if (this.ended || !pipe.send(bytes)) {
        this.ended = true;
      }
      return;
    }
    let sent: i32 = 0;
    while (sent < toI32(bytes.length) && !this.ended) {
      const w: i32 = netWrite(this.fd, bytes, sent, toI32(bytes.length) - sent);
      if (w > 0) {
        sent = sent + w;
      } else if (w !== WOULD_BLOCK) {
        this.ended = true;
      } else {
        pause(1);
      }
    }
  }

  /** Reads what has arrived into `got`, without waiting; true once `got` holds anything. */
  poll(): boolean {
    if (!this.ended && pollWait(this.loop, this.ready, ZERO) > 0) {
      const n: i32 = netRead(this.fd, this.buf, ZERO, toI32(this.buf.length));
      if (n > 0) {
        for (let k: i32 = 0; k < n; k++) {
          this.got.push(this.buf[k]);
        }
      } else if (n !== WOULD_BLOCK) {
        this.ended = true;
      }
    }
    return toI32(this.got.length) > 0;
  }

  /** Reads what arrives within five seconds into `got`; false on a timeout or an end. */
  fill(): boolean {
    if (this.ended) {
      return false;
    }
    const pipe: TlsPipe | null = this.tls;
    if (pipe !== null) {
      // Plaintext the session read while sending counts as arrived.
      if (pipe.plain.length === 0 && !pipe.fill()) {
        this.ended = true;
        return false;
      }
      for (const b of pipe.plain) {
        this.got.push(b);
      }
      pipe.plain = [];
      return true;
    }
    if (pollWait(this.loop, this.ready, 5000) <= 0) {
      this.ended = true;
      return false;
    }
    const n: i32 = netRead(this.fd, this.buf, ZERO, toI32(this.buf.length));
    if (n === WOULD_BLOCK) {
      return true;
    }
    if (n <= 0) {
      this.ended = true;
      return false;
    }
    for (let k: i32 = 0; k < n; k++) {
      this.got.push(this.buf[k]);
    }
    return true;
  }

  /** The first `n` bytes of `got`, taken out. */
  take(n: i32): u8[] {
    const out: u8[] = this.got.slice(0, n);
    this.got = this.got.slice(n);
    return out;
  }

  /** The next whole HTTP/1.1 response, framed by its `Content-Length`; status 0 on a timeout or a cut. */
  response(): Response {
    const r = new Response();
    let end: i32 = headEnd(this.got);
    while (end < 0 && this.fill()) {
      end = headEnd(this.got);
    }
    if (end < 0) {
      return r;
    }
    const head: u8[] = this.take(end);
    // The status line, then a field per line up to the blank one.
    let lineEnd: i32 = 0;
    while (head[lineEnd] !== 13) {
      lineEnd = lineEnd + 1;
    }
    const status: string = text(head, ZERO, lineEnd);
    let length: i32 = 0;
    let line: i32 = lineEnd + 2;
    while (line < end - 2) {
      lineEnd = line;
      while (head[lineEnd] !== 13) {
        lineEnd = lineEnd + 1;
      }
      const field: string = text(head, line, lineEnd);
      const colon: i32 = toI32(field.indexOf(":"));
      if (colon > 0) {
        let from: i32 = colon + 1;
        while (from < toI32(field.length) && field.charCodeAt(from) === 32) {
          from = from + 1;
        }
        const name: string = field.substring(0, colon);
        const value: string = field.substring(from, toI32(field.length));
        r.names.push(name);
        r.values.push(value);
        if (lower(name) === "content-length") {
          length = decimal(value);
        }
      }
      line = lineEnd + 2;
    }
    while (toI32(this.got.length) < length && this.fill()) {}
    if (length < 0 || toI32(this.got.length) < length || !status.startsWith("HTTP/1.1 ") || status.length < 12) {
      return r;
    }
    r.body = this.take(length);
    r.status = decimal(status.substring(9, 12));
    return r;
  }

  /** The next whole HTTP/2 frame: its type, flags and stream, then its payload; empty on a timeout or a cut. */
  frame(): u8[] {
    while (toI32(this.got.length) < 9 && this.fill()) {}
    if (toI32(this.got.length) < 9) {
      return [];
    }
    const len: i32 = (toI32(this.got[0]) << 16) | (toI32(this.got[1]) << 8) | toI32(this.got[2]);
    while (toI32(this.got.length) < 9 + len && this.fill()) {}
    if (toI32(this.got.length) < 9 + len) {
      return [];
    }
    return this.take(9 + len).slice(3);
  }

  /** The next whole WebSocket frame from the server, unmasked as a server sends it; opcode -1 on a timeout, a cut or a mask. */
  wsFrame(): WsFrame {
    const f = new WsFrame();
    while (toI32(this.got.length) < 2 && this.fill()) {}
    if (toI32(this.got.length) < 2 || (this.got[1] & 128) !== 0) {
      return f;
    }
    const short: i32 = toI32(this.got[1]) & 127;
    const extra: i32 = short === 126 ? 2 : short === 127 ? 8 : 0;
    while (toI32(this.got.length) < 2 + extra && this.fill()) {}
    if (toI32(this.got.length) < 2 + extra) {
      return f;
    }
    // A 64-bit length's low 4 bytes: the server echoes nothing past 2^31.
    let len: i32 = extra === 0 ? short : 0;
    for (let k: i32 = extra === 8 ? 6 : 2; k < 2 + extra; k++) {
      len = (len << 8) | toI32(this.got[k]);
    }
    while (toI32(this.got.length) < 2 + extra + len && this.fill()) {}
    if (len < 0 || toI32(this.got.length) < 2 + extra + len) {
      return f;
    }
    const head: u8[] = this.take(2 + extra);
    f.fin = (head[0] & 128) !== 0;
    f.opcode = toI32(head[0]) & 15;
    f.data = this.take(len);
    return f;
  }

  /** The next whole WebSocket message: its first frame's opcode, every frame's payload joined, its frames counted; opcode -1 on a bad sequence. */
  wsMessage(): WsFrame {
    const m = new WsFrame();
    for (let k: i32 = 0; k < 64; k++) {
      const f: WsFrame = this.wsFrame();
      if (f.opcode < 0 || (k === 0) !== (f.opcode !== WS_OP_CONTINUATION)) {
        m.opcode = -1;
        return m;
      }
      if (k === 0) {
        m.opcode = f.opcode;
      }
      m.frames = m.frames + 1;
      m.biggest = toI32(f.data.length) > m.biggest ? toI32(f.data.length) : m.biggest;
      for (const x of f.data) {
        m.data.push(x);
      }
      if (f.fin) {
        m.fin = true;
        return m;
      }
    }
    m.opcode = -1;
    return m;
  }

  close(): void {
    if (this.fd >= 0) {
      netClose(this.fd);
    }
    netClose(this.loop);
  }
}

/** One WebSocket frame, or a message `wsMessage` joined from its frames. */
class WsFrame {
  fin: boolean = false;
  opcode: i32 = -1;
  data: u8[];
  /** How many frames a joined message came in, and the largest one's payload. */
  frames: i32 = 0;
  biggest: i32 = 0;

  constructor() {
    this.data = [];
  }
}

/** A client's frame: FIN set, `opcode`, `payload` masked under a fixed key, as RFC 6455 requires of a client. */
const wsClientFrame = (opcode: i32, payload: u8[]): u8[] => {
  const len: i32 = toI32(payload.length);
  const out: u8[] = [toU8(128 | opcode)];
  if (len < 126) {
    out.push(toU8(128 | len));
  } else if (len < 65536) {
    out.push(toU8(128 | 126));
    out.push(toU8(len >> 8));
    out.push(toU8(len & 255));
  } else {
    out.push(toU8(128 | 127));
    for (let k: i32 = 0; k < 4; k++) {
      out.push(toU8(0));
    }
    for (let k: i32 = 3; k >= 0; k--) {
      out.push(toU8((len >> (8 * k)) & 255));
    }
  }
  const mask: u8[] = [toU8(0x37), toU8(0xfa), toU8(0x21), toU8(0x3d)];
  for (const x of mask) {
    out.push(x);
  }
  for (let k: i32 = 0; k < len; k++) {
    out.push(payload[k] ^ mask[k % 4]);
  }
  return out;
};

/** A GET /ws asking for a WebSocket with `key`. */
const wsUpgrade = (key: string): u8[] =>
  ascii(
    "GET /ws HTTP/1.1\r\nHost: arena\r\nUpgrade: websocket\r\nConnection: Upgrade\r\n" +
      `Sec-WebSocket-Key: ${key}\r\nSec-WebSocket-Version: 13\r\n\r\n`
  );

/** A new connection to `port` upgraded on /ws; null when it did not answer 101. */
const wsOpen = (port: i32): Conn | null => {
  const c = new Conn(port);
  c.send(wsUpgrade(WS_KEY));
  if (c.response().status !== 101) {
    c.close();
    return null;
  }
  return c;
};

const get = (path: string): u8[] => ascii(`GET ${path} HTTP/1.1\r\nHost: arena\r\n\r\n`);

/** `size` bytes that repeat only every 251, so a dropped or doubled run shows. */
const pattern = (size: i32): u8[] => {
  const out: u8[] = new Array<u8>(size);
  for (let k: i32 = 0; k < size; k++) {
    out[k] = toU8(k % 251);
  }
  return out;
};

/** A POST /echo of `body` in chunks of 4000 bytes, the last one shorter. */
const chunkedEcho = (body: u8[]): u8[] => {
  const out: u8[] = ascii("POST /echo HTTP/1.1\r\nHost: arena\r\nTransfer-Encoding: chunked\r\n\r\n");
  for (let at: i32 = 0; at < toI32(body.length); at = at + 4000) {
    const len: i32 = at + 4000 < toI32(body.length) ? 4000 : toI32(body.length) - at;
    for (const x of http1Chunk(body, at, len)) {
      out.push(x);
    }
  }
  for (const x of http1LastChunk()) {
    out.push(x);
  }
  return out;
};

/** The one response `request` gets on a connection of its own. */
const once = (port: i32, request: u8[]): Response => {
  const c = new Conn(port);
  c.send(request);
  const r: Response = c.response();
  c.close();
  return r;
};

/** `request`, written in pieces cut at each of `cuts`, with a pause after each. */
const split = (port: i32, request: string, cuts: i32[]): Response => {
  const c = new Conn(port);
  const bytes: u8[] = ascii(request);
  let from: i32 = 0;
  for (const cut of cuts) {
    c.send(bytes.slice(from, cut));
    pause(30);
    from = cut;
  }
  c.send(bytes.slice(from));
  const r: Response = c.response();
  c.close();
  return r;
};

/** A random number in [0, 65536). */
const random = (): i32 => {
  const b: u8[] = new Array<u8>(2);
  crypto.getRandomValues(b).expect("no entropy");
  return (toI32(b[0]) << 8) | toI32(b[1]);
};

/** An HTTP/2 frame header for `len` payload bytes. */
const frameHead = (len: i32, type: i32, flags: i32, stream: i32): u8[] => [
  toU8((len >> 16) & 255),
  toU8((len >> 8) & 255),
  toU8(len & 255),
  toU8(type),
  toU8(flags),
  toU8((stream >> 24) & 127),
  toU8((stream >> 16) & 255),
  toU8((stream >> 8) & 255),
  toU8(stream & 255),
];

/**
 * The connection preface, an empty SETTINGS frame, and a GET of `path` on
 * stream 1: `:method GET` and `:scheme http` (`https` when `tls`) indexed,
 * `:path` and `:authority` literals with an indexed name, then an
 * `accept-encoding` of `accept` (a literal with an indexed name) when it is
 * not empty, END_STREAM and END_HEADERS.
 */
const h2Get = (path: string, tls: boolean = false, accept: string = ""): u8[] => {
  const out: u8[] = ascii("PRI * HTTP/2.0\r\n\r\nSM\r\n\r\n");
  for (const b of frameHead(ZERO, toI32(4), ZERO, ZERO)) {
    out.push(b);
  }
  const block: u8[] = [toU8(0x82), toU8(tls ? 0x87 : 0x86), toU8(0x44), toU8(path.length)];
  for (const b of ascii(path)) {
    block.push(b);
  }
  block.push(toU8(0x41));
  block.push(toU8(5));
  for (const b of ascii("arena")) {
    block.push(b);
  }
  if (accept !== "") {
    // A literal without indexing of static name 16, accept-encoding: 15 in the 4-bit prefix, then 1.
    block.push(toU8(0x0f));
    block.push(toU8(1));
    block.push(toU8(accept.length));
    for (const b of ascii(accept)) {
      block.push(b);
    }
  }
  for (const b of frameHead(toI32(block.length), toI32(1), toI32(5), toI32(1))) {
    out.push(b);
  }
  for (const b of block) {
    out.push(b);
  }
  return out;
};

/**
 * `v`, an int32, as a protobuf varint: a negative one sign-extended to 64
 * bits, 10 bytes, as protobuf writes an `int32`.
 */
const varint = (v: i64): u8[] => {
  const out: u8[] = [];
  let left: i64 = v;
  if (v < toI64(0)) {
    // Nine groups of seven bits, shifted arithmetically so the ones carry in, then bit 63.
    for (let k: i32 = 0; k < 9; k++) {
      out.push(toU8(toI32(left & toI64(127)) | 128));
      left = left >> toI64(7);
    }
    out.push(toU8(1));
    return out;
  }
  while (left >= toI64(128)) {
    out.push(toU8(toI32(left & toI64(127)) | 128));
    left = left >> toI64(7);
  }
  out.push(toU8(toI32(left)));
  return out;
};

/**
 * The connection preface, an empty SETTINGS frame, and a gRPC call of
 * benchmark.BenchmarkService/GetSum on stream 1: `:method POST` and
 * `:scheme http` (`https` when `tls`) indexed, `:path`, `:authority` and
 * `content-type: application/grpc` literals with an indexed name and
 * `te: trailers` a literal with a new name, END_HEADERS; then one DATA frame,
 * END_STREAM, holding the length-prefixed `message`.
 */
const h2Call = (message: u8[], tls: boolean): u8[] => {
  const out: u8[] = ascii("PRI * HTTP/2.0\r\n\r\nSM\r\n\r\n");
  for (const b of frameHead(ZERO, toI32(4), ZERO, ZERO)) {
    out.push(b);
  }
  const path: string = "/benchmark.BenchmarkService/GetSum";
  const block: u8[] = [toU8(0x83), toU8(tls ? 0x87 : 0x86), toU8(0x44), toU8(path.length)];
  const lines: string[] = [path, "", "arena", "", "application/grpc", "", "te", "trailers"];
  const heads: i32[] = [-1, 0x41, -1, 0x5f, -1, 0x00, -1, -1];
  for (let k: i32 = 0; k < toI32(lines.length); k++) {
    if (heads[k] >= 0) {
      block.push(toU8(heads[k]));
      continue;
    }
    if (k > 0) {
      block.push(toU8(lines[k].length));
    }
    for (const b of ascii(lines[k])) {
      block.push(b);
    }
  }
  for (const b of frameHead(toI32(block.length), toI32(1), toI32(4), toI32(1))) {
    out.push(b);
  }
  for (const b of block) {
    out.push(b);
  }
  for (const b of frameHead(toI32(message.length) + 5, ZERO, toI32(1), toI32(1))) {
    out.push(b);
  }
  for (const b of [toU8(0), toU8(0), toU8(0), toU8(0), toU8(message.length)]) {
    out.push(b);
  }
  for (const b of message) {
    out.push(b);
  }
  return out;
};

/** Starts the entry with HTTP/1.1 port `h1` and h2c port `h2` (either -1), 64 slots, no TLS, reporting to `fd`'s UDP port. */
const servePorts = (fd: i32, h1: string, h2: string): i32 => spawn([selfPath(), "serve", `${netLocalPort(fd)}`, h1, h2, "127.0.0.1", "64", "1", DATASET, "0", "none", "none", "0"]);

/** A GetSum call (`h2Call`) whose SumRequest holds `a` as field 1 and `b` as field 2, both varints. */
const h2Sum = (a: i64, b: i64, tls: boolean = false): u8[] => {
  const message: u8[] = [toU8(0x08)];
  for (const x of varint(a)) {
    message.push(x);
  }
  message.push(toU8(0x10));
  for (const x of varint(b)) {
    message.push(x);
  }
  return h2Call(message, tls);
};

/** Whether `block` holds the byte `head` followed by `body`. */
const holds = (block: u8[], head: u8, body: u8[]): boolean => {
  const n: i32 = toI32(body.length);
  for (let at: i32 = 1; at + n <= toI32(block.length); at++) {
    let same: boolean = block[at - 1] === head;
    for (let i: i32 = 0; same && i < n; i++) {
      same = block[at + i] === body[i];
    }
    if (same) {
      return true;
    }
  }
  return false;
};

/**
 * What stream 1 answered: whether its first header was `:status` 200
 * (static index 8), its data, the field block of its first HEADERS frame, and
 * that of the HEADERS frame that ended it (its trailers, or a Trailers-Only head).
 */
class H2Answer {
  ok: boolean = false;
  heads: i32 = 0;
  data: u8[];
  first: u8[];
  last: u8[];

  constructor() {
    this.data = [];
    this.first = [];
    this.last = [];
  }

  /**
   * Whether the first field block carries the value `application/grpc` as an
   * HPACK string literal, plain (length 16) or Huffman-coded (the server's
   * HPACK takes Huffman when it is shorter).
   */
  grpcType(): boolean {
    const plain: u8[] = ascii("application/grpc");
    const coded: u8[] = [];
    hpackHuffmanEncode(new HpackHuffman(), plain, ZERO, toI32(plain.length), coded);
    return holds(this.first, toU8(16), plain) || holds(this.first, toU8(128 | toI32(coded.length)), coded);
  }

  /**
   * The `grpc-status` the ending field block carries, as the server's HPACK
   * writes it (a literal with the name `grpc-status`, not Huffman-coded);
   * -1 when it carries none.
   */
  grpcStatus(): i32 {
    const name: u8[] = ascii("grpc-status");
    const f: u8[] = this.last;
    for (let at: i32 = 1; at + 12 < toI32(f.length); at++) {
      let same: boolean = toI32(f[at - 1]) === toI32(name.length);
      for (let i: i32 = 0; same && i < toI32(name.length); i++) {
        same = f[at + i] === name[i];
      }
      const len: i32 = toI32(f[at + 11]);
      if (same && len > 0 && at + 12 + len <= toI32(f.length)) {
        return decimal(text(f, at + 12, at + 12 + len));
      }
    }
    return -1;
  }

  /**
   * The SumReply's field 1, a varint after the 5-byte gRPC prefix and its
   * tag, a negative one in 10 bytes sign-extended from 32 bits; 0 for an
   * empty reply, -1 when it does not parse.
   */
  sum(): i64 {
    const d: u8[] = this.data;
    // An uncompressed message whose 4-byte big-endian length is the rest of the data.
    const size: i32 = toI32(d.length) - 5;
    if (size < 0 || size > 255 || d[0] !== toU8(0) || d[1] !== toU8(0) || d[2] !== toU8(0) || d[3] !== toU8(0) || toI32(d[4]) !== size) {
      return toI64(-1);
    }
    if (toI32(d.length) === 5) {
      return toI64(0);
    }
    if (d[5] !== toU8(0x08)) {
      return toI64(-1);
    }
    // A negative int32 is 10 bytes whose bits 32..63 are all ones, which decodes to below 0.
    let v: i64 = toI64(0);
    for (let i: i32 = 6; i < toI32(d.length) && i < 16; i++) {
      v = v | (toI64(toI32(d[i]) & 127) << toI64(7 * (i - 6)));
      if ((toI32(d[i]) & 128) === 0) {
        return i + 1 === toI32(d.length) && v >= toI64(-2147483648) && v <= toI64(2147483647) ? v : toI64(-1);
      }
    }
    return toI64(-1);
  }
}

/** Reads frames until stream 1 ends: its HEADERS and its DATA, every other frame passed over. */
const h2Answer = (c: Conn): H2Answer => {
  const a = new H2Answer();
  for (let k: i32 = 0; k < 64; k++) {
    const f: u8[] = c.frame();
    if (f.length === 0) {
      return a;
    }
    const type: i32 = toI32(f[0]);
    const flags: i32 = toI32(f[1]);
    const stream: i32 = toI32(f[5]);
    if (stream === 1 && type === 1) {
      if (a.heads === 0) {
        a.ok = f.length > 6 && f[6] === 0x88;
        a.first = f.slice(6);
      }
      a.heads += 1;
      a.last = f.slice(6);
    }
    if (stream === 1 && type === 0) {
      for (let i: i32 = 6; i < toI32(f.length); i++) {
        a.data.push(f[i]);
      }
    }
    if (stream === 1 && (type === 0 || type === 1) && (flags & 1) === 1) {
      return a;
    }
  }
  return a;
};

/**
 * The value of field `name` in the HPACK field block `block`, decoded from an
 * empty dynamic table as the first block of a connection is; `""` when the
 * block has no such field or does not decode.
 */
const h2Field = (block: u8[], name: string): string => {
  const dec = new HpackDecoder(toI32(4096), toI32(65536));
  if (dec.decode(block, ZERO, toI32(block.length)) !== HPACK_OK) {
    return "";
  }
  for (let k: i32 = 0; k < toI32(dec.names.length); k++) {
    if (text(dec.names[k], ZERO, toI32(dec.names[k].length)) === name) {
      return text(dec.values[k], ZERO, toI32(dec.values[k].length));
    }
  }
  return "";
};

/** Writes `text` to `path`, and fails a check when it cannot. */
const put = (t: Suite, path: string, text: string): void => {
  if (writeFileSync(path, text).isErr()) {
    t.ok(`${path} is written`, false);
  }
};

/** Writes the static root: reset.css with a gzip and a stand-in br sibling, app.js and manifest.json. */
const writeStaticRoot = (t: Suite): void => {
  mkdirSync(STATIC_ROOT).isOk();
  put(t, `${STATIC_ROOT}/reset.css`, RESET_CSS);
  const css: u8[] = ascii(RESET_CSS);
  const room: i32 = gzipFixedBound(toI32(css.length));
  const packed: u8[] = new Array<u8>(room);
  const end: i32 = new GzipFixedCompressor().compress(css, ZERO, toI32(css.length), packed, ZERO, room);
  if (writeFileSync(`${STATIC_ROOT}/reset.css.gz`, packed.slice(0, end > 0 ? end : 0)).isErr()) {
    t.ok(`${STATIC_ROOT}/reset.css.gz is written`, false);
  }
  put(t, `${STATIC_ROOT}/reset.css.br`, RESET_BR);
  put(t, `${STATIC_ROOT}/app.js`, "console.log(1);\n");
  put(t, `${STATIC_ROOT}/manifest.json`, '{"name":"arena"}\n');
};

/** Stream 1's answer to `request` on a new connection to `port`, over TLS 1.3 offering `h2` when `tls`. */
const h2Ask = (port: i32, request: u8[], tls: boolean = false): H2Answer => {
  const c = new Conn(port);
  if (tls && !c.secure(toI32(4), "h2").open()) {
    c.close();
    return new H2Answer();
  }
  c.send(request);
  const a: H2Answer = h2Answer(c);
  c.close();
  return a;
};

/** This program's path, for running it again. */
const selfPath = (): string => {
  return platform === "linux" ? realpathSync("/proc/self/exe").unwrapOr(process.argv[0]) : process.argv[0];
};

/** This process's pid on Linux, from `/proc/self`; 0 elsewhere. */
const selfPid = (): i32 => {
  const self = realpathSync("/proc/self");
  if (self.isErr()) {
    return 0;
  }
  return parseInt(self.value.substring(6));
};

/** Send `text` to the driver's UDP `port`. */
const tell = (port: i32, text: string): void => {
  const fd: i32 = udpBind("127.0.0.1", ZERO, ZERO);
  const to: u8[] = new Array<u8>(18);
  netAddress(to, "127.0.0.1", port);
  const out: u8[] = ascii(text);
  udpSendTo(fd, out, ZERO, toI32(out.length), to, ZERO, ZERO);
  netClose(fd);
};

/** The four counts of an `arenaSlotSplit`, space-separated. */
const splitText = (s: i32[]): string => `${s[0]} ${s[1]} ${s[2]} ${s[3]}`;

/** The next UDP message on `fd` within `ms` milliseconds, split on spaces; empty when none comes. */
const message = (fd: i32, loop: i32, ms: i32): string[] => {
  const buf: u8[] = new Array<u8>(64);
  const from: u8[] = new Array<u8>(18);
  const meta: i32[] = new Array<i32>(2);
  const ready: i32[] = new Array<i32>(2);
  let n: i32 = udpRecvFrom(fd, buf, ZERO, toI32(64), from, meta);
  if (n <= 0 && pollWait(loop, ready, ms) > 0) {
    n = udpRecvFrom(fd, buf, ZERO, toI32(64), from, meta);
  }
  const words: string[] = [];
  let start: i32 = 0;
  for (let i: i32 = 0; i <= n; i++) {
    if (i === n || buf[i] === 32) {
      words.push(text(buf, start, i));
      start = i + 1;
    }
  }
  return n > 0 ? words : [];
};

/**
 * Child `pid`'s exit code, or -1000 when it has not exited within `ms`
 * milliseconds; that child gets SIGKILL and a second more to be reaped.
 */
const exitStatus = (pid: i32, ms: i32): i32 => {
  const ticks: i32 = ms / 10;
  for (let k: i32 = 0; k < ticks + 100 && pid > 0; k++) {
    const status: i32[] = waitPid(pid, 1);
    if (status[0] < 0) {
      return status[0];
    }
    if (status[0] === pid) {
      return k < ticks ? status[1] : toI32(-1000);
    }
    if (k === ticks) {
      kill(pid, 9);
    }
    pause(10);
  }
  return toI32(-1000);
};

/**
 * `serve <udp port> <port> <h2c port> <host> <slots> <workers> <dataset>
 * <tls port> <cert> <key> <secure port>`: main.ts's program, telling the
 * driver `ready <port> <h2c port> <tls port> <secure port> <pid>` once it
 * listens and `done <answered> <HTTP/1.1 slots> <h2c slots> <TLS slots>
 * <HTTP/2 over TLS slots> <HTTP/3 slots>` once SIGTERM stops it.
 */
const serve = (argv: string[]): i32 => {
  const driver: i32 = parseInt(preforkArgs(argv)[2]);
  return arenaMain(
    argv,
    3,
    (worker: i32, port: i32, h2cPort: i32, tlsPort: i32, securePort: i32): void => {
      tell(driver, `ready ${port} ${h2cPort} ${tlsPort} ${securePort} ${selfPid()}`);
    },
    (worker: i32, server: ArenaServer): void => {
      tell(
        driver,
        `done ${server.answered} ${server.h1Slots} ${server.h2cSlots} ${server.tlsSlots} ${server.h2TlsSlots} ${server.h3Slots}`
      );
    }
  );
};

export const main = (): i32 => {
  const args: string[] = preforkArgs(process.argv);
  if (args.length > 1 && args[1] === "serve") {
    return serve(process.argv);
  }
  if (args.length > 2 && args[1] === "pg") {
    return pgStandIn(parseInt(args[2]));
  }
  const t = new Suite("httparena entry");
  if (platform !== "linux") {
    t.skip("the entry serves", "the entry's server runs on Linux");
    return t.done();
  }
  const fd: i32 = udpBind("127.0.0.1", ZERO, ZERO);
  const udp: i32 = pollCreate();
  pollAdd(udp, fd, 1, ZERO);
  const pg: i32 = spawn([selfPath(), "pg", `${netLocalPort(fd)}`]);
  const db: string[] = message(fd, udp, 5000);
  t.ok("the stand-in PostgreSQL listens", db.length === 2 && db[0] === "pg");
  if (db.length !== 2) {
    exitStatus(pg, 0);
    return t.done();
  }
  mkdirSync(CERTS).isOk();
  put(t, `${CERTS}/server.crt`, rsaCertPem());
  put(t, `${CERTS}/server.key`, rsaKeyPkcs8());
  writeStaticRoot(t);
  const sup: i32 = spawn([
    "env",
    `DATABASE_URL=postgres://bench:bench@127.0.0.1:${db[1]}/benchmark`,
    selfPath(),
    "serve",
    `${netLocalPort(fd)}`,
    "0",
    "0",
    "0.0.0.0",
    "0",
    "1",
    DATASET,
    "0",
    `${CERTS}/server.crt`,
    `${CERTS}/server.key`,
    "0",
    STATIC_ROOT,
  ]);
  const up: string[] = message(fd, udp, 5000);
  const started: boolean = up.length === 6 && up[0] === "ready" && parseInt(up[3]) > 0 && parseInt(up[4]) > 0;
  t.ok("the entry starts and listens on all four ports", started);
  if (!started) {
    exitStatus(sup, 0);
    exitStatus(pg, 0);
    return t.done();
  }
  const port: i32 = parseInt(up[1]);
  const h2c: i32 = parseInt(up[2]);
  const tlsPort: i32 = parseInt(up[3]);
  const securePort: i32 = parseInt(up[4]);
  const pid: i32 = parseInt(up[5]);

  // --- 1. baseline11 --------------------------------------------------------------------------
  const a: i32 = random();
  const b: i32 = random();
  const sum: Response = once(port, get(`/baseline11?a=${a}&b=${b}`));
  t.eqI32("GET /baseline11 answers 200", sum.status, toI32(200));
  t.eqStr("with the sum of a random a and b", sum.text(), `${a + b}`);
  t.eqStr("as text/plain", sum.field("Content-Type"), "text/plain");
  const post: Response = once(
    port,
    ascii(`POST /baseline11?a=${a}&b=${b} HTTP/1.1\r\nHost: arena\r\nContent-Length: 2\r\n\r\n17`)
  );
  t.eqStr("POST /baseline11 adds its body's number", post.text(), `${a + b + 17}`);
  const lowered: Response = once(
    port,
    ascii("POST /baseline11?a=1&b=2 HTTP/1.1\r\nhost: arena\r\ncontent-length: 3\r\n\r\n400")
  );
  t.eqStr("and reads a lower-cased content-length", lowered.text(), "403");
  const chunked: Response = once(
    port,
    ascii(
      "POST /baseline11?a=1&b=2 HTTP/1.1\r\nHost: arena\r\nTransfer-Encoding: chunked\r\n\r\n" +
        "2\r\n13\r\n1\r\n4\r\n0\r\n\r\n"
    )
  );
  t.eqI32("a chunked POST answers 200", chunked.status, toI32(200));
  t.eqStr("with the number its chunks spell added", chunked.text(), "137");

  // --- 2. Split requests ----------------------------------------------------------------------
  const line: string = "GET /baseline11?a=20&b=22 HTTP/1.1\r\n";
  const whole: string = `${line}Host: arena\r\n\r\n`;
  t.eqStr("a request split inside its request line is answered as one", split(port, whole, [7]).text(), "42");
  t.eqStr("and one split after its request line", split(port, whole, [toI32(line.length)]).text(), "42");
  const body: string = "POST /baseline11?a=1&b=1 HTTP/1.1\r\nHost: arena\r\nContent-Length: 2\r\n\r\n";
  t.eqStr(
    "and a POST split between its head and its body",
    split(port, `${body}40`, [toI32(body.length)]).text(),
    "42"
  );
  t.eqStr(
    "and one split in three places",
    split(port, `${body}40`, [3, toI32(line.length) - 2, toI32(body.length) + 1]).text(),
    "42"
  );

  // --- 3. Pipelined -----------------------------------------------------------------------------
  // By turns, so an answer out of order or one answered twice is a miss.
  const pipe = new Conn(port);
  const burst: u8[] = [];
  for (let k: i32 = 0; k < 16; k++) {
    for (const x of get(k % 2 === 0 ? "/pipeline" : `/baseline11?a=${k}&b=100`)) {
      burst.push(x);
    }
  }
  pipe.send(burst);
  let oks: i32 = 0;
  for (let k: i32 = 0; k < 16; k++) {
    const r: Response = pipe.response();
    const want: string = k % 2 === 0 ? "ok" : `${k + 100}`;
    if (r.status === 200 && r.text() === want && r.field("Content-Type") === "text/plain") {
      oks = oks + 1;
    }
  }
  t.eqI32("16 pipelined requests in one write are answered in the order sent", oks, toI32(16));
  pipe.close();

  // --- 4. Overlapping delays --------------------------------------------------------------------
  // Delays of 200 to 510 ms add up to 11.5 s; held by the timer, they end
  // together once the longest has passed.
  const delays: Conn[] = [];
  const begun: i64 = nowMs();
  for (let k: i32 = 0; k < 32; k++) {
    const c = new Conn(port);
    c.send(get(`/delay/${200 + 10 * k}`));
    delays.push(c);
  }
  // Watched together, so each answer's first byte is timed as it comes.
  const came: i64[] = [];
  for (let k: i32 = 0; k < 32; k++) {
    came.push(toI64(-1));
  }
  let waiting: i32 = 32;
  while (waiting > 0 && nowMs() - begun < toI64(5000)) {
    for (let k: i32 = 0; k < 32; k++) {
      if (came[k] < 0 && delays[k].poll()) {
        came[k] = nowMs() - begun;
        waiting = waiting - 1;
      }
    }
    pause(1);
  }
  const took: i64 = nowMs() - begun;
  let answered: i32 = 0;
  let early: i32 = 0;
  for (let k: i32 = 0; k < 32; k++) {
    const r: Response = delays[k].response();
    if (r.status === 200 && r.text() === `${200 + 10 * k}`) {
      answered = answered + 1;
    }
    if (came[k] < toI64(200 + 10 * k)) {
      early = early + 1;
    }
    delays[k].close();
  }
  t.eqI32("32 overlapping /delay requests are each answered with their ms", answered, toI32(32));
  t.eqI32("none of them sooner than its ms", early, ZERO);
  t.ok("and all of them in under 3 s, not the 11.5 s their delays add up to", took < toI64(3000));
  t.eqI32("/delay/abc answers 400", once(port, get("/delay/abc")).status, toI32(400));

  // --- 5. json-comp -----------------------------------------------------------------------------
  const plain: Response = once(port, get("/json/2?m=3"));
  t.eqI32("/json/2?m=3 answers 200", plain.status, toI32(200));
  t.eqStr("with the first two items, each total times m", plain.text(), JSON_BODY);
  t.eqStr("as application/json", plain.field("Content-Type"), "application/json");
  t.eqStr("and with no Accept-Encoding, uncompressed", plain.field("Content-Encoding"), "");
  const packed: Response = once(
    port,
    ascii("GET /json/2?m=3 HTTP/1.1\r\nHost: arena\r\nAccept-Encoding: gzip, deflate, br\r\n\r\n")
  );
  t.eqStr("with Accept-Encoding gzip it is gzip", packed.field("Content-Encoding"), "gzip");
  t.eqStr("still application/json", packed.field("Content-Type"), "application/json");
  const inflated: u8[] = new Array<u8>(4096);
  const n: i32 = gzipDecompress(packed.body, ZERO, toI32(packed.body.length), inflated, ZERO, toI32(4096));
  t.eqStr("whose inflation is the uncompressed body", text(inflated, ZERO, n), JSON_BODY);
  t.ok("and smaller than it", toI32(packed.body.length) < toI32(JSON_BODY.length));
  t.eqI32("/json/abc answers 400", once(port, get("/json/abc")).status, toI32(400));
  const big: Response = once(port, get("/json/1?m=999999999999999999"));
  t.ok("an m of 18 digits is capped at a million", big.text().indexOf('"total":4920000000}') > 0);

  // --- 6. async-db --------------------------------------------------------------------------------
  const rows: Response = once(port, get("/async-db?min=20&max=50&limit=3"));
  t.eqI32("/async-db answers 200", rows.status, toI32(200));
  t.eqStr("with the rows priced in [min, max], up to the limit, as the exact body", rows.text(), DB_BODY);
  t.eqStr("as application/json", rows.field("Content-Type"), "application/json");
  const plainDb: string = once(port, get("/async-db")).text();
  t.eqI32("without parameters, the 5 rows priced in min 10 .. max 50", dbItems(plainDb), toI32(5));
  t.ok("from the first row", plainDb.startsWith('{"items":[{"id":1,'));
  // db.ts clamps a limit to 50, so this tells a default of 50 from a smaller one, not from 60 or more.
  t.eqI32("without a limit, 50 of the 60 rows in range", dbItems(once(port, get("/async-db?min=0&max=1000")).text()), toI32(50));
  t.eqI32("a limit of 500 is 50", dbItems(once(port, get("/async-db?min=0&max=1000&limit=500")).text()), toI32(50));
  t.eqI32("and one of 0 is 1", dbItems(once(port, get("/async-db?min=0&max=1000&limit=0")).text()), toI32(1));
  const refused: Response = once(port, get("/async-db?min=13&max=50&limit=5"));
  t.eqI32("with the query refused it answers 200", refused.status, toI32(200));
  t.eqStr("with no items", refused.text(), EMPTY_DB);
  t.eqStr("and the next query is answered again", once(port, get("/async-db?min=20&max=50&limit=3")).text(), DB_BODY);

  // --- 7. 404 -----------------------------------------------------------------------------------
  t.eqI32("another path answers 404", once(port, get("/nothing")).status, toI32(404));

  // --- 8. h2c -----------------------------------------------------------------------------------
  const h = new Conn(h2c);
  h.send(h2Get("/baseline2?a=19&b=23"));
  const two: H2Answer = h2Answer(h);
  t.ok("h2c /baseline2 answers :status 200", two.ok);
  t.eqStr("with the sum", text(two.data, ZERO, toI32(two.data.length)), "42");
  h.close();
  const hj = new Conn(h2c);
  hj.send(h2Get("/json/2?m=3"));
  const json: H2Answer = h2Answer(hj);
  t.ok("h2c /json/2?m=3 answers :status 200", json.ok);
  t.eqStr("with the exact body", text(json.data, ZERO, toI32(json.data.length)), JSON_BODY);
  hj.close();
  const ga: i32 = random();
  const gb: i32 = random();
  const summed: H2Answer = h2Ask(h2c, h2Sum(toI64(ga), toI64(gb)));
  t.ok("h2c GetSum answers :status 200", summed.ok);
  t.ok("with content-type application/grpc", summed.grpcType());
  t.eqStr("with a SumReply holding the sum", `${summed.sum()}`, `${ga + gb}`);
  t.eqI32("and trailers carrying grpc-status 0", summed.grpcStatus(), ZERO);
  const garbled: H2Answer = h2Ask(h2c, h2Call([toU8(0x0a), toU8(0)], false));
  t.eqI32("a SumRequest whose field 1 is not a varint answers grpc-status 3", garbled.grpcStatus(), toI32(3));
  t.eqI32("in a head and then trailers, for its grpc-message", garbled.heads, toI32(2));
  const past: H2Answer = h2Ask(h2c, h2Sum(toI64(2147483647), toI64(1)));
  t.eqI32("a sum past int32's range answers grpc-status 11", past.grpcStatus(), toI32(11));
  const negative: H2Answer = h2Ask(h2c, h2Sum(toI64(-5), toI64(3)));
  t.eqStr("a negative operand, a 10-byte varint, sums to a 10-byte -2", `${negative.sum()}`, "-2");

  // --- 9. connections-1m's addresses ---------------------------------------------------------
  for (const host of ["127.0.0.2", "127.0.0.32", "127.0.0.160"]) {
    const probe: i32 = udpBind(host, ZERO, ZERO);
    if (probe < 0) {
      t.skip(`GET /baseline11 on ${host} answers 55`, `this host's loopback does not hold ${host}`);
      continue;
    }
    netClose(probe);
    const c = new Conn(port, host);
    c.send(get("/baseline11?a=13&b=42"));
    t.eqStr(`GET /baseline11 on ${host} answers 55`, c.response().text(), "55");
    c.close();
  }
  for (const host of ["127.0.0.2", "127.0.0.32"]) {
    const name = `GET /baseline11 over TLS 1.3 on ${host} answers 55`;
    const probe: i32 = udpBind(host, ZERO, ZERO);
    if (probe < 0) {
      t.skip(`the TLS 1.3 handshake on ${host} completes`, `this host's loopback does not hold ${host}`);
      t.skip(name, `this host's loopback does not hold ${host}`);
      continue;
    }
    netClose(probe);
    const c = new Conn(tlsPort, host);
    const pipe: TlsPipe = c.secure(toI32(5));
    t.ok(`the TLS 1.3 handshake on ${host} completes`, pipe.open() && pipe.suite() >= SUITE_FIRST && pipe.suite() <= SUITE_LAST);
    c.send(get("/baseline11?a=13&b=42"));
    t.eqStr(name, c.response().text(), "55");
    c.close();
  }

  // --- 10. Held connections ---------------------------------------------------------------------
  const held: Conn[] = [];
  let first: i32 = 0;
  for (let k: i32 = 0; k < 200; k++) {
    const c = new Conn(port);
    c.send(get(`/baseline11?a=${k}&b=1`));
    if (c.response().text() === `${k + 1}`) {
      first = first + 1;
    }
    held.push(c);
  }
  t.eqI32("200 keep-alive connections are each answered", first, toI32(200));
  pause(6000);
  let again: i32 = 0;
  for (let k: i32 = 0; k < 200; k++) {
    held[k].send(get(`/baseline11?a=${k}&b=2`));
    if (held[k].response().text() === `${k + 2}`) {
      again = again + 1;
    }
    held[k].close();
  }
  t.eqI32("and each again after 6 s idle, past the 5 s no idle close may fall under", again, toI32(200));
  t.eqI32("one worker's HTTP/1.1 slots are the most one server holds", arenaSlots(ZERO, toI32(1)), toI32(1048576));
  t.eqI32("64 workers' are each 4 times its even share", arenaSlots(ZERO, toI32(64)), (ARENA_FLEET / 64) * 4);
  t.eqI32("never fewer than 16384", arenaSlots(ZERO, toI32(512)), toI32(16384));
  t.eqI32("no workers counts as one", arenaSlots(ZERO, ZERO), toI32(1048576));
  t.eqI32("and fewer than none as one", arenaSlots(ZERO, toI32(-1)), toI32(1048576));
  t.eqI32("3 workers' share is clamped to the most", arenaSlots(ZERO, toI32(3)), toI32(1048576));
  t.eqI32("4 workers' share, under it, is not", arenaSlots(ZERO, toI32(4)), toI32(1000000));
  t.eqI32("a share that does not divide evenly rounds up", arenaSlots(ZERO, toI32(7)), toI32(571429));
  t.eqI32("244 workers' share is above the fewest", arenaSlots(ZERO, toI32(244)), toI32(16394));
  t.eqI32("245 workers' is raised to it", arenaSlots(ZERO, toI32(245)), toI32(16384));
  t.eqI32("and slots above 0 are as given", arenaSlots(toI32(256), toI32(64)), toI32(256));
  t.eqI32("one worker's TLS slots are half the most", arenaTlsSlots(ZERO, toI32(1)), toI32(524288));
  t.eqI32("and its cleartext ones the other half", arenaH1Slots(ZERO, toI32(1), toI32(524288)), toI32(524288));
  t.eqI32("4 workers' TLS slots are half the most too", arenaTlsSlots(ZERO, toI32(4)), toI32(524288));
  t.eqI32("and their cleartext ones the rest", arenaH1Slots(ZERO, toI32(4), toI32(524288)), toI32(524288));
  t.eqI32("64 workers' TLS slots are their arenaSlots count", arenaTlsSlots(ZERO, toI32(64)), toI32(62500));
  t.eqI32("and so are their cleartext ones", arenaH1Slots(ZERO, toI32(64), toI32(62500)), toI32(62500));
  t.eqI32("256 workers' TLS slots are the fewest", arenaTlsSlots(ZERO, toI32(256)), toI32(16384));
  t.eqI32("and so are their cleartext ones", arenaH1Slots(ZERO, toI32(256), toI32(16384)), toI32(16384));
  t.eqI32("with no TLS, cleartext keeps the most", arenaH1Slots(ZERO, toI32(1), ZERO), toI32(1048576));
  t.eqI32("slots 1000 gives TLS 1000", arenaTlsSlots(toI32(1000), toI32(64)), toI32(1000));
  t.eqI32("and cleartext 1000", arenaH1Slots(toI32(1000), toI32(64), toI32(1000)), toI32(1000));
  t.eqI32("slots 700000 gives TLS half the most", arenaTlsSlots(toI32(700000), toI32(1)), toI32(524288));
  t.eqI32("and cleartext the rest", arenaH1Slots(toI32(700000), toI32(1), toI32(524288)), toI32(524288));
  t.eqI32("HTTP/2 over TLS keeps 16384 with slots 0", arenaH2TlsSlots(ZERO), toI32(16384));
  t.eqI32("the slots asked below half the most", arenaH2TlsSlots(toI32(1000)), toI32(1000));
  t.eqI32("and half the most above it", arenaH2TlsSlots(toI32(700000)), toI32(524288));
  t.eqStr("arenaMain's split for one worker is cleartext, h2c, TLS, HTTP/2 over TLS", splitText(arenaSlotSplit(ZERO, toI32(1), true)), "524288 16384 524288 16384");
  t.eqStr("for 4 workers", splitText(arenaSlotSplit(ZERO, toI32(4), true)), "524288 16384 524288 16384");
  t.eqStr("for 64 workers", splitText(arenaSlotSplit(ZERO, toI32(64), true)), "62500 16384 62500 16384");
  t.eqStr("for 256 workers", splitText(arenaSlotSplit(ZERO, toI32(256), true)), "16384 16384 16384 16384");
  t.eqStr("with no TLS port, cleartext keeps the most", splitText(arenaSlotSplit(ZERO, toI32(1), false)), "1048576 16384 0 16384");
  t.eqStr("with slots 1000", splitText(arenaSlotSplit(toI32(1000), toI32(64), true)), "1000 1000 1000 1000");
  t.eqStr("with slots 700000", splitText(arenaSlotSplit(toI32(700000), toI32(1), true)), "524288 700000 524288 524288");

  // --- 11. json-tls and 8gbit --------------------------------------------------------------------
  const s = new Conn(tlsPort);
  const session: TlsPipe = s.secure(toI32(1));
  t.ok("the TLS 1.3 handshake on the TLS port completes", session.open());
  t.eqStr("settling on the http/1.1 it offered", session.alpn(), "http/1.1");
  t.ok("with a TLS 1.3 suite", session.suite() >= SUITE_FIRST && session.suite() <= SUITE_LAST);
  t.ok("the server's chain is the RSA-2048 certificate it was given", session.leafIsRsa);
  t.ok("and its rsa_pss_rsae_sha256 signature verifies under that key", session.signed);
  s.send(get("/json/2?m=3"));
  const secret: Response = s.response();
  t.eqI32("/json/2?m=3 over TLS answers 200", secret.status, toI32(200));
  t.eqStr("with the exact body", secret.text(), JSON_BODY);
  t.eqStr("as application/json", secret.field("Content-Type"), "application/json");
  for (const size of [10240, 102400]) {
    const sent: u8[] = pattern(size);
    s.send(chunkedEcho(sent));
    const back: Response = s.response();
    t.eqI32(`a chunked ${size}-byte POST /echo over TLS answers 200`, back.status, toI32(200));
    t.ok("with its body byte for byte", sameBytes(back.body, sent));
    t.eqStr("as application/octet-stream", back.field("Content-Type"), "application/octet-stream");
  }
  const kb: u8[] = pattern(toI32(1024));
  const sized: u8[] = ascii("POST /echo HTTP/1.1\r\nHost: arena\r\nContent-Length: 1024\r\n\r\n");
  for (const x of kb) {
    sized.push(x);
  }
  s.send(sized);
  const kbBack: Response = s.response();
  t.eqI32("a 1024-byte Content-Length POST /echo answers 200", kbBack.status, toI32(200));
  t.ok("and comes back byte for byte", sameBytes(kbBack.body, kb));
  t.eqStr("as application/octet-stream", kbBack.field("Content-Type"), "application/octet-stream");
  s.send(ascii("POST /echo HTTP/1.1\r\nHost: arena\r\nContent-Length: 0\r\n\r\n"));
  const empty: Response = s.response();
  t.eqI32("an empty POST /echo answers 200", empty.status, toI32(200));
  t.eqI32("with an empty body", toI32(empty.body.length), ZERO);
  t.eqStr("as application/octet-stream", empty.field("Content-Type"), "application/octet-stream");
  s.send(chunkedEcho([]));
  const emptyChunked: Response = s.response();
  t.eqI32("an empty chunked POST /echo answers 200", emptyChunked.status, toI32(200));
  t.eqI32("with an empty body", toI32(emptyChunked.body.length), ZERO);
  t.eqStr("as application/octet-stream", emptyChunked.field("Content-Type"), "application/octet-stream");
  s.close();

  // --- 12. baseline-h2 and baseline-h3 ------------------------------------------------------------
  const h2s = new Conn(securePort);
  const h2Session: TlsPipe = h2s.secure(toI32(2), "h2");
  t.ok("the TLS 1.3 handshake on the secure port completes", h2Session.open());
  t.eqStr("settling on the h2 it offered", h2Session.alpn(), "h2");
  t.ok("with a TLS 1.3 suite there", h2Session.suite() >= SUITE_FIRST && h2Session.suite() <= SUITE_LAST);
  t.ok("the server's chain there is the RSA-2048 certificate", h2Session.leafIsRsa);
  t.ok("and its rsa_pss_rsae_sha256 signature verifies", h2Session.signed);
  h2s.send(h2Get("/baseline2?a=19&b=23", true));
  const secure2: H2Answer = h2Answer(h2s);
  t.ok("HTTP/2 over TLS /baseline2 answers :status 200", secure2.ok);
  t.eqStr("with the sum", text(secure2.data, ZERO, toI32(secure2.data.length)), "42");
  h2s.close();
  const secureSum: H2Answer = h2Ask(securePort, h2Sum(toI64(ga), toI64(gb), true), true);
  t.ok("HTTP/2 over TLS GetSum answers :status 200", secureSum.ok);
  t.ok("with content-type application/grpc", secureSum.grpcType());
  t.eqStr("with a SumReply holding the sum", `${secureSum.sum()}`, `${ga + gb}`);
  t.eqI32("and trailers carrying grpc-status 0", secureSum.grpcStatus(), ZERO);
  const advert: string = `h3=":${securePort}"; ma=86400`;
  t.eqStr("an HTTP/1.1 answer advertises HTTP/3 on the secure port", once(port, get("/baseline11?a=1&b=2")).field("alt-svc"), advert);
  const q = new ArenaQuicClient(securePort);
  const quic: boolean = q.connect();
  t.ok("the HTTP/3 handshake on the secure port's UDP completes", quic);
  t.ok("the server's QUIC Certificate is exactly the RSA-2048 certificate", q.leafIsRsa);
  t.ok("and its RSA-PSS signature verifies under that key", q.view.signatureVerifies);
  // A GET after a refused handshake would seal with no keys and wait out its five seconds.
  t.eqStr("HTTP/3 /baseline2 answers 200 and the sum", quic ? q.get(`/baseline2?a=${a}&b=${b}`) : "", `200 ${a + b}`);

  // --- 12a. static-h2 and static-h3 ------------------------------------------------------------
  const plainCss: H2Answer = h2Ask(securePort, h2Get("/static/reset.css", true), true);
  t.ok("HTTP/2 over TLS /static/reset.css answers :status 200", plainCss.ok);
  t.eqStr("as text/css", h2Field(plainCss.first, "content-type"), "text/css; charset=utf-8");
  t.eqStr("with no coding when none is offered", h2Field(plainCss.first, "content-encoding"), "");
  t.eqStr("and the file's exact bytes", text(plainCss.data, ZERO, toI32(plainCss.data.length)), RESET_CSS);
  const gzCss: H2Answer = h2Ask(securePort, h2Get("/static/reset.css", true, "gzip"), true);
  t.eqStr("offered gzip, it is gzip", h2Field(gzCss.first, "content-encoding"), "gzip");
  t.eqStr("still text/css", h2Field(gzCss.first, "content-type"), "text/css; charset=utf-8");
  const cssOut: u8[] = new Array<u8>(4096);
  const cssN: i32 = gzipDecompress(gzCss.data, ZERO, toI32(gzCss.data.length), cssOut, ZERO, toI32(4096));
  t.eqStr("whose inflation is the file", cssN > 0 ? text(cssOut, ZERO, cssN) : "", RESET_CSS);
  const brCss: H2Answer = h2Ask(securePort, h2Get("/static/reset.css", true, "br, gzip"), true);
  t.eqStr("offered br and gzip, it is br", h2Field(brCss.first, "content-encoding"), "br");
  t.eqStr("the br sibling's bytes", text(brCss.data, ZERO, toI32(brCss.data.length)), RESET_BR);
  const js: H2Answer = h2Ask(securePort, h2Get("/static/app.js", true), true);
  t.eqStr("/static/app.js is text/javascript", h2Field(js.first, "content-type"), "text/javascript; charset=utf-8");
  const manifest: H2Answer = h2Ask(securePort, h2Get("/static/manifest.json", true), true);
  t.eqStr("/static/manifest.json is application/json", h2Field(manifest.first, "content-type"), "application/json");
  const missing: H2Answer = h2Ask(securePort, h2Get("/static/nonexistent.txt", true), true);
  t.eqStr("/static/nonexistent.txt answers 404", h2Field(missing.first, ":status"), "404");
  const escape: H2Answer = h2Ask(securePort, h2Get("/static/../httparena-entry-certs/server.key", true), true);
  t.eqStr("a .. path out of the static root answers 404", h2Field(escape.first, ":status"), "404");
  q.close();
  const qs = new ArenaQuicClient(securePort);
  const brH3 = qs.connect() ? qs.ask(toI64(0), "/static/reset.css", "br") : new ArenaH3Answer();
  t.eqStr("HTTP/3 /static/reset.css offered br answers 200", brH3.field(":status"), "200");
  t.eqStr("as br", brH3.field("content-encoding"), "br");
  t.eqStr("as text/css", brH3.field("content-type"), "text/css; charset=utf-8");
  t.eqStr("the br sibling's bytes", text(brH3.body, ZERO, toI32(brH3.body.length)), RESET_BR);
  qs.close();

  // --- 13. WebSocket echo ----------------------------------------------------------------------
  const ws = new Conn(port);
  ws.send(wsUpgrade(WS_KEY));
  const switched: Response = ws.response();
  t.eqI32("GET /ws with a WebSocket key answers 101", switched.status, toI32(101));
  t.eqStr("upgrading to websocket", lower(switched.field("Upgrade")), "websocket");
  t.eqStr("with the key's Sec-WebSocket-Accept", switched.field("Sec-WebSocket-Accept"), WS_ACCEPT);
  ws.send(wsClientFrame(WS_OP_TEXT, ascii("hello")));
  const hello: WsFrame = ws.wsFrame();
  t.ok("a masked text hello comes back as one final text frame", hello.fin && hello.opcode === WS_OP_TEXT);
  t.eqStr("saying hello", text(hello.data, ZERO, toI32(hello.data.length)), "hello");
  const random256: u8[] = new Array<u8>(256);
  const drawn = crypto.getRandomValues(random256);
  t.ok("256 random bytes are drawn", drawn.isOk());
  ws.send(wsClientFrame(WS_OP_BINARY, random256));
  const binary: WsFrame = ws.wsFrame();
  t.ok("256 random bytes come back as one final binary frame", binary.fin && binary.opcode === WS_OP_BINARY);
  t.ok("byte for byte", sameBytes(binary.data, random256));
  const train: u8[] = [];
  for (let k: i32 = 0; k < 16; k++) {
    for (const x of wsClientFrame(WS_OP_TEXT, ascii(`message ${k}`))) {
      train.push(x);
    }
  }
  ws.send(train);
  let inOrder: i32 = 0;
  for (let k: i32 = 0; k < 16; k++) {
    const m: WsFrame = ws.wsFrame();
    if (m.fin && m.opcode === WS_OP_TEXT && text(m.data, ZERO, toI32(m.data.length)) === `message ${k}`) {
      inOrder = inOrder + 1;
    }
  }
  t.eqI32("16 text messages in one write come back in the order sent", inOrder, toI32(16));
  const large: u8[] = pattern(toI32(40000));
  ws.send(wsClientFrame(WS_OP_BINARY, large));
  const joined: WsFrame = ws.wsMessage();
  t.ok("a 40000-byte message comes back as binary", joined.fin && joined.opcode === WS_OP_BINARY);
  t.ok("whole, byte for byte", sameBytes(joined.data, large));
  t.eqI32("in 3 frames", joined.frames, toI32(3));
  t.eqI32("none over 16384 bytes", joined.biggest, toI32(16384));
  ws.send(wsClientFrame(WS_OP_CLOSE, [toU8(0x03), toU8(0xe8)]));
  const bye: WsFrame = ws.wsFrame();
  t.ok(
    "a close with 1000 is answered with a close carrying 1000",
    bye.fin && bye.opcode === WS_OP_CLOSE && sameBytes(bye.data, [toU8(0x03), toU8(0xe8)])
  );
  ws.close();
  const trio: Conn[] = [];
  for (let n: i32 = 0; n < 3; n++) {
    const c: Conn | null = wsOpen(port);
    if (c !== null) {
      trio.push(c);
    }
  }
  t.eqI32("3 connections held open together each upgrade", toI32(trio.length), toI32(3));
  let limited: i32 = 0;
  for (let k: i32 = 0; k < 10; k++) {
    for (const c of trio) {
      c.send(wsClientFrame(WS_OP_TEXT, ascii(`hello ${k}`)));
    }
    for (const c of trio) {
      const m: WsFrame = c.wsFrame();
      if (m.opcode === WS_OP_TEXT && text(m.data, ZERO, toI32(m.data.length)) === `hello ${k}`) {
        limited = limited + 1;
      }
    }
  }
  for (const c of trio) {
    c.send(wsClientFrame(WS_OP_CLOSE, [toU8(0x03), toU8(0xe8)]));
  }
  for (const c of trio) {
    if (c.wsFrame().opcode === WS_OP_CLOSE) {
      limited = limited + 1;
    }
    c.close();
  }
  t.eqI32("and echo 10 messages each, interleaved, and close", limited, toI32(33));
  const oldVersion = new Conn(port);
  oldVersion.send(
    ascii(
      "GET /ws HTTP/1.1\r\nHost: arena\r\nUpgrade: websocket\r\nConnection: Upgrade\r\n" +
        `Sec-WebSocket-Key: ${WS_KEY}\r\nSec-WebSocket-Version: 8\r\n\r\n`
    )
  );
  const versioned: Response = oldVersion.response();
  t.eqI32("an upgrade asking for version 8 answers 426", versioned.status, toI32(426));
  t.eqStr("naming version 13", versioned.field("Sec-WebSocket-Version"), "13");
  oldVersion.close();
  const plainWs = new Conn(port);
  plainWs.send(get("/ws"));
  t.eqI32("GET /ws with no upgrade answers 400", plainWs.response().status, toI32(400));
  plainWs.send(get("/baseline11?a=40&b=2"));
  t.eqStr("and the connection answers the next request", plainWs.response().text(), "42");
  plainWs.close();

  // --- 14. SIGTERM -------------------------------------------------------------------------------
  kill(pid, 15);
  const done: string[] = message(fd, udp, 5000);
  const counted: boolean = done.length === 7;
  t.ok("SIGTERM stops the server", counted && done[0] === "done" && parseInt(done[1]) > 0);
  t.eqI32(
    "slots 0 gave its one worker half the most slots for HTTP/1.1",
    counted ? parseInt(done[2]) : ZERO,
    toI32(524288)
  );
  t.eqI32("and h2c 16384", counted ? parseInt(done[3]) : ZERO, toI32(16384));
  t.eqI32("and TLS the other half, 524288", counted ? parseInt(done[4]) : ZERO, toI32(524288));
  t.eqI32("and HTTP/2 over TLS 16384", counted ? parseInt(done[5]) : ZERO, toI32(16384));
  t.eqI32("and HTTP/3 256", counted ? parseInt(done[6]) : ZERO, toI32(256));
  t.eqI32("and it exits 0", exitStatus(sup, 5000), ZERO);

  // --- 15. no /certs ------------------------------------------------------------------------------
  const bare: i32 = spawn([
    "env",
    `DATABASE_URL=postgres://bench:bench@127.0.0.1:${db[1]}/benchmark`,
    selfPath(),
    "serve",
    `${netLocalPort(fd)}`,
    "0",
    "0",
    "0.0.0.0",
    "0",
    "1",
    DATASET,
    "0",
    `${CERTS}/missing.crt`,
    `${CERTS}/missing.key`,
    "0",
  ]);
  const bareUp: string[] = message(fd, udp, 5000);
  const served: boolean = bareUp.length === 6 && bareUp[0] === "ready" && parseInt(bareUp[1]) > 0;
  t.ok("with no certificate the entry still starts", served);
  t.eqI32("and serves no TLS", served ? parseInt(bareUp[3]) : ZERO, toI32(-1));
  t.eqI32("and no HTTP/2 over TLS", served ? parseInt(bareUp[4]) : ZERO, toI32(-1));
  if (served) {
    const still: Response = once(parseInt(bareUp[1]), get(`/baseline11?a=${a}&b=${b}`));
    t.eqStr("while GET /baseline11 still answers", still.text(), `${a + b}`);
    t.eqStr("advertising no HTTP/3", still.field("alt-svc"), "");
    kill(parseInt(bareUp[5]), 15);
  }
  const quit: string[] = message(fd, udp, 5000);
  const tallied: boolean = quit.length === 7 && quit[0] === "done";
  t.eqI32("its HTTP/1.1 keeps every slot", tallied ? parseInt(quit[2]) : ZERO, toI32(1048576));
  t.eqI32("and TLS has none", tallied ? parseInt(quit[4]) : toI32(-1), ZERO);
  t.eqI32("nor HTTP/2 over TLS", tallied ? parseInt(quit[5]) : toI32(-1), ZERO);
  t.eqI32("nor HTTP/3", tallied ? parseInt(quit[6]) : toI32(-1), ZERO);
  t.eqI32("and it exits 0", exitStatus(bare, 5000), ZERO);

  // --- 16. the image's two processes --------------------------------------------------------------
  const shared: i32 = servePorts(fd, "0", "-1");
  const sharedUp: string[] = message(fd, udp, 5000);
  const one: boolean = sharedUp.length === 6 && sharedUp[0] === "ready" && parseInt(sharedUp[1]) > 0;
  t.ok("with h2c port -1 the entry starts", one);
  t.eqI32("with no h2c port of its own", one ? parseInt(sharedUp[2]) : ZERO, toI32(-1));
  if (one) {
    const both: i32 = parseInt(sharedUp[1]);
    const prefaced: H2Answer = h2Ask(both, h2Sum(toI64(ga), toI64(gb)));
    t.ok("GetSum over h2c on its HTTP/1.1 port answers :status 200", prefaced.ok);
    t.ok("with content-type application/grpc", prefaced.grpcType());
    t.eqStr("with a SumReply holding the sum", `${prefaced.sum()}`, `${ga + gb}`);
    t.eqI32("and trailers carrying grpc-status 0", prefaced.grpcStatus(), ZERO);
    t.eqStr("while GET /baseline11 answers on that port", once(both, get(`/baseline11?a=${a}&b=${b}`)).text(), `${a + b}`);
    // `POST` and the preface's `PRI` part at the third byte, so the head is cut after its second.
    const parted: Response = split(
      both,
      `POST /baseline11?a=${a}&b=${b} HTTP/1.1\r\nHost: arena\r\nTransfer-Encoding: chunked\r\n\r\n2\r\n13\r\n0\r\n\r\n`,
      [2]
    );
    t.eqI32("and a chunked POST cut after its \"PO\" answers 200", parted.status, toI32(200));
    t.eqStr("with the sum and its body added", parted.text(), `${a + b + 13}`);
    kill(parseInt(sharedUp[5]), 15);
  }
  const sharedDone: string[] = message(fd, udp, 5000);
  const sharedOver: boolean = sharedDone.length === 7 && sharedDone[0] === "done";
  t.eqI32("its HTTP/1.1 has the 64 slots asked", sharedOver ? parseInt(sharedDone[2]) : ZERO, toI32(64));
  t.eqI32("and h2c none of its own", sharedOver ? parseInt(sharedDone[3]) : toI32(-1), ZERO);
  t.eqI32("and it exits 0", exitStatus(shared, 5000), ZERO);
  const alone: i32 = servePorts(fd, "-1", "0");
  const aloneUp: string[] = message(fd, udp, 5000);
  const solo: boolean = aloneUp.length === 6 && aloneUp[0] === "ready" && parseInt(aloneUp[2]) > 0;
  t.ok("with port -1 the entry starts", solo);
  t.eqI32("with no HTTP/1.1 port", solo ? parseInt(aloneUp[1]) : ZERO, toI32(-1));
  if (solo) {
    const only: H2Answer = h2Ask(parseInt(aloneUp[2]), h2Sum(toI64(ga), toI64(gb)));
    t.eqStr("and GetSum over its h2c port answers the sum", `${only.sum()}`, `${ga + gb}`);
    t.eqI32("with grpc-status 0", only.grpcStatus(), ZERO);
    kill(parseInt(aloneUp[5]), 15);
  }
  const aloneDone: string[] = message(fd, udp, 5000);
  const aloneOver: boolean = aloneDone.length === 7 && aloneDone[0] === "done";
  t.eqI32("it has no HTTP/1.1 slots", aloneOver ? parseInt(aloneDone[2]) : toI32(-1), ZERO);
  t.eqI32("and h2c the 64 asked", aloneOver ? parseInt(aloneDone[3]) : ZERO, toI32(64));
  t.eqI32("and it exits 0", exitStatus(alone, 5000), ZERO);
  t.eqI32("with both ports -1 the entry exits 1", exitStatus(servePorts(fd, "-1", "-1"), 5000), toI32(1));
  exitStatus(pg, 0);
  netClose(udp);
  netClose(fd);
  return t.done();
};
