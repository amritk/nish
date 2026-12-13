// What an HTTP/1.1 listener that takes h2c peers by their preface costs
// before any peer sends one: no HTTP/2 stream table and no preface buffer,
// so its resident set is within `BAND` of the same listener's without h2c.
// A table per slot made up front, `perOf` (100 entries) of a stream and a
// request each, is 800 bytes a slot, 50 MiB at `SLOTS`; a 24-byte preface
// buffer per slot made up front is about 5 MiB. The resident set is Linux's
// VmRSS: elsewhere both sides read 0, the comparison holds trivially, and
// the case says on stderr that it skipped (its stdout stays the same on
// every platform, as `net_serve_rss_flat`'s does).
import { HttpServer, HttpServerLimits } from "nish/net/http-server"
import { Http1Config } from "nish/net/http1-server"
import { Http2Config } from "nish/net/http2"
import { tcpListen } from "nish:net"
import { platform } from "nish:process"
import { bare } from "../net_http_server/taken"
import { rssKib } from "../net_http_server_h2c_lazy_mixed/peers"

const SLOTS: i32 = 65536
/** How much more the h2c listener may hold than the plain one, in KiB: 4 MiB, under either up-front cost. */
const BAND: i64 = 4096

/** A server whose HTTP/1.1 listener has `SLOTS` slots, taking h2c peers when `h2c`. */
const listen = (h2c: boolean): HttpServer => {
  const h: HttpServer = bare(new HttpServerLimits())
  const fd: i32 = tcpListen("127.0.0.1", 0, 8)
  if (h2c) {
    h.listenHttp1(fd, new Http1Config(), SLOTS, new Http2Config())
  } else {
    h.listenHttp1(fd, new Http1Config(), SLOTS)
  }
  return h
}

export const main = (): i32 => {
  const before: i64 = rssKib()
  const plain: HttpServer = listen(false)
  const mid: i64 = rssKib()
  const clear: HttpServer = listen(true)
  const after: i64 = rssKib()
  const plainCost: i64 = mid - before
  const clearCost: i64 = after - mid
  if (platform !== "linux") {
    console.error(`resident set: skipped, not measured on ${platform} (no VmRSS)`)
  } else {
    console.error(`plain ${plainCost} KiB, h2c by preface ${clearCost} KiB`)
  }
  console.log(`read: ${before >= 0 && mid >= 0 && after >= 0}`)
  console.log(`h2c by preface within ${BAND} KiB of none at ${SLOTS} slots: ${clearCost - plainCost <= BAND}`)
  console.log(`both listening: ${plain.ready() === false && clear.ready() === false}`)
  return 0
}
