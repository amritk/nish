---
name: WP103 — nish:async says why a wait ended, and cancels sibling lanes
priority: 325
overview: A bounded wait answers false for a timeout, a failed poller and a cancel alike, so std/net/fetch.ts re-derives the reason from cancelled() and the clock. Make readableWithin and writableWithin answer a WaitOutcome enum in place, then give awaitAll's lanes a cancel of their own, so an awaitAll of Result calls cancels its other lanes on the first Err and a new raceAll cancels the losers. Both ideas come from Effect's Cause and structured concurrency, written in Nish's cooperative, no-promise model.
issue: 3057
stages:
  - id: s1-design
    title: WP103 S1 — the design note and the enum spike
    goal: docs/wp103-async-outcomes.md fixes the outcome codes, how nish:async exports an enum, the lane-cancel record, the join semantics and the --emit-ts answer, before any code
    verification: grep -q '^## The enum spike' docs/wp103-async-outcomes.md && grep -q '^## The lane record' docs/wp103-async-outcomes.md && npm run lint && node docs/check-links.mjs
    issue: 3058
    todos:
      - id: s1-spike
        content: Compile a throwaway change that lets a program import an enum from nish:async and use a call that answers it without importing it, and record the route taken, the files it touches and what it costs — see WP103 S1
        status: pending
      - id: s1-note
        content: Write docs/wp103-async-outcomes.md with the outcome table, the poll split, the lane record and its calls, the join and race semantics, the --emit-ts refusal, the costs and the recorded decisions — see WP103 S1
        status: pending
      - id: s1-links
        content: Link the note from docs/README.md and docs/MASTER_PLAN.md — see WP103 S1
        status: pending
  - id: s2-outcomes
    title: WP103 S2 — bounded waits answer a WaitOutcome, and std reads it
    goal: A task learns from the wait's answer alone whether a bounded wait was ready, timed out, was cancelled or could not be made, and std/net/fetch.ts tells a timeout from a failed wait by that answer instead of the clock
    verification: npm run check && npm run lint && npm run build && node tests/run.js async && node tests/run.js c-symbols && node tests/run.js budget && node tests/run.js selfhost && WASI_SYSROOT=/usr node tests/run.js wasi && node tests/capabilities.js && node tests/nish-cmp.js && node scripts/gen-reference.mjs --check
    issue: 3059
    related: [3060]
    todos:
      - id: s2-runtime
        content: Record an outcome code per wait in runtime/runtime-async.c at every site in the table, split the two guards that answer alike for a bad argument and a cancelled task, and add nish_async_poll_outcome — see WP103 S2
        status: pending
      - id: s2-surface
        content: Export WaitOutcome from nish:async by the route S1 recorded, and check and lower readableWithin and writableWithin to it, with a refusal that names the comparison when the answer is used as a condition — see WP103 S2
        status: pending
      - id: s2-callers
        content: Move every caller to the new answer, with fetch's clock test replaced by the outcome and postgres-async comparing with Ready — see WP103 S2
        status: pending
      - id: s2-tests
        content: Add the four-outcome case, the refused-poller checks for the wait and for fetch, the negatives, and the nish-cmp DECLARED file — see WP103 S2
        status: pending
      - id: s2-docs
        content: Update the language rule, the guide pages, the cookbook, the reference, the security rows and the runtime size row — see WP103 S2
        status: pending
  - id: s4-lane-cancel
    title: WP103 S4 — an awaitAll of Results cancels its other lanes on the first Err
    goal: In an awaitAll whose every call answers a Result, the first lane to answer Err cancels every other lane of that join and nothing outside it, and the join still waits for every lane to end
    verification: npm run check && npm run lint && npm run build && node tests/run.js async && node tests/run.js c-symbols && node tests/run.js budget && node tests/run.js selfhost && WASI_SYSROOT=/usr node tests/run.js wasi && node tests/capabilities.js && node tests/nish-cmp.js && node scripts/gen-reference.mjs --check
    issue: 3061
    todos:
      - id: s4-runtime
        content: Add the lane record, the current-lane pointer, lane-tagged wait slots and the lane cancel to runtime/runtime-async.c, and make cancelled() and the two cancel guards read the chain — see WP103 S4
        status: pending
      - id: s4-emit
        content: Lower an all-Result awaitAll with a lane block, enter and leave around each lane's first and later resumes, and a cancel of the other lanes on the first Err — see WP103 S4
        status: pending
      - id: s4-emit-ts
        content: Refuse an all-Result awaitAll under --emit-ts with NL4018 and move every pin of its sentence — see WP103 S4
        status: pending
      - id: s4-tests
        content: Add the golden, native, link and refused cases, including the caller that finishes before its queue entry is consumed, and show plain awaitAll goldens unchanged — see WP103 S4
        status: pending
      - id: s4-docs
        content: Update the language rule, the guide pages, the cookbook, the reference, fetch's doc comments, the security rows and the runtime size row — see WP103 S4
        status: pending
  - id: s5-race
    title: WP103 S5 — raceAll, the first lane to end cancels the rest
    goal: A program waits on two to eight calls and learns which ended first, the others cancelled and run to their ends, with every answer bound
    verification: npm run check && npm run lint && npm run build && node tests/run.js async && node tests/run.js budget && node tests/run.js selfhost && WASI_SYSROOT=/usr node tests/run.js wasi && node tests/capabilities.js && node tests/nish-cmp.js && node scripts/gen-reference.mjs --check
    issue: 3062
    todos:
      - id: s5-check-emit
        content: Export, check and lower raceAll on S4's lane record, with the winner's position bound first — see WP103 S5
        status: pending
      - id: s5-tests
        content: Add the golden, native, link, negative and --emit-ts refused cases — see WP103 S5
        status: pending
      - id: s5-docs
        content: Update the language rule, the guide pages, the cookbook, the reference, the security rows and the design note's status — see WP103 S5
        status: pending
