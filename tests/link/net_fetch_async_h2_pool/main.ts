// WP76 stage 3: the async fetches of one `FetchPool` share one HTTP/2
// connection to an origin. The parent runs `pool-site.ts`'s servers and
// re-runs itself as the client, with `https_proxy` naming their proxy. The
// servers count connections and write down every request that arrives, so
// "one connection" and "sent once" are their answer, not the client's.
import { awaitAll, sleep } from "nish:async"
import { writeFileSync } from "nish:fs"
import { netClose, netLocalPort, tcpListen } from "nish:net"
import { monotonicNanos, spawn as spawnProcess } from "nish:process"
import { FetchPool, HTTP_E_REFUSED, HTTP_E_NONE, HTTP_E_POOL_FULL, HTTP_E_READ_TIMEOUT, HTTP_E_TOTAL_TIMEOUT, HttpOptions } from "nish/net/fetch"
import { OutboundPolicy } from "nish/net/outbound"
import { strangerRootPem, trustedRootPem } from "../net_http_fetch_tls/certs"
import { trusting } from "../net_http_fetch_tls/client"
import { Tally, parsePort, selfPath } from "../net_http_fetch_tls/servers"
import { Batch, arrived, ask, descriptors, one, only, said, small, timesIn, together } from "./batch"
import { edges } from "./edges"
import { PoolServers } from "./pool-site"

const sharing = async (t: Tally, wide: string, narrow: string, options: HttpOptions): Promise<void> => {
  const b: Batch = new Batch(`${wide}/hold-50/`, options, new FetchPool())
  const all: i32 = await together(b, 50)
  const stats: string = await ask(`${wide}/stats`, options)
  t.check(all === 50 && b.links() === 1, "50 concurrent fetches are all answered, by one connection")
  t.check(said(stats, stats === "1 connections, peak 50"), "the server saw one connection, with all 50 open at once")
  t.check(b.texts[7] === "GET /hold-50/7 0 bytes sum 0", "each has its own answer")
  const pool: FetchPool | null = b.pool
  t.check(pool !== null && pool.idle() === 1, "the connection is idle in the pool afterwards")

  // Each is answered once 4 are open, so the cap is reached whatever the timing.
  const capped: Batch = new Batch(`${narrow}/hold-4/`, options, new FetchPool())
  const done: i32 = await together(capped, 28)
  const seen: string = await ask(`${narrow}/stats`, options)
  t.check(done === 28 && capped.links() === 1, "28 fetches past a cap of 4 streams are all answered, by one connection")
  t.check(said(seen, seen === "1 connections, peak 4"), "the server never saw more than its 4 streams")
};

const parking = async (t: Tally, narrow: string, options: HttpOptions): Promise<void> => {
  const pool: FetchPool = new FetchPool()
  pool.maxParked = 2
  const first: Batch = new Batch(`${narrow}/echo/`, options, pool)
  await together(first, 1)
  const b: Batch = new Batch(`${narrow}/hold-99/`, options, pool)
  b.release = `${narrow}/release`
  b.releaseAt = 3
  await together(b, 9)
  t.check(b.ended(HTTP_E_POOL_FULL) === 3, "with 4 streams open and 2 fetches waiting, 3 more are answered HTTP_E_POOL_FULL at once")
  t.check(b.ended(HTTP_E_NONE) === 6 && b.links() === 1, "the 6 that ran or waited are answered, by one connection")
  const log: string = await ask(`${narrow}/log`, options)
  let unsent: i32 = 0
  for (let i: i32 = 0; i < 9; i += 1) {
    unsent += b.codes[i] === HTTP_E_POOL_FULL && timesIn(log, `GET /hold-99/${i}`) === 0 ? 1 : 0
  }
  t.check(unsent === 3, "the 3 refused were never sent")
  const again: i32 = await together(first, 1)
  t.check(again === 1 && first.conns[0] === b.conns[0], "the pool takes fetches again once the line is empty")

  const more: FetchPool = new FetchPool()
  more.maxParked = 2
  const c: Batch = new Batch(`${narrow}/stay/`, options, more)
  await together(new Batch(`${narrow}/echo/`, options, more), 1)
  // The server answers none of the 4 it has before the other 22 are refused.
  c.release = `${narrow}/free`
  c.releaseAt = 22
  await together(c, 28)
  const turned: i32 = c.ended(HTTP_E_POOL_FULL)
  more.maxParked = 40
  const all: i32 = await together(c, 28)
  await ask(`${narrow}/keep`, options)
  t.check(said(`${turned} refused, then ${all} answered`, turned === 22 && all === 28 && c.links() === 1), "a maxParked raised on a pool in use counts from the next fetch on")
};

