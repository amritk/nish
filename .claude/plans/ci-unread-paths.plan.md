---
name: A file no section opens no longer runs the whole suite
overview: Teach the check selection that a cached RFC, a generated spec and 21 measurement notes are opened by no check, so changing one runs only the checks that can notice it. Everything the new rule does not cover still runs the whole suite.
issue: 4136
stages:
  - id: s1-unread-paths
    title: Answer for files no section opens
    goal: A pull request whose only unplaced files are ones no check opens runs the related checks instead of all nine shards, and a check fails when a recorded section or a code file starts to name one of those files
    verification: node tests/run.js ci-scope && node tests/run.js section-reads
    issue: 4136
    todos:
      - id: s1-not-opened
        content: Add the NOT_OPENED list and its rule to scripts/ci-scope.mjs — see The files no section opens
        status: pending
      - id: s1-proof
        content: Add the two checks that fail when a listed path gains a reader, with the table of files that only name one — see What proves it
        status: pending
      - id: s1-cases
        content: Add the table cases and mutations for the rule, and confirm the existing cases for a new tests/link directory and a declaration fail without theirs — see Cases
        status: pending
      - id: s1-doc
        content: Update docs/wp10-ci.md where it states the old answers — see Answer for files no section opens
        status: pending
      - id: s1-replay
        content: Replay the five sample pull requests and the 60 recorded ones, old rules against new, and list in the PR body every answer that moved — see Replay
        status: pending
---

## Context

`scripts/ci-scope.mjs` picks a pull request's checks from `tests/section-reads.json`, the record of which files each section of the suite opens. A changed file with no row runs everything (nine shards and the compiler jobs). That is right for a file nobody has thought about, and too much for two kinds of file:

| File | Today | Why it is too much |
| --- | --- | --- |
| `.refcache/*.xml`, `rfcs/*.txt`, `specs/*.xml` | nine shards, "no row names it" | no section opens one; one check reads the names of the `.refcache/` files |
| 21 notes in `docs/` | nine shards, "no row names it" | code names them in comments, messages and links, and never opens them |

The issue's other two items are already on `main`, and this change only confirms them:

- **A new `tests/link/<name>/` directory** selects its own program: case `a directory added: the sections that list its parent` in `tests/ci-scope/related.js`.
- **A `tests/nish-cmp/*.js` declaration** needs no nine shards. #4175 put it in `SELF_HOSTED_OWN`, so it runs `selfHosting` and the `nish-cmp` job: one shard when modified, two when added. The same file's `tests/nish-cmp/declared.js` case covers it.

## Approach

One stage: the rule sits in one function and one table of cases.

## Answer for files no section opens

**Owns:** `scripts/ci-scope.mjs`, `tests/suite/ci.js`, `tests/ci-scope/related.js`, `docs/wp10-ci.md`, `tests/section-reads.json`, `tests/suite/release.js` (one comment)

**Pre-approved:** `scripts/ci-scope.mjs` — decides which checks CI runs; the change is the rule below and nothing else

`tests/section-reads.json` is generated: regenerate the `ciScope` row with `node scripts/section-reads.mjs ciScope` only if `node tests/run.js section-reads` asks for it.

### The files no section opens

Export `NOT_OPENED` beside `SUITE_READ`: `.refcache/**`, `rfcs/**`, `specs/*.xml`, and these notes by exact name, never by glob: `docs/` + `FAQ.md`, `LEADERBOARDS.md`, `MASTER_PLAN.md`, `RUN_UNDER_NODE.md`, `crypto-performance.md`, `h3-multicore.md`, `wp7-runtime.md`, `wp9-optimisation.md`, `wp13-differential.md`, `wp15-performance.md`, `wp20-threads.md`, `wp30-bytes-interop.md`, `wp32-map.md`, `wp33-round-trip.md`, `wp38-simd.md`, `wp48-layout-survey.txt`, `wp49-async-server.md`, `wp50-wasm-host.md`, `wp64-temporal.md`, `wp67-error-causes.md`, `wp79-windows-target.md`.

