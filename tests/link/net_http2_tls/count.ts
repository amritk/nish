// How `HttpServer` uses the monotonic clock, run under `count.c` by
// tests/run.js: `waits` turns the loop with nothing to do, `records` has many
// connections ask at once, for a turn to read and the program to answer
// together, `h1` leaves an answer over HTTP/1.1 for the next turn to send
// before it waits, and `starved` leaves it a connection to answer that had no
// request to be read into. The counter prints what it saw as the process exits; this
// program's exit status says whether every answer arrived.
import { netAddress, netClose, netRead, netWrite, tcpConnect } from "nish:net"
import { Secret, secret, wipe } from "nish:secret"
import { H2_FLAG_END_STREAM } from "nish/net/http2-frame"
import { getOf } from "../net_http2/peer"
import { H2TlsClient, TURNS } from "../net_http_server_carriers/client"
import { Rig, rigLimits } from "../net_http_server_carriers/rig"
import { leafPrivate } from "../net_tls_common/server"
import { ascii } from "../net_tls_record_common/bytes"

const WAITS: i32 = 1000
const ROUNDS: i32 = 64
const CLIENTS: i32 = 16
/** Longer than the server's own sweep, which then bounds every wait with a connection open. */
const H1_WAIT: i32 = 5000
/** Two requests pipelined: one the program answers and one it holds. */
const HELLO_SLOW: string =
  "GET /hello HTTP/1.1\r\nHost: localhost\r\n\r\nGET /slow HTTP/1.1\r\nHost: localhost\r\n\r\n"

/** `WAITS` turns that find nothing ready. */
const waits = (rig: Rig, key: Secret<u8[]>): boolean => {
  for (let k: i32 = 0; k < WAITS; k++) {
    rig.h.waitSigned(0, key)
  }
  return rig.taken === 0
}

/** `ROUNDS` rounds in which `CLIENTS` connections each ask once before any is answered. */
const records = (rig: Rig, key: Secret<u8[]>): boolean => {
  const clients: H2TlsClient[] = []
  let whole: boolean = true
  for (let k: i32 = 0; k < CLIENTS; k++) {
    const c = new H2TlsClient(rig)
    whole = c.handshake(rig.h2.port, key) && whole
    c.wire.preface()
    c.wire.settings([], [])
    c.flush(key, null, null)
    // The server's SETTINGS, its WINDOW_UPDATE and its acknowledgement.
    c.awaitFrames(3, key, null, null)
    clients.push(c)
  }
  for (let round: i32 = 0; round < ROUNDS; round++) {
    for (const c of clients) {
      c.wire.headers(1 + 2 * round, getOf("/hello"), H2_FLAG_END_STREAM)
      c.flush(key, null, null)
    }
    for (const c of clients) {
      // HEADERS and one DATA frame.
      c.awaitFrames(2, key, null, null)
    }
  }
  return whole && rig.taken === ROUNDS * CLIENTS
}

/**
 * `/hello` and `/slow` pipelined on one HTTP/1.1 connection. The program
 * answers the first and holds the second, so the first answer stays in the
 * server until the next turn, which sends it and then waits.
 */
const h1 = (rig: Rig, key: Secret<u8[]>): boolean => {
  const addr: u8[] = new Array<u8>(18)
  netAddress(addr, "127.0.0.1", rig.h2.h1Port)
  const fd: i32 = tcpConnect(addr)
  const requests: u8[] = ascii(HELLO_SLOW)
  const got: u8[] = new Array<u8>(1024)
  let sent: boolean = false
  let read: i32 = 0
  for (let turn: i32 = 0; turn < TURNS && read <= 0; turn++) {
    // Refused until the connection is up.
    sent = sent || netWrite(fd, requests, 0, toI32(requests.length)) === toI32(requests.length)
    rig.step(H1_WAIT, key, null, null)
    read = netRead(fd, got, 0, toI32(got.length))
  }
  return read > 0 && rig.held.length === 1
}

/**
 * `OPTIONS *`, which the server answers itself, on a connection that waits for
 * the pool's one request. A client that has gone holds that until the program
 * ends it, which sends nothing: the next turn has no output to flush, only the
 * waiting connection to read and answer before it waits.
 */
const starved = (rig: Rig, key: Secret<u8[]>): boolean => {
  const addr: u8[] = new Array<u8>(18)
  netAddress(addr, "127.0.0.1", rig.h2.h1Port)
  const gone: i32 = tcpConnect(addr)
  const slow: u8[] = ascii(HELLO_SLOW)
  let sent: boolean = false
  for (let turn: i32 = 0; turn < TURNS && rig.held.length === 0; turn++) {
    sent = sent || netWrite(gone, slow, 0, toI32(slow.length)) === toI32(slow.length)
    rig.step(1, key, null, null)
  }
  const fd: i32 = tcpConnect(addr)
  const options: u8[] = ascii("OPTIONS * HTTP/1.1\r\nHost: localhost\r\n\r\n")
  sent = false
  for (let turn: i32 = 0; turn < TURNS && !sent; turn++) {
    sent = netWrite(fd, options, 0, toI32(options.length)) === toI32(options.length)
    rig.step(1, key, null, null)
  }
  // With `/hello`'s answer unread, so the close resets the connection and the server drops it.
  netClose(gone)
  // Up to the next sweep, so that the last turn is measured from one just past.
  for (let turn: i32 = 0; turn < 4; turn++) {
    rig.step(H1_WAIT, key, null, null)
  }
  const got: u8[] = new Array<u8>(1024)
  const early: boolean = netRead(fd, got, 0, toI32(got.length)) > 0
  rig.answerHeld()
  rig.step(H1_WAIT, key, null, null)
  return !early && netRead(fd, got, 0, toI32(got.length)) > 0
}

/** Runs `profile`: whether every answer arrived. */
const run = (profile: string, rig: Rig, key: Secret<u8[]>): boolean => {
  if (profile === "records") {
    return records(rig, key)
  }
  if (profile === "starved") {
    return starved(rig, key)
  }
  return profile === "h1" ? h1(rig, key) : waits(rig, key)
}

export const main = (): i32 => {
  const key: Secret<u8[]> = secret(leafPrivate())
  const profile: string = process.argv.length > 1 ? process.argv[1] : ""
  const rig = new Rig(rigLimits(profile === "starved" ? 1 : CLIENTS), true, CLIENTS)
  const whole: boolean = profile !== "" && run(profile, rig, key)
  wipe(key)
  return whole ? 0 : 1
}
