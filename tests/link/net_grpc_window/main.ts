// gRPC replies that wait for the client's flow-control window. A call's
// messages can all be under way before the first byte of them leaves, and its
// status waits behind them, so what the server still has to read must not be
// written again by a later message, by another call, or by the next call at
// the same request index.
//
// The client opens each stream with a window of zero bytes and then lets a few
// bytes through at a time, keeps every DATA byte, and compares the whole of
// each answer with the one it must be: every length prefix, every message and
// the status message after them.
import { netAddress, netLocalPort, netRead, netWrite, tcpConnect, tcpListenFlags } from "nish:net"
import { equalBytes } from "nish/bytes"
import { Suite } from "nish/testing"
import { GRPC_CALL, GRPC_DEADLINE_EXCEEDED, GRPC_INTERNAL, GRPC_OK, GrpcLimits, GrpcServer } from "nish/net/grpc"
import { HttpServer, HttpServerLimits, HttpServerRequest } from "nish/net/http-server"
import { H2_FLAG_END_HEADERS, H2_FLAG_END_STREAM, H2_FRAME_DATA, H2_FRAME_HEADERS, H2_FRAME_RST_STREAM, http2ParseFrame, http2ReadHeader, Http2Frame, http2WriteData, http2WriteHeaders, http2WriteRstStream, http2WriteWindowUpdate } from "nish/net/http2-frame"
import { HpackDecoder } from "nish/net/hpack"
import { Http2Config } from "nish/net/http2"
import { Router, RouterLimits } from "nish/net/router"
import { NO_PAD, Wire, ZERO } from "../net_http2/peer"

/** Turns of the server's loop to wait before giving up. */
const TURNS: i32 = 2000

/** The SETTINGS parameter for a new stream's window. */
const INITIAL_WINDOW: i32 = 4

/** The lengths of call `call`'s messages: none is another's, and one is empty. */
const lengths = (call: i32): i32[] => [1 + call, 260 + 7 * call, 0, 90 + 11 * call, 5]

/** The status that ends call `call`: 13, 12, 11, 10. */
const statusOf = (call: i32): i32 => GRPC_INTERNAL - call

/** The letters that end call `call`'s status message: each another length than the call before it. */
const tail = (call: i32): string => {
  const more: i32[] = [3, 0, 5, 1]
  let out: string = "abcdefgh"
  for (let k: i32 = 0; k < more[call]; k++) {
    out = `${out}abcdefgh`
  }
  return out
}

/** The status message that ends call `call`, with bytes that need escapes. */
const reason = (call: i32): string => `call ${call}: 100% é ${tail(call)}`

/** `reason(call)` as `grpc-message` carries it. */
const escaped = (call: i32): string => `call ${call}: 100%25 %C3%A9 ${tail(call)}`

/** Message `k` of call `call`: a letter no neighbouring message or call uses. */
const messageOf = (call: i32, k: i32, n: i32): u8[] => {
  const out: u8[] = []
  for (let b: i32 = 0; b < n; b++) {
    out.push(toU8(65 + (5 * call + k)))
  }
  return out
}

/** Every DATA byte call `call`'s answer must hold: each message after its length prefix. */
const wanted = (call: i32): u8[] => {
  const out: u8[] = []
  const sizes: i32[] = lengths(call)
  for (let k: i32 = 0; k < toI32(sizes.length); k++) {
    const n: i32 = sizes[k]
    out.push(toU8(0))
    out.push(toU8(0))
    out.push(toU8(0))
    out.push(toU8(n >> 8))
    out.push(toU8(n & 255))
    for (const b of messageOf(call, k, n)) {
      out.push(b)
    }
  }
  return out
}

/** `bytes` as text. */
const text = (bytes: u8[]): string => String.fromBytes(bytes, ZERO, toI32(bytes.length))

/** Whether `a` and `b` hold the same bytes. */
const same = (a: u8[], b: u8[]): boolean => a.length === b.length && equalBytes(a, ZERO, b, ZERO, toI32(a.length))