---

## Context

[`docs/LANGUAGE.md`](../../docs/LANGUAGE.md) → "Bounding a wait and cancelling a task" defines `readableWithin` and `writableWithin` to answer `false` when the time ran out, when the wait could not be made, or when the task is cancelled. All three are `answer = 0` in [`runtime/runtime-async.c`](../../runtime/runtime-async.c) (`nish_async_expire`, `fired_now`, `nish_async_cancel_task`, `nish_async_fail_fd_waits`), and [`src/features/async/emit.ts`](../../src/features/async/emit.ts) `emitKernelWait` turns the answer into an `i1` with `icmp ne`. Every `std/` caller then rebuilds the reason. [`std/net/fetch.ts`](../../std/net/fetch.ts) calls `cancelled()` and, if that is false, compares `monotonicNanos()` with the slice's end to tell a timeout from a failed wait. [`std/net/postgres-async.ts`](../../std/net/postgres-async.ts) waits with and without a limit and reports everything that is not a cancel as `PG_ASYNC_BAD_FD`.

`awaitAll`'s two to eight calls are not tasks. They are lane frames inside the caller's frame, resumed by `emitLanePoll`, and they share the caller's task slot. `taskId()` in a lane is the caller's, `cancelled()` reads the caller's flag, and a lane's waits are recorded under the caller's index. So the caller's cancel reaches every lane, but no lane can be cancelled alone. The join waits for every lane, with no early exit.

Effect separates `Fail` from `Interrupt` in its `Cause`, interrupts the sibling fibers when one fails, and has `race` interrupt the losers. This plan brings those two ideas over and leaves out what Nish rejected on purpose: promises as values, and frames dropped partway through ([`docs/wp49-async-server.md`](../../docs/wp49-async-server.md) D3, "never drops a frame halfway").

## Approach

- **One spelling for a bounded wait.** `readableWithin` and `writableWithin` themselves answer `WaitOutcome`. It is a 0.x break: `if (await readableWithin(...))` is refused, and a caller writes `(await readableWithin(fd, ms)) === WaitOutcome.Ready`, which lowers to one `icmp eq` against 1 where `icmp ne` against 0 stands today.
- **One outcome code per wait slot.** `nish_wait.answer` (an `int32`) becomes the outcome: Failed = 0, Ready = 1, TimedOut = 2, Cancelled = 3, and -1 while pending. The enum's values are the C codes, so the lowering is a plain load with no table. `nish_async_poll` keeps answering 1 only for Ready, so `readable`, `writable` and `sleep` do not change.
- **A lane cancel is a record in the caller's frame, not a task.** Only an all-`Result` `awaitAll` and `raceAll` write one. A plain `awaitAll` writes no block and makes no call, so its IR does not change; nested in a cancelled lane, it inherits that lane because it does not move the pointer.
- **Cooperative, as today.** A cancelled lane is not stopped. Its parked waits answer Cancelled at once, its later waits do not park, and it runs on to its end with its `using` bindings and region released. Both joins still wait for every lane, so no frame is dropped and no region outlives its join.
- **Every answer is bound.** Both joins bind one name per call, so Result rule 1 (a `Result` is not dropped) holds with no exemption.
- **Stages run one after another,** S1, S2, S4, S5: each builds on the one before and edits the same files.

