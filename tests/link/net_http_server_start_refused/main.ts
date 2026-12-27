// A field the HTTP/1.1 carrier refuses answers `HANDLER_REFUSED`, not a panic:
// here a name that is not a token. `write` and `end` are then safe to call.
import { HANDLER_REFUSED } from "nish/net/handler"
import { Taken } from "../net_http_server/taken"
import { ascii, ZERO } from "../net_tls_record_common/bytes"

export const main = (): i32 => {
  const t = new Taken("/")
  const names: u8[][] = [ascii("bad name")]
  const values: u8[][] = [ascii("x")]
  const body: u8[] = ascii("body")
  console.log(`refused: ${t.h.start(t.req, 200, names, values, toI32(body.length)) === HANDLER_REFUSED}`)
  t.h.write(t.req, body, ZERO, toI32(body.length))
  t.h.end(t.req)
  console.log(t.h.whyRefused())
  return 0
}
