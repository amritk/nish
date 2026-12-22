---
name: Documentation follow-ups
overview: Open documentation gaps from closed feature runs are overlong paragraphs and pages under the owner's 120-word rule, a LANGUAGE.md Builtins trim with its seven spec inconsistencies, and stale lines in security and design notes. The Scalar sidebar (S1) and the AI.md emit-ts step (S5) have landed.
priority: 70
issue: 1876
stages:
  - id: s1-scalar-nav
    title: DOCS S1 — give the guide a site-wide sidebar and render reference links
    goal: The Scalar preview shows a sidebar with Introduction, Getting started, Language and Using Nish on every page, and a guide link to LANGUAGE.md or another reference document renders rather than downloads.
    verification: node docs/check-links.mjs && npm run lint
    status: done
    issue: 591
    todos:
      - id: s1-decide-nav
        content: Done. The owner decided on 2026-11-23 that the navigation already met the issue on main — see DOCS S1 — give the guide a site-wide sidebar
        status: done
      - id: s1-decide-links
        content: Done. LANGUAGE.md and INSTALL.md are routed, other unrouted targets are GitHub URLs, and docs/check-links.mjs enforces it; #591 closed 2026-12-06 — see DOCS S1 — give the guide a site-wide sidebar
        status: done
  - id: s2-long-pages
    title: DOCS S2 — apply the 120-word paragraph rule as a CI check and split the long reference pages
    goal: A lint check fails on any paragraph or list item over 120 words in guide pages, generated reference pages and hand-written reference pages, every current breach is rewritten, and the long single pages are split as the decision below says.
    verification: node scripts/gen-reference.mjs --check && node docs/check-links.mjs && npm run lint && npm run lint:dead
    status: pending
    issue: 1296
    labels: [needs-decision]
    todos:
      - id: s2-rule-check
        content: Write the owner's 2026-11-23 rule into docs/README.md and add a check to npm run lint that counts each paragraph and each list item (the bullet line plus its continuation lines, nested items counted apart) in docs/guide/, docs/reference/ and the hand-written reference pages, with a self-test that a 121-word paragraph and a 121-word list item fail and a 120-word one passes — see DOCS S2 — apply the 120-word paragraph rule
        status: pending
      - id: s2-split-reference
        content: Rewrite the over-long paragraphs the check finds, starting with std/README.md, docs/INSTALL.md, docs/RUN_UNDER_NODE.md and the generated sections of bench/run.mjs, and add the missing x:begin and x:end markers for "Scheduling a divided region" (docs/BENCHMARKS.md:271) — see DOCS S2 — apply the 120-word paragraph rule
        status: pending
      - id: s2-split-pages
        content: Split the long single pages (generated builtins reference, std/README.md, the standard-library guide page, docs/security/tls.md) in scripts/gen-reference.mjs and scalar.config.json as the page-split decision says — see DOCS S2 — apply the 120-word paragraph rule
        status: pending
      - id: s2-list-items
        content: Split the http-client.md list items over 120 words (124, 185 and 122 as #1463 counted them), which the rule now binds — see DOCS S2 — apply the 120-word paragraph rule
        status: pending
      - id: s2-wrong-facts
        content: Fix the stale line citations in docs/security/crypto-x509.md (x509.ts:753, pemToDer is at 1354), json.md and yaml.md, each checked against main first — see DOCS S2 — apply the 120-word paragraph rule
        status: pending
  - id: s3-trim-builtins
    title: DOCS S3 — trim LANGUAGE.md Builtins to its rules and settle the spec inconsistencies
    goal: The 12 named LANGUAGE.md Builtins subsections keep every rule and drop the reference text the JSDoc now carries, with links to the generated reference, and each of the seven spec inconsistencies reads as src/ enforces it.
    verification: node scripts/gen-reference.mjs --check && node docs/check-links.mjs && node tests/run.js panics && node tests/run.js dts && npm run lint && npm run check
    status: pending
    issue: 1252
    todos:
      - id: s3-grep-pointers
        content: Grep src/, tests/, docs/, std/, .claude/ and CLAUDE.md for quotes and anchors of the text to be cut, including checks in tests/run.js that read LANGUAGE.md literally — see DOCS S3 — trim LANGUAGE.md Builtins to its rules
        status: pending
      - id: s3-trim
        content: Trim the 12 subsections of docs/LANGUAGE.md under Builtins to rules only, keep headings, and point links at the generated reference pages — see DOCS S3 — trim LANGUAGE.md Builtins to its rules
        status: pending
      - id: s3-inconsistencies
        content: Make each of the seven inconsistencies (Math.random effect, never returns, spawnWithFds row, setCpuAffinity, toI32 row, the older using passage, the NET_ constants row) say what src/ enforces, citing the src/ line in the PR body; where src/ itself disagrees with itself, stop and open a decision block for that item — see DOCS S3 — trim LANGUAGE.md Builtins to its rules
        status: pending
      - id: s3-regen
        content: Regenerate docs/reference with node scripts/gen-reference.mjs and check anchors still resolve — see DOCS S3 — trim LANGUAGE.md Builtins to its rules
        status: pending
  - id: s4-stale-lines
    title: DOCS S4 — fix the stale lines the issue sweep missed
    goal: Each stale line named on the acceptance issue is corrected against what main now holds.
    verification: node docs/check-links.mjs && node scripts/gen-reference.mjs --check && node scripts/security-scope.mjs && npm run lint
    status: pending
    issue: 1837
    todos:
      - id: s4-wp39
        content: Replace the claim that no figures are in BENCHMARKS.md in the G8 row of docs/wp39-http-server.md (line 242), linking the BENCHMARKS.md section that now answers it — see DOCS S4 — fix the stale lines the issue sweep missed
        status: pending
      - id: s4-p384-list
        content: Done on main. The nish/crypto module list in docs/LANGUAGE.md (near line 3299) names p384 — see DOCS S4 — fix the stale lines the issue sweep missed
        status: done
      - id: s4-x509
        content: Update the "planned as nish/crypto/pki" text in docs/security/crypto-x509.md (the X509-5 row, line 173, and line 265) to say std/crypto/pki.ts exists — see DOCS S4 — fix the stale lines the issue sweep missed
        status: pending
      - id: s4-regex-fuzz
        content: Fix docs/security/regex.md line 115 to say tests/fuzz/targets/regex.ts exists, and add a Fuzzed line only for a fuzz.yml run whose regex job succeeded (48924976867 did; 50436829392, 47472758347, 46102417150 and 44860632868 failed), naming the run; in the same edit record the regex job's repeated libFuzzer timeout in Regex.addThread as an open finding and move the regex row's counts in docs/security/README.md — see DOCS S4 — fix the stale lines the issue sweep missed
        status: pending
  - id: s5-emit-ts-node
    title: DOCS S5 — say in AI.md how Node finds the nish runtime for --emit-ts output
    goal: Following docs/AI.md's --emit-ts check with a compiler from install.sh runs the emitted program under Node instead of failing with ERR_MODULE_NOT_FOUND.
    verification: node docs/check-links.mjs && npm run lint
    status: done
    issue: 2000
    todos:
      - id: s5-ai-md-step
        content: Done in #2636 (merged 2026-12-02). docs/AI.md (lines 112 to 126) runs npm install --no-save nish@ the compiler's version and explains ERR_MODULE_NOT_FOUND — see DOCS S5 — say in AI.md how Node finds the nish runtime for --emit-ts output
        status: done
      - id: s5-try-it
        content: Done in #2636 — see DOCS S5 — say in AI.md how Node finds the nish runtime for --emit-ts output
        status: done
---

# Documentation follow-ups

## Context
No roadmap page. These are the open documentation issues left by closed feature runs. The `<<` negative test that #1837 listed is no longer needed: #2911 removed the refusal of shifts in a constant table, shifts now fold (pinned by `tests/cases/const_bitwise` and `tests/cases/const_table_narrow_shift`), and #1640 closed on that basis.

## DOCS S1 — give the guide a site-wide sidebar and render reference links
Done. #591 closed on 2026-12-06. The owner decided on 2026-11-23 that the navigation already met the issue on main; `LANGUAGE.md` and `INSTALL.md` are routed, other unrouted Markdown targets are linked as GitHub URLs, and `docs/check-links.mjs` enforces that.

## Run 2 (2026-12-22): S3 and S4
This run builds S3 and S4, which are disjoint and run side by side. S2 waits on the owner (see "Decision needed — how to cut S2" below) and is best built after both: S3 removes much of the over-long text from `docs/LANGUAGE.md`, and S4 edits `docs/security/crypto-x509.md`, which S2 also needs.

**Shared (append-only):** none.

**Generated (regenerate, never hand-edit):** `docs/reference/**`, the reference routes in `scalar.config.json`, `tests/self/goldens/checked/**`, `docs/site/break/**`, `examples/break-web/help.ts`, `docs/IR_COOKBOOK.md`.

### Acceptance criteria
Derived from the issues #1252 and #1837 and this plan, not given separately.

1. Each of the 12 named Builtins subsections of `docs/LANGUAGE.md` on `main` is present under its old heading and links the generated reference page for its subject. Together they are shorter than at the base commit, and each one that did not shrink (a subsection that was already all rules) is named in the PR body.
2. No rule was lost: every diagnostic code (`NLxxxx`), panic, refusal and Capabilities-table row the 12 subsections held at the base commit is still stated in `docs/LANGUAGE.md`, and every signature, return value or example that was cut is on the reference page the subsection links.
3. For each of the seven inconsistencies in #1252, `docs/LANGUAGE.md` says one thing everywhere, and a small program (or `--capabilities` output) compiled by `main`'s compiler behaves as it says; an item where `src/` disagrees with itself is named in an open decision request instead.
4. Every link and anchor in the docs resolves: `node docs/check-links.mjs` and `node scripts/gen-reference.mjs --check` exit 0 on `main`.
5. `docs/wp39-http-server.md`, `docs/security/crypto-x509.md` and `docs/security/regex.md` no longer say that no HTTP/2 and HTTP/3 figures exist, that `nish/crypto/pki` is planned, or that no regex fuzz target is in tree; each replacement links or names a thing that exists on `main`.
6. Any Fuzzed statement in `docs/security/regex.md` names a `fuzz.yml` run whose regex job concluded `success`, and claims only what that job's log shows. The same page records the timeouts of the failed regex jobs as an open finding, and the regex row of `docs/security/README.md` counts it.

## DOCS S2 — apply the 120-word paragraph rule as a CI check and split the long reference pages
#1296 after #1434 (which split the p256 and p384 docs and compiled the modules examples). Also #1463's criterion 2 (three http-client list items at 124, 185 and 122 words, a count the lead disputed); that issue is owned by the SWEEP plan, whose stage leaves the list-item split to this one.

**Decided** (owner, 2026-11-23, on #1296): the 120-word limit binds guide pages, generated pages, hand-written reference pages and list items, and becomes a CI check; the over-long paragraphs in `std/README.md`, `INSTALL.md` and the bench docs are rewritten to meet it. The check counts a list item as its bullet line plus its continuation lines, with nested items counted apart, so the #1463 dispute has one answer. The check's self-test must fail on a 121-word paragraph and on a 121-word list item; a check that passes both is not done.

The wrong-fact items, checked on main: `crypto-x509.md` cites `x509.ts:753` for `pemToDer`, now at line 1354; the `json.md` and `yaml.md` citations are still off. The issue's "empty `## [Unreleased]`" in `CHANGELOG.md` is not a fault: `scripts/changelog-gen.mjs` splices new entries under that heading and exits 1 without it, so it stays. `docs/guide/getting-started/installation.md` no longer shows 0.20.0. "Scheduling a divided region" is `docs/BENCHMARKS.md:271` and still has no begin and end markers.

Pins this stage moves: `docs/reference/` and its routes in `scalar.config.json` (regenerate with `node scripts/gen-reference.mjs`), and every anchor into a heading that a split renames (`node docs/check-links.mjs`).
Likely files: `docs/README.md`, a new `scripts/` check wired into `npm run lint`, `bench/run.mjs`, `scripts/gen-reference.mjs`, `scalar.config.json`.

### Decision needed — how to cut S2
Counted on `main` at 986770c3e (paragraphs, and list items without their nested items, fences, tables and headings left out): about 1,000 are over 120 words. 411 are in `docs/LANGUAGE.md`, 286 in `docs/security/`, 126 in `docs/BENCHMARKS.md`, 108 in `docs/guide/`, 73 in the other generated reference pages and 10 in the remaining hand-written pages. Rewriting them all and splitting four pages is not one reviewable PR. The decision request on #1296 holds the options.

### Decided — splitting the long single pages
**Decided** (owner, 2026-12-21, on #1296): option 1, one page per top-level section with a route each, and `gen-reference.mjs --check` fails on a generated page over a stated size.

The owner's decision covers paragraphs, not page length. The long pages are the generated `/reference/library/builtins` (about 95,000px), `std/README.md` (68k), `standard-library.md` (64k) and `docs/security/tls.md` (60k).

1. **(Recommended)** Split each into one page per top-level section, with a route per page in `scalar.config.json`, and have `scripts/gen-reference.mjs --check` fail on a generated page over a stated size, so a page cannot grow back.
2. Keep each as one page and add an in-page table of contents, with no size check.
3. Leave the pages as they are.

If this is skipped, the stage takes option 1.

## DOCS S3 — trim LANGUAGE.md Builtins to its rules and settle the spec inconsistencies
#1252: the reference material moved into JSDoc in #1245 and `scripts/gen-reference.mjs` now exists (the generator the issue waited for). Trim 12 subsections: console, Math, Numeric conversions, process, Arrays and strings as receivers, Bulk writes, Readonly arrays, Typed-array names have no `push` or `pop`, Arena, `Map` and `Set`, Typed JSON, Capabilities. Keep every rule, diagnostic, panic and the Capabilities table. Grep before cutting. The seven inconsistencies are listed in #1245's "Disagreements resolved".

Checked on main: all 12 subsections are still there, and the inconsistencies are still present, for example `Math.random`'s effect is `write` in the Math table and `entropy` in the Capabilities table, `panic` and `process.exit` are typed `void`, and the `process.spawn` capability row does not name `spawnWithFds`. The code that decides capabilities is now `src/capabilities/capabilities.ts` (`Math.random` at about line 401, `spawnWithFds` at 370 and 433, `setCpuAffinity` at 377). Each inconsistency is settled by what `src/` enforces, not by choosing the nicer wording; only an item where `src/` disagrees with itself needs the owner.

**Owns:** `docs/LANGUAGE.md` · `docs/reference/**` · `scalar.config.json` · `runtime/nish.d.ts` · `std/json-typed.ts` · `docs/guide/**` · `docs/AI.md` · `docs/RUN_UNDER_NODE.md` · `std/README.md` · `docs/security/json.md` · `tests/run.js`

`docs/LANGUAGE.md` is where the cut happens. The rest is owned only for what the cut moves: a rule or fact found only in `LANGUAGE.md` that belongs in the JSDoc before its paragraph goes, a sentence elsewhere that quotes the cut text, and the literal text pins in `tests/run.js` (its `docs/LANGUAGE.md` reads near lines 2319 and 2409). Headings stay. Before cutting a sentence, find it in the JSDoc or the reference page: if it is not there, move it there or keep it. A paragraph that mixes a rule and reference text keeps the rule. The seven inconsistencies are settled in the same PR; list each in the PR body with the `src/` line that decides it. Three need care:

- `Math.random`: the Math table's Effect column (`write`) and the Capabilities label (`entropy`) are two different facts, an effect and a capability. Check both against `src/`; if both are right, keep both and say in the text that they are different things.
- The `using` passages near lines 6001, 6019 and 8297: the first two quote diagnostics (`src/features/parallel/parallel.ts`, `src/diagnostics/codes.ts`) word for word. `src/` is not this stage's, so keep the quotes as the compiler prints them and correct the prose around them to say that a handle class takes `using` too. The diagnostics' own out-of-date wording goes in the PR body as a follow-up.
- `toI32`: the "(i32, i64, or f64)" text is a quoted diagnostic near line 20198, outside the 12 subsections. Quote what `src/checker/builtins.ts` prints today.

An edit that moves lines in `std/json-typed.ts` moves the `std/json-typed.ts:N` citations in `docs/security/json.md`: update those in the same PR, and nothing else in that record.

## DOCS S4 — fix the stale lines the issue sweep missed
#1837 criteria 6 and 9. On main now: `docs/wp39-http-server.md:242` still says "no figures are in BENCHMARKS.md yet"; `docs/security/crypto-x509.md` still says "planned as `nish/crypto/pki`" in the X509-5 row (line 173) and at line 265, though `std/crypto/pki.ts` exists; `docs/security/regex.md:115` still says "No fuzz target is in tree" although `tests/fuzz/targets/regex.ts` exists. `docs/LANGUAGE.md` names `p384` in its `nish/crypto` module list (near line 3299), so that item is done.

The regex fuzz job in `fuzz.yml`: of the last five scheduled runs, 48924976867 (2026-12-12) succeeded and 50436829392 (2026-12-19), 47472758347, 46102417150 and 44860632868 failed, each failed one at its `Fuzz` step. The newest (job 155624314730) ends in `SUMMARY: libFuzzer: timeout` (one input over 1 second) with `nish.Regex.addThread` on the stack. A record that named only the green run would hide that, so the timeout is recorded as an open finding, stating what the logs show and no cause nobody has established. Fixing `std/regex.ts` is not this stage. A Fuzzed line names only a run that succeeded, and says what that run covered, per `CLAUDE.md`'s rule that a record states only what its recorded run does.
Every one of those five runs concluded `failure` as a whole; it is the regex job inside each that succeeded or failed, so read the job, not the run.

**Owns:** `docs/wp39-http-server.md` · `docs/security/crypto-x509.md` · `docs/security/regex.md` · `docs/security/README.md`

## DOCS S5 — say in AI.md how Node finds the nish runtime for --emit-ts output
Done in #2636 (merged 2026-12-02), which closed #2000. `docs/AI.md` lines 112 to 126 now run `npm install --no-save nish@"$(nish --version | cut -d' ' -f2)"` before `node out/entry.ts` and explain the `ERR_MODULE_NOT_FOUND` it prevents. The issue's second fix, a `package.json` in the release tree, was not part of this stage.
