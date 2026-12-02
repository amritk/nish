---
name: Fewer page-cache fetches per GET /feed, and a cheaper PCACHE2 wrapper fetch
overview: Per GET /feed, the nish-std-amritk submission (twelve-dollar-server-challenge, branch claude/nish-054) makes about 25% more page-cache fetch/release pairs than rust-iouring-kensac reading the same rows through the same stock SQLite (sqlite3PcacheFetch +253, pcache1Fetch +544, PagerUnrefNotNull +300, pcacheUnpin +406, PcacheRelease +178 instructions a feed), and the PCACHE2 wrapper adds nishsqlite_pcache_fetch 484 + nishsqlite_pcache_holds 347. Stage 1 makes the wrapper's fetch cheaper without giving up the truncate-after-split fix or the public-PCACHE2-only rule. Stage 2 counts sqlite3PagerGet calls per Cursor operation on the submission's feed, names where the extra fetches come from, and removes what is not inherent, never by keeping a cursor's position, a page or a row across transactions (contest rule 5).
priority: 0
stages:
  - id: pcache-fetch
    title: "perf(runtime): track the page cache's key bound off the fetch hit path"
    goal: nishsqlite_pcache_fetch no longer runs nishsqlite_pcache_holds (or an equivalent call) on a fetch that cannot raise the bound; the wrapper still writes no SQLite internals and uses only the public sqlite3_pcache_methods2 interface; the sqlite-link pcache check (a commit's truncate after random index keys never reaches pcache1, a rollback's still drops its pages) passes unchanged; the submission's GET /feed callgrind count for nishsqlite_pcache_fetch + nishsqlite_pcache_holds falls, before/after in the PR body
    verification: node tests/run.js sqlite && node tests/run.js c-symbols && node tests/run.js budget && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node bench/run.mjs --instructions --check
    todos:
      - id: pf-measure
        content: Build the route measurement first (see "Measuring a route") and record the before figures for GET /feed, including the calls and instructions of nishsqlite_pcache_fetch and nishsqlite_pcache_holds and the createFlag each fetch arrives with
        status: pending
      - id: pf-bound
        content: Keep the bound off the hit path — see "The wrapper's fetch". Prove each choice against the invariant in the block comment above nishsqlite_pcache (no page's key is above bound; below bounds every page but the parked one), and update that comment and runtime/sqlite/README.md "The page cache" to say how the bound is now kept
        status: pending
      - id: pf-tests
        content: Keep tests/runtime/sqlite-pcache-test.c and its tests/run.js check passing; if the new bound-keeping has a case the test does not reach (a create != 0 fetch that allocates above bound, a rekey of the parked page after a hit), add it so the check fails when that branch is removed
        status: pending
      - id: pf-budget
        content: If nish-sqlite.c's .text moves, move RUNTIME_SQLITE_TEXT_BUDGET in tests/runtime-budgets.js and add the docs/wp7-runtime.md row with the measurement; record after figures and the exact commands in the PR body
        status: pending
  - id: feed-fetches
    title: "perf(interop): fewer page-cache fetches per cursor feed read"
    goal: The PR body tables sqlite3PagerGet (and sqlite3PcacheFetch) calls per Cursor operation for the submission's GET /feed (20 index entries, 20 posts stepped backwards, 20 author seeks, one like-count range walk), before and after, names the source of each fetch beyond one per B-tree level visited, and removes every source that is not inherent; each pass still opens its cursors in its own read transaction and reads every page and row from SQLite; the submission's GET /feed instruction total and its fetch/release pairs do not rise and the callgrind figures before/after are in the PR body; every std_sqlite_cursor tests/link case and bench/sqlite feed mode answers as before
    verification: node tests/run.js std_sqlite && node tests/run.js sqlite && node tests/run.js c-symbols && node tests/run.js budget && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check && node tests/self/goldens.js && node tests/nish-cmp.js && node bench/run.mjs --instructions --check
    depends_on: [pcache-fetch]
    todos:
      - id: ff-count
        content: Count sqlite3PagerGet calls per Cursor operation on the submission's feed (gdb breakpoints or a counter under a debug build flag that ships off), split by the four reads and by reopenCursor, the moved/restore checks, seek, previous and countRange — see "Where the fetches come from"
        status: pending
      - id: ff-fix
        content: Remove each source that is not inherent in std/sqlite.ts and the cursor helpers of runtime/sqlite/nish-sqlite.c, without keeping a position, page or row across transactions; for each source kept, say in the PR body why it is inherent
        status: pending
      - id: ff-tests
        content: Pin each removed fetch with a check that fails when it comes back (a bench/sqlite feed mode's fetch count under the debug counter, or a tests/run.js check), and keep every std_sqlite_cursor tests/link case and its expected output unchanged unless a behaviour change is intended and documented
        status: pending
      - id: ff-docs
        content: Update docs/sqlite-cursor.md (and doc comments, docs/reference, the guide's sqlite page if an API's cost or behaviour a user sees changes); regenerate checked goldens, std/sqlite.ts line pins and nish-cmp DECLARED entries the change moves; route figures before/after in the PR body
        status: pending
---

# Fewer page-cache fetches per GET /feed, and a cheaper PCACHE2 wrapper fetch

## Measuring a route

There is no `route.sh` in either repository. Each worker writes one, kept out
of the repo and pasted into its PR body so the other stage and a reviewer can
rerun it:

- Check out `amritk/twelve-dollar-server-challenge` (public; read access only)
  at branch `claude/nish-054`, `submissions/nish-std-amritk/`, and build it
  against this branch's compiler, `std/` and `runtime/` (`build/nish`), not
  the npm release. Load the contest's seed data (`seed/`, `schema.sql`).
- Run the server under `valgrind --tool=callgrind` (installed here) with
  instrumentation off until warm, then toggle it on around N identical
  `GET /feed` requests (`callgrind_control -i on/off`, or
  `--toggle-collect`), and divide by N. Report per-feed inclusive and self
  instructions and call counts for `sqlite3PagerGet`, `sqlite3PcacheFetch`,
  `pcache1Fetch`, `sqlite3PagerUnrefNotNull`, `pcacheUnpin`,
  `sqlite3PcacheRelease`, `nishsqlite_pcache_fetch`,
  `nishsqlite_pcache_holds`, and the route's total.
- `rust-iouring-kensac` (same repo, `main`) is the reference the gap was
  measured against; rerunning it is optional (it needs cargo) — the gate is
  this branch before and after.
- `bench/sqlite` (`feed-cursor-walk`, `feed-cursor-count`, `feed-cursor-row`)
  reproduces the same shape in-repo and is the deterministic place to pin a
  count.

## The wrapper's fetch

`nishsqlite_pcache_fetch` calls `nishsqlite_pcache_holds` on every page it
returns. A hit cannot raise `bound`: the page took its key through an earlier
fetch or rekey, which already recorded it, and nothing since has lowered the
bound below a resident page's key (a truncate drops every page at or above
its limit). The issue's two options:

1. Track the bound in xFetch only when `create != 0`. **Check first** whether
   the pager's read path fetches with `createFlag` 3 on every get
   (`getPageNormal`): if it does, this guard skips nothing on the feed, and the
   saving has to come from a cheap inline test (`key > c->bound`, and the
   parked/below update only when a page is parked) ahead of any call.
2. Keep the bound lazily and compute it in xTruncate. `xPagecount` answers how
   many pages are held, not the largest key, so say what it can bound and
   whether that keeps "a truncate with nothing to drop is not passed on".

Pick the one the callgrind numbers favour, with the invariant argued in the
comment. Public PCACHE2 only: `sqlite3.c` is not edited and no SQLite struct
field is read or written.

**Owns:** `runtime/sqlite/nish-sqlite.c`, `runtime/sqlite/README.md`,
`tests/runtime/sqlite-pcache-test.c`, `tests/run.js`,
`tests/runtime-budgets.js`, `docs/wp7-runtime.md`, `docs/security/sqlite.md`,
`bench/instructions.json`

## Where the fetches come from

Suspects, each to be confirmed or cleared by a count, not by reading:

- `Database.reopenCursor` per pass re-descending from the root: a reopened
  cursor's first seek walks every level, which is inherent once per pass
  (rule 5 forbids keeping the position), but a second descent inside the same
  pass is not.
- The `moved` checks: whether `nishsqlite_cursor_*` call
  `sqlite3BtreeCursorRestore` (or a has-moved test that refetches) on a cursor
  that has not been invalidated in this transaction.
- `countRange`'s seek and walk over `likes_post_id_idx`.
- Twenty author seeks into `users` and twenty `seek_rowid`s into `posts`: each
  descends from the root; a seek that could move from the current leaf when
  the target is on it is allowed within one transaction.
- Release/refetch pairs from `sqlite3BtreeNext`/`Previous` crossing pages, and
  any header read (`sqlite3BtreeEof`, payload reads) that pins a page twice.

Compare with what `rust-iouring-kensac` does per feed (read its source) so the
table says which fetches it avoids and how. A fix lives in `std/sqlite.ts` or
the cursor helpers of `runtime/sqlite/nish-sqlite.c`; a fix that only the
submission's own calling pattern can make is listed in the PR body as a
follow-up for that repository, not made here.

**Owns:** `std/sqlite.ts`, `runtime/sqlite/nish-sqlite.c`,
`runtime/sqlite/README.md`, `bench/sqlite/**`, `docs/sqlite-cursor.md`,
`docs/guide/using-nish/sqlite.md`, `docs/reference/**`, `scalar.config.json`,
`tests/link/std_sqlite_*/**`, `tests/link/*/expected.panics`,
`tests/link/*/expected.caps.json`, `tests/wordings/**`, `tests/run.js`,
`tests/self/goldens/checked/**`, `tests/nish-cmp.js`,
`tests/runtime-budgets.js`, `docs/wp7-runtime.md`, `docs/security/sqlite.md`,
`docs/BENCHMARKS.md`, `bench/instructions.json`

Depends on `pcache-fetch` for development as well as merge: both own
`runtime/sqlite/nish-sqlite.c` and the runtime budget files.

## Acceptance criteria

1. On the submission's GET /feed, `nishsqlite_pcache_holds` no longer runs on
   a page-cache hit, and `nishsqlite_pcache_fetch` + `holds` instructions per
   feed fall; before/after figures and the command are in the PR.
2. The sqlite-link pcache check passes: a commit's truncate after random
   index keys never reaches pcache1, and a rollback's still drops its pages.
3. The wrapper reads and writes no SQLite internals and `sqlite3.c` is
   unedited.
4. A table gives sqlite3PagerGet calls per Cursor operation for the feed's
   four reads (20 index entries, 20 posts stepped backwards, 20 author seeks,
   one like-count range walk) before and after, and names each source of a
   fetch beyond the inherent ones.
5. Every removable source found is removed, or the PR says why it is
   inherent.
6. Each pass still reads from SQLite: no cursor position, page or row is
   kept across transactions.
7. The submission's GET /feed total instructions and sqlite3PcacheFetch calls
   per feed do not rise after both stages; figures before/after are recorded.
8. Every `std_sqlite_*` tests/link case and every `bench/sqlite` feed mode
   answers as before.
