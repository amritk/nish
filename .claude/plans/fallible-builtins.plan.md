---
name: Every builtin and std API that can fail returns a Result
overview: After crypto.getRandomValues (the entropy-result plan), the remaining builtins and runtime paths that exit the process on an environment failure — the file builtins, a sized thread scope, the nish:async poller and the Map startup seed — plus the std panics that are really input or environment errors, report the failure as a value instead. First make every such exit visible to --emit-panics so a ratchet counts what is left.
priority: -8
labels: [ready]
issue: 2589
stages:
  - id: exit-sites-visible
    title: Make every runtime exit on an environment failure a counted panic site
    goal: The sized-thread-scope stack failure, the nish:async poller create and wait failures and the Map startup seed failure each have a src/analysis/panics.ts kind, appear in --emit-panics at the call sites that reach them, and are counted by tests/std-panics.json and the std-panics ratchet
    verification: node tests/run.js panics && node tests/run.js std-panics && node tests/run.js deny_panics && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check && node tests/self/goldens.js && WASI_SYSROOT=/usr node tests/run.js wasi && node tests/run.js performance && node tests/nish-cmp.js
    issue: 2590
    todos:
      - id: ev-kinds
        content: Add a panic kind per runtime exit (thread stack, async poller, async wait, Map seed) in src/analysis/panics.ts with its advice text — see Make every runtime exit on an environment failure a counted panic site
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
        content: Type the three builtins as Result in src/checker/builtins.ts, emit the Result from the runtime status, emit it under --emit-ts, and drop their io-exit sites — see Make readFileSync, writeFileSync and appendFileSync return a Result
        status: pending
      - id: fb-callers
        content: Rewrite every caller in std, examples, bench, tests and docs to the Result shape — see Make readFileSync, writeFileSync and appendFileSync return a Result
        status: pending
      - id: fb-tests-docs
        content: Add the round trip, the failure check and the discarded-result negative, mark the four answering twins @deprecated, and update runtime/nish.d.ts, docs/LANGUAGE.md, semantics-decisions.md, the guide, docs/AI.md, the cookbook and nish-cmp DECLARED entries — see Make readFileSync, writeFileSync and appendFileSync return a Result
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
        status: done
      - id: ap-callers
        content: List every nish:async and std/net await that receives the error and confirm each returns it through its existing error route — see Fail the waiting I/O with an error when the nish:async poller fails
        status: done
      - id: ap-tests-docs
        content: Add a check that provokes each failure and reads exit status and stdout, and update docs/security/async.md and the async guide page — see Fail the waiting I/O with an error when the nish:async poller fails
        status: done
  - id: map-seed-startup
    title: Fail closed and record a Map startup seed failure
    goal: A getentropy failure while seeding the Map hash key before main still exits before main, with its own panic kind, and is recorded as failing closed in docs/security/runtime.md and docs/LANGUAGE.md with the check that provokes it; the Map and Set APIs do not change
    after: [async-poller-result]
    verification: node tests/run.js map && node tests/run.js panics && node tests/run.js std-panics && WASI_SYSROOT=/usr node tests/run.js wasi && node tests/run.js performance && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check && node scripts/security-scope.mjs && node tests/self/goldens.js && NISH=build/nish bash docs/cookbook/regen.sh --check && node tests/nish-cmp.js
    issue: 2594
    todos:
      - id: ms-decided
        content: Keep the exit before main under the seed-failure panic kind from stage exit-sites-visible, with its message — see Fail closed and record a Map startup seed failure
        status: pending
      - id: ms-tests-docs
        content: Add a check that refuses getentropy before main and reads the exit status, and record the behaviour in docs/security/runtime.md and docs/LANGUAGE.md — see Fail closed and record a Map startup seed failure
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
  - id: drop-readfile-ornull
    title: Remove readFileSyncOrNull
    goal: readFileSyncOrNull is gone from src/checker/builtins.ts, the runtime, runtime/nish.d.ts (global and nish:fs) and every caller in src, std, tests, bench, examples, web and docs; every caller uses the Result-shaped readFileSync, and the seed still builds src/
    after: [std-kept-sweep]
    verification: bash scripts/bootstrap.sh && node tests/run.js os_ && node tests/run.js fs && node tests/run.js panics && node tests/run.js std-panics && node tests/run.js c-symbols && node tests/run.js budget && WASI_SYSROOT=/usr node tests/run.js wasi && node tests/run.js performance && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check && node scripts/security-scope.mjs && node tests/self/goldens.js && NISH=build/nish bash docs/cookbook/regen.sh --check && node tests/nish-cmp.js && node tests/nish-cmp.js --no-sidecars && node bench/run.mjs --instructions --check
    issue: 2886
    todos:
      - id: ro-src
        content: Move the 18 src/ files that call readFileSyncOrNull to readFileSync and its Result (the 0.58.0 seed accepts it), and build src/ with the seed — see Remove readFileSyncOrNull
        status: pending
      - id: ro-remove
        content: Remove readFileSyncOrNull from src/checker/builtins.ts, the emit, runtime/node.mjs, runtime/core/host.*, web/ and runtime/nish.d.ts, and rewrite every caller in std, tests, bench, examples and docs — see Remove readFileSyncOrNull
        status: pending
      - id: ro-tests-docs
        content: Add the negative that calls the removed name, the file "exit" DECLARED entries for flipped corpus programs, and update docs/LANGUAGE.md, the guide, docs/AI.md, the cookbook and docs/reference — see Remove readFileSyncOrNull
        status: pending
  - id: file-result-forms
    title: Add Result-shaped byte, mode and exclusive-create file builtins
    goal: writeFileSync(path, bytes) and writeFileSync(path, data, mode) overloads, readBytesSync(path) and createFileSync(path, data, mode) exist on every target, each answers a Result with a positive errno, and the four old twins are @deprecated naming their replacement; src/ is untouched
    after: [drop-readfile-ornull]
    verification: bash scripts/bootstrap.sh && node tests/run.js os_ && node tests/run.js fs && node tests/run.js panics && node tests/run.js std-panics && node tests/run.js c-symbols && node tests/run.js budget && WASI_SYSROOT=/usr node tests/run.js wasi && node tests/run.js performance && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check && node scripts/security-scope.mjs && node tests/self/goldens.js && NISH=build/nish bash docs/cookbook/regen.sh --check && node tests/nish-cmp.js && node tests/nish-cmp.js --no-sidecars && node bench/run.mjs --instructions --check
    issue: 2887
    todos:
      - id: rf-check
        content: "Type the overloads and the two new names in src/checker/builtins.ts: writeFileSync dispatches on arity and on a string or readonly u8[] second argument; readBytesSync answers Result<u8[], i32>; createFileSync answers Result<void, i32> with Err(17) for an existing path — see Add Result-shaped byte, mode and exclusive-create file builtins"
        status: pending
      - id: rf-emit
        content: Lower each native, wasm32 and --emit-ts from the twins' runtime entry points into allocateResult; the mode is set before the first byte as writeFileSyncMode does, and readBytesSync never decodes UTF-8 under Node — see Add Result-shaped byte, mode and exclusive-create file builtins
        status: pending
      - id: rf-tests
        content: Add a round trip per form with expected stdout, an Err check per form read by exit status and stdout (missing path, unwritable path, existing path for createFileSync), a byte round trip under --emit-ts with bytes 0x00 and 0x80-0xff, a mode check by stat, and a discarded-result negative — see Add Result-shaped byte, mode and exclusive-create file builtins
        status: pending
      - id: rf-docs
        content: Declare the forms in runtime/nish.d.ts (global and nish:fs) with @param and @returns, mark the four twins @deprecated naming their replacement, and update docs/LANGUAGE.md, the guide, docs/AI.md, the cookbook and docs/reference — see Add Result-shaped byte, mode and exclusive-create file builtins
        status: pending
  - id: path-bridges
    title: Add Result-shaped bridges for the path file builtins
    goal: renameSyncResult, unlinkSyncResult, mkdirSyncResult, mkdirSyncModeResult, readdirSyncResult and realpathSyncResult exist on every target, each answers a Result with a positive errno, and each is @deprecated as a bridge to the real name; src/ is untouched
    after: [file-result-forms]
    verification: bash scripts/bootstrap.sh && node tests/run.js os_ && node tests/run.js fs && node tests/run.js panics && node tests/run.js std-panics && node tests/run.js c-symbols && node tests/run.js budget && WASI_SYSROOT=/usr node tests/run.js wasi && node tests/run.js performance && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check && node scripts/security-scope.mjs && node tests/self/goldens.js && NISH=build/nish bash docs/cookbook/regen.sh --check && node tests/nish-cmp.js && node tests/nish-cmp.js --no-sidecars && node bench/run.mjs --instructions --check
    issue: 2888
    todos:
      - id: pb-check-emit
        content: "Add the six bridges to src/checker/builtins.ts and lower them native, wasm32 and --emit-ts from the existing runtime entry points: Result<void, i32> for rename, unlink, mkdir and mkdirMode (mkdir is Ok when the directory exists after the call, as mkdirSync answers true today), Result<string[], i32> for readdir and Result<string, i32> for realpath — see Add Result-shaped bridges for the path file builtins"
        status: pending
      - id: pb-errno
        content: Carry the errno for readdirSync and realpathSync, which answer null today and lose it, through the runtime on every target — see Add Result-shaped bridges for the path file builtins
        status: pending
      - id: pb-tests-docs
        content: Add a round trip and an Err check per bridge read by exit status and stdout, a discarded-result negative, and the runtime/nish.d.ts (global and nish:fs), docs/LANGUAGE.md, guide, docs/AI.md and docs/reference entries — see Add Result-shaped bridges for the path file builtins
        status: pending
  - id: fd-bridges
    title: Add Result-shaped bridges for the descriptor and stat file builtins
    goal: fileOpenResult, fileReadAtResult, fileSizeResult, fileCloseResult, lstatOwnerModeSyncResult and statMtimeSyncResult exist on every target, each answers a Result with a positive errno, and each is @deprecated as a bridge to the real name; src/ is untouched
    after: [path-bridges]
    verification: bash scripts/bootstrap.sh && node tests/run.js os_ && node tests/run.js fs && node tests/run.js panics && node tests/run.js std-panics && node tests/run.js c-symbols && node tests/run.js budget && WASI_SYSROOT=/usr node tests/run.js wasi && node tests/run.js performance && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check && node scripts/security-scope.mjs && node tests/self/goldens.js && NISH=build/nish bash docs/cookbook/regen.sh --check && node tests/nish-cmp.js && node tests/nish-cmp.js --no-sidecars && node bench/run.mjs --instructions --check
    issue: 2889
    todos:
      - id: fd-check-emit
        content: "Add the six bridges to src/checker/builtins.ts and lower them native, wasm32 and --emit-ts: Result<i32, i32> for fileOpen and fileReadAt, Result<i64, i32> for fileSize and lstatOwnerModeSync, Result<void, i32> for fileClose, Result<f64, i32> for statMtimeSync — see Add Result-shaped bridges for the descriptor and stat file builtins"
        status: pending
      - id: fd-errno
        content: Carry the errno for lstatOwnerModeSync (-1 today) and statMtimeSync (NaN today) through the runtime on every target — see Add Result-shaped bridges for the descriptor and stat file builtins
        status: pending
      - id: fd-tests-docs
        content: Add a round trip and an Err check per bridge read by exit status and stdout, a discarded-result negative, and the runtime/nish.d.ts (global and nish:fs), docs/LANGUAGE.md, guide, docs/AI.md and docs/reference entries — see Add Result-shaped bridges for the descriptor and stat file builtins
        status: pending
  - id: remove-file-twins
    title: Move src to the Result file forms and remove the four twins
    goal: src/ calls readBytesSync, createFileSync and the two writeFileSync overloads instead of the four twins; readFileBytesSync, writeFileBytesSync, writeFileSyncMode and createFileExclusiveSync are removed from src/checker/builtins.ts, the runtime and runtime/nish.d.ts; every caller outside src/ is moved; and a program that calls a twin is refused by name
    after: [fd-bridges]
    verification: bash scripts/bootstrap.sh && node tests/run.js os_ && node tests/run.js fs && node tests/run.js panics && node tests/run.js std-panics && node tests/run.js c-symbols && node tests/run.js budget && WASI_SYSROOT=/usr node tests/run.js wasi && node tests/run.js performance && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check && node scripts/security-scope.mjs && node tests/self/goldens.js && NISH=build/nish bash docs/cookbook/regen.sh --check && node tests/nish-cmp.js && node tests/nish-cmp.js --no-sidecars && node bench/run.mjs --instructions --check
    issue: 2604
    todos:
      - id: rt-seed
        content: Run bash scripts/fetch-seed.sh --force and confirm the seed accepts readBytesSync, createFileSync and the two writeFileSync overloads; stop if it does not — see Move src to the Result file forms and remove the four twins
        status: pending
      - id: rt-src
        content: Move every src/ call of the four twins to its Result form and build src/ with the seed — see Move src to the Result file forms and remove the four twins
        status: pending
      - id: rt-remove
        content: Remove the four twins from src/checker/builtins.ts, the runtime and runtime/nish.d.ts, and move every caller in std, examples, bench, tests, web and docs — see Move src to the Result file forms and remove the four twins
        status: pending
      - id: rt-docs
        content: Add a negative per removed twin, the file "exit" and IR DECLARED entries, and update runtime/nish.d.ts, docs/LANGUAGE.md, the guide, docs/AI.md, the cookbook and docs/reference — see Move src to the Result file forms and remove the four twins
        status: pending
  - id: flip-real-names
    title: Move src to the file bridges and flip the twelve real names to Result
    goal: src/ calls the twelve <name>Result bridges instead of the real names; renameSync, unlinkSync, mkdirSync, mkdirSyncMode, readdirSync, realpathSync, fileOpen, fileReadAt, fileSize, fileClose, lstatOwnerModeSync and statMtimeSync return their bridge's Result shape; every caller outside src/ is moved; and a dropped answer is refused
    after: [remove-file-twins]
    verification: bash scripts/bootstrap.sh && node tests/run.js os_ && node tests/run.js fs && node tests/run.js panics && node tests/run.js std-panics && node tests/run.js c-symbols && node tests/run.js budget && WASI_SYSROOT=/usr node tests/run.js wasi && node tests/run.js performance && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check && node scripts/security-scope.mjs && node tests/self/goldens.js && NISH=build/nish bash docs/cookbook/regen.sh --check && node tests/nish-cmp.js && node tests/nish-cmp.js --no-sidecars && node bench/run.mjs --instructions --check
    issue: 2981
    todos:
      - id: fr-src
        content: Move every src/ call of the twelve real names to its bridge and build src/ with the seed — see Move src to the file bridges and flip the twelve real names to Result
        status: pending
      - id: fr-flip
        content: Retype the twelve real names to their bridge's Result shape in src/checker/builtins.ts, the runtime, runtime/nish.mjs and runtime/nish.d.ts, and move every caller in std, examples, bench, tests, web and docs — see Move src to the file bridges and flip the twelve real names to Result
        status: pending
      - id: fr-docs
        content: Move the round trips to the flipped names, add a dropped-answer negative per flipped name, the file "exit" and IR DECLARED entries, and update runtime/nish.d.ts, docs/LANGUAGE.md, the guide, docs/AI.md, the cookbook and docs/reference — see Move src to the file bridges and flip the twelve real names to Result
        status: pending
  - id: drop-fs-bridges
    title: Move src back to the real file builtin names and remove the bridges
    goal: Once a release that ships stage flip-real-names is the seed, src/ calls the twelve real names, the twelve <name>Result bridges are removed from src/checker/builtins.ts, the runtime and runtime/nish.d.ts, and no file calls one
    after: [flip-real-names]
    labels: [deferred]
    verification: bash scripts/bootstrap.sh && node tests/run.js os_ && node tests/run.js fs && node tests/run.js panics && node tests/run.js std-panics && node tests/run.js c-symbols && node tests/run.js budget && WASI_SYSROOT=/usr node tests/run.js wasi && node tests/run.js performance && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check && node scripts/security-scope.mjs && node tests/self/goldens.js && NISH=build/nish bash docs/cookbook/regen.sh --check && node tests/nish-cmp.js && node tests/nish-cmp.js --no-sidecars && node bench/run.mjs --instructions --check
    issue: 2890
    todos:
      - id: db-seed
        content: Run bash scripts/fetch-seed.sh --force and confirm the seed types the twelve real names as Result; stop if it does not — see Move src back to the real file builtin names and remove the bridges
        status: done
      - id: db-src
        content: Move every src/ bridge call back to the real name, build src/ with the seed, then remove the bridges and every remaining caller — see Move src back to the real file builtin names and remove the bridges
        status: done
      - id: db-docs
        content: Add the negative that calls a removed bridge, the DECLARED entries, and update runtime/nish.d.ts, docs/LANGUAGE.md, the guide, docs/AI.md and docs/reference — see Move src back to the real file builtin names and remove the bridges
        status: done
