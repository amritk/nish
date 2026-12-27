// Trailers on HTTP/1.1 before the declared body is written panic, as they do
// on HTTP/2: the length is the program's own count, not the client's.
import { ascii } from "../net_tls_record_common/bytes"
import { Taken } from "../net_http_server/taken"

export const main = (): i32 => {
  const t = new Taken("/")
  const none: u8[][] = []
  t.h.start(t.req, 200, none, none, 3)
  t.h.trailers(t.req, [ascii("grpc-status")], [ascii("0")])
  console.log("FAIL  the call returned")
  return 0
}
