// `sendJson` with no value begun by `json()` is refused rather than send what
// the writer last held, and the request is still there to answer.
import { HANDLER_REFUSED, HANDLER_SENT } from "nish/net/handler"
import { Taken } from "../net_http_server/taken"

export const main = (): i32 => {
  const t = new Taken("/")
  console.log(`refused ${t.h.sendJson(t.req, 200) === HANDLER_REFUSED}: ${t.h.whyRefused()}`)
  console.log(`then answered: ${t.h.empty(t.req, 204) === HANDLER_SENT}`)
  return 0
}
