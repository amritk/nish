// The HTTP/2 half of `net_http_fetch_tls`'s client: every fetch here goes to
// the site of `h2-site.ts`, which speaks nothing but HTTP/2. What each path
// answers is described there.

import { netClose, pollCreate, pollWait } from "nish:net";
import { HTTP_E_BLOCKED, HTTP_E_BODY_TOO_LARGE, HTTP_E_CERTIFICATE, HTTP_E_IO, HTTP_E_PROTOCOL, HTTP_E_READ_TIMEOUT, HTTP_E_TLS, HTTP_E_TOTAL_TIMEOUT, FetchSyncClient, HttpOptions, HttpRequest, HttpResponse } from "nish/net/fetch";
import { OutboundPolicy } from "nish/net/outbound";
import { H2_BIG, H2_HEAD_ROOM, H2_LONG_HEAD, H2_WIDE, echoed, headFill } from "./h2-site";
import { bodyOf, conn, fails, get, rootKey, trusting } from "./client";
import { runLimits, runMemory } from "./h2-limits";
import { Tally } from "./servers";
import { trustedRootPem } from "./certs";

/** Wait `ms` milliseconds. */
const pause = (ms: i32): void => {
  const loop: i32 = pollCreate();
  const ready: i32[] = new Array<i32>(2);
  pollWait(loop, ready, ms);
  netClose(loop);
};

/** `n` bytes that differ from one place to the next. */
const pattern = (n: i32): u8[] => {
  const out: u8[] = [];
  for (let i: i32 = 0; i < n; i++) {
    out.push(toU8(i % 253));
  }
  return out;
};

const send = (method: string, url: string, body: u8[]): HttpRequest => {
  const req: HttpRequest = new HttpRequest(method, url);
  req.body = body;
  return req;
};

/** A policy that lets `localhost` and the loopback network through. */
const loopback = (): OutboundPolicy => {
  const policy: OutboundPolicy = new OutboundPolicy();
  policy.allowHost("localhost");
  policy.permit("127.0.0.0/8");
  return policy;
};

