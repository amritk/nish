## Summary

Fixes #2895.

A string, array or object taken out of a `Result` could be released while the program still held it, and then read as whatever was allocated next. No panic, no diagnostic: the program printed the wrong text. **The current release does this in an ordinary loop**: a loop that reads a file each pass and keeps `r.value` in a local declared outside it returns corrupted text, with no helper function and no `using arena()` involved.

### What was wrong

A `Result` and the value it carries are two allocations. `src/analysis/escape.ts` asked only where the `Result` went, in three places:

1. **Across a call.** A function that hands back the payload of a `Result` parameter was taken to keep nothing of that argument, so its caller rewound the arena over the payload on the way out. This is the issue's case. It held for `.value`, `.error`, `unwrapOr`, `expect` and `orReturn`, not only `.value`.
2. **Inside a loop or a `using arena()` block.** A payload was taken to be older than the `Result` it came from. An ordinary loop was enough, with no helper function:

```ts
let last = "";
for (let i = 0; i < 3; i++) {
  const r = readFileSync(path);
  if (r.isOk()) last = r.value; // released at the end of the pass
}
return last;
```

3. **An element of an array payload.** `return r.value[0]`, `for (const s of r.value) { return s; }`, and storing either one in an older object or local released the array's strings with the array.

## Changes

`PointerParamFacts.payloadFate` records what a function does with the payload of each `Result` parameter, apart from what it does with the `Result`: keeps it, answers it, or neither. `PassWalk.isOld` treats a payload as exactly as old as its `Result`, and an element of an array payload lives as long as the payload. The rule is about the payload, not about four method names. A nullable `Result`, an object pattern over a `Result` and an arrow that captures one are refused by the checker, so they cannot reach it.

Two proofs keep correct programs as cheap as they were:

- **A holder the callee made.** `heldFlow` follows a payload into an array or object of the callee's own, through every use of that holder, and follows what is read back out of it in the same way. One use it cannot prove makes the answer "kept".
- **An old payload in a new `Result`.** `const find = (names, i) => i < names.length ? Ok(names[i]) : Err(1)` builds a new `Result` around a string its caller already had. `PassWalk.answersOld` uses the existing fact `returnsFreshPayload` (does this function put memory of its own in the payload it answers) and requires every argument to be old too.

### What is released, and what is kept

A caller releases the payload when the analysis proves the callee does not keep it. "Kept" is the answer for everything else, never a guess the other way. Proved and released:

- a callee that only reads the payload (`.length`, a comparison, a template), with or without an arrow beside it, or that calls itself with the same parameter. For the self call, the answer is assumed for the inner call and accepted only when the whole body, computed with that assumption, gives the same answer;
- a callee that puts the payload in an array or object of its own, named by a `const` or not named at all, and then only reads that holder: an array literal, a `push`, an element store, an object literal, a field store into that literal, or a `new` whose constructor stores the argument only in its own field. Reading covers an element or a field, `for..of`, `length`, `pop`, `slice`, `indexOf`, `includes`, `join`, a comparison and `console.log`. What is read back out may go into another holder of the same kind, at most three in a row.

In a loop pass and in a `using arena()` block, a payload may be kept when it is old: an `Ok` or `Err` built there around an old value, or the answer of a function such as `find` above.

Kept until the caller returns, and refused inside `using arena()` (NL2418), though the program is correct. The figures are in the table under "Cost to existing programs":

- a holder that is aliased, rebound (`let`), captured, returned, put inside another object, or passed to a function or a method;
- a field store into an object made by `new`;
- `map`, `filter` and `sort` over a holder;
- a whole `Result`, or an array payload, put in a holder;
- a constructor that stores `this`, or does anything with the argument but store it or read its `length`;
- two or more functions that call each other with the payload, or a self call that passes it in another position;
- an old payload read through a `let` `Result`, or out of an array or `Map` of old strings made in the pass;
- a function the compiler cannot see, and a task given to `spawn`.

