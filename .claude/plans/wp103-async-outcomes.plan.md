---
name: WP103 — nish:async says why a wait ended, and cancels sibling lanes
priority: 325
overview: A bounded wait answers false for a timeout, a failed poller and a cancel alike, so std/net/fetch.ts re-derives the reason from cancelled() and the clock. Make the bounded waits answer a WaitOutcome enum (S1 decides whether in place or beside them), then give awaitAll's lanes a cancel of their own so a try form cancels the other lanes on the first Err and a race form cancels the losers. Both ideas come from Effect's Cause and structured concurrency, written in Nish's cooperative, no-promise model.
issue: 3057
stages:
  - id: s1-design
    title: WP103 S1 — the design note and its decisions
    goal: Settle whether the bounded waits change in place, where WaitOutcome lives, the try-join spelling, the lane-cancel runtime shape and the race answer before any code
    verification: docs/wp103-async-outcomes.md is merged, linked from docs/README.md and docs/MASTER_PLAN.md, its Questions section records for each of the five decision blocks under WP103 S1 the owner's answer or the stated default, and node docs/check-links.mjs passes
    issue: 3058
    todos:
      - id: s1-spike
        content: Show by a throwaway compile whether src/checker/nish-modules.ts can export an enum from nish:async, and record what the change costs or that WaitOutcome goes to the prelude beside FailureCode — see WP103 S1
        status: pending
      - id: s1-note
        content: Write docs/wp103-async-outcomes.md — outcome codes, the poll split, the lane cancel block, the try and race semantics, emit-ts refusal, costs — see WP103 S1
        status: pending
      - id: s1-decisions
        content: Record each of the five decision blocks under WP103 S1 (one spelling for a bounded wait, the names, where WaitOutcome lives, the try join, what raceAll answers) in the note's Questions section, with the owner's answer or its default, and link the note from docs/README.md and docs/MASTER_PLAN.md — see WP103 S1
        status: pending
  - id: s2-outcomes
    title: WP103 S2 — waits that answer a WaitOutcome
    goal: A task learns whether a bounded wait was ready, timed out, was cancelled or could not be made, from the wait's answer alone, in the spelling the S1 block "one spelling for a bounded wait" chose; under its option 2 no existing program's IR changes, under option 1 only the programs that call readableWithin or writableWithin move
    verification: The new tests/cases golden and its native round trip, the cases that provoke each of the four outcomes, the reject and emit-ts refusal cases all pass; node tests/capabilities.js passes with the new exports; node tests/run.js async, node tests/run.js c-symbols, node tests/run.js budget, npm run check, npm run lint, npm run lint:dead, node docs/check-links.mjs, node scripts/gen-reference.mjs --check and node scripts/security-scope.mjs pass; nish-cmp reports no corpus IR change under option 2 of the S1 block "one spelling for a bounded wait", or carries a DECLARED entry for each program it reports under option 1
    issue: 3059
    todos:
      - id: s2-runtime
        content: Record a WaitOutcome code per wait in runtime/runtime-async.c (fire, fired_now, expire, cancel_task, fail_fd_waits, the epoll, kqueue and _WIN32 paths, and the combined negative-or-cancelled guards of nish_async_wait_fd and nish_async_sleep split in two), add nish_async_poll_outcome beside nish_async_poll, which keeps answering 1 only for Ready, and declare it in runtime/nish.h and src/codegen/runtime.ts — see WP103 S2
        status: pending
      - id: s2-surface
        content: Declare WaitOutcome (where the S1 block "where WaitOutcome is declared" put it) and the outcome waits (in the spelling the S1 block "one spelling for a bounded wait" chose) in runtime/nish.d.ts and src/checker/nish-modules.ts (its isAsyncExport chain, the unknown-export message and the nishModuleExports list tests/capabilities.js pins), check them in src/features/async/check.ts and lower them in src/features/async/emit.ts emitKernelWait — see WP103 S2
        status: pending
      - id: s2-emit-ts
        content: Refuse the outcome waits under --emit-ts through CANCEL_REFUSAL in src/emit-ts/edits.ts, update the NL4018 sentence at every pin (src/diagnostics/codes.ts, tests/capabilities.js, tests/wordings/nl4018_task_cancel.err, docs/reference/diagnostics, docs/LANGUAGE.md) and add a tests/emit-ts/async refused case wired in tests/run.js — see WP103 S2
        status: pending
      - id: s2-tests
        content: Add tests/cases/async_wait_outcome (golden .ll, llvm-as, native stdout, registered with tests/differential/goldens.js --update) reaching Ready, TimedOut, Cancelled and Failed, a tests/link case for a poller that cannot be made, argument and bare-use negatives, and the regenerated tests/self/goldens/checked — see WP103 S2
        status: pending
      - id: s2-docs
        content: Document the waits in docs/LANGUAGE.md, docs/guide/language/async.md, docs/IR_COOKBOOK.md via regen.sh, docs/reference via gen-reference, a docs/security/async.md row and its README count, and the runtime .text budget row — see WP103 S2
        status: pending
  - id: s3-std-adopt
    title: WP103 S3 — std callers read the outcome instead of the clock
    goal: std/net/fetch.ts tells a timeout from a failed wait by the wait's answer instead of the clock
    verification: tests/link net_fetch_async_deadline and async_poller_fail pass, plus a new check that fails when fetch maps a Failed wait to a timeout (its skip line read); tests/nish-cmp/ carries the DECLARED entries for the corpus programs whose IR moves; every std/net/fetch.ts line pin under tests/ and docs/ is regenerated; node examples/break-web/build.mjs --check and node bench/run.mjs --instructions --check pass
    issue: 3060
    todos:
      - id: s3-fetch
        content: Replace the monotonicNanos() inference after the bounded wait in std/net/fetch.ts with the outcome wait, keeping cancelled() first — see WP103 S3
        status: pending
      - id: s3-check
        content: Add the check that a Failed wait in fetch answers HTTP_E_IO, run under the seccomp harness tests/run.js gives async_poller_fail — see WP103 S3
        status: pending
      - id: s3-pins
        content: Add the nish-cmp DECLARED entries and regenerate the std/net/fetch.ts line pins, the checked goldens and docs/reference the edit moves — see WP103 S3
        status: pending
  - id: s4-lane-cancel
    title: WP103 S4 — a cancel per awaitAll lane, and the try join
    goal: The first lane of a try join (spelled as the S1 block "the try join" chose) that answers Err cancels every other lane of that join and nothing outside it, and the join still waits for every lane to end
    verification: tests/cases and tests/link cases show a sibling's parked wait answering Cancelled, cancelled() true in a cancelled lane and its nested awaitAll lanes, false in the caller and in a sibling join, and the caller's own cancel still reaching every lane; existing awaitAll goldens are byte-identical; the new diagnostic code has a tests/link expected.err; node tests/run.js async, c-symbols and budget pass
    issue: 3061
    todos:
      - id: s4-runtime
        content: Add a lane cancel record to runtime/runtime-async.c — a current-lane pointer, lane-tagged wait slots, a lane cancel that fires that lane's and its descendants' waits, and the cancel checks in cancelled(), nish_async_wait_fd and nish_async_sleep reading the chain — see WP103 S4
        status: pending
      - id: s4-emit
        content: Lower the try join (spelled per the S1 block "the try join") in src/features/async/emit.ts — a lane block in the caller's frame, enter and leave around each lane's first resume in emitAsyncCall and its later ones in emitLanePoll, cancel the siblings when a member ends with Err, and isAwaitAllDeclaration naming the new builtin — see WP103 S4
        status: pending
      - id: s4-check
        content: Check the try join (spelled per the S1 block "the try join") in src/features/async/check.ts (checkAwaitAllDeclaration, the bare-use refusal in checkAsyncBuiltin), isAwaitAllShape (defined in src/features/async/check.ts, called from src/checker/statements.ts), src/analysis/attributes.ts and the isExecutorCall exclusion in src/checker/nish-modules.ts, with a new code in src/diagnostics/codes.ts for a call that does not answer a Result — see WP103 S4
        status: pending
      - id: s4-tests-docs
        content: Add the golden, native, link and negative cases with their goldens registered, refuse it under --emit-ts, add the export to the tests/capabilities.js list, and document it in LANGUAGE.md, the async guide page, the cookbook, docs/reference and docs/security/async.md — see WP103 S4
        status: pending
  - id: s5-race
    title: WP103 S5 — raceAll, the first lane to end cancels the rest
    goal: A program waits on two to eight calls and goes on with the first one's answer, the others cancelled and run to their ends
    verification: tests/cases and tests/link cases show the winner's answer, the losers' waits answering Cancelled, a lane that finishes without waiting winning over later lanes, and ties going to the lowest lane; the new diagnostic code has a tests/link expected.err; node tests/run.js async passes
    issue: 3062
    todos:
      - id: s5-check-emit
        content: Check and lower raceAll on S4's lane cancel at the same sites S4 names, with the declaration shape the S1 block "what raceAll answers" chose (option 2's single name needs a new shape beside isAwaitAllShape in src/features/async/check.ts) — see WP103 S5
        status: pending
      - id: s5-tests-docs
        content: Add the golden, native, link and negative cases with their goldens registered, refuse it under --emit-ts, add the export to the tests/capabilities.js list, and document it in LANGUAGE.md, the async guide page, the cookbook, docs/reference and docs/security/async.md — see WP103 S5
        status: pending
