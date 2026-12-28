import path from "node:path"

// The compiler's and std/'s closed families of `i32` constants became numeric
// enums, so a header that lays out a struct holding one names the enum's typedef.
const changelog = "numeric enums for closed families of kind constants"

/** Each program's own header, named after it. */
const headers = (programs, why) =>
  programs.map((program) => ({ program, file: `${path.basename(program, ".ts")}.h`, changelog, why }))

const modules = (file, programs, why) => programs.map((program) => ({ program, file, changelog, why }))

const enumFields = ["src/driver/link-inputs.ts", "src/driver/manifest.ts"]

const temporalPrograms = [
  "tests/link/std_temporal_deny_panics/main.ts",
  "tests/link/temporal_global_own_class/main.ts",
]

// Their headers lay out a std/net or nish/net/postgres struct that holds one of the enums.
const netPrograms = [
  "bench/http1-conn/main.ts",
  "bench/postgres/main.ts",
  "tests/link/crypto_pki_roots_keychain/main.ts",
  "tests/link/net_buffer_pool_misgiven/main.ts",
  "tests/link/net_buffer_pool_spent/main.ts",
  "tests/link/net_fetch_async_h2_pool/main.ts",
  "tests/link/net_grpc_memory/main.ts",
  "tests/link/net_http_fetch_tls12/main.ts",
  "tests/link/net_http_fetch_tls_client_cert/main.ts",
  "tests/link/net_http_server_block_edges/main.ts",
  "tests/link/net_http_server_h2c_lazy_cost/main.ts",
  "tests/link/net_http_server_h2c_lazy_mixed/main.ts",
  "tests/link/net_http_server_h2c_lazy_refused/main.ts",
  "tests/link/net_http_server_h2c_lazy_reuse/main.ts",
  "tests/link/net_http_server_lazy_pool/main.ts",
  "tests/link/net_http_server_lazy_slots/main.ts",
  "tests/link/net_http_server_refused/main.ts",
  "tests/link/net_http_server_trailers_unsent/main.ts",
  "tests/link/net_http_server_turn_bound/main.ts",
  "tests/link/net_serve_many_bursts/main.ts",
  "tests/link/net_serve_rss_flat/main.ts",
  "tests/link/net_static_memory_rounds/main.ts",
  "tests/link/net_static_slow_reader/main.ts",
  "tests/link/std_postgres_async_reconnect/main.ts",
  "tests/link/wp68_hex/main.ts",
]

export const declared = [
  ...headers(
    enumFields,
    "a struct field that became an enum is written as the enum's `int32_t` typedef, where the release wrote `void *` or skipped the struct"
  ),
  ...modules(
    "temporal.ll",
    temporalPrograms,
    "nish/temporal's modes are an enum, so a Result that holds one is a type of its own and the metadata behind it is renumbered"
  ),
  ...modules(
    "main.h",
    temporalPrograms,
    "the header writes nish/temporal's mode enums as `int32_t` typedefs, where the release had constants or skipped the struct"
  ),
  ...headers(
    netPrograms,
    "the header writes std/net's and nish/net/postgres's state and kind enums as `int32_t` typedefs, and spells the struct fields that hold one with them, where the release wrote `int32_t`"
  ),
  {
    program: "bench/std-net-static.ts",
    file: "exit",
    changelog,
    why: "the program sums an enum field through `enumOrdinal`, which the release refuses as an unknown function",
  },
]
