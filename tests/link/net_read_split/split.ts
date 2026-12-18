// Requests split across receives, on a `NET_LISTEN_RING` listener and on a
// plain (epoll) one. The program spawns itself: the child serves
// `Http1Server` on both listeners, and the parent sends each request as two
// or more writes with a pause between them, so the server reads it in pieces.
// The parent sends a GET whose head is 300 bytes, split at every offset; two
// pipelined requests, split at every offset; a POST with a 3000-byte body,
// split at a seeded random set of offsets (`--seed N` reruns a seed); and a
// WebSocket text frame after an upgrade, split at every offset. Each answer
// must be byte for byte the answer to the same request sent whole, and the
// whole one must be the answer the parent expects.
//
// The pause makes separate receives likely, not certain, so the child also
// counts, without a parser, the reads that return bytes on ten split
// connections per listener, and fails by name on any count but two. There
// the child answers each read with one byte and the parent sends the second
// piece only once it has the first piece's answer, so the two receives hold
// however late the child runs. On a ring listener the child also reads 100 bytes and
// then 2000 bytes with `netRead` lengths of 1 to 7 at offsets above 0 of a
// larger array, and checks every byte, its order and the bytes around it.
import { realpathSync } from "nish:fs"
import {
  NET_LISTEN_RING,
  connectResult,
  netAddress,
  netClose,
  netLocalPort,
  netRead,
  netRingState,
  netWrite,
  pollAdd,
  pollCreate,
  pollModify,
  pollRemove,
  pollWait,
  tcpAccept,
  tcpConnect,
  tcpListen,
  tcpListenFlags,
} from "nish:net"
import { spawn, waitPid } from "nish:process"
import {
  H1_BODY,
  H1_DONE,
  H1_END,
  H1_ERROR,
  H1_NEED_MORE,
  H1_POOL_FULL,
  H1_REQUEST,
  H1_WANT_READ,
  H1_WANT_WRITE,
  H1_WS_MESSAGE,
  Http1Config,
  Http1Connection,
  Http1Server,
} from "nish/net/http1-server"
import { WS_OP_CLOSE, WS_OP_TEXT, websocketFrame } from "nish/net/websocket"

/** What `netRead`, `netWrite` and `tcpAccept` answer when nothing is ready. */
const WOULD_BLOCK: i32 = -11
/** The longest the child serves, in nanoseconds: 150 s, inside the section's 180 s. */
const PATIENCE: i64 = 150000000000
/** The longest the parent waits for one answer, in nanoseconds: 5 s. */
const ANSWER_PATIENCE: i64 = 5000000000
/** The pause between two writes of one split, in milliseconds: long enough that they arrive as two receives. */
const GAP_MS: i32 = 20
/** Each server's slots. */
const SLOTS: i32 = 8
/** The GET's head length. */
const GET_LENGTH: i32 = 300
/** The POST's body length. */
const POST_BODY: i32 = 3000
/** The seeded splits of the POST. */
const POST_ROUNDS: i32 = 24
/** The raw splits each listener counts receives for. */
const RAW_SPLITS: i32 = 10
/** The short-read case's two writes. */
const SHORT_FIRST: i32 = 100
const SHORT_SECOND: i32 = 2000
/** Where the short reads start in the child's array, and the byte around what they write. */
const SHORT_OFF: i32 = 5
const SENTINEL: u8 = 0xee
/** The listeners' tokens; a server slot's token is the slot, or `PLAIN_SLOTS + slot` for the plain server. */
const RING_HTTP: i32 = -1
const PLAIN_HTTP: i32 = -2
const RING_RAW: i32 = -3
const PLAIN_RAW: i32 = -4
const RING_SHORT: i32 = -5
const PLAIN_SLOTS: i32 = 100
/** A raw connection's token is `RAWS + k`, a short-read one's `SHORTS + k`. */
const RAWS: i32 = 1000
const SHORTS: i32 = 2000
/** What a raw connection sends, whole, to end the child. */
const QUIT: string = "QUIT"
/** The byte the child answers each raw read with. */
const ACK: string = "!"
/** The `Date` every response carries, pinned so a whole and a split answer match. */
const PINNED_MS: i64 = 1700000000000

/** `text` as bytes: ASCII only. */
const bytes = (text: string): u8[] => {
  const out: u8[] = new Array<u8>(toI32(text.length))
  for (let k: i32 = 0; k < toI32(out.length); k++) {
    out[k] = toU8(text.charCodeAt(k))
  }
  return out
}

/** `buf[0 .. len)` as text: ASCII only. */
const text = (buf: u8[], len: i32): string => {
  let s: string = ""
  for (let k: i32 = 0; k < len && k < toI32(buf.length); k++) {
    s = s + String.fromCharCode(toI32(buf[k]))
  }
  return s
}

