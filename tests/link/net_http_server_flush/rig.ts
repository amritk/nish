// The server and the clients of `net_http_server_flush`, its write count and
// `net_websocket_batch`: one `HttpServer` whose program holds every request
// it is handed until the test answers it, and clients in the same process
// that read without turning the server's loop, so a test can tell an answer
// that left by itself from one that waited for the next turn.
import {
  netAddress,
  netClose,
  netLocalPort,
  netRead,
  netWrite,
  pollAdd,
  pollCreate,
  pollWait,
  tcpConnect,
  tcpListen,
} from "nish:net"
import { HttpServer, HttpServerLimits, HttpServerRequest } from "nish/net/http-server"
import { Http1Config } from "nish/net/http1-server"
import { Http2Config } from "nish/net/http2"
import { Router, RouterLimits } from "nish/net/router"
import { WS_OP_BINARY } from "nish/net/websocket"
import { clientFrame, handshake } from "../net_http_server_ws/client"
import { FrameLog, textAt } from "../net_http2/peer"
import { ascii } from "../net_tls_record_common/bytes"

/** What `netRead` answers when nothing is waiting on a non-blocking socket. */
const WOULD_BLOCK: i32 = -11
/** How long a client waits for bytes that need no turn of the server, in milliseconds: past it they are not coming. */
const PATIENCE: i32 = 2000
/** How many turns of the server's loop a test waits through. */
const TURNS: i32 = 400

/** How many times `part` is in `text`. */
export const countOf = (text: string, part: string): i32 => {
  let n: i32 = 0
  let rest: string = text
  let at: i32 = rest.indexOf(part)
  while (at >= 0) {
    n = n + 1
    rest = rest.slice(at + 1)
    at = rest.indexOf(part)
  }
  return n
}

/** When a wait of `PATIENCE` ms that starts now ends. */
const deadline = (): i64 => monotonicNanos() + toI64(PATIENCE) * toI64(1000000)

/** `n` pipelined GETs. */
export const pipelined = (n: i32): u8[] => {
  const all: string[] = []
  for (let k: i32 = 0; k < n; k++) {
    all.push("GET / HTTP/1.1\r\nHost: localhost\r\n\r\n")
  }
  return ascii(all.join(""))
}

/** `n` binary messages of `size` bytes, as one run of bytes. */
export const batch = (n: i32, size: i32): u8[] => {
  const all: u8[] = []
  const one: u8[] = clientFrame(true, WS_OP_BINARY, new Array<u8>(size), true)
  for (let k: i32 = 0; k < n; k++) {
    for (const b of one) {
      all.push(b)
    }
  }
  return all
}

/** The server, its HTTP/1.1 and h2c listeners, and the requests its program holds. */
export class FlushRig {
  h: HttpServer
  port: i32 = 0
  h2cPort: i32 = 0
  /** Every request handed over and not yet answered by the test, in order. */
  held: HttpServerRequest[]
  /** The content type and the field name and value the answers use. */
  text: u8[]
  name: u8[]
  value: u8[]

  /** A server with `slots` connections on each listener, each with `output` bytes of output. */
  constructor(slots: i32, output: i32) {
    const router = new Router(new RouterLimits())
    router.add("GET", "/")
    const limits = new HttpServerLimits()
    // The default holds 1024 requests, which a test of more connections than that would wait on.
    limits.requests = slots * 2 > limits.requests ? slots * 2 : limits.requests
    this.h = new HttpServer(limits, router)
    // An upload's body comes in pieces over h2c, each handed back with `consume`.
    this.h.streamBody(router.addRoute("POST", "/"))
    const h1 = new Http1Config()
    h1.outputSize = output
    const plain: i32 = tcpListen("127.0.0.1", 0, 1024)
    this.h.listenHttp1(plain, h1, slots)
    this.port = netLocalPort(plain)
    const h2 = new Http2Config()
    h2.outputSize = output
    const clear: i32 = tcpListen("127.0.0.1", 0, 16)
    this.h.listenH2c(clear, h2, slots)
    this.h2cPort = netLocalPort(clear)
    this.held = []
    this.text = ascii("text/plain")
    this.name = ascii("x-fill")
    this.value = new Array<u8>(70000)
    this.value.fill(toU8(120))
  }

