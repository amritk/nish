# examples-strict: run report

**Asked:** make every program under `examples/` compile under the no-panic default, so that none of them needs `--allow-panics`.

**Outcome:**
- 15 of 18 example files that passed `--allow-panics` now build without it.
- merge-patch keeps its opt-out by design.
- term-probe keeps its opt-out by an owner decision (#2208).
- relay and http-get-json still opt out. Their stages were escalated at the deadline.
- The tracking issue, #2385, stays open as the handoff.

## What merged

16 PRs merged into `main`.

| stage | PR | what it did |
| --- | --- | --- |
| S1 prover: module storage | #2391 | Index sites into module storage are proved. Closes #2316. |
| S2 prover: caller contracts | #2407 | A caller's proof discharges a constructor or contract panic. Closes #2296. |
| S2b | #2459 | Caller-contract pins and the NL2457 wording. |
| S3 small examples | #2393 | add, multi, arrays, node-addon and size-report. add and multi return a `Result` across C, N-API and wasm. |
| S4 term | #2390 | The `std/term.ts` sites. |
| S4b term pixels | #2400 | term-io, term-rate and base64. Framebuffer gets a `Result` factory and resize, added beside the old API. |
| S5 wasm-arena | #2404 | wasm-arena builds strict. |
| S6 break-web | #2424 | break-web, its raster and random code, and its site. |
| S7 http | #2460 | http-app builds strict, through fetch, url, bytes, compress, sha256, hmac and buffer-pool. |
| S7e entropy | #2463 | Adds `crypto.tryGetRandomValues`, a fallible twin of `crypto.getRandomValues`, with its runtime and security records. |
| S7b crypto/TLS | #2489 | aes, hkdf, sha256/512, hmac, TLS schedule/record and the http1 client. The old panicking forms are kept, with handled `try` twins beside them. |
| S8 relay std | #2396 | The HTTP/3, QPACK, WebSocket and WebTransport sites. Merged by the owner. |
| S8r, S8r2 | #2457, #2461 | Round-1 fixes from #2396, and the nish-cmp `DECLARED` entries. |
| S8b relay handoff | #2464 | http3-server, hpack and webtransport. Their entropy goes through the twin. |
| S8c relay std rest | #2490 | QUIC, HTTP/3, P-256 and the http1 server. Merged by the owner before round 2, so its B1 fix did not land. |

## Acceptance (static pass on main at 28328193)

| # | criterion | verdict |
| --- | --- | --- |
| A1 | Every example except merge-patch builds strict | **Not met, escalated.** relay (S9) and http-get-json (S7c) still opt out. term-probe opts out by owner decision. |
| A2 | Only merge-patch's lines name the flag, and an allowlist enforces it | **Not met, escalated.** The S10 guard was not built. |
| A3 | No `ALLOW_PANICS` example build in `tests/run.js`, and a guard against adding one back | **Not met, escalated.** `tests/run.js:2685` still builds term-probe that way (owner decision). The S10 guard was not built. |
| A4 | Example outputs unchanged, apart from add/square's `Result` and the pinned traps | **Partial.** No expected-output file under `examples/` changed, and CI's `examples` job is green on main. The golden diffs and trap exit codes were not re-read in this pass. |
| A5 | No instructions count rose; std-panics fell or held per module | **Partial.** One raise, gzip, is declared in `raises` (#2460). Its row now sits below its base. std-panics fell from 1049 to 577 in total, but rose in five modules: hpack, http2, qpack, http3-frame and http-server (new `window` sites). Recorded in #2497. |
| A6 | #2316 and #2296 closed | **Met.** |

There was no dynamic `/qa` pass. The deadline stopped the spawn, and the examples have no browser surface. CI's `examples` smoke job on main is the run's only exercise of the binaries.

Two CI jobs never run on pull requests, so they were never exercised: `runner` (tags and `release/next` only) and `runtime-net` (`if: false`).

## Escalated

| stage | why it stopped | follow-up |
| --- | --- | --- |
| S9 relay | Two std panics remain outside its Owns: `std/net/buffer-pool.ts:193`, reached through give calls in http3 and quic-stream, and `std/crypto/hmac.ts:784`, where `HmacSha256Scratch.begin` should be `tryBegin`. Its branch is `feature/examples-strict/s9-relay` at 935948e7. | #2495 |
| S7c dns + entropy | Not spawned because of the spawn stop. | #2495 (overlaps #2214) |
| S10 guard | Depends on S9 and S7c. | #2495 |
| #2490 B1 | `openHttp3Server` should refuse a config that its connections refuse (H3-12). | #2496 |

Non-blocking review findings are listed in #2497.

## Proposed CLAUDE.md line (not committed)

The bench check failed twice on #2489 because rows fell below their baselines, and once on #2460. Proposed line:

> **The instructions check is two-sided.** `bench/instructions.json` fails a row that falls more than its tolerance as well as one that rises: a change that speeds a bench row lowers its baseline to CI's count in the same PR; a rise needs a `raises` entry with its reason.

## Process notes

- The first deadline, 2026-11-28T02:55Z, was missed. The owner extended it to 2026-11-29T02:40Z.
- #2407, #2396 and #2490 were merged outside the lead's gate before their review round finished. Their round items moved to follow-up stages (S2b, S8r) or to an issue (#2496).
- The lead once told a worker to drop a docs opt-out that `main` already carried. The instruction rested on a stale base. The worker was right to keep the opt-out.
