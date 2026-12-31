// A call the program has begun to answer with `HttpServer` itself: every
// answer of `GrpcServer` is declined with `HANDLER_REFUSED`, sends nothing and
// leaves the request the program's, so its own answer goes out whole.
import { Secret, secret, wipe } from "nish:secret"
import { pollCreate, pollWait } from "nish:net"
import { HANDLER_REFUSED, HANDLER_SENT } from "nish/net/handler"
import { GRPC_CALL, GRPC_INTERNAL, GRPC_OK, GrpcLimits, GrpcServer } from "nish/net/grpc"
import { H2_FLAG_END_STREAM, http2WriteData } from "nish/net/http2-frame"
import { H2cClient } from "../net_grpc/client"
import { GrpcRig } from "../net_grpc/rig"
import { NO_PAD, ZERO } from "../net_http2/peer"
import { n32 } from "../net_quic_frame/typed"
import { ascii } from "../net_tls_record_common/bytes"
import { leafPrivate } from "../net_tls_common/server"

export const main = (): i32 => {
  const key: Secret<u8[]> = secret(leafPrivate())
  const rig = new GrpcRig(false, toI32(4), 30000)
  const c = new H2cClient(rig)
  const none: i32[] = []
  const noValues: i64[] = []
  if (!c.connect(rig.h2cPort)) {
    wipe(key)
    return 1
  }
  c.wire.preface()
  c.wire.settings(none, noValues)
  c.wire.settingsAck()
  c.wire.headers(n32(1), [":method", "POST", ":scheme", "https", ":path", "/benchmark.BenchmarkService/Slow", ":authority", "example.com", "content-type", "application/grpc", "te", "trailers"], 0)
  const sum: u8[] = [0, 0, 0, 0, 4, 8, 1, 16, 1]
  c.wire.add(http2WriteData(c.wire.scratch, ZERO, n32(1), sum, ZERO, toI32(sum.length), H2_FLAG_END_STREAM, NO_PAD))
  c.flush(key)
  c.awaitFrames(n32(3), key)
  if (toI32(rig.held.length) !== 1) {
    wipe(key)
    return 2
  }
  const r = rig.held[0]
  // A second layer that takes no message of 4 bytes, so each reader has an error to answer.
  const small = new GrpcLimits()
  small.maxMessage = 1
  const strict = new GrpcServer(rig.h, small)
  const hasty = new GrpcLimits()
  hasty.maxTimeout = 1
  const late = new GrpcServer(rig.h, hasty)
  // A deadline far enough off that `brief` reads the call before it passes.
  const near = new GrpcLimits()
  near.maxTimeout = 2000
  const brief = new GrpcServer(rig.h, near)
  const names: u8[][] = [ascii("content-type")]
  const values: u8[][] = [ascii("text/plain")]
  console.log(`the program starts its own answer: ${rig.h.start(r, 200, names, values, 5) === HANDLER_SENT}`)
  const reply: u8[] = [8, 2]
  console.log(`begin declined: ${rig.grpc.begin(r) === HANDLER_REFUSED}`)
  console.log(`send declined: ${rig.grpc.send(r, reply, 0, 2) === HANDLER_REFUSED}`)
  console.log(`reply declined: ${rig.grpc.reply(r, reply, 0, 2) === HANDLER_REFUSED}`)
  console.log(`finish declined: ${rig.grpc.finish(r, GRPC_OK, "") === HANDLER_REFUSED}`)
  console.log(`fail declined: ${rig.grpc.fail(r, GRPC_INTERNAL, "no") === HANDLER_REFUSED}`)
  console.log(`call declined: ${strict.call(r) === HANDLER_REFUSED}`)
  console.log(`open reads it: ${strict.open(r) === GRPC_CALL}, next declined: ${strict.next(r) === HANDLER_REFUSED}`)
  console.log(`one with a deadline reads it too: ${brief.open(r) === GRPC_CALL}`)
  const none32: i32[] = new Array<i32>(2)
  const pause: i32 = pollCreate()
  pollWait(pause, none32, 5)
  console.log(`past the deadline: call declined ${late.call(r) === HANDLER_REFUSED}, open declined ${late.open(r) === HANDLER_REFUSED}`)
  while (!brief.expired(r)) {
    pollWait(pause, none32, 20)
  }
  console.log(`past the deadline of a call already read: send declined ${brief.send(r, reply, 0, 2) === HANDLER_REFUSED}`)
  const text: u8[] = ascii("whole")
  console.log(`then its own body goes: write ${rig.h.write(r, text, 0, 5) >= 0}, end ${rig.h.end(r) === HANDLER_SENT}`)
  const got: string = c.awaitFrames(n32(2), key)
  console.log(`the client reads its status ${got.includes(":status=200 ")}, no grpc-status ${!got.includes("grpc-status")}, ${got.slice(got.indexOf("DATA"))}`)
  wipe(key)
  return 0
}
