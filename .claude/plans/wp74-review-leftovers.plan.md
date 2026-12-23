---
name: WP74 leftovers — the record errors and untested paths its reviews left
overview: "The WP74 reviews left statements in the fetch and SSE records that are wrong, content-decoder paths no check covers, and an eqLines that throws under Node. Two independent stages put them right: one of tests and records, one of two small std edits."
priority: 60
labels: [follow-up]
issue: 3747
stages:
  - id: s1-decoder-tests
    title: WP74 leftovers S1 — cover the content decoder's untested paths and correct the fetch record
    goal: Every decoder path issue 3747 lists has a check in link/net_http_fetch or link/net_fetch_async_coding, and docs/security/fetch.md and the HTTP client guide say only what is true of the code.
    verification: node tests/run.js net_http_fetch && node tests/run.js net_fetch_async_coding && node scripts/security-scope.mjs && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs
    todos:
      - id: s1-sync
        content: In tests/link/net_http_fetch/coding.ts, check HEAD through read for a gzip and an undecodable coding, and a negative maxBodyBytes through read
        status: pending
      - id: s1-async
        content: In tests/link/net_fetch_async_coding/main.ts, check two codings in two fields, the eleven corrupt bodies this plan lists, and a negative maxBodyBytes
        status: pending
      - id: s1-bomb
        content: Tighten bombChecks to no arena growth at all, reword its message, and say beside BOMB_BYTES why the bomb is 256 MiB
        status: pending
      - id: s1-record
        content: Correct docs/security/fetch.md at the four places this plan names, and state the 16,384-byte gzip header limit in docs/guide/using-nish/http-client.md
        status: pending
  - id: s2-eqlines-sse
    title: WP74 leftovers S2 — eqLines reports a differing line under Node, and the SSE cost comment matches its record
    goal: Suite.eqLines prints the same failure line under Node's prelude as in a native build, and std/net/sse.ts says when lastEventId allocates.
    verification: node tests/run.js std_testing && node tests/run.js std_credential && node tests/run.js net_sse && node tests/run.js std-panics && node tests/self/goldens.js && NISH_BOOTSTRAP=build/seed/bin/nish node tests/nish-cmp.js --candidate build/nish && node scripts/gen-reference.mjs --check && node examples/break-web/build.mjs --check && node examples/gfx/demos/build.mjs --check && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs
    todos:
      - id: s2-eqlines
        content: In std/testing.ts eqLines, number the line with toF64(at) + 1 in place of toI64(at) + 1
        status: pending
      - id: s2-node-check
        content: Add a check named std_testing_node to tests/run.js that runs a failing eqLines through runUnderPrelude and compares its output with the native build's
        status: pending
      - id: s2-sse
        content: Correct the "What it costs" paragraph of std/net/sse.ts to say lastEventId builds a string only when it answers an id
        status: pending
      - id: s2-pins
        content: Regenerate the module goldens, docs/reference and tests/link/std_credential/expected.caps.json, and read each diff
        status: pending
      - id: s2-declared
        content: Declare the testing.ll move in tests/nish-cmp.js for every program nish-cmp reports, with changelog words the PR title carries verbatim
        status: pending
---

## Context

