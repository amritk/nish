---
name: WP48 — 32-bit references for linked classes
overview: Stages 4 and 5 of the compact-class work are open, plus two acceptance follow-ups (the pre-merge sibling.ts measurement, and nish-cmp comparing no compact program). They finish the user-facing ports and the survey of the compiler's and std/'s own classes.
spec: docs/wp48-ref32-classes.md
priority: 40
issue: 1893
stages:
  - id: s4a-measure-sibling
    title: WP48 S4a — measure ptr-range on sibling.ts on the merged runtime
    goal: §5.4 of the design note records sibling.ts at 400k and 4M with both a median-band and a widest-band verdict taken on main after abbdca8f, replacing the pre-merge figures.
    verification: NISH=build/seed/bin/nish node bench/wp48-refs/range.mjs --rounds 21 --sizes 400000,4000000 && WASI_SYSROOT=/usr node tests/run.js wasi && node tests/run.js performance && npm run lint && node docs/check-links.mjs
    status: pending
    issue: 1718
    todos:
      - id: s4a-run
        content: Run bench/wp48-refs/range.mjs with 21 rounds at 400000 and 4000000 on current main — see WP48 S4a
        status: pending
      - id: s4a-record
        content: Replace the pre-merge sibling.ts figures in docs/wp48-ref32-classes.md §5.4 with both band verdicts and the command — see WP48 S4a
        status: pending
      - id: s4a-wasi
        content: Confirm node tests/run.js wasi and node tests/run.js performance pass on main and say so in the PR body — see WP48 S4a
        status: pending
  - id: s4b-nish-cmp-compact
    title: WP48 S4b — nish-cmp compares compact programs, and the based ref32 decode runs once
    goal: nish-cmp's IR comparison covers the compact corpus programs (or DECLARED entries name each moved one), and the based-shape debugger decode has been run on a non-linux-gnu target.
    verification: NISH_BOOTSTRAP=build/seed/bin/nish node tests/nish-cmp.js --no-sidecars && NISH_BOOTSTRAP=build/seed/bin/nish node tests/nish-cmp.js && node tests/run.js compact && node tests/run.js ci-scope && npm run lint && npm run lint:dead && node docs/check-links.mjs
    status: pending
    issue: 1843
    todos:
      - id: s4b-run-nosidecars
        content: Run tests/nish-cmp.js --no-sidecars against the latest release seed and record which compact programs it compares — see WP48 S4b
        status: pending
      - id: s4b-declared
        content: Add the CI lane that runs tests/nish-cmp.js --no-sidecars (owner's decision on #1843), and narrow DECLARED entries in tests/nish-cmp.js for the IR that stages 2b, 2c and 3 moved — see WP48 S4b
        status: pending
      - id: s4b-based-decode
        content: Add a macOS CI job (macos-latest, as sha256-macos does) that builds a compact list and walks it with tools/lldb/ref32.py (and gdb if the runner has one), so the based decode runs on a non-linux-gnu target; say at docs/guide/language/compact-classes.md:310 that forcing `based` on Linux does not decode the same chain — see WP48 S4b
        status: pending
  - id: s4-ports
    title: WP48 S4 — the goose tree programs, sibling.ts and the guide's memory page say what the rule picks
    goal: bench/goose tree programs, bench/wp48-refs/sibling.ts and docs/guide's memory page state what the rule picks and when to override it with implements Wide.
    verification: node tests/run.js cli && node docs/check-links.mjs && npm run lint
    status: completed
    issue: 1900
    todos:
      - id: s4-goose
        content: Update the bench/goose tree programs to rely on the rule and show nish --explain-layout output — see WP48 S4
        status: completed
      - id: s4-sibling
        content: Port bench/wp48-refs/sibling.ts to the rule's default and keep its command in the note — see WP48 S4
        status: completed
      - id: s4-guide
        content: Write the compact-classes section of the guide's memory page (rule, implements Compact, implements Wide, --compact off, --explain-layout) in docs/guide/ — see WP48 S4
        status: completed
  - id: s5-inside-nish
    title: WP48 S5 — which of the compiler's and std/'s own classes the rule picks
    goal: A survey with measurements (self-build peak RSS and time, std/ benches) lists the classes the rule picks and misses in src/ and std/, with implements Compact or Wide added where the measurement disagrees.
    verification: npm run check && node tests/run.js compact && node tests/run.js explain_layout && node tests/nish-cmp.js && node tests/nish-cmp.js --no-sidecars && WASI_SYSROOT=/usr node tests/run.js wasi && node tests/run.js performance && node bench/run.mjs --instructions --check && node scripts/gen-reference.mjs --check && node examples/break-web/build.mjs --check && NISH=build/nish bash docs/cookbook/regen.sh --check && npm run lint && npm run lint:dead && node docs/check-links.mjs
    status: pending
    issue: 1902
    todos:
      - id: s5-survey
        content: Run nish --explain-layout over src/ and over the nish-cmp corpus's std/ imports and tabulate picked and left-wide classes — see WP48 S5
        status: pending
      - id: s5-measure
        content: Measure the compiler's self-build peak RSS and time and the std/ benches with and without the picks — see WP48 S5
        status: pending
      - id: s5-markers
        content: Add implements Compact or Wide where the measurement disagrees with the rule; in src/ only after the release that ships the markers — see WP48 S5
        status: pending
---

# WP48 — 32-bit references for linked classes

## Context
Stages 1, 2a, 2b, 2c, 3 and 6 and the design are done ([design note](../../docs/wp48-ref32-classes.md)); stage 3's rule is being turned on by the /feature run tracked in #1776 (plan `.claude/plans/wp48-s3-rule.plan.md`, not edited here). Open are stages 4 and 5 and two acceptance follow-ups. Spec: [design note](../../docs/wp48-ref32-classes.md).

## WP48 S4a — measure ptr-range on sibling.ts on the merged runtime
Spec: [§5.4](../../docs/wp48-ref32-classes.md#54-stage-1s-runtime-measured). Issue #1718 is this stage: the recorded sibling.ts runs (400k at -2.8% against a 24.8% band, 4M at +1.0% against 15.1%) predate main's in-place array growth (#1697) and RT-58's realloc guard, and the widest-band definition cannot see a regression under about 15%. Run the recorded command once on main, record both band verdicts, and confirm `wasi` and `performance` pass on main (the PR body of the stage 1 merge misreported `src/` as untouched and a local `wasi` run had 49 failures, likely the container's sysroot).
**Owns:** `docs/wp48-ref32-classes.md` · `bench/wp48-refs/**`

## WP48 S4b — nish-cmp compares compact programs, and the based ref32 decode runs once
Issue #1843 is this stage. Part A: CI's nish-cmp runs with sidecars, where released and HEAD both refuse every `implements Compact` class (NL4020/NL4021), so no compact corpus program's IR is compared; #1782 moved `compact_list`, `compact_copies`, `compact_no_stack`, `perf_padding_compact` and added `compact_tbaa` with no `DECLARED` entry, and stage 2c's entry excuses three programs whole. Part B: the gdb and lldb decode of a based link has never run off Linux, and forcing `based` on Linux does not decode the same chain (`nish_ref_base` is the mapped range there). The rule run in #1776 will move more compact IR, so coordinate with it.

### Decided (owner, via /decide, 2026-11-20, on #1843)
Add a `--no-sidecars` CI lane: CI also runs `node tests/nish-cmp.js --no-sidecars`, so `implements Compact` corpus programs are compared and future drift is caught. The IR that #1782 and stages 2b/2c/3 moved still needs its `DECLARED` entries under the existing rule. Part B (a macOS gdb/lldb `ref32` check) is unaffected. A step in the existing `nish-cmp` job is the smallest lane; a new job also moves `scripts/ci-scope.mjs`, its `ci-scope` checks and `docs/wp10-ci.md`. Part B's real check needs a non-linux-gnu debugger, which this container does not have, and the `nish-cmp` job is Linux-only (`docs/wp10-ci.md`): Part B is a new macOS job. That job also needs its `ci-gate` `needs` entry, a lane in `scripts/ci-scope.mjs` (as `sha256_macos` has), a `docs/wp10-ci.md` row, possibly `tests/ci-scope/backtest-prs.json`, and the existing `tests/run.js` ci-scope pins that list the deferred lanes (`deferred.join() === "simd,sha256_macos,..."` and `deferredWhy`), which this stage may edit in place. A worker cannot run the macOS job locally: its first CI run on the PR is the evidence, and the PR body quotes it. The wrong claim ("forcing `based` on Linux decodes the same chain") was in #1782's body, not the repo: the guide gets one sentence saying it does not. This stage does not edit the design note (S4a and then S5 own it); its PR body records the result.
**Owns:** `.github/workflows/ci.yml` · `scripts/ci-scope.mjs` · `tests/ci-scope/**` · `docs/wp10-ci.md` · `tools/gdb/**` · `tools/lldb/**` · `docs/guide/language/compact-classes.md`

## WP48 S4 — the goose tree programs, sibling.ts and the guide's memory page say what the rule picks
Spec: [§8](../../docs/wp48-ref32-classes.md#8-stages), stage 4. Ports the `bench/goose` tree programs and `bench/wp48-refs/sibling.ts` and writes the guide's memory page section on when to override the rule. A user-facing change, so the `docs/guide/` page moves with it.
Likely files: `bench/goose/tree.ts`, `bench/wp48-refs/sibling.ts`, `docs/guide/` memory page.

## WP48 S5 — which of the compiler's and std/'s own classes the rule picks
Spec: [§8](../../docs/wp48-ref32-classes.md#8-stages), stage 5. Run #1776 covers the holder-only picks and the `P256ProjectivePoint` decision its survey found, and tightens test 3 of the rule; this stage starts from that result and measures the compiler's own classes (AST and type nodes, scopes, call graph) and `std/` classes (`HttpServerRequest`, `JsonTokenizer`, `Deflater`) on a self-build and the std benches. Markers in `src/` wait for the release that ships `implements Compact` and `Wide`.
Stage 3 has merged (#1776 closed), and the seed in `build/seed` (0.70.0) ships `implements Compact`, `implements Wide` and `--compact on|off`, so markers in `src/` are allowed now under the rolling freeze. Starts after S4a merges, because both edit the design note.
**Owns:** `src/**` · `std/**` · `docs/wp48-ref32-classes.md` · `bench/wp48-refs/**` · `bench/instructions.json` · `tests/cases/compact_*` · `tests/cases/explain_*` · `tests/link/**` · `tests/wordings/**` · `docs/security/**` · `examples/break-web/help.ts` · `docs/site/break/**` · `demos/manifest.json`

## Run notes

S4a and S4b run at the same time: their `Owns` are disjoint. S5 waits to start until S4a merges, because both edit `docs/wp48-ref32-classes.md`; S5 and S4b run at the same time. S4b owns `.github/workflows/ci.yml` and `scripts/ci-scope.mjs`, sensitive paths, so it ends as a reviewed PR awaiting a human merge. S5 becomes sensitive too if it puts a marker under `std/crypto/` or `std/net/`. No stage adds to a numbered registry, except that S5 takes a diagnostic code from `src/codes.ts` only if it adds one. S5 does not wait for S4b's `--no-sidecars` lane: it runs `node tests/nish-cmp.js --no-sidecars` locally and adds its own `DECLARED` entries. On `tests/run.js` every stage only appends, except S4b's in-place edit of the ci-scope deferred-lane pins.

**Shared (append-only):** `tests/run.js` · `tests/nish-cmp.js`

## Acceptance criteria

Derived from the plan's goals and the owner's decision on #1843, not given separately.

1. On main, §5.4 of `docs/wp48-ref32-classes.md` records `bench/wp48-refs/sibling.ts` at 400k and 4M, measured on a commit main can reach at or after abbdca8f, each size with a median-band and a widest-band verdict and the command that produced it; that command runs to completion on main.
2. `node tests/nish-cmp.js --no-sidecars` on main, against the latest release seed, exits 0, and no corpus program that declares `implements Compact` is reported as refused by both; each such program is compared equal or covered by a narrow `DECLARED` entry.
3. CI runs `tests/nish-cmp.js --no-sidecars` on a push to main and on pull requests that touch what it reads (a job or step visible in that push's Actions run).
4. A CI job on a macOS runner walks a compact list with `tools/lldb/ref32.py` (or gdb) in the based shape and checks the values it reads, and has passed at least once; the guide says forcing `based` on Linux does not decode the same chain.
5. On main the design note lists which of `src/`'s and `std/`'s classes the rule picks and which it leaves wide, with the compiler's self-build peak RSS and time and the std/ bench figures measured with and without the picks, each table naming a commit main can reach.
6. Every class the survey found the rule wrong about carries `implements Compact` or `implements Wide` on main, and `nish --explain-layout` on main reports for each the verdict the note records.
7. CI on main is green after the run's merges: every `test (…, shard N/9)` row, `nish-cmp`, the `--no-sidecars` lane and the macOS debugger job, and `ci-gate`.

