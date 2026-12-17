---
name: json-lines follow-ups — pin the guide output, re-measure par-json-lines, scope the citation rules
overview: The three follow-ups the json-lines-parallel run (amritk/nish issue 3296) left, each decided by the owner on 2026-12-17. Pin the line the json-lines guide example prints with a check that fails when it changes, re-measure the par-json-lines row of docs/BENCHMARKS.md with an interleaved run and a noise band, and add the CLAUDE.md line that says the security-row citation rules bind docs/security rows, not guide pages.
priority: -50
stages:
  - id: s1-guide-pin
    title: json-lines follow-up S1 — pin the guide example's printed line
    goal: A tests/run.js check (or tests/link case) runs the json-lines guide example from docs/guide/using-nish/json-lines.md and fails unless it prints `1000 records, 10 bad, 200 empty`; run once with the expected line changed, it fails.
    verification: npm run build && node tests/run.js json_lines && node tests/run.js guide && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs
    issue: 3355
    todos:
      - id: s1-check
        content: Add the check that compiles and runs the guide page's example and compares its stdout with the line the page's comment states — see json-lines follow-up S1 — pin the guide example's printed line
        status: pending
      - id: s1-mutant
        content: Run the check once with the expected line changed and record in the PR body that it failed — see json-lines follow-up S1 — pin the guide example's printed line
        status: pending
  - id: s2-bench-band
    title: json-lines follow-up S2 — re-measure the par-json-lines row with a noise band
    goal: The par-json-lines row of docs/BENCHMARKS.md comes from seq and par run interleaved for 5 or more rounds, each side's median and spread and an A-vs-A band stated, the CPU model and a commit main can reach (5a6b0b50 or later) named, and the ratio quoted near docs/BENCHMARKS.md:181 rechecked against the new table.
    verification: npm run build && node docs/check-links.mjs && npm run lint && npm run check
    issue: 3356
    todos:
      - id: s2-run
        content: Run bench/par-json-lines seq and par interleaved, 5 or more rounds, plus an A-vs-A pair for the band; keep the raw rounds — see json-lines follow-up S2 — re-measure the par-json-lines row with a noise band
        status: pending
      - id: s2-row
        content: Rewrite the par-json-lines row and its paragraph in docs/BENCHMARKS.md with the medians, spreads, band, CPU model and commit; recheck the ratio near line 181 — see json-lines follow-up S2 — re-measure the par-json-lines row with a noise band
        status: pending
  - id: s3-claude-md
    title: json-lines follow-up S3 — scope the security-row citation rules in CLAUDE.md
    goal: CLAUDE.md carries, under "Every property a security row states has its own failing check", the line issue 3357 quotes, verbatim.
    verification: node docs/check-links.mjs && npm run lint
    issue: 3357
    todos:
      - id: s3-line
        content: Add the issue's line to CLAUDE.md after the "Every property a security row states" paragraph — see json-lines follow-up S3 — scope the security-row citation rules in CLAUDE.md
        status: pending
---

**Shared (append-only):** `tests/run.js` (only S1 edits it). No two stages share a file.

## Context

The json-lines-parallel run (tracking issue 3296) merged `nish/json-lines`, its guide page and the `par-json-lines` bench, and left three follow-ups. The owner decided each on 2026-12-17; the decision comment on each issue is the brief.

## json-lines follow-up S1 — pin the guide example's printed line

**Owns:** `tests/run.js` (one new check), or a new `tests/link/<name>/` case; `docs/guide/using-nish/json-lines.md` only if the example must be made extractable (its printed line and its text stay as they are).

The page's example ends `console.log(\`${qty.length} records, ${bad} bad, ${empty} empty\`); // 1000 records, 10 bad, 200 empty` (`docs/guide/using-nish/json-lines.md:121`). The guide checker near `tests/run.js:36562` only compiles fences; it never runs them. The new check runs the page's own example — extracted from the page, not a copy that can drift from it — and compares stdout with `1000 records, 10 bad, 200 empty`. Bound every spawn with a `timeout`. Per CLAUDE.md, run it once with the expected line changed and confirm it fails; say so in the PR body. `Fixes #3355`.

## json-lines follow-up S2 — re-measure the par-json-lines row with a noise band

**Owns:** `docs/BENCHMARKS.md` (the par-json-lines row, its paragraph near line 61, the ratio near line 181, and its section near line 425), `bench/README.md` (the par-json-lines row, only if its figures move), and, only if a runner is needed for the interleaving, a new script under `bench/par-json-lines/` or a flag on `bench/run.mjs` (then `tests/self/goldens/checked/**` if anything it pins moves).

`timeRuns` in `bench/run.mjs` runs seq then par, not interleaved, so the current row (155 / 160 ms seq, 92.6 / 98.5 ms par, 1.68x) carries no band. Run seq and par alternately, 5 or more rounds, plus an A-vs-A pair (seq against seq) to state the band. Give each side's median and spread, the CPU model (`lscpu`), the thread count, and the commit: one `main` can reach, 5a6b0b50 or later — the build's own `git rev-parse HEAD` on `main`, never a branch commit. Recheck the "2.91x" for par-heavy quoted near line 181 against the table it summarises, and fix it if the table says otherwise. The PR body carries the interleaved table itself (CLAUDE.md, "A perf PR's body carries its own numbers") and says "No API change". `Fixes #3356`.

## json-lines follow-up S3 — scope the security-row citation rules in CLAUDE.md

**Owns:** `CLAUDE.md` — **a sensitive path**: this PR is reviewed, then escalated `sensitive paths: awaiting human merge`.

Add, after the paragraph "**Every property a security row states has its own failing check.**", this paragraph verbatim:

```
The citation rules above bind rows of `docs/security/*.md`. A limit a
`docs/guide/` page states needs no failing check of its own, and a row that
names a `tests/link` case and the `expected.out` line holding the value
already names its check.
```

Nothing else in the file changes. `Fixes #3357`.

## Out of scope

Changing the guide example's output, the bench program itself, or any other rule in CLAUDE.md.

## Verification

Each stage's `verification` line, plus CI's `ci-gate` on the PR's head.