---

## Context

[`docs/LANGUAGE.md`](../../docs/LANGUAGE.md) → "Bounding a wait and cancelling a task" defines `readableWithin` and `writableWithin` to answer `false` when the time ran out, when the wait could not be made, or when the task is cancelled. All three are `answer = 0` in [`runtime/runtime-async.c`](../../runtime/runtime-async.c) (`nish_async_expire`, `fired_now`, `nish_async_cancel_task`, `nish_async_fail_fd_waits`), and [`src/features/async/emit.ts`](../../src/features/async/emit.ts) `emitKernelWait` turns the answer into an `i1` with `icmp ne`. Every `std/` caller then rebuilds the reason. [`std/net/fetch.ts`](../../std/net/fetch.ts) calls `cancelled()` and, if that is false, compares `monotonicNanos()` with the slice's end to tell a timeout from a failed wait. [`std/net/postgres-async.ts`](../../std/net/postgres-async.ts) waits without a limit and reports everything that is not a cancel as `PG_ASYNC_BAD_FD`.

`awaitAll`'s two to eight calls are not tasks. They are lane frames inside the caller's frame, resumed by `emitLanePoll`, and they share the caller's task slot. `taskId()` in a lane is the caller's, `cancelled()` reads the caller's flag, and a lane's waits are recorded under the caller's index. So the caller's cancel reaches every lane, but no lane can be cancelled alone. The join waits for every lane, with no early exit.

