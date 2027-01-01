// The loopback server the loader's checks fetch from, and beside it a listener
// that stands for the environment's proxy. The loader's client blocks its
// thread, so the checks run in a child process and this one serves until the
// child ends. Answers are chosen by path; `/count?/x` says how many requests
// for `/x` came, `/proxied` how many connections the proxy's listener had,
// and `/authorized` how many requests came with an Authorization header.
import { netClose, netLocalPort, netRead, netWrite, pollAdd, pollCreate, pollWait, tcpAccept, tcpListen } from "nish:net";
import { kill, monotonicNanos, waitPid } from "nish:process";

/** How long the checks may take before the child is stopped, in milliseconds. */
const LIMIT_MS: i64 = 60000;

const STRING: string = '{ "type": "string" }';

/** Spaces after the schema at `/big.json`: more than a document may hold by default, 16 MiB. */
const BIG_PAD: i32 = 17825792;

/** What is written of them at once. */
const PAD_CHUNK: i32 = 65536;

/** One connection: what was read, and what is still to be written and when. */
class Conn {
  fd: i32;
  text: string = "";
  /** Written one byte a step from here, a step every `stepMs`, once the head is out. */
  rest: string = "";
  at: i32 = 0;
  due: i64 = 0;
  stepMs: i64 = 0;
  /** Bytes still to be written after the head, as fast as the socket takes them: spaces, or ones. */
  pad: i32 = 0;
  ones: boolean = false;
  constructor(fd: i32) {
    this.fd = fd;
  }
}

/** Writes `text` to `fd`; every answer here fits the socket's buffer. */
const write = (fd: i32, text: string): boolean => {
  const bytes: u8[] = new Array<u8>(toI32(text.length));
  for (let i: i32 = 0; i < toI32(text.length); i += 1) {
    bytes[i] = toU8(text.charCodeAt(i));
  }
  return netWrite(fd, bytes, 0, toI32(bytes.length)) === toI32(bytes.length);
};

/** `text`, `n` times over. */
const times = (text: string, n: i32): string => {
  let out: string = "";
  for (let i: i32 = 0; i < n; i += 1) {
    out = `${out}${text}`;
  }
  return out;
};

const nowMs = (): i64 => monotonicNanos() / 1000000;

export class Server {
  port: i32 = 0;
  proxyPort: i32 = 0;
  private listen: i32 = -1;
  private proxy: i32 = -1;
  private proxied: i32 = 0;
  private authorized: i32 = 0;
  private seen: string[] = [];
  private conns: Conn[] = [];
  private readonly spaces: u8[] = new Array<u8>(PAD_CHUNK);
  private readonly ones: u8[] = new Array<u8>(PAD_CHUNK);

  constructor() {
    this.spaces.fill(32);
    this.ones.fill(49);
  }

  /** Listens on every IPv4 address, so `127.0.0.2` is this server too; false when it cannot. */
  open(): boolean {
    this.listen = tcpListen("0.0.0.0", 0, 16);
    this.proxy = tcpListen("127.0.0.1", 0, 16);
    if (this.listen < 0 || this.proxy < 0) {
      return false;
    }
    this.port = netLocalPort(this.listen);
    this.proxyPort = netLocalPort(this.proxy);
    return true;
  }

