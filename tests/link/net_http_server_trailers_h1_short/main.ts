// Trailers on HTTP/1.1 before the declared body is written are refused, as they
// are on HTTP/2: the length is the program's own count, not the client's.
import { HANDLER_REFUSED, HANDLER_SENT } from "nish/net/handler"
import { ascii } from "../net_tls_record_common/bytes"
import { Taken } from "../net_http_server/taken"

export const main = (): i32 => {
  const t = new Taken("/")
  const none: u8[][] = []
  t.h.start(t.req, 200, none, none, 3)
  console.log(`refused ${t.h.trailers(t.req, [ascii("grpc-status")], [ascii("0")]) === HANDLER_REFUSED}: ${t.h.whyRefused()}`)
  t.h.write(t.req, ascii("abc"), 0, 3)
  console.log(`then ended: ${t.h.end(t.req) === HANDLER_SENT}`)
  return 0
}
