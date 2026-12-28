// Trailers after an HTTP/2 head that declared a body length of 0, which ended
// the stream, are left out and answer HANDLER_REFUSED. The handler echoes, so
// the client chose that 0 by sending no body, and the call may not end the
// program. docs/security/http-server.md, HTTPSRV-44.
import { HANDLER_REFUSED } from "nish/net/handler"
import { ascii, ZERO } from "../net_tls_record_common/bytes"
import { TakenH2c } from "../net_http_server/taken-h2c"

export const main = (): i32 => {
  const t = new TakenH2c("/")
  const none: u8[][] = []
  t.h.start(t.req, 200, none, none, t.req.bodyLength)
  t.h.write(t.req, t.req.body, ZERO, t.req.bodyLength)
  console.log(`refused: ${t.h.trailers(t.req, [ascii("grpc-status")], [ascii("0")]) === HANDLER_REFUSED}`)
  console.log(t.h.whyRefused())
  return 0
}
