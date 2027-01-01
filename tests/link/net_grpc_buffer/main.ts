// GR-7 in `docs/security/grpc.md`: the buffer a streamed call copies a split
// message into, read through `GrpcServer.messageBytes`, which answers that
// buffer itself once a message is whole in it. The server holds one request
// (`HttpServerLimits.requests` 1), so every call lands on the same index and
// finds the buffer the call before it left there. One h2c connection sends
// each message in two parts, the second only once the program has read the
// first and been told `GRPC_MORE`, so each one is split:
//
//   1. a 600-byte message on a fresh buffer gets the 1 KiB growth starts from;
//   2. a call declaring 50000 bytes that sends 3000 and is cancelled leaves
//      a buffer of 4096, which the next 600-byte message reads from: the
//      buffer doubled to what came, not to what the prefix declared;
//   3. a message of any size leaves its buffer for the next call, and a
//      message one byte past the buffer doubles it, up to `maxMessage`;
//   4. `CALLS` calls on one connection, at a fixed 100 KiB and again with
//      each message a byte longer than the last, raise the resident set by
//      no more than `CEILING`: the slot's buffer is allocated a few times,
//      not once a call. The resident set is Linux's VmRSS; elsewhere both
//      readings are 0, the ceiling holds trivially, and the case says on
//      stderr that it skipped. The length of the buffer each call read is
//      checked on every platform.
//
// The buffer is the gRPC layer's, the same over every carrier, so h2c alone
// carries it.
import { netAddress, netLocalPort, netRead, netWrite, tcpConnect, tcpListen } from "nish:net"
import { platform } from "nish:process"
import { Suite } from "nish/testing"
import { GRPC_CALL, GRPC_END, GRPC_MESSAGE, GRPC_MORE, GRPC_OK, GrpcLimits, GrpcServer } from "nish/net/grpc"
import { HttpServer, HttpServerLimits, HttpServerRequest } from "nish/net/http-server"
import { H2_FLAG_END_STREAM, http2WriteData } from "nish/net/http2-frame"
import { Http2Config } from "nish/net/http2"
import { RouteHandle, Router, RouterLimits } from "nish/net/router"
import { filler, FrameLog, NO_PAD, Wire, ZERO } from "../net_http2/peer"

/** What `netRead` answers when nothing is waiting. */
const WOULD_BLOCK: i32 = -11

/** The most turns of the server's loop one wait takes, at up to 5 ms each. */
const TURNS: i32 = 2000

/** The largest DATA frame the client sends: inside the default SETTINGS_MAX_FRAME_SIZE. */
const PIECE: i32 = 16000

/** A buffer size growth reaches by doubling, so a message of it fills the buffer and one a byte longer outgrows it. */
const FULL: i32 = 65536

/** The longest message the server reads, which no doubling from 1 KiB lands on. */
const MOST: i32 = 200000

/** How many calls each run of many makes. */
const CALLS: i32 = 300

/** The messages of the run at one size. */
const SAME: i32 = 102400

/** The first message of the run of rising sizes: past `FULL`, and a byte longer each call. */
const RISING: i32 = 70000

/** The most a run may add to the resident set, in KiB. */
const CEILING: i64 = 16384

