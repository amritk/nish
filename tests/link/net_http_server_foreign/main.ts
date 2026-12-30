// A request answered through a server other than the one it was taken from is
// refused before that server's pool or carriers are touched, and its own server
// still answers it.
import { bare, Taken } from "../net_http_server/taken"
import { HANDLER_REFUSED, HANDLER_SENT } from "nish/net/handler"
import { HttpServerLimits } from "nish/net/http-server"

export const main = (): i32 => {
  const t = new Taken("/")
  const other = bare(new HttpServerLimits())
  console.log(`refused ${other.empty(t.req, 204) === HANDLER_REFUSED}: ${other.whyRefused()}`)
  console.log(`field ${other.field(t.req, [0x78], [0x31])}, consume ${other.consume(t.req, 0)}`)
  console.log(`hung up ${other.hungUp(t.req)} there, ${t.h.hungUp(t.req)} at its own server`)
  console.log(`then answered: ${t.h.empty(t.req, 204) === HANDLER_SENT}`)
  return 0
}
