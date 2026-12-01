// The routes a failing entropy source takes through `pgAsyncConnect` and
// `PgCarrier`'s connects, for the check in `tests/run.js` that runs this
// program twice: as it is, and under a helper that makes `getrandom` answer
// EPERM to every size but 16 (the Map seed). Each draws a connection's
// 18-byte SCRAM nonce before it dials. It prints `<live> <async> <carrier>`:
//
// - `live`, what `pgAsyncConnect` answers for a pool of one against a
//   listener that never answers the startup (`connectWaitMs` 50): 0 either
//   way, since no startup completes;
// - `async` and `carrier`, what each one's listener sees: `dialed` when a
//   connection waits on it, `none` when nothing connected.
//
// With the source answering that is `0 dialed dialed`; with it failing,
// `0 none none`, exit 0: no socket is made for a connection with no nonce.
// A route that went back to `crypto.getRandomValues` would exit 1 instead.
import { HandlerLimits, HttpHandler } from "nish/net/handler"
import { PgConfig, PgPool, pgTarget } from "nish/net/postgres"
import { pgAsyncConnect, PgAsyncPool } from "nish/net/postgres-async"
import { PgCarrier, PgCarrierLimits } from "nish/net/postgres-carrier"
import { Router, RouterLimits } from "nish/net/router"
import { netClose, netLocalPort, tcpAccept, tcpListen } from "nish:net"
import { secret, wipe } from "nish:secret"

/** `dialed` when a connection waits on `listener`, else `none`. */
const seen = (listener: i32): string => {
  const peer: u8[] = new Array<u8>(18)
  const fd: i32 = tcpAccept(listener, peer)
  if (fd < 0) {
    return "none"
  }
  netClose(fd)
  return "dialed"
}

const configured = (): PgConfig => {
  const config = new PgConfig()
  config.user = "app"
  return config
}

/** Queues one query on a carrier to `listener` and turns it 20 times. */
const carried = (listener: i32): void => {
  const router = new Router(new RouterLimits())
  router.add("GET", "/")
  const h = new HttpHandler(new HandlerLimits(), tcpListen("127.0.0.1", 0, 4), router)
  const password = secret([toU8(112), toU8(119)])
  const pool = new PgPool(configured(), password, toI32(1), toI32(4))
  wipe(password)
  const types: i32[] = []
  pool.register("one", "select 1", types)
  const limits = new PgCarrierLimits()
  limits.queries = 1
  const c = new PgCarrier(limits, pool, pgTarget("127.0.0.1", netLocalPort(listener)), h)
  c.run(null, toI32(1))
  for (let turn: i32 = 0; turn < 20; turn++) {
    h.wait(toI32(5))
    c.next()
  }
}

export async function main(): Promise<i32> {
  const mute: i32 = tcpListen("127.0.0.1", 0, 4)
  const pool = new PgAsyncPool(1)
  pool.connectWaitMs = 50
  const password = secret([toU8(112), toU8(119)])
  const live: i32 = await pgAsyncConnect(pool, configured(), password, pgTarget("127.0.0.1", netLocalPort(mute)))
  wipe(password)
  const async: string = seen(mute)
  pool.close()
  const other: i32 = tcpListen("127.0.0.1", 0, 4)
  carried(other)
  console.log(`${live} ${async} ${seen(other)}`)
  return 0
}
