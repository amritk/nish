// A gRPC server's resident set over many calls, for each way a call can be
// answered. `GrpcServer`'s memory lives as long as the server does, so a
// buffer made for one call would be there for good; every buffer a reply
// needs is instead made once for the server, or once for each request index.
//
// For each shape of call, a new server takes one call whose answer is read
// and checked, then `FEW` calls, then the rest of `MANY`. The resident set
// after `MANY` may be at most `CEILING` above the one after `FEW`. The
// smallest growth this must catch is one small array a call: 32 bytes over
// the `MANY - FEW` calls between the readings is 281 KiB, and the readings
// themselves move by a few pages. The counts do not catch a buffer made once
// for each index, which is not growth: every index is used before the first
// reading.
//
// The client allocates nothing for a call, and neither does the program
// answering it, so what is measured is the server's. The resident set is
// Linux's VmRSS; elsewhere both readings are 0, the ceiling holds trivially,
// and the case says on stderr that it skipped. The answer to each shape is
// checked on every platform.
//
// The buffers are the gRPC layer's, the same over every carrier, so h2c alone
// carries it.
import { netAddress, netLocalPort, netRead, netWrite, tcpConnect, tcpListenFlags } from "nish:net"
import { platform } from "nish:process"
import { Suite } from "nish/testing"
import { GRPC_CALL, GRPC_END, GRPC_INTERNAL, GRPC_MESSAGE, GRPC_MORE, GRPC_NOT_FOUND, GRPC_OK, GRPC_UNIMPLEMENTED, GrpcLimits, GrpcServer } from "nish/net/grpc"
import { HttpServer, HttpServerLimits, HttpServerRequest } from "nish/net/http-server"
import { H2_FLAG_END_HEADERS, H2_FLAG_END_STREAM, H2_FRAME_DATA, H2_FRAME_HEADERS, http2WriteData, http2WriteHeaders, http2WriteRstStream } from "nish/net/http2-frame"
import { Http2Config } from "nish/net/http2"
import { Router, RouterLimits } from "nish/net/router"
import { FrameLog, NO_PAD, Wire, ZERO } from "../net_http2/peer"
import { rssKib } from "../net_http_server_h2c_lazy_mixed/peers"

/** The calls before the first reading and before the second. */
const FEW: i32 = 1000
const MANY: i32 = 10000

/** The most the resident set may rise between the two readings, in KiB: a third of 32 bytes a call. */
const CEILING: i64 = 96

/** How many calls are open at once, each on a request index of its own. */
const BATCH: i32 = 32

/** How many request indexes the server has: a connection holds at most a quarter of them. */
const INDEXES: i32 = BATCH * 4

/** The most turns of the server's loop one wait takes, at up to 5 ms each. */
const TURNS: i32 = 1000

/** The longest message the server reads. */
const MOST: i32 = 64

/** Which answer each route's program gives, in the order the routes are added. */
const UNARY: i32 = 0
const STATUS: i32 = 1
const PLAIN: i32 = 2
const ENCODED: i32 = 3
const STREAM: i32 = 4
const BEGUN: i32 = 5
const HELD: i32 = 6
const LAPSED: i32 = 7
const FAILED: i32 = 8
const SUM: i32 = 9
const ECHO: i32 = 10
const QUIET: i32 = 11

/** A status message that is sent as it is, and one that needs escapes and is long enough to outgrow a small buffer. */
const PLAIN_MESSAGE: string = "no such row"
const LONG_MESSAGE: string = "100% é\r\n100% é\r\n100% é\r\n100% é\r\n100% é\r\n100% é\r\n100% é\r\n100% é\r\n100% é\r\n100% é\r\n100% é\r\n100% é\r\n"

/** The server, its routes, and the program answering them. */
class MemoryRig {
  h: HttpServer
  grpc: GrpcServer
  port: i32 = 0
  /** Every reply's message. */
  out: u8[]
  /** The calls to `Held` and `Lapsed`, and those to `Quiet` once they have a reply, waiting for their deadline or their client to pass. */
  held: HttpServerRequest[]
  /** Whether the streamed call at each request index is open. */
  open: boolean[]
  /** How many calls have been held. */
  waited: i32 = 0
  /** How many calls have been answered, by the program or by the gRPC layer for it. */
  done: i32 = 0

