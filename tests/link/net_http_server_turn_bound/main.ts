// A turn takes fewer ready connections while each brings many requests
// (`HttpServer.pace`): `PEERS` h2c clients with `STREAMS` requests each are
// all ready at once, and no turn queues more than 256 requests and the one
// connection's that crossed it. Every client is still served, and served in
// rotation: none gets a second batch before every other has had its first.
// Then the clients send one request each, and the turns take more of them
// again. Without `pace` the first check reads `PEERS` * `STREAMS`.
import { HttpServerLimits, HttpServerRequest } from "nish/net/http-server"
import { H2_FLAG_END_STREAM } from "nish/net/http2-frame"
import { getOf, Wire } from "../net_http2/peer"
import { answer, Peer } from "../net_http_server_h2c_lazy_mixed/peers"
import { Preface } from "../net_http_server_h2c_preface/rig"

const PEERS: i32 = 16
const STREAMS: i32 = 50
/** The requests past which a turn takes fewer connections. */
const BOUND: i32 = 256

/** `n` GETs of `path` on the streams from `first`, after the preface and SETTINGS when `opening`. */
const gets = (path: string, first: i32, n: i32, opening: boolean): u8[] => {
  const w = new Wire()
  if (opening) {
    w.preface()
    w.settings([], [])
  }
  for (let k: i32 = 0; k < n; k++) {
    w.headers(first + 2 * k, getOf(path), H2_FLAG_END_STREAM)
  }
  return w.take()
}

/** What `serve` saw: the requests it answered, the most one turn queued, and the turns that queued any. */
class Seen {
  answered: i32 = 0
  most: i32 = 0
  turns: i32 = 0
}

/** Turns `p` and answers all it queues, until `want` requests are answered or 5000 turns pass. `order` gets the client of each, the number in its path. */
const serve = (p: Preface, want: i32, order: i32[]): Seen => {
  const seen = new Seen()
  for (let k: i32 = 0; k < 5000 && seen.answered < want; k++) {
    const queued: i32 = p.h.wait(toI32(1))
    if (queued > seen.most) {
      seen.most = queued
    }
    if (queued > 0) {
      seen.turns += 1
    }
    while (p.h.ready()) {
      const r: HttpServerRequest | null = p.h.take()
      if (r === null) {
        break
      }
      order.push(r.paramDecimal(0))
      if (answer(p, r)) {
        seen.answered += 1
      }
    }
  }
  return seen
}

/** How many different clients the first `n` runs of one client in `order` come from. */
const firstRuns = (order: i32[], n: i32): i32 => {
  const met: i32[] = []
  let runs: i32 = 0
  let last: i32 = -1
  for (const peer of order) {
    if (peer !== last) {
      runs += 1
      last = peer
      if (runs > n) {
        break
      }
      if (met.indexOf(peer) < 0) {
        met.push(peer)
      }
    }
  }
  return toI32(met.length)
}

export const main = (): i32 => {
  const p = new Preface(new HttpServerLimits(), true, PEERS + 1)
  const buf: u8[] = new Array<u8>(65536)
  const peers: Peer[] = []
  const order: i32[] = []
  // Each connects and is served once, so that every one is open and idle before the burst.
  for (let k: i32 = 0; k < PEERS; k++) {
    const peer = new Peer(p, buf)
    peer.send(gets(`/users/${k}`, 1, 1, true))
    serve(p, 1, order)
    peers.push(peer)
  }
  for (let round: i32 = 0; round < 2; round++) {
    for (let k: i32 = 0; k < PEERS; k++) {
      peers[k].send(gets(`/users/${k}`, 3 + 2 * STREAMS * round, STREAMS, false))
    }
    const burst: i32[] = []
    const seen: Seen = serve(p, PEERS * STREAMS, burst)
    console.log(`burst ${round}: answered ${seen.answered} of ${PEERS * STREAMS}`)
    console.log(`burst ${round}: a turn within the bound: ${seen.most <= BOUND + STREAMS}`)
    console.log(`burst ${round}: connections in the first ${PEERS} batches: ${firstRuns(burst, PEERS)}`)
    if (seen.most > BOUND + STREAMS) {
      console.error(`a turn queued ${seen.most}`)
    }
  }
  const first: i32 = 3 + 4 * STREAMS
  let last = new Seen()
  for (let round: i32 = 0; round < 4; round++) {
    for (let k: i32 = 0; k < PEERS; k++) {
      peers[k].send(gets(`/users/${k}`, first + 2 * round, 1, false))
    }
    last = serve(p, PEERS, order)
  }
  console.log(`one request each: ${last.answered} answered in ${last.turns} turn`)
  return 0
}
