---
name: WP80 — std panic-free for threads, CLI, sync and the HTTP/1 server stack
overview: std/ holds 2010 distinct unproven, non-OOM, non-call, non-unchecked panic sites in the modules this package owns (counts as of 071ed014; the std-panics ratchet of std-panic-free S1 holds them). This package removes or proves them, and unblocks the examples that opt out of panic checking today - api-cli, tasks, histogram, histogram-atomic, merge-patch, prefork-jobs, file-server, prefork-server and http-app. Counts per module - threads 41, json-typed 23, cli-args 170, cli-flags 36, cli 6, sync/ring 139, sync/shm 7, bytes 33, net/buffer-pool 10, net/prefork 58, net/http1-codec 298, net/http-fields 45, net/url 96, net/http-compress 20, net/http1-server 166, net/http-server 420, net/handler 171, net/serve 140, net/router 131. Its first todo adds instruction-count benches for the HTTP/1 parse and write path and the rest, baselined before any site changes; no PR may raise a count.
priority: 170
labels: [ready]
issue: 2128
stages:
  - id: s1-leftovers
    title: WP80 S1 — what S1 leaves of threads, json-typed and cli-args, with cli-flags and cli
    goal: The sites S1 of std-panic-free leaves in std/threads.ts, std/json-typed.ts and std/cli-args.ts, and the sites in std/cli-flags.ts and std/cli.ts, are removed or proved, so api-cli, tasks, histogram, histogram-atomic and merge-patch build without --allow-panics. The bench programs this package needs land first and are baselined.
    verification: node tests/run.js std-panics && node tests/run.js instructions && node tests/run.js performance && node tests/run.js threads && node tests/run.js json && node tests/run.js cli && node tests/run.js link && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check && node tests/nish-cmp.js
    issue: 2129
    todos:
      - id: s1-bench
        content: Add instruction-count programs to bench/instructions.json (see bench/README.md, Instruction counts, and bench/run.mjs) that call the functions this package changes - HTTP/1 request parse and response write (http1-codec, http1-server), a router dispatch, ring push and pop (sync/ring), ThreadScope.spawn, jsonDecode through json-typed, cli-args parsing; baseline them on CI's runner before any site is changed, and take every count from CI's table, never a local run — see WP80 S1
        status: pending
      - id: s1-fix
        content: Remove or prove every site in std/threads.ts, std/json-typed.ts, std/cli-args.ts, std/cli-flags.ts, std/cli.ts the way #2103 did (no nish:unsafe, no made-up-value guards, a Result where the failure is real, a proof where unreachable) (threads.ts:278, 849, 827, 817; json-typed.ts:806; cli-args.ts:349, 184, 463, 357 are the first sites the examples hit; others may appear after each fix) — see WP80 S1
        status: pending
      - id: s1-optout
        content: Drop the opt-out headers and the // smoke - args --allow-panics lines of examples/api-cli, tasks, histogram, histogram-atomic and merge-patch, and any guide marker and sentence about them — see WP80 S1
        status: pending
      - id: s1-pins
        content: Regenerate the pinned std line numbers, the checked goldens and docs/reference, and add the nish-cmp DECLARED and file exit entries the PR's IR moves need — see WP80 S1
        status: pending
      - id: s1-ratchet
        content: Lower tests/std-panics.json to the new exact per-module counts and lower each instruction count that fell to CI's figure, with the before and after table in the PR body — see WP80 S1
        status: pending
  - id: s2-sync
    title: WP80 S2 — sync/ring, sync/shm, bytes, buffer-pool and prefork
    goal: The sites in the ring buffer, shared memory, byte helpers, buffer pool and prefork supervisor are removed or proved, so prefork-jobs builds without --allow-panics and the prefork half of prefork-server is clear.
    verification: node tests/run.js std-panics && node tests/run.js instructions && node tests/run.js performance && node tests/run.js sync && node tests/run.js link && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check && node tests/nish-cmp.js
    issue: 2130
    todos:
      - id: s2-fix
        content: Remove or prove every site in std/sync/ring.ts, std/sync/shm.ts, std/bytes.ts, std/net/buffer-pool.ts, std/net/prefork.ts the way #2103 did (no nish:unsafe, no made-up-value guards, a Result where the failure is real, a proof where unreachable) (sync/ring.ts 141, 188, 731, 462, 290, 168; bytes.ts:273, 113; prefork.ts:296, 1138 are the first sites the examples hit) — see WP80 S2
        status: pending
      - id: s2-optout
        content: Drop the opt-out header and smoke args of examples/prefork-jobs, and the guide marker and sentence about it — see WP80 S2
        status: pending
      - id: s2-pins
        content: Regenerate the pinned std line numbers, the checked goldens and docs/reference, and add the nish-cmp DECLARED and file exit entries the PR's IR moves need — see WP80 S2
        status: pending
      - id: s2-ratchet
        content: Lower tests/std-panics.json to the new exact per-module counts and lower each instruction count that fell to CI's figure, with the before and after table in the PR body — see WP80 S2
        status: pending
  - id: s3-http1-wire
    title: WP80 S3 — the HTTP/1 wire layer, http1-codec, http-fields, url and http-compress
    goal: The HTTP/1 parser, header fields, URL and response compression sites are removed or proved; parse errors become a Result value the server already maps to a 400, never a made-up default.
    verification: node tests/run.js std-panics && node tests/run.js instructions && node tests/run.js performance && node tests/run.js net && node tests/run.js link && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check && node tests/nish-cmp.js
    issue: 2131
    todos:
      - id: s3-fix
        content: Remove or prove every site in std/net/http1-codec.ts, std/net/http-fields.ts, std/net/url.ts, std/net/http-compress.ts the way #2103 did (no nish:unsafe, no made-up-value guards, a Result where the failure is real, a proof where unreachable) (http1-codec.ts:972 is the first site file-server hits) — see WP80 S3
        status: pending
      - id: s3-pins
        content: Regenerate the pinned std line numbers, the checked goldens and docs/reference, and add the nish-cmp DECLARED and file exit entries the PR's IR moves need — see WP80 S3
        status: pending
      - id: s3-ratchet
        content: Lower tests/std-panics.json to the new exact per-module counts and lower each instruction count that fell to CI's figure, with the before and after table in the PR body — see WP80 S3
        status: pending
  - id: s4-http1-server
    title: WP80 S4 — the HTTP/1 server, http1-server and http-server
    goal: The two largest server modules are cleared, so file-server and prefork-server build without --allow-panics once S2 and S3 are in.
    verification: node tests/run.js std-panics && node tests/run.js instructions && node tests/run.js performance && node tests/run.js net && node tests/run.js link && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check && node tests/nish-cmp.js
    issue: 2132
    todos:
      - id: s4-fix
        content: Remove or prove every site in std/net/http1-server.ts, std/net/http-server.ts the way #2103 did (no nish:unsafe, no made-up-value guards, a Result where the failure is real, a proof where unreachable) (http1-server.ts 712, 539, 2856, 2741, 2688, 2643, 417, 2620, 2674 are the first sites the examples hit) — see WP80 S4
        status: pending
      - id: s4-optout
        content: Drop the opt-out header and smoke args of examples/file-server and examples/prefork-server, and the guide marker and sentence about them — see WP80 S4
        status: pending
      - id: s4-pins
        content: Regenerate the pinned std line numbers, the checked goldens and docs/reference, and add the nish-cmp DECLARED and file exit entries the PR's IR moves need — see WP80 S4
        status: pending
      - id: s4-ratchet
        content: Lower tests/std-panics.json to the new exact per-module counts and lower each instruction count that fell to CI's figure, with the before and after table in the PR body — see WP80 S4
        status: pending
  - id: s5-app
    title: WP80 S5 — the handler, serve and router layer
    goal: handler, serve and router are cleared, so http-app builds without --allow-panics.
    verification: node tests/run.js std-panics && node tests/run.js instructions && node tests/run.js performance && node tests/run.js net && node tests/run.js link && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check && node tests/nish-cmp.js
    issue: 2133
    todos:
      - id: s5-fix
        content: Remove or prove every site in std/net/handler.ts, std/net/serve.ts, std/net/router.ts the way #2103 did (no nish:unsafe, no made-up-value guards, a Result where the failure is real, a proof where unreachable) (handler.ts 1503, 1429, 678, 406, 667, 612 are the first sites http-app hits) — see WP80 S5
        status: pending
      - id: s5-optout
        content: Drop the opt-out header and smoke args of examples/http-app, and the guide marker and sentence about it — see WP80 S5
        status: pending
      - id: s5-pins
        content: Regenerate the pinned std line numbers, the checked goldens and docs/reference, and add the nish-cmp DECLARED and file exit entries the PR's IR moves need — see WP80 S5
        status: pending
      - id: s5-ratchet
        content: Lower tests/std-panics.json to the new exact per-module counts and lower each instruction count that fell to CI's figure, with the before and after table in the PR body — see WP80 S5
        status: pending
  - id: s6-fixup
    title: WP80 S6 — fix-up, remaining std sites, fallen bench counts, the six example opt-outs
    goal: the WP80 modules carry only kept explicit panics, the instruction counts that fell are lowered to CI's figures, and the six examples build without --allow-panics.
    verification: node tests/run.js std-panics && node tests/run.js instructions && node tests/run.js performance && node tests/run.js net && node tests/run.js link && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check && node tests/nish-cmp.js --no-sidecars
    issue: 2209
    todos:
      - id: s6-router
        content: Land the router rework so std/net/router.ts keeps only its kept explicit panics (the std-router raise taken on #2204 is closed: main holds 148,631,405, below the pre-sweep 155,580,314, won back by router prover perf S2, S3 and S5) — see WP80 S6
        status: completed
      - id: s6-sites
        content: Clear the std sites outside the prover gaps (the shm ffi-nul site, prefork.ts:1170 slice, bytes.ts:592); what #2294 and #2350 did not clear, bytes.ts:592 included, moved to S7 and S8 on the owner's decision on #2209 — see WP80 S6
        status: completed
      - id: s6-twins
        content: Route constructor and contract panics through checked twins (http1-server.ts:498/:506, handler.ts:908, routerOutside, routerNoRoute) and clear respondEncoded, HttpHandler.put and HttpServer.carry; moved to S8 on the owner's decision on #2209 — see WP80 S6
        status: cancelled
      - id: s6-bench
        content: Lower each instruction count that fell to CI's printed figure, with the before and after table in the PR body — see WP80 S6
        status: completed
      - id: s6-optout
        content: After #2206, #2207 and #2208, drop the opt-out headers and smoke args of histogram-atomic, merge-patch, prefork-jobs, file-server, prefork-server and http-app, and the guide markers and sentences about them; histogram-atomic and prefork-jobs are freed, merge-patch moved to S7 and file-server, prefork-server and http-app to S8 on the owner's decision on #2209 — see WP80 S6
        status: completed
  - id: s10-window-forward
    title: WP80 S10 — window contracts that forward from free functions, arrow consts and fixed-width lengths
    goal: src/contracts/window.ts forwards a window contract beyond a method whose arguments are named parameters - a free function or arrow const whose first statement calls a window guard forwards it, a literal fixed-width length such as (b, off, 4) forwards as that constant, and the guard's window is in scope for the forwarding body's own indexes - so std/bytes's fixed-width getters and setters can carry the check to their callers, with no instruction count raised.
    verification: node tests/run.js window_contract && node tests/run.js link && node tests/run.js std-panics && node tests/run.js instructions && node tests/run.js performance && node tests/run.js wasi && node tests/self/goldens.js && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check && NISH=build/nish bash docs/cookbook/regen.sh --check && node tests/nish-cmp.js --no-sidecars
    issue: 2398
    todos:
      - id: s10-forward
        content: Extend noteWindowForward in src/contracts/window.ts (today ROLE_METHOD only, :262, with Ident-only arguments, :304) so a free function or arrow-const whose first statement calls a window guard forwards the contract, a literal integer length argument forwards as that constant, and an index the forwarding body takes inside the guarded window (b[off], b[off + 3] after a guard of length 4) is proved from the guard - see WP80 S10
        status: pending
      - id: s10-tests
        content: Add tests/link/window_contract_* cases - a free-function forward, an arrow-const forward, a literal-length forward proved by its caller's test, one left unproven, and a negative per new refusal or diagnostic - each with its golden .ll, llvm-as pass and native round trip; show the IR in the PR body - see WP80 S10
        status: pending
      - id: s10-docs
        content: Update the window contract rule in docs/LANGUAGE.md and its guide page, regenerate docs/reference, the checked goldens and docs/IR_COOKBOOK.md, and add the nish-cmp DECLARED and file exit entries the PR's IR moves need - see WP80 S10
        status: pending
  - id: s7-bytes-windows
    title: WP80 S7 — window contracts for std/bytes's fixed-width getters and setters, freeing the byte-order guide snippet
    goal: std/bytes's fixed-width getters and setters check their window through a window guard that S10's forwarding carries to each caller, so a caller that tests its window discharges the check, and the byte-order snippet in the standard-library guide builds without --allow-panics, with no instruction count raised. merge-patch keeps its opt-out, its header naming what proving bytesUtf8End costs.
    verification: node tests/run.js std-panics && node tests/run.js instructions && node tests/run.js performance && node tests/run.js json && node tests/run.js link && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check && node tests/nish-cmp.js --no-sidecars
    issue: 2356
    todos:
      - id: s7-fix
        content: After S10 merges, give std/bytes.ts's fixed-width getters and setters (getU16LE, getU32BE, setU32LE and their siblings; std/bytes.ts:92, :124, :273 are the sites the snippet reaches today) a window guard call S10 forwards, so the check moves to each caller and a caller's own test proves it; bytesUtf8End is left as it is - see WP80 S7
        status: pending
      - id: s7-optout
        content: Drop the allow-panics marker of the byte-order snippet in docs/guide/using-nish/standard-library.md with its sentence that a guard in your own loop does not yet remove the checks, rewritten to show the guard that does; keep merge-patch's opt-out and rewrite its header to name the cost of proving bytesUtf8End (+0.436% on std-json-typed, over its tolerance) - see WP80 S7
        status: pending
      - id: s7-pins
        content: Regenerate the pinned std/bytes.ts line numbers, the checked goldens and docs/reference, and add the nish-cmp DECLARED and file exit entries the PR's IR moves need - see WP80 S7
        status: pending
      - id: s7-ratchet
        content: Lower tests/std-panics.json to the new exact bytes count and lower each instruction count that fell to CI's figure, with the before and after table in the PR body; no count may rise - see WP80 S7
        status: pending
  - id: s8-http1-checked-config
    title: WP80 S8 — a checked HTTP/1 server config and constructor twins, freeing file-server, prefork-server and http-app
    goal: The HTTP/1 server takes its caps from a config snapshot it checks once and returns as a Result, the handler, router and prefork entry points a server example calls have checked twins that return Err where the constructor panics today, and file-server, prefork-server and http-app build without --allow-panics.
    verification: node tests/run.js std-panics && node tests/run.js instructions && node tests/run.js performance && node tests/run.js net && node tests/run.js net_static && node tests/run.js file-server && node tests/run.js link && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check && node tests/nish-cmp.js --no-sidecars
    issue: 2357
    todos:
      - id: s8-config
        content: Add a checked Http1Config snapshot, built by a Result-returning constructor that runs http1ServerConfigFault once and keeps a copy the caller cannot change, and an Http1Connection constructor twin that takes it, so the cap check at std/net/http1-server.ts:499:5 is not reached from a server that built its config the checked way — see WP80 S8
        status: completed
      - id: s8-twins
        content: Add checked twins for the other constructor and contract panics the three examples reach - the HttpHandler limits check (handlerCheckLimits, std/net/handler.ts:934:7; openHttpHandler is the Result form), the Router contracts routerOutside and routerNoRoute (std/net/router.ts:1289, :1290, :1304) and preforkSupervise's panic through preforkWorkers (std/net/prefork.ts:1392:5; tryPreforkWith is the Result form) - and clear respondEncoded, HttpHandler.put and HttpServer.carry, the explicit panics S4 lists as not kept — see WP80 S8
        status: completed
      - id: s8-windows
        content: Clear the window sites the examples reach outside http1-server - websocketIsUtf8's inline window check (std/net/websocket.ts:267:5) as a window guard, staticReadAll's slice (std/net/static.ts:221:20), and file-server's own write at examples/file-server.ts:126:23 of a length fileReadAt returned - each with a proof or a Result, never a made-up value — see WP80 S8
        status: completed
      - id: s8-optout
        content: Move examples/file-server.ts, examples/prefork-server.ts and examples/http-app onto the checked forms, drop their opt-out headers and smoke args and the ALLOW_PANICS their tests/run.js builds pass, and drop every guide marker and sentence the stale opt-out check reports freed (the prefork snippets in docs/guide/using-nish/networking.md and docs/guide/using-nish/api-server.md among them); file-server and prefork-server were freed by #2370, and http-app moved to S9 on the owner's decision on #2128 — see WP80 S8
        status: completed
      - id: s8-pins
        content: Regenerate the pinned std/net line numbers, the checked goldens and docs/reference, update the guide pages of each new export, and add the nish-cmp DECLARED and file exit entries the PR's IR moves need — see WP80 S8
        status: completed
      - id: s8-ratchet
        content: Lower tests/std-panics.json to the new exact per-module counts and lower each instruction count that fell to CI's figure, with the before and after table in the PR body — see WP80 S8
        status: completed
  - id: s9-http-app-residual
    title: WP80 S9 — what http-app still reaches in handler, static, router, http-compress and http1-codec, freeing http-app
    goal: examples/http-app builds without --allow-panics and std keeps no misuse - the router windows answer a Result, route ids are typed route handles, the http-compress windows and the openHttpHandler limit answer a Result, the chunk-size digit index is proved, the try paths copy through tryCopyBytes, and the param index is a typed route handle once WP96 S2 (#2501) reads a pattern's arity - with no instruction count raised.
    verification: node tests/run.js std-panics && node tests/run.js instructions && node tests/run.js performance && node tests/run.js net && node tests/run.js net_static && node tests/run.js http-app && node tests/run.js link && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check && node tests/nish-cmp.js --no-sidecars
    issue: 2399
    todos:
      - id: s9-copy
        content: Route the try paths of std/net/handler.ts (HttpHandler.wait) and std/net/static.ts (StaticFiles.tryServeHandler) through tryCopyBytes instead of copyBytes, so copyBytes's range panic (std/bytes.ts:526:5) is not reached; std/bytes.ts itself is not changed - see WP80 S9; already met at base c09eec5d, before the residual PR (#2526) began
        status: done
      - id: s9-decoder
        content: Answer the http-compress windows and the HttpBodyDecoder limit with a Result (std/net/http-compress.ts, the 9 sites), and make openHttpHandler refuse a bad limit with its Result before it builds the decoder, so none of those panics is reached from the Result form; a std/compress site still reached after that is reported, not fixed - see WP80 S9; already met at base c09eec5d, before the residual PR (#2526) began
        status: done
      - id: s9-chunk
        content: Prove the chunk-size digit index of std/net/http1-codec.ts (:2536:5) with the prover, or answer it with a Result the server already maps to a 400, never a made-up value and never misuse - see WP80 S9; already met at base c09eec5d, before the residual PR (#2526) began
        status: done
      - id: s9-router
        content: Answer the router window guards (routerOutside and the other window checks in std/net/router.ts, 7 sites) with a Result or a try twin, where Router.match and paramCount already have a checked form, instead of misuse - see WP80 S9
        status: done
      - id: s9-routes
        content: Replace the route ids Router.use and routerNoRoute take (std/net/router.ts, std/net/handler.ts, 7 and 1 sites) with typed route handles the router hands back, so an id outside the table cannot be written, with no misuse and no --deny-misuse link case - see WP80 S9
        status: done
      - id: s9-params
        content: Make the param index (HttpRequest.paramBound in std/net/handler.ts and HttpServerRequest.checkParam in std/net/http-server.ts) a typed route handle whose pattern arity the compiler reads, so req.param(2) on /users/:id is a build error; waits for WP96 S2 (#2501) for the pattern's arity, and keeps the existing tryParamStart and tryParamEnd Results for a computed index - see WP80 S9
        status: pending
      - id: s9-optout
        content: Drop http-app's opt-out header, its smoke args and the ALLOW_PANICS its tests/run.js build passes, and every guide marker and sentence the stale opt-out check reports freed (docs/guide/using-nish/api-server.md among them), once the sites above that http-app reaches are gone - see WP80 S9
        status: done
      - id: s9-pins
        content: Regenerate the pinned std/net line numbers, the checked goldens and docs/reference, and add the nish-cmp DECLARED and file exit entries the PR's IR moves need - see WP80 S9
        status: done
      - id: s9-ratchet
        content: Lower tests/std-panics.json to the new exact per-module counts and lower each instruction count that fell to CI's figure, with the before and after table in the PR body; no count may rise - see WP80 S9
        status: done
      - id: s9-residual-answers
        content: Answer the HttpHandler answer methods with HANDLER_REFUSED and whyRefused(), Router.use with false and paramCount with -1, and make the http-compress and http1 chunk windows, the HttpCompressor level and HttpBodyDecoder coding caller contracts, with a strict tests/link program calling each directly - see WP80 S9, residual scope
        status: done
      - id: s9-residual-refusals
        content: Refuse a constant step outside 0 to 30 at Router.use and a constant negative route at paramCount at build time, each with a tests/link negative - see WP80 S9, residual scope
        status: done
      - id: s9-residual-arity
        content: Tie a route handle to its pattern's arity so HttpRequest.paramBound and valueBound are build errors; the checker has no feature that carries a route's parameter count to its handle, so both stay counted - see WP80 S9, residual scope
        status: pending
  - id: s11-gzip-window
    title: WP80 S11 — gzipWindow answers GZIP_ERR_WINDOW, the gzip limit and max become caller contracts
    goal: std/compress/gzip.ts answers a window outside the buffer with GZIP_ERR_WINDOW from compress, decompress, feed and read instead of a panic, its limit and max checks are caller contracts against a constant once WP96 S1 (#2500) reads them, and the std-panics count falls instead of rising by 10, with no instruction count raised.
    verification: node tests/run.js std-panics && node tests/run.js instructions && node tests/run.js performance && node tests/run.js gzip && node tests/run.js http-app && node tests/run.js link && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check && node tests/nish-cmp.js --no-sidecars
    issue: 2450
    todos:
      - id: s11-window
        content: Make gzipWindow (std/compress/gzip.ts) answer GZIP_ERR_WINDOW from GzipCompressor.compress, GzipFixedCompressor.compress, GzipDecompressor.decompress, GzipReader.feed and GzipReader.read (and the GzipWriter calls that reach it) instead of panicking, and have http-compress tryDecode map the code, so the window call sites leave the count - see WP80 S11
        status: pending
      - id: s11-contract
        content: Keep the limit check of GzipDecompressor.decompress and the max check of GzipReader.constructor as caller contracts against a constant the checker reads at each call; waits for WP96 S1 (#2500), and until it lands the two sites stay counted as unproven, never misuse - see WP80 S11
        status: pending
      - id: s11-optout
        content: Drop examples/http-app's opt-out header, its // smoke - args --allow-panics line and the ALLOW_PANICS its tests/run.js build passes, and every docs/guide/using-nish/api-server.md marker and sentence the stale opt-out check reports freed, once S9 and this stage leave http-app no site - see WP80 S11
        status: pending
      - id: s11-pins
        content: Regenerate the pinned std/compress/gzip.ts line numbers, the checked goldens and docs/reference, and add the nish-cmp DECLARED and file exit entries the PR's IR moves need - see WP80 S11
        status: pending
      - id: s11-ratchet
        content: Lower tests/std-panics.json to the new exact per-module counts, which fall because the window sites go, and lower each instruction count that fell to CI's figure, with the before and after table in the PR body; no count may rise - see WP80 S11
        status: pending
  - id: s12-route-handles
    title: WP80 S12 — typed route handles, Result param and field reads, HttpHandler.take answers null, 400-then-200 for file-server and prefork-server
    goal: Router.add hands back a typed route handle that Router.use, paramCount and HttpServer.streamBody take, so an unnamed route is refused at build time again; the param and field reads answer a Result and HttpHandler.take answers null, so tests/std-panics.json keeps no kept entry for HttpHandler.take, HttpRequest.paramBound, HttpRequest.valueBound or HttpServer.streamBody; file-server and prefork-server each answer a malformed request 400 and serve the next one 200; no instruction count rises.
    verification: node tests/run.js std-panics && node tests/run.js instructions && node tests/run.js performance && node tests/run.js net && node tests/run.js net_static && node tests/run.js http-app && node tests/run.js link && NISH=build/nish bash scripts/smoke.sh && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check && node tests/nish-cmp.js --no-sidecars
    issue: 2535
    todos:
      - id: s12-handle
        content: Make Router.add (std/net/router.ts) answer a typed route handle or its ROUTER_* code, and make Router.use, Router.paramCount and HttpServer.streamBody (std/net/http-server.ts) take that handle, so a route id the router did not hand out cannot be written; tests/link/net_router_use_unknown becomes a build-time refusal again (expected.code 1) and the HttpServer.streamBody kept entry goes - see WP80 S12
        status: pending
      - id: s12-reads
        content: Replace the panicking param and field accessors of HttpRequest (std/net/handler.ts paramBound and valueBound, and HttpServerRequest.checkParam in std/net/http-server.ts) with Result forms built on tryParamBound and tryValueBound, update every caller (examples/http-app, std/net/static.ts, bench and tests/link programs), and drop both kept entries - see WP80 S12
        status: pending
      - id: s12-take
        content: Make HttpHandler.take (std/net/handler.ts) answer HttpRequest or null when no request is ready instead of panicking, update its callers, and drop its kept entry - see WP80 S12
        status: pending
      - id: s12-serve-checks
        content: Add tests/run.js checks that file-server and prefork-server, built without --allow-panics, answer a malformed request line 400 and the next request 200, mirroring the http-app check (net_static app, tests/run.js ~:48750) - see WP80 S12
        status: pending
      - id: s12-tests
        content: Add tests/link cases for each new answer path (a handle from another router refused, an out-of-arity param read answering Err, a field read answering Err, take answering null) that fail when the guard is removed, and extend net_http_direct_strict to call take and the new reads strictly - see WP80 S12
        status: pending
      - id: s12-docs
        content: Update the doc comments, docs/guide/using-nish/api-server.md and networking.md for the new signatures, fix the stale serveHandler panic wording in std/net/static.ts, regenerate the pinned std/net line numbers, the checked goldens and docs/reference, and add the nish-cmp DECLARED and file exit entries the PR's IR moves and flips need - see WP80 S12
        status: pending
      - id: s12-ratchet
        content: Lower tests/std-panics.json to the new exact per-module counts (the four kept entries go) and lower each instruction count that fell to CI's figure, with the before and after table in the PR body; no count may rise - see WP80 S12
        status: pending
  - id: s13-fixup
    title: WP80 S13 — fix-up for S12's gaps, take in the strict case, serveHandler without a panic, an unforgeable RouteHandle
    goal: net_http_direct_strict takes its request with HttpHandler.take and builds without --allow-panics; StaticFiles.serveHandler delegates to tryServeHandler so it holds no panic and no doc says it panics; networking.md names addRoute, RouteHandle and take; a RouteHandle cannot be built outside std/net/router.ts (a tests/link negative refuses it) or the gap is recorded; Router.add and the plain param and field reads keep their signatures; no count in tests/std-panics.json or bench/instructions.json rises.
    verification: node tests/run.js std-panics && node tests/run.js instructions && node tests/run.js performance && node tests/run.js net_static && node tests/run.js net_router && node tests/run.js net_http_direct_strict && node tests/run.js link && NISH=build/nish bash scripts/smoke.sh && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check && node tests/nish-cmp.js --no-sidecars
    issue: 2546
    todos:
      - id: s13-take
        content: Make tests/link/net_http_direct_strict get its request with HttpHandler.take (handling its null answer) instead of h.next(), still building without --allow-panics - see WP80 S13
        status: pending
      - id: s13-serve-handler
        content: Make StaticFiles.serveHandler (std/net/static.ts) delegate to tryServeHandler so it holds no panic, document what it answers on the handler's Err, drop the "Panics where" doc wording, and pin the Err answer with a tests/link/net_static case that fails when the guard is removed - see WP80 S13
        status: pending
      - id: s13-handle
        content: Make RouteHandle (std/net/router.ts) impossible to build outside the router, so only the router hands one out (Router.addRoute, notFound and methodNotAllowed), with a tests/link negative that refuses new RouteHandle(r, n) at build time; if Nish cannot express that without a src/ change, record the gap in this plan's S13 section and the PR body and keep the run-time false/-1 pin in tests/link/net_router - see WP80 S13
        status: pending
      - id: s13-docs
        content: Update docs/guide/using-nish/networking.md (and static-files.md and http-router.md where they show the changed calls) for addRoute, RouteHandle, take and the reads; regenerate the pinned std/net line numbers, the checked goldens and docs/reference; add the nish-cmp DECLARED and file exit entries the PR's IR moves and flips need; lower tests/std-panics.json to the new exact counts - see WP80 S13
        status: pending
---

# WP80 — std panic-free for threads, CLI, sync and the HTTP/1 server stack

## Context

std/ holds 2010 distinct unproven, non-OOM, non-call, non-unchecked panic sites in the modules this package owns (counts as of 071ed014; the std-panics ratchet of std-panic-free S1 holds them). This package removes or proves them, and unblocks the examples that opt out of panic checking today: api-cli, tasks, histogram, histogram-atomic, merge-patch, prefork-jobs, file-server, prefork-server and http-app. Counts per module: threads 41, json-typed 23, cli-args 170, cli-flags 36, cli 6, sync/ring 139, sync/shm 7, bytes 33, net/buffer-pool 10, net/prefork 58, net/http1-codec 298, net/http-fields 45, net/url 96, net/http-compress 20, net/http1-server 166, net/http-server 420, net/handler 171, net/serve 140, net/router 131. Its first todo adds instruction-count benches for the HTTP/1 parse and write path and the rest, baselined before any site changes; no PR may raise a count.

Examples unblocked: api-cli, tasks, histogram, histogram-atomic, merge-patch (S1); prefork-jobs (S2); file-server and prefork-server (S2 to S4); http-app (S5). The diagnostic names only the first site per call, so more can appear after a fix.

## Rules every stage of this package follows

1. **A std panic goes in this order, and std keeps no `misuse`.** Where no panic applies, remove or prove each site the way #2103 did. No `nish:unsafe`, and no made-up-value guard (`if (i < len) x[i] else 0` invents a value and hides the bug).
   1. **A compile error, wherever the compiler can know.** Types: an `enum` parameter instead of an `i32` code, a `readonly` field, a builder or handle type (a typed route handle, a typed flag handle). Caller contract: the check stays in the callee in a shape the checker reads at each call (the `contract`, `window` and fault rules in `docs/LANGUAGE.md`), so a literal or constant argument proves it and any other call sits behind the caller's guard or is refused at build time. Total: the call gets a defined meaning. Comparisons against a constant and fault checks on a literal config are WP96 (#2499): S1 (#2500) and S2 (#2501).
   2. **A `Result`** (or an error code, `null` or `false` where the module already answers that way) wherever the value comes from runtime data, state or timing: a window computed from a length, a stream id, call order on a live object, a handle that can go stale, the environment.
   3. **No `misuse`.** A route parameter index past the route's arity is a typed route handle, and a read of an undeclared flag is a typed flag handle.

   A slice, index, overflow or array-length site is a proof first; one the prover cannot reach is a prover gap and stays counted until the prover catches up, never `misuse` or `kept`. A stage whose sites need WP96 S1 or S2 waits for it; the type, total and Result work starts now. A wrap is spelled, never cast (owner's rule; `CLAUDE.md`, "A wrap is spelled, never cast"): no site is cleared by casting `i32` or `i64` arithmetic through `u32` or `u64` so that it wraps (`toI32(toU32(a) + toU32(b))`). Where the wrap would hide an overflow, prove the bound or return a Result. Where wrapping is the algorithm's answer (a hash multiply, a counter mod 2^32), write `wrappingAdd`, `wrappingSub` or `wrappingMul` from `nish:unsafe`, the one `nish:unsafe` use this rule allows, so every deliberate wrap is greppable. A value that is `u32` or `u64` all the way through wraps by its type and needs neither.
2. Each PR lowers `tests/std-panics.json` to the new exact counts (`node tests/run.js std-panics` fails on a fall that is not written back).
3. Drop every opt-out the PR makes unneeded: the example's header comment, its `// smoke: args --allow-panics`, the guide markers and their sentences. The stale opt-out check (`node tests/run.js performance`) fails otherwise.
4. Regenerate every pinned `std/<file>.ts:LINE:COL` (`tests/link/*/expected.caps.json`, `tests/wordings/*.err`, `docs/reference/diagnostics/`; grep `std/<file>.ts:[0-9]`), the checked goldens (`node tests/self/goldens.js --update`) and the reference (`node scripts/gen-reference.mjs`).
5. Declare nish-cmp moves: `DECLARED` entries in a file of its own under `tests/nish-cmp/` for every corpus program whose IR moves, and `file: "exit"` entries for a program that flips between refused and compiled or calls a new `std/` export (the seed refuses it). Run nish-cmp locally with `MAX_ROWS` raised in an uncommitted scratch copy to see every row.
6. Performance must improve as the work goes. A PR that removes a panic site may not raise any count in `bench/instructions.json` (`CLAUDE.md`, "Definition of done"); a count that falls is lowered in that PR. Where a proof needs a slower form, teach the prover instead, as #2303 did for `new Array` lengths and slice ranges; only where that cannot be done is the raise recorded in the file's `raises`, with a measured reason (`node bench/run.mjs --instructions --update --raise <row> --why "..."`; `bench/README.md`, "Raising a baseline"). CI's `lint` job compares every row against the merge-base's file and fails on a raise `raises` does not record. Every new or lowered count is taken from the table CI's runner prints (the instructions check in the bench shard), never from a local cachegrind run, and `bench/instructions.json` is never lowered from a local run. Each PR body shows the before and after table.

## Stages

### S1 — what S1 leaves of threads, json-typed and cli-args, with cli-flags and cli

The sites S1 of std-panic-free leaves in std/threads.ts, std/json-typed.ts and std/cli-args.ts, and the sites in std/cli-flags.ts and std/cli.ts, are removed or proved, so api-cli, tasks, histogram, histogram-atomic and merge-patch build without --allow-panics. The bench programs this package needs land first and are baselined.

Sites as of 071ed014 (276): threads 41, json-typed 23, cli-args 170, cli-flags 36, cli 6. Kinds: index 167, overflow 53, panic 48, array-length 4, slice 4.

Explicit panics to fix, not kept (their reasons were internal invariants or unreachable guards, not a contract the doc states): `editDistance (cli-args)`.

### S2 — sync/ring, sync/shm, bytes, buffer-pool and prefork

The sites in the ring buffer, shared memory, byte helpers, buffer pool and prefork supervisor are removed or proved, so prefork-jobs builds without --allow-panics and the prefork half of prefork-server is clear.

Sites as of 071ed014 (247): sync/ring 139, sync/shm 7, bytes 33, net/buffer-pool 10, net/prefork 58. Kinds: overflow 152, index 59, panic 27, ffi-nul 3, slice 3, array-length 2, ffi-null 1.

### S3 — the HTTP/1 wire layer, http1-codec, http-fields, url and http-compress

The HTTP/1 parser, header fields, URL and response compression sites are removed or proved; parse errors become a Result value the server already maps to a 400, never a made-up default.

Sites as of 071ed014 (459): net/http1-codec 298, net/http-fields 45, net/url 96, net/http-compress 20. Kinds: overflow 319, index 107, panic 12, array-length 11, slice 10.

### S4 — the HTTP/1 server, http1-server and http-server

The two largest server modules are cleared, so file-server and prefork-server build without --allow-panics once S2 and S3 are in.

Sites as of 071ed014 (586): net/http1-server 166, net/http-server 420. Kinds: overflow 261, index 236, panic 47, array-length 27, slice 5, divide 5, pop 3, io-exit 2.

Explicit panics to fix, not kept (their reasons were internal invariants or unreachable guards, not a contract the doc states): `HttpServer.carry`, `HttpServer.h1Of`, `HttpServer.h2cOf`, `HttpServer.h2Of`, `HttpServer.h3Of`, `Http1Connection.respondEncoded`, `HttpHandler.put`.

### S5 — the handler, serve and router layer

handler, serve and router are cleared, so http-app builds without --allow-panics.

Sites as of 071ed014 (442): net/handler 171, net/serve 140, net/router 131. Kinds: index 209, overflow 154, array-length 40, panic 25, slice 9, divide 4, pop 1.

### S6 — fix-up: remaining std sites, fallen bench counts, the six example opt-outs

Added on the owner's decision on #2204: the `src/` prover gaps the earlier stages hit are their own work (#2206 atomic element index, #2207 type-only `new Array<T>(n)` length, #2208 `String.fromBytes`/`netRead` slices), and this stage follows them. It clears what S1–S5 left outside those gaps, lowers the instruction counts that fell during the package to CI's figures, and drops the six opt-outs (histogram-atomic, merge-patch, prefork-jobs, file-server, prefork-server, http-app) once the prover proves their sites.

The rule-6 exception taken on #2204 is closed. The router rework (plain guards and clamps in place of wrap helpers, so router.ts keeps only its six kept explicit panics) raised std-router by about 4.3% of instructions; stages S2 (pass bounds across `while` loops), S3 (exit facts across calls to private methods) and S5 (the router's layout) of the router prover perf plan won it back. Main now holds 148,631,405 instructions (commit b25fb1ef, CI's printed figure, no `raises` entry), below the pre-sweep 155,580,314.

## WP80 S7 — window contracts for std/bytes's fixed-width getters and setters, freeing the byte-order guide snippet

Split from S6 (#2209) on the owner's decision of 2026-11-27. #2321 made a window guard a contract: a call to a free `void` function whose body is exactly `const size: i32 = toI32(buf.length)` then `if (off < 0 || len < 0 || off > size || len > size - off) { panic(m) }` has its check recorded at the call, and a caller that tests the window proves it there (`docs/LANGUAGE.md`, the `window` contract; `tests/link/window_contract_*`). std/bytes does not use that shape yet, so its checks stay inside the module and every caller answers for them.

What still opts out on 09a6f22a8, and why:

- **`examples/merge-patch.ts`**: its only remaining site is the lead-byte read in `bytesUtf8End` (std/bytes.ts:592:27). A guard inside the walk cost +0.45% on std-json-typed, over its tolerance, so the fix puts the window check at the walk's entry, as a contract, and proves the walk from it, leaving the loop as it is.
- **The byte-order snippet** in `docs/guide/using-nish/standard-library.md` (its `allow-panics` marker cites `std/bytes.ts`): it calls `getU32BE`, `setU32LE` and `getU16LE` (std/bytes.ts:125, :273, :92). The prose after it says a guard in your own loop, such as `off + 3 < b.length`, does not yet remove these checks. That sentence changes to show the guard that now does.

The diagnostic names only the first site per call, so more std/bytes sites may appear after each fix. Rule 6 holds: no count in `bench/instructions.json` may rise, std-json-typed included.

**Narrowed on the owner's decision on #2128.** The first attempt (#2369) found two gaps. First, the getters are arrow consts that index inline, and `noteWindowForward` forwards only from a method whose guard arguments are named parameters (`src/contracts/window.ts:262`, `:304`), so S10 does that prover work first. Second, proving `bytesUtf8End` cost +0.436% on std-json-typed, over its tolerance. S7 is now the fixed-width getters, the setters and the byte-order snippet. It is built after S10 merges, from a fresh `main`. merge-patch keeps its opt-out, and its header names that cost. #2369 is closed unmerged; S7 starts from `main`, not from its branch.

Owns: `std/bytes.ts`, the callers of its getters and setters that a pin or a proof moves (the DNS and postgres call sites among them), `docs/guide/using-nish/standard-library.md`, `examples/merge-patch.ts`, and its own entries in the shared files.

## WP80 S9 — what http-app still reaches in handler, static, router, http-compress and http1-codec, freeing http-app

Added on the owner's decision on #2128 and re-sorted under the panic order of rule 1: a compile error where the compiler can know, then a `Result`, and no `misuse`. #2370 (S8) freed file-server and prefork-server. The 27 sites #2399 lists (`bytes.ts:635`, `handler.ts` 7, `router.ts` 7, `http-compress.ts` 9, `http1-codec.ts` 3) go as follows:

- **Router windows become a `Result`.** The window guards of `std/net/router.ts` answer a `Result` or a `try` twin, where `Router.match` and `paramCount` already have a checked form.
- **Route ids become typed route handles.** `Router.use` and `routerNoRoute` take a handle the router hands back, so an id outside the table cannot be written. No `misuse`, and no `--deny-misuse` link case.
- **http-compress windows become a `Result`**, and so does `HttpBodyDecoder`'s limit: `openHttpHandler` refuses a bad limit with its Result before it builds the decoder. If a `std/compress` site is still reached after that, the worker reports it and does not fix it (S11 owns gzip).
- **The chunk-size digit index (`std/net/http1-codec.ts:2536:5`) is a proof.** Where the prover cannot reach it, it answers a Result the server maps to a 400. It never gets a made-up value.
- **`copyBytes`'s range panic (`std/bytes.ts:526:5`)** is not reached: the `try` paths of `HttpHandler.wait` and `StaticFiles.tryServeHandler` call `tryCopyBytes`. `std/bytes.ts` belongs to S7, so this stage does not change it.
- **The param index is a typed route handle.** `req.param(2)` on a route whose pattern `/users/:id` has one parameter becomes a build error, because the handle carries the pattern's arity. Reading that arity at the call needs WP96 S2 (#2501), so this site waits for it; `tryParamStart` and `tryParamEnd` stay the `Result` forms for a computed index.

The type, `Result` and proof work starts now. Once http-app reaches no site, its opt-out header, its smoke args and the `ALLOW_PANICS` its `tests/run.js` build passes are dropped, along with the guide markers the stale opt-out check reports freed. There is no `src/` change in this stage; the compiler work is WP96. A new export is public std API, so it lands with its doc comment, `@param`, `@returns` and reference page.

**Residual scope (#2524, re-taken on c09eec5d).** #2402 and #2460 landed the first two passes. WP96 is done, so what is left is taken whole: the window sites of `std/net/router.ts`, `std/net/http-compress.ts` and `std/net/http1-codec.ts` and the call-order sites of `HttpHandler` answer a `Result` or a code through their `try` twins; `Router.use`, `routerNoRoute` and `HttpRequest.paramBound` take typed route handles; `HttpHandler.watch`, `httpSegments` and the three config constructors (`Router`, `HttpCompressor`, `HttpBodyDecoder`) become build-time refusals through the constant-bound contract and the fault rule. `copyBytes` is in scope here too. Where the checker cannot tie a handle to its pattern's arity, `paramBound` stays counted and the PR names the missing checker feature.

**What the residual pass did (#2399).** The route handles became constant-bound caller contracts rather than a new type: `Router.use` refuses a constant step outside 0 to 30 and `paramCount` a constant negative route at build time, and a computed id answers `false` or -1. `HttpRequest.paramBound` and `valueBound` stay counted: no checker feature carries a pattern's parameter count to the route index `add` answers. The `HttpCompressor` constructor's chain still reaches `std/compress/gzip.ts` and `checksum.ts` sites, which are S11's.

Owns: `std/net/handler.ts`, `std/net/static.ts`, `std/net/router.ts`, `std/net/http-compress.ts`, `std/net/http1-codec.ts`, `examples/http-app/**`, the guide pages of their markers (`docs/guide/using-nish/api-server.md`), and its own entries in the shared files. S9 runs at the same time as S10, and their Owns are disjoint.

## WP80 S10 — window contracts that forward from free functions, arrow consts and fixed-width lengths

Added on the owner's decision on #2128. Today `noteWindowForward` (`src/contracts/window.ts`) records a forward only for `ROLE_METHOD` (`:262`), and only when the guard's arguments are the method's named parameters (`:304`). std/bytes's fixed-width getters are arrow consts that index inline (`export const getU16LE = (b: u8[], off: i32): u16 => toU16(b[off]) | (toU16(b[off + 1]) << 8)`, `std/bytes.ts:92`). For S7 to move their checks to the caller, this stage makes three things hold:

1. A free function or arrow const whose first statement calls a window guard forwards the contract, as a method does today.
2. A literal integer length argument (`bytesWindow(b, off, 4)`) forwards as that constant, so a caller's `off + 4 <= b.length` test discharges it.
3. An index the forwarding body takes inside the guarded window (`b[off]` through `b[off + 3]` after a guard of length 4) is proved from the guard, so the body keeps no site of its own.

Each new shape gets its `tests/link/window_contract_*` case (proved and unproven), and each new refusal or diagnostic gets a negative. The `docs/LANGUAGE.md` window rule and its guide page are updated. The checked goldens, `docs/reference` and `docs/IR_COOKBOOK.md` are regenerated. Before pushing, the stage runs `node tests/run.js wasi` (with `WASI_SYSROOT=/usr`) and `node tests/run.js performance`. The rolling freeze holds: `src/` uses no construct the seed lacks. Rule 6 holds: no count in `bench/instructions.json` may rise.

Owns: `src/contracts/window.ts` and the `src/` files its change needs (`src/analysis/bounds.ts` if the in-window index proof lives there), `docs/LANGUAGE.md`'s window rule, its guide page, new `tests/link/window_contract_*` cases, and its own entries in the shared files. It touches no `std/` file.

## WP80 S8 — a checked HTTP/1 server config and constructor twins, freeing file-server, prefork-server and http-app

Split from S6 (#2209) on the owner's decision of 2026-11-27. It takes over S6's checked-twins todo, which never started, and the three server examples S6 could not free.

The blocker the three share is the cap check in the `Http1Connection` constructor (std/net/http1-server.ts:499:5, `http1ServerCheckCap`). `Http1Config` is a mutable class the connection stores as given, so no caller-side proof can show its caps are still good when the constructor runs. The fix is a config snapshot: a Result-returning constructor checks the caps once and keeps a copy nobody else can change, and a constructor twin takes only that snapshot. Letting a caller's proof discharge a constructor or contract panic in general is prover work, tracked separately in #2296; this stage does not wait for it.

Sites the examples reach on 09a6f22a8 (the first per call; more may appear after each fix):

| Example | Sites |
| --- | --- |
| `examples/file-server.ts` | http1-server.ts:499:5; `websocketIsUtf8`'s window check (std/net/websocket.ts:267:5), written inline rather than as a window guard; its own `write` at file-server.ts:126:23, of a length `fileReadAt` returned that nothing proves inside `served.window` |
| `examples/prefork-server.ts` | http1-server.ts:499:5; websocket.ts:267:5; `preforkSupervise`'s panic through `preforkWorkers` (std/net/prefork.ts:1392:5), where `tryPreforkWith` is the Result form `prefork-jobs` already uses |
| `examples/http-app/main.ts` | http1-server.ts:499:5; the `HttpHandler` limits check (`handlerCheckLimits`, std/net/handler.ts:934:7), where `openHttpHandler` is the Result form; the Router contracts `routerOutside` (router.ts:1289, :1290, from `Router.match`) and `routerNoRoute` (:1304, from `paramCount`); `staticReadAll`'s slice (std/net/static.ts:221:20) |

Each new export is public std API, so it lands with its doc comment, its `@param` and `@returns`, its reference page and a guide mention (`docs/guide/using-nish/networking.md`, `docs/guide/using-nish/api-server.md`). The `tests/run.js` builds of file-server and http-app pass `ALLOW_PANICS` today; they drop it with the headers. The prefork snippets in `networking.md` keep their markers unless the stale opt-out check reports them freed.

`examples/multi` builds strict: its `square` answers a `Result`, with the overflow in the `Err` arm. The owner's later decision for the examples-strict run (#2385, `.claude/plans/examples-strict.plan.md`) replaced the earlier one to keep `--allow-panics` there.

## WP80 S11 — gzipWindow answers GZIP_ERR_WINDOW, the gzip limit and max become caller contracts

Added on the owner's decision on #2399 and re-sorted under rule 1 on #2450. One site is left outside S9's scope: the panic in `gzipWindow` (`std/compress/gzip.ts`), which every gzip entry point reaches and which `examples/http-app/main.ts` still names in its opt-out. gzip already answers `GZIP_ERR_*` codes, so the window is a runtime value and takes the `Result` tier, not a respelled guard and not `misuse`:

- **`gzipWindow` becomes `GZIP_ERR_WINDOW`** from `GzipCompressor.compress`, `GzipFixedCompressor.compress`, `GzipDecompressor.decompress`, `GzipReader.feed` and `GzipReader.read`, and from the `GzipWriter` calls that reach it. The window call sites drop out of `tests/std-panics.json`, so the count falls instead of rising by 10. http-compress's `tryDecode` maps the code.
- **The `limit` and `max` checks become caller contracts against a constant.** `GzipDecompressor.decompress`'s `limit` and `GzipReader.constructor`'s `max` stay in the callee in the shape the checker reads at each call. Comparisons against a constant are WP96 S1 (#2500), so these two sites wait for it and stay counted as unproven until it lands.

Once http-app reaches no site, its opt-out header, its `// smoke: args --allow-panics`, the `ALLOW_PANICS` its `tests/run.js` build passes and the guide markers and sentences the stale opt-out check reports freed are dropped. There is no `src/` change. Rule 6 holds: no count in `bench/instructions.json` may rise.

Owns: `std/compress/gzip.ts`, `std/net/http-compress.ts` (only the `tryDecode` mapping), `examples/http-app/**`, `docs/guide/using-nish/api-server.md`, and its own entries in the shared files (`tests/run.js`, `tests/allow-panics.js`, `tests/std-panics.json`, `tests/nish-cmp.js`, the pinned `std/compress/gzip.ts:LINE:COL` quotes, the checked goldens, `docs/reference/`).

## WP80 S12 — typed route handles, Result param and field reads, HttpHandler.take answers null, 400-then-200 for file-server and prefork-server

Added on the owner's decision on #2535 (comment 7272085052), which called it S10; S10 and S11 were already taken, so it is filed as S12. S9's acceptance (tracking #2524) found four `kept` caller-contract entries left in `tests/std-panics.json` (`HttpHandler.take`, `HttpRequest.paramBound`, `HttpRequest.valueBound`, `HttpServer.streamBody`), an unnamed in-range route that compiles and answers `false` or -1 (`tests/link/net_router_use_unknown`, exit 1 → 0), and a 400-then-200 check for http-app only. This stage closes those, under rule 1's order: a compile error where the compiler can know, then a `Result`, and no `misuse`.

- **A typed route handle.** `Router.add` answers a handle (or its negative `ROUTER_*` code) instead of a bare `i32`, and `Router.use`, `Router.paramCount` and `HttpServer.streamBody` take the handle, so an id the router did not hand out cannot be written. `net_router_use_unknown` is a build-time refusal again. `Router.match` answers the handle it matched. The handle type is public std API.
- **Param and field reads answer a `Result`.** The checker cannot carry a pattern's arity to its handle (S9's finding), so on the owner's answer in `/plan` the panicking accessors behind `paramBound` and `valueBound` go and the reads answer a `Result`, built on the existing `tryParamBound` and `tryValueBound`. `HttpServerRequest.checkParam` follows. Every caller (`examples/http-app`, `std/net/static.ts`, the bench and `tests/link` programs) is updated in the same PR.
- **`HttpHandler.take` answers `null`** when no request is ready, as `next()` already does internally, instead of panicking.
- **400-then-200 for file-server and prefork-server.** Each gets a `tests/run.js` check that sends a malformed request line, reads a 400, then sends a good request on a new connection and reads a 200, as the http-app check does.

`HttpCompressor` stays a named gap: its chain reaches `std/compress` sites (`Deflater`'s level panic, a `checksum.ts` site) outside WP80, and the compress work owns them. The stale `serveHandler` panic wording in `std/net/static.ts` is fixed here. There is no `src/` change. Rule 6 holds: no count in `bench/instructions.json` may rise.

Owns: `std/net/router.ts`, `std/net/handler.ts`, `std/net/http-server.ts`, `std/net/static.ts`, `examples/http-app/**`, `examples/file-server.ts`, `examples/prefork-server.ts`, `docs/guide/using-nish/api-server.md`, `docs/guide/using-nish/networking.md`, the `tests/link/net_*` cases it adds or changes, and its own entries in the shared files (`tests/run.js`, `tests/std-panics.json`, `tests/nish-cmp.js`, the pinned `std/net/*.ts:LINE:COL` quotes, the checked goldens, `docs/reference/`, the `bench/` programs that call the changed APIs).

## WP80 S13 — fix-up for S12's gaps, take in the strict case, serveHandler without a panic, an unforgeable RouteHandle

Added on the owner's decision on #2546 (2026-11-30, via `/decide`): a small fix-up stage, no breaking change. S12's acceptance (tracking #2538) found criteria 2, 3, 4 and 7 only partly met. The owner accepted `addRoute` beside `Router.add`, and codes from the plain `param`, `paramDecimal` and `paramIs` reads beside the `try*` reads, so neither signature changes here. What this stage closes:

- **`take` in the strict case.** `tests/link/net_http_direct_strict` gets its request from `HttpHandler.take`, handles its `null`, and still builds without `--allow-panics`.
- **`serveHandler` without a panic.** `StaticFiles.serveHandler` delegates to `tryServeHandler`, so its `panic(planned.error)` and the "Panics where …" doc go. What it answers on the handler's `Err` is documented and pinned by a `tests/link/net_static` case that fails when the guard is removed.
- **The guide.** `docs/guide/using-nish/networking.md` shows `addRoute`, `RouteHandle`, `take` and the reads.
- **An unforgeable `RouteHandle`, if the language allows it.** Only the router hands one out (`Router.addRoute`, `notFound` and `methodNotAllowed`), and a `tests/link` negative refuses `new RouteHandle(r, n)` at build time. If Nish cannot say that without a `src/` change, this section records the gap and the run-time `false`/-1 pin in `tests/link/net_router` stays.

There is no `src/` change. Rule 6 holds: no count in `bench/instructions.json` may rise.

Owns: `std/net/static.ts`, `std/net/router.ts` (only `RouteHandle`'s construction and its doc), `tests/link/net_http_direct_strict/**`, `tests/link/net_router*/**` (new negatives named `net_router_*`), `tests/link/net_static/**`, `docs/guide/using-nish/networking.md`, `docs/guide/using-nish/static-files.md`, `docs/guide/using-nish/http-router.md`, this plan file, and its own entries in the shared files (`tests/run.js`, `tests/std-panics.json`, `tests/nish-cmp.js`, the pinned `std/net/*.ts:LINE:COL` quotes in `tests/link/*/expected.caps.json`, `tests/link/*/expected.panics`, `tests/wordings/*.err` and `docs/reference/diagnostics/`).
