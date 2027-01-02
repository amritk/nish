// A generated run of streams over h2c, for a frame that reaches the wrong
// request: opens, bodies in two parts, resets, late answers, connections put in
// the place of others, wider tables and expired bodies, with frames on ids just
// closed and ids never opened among them. Every body names its own connection
// and stream, so an answer that carries another's is counted as wrong, and the
// last column is a hash of every frame the server sent: the scan of the table
// that the index replaced gives the same one.
import { HttpServerLimits } from "nish/net/http-server"
import { H2_CANCEL, H2_FLAG_END_STREAM } from "nish/net/http2-frame"
import { Http2Config } from "nish/net/http2"
import { netClose, netRead, tcpListenFlags } from "nish:net"
import { secret, Secret, wipe } from "nish:secret"
import { n32 } from "../net_quic_frame/typed"
import { leafPrivate, tcpConfig } from "../net_tls_common/server"
import { getOf, postOf } from "../net_http2/peer"
import { rigLimits, Rig } from "../net_http_server_carriers/rig"
import { H2cClient, TURNS } from "../net_http_server_carriers/client"
import { ZERO } from "../net_tls_record_common/bytes"

/** What `netRead` answers when nothing waits. */
const WOULD_BLOCK: i32 = -11

/** The opaque bytes of every PING, whose answer says the server has read all that was sent before it. */
const MARK: string = "0102030405060708"

/** How many connections a run keeps. */
const PEERS: i32 = 4

/** One connection, and what its client knows of each stream. */
class Peer {
  c: H2cClient
  /** The next id to open, the ids whose body is still to end, how much of each is sent, and those the program holds. */
  next: i32 = 1
  open: i32[] = []
  sent: i32[] = []
  held: i32[] = []
  /** Ids that are closed, or were passed over. */
  gone: i32[] = []
  /** Which connection of the run it is, so that no two say the same. */
  tag: i32

  constructor(c: H2cClient, tag: i32) {
    this.c = c
    this.tag = tag
  }
}

/** A run: the server, its connections, and what has been seen. */
class Run {
  rig: Rig
  readonly key: Secret<u8[]>
  peers: Peer[] = []
  tags: i32 = 0
  seed: u32
  hash: u32 = 2166136261
  lines: i32 = 0
  opened: i32 = 0
  answered: i32 = 0
  refused: i32 = 0
  expired: i32 = 0
  replaced: i32 = 0
  wrong: i32 = 0
  /** The most streams one connection had open at once. */
  most: i32 = 0

  constructor(limits: HttpServerLimits, seed: u32) {
    this.rig = new Rig(limits, false, PEERS)
    this.seed = seed
    this.key = secret(leafPrivate())
    for (let k: i32 = 0; k < PEERS; k++) {
      this.peers.push(new Peer(this.connected(), this.made()))
    }
  }

  /** Wipes the key. */
  wipe(): void {
    wipe(this.key)
  }

  /** A number in `0 .. n - 1`. */
  pick(n: i32): i32 {
    let x: u32 = this.seed
    x = x ^ (x << 13)
    x = x ^ (x >>> 17)
    x = x ^ (x << 5)
    this.seed = x
    return toI32((x >>> 8) % toU32(n))
  }

  /** Adds `line` to the hash. */
  note(line: string): void {
    let h: u32 = this.hash
    for (let k: i32 = 0; k < toI32(line.length); k++) {
      h = (h ^ toU32(line.charCodeAt(k))) * 16777619
    }
    this.hash = (h ^ 10) * 16777619
    this.lines = this.lines + 1
  }

  /** The number of the connection now made: three digits, so every body is as long as the next. */
  made(): i32 {
    this.tags = this.tags + 1
    return 100 + this.tags
  }

  /** A client past the handshake. */
  connected(): H2cClient {
    const c = new H2cClient(this.rig)
    c.connect(this.rig.h2.h2cPort)
    c.wire.preface()
    const none: i32[] = []
    const noValues: i64[] = []
    c.wire.settings(none, noValues)
    c.wire.settingsAck()
    c.flush(this.key)
    c.awaitFrames(n32(3), this.key)
    return c
  }

