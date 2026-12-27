// Trailers on an HTTP/3 response end it as `end` does, whole and without
// them, and answer HANDLER_REFUSED: the client chose the version, so the call
// may not end the program. The rig answers `GET /trailers` with a body and a
// trailer section. docs/security/http-server.md, HTTPSRV-42.
import { secret, wipe } from "nish:secret"
import { HANDLER_REFUSED } from "nish/net/handler"
import { H3_STREAM_CONTROL, H3_STREAM_QPACK_DECODER, H3_STREAM_QPACK_ENCODER, H3_FRAME_HEADERS } from "nish/net/http3-frame"
import { QpackEncoder } from "nish/net/qpack"
import { n32, n64 } from "../net_quic_frame/typed"
import { leafPrivate } from "../net_tls_common/server"
import { CLIENT_CONTROL, CLIENT_DECODER, CLIENT_ENCODER, H3Limits, h3Cat, h3ClientParams, h3ClientSettings, h3Frame, h3Section, h3Varint } from "../net_http3/peer"
import { QuicClient, h3Answer } from "../net_http_server_carriers/client"
import { Rig, rigLimits } from "../net_http_server_carriers/rig"

export const main = (): i32 => {
  const key = secret(leafPrivate())
  const rig = new Rig(rigLimits(n32(16)), true, toI32(4))
  const h3 = new QuicClient(rig)
  if (!h3.connect("h3", h3ClientParams(new H3Limits()), key)) {
    console.log("FAIL  no HTTP/3 connection")
    wipe(key)
    return 0
  }
  h3.send(CLIENT_CONTROL, h3Cat([h3Varint(H3_STREAM_CONTROL), h3ClientSettings(n64(-1))]), false)
  h3.send(CLIENT_ENCODER, h3Varint(H3_STREAM_QPACK_ENCODER), false)
  h3.send(CLIENT_DECODER, h3Varint(H3_STREAM_QPACK_DECODER), false)
  const fields: string[] = [":method", ":scheme", ":authority", ":path"]
  const values: string[] = ["GET", "https", "localhost", "/trailers"]
  h3.send(n64(0), h3Frame(H3_FRAME_HEADERS, h3Section(new QpackEncoder(), fields, values)), true)
  const ended: boolean = h3.turnUntil(key, n64(0), false)
  const got = h3Answer(h3.stream(n64(0)))
  console.log(`refused: ${toI32(rig.trailerResults.length) === 1 && rig.trailerResults[0] === HANDLER_REFUSED}`)
  console.log(rig.h.whyRefused())
  console.log(`200: ${got.status === "200"}`)
  console.log(`whole body: ${ended && h3.stream(n64(0)).fin && got.body === "hello\n"}`)
  console.log(`no trailers: ${got.fields.indexOf("grpc-status") < 0}`)
  wipe(key)
  return 0
}
