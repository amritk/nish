// The compressor in `nish/compress/deflate` takes less time for the same
// bytes. Three of its private methods take other parameters, so every module
// that calls a `Deflater` declares them again.
const changelog = "Spend less time per body in HTTP_ENCODER_SMALL"

const entries = (file, why, programs) => programs.map((program) => ({ program, file, changelog, why }))

const link = (names) => names.map((name) => `tests/link/${name}/main.ts`)

const DECLARES =
  "buildRle, rlePut and writeSymbols of Deflater take other parameters, so the three declarations this module makes of them differ"

const FIELDS = "Deflater holds other scratch arrays, so the C header lists other fields for it"

const GZIP_CALLERS = [
  "net_fetch_async_h2_pool_flat",
  "net_grpc_memory",
  "net_grpc_window",
  "net_handler_lifo",
  "net_handler_shed",
  "net_static_memory_rounds",
  "std_inflate_reader",
  "std_inflate_reader_no_panic",
  "std_postgres_async_handshake",
  "std_postgres_sslmode",
]

const READER = "bench/std-compress-inflate-reader.ts"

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
      "net_handler_lifo",
      "net_handler_shed",
      "net_http3_file_date",
      "net_http3_file_date_f64",
      "net_http_fetch",
      "net_http_fetch_no_panic",
      "net_http_server_block_edges_tls",
      "net_relay_no_poll",
      "net_serve_slow_handlers",
      "net_sse_fetch",
      "net_static_memory_rounds",
      "net_static_slow_reader",
      "std_postgres_async_handshake",
      "std_postgres_async_reconnect",
      "std_postgres_async_tls_panic",
      "std_postgres_sslmode",
    ])
  ),
  ...entries("gzip.ll", DECLARES, [READER, ...link(GZIP_CALLERS)]),
  ...entries("zlib.ll", DECLARES, [READER, ...link(GZIP_CALLERS)]),
  ...entries(
    "handler.ll",
    DECLARES,
    link([
      "net_grpc_window",
      "net_handler_lifo",
      "net_handler_shed",
      "std_postgres_async_handshake",
      "std_postgres_sslmode",
    ])
  ),
  ...entries("rig.ll", DECLARES, link(["net_handler_lifo", "net_handler_shed"])),
  ...entries("main.ll", DECLARES, link(["net_handler_lifo", "net_handler_shed", "std_gzip_small"])),
  ...entries(
    "main.h",
    FIELDS,
    link([
      "net_handler_lifo",
      "net_handler_shed",
      "std_gzip_small",
      "std_inflate_reader",
      "std_inflate_reader_no_panic",
      "std_postgres_async_handshake",
      "std_postgres_sslmode",
      "wp68_be_load",
    ])
  ),
  ...entries("std-compress-inflate-reader.ll", DECLARES, [READER]),
  ...entries("std-compress-inflate-reader.h", FIELDS, [READER]),
]
