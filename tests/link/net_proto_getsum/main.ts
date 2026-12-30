// GetSum served from the classes `nish proto` generates for the interop
// job's `tests/interop/grpc/benchmark.proto` (`./benchmark`, checked in;
// `node tests/run.js proto` fails when it is not what the generator writes
// now), next to the hand-written codec of `../net_grpc/rig`, which
// `../net_grpc_interop` serves.
//
// Each request goes to both servers on h2c, the same bytes on the same
// stream, and the frames each answers with are compared whole: head,
// length prefix, message and trailers, all but the `date` value, which is
// the wall clock's (`undated`). One reply differs, on purpose: a
// zero sum, which the hand codec writes as field 1 = 0 and the generated
// class leaves out, as proto3 leaves out every default.
import { Secret, secret, wipe } from "nish:secret"
import { netAddress, netLocalPort, netRead, netWrite, tcpConnect, tcpListen } from "nish:net"
import { Suite } from "nish/testing"
import { GRPC_CALL, GRPC_NOT_FOUND, GrpcLimits, GrpcServer } from "nish/net/grpc"
import { HttpServer, HttpServerLimits, HttpServerRequest } from "nish/net/http-server"
import { Http2Config } from "nish/net/http2"
import { H2_FLAG_END_STREAM, http2WriteData } from "nish/net/http2-frame"
import { ProtoReader, ProtoWriter } from "nish/net/protobuf"
import { Router, RouterLimits } from "nish/net/router"
import { n32 } from "../net_quic_frame/typed"
import { leafPrivate } from "../net_tls_common/server"
import { FrameLog, NO_PAD, Wire, ZERO } from "../net_http2/peer"
import { H2cClient } from "../net_grpc/client"
import { GrpcRig, RIG_MAX_MESSAGE } from "../net_grpc/rig"
import { BENCHMARK_SERVICE_GET_SUM, SumReply, SumRequest } from "./benchmark"

/** What `netRead` answers when nothing is waiting. */
const WOULD_BLOCK: i32 = -11

/** The most turns of a server's loop one wait takes, at up to 5 ms each. */
const TURNS: i32 = 2000

/** Every call's deadline cap, in ms: far past the run. */
const CAP_MS: i32 = 60000

/** GetSum over h2c, answered with the generated `SumRequest` and `SumReply`. */
class GeneratedSum {
  h: HttpServer
  grpc: GrpcServer
  h2cPort: i32 = 0
  out: ProtoWriter

  constructor() {
    const router = new Router(new RouterLimits())
    router.add("POST", BENCHMARK_SERVICE_GET_SUM)
    this.h = new HttpServer(new HttpServerLimits(), router)
    // The rig's limits, so a refusal on a limit would read alike.
    const limits = new GrpcLimits()
    limits.maxMessage = RIG_MAX_MESSAGE
    limits.maxTimeout = CAP_MS
    this.grpc = new GrpcServer(this.h, limits)
    const clear: i32 = tcpListen("127.0.0.1", 0, 16)
    this.h.listenH2c(clear, new Http2Config(), toI32(4))
    this.h2cPort = netLocalPort(clear)
    this.out = new ProtoWriter(new Array<u8>(16))
  }

  /** One turn of the loop, at most `wait` ms, then an answer to every call it took. */
  step(wait: i32): void {
    this.h.wait(wait)
    while (this.h.ready()) {
      const r: HttpServerRequest | null = this.h.take()
      if (r === null) {
        break
      }
      this.answer(r)
    }
  }

  /** GetSum: decodes the request into `SumRequest`, replies with `SumReply { result: a + b }`; NOT_FOUND on a fault, as the rig does. */
  answer(r: HttpServerRequest): void {
    if (this.grpc.call(r) !== GRPC_CALL) {
      return
    }
    const req = new SumRequest()
    if (!req.decode(new ProtoReader(r.body, this.grpc.messageStart(r), this.grpc.messageEnd(r)))) {
      this.grpc.fail(r, GRPC_NOT_FOUND, "")
      return
    }
    const reply = new SumReply()
    reply.result = req.a + req.b
    this.out.reset()
    reply.encode(this.out)
    this.grpc.reply(r, this.out.buf, ZERO, this.out.end)
  }
}

