// Which of a connection's entries in `HttpServer`'s stream tables is which
// stream's, over h2c: an entry is given back with every stream refused, goes to
// another stream once the client resets its own, which the late answer to the
// reset request leaves alone; a connection in the place of a closed one starts
// with none of its streams; and an entry is found at its new place once a listener
// with more streams has widened the tables.
import { HttpServerLimits } from "nish/net/http-server"
import { H2_CANCEL, H2_FLAG_END_STREAM } from "nish/net/http2-frame"
import { Http2Config } from "nish/net/http2"
import { netClose, netLocalPort, tcpListen } from "nish:net"
import { secret, Secret, wipe } from "nish:secret"
import { n32 } from "../net_quic_frame/typed"
import { leafPrivate, tcpConfig } from "../net_tls_common/server"
import { getOf, postOf } from "../net_http2/peer"
import { rigLimits, Rig } from "../net_http_server_carriers/rig"
import { H2cClient, H2TlsClient, TURNS } from "../net_http_server_carriers/client"
import { ZERO } from "../net_tls_record_common/bytes"

/** One check's line, as `name: what`. */
const say = (name: string, what: string): void => {
  console.log(`${name}: ${what}`)
}

/** `frames` less the date of each answer, which the clock moves. */
const undated = (frames: string): string => {
  const kept: string[] = []
  let rest: string = frames
  let at: i32 = toI32(rest.indexOf(" date="))
  while (at >= 0) {
    kept.push(rest.slice(0, at))
    const end: i32 = toI32(rest.indexOf(" GMT"))
    // The name's first byte is passed over when no date ends, so the walk always moves on.
    rest = end > at ? rest.slice(end + 4) : rest.slice(at + 1)
    at = toI32(rest.indexOf(" date="))
  }
  kept.push(rest)
  return kept.join("")
}

/** How many header blocks `frames` tells of. */
const blocks = (frames: string): i32 => {
  let n: i32 = 0
  let rest: string = frames
  let at: i32 = toI32(rest.indexOf("HEADERS"))
  while (at >= 0) {
    n++
    rest = rest.slice(at + 7)
    at = toI32(rest.indexOf("HEADERS"))
  }
  return n
}

/** A client of `rig` past the handshake. */
const connected = (rig: Rig, key: Secret<u8[]>): H2cClient => {
  const c = new H2cClient(rig)
  c.connect(rig.h2.h2cPort)
  c.wire.preface()
  const none: i32[] = []
  const noValues: i64[] = []
  c.wire.settings(none, noValues)
  c.wire.settingsAck()
  c.flush(key)
  c.awaitFrames(n32(3), key)
  return c
}

/** Asks for `/slow` on stream `id`: "held" once the program has it, or the frame that refused it. */
const slow = (rig: Rig, c: H2cClient, id: i32, key: Secret<u8[]>): string => {
  const held: i32 = toI32(rig.held.length)
  c.wire.headers(id, getOf("/slow"), H2_FLAG_END_STREAM)
  c.flush(key)
  for (let turn: i32 = 0; turn < TURNS; turn++) {
    if (toI32(rig.held.length) > held) {
      return "held"
    }
    if (c.log.frames.length > 0) {
      return c.log.take()
    }
    c.turn(key)
  }
  return "nothing"
}

/** Ten turns of the loop, for a frame that has no answer to be read. */
const settle = (c: H2cClient, key: Secret<u8[]>): void => {
  for (let turn: i32 = 0; turn < 10; turn++) {
    c.turn(key)
  }
}

/** Eight requests, two to a connection: four connections hold them all, and the fifth is refused until they are answered. */
const poolFull = (key: Secret<u8[]>): void => {
  const rig = new Rig(rigLimits(8), false, 8)
  const clients: H2cClient[] = []
  for (let k: i32 = 0; k < 4; k++) {
    const c = connected(rig, key)
    clients.push(c)
    slow(rig, c, n32(1), key)
    slow(rig, c, n32(3), key)
  }
  say("pool full, held", `${rig.held.length}`)
  const late = connected(rig, key)
  say("pool full, stream 1", slow(rig, late, n32(1), key))
  say("pool full, stream 3", slow(rig, late, n32(3), key))
  say("pool full, stream 5", slow(rig, late, n32(5), key))
  rig.answerHeld()
  say("pool free, stream 7", slow(rig, late, n32(7), key))
  say("pool free, stream 9", slow(rig, late, n32(9), key))
  say("table full, stream 11", slow(rig, late, n32(11), key))
}

/** A stream the client resets gives its entry to the next, which the program's answer to the reset request does not take from it. */
const outlived = (key: Secret<u8[]>): void => {
  const rig = new Rig(rigLimits(8), false, 2)
  const c = connected(rig, key)
  say("reset while held, stream 1", slow(rig, c, n32(1), key))
  c.wire.rst(n32(1), H2_CANCEL)
  c.flush(key)
  settle(c, key)
  say("reset while held, stream 3", slow(rig, c, n32(3), key))
  say("reset while held, stream 5", slow(rig, c, n32(5), key))
  rig.answerHeld()
  say("answered", undated(c.awaitFrames(n32(4), key)))
  say("answered, stream 7", slow(rig, c, n32(7), key))
  say("answered, stream 9", slow(rig, c, n32(9), key))
  rig.answerHeld()
  say("answered again", undated(c.awaitFrames(n32(4), key)))
}

