---
name: Every builtin and std API that can fail returns a Result
overview: After crypto.getRandomValues (the entropy-result plan), the remaining builtins and runtime paths that exit the process on an environment failure — the file builtins, a sized thread scope, the nish:async poller and the Map startup seed — plus the std panics that are really input or environment errors, report the failure as a value instead. First make every such exit visible to --emit-panics so a ratchet counts what is left.
priority: -8
labels: [ready]
issue: 2589
stages:
  - id: exit-sites-visible
    title: Make every runtime exit on an environment failure a counted panic site
    goal: The sized-thread-scope stack failure, the nish:async poller create and wait failures and the Map startup seed failure each have a src/panics.ts kind, appear in --emit-panics at the call sites that reach them, and are counted by tests/std-panics.json and the std-panics ratchet
    verification: node tests/run.js panics && node tests/run.js std-panics && node tests/run.js deny_panics && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check && node tests/self/goldens.js && WASI_SYSROOT=/usr node tests/run.js wasi && node tests/run.js performance && node tests/nish-cmp.js
    issue: 2590
    todos:
      - id: ev-kinds
        content: Add a panic kind per runtime exit (thread stack, async poller, async wait, Map seed) in src/panics.ts with its advice text — see Make every runtime exit on an environment failure a counted panic site
        status: pending
      - id: ev-sites
        content: Record a site at every call that reaches each exit, so --emit-panics and --deny-panics see it — see Make every runtime exit on an environment failure a counted panic site
        status: pending
      - id: ev-tests
        content: Add a tests/link case per kind with expected.panics, regenerate tests/std-panics.json, and document the kinds in docs/LANGUAGE.md — see Make every runtime exit on an environment failure a counted panic site
        status: pending
  - id: file-builtins-result
    title: Make readFileSync, writeFileSync and appendFileSync return a Result
    goal: readFileSync returns Result<string, i32> and writeFileSync and appendFileSync return Result<void, i32> (a positive errno), a discarded result is refused, the io-exit kind has no site left, and every caller, test and doc uses the new shape
    after: [exit-sites-visible]
    verification: node tests/run.js os_ && node tests/run.js fs && node tests/run.js panics && node tests/run.js std-panics && node tests/run.js c-symbols && node tests/run.js budget && WASI_SYSROOT=/usr node tests/run.js wasi && node tests/run.js performance && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check && node scripts/security-scope.mjs && node tests/self/goldens.js && NISH=build/nish bash docs/cookbook/regen.sh --check && node tests/nish-cmp.js && node tests/nish-cmp.js --no-sidecars && node bench/run.mjs --instructions --check
    issue: 2591
    todos:
      - id: fb-freeze
        content: Move every src/ call of the three builtins to an answering twin that compiles under both the seed and the new compiler, and check it with a seed build of src/ before any other change — see Make readFileSync, writeFileSync and appendFileSync return a Result
        status: pending
      - id: fb-flip
        content: Type the three builtins as Result in src/builtins.ts, emit the Result from the runtime status, emit it under --emit-ts, and drop their io-exit sites — see Make readFileSync, writeFileSync and appendFileSync return a Result
        status: pending
      - id: fb-callers
        content: Rewrite every caller in std, examples, bench, tests and docs to the Result shape — see Make readFileSync, writeFileSync and appendFileSync return a Result
        status: pending
      - id: fb-tests-docs
        content: Add the round trip, the failure check and the discarded-result negative, mark the four answering twins @deprecated, and update runtime/nish.d.ts, docs/LANGUAGE.md, semantics-decisions.md, the guide, docs/AI.md, the cookbook and nish-cmp DECLARED entries — see Make readFileSync, writeFileSync and appendFileSync return a Result
        status: pending
  - id: remove-file-twins
    title: Remove the deprecated file twins once the seed ships the Result-shaped file builtins
    goal: readFileSyncOrNull, readFileBytesSync, writeFileBytesSync and writeFileSyncMode are gone from runtime/nish.d.ts and src/builtins.ts, src/ and every remaining caller use the Result-shaped readFileSync, writeFileSync and appendFileSync, and the seed still builds src/
    after: [file-builtins-result]
    labels: [deferred]
    verification: node tests/run.js os_ && node tests/run.js fs && node tests/run.js panics && node tests/run.js std-panics && node tests/run.js c-symbols && node tests/run.js budget && WASI_SYSROOT=/usr node tests/run.js wasi && node tests/run.js performance && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check && node scripts/security-scope.mjs && node tests/self/goldens.js && NISH=build/nish bash docs/cookbook/regen.sh --check && node tests/nish-cmp.js && node tests/nish-cmp.js --no-sidecars && node bench/run.mjs --instructions --check
    issue: 2604
    todos:
      - id: rt-seed
        content: Confirm the seed (build/seed, after fetch-seed.sh --force) is a release that ships the Result-shaped file builtins, and stop if it is not — see Remove the deprecated file twins
        status: pending
      - id: rt-src
        content: Move every src/ call of the four twins to the Result-shaped builtins and check it with a seed build of src/ — see Remove the deprecated file twins
        status: pending
      - id: rt-remove
        content: Remove the four twins from src/builtins.ts, the runtime and runtime/nish.d.ts, and move every remaining caller in std, examples, bench, tests and docs — see Remove the deprecated file twins
        status: pending
      - id: rt-docs
        content: Update docs/LANGUAGE.md, the guide, docs/AI.md, the cookbook, docs/reference and the nish-cmp DECLARED entries — see Remove the deprecated file twins
        status: pending
  - id: thread-start-result
    title: Report a sized thread scope that cannot start its threads as a Result
    goal: A scopeWithStack scope whose thread cannot be created (pthread_attr_init, setstacksize or pthread_create failing) answers Err with a positive errno to the program instead of exiting through nish_stack_fail, and its panic kind has no site left
    after: [file-builtins-result]
    verification: node tests/run.js threads && node tests/run.js parallel && node tests/run.js panics && node tests/run.js std-panics && node tests/run.js c-symbols && node tests/run.js budget && WASI_SYSROOT=/usr node tests/run.js wasi && node tests/run.js performance && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check && node scripts/security-scope.mjs && node tests/self/goldens.js && NISH=build/nish bash docs/cookbook/regen.sh --check && node tests/nish-cmp.js
    issue: 2592
    todos:
      - id: ts-runtime
        content: Make nish_jobs_run_sized return the errno, join the threads that did start, and run none of the rest — see Report a sized thread scope that cannot start its threads as a Result
        status: pending
      - id: ts-api
        content: Give a sized scope an explicit join that answers Result<void, i32>, require it, and move every scopeWithStack caller — see Report a sized thread scope that cannot start its threads as a Result
        status: pending
      - id: ts-tests-docs
        content: Add a check that provokes the failure, a negative for a sized scope with no join, and update the threads guide page, docs/LANGUAGE.md and the runtime record — see Report a sized thread scope that cannot start its threads as a Result
        status: pending
  - id: async-poller-result
    title: Fail the waiting I/O with an error when the nish:async poller fails
    goal: When epoll_create1 or kqueue fails, or epoll_wait or kevent fails with anything but EINTR, every task waiting on I/O resumes with an error its own read, write, accept or connect returns, instead of the process exiting through nish_async_die, and both panic kinds have no site left
    after: [thread-start-result]
    verification: node tests/run.js async && node tests/run.js net_ && node tests/run.js panics && node tests/run.js std-panics && node tests/run.js c-symbols && node tests/run.js budget && WASI_SYSROOT=/usr node tests/run.js wasi && node tests/run.js performance && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check && node scripts/security-scope.mjs && node tests/self/goldens.js && node tests/nish-cmp.js && node bench/run.mjs --instructions --check
    issue: 2593
    todos:
      - id: ap-runtime
        content: Fire a waiting slot with the poller's errno on a create failure, and every pending slot on a wait failure, in runtime/runtime-async.c — see Fail the waiting I/O with an error when the nish:async poller fails
        status: pending
      - id: ap-callers
        content: List every nish:async and std/net await that receives the error and confirm each returns it through its existing error route — see Fail the waiting I/O with an error when the nish:async poller fails
        status: pending
      - id: ap-tests-docs
        content: Add a check that provokes each failure and reads exit status and stdout, and update docs/security/async.md and the async guide page — see Fail the waiting I/O with an error when the nish:async poller fails
        status: pending
  - id: map-seed-startup
    title: Decide and record what a Map startup seed failure does
    goal: A getentropy failure while seeding the Map hash key before main does what the owner decided, and the decision is recorded in docs/security/runtime.md and docs/LANGUAGE.md with the check that provokes it
    after: [async-poller-result]
    labels: [needs-decision]
    verification: node tests/run.js map && node tests/run.js panics && node tests/run.js std-panics && WASI_SYSROOT=/usr node tests/run.js wasi && node tests/run.js performance && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check && node scripts/security-scope.mjs && node tests/self/goldens.js && NISH=build/nish bash docs/cookbook/regen.sh --check && node tests/nish-cmp.js
    issue: 2594
    todos:
      - id: ms-decided
        content: Build the option the owner chose for the seed failure — see Decide and record what a Map startup seed failure does
        status: pending
      - id: ms-tests-docs
        content: Add a check that refuses getentropy before main and reads the exit status, and record the behaviour in docs/security/runtime.md and docs/LANGUAGE.md — see Decide and record what a Map startup seed failure does
        status: pending
  - id: std-kept-sweep
    title: Turn the std panics that are input or environment errors into results
    goal: tests/std-panics.json has explicit.toFix 0, and every kept std panic is a contract the docs/LANGUAGE.md "Panics the standard library keeps" rule admits; each input or environment failure it moved answers a Result, null or the module's existing error route
    after: [map-seed-startup]
    verification: node tests/run.js std-panics && node tests/run.js panics && node tests/run.js threads && node tests/run.js postgres && node tests/run.js net_ && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check && node scripts/security-scope.mjs && node tests/self/goldens.js && node tests/nish-cmp.js && node bench/run.mjs --instructions --check
    issue: 2595
    todos:
      - id: sk-tofix
        content: List the toFix sites with a current compiler and route each to a Result, null or its module's error state — see Turn the std panics that are input or environment errors into results
        status: pending
      - id: sk-kept
        content: Read every kept entry against the contract rule and move each that is an input or environment failure — see Turn the std panics that are input or environment errors into results
        status: pending
      - id: sk-tests-records
        content: Add a check per new error path, regenerate tests/std-panics.json with toFix 0 and the line pins, and update each module's security record — see Turn the std panics that are input or environment errors into results
        status: pending
