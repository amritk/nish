// A limit outside its range is the program's bug: `whyRefused` names the limit,
// its value and the range, and the server takes no listener, watches nothing and
// hands over no request.
import { bare } from "../net_http_server/taken"
import { HANDLER_REFUSED } from "nish/net/handler"
import { HttpServerLimits } from "nish/net/http-server"
import { Http1Config } from "nish/net/http1-server"
import { tcpListen } from "nish:net"

export const main = (): i32 => {
  const limits = new HttpServerLimits()
  limits.requests = 0
  const h = bare(limits)
  console.log(h.whyRefused())
  const fd: i32 = tcpListen("127.0.0.1", 0, 8)
  console.log(`listening ${h.listenHttp1(fd, new Http1Config(), 4)}, watching ${h.watch(fd, 0)}`)
  console.log(`wait refused ${h.wait(0) === HANDLER_REFUSED}, none taken: ${h.take() === null}`)
  console.log(h.whyRefused())
  return 0
}
