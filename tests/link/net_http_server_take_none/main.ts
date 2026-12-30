// `take` with no request ready is null: `ready` says when one is.
import { bare } from "../net_http_server/taken"
import { HttpServerLimits } from "nish/net/http-server"

export const main = (): i32 => {
  const h = bare(new HttpServerLimits())
  console.log(`ready ${h.ready()}, none taken: ${h.take() === null}, ${h.whyRefused()}`)
  return 0
}
