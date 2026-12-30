// A watched id outside 0 to 15 is refused, because `fired` could never report
// it. The last one of the range is watched.
import { bare } from "../net_http_server/taken"
import { HttpServerLimits } from "nish/net/http-server"
import { tcpListen } from "nish:net"

export const main = (): i32 => {
  const h = bare(new HttpServerLimits())
  const fd: i32 = tcpListen("127.0.0.1", 0, 8)
  console.log(`watching ${h.watch(fd, 16)}: ${h.whyRefused()}`)
  console.log(`watching ${h.watch(fd, -1)}: ${h.whyRefused()}`)
  console.log(`watching ${h.watch(fd, 15)}`)
  return 0
}