/** `a ++ b`. */
const concat = (a: u8[], b: u8[]): u8[] => {
  const out: u8[] = new Array<u8>(toI32(a.length) + toI32(b.length))
  for (let k: i32 = 0; k < toI32(a.length); k++) {
    out[k] = a[k]
  }
  for (let k: i32 = 0; k < toI32(b.length); k++) {
    out[toI32(a.length) + k] = b[k]
  }
  return out
}

/** Whether `a` and `b` hold the same bytes. */
const same = (a: u8[], b: u8[]): boolean => {
  if (a.length !== b.length) {
    return false
  }
  for (let k: i32 = 0; k < toI32(a.length); k++) {
    if (a[k] !== b[k]) {
      return false
    }
  }
  return true
}

/** Whether `buf` ends with `tail`. */
const endsWith = (buf: u8[], tail: u8[]): boolean => {
  const n: i32 = toI32(buf.length)
  const t: i32 = toI32(tail.length)
  if (n < t) {
    return false
  }
  for (let k: i32 = 0; k < t; k++) {
    if (buf[n - t + k] !== tail[k]) {
      return false
    }
  }
  return true
}

/** Byte `k` of a body or a short-read stream: a run that does not repeat within 251 bytes. */
const patternByte = (k: i32): u8 => toU8(((k % 251) * 7 + 3) % 251)

/** `n` letters counting through the alphabet from `from`, so a dropped or repeated byte shows. */
const letters = (n: i32, from: i32): string => {
  let s: string = ""
  for (let k: i32 = 0; k < n; k++) {
    s = s + String.fromCharCode(97 + ((from + k) % 26))
  }
  return s
}

/** The `X-Fill` value that makes a head built by `head` `length` bytes long, or one letter when it cannot. */
const fillOf = (method: string, target: string, extra: string, length: i32): string => {
  const fixed: i32 = toI32(`${method} ${target} HTTP/1.1\r\nHost: 127.0.0.1\r\nX-Fill: \r\n${extra}\r\n\r\n`.length)
  const fill: i32 = length > fixed ? length - fixed : 1
  return letters(fill, toI32(target.length))
}

/** A request head with `extra` header lines, padded by `X-Fill` to `length` bytes. */
const head = (method: string, target: string, extra: string, length: i32): string =>
  `${method} ${target} HTTP/1.1\r\nHost: 127.0.0.1\r\nX-Fill: ${fillOf(method, target, extra, length)}\r\n${extra}\r\n\r\n`

/** The sum the server answers for a body: each byte weighted by its place, so order counts. */
const weigh = (sum: i64, b: u8, at: i32): i64 => sum + toI64(b) * toI64((at % 251) + 1)

/** The body the server answers a request with: what it read, so a lost or moved byte changes it. */
const answerBody = (method: string, target: string, fill: string, length: i32, sum: i64): string =>
  `${method} ${target}\nx-fill: ${fill}\nbody: ${length} ${sum}\n`

/** One HTTP slot's program state: the request read so far. */
class SlotState {
  method: string = ""
  target: string = ""
  fill: string = ""
  length: i32 = 0
  sum: i64 = 0
  ws: boolean = false
}

/** One raw connection's count: the reads that returned bytes, and the bytes. */
class Raw {
  fd: i32 = -1
  ring: boolean = false
  reads: i32 = 0
  got: u8[] = []
}

/** One short-read connection's array, where its reads go, and how many there were. */
class Short {
  fd: i32 = -1
  dst: u8[]
  at: i32 = 0
  reads: i32 = 0
  wrong: string = ""
  constructor() {
    this.at = SHORT_OFF
    this.dst = new Array<u8>(SHORT_OFF + SHORT_FIRST + SHORT_SECOND + 64)
    for (let k: i32 = 0; k < toI32(this.dst.length); k++) {
      this.dst[k] = SENTINEL
    }
  }
}

/** The child's state across its listeners. */
class Child {
  ring: Http1Server
  plain: Http1Server
  ringStates: SlotState[] = []
  plainStates: SlotState[] = []
  raws: Raw[] = []
  shorts: Short[] = []
  names: u8[][]
  values: u8[][]
  /** Raw connections per listener whose count was two, and the first that was not. */
  ringPairs: i32 = 0
  plainPairs: i32 = 0
  rawWrong: string = ""
  shortDone: i32 = 0
  quit: boolean = false
  errors: i32 = 0

  constructor(ring: Http1Server, plain: Http1Server) {
    this.ring = ring
    this.plain = plain
    for (let k: i32 = 0; k < SLOTS; k++) {
      this.ringStates.push(new SlotState())
      this.plainStates.push(new SlotState())
    }
    this.names = [bytes("Content-Type")]
    this.values = [bytes("text/plain")]
  }

