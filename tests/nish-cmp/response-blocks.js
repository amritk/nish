// HttpServer and HttpHandler keep unsent response bytes in blocks a server's
// responses share (#4247). Only this change's two new test programs differ
// beyond what earlier entries declare.
const changelog = "Unsent response bytes wait in shared blocks"

const rows = (program, why, files) =>
  files.map((file) => ({ program: `tests/link/${program}/main.ts`, file, changelog, why }))

export const declared = [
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
]
