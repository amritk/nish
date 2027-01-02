## Summary

Fixes #2895.

A string, array or object taken out of a `Result` could be released while the program still held it, and then read as whatever was allocated next. No panic and no diagnostic: the program printed the wrong text. An ordinary loop that reads a file each pass and keeps `r.value` in a local declared outside it was enough.

This PR keeps the payload as long as something holds it. It also makes a function that cannot hand memory to its caller give back everything it allocated when it returns, so that the fix does not make correct programs grow.

### What was wrong

A `Result` and the value it carries are two allocations. `src/analysis/escape.ts` asked only where the `Result` went, in three places:

1. **Across a call.** A function that hands back the payload of a `Result` parameter was taken to keep nothing of that argument, so its caller released the payload on the way out. It held for `.value`, `.error`, `unwrapOr`, `expect` and `orReturn`.
2. **Inside a loop or a `using arena()` block.** A payload was taken to be older than the `Result` it came from:

```ts
let last = "";
for (let i = 0; i < 3; i++) {
  const r = readFileSync(path);
  if (r.isOk()) last = r.value; // released at the end of the pass
}
return last;
```

3. **An element of an array payload.** `return r.value[0]`, and `for (const s of r.value) { return s; }`, released the array's strings with the array.

## Changes

- **The payload has its own fact.** `PointerParamFacts.payloadFate` records whether a function keeps the payload of a `Result` parameter, answers it, or does neither. In a pass or a block, a payload is as old as its `Result`. An element lives as long as its array.
- **One rule says when nothing can survive a call** (`confines()` in `src/analysis/attributes.ts`). When no parameter, `this` or capture can hold a pointer, and the answer is a number, a boolean, an enum or nothing, whatever the function allocates is unreachable once it returns. The rule decides the function's own scope, the `using arena()` check and the payload's fate. It is false for a function that hands on `process.argv`, feeds tasks or uses a region, and in a program with root storage.
- **A function that answers a scalar and stores none of its own allocations into older memory gets a scope too**, whatever its parameters are (`settleScope`).
- **NL9019 is retired**, because no program reaches it any more. See "Safety". The number is not reused.
- The walk through holders stops at 1,000 locals in one function and then answers "kept".

### What is still kept

Two shapes keep memory on every pass of a loop, here and on `main`. They are #4686, with figures:

- an object built around the payload in a loop body, then handed to a function or a method, rebound, or filled by a field store after `new`;
- a function that takes an object, or an array, that can hold a pointer, and builds such an object itself.

Inside `using arena()` the same shapes are refused: NL2418 for an assignment to a local outside the block, NL2421 for a value stored or handed on, NL2424 for a callee that may store it. Some are correct programs. The guide page says to move the work of the pass into a function that takes numbers and strings, and that is accepted.

## Who this helps

A program that runs for a long time and reads a file or parses a message per pass: a page server that rereads its template from disk on each request, or a config loader that keeps the last readable file. The first grew by about 8 KiB a request when a helper built the reply. The second printed the wrong text.

Nothing is keyed to `using arena()`, and there is no flag: it is on by default.

## Cost

Intel(R) Xeon(R) Processor @ 2.80GHz, 4 CPUs. Median [min..max]. "Paired" is new over base in the same round, and "base twice" is a second base run over the first, so it is the noise. Base is `4439cb22d`. The benchmark programs are not in the repository. They are in `wip/cost` at commit `39856c173` of the branch `wip/result-payload-escape`, with a README: `python3 wip/cost/run.py BASE_NISH NEW_NISH OUTDIR` runs the server table, `cmd.py` the small functions and `limit.py BASE_NISH NEW_NISH DIR` the compile times.

`HttpServer` with a 4,096-byte page read from disk on each request, 8 connections, 9 rounds of 100,000 requests:

| Route | | CPU µs a request | p50 µs | p99 µs | Peak KiB |
| --- | --- | --- | --- | --- | --- |
| reply built in the handler | base | 13.18 [9.91..15.01] | 92.8 | 249.9 | 2,796 |
| | new | 12.99 [10.92..14.44] | 89.1 | 247.8 | 2,816 |
| | paired / base twice | 0.930 [0.846..1.325] / 1.066 [0.868..1.549] | | | |
| reply built by a helper | base | 21.73 [20.14..26.51] | 162.3 | 390.2 | 856,508 |
| | new | 13.27 [11.33..14.89] | 94.0 | 252.5 | 2,800 |
| | paired / base twice | 0.585 [0.495..0.690] / 0.910 [0.562..1.060] | | | |
| a helper that takes the server and sends, 7 × 20,000 | base | 19.57 [19.38..20.89] | 141.1 | 314.5 | 173,508 |
| | new | 19.79 [16.11..19.96] | 141.9 | 318.7 | 173,500 |
| | paired / base twice | 1.004 [0.823..1.013] / 0.991 [0.947..1.031] | | | |

