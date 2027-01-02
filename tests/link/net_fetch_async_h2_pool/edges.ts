// The ends of a shared connection's life, seen by the fetches that wait for
// it: the one that holds the reading leaves, the connection is replaced while
// they are in line, the pool is closed, the server dies without a word.
import { awaitAll, cancelAfter, sleep, spawn, taskId } from "nish:async"
import { netClose, netLocalPort, tcpListen } from "nish:net"
import { monotonicNanos } from "nish:process"
import { FetchPool, HTTP_E_CANCELLED, HTTP_E_NONE, HTTP_E_POOL_FULL, HTTP_E_READ_TIMEOUT, HTTP_E_TOTAL_TIMEOUT, HttpOptions } from "nish/net/fetch"
import { trusting } from "../net_http_fetch_tls/client"
import { Tally } from "../net_http_fetch_tls/servers"
import { Batch, arrived, ask, descriptors, one, said, small, timesIn, together } from "./batch"

/** Fetches `from` to `from + 4` of `b`, one after another. */
const five = async (b: Batch, from: i32): Promise<i32> => {
  let n: i32 = 0
  for (let i: i32 = 0; i < 5; i += 1) {
    const v: i32 = await one(b, from + i)
    n += v
  }
  return n
};

/** A cap of one stream: every fetch but one is in line, and each that ends hands the reading on. */
const lanes = async (t: Tally, single: string, pem: string): Promise<void> => {
  const options: HttpOptions = trusting(pem)
  options.readTimeoutMs = 3000
  for (let round: i32 = 0; round < 3; round += 1) {
    const b: Batch = new Batch(`${single}/echo/`, options, new FetchPool())
    b.clear(40)
    const [p, q, r, s, u, v, w, x] = await awaitAll(
      five(b, 0), five(b, 5), five(b, 10), five(b, 15), five(b, 20), five(b, 25), five(b, 30), five(b, 35),
    )
    const done: i32 = p + q + r + s + u + v + w + x
    t.check(said(`${done} answered, by ${b.links()}`, done === 40 && b.links() === 1), `8 lanes of 5 fetches over one stream, round ${round}: all are answered, by one connection`)
  }
};

/** Asks for `url` after `ms`. */
const after = async (ms: i32, url: string, options: HttpOptions): Promise<i32> => {
  await sleep(ms)
  await ask(url, options)
  return 0
};

/** Closes `pool` after `ms`, then has the server answer what it holds. */
const closing = async (ms: i32, pool: FetchPool, url: string, options: HttpOptions): Promise<i32> => {
  await sleep(ms)
  pool.close()
  await ask(url, options)
  return 0
};

const replaced = async (t: Tally, narrow: string, pem: string): Promise<void> => {
  const plain: HttpOptions = trusting(pem)
  const options: HttpOptions = trusting(pem)
  options.connectTimeoutMs = 1500
  const pool: FetchPool = new FetchPool()
  await together(new Batch(`${narrow}/echo/`, options, pool), 1)
  const b: Batch = new Batch(`${narrow}/stay/`, options, pool)
  const [done, _a] = await awaitAll(together(b, 8), after(2000, `${narrow}/goaway-4`, plain))
  t.check(said(`${done} answered, by ${b.links()}: ${b.texts[7]}`, done === 8 && b.links() === 2), "fetches in line for longer than connectTimeoutMs are answered when a GOAWAY replaces the connection")

  await ask(`${narrow}/keep`, plain)
  const shut: FetchPool = new FetchPool()
  await together(new Batch(`${narrow}/echo/`, options, shut), 1)
  const c: Batch = new Batch(`${narrow}/stay/`, options, shut)
  const [kept, _b] = await awaitAll(together(c, 8), closing(2000, shut, `${narrow}/free`, plain))
  t.check(said(`${kept} answered, by ${c.links()}: ${c.texts[7]}`, kept === 8 && c.links() === 2), "and when close() lets go of it")

  await ask(`${narrow}/keep`, plain)
  await ask(`${narrow}/log`, plain)
  const full: FetchPool = new FetchPool()
  full.maxParked = 4
  await together(new Batch(`${narrow}/echo/`, plain, full), 1)
  const d: Batch = new Batch(`${narrow}/stay/`, plain, full)
  d.method = "POST"
  d.body = small()
  const [all, _c] = await awaitAll(together(d, 8), after(300, `${narrow}/goaway-0`, plain))
  const log: string = await ask(`${narrow}/log`, plain)
  t.check(said(`${all} answered, ${d.ended(HTTP_E_POOL_FULL)} refused`, all === 8 && d.links() === 1), "with the line full, a GOAWAY that processed nothing has all 8 answered, none HTTP_E_POOL_FULL")
  t.check(arrived(log, d, "/stay/", 8, 4), "and only the 4 it left were sent again")

  // Two of the four were processed: when the connection dies, nobody knows how far they got.
  await ask(`${narrow}/keep`, plain)
  const e: Batch = new Batch(`${narrow}/stay/`, plain, new FetchPool())
  await together(new Batch(`${narrow}/echo/`, plain, e.pool), 1)
  await ask(`${narrow}/log`, plain)
  const [some, _d] = await awaitAll(together(e, 4), after(300, `${narrow}/quit-2`, plain))
  const sent: string = await ask(`${narrow}/log`, plain)
  t.check(said(`${some} answered`, some === 2), "a connection that dies after its GOAWAY fails the 2 requests it had processed")
  t.check(arrived(sent, e, "/stay/", 4, 2), "and only the other 2 were sent again")
  await ask(`${narrow}/keep`, plain)
};