  /** One turn of the loop, at most `wait` ms; what it hands over goes to `held`. */
  step(wait: i32): void {
    this.h.wait(wait)
    this.collect()
  }

  /** Takes what is ready into `held`: a turn's, or what an answer let the server read next. */
  collect(): void {
    while (this.h.ready()) {
      const r: HttpServerRequest | null = this.h.take()
      if (r === null) {
        break
      }
      this.held.push(r)
    }
  }

  /** Turns the loop until `n` requests are held; whether they are. */
  hold(n: i32): boolean {
    for (let turn: i32 = 0; turn < TURNS && toI32(this.held.length) < n; turn++) {
      this.step(5)
    }
    return toI32(this.held.length) === n
  }

  /** The oldest request held, no longer held. */
  first(): HttpServerRequest {
    const r: HttpServerRequest = this.held[0]
    this.held = this.held.slice(1)
    return r
  }

  /** Answers the oldest request held 200 with `n` bytes of `x`, and collects what that let the server read. */
  answer(n: i32): i32 {
    const sent: i32 = this.h.send(this.first(), 200, this.text, this.value, 0, n)
    this.collect()
    return sent
  }

  /** Answers the oldest request held 200 with no body and one field of `n` bytes, and collects as `answer` does. */
  answerHead(n: i32): i32 {
    const r: HttpServerRequest = this.first()
    const value: u8[] = this.value.slice(0, n)
    const sent: i32 = this.h.start(r, 200, [this.name], [value], 0)
    if (sent === 0) {
      this.h.end(r)
    }
    this.collect()
    return sent
  }

  /** Answers the oldest request held with more fields than a response may carry, which ends it without one. */
  spoil(): i32 {
    const names: u8[][] = []
    const values: u8[][] = []
    for (let k: i32 = 0; k < 40; k++) {
      names.push(this.name)
      values.push(this.text)
    }
    const r: HttpServerRequest = this.first()
    const sent: i32 = this.h.start(r, 200, names, values, 0)
    this.h.end(r)
    this.collect()
    return sent
  }
}

/** Echoes the message `r` holds and hands it back; what `sendFrame` answered. */
export const echo = (rig: FlushRig, r: HttpServerRequest): i32 => {
  const sent: i32 = rig.h.sendFrame(r, true, r.opcode, r.messageData, r.messageStart, r.messageLength)
  rig.h.received(r)
  rig.collect()
  return sent
}

/** A TCP client that reads only what is there, or waits for it on a loop of its own. */
export class Conn {
  fd: i32
  /** The client's own loop, opened by the first `idle`: most of a thousand clients never wait. */
  loop: i32 = -1
  events: i32[]
  buf: u8[]
  got: u8[]
  closed: boolean = false

  constructor(port: i32) {
    const addr: u8[] = new Array<u8>(18)
    netAddress(addr, "127.0.0.1", port)
    this.fd = tcpConnect(addr)
    this.events = new Array<i32>(8)
    this.buf = new Array<u8>(65536)
    this.got = []
  }

  /** Waits for this client's socket alone, at most 50 ms: the server does not turn. */
  idle(): void {
    if (this.loop < 0) {
      this.loop = pollCreate()
      pollAdd(this.loop, this.fd, 1, 0)
    }
    pollWait(this.loop, this.events, 50)
  }

  /** Sends all of `bytes`, with at most `PATIENCE` ms for the connect and a full socket; whether they went. */
  say(bytes: u8[]): boolean {
    const n: i32 = toI32(bytes.length)
    let sent: i32 = 0
    const until: i64 = deadline()
    while (sent < n && monotonicNanos() < until) {
      const w: i32 = netWrite(this.fd, bytes, sent, n - sent)
      if (w > 0) {
        sent = sent + w
      }
    }
    return sent === n
  }

