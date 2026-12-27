// WP68 S2: the hex decoders of std/ call std/atoms/hex.ts. The programs here
// joined the corpus after HEX_ATOM_DECLARED in tests/nish-cmp.js was written.
// The entries that name no program (hex.ll) stay there: a file here may not
// hold one.
const changelog = "hex decoder from std/atoms/hex.ts"

const RENUMBERED = {
  "bench/std-json-coerce.ts": ["bytes.ll"],
  "bench/std-json-recover.ts": ["bytes.ll"],
  "src/codegen/checked-strings.ts": ["checked-strings.mjs", "fault-eval.ll"],
  "src/features/dyn/dispatch.ts": ["dispatch.mjs", "fault-eval.ll"],
  "src/features/dyn/emit.ts": ["emit.mjs", "fault-eval.ll"],
  "src/features/dyn/places.ts": ["fault-eval.ll", "places.mjs"],
  "src/features/dyn/refuse.ts": ["fault-eval.ll", "refuse.mjs"],
  "src/features/handles/ties.ts": ["fault-eval.ll", "ties.mjs"],
  "src/features/module-storage/c-global-rules.ts": ["c-global-rules.mjs", "fault-eval.ll"],
  "src/features/module-storage/c-globals.ts": ["c-globals.mjs", "fault-eval.ll"],
  "src/tools/c-import/c-import.ts": ["c-import.mjs", "fault-eval.ll"],
  "src/tools/schema/read-module.ts": ["bytes.ll"],
  "src/tools/schema/reverse.ts": ["bytes.ll"],
  "tests/link/class_import_rename_uses/main.ts": ["bytes.ll"],
  "tests/link/class_private_json/main.ts": ["std_bytes.ll"],
  "tests/link/json_check_no_panic/main.ts": ["bytes.ll"],
  "tests/link/json_check_state/main.ts": ["bytes.ll"],
  "tests/link/json_coerce_differential/main.ts": ["bytes.ll"],
  "tests/link/json_coerce_stops/main.ts": ["bytes.ll"],
  "tests/link/json_constraint_number_no_panic/main.ts": ["bytes.ll"],
  "tests/link/net_grpc_window/main.ts": ["gzip.ll", "main.mjs"],
  "tests/link/net_handler_lifo/main.ts": ["gzip.ll", "main.mjs"],
  "tests/link/net_handler_shed/main.ts": ["gzip.ll", "main.mjs"],
  "tests/link/net_http2_end_stream/main.ts": ["main.mjs"],
  "tests/link/net_http2_end_stream_held/main.ts": ["main.mjs"],
  "tests/link/net_http_server_block_edges_tls/main.ts": ["main.mjs"],
  "tests/link/net_http_server_flush/main.ts": ["main.mjs"],
  "tests/link/net_http_server_trailers_h1_short/main.ts": ["main.mjs"],
  "tests/link/net_relay_no_poll/main.ts": ["main.mjs"],
  "tests/link/net_serve_slow_handlers/main.ts": ["bytes.ll", "main.mjs"],
  "tests/link/net_websocket_batch/main.ts": ["main.mjs"],
  "tests/link/schema_presence/main.ts": ["bytes.ll"],
  "tests/link/std_json_recover/main.ts": ["bytes.ll"],
  "tests/link/std_postgres_async_handshake/main.ts": ["gzip.ll", "main.mjs"],
  "tests/link/std_postgres_async_tls_panic/main.ts": ["main.mjs"],
  "tests/link/std_postgres_sslmode/main.ts": ["gzip.ll", "main.mjs"],
  "tests/link/std_yaml_json_options/main.ts": ["bytes.ll"],
}

