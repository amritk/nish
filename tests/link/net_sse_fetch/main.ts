// `nish/net/sse` over `fetchSync`: event streams read from a loopback server as
// they arrive. The parent serves; a child of the same binary makes the blocking
// fetches. `/live` sends one event and holds the connection, and only a second
// fetch, which the client makes after it has read that event, sends the next.
// A reader that waited for the end of the stream would never get there, and the
// server's deadline would fail the test.
import { HttpOptions, HttpRequest, HttpResponse, fetchSync } from "nish/net/fetch";
import { SSE_ERR_LINE_TOO_LONG, SSE_EVENT, SseLimits, SseParser } from "nish/net/sse";
import { netClose, netLocalPort, netRead, netWrite, pollAdd, pollCreate, pollRemove, pollWait, tcpAccept, tcpListen } from "nish:net";
import { kill, monotonicNanos, platform, spawn, waitPid } from "nish:process";
import { realpathSync } from "nish:fs";

const DEADLINE_SECONDS: i32 = 60;

const selfPath = (): string => {
  return platform === "linux" ? realpathSync("/proc/self/exe").unwrapOr(process.argv[0]) : process.argv[0];
};

/** Wait `ms` milliseconds. */
const pause = (ms: i32): void => {
  const loop: i32 = pollCreate();
  const ready: i32[] = new Array<i32>(2);
  pollWait(loop, ready, ms);
  netClose(loop);
};

const bytesOf = (s: string): u8[] => {
  const out: u8[] = new Array<u8>(toI32(s.length));
  for (let i: i32 = 0; i < toI32(s.length); i++) {
    out[i] = toU8(s.charCodeAt(i));
  }
  return out;
};

// --- the server --------------------------------------------------------------

const STREAM_HEAD: string = "HTTP/1.1 200 OK\r\nContent-Type: text/event-stream\r\n";

/** `s` as one chunk of a chunked body, which holds fewer than 16 bytes. */
const chunk = (s: string): string => `${"0123456789abcdef".substring(toI32(s.length), toI32(s.length) + 1)}\r\n${s}\r\n`;

class Conn {
  buf: u8[] = [];
  /** The stream it holds open for `/next` to go on with: "live", "chunked" or "". */
  holds: string = "";
  fd: i32;
  len: i32 = 0;
  open: boolean = true;

  constructor(fd: i32) {
    this.fd = fd;
    this.buf = new Array<u8>(8192);
  }
}

class Server {
  loop: i32;
  listen: i32;
  port: i32;
  conns: Conn[];

  constructor() {
    this.loop = pollCreate();
    this.listen = tcpListen("127.0.0.1", 0, 64);
    this.port = netLocalPort(this.listen);
    pollAdd(this.loop, this.listen, 1, 0);
    this.conns = [];
  }

  send(c: Conn, s: string): void {
    const b: u8[] = bytesOf(s);
    let at: i32 = 0;
    let tries: i32 = 0;
    while (at < toI32(b.length) && tries < 1000) {
      const n: i32 = netWrite(c.fd, b, at, toI32(b.length) - at);
      if (n > 0) {
        at += n;
      } else if (n === -11) {
        tries++;
        pause(1);
      } else {
        return;
      }
    }
  }

  close(c: Conn): void {
    if (c.open) {
      pollRemove(this.loop, c.fd);
      netClose(c.fd);
      c.open = false;
    }
  }

  /** The held stream's next event, and its end. */
  goOn(): void {
    for (let i: i32 = 0; i < toI32(this.conns.length); i++) {
      const c: Conn = this.conns[i];
      if (c.open && c.holds === "live") {
        this.send(c, "event: bye\ndata: two\n\ndata: cut off");
        this.close(c);
      } else if (c.open && c.holds === "chunked") {
        this.send(c, `${chunk("wo\r")}${chunk("\n\r\n")}0\r\n\r\n`);
        this.close(c);
      }
    }
  }

