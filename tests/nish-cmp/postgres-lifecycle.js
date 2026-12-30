// WP100 S4: `nish/net/postgres` keeps a connection's six states in one std/fsm
// Machine, and a caller of `new PgConnection` passes the machine in.
const changelog = "the postgres connection lifecycle on"

// These call `pgLifecycle`.
const calling = [
  "bench/pg-codec.ts",
  "bench/pg-decode/main.ts",
  "tests/link/std_postgres/main.ts",
  "tests/link/std_postgres_array_bindend_panic/main.ts",
  "tests/link/std_postgres_array_element_panic/main.ts",
  "tests/link/std_postgres_array_end_panic/main.ts",
  "tests/link/std_postgres_array_int_panic/main.ts",
  "tests/link/std_postgres_array_param_bytes_panic/main.ts",
  "tests/link/std_postgres_array_param_int_array_panic/main.ts",
  "tests/link/std_postgres_array_param_null_panic/main.ts",
  "tests/link/std_postgres_array_param_panic/main.ts",
  "tests/link/std_postgres_array_param_text_array_panic/main.ts",
  "tests/link/std_postgres_array_start_panic/main.ts",
  "tests/link/std_postgres_array_window_panic/main.ts",
  "tests/link/std_postgres_batch/main.ts",
  "tests/link/std_postgres_batch_clock/main.ts",
  "tests/link/std_postgres_batch_clock_take_due_panic/main.ts",
  "tests/link/std_postgres_batch_pending_panic/main.ts",
  "tests/link/std_postgres_batch_row_pending_panic/main.ts",
  "tests/link/std_postgres_batch_scale/main.ts",
  "tests/link/std_postgres_batch_sizing/main.ts",
  "tests/link/std_postgres_batch_unsorted/main.ts",
  "tests/link/std_postgres_binary_array_element_panic/main.ts",
  "tests/link/std_postgres_binary_array_int_none_panic/main.ts",
  "tests/link/std_postgres_binary_array_int_panic/main.ts",
  "tests/link/std_postgres_binary_array_null_none_panic/main.ts",
  "tests/link/std_postgres_binary_array_oid_panic/main.ts",
  "tests/link/std_postgres_binary_array_start_panic/main.ts",
  "tests/link/std_postgres_binary_array_text_element_panic/main.ts",
  "tests/link/std_postgres_binary_int4_range_panic/main.ts",
  "tests/link/std_postgres_binary_window_count_panic/main.ts",
  "tests/link/std_postgres_binary_window_panic/main.ts",
  "tests/link/std_postgres_binary_window_start_panic/main.ts",
  "tests/link/std_postgres_caps/main.ts",
  "tests/link/std_postgres_config_panic/main.ts",
  "tests/link/std_postgres_decimal/main.ts",
  "tests/link/std_postgres_int_array_range_panic/main.ts",
  "tests/link/std_postgres_lifecycle/main.ts",
  "tests/link/std_postgres_nonce_panic/main.ts",
  "tests/link/std_postgres_nul_panic/main.ts",
  "tests/link/std_postgres_receive_panic/main.ts",
  "tests/link/std_postgres_replay/main.ts",
  "tests/link/std_postgres_tls_connection_panic/main.ts",
  "tests/link/std_postgres_user_panic/main.ts",
]

