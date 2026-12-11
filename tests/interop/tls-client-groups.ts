// One TLS connection attempt from each `std/` module that builds a
// `TlsClientConfig`, for the tests/run.js check that reads the ClientHello
// each one sends and fails when its offered groups lack X25519MLKEM768.
//
//   tcp <port>       `tlsConnect` from nish/net/tls-tcp
//   fetch <port>     `fetchSync` of https://127.0.0.1:<port>/ from nish/net/fetch
//
// `PgCarrier`'s attempt is tls-client-groups-pg.ts, a program of its own.
//
// The listener in tests/run.js keeps the first TLS record and closes the
// connection, so every attempt here fails; the program only has to send its
// ClientHello and return. It exits 0 once the attempt has ended and 2 on bad
// arguments.
import { HttpOptions, HttpRequest, fetchSync } from "nish/net/fetch"
import { tlsConnect } from "nish/net/tls-tcp"
import { netAddress } from "nish:net"

/** The decimal number in `text`, or -1 when it is not one. */
const decimal = (text: string): i32 => {
  let n: i32 = 0
  if (text.length === 0 || text.length > 5) {
    return -1
  }
  for (let k: i32 = 0; k < toI32(text.length); k++) {
    const c: i32 = toI32(text.charCodeAt(k))
    if (c < 48 || c > 57) {
      return -1
    }
    n = n * 10 + (c - 48)
  }
  return n
}

/** `tlsConnect` to 127.0.0.1:`port`. */
const viaTcp = (port: i32): void => {
  const addr: u8[] = new Array<u8>(18)
  netAddress(addr, "127.0.0.1", port)
  const client = tlsConnect(addr, "localhost", ["http/1.1"], 5000)
  client.close()
}

/** `fetchSync` of https://127.0.0.1:`port`/, with no proxy from the environment. */
const viaFetch = (port: i32): void => {
  const options: HttpOptions = new HttpOptions()
  options.useEnvProxy = false
  options.connectTimeoutMs = 5000
  options.readTimeoutMs = 5000
  options.totalTimeoutMs = 5000
  fetchSync(new HttpRequest("GET", `https://127.0.0.1:${port}/`), options)
}

export const main = (): i32 => {
  if (process.argv.length !== 3) {
    return 2
  }
  const port: i32 = decimal(process.argv[2])
  if (port <= 0) {
    return 2
  }
  const mode: string = process.argv[1]
  if (mode === "tcp") {
    viaTcp(port)
  } else if (mode === "fetch") {
    viaFetch(port)
  } else {
    return 2
  }
  return 0
}