At one connection (7 × 20,000) the first route is unchanged, paired 1.001 [0.980..1.018], and the second is 0.894 [0.877..0.949]. The third route keeps about 8 KiB a request on both sides: `HttpServer.refuse` stores an allocation in the server.

- **The price of the new scope.** A small function that builds one label per call pays about 3.5 ns of 138 ns, paired 1.024 [0.970..1.041] against 0.999 [0.952..1.036] for base twice. A function that allocates once in 65,536 calls: 1.005 [0.776..1.153] against 1.001 [0.779..1.121], which is noise.
- **The compiler on its own source**: paired 0.986 [0.935..1.040], base twice 1.003 [0.932..1.314]. Its own text grows by 4,232 bytes, 0.04% (9,660,694 to 9,664,926, `size`, this branch against `aae119ee`, both built with `bash scripts/bootstrap.sh --stages 1`).
- **A function with a chain of N holders** takes up to 45 % longer to compile: 233.7 to 331.4 ms at 990 holders, 64.7 to 85.3 ms at 500. Both sides grow quadratically, and there is no jump at the limit.
- **A chain of lists read out of `Result`s** asks once for each list whether it is older than the pass. Without that memory of its answers, each link doubled the time: 22 links took 1.4 s and now take about 30 ms, and 2,000 links take 0.1 to 0.33 s. Over 15,442 compiles the two give the same answers and the same IR. One shape is still quadratic: a list declared on every link of a chain of `const`s inside one pass clears those answers each time, 0.65 s against 0.24 s at 1,600 links and equal at 400.
- **A program that had the bug** keeps the payload it was wrongly giving back, and a loop that keeps a payload no longer rewinds after each pass.

## IR

`load` in `tests/cases/mem_result_payload_value.ts`:

```ts
const payload = (r: Result<string, i32>): string => (r.isErr() ? "" : r.value);

const load = (path: string): string => {
  const text = payload(readFileSync(path));
  return path.length === 0 ? "" : text;
};
```

Before, the release runs over the string that is about to be returned:

```llvm
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call i32 @nish_read_file(i8* %path, i8** %read.out)
  ...
  %8 = call i8* @payload(%struct.nish_result.str.i32* %3)
  ...
  call void @nish_arena_release(i64 %arena.mark)
  ret i8* %14
```

After, the mark and the release are gone and the rest is the same. The full IR of every new case is its golden `.ll`.

## Safety

- **What the release rests on.** For a function that `confines`, nothing outside it can hold a pointer, whatever its body does. For any other function with its own scope, the safety rests on the escape walk for the function's own allocations: a store the walk misses is a use after release. `tests/cases/mem_scope_store_*` holds one program for each place a value can be stored. All of them read released memory when that one test is removed from the compiler.
- **A C function that keeps a pointer.** This PR releases memory that was never released before. A `declare function` borrows a string or an array for the call, by the documented rule, and the compiler cannot see C's code. So a C function that wrongly keeps the address can go from "happened to work" to a use after release. The guide page on native functions now says so plainly: to keep it past the call, copy it.
- **Read, not run.** The `nish:gfx` lends (no GPU here) and `HostHandle` in `std/gpu` (needs a browser). The lend token is the address of a static C variable. A `HostHandle` is an index into the page's table. `nishgfx_audio_sound` does keep the address of its samples; its one caller passes a module constant, and a comment at the C function now says that a second caller must do the same.
- **Not run under ThreadSanitizer**: an async task that outlives its caller with a string in hand (`async` runs on one thread; clean under AddressSanitizer). Strings handed to thread tasks and channels were run under it, with a control program that must report, and did.
- **NL9019.** The warning was for a function that keeps an allocation on every call, answers no memory and has no scope. After `settleScope`, such a function has a scope unless an allocation escapes or it allocates nothing; both leave the warning without a line to name. A compiler built to trap at that point ran over 10,068 programs: 0 hits in `i32` and 0 in `f64`. The same trap in the base compiler hit 965 times, in 865 programs.
- **Messages.** NL9003 said that an overwritten allocation lives until the program exits. A function that keeps nothing past its call now releases it at its return, so the message says that. Three reasons `--explain-memory` could give for a function without a scope are removed, because nothing reaches them: over 7,910 files the base printed them on 494 lines, this branch on none.
- **Checks.** None removed or weakened besides NL9019. No new `nish:unsafe`, pragma, flag or unproven index.
- **The record.** CG-21 in `docs/security/codegen.md`, High, fixed, with its limits.

