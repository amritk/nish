---
name: Inline the sqlite feed's Out.key store and firm up item 2's timing
overview: Follow-up #3238 to #3224. Move writePost's fixed-key stores inline and measure them against fea05200, keeping the change or recording no change. Re-time #3224's item 2 with 24 pairs and two A-vs-A runs, and fix two stale docs. No SQLite patch, no cache, byte-identical feeds.
stages:
  - id: s1-inline-key
    title: Inline writePost's key store
    goal: writePost's four fixed keys are stored inline in the lent arrow with no out-of-line Out.key call, measured against fea05200 and either kept or recorded as no change
    verification: npm run build && node bench/sqlite-feed/run.mjs --validate --base ../base/build/nish && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node tests/self/goldens.js checked
    todos:
      - id: s1-callgrind-before
        content: Record main's callgrind for Out.key on a -g --cpu x86-64-v3 build of bench/sqlite-feed/main.ts on feed.db (calls, Ir per call, callers), the figures #3224's table gives
        status: pending
      - id: s1-inline
        content: Change bench/sqlite-feed/main.ts and out.ts so writePost's out.key stores inline (store into the caller's arrow, or an Out.key the inliner takes), keeping the room and bound checks and the bytes written
        status: pending
      - id: s1-measure
        content: Time it with node bench/sqlite-feed/run.mjs --cpu x86-64-v3 --rounds 24 --base <compiler built at fea05200>, and rerun callgrind on the change
        status: pending
      - id: s1-verdict
        content: Keep the change if the timing or callgrind shows a gain outside the band, else revert the code and record no change; either way append a marker-bounded docs/BENCHMARKS.md section with the CPU, both commits, the tables and the reproduce commands
        status: pending
      - id: s1-goldens
        content: If bench sources changed, regenerate tests/self/goldens/checked/bench/sqlite-feed/ with node tests/self/goldens.js --update and read the diff
        status: pending
  - id: s2-retime-docs
    title: Re-time item 2 and fix the stale docs
    goal: The fixed-keys section states item 2's median and spread from 24 interleaved pairs and two A-vs-A runs, the older Follow-ups bullets link the sections that answered them, and bench/README.md's usage line shows --base and --cpu
    verification: npm run lint && npm run lint:dead && node docs/check-links.mjs && grep -n -- "--base <nish>" bench/README.md && grep -n -- "--cpu" bench/README.md
    todos:
      - id: s2-retime
        content: Build compilers at fea05200 and 1f7fcef5 in worktrees; run node bench/sqlite-feed/run.mjs --cpu x86-64-v3 --rounds 24 at fea05200 with --base the 1f7fcef5 compiler, then two A-vs-A runs (each commit alone at --rounds 24, whose copy band is A against A)
        status: pending
      - id: s2-restate
        content: Restate the median and spread in docs/BENCHMARKS.md's "The sqlite-feed fixed keys as inline stores, timed against 1f7fcef5" section from those runs, keeping the 12-pair table as the earlier record and saying whether the +2.6% on feed.db before holds
        status: pending
      - id: s2-followups
        content: Link the Follow-ups bullets under "What the sqlite-feed copies" to the sections that answered them, the writePost bullet to the fixed-keys section (#3224) and the overflow bullet to the copyPayload no-change section (#3223)
        status: pending
      - id: s2-readme
        content: Add --cpu <cpu> and --base <nish> to bench/README.md's sqlite-feed usage line, matching run.mjs's header
        status: pending
---

# Inline the sqlite feed's Out.key store and firm up item 2's timing

Follow-up issue #3238. It closes as completed when the run's tracking issue closes.

## Approach

Two independent stages that run at the same time, each in its own container (so their timings do not share a CPU). Neither waits for the other: s1 only appends, and s2 edits only its two regions, so the merges do not conflict in either order. The issue asks the Follow-ups bullets to link the #3223 and #3224 sections; s1's new section cites the writePost bullet itself, so s2 does not link a section that does not exist yet.

Build a compiler at another commit as the fixed-keys section's reproduce block does (`docs/BENCHMARKS.md` about 5805-5809): `git worktree add ../base <sha> && (cd ../base && npm ci && npm run build)`.

**The rules of #3217 hold in both stages.** There is no change to `runtime/sqlite/sqlite3.c` or to SQLite's compile options in `scripts/build.sh`. Nothing caches rows, records, statement results or rendered responses. Feeds stay byte-identical: `run.mjs --validate`, and `--base`'s byte check before timing. A review treats any breach as blocking.

**Every figure is rerunnable from `main`.** Each table names the CPU model and the commits that produced it, all reachable from `main` (fea05200, 1f7fcef5, or the stage's own squash commit), never a branch commit. A per-second maximum is quoted only as a maximum.

**Shared (append-only):** `docs/BENCHMARKS.md`. s1 only appends a new section. s2 rewrites existing lines, but only inside the two regions it owns (below). That is its region lane, and it is far from the file's end, where s1 appends.

## Inline writePost's key store

**Owns:** `bench/sqlite-feed/main.ts`, `bench/sqlite-feed/out.ts`, `tests/self/goldens/checked/bench/sqlite-feed/**`. Appends one marker-bounded section (`<!-- sqlite-feed-key-inline:begin -->` / `:end -->`) to the end of `docs/BENCHMARKS.md`, after `<!-- sqlite-copy-payload:end -->`, headed exactly `## The sqlite-feed writePost key store, timed against fea05200` with the verdict (kept or no change) in its first sentence, not its heading.

`writePost` (main.ts) calls `out.key(this.keyId, 6)`, `keyBody` (8), `keyCreated` (14) and `keyAuthor` (10) through the lent arrow `this.posts.withRecord((view) => feed.writePost(view, id))`. That is 80 out-of-line calls a feed, about 2,080 Ir. `Out.key` (out.ts:84-97) checks `room(16)`, bounds `o` for the prover, does one 16-byte `store` of a `u8x16`, then advances `end` by `len`. `after()`'s two calls are already inlined. Move the store into the caller so callgrind shows no `Out.key` from `writePost`. How is the worker's design choice: a local helper, an inlined body in the arrow, or restructuring so the inliner takes it. The emitted bytes must not change.

Measure as the issue asks: `--base` with a compiler built at fea05200, plus callgrind on `-g` `--cpu x86-64-v3` builds (perf is not installed). Keep the change only on a gain outside the A-vs-A band or a clear callgrind drop that costs no time. Otherwise revert the code and record "no change" with the measurement. The section follows `docs/BENCHMARKS.md`'s record rules: the CPU, the commits, what each table's version prints, and the reproduce commands.

Pinning: `tests/self/goldens/checked/bench/sqlite-feed/{main,out}.ts.txt`. `tests/nish-cmp.js` names main.ts, but compares compilers, not sources, so it needs no entry; run `node tests/nish-cmp.js` once before pushing to confirm. `bench/instructions.json` has no sqlite-feed row. The verification's `--base ../base/build/nish` is the fea05200 worktree's compiler: its byte check proves the feeds identical to fea05200's. `bench/sqlite-feed/run.mjs` and `bench/json-fields/main.ts` mention the path but do not pin it.

## Re-time item 2 and fix the stale docs

**Owns:** `bench/README.md`. In `docs/BENCHMARKS.md` it owns only these two regions:

- the Follow-ups bullets under "What the sqlite-feed copies" (about lines 865-870);
- the section "The sqlite-feed fixed keys as inline stores, timed against 1f7fcef5" (about lines 5770-5819).

Item 2's verdict rests on one 12-pair run in which `feed.db` `before` moved +2.6% against a −0.1% A-vs-A band. The re-run uses the same two sides, fea05200 (the change) against `--base` at 1f7fcef5, with `--rounds 24` and `--cpu x86-64-v3`. With `--base`, 24 rounds over four binaries are 24 pairs, and the run's own band (the base against its byte-identical copy) is one A-vs-A. It adds two separate A-vs-A runs, each commit alone at `--rounds 24`, read from the copy/build noise-band column that run.mjs prints without `--base`. The section states:

- the median and the spread (IQR and min) for both forms and both databases;
- the two A-vs-A bands;
- whether the +2.6% holds, and whether the "kept" verdict stands. If it does not, say so; do not delete the 12-pair record.

The Follow-ups bullets get links:

- `writePost`'s key copies → `#the-sqlite-feed-fixed-keys-as-inline-stores-timed-against-1f7fcef5`;
- SQLite's overflow copy → `#the-nish-side-record-copy-under-copypayload-no-change`.

Check both anchors with `node docs/check-links.mjs`.

`bench/README.md:2742` becomes `npm run build && node bench/sqlite-feed/run.mjs [--validate] [--rounds N] [--cpu <cpu>] [--compiler <nish>] [--base <nish>]`, as run.mjs's header says.
