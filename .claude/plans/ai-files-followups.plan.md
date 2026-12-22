---
name: ai-files-followups
overview: Fix the small wording errors, stale comments and two check gaps listed in issue 3755 and its comment, in five pull requests.
stages:
  - id: rules-card
    title: Correct seven rules on the rules card
    goal: Each of the seven rules issue 3755 names in docs/AI.md says what the compiler does, and the file stays under 150,000 bytes.
    verification: node tests/run.js docs && node docs/check-links.mjs && test "$(wc -c < docs/AI.md)" -lt 150000
    todos:
      - id: card-threads
        content: Correct the four threads rules at lines 1435 to 1446 (answer destination, what a helper may be handed, methods through a guard, many counters)
        status: pending
      - id: card-library
        content: Say what waitPid's flag 1 and an answer of [0, 0] mean, widen --deny-retention to any long-running program, and restore the typed JSON default rule
        status: pending
      - id: card-probes
        content: Compile an accepted and a refused program for every sentence changed and list them with their diagnostics in the PR body
        status: pending
  - id: stale-text
    title: Correct stale docs and comments outside the reference
    goal: README.md, std/testing.ts, two design notes, tests/runtime-budgets.js and scripts/sync-main.mjs state the rules in force today.
    verification: npm run check && npm run lint && node tests/run.js budget && node tests/run.js std_testing && node scripts/gen-reference.mjs --check && node examples/break-web/build.mjs --check && node docs/check-links.mjs
    todos:
      - id: stale-readme
        content: Correct README.md lines 145 (stored closures) and 289 (one pass)
        status: pending
      - id: stale-testing
        content: Correct the function-value rule in the std/testing.ts header without moving a line, then regenerate its golden and reference page
        status: pending
      - id: stale-notes
        content: Correct the docs/wp49-async-server.md import example and its function-value line, and the DECLARED pointer in docs/wp99-native-interop.md
        status: pending
      - id: stale-comments
        content: Correct the nine ceiling comments in tests/runtime-budgets.js and the header of scripts/sync-main.mjs
        status: pending
  - id: reference-text
    title: Correct the reference and guide passages
    goal: The no-panic list, the threads guide, the function guide, docs/README.md and std/README.md agree with the compiler.
    verification: node tests/run.js docs && node tests/run.js guide && node scripts/gen-reference.mjs --check && node docs/check-links.mjs
    todos:
      - id: ref-panics
        content: Replace the stale list under "not yet wholly panic-free" in docs/LANGUAGE.md with a compiled example and a pointer to the kept sites, then regenerate the reference
        status: pending
      - id: ref-guides
        content: Correct the answer-destination and guard-method rules in threads.md and the three passages of functions.md that the issue comment names
        status: pending
      - id: ref-indexes
        content: Correct docs/README.md line 11 (one pass) and the function-value rule in std/README.md
        status: pending
      - id: ref-probes
        content: Compile an accepted and a refused program for every sentence changed and list them with their diagnostics in the PR body
        status: pending
  - id: link-check
    title: Report bare repository links to missing files
    goal: node docs/check-links.mjs fails on a bare or angle-bracketed repository URL whose file does not exist, in every file it reads.
    verification: node tests/check-links.test.mjs && node tests/run.js check-links && node tests/run.js ci-scope && node docs/check-links.mjs && npm run lint && npm run lint:dead
    todos:
      - id: link-test
        content: Add tests/check-links.test.mjs, failing first, and run it from a check-links section in tests/run.js
        status: pending
      - id: link-exists
        content: Check that the file exists for bare and angle-bracketed blob, tree and raw URLs on main, outside code spans and fences
        status: pending
  - id: instructions
    title: Correct the instruction files and the attribution hook
    goal: CLAUDE.md, testing.md and typescript.md state the rules in force, and the attribution hook scans the message file in the three commands the issue lists.
    verification: node .claude/hooks/no-attribution.test.mjs && node tests/run.js attribution && npm run lint && node docs/check-links.mjs
    todos:
      - id: ins-hook
        content: Add a failing test for each of the three commands, fix the hook, and correct its header
        status: pending
      - id: ins-claude
        content: Make the ceiling sentence in CLAUDE.md apply only when growth no longer fits
        status: pending
      - id: ins-testing
        content: Correct the DECLARED pointer, the fuzz-target claim and the shortened-rule paragraph in .claude/testing.md
        status: pending
      - id: ins-typescript
        content: Correct the playground/ and .js statements in .claude/typescript.md and the one-pass line in .claude/orientation.md
        status: pending
---

# Follow-ups from the instruction-file audit

## Context

