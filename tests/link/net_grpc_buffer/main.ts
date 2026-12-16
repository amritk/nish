// GR-7 in `docs/security/grpc.md`: the buffer a streamed call copies a split
// message into, read through `GrpcServer.messageBytes`, which answers that
// buffer itself once a message is whole in it. The server holds one request
// (`HttpServerLimits.requests` 1), so every call lands on the same index and
// finds the buffer the call before it left there. One h2c connection sends
// each message in two parts, the second only once the program has read the
// first and been told `GRPC_MORE`, so each one is split:
//
//   1. a 600-byte message on a fresh buffer gets a buffer of 600, not the
//      1 KiB growth starts from: never past the declared length;
//   2. a call declaring 50000 bytes that sends 3000 and is cancelled leaves
//      a buffer of 4096, which the next 600-byte message reads from: the
//      buffer doubled to what came, not to what the prefix declared;
//   3. a 65536-byte message (`GRPC_KEEP`) leaves its buffer for the next
//      call, and one of 65537 lets it go, so the call after that starts
//      over at 600.
//
// The buffer is the gRPC layer's, the same over every carrier, so h2c alone
// carries it.
import { netAddress, netRead, netWrite, tcpConnect } from "nish:net"
import { Suite } from "nish/testing"
import { GRPC_CALL, GRPC_END, GRPC_MESSAGE, GRPC_MORE, GRPC_OK, GrpcLimits, GrpcServer } from "nish/net/grpc"
import { HttpServer, HttpServerLimits, HttpServerRequest } from "nish/net/http-server"
import { H2_FLAG_END_STREAM, http2WriteData } from "nish/net/http2-frame"
import { Http2Config } from "nish/net/http2"
import { RouteHandle, Router, RouterLimits } from "nish/net/router"
import { tcpListen, netLocalPort } from "nish:net"
import { FrameLog, NO_PAD, Wire, ZERO } from "../net_http2/peer"

/** What `netRead` answers when nothing is waiting. */
const WOULD_BLOCK: i32 = -11

/** The most turns of the server's loop one wait takes, at up to 5 ms each. */
const TURNS: i32 = 2000

/** The largest DATA frame the client sends: inside the default SETTINGS_MAX_FRAME_SIZE. */
const PIECE: i32 = 16000

/** `GRPC_KEEP` in `std/net/grpc.ts`: the largest buffer a call keeps for the next. */
const KEEP: i32 = 65536

/** The stream window the server gives, so a message past `KEEP` goes in two parts with no wait for credit. */
const WINDOW: i32 = 262144

/** RST_STREAM CANCEL. */
const CANCEL: i32 = 8

/** The server, one streamed gRPC route, and what the program saw of each message. */
class BufferRig {
  h: HttpServer
  grpc: GrpcServer
  port: i32 = 0
  /** The call open now, when there is one. */
  open: HttpServerRequest[]
  /** `messageBytes(r).length` for each message read, in order. */
  sizes: i32[]
  /** How many times `next` answered `GRPC_MORE`. */
  mores: i32 = 0
  /** How many calls ended with `finish` after their stream ended, and how many `next` ended itself. */
  finished: i32 = 0
  ended: i32 = 0

  constructor() {
    const router = new Router(new RouterLimits())
    const route: RouteHandle = router.addRoute("POST", "/benchmark.BenchmarkService/Echo")
    const limits = new HttpServerLimits()
    limits.requests = 1
    this.h = new HttpServer(limits, router)
    this.h.streamBody(route)
    const grpcLimits = new GrpcLimits()
    grpcLimits.maxMessage = 200000
    this.grpc = new GrpcServer(this.h, grpcLimits)
    const config = new Http2Config()
    config.initialWindowSize = WINDOW
    const clear: i32 = tcpListen("127.0.0.1", 0, 16)
    this.h.listenH2c(clear, config, 4)
    this.port = netLocalPort(clear)
    this.open = []
    this.sizes = []
  }