  /**
   * Turn `turn` of the server's loop and a read for `c`. The first turns do not
   * wait, as what was sent over the loopback has come: `H2cClient.turn` waits
   * 5 ms in each, a minute over these runs.
   */
  turn(c: H2cClient, turn: i32): void {
    this.rig.step(turn < 20 ? ZERO : n32(5), this.key, null, null)
    let n: i32 = netRead(c.fd, c.buf, ZERO, toI32(c.buf.length))
    while (n > 0) {
      c.log.push(c.buf, ZERO, n)
      n = netRead(c.fd, c.buf, ZERO, toI32(c.buf.length))
    }
    if (n !== WOULD_BLOCK && n <= 0) {
      c.closed = true
    }
  }

  /** Sends what `p` has written and a PING, and turns the loop until the PING is answered or the connection ends. */
  sync(p: Peer): void {
    const c: H2cClient = p.c
    const ack: string = `PING ack ${MARK}`
    c.wire.ping(MARK)
    c.flush(this.key)
    for (let turn: i32 = 0; turn < TURNS && !c.closed && !c.log.frames.includes(ack); turn++) {
      this.turn(c, turn)
    }
  }

  /** Turns the loop until `frame` has come for `p`; whether it did. */
  awaits(p: Peer, frame: string): boolean {
    const c: H2cClient = p.c
    for (let turn: i32 = 0; turn < TURNS && !c.closed && !c.log.frames.includes(frame); turn++) {
      this.turn(c, turn)
    }
    return c.log.frames.includes(frame)
  }

  /** Notes what came for connection `at` in `what`, and puts another in its place if the server ended it. */
  settle(at: i32, what: string): void {
    const p: Peer = this.peers[at]
    this.note(what)
    for (const f of p.c.log.frames) {
      if (f.startsWith("HEADERS")) {
        const status: i32 = toI32(f.indexOf(":status="))
        this.note(f.slice(0, status + 11))
      } else if (!f.startsWith("PING") && !f.startsWith("WINDOW_UPDATE")) {
        this.note(f)
      }
    }
    p.c.log.take()
    if (p.c.closed) {
      this.note("closed")
      this.replace(at)
    }
  }

  /** Puts a new connection in the place of `at`'s, which the server has closed. */
  replace(at: i32): void {
    netClose(this.peers[at].c.fd)
    const { h } = this.rig
    for (let turn: i32 = 0; turn < TURNS && h.connections() >= PEERS; turn++) {
      this.rig.step(turn < 20 ? ZERO : n32(5), this.key, null, null)
    }
    this.peers[at] = new Peer(this.connected(), this.made())
    this.replaced = this.replaced + 1
  }

  /** What the body of stream `id` of `p` says: as long for every id. */
  body(p: Peer, id: i32): string {
    return `c${p.tag}-${100000 + id}`
  }

  /** Opens a stream on `at`, its body to come, or a request the program holds. */
  opens(at: i32, slow: boolean): void {
    const p: Peer = this.peers[at]
    // One id in four is passed over, so it is closed without ever having been open.
    if (this.pick(4) === 0) {
      p.gone.push(p.next)
      p.next = p.next + 2
    }
    const id: i32 = p.next
    p.next = id + 2
    const before: i32 = toI32(this.rig.held.length)
    if (slow) {
      p.c.wire.headers(id, getOf("/slow"), H2_FLAG_END_STREAM)
    } else {
      p.c.wire.headers(id, postOf("/echo", toI32(this.body(p, id).length)), ZERO)
    }
    this.sync(p)
    if (p.c.log.frames.includes(`RST_STREAM ${id} 7`)) {
      this.refused = this.refused + 1
      p.gone.push(id)
    } else if (slow) {
      for (let turn: i32 = 0; turn < TURNS && toI32(this.rig.held.length) === before; turn++) {
        this.turn(p.c, turn)
      }
      p.held.push(id)
      this.opened = this.opened + 1
    } else {
      p.open.push(id)
      p.sent.push(0)
      this.opened = this.opened + 1
    }
    this.most = Math.max(this.most, toI32(p.open.length) + toI32(p.held.length))
    this.settle(at, `open ${at} ${id}`)
  }

