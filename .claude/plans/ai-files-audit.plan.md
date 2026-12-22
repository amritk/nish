---
name: Audit the AI instruction files
overview: The instruction files agents load in this repository (CLAUDE.md, AGENTS.md, the .claude guides, docs/AI.md, llms.txt, the writing-nish skill and the attribution hook) carry stale facts, contradictions and one-incident history, and CLAUDE.md loads 28 KB into every session. Correct what the tree contradicts, move topic rules next to their topic without weakening them, and check the files' links in CI.
priority: 380
stages:
  - id: s1-compiler-guides
    title: AIF S1 — correct the compiler guides and give the moved rules a home
    goal: Every fact in architecture.md, selfhost.md and node.md matches the tree, incident history is cut to the rule and its reason, and the CLAUDE.md rules assigned here are present word for word.
    verification: node docs/check-links.mjs && npm run lint && grep -qF "An untyped emit-ts walk knows nothing" .claude/selfhost.md && grep -qF "A PR that moves IR lists" .claude/selfhost.md && grep -qF "panic proofs are pinned" .claude/selfhost.md && grep -qF "nish-cmp hides a wasm32" .claude/selfhost.md && grep -qF "owns its native handle" .claude/architecture.md && grep -qF "lands spec-first" .claude/architecture.md && ! grep -qF '## Milestones' .claude/selfhost.md
    status: pending
    todos:
      - id: s1-architecture
        content: Correct the layout, runtime-unit list, budget table, sqlite sentence and checklist count in .claude/architecture.md, and write the size-ceiling rule from D1 — see AIF S1
        status: pending
      - id: s1-selfhost
        content: Correct the four stale claims in .claude/selfhost.md and cut its finished milestones and pull-request stories to rule plus reason — see AIF S1
        status: pending
      - id: s1-node
        content: Correct the environment-variable, --check, lint and format-hook claims in .claude/node.md — see AIF S1
        status: pending
      - id: s1-receive
        content: Add the CLAUDE.md rules assigned to these guides, word for word, under the headings named, and fix the pointer at selfhost.md line 262 — see AIF S1 and Where each rule goes
        status: pending
  - id: s2-test-style-guides
    title: AIF S2 — correct the testing and style guides and give the moved rules a home
    goal: Every fact in testing.md, typescript.md, linting.md and comments.md matches the tree, the dated examples-strict report is gone, and the CLAUDE.md rules assigned to testing.md and comments.md are present word for word.
    verification: node docs/check-links.mjs && npm run lint && test ! -e .claude/examples-strict-report.md && grep -qF "A new diagnostic code lands" .claude/testing.md && grep -qF "A new error path lands" .claude/testing.md && grep -qF "A gfx check kills a mutant" .claude/testing.md && grep -qF "allocates nothing" .claude/testing.md && grep -qF "runners are not this container" .claude/testing.md && grep -qF "bounds every wait" .claude/testing.md && grep -qF "known list is Node-version-specific" .claude/testing.md && grep -qF "A fuzz declaration declares its rule" .claude/testing.md && grep -qF "A public declaration of" .claude/comments.md
    status: pending
    todos:
      - id: s2-typescript
        content: Replace the stale language-subset claims in .claude/typescript.md with pointers and fix its garbled and moved file names — see AIF S2
        status: pending
      - id: s2-testing
        content: Correct the shard, release-condition, job-count, fuzz-target and arrow-function claims in .claude/testing.md — see AIF S2
        status: pending
      - id: s2-lint-comments
        content: Correct the check lists in .claude/linting.md and the examples and contraction rule in .claude/comments.md — see AIF S2
        status: pending
      - id: s2-report
        content: Confirm each open item in .claude/examples-strict-report.md is closed or tracked, then delete the file — see AIF S2
        status: pending
      - id: s2-receive
        content: Add the CLAUDE.md rules assigned to testing.md and comments.md, word for word, under the headings named, and fix the pointer at testing.md line 96 — see AIF S2 and Where each rule goes
        status: pending
  - id: s3-entry-files
    title: AIF S3 — cut CLAUDE.md to what every session needs and correct AGENTS.md and orientation.md
    goal: CLAUDE.md is at most 17,000 bytes, names where each moved rule now lives and when to read it, contradicts neither itself nor AGENTS.md, and no rule is lost.
    verification: test "$(wc -c < CLAUDE.md)" -le 17000 && node docs/check-links.mjs && npm run lint && grep -qF "A bench side is the code it names" .claude/evidence.md && grep -qF "A gate is judged by the command it names" .claude/evidence.md && grep -qF "Only a rise fails" .claude/evidence.md && grep -qF "A record states only what" .claude/evidence.md && grep -qF "A bound a record lists" .claude/evidence.md && grep -qF "Every property a security row states" .claude/evidence.md && ! grep -qE "A gfx check kills|A bench side is|A bound a record lists|nish-cmp hides|A fuzz declaration" CLAUDE.md
    status: pending
    todos:
      - id: s3-receive
        content: Write .claude/evidence.md from the measurement and security-record rules, word for word — see AIF S3 and Where each rule goes
        status: pending
      - id: s3-remove
        content: Remove every moved rule from CLAUDE.md and add a trigger and pointer for each to its Before you table — see AIF S3
        status: pending
      - id: s3-merge
        content: Merge the overlapping cited-test rules and turn the regeneration paragraphs into a table, keeping every command and condition — see AIF S3
        status: pending
      - id: s3-conflicts
        content: Settle the merge-main and check-in contradictions between CLAUDE.md and AGENTS.md without narrowing either rule, and write the size-ceiling rule from D1 — see AIF S3
        status: pending
      - id: s3-agents
        content: Correct the stale lanes, runtime-unit, lint, shard-count and link claims in AGENTS.md, the lint line in .claude/orientation.md and the pointer in .claude/plan-review.md, and drop the first compiler's history from the first two — see AIF S3
        status: pending
      - id: s3-ledger
        content: Put a table in the PR body mapping every rule in the old CLAUDE.md to its new place — see AIF S3
        status: pending
  - id: s4-card-facts
    title: AIF S4 — correct the rules card, llms.txt and the writing-nish skill
    goal: docs/AI.md, llms.txt and skills/writing-nish/SKILL.md state only what the current compiler and std do, each corrected language claim is backed by a snippet that was compiled, and no link in the shipped card points at a file the npm package leaves out.
    verification: node tests/run.js docs && node docs/check-links.mjs && npm run lint && ! grep -qF "No block" docs/AI.md && ! grep -qF "definition-of-done" docs/AI.md
    status: pending
    todos:
      - id: s4-closures
        content: Replace the four stale closure passages in docs/AI.md and those in SKILL.md and llms.txt with the current rule and one compiled snippet — see AIF S4
        status: pending
      - id: s4-library
        content: Correct the claims about fetch, regular expressions, JSON, dates, threads, split and trim — see AIF S4
        status: pending
      - id: s4-counts
        content: Correct the stale counts, the enum rule and the top-level code exception — see AIF S4
        status: pending
      - id: s4-shipped
        content: Make links to unshipped files absolute and delete the contributor-only item and maintainer notes — see AIF S4
        status: pending
  - id: s5-citations
    title: AIF S5 — repair citations of these files and check their links in CI
    goal: Every citation listed below names the file that holds the rule, and docs/check-links.mjs reads CLAUDE.md, AGENTS.md, llms.txt, the .claude guides, bench/README.md and contracts/README.md.
    verification: node docs/check-links.mjs && node scripts/check-filenames.mjs && npm run lint && npm run lint:dead && node tests/run.js rfc-specs && grep -qF "CLAUDE.md" docs/check-links.mjs && grep -qF "AGENTS.md" docs/check-links.mjs && grep -qF "llms.txt" docs/check-links.mjs
    status: pending
    todos:
      - id: s5-citations
        content: Correct the citations in docs/wp37-os-sandbox.md, docs/wp46-long-running-memory.md, tests/differential/goldens.js, tests/run.js, scripts/rfc-specs.mjs and scripts/check-filenames.mjs — see AIF S5
        status: pending
      - id: s5-links
        content: Add the instruction files to docs/check-links.mjs and prove it fails on a broken anchor in one of them — see AIF S5
        status: pending
  - id: s6-attribution-hook
    title: AIF S6 — close three gaps in the attribution hook
    goal: The attribution hook refuses a banned pattern in a merge_pull_request call, in a git commit that has global options before the subcommand, and for every model family name, and its comments describe its real patterns.
    verification: node .claude/hooks/no-attribution.test.mjs && node .claude/hooks/format-edited.test.mjs && npm run lint
    status: pending
    todos:
      - id: s6-tests
        content: Add a refused case for each gap and an allowed near miss for each, and see the refused ones fail first — see AIF S6
        status: pending
      - id: s6-patterns
        content: Widen the tool list, the git pattern and the model-name pattern — see AIF S6
        status: pending
      - id: s6-comments
        content: Correct the comments in no-attribution.mjs and session-start.sh — see AIF S6
        status: pending
  - id: s7-card-size
    title: AIF S7 — make the rules card fit in fewer reads
    goal: docs/AI.md is at most 150,000 bytes, each library module it covers keeps its import, its main calls, its worst trap and a pointer, and everything removed is in the guide page or std file pointed to.
    verification: test "$(wc -c < docs/AI.md)" -le 150000 && node tests/run.js docs && node docs/check-links.mjs && node scripts/gen-reference.mjs --check && npm run lint
    status: pending
    todos:
      - id: s7-map
        content: Compare each library passage with its guide page and move any fact only the card has into that page — see AIF S7
        status: pending
      - id: s7-condense
        content: Replace each library passage with its condensed entry — see AIF S7
        status: pending
      - id: s7-index
        content: Update the card's contents line and the llms.txt description of the card — see AIF S7
        status: pending