  /** Answers `event` on `conn`, whose state is `st`. */
  handle(conn: Http1Connection, event: i32, st: SlotState): void {
    if (event === H1_REQUEST) {
      const p = conn.parser
      st.method = p.methodIs("GET") ? "GET" : p.methodIs("POST") ? "POST" : "OTHER"
      st.target = p.targetIs("/split/get")
        ? "/split/get"
        : p.targetIs("/one")
          ? "/one"
          : p.targetIs("/two")
            ? "/two"
            : p.targetIs("/split/post")
              ? "/split/post"
              : p.targetIs("/ws")
                ? "/ws"
                : "/other"
      st.fill = p.header("x-fill") ?? ""
      st.length = 0
      st.sum = 0
      st.ws = false
      if (st.target === "/ws") {
        st.ws = conn.acceptWebSocket("") === 0
      }
    } else if (event === H1_BODY) {
      for (let k: i32 = 0; k < conn.dataLength; k++) {
        st.sum = weigh(st.sum, conn.data[conn.dataStart + k], st.length + k)
      }
      st.length = st.length + conn.dataLength
    } else if (event === H1_END) {
      if (!st.ws) {
        const body: u8[] = bytes(answerBody(st.method, st.target, st.fill, st.length, st.sum))
        conn.respond(toI32(200), this.names, this.values, toI32(body.length))
        conn.write(body, 0, toI32(body.length))
        conn.end()
      }
    } else if (event === H1_WS_MESSAGE) {
      conn.sendFrame(true, conn.opcode, conn.data, conn.dataStart, conn.dataLength)
    } else if (event === H1_ERROR) {
      this.errors = this.errors + 1
    }
  }

  /** Serves one wake of `server`'s `slot`, whose readiness is `events`. */
  serve(loop: i32, server: Http1Server, states: SlotState[], slot: i32, token: i32, events: i32): void {
    let wants: i32 = (events & 5) !== 0 ? server.readable(slot) : server.writable(slot)
    const conn: Http1Connection = server.connection(slot)
    let event: i32 = server.next(slot)
    while (event !== H1_NEED_MORE) {
      this.handle(conn, event, states[slot])
      if (event === H1_ERROR) {
        break
      }
      event = server.next(slot)
    }
    wants = server.flush(slot)
    if ((wants & H1_DONE) !== 0) {
      server.close(slot)
    } else if (server.rearm(slot, wants)) {
      pollModify(loop, server.fd(slot), wants & (H1_WANT_READ | H1_WANT_WRITE), token)
    }
  }

  /** Reads a raw connection to its end, counting the reads that returned bytes. */
  raw(loop: i32, k: i32, buf: u8[], ack: u8[]): void {
    const r: Raw = this.raws[k]
    let n: i32 = netRead(r.fd, buf, 0, toI32(buf.length))
    while (n > 0) {
      r.reads = r.reads + 1
      for (let i: i32 = 0; i < n; i++) {
        r.got.push(buf[i])
      }
      // The parent waits for this before its next piece; after QUIT nobody
      // reads it, and a write to a closed peer only fails.
      netWrite(r.fd, ack, 0, 1)
      n = netRead(r.fd, buf, 0, toI32(buf.length))
    }
    if (n === WOULD_BLOCK) {
      return
    }
    pollRemove(loop, r.fd)
    netClose(r.fd)
    const said: string = text(r.got, toI32(r.got.length))
    if (said === QUIT) {
      this.quit = true
    } else if (r.reads === 2) {
      if (r.ring) {
        this.ringPairs = this.ringPairs + 1
      } else {
        this.plainPairs = this.plainPairs + 1
      }
    } else if (this.rawWrong.length === 0) {
      this.rawWrong = `${r.ring ? "ring" : "epoll"}: a request split in two came as ${r.reads} receives of ${r.got.length} bytes (end ${n})`
    }
  }