const requests = (t: Tally, site: string, good: string, trusted: string): void => {
  const options: HttpOptions = trusting(trusted);
  options.followRedirects = true;
  const client: FetchSyncClient = new FetchSyncClient(options);
  const first: HttpResponse | null = client.fetch(get(`${site}/a`));
  if (first === null) {
    console.log(`  error ${client.error}: ${client.errorText}`);
  }
  t.check(first !== null && first.status === 200 && bodyOf(first) === "GET /a HTTP/2", "h2: a GET is answered over HTTP/2 when the server picks it");
  const second: HttpResponse | null = client.fetch(get(`${site}/b?q=1`));
  t.check(bodyOf(second) === "GET /b?q=1 HTTP/2" && conn(second) === conn(first), "h2: the next fetch is a new stream on the same connection");

  const small: u8[] = pattern(1000);
  t.check(bodyOf(client.fetch(send("POST", `${site}/post`, small))) === echoed("POST", "/post", small), "h2: a POST sends its body");
  const large: u8[] = pattern(2500000);
  t.check(bodyOf(client.fetch(send("PUT", `${site}/large`, large))) === echoed("PUT", "/large", large), "h2: a body past the server's windows is sent whole");

  const big: HttpResponse | null = client.fetch(get(`${site}/big`));
  let total: i32 = 0;
  let right: boolean = big !== null;
  if (big !== null) {
    const buf: u8[] = new Array<u8>(5000);
    let n: i32 = big.body.read(buf, 0, 5000);
    while (n > 0) {
      for (let i: i32 = 0; i < n && i < toI32(buf.length); i++) {
        right = right && toI32(buf[i]) === (total + i) % 251;
      }
      total += n;
      n = big.body.read(buf, 0, 5000);
    }
  }
  t.check(right && total === H2_BIG && client.error === 0, "h2: a body past the client's windows is read whole, a piece at a time");

  const unread: HttpResponse | null = client.fetch(get(`${site}/big`));
  t.check(unread !== null && bodyOf(client.fetch(get(`${site}/after-unread`))) === "GET /after-unread HTTP/2", "h2: a fetch after a body left unread is answered");

  const head: HttpResponse | null = client.fetch(new HttpRequest("HEAD", `${site}/head`));
  const length: string | null = head !== null ? head.header("Content-Length") : null;
  t.check(length !== null && length === "1234" && bodyOf(head) === "", "h2: a HEAD has the length and no body");
  const empty: HttpResponse | null = client.fetch(get(`${site}/empty`));
  t.check(empty !== null && empty.status === 204 && bodyOf(empty) === "", "h2: a 204 has no body");
  t.check(bodyOf(client.fetch(get(`${site}/interim`))) === "GET /interim HTTP/2", "h2: a 103 before the response is skipped");
  const trailed: HttpResponse | null = client.fetch(get(`${site}/trailers`));
  t.check(bodyOf(trailed) === "before" && trailed !== null && trailed.header("x-after") === null, "h2: trailers end the body and are not fields");

  const moved: HttpResponse | null = client.fetch(get(`${site}/moved`));
  t.check(bodyOf(moved) === "GET /landed HTTP/2" && moved !== null && moved.url === `${site}/landed`, "h2: a redirect is followed");
  client.close();

  const across: HttpOptions = trusting(trusted);
  across.followRedirects = true;
  across.crossOriginRedirects = true;
  const crossing: FetchSyncClient = new FetchSyncClient(across);
  t.check(bodyOf(crossing.fetch(get(`${site}/away`))) === "GET /crossed HTTP/1.1", "h2: a redirect to an HTTP/1.1 site is followed");
  t.check(bodyOf(crossing.fetch(get(`${good}/one`))) === "GET /one HTTP/1.1" && bodyOf(crossing.fetch(get(`${site}/two`))) === "GET /two HTTP/2", "h2: one client speaks both, each as its server picks");
  crossing.close();

  const coded: HttpOptions = trusting(trusted);
  coded.decodeContent = true;
  const decoding: FetchSyncClient = new FetchSyncClient(coded);
  const plain: HttpResponse | null = decoding.fetch(get(`${site}/gzip`));
  const text: u8[] | null = plain !== null ? plain.body.readAll(200000) : null;
  t.check(text !== null && toI32(text.length) === 100000, "h2: decodeContent decodes a gzip body");
  coded.maxBodyBytes = toI64(99999);
  const capped: HttpResponse | null = decoding.fetch(get(`${site}/gzip`));
  const over: u8[] | null = capped !== null ? capped.body.readAll(200000) : null;
  t.check(over === null && decoding.error === HTTP_E_BODY_TOO_LARGE, "h2: maxBodyBytes counts the decoded bytes");
  decoding.close();

  const tiny: HttpOptions = trusting(trusted);
  tiny.maxBodyBytes = toI64(100);
  const bodyless: FetchSyncClient = new FetchSyncClient(tiny);
  const late: HttpResponse | null = bodyless.fetch(new HttpRequest("HEAD", `${site}/late-end`));
  t.check(late !== null && late.status === 200 && bodyOf(late) === "", "h2: a HEAD's length is not held to maxBodyBytes");
  const same: HttpResponse | null = bodyless.fetch(get(`${site}/unmodified`));
  t.check(same !== null && same.status === 304 && bodyOf(same) === "", "h2: nor is a 304's");
  const long: HttpResponse | null = bodyless.fetch(get(`${site}/late-end`));
  t.check(long === null && bodyless.error === HTTP_E_BODY_TOO_LARGE, "h2: the length of a body is");
  bodyless.close();
};