  constructor() {
    const router = new Router(new RouterLimits())
    router.add("POST", "/m.S/Unary")
    router.add("POST", "/m.S/Status")
    router.add("POST", "/m.S/Plain")
    router.add("POST", "/m.S/Encoded")
    router.add("POST", "/m.S/Stream")
    router.add("POST", "/m.S/Begun")
    router.add("POST", "/m.S/Held")
    router.add("POST", "/m.S/Lapsed")
    router.add("POST", "/m.S/Failed")
    const sum = router.addRoute("POST", "/m.S/Sum")
    const echo = router.addRoute("POST", "/m.S/Echo")
    const quiet = router.addRoute("POST", "/m.S/Quiet")
    // Every other method: the program answers what it does not implement.
    router.add("POST", "/*")
    const limits = new HttpServerLimits()
    limits.requests = INDEXES
    this.h = new HttpServer(limits, router)
    this.h.streamBody(sum)
    this.h.streamBody(echo)
    this.h.streamBody(quiet)
    const grpcLimits = new GrpcLimits()
    grpcLimits.maxMessage = MOST
    this.grpc = new GrpcServer(this.h, grpcLimits)
    const config = new Http2Config()
    // One shape cancels every call: more resets than a client is otherwise let send.
    config.resetBudget = MANY * 2
    const clear: i32 = tcpListenFlags("127.0.0.1", 0, 16, 2)
    this.h.listenH2c(clear, config, 1)
    this.port = netLocalPort(clear)
    this.out = [toU8(8), toU8(42)]
    this.held = []
    this.open = []
    for (let k: i32 = 0; k < INDEXES; k++) {
      this.open.push(false)
    }
  }

  /** One turn of the server's loop, then the program's answer to every request it took and every held one that is over. */
  step(): void {
    this.h.wait(this.held.length > 0 ? 1 : 5)
    while (this.h.ready()) {
      const r: HttpServerRequest | null = this.h.take()
      if (r === null) {
        break
      }
      if (r.route >= SUM && r.route <= QUIET) {
        this.pump(r)
      } else {
        this.answer(r)
      }
    }
    for (let k: i32 = toI32(this.held.length) - 1; k >= 0; k--) {
      const r: HttpServerRequest = this.held[k]
      // The server hands a stream whose client left to `pump`, which ends it.
      if (this.grpc.expired(r) || (r.route !== QUIET && this.h.hungUp(r))) {
        this.drop(k)
        if (r.route === QUIET) {
          this.grpc.finish(r, GRPC_OK, "")
          this.open[r.index] = false
        } else if (r.route === LAPSED) {
          this.send(r)
        } else {
          this.reply(r)
        }
        this.done = this.done + 1
      }
    }
  }

  /** Leaves `r` unanswered for `settle` to end. */
  private hold(r: HttpServerRequest): void {
    this.held.push(r)
    this.waited = this.waited + 1
  }

  /** Takes the held call at `k` off the list. */
  private drop(k: i32): void {
    this.held[k] = this.held[this.held.length - 1]
    this.held.pop()
  }

  private reply(r: HttpServerRequest): void {
    this.grpc.reply(r, this.out, ZERO, toI32(this.out.length))
  }

  private send(r: HttpServerRequest): void {
    this.grpc.send(r, this.out, ZERO, toI32(this.out.length))
  }