---

## Context

The owner decided on #2549 (comment 7287568086): _"lets get rid of tryGetRandomValues and ensure getRandomValues and anything else that can error returns a result"_. `crypto.getRandomValues` and `crypto.tryGetRandomValues` are covered by the entropy-result plan, built by the `/feature` run tracked in #2559, under #2528. This plan covers **everything else** that can fail by exiting or panicking. It takes over the list entropy-result's "Out of scope" said to "file as one follow-up issue at close-out".

**Prerequisite for every stage: #2559's `builtin-result` stage has merged.** That stage brings the first builtin that returns a `Result` (`src/builtins.ts` typing, the emit through `allocateResult`, the `--emit-ts` path through `runtime/core/result.mjs`, and must-use on a builtin call), and it removes `PANIC_IO_EXIT`'s entropy sites from `src/panics.ts`. Every stage here builds on that machinery and edits the same files, so none starts before it.

### Inventory

A sweep of `runtime/nish.d.ts`, `src/panics.ts`, `runtime/*.c` and `tests/std-panics.json` found these routes:

| API                                                            | Failure today                                                                                                                                                          | Where it lands                             |
| -------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------ |
| `crypto.getRandomValues`, `crypto.tryGetRandomValues`          | `nish_entropy_fail` (`runtime/runtime-host.c`), `io-exit`                                                                                                              | #2559 (entropy-result)                     |
| `readFileSync`, `writeFileSync`, `appendFileSync`              | `nish_io_fail` (`runtime/runtime-os.c`), `io-exit`; `docs/reference/language/semantics-decisions.md` calls it by design                                                | stage `file-builtins-result`               |
| `scopeWithStack` scopes                                        | `nish_stack_fail` (`runtime/runtime-parallel.c`, `nish_jobs_run_sized`) on `pthread_attr_init`, `pthread_attr_setstacksize` or `pthread_create` failure; no panic kind | stage `thread-start-result`                |
| `nish:async` I/O waits                                         | `nish_async_die(NISH_ASYNC_POLLER)` and `(NISH_ASYNC_WAIT)` (`runtime/runtime-async.c`); no panic kind                                                                 | stage `async-poller-result`                |
| `Map` / `Set` hash seed                                        | `getentropy` failure before `main` calls `nish_panic` (`seedHashKey`, `src/emit-map.ts`); no caller exists to answer                                                   | stage `map-seed-startup` (decision needed) |
| std explicit panics in `explicit.toFix` (7) and the 205 `kept` | `tests/std-panics.json`                                                                                                                                                | stage `std-kept-sweep`                     |