Effect separates `Fail` from `Interrupt` in its `Cause`, interrupts the sibling fibers when one fails, and has `race` interrupt the losers. This plan brings those two ideas over and leaves out what Nish rejected on purpose: promises as values, and frames dropped partway through ([`docs/wp49-async-server.md`](../../docs/wp49-async-server.md) D3, "never drops a frame halfway").

## Approach

- **One spelling for a bounded wait, decided in S1.** Under the recommended option, `readableWithin` and `writableWithin` themselves answer `WaitOutcome`, a 0.x break whose IR moves are `DECLARED` in `tests/nish-cmp/`. Under option 2, new waits sit beside them, the old ones keep answering `boolean` and S2 moves no existing IR. Either way the runtime keeps `nish_async_poll` answering 1 only for Ready, and the outcome is read through a sibling, `nish_async_poll_outcome`, that answers the code itself. S3 changes `std/net/fetch.ts` and adds `DECLARED` entries under both options.
- **One outcome code per wait slot.** `nish_wait.answer` (an `int32`) becomes the outcome: Failed = 0, Ready = 1, TimedOut = 2, Cancelled = 3. Ready keeps today's 1 and Failed today's 0, and -1 stays "pending" for both poll calls. A `sleep` that ran to its time is Ready, and a `sleep` with a negative time is Failed. Today one guard answers `fired_now(slot, 0)` for both a negative argument and an already-cancelled task, in `nish_async_sleep` and in `nish_async_wait_fd` alike, so S2 splits each guard in two. The enum's values are the C codes, so the outcome wait lowers to a plain load with no table.
- **A lane cancel is a record in the caller's frame, not a task.** Only the try join and `raceAll` write a lane block: one cancel bit per lane and a pointer to the lane that was current when the join was made. The emitter calls a runtime enter before each lane's resume and a leave after it, so a wait made in a lane records that lane. `cancelled()` is true when the task's flag or any lane flag up the chain is set. A plain `awaitAll` writes no block and makes no call, so its IR does not change. A nested plain `awaitAll` inside a try lane inherits that lane by not changing the pointer.
- **Cooperative, as today.** A cancelled lane is not stopped. Its parked waits answer Cancelled (or `false`) at once, its later waits do not park, and it runs on to its end with its `using` bindings and region released. Both joins still wait for every lane, so no frame is dropped and no region outlives its join.
- **Try-join keeps every answer.** Its spelling is S1's "the try join" decision. As written, `const [a, b] = await tryAwaitAll(f(x), g(y))` has `awaitAll`'s shape, but every call must answer a `Result`. When a lane ends with `Err`, the join cancels every other lane that has not ended, then waits for them. Every name is bound, so Result rule 1 (a `Result` is not dropped) holds unchanged.
- **Under `--emit-ts` both joins and the outcome waits are refused with NL4018,** like the other cancellation calls, since a Node promise is not a task the executor can cancel.
- **A lane cancel issued from inside the caller's own resume is safe.** `nish_async_fire` re-enqueues the caller's task, the same path `cancel(taskId())` takes today. S4 states this in the note, and adds a case where the caller finishes before that queue entry is consumed, modelled on [`tests/link/async_cancel/probe.c`](../../tests/link/async_cancel/probe.c).
- **Line pins move last.** WP79 (`runtime-async.c` on Windows), WP81, WP82 and WP88 also edit `runtime-async.c` or `std/net` files, though no shared function. Whichever lands second regenerates the `std/net/fetch.ts` pins after merging `main`.
- **No panic sites.** None of the new calls is a panic site, so `--deny-panics` accepts them, as it does the existing waits (`tests/link/deny_panics_async`).

