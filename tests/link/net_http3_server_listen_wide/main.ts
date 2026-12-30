// `HttpServer.listenHttp3` opens its listener with `openHttp3Server` and
// answers `false` for a slot count or timeout it refuses. `whyRefused` gives
// the reason with an `HttpServer.listenHttp3:` prefix, here for a listener of
// 65537 slots, one past the most.
import { bare } from "../net_http_server/taken"
import { HttpServerLimits } from "nish/net/http-server"
import { udpBind } from "nish:net"
import { QUIC_LISTENER_ENTROPY_SIZE } from "nish/net/quic-listener"
import { h3Config, H3Limits, h3QuicConfig } from "../net_http3/peer"

export const main = (): i32 => {
  const h = bare(new HttpServerLimits())
  const entropy: u8[] = new Array<u8>(QUIC_LISTENER_ENTROPY_SIZE)
  const opened = h.listenHttp3(udpBind("127.0.0.1", 0, 0), h3QuicConfig(new H3Limits()), h3Config(), 65537, entropy)
  console.log(`listening ${opened}: ${h.whyRefused()}`)
  return 0
}