---

## Context

The owner decided on #2549 (comment 7287568086): _"lets get rid of tryGetRandomValues and ensure getRandomValues and anything else that can error returns a result"_. `crypto.getRandomValues` and `crypto.tryGetRandomValues` are covered by the entropy-result plan, built by the `/feature` run tracked in #2559, under #2528. This plan covers **everything else** that can fail by exiting or panicking. It takes over the list entropy-result's "Out of scope" said to "file as one follow-up issue at close-out".

**Prerequisite for every stage: #2559's `builtin-result` stage has merged.** That stage brings the first builtin that returns a `Result` (`src/checker/builtins.ts` typing, the emit through `allocateResult`, the `--emit-ts` path through `runtime/core/result.mjs`, and must-use on a builtin call), and it removes `PANIC_IO_EXIT`'s entropy sites from `src/analysis/panics.ts`. Every stage here builds on that machinery and edits the same files, so none starts before it.

### Inventory

A sweep of `runtime/nish.d.ts`, `src/analysis/panics.ts`, `runtime/*.c` and `tests/std-panics.json` found these routes:

| API                                                            | Failure today                                                                                                                                                          | Where it lands                             |
| -------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------ |
| `crypto.getRandomValues`, `crypto.tryGetRandomValues`          | `nish_entropy_fail` (`runtime/runtime-host.c`), `io-exit`                                                                                                              | #2559 (entropy-result)                     |
| `readFileSync`, `writeFileSync`, `appendFileSync`              | `nish_io_fail` (`runtime/runtime-os.c`), `io-exit`; `docs/reference/language/semantics-decisions/panic-sites.md` calls it by design                                                | stage `file-builtins-result`               |
| `scopeWithStack` scopes                                        | `nish_stack_fail` (`runtime/runtime-parallel.c`, `nish_jobs_run_sized`) on `pthread_attr_init`, `pthread_attr_setstacksize` or `pthread_create` failure; no panic kind | stage `thread-start-result`                |
| `nish:async` I/O waits                                         | `nish_async_die(NISH_ASYNC_POLLER)` and `(NISH_ASYNC_WAIT)` (`runtime/runtime-async.c`); no panic kind                                                                 | stage `async-poller-result`                |
| `Map` / `Set` hash seed                                        | `getentropy` failure before `main` calls `nish_panic` (`seedHashKey`, `src/features/collections/emit.ts`); no caller exists to answer                                                   | stage `map-seed-startup` (decided: fail closed) |
| std explicit panics in `explicit.toFix` (7) and the 205 `kept` | `tests/std-panics.json`                                                                                                                                                | stage `std-kept-sweep`                     |

