// Trailers on an HTTP/1.1 response end it as `end` does, whole and without
// them, and answer HANDLER_REFUSED: the client chose the version, so the call
// may not end the program. docs/security/http-server.md, HTTPSRV-42.
import { netRead } from "nish:net"
import { HANDLER_REFUSED } from "nish/net/handler"
import { HTTP1_CHUNKED } from "nish/net/http1-codec"
import { ascii, ZERO } from "../net_tls_record_common/bytes"
import { Taken } from "../net_http_server/taken"

export const main = (): i32 => {
  const t = new Taken("/")
  const none: u8[][] = []
  const body: u8[] = ascii("hello")
  t.h.start(t.req, 200, none, none, HTTP1_CHUNKED)
  t.h.write(t.req, body, ZERO, toI32(body.length))
  console.log(`refused: ${t.h.trailers(t.req, [ascii("grpc-status")], [ascii("0")]) === HANDLER_REFUSED}`)
  console.log(t.h.whyRefused())
  const buf: u8[] = new Array<u8>(4096)
  let got: string = ""
  for (let turn: i32 = 0; turn < 5000 && got.indexOf("\r\n0\r\n\r\n") < 0; turn++) {
    t.h.wait(toI32(1))
    const n: i32 = netRead(t.client, buf, ZERO, toI32(buf.length))
    for (let k: i32 = 0; k < n && k < toI32(buf.length); k++) {
      got = got + String.fromCharCode(toI32(buf[k]))
    }
  }
  console.log(`200: ${got.indexOf("HTTP/1.1 200 ") === 0}`)
  console.log(`whole body: ${got.endsWith("\r\n\r\n5\r\nhello\r\n0\r\n\r\n")}`)
  console.log(`no trailers: ${got.indexOf("grpc-status") < 0}`)
  return 0
}
