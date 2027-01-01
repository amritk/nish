# WP103: why an async wait ended, and joins that cancel (`WaitOutcome`, `awaitAll`, `raceAll`)

**Status: S1 is this note, and S2, S4 and S5 are built.** S2 is the outcome codes in
the runtime, `WaitOutcome` in `nish:async` and the `std/` callers that read it.
S4 is the lane record, the `awaitAll` of `Result`s that cancels, and the refusal
of an `orReturn()` in a later call's arguments (NL2962). S5
is `raceAll`. What the note says of the code before S2 was checked
against `main` at `0808d039`. The outputs in [The enum spike](#the-enum-spike)
are what a throwaway compiler printed; its code is not merged, and where S2
answers differently the text says so.

This note is the design for the plan in
[#3057](https://github.com/amritk/nish/issues/3057). Read
[wp49-async-server.md](wp49-async-server.md) first: this package adds to the
executor and the frame lowering that note defines, and replaces neither.

## The problem

Before S2, `readableWithin` and `writableWithin` answered a `boolean`. `false`
meant the deadline passed, or the task was cancelled, or the descriptor could
not be waited on, and the caller could not tell which. `httpClientWaitAsync` in
`std/net/fetch.ts` worked it out again from `cancelled()` and the clock.

`awaitAll` waits for every call. When one of two fetches fails, the other runs
to its own end or its own timeout, because there is no way to cancel one call
of a join: `cancel(taskId())` cancels the whole task, the caller included.

The package fixes both. S2 made the two waits answer why they ended, S4 made
an `awaitAll` of `Result`s cancel the rest on the first `Err`, and S5 added
`raceAll`, where the first call to end cancels the rest.

## The outcome codes

`nish_wait.outcome` in `runtime/runtime-async.c` is an `int32_t` that held 0 or
1 before S2. It is the outcome now. The enum's values are the C values, so the
lowering is a plain load and there is no table to keep in step.

| Code | `WaitOutcome` | The wait ended because |
| ---: | --- | --- |
| 0 | `Failed` | it could not be made, or the poller failed |
| 1 | `Ready` | the descriptor is ready, or the sleep is over |
| 2 | `TimedOut` | its own deadline passed first |
| 3 | `Cancelled` | its task or its lane was cancelled |
| -1 | none | it is still pending; no program sees this value |

Each site that answers a wait:

| Site in `runtime-async.c` | Before S2 | Since S2 |
| --- | ---: | --- |
| `nish_async_expire`, a wait with a descriptor | 0 | `TimedOut` |
| `nish_async_expire`, a sleep | 1 | `Ready` |
| a descriptor that becomes ready | 1 | `Ready` |
| any descriptor epoll refuses with `EPERM` because it never blocks: a regular file, a directory, `/dev/null`. Elsewhere only a regular file, which `fstat` answers before kqueue, which would take it, is asked | 1 | `Ready` |
| the "already cancelled" guard in `nish_async_wait_fd` and `nish_async_sleep`, split from the argument guard beside it | 0 | `Cancelled` |
| `nish_async_cancel_task` | 0 | `Cancelled` |
| `fd < 0`; a failed `epoll_create1`, `kqueue`, `F_DUPFD_CLOEXEC`, `epoll_ctl` or `kevent` | 0 | `Failed` |
| `nish_async_sleep` with a negative time | 0 | `Failed` |
| `_WIN32`: `(fd & 3) == 3`, no Winsock, a failed `getsockopt` | 0 | `Failed` |
| `nish_async_fail_fd_waits` | 0 | `Failed` |

Three rules follow from the code as it stands:

- **The first cause wins.** `nish_async_fire` returns unless the wait is
  pending, so a later cause never overwrites the answer.
- **A descriptor the poll reports is `Ready`, though its deadline has passed
  too.** `nish_async_block` fires what the poll reported before it expires
  timers. That is not every ready descriptor: with epoll and kqueue one poll
  reports at most 64, and one that a signal interrupts reports none, and the
  due timers then expire either way. So a ready descriptor can still answer
  `TimedOut`, and S2 documents and tests no guarantee against it.
- **A negative `ms` never times out.** `nish_async_wait_fd_within` arms no
  timer for one. The wait can still answer the other three.

When two guards hold, their order decides, and S2 keeps today's: `fd < 0`, then
"already cancelled", then everything else. `readableWithin(-1, 50)` in a
cancelled task answers `Failed`. The three `_WIN32` guards stand after the
cancel one, as `F_DUPFD_CLOEXEC` and `epoll_ctl` do elsewhere, so a descriptor
they would refuse answers `Cancelled` in a cancelled task.

### Two polls

`readable`, `writable` and `sleep` keep their `boolean`, so the poll splits:

| Call | Pending | Ended | A token that names no wait |
| --- | ---: | --- | ---: |
| `nish_async_poll` | -1 | 1 for `Ready`, else 0 | 0, as today |
| `nish_async_poll_outcome` (new) | -1 | the code | 0, `Failed` |

Both free the slot when the wait has ended, so they share one body, and
`nish_async_poll` compares what it answers with `Ready`. A spent or stale token
answers `Failed` and not a fifth code: compiled code never makes one, and
`Failed` is the answer a caller already treats as an error. The new call is
declared in `runtime/nish.h` and beside `nish_async_poll` in
`src/codegen/runtime.ts`, with the same attributes.

### What a program writes

```ts
import { WaitOutcome, readableWithin } from "nish:async"

const o = await readableWithin(fd, 50)
if (o === WaitOutcome.Ready) {
  // read
}
```

Comparing with `Ready` costs one `icmp eq` against 1 where `icmp ne` against 0
stands today. The plan spelled this as one expression,
`(await readableWithin(fd, ms)) === WaitOutcome.Ready`. That is refused:
`await` stands at the top of a statement (program `n6` below). S2's message for
an answer used as a condition must show the two-statement form.

## The enum spike

No `nish:` module exports an enum on `main`. `bindBuiltinImport` in
`src/checker/checker.ts` only renames a builtin, and an enum import binds in
`bindTypeImports`, which needs a target module to find the declaration in. The
spike asked whether a program can import `WaitOutcome` from `nish:async`, and
whether a program that never imports it can use a call that answers it.

**It can do both, with no new module mechanism.** The run does not stop here.

### The route

The enum is declared in a `std/` file, and the checker points the import there
before modules load, the way `importFailure` does for `std/failure.ts`.

| File | Change |
| --- | --- |
| `std/async.ts` (new) | `export enum WaitOutcome { Failed = 0, Ready = 1, TimedOut = 2, Cancelled = 3 }`, and nothing else |
| `src/checker/std-modules.ts` | the specifier `nish/async`, the module's name in `stdModuleNames`, and the hidden local name `WaitOutcome#library` |
| `src/checker/nish-modules.ts` | `ASYNC_SPECIFIER` is exported |
| `src/checker/checker.ts` | `importWaitOutcome`, called after `importFailure` |
| `src/features/async/check.ts` | `checkKernelWait` answers the enum's type for the two bounded waits |
| `src/features/async/emit.ts` | `emitKernelWait` answers the `i32` for the two bounded waits, before the `icmp` |

The five edited files gained 37 lines and lost 2. `importWaitOutcome` does two
things. An import of `WaitOutcome` from `nish:async` has its specifier changed
to `nish/async`, and from there it is an ordinary enum import, so
`import { WaitOutcome as W }` works. A module that imports `readableWithin` or
`writableWithin` also gets an import of the enum under `WaitOutcome#library`, a
name no program can write, and `checkKernelWait` looks the type up by it. Both
names lead to one enum record, so they are one type.

S2 took this route and touched more than the spike did:
`src/checker/program.ts` and `src/driver/compilation.ts` (the library module
writes no output of its own), `src/checker/types.ts` and
`src/checker/expressions.ts` (the refusal of the answer as a condition), and
`src/emit-ts/` (the refused import).

The spike did not change the runtime. A timeout therefore still answered 0 in the
spike, and prints as `failed` below.

### What was accepted

Each program was built with `--link` and run with an idle pipe as its standard
input. All six compiled with exit status 0 and ran with exit status 0.

`p1` imports the enum, annotates with it and switches on it:

```ts
import { WaitOutcome, readableWithin } from "nish:async"

const name = (o: WaitOutcome): string => {
  switch (o) {
    case WaitOutcome.Failed:
      return "failed"
    case WaitOutcome.Ready:
      return "ready"
    case WaitOutcome.TimedOut:
      return "timed out"
    case WaitOutcome.Cancelled:
      return "cancelled"
    default:
      return "unknown"
  }
}

export const main = async (): Promise<i32> => {
  const o: WaitOutcome = await readableWithin(0, 50)
  console.log(name(o))
  const refused = await readableWithin(-1, 50)
  console.log(name(refused))
  return 0
}
```

```
failed
failed
```

`p2` never imports the enum:

```ts
import { readableWithin } from "nish:async"

export const main = async (): Promise<i32> => {
  const o = await readableWithin(0, 50)
  const again = await readableWithin(-1, 50)
  console.log(o === again ? "same" : "different")
  return 0
}
```

```
same
```

`p3` imports it under another name and declares its own `WaitOutcome`:

```ts
import { WaitOutcome as W, writableWithin } from "nish:async"

enum WaitOutcome {
  Mine = 7,
}

export const main = async (): Promise<i32> => {
  const o = await writableWithin(1, 50)
  console.log(o === W.Ready ? "ready" : "not ready")
  const mine = WaitOutcome.Mine
  console.log(mine === WaitOutcome.Mine ? "own enum kept" : "clash")
  return 0
}
```

```
ready
own enum kept
```

In `p3`'s IR the answer is the loaded value itself: the poll is still tested
with `icmp slt i32 %2, 0`, and the comparison is `icmp eq i32 %4, 1`.

`p4` imports only the enum, in a program with no async function:

```ts
import { WaitOutcome } from "nish:async"

export const main = (): i32 => {
  const o = WaitOutcome.TimedOut
  console.log(o === WaitOutcome.TimedOut ? "timed out" : "other")
  return 0
}
```

```
timed out
```

`p5` answers the enum from an async function and joins two of them:

```ts
import { WaitOutcome, awaitAll, readableWithin } from "nish:async"

const wait = async (fd: i32): Promise<WaitOutcome> => {
  const o = await readableWithin(fd, 20)
  return o
}

export const main = async (): Promise<i32> => {
  const [a, b] = await awaitAll(wait(0), wait(-1))
  console.log(a === WaitOutcome.Failed && b === WaitOutcome.Failed ? "both 0" : "other")
  return 0
}
```

```
both 0
```

`p6` has three modules. `lib6b.ts` exports `p5`'s `wait` as `waitFor`;
`lib6.ts` uses the call without importing the enum:

```ts
// lib6.ts
import { readableWithin } from "nish:async"

export const settled = async (fd: i32): Promise<boolean> => {
  const first = await readableWithin(fd, 20)
  const second = await readableWithin(fd, 20)
  return first === second
}

// p6.ts
import { WaitOutcome } from "nish:async"
import { settled } from "./lib6.ts"
import { waitFor } from "./lib6b.ts"

export const main = async (): Promise<i32> => {
  const same = await settled(-1)
  const o = await waitFor(-1)
  console.log(same && o === WaitOutcome.Failed ? "one type" : "other")
  return 0
}
```

```
one type
```

### What was refused

All but `n5` exited with status 1. The messages are the spike compiler's, word
for word; only `n4`'s names something the spike touched. S2 changed four of the
answers: `n1` and `!o` give NL2957, which names the comparison to write, `n4`'s
list ends `lend, WaitOutcome`, and `n5` is refused.

| Program | It writes | The compiler's answer |
| --- | --- | --- |
| `n1` | `if (o)` on the answer | ``Condition must be boolean, got WaitOutcome (Nish has no truthiness)`` |
| `n2` | `WaitOutcome.Ready`, not imported | ``Unknown identifier `WaitOutcome` `` |
| `n3` | the import and its own `enum WaitOutcome` | ``` `WaitOutcome` is already declared in this module ``` |
| `n4` | `import { WaitOutcom }` | ``Module `nish:async` has no export `WaitOutcom` (it exports spawn, awaitAll, sleep, readable, writable, readableWithin, writableWithin, taskId, cancel, cancelled, cancelAfter, lend)`` |
| `n5` | `import { WaitOutcome } from "nish/async"` | accepted, exit status 0 |
| `n6` | `if ((await readableWithin(0, 50)) === WaitOutcome.Ready)` | `` `await` stands at the top of a statement — an expression statement, a declaration's initializer, a `return` or the right side of `=` — and not inside another expression, which would hold a value across the wait`` |
| `n8` | `const o: WaitOutcome`, not imported | ``Unsupported type reference `WaitOutcome` (supported: number, i32, i64, i8, i16, u8, u16, u32, u64, f32, f64, boolean, string, void, T[], Result<T, E>, Int32Array/Float64Array/BigInt64Array, and declared classes/interfaces)`` |
| `n9` | `const ok: boolean = o` | ``Cannot initialize boolean variable `ok` with WaitOutcome`` |
| `n9` | `` `${o}` `` | `Template literal hole must be string, number, or boolean, got WaitOutcome` |
| `n9` | `!o` | ``Unsupported unary operator `!` on WaitOutcome`` |
| `n9` | `o === 1` | ``Operator `===` requires two operands of the same type, got WaitOutcome and i32`` |

So these uses of the answer as a boolean fail to compile. One found since does not, and
**it changes meaning in silence: comparing two answers with `===` or `!==`.**
Both sides change type together, as in `p2` and `lib6.ts` above. On an idle pipe
`p2` prints `same` with the seed (0.75.0), because a wait that times out and one
that fails are both `false`. After S2 they are `TimedOut` and `Failed`, and it
prints `different`. The same happens where a container compares them: `indexOf`
on an array of answers, a `Set` of them, a `Map` keyed by one. No diagnostic
can tell the old meaning from the new one, so S2's `BREAKING CHANGE:` text
names both cases and says to compare each answer with `WaitOutcome.Ready`
first.

### What it costs, and what S2 has to finish

- **One more module.** A program that imports a bounded wait or the enum now
  compiles as two modules. `--link` needs no change. In the spike a compile
  to one named file stopped: `-o x.ll` answered ``2 modules would be written (../probes/p2.ts,
  std/async.ts); pass `-o <dir>/` to write one .ll per module``. The second
  file held no function, only the header and the module flags. S2 therefore
  writes no output for it, as for the other library modules that hold no code:
  `-o x.ll` still compiles such a program, and a test case gains no golden.
- **Two `std/` modules stopped compiling until S2 rewrote them,** and so did
  every program that imports one, whether or not it names `nish:async`.
  `std/net/fetch.ts:3768` and `:3770` put the answer in a `boolean`, and so do
  `std/net/postgres-async.ts:1018` and `:1020`. The spike compiled
  `tests/link/net_fetch_async/main.ts` to ``Cannot assign WaitOutcome to
  boolean variable `ready` ``, twice; `main`'s compiler accepts it. Both ran with `--allow-panics`, which
  that program needs. `tests/link/tfb_async_db/main.ts` gave eight such errors:
  two in `postgres-async.ts`, four in its own `main.ts` and two in its
  `backend.ts`.
- **No other IR changed where it was compared.** Of the programs in
  `tests/cases`, `tests/link`, `bench`, `examples` and `docs/cookbook` that import
  `nish:async`, `main`'s compiler built 15 on their own. The spike wrote the
  same IR, byte for byte, for 13. The other two,
  `docs/cookbook/async-cancel.ts` and `tests/cases/async_cancel.ts`, print a
  bounded wait's `boolean` and are now refused; S2 rewrites them. Programs that
  do not compile on their own, or need a flag to, were not compared.
- **`n1` needs a message of its own.** The program is refused already. S2 adds
  the comparison to write instead.
- **`n4`'s list must name `WaitOutcome`.** The spike did not extend the export
  list. S2 does, with the pin in `tests/capabilities.js`.
- **`n5` should be refused.** `nish/secret`, `nish/region` and `nish/string`
  are refused when written directly, with a message naming the `nish:` module.
  S2 refuses `nish/async` the same way, so the enum has one public home. The
  import the checker itself retargets needs a way past that refusal.
- **`--emit-ts` writes a broken import** for `p4`; see
  [below](#what---emit-ts-does).

## The lane record

A *lane* is one call of a join. Its calls all run in the caller's task, so the
task's cancelled flag cannot name one of them. The record can.

```c
typedef struct nish_lane {
  struct nish_lane *parent; /* the lane the join itself runs in, or NULL */
  uint64_t flags;           /* NISH_LANE_CANCELLED */
} nish_lane;
```

It is 16 bytes with 64-bit pointers, one for each call of the join, in the
caller's frame: `fn.emitAlloca` in an async function is a frame field, so the
record is where the lane's region handle already is. It is not a task: it is on
no queue, has no handle and is never freed. Only an all-`Result` `awaitAll` and
a `raceAll` write one.

The runtime holds one new pointer, `nish_async_current_lane`, and each wait
slot holds the lane it was made in.

| Call | What it does |
| --- | --- |
| `nish_async_lane_enter(lane)` | `lane->parent = current; current = lane` |
| `nish_async_lane_leave(lane)` | `current = lane->parent` |
| `nish_async_lane_cancel(lane)` | returns if the flag is set; else sets it, and fires `Cancelled` on every pending wait whose lane, or a parent of it, is `lane` |

`nish_async_wait_new` stores the current lane in the slot.
`nish_async_cancelled` and the "already cancelled" guards in
`nish_async_wait_fd` and `nish_async_sleep` read the task's flag, then walk the
chain from the current lane. The cancel's scan is linear over the wait slots,
as `nish_async_cancel_task`'s is.

**Entering again finds the same parent.** A suspended caller leaves its lanes,
and its next resume enters them again. The caller is itself resumed through its
own lane, if it has one, so `current` is the same record each time and
rewriting `parent` changes nothing. The emitter only has to zero the records
before the first call starts.

**A parent is alive whenever it is read,** since S4 closed the gap in the next
section. A parent is a record in the frame of a join that is still waiting,
because a join that has started a lane waits for all of them before its frame
can end. The scan reads the lane of pending waits only, and a lane that has
ended has none. The three exclusions after that section are the other cases
where this would not hold, or where the wrong thing would be cancelled.

### A join that returns before it waits

Before S4 a join could start a lane and never wait for it. `emitAwaitAll` lowers
the calls one at a time, and starts each before it lowers the next one's
arguments, so an `orReturn()` in a later argument returned with the earlier
lanes parked:

```ts
const slow = async (n: i32): Promise<Result<i32, string>> => {
  console.log(`start ${n}`)
  await sleep(20)
  console.log(`end ${n}`)
  return Ok(n)
}

const run = async (s: string): Promise<Result<i32, string>> => {
  const [a, b] = await awaitAll(slow(1), slow(parse(s).orReturn()))
  return Ok(a.orReturn() + b.orReturn())
}
```

`parse` answers `Err` here, and `main` prints `returned early` and then sleeps
for 60 ms. Built with the seed of the time and `--allow-panics`, the program
exited 0 and never printed `end 1`:

```
start 1
returned early
main ends
```

A plain join did the same, alone and inside a lane of another join. The lane
was lost. With lane records its pending wait would also point at a record
in a frame that has ended, and the next `nish_async_lane_cancel` would read
`parent` from whatever lies there. In the nested case that record is the outer
join's, so a plain join, which writes none, is no safer.

**S4 refuses it: `orReturn()` may not stand in the arguments of any call after a
join's first.** This holds for every join: a plain `awaitAll`, an all-`Result`
one, and S5's `raceAll`. It is NL2962, reported at the `orReturn()`,
and its message says to bind the value on a line before the join.
[The language](LANGUAGE.md) already refuses the same thing in a thread scope:
the parent's `orReturn` before the join (NL2394).

- It stays legal in the first call's arguments, where nothing has started, and
  inside an arrow in any argument, where it returns from the arrow.
- `orReturn()` is the only expression that returns from a function, and an
  `await` may not stand in an argument, so nothing else leaves a join early. A
  panic ends the process.
- It costs nothing at run time, and leaves the IR of every program still
  accepted as it was.
- It refuses plain joins that compile today, so S4's `BREAKING CHANGE:` text
  names it. No `awaitAll` in this repository is written that way.

S4 tests it with `reject_async_await_all_or_return` (the first row),
`reject_async_await_all_or_return_plain` (the second) and
`async_await_all_or_return` (the last two), and S5 the first one for
`raceAll` with `reject_async_race_all_or_return`:

| Case | Expected |
| --- | --- |
| `run` above, an all-`Result` join | refused, at the `orReturn()` |
| the same with `slow` answering a plain `i32` | refused |
| `awaitAll(slow(parse(s).orReturn()), slow(1))`, `parse` answering `Err` | accepted; prints `returned early` and no `start` |
| an arrow holding an `orReturn()`, in the second call's argument | accepted |

Two other answers were set aside. Lowering every argument before the first lane
starts would change the order a program's effects happen in, and a plain join's
IR. Unlinking the parked waits on the way out would add a scan to each such
return, and would still drop a frame halfway, with its region never released.
The refusal can be lifted later without breaking a program.

### What must not pick up a lane

- **A task `spawn`ed inside a lane.** Its first resume runs in place, in
  `nish_async_start`, while the lane is current, and it can outlive the join.
  `nish_async_start` saves the current lane in the `nish_async_inline` entry the
  task already has, and clears it; `nish_async_settle` puts it back.
  `nish_async_enter` and `nish_async_leave` do not touch it: in emitted code
  the loop in `driverText` is their only caller, and it runs when every lane
  has been left, so there is none to save. (The C probes in `tests/link` call
  both too, outside any lane.)

  A spawned function that cannot suspend is not a task. `emitSpawn` runs it to its
  end in place, as a plain call, so it keeps the lane and `cancelled()` in it
  answers for the lane. It already answers for its caller this way: in a
  spawned task that has called `cancel(taskId())`, a leaf it spawns printed
  `cancelled()` as `true`, and a call it spawns that waits printed `false`.
- **A task's deadline.** `nish_async_arm` makes it with `nish_async_wait_new`,
  and it belongs to the task, not to the lane that armed it.
- **The cancel's scan skips `cancels` slots,** as `nish_async_cancel_task`
  does: firing one cancels the whole task.

`cancelAfter` stays a deadline on the task. `taskId()` in a lane still answers
the caller's handle, and `cancel(taskId())` still cancels the whole task, every
lane with it.

### Why a cancel inside the caller's own resume is safe

The join finds that a lane ended while the caller's task is running, so
`nish_async_lane_cancel` fires waits that belong to the running task. That is
what `cancel(taskId())` does today, and it takes the same path.

- `nish_async_fire` queues the wait's task. `NISH_TASK_QUEUED` keeps a task on
  the ready queue once, however many waits fire.
- A later lane, polled further on in the same pass, reads `Cancelled` in that
  pass. An earlier one was polled already, so it reads it in the resume that
  was queued.
- If the caller suspends again, the queued resume polls every lane. One whose
  wait is still pending gets -1 and suspends again.
- If a spawned caller finishes before its queue entry is taken,
  `nish_async_unqueue` removes the entry; `nish_async_done` and
  `nish_async_settle` both call it. For `main`, `nish_async_done` returns before
  that call and the entry stays queued. That is safe: `main`'s task is static
  and never recycled, so the entry cannot dangle.

The step runs after the ended lane has left, with the caller's own lane
current. A C probe, `tests/link/async_lane_probe`, pins the spawned half of the
last case.

## The joins

What holds for both:

- **A cancel is cooperative.** A cancelled lane is not stopped. Its parked
  waits answer `Cancelled`, its later waits do not park, `cancelled()` is true
  in it, and it runs to its own end with its `using` bindings and its region
  released.
- **The join waits for every lane,** so no frame is dropped and no region
  outlives its join. What makes this true is the refusal in
  [A join that returns before it waits](#a-join-that-returns-before-it-waits).
- **Every answer is bound,** so the rule that a `Result` is not dropped holds
  with no exemption.
- **Every call gets a record,** one that never suspends included, and all are
  zeroed before the first call starts.
- **Enter and leave go round a call's body, not its arguments,** in the three
  places a call can run: its first resume (the `ASYNC_ALL` branch of
  `emitAsyncCall`), its later ones (`emitLanePoll`), and the plain call of a
  callee that never suspends. Each is also a place a call can end, and so a
  place the join may cancel.
- **The cancel step cancels every lane of the join.** The one that just ended
  has no waits and never reads its flag again, so this is the same as
  cancelling every other lane and needs no index.
- **A join inside a cancelled lane is cancelled too,** through the chain. A
  plain `awaitAll` writes no record and does not move the pointer, so its lanes
  wait in the enclosing lane.

### An `awaitAll` of `Result`s

```ts
const [a, b] = await awaitAll(f(x), g(y))
```

- When every call answers a `Result`, the first lane to end with `Err` cancels
  the others. The error types may differ.
- When any call answers something else, it is the join it was, with the same IR.
- Lanes start in written order and are polled in written order. If two end with
  `Err` in one poll, the lower position issues the cancel; both answers are
  bound either way.
- A call that ends with `Err` without waiting cancels the join before the next
  one starts. The later calls still start: `cancelled()` is true from their
  first statement and their waits answer `Cancelled` at once.
- A lane that ended before the cancel keeps its answer. So does a wait that had
  already fired: a lane whose descriptor was ready first reads `Ready`.
- An `Ok` never cancels anything.

There is no new name, so the shape check (`isAwaitAllShape`) and the
call-count rule (NL2647) stand. What moved is the form the comments in
`std/net/fetch.ts` give, `awaitAll(fetch(a), fetch(b))`: a failed fetch cancels
its sibling (`tests/link/net_fetch_async_sibling`).
`bench/techempower/async-db-main.ts` joins two calls that answer `i32`, so its
IR and behaviour stay.

### `raceAll`

```ts
const [i, a, b] = await raceAll(f(x), g(y))
```

- It takes two to eight calls, which may answer different types.
- The first lane whose function returns wins, whatever it answers, and cancels
  the others. An `Err` wins like any other answer.
- It binds the winner's position, from 0, as an `i32`, then every answer in
  written order. A loser's answer is what it returned after it was cancelled.
- A call that finishes without waiting wins before a later one starts, unless
  an earlier one has already finished. The later ones still start, cancelled, as
  above.
- When two lanes finish in one poll, the lower position wins, because
  `emitLanePoll` polls in that order. The winner is written once.
- A race against `sleep` is a timeout around the other calls. `sleep` is a wait
  and not a call of an async function, so it goes in one.

The winner is one more `i32` in the frame, set to -1 before the first call
starts. Where a lane ends, the emitter tests it: still -1, the lane writes its
position there and cancels the others through S4's `@nish_async_lane_cancel`.
That one test is what gives a tie to the lower position and keeps a cancelled
lane's own end from being read as a win. `raceAll` needs no runtime function of
its own. Any other shape than the one above is NL2963
(`tests/cases/async_race_all`, `tests/link/async_race_all`).

## What `--emit-ts` does

`--emit-ts` writes a program for Node. It refuses the bounded waits, an
all-`Result` `awaitAll` and `raceAll`, each with NL4018. A Node promise is not
a task the executor can cancel, and writing `Promise.all` for a join that
cancels would change what the program does. A plain `awaitAll` is still written
as `Promise.all`.

The bounded waits are refused already; the spike's `p1`, `p2` and `p5` gave
this:

```
--emit-ts cannot write readableWithin, writableWithin, WaitOutcome, taskId, cancel, cancelled or cancelAfter from nish:async: a Node promise is not a task the executor can cancel; keep the program native
```

`p4`, which imports only the enum, is not refused. It is written with
`import { WaitOutcome } from "nish/runtime/async.mjs"`, and Node stops with
`The requested module 'nish/runtime/async.mjs' does not provide an export named
'WaitOutcome'`. S2 refuses an import of `WaitOutcome` with the same NL4018. A
program can use the enum and make no wait, as `p4` does, but the module has no
such export under Node, and a refusal says so when the program is written and
not when it is loaded. Exporting the enum there later would lift it.

The sentence is `CANCEL_REFUSAL` in `src/emit-ts/edits.ts`. It names the calls
it refuses, so S2, S4 and S5 each moved it with its pins.

## What it costs

| Cost | Who pays | Figure |
| --- | --- | --- |
| The lane pointer in `nish_wait` | every async program, for each wait slot | 48 to 56 bytes, by `sizeof` on Linux x86-64 |
| A chain walk in `cancelled()` and the two guards | every async program; outside a lane it is one load and one test | not measured |
| Saving the lane round a task's first resume | every program that spawns a call that waits | not measured |
| A lane record | each call of an all-`Result` `awaitAll` or a `raceAll` | 16 bytes of frame |
| The winner's position | a `raceAll` | 4 bytes of frame, and one test where each call ends |
| Enter, leave and the answer test | the same joins | not measured |
| The cancel's scan | a join that cancels | linear in the wait slots |
| `runtime-async.c`'s `.text` | every async program | S2 48 bytes, S4 160 bytes |

`runtime-async.c` was 4,372 bytes on 2026-12-16, and S2 took it to 4,420
and S4 to 4,580 ([wp7-runtime.md](wp7-runtime.md)), under a ceiling of 4,608
(`RUNTIME_ASYNC_TEXT_BUDGET` in `tests/runtime-budgets.js`), which leaves
28 bytes. S5 changed no code there.

No check runs the kqueue paths of `runtime-async.c` today: the macOS job that
would is switched off in `ci.yml`. The `windows` section runs the `_WIN32` ones,
under Wine and natively, but its programs wait on sockets only and reach none of
the `_WIN32` `Failed` rows above (ASYNC-23 in
[the security record](security/async.md)). Both get the same changes at the
matching sites, and the security record says which of them were not run.

## Decisions

The owner answered these on the issues. They replace the "Decision needed" text
and the questions [#3058](https://github.com/amritk/nish/issues/3058) still
carries.

- **The two bounded waits change in place, as a 0.x breaking change.** Owner,
  2026-12-21, on #3058 and #3059. Asked: change `readableWithin` and
  `writableWithin`, or add outcome waits beside them.
- **`WaitOutcome` is imported from `nish:async`.** Owner, 2026-12-21, on #3058.
  Asked: import it, or make it a global like `FailureCode`.
- **There is one join, `awaitAll`; when every call answers a `Result` it
  cancels its other lanes on the first `Err`.** Owner, 2026-12-21, on #3058 and
  #3061. Asked: change `awaitAll`, add `tryAwaitAll`, or have no public form.
- **`raceAll` answers the winner's position and every answer.** Owner,
  2026-12-21, on #3058 and #3062. Asked: every answer, or the winner's alone.

The approved plan assumes these:

- The `std/` callers ([#3060](https://github.com/amritk/nish/issues/3060)) are
  built with S2 in one PR, because the first decision puts the break and its
  callers together.
- An all-`Result` `awaitAll` is refused under `--emit-ts`, not written as
  `Promise.all`. A program that exports one to TypeScript today stops
  exporting.
- A bounded wait's answer used as a condition is refused with a message naming
  the comparison.

This note adds two more, both from the spike and both S2's to build:

- `nish/async` written directly is refused, as `nish/secret` is.
- An import of `WaitOutcome` is refused under `--emit-ts`.

It also settles two cases the plan leaves open, both for S4:

- A spawned function that cannot suspend keeps its caller's lane, because it is
  a call and not a task.
- `orReturn()` in the arguments of any call after a join's first is refused, in
  a plain join too. `raceAll` is held to the same rule.

## Out of scope

- Any change to what `readable`, `writable` or `sleep` answers, or deprecating
  them.
- New error codes in `std/net/postgres-async.ts`, and any change to
  `std/net/serve.ts`.
- Cancelling spawned tasks with the task that spawned them, stopping a lane
  that does not wait, and a tree of causes.
- wasm32, which refuses `async` (NL2652), and an implementation of any of this
  for Node.
