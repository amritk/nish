const changelog = "HTTP/3 reads the clock for a response's head, not for every lookup of its connection"
const why =
  "`HttpServer` finds an HTTP/3 connection through its private `h3Conn`, which reads no clock, except where it writes a response head or serves the connection, in every program that compiles `std/net/http-server.ts`"

const rows = (programs, files) =>
  programs.flatMap((program) => files.map((file) => ({ program, file, changelog, why })))

export const declared = [
  ...rows(
    ["bench/httparena/main.ts", "tests/link/net_prefork_spread/main.ts"],
    ["db.ll", "grpc.ll", "http-server.ll", "main.ll", "server.ll", "static.ll"]
  ),
  ...rows(["bench/std-net-static.ts"], ["http-server.ll", "static.ll", "std-net-static.ll"]),
  ...rows(["examples/game-net-chat/main.ts"], ["http-server.ll", "main.ll", "static.ll"]),
  ...rows(
    ["examples/http-app/main.ts", "tests/link/net_http_app/main.ts"],
    ["app.ll", "http-server.ll", "main.ll", "static.ll"]
  ),
  ...rows(
    ["tests/link/httparena_entry/main.ts"],
    [
      "bench_httparena_server.ll",
      "db.ll",
      "grpc.ll",
      "http-server.ll",
      "main.ll",
      "net_tls_rsa_server_h3.ll",
      "static.ll",
    ]
  ),
  ...rows(["tests/link/net_grpc/main.ts"], ["client.ll", "grpc.ll", "http-server.ll", "main.ll", "rig.ll"]),
  ...rows(
    ["tests/link/net_grpc_buffer/main.ts", "tests/link/net_grpc_window/main.ts"],
    ["grpc.ll", "http-server.ll", "main.ll"]
  ),
  ...rows(
    ["tests/link/net_grpc_interop/main.ts"],
    ["grpc.ll", "http-server.ll", "main.ll", "net_grpc_client.ll", "rig.ll", "serve.ll"]
  ),
  ...rows(
    ["tests/link/net_grpc_memory/main.ts"],
    ["grpc.ll", "http-server.ll", "main.ll", "peers.ll", "rig.ll", "taken.ll"]
  ),
  ...rows(
    ["tests/link/net_grpc_started/main.ts", "tests/link/net_proto_getsum/main.ts"],
    ["grpc.ll", "http-server.ll", "main.ll", "net_grpc_client.ll", "rig.ll"]
  ),
  ...rows(
    [
      "tests/link/net_http2_end_stream/main.ts",
      "tests/link/net_http2_end_stream_held/main.ts",
      "tests/link/net_websocket_batch/main.ts",
    ],
    [
      "http-server.ll",
      "main.ll",
      "net_http_server_flush_rig.ll",
      "net_http_server_ws_client.ll",
      "net_http_server_ws_rig.ll",
    ]
  ),
  ...rows(
    [
      "tests/link/net_http3_server_listen_wide/main.ts",
      "tests/link/net_http_server_bad_limit/main.ts",
      "tests/link/net_http_server_bad_listen/main.ts",
      "tests/link/net_http_server_bad_param/main.ts",
      "tests/link/net_http_server_bad_watch/main.ts",
      "tests/link/net_http_server_end_short/main.ts",
      "tests/link/net_http_server_end_unstarted/main.ts",
      "tests/link/net_http_server_foreign/main.ts",
      "tests/link/net_http_server_h1_fields/main.ts",
      "tests/link/net_http_server_h1_head/main.ts",
      "tests/link/net_http_server_h1_slots/main.ts",
      "tests/link/net_http_server_h1_tls_slots/main.ts",
      "tests/link/net_http_server_h1_tls_twice/main.ts",
      "tests/link/net_http_server_h1_tls_wait/main.ts",
      "tests/link/net_http_server_h1_twice/main.ts",
      "tests/link/net_http_server_h2_connect/main.ts",
      "tests/link/net_http_server_h2_head/main.ts",
      "tests/link/net_http_server_h2_slots/main.ts",
      "tests/link/net_http_server_h2_twice/main.ts",
      "tests/link/net_http_server_h2c/main.ts",
      "tests/link/net_http_server_h3_head/main.ts",
      "tests/link/net_http_server_h3_slots/main.ts",
      "tests/link/net_http_server_h3_twice/main.ts",
      "tests/link/net_http_server_h3_webtransport/main.ts",
      "tests/link/net_http_server_h3_zero_timeout/main.ts",
      "tests/link/net_http_server_send_window/main.ts",
      "tests/link/net_http_server_start_fields/main.ts",
      "tests/link/net_http_server_start_length/main.ts",
      "tests/link/net_http_server_start_refused/main.ts",
      "tests/link/net_http_server_start_status/main.ts",
      "tests/link/net_http_server_start_twice/main.ts",
      "tests/link/net_http_server_take_none/main.ts",
      "tests/link/net_http_server_trailers_h1/main.ts",
      "tests/link/net_http_server_trailers_h1_short/main.ts",
      "tests/link/net_http_server_unbegun/main.ts",
      "tests/link/net_http_server_wait_tls/main.ts",
      "tests/link/net_http_server_write_long/main.ts",
      "tests/link/net_http_server_write_unstarted/main.ts",
      "tests/link/net_http_server_write_window/main.ts",
    ],
    ["http-server.ll", "main.ll", "taken.ll"]
  ),
  ...rows(
    ["tests/link/net_http_server/main.ts", "tests/link/web_frameworks_entry/main.ts"],
    ["http-server.ll", "main.ll", "server.ll"]
  ),
  ...rows(
    ["tests/link/net_http_server_block_edges/main.ts"],
    ["http-server.ll", "main.ll", "net_http_server_carriers_client.ll", "pattern.ll", "rig.ll", "rows.ll"]
  ),
  ...rows(
    ["tests/link/net_http_server_block_edges_tls/main.ts"],
    ["http-server.ll", "main.ll", "net_http_server_h1_tls_client.ll", "pattern.ll", "rig.ll"]
  ),
  ...rows(
    ["tests/link/net_http_server_caps/main.ts", "tests/link/net_http_server_timeouts/main.ts"],
    ["http-server.ll", "net_http_server_carriers_client.ll", "rig.ll", "rows.ll"]
  ),
  ...rows(
    [
      "tests/link/net_http_server_carriers/main.ts",
      "tests/link/net_http_server_h1_tls/main.ts",
      "tests/link/net_http_server_stream/main.ts",
    ],
    ["client.ll", "http-server.ll", "main.ll", "rig.ll"]
  ),
  ...rows(
    ["tests/link/net_http_server_flush/main.ts"],
    ["http-server.ll", "main.ll", "net_http_server_ws_client.ll", "net_http_server_ws_rig.ll", "rig.ll"]
  ),
  ...rows(
    ["tests/link/net_http_server_h2_refused/main.ts", "tests/link/net_http_server_trailers_h3/main.ts"],
    ["http-server.ll", "main.ll", "net_http_server_carriers_client.ll", "rig.ll"]
  ),
  ...rows(
    ["tests/link/net_http_server_h2_stall/main.ts"],
    [
      "http-server.ll",
      "main.ll",
      "net_http_server_carriers_client.ll",
      "net_http_server_carriers_rig.ll",
      "net_http_server_stream_client.ll",
      "net_http_server_stream_rig.ll",
      "rows.ll",
    ]
  ),
  ...rows(
    [
      "tests/link/net_http_server_h2c_default_refused/main.ts",
      "tests/link/net_http_server_h2c_preface/main.ts",
      "tests/link/net_http_server_h2c_preface_drain/main.ts",
      "tests/link/net_http_server_h2c_preface_ended/main.ts",
      "tests/link/net_http_server_h2c_preface_full/main.ts",
      "tests/link/net_http_server_h2c_preface_h1/main.ts",
      "tests/link/net_http_server_h2c_preface_late/main.ts",
      "tests/link/net_http_server_h2c_preface_partial/main.ts",
      "tests/link/net_http_server_h2c_preface_pri/main.ts",
      "tests/link/net_http_server_h2c_preface_silent/main.ts",
    ],
    ["http-server.ll", "main.ll", "rig.ll", "taken.ll"]
  ),
  ...rows(
    [
      "tests/link/net_http_server_h2c_lazy_cost/main.ts",
      "tests/link/net_http_server_h2c_lazy_mixed/main.ts",
      "tests/link/net_http_server_h2c_lazy_refused/main.ts",
      "tests/link/net_http_server_h2c_lazy_reuse/main.ts",
      "tests/link/net_http_server_lazy_pool/main.ts",
      "tests/link/net_http_server_lazy_slots/main.ts",
      "tests/link/net_http_server_turn_bound/main.ts",
    ],
    ["http-server.ll", "main.ll", "peers.ll", "rig.ll", "taken.ll"]
  ),
  ...rows(
    [
      "tests/link/net_http_server_lifecycle/main.ts",
      "tests/link/net_http_server_matrix/main.ts",
      "tests/link/net_http_server_refused/main.ts",
      "tests/link/net_http_server_steps/main.ts",
      "tests/link/net_http_server_trailers_unsent/main.ts",
    ],
    ["http-server.ll", "main.ll", "net_http_server_carriers_client.ll", "rig.ll", "rows.ll"]
  ),
  ...rows(
    [
      "tests/link/net_http_server_steps_full/main.ts",
      "tests/link/net_http_server_steps_split/main.ts",
      "tests/link/net_request_memory/main.ts",
    ],
    ["http-server.ll", "main.ll"]
  ),
  ...rows(
    ["tests/link/net_http_server_stream_freed/main.ts"],
    ["http-server.ll", "main.ll", "net_http_server_stream_client.ll", "rig.ll"]
  ),
  ...rows(
    [
      "tests/link/net_http_server_trailers_after_end/main.ts",
      "tests/link/net_http_server_trailers_ended/main.ts",
      "tests/link/net_http_server_trailers_fields/main.ts",
      "tests/link/net_http_server_trailers_short/main.ts",
      "tests/link/net_http_server_trailers_unstarted/main.ts",
    ],
    ["http-server.ll", "main.ll", "taken-h2c.ll", "taken.ll"]
  ),
  ...rows(
    ["tests/link/net_http_server_ws/main.ts"],
    ["client.ll", "http-server.ll", "main.ll", "rig.ll", "tls-client.ll"]
  ),
  ...rows(
    ["tests/link/net_static/main.ts"],
    ["client.ll", "http-server.ll", "main.ll", "net_http_server_carriers_rig.ll", "rig.ll", "static.ll"]
  ),
  ...rows(
    ["tests/link/net_static_memory_rounds/main.ts"],
    [
      "answers.ll",
      "client.ll",
      "http-server.ll",
      "main.ll",
      "net_http_server_h2c_preface_rig.ll",
      "peers.ll",
      "rig.ll",
      "static.ll",
      "taken.ll",
    ]
  ),
  ...rows(
    ["tests/link/net_static_slow_reader/main.ts"],
    [
      "client.ll",
      "http-server.ll",
      "main.ll",
      "net_http_server_h1_tls_client.ll",
      "net_http_server_h1_tls_rig.ll",
      "net_http_server_h2c_preface_rig.ll",
      "peers.ll",
      "rig.ll",
      "static.ll",
      "taken.ll",
    ]
  ),
  ...rows(["tests/link/net_static_started/main.ts"], ["http-server.ll", "main.ll", "static.ll", "taken.ll"]),
  ...rows(["tests/link/net_tls_rsa_server/main.ts"], ["h3.ll", "http-server.ll", "main.ll"]),
]