const fields = (t: Tally, site: string, trusted: string): void => {
  const client: FetchSyncClient = new FetchSyncClient(trusting(trusted));
  const req: HttpRequest = get(`${site}/fields`);
  req.header("X-Mixed-Case", "Kept As Is");
  req.header("Connection", "keep-alive");
  req.header("Proxy-Connection", "keep-alive");
  req.header("Keep-Alive", "timeout=5");
  req.header("Upgrade", "websocket");
  req.header("TE", "gzip");
  const seen: string = bodyOf(client.fetch(req));
  t.check(seen.startsWith(`:authority=${site.slice(8)}\n`) && seen.indexOf("\nhost=") < 0, "h2: the URL's host is :authority, and no host field is sent");
  t.check(seen.indexOf("\nx-mixed-case=Kept As Is\n") > 0, "h2: a field's name is sent in lower case, its value as it is");
  t.check(seen.indexOf("\nconnection=") < 0 && seen.indexOf("\nproxy-connection=") < 0 && seen.indexOf("\nkeep-alive=") < 0 && seen.indexOf("\nupgrade=") < 0 && seen.indexOf("\nte=") < 0, "h2: the fields of an HTTP/1.1 connection are not sent");
  const named: HttpRequest = get(`${site}/fields`);
  named.header("Host", "other.example:8443");
  const asked: string = bodyOf(client.fetch(named));
  t.check(asked.startsWith(":authority=other.example:8443\n") && asked.indexOf("\nhost=") < 0, "h2: a Host the caller set is :authority instead");
  const trailing: HttpRequest = get(`${site}/fields`);
  trailing.header("TE", "trailers");
  t.check(bodyOf(client.fetch(trailing)).indexOf("\nte=trailers\n") > 0, "h2: te: trailers is sent");
  client.close();
};

/** Whether a fetch failed because a header section was over a `maxHeaderBytes` of `limit`. */
const tooLong = (client: FetchSyncClient, res: HttpResponse | null, limit: i32): boolean =>
  fails(client, res, HTTP_E_PROTOCOL) && client.errorText.indexOf(`over maxHeaderBytes (${limit})`) > 0;

/** A head that has no room beside what a new connection sends first waits for that to go out. */
const waits = (t: Tally, site: string, trusted: string): void => {
  const fits: FetchSyncClient = new FetchSyncClient(trusting(trusted));
  const req: HttpRequest = get(`${site}/head-room`);
  req.header("X-Fill", headFill(H2_HEAD_ROOM));
  t.check(bodyOf(fits.fetch(req)) === "GET /head-room HTTP/2", "h2: a head with no room beside the preface waits for it to be sent");
  fits.close();
  const over: FetchSyncClient = new FetchSyncClient(trusting(trusted));
  const longer: HttpRequest = get(`${site}/long-head`);
  longer.header("X-Fill", headFill(H2_LONG_HEAD));
  t.check(bodyOf(over.fetch(longer)) === "GET /long-head HTTP/2", "h2: a head longer than the output is sent whole");
  t.check(bodyOf(over.fetch(longer)) === "GET /long-head HTTP/2", "h2: and again on the same connection");
  over.close();
};

