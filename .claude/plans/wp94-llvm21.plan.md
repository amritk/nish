---
name: WP94 — move the toolchain from LLVM 18 to LLVM 21
overview: CI, the Dockerfiles, the install docs and every pinned measurement assume LLVM 18 (CI's ubuntu-latest jobs already run on the ubuntu-26.04 image and install its clang-18 18.1.8; the records were measured at 18.1.3), while Ubuntu 26.04 LTS ships LLVM 21 as its default. This package measures what 21 changes in a trial lane on ubuntu-26.04, makes the code correct under both, moves CI to ubuntu-26.04 and the install story to 21 in one PR (18 becomes best-effort) with every pinned output regenerated, then re-measures the security records that state clang 18 results.
priority: 290
labels: [ready]
issue: 2465
stages:
  - id: s1-trial-lane
    title: WP94 S1 — an LLVM 21 trial lane and a probe of what changes
    goal: One full suite run on LLVM 21 and one probe run say exactly which checks, layouts, library names and flags differ from LLVM 18, recorded in docs/wp94-llvm21.md, with nothing on the blocking path changed.
    verification: A workflow_dispatch run of llvm-next.yml on a main commit finishes all nine shards and uploads each shard's summary; scripts/llvm-probe.mjs prints its report under clang 21; docs/wp94-llvm21.md lists every failing check by section with its cause; node tests/run.js ci.yml and node tests/run.js ci-scope pass.
    issue: 2466
    todos:
      - id: s1-runner-images
        content: Confirm GitHub offers ubuntu-26.04-arm generally (ubuntu-26.04 is already ubuntu-latest, image 20261214.36.1 on main run 50744670251) and that clang-21 installs from the distro archive on both, and record both image versions in docs/wp94-llvm21.md — see WP94 S1, Decided
        status: pending
      - id: s1-workflow
        content: Add .github/workflows/llvm-next.yml, a dispatch-and-weekly lane outside ci-gate that runs on ubuntu-26.04, installs the distro's LLVM 21, links its tools by plain names and runs the nine test shards with their summaries uploaded — see WP94 S1
        status: pending
      - id: s1-probe
        content: Add scripts/llvm-probe.mjs, which diffs src/codegen/target.ts layouts and module flags against clang -S -emit-llvm, parses the seed's and the branch's IR with llvm-as, diffs llvm-tli-checker --dump-tli against src/capabilities/c-symbols.ts (both 18's and 21's) and reports wasm triple and default-feature warnings — see WP94 S1
        status: pending
      - id: s1-note
        content: Write docs/wp94-llvm21.md with the trial run's failures by tests/run.js section, the probe's report and the commit both ran at — see WP94 S1
        status: pending
  - id: s2-both-versions
    title: WP94 S2 — the code is correct under LLVM 18 and LLVM 21
    goal: Every failure S1 found that is not a pinned measurement is fixed in a form that passes under both versions, so the trial lane fails only in the pinned-output checks.
    verification: CI (still on LLVM 18) is green on the head; a llvm-next.yml run on the head fails only in the runtime-budget, wasm-size, instructions and wipe-count checks docs/wp94-llvm21.md lists as pinned; node tests/run.js c-symbols, wasi, ct_asm and "secret wipe survives -O2" pass locally on 18.
    issue: 2467
    todos:
      - id: s2-layouts
        content: Make src/codegen/target.ts write the data layout and module flags the installed clang expects, choosing by the major from cc --version only where S1 found 18 and 21 differ — see WP94 S2
        status: pending
      - id: s2-c-symbols
        content: Reserve in src/capabilities/c-symbols.ts every LLVM 21 TargetLibraryInfo name on the five CI triples that the S1 probe finds unreserved (issue 651's libm names are already reserved, PR #813), with a check that fails when one is dropped — see WP94 S2
        status: pending
      - id: s2-build-flags
        content: Fix each scripts/build.sh flag, triple or wasm-opt step S1 found warned about or behaving differently under clang 21 (wasm32-wasi, -mbulk-memory, the wasm-opt step after the -O link) — see WP94 S2
        status: pending
      - id: s2-ct-wipes
        content: Fix each ct_asm branch and each wipe that LLVM 21 introduces or drops, in code that also passes under 18 — see WP94 S2
        status: pending
      - id: s2-tool-names
        content: Replace the hard-coded -18 tool fallbacks in scripts/check-hardening.mjs (llvm-readelf-18, llvm-objdump-18) and tests/run.js (nine llvm-nm-18 sites, llvm-size-18, llvm-profdata-18) with one helper that tries the plain name, then -21, then -18, with a check that a PATH holding only llvm-nm-21 resolves and fails when the helper drops -21 — see WP94 S2
        status: pending
  - id: s3-switch
    title: WP94 S3 — CI, images and the install story move to LLVM 21
    goal: Every workflow, Dockerfile and the session hook install LLVM 21, every pinned measurement is regenerated from a clang 21 run, and the docs, the guide and the compiler's own install hints recommend 21.
    verification: Every test shard is green on the head with its skip count read; the new one-major check passes and fails on each of its mutants (a planted clang-18 in a Dockerfile, a planted llvm@18 in docs/INSTALL.md, a planted ubuntu-24.04 runs-on); the SBOM-major check fails when the read returns a fixed major; no bench/instructions.json rise lacks a raises entry; rebuild.yml passes against the latest release; npm run lint, npm run lint:dead, node docs/check-links.mjs and node scripts/gen-reference.mjs --check pass.
    issue: 2468
    todos:
      - id: s3-workflows
        content: Move every runs-on (ubuntu-latest, ubuntu-24.04, ubuntu-24.04-arm, and the runners in .github/seed-targets.json) to ubuntu-26.04 and ubuntu-26.04-arm (playground.yml excepted), every LLVM install in .github/workflows/*.yml, .github/actions/*, .claude/hooks/session-start.sh, the five Dockerfiles (to ubuntu 26.04) and bench/http1-e2e/run.sh to LLVM 21, with a tests/run.js check that every tracked install spelling names one major — see WP94 S3
        status: pending
      - id: s3-rebuild
        content: Make rebuild.yml's three install sites (Ubuntu, macOS and the ddc job) install the LLVM major the rebuilt release's SBOM records, read by a script with a check that fails when it returns a fixed major — see WP94 S3
        status: pending
      - id: s3-budgets
        content: Regenerate the tests/runtime-budgets.js ceilings, WASM_HOST_SIZE_BUDGETS and WASM_PLAIN_DIGESTS from clang 21 and move their docs/wp7-runtime.md and docs/wp50-wasm-host.md rows with the measurement — see WP94 S3
        status: pending
      - id: s3-instructions
        content: Regenerate bench/instructions.json under clang 21 and record each rise with --raise and a measured --why — see WP94 S3
        status: pending
      - id: s3-wipe-counts
        content: Regenerate the root counts in tests/wipes/index.js and the LLVM 18 wording in tests/wipes/*.js — see WP94 S3
        status: pending
      - id: s3-docs
        content: Move the install hints in src/compile.ts and scripts/build.sh, the tests/run.js DEGRADED banner, README, CONTRIBUTING, AGENTS.md, docs/INSTALL.md, the guide's installation and cli pages, .claude/node.md and .claude/orientation.md to LLVM 21, then regenerate the self goldens — see WP94 S3
        status: pending
      - id: s3-supply-chain
        content: Record the runner and base-image move to Ubuntu 26.04 in docs/security/supply-chain.md, with the new digest-pinned tests/interop/server.dockerfile base — see WP94 S3
        status: pending
  - id: s4-records
    title: WP94 S4 — re-measure the records that state clang 18 results
    goal: Each security record and design note that states a clang 18.1.3 measurement either carries the clang 21 figure or says it is historical and names its commit.
    verification: docs/security/ct-verification.md CT-16 states the clang 21 run of tests/ct-asm-runtime.js --fixtures with its commit; a ct-timing.yml dispatch on 21 is green on both arches and cited; the NATIVE_REFUSED text, scripts/build.sh, the cli guide page and tests/run.js agree; docs/security/README.md rows match the records' counts.
    issue: 2469
    todos:
      - id: s4-ct16
        content: Rerun node tests/ct-asm-runtime.js --fixtures at the CPUs CT-16 names under clang 21 and update CT-16 and the --cpu native refusal text in src/compile.ts, scripts/build.sh, docs/guide/using-nish/cli.md, docs/LANGUAGE.md (then node scripts/gen-reference.mjs) and tests/run.js — see WP94 S4
        status: pending
      - id: s4-ct-timing
        content: Dispatch ct-timing.yml on LLVM 21 on x86-64 and arm64 and cite the run in docs/security/ct-verification.md — see WP94 S4
        status: pending
      - id: s4-other-records
        content: Re-measure or mark historical the clang 18.1.3 figures in docs/security/runtime.md, crypto-bcrypt.md, c-import.md and the guide's c-import page — see WP94 S4
        status: pending
---

## Context

Every Linux job in [`.github/workflows/`](../../.github/workflows/ci.yml) installs `clang-18 lld-18 llvm-18` through [`apt-install`](../../.github/actions/apt-install/action.yml) and links the `-18` tools by their plain names. The macOS jobs use Homebrew's `llvm@18`. The same pin appears in [`ct-timing.yml`](../../.github/workflows/ct-timing.yml), `fuzz.yml`, `soundness-fuzz.yml`, `rebuild.yml`, `release.yml`, `release-pr.yml` and `interop.yml`, in five Dockerfiles (`bench/techempower/nish.dockerfile`, `bench/techempower/nish-postgres.dockerfile`, `bench/httparena/nish.dockerfile`, `bench/web-frameworks/nish/nish.dockerfile`, `tests/interop/server.dockerfile`), and in [`.claude/hooks/session-start.sh`](../hooks/session-start.sh). Ubuntu 26.04 LTS ships LLVM 21 (21.1.6) as its default and still carries `clang-18` to `clang-22` in universe; Homebrew has `llvm@21` (21.1.8).

The image half of the move has already happened. `ubuntu-latest` is now the `ubuntu-26.04` image: job 156587844673, `test (ubuntu-latest, shard 1/9)` on `main` run 50744670251, logs `Image: ubuntu-26.04`, `Version: 20261214.36.1`, and apt installs `libllvm18 1:18.1.8-20ubuntu8`. [`.github/apt-mirror.sh`](../../.github/apt-mirror.sh) and [`apt-install`](../../.github/actions/apt-install/action.yml) already say so in their comments. So most CI jobs run clang 18.1.8 on 26.04, not 18.1.3, and ci.yml's comment "The runner image ships clang-18" is stale (apt installs it). Still on 24.04: every `ubuntu-24.04-arm` job (ci.yml's `simd-arm64`, ct-timing.yml's arm leg, `.github/seed-targets.json`), every `ubuntu-24.04` pin (interop.yml, codeql.yml and others), and every Dockerfile (`FROM ubuntu:24.04`).

Nothing in the repo reads a clang version number. [`src/compile.ts`](../../src/compile.ts) runs `cc --version` only to find a compiler and to key the build caches. So the move costs nothing in version logic. The cost is in what is pinned to clang 18's exact output:

| Pinned to clang 18 | Where | Moves on 21 |
| --- | --- | --- |
| Data layouts and module flags | [`src/codegen/target.ts`](../../src/codegen/target.ts) (each target's `datalayout`) | Only if 21 changed a target's layout. A layout that disagrees with clang is a build error. |
| Reserved libc names | [`src/capabilities/c-symbols.ts`](../../src/capabilities/c-symbols.ts) | 21's TargetLibraryInfo may know names 18 does not. Issue 651's libm names (C99/C23) are already reserved (closed by PR #813); the S1 probe lists any others |
| Runtime `.text` ceilings, wasm size ceilings, wasm digests | [`tests/runtime-budgets.js`](../../tests/runtime-budgets.js) | Every one is byte-exact |
| Instruction counts | [`bench/instructions.json`](../../bench/instructions.json) | 80 programs at 0.1% tolerance, 6 recorded raises |
| Constant-time asm | [`tests/ct-asm.js`](../../tests/ct-asm.js), [`tests/ct-asm-runtime.js`](../../tests/ct-asm-runtime.js), the `ct_asm` section | Whatever `clang -O2` now branches on |
| Wipe root counts | [`tests/wipes/`](../../tests/wipes/index.js) | "as LLVM 18's `opt -O2` leaves them" |
| CT-16 and the `--cpu native` refusal | [`docs/security/ct-verification.md`](../../docs/security/ct-verification.md), `NATIVE_REFUSED` in `src/compile.ts`, and `docs/LANGUAGE.md` ("Read under clang 18.1.3") | Measured at clang 18.1.3 |

The golden `tests/cases/*.ll` files are nish's own output, not LLVM's, so the toolchain move alone does not change them. The emitter still writes spellings that LLVM 19 to 21 auto-upgrade when they parse: `nocapture` ([`src/analysis/attributes.ts`](../../src/analysis/attributes.ts)), function-level `readnone`/`readonly`, `llvm.dbg.declare`/`llvm.dbg.value` ([`src/codegen/debug.ts`](../../src/codegen/debug.ts)), and one typed-pointer `metadata T*` (the `llvm.dbg.declare` call in `src/codegen/debug.ts`). LLVM 18 cannot read the new spellings, so this package keeps the old ones (see Out of scope).

## Refined against `main` at 118895ce (2026-12-31)

What moved since the plan was written, and what each stage does about it:

- `tests/run.js` is now a thin runner. Its checks live in `tests/suite/*.js`, so every "`tests/run.js` check" below is a check in the suite file for its area.
- The hard-coded `-18` tool fallbacks are now in `scripts/check-hardening.mjs` (50, 110, 130, 146), `tests/gfx.js` (434) and `tests/suite/{bench,cli,link,net,runtime,simd,sqlite}.js`. `git grep -nE 'llvm-[a-z]+-18'` is the list to work from.
- `src/codegen/target.ts` and `src/capabilities/c-symbols.ts` gained Android triples (#4528) and C calls gained variadics (#4573). The probe reads the target table from the source instead of a fixed count, so it covers them.
- About 160 tracked files name LLVM 18 or a 24.04 image, more than S3 names. The one-major check decides which move and which are history.
- `tests/suite/ci.js` requires `playground.yml` to run on `ubuntu-24.04`, because `playground/cloudflare.sh` unpacks packages for the Ubuntu release of Cloudflare's own build image. Those two files are a named exception of the one-major check.
- The weekly `ct-timing.yml` run is red on `main`: on 2026-12-28 (run 52226073530) x64 reported `ladderLoopScratch` in `ct_asm_x25519` above the threshold on two seeds (13.30, then 10.47), on an AMD family 26 CPU, under LLVM 18. arm64 was green. The cause is not known. S4 cannot claim a green lane until it is explained.
- `scripts/build.sh`, `tests/runtime-budgets.js`, `src/capabilities/c-symbols.ts` and other S2 files are owned by live runs #4325 (PR #4538) and #4337 (S13). S2 waits for both to merge. #3621's cross-LTO stage waits for this package.

## Decisions

- LLVM 21 comes from the Ubuntu 26.04 runner images (owner, 2026-11-28). No apt.llvm.org fallback.
- LLVM 18 is best-effort after the switch; no job runs on it (owner, 2026-11-28).
- Every Linux job in `ci.yml` and the runners in `.github/seed-targets.json` are pinned to `ubuntu-26.04` / `ubuntu-26.04-arm`, and the one-major check fails on `ubuntu-latest` (owner, 2026-12-21, on #2468).
- S1's note needs a run of a workflow that cannot be dispatched before it is on `main`. The branch carries a temporary `push:` trigger scoped to itself, the note is written from that run, and the trigger is gone from the final diff. The dispatch on a `main` commit happens after the merge, as acceptance.
- Nothing is approved in advance. S1 and S3 change `.github/workflows/`, so each merge waits for the owner.

## Acceptance criteria

1. `llvm-next.yml`, dispatched on a `main` commit, finishes all nine shards and uploads each shard's summary and log.
2. `docs/wp94-llvm21.md` lists every failing check of the trial run by section, each marked *pinned* or *code*, and the probe's report, with the commit and image versions.
3. After S2, a trial run fails only in checks the note marks *pinned*, while CI on LLVM 18 is green.
4. After S3, every CI job runs LLVM 21, all shards are green, and the one-major check passes and fails on each of its three mutants.
5. `rebuild.yml` passes against the latest release with the major its SBOM records.
6. No security record, guide page or refusal message states a clang 18 figure as current.
7. `ct-timing.yml` has run on LLVM 21 on both arches, and every function it reports is explained in the record.

## Approach

- **Measure first, on a lane that blocks nothing.** S1's lane follows [`ct-timing.yml`](../../.github/workflows/ct-timing.yml): `workflow_dispatch` plus a weekly schedule, no `pull_request` trigger, not in `ci-gate`. No workflow in the repo uses `continue-on-error`, and this lane does not start that.
- **Compatibility before the switch.** S2 fixes everything that is not a measurement while CI still runs 18, so each fix is proved on 18 by CI and on 21 by the trial lane. What remains for S3 is the install pins and the regenerated numbers.
- **The switch is one PR.** The install pins and the pinned outputs cannot be split: CI on 21 with 18's ceilings is red, and 21's ceilings on 18 are red.
- **Records last.** S4 re-measures only what states a clang 18 figure as current. Tables that already name their commit, like those in `docs/BENCHMARKS.md`, stay as they are.

## WP94 S1 — an LLVM 21 trial lane and a probe of what changes

**Owns:** `.github/workflows/llvm-next.yml`, `scripts/llvm-probe.mjs`, `docs/wp94-llvm21.md`, `docs/security/supply-chain.md`, `docs/wp10-ci.md`, `docs/README.md`, `docs/MASTER_PLAN.md`, `tests/suite/ci.js`, `tests/section-reads.json`
**Model:** opus
**Depends on:** nothing

**The lane.** `.github/workflows/llvm-next.yml` takes a `llvm` input (default `21`). It installs the distro's LLVM (see Decided), links `clang clang++ llc llvm-as llvm-link llvm-nm llvm-tli-checker opt ld.lld wasm-ld lld lldb` by plain names as ci.yml's "Link the LLVM 18 tools" step does, and runs `node tests/run.js --shard i/9` for i in 1..9. Each shard's summary goes to `GITHUB_STEP_SUMMARY` and its log is uploaded. The workflow must pass the checks `node tests/run.js ci.yml` applies to every workflow: actions pinned by SHA, the one Node pin, `npm ci --ignore-scripts`, and least permissions. [`scripts/ci-scope.mjs`](../../scripts/ci-scope.mjs) needs no change: `.github/**` is in its `FULL` list, so a change to the new file already runs every lane. The new file gets no exemption from that list.

**The probe.** `scripts/llvm-probe.mjs` takes a clang binary and prints:
- for each target in `src/codegen/target.ts`, its `datalayout` and module flags next to what `clang --target=<triple> -S -emit-llvm` writes for an empty C file;
- whether `llvm-as` accepts the IR that `build/seed/bin/nish` and `build/nish` emit for `examples/*.ts` and a sample of `tests/cases`;
- the `llvm-tli-checker --dump-tli` names on the five CI triples that `src/capabilities/c-symbols.ts` does not reserve;
- any warning clang prints for `--target=wasm32-wasi`, and the wasm target features it enables by default.

**The note.** `docs/wp94-llvm21.md` records both runs at a named `main` commit: each failing check by `tests/run.js` section, each failure marked *pinned* (a measurement that S3 regenerates) or *code* (fixed in S2), and the probe's output.

### Decided

CI gets LLVM 21 from **Ubuntu 26.04 runner images** (owner, 2026-11-28). 21 is the distro default there, so `apt-install` and [`.github/apt-mirror.sh`](../../.github/apt-mirror.sh) work unchanged, and no third-party apt source or key enters the supply chain. The trial lane runs on `ubuntu-26.04`. S3 moves the jobs still on 24.04 (and `ubuntu-24.04-arm` to `ubuntu-26.04-arm`) and the five Dockerfiles to `ubuntu:26.04`. For the `ubuntu-latest` jobs the image move (valgrind, wasi-libc, gdb, the runner's GCC) has already happened, so the trial lane's failures there are LLVM's. For the arm jobs, the 24.04 pins and the Dockerfiles it has not, and any failure those cause is a *code* or *pinned* row in the note like the rest. apt.llvm.org on 24.04 was rejected because it adds a signing key to every job, the release build included.

`ubuntu-26.04` is in use already (see Context). Whether GitHub offers `ubuntu-26.04-arm` generally has not been checked from this repo. S1's first todo checks it. If they are not available, stop and put the source back to the owner as a `needs-decision`, rather than falling back to apt.llvm.org.

## WP94 S2 — the code is correct under LLVM 18 and LLVM 21

**Owns:** `src/codegen/target.ts`, `src/capabilities/c-symbols.ts`, `scripts/build.sh`, `scripts/llvm-tools.mjs`, `scripts/check-hardening.mjs`, `scripts/llvm-probe.mjs`, `tests/gfx.js`, `tests/ct-asm.js`, `tests/ct-asm-runtime.js`, `tests/suite/**`, `tests/section-reads.json`, `docs/wp94-llvm21.md`, `docs/wp7-runtime.md`, `docs/security/ct-verification.md`
The files of each *code* row in S1's note (a `ct_*` function, a wipe, a runtime unit) are added here before the stage starts.
**Generated:** `tests/self/goldens/checked/**`, `docs/site/break/**`, `demos/**`
**Model:** opus
**Depends on:** S1 merged; PR #4538 and #4337's S13 merged

Each fix here comes from a *code* row of the S1 note and must pass under both versions.

- **Layouts.** If the probe finds a target whose layout or module flags differ, `src/codegen/target.ts` picks by the clang major parsed from the `cc --version` text that [`src/compile.ts`](../../src/compile.ts) already captures. An unrecognised major gets the newest table. If no layout differs, this todo is closed as not needed.
- **c-symbols.** Reserving extra names is safe under both versions, so the list becomes the union of 18's and 21's TLI names. Issue 651's libm gap is closed already (PR #813 reserved the C99/C23 names past 18's table), so this adds only what the S1 probe lists. The check "c-symbols: a private function named after a C23 libm function LLVM 18 does not know is spelled apart" is renamed to describe both versions and gains one probe-listed 21 name; it fails when that name is removed from the list. If the probe lists none, this todo is closed as not needed.
- **build.sh.** A triple that 21 deprecates becomes the spelling both versions accept, or is chosen by version. `-mbulk-memory` stays if 18 needs it. The wasm-opt step relies on clang 18 running a `wasm-opt` it finds after an `-O` link, so it is checked against 21's behaviour.
- **Constant time and wipes.** A branch that clang 21 adds to a `ct_*` function, or a wipe store it drops, is a real finding. It is fixed in the Nish or C source (a barrier, a different loop shape), never by loosening the checker, and recorded in the area's `docs/security/` record.
- **Tool names.** One helper resolves `llvm-nm`, `llvm-readelf`, `llvm-objdump`, `llvm-readobj`, `llvm-size` and `llvm-profdata`: the plain name first, then `-21`, then `-18`. It replaces the `-18` fallbacks in [`scripts/check-hardening.mjs`](../../scripts/check-hardening.mjs) (`llvm-readelf-18`, `llvm-objdump-18`) and `tests/run.js` (`grep -n 'llvm-nm-18\|llvm-size-18\|llvm-profdata-18' tests/run.js`: nine `llvm-nm-18` sites, counting one message, plus one each of the other two). A `tests/run.js` check runs the helper with a PATH that holds only an `llvm-nm-21` stub and expects it found; its mutant drops `-21` from the helper and the check fails.

## WP94 S3 — CI, images and the install story move to LLVM 21

**Owns:** `.github/**`, `.claude/hooks/session-start.sh`, `.claude/node.md`, `.claude/orientation.md`, `README.md`, `CONTRIBUTING.md`, `AGENTS.md`, `bench/**`, `docs/**` except `docs/security/**`, `docs/security/supply-chain.md`, `examples/**/README.md`, `examples/jolt-page/build.mjs`, `playground/README.md`, `scripts/**`, `src/**`, `runtime/**`, `tests/**`
Narrowed to named files from S1's note and the one-major check's first run before the stage starts.
**Generated:** `tests/self/goldens/checked/**`, `docs/reference/**`, `docs/site/break/**`, `demos/**`
**Model:** opus
**Depends on:** S2 merged

- **Install sites.** These move to 21: every apt and brew step in ci.yml (the `test`, `examples`, `bootstrap`, `nish-cmp`, `nish-cmp-elision`, `runner`, `simd-arm64`, `fuzz-smoke`, `postgres-live`, `gfx`, `gfx-macos`, `runtime-net` and `sha256-macos` jobs), the other seven workflows, `brew-install`'s `llvm@21`, the session hook, the five Dockerfiles (`bench/web-frameworks/nish/nish.dockerfile` also sets `CC=clang-18` and an `llvm-18` `PATH`), and `bench/http1-e2e/run.sh`'s `CC` default. The step names change from "Link the LLVM 18 tools" to drop the number, ci.yml's stale "The runner image ships clang-18" comment goes, and the `examples` job's size heading (`grep -n 'size' .github/workflows/ci.yml` in that job) prints the installed version. Every `runs-on` moves to the labels decided below, the runners in `.github/seed-targets.json` included.
- **The one-major check.** A new `tests/run.js` check scans every tracked file for a versioned LLVM install spelling (`clang-NN`, `lld-NN`, `llvm-NN`, `llvm@NN`, `libclang-rt-NN`, `lldb-NN`, `LLVM NN`) and fails on any major other than 21, and on any `ubuntu-24.04` runner label or `ubuntu:24.04` base. It covers workflows, actions, Dockerfiles, the session hook, scripts, `src/` install hints, `docs/INSTALL.md`, the guide and `.claude/`, so the user-facing text below cannot keep an 18. Its allowlist is only history and the deliberate exceptions: `changelog/`, `CHANGELOG.md`, `docs/wp*.md`, `docs/BENCHMARKS.md`, `docs/security/` (S4 marks those figures historical), `.claude/plans/`, the S2 tool helper (which names `-18` on purpose), rebuild.yml and the SBOM script (below), `playground-llvm.yml` and `playground/llvm/build.sh` (they build LLVM 22 from source), `playground.yml` and `playground/cloudflare.sh` (Cloudflare's 24.04 image), the check itself, and `build/`. Its mutants plant a `clang-18` in a Dockerfile, an `llvm@18` in `docs/INSTALL.md` and an `ubuntu-24.04` `runs-on`; each makes it fail. A sweep needs a failing check (CLAUDE.md), not a grep.
- **Rebuilds.** [`rebuild.yml`](../../.github/workflows/rebuild.yml) rebuilds the latest release at three install sites: the Ubuntu job, the macOS job and the `ddc` job, whose chain's end is compared with the release too. Until a release is built on 21, that release was linked by 18, so a rebuild on 21 cannot match. All three read the clang major from the release's SBOM ([`scripts/sbom.mjs`](../../scripts/sbom.mjs) records the first line of `clang --version`) through one small script, and install that version. `rebuild-compare.sh` does not read the SBOM, so its tests in `tests/fetch-seed.js` cannot cover this. A `tests/run.js` check feeds the script an SBOM with an `18.1.3` line and one with a `21.1.8` line and expects `18` and `21`; its mutant returns a fixed `21`, and the check fails.
- **Pinned outputs.** Regenerated from one clang 21 run on linux-x64, each with its measurement:
  - the `RUNTIME_BUDGETS` ceilings, `WASM_HOST_SIZE_BUDGETS` and `WASM_PLAIN_DIGESTS` in `tests/runtime-budgets.js`, with their rows in [`docs/wp7-runtime.md`](../../docs/wp7-runtime.md) and [`docs/wp50-wasm-host.md`](../../docs/wp50-wasm-host.md), and the SQLite `.text` budget check;
  - `bench/instructions.json`, via `node bench/run.mjs --instructions --update`, with each rise recorded by `--raise <row> --why "LLVM 21: …"` so that `scripts/instruction-raises.mjs` passes;
  - the wipe root counts in `tests/wipes/index.js`.
- **User-facing text.** These change to LLVM 21: the install hints in `src/compile.ts` (`grep -n 'clang-18\|llvm-18\|lld-18\|llvm@18\|-18' src/compile.ts`: five sites, the `llvm-profdata-18` hint included); `scripts/build.sh`'s wasm-ld and libclang-rt messages (`grep -n '18' scripts/build.sh`) and `scripts/fuzz.sh:114`; the DEGRADED banner in `tests/run.js` (`grep -n DEGRADED tests/run.js`); the README badge and l.128; CONTRIBUTING; AGENTS.md (l.98, 218); [`docs/INSTALL.md`](../../docs/INSTALL.md); [`docs/guide/getting-started/installation.md`](../../docs/guide/getting-started/installation.md); `docs/guide/using-nish/cli.md` (its LLVM and `llvm-profdata-18` lines); `.claude/node.md`; `.claude/orientation.md`; `docs/ARCHITECTURE.md` (its two LLVM 18 lines); `docs/wp10-ci.md`. The one-major check above is what proves none is missed. Then `node tests/self/goldens.js --update`, because `checked/src/compile.ts.txt` embeds the message text. `build/seed/INSTALL.md` is fetched with the seed and keeps 18 until the next release.
- **Supply chain.** Add a `docs/security/supply-chain.md` row recording the move of the runners and base images to Ubuntu 26.04. It names the new `tests/interop/server.dockerfile` digest, and the existing checks that pin images and actions still apply.
- **Release note.** Use the subject `build(cli): LLVM 21 is the tested toolchain`. Its body tells users on Ubuntu 24.04 that 18 is now best-effort and how to install 21 there.

### Decided

Every Linux job in `ci.yml` is pinned to `ubuntu-26.04` or `ubuntu-26.04-arm`, and so are the runners in `.github/seed-targets.json`; the one-major check fails on `ubuntu-latest` too (owner, 2026-12-21). GitHub moved that label to 26.04 without a PR here, so the next image roll is now a PR whose trial lane runs first. `playground.yml` and `playground/cloudflare.sh` stay on 24.04, which is Cloudflare's build image, and are on the check's allowlist.

LLVM 18 is **best-effort** after the switch (owner, 2026-11-28). No CI job runs on 18. `docs/INSTALL.md`, the guide's installation page and the compiler's install hints say that LLVM 21 is the tested toolchain, and that 18 is untested and may work. The emitter's spellings are not changed in this package (Out of scope), so 18 is likely to keep working until a follow-up changes them. Rejected: a blocking 18 smoke lane, which would have kept 18 tested for Ubuntu 24.04 users at the cost of one job and of freezing the emitter's spellings.

## WP94 S4 — re-measure the records that state clang 18 results

**Owns:** `docs/security/**`, `docs/guide/using-nish/cli.md`, `docs/guide/using-nish/c-import.md`, `docs/LANGUAGE.md`, `src/compile.ts`, `scripts/build.sh`, `tests/suite/cli.js`
**Generated:** `tests/self/goldens/checked/**`, `docs/reference/**`, `docs/site/break/**`, `demos/**`
**Model:** opus
**Depends on:** S3 merged

- **CT-16.** Rerun `node tests/ct-asm-runtime.js --fixtures znver2 znver3 znver4 sapphirerapids x86-64-v3 x86-64-v4 haswell skylake-avx512 icelake-server` under clang 21 and record the result with its commit. The wording of `NATIVE_REFUSED` (`src/compile.ts`, the native refusal in `scripts/build.sh`, its paragraph in `docs/guide/using-nish/cli.md`, the `cpu-level` section of `tests/run.js`, and `docs/LANGUAGE.md`'s "Read under clang 18.1.3" sentence, followed by `node scripts/gen-reference.mjs`) changes to name clang 21. `--cpu native` stays refused even if every CPU passes. Offering it is a separate decision.
- **ct-timing.** Dispatch `ct-timing.yml` on both of its runners and cite the run under the record. Explain every function it reports first, starting with `ladderLoopScratch` on AMD x64, which LLVM 18 already reports on `main`.
- **Other records.** These are re-measured, or marked "measured with clang 18.1.3 at `<commit>`": [`docs/security/runtime.md`](../../docs/security/runtime.md) (RT-8, RT-21 and its clang 18 paragraph), [`crypto-bcrypt.md`](../../docs/security/crypto-bcrypt.md) (each `18.1.3` line), and [`c-import.md`](../../docs/security/c-import.md) with `docs/guide/using-nish/c-import.md` (each `clang 18` line). `grep -rn '18\.1\.3' docs/security docs/guide docs/LANGUAGE.md` lists them; `docs/wp*.md` notes are history and stay. The c-import pages say clang 18 drops the header's `__counted_by`; if 21 reports it, record that here and leave using it out of scope. The counts in `docs/security/README.md` move with any record that changes.

## Out of scope

- Emitting LLVM 19+ spellings (`captures(none)`, `memory(...)`, `#dbg_*` records, no typed `metadata T*`). LLVM 18 cannot read them, and 18 being best-effort makes that a follow-up package's choice, not this one's.
- LLVM 22 or later. S1's `llvm` input lets the trial lane run them, but nothing here gates on them.
- New optimisations that 21 makes possible, such as early-exit vectorisation of checked array loops ([`docs/wp38-simd.md`](../../docs/wp38-simd.md)). The S1 note records whether the WP4 `arr_sum` checks now vectorise. Acting on that is separate work.
- Offering `--cpu native`, Apple's own clang, and rerunning `docs/BENCHMARKS.md` tables, which already name their commit.

## Tests

- S1: the `ci.yml` and `ci-scope` sections cover the new workflow. Mirror the existing per-workflow checks, such as "every `npm ci` a workflow runs passes --ignore-scripts".
- S2: the renamed c-symbols check gains a probe-listed 21 name and fails when it is unreserved. If layouts are chosen by version, a `tests/run.js` check feeds two `--version` banners and asserts each table; its mutant returns the 18 table for both and the check fails. The tool-helper check fails when the helper drops `-21`.
- S3: the one-major check, with its three mutants (a planted `clang-18` in a Dockerfile, a planted `llvm@18` in `docs/INSTALL.md`, a planted `ubuntu-24.04` `runs-on`). The SBOM-major check, which fails when the script returns a fixed major.

## Verification

- S1: `npm run check`, `node tests/run.js ci.yml`, `node tests/run.js ci-scope`, `npm run lint`, `npm run lint:dead`, `node docs/check-links.mjs`, a run of the lane from the branch's temporary `push:` trigger, then after the merge a `workflow_dispatch` run of `llvm-next.yml` on a `main` commit.
- S2: `npm run check`, `npm run lint`, `npm run lint:dead`, `node docs/check-links.mjs`, `node tests/run.js c-symbols`, the new tool-helper check by name, `WASI_SYSROOT=/usr node tests/run.js wasi` (read the skip line), `node tests/run.js performance`, `node tests/run.js ct_asm`, and `node tests/run.js "secret wipe survives -O2"` on 18. Then a `llvm-next.yml` run on the head, compared against the note's *pinned* rows.
- S3: the S2 list, plus `node tests/run.js budget`, `node tests/run.js wasm-size`, `node tests/run.js instructions`, `node scripts/instruction-raises.mjs`, `node tests/self/goldens.js --update` with the diff read, `node scripts/gen-reference.mjs --check`, and `NISH=build/nish bash docs/cookbook/regen.sh --check`. Then every `test (…, shard N/9)` row green on the head.
- S4: `node tests/ct-asm-runtime.js --fixtures …` under clang 21, a `ct-timing.yml` dispatch, `node tests/run.js cpu-level`, and `node docs/check-links.mjs`.
