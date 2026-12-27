// A `PgAsyncPool` reconnect gives back what it allocates (WP34 S28). Three new
// programs, compared against the older std/ the reference ships.
const CHANGELOG = "PgAsyncPool reconnect gives back what it allocates"

const rows = (program, why, files) =>
  files.map((file) => ({
    program: `tests/link/${program}/main.ts`,
    file,
    changelog: CHANGELOG,
    why,
  }))

export const declared = [
  // Compared only under `--no-sidecars`: a default run refuses its sidecars.
  ...rows(
    "std_postgres_async_reconnect",
    "a new probe (the resident set stays flat across reconnects); the reference ships the older std/, whose async pool, PostgreSQL, handler and TLS modules differ from this tree's",
    ["handler.ll", "main.ll", "postgres-async.ll", "tls.ll"]
  ),
  ...rows(
    "std_postgres_async_handshake",
    "the program calls `PgScramScratch`, which is new in this release, so the seed's nish/net/postgres does not export it and refuses the program",
    ["exit"]
  ),
  ...rows(
    "std_postgres_async_tls_panic",
    "a new probe (the pool refuses TLS); the reference ships the older std/, whose async pool, handler and TLS modules differ from this tree's, which moves the order and attribute groups of the crypto modules' `wipe` instances and the header's exports",
    [
      "handler.ll",
      "hmac.ll",
      "main.h",
      "main.ll",
      "mlkem.ll",
      "postgres-async.ll",
      "rsa-sign.ll",
      "scram.ll",
      "tls.ll",
    ]
  ),
]
