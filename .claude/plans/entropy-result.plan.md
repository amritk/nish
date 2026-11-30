---
name: getRandomValues returns a Result
overview: crypto.getRandomValues exits the process when the entropy source fails or a request is over 65,536 bytes, which leaves 22 io-exit sites in std that no caller can handle. Give every std caller a failure route first, then make the builtin return Result<u8[], i32> (the filled array, or a positive errno), remove crypto.tryGetRandomValues, and move every caller, test and doc to the new shape.
priority: -9
stages:
  - id: routes-tls-clients
    title: Give the TLS, x509, DNS and fetch callers a failure route
    goal: Every getRandomValues call in std/crypto/x509-random.ts, std/net/tls/ticket.ts, std/net/tls.ts, std/net/tls-tcp.ts, std/net/dns.ts and std/net/fetch.ts fails through its caller's own error route instead of exiting
    verification: node tests/run.js os_ && node tests/run.js std-panics && node tests/run.js x509 && node tests/run.js net_tls && node tests/run.js net_interop && node tests/run.js dns && node tests/run.js fetch && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check && node scripts/security-scope.mjs && node tests/self/goldens.js && node tests/nish-cmp.js
    todos:
      - id: tc-helper
        content: Factor the getrandom-refusing seccomp helper in the tests/run.js os section into a reusable runner for std programs — see Give the TLS, x509, DNS and fetch callers a failure route
        status: pending
      - id: tc-x509
        content: Make x509DrawP256Key and x509DrawSerial return null on a failed draw and move their callers — see Give the TLS, x509, DNS and fetch callers a failure route
        status: pending
      - id: tc-ticket
        content: Make tlsTicketKeyDraw answer null and tlsTicketSeal refuse on a failed draw, and move their callers — see Give the TLS, x509, DNS and fetch callers a failure route
        status: pending
      - id: tc-tls
        content: Route TlsServerConn.writeTicket and the TlsTcpClient constructor draws to their existing refusal states — see Give the TLS, x509, DNS and fetch callers a failure route
        status: pending
      - id: tc-dns-fetch
        content: Route DnsClient.nextOutgoing and httpClientTlsStart draws to their callers' error returns — see Give the TLS, x509, DNS and fetch callers a failure route
        status: pending
      - id: tc-tests-records
        content: Add a check per new error path under the refusing helper, regenerate tests/std-panics.json and the line pins, and update the crypto-x509, tls, dns and fetch records — see Give the TLS, x509, DNS and fetch callers a failure route
        status: pending
  - id: routes-servers-postgres
    title: Give the HTTP server, Postgres, example and bench callers a failure route
    goal: Every getRandomValues call in std/net/http-server.ts, std/net/postgres-async.ts, std/net/postgres-carrier.ts, examples/relay and bench fails through its caller's own error route instead of exiting, and std has no io-exit site left
    after: [routes-tls-clients]
    verification: node tests/run.js os_ && node tests/run.js std-panics && node tests/run.js net_http_server && node tests/run.js net_http2 && node tests/run.js postgres && node tests/run.js relay && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check && node scripts/security-scope.mjs && node tests/self/goldens.js && node tests/nish-cmp.js && node bench/run.mjs --instructions --check
    todos:
      - id: sp-http-server
        content: Route the acceptHttp1Tls and acceptHttp2 draws to a refused connection that turnWith closes — see Give the HTTP server, Postgres, example and bench callers a failure route
        status: pending
      - id: sp-postgres
        content: Route the pgAsyncConnect, connectAndFlush and pgCarrierTlsStart draws to their connect-failure states — see Give the HTTP server, Postgres, example and bench callers a failure route
        status: pending
      - id: sp-examples-bench
        content: Route examples/relay identity and random draws and the bench/postgres and bench/httparena draws — see Give the HTTP server, Postgres, example and bench callers a failure route
        status: pending
      - id: sp-tests-records
        content: Add a check per new std error path under the refusing helper, regenerate tests/std-panics.json to zero io-exit, and update the http-server and postgres records — see Give the HTTP server, Postgres, example and bench callers a failure route
        status: pending
  - id: builtin-result
    title: Make crypto.getRandomValues return a Result and remove the twin
    goal: crypto.getRandomValues(bytes) fills bytes and returns Ok(bytes), the same array, or Err with a positive errno, crypto.tryGetRandomValues no longer exists, a discarded result is refused, and every caller, test and doc uses the new shape
    after: [routes-servers-postgres]
    verification: node tests/run.js os_ && node tests/run.js random && node tests/run.js entropy && node tests/run.js std-panics && node tests/run.js x509 && node tests/run.js net_ && node tests/run.js postgres && node tests/run.js relay && node tests/run.js c-symbols && node tests/run.js budget && WASI_SYSROOT=/usr node tests/run.js wasi && node tests/run.js performance && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check && node scripts/security-scope.mjs && node tests/self/goldens.js && NISH=build/nish bash docs/cookbook/regen.sh --check && node tests/nish-cmp.js && node tests/nish-cmp.js --no-sidecars && node bench/run.mjs --instructions --check
    todos:
      - id: br-preflight
        content: Build src/ with the seed against a std that calls the new shape, as the bootstrap job does, before any other change — see Make crypto.getRandomValues return a Result and remove the twin
        status: pending
      - id: br-runtime
        content: Replace nish_random_fill and nish_random_try_fill with one runtime call that answers 0 or a positive errno, in runtime/nish.h, runtime/runtime-host.c, runtime/nish.mjs and runtime/core/host.mjs — see Make crypto.getRandomValues return a Result and remove the twin
        status: pending
      - id: br-checker
        content: Type crypto.getRandomValues as Result<u8[], i32> returning its argument in src/builtins.ts, drop its statement-position rule and the twin, and drop its io-exit kind in src/panics.ts — see Make crypto.getRandomValues return a Result and remove the twin
        status: pending
      - id: br-emit
        content: Emit the Result from the runtime status in src/emit-builtins.ts and the --emit-ts path in src/emit-ts-records.ts — see Make crypto.getRandomValues return a Result and remove the twin
        status: pending
      - id: br-callers
        content: Rewrite every tryGetRandomValues call and every remaining getRandomValues statement in std, examples, bench and tests to the Result shape — see Make crypto.getRandomValues return a Result and remove the twin
        status: pending
      - id: br-tests
        content: Move the os_random cases and refusals to the Result shape, add a discarded-result negative, and update deny_panics_entropy, nish-cmp DECLARED entries, wordings and runtime budgets — see Make crypto.getRandomValues return a Result and remove the twin
        status: pending
      - id: br-docs
        content: Rewrite runtime/nish.d.ts, docs/LANGUAGE.md, the guide, docs/AI.md, the cookbook and every security record that names the exit or the twin, and regenerate docs/reference — see Make crypto.getRandomValues return a Result and remove the twin
        status: pending
