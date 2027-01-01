// WP49 stage 5: `await fetch(url)` speaks https without blocking the process.
// The parent runs `net_http_fetch_tls`'s loopback TLS servers (good, expired,
// for another name, from a root the client never trusts) and its CONNECT
// proxy, and re-runs itself as the client under `/usr/bin/env`, so the child
// sees `https_proxy` (the proxy) and `no_proxy=127.0.0.1`. Every refusal is
// checked against `fetchSync` on the same URL: the async path gives the same
// code and the same sentence. A fetch whose server never answers the
// handshake is started first and a good fetch completes while it waits; only
// then is the silent listener closed, which ends the parked handshake, so
// "good" prints before "silent": the handshake parks only its own task,
// shown by order, not by a clock. (An async wait has no per-wait deadline
// yet, so the close, not `readTimeoutMs`, is what ends it.)
import { awaitAll } from "nish:async"
import { writeFileSync } from "nish:fs"
import { netClose, netLocalPort, tcpListen } from "nish:net"
import { spawn as spawnProcess } from "nish:process"
import { HTTP_E_BLOCKED, HTTP_E_BODY_TOO_LARGE, HTTP_E_CERTIFICATE, HTTP_E_IO, HTTP_E_PROTOCOL, HTTP_E_READ_TIMEOUT, HTTP_E_TLS, HTTP_E_TOTAL_TIMEOUT, FetchPool, FetchResponse, FetchSyncClient, HttpOptions, HttpRequest, HttpResponse, RequestInit, fetch, httpErrorName } from "nish/net/fetch"
import { OutboundPolicy } from "nish/net/outbound"
import { strangerRootPem, trustedRootPem } from "../net_http_fetch_tls/certs"
import { H2_BIG, H2_HEAD_ROOM, H2_LONG_HEAD, echoed, headFill } from "../net_http_fetch_tls/h2-site"
import { Servers, Site, Tally, parsePort, selfPath } from "../net_http_fetch_tls/servers"

/** What a fetch answered: a response, or its error's code and text. */
class Outcome {
  res: FetchResponse | null = null
  code: i32 = 0
  text: string = ""
}

/** Options trusting the roots in `pem`, with no proxy from the environment. */
const trusting = (pem: string): HttpOptions => {
  const options: HttpOptions = new HttpOptions()
  options.useEnvProxy = false
  options.rootsPemPath = pem
  options.connectTimeoutMs = 5000
  options.readTimeoutMs = 5000
  options.totalTimeoutMs = 20000
  return options
};

const initFor = (options: HttpOptions): RequestInit => {
  const init: RequestInit = new RequestInit()
  init.options = options
  return init
};

const get = async (url: string, options: HttpOptions): Promise<Outcome> => {
  const out: Outcome = new Outcome()
  const r = await fetch(url, initFor(options))
  if (r.isErr()) {
    out.code = r.error.code
    out.text = r.error.text
  } else {
    out.res = r.value
  }
  return out
};

/** The number of the connection that answered; -1 when none did. */
const linkOf = async (url: string, init: RequestInit): Promise<i32> => {
  const r = await fetch(url, init)
  if (r.isErr()) {
    return toI32(-1)
  }
  const id: string | null = r.value.header("x-conn")
  return id !== null ? parsePort(id) : toI32(-1)
};

const body = (o: Outcome): string => {
  const res: FetchResponse | null = o.res
  return res !== null ? res.text() : "<none>"
};

const conn = (o: Outcome): string => {
  const res: FetchResponse | null = o.res
  if (res === null) {
    return "none"
  }
  const v: string | null = res.header("x-conn")
  return v !== null ? v : "none"
};

/** Whether the async fetch failed with `code` and with the sentence `fetchSync` gives the same URL. */
const same = (o: Outcome, url: string, options: HttpOptions, code: i32): boolean => {
  const client: FetchSyncClient = new FetchSyncClient(options)
  const res: HttpResponse | null = client.fetch(new HttpRequest("GET", url))
  const want: string = client.errorText
  const ok: boolean = o.res === null && res === null && o.code === code && client.error === code && o.text === want
  if (!ok) {
    console.log(`  async ${o.code} "${o.text}"; fetchSync ${client.error} "${want}"`)
  }
  return ok
};

