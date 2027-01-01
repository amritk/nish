// Every limit a response can meet, asked of the HTTP/1.1 site and the HTTP/2
// one with the same response (`limits.ts` says what a path asks for): a limit
// that holds over one version and not the other is a fetch that fails on a
// change of the server's.

import { platform } from "nish:process";
import { FetchSyncClient, HTTP_E_BODY_TOO_LARGE, HTTP_E_PROTOCOL, HttpOptions, HttpResponse } from "nish/net/fetch";
import { bodyOf, conn, get, trusting } from "./client";
import { Tally } from "./servers";

declare function open(path: string, flags: i32, ...args: CVarArg[]): i32;
declare function read(fd: i32, buf: u8[], n: u64): i64;
declare function close(fd: i32): i32;

/** A `maxHeaderBytes` far above the 65536 it has. */
const RAISED: i32 = 4000000;

/** The most one small fetch may add to the peak resident set, in KiB. */
const SMALL_FETCH_KIB: i64 = toI64(32768);

const FRAMES: string = "a header section in more than 64 frames and one more for every 1024 bytes of it";

// Why the HTTP/1.1 fetch refuses a response, as its error says it.
const FIELDS: string = "more fields than the limit";
const HEAD: string = "a header section over the limit";
const TRAILERS: string = "a trailer section over the limit";
const INTERIMS: string = "more interim responses than the limit";

/** This process's peak resident set in KiB, the `VmHWM` line of /proc/self/status; 0 off Linux, -1 unread. */
const peakKib = (): i64 => {
  if (platform !== "linux") {
    return 0;
  }
  const fd: i32 = open("/proc/self/status", 0);
  if (fd < 0) {
    return -1;
  }
  const buf: u8[] = new Array<u8>(8192);
  const n: i32 = toI32(read(fd, buf, toU64(buf.length)));
  close(fd);
  const status: string = n > 0 ? String.fromBytes(buf, 0, n) : "";
  const at: i32 = toI32(status.indexOf("VmHWM:"));
  if (at < 0) {
    return -1;
  }
  let from: i32 = at + 6;
  while (from < toI32(status.length) && (status.charCodeAt(from) === 32 || status.charCodeAt(from) === 9)) {
    from += 1;
  }
  return toI64(parseInt(status.substring(from, status.indexOf(" kB", at))));
};

/** What came of a fetch of `url`: how many fields and the body, or the error where it stopped. */
const outcome = (client: FetchSyncClient, url: string): string => {
  const res: HttpResponse | null = client.fetch(get(url));
  if (res === null) {
    return client.error === HTTP_E_PROTOCOL ? `head refused: ${client.errorText}` : `error ${client.error}: ${client.errorText}`;
  }
  const body: string = bodyOf(res);
  if (body !== "<null>") {
    return `${res.status}, ${toI32(res.names.length)} fields, ${body}`;
  }
  return client.error === HTTP_E_PROTOCOL ? `rest refused: ${client.errorText}` : `error ${client.error}: ${client.errorText}`;
};

/** `outcome` on a connection of its own, under `limit` bytes of `maxHeaderBytes`, 0 for the default. */
const alone = (site: string, trusted: string, limit: i32, path: string): string => {
  const options: HttpOptions = trusting(trusted);
  if (limit > 0) {
    options.maxHeaderBytes = limit;
  }
  const client: FetchSyncClient = new FetchSyncClient(options);
  const out: string = outcome(client, `${site}${path}`);
  client.close();
  return out;
};

const expects = (t: Tally, got: string, wanted: string, text: string): void => {
  if (!got.startsWith(wanted)) {
    console.log(`  got ${got}`);
  }
  t.check(got.startsWith(wanted), text);
};

/** Asks both sites for `path` and checks that each outcome begins with `wanted`. */
const both = (t: Tally, h2: string, h1: string, trusted: string, limit: i32, path: string, wanted: string, text: string): void => {
  expects(t, alone(h1, trusted, limit, path), wanted, `http/1.1: ${text}`);
  expects(t, alone(h2, trusted, limit, path), wanted, `h2: ${text}`);
};