/** The server and the program answering it: calls are numbered from 0 in the order they arrive. */
class WindowRig {
  h: HttpServer
  grpc: GrpcServer
  port: i32 = 0
  /** The request index of each call taken. */
  indexes: i32[]
  /** The one call to `/m.S/Late`, its messages sent, waiting for its deadline. */
  late: HttpServerRequest[]

  constructor(requests: i32) {
    const router = new Router(new RouterLimits())
    router.add("POST", "/m.S/Full")
    router.add("POST", "/m.S/Late")
    router.add("POST", "/m.S/Bare")
    const limits = new HttpServerLimits()
    limits.requests = requests
    this.h = new HttpServer(limits, router)
    this.grpc = new GrpcServer(this.h, new GrpcLimits())
    const clear: i32 = tcpListenFlags("127.0.0.1", 0, 16, 2)
    this.h.listenH2c(clear, new Http2Config(), 1)
    this.port = netLocalPort(clear)
    this.indexes = []
    this.late = []
  }

  /** One turn of the server's loop and the program's answers: `Full` sends every message and its status at once, and `Bare` the same with no status message. */
  step(): void {
    this.h.wait(1)
    while (this.h.ready()) {
      const r: HttpServerRequest | null = this.h.take()
      if (r === null) {
        break
      }
      const call: i32 = toI32(this.indexes.length)
      this.indexes.push(r.index)
      if (this.grpc.call(r) !== GRPC_CALL) {
        continue
      }
      const sizes: i32[] = lengths(call)
      for (let k: i32 = 0; k < toI32(sizes.length); k++) {
        this.grpc.send(r, messageOf(call, k, sizes[k]), ZERO, sizes[k])
      }
      if (r.route === 1) {
        this.late.push(r)
      } else {
        this.grpc.finish(r, statusOf(call), r.route === 2 ? "" : reason(call))
      }
    }
    if (this.late.length > 0) {
      const r: HttpServerRequest = this.late[0]
      if (this.grpc.expired(r)) {
        this.late.pop()
        this.grpc.finish(r, GRPC_OK, "too late to be sent")
      }
    }
  }
}

/** What the client has of one stream. */
class Answer {
  data: u8[]
  status: string = ""
  message: string = ""
  ended: boolean = false
  /** The most DATA bytes a frame may still bring, and whether one brought more. */
  window: i32 = 0
  overrun: boolean = false

  constructor() {
    this.data = []
  }
}

/** One h2c client whose streams start with a window of zero bytes. */
class WindowClient {
  rig: WindowRig
  fd: i32
  out: u8[]
  buf: u8[]
  /** Bytes not yet a whole frame. */
  pending: u8[]
  frame: Http2Frame
  dec: HpackDecoder
  /** The answer on stream `2 * k + 1`, for each stream opened. */
  answers: Answer[]

  constructor(rig: WindowRig) {
    this.rig = rig
    this.out = new Array<u8>(4096)
    this.buf = new Array<u8>(16384)
    this.pending = []
    this.frame = new Http2Frame()
    this.dec = new HpackDecoder(4096, 1000000)
    this.answers = []
    const addr: u8[] = new Array<u8>(18)
    netAddress(addr, "127.0.0.1", rig.port)
    this.fd = tcpConnect(addr)
    const ids: i32[] = [INITIAL_WINDOW]
    const values: i64[] = [0]
    const wire = new Wire()
    wire.preface()
    wire.settings(ids, values)
    wire.settingsAck()
    const bytes: u8[] = wire.take()
    this.write(bytes, toI32(bytes.length))
    for (let turn: i32 = 0; turn < 20; turn++) {
      this.turn()
    }
  }

  /** Sends `bytes[0, n)`, turning the server's loop while the socket is not writable. */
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

  /** One turn of the server's loop, then every frame waiting on the socket. */
  turn(): void {
    this.rig.step()
    let n: i32 = netRead(this.fd, this.buf, ZERO, toI32(this.buf.length))
    while (n > 0) {
      for (let k: i32 = 0; k < n; k++) {
        this.pending.push(this.buf[k])
      }
      n = netRead(this.fd, this.buf, ZERO, toI32(this.buf.length))
    }
    const f: Http2Frame = this.frame
    const have: i32 = toI32(this.pending.length)
    let at: i32 = 0
    while (http2ReadHeader(f, this.pending, at, have - at) && have - at >= 9 + f.length) {
      http2ParseFrame(f, this.pending, at, 16777215)
      this.take(f)
      at = at + 9 + f.length
    }
    this.pending = this.pending.slice(at)
  }