## WP103 S1 — the design note and its decisions

[`docs/wp103-async-outcomes.md`](../../docs/wp103-async-outcomes.md) holds the outcome code table, the `nish_async_poll_outcome` split, the lane block's layout and its enter, leave and cancel calls, the join semantics (when a cancel is issued, the order of lanes, ties), the emit-ts refusal, and what each part costs: every wait slot in every async program grows by the lane pointer, `cancelled()` and the cancel guards of `nish_async_wait_fd` and `nish_async_sleep` walk a lane chain where they read one flag today, and the runtime's `.text` grows. It ends with a Questions section holding, for each of the five decisions below, the owner's answer when the plan is picked up, or the stated default. Before the note is written, a throwaway compile shows whether `src/checker/nish-modules.ts` can export an enum from `nish:async`. S2's lowering depends on that answer, so the spike is part of this stage and not left to S2.

### Decision needed — one spelling for a bounded wait

`readableWithin` and `writableWithin` answer `boolean` today. New outcome waits beside them would be a second spelling of the same wait, and the old ones would stay as the form that loses the reason. Their callers are few: `std/net/fetch.ts`, `std/net/postgres-async.ts`, `docs/cookbook/async-cancel.ts`, `tests/cases/async_cancel.ts`, `tests/link/tfb_async_db` and the two `reject_async_within_*` negatives.

1. **`readableWithin` and `writableWithin` answer `WaitOutcome` in place, with no new names (Recommended).** One spelling. A caller writes `(await readableWithin(fd, ms)) === WaitOutcome.Ready`, which lowers to one `icmp eq` against 1 where `icmp ne` against 0 stands today, so no caller pays an instruction. It is a 0.x breaking change (`fix!` or `feat!`): `if (await readableWithin(...))` is refused, with a message that names the comparison, under a code with its `tests/link` negative; the IR of every program that calls them moves and gets `DECLARED` entries in a file of its own under `tests/nish-cmp/`; and the callers above are rewritten in the same PR.
2. Add outcome waits beside them (the plan as first written). No existing IR moves, at the cost of two spellings of one wait for good.

If this is skipped, S2 takes option 1, the "Out of scope" line on changing what the Within waits answer is dropped, and the names block below does not apply.

### Decision needed — the names of the outcome waits

This applies only under option 2 of the block above.

