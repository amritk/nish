// An h2c peer's stream table goes back when its connection closes, and the
// next peer takes that one: over `ROUNDS` peers in turn, each opened, served
// and closed, the server's resident set stays within `BAND` of where the warm
// rounds left it. A table kept past its close adds 800 bytes a round, about
// 3.1 MiB over `ROUNDS`, and more while the flat arrays that hold the tables
// grow. The client makes its bytes and its read buffer once (a `Wire` alone
// is 70 kB), so what a round allocates on its side is the peer and its
// socket's address, about a quarter of `BAND` over `ROUNDS`. Not
// `Arena.used()`: the flat arrays outgrow a chunk and take their own, so it
// reads whichever chunk is newest. The resident set is Linux's VmRSS:
// elsewhere it reads 0, the comparison holds trivially, and the case says on
// stderr that it skipped (its stdout stays the same on every platform).
import { HttpServerLimits, HttpServerRequest } from "nish/net/http-server"
import { netClose } from "nish:net"
import { platform } from "nish:process"
import { Preface } from "../net_http_server_h2c_preface/rig"
import { answer, h2cGet, Peer, rssKib } from "../net_http_server_h2c_lazy_mixed/peers"

const WARM: i32 = 200
const ROUNDS: i32 = 4000
/** How far the resident set may move over `ROUNDS`, in KiB. */
const BAND: i64 = 2048

/** One peer, sending `opening` and reading into `buf`: opened, a request served, closed, and the close seen by the server; whether it was answered. */
const round = (p: Preface, opening: u8[], buf: u8[]): boolean => {
  const peer = new Peer(p, buf)
  peer.send(opening)
  const r: HttpServerRequest = p.take()
  const sent: boolean = r.version === 2 && answer(p, r)
  peer.read(p, 9, 500)
  netClose(peer.fd)
  p.turn(3)
  return sent && peer.back >= 9
}

export const main = (): i32 => {
  const p = new Preface(new HttpServerLimits(), true, toI32(4))
  const opening: u8[] = h2cGet("/users/1")
  const buf: u8[] = new Array<u8>(4096)
  let answered: i32 = 0
  for (let k: i32 = 0; k < WARM; k++) {
    if (round(p, opening, buf)) {
      answered += 1
    }
  }
  const rss: i64 = rssKib()
  for (let k: i32 = 0; k < ROUNDS; k++) {
    if (round(p, opening, buf)) {
      answered += 1
    }
  }
  const grew: i64 = rssKib() - rss
  if (platform !== "linux") {
    console.error(`resident set: skipped, not measured on ${platform} (no VmRSS)`)
  }
  console.log(`every peer answered: ${answered === WARM + ROUNDS}`)
  console.log(`resident set within ${BAND} KiB over ${ROUNDS} peers: ${grew <= BAND}`)
  if (grew > BAND) {
    console.error(`resident set grew ${grew} KiB`)
  }
  return 0
}