/** The stream window the server gives, so half of a message goes out with no wait for credit. */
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
    grpcLimits.maxMessage = MOST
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
      const r: HttpServerRequest | null = this.h.take()
      if (r === null) {
        break
      }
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
  /** `PIECE` message bytes, sent again for every frame so the client's own memory stays flat. */
  bytes: u8[]
  fd: i32 = -1
  closed: boolean = false

  constructor(rig: BufferRig) {
    this.rig = rig
    this.wire = new Wire()
    this.log = new FrameLog()
    this.buf = new Array<u8>(16384)
    this.bytes = filler(PIECE)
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
    this.write(bytes, toI32(bytes.length))
  }

  /** Sends `bytes[0, n)`, turning the server's loop while the socket is full. */
  private write(bytes: u8[], n: i32): void {
    let sent: i32 = 0
    for (let turn: i32 = 0; turn < TURNS && sent < n; turn++) {
      const w: i32 = netWrite(this.fd, bytes, sent, n - sent)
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
    this.flush()
    let left: i32 = n
    while (left > PIECE) {
      this.data(stream, PIECE, 0)
      left = left - PIECE
    }
    this.data(stream, left, end ? H2_FLAG_END_STREAM : 0)
  }

  /** Sends one DATA frame of `n` message bytes, at most `PIECE`. */
  private data(stream: i32, n: i32, flags: i32): void {
    this.write(this.wire.scratch, http2WriteData(this.wire.scratch, ZERO, stream, this.bytes, ZERO, n, flags, NO_PAD))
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

declare function open(path: string, flags: i32, ...args: CVarArg[]): i32
declare function read(fd: i32, buf: u8[], n: u64): i64
declare function close(fd: i32): i32

/** This process's resident set in KiB, the `VmRSS` line of /proc/self/status; 0 off Linux, -1 unread. */
const rssKib = (): i64 => {
  if (platform !== "linux") {
    return 0
  }
  const fd: i32 = open("/proc/self/status", 0)
  if (fd < 0) {
    return -1
  }
  const buf: u8[] = new Array<u8>(8192)
  const n: i32 = toI32(read(fd, buf, toU64(buf.length)))
  close(fd)
  if (n <= 0) {
    return -1
  }
  const status: string = String.fromBytes(buf, 0, n)
  const at: i32 = status.indexOf("VmRSS:")
  if (at < 0) {
    return -1
  }
  let from: i32 = at + 6
  while (from < status.length && (status.charCodeAt(from) === 32 || status.charCodeAt(from) === 9)) {
    from += 1
  }
  return toI64(parseInt(status.substring(from, status.indexOf(" kB", at))))
}

/** A client connected to a new server, past its settings; `t` reports the connect as `name`. */
const connected = (t: Suite, name: string): BufferClient => {
  const c = new BufferClient(new BufferRig())
  t.ok(name, c.connect())
  for (let turn: i32 = 0; turn < 20; turn++) {
    c.turn()
  }
  return c
}

/**
 * `CALLS` calls on a new server's one connection, the first of `first` bytes
 * and each `step` longer than the one before. Every message must be read from
 * the one buffer, `size` long, and the run must stay under `CEILING`.
 */
const many = (t: Suite, name: string, first: i32, step: i32, size: i32): void => {
  const c: BufferClient = connected(t, `${name}: connected`)
  // One small call first, so what the first call of a server sets up is not counted.
  const warm: i32 = c.split(toI32(1), toI32(600))
  const before: i64 = rssKib()
  let stream: i32 = 3
  let length: i32 = first
  let read: i32 = 0
  for (let k: i32 = 0; k < CALLS; k++) {
    if (c.split(stream, length) === size) {
      read = read + 1
    }
    stream = stream + 2
    length = length + step
  }
  const after: i64 = rssKib()
  if (platform !== "linux") {
    console.error(`resident set: skipped, not measured on ${platform} (no VmRSS)`)
  } else {
    console.error(`${name}: ${after - before} KiB over ${CALLS} calls`)
  }
  t.ok(`${name}: a small call first (got ${warm})`, warm === 1024)
  t.ok(`${name}: ${CALLS} calls read from a buffer of ${size} (got ${read})`, read === CALLS)
  t.ok(`${name}: the resident set rose by at most ${CEILING} KiB`, before >= 0 && after >= 0 && after - before <= CEILING)
}

export const main = (): i32 => {
  const t = new Suite("grpc buffer")
  const c: BufferClient = connected(t, "an h2c connection to a server holding one request")
  const rig: BufferRig = c.rig

  const fresh: i32 = c.split(toI32(1), toI32(600))
  t.ok(`a 600-byte message split on a fresh buffer: a buffer of 1024 (got ${fresh})`, fresh === 1024)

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

  const full: i32 = c.split(toI32(7), FULL)
  t.ok(`a ${FULL}-byte message split: a buffer of ${FULL} (got ${full})`, full === FULL)
  const past: i32 = c.split(toI32(9), FULL + 1)
  t.ok(`a ${FULL + 1}-byte message split: the buffer doubled, not one byte longer (got ${past})`, past === FULL * 2)
  const kept: i32 = c.split(toI32(11), toI32(600))
  t.ok(`the next 600-byte message reads the ${FULL * 2}-byte buffer the call before it left (got ${kept})`, kept === FULL * 2)
  const most: i32 = c.split(toI32(13), FULL * 2 + 1)
  t.ok(`a ${FULL * 2 + 1}-byte message split: a buffer of maxMessage, ${MOST}, not double (got ${most})`, most === MOST)
  const last: i32 = c.split(toI32(15), toI32(600))
  t.ok(`the next 600-byte message reads the ${MOST}-byte buffer (got ${last})`, last === MOST)

  many(t, `calls of ${SAME} bytes`, SAME, toI32(0), FULL * 2)
  many(t, `calls from ${RISING} bytes, each a byte longer`, RISING, toI32(1), FULL * 2)

  return t.done()
}
