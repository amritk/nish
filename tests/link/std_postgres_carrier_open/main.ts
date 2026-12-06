// `openPgCarrier` answers what `new PgCarrier` panics on as an `Err`: a cap
// out of range, and PG_TLS_VERIFY_FULL with no root certificate to read
// (std_postgres_tls_roots_panic is the constructor's panic). A carrier under
// require, which reads no roots, opens. docs/security/postgres.md, "Panic sites".
import { HandlerLimits, HttpHandler } from "nish/net/handler"
import { PG_TLS_REQUIRE, PG_TLS_VERIFY_FULL, PgConfig, PgPool, pgTarget } from "nish/net/postgres"
import { PgCarrier, PgCarrierLimits, openPgCarrier } from "nish/net/postgres-carrier"
import { Router, RouterLimits } from "nish/net/router"
import { netLocalPort, tcpListen } from "nish:net"
import { secret, wipe } from "nish:secret"

/** What `openPgCarrier` answers under TLS mode `tls` and `limits`, its roots read from a file that is not there. */
const open = (tls: i32, limits: PgCarrierLimits): string => {
  const handler = new HttpHandler(new HandlerLimits(), tcpListen("127.0.0.1", 0, 4), new Router(new RouterLimits()))
  const config = new PgConfig()
  config.user = "app"
  config.tls = tls
  config.tlsRootsPath = "/nonexistent/roots.pem"
  const password = secret(new Array<u8>(2))
  const pool = new PgPool(config, password, 1, 4)
  wipe(password)
  const silent: i32 = tcpListen("127.0.0.1", 0, 4)
  const opened: Result<PgCarrier, string> = openPgCarrier(limits, pool, pgTarget("127.0.0.1", netLocalPort(silent)), handler)
  return opened.isErr() ? `Err: ${opened.error}` : "Ok"
}

export const main = (): i32 => {
  const capped = new PgCarrierLimits()
  capped.queries = 0
  console.log(`queries 0: ${open(PG_TLS_REQUIRE, capped)}`)
  console.log(`require: ${open(PG_TLS_REQUIRE, new PgCarrierLimits())}`)
  console.log(`verify-full: ${open(PG_TLS_VERIFY_FULL, new PgCarrierLimits())}`)
  return 0
}