  /** The body at `path`, or "" when it is none of the plain ones. */
  private body(path: string): string {
    if (path === "/string.json" || path === "/link3.json" || path === "/part.json") {
      return STRING;
    }
    if (path === "/number.yaml") {
      return "# a comment is YAML\ntype: number\n";
    }
    if (path === "/no-suffix" || path === "/not-json.json") {
      return "type: number\n";
    }
    if (path === "/not-yaml.yaml") {
      return "type: [number\n";
    }
    if (path === "/two.yaml") {
      return "type: number\n---\ntype: string\n";
    }
    if (path === "/twice.json") {
      return '{ "allOf": [{ "$ref": "part.json" }, { "$ref": "/part.json#" }, { "$ref": "#/$defs/s" }], "$defs": { "s": { "$ref": "part.json" } } }';
    }
    if (path === "/link1.json") {
      return '{ "$ref": "link2.json" }';
    }
    if (path === "/link2.json") {
      return '{ "$ref": "link3.json" }';
    }
    if (path === "/dir/link.json") {
      return '{ "$ref": "part.json" }';
    }
    if (path === "/dir/part.json") {
      return "{}";
    }
    if (path === "/file.json") {
      return '{ "$ref": "file:///etc/hostname" }';
    }
    if (path.startsWith("/text")) {
      // 40 bytes and 100 aliases of them, so 4,040 of text and the two keys' 7.
      return `const: &a ${times("x", 40)}\nxs: [${times("*a, ", 99)}*a]\n`;
    }
    if (path.startsWith("/values")) {
      // 100 lists of 1,000, each and all of it a value: 101,103 with the root.
      return `a: &a [${times("~, ", 999)}~]\nb: [${times("*a, ", 99)}*a]\n`;
    }
    if (path === "/many-text.json") {
      return '{ "allOf": [{ "$ref": "text1" }, { "$ref": "text2" }, { "$ref": "text3" }] }';
    }
    if (path === "/many-values.json") {
      return '{ "allOf": [{ "$ref": "values1" }, { "$ref": "values2" }, { "$ref": "values3" }] }';
    }
    if (path === "/mixed.json") {
      return '{ "allOf": [{ "$ref": "text1" }, { "$ref": "string.json" }] }';
    }
    if (path === "/authorized") {
      return `${this.authorized}`;
    }
    if (path.startsWith("/count?")) {
      return `${this.count(path.substring(7, path.length))}`;
    }
    return path === "/proxied" ? `${this.proxied}` : "";
  }

  /** How many requests for `path` came. */
  private count(path: string): i32 {
    let n: i32 = 0;
    for (const one of this.seen) {
      if (one === path) {
        n += 1;
      }
    }
    return n;
  }

  /** Answers the request for `target` on `conn`. */
  private answer(conn: Conn, target: string): void {
    this.seen.push(target);
    const head: string = "HTTP/1.1 200 OK\r\nContent-Type: text/html\r\n";
    if (target === "/drip.json") {
      // Whole after two seconds, a byte at a time, so only a budget ends it early.
      conn.rest = "                   }";
      conn.stepMs = 100;
      write(conn.fd, `${head}Content-Length: 38\r\n\r\n{ "type": "string"`);
      return;
    }
    if (target === "/slow1.json" || target === "/slow2.json") {
      const body: string = target === "/slow1.json" ? '{ "$ref": "slow2.json" }' : STRING;
      conn.rest = `${head}Content-Length: ${body.length}\r\n\r\n${body}`;
      conn.stepMs = 0;
      conn.due = nowMs() + 1500;
      return;
    }
    if (target === "/empty.json") {
      write(conn.fd, `${head}Content-Length: 0\r\n\r\n`);
      return;
    }
    if (target === "/moved-wordy.json") {
      write(conn.fd, `HTTP/1.1 302 Found\r\nLocation: /string.json\r\nContent-Length: 30\r\n\r\nmoved moved moved moved moved `);
      return;
    }
    if (target === "/big.json") {
      write(conn.fd, `${head}Content-Length: ${toI32(STRING.length) + BIG_PAD}\r\n\r\n${STRING}`);
      conn.pad = BIG_PAD;
      return;
    }
    // `/key/<n>` and the two beside it: YAML that ends in a key, a string or a number of `n` bytes.
    const kind: string = target.startsWith("/key/") ? "? 1" : target.startsWith("/string/") ? "description: a" : "maximum: 1";
    if (target.startsWith("/key/") || target.startsWith("/string/") || target.startsWith("/number/")) {
      const n: i32 = toI32(Number(target.substring(target.startsWith("/key/") ? 5 : 8, target.length)));
      write(conn.fd, `${head}Content-Length: ${toI32(kind.length) - 1 + n}\r\n\r\n${kind}`);
      conn.pad = n - 1;
      conn.ones = true;
      return;
    }
    let to: string = "";
    if (target === "/moved.json") {
      to = "/string.json";
    } else if (target === "/moved-link.json") {
      to = "/dir/link.json";
    } else if (target === "/to-name.json") {
      to = `http://localhost:${this.port}/string.json`;
    } else if (target === "/to-other.json") {
      to = `http://127.0.0.2:${this.port}/string.json`;
    } else if (target === "/round.json") {
      to = "/round.json";
    }
    if (to !== "") {
      write(conn.fd, `HTTP/1.1 302 Found\r\nLocation: ${to}\r\nContent-Length: 0\r\n\r\n`);
      return;
    }
    const body: string = this.body(target);
    if (body === "") {
      // A schema all the same, so it is the status that is looked at.
      write(conn.fd, `HTTP/1.1 404 Not Found\r\nContent-Length: ${STRING.length}\r\n\r\n${STRING}`);
      return;
    }
    write(conn.fd, `${head}Content-Length: ${body.length}\r\n\r\n${body}`);
  }