## Testing

Run locally on a 4-CPU Linux machine, against the 0.79.0 seed. The compiler these ran with writes the same IR for its own 219 modules as the one built from the head: the last commits change only comments in `src/`.

- **Exit 0**: `npm run check`, `npm run lint`, `npm run lint:dead`, `node docs/check-links.mjs`, and `--check` of the diagnostic codes, the reference, the cookbook, break-web and the gfx demos.
- **Sections, 0 failed**: `selfhost` 428 passed, `wasi` 236 with `WASI_SYSROOT=/usr`, `windows` 91 (Wine), `wasm-symbols` 37, `guide` 1,515, `suite-budget` 83, `section-reads` 46, `mem_result_payload` 217 with 1 skip (the `waitPid` case has no arena-scope probe), `compact_generic_view` 35.
- **`tests/nish-cmp.js`, 0 undeclared**: against 0.79.0 over 3,884 programs, and 4,018 with `--no-sidecars`; against a separate build of `main` at `aae119ee` over the same two sets. The last of these first found one undeclared file, in `tests/link/compact_generic_view`. It is declared now, and that program was compared again in both modes; the whole set was not repeated against `main`.
- **Emit-ts differential**: 1,175 of 1,277 agree, 102 are the known ones. `ct_asm_x25519` passed its 30 s limit while other jobs ran, and agrees when run alone. The fuzzer's `--emit-ts` run agrees on 200 of 200.
- **Not run locally**: shards 3 to 9 of the whole suite, and most of shard 2. Shard 1 passed 4,882 with 4 failures: three came from other jobs in the same tree and pass alone, and the `net_static` check of an unreadable file fails for the root user, here and on `main`.

- **Before and after.** `mem_result_payload_value`, `_unwrap_or`, `_expect`, `_or_return`, `_forms`, `_loop`, `_elements`, `_held`, `_shapes`, `_outlives`, `_holder_kept`, `_confined_kept`, `_captured`, `_ctor`, `_user_made` and `tests/link/mem_result_payload_modules` read released memory on base and are clean here, under AddressSanitizer. `reject_using_arena_payload`, `_callee`, `_slot`, `_argv` and `_captured` were accepted on base. The last is an arrow inside a function that stores the payload in an object it captures: it has no parameter that can hold a pointer, but what it captures can, so NL2421 counts both.
- **The proof of the rule.** About 60 programs, in both number modes on both compilers, try each way out of a function: a narrower static type, `Dyn`, a closure, a module field, `process.argv`, a region, a task, a thread, SQLite, a generic. No use after release. The shapes the language refuses each have a negative case that names the diagnostic, listed beside `confines()`, so a later change that allows one fails there.
- **Generated programs.** 65 cross five kinds of allocation with thirteen places to store them: 63 compile, all clean; 2 are refused by both compilers. Removing the escape test makes all 63 read released memory.
- **Mutation, the rule.** Each exclusion and test of `confines()` was removed in turn. Thirteen mutants fail a case. Two survive and are kept with a comment: the default arm of a switch that no input reaches, and the task exclusion, which two other facts also test.
- **Mutation, the payload's fate.** Each guard in `src/analysis/escape.ts` was removed in turn. Removing one of the unsafe ones makes a case read released memory or accepts a program that is refused here; removing one that only costs a release moves a golden. The guards that moved nothing stay, each with a comment that names what else covers it. The guard on a call to a function that `confines` was removed over every program in the corpus that reaches it, 408: 5 change, and each only loses one or two releases.
- **The fuzzer.** With seed 20261001, 131 of the 200 generated programs gain an arena scope in a function that had none, and nothing else. `tests/differential/fuzz.js` declares that with a check that allows only added scopes.
- **Memory.** `perf_kept_memory`, `perf_kept_memory_direct` and `deny_retention_released` were the cases of NL9019. They now peak at the same memory for 1,000 and 1,000,000 passes, and fail when the scope is removed.
- **The guide's conditions** were each tried against a program built to break them. Refused or still kept, as the page says: an array parameter (also of numbers, and one written in place), an object with a string in it, a string answer, a lookup through `let`, and one whose `Err` builds its text. For captures: a string, a number, a flat object and an enum release; an array and an object that holds a string are kept; assigning a captured `let`, and a captured `Result` in a stored arrow, are refused. `reject_using_arena_payload_argv_callee`, `_task` and `_region` are the third bullet.

## Overlap

#4626 (draft) edits the same two files, `src/analysis/attributes.ts` and `src/analysis/escape.ts`. Whichever lands second has to rebase and regenerate its goldens.

## Related issues

Fixes #2895. What stays open: #4686.