The thread, async and Map-seed exits have no `src/analysis/panics.ts` kind today, so `--emit-panics` cannot see them and no ratchet counts them. Stage `exit-sites-visible` fixes that first, so each later stage removes counted sites and a missed site fails `node tests/run.js std-panics` (CLAUDE.md: "A sweep of every site lands with a check that fails on a missed one").

## Approach

- **The shape is `Result<T, i32>` with a positive errno**, as entropy-result decided. A repo-wide error type is the owner's separate plan; when it lands it may replace the `i32`.
- **Visible first, then one route per stage.** Stage 1 adds the kinds and the sites. Each later stage takes its kind's count to zero and removes the kind or leaves it with an empty count.
- **The stages run in sequence.** They all edit `src/analysis/panics.ts`, `tests/run.js` and `tests/std-panics.json`, and they all regenerate the goldens. A worker may start a stage early, but the merge order is fixed.
- **The rolling freeze.** `src/` may not use a builtin shape the seed does not have. `src/` calls `writeFileSync` and `appendFileSync` directly, so stage `file-builtins-result` first moves those calls to answering twins that both compilers accept. `src/` never calls `scopeWithStack`, `nish:async` or the entropy builtins.
- **No weaker fallback.** A failure never becomes a silent default: no smaller stack, no busy-wait poller, no time-seeded hash key.
- **Each stage ships what its change touches**: the panic kind, the guide page, `runtime/nish.d.ts`, `docs/LANGUAGE.md`, the security record with the check that provokes the new error path, the cookbook, `docs/reference/` and the `tests/nish-cmp.js` `DECLARED` entries, as CLAUDE.md's definition of done asks.

