// A write window outside its buffer is refused with nothing written: the
// declared length is still open for all four bytes.
import { HANDLER_REFUSED, HANDLER_SENT } from "nish/net/handler"
import { Taken } from "../net_http_server/taken"
import { ascii, ZERO } from "../net_tls_record_common/bytes"

export const main = (): i32 => {
  const t = new Taken("/")
  const none: u8[][] = []
  t.h.start(t.req, 200, none, none, 4)
  const body: u8[] = ascii("ab")
  console.log(`refused ${t.h.write(t.req, body, 1, 2) === HANDLER_REFUSED}: ${t.h.whyRefused()}`)
  t.h.write(t.req, body, ZERO, 2)
  t.h.write(t.req, body, ZERO, 2)
  console.log(`then ended: ${t.h.end(t.req) === HANDLER_SENT}`)
  return 0
}