In `relatedChecks`, the rule goes just before the fallback `no row of tests/section-reads.json names …`, so every earlier rule still wins (a removed or renamed file runs everything, as today). For a file on the list that no row claims:

- **modified**: selects nothing, and the reason says "opened by nothing".
- **added**: selects the sections whose row lists its directory (`changedListings`, `listsDirectory`), which includes the eight that list the whole tree. `licences` is one of them, and it holds both the check that `THIRD_PARTY_NOTICES.md` names each `.refcache/` file and the check that runs every `test/spec/*.ts`.

`specs/*.md`, `specs/*.py`, `contracts/**` and `test/spec/**` are not on the list: sections open them, and their rows already select `licences`.

The four `SUITE_*` lists do not change: they decide whether the suite is skipped before the table is read, and the 20 `.md` notes stay in `SUITE_READ`.

### What proves it

Two checks in the `ci-scope` section, because each covers what the other misses:

1. **The record.** No row of `tests/section-reads.json`, the start-up row included, has a file or glob matching a `NOT_OPENED` path. It fails when a re-recording sees a new reader.
2. **The source.** The record changes only when someone re-records it, so the scan in `tests/suite/ci.js` that already finds code naming a note (`codeIn`, comments stripped) also collects the code files that name each `NOT_OPENED` entry, and compares them with a `[file or glob, entry, why it is no read]` table, in the style of `namesGuides`. A code file that names one and is not in the table fails, and so does a row that no longer matches.
   - **A note** is named by its file name, as `noteRe` does now; add `wp48-layout-survey.txt`, which that expression's `docs/*.md` listing leaves out. 35 pairs today, the `.txt` included. Two are the link check and its test naming `RUN_UNDER_NODE.md`: the check runs in the `lint` job, not in a shard, and the section that runs its test uses a fixture tree.
   - **A directory** is named by `.refcache`, `rfcs` or `specs` followed by `/`, or as a whole quoted string (`"specs"`), so a walk that starts from the bare name is caught. About 3, 33 and 29 files today. Rows may be globs for the two families that hold names as data: `contracts/*.json`, `specs/*.py`. Every other file gets its own row.
   - `scripts/ci-scope.mjs`, `tests/section-reads.json` and `tests/ci-scope/backtest-prs.json` are already left out as data (`namesAsData`); add `tests/ci-scope/related.js`, whose cases name the paths, and leave out the new table's own block in `tests/suite/ci.js` the way the `SUITE_*` table's is.

**The limit, stated in `docs/wp10-ci.md` too.** Neither check sees a reader that walks the whole tree and picks files by extension: adding `xml` to `SOURCE` in the licence walk of `tests/suite/release.js` would read `specs/*.xml` with both green, until the next recording. A comment beside that expression points at `NOT_OPENED`. `selfHosting` is recorded as reading everything, so only the source check covers it. An added file is not exposed to this: it still runs every section that lists the whole tree.

A listed name that matches no tracked file fails too, so the list cannot go stale.

### The document

`docs/wp10-ci.md` changes in two places. "What it cannot place, it runs in full" says that only `SUITE_UNREAD` files select nothing, which becomes false: its list gains `NOT_OPENED`, the two checks and their limit. "The size" says closing this issue takes the replay from 326 shards to 219: replace that with the figure measured on the finished change, whatever it is, and say which pull requests still run nine and why.

### Cases

The rule gets rows in the table of `tests/ci-scope/related.js` and mutations of the script (the rule removed, its added-file half removed) that the table must catch:

- a modified and an added file of each directory and one note; the added one selects the whole-tree sections
- a removed listed file, and an unlisted file beside a listed one (`specs/new.txt`, `docs/new.txt`): everything, as today
- a listed file together with a file of a section: that section only
- a new `tests/link/<name>/` directory, and a declaration: the existing cases. Remove each rule once and confirm its case fails; add a mutation where none covers it

And for the checks of the previous section: a row given a listed path, a code file made to name one, and a listed name with no file are each reported.

### Replay

