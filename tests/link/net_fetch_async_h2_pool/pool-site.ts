// The servers of `net_fetch_async_h2_pool`: HTTP/2 sites that answer many
// requests of one connection at once, and a CONNECT proxy. Every response
// carries `x-conn`, the number of the connection it came on, and every whole
// request is written down, so a test counts what arrived, not only what was
// answered. What follows the last `/` of a path is the test's own mark.
//
// `/hold-N/…` is answered once N of them are open, and `/release` answers the
// ones that wait and has every later one answered at once. `/leave-N/…`: the Nth of them makes its
// connection send a GOAWAY that names the N/2th as the last it processed, and
// answer those alone; every later connection answers it as usual. `/refuse/…`
// is reset with REFUSED_STREAM, `/refuse-once/…` the first time its path is
// asked for, and `/broken/…` with INTERNAL_ERROR. The Nth `/drop-N/…` drops its
// connection, unanswered. `/silent/…` never answers, and `/mute/…` stops its
// connection answering anything again. `/big-N/…` is N bytes. Two `/split/…`
// are answered in two TLS records: the first ends inside the first one's body,
// and the second, sent when `/rest` is asked for (`-` while none is owed),
// holds the end of that body and the whole of the other answer. The bytes of a
// `/big-N/` or `/split/` answer follow the test's mark, so no two are alike.
//
// `/stay/…` waits until its connection is told what to do, on another one:
// `/free` answers them, `/free-MS` does so MS later, `/goaway-N` sends a GOAWAY
// that names the Nth of them as the last processed and answers up to it, and
// `/quit-N` sends that GOAWAY, answers none and closes. From then on every
// `/stay/` is answered at once, until `/keep`. Those orders are carried out, and
// answered, once as many `/stay/` wait as a connection may have streams, however
// slow the machine is. After `/none/…` its connection
// allows no stream at all and sends a PING every few milliseconds. The first `/pause-MS/…`
// of a connection stops it reading its socket for MS. Any other path
// answers its request line and what its body summed to.
//
// `/log` answers the requests written down since the last time it was asked,
// one `path` a line and never `/flat`, and `/stats` the connections that were opened since then,
// its own left out, with the most streams one had open at once.
import { netAddress, netClose, netLocalPort, netRead, netShutdown, netWrite, pollAdd, pollCreate, pollModify, pollRemove, pollWait, tcpAccept, tcpConnect, tcpListen, tcpListenFlags } from "nish:net"
import { kill, monotonicNanos, waitPid } from "nish:process"
import { Secret, secret, wipe } from "nish:secret"
import { httpFieldBytes } from "nish/net/http-fields"
import { H2_DATA, H2_ERROR, H2_NEED_MORE, H2_REQUEST, Http2Config, Http2Connection } from "nish/net/http2"
import { H2_ALPN, Http2TlsServer } from "nish/net/http2-tls"
import { TlsServerConfig } from "nish/net/tls"
import { TLS_SIGNATURE_ECDSA_SECP256R1_SHA256 } from "nish/net/tls/codec"
import { TLS_RECORD_DONE, TLS_RECORD_SIGN } from "nish/net/tls/record-server"
import { goodLeaf } from "../net_http_fetch_tls/certs"
import { leafPrivate, serverEphemeral, serverRandom } from "../net_tls_common/server"

const SLOTS: i32 = 32
/** Site `i` listens under this token plus `i`, and its slot `s` under `SLOT + i * 100 + s`. */
const LISTEN: i32 = 10
const PROXY_LISTEN: i32 = 20
const PROXY_DOWN: i32 = 21
const PROXY_UP: i32 = 22
const SLOT: i32 = 1000
const REFUSED_STREAM: i32 = 7
const INTERNAL_ERROR: i32 = 2

const text = (b: u8[]): string => String.fromBytes(b, 0, toI32(b.length))

/** The number after the first `-` of `path`, 0 for none. */
const numberOf = (path: string): i32 => {
  let n: i32 = 0
  for (let i: i32 = path.indexOf("-") + 1; i > 0 && i < toI32(path.length); i += 1) {
    const c: i32 = path.charCodeAt(i) - 48
    if (c < 0 || c > 9) {
      return n
    }
    n = (n * 10 + c) % 100000000
  }
  return n
}

