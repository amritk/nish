# Security record: the N-API shim — `--emit-napi` and `--emit-napi-async`

The record of the C a Nish addon is loaded through: the wrappers
`src/interop/napi.ts` generates, which read JavaScript values, call the
exported function and hand its answer back. It says which thread owns each
buffer, what frees it on each path, and the test that pins each property. It
was written when strings and typed arrays began to cross `<name>Async` by a
copy (WP97 S3), against `main` at `4006a420a`, and cites functions rather than
lines. In the generated C, a helper every export shares is `nish_napi_*`, and what is
written once for each export is `nish_shim_<kind>_<name>`.

**Result.** No JavaScript value reaches the exported function without its type
being checked. An asynchronous call owns everything it uses: it works on
`malloc`ed copies of its strings and arrays, so the caller may change, detach
or drop its own while the call runs. Every copy is freed when the call
settles, is refused, or its environment is torn down. A copy that cannot be
made rejects the promise. Four Low findings are recorded:

- NAPI-1: a getter on a `Result` argument could detach an array the wrapper
  had already borrowed, and the function then read memory it did not hold.
  Fixed.
- NAPI-2: a freed copy is not wiped. Accepted.
- NAPI-3: queued calls hold their copies, and nothing bounds how many calls
  are queued. Accepted.
- NAPI-4: a `Result` argument that could not be read made `<name>Async` throw
  instead of rejecting. Fixed.

## Scope

| File | Functions |
| --- | --- |
| `src/interop/napi.ts` | `generateNapiShim`, `napiWrapper`, `napiAsyncWrapper`, `napiPlan`, `napiSkipReason`, the argument readers and result boxers they write, and the helpers of the generated C: `nish_napi_array_arg`, `nish_napi_string_arg`, `nish_napi_string_own`, `nish_napi_string_copy`, `nish_napi_array_copy`, `nish_napi_reject`, `nish_napi_reject_at`, `nish_napi_range_reject`, and the `nish_shim_*_<name>` of each export; `nish_napi_end_async`, in an addon with an `async` export |

Out of scope:

- the cap on a borrowed array's length, which is BYTES-1 in
  [`bytes.md`](bytes.md);
- what the exported function does with its arguments, and the arena it
  allocates from ([`runtime.md`](runtime.md));
- the executor an exported `async` function runs on ([`async.md`](async.md));
- Node itself, and any other code loaded into the same process.

## Threat model

The attacker chooses the arguments: their types, their contents and their
size, and objects with getters that run code while an argument is read. They
also choose when calls are made, how many run at once, and what the calling
program does with a buffer after the call returns. A win is any of:

- a read or write outside a buffer, or through one that was detached or freed;
- a buffer freed twice, or never;
- a panic, or a thrown exception where a rejection was promised.

The addon's author and the program that loads it are trusted.

## Who owns each buffer

A synchronous call borrows a typed array for the length of the call and copies
a string into the arena. The JavaScript thread does all of it.

An asynchronous call passes through three functions:

| Step | Thread | What it allocates | What it frees |
| --- | --- | --- | --- |
| `nish_shim_async_<name>` | JavaScript | the work item, then one `malloc` for each string and array argument | all of it, when a copy fails or the work cannot be created or queued |
| `nish_shim_exec_<name>` | libuv worker | the function's own allocations, in the worker's arena; one `malloc` for a string or array result | the arena, back to its mark, after the result is copied out |
| `nish_shim_done_<name>` | JavaScript | the JavaScript value of the result | the work item and every copy, whether it resolves or rejects |

`nish_shim_drop_<name>` is the one place that frees an item with copies; an
item without any is freed as it stands. A pointer the call never filled is
NULL, because the item is `calloc`ed, and freeing NULL does nothing. An array
copy is one block, its elements after its header, so freeing the header frees
both even if the function replaced `data` by pushing.

An exported `async` function is called through an entry the compiler emits beside
it (`emitAsyncEntry`), which has the C signature a function without `async` would
have. The entry holds the task's frame on its own stack, runs the executor until
the task has ended, drains the tasks it spawned, and returns the plain result. So
both wrappers treat it as any other export, and the table above holds for it: when
`nish_shim_exec_<name>` copies the result out and releases the arena, no task is
left that could read it.

The executor's own tables and its poller belong to the
thread, not to the call. `nish_napi_end_async` releases them when the Node
environment of the thread that loaded the addon ends. The shim registers it once
however often that environment loads the addon, because Node aborts on a hook it
already has. That takes one environment per thread, as Node's main thread and its
workers have: where an embedder runs a second on the same thread, what an export
allocates after the first has ended is kept until the process ends. A pool thread has no
environment and keeps them for its next call.

So that the next call finds them again, the shim keeps the addon loaded after the last environment that used it
has ended: `nish_napi_stay_loaded` opens the addon's own file once more and never
closes it (ASYNC-30 in [`async.md`](async.md)).

## Findings