---
## Context

`crypto.getRandomValues(bytes)` fills `bytes` from the OS entropy source and **exits the process with status 1** when the source fails or `bytes.length` is over 65,536. Because of that, std has 22 `io-exit` panic sites ([`tests/std-panics.json`](../../tests/std-panics.json)), all of them this builtin. A closed-world or `--deny-panics` program that reaches TLS, DNS, fetch, the HTTP server or Postgres cannot prove it does not exit. #2463 added `crypto.tryGetRandomValues(bytes): boolean` as an answering twin. The owner has since ruled (on #2549 and #2513): *"lets get rid of tryGetRandomValues and ensure getRandomValues and anything else that can error returns a result"*.

No builtin returns a `Result` yet. The parts already exist:

- the type is `ctx.table.resultOf(ok, err, R_UNKNOWN)` in [`src/types.ts`](../../src/types.ts);
- the layout is `resultLayout` in [`src/result.ts`](../../src/result.ts);
- the emit is `allocateResult` in [`src/emit-result.ts`](../../src/emit-result.ts);
- `Ok`/`Err` for `--emit-ts` are in [`runtime/core/result.mjs`](../../runtime/core/result.mjs);
- must-use (`rejectDiscardedResult`) already refuses a discarded `Result`.

This plan takes over WP88's (#2214) entropy item and unblocks #2528 criterion 6.