/** Closes `pool` while another task connects for it, then makes the one fetch of `b`. */
const meanwhile = async (pool: FetchPool, b: Batch): Promise<i32> => {
  await sleep(0)
  pool.close()
  const v: i32 = await one(b, 0)
  return v
};

const closed = async (t: Tally, wide: string, options: HttpOptions): Promise<void> => {
  const before: i32 = descriptors()
  const pool: FetchPool = new FetchPool()
  const early: Batch = new Batch(`${wide}/echo/`, options, pool)
  const late: Batch = new Batch(`${wide}/echo/`, options, pool)
  early.clear(1)
  late.clear(1)
  const [a, b] = await awaitAll(one(early, 0), meanwhile(pool, late))
  t.check(said(`${early.conns[0]} and ${late.conns[0]}`, a === 1 && b === 1 && early.conns[0] !== late.conns[0]), "close() lets go of a connection that is still being opened")
  t.check(pool.idle() === 1, "only the one opened since is idle in the pool")
  pool.close()
  const left: i32 = descriptors()
  t.check(said(`${before} descriptors, then ${left}`, before > 0 && before === left), "and neither leaves a descriptor open")
};

/**
 * A task cancelled 900 ms after it sent a request nobody answers. Only a
 * spawned task can be cancelled, and it shares no pool, so it has its
 * own. `out` gets the code, and how many connections were idle before and after.
 */
const cut = async (out: i32[], wide: string, pem: string): Promise<void> => {
  const options: HttpOptions = trusting(pem)
  options.readTimeoutMs = 0
  options.totalTimeoutMs = 1200
  const pool: FetchPool = new FetchPool()
  await together(new Batch(`${wide}/echo/`, trusting(pem), pool), 1)
  out[1] = pool.idle()
  const mute: Batch = new Batch(`${wide}/mute/`, options, pool)
  cancelAfter(taskId(), 900)
  await together(mute, 1)
  out[0] = mute.codes[0]
  out[2] = pool.idle()
};

/** A server that died without a word, and fetches that set no `readTimeoutMs`. */
const dead = async (t: Tally, wide: string, pem: string): Promise<void> => {
  const options: HttpOptions = trusting(pem)
  options.readTimeoutMs = 0
  options.totalTimeoutMs = 600
  const pool: FetchPool = new FetchPool()
  const fine: Batch = new Batch(`${wide}/echo/`, trusting(pem), pool)
  await together(fine, 1)
  const first: string = fine.conns[0]
  const mute: Batch = new Batch(`${wide}/mute/`, options, pool)
  await together(mute, 1)
  await together(fine, 1)
  t.check(said(`${mute.codes[0]} ${fine.texts[0]}`, mute.codes[0] === HTTP_E_TOTAL_TIMEOUT && fine.codes[0] === HTTP_E_NONE && fine.conns[0] !== first), "with only totalTimeoutMs, a connection that went silent takes no further fetch")

  const seen: i32[] = [-1, -1, -1]
  spawn(cut(seen, wide, pem))
  for (let i: i32 = 0; i < 200 && seen[2] < 0; i += 1) {
    await sleep(50)
  }
  t.check(said(`${seen[0]}, ${seen[1]} idle, then ${seen[2]}`, seen[0] === HTTP_E_CANCELLED && seen[1] === 1 && seen[2] === 0), "nor when the fetch it left unanswered was cancelled")
};