The thread, async and Map-seed exits have no `src/panics.ts` kind today, so `--emit-panics` cannot see them and no ratchet counts them. Stage `exit-sites-visible` fixes that first, so each later stage removes counted sites and a missed site fails `node tests/run.js std-panics` (CLAUDE.md: "A sweep of every site lands with a check that fails on a missed one").

## Approach

- **The shape is `Result<T, i32>` with a positive errno**, as entropy-result decided. A repo-wide error type is the owner's separate plan; when it lands it may replace the `i32`.
- **Visible first, then one route per stage.** Stage 1 adds the kinds and the sites. Each later stage takes its kind's count to zero and removes the kind or leaves it with an empty count.
- **The stages run in sequence.** They all edit `src/panics.ts`, `tests/run.js` and `tests/std-panics.json`, and they all regenerate the goldens. A worker may start a stage early, but the merge order is fixed.
- **The rolling freeze.** `src/` may not use a builtin shape the seed does not have. `src/` calls `writeFileSync` and `appendFileSync` directly, so stage `file-builtins-result` first moves those calls to answering twins that both compilers accept. `src/` never calls `scopeWithStack`, `nish:async` or the entropy builtins.
- **No weaker fallback.** A failure never becomes a silent default: no smaller stack, no busy-wait poller, no time-seeded hash key.
- **Each stage ships what its change touches**: the panic kind, the guide page, `runtime/nish.d.ts`, `docs/LANGUAGE.md`, the security record with the check that provokes the new error path, the cookbook, `docs/reference/` and the `tests/nish-cmp.js` `DECLARED` entries, as CLAUDE.md's definition of done asks.