// These reach the connection through a pool, whose constructor did not change.
const pooled = [
  "bench/httparena/main.ts",
  "bench/pg-batch-clock.ts",
  "bench/pg-carrier.ts",
  "bench/postgres/main.ts",
  "tests/link/httparena_entry/main.ts",
  "tests/link/net_prefork_spread/main.ts",
  "tests/link/net_serve_pg/main.ts",
  "tests/link/std_postgres_async/main.ts",
  "tests/link/std_postgres_async_cancel/main.ts",
  "tests/link/std_postgres_async_caps_panic/main.ts",
  "tests/link/std_postgres_async_depth_panic/main.ts",
  "tests/link/std_postgres_async_double_release_panic/main.ts",
  "tests/link/std_postgres_async_flat/main.ts",
  "tests/link/std_postgres_async_handshake/main.ts",
  "tests/link/std_postgres_async_pipeline/main.ts",
  "tests/link/std_postgres_async_reconnect/main.ts",
  "tests/link/std_postgres_async_release_closed_panic/main.ts",
  "tests/link/std_postgres_async_release_panic/main.ts",
  "tests/link/std_postgres_async_seat_statement_panic/main.ts",
  "tests/link/std_postgres_async_seat_ticket_panic/main.ts",
  "tests/link/std_postgres_async_size_panic/main.ts",
  "tests/link/std_postgres_async_tls_panic/main.ts",
  "tests/link/std_postgres_batch_add_int_panic/main.ts",
  "tests/link/std_postgres_batch_add_text_panic/main.ts",
  "tests/link/std_postgres_batch_add_text_window_panic/main.ts",
  "tests/link/std_postgres_batch_clock_config_panic/main.ts",
  "tests/link/std_postgres_batch_clock_started_panic/main.ts",
  "tests/link/std_postgres_batch_clock_turns_panic/main.ts",
  "tests/link/std_postgres_batch_config_cap_panic/main.ts",
  "tests/link/std_postgres_batch_config_empty_panic/main.ts",
  "tests/link/std_postgres_batch_config_key_panic/main.ts",
  "tests/link/std_postgres_batch_config_name_empty_panic/main.ts",
  "tests/link/std_postgres_batch_config_name_nul_panic/main.ts",
  "tests/link/std_postgres_batch_config_query_panic/main.ts",
  "tests/link/std_postgres_batch_config_queue_bytes_panic/main.ts",
  "tests/link/std_postgres_batch_config_queue_size_panic/main.ts",
  "tests/link/std_postgres_batch_config_requests_panic/main.ts",
  "tests/link/std_postgres_batch_config_runs_panic/main.ts",
  "tests/link/std_postgres_batch_config_select_nul_panic/main.ts",
  "tests/link/std_postgres_batch_run_negative_panic/main.ts",
  "tests/link/std_postgres_batch_run_range_panic/main.ts",
  "tests/link/std_postgres_carrier/main.ts",
  "tests/link/std_postgres_carrier_attach_panic/main.ts",
  "tests/link/std_postgres_carrier_batcher_panic/main.ts",
  "tests/link/std_postgres_carrier_connection_panic/main.ts",
  "tests/link/std_postgres_carrier_limits_panic/main.ts",
  "tests/link/std_postgres_carrier_next_panic/main.ts",
  "tests/link/std_postgres_carrier_open/main.ts",
  "tests/link/std_postgres_carrier_request_panic/main.ts",
  "tests/link/std_postgres_carrier_send_panic/main.ts",
  "tests/link/std_postgres_cause/main.ts",
  "tests/link/std_postgres_pool/main.ts",
  "tests/link/std_postgres_pool_connect_dispose_panic/main.ts",
  "tests/link/std_postgres_pool_connect_panic/main.ts",
  "tests/link/std_postgres_pool_connect_range_panic/main.ts",
  "tests/link/std_postgres_pool_connection_panic/main.ts",
  "tests/link/std_postgres_pool_connection_range_panic/main.ts",
  "tests/link/std_postgres_pool_inflight_panic/main.ts",
  "tests/link/std_postgres_pool_next_panic/main.ts",
  "tests/link/std_postgres_pool_queue_panic/main.ts",
  "tests/link/std_postgres_pool_size_panic/main.ts",
  "tests/link/std_postgres_sslmode/main.ts",
  "tests/link/std_postgres_tls/main.ts",
  "tests/link/std_postgres_tls_pool_panic/main.ts",
  "tests/link/std_postgres_tls_roots_panic/main.ts",
  "tests/link/std_postgres_tls_unix_panic/main.ts",
  "tests/link/std_postgres_unix_target/main.ts",
  "tests/link/tfb_async_db/main.ts",
  "tests/link/tfb_db/main.ts",
]

const rows = (programs, file, why) => programs.map((program) => ({ program, file, changelog, why }))

const machineTypes =
  "the program's interface and pool type name the `Machine` the pool holds, and the storage globals of the modules after nish/fsm are renumbered"

const machineLayout =
  "the header lays out the `Machine` and `FsmRule` structs and the `lifecycle` fields that hold one, and writes `PgState`, `PgEvent` and `PgEffect` as `int32_t` typedefs"

export const declared = [
  ...rows(
    calling,
    "exit",
    "the program calls `pgLifecycle`, which the seed's nish/net/postgres does not export, so only the candidate compiles it"
  ),
  ...rows(
    pooled,
    "fsm.ll",
    "nish/net/postgres steps its connection through nish/fsm, which the seed's does not import, so only the candidate writes that module"
  ),
  ...["gzip.ll", "main.h", "main.ll", "main.mjs", "postgres-async.ll"].flatMap((file) =>
    rows(["tests/link/std_postgres_async_handshake/main.ts"], file, machineTypes)
  ),
  ...rows(
    ["tests/link/std_postgres_async_reconnect/main.ts", "tests/link/std_postgres_async_tls_panic/main.ts"],
    "main.mjs",
    machineTypes
  ),
  ...rows(["tests/link/std_postgres_sslmode/main.ts"], "main.h", machineTypes),
  ...rows(
    ["bench/postgres/main.ts", "tests/link/std_postgres_async_reconnect/main.ts"],
    "main.h",
    machineLayout
  ),
]
