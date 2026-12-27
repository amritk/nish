// HttpServer and HttpHandler keep unsent response bytes in blocks a server's
// responses share (#4247). Beyond what earlier entries declare, that moves this
// change's two new test programs and five older ones that reach
// nish/net/handler: the types its importers declare changed.
const changelog = "Unsent response bytes wait in shared blocks"

const rows = (program, why, files) =>
  files.map((file) => ({ program: `tests/link/${program}/main.ts`, file, changelog, why }))

const types =
  "`HttpRequest` and `HttpHandler` keep unsent bytes in the new `HandlerWaiting`, `HandlerBlock` and `HandlerBlockPool`, so nish/net/handler and what declares its types differ"

export const declared = [
  ...rows("net_grpc_window", types, ["handler.ll"]),
  ...rows("net_handler_lifo", types, ["handler.ll", "main.h", "main.ll", "rig.ll"]),
  ...rows("net_handler_shed", types, ["handler.ll", "main.h", "main.ll", "rig.ll"]),
  ...rows("std_postgres_async_handshake", types, ["handler.ll", "main.h"]),
  ...rows("std_postgres_sslmode", types, ["handler.ll", "main.h"]),
  ...rows(
    "net_http_server_block_edges",
    "a new program that reads `waiting`, the blocks of a response's unsent bytes, which the reference's nish/net/handler does not have, so the reference refuses it",
    ["exit"]
  ),
  ...rows(
    "net_http_server_block_edges_tls",
    "a new program that reaches nish/net/handler and nish/net/http-server; the reference ships them without `HandlerBlock`, `HandlerBlockPool` and `HandlerWaiting`, so the servers' and requests' structs differ",
    ["handler.ll", "main.h", "main.ll", "net_http_server_h1_tls_client.ll", "pattern.ll", "peer.ll", "rig.ll"]
  ),
  ...rows(
    "net_http_server_block_edges_tls",
    "a new program, which the reference builds against the last release's std/: this module does not touch the blocks, and differs only by what else changed in std/ since that release",
    [
      "buffer-pool.ll",
      "gzip.ll",
      "http2-tls.ll",
      "mldsa.ll",
      "net_tls_record_common_bytes.ll",
      "record.ll",
      "testing.ll",
      "tls.ll",
      "zlib.ll",
    ]
  ),
  ...rows("net_grpc_memory", types, ["handler.ll", "mldsa.ll"]),
  ...rows(
    "net_static_memory_rounds",
    "a program that reaches nish/net/handler and nish/net/http-server; the reference builds it against the last release's std/, whose requests have no shared blocks and whose other modules predate what this one compiles",
    [
      "buffer-pool.ll",
      "client.ll",
      "handler.ll",
      "http2-tls.ll",
      "main.ll",
      "mldsa.ll",
      "net_http_server_h2c_preface_rig.ll",
      "net_tls_record_common_bytes.ll",
      "peer.ll",
      "peers.ll",
      "record.ll",
      "rig.ll",
      "static.ll",
      "taken.ll",
    ]
  ),
]