| Id | Severity | Where | Description | Disposition |
| --- | --- | --- | --- | --- |
| NAPI-1 | Low | `src/interop/napi.ts` (`napiWrapper`, `napiAsyncWrapper`) | A `Result` argument is an object, and reading `ok`, `value` or `error` runs its getters. The wrapper read arguments in order, so a getter on a later argument ran after an earlier typed array was borrowed. A getter that transferred the array's buffer left the function a pointer and a length for memory the array no longer held. `pick(xs, "t", trap)` answered `t:7:5`, seven elements read from the detached buffer. | **Fixed.** Both wrappers read every `Result` argument before they borrow an array. The same call now answers `t:0:5`: the array is empty by the time it is borrowed. The lines "a getter that detaches, sync" and "a getter that detaches, async" of `tests/link/napi_async_bytes/drive.expected` fail with the old order. |
| NAPI-2 | Low | `src/interop/napi.ts` (`nish_shim_drop_<name>`) | The copies of an asynchronous call are freed without being overwritten, so a password or key passed as an argument, or returned, stays in freed memory until it is reused. | **Accepted.** JavaScript cannot wipe a string, so for a string the copy is one more of a secret that already stays. A typed array is different: a caller can overwrite its own with `fill(0)`, and the freed copy still holds the secret. An addon that takes a key passes it to the synchronous export, which borrows the array and makes no copy, and wipes the array afterwards. |
| NAPI-3 | Low | `src/interop/napi.ts` (`napiAsyncWrapper`) | Each call copies its arguments when it is made and holds them until it settles. libuv runs four calls at a time by default and queues the rest, so a program that calls faster than the pool finishes holds memory for every waiting call. | **Accepted.** The shim cannot know what the right bound is. A server bounds the requests it has in flight, as it does for any other asynchronous work. |
| NAPI-4 | Low | `src/interop/napi.ts` (`nish_napi_reject_at`) | Reading `ok`, `value` or `error` of `undefined`, `null` or an object whose getter throws leaves an exception pending in Node. The wrapper then rejected its promise with the exception still pending, so Node threw it out of the call. A caller that only handles the promise's rejection did not catch it, and an uncaught exception ends the process. Building a `Result` object can run a setter that throws, inherited from `Object.prototype`, and left its exception pending the same way. | **Fixed.** `nish_napi_reject_at`, which every rejection goes through except that of a number outside its parameter's range, takes the pending exception and rejects with it, the value the synchronous wrapper throws. The five "for a Result" lines of `drive.expected` read `threw` without the fix, and "a throwing setter while the result is built" fails without it. |

## Properties verified

The transcript `tests/link/napi_async_bytes/drive.expected` holds the lines
quoted here. One check compares the whole of it: "napi_async_bytes: strings and
arrays cross `<name>Async` by a copy, a failed copy rejects, and every copy is
freed". `probe.c` in the same directory is the shim with `malloc` counted and
able to fail.

**An asynchronous call does not see what the caller does afterwards.** The
caller overwrites the array ("a write after the call") and transfers its buffer
("a detach after the call") while the call is queued, and the answer is that of
the original bytes. A function that writes to its argument writes to the copy
("fillAsync writes its copy").

**A copy that cannot be made rejects.** The driver fails each allocation of a call
in turn, for exports that take and return strings, arrays and `Result`s (the
"failing" lines). Each run rejects with
`out of memory` or `cannot copy the arguments`, and the function is not called
with a NULL pointer.

**Every copy is freed once the call is over.** The driver counts live
allocations after calls that settled ("live after settling"), after each failed
allocation ("live after failing"), after a refusal by Node to create, queue,
run or box the work ("live after refusing"), and after a worker thread is
terminated with calls in flight ("live after a terminated worker"). Each count
is 0.

**The result is copied before the arena that holds it is released**, on the
worker that owns the arena. A release leaves the old bytes readable, which would
hide a late copy, so `probe.c` overwrites the released memory. With the copy
moved after the release the driver crashes. Sixty-four calls at once each get
their own answer ("64 at once").

**A wrong argument rejects and names itself**, also when an earlier argument
was right ("bad after good").

**An exported `async` function has ended, with all it spawned, before its answer is
copied.** `tests/link/napi_async_export` returns `void`, a number, a string, a
`u8[]` and both arms of a `Result`, each after a real wait, and the answer of its
spawning exports (`drained`, `nested`) holds what the spawned tasks wrote.

**A scalar call is unchanged by the copies.** Its twin is the text it was
before they existed, apart from the names of its functions, its struct and the
wrapper's own variables ("a
scalar export's asynchronous twin is the same text, apart from the names, as
before strings and arrays crossed").

**An argument is read after every getter has run.** A getter can reset the
addon's arena, so the synchronous wrapper copies its strings after the last one
("a getter that resets the arena"). It takes its arena mark there too, which was
read in the code, not tested.

**A name shared with the shim is a build error or renamed, never another
call.** The generated C keeps its own names apart from the module's by prefix,
and a parameter that would hide a name a wrapper uses is renamed, to a name that
hides none either. One check
compiles both shims of a module with an export for each helper of the generated
C and a parameter for each of the names a wrapper needs ("no export or parameter
name collides with the shim's own").

A parameter named after a C type, such as `int32_t`, is not renamed. Where the
wrapper uses that type again below the parameter, clang refuses the shim and no
addon is built; where it does not, the shim compiles and works.

A typed array over shared memory can be written by another thread while it is
copied. The copy may then mix old and new bytes. Its length was read once, so
the copy stays inside both buffers. This was read in the code, not tested.

## Tests

`a scalar export's asynchronous twin is the same text, apart from the names, as
before strings and arrays crossed`;
`no export or parameter name collides with the shim's own`;
`a string result and an array argument have an asynchronous twin, and a copy to
cross with`;
`napi_async_bytes: every export has an asynchronous twin`;
`napi_async_bytes: the shim compiles under -std=c11 -Wall -Wextra -Werror`;
`napi_async_bytes: the napi profile builds the addon`;
`napi_async_bytes: strings and arrays cross <name>Async by a copy, a failed
copy rejects, and every copy is freed` (NAPI-1, NAPI-4).

For an exported `async` function:
`napi_async_export: every export has both forms`;
`napi_async_export: the shim compiles under -std=c11 -Wall -Wextra -Werror`;
`napi_async_export: the napi profile builds the addon`;
`napi_async_export: an exported async function runs to its end, on each thread's
own executor`.