/** The digit a path ends in, 0 for none. */
const markOf = (path: string): i32 => {
  const c: i32 = path.length === 0 ? 48 : path.charCodeAt(toI32(path.length) - 1)
  return c >= 48 && c <= 57 ? c - 48 : 0
}

/** One request a connection is answering. */
class Exchange {
  path: string
  method: string
  out: u8[] = []
  stream: i32
  at: i32 = 0
  received: i32 = 0
  sum: i32 = 0
  whole: boolean = false
  held: boolean = false
  writing: boolean = false
  done: boolean = false

  constructor(stream: i32, method: string, path: string) {
    this.stream = stream
    this.method = method
    this.path = path
  }
}

/** One connection. */
class Link {
  id: i32 = 0
  open: Exchange[] = []
  /** Set once it has sent a GOAWAY: a request above it is not answered. */
  last: i32 = 0x7fffffff
  /** Set by `/mute`. */
  mute: boolean = false
  /** Set by `/none`; `barred` once it has told the client. */
  none: boolean = false
  barred: boolean = false
  /** Until when `/pause-MS` keeps it from reading, 0 before one and -1 after. */
  pausedUntil: i64 = 0
}

export class PoolSite {
  server: Http2TlsServer
  links: Link[] = []
  /** What arrived since `/log` was asked for. */
  log: string = ""
  /** The paths `/refuse-once` has refused. */
  refused: string[] = []
  loop: i32
  listener: i32
  port: i32
  index: i32
  connections: i32 = 0
  /** How many connections there were when `/stats` was last asked for, that one included. */
  counted: i32 = 0
  peak: i32 = 0
  left: boolean = false
  freed: boolean = false
  /** Whether a `/stay` waits. */
  staying: boolean = true
  /** An order given before enough of them waited, and the slot it came on. */
  order: Exchange | null = null
  orderSlot: i32 = 0
  /** The streams a connection may have. */
  streams: i32
  /** When `/free-MS` frees them, 0 for never. */
  freeAt: i64 = 0
  /** The slot that owes the second record of `/split`, and that record. */
  splitSlot: i32 = -1
  splitRest: u8[] = []

  constructor(loop: i32, index: i32, streams: i32, window: i32) {
    const none: u8[] = []
    const config: TlsServerConfig = {
      certificateChain: [goodLeaf()],
      alpn: [H2_ALPN],
      quicTransportParameters: none,
      extraExtensions: none,
      signatureScheme: TLS_SIGNATURE_ECDSA_SECP256R1_SHA256,
      quic: false,
    }
    this.loop = loop
    this.index = index
    this.streams = streams
    this.listener = tcpListenFlags("127.0.0.1", 0, 64, 2)
    this.port = netLocalPort(this.listener)
    const settings: Http2Config = new Http2Config()
    settings.maxStreams = streams
    if (window > 0) {
      settings.initialWindowSize = window
      settings.connectionWindowSize = window
    }
    this.server = new Http2TlsServer(config, settings, this.listener, SLOTS)
    for (let i: i32 = 0; i < SLOTS; i += 1) {
      this.links.push(new Link())
    }
    pollAdd(loop, this.listener, 1, LISTEN + index)
  }

  token(slot: i32): i32 {
    return SLOT + this.index * 100 + slot
  }

  accept(): void {
    let slot: i32 = this.server.accept(serverRandom(), serverEphemeral())
    while (slot >= 0 && slot < SLOTS) {
      this.connections += 1
      this.links[slot] = new Link()
      this.links[slot].id = this.connections
      pollAdd(this.loop, this.server.fd(slot), 1, this.token(slot))
      slot = this.server.accept(serverRandom(), serverEphemeral())
    }
  }

