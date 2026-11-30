// The route a failing entropy source takes through `PgCarrier`'s TLS start,
// for the check in `tests/run.js` that runs this program twice: as it is,
// and under a helper that makes `getrandom` answer EPERM to every size but
// 16 (the Map seed) and 18 (the SCRAM nonce), so the connection dials and
// the draw that fails is the handshake's 32-byte random and key shares. A
// stand-in reads the SSLRequest, answers `S`, and then reads what follows.
// It prints `<stand-in> <query>`:
//
// - `hello` when the next byte is a TLS handshake record's (22), `closed`
//   when the stream ends with no byte, `other` for anything else;
// - `waiting` while the query has no final event, `failed` when it failed
//   with PG_ERR_CLOSED and socketError -1, `other` for any other event.
//
// With the source answering that is `hello waiting`; with it failing,
// `closed failed`, exit 0: the connection ends with no ClientHello sent and
// the query fails. A route that went back to `crypto.getRandomValues` would
// exit 1 instead.
import { HandlerLimits, HttpHandler } from "nish/net/handler"
import { PG_ERR_CLOSED, PG_TLS_REQUIRE, PgConfig, PgPool, pgTarget } from "nish/net/postgres"
import { PG_CARRIER_FAILED, PG_CARRIER_NONE, PgCarrier, PgCarrierLimits } from "nish/net/postgres-carrier"
import { Router, RouterLimits } from "nish/net/router"
import { netClose, netLocalPort, netRead, netWrite, tcpAccept, tcpListen } from "nish:net"
import { monotonicNanos } from "nish:process"
import { secret, wipe } from "nish:secret"

const AGAIN: i32 = -11
const FIVE_SECONDS: i64 = 5000000000

/** The stand-in: one connection, its SSLRequest, its `S`, and then the first byte or end of stream. */
class Stand {
  listener: i32
  fd: i32 = -1
  asked: i32 = 0
  buf: u8[]
  peer: u8[]
  said: string = ""

  constructor() {
    this.listener = tcpListen("127.0.0.1", 0, 4)
    this.buf = new Array<u8>(64)
    this.peer = new Array<u8>(18)
  }

  serve(): void {
    if (this.fd < 0) {
      this.fd = tcpAccept(this.listener, this.peer)
      return
    }
    if (this.said.length > 0) {
      return
    }
    if (this.asked < 8) {
      const got: i32 = netRead(this.fd, this.buf, this.asked, 8 - this.asked)
      if (got > 0) {
        this.asked += got
        if (this.asked === 8) {
          netWrite(this.fd, [toU8(83)], toI32(0), toI32(1))
        }
      } else if (got !== AGAIN) {
        this.said = "other"
      }
      return
    }
    const got: i32 = netRead(this.fd, this.buf, toI32(0), toI32(1))
    if (got === 0) {
      this.said = "closed"
    } else if (got > 0) {
      this.said = this.buf[0] === toU8(22) ? "hello" : "other"
    } else if (got !== AGAIN) {
      this.said = "other"
    }
  }
}

export const main = (): i32 => {
  const router = new Router(new RouterLimits())
  router.add("GET", "/")
  const h = new HttpHandler(new HandlerLimits(), tcpListen("127.0.0.1", 0, 4), router)
  const stand = new Stand()
  const config = new PgConfig()
  config.user = "app"
  config.tls = PG_TLS_REQUIRE
  const password = secret([toU8(112), toU8(119)])
  const pool = new PgPool(config, password, toI32(1), toI32(4))
  wipe(password)
  const types: i32[] = []
  pool.register("one", "select 1", types)
  const limits = new PgCarrierLimits()
  limits.queries = 1
  const c = new PgCarrier(limits, pool, pgTarget("127.0.0.1", netLocalPort(stand.listener)), h)
  c.run(null, toI32(1))
  let query: string = "waiting"
  const deadline: i64 = monotonicNanos() + FIVE_SECONDS
  while (monotonicNanos() < deadline && (stand.said.length === 0 || query === "waiting")) {
    stand.serve()
    h.wait(toI32(1))
    const event: i32 = c.next()
    if (event === PG_CARRIER_FAILED) {
      query = c.failure === PG_ERR_CLOSED && c.socketError === -1 ? "failed" : "other"
    } else if (event !== PG_CARRIER_NONE) {
      query = "other"
    }
    if (stand.said === "hello") {
      break
    }
  }
  if (stand.fd >= 0) {
    netClose(stand.fd)
  }
  console.log(`${stand.said} ${query}`)
  return 0
}