/** `../net_grpc/client`'s `H2cClient`, turning a `GeneratedSum`'s loop instead of a rig's. */
class GeneratedClient {
  server: GeneratedSum
  wire: Wire
  log: FrameLog
  buf: u8[]
  fd: i32 = -1
  closed: boolean = false

  constructor(server: GeneratedSum) {
    this.server = server
    this.wire = new Wire()
    this.log = new FrameLog()
    this.buf = new Array<u8>(16384)
  }

  connect(port: i32): boolean {
    const addr: u8[] = new Array<u8>(18)
    netAddress(addr, "127.0.0.1", port)
    this.fd = tcpConnect(addr)
    return this.fd >= 0
  }

  flush(): void {
    const bytes: u8[] = this.wire.take()
    let sent: i32 = 0
    for (let turn: i32 = 0; turn < TURNS && sent < toI32(bytes.length); turn++) {
      const w: i32 = netWrite(this.fd, bytes, sent, toI32(bytes.length) - sent)
      if (w > 0) {
        sent = sent + w
      } else {
        this.server.step(n32(5))
      }
    }
  }

  turn(): void {
    this.server.step(n32(5))
    let n: i32 = netRead(this.fd, this.buf, ZERO, toI32(this.buf.length))
    while (n > 0) {
      this.log.push(this.buf, ZERO, n)
      n = netRead(this.fd, this.buf, ZERO, toI32(this.buf.length))
    }
    if (n !== WOULD_BLOCK && n <= 0) {
      this.closed = true
    }
  }

  awaitText(marker: string): string {
    for (let turn: i32 = 0; turn < TURNS && this.log.frames.join("; ").indexOf(marker) < 0 && !this.closed; turn++) {
      this.turn()
    }
    return this.log.take()
  }
}

/** A GetSum request head, with no `grpc-timeout`. */
const getSum = (): string[] => [":method", "POST", ":scheme", "http", ":path", BENCHMARK_SERVICE_GET_SUM, ":authority", "example.com", "content-type", "application/grpc", "te", "trailers"]

/** `msg` behind gRPC's 5-byte prefix: not compressed, then its length. */
const framed = (msg: u8[]): u8[] => {
  const n: i32 = toI32(msg.length)
  const out: u8[] = [toU8(0), toU8(0), toU8(0), toU8(n >> 8), toU8(n & 255)]
  for (const b of msg) {
    out.push(b)
  }
  return out
}

/** The bytes `w` holds. */
const held = (w: ProtoWriter): u8[] => {
  const out: u8[] = []
  for (let k: i32 = 0; k < w.end; k++) {
    out.push(w.buf[k])
  }
  return out
}

/** A SumRequest written field by field: `fields[k]` is the number of `values[k]`, each an int32. */
const request = (fields: i32[], values: i32[]): u8[] => {
  const w = new ProtoWriter(new Array<u8>(16))
  for (let k: i32 = 0; k < toI32(fields.length); k++) {
    w.int32(fields[k], values[k])
  }
  return framed(held(w))
}

/** An IMF-fixdate's length: `Wed, 16 Dec 2026 17:04:24 GMT`. */
const DATE_LENGTH: i32 = 29

/**
 * `frames` with each `date=` value written as `-`: the two servers stamp
 * their answers from the wall clock, so two answers a second boundary
 * separates differ there and nowhere else.
 */
const undated = (frames: string): string => {
  let out: string = ""
  let from: i32 = 0
  let at: i32 = toI32(frames.indexOf("date=", from))
  while (at >= 0) {
    const value: i32 = at + 5
    out = out + frames.slice(from, value) + "-"
    from = value + DATE_LENGTH
    at = toI32(frames.indexOf("date=", from))
  }
  return out + frames.slice(from)
}