Programs that keep a payload past the `using arena()` block that made it are refused too. On base they compiled and read released memory, except the two old-payload shapes named above, which were correct on base and are refused now.

A loop pass still does not release what a call of a user function returns when that is a `Result` or an object. That is so before this PR as well, and is not changed here.

No API change.

### Who this helps

Any program that reads files or parses in a loop and keeps one of the results: a config loader that takes the last readable file, a server helper that unwraps a `Result` for its caller. This is a correctness fix; it makes nothing faster.

### Cost to existing programs

- **Existing programs.** `tests/nish-cmp.js` against base: 3,698 of 3,844 programs write the same IR (1,000 are refused by both compilers), with 279 declared differences and 0 undeclared. 13 of the 279 are programs new in this PR. The other 266 are the compiler's own files and one link case: every program that imports `src/driver/packages.ts` gains a `nish_arena_mark` and a `nish_arena_keep` around each call of `packageDirOf`. The analysis now proves that the helper behind it keeps nothing, so the call releases what it allocated but its answer. Across the whole compiler that is nine added pairs in three files, and no other line moves. Of the programs both compilers refuse, the 129 that compile without sidecar files write the same IR.
- **Memory**, peak resident MB, base / the head of the second review (`8cbbffbba`) / this head. A handler gets a `Result<string, i32>` from `readFileSync` of a 1,000,000-byte file, 300 passes:

| What the handler does with `r.value` | base | `8cbbffbba` | this head |
| --- | --- | --- | --- |
| reads `.length`; the same with an arrow beside it; calls itself with `r` | 2 | 2 | 2 |
| `const q = new Req(r.value)`, reads a field | 2 | 2 | 2 |
| `new Req(r.value).body.length`, unnamed | 2 | 289 | 2 |
| `const o: Lit = { body: r.value }`, reads a field; the same by field store | 2 | 289 | 2 |
| `const a = [r.value]`, reads `a[0]`; the same by element store | 2 | 289 | 2 |
| `a.push(r.value)`, then `a[0]`, `const s = a[0]`, `for..of`, `indexOf`, `includes`, `pop` or `slice` | 2 | 289 | 2 |
| `a.push(r.value)`, then `join` | 3 | 3 | 3 |
| the holder is aliased, rebound (`let`), passed to a function, or has a method called on it | 2 | 289 | **289** |
| `map`, `filter` or `sort` over the holder | 2 | 289 | **289** |
| a field store into an object made by `new` | 2 | 289 | **289** |
| a constructor that copies the argument through a local | 2 | 289 | **289** |
| two functions that call each other with `r`, or a self call that moves it to another position | 2 | 289 | **289** |
| the holder is inside another holder, or captured by an arrow; the whole `r` put in an array | 289 | 289 | 289 |

  And a loop of 3,000,000 passes that builds a scratch template string and keeps a string made before the loop:

| How the old string comes back | base | `8cbbffbba` | this head |
| --- | --- | --- | --- |
| `const r = find(names, 0)`, directly, through a second function, or through a recursive one | 1 | 207 to 276 | 1 |
| `let r = find(names, 0)` | 1 | 207 | **207** |
| `find` over an array of old strings made in the pass | 1 | 207 | **207** |
| a function whose `Err` arm builds its own message | 207 | 207 | 207 |

  The bold rows are correct programs that hold more memory than on base. In a long loop that grows with the number of passes. Each was written down because the analysis has no proof for it, not because it is unsafe.
