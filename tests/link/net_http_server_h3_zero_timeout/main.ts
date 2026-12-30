// An HTTP/3 listener under an `idleTimeout` of 0 is refused when it is set up,
// before any peer's Initial reaches a slot: `openHttp3Server` answers the
// timeout as an `Err` and `whyRefused` gives its message, as it does for a slot
// count of 0 (`net_http_server_h3_slots`).
import { bare } from "../net_http_server/taken"
import { HttpServerLimits } from "nish/net/http-server"
import { udpBind } from "nish:net"
import { QUIC_LISTENER_ENTROPY_SIZE } from "nish/net/quic-listener"
import { h3Config, H3Limits, h3QuicConfig } from "../net_http3/peer"

export const main = (): i32 => {
  const h = bare(new HttpServerLimits())
  const entropy: u8[] = new Array<u8>(QUIC_LISTENER_ENTROPY_SIZE)
  const config = h3Config()
  config.idleTimeout = 0
  console.log(`listening ${h.listenHttp3(udpBind("127.0.0.1", 0, 0), h3QuicConfig(new H3Limits()), config, 4, entropy)}: ${h.whyRefused()}`)
  return 0
}