/** Sends `body` as stream `id` to both servers and answers each one's frames, joined and undated; the first call takes the connection's own frames too. */
const both = (hand: H2cClient, gen: GeneratedClient, id: i32, body: u8[], key: Secret<u8[]>): string[] => {
  hand.wire.headers(id, getSum(), 0)
  hand.wire.add(http2WriteData(hand.wire.scratch, ZERO, id, body, ZERO, toI32(body.length), H2_FLAG_END_STREAM, NO_PAD))
  hand.flush(key)
  gen.wire.headers(id, getSum(), 0)
  gen.wire.add(http2WriteData(gen.wire.scratch, ZERO, id, body, ZERO, toI32(body.length), H2_FLAG_END_STREAM, NO_PAD))
  gen.flush()
  const marker: string = `HEADERS ${id} end`
  return [undated(hand.awaitText(marker, key)), undated(gen.awaitText(marker))]
}

export const main = (): i32 => {
  const t = new Suite("nish proto: GetSum from generated classes")
  const key: Secret<u8[]> = secret(leafPrivate())
  const rig = new GrpcRig(false, toI32(4), CAP_MS)
  const gen = new GeneratedSum()
  const hand = new H2cClient(rig)
  const client = new GeneratedClient(gen)
  t.ok("both servers listen on h2c, and both connections open", rig.h2cPort > 0 && gen.h2cPort > 0 && hand.connect(rig.h2cPort) && client.connect(gen.h2cPort))
  const none: i32[] = []
  const noValues: i64[] = []
  hand.wire.preface()
  hand.wire.settings(none, noValues)
  hand.wire.settingsAck()
  client.wire.preface()
  client.wire.settings(none, noValues)
  client.wire.settingsAck()

  // Each case: its name, the request's fields and values, and stream ids
  // counting up from 1 in the order they are sent.
  const names: string[] = [
    "2 + 3",
    "a negative: -7 + 4, each a 10-byte varint on the wire",
    "multi-byte varints: 300 + 70000",
    "near the top of int32: 2147483000 + 600",
    "only a: b keeps its default 0",
    "an unknown field 3 between a and b is skipped",
    "a repeated a: the last one wins",
  ]
  const fields: i32[][] = [[1, 2], [1, 2], [1, 2], [1, 2], [1], [1, 3, 2], [1, 1, 2]]
  const values: i32[][] = [[2, 3], [-7, 4], [300, 70000], [2147483000, 600], [41], [20, 99, 22], [9, 40, 2]]
  let id: i32 = 1
  for (let k: i32 = 0; k < toI32(names.length); k++) {
    const got: string[] = both(hand, client, id, request(fields[k], values[k]), key)
    t.ok(`GetSum ${names[k]}: the same frames, byte for byte, and grpc-status 0`, got[0] === got[1] && got[1].indexOf(`HEADERS ${id} end grpc-status=0`) >= 0)
    id = id + 2
  }

  // A truncated varint: neither codec parses it, and each answers NOT_FOUND.
  const cut: u8[] = framed([toU8(8), toU8(128)])
  const bad: string[] = both(hand, client, id, cut, key)
  t.ok("a truncated varint: the same frames, NOT_FOUND (grpc-status 5) from both", bad[0] === bad[1] && bad[1].indexOf(" grpc-status=5") >= 0)
  id = id + 2

  // 5 + -5: the hand codec writes `result = 0`, two bytes; the generated class
  // writes no field, a message of length 0. Both read back as 0.
  const zero: string[] = both(hand, client, id, request([1, 2], [5, -5]), key)
  t.ok("a zero sum: the hand codec sends field 1 = 0, the generated class an empty SumReply, as proto3 leaves out a default", zero[0] !== zero[1] && zero[0].indexOf(`DATA ${id} 2 `) >= 0 && zero[1].indexOf(`DATA ${id} 2 `) < 0 && zero[1].indexOf(`HEADERS ${id} end grpc-status=0`) >= 0)

  // The decode the generated class does on the hand codec's reply bytes.
  const w = new ProtoWriter(new Array<u8>(16))
  w.int32(1, 5)
  const back = new SumReply()
  t.ok("the generated SumReply decodes what the hand codec writes", back.decode(new ProtoReader(w.buf, ZERO, w.end)) && back.result === 5)
  wipe(key)
  return t.done()
}