  /** Takes the open stream at `k` from `p`'s lists. */
  drop(p: Peer, k: i32): void {
    const open: i32[] = []
    const sent: i32[] = []
    for (let j: i32 = 0; j < toI32(p.open.length) && j < toI32(p.sent.length); j++) {
      if (j !== k) {
        open.push(p.open[j])
        sent.push(p.sent[j])
      }
    }
    p.gone.push(p.open[k])
    p.open = open
    p.sent = sent
  }

  /** Sends more of the body of an open stream of `at`: the first part, or the rest, whose answer must be that body. */
  sends(at: i32): void {
    const p: Peer = this.peers[at]
    const n: i32 = toI32(p.open.length)
    if (n === 0) {
      return
    }
    const k: i32 = this.pick(n)
    const id: i32 = p.open[k]
    const from: i32 = p.sent[k]
    const text: string = this.body(p, id)
    if (from === 0) {
      p.sent[k] = 4
      p.c.wire.data(id, text.slice(0, 4), ZERO)
      this.sync(p)
    } else {
      p.c.wire.data(id, text.slice(from), H2_FLAG_END_STREAM)
      this.sync(p)
      if (this.awaits(p, `DATA ${id} ${text.length} "${text}" end`)) {
        this.answered = this.answered + 1
      } else {
        this.wrong = this.wrong + 1
      }
      this.drop(p, k)
    }
    this.settle(at, `send ${at} ${id}`)
  }

  /** Resets an open stream of `at`, or one the program holds. */
  resets(at: i32): void {
    const p: Peer = this.peers[at]
    if (this.pick(2) === 0 && p.open.length > 0) {
      const k: i32 = this.pick(toI32(p.open.length))
      p.c.wire.rst(p.open[k], H2_CANCEL)
      this.drop(p, k)
    } else if (p.held.length > 0) {
      const id: i32 = p.held[0]
      p.held = p.held.slice(1)
      p.gone.push(id)
      p.c.wire.rst(id, H2_CANCEL)
    }
    this.sync(p)
    this.settle(at, `reset ${at}`)
  }

  /** The program answers all it holds, those of streams and connections that are gone too. */
  answers(): void {
    this.rig.answerHeld()
    for (let at: i32 = 0; at < PEERS; at++) {
      const p: Peer = this.peers[at]
      for (const id of p.held) {
        if (this.awaits(p, `DATA ${id} 6 "hello\n" end`)) {
          this.answered = this.answered + 1
        } else {
          this.wrong = this.wrong + 1
        }
        p.gone.push(id)
      }
      p.held = []
      this.sync(p)
      this.settle(at, `answers ${at}`)
    }
  }

  /** A frame for a stream of `at` that is closed, was passed over, or is yet to open. */
  strays(at: i32): void {
    const p: Peer = this.peers[at]
    const n: i32 = toI32(p.gone.length)
    // The id closed last is the likeliest to be found by mistake, so half of these are for it.
    const back: i32 = this.pick(2) === 0 || n === 0 ? 1 : 1 + this.pick(n)
    const id: i32 = n > 0 && this.pick(8) > 0 ? p.gone[n - back] : p.next + 2 * this.pick(200)
    const kind: i32 = this.pick(8)
    if (kind < 3) {
      p.c.wire.windowUpdate(id, n32(5))
    } else if (kind < 5) {
      p.c.wire.rst(id, H2_CANCEL)
    } else if (kind < 7) {
      p.c.wire.data(id, "stray", ZERO)
    } else {
      p.c.wire.headers(id - (id & 1), getOf("/slow"), H2_FLAG_END_STREAM)
    }
    this.sync(p)
    this.settle(at, `stray ${at} ${id} ${kind}`)
  }

  /** Ends every body still to come. */
  drains(): void {
    for (let at: i32 = 0; at < PEERS; at++) {
      for (let left: i32 = 2 * toI32(this.peers[at].open.length); left > 0; left--) {
        this.sends(at)
      }
    }
  }

