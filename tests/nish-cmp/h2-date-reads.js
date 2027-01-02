// HttpServer reads the clock once for each HTTP/2 answer, where finding the
// connection used to read it again. The class gains a private method that finds
// a connection's date and two internal ones a test reads and pins the clock by,
// so every module that reaches the class declares them and lays out HttpDate
// sooner.
const changelog = "HttpServer reads the clock once per answer on HTTP/2"

const SERVER =
  "HttpServer finds an HTTP/2 connection without reading the clock, holds the date over a turn of events and refreshes it before each response head"

const DECLARES =
  "HttpServer gains h2Date, http2ClockReads and pinHttp2Date, so this module declares them, and the type HttpDate and the attribute groups take other places in it"

/** An entry for `http-server.ll` and one for each of `files`, in every one of `programs`. */
const moved = (files, programs) =>
  programs.flatMap((program) => [
    { program, file: "http-server.ll", changelog, why: SERVER },
    ...files.map((file) => ({ program, file, changelog, why: DECLARES })),
  ])

const link = (names) => names.map((name) => `tests/link/${name}/main.ts`)

export const declared = [
  {
    program: "tests/link/net_http_server_carriers/main.ts",
    file: "exit",
    changelog,
    why: "the program reads http2ClockReads and calls pinHttp2Date, which the reference's HttpServer does not have",
  },
  ...moved(
    ["main.ll", "taken.ll"],
    link([
      "net_http3_server_listen_wide",
      "net_http_server_bad_limit",
      "net_http_server_bad_listen",
      "net_http_server_bad_param",
      "net_http_server_bad_watch",
      "net_http_server_end_short",
      "net_http_server_end_unstarted",
      "net_http_server_foreign",
      "net_http_server_h1_fields",
      "net_http_server_h1_head",
      "net_http_server_h1_slots",
      "net_http_server_h1_tls_slots",
      "net_http_server_h1_tls_twice",
      "net_http_server_h1_tls_wait",
      "net_http_server_h1_twice",
      "net_http_server_h2_connect",
      "net_http_server_h2_head",
      "net_http_server_h2_slots",
      "net_http_server_h2_twice",
      "net_http_server_h2c",
      "net_http_server_h3_head",
      "net_http_server_h3_slots",
      "net_http_server_h3_twice",
      "net_http_server_h3_webtransport",
      "net_http_server_h3_zero_timeout",
      "net_http_server_send_window",
      "net_http_server_start_fields",
      "net_http_server_start_length",
      "net_http_server_start_refused",
      "net_http_server_start_status",
      "net_http_server_start_twice",
      "net_http_server_take_none",
      "net_http_server_trailers_h1",
      "net_http_server_trailers_h1_short",
      "net_http_server_unbegun",
      "net_http_server_wait_tls",
      "net_http_server_write_long",
      "net_http_server_write_unstarted",
      "net_http_server_write_window",
    ])
  ),
  ...moved(
    ["main.ll", "rig.ll", "taken.ll"],
    link([
      "net_http_server_h2c_default_refused",
      "net_http_server_h2c_preface",
      "net_http_server_h2c_preface_drain",
      "net_http_server_h2c_preface_ended",
      "net_http_server_h2c_preface_full",
      "net_http_server_h2c_preface_h1",
      "net_http_server_h2c_preface_late",
      "net_http_server_h2c_preface_partial",
      "net_http_server_h2c_preface_pri",
      "net_http_server_h2c_preface_silent",
    ])
  ),
  ...moved(
    ["main.ll", "peers.ll", "rig.ll", "taken.ll"],
    link([
      "net_http_server_h2c_lazy_cost",
      "net_http_server_h2c_lazy_mixed",
      "net_http_server_h2c_lazy_refused",
      "net_http_server_h2c_lazy_reuse",
      "net_http_server_lazy_pool",
      "net_http_server_lazy_slots",
      "net_http_server_turn_bound",
    ])
  ),
  ...moved(
    ["main.ll", "net_http_server_carriers_client.ll", "rig.ll", "rows.ll"],
    link([
      "net_http_server_lifecycle",
      "net_http_server_matrix",
      "net_http_server_refused",
      "net_http_server_steps",
      "net_http_server_trailers_unsent",
    ])
  ),
  ...moved(
    ["main.ll", "taken-h2c.ll", "taken.ll"],
    link([
      "net_http_server_trailers_after_end",
      "net_http_server_trailers_ended",
      "net_http_server_trailers_fields",
      "net_http_server_trailers_short",
      "net_http_server_trailers_unstarted",
    ])
  ),
  ...moved(
    ["main.ll", "net_http_server_flush_rig.ll", "net_http_server_ws_client.ll", "net_http_server_ws_rig.ll"],
    link(["net_http2_end_stream", "net_http2_end_stream_held", "net_websocket_batch"])
  ),
  ...moved(["db.ll", "grpc.ll", "main.ll", "server.ll", "static.ll"], link(["net_prefork_spread"])),
  ...moved(["db.ll", "grpc.ll", "main.ll", "server.ll", "static.ll"], ["bench/httparena/main.ts"]),
  ...moved(["app.ll", "main.ll", "static.ll"], link(["net_http_app"])),
  ...moved(["app.ll", "main.ll", "static.ll"], ["examples/http-app/main.ts"]),
  ...moved(["grpc.ll", "main.ll"], link(["net_grpc_buffer", "net_grpc_window"])),
  ...moved(
    ["grpc.ll", "main.ll", "net_grpc_client.ll", "rig.ll"],
    link(["net_grpc_started", "net_proto_getsum"])
  ),
  ...moved(["main.ll", "server.ll"], link(["net_http_server", "web_frameworks_entry"])),
  ...moved(
    ["net_http_server_carriers_client.ll", "rig.ll", "rows.ll"],
    link(["net_http_server_caps", "net_http_server_timeouts"])
  ),
  ...moved(["client.ll", "main.ll", "rig.ll"], link(["net_http_server_h1_tls", "net_http_server_stream"])),
  ...moved(
    ["main.ll", "net_http_server_carriers_client.ll", "rig.ll"],
    link(["net_http_server_h2_refused", "net_http_server_trailers_h3"])
  ),
  ...moved(
    ["main.ll"],
    link(["net_http_server_steps_full", "net_http_server_steps_split", "net_request_memory"])
  ),
  ...moved(["static.ll", "std-net-static.ll"], ["bench/std-net-static.ts"]),
  ...moved(["main.ll", "static.ll"], ["examples/game-net-chat/main.ts"]),
  ...moved(
    ["bench_httparena_server.ll", "db.ll", "grpc.ll", "main.ll", "net_tls_rsa_server_h3.ll", "static.ll"],
    link(["httparena_entry"])
  ),
  ...moved(["client.ll", "grpc.ll", "main.ll", "rig.ll"], link(["net_grpc"])),
  ...moved(["grpc.ll", "main.ll", "net_grpc_client.ll", "rig.ll", "serve.ll"], link(["net_grpc_interop"])),
  ...moved(["grpc.ll", "main.ll", "peers.ll", "rig.ll", "taken.ll"], link(["net_grpc_memory"])),
  ...moved(
    ["main.ll", "net_http_server_carriers_client.ll", "pattern.ll", "rig.ll", "rows.ll"],
    link(["net_http_server_block_edges"])
  ),
  ...moved(
    ["main.ll", "net_http_server_h1_tls_client.ll", "pattern.ll", "rig.ll"],
    link(["net_http_server_block_edges_tls"])
  ),
  ...moved(
    ["main.ll", "net_http_server_ws_client.ll", "net_http_server_ws_rig.ll", "rig.ll"],
    link(["net_http_server_flush"])
  ),
  ...moved(
    [
      "main.ll",
      "net_http_server_carriers_client.ll",
      "net_http_server_carriers_rig.ll",
      "net_http_server_stream_client.ll",
      "net_http_server_stream_rig.ll",
      "rows.ll",
    ],
    link(["net_http_server_h2_stall"])
  ),
  ...moved(["main.ll", "net_http_server_stream_client.ll", "rig.ll"], link(["net_http_server_stream_freed"])),
  ...moved(["client.ll", "main.ll", "rig.ll", "tls-client.ll"], link(["net_http_server_ws"])),
  ...moved(
    ["client.ll", "main.ll", "net_http_server_carriers_rig.ll", "rig.ll", "static.ll"],
    link(["net_static"])
  ),
  ...moved(
    [
      "answers.ll",
      "client.ll",
      "main.ll",
      "net_http_server_h2c_preface_rig.ll",
      "peers.ll",
      "rig.ll",
      "static.ll",
      "taken.ll",
    ],
    link(["net_static_memory_rounds"])
  ),
  ...moved(
    [
      "client.ll",
      "main.ll",
      "net_http_server_h1_tls_client.ll",
      "net_http_server_h1_tls_rig.ll",
      "net_http_server_h2c_preface_rig.ll",
      "peers.ll",
      "rig.ll",
      "static.ll",
      "taken.ll",
    ],
    link(["net_static_slow_reader"])
  ),
  ...moved(["main.ll", "static.ll", "taken.ll"], link(["net_static_started"])),
  ...moved(["h3.ll", "main.ll"], link(["net_tls_rsa_server"])),
]
