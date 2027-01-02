// What a client still gets from a server that is stopping (#4673). `drain`
// ends a keep-alive connection behind its last answer; a socket closed while
// the client's next bytes sit unread is reset, and the reset throws away the
// part of that answer still on its way. Each answer here is 300,000 bytes,
// more than loopback holds for a client that is not reading, and:
//
//   1. the client's next request comes before the drain, after it, while the
//      answer is still to be given, and in pieces throughout. Every byte of
//      the answer arrives, then the end of the stream; the late request is
//      neither handed over nor answered. The same holds for a client that was
//      quiet for longer than `lingerTimeout` first, when it sent a request, or
//      half of one, before the drain.
//   2. the wait for the client is bounded: one that trickles for ever goes at
//      `lingerTimeout`, one that floods goes at `lingerBytes`, and one quiet
//      for `lingerTimeout` before the drain goes at once. A program whose own
//      deadline is shorter is not held past it by any of them.
//   3. a head cut short by the drain is never answered.
//   4. a WebSocket and an HTTP/2 connection in the same drain go on as
//      before: the WebSocket echoes, and the HTTP/2 stream is answered after
//      its GOAWAY.
//   5. a connection that owes nothing is not waited for: one the sniffer
//      still holds, and one whose client left while the program held every
//      request it may.
//   6. a crowd of clients at rest that all ask again during the stop costs no
//      memory: none is lent a connection to have its request thrown away.
//   7. `Http1Connection` and `Http1Server` on their own: what starts a stop,
//      what ends it, and a slot at rest that lingers.
import { netLocalPort, netRead, tcpListen } from "nish:net"
import { monotonicNanos } from "nish:process"
import { HttpServer, HttpServerLimits, HttpServerRequest } from "nish/net/http-server"
import { Http1Config, Http1Connection, Http1Server } from "nish/net/http1-server"
import { Http2Config } from "nish/net/http2"
import { H2_FLAG_END_HEADERS, H2_FLAG_END_STREAM } from "nish/net/http2-frame"
import { Router, RouterLimits } from "nish/net/router"
import { WS_OP_BINARY } from "nish/net/websocket"
import { Suite } from "nish/testing"
import { clientFrame, handshake } from "../net_http_server_ws/client"
import { Conn, Frames, countOf } from "../net_http_server_flush/rig"
import { getOf, Wire } from "../net_http2/peer"
import { ascii } from "../net_tls_record_common/bytes"

/** How long the answer is: more than loopback's buffers hold for a client that does not read. */
const BODY: i32 = 300000
/** The `lingerTimeout` of a rig whose test waits it out, in milliseconds. */
const SHORT: i32 = 300
/** The `lingerTimeout` of a rig whose test must end for another reason, in milliseconds. */
const LONG: i32 = 60000
/** When a loop gives up, in milliseconds: well past `SHORT` and the sweep after it. */
const GIVE_UP: i64 = 20000

/**
 * The most milliseconds a stop may take with a `lingerTimeout` of `SHORT`:
 * that and the one-second sweep after it, with room for a slow machine. Under
 * the 9 seconds a linger of 30 times the setting would take.
 */
const STOPPED: i64 = 5000

const GET: string = "GET / HTTP/1.1\r\nHost: localhost\r\n\r\n"

/** Milliseconds on the monotonic clock. */
const millis = (): i64 => monotonicNanos() / toI64(1000000)

/** One server with an HTTP/1.1 and an h2c listener, whose program holds each request until the test answers it. */
class Rig {
  h: HttpServer
  port: i32 = 0
  h2cPort: i32 = 0
  held: HttpServerRequest[]
  text: u8[]
  body: u8[]

  /** `requests` is how many the program may hold; `sniff` has the HTTP/1.1 listener take h2c as well; `slots` is how many clients that one takes. */
  constructor(linger: i32, requests: i32 = 1024, sniff: boolean = false, slots: i32 = 8) {
    const router = new Router(new RouterLimits())
    router.add("GET", "/")
    const limits = new HttpServerLimits()
    limits.requests = requests
    this.h = new HttpServer(limits, router)
    const config = new Http1Config()
    config.lingerTimeout = linger
    const plain: i32 = tcpListen("127.0.0.1", 0, 128)
    this.h.listenHttp1(plain, config, slots, sniff ? new Http2Config() : null)
    this.port = netLocalPort(plain)
    const clear: i32 = tcpListen("127.0.0.1", 0, 16)
    this.h.listenH2c(clear, new Http2Config(), 8)
    this.h2cPort = netLocalPort(clear)
    this.held = []
    this.text = ascii("text/plain")
    this.body = new Array<u8>(BODY)
    this.body.fill(toU8(120))
  }

