// A C variadic is declared with `...args: CVarArg[]` (WP99 S7). An older compiler
// refuses a rest parameter on a `declare function`. A program is listed when it,
// or a helper it imports (`rssKib` for the memory tests), declares one.
const changelog = "a fixed-arity declaration of one refused"
const why =
  "the program declares a C variadic with `...args: CVarArg[]`: the reference refuses a rest parameter there, and the candidate compiles it"

const variadics = [
  "bench/http1-conn/main.ts",
  "bench/postgres/main.ts",
  "docs/cookbook/decl-ffi-variadic.ts",
  "tests/cases/ffi_errno.ts",
  "tests/cases/ffi_variadic.ts",
  "tests/cases/ffi_variadic_aarch64.ts",
  "tests/cases/ffi_variadic_apple.ts",
  "tests/cases/ffi_variadic_forms.ts",
  "tests/cases/ffi_variadic_wasm.ts",
  "tests/cases/ffi_variadic_windows.ts",
  "tests/link/net_grpc_buffer/main.ts",
  "tests/link/net_grpc_memory/main.ts",
  "tests/link/net_http_fetch_tls/main.ts",
  "tests/link/net_http_server_h2c_lazy_cost/main.ts",
  "tests/link/net_http_server_h2c_lazy_mixed/main.ts",
  "tests/link/net_http_server_h2c_lazy_refused/main.ts",
  "tests/link/net_http_server_h2c_lazy_reuse/main.ts",
  "tests/link/net_http_server_lazy_pool/main.ts",
  "tests/link/net_http_server_lazy_slots/main.ts",
  "tests/link/net_http_server_turn_bound/main.ts",
  "tests/link/net_serve_idle_record/main.ts",
  "tests/link/net_serve_many_bursts/main.ts",
  "tests/link/net_serve_rss_flat/main.ts",
  "tests/link/net_static_memory_rounds/main.ts",
  "tests/link/net_static_slow_reader/main.ts",
  "tests/link/std_postgres_async_reconnect/main.ts",
  "tests/link/std_postgres_batch_sizing/main.ts",
]

export const declared = variadics.map((program) => ({ program, file: "exit", changelog, why }))