  /** Answers one whole request head. */
  handle(c: Conn, head: string): void {
    const sp: i32 = toI32(head.indexOf(" "));
    const path: string = head.substring(sp + 1, toI32(head.indexOf(" ", sp + 1)));
    if (path === "/live") {
      this.send(c, `${STREAM_HEAD}\r\n: hello\n\ndata: one\n\n`);
      c.holds = "live";
    } else if (path === "/chunked") {
      this.send(c, `${STREAM_HEAD}Transfer-Encoding: chunked\r\n\r\n${chunk("data: one\r\n\r")}${chunk("\ndata: t")}`);
      c.holds = "chunked";
    } else if (path === "/next") {
      this.goOn();
      this.send(c, "HTTP/1.1 200 OK\r\nContent-Length: 2\r\nConnection: close\r\n\r\nok");
      this.close(c);
    } else if (path === "/resume") {
      const at: i32 = toI32(head.indexOf("\r\nLast-Event-ID: "));
      if (at < 0) {
        this.send(c, `${STREAM_HEAD}\r\nretry: 20\nid: 7\ndata: first\n\n`);
      } else {
        const value: string = head.substring(at + 17, toI32(head.length));
        const end: i32 = toI32(value.indexOf("\r\n"));
        this.send(c, `${STREAM_HEAD}\r\ndata: after ${end < 0 ? value : value.substring(0, end)}\n\n`);
      }
      this.close(c);
    } else {
      this.send(c, `${STREAM_HEAD}\r\ndata: fits\n\ndata: a line of more than the 64 bytes that the client allows, with no ending`);
    }
  }

  readable(c: Conn): void {
    while (c.open && c.len < toI32(c.buf.length)) {
      const n: i32 = netRead(c.fd, c.buf, c.len, toI32(c.buf.length) - c.len);
      if (n === -11) {
        return;
      }
      if (n <= 0) {
        this.close(c);
        return;
      }
      c.len += n;
      const head: string = String.fromBytes(c.buf, 0, c.len);
      const end: i32 = toI32(head.indexOf("\r\n\r\n"));
      if (end >= 0) {
        c.len = 0;
        this.handle(c, head.substring(0, end));
      }
    }
  }

  accept(): void {
    const peer: u8[] = new Array<u8>(18);
    let s: i32 = tcpAccept(this.listen, peer);
    while (s >= 0) {
      this.conns.push(new Conn(s));
      pollAdd(this.loop, s, 1, toI32(this.conns.length));
      s = tcpAccept(this.listen, peer);
    }
  }

  /** Serves until child `pid` exits: its exit code, or 99 when it ran past the deadline. */
  serve(pid: i32): i32 {
    const ready: i32[] = new Array<i32>(128);
    const start: i64 = monotonicNanos();
    while (true) {
      const status: i32[] = waitPid(pid, 1);
      if (status[0] === pid) {
        return status[1];
      }
      if (monotonicNanos() - start > toI64(DEADLINE_SECONDS) * toI64(1000000000)) {
        kill(pid, 9);
        waitPid(pid, 0);
        console.log(`FAIL  the client ran past ${DEADLINE_SECONDS} s`);
        return 99;
      }
      const count: i32 = pollWait(this.loop, ready, 20);
      for (let i: i32 = 0; i < count; i++) {
        const token: i32 = ready[i * 2];
        if (token === 0) {
          this.accept();
        } else {
          this.readable(this.conns[token - 1]);
        }
      }
    }
  }
}

// --- the client --------------------------------------------------------------

class Tally {
  passed: i32 = 0;
  failed: i32 = 0;

  equal(got: string, want: string, text: string): void {
    if (got === want) {
      this.passed += 1;
      console.log(`PASS  ${text}`);
    } else {
      this.failed += 1;
      console.log(`FAIL  ${text}: got ${got}, want ${want}`);
    }
  }
}

/** The response to a GET of `url`, with `Last-Event-ID` when `lastId` is not empty. */
const open = (url: string, lastId: string): HttpResponse | null => {
  const options: HttpOptions = new HttpOptions();
  options.useEnvProxy = false;
  options.readTimeoutMs = 0;
  const req: HttpRequest = new HttpRequest("GET", url);
  req.header("Accept", "text/event-stream");
  if (lastId !== "") {
    req.header("Last-Event-ID", lastId);
  }
  return fetchSync(req, options);
};