/** Asks both sites for `path` and checks that each refuses the head or the `rest`, over HTTP/1.1 for `why`. */
const neither = (t: Tally, h2: string, h1: string, trusted: string, limit: i32, path: string, part: string, why: string, text: string): void => {
  const cap: i32 = limit > 0 ? limit : 65536;
  const h2Why: string = why === INTERIMS ? "too many interim responses" : `a header section over maxHeaderBytes (${cap}) or 256 fields`;
  expects(t, alone(h1, trusted, limit, path), `${part} refused: protocol: the response broke HTTP/1.1: ${why}`, `http/1.1: ${text}`);
  expects(t, alone(h2, trusted, limit, path), `${part} refused: protocol: the response broke HTTP/2: ${h2Why}`, `h2: ${text}`);
};

const heads = (t: Tally, h2: string, h1: string, trusted: string): void => {
  both(t, h2, h1, trusted, 0, "/limits-256-1", "200, 256 fields, body", "a head of 256 fields is read");
  neither(t, h2, h1, trusted, 0, "/limits-257-1", "head", FIELDS, "and one of 257 is not");
  both(t, h2, h1, trusted, 0, "/limits-200-1-56-1", "200, 200 fields, body", "256 fields in the head and the trailers together are read");
  neither(t, h2, h1, trusted, 0, "/limits-200-1-57-1", "rest", FIELDS, "and 257 are not");
  both(t, h2, h1, trusted, 0, "/limits-41-1600", "200, 41 fields, body", "a head just under the default maxHeaderBytes is read");
  neither(t, h2, h1, trusted, 0, "/limits-42-1600", "head", HEAD, "and one past it is not");
  both(t, h2, h1, trusted, 0, "/limits-2-65500", "200, 2 fields, body", "one value that fills the head is read");
  neither(t, h2, h1, trusted, 0, "/limits-2-65600", "head", HEAD, "and one past it is not");
  both(t, h2, h1, trusted, 0, "/limits-30-1600-30-1600", "200, 30 fields, body", "the head and the trailers each have maxHeaderBytes of their own");
  neither(t, h2, h1, trusted, 0, "/limits-2-1-41-1600", "rest", TRAILERS, "trailers past maxHeaderBytes are not read");
  both(t, h2, h1, trusted, 0, "/limits-30-1600-0-0-32", "200, 30 fields, body", "32 interim responses with long heads are skipped");
  neither(t, h2, h1, trusted, 0, "/limits-2-1-0-0-33", "head", INTERIMS, "and a 33rd is not");
  both(t, h2, h1, trusted, RAISED, "/limits-30-40000", "200, 30 fields, body", "a head of 1.2 MB is read under a maxHeaderBytes of 4 MB");
  neither(t, h2, h1, trusted, RAISED, "/limits-101-40000", "head", HEAD, "and one just past 4 MB is not");
  both(t, h2, h1, trusted, RAISED, "/limits-90-40000-90-40000", "200, 90 fields, body", "a head and trailers of 3.6 MB each are read");
  neither(t, h2, h1, trusted, RAISED, "/limits-2-1-101-40000", "rest", TRAILERS, "trailers past 4 MB are not");
};

