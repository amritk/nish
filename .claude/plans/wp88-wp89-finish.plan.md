---
name: Finish WP88 and WP89 — dns and release build strict, the game starter runs, the Windows gfx commands
overview: WP88 (#2214) has one open stage (S6, #2657) and an owner-added criterion (a `nish/release` program builds with `--deny-panics` alone); WP89 (#2235) has every stage merged and two buildable acceptance follow-ups (#3138, #3256). Four stages, four PRs. #3139 (a real-GPU bench run) is an owner action, not a stage.
priority: 250
labels: []
issue: 2214
stages:
  - id: s6-dns-results
    title: WP88 S6 — the kept contract panics in std/net/dns* answer a code, and http-get-json builds strict
    goal: std/net/dns.ts, dns-config.ts, dns-resolver.ts and dns-message.ts keep no explicit panic that FetchSyncClient.fetch reaches; each window or count a caller computes is answered through the function's error answer or proved; examples/http-get-json.ts drops --allow-panics.
    verification: npm run build && node tests/run.js http-get-json && node tests/run.js dns && node tests/run.js std-panics && node tests/run.js performance && node tests/run.js link && NISH=build/nish bash scripts/smoke.sh && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check && node tests/self/goldens.js && node tests/nish-cmp.js
    issue: 2657
    todos:
      - id: s6-dns
        content: Turn each kept panic in std/net/dns*.ts into an answered error or a proof, each new error arm reached by a tests/link case that fails without its guard; tests/std-panics.json lowered exactly; docs/security/dns.md rows
        status: pending
      - id: s6-example
        content: Drop examples/http-get-json.ts's opt-out header and smoke args and its tests/run.js ALLOW_PANICS build; file exit DECLARED entries for each flip
        status: pending
      - id: s6-markers
        content: Remove the dns reasons from the allow-panics markers in docs/guide/using-nish/networking.md and http-client.md, and the http-get-json section of #2495's scope
        status: pending
  - id: s7-release-strict
    title: WP88 S7 — a nish/release program builds with --deny-panics alone
    goal: A program in a package with no noPanic that imports nish/release and calls releaseLatest builds under the default --deny-panics with no error, pinned by a new tests/link case; the two sites it still reports after S6 (std/net/fetch.ts HttpBodyReader.read's window check and std/text.ts toFixed's digits check, both caller contracts) are removed by the panic order.
    after: [s6-dns-results]
    verification: npm run build && node tests/run.js std_release && node tests/run.js contract && node tests/run.js std-panics && node tests/run.js performance && WASI_SYSROOT=/usr node tests/run.js wasi && node tests/run.js link && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check && node tests/self/goldens.js && NISH=build/nish bash docs/cookbook/regen.sh --check && node tests/nish-cmp.js
    issue: 3294
    todos:
      - id: s7-cause
        content: Find why the two caller contracts stay the callee's in a nish/release build (an unproven call, a dispatched call, or an uncalled contract the checker still reports) and record it in the PR body
        status: pending
      - id: s7-fix
        content: Remove both sites by the panic order — a checker reading that holds the contract at its callers (src/panics.ts, src/caller-contract.ts) where that is the cause, else the function's existing error answer; never misuse, never a made-up value
        status: pending
      - id: s7-case
        content: tests/link/std_release_deny_panics (no --allow-panics, no noPanic) calling releaseLatest, failing when either fix is reverted; reference, goldens, ratchet, nish-cmp and guide moved
        status: pending
  - id: g1-starter-run
    title: WP89 — the game starter runs natively in the lavapipe lane (#3138)
    goal: tests/gfx/checks/game.js builds and runs examples/game-starter's game offscreen for a few frames, checks its exit status and a pixel of the last frame, and reads exit 77 (no GPU adapter) as a skip, as sprites-offscreen does; a mutant entry kills the check.
    verification: npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node tests/run.js "gfx checks"
    issue: 3138
    todos:
      - id: g1-program
        content: tests/gfx/game-starter-offscreen.ts drives examples/game-starter/game.ts offscreen on a fake clock for a few frames and prints its frame line and pixels
        status: pending
      - id: g1-check
        content: The check in nativeChecks plus a mutant that breaks the starter's first frame and expects the check to fail; docs/security/gfx.md row if it lists the starter
        status: pending
  - id: g2-windows-commands
    title: WP89 — gpu.md and gfx-games.md list the Windows gfx commands (#3256)
    goal: docs/guide/using-nish/gpu.md carries the cross-link command beside its fetch command, and gfx-games.md the triple, the fetch command and the link command, copied from cross-compiling.md's "A program that draws".
    verification: npm run lint && node docs/check-links.mjs
    issue: 3256
    todos:
      - id: g2-pages
        content: Add the commands to both pages, matching cross-compiling.md lines 220-226
        status: pending
---

# Finish WP88 and WP89

## Context

On `main` 89bdba94 (0.70.0; e0a77ddd after it bumps only dev dependencies):

- **WP88** (#2214): S1–S5 merged (#2602, #2607, #2621, #2628, #2629; run #2599). Acceptance criterion 7 is unmet: `examples/http-get-json.ts` still builds with `--allow-panics` because `FetchSyncClient.fetch` reaches the kept contract panics of `std/net/dns*` (dns.ts 4, dns-config.ts 21, dns-resolver.ts 11, dns-message.ts 4). S6 (#2657) carries it; its scope is in [`wp88-std-net-windows.plan.md`](wp88-std-net-windows.plan.md) → "WP88 S6".
- **The owner's added criterion** (comment on #2214, 2026-12-06): a program importing `nish/release` builds with `--deny-panics` alone, pinned by a `tests/link` case, with `std/text.ts:483` `toFixed` in scope. Measured on 89bdba94, such a program (a package with no `noPanic`) fails with 18 errors: 16 calls in `std/net/fetch.ts` (2370-2374, 3206-3278) that reach the dns* panics S6 removes, plus two sites reported as the module's own: `std/net/fetch.ts:416` (`HttpBodyReader.read`'s window check) and `std/text.ts:483` (`toFixed`'s digits check). Both are caller contracts in `src/caller-contract.ts`'s shapes, and no std module calls `toFixed`; a program importing only `nish/text` builds clean. So the two are a contract the checker leaves the callee's in this build, not a missing guard: S7 finds which and fixes it there.
- **WP89** (#2235): every stage merged; acceptance left #3138 (criterion 9, owner decided: add a run check), #3139 (criterion 10, a real-GPU figure: owner action) and #3256 (criterion 27, `needs-decision`).

Panic policy (#2214, owner): a compile error where the compiler can know (types, a caller contract, a total function), then a `Result` or error code for runtime data, never `misuse`. A prover gap stays counted and is named in the PR body.

## Rules every stage follows

1. The WP88 plan's "Rules every stage of this package follows" 1–7 bind S6 and S7.
2. S6 and S7 run one after the other: both edit `tests/run.js`, `tests/nish-cmp.js`, `tests/std-panics.json`, `std/net/fetch.ts`'s pins and the goldens. G1 and G2 run beside them.
3. S7 changes `src/` only if the cause is the checker; then it runs `node tests/run.js performance` and `WASI_SYSROOT=/usr node tests/run.js wasi`, and `src/` uses no construct the seed lacks.

**Shared (append-only):** `tests/run.js`, `tests/nish-cmp.js`, `tests/shard-costs.json`, `scalar.config.json`

## Stages

### S6 — the kept contract panics in std/net/dns* answer a code

**Owns:** `std/net/dns.ts`, `std/net/dns-config.ts`, `std/net/dns-resolver.ts`, `std/net/dns-message.ts`, `examples/http-get-json.ts`, `tests/link/net_dns*/**`, `tests/link/std_dns*/**`, every `tests/link/*` golden that pins a line of an owned file, `tests/wordings/**`, `tests/smoke/**`, `tests/std-panics.json`, `tests/self/goldens/checked/**`, `docs/reference/**`, `docs/guide/index.md`, `docs/guide/getting-started/**`, `docs/guide/language/**`, `docs/guide/using-nish/networking.md`, `docs/guide/using-nish/http-client.md`, `docs/guide/using-nish/calling-services.md`, `docs/guide/using-nish/tls-client.md`, `docs/guide/using-nish/oidc.md`, `docs/guide/using-nish/cli.md`, `docs/guide/using-nish/standard-library.md`, `docs/security/dns.md`, `docs/security/README.md`, `docs/wp*.md`, `docs/MASTER_PLAN.md`, `bench/instructions.json`

Scope as the WP88 plan's "WP88 S6" section.

### S7 — a nish/release program builds with --deny-panics alone

**Owns:** `std/net/fetch.ts`, `std/text.ts`, `std/release.ts`, `src/panics.ts`, `src/caller-contract.ts`, `tests/cases/*contract*/**`, `tests/link/*contract*/**`, `tests/link/std_release*/**`, `tests/link/net_fetch*/**`, every `tests/link/*` golden that pins a line of an owned file, `tests/wordings/**`, `tests/differential/**`, `tests/std-panics.json`, `tests/self/goldens/checked/**`, `docs/reference/**`, `docs/guide/index.md`, `docs/guide/getting-started/**`, `docs/guide/language/**`, `docs/guide/using-nish/networking.md`, `docs/guide/using-nish/http-client.md`, `docs/guide/using-nish/calling-services.md`, `docs/guide/using-nish/tls-client.md`, `docs/guide/using-nish/oidc.md`, `docs/guide/using-nish/cli.md`, `docs/guide/using-nish/standard-library.md`, `docs/LANGUAGE.md`, `docs/IR_COOKBOOK.md`, `docs/cookbook/**`, `docs/security/fetch.md`, `docs/security/release.md`, `docs/security/README.md`, `docs/wp*.md`, `bench/instructions.json`

Depends on S6. After S6 the release program's errors should be the two sites alone; re-measure first. `tests/link/std_release_no_panics` stays (it pins the `noPanic` route); the new case pins the default route.

### G1 — the game starter runs (#3138)

**Owns:** `tests/gfx/checks/game.js`, `tests/gfx/game-starter-offscreen.ts`, `examples/game-starter/native.ts` (header comment only), `docs/security/gfx.md`

The gfx lane runs on CI only (no SDL X11 dev packages here); the worker reads the `gfx (ubuntu-latest, lavapipe)` job for its result.

### G2 — the Windows gfx commands on the guide pages (#3256)

**Owns:** `docs/guide/using-nish/gpu.md`, `docs/guide/using-nish/gfx-games.md`

`Model: sonnet`. The owner picked option 1 on #3256 (2026-12-16): add the commands.

## Acceptance criteria

1. `build/nish examples/http-get-json.ts -o <dir>/` (no `--allow-panics`) builds with no error, its header has no opt-out, and `scripts/smoke.sh` builds it without `--allow-panics`.
2. `--emit-panics` on `examples/http-get-json.ts` reports no unallowed site in any `std/net/dns*.ts` module, and `tests/std-panics.json` keeps no `panic` for those four modules.
3. Each dns function that had a kept panic answers bad input through its documented error answer, pinned by a `tests/link` case or `tests/run.js` check that fails when the guard is removed; no answer is a made-up short read or zero count.
4. A program in a package with no `noPanic`, importing `nish/release` and calling `releaseLatest`, builds with no flag (`--deny-panics` default) and no error, pinned by a `tests/link` case with no `--allow-panics` in its args.
5. `std/text.ts`'s `toFixed` and `HttpBodyReader.read` keep no panic a program reaches through `nish/release`; neither answers through `misuse`.
6. `tests/gfx/checks/game.js` runs the linked game starter offscreen and checks its exit status and a pixel; a mutant breaking the starter fails the check; exit 77 is a skip.
7. `docs/guide/using-nish/gpu.md` shows the Windows cross-link command, and `gfx-games.md` the triple, `sh scripts/fetch-gfx.sh --target x86_64-w64-windows-gnu` and a `--link … --target x86_64-w64-windows-gnu` command.
8. No row of `bench/instructions.json` rises without a recorded `raises` entry; `bootstrap`, `lint` and every test shard are green on each merged head.
