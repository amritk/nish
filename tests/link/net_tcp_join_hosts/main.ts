// Which hosts join small writes. Only Linux gives a socket an identity the
// runtime can check a mark against, so everywhere else no socket is ever
// joinable: both options refuse, and the connection is left as it was. This
// case runs on CI's macOS job, and `tcp_hold` covers what Linux does.
import { NET_TCP_HOLD, NET_TCP_JOINABLE, netClose, netSetOption, tcpListen } from "nish:net"
import { platform } from "nish:process"
import { Checks, nodelay } from "../tcp_hold/checks"

const EINVAL: i32 = -22
const EOPNOTSUPP: i32 = -95

export const main = (): i32 => {
  const c: Checks = new Checks()
  const joined: i32 = platform === "linux" ? 0 : EOPNOTSUPP
  const listener: i32 = tcpListen("127.0.0.1", 0, 16)
  const from: i32 = c.dial(listener)
  const conn: i32 = c.take(listener)
  const before: i32 = nodelay(conn)
  c.same("the connection is open", before < 0 ? 0 : 1, 1)
  c.same("a hold is refused off Linux", netSetOption(conn, NET_TCP_HOLD, 1), joined)
  c.same("ending it is too", netSetOption(conn, NET_TCP_HOLD, 0), joined)
  c.same("a refusal changes nothing", nodelay(conn), platform === "linux" ? 1 : before)
  c.same("marking the listener is refused off Linux", netSetOption(listener, NET_TCP_JOINABLE, 1), joined)
  c.same("the next connection is as the mark says", c.holdNext(listener), joined)
  c.same("hold 2 is no value anywhere", netSetOption(conn, NET_TCP_HOLD, 2), EINVAL)
  c.same("nor is joinable 2", netSetOption(listener, NET_TCP_JOINABLE, 2), EINVAL)
  netClose(conn)
  netClose(from)
  netClose(listener)
  return c.failed
}