/** A connection that takes the place of one closed with its table full finds none of that one's streams, and the late answers to them leave its own alone. */
const reused = (key: Secret<u8[]>): void => {
  const rig = new Rig(rigLimits(8), false, 1)
  const gone = connected(rig, key)
  slow(rig, gone, n32(1), key)
  slow(rig, gone, n32(3), key)
  // A request on an even stream ends the connection with both requests held, where a close alone waits for their answers.
  gone.wire.headers(n32(4), getOf("/slow"), H2_FLAG_END_STREAM)
  gone.flush(key)
  settle(gone, key)
  netClose(gone.fd)
  for (let turn: i32 = 0; turn < TURNS && rig.h.connections() > 0; turn++) {
    rig.step(n32(5), key, null, null)
  }
  say("reused, connections", `${rig.h.connections()}`)
  const c = connected(rig, key)
  c.wire.headers(n32(1), postOf("/echo", n32(5)), ZERO)
  c.flush(key)
  settle(c, key)
  say("reused, stream 3", slow(rig, c, n32(3), key))
  say("reused, answered late", `${rig.answerHeld()}`)
  c.wire.data(n32(1), "hello", H2_FLAG_END_STREAM)
  c.flush(key)
  say("reused, answers", `${blocks(c.awaitFrames(n32(4), key))}`)
  say("reused, stream 5", slow(rig, c, n32(5), key))
  say("reused, stream 7", slow(rig, c, n32(7), key))
}

/**
 * Tables of 100 entries widened to 150 while the second connection's holds 100
 * requests, one of them with its body still to come; then a connection allowed
 * 150 streams takes one of those tables, and holds 101 in it.
 */
const widened = (key: Secret<u8[]>): void => {
  const limits: HttpServerLimits = rigLimits(800)
  const rig = new Rig(limits, false, 4)
  const first = connected(rig, key)
  say("first table", slow(rig, first, n32(1), key))
  const c = connected(rig, key)
  c.wire.headers(n32(1), postOf("/echo", n32(5)), ZERO)
  c.flush(key)
  settle(c, key)
  for (let k: i32 = 1; k < 100; k++) {
    slow(rig, c, 2 * k + 1, key)
  }
  say("held before", `${rig.held.length}`)
  const config = new Http2Config()
  config.maxStreams = 150
  const tls: i32 = tcpListen("127.0.0.1", 0, 16)
  say("widened", `${rig.h.listenHttp2Tls(tls, tcpConfig(["h2"]), config, 1)}`)
  rig.signed = true
  // The body finds its request where the wider table put it.
  c.wire.data(n32(1), "hello", H2_FLAG_END_STREAM)
  c.flush(key)
  say("body after", undated(c.awaitFrames(n32(2), key)))
  // The entries of ten streams reset and of the one answered go to eleven more.
  for (let k: i32 = 1; k <= 10; k++) {
    c.wire.rst(2 * k + 1, H2_CANCEL)
  }
  c.flush(key)
  settle(c, key)
  for (let k: i32 = 0; k < 11; k++) {
    const what: string = slow(rig, c, 201 + 2 * k, key)
    if (what !== "held") {
      say("past 100", what)
    }
  }
  say("held after", `${rig.held.length}`)
  rig.answerHeld()
  // Eighty-nine of the streams from before the wider table and the eleven after it, a header and a body each.
  say("answers", `${blocks(c.awaitFrames(n32(200), key))}`)
  say("first answer", undated(first.awaitFrames(n32(2), key)))
  // Every entry from before is free again: were the old 100 still taken, only 50 of the 150 would be left.
  for (let k: i32 = 0; k < 100; k++) {
    const what: string = slow(rig, c, 223 + 2 * k, key)
    if (what !== "held") {
      say("refilled", what)
    }
  }
  say("held again", `${rig.held.length}`)
  rig.answerHeld()
  say("answers again", `${blocks(c.awaitFrames(n32(200), key))}`)
  netClose(first.fd)
  netClose(c.fd)
  for (let turn: i32 = 0; turn < TURNS && rig.h.connections() > 0; turn++) {
    rig.step(n32(5), key, null, null)
  }
  say("closed, connections", `${rig.h.connections()}`)
  const wide = new H2TlsClient(rig)
  say("handshake", `${wide.handshake(netLocalPort(tls), key) && wide.verified}`)
  const none: i32[] = []
  const noValues: i64[] = []
  wide.wire.preface()
  wide.wire.settings(none, noValues)
  wide.wire.settingsAck()
  for (let k: i32 = 0; k < 101; k++) {
    wide.wire.headers(2 * k + 1, getOf("/slow"), H2_FLAG_END_STREAM)
  }
  wide.flush(key, null, null)
  for (let turn: i32 = 0; turn < TURNS && rig.held.length < 101; turn++) {
    rig.step(n32(5), key, null, null)
  }
  say("held in a widened table", `${rig.held.length}`)
}

export const main = (): i32 => {
  const key = secret(leafPrivate())
  poolFull(key)
  outlived(key)
  reused(key)
  widened(key)
  wipe(key)
  return 0
}
