/**
 * WP103 S2: `nish:async` exports `WaitOutcome`, which the reference does not
 * have, and the enum lives in a module of its own that a program naming it
 * holds, `std/async.ts`.
 */
const WAIT_OUTCOME = "Bounded waits answer a WaitOutcome, and std reads it"

export const declared = [
  {
    program: "tests/cases/async_wait_outcome.ts",
    file: "exit",
    changelog: WAIT_OUTCOME,
    why: "the case imports `WaitOutcome` from nish:async, which the reference does not export, so only the candidate compiles it",
  },
  {
    program: "tests/link/async_wait_poller_fail/main.ts",
    file: "exit",
    changelog: WAIT_OUTCOME,
    why: "the program imports `WaitOutcome` from nish:async, which the reference does not export, so only the candidate compiles it",
  },
  {
    program: "tests/link/async_outcome_condition/main.ts",
    file: "exit",
    changelog: WAIT_OUTCOME,
    why: "the program branches on a bounded wait's answer, which was a boolean and is now a `WaitOutcome` that NL2957 refuses as a condition, so only the reference compiles it",
  },
  {
    program: "tests/link/std_postgres_async_tls_panic/main.ts",
    file: "main.mjs",
    changelog: WAIT_OUTCOME,
    why: "nish/net/postgres-async names `WaitOutcome`, so the program holds one more module, std/async.ts, and the number in each later module's storage names goes up by one",
  },
  ...["gzip.ll", "main.ll", "main.mjs", "postgres-async.ll"].map((file) => ({
    program: "tests/link/std_postgres_async_handshake/main.ts",
    file,
    changelog: WAIT_OUTCOME,
    why: "nish/net/postgres-async names `WaitOutcome` and keeps a wait's answer as an i32, so its tasks' frames grow, and the program holds one more module, std/async.ts, which moves the number in each later module's storage names",
  })),
  {
    program: "tests/link/net_fetch_async_wake/main.ts",
    file: "exit",
    changelog: WAIT_OUTCOME,
    why: "the program imports `WaitOutcome` from nish:async, which the reference does not export, so only the candidate compiles it",
  },
  ...[
    "tests/link/crypto_pki_roots_keychain/main.ts",
    "tests/link/net_fetch_async_h2_pool/main.ts",
    "tests/link/net_http_fetch_tls12/main.ts",
    "tests/link/net_http_fetch_tls_client_cert/main.ts",
  ].map((program) => ({
    program,
    file: "fetch.ll",
    changelog: WAIT_OUTCOME,
    why: "nish/net/fetch keeps a wait's answer as an i32 where it kept a boolean and no longer reads the clock to tell a timeout, so its tasks' frames change and its value and metadata numbers move",
  })),
]