/** A pool with no connection yet: the fetches behind the one that opens it wait too. */
const opening = async (t: Tally, wide: string, options: HttpOptions): Promise<void> => {
  const cold: FetchPool = new FetchPool()
  cold.maxParked = 2
  const b: Batch = new Batch(`${wide}/echo/`, options, cold)
  const done: i32 = await together(b, 9)
  t.check(done === 3 && b.ended(HTTP_E_POOL_FULL) === 6 && b.links() === 1, "a fetch that waits for another to open the connection counts as parked")
  const none: FetchPool = new FetchPool()
  none.maxParked = 0
  const c: Batch = new Batch(`${wide}/echo/`, options, none)
  const alone: i32 = await together(c, 2)
  t.check(alone === 1 && c.ended(HTTP_E_POOL_FULL) === 1, "with maxParked 0 none waits")

  // A port nobody listens on: bound, then closed.
  const gone: i32 = tcpListen("127.0.0.1", 0, 1)
  const port: i32 = netLocalPort(gone)
  netClose(gone)
  const d: Batch = new Batch(`https://127.0.0.1:${port}/`, options, new FetchPool())
  const up: i32 = await together(d, 6)
  t.check(up === 0 && d.ended(HTTP_E_REFUSED) === 6, "when the one that opens the connection fails, each fetch is answered HTTP_E_REFUSED")

  const before: i32 = descriptors()
  for (let i: i32 = 0; i < 5; i += 1) {
    const each: FetchPool = new FetchPool()
    each.maxParked = 0
    const e: Batch = new Batch(`${wide}/echo/`, options, each)
    await together(e, 2)
    each.close()
  }
  const after: i32 = descriptors()
  t.check(said(`${before} descriptors, then ${after}`, before > 0 && before === after), "a pool that lets none wait leaves no descriptor open")
};

const leaving = async (t: Tally, wide: string, options: HttpOptions): Promise<void> => {
  const b: Batch = new Batch(`${wide}/leave-20/`, options, new FetchPool())
  b.method = "POST"
  b.body = small()
  const done: i32 = await together(b, 20)
  const stats: string = await ask(`${wide}/stats`, options)
  const log: string = await ask(`${wide}/log`, options)
  t.check(done === 20 && b.links() === 2, "after a GOAWAY mid-flight every fetch is answered, by two connections")
  t.check(said(stats, stats.startsWith("2 connections")), "the unprocessed ones shared one fresh connection")
  t.check(arrived(log, b, "/leave-20/", 20, 10), "only the 10 the GOAWAY left unprocessed were sent again, POSTs, once each")
};

const refusing = async (t: Tally, wide: string, options: HttpOptions): Promise<void> => {
  const b: Batch = new Batch(`${wide}/refuse-once/`, options, new FetchPool())
  b.method = "POST"
  b.body = small()
  const done: i32 = await together(b, 6)
  const log: string = await ask(`${wide}/log`, options)
  t.check(done === 6, "a POST refused with REFUSED_STREAM is answered on its second try")
  t.check(arrived(log, b, "/refuse-once/", 6, 6), "each was sent exactly twice")

  const never: Batch = new Batch(`${wide}/refuse/`, options, new FetchPool())
  const none: i32 = await together(never, 3)
  const tries: string = await ask(`${wide}/log`, options)
  t.check(none === 0 && never.ended(HTTP_E_NONE) === 0, "one refused twice is an error")
  t.check(arrived(tries, never, "/refuse/", 3, 3), "and is not sent a third time")
};

/** Fetches that failed after the server took them, GETs and POSTs: each is an error, sent once. */
const failing = async (t: Tally, url: string, path: string, method: string, options: HttpOptions): Promise<void> => {
  const b: Batch = new Batch(`${url}${path}`, options, new FetchPool())
  b.method = method
  const done: i32 = await together(b, 6)
  const log: string = await ask(`${url}/log`, options)
  t.check(done === 0 && b.ended(HTTP_E_POOL_FULL) === 0, `${method} ${path}: all six are errors`)
  t.check(arrived(log, b, path, 6, 0), `${method} ${path}: none is sent twice`)
};

