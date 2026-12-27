// `pgAsyncConnect` with a `PgConfig.tls` that asks for TLS is a programming
// error: only `PgCarrier` speaks TLS, so it panics rather than connect in the
// clear. It does so before it dials, so nothing listens on the port here, and
// the same call without TLS answers that no slot connected.
// docs/security/postgres.md, "Panic sites".
import { netClose, netLocalPort, tcpListen } from "nish:net"
import { secret, wipe } from "nish:secret"
import { PG_TLS_DISABLE, PG_TLS_VERIFY_FULL, PgConfig, pgTarget } from "nish/net/postgres"
import { PgAsyncPool, pgAsyncConnect } from "nish/net/postgres-async"

const connect = async (tls: i32): Promise<i32> => {
  const listen: i32 = tcpListen("127.0.0.1", 0, 1)
  const port: i32 = netLocalPort(listen)
  netClose(listen)
  const config = new PgConfig()
  config.user = "app"
  config.tls = tls
  const password = secret(new Array<u8>(2))
  const live: i32 = await pgAsyncConnect(new PgAsyncPool(1), config, password, pgTarget("127.0.0.1", port))
  wipe(password)
  return live
}

export const main = async (): Promise<i32> => {
  const live: i32 = await connect(PG_TLS_DISABLE)
  console.log(`without TLS: ${live} connected`)
  await connect(PG_TLS_VERIFY_FULL)
  console.log("not reached")
  return 0
}