## Make every runtime exit on an environment failure a counted panic site

Owns: `src/analysis/panics.ts`, `src/analysis/attributes.ts`, `src/features/collections/emit.ts`, `src/codegen/builtins.ts`, `src/features/parallel/parallel.ts`, `src/emit-parallel*.ts`, `src/emit-async*.ts`, `src/diagnostics/codes.ts`, `tests/link/**`, `tests/run.js`, `tests/std-panics.json`, `tests/self/goldens/checked/**`, `tests/nish-cmp.js`, `docs/LANGUAGE.md`, `docs/reference/**`, `docs/reference/diagnostics/**`

- Add one kind each for the thread stack failure, the async poller create, the async wait, and the Map seed. Each gets an advice line in the `--deny-panics` report that names the route the later stage builds.
- Record a site where a program reaches each exit: a `scopeWithStack` scope's join, an `await` that registers an fd with the poller, the scheduler's wait loop, and the first `Map` or `Set` whose hash key is seeded. The site sits at the call in the user's or std's code, as the `io-exit` sites do for the file builtins.
- One `tests/link` case per kind, with its `expected.panics`, and a `--deny-panics` negative per kind.
- Regenerate `tests/std-panics.json`. Its new counts are the targets the later stages take to zero.
- No runtime behaviour changes in this stage.

