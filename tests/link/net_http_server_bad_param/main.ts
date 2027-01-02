// Reading a route parameter the route does not have answers it, never past
// the parameters `Router.match` gave: `Err` from the `try` reads, -1, false
// or `HANDLER_ABSENT` from the rest. Each line fails if `paramAt`'s bound on
// `k` is removed.
import { HANDLER_ABSENT } from "nish/net/handler"
import { Taken } from "../net_http_server/taken"

export const main = (): i32 => {
  const t = new Taken("/")
  const start: Result<i32, string> = t.req.tryParamStart(0)
  console.log(start.isErr() ? `start Err: ${start.error}` : "FAIL  start Ok")
  const end: Result<i32, string> = t.req.tryParamEnd(-1)
  console.log(end.isErr() ? `end Err: ${end.error}` : "FAIL  end Ok")
  console.log(`start and end: ${t.req.paramStart(0)} ${t.req.paramEnd(0)}, and at -1: ${t.req.paramStart(-1)} ${t.req.paramEnd(-1)}`)
  console.log(`decimal: ${t.req.paramDecimal(0)}`)
  console.log(`is: ${t.req.paramIs(0, "")}`)
  const out: u8[] = new Array<u8>(8)
  console.log(`param absent: ${t.req.param(0, out) === HANDLER_ABSENT}`)
  return 0
}