1. **`waitReadable(fd, ms)` and `waitWritable(fd, ms)` (Recommended).** Short, and they read as "wait for this". A negative `ms` means no limit, as with Within.
2. `readableOutcome(fd, ms)` and `writableOutcome(fd, ms)`. These sort beside the old names, at the cost of an awkward word.

If this is skipped, the plan uses `waitReadable` and `waitWritable`.

### Decision needed — where `WaitOutcome` is declared

No `nish:` builtin answers an enum today. The one prelude enum is `FailureCode`, a global declared in [`runtime/nish.d.ts`](../../runtime/nish.d.ts) and resolved in [`src/checker/checker.ts`](../../src/checker/checker.ts).

1. **Imported from `nish:async` (Recommended).** `import { WaitOutcome } from "nish:async"` keeps the name out of every program's scope. S1's spike shows whether a `nish:` module can export an enum, and if it cannot, the note says what the change to `src/checker/nish-modules.ts` costs.
2. A prelude global like `FailureCode`. This reuses a mechanism that already works, at the cost of one more global name in every program.

If this is skipped, the plan imports it from `nish:async`.

### Decision needed — the try join

S4 gives a join whose lanes all answer a `Result` a cancel of the other lanes on the first `Err`. `tryAwaitAll` would be a try-prefixed twin of `awaitAll` with the same declaration shape.

1. **One join: `awaitAll` whose every call answers a `Result` cancels its other lanes on the first `Err` (Recommended).** One spelling, and the rule reads "a failed lane stops its siblings". Its costs are stated in the note: the IR of every `awaitAll` of `Result` calls moves (the lane block, and an enter and leave per resume, as inline stores where the runtime allows), and so does its behaviour: a sibling of a failed lane now sees `cancelled()` and its waits answer Cancelled. Today's users include `bench/techempower/async-db-main.ts` and the `awaitAll(fetch(a), fetch(b))` form `std/net/fetch.ts` documents. A plain `awaitAll` of non-`Result` calls is unchanged and its goldens stay byte-identical. Under `--emit-ts`, where `awaitAll` is written as a Node join today, an `awaitAll` of `Result` calls must then be refused with NL4018 or written with a sibling cancel; the note says which.
2. A separate `tryAwaitAll` (the plan as first written). No existing join moves, at the cost of a second join of the same shape.
3. No public try join. The lane cancel is built for `raceAll` alone, and a program that wants the try behaviour cancels by hand.

If this is skipped, S4 takes option 1, and every `tryAwaitAll` in S4 and S5 reads as `awaitAll` of `Result` calls.

### Decision needed — what `raceAll` answers

Lanes are cooperative, so a loser runs on to its end and answers something, often an `Err` caused by its cancel.

1. **Every answer, plus the winner's position: `const [i, a, b] = await raceAll(f(x), g(y))` (Recommended).** No answer is dropped, so Result rule 1 holds with no exemption, and the declaration reuses `isAwaitAllShape` ([`src/features/async/check.ts`](../../src/features/async/check.ts), called from three sites in `src/checker/statements.ts`). The caller reads the winner by `i`.
2. The winner's answer alone: `const v = await raceAll(f(x), g(y))`. Every call answers the same type and the losers' answers are dropped by design, as `Promise.race` and Effect's `race` do. It needs a stated exemption from Result rule 1 for a loser's answer, so an `Err` nobody reads is lost, and a new single-name declaration shape beside `isAwaitAllShape`.

If this is skipped, S5 takes option 1.

## WP103 S2 — waits that answer a WaitOutcome

The runtime ([`runtime/runtime-async.c`](../../runtime/runtime-async.c)) changes in these places:

| Site | Today | After |
| --- | --- | --- |
| `nish_async_expire` on a wait with a descriptor | `fire(slot, 0)` | TimedOut |
| `nish_async_expire` on a sleep | `fire(slot, 1)` | Ready |
| a descriptor that becomes ready | 1 | Ready |
| `fired_now(slot, 0)` because the task is already cancelled (`nish_async_wait_fd` and `nish_async_sleep`, each split from its negative-argument guard) | 0 | Cancelled |
| `nish_async_cancel_task` | `fire(slot, 0)` | Cancelled |
| `fd < 0`, a failed `epoll_create1`, `F_DUPFD_CLOEXEC` or `epoll_ctl` | 0 | Failed |
| `sleep` with a negative time | `fired_now(slot, 0)` | Failed |
| `_WIN32` `nish_async_wait_fd`: `(fd & 3) == 3`, no Winsock, or `getsockopt` fails | `fired_now(slot, 0)` | Failed |
| `nish_async_fail_fd_waits` | 0 | Failed |
| `nish_async_poll` | `w->answer` | `w->answer == Ready` |
| `nish_async_poll_outcome` (new) | none | `w->answer`, or -1 while pending |

