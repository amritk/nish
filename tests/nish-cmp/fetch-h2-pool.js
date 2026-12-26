// Async fetches of one origin share an HTTP/2 connection through a FetchPool
// (WP76 S3). Two new programs, compared against the older std/ the reference
// ships.
const CHANGELOG = "async fetches share one pooled h2 connection"

const rows = (program, why, files) =>
  files.map((file) => ({
    program: `tests/link/${program}/main.ts`,
    file,
    changelog: CHANGELOG,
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
    "a new probe (the arena stays flat over pooled fetches); the reference ships the older std/, whose fetch module has no HTTP/2 client and whose HPACK and TLS modules lay their classes out differently",
    [
      "fetch.ll",
      "h2-site.ll",
      "http2-client.ll",
      "http2-tls.ll",
      "main.h",
      "main.ll",
      "mldsa.ll",
      "net_http_fetch_tls_client.ll",
      "pool-site.ll",
      "servers.ll",
      "tls.ll",
    ]
  ),
]
