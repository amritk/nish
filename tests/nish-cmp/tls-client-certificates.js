// Client certificates in the TLS 1.3 client and both fetch clients (WP75 S1),
// compared against the older std/ the reference ships.
const CHANGELOG = "lient certificates in the TLS 1.3 client"

const rows = (programs, file, why) =>
  programs.map((program) => ({ program, file, changelog: CHANGELOG, why }))

const link = (names) => names.map((name) => `tests/link/${name}/main.ts`)

export const declared = [
  // Every program that links nish/net/fetch now links the certificate loader.
  ...rows(
    [
      "bench/std-release.ts",
      "examples/http-get-json.ts",
      ...link([
        "crypto_jwt_wycheproof",
        "crypto_jwt_wycheproof_f64",
        "net_fetch_async",
        "net_fetch_async_coding",
        "net_fetch_async_deadline",
        "net_fetch_async_dns_slow",
        "net_fetch_async_flat",
        "net_fetch_async_h2_pool_flat",
        "net_fetch_async_https",
        "net_fetch_async_https_flat",
        "net_fetch_async_overlap",
        "net_fetch_async_policy",
        "net_fetch_gzip_split_header",
        "net_http_fetch",
        "net_http_fetch_f64",
        "net_http_fetch_no_panic",
        "net_outbound",
        "net_outbound_f64",
        "net_sse_fetch",
        "std_fetch_cause",
        "std_release_deny_panics",
        "std_release_no_panics",
      ]),
    ],
    "client-auth.ll",
    "nish/net/tls/client-auth is a new module that nish/net/fetch imports, so the reference's standard library has no file to write"
  ),
  // `std_postgres_async_reconnect` is compared only under `--no-sidecars`: a
  // default run refuses its sidecars.
  ...rows(
    link([
      "crypto_jwt_wycheproof",
      "crypto_jwt_wycheproof_f64",
      "net_fetch_async_coding",
      "net_fetch_gzip_split_header",
      "net_grpc_window",
      "net_handler_lifo",
      "net_handler_shed",
      "net_http_fetch_no_panic",
      "net_http_server_trailers_h1_short",
      "net_sse_fetch",
      "std_postgres_async_handshake",
      "std_postgres_async_reconnect",
      "std_postgres_async_tls_panic",
      "std_postgres_sslmode",
    ]),
    "client.ll",
    "the TLS 1.3 client answers a CertificateRequest: its config, handshake state and hello parsing grow the client certificate's fields and functions"
  ),
  ...rows(
    link([
      "net_handler_lifo",
      "net_handler_shed",
      "net_tls_psk_many",
      "std_postgres_async_handshake",
      "std_postgres_sslmode",
    ]),
    "main.h",
    "the header lists the types and functions of the TLS client and codec the program links, which gain the client certificate's"
  ),
  ...rows(
    link(["net_fetch_async_h2_pool_flat"]),
    "tls.ll",
    "the program's TLS server and the client share the generic `expose` instances of `tlsHeldClone` and `tlsHeldCopyIn`; the client certificate's key is cloned with the first, so the module writes the two in the other order"
  ),
  ...rows(
    link(["std_postgres_sslmode"]),
    "main.ll",
    "the program's `PgCarrier` holds `TlsClient`s, so its module lays out the client, its config and the server flight's view, which grow, and declares the client certificate's functions"
  ),
  ...rows(
    link(["net_http_fetch_tls_client_cert"]),
    "exit",
    "a new program that reads the fetch client's certificate options and `HTTP_E_CLIENT_CERT`, which the reference's nish/net/fetch does not have"
  ),
  ...rows(
    link(["net_tls_client_auth"]),
    "exit",
    "a new program that imports nish/net/tls/client-auth, which the reference's standard library does not have"
  ),
]