const CALLS_THE_ATOM = {
  "dns-config.ll": [
    "tests/link/net_fetch_async_coding/main.ts",
    "tests/link/net_fetch_async_h2_pool_flat/main.ts",
    "tests/link/net_fetch_gzip_split_header/main.ts",
    "tests/link/net_http_fetch_no_panic/main.ts",
    "tests/link/net_sse_fetch/main.ts",
  ],
  "json-tokenizer.ll": [
    "bench/std-json-coerce.ts",
    "bench/std-json-recover.ts",
    "src/tools/schema/read-module.ts",
    "src/tools/schema/reverse.ts",
    "tests/link/class_import_rename_uses/main.ts",
    "tests/link/class_private_json/main.ts",
    "tests/link/json_check_no_panic/main.ts",
    "tests/link/json_check_state/main.ts",
    "tests/link/json_coerce/main.ts",
    "tests/link/json_coerce_differential/main.ts",
    "tests/link/json_coerce_stops/main.ts",
    "tests/link/json_constraint_number_no_panic/main.ts",
    "tests/link/schema_presence/main.ts",
    "tests/link/std_json_recover/main.ts",
    "tests/link/std_yaml_json_options/main.ts",
  ],
  "json-typed.ll": ["tests/link/class_import_rename_uses/main.ts"],
  "regex.ll": [
    "bench/json-compare/main.ts",
    "src/codegen/checked-strings.ts",
    "src/features/dyn/dispatch.ts",
    "src/features/dyn/emit.ts",
    "src/features/dyn/places.ts",
    "src/features/dyn/refuse.ts",
    "src/features/handles/ties.ts",
    "src/features/module-storage/c-global-rules.ts",
    "src/features/module-storage/c-globals.ts",
    "src/tools/c-import/c-import.ts",
    "src/tools/schema/read-module.ts",
    "src/tools/schema/reverse.ts",
    "tests/link/json_check_no_panic/main.ts",
    "tests/link/json_check_state/main.ts",
    "tests/link/json_coerce/main.ts",
    "tests/link/json_constraint_number_no_panic/main.ts",
    "tests/link/schema_presence/main.ts",
  ],
  "router.ll": [
    "tests/link/net_grpc_window/main.ts",
    "tests/link/net_handler_lifo/main.ts",
    "tests/link/net_handler_shed/main.ts",
    "tests/link/net_http2_end_stream/main.ts",
    "tests/link/net_http2_end_stream_held/main.ts",
    "tests/link/net_http_server_block_edges_tls/main.ts",
    "tests/link/net_http_server_flush/main.ts",
    "tests/link/net_http_server_h2_stall/main.ts",
    "tests/link/net_http_server_trailers_h1_short/main.ts",
    "tests/link/net_serve_slow_handlers/main.ts",
    "tests/link/net_websocket_batch/main.ts",
    "tests/link/std_postgres_async_handshake/main.ts",
    "tests/link/std_postgres_async_tls_panic/main.ts",
    "tests/link/std_postgres_sslmode/main.ts",
  ],
  "yaml-json.ll": ["tests/link/std_yaml_json_options/main.ts"],
}

const HANDLER = [
  "tests/link/net_grpc_window/main.ts",
  "tests/link/net_handler_lifo/main.ts",
  "tests/link/net_handler_shed/main.ts",
  "tests/link/std_postgres_async_handshake/main.ts",
  "tests/link/std_postgres_sslmode/main.ts",
]

export const declared = [
  ...Object.entries(RENUMBERED).flatMap(([program, files]) =>
    files.map((file) => ({
      program,
      file,
      changelog,
      why: "std/atoms/hex.ts keeps its table in a module-level constant, which numbers the storage and constant symbols after it one higher",
    }))
  ),
  ...Object.entries(CALLS_THE_ATOM).flatMap(([file, programs]) =>
    programs.map((program) => ({
      program,
      file,
      changelog,
      why: "the module declares and calls std/atoms/hex.ts's decoder in place of its own",
    }))
  ),
  ...HANDLER.map((program) => ({
    program,
    file: "handler.ll",
    changelog,
    why: "nish/net/http1-codec's http1HexValue reads the table in std/atoms/hex.ts in place of three comparisons, so its declaration here is readonly where the reference's is readnone",
  })),
]
