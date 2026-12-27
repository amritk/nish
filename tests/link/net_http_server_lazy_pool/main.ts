// A pool that makes its requests as they are first needed still stops at
// `HttpServerLimits.requests`: of three connections with a whole request
// each, a pool of two takes two and leaves the third waiting, and answering
// one gives its request, not a third, to the connection that waited.
import { HttpServerLimits, HttpServerRequest } from "nish/net/http-server"
import { Preface } from "../net_http_server_h2c_preface/rig"
import { answer, Peer } from "../net_http_server_h2c_lazy_mixed/peers"

export const main = (): i32 => {
  const limits = new HttpServerLimits()
  limits.requests = 2
  const p = new Preface(limits, false, toI32(8))
  const buf: u8[] = new Array<u8>(4096)
  const peers: Peer[] = [new Peer(p, buf), new Peer(p, buf), new Peer(p, buf)]
  for (const c of peers) {
    c.getHttp1("/users/1")
  }
  const first: HttpServerRequest = p.take()
  const second: HttpServerRequest = p.take()
  p.turn(100)
  console.log(`a third request of a pool of two: ${p.h.ready() ? "FAIL  taken" : "waits"}`)
  console.log(`indexes ${first.index + second.index === 1 ? "0 and 1" : "FAIL  past the pool"}`)
  const freed: i32 = first.index
  console.log(`first answered: ${answer(p, first)}`)
  const third: HttpServerRequest = p.take()
  console.log(`the third is served in the freed request: ${third.index === freed}`)
  console.log(`both answered: ${answer(p, second) && answer(p, third)}`)
  let ok: i32 = 0
  for (const c of peers) {
    c.read(p, 12, 500)
    if (c.head === "HTTP/") {
      ok += 1
    }
  }
  console.log(`${ok} of 3 connections read their response`)
  return 0
}
