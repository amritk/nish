// HTTP/1.1 and h2c peers interleaved on a listener that takes h2c by its
// preface: the two h2c peers each get a stream table as their preface
// matches, the HTTP/1.1 peers none, and every request, taken in whatever
// order the server reads them and answered by path, reaches its own peer.
import { HttpServerLimits, HttpServerRequest } from "nish/net/http-server"
import { Preface } from "../net_http_server_h2c_preface/rig"
import { answer, Peer } from "./peers"

export const main = (): i32 => {
  const p = new Preface(new HttpServerLimits(), true, toI32(8))
  const buf: u8[] = new Array<u8>(4096)
  const a = new Peer(p, buf)
  const b = new Peer(p, buf)
  const c = new Peer(p, buf)
  const d = new Peer(p, buf)
  a.getHttp1("/users/1")
  b.getH2c("/users/2")
  c.getHttp1("/users/3")
  d.getH2c("/users/4")
  const versions: i32[] = [0, 0, 0, 0]
  let sent: i32 = 0
  for (let k: i32 = 0; k < 4; k++) {
    const r: HttpServerRequest = p.take()
    for (let i: i32 = 0; i < 4; i++) {
      if (r.pathIs(`/users/${i + 1}`)) {
        versions[i] = r.version
      }
    }
    if (answer(p, r)) {
      sent += 1
    }
  }
  console.log(`versions ${versions[0]} ${versions[1]} ${versions[2]} ${versions[3]}, ${sent} answered`)
  a.read(p, 12, 500)
  b.read(p, 9, 500)
  c.read(p, 12, 500)
  d.read(p, 9, 500)
  console.log(`HTTP/1.1 peers read ${a.head} and ${c.head}`)
  console.log(`h2c peers' first frames ${b.type} and ${d.type}`)
  // A second round on the same four connections: the tables are still the h2c peers' own.
  a.getHttp1("/users/5")
  c.getHttp1("/users/6")
  let again: i32 = 0
  for (let k: i32 = 0; k < 2; k++) {
    const r: HttpServerRequest = p.take()
    if (r.version === 1 && answer(p, r)) {
      again += 1
    }
  }
  console.log(`second HTTP/1.1 round: ${again} answered`)
  return 0
}
