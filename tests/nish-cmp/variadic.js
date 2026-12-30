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

// The modules new in this change export functions that take a string, so their
// sidecars move where their siblings' do.
const sidecars = ["src/checker/variadic", "src/tools/c-import/format"].flatMap((module) =>
  ["d.ts", "mjs"].map((sidecar) => ({
    program: `${module}.ts`,
    file: `${module.slice(module.lastIndexOf("/") + 1)}.${sidecar}`,
    changelog: "page passes a string to a wasm export",
    why: "an export that takes a string is declared in the `.d.ts` and wrapped in the `.mjs`, where the reference lists it as a comment",
  }))
)

export const declared = [
  ...variadics.map((program) => ({ program, file: "exit", changelog, why })),
  ...sidecars,
  // `src/checker/variadic.ts` also imports these two modules, which moved earlier.
  {
    program: "src/checker/variadic.ts",
    file: "parallel.ll",
    changelog: "Keep an array grown through a helper's answer",
    why: "`isFreshValue` pushes to an array it may have been handed, so it opens no arena scope, and the numbering after its mark moves",
  },
  {
    program: "src/checker/variadic.ts",
    file: "json-format.ll",
    changelog: "refuse a host name whose last label is all digits in std/json-format",
    why: "`isHostname` in `nish/json-format` reads back over the digits at the end of the name and refuses a last label that is only digits",
  },
]
