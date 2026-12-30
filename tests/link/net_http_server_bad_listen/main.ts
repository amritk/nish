// A listener whose carrier refuses its config changes nothing: `whyRefused`
// names the cap, an HTTP/1.1 config has its own `maxBody` back, and the same
// kind of listener is taken afterwards. A server that was itself refused, for
// its limits or for a loop that could not be made, takes no listener.
import { QUIC_LISTENER_ENTROPY_SIZE } from "nish/net/quic-listener"
import { H1_ALPN, Http1Config } from "nish/net/http1-server"
import { HttpServer, HttpServerLimits } from "nish/net/http-server"
import { Http2Config } from "nish/net/http2"
import { H2_ALPN } from "nish/net/http2-tls"
import { Router, RouterLimits } from "nish/net/router"
import { tcpListen, udpBind } from "nish:net"
import { bare } from "../net_http_server/taken"
import { H3Limits, h3Config, h3QuicConfig } from "../net_http3/peer"
import { tcpConfig } from "../net_tls_common/server"

const listener = (): i32 => tcpListen("127.0.0.1", 0, 8)

/** An HTTP/1.1 config the connection refuses and the server does not look at. */
const badH1 = (): Http1Config => {
  const config = new Http1Config()
  config.chunkSize = 0
  config.maxBody = 77
  return config
}

/** An HTTP/2 config the connection refuses and the server does not look at. */
const badH2 = (): Http2Config => {
  const config = new Http2Config()
  config.maxStreams = 0
  return config
}

/** Every listener on a server that was refused as it was made. */
const none = (h: HttpServer): void => {
  const h3 = h.listenHttp3(udpBind("127.0.0.1", 0, 0), h3QuicConfig(new H3Limits()), h3Config(), 1, new Array<u8>(QUIC_LISTENER_ENTROPY_SIZE))
  console.log(
    `listening ${h.listenHttp1(listener(), new Http1Config(), 4)} ${h.listenHttp1Tls(listener(), tcpConfig([H1_ALPN]), new Http1Config(), 4)} ${h.listenH2c(listener(), new Http2Config(), 4)} ${h.listenHttp2Tls(listener(), tcpConfig([H2_ALPN]), new Http2Config(), 4)} ${h3} ${h.watch(0, 1)}: ${h.whyRefused()}`
  )
}

export const main = (): i32 => {
  const h = bare(new HttpServerLimits())
  const clear = badH1()
  console.log(`listenHttp1 ${h.listenHttp1(listener(), clear, 4)}, maxBody ${clear.maxBody}: ${h.whyRefused()}`)
  const mixed = new Http1Config()
  mixed.maxBody = 77
  console.log(`listenHttp1 with h2c ${h.listenHttp1(listener(), mixed, 4, badH2())}, maxBody ${mixed.maxBody}: ${h.whyRefused()}`)
  const secure = badH1()
  console.log(`listenHttp1Tls ${h.listenHttp1Tls(listener(), tcpConfig([H1_ALPN]), secure, 4)}, maxBody ${secure.maxBody}: ${h.whyRefused()}`)
  console.log(`listenH2c ${h.listenH2c(listener(), badH2(), 4)}: ${h.whyRefused()}`)
  console.log(`listenHttp2Tls ${h.listenHttp2Tls(listener(), tcpConfig([H2_ALPN]), badH2(), 4)}: ${h.whyRefused()}`)
  console.log(
    `then ${h.listenHttp1(listener(), new Http1Config(), 4)} ${h.listenHttp1Tls(listener(), tcpConfig([H1_ALPN]), new Http1Config(), 4)} ${h.listenH2c(listener(), new Http2Config(), 4)} ${h.listenHttp2Tls(listener(), tcpConfig([H2_ALPN]), new Http2Config(), 4)}`
  )
  const limits = new HttpServerLimits()
  limits.requests = 0
  none(bare(limits))
  none(new HttpServer(new HttpServerLimits(), new Router(new RouterLimits()), -24))
  return 0
}
