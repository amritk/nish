// `net_http_server_block_edges` over HTTP/1.1 on TLS: bodies whose bytes waiting
// for the client end one short of, on and one past an edge of the 16 KiB blocks
// they wait in, each byte checked. A program of its own because its rig and that
// one's share a class name.
import { Secret, secret, wipe } from "nish:secret"
import { Suite } from "nish/testing"
import { HttpServer, HttpServerLimits, HttpServerRequest } from "nish/net/http-server"
import { HTTP1_CHUNKED } from "nish/net/http1-codec"
import { H1_ALPN, Http1Config } from "nish/net/http1-server"
import { H1TlsClient } from "../net_http_server_h1_tls/client"
import { Rig } from "../net_http_server_h1_tls/rig"
import { leafPrivate } from "../net_tls_common/server"
import { bodyOf, edges, fill, isPattern, names, values } from "../net_http_server_block_edges/pattern"

/** The most turns of the server's loop a request is waited for. */
const TURNS: i32 = 2000

/** HTTP/1.1 over TLS, in chunks: the program takes the request itself, before the rig would answer it. */
const overTls = (t: Suite, rig: Rig, key: Secret<u8[]>, edge: i32): void => {
  const c = new H1TlsClient(rig)
  const h: HttpServer = rig.h
  if (!c.handshake(rig.port, [H1_ALPN], key)) {
    t.ok("HTTP/1.1 over TLS: a handshake", false)
    return
  }
  c.request("GET /hello HTTP/1.1\r\nHost: a\r\nConnection: close\r\n\r\n", key)
  for (let turn: i32 = 0; turn < TURNS && !h.ready(); turn++) {
    h.waitSigned(1, key)
  }
  const r: HttpServerRequest | null = h.take()
  if (r === null) {
    t.ok("HTTP/1.1 over TLS: a request", false)
    return
  }
  h.start(r, 200, names(), values(), HTTP1_CHUNKED)
  const total: i32 = fill(h, r, edge)
  h.end(r)
  const closed: boolean = c.untilClosed(key)
  t.ok(`HTTP/1.1 over TLS, chunked: ${edge} bytes wait, and the body arrives whole`, closed && isPattern(bodyOf(c.plain, true), total))
}

export const main = (): number => {
  const t = new Suite("net_http_server_block_edges_tls")
  const key: Secret<u8[]> = secret(leafPrivate())
  const rig = new Rig(new HttpServerLimits(), [H1_ALPN], new Http1Config(), 8, false)
  for (const edge of edges()) {
    overTls(t, rig, key, edge)
  }
  wipe(key)
  return t.done()
}
