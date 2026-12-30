// Trailers before `start` are refused: there is no head for them to follow.
// The request is still there to answer.
import { HANDLER_REFUSED, HANDLER_SENT } from "nish/net/handler"
import { ascii } from "../net_tls_record_common/bytes"
import { TakenH2c } from "../net_http_server/taken-h2c"

export const main = (): i32 => {
  const t = new TakenH2c("/")
  console.log(`refused ${t.h.trailers(t.req, [ascii("grpc-status")], [ascii("0")]) === HANDLER_REFUSED}: ${t.h.whyRefused()}`)
  console.log(`then answered: ${t.h.empty(t.req, 204) === HANDLER_SENT}`)
  return 0
}
