// The array methods `reduce` and `find`, and the six templates behind them in
// std/array.ts.
const changelog = "Array `reduce` with a start value and `find`"

/** Programs the reference refuses, since it has neither method. */
const NEW_PROGRAMS = [
  "tests/cases/arr_find.ts",
  "tests/cases/arr_find_callback_writes.ts",
  "tests/cases/arr_find_in_loop.ts",
  "tests/cases/arr_find_inline.ts",
  "tests/cases/arr_find_inline_calls.ts",
  "tests/cases/arr_find_inline_types.ts",
  "tests/cases/arr_find_reduce_generic.ts",
  "tests/cases/arr_find_reduce_lent.ts",
  "tests/cases/arr_find_widths.ts",
  "tests/cases/arr_reduce.ts",
  "tests/cases/arr_reduce_f64.ts",
  "tests/cases/arr_reduce_functions.ts",
  "tests/cases/arr_reduce_generic.ts",
  "tests/cases/arr_reduce_resize.ts",
  "tests/cases/port_rec_slot_store_find.ts",
  "tests/link/arr_find_mask/main.ts",
]

/** Programs that link std/crypto/mldsa.ts, whose private function is named `reduce`, beside std/array.ts. */
const SHARES_REDUCE = [
  ["tests/link/crypto_jwt/main.ts", "mldsa.ll"],
  ["tests/link/crypto_jwt_f64/main.ts", "mldsa.ll"],
  ["tests/link/crypto_jwt_refusals/main.ts", "mldsa.ll"],
  ["tests/link/net_fetch_async_h2_pool_flat/main.ts", "mldsa.ll"],
  ["tests/link/net_grpc_memory/main.ts", "mldsa.ll"],
  ["tests/link/net_grpc_window/main.ts", "mldsa.ll"],
  ["tests/link/net_handler_lifo/main.ts", "mldsa.ll"],
  ["tests/link/net_handler_shed/main.ts", "mldsa.ll"],
  ["tests/link/net_static_memory_rounds/main.ts", "mldsa.ll"],
  ["tests/link/net_tls_client_tcp/main.ts", "std_crypto_mldsa.ll"],
  ["tests/link/std_postgres_async_handshake/main.ts", "mldsa.ll"],
  ["tests/link/std_postgres_sslmode/main.ts", "mldsa.ll"],
]

/** Programs with a `.find(...)` call on a class of their own, which now loads std/array.ts as `.map(...)` does. */
const LOADS_ARRAY_MODULE = {
  "tests/link/net_http2_end_stream/main.ts": ["main.mjs"],
  "tests/link/net_http2_end_stream_h2c/main.ts": ["main.mjs"],
  "tests/link/net_http3_file_date/main.ts": ["main.mjs"],
  "tests/link/net_http3_file_date_f64/main.ts": ["main.mjs"],
  "tests/link/net_relay_no_poll/main.ts": ["main.mjs"],
  "tests/cases/ui_app_measure/main.ts": ["dirty.ll", "layout.ll", "node.ll"],
  "tests/cases/ui_app_present/main.ts": ["dirty.ll", "layout.ll", "node.ll"],
  "tests/cases/ui_paint_list/main.ts": ["dirty.ll", "layout.ll", "node.ll", "signals.ll"],
  "tests/cases/ui_text_tree/main.ts": ["spell.ll"],
}

export const declared = [
  ...NEW_PROGRAMS.map((program) => ({
    program,
    file: "exit",
    changelog,
    why: "a case new in this change: it calls `reduce` or `find` on an array, which the reference refuses",
  })),
  ...SHARES_REDUCE.map(([program, file]) => ({
    program,
    file,
    changelog,
    why: "std/array.ts gains a template named `reduce`, so the private `reduce` of std/crypto/mldsa.ts takes a symbol qualified by its module; its body is the same",
  })),
  ...Object.entries(LOADS_ARRAY_MODULE).flatMap(([program, files]) =>
    files.map((file) => ({
      program,
      file,
      changelog,
      why: "a `.find(...)` call on a class now loads std/array.ts, as a `.map(...)` call does, so every module after it is numbered one higher in the names that carry a module's number; nothing else moves",
    }))
  ),
]