The kqueue path on Darwin and the `_WIN32` path (WP79) get the same changes at their matching sites. No check here runs either, since this container is Linux, so the security row says so. `nish_async_poll_outcome` is declared in [`runtime/nish.h`](../../runtime/nish.h) and [`src/codegen/runtime.ts`](../../src/codegen/runtime.ts) beside `nish_async_poll`. The new exports go in [`src/checker/nish-modules.ts`](../../src/checker/nish-modules.ts) in three places: the `isAsyncExport` chain, the unknown-export message and `nishModuleExports`. The last of these is what [`tests/capabilities.js`](../../tests/capabilities.js) pins as "exactly those twelve", so that list and its comment move too. The surface is two waits (S1's names) taking two `i32`s and answering `Promise<WaitOutcome>`. They are checked by `checkKernelWait` in [`src/features/async/check.ts`](../../src/features/async/check.ts), with the same NL2671 (bare use) and NL2692 (argument) rules as Within, and the answer type is WaitOutcome where it is `T_BOOL` today. NL2692's message ends "the milliseconds it waits at most before it answers false", which is wrong for a wait that answers an outcome: S2 rewords it (and every pin of it) or gives the outcome waits their own code. `emitKernelWait` emits the same `nish_async_wait_fd_within` call and poll block, then calls `nish_async_poll_outcome` and takes the `i32` as the enum value in place of the `icmp`. `std/` is untouched in this stage.

The tests are these. `tests/cases/async_wait_outcome` gets a golden `.ll`, an `llvm-as` pass and native stdout. It prints Ready, TimedOut, Cancelled through `cancelAfter` (for a wait parked before the cancel and for one made after it), and Failed through a negative descriptor, which needs no harness. It is registered with `node tests/differential/goldens.js --update`. A `tests/link` case reaches Failed for a poller that cannot be made, under the seccomp run `tests/run.js` gives [`tests/link/async_poller_fail`](../../tests/link/async_poller_fail). That run needs Linux and clang, so its skip line is read. The negatives are `reject_async_wait_outcome_argument` and `_bare`. A `tests/emit-ts/async/refused-wait-outcome` case is wired beside `refused-cancel` in `tests/run.js`.

Under `--emit-ts` the waits are refused through `CANCEL_REFUSAL` in [`src/emit-ts/edits.ts`](../../src/emit-ts/edits.ts). That sentence names the calls it refuses, so adding these waits changes it, along with every pin of it: [`src/diagnostics/codes.ts`](../../src/diagnostics/codes.ts), `tests/capabilities.js`, `tests/wordings/nl4018_task_cancel.err`, `docs/reference/diagnostics/nl4xxx.md` and `docs/LANGUAGE.md`. S4 and S5 change it again for the joins. The C change needs `node tests/run.js c-symbols`, and the `.text` growth moves its ceiling in `tests/runtime-budgets.js` together with the `docs/wp7-runtime.md` row.

The docs to update are the LANGUAGE.md table under "Bounding a wait and cancelling a task" and its emit-ts paragraph; [`docs/guide/language/async.md`](../../docs/guide/language/async.md); a cookbook entry (`NISH=build/nish bash docs/cookbook/regen.sh`); `node scripts/gen-reference.mjs`; and a `docs/security/async.md` row saying a wait's outcome is the reason it ended, citing the `tests/link` case that fails when the reason is wrong, with the count updated in `docs/security/README.md`.

## WP103 S3 — std callers read the outcome instead of the clock

| File | Today | After |
| --- | --- | --- |
| [`std/net/fetch.ts`](../../std/net/fetch.ts), the bounded wait loop (about line 2720) | `ready`, then `cancelled()`, then `monotonicNanos() < sliceEnd`, which decides `HTTP_E_IO` | Ready gives `HTTP_E_NONE`; `cancelled()` is still read first after any other outcome and gives `HTTP_E_CANCELLED`; then Failed gives `HTTP_E_IO`, and TimedOut goes on to the next slice or the timeout code as today |

Reading `cancelled()` first keeps today's rule that a task cancelled before it resumes reports a cancel, whatever ended its wait. So the only change in behaviour is that Failed and TimedOut are told apart by the wait and not by the clock. `sliceEnd` is removed if nothing else reads it.

[`std/net/postgres-async.ts`](../../std/net/postgres-async.ts) is left alone. Its waits are unbounded `readable` and `writable`, and `pgAsyncWaitFailure` answers `cancelled() ? PG_ASYNC_CANCELLED : PG_ASYNC_BAD_FD`. With "cancelled first" kept, the outcome would give exactly the same answers. It gains something only once it has a timeout code, which is out of scope.

The check S3 adds is a `tests/link` case under `async_poller_fail`'s seccomp run: a fetch whose poller cannot be made answers `HTTP_E_IO` and not a timeout, and the check fails when the mapping is swapped. The edit moves `std/net/fetch.ts` lines and corpus IR. So S3 adds `DECLARED` entries in a file of its own under [`tests/nish-cmp/`](../../tests/nish-cmp/README.md) for each program nish-cmp reports. It also regenerates every `std/net/fetch.ts:LINE:COL` and `"module":"std/net/fetch.ts"` pin under `tests/` and `docs/`, `tests/self/goldens/checked/`, `docs/reference/`, and `examples/break-web` if its imports reach fetch. `bench/instructions.json` may not rise.

## WP103 S4 — a cancel per awaitAll lane, and the try join

The runtime gets a lane record `{ parent, flags }` and a `nish_async_current_lane` pointer. `nish_async_wait_new` stores the current lane in the slot beside the task and its generation. `nish_async_lane_cancel(lane)` sets the bit and fires, with Cancelled, every pending wait whose lane chain contains that lane. This is the same linear scan `nish_async_cancel_task` already makes. `nish_async_cancelled()` reads the task flag, then walks the chain. So do the "already cancelled, answer at once" checks in `nish_async_wait_fd` and `nish_async_sleep`, which today read only the task flag. `cancelAfter` and its deadline slots stay task-scoped. Neither `taskId()` nor `cancel(taskId())` changes: a lane still reports the caller's handle, and cancelling it still cancels the whole task.

`emitAwaitAll` in [`src/features/async/emit.ts`](../../src/features/async/emit.ts) is the model. A lane's first resume is not in `emitLanePoll`. It is inline in `emitAsyncCall`'s `ASYNC_ALL` branch, inside the argument loop, so enter and leave go around both that call and the later resumes in `emitLanePoll`. A callee that never suspends is not a lane: its answer is a plain value in the argument loop. `tryAwaitAll` treats such an `Err` like a lane's. The members after it start with their lane flag already set, so their first wait answers at once, and the lanes before it are cancelled. When a lane's frame finishes, the emitter reads its packed or boxed `Result` discriminant as `loadAnswer` does. If the result is `Err` and no lane has been cancelled yet, it cancels every other lane that has not ended. The join's `done` is still the AND over every lane. `isAwaitAllDeclaration` names `async.awaitAll` alone today, so it learns the new builtin.

The join is recognised in more places than the checker. `isAwaitAllShape`, defined in [`src/features/async/check.ts`](../../src/features/async/check.ts), gates the declaration at its three callers in [`src/checker/statements.ts`](../../src/checker/statements.ts). [`src/analysis/attributes.ts`](../../src/analysis/attributes.ts) returns early only for `async.awaitAll`, so any other `async.*` name falls into `isExecutorCall` ([`src/checker/nish-modules.ts`](../../src/checker/nish-modules.ts)), which marks it as writing and not returning. That exclusion list grows to include the new builtin. `checkAsyncBuiltin` refuses a bare `awaitAll`, and it refuses a bare `tryAwaitAll` the same way. Under `--emit-ts`, `isExecutorCall` is what makes `CANCEL_REFUSAL` fire. So the join is refused there explicitly, and the NL4018 sentence and its pins move as in S2.

The checker is `checkAwaitAllDeclaration` in [`src/features/async/check.ts`](../../src/features/async/check.ts), with the same two-to-eight, one-name-per-call rules (NL2647), plus a new code: a call that does not answer a `Result` is refused with the next free NL2xxx (`node scripts/gen-diagnostic-codes.mjs` prints it: NL2904 on 2026-12-21; NL2861 is taken). Under option 1 of S1's "the try join" there is no such refusal: a non-`Result` `awaitAll` is the plain join. It comes with its `tests/link` negative and `expected.err`. The import is allowed in [`src/checker/nish-modules.ts`](../../src/checker/nish-modules.ts), and the declaration goes in `runtime/nish.d.ts` with its doc comment.

The tests are these. `tests/cases/async_try_await_all` gets a golden, `llvm-as` and native stdout (a lane errs and its sibling, parked on `sleep`, reports Cancelled). A `tests/link` case checks that a cancelled lane's nested plain `awaitAll` lanes see `cancelled()`, that the caller and a sibling join do not, and that `cancelAfter` on the caller still reaches every lane. The existing `async_await_all*` goldens must be unchanged, which is the check that plain `awaitAll` pays nothing.

## WP103 S5 — raceAll, the first lane to end cancels the rest

`raceAll` is built on S4's lane block and changes the same sites S4 names. The first lane whose frame finishes cancels every other lane, and the join waits for them all to end and answers in the shape S1 chose. A lane that finishes without waiting wins before a later lane starts. Later lanes still start and see `cancelled()` true from their first statement. When two lanes finish in the same poll, the lower position wins. The checker reuses the `awaitAll` call rules. A new code (the next free NL2xxx) refuses calls whose answer types differ, if S1 chose the single-answer form (option 2 of "what raceAll answers"); it comes with its `tests/link` negative. The tests mirror S4's, plus a race against `sleep` that ends as a timeout.

## Out of scope

- Changing what `readable`, `writable` or `sleep` answer, or deprecating them. `readableWithin` and `writableWithin` change only under option 1 of S1's "one spelling for a bounded wait".
- Cancelling spawned tasks when their spawner ends. `spawn` stays detached.
- Pre-emptive cancellation, or stopping a lane partway through its code.
- A cause tree that aggregates several lanes' failures (Effect's `Parallel` cause). Each lane's own `Result` already carries its chain.
- Any change to `std/net/postgres-async.ts`, which has no timeout code and so gains nothing from the outcome until it has one. Also no change to `std/net/serve.ts`, which does not use the bounded waits.
- Any of this under wasm32, where `async` is refused (NL2652), or as a Node implementation under `--emit-ts`.