/** Whether a fetch under `other` opens its own connection in a pool that holds one of `options`, and each then finds its own again. */
const apart = async (t: Tally, url: string, what: string, options: HttpOptions, other: HttpOptions): Promise<void> => {
  const pool: FetchPool = new FetchPool()
  const a: Batch = new Batch(`${url}/echo/`, options, pool)
  const b: Batch = new Batch(`${url}/echo/`, other, pool)
  await together(a, 1)
  const first: string = a.conns[0]
  await together(b, 1)
  const second: string = b.conns[0]
  await together(a, 1)
  await together(b, 1)
  t.check(said(`${first} and ${second}: ${a.texts[0]}, ${b.texts[0]}`, first !== "" && second !== "" && first !== second), `${what}: another setting opens its own connection`)
  t.check(a.conns[0] === first && b.conns[0] === second, `${what}: each setting reuses its own`)
  pool.close()
};

const keys = async (t: Tally, port: i32, narrow: string, pem: string, otherPem: string): Promise<void> => {
  const url: string = `https://127.0.0.1:${port}`
  const pool: FetchPool = new FetchPool()
  const here: Batch = new Batch(`${url}/echo/`, trusting(pem), pool)
  const there: Batch = new Batch(`${narrow}/origin/`, trusting(pem), pool)
  await together(here, 1)
  await together(there, 1)
  const log: string = await ask(`${narrow}/log`, trusting(pem))
  t.check(there.codes[0] === HTTP_E_NONE && timesIn(log, "GET /origin/0") === 1 && pool.idle() === 2, "origin: another port opens its own connection")
  await apart(t, url, "trust roots", trusting(pem), trusting(otherPem))
  const distrusting: HttpOptions = trusting(pem)
  distrusting.distrustSpkiSha256 = [new Array<u8>(32)]
  await apart(t, url, "distrusted keys", trusting(pem), distrusting)
  const ruled: HttpOptions = trusting(pem)
  const rules: OutboundPolicy = new OutboundPolicy()
  rules.permit("127.0.0.0/8")
  ruled.outbound = rules
  await apart(t, url, "no policy and a policy", trusting(pem), ruled)
  const ruledToo: HttpOptions = trusting(pem)
  const others: OutboundPolicy = new OutboundPolicy()
  others.permit("127.0.0.0/8")
  ruledToo.outbound = others
  await apart(t, url, "two policies", ruled, ruledToo)
  const short: HttpOptions = trusting(pem)
  short.maxHeaderBytes = 2000
  await apart(t, url, "response header limit", trusting(pem), short)
  const proxied: HttpOptions = trusting(pem)
  proxied.useEnvProxy = true
  await apart(t, `https://localhost:${port}`, "proxy", trusting(pem), proxied)
};

/** A pool that keeps no idle connection still shares one among fetches that run together. */
const unkept = async (t: Tally, wide: string, options: HttpOptions): Promise<void> => {
  const pool: FetchPool = new FetchPool(0)
  const b: Batch = new Batch(`${wide}/echo/`, options, pool)
  const done: i32 = await together(b, 8)
  const first: string = b.conns[0]
  t.check(done === 8 && b.links() === 1 && pool.idle() === 0, "with maxIdlePerOrigin 0, 8 fetches share a connection that is not kept")
  await together(b, 1)
  t.check(b.conns[0] !== "" && b.conns[0] !== first, "and the next opens its own")
};

/** Answers of `b` one after another for as long as the stalled fetch waits; how many. */
const busy = async (b: Batch, stalled: Batch): Promise<i32> => {
  let n: i32 = 0
  while (n < 100000 && stalled.codes[0] < 0) {
    n = n < 100000 ? n + 1 : n
    const v: i32 = await one(b, 0)
    if (v === 0) {
      return toI32(-1)
    }
  }
  return n
};