## Make every runtime exit on an environment failure a counted panic site

Owns: `src/panics.ts`, `src/attributes.ts`, `src/emit-map.ts`, `src/emit-builtins.ts`, `src/parallel.ts`, `src/emit-parallel*.ts`, `src/emit-async*.ts`, `src/codes.ts`, `tests/link/**`, `tests/run.js`, `tests/std-panics.json`, `tests/self/goldens/checked/**`, `tests/nish-cmp.js`, `docs/LANGUAGE.md`, `docs/reference/**`, `docs/reference/diagnostics/**`

- Add one kind each for the thread stack failure, the async poller create, the async wait, and the Map seed. Each gets an advice line in the `--deny-panics` report that names the route the later stage builds.
- Record a site where a program reaches each exit: a `scopeWithStack` scope's join, an `await` that registers an fd with the poller, the scheduler's wait loop, and the first `Map` or `Set` whose hash key is seeded. The site sits at the call in the user's or std's code, as the `io-exit` sites do for the file builtins.
- One `tests/link` case per kind, with its `expected.panics`, and a `--deny-panics` negative per kind.
- Regenerate `tests/std-panics.json`. Its new counts are the targets the later stages take to zero.
- No runtime behaviour changes in this stage.

## Make readFileSync, writeFileSync and appendFileSync return a Result

Owns: `runtime/**`, `src/**`, `std/**`, `examples/**`, `bench/**`, `tests/**`, `docs/**`, `scalar.config.json`, `web/wasi.mjs`