## Approach

- **Routes first, flip last.** Stages 1 and 2 give each std caller a real failure route, using today's `tryGetRandomValues` boolean. That builtin ships in the seed, so these stages break no freeze. Stage 3 then flips the builtin and rewrites the boolean tests mechanically (`if (!crypto.tryGetRandomValues(b))` becomes `if (crypto.getRandomValues(b).isErr())`). This keeps the per-module design work in small reviewable PRs, and the flip PR becomes mostly mechanical.
- **The stages run in sequence.** All three stages edit `tests/run.js`, which is not generated. They also all regenerate `tests/std-panics.json` and the goldens, which are generated. Stage 1 builds the reusable refusing-helper runner that stage 2 uses. The workers could build stage 2 in parallel and rebase it, but the merge order is fixed.
- **The flip is one atomic stage, and the freeze allows it.** `src/` never calls the builtin; only comments and the checker name it. When the seed builds `src/`, it compiles the `nish/*` imports against the seed's own std (`stdModulePath` roots at the binary's directory), so `nish/release` → `std/net/fetch.ts` keeps the old shape there. The relative imports (`../std/cli`, `input`, `raster`, `synth`) reach no entropy call. Stage 3's pre-flight is a seed build of `src/` with the flipped std (the `bootstrap` job's command), run before anything else in the stage.
- **No weaker fallback.** A failed draw never falls back to a time-seeded or zero value. Every route refuses the operation: no connection, no ticket, no key.
- **The shape is `Result<u8[], i32>`.** `Ok` holds the array the caller passed, filled in place, as Web Crypto's `getRandomValues` returns its argument, so `const k = crypto.getRandomValues(new Array<u8>(32)).orReturn()` works and no copy is made (the stage shows the IR). `Err` holds a positive errno: the one `getrandom` gave for a source failure, `22` (EINVAL) for a request over 65,536 bytes. This follows the errno convention the file builtins use and `ShmError.code`. A repo-wide error type is a separate plan of the owner's; when it lands it may replace the `i32`.
- **wasm32 stays refused.** The builtin is refused on wasm32 today, so [`web/wasi.mjs`](../../web/wasi.mjs) only changes where its comments name the twin or the exit.

## Give the TLS, x509, DNS and fetch callers a failure route

Owns: `std/crypto/x509-random.ts`, `std/crypto/x509.ts`, `std/net/tls/ticket.ts`, `std/net/tls.ts`, `std/net/tls-tcp.ts`, `std/net/dns.ts`, `std/net/fetch.ts`, `tests/link/crypto_x509_random/**`, `tests/link/crypto_x509_random_wasm/**`, `tests/link/net_tls_ticket/**`, `tests/link/net_tls_resume/**`, `tests/link/net_interop_server/**`, `tests/link/std_dns_caps/**`, every `tests/link/*` golden that pins a line of an owned file, `tests/run.js`, `tests/std-panics.json`, `tests/self/goldens/checked/**`, `docs/reference/**`, `scalar.config.json`, `docs/security/crypto-x509.md`, `docs/security/tls.md`, `docs/security/dns.md`, `docs/security/fetch.md`, `docs/security/README.md`, `tests/nish-cmp.js`, `bench/instructions.json`

| Site | Route |
|---|---|
| `x509DrawP256Key` (exported, `Secret<u8[]>`) | returns `Secret<u8[]> \| null` |
| `x509DrawSerial` (exported) | returns `u8[] \| null`; `x509MintSelfSignedDrawn` already returns null |
| `tlsTicketKeyDraw` (exported) | returns null; move its callers in `tests/link` |
| `tlsTicketSeal` | returns 0, its existing refusal |
| `TlsServerConn.writeTicket` | returns false and sends no ticket |
| `TlsTcpClient` constructor | sets the existing `connectError` state |
| `DnsClient.nextOutgoing` (private) | answers an error that each public method returns as its existing failure |
| `httpClientTlsStart` | `fault.fail(HTTP_E_*)`, the same code as other TLS-start failures |