/** What only HTTP/2 has: the frames of a header block and its compression. */
const blocks = (t: Tally, h2: string, trusted: string): void => {
  const refused: string = "head refused: protocol: the response broke HTTP/2: ";
  expects(t, alone(h2, trusted, 0, "/limits-200-300-0-0-0-0-1"), "200, 200 fields, body", "h2: a head that names one entry of the table 199 times is read");
  expects(t, alone(h2, trusted, RAISED, "/limits-256-3000-0-0-0-0-1"), "200, 256 fields, body", "h2: and one of 768 KB that does under 4 MB");
  expects(t, alone(h2, trusted, 0, "/limits-40-1600-0-0-0-1000"), "200, 40 fields, body", "h2: a head in frames of 1000 bytes is read");
  expects(t, alone(h2, trusted, 0, "/limits-40-1600-0-0-0-500"), `${refused}${FRAMES}`, "h2: one in frames of 500 is refused, and the error names the limit");
  expects(t, alone(h2, trusted, 0, "/limits-2-0-0-0-0-63"), "200, 2 fields, body", "h2: a head that ends in 63 empty frames is read");
  expects(t, alone(h2, trusted, 0, "/limits-2-0-0-0-0-64"), `${refused}${FRAMES}`, "h2: and one that ends in 64 is refused");
  expects(t, alone(h2, trusted, 2147483647, "/limits-2-0-0-0-0-64"), `${refused}${FRAMES}`, "h2: at any maxHeaderBytes");
  const over: string = alone(h2, trusted, RAISED, "/limits-101-40000");
  expects(t, over, `${refused}a header section over maxHeaderBytes (${RAISED})`, "h2: a head past maxHeaderBytes names it");
};

/** A connection is made for the limits it was opened with, so changed ones open another. */
const changes = (t: Tally, site: string, name: string, trusted: string): void => {
  const options: HttpOptions = trusting(trusted);
  options.maxHeaderBytes = 1000;
  options.maxBodyBytes = toI64(1000);
  const client: FetchSyncClient = new FetchSyncClient(options);
  const first: HttpResponse | null = client.fetch(get(`${site}/a`));
  const firstConn: string = conn(first);
  bodyOf(first);
  const second: HttpResponse | null = client.fetch(get(`${site}/b`));
  t.check(firstConn !== "none" && conn(second) === firstConn && bodyOf(second) !== "<null>", `${name}: a fetch under the same limits uses the connection again`);
  options.maxHeaderBytes = 100000;
  expects(t, outcome(client, `${site}/limits-50-1600`), "200, 50 fields, body", `${name}: a raised maxHeaderBytes holds for the next fetch`);
  client.close();
  bodyOf(client.fetch(get(`${site}/a`)));
  options.maxHeaderBytes = 1000;
  const lowered: string = name === "h2" ? "HTTP/2: a header section over maxHeaderBytes (1000)" : `HTTP/1.1: ${HEAD}`;
  expects(t, outcome(client, `${site}/limits-2-2000`), `head refused: protocol: the response broke ${lowered}`, `${name}: and so does a lowered one`);
  client.close();
  bodyOf(client.fetch(get(`${site}/a`)));
  options.maxBodyBytes = toI64(3);
  expects(t, outcome(client, `${site}/limits-2-1`), `error ${HTTP_E_BODY_TOO_LARGE}`, `${name}: and a lowered maxBodyBytes`);
  client.close();
  expects(t, outcome(client, `${site}/limits-2-0`), `error ${HTTP_E_BODY_TOO_LARGE}`, `${name}: which is asked of a new connection too`);
  options.maxBodyBytes = toI64(1000);
  expects(t, outcome(client, `${site}/limits-2-1`), "200, 2 fields, body", `${name}: and a raised one`);
  client.close();
};

/** First of all, before anything here has used much memory. */
export const runMemory = (t: Tally, h2: string, trusted: string): void => {
  const before: i64 = peakKib();
  const options: HttpOptions = trusting(trusted);
  options.maxHeaderBytes = 2147483647;
  const client: FetchSyncClient = new FetchSyncClient(options);
  const body: string = bodyOf(client.fetch(get(`${h2}/a`)));
  client.close();
  const after: i64 = peakKib();
  if (after - before >= SMALL_FETCH_KIB) {
    console.log(`  peak resident set: ${before} KiB before, ${after} KiB after`);
  }
  t.check(body === "GET /a HTTP/2" && before >= toI64(0) && after - before < SMALL_FETCH_KIB, "h2: a small fetch takes little memory however large maxHeaderBytes is");
};

export const runLimits = (t: Tally, h2: string, h1: string, trusted: string): void => {
  heads(t, h2, h1, trusted);
  blocks(t, h2, trusted);
  changes(t, h1, "http/1.1", trusted);
  changes(t, h2, "h2", trusted);
};