- **Pre-flight, first:** `bash scripts/fetch-seed.sh --force`. Move every `src/` call of `writeFileSync` and `appendFileSync` (about 20 in `src/compile.ts`, `src/c-import.ts` and `src/capability-report.ts`) to an answering twin that the seed and the new compiler both accept (`writeFileSyncMode` or `writeFileBytesSync`), and handle the answer. Then build `src/` with the seed against the flipped std, as the `bootstrap` job does.
- **Checker and emit:** `readFileSync(path)` returns `Result<string, i32>`, and `writeFileSync` and `appendFileSync` return `Result<void, i32>`. The runtime answers 0 or a positive errno, and the emit branches on it into `allocateResult`. A bare call statement is refused by must-use. `--emit-ts` wraps Node's call in `runtime/core/result.mjs`, which departs from Node's own shape; say so in `docs/LANGUAGE.md` and `docs/AI.md`.
- **Callers:** about 115 files in `tests/`, `bench/`, `examples/` and `docs/` call the three builtins. Rewrite them mechanically, using `.orReturn()` or an explicit `isErr()` where the test reads the failure.
- **Tests:** a round trip per builtin with expected stdout, a check that reads a missing path and an unwritable path and gets `Err(2)` and `Err(13)` with exit 0, a discarded-result negative, the `file: "exit"` and IR `DECLARED` entries in `tests/nish-cmp.js`, and the runtime budget and `docs/wp7-runtime.md` row if `.text` moves.
- **Docs:** `runtime/nish.d.ts` (with the four twins marked `@deprecated`, per the decision below), `docs/LANGUAGE.md`, `docs/reference/language/semantics-decisions.md` (the "by design" paragraph), the guide's file pages, `docs/AI.md`, the cookbook and `docs/reference/`.

### Decided: deprecate, then remove

The owner decided on #2591: the answering twins `readFileSyncOrNull`, `readFileBytesSync`, `writeFileBytesSync` and `writeFileSyncMode` stay in this stage, marked deprecated in `runtime/nish.d.ts` (a `@deprecated` tag naming the Result-shaped builtin to use instead). `src/` keeps calling them, because the seed does not yet know the Result shape. Stage `remove-file-twins` removes them once a release that ships the Result shape is the seed.

## Remove the deprecated file twins once the seed ships the Result-shaped file builtins

