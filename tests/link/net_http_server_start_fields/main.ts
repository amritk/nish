// Field names and values of different counts are refused, and the request is
// still there to answer.
import { HANDLER_REFUSED, HANDLER_SENT } from "nish/net/handler"
import { Taken } from "../net_http_server/taken"
import { ascii, ZERO } from "../net_tls_record_common/bytes"

export const main = (): i32 => {
  const t = new Taken("/")
  const names: u8[][] = [ascii("x-one")]
  const values: u8[][] = []
  console.log(`refused ${t.h.start(t.req, 200, names, values, ZERO) === HANDLER_REFUSED}: ${t.h.whyRefused()}`)
  console.log(`then answered: ${t.h.empty(t.req, 204) === HANDLER_SENT}`)
  return 0
}
