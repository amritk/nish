// A URL's `sslmode` is kept as the least `PgConfig.tls` its target takes, a
// value libpq does not have is refused, and a carrier will not open with less
// than the target asks for. The Unix-socket and other-key answers of
// `pgTargetUrl` are std_postgres_unix_target's.
// docs/security/postgres.md, "TLS in the carrier".
import { Suite } from "nish/testing"
import { HandlerLimits, HttpHandler } from "nish/net/handler"
import {
  PG_TARGET_BAD_SSLMODE,
  PG_TARGET_OK,
  PG_TLS_DISABLE,
  PG_TLS_REQUIRE,
  PG_TLS_VERIFY_FULL,
  PgConfig,
  PgPool,
  PgTarget,
  pgTarget,
  pgTargetUrl
} from "nish/net/postgres"
import { PgCarrier, PgCarrierLimits, openPgCarrier } from "nish/net/postgres-carrier"
import { Router, RouterLimits } from "nish/net/router"
import { netLocalPort, tcpListen } from "nish:net"
import { secret, wipe } from "nish:secret"

/** What `openPgCarrier` answers for `target` under TLS mode `tls`, its roots read from a file that is not there. */
const open = (tls: i32, target: PgTarget): string => {
  const handler = new HttpHandler(new HandlerLimits(), tcpListen("127.0.0.1", 0, 4), new Router(new RouterLimits()))
  const config = new PgConfig()
  config.user = "app"
  config.tls = tls
  config.tlsRootsPath = "/nonexistent/roots.pem"
  const password = secret(new Array<u8>(2))
  const pool = new PgPool(config, password, 1, 4)
  wipe(password)
  const opened: Result<PgCarrier, string> = openPgCarrier(new PgCarrierLimits(), pool, target, handler)
  return opened.isErr() ? opened.error : "Ok"
}

const WEAKER: string = "nish/net/postgres-carrier: PgConfig.tls asks for less than the target's sslmode"
const NO_ROOTS: string = "nish/net/postgres-carrier: PG_TLS_VERIFY_FULL with no root certificate to read"

/** The target of a TCP URL whose query is `query`. */
const at = (query: string): PgTarget => pgTargetUrl(`postgres://app@127.0.0.1:5432/db${query}`)

/** Checks that `query` makes a target that asks for `tls`. */
const asks = (t: Suite, query: string, tls: i32): void => {
  const target: PgTarget = at(query)
  t.eqI32(`${query}: accepted`, target.failure, PG_TARGET_OK)
  t.eqI32(`${query}: tls`, target.tls, tls)
}

export const main = (): i32 => {
  const t = new Suite("postgres sslmode")
  asks(t, "?application_name=x", PG_TLS_DISABLE)
  asks(t, "?sslmode=disable", PG_TLS_DISABLE)
  asks(t, "?sslmode=allow", PG_TLS_DISABLE)
  asks(t, "?sslmode=prefer", PG_TLS_DISABLE)
  asks(t, "?sslmode=require", PG_TLS_REQUIRE)
  asks(t, "?sslmode=verify-ca", PG_TLS_VERIFY_FULL)
  asks(t, "?sslmode=verify-full", PG_TLS_VERIFY_FULL)
  asks(t, "?ssl%6dode=requir%65", PG_TLS_REQUIRE)
  asks(t, "?sslmode=require&application_name=x", PG_TLS_REQUIRE)
  asks(t, "?sslmode=disable&sslmode=verify-full", PG_TLS_VERIFY_FULL)
  t.eqI32("a target made without a URL asks for nothing", pgTarget("127.0.0.1", 5432).tls, PG_TLS_DISABLE)

  for (const bad of ["", "Require", "required", "verify_full", "on", "1"]) {
    const target: PgTarget = at(`?sslmode=${bad}`)
    t.eqI32(`?sslmode=${bad}: refused`, target.failure, PG_TARGET_BAD_SSLMODE)
  }
  t.eqI32("an unknown value before a known one: refused", at("?sslmode=x&sslmode=require").failure, PG_TARGET_BAD_SSLMODE)

  const unix: PgTarget = pgTargetUrl("postgres://app@/db?host=/tmp&sslmode=require")
  t.ok("a Unix socket with sslmode=require: accepted", unix.failure === PG_TARGET_OK && unix.unix)
  t.eqI32("a Unix socket with sslmode=require: tls", unix.tls, PG_TLS_DISABLE)
  t.eqI32(
    "a Unix socket with an unknown sslmode: refused",
    pgTargetUrl("postgres://app@/db?host=/tmp&sslmode=x").failure,
    PG_TARGET_BAD_SSLMODE
  )

  const silent: i32 = tcpListen("127.0.0.1", 0, 4)
  const url: string = `postgres://app@127.0.0.1:${netLocalPort(silent)}/db?sslmode=`
  t.eqStr("disable under disable", open(PG_TLS_DISABLE, pgTargetUrl(`${url}disable`)), "Ok")
  t.eqStr("prefer under disable", open(PG_TLS_DISABLE, pgTargetUrl(`${url}prefer`)), "Ok")
  t.eqStr("disable under require", open(PG_TLS_REQUIRE, pgTargetUrl(`${url}disable`)), "Ok")
  t.eqStr("require under disable", open(PG_TLS_DISABLE, pgTargetUrl(`${url}require`)), WEAKER)
  t.eqStr("require under require", open(PG_TLS_REQUIRE, pgTargetUrl(`${url}require`)), "Ok")
  t.eqStr("verify-ca under require", open(PG_TLS_REQUIRE, pgTargetUrl(`${url}verify-ca`)), WEAKER)
  t.eqStr("verify-full under disable", open(PG_TLS_DISABLE, pgTargetUrl(`${url}verify-full`)), WEAKER)
  t.eqStr("verify-full under require", open(PG_TLS_REQUIRE, pgTargetUrl(`${url}verify-full`)), WEAKER)
  // Taken past the sslmode check, to the roots file that is not there.
  t.eqStr("require under verify-full", open(PG_TLS_VERIFY_FULL, pgTargetUrl(`${url}require`)), NO_ROOTS)
  t.eqStr("verify-full under verify-full", open(PG_TLS_VERIFY_FULL, pgTargetUrl(`${url}verify-full`)), NO_ROOTS)
  t.eqStr("a Unix socket with sslmode=require under disable", open(PG_TLS_DISABLE, unix), "Ok")
  return t.done()
}