---

## Context

The files that instruct AI agents in this repository were written over many incidents and for earlier, weaker models. An audit read all of them against the tree at `ef52af52`. It found about 70 stale or contradictory statements, history that no longer changes what a reader does, and one structural cost: [`CLAUDE.md`](../../CLAUDE.md) is 28,437 bytes and loads into every session, while about half of it applies only to a benchmark table, a security record or a graphics check.

Two principles decide every edit:

- **Keep what only the authors know.** A rule from a demonstrated failure, an exact command, a pin and a reason all stay. What goes is a wrong fact, a duplicate that disagrees with its twin, and history a rule does not need.
- **Safety and review rules are moved, never softened.** A rule about secrets, security records, merging, attribution or untrusted input keeps its wording. A change to one is the owner's decision.

Line numbers below are at `ef52af52`. Find the quoted text; do not trust the number. Before removing or renaming a phrase, `git grep` it: tests and scripts cite some by name.

**Out of scope.** The workflow skills and agents live in another repository. The 99 plan files stay: nothing loads them automatically, and tests, docs and the changelog cite finished ones. `docs/LANGUAGE.md` belongs to the open documentation follow-ups run (#3666). The wrong `vector-spec` pointer in [`.claude/orientation.md`](../orientation.md) is already being fixed in #3656.

### Decided at sign-off

**D1: a runtime unit that outgrows its size ceiling.** [`.claude/architecture.md`](../architecture.md) said to split it, `CLAUDE.md` said to raise the ceiling. The owner chose one rule: split the unit when the addition is a separate area; otherwise raise its ceiling with a measurement. S1 writes it in `.claude/architecture.md` and S3 in `CLAUDE.md`, in the same words. Everything else the two sentences require stays: the ceiling in `tests/runtime-budgets.js`, `node tests/run.js budget`, the row in `docs/wp7-runtime.md`, and all of it in the same PR.

**D2: close the attribution hook's gaps.** Yes; S6 stays.

**D3: shrink the rules card.** Yes; S7 stays.

## Approach

S1, S2, S3, S4, S5 and S6 are developed at the same time; their files do not overlap. S1 and S2 add the moved rules to the guides and S3 removes them from `CLAUDE.md`, so **S3 merges after S1 and S2**: a rule is briefly in two places and never in none. **S3 also merges after S5**, whose link check then covers the pointers S3 writes. **S7 starts after S4 merges**, because both edit the card.

S1, S2, S3 and S6 edit files that CODEOWNERS assigns to the owner. They end as reviewed, green pull requests that wait for the owner to merge. S4, S5 and S7 do not.

### Where each rule goes

Each row is a paragraph of `CLAUDE.md`, named by its opening words. The receiving stage copies it word for word, changing only a relative link's path and a "see below" that no longer points anywhere. Bug numbers that only date a rule may be dropped. Every destination is under `.claude/`, so a moved rule stays under the same CODEOWNERS line as `CLAUDE.md`.

| Rule | New place | Added by |
| --- | --- | --- |
| "An untyped emit-ts walk knows nothing" | `.claude/selfhost.md`, "Soundness rules that review keeps missing" | S1 |
| "A change to `std/` or `src/` that moves any nish-cmp corpus program's IR", "A PR that moves IR lists what it regenerated", "A change that makes a refused program compile" (one group) | `.claude/selfhost.md`, "The goldens" | S1 |
| "`std/` line moves and panic proofs are pinned" | `.claude/selfhost.md`, "The goldens" | S1 |
| "nish-cmp hides a wasm32 program behind its sidecars" | `.claude/selfhost.md`, "The goldens" | S1 |
| "A `std/` resource owns its native handle and closes with `using`" | `.claude/architecture.md`, "A `std/` resource" (its "`CLAUDE.md` holds the standard" goes) | S1 |
| "A new diagnostic code lands with a `tests/link` negative" | `.claude/testing.md`, "What every construct ships with" | S2 |
| "A new error path lands with the check that provokes it" | `.claude/testing.md`, "What every construct ships with" | S2 |
| "A gfx check kills a mutant" | `.claude/testing.md`, "What every construct ships with" | S2 |
| "An 'allocates nothing' claim names its cases and its pin" | `.claude/testing.md`, "The performance gate" | S2 |
| "CI's runners are not this container" | `.claude/testing.md`, "Checks that spawn a process" | S2 |
| "A check that starts a server, a browser or a child process bounds every wait" | `.claude/testing.md`, "Checks that spawn a process" | S2 |
| "The emit-ts known list is Node-version-specific" | `.claude/testing.md`, "Fuzzing" | S2 |
| "A fuzz declaration declares its rule, not its neighbourhood" | `.claude/testing.md`, "Fuzzing" | S2 |
| "Removing a panic site raises no instruction count", "Only a rise fails the instructions check" with the cloud-session paragraph after it, "A `std/` change that makes a counted bench program reach a module" | `.claude/evidence.md`, "Instruction counts" | S3 |
| "A `bench/*/README.md` that records a measurement", "A bench side is the code it names", "A claimed gain can be rerun from `main`", "A perf PR's body carries its own numbers", "A gate is judged by the command it names", "A measurement table states its own evidence", "A slower row past its band names its measured cause", "A settled follow-up links its answer" | `.claude/evidence.md`, "Measurements" | S3 |
| "A record states only what its code or its recorded run does", "A bound a record lists names the check that fails without it", "Every property a security row states has its own failing check" with its scope paragraph, "A record's counts and citations move together" | `.claude/evidence.md`, "Security records" | S3 |
| "A public declaration of `std/` or `runtime/nish.d.ts` lands with a doc comment" | `.claude/comments.md`, "Comments this repo relies on" | S2 |
| "A `std/` module that implements an RFC lands spec-first" and "A spec PR runs `vector spec mutate --base …`" | `.claude/architecture.md`, a new heading "A `std/` module that implements an RFC" after "A `std/` resource" | S1 |

Everything else stays in `CLAUDE.md`.

## AIF S1

**Owns:** `.claude/architecture.md`, `.claude/selfhost.md`, `.claude/node.md`

Architecture:

- The repository layout (about line 150) predates the folders under [`src/`](../../src). List `driver/`, `syntax/`, `checker/`, `analysis/`, `codegen/`, `diagnostics/`, `interop/`, `features/` and any other folder the tree has. Complete the runtime unit list from `git ls-files 'runtime/*.c'`.
- The budget table (about line 73) copies numbers that have moved. Keep what each unit holds; for the numbers point to [`tests/runtime-budgets.js`](../../tests/runtime-budgets.js).
- "`runtime/sqlite/` is outside this" is half true. Only the vendored `sqlite3.c` is outside; `nish-sqlite.c` has `RUNTIME_SQLITE_TEXT_BUDGET`.
- "ten-step checklist" (about line 141): count the steps in [`docs/ARCHITECTURE.md`](../../docs/ARCHITECTURE.md) and drop the number.
- The sentence that says to split a unit rather than raise its ceiling (about line 89) takes the D1 rule: split when the addition is a separate area, otherwise raise the ceiling with a measurement. Keep the rest of the bullet.

Self-hosting:

- `npm run test:update` (about lines 98 and 407) writes only missing `.ll` goldens; it does not refresh a changed one.
- "one job per core" (about line 396) is one per two cores, capped by count and by memory; see [`tests/pool.js`](../../tests/pool.js).
- The `biome.json` plugin that refuses a `function` declaration (about line 94) reports an error, not "a lint warning".
- Remove "Milestones" and the seed history (about lines 19 to 43). Nothing links to them.
- Cut the pull-request stories in "Soundness rules", "Adding a builtin", "Changing the runtime" and "The goldens" to the rule and its reason. Keep every command, limit and named function.
- The nish-cmp `DECLARED` pointer at about line 262 sends the reader to `CLAUDE.md`; the rule now lives in this file, under "The goldens".

Node: replace the environment-variable list with the `git grep` that finds them; replace "Two artefacts have a `--check`" with the current scripts; name every check `npm run lint` runs; say the format hook covers the edit tools, not files written from a shell.

## AIF S2

**Owns:** `.claude/testing.md`, `.claude/typescript.md`, `.claude/linting.md`, `.claude/comments.md`, `.claude/examples-strict-report.md`

TypeScript guide: it says Nish has no generics, defaults, rest parameters, function types, function values, spread, `?.` or `??`, and that `throw` aborts. The language has moved on. Compile a small program with the seed for each claim, then point to [`docs/LANGUAGE.md`](../../docs/LANGUAGE.md) and to "Nish-0" in `.claude/selfhost.md` for what `src/` may use instead of keeping a second list. The file-name example compares `emit-arrays.ts` with itself; use `ast-text.ts`, not `ast_text.ts` or `astText.ts`. The pair at about line 133 is now `src/checker/arrays.ts` and `src/codegen/arrays.ts`. Drop the counts at about line 220 and the first compiler's history at about line 25.

Testing guide:

- The Nish golden runner also runs on `release/next`, and its CI shards are sixths, not thirds. Read the job in [`.github/workflows/ci.yml`](../../.github/workflows/ci.yml).
- "one job per core" is wrong as in S1.
- Replace the fuzz-target list with the command that lists them.
- "An arrow inside a function is not a value" is out of date. Check with the seed what `std/testing` really accepts, and write that.
- Settle the two descriptions of the fuzz smoke lane from the workflow file.
- The nish-cmp `DECLARED` pointer at about line 96 goes to `CLAUDE.md`; point it to "The goldens" in `.claude/selfhost.md`.
- Cut incident history to rule and reason. Keep the headings "A `Measured:` trailer", "The performance gate", "Checks that spawn a process" and "What every construct ships with", which other files link to.

Linting guide: name every script in `npm run lint` and point to the workflow file for the rest of CI's lint job. Comments guide: replace the examples taken from the first compiler's syntax tree with real ones from `src/`, and remove the contradiction about contractions at about line 27.

The examples-strict report describes one finished run, nothing links to it, and its proposed rule contradicts the current one. For each open item in it, find a closed issue, an open issue or a plan stage. File nothing: list any item with no home in the PR body. Then delete the report.

## AIF S3

**Owns:** `CLAUDE.md`, `AGENTS.md`, `.claude/orientation.md`, `.claude/plan-review.md`, `.claude/evidence.md` (new)

**Merges after:** S1, S2 and S5.

`.claude/evidence.md` has the three headings the table names and opens by saying when to read it: before quoting a measurement, raising an instruction baseline, or writing a security record. It links to `bench/README.md` and `docs/security/README.md` for formats and commands and does not repeat them.

`CLAUDE.md` keeps what every session needs: the guide table, the definition of done, reading an exit status, the wrap rule, the user-guide rule, the one-compiler rule, regeneration, what a CI lane reads, moving a fact, sweeps, spending tokens, security and git. For each moved group add a row to the "Before you…" table whose left side is the action that triggers it ("quote a measurement or open a performance PR", "write or change a security record", "add a `std/` declaration") and whose right side links the file and existing heading.

- Keep the text of "Attacker-facing code ships with its security record" and the whole "Security" section unchanged.
- Join "A test cited for a change fails without it" and "A sweep of 'every site' lands with a check that fails on a missed one" only where they repeat each other. Every distinct condition stays.
- Turn the paragraphs from "Generated goldens are regenerated" through "The gfx demos gallery hashes its inputs" into a table: what changed, what to run, what fails otherwise. Every command and trigger survives.
- **Merging `main`.** One line says only on a conflict or before merging; another says after any `src/` or `std/` change lands. Write one rule with all three triggers: on a conflict, just before merging, and after any `src/` or `std/` change lands on `main`. Do not narrow the third; `.claude/selfhost.md` gives its reason.
- **Size ceilings.** The sentence on a runtime change that grows a unit's `.text` (about line 287) takes the D1 rule, in the words S1 uses.
- **Check-ins.** "no scheduled check-ins" is about local runs; `AGENTS.md` rightly asks for a scheduled re-check of an open pull request. Say which one each means.
- Keep the names other files cite: "Definition of done", "A wrap is spelled, never cast", "Security", "Secret material in `std/crypto`", "Attacker-facing code ships with its security record", "The user guide moves with the language", `Measured:`.

`AGENTS.md`: the deferred-lane list (about line 252) has four of the six in [`docs/wp10-ci.md`](../../docs/wp10-ci.md); "eighteen translation units" (about line 416) and its list are out of date, so point to `tests/runtime-budgets.js`; the "definition of done" link at about line 270 goes to the wrong heading; the shard text at about line 236 says both nine and eight rows; the lint description at about line 102 omits scripts. Fix the same lint line in `.claude/orientation.md`, and drop the first compiler's history from both. In `.claude/plan-review.md` drop only the incident number and point the `std/` pins (about line 101) to "The goldens" in `.claude/selfhost.md`.

The PR body carries a table of every bold rule and unbolded paragraph in the old `CLAUDE.md` with its new place, so a reviewer can see that none is lost.

## AIF S4

**Owns:** `docs/AI.md`, `llms.txt`, `skills/writing-nish/SKILL.md`, `docs/guide/using-nish/cli.md`

Open pull requests also edit these files (#3672 and #3646 the card; #3682, #3648, #3642 and #3544 `cli.md`); merge `main` when one lands first. Compile a program with a current build for every language claim before writing it.

- **Closures.** The card says at about lines 544, 836, 1160 and 4001 that an arrow inside a function is not a value, and says the opposite elsewhere. An arrow that reads `const` locals or parameters is a closure and can be stored or returned. Take the limits from the closures section of [`docs/LANGUAGE.md`](../../docs/LANGUAGE.md). Fix the skill (lines 3 and 116) and `llms.txt` (line 6) the same way.
- **Library.** The card says there is no `await fetch()` in a handler, and that calendars, regular expressions, JSON and threads are not in the language. `std/net/fetch.ts`, `std/temporal.ts`, `std/regex.ts`, `std/json-typed.ts` and `std/threads.ts` exist: name each module instead. Point the split and trim advice at `nish/text`.
- **Panics.** The card (about line 3924) and [`cli.md`](../../docs/guide/using-nish/cli.md) (about line 1075) say `split` is refused where panics are denied. It compiles now; keep the examples that are still refused.
- **Counts and rules.** Remove "2,300 lines", match "there are five" to its list, complete the enum rule at about line 2366 from `docs/LANGUAGE.md`, complete the `nish/threads` list in `llms.txt`, and give the skill the exception that an entry module with no `main` may have top-level code.
- **The shipped copy.** The npm package contains only `docs/AI.md` and `docs/INSTALL.md` from `docs/`, so make links to anything it leaves out absolute GitHub URLs. Delete checklist item 12, which is for contributors to this repository. Delete the eleven "(No block…)" notes, which are for maintainers.

Keep the headings "A tree: links, first child and next sibling" and "The builtins, in full"; other files link to them. Each fenced snippet needs its marker, and an `--allow-panics` marker its reason.

## AIF S5

**Owns:** `docs/wp37-os-sandbox.md`, `docs/wp46-long-running-memory.md`, `tests/differential/goldens.js`, `tests/run.js`, `scripts/check-filenames.mjs`, `scripts/rfc-specs.mjs`, `docs/check-links.mjs`

**Model:** sonnet

- `docs/wp37-os-sandbox.md` (about lines 428, 434 and 814) and `docs/wp46-long-running-memory.md` (about line 942) credit `CLAUDE.md` with rules that are in "Changing the runtime" in `.claude/selfhost.md`.
- The comments at `tests/differential/goldens.js:32` and `tests/run.js:12094` quote sentences `.claude/selfhost.md` no longer has. Point to its section by name instead of quoting. The comments at `tests/run.js:52013` and `scripts/rfc-specs.mjs:43` credit `CLAUDE.md` with the spec-first rule; name `.claude/architecture.md`. The comment at about `tests/run.js:37537` repeats the wrong length of `docs/LANGUAGE.md`.
- `scripts/check-filenames.mjs` shows a wrong and a right name that are the same, in its header and its message. Use `emit_arrays.ts` and `emit-arrays.ts`.
- `docs/check-links.mjs` never reads the instruction files, so a rename could break the pointers S3 relies on. Add `CLAUDE.md`, `AGENTS.md`, `llms.txt`, `.claude/*.md`, `bench/README.md`, `contracts/README.md` and `skills/writing-nish/SKILL.md`. Keep the text `listMarkdown(path.join(root, "docs"))` as it is, because a check in `tests/run.js` (about line 53593) looks for it. Fix no other file: if one already has a broken link, say so in the PR body. Show in the PR body that a deliberately broken anchor in `CLAUDE.md` makes it exit 1.

Change comments only in the two test files; no check may change.

## AIF S6

**Owns:** `.claude/hooks/**`

[`no-attribution.mjs`](../hooks/no-attribution.mjs) does not look at `merge_pull_request`, whose body becomes the squash commit. Its git pattern misses options placed before the subcommand, as in `git -C <dir> commit` and `git -c key=value commit`. The model-name pattern in [`attribution-patterns.mjs`](../hooks/attribution-patterns.mjs) lists one family fewer in its second half than in its first. Extend all three. Each gets a refused case that fails before the change and an allowed near miss. The hook must not begin to refuse anything else; every existing case stays as it is.

The header comment in `no-attribution.mjs` (lines 15 to 19) describes patterns the code no longer has. `session-start.sh` line 8 says there is one npm dependency.

## AIF S7

**Owns:** `docs/AI.md`, `llms.txt`, `docs/guide/using-nish/**`, `docs/guide/language/**`

**Starts after:** S4 merges.

These passages of the card describe library modules, not the language: data parallelism and threads (20 KB), the library recipes (12 KB), typed JSON (6 KB), and parts of the builtins section (22 KB) and of calling C (10 KB). For each module keep the import line, the calls most programs need, the one mistake most likely to be made, and two pointers: the guide page's absolute URL and the shipped `std/` file. Before cutting a passage, find each of its facts in the guide page or the `std/` doc comment; move any that is only in the card into the guide page.

The size is a target, not a licence: if 150,000 bytes would cost a rule or a fact nobody can find elsewhere, stop above it, open the pull request, and list in its body what is left and why. Open pull requests touch the guide pages; merge `main` when one lands first.

Do not cut rules of the language, the unlearn table, the loop or the final checklist. Keep at least one compiled snippet for each module that has one now. The card says it is the language in one pass, and `llms.txt` says it is sized for one read; make both sentences true or remove them.