const post = async (url: string, sent: u8[], options: HttpOptions): Promise<Outcome> => {
  const out: Outcome = new Outcome()
  const init: RequestInit = initFor(options)
  init.method = "POST"
  init.body = sent
  const r = await fetch(url, init)
  if (r.isErr()) {
    out.code = r.error.code
    out.text = r.error.text
  } else {
    out.res = r.value
  }
  return out
};

/** Points `options` at the roots in `pem` and lets them offer h2, as soon as it is started. */
const retarget = async (options: HttpOptions, pem: string): Promise<i32> => {
  options.rootsPemPath = pem
  options.http2 = true
  return 0
};

/**
 * A pooled fetch that the caller gives other roots while it is on its way to a
 * redirect. The connection the redirect leads to was not checked against
 * those roots, so a fetch that trusts only them may not come to share it.
 */
const retargeted = async (t: Tally, good: string, h2: string, trusted: string, stranger: string): Promise<i32> => {
  const pool: FetchPool = new FetchPool()
  const first: RequestInit = initFor(trusting(trusted))
  first.options.http2 = false
  first.options.followRedirects = true
  first.options.crossOriginRedirects = true
  first.pool = pool
  const [link, turned] = await awaitAll(linkOf(`${good}/to-h2`, first), retarget(first.options, stranger))
  const second: RequestInit = initFor(trusting(stranger))
  second.pool = pool
  const answer = await fetch(`${h2}/a`, second)
  t.check(answer.isErr() && answer.error.code === HTTP_E_CERTIFICATE, "roots changed while a pooled fetch is redirected do not open its connection to a fetch that trusts only them")
  return 0
};

/** Gives `init` a pool, and its options other roots and h2, as soon as it is started. */
const attach = async (init: RequestInit, pem: string, pool: FetchPool): Promise<i32> => {
  init.pool = pool
  init.options.rootsPemPath = pem
  init.options.http2 = true
  return 0
};

/** `retargeted` for a fetch that had no pool when it started. */
const attached = async (t: Tally, good: string, h2: string, trusted: string, stranger: string): Promise<i32> => {
  const pool: FetchPool = new FetchPool()
  const first: RequestInit = initFor(trusting(trusted))
  first.options.http2 = false
  first.options.followRedirects = true
  first.options.crossOriginRedirects = true
  const [link, given] = await awaitAll(linkOf(`${good}/to-h2`, first), attach(first, stranger, pool))
  const second: RequestInit = initFor(trusting(stranger))
  second.pool = pool
  const answer = await fetch(`${h2}/a`, second)
  t.check(link > 0 && answer.isErr() && answer.error.code === HTTP_E_CERTIFICATE, "a pool attached with other roots while a fetch is redirected is not given its connection")
  return 0
};

