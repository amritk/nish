// How many times `HttpServer` reads the monotonic clock, run under `count.c`
// by tests/run.js: `waits` turns the loop with nothing to do, and `records`
// has many connections ask at once, for a turn to read and answer together.
// The counter prints its total as the process exits; this program's exit
// status says whether every answer arrived.
import { Secret, secret, wipe } from "nish:secret"
import { H2_FLAG_END_STREAM } from "nish/net/http2-frame"
import { getOf } from "../net_http2/peer"
import { H2TlsClient } from "../net_http_server_carriers/client"
import { Rig, rigLimits } from "../net_http_server_carriers/rig"
import { leafPrivate } from "../net_tls_common/server"

const WAITS: i32 = 1000
const ROUNDS: i32 = 64
const CLIENTS: i32 = 16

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

export const main = (): i32 => {
  const key: Secret<u8[]> = secret(leafPrivate())
  const rig = new Rig(rigLimits(CLIENTS), true, CLIENTS)
  const whole: boolean = process.argv.length > 1 && process.argv[1] === "records" ? records(rig, key) : waits(rig, key)
  wipe(key)
  return whole ? 0 : 1
}
