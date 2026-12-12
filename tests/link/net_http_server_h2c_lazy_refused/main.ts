// h2c peers past the listener's slots: at two slots, with the rig's own
// client holding one HTTP/1.1 slot, two h2c peers each move to the h2c
// carrier and take a stream table; a third reads its preface into the freed
// HTTP/1.1 slot and is closed with nothing sent, holding no table, since the
// carrier has no slot left for it. Once the first h2c peer closes, a fourth
// takes its slot and its table and is served, as is the second, still open.
import { HttpServerLimits, HttpServerRequest } from "nish/net/http-server"
import { H2_FLAG_END_STREAM } from "nish/net/http2-frame"
import { netClose } from "nish:net"
import { getOf, Wire } from "../net_http2/peer"
import { Preface } from "../net_http_server_h2c_preface/rig"
import { answer, h2cGet, Peer } from "../net_http_server_h2c_lazy_mixed/peers"

/** Takes one request and answers it; whether it was an h2c one, answered. */
const serve = (p: Preface): boolean => {
  const r: HttpServerRequest = p.take()
  return r.version === 2 && answer(p, r)
}

export const main = (): i32 => {
  const p = new Preface(new HttpServerLimits(), true, toI32(2))
  const buf: u8[] = new Array<u8>(4096)
  const opening: u8[] = h2cGet("/users/1")
  const a = new Peer(p, buf)
  a.send(opening)
  const servedA: boolean = serve(p)
  a.read(p, 9, 500)
  const b = new Peer(p, buf)
  b.send(opening)
  const servedB: boolean = serve(p)
  b.read(p, 9, 500)
  console.log(`two h2c peers served: ${servedA && servedB && a.type === 4 && b.type === 4}`)
  const c = new Peer(p, buf)
  c.send(opening)
  c.read(p, 1, 500)
  console.log(`third closed, nothing sent: ${c.ended && c.back === 0 && !p.h.ready()}`)
  netClose(a.fd)
  p.turn(5)
  const d = new Peer(p, buf)
  d.send(opening)
  const servedD: boolean = serve(p)
  d.read(p, 9, 500)
  console.log(`after the first closes, a fourth served: ${servedD && d.type === 4}`)
  const more = new Wire()
  more.headers(toI32(3), getOf("/users/2"), H2_FLAG_END_STREAM)
  b.send(more.take())
  console.log(`the second still served: ${serve(p)}`)
  return 0
}
