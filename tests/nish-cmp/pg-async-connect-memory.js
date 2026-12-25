// A `PgAsyncPool` reconnect gives back what it allocates (WP34 S28). Compared
// only under `--no-sidecars`: a default run refuses this program's sidecars.
export const declared = ["handler.ll", "main.ll", "postgres-async.ll", "tls.ll"].map((file) => ({
  program: "tests/link/std_postgres_async_reconnect/main.ts",
  file,
  changelog: "PgAsyncPool reconnect gives back what it allocates",
  why: "a new probe (the resident set stays flat across reconnects); the reference ships the older std/, whose async pool, PostgreSQL, handler and TLS modules differ from this tree's",
}))
