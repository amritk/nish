---
name: "WP109 — first place in every measured HttpArena profile"
overview: "Nish leads 1 of the 21 HttpArena profiles measured on main and ties for first in 6 more. Profiling found two shared causes behind most of the rest. Fix those, then the costs that are specific to a profile, measure all 21 again, and bring any that cannot reach first to the owner as a decision."
priority: 380
stages:
  - id: s1-harness
    title: "WP109 S1 — measure a local build on the placement harness"
    goal: "The placement harness can build the entry from a compiler and std/ on this machine, so a std/ change is measured on the board's own load before a release ships it"
    verification: "node tests/run.js httparena passes and its count grows by the new checks, whose names carry httparena; a smoke run of baseline-h2c with the local option writes to its own results directory and names the commit it built; node bench/httparena/placement/report.mjs --check exits 0; npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs"
    status: pending
    todos:
      - id: s1-local
        content: "Add a local-build option to bench/httparena/placement/run.mjs and setup.sh that puts a given build/nish with its std/ into the nish image in place of the installed release — see WP109 S1"
        status: pending
      - id: s1-separate
        content: "Write local-build rows to a results directory of their own, stamped with the commit, and make report.mjs refuse to mix them with released rows — see WP109 S1"
        status: pending
      - id: s1-duration
        content: "Record the duration each profile really ran, since async and async-db say 5s and ran 10s (#3716) — see WP109 S1"
        status: pending
      - id: s1-container
        content: "Name the load-generator container and stop it when a profile times out (#3716) — see WP109 S1"
        status: pending
      - id: s1-check
        content: "Add a tests/run.js check that runs report.mjs --check on the committed results (#3716) — see WP109 S1"
        status: pending
  - id: s2-listeners
    title: "WP109 S2 — spread connections over every worker"
    goal: "Every worker of the HttpArena entry gets a share of the connections, and the library default does not change"
    verification: "for f in prefork httparena_entry; do node tests/run.js $f || exit 1; done passes with a case where pin is on, steering is off and every worker accepts; the same case fails with the change reverted; the PR carries interleaved baseline-h2c, json-h2c, baseline and echo-ws-limited rounds with the A-vs-A band; npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs"
    status: pending
    todos:
      - id: s2-option
        content: "Add a way to pin workers without CPU steering to std/net/prefork.ts, default unchanged — see WP109 S2"
        status: pending
      - id: s2-entry
        content: "Use it in bench/httparena/server.ts for both processes, since 8080 is steered as well, and correct bench/httparena/meta.json — see WP109 S2"
        status: pending
      - id: s2-test
        content: "Add a tests/link case with a client on one CPU that fails if a worker is left idle — see WP109 S2"
        status: pending
      - id: s2-docs
        content: "Correct the steering text in docs/wp71-httparena.md, bench/httparena/README.md and docs/http-one-handler.md, and the guide page if it names pin — see WP109 S2"
        status: pending
      - id: s2-regress
        content: "Measure baseline and echo-ws-limited again, where the prototype read 0.97 and 0.95 — see WP109 S2"
        status: pending
  - id: s3-flush
    title: "WP109 S3 — send once per turn, not once per response"
    goal: "HTTP/2, gRPC and WebSocket answers made in one turn of the server leave in as few writes as fit, with no answer held past the turn"
    verification: "for f in net_http_server net_websocket net_grpc net_http2 httparena_entry; do node tests/run.js $f || exit 1; done passes, including new cases for a full output buffer, a parked request, a close with output pending and a lone answer that must leave in the same turn; each new case fails with its branch reverted; the PR carries interleaved rounds for the five profiles below and for baseline, latency-1m and echo-ws; npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs"
    status: pending
    todos:
      - id: s3-dirty
        content: "Mark a connection dirty in nudge, sendFrame and received, and flush each dirty connection once at the start of the next wait turn in std/net/http-server.ts — see WP109 S3"
        status: pending
      - id: s3-full
        content: "Settle at once when the output buffer is more than half full, so H2_AGAIN and H1_AGAIN still make progress — see WP109 S3"
        status: pending
      - id: s3-poll
        content: "Skip pollModify when the interest set has not changed — see WP109 S3"
        status: pending
      - id: s3-tests
        content: "Add tests/link cases for the full buffer, the parked request, the pending close and the lone answer — see WP109 S3"
        status: pending
      - id: s3-count
        content: "Add a check that counts writes for a burst of requests on one connection and fails on one write per response — see WP109 S3"
        status: pending
      - id: s3-record
        content: "Update docs/security/http-server.md for the new hold on output and its bound — see WP109 S3"
        status: pending
  - id: s4-h2-headers
    title: "WP109 S4 — cheaper HTTP/2, gRPC and WebSocket messages"
    goal: "The time spent on headers, clock reads and frame handling per message falls enough to close what S3 leaves on baseline-h2, unary-grpc-tls and echo-ws-pipeline"
    verification: "for f in net_hpack net_qpack net_http2 net_grpc net_http_server net_websocket; do node tests/run.js $f || exit 1; done passes; bench/std-net-http2-frame.ts and the instruction rows do not rise without a recorded raise; the PR carries a before and after profile and interleaved rounds for the three profiles; npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs"
    status: pending
    todos:
      - id: s4-profile
        content: "Profile the three profiles on S3's merged code and write the shares into the PR before changing anything — see WP109 S4"
        status: pending
      - id: s4-end
        content: "Put END_STREAM on the last DATA frame, where an empty DATA frame carries it now — see WP109 S4"
        status: pending
      - id: s4-headers
        content: "Cut the cost of encoding a response header block that repeats on a connection — see WP109 S4"
        status: pending
      - id: s4-huffman
        content: "Speed up Huffman decode and encode in std/net/hpack.ts, keeping every malformed-input refusal — see WP109 S4"
        status: pending
      - id: s4-clock
        content: "Read the clock once per turn where the callers can share it — see WP109 S4"
        status: pending
      - id: s4-read
        content: "Drop the extra read per request on a cleartext connection when the first read was short — see WP109 S4"
        status: pending
      - id: s4-frames
        content: "Reduce the per-frame cost of the WebSocket read path — see WP109 S4"
        status: pending
  - id: s5-static
    title: "WP109 S5 — static files without path work on every request"
    goal: "A cached static file is served with less file-system work per request, and a symlink that leaves the root is still refused"
    verification: "for f in net_static httparena_entry; do node tests/run.js $f || exit 1; done passes with a case that swaps a served file for a symlink out of the root and is refused, and a case that changes a file and sees the new bytes; system calls for 5,000 static-h2 requests are in the PR before and after; interleaved static-h2 rounds; npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs"
    status: pending
    todos:
      - id: s5-path
        content: "Resolve a path with fewer system calls in std/net/static.ts while the escape check still covers every open — see WP109 S5"
        status: pending
      - id: s5-memset
        content: "Find what clears memory on this path (9% of the profile) and stop clearing bytes that are about to be overwritten, if no secret passes through them — see WP109 S5"
        status: pending
      - id: s5-bench
        content: "Add a bench that serves a cached file through std/net/static.ts, with its row in bench/instructions.json — see WP109 S5"
        status: pending
      - id: s5-tests
        content: "Add the symlink-swap and changed-file cases — see WP109 S5"
        status: pending
      - id: s5-record
        content: "Update docs/security/static.md with how the check holds — see WP109 S5"
        status: pending
  - id: s6-h3
    title: "WP109 S6 — HTTP/3 send path and files"
    goal: "HTTP/3 builds a packet without scanning every stream, and a small cached file is not reopened for each request"
    verification: "for f in net_quic net_qpack net_http3 net_static; do node tests/run.js $f || exit 1; done passes with a case where many idle streams are open and one sends; system calls for 3,000 static-h3 requests are in the PR before and after; interleaved baseline-h3 and static-h3 rounds; npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs"
    status: pending
    todos:
      - id: s6-ready
        content: "Replace the scan of stream slots in putNextChunk of std/net/quic-stream.ts with a list of streams that have something to send, keeping its fairness — see WP109 S6"
        status: pending
      - id: s6-file
        content: "Serve a cached body on the HTTP/3 file path in std/net/http3-server.ts — see WP109 S6"
        status: pending
      - id: s6-idle
        content: "Find why baseline-h3 uses 146% of a CPU where the leader uses 182%, and fix it if the cause is in std/net — see WP109 S6"
        status: pending
      - id: s6-bench
        content: "Add a bench that builds packets with many idle streams, with its row in bench/instructions.json — see WP109 S6"
        status: pending
      - id: s6-size
        content: "Reduce the 36 bytes a response takes where the leader takes 12 — see WP109 S6"
        status: pending
      - id: s6-record
        content: "Update docs/security/quic.md and http3.md where a bound moved — see WP109 S6"
        status: pending
  - id: s7-json
    title: "WP109 S7 — a faster JSON writer"
    goal: "JsonWriter writes the same bytes in less time"
    verification: "for f in std_json json_f64 json; do node tests/run.js $f || exit 1; done passes with byte-identical output; bench/std-json-typed.ts and bench/wp68-json-escape.ts improve past their A-vs-A band; interleaved json-tls and json-comp rounds; npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs"
    status: pending
    todos:
      - id: s7-string
        content: "Speed up strings that need no escape in std/json.ts — see WP109 S7"
        status: pending
      - id: s7-key
        content: "Write a key and its punctuation in one step where the key is known — see WP109 S7"
        status: pending
      - id: s7-int
        content: "Speed up small integer output — see WP109 S7"
        status: pending
      - id: s7-lines
        content: "Move the line numbers docs/security/json.md quotes — see WP109 S7"
        status: pending
  - id: s8-gzip
    title: "WP109 S8 — smaller gzip bodies at the present speed"
    goal: "json-comp bodies come close to the leader's size without losing the rate"
    verification: "for f in std_compress std_gzip std_http_compress httparena_entry; do node tests/run.js $f || exit 1; done passes and every body round-trips through gzip -t and Node's zlib; bench/std-compress-gzip.ts and bench/http-compress rows are in the PR; interleaved json-comp rounds with body sizes; npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs"
    status: pending
    todos:
      - id: s8-dynamic
        content: "Add a one-shot dynamic-Huffman path for small bodies to std/compress/deflate.ts that falls back to the fixed code when that is smaller — see WP109 S8"
        status: pending
      - id: s8-pick
        content: "Let std/net/http-compress.ts choose it, and set the entry to it in bench/httparena/server.ts — see WP109 S8"
        status: pending
      - id: s8-budget
        content: "Report time per body and size against the targets of #3226, and say if it settles that issue — see WP109 S8"
        status: pending
      - id: s8-record
        content: "Update docs/security/compress.md and the guide pages that name the encoders — see WP109 S8"
        status: pending
  - id: s9-rsa
    title: "WP109 S9 — faster RSA signing"
    goal: "An RSA-2048 signature costs a fraction of what it does now, still constant-time, checked and wiped"
    verification: "for f in crypto_rsa_sign net_tls_rsa_server secret ct_asm; do node tests/run.js $f || exit 1; done passes, wasm32 included; the constant-time checks cover the new code; bench/crypto handshake rows and interleaved 8gbit and json-tls rounds with p50 and p99 are in the PR; npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs"
    status: pending
    todos:
      - id: s9-confirm
        content: "Confirm that signing causes the 8gbit p99 by timing the slow requests against the handshakes, before changing code — see WP109 S9"
        status: pending
      - id: s9-limbs
        content: "Use 64-bit limbs with mulHigh in rsaSignMontMul in std/crypto/rsa-sign.ts, and a separate squaring if it pays — see WP109 S9"
        status: pending
      - id: s9-keep
        content: "Keep the fixed window, the constant-time final subtraction, the check of the signature before release and every wipe — see WP109 S9"
        status: pending
      - id: s9-copy
        content: "Move the copy of the changed functions in tests/cases/ct_asm_rsa.ts with them, since tests/run.js requires the two to match — see WP109 S9"
        status: pending
      - id: s9-wasm
        content: "Keep wasm32 correct, where mulHigh is not one instruction, and measure that it is not slower — see WP109 S9"
        status: pending
      - id: s9-record
        content: "Update docs/security/crypto-rsa.md and ct-verification.md — see WP109 S9"
        status: pending
  - id: s10-aes
    title: "WP109 S10 — wider AES-GCM on CPUs that have it"
    goal: "TLS and QUIC records use the wide AES instructions where the CPU has them, chosen at run time, with no change elsewhere"
    verification: "for f in crypto_aes net_tls_record budget c-symbols ct_asm; do node tests/run.js $f || exit 1; done passes with the wide path off, and with it on where the CPU has the instructions, a CPU without them counting as a named skip; bench/crypto aead rows and interleaved static-h2, static-h3 and json-tls rounds are in the PR; npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs"
    status: pending
    todos:
      - id: s10-first
        content: "Measure how much of static-h2 is still AES after S5, and stop with a report if a faster cipher cannot move the profile past its band — see WP109 S10"
        status: pending
      - id: s10-kernel
        content: "Add VAES and VPCLMULQDQ kernels with a CPUID check beside the present ones in runtime/runtime-aes.c, and list each in tests/ct-asm-runtime.js — see WP109 S10"
        status: pending
      - id: s10-budget
        content: "Keep the .text growth inside the limit decided below, and stop with the figures if it does not fit — see WP109 S10"
        status: pending
      - id: s10-record
        content: "Update docs/security/crypto-aead.md, the constant-time checks and docs/wp7-runtime.md — see WP109 S10"
        status: pending
  - id: s11-unexplained
    title: "WP109 S11 — the gaps nobody has explained, and the ties"
    goal: "connections-1m, echo-ws-limited and the tied HTTP/1.1 and WebSocket profiles have a measured cause for the distance to the leader, and a fix where one exists"
    verification: "for f in httparena_entry net_http_server; do node tests/run.js $f || exit 1; done passes; the PR states a measured cause for the memory and the p99 of connections-1m and for the rate of echo-ws-limited and limited-conn, each with the command that shows it; interleaved rounds of all eight profiles; npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs"
    status: pending
    todos:
      - id: s11-memory
        content: "Break down the 763 MiB that eight workers hold before any load, and allocate on first use what need not exist at start — see WP109 S11"
        status: pending
      - id: s11-tail
        content: "Find the cause of the 1.7 to 2.1 ms p99 on connections-1m, where the leader has 0.32 ms — see WP109 S11"
        status: pending
      - id: s11-short
        content: "Profile accept and close on echo-ws-limited and limited-conn, which both reconnect after a set number of requests — see WP109 S11"
        status: pending
      - id: s11-tied
        content: "Profile baseline, echo-ws, async and the two latency profiles beside the leader, and take what the profile supports, so a tie becomes a lead where it can — see WP109 S11"
        status: pending
      - id: s11-fix
        content: "Fix what the profiles show inside the owned files, or report it as a decision — see WP109 S11"
        status: pending
  - id: s12-remeasure
    title: "WP109 S12 — measure everything again"
    goal: "All 21 profiles are measured against the same competitors in one place, and every profile that is not first says so with its cause"
    verification: "bench/httparena/placement holds local-build results for all 21 profiles, 5 interleaved rounds each with the A-vs-A side; node bench/httparena/placement/report.mjs --check exits 0; node tests/run.js httparena passes; npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs"
    status: pending
    todos:
      - id: s12-run
        content: "Run both groups with S1's local option, one profile at a time on an idle machine, with every competitor of the first run — see WP109 S12"
        status: pending
      - id: s12-write
        content: "Write the before and after for all 21 profiles in docs/wp109-httparena-first.md and register it in docs/README.md — see WP109 S12"
        status: pending
      - id: s12-decide
        content: "File one decision for each profile that is still not first, with its measured cause, the options and their cost — see WP109 S12"
        status: pending
