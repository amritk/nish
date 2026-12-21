---
name: WP94 — move the toolchain from LLVM 18 to LLVM 21
overview: CI, the Dockerfiles, the install docs and every pinned measurement assume clang 18.1.3, while Ubuntu 26.04 LTS ships LLVM 21 as its default. This package measures what 21 changes in a trial lane on ubuntu-26.04, makes the code correct under both, moves CI to ubuntu-26.04 and the install story to 21 in one PR (18 becomes best-effort) with every pinned output regenerated, then re-measures the security records that state clang 18 results.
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
        content: Confirm GitHub offers ubuntu-26.04 and ubuntu-26.04-arm runner images generally and that their clang is 21, and record the image versions in docs/wp94-llvm21.md — see WP94 S1, Decided

        status: pending
      - id: s1-workflow
        content: Add .github/workflows/llvm-next.yml, a dispatch-and-weekly lane outside ci-gate that runs on ubuntu-26.04, installs the distro's LLVM 21, links its tools by plain names and runs the nine test shards with their summaries uploaded — see WP94 S1
        status: pending
      - id: s1-probe
        content: Add scripts/llvm-probe.mjs, which diffs src/codegen/target.ts layouts and module flags against clang -S -emit-llvm, parses the seed's and the branch's IR with llvm-as, diffs llvm-tli-checker --dump-tli against src/capabilities/c-symbols.ts and reports wasm triple and default-feature warnings — see WP94 S1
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
        content: Reserve in src/capabilities/c-symbols.ts the union of LLVM 18's and LLVM 21's TargetLibraryInfo names on the five CI triples, closing the first gap of issue 651 — see WP94 S2
        status: pending
      - id: s2-build-flags
        content: Fix each scripts/build.sh flag, triple or wasm-opt step S1 found warned about or behaving differently under clang 21 (wasm32-wasi, -mbulk-memory, the wasm-opt step at l.1213-1250) — see WP94 S2
        status: pending
      - id: s2-ct-wipes
        content: Fix each ct_asm branch and each wipe that LLVM 21 introduces or drops, in code that also passes under 18 — see WP94 S2
        status: pending
      - id: s2-tool-names
        content: Replace the hard-coded -18 tool fallbacks in scripts/check-hardening.mjs and tests/run.js (llvm-nm-18 and others) with one helper that tries the plain name, then the versioned names — see WP94 S2
        status: pending
  - id: s3-switch
    title: WP94 S3 — CI, images and the install story move to LLVM 21
    goal: Every workflow, Dockerfile and the session hook install LLVM 21, every pinned measurement is regenerated from a clang 21 run, and the docs, the guide and the compiler's own install hints recommend 21.
    verification: Every test shard is green on the head with its skip count read; the new check that every workflow and Dockerfile installs one LLVM major passes and fails on a planted clang-18; no bench/instructions.json rise lacks a raises entry; rebuild.yml passes against the latest release; npm run lint, npm run lint:dead, node docs/check-links.mjs and node scripts/gen-reference.mjs --check pass.
    issue: 2468
    todos:
      - id: s3-workflows
        content: Move every runs-on to ubuntu-26.04 (and ubuntu-26.04-arm), every LLVM install in .github/workflows/*.yml, .github/actions/*, .claude/hooks/session-start.sh, the four Dockerfiles (to ubuntu 26.04) and bench/http1-e2e/run.sh to LLVM 21, with a tests/run.js check that every site names one major — see WP94 S3
        status: pending
      - id: s3-rebuild
        content: Make rebuild.yml install the LLVM major the rebuilt release's SBOM records, so a release linked by 18 is still rebuilt by 18 — see WP94 S3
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
        content: Rerun node tests/ct-asm-runtime.js --fixtures at the CPUs CT-16 names under clang 21 and update CT-16 and the --cpu native refusal text in src/compile.ts, scripts/build.sh, docs/guide/using-nish/cli.md and tests/run.js — see WP94 S4
        status: pending
      - id: s4-ct-timing
        content: Dispatch ct-timing.yml on LLVM 21 on x86-64 and arm64 and cite the run in docs/security/ct-verification.md — see WP94 S4
        status: pending
      - id: s4-other-records
        content: Re-measure or mark historical the clang 18.1.3 figures in docs/security/runtime.md, crypto-bcrypt.md, c-import.md and the guide's c-import page — see WP94 S4
        status: pending
---

## Context

Every Linux job in [`.github/workflows/`](../../.github/workflows/ci.yml) installs `clang-18 lld-18 llvm-18` through [`apt-install`](../../.github/actions/apt-install/action.yml) and links the `-18` tools by their plain names. The macOS jobs use Homebrew's `llvm@18`. The same pin appears in [`ct-timing.yml`](../../.github/workflows/ct-timing.yml), `fuzz.yml`, `soundness-fuzz.yml`, `rebuild.yml`, `release.yml`, `release-pr.yml` and `interop.yml`, in four Dockerfiles (`bench/techempower/nish.dockerfile`, `nish-postgres.dockerfile`, `bench/httparena/nish.dockerfile`, `tests/interop/server.dockerfile`), and in [`.claude/hooks/session-start.sh`](../hooks/session-start.sh). Ubuntu 26.04 LTS ships LLVM 21 as its default.

Nothing in the repo reads a clang version number. [`src/compile.ts`](../../src/compile.ts) runs `cc --version` only to find a compiler and to key the build caches. So the move costs nothing in version logic. The cost is in what is pinned to clang 18's exact output:

| Pinned to clang 18 | Where | Moves on 21 |
| --- | --- | --- |
| Data layouts and module flags | [`src/codegen/target.ts`](../../src/codegen/target.ts) (l.5, 176) | Only if 21 changed a target's layout. A layout that disagrees with clang is a build error. |
| Reserved libc names | [`src/capabilities/c-symbols.ts`](../../src/capabilities/c-symbols.ts) | 21's TargetLibraryInfo knows more names (issue 651) |
| Runtime `.text` ceilings, wasm size ceilings, wasm digests | [`tests/runtime-budgets.js`](../../tests/runtime-budgets.js) | Every one is byte-exact |
| Instruction counts | [`bench/instructions.json`](../../bench/instructions.json) | 67 rows at 0.1% tolerance |
| Constant-time asm | [`tests/ct-asm.js`](../../tests/ct-asm.js), [`tests/ct-asm-runtime.js`](../../tests/ct-asm-runtime.js), the `ct_asm` section | Whatever `clang -O2` now branches on |
| Wipe root counts | [`tests/wipes/`](../../tests/wipes/index.js) | "as LLVM 18's `opt -O2` leaves them" |
| CT-16 and the `--cpu native` refusal | [`docs/security/ct-verification.md`](../../docs/security/ct-verification.md), `src/compile.ts:170-176` | Measured at clang 18.1.3 |

The golden `tests/cases/*.ll` files are nish's own output, not LLVM's, so the toolchain move alone does not change them. The emitter still writes spellings that LLVM 19 to 21 auto-upgrade when they parse: `nocapture` ([`src/analysis/attributes.ts`](../../src/analysis/attributes.ts) l.7724-7796), function-level `readnone`/`readonly`, `llvm.dbg.declare`/`llvm.dbg.value` ([`src/codegen/debug.ts`](../../src/codegen/debug.ts) l.782-836), and one typed-pointer `metadata T*` (`src/codegen/debug.ts:836`). LLVM 18 cannot read the new spellings, so this package keeps the old ones (see Out of scope).

## Approach

- **Measure first, on a lane that blocks nothing.** S1's lane follows [`ct-timing.yml`](../../.github/workflows/ct-timing.yml): `workflow_dispatch` plus a weekly schedule, no `pull_request` trigger, not in `ci-gate`. No workflow in the repo uses `continue-on-error`, and this lane does not start that.
- **Compatibility before the switch.** S2 fixes everything that is not a measurement while CI still runs 18, so each fix is proved on 18 by CI and on 21 by the trial lane. What remains for S3 is the install pins and the regenerated numbers.
- **The switch is one PR.** The install pins and the pinned outputs cannot be split: CI on 21 with 18's ceilings is red, and 21's ceilings on 18 are red.
- **Records last.** S4 re-measures only what states a clang 18 figure as current. Tables that already name their commit, like those in `docs/BENCHMARKS.md`, stay as they are.

## WP94 S1 — an LLVM 21 trial lane and a probe of what changes

**The lane.** `.github/workflows/llvm-next.yml` takes a `llvm` input (default `21`). It installs the distro's LLVM (see Decided), links `clang clang++ llc llvm-as llvm-link llvm-nm llvm-tli-checker opt ld.lld wasm-ld lld lldb` by plain names as ci.yml's "Link the LLVM 18 tools" step does, and runs `node tests/run.js --shard i/9` for i in 1..9. Each shard's summary goes to `GITHUB_STEP_SUMMARY` and its log is uploaded. The workflow must pass the checks `node tests/run.js ci.yml` applies to every workflow: actions pinned by SHA, the one Node pin, `npm ci --ignore-scripts`, and least permissions. [`scripts/ci-scope.mjs`](../../scripts/ci-scope.mjs) learns the new file.

**The probe.** `scripts/llvm-probe.mjs` takes a clang binary and prints:
- for each target in `src/codegen/target.ts`, its `datalayout` and module flags next to what `clang --target=<triple> -S -emit-llvm` writes for an empty C file;
- whether `llvm-as` accepts the IR that `build/seed/bin/nish` and `build/nish` emit for `examples/*.ts` and a sample of `tests/cases`;
- the `llvm-tli-checker --dump-tli` names on the five CI triples that `src/capabilities/c-symbols.ts` does not reserve;
- any warning clang prints for `--target=wasm32-wasi`, and the wasm target features it enables by default.

**The note.** `docs/wp94-llvm21.md` records both runs at a named `main` commit: each failing check by `tests/run.js` section, each failure marked *pinned* (a measurement that S3 regenerates) or *code* (fixed in S2), and the probe's output.

### Decided

CI gets LLVM 21 from **Ubuntu 26.04 runner images** (owner, 2026-11-28). 21 is the distro default there, so `apt-install` and [`.github/apt-mirror.sh`](../../.github/apt-mirror.sh) work unchanged, and no third-party apt source or key enters the supply chain. The trial lane runs on `ubuntu-26.04`. S3 moves every job (and `ubuntu-24.04-arm` to `ubuntu-26.04-arm`) and the four Dockerfiles to `ubuntu:26.04`. This moves the whole image, not only LLVM: valgrind, wasi-libc, gdb and the runner's GCC change too. Any failure caused by those is a *code* or *pinned* row in the note like the rest. apt.llvm.org on 24.04 was rejected because it adds a signing key to every job, the release build included.

Whether GitHub offers the 26.04 images generally has not been checked from this repo. S1's first todo checks it. If they are not available, stop and put the source back to the owner as a `needs-decision`, rather than falling back to apt.llvm.org.

## WP94 S2 — the code is correct under LLVM 18 and LLVM 21

Each fix here comes from a *code* row of the S1 note and must pass under both versions.

- **Layouts.** If the probe finds a target whose layout or module flags differ, `src/codegen/target.ts` picks by the clang major parsed from the `cc --version` text that [`src/compile.ts`](../../src/compile.ts) already captures. An unrecognised major gets the newest table. If no layout differs, this todo is closed as not needed.
- **c-symbols.** Reserving extra names is safe under both versions, so the list becomes the union of 18's and 21's TLI names. The check "c-symbols: a private function named after a C23 libm function LLVM 18 does not know is spelled apart" is renamed to describe both versions.
- **build.sh.** A triple that 21 deprecates becomes the spelling both versions accept, or is chosen by version. `-mbulk-memory` stays if 18 needs it. The wasm-opt step relies on clang 18 running a `wasm-opt` it finds after an `-O` link (l.1213), so it is checked against 21's behaviour.
- **Constant time and wipes.** A branch that clang 21 adds to a `ct_*` function, or a wipe store it drops, is a real finding. It is fixed in the Nish or C source (a barrier, a different loop shape), never by loosening the checker, and recorded in the area's `docs/security/` record.
- **Tool names.** One helper resolves `llvm-nm`, `llvm-readelf`, `llvm-objdump` and `llvm-readobj`: the plain name first, then `-21`, then `-18`. It replaces the `-18` fallbacks in [`scripts/check-hardening.mjs`](../../scripts/check-hardening.mjs) (l.50, 110, 130, 146) and `tests/run.js` (seven `llvm-nm-18` sites).

## WP94 S3 — CI, images and the install story move to LLVM 21

- **Install sites.** These move to 21: every apt and brew step in ci.yml (the `test`, `examples`, `bootstrap`, `nish-cmp`, `nish-cmp-elision`, `runner`, `simd-arm64`, `fuzz-smoke`, `postgres-live`, `gfx`, `gfx-macos`, `runtime-net` and `sha256-macos` jobs), the other seven workflows, `brew-install`'s `llvm@21`, the session hook, the four Dockerfiles, and `bench/http1-e2e/run.sh`'s `CC` default. The step names change from "Link the LLVM 18 tools" to drop the number, and the `examples` job's size heading (ci.yml l.888) prints the installed version. A new `tests/run.js` check reads every workflow, action, Dockerfile and the session hook. It fails if any of them installs a different LLVM major from the rest, with one exception: rebuild.yml installs whatever its SBOM names (below). A sweep needs a failing check (CLAUDE.md), not a grep.
- **Rebuilds.** [`rebuild.yml`](../../.github/workflows/rebuild.yml) rebuilds the latest release. Until a release is built on 21, that release was linked by 18, so a rebuild on 21 cannot match. The job reads the clang major from the release's SBOM ([`scripts/sbom.mjs`](../../scripts/sbom.mjs) records `clang version …`) and installs that version. The `rebuild-compare.sh` tests gain a case for it.
- **Pinned outputs.** Regenerated from one clang 21 run on linux-x64, each with its measurement:
  - the `RUNTIME_BUDGETS` ceilings, `WASM_HOST_SIZE_BUDGETS` and `WASM_PLAIN_DIGESTS` in `tests/runtime-budgets.js`, with their rows in [`docs/wp7-runtime.md`](../../docs/wp7-runtime.md) and [`docs/wp50-wasm-host.md`](../../docs/wp50-wasm-host.md), and the SQLite `.text` budget check;
  - `bench/instructions.json`, via `node bench/run.mjs --instructions --update`, with each rise recorded by `--raise <row> --why "LLVM 21: …"` so that `scripts/instruction-raises.mjs` passes;
  - the wipe root counts in `tests/wipes/index.js`.
- **User-facing text.** These change to LLVM 21: the install hints at `src/compile.ts` l.475, 478, 514, 1559 and 3113; `scripts/build.sh`'s wasm-ld and libclang-rt messages (l.977, 1281, 1285, 1297) and `scripts/fuzz.sh:114`; the DEGRADED banner in `tests/run.js` (l.548-551); the README badge and l.128; CONTRIBUTING; AGENTS.md (l.98, 218); [`docs/INSTALL.md`](../../docs/INSTALL.md); [`docs/guide/getting-started/installation.md`](../../docs/guide/getting-started/installation.md); `docs/guide/using-nish/cli.md` (l.262-265); `.claude/node.md`; `.claude/orientation.md`; `docs/ARCHITECTURE.md` (l.50, 914); `docs/wp10-ci.md`. Then `node tests/self/goldens.js --update`, because `checked/src/compile.ts.txt` embeds the message text. `build/seed/INSTALL.md` is fetched with the seed and keeps 18 until the next release.
- **Supply chain.** Add a `docs/security/supply-chain.md` row recording the move of the runners and base images to Ubuntu 26.04. It names the new `tests/interop/server.dockerfile` digest, and the existing checks that pin images and actions still apply.
- **Release note.** Use the subject `build(cli): LLVM 21 is the tested toolchain`. Its body tells users on Ubuntu 24.04 that 18 is now best-effort and how to install 21 there.

### Decided

LLVM 18 is **best-effort** after the switch (owner, 2026-11-28). No CI job runs on 18. `docs/INSTALL.md`, the guide's installation page and the compiler's install hints say that LLVM 21 is the tested toolchain, and that 18 is untested and may work. The emitter's spellings are not changed in this package (Out of scope), so 18 is likely to keep working until a follow-up changes them. Rejected: a blocking 18 smoke lane, which would have kept 18 tested for Ubuntu 24.04 users at the cost of one job and of freezing the emitter's spellings.

## WP94 S4 — re-measure the records that state clang 18 results

- **CT-16.** Rerun `node tests/ct-asm-runtime.js --fixtures znver2 znver3 znver4 sapphirerapids x86-64-v3 x86-64-v4 haswell skylake-avx512 icelake-server` under clang 21 and record the result with its commit. The wording of `NATIVE_REFUSED` (`src/compile.ts:170-176`, `scripts/build.sh:253`, `docs/guide/using-nish/cli.md:182`, `tests/run.js` l.50853-50884) changes to name clang 21. `--cpu native` stays refused even if every CPU passes. Offering it is a separate decision.
- **ct-timing.** Dispatch `ct-timing.yml` on both of its runners and cite the run under the record.
- **Other records.** These are re-measured, or marked "measured with clang 18.1.3 at `<commit>`": [`docs/security/runtime.md`](../../docs/security/runtime.md) (RT-8, RT-21, l.249), [`crypto-bcrypt.md`](../../docs/security/crypto-bcrypt.md) (l.967-1390), and [`c-import.md`](../../docs/security/c-import.md) with `docs/guide/using-nish/c-import.md:333`. The c-import pages say clang 18 drops the header's `__counted_by`; if 21 reports it, record that here and leave using it out of scope. The counts in `docs/security/README.md` move with any record that changes.

## Out of scope

- Emitting LLVM 19+ spellings (`captures(none)`, `memory(...)`, `#dbg_*` records, no typed `metadata T*`). LLVM 18 cannot read them, and 18 being best-effort makes that a follow-up package's choice, not this one's.
- LLVM 22 or later. S1's `llvm` input lets the trial lane run them, but nothing here gates on them.
- New optimisations that 21 makes possible, such as early-exit vectorisation of checked array loops ([`docs/wp38-simd.md`](../../docs/wp38-simd.md)). The S1 note records whether the WP4 `arr_sum` checks now vectorise. Acting on that is separate work.
- Offering `--cpu native`, Apple's own clang, and rerunning `docs/BENCHMARKS.md` tables, which already name their commit.

## Tests

- S1: the `ci.yml` and `ci-scope` sections cover the new workflow. Mirror the existing per-workflow checks, such as "every `npm ci` a workflow runs passes --ignore-scripts".
- S2: the renamed c-symbols check gains 21's names. If layouts are chosen by version, a `tests/run.js` check feeds two `--version` banners and asserts each table.
- S3: the one-major check, run against a planted `clang-18` and a planted `ubuntu-24.04`. A `rebuild-compare.sh` case for an SBOM-named toolchain.

## Verification

- S1: `node tests/run.js ci.yml`, `node tests/run.js ci-scope`, `npm run lint`, then a `workflow_dispatch` run of `llvm-next.yml` on a `main` commit.
- S2: `npm run check`, `npm run lint`, `npm run lint:dead`, `node docs/check-links.mjs`, `node tests/run.js c-symbols`, `WASI_SYSROOT=/usr node tests/run.js wasi` (read the skip line), `node tests/run.js performance`, `node tests/run.js ct_asm`, and `node tests/run.js "secret wipe survives -O2"` on 18. Then a `llvm-next.yml` run on the head, compared against the note's *pinned* rows.
- S3: the S2 list, plus `node tests/run.js budget`, `node tests/run.js wasm-size`, `node tests/run.js instructions`, `node scripts/instruction-raises.mjs`, `node tests/self/goldens.js --update` with the diff read, `node scripts/gen-reference.mjs --check`, and `NISH=build/nish bash docs/cookbook/regen.sh --check`. Then every `test (…, shard N/9)` row green on the head.
- S4: `node tests/ct-asm-runtime.js --fixtures …` under clang 21, a `ct-timing.yml` dispatch, `node tests/run.js "cpu level"`, and `node docs/check-links.mjs`.