  /** Reads a short-read connection with lengths of 1 to 7 until its end, then checks what it read. */
  short(loop: i32, k: i32): void {
    const s: Short = this.shorts[k]
    let n: i32 = 0
    while (true) {
      const len: i32 = 1 + (s.reads % 7)
      if (s.at + len > toI32(s.dst.length)) {
        s.wrong = `more than ${SHORT_FIRST + SHORT_SECOND} bytes arrived`
        n = 0
        break
      }
      n = netRead(s.fd, s.dst, s.at, len)
      if (n <= 0) {
        break
      }
      if (n > len) {
        s.wrong = `a read of at most ${len} bytes answered ${n}`
      }
      s.at = s.at + n
      s.reads = s.reads + 1
    }
    if (n === WOULD_BLOCK) {
      return
    }
    pollRemove(loop, s.fd)
    netClose(s.fd)
    // The parent's probe for the listener carries no bytes; only the stream is checked.
    if (n === 0 && s.reads === 0) {
      return
    }
    const total: i32 = SHORT_FIRST + SHORT_SECOND
    if (s.wrong.length === 0 && n !== 0) {
      s.wrong = `a read answered ${n}`
    }
    if (s.wrong.length === 0 && s.at - SHORT_OFF !== total) {
      s.wrong = `${s.at - SHORT_OFF} of ${total} bytes arrived`
    }
    for (let i: i32 = 0; i < SHORT_OFF && s.wrong.length === 0; i++) {
      if (s.dst[i] !== SENTINEL) {
        s.wrong = `byte ${i}, before the reads' offset, was written`
      }
    }
    for (let i: i32 = 0; i < total && s.wrong.length === 0; i++) {
      if (s.dst[SHORT_OFF + i] !== patternByte(i)) {
        s.wrong = `byte ${i} of the stream read ${s.dst[SHORT_OFF + i]}, not ${patternByte(i)}`
      }
    }
    for (let i: i32 = SHORT_OFF + total; i < toI32(s.dst.length) && s.wrong.length === 0; i++) {
      if (s.dst[i] !== SENTINEL) {
        s.wrong = `byte ${i}, past the stream, was written`
      }
    }
    if (s.wrong.length > 0) {
      console.log(`ring: short reads went wrong: ${s.wrong}`)
      this.errors = this.errors + 1
    } else {
      console.log(`ring: short reads of 1 to 7 bytes at offset ${SHORT_OFF} took ${total} bytes in order in ${s.reads} reads`)
      this.shortDone = this.shortDone + 1
    }
  }
}

/** Takes every waiting connection on `listener` into the raw list, watched under its index. */
const acceptRaw = (loop: i32, child: Child, listener: i32, ring: boolean, peer: u8[]): void => {
  let fd: i32 = tcpAccept(listener, peer)
  while (fd >= 0) {
    const r = new Raw()
    r.fd = fd
    r.ring = ring
    pollAdd(loop, fd, H1_WANT_READ, RAWS + toI32(child.raws.length))
    child.raws.push(r)
    fd = tcpAccept(listener, peer)
  }
}

/** Takes every waiting connection on `server`'s listener into a slot, watched under `base + slot`. */
const acceptHttp = (loop: i32, server: Http1Server, base: i32): void => {
  let next: i32 = server.accept()
  while (next >= 0 || next === H1_POOL_FULL) {
    if (next >= 0) {
      pollAdd(loop, server.fd(next), H1_WANT_READ, base + next)
    }
    next = server.accept()
  }
}

/** Opens a ring listener on `port`, or answers why not: -1 failed, -2 rings refused. */
const ringListener = (port: i32): i32 => {
  const fd: i32 = tcpListenFlags("127.0.0.1", port, 64, NET_LISTEN_RING)
  if (fd < 0) {
    console.log(`child: ring listen on ${port} failed with ${fd}`)
    return -1
  }
  // Only a negative errno is the kernel refusing rings, which the section
  // counts as a skip; any other state but 1 is a failure.
  const state: i32 = netRingState()
  if (state < 0) {
    console.log(`child: rings refused: ${state}`)
    return -2
  }
  if (state !== 1) {
    console.log(`child: the ring listener left the ring state at ${state}`)
    return -1
  }
  return fd
}