Issue #3747 collects what the reviews of WP74 left. Every item was checked
against `main` at `809e7150`; the ones already done are under
[Decisions](#decisions). What is still open:

- `docs/security/fetch.md` is wrong in its scope table and in "What no check
  reaches".
- `std/net/sse.ts` says `lastEventId` always allocates; it builds no string when
  it answers null, and `docs/security/sse.md` says so.
- Decoder paths are checked on `fetchSync` only, or through `readAll` only.
- `Suite.eqLines` throws `TypeError: Cannot mix BigInt and other types` under
  Node whenever two lists differ, so a failing test loses its message.

## Approach

The two stages share no file and can be built and merged in either order.
Neither changes `std/net/fetch.ts`, which #3746 is changing. S1 edits
`docs/security/fetch.md`, as #3746 does, so whichever lands second merges
`main` and re-reads the paragraphs that name `HttpClientInflater`.

## WP74 leftovers S1 — cover the content decoder's untested paths and correct the fetch record

**Owns:** `tests/link/net_http_fetch/**`, `tests/link/net_fetch_async_coding/**`, `docs/security/fetch.md`, `docs/security/README.md`, `docs/guide/using-nish/http-client.md`

**Sync.** `pieces` in `coding.ts` always sends `GET`; give it the method.
`HEAD` for `/gzip` and `/br` read in pieces is an empty body and no error. With
`maxBodyBytes = -1`, `/gzip` and `/zlib` read in pieces fail with
`HTTP_E_BODY_TOO_LARGE`.

**Async.** `coded.ts` already serves every path. `/two-fields` answers
`HTTP_E_CONTENT_CODING`. These answer `HTTP_E_PROTOCOL`: `/bad-size`,
`/dictionary`, `/trailing-zlib`, `/trailing-raw`, `/bad-header-crc`,
`/reserved-flag`, `/other-method`, `/other-magic`, `/cut-extra`, `/cut-name`,
`/long-name`. With `maxBodyBytes = -1`, `/gzip`, `/zlib`, `/raw` and `/plain`
answer `HTTP_E_BODY_TOO_LARGE`; `/empty-gzip` still answers an empty body. All
of these were tried on a copy of the test and hold today, so a check that fails
is a finding, not a value to change.

These checks cover code that exists, so each is shown to work by breaking the
branch it covers in `std/net/fetch.ts`, seeing it fail, and restoring the file.
Name the breaks in the PR body.

**The bomb.** `bombChecks` allows 1 MiB of arena growth in `read` and 4 MiB in
`readAll`; the growth measured is 0 in all three figures. Require 0. If CI shows
growth on another platform, set the bound to what was measured there and say
so. Keep `BOMB_BYTES` at 256 MiB, with a comment giving the reason in
[Decisions](#decisions).

**The record**, `docs/security/fetch.md`:

1. The scope table's `FetchSyncClient (...)` method list drops
   `httpClientHostRefusal`, which is a function and is named later in the row.
2. "What no check reaches" says the clamp to `HTTP_CLIENT_ASYNC_BODY_MAX` needs
   a body near 2 GB. Any larger `maxBodyBytes` reaches the clamp; only seeing
   its effect needs that body.
3. The same paragraph says no check reaches the clamp of a negative cap in
   `HttpClientDecoder.begin`. Checks do run it, but removing it changes no
   answer in either test: the parser's limit answers first, and an empty body
   never feeds the decoder. Say that no check can tell it is there.
4. "Checked only on the `fetchSync` side" loses each item the async test now
   covers, and the arena sentence matches the new bound.

`docs/security/README.md` changes only if a finding count does.

**The guide.** `docs/guide/using-nish/http-client.md`, in "A coding the client
cannot decode fails", says that a gzip header over 16,384 bytes also fails with
`HTTP_E_PROTOCOL`. `/long-name` is the program that shows it.

## WP74 leftovers S2 — eqLines reports a differing line under Node, and the SSE cost comment matches its record

**Owns:** `std/testing.ts`, `std/net/sse.ts`, `tests/run.js`, `tests/nish-cmp.js`, `tests/link/std_testing*/**`, `tests/link/std_credential/expected.caps.json`, `tests/self/goldens/checked/**`, `docs/reference/**`, `docs/security/sse.md`, `examples/break-web/help.ts`, `docs/site/break/**`

**`eqLines`.** `at` is an `i32`, a plain number under Node, while `toI64`
gives a BigInt there, so `toI64(at) + 1` mixes the two. `toF64(at) + 1` is exact
for every `i32`, cannot overflow, and printed `line 2: expected "c", got "b"`
both under Node and natively. It adds 80 bytes to a speed-profile program that
calls `eqLines` (12,728 to 12,808) and no panic site. Keep the edit on its one
line, so nothing below it moves.

**The Node check.** `tests/link/std_testing_fail/main.ts` cannot be the entry:
its import has no extension, which Node does not resolve. Write a small program
under `build/`, as the `net-prelude` checks do, importing `nish/testing`, with
one `eqLines` whose lists differ on their second line. Compare exit status and
output with a native build of the same program. It fails with the TypeError when
the `std/testing.ts` edit is reverted.

**The SSE comment.** Keep the paragraph's line count, so no pinned line moves.

**Pins.** `expected.caps.json` holds `std/testing.ts:431` twice, an allocation
and a proven overflow; the overflow entry goes, because an `f64` add has none.
Regenerate it with `node tests/run.js std_credential --update-link-goldens`.

**`nish-cmp`.** The seed's `std/testing.ts` keeps the old line, so `testing.ll`
differs for the programs that compile `eqLines`, and CI's `nish-cmp` job fails
on a difference `DECLARED` does not name. Run the comparison, and declare what
it reports as `S2_REST_TESTING` does for an earlier `testing.ll` move. The
entry's `changelog` words go into the PR title verbatim, because the squash
subject is matched against them. #3746 adds entries to the same file: on a
conflict, keep both.

## Out of scope

- #3746: replacing `HttpClientInflater`, and any edit to `std/net/fetch.ts`.
- New decoder behaviour. A check that exposes a bug is reported in the PR and
  filed as its own issue.
- `docs/wp67-error-causes.md` and `docs/wp48-layout-survey.txt`.

## Decisions

**Approved:** 2026-12-23, by the owner at the sign-off prompt, both assumptions
below included.

- **Already done on `main`:** the pin that `lastEventId` builds no string when
  it answers null (`net_sse_alloc`), and the SSE-6 row's citation.
- **`docs/wp67-error-causes.md` stays.** Its line numbers are right at the
  commit it names.
- **`docs/wp48-layout-survey.txt` stays.** It is generated, and none of its
  `fetch.ts` lines is stale.
- **Assumed: the bomb stays at 256 MiB, not the 1 GiB WP74 asked for.** The
  client stops at its 1 MiB cap, so the size past that is never decoded. At
  1 GiB the bomb is 1,284,115 bytes as sent, over the cap, so its
  `Content-Length` would be refused and the decoder never run.
- **Assumed: the header limit is documented in the guide only.** The record
  states it already, and `std/net/fetch.ts` belongs to #3746.

**Run:** merges on its own · report as a file · deadline 8h

## Acceptance

1. `node tests/run.js net_http_fetch` passes, and its `expected.out` has lines
   for `HEAD` and for a negative `maxBodyBytes`, each read in pieces.
2. `node tests/run.js net_fetch_async_coding` passes, and its `expected.out` has
   a line for `/two-fields`, for each of the eleven corrupt bodies, and for a
   negative `maxBodyBytes`.
3. The bomb check fails if the arena grows by any amount, or by more than a
   figure the PR measured on a named platform.
4. In `docs/security/fetch.md`, `httpClientHostRefusal` is not in
   `FetchSyncClient`'s method list, neither clamp is described as unreached, and
   nothing the async test covers is listed as checked on `fetchSync` only.
5. The HTTP client guide states the 16,384-byte gzip header limit and its error.
6. A program whose `eqLines` lists differ prints the same `line N: expected …`
   and exits 1 under Node's prelude and natively, and a check in `tests/run.js`
   fails without the fix.
7. `std/net/sse.ts` says `lastEventId` allocates only when it answers an id.
8. `ci-gate` is green on `main` at the last merge.
