// `nish/compress/inflate-reader` is new, and the HTTP clients decode a body
// through it. Every difference is a module the release does not have, a
// program that imports it, or one of the two modules it takes helpers from.
const changelog = "compress/inflate-reader, and the HTTP clients on it"

const entries = (file, why, programs) => programs.map((program) => ({ program, file, changelog, why }))

const link = (names) => names.map((name) => `tests/link/${name}/main.ts`)

/** The programs that fetch and also compress, whose own IR or loader moves with the modules they share. */
const CODING = ["net_fetch_async_coding", "net_http_fetch", "net_http_fetch_no_panic", "net_sse_fetch"]

/** The programs that write `gzip.ll` and `zlib.ll`. */
const COMPRESSING = [
  ...CODING,
  "net_fetch_gzip_split_header",
  "net_http3_file_date",
  "net_http3_file_date_f64",
  "net_relay_no_poll",
  "net_serve_slow_handlers",
  "net_static_slow_reader",
  "std_postgres_async_reconnect",
  "std_postgres_async_tls_panic",
]

export const declared = [
  ...entries(
    "exit",
    "the program is new with this change and imports nish/compress/inflate-reader, which the reference does not have, so the reference refuses it",
    ["bench/std-compress-inflate-reader.ts", ...link(["std_inflate_reader", "std_inflate_reader_no_panic"])]
  ),
  ...entries(
    "inflate-reader.ll",
    "nish/net/fetch decodes a gzip or deflate body through the new InflateReader, so a program that reaches it writes one more module",
    [
      "examples/http-get-json.ts",
      "bench/std-release.ts",
      ...link([
        ...CODING,
        "crypto_jwt_wycheproof",
        "crypto_jwt_wycheproof_f64",
        "net_fetch_async",
        "net_fetch_async_deadline",
        "net_fetch_async_dns_slow",
        "net_fetch_async_flat",
        "net_fetch_async_https_flat",
        "net_fetch_async_overlap",
        "net_fetch_async_policy",
        "net_fetch_gzip_split_header",
        "net_http_fetch_f64",
        "net_outbound",
        "net_outbound_f64",
        "std_fetch_cause",
        "std_release_deny_panics",
        "std_release_no_panics",
      ]),
    ]
  ),
  ...entries(
    "zlib.ll",
    "std/compress/zlib.ts reads a stream's two header bytes in the exported zlibCheckHeader, which InflateReader calls too, so the module has one more function and the numbering after it moves",
    link([...COMPRESSING, "crypto_jwt_wycheproof", "crypto_jwt_wycheproof_f64"])
  ),
  ...entries(
    "gzip.ll",
    "std/compress/gzip.ts exports GzipHeaderScan and gzipReadHeader for InflateReader, so both lose their internal linkage, and a program whose module order moves renumbers the module's storage arrays",
    link([...COMPRESSING, "std_gzip_small"])
  ),
  ...entries(
    "main.mjs",
    "std/net/fetch.ts reaches gzip.ts through inflate-reader.ts, so the module order moves, and with it the module number in the names of gzip.ts's storage arrays",
    link(CODING)
  ),
]