/** The server: http1 on a ring and a plain listener, and the raw and short-read listeners. */
const child = (ports: i32[]): i32 => {
  const ringHttp: i32 = ringListener(ports[0])
  if (ringHttp < 0) {
    return ringHttp === -2 ? 2 : 1
  }
  const plainHttp: i32 = tcpListen("127.0.0.1", ports[1], 64)
  const ringRaw: i32 = ringListener(ports[2])
  const plainRaw: i32 = tcpListen("127.0.0.1", ports[3], 64)
  const ringShort: i32 = ringListener(ports[4])
  if (plainHttp < 0 || ringRaw < 0 || plainRaw < 0 || ringShort < 0) {
    console.log(`child: a listener failed: ${plainHttp} ${ringRaw} ${plainRaw} ${ringShort}`)
    return 1
  }
  const ring = new Http1Server(new Http1Config(), ringHttp, SLOTS)
  const plain = new Http1Server(new Http1Config(), plainHttp, SLOTS)
  ring.date.pin(PINNED_MS)
  plain.date.pin(PINNED_MS)
  const c = new Child(ring, plain)
  const loop: i32 = pollCreate()
  pollAdd(loop, ringHttp, H1_WANT_READ, RING_HTTP)
  pollAdd(loop, plainHttp, H1_WANT_READ, PLAIN_HTTP)
  pollAdd(loop, ringRaw, H1_WANT_READ, RING_RAW)
  pollAdd(loop, plainRaw, H1_WANT_READ, PLAIN_RAW)
  pollAdd(loop, ringShort, H1_WANT_READ, RING_SHORT)
  const ready: i32[] = new Array<i32>(64)
  const peer: u8[] = new Array<u8>(18)
  const buf: u8[] = new Array<u8>(4096)
  const ack: u8[] = bytes(ACK)
  const deadline: i64 = monotonicNanos() + PATIENCE
  while (!c.quit && monotonicNanos() < deadline) {
    const n: i32 = pollWait(loop, ready, 100)
    for (let k: i32 = 0; k < n; k++) {
      const token: i32 = ready[2 * k]
      const events: i32 = ready[2 * k + 1]
      if (token === RING_HTTP) {
        acceptHttp(loop, ring, 0)
      } else if (token === PLAIN_HTTP) {
        acceptHttp(loop, plain, PLAIN_SLOTS)
      } else if (token === RING_RAW) {
        acceptRaw(loop, c, ringRaw, true, peer)
      } else if (token === PLAIN_RAW) {
        acceptRaw(loop, c, plainRaw, false, peer)
      } else if (token === RING_SHORT) {
        let fd: i32 = tcpAccept(ringShort, peer)
        while (fd >= 0) {
          const s = new Short()
          s.fd = fd
          pollAdd(loop, fd, H1_WANT_READ, SHORTS + toI32(c.shorts.length))
          c.shorts.push(s)
          fd = tcpAccept(ringShort, peer)
        }
      } else if (token >= SHORTS) {
        c.short(loop, token - SHORTS)
      } else if (token >= RAWS) {
        c.raw(loop, token - RAWS, buf, ack)
      } else if (token >= PLAIN_SLOTS) {
        c.serve(loop, plain, c.plainStates, token - PLAIN_SLOTS, token, events)
      } else if (token >= 0) {
        c.serve(loop, ring, c.ringStates, token, token, events)
      }
    }
  }
  let failed: boolean = false
  if (!c.quit) {
    console.log(`child: the parent never said it was done`)
    failed = true
  }
  if (c.rawWrong.length > 0) {
    console.log(c.rawWrong)
    failed = true
  }
  if (c.ringPairs === RAW_SPLITS) {
    console.log(`ring: ${RAW_SPLITS} raw splits each came as two receives`)
  } else {
    console.log(`ring: ${c.ringPairs} of ${RAW_SPLITS} raw splits came as two receives`)
    failed = true
  }
  if (c.plainPairs === RAW_SPLITS) {
    console.log(`epoll: ${RAW_SPLITS} raw splits each came as two receives`)
  } else {
    console.log(`epoll: ${c.plainPairs} of ${RAW_SPLITS} raw splits came as two receives`)
    failed = true
  }
  if (c.shortDone !== 1) {
    console.log(`ring: ${c.shortDone} of 1 short-read connections read right`)
    failed = true
  }
  if (c.errors > 0) {
    console.log(`child: ${c.errors} connections ended in an error`)
    failed = true
  }
  return failed ? 1 : 0
}

/** The parent's side: a loop to pause and wait on, and the bytes of the answer read last. */
class Client {
  loop: i32
  out: i32[]
  buf: u8[]
  constructor() {
    this.loop = pollCreate()
    this.out = new Array<i32>(8)
    this.buf = new Array<u8>(65536)
  }

  /** Waits about `ms` milliseconds. */
  pause(ms: i32): void {
    pollWait(this.loop, this.out, ms)
  }

  /** A connection to `addr` once it is made, or a negative failure. */
  open(addr: u8[]): i32 {
    const fd: i32 = tcpConnect(addr)
    if (fd < 0) {
      return fd
    }
    pollAdd(this.loop, fd, H1_WANT_WRITE, 1)
    pollWait(this.loop, this.out, 5000)
    pollRemove(this.loop, fd)
    const made: i32 = connectResult(fd)
    if (made !== 0) {
      netClose(fd)
      return made < 0 ? made : -1
    }
    return fd
  }

  /** Writes `msg[from .. to)` whole, waiting for room; false when the connection fails. */
  send(fd: i32, msg: u8[], from: i32, to: i32): boolean {
    let at: i32 = from
    const deadline: i64 = monotonicNanos() + ANSWER_PATIENCE
    while (at < to && monotonicNanos() < deadline) {
      const n: i32 = netWrite(fd, msg, at, to - at)
      if (n > 0) {
        at += n
      } else if (n !== WOULD_BLOCK) {
        return false
      } else {
        this.pause(1)
      }
    }
    return at === to
  }

  /** Reads until the peer closes, or until `until` is read when it is not empty; null on a timeout or a failure. */
  read(fd: i32, until: string): u8[] | null {
    const got: u8[] = []
    pollAdd(this.loop, fd, H1_WANT_READ, 1)
    const deadline: i64 = monotonicNanos() + ANSWER_PATIENCE
    let done: boolean = false
    let ok: boolean = false
    while (!done && monotonicNanos() < deadline) {
      const n: i32 = netRead(fd, this.buf, 0, toI32(this.buf.length))
      if (n > 0) {
        for (let i: i32 = 0; i < n; i++) {
          got.push(this.buf[i])
        }
        if (until.length > 0 && endsWith(got, bytes(until))) {
          done = true
          ok = true
        }
      } else if (n === 0) {
        done = true
        ok = until.length === 0
      } else if (n === WOULD_BLOCK) {
        pollWait(this.loop, this.out, 100)
      } else {
        done = true
      }
    }
    pollRemove(this.loop, fd)
    return ok ? got : null
  }