/** Changes `options` after `ms`, then has the server send its GOAWAY. */
const meddle = async (ms: i32, options: HttpOptions, url: string, plain: HttpOptions): Promise<i32> => {
  await sleep(ms)
  options.rootsPemPath = "/nonexistent/roots.pem"
  await ask(url, plain)
  return 0
};

const snapshot = async (t: Tally, narrow: string, pem: string): Promise<void> => {
  const plain: HttpOptions = trusting(pem)
  const options: HttpOptions = trusting(pem)
  const pool: FetchPool = new FetchPool()
  await together(new Batch(`${narrow}/echo/`, plain, pool), 1)
  const b: Batch = new Batch(`${narrow}/stay/`, options, pool)
  const [done, _] = await awaitAll(together(b, 6), meddle(300, options, `${narrow}/goaway-0`, plain))
  t.check(said(`${done} answered: ${b.texts[5]}`, done === 6), "options changed while a fetch waits do not reach the connection it opens")
  await ask(`${narrow}/keep`, plain)
};

/** Makes the fetch of `b`, then blocks the whole process for `ms`. */
const blocking = async (b: Batch, ms: i32): Promise<i32> => {
  const v: i32 = await one(b, 0)
  const until: i64 = monotonicNanos() + toI64(ms) * toI64(1000000)
  while (monotonicNanos() < until) {}
  return v
};

/**
 * One stream, and two fetches in line for it, woken together when it comes
 * free. The first has fields no HEADERS block can hold, so it is refused where
 * it stands, and its task then blocks past the deadline of the second.
 */
const overdue = async (t: Tally, single: string, pem: string): Promise<void> => {
  const plain: HttpOptions = trusting(pem)
  const short: HttpOptions = trusting(pem)
  short.totalTimeoutMs = 500
  const pool: FetchPool = new FetchPool()
  await together(new Batch(`${single}/echo/`, plain, pool), 1)
  await ask(`${single}/log`, plain)
  const held: Batch = new Batch(`${single}/stay/`, plain, pool)
  let long: string = "0123456789abcdef"
  while (toI32(long.length) < 300000) {
    long = `${long}${long}`
  }
  const large: Batch = new Batch(`${single}/${long}`, plain, pool)
  const queued: Batch = new Batch(`${single}/queued/`, short, pool)
  queued.method = "POST"
  queued.body = small()
  held.clear(1)
  large.clear(1)
  queued.clear(1)
  const [_a, _b, _c, _d] = await awaitAll(one(held, 0), blocking(large, 900), one(queued, 0), ask(`${single}/free-100`, plain))
  const log: string = await ask(`${single}/log`, plain)
  t.check(said(`${large.codes[0]} ${queued.codes[0]}, ${log}`, held.codes[0] === HTTP_E_NONE && large.codes[0] !== HTTP_E_NONE && queued.codes[0] === HTTP_E_TOTAL_TIMEOUT && timesIn(log, "POST /queued/0") === 0), "a request whose turn comes after its totalTimeoutMs is not sent")
  await ask(`${single}/keep`, plain)
};

