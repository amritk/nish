// WP97 S2: `nish/net/dispatch` answers a request by the rules `nish/net/serve` already has, so serve.ts exports the
// helpers both modules call. Every program that reaches nish/net/serve writes serve.ll, and nothing else of it moves.
const changelog = "nish/net/dispatch, one request answered with no socket"

const SHARED =
  "the helpers std/net/dispatch.ts calls are exported, so they are no longer `internal`; the routing step and the content-type check are functions of their own, and the problem body is copied with `tryCopyBytes`; what the server answers is the same"

const PROGRAMS = [
  "bench/serve-plain/main.ts",
  "bench/wp68-grow.ts",
  "tests/link/net_serve/main.ts",
  "tests/link/net_serve_bad_limit/main.ts",
  "tests/link/net_serve_burst/main.ts",
  "tests/link/net_serve_deadline/main.ts",
  "tests/link/net_serve_deadline_default/main.ts",
  "tests/link/net_serve_hangup/main.ts",
  "tests/link/net_serve_head_drain/main.ts",
  "tests/link/net_serve_idle_record/main.ts",
  "tests/link/net_serve_lent_window/main.ts",
  "tests/link/net_serve_many_bursts/main.ts",
  "tests/link/net_serve_pg/main.ts",
  "tests/link/net_serve_pipelined_flat/main.ts",
  "tests/link/net_serve_raw/main.ts",
  "tests/link/net_serve_rss_flat/main.ts",
  "tests/link/net_serve_server_field/main.ts",
  "tests/link/net_serve_server_panic/main.ts",
  "tests/link/net_serve_shutdown/main.ts",
  "tests/link/net_serve_slot_reuse/main.ts",
  "tests/link/net_serve_slow_handlers/main.ts",
  "tests/link/net_serve_try/main.ts",
  "tests/link/tfb_async_db/main.ts",
  "tests/link/tfb_async_entry/main.ts",
  "tests/link/wp68_grow_net/main.ts",
]

export const declared = [
  {
    program: "tests/link/net_dispatch/main.ts",
    file: "exit",
    changelog,
    why: "a program new in this change, which imports nish/net/dispatch, a module the release does not have",
  },
  ...PROGRAMS.map((program) => ({ program, file: "serve.ll", changelog, why: SHARED })),
]