  /** One step: mostly opens and bodies, so that the tables fill. */
  step(): void {
    const at: i32 = this.pick(PEERS)
    const what: i32 = this.pick(20)
    if (what < 8) {
      this.opens(at, what < 2)
    } else if (what < 15) {
      this.sends(at)
    } else if (what < 17) {
      this.resets(at)
    } else if (what < 19) {
      this.strays(at)
    } else if (this.pick(3) === 0) {
      this.answers()
    }
  }

  /** Waits until the server has given up every body still to come, then sends one of each connection's a late part. */
  expires(): void {
    for (let at: i32 = 0; at < PEERS; at++) {
      const p: Peer = this.peers[at]
      const late: i32[] = p.open
      for (const id of late) {
        if (this.awaits(p, `RST_STREAM ${id} ${H2_CANCEL}`)) {
          this.expired = this.expired + 1
          this.note(`expired ${at} ${id}`)
        } else {
          this.wrong = this.wrong + 1
        }
        p.gone.push(id)
      }
      p.open = []
      p.sent = []
      // The order of the resets is the clock's, so they are noted by id above and not as they came.
      p.c.log.take()
      if (late.length > 0) {
        const id: i32 = late[this.pick(toI32(late.length))]
        p.c.wire.data(id, "late", H2_FLAG_END_STREAM)
        this.sync(p)
        this.settle(at, `late ${at} ${id}`)
      }
    }
  }

  /** The run's line. */
  report(name: string): void {
    console.log(`${name}: ${this.opened} opened, ${this.answered} answered, ${this.refused} refused, ${this.expired} expired, ${this.replaced} replaced, ${this.wrong} wrong, ${this.most} at once, ${this.lines} lines, ${this.hash}`)
  }
}

/** `steps` steps in tables of `requests / 4` entries. */
const narrow = (requests: i32, seed: u32, steps: i32): void => {
  const run = new Run(rigLimits(requests), seed)
  for (let k: i32 = 0; k < steps; k++) {
    run.step()
  }
  run.answers()
  run.report(`${requests / 4} entries, seed ${seed}`)
  run.wipe()
}

/**
 * Steps on both sides of a listener that widens the tables from 100 entries to
 * 150, which moves every entry but the first table's. These connections stay at
 * the 100 streams of their own listener; `net_http2_stream_index` fills a
 * widened index past its old width.
 */
const wider = (seed: u32, steps: i32): void => {
  const run = new Run(rigLimits(800), seed)
  for (let k: i32 = 0; k < 380; k++) {
    run.opens(k % PEERS, k % 11 === 0)
  }
  for (let k: i32 = 0; k < steps; k++) {
    run.step()
  }
  const config = new Http2Config()
  config.maxStreams = 150
  run.rig.h.listenHttp2Tls(tcpListenFlags("127.0.0.1", 0, 16, 2), tcpConfig(["h2"]), config, 1)
  run.rig.signed = true
  for (let k: i32 = 0; k < 240; k++) {
    run.opens(k % PEERS, k % 11 === 0)
  }
  for (let k: i32 = 0; k < steps; k++) {
    run.step()
  }
  // An entry that a stream of the old tables did not give back leaves too few for these.
  run.answers()
  run.drains()
  for (let k: i32 = 0; k < 100 * PEERS; k++) {
    run.opens(k % PEERS, k % 11 === 0)
  }
  run.answers()
  run.drains()
  run.report(`widened, seed ${seed}`)
  run.wipe()
}

/** Rounds of steps with every body left at the end of one expired before the next. */
const expiring = (seed: u32, rounds: i32): void => {
  const limits: HttpServerLimits = rigLimits(32)
  limits.bodyTimeout = 3000
  const run = new Run(limits, seed)
  for (let k: i32 = 0; k < rounds; k++) {
    for (let j: i32 = 0; j < 60; j++) {
      run.step()
    }
    run.expires()
  }
  run.answers()
  run.report(`expiring, seed ${seed}`)
  run.wipe()
}

export const main = (): i32 => {
  narrow(4, 11, 400)
  narrow(8, 12, 400)
  narrow(32, 13, 1000)
  narrow(128, 14, 1000)
  wider(15, 300)
  expiring(16, 2)
  return 0
}