  /**
   * Sends `msg` cut at each of `cuts` (ascending, inside it), pausing
   * between the pieces, after sending `lead` whole and reading its answer to
   * `leadEnd` when `lead` is not empty; then reads the answer to the close.
   * Null when the connection fails or the answer does not come.
   */
  exchange(addr: u8[], lead: u8[], leadEnd: string, msg: u8[], cuts: i32[]): u8[] | null {
    const fd: i32 = this.open(addr)
    if (fd < 0) {
      return null
    }
    let ok: boolean = true
    if (lead.length > 0) {
      ok = this.send(fd, lead, 0, toI32(lead.length)) && this.read(fd, leadEnd) !== null
    }
    let from: i32 = 0
    for (const cut of cuts) {
      if (ok) {
        ok = this.send(fd, msg, from, cut)
        this.pause(GAP_MS)
        from = cut
      }
    }
    ok = ok && this.send(fd, msg, from, toI32(msg.length))
    const answer: u8[] | null = ok ? this.read(fd, "") : null
    netClose(fd)
    return answer
  }
}

/** A small seeded generator (xorshift32): the same seed gives the same splits. */
class Seeded {
  x: u32
  constructor(seed: u32) {
    this.x = seed === toU32(0) ? toU32(1) : seed
  }
  /** A number in `[0, n)`. */
  below(n: i32): i32 {
    let x: u32 = this.x
    x = x ^ (x << toU32(13))
    x = x ^ (x >> toU32(17))
    x = x ^ (x << toU32(5))
    this.x = x
    return toI32(x % toU32(n))
  }
}

/** One case: what is sent, what must come back to the whole of it, and how it is split. */
class Case {
  name: string
  lead: u8[]
  leadEnd: string
  msg: u8[]
  /** The answer's last bytes, which the whole message's answer must end with. */
  tail: u8[]
  constructor(name: string, lead: u8[], leadEnd: string, msg: u8[], tail: u8[]) {
    this.name = name
    this.lead = lead
    this.leadEnd = leadEnd
    this.msg = msg
    this.tail = tail
  }
}

/** Sends `kase` whole, then split at every cut list in `splits`; prints its line and answers whether all matched. */
const runCase = (client: Client, label: string, addr: u8[], kase: Case, splits: i32[][], what: string): boolean => {
  const whole: u8[] | null = client.exchange(addr, kase.lead, kase.leadEnd, kase.msg, [])
  if (whole === null) {
    console.log(`${label}: the ${kase.name} sent whole was not answered`)
    return false
  }
  if (!endsWith(whole, kase.tail)) {
    let last: string = ""
    for (let k: i32 = toI32(whole.length) - 8; k < toI32(whole.length); k++) {
      if (k >= 0) {
        last = last + ` ${whole[k]}`
      }
    }
    console.log(`${label}: the ${kase.name} sent whole was answered with ${text(whole, toI32(whole.length))} (last bytes${last})`)
    return false
  }
  for (const cuts of splits) {
    const split: u8[] | null = client.exchange(addr, kase.lead, kase.leadEnd, kase.msg, cuts)
    if (split === null || !same(split, whole)) {
      let at: string = ""
      for (const cut of cuts) {
        at = at + ` ${cut}`
      }
      const said: string = split === null ? "no answer" : text(split, toI32(split.length))
      console.log(`${label}: the ${kase.name} split at${at} was answered differently: ${said}`)
      return false
    }
  }
  console.log(`${label}: the ${kase.name} answered alike ${what}`)
  return true
}

/** Every one-cut split of a `length`-byte message. */
const everyOffset = (length: i32): i32[][] => {
  const out: i32[][] = []
  for (let k: i32 = 1; k < length; k++) {
    out.push([k])
  }
  return out
}

/** `rounds` sorted lists of 1 to 4 distinct cuts inside a `length`-byte message. */
const seededCuts = (seed: u32, length: i32, rounds: i32): i32[][] => {
  const rng = new Seeded(seed)
  const out: i32[][] = []
  for (let r: i32 = 0; r < rounds; r++) {
    const want: i32 = 1 + rng.below(4)
    const cuts: i32[] = []
    while (toI32(cuts.length) < want) {
      const cut: i32 = 1 + rng.below(length - 1)
      let at: i32 = 0
      while (at < toI32(cuts.length) && cuts[at] < cut) {
        at += 1
      }
      if (at === toI32(cuts.length) || cuts[at] !== cut) {
        cuts.push(cut)
        for (let k: i32 = toI32(cuts.length) - 1; k > at; k--) {
          cuts[k] = cuts[k - 1]
        }
        cuts[at] = cut
      }
    }
    out.push(cuts)
  }
  return out
}

