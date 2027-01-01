// The routes a failing entropy source takes through the TLS server's ticket,
// the TLS TCP client and fetch's https handshake, for the check in
// `tests/run.js` that runs this program twice: as it is, and under a helper
// that makes `getrandom` answer EPERM to every size but 16 (the Map seed) and
// 12 (a ticket's seal nonce). It prints
// `<issued> <sent> <sealed> <client> <sync> <async> <dials> <spoke>`:
//
// - whether a `TlsRecordServer` that opened an in-memory handshake, with
//   ticket keys made from fixed bytes, issued its ticket. Starved, the seal's
//   nonce would pass and the ticket's 4-byte age-add draw does not, so `issue`
//   answers false;
// - whether that `issue` left any bytes to send: its NewSessionTicket record
//   fed, none starved;
// - how many tickets the key's record counts as sealed: the age-add is drawn
//   before the seal, so starved it is 0, not a ticket never sent;
// - whether a `TlsTcpClient` aimed at a listener that never accepts failed
//   with `TLS_TCP_NO_ENTROPY`, which it does starved, with nothing dialled;
// - whether an https `FetchSyncClient.fetch`, and an `await fetch`, of that
//   listener failed with `HTTP_E_TLS`, which a 32-byte draw refused makes
//   them do; with the source answering, both wait out their read timeout;
// - how many connections reached the listener, and how many of those carried
//   any byte. Fed, the client and both fetches dial (3) and each fetch sends
//   its ClientHello (2; the client, never polled, writes nothing). Starved,
//   the client dials nothing and the fetches, which connect before they draw,
//   send nothing: `2 0`.
//
// With the source answering that is `true true 1 false false false 3 2`; with it
// failing, `false false 0 true true true 2 0`, exit 0. A route that unwrapped the draw
// with `.expect` would panic instead.
import { writeFileSync } from "nish:fs"
import { netAddress, netClose, netLocalPort, netRead, tcpAccept, tcpListen } from "nish:net"
import { HTTP_E_TLS, FetchSyncClient, HttpOptions, HttpRequest, RequestInit, fetch } from "nish/net/fetch"
import { TlsServer } from "nish/net/tls"
import { TlsClientConfig } from "nish/net/tls/client"
import { TlsRecordServer } from "nish/net/tls/record-server"
import { TlsClientTrust } from "nish/net/tls/verify"
import { TLS_TCP_NO_ENTROPY, TlsTcpClient } from "nish/net/tls-tcp"
import { trustedRootPem } from "../net_http_fetch_tls/certs"
import { serverEphemeral, serverRandom, tcpConfig } from "../net_tls_common/server"
import { Offer, Ring, Run, START, runOn } from "./client"

/** Options trusting `pem`, no proxy, and timeouts short enough that a silent listener ends the fetch soon. */
const optionsFor = (pem: string): HttpOptions => {
  const options: HttpOptions = new HttpOptions()
  options.useEnvProxy = false
  options.rootsPemPath = pem
  options.connectTimeoutMs = 1000
  options.readTimeoutMs = 300
  options.totalTimeoutMs = 1000
  return options
}

/** What the listener saw: how many connections reached it, and how many of those sent any byte. */
class Dials {
  dials: i32 = 0
  spoke: i32 = 0
}

/**
 * Takes every connection waiting on `listener`, which `tcpListen` made
 * non-blocking, and reads each once: a ClientHello written before the fetch
 * waited out its read timeout is in the socket by now.
 */
const dialsOn = (listener: i32): Dials => {
  const seen: Dials = new Dials()
  const peer: u8[] = new Array<u8>(18)
  const buf: u8[] = new Array<u8>(512)
  let fd: i32 = tcpAccept(listener, peer)
  while (fd >= 0) {
    seen.dials += 1
    if (netRead(fd, buf, 0, 512) > 0) {
      seen.spoke += 1
    }
    netClose(fd)
    fd = tcpAccept(listener, peer)
  }
  return seen
}

export const main = async (): Promise<i32> => {
  const conn = new TlsRecordServer(new TlsServer(tcpConfig([]), serverRandom(), serverEphemeral()))
  conn.tls.enableTickets()
  const ring: Ring = new Ring(8, 5)
  const run: Run = runOn(conn, ring, new Offer(), START, true, true)

  const listener: i32 = tcpListen("127.0.0.1", 0, 4)
  if (listener < 0) {
    console.log(`tcpListen failed: ${listener}`)
    return 2
  }
  const port: i32 = netLocalPort(listener)
  const addr: u8[] = new Array<u8>(18)
  netAddress(addr, "127.0.0.1", port)
  const client: TlsTcpClient = new TlsTcpClient(addr, new TlsClientConfig("localhost", ["h2"]), new TlsClientTrust([]))
  const clientStarved: boolean = client.failure() === TLS_TCP_NO_ENTROPY

  const pem: string = `${process.argv[0]}.roots.pem`
  if (writeFileSync(pem, trustedRootPem).isErr()) {
    return 1
  }
  const url: string = `https://localhost:${port}/`
  const sync: FetchSyncClient = new FetchSyncClient(optionsFor(pem))
  sync.fetch(new HttpRequest("GET", url))
  const syncStarved: boolean = sync.error === HTTP_E_TLS
  const init: RequestInit = new RequestInit()
  init.options = optionsFor(pem)
  const r = await fetch(url, init)
  const asyncStarved: boolean = r.isErr() && r.error.code === HTTP_E_TLS
  const seen: Dials = dialsOn(listener)
  netClose(listener)

  console.log(
    `${run.issued} ${run.issueBytes > 0} ${ring.info.sealed} ${clientStarved} ${syncStarved} ${asyncStarved} ${seen.dials} ${seen.spoke}`,
  )
  return 0
};
