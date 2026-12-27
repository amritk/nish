// `HttpServer.trailers` on HTTP/1.1 and HTTP/3 ends the response without them.
const changelog = "finish a response without its trailers on HTTP/1.1 and HTTP/3, not a panic"

/** The files a nish-cmp run found different in the one new program both compilers accept. */
const SHORT_BODY = [
  "buffer-pool.ll",
  "gzip.ll",
  "handler.ll",
  "http-compress.ll",
  "http2-tls.ll",
  "main.h",
  "main.ll",
  "net_tls_record_common_bytes.ll",
  "record.ll",
  "std_bytes.ll",
  "taken.ll",
  "zlib.ll",
]

export const declared = [
  ...["h1", "h3", "unsent"].map((name) => ({
    program: `tests/link/net_http_server_trailers_${name}/main.ts`,
    file: "exit",
    changelog,
    why: "the program calls `HttpServer.whyRefused`, which the reference's nish/net/http-server does not have, so only the candidate compiles it",
  })),
  ...SHORT_BODY.map((file) => ({
    program: "tests/link/net_http_server_trailers_h1_short/main.ts",
    file,
    changelog,
    why: "a program new in this change: it compiles nish/net/http-server and the modules behind it, which have changed since the reference was released",
  })),
  {
    program: "tests/link/net_http_server_trailers_h1_short/main.ts",
    file: "mldsa.ll",
    changelog,
    why: "a program new in this change: std/array.ts has gained a template named `reduce` since the reference was released, so the private `reduce` of std/crypto/mldsa.ts takes a symbol qualified by its module; its body is the same",
  },
]