  /** Reads what `conn` has; false once it is over. */
  private read(conn: Conn): boolean {
    const buf: u8[] = new Array<u8>(4096);
    while (true) {
      const n: i32 = netRead(conn.fd, buf, 0, 4096);
      if (n === -11) {
        return true;
      }
      // 22 opens a TLS handshake, which this server does not speak.
      if (n <= 0 || buf[0] === 22) {
        return false;
      }
      conn.text = `${conn.text}${String.fromBytes(buf, 0, n)}`;
      if (conn.text.endsWith("\r\n\r\n")) {
        const from: i32 = toI32(conn.text.indexOf(" ")) + 1;
        if (conn.text.includes("uthorization:")) {
          this.authorized += 1;
        }
        const line: string = conn.text.substring(from, conn.text.length);
        conn.text = "";
        this.answer(conn, line.substring(0, line.indexOf(" ")));
      }
    }
  }

  /** Writes what is due on `conn`: padding, a byte of a drip, or the whole of a late answer. */
  private step(conn: Conn): void {
    while (conn.pad > 0) {
      const wrote: i32 = netWrite(conn.fd, conn.ones ? this.ones : this.spaces, 0, conn.pad < PAD_CHUNK ? conn.pad : PAD_CHUNK);
      if (wrote <= 0) {
        return;
      }
      conn.pad -= wrote;
    }
    conn.ones = false;
    const left: i32 = toI32(conn.rest.length) - conn.at;
    if (left <= 0 || nowMs() < conn.due) {
      return;
    }
    const n: i32 = conn.stepMs > 0 ? 1 : left;
    write(conn.fd, conn.rest.substring(conn.at, conn.at + n));
    conn.at += n;
    conn.due = nowMs() + conn.stepMs;
    if (conn.at >= toI32(conn.rest.length)) {
      conn.rest = "";
      conn.at = 0;
    }
  }

  /** Serves until the child `pid` ends, or is stopped at the limit; its exit status. */
  serve(pid: i32): i32 {
    const loop: i32 = pollCreate();
    const ready: i32[] = new Array<i32>(32);
    const peer: u8[] = new Array<u8>(32);
    pollAdd(loop, this.listen, 1, this.listen);
    pollAdd(loop, this.proxy, 1, this.proxy);
    const end: i64 = nowMs() + LIMIT_MS;
    while (true) {
      const done: i32[] = waitPid(pid, 1);
      if (done[0] !== 0) {
        return done[1];
      }
      if (nowMs() > end) {
        console.log("FAIL  the checks did not end in time");
        kill(pid, 9);
        waitPid(pid, 0);
        return 1;
      }
      pollWait(loop, ready, 10);
      const fd: i32 = tcpAccept(this.listen, peer);
      if (fd >= 0) {
        pollAdd(loop, fd, 1, fd);
        this.conns.push(new Conn(fd));
      }
      const viaProxy: i32 = tcpAccept(this.proxy, peer);
      if (viaProxy >= 0) {
        this.proxied += 1;
        pollAdd(loop, viaProxy, 1, viaProxy);
        this.conns.push(new Conn(viaProxy));
      }
      const open: Conn[] = [];
      for (const conn of this.conns) {
        this.step(conn);
        if (this.read(conn)) {
          open.push(conn);
        } else {
          netClose(conn.fd);
        }
      }
      this.conns = open;
    }
  }
}
