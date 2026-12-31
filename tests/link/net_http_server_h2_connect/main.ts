// Extended CONNECT is not served: a configuration that offers it is refused
// rather than advertise what every request would be refused.
import { bare } from "../net_http_server/taken"
import { HttpServerLimits } from "nish/net/http-server"
import { Http2Config } from "nish/net/http2"
import { H2_ALPN } from "nish/net/http2-tls"
import { tcpListen } from "nish:net"
import { tcpConfig } from "../net_tls_common/server"

export const main = (): i32 => {
  const h = bare(new HttpServerLimits())
  const config = new Http2Config()
  config.enableConnectProtocol = true
  console.log(`listening ${h.listenHttp2Tls(tcpListen("127.0.0.1", 0, 8), tcpConfig([H2_ALPN]), config, 4)}: ${h.whyRefused()}`)
  return 0
}