`tests/run.js`: factor the `no-getrandom` helper in the `os` section into one function. It builds a program, runs it under the helper, and skips where the kernel takes no seccomp filter. Each route above gets a check that runs a small program under the helper and reads its exit status and its own stdout. Each check must fail when its route is removed (CLAUDE.md, "A new error path lands with the check that provokes it"). Regenerate `tests/std-panics.json`, the `std/<file>.ts:LINE:COL` pins and `expected.panics`. Add a record row in each security record, citing its check.

## Give the HTTP server, Postgres, example and bench callers a failure route

Owns: `std/net/http-server.ts`, `std/net/postgres-async.ts`, `std/net/postgres-carrier.ts`, `examples/relay/**`, `bench/postgres/**`, `bench/httparena/db.ts`, `tests/postgres/live/live.ts`, every `tests/link/*` golden that pins a line of an owned file, `tests/run.js`, `tests/std-panics.json`, `tests/self/goldens/checked/**`, `docs/reference/**`, `docs/security/http-server.md`, `docs/security/postgres.md`, `docs/security/README.md`, `tests/nish-cmp.js`, `bench/instructions.json`

| Site | Route |
|---|---|
| `acceptHttp1Tls`, `acceptHttp2` (private, void) | mark the connection refused; `turnWith` closes it |
| `pgAsyncConnect` loop | `continue` to the next address, then the existing connect error |
| `connectAndFlush` | returns false |
| `pgCarrierTlsStart` | `serviceTls` sets `slot.error` |
| `examples/relay/identity.ts` `relayMintIdentity` | returns null with `id.error` set |
| `examples/relay/main.ts` `random(n)` | returns `u8[] \| null`; callers stop |
| bench draws | fail the run with a message |

Each check uses stage 1's runner. Once this stage lands, `tests/std-panics.json` has no `io-exit` entries left.

## Make crypto.getRandomValues return a Result and remove the twin

Owns: `runtime/**`, `src/**`, `std/**`, `examples/**`, `bench/**`, `web/wasi.mjs`, `tests/**`, `docs/**`, `scalar.config.json`

- **Runtime.** Replace the void `nish_random_fill` and the bool `nish_random_try_fill` with one function that answers 0, a source-failure code, or an over-limit code. Remove `nish_entropy_fail` if nothing else calls it. Update [`tests/runtime-budgets.js`](../../tests/runtime-budgets.js) and the [`docs/wp7-runtime.md`](../../docs/wp7-runtime.md) row with the measurement, plus `tests/runtime/shim-exports.txt`, `runtime/nish.mjs` and `runtime/core/host.mjs` / `host.d.ts`.
- **Checker.** `crypto.getRandomValues(u8[])` is typed `Result<u8[], i32>`, its `Ok` the argument itself (an alias, not a copy). Remove `requireStatementPosition` for it, so must-use refuses a bare call statement. Remove `tryGetRandomValues`: a call to it gets the unknown-member refusal, which names `getRandomValues` (`cryptoRefusal`, `checkCrypto`, `SUPPORTED_BUILTINS`). In `src/panics.ts`, drop the `PANIC_IO_EXIT` kind and the `ioExitAdvice` branch that names the twin. Update `src/capabilities.ts` (`CAP_ENTROPY` stays), `src/attributes.ts`, `src/emit-util.ts`, `src/codes.ts`, `src/context.ts` and `src/parallel.ts` comments.
- **Emit.** Call the runtime and branch on its status into `allocateResult` (export `construct` if needed): `Ok` carries the argument's pointer, `Err` the errno. `--emit-ts` returns `Ok(undefined)` or `Err(...)` through `runtime/core/result.mjs`.
- **Callers.** This is a mechanical rewrite of every `tryGetRandomValues` test from stages 1 and 2, plus every remaining `crypto.getRandomValues(...)` statement in `tests/cases`, `tests/link`, `tests/postgres` and `docs/cookbook`. It also rewrites every doc comment in std that says the builtin exits.
- **Tests.**
  - `os_random`, `os_random_limit` and `os_random_try` merge into the Result shape, with the same fills and an `Err` at 65,537. The refusing-helper check expects `Err` with the errno (`1`, EPERM) and exit 0.
  - The `reject_os_random_*` pairs keep their arity and type refusals.
  - Add a negative for a discarded result (`crypto.getRandomValues(b);`) that pins the must-use code.
  - `panics_io_exit` moves to another exiting builtin, or is dropped.
  - `deny_panics_entropy` now compiles under `--deny-panics`; `deny_panics_entropy_try` merges into it.
  - Add the `file: "exit"` and IR `DECLARED` entries to `tests/nish-cmp.js`, including `tryRandom` and `S8B_ENTROPY`, and `tests/differential/asan.js`, `tests/wordings/nl2402` and `nl2403`.