## Rules every stage of this package follows

- `src/` is built by the seed and uses none of the new surface (the rolling freeze). `std/` may.
- Run `npm run ci:local` on the finished, clean commit before every push to a pull request, as [`CLAUDE.md`](../../CLAUDE.md) → "Definition of done" says, and never write its trailer by hand. Before it, run the stage's verification, `npm run lint:dead` and `node docs/check-links.mjs`. Where that section rules `ci:local` out, CI's shards answer.
- Generated files are regenerated, never edited: the checked goldens, `docs/reference/`, the cookbook, `docs/site/break/` and `demos/manifest.json`. A new `tests/cases` program is also registered with `node tests/differential/goldens.js --update`.
- A stage that edits `std/` or `src/` moves the pins that go with it in the same PR: line pins, checked goldens, nish-cmp `DECLARED` entries and `bench/instructions.json`. The squash subject contains every `changelog:` string the PR adds.
- S2 and S4 change what programs already written mean, so their PR titles use `feat(checker)!:` and their bodies carry `BREAKING CHANGE:` with the rewrite. The project stays on 0.x.
- Each new accept, refuse and cancel branch is run once with its change reverted before its test is cited.
- A diagnostic code or an `ASYNC-N` finding id is taken when the work is written, after merging `main`: `node scripts/gen-diagnostic-codes.mjs` prints the next free code. No number in this plan is reserved.
- No check here runs the kqueue or `_WIN32` paths of `runtime-async.c`. They get the same changes at their matching sites, and the security row says they were not run.
- WP76 (#4170) also edits [`std/net/fetch.ts`](../../std/net/fetch.ts), in #4188. Whichever merges second merges `main`, keeps both changes and regenerates its line pins. The inflate reader's edit to that file is already on `main` (#4180).

**Shared (append-only):** `docs/security/README.md`, `docs/wp7-runtime.md`, `tests/section-reads.json`, `src/diagnostics/codes.ts`

## WP103 S1 — the design note and the enum spike

**Owns:** `docs/wp103-async-outcomes.md`, `docs/README.md`, `docs/MASTER_PLAN.md`

`docs/wp103-async-outcomes.md` is new. It holds what S2, S4 and S5 build to:

- the outcome codes (Failed 0, Ready 1, TimedOut 2, Cancelled 3, -1 pending) and `nish_async_poll_outcome` beside `nish_async_poll`, including what it answers for a bad slot, where `nish_async_poll` answers 0 today;
- how `nish:async` exports `WaitOutcome` (the spike, below);
- the lane record's layout, its enter, leave and cancel calls, and why a lane cancel issued from inside the caller's own resume is safe: `fire` re-enqueues the caller's task, the path `cancel(taskId())` takes today;
- the semantics of both joins: when a cancel is issued, the order of lanes, a call that never suspends, and ties;
- the `--emit-ts` answer: an all-`Result` `awaitAll`, `raceAll` and the bounded waits are refused with NL4018, because a Node promise is not a task the executor can cancel, and writing `Promise.all` for a join that cancels would change what the program does;
- what each part costs: a wait slot grows by the lane pointer in every async program, `cancelled()` and the two cancel guards walk a chain where they read one flag, and the runtime's `.text` grows;
- the owner's decisions, copied from `## Decisions` below.

The spike comes first. No `nish:` module exports an enum today: `bindBuiltinImport` in [`src/checker/checker.ts`](../../src/checker/checker.ts) only renames, and enum types bind through `bindTypeImports`, which needs a target module. The route that looks cheapest declares the enum in a small `std/` file and points the `nish:async` import at it, as `importFailure` does for [`std/failure.ts`](../../std/failure.ts). The spike shows that a program can import the enum and compare with it, and that a program calling `readableWithin` without importing `WaitOutcome` still gets its type. The note's `## The enum spike` section holds the probe programs, the compiler's exact output for each, the route, the files it touches and its cost; `## The lane record` holds the layout and calls. The spike's code is not merged. If no route works for less than a new module mechanism, the stage stops and says so.

## WP103 S2 — bounded waits answer a WaitOutcome, and std reads it

**Owns:** `runtime/runtime-async.c`, `runtime/nish.h`, `runtime/nish.d.ts`, `src/features/async/**`, `src/checker/**`, `src/codegen/runtime.ts`, `src/driver/**`, `src/analysis/**`, `src/emit-ts/**`, `std/async.ts`, `std/net/fetch.ts`, `std/net/postgres-async.ts`, `tests/**`, `docs/**`, `bench/instructions.json`, `scripts/old-idioms.txt`, `scripts/rfc-unspecified.txt`, `scalar.config.json`, `demos/manifest.json`

Depends on S1. This stage also delivers [#3060](https://github.com/amritk/nish/issues/3060) (the std callers), because the break and its callers land in one PR.

The runtime ([`runtime/runtime-async.c`](../../runtime/runtime-async.c)) changes in these places:

| Site | Today | After |
| --- | --- | --- |
| `nish_async_expire` on a wait with a descriptor | `fire(slot, 0)` | TimedOut |
| `nish_async_expire` on a sleep | `fire(slot, 1)` | Ready |
| a descriptor that becomes ready | 1 | Ready |
| `nish_async_wait_fd` and `nish_async_sleep` when the task is already cancelled, each split from its argument guard | `fired_now(slot, 0)` | Cancelled |
| `nish_async_cancel_task` | `fire(slot, 0)` | Cancelled |
| `fd < 0`, a failed `epoll_create1`, `F_DUPFD_CLOEXEC` or `epoll_ctl` | 0 | Failed |
| `sleep` with a negative time | `fired_now(slot, 0)` | Failed |
| `_WIN32` `nish_async_wait_fd` with `(fd & 3) == 3`, no Winsock, or a failed `getsockopt` | `fired_now(slot, 0)` | Failed |
| `nish_async_fail_fd_waits` | 0 | Failed |
| `nish_async_poll` | `w->answer` | `w->answer == Ready`, still -1 while pending |
| `nish_async_poll_outcome` (new) | none | `w->answer`, -1 while pending |

`nish_async_poll_outcome` is declared in [`runtime/nish.h`](../../runtime/nish.h) and [`src/codegen/runtime.ts`](../../src/codegen/runtime.ts). `WaitOutcome` is exported by the route S1 recorded (a new `std/async.ts` if that is where it lives), and joins the export list [`src/checker/nish-modules.ts`](../../src/checker/nish-modules.ts) holds and [`tests/capabilities.js`](../../tests/capabilities.js) pins as "exactly those twelve". `checkKernelWait` in [`src/features/async/check.ts`](../../src/features/async/check.ts) gives the two waits the enum as their answer, and NL2692's message, which ends "before it answers false", is reworded at every pin. `emitKernelWait` in [`src/features/async/emit.ts`](../../src/features/async/emit.ts) takes the `i32` from `nish_async_poll_outcome` where it emits an `icmp` today. Using the answer as a condition is refused with a message that names `=== WaitOutcome.Ready`.

The std callers:

| File | Today | After |
| --- | --- | --- |
| [`std/net/fetch.ts`](../../std/net/fetch.ts), `httpClientWaitAsync` | `ready`, then `cancelled()`, then `monotonicNanos() < sliceEnd` decides `HTTP_E_IO` | Ready gives `HTTP_E_NONE`; `cancelled()` is still read next and gives `HTTP_E_CANCELLED`; Failed gives `HTTP_E_IO`; TimedOut goes on to the next slice or the timeout code |
| [`std/net/postgres-async.ts`](../../std/net/postgres-async.ts), `pgAsyncWaitUntil` | the wait's `boolean` | the wait's answer compared with Ready; its error codes do not change |

Reading `cancelled()` before Failed and TimedOut keeps today's rule that a task cancelled before it resumes reports a cancel, whatever ended its wait. `sliceEnd` goes if nothing else reads it. An unbounded wait in fetch still answers a `boolean`, and `false` there still means `HTTP_E_IO`. The other callers are `tests/cases/async_cancel.ts`, the two `reject_async_within_*` cases, `tests/link/tfb_async_db` and `docs/cookbook/async-cancel.ts`.

Tests:

- `tests/cases/async_wait_outcome`: golden `.ll`, `llvm-as` and native stdout, printing Ready, TimedOut, Cancelled (for a wait parked before the cancel and for one made after it) and Failed (a negative descriptor).
- A bounded wait whose poller cannot be made answers Failed, and a fetch in the same state answers `HTTP_E_IO` and not a timeout. Both run under the refused-syscall helper [`tests/suite/runtime.js`](../../tests/suite/runtime.js) gives [`tests/link/async_poller_fail`](../../tests/link/async_poller_fail). It needs Linux and clang, so the skip line is read. The fetch check fails when Failed and TimedOut are swapped.
- Negatives: the answer used as a condition, and the argument and bare-use cases moved to the new wording.
- `--emit-ts` still refuses both waits: `tests/emit-ts/async/refused-cancel` stays green.
- A file under [`tests/nish-cmp/`](../../tests/nish-cmp/README.md) with a `DECLARED` entry for each program nish-cmp reports. `bench/instructions.json` does not rise.

Docs: the table under "Bounding a wait and cancelling a task" in [`docs/LANGUAGE.md`](../../docs/LANGUAGE.md) and every sentence saying these waits answer `false`; [`docs/guide/language/async.md`](../../docs/guide/language/async.md) and `errors.md`; the cookbook; `docs/reference/`; a row in [`docs/security/async.md`](../../docs/security/async.md) saying the outcome is the reason a wait ended, with its test; `docs/security/fetch.md` where it describes the clock test; and the `.text` measurement in `docs/wp7-runtime.md`. `runtime-async.c` was 4,372 bytes against a ceiling of 4,608 when this was written.

## WP103 S4 — an awaitAll of Results cancels its other lanes on the first Err

**Owns:** `runtime/runtime-async.c`, `runtime/nish.h`, `runtime/nish.d.ts`, `src/features/async/**`, `src/checker/**`, `src/codegen/runtime.ts`, `src/analysis/**`, `src/emit-ts/**`, `std/net/fetch.ts`, `tests/**`, `docs/**`, `bench/instructions.json`, `scripts/old-idioms.txt`, `scripts/rfc-unspecified.txt`, `scalar.config.json`, `demos/manifest.json`

Depends on S2.

`const [a, b] = await awaitAll(f(x), g(y))` keeps its one spelling. When every call answers a `Result`, the first lane to end with `Err` cancels every other lane that has not ended, and the join then waits for them all. When any call answers something else, it is the plain join of today, with byte-identical IR.

The runtime gets a lane record `{ parent, flags }` in the caller's frame and a `nish_async_current_lane` pointer. `nish_async_wait_new` stores the current lane in the slot. `nish_async_lane_cancel(lane)` sets the bit and fires, with Cancelled, every pending wait whose lane chain contains that lane, the same linear scan `nish_async_cancel_task` makes. `nish_async_cancelled()` and the "already cancelled" guards in `nish_async_wait_fd` and `nish_async_sleep` read the task flag, then the chain. Three things must not pick up the lane that happens to be running, because its record lies in a frame they can outlive or would wrongly cancel:

- a task started by `spawn` inside a lane, whose first resume runs inline in `nish_async_start`: `start` and `nish_async_enter` clear the current lane and it is restored when that task leaves;
- a task's deadline, which `nish_async_arm` makes through `nish_async_wait_new`: it records no lane;
- the lane cancel's scan, which skips `cancels` slots as `nish_async_cancel_task` does, since firing one cancels the whole task.

`cancelAfter` stays task-scoped, and `taskId()` and `cancel(taskId())` do not change: a lane still reports the caller's handle, and cancelling that still cancels the whole task.

In [`src/features/async/emit.ts`](../../src/features/async/emit.ts), every call of the join gets a lane record, a call that never suspends included, and all of them are initialised before the first call starts. Enter and leave go around each call's body, not its arguments: the first resume, inline in `emitAsyncCall`'s `ASYNC_ALL` branch; the later ones in `emitLanePoll`; and the plain call of a callee that never suspends. Each of those places is also where a call can end, so each reads the `Result` discriminant, as `loadAnswer` does, and on `Err` takes the one "cancel the others" step. That step sets the flag on every other lane: a parked one wakes, one not yet started sees `cancelled()` true from its first statement, and one already ended is unaffected. The join's `done` is still the AND over every lane. No new name is added, so `isAwaitAllShape` and the call-count rules (NL2647) stand.

Under `--emit-ts` an all-`Result` `awaitAll` is refused with NL4018. A plain one is still written as today (`tests/emit-ts/async/await-all.ts`). `CANCEL_REFUSAL` in [`src/emit-ts/edits.ts`](../../src/emit-ts/edits.ts) names the calls it refuses, so its sentence moves with every pin: [`src/diagnostics/codes.ts`](../../src/diagnostics/codes.ts), `tests/capabilities.js`, `tests/suite/selfhost.js`, `tests/wordings/nl4018_task_cancel.err`, `docs/LANGUAGE.md`, the reference and the guide's `to-typescript.md`, `cli.md` and `async-server.md`.

Tests:

- `tests/cases/async_await_all_results`: golden, `llvm-as` and native stdout. A lane errs and its sibling, parked on a long wait, reports Cancelled.
- A `tests/link` case: a cancelled lane's nested plain `awaitAll` lanes see `cancelled()`; the caller and a sibling join do not; `cancelAfter` on the caller still reaches every lane; an `Err` from a call that never suspends, and one from a suspending call's first resume, cancel the lanes before and after it.
- `tests/link` cases for the three exclusions: a task spawned inside a lane outlives the join, waits, and is not cancelled by it; a lane that calls `cancelAfter` and is then cancelled leaves the caller's deadline armed. The spawn case runs under the ASan harness (`tests/differential/asan.js`) if it takes link programs, and otherwise says in the PR what it ran under.
- A `tests/link` case joining two fetches: one fails to connect, and its sibling, parked on a server that does not answer, reports `HTTP_E_CANCELLED`.
- A C probe modelled on [`tests/link/async_cancel/probe.c`](../../tests/link/async_cancel/probe.c): the caller finishes before the queue entry its own lane cancel made is consumed.
- A `tests/emit-ts/async` refused case, wired in `tests/suite/selfhost.js`.
- The existing `async_await_all*` goldens are unchanged. No program in the corpus joins only `Result` calls today, so nish-cmp is expected to report nothing for this stage; anything it does report gets a `DECLARED` entry.

Docs: the join's rule in `docs/LANGUAGE.md`, the guide's async page and `http-client.md`, a cookbook entry, `docs/reference/`, the `awaitAll(fetch(a), fetch(b))` comments in `std/net/fetch.ts`, which now say a failed fetch cancels its sibling, a `docs/security/async.md` row, and the `.text` row, with the ceiling in `tests/runtime-budgets.js` raised only if the growth does not fit.

## WP103 S5 — raceAll, the first lane to end cancels the rest

**Owns:** `runtime/runtime-async.c`, `runtime/nish.d.ts`, `src/features/async/**`, `src/checker/**`, `src/analysis/**`, `src/emit-ts/**`, `tests/**`, `docs/**`, `scalar.config.json`, `demos/manifest.json`

Depends on S4.

`const [i, a, b] = await raceAll(f(x), g(y))` takes two to eight calls, which may answer different types. The first lane whose frame finishes cancels every other lane through S4's lane record. The join waits for them all, then binds the winner's zero-based position as an `i32` and every answer in order. A call that finishes without waiting wins before a later one starts; the later ones still start, and see `cancelled()` true from their first statement, whether or not they ever wait, because S4 gives every call a lane record. When two lanes finish in the same poll, the lower position wins.

`raceAll` is a new export of `nish:async`, so it is named wherever `awaitAll` is recognised by name: the export list and the `isExecutorCall` exclusion in [`src/checker/nish-modules.ts`](../../src/checker/nish-modules.ts), `isAwaitAllShape` (one more name than calls) and the bare-use refusal in [`src/features/async/check.ts`](../../src/features/async/check.ts) with its three callers in `src/checker/statements.ts`, `isAwaitAllDeclaration` in the emitter, and the early return in [`src/analysis/attributes.ts`](../../src/analysis/attributes.ts). Under `--emit-ts` it is refused with NL4018, whose sentence and pins move again.

Tests: `tests/cases/async_race_all` (golden, `llvm-as`, native stdout) shows the winner's position and answer and the loser reporting Cancelled; a `tests/link` case covers a lane that finishes without waiting, a tie going to the lower position, and a race against `sleep` that ends as a timeout; negatives cover a bare `raceAll`, one call, nine calls, and a name count that does not match; one `--emit-ts` refused case.

Docs: the rule in `docs/LANGUAGE.md`, the guide's async page, a cookbook entry, `docs/reference/`, a `docs/security/async.md` row, and the design note's status.

## Decisions

- **The two bounded waits change in place, as a 0.x breaking change.** Owner, 2026-12-21, on #3058 and #3059. Asked: change `readableWithin` and `writableWithin`, or add outcome waits beside them.
- **`WaitOutcome` is imported from `nish:async`.** Owner, 2026-12-21, on #3058. Asked: import it, or make it a global like `FailureCode`.
- **There is one join, `awaitAll`; when every call answers a `Result` it cancels its other lanes on the first `Err`.** Owner, 2026-12-21, on #3058 and #3061. Asked: change `awaitAll`, add `tryAwaitAll`, or have no public form.
- **What that decision moves today.** It names `bench/techempower/async-db-main.ts`, but both calls joined there answer `i32`, so that program's IR and behaviour stay as they are. The form `std/net/fetch.ts` documents does change.
- **`raceAll` answers the winner's position and every answer.** Owner, 2026-12-21, on #3058 and #3062. Asked: every answer, or the winner's alone.
- **Assumed:** the std callers (#3060) are built with S2 in one PR, because the first decision puts the break and its callers together.
- **Assumed:** an all-`Result` `awaitAll` is refused under `--emit-ts`, not written as `Promise.all`. A program that exports one to TypeScript today stops exporting.
- **Assumed:** using a bounded wait's answer as a condition is refused with a message naming the comparison.
- **If S1 finds no cheap way for `nish:async` to export an enum:** the run stops there and asks the owner.

**Run:** merges on its own · report as a file · deadline 12h

**Approved:** owner, 2026-12-26, on #3057. No merges approved in advance.

## Acceptance

1. A program that imports `WaitOutcome` from `nish:async` prints a different outcome for a bounded wait that is ready, one that times out, one that is cancelled, and one on a bad descriptor.
2. `if (await readableWithin(fd, ms))` does not compile, and the message names the comparison to write.
3. A fetch whose poller cannot be made reports an I/O error, not a timeout, and a fetch that runs out of time still reports a timeout.
4. In an `awaitAll` of calls that answer a `Result`, when one answers `Err` while another is parked on a ten-second wait, the join ends in well under ten seconds, both answers are bound, and `cancelled()` is false in the caller afterwards.
5. A task spawned inside a cancelled lane is not cancelled, and it runs to its end after the join.
6. An `awaitAll` with any call that does not answer a `Result` behaves as before: its sibling lanes are not cancelled, and the goldens that existed for it are unchanged.
7. `const [i, a, b] = await raceAll(...)` binds the position of the call that ended first, and a loser parked on a ten-second wait does not hold the join for ten seconds.
8. `--emit-ts` refuses a bounded wait, an all-`Result` `awaitAll` and `raceAll` with NL4018, and still writes a plain `awaitAll`.
9. The guide's async page describes the four outcomes, the cancel on the first `Err` and `raceAll`, and its examples compile.

## Out of scope

- Changing what `readable`, `writable` or `sleep` answer, or deprecating them.
- New error codes in `std/net/postgres-async.ts`, and any change to `std/net/serve.ts`, which does not use the bounded waits.
- Cancelling spawned tasks when their spawner ends. `spawn` stays detached.
- Pre-emptive cancellation, or stopping a lane partway through its code.
- A cause tree that aggregates several lanes' failures (Effect's `Parallel` cause).
- Any of this under wasm32, where `async` is refused (NL2652), or as a Node implementation under `--emit-ts`.

## Tests

Each stage names its own. They mirror [`tests/cases/async_cancel.ts`](../../tests/cases/async_cancel.ts) for the native round trip and [`tests/link/async_cancel`](../../tests/link/async_cancel) for a C probe. The existing `async_cancel`, `async_poller_fail`, `async_await_all_lanes`, `async_await_all_small`, `async_await_all_retain` and `net_fetch_async_deadline` stay green in every stage.

## Verification

Each stage runs its own `verification` line, then these, then `npm run ci:local`:

```bash
npm run lint:dead
```

```bash
node docs/check-links.mjs
```

```bash
node scripts/gen-diagnostic-codes.mjs --check
```

```bash
node scripts/security-scope.mjs
```

```bash
NISH=build/nish bash docs/cookbook/regen.sh --check
```

```bash
node examples/break-web/build.mjs --check
```

```bash
node examples/gfx/demos/build.mjs --check
```

```bash
node tests/self/goldens.js
```

CI's `ci-gate` is green on the PR's head, with each `test` shard's skip count read.
