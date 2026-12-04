// `HttpServer.listenHttp3` opens its listener with `openHttp3Server` and
// answers the `Err` with its own setup panic, so a slot count or timeout the
// `Http3Server` constructor refuses never reaches the constructor's guard. A
// listener of 65537 slots, one past the most, panics on stderr with
//
//     HttpServer.listenHttp3: Http3Server: 65537 slots, outside 1 to 65536
//
// and exits 1. Without the `openHttp3Server` check the constructor's own
// panic, with no `HttpServer.listenHttp3:` prefix, would answer instead:
// `expected.stderr` pins the prefix.
import { bare } from "../net_http_server/taken"
import { HttpServerLimits } from "nish/net/http-server"
import { udpBind } from "nish:net"
import { QUIC_LISTENER_ENTROPY_SIZE } from "nish/net/quic-listener"
import { h3Config, H3Limits, h3QuicConfig } from "../net_http3/peer"

export const main = (): i32 => {
  const h = bare(new HttpServerLimits())
  const entropy: u8[] = new Array<u8>(QUIC_LISTENER_ENTROPY_SIZE)
  h.listenHttp3(udpBind("127.0.0.1", 0, 0), h3QuicConfig(new H3Limits()), h3Config(), 65537, entropy)
  console.log("FAIL  the call returned")
  return 0
}