const failures = (t: Tally, site: string, trusted: string): void => {
  const client: FetchSyncClient = new FetchSyncClient(trusting(trusted));
  t.check(bodyOf(client.fetch(send("POST", `${site}/refuse-once`, pattern(100)))) === echoed("POST", "/refuse-once", pattern(100)), "h2: a POST the server says it did not process is sent once more");
  bodyOf(client.fetch(get(`${site}/refusals`)));
  const refused: boolean = fails(client, client.fetch(get(`${site}/refuse`)), HTTP_E_PROTOCOL);
  t.check(refused && bodyOf(client.fetch(get(`${site}/refusals`))) === "2", "h2: and no more than once: the server saw two requests");
  const reset: HttpResponse | null = client.fetch(get(`${site}/reset`));
  t.check(reset !== null && bodyOf(reset) === "<null>" && client.error === HTTP_E_PROTOCOL, "h2: a stream reset in a body is an error, not a short body");
  const cut: HttpResponse | null = client.fetch(get(`${site}/cut`));
  t.check(cut !== null && bodyOf(cut) === "<null>" && client.error === HTTP_E_TLS, "h2: a connection dropped in a body is an error, not a short body");

  const early: string = bodyOf(client.fetch(send("POST", `${site}/early`, pattern(2500000))));
  t.check(early === "early", "h2: a response that comes before the body is sent is the answer");
  t.check(bodyOf(client.fetch(get(`${site}/next`))) === "GET /next HTTP/2", "h2: and the next fetch is answered");

  const last: HttpResponse | null = client.fetch(get(`${site}/last`));
  const lastConn: string = conn(last);
  t.check(bodyOf(last) === "GET /last HTTP/2", "h2: a response before a GOAWAY is read whole");
  const fresh: HttpResponse | null = client.fetch(get(`${site}/fresh`));
  t.check(bodyOf(fresh) === "GET /fresh HTTP/2" && conn(fresh) !== lastConn, "h2: and the next fetch opens a connection");
  // The server still answers what is written after its GOAWAY, so only a client
  // that reads before it writes leaves the connection alone. Nothing says when
  // the GOAWAY has come (Nagle holds it until this side's delayed ACK, which
  // Linux sends within 200 ms), so an attempt that was too early waits longer.
  const other: FetchSyncClient = new FetchSyncClient(trusting(trusted));
  let said: boolean = true;
  let left: boolean = false;
  for (let wait: i32 = 250; !left && said && wait <= 4000; wait *= 2) {
    const idle: HttpResponse | null = client.fetch(get(`${site}/idle`));
    const idleConn: string = conn(idle);
    said = bodyOf(idle) === "GET /idle HTTP/2" && bodyOf(other.fetch(get(`${site}/goodbye`))) === "GET /goodbye HTTP/2";
    pause(wait);
    const moved: HttpResponse | null = client.fetch(get(`${site}/moved-on`));
    left = bodyOf(moved) === "GET /moved-on HTTP/2" && conn(moved) !== idleConn;
  }
  other.close();
  t.check(said, "h2: a GOAWAY comes while a connection is idle");
  t.check(left, "h2: and no request is written to that connection");
  t.check(fails(client, client.fetch(get(`${site}/shut`)), HTTP_E_IO), "h2: a server that closes instead of answering is an error");
  t.check(bodyOf(client.fetch(get(`${site}/drop`))) === "GET /drop HTTP/2", "h2: a response the server drops the connection after is read whole");
  t.check(bodyOf(client.fetch(get(`${site}/again`))) === "GET /again HTTP/2", "h2: and that connection is not used again");
  client.close();

  const limited: HttpOptions = trusting(trusted);
  limited.maxBodyBytes = toI64(H2_BIG - 1);
  const short: FetchSyncClient = new FetchSyncClient(limited);
  const huge: HttpResponse | null = short.fetch(get(`${site}/big`));
  t.check(huge !== null && huge.body.readAll(H2_BIG + 1) === null && short.error === HTTP_E_BODY_TOO_LARGE, "h2: maxBodyBytes ends a body with no length");
  short.close();

  const hasty: HttpOptions = trusting(trusted);
  hasty.readTimeoutMs = 300;
  const waiting: FetchSyncClient = new FetchSyncClient(hasty);
  t.check(fails(waiting, waiting.fetch(get(`${site}/silent`)), HTTP_E_READ_TIMEOUT), "h2: a server that never answers is a read timeout");
  waiting.close();

  const late: HttpOptions = trusting(trusted);
  late.totalTimeoutMs = 300;
  const stalled: FetchSyncClient = new FetchSyncClient(late);
  const half: HttpResponse | null = stalled.fetch(get(`${site}/stall`));
  t.check(half !== null && half.body.readAll(10) === null && stalled.error === HTTP_E_TOTAL_TIMEOUT, "h2: totalTimeoutMs ends a body the server stopped sending");
  stalled.close();

  const pinged: HttpOptions = trusting(trusted);
  pinged.readTimeoutMs = 1000;
  pinged.totalTimeoutMs = 2500;
  const held: FetchSyncClient = new FetchSyncClient(pinged);
  t.check(fails(held, held.fetch(get(`${site}/pings`)), HTTP_E_TOTAL_TIMEOUT), "h2: PINGs hold a fetch past readTimeoutMs, until totalTimeoutMs");
  held.close();

  const heads: FetchSyncClient = new FetchSyncClient(trusting(trusted));
  t.check(bodyOf(heads.fetch(get(`${site}/interims-32`))) === "GET /interims-32 HTTP/2", "h2: 32 interim responses are skipped");
  t.check(fails(heads, heads.fetch(get(`${site}/interims-33`)), HTTP_E_PROTOCOL), "h2: and one more is an error");
  const most: HttpResponse | null = heads.fetch(get(`${site}/many-256`));
  t.check(most !== null && toI32(most.names.length) === 256, "h2: a head of 256 fields is taken");
  t.check(fails(heads, heads.fetch(get(`${site}/many-257`)), HTTP_E_PROTOCOL), "h2: and one of 257 is an error");
  const wide: HttpResponse | null = heads.fetch(get(`${site}/wide`));
  const wideValue: string | null = wide === null ? null : wide.header("x-wide");
  t.check(wideValue !== null && toI32(wideValue.length) === H2_WIDE, "h2: a long field value is read whole");
  const heavy: HttpResponse | null = heads.fetch(get(`${site}/heavy-200`));
  t.check(heavy !== null && toI32(heavy.names.length) >= 200, "h2: a head near maxHeaderBytes is taken however many fields it is in");
  t.check(tooLong(heads, heads.fetch(get(`${site}/heavy-210`)), 65536), "h2: and one past it is an error that names it");
  heads.close();
  const narrow: HttpOptions = trusting(trusted);
  narrow.maxHeaderBytes = 1000;
  const tight: FetchSyncClient = new FetchSyncClient(narrow);
  t.check(tooLong(tight, tight.fetch(get(`${site}/wide`)), 1000), "h2: a head past maxHeaderBytes is an error");
  t.check(tooLong(tight, tight.fetch(get(`${site}/heavy-40`)), 1000), "h2: so is one the connection does not decode");
  t.check(tooLong(tight, tight.fetch(get(`${site}/heavy-210`)), 1000), "h2: and one it does not gather");
  const trailed: HttpResponse | null = tight.fetch(get(`${site}/wide-trailers`));
  const after: string = bodyOf(trailed);
  t.check(trailed !== null && tooLong(tight, after === "<null>" ? null : trailed, 1000), "h2: and a trailer section past it");
  tight.close();

  const old: HttpOptions = trusting(trusted);
  old.http2 = false;
  const plain: FetchSyncClient = new FetchSyncClient(old);
  t.check(fails(plain, plain.fetch(get(`${site}/a`)), HTTP_E_TLS), "h2: with http2 cleared h2 is not offered, so a server with nothing else refuses");
  plain.close();
};