## Make readFileSync, writeFileSync and appendFileSync return a Result

Owns: `runtime/**`, `src/**`, `std/**`, `examples/**`, `bench/**`, `tests/**`, `docs/**`, `scalar.config.json`, `web/wasi.mjs`

- **Pre-flight, first:** `bash scripts/fetch-seed.sh --force`. Move every `src/` call of `writeFileSync` and `appendFileSync` (about 20 in `src/compile.ts`, `src/tools/c-import/c-import.ts` and `src/capabilities/report.ts`) to an answering twin that the seed and the new compiler both accept (`writeFileSyncMode` or `writeFileBytesSync`), and handle the answer. Then build `src/` with the seed against the flipped std, as the `bootstrap` job does.
- **Checker and emit:** `readFileSync(path)` returns `Result<string, i32>`, and `writeFileSync` and `appendFileSync` return `Result<void, i32>`. The runtime answers 0 or a positive errno, and the emit branches on it into `allocateResult`. A bare call statement is refused by must-use. `--emit-ts` wraps Node's call in `runtime/core/result.mjs`, which departs from Node's own shape; say so in `docs/LANGUAGE.md` and `docs/AI.md`.
- **Callers:** about 115 files in `tests/`, `bench/`, `examples/` and `docs/` call the three builtins. Rewrite them mechanically, using `.orReturn()` or an explicit `isErr()` where the test reads the failure.
- **Tests:** a round trip per builtin with expected stdout, a check that reads a missing path and an unwritable path and gets `Err(2)` and `Err(13)` with exit 0, a discarded-result negative, the `file: "exit"` and IR `DECLARED` entries in `tests/nish-cmp.js`, and the runtime budget and `docs/wp7-runtime.md` row if `.text` moves.
- **Docs:** `runtime/nish.d.ts` (with the four twins marked `@deprecated`, per the decision below), `docs/LANGUAGE.md`, `docs/reference/language/semantics-decisions/panic-sites.md` (the "by design" paragraph), the guide's file pages, `docs/AI.md`, the cookbook and `docs/reference/`.

### Decided: deprecate, then remove

The owner decided on #2591: the answering twins `readFileSyncOrNull`, `readFileBytesSync`, `writeFileBytesSync` and `writeFileSyncMode` stay in this stage, marked deprecated in `runtime/nish.d.ts` (a `@deprecated` tag naming the Result-shaped builtin to use instead). `src/` keeps calling them, because the seed does not yet know the Result shape. Stage `remove-file-twins` removes them once a release that ships the Result shape is the seed.

### Decided again: Result forms, not removal (#2604, #2589, 2026-12-07)

The owner revisited this decision on #2604 and #2589. Only `readFileSyncOrNull` is removed outright. The byte read, byte write, mode write and exclusive create keep their abilities: a string cannot carry bytes under `--emit-ts`, and no `chmodSync` exists to narrow a mode after the write. They get Result-shaped forms instead:

- `writeFileSync(path, bytes)`: an overload that replaces `writeFileBytesSync`.
- `writeFileSync(path, data, mode)`: an overload that replaces `writeFileSyncMode`.
- `readBytesSync(path): Result<u8[], i32>`: replaces `readFileBytesSync`.
- `createFileSync(path, data, mode): Result<void, i32>`: replaces `createFileExclusiveSync`.

Every other file builtin that can fail moves to a Result shape too. They are `renameSync`, `unlinkSync`, `mkdirSync`, `mkdirSyncMode`, `readdirSync`, `realpathSync`, `fileOpen`, `fileReadAt`, `fileSize`, `fileClose`, `lstatOwnerModeSync` and `statMtimeSync`.