  /** Reads what has already come; how many bytes are read and not taken. */
  now(): i32 {
    let n: i32 = netRead(this.fd, this.buf, 0, toI32(this.buf.length))
    while (n > 0) {
      for (let k: i32 = 0; k < n && k < toI32(this.buf.length); k++) {
        this.got.push(this.buf[k])
      }
      n = netRead(this.fd, this.buf, 0, toI32(this.buf.length))
    }
    if (n !== WOULD_BLOCK) {
      this.closed = true
    }
    return toI32(this.got.length)
  }

  /** `now`, after giving bytes on their way up to 50 ms to come: 0 says that none were sent. */
  still(): i32 {
    this.idle()
    return this.now()
  }

  /** Waits, without turning the server, until `n` bytes are read and not taken; how many are. */
  bytes(n: i32): i32 {
    const until: i64 = deadline()
    while (this.now() < n && !this.closed && monotonicNanos() < until) {
      this.idle()
    }
    return toI32(this.got.length)
  }

  /** What has been read, as text. */
  seen(): string {
    return textAt(this.got, 0, toI32(this.got.length))
  }

  /** Waits, without turning the server, until `n` of `part` have come; whether they did. */
  comes(part: string, n: i32): boolean {
    const until: i64 = deadline()
    this.now()
    while (countOf(this.seen(), part) < n && !this.closed && monotonicNanos() < until) {
      this.idle()
      this.now()
    }
    return countOf(this.seen(), part) === n
  }

  close(): void {
    netClose(this.fd)
    if (this.loop >= 0) {
      netClose(this.loop)
    }
  }
}

/** A WebSocket client on `rig`'s HTTP/1.1 listener, and the request the program holds for it. */
export class Ws {
  conn: Conn
  /** The program's side of the WebSocket. */
  r: HttpServerRequest
  /** Whether the handshake was accepted and answered. */
  open: boolean

  constructor(rig: FlushRig) {
    this.conn = new Conn(rig.port)
    this.conn.say(handshake("/"))
    rig.hold(toI32(rig.held.length) + 1)
    this.r = rig.held[toI32(rig.held.length) - 1]
    rig.held = rig.held.slice(0, toI32(rig.held.length) - 1)
    const accepted: boolean = rig.h.acceptWebSocket(this.r, "") === 0
    this.open = accepted && this.conn.comes("\r\n\r\n", 1)
    this.conn.got = []
  }

  /** Whether all the messages read so far are `n` binary ones of `size` bytes, and `n` of them came with no turn of the server. */
  comes(n: i32, size: i32): boolean {
    const head: i32 = size < 126 ? 2 : 4
    const want: i32 = n * (head + size)
    let whole: boolean = this.conn.bytes(want) === want
    const got: u8[] = this.conn.got
    for (let k: i32 = 0; k < toI32(got.length); k = k + head + size) {
      whole = whole && got[k] === toU8(130)
    }
    return whole
  }
}

/** Reads `conn`'s bytes as HTTP/2 frames, without turning the server. */
export class Frames {
  conn: Conn
  log: FrameLog

  constructor(conn: Conn) {
    this.conn = conn
    this.log = new FrameLog()
  }

  /** Renders what has already come; how many of the frames seen since `clear` hold `part`. */
  now(part: string): i32 {
    this.conn.now()
    this.log.push(this.conn.got, 0, toI32(this.conn.got.length))
    this.conn.got = []
    let n: i32 = 0
    for (const f of this.log.frames) {
      n = n + (f.indexOf(part) >= 0 ? 1 : 0)
    }
    return n
  }

  /** Waits, without turning the server, until `n` frames hold `part`; whether they do. */
  comes(part: string, n: i32): boolean {
    const until: i64 = deadline()
    while (this.now(part) < n && !this.conn.closed && monotonicNanos() < until) {
      this.conn.idle()
    }
    return this.now(part) === n
  }

  clear(): void {
    this.log.frames = []
  }
}
