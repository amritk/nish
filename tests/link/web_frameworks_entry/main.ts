// The web-frameworks entry (bench/web-frameworks/nish/http-server) against the
// scenario's v2 rules, over loopback. The test runs itself as `serve`,
// `entryMain` with one worker on a port the kernel picks, and the driver is a
// plain client of the server. Every request but the split ones goes over one
// keep-alive connection, so a refusal that dropped the connection or left a
// body unread fails every check after it:
//
//   1. GET / answers 200 with no body; another path 404 and another method
//      405.
//   2. GET /user/{id} answers `{"id":...}` for eight ASCII digits, also
//      percent-encoded and with a query beside them; seven digits, nine
//      digits, a letter and a bad escape answer 400.
//   3. POST /user answers 200 with no body, with a `Content-Length` body and
//      a chunked one.
//   4. GET /serialization?seed=... answers 100 `{"seed":...}` objects for
//      eight lowercase letters, also with the name and value
//      percent-encoded; no query, an empty or a capital or a `+` value, seven
//      letters, a second pair, a trailing `&`, another name and a bad escape
//      answer 400.
//   5. POST /deserialization answers `{"count":100,"checksum":...}`, the ids'
//      sum, for a JSON body sent with `Content-Length`, chunked, with a
//      charset, under `+json`, with an id written 2.0; a missing or non-JSON
//      media type answers 415, and a query, 99 items, a fractional,
//      negative, too large or string id, an item that is not an object, a
//      root that is not an object and a malformed body 400.
//   6. POST /upload answers the file's first and last bytes and SHA-256 for
//      one `file` part with a filename, beside text fields and unselected
//      inputs, and nulls for an empty file; a 256 KiB file, chunked and
//      written in pieces, hashes to the bytes sent; a media type that is not
//      `multipart/form-data` answers 415, and a missing, empty or quoted
//      empty boundary, no file, a file under another name, a `file` text
//      field, two files, an empty body and each malformed framing 400.
//   7. A request split inside its request line, after its head and inside a
//      chunked body is answered as one.
//   8. SIGTERM stops the server, which has answered every request and exits
//      0.
//
// Every wait is bounded: five seconds without a wake is a failure, never a
// hang. The driver kills and reaps the server whatever its checks found.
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
import { kill, platform, spawn, waitPid } from "nish:process";
import { sha256 } from "nish/crypto/sha256";
import { http1Chunk, http1LastChunk } from "nish/net/http1-codec";
import { preforkArgs } from "nish/net/prefork";
import { Suite } from "nish/testing";
import { EntryServer, entryMain } from "../../../bench/web-frameworks/nish/http-server/server";
import { ZERO, ascii } from "../net_tls_record_common/bytes";