const stalling = async (t: Tally, wide: string, pem: string): Promise<void> => {
  const pool: FetchPool = new FetchPool()
  const options: HttpOptions = trusting(pem)
  options.readTimeoutMs = 300
  const others: Batch = new Batch(`${wide}/echo/`, options, pool)
  await together(others, 1)
  const link: string = others.conns[0]
  const stalled: Batch = new Batch(`${wide}/silent/`, options, pool)
  stalled.clear(1)
  const [none, n] = await awaitAll(one(stalled, 0), busy(others, stalled))
  t.check(said(`${n} ${stalled.codes[0]} ${stalled.texts[0]} ${others.texts[0]}`, none === 0 && stalled.codes[0] === HTTP_E_READ_TIMEOUT), "a stalled fetch times out while others on its connection are answered")
  t.check(n > 3 && n < 100000 && others.conns[0] === link, "the others go on, on the same connection")
  await together(others, 1)
  t.check(others.conns[0] === link, "the connection outlives the fetch that gave up")

  const silent: FetchPool = new FetchPool()
  const quiet: Batch = new Batch(`${wide}/echo/`, options, silent)
  await together(quiet, 1)
  const old: string = quiet.conns[0]
  const mute: Batch = new Batch(`${wide}/mute/`, options, silent)
  await together(mute, 2)
  const next: i32 = await together(quiet, 1)
  t.check(said(`${mute.codes[0]} ${quiet.texts[0]}`, mute.ended(HTTP_E_READ_TIMEOUT) === 2 && next === 1 && quiet.conns[0] !== old), "a connection that went silent takes no further fetch")

  // A fetch's own deadline says nothing of the server until that server has been silent for `readTimeoutMs`.
  const short: HttpOptions = trusting(pem)
  short.totalTimeoutMs = 200
  const kept: FetchPool = new FetchPool()
  const fine: Batch = new Batch(`${wide}/echo/`, trusting(pem), kept)
  await together(fine, 1)
  const first: string = fine.conns[0]
  const hasty: Batch = new Batch(`${wide}/silent/`, short, kept)
  await together(hasty, 1)
  await together(fine, 1)
  t.check(said(`${hasty.codes[0]} ${fine.texts[0]}`, hasty.ended(HTTP_E_TOTAL_TIMEOUT) === 1 && fine.conns[0] === first), "a fetch whose own deadline is short leaves the connection to the others")

  const brief: HttpOptions = trusting(pem)
  brief.readTimeoutMs = 1500
  brief.totalTimeoutMs = 900
  const gone: Batch = new Batch(`${wide}/mute/`, brief, kept)
  await together(gone, 1)
  const early: i32 = gone.ended(HTTP_E_TOTAL_TIMEOUT)
  await together(gone, 1)
  await together(fine, 1)
  t.check(said(`${early} ${gone.codes[0]} ${fine.texts[0]}`, early === 1 && gone.ended(HTTP_E_TOTAL_TIMEOUT) === 1 && fine.codes[0] === HTTP_E_NONE && fine.conns[0] !== first), "short deadlines give up a connection silent for readTimeoutMs")
};

/** Asks for the second record of `/split` once the first has been read. */
const rest = async (url: string, options: HttpOptions): Promise<i32> => {
  let text: string = "-"
  while (text === "-") {
    await sleep(200)
    text = await ask(url, options)
  }
  return 0
};

/** One record that ends an answer and holds the next one whole, read by the fetch that is then done. */
const splitting = async (t: Tally, wide: string, pem: string): Promise<void> => {
  const options: HttpOptions = trusting(pem)
  options.readTimeoutMs = 4000
  const pool: FetchPool = new FetchPool()
  await together(new Batch(`${wide}/echo/`, options, pool), 1)
  const b: Batch = new Batch(`${wide}/split/`, options, pool)
  const start: i64 = monotonicNanos()
  const [done, _] = await awaitAll(together(b, 2), rest(`${wide}/rest`, options))
  const ms: i64 = (monotonicNanos() - start) / toI64(1000000)
  const [first, second] = [b.texts[0], b.texts[1]]
  // Which of the two came first is the server's to say.
  const mine: boolean = only(first, 97) && only(second, 98)
  const whole: i32 = toI32(first.length) + toI32(second.length)
  t.check(said(`${done} answered, ${whole} bytes, ${ms} ms`, done === 2 && whole === 24365 && mine && ms < toI64(3000)), "an answer read by the fetch that leaves wakes the one it is for")
};

/** Asks for `url` on a connection of its own, once a fetch with a shorter deadline has given up. */
const later = async (url: string, options: HttpOptions): Promise<string> => {
  await sleep(600)
  const text: string = await ask(url, options)
  return text
};

/** The fetch that waits on the socket gives up, having read nothing, while another is parked. */
const abandoning = async (t: Tally, wide: string, pem: string): Promise<void> => {
  const options: HttpOptions = trusting(pem)
  options.readTimeoutMs = 4000
  const short: HttpOptions = trusting(pem)
  short.totalTimeoutMs = 200
  const pool: FetchPool = new FetchPool()
  await together(new Batch(`${wide}/echo/`, options, pool), 1)
  const reader: Batch = new Batch(`${wide}/silent/`, short, pool)
  const parked: Batch = new Batch(`${wide}/hold-2/`, options, pool)
  reader.clear(1)
  parked.clear(1)
  const start: i64 = monotonicNanos()
  const [_a, _b, _c] = await awaitAll(one(reader, 0), one(parked, 0), later(`${wide}/hold-2/1`, options))
  const ms: i64 = (monotonicNanos() - start) / toI64(1000000)
  t.check(said(`${reader.codes[0]} ${parked.codes[0]} ${parked.texts[0]}, ${ms} ms`, reader.codes[0] === HTTP_E_TOTAL_TIMEOUT && parked.codes[0] === HTTP_E_NONE && ms < toI64(3000)), "a fetch that gives up its wait on the socket hands it to one that is parked")
};