- **Docs.**
  - `runtime/nish.d.ts`: the twin goes, and `getRandomValues` gets `@returns`.
  - `docs/LANGUAGE.md`, `docs/guide/using-nish/standard-library.md`, `password-hashing.md` and `docs/AI.md`.
  - Cookbook: remove `builtin-host-entropy-try.ts`, and update `builtin-host-facts.ts` and `builtin-random.ts`. Then regenerate `docs/IR_COOKBOOK.md` and `docs/reference/`.
  - Every security record listed in the research that names the exit or the twin: runtime, runtime-browser, supply-chain, crypto-x509, dns, http3, http1-codec, postgres, tls, webtransport, quic and sandbox.
  - Grep `docs/wp*.md`, `docs/MASTER_PLAN.md` and `tests/**` comments for the old rule's wording.
- **Pre-flight**, first thing: `bash scripts/fetch-seed.sh --force`, then the seed build of `src/` with the flipped std, as the `bootstrap` job runs it.

## Decisions

- **Shape and E**: `Result<u8[], i32>` returning the same array, with a positive errno (owner, at sign-off). A standard error type is the owner's separate plan.
- **std/crypto/base64url.ts's 7 size panics** fire on input ≥ 2^31 bytes, a bound on the caller's own data that WP83 #2146 owns: out of scope.

## Out of scope

- **Other builtins that exit, which are not crypto.** `readFileSync`, `writeFileSync` and `appendFileSync` (io-exit), a full `nish:region`, `nish:async` stack exhaustion, `scopeWithStack`, and the startup entropy that seeds `Map`. These follow the same owner rule; file them as one follow-up issue at close-out.
- Out-of-memory, by policy.
- A wasm32 entropy builtin.
- Downstream repos: vector's four calls move when it takes the release.

## Tests

The new checks are listed per stage above. Mirror the existing `os_random_try` checks in the `os` section of [`tests/run.js`](../../tests/run.js), and the `deny_panics_entropy*` link cases.

## Verification

Each stage's `verification` line, then CI's nine `test` shards, `lint`, `examples`, `bootstrap`, `nish-cmp` and `ci-gate`, green on the PR head.

## Acceptance criteria

1. `crypto.getRandomValues(bytes)` returns `Ok` holding the same array after filling up to 65,536 bytes, and returns `Err(22)` for 65,537. Shown by a native round trip with expected stdout.
2. With `getrandom` refused by seccomp, `crypto.getRandomValues` returns `Err` and the program exits 0. Shown by a `tests/run.js` check that reads exit status and stdout.
3. `crypto.tryGetRandomValues` is refused by the checker, and no file in the repo calls it.
4. A bare `crypto.getRandomValues(b);` statement is refused with the must-use code. Shown by a `tests/cases` negative.
5. `tests/std-panics.json` lists no `io-exit` entry, and no std module exits on a failed draw.
6. Every std caller that drew entropy refuses its operation on a failed draw. Shown by one check per route under the refusing helper.
7. A program that reaches TLS, DNS, fetch, the HTTP server or Postgres compiles under `--deny-panics` with no entropy advice (`deny_panics_entropy`).
8. `runtime/nish.d.ts`, `docs/LANGUAGE.md`, the guide, `docs/AI.md` and the cookbook describe the Result shape and do not name the twin or the exit.
9. The `bootstrap` job is green: the seed still builds `src/`.