`src/` calls them all, so the rolling freeze sets the order:

| Release | What changes |
| --- | --- |
| N | Adds a deprecated `<name>Result` bridge for each one. |
| N+1 | `src/` moves to the bridges, the twins go, and the real names flip. |
| N+2 | `src/` moves back to the real names, and the bridges go. |

The final API keeps Node's names as globals, and `nish:fs` exports the same.

## Remove readFileSyncOrNull

Owns: `src/**`, `runtime/**`, `std/**`, `examples/**`, `bench/**`, `tests/**`, `web/**`, `docs/**`, `scalar.config.json`, `changelog/**`

- **Pre-flight, first:** run `bash scripts/fetch-seed.sh --force`, then confirm `build/seed/bin/nish run` accepts a `readFileSync(p).isErr()` program. The 0.58.0 seed does.
- **`src/` first:** move every `src/` call to `readFileSync` (18 files, 36 calls). A caller that tested `!== null` now tests `isOk()`, or unwraps with `unwrapOr` where a missing file has a default. Build `src/` with the seed (`bash scripts/bootstrap.sh`) before anything else.
- **Remove:** take the name out of these places:
  - `src/checker/builtins.ts`, with its arm in the emit;
  - `runtime/node.mjs`, `runtime/core/host.mjs` and `runtime/core/host.d.ts`;
  - `web/`;
  - `runtime/nish.d.ts`, both the global and the `nish:fs` export.
- **Callers:** rewrite every one in `std/`, `tests/`, `bench/`, `examples/` and the docs (about 100 files). A corpus program that called it is now refused, so add a `file: "exit"` `DECLARED` entry to `tests/nish-cmp.js` for each.
- **Tests:** add a `tests/link` negative that calls `readFileSyncOrNull` and reads the unknown-name diagnostic.
- **Docs:** grep `docs/wp*.md`, `docs/MASTER_PLAN.md`, `.claude/` and `tests/**` comments for the name. `changelog/` entries are history: leave them alone.

## Add Result-shaped byte, mode and exclusive-create file builtins

Owns: `src/**`, `runtime/**`, `std/**`, `examples/**`, `bench/**`, `tests/**`, `web/**`, `docs/**`, `scalar.config.json`, `changelog/**`

- **Checker:** `writeFileSync` takes 2 or 3 arguments.
  - With 2, the second is a `string` or a `readonly u8[]`, checked as `writeFileBytesSync` checks its buffer.
  - With 3, it is `(string, string, i32)`.
  - Every shape answers `Result<void, i32>`.

  `readBytesSync(path)` answers `Result<u8[], i32>`. `createFileSync(path, data, mode)` answers `Result<void, i32>`, and `Err(17)` when the path exists. The language has no optional parameters, so the arity dispatch lives in the checker. `runtime/nish.d.ts` declares each shape as its own overload.
- **Emit:** reuse the twins' runtime entry points (runtime-os.c, `runtime/node.mjs`, `runtime/core/host.mjs`, wasm32). Each already answers 0 or a negative errno, and the emit branches on that into `allocateResult`, as `writeFileSync` does since #2591.
  - The mode overload creates the file with the mode and `fchmod`s it before the first byte, as `writeFileSyncMode` does.
  - Under Node, `readBytesSync` reads a Buffer and never decodes it as UTF-8.
- **Freestanding wasm:** a builtin the twins refuse there is refused for its new form too.
- **Deprecate:** the four twins get `@deprecated`, naming their replacement. `src/` keeps calling them until stage `remove-file-twins`.
- **Tests:** a round trip per form with expected stdout, and an `Err` check per form read by exit status and stdout.
  - The `Err` cases are a missing directory (`Err(2)`), an unwritable path (`Err(13)`) and, for `createFileSync`, an existing path (`Err(17)`).
  - Add a `--emit-ts` byte round trip with 0x00 and 0x80–0xff, a `stat` of the mode overload's file reading 0600, and a discarded-result negative.
  - Show the exact LLVM IR for each new test snippet in the PR.

## Add Result-shaped bridges for the path file builtins

Owns: `src/**`, `runtime/**`, `std/**`, `examples/**`, `bench/**`, `tests/**`, `web/**`, `docs/**`, `scalar.config.json`, `changelog/**`

- **Bridges:**

  | Bridge | Answers |
  | --- | --- |
  | `renameSyncResult(from, to)` | `Result<void, i32>` |
  | `unlinkSyncResult(path)` | `Result<void, i32>` |
  | `mkdirSyncResult(path)` | `Result<void, i32>` |
  | `mkdirSyncModeResult(path, mode)` | `Result<void, i32>` |
  | `readdirSyncResult(path)` | `Result<string[], i32>` |
  | `realpathSyncResult(path)` | `Result<string, i32>` |

  Each one's `Ok` means what the real name's success means today. `mkdirSyncResult` is `Ok` when a directory exists at the path after the call. Each is `@deprecated` with the text "bridge for the rolling freeze; use `<name>` once it returns a Result".
- **Errno:** `readdirSync` and `realpathSync` answer `null` today and drop the errno. Carry it through the runtime on every target. The real names keep answering `null` until stage `remove-file-twins`.
- **Tests:** a round trip and an `Err` check per bridge, read by exit status and stdout, and a discarded-result negative.

