// The `PgCarrier` half of tls-client-groups.ts, in a program of its own:
// nish/net/postgres-carrier reaches nish/net/handler, whose `HttpRequest`
// cannot share a program with nish/net/fetch's.
//
//   <port>  a `PgCarrier` query under PG_TLS_REQUIRE to 127.0.0.1:<port>
//
// The listener in tests/run.js answers the SSLRequest with `S`, keeps the
// first TLS record and closes the connection, so the query fails; the
// program only has to send its ClientHello and return. It exits 0 once the
// attempt has ended and 2 on bad arguments.
import { HandlerLimits, HttpHandler } from "nish/net/handler"
import { PG_TLS_REQUIRE, PgConfig, PgPool, pgTarget } from "nish/net/postgres"
import { PG_CARRIER_BUILD, PG_CARRIER_DONE, PG_CARRIER_FAILED, PG_CARRIER_MISSING, PG_CARRIER_NONE, PgCarrier, PgCarrierLimits } from "nish/net/postgres-carrier"
import { Router, RouterLimits } from "nish/net/router"
import { tcpListen } from "nish:net"
import { monotonicNanos } from "nish:process"
import { secret, wipe } from "nish:secret"

const FIVE_SECONDS: i64 = 5000000000

/** The decimal number in `text`, or -1 when it is not one. */
const decimal = (text: string): i32 => {
  let n: i32 = 0
  if (text.length === 0 || text.length > 5) {
    return -1
  }
  for (let k: i32 = 0; k < toI32(text.length); k++) {
    const c: i32 = toI32(text.charCodeAt(k))
    if (c < 48 || c > 57) {
      return -1
    }
    n = n * 10 + (c - 48)
  }
  return n
}

/** One query through a `PgCarrier` to 127.0.0.1:`port` under PG_TLS_REQUIRE, until it ends. */
const viaPostgres = (port: i32): void => {
  const router = new Router(new RouterLimits())
  router.add("GET", "/")
  const h = new HttpHandler(new HandlerLimits(), tcpListen("127.0.0.1", 0, 4), router)
  const config = new PgConfig()
  config.user = "app"
  config.database = "db"
  config.tls = PG_TLS_REQUIRE
  const pw: u8[] = [112, 119]
  const password = secret(pw)
  const pool = new PgPool(config, password, toI32(1), toI32(4))
  wipe(password)
  const types: i32[] = []
  pool.register("one", "select 'ok'", types)
  const limits = new PgCarrierLimits()
  limits.queries = 1
  limits.connectTimeoutMs = 5000
  const c = new PgCarrier(limits, pool, pgTarget("127.0.0.1", port), h)
  if (c.run(null, toI32(1)) >= 0) {
    const deadline: i64 = monotonicNanos() + FIVE_SECONDS
    let ended: boolean = false
    while (!ended && monotonicNanos() < deadline) {
      h.wait(toI32(1))
      let event: i32 = c.next()
      while (event !== PG_CARRIER_NONE) {
        if (event === PG_CARRIER_BUILD) {
          c.connection().bindStart("one")
          c.connection().bindEnd()
          c.send()
        } else if (event === PG_CARRIER_DONE || event === PG_CARRIER_FAILED || event === PG_CARRIER_MISSING) {
          ended = true
        }
        event = c.next()
      }
    }
  }
  c.close()
}

export const main = (): i32 => {
  if (process.argv.length !== 2) {
    return 2
  }
  const port: i32 = decimal(process.argv[1])
  if (port <= 0) {
    return 2
  }
  viaPostgres(port)
  return 0
}
