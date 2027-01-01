// `Http1Server.acceptFrom` writes each accepted connection's address into the
// caller's array: over loopback the IPv4-mapped 127.0.0.1 and the port the
// client's own socket is bound to, so two clients are told apart. It writes
// the address of a client turned away by a full pool too, takes no connection
// for an array too short to hold one, and leaves the array alone when none
// waits. `accept` still accepts, and writes nothing the program can see.
import { H1_AGAIN, H1_POOL_FULL, Http1Config, Http1Server } from "nish/net/http1-server"
import { netAddress, netClose, netLocalPort, pollAdd, pollCreate, pollWait, tcpConnect, tcpListen } from "nish:net"
import { Suite } from "nish/testing"

/** Waits up to a second for `loop`'s listener to have a connection. */
const waiting = (loop: i32, ready: i32[]): boolean => pollWait(loop, ready, toI32(1000)) > 0

/** Whether `peer` is 127.0.0.1 and the port `client` is bound to, in the 18-byte form. */
const isClient = (peer: u8[], client: i32): boolean => {
  const want: u8[] = new Array<u8>(18)
  netAddress(want, "127.0.0.1", netLocalPort(client))
  let same: boolean = toI32(peer.length) >= 18
  for (let i: i32 = 0; i < toI32(want.length) && i < toI32(peer.length); i++) {
    same = same && peer[i] === want[i]
  }
  return same
}

/** Whether every byte of `peer` is `byte`. */
const allAre = (peer: u8[], byte: i32): boolean => {
  let same: boolean = true
  for (let i: i32 = 0; i < toI32(peer.length); i++) {
    same = same && toI32(peer[i]) === byte
  }
  return same
}

export const main = (): i32 => {
  const t = new Suite("net_http1_accept_from")
  const listener: i32 = tcpListen("127.0.0.1", toI32(0), toI32(8))
  const addr: u8[] = new Array<u8>(18)
  netAddress(addr, "127.0.0.1", netLocalPort(listener))
  const loop: i32 = pollCreate()
  pollAdd(loop, listener, toI32(1), toI32(0))
  const ready: i32[] = new Array<i32>(4)
  const server = new Http1Server(new Http1Config(), listener, toI32(3))

  const peer: u8[] = new Array<u8>(18)
  peer.fill(toU8(7))
  t.eqI32("none waiting: H1_AGAIN", server.acceptFrom(peer), H1_AGAIN)
  t.ok("none waiting: the array is as it was", allAre(peer, 7))

  const first: i32 = tcpConnect(addr)
  t.ok("first: arrives", waiting(loop, ready))
  const short: u8[] = new Array<u8>(17)
  t.eqI32("short array: -22", server.acceptFrom(short), -22)
  t.eqI32("short array: no slot taken", server.busy(), 0)
  t.eqI32("first: slot 0, still waiting after the short array", server.acceptFrom(peer), 0)
  t.ok("first: its address and port", isClient(peer, first))

  const second: i32 = tcpConnect(addr)
  t.ok("second: arrives", waiting(loop, ready))
  t.eqI32("second: slot 1", server.acceptFrom(peer), 1)
  t.ok("second: its address and port", isClient(peer, second))
  t.ok("second: not the first's", !isClient(peer, first))

  const third: i32 = tcpConnect(addr)
  t.ok("third: arrives", waiting(loop, ready))
  t.eqI32("accept: slot 2", server.accept(), 2)
  t.ok("accept: the program's array still holds the second's", isClient(peer, second))

  const fourth: i32 = tcpConnect(addr)
  t.ok("fourth: arrives", waiting(loop, ready))
  t.eqI32("full pool: H1_POOL_FULL", server.acceptFrom(peer), H1_POOL_FULL)
  t.ok("full pool: the address of the client turned away", isClient(peer, fourth))

  netClose(first)
  netClose(second)
  netClose(third)
  netClose(fourth)
  netClose(loop)
  netClose(listener)
  return t.done()
}