## Add Result-shaped bridges for the descriptor and stat file builtins

Owns: `src/**`, `runtime/**`, `std/**`, `examples/**`, `bench/**`, `tests/**`, `web/**`, `docs/**`, `scalar.config.json`, `changelog/**`

- **Bridges:**

  | Bridge | Answers |
  | --- | --- |
  | `fileOpenResult(path)` | `Result<i32, i32>`, the descriptor |
  | `fileReadAtResult(fd, buf, off, len, pos)` | `Result<i32, i32>`, the count read |
  | `fileSizeResult(fd)` | `Result<i64, i32>` |
  | `fileCloseResult(fd)` | `Result<void, i32>` |
  | `lstatOwnerModeSyncResult(path)` | `Result<i64, i32>` |
  | `statMtimeSyncResult(path)` | `Result<f64, i32>` |

  Each is `@deprecated` as a bridge, as in the stage above.
- **Errno:** `lstatOwnerModeSync` answers -1 today and `statMtimeSync` answers NaN, so both drop the errno. Carry it through the runtime on every target.
- **Tests:** a round trip and an `Err` check per bridge (a closed descriptor gives `Err(9)`), and a discarded-result negative.
- **Out of this stage:** a handle class for the descriptor (`CLAUDE.md` → "A `std/` resource"). These stay builtins on a raw `i32`.

## Move src to the Result file forms and remove the four twins

Owns: `src/**`, `runtime/**`, `std/**`, `examples/**`, `bench/**`, `tests/**`, `web/**`, `docs/**`, `scalar.config.json`, `changelog/**`

The owner split the plan's single N+1 stage in two on 2026-12-11, as its text allowed, with the twins first. This stage and `flip-real-names` ship in the same release, so `drop-fs-bridges` waits on that release.

- **Gate:** a release that ships stages `file-result-forms`, `path-bridges` and `fd-bridges` is the seed (0.62.0 ships all three; 0.63.0 is the latest). The first step is `bash scripts/fetch-seed.sh --force`, then a check that the seed accepts the four forms. If it does not, the stage stops.
- **`src/` first:** move each twin call to its Result form (`readFileBytesSync` → `readBytesSync`, `writeFileBytesSync` → `writeFileSync(path, bytes)`, `writeFileSyncMode` → `writeFileSync(path, data, mode)`, `createFileExclusiveSync` → `createFileSync`), and build `src/` with the seed.
- **Remove:** drop the four twins from `src/checker/builtins.ts`, `runtime/nish.mjs`, the runtime entry points nothing else calls, and `runtime/nish.d.ts`. Move every caller in `std/`, `examples/`, `bench/`, `tests/`, `web/` and the docs. A corpus program that calls a twin is now refused, so add `file: "exit"` `DECLARED` entries to `tests/nish-cmp.js` for each one it flips.
- **Tests:** a negative per removed twin that reads the diagnostic naming its replacement, and the twins' existing round trips moved to the forms.

## Move src to the file bridges and flip the twelve real names to Result

Owns: `src/**`, `runtime/**`, `std/**`, `examples/**`, `bench/**`, `tests/**`, `web/**`, `docs/**`, `scalar.config.json`, `changelog/**`

- **`src/` first:** move each call of the twelve real names to its `<name>Result` bridge, and build `src/` with the seed. `src/` keeps calling the bridges until `drop-fs-bridges`.
- **Flip:** retype `renameSync`, `unlinkSync`, `mkdirSync`, `mkdirSyncMode`, `readdirSync`, `realpathSync`, `fileOpen`, `fileReadAt`, `fileSize`, `fileClose`, `lstatOwnerModeSync` and `statMtimeSync` to their bridge's Result shape, in `src/checker/builtins.ts`, the runtime, `runtime/nish.mjs` and `runtime/nish.d.ts`. The real name and its bridge answer the same way: `readdirSync`, `realpathSync`, `lstatOwnerModeSync` and `statMtimeSync` stop dropping the errno. Rewrite every caller outside `src/`. This is the largest sweep in the plan: `mkdirSync` has about 40 Nish files and `realpathSync` about 37. A dropped answer is now refused, so add `file: "exit"` `DECLARED` entries for each corpus program it flips.
- **Tests:** the bridges' round trips run on the real names too, and a negative per flipped name whose answer is dropped.

## Move src back to the real file builtin names and remove the bridges

Owns: `src/**`, `runtime/**`, `std/**`, `examples/**`, `bench/**`, `tests/**`, `web/**`, `docs/**`, `scalar.config.json`, `changelog/**`

- **Gate:** `deferred` until a release that ships stage `flip-real-names` is the seed.
- Move `src/` back from the bridges to the real names and build it with the seed. Then remove the twelve bridges and every remaining caller.
- **Tests:** a negative that calls a removed bridge.

## Report a sized thread scope that cannot start its threads as a Result

Owns: `runtime/runtime-parallel.c`, `runtime/nish.h`, `runtime/nish.mjs`, `runtime/core/**`, `std/threads.ts`, `src/features/parallel/parallel.ts`, `src/emit-parallel*.ts`, `src/analysis/panics.ts`, `src/checker/builtins.ts`, `tests/**`, `docs/LANGUAGE.md`, `docs/guide/**/threads.md`, `docs/security/runtime.md`, `docs/security/README.md`, `docs/wp7-runtime.md`, `docs/reference/**`, `docs/IR_COOKBOOK.md`, `docs/cookbook/**`