Issue [#3755](https://github.com/amritk/nish/issues/3755) lists small errors the audit run #3690 found and did not fix, and a comment on it adds four from the review of #3759. The compiler claims were checked on `main` at `a5d10bee8` with the seed, nish 0.74.0, unless a stage says otherwise. Line numbers are for `main` at `068957ef5`; find a sentence by its text if it has moved.

Two findings differ from the issue. `scripts/build.sh` says "eighteen translation units", and there are eighteen (`runtime.c` and seventeen more), so it needs no edit. `.claude/orientation.md:110` was corrected by #3656, now merged, so no stage touches that line.

Two pull requests rewrite passages this plan needs. #3759, which edited `docs/guide/language/functions.md` and `.claude/testing.md`, has merged. #3758 is open and conflicted: it rewrites `docs/LANGUAGE.md`, `docs/README.md`, `docs/check-links.mjs`, `threads.md` and `std/README.md`, but keeps the sentences listed here. Other open pull requests touch the same files in other places: #3649 (`docs/AI.md`, `docs/LANGUAGE.md`, `docs/wp99-native-interop.md`), #3682 and #3544 (`tests/runtime-budgets.js`), #3714 and #3670 (`std/README.md`). No stage waits for those; whichever merges second takes the merge.

## Approach

`rules-card`, `stale-text` and `instructions` start at once and own nothing #3758 touches. `link-check` and `reference-text` start after #3758 merges. The stages do not depend on each other.

If #3758 is still open four hours after the run starts, those two stages start from `main` anyway. Its pull request then merges second and takes the regeneration, unless the owner says otherwise.

Every language or library sentence a stage changes follows #3759's rule. The worker compiles the accepted form and the refused one, and the PR body names the diagnostic. A multi-module program is compiled with `-o <dir>/`. The regenerated files of `stale-text` and `reference-text` are different files, listed under each stage.

## Correct seven rules on the rules card

**Owns:** `docs/AI.md`

**Answer's destination (1435).** The array may be indexed, measured with `.length`, used through its methods and given as a destination. Passing, binding or returning it is NL2394. `threads.md:566-568` is narrower than the compiler ("that you only index"); `reference-text` corrects it.

**Guards (1438-1442).** A guard may be handed only to a top-level, non-generic function named at the call, whose parameter is declared `MutexGuard<T>`, once per call; not to a method or a constructor. Handing over an array or object it reaches (`g.value`, `g.value.xs`) is NL2467. A string field may be passed. Array and class methods through a guard are refused; string methods are accepted. Finish that last probe by compiling it with `-o <dir>/`: the seed reported no type error, but the probe was never compiled to the end.

**Counters (1443-1446).** Say "many counters".

**`waitPid` (2484-2490).** Flag `1` does not block, and `[0, 0]` then means a child remains and none has exited. `runtime/nish.d.ts` already says this.

**`--deny-retention` (2760).** Advise it for any long-running program, not only a server.

**Typed JSON (about 2706-2713).** With `coerce: true`, a value that cannot be converted, or a missing key, leaves the field at its default. The source is "Taking what can be read" in `docs/guide/using-nish/standard-library.md`. The seed lacks `JsonCoerceDecoder`, so compile this with a compiler built from `main`. Check separately what a strict decode does with a missing key before writing a sentence that covers both.

The file is 150,204 bytes on `main`, already over its limit, and #3649 adds to it. Cut enough to finish about 500 bytes under 150,000. Each addition is paid for by a cut elsewhere in it. A cut that drops an exception is named in the PR body with the page that still states it.

## Correct stale docs and comments outside the reference

**Owns:** `README.md`, `std/testing.ts`, `tests/self/goldens/checked/**`, `docs/reference/testing.md`, `docs/wp49-async-server.md`, `docs/wp99-native-interop.md`, `tests/runtime-budgets.js`, `scripts/sync-main.mjs`

**`README.md`.** Line 145 lists "closures stored as values" as refused; they are accepted (`docs/LANGUAGE.md`, from about 4655). Line 289 calls the card the whole language "in one pass"; the card no longer asks to be read through.

**`std/testing.ts:26`.** A capture-free top-level function is a value (`docs/LANGUAGE.md:1999`). Rewrite the rule and its reason in the same number of lines, so no `std/` line pin moves. Then run `node tests/self/goldens.js --update` and `node scripts/gen-reference.mjs`, and commit only what they change.

**Design notes.** The example at `docs/wp49-async-server.md:111-113` imports `nish/net/serve` and `nish/net/fetch` together, which is NL3028. Line 146 of the same file repeats the old function-value rule; the issue does not list it, but it is the same error. `docs/wp99-native-interop.md:220-222` should point at `.claude/selfhost.md`, "The goldens".

**Comments.** Nine comments in `tests/runtime-budgets.js`, the first at 507, say a ceiling is never raised. The rule is to split a separate area and otherwise raise the ceiling with a measurement. No ceiling value changes. `scripts/sync-main.mjs:8` says `CLAUDE.md` states its rule twice; it states it once.

## Correct the reference and guide passages

**Owns:** `docs/LANGUAGE.md`, `docs/reference/language.md`, `docs/reference/language/**`, `scalar.config.json`, `docs/guide/using-nish/threads.md`, `docs/guide/language/functions.md`, `docs/README.md`, `std/README.md`

**No-panic list (`docs/LANGUAGE.md:18798-18804`).** These compile in the default scope today: strict `jsonDecode` and `jsonEncode`, `JsonDocument.stringify`, `toFixed`, `sha256`, `parallelMap`, async `fetch` and an import of `nish/net/serve`. `base64urlEncode` is still refused with NL2458. `textOf` is a private method (`std/json-value.ts:1536`), so drop it. Give one refused call that was compiled, and point at `tests/std-panics.json` for the kept sites instead of listing modules.

**`threads.md`.** At 566-568, an answer's destination may be indexed, measured, used through its methods and given as a destination, but not passed on. At 874-875, array and class methods through a guard are refused; string methods are accepted.

**`functions.md`, three passages from the issue comment.** Line 296: `ThreadScope.spawn` and `Cursor.withRecord` are exceptions to "a method or a constructor of a class"; `withRecord` has not been compiled. Line 290: `exposeWith` and `region` take a capture-free arrow too, like `expose` (NL2335 for `exposeWith`). Line 299: the example is a function argument (NL2585), and in a method's arrow the code is NL2889, so the lead-in names its case.

**Indexes.** `docs/README.md:11` says "in one pass". `std/README.md:483` says a function is never a value.

Regenerate with `node scripts/gen-reference.mjs`. If #3758 has renamed a section, find the sentence by its text.

## Report bare repository links to missing files

**Owns:** `docs/check-links.mjs`, `tests/check-links.test.mjs`, `tests/run.js`, `tests/shard-costs.json`

The check resolves a Markdown link, but looks at a bare URL only on routed site pages, and never asks whether its file exists. Extend it to every file it reads, for `blob`, `tree` and both raw forms on `main`. A URL pinned to a commit is left alone, because it names a file as it was. Every bare URL on `main` points at a file that exists, so the stricter check starts green.

The test runs the check on a small temporary tree: a bare URL and an angle-bracketed one to a missing file are reported, and one to an existing file, one in a code span and one pinned to a commit are not. `tests/shard-costs.json` changes only if the suite demands a row for the new section.

## Correct the instruction files and the attribution hook

**Owns:** `CLAUDE.md`, `.claude/testing.md`, `.claude/typescript.md`, `.claude/orientation.md`, `.claude/hooks/no-attribution.mjs`, `.claude/hooks/no-attribution.test.mjs`

These paths belong to the owner, so this pull request waits for the owner's merge.

**Hook.** The message file goes unscanned in `(git commit -F msg.txt)`, in `x=$(git commit -F msg.txt)` and in `git -C wt commit --trailer "Refs: git -C sub commit" -F msg.txt`. Write one failing test for each before the fix. The header at 18-26 then describes only the gaps that remain. The hook also reads the worker's own shell commands, so test fixtures are written with the file tools.

**`CLAUDE.md:108-114`.** The last sentence moves a ceiling for any growth. It should do so only when the growth no longer fits. The row in `docs/wp7-runtime.md` still follows the measurement.

**`.claude/testing.md`.** Lines 105-106 cite `CLAUDE.md` for `DECLARED`, which is now in `.claude/selfhost.md`. Line 630 says the parsers that take untrusted bytes have libFuzzer targets; say which have one, from `tests/fuzz/targets/`. At 246-249, "one program per sentence" disagrees with "the accepted form and the refused one", and it should say the diagnostic goes in the PR body.

**`.claude/typescript.md`.** Lines 20-22 count all of `playground/` as Node tooling, but `playground/examples/*.ts` are Nish programs. Lines 128-129 say every `.js` file is ESM; `docs/site/page.js` and `docs/site/site.js` are not.

**`.claude/orientation.md:170`.** It repeats the "in one pass" description of `docs/AI.md`. The issue does not list it, but it is the same error as `README.md:289`.

## Out of scope

- `scripts/build.sh` and line 110 of `.claude/orientation.md`, for the reasons in Context.
- The old closure rule in the files #3595 covers, and issues #3722 and #3737.
- Guide pages that repeat the statement about the library becoming panic-free. The issue does not list them; the acceptance report names any still wrong.
- Any change to what the compiler or library does.

## Tests

`node tests/run.js` runs 20 checks for a filter that matches nothing, so read the summary: `docs` runs over a thousand, `attribution` 21. The new `check-links` section has to add to that 20.

The text stages' commands also pass on an unedited tree. They show that nothing broke, not that a sentence was corrected. So each PR body lists every item its stage owns with the new sentence, and the review checks that list against this plan.

Text stages rest on the existing guide, reference and link checks, plus the programs listed in each PR body. The link check and the hook each gain tests that fail without the change.

## Verification

After the last merge, on `main`: `npm run check`, `npm run lint`, `npm run lint:dead`, `node docs/check-links.mjs`, `node scripts/gen-reference.mjs --check`, `node tests/check-links.test.mjs`, `node .claude/hooks/no-attribution.test.mjs` and `test "$(wc -c < docs/AI.md)" -lt 150000` all exit 0.
