// Ending a response short of its declared length is refused and leaves the
// response open: the bytes still missing are written, and it ends.
import { HANDLER_REFUSED, HANDLER_SENT } from "nish/net/handler"
import { Taken } from "../net_http_server/taken"
import { ascii, ZERO } from "../net_tls_record_common/bytes"

export const main = (): i32 => {
  const t = new Taken("/")
  const none: u8[][] = []
  t.h.start(t.req, 200, none, none, 3)
  console.log(`refused ${t.h.end(t.req) === HANDLER_REFUSED}: ${t.h.whyRefused()}`)
  t.h.write(t.req, ascii("abc"), ZERO, 3)
  console.log(`then ended: ${t.h.end(t.req) === HANDLER_SENT}`)
  return 0
}
