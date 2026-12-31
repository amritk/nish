---
name: examples-strict — every program under examples/ builds without --allow-panics
overview: 19 files under examples/ still name --allow-panics (13 smoke lines plus the two build scripts, node-addon.mjs and relay's README). Built strict at c5ed8e73 they refuse on two kinds of site - their own code (add, multi, arrays, relay, wasm-arena, break-web and src/break/*.ts) and std sites earlier panic-free stages left behind because the prover could not discharge them (module-storage indexes, #2316; a caller's proof of a constructor or contract panic, #2296). This plan lands the two prover fixes first, then clears each example and the exact std sites it reaches, then turns the stale opt-out check into a guard that refuses any new opt-out. merge-patch stays with WP80 S7 (#2356, #2369).
priority: 165
labels: []
issue: 2651
stages:
  - id: s1-prover-storage
    status: completed
    title: examples-strict S1 — prove index sites into module storage (#2316)
    goal: src/analysis/bounds.ts proves an index into a module-level array or typed array whose length is a constant and whose index is bounded the same way a local's is, so wasm-arena's sim.ts and client.ts and break-web's game.ts lose their module-storage index sites without source changes.
    verification: node tests/run.js bounds && node tests/run.js link && WASI_SYSROOT=/usr node tests/run.js wasi && node tests/run.js performance && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node tests/self/goldens.js && NISH=build/nish bash docs/cookbook/regen.sh --check && node tests/nish-cmp.js
    todos:
      - id: s1-prove
        content: Extend src/analysis/bounds.ts (and src/analysis/attributes.ts's proven-site record) so a module-storage index is proven under the rules a local array's is; positive tests/cases program with golden .ll, a tests/link negative where the index is not bounded
        status: completed
      - id: s1-pins
        content: Regenerate checked goldens, IR_COOKBOOK, nish-cmp DECLARED entries for moved IR; read the wasi skip line and the NL9007 ratchet
        status: completed
  - id: s2-prover-caller
    status: completed
    title: examples-strict S2 — a caller's proof discharges a constructor or contract panic (#2296)
    goal: The caller-proof path src/analysis/attributes.ts gives std/threads.ts works for any std callee, so copyBytes (std/bytes.ts:526), url.ts:1141 and fetch.ts's window contracts are discharged at call sites whose arguments the caller proves.
    after: [s1-prover-storage]
    verification: node tests/run.js bounds && node tests/run.js link && node tests/run.js std-panics && WASI_SYSROOT=/usr node tests/run.js wasi && node tests/run.js performance && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node tests/self/goldens.js && NISH=build/nish bash docs/cookbook/regen.sh --check && node tests/nish-cmp.js
    todos:
      - id: s2-prove
        content: Generalise callerProven beyond std/threads.ts; a positive case and a tests/link negative where the caller does not prove the argument
        status: completed
      - id: s2-pins
        content: Regenerate goldens, cookbook, docs/reference; lower tests/std-panics.json to exact counts if any fall; nish-cmp entries
        status: completed
  - id: s3-own-small
    status: completed
    title: examples-strict S3 — add, multi and arrays
    goal: examples/add.ts, examples/multi and examples/arrays.ts build strict. add and square return Result<number, ...> (owner, 2026-11-27) - the C, N-API and wasm hosts read the by-value Result word / {ok, value} union, and the README shows the error arm as the overflow check. arrays' squares(-1) trap becomes a reported error with the exit code its test pins. Every host, script and test that builds them drops the flag.
    verification: node tests/run.js performance && node tests/run.js link && node tests/run.js examples && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node tests/self/goldens.js && node tests/nish-cmp.js
    todos:
      - id: s3-fix
        content: Make add and square return a Result (checked add/mul, no cast wraps, no made-up values) and update every host that calls them (C, N-API, wasm, tests/run.js WP17-style interop sites, package.json size-report); arrays' sums and squares bounded or Result-returning, squares(-1) reported on stderr with the pinned exit code
        status: completed
      - id: s3-callers
        content: Drop --allow-panics from examples/node-addon.mjs, package.json scripts, tests/run.js builds of these programs, README and docs/guide mentions
        status: completed
  - id: s4-term
    status: completed
    title: examples-strict S4 — std/term.ts:729
    goal: std/term.ts:729 is removed or proved (narrowed 2026-11-27 - term-probe reaches term-pixels, term-io, term-rate and base64 sites the plan did not count; those moved to S4b).
    verification: node tests/run.js std-panics && node tests/run.js instructions && node tests/run.js performance && node tests/run.js term && node tests/run.js link && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check && node tests/self/goldens.js && node tests/nish-cmp.js
    todos:
      - id: s4-fix
        content: Remove or prove std/term.ts:729 (Result where failure is real, proof where unreachable, no nish:unsafe beyond wrapping*); regenerate pinned std line numbers
        status: completed
  - id: s4b-term-pixels
    status: completed
    title: examples-strict S4b — Framebuffer with private fields and a Result factory; term-probe builds strict
    goal: term-probe builds strict. Framebuffer (std/term-pixels.ts) keeps width, height and pixels private so they cannot fall out of step, sizing goes through a Result-returning factory and resize returns a Result (owner, 2026-11-27; a breaking std change, feat!); set/get's range checks are proved unreachable. The other term-pixels, term-io, term-rate and base64 sites term-probe reaches are removed or proved, and every Framebuffer caller moves to the new API.
    after: [s4-term]
    verification: node tests/run.js std-panics && node tests/run.js instructions && node tests/run.js performance && node tests/run.js term && node tests/run.js break && node tests/run.js link && WASI_SYSROOT=/usr node tests/run.js wasi && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check && node tests/self/goldens.js && node examples/break-web/build.mjs --check && NISH=build/nish bash docs/cookbook/regen.sh --check && node tests/nish-cmp.js
    todos:
      - id: s4b-framebuffer
        content: Private fields, a Result factory and a Result-returning resize on Framebuffer; set/get's range checks proved; callers in std/term-io.ts, src/break/gfx.ts, src/break/break.ts, src/break/director.ts, examples/break-web/game.ts and std/raster.ts's doc example moved (src/ uses only what the 0.44.0 seed ships)
        status: completed
      - id: s4b-sites
        content: Remove or prove the remaining term-pixels, term-io, term-rate and base64 sites term-probe reaches; regenerate pinned std line numbers, docs/reference, goldens
        status: completed
      - id: s4b-optout
        content: Drop term-probe's opt-out header, smoke args and its ALLOW_PANICS build in tests/run.js; guide and docs/security record mentions (#2208)
        status: completed
  - id: s5-wasm-arena
    status: completed
    title: examples-strict S5 — wasm-arena client, sim and replay
    goal: client.ts (wasm32 --host) and replay.ts (--deterministic) build strict; build.mjs drops both flags.
    after: [s1-prover-storage]
    verification: node examples/wasm-arena/build.mjs && node tests/run.js performance && node tests/run.js wasm && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node tests/self/goldens.js && node tests/nish-cmp.js --no-sidecars
    todos:
      - id: s5-fix
        content: Clear what S1 leaves in client.ts and sim.ts, and any std/math or nish:host/ring site that surfaces after; drop the headers, smoke args and build.mjs flags
        status: completed
  - id: s6-break-web
    status: completed
    title: examples-strict S6 — break-web game and src/break/*.ts
    goal: game.ts (wasm32 --deterministic) builds strict, with src/break/*.ts, std/raster.ts and std/random.ts:152 cleared; build.mjs drops the flag and help.ts and docs/site/break are regenerated.
    after: [s1-prover-storage, s4b-term-pixels]
    verification: node examples/break-web/build.mjs --check && node tests/run.js performance && node tests/run.js break && node tests/run.js std-panics && WASI_SYSROOT=/usr node tests/run.js wasi && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check && node tests/self/goldens.js && node tests/nish-cmp.js --no-sidecars
    todos:
      - id: s6-fix
        content: Remove or prove the overflow, index, array-length, slice, divide and pop sites in game.ts and src/break/*.ts (the native nish break command uses the same files) and the std/raster.ts and std/random.ts sites
        status: completed
      - id: s6-optout
        content: Drop game.ts's header and build.mjs's flag; regenerate help.ts and docs/site/break with node examples/break-web/build.mjs
        status: completed
  - id: s7-http
    status: completed
    title: examples-strict S7 — http-app and the shared fetch/TLS sites
    goal: http-app builds strict with -o and --link; the fetch.ts, url.ts, bytes.ts, http-compress.ts, sha256.ts, hmac.ts, buffer-pool.ts and compress/{gzip,deflate,zlib,checksum}.ts sites it and http-get-json reach are discharged by S2 or removed. (Split at run time, 2026-11-28 - http-get-json's TLS/DNS path reached ~70 more sites, moved to S7b.)
    after: [s2-prover-caller]
    verification: node tests/run.js std-panics && node tests/run.js instructions && node tests/run.js performance && node tests/run.js net && node tests/run.js link && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check && node tests/self/goldens.js && node tests/nish-cmp.js
    todos:
      - id: s7-fix
        content: Clear std/net/fetch.ts:1894 and :900, url.ts:1141, bytes.ts:526, http-compress.ts:1150 and app.ts's own site; regenerate pinned std line numbers
        status: completed
      - id: s7-optout
        content: Drop http-app's header and smoke args, guide mentions and its tests/run.js ALLOW_PANICS build; http-get-json's header lists what S7b clears
        status: completed
  - id: s7e-entropy
    status: completed
    title: examples-strict S7e — a crypto entropy builtin that answers instead of exiting
    goal: A new builtin twin of crypto.getRandomValues (named after the repo's existing answering-twin convention, e.g. crypto.tryGetRandomValues(bytes) returning boolean) fills the bytes or reports that the system could not supply entropy, never exits; src/analysis/panics.ts does not count it as an io-exit site, so strict code can call it and return a Result. Added 2026-11-28 (owner) - getRandomValues exits with no twin, which blocked http-get-json and relay.
    verification: node tests/run.js builtins && node tests/run.js capabilities && node tests/run.js link && WASI_SYSROOT=/usr node tests/run.js wasi && node tests/run.js performance && node tests/run.js c-symbols && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check && node tests/self/goldens.js && NISH=build/nish bash docs/cookbook/regen.sh --check && node tests/nish-cmp.js
    todos:
      - id: s7e-builtin
        content: The builtin end to end - checker, capabilities, panics (not PANIC_IO_EXIT), native/wasi/wasm32/emit-ts lowering, runtime/nish.d.ts declaration with doc comment; full construct checklist (golden .ll, llvm-as, native round trip including the failure arm, a tests/link negative, LANGUAGE.md rule, cookbook entry, guide page); ioExitAdvice names the twin
        status: completed
      - id: s7e-record
        content: Security record row (docs/security/runtime.md or the record that scopes the entropy source) with the failing check for each property; PR body lists every std call of crypto.getRandomValues and which example reaches it. No std caller changes - the owning stages convert them
        status: completed
  - id: s7b-crypto-tls
    status: completed
    title: examples-strict S7b — http-get-json's crypto and TLS sites
    goal: 'The aes, hkdf, sha512, sha256, hmac, pki-roots, base64, buffer-pool, tls/{schedule,record,record-server}, http1-client-codec and fetch.ts sites http-get-json reaches (the list in #2460''s body) are removed or proved, except fetch.ts''s getRandomValues calls, which S7c converts.'
    after: [s7-http]
    verification: node tests/run.js std-panics && node tests/run.js instructions && node tests/run.js performance && node tests/run.js net && node tests/run.js crypto && node tests/run.js link && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check && node tests/self/goldens.js && node tests/nish-cmp.js
    todos:
      - id: s7b-fix
        content: Clear the sites; secret intermediates stay Secret and wiped; rerun vector check and mutate on any spec'd module touched; update the docs/security records whose counts change
        status: completed
  - id: s7c-dns-entropy
    status: cancelled
    title: examples-strict S7c — DNS, fetch's entropy, and http-get-json builds strict (moved to WP88 S6)
    goal: http-get-json builds strict with -o and --link. The dns, dns-config, dns-resolver and dns-message sites are removed or proved, and fetch.ts's and dns.ts's getRandomValues calls move to S7e's builtin with a Result the fetch reports.
    after: [s7e-entropy, s7b-crypto-tls]
    verification: node tests/run.js std-panics && node tests/run.js instructions && node tests/run.js performance && node tests/run.js net && node tests/run.js link && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check && node tests/self/goldens.js && node tests/nish-cmp.js
    todos:
      - id: s7c-fix
        content: Clear the DNS sites and convert the entropy calls; every new Result arm reached by a test; records whose counts change
        status: cancelled
      - id: s7c-optout
        content: Drop http-get-json's header and smoke args, guide mentions and its tests/run.js ALLOW_PANICS build
        status: cancelled
  - id: s8b-relay-handoff
    status: completed
    title: examples-strict S8b — the relay sites S8 left
    goal: The http3-server.ts:906 and hpack.ts:410 sites relay reaches are removed or proved, with their callers; the entropy calls relay reaches (http3-server.ts:906/1230, webtransport.ts:429, quic) move to S7e's builtin once it merges.
    after: [s8-relay-std, s7-http]
    verification: node tests/run.js std-panics && node tests/run.js instructions && node tests/run.js performance && node tests/run.js net && node tests/run.js link && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check && node tests/self/goldens.js && node tests/nish-cmp.js
    todos:
      - id: s8b-fix
        content: Remove or prove the sites and any that surface after them in files no other open stage owns
        status: completed
  - id: s8c-relay-std-rest
    status: completed
    title: examples-strict S8c — the std sites relay still reaches after S8b
    goal: 'The std sites relay reaches after #2464 in files no other open stage owns are removed or proved, with their callers - bytes.ts:634, crypto/p256.ts (~5137/5140), net/http3.ts (414, 673, 688, 691), qpack.ts (516, 843), hpack.ts (433, 774, 813, 960, 1247, 1886), quic-listener.ts:560, quic-stream.ts:1164, quic.ts:698, http1-server.ts''s fault sites, websocket.ts (~287) if it surfaces, and any that surface after them in those files.'
    after: [s8b-relay-handoff]
    verification: node tests/run.js std-panics && node tests/run.js instructions && node tests/run.js performance && node tests/run.js net && node tests/run.js crypto && node tests/run.js link && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check && node tests/self/goldens.js && NISH=build/nish bash docs/cookbook/regen.sh --check && bash scripts/smoke.sh && node tests/nish-cmp.js
    todos:
      - id: s8c-fix
        content: Remove or prove the sites; secret intermediates stay Secret and wiped; rerun vector check and mutate on any spec'd module touched; update docs/security records whose counts change
        status: completed
  - id: s8-relay-std
    status: completed
    title: examples-strict S8 — the std sites relay reaches (HTTP/3, QPACK, WebSocket, WebTransport, hmac, sha256, base64url)
    goal: The std sites relay's calls reach are removed or proved - net/http3-frame.ts:357, http3-server.ts:906/831/1106, qpack.ts:516, websocket.ts:287, webtransport.ts:758, crypto/hmac.ts:636, sha256.ts:528, base64url.ts:182/443, and any that surface after.
    verification: node tests/run.js std-panics && node tests/run.js instructions && node tests/run.js performance && node tests/run.js net && node tests/run.js crypto && node tests/run.js link && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check && node tests/self/goldens.js && node tests/nish-cmp.js
    todos:
      - id: s8-fix
        content: Remove or prove the sites; secret intermediates stay Secret and wiped; rerun vector check and mutate on any spec'd module touched; update docs/security records whose counts change
        status: completed
  - id: s9-relay
    issue: 2495
    title: examples-strict S9 — relay's own code
    goal: examples/relay builds strict with -o and --link - its own sites (288 on main at 2409abc8 under seed 0.73.0), relay.ts:371/674 included (the listen calls move to openHttp3Server/openWebTransport), (parsers become Result-returning, indexes proven, overflow bounded) and its four deliberate pinned panics become Results reported on stderr with the exit codes their tests pin (owner, 2026-11-27); std/net/buffer-pool.ts's give panics go first; README drops the flag.
    after: [s8-relay-std, s8b-relay-handoff, s8c-relay-std-rest, s7b-crypto-tls]
    verification: node tests/run.js relay && node tests/run.js performance && node tests/run.js std-panics && node tests/run.js instructions && node tests/run.js net && node tests/run.js link && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check && node tests/self/goldens.js && node tests/nish-cmp.js
    todos:
      - id: s9-std-blockers
        content: Remove std/net/buffer-pool.ts bufferPoolCheckGive's panics as the owner decided on 2026-12-21 (give and giveSecret answer false in place, no tryGive twin, feat! with a migration note), every give/giveSecret caller checks the answer, a tests/link case reaches the false arm and fails when the check is removed; HmacSha256Scratch.begin already answers false on main (no panic left in std/crypto/hmac.ts), so its callers keep calling begin - see S9 relay
        status: completed
      - id: s9-fix
        content: Bring relay.ts, json.ts, frame.ts, peers.ts, options.ts, identity.ts and main.ts over from branch feature/examples-strict/s9-relay onto current main (the branch at 935948e7 calls nish:fs writeFileSyncMode and readFileSyncOrNull, which seed 0.73.0 refuses with NL2311; main's relay already uses readFileSync and writeFileSync); keep relay's tests' observable behaviour, each of the four deliberate panics now a reported error with its pinned exit code, tests re-pinned on the message only
        status: completed
      - id: s9-optout
        content: Drop --allow-panics from relay's README line 12, main.ts header (lines 1-7, 18) and its smoke args line 37, which tests/run.js's performance gate and scripts/smoke.sh read; narrow nish-cmp DECLARED entries - see S9 relay
        status: completed
  - id: s9b-game-net-chat
    title: examples-strict S9b — game-net-chat's server builds strict
    goal: 'examples/game-net-chat/main.ts builds strict with -o and --link. Main at b7bcd3561 refuses it with 18 errors, the same for both: 3 own sites (main.ts:72, 162, 166), std/net/http-server.ts (1375, 1495, 1814, 3588 x9), std/net/router.ts:1498 and std/net/http2.ts:556 x2; NL2458 names one site per call, so more may follow. The owner chose this stage over an S10 allowlist on 2026-12-21.'
    after: [s9-relay]
    verification: node tests/run.js game-net-chat && node tests/run.js performance && node tests/run.js std-panics && node tests/run.js instructions && node tests/run.js net && node tests/run.js link && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check && node tests/self/goldens.js && node tests/nish-cmp.js
    issue: 3907
    todos:
      - id: s9b-fix
        content: Remove or prove the http-server.ts, router.ts and http2.ts sites (an HttpServer misuse - a request answered twice - answers an error the caller sees instead of panicking, in place, no try* twin) and game-net-chat's own sites; each new failing return lands with a tests/link case that fails when its guard is removed; regenerate pinned std line numbers, docs/reference, goldens; tests/std-panics.json falls exactly
        status: completed
      - id: s9b-optout
        content: Drop game-net-chat's smoke args line, its header's two sentences about the flag (main.ts:22-24) and build.mjs's --allow-panics with its comment (168-170); node tests/run.js game-net-chat stays green
        status: completed
  - id: s10-guard
    title: examples-strict S10 — refuse a new opt-out under examples/
    goal: 'the test suite (tests/run.js, whose sections live in tests/suite/) fails when any example opts out of the no-panic default - an opt-out header, a "// smoke: args" line naming --allow-panics, a build script argument or a README command line - with no allowlist (term-probe, http-get-json and merge-patch already build strict, and S9/S9b clear the rest); prose (examples/prefork-jobs.ts:82) and the generated --help text (examples/break-web/help.ts) do not count; the stale opt-out check (tests/suite/selfhost.js ~1969, performance section) folds into it, and examples/relay and examples/game-net-chat build strict under --number-mode f64, so the suite keeps no opted-out build of an example.'
    after: [s9-relay, s9b-game-net-chat]
    verification: node tests/run.js performance && node tests/run.js term-io && node tests/run.js allow-panics && node tests/run.js relay && node tests/run.js game-net-chat && node tests/run.js std-panics && node tests/run.js instructions && node tests/run.js crypto && node tests/run.js net && node tests/run.js link && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check && node tests/self/goldens.js && node tests/nish-cmp.js
    issue: 2652
    todos:
      - id: s10-guard-check
        content: Replace the stale-opt-out loop with the guard; a self-check feeds it one synthetic source per opt-out form (smoke args line, header, build.mjs argument, README command) and expects each flagged, and the two prose forms and expects neither flagged; run once with "--allow-panics" added back to examples/hello.ts's smoke args and once to a build.mjs argument, and record both red runs in the PR body
        status: pending
      - id: s10-term-probe
        content: Drop the ALLOW_PANICS flag from the term-probe build (tests/suite/cli.js:465, the term-io section) and move the allow-panics helper check (tests/suite/release.js:495-507) off examples/term-probe.ts onto a synthetic examples/ path, so no line of the suite calls term-probe an opt-out
        status: pending
      - id: s10-relay-f64
        content: Clear the panic sites examples/relay reaches under --number-mode f64 (std/crypto/sha256.ts:773, std/crypto/sha512.ts:487, std/net/qpack.ts:1165, std/net/quic.ts:5058, and any that show behind them), drop the relay from PERF_GATE_REFUSED (#3307) and replace its ALLOW_PANICS f64 build (tests/suite/selfhost.js:1962) with the strict one; no instruction count rises, tests/std-panics.json falls exactly; rerun the vector check and mutate on each spec'd module touched
        status: pending
      - id: s10-chat-f64
        content: Clear the panic site examples/game-net-chat reaches under --number-mode f64 (std/crypto/sha3.ts:443, and any that show behind it - #3307 names one in std/crypto/x25519.ts), drop it from PERF_GATE_REFUSED and replace its ALLOW_PANICS f64 build (the game-net-chat block after the relay's in tests/suite/selfhost.js) with the strict one; same instruction-count, std-panics and vector rules as s10-relay-f64
        status: pending
      - id: s10-doc
        content: AGENTS.md states the rule (no example opts out; fix the refusal)
        status: pending
---

# examples-strict

## Why

The no-panic default applies to every root package, and the examples are what a
reader copies. 19 files under `examples/` still name `--allow-panics`. Earlier
panic-free work packages (WP80, WP82, WP85) closed with these left over because
two prover gaps (#2316, #2296) blocked the last sites, and the examples with
their own deliberate overflow (add, multi, arrays) were recorded as "keep".

## Strict probe at c5ed8e73

| Example | Refusals | Where |
| --- | --- | --- |
| add.ts | 1 | own `a + b` |
| multi/main.ts | 1 | own `n * n` in math.ts |
| arrays.ts | 4 | own overflow ×3, array-length |
| term-probe.ts | 2 | term-pixels.ts:230, term.ts:729 |
| http-get-json.ts | 4 | fetch.ts:1894 ×2, :900, url.ts:1141 |
| http-app/main.ts | 18 | bytes.ts:526 ×16, http-compress.ts:1150, own app.ts |
| wasm-arena client / replay | 120 / 113 | module-storage indexes in client.ts and sim.ts (#2316) |
| break-web game.ts | 336 | game.ts module storage (#2316), src/break/*.ts, raster, term-pixels:157, random:152 |
| relay/main.ts | 329 | own parsers ~290, http3/qpack/websocket/webtransport/hmac/sha256/base64url |
| merge-patch.ts | 1 (--link) | out of scope: WP80 S7 (#2356, #2369, awaiting decision) |

NL2458 names only the first site per call, so a stage expects more sites after
each fix; the probe is a floor, not the scope.

## Owns

**Shared files.** `tests/run.js`, `tests/nish-cmp.js`, `tests/std-panics.json`,
`scripts/smoke.sh`, `scripts/wrap-casts.txt`, `docs/guide/**`, `docs/wp*.md`,
`README.md` and `std/README.md` name several stages' examples or modules. A
stage edits only the lines about its own examples and std sites in them; a
conflict there is resolved when the stage merges `main`, by recomputing (counts,
DECLARED entries) and never by taking one side. Regenerated files (checked
goldens, `docs/reference/**`, `docs/IR_COOKBOOK.md`, pinned
`std/<file>.ts:LINE:COL` in `tests/link/*/expected.*`, `tests/wordings/*.err`,
`docs/reference/diagnostics/`) are regenerated, never hand-merged.

**Sensitive paths (CODEOWNERS).** S3 edits `.github/workflows/ci.yml` (line 771
builds add with the flag), `.github/workflows/release.yml` (the multi build) and
`package.json` (`example`, `size-report`); S10 edits `AGENTS.md`. Both are built
and reviewed, then left green for the owner to merge.

- **S1** `src/analysis/bounds.ts`, `src/analysis/attributes.ts`, new `tests/cases/*storage*`, new `tests/link/*storage*`; widened in review: the module-storage opt-out in `docs/AI.md`, `docs/security/crypto-aead.md` (AEAD-5) and its `docs/security/README.md` row
- **S2** `src/analysis/bounds.ts`, `src/analysis/attributes.ts` (after S1), new `tests/cases/*caller*`, new `tests/link/*caller*`
- **S3** `examples/add.ts`, `examples/main.c`, `examples/multi/**`, `examples/arrays.ts`, `examples/node-addon.mjs`, `scripts/size-report.sh`, `.github/workflows/ci.yml`, `.github/workflows/release.yml`, `package.json`, `docs/guide/using-nish/interop.md`, `docs/wp50-wasm-host.md`
- **S4** `std/term.ts`
- **S4b** `std/term-pixels.ts`, `std/term-io.ts`, `std/term-rate.ts`, `std/base64.ts`, `examples/term-probe.ts`, `docs/guide/using-nish/terminal.md`, `docs/security/term*.md`; the Framebuffer call sites only in `src/break/gfx.ts`, `src/break/break.ts`, `src/break/director.ts`, `examples/break-web/game.ts`, `std/raster.ts` (S6 owns the rest of those files and runs after S4b)
- **S5** `examples/wasm-arena/**`, `tests/interop/chrome-arena.py`, `tests/runtime-budgets.js` (arena rows), any `std/math.ts` site that surfaces
- **S6** `examples/break-web/**`, `src/break/*.ts`, `std/raster.ts`, `std/random.ts`, `docs/site/break/**`, `tests/break-web/**`
- **S7** `std/net/fetch.ts`, `std/net/url.ts`, `std/bytes.ts`, `std/net/http-compress.ts`, `examples/http-get-json.ts`, `examples/http-app/**`, `tests/link/net_http_app/**`, `docs/security/{handler,router,static}.md`, `docs/guide/using-nish/api-server.md`; widened at run time: `std/crypto/{sha256,hmac}.ts`, `std/net/buffer-pool.ts`, `std/compress/{gzip,deflate,zlib,checksum}.ts`, their records, and caller lines a changed signature forces
- **S7e** the builtin's `src/` files (builtins, capabilities, panics, codegen and emit-ts lowering), `runtime/nish.d.ts` (its declaration), the runtime C that draws entropy, new `tests/cases/*entropy*` and `tests/link/*entropy*`, `docs/LANGUAGE.md` and guide lines for it, its security-record row; no std callers
- **S7b** `std/crypto/{aes,hkdf,sha512,sha256,hmac,pki-roots}.ts`, `std/base64.ts`, `std/net/buffer-pool.ts`, `std/net/tls/{schedule,record,record-server}.ts`, `std/net/http1-client-codec.ts`, `std/net/fetch.ts` (not its getRandomValues calls), their records, specs and `tests/link` cases
- **S7c** `std/net/{dns,dns-config,dns-resolver,dns-message}.ts`, fetch.ts's getRandomValues calls and the Result they force, `examples/http-get-json.ts`, `docs/security/dns.md`
- **S8b** `std/net/http3-server.ts`, `std/net/hpack.ts` and the caller lines their fixes force
- **S8** `std/net/http3-*.ts`, `std/net/qpack.ts`, `std/net/websocket.ts`, `std/net/webtransport.ts`, `std/crypto/{hmac,sha256,base64url}.ts`, `docs/security/http3.md` and the crypto/websocket records whose counts change, `contracts/**` and `test/spec/**` for those modules; widened in review (owned by no other stage): `std/net/http3.ts`, `std/net/quic.ts`, `std/crypto/p256.ts`, `std/net/buffer-pool.ts`, `std/net/http-server.ts`, their `tests/link` cases, security records and specs. Left to S2's caller-proof rule (S9 rechecks): the constructor config checks at `http3-server.ts` ~831 and `webtransport.ts` ~757; `websocket.ts` ~287 goes to S9
- **S8c** `std/bytes.ts` (the :634 site), `std/crypto/p256.ts`, `std/net/{http3,qpack,hpack,quic-listener,quic-stream,quic,http1-server,websocket}.ts`, their records, specs and `tests/link` cases, and the caller lines their fixes force outside S7b's files and examples/
- **S9** `examples/relay/**`, `tests/link/net_relay*/**`, relay's lines in `tests/run.js` and `scripts/smoke.sh`, `std/net/buffer-pool.ts`, `tests/link/net_buffer_pool*/**`, and the `give`/`giveSecret` call sites (with the lines their checks force) in `std/net/{http2,http3,quic-stream}.ts`, `std/net/tls/{record,record-server}.ts` and `tests/link/net_tls_wipes/checks.ts`; the passages that describe a give in `docs/guide/using-nish/standard-library.md`, `docs/http-one-handler.md`, `docs/wp46-long-running-memory.md` and `docs/security/{http2,http3,quic,tls}.md`; the `net/buffer-pool.ts` row of `std/README.md`; the lines a changed relay signature forces in `bench/realtime/server/{echo,load}.ts`, which import from `examples/relay`; the `examples/relay` counts in `scripts/old-idioms.txt`; the line pins in `docs/wp48-layout-survey.txt`
- **S9b** `examples/game-net-chat/**`, `std/net/{http-server,router,http2}.ts` and the caller lines their fixes force in `std/net/{static,handler,serve,grpc,http2-cleartext,http2-tls}.ts`, `examples/http-app/**`, `bench/**/*.ts`, `tests/host-fetch/**`, `tests/layout/**`, `tests/postgres/**`; `tests/link/net_*/**` and `tests/link/std_postgres_*/**`; `contracts/**` and `test/spec/**` for the three modules; `docs/security/{http-server,router,http2,handler,README}.md`; the passages that describe a changed answer or pin a line in `docs/guide/using-nish/**`, `docs/http-one-handler.md` and `docs/wp*`; `scripts/{old-idioms,rfc-unspecified,long-paragraphs}.txt`; `tests/std-panics.json`, a new file under `tests/nish-cmp/`, `tests/nish-cmp.js` (only entries the change moves), `tests/section-reads.json`, `tests/suite/net.js`. Not `std/net/http1-server.ts` (open PR #4285)
- **S10** `tests/suite/{selfhost,cli,release,harness}.js` (the stale opt-out block and the relay and game-net-chat f64 builds in `selfhost.js` ~1956–2050, `PERF_GATE_REFUSED`, the term-probe build at `cli.js:465`, the allow-panics helper check at `release.js:495-507`, `optOutArgs` at `harness.js:76`), the `optOutArgs` calls in `tests/suite/{runtime,wasm}.js` (nothing else in those two; the helper goes when no example opts out), `tests/allow-panics.js` and its section in `.claude/testing.md` (the prose that lets an example opt out), `tests/section-reads.json`, `AGENTS.md`; for the two f64 builds `std/crypto/{sha256,sha512,sha3,x25519}.ts`, `std/net/{qpack,quic}.ts`, their records and the line anchors into them (`docs/security/*.md`, `docs/h3-multicore.md`), contracts (`contracts/**`), specs (`test/spec/**`) and `tests/link` cases, `tests/link/std_json_schema_http_caps/expected.caps.json`, `examples/{relay,game-net-chat}/**`, `tests/std-panics.json`, a new file under `tests/nish-cmp/`, and the line pins in `scripts/*.txt` and `docs/wp48-layout-survey.txt`; for the same two builds and the pins they move `std/net/quic-packet.ts` (the two relay bounds), `std/net/http-server.ts` (`h1Sniff`), the `kept` list of `scripts/bare-number.mjs`, `tests/cases/ct_asm_x25519.*`, `specs/**`, `bench/std-net-quic-packet*`, `tests/nish-cmp.js`, and the lines that cite those files in `docs/{BENCHMARKS,http-one-handler,wp15-performance,wp67-error-causes,wp68-shared-libraries,wp95-adoption}.md`; not `std/net/quic-frame.ts` or `std/net/quic-stream.ts`

**Waves.** First: S1, S3, S4, S8 (disjoint). Then S2 (after S1), S5 (after
S1), S4b (after S4), S6 (after S1, S4b), S9 (after S8), S7 (after S2), S7b and S8b (after S7), S7e (2026-11-28, no deps), S7c (after S7e, S7b), S8c and S9 (2026-11-28, after S8b, beside S7b; S9 opens its PR after S8c and S7b merge), S9b (2026-12-21, after S9, which owns the buffer-pool fix it shares), S10 last. S8b starts before S7e merges and takes its entropy sites after. No stage runs on
Sonnet: each one designs a proof, a Result or a prover rule.

## Rules (from WP80, binding on every stage)

1. No `nish:unsafe` except `wrappingAdd/Sub/Mul` where wrapping is the answer.
2. No made-up-value guards: a `Result` where the failure is real, a proof where it is unreachable.
3. A wrap is spelled, never cast.
4. Pinned std line numbers, goldens, docs/reference regenerated in the same PR.
5. `tests/std-panics.json` lowered to exact counts; no `bench/instructions.json` count may rise (CI figures only).
6. A refused↔compiled flip adds `file: "exit"` nish-cmp entries.

## Decisions (owner, 2026-11-27)

- Signed off with autonomous merge on green CI; report handed over as a file.
- add and multi: return a `Result` (the export ABI carries it to C, N-API and wasm); not narrowed inputs, not wrapping, not kept opted out.
- S4 split (2026-11-27): S4 keeps std/term.ts:729; S4b takes term-probe and the term-pixels/term-io/term-rate/base64 sites. Framebuffer: private fields plus a Result factory, resize returns a Result.
- Deliberate traps (arrays' `squares(-1)`, relay's four): a `Result` reported on stderr, same exit code, tests re-pin the message.
- (2026-11-28) Deadline extended 12h to 2026-11-29T02:40Z. `crypto.getRandomValues` gets a new answering builtin twin (S7e) instead of being allowed like OOM or leaving the TLS examples opted out; S7b split into S7b (crypto/TLS) and S7c (DNS + entropy callers).

## Acceptance criteria

- A1. Every program under `examples/` except merge-patch builds with `-o` and `--link` (and its build script's target flags) without `--allow-panics`.
- A2. (Revised 2026-12-21.) merge-patch, term-probe and http-get-json already build strict (seed 0.73.0, `-o` and `--link`, exit 0 at 2409abc8) and none names the flag, so S10 lands with no allowlist; game-net-chat is cleared by S9b unless the owner picks the allowlist option below.
- A3. The suite (`tests/run.js` and `tests/suite/`) holds no `ALLOW_PANICS` build of an `examples/` program (today: the term-probe build at `tests/suite/cli.js:465` and the relay's and game-net-chat's f64 builds at `tests/suite/selfhost.js:1962` and `:1977`), and S10's guard fails when an opt-out is added back.
- A4. Every example's smoke output (stdout, exit) and each pinned test of it is unchanged, except: add/square's hosts read a Result, and the deliberate traps (arrays' squares(-1), relay's four) keep their exit codes with a reported message instead of a panic.
- A5. No `bench/instructions.json` count rose; `tests/std-panics.json` fell or held per module.
- A6. #2316 and #2296 close with S1 and S2.

## Status (2026-12-02)

The run (#2385) merged S1–S8c. S7c was never spawned: its DNS and entropy sites move to WP88 S6 (#2214), which owns `std/net/dns*` already. S9 and S10 were escalated unbuilt at the run's deadline and are tracked by #2495.

(2026-12-21, plan review at 2409abc8.) WP88 S6 (#2214, closed) cleared http-get-json, and term-probe no longer opts out (S4b), so the opt-outs left under `examples/` are relay (S9) and game-net-chat, which WP102 S5 (#3021) added with `--allow-panics` after this plan was written (S9b). `HmacSha256Scratch.begin` no longer panics, so S9 has one std blocker, not two.

(2026-12-23, second run, at dacb16ff.) Branches of this run are `feature/examples-strict-2/<stage>`, because the first run's `feature/examples-strict/s9-relay` is still on origin and S9 reads it. Holds, because a stage never edits a file another live run holds:

| Stage | Waits for | File held |
| --- | --- | --- |
| S9 | nothing: #3890 and #3949 (WP111 S16) merged by 2026-12-24 | none |
| S9b | S9 (#3890 and #3888 merged) | `std/net/http-server.ts` |
| S9b | #3763 (WP68 S2) | `std/net/router.ts` |
| S10 | S9, S9b | none |

(2026-12-29, third run, at b7bcd3561.) S9 merged as #3996 and every hold in the table above is cleared: #3763 merged on 2026-12-27. Branches of this run are `feature/examples-strict-3/<stage>`. Two refinements, neither of which changes the goal, a criterion or a decision:

- S9b also owns `std/net/http2.ts`. Its `http2CheckCap` (line 556) is reached from game-net-chat's `ready` and `take`, which the seed 0.73.0 count hid behind other sites.
- S10 also strict-builds the relay under `--number-mode f64`, which A3 needs and #3996 left opted out. Of the two ways recorded on #2652 (clear the sites, or ask the owner to exempt that build), it takes the first, which leaves A3 as approved.

(2026-12-31, fourth run, at 118895ce6.) S9b merged as #4465, and S10 is the only stage left; #4424, #4422 and #4381 merged, and #4285 edits no S10 file. Branches of this run are `feature/examples-strict-4/<stage>`. One refinement, which changes no goal, criterion or decision: S9b added a second opted-out build of an example to the suite, game-net-chat under `--number-mode f64`, which A3 forbids like the relay's, so S10 clears both. With `build/nish` from that commit, the relay has the same 7 errors as in the third run (`sha256.ts:773` ×2, `sha512.ts:487`, `qpack.ts:1165` ×2, `quic.ts:5058` ×2) and game-net-chat has 11, all at `std/crypto/sha3.ts:443`. `examples/http-get-json.ts` under f64 stays in `PERF_GATE_REFUSED` (#3307): it opts out nowhere, and it also reaches `std/array.ts:122`.

## examples-strict S9 — relay's own code

Issue #2495 (relay part). Branch `feature/examples-strict/s9-relay` (at 935948e7, no PR) already clears relay's own ~320 sites: parsers return `Result`, indexes proven, overflow bounded, and the four deliberate panics are reported on stderr with the exit codes their tests pin (owner, 2026-11-27). In November a strict build still failed with 16 errors through two std panics. On `main` at 2409abc8 one is left, which this stage removes first:

| Site | Reached through | Fix |
| --- | --- | --- |
| [`std/net/buffer-pool.ts`](../../std/net/buffer-pool.ts) `bufferPoolCheckGive` (lines 190–201: wrong length, `used` out of range, "given back with none lent") | `give`/`giveSecret`: 13 calls (list below) | as the decision below settles |
| ~~[`std/crypto/hmac.ts`](../../std/crypto/hmac.ts) `HmacSha256Scratch.begin`~~ | done on `main`: `begin` answers `false` for a bad key window and `hmac.ts` has no `panic(` left | none; callers keep `begin` and check its answer. `tryBegin` (line 864) is now the same function under a second name, so S9 moves no caller to it |

The `BufferPool` callers in `std/` on `main` at 5787f15a: `std/net/http2.ts` 962, 976, 988; `std/net/http3.ts` 1141, 1167; `std/net/quic-stream.ts` 552, 553, 580, 581; `std/net/tls/record-server.ts` 527, 532, 538; `std/net/tls/record.ts` 305. The three `give` calls in `std/net/http1-server.ts` are on `Http1OutputPool`, a different class, and stay as they are. `tests/link/net_tls_wipes/checks.ts` 577 is the one direct caller in the tests outside `tests/link/net_buffer_pool*`. Recount if `main` moves one of these files.

The branch is behind `main`: at 935948e7 it imports `writeFileSyncMode` and `readFileSyncOrNull` from `nish:fs`, which seed 0.73.0 refuses (NL2311), while `main`'s relay already uses `readFileSync` and `writeFileSync`. Bring its fixes over onto current `main` rather than taking either side of a conflict. Then drop `--allow-panics` from `examples/relay/README.md` (line 12) and `examples/relay/main.ts` (header lines 1–7 and 18, smoke args line 37; `tests/run.js`'s performance gate and `scripts/smoke.sh` read that line, and no other `tests/run.js` line builds relay); add narrow `tests/nish-cmp.js` `DECLARED` entries; open the PR. [`docs/guide/using-nish/networking.md`](../../docs/guide/using-nish/networking.md) names no relay opt-out (its two `--allow-panics` mentions, lines 61 and 1136, are about a prefork guide block), so S9 does not edit it.

### Decided — a misused give (owner, 2026-12-21: option 1)

`bufferPoolCheckGive` panics when a borrower gives back a buffer the pool did not lend. Relay and game-net-chat both reach it.

1. **(Recommended)** `give` and `giveSecret` answer `boolean` in place: `false` for a misused give, which then keeps nothing, and every caller checks the answer and reports it. One spelling; a breaking `std/` change (`feat!`), with its migration note.
2. Add `tryGive`/`tryGiveSecret` twins that answer `false`, beside the panicking `give`, as `take`/`tryTake` already are; relay's callers move to the twins. Every reader and LLM then has two ways to give a buffer back, and the panicking one stays the short name.
3. Prove each call site through S2's caller proof. The length and `used` checks may be provable where the buffer came from `take`, but "none lent" is a run-time count, so this option still needs 1 or 2 for that check.

Rules 1–6 above apply. A new failing return lands with the `tests/link` case that reaches it, and `tests/std-panics.json` drops the two modules' counts exactly.

## examples-strict S9b — game-net-chat's server

WP102 S5 (#3021, closed) added `examples/game-net-chat/` after this plan was written. Its server opts out: `main.ts` lines 22–24 ("`HttpServer` panics on a misused request (one answered twice, say), so the build relaxes the examples' no-panic default" and `// smoke: args --allow-panics`) and `build.mjs:160`. Built strict with seed 0.73.0 at 2409abc8 it is refused with 18 errors (`-o` and `--link` alike): its own `main.ts:72`, `:162`, `:166`; `std/net/buffer-pool.ts:193` ×2 (fixed by S9); `std/net/http-server.ts` 1271, 1387, 1716 and 3315 ×9; `std/net/router.ts:1497`. NL2458 names one site per call, so more may follow each fix.

Recount on `main` at b7bcd3561 (2026-12-29, `build/nish` from that commit; seed 0.77.0 gives the same 18, `-o` and `--link` alike):

| Site | Reached from `main.ts` | What panics |
| --- | --- | --- |
| own code | 72 `pop`, 162 `fault`, 166 `index` | |
| `std/net/http-server.ts:3588` | 85 `sendFrame`; 96, 108, 117 `closeWebSocket`; 121 `received`; 133, 137 `empty`; 134 `acceptWebSocket`; 145 `StaticFiles.serve` | `own`: the request is another server's |
| `std/net/http-server.ts:1375` | 165 `new HttpServer` | the constructor's limits check |
| `std/net/http-server.ts:1495` | 181 `listenHttp1` | already configured |
| `std/net/http-server.ts:1814` | 188 `wait` | needs the certificate's key |
| `std/net/router.ts:1498` | 149 `refuse` | `routerCheckRanges` |
| `std/net/http2.ts:556` | 189 `ready`, 190 `take` | `http2CheckCap`, a configured cap out of range |

The build script's flag is now at `build.mjs:168-170`. An `HttpServer` misuse answers an error the caller sees, in place, with no `try*` twin (the rule S9's decision sets). Rules 1–6 apply.

### Decided — game-net-chat (owner, 2026-12-21: option 1)

1. **(Recommended)** Clear it in S9b, before S10, so S10 lands with no allowlist: no example opts out, and an allowlist that "only shrinks" needs no mechanism to keep it from growing.
2. Keep its opt-out, drop S9b, and give S10 an allowlist naming game-net-chat. The list then needs a growth check a reviewer cannot wave through, such as the `lint` job comparing it with the merge-base's list, as `scripts/instruction-raises.mjs` does for `bench/instructions.json`; a list in `tests/run.js` alone is one more line for whoever adds an opt-out.


## examples-strict S10 — refuse a new opt-out under examples/

From #2495 (guard part). After S9 and S9b, replace the stale opt-out block (`tests/suite/selfhost.js` ~1969, in the performance section; it checks that each opt-out is still needed) with a guard: any example that opts out (an opt-out header comment, a `// smoke: args` line naming `--allow-panics`, a build script argument or a README command line) fails the check. There is no allowlist: term-probe, http-get-json and merge-patch already build strict (seed 0.73.0, `-o` and `--link`, exit 0) and name no flag, and the "(owner decision, #2208)" this plan used to cite for term-probe is not in #2208, which is the `String.fromBytes`/`netRead` slice-proof issue.

Prose that names the flag (`examples/prefork-jobs.ts:82`) and the generated `--help` text in `examples/break-web/help.ts` are not opt-outs and must not trip it. The guard's self-check feeds it one synthetic source per opt-out form and expects each flagged, and the two prose forms and expects neither flagged; the PR body records two red runs, with `--allow-panics` added back to `examples/hello.ts`'s smoke args and to a `build.mjs` argument.

Two places in the suite still treat term-probe as an opt-out and go in this stage: the term-io section builds it with `[ALLOW_PANICS]` (`tests/suite/cli.js:465`), which A3 forbids, and the allow-panics helper check (`tests/suite/release.js:495-507`) uses `examples/term-probe.ts` as its "opt-out example"; it moves to a synthetic `examples/` path.

The suite also builds `examples/relay/main.ts` with `ALLOW_PANICS` under `--number-mode f64` (`tests/suite/selfhost.js:1959`, added by #3996), because that build is refused strict and so listed in `PERF_GATE_REFUSED` (#3307). At b7bcd3561 it has 7 errors at four sites: `std/crypto/sha256.ts:773`, `std/crypto/sha512.ts:487`, `std/net/qpack.ts:1165` and `std/net/quic.ts:5058`. It builds `examples/game-net-chat/main.ts` the same way (added by #4465), for the 11 errors at `std/crypto/sha3.ts:443`. This stage clears them all under rules 1–6, and any that show behind them, then drops both opted-out builds and both `PERF_GATE_REFUSED` entries. If one cannot be cleared without breaking a rule, the stage stops there with the question; it does not keep the opt-out.

`AGENTS.md` states the rule. `AGENTS.md` is a CODEOWNERS path, so the owner merges this PR.