/** Fetches in line behind ones that cannot open the connection: the port takes connections and says nothing. */
const unopened = async (t: Tally, pem: string): Promise<void> => {
  const silent: i32 = tcpListen("127.0.0.1", 0, 16)
  const options: HttpOptions = trusting(pem)
  // The first gives up after 1000 ms and the second tries until 2000, so the
  // time of the two still in line, 1600, ends well after the one and before the other.
  options.connectTimeoutMs = 1600
  options.readTimeoutMs = 1000
  const b: Batch = new Batch(`https://127.0.0.1:${netLocalPort(silent)}/`, options, new FetchPool())
  await together(b, 4)
  let told: i32 = 0
  for (const text of b.texts) {
    told += text !== "" && text === b.texts[0] ? 1 : 0
  }
  t.check(said(b.texts.join(" | "), told === 4), "a fetch in line for a connection nobody could open says what stopped the one that tried")
  netClose(silent)
};

/** A server that allows no stream and sends PINGs says nothing to a fetch in line. */
const barred = async (t: Tally, wide: string, pem: string): Promise<void> => {
  const options: HttpOptions = trusting(pem)
  options.readTimeoutMs = 400
  options.totalTimeoutMs = 5000
  const pool: FetchPool = new FetchPool()
  await together(new Batch(`${wide}/none/`, trusting(pem), pool), 1)
  await sleep(500)
  const b: Batch = new Batch(`${wide}/echo/`, options, pool)
  await together(b, 1)
  t.check(said(`${b.codes[0]} ${b.texts[0]}`, b.codes[0] === HTTP_E_READ_TIMEOUT), "with no stream allowed, readTimeoutMs ends the wait of a fetch in line though PINGs arrive")
};

/**
 * The fetch that waits for room to write is stopped while the server reads
 * nothing: what another has yet to send goes once the server reads again,
 * though the server says nothing that would wake it. The first to start is the
 * one waiting for room, and the server stops at the second's request.
 */
const unsent = async (t: Tally, roomy: string, pem: string): Promise<void> => {
  const options: HttpOptions = trusting(pem)
  options.readTimeoutMs = 8000
  options.totalTimeoutMs = 60000
  const hurried: HttpOptions = trusting(pem)
  hurried.totalTimeoutMs = 1000
  const pool: FetchPool = new FetchPool()
  await together(new Batch(`${roomy}/echo/`, options, pool), 1)
  const body: u8[] = new Array<u8>(16777216)
  body.fill(1)
  const a: Batch = new Batch(`${roomy}/echo/`, hurried, pool)
  const b: Batch = new Batch(`${roomy}/pause-2000/`, options, pool)
  for (const batch of [a, b]) {
    batch.method = "POST"
    batch.body = body
    batch.clear(1)
  }
  const began: i64 = monotonicNanos()
  const [_a, sent] = await awaitAll(one(a, 0), one(b, 0))
  const ms: i32 = toI32((monotonicNanos() - began) / toI64(1000000))
  t.check(said(`${a.codes[0]} ${a.texts[0]}`, a.codes[0] === HTTP_E_TOTAL_TIMEOUT), "a POST whose server stops reading ends at its totalTimeoutMs")
  t.check(said(`${b.codes[0]} ${b.texts[0]} after ${ms} ms`, sent === 1 && b.links() === 1 && ms < 6000), "the POST beside it is sent whole once the server reads again")
};

/** What the environment cannot show, as a process has one `https_proxy`: the same proxy, other credentials. */
const proxies = (t: Tally, options: HttpOptions): void => {
  const pool: FetchPool = new FetchPool()
  const route: string = "https://example.com:443"
  const a = pool.origin(route, "http://ann:one@127.0.0.1:3128", options)
  const b = pool.origin(route, "http://bob:two@127.0.0.1:3128", options)
  const again = pool.origin(route, "http://ann:one@127.0.0.1:3128", options)
  let apart: boolean = false
  if (a !== null && b !== null && again !== null) {
    apart = a !== b && a === again
  }
  t.check(apart, "a proxy's credentials are part of what a connection is shared under")
}

export const edges = async (t: Tally, wide: string, narrow: string, single: string, roomy: string, pem: string): Promise<void> => {
  await lanes(t, single, pem)
  await replaced(t, narrow, pem)
  await closed(t, wide, trusting(pem))
  await dead(t, wide, pem)
  await snapshot(t, narrow, pem)
  await overdue(t, single, pem)
  await barred(t, wide, pem)
  await unopened(t, pem)
  await unsent(t, roomy, pem)
  proxies(t, trusting(pem))
};