- **Real programs.** `examples/http-app/main.ts` and `bench/httparena/main.ts`, built with `--profile speed`, link to byte-identical executables before and after (230,544 and 1,235,128 bytes). Their memory under load therefore cannot differ, and no load run is quoted.
- **The compiler itself.** `node scripts/no-regress.mjs --base 4439cb22d --only self-compile` **exits 1**: compiling the compiler goes from 12,750,119,504 to 12,794,344,782 instructions (+0.35%), its text from 8,726,757 to 8,739,237 bytes (+0.14%) and its peak memory from 2,514,414,905 to 2,523,962,873 bytes (+0.38%). `8cbbffbba` read +0.20%, +0.08% and +0.26%; the rest is the proofs that let correct read-only code release its memory again. The rule is for a rewrite that claims to cost nothing, and this pays for memory safety.
- **A program that had the bug** now keeps the payload as long as the value that holds it, which is the memory it was wrongly giving back. A loop that keeps a payload no longer rewinds after each pass.
- **Deep chains of calls.** A chain of 6,400 functions that pass a `Result` along takes 11 s to compile against 0.4 s on base, and 0.4 to 0.6 s at 1,600. Base has the same curve for a `string[]` parameter.

### IR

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
  %14 = phi i8* [ bitcast ({ i64, [1 x i8] }* @.str.0 to i8*), %cond.true ], [ %13, %cond.false ]
  call void @nish_arena_release(i64 %arena.mark)
  ret i8* %14