  /** Answers a call whose request is one message. */
  private answer(r: HttpServerRequest): void {
    if (this.grpc.call(r) === GRPC_CALL) {
      switch (r.route) {
        case UNARY:
          this.reply(r)
          break
        case STATUS:
          this.grpc.fail(r, GRPC_NOT_FOUND, "")
          break
        case PLAIN:
          this.grpc.fail(r, GRPC_NOT_FOUND, PLAIN_MESSAGE)
          break
        case ENCODED:
          this.grpc.fail(r, GRPC_INTERNAL, LONG_MESSAGE)
          break
        case STREAM:
          for (let k: i32 = 0; k < 3; k++) {
            this.send(r)
          }
          this.grpc.finish(r, GRPC_OK, "")
          break
        case BEGUN:
          this.send(r)
          this.grpc.finish(r, GRPC_INTERNAL, LONG_MESSAGE)
          break
        case FAILED:
          this.send(r)
          this.grpc.fail(r, GRPC_NOT_FOUND, PLAIN_MESSAGE)
          break
        case HELD:
        case LAPSED:
          this.hold(r)
          return
        default:
          this.grpc.fail(r, GRPC_UNIMPLEMENTED, "")
      }
    }
    this.done = this.done + 1
  }

  /** Reads what a streamed call has in: `Echo` answers each message, `Sum` the end of the stream, and `Quiet` the first message, then waits. */
  private pump(r: HttpServerRequest): void {
    if (!this.open[r.index]) {
      if (this.grpc.open(r) !== GRPC_CALL) {
        this.done = this.done + 1
        return
      }
      this.open[r.index] = true
    }
    for (;;) {
      const got: i32 = this.grpc.next(r)
      if (got === GRPC_MORE) {
        return
      }
      if (got === GRPC_MESSAGE) {
        if (r.route === QUIET) {
          this.send(r)
          this.hold(r)
          return
        }
        if (r.route === ECHO) {
          this.grpc.send(r, this.grpc.messageBytes(r), this.grpc.messageStart(r), this.grpc.messageEnd(r) - this.grpc.messageStart(r))
        }
        continue
      }
      if (got === GRPC_END) {
        if (r.route === SUM) {
          this.reply(r)
        } else {
          this.grpc.finish(r, GRPC_OK, "")
        }
      }
      for (let k: i32 = toI32(this.held.length) - 1; k >= 0; k--) {
        if (this.held[k].index === r.index) {
          this.drop(k)
        }
      }
      this.open[r.index] = false
      this.done = this.done + 1
      return
    }
  }
}

/** One h2c client, which allocates nothing for a call once `log` is off. */
class MemoryClient {
  rig: MemoryRig
  fd: i32 = -1
  /** The next stream to open. */
  stream: i32 = 1
  /** What a batch of calls is written into, and what replies are read into. */
  out: u8[]
  buf: u8[]
  /** The frame being read: its header so far, the bytes of it still to come, and whether it ends its stream. */
  head: u8[]
  have: i32 = 0
  left: i32 = 0
  last: boolean = false
  /** How many streams the server has ended with END_STREAM: a reset is not an answer. */
  ended: i32 = 0
  /** How many DATA bytes have arrived. */
  data: i32 = 0
  /** The sum of every byte of every header block that has arrived, the `date` values left out: the same for each answer that carries the same head and trailers. */
  heads: i64 = 0
  /** The byte `sum` took last, and how many bytes of a `date` value are still to come: -1 before the byte that says. */
  took: i32 = 0
  dated: i32 = 0
  /** Whether the frame being read is a HEADERS frame. */
  heading: boolean = false
  closed: boolean = false
  /** Every frame as text, while `logging`. */
  log: FrameLog
  logging: boolean = true

  constructor(rig: MemoryRig) {
    this.rig = rig
    this.out = new Array<u8>(65536)
    this.buf = new Array<u8>(65536)
    this.head = new Array<u8>(9)
    this.log = new FrameLog()
  }