  /** A slot's socket is ready: takes what it read, then sends what every slot owes. */
  drive(slot: i32, events: i32): void {
    if (!this.server.holds(slot) || this.links[slot].pausedUntil > toI64(0)) {
      return
    }
    const wants: i32 = (events & 5) !== 0 ? this.server.readable(slot) : this.server.writable(slot)
    if ((wants & TLS_RECORD_SIGN) !== 0) {
      const key: Secret<u8[]> = secret(leafPrivate())
      this.server.signP256(slot, key)
      wipe(key)
    }
    const link: Link = this.links[slot]
    const conn: Http2Connection = this.server.connection(slot)
    // `next` can answer H2_NEED_MORE while TLS still holds bytes, which no
    // event of the socket announces: ask again before waiting.
    let idle: i32 = 0
    while (idle < 8) {
      const event: i32 = this.server.next(slot)
      if (event === H2_ERROR) {
        break
      }
      idle = event === H2_NEED_MORE ? idle + 1 : 0
      if (event === H2_REQUEST) {
        const path: string = text(conn.fields.path)
        link.open.push(new Exchange(conn.stream, text(conn.fields.method), path))
        if (link.pausedUntil === toI64(0) && path.startsWith("/pause-")) {
          link.pausedUntil = monotonicNanos() + toI64(numberOf(path)) * toI64(1000000)
        }
        if (conn.active > this.peak) {
          this.peak = conn.active
        }
      }
      if (event === H2_REQUEST || event === H2_DATA) {
        this.take(slot, link, conn, event)
      }
    }
    this.settleAll()
  }

  settleAll(): void {
    for (let i: i32 = 0; i < SLOTS; i += 1) {
      if (this.server.holds(i)) {
        this.settle(i)
      }
    }
  }

  take(slot: i32, link: Link, conn: Http2Connection, event: i32): void {
    for (const e of link.open) {
      if (e.stream === conn.stream && !e.whole) {
        for (let i: i32 = 0; event === H2_DATA && i < conn.dataLength; i += 1) {
          e.sum = (e.sum + toI32(conn.data[conn.dataStart + i])) % 1000003
        }
        e.received += event === H2_DATA ? conn.dataLength : 0
        if (conn.endStream) {
          e.whole = true
          this.answer(slot, link, conn, e)
        }
      }
    }
  }

  /** Writes what `slot` owes, as far as the windows and the socket take it. */
  settle(slot: i32): void {
    const link: Link = this.links[slot]
    const conn: Http2Connection = this.server.connection(slot)
    let wants: i32 = this.server.flush(slot)
    let more: boolean = true
    for (let pass: i32 = 0; more && pass < 4096 && this.server.holds(slot); pass += 1) {
      more = false
      for (const e of link.open) {
        if (e.writing) {
          const length: i32 = toI32(e.out.length)
          const n: i32 = conn.writeData(e.stream, e.out, e.at, length - e.at, true)
          if (n >= 0) {
            e.at += n
            e.writing = e.at < length
            e.done = !e.writing
            more = true
          }
        }
      }
      wants = this.server.flush(slot)
    }
    const kept: Exchange[] = []
    for (const e of link.open) {
      if (!e.done) {
        kept.push(e)
      }
    }
    link.open = kept
    if ((wants & TLS_RECORD_DONE) !== 0) {
      this.server.close(slot)
      return
    }
    pollModify(this.loop, this.server.fd(slot), wants & (link.pausedUntil > toI64(0) ? 2 : 3), this.token(slot))
  }

  reply(slot: i32, e: Exchange, out: u8[]): void {
    const names: u8[][] = [httpFieldBytes("x-conn")]
    const values: u8[][] = [httpFieldBytes(`${this.links[slot].id}`)]
    this.server.connection(slot).respond(e.stream, 200, names, values, false)
    e.held = false
    e.out = out
    e.writing = true
  }

  echo(slot: i32, e: Exchange): void {
    this.reply(slot, e, httpFieldBytes(`${e.method} ${e.path} ${e.received} bytes sum ${e.sum}`))
  }

  /** How many requests under `prefix` wait, over every connection. */
  waiting(prefix: string): i32 {
    let n: i32 = 0
    for (let i: i32 = 0; i < SLOTS; i += 1) {
      for (const e of this.links[i].open) {
        if (this.server.holds(i) && e.held && e.path.startsWith(prefix)) {
          n += 1
        }
      }
    }
    return n
  }

