// The web-frameworks entry (bench/web-frameworks/nish/http-server) against the
// scenario's v2 rules, over loopback. The test runs itself as `serve`,
// `entryMain` with one worker on a port the kernel picks, and the driver is a
// plain client of the server. Every request but the split ones goes over one
// keep-alive connection (a target a parser may refuse goes alone on its
// own), so a refusal that dropped the connection or left a
// body unread fails every check after it:
//
//   1. GET / answers 200 with no body; another path 404 and another method
//      405.
//   2. GET /user/{id} answers `{"id":...}` for routing.feature's accepted
//      paths, eight ASCII digits also percent-encoded, with a query beside
//      them that cannot replace the id, and for successive ids; each of its
//      refused paths answers 400.
//   3. POST /user answers 200 with no body, with a `Content-Length` body, a
//      chunked one and an empty one in each framing.
//   4. GET /serialization?seed=... answers 100 `{"seed":...}` objects for
//      serialization.feature's accepted queries and for successive seeds;
//      each of its refused queries, and their siblings, answers 400.
//   5. POST /deserialization answers `{"count":100,"checksum":...}`, the ids'
//      sum, for each of deserialization.feature's accepted media types; each
//      refused one answers 415 under a whole, a truncated and an empty body;
//      each refused body and query answers 400, and the connection recovers
//      to answer each body its own. Every body goes both with
//      `Content-Length` and chunked.
//   6. POST /upload answers the file's first and last bytes and SHA-256 for
//      upload.feature's contents and boundaries, beside text fields and
//      unselected inputs, and nulls for an empty file; a 256 KiB file hashes
//      to the bytes sent; each refused media type answers 415, each refused
//      form 400, and the connection recovers to describe each file as its
//      own. Every body goes both with `Content-Length` and chunked.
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
  /** The server's port. */
  port: i32;
  /** The requests the driver sent: on this connection by `ask`, and on one of its own by `split`. */
  asked: i32 = 0;

  constructor(port: i32) {
    this.port = port;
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

/** A POST of `body` to `target` under `type` unless it is empty, chunked in pieces of `size` bytes, the last one shorter. */
const chunked = (target: string, type: string, body: u8[], size: i32): u8[] => {
  const typed: string = type.length > 0 ? `Content-Type: ${type}\r\n` : "";
  const out: u8[] = ascii(`POST ${target} HTTP/1.1\r\nHost: entry\r\n${typed}Transfer-Encoding: chunked\r\n\r\n`);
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

/**
 * `request`, written in pieces cut at each of `cuts`, with a pause after each,
 * on a connection of its own; `main` counts it. With no cuts it is one request
 * alone, for a target that may cost the server its connection.
 *
 * The 30 ms pause is all that keeps the pieces apart: on a loaded machine the
 * kernel can still hand the server two pieces in one read, and the case then
 * proves less without failing.
 */
const split = (main: Conn, request: u8[], cuts: i32[]): Response => {
  main.asked = main.asked + 1;
  const c = new Conn(main.port);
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

/** A POST of `body` to `target` under `type`, chunked in 333-byte pieces when `chunk` holds, else with `Content-Length`. */
const send = (chunk: boolean, target: string, type: string, body: u8[]): u8[] =>
  chunk ? chunked(target, type, body, 333) : post(target, type, body);

/** How `send` frames a body, for a check's name. */
const framing = (chunk: boolean): string => (chunk ? "chunked" : "with Content-Length");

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

/** A deserialization body of 100 items as `items` writes them, except item `at`, written `item` whole. */
const itemsWith = (at: i32, item: string): u8[] => {
  let out: string = '{"items":[';
  for (let k: i32 = 0; k < 100; k++) {
    out = out + (k > 0 ? "," : "") + (k === at ? item : `{"id":${7 * k},"name":"item ${k}"}`);
  }
  return ascii(out + "]}");
};

/** The serialization answer for `seed`: 100 objects holding it. */
const seeded = (seed: string): string => {
  let out: string = "[";
  for (let k: i32 = 0; k < 100; k++) {
    out = out + (k > 0 ? "," : "") + `{"seed":"${seed}"}`;
  }
  return out + "]";
};

/** Checks that `r` is typed `application/json`, with or without a charset, and carries no `Content-Encoding`. */
const jsonTyped = (t: Suite, what: string, r: Response): void => {
  const type: string = r.field("Content-Type");
  t.ok(`${what} is typed application/json`, type === "application/json" || type.startsWith("application/json;"));
  t.eqStr(`${what} has no Content-Encoding`, r.field("Content-Encoding"), "");
};

/** A form part named `name`, with `filename` when it is not "-", holding `body`, opened by boundary `b`. */
const part = (b: string, name: string, filename: string, body: string): string => {
  const file: string = filename !== "-" ? `; filename="${filename}"` : "";
  const typed: string = filename !== "-" ? "Content-Type: application/octet-stream\r\n" : "";
  return `--${b}\r\nContent-Disposition: form-data; name="${name}"${file}\r\n${typed}\r\n${body}\r\n`;
};

/** A form of one `file` part holding `data`, under boundary `b`, closed by its last delimiter. */
const fileForm = (b: string, data: u8[]): u8[] => namedFileForm(b, "f.bin", "application/octet-stream", data);

/** A form of one `file` part named `filename`, typed `type` (no Content-Type when empty), holding `data`, under boundary `b`. */
const namedFileForm = (b: string, filename: string, type: string, data: u8[]): u8[] => {
  const typed: string = type.length > 0 ? `Content-Type: ${type}\r\n` : "";
  return join(
    join(ascii(`--${b}\r\nContent-Disposition: form-data; name="file"; filename="${filename}"\r\n${typed}\r\n`), data),
    ascii(`\r\n--${b}--\r\n`)
  );
};

/** The upload route's answer for `data`. */
const uploadedOf = (data: u8[]): string =>
  data.length === 0
    ? uploaded("null", "null", EMPTY_SHA256)
    : uploaded(`${data[0]}`, `${data[toI32(data.length) - 1]}`, hex(sha256(data)));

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
  t.eqI32("GET / has no body", toI32(root.body.length), ZERO);
  t.eqI32("another path answers 404", c.ask(get("/users")).status, toI32(404));
  t.eqI32("another method answers 405", c.ask(ascii("DELETE / HTTP/1.1\r\nHost: entry\r\n\r\n")).status, toI32(405));

  // --- 2. GET /user/{id} -----------------------------------------------------------------------
  const user: Response = c.ask(get("/user/00000042"));
  t.eqI32("GET /user/00000042 answers 200", user.status, toI32(200));
  t.eqStr("with the id as a string", user.text(), '{"id":"00000042"}');
  jsonTyped(t, "the user", user);
  // routing.feature's accepted paths, then its successive ids on one connection.
  const ids: string[] = ["00000000", "12345678", "99999999", "%30%30%30%30%30%30%34%32", "000000%34%32"];
  const idAnswers: string[] = ["00000000", "12345678", "99999999", "00000042", "00000042"];
  for (let k: i32 = 0; k < toI32(ids.length); k++) {
    t.eqStr(`GET /user/${ids[k]} answers its id`, c.ask(get(`/user/${ids[k]}`)).text(), `{"id":"${idAnswers[k]}"}`);
  }
  const nextIds: string[] = ["00000042", "99999999", "00000000", "00000042"];
  for (let k: i32 = 0; k < toI32(nextIds.length); k++) {
    const id: string = nextIds[k];
    t.eqStr(`GET /user request ${k + 1} for ${id} answers it`, c.ask(get(`/user/${id}`)).text(), `{"id":"${id}"}`);
  }
  t.eqStr("a query beside the id is ignored", c.ask(get("/user/12345678?x=1")).text(), '{"id":"12345678"}');
  t.eqStr("a query id cannot replace the path's", c.ask(get("/user/00000042?id=99999999")).text(), '{"id":"00000042"}');
  t.eqStr("nor a query id[]", split(c, get("/user/00000042?id[]=99999999"), []).text(), '{"id":"00000042"}');
  // routing.feature's refused ids (400 or 404 there), and their siblings.
  const badIds: string[] = [
    "0",
    "0000042",
    "000000042",
    "abcdefgh",
    "1234abcd",
    "0000004a",
    "0000004%61",
    "0000004%g2",
    "12345.67",
    "-1234567",
    "+1234567",
    "1234567%20",
    "1234567%0A",
    "12345678%0A",
    "%0A12345678",
    "1234567%C3%A9",
    "%D9%A0%D9%A1%D9%A2%D9%A3%D9%A4%D9%A5%D9%A6%D9%A7",
    "invalid?id=00000042",
  ];
  for (const id of badIds) {
    t.eqI32(`GET /user/${id} answers 400`, c.ask(get(`/user/${id}`)).status, toI32(400));
  }

  // --- 3. POST /user ---------------------------------------------------------------------------
  const created: Response = c.ask(post("/user", "application/json", ascii('{"name":"n"}')));
  t.eqI32("POST /user answers 200", created.status, toI32(200));
  t.eqI32("POST /user has no body", toI32(created.body.length), ZERO);
  t.eqI32("a chunked POST /user answers 200", c.ask(chunked("/user", "application/json", ascii('{"name":"n"}'), 5)).status, toI32(200));
  // routing.feature's "Method dispatch": POST /user with an empty body, in both framings.
  const empty: Response = c.ask(post("/user", "", []));
  t.eqI32("POST /user with an empty body answers 200", empty.status, toI32(200));
  t.eqI32("with no body", toI32(empty.body.length), ZERO);
  const emptyChunked: Response = c.ask(chunked("/user", "", [], 5));
  t.eqI32("a chunked POST /user with an empty body answers 200", emptyChunked.status, toI32(200));
  t.eqI32("with no body either", toI32(emptyChunked.body.length), ZERO);

  // --- 4. GET /serialization -------------------------------------------------------------------
  const serial: Response = c.ask(get("/serialization?seed=abcdefgh"));
  t.eqI32("GET /serialization?seed=abcdefgh answers 200", serial.status, toI32(200));
  t.eqStr("with 100 objects holding the seed", serial.text(), seeded("abcdefgh"));
  jsonTyped(t, "the serialization", serial);
  // serialization.feature's accepted queries, then its successive seeds on one connection.
  const queries: string[] = ["seed=aaaaaaaa", "seed=zzzzzzzz", "seed=azbycxdw", "%73eed=abcdefgh", "seed=%61%62%63%64%65%66%67%68", "%73eed=abc%64efgh"];
  const queried: string[] = ["aaaaaaaa", "zzzzzzzz", "azbycxdw", "abcdefgh", "abcdefgh", "abcdefgh"];
  for (let k: i32 = 0; k < toI32(queries.length); k++) {
    t.eqStr(`?${queries[k]} answers its seed`, c.ask(get(`/serialization?${queries[k]}`)).text(), seeded(queried[k]));
  }
  const nextSeeds: string[] = ["abcdefgh", "zzzzzzzz", "abcdefgh"];
  for (let k: i32 = 0; k < toI32(nextSeeds.length); k++) {
    const seed: string = nextSeeds[k];
    t.eqStr(`GET /serialization request ${k + 1} for ${seed} answers it`, c.ask(get(`/serialization?seed=${seed}`)).text(), seeded(seed));
  }
  // serialization.feature's refused queries, and their siblings; the ones
  // with a raw `[` go alone, since a parser may refuse the target and close.
  const badQueries: string[] = [
    "",
    "?",
    "?seed",
    "?seed=",
    "?seed=abcdefg",
    "?seed=abcdefghi",
    "?seed=12345678",
    "?seed=abcdefg1",
    "?seed=ABCDEFGH",
    "?seed=abcd-fgh",
    "?seed=abcd+fgh",
    "?seed=abcd%C3%A9fgh",
    "?seed=abcdefgh%0A",
    "?seed=%0Aabcdefgh",
    "?seed=abcdefg%zz",
    "?seed%5B%5D=abcdefgh",
    "?Seed=abcdefgh",
    "?seeds=abcdefgh",
    "?seed=abcdefgh&seed=zzzzzzzz",
    "?seed=abcdefgh&seed=abcdefgh",
    "?seed=abcdefgh&%73eed=zzzzzzzz",
    "?%73eed=abcdefgh&seed=zzzzzzzz",
    "?seed=abcdefgh&%73eed=abcdefgh",
    "?seed=abcdefgh&count=100",
    "?seed=abcdefgh&other=",
    "?seed=abcdefgh&x=1",
    "?seed=abcdefgh&",
    "?&seed=abcdefgh",
  ];
  for (const q of badQueries) {
    t.eqI32(`GET /serialization${q} answers 400`, c.ask(get(`/serialization${q}`)).status, toI32(400));
  }
  for (const q of ["?seed[]=abcdefgh", "?seed[value]=abcdefgh", "?seed=abcdefgh&seed[]=zzzzzzzz"]) {
    t.eqI32(`GET /serialization${q} answers 400`, split(c, get(`/serialization${q}`), []).status, toI32(400));
  }

  // --- 5. POST /deserialization ----------------------------------------------------------------
  const body: u8[] = items(100);
  const des: Response = c.ask(post("/deserialization", "application/json", body));
  t.eqI32("POST /deserialization answers 200", des.status, toI32(200));
  t.eqStr("with the count and the ids' sum", des.text(), ITEMS_ANSWER);
  jsonTyped(t, "the deserialization", des);
  t.eqStr(
    "an id written 693.0 is integral",
    c.ask(post("/deserialization", "application/json", items(100, "693.0"))).text(),
    ITEMS_ANSWER
  );
  t.eqStr("and one written 6.93e2", c.ask(post("/deserialization", "application/json", items(100, "6.93e2"))).text(), ITEMS_ANSWER);
  t.eqStr(
    "an id of 1000000 is in range",
    c.ask(post("/deserialization", "application/json", items(100, "1000000"))).text(),
    '{"count":100,"checksum":1033957}'
  );
  // deserialization.feature's accepted media types, each with both framings.
  const jsonTypes: string[] = [
    "application/json",
    "application/json; charset=utf-8",
    "application/problem+json",
    "application/vnd.api+json",
    "application/vnd.benchmark+json; charset=utf-8",
    "text/x-json",
    "application/jsonrequest",
  ];
  // Its refused ones, each 415 before the body is parsed: under a whole, a
  // truncated and an empty body alike.
  const otherTypes: string[] = [
    "",
    "text/plain",
    "application/xml",
    "application/x-www-form-urlencoded",
    "application/jsonp",
    "application/+json",
    "multipart/form-data; boundary=x",
  ];
  const before: u8[][] = [body, ascii("{"), []];
  const beforeNames: string[] = ["a whole body", "a truncated body", "an empty body"];
  // Its refused bodies, and their siblings, each 400.
  let nonObjects: string = '{"items":[';
  for (let k: i32 = 0; k < 100; k++) {
    nonObjects = nonObjects + (k > 0 ? "," : "") + `${k}`;
  }
  const whole: string = text(body, ZERO, toI32(body.length));
  const listed: string = whole.substring(9, toI32(whole.length) - 1);
  const badBodies: u8[][] = [
    [],
    ascii(" \r\n\t "),
    ascii("{"),
    ascii('{"items":['),
    body.slice(0, 500),
    ascii("{}"),
    ascii("null"),
    ascii("[]"),
    ascii("true"),
    ascii("42"),
    ascii('"text"'),
    ascii(`${whole}x`),
    ascii(`${whole}{}`),
    ascii("{}{}"),
    ascii("{items:[]}"),
    ascii(`${whole.substring(0, toI32(whole.length) - 1)},}`),
    ascii(`${whole.substring(0, toI32(whole.length) - 2)},]}`),
    ascii(listed),
    items(0),
    items(1),
    items(99),
    items(101),
    items(200),
    ascii(nonObjects + "]}"),
  ];
  const badNames: string[] = [
    "an empty body",
    "whitespace",
    "a truncated object",
    "a truncated array",
    "a cut body",
    "no items",
    "null",
    "an array",
    "true",
    "a number",
    "a string",
    "trailing garbage",
    "a second object",
    "two empty objects",
    "unquoted keys",
    "a trailing comma in the object",
    "a trailing comma in the array",
    "a top-level items array",
    "0 items",
    "1 item",
    "99 items",
    "101 items",
    "200 items",
    "items that are numbers",
  ];
  for (const v of ["null", "false", "true", "100", "{}", '"items"']) {
    badBodies.push(ascii(`{"items":${v}}`));
    badNames.push(`items ${v}`);
  }
  for (const v of ["null", "false", "true", "[]", '"item"', "7", "{}", '{"name":"no id"}']) {
    badBodies.push(itemsWith(50, v));
    badNames.push(`item 50 ${v}`);
  }
  for (const v of ["null", "false", "true", '"2"', "1.5", "-1", "1000001", "1e300", "[]", "{}"]) {
    for (const at of [0, 50, 99]) {
      badBodies.push(itemsWith(at, `{"id":${v},"name":"x"}`));
      badNames.push(`id ${v} at ${at}`);
    }
  }
  for (const at of [0, 50, 99]) {
    badBodies.push(itemsWith(at, '{"name":"x"}'));
    badNames.push(`no id at ${at}`);
  }
  for (const chunk of [false, true]) {
    const how: string = framing(chunk);
    t.eqStr(`a body ${how} is read whole`, c.ask(send(chunk, "/deserialization", "application/json", body)).text(), ITEMS_ANSWER);
    for (const type of jsonTypes) {
      t.eqStr(`${type} ${how} is accepted`, c.ask(send(chunk, "/deserialization", type, body)).text(), ITEMS_ANSWER);
      t.eqI32(`/deserialization: { under ${type} ${how} answers 400`, c.ask(send(chunk, "/deserialization", type, ascii("{"))).status, toI32(400));
    }
    for (const type of otherTypes) {
      for (let k: i32 = 0; k < toI32(before.length); k++) {
        const r: Response = c.ask(send(chunk, "/deserialization", type, before[k]));
        t.eqI32(`/deserialization: ${type.length > 0 ? type : "no media type"} with ${beforeNames[k]} ${how} answers 415`, r.status, toI32(415));
      }
    }
    t.eqStr(`application/json; ${how}, no parameters, is accepted`, c.ask(send(chunk, "/deserialization", "application/json;", body)).text(), ITEMS_ANSWER);
    t.eqI32(
      `application/json; charset ${how}, a malformed parameter, answers 400`,
      c.ask(send(chunk, "/deserialization", "application/json; charset", body)).status,
      toI32(400)
    );
    t.eqI32(
      `text/plain; charset ${how}, a malformed parameter on another type, answers 415`,
      c.ask(send(chunk, "/deserialization", "text/plain; charset", body)).status,
      toI32(415)
    );
    for (let k: i32 = 0; k < toI32(badBodies.length); k++) {
      t.eqI32(`/deserialization: ${badNames[k]} ${how} answers 400`, c.ask(send(chunk, "/deserialization", "application/json", badBodies[k])).status, toI32(400));
    }
    for (const q of ["seed=abcdefgh", "items=100", "other=value", "format=json", "%73eed=abcdefgh", "other=", "other", "x=1"]) {
      t.eqI32(`a query ${q} ${how} answers 400`, c.ask(send(chunk, `/deserialization?${q}`, "application/json", body)).status, toI32(400));
    }
  }
  for (const chunk of [false, true]) {
    const r: Response = split(c, send(chunk, "/deserialization?items[0][id]=1", "application/json", ascii("{}")), []);
    t.eqI32(`a query items[0][id]=1 ${framing(chunk)} answers 400`, r.status, toI32(400));
  }
  // deserialization.feature's recovery: a refusal, then three answers each its own.
  t.eqI32("after a refusal", c.ask(post("/deserialization", "application/json", ascii("{}"))).status, toI32(400));
  t.eqStr("a last id of 999999 answers its sum", c.ask(post("/deserialization", "application/json", items(100, "999999"))).text(), '{"count":100,"checksum":1033956}');
  t.eqStr("then a last id of 0", c.ask(post("/deserialization", "application/json", items(100, "0"))).text(), '{"count":100,"checksum":33957}');
  t.eqStr("then a last id of 42", c.ask(post("/deserialization", "application/json", items(100, "42"))).text(), '{"count":100,"checksum":33999}');

  // --- 6. POST /upload -------------------------------------------------------------------------
  const one: Response = c.ask(form(part(B, "file", "a.bin", "abc")));
  t.eqI32("POST /upload of one file answers 200", one.status, toI32(200));
  t.eqStr("with its first and last bytes and SHA-256", one.text(), uploaded("97", "99", ABC_SHA256));
  jsonTyped(t, "the upload", one);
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
  // upload.feature's file contents and boundaries, each with both framings.
  const every: u8[] = new Array<u8>(256);
  for (let k: i32 = 0; k < 256; k++) {
    every[k] = toU8(k);
  }
  const datas: u8[][] = [
    [toU8(128), toU8(0), toU8(255)],
    every,
    [toU8(255), toU8(0)],
    ascii("\r\nhello\r\n"),
    ascii(`prefix--${B}-suffix`),
    ascii(`a\r\n--${B}x b`),
    ascii(`a\r\n-${B}\r\n`),
    [toU8(255)],
  ];
  const dataNames: string[] = [
    "the unsigned edge bytes 128 0 255",
    "every byte value",
    "first byte 255 and last byte 0",
    "embedded CR LF",
    "the boundary inside the data",
    "CR LF -- and the boundary, then more, inside the data",
    "CR LF - and the boundary inside the data",
    "one byte, 0xff",
  ];
  const boundaries: string[] = ["x", "another-boundary", '"quoted:boundary"'];
  const big: u8[] = pattern(262144);
  const bigForm: u8[] = fileForm(B, big);
  for (const chunk of [false, true]) {
    const how: string = framing(chunk);
    for (let k: i32 = 0; k < toI32(datas.length); k++) {
      const r: Response = c.ask(send(chunk, "/upload", `multipart/form-data; boundary=${B}`, fileForm(B, datas[k])));
      t.eqStr(`a file of ${dataNames[k]} ${how} is described`, r.text(), uploadedOf(datas[k]));
    }
    for (const b of boundaries) {
      const bare: string = b.startsWith('"') ? b.substring(1, toI32(b.length) - 1) : b;
      const r: Response = c.ask(send(chunk, "/upload", `multipart/form-data; boundary=${b}`, fileForm(bare, ascii("abc"))));
      t.eqStr(`boundary ${b} ${how} is read`, r.text(), uploaded("97", "99", ABC_SHA256));
    }
    // upload.feature's file parts: payload.bin with no Content-Type, and text/plain files.
    const payload: u8[] = pattern(1000);
    t.eqStr(
      `a file payload.bin with no Content-Type ${how} is described`,
      c.ask(send(chunk, "/upload", `multipart/form-data; boundary=${B}`, namedFileForm(B, "payload.bin", "", payload))).text(),
      uploadedOf(payload)
    );
    const different: u8[] = ascii("different contents");
    for (const name of ["sample.txt", "another-file.dat"]) {
      t.eqStr(
        `a file ${name} typed text/plain ${how} is described`,
        c.ask(send(chunk, "/upload", `multipart/form-data; boundary=${B}`, namedFileForm(B, name, "text/plain", different))).text(),
        uploadedOf(different)
      );
    }
    t.eqStr(`a 256 KiB file ${how} hashes to the bytes sent`, c.ask(send(chunk, "/upload", `multipart/form-data; boundary=${B}`, bigForm)).text(), uploadedOf(big));
    // Its refused media types, each 415 before the body is read.
    const sents: u8[][] = [fileForm(B, ascii("abc")), ascii("{"), []];
    for (const type of ["", "application/json", "text/plain", "application/x-www-form-urlencoded", `multipart/mixed; boundary=${B}`, "multipart/form-data-x"]) {
      for (const sent of sents) {
        const what: string = sent.length === 0 ? "an empty body" : sent.length === 1 ? "a malformed body" : "a form";
        t.eqI32(`/upload: ${type.length > 0 ? type : "no media type"} with ${what} ${how} answers 415`, c.ask(send(chunk, "/upload", type, sent)).status, toI32(415));
      }
    }
    t.eqI32(
      `text/plain; boundary=${B}; charset ${how}, a malformed parameter on another type, answers 415`,
      c.ask(send(chunk, "/upload", `text/plain; boundary=${B}; charset`, fileForm(B, ascii("abc")))).status,
      toI32(415)
    );
    // Its refused forms, each 400.
    const malformed: string[] = [
      "",
      "{",
      `${part(B, "file", "a.bin", "abc")}--${B}`,
      `--${B}\r\nContent-Disposition: form-data; name="file"; filename="a"`,
      `${part(B, "file", "a.bin", "abc")}--${B}\r\nContent-Disposition: form-data; name="x"\r\n\r\nab`,
      `--${B}--\r\n`,
      `${part(B, "description", "-", "d")}--${B}--\r\n`,
      `${part(B, "upload", "a.bin", "abc")}--${B}--\r\n`,
      `${part(B, "file", "-", "text")}--${B}--\r\n`,
      `${part(B, "file", "a.bin", "abc")}${part(B, "file", "-", "t")}--${B}--\r\n`,
      `${part(B, "file", "-", "t")}${part(B, "file", "a.bin", "abc")}--${B}--\r\n`,
      `${part(B, "file", "a.bin", "abc")}${part(B, "file", "b.bin", "def")}--${B}--\r\n`,
      `${part(B, "file", "e.bin", "")}${part(B, "file", "f.bin", "")}--${B}--\r\n`,
      `${part(B, "file", "", "")}--${B}--\r\n`,
      `${part(B, "file", "", "")}${part(B, "file", "", "")}--${B}--\r\n`,
      `${part(B, "file", "a.bin", "abc")}${part(B, "file", "", "")}${part(B, "file", "b.bin", "def")}--${B}--\r\n`,
    ];
    const malformedNames: string[] = [
      "an empty body",
      "a malformed body",
      "an incomplete last delimiter",
      "truncated part headers",
      "an incomplete trailing part",
      "no parts",
      "text fields alone",
      "a file under another name",
      "a file field holding text",
      "a file then a file text field",
      "a file text field then a file",
      "two files",
      "two empty files",
      "one unselected input",
      "two unselected inputs",
      "two files around an unselected input",
    ];
    for (let k: i32 = 0; k < toI32(malformed.length); k++) {
      const r: Response = c.ask(send(chunk, "/upload", `multipart/form-data; boundary=${B}`, ascii(malformed[k])));
      t.eqI32(`/upload: ${malformedNames[k]} ${how} answers 400`, r.status, toI32(400));
    }
    const formBody: u8[] = fileForm(B, ascii("abc"));
    for (const type of ["multipart/form-data", "multipart/form-data; boundary=", 'multipart/form-data; boundary=""', "multipart/form-data; boundary=Other", "multipart/form-data;", `multipart/form-data; boundary=${B}; charset`]) {
      t.eqI32(`${type} ${how} answers 400`, c.ask(send(chunk, "/upload", type, formBody)).status, toI32(400));
    }
    t.eqI32(`a query file=payload.bin ${how} answers 400`, c.ask(send(chunk, "/upload?file=payload.bin", `multipart/form-data; boundary=${B}`, ascii(`${part(B, "description", "-", "d")}--${B}--\r\n`))).status, toI32(400));
  }
  // upload.feature's recovery: two refusals, then files each described as its own.
  const fixture: u8[] = pattern(1000);
  const changed: u8[] = pattern(1000);
  changed[500] = toU8(0);
  t.eqI32("after a malformed upload", c.ask(post("/upload", `multipart/form-data; boundary=${B}`, ascii("{"))).status, toI32(400));
  t.eqI32("and two files", c.ask(form(part(B, "file", "a.bin", "abc") + part(B, "file", "b.bin", "def"))).status, toI32(400));
  t.eqStr("a file is described", c.ask(post("/upload", `multipart/form-data; boundary=${B}`, fileForm(B, fixture))).text(), uploadedOf(fixture));
  t.eqStr("then one with its middle byte changed", c.ask(post("/upload", `multipart/form-data; boundary=${B}`, fileForm(B, changed))).text(), uploadedOf(changed));
  t.eqStr("then the first again", c.ask(post("/upload", `multipart/form-data; boundary=${B}`, fileForm(B, fixture))).text(), uploadedOf(fixture));

  // --- 7. split writes -------------------------------------------------------------------------
  t.eqStr("a request split inside its request line is answered as one", split(c, get("/user/00000042"), [6, 12]).text(), '{"id":"00000042"}');
  const posted: u8[] = post("/deserialization", "application/json", body);
  const headLen: i32 = toI32(posted.length) - toI32(body.length);
  t.eqStr("a body sent after its head is answered as one", split(c, posted, [headLen, headLen + 1000]).text(), ITEMS_ANSWER);
  const chunks: u8[] = chunked("/deserialization", "application/json", body, 700);
  t.eqStr("a chunked body split inside its chunks is answered as one", split(c, chunks, [150, 160, 1000, 2500]).text(), ITEMS_ANSWER);

  // --- 8. SIGTERM ------------------------------------------------------------------------------
  c.close();
  kill(server, 15);
  const done: string[] = message(fd, udp, 5000);
  t.ok("SIGTERM stops the server", done.length === 2 && done[0] === "done");
  t.eqI32("which answered every request", done.length === 2 ? parseInt(done[1]) : toI32(-1), c.asked);
  t.eqI32("and it exits 0", exitStatus(server, 5000), ZERO);
  netClose(fd);
  netClose(udp);
  return t.done();
};
