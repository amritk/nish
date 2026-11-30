// The routes a failing entropy source takes through the TLS server's ticket,
// the TLS TCP client and fetch's https handshake, for the check in
// `tests/run.js` that runs this program twice: as it is, and under a helper
// that makes `getrandom` answer EPERM to every size but 16 (the Map seed) and
// 12 (a ticket's seal nonce). It prints `<issued> <sealed> <client> <sync> <async>`:
//
// - whether a `TlsRecordServer` that opened an in-memory handshake, with
//   ticket keys made from fixed bytes, issued its ticket. Starved, the seal's
//   nonce would pass and the ticket's 4-byte age-add draw does not, so `issue`
//   answers false;
// - how many tickets the key's record counts as sealed: the age-add is drawn
//   before the seal, so starved it is 0, not a ticket never sent;
// - whether a `TlsTcpClient` aimed at a listener that never accepts failed
//   with `TLS_TCP_NO_ENTROPY`, which it does starved, with nothing dialled;
// - whether an https `FetchSyncClient.fetch`, and an `await fetch`, of that
//   listener failed with `HTTP_E_TLS`, which a 32-byte draw refused makes
//   them do; with the source answering, both wait out their read timeout.
//
// With the source answering that is `true 1 false false false`; with it
// failing, `false 0 true true true`, exit 0. A route that went back to
// `crypto.getRandomValues` would exit 1 instead.
import { writeFileSync } from "nish:fs"
import { netAddress, netClose, netLocalPort, tcpListen } from "nish:net"
import { HTTP_E_TLS, FetchSyncClient, HttpOptions, HttpRequest, RequestInit, fetch } from "nish/net/fetch"
import { TlsServer } from "nish/net/tls"
import { TlsClientConfig } from "nish/net/tls/client"
import { TlsRecordServer } from "nish/net/tls/record-server"
import { TlsClientTrust } from "nish/net/tls/verify"
import { TLS_TCP_NO_ENTROPY, TlsTcpClient } from "nish/net/tls-tcp"
import { trustedRootPem } from "../net_http_fetch_tls/certs"
import { serverPrivate, serverRandom, tcpConfig } from "../net_tls_common/server"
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

export async function main(): Promise<i32> {
  const conn = new TlsRecordServer(new TlsServer(tcpConfig([]), serverRandom(), serverPrivate()))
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
  writeFileSync(pem, trustedRootPem)
  const url: string = `https://localhost:${port}/`
  const sync: FetchSyncClient = new FetchSyncClient(optionsFor(pem))
  sync.fetch(new HttpRequest("GET", url))
  const syncStarved: boolean = sync.error === HTTP_E_TLS
  const init: RequestInit = new RequestInit()
  init.options = optionsFor(pem)
  const r = await fetch(url, init)
  const asyncStarved: boolean = r.isErr() && r.error.code === HTTP_E_TLS
  netClose(listener)

  console.log(`${run.issued} ${ring.info.sealed} ${clientStarved} ${syncStarved} ${asyncStarved}`)
  return 0
}