/** Every fetch here goes to the site of `../net_http_fetch_tls/h2-site.ts`, which speaks only HTTP/2. */
const h2Checks = async (t: Tally, port: i32, goodPort: i32, trusted: string): Promise<i32> => {
  const site: string = `https://localhost:${port}`
  const options: HttpOptions = trusting(trusted)
  options.followRedirects = true
  options.crossOriginRedirects = true
  const a: Outcome = await get(`${site}/a`, options)
  t.check(body(a) === "GET /a HTTP/2", "h2: an async fetch is answered over HTTP/2 when the server picks it")
  if (a.res === null) {
    console.log(`  ${a.text}`)
  }
  const [x, y] = await awaitAll(get(`${site}/x`, options), get(`${site}/y`, options))
  t.check(body(x) === "GET /x HTTP/2" && body(y) === "GET /y HTTP/2" && conn(x) !== conn(y) && conn(x) !== conn(a), "h2: each fetch opens its own connection")
  const sent: u8[] = []
  for (let i: i32 = 0; i < 2500000; i++) {
    sent.push(toU8(i % 253))
  }
  const posted: Outcome = await post(`${site}/post`, sent, options)
  t.check(body(posted) === echoed("POST", "/post", sent), "h2: a POST body past the server's windows is sent whole")
  const big: Outcome = await get(`${site}/big`, options)
  const bigRes: FetchResponse | null = big.res
  t.check(bigRes !== null && toI32(bigRes.body.length) === H2_BIG, "h2: a body past the client's windows is read whole")
  const trailed: Outcome = await get(`${site}/trailers`, options)
  t.check(body(trailed) === "before", "h2: trailers end the body")
  const moved: Outcome = await get(`${site}/moved`, options)
  t.check(body(moved) === "GET /landed HTTP/2", "h2: a redirect is followed")
  const away: Outcome = await get(`${site}/away`, options)
  t.check(body(away) === "GET /crossed HTTP/1.1", "h2: and one to an HTTP/1.1 site")
  const once: Outcome = await post(`${site}/refuse-once`, sent, options)
  t.check(body(once) === echoed("POST", "/refuse-once", sent), "h2: a POST the server says it did not process is sent once more")
  const refuseUrl: string = `${site}/refuse`
  await get(`${site}/refusals`, options)
  const refused: Outcome = await get(refuseUrl, options)
  const refusals: Outcome = await get(`${site}/refusals`, options)
  t.check(body(refusals) === "2" && same(refused, refuseUrl, options, HTTP_E_PROTOCOL), "h2: and no more than once, failing as fetchSync does")
  const reset: Outcome = await get(`${site}/reset`, options)
  t.check(reset.res === null && reset.code === HTTP_E_PROTOCOL, "h2: a stream reset in a body is an error, not a short body")
  const cut: Outcome = await get(`${site}/cut`, options)
  t.check(cut.res === null && cut.code === HTTP_E_TLS, "h2: a connection dropped in a body is an error, not a short body")
  const shut: Outcome = await get(`${site}/shut`, options)
  t.check(same(shut, `${site}/shut`, options, HTTP_E_IO), "h2: a server that closes instead of answering is an error, as from fetchSync")
  const early: Outcome = await post(`${site}/early`, sent, options)
  t.check(body(early) === "early", "h2: a response that comes before the body is sent is the answer")

  const filled: RequestInit = initFor(options)
  filled.header("X-Fill", headFill(H2_HEAD_ROOM))
  const waited = await fetch(`${site}/head-room`, filled)
  t.check(waited.isOk() && waited.value.status === 200, "h2: a head with no room beside the preface waits for it to be sent")
  const overfilled: RequestInit = initFor(options)
  overfilled.header("X-Fill", headFill(H2_LONG_HEAD))
  const sentWhole = await fetch(`${site}/long-head`, overfilled)
  t.check(sentWhole.isOk() && sentWhole.value.status === 200, "h2: a head longer than the output is sent whole")
  const named: RequestInit = initFor(options)
  named.header("Host", "other.example:8443")
  const authority = await fetch(`${site}/fields`, named)
  t.check(authority.isOk() && authority.value.text().startsWith(":authority=other.example:8443\n"), "h2: a Host the caller set is :authority")
  const heavy: Outcome = await get(`${site}/heavy-200`, options)
  t.check(heavy.res !== null, "h2: a head near maxHeaderBytes is taken however many fields it is in")
  const heavier: Outcome = await get(`${site}/heavy-210`, options)
  t.check(heavier.text.indexOf("over maxHeaderBytes (65536)") > 0 && same(heavier, `${site}/heavy-210`, options, HTTP_E_PROTOCOL), "h2: and one past it is an error that names it, as from fetchSync")

  const roomy: HttpOptions = trusting(trusted)
  roomy.maxHeaderBytes = 4000000
  const large: Outcome = await get(`${site}/limits-30-40000`, roomy)
  const largeRes: FetchResponse | null = large.res
  t.check(largeRes !== null && toI32(largeRes.names.length) === 30, "h2: a head of 1.2 MB is read under a maxHeaderBytes of 4 MB")
  const larger: Outcome = await get(`${site}/limits-101-40000`, roomy)
  t.check(larger.text.indexOf("over maxHeaderBytes (4000000)") > 0 && same(larger, `${site}/limits-101-40000`, roomy, HTTP_E_PROTOCOL), "h2: and one past it is an error that names it, as from fetchSync")

  const limited: HttpOptions = trusting(trusted)
  limited.maxBodyBytes = toI64(H2_BIG - 1)
  const over: Outcome = await get(`${site}/big`, limited)
  t.check(over.res === null && over.code === HTTP_E_BODY_TOO_LARGE, "h2: maxBodyBytes ends a body with no length")
  const coded: HttpOptions = trusting(trusted)
  coded.decodeContent = true
  const plain: Outcome = await get(`${site}/gzip`, coded)
  t.check(toI32(body(plain).length) === 100000, "h2: decodeContent decodes a gzip body")
  const hasty: HttpOptions = trusting(trusted)
  hasty.readTimeoutMs = 300
  const silent: Outcome = await get(`${site}/silent`, hasty)
  t.check(silent.res === null && silent.code === HTTP_E_READ_TIMEOUT, "h2: a server that never answers is a read timeout")
  const pinged: HttpOptions = trusting(trusted)
  pinged.readTimeoutMs = 1000
  pinged.totalTimeoutMs = 2500
  const held: Outcome = await get(`${site}/pings`, pinged)
  t.check(held.res === null && held.code === HTTP_E_TOTAL_TIMEOUT, "h2: PINGs hold a fetch past readTimeoutMs, until totalTimeoutMs")
  const old: HttpOptions = trusting(trusted)
  old.http2 = false
  const without: Outcome = await get(`${site}/a`, old)
  t.check(same(without, `${site}/a`, old, HTTP_E_TLS), "h2: with http2 cleared h2 is not offered, as from fetchSync")

  const tunnelled: HttpOptions = trusting(trusted)
  tunnelled.useEnvProxy = true
  const p: Outcome = await post(`${site}/tunnel`, sent, tunnelled)
  t.check(body(p) === echoed("POST", "/tunnel", sent), "h2: through a CONNECT proxy")
  const asked: Outcome = await get(`https://localhost:${goodPort}/connect-head`, options)
  t.check(body(asked).startsWith(`CONNECT localhost:${port} HTTP/1.1\r\n`), "h2: which was asked for the origin's authority")

  const bound: HttpOptions = trusting(trusted)
  bound.outbound = new OutboundPolicy()
  const blocked: Outcome = await get(`${site}/a`, bound)
  t.check(same(blocked, `${site}/a`, bound, HTTP_E_BLOCKED), "h2: an outbound policy that refuses the address holds, as in fetchSync")
  const policy: OutboundPolicy = new OutboundPolicy()
  policy.allowHost("localhost")
  policy.permit("127.0.0.0/8")
  policy.maxBodyBytes = toI64(100000)
  bound.outbound = policy
  const under: Outcome = await post(`${site}/under`, sent, bound)
  t.check(body(under) === echoed("POST", "/under", sent), "h2: a POST under a policy that permits it")
  const capped: Outcome = await get(`${site}/big`, bound)
  t.check(capped.res === null && capped.code === HTTP_E_BODY_TOO_LARGE, "h2: whose maxBodyBytes holds")
  return 0
};