## Tests

The `async_*` cases in `tests/cases` and `tests/link` named above, alongside the existing `async_cancel`, `async_poller_fail`, `async_await_all_lanes`, `async_await_all_small` and `async_await_all_retain`. They mirror [`tests/cases/async_cancel.ts`](../../tests/cases/async_cancel.ts) for the native round trip and [`tests/link/async_cancel`](../../tests/link/async_cancel) for a C probe. Each new accept, refuse and cancel branch is run once with its change reverted before it is cited, as CLAUDE.md requires.

## Verification

```bash
npm run check
```

```bash
npm run lint
```

```bash
npm run lint:dead
```

```bash
node docs/check-links.mjs
```

```bash
node tests/run.js async
```

```bash
node tests/run.js c-symbols
```

```bash
node tests/run.js budget
```

```bash
WASI_SYSROOT=/usr node tests/run.js wasi
```

```bash
node tests/run.js performance
```

```bash
node scripts/gen-reference.mjs --check
```

```bash
node scripts/gen-diagnostic-codes.mjs --check
```

```bash
node scripts/security-scope.mjs
```

```bash
npm run build
```

```bash
NISH=build/nish bash docs/cookbook/regen.sh --check
```

```bash
node tests/capabilities.js
```

```bash
node examples/break-web/build.mjs --check
```

```bash
node tests/self/goldens.js
```

Then nish-cmp, as CLAUDE.md asks for a `src/` or `std/` change, and CI's nine `test` shards green on the PR's head with each shard's skip count read.