  /** The slot that has a `/stay` waiting, -1 for none. */
  stayed(): i32 {
    for (let i: i32 = 0; i < SLOTS; i += 1) {
      for (const e of this.links[i].open) {
        if (this.server.holds(i) && e.held && e.path.startsWith("/stay/")) {
          return i
        }
      }
    }
    return -1
  }

  /** What a site does without being asked: `/free-MS`, the end of `/pause-MS`, and the PINGs of `/none`. */
  tick(): void {
    const order: Exchange | null = this.order
    if (order !== null && this.waiting("/stay/") >= this.streams) {
      this.order = null
      this.told(order.path)
      if (this.server.holds(this.orderSlot)) {
        this.echo(this.orderSlot, order)
      }
      this.settleAll()
    }
    if (this.freeAt !== toI64(0) && monotonicNanos() >= this.freeAt) {
      this.freeAt = 0
      this.staying = false
      this.release()
      this.settleAll()
    }
    for (let i: i32 = 0; i < SLOTS; i += 1) {
      const link: Link = this.links[i]
      if (link.pausedUntil > toI64(0) && monotonicNanos() >= link.pausedUntil) {
        link.pausedUntil = -1
        this.drive(i, 1)
      }
      if (link.none && link.open.length === 0 && this.server.holds(i)) {
        if (!link.barred) {
          link.barred = true
          this.raw(i, [0, 0, 6, 4, 0, 0, 0, 0, 0, 0, 3, 0, 0, 0, 0])
        }
        this.raw(i, [0, 0, 8, 6, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0])
      }
    }
  }

  /** `/free`, `/free-MS`, `/goaway-N`, `/quit-N` and `/keep`; whether `path` is one. */
  told(path: string): boolean {
    const slot: i32 = this.stayed()
    if (path === "/keep") {
      this.staying = true
    } else if (path === "/free") {
      this.staying = false
      this.release()
    } else if (path.startsWith("/free-")) {
      this.freeAt = monotonicNanos() + toI64(numberOf(path)) * toI64(1000000)
    } else if (path.startsWith("/goaway-") || path.startsWith("/quit-")) {
      this.staying = false
      if (slot >= 0) {
        this.leave(slot, this.links[slot], numberOf(path), path.startsWith("/goaway-"))
        if (path.startsWith("/quit-")) {
          netShutdown(this.server.fd(slot), 1)
        }
      }
    } else {
      return false
    }
    return true
  }

  /** Answers every request that waits. */
  release(): void {
    for (let i: i32 = 0; i < SLOTS; i += 1) {
      for (const e of this.links[i].open) {
        if (this.server.holds(i) && e.held) {
          this.echo(i, e)
        }
      }
    }
  }

  reset(conn: Http2Connection, e: Exchange, code: i32): void {
    e.done = true
    conn.reset(e.stream, code)
  }

