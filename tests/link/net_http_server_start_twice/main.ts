// Starting a response twice is refused: the request is not one taken and
// unanswered.
import { HANDLER_REFUSED } from "nish/net/handler"
import { Taken } from "../net_http_server/taken"

export const main = (): i32 => {
  const t = new Taken("/")
  t.h.empty(t.req, 204)
  console.log(`refused ${t.h.empty(t.req, 204) === HANDLER_REFUSED}: ${t.h.whyRefused()}`)
  return 0
}