/** The cases, and their splits, the parent sends to one HTTP listener. */
const runHttp = (client: Client, label: string, addr: u8[], seed: u32): boolean => {
  const get: string = head("GET", "/split/get", "Connection: close", GET_LENGTH)
  const getCase = new Case(
    "GET",
    [],
    "",
    bytes(get),
    bytes(answerBody("GET", "/split/get", fillOf("GET", "/split/get", "Connection: close", GET_LENGTH), 0, 0))
  )
  if (!runCase(client, label, addr, getCase, everyOffset(toI32(getCase.msg.length)), `at all ${getCase.msg.length - 1} splits`)) {
    return false
  }

  const one: string = head("GET", "/one", "Accept: */*", 80)
  const two: string = head("GET", "/two", "Connection: close", 90)
  const pairCase = new Case(
    "pipelined pair",
    [],
    "",
    bytes(one + two),
    bytes(answerBody("GET", "/two", fillOf("GET", "/two", "Connection: close", 90), 0, 0))
  )
  if (!runCase(client, label, addr, pairCase, everyOffset(toI32(pairCase.msg.length)), `at all ${pairCase.msg.length - 1} splits`)) {
    return false
  }

  const body: u8[] = new Array<u8>(POST_BODY)
  let sum: i64 = 0
  for (let k: i32 = 0; k < POST_BODY; k++) {
    body[k] = patternByte(k)
    sum = weigh(sum, body[k], k)
  }
  const postHead: string = head("POST", "/split/post", `Content-Length: ${POST_BODY}\r\nConnection: close`, 160)
  const postCase = new Case(
    "POST",
    [],
    "",
    concat(bytes(postHead), body),
    bytes(answerBody("POST", "/split/post", fillOf("POST", "/split/post", `Content-Length: ${POST_BODY}\r\nConnection: close`, 160), POST_BODY, sum))
  )
  if (!runCase(client, label, addr, postCase, seededCuts(seed, toI32(postCase.msg.length), POST_ROUNDS), `at ${POST_ROUNDS} seeded splits`)) {
    return false
  }

  // The WebSocket frame: a handshake sent whole, then a masked text frame
  // and a close frame; the server echoes the text and answers the close.
  const handshake: u8[] = bytes(
    "GET /ws HTTP/1.1\r\nHost: 127.0.0.1\r\nConnection: Upgrade\r\nUpgrade: websocket\r\nSec-WebSocket-Version: 13\r\nSec-WebSocket-Key: dGhlIHNhbXBsZSBub25jZQ==\r\n\r\n"
  )
  const mask: u8[] = [toU8(1), toU8(2), toU8(3), toU8(4)]
  const payload: u8[] = bytes(letters(40, 3))
  const frame: u8[] | null = websocketFrame(true, WS_OP_TEXT, payload, 0, toI32(payload.length), mask)
  const closing: u8[] | null = websocketFrame(true, WS_OP_CLOSE, [toU8(3), toU8(232)], 0, 2, mask)
  if (frame === null || closing === null) {
    console.log(`${label}: the WebSocket frames could not be built`)
    return false
  }
  const wsCase = new Case("WebSocket frame", handshake, "\r\n\r\n", concat(frame, closing), concat(bytes(letters(40, 3)), [toU8(0x88), toU8(2), toU8(3), toU8(0xe8)]))
  return runCase(client, label, addr, wsCase, everyOffset(toI32(frame.length)), `at all ${frame.length - 1} splits`)
}

/** The raw splits: a request cut in two at ten offsets, each piece sent once the child has read the last, which the child counts receives for. */
const runRaw = (client: Client, label: string, addr: u8[]): boolean => {
  const msg: u8[] = bytes(head("GET", "/raw", "Connection: close", GET_LENGTH))
  for (let k: i32 = 0; k < RAW_SPLITS; k++) {
    const cut: i32 = 1 + (k * (GET_LENGTH - 2)) / (RAW_SPLITS - 1)
    const fd: i32 = client.open(addr)
    if (fd < 0) {
      console.log(`${label}: a raw connection failed with ${fd}`)
      return false
    }
    const ok: boolean = client.send(fd, msg, 0, cut) && client.read(fd, ACK) !== null
    const rest: boolean = ok && client.send(fd, msg, cut, toI32(msg.length)) && client.read(fd, ACK) !== null
    netClose(fd)
    if (!rest) {
      console.log(`${label}: a raw split at ${cut} could not be sent`)
      return false
    }
  }
  return true
}