```

After, the mark and the release are gone and the rest is the same. In `mem_result_payload_loop`, the per-pass rewind is gone from `held`, `bound`, `found` and `helped`, and stays in `sized`. The full IR of every new case is its golden `.ll`.

## Testing

Each new case was run on three compilers: base (`4439cb22d`), the head of the second review (`8cbbffbba`) and this head, with this head's test files each time. Base is the change reverted.

ASan's verdict on each case, from `node tests/differential/asan.js <case> --compiler <nish>`. "UAF" is a use after release, "refused" is a compile error:

| Case | What it holds | base | `8cbbffbba` | this head |
| --- | --- | --- | --- | --- |
| `mem_result_payload_value`, `_unwrap_or`, `_expect`, `_or_return`, `_forms`, `_loop`, `_elements`, `_held`, `_shapes` | the payload, or an element of it, returned, stored or kept past a loop pass | UAF | clean | clean |
| `tests/link/mem_result_payload_modules` | the same across two modules | UAF | clean | clean |
| `reject_using_arena_payload`, `_callee` | a payload kept past its `using arena()` block | UAF | refused | refused |
| `mem_result_payload_holder_kept` | the unsafe twins of the holder shapes: the element or field returned, stored in an older object, pushed to a caller's array | UAF | clean | clean |
| `mem_result_payload_outlives` | a field read from a built object that leaves a loop pass | UAF | UAF | clean |
| `reject_using_arena_payload_holder` | the same out of a `using arena()` block | refused | UAF | refused |
| `mem_using_arena_payload_old`, `tests/link/mem_result_payload_holder_modules` | an old payload in a new `Result`, in a block and across modules | clean | refused | clean |
| `reject_using_arena_payload_old` | its unsafe twin: a payload made in the block | refused | refused | refused |
| `mem_result_payload_holder`, `_old`, `_old_kept`, `_release`, `_read`, `_fn_value`, `mem_using_arena_payload`, `tests/link/mem_result_payload_parallel` | what is released and what is kept, by IR and `.arena` goldens; ASan cannot tell the three apart | clean | clean | clean |

**A second use after release, in this PR's own earlier head.** At `8cbbffbba`, `const q = new Req(r.value)` followed by `return q.body` out of a loop pass or a `using arena()` block read released memory. The loop form does on base too; the block form was refused there. Both are fixed, and `_outlives` and `reject_using_arena_payload_holder` pin them.

**Mutation.** Each new branch of the analysis was removed in turn: 32 of 42 are caught by a case above, by ASan or by a golden. Ten are not, and no program was found that shows a difference. They are kept because each answers "kept" where the analysis would otherwise trust a second layer to refuse: the error-arm rule of `orReturn` and `payloadElements` (the payload's own allocation is already kept), a whole `Result` in a holder, and seven conditions of `answersOld` and its helpers (the walk of the call's own allocations already refuses those passes).

**Generated programs.** 970 programs cross each holder with each way out of it, for a function, a loop pass and a `using arena()` block, under ASan. This head: 784 clean, 186 refused, no error. Every program that is clean on base is clean here, and 34 that base refused are accepted. `8cbbffbba` had four use-after-release errors in the set. A second set of 102 programs for old payloads: 69 clean, 33 refused, no error; two of the 71 that base accepts are refused here, the `let` and made-in-the-pass rows of the table above.

- **How a payload can leave a function.** Tried under ASan: an array, an object, a class instance, a `Map`, a narrowed union and `T | null`; the value and the error arm; `async` functions, extern calls and calls into another module. 506 small programs of these shapes are clean on this head; 137 more are refused by the language for reasons that have nothing to do with arenas. They are not in the repository. One group of them, the value arm, has 38 programs that read released memory on base.
- **Shapes that cannot occur.** Nish has no `try`/`finally` and no nested `function` declaration. `Result | null`, an object pattern over a `Result`, an arrow that captures a `Result`, and a `Result` handed to `spawn` are all refused.
- **`nish:parallel`.** `tests/link/mem_result_payload_parallel` runs the holder and old-payload shapes inside `parallelMap` callbacks, under ASan with threads. A callback may not call `readFileSync` or write memory its caller can see, so the payloads there are built by the callback.
- **A branch removed.** `isPayloadCall` had a case for calling a function value. It could not be reached, so it is gone.
- **The corpus has almost none of these shapes**, which is why `nish-cmp` did not show the extra memory of this PR's earlier heads. The memory table above is the check for that.

Commands, on this head:

- `npm run check`, `npm run lint`, `npm run lint:dead`, `node docs/check-links.mjs`: exit 0.
- `node tests/run.js mem_result_payload`: 154 passed, 0 failed, 1 skipped (`waitPid` has no arena-scope probe). `mem_using_arena`: 74 passed, 1 skipped (the same one). `reject_using_arena`: 54 passed. `"result payload asan"`: 42 passed. `section-reads`: 43 passed. `guide`: 1,488 passed.
- `node tests/run.js selfhost`: 422 passed, 0 failed.
- `WASI_SYSROOT=/usr node tests/run.js wasi`: 226 passed, 0 failed, none skipped.
- `node tests/nish-cmp.js --reference <base> --base <base tree>`, and its `--no-sidecars` pass: exit 0.
- `node scripts/no-regress.mjs --base 4439cb22d --only self-compile`: **exit 1**, see "Cost to existing programs".

## Safety

- **Attacker input.** Nothing new reads it. The bug let attacker-sized payloads (a file, a request body) be overwritten or read after release in programs that unwrap a `Result`. Recorded as CG-21, High, fixed, in `docs/security/codegen.md`.
- **What could go wrong.** A flow the analysis still misses would be released early, as before; one it over-counts holds memory longer. The ASan section covers the first, with the unsafe twins in `mem_result_payload_holder_kept`, `mem_result_payload_outlives` and `mem_result_payload_old_kept`, and `reject_using_arena_payload_holder` and `reject_using_arena_payload_old` for the blocks that must be refused. The `.arena` goldens of `mem_result_payload_holder`, `mem_result_payload_old` and `mem_result_payload_release`, with `mem_result_payload_read`, `mem_using_arena_payload` and `mem_using_arena_payload_old`, cover the second.
- **The guide's new sentence** (`docs/guide/language/memory.md`: a lookup in an array built before the block is accepted) was tried against `tests/cases/mem_using_arena_payload_old.ts`, which compiles, and `tests/cases/reject_using_arena_payload_old.ts`, which is refused.
- **Checks.** None removed or weakened. No new `nish:unsafe`, flag or pragma.

## Overlap

#4626 (draft) also edits `src/analysis/escape.ts` and `src/analysis/attributes.ts`. Whichever lands second needs a merge and regenerated goldens.

## Related issues

Fixes #2895
