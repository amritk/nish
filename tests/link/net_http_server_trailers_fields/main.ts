// A trailer name that is not lowercase answers `HANDLER_REFUSED`, not a panic:
// the HTTP/2 carrier refuses it.
import { HANDLER_REFUSED } from "nish/net/handler"
import { HTTP1_CHUNKED } from "nish/net/http1-codec"
import { ascii } from "../net_tls_record_common/bytes"
import { TakenH2c } from "../net_http_server/taken-h2c"

export const main = (): i32 => {
  const t = new TakenH2c("/")
  const none: u8[][] = []
  t.h.start(t.req, 200, none, none, HTTP1_CHUNKED)
  console.log(`refused: ${t.h.trailers(t.req, [ascii("Grpc-Status")], [ascii("0")]) === HANDLER_REFUSED}`)
  console.log(t.h.whyRefused())
  return 0
}
