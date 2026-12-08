---
name: Pin the interop image's bounded apt-get
overview: A tests/run.js check in the ci-scope section proves, from the text of tests/interop/server.dockerfile and interop.yml, that every apt-get runs through bounded, the update keeps Error-Mode=any, the install keeps --no-download, and the retry loop's worst case fits the build step's limit; it fails when any one guard is removed.
stages:
  - id: apt-bound-check
    title: Pin the bounded apt-get in server.dockerfile
    goal: One ci-scope check holds every guard of the interop image's apt step, proved from the checked-in text, with a mutant per guard that it refuses
    verification: node tests/run.js ci-scope
    todos:
      - id: parse-apt-step
        content: Add a parser in tests/run.js beside the grpc paths check that reads the apt RUN step of server.dockerfile — see Pin the bounded apt-get in server.dockerfile
        status: pending
      - id: guard-predicate
        content: Write the predicate over the parsed step (every apt-get via bounded, Error-Mode=any, --no-download, a bounded retry count, worst case under the step limit read from interop.yml) — see Pin the bounded apt-get in server.dockerfile
        status: pending
      - id: guard-mutants
        content: Check the predicate refuses one mutant per guard built from the real file text — see Pin the bounded apt-get in server.dockerfile
        status: pending
---

## Context

[tests/interop/server.dockerfile](../../tests/interop/server.dockerfile) bounds each `apt-get` with `bounded()` (`timeout -k 5 60`), retries the update and the download three times through `retried()`, installs with `--no-download`, and states its worst case in a comment: 3 x 65 + 3 x 65 + 65 = 455 s, plus 118 s measured for the rest of the build, about 573 s of the build step's 600 s ([interop.yml](../../.github/workflows/interop.yml), `timeout-minutes: 10` on "Build tests/interop/server.dockerfile"). Nothing checks any of it: an edit that drops a guard passes every job except, some day, the interop build. Issue #2943 asks for a check that proves the guards from the text and fails when any one is removed.

## Approach

- Prove from structure, not Docker: parse the `RUN` step's text. No container is built.
- The step limit is read from interop.yml (the build step's `timeout-minutes`), not hard-coded, so a change to the limit moves the check.
- The per-call cost is read from `bounded()`'s own `timeout -k K T` (T + K), and the attempt count from `retried()`'s `for attempt in 1 2 3`, so the worst case is computed: attempts x (T+K) per `retried` call, plus (T+K) per bare `bounded` call. The 118 s remainder is a measured figure, not text the check can derive; it is a named constant in the check citing run 47960117174, and the dockerfile comment's sum is compared to the computed one so the two cannot drift.
- Each guard has its own mutant, built by a textual edit of the real file (drop `bounded` from a call, drop `Error-Mode=any`, drop `--no-download`, make the loop unbounded with `while true`, raise the timeout so the sum passes 600 s). The predicate must accept the real file and refuse every mutant, the same in-check negative style as the `workflowPaths` negative beside it.

## Pin the bounded apt-get in server.dockerfile

**Owns:** `tests/run.js`

In [tests/run.js](../../tests/run.js), in the `ci-scope` section next to the check "interop.yml: every file the `grpc` job opens is on its pull_request paths" (it already reads `dockerfile` and `interopYml`):

1. Extract the `RUN` instructions (joined over `\` continuations). Every `apt-get` token in them, outside `echo` strings, must sit inside the `bounded()` definition; every other line that calls apt goes through `bounded` or `retried`.
2. `bounded()` runs `timeout -k K T apt-get ...` with numeric K, T.
3. `retried()` loops over a literal finite list (`for attempt in 1 2 3`), returns on success and fails (`return 1`) after the loop.
4. The update is `retried ... -o APT::Update::Error-Mode=any update`.
5. The install that runs without network is `bounded install ... --no-download`, and it follows a `retried install ... --download-only`.
6. Worst case = sum over calls as above + 118 s < 60 x the build step's `timeout-minutes`; and the dockerfile comment's `= N s` equals the computed sum.
7. Five mutants (one per guard 1, 3, 4, 5, 6) are each refused. The check's detail prints the computed worst case and which mutant, if any, was accepted.

## Out of scope

- Running Docker, or changing the apt step itself. If writing the check shows a real gap in the dockerfile, it is reported on the issue, not fixed here (the stage does not own the file).
- The `grpc` paths check beside it.

## Verification

`node tests/run.js ci-scope`, then `npm run check`, `npm run lint`, `npm run lint:dead`, `node docs/check-links.mjs`. CI's `test` shards are the full-suite gate.
