// The compressor in `nish/compress/deflate` takes less time for the same
// bytes. Three of its private methods take other parameters, so every module
// that calls a `Deflater` declares them again.
const changelog = "Spend less time per body in HTTP_ENCODER_SMALL"

const entries = (file, why, programs) => programs.map((program) => ({ program, file, changelog, why }))

const link = (names) => names.map((name) => `tests/link/${name}/main.ts`)

const DECLARES =
  "buildRle, rlePut and writeSymbols of Deflater take other parameters, so the three declarations this module makes of them differ"

const FIELDS = "Deflater holds other scratch arrays, so the C header lists other fields for it"

export const declared = [
  ...entries("coded.ll", DECLARES, link(["net_fetch_async_coding", "net_http_fetch"])),
  ...entries(
    "http-compress.ll",
    DECLARES,
    link([
      "net_fetch_async_coding",
      "net_fetch_async_h2_pool_flat",
      "net_fetch_gzip_split_header",
      "net_grpc_memory",
      "net_grpc_window",
      "net_http3_file_date",
      "net_http3_file_date_f64",
      "net_http_fetch",
      "net_http_fetch_no_panic",
      "net_relay_no_poll",
      "net_serve_slow_handlers",
      "net_sse_fetch",
      "net_static_slow_reader",
      "std_postgres_async_reconnect",
      "std_postgres_async_tls_panic",
    ])
  ),
  ...entries("main.ll", DECLARES, link(["std_gzip_small"])),
  ...entries("main.h", FIELDS, link(["std_gzip_small", "wp68_be_load"])),
]
