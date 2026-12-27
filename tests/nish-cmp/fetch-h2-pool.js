// Async fetches of one origin share an HTTP/2 connection through a FetchPool
// (WP76 S3). Two new programs and the HTTP/2 client's error programs, compared
// against the older std/ the reference ships.
const CHANGELOG = "async fetches share one pooled h2 connection"

const rows = (program, why, files, changelog = CHANGELOG) =>
  files.map((file) => ({
    program: `tests/link/${program}/main.ts`,
    file,
    changelog,
    why,
  }))

export const declared = [
  ...rows(
    "net_fetch_async_h2_pool",
    "the program names `HTTP_E_POOL_FULL`, which is new in this release, so the seed's nish/net/fetch does not export it and refuses the program",
    ["exit"]
  ),
  ...rows(
    "net_fetch_async_h2_pool_flat",
    "a new probe (the arena stays flat over pooled fetches); the reference ships the older std/, whose async fetches do not share an HTTP/2 connection",
    ["fetch.ll", "http2-client.ll", "main.h", "main.ll", "net_http_fetch_tls_client.ll"]
  ),
  ...rows(
    "net_fetch_async_h2_pool_flat",
    "the reference's `BufferPool.give` panics on a misused give (#3996); here it and the methods that give a borrowed buffer back return a boolean, so the pool, the record layer and the test server's modules move and renumber",
    ["buffer-pool.ll", "h2-site.ll", "http2-tls.ll", "limits.ll", "pool-site.ll", "record.ll", "servers.ll"],
    "BufferPool.give and giveSecret answer false for a misused give"
  ),
  // A page program, so both compilers refuse its sidecars and only the
  // `--no-sidecars` pass compares it.
  ...rows(
    "net_http_fetch_tls",
    "`Http2ClientConnection` gains `openable`, how many streams a sharer may still open, so the class's functions are renumbered",
    ["http2-client.ll"]
  ),
  ...["net_http2_client_errors", "net_http2_client_errors_f64"].flatMap((program) =>
    rows(
      program,
      "`Http2ClientConnection` gains `openable`, how many streams a sharer may still open, so the class's functions are renumbered",
      ["checks.ll", "http2-client.ll", "net_http2_client_peer.ll"]
    )
  ),
  // Only a `--no-sidecars` run compares this program.
  ...rows(
    "net_http_fetch_tls",
    "`Http2ClientConnection` gains `openable`, how many streams a sharer may still open, so the class's functions are renumbered",
    ["http2-client.ll"]
  ),
]
