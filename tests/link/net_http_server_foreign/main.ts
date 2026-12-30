// A request answered through a server other than the one it was taken from is
// refused before that server's pool or carriers are touched, by every method
// that takes one, and its own server still answers it.
import { HANDLER_REFUSED, HANDLER_SENT } from "nish/net/handler"
import { HttpServerLimits } from "nish/net/http-server"
import { H1_INVALID } from "nish/net/http1-server"
import { WS_OP_TEXT } from "nish/net/websocket"
import { bare, Taken } from "../net_http_server/taken"

export const main = (): i32 => {
  const t = new Taken("/")
  const other = bare(new HttpServerLimits())
  const bytes: u8[] = [0x78]
  console.log(`refused ${other.empty(t.req, 204) === HANDLER_REFUSED}: ${other.whyRefused()}`)
  console.log(`field ${other.field(t.req, [0x78], [0x31])}, consume ${other.consume(t.req, 0)}`)
  console.log(`hung up ${other.hungUp(t.req)} there, ${t.h.hungUp(t.req)} at its own server`)
  // A server whose own live slot has the same index and generation: only the owner check tells them apart.
  const twin = new Taken("/")
  console.log(`hung up ${twin.h.hungUp(t.req)} at a twin: ${twin.h.whyRefused()}`)
  console.log(`pending ${other.pending(t.req) === HANDLER_REFUSED}, before ${other.before(t.req) === HANDLER_REFUSED}, after ${other.after(t.req) === HANDLER_REFUSED}: ${other.whyRefused()}`)
  console.log(`acceptWebSocket ${other.acceptWebSocket(t.req, "") === H1_INVALID}: ${other.whyRefused()}`)
  console.log(`sendFrame ${other.sendFrame(t.req, true, WS_OP_TEXT, bytes, 0, 1) === H1_INVALID}: ${other.whyRefused()}`)
  console.log(`received ${other.received(t.req)}: ${other.whyRefused()}`)
  console.log(`closeWebSocket ${other.closeWebSocket(t.req, 1000) === H1_INVALID}: ${other.whyRefused()}`)
  // Started at its own server, the request is in the state `write`, `trailers` and `end` take.
  console.log(`started: ${t.h.start(t.req, 200, [], [], 1) === HANDLER_SENT}`)
  console.log(`write ${other.write(t.req, bytes, 0, 1) === HANDLER_REFUSED}: ${other.whyRefused()}`)
  console.log(`trailers ${other.trailers(t.req, [], []) === HANDLER_REFUSED}: ${other.whyRefused()}`)
  console.log(`end ${other.end(t.req) === HANDLER_REFUSED}: ${other.whyRefused()}`)
  console.log(`then answered: write ${t.h.write(t.req, bytes, 0, 1) >= 0}, end ${t.h.end(t.req) === HANDLER_SENT}`)
  return 0
}
