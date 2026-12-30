// An HTTP/1.1 head the configuration admits past `limits.maxHead` is refused:
// the head is copied into a request of that size.
import { bare } from "../net_http_server/taken"
import { HttpServerLimits } from "nish/net/http-server"
import { Http1Config } from "nish/net/http1-server"
import { tcpListen } from "nish:net"

export const main = (): i32 => {
  const limits = new HttpServerLimits()
  limits.maxHead = 256
  const h = bare(limits)
  console.log(`listening ${h.listenHttp1(tcpListen("127.0.0.1", 0, 8), new Http1Config(), 4)}: ${h.whyRefused()}`)
  return 0
}