---

# WP109 — first place in every measured HttpArena profile

## Context

The owner asked on [#3603](https://github.com/amritk/nish/issues/3603) to close the gaps for first place in every profile. The starting figures are committed under [`bench/httparena/placement/results/`](../../bench/httparena/placement/results) (PRs #3713 and #3688), and PR #3749 placed them in `docs/BENCHMARKS.md`: 21 profiles, 5 rounds, a 4-CPU container. A peer is ahead by more than the band on 12. Four cannot be ranked, because their band covers every peer. The peers' order there matches the published board fully on 4 profiles, so first place on this machine is weak evidence of first place on the board.

| Profile | Nish / best | Main cause | Stages | Reach first? |
| --- | ---: | --- | --- | --- |
| `async-db` | first | | | holds |
| `baseline`, `limited-conn`, `latency-1m`, `latency-10k`, `echo-ws`, `async` | 0.88 to 0.97, tied | inside the band | S11 | tied now, a clear lead not known |
| `baseline-h2c` | 0.34 | idle workers, a write per response | S2, S3 | likely |
| `json-h2c` | 0.47 | the same | S2, S3, S7 | likely |
| `unary-grpc` | 0.42 | a write per response, header cost | S3, S4 | likely |
| `baseline-h2` | 0.27 | a write per response, header cost | S3, S4 | uncertain |
| `unary-grpc-tls` | 0.34 | the same | S3, S4 | close |
| `echo-ws-pipeline` | 0.09 | a write per message | S3, S4 | close |
| `json-comp` | 0.63 | body size | S7, S8 | uncertain |
| `json-tls` | 0.70 | JSON writing, probably signing | S7, S9, S10 | uncertain |
| `static-h2` | 0.70 | path resolution, AES-GCM | S5, S10 | uncertain |
| `static-h3` | 0.65 | stream scan, file reopened | S5, S6, S10 | uncertain |
| `baseline-h3` | 0.72 | not known | S6 | unknown |
| `8gbit` | 0.71 | probably RSA signing | S9 | likely if confirmed |
| `connections-1m` | 0.69 | start-up memory, tail not known | S11 | unknown |
| `echo-ws-limited` | 0.80 | not known | S11 | unknown |

First in all 21 is the goal, not a promise.

### Decided: A (owner, 2026-12-22)

What counts as first? **A (chosen):** no peer is ahead by more than the band, and the band is 25% or less. A wider band is measured again and never counted. **B:** Nish has the highest median, whatever the band. **C:** Nish is ahead of every peer by more than the band, which a 4-CPU container may never show.

## Approach

The two shared causes come first, because the h2c and gRPC figures cannot be trusted while workers sit idle. Every stage measures its profile before it changes code, and stops with a report when the profile does not support the fix.

**Rules for every stage.** Interleaved rounds of both sides, at least 5, with medians, spread, the A-vs-A band and the CPU model, rerunnable from `main` ([`.claude/evidence.md`](../evidence.md#measurements)). No safety check is removed and no default is weakened to win a number. A fix that needs either, a new dependency or a much larger binary goes to the owner as a decision with the figures.

**Order.** S1, S2 and S3 can start at once. S3 → S4 → S11 → S12. S2 → S8 → S11. S5 → S6. #3663 → S9 → S10, with S5 before S10. S7 is free. S12 is last. Each stage reruns its own measurement if S1 has not merged yet, with a paired local build.

**Shared (append-only):** `tests/run.js`, `tests/nish-cmp.js`, `docs/security/README.md`, `docs/README.md`, `docs/BENCHMARKS.md`, `bench/instructions.json`, `tests/runtime-budgets.js`, `docs/wp48-layout-survey.txt`, `docs/wp68-shared-libraries.md`, `docs/h3-multicore.md`. Beyond appending, a stage may move a `file:LINE:COL` pin, a count or a budget in them that its own change moved, and S2 corrects the steering text of `docs/h3-multicore.md`.

**Generated, regenerated by any stage:** `tests/self/goldens/checked/**`, `tests/differential/goldens/**`, `docs/reference/**`, `scalar.config.json`, `docs/IR_COOKBOOK.md`, `examples/break-web/help.ts`, `docs/site/break/**`, `demos/manifest.json`, `tests/link/*/expected.panics`, `tests/link/*/expected.caps.json`.

**Open PRs this waits on.** #3647 rewrites loops in `prefork.ts`, `http-server.ts`, `http3-server.ts`, `websocket.ts` and the entry, and conflicts with `main` today. S2, S3, S4, S6, S8 and S11 can be developed without it; whichever is ready first merges and the other takes `main`. S9 and S10 cannot start before #3663, which also conflicts today. If it has not merged by the run's deadline, both are reported as not done.

**Pins.** Before editing a `std/` file, a stage lists in its PR the pins it moves: `file:LINE:COL` quotes, `DECLARED` entries in `tests/nish-cmp.js` and rows of `bench/instructions.json`. A speed claim names the bench that calls the changed function.

**Test filters.** `node tests/run.js` reads one filter only, so each filter is its own run.

**Shared numbering.** Finding ids in `docs/security/` are taken at merge time; a stage that collides takes the next number.

## WP109 S1 — measure a local build on the placement harness

**Owns:** `bench/httparena/placement/{run,board,lock,report,check}.mjs`, `bench/httparena/placement/setup.sh`, `bench/httparena/placement/host-nish4.sh`, `bench/httparena/placement/httparena.patch`, `bench/httparena/placement/fixtures/**`, `bench/httparena/nish.dockerfile`

The image installs Nish 0.74.0, so today no `std/` change can show on the board's load until a release ships. The entry's own source is already copied from the tree. PR #3749 already corrected the band calculation. What makes a round slow is still open in #3716.

## WP109 S2 — spread connections over every worker

**Owns:** `std/net/prefork.ts`, `bench/httparena/server.ts`, `bench/httparena/meta.json`, `bench/httparena/README.md`, `docs/wp71-httparena.md`, `docs/http-one-handler.md`, `docs/guide/using-nish/async-server.md`, `tests/link/net_prefork_pin/**`, `tests/link/net_prefork_spread/**`

**Cause, confirmed (#3716).** Both processes steer the connections of their first port (8080 and 8082) to the worker with the number of the CPU that received them, so `unary-grpc` and the HTTP/1.1 profiles are affected as well as h2c. With 256 connections and 4 workers, counts such as `[128, 0, 0, 128]` were seen. Unsteered, each worker holds 53 to 73 and the rate rises from about 167,000 to 279,000 requests a second (1.67x). The board's load generator runs on CPUs 32-63 and 96-127 and the server on the others, so steering should gain no locality there either; that is reasoned from the board's pinning, not measured.

## WP109 S3 — send once per turn, not once per response

**Owns:** `std/net/http-server.ts`, `std/net/http2.ts`, `docs/security/http-server.md`, `docs/security/http2.md`, `docs/wp49-async-server.md`, `docs/guide/using-nish/http-server.md`, `tests/link/net_http_server_flush*/**`, `tests/link/net_websocket_batch*/**`

**Cause, confirmed.** Every response is written and re-armed on its own. A prototype of this stage took 20,000 h2c requests from 60,008 writes and 60,238 poll changes to 208 and 14. Together with S2, on a 2.10 GHz 4-CPU container (3 rounds of 3 s, medians, no failed requests):

| Profile | Before | A-vs-A again | S2 + S3 | Needed to pass the leader |
| --- | ---: | ---: | ---: | ---: |
| `baseline-h2c` | 82,290 | 171,098 | 541,233 (3.2x to 6.6x) | 2.9x |
| `json-h2c` | 93,724 | 54,094 | 206,175 (2.2x to 3.8x) | 2.1x |
| `unary-grpc` | 63,200 | 64,768 | 362,600 (5.7x) | 2.4x |
| `baseline-h2` | 139,488 | 145,100 | 403,200 (2.9x) | 3.7x |
| `unary-grpc-tls` | 107,667 | 101,260 | 284,967 (2.6x) | 2.9x |
| `echo-ws-pipeline` | 431,690 | 422,310 | 3,920,000 (9.1x) | 10.8x |

The last column divides the committed medians, taken on a 2.30 GHz machine, so the two columns are only comparable as ratios. Deferring without a fullness rule failed 625 of 20,000 `json-h2c` requests in an early prototype, which is why s3-full has its own case.

## WP109 S4 — cheaper HTTP/2, gRPC and WebSocket messages

**Owns:** `std/net/http-server.ts`, `std/net/http2.ts`, `std/net/http2-frame.ts`, `std/net/http2-cleartext.ts`, `std/net/hpack.ts`, `std/net/http-fields.ts`, `std/net/websocket.ts`, `std/net/grpc.ts`, `docs/security/http2.md`, `docs/security/http2-cleartext.md`, `docs/security/grpc.md`, `docs/security/http-server.md`, `tests/link/net_hpack_repeat*/**`, `tests/link/net_http2_end_stream*/**`

**Starts after:** S3 merges.

With S2 and S3 in place the profile of `baseline-h2` is flat: header coding takes about 20% to 25%, clock reads about 5%, query and header lookup about 7%. gRPC over TLS looks the same. **The expected gain is not known.** The prototype still needs about 1.3x on `baseline-h2`, 1.1x on `unary-grpc-tls` and 1.2x on `echo-ws-pipeline`.

## WP109 S5 — static files without path work on every request

**Owns:** `std/net/static.ts`, `docs/security/static.md`, `docs/guide/using-nish/static-files.md`, `bench/std-net-static.*`, `tests/link/net_static/**`, `tests/link/net_static_*/**`

**Cause, measured.** Each request makes 5 `readlink` calls, all from resolving the real path, to check that the file is still under the root. On `static-h2` the kernel takes 56% of the time, AES-GCM about 32% and clearing memory 9%. The gap to the leader is 1.42x. S3 does not help here (1.03x, noise). If the clearing happens in a module this stage does not own, the stage reports the site and the lead extends the list.

### Decided: A (owner, 2026-12-22)

May the escape check trust an answer from an earlier request for a short time? **A (chosen):** no, every open stays covered, even if `static-h2` then stays second. **B:** yes, for a time the caller sets, off by default.

## WP109 S6 — HTTP/3 send path and files

**Owns:** `std/net/quic-stream.ts`, `std/net/quic.ts`, `std/net/quic-listener.ts`, `std/net/http3.ts`, `std/net/http3-server.ts`, `std/net/qpack.ts`, `docs/security/quic.md`, `docs/security/http3.md`, `bench/std-net-quic-streams.*`, `tests/link/net_quic_stream/**`, `tests/link/net_quic_stream_ready*/**`, `tests/link/net_http3_file*/**`

**Merges after:** S5, whose cache the file path uses.

**Cause, measured for files.** `buildPayloadInto` takes 22% of `static-h3`, most of it the scan over stream slots, and each request resolves, opens, stats and closes the file again. The gaps are 1.54x on `static-h3` and 1.38x on `baseline-h3`. For `baseline-h3` the profile is spread out and the low CPU use has **no known cause yet**.

## WP109 S7 — a faster JSON writer

**Owns:** `std/json.ts`, `docs/security/json.md`, `tests/link/std_json_writer/**`, `tests/link/std_json_writer_*/**`

JSON writing is about 30% of `json-tls` and 26% of `json-comp`. Halving it would give roughly 1.15x, which is an estimate. The gap on `json-tls` is 1.43x, so this stage needs S9's help and possibly S10's to close it.

## WP109 S8 — smaller gzip bodies at the present speed

**Owns:** `std/compress/deflate.ts`, `std/compress/gzip.ts`, `std/net/http-compress.ts`, `bench/httparena/server.ts`, `docs/security/compress.md`, `tests/link/std_gzip_*/**`, `tests/link/std_http_compress*/**`, `tests/link/std_compress*/**`

**Merges after:** S2, which edits the entry.

The board scores rate times (smallest body / our body) squared. The committed run has 1,972 bytes a response for Nish and 1,359 for the smallest. Moving the entry to the dynamic-Huffman encoder that already exists does not help, measured on this container with S2 and S3 in (3 rounds of 4 s, all bodies valid):

| Encoder | Bytes, 25 + 40 + 50 items | Rate | Score against today |
| --- | ---: | ---: | ---: |
| fixed Huffman, today | 5,355 | 79,400 | 1.00 |
| level 1 | 4,125 | 49,540 | 1.05 |
| level 4 | 3,811 | 41,040 | 1.02 |
| level 6 | 3,736 | 31,770 | 0.82 |

So the fix has to be a faster dynamic path. At level 1's size and today's rate the score would be about 1.7x; the gap is 1.59x. Brotli was a no-go in #2531 and is not reopened here.

## WP109 S9 — faster RSA signing

**Owns:** `std/crypto/rsa-sign.ts`, `docs/security/crypto-rsa.md`, `docs/security/ct-verification.md`, `tests/ct-asm.js`, `tests/ct-timing.js`, `tests/cases/ct_asm_rsa.*`, `tests/link/crypto_rsa_sign/**`, `tests/link/crypto_rsa_sign_*/**`, `tests/link/net_tls_rsa_server/**`

**Starts after:** PR #3663 merges, which edits this file.

**Leading suspect, not proven.** During handshakes `rsaSignMontMul` takes 77% of the time. A handshake takes 6.3 ms at the median, where OpenSSL signs in 0.395 ms on the same machine. The `8gbit` p99 is 6.7 ms against 0.55 to 4.1 ms for the others, and its tail shrinks when the run is longer, as a start-up cost would. If s9-confirm says otherwise, the stage stops and reports.

## WP109 S10 — wider AES-GCM on CPUs that have it

**Owns:** `runtime/runtime-aes.c`, `std/crypto/aes.ts`, `docs/security/crypto-aead.md`, `docs/security/ct-verification.md`, `docs/wp7-runtime.md`, `tests/ct-asm.js`, `tests/ct-asm-runtime.js`, `tests/cases/ct_asm_aes.*`, `tests/link/crypto_aes/**`, `tests/link/crypto_aes_*/**`

**Starts after:** PR #3663 and S5 merge. **Merges after:** S9, because both edit `tests/ct-asm.js` and `ct-verification.md`.

### Decided: A (owner, 2026-12-22)

How far may `runtime-aes.c` grow? Its ceiling is 2,816 bytes of `.text`. **A (chosen):** up to 4,224 bytes, half as much again. **B:** no growth, so the stage is dropped. **C:** whatever the kernels need, reported in the PR.

AES-GCM is about 32% of `static-h2`, 11% of `static-h3` and 8% of `json-tls`. Twice the speed would give about 1.19x, 1.06x and 1.04x, which is arithmetic from those shares and not a measurement.

## WP109 S11 — the gaps nobody has explained, and the ties

**Owns:** `std/net/http-server.ts`, `std/net/http1-server.ts`, `std/net/prefork.ts`, `bench/httparena/server.ts`, `bench/httparena/held-rss.sh`, `docs/security/http-server.md`, `tests/link/net_http_server_lazy*/**`

**Starts after:** S2, S4 and S8 merge, because they own the same files.

`connections-1m` holds 785 MiB with 16,000 connections, but the same server holds 763 MiB with 128, so nearly all of it is start-up memory and about 1.5 KiB is per connection. What it consists of has not been measured. The tail has **no known cause**; the profile is plain text, so RSA is ruled out. The causes may lie outside the owned files (TLS, QUIC, WebSocket or database start-up); the lead then extends the list before the fix. `echo-ws-limited` (0.80) did not move with S2 or S3.

## WP109 S12 — measure everything again

**Owns:** `bench/httparena/placement/results/local/**`, `docs/wp109-httparena-first.md`

**Starts after:** every other stage has merged or been given up.

The same competitors run again beside Nish, because the CPU of a cloud container changes from one to the next and old rates cannot be compared. The two latency profiles, `async` and `async-db` are included to show that nothing got slower.

## Out of scope

- Building the placement table (#3605) and entering HttpArena (#2030). Nobody contacts the HttpArena project.
- Brotli (#2034, no-go in #2531), io_uring for the entry (lost in WP71 S3), and memory per held TLS session (#2973).
- The band calculation in `render.mjs`, which PR #3749 corrected.
- Publishing a release. The committed results of the released version are rerun after one ships.

## Verification

```bash
npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs
node tests/run.js httparena
node bench/httparena/placement/report.mjs --check
```