- `nish_jobs_run_sized` returns 0 or the errno instead of calling `nish_stack_fail`. On a failure it joins the threads that did start and runs none of the jobs that did not.
- A `scopeWithStack` scope gets an explicit `join(): Result<void, i32>`, and the checker requires it before the scope ends, so no implicit join is left that could only exit. The stage shows the IR. If the explicit join cannot be required soundly, the PR says why and proposes the alternative before building it.
- The `bytes < MIN_STACK` panic in `std/threads.ts` stays: it checks the caller's own argument, which the contract rule admits.
- Tests: a check that makes `pthread_create` fail (an `RLIMIT_NPROC` or `RLIMIT_AS` limit in a built helper) and reads the `Err` and exit 0, and a negative for a sized scope with no join. Move the runtime budget if `.text` grows.

## Fail the waiting I/O with an error when the nish:async poller fails

Owns: `runtime/runtime-async.c`, `runtime/nish.h`, `std/async*.ts`, `std/net/**` (only where an await's error route needs a change), `src/analysis/panics.ts`, `tests/**`, `docs/security/async.md`, `docs/security/README.md`, `docs/guide/**/async*.md`, `docs/LANGUAGE.md`, `docs/wp7-runtime.md`, `docs/reference/**`

- If the poller cannot be created, the waiting slot fires at once with the errno, as the `fd < 0` path fires it with 0 today, and the next wait tries to create the poller again.
- If `epoll_wait` or `kevent` fails with anything but `EINTR`, every pending slot fires with the errno, and the scheduler goes on.
- `NISH_ASYNC_OOM` and `NISH_ASYNC_TOO_MANY` stay: out-of-memory and table limits are policy.
- List every await in `nish:async` and `std/net` that receives the errno, and confirm that each returns it through its existing error route (a failed read, write, accept or connect). Put the list in the PR body and in `docs/security/async.md`.
- Tests: a check per failure that runs a built helper under a seccomp filter refusing `epoll_create1` or `epoll_wait` (skipped where the kernel takes no filter) and reads the exit status and the program's own stdout.

## Fail closed and record a Map startup seed failure

Owns: `src/features/collections/emit.ts`, `src/analysis/panics.ts`, `tests/**`, `docs/LANGUAGE.md`, `docs/guide/**/maps-and-sets.md`, `docs/security/runtime.md`, `docs/security/README.md`, `docs/reference/**`, `docs/IR_COOKBOOK.md`, `docs/cookbook/**`

The hash key for `Map` and `Set` is filled by a constructor that runs before `main` (`seedHashKey`). When `getentropy` fails there, no program code is running yet, so there is no caller to hand a `Result` to. There is no time-seeded fallback, by entropy-result's rule.

### Decided: fail closed at startup

The owner decided on #2594: a seed failure keeps exiting before `main`. It gets its own panic kind (from stage `exit-sites-visible`), and `docs/security/runtime.md` records it as failing closed: a program whose hash key cannot be secret does not start. A check refuses `getentropy` before `main` and reads exit status 1 and the message. There is no lazy seeding, and the `Map` and `Set` APIs do not change.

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
7. A `getentropy` failure before `main` exits with status 1 and the seed-failure panic kind's message, and `docs/security/runtime.md` records it as failing closed, citing the check that provokes it.
8. `tests/std-panics.json` has `explicit.toFix` 0, and every remaining `kept` entry checks the caller's own argument.
9. `runtime/nish.d.ts`, `docs/LANGUAGE.md`, the guide, `docs/AI.md` and the cookbook describe the Result shapes and no longer say these builtins exit.
10. The `bootstrap` job is green: the seed still builds `src/`.
11. No file calls `readFileSyncOrNull`, and `runtime/nish.d.ts` does not declare it. A program that calls it is refused by name.
12. `writeFileSync(p, bytes)`, `writeFileSync(p, s, mode)`, `readBytesSync(p)` and `createFileSync(p, s, mode)` each round-trip with expected stdout, natively and under `--emit-ts`. Each answers `Err` with the positive errno for a missing directory, and `createFileSync` answers `Err(17)` for an existing path. A file written by the mode overload reads mode 0600 by `stat`. Bytes 0x00 and 0x80–0xff survive `readBytesSync` under `--emit-ts`.
13. Each of the twelve `<name>Result` bridges answers `Ok` for the real name's success and `Err` with the positive errno for its failure. This includes `readdirSyncResult`, `realpathSyncResult`, `lstatOwnerModeSyncResult` and `statMtimeSyncResult`, whose real names drop the errno today. A dropped answer is refused.
14. No file calls `readFileBytesSync`, `writeFileBytesSync`, `writeFileSyncMode` or `createFileExclusiveSync`, and `runtime/nish.d.ts` does not declare them. A program that calls one is refused by name.
15. The twelve real names answer exactly as their `<name>Result` bridges do, natively and under `--emit-ts`: `Ok` on success, `Err` with the positive errno on failure, and a dropped answer is refused. `src/` calls only the bridges, and the seed builds it.
16. Deferred (stage `drop-fs-bridges`, after a release that ships `flip-real-names`): no file calls a bridge, and the bridges are removed.