const bodies = async (t: Tally, wide: string, options: HttpOptions): Promise<void> => {
  const b: Batch = new Batch(`${wide}/big-1000000/`, options, new FetchPool())
  const done: i32 = await together(b, 8)
  let whole: i32 = 0
  for (let k: i32 = 0; k < 8; k += 1) {
    const text: string = b.texts[k]
    let right: i32 = 0
    for (let i: i32 = 0; i < toI32(text.length); i += 1) {
      right += text.charCodeAt(i) === 33 + (i + k) % 89 ? 1 : 0
    }
    whole += right === 1000000 && toI32(text.length) === 1000000 ? 1 : 0
  }
  t.check(done === 8 && whole === 8 && b.links() === 1, "8 bodies of 1 MB, no two alike, arrive whole over one connection")

  const up: Batch = new Batch(`${wide}/echo/`, options, new FetchPool())
  const sent: u8[] = []
  let sum: i32 = 0
  for (let i: i32 = 0; i < 300000; i += 1) {
    sent.push(toU8(i % 251))
    sum = (sum + (i % 251)) % 1000003
  }
  up.method = "POST"
  up.body = sent
  const echoed: i32 = await together(up, 8)
  let right: i32 = 0
  for (let i: i32 = 0; i < 8; i += 1) {
    right += up.texts[i] === `POST /echo/${i} 300000 bytes sum ${sum}` ? 1 : 0
  }
  t.check(echoed === 8 && right === 8 && up.links() === 1, "8 POST bodies of 300 kB arrive whole over one connection")
};

const client = async (widePort: i32, narrowPort: i32, singlePort: i32, roomyPort: i32, pem: string, otherPem: string): Promise<i32> => {
  const t: Tally = new Tally()
  const wide: string = `https://127.0.0.1:${widePort}`
  const narrow: string = `https://127.0.0.1:${narrowPort}`
  const options: HttpOptions = trusting(pem)
  await sharing(t, wide, narrow, options)
  await parking(t, narrow, options)
  await opening(t, wide, options)
  await ask(`${wide}/log`, options)
  await ask(`${wide}/stats`, options)
  await leaving(t, wide, options)
  await refusing(t, wide, options)
  await failing(t, wide, "/drop-6/", "GET", options)
  await failing(t, wide, "/drop-6/", "POST", options)
  await failing(t, wide, "/broken/", "GET", options)
  await failing(t, wide, "/broken/", "POST", options)
  await keys(t, widePort, narrow, pem, otherPem)
  await unkept(t, wide, options)
  await stalling(t, wide, pem)
  await splitting(t, wide, pem)
  await abandoning(t, wide, pem)
  await edges(t, wide, narrow, `https://127.0.0.1:${singlePort}`, `https://127.0.0.1:${roomyPort}`, pem)
  options.totalTimeoutMs = 60000
  await bodies(t, wide, options)
  console.log(`${t.passed} checks passed, ${t.failed} failed`)
  return t.failed === 0 ? 0 : 1
};

export const main = async (): Promise<i32> => {
  if (process.argv.length > 7 && process.argv[1] === "client") {
    const code: i32 = await client(parsePort(process.argv[2]), parsePort(process.argv[3]), parsePort(process.argv[4]), parsePort(process.argv[5]), process.argv[6], process.argv[7])
    return code
  }
  const self: string = selfPath()
  const pem: string = `${self}.roots.pem`
  const otherPem: string = `${self}.more-roots.pem`
  writeFileSync(pem, trustedRootPem).expect("the roots file is written")
  writeFileSync(otherPem, trustedRootPem + strangerRootPem).expect("the roots file is written")
  const servers: PoolServers = new PoolServers()
  const proxy: string = `http://127.0.0.1:${servers.proxyPort}`
  const pid: i32 = spawnProcess([
    "/usr/bin/env", `https_proxy=${proxy}`, "no_proxy=127.0.0.1",
    self, "client", `${servers.sites[0].port}`, `${servers.sites[1].port}`, `${servers.sites[2].port}`, `${servers.sites[3].port}`, pem, otherPem,
  ])
  return servers.serve(pid)
};