  /** The request `e` is whole: writes it down and answers it. */
  answer(slot: i32, link: Link, conn: Http2Connection, e: Exchange): void {
    const path: string = e.path
    if (path === "/stats") {
      this.reply(slot, e, httpFieldBytes(`${this.connections - this.counted - 1} connections, peak ${this.peak}`))
      this.counted = this.connections
      this.peak = 0
      return
    }
    if (path === "/log") {
      this.reply(slot, e, httpFieldBytes(this.log))
      this.log = ""
      return
    }
    if (path === "/release") {
      this.freed = true
      this.release()
      this.echo(slot, e)
      return
    }
    if (path.startsWith("/free") || path.startsWith("/goaway-") || path.startsWith("/quit-")) {
      this.order = e
      this.orderSlot = slot
      return
    }
    if (this.told(path)) {
      this.echo(slot, e)
      return
    }
    if (path !== "/flat") {
      this.log = `${this.log}${e.method} ${path}\n`
    }
    link.none = link.none || path.startsWith("/none/")
    link.mute = link.mute || path.startsWith("/mute/")
    if (e.stream > link.last || link.mute || path.startsWith("/silent")) {
      return
    }
    if (path.startsWith("/split/")) {
      e.held = true
      if (this.waiting("/split/") === 2) {
        this.split(slot, link)
      }
      return
    }
    if (path === "/rest") {
      if (this.splitSlot < 0) {
        this.reply(slot, e, [45])
        return
      }
      this.raw(this.splitSlot, this.splitRest)
      this.splitSlot = -1
    }
    if (path.startsWith("/stay/") && this.staying) {
      e.held = true
    } else if (path.startsWith("/hold-") && !this.freed) {
      e.held = true
      if (this.waiting("/hold-") >= numberOf(path)) {
        this.release()
      }
    } else if (path.startsWith("/leave-") && !this.left) {
      e.held = true
      if (this.waiting("/leave-") >= numberOf(path)) {
        this.left = true
        this.leave(slot, link, numberOf(path) / 2, true)
      }
    } else if (path.startsWith("/drop-")) {
      e.held = true
      if (this.waiting("/drop-") >= numberOf(path)) {
        this.server.flush(slot)
        netShutdown(this.server.fd(slot), 1)
      }
    } else if (path.startsWith("/refuse/") || (path.startsWith("/refuse-once/") && this.refused.indexOf(path) < 0)) {
      this.refused.push(path)
      this.reset(conn, e, REFUSED_STREAM)
    } else if (path.startsWith("/broken/")) {
      this.reset(conn, e, INTERNAL_ERROR)
    } else if (path.startsWith("/big-")) {
      const big: u8[] = new Array<u8>(numberOf(path))
      const mark: i32 = markOf(path)
      for (let i: i32 = 0; i < toI32(big.length); i += 1) {
        big[i] = toU8(33 + (i + mark) % 89)
      }
      this.reply(slot, e, big)
    } else {
      this.echo(slot, e)
    }
  }

  /** Sends a GOAWAY that names the `processed`th open request as the last, and answers up to it if `answers`. */
  leave(slot: i32, link: Link, processed: i32, answers: boolean): void {
    let last: i32 = 0
    for (let i: i32 = 0; i < processed && i < toI32(link.open.length); i += 1) {
      last = link.open[i].stream
      if (answers) {
        this.echo(slot, link.open[i])
      }
    }
    link.last = last
    // The client asks for those above `last` elsewhere, and this link may outlast it: nobody waits here.
    for (const e of link.open) {
      if (e.stream > last) {
        e.held = false
      }
    }
    // Behind the server's back: its own `goaway` names the last it read.
    const frame: u8[] = [0, 0, 8, 7, 0, 0, 0, 0, 0, 0, 0, toU8(last / 256), toU8(last % 256), 0, 0, 0, 0]
    this.raw(slot, frame)
  }

  /** Sends `bytes` as one TLS record, past the server's own HTTP/2 connection. */
  raw(slot: i32, bytes: u8[]): void {
    this.server.flush(slot)
    this.server.tls.connection(slot).write(bytes, 0, toI32(bytes.length))
    this.server.tls.flush(slot)
  }

  /** Answers the two open `/split` requests, but keeps the second record back for `/rest`. */
  split(slot: i32, link: Link): void {
    const both: u8[] = []
    for (const e of link.open) {
      if (e.path.startsWith("/split/")) {
        // The first body is 16000 bytes; the second fills the record: 8000 + 10 + 9 + 8365 = 16384.
        const length: i32 = both.length === 0 ? 16000 : 8365
        // HEADERS with END_HEADERS and `:status: 200`, then DATA with END_STREAM.
        for (const b of [toI32(0), 0, 1, 1, 4, 0, 0, e.stream / 256, e.stream % 256, 0x88]) {
          both.push(toU8(b))
        }
        for (const b of [toI32(0), length / 256, length % 256, 0, 1, 0, 0, e.stream / 256, e.stream % 256]) {
          both.push(toU8(b))
        }
        for (let i: i32 = 0; i < length; i += 1) {
          both.push(toU8(97 + markOf(e.path)))
        }
        e.held = false
        e.done = true
      }
    }
    this.raw(slot, both.slice(0, 8019))
    this.splitSlot = slot
    this.splitRest = both.slice(8019)
  }
}

/**
 * Four sites, of 100 streams a connection, of 4, of 1, and of 8 with windows of
 * 256 MiB, and a proxy to the first that carries one tunnel.
 */
