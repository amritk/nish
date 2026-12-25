---
name: WP88 — std/net windows proven, window guards fallible
overview: std/net builds with no window or net-call slice site. As of main 6140650b it holds 24 slice sites in the range check emitNetCall adds to netRead/netWrite/netWrite2/udpRecvFrom, and 30 window sites (calls into five panicking window guards). A window-fact extension to src/analysis/bounds.ts plus std reshapes prove the 24; the five guards answer an error code instead of panicking. The entropy item of #2214 is the separate run entropy-result (#2559), and the follow-through stage waits for it.
priority: 250
labels: []
issue: 2214
stages:
  - id: s1-prover-window
    status: completed
    title: WP88 S1 — a window fact for a guarded local length
    goal: src/analysis/bounds.ts proves a net-call or window-guard window whose length is a local (or parameter) guarded by `len > L - off` (with `off >= 0`, `len >= 0`, `off <= L`) on the same unmodified buffer, offset and length, the way it already proves `end - off`. Any store to buf, off or len, or a call, between the guard and the use drops the fact.
    verification: npm run build && node tests/run.js window_ && node tests/run.js bounds && node tests/run.js net_window && node tests/run.js std-panics && WASI_SYSROOT=/usr node tests/run.js wasi && node tests/run.js performance && node tests/run.js link && node tests/self/goldens.js && NISH=build/nish bash docs/cookbook/regen.sh --check && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check && node tests/nish-cmp.js
    issue: null
    todos:
      - id: s1-fact
        content: Teach provesWindow (src/analysis/bounds.ts) the guarded-local-length fact, dropped like the array-length facts (store, call, await, path rewrite) — see WP88 S1
        status: completed
      - id: s1-tests
        content: Add a positive tests/cases program (golden .ll, llvm-as, native round trip) whose netRead window with a guarded local len drops its check, and negatives where a store or a call between guard and use keeps it; a tests/run.js check that fails when the guard is removed — see WP88 S1
        status: completed
      - id: s1-sites
        content: Lower tests/std-panics.json for any std site the fact already proves (postgres-async pgAsyncRead 2923 is the expected one), and regenerate goldens, cookbook and nish-cmp DECLARED entries — see WP88 S1
        status: completed
  - id: s2-http1
    status: completed
    title: WP88 S2 — Http1Connection windows answer a code; h2c, upstream and serve net windows proven
    goal: http1ServerCheckWindow no longer panics — Http1Connection.feed/write/sendBody/sendFrame and Http1TlsServer.next answer an error code for a window outside its buffer — and the net-call slice sites in http1-server (sendBody netWrite2), http2-cleartext (3), upstream (1) and serve (serveTick 928 and its twin in serveTask) are proven. http-server and serve's window sites at their conn.write calls disappear with it.
    verification: npm run build && node tests/run.js net_http1 && node tests/run.js std_http1 && node tests/run.js net_serve && node tests/run.js h2c && node tests/run.js net_upstream && node tests/run.js net_http_server && node tests/run.js std-panics && node tests/run.js instructions && node tests/run.js performance && node tests/run.js link && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check && node tests/nish-cmp.js
    issue: null
    todos:
      - id: s2-guard
        content: Replace http1ServerCheckWindow's panic with an inline window test that returns an error code (reuse H1_INVALID or add one code, documented in each caller's @returns), shaped so S1's fact proves the window downstream — see WP88 S2
        status: completed
      - id: s2-reshape
        content: Reshape the six net-call windows per the S2 table (inline end - start / length - off, the missing length test, the guard after the await) — never a made-up short read — see WP88 S2
        status: completed
      - id: s2-tests
        content: A tests/link case or tests/run.js check per new error path (each public caller with a bad window answers the code), and a check per proof that fails when its guard is removed — see WP88 S2
        status: completed
      - id: s2-docs
        content: Doc comments, guide sentences and docs/security/http1-codec.md (and http-server, serve records) stop saying a bad window panics; pins, goldens, reference, nish-cmp and the ratchet regenerated — see WP88 S2
        status: completed
  - id: s3-frame-guards
    status: completed
    title: WP88 S3 — HTTP/3 frame, WebSocket, HPACK and QPACK window guards answer a code
    goal: h3ReadFrameHeader/h3ReadSettings/h3ReadIdPayload, websocketIsUtf8 and WsDecoder.feed, the HPACK Huffman functions and HpackCursor, and the QPACK encoder and decoder entry points answer an error code (or false) for a window outside their buffer instead of reaching a panicking guard; std/net's window count is zero.
    verification: npm run build && node tests/run.js net_http3 && node tests/run.js net_websocket && node tests/run.js hpack && node tests/run.js net_qpack && node tests/run.js net_relay && node tests/run.js std-panics && node tests/run.js instructions && node tests/run.js performance && node tests/run.js link && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check && node tests/nish-cmp.js
    issue: null
    todos:
      - id: s3-guards
        content: Turn the calls to h3CheckWindow, websocketCheckWindow, hpackCheckWindow/hpackCheckedWindowEnd and qpackCheckWindow into a window test that returns each function's existing error answer (or one new code per module); h3CheckWindow stays exported, unused by std, until S5 moves examples/relay — see WP88 S3
        status: completed
      - id: s3-tests
        content: A tests/link case or tests/run.js check per module reaching each new error path, failing when the test is removed — see WP88 S3
        status: completed
      - id: s3-docs
        content: Doc comments, guide sentences and docs/security/http3.md, http2.md (HPACK) and the websocket record stop saying a bad window panics; pins, goldens, reference, nish-cmp and the ratchet regenerated; benches that reach hpack/qpack decode show no raise — see WP88 S3
        status: completed
  - id: s4-client-windows
    status: completed
    title: WP88 S4 — dns, tls-tcp, Postgres and HTTP/3 receive windows proven
    goal: The 17 remaining net-call slice sites (dns 2, http-server h3Drained 1, postgres-async 5, postgres-carrier 5, tls-tcp 4) are proven, so no std/net module has a net-call slice site. Waits for entropy-result (#2559) to merge its last stage, which owns these files.
    verification: npm run build && node tests/run.js dns && node tests/run.js net_tls && node tests/run.js postgres && node tests/run.js net_http_server && node tests/run.js std-panics && node tests/run.js instructions && node tests/run.js performance && node tests/run.js link && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check && node tests/nish-cmp.js
    issue: null
    todos:
      - id: s4-reshape
        content: Reshape each site per the S4 table (a length guard on the field buffer before a constant window, hoist the buffer and offset out of the accessor calls and pass length - off, add the missing end <= length test, retest inside the loop after the back-edge call, bound the clamped want) — never a made-up short read — see WP88 S4
        status: completed
      - id: s4-tests
        content: A tests/run.js check per proof that fails when its guard is removed; where a new guard can fire at runtime, a check that reaches it — see WP88 S4
        status: completed
      - id: s4-pins
        content: Records (dns, tls, postgres, http-server), pins, goldens, reference, nish-cmp and the ratchet regenerated — see WP88 S4
        status: completed
  - id: s5-follow-through
    status: completed
    title: WP88 S5 — http-get-json and the allow-panics markers
    goal: examples/http-get-json.ts reports no std/net site under --emit-panics, its header and opt-out name only what is owned elsewhere (the std/url.ts urlBytesOf site), the allow-panics guide markers lose their std/net reasons, examples/relay stops calling h3CheckWindow and the export goes. Waits for S4 and for entropy-result (#2559).
    verification: npm run build && node tests/run.js http-get-json && node tests/run.js net_relay && NISH=build/nish bash scripts/smoke.sh && node tests/run.js performance && node tests/run.js std-panics && node tests/run.js link && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check && node tests/nish-cmp.js
    issue: null
    todos:
      - id: s5-example
        content: 'Drop what this package and #2559 freed from examples/http-get-json.ts''s header and opt-out, narrowing it to what std/url.ts still owns; the stale opt-out check passes — see WP88 S5'
        status: completed
      - id: s5-markers
        content: 'Remove the std/net reasons from the allow-panics guide markers #2202 listed, and their sentences — see WP88 S5'
        status: completed
      - id: s5-relay
        content: Move examples/relay's window checks onto a code-returning test and remove h3CheckWindow, with its reference page — see WP88 S5
        status: completed
  - id: s6-dns-results
    title: WP88 S6 — the kept contract panics in std/net/dns* answer a code, and http-get-json builds strict
    goal: std/net/dns.ts, dns-config.ts, dns-resolver.ts and dns-message.ts keep no explicit contract panic (40 today, 39 reached by http-get-json); each window or count a caller computes is answered through the function's error answer or proved, and examples/http-get-json.ts drops --allow-panics.
    after: [s5-follow-through]
    verification: npm run build && node tests/run.js http-get-json && node tests/run.js dns && node tests/run.js std-panics && node tests/run.js performance && node tests/run.js link && NISH=build/nish bash scripts/smoke.sh && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check && node tests/self/goldens.js && node tests/nish-cmp.js
    issue: 2657
    todos:
      - id: s6-dns
        content: Turn each kept panic in std/net/dns*.ts into an answered error or a proof, each new error arm reached by a tests/link case that fails without its guard; tests/std-panics.json lowered exactly; docs/security/dns.md rows — see WP88 S6
        status: pending
      - id: s6-example
        content: Drop examples/http-get-json.ts's opt-out header and smoke args and its tests/run.js ALLOW_PANICS build; file exit DECLARED entries for the flip — see WP88 S6
        status: pending
      - id: s6-markers
        content: Remove the dns reasons from the allow-panics markers in docs/guide/using-nish/networking.md and http-client.md, and take http-get-json off the examples-strict S10 allowlist if it has landed — see WP88 S6
        status: pending
---

# WP88 — std/net windows proven, window guards fallible

## Context

#2214 left three kinds of std/net site. Recounted on `main` 6140650b, every std/net module plus `x509-random` compiled as a root with `--emit-panics`:

| kind | sites | owner |
|---|---|---|
| `io-exit` (`crypto.getRandomValues`) | 22 | entropy-result, #2559 (owner decision #2549): out of this plan |
| `slice` in a net call's range check | 24 (was 29; fetch's 4 are gone, tls-tcp holds 4) | this plan, S1/S2/S4 |
| `window`: a call into a panicking window guard | 30: the 18 #2214 names plus hpack 7 and qpack 5 | this plan, S2/S3 |

Panic policy is #2214's (owner, 2026-11-29, revised): a compile error where the compiler can know, then a Result or error code for runtime data, no `misuse`. A net-call window is std's own buffer and counters, so its failure is a std bug: each one is proved (a `bounds.ts` fact or a std reshape the prover follows), never answered with a made-up short read. A window guard checks a window its public caller passed, which is runtime data, so it answers a code.

Out of scope, as #2214 says: `std/url.ts` `urlBytesOf`, the explicit `panic`, non-net `slice` (`String.fromBytes` over parsed offsets in postgres, oidc, serve), `array-length`, `index`, `fault` and `overflow` sites std/net still holds.

### Why the prover loses the 24

`provesWindow` takes three shapes: offset 0 with `len <= length`, two constants, or a length spelled `end - off`. A local length (`room`, `want`, `rest`, `left`) is never proven, even right after `len > L - off`; any call (including the previous iteration's `netWrite`) drops every array-length fact on locals; nothing records a field array's constructor length; an accessor (`conn.inputBuffer()`, `conn.inputEnd()`) is not a holder. Each row below was checked in a scratch build: "verified" means the reshape flipped the site to proven.

| Stage | Site | Fix |
|---|---|---|
| S1 | postgres-async `pgAsyncRead` 2923 `netRead(fd, buf, end, want)`, want clamped to `[1, room]` | the S1 fact, with `want > toI32(buf.length) - end` as the guard |
| S2 | http1-server `sendBody` 2303 `netWrite2` | buf side: S2's inline window test plus the S1 fact; output side: `end - start` inline |
| S2 | http2-cleartext `admit` 416 | spell 24 (not `H2C_PREFACE_SIZE`, which `provesOrdered` does not read) and test `preface.length` in the loop (verified) |
| S2 | http2-cleartext `next` 504 | hoist `input`/`end`, guard, pass `toI32(input.length) - end` |
| S2 | http2-cleartext `flush` 552 | add `end > toI32(conn.output.length)` to the break (verified) |
| S2 | upstream `send` 684 | move `end > toI32(head.length)` inside the loop, pass `end - sent` inline (verified) |
| S2 | serve `serveTick` 928, and the same shape in `serveTask` 918 | `toI32(st.one.length) > 0` in the condition after the await |
| S4 | dns 585, 670 (constant 4096 into `c.buf`) | `toI32(c.buf.length) < DNS_UDP_MAX_REPLY` guard before the call (verified) |
| S4 | http-server `h3Drained` 4924 | in-loop `rx.length < HTTP_SERVER_UDP_SIZE` guard |
| S4 | postgres-async 898, carrier 1456 (`conn.outputBuffer()`) | hoist the buffer, add `end > toI32(out.length)` |
| S4 | postgres-async 922, carrier 903 (`inputBuffer()` at `inputEnd()`) | hoist buffer and offset, pass `length - off` |
| S4 | postgres-async 1089 `wakeBytes`, carrier 934 `answer` | test the length before the read |
| S4 | postgres-async 1525, 2480 | pass `toI32(out.length) - sent` inline (verified shape) |
| S4 | postgres-carrier 1391 | `toI32(request.length)` in the loop condition and the length, not an alias (verified) |
| S4 | postgres-carrier 1436 | add `end <= tls.output.length` |
| S4 | tls-tcp 574, 1203 (`want` a ternary min) | add `want > toI32(this.scratch.length)` to the break (verified) |
| S4 | tls-tcp 637, 1250 (member offset, call length) | hoist start/end, test `end > toI32(conn.output.length)`, pass `end - start` |

A worker re-derives each row on its head. A site its reshape cannot prove is a prover gap: it stays counted and is named in the PR body, never hidden.

### The window guards

| Guard | Window sites | Public callers |
|---|---|---|
| `http1ServerCheckWindow` (private) | http1-server 9, http-server 2, serve 2 | `Http1Connection.feed/write/sendBody/sendFrame`, `Http1TlsServer.next`; http-server and serve reach it through `conn.write`, whose window is their own |
| `h3CheckWindow` (exported; `examples/relay` calls it 8 times) | http3-frame 3 | `h3ReadFrameHeader`, `h3ReadSettings`, `h3ReadIdPayload` |
| `websocketCheckWindow` (private) | websocket 2 | `websocketIsUtf8`, `WsDecoder.feed` |
| `hpackCheckWindow`, `hpackCheckedWindowEnd` (private) | hpack 7 | the Huffman length/encode/decode, `HpackCursor` constructor and `reset`, `hpackEncodeString`, `hpackDecodeString` |
| `qpackCheckWindow` (private) | qpack 5 | `QpackDecoder.decode`, `receiveEncoderStream`, `QpackEncoder.encodeField`, `receiveDecoderStream` |

Most callers already answer an `i32`/`i64` code, so the bad window takes an existing error answer or one new code per module, as WP80 S11 (#2450) did for `gzipWindow`. Once a guard stops panicking, the window sites at its callers' callers (http-server, serve) disappear without an edit there: their windows are their own.

The negative `tests/link` cases that pin today's panics become the checks for the new error path, rewritten in the stage that changes their guard: `net_http1_server_{feed,write,frame,send_body}_window` (S2); `net_http3_frame_bad_window`, `net_websocket_{feed,frame,utf8,write}_window`, `net_hpack_bad_window`, `net_hpack_bad_huffman_window`, `net_qpack_bad_*window` (S3); `net_relay_{encode,frame,grant,json}_window` (S5). Each worker finds the full set by grepping `tests/link/*/expected.*` for its guards' panic messages. A case for another module's guard (`net_http1_feed_window`, `net_http1_client_*`, `net_http_server_write_window`'s `HttpServer.write`, `net_http2_frame_bad_window`) is not this package's.

## Rules every stage of this package follows

1. **Panic order** as in Context. Proofs first for slice sites; a prover gap stays counted. No `nish:unsafe`, no made-up value, no `misuse`, no cast wrap.
2. Each PR lowers `tests/std-panics.json` to the new exact counts (`node tests/run.js std-panics --update-std-panics`).
3. Regenerate every pinned `std/<file>.ts:LINE:COL` and `"module":"std/<file>.ts"` site (`tests/link/*/expected.caps.json`, `expected.panics` via `--update-link-goldens`, `tests/wordings/*.err`, `docs/reference/diagnostics/`), the checked goldens (`node tests/self/goldens.js --update`) and the reference (`node scripts/gen-reference.mjs`).
4. nish-cmp: `DECLARED` entries for every corpus program whose IR moves (and `file: "exit"` for one that flips); run it with `--no-sidecars` too before concluding a wasm32 program needs none.
5. **No instruction count rises** (`CLAUDE.md`): a removed panic site may not raise a row of `bench/instructions.json`. A count that falls is lowered from CI's table, never a local run. Each PR body shows the before and after table. A hot-path window test (hpack/qpack decode, `Http1Connection.feed`) names the bench that reaches it.
6. **A new error path lands with the check that provokes it**, and a new proof with a check that fails when its guard is removed. Each `docs/security/` row a stage changes cites that check.
7. **The user guide moves**: every guide sentence and doc comment that says a bad window panics changes in the stage that changes the guard.
8. The stages run one at a time: every one edits `tests/run.js`, `tests/nish-cmp.js`, `tests/std-panics.json` and the goldens.

## Stages

### S1 — a window fact for a guarded local length

**Owns:** `src/analysis/bounds.ts`, `src/contracts/window.ts`, `tests/cases/net_window_*/**`, `tests/differential/**`, `tests/run.js`, `tests/std-panics.json`, `tests/self/goldens/checked/**`, `tests/nish-cmp.js`, `tests/link/*/expected.panics`, `docs/IR_COOKBOOK.md`, `docs/cookbook/**`, `docs/LANGUAGE.md`, `docs/wp*.md`, `bench/instructions.json`, `std/net/postgres-async.ts` (only the `pgAsyncRead` guard, if the fact needs its guard reshaped)

Record, in `provesWindow`'s facts, a window `(buf, off, len)` when a guard of the shape `off < 0 || len < 0 || off > L || len > L - off` (L being `toI32(buf.length)`, or a local alias the existing facts already tie to it) exits; prove a later window on the same holder, offset and length with it. Drop it on any store to the three, any call or await, and any path rewrite, as the array-length facts are dropped. `src/` may use no construct the seed lacks. The cookbook entry, if one shows a window check, moves with it.

### S2 — Http1Connection windows answer a code; h2c, upstream and serve net windows proven

**Owns:** `std/net/http1-server.ts`, `std/net/http2-cleartext.ts`, `std/net/upstream.ts`, `std/net/serve.ts`, `tests/link/net_http1_*/**`, `tests/link/std_http1_*/**`, `tests/link/net_serve_*/**`, `tests/link/net_http_server_*window*/**`, `tests/link/net_upstream*/**`, every `tests/link/*` golden that pins a line of an owned file, `tests/run.js`, `tests/std-panics.json`, `tests/self/goldens/checked/**`, `tests/nish-cmp.js`, `docs/reference/**`, `scalar.config.json`, `docs/guide/**`, `docs/LANGUAGE.md`, `docs/security/http1-codec.md`, `docs/security/http2.md`, `docs/security/http-server.md`, `docs/security/serve.md`, `docs/security/upstream.md`, `docs/security/README.md`, `bench/instructions.json`

Depends on S1.

### S3 — HTTP/3 frame, WebSocket, HPACK and QPACK window guards answer a code

**Owns:** `std/net/http3-frame.ts`, `std/net/websocket.ts`, `std/net/hpack.ts`, `std/net/qpack.ts`, `tests/link/net_http3_frame*/**`, `tests/link/net_websocket*/**`, `tests/link/net_hpack*/**`, `tests/link/net_qpack*/**`, every `tests/link/*` golden that pins a line of an owned file, `tests/run.js`, `tests/std-panics.json`, `tests/self/goldens/checked/**`, `tests/nish-cmp.js`, `docs/reference/**`, `scalar.config.json`, `docs/guide/**`, `docs/security/http3.md`, `docs/security/http2.md`, `docs/security/http1-codec.md`, `docs/security/README.md`, `bench/instructions.json`

Depends on S2 (shared test and generated files). `h3CheckWindow` stays exported for `examples/relay` (owned by #2559's routes-servers-postgres stage) and S5 removes it.

### S4 — dns, tls-tcp, Postgres and HTTP/3 receive windows proven

**Owns:** `std/net/dns.ts`, `std/net/tls-tcp.ts`, `std/net/postgres-async.ts`, `std/net/postgres-carrier.ts`, `std/net/http-server.ts`, every `tests/link/*` golden that pins a line of an owned file, `tests/run.js`, `tests/std-panics.json`, `tests/self/goldens/checked/**`, `tests/nish-cmp.js`, `docs/reference/**`, `docs/security/dns.md`, `docs/security/tls.md`, `docs/security/postgres.md`, `docs/security/http-server.md`, `docs/security/README.md`, `bench/instructions.json`

Depends on S3 and on #2559 merging its last stage (builtin-result owns all of `std/`, `src/` and `tests/`).

### S5 — http-get-json and the allow-panics markers

**Owns:** `examples/http-get-json.ts`, `examples/relay/**`, `tests/link/net_relay*/**`, `tests/smoke/**`, `std/net/http3-frame.ts`, `docs/guide/**`, `docs/wp82*.md`, `docs/MASTER_PLAN.md`, `tests/run.js`, `tests/std-panics.json`, `tests/self/goldens/checked/**`, `tests/nish-cmp.js`, `docs/reference/**`, `scalar.config.json`, `docs/security/http3.md`

Depends on S4 and on #2559.

## Acceptance criteria

1. Every std/net module compiled as a root with `--emit-panics` reports no `window` site, and `tests/std-panics.json` lists none.
2. No std/net module reports a `slice` site inside a `netRead`, `netWrite`, `netWrite2`, `udpSendTo` or `udpRecvFrom` range check; `serve`'s `serveTask` wake write is proven too.
3. The prover proves a net-call window whose length is a guarded local: a `tests/cases` program drops the check (golden `.ll`, native round trip), and negatives with a store or a call between guard and use keep it.
4. Each public caller of a former panicking guard (`Http1Connection` 4 + `Http1TlsServer.next`, the 3 `h3Read*`, `websocketIsUtf8`, `WsDecoder.feed`, the HPACK and QPACK entry points) given a window outside its buffer answers its documented error, pinned by a `tests/link` case or `tests/run.js` check that fails when the test is removed.
5. No reshape invents a short read or a zero count: every new guard either cannot fire (it is the proof) or reports through the function's existing error answer.
6. No row of `bench/instructions.json` rises without a recorded `raises` entry; CI's `lint` job is green.
7. `examples/http-get-json.ts --emit-panics` reports no std/net site; its header and opt-out name only what std/url.ts still owns.
8. No doc comment, guide page, `docs/LANGUAGE.md` sentence or `docs/security` record says a std/net window guard panics; `h3CheckWindow` is gone and `examples/relay` builds.
9. The `bootstrap` job is green on every merged head (S1 uses no construct the seed lacks).

## Status (2026-12-02)

S1–S5 merged (#2602, #2607, #2621, #2628, #2629); the run tracker is #2599. Acceptance on main at a55cf833 passed criteria 1–6, 8 and 9. Criterion 7 was not met: `examples/http-get-json.ts` still reaches 39 kept contract `panic`s in `std/net/dns*`, which sit outside the window scope S1–S5 covered. S6 below carries it, and takes over the DNS part of examples-strict S7c, which was never spawned. The entropy half of S7c is done: `std/net/dns.ts` and `std/net/fetch.ts` already read `crypto.getRandomValues`'s `Result`.

## WP88 S6 — the kept contract panics in std/net/dns* answer a code, and http-get-json builds strict

From #2599's acceptance (criterion 7). `std/net/dns-config.ts` (21 `panic(` calls), `dns-resolver.ts` (11), `dns-message.ts` (4) and `dns.ts` (4) keep explicit contract panics for a window or count the caller computes (`kept` in [`tests/std-panics.json`](../../tests/std-panics.json)). `FetchSyncClient.fetch` reaches 39 of them, which is the only reason [`examples/http-get-json.ts`](../../examples/http-get-json.ts) still builds with `--allow-panics`.

- Each kept panic becomes an answer through the function's existing error result (a DNS rcode, `-1`, or a `Result`), or a proof the prover discharges at every caller. No reshape invents a short read or a zero count (criterion 5). Each new error arm is reached by a `tests/link` case that fails when its guard is removed.
- [`tests/std-panics.json`](../../tests/std-panics.json) lowered to the exact counts; [`docs/security/dns.md`](../../docs/security/dns.md) rows and its [`docs/security/README.md`](../../docs/security/README.md) row updated.
- [`examples/http-get-json.ts`](../../examples/http-get-json.ts) drops its opt-out header and `// smoke: args --allow-panics`, and `tests/run.js` drops its `ALLOW_PANICS` build. Each corpus program that flips gets a `file: "exit"` `DECLARED` entry in a file of its own under `tests/nish-cmp/`.
- The `<!-- allow-panics: ... dns ... -->` markers in [`docs/guide/using-nish/networking.md`](../../docs/guide/using-nish/networking.md) (line ~1085) and [`docs/guide/using-nish/http-client.md`](../../docs/guide/using-nish/http-client.md) (4 markers) lose their dns reasons, or go.
- If examples-strict S10 (#2495) has landed, take http-get-json off its allowlist.
- No `bench/instructions.json` row rises without a recorded `raises` entry.
