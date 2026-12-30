// Ending a response never started is refused, and the request is still there
// to answer.
import { HANDLER_REFUSED, HANDLER_SENT } from "nish/net/handler"
import { Taken } from "../net_http_server/taken"

export const main = (): i32 => {
  const t = new Taken("/")
  console.log(`refused ${t.h.end(t.req) === HANDLER_REFUSED}: ${t.h.whyRefused()}`)
  console.log(`then answered: ${t.h.empty(t.req, 204) === HANDLER_SENT}`)
  return 0
}