  /** Connects, sends the preface and SETTINGS, and opens the connection's window for good. */
  connect(): boolean {
    const addr: u8[] = new Array<u8>(18)
    netAddress(addr, "127.0.0.1", this.rig.port)
    this.fd = tcpConnect(addr)
    const none: i32[] = []
    const noValues: i64[] = []
    const wire = new Wire()
    wire.preface()
    wire.settings(none, noValues)
    wire.settingsAck()
    wire.windowUpdate(0, 1073741824)
    const bytes: u8[] = wire.take()
    this.write(bytes, toI32(bytes.length))
    for (let turn: i32 = 0; turn < 20; turn++) {
      this.turn()
    }
    this.log.take()
    return this.fd >= 0 && !this.closed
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

  /** One turn of the server's loop, then every byte waiting on the socket. */
  private turn(): void {
    this.rig.step()
    let n: i32 = netRead(this.fd, this.buf, ZERO, toI32(this.buf.length))
    while (n > 0) {
      if (this.logging) {
        this.log.push(this.buf, ZERO, n)
      }
      this.frames(n)
      n = netRead(this.fd, this.buf, ZERO, toI32(this.buf.length))
    }
    if (n === 0) {
      this.closed = true
    }
  }

  /** Counts the streams `buf[0, n)` ends and the DATA bytes in it, and sums its header blocks. */
  private frames(n: i32): void {
    let at: i32 = 0
    while (at < n) {
      if (this.left > 0) {
        const piece: i32 = this.left < n - at ? this.left : n - at
        for (let k: i32 = at; this.heading && k < at + piece; k++) {
          this.sum(toI32(this.buf[k]))
        }
        at = at + piece
        this.left = this.left - piece
      } else {
        this.head[this.have] = this.buf[at]
        at = at + 1
        this.have = this.have + 1
        if (this.have < 9) {
          continue
        }
        this.have = 0
        this.left = (toI32(this.head[0]) << 16) | (toI32(this.head[1]) << 8) | toI32(this.head[2])
        const type: i32 = toI32(this.head[3])
        const flagged: boolean = (toI32(this.head[4]) & H2_FLAG_END_STREAM) !== 0
        this.heading = type === H2_FRAME_HEADERS
        this.last = flagged && (type === H2_FRAME_DATA || this.heading)
        if (type === H2_FRAME_DATA) {
          this.data = this.data + this.left
        }
      }
      if (this.left === 0 && this.last) {
        this.ended = this.ended + 1
        this.last = false
      }
    }
  }

  /**
   * Adds one byte of a header block to `heads`, unless it belongs to a `date`
   * value, which changes with the second. The server writes that field as a
   * literal without indexing whose name is entry 33 of the static table: the
   * bytes 15 and 18, then the value's length under a Huffman flag (RFC 7541 §6.2.2).
   */
  private sum(b: i32): void {
    if (this.dated < 0) {
      this.dated = b & 127
    } else if (this.dated > 0) {
      this.dated = this.dated - 1
    } else {
      this.heads = this.heads + toI64(b)
      this.dated = this.took === 15 && b === 18 ? -1 : 0
    }
    this.took = b
  }

  /** Turns the server's loop until it has answered `done` calls and, unless they were cancelled, ended `ended` streams. */
  private settle(done: i32, ended: i32): boolean {
    for (let turn: i32 = 0; turn < TURNS && (this.rig.done < done || this.ended < ended) && !this.closed; turn++) {
      this.turn()
    }
    return this.rig.done === done && this.ended >= ended
  }

  /** `calls` calls of `shape`, `BATCH` at a time, each batch answered before the next is sent; false when one never was. */
  run(shape: Shape, calls: i32): boolean {
    let left: i32 = calls
    while (left > 0) {
      const batch: i32 = left < BATCH ? left : BATCH
      const first: i32 = this.stream
      const done: i32 = this.rig.done + batch
      const ended: i32 = this.ended + (shape.cancels ? 0 : batch)
      let at: i32 = 0
      for (let k: i32 = 0; k < batch; k++) {
        at = http2WriteHeaders(this.out, at, this.stream, shape.block, ZERO, toI32(shape.block.length), H2_FLAG_END_HEADERS, NO_PAD)
        at = http2WriteData(this.out, at, this.stream, shape.body, ZERO, toI32(shape.body.length), shape.ends ? H2_FLAG_END_STREAM : 0, NO_PAD)
        this.stream = this.stream + 2
      }
      this.write(this.out, at)
      if (shape.cancels) {
        for (let turn: i32 = 0; turn < TURNS && toI32(this.rig.held.length) < batch && !this.closed; turn++) {
          this.turn()
        }
        at = 0
        for (let k: i32 = 0; k < batch; k++) {
          at = http2WriteRstStream(this.out, at, first + 2 * k, 8)
        }
        this.write(this.out, at)
      }
      if (!this.settle(done, ended)) {
        return false
      }
      left = left - batch
    }
    return true
  }
}

/** One kind of call: its header block, its body, and what its answer must hold. */
class Shape {
  name: string
  block: u8[]
  body: u8[]
  /** Text the answer's frames hold, or empty for a cancelled call, which gets no status. */
  want: string
  /** Whether the client cancels each call once the program has it. */
  cancels: boolean = false
  /** Whether the client ends its half of the stream with the body. */
  ends: boolean = true
  /** Whether the program holds each call before it is over. */
  waits: boolean = false

