// Trailers before the declared body is written are refused, as `end` is, and
// the response stays open for the bytes still missing.
import { HANDLER_REFUSED, HANDLER_SENT } from "nish/net/handler"
import { ascii } from "../net_tls_record_common/bytes"
import { TakenH2c } from "../net_http_server/taken-h2c"

export const main = (): i32 => {
  const t = new TakenH2c("/")
  const none: u8[][] = []
  t.h.start(t.req, 200, none, none, 3)
  console.log(`refused ${t.h.trailers(t.req, [ascii("grpc-status")], [ascii("0")]) === HANDLER_REFUSED}: ${t.h.whyRefused()}`)
  t.h.write(t.req, ascii("abc"), 0, 3)
  console.log(`then ended: ${t.h.trailers(t.req, [ascii("grpc-status")], [ascii("0")]) === HANDLER_SENT}`)
  return 0
}