/** The short-read stream: 100 bytes, a pause, then 2000. */
const runShort = (client: Client, addr: u8[]): boolean => {
  const msg: u8[] = new Array<u8>(SHORT_FIRST + SHORT_SECOND)
  for (let k: i32 = 0; k < toI32(msg.length); k++) {
    msg[k] = patternByte(k)
  }
  const fd: i32 = client.open(addr)
  if (fd < 0) {
    console.log(`ring: the short-read connection failed with ${fd}`)
    return false
  }
  const ok: boolean = client.send(fd, msg, 0, SHORT_FIRST)
  client.pause(GAP_MS)
  const rest: boolean = ok && client.send(fd, msg, SHORT_FIRST, toI32(msg.length))
  client.pause(GAP_MS)
  netClose(fd)
  if (!rest) {
    console.log(`ring: the short-read stream could not be sent`)
  }
  return rest
}

/** `s` as a decimal number, or -1 when it is not one. */
const decimal = (s: string): i64 => {
  if (s.length === 0) {
    return -1
  }
  let v: i64 = 0
  for (let i: i32 = 0; i < s.length; i += 1) {
    const d: i32 = toI32(s.charCodeAt(i)) - 48
    if (d < 0 || d > 9 || v > 1000000000000) {
      return -1
    }
    v = v * 10 + toI64(d)
  }
  return v
}

const selfPath = (): string => {
  return realpathSync("/proc/self/exe").unwrapOr(process.argv[0])
}

/** The ports the child listens on: ring HTTP, plain HTTP, ring raw, plain raw, ring short. */
const LISTENERS: i32 = 5

export const main = (): i32 => {
  const argv: string[] = process.argv
  if (argv.length >= 2 + LISTENERS && argv[1] === "child") {
    const ports: i32[] = []
    for (let k: i32 = 0; k < LISTENERS; k++) {
      ports.push(toI32(decimal(argv[2 + k])))
    }
    return child(ports)
  }
  let seed: u32 = toU32(toI32(monotonicNanos() % 2147483647) | 1)
  if (argv.length >= 3 && argv[1] === "--seed") {
    const given: i64 = decimal(argv[2])
    if (given < 0 || given > 4294967295) {
      console.log(`parent: --seed takes a number below 2^32, not ${argv[2]}`)
      return 1
    }
    seed = toU32(given)
  }
  console.log(`parent: seed ${seed} (rerun with --seed ${seed})`)

  // Free ports, held at once so they differ, then let go for the child.
  const probes: i32[] = []
  const ports: string[] = []
  for (let k: i32 = 0; k < LISTENERS; k++) {
    const probe: i32 = tcpListen("127.0.0.1", 0, 1)
    if (probe < 0) {
      console.log(`parent: listen failed with ${probe}`)
      return 1
    }
    probes.push(probe)
    ports.push(`${netLocalPort(probe)}`)
  }
  for (const probe of probes) {
    netClose(probe)
  }
  const pid: i32 = spawn([selfPath(), "child", ports[0], ports[1], ports[2], ports[3], ports[4]])
  if (pid <= 0) {
    console.log(`parent: the child could not be started: ${pid}`)
    return 1
  }
  const client = new Client()
  const addrs: u8[][] = []
  for (let k: i32 = 0; k < LISTENERS; k++) {
    const addr: u8[] = new Array<u8>(18)
    netAddress(addr, "127.0.0.1", toI32(decimal(ports[k])))
    addrs.push(addr)
  }

  // Wait for the child's last listener; a child that exits first, refused
  // rings among them, ends the wait with its status, and its 2 is passed on.
  const deadline: i64 = monotonicNanos() + ANSWER_PATIENCE * toI64(4)
  let listening: boolean = false
  while (!listening && monotonicNanos() < deadline) {
    const early: i32[] = waitPid(pid, 1)
    if (early[0] === pid) {
      console.log(`parent: the child exited with ${early[1]} before it listened`)
      return early[1] === 2 ? 2 : 1
    }
    const fd: i32 = client.open(addrs[LISTENERS - 1])
    listening = fd >= 0
    if (fd >= 0) {
      netClose(fd)
    } else {
      client.pause(20)
    }
  }
  // The probe connection to the short-read listener reads as an empty
  // stream there; the child counts only the one that carries bytes.
  let ok: boolean = listening
  if (!listening) {
    console.log(`parent: the child never listened`)
  }
  ok = ok && runHttp(client, "ring", addrs[0], seed)
  ok = ok && runHttp(client, "epoll", addrs[1], seed)
  ok = ok && runRaw(client, "ring", addrs[2])
  ok = ok && runRaw(client, "epoll", addrs[3])
  ok = ok && runShort(client, addrs[4])

  // Tell the child it is done, whatever happened, so it reports and exits.
  const quit: i32 = client.open(addrs[2])
  if (quit >= 0) {
    client.send(quit, bytes(QUIT), 0, toI32(QUIT.length))
    netClose(quit)
  }
  const done: i32[] = waitPid(pid, 0)
  if (!ok) {
    return 1
  }
  return done[1]
}
