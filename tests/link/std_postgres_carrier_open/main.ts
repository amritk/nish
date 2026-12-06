// `openPgCarrier` answers what `new PgCarrier` panics on as an `Err`, one line
// per guard of `pgCarrierFault` and the roots read, so removing any one guard
// turns its line into "Ok" (or a panic): each cap's low and high bound, a
// target that failed, a TCP host that is a name, TLS on a Unix socket, and
// PG_TLS_VERIFY_FULL with no root certificate to read
// (std_postgres_tls_roots_panic is the constructor's panic). A carrier under
// require, which reads no roots, opens. docs/security/postgres.md, "Panic sites".
import { HandlerLimits, HttpHandler } from "nish/net/handler"
import { PG_TLS_DISABLE, PG_TLS_REQUIRE, PG_TLS_VERIFY_FULL, PgConfig, PgPool, PgTarget, pgTarget } from "nish/net/postgres"
import { PgCarrier, PgCarrierLimits, openPgCarrier } from "nish/net/postgres-carrier"
import { Router, RouterLimits } from "nish/net/router"
import { netLocalPort, tcpListen } from "nish:net"
import { secret, wipe } from "nish:secret"

/** What `openPgCarrier` answers for `target` under TLS mode `tls` and `limits`, its roots read from a file that is not there. */
const openAt = (tls: i32, limits: PgCarrierLimits, target: PgTarget): string => {
  const handler = new HttpHandler(new HandlerLimits(), tcpListen("127.0.0.1", 0, 4), new Router(new RouterLimits()))
  const config = new PgConfig()
  config.user = "app"
  config.tls = tls
  config.tlsRootsPath = "/nonexistent/roots.pem"
  const password = secret(new Array<u8>(2))
  const pool = new PgPool(config, password, 1, 4)
  wipe(password)
  const opened: Result<PgCarrier, string> = openPgCarrier(limits, pool, target, handler)
  return opened.isErr() ? `Err: ${opened.error}` : "Ok"
}

/** What `openPgCarrier` answers for a numeric loopback target nothing answers on. */
const open = (tls: i32, limits: PgCarrierLimits): string => {
  const silent: i32 = tcpListen("127.0.0.1", 0, 4)
  return openAt(tls, limits, pgTarget("127.0.0.1", netLocalPort(silent)))
}

/** Limits with one cap set to `value`: 0 queries, 1 executions, 2 connectTimeoutMs, 3 watch. */
const capped = (cap: i32, value: i32): PgCarrierLimits => {
  const limits = new PgCarrierLimits()
  if (cap === 0) {
    limits.queries = value
  } else if (cap === 1) {
    limits.executions = value
  } else if (cap === 2) {
    limits.connectTimeoutMs = value
  } else {
    limits.watch = value
  }
  return limits
}

export const main = (): i32 => {
  console.log(`queries 0: ${open(PG_TLS_REQUIRE, capped(0, 0))}`)
  console.log(`queries 65537: ${open(PG_TLS_REQUIRE, capped(0, 65537))}`)
  console.log(`executions 0: ${open(PG_TLS_REQUIRE, capped(1, 0))}`)
  console.log(`executions 65537: ${open(PG_TLS_REQUIRE, capped(1, 65537))}`)
  console.log(`connectTimeoutMs 0: ${open(PG_TLS_REQUIRE, capped(2, 0))}`)
  console.log(`connectTimeoutMs 3600001: ${open(PG_TLS_REQUIRE, capped(2, 3600001))}`)
  console.log(`watch -1: ${open(PG_TLS_REQUIRE, capped(3, -1))}`)
  console.log(`watch 16: ${open(PG_TLS_REQUIRE, capped(3, 16))}`)
  console.log(`failed target: ${openAt(PG_TLS_DISABLE, new PgCarrierLimits(), pgTarget("", 5432))}`)
  console.log(`host name: ${openAt(PG_TLS_DISABLE, new PgCarrierLimits(), pgTarget("localhost", 5432))}`)
  console.log(`tls on unix: ${openAt(PG_TLS_REQUIRE, new PgCarrierLimits(), pgTarget("/tmp", 5432))}`)
  console.log(`unix without tls: ${openAt(PG_TLS_DISABLE, new PgCarrierLimits(), pgTarget("/tmp", 5432))}`)
  console.log(`require: ${open(PG_TLS_REQUIRE, new PgCarrierLimits())}`)
  console.log(`verify-full: ${open(PG_TLS_VERIFY_FULL, new PgCarrierLimits())}`)
  return 0
}