const WOULD_BLOCK: i32 = -11;
/** SHA-256 of "abc" (FIPS 180-2, appendix B.1). */
const ABC_SHA256: string = "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad";
/** SHA-256 of no bytes. */
const EMPTY_SHA256: string = "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855";
/** The boundary the upload cases use. */
const B: string = "XyZ";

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
  /** The requests `ask` sent. */
  asked: i32 = 0;

  constructor(port: i32) {
    this.got = [];
    this.buf = new Array<u8>(65536);
    this.ready = new Array<i32>(2);
    const addr: u8[] = new Array<u8>(18);
    netAddress(addr, "127.0.0.1", port);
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

  /** Writes every byte of `bytes`, waiting while the socket is full. */
  send(bytes: u8[]): void {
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

  /** Reads what arrives within five seconds into `got`; false on a timeout or an end. */
  fill(): boolean {
    if (this.ended) {
      return false;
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

  /** Sends `request` and reads its response. */
  ask(request: u8[]): Response {
    this.asked = this.asked + 1;
    this.send(request);
    return this.response();
  }

  close(): void {
    if (this.fd >= 0) {
      netClose(this.fd);
    }
    netClose(this.loop);
  }
}

/** `a` followed by `b`. */
const join = (a: u8[], b: u8[]): u8[] => {
  const out: u8[] = a.slice(0);
  for (const x of b) {
    out.push(x);
  }
  return out;
};

/** A GET of `target`. */
const get = (target: string): u8[] => ascii(`GET ${target} HTTP/1.1\r\nHost: entry\r\n\r\n`);

/** A POST of `body` to `target` with `Content-Length`, under `type` unless it is empty. */
const post = (target: string, type: string, body: u8[]): u8[] => {
  const typed: string = type.length > 0 ? `Content-Type: ${type}\r\n` : "";
  return join(ascii(`POST ${target} HTTP/1.1\r\nHost: entry\r\n${typed}Content-Length: ${body.length}\r\n\r\n`), body);
};

/** A POST of `body` to `target` under `type`, chunked in pieces of `size` bytes, the last one shorter. */
const chunked = (target: string, type: string, body: u8[], size: i32): u8[] => {
  const out: u8[] = ascii(
    `POST ${target} HTTP/1.1\r\nHost: entry\r\nContent-Type: ${type}\r\nTransfer-Encoding: chunked\r\n\r\n`
  );
  for (let at: i32 = 0; at < toI32(body.length); at = at + size) {
    const len: i32 = at + size < toI32(body.length) ? size : toI32(body.length) - at;
    for (const x of http1Chunk(body, at, len)) {
      out.push(x);
    }
  }
  for (const x of http1LastChunk()) {
    out.push(x);
  }
  return out;
};

/** `request`, written in pieces cut at each of `cuts`, with a pause after each, on a connection of its own. */
const split = (port: i32, request: u8[], cuts: i32[]): Response => {
  const c = new Conn(port);
  let from: i32 = 0;
  for (const cut of cuts) {
    c.send(request.slice(from, cut));
    pause(30);
    from = cut;
  }
  c.send(request.slice(from));
  const r: Response = c.response();
  c.close();
  return r;
};

/** `size` bytes that repeat only every 251, so a dropped or doubled run shows. */
const pattern = (size: i32): u8[] => {
  const out: u8[] = new Array<u8>(size);
  for (let k: i32 = 0; k < size; k++) {
    out[k] = toU8(k % 251);
  }
  return out;
};

/** `bytes` as lowercase hexadecimal. */
const hex = (bytes: u8[]): string => {
  const digits: string = "0123456789abcdef";
  let out: string = "";
  for (const b of bytes) {
    out = out + digits.substring(toI32(b) >> 4, (toI32(b) >> 4) + 1) + digits.substring(toI32(b) & 15, (toI32(b) & 15) + 1);
  }
  return out;
};

/** A deserialization body of `count` items, item k's id 7k, except the last's, written `last` when given. */
const items = (count: i32, last: string = ""): u8[] => {
  let out: string = '{"items":[';
  for (let k: i32 = 0; k < count; k++) {
    const id: string = k === count - 1 && last.length > 0 ? last : `${7 * k}`;
    out = out + (k > 0 ? "," : "") + `{"id":${id},"name":"item ${k}"}`;
  }
  return ascii(out + "]}");
}

/** The answer to `items(100)`: the ids 0, 7, .. 693 sum to 34650. */
const ITEMS_ANSWER: string = '{"count":100,"checksum":34650}';

/** A form part named `name`, with `filename` when it is not "-", holding `body`, opened by boundary `b`. */
const part = (b: string, name: string, filename: string, body: string): string => {
  const file: string = filename !== "-" ? `; filename="${filename}"` : "";
  const typed: string = filename !== "-" ? "Content-Type: application/octet-stream\r\n" : "";
  return `--${b}\r\nContent-Disposition: form-data; name="${name}"${file}\r\n${typed}\r\n${body}\r\n`;
};

/** A POST /upload of the form `parts` under boundary B, closed by its last delimiter. */
const form = (parts: string): u8[] =>
  post("/upload", `multipart/form-data; boundary=${B}`, ascii(`${parts}--${B}--\r\n`));

/** `first_byte`, `last_byte` and `checksum` as the upload route writes them. */
const uploaded = (first: string, last: string, checksum: string): string =>
  `{"first_byte":${first},"last_byte":${last},"checksum":"${checksum}"}`;

/** This program's path, for running it again. */
const selfPath = (): string => {
  const exe: string | null = platform === "linux" ? realpathSync("/proc/self/exe") : null;
  return exe !== null ? exe : process.argv[0];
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
 * `serve <udp port> <port> <host> <workers>`: main.ts's program, telling the
 * driver `ready <port>` once it listens and `done <answered>` once SIGTERM
 * stops it.
 */
const serve = (argv: string[]): i32 => {
  const driver: i32 = parseInt(preforkArgs(argv)[2]);
  return entryMain(
    argv,
    3,
    (worker: i32, port: i32): void => {
      tell(driver, `ready ${port}`);
    },
    (worker: i32, server: EntryServer): void => {
      tell(driver, `done ${server.answered}`);
    }
  );
};

export const main = (): i32 => {
  const args: string[] = preforkArgs(process.argv);
  if (args.length > 1 && args[1] === "serve") {
    return serve(process.argv);
  }
  const t = new Suite("web-frameworks entry");
  if (platform !== "linux") {
    t.skip("the entry serves", "the entry's server runs on Linux");
    return t.done();
  }
  const fd: i32 = udpBind("127.0.0.1", ZERO, ZERO);
  const udp: i32 = pollCreate();
  pollAdd(udp, fd, 1, ZERO);
  const server: i32 = spawn([selfPath(), "serve", `${netLocalPort(fd)}`, "0", "127.0.0.1", "1"]);
  const up: string[] = message(fd, udp, 5000);
  const started: boolean = up.length === 2 && up[0] === "ready" && parseInt(up[1]) > 0;
  t.ok("the entry starts and listens", started);
  if (!started) {
    exitStatus(server, 0);
    return t.done();
  }
  const port: i32 = parseInt(up[1]);
  const c = new Conn(port);

  // --- 1. GET / --------------------------------------------------------------------------------
  const root: Response = c.ask(get("/"));
  t.eqI32("GET / answers 200", root.status, toI32(200));
  t.eqI32("with no body", toI32(root.body.length), ZERO);
  t.eqI32("another path answers 404", c.ask(get("/users")).status, toI32(404));
  t.eqI32("another method answers 405", c.ask(ascii("DELETE / HTTP/1.1\r\nHost: entry\r\n\r\n")).status, toI32(405));

  // --- 2. GET /user/{id} -----------------------------------------------------------------------
  const user: Response = c.ask(get("/user/00000042"));
  t.eqI32("GET /user/00000042 answers 200", user.status, toI32(200));
  t.eqStr("with the id as a string", user.text(), '{"id":"00000042"}');
  t.eqStr("as application/json", user.field("Content-Type"), "application/json");
  t.eqStr("percent-encoded digits are decoded", c.ask(get("/user/%30%30%30%30%30%30%34%32")).text(), '{"id":"00000042"}');
  t.eqStr("a query beside the id is ignored", c.ask(get("/user/12345678?x=1")).text(), '{"id":"12345678"}');
  t.eqI32("seven digits answer 400", c.ask(get("/user/0000042")).status, toI32(400));
  t.eqI32("nine digits answer 400", c.ask(get("/user/000000042")).status, toI32(400));
  t.eqI32("a letter answers 400", c.ask(get("/user/0000004a")).status, toI32(400));
  t.eqI32("an encoded letter answers 400", c.ask(get("/user/0000004%61")).status, toI32(400));
  t.eqI32("a bad escape answers 400", c.ask(get("/user/0000004%g2")).status, toI32(400));

  // --- 3. POST /user ---------------------------------------------------------------------------
  const created: Response = c.ask(post("/user", "application/json", ascii('{"name":"n"}')));
  t.eqI32("POST /user answers 200", created.status, toI32(200));
  t.eqI32("with no body", toI32(created.body.length), ZERO);
  t.eqI32("a chunked POST /user answers 200", c.ask(chunked("/user", "application/json", ascii('{"name":"n"}'), 5)).status, toI32(200));

  // --- 4. GET /serialization -------------------------------------------------------------------
  let seeds: string = "[";
  for (let k: i32 = 0; k < 100; k++) {
    seeds = seeds + (k > 0 ? "," : "") + '{"seed":"abcdefgh"}';
  }
  seeds = seeds + "]";
  const serial: Response = c.ask(get("/serialization?seed=abcdefgh"));
  t.eqI32("GET /serialization?seed=abcdefgh answers 200", serial.status, toI32(200));
  t.eqStr("with 100 objects holding the seed", serial.text(), seeds);
  t.eqStr("as application/json", serial.field("Content-Type"), "application/json");
  t.eqStr("a percent-encoded name and value are decoded", c.ask(get("/serialization?%73eed=abc%64efgh")).text(), seeds);
  t.eqI32("no query answers 400", c.ask(get("/serialization")).status, toI32(400));
  t.eqI32("an empty query answers 400", c.ask(get("/serialization?")).status, toI32(400));
  t.eqI32("an empty seed answers 400", c.ask(get("/serialization?seed=")).status, toI32(400));
  t.eqI32("a seed with no = answers 400", c.ask(get("/serialization?seed")).status, toI32(400));
  t.eqI32("capitals answer 400", c.ask(get("/serialization?seed=ABCDEFGH")).status, toI32(400));
  t.eqI32("a + (a space) answers 400", c.ask(get("/serialization?seed=abcd+fgh")).status, toI32(400));
  t.eqI32("seven letters answer 400", c.ask(get("/serialization?seed=abcdefg")).status, toI32(400));
  t.eqI32("nine letters answer 400", c.ask(get("/serialization?seed=abcdefghi")).status, toI32(400));
  t.eqI32("a second pair answers 400", c.ask(get("/serialization?seed=abcdefgh&x=1")).status, toI32(400));
  t.eqI32("a repeated seed answers 400", c.ask(get("/serialization?seed=abcdefgh&seed=abcdefgh")).status, toI32(400));
  t.eqI32("a trailing & answers 400", c.ask(get("/serialization?seed=abcdefgh&")).status, toI32(400));
  t.eqI32("another name answers 400", c.ask(get("/serialization?seeds=abcdefgh")).status, toI32(400));
  t.eqI32("a bad escape answers 400", c.ask(get("/serialization?seed=abcdefg%zz")).status, toI32(400));

  // --- 5. POST /deserialization ----------------------------------------------------------------
  const body: u8[] = items(100);
  const des: Response = c.ask(post("/deserialization", "application/json", body));
  t.eqI32("POST /deserialization answers 200", des.status, toI32(200));
  t.eqStr("with the count and the ids' sum", des.text(), ITEMS_ANSWER);
  t.eqStr("as application/json", des.field("Content-Type"), "application/json");
  t.eqStr("a chunked body is read whole", c.ask(chunked("/deserialization", "application/json", body, 333)).text(), ITEMS_ANSWER);
  t.eqStr(
    "a charset parameter is accepted",
    c.ask(post("/deserialization", "application/json; charset=utf-8", body)).text(),
    ITEMS_ANSWER
  );
  t.eqStr("a +json type is accepted", c.ask(post("/deserialization", "application/vnd.bench+json", body)).text(), ITEMS_ANSWER);
  t.eqStr(
    "an id written 693.0 is integral",
    c.ask(post("/deserialization", "application/json", items(100, "693.0"))).text(),
    ITEMS_ANSWER
  );
  t.eqI32("text/plain answers 415", c.ask(post("/deserialization", "text/plain", body)).status, toI32(415));
  t.eqI32("no media type answers 415", c.ask(post("/deserialization", "", body)).status, toI32(415));
  t.eqI32("a bare +json answers 415", c.ask(post("/deserialization", "application/+json", body)).status, toI32(415));
  t.eqI32("a query answers 400", c.ask(post("/deserialization?x=1", "application/json", body)).status, toI32(400));
  t.eqI32("99 items answer 400", c.ask(post("/deserialization", "application/json", items(99))).status, toI32(400));
  t.eqI32("101 items answer 400", c.ask(post("/deserialization", "application/json", items(101))).status, toI32(400));
  t.eqI32("a fractional id answers 400", c.ask(post("/deserialization", "application/json", items(100, "1.5"))).status, toI32(400));
  t.eqI32("a negative id answers 400", c.ask(post("/deserialization", "application/json", items(100, "-1"))).status, toI32(400));
  t.eqStr(
    "an id of 1000000 is in range",
    c.ask(post("/deserialization", "application/json", items(100, "1000000"))).text(),
    '{"count":100,"checksum":1033957}'
  );
  t.eqI32("an id past 1000000 answers 400", c.ask(post("/deserialization", "application/json", items(100, "1000001"))).status, toI32(400));
  t.eqI32("a string id answers 400", c.ask(post("/deserialization", "application/json", items(100, '"7"'))).status, toI32(400));
  let notObject: string = '{"items":[';
  for (let k: i32 = 0; k < 100; k++) {
    notObject = notObject + (k > 0 ? "," : "") + `${k}`;
  }
  t.eqI32(
    "an item that is not an object answers 400",
    c.ask(post("/deserialization", "application/json", ascii(notObject + "]}"))).status,
    toI32(400)
  );
  t.eqI32("a root that is not an object answers 400", c.ask(post("/deserialization", "application/json", ascii("[]"))).status, toI32(400));
  t.eqI32("a malformed body answers 400", c.ask(post("/deserialization", "application/json", body.slice(0, 500))).status, toI32(400));
  t.eqI32("an empty body answers 400", c.ask(post("/deserialization", "application/json", [])).status, toI32(400));

  // --- 6. POST /upload -------------------------------------------------------------------------
  const one: Response = c.ask(form(part(B, "file", "a.bin", "abc")));
  t.eqI32("POST /upload of one file answers 200", one.status, toI32(200));
  t.eqStr("with its first and last bytes and SHA-256", one.text(), uploaded("97", "99", ABC_SHA256));
  t.eqStr("as application/json", one.field("Content-Type"), "application/json");
  t.eqStr(
    "text fields around the file are ignored",
    c.ask(form(part(B, "description", "-", "d") + part(B, "file", "a.bin", "abc") + part(B, "note", "-", "n"))).text(),
    uploaded("97", "99", ABC_SHA256)
  );
  t.eqStr(
    "unselected inputs, before and after, are ignored",
    c.ask(form(part(B, "file", "", "") + part(B, "file", "a.bin", "abc") + part(B, "other", "", ""))).text(),
    uploaded("97", "99", ABC_SHA256)
  );
  t.eqStr("an empty file answers nulls", c.ask(form(part(B, "file", "e.bin", ""))).text(), uploaded("null", "null", EMPTY_SHA256));
  t.eqStr(
    "a quoted boundary is unquoted",
    c.ask(post("/upload", `multipart/form-data; boundary="${B}"`, ascii(`${part(B, "file", "a.bin", "abc")}--${B}--\r\n`))).text(),
    uploaded("97", "99", ABC_SHA256)
  );
  const big: u8[] = pattern(262144);
  const bigForm: u8[] = join(
    join(ascii(`--${B}\r\nContent-Disposition: form-data; name="file"; filename="big.bin"\r\n\r\n`), big),
    ascii(`\r\n--${B}--\r\n`)
  );
  const bigAnswer: string = uploaded("0", `${(262144 - 1) % 251}`, hex(sha256(big)));
  t.eqStr("a 256 KiB file hashes to the bytes sent", c.ask(post("/upload", `multipart/form-data; boundary=${B}`, bigForm)).text(), bigAnswer);
  t.eqStr(
    "and sent chunked",
    c.ask(chunked("/upload", `multipart/form-data; boundary=${B}`, bigForm, 16000)).text(),
    bigAnswer
  );
  t.eqI32("multipart/mixed answers 415", c.ask(post("/upload", `multipart/mixed; boundary=${B}`, ascii(`${part(B, "file", "a", "x")}--${B}--\r\n`))).status, toI32(415));
  t.eqI32("no media type answers 415", c.ask(post("/upload", "", ascii(`${part(B, "file", "a", "x")}--${B}--\r\n`))).status, toI32(415));
  t.eqI32("no boundary answers 400", c.ask(post("/upload", "multipart/form-data", ascii(`${part(B, "file", "a", "x")}--${B}--\r\n`))).status, toI32(400));
  t.eqI32("an empty boundary answers 400", c.ask(post("/upload", "multipart/form-data; boundary=", ascii("----\r\n"))).status, toI32(400));
  t.eqI32('a boundary of "" answers 400', c.ask(post("/upload", 'multipart/form-data; boundary=""', ascii("----\r\n"))).status, toI32(400));
  t.eqI32("text fields alone answer 400", c.ask(form(part(B, "description", "-", "d"))).status, toI32(400));
  t.eqI32("a file under another name answers 400", c.ask(form(part(B, "upload", "a.bin", "abc"))).status, toI32(400));
  t.eqI32("a file field holding text answers 400", c.ask(form(part(B, "file", "-", "text"))).status, toI32(400));
  t.eqI32("a file then a file text field answers 400", c.ask(form(part(B, "file", "a.bin", "abc") + part(B, "file", "-", "t"))).status, toI32(400));
  t.eqI32("a file text field then a file answers 400", c.ask(form(part(B, "file", "-", "t") + part(B, "file", "a.bin", "abc"))).status, toI32(400));
  t.eqI32("two files answer 400", c.ask(form(part(B, "file", "a.bin", "abc") + part(B, "file", "b.bin", "def"))).status, toI32(400));
  t.eqI32("unselected inputs alone answer 400", c.ask(form(part(B, "file", "", "") + part(B, "file", "", ""))).status, toI32(400));
  t.eqI32("an empty body answers 400", c.ask(post("/upload", `multipart/form-data; boundary=${B}`, [])).status, toI32(400));
  t.eqI32("no parts answer 400", c.ask(form("")).status, toI32(400));
  t.eqI32("a malformed body answers 400", c.ask(post("/upload", `multipart/form-data; boundary=${B}`, ascii("{"))).status, toI32(400));
  t.eqI32(
    "an incomplete last delimiter answers 400",
    c.ask(post("/upload", `multipart/form-data; boundary=${B}`, ascii(`${part(B, "file", "a.bin", "abc")}--${B}`))).status,
    toI32(400)
  );
  t.eqI32(
    "a mismatched boundary answers 400",
    c.ask(post("/upload", "multipart/form-data; boundary=Other", ascii(`${part(B, "file", "a.bin", "abc")}--${B}--\r\n`))).status,
    toI32(400)
  );
  t.eqI32(
    "truncated part headers answer 400",
    c.ask(post("/upload", `multipart/form-data; boundary=${B}`, ascii(`--${B}\r\nContent-Disposition: form-data; name="file"; filename="a"`))).status,
    toI32(400)
  );
  t.eqI32(
    "an incomplete trailing part answers 400",
    c.ask(post("/upload", `multipart/form-data; boundary=${B}`, ascii(`${part(B, "file", "a.bin", "abc")}--${B}\r\nContent-Disposition: form-data; name="x"\r\n\r\nab`))).status,
    toI32(400)
  );

  // --- 7. split writes -------------------------------------------------------------------------
  t.eqStr("a request split inside its request line is answered as one", split(port, get("/user/00000042"), [6, 12]).text(), '{"id":"00000042"}');
  const posted: u8[] = post("/deserialization", "application/json", body);
  const headLen: i32 = toI32(posted.length) - toI32(body.length);
  t.eqStr("a body sent after its head is answered as one", split(port, posted, [headLen, headLen + 1000]).text(), ITEMS_ANSWER);
  const chunks: u8[] = chunked("/deserialization", "application/json", body, 700);
  t.eqStr("a chunked body split inside its chunks is answered as one", split(port, chunks, [150, 160, 1000, 2500]).text(), ITEMS_ANSWER);

  // --- 8. SIGTERM ------------------------------------------------------------------------------
  c.close();
  kill(server, 15);
  const done: string[] = message(fd, udp, 5000);
  t.ok("SIGTERM stops the server", done.length === 2 && done[0] === "done");
  t.eqI32("which answered every request", done.length === 2 ? parseInt(done[1]) : toI32(-1), c.asked + 3);
  t.eqI32("and it exits 0", exitStatus(server, 5000), ZERO);
  netClose(fd);
  netClose(udp);
  return t.done();
};
