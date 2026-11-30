// The route a failing entropy source takes through `HttpServer`'s HTTP/1.1
// over TLS and HTTP/2 over TLS accepts, for the check in `tests/run.js` that
// runs this program twice: as it is, and under a helper that makes
// `getrandom` answer EPERM to every size but 16 (the Map seed). It prints
// `<h1> <h2> <h1 again> <h2 again>`, one word for each of two loopback
// clients per listener, each connected and then left silent while the
// server turns:
//
// - `open` when the client's socket has nothing to read: the server took the
//   connection, drew its handshake's random and key share, and waits for a
//   ClientHello;
// - `closed` when the socket reads end of stream with no byte before it: the
//   server took the connection and closed it having sent nothing, because
//   the operating system gave no randomness for its handshake;
// - `sent` when a byte arrived, which neither route sends.
//
// The second client per listener shows the listener still serves after a
// refusal: it is not rested or dropped, and the next connection draws again.
// With the source answering that is `open open open open`; with it failing,
// `closed closed closed closed`, exit 0. A route that went back to
// `crypto.getRandomValues` would exit 1 instead.
import { HttpServer, HttpServerLimits } from "nish/net/http-server"
import { Http1Config } from "nish/net/http1-server"
import { Http2Config } from "nish/net/http2"
import { H2_ALPN } from "nish/net/http2-tls"
import { connectResult, netAddress, netClose, netLocalPort, netRead, pollAdd, pollCreate, pollWait, tcpConnect, tcpListen } from "nish:net"
import { secret, wipe } from "nish:secret"
import { bare } from "../net_http_server/taken"
import { leafPrivate, tcpConfig } from "../net_tls_common/server"

/** A loopback client of `port`, connected, or -1. */
const dial = (port: i32): i32 => {
  const addr: u8[] = new Array<u8>(18)
  netAddress(addr, "127.0.0.1", port)
  const fd: i32 = tcpConnect(addr)
  const loop: i32 = pollCreate()
  const ready: i32[] = new Array<i32>(2)
  pollAdd(loop, fd, 2, 0)
  if (fd < 0 || pollWait(loop, ready, 5000) !== 1 || connectResult(fd) !== 0) {
    return -1
  }
  netClose(loop)
  return fd
}

/** What client `fd` reads after the server's turns: see the header. */
const seen = (fd: i32): string => {
  const buf: u8[] = new Array<u8>(64)
  const n: i32 = netRead(fd, buf, 0, 64)
  netClose(fd)
  if (n === 0) {
    return "closed"
  }
  return n > 0 ? "sent" : "open"
}

/** Connects one client to each of `h1` and `h2`, turns `h` until both are taken, and answers what each saw. */
const round = (h: HttpServer, h1: i32, h2: i32): string => {
  const a: i32 = dial(h1)
  const b: i32 = dial(h2)
  const key = secret(leafPrivate())
  for (let turn: i32 = 0; turn < 20; turn++) {
    h.waitSigned(10, key)
  }
  wipe(key)
  return `${seen(a)} ${seen(b)}`
}

export const main = (): i32 => {
  const h: HttpServer = bare(new HttpServerLimits())
  const l1: i32 = tcpListen("127.0.0.1", 0, 8)
  const l2: i32 = tcpListen("127.0.0.1", 0, 8)
  const p1: i32 = netLocalPort(l1)
  const p2: i32 = netLocalPort(l2)
  h.listenHttp1Tls(l1, tcpConfig(["http/1.1"]), new Http1Config(), 4)
  h.listenHttp2Tls(l2, tcpConfig([H2_ALPN]), new Http2Config(), 4)
  const first: string = round(h, p1, p2)
  const again: string = round(h, p1, p2)
  console.log(`${first} ${again}`)
  return 0
}
