// A streamed request's pool entry, and the body bytes it held, go back to
// the server once the program answers it after its peer let go part way
// through the body: the clients and `StreamRig` of `net_http_server_stream`,
// against a server holding one request at a time (`requests` 1), so the next
// request is served only if the first one's entry was freed.
//
//   1. RST_STREAM CANCEL part way through a body on `/lazy`, which holds what
//      came unconsumed: the request comes back hung up, the answer is
//      dropped, and a request on a new stream of the same connection is
//      answered.
//   2. The connection lost part way through a body: the same, and a request
//      on a new connection is answered.
//
// Both on h2c and on HTTP/2 over TLS.
import { Secret, secret, wipe } from "nish:secret"
import { Suite } from "nish/testing"
import { H2_CANCEL, H2_FLAG_END_STREAM } from "nish/net/http2-frame"
import { HANDLER_DROPPED } from "nish/net/handler"
import { HttpServerLimits } from "nish/net/http-server"
import { leafPrivate } from "../net_tls_common/server"
import { ZERO } from "../net_tls_record_common/bytes"
import { PIECE, StreamClient, TURNS } from "../net_http_server_stream/client"
import { STREAM_MAX_BODY, StreamRig } from "../net_http_server_stream/rig"

/** A connected client of `rig`; `name` says which carrier in each check. */
const connected = (t: Suite, rig: StreamRig, key: Secret<u8[]>, tls: boolean, name: string, what: string): StreamClient => {
  const c = new StreamClient(rig, tls)
  t.ok(`${name}: ${what}: connected`, c.connect(key) && (!tls || c.verified))
  return c
}

/** Turns `rig` until the program has taken more than `hung` hung-up requests; whether it has. */
const awaitHung = (rig: StreamRig, key: Secret<u8[]>, hung: i32): boolean => {
  for (let turn: i32 = 0; turn < TURNS && rig.hung <= hung; turn++) {
    rig.step(toI32(5), key)
  }
  return rig.hung > hung
}

/** Turns `rig` until the program has first taken more than `seen` requests; whether it has. */
const awaitFirst = (rig: StreamRig, key: Secret<u8[]>, seen: i32): boolean => {
  for (let turn: i32 = 0; turn < TURNS && toI32(rig.firsts.length) <= seen; turn++) {
    rig.step(toI32(5), key)
  }
  return toI32(rig.firsts.length) > seen
}

/** What the program's answer to the last hung-up request returned; 1 when there was none. */
const lastHung = (rig: StreamRig): i32 => {
  const n: i32 = toI32(rig.hungResults.length)
  return n > 0 ? rig.hungResults[n - 1] : toI32(1)
}

/** Opens `stream` on `c` as a POST to `/lazy` and sends one piece of its 100000-byte body; whether the program took it streaming, holding that piece. */
const partWay = (rig: StreamRig, c: StreamClient, key: Secret<u8[]>, stream: i32): boolean => {
  const seen: i32 = toI32(rig.firsts.length)
  rig.maxHeld = 0
  c.open(stream, "/lazy", toI32(100000), key)
  c.wire.dataN(stream, PIECE, ZERO)
  c.flush(key)
  return awaitFirst(rig, key, seen) && rig.maxHeld === PIECE
}

/** Sends `/echo` a 5-byte body on `stream` of `c`; whether it was answered with that length. */
const echoed = (c: StreamClient, key: Secret<u8[]>, stream: i32): boolean => {
  c.open(stream, "/echo", toI32(5), key)
  c.wire.dataN(stream, toI32(5), H2_FLAG_END_STREAM)
  c.flush(key)
  return c.awaitFrame(`DATA ${stream} 1 "5"`, key)
}

/** Cases 1 and 2 on one carrier. */
const carrier = (t: Suite, rig: StreamRig, key: Secret<u8[]>, tls: boolean): void => {
  const name: string = tls ? "HTTP/2 over TLS" : "h2c"

  let hung: i32 = rig.hung
  const cancel = connected(t, rig, key, tls, name, "RST_STREAM mid-body")
  t.ok(`${name}: a body taken streaming, holding the ${PIECE} bytes that came`, partWay(rig, cancel, key, toI32(1)))
  cancel.wire.rst(toI32(1), H2_CANCEL)
  cancel.flush(key)
  t.ok(`${name}: the cancelled request comes back hung up`, awaitHung(rig, key, hung))
  t.ok(`${name}: its answer is dropped`, lastHung(rig) === HANDLER_DROPPED)
  t.ok(`${name}: the one entry is free again: a new stream on the connection is answered`, echoed(cancel, key, toI32(3)))
  cancel.close()

  hung = rig.hung
  const lost = connected(t, rig, key, tls, name, "the connection lost mid-body")
  t.ok(`${name}: a body taken streaming on a second connection`, partWay(rig, lost, key, toI32(1)))
  lost.close()
  t.ok(`${name}: the lost request comes back hung up`, awaitHung(rig, key, hung))
  t.ok(`${name}: the lost request's answer is dropped`, lastHung(rig) === HANDLER_DROPPED)
  const next = connected(t, rig, key, tls, name, "a third connection")
  t.ok(`${name}: the one entry is free again: a request on the new connection is answered`, echoed(next, key, toI32(1)))
  next.close()
}

export const main = (): i32 => {
  const t = new Suite("http server stream freed")
  const key: Secret<u8[]> = secret(leafPrivate())
  const limits = new HttpServerLimits()
  limits.maxBody = STREAM_MAX_BODY
  limits.requests = 1
  const rig = new StreamRig(limits, toI32(4))
  t.ok("the server listens, holding one request at a time", rig.h2cPort > 0 && rig.tlsPort > 0)
  carrier(t, rig, key, false)
  carrier(t, rig, key, true)
  wipe(key)
  return t.done()
}