  /** One turn of the server's loop, then the program's answer to every request it took. */
  step(): void {
    this.h.wait(5)
    while (this.h.ready()) {
      const r: HttpServerRequest = this.h.take()
      if (this.open.length === 0) {
        if (this.grpc.open(r) !== GRPC_CALL) {
          continue
        }
        this.open.push(r)
      }
      this.pump(r)
    }
  }

  /** Reads every message `r` has in, until `GRPC_MORE` or its end. */
  private pump(r: HttpServerRequest): void {
    for (;;) {
      const got: i32 = this.grpc.next(r)
      if (got === GRPC_MORE) {
        this.mores = this.mores + 1
        return
      }
      if (got === GRPC_MESSAGE) {
        this.sizes.push(toI32(this.grpc.messageBytes(r).length))
        continue
      }
      if (got === GRPC_END) {
        this.grpc.finish(r, GRPC_OK, "")
        this.finished = this.finished + 1
      } else {
        this.ended = this.ended + 1
      }
      this.open.pop()
      return
    }
  }
}

/** One h2c client: its socket and the frames it has read. */
class BufferClient {
  rig: BufferRig
  wire: Wire
  log: FrameLog
  buf: u8[]
  fd: i32 = -1
  closed: boolean = false

  constructor(rig: BufferRig) {
    this.rig = rig
    this.wire = new Wire()
    this.log = new FrameLog()
    this.buf = new Array<u8>(16384)
  }

  /** Connects and sends the preface and SETTINGS; false when the connect failed. */
  connect(): boolean {
    const addr: u8[] = new Array<u8>(18)
    netAddress(addr, "127.0.0.1", this.rig.port)
    this.fd = tcpConnect(addr)
    const none: i32[] = []
    const noValues: i64[] = []
    this.wire.preface()
    this.wire.settings(none, noValues)
    this.wire.settingsAck()
    this.flush()
    return this.fd >= 0
  }

  /** Sends what `wire` holds, turning the server's loop while the socket is full. */
  flush(): void {
    const bytes: u8[] = this.wire.take()
    let sent: i32 = 0
    for (let turn: i32 = 0; turn < TURNS && sent < toI32(bytes.length); turn++) {
      const w: i32 = netWrite(this.fd, bytes, sent, toI32(bytes.length) - sent)
      if (w > 0) {
        sent = sent + w
      } else {
        this.turn()
      }
    }
  }

  /** One turn of the server's loop, then every byte waiting on the socket into the log. */
  turn(): void {
    this.rig.step()
    let n: i32 = netRead(this.fd, this.buf, ZERO, toI32(this.buf.length))
    while (n > 0) {
      this.log.push(this.buf, ZERO, n)
      n = netRead(this.fd, this.buf, ZERO, toI32(this.buf.length))
    }
    if (n !== WOULD_BLOCK && n <= 0) {
      this.closed = true
    }
  }

  /** Opens `stream` with a gRPC call's head, and sends a 5-byte prefix declaring `length` and the first `first` bytes of the message. */
  begin(stream: i32, length: i32, first: i32): void {
    const pairs: string[] = [":method", "POST", ":scheme", "http", ":path", "/benchmark.BenchmarkService/Echo", ":authority", "example.com", "content-type", "application/grpc", "te", "trailers"]
    this.wire.headers(stream, pairs, 0)
    const prefix: u8[] = [toU8(0), toU8((length >> 24) & 255), toU8((length >> 16) & 255), toU8((length >> 8) & 255), toU8(length & 255)]
    this.wire.add(http2WriteData(this.wire.scratch, ZERO, stream, prefix, ZERO, toI32(prefix.length), 0, NO_PAD))
    this.more(stream, first, false)
  }

