// A form body sent with `fetchSync`, and the pairs its server read. The parent
// listens on loopback, reads each POST and answers with every name and value
// `UrlQuery` and `urlDecode` find in its body, one `[name]=[value]` a line. A
// child of the same binary fetches, because the client blocks and so cannot
// share a thread with its server.
import { fetchSync, HttpOptions, HttpRequest, HttpResponse } from "nish/net/fetch";
import { FormWriter, URL_DECODE_FORM, URL_QUERY_END, URL_QUERY_PAIR, urlDecode, UrlQuery, UrlQueryLimits } from "nish/net/url";
import { realpathSync } from "nish:fs";
import { netClose, netLocalPort, netRead, netWrite, pollAdd, pollCreate, pollWait, tcpAccept, tcpListen } from "nish:net";
import { kill, monotonicNanos, platform, spawn, waitPid } from "nish:process";

/** How long the client may run before the parent kills it and fails. */
const DEADLINE_SECONDS: i64 = 30;

/** The form, a name and then its value. */
const pairs = (): string[] => ["q", "salt & pepper", "a&b=c+d e", "f&g=h+i j", "empty", "", "", "no name", "", "", "café", "100%\r\n", "q", "again"];

const selfPath = (): string => (platform === "linux" ? realpathSync("/proc/self/exe").unwrapOr(process.argv[0]) : process.argv[0]);

const bytesOf = (s: string): u8[] => {
  const out: u8[] = new Array<u8>(toI32(s.length));
  for (let i: i32 = 0; i < toI32(out.length); i++) {
    out[i] = toU8(s.charCodeAt(i));
  }
  return out;
};

const line = (name: string, value: string): string => `[${name}]=[${value}]\n`;

/** Every pair of the form `body` as the server reads it, one a line. */
const readBack = (body: string): string => {
  const bytes: u8[] = bytesOf(body);
  const q: UrlQuery = new UrlQuery(new UrlQueryLimits());
  q.reset(bytes, 0, toI32(bytes.length));
  let out: string = "";
  let kind: i32 = q.next();
  while (kind === URL_QUERY_PAIR) {
    const name: string | null = urlDecode(body.slice(q.keyStart, q.keyStart + q.keyLength), URL_DECODE_FORM);
    const value: string | null = urlDecode(body.slice(q.valueStart, q.valueStart + q.valueLength), URL_DECODE_FORM);
    out = out + (name !== null && value !== null ? line(name, value) : "refused\n");
    kind = q.next();
  }
  return kind === URL_QUERY_END ? out : `${out}stopped with ${kind}\n`;
};

/** The body of the request in `text`, or null while part of it is still to come. */
const bodyOf = (text: string): string | null => {
  const end: i32 = toI32(text.indexOf("\r\n\r\n"));
  const field: i32 = toI32(text.indexOf("Content-Length: "));
  if (end < 0 || field < 0 || field > end) {
    return null;
  }
  let length: i32 = 0;
  for (let i: i32 = field + 16; i < end && text.charCodeAt(i) >= 48 && text.charCodeAt(i) <= 57; i++) {
    length = length * 10 + toI32(text.charCodeAt(i)) - 48;
  }
  return toI32(text.length) >= end + 4 + length ? text.slice(end + 4, end + 4 + length) : null;
};

/** Reads one request from `fd` and answers it with what its form held. */
const answer = (fd: i32, deadline: i64): void => {
  const buf: u8[] = new Array<u8>(65536);
  let len: i32 = 0;
  let body: string | null = null;
  while (body === null && monotonicNanos() < deadline) {
    const n: i32 = netRead(fd, buf, len, toI32(buf.length) - len);
    if (n > 0) {
      len += n;
      body = bodyOf(String.fromBytes(buf, 0, len));
    } else if (n !== -11) {
      break;
    }
  }
  const reply: string = body === null ? "no request\n" : readBack(body);
  const wire: u8[] = bytesOf(`HTTP/1.1 200 OK\r\nConnection: close\r\nContent-Length: ${reply.length}\r\n\r\n${reply}`);
  netWrite(fd, wire, 0, toI32(wire.length));
  netClose(fd);
};

/** Serves until child `pid` exits: its exit code, or 99 past the deadline. */
const serve = (listener: i32, pid: i32): i32 => {
  const loop: i32 = pollCreate();
  pollAdd(loop, listener, 1, 0);
  const ready: i32[] = new Array<i32>(8);
  const peer: u8[] = new Array<u8>(18);
  const deadline: i64 = monotonicNanos() + DEADLINE_SECONDS * toI64(1000000000);
  while (monotonicNanos() < deadline) {
    const status: i32[] = waitPid(pid, 1);
    if (status[0] === pid) {
      return status[1];
    }
    if (pollWait(loop, ready, 20) > 0) {
      const fd: i32 = tcpAccept(listener, peer);
      if (fd >= 0) {
        answer(fd, deadline);
      }
    }
  }
  kill(pid, 9);
  waitPid(pid, 0);
  return 99;
};

const client = (port: string): i32 => {
  const form: FormWriter = new FormWriter();
  const sent: string[] = pairs();
  let want: string = "";
  for (let i: i32 = 0; i + 1 < toI32(sent.length); i += 2) {
    form.add(sent[i], sent[i + 1]);
    want = want + line(sent[i], sent[i + 1]);
  }
  const req: HttpRequest = new HttpRequest("POST", `http://127.0.0.1:${port}/form`);
  req.header("Content-Type", "application/x-www-form-urlencoded");
  req.body = form.finish();
  const options: HttpOptions = new HttpOptions();
  options.useEnvProxy = false;
  const res: HttpResponse | null = fetchSync(req, options);
  if (res === null) {
    console.log("the fetch failed");
    return 1;
  }
  const got: u8[] | null = res.body.readAll(65536);
  const text: string = got === null ? "no body" : String.fromBytes(got, 0, toI32(got.length));
  console.log(text === want ? `the server read the same ${toI32(sent.length) / 2} pairs` : `the server read\n${text}`);
  return text === want ? 0 : 1;
};

export const main = (): i32 => {
  if (toI32(process.argv.length) > 2 && process.argv[1] === "client") {
    return client(process.argv[2]);
  }
  const listener: i32 = tcpListen("127.0.0.1", 0, 8);
  if (listener < 0) {
    console.log(`no listener: ${listener}`);
    return 1;
  }
  const pid: i32 = spawn([selfPath(), "client", `${netLocalPort(listener)}`]);
  if (pid <= 0) {
    console.log(`no client: ${pid}`);
    return 1;
  }
  return serve(listener, pid);
};
