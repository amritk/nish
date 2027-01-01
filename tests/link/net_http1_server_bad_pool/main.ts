// `Http1Server` on a config no connection could work with: `whyRefused` names
// the cap as soon as the pool is made, and a client that connects is closed,
// `accept` answering `H1_POOL_FULL` with no slot taken. The defaults make a
// pool that takes the client.
import { netAddress, netClose, netLocalPort, netRead, pollAdd, pollCreate, pollWait, tcpConnect, tcpListen } from "nish:net"
import { H1_POOL_FULL, Http1Config, Http1Server } from "nish/net/http1-server"

/** Connects one client to `listener` and answers its descriptor once `loop` says it is there to accept, or -1. */
const dial = (loop: i32, listener: i32): i32 => {
  const ready: i32[] = new Array<i32>(8)
  const addr: u8[] = new Array<u8>(18)
  netAddress(addr, "127.0.0.1", netLocalPort(listener))
  const client: i32 = tcpConnect(addr)
  return client < 0 || pollWait(loop, ready, 5000) < 1 ? -1 : client
}

export const main = (): i32 => {
  const loop: i32 = pollCreate()
  const listener: i32 = tcpListen("127.0.0.1", 0, 8)
  pollAdd(loop, listener, 1, 1)

  const config = new Http1Config()
  config.chunkSize = 0
  const bad = new Http1Server(config, listener, 4)
  console.log(`refused: ${bad.whyRefused()}`)
  const client: i32 = dial(loop, listener)
  console.log(`accept answers H1_POOL_FULL: ${bad.accept() === H1_POOL_FULL}, ${bad.busy()} busy`)
  const mine: i32 = pollCreate()
  const ready: i32[] = new Array<i32>(8)
  pollAdd(mine, client, 1, 2)
  pollWait(mine, ready, 5000)
  console.log(`the client reads ${netRead(client, new Array<u8>(64), 0, 64)}: its end of stream`)
  netClose(client)

  const good = new Http1Server(new Http1Config(), listener, 4)
  const next: i32 = dial(loop, listener)
  console.log(`the defaults: [${good.whyRefused()}], accept answers slot ${good.accept()}, ${good.busy()} busy`)
  netClose(next)
  netClose(listener)
  return 0
}