export class PoolServers {
  loop: i32
  sites: PoolSite[] = []
  buf: u8[] = new Array<u8>(16384)
  head: string = ""
  listener: i32
  proxyPort: i32
  down: i32 = -1
  up: i32 = -1

  constructor() {
    this.loop = pollCreate()
    this.sites.push(new PoolSite(this.loop, 0, 100, 0))
    this.sites.push(new PoolSite(this.loop, 1, 4, 0))
    this.sites.push(new PoolSite(this.loop, 2, 1, 0))
    this.sites.push(new PoolSite(this.loop, 3, 8, 268435456))
    this.listener = tcpListen("127.0.0.1", 0, 8)
    this.proxyPort = netLocalPort(this.listener)
    pollAdd(this.loop, this.listener, 1, PROXY_LISTEN)
  }

  send(fd: i32, len: i32): void {
    let at: i32 = 0
    for (let spins: i32 = 0; at < len && spins < 1000000; spins += 1) {
      const n: i32 = netWrite(fd, this.buf, at, len - at)
      at += n > 0 ? n : 0
    }
  }

  proxyEnd(): void {
    if (this.down >= 0) {
      pollRemove(this.loop, this.down)
      netClose(this.down)
    }
    if (this.up >= 0) {
      pollRemove(this.loop, this.up)
      netClose(this.up)
    }
    this.down = -1
    this.up = -1
    this.head = ""
  }

  /** The proxy's own sockets: a CONNECT opens the tunnel, then each end's bytes go to the other. */
  proxy(token: i32): void {
    if (token === PROXY_LISTEN) {
      const peer: u8[] = new Array<u8>(18)
      const fd: i32 = tcpAccept(this.listener, peer)
      if (fd >= 0) {
        this.proxyEnd()
        this.down = fd
        pollAdd(this.loop, fd, 1, PROXY_DOWN)
      }
      return
    }
    const from: i32 = token === PROXY_DOWN ? this.down : this.up
    if (from < 0) {
      return
    }
    const n: i32 = netRead(from, this.buf, 0, toI32(this.buf.length))
    if (n === -11) {
      return
    }
    if (n <= 0) {
      this.proxyEnd()
      return
    }
    if (this.up >= 0) {
      this.send(token === PROXY_DOWN ? this.up : this.down, n)
      return
    }
    this.head = this.head + String.fromBytes(this.buf, 0, n)
    if (this.head.indexOf("\r\n\r\n") < 0) {
      return
    }
    const addr: u8[] = new Array<u8>(18)
    netAddress(addr, "127.0.0.1", this.sites[0].port)
    this.up = tcpConnect(addr)
    pollAdd(this.loop, this.up, 1, PROXY_UP)
    const established: u8[] = httpFieldBytes("HTTP/1.1 200 Connection established\r\n\r\n")
    for (let i: i32 = 0; i < toI32(established.length); i += 1) {
      this.buf[i] = established[i]
    }
    this.send(this.down, toI32(established.length))
  }

  /** Serves until the client `pid` ends, and answers its exit status. */
  serve(pid: i32): i32 {
    const ready: i32[] = new Array<i32>(128)
    const start: i64 = monotonicNanos()
    while (true) {
      const status: i32[] = waitPid(pid, 1)
      if (status[0] === pid) {
        return status[1]
      }
      if (monotonicNanos() - start > toI64(100000) * toI64(1000000)) {
        kill(pid, 9)
        waitPid(pid, 0)
        console.log("FAIL  the client ran past 100 s")
        return 99
      }
      for (const site of this.sites) {
        site.tick()
      }
      const count: i32 = pollWait(this.loop, ready, 20)
      for (let i: i32 = 0; i < count; i += 1) {
        const token: i32 = ready[i * 2]
        if (token >= SLOT) {
          this.sites[(token - SLOT) / 100].drive((token - SLOT) % 100, ready[i * 2 + 1])
        } else if (token >= PROXY_LISTEN) {
          this.proxy(token)
        } else {
          this.sites[token - LISTEN].accept()
        }
      }
    }
  }
}