Old rules against new, same checkout, with a scratch script (not committed) over the exported `decide` and `planTests(...).shards`, taking each file's status from the pull request's file list or from `backtest-prs.json`. Measured with a prototype on 2026-12-26 at `583eae4f` (after #4175), shards only; the added files are replayed as added:

| Pull request | Shards before | Shards after | Compiler jobs that no longer run |
| --- | --- | --- | --- |
| #4134 | 9 | 3 | none |
| #4135 | 9 | 3 | none |
| #4145 | 9 | 3 | none |
| #4082 | 5 | 5 | none: #4175 already placed it |
| #4032 | 9 | 8 | `fuzz` |
| the 60 of `backtest-prs.json` | 397 | 327 | #1716: `nish-cmp`, `fuzz` |

Ten of the 60 move: #1663, #1664, #1668, #1682, #1683, #1684 and #1688 from nine shards to one, #1660 and #1661 from nine to two, and #1716 only in its jobs.

`node scripts/ci-scope.mjs --backtest` stays at 0 misses. The PR body lists each pull request whose answer moved, with the sections and jobs it no longer runs.

A compiler job drops out in two of them because the fallback turns on every compiler job for a file it cannot place. Once the note is placed, those jobs are chosen from the other files alone, as for any other pull request. No job's own read set changes.

## Decisions

- Declarations need no change: #4175 settled that item of the issue.
- The 21 notes are listed by name. A glob over `docs/` would answer for a note no one has checked.
- An added file still runs the whole-tree sections, so three shards and not the two the issue guessed.
- Two proofs, not one: the record alone would miss a reader added since it was last recorded.

### Decision needed

May a compiler job be skipped when a listed note was the only file that turned it on? Recommended: yes, the pull request's other files then choose the jobs, as for any other pull request. The other answer keeps those jobs on for a listed note and reduces only the shards. In the replay it matters for #4032 (`fuzz`) and #1716 (`nish-cmp`, `fuzz`); acceptance 1 assumes yes.

**Approved:** no. The plan was reviewed, and nobody answered the approval question. Before a worker starts, check the plan and its figures (measured at `583eae4f`) against current `main`, then ask.

**Run:** merges on its own · report as a file · deadline 8h

## Acceptance

1. A pull request that changes only an existing file under `.refcache/`, `rfcs/` or `specs/*.xml`, or one of the 21 notes, runs no test shard and no compiler job.
2. A pull request that adds a file under `.refcache/` or `rfcs/`, or a `specs/*.xml`, runs the sections that list the whole tree, `licences` (which holds the spec check) among them, and does not run all nine shards.
3. A pull request that adds one `tests/nish-cmp/*.js` file runs the `selfHosting` section and the `nish-cmp` job, and does not run all nine shards.
4. A pull request that adds a `tests/link/<name>/` directory builds that program and does not run all nine shards.
5. A file the rules do not cover (`docs/new.txt`, `specs/new.txt`, `lib/unheard-of.txt`), and any removed or renamed listed file, still runs everything.
6. Making a section's recorded row, or a code file's text, name one of the listed files turns `node tests/run.js ci-scope` red.
7. Removing the new rule, or its added-file half, turns `node tests/run.js ci-scope` red.
8. The backtest reports 0 misses.

## Out of scope

- Other files no row names: `docs/cookbook/*.args`, the images under `docs/site/`, `playground/`, `biome-plugins/` and some of `tests/`. They keep running everything. Reported at close-out as a possible next step.
- Removed and renamed files, which run everything as today.
- What any CI job runs, and `.github/workflows/`.
- `GFX_PATHS`, which the WP113 and WP114 plans each add a line to: whichever merges second takes the other in.

## Tests

The table cases and mutations of `tests/ci-scope/related.js`, and the two proofs in `tests/suite/ci.js`.

## Verification

`npm run check`, `npm run lint`, `npm run lint:dead`, `node docs/check-links.mjs`, `node tests/run.js ci-scope`, `node tests/run.js section-reads`, and `node scripts/ci-scope.mjs --backtest`. `npm run ci:local` gives no receipt: a change to `scripts/ci-scope.mjs` voids it.
