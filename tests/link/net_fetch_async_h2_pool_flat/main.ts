// WP76 stage 3: thousands of fetches over pooled HTTP/2 connections leave
// `Arena.used()` where it was, one after another and eight at a time. Each
// batch makes a pool, sends 100 fetches over its one connection and closes it.
// What a pooled fetch allocates is kept until the function that made the pool
// returns, because a fetch may leave a connection in the pool, so the arena is
// read between batches: anything a fetch, a stream or a connection left
// elsewhere would show. The parent runs `net_fetch_async_h2_pool`'s site and
// re-runs itself as the client.
import { awaitAll } from "nish:async"
import { writeFileSync } from "nish:fs"
import { spawn as spawnProcess } from "nish:process"
import { FetchPool, RequestInit, fetch } from "nish/net/fetch"
import { PoolServers } from "../net_fetch_async_h2_pool/pool-site"
import { trustedRootPem } from "../net_http_fetch_tls/certs"
import { trusting } from "../net_http_fetch_tls/client"
import { parsePort, selfPath } from "../net_http_fetch_tls/servers"

const WARM: i32 = 5
const BATCHES: i32 = 40
const ALONE: i32 = 20
const ROUNDS: i32 = 10

/** 1 when a GET of `url` in `pool` is answered 200, else 0. */
const answered = async (url: string, pem: string, pool: FetchPool | null): Promise<i32> => {
  const init: RequestInit = new RequestInit()
  init.options = trusting(pem)
  init.pool = pool
  const res = await fetch(url, init)
  if (res.isErr()) {
    return 0
  }
  return res.value.status === 200 ? 1 : 0
};

/** How many of eight at once are. */
const eight = async (url: string, pem: string, pool: FetchPool): Promise<i32> => {
  const [a, b, c, d, e, f, g, h] = await awaitAll(
    answered(url, pem, pool), answered(url, pem, pool), answered(url, pem, pool), answered(url, pem, pool),
    answered(url, pem, pool), answered(url, pem, pool), answered(url, pem, pool), answered(url, pem, pool),
  )
  return a + b + c + d + e + f + g + h
};

/** How many of `ALONE` fetches one after another and `ROUNDS` rounds of eight at once, all in one pool, are. */
const batch = async (url: string, pem: string): Promise<i32> => {
  const pool: FetchPool = new FetchPool()
  let ok: i32 = 0
  for (let i: i32 = 0; i < ALONE; i += 1) {
    const n: i32 = await answered(url, pem, pool)
    ok += n
  }
  for (let i: i32 = 0; i < ROUNDS; i += 1) {
    const n: i32 = await eight(url, pem, pool)
    ok += n
  }
  pool.close()
  return ok
};

const client = async (port: i32, pem: string): Promise<i32> => {
  const url: string = `https://127.0.0.1:${port}/flat`
  let ok: i32 = 0
  let used: i64 = 0
  for (let i: i32 = 0; i < WARM + BATCHES; i += 1) {
    if (i === WARM) {
      used = Arena.used()
    }
    const n: i32 = await batch(url, pem)
    ok += n
  }
  const after: i64 = Arena.used()
  console.log(`${ok} of ${(WARM + BATCHES) * (ALONE + ROUNDS * 8)} fetches answered 200`)
  console.log(`Arena.used() flat over ${BATCHES} pools of ${ALONE + ROUNDS * 8} fetches: ${after === used}`)
  if (after !== used) {
    console.log(`  grew by ${after - used} bytes`)
  }
  const init: RequestInit = new RequestInit()
  init.options = trusting(pem)
  const stats = await fetch(`https://127.0.0.1:${port}/stats`, init)
  // The peak beside it depends on how the two processes were scheduled.
  const said: string = stats.isOk() ? stats.value.text() : stats.error.text
  const comma: i32 = said.indexOf(",")
  console.log(comma > 0 ? said.substring(0, comma) : said)
  return ok === (WARM + BATCHES) * (ALONE + ROUNDS * 8) && after === used ? 0 : 1
};

export const main = async (): Promise<i32> => {
  if (process.argv.length > 3 && process.argv[1] === "client") {
    const code: i32 = await client(parsePort(process.argv[2]), process.argv[3])
    return code
  }
  const self: string = selfPath()
  const pem: string = `${self}.roots.pem`
  if (writeFileSync(pem, trustedRootPem).isErr()) {
    return 1
  }
  const servers: PoolServers = new PoolServers()
  return servers.serve(spawnProcess([self, "client", `${servers.sites[0].port}`, pem]))
};