  /** Keeps what one frame of an answer brought. */
  private take(f: Http2Frame): void {
    const k: i32 = (f.streamId - 1) >> 1
    if (f.streamId < 1 || k >= toI32(this.answers.length)) {
      return
    }
    const a: Answer = this.answers[k]
    if (f.type === H2_FRAME_DATA) {
      for (let b: i32 = 0; b < f.contentLength; b++) {
        a.data.push(this.pending[f.contentStart + b])
      }
      a.window = a.window - f.contentLength
      a.overrun = a.overrun || a.window < 0
    } else if (f.type === H2_FRAME_HEADERS) {
      this.dec.decode(this.pending, f.contentStart, f.contentLength)
      for (let i: i32 = 0; i < toI32(this.dec.names.length) && i < toI32(this.dec.values.length); i++) {
        const name: string = text(this.dec.names[i])
        if (name === "grpc-status") {
          a.status = text(this.dec.values[i])
        } else if (name === "grpc-message") {
          a.message = text(this.dec.values[i])
        }
      }
    }
    if (f.type === H2_FRAME_RST_STREAM || ((f.type === H2_FRAME_DATA || f.type === H2_FRAME_HEADERS) && f.has(H2_FLAG_END_STREAM))) {
      a.ended = true
    }
  }

  /** Opens a stream with a one-message call to `method`, after resetting stream `reset` in the same write unless it is 0. */
  call(method: string, timeout: string, reset: i32): Answer {
    const pairs: string[] = [":method", "POST", ":scheme", "http", ":path", `/m.S/${method}`, ":authority", "example.com", "content-type", "application/grpc", "te", "trailers"]
    if (timeout.length > 0) {
      pairs.push("grpc-timeout")
      pairs.push(timeout)
    }
    const block: u8[] = new Wire().block(pairs)
    const body: u8[] = [toU8(0), toU8(0), toU8(0), toU8(0), toU8(0)]
    const stream: i32 = 2 * toI32(this.answers.length) + 1
    const answer = new Answer()
    this.answers.push(answer)
    let at: i32 = 0
    if (reset > 0) {
      at = http2WriteRstStream(this.out, at, reset, 8)
    }
    at = http2WriteHeaders(this.out, at, stream, block, ZERO, toI32(block.length), H2_FLAG_END_HEADERS, NO_PAD)
    at = http2WriteData(this.out, at, stream, body, ZERO, toI32(body.length), H2_FLAG_END_STREAM, NO_PAD)
    this.write(this.out, at)
    return answer
  }

  /** Turns the server's loop until the program has taken `calls` calls, and once more for their answers' heads. */
  taken(calls: i32): boolean {
    for (let turn: i32 = 0; turn < TURNS && toI32(this.rig.indexes.length) < calls; turn++) {
      this.turn()
    }
    this.turn()
    return toI32(this.rig.indexes.length) === calls
  }

  /** Lets `step` more bytes through on every stream from answer `from` on, again and again, until each has ended. */
  drain(from: i32, step: i32): boolean {
    for (let turn: i32 = 0; turn < TURNS; turn++) {
      let at: i32 = 0
      for (let k: i32 = from; k < toI32(this.answers.length); k++) {
        if (!this.answers[k].ended) {
          this.answers[k].window = this.answers[k].window + step
          at = http2WriteWindowUpdate(this.out, at, 2 * k + 1, step)
        }
      }
      if (at === 0) {
        return true
      }
      this.write(this.out, at)
      this.turn()
    }
    return false
  }
}

/** Checks that `a` is all of call `call`'s answer, ended by `status` and by `message`. */
const whole = (t: Suite, name: string, a: Answer, call: i32, status: i32, message: string): void => {
  t.ok(`${name}: every byte of its messages`, same(a.data, wanted(call)))
  t.ok(`${name}: nothing past the window`, !a.overrun)
  t.ok(`${name}: its status`, a.status === `${status}`)
  t.ok(`${name}: its message`, a.message === message)
}