Owns: `src/**` (the twins' call sites and `src/builtins.ts`), `runtime/**`, `runtime/nish.d.ts`, `std/**`, `examples/**`, `bench/**`, `tests/**`, `docs/LANGUAGE.md`, `docs/AI.md`, `docs/guide/**`, `docs/reference/**`, `docs/IR_COOKBOOK.md`, `docs/cookbook/**`, `scalar.config.json`

- **Gate:** this stage is labelled `deferred` until a release that ships the Result-shaped `readFileSync`, `writeFileSync` and `appendFileSync` is the seed. Its first step is `bash scripts/fetch-seed.sh --force` and a check that the seed accepts the Result shape; if it does not, the stage stops.
- **`src/` first:** move every `src/` call of the four twins (the `writeFileSyncMode` and `writeFileBytesSync` calls that stage `file-builtins-result` introduced, and any earlier ones) to the Result-shaped builtins, and build `src/` with the seed, as the `bootstrap` job does.
- **Remove:** drop the four twins from `src/builtins.ts`, their runtime entry points if nothing else calls them, and their `runtime/nish.d.ts` declarations. The byte and mode cases the twins served get a Result-shaped form only if a caller still needs one; the PR says which.
- **Callers:** rewrite every remaining caller in `std/`, `examples/`, `bench/`, `tests/` and the docs. A program that calls a twin is now refused, so add the `file: "exit"` `DECLARED` entries to `tests/nish-cmp.js` for each corpus program it flips.
- **Docs:** `runtime/nish.d.ts`, `docs/LANGUAGE.md`, the guide's file pages, `docs/AI.md`, the cookbook and `docs/reference/`. Grep `docs/wp*.md`, `docs/MASTER_PLAN.md` and `tests/**` comments for the twins' names.
- **Tests:** a negative that calls a removed twin and reads the diagnostic, and the `bootstrap` job green on the PR head.

## Report a sized thread scope that cannot start its threads as a Result

Owns: `runtime/runtime-parallel.c`, `runtime/nish.h`, `runtime/nish.mjs`, `runtime/core/**`, `std/threads.ts`, `src/parallel.ts`, `src/emit-parallel*.ts`, `src/panics.ts`, `src/builtins.ts`, `tests/**`, `docs/LANGUAGE.md`, `docs/guide/**/threads.md`, `docs/security/runtime.md`, `docs/security/README.md`, `docs/wp7-runtime.md`, `docs/reference/**`, `docs/IR_COOKBOOK.md`, `docs/cookbook/**`

- `nish_jobs_run_sized` returns 0 or the errno instead of calling `nish_stack_fail`. On a failure it joins the threads that did start and runs none of the jobs that did not.
- A `scopeWithStack` scope gets an explicit `join(): Result<void, i32>`, and the checker requires it before the scope ends, so no implicit join is left that could only exit. The stage shows the IR. If the explicit join cannot be required soundly, the PR says why and proposes the alternative before building it.
- The `bytes < MIN_STACK` panic in `std/threads.ts` stays: it checks the caller's own argument, which the contract rule admits.
- Tests: a check that makes `pthread_create` fail (an `RLIMIT_NPROC` or `RLIMIT_AS` limit in a built helper) and reads the `Err` and exit 0, and a negative for a sized scope with no join. Move the runtime budget if `.text` grows.

## Fail the waiting I/O with an error when the nish:async poller fails

Owns: `runtime/runtime-async.c`, `runtime/nish.h`, `std/async*.ts`, `std/net/**` (only where an await's error route needs a change), `src/panics.ts`, `tests/**`, `docs/security/async.md`, `docs/security/README.md`, `docs/guide/**/async*.md`, `docs/LANGUAGE.md`, `docs/wp7-runtime.md`, `docs/reference/**`

- If the poller cannot be created, the waiting slot fires at once with the errno, as the `fd < 0` path fires it with 0 today, and the next wait tries to create the poller again.
- If `epoll_wait` or `kevent` fails with anything but `EINTR`, every pending slot fires with the errno, and the scheduler goes on.
- `NISH_ASYNC_OOM` and `NISH_ASYNC_TOO_MANY` stay: out-of-memory and table limits are policy.
- List every await in `nish:async` and `std/net` that receives the errno, and confirm that each returns it through its existing error route (a failed read, write, accept or connect). Put the list in the PR body and in `docs/security/async.md`.
- Tests: a check per failure that runs a built helper under a seccomp filter refusing `epoll_create1` or `epoll_wait` (skipped where the kernel takes no filter) and reads the exit status and the program's own stdout.

## Decide and record what a Map startup seed failure does

Owns: `src/emit-map.ts`, `src/panics.ts`, `runtime/**` (option b only), `std/**` (option b only), `tests/**`, `docs/LANGUAGE.md`, `docs/guide/**/maps-and-sets.md`, `docs/security/runtime.md`, `docs/security/README.md`, `docs/reference/**`, `docs/IR_COOKBOOK.md`, `docs/cookbook/**`

The hash key for `Map` and `Set` is filled by a constructor that runs before `main` (`seedHashKey`). When `getentropy` fails there, no program code is running yet, so there is no caller to hand a `Result` to. There is no time-seeded fallback, by entropy-result's rule.

### Decision needed

- **(a) Recommended:** keep the exit before `main`. Give it its own panic kind (from stage 1), and record it in `docs/security/runtime.md` as failing closed: a program whose hash key cannot be secret does not start. Add a check that refuses `getentropy` before `main` and reads exit status 1 and the message.
- **(b)** Seed lazily, on the first insert into any `Map` or `Set`. This makes every insert fallible (`Result<void, i32>`), changes every `Map` and `Set` API and caller, and adds a load and a branch to every insert.

## Turn the std panics that are input or environment errors into results

Owns: `std/**`, `tests/**`, `docs/security/**`, `docs/LANGUAGE.md` (the "Panics the standard library keeps" section only), `docs/reference/**`, `bench/instructions.json`

- List the 7 `explicit.toFix` sites with a current compiler (`node tests/run.js std-panics`, `--emit-panics`). Earlier candidates, still to confirm: `std/threads.ts` `dstTooShort`, `slotOutOfRange` and `atomicArrayCheckLength`; `std/net/postgres.ts` `paramInt4Array` and `binaryArrayInt` (bytes from the server); `std/net/buffer-pool.ts` `take`; and one `std/net/serve.ts` site.
- Read every `kept` entry against the "Panics the standard library keeps" rule in `docs/LANGUAGE.md`. Move each one that fires on input from outside the program (network, file, peer) or on an environment failure. Examples: `std/net/prefork.ts` `preforkSupervise`, the `std/net/serve.ts` poller-create and wake-socket sites, and `postgres.ts` `binaryArrayInt`. A site that checks the caller's own argument stays.
- Each moved site answers through its module's existing route (`Result`, `null`, a refused connection or an error state), with a check that reaches it and fails when its guard is removed.
- Ratchet `explicit.toFix` to 0. Regenerate the `std/<file>.ts:LINE:COL` pins and `expected.panics`. Update each module's security record and its row in `docs/security/README.md`.
- No instruction count may rise (`bench/instructions.json`).

## Out of scope

- **`crypto.getRandomValues` and `tryGetRandomValues`**: #2559, entropy-result.
- **Compiler-inserted std sites** (index, slice, window, fault, array length, overflow): the WP80–87 std-panics plans, std-panics-closed-world (#2528) and the wp96 contracts own them.
- **`nish:region` misuse and `nish:sync/shm`** (`shm_fail`): every site is a bad handle, window or offset passed by the caller, a contract.
- **Out of memory**: the arena, `nish_par_oom`, `nish_cross_oom`, the async slab and `NISH_ASYNC_OOM`/`TOO_MANY`, and a full region slot table. This is policy.
- **The `--sandbox` setup `_exit(126)`** (`runtime/runtime-sandbox.c`): fails closed by the security rule, and `docs/security/sandbox.md` says so.
- **`expect`, `panic()` and `misuse`**: the caller chooses them.
- **A wasm32 entropy builtin.**

## Tests

Each stage lists its checks. Every new error path gets a `tests/run.js` check or `tests/link` case that reaches it and fails when its guard is removed. A check that refuses a syscall uses a built helper and reads exit status and stdout, never a tool's message text (`.claude/testing.md` → "Checks that spawn a process").

## Verification

Each stage's `verification` line, then CI's nine `test` shards, `lint`, `examples`, `bootstrap`, `nish-cmp` and `ci-gate`, green on the PR head.

## Acceptance criteria

1. `--emit-panics` lists a site, with its own kind, for every runtime exit named in the inventory that this plan does not remove. `tests/std-panics.json` counts them.
2. `readFileSync` of a missing file returns `Err(2)` and the program exits 0. `writeFileSync` to an unwritable path returns `Err(13)`. A round trip of each of the three builtins prints its expected stdout.
3. A bare `writeFileSync(p, s);` statement is refused with the must-use code.
4. `tests/std-panics.json` and the `--emit-panics` output of every `tests/link` program list no `io-exit` site.
5. A `scopeWithStack` scope whose thread cannot be created answers `Err` with a positive errno, and the program exits 0. Shown by a check that reads the exit status and stdout.
6. With the poller's create or wait refused, each waiting I/O call returns its error, and the program exits 0.
7. A `getentropy` failure before `main` does what the owner decided on stage `map-seed-startup`, and `docs/security/runtime.md` records it with the check that provokes it.
8. `tests/std-panics.json` has `explicit.toFix` 0, and every remaining `kept` entry checks the caller's own argument.
9. `runtime/nish.d.ts`, `docs/LANGUAGE.md`, the guide, `docs/AI.md` and the cookbook describe the Result shapes and no longer say these builtins exit.
10. The `bootstrap` job is green: the seed still builds `src/`.
11. Once stage `remove-file-twins` merges, no file calls `readFileSyncOrNull`, `readFileBytesSync`, `writeFileBytesSync` or `writeFileSyncMode`, and `runtime/nish.d.ts` no longer declares them.
