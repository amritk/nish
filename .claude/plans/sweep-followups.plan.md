---
name: Follow-ups collected from closed feature runs
overview: The closed /feature trackers left acceptance passes that never ran, language gaps that were documented and not filed, stages never built, stale doc lines, and decisions on partial acceptance criteria. Each is a small stage here so none is lost when its tracker closes.
priority: 70
issue: 1855
stages:
  - id: s1-accept-destructuring
    title: SWEEP S1 — run the destructuring-declarations acceptance pass on main
    goal: A session builds main and checks the 11 criteria of the destructuring-decls tracker, posting a criteria table with a verdict, and files what fails.
    verification: node tests/run.js destructur
    status: pending
    issue: 1878
    todos:
      - id: s1-build-check
        content: Build main and check the 11 criteria of tracker 1576 (merged as 1593) against it — see SWEEP S1 — run the destructuring-declarations acceptance pass
        status: pending
      - id: s1-report
        content: Post the criteria table with a verdict on the tracker and file one issue per failed criterion — see SWEEP S1 — run the destructuring-declarations acceptance pass
        status: pending
  - id: s2-accept-wp39
    title: SWEEP S2 — run the WP39 acceptance pass on main
    goal: A session builds main and checks the 10 criteria of the wp39-complete tracker, posting a table with a verdict.
    verification: node tests/run.js http2 && node tests/run.js http3
    status: pending
    issue: 1894
    todos:
      - id: s2-build-check
        content: Build main and check the 10 criteria of tracker 1433 (WP39) against it — see SWEEP S2 — run the WP39 acceptance pass
        status: pending
      - id: s2-report
        content: Post the criteria table with a verdict and file one issue per failed criterion — see SWEEP S2 — run the WP39 acceptance pass
        status: pending
  - id: s3-accept-wp50
    title: SWEEP S3 — run the WP50 S3 storage-driven acceptance pass on main
    goal: A session builds main and checks the 11 criteria of the wp50-s3-storage-driven tracker, posting a table with a verdict.
    verification: WASI_SYSROOT=/usr node tests/run.js wasm
    status: pending
    issue: 1930
    todos:
      - id: s3-build-check
        content: Build main and check the 11 criteria of tracker 1270 (WP50 S3, 1273 merged) against it — see SWEEP S3 — run the WP50 S3 storage-driven acceptance pass
        status: pending
      - id: s3-report
        content: Post the criteria table with a verdict and file one issue per failed criterion — see SWEEP S3 — run the WP50 S3 storage-driven acceptance pass
        status: pending
  - id: s4-accept-soundness-fuzz
    title: SWEEP S4 — run the compiler-soundness-fuzzing acceptance pass on main
    goal: A session builds main and checks the 8 criteria of the security-compiler-soundness-fuzzing tracker, posting a table with a verdict.
    verification: node tests/differential/soundness.js --seed 20261001 --count 40 && node tests/run.js no_elision
    status: pending
    issue: 1932
    todos:
      - id: s4-build-check
        content: Build main and check the 8 criteria of tracker 883 (897, 902 and 924 merged) against it — see SWEEP S4 — run the compiler-soundness-fuzzing acceptance pass
        status: pending
      - id: s4-report
        content: Post the criteria table with a verdict and file one issue per failed criterion — see SWEEP S4 — run the compiler-soundness-fuzzing acceptance pass
        status: pending
  - id: s5-spread-nl2708
    title: SWEEP S5 — object spread, NL2708 over-refuses and the spread attribute facts are coarse
    goal: NL2708 no longer refuses a spread when a later spread supplies the field, and the attribute facts for a spread are as precise as the fields they copy, each with a test.
    verification: node tests/run.js obj_spread && node tests/run.js link && node tests/nish-cmp.js --no-sidecars && npm run check && npm run lint
    status: pending
    issue: 1935
    todos:
      - id: s5-nl2708
        content: Make the field-type check in the spread lowering of src/ accept a field a later spread supplies, with a positive case whose golden .ll shows the earlier spread does not copy the overridden field, a negative beside tests/cases/obj_spread_override_type that is still refused, the NL2708 row in docs/LANGUAGE.md (line 7527) and its guide page updated, and file exit DECLARED entries in a file of its own under tests/nish-cmp/ for any corpus program it flips — see SWEEP S5 — object spread over-refusal
        status: pending
      - id: s5-attributes
        content: First show a spread whose attribute facts are coarser than the fields it copies (attributes.ts already records facts per copied field through copy.fields, falling back to unknown only when nodeSpreadCopies is null); if no such program is found, record that on the issue and close the todo, otherwise tighten it with a case that fails when the change is reverted — see SWEEP S5 — object spread over-refusal
        status: pending
  - id: s6-spread-private
    title: SWEEP S6 — object spread, a private field spreads into a target that declares it
    goal: The rule for spreading a private field into a target that declares it is decided, written in docs/LANGUAGE.md and pinned by a positive or negative test.
    verification: node tests/run.js obj_spread && node tests/run.js link && node scripts/gen-diagnostic-codes.mjs --check && npm run lint
    status: pending
    issue: 1938
    todos:
      - id: s6-decide
        content: Record the owner's rule for a private field in an object spread in docs/LANGUAGE.md — see SWEEP S6 — object spread and private fields
        status: pending
      - id: s6-test
        content: Add the case matching the rule — under option 1 a new diagnostic code with a tests/link negative (expected.err) whose message names the rewrite, and a positive case for a spread of a class without private fields — and run each once with the change reverted — see SWEEP S6 — object spread and private fields
        status: pending
  - id: s7-spread-soak
    title: SWEEP S7 — re-run the Chrome wasm-arena soak that object-spread criterion 7 skipped
    goal: The Chrome wasm-arena soak's result on main, a pass or a flake with a count, is recorded from the interop.yml job that runs it.
    verification: gh run list --workflow interop.yml --branch main --limit 25
    status: pending
    issue: 1939
    todos:
      - id: s7-soak
        content: Count the "chrome wasm-arena soak (ten minutes)" job's results over the recent main runs of .github/workflows/interop.yml and record the pass and failure count, with the run ids, on the issue; close the stage if none failed — see SWEEP S7 — re-run the wasm-arena soak
        status: pending
  - id: s8-destructuring-notes
    title: SWEEP S8 — destructuring declarations, the using-mix message and the pattern display key collision
    goal: The diagnostic for using s = scope(), [a] = xs reads correctly, and two patterns at different offsets can no longer share a display key.
    verification: node tests/run.js link && node tests/run.js diagnostics && npm run check && npm run lint
    status: pending
    issue: 1943
    todos:
      - id: s8-message
        content: Fix the message for a using declaration mixed with a destructuring declarator in src/ so it names the destructuring declarator and its rewrite (a separate const), and no longer lists only scope(), lock() and arena() now that handle classes can be used; grep the old wording across the repo and update its tests/wordings entry — see SWEEP S8 — destructuring declarations notes
        status: pending
      - id: s8-key
        content: First reproduce two patterns that share a pattern.<offset> display key (src/syntax/nodes.ts:672 keys on the pattern's start offset); if no program does, record that on the issue and close the todo, otherwise make the key unique with a case that fails when the change is reverted — see SWEEP S8 — destructuring declarations notes
        status: pending
  - id: s9-yaml-perf
    title: SWEEP S9 — std/yaml performance tune, 2x faster than the reference parser with SIMD scans
    goal: bench/yaml-compare shows std/yaml at least 2x faster than @amritk/yaml and docs/BENCHMARKS.md has a yaml row with its commit.
    verification: node bench/yaml-compare/run.mjs --base build/seed/bin/nish && node tests/run.js yaml && node tests/run.js performance && node bench/run.mjs --instructions --check && npm run lint
    status: pending
    issue: 1946
    todos:
      - id: s9-base-flag
        content: Give bench/yaml-compare/run.mjs a --base <compiler> switch, as bench/json-fields/run.mjs has, so the before and after figures can be rerun from main — see SWEEP S9 — std/yaml performance tune
        status: pending
      - id: s9-baseline
        content: Take an interleaved same-machine baseline of bench/yaml-compare on a trusted run and record the noise band — see SWEEP S9 — std/yaml performance tune
        status: pending
      - id: s9-simd-scans
        content: Add SIMD scans to the std/yaml scanner whose lanes src/analysis/bounds.ts proves in range, keeping every bad input a Result, and measure each cut against the band — see SWEEP S9 — std/yaml performance tune
        status: pending
      - id: s9-row
        content: Add a yaml row to docs/BENCHMARKS.md naming the commit whose bench code produced it — see SWEEP S9 — std/yaml performance tune
        status: pending
  - id: s10-server-stack-slices
    title: SWEEP S10 — check whether the Postgres and bcrypt-pool slices of server-stack-1 were built
    goal: Each of the s5-postgres and s10-bcrypt-pool slices is shown to be covered by a later run or is scheduled as its own stage.
    verification: node tests/run.js postgres && node tests/run.js bcrypt
    status: pending
    issue: 1949
    todos:
      - id: s10-check
        content: Check std/ and the design notes for what tracker 1114's s5-postgres and s10-bcrypt-pool slices would have built, and record each as covered or open — see SWEEP S10 — check the server-stack-1 slices
        status: pending
      - id: s10-open
        content: Add a stage or file an issue for each slice found open — see SWEEP S10 — check the server-stack-1 slices
        status: pending
  - id: s11-server-stack-nits
    title: SWEEP S11 — server-stack-1 non-blocking follow-ups, checked against main and fixed
    goal: Each of the six follow-ups from tracker 1114 is either fixed or shown already fixed.
    verification: node scripts/gen-reference.mjs --check && node docs/check-links.mjs && npm run lint
    status: pending
    issue: 1952
    todos:
      - id: s11-guide-1126
        content: Correct the CLI guide's "5,000-line server … a second and a half" claim from 1126 to what docs/wp48 measured, and make the vacuous settledCompiled.length === 0 assertion one that fails when the repair is removed — see SWEEP S11 — server-stack-1 non-blocking follow-ups
        status: pending
      - id: s11-tests-1134
        content: Add the tests 1134 was missing (the 3- and 4-byte key-encode path, malformed JSON input, a valid ES384 token verifying) and correct its record's "103 checks" to the real count — see SWEEP S11 — server-stack-1 non-blocking follow-ups
        status: pending
      - id: s11-build-cancel
        content: Make cancelling a build kill the builder's process group, with a test that cancels a build in flight and fails when the kill is removed — see SWEEP S11 — server-stack-1 non-blocking follow-ups
        status: pending
      - id: s11-bench-readme
        content: Fix the stale bench README and the ephemeral-port overlap in bench/http.mjs, and give the 413 answer a problem+json body with a check that reads it, from 1123 — see SWEEP S11 — server-stack-1 non-blocking follow-ups
        status: pending
      - id: s11-release-yml
        content: The Total row of docs/security/README.md (line 102) equals the sum of its rows on main at c84ac3eb, so leave it; add a check to scripts/security-scope.mjs that fails when the Total differs from the row sums, with a self-test that a row changed without the Total fails; the release.yml module-count item is already met (the gate counts from scripts/std-module-paths.mjs) — see SWEEP S11 — server-stack-1 non-blocking follow-ups
        status: pending
  - id: s12-fuzz-panic-test
    title: SWEEP S12 — test that a panicking fuzz target is reported as a crash
    goal: A test proves the fuzz harness reports a target that panics as a crash rather than a pass.
    verification: node tests/run.js fuzz && npm run lint
    status: pending
    issue: 1954
    todos:
      - id: s12-test
        content: Add a fuzz target that panics on purpose under tests/fuzz/ (outside the targets the CI jobs fuzz) and a check in the `fuzz` section of tests/suite/runtime.js that the harness reports a crash by its exit status, run once with the harness's panic-to-abort hook removed to show the check then fails — see SWEEP S12 — a panicking fuzz target is reported as a crash
        status: pending
  - id: s13-hardware-checks
    title: SWEEP S13 — the checks that need a person or a real GPU
    goal: The Discord and Facebook link unfurls of the og-video page and WebGPU on a real GPU are checked by hand and each result is recorded.
    verification: npm run lint
    status: pending
    labels: [deferred]
    issue: 1958
    todos:
      - id: s13-unfurl
        content: Check the Discord and Facebook link unfurls for the og-video page by hand, criterion 7 of tracker 1694 — see SWEEP S13 — the checks that need a person or a real GPU
        status: pending
      - id: s13-webgpu
        content: Run the break-web WebGPU path on a real GPU and record the result, from tracker 1505 — see SWEEP S13 — the checks that need a person or a real GPU
        status: pending
  - id: s14-stale-fuzz-lines
    title: SWEEP S14 — stale fuzz lines in the http1-codec and tls security records
    goal: docs/security/http1-codec.md and docs/security/tls.md say the websocket-client and tls-server-flight targets ran their 30 minute fuzz step.
    verification: node scripts/security-scope.mjs && node docs/check-links.mjs && npm run lint
    status: pending
    issue: 1960
    todos:
      - id: s14-http1
        content: Replace "not yet run" for websocket-client at docs/security/http1-codec.md lines 106 to 110 with the fuzz.yml runs whose websocket-client job succeeded, naming each run and its length — see SWEEP S14 — stale fuzz lines
        status: pending
      - id: s14-tls
        content: Replace "not yet run under libFuzzer" (line 210) and "has had only CI's replay" (line 212) for tls-server-flight in docs/security/tls.md with the runs whose tls-server-flight job succeeded (41088949452, 41163861432, 42333459360, 43551037262, and later ones such as 48924976867 after checking each) — see SWEEP S14 — stale fuzz lines
        status: pending
  - id: s15-wp61-62-65-lines
    title: SWEEP S15 — stale initializer lines in the WP61 and WP62 notes
    goal: The WP61 and WP62 notes no longer say a class field initializer must be a literal.
    verification: node docs/check-links.mjs && npm run lint
    status: done
    issue: 1961
    todos:
      - id: s15-wp61
        content: Correct the initializer-must-be-a-literal sentence at docs/wp61-json-typed-checks.md lines 138 to 139 — see SWEEP S15 — stale initializer lines in the WP61 and WP62 notes
        status: done
      - id: s15-wp62
        content: Correct the same sentence at docs/wp62-json-schema-classes.md line 103 and its docs/LANGUAGE.md:3017 citation — see SWEEP S15 — stale initializer lines in the WP61 and WP62 notes
        status: done
  - id: s16-pki-26
    title: SWEEP S16 — the two transient net_http3 test failures from #1463
    goal: The transient clang crash and performance diagnostics are reproduced and fixed, or recorded on #1463 as not reproducible with the loop count; PKI-26 and PKI-28 are left to CRYPTO S8 (#1028).
    verification: node tests/run.js net_http3
    status: pending
    issue: 1463
    todos:
      - id: s16-transient
        content: Loop node tests/run.js net_http3 on main under load to reproduce the clang exit 135 and the performance diagnostics in tests/link/net_http3/arena.ts, and record the outcome with the loop count — see SWEEP S16 — the transient net_http3 failures
        status: pending
  - id: s17-secret-pin
    title: SWEEP S17 — the secret-alias mutation pin exemption and the neutral-wording rule
    goal: The reject_secret_alias_declarator_moved exemption is kept or removed by a recorded decision, and the neutral wording process line is adopted or declined.
    verification: node tests/run.js reject_secret_alias && npm run lint
    status: pending
    issue: 661
    todos:
      - id: s17-pin
        content: Apply the decision on the declarator_moved exemption in the pin in tests/run.js, renaming the case out of the reject_secret_alias_ set if chosen — see SWEEP S17 — the secret-alias mutation pin
        status: pending
      - id: s17-wording
        content: Adopt or decline the CLAUDE.md line proposed in the close-out comment of tracker 625 about neutral public wording before a fix merges — see SWEEP S17 — the secret-alias mutation pin
        status: pending
---

# Follow-ups collected from closed feature runs

## Context
No roadmap page. Stages SWEEP S1 to S15 come from #1821, a collection issue; it is linked from the parent issue rather than attached to any one stage. #1821 is now closed as superseded by this plan. #1463 and #661 are the issues of S16 and S17. The item numbers below are the trackers each line came from; #1821 says none of it was re-checked against `main` beyond what the line says, so each stage begins by checking its own claim.

## Run 2 (2026-12-31), refined against main @ 118895ce6

Run 1 (#4060) merged or settled S1, S2, S3, S4, S10, S12, S15 and S16. This section replaces Run 1's stage table; its Owns lists hold, with the changes below.

- **Every pull request Run 1 was waiting on has merged.** The owner lifted the open-pull-request limit for this plan, so no stage waits for room.
- **S14's lines moved.** The claims are now at `docs/security/http1-codec.md:108` (`websocket-client`, "not yet run") and `docs/security/tls.md:221` (`tls-server-flight`, "not yet run under libFuzzer; CI's fuzz smoke replays its 12-seed corpus"). The `fuzz (websocket-client)` and `fuzz (tls-server-flight)` jobs succeeded in `fuzz.yml` runs 41088949452, 41163861432, 42333459360, 43551037262 and 48924976867, each about 30 minutes. Each run as a whole is `failure`, because other targets in it failed, so the records name the jobs and never call the run successful.
- **S9 owns two more files**, `tests/link/std_json_schema_file_caps/expected.caps.json` and `tests/link/std_json_schema_http_caps/expected.caps.json`, which cite lines of `std/yaml-json.ts`. The lines `docs/wp48-layout-survey.txt`, `docs/wp68-shared-libraries.md` and `docs/wp70-linter-surface.md` cite are records of a dated survey and are left alone.
- **A pull request goes up as a draft**, and the lead makes it ready. The full suite runs only then.

| stage | issues | starts after |
|---|---|---|
| s14-stale-fuzz-lines | #1960 | nothing |
| s9-yaml-perf | #1946 | nothing |
| spread | #1935, #1938 | #4538 (`src/analysis/attributes.ts`), and an order agreed with #4457, whose `s3-flat-writer` and `s4-js-views` own the same checker files |
| s11-server-stack-nits | #1952 | s14 (`http1-codec.md`), s9 (`bench/README.md`), #4538 (`docs/wp7-runtime.md`), and #4337's `s13-text-input` (`src/capabilities/c-symbols.ts`, `tests/runtime-budgets.js`) |
| s8-destructuring-notes | #1943 | spread, and #4337 for `docs/wp92-signals.md` |
| s17-secret-pin | #661 | s8, s11. It edits `CLAUDE.md`, so the owner merges it |

The private-field decision and both S17 decisions take their recommended option 1 unless the owner answers otherwise.

## Run 1 (2026-12-25), refined against main @ c84ac3eb7

What moved since the plan was approved, checked on `main`:

- **S15 is done.** #3626 (0ddf8bd1) corrected both notes. Its sub-issue closes without a pull request.
- **S5 and S6 are one stage, `spread`.** Both change `checkSpreadSource` (`src/checker/members.ts:1049`) and the same `docs/LANGUAGE.md` section. Its pull request closes #1935 and #1938.
- **S1, S2, S3, S4, S10 and S16 check `main` and change no file.** Each is a session that pushes nothing and posts one report on the tracking issue. The lead files what fails. #1463 stays open after S16, because CRYPTO S8 (#1028) holds its other half.
- **S11's Total row is already right** (3 / 25 / 133 / 295 fixed, 0 / 1 / 7 / 134 open over 75 rows). Only the check that keeps it right is left.
- S7 and S13 are `deferred` and not in this run.

**Shared (append-only):** none. `tests/run.js` is edited by one stage at a time.

**Generated (regenerate, never hand-edit):** `docs/reference/**`, the reference routes in `scalar.config.json`, `tests/self/goldens/checked/**`, `tests/differential/goldens/**`, `docs/site/break/**`, `examples/break-web/help.ts`, `docs/IR_COOKBOOK.md`.

**Pull requests wait for room.** The owner decided on 2026-12-24, for the runs then in flight, that no new stage starts until 15 or fewer pull requests are open, not counting the release PR. This run applies the same limit to the stages that open one, and a deadline that passes only because of it moves by as much. If #4016 has split `tests/run.js` when a stage starts, `tests/suite/**` stands for it, and a new top-level block is named in `AREAS` in `scripts/split-suite.mjs`.

| stage | issues | opens a PR | starts after |
|---|---|---|---|
| s1-accept-destructuring | #1878 | no | nothing |
| s2-accept-wp39 | #1894 | no | nothing |
| s3-accept-wp50 | #1930 | no | nothing |
| s4-accept-soundness-fuzz | #1932 | no | nothing |
| s10-server-stack-slices | #1949 | no | a free slot |
| s16-pki-26 | #1463 | no | a free slot |
| s12-fuzz-panic-test | #1954 | yes | room |
| s14-stale-fuzz-lines | #1960 | yes | room, #3996 and #3763 |
| s9-yaml-perf | #1946 | yes | room, #3763, #4032 and #3527 |
| s11-server-stack-nits | #1952 | yes | room, s12, s14 (http1-codec.md), s9 (bench/README.md), #3682, #3838, #4025 |
| spread | #1935, #1938 | yes | room, #3924, #3822 and #3649 |
| s8-destructuring-notes | #1943 | yes | spread |
| s17-secret-pin | #661 | yes, merged by the owner (it edits `CLAUDE.md`) | s8, s11 |

### Owns

`tests/run.js` was split by area on 2026-12-25 (#4016), so a stage that named it also owns the `tests/suite/` file its checks moved to: the `fuzz` section is in `tests/suite/runtime.js`, the secret-alias pin and the `--watch` checks in `tests/suite/cli.js`. A new top-level block is registered under `AREAS` in `scripts/split-suite.mjs`.

- **s9-yaml-perf** Owns: `tests/link/std_json_schema_file_caps/**` · `tests/link/std_json_schema_http_caps/**` · `std/yaml*.ts` · `bench/yaml-compare/**` · `bench/README.md` · `bench/instructions.json` · `docs/BENCHMARKS.md` · `docs/security/yaml.md` · `tests/link/*yaml*/**`
- **s11-server-stack-nits** Owns: `docs/guide/using-nish/cli.md` · `docs/security/crypto-jwt.md` · `docs/security/README.md` · `docs/security/runtime.md` · `docs/security/http1-codec.md` · `docs/security/handler.md` · `docs/wp7-runtime.md` · `docs/wp51-function-references.md` · `docs/wp67-error-causes.md` · `docs/wp68-shared-libraries.md` · `tests/link/crypto_jwt*/**` · `tests/link/net_http1_server*/**` · `tests/link/net_handler*/**` · `src/driver/watch.ts` · `runtime/runtime-os.c` · `runtime/nish.h` · `runtime/nish.d.ts` · `src/capabilities/c-symbols.ts` · `tests/runtime-budgets.js` · `std/net/http1-server.ts` · `std/net/handler.ts` · `bench/http.mjs` · `bench/README.md` · `scripts/security-scope.mjs` · `tests/run.js` · `tests/suite/**`
- **s12-fuzz-panic-test** Owns: `tests/fuzz/**` · `scripts/fuzz.sh` · `tests/run.js` · `tests/suite/runtime.js`
- **s14-stale-fuzz-lines** Owns: `docs/security/http1-codec.md` · `docs/security/tls.md`
- **spread** Owns: `src/checker/members.ts` · `src/checker/program.ts` · `src/checker/structs.ts` · `src/syntax/parser.ts` · `src/analysis/attributes.ts` · `src/diagnostics/codes.ts` · `docs/LANGUAGE.md` · `docs/guide/language/classes-and-interfaces.md` · `tests/cases/*obj*spread*` · `tests/link/*spread*/**` · `tests/wordings/**` · `tests/nish-cmp/**` · `tests/runner-costs.json` · `tests/shard-costs.json`
- **s8-destructuring-notes** Owns: `src/features/parallel/parallel.ts` · `src/syntax/nodes.ts` · `src/diagnostics/codes.ts` · `docs/LANGUAGE.md` · `docs/wp92-signals.md` · `tests/cases/**` · `tests/wordings/**` · `tests/nish-cmp/**` · `tests/runner-costs.json` · `tests/shard-costs.json`
- **s17-secret-pin** Owns: `CLAUDE.md` · `docs/LANGUAGE.md` · `docs/security/secret.md` · `tests/cases/reject_secret*` · `tests/runner-costs.json` · `tests/shard-costs.json` · `tests/run.js` · `tests/suite/cli.js`

### Acceptance criteria
Derived from the plan and its issues, not given separately. Each is settled on merged `main`.

1. The trackers #1576, #1433, #1270 and #883 each have a posted table with a verdict for every one of their criteria, and every criterion that failed has an issue.
2. #1114's `s5-postgres` and `s10-bcrypt-pool` slices are each recorded as covered, naming the code and test, or have an issue. The `net_http3` loop's count, load and result are recorded for #1463.
3. `{ ...a, ...b }` compiles when `b` supplies a field whose type in `a` does not fit, agrees with Node, and its IR does not copy the overridden field. The same program with no later supplier is still refused with NL2708.
4. Spreading an instance into a type that declares its `private` field is refused with a new code whose message says to set the public fields by name, and `docs/LANGUAGE.md` states the rule.
5. `using s = scope(), [a] = xs` is refused with a message that names the destructuring declarator and the separate `const`, and that no longer says only `scope()`, `lock()` and `arena()` can be used.
6. `bench/yaml-compare/run.mjs --base <compiler>` runs, `docs/BENCHMARKS.md` has a yaml row naming its commit and noise band, and the row shows `std/yaml` at least 2x faster than `@amritk/yaml`.
7. Cancelling a build under `nish run --watch` leaves none of the builder's processes running. A carrier-made 413 has an `application/problem+json` body. A valid ES384 token verifies in the JWT test. `node scripts/security-scope.mjs` exits non-zero when one row of `docs/security/README.md` changes and its Total does not.
8. A fuzz target that panics on purpose is reported as a crash by exit status, by a check in the `fuzz` section.
9. `docs/security/http1-codec.md` and `docs/security/tls.md` name successful libFuzzer runs for `websocket-client` and `tls-server-flight`, and say no longer that they have not run.
10. The secret-alias mutation pin covers every `reject_secret_alias_*` case with no exemption by name, and `CLAUDE.md`'s Security section holds the line the owner adopted.

## SWEEP S1 — run the destructuring-declarations acceptance pass on main
From tracker #1576, 11 criteria, merged as #1593. A verification pass by a session that builds `main`, not a code change; file what fails. The cases are named `destructure_*`, so the filter is `destructur` (`destructuring` selects nothing).

## SWEEP S2 — run the WP39 acceptance pass on main
WP39 (`docs/wp39-http-server.md`). Tracker #1433, 10 criteria. Its stale doc lines are in the DOCS plan, not here.

## SWEEP S3 — run the WP50 S3 storage-driven acceptance pass on main
WP50 (`docs/wp50-wasm-host.md`). Tracker #1270, 11 criteria, #1273 merged.

## SWEEP S4 — run the compiler-soundness-fuzzing acceptance pass on main
Tracker #883, 8 criteria, #897, #902 and #924 merged. #883 is closed and its acceptance never ran. The differential is `tests/differential/soundness.js` (its weekly run is `soundness-fuzz.yml`); `node tests/run.js soundness` selects only one case, `acc_soundness`, so it is not the verification.

## SWEEP S5 — object spread, NL2708 over-refuses and the spread attribute facts are coarse
From tracker #1349. Reproduced with the 0.73.0 seed: `{ ...a, ...b }` where `b: OnlyX` supplies `x` is refused with NL2708. The rule row is `docs/LANGUAGE.md:7527`. The cases are named `obj_spread_*`, so `object_spread` selected none of them.

The loosening must cost nothing at run time: the earlier spread must not copy a field a later spread overwrites, and the positive case's golden `.ll` shows it. It makes a refused program compile, so `CLAUDE.md`'s rule applies: `file: "exit"` `DECLARED` entries for any corpus program it flips, and a grep of `docs/wp*.md`, `docs/MASTER_PLAN.md` and `tests/**` comments for the old rule's wording.

The "coarse attribute facts" half is not reproduced: `src/analysis/attributes.ts` (about lines 3059 to 3075 and 4565 to 4572) already records facts per copied field through `copy.fields`, and falls back to unknown only when `nodeSpreadCopies` is null. That todo starts by finding a program that shows the loss.
Likely files: `src/`, `src/analysis/attributes.ts`, `tests/cases/obj_spread_override_type`, `docs/LANGUAGE.md`.

## SWEEP S6 — object spread, a private field spreads into a target that declares it
From #1349. Reproduced with the 0.73.0 seed: a class with a `private x` spreads into an interface `T` and into a class `Q` that declares `private x`, and both compile. A wider gap sits under it: a read of a `private` field from outside its class also compiles, so `private` is accepted and not enforced anywhere. That gap is outside this stage; the stage records it on the issue.

### Decision needed — a private field in an object spread
1. **(Recommended)** Refuse a spread whose source has a `private` field, under a new diagnostic code with a `tests/link` negative. The message names the rewrite: set the public fields by name.
2. Allow it where the target declares the field, and write that rule in `docs/LANGUAGE.md`.

If this is skipped, the stage takes option 1.

## SWEEP S7 — re-run the Chrome wasm-arena soak that object-spread criterion 7 skipped
From #1349 criterion 7: the soak flake was never re-run by hand. It does not need a person: the soak runs on every main push as the "chrome wasm-arena soak (ten minutes)" job of `.github/workflows/interop.yml`. Of the last 25 main runs of that workflow that were not cancelled, 17 succeeded, 1 was skipped and none failed. The stage records that count, with the run ids, and closes. `node tests/run.js wasm` does not run the soak, so it is not the verification.

## SWEEP S8 — destructuring declarations, the using-mix message and the pattern display key collision
From #1576's round-8 non-blocking notes. Reproduced with the 0.73.0 seed: `using s = scope(), [a] = xs` is refused at the destructuring declarator with "`using` takes only `scope()` or a `Mutex`'s `lock()` from `nish/threads`, or the builtin `arena()`, in this version…", which neither names the destructuring nor fits a language where a handle class can be `using`d. The `pattern.<offset>` collision is not reproduced: `src/syntax/nodes.ts:672` keys on the pattern's start offset alone, so a collision needs two patterns at the same offset (for example in two modules, if the key is ever compared across them); that todo starts by finding a program that collides. The section is `diagnostics`; `diagnostic-coverage` selected nothing.

## SWEEP S9 — std/yaml performance tune, 2x faster than the reference parser with SIMD scans
From #842 criteria 6 and 7 (at least 2x faster than `@amritk/yaml`, SIMD scans). `bench/yaml-compare` exists (its `--rounds` defaults to 15) but takes no `--base <compiler>`, which `CLAUDE.md` requires of a bench cited for a before/after figure; no yaml row is in `docs/BENCHMARKS.md`. Needs a trusted bench run; the `perf` rules apply: 5 or more interleaved rounds, each side's median and spread, the A-vs-A band and the CPU model string in the PR body and under the table.

The SIMD scans read untrusted YAML, so every lane access is one `src/analysis/bounds.ts` proves in range (an unguarded one is an unproven panic site) and bad input still answers a `Result`. Pins this stage moves: the `std/yaml*.ts` line citations in `tests/link/*/expected.caps.json`, `tests/link/*/expected.panics`, `tests/wordings/*.err` and `docs/reference/diagnostics/`; `bench/instructions.json` rows (a rise needs a recorded `raises` entry); `tests/self/goldens/checked/`; and `docs/reference/` if a doc comment changes.

## SWEEP S10 — check whether the Postgres and bcrypt-pool slices of server-stack-1 were built
From #1114: the `s5-postgres` and `s10-bcrypt-pool` slices never started. #1821 says to check whether later runs covered them before scheduling. On main, `std/net/postgres*.ts` and `std/crypto/bcrypt*.ts` exist, with link tests (`thread_bcrypt_*` among them), so each slice is likely covered at least in part; the stage compares each against the slice's criteria (#1114 criteria 5 and 8) before marking it covered.

## SWEEP S11 — server-stack-1 non-blocking follow-ups, checked against main and fixed
From #1114's closing comment, each still to be checked against `main`: the #1126 guide overclaim and vacuous `settledCompiled` assertion, the missing #1134 tests and its "103 checks" (there are 111), the #1131 build-cancel gap, the #1123 stale bench README, `bench/http.mjs` port overlap and empty 413 body, the stale module-count message in `release.yml`, and drift in the `docs/security/README.md` Total. These are grouped because each is small.

Checked on main: the `release.yml` item is met, since the tarball gate takes the module list from `scripts/std-module-paths.mjs` and prints the count it checked. The Total has drifted: line 93 says 3 / 21 / 118 / 262 fixed and 0 / 1 / 2 / 91 open, and the 66 rows sum to 3 / 22 / 121 / 278 and 0 / 1 / 3 / 113 (footnote 8 already says twins are counted in each record). A hand-kept total drifts again, so the stage adds the check that fails on it.

## SWEEP S12 — test that a panicking fuzz target is reported as a crash
From #888 (security-parser-fuzzing). No such check is in `tests/run.js` today; the fuzz section (`node tests/run.js fuzz`) only replays each target's corpus. The check proves the crash by the harness's exit status, not by libFuzzer's message text, and is run once with the panic-to-abort hook removed to show it fails. Likely files: `tests/fuzz/`, `tests/fuzz/harness.c`, `tests/run.js`.

## SWEEP S13 — the checks that need a person or a real GPU
Deferred: needs a person or hardware. #1694 og-video criterion 7 (Discord and Facebook unfurls) and #1505 break-web (WebGPU on a real GPU).

## SWEEP S14 — stale fuzz lines in the http1-codec and tls security records
From the first comment on #1821. `docs/security/http1-codec.md:106-110` says the `websocket-client` target has not run under libFuzzer, and `docs/security/tls.md:210` and `:212` say `tls-server-flight` has not run under libFuzzer and has had only CI's replay. Both ran a 30-minute Fuzz step that succeeded in `fuzz.yml` runs 41088949452, 41163861432, 42333459360 and 43551037262. Check each claim ("only", "never") against the runs before editing, per `CLAUDE.md`.

## SWEEP S15 — stale initializer lines in the WP61 and WP62 notes
From the second comment on #1821, after the class-field-initializer PR #1829 (merged 2026-11-20). WP61 `docs/wp61-json-typed-checks.md:138-139`, WP62 `docs/wp62-json-schema-classes.md:103` (its `LANGUAGE.md:3017` citation points at unrelated text). Closing WP65 S3 (#1889, still open) is not this stage's: the WP65 plan's own `s3-verify-close` todo owns it, so it has one owner.

## SWEEP S16 — the two transient net_http3 test failures from #1463
#1463's transient failures. Its criterion 2 (http-client list items) is carried by the DOCS plan's S2, which the owner's 2026-11-23 decision on #1296 now binds. Its criterion 5, PKI-26 (`rfc5280::nc::permitted-dns-match-noncritical`, still a row in `tests/link/crypto_pki_limbo/divergences.ts`) and the public-suffix item PKI-28, belong to #1028, which is stage CRYPTO S8 of the crypto-hardening plan (its `s8-pki` and `s8-psl` todos); this stage does not repeat them, so each has one owner. #1463 closes when this stage and CRYPTO S8 are both done.

Transient on main @ 06c04601, not reproduced since: clang exit 135 building `src/compile.ts` for `net_http3`, then `performance:` diagnostics in `tests/link/net_http3/arena.ts` and `tests/link/net_quic_conn/client.ts`. Belongs with WP34 (network stack). A run that does not reproduce records how many loops it ran and under what load.

## SWEEP S17 — the secret-alias mutation pin exemption and the neutral-wording rule
#661, follow-up to #642. The pin requires 38 of 39 `reject_secret_alias_*` cases to compile with the fix reverted; `reject_secret_alias_declarator_moved` is exempt because NL2445 refuses it either way. The figures date from #642; `tests/cases` now holds 82 `reject_secret_alias*` files, so the stage recounts before editing. The pin runs when the filter is `secret alias mutation` or starts with `reject_secret_alias` (`tests/run.js` about line 33606); `nish:secret` does not select it. Criterion 9 asks whether to adopt the CLAUDE.md line proposed in #625's close-out comment.

### Decision needed — the declarator_moved exemption
1. **(Recommended)** Rename the case out of the `reject_secret_alias_` set (it tests NL2445, not the alias rule) and drop the exemption, so the pin covers every case in the set with no name list.
2. Keep the exemption by name.

If this is skipped, the stage takes option 1.

### Decision needed — the neutral-wording line
1. **(Recommended)** Adopt line 3 of #625's close-out comment into `CLAUDE.md`'s Security section: "Before a security fix merges, ledger and review comments name the class of route, never a program that reads the protected value." It matches `SECURITY.md`'s private reporting.
2. Decline it and record why on #661.

If this is skipped, the stage takes option 1.