/** A fetch of `url`, logged with `label`, then closes the listener `fd`. */
const loggedThenClose = async (label: string, url: string, options: HttpOptions, fd: i32): Promise<i32> => {
  const code: i32 = await logged(label, url, options)
  netClose(fd)
  return code
};

/** A fetch of `url`, logged with `label` once it answers. */
const logged = async (label: string, url: string, options: HttpOptions): Promise<i32> => {
  const o: Outcome = await get(url, options)
  console.log(o.res !== null ? `${label}: ${body(o)}` : `${label}: ${httpErrorName(o.code)}`)
  return o.code
};

const checks = async (ports: i32[], proxy: i32, trusted: string, stranger: string, h2: i32): Promise<i32> => {
  const t: Tally = new Tally()
  const good: string = `https://localhost:${ports[0]}`
  const options: HttpOptions = trusting(trusted)

  // --- a trusted server
  const a: Outcome = await get(`${good}/hello`, options)
  t.check(a.res !== null && body(a) === "GET /hello HTTP/1.1", "an async https fetch from a server the roots trust answers")
  if (a.res === null) {
    console.log(`  ${a.text}`)
  }
  const ip: Outcome = await get(`https://127.0.0.1:${ports[0]}/ip`, options)
  t.check(body(ip) === "GET /ip HTTP/1.1", "an IP literal is matched against the certificate's IP name")
  const once: Outcome = await get(`${good}/once`, options)
  const told: Outcome = await get(`${good}/notified-${conn(once)}`, options)
  t.check(body(told) === "yes", "and once its body is read, the connection ends with a close_notify")
  t.check(conn(once) !== conn(a) && conn(told) !== conn(once), "an https connection is not pooled: each fetch opens its own")

  // --- a pool shares an h2 connection, never an HTTP/1.1 one
  const pooled: RequestInit = initFor(options)
  pooled.pool = new FetchPool()
  const [p1, p2, p3] = await awaitAll(linkOf(`${good}/one`, pooled), linkOf(`${good}/two`, pooled), linkOf(`${good}/three`, pooled))
  const p4: i32 = await linkOf(`${good}/four`, pooled)
  t.check(p1 > 0 && p2 > 0 && p3 > 0 && p4 > 0, "concurrent pooled fetches of an https server that has no h2 are all answered")
  t.check(p1 !== p2 && p2 !== p3 && p1 !== p3 && p4 !== p1 && p4 !== p2 && p4 !== p3, "each on a connection of its own")
  // None may wait, and none has to: the server is known to have no h2.
  const eager: RequestInit = initFor(options)
  const noLine: FetchPool = new FetchPool()
  noLine.maxParked = 0
  eager.pool = noLine
  const q1: i32 = await linkOf(`${good}/one`, eager)
  const [q2, q3] = await awaitAll(linkOf(`${good}/two`, eager), linkOf(`${good}/three`, eager))
  t.check(q1 > 0 && q2 > 0 && q3 > 0, "once a server is known to have no h2, fetches of it do not wait for one another")

  await retargeted(t, good, `https://localhost:${h2}`, trusted, stranger)
  await attached(t, good, `https://localhost:${h2}`, trusted, stranger)

  // --- certificates that are refused, as fetchSync refuses them
  const expiredUrl: string = `https://localhost:${ports[1]}/`
  const expired: Outcome = await get(expiredUrl, options)
  t.check(same(expired, expiredUrl, options, HTTP_E_CERTIFICATE), "an expired certificate is HTTP_E_CERTIFICATE, as from fetchSync")
  t.check(expired.text.indexOf("refused") >= 0, "and the error says the certificate was refused")
  const wrongUrl: string = `https://localhost:${ports[2]}/`
  const wrong: Outcome = await get(wrongUrl, options)
  t.check(same(wrong, wrongUrl, options, HTTP_E_CERTIFICATE), "a certificate for another name is HTTP_E_CERTIFICATE, as from fetchSync")
  const strangerUrl: string = `https://localhost:${ports[3]}/`
  const untrusted: Outcome = await get(strangerUrl, options)
  t.check(same(untrusted, strangerUrl, options, HTTP_E_CERTIFICATE), "a chain to a root the client does not trust is HTTP_E_CERTIFICATE, as from fetchSync")
  const others: HttpOptions = trusting(stranger)
  const other: Outcome = await get(`${good}/`, others)
  t.check(same(other, `${good}/`, others, HTTP_E_CERTIFICATE), "and so is a good server under roots that are not its own")

  // --- what is not TLS, and TLS cut short
  const plainUrl: string = `https://127.0.0.1:${proxy}/`
  const plain: Outcome = await get(plainUrl, options)
  t.check(same(plain, plainUrl, options, HTTP_E_TLS), "a server that does not speak TLS is HTTP_E_TLS, as from fetchSync")
  const cut: Outcome = await get(`${good}/cut`, options)
  t.check(cut.res === null && cut.code === HTTP_E_TLS && cut.text.indexOf("close_notify") >= 0, "a body cut off without a close_notify is HTTP_E_TLS, not a short body")
  if (cut.code !== HTTP_E_TLS) {
    console.log(`  ${cut.text}`)
  }
  const ended: Outcome = await get(`${good}/until-close`, options)
  t.check(body(ended) === "until close", "a body with no length ends at the server's close_notify")
  const alertUrl: string = `${good}/alert`
  const alerted: Outcome = await get(alertUrl, options)
  t.check(alerted.code === HTTP_E_TLS && alerted.text.indexOf("the server sent TLS alert 80") >= 0, "a server that ends the connection with an alert is HTTP_E_TLS, naming the alert")

  // --- through the env proxy
  const tunnelled: HttpOptions = trusting(trusted)
  tunnelled.useEnvProxy = true
  const p: Outcome = await get(`${good}/tunnel`, tunnelled)
  t.check(body(p) === "GET /tunnel HTTP/1.1", "https through an http proxy is a CONNECT tunnel, then TLS to the origin")
  if (p.res === null) {
    console.log(`  ${p.text}`)
  }
  const asked: Outcome = await get(`${good}/connect-head`, options)
  t.check(body(asked).startsWith(`CONNECT localhost:${ports[0]} HTTP/1.1\r\n`), "and the proxy was asked for the origin's authority")

  await h2Checks(t, h2, ports[0], trusted)

  // --- a handshake that never ends parks only its own task
  const silent: i32 = tcpListen("127.0.0.1", 0, 8)
  const [s, g] = await awaitAll(logged("silent", `https://127.0.0.1:${netLocalPort(silent)}/`, options), loggedThenClose("good", `${good}/beside`, options, silent))
  t.check(s !== 0 && g === 0, "the silent handshake fails only once its listener closes, and the good fetch beside it answered first")

  console.log(`fetch async https: ${t.passed} passed, ${t.failed} failed, 0 skipped`)
  return t.failed
};

