// `openHttpServer` answers a limit out of range and a readiness loop
// `pollCreate` could not make as an `Err`, where `new HttpServer` panics on
// both, and `openPgCarrier` answers a poll set it could not make the same
// way, where `new PgCarrier` panics. tests/run.js's `net_http_server_open`
// section starts this program under a descriptor limit of 64, soft and hard,
// so the program can spend every descriptor on loops before it opens either;
// with one given back, the server opens. Exits 0 only when each answer is the
// one expected.
import { HandlerLimits, HttpHandler } from "nish/net/handler"
import { HttpServer, HttpServerLimits, openHttpServer } from "nish/net/http-server"
import { PgConfig, PgPool, pgTarget } from "nish/net/postgres"
import { PgCarrier, PgCarrierLimits, openPgCarrier } from "nish/net/postgres-carrier"
import { Router, RouterLimits } from "nish/net/router"
import { netClose, pollCreate, tcpListen } from "nish:net"
import { secret, wipe } from "nish:secret"

/** At most this many loops are taken while looking for the limit; 64 is the limit the run sets. */
const MOST: i32 = 4096

export const main = (): i32 => {
  const router = new Router(new RouterLimits())
  router.add("GET", "/")
  const bad = new HttpServerLimits()
  bad.requests = 0
  const refused: Result<HttpServer, string> = openHttpServer(bad, router)
  console.log(refused.isErr() ? `limits: ${refused.error}` : "FAIL  openHttpServer took requests 0")
  const small = new HttpServerLimits()
  small.jsonBytes = 255
  const json: Result<HttpServer, string> = openHttpServer(small, router)
  console.log(json.isErr() ? `limits: ${json.error}` : "FAIL  openHttpServer took jsonBytes 255")

  const handler = new HttpHandler(new HandlerLimits(), tcpListen("127.0.0.1", 0, 4), router)
  const config = new PgConfig()
  config.user = "app"
  const password = secret(new Array<u8>(2))
  const pool = new PgPool(config, password, 1, 4)
  wipe(password)

  const held: i32[] = []
  let fd: i32 = pollCreate()
  while (fd >= 0 && toI32(held.length) < MOST) {
    held.push(fd)
    fd = pollCreate()
  }
  if (fd >= 0) {
    console.log(`FAIL  pollCreate never failed in ${MOST} loops`)
    return 1
  }
  const starved: Result<HttpServer, string> = openHttpServer(new HttpServerLimits(), router)
  const prefix: string = "HttpServer: pollCreate failed: "
  console.log(
    starved.isErr() && starved.error.startsWith(prefix) ? "no descriptor: Err" : "FAIL  opened with no descriptor left"
  )
  const carrier: Result<PgCarrier, string> = openPgCarrier(
    new PgCarrierLimits(),
    pool,
    pgTarget("127.0.0.1", 5432),
    handler
  )
  const loopless: string = "nish/net/postgres-carrier: PgCarrier could not create its poll set: "
  console.log(
    carrier.isErr() && carrier.error.startsWith(loopless) ? "carrier, no descriptor: Err" : "FAIL  carrier opened with no descriptor left"
  )
  netClose(held[toI32(held.length) - 1])
  const opened: Result<HttpServer, string> = openHttpServer(new HttpServerLimits(), router)
  console.log(opened.isOk() ? "one given back: Ok" : `FAIL  ${opened.isErr() ? opened.error : ""}`)
  return refused.isErr() && starved.isErr() && carrier.isErr() && opened.isOk() ? 0 : 1
}