  /** A call to `method` of content type `type` whose body is `body`, with `grpc-timeout: timeout` unless that is empty. */
  constructor(name: string, method: string, timeout: string, body: u8[], want: string, type: string = "application/grpc") {
    this.name = name
    const pairs: string[] = [":method", "POST", ":scheme", "http", ":path", `/m.S/${method}`, ":authority", "example.com", "content-type", type, "te", "trailers"]
    if (timeout.length > 0) {
      pairs.push("grpc-timeout")
      pairs.push(timeout)
    }
    this.block = new Wire().block(pairs)
    this.body = body
    this.want = want
  }
}

/** `count` messages of `n` bytes, each prefixed with `flag` and its length. */
const messages = (count: i32, flag: i32, n: i32): u8[] => {
  const out: u8[] = []
  for (let k: i32 = 0; k < count; k++) {
    out.push(toU8(flag))
    out.push(toU8(0))
    out.push(toU8(0))
    out.push(toU8(0))
    out.push(toU8(n))
    for (let b: i32 = 0; b < n; b++) {
      out.push(toU8(65))
    }
  }
  return out
}

/** Checks one call of `shape` on a new server, then the resident set after `FEW` and after `MANY` more. */
const measure = (t: Suite, shape: Shape): void => {
  const c = new MemoryClient(new MemoryRig())
  const connected: boolean = c.connect()
  const answered: boolean = connected && c.run(shape, 1)
  const answer: string = c.log.take()
  const right: boolean = answered && (shape.want.length === 0 ? answer.indexOf("grpc-status") < 0 : answer.indexOf(shape.want) >= 0)
  t.ok(right ? `${shape.name}: answered` : `${shape.name}: answered (got ${answer})`, right)
  c.logging = false
  const each: i32 = c.data
  const head: i64 = c.heads
  const few: boolean = right && c.run(shape, FEW)
  const before: i64 = rssKib()
  const many: boolean = few && c.run(shape, MANY - FEW)
  const after: i64 = rssKib()
  // A call may be cancelled, or a stream found past its deadline, before its message goes out.
  const varies: boolean = shape.cancels || !shape.ends
  // Every other answer brings the message bytes, the head and the status of the checked one, whatever its date.
  t.ok(`${shape.name}: ${MANY} calls answered`, many && (varies || (c.data === each * (MANY + 1) && c.heads === head * toI64(MANY + 1))))
  if (shape.waits || shape.cancels) {
    // A call that arrives past its deadline is never held. Half of them held is still growth the ceiling catches.
    t.ok(`${shape.name}: the program held them`, c.rig.waited >= MANY / 2)
  }
  if (platform === "linux") {
    console.error(`${shape.name}: ${before} KiB at ${FEW} calls, ${after} KiB at ${MANY}`)
  }
  t.ok(`${shape.name}: at most ${CEILING} KiB more at ${MANY} calls than at ${FEW}`, many && before >= 0 && after >= 0 && after - before <= CEILING)
}

export const main = (): i32 => {
  const t = new Suite("grpc memory")
  if (platform !== "linux") {
    console.error(`resident set: skipped, not measured on ${platform} (no VmRSS)`)
  }
  // The first reading and the first line on stderr bring in pages of their own.
  console.error(`resident set: ${rssKib()} KiB at the start`)
  const one: u8[] = messages(1, 0, 2)
  const three: u8[] = messages(3, 0, 2)
  const long: u8[] = messages(1, 0, MOST + 1)
  const compressed: u8[] = messages(1, 1, 2)
  const malformed: u8[] = messages(1, 2, 2)
  // A message, then one whose flag byte is neither 0 nor 1.
  const turned: u8[] = messages(1, 0, 2)
  for (const b of malformed) {
    turned.push(b)
  }
  // A message whose last byte never comes.
  const cut: u8[] = messages(1, 0, 2)
  cut.pop()

  measure(t, new Shape("unary", "Unary", "", one, "grpc-status=0"))
  measure(t, new Shape("client streaming", "Sum", "", three, "grpc-status=0"))
  measure(t, new Shape("server streaming", "Stream", "", one, "grpc-status=0"))
  measure(t, new Shape("two-way streaming", "Echo", "", three, "grpc-status=0"))
  measure(t, new Shape("a stream of no messages", "Echo", "", [], "grpc-status=0"))
  measure(t, new Shape("an unknown method", "Nothing", "", one, "grpc-status=12"))
  measure(t, new Shape("a malformed message", "Unary", "", malformed, "grpc-status=13"))
  measure(t, new Shape("a malformed message, streamed", "Echo", "", malformed, "grpc-status=13"))
  measure(t, new Shape("a malformed message after a reply", "Echo", "", turned, "grpc-status=13"))
  measure(t, new Shape("a stream that ends inside a message", "Echo", "", cut, "grpc-status=13"))
  measure(t, new Shape("a compressed message", "Unary", "", compressed, "grpc-status=12"))
  measure(t, new Shape("a compressed message, streamed", "Echo", "", compressed, "grpc-status=12"))
  measure(t, new Shape("a message over the limit", "Unary", "", long, "grpc-status=8"))
  measure(t, new Shape("a message over the limit, streamed", "Echo", "", long, "grpc-status=8"))
  measure(t, new Shape("a malformed timeout", "Unary", "1x", one, "grpc-status=13"))
  measure(t, new Shape("a deadline passed on arrival", "Unary", "1n", one, "grpc-status=4"))
  const late = new Shape("a deadline passed before the reply", "Held", "3m", one, "grpc-status=4")
  late.waits = true
  measure(t, late)
  const lapsed = new Shape("a deadline passed before the first message", "Lapsed", "3m", one, "grpc-status=4")
  lapsed.waits = true
  measure(t, lapsed)
  measure(t, new Shape("a status", "Status", "", one, "grpc-status=5"))
  measure(t, new Shape("a status with a message", "Plain", "", one, "grpc-status=5 grpc-message=no such row"))
  measure(t, new Shape("a status with a long, escaped message", "Encoded", "", one, "grpc-status=13 grpc-message="))
  measure(t, new Shape("a status with a message after a reply", "Begun", "", one, "grpc-status=13 grpc-message="))
  measure(t, new Shape("a failure after a reply", "Failed", "", one, "grpc-status=5 grpc-message=no such row"))
  measure(t, new Shape("another content type", "Unary", "", one, ":status=415", "text/plain"))
  measure(t, new Shape("another content type, streamed", "Echo", "", one, ":status=415", "text/plain"))
  const quiet = new Shape("a deadline passed in a stream", "Quiet", "3m", one, "grpc-status=4")
  quiet.ends = false
  quiet.waits = true
  measure(t, quiet)
  const cancelled = new Shape("a cancelled call", "Held", "", one, "")
  cancelled.cancels = true
  measure(t, cancelled)
  const left = new Shape("a cancelled stream", "Quiet", "", one, "")
  left.cancels = true
  left.ends = false
  measure(t, left)

  return t.done()
}
