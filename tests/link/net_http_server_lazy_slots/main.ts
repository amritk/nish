// What a server holds before any client connects does not grow with what it
// was told to expect: a listener given `SLOTS` slots, taking h2c peers, and a
// pool of `REQUESTS` requests add at most `BAND` to the resident set, because
// `h1Record`, `h2Reach` and `obtain` make a slot's bookkeeping and a request
// when one is first used. Made up front, the slots are about 140 MiB and the
// requests about 30 MiB. The resident set is Linux's VmRSS: elsewhere it
// reads 0, the comparisons hold trivially, and the case says on stderr that
// it skipped (its stdout stays the same on every platform).
import { HttpServer, HttpServerLimits } from "nish/net/http-server"
import { Http1Config } from "nish/net/http1-server"
import { Http2Config } from "nish/net/http2"
import { tcpListen } from "nish:net"
import { platform } from "nish:process"
import { bare } from "../net_http_server/taken"
import { rssKib } from "../net_http_server_h2c_lazy_mixed/peers"

const SLOTS: i32 = 1048576
const REQUESTS: i32 = 65536
/** How much either may add to the resident set, in KiB: 4 MiB. */
const BAND: i64 = 4096

/** A server with a pool of `requests` whose HTTP/1.1 listener has `slots` slots and takes h2c peers. */
const listen = (requests: i32, slots: i32): HttpServer => {
  const limits = new HttpServerLimits()
  limits.requests = requests
  const h: HttpServer = bare(limits)
  h.listenHttp1(tcpListen("127.0.0.1", 0, 8), new Http1Config(), slots, new Http2Config())
  return h
}

export const main = (): i32 => {
  const before: i64 = rssKib()
  const pool: HttpServer = listen(REQUESTS, 1)
  const mid: i64 = rssKib()
  const slots: HttpServer = listen(16, SLOTS)
  const after: i64 = rssKib()
  const poolCost: i64 = mid - before
  const slotsCost: i64 = after - mid
  if (platform !== "linux") {
    console.error(`resident set: skipped, not measured on ${platform} (no VmRSS)`)
  } else {
    console.error(`${REQUESTS} requests ${poolCost} KiB, ${SLOTS} slots ${slotsCost} KiB`)
  }
  console.log(`read: ${before >= 0 && mid >= 0 && after >= 0}`)
  console.log(`${REQUESTS} requests within ${BAND} KiB: ${poolCost <= BAND}`)
  console.log(`${SLOTS} slots within ${BAND} KiB: ${slotsCost <= BAND}`)
  console.log(`both listening: ${pool.ready() === false && slots.ready() === false}`)
  return 0
}
