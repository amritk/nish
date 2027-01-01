// `HttpHandler` joins the pieces of an answer written in one turn, through two
// new `netSetOption` ids, and a prefork listener whose `listenFlags` nobody set
// is marked as one `tcpListen` opened. The marks are in the C runtime, which
// this comparison does not read.
const changelog = "HttpHandler answers in pieces leave without a 40 ms wait"

const HANDLER =
  "HttpHandler gains the list of connections it is joining, and settle, flush and the constructor maintain it"

const PREFORK =
  "listenFlags starts at -1 for a listener nobody configured, and that choice crosses to the worker in its argument"

const INLINED =
  "HttpHandler grows by two fields for the joined connections, so its layout, offsets and C header move, and a module that constructs one or a PreforkConfig holds the initialiser with the new fields and defaults"

/** The modules whose own code changed; every other file moves with the layout. */
const OWN = { "handler.ll": HANDLER, "prefork.ll": PREFORK }

const moved = (files, programs) =>
  programs.flatMap((program) =>
    files.map((file) => ({ program, file, changelog, why: OWN[file] ?? INLINED }))
  )

const link = (names) => names.map((name) => `tests/link/${name}/main.ts`)

/**
 * What the last release differs in for the tests this change adds: they are in
 * no earlier declaration, and reach modules that changed since that release.
 */
const since = (program) => [
  ...["gzip.ll", "main.mjs", "std_bytes.ll"].map((file) => ({
    program,
    file,
    changelog: "the byte-buffer grow",
    why: "the symbol of a module-level table has its module's place in the program in its name, and std/atoms/grow.ts and std/molecules/grow.ts load before this one, so the number is one or two higher and nothing else moves",
  })),
  ...["std_atoms_grow.ll", "std_molecules_grow.ll"].map((file) => ({
    program,
    file,
    changelog: "the byte-buffer grow",
    why: "a new module nish/net/http1-codec imports, so a program that reaches the codec writes its IR and the reference writes none",
  })),
  {
    program,
    file: "sha3.ll",
    changelog: "Examples-strict S10 — refuse a new opt-out under examples/",
    why: "This std module's own source changed, to clear the sites that could panic under --number-mode f64",
  },
]

const onlyCandidate = (program, name) => ({
  program,
  file: "exit",
  changelog,
  why: `a program new in this change that imports \`${name}\` from nish:net, which the reference has without that export, so only the candidate compiles it`,
})