  /** Sends `n` more message bytes on `stream`, ending it when `end`, and flushes them. */
  more(stream: i32, n: i32, end: boolean): void {
    let left: i32 = n
    while (left > PIECE) {
      this.wire.dataN(stream, PIECE, 0)
      left = left - PIECE
    }
    this.wire.dataN(stream, left, end ? H2_FLAG_END_STREAM : 0)
    this.flush()
  }

  /** Turns the server's loop until the program has been told `GRPC_MORE` more than `seen` times; false when it never was. */
  awaitMore(seen: i32): boolean {
    for (let turn: i32 = 0; turn < TURNS && this.rig.mores <= seen && !this.closed; turn++) {
      this.turn()
    }
    return this.rig.mores > seen
  }

  /** Turns the server's loop until `count` (finished or ended) passes `seen`; false when it never did. */
  awaitDone(seen: i32): boolean {
    for (let turn: i32 = 0; turn < TURNS && this.rig.finished + this.rig.ended <= seen && !this.closed; turn++) {
      this.turn()
    }
    return this.rig.finished + this.rig.ended > seen
  }

  /**
   * One call on `stream` of a `length`-byte message sent in two parts, the
   * second after the program has read the first; the `messageBytes` length
   * of the message it read, or -1 when it read none or the call did not end.
   */
  split(stream: i32, length: i32): i32 {
    const mores: i32 = this.rig.mores
    const done: i32 = this.rig.finished + this.rig.ended
    const read: i32 = toI32(this.rig.sizes.length)
    const first: i32 = length / 2
    this.begin(stream, length, first)
    if (!this.awaitMore(mores)) {
      return -1
    }
    this.more(stream, length - first, true)
    if (!this.awaitDone(done) || toI32(this.rig.sizes.length) !== read + 1) {
      return -1
    }
    return this.rig.sizes[read]
  }
}

export const main = (): i32 => {
  const t = new Suite("grpc buffer")
  const rig = new BufferRig()
  const c = new BufferClient(rig)
  t.ok("an h2c connection to a server holding one request", c.connect())
  for (let turn: i32 = 0; turn < 20; turn++) {
    c.turn()
  }

  const fresh: i32 = c.split(toI32(1), toI32(600))
  t.ok(`a 600-byte message split on a fresh buffer: a buffer of 600, not 1024 (got ${fresh})`, fresh === 600)

  const finished: i32 = rig.finished
  const ended: i32 = rig.ended
  const mores: i32 = rig.mores
  c.begin(toI32(3), toI32(50000), toI32(3000))
  t.ok("50000 bytes declared, 3000 sent: the program told to wait for more", c.awaitMore(mores))
  c.wire.rst(toI32(3), CANCEL)
  c.flush()
  t.ok("RST_STREAM CANCEL: the call ended by next, not finished", c.awaitDone(finished + ended) && rig.ended === ended + 1 && rig.finished === finished)
  const after: i32 = c.split(toI32(5), toI32(600))
  t.ok(`the next 600-byte message reads the cancelled call's buffer: 4096, doubled to the 3000 bytes that came, not the 50000 declared (got ${after})`, after === 4096)

  const atKeep: i32 = c.split(toI32(7), KEEP)
  t.ok(`a ${KEEP}-byte message split: a buffer of its declared length (got ${atKeep})`, atKeep === KEEP)
  const kept: i32 = c.split(toI32(9), toI32(600))
  t.ok(`a buffer of GRPC_KEEP bytes is kept: the next 600-byte message reads it (got ${kept})`, kept === KEEP)

  const past: i32 = c.split(toI32(11), KEEP + 1)
  t.ok(`a ${KEEP + 1}-byte message split: a buffer of its declared length (got ${past})`, past === KEEP + 1)
  const dropped: i32 = c.split(toI32(13), toI32(600))
  t.ok(`a buffer past GRPC_KEEP is let go: the next 600-byte message starts over at 600 (got ${dropped})`, dropped === 600)

  return t.done()
}