/** A kept connection is used again only under the trust, the proxy and the policy it was opened under. */
const reuse = (t: Tally, site: string, proxy: i32, trusted: string, stranger: string): void => {
  const options: HttpOptions = trusting(trusted);
  const client: FetchSyncClient = new FetchSyncClient(options);
  const a: HttpResponse | null = client.fetch(get(`${site}/a`));
  t.check(bodyOf(a) === "GET /a HTTP/2", "h2: a connection is kept");
  options.rootsPemPath = stranger;
  t.check(fails(client, client.fetch(get(`${site}/b`)), HTTP_E_CERTIFICATE), "h2: other roots are asked of the server again");
  options.rootsPemPath = trusted;
  const keys: u8[][] = [];
  options.distrustSpkiSha256 = keys;
  const c: HttpResponse | null = client.fetch(get(`${site}/c`));
  const cBody: string = bodyOf(c);
  const d: HttpResponse | null = client.fetch(get(`${site}/d`));
  t.check(cBody === "GET /c HTTP/2" && bodyOf(d) === "GET /d HTTP/2" && conn(d) === conn(c), "h2: an empty distrust list changes nothing");
  keys.push(rootKey(trustedRootPem));
  t.check(fails(client, client.fetch(get(`${site}/e`)), HTTP_E_CERTIFICATE), "h2: a key distrusted since is asked of the server again");
  client.close();

  const old: HttpOptions = trusting(trusted);
  const changing: FetchSyncClient = new FetchSyncClient(old);
  t.check(bodyOf(changing.fetch(get(`${site}/a`))) === "GET /a HTTP/2", "h2: a connection is kept");
  old.http2 = false;
  t.check(fails(changing, changing.fetch(get(`${site}/b`)), HTTP_E_TLS), "h2: and not used once http2 is cleared");
  changing.close();

  // --- through a CONNECT proxy
  const tunnelled: FetchSyncClient = new FetchSyncClient(trusting(trusted));
  tunnelled.setProxies("", `http://one:x@127.0.0.1:${proxy}`, "");
  const p: HttpResponse | null = tunnelled.fetch(get(`${site}/tunnel`));
  t.check(bodyOf(p) === "GET /tunnel HTTP/2", "h2: through a CONNECT proxy");
  const p2: HttpResponse | null = tunnelled.fetch(send("POST", `${site}/tunnel2`, pattern(200000)));
  t.check(bodyOf(p2) === echoed("POST", "/tunnel2", pattern(200000)) && conn(p2) === conn(p), "h2: and the tunnel is used again");
  tunnelled.setProxies("", `http://two:x@127.0.0.1:${proxy}`, "");
  const p3: HttpResponse | null = tunnelled.fetch(get(`${site}/tunnel3`));
  t.check(bodyOf(p3) === "GET /tunnel3 HTTP/2" && conn(p3) !== conn(p), "h2: another proxy user opens a tunnel of their own");
  tunnelled.setProxies("", "", "");
  const direct: HttpResponse | null = tunnelled.fetch(get(`${site}/direct`));
  t.check(bodyOf(direct) === "GET /direct HTTP/2" && conn(direct) !== conn(p3), "h2: and no proxy is a connection of its own");
  tunnelled.close();

  // --- under an outbound policy
  const bound: HttpOptions = trusting(trusted);
  const guarded: FetchSyncClient = new FetchSyncClient(bound);
  const free: HttpResponse | null = guarded.fetch(get(`${site}/free`));
  t.check(bodyOf(free) === "GET /free HTTP/2", "h2: a connection opened under no policy");
  bound.outbound = new OutboundPolicy();
  t.check(fails(guarded, guarded.fetch(get(`${site}/blocked`)), HTTP_E_BLOCKED), "h2: is not used under one that refuses its address");
  bound.outbound = loopback();
  const under: HttpResponse | null = guarded.fetch(send("POST", `${site}/under`, pattern(10)));
  t.check(bodyOf(under) === echoed("POST", "/under", pattern(10)), "h2: a POST under a policy that permits it");
  const under2: HttpResponse | null = guarded.fetch(get(`${site}/under2`));
  t.check(bodyOf(under2) === "GET /under2 HTTP/2" && conn(under2) === conn(under), "h2: the same policy uses the connection again");
  const tight: OutboundPolicy = loopback();
  tight.maxBodyBytes = toI64(1000);
  bound.outbound = tight;
  const over: HttpResponse | null = guarded.fetch(get(`${site}/big`));
  t.check(conn(over) !== conn(under) && bodyOf(over) === "<null>" && guarded.error === HTTP_E_BODY_TOO_LARGE, "h2: another policy opens its own, and its maxBodyBytes holds");
  guarded.close();
};

export const runH2 = (t: Tally, port: i32, goodPort: i32, proxy: i32, trusted: string, stranger: string): void => {
  const site: string = `https://localhost:${port}`;
  const good: string = `https://localhost:${goodPort}`;
  runMemory(t, site, trusted);
  requests(t, site, good, trusted);
  fields(t, site, trusted);
  waits(t, site, trusted);
  failures(t, site, trusted);
  reuse(t, site, proxy, trusted, stranger);
  runLimits(t, site, good, trusted);
};