  /** One turn of the loop, at most `wait` ms; what it hands over goes to `held`. */
  step(wait: i32): void {
    this.h.wait(wait)
    while (this.h.ready()) {
      const r: HttpServerRequest | null = this.h.take()
      if (r === null) {
        break
      }
      this.held.push(r)
    }
  }

  /** `n` turns, for what has been sent to arrive and what is owed to leave. */
  turns(n: i32): void {
    for (let k: i32 = 0; k < n; k++) {
      this.step(2)
    }
  }

  /** Turns the loop until `n` requests are held; whether they are. */
  hold(n: i32): boolean {
    for (let k: i32 = 0; k < 400 && toI32(this.held.length) < n; k++) {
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

  /** Answers the oldest request held 200 with `n` bytes. */
  answer(n: i32): void {
    this.h.send(this.first(), 200, this.text, this.body, 0, n)
  }
}

/** A client that reads only when told to, and knows how its stream ended. */
class Client {
  conn: Conn
  buf: u8[]
  /** Bytes read, and the answers that began among them. */
  read: i32 = 0
  answers: i32 = 0
  /** What the read that ended the stream said: 0 is its end, below that a reset or another error. */
  end: i32 = 1

  constructor(port: i32) {
    this.conn = new Conn(port)
    this.buf = new Array<u8>(65536)
  }

  say(text: string): boolean {
    return this.conn.say(ascii(text))
  }

  /** Reads what has come. */
  now(): void {
    while (this.end > 0) {
      const n: i32 = netRead(this.conn.fd, this.buf, 0, toI32(this.buf.length))
      if (n === -11) {
        return
      }
      if (n <= 0) {
        this.end = n
        return
      }
      this.read = this.read + n
      this.answers = this.answers + countOf(String.fromBytes(this.buf, 0, n < 32 ? n : 32), "HTTP/1.1 200")
    }
  }

  /** Reads to the end of the stream, turning `rig`'s loop, and says `trickle` at each turn. */
  finish(rig: Rig, trickle: string): void {
    const until: i64 = millis() + GIVE_UP
    while (this.end > 0 && millis() < until) {
      rig.step(2)
      if (trickle.length > 0) {
        this.say(trickle)
      }
      this.now()
    }
  }
}

/** Checks that `c` read one whole answer and then the end of the stream, and that `rig` never handed over another request. */
const whole = (t: Suite, rig: Rig, c: Client, what: string): void => {
  t.ok(`${what}: all ${BODY} bytes arrive`, c.read > BODY && c.read < BODY + 1000)
  t.ok(`${what}: then the end of the stream, no reset`, c.end === 0)
  t.ok(`${what}: one answer, and the late request is not handed over`, c.answers === 1 && toI32(rig.held.length) === 0)
  c.conn.close()
  const until: i64 = millis() + GIVE_UP
  while (rig.h.connections() > 0 && millis() < until) {
    rig.step(5)
  }
  t.eqI32(`${what}: the client closes, and so does the server`, rig.h.connections(), 0)
}

/** 1: the client's next request around the drain. */
const late = (t: Suite): void => {
  const before = new Rig(LONG)
  const a = new Client(before.port)
  t.ok("a request", a.say(GET) && before.hold(1))
  before.answer(BODY)
  before.turns(20)
  // `drain` comes before the loop has turned, so the server has not read it.
  a.say(GET)
  before.h.drain()
  before.turns(20)
  a.finish(before, "")
  whole(t, before, a, "sent before the drain")

  const after = new Rig(LONG)
  const b = new Client(after.port)
  t.ok("a request", b.say(GET) && after.hold(1))
  after.answer(BODY)
  after.turns(20)
  after.h.drain()
  after.turns(20)
  b.say(GET)
  after.turns(20)
  b.finish(after, "")
  whole(t, after, b, "sent after the drain")

  const during = new Rig(LONG)
  const c = new Client(during.port)
  t.ok("a request", c.say(GET) && during.hold(1))
  c.say(GET)
  during.h.drain()
  during.turns(5)
  during.answer(BODY)
  during.turns(20)
  c.finish(during, "")
  whole(t, during, c, "sent while the answer is owed")

  const pieces = new Rig(LONG)
  const d = new Client(pieces.port)
  t.ok("a request", d.say(GET) && pieces.hold(1))
  pieces.answer(BODY)
  pieces.turns(20)
  pieces.h.drain()
  for (let k: i32 = 0; k < 20; k++) {
    d.say("GET / HTTP/1.1\r\n")
    pieces.step(1)
  }
  d.finish(pieces, "x")
  whole(t, pieces, d, "sent in pieces throughout")
}

/**
 * 1b: the client has been quiet for longer than `lingerTimeout` behind an
 * answer it has not read, and has just sent `said`, which the server has not
 * read (or, `seen`, has read) when the drain comes; then it says `more`.
 */
const quietLate = (t: Suite, said: string, seen: boolean, more: string, what: string): void => {
  const rig = new Rig(SHORT)
  const c = new Client(rig.port)
  t.ok("a request", c.say(GET) && rig.hold(1))
  rig.answer(BODY)
  if (seen) {
    rig.turns(20)
    c.say(said)
  }
  const until: i64 = millis() + toI64(3 * SHORT)
  while (millis() < until) {
    rig.step(20)
  }
  if (!seen) {
    c.say(said)
  }
  rig.h.drain()
  c.say(more)
  c.finish(rig, "")
  whole(t, rig, c, what)
}

/** How long, in milliseconds, `c` holds its connection of `rig` open while it says `text` at most every `gap`; `GIVE_UP` when it never ends. */
const held = (rig: Rig, c: Client, text: string, gap: i64): i64 => {
  const from: i64 = millis()
  let next: i64 = from
  while (rig.h.connections() > 0 && millis() - from < GIVE_UP) {
    rig.step(5)
    if (millis() >= next) {
      c.say(text)
      next = millis() + gap
    }
  }
  return millis() - from
}

/** An exchange that ends with the connection at rest and the answer read. */
const settled = (t: Suite, rig: Rig): Client => {
  const c = new Client(rig.port)
  t.ok("a request", c.say(GET) && rig.hold(1))
  rig.answer(5)
  rig.turns(5)
  c.now()
  t.ok("and its answer", c.answers === 1 && c.end > 0)
  return c
}

/** 2: how long a client can keep a stopping server. */
const bounded = (t: Suite): void => {
  const slow = new Rig(SHORT)
  const a: Client = settled(t, slow)
  slow.h.drain()
  const ms: i64 = held(slow, a, "x", 10)
  t.ok("a client that trickles for ever is given lingerTimeout", ms >= toI64(SHORT))
  t.ok("and no longer than that and the sweep after it", ms < STOPPED)
  a.conn.close()

  const flood = new Rig(LONG)
  const b: Client = settled(t, flood)
  flood.h.drain()
  t.eqI32("a client that floods is waited for", flood.h.connections(), 1)
  const some: string[] = []
  for (let k: i32 = 0; k < 1000; k++) {
    some.push("GET / HTTP/1.1\r\n")
  }
  t.ok("until it has sent lingerBytes", held(flood, b, some.join(""), 0) < STOPPED)
  b.conn.close()

  const quiet = new Rig(SHORT)
  const c: Client = settled(t, quiet)
  const until: i64 = millis() + toI64(SHORT + 100)
  while (millis() < until) {
    quiet.step(20)
  }
  t.eqI32("a client quiet for lingerTimeout is still connected", quiet.h.connections(), 1)
  quiet.h.drain()
  t.eqI32("and the drain ends it at once", quiet.h.connections(), 0)
  c.finish(quiet, "")
  t.ok("with the end of the stream", c.end === 0)
  c.conn.close()
}

/** 2b: the program's own deadline is shorter than `lingerTimeout`, and wins. */
const hardStop = (t: Suite): void => {
  const rig = new Rig(LONG)
  const clients: Client[] = []
  // One lingers and is sent more for ever, one lingers and never closes, and
  // one has not read its answer, so its end is still owed.
  clients.push(settled(t, rig))
  clients.push(settled(t, rig))
  const unread = new Client(rig.port)
  t.ok("a request whose answer is not read", unread.say(GET) && rig.hold(1))
  rig.answer(BODY)
  rig.turns(5)
  clients.push(unread)
  rig.h.drain()
  const from: i64 = millis()
  const until: i64 = from + toI64(SHORT)
  let next: i64 = from
  while (rig.h.connections() > 0 && millis() < until) {
    rig.step(20)
    // Paced, or what it sends would reach `lingerBytes` before the deadline.
    if (millis() >= next) {
      clients[0].say("x")
      next = millis() + 10
    }
  }
  const ms: i64 = millis() - from
  t.eqI32("at the program's deadline all three are still connected", rig.h.connections(), 3)
  t.ok("and the loop is no later than the turn it was in", ms < toI64(SHORT + 500))
  for (const c of clients) {
    c.conn.close()
  }
}

/** 3: a head the drain cuts short. */
const cut = (t: Suite): void => {
  const rig = new Rig(LONG)
  const c = new Client(rig.port)
  t.ok("half a head", c.say("GET / HTTP/1.1\r\nHo"))
  rig.turns(20)
  rig.h.drain()
  c.say("st: localhost\r\n\r\n")
  c.finish(rig, "")
  t.ok("then a drain: the end of the stream, no reset", c.end === 0)
  t.ok("no answer, and nothing handed over", c.read === 0 && toI32(rig.held.length) === 0)
  c.conn.close()
}

/** 4: the other protocols in the same drain. */
const others = (t: Suite): void => {
  const rig = new Rig(LONG)
  const ws = new Conn(rig.port)
  ws.say(handshake("/"))
  t.ok("a WebSocket", rig.hold(1))
  const socket: HttpServerRequest = rig.first()
  t.ok("is accepted", rig.h.acceptWebSocket(socket, "") === 0 && ws.comes("\r\n\r\n", 1))
  ws.got = []

  const h2 = new Conn(rig.h2cPort)
  const frames = new Frames(h2)
  const w = new Wire()
  w.preface()
  w.settings([], [])
  w.headers(1, getOf("/"), H2_FLAG_END_STREAM | H2_FLAG_END_HEADERS)
  h2.say(w.take())
  t.ok("an HTTP/2 stream", rig.hold(1))
  const stream: HttpServerRequest = rig.first()

  const c = new Client(rig.port)
  t.ok("and an HTTP/1.1 request", c.say(GET) && rig.hold(1))
  rig.answer(BODY)
  rig.turns(20)
  c.say(GET)
  rig.h.drain()
  rig.turns(5)

  t.ok("the HTTP/2 connection reads GOAWAY", frames.comes("GOAWAY", 1))
  rig.h.send(stream, 200, rig.text, rig.body, 0, 5)
  rig.turns(5)
  t.ok("and its stream's answer", frames.comes("DATA", 1))
  ws.say(clientFrame(true, WS_OP_BINARY, ascii("hello"), true))
  t.ok("the WebSocket's next message is handed over", rig.hold(1))
  const message: HttpServerRequest = rig.first()
  t.ok("the same WebSocket", message.index === socket.index && message.socket)
  rig.h.sendFrame(message, true, message.opcode, message.messageData, message.messageStart, message.messageLength)
  rig.h.received(message)
  rig.turns(2)
  t.ok("and echoed", ws.comes("hello", 1))

  c.finish(rig, "")
  t.ok("the HTTP/1.1 client reads its whole answer, then the end", c.read > BODY && c.end === 0)
  ws.close()
  h2.close()
  c.conn.close()
  const until: i64 = millis() + GIVE_UP
  while (rig.h.connections() > 0 && millis() < until) {
    rig.step(5)
    while (toI32(rig.held.length) > 0) {
      rig.h.received(rig.first())
    }
  }
  t.eqI32("and every connection ends", rig.h.connections(), 0)
}

/** Turns the loop until no connection is open or `STOPPED` passes; how many are. */
const left = (rig: Rig): i32 => {
  const from: i64 = millis()
  while (rig.h.connections() > 0 && millis() - from < STOPPED) {
    rig.step(5)
  }
  return rig.h.connections()
}

/** 5: connections a stop has nothing to wait for. */
const owesNothing = (t: Suite): void => {
  for (const said of ["", "PRI * HT"]) {
    const rig = new Rig(LONG, 1024, true)
    const c = new Client(rig.port)
    c.say(said)
    rig.turns(5)
    t.eqI32(`a client that has sent "${said}" to a listener for both versions`, rig.h.connections(), 1)
    rig.h.drain()
    t.eqI32("is not waited for", left(rig), 0)
    c.conn.close()
  }

  for (const hangs of [true, false]) {
    owesStarved(t, hangs)
  }
}

/** 5: a stop while one client's request waits for the room another's holds; its client hangs up, or sends without end. */
const owesStarved = (t: Suite, hangs: boolean): void => {
  const rig = new Rig(LONG, 1)
  const a = new Client(rig.port)
  t.ok("the one request the program may hold", a.say(GET) && rig.hold(1))
  const b = new Client(rig.port)
  b.say(GET)
  rig.turns(10)
  t.ok("another client's waits its turn", rig.h.connections() === 2 && rig.held.length === 1)
  rig.h.drain()
  if (hangs) {
    b.conn.close()
  }
  let more: string = GET
  while (more.length < 1000) {
    more = more + GET
  }
  const from: i64 = millis()
  while (rig.h.connections() > 1 && millis() - from < STOPPED) {
    if (!hangs) {
      b.say(more)
    }
    rig.step(5)
  }
  t.eqI32(`its connection goes ${hangs ? "when it hangs up" : "at lingerBytes"}, not at lingerTimeout`, rig.h.connections(), 1)
  if (!hangs) {
    b.conn.close()
  }
  rig.answer(5)
  a.finish(rig, "")
  t.ok("and the first client has its answer", a.answers === 1 && a.end === 0)
  a.conn.close()
}

/** 7: the two classes below `HttpServer`, driven by hand. */
const direct = (t: Suite): void => {
  const config = new Http1Config()
  config.lingerTimeout = LONG
  const listener: i32 = tcpListen("127.0.0.1", 0, 16)
  const server = new Http1Server(config, listener, 4)
  const c = new Client(netLocalPort(listener))
  let slot: i32 = -1
  for (let k: i32 = 0; k < 1000 && slot < 0; k++) {
    slot = server.accept()
  }
  t.ok("a connection that has sent nothing is at rest", slot >= 0 && server.resting(slot))
  t.ok("a stop is taken", server.finish(slot))
  server.flush(slot)
  t.ok("and leaves it at rest", server.resting(slot))
  t.eqI32("a slot that lingers is not released", server.release(slot), -1)
  for (let k: i32 = 0; k < 10; k++) {
    c.say("0123456789")
  }
  let conn: Http1Connection = server.connection(slot)
  for (let k: i32 = 0; k < 1000 && conn.drained() < 100; k++) {
    server.readable(slot)
    conn = server.connection(slot)
  }
  t.ok("what its client then sends finds it lingering", conn.lingering())
  t.eqI32("and is counted", conn.drained(), 100)

  conn.finish()
  t.ok("finish begins a stop", conn.isFinishing())
  conn.abort()
  t.ok("which abort ends", !conn.isFinishing())
  conn.restart()
  conn.finish()
  t.ok("a connection used again can be stopped again", conn.isFinishing())
  conn.restart()
  t.ok("and a restart ends that", !conn.isFinishing())
  server.close(slot)
  c.conn.close()
}

/** How many clients rest in `crowd`. */
const CROWD: i32 = 200

/** 6: clients at rest, still inside `lingerTimeout`, that each send another request once the stop has begun. */
const crowd = (t: Suite): void => {
  const rig = new Rig(LONG, 1024, false, CROWD)
  const get: u8[] = ascii(GET)
  const clients: Client[] = []
  let answered: i32 = 0
  for (let k: i32 = 0; k < CROWD; k++) {
    const c = new Client(rig.port)
    if (c.conn.say(get) && rig.hold(1)) {
      rig.answer(5)
      rig.turns(2)
      c.now()
      answered = answered + c.answers
    }
    clients.push(c)
  }
  t.eqI32("clients answered and at rest", answered, CROWD)
  rig.h.drain()
  rig.turns(5)
  t.eqI32("the stop waits for every one", rig.h.connections(), CROWD)
  const before: i32 = toI32(Arena.used())
  for (const c of clients) {
    c.conn.say(get)
  }
  rig.turns(20)
  t.eqI32("arena bytes another request from each costs", toI32(Arena.used()) - before, 0)
  t.eqI32("and none of them is taken", toI32(rig.held.length), 0)
  for (const c of clients) {
    c.conn.close()
  }
  for (let k: i32 = 0; k < 400 && rig.h.connections() > 0; k++) {
    rig.step(5)
  }
  t.eqI32("every slot goes once its client does", rig.h.connections(), 0)
}

export const main = (): i32 => {
  const t = new Suite("http-server drain: the lingering close")
  late(t)
  quietLate(t, GET, false, GET, "quiet past lingerTimeout, then one request before the drain and one after")
  quietLate(t, "GET / HTTP/1.1\r\nHo", true, "st: localhost\r\n\r\n", "quiet past lingerTimeout inside a head, and its rest after the drain")
  bounded(t)
  hardStop(t)
  cut(t)
  others(t)
  owesNothing(t)
  crowd(t)
  direct(t)
  return t.done()
}