export const declared = [
  ...moved(
    ["handler.ll", "main.h"],
    link([
      "net_grpc",
      "net_grpc_buffer",
      "net_grpc_interop",
      "net_grpc_memory",
      "net_grpc_started",
      "net_grpc_window",
      "net_http2_end_stream",
      "net_http2_end_stream_held",
      "net_http3_server_listen_wide",
      "net_http_server",
      "net_http_server_bad_limit",
      "net_http_server_bad_listen",
      "net_http_server_bad_param",
      "net_http_server_bad_watch",
      "net_http_server_block_edges_tls",
      "net_http_server_caps",
      "net_http_server_carriers",
      "net_http_server_end_short",
      "net_http_server_end_unstarted",
      "net_http_server_flush",
      "net_http_server_foreign",
      "net_http_server_h1_fields",
      "net_http_server_h1_head",
      "net_http_server_h1_slots",
      "net_http_server_h1_tls",
      "net_http_server_h1_tls_slots",
      "net_http_server_h1_tls_twice",
      "net_http_server_h1_tls_wait",
      "net_http_server_h1_twice",
      "net_http_server_h2_connect",
      "net_http_server_h2_head",
      "net_http_server_h2_refused",
      "net_http_server_h2_slots",
      "net_http_server_h2_stall",
      "net_http_server_h2_twice",
      "net_http_server_h2c",
      "net_http_server_h2c_default_refused",
      "net_http_server_h2c_lazy_cost",
      "net_http_server_h2c_lazy_mixed",
      "net_http_server_h2c_lazy_refused",
      "net_http_server_h2c_lazy_reuse",
      "net_http_server_h2c_preface",
      "net_http_server_h2c_preface_drain",
      "net_http_server_h2c_preface_ended",
      "net_http_server_h2c_preface_full",
      "net_http_server_h2c_preface_h1",
      "net_http_server_h2c_preface_late",
      "net_http_server_h2c_preface_partial",
      "net_http_server_h2c_preface_pri",
      "net_http_server_h2c_preface_silent",
      "net_http_server_h3_head",
      "net_http_server_h3_slots",
      "net_http_server_h3_twice",
      "net_http_server_h3_webtransport",
      "net_http_server_h3_zero_timeout",
      "net_http_server_lazy_pool",
      "net_http_server_lazy_slots",
      "net_http_server_lifecycle",
      "net_http_server_matrix",
      "net_http_server_refused",
      "net_http_server_send_window",
      "net_http_server_start_fields",
      "net_http_server_start_length",
      "net_http_server_start_refused",
      "net_http_server_start_status",
      "net_http_server_start_twice",
      "net_http_server_steps",
      "net_http_server_steps_full",
      "net_http_server_steps_split",
      "net_http_server_stream",
      "net_http_server_stream_freed",
      "net_http_server_take_none",
      "net_http_server_timeouts",
      "net_http_server_trailers_after_end",
      "net_http_server_trailers_ended",
      "net_http_server_trailers_fields",
      "net_http_server_trailers_h1",
      "net_http_server_trailers_h1_short",
      "net_http_server_trailers_h3",
      "net_http_server_trailers_short",
      "net_http_server_trailers_unsent",
      "net_http_server_trailers_unstarted",
      "net_http_server_turn_bound",
      "net_http_server_unbegun",
      "net_http_server_wait_tls",
      "net_http_server_write_long",
      "net_http_server_write_unstarted",
      "net_http_server_write_window",
      "net_http_server_ws",
      "net_proto_getsum",
      "net_serve",
      "net_serve_bad_limit",
      "net_serve_burst",
      "net_serve_deadline",
      "net_serve_deadline_default",
      "net_serve_hangup",
      "net_serve_head_drain",
      "net_serve_idle_record",
      "net_serve_lent_window",
      "net_serve_many_bursts",
      "net_serve_pipelined_flat",
      "net_serve_raw",
      "net_serve_rss_flat",
      "net_serve_server_field",
      "net_serve_server_panic",
      "net_serve_shutdown",
      "net_serve_slot_reuse",
      "net_serve_slow_handlers",
      "net_serve_try",
      "net_tls_rsa_server",
      "net_websocket_batch",
      "tfb_async_entry",
    ])
  ),
  ...moved(["handler.ll", "main.h"], ["bench/serve-plain/main.ts"]),
  ...moved(
    ["handler.ll", "main.h", "main.ll"],
    link([
      "net_handler",
      "net_handler_batch_limits",
      "net_handler_bomb",
      "net_handler_dead_loop",
      "net_handler_descriptors",
      "net_handler_limits_panic",
      "net_handler_open",
      "net_handler_pipelined_stream",
      "net_handler_rest_close",
      "net_handler_steps",
      "net_handler_steps_split",
      "net_http_direct_strict",
      "net_http_server_block_edges",
      "net_request_memory",
      "net_serve_queued_wait",
      "wp68_grow_net",
    ])
  ),
  ...moved(
    ["handler.ll", "main.h", "postgres-carrier.ll"],
    link([
      "net_serve_pg",
      "std_postgres_async",
      "std_postgres_async_cancel",
      "std_postgres_async_caps_panic",
      "std_postgres_async_depth_panic",
      "std_postgres_async_double_release_panic",
      "std_postgres_async_flat",
      "std_postgres_async_handshake",
      "std_postgres_async_pipeline",
      "std_postgres_async_reconnect",
      "std_postgres_async_release_closed_panic",
      "std_postgres_async_release_panic",
      "std_postgres_async_seat_statement_panic",
      "std_postgres_async_seat_ticket_panic",
      "std_postgres_async_size_panic",
      "std_postgres_async_tls_panic",
    ])
  ),
  ...moved(
    ["handler.ll", "main.h", "main.ll", "postgres-carrier.ll"],
    link([
      "std_postgres_carrier",
      "std_postgres_carrier_attach_panic",
      "std_postgres_carrier_batcher_panic",
      "std_postgres_carrier_connection_panic",
      "std_postgres_carrier_limits_panic",
      "std_postgres_carrier_next_panic",
      "std_postgres_carrier_open",
      "std_postgres_carrier_request_panic",
      "std_postgres_carrier_send_panic",
      "std_postgres_sslmode",
      "std_postgres_tls",
      "std_postgres_tls_roots_panic",
      "std_postgres_tls_unix_panic",
    ])
  ),
  ...moved(
    ["main.ll", "prefork.ll"],
    link([
      "net_prefork",
      "net_prefork_bad_config",
      "net_prefork_bad_listen",
      "net_prefork_channels",
      "net_prefork_checked",
      "net_prefork_no_restart",
      "net_prefork_pin",
      "net_prefork_pin_too_many",
      "net_prefork_try_supervise",
      "net_prefork_zero_backoff",
      "net_quic_prefork",
    ])
  ),
  ...moved(
    ["handler.ll", "main.h", "main.ll", "taken.ll"],
    link([
      "net_handler_overlong",
      "net_handler_refused",
      "net_handler_short",
      "net_handler_try_answers",
      "net_handler_unbegun",
    ])
  ),
  ...moved(
    ["handler.ll", "main.h", "main.ll", "prefork.ll", "server.ll", "static.ll"],
    link(["net_prefork_spread"])
  ),
  ...moved(
    ["handler.ll", "main.h", "main.ll", "prefork.ll", "server.ll", "static.ll"],
    ["bench/httparena/main.ts"]
  ),
  ...moved(["handler.ll", "main.h", "main.ll", "static.ll"], link(["net_static_started"])),
  ...moved(["handler.ll", "main.h", "main.ll", "static.ll"], ["examples/game-net-chat/main.ts"]),
  ...moved(["app.ll", "handler.ll", "main.h", "main.ll", "static.ll"], link(["net_http_app"])),
  ...moved(["app.ll", "handler.ll", "main.h", "main.ll", "static.ll"], ["examples/http-app/main.ts"]),
  ...moved(["prefork.ll"], link(["net_quic_worker"])),
  ...moved(["prefork.ll"], ["examples/prefork-server.ts"]),
  ...moved(["handler.ll", "main.h", "main.ll", "rig.ll"], link(["net_handler_lifo", "net_handler_shed"])),
  ...moved(
    ["client.ll", "handler.ll", "main.h", "main.ll", "rig.ll", "static.ll"],
    link(["net_static", "net_static_slow_reader"])
  ),
  ...moved(
    ["handler.ll", "main.h", "main.ll", "upstream.ll"],
    link(["net_upstream", "net_upstream_release"])
  ),
  ...moved(["http-app-carrier.ll", "prefork.ll"], ["bench/http-app-carrier.ts"]),
  ...moved(["handler.ll", "http1-server.h", "http1-server.ll", "prefork.ll"], ["bench/http1-server.ts"]),
  ...moved(["handler.ll", "pg-carrier.h", "pg-carrier.ll", "postgres-carrier.ll"], ["bench/pg-carrier.ts"]),
  ...moved(["handler.ll", "static.ll", "std-net-static.h", "std-net-static.ll"], ["bench/std-net-static.ts"]),
  ...moved(["prefork.ll", "server.ll"], ["bench/techempower/main.ts"]),
  ...moved(["handler.ll", "wp68-grow.h", "wp68-grow.ll"], ["bench/wp68-grow.ts"]),
  ...moved(["prefork-jobs.ll", "prefork.ll"], ["examples/prefork-jobs.ts"]),
  ...moved(
    ["bench_httparena_server.ll", "handler.ll", "main.h", "main.ll", "prefork.ll", "static.ll"],
    link(["httparena_entry"])
  ),
  ...moved(
    ["answers.ll", "client.ll", "handler.ll", "main.h", "main.ll", "rig.ll", "static.ll"],
    link(["net_static_memory_rounds"])
  ),
  ...moved(["db-server.ll", "handler.ll", "main.h", "postgres-carrier.ll"], link(["tfb_async_db"])),
  ...moved(["db-server.ll", "handler.ll", "main.h", "main.ll", "postgres-carrier.ll"], link(["tfb_db"])),
  ...moved(["bench_techempower_server.ll", "prefork.ll"], link(["tfb_entry"])),
  ...moved(["handler.ll", "main.h", "prefork.ll", "server.ll"], link(["web_frameworks_entry"])),
  ...moved(["handler.ll", "main.h", "main.ll"], link(["net_handler_hold"])),
  ...since("tests/link/net_handler_hold/main.ts"),
  onlyCandidate("tests/link/net_prefork_hold/main.ts", "NET_TCP_HOLD"),
  onlyCandidate("tests/link/net_tcp_hold/main.ts", "NET_TCP_HOLD"),
]