/** One call whose five messages and status all wait, let through three bytes at a time. */
const slowly = (t: Suite): void => {
  const c = new WindowClient(new WindowRig(4))
  const a: Answer = c.call("Full", "", 0)
  t.ok("a slow reader: the call is taken", c.taken(1))
  t.ok("a slow reader: nothing leaves on a closed window", a.data.length === 0 && !a.ended)
  t.ok("a slow reader: the answer ends", c.drain(0, 3))
  whole(t, "a slow reader", a, 0, statusOf(0), escaped(0))
}

/** Four calls to `method` at once, every one answered before a byte of any leaves: each has a status of its own, and a status message too unless they are `Bare`. */
const together = (t: Suite, name: string, method: string): void => {
  const c = new WindowClient(new WindowRig(16))
  for (let k: i32 = 0; k < 4; k++) {
    c.call(method, "", 0)
  }
  t.ok(`${name}: all are taken`, c.taken(4))
  t.ok(`${name}: every answer ends`, c.drain(0, 7))
  for (let k: i32 = 0; k < 4; k++) {
    whole(t, `${name}, call ${k}`, c.answers[k], k, statusOf(k), method === "Bare" ? "" : escaped(k))
  }
}

/** Four calls one after another at one index: each status and status message is the call's own, whatever the one before it left. */
const inTurn = (t: Suite): void => {
  const c = new WindowClient(new WindowRig(4))
  for (let k: i32 = 0; k < 4; k++) {
    const bare: boolean = k === 1
    c.call(bare ? "Bare" : "Full", "", 0)
    t.ok(`one after another, call ${k}: it is taken`, c.taken(k + 1))
    if (k > 0) {
      t.ok(`one after another, call ${k}: at the first one's index`, c.rig.indexes[k] === c.rig.indexes[0])
    }
    t.ok(`one after another, call ${k}: the answer ends`, c.drain(k, 50))
    whole(t, `one after another, call ${k}`, c.answers[k], k, statusOf(k), bare ? "" : escaped(k))
  }
}

/** A call at the index of one the client reset while its messages and status waited. */
const afterReset = (t: Suite): void => {
  const c = new WindowClient(new WindowRig(4))
  const first: Answer = c.call("Full", "", 0)
  t.ok("after a reset: the first call is taken", c.taken(1))
  c.call("Full", "", 1)
  t.ok("after a reset: the second call is taken", c.taken(2))
  t.ok("after a reset: the second call has the first one's index", c.rig.indexes[1] === c.rig.indexes[0])
  t.ok("after a reset: the second answer ends", c.drain(1, 3))
  whole(t, "after a reset", c.answers[1], 1, statusOf(1), escaped(1))
  t.ok("after a reset: nothing more of the first", first.data.length === 0 && first.status === "")
}

/** A call at the index of one whose deadline passed while its messages waited. */
const afterDeadline = (t: Suite): void => {
  const c = new WindowClient(new WindowRig(4))
  // The messages must be queued before this passes, however slow the machine.
  const first: Answer = c.call("Late", "500m", 0)
  t.ok("after a deadline: the first call is taken", c.taken(1))
  for (let turn: i32 = 0; turn < TURNS && c.rig.late.length > 0; turn++) {
    c.turn()
  }
  t.ok("after a deadline: the first answer ends", c.drain(0, 50))
  whole(t, "after a deadline, the first call", first, 0, GRPC_DEADLINE_EXCEEDED, "")
  c.call("Full", "", 0)
  t.ok("after a deadline: the second call is taken", c.taken(2))
  t.ok("after a deadline: the second call has the first one's index", c.rig.indexes[1] === c.rig.indexes[0])
  t.ok("after a deadline: the second answer ends", c.drain(1, 3))
  whole(t, "after a deadline", c.answers[1], 1, statusOf(1), escaped(1))
}

export const main = (): i32 => {
  const t = new Suite("grpc window")
  slowly(t)
  together(t, "four calls at once", "Full")
  together(t, "four calls at once with no status message", "Bare")
  inTurn(t)
  afterReset(t)
  afterDeadline(t)
  return t.done()
}