export const main = async (): Promise<i32> => {
  const argv: string[] = process.argv
  if (toI32(argv.length) >= 10 && argv[1] === "client") {
    const ports: i32[] = [parsePort(argv[2]), parsePort(argv[3]), parsePort(argv[4]), parsePort(argv[5])]
    const failed: i32 = await checks(ports, parsePort(argv[6]), argv[7], argv[8], parsePort(argv[9]))
    return failed
  }
  const self: string = selfPath()
  const trusted: string = `${self}.roots.pem`
  const stranger: string = `${self}.stranger.pem`
  if (writeFileSync(trusted, trustedRootPem).isErr()) {
    return 1
  }
  if (writeFileSync(stranger, strangerRootPem).isErr()) {
    return 1
  }
  const servers: Servers = new Servers()
  const s: Site[] = servers.sites
  const pid: i32 = spawnProcess([
    "/usr/bin/env",
    `https_proxy=http://127.0.0.1:${servers.proxyPort}`,
    "no_proxy=127.0.0.1",
    self,
    "client",
    `${s[0].port}`,
    `${s[1].port}`,
    `${s[2].port}`,
    `${s[3].port}`,
    `${servers.proxyPort}`,
    trusted,
    stranger,
    `${servers.h2.port}`,
  ])
  if (pid <= 0) {
    console.log("FAIL  the client could not be started")
    return 1
  }
  return servers.serve(pid)
};