/** One response's events, one a call. */
class Events {
  res: HttpResponse | null;
  parser: SseParser;
  buf: u8[];
  at: i32 = 0;
  end: i32 = 0;

  constructor(res: HttpResponse | null, limits: SseLimits) {
    this.res = res;
    this.parser = new SseParser(limits);
    this.buf = new Array<u8>(4096);
  }

  /** The next event as "type|data", "end" at the end of the body, or the code that stopped it. */
  next(): string {
    const res: HttpResponse | null = this.res;
    if (res === null) {
      return "no response";
    }
    while (true) {
      while (this.at < this.end) {
        this.at += this.parser.feed(this.buf, this.at, this.end - this.at);
        const got: i32 = this.parser.next();
        if (got === SSE_EVENT) {
          const held: readonly u8[] = this.parser.buffer();
          const p: SseParser = this.parser;
          const kind: string = String.fromBytes(held, p.eventStart, p.eventStart + p.eventLength);
          return `${kind}|${String.fromBytes(held, p.dataStart, p.dataStart + p.dataLength)}`;
        }
        if (got < 0) {
          return `refused ${got}`;
        }
      }
      this.at = 0;
      this.end = res.body.read(this.buf, 0, toI32(this.buf.length));
      if (this.end <= 0) {
        return this.end === 0 ? "end" : `read ${this.end}`;
      }
    }
  }
}

const runClient = (port: i32): i32 => {
  const t: Tally = new Tally();
  const base: string = `http://127.0.0.1:${port}`;

  const live: Events = new Events(open(`${base}/live`, ""), new SseLimits());
  t.equal(live.next(), "|one", "an event is read while its stream is still open");
  t.equal(`${open(`${base}/next`, "") !== null}`, "true", "a second fetch asks for the next event");
  t.equal(live.next(), "bye|two", "and it is read from the same stream");
  t.equal(live.next(), "end", "an event the server closes inside is not read");

  const chunked: Events = new Events(open(`${base}/chunked`, ""), new SseLimits());
  t.equal(chunked.next(), "|one", "an event whose last line ending a chunk splits");
  t.equal(`${open(`${base}/next`, "") !== null}`, "true", "a second fetch asks for the rest of the next one");
  t.equal(chunked.next(), "|two", "an event three chunks carry");
  t.equal(chunked.next(), "end", "the last chunk ends the stream");

  const first: Events = new Events(open(`${base}/resume`, ""), new SseLimits());
  t.equal(first.next(), "|first", "a stream that gives an id and a retry");
  t.equal(first.next(), "end", "ends");
  const id: string = first.parser.lastEventId() ?? "";
  t.equal(`${id} ${first.parser.retry}`, "7 20", "both outlive it");
  pause(first.parser.retry);
  const second: Events = new Events(open(`${base}/resume`, id), new SseLimits());
  t.equal(second.next(), "|after 7", "a request with Last-Event-ID resumes after it");

  const limits: SseLimits = new SseLimits();
  limits.maxLineBytes = 64;
  const flood: Events = new Events(open(`${base}/flood`, ""), limits);
  t.equal(flood.next(), "|fits", "a line inside the cap");
  t.equal(flood.next(), `refused ${SSE_ERR_LINE_TOO_LONG}`, "a line past it is refused, its stream still open");

  console.log(`net_sse_fetch: ${t.passed} passed, ${t.failed} failed, 0 skipped`);
  return t.failed;
};

const parsePort = (s: string): i32 => {
  let v: i32 = 0;
  for (let i: i32 = 0; i < toI32(s.length); i++) {
    v = v * 10 + toI32(s.charCodeAt(i)) - 48;
  }
  return v;
};

export const main = (): i32 => {
  const argv: string[] = process.argv;
  if (toI32(argv.length) >= 3 && argv[1] === "client") {
    return runClient(parsePort(argv[2]));
  }
  const server: Server = new Server();
  const pid: i32 = spawn([selfPath(), "client", `${server.port}`]);
  if (pid <= 0) {
    console.log("FAIL  the client could not be started");
    return 1;
  }
  return server.serve(pid);
};
