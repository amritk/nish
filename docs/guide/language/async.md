# Async functions

An `async` function is one that may wait — on a socket, a timer or another
`async` function — while the rest of the program carries on. Nish writes it as
TypeScript does, with `async`, `Promise<T>` and `await`, but it never lets a
promise become a value: every `await` is on a call, written where the call is
made. That is what lets the compiler know, before the program runs, how much
memory each waiting task needs. The rules are in the reference under
[Async functions](../../reference/language/declarations.md#async-functions-async-and-await).

## Writing one

The return type is `Promise<T>`, with the answer `T` inside it
(`Promise<void>` for none). Inside, `await` a call to another `async`
function and use its answer. `main` may be `async` too: the program runs it to
its end, then runs every task it started until none is left waiting, and exits
with its answer. A `main` that awaits nothing is called like a plain one, and
the tasks it started run after it returns.

A call that can fail answers `Promise<Result<T, E>>`. There is no `throw` and
no rejected promise: read the `Result` after the `await`, as you would any
other ([Errors and `Result`](errors.md)):

<!-- nish:ok -->
```ts
const parsePort = async (s: string): Promise<Result<i32, string>> => {
  if (s.length === 0) {
    return Err("empty");
  }
  return Ok(8080);
};

export const main = async (): Promise<i32> => {
  const port = await parsePort("8080");
  if (port.isErr()) {
    console.log(port.error);
    return 1;
  }
  console.log(port.value);
  return 0;
};
```

An answer that cannot fail is a plain `Promise<T>`:

<!-- nish:ok -->
```ts
const double = async (x: i32): Promise<i64> => {
  return toI64(x) * 2;   // twice any i32 fits an i64
};

export const main = async (): Promise<void> => {
  const a = await double(3);
  let b: i64 = 0;
  b = await double(21);
  console.log(`${a} ${b}`);   // 6 42
};
```

A top-level `function` or an arrow may be `async`. A method may not, because a
task never keeps a `this`.

## Where `await` goes

`await` is written at the top of a statement: on its own, as a `const` or
`let` initializer, after `return`, or on the right of a plain `=`. Inside
anything larger — an argument, a condition, an arithmetic operand — it is
refused, so bind the answer to a name first:

<!-- nish:err NL2642 -->
```ts
const load = async (id: i32): Promise<i32> => {
  return id;
};

const run = async (): Promise<void> => {
  console.log(await load(1));
};

export const main = (): i32 => 0;
```

Write `const n = await load(1);` and then `console.log(n);`.

## A promise is never a value

A call to an `async` function is awaited where it is made. You cannot keep it
in a variable to await later, pass it to a function, or chain `.then` on it,
and `Promise<T>` cannot be the type of a parameter, a field or a local:

<!-- nish:err NL2645 -->
```ts
const load = async (id: i32): Promise<i32> => {
  return id;
};

const run = async (): Promise<void> => {
  load(1);
};

export const main = (): i32 => 0;
```

`Promise.all` and `for await` are refused for the same reason. To wait on
several calls at once, or start one without waiting, use `nish:async`.

## `awaitAll` and `spawn`

The built-in module `nish:async` holds these and the waits below, each
available only through the import:

- `awaitAll(f(x), g(y))` runs two to eight calls together and waits for all of
  them. Its answers are bound one name per call:
  `const [a, b] = await awaitAll(f(x), g(y));`.
  Each call that waits keeps its memory apart from the others', so calls that
  hold large arrays or strings across an `await` cannot disturb each other.
  When every call answers a `Result`, the first to fail
  [cancels the others](#when-one-call-fails).
- `raceAll(f(x), g(y))` takes the same calls and cancels the rest when the
  [first one ends](#the-first-to-end).
- `spawn(f(x))` starts `f` as a task of its own and does not wait for it.
  Nothing reads its answer, so `f` answers `void`, or a `Result` it reports
  itself.

<!-- nish:ok -->
```ts
import { awaitAll, spawn } from "nish:async";

const price = async (id: i32): Promise<i64> => {
  return toI64(id) * 100;
};

const report = async (a: i64, b: i64): Promise<void> => {
  console.log(`${a} ${b}`);
};

export const main = async (): Promise<void> => {
  const [a, b] = await awaitAll(price(1), price(2));
  spawn(report(a, b));   // 100 200
};
```

### When one call fails

If every call of an `awaitAll` answers a `Result`, the first one to answer
`Err` cancels the others, because their answers are usually no longer wanted:

<!-- nish:ok -->
```ts
import { awaitAll, sleep } from "nish:async";

const load = async (ms: i32): Promise<Result<i32, string>> => {
  const slept = await sleep(ms);
  return slept ? Ok(ms) : Err("cancelled");
};

const fail = async (): Promise<Result<i32, string>> => {
  await sleep(1);
  return Err("not found");
};

export const main = async (): Promise<void> => {
  const [a, b] = await awaitAll(load(60000), fail());
  if (a.isErr()) {
    console.log(a.error);   // cancelled
  }
  if (b.isErr()) {
    console.log(b.error);   // not found
  }
};
```

This ends after a millisecond, not a minute.

- A cancelled call is told, not stopped. The wait it is in answers at once
  (`false` from `sleep`, `readable` and `writable`, `WaitOutcome.Cancelled` from
  the bounded waits), its later waits do not wait, `cancelled()` is `true` in
  it, and it goes on to its own `return`.
- `awaitAll` still waits for every call to return, and you still get every
  answer. A call that had finished keeps the answer it gave.
- Only the calls of that `awaitAll`, and the calls they await, are cancelled.
  The function that wrote it carries on, and so does a task one of them
  started with `spawn`. A spawned function with no `await` in it is not a task:
  it runs at once, inside the call that spawned it, so `cancelled()` reads
  `true` there too once that call is cancelled. The exception is a Node addon:
  an exported `async` function that itself calls `spawn` is a task there, with
  or without an `await`.
- To let the others run to their end, make one call answer something other
  than a `Result`: then nothing is cancelled.

`orReturn()` is refused in the arguments of any call but the first (NL2962),
because it would return while the calls before it are still running. Bind the
value on a line before the `awaitAll`:

<!-- nish:err NL2962 -->
```ts
import { awaitAll } from "nish:async";

const parse = (text: string): Result<i32, string> => {
  return text === "1" ? Ok(1) : Err("not one");
};

const load = async (id: i32): Promise<Result<i32, string>> => {
  return Ok(id);
};

const both = async (text: string): Promise<Result<i32, string>> => {
  const [a, b] = await awaitAll(load(1), load(parse(text).orReturn()));
  return a.isOk() ? b : a;
};

export const main = async (): Promise<i32> => {
  const r = await both("1");
  return r.isOk() ? 0 : 1;
};
```

### The first to end

`raceAll` runs two to eight calls together and cancels the others as soon as
one of them ends. It answers which one that was, then every call's answer:

<!-- nish:ok -->
```ts
import { raceAll, sleep } from "nish:async";

const lookup = async (ms: i32): Promise<string> => {
  const slept = await sleep(ms);
  return slept ? "found" : "gave up";
};

const expires = async (ms: i32): Promise<boolean> => {
  return await sleep(ms);
};

export const main = async (): Promise<void> => {
  const [first, answer, expired] = await raceAll(lookup(60000), expires(10));
  if (first === 1) {
    console.log(`timed out: ${answer}, ${expired}`);   // timed out: gave up, true
  }
};
```

- The first name is the position of the call that ended first, an `i32` counted
  from 0. The rest are the answers, one name per call, and they may differ in
  type.
- A race against a timer is a timeout. `sleep` is a wait and not one of your
  `async` functions, so it goes inside one, as `expires` shows.
- Ending is what wins. A call that answers `Err` first wins the race.
- Every call still runs to its own `return`, and is
  [told, not stopped](#when-one-call-fails), as in an `awaitAll` that cancels.
  The answer of a call that lost is what it returned once it was told.
- A call that never waits ends before the calls after it start. It wins unless
  a call before it has already ended, and the calls after it still run, with
  `cancelled()` already `true`.
- When two calls end at the same moment, the one written first wins.
- `orReturn()` in a later call's arguments is refused here too (NL2962).

## Waiting on a timer or a socket

Three more functions in `nish:async` are where a task actually waits. Each is
written only as `await f(...)`, and while it waits the other tasks run:

| Call | Waits until | Answers |
| --- | --- | --- |
| `await sleep(ms)` | `ms` milliseconds have passed | `true`; `false` at once for a negative `ms` |
| `await readable(fd)` | the descriptor has data, or its peer closed it | `true`; `false` at once for a descriptor it cannot wait on |
| `await writable(fd)` | a write to the descriptor would not block | the same |

A descriptor is the number `nish:net` hands back for a socket. After
`readable` answers `true`, read the socket as you would anywhere else. Tasks
woken together resume in the order their sockets became ready, then their
timers, earliest first.

<!-- nish:ok -->
```ts
import { sleep, spawn } from "nish:async";

const tick = async (label: string, ms: i32): Promise<void> => {
  await sleep(ms);
  console.log(label);
};

export const main = async (): Promise<void> => {
  spawn(tick("second", 20));
  spawn(tick("first", 5));
  await sleep(40);
  console.log("done");
};
```

It prints `first`, `second`, then `done`. The program exits once `main` has
returned and no task is waiting. `readable` and `writable` have no deadline:
a socket whose peer never sends and never closes keeps its task, and the
program, waiting. `readableWithin(fd, ms)` and `writableWithin(fd, ms)` give
up after `ms` milliseconds, and answer a `WaitOutcome` that says how the wait
ended:

| Answer | The wait ended because |
| --- | --- |
| `WaitOutcome.Ready` | the socket is ready |
| `WaitOutcome.TimedOut` | `ms` milliseconds passed |
| `WaitOutcome.Cancelled` | the task was cancelled, below |
| `WaitOutcome.Failed` | the wait could not be made, as on a closed socket |

<!-- nish:ok -->
```ts
import { readableWithin, WaitOutcome } from "nish:async";
import { netRead } from "nish:net";

const greet = async (fd: i32): Promise<void> => {
  const outcome = await readableWithin(fd, 500);
  if (outcome === WaitOutcome.TimedOut) {
    console.log("nothing in half a second");
    return;
  }
  if (outcome !== WaitOutcome.Ready) {
    console.log("cancelled, or a socket that cannot be waited on");
    return;
  }
  const buf: u8[] = new Array<u8>(4);
  console.log(netRead(fd, buf, 0, 4));
};

export const main = async (): Promise<void> => {
  await greet(0);
};
```

The answer is not a `boolean`, so `if (outcome)` does not compile: compare it
with the outcome you want. `TimedOut` says the time
passed, not that nothing had arrived: data that comes just as the limit passes
can still be answered `TimedOut`.

When the system cannot make the poller these waits use, the wait fails at
once, and when the poller's own wait fails, every task waiting on a socket
wakes: `readable` and `writable` answer `false`, the bounded two
`WaitOutcome.Failed`, and the timers keep running.
Treat that as you would a closed socket. None of the four is a [panic site](../../reference/language/semantics-decisions/panic-sites.md),
so a program that awaits one builds without `--allow-panics`.

A task can also be cancelled. `taskId()` answers the running task's handle;
`cancel(handle)` cancels it now and `cancelAfter(handle, ms)` later. A
cancelled task is not stopped mid-line: every wait it is parked on, and every
one it makes later, answers at once, so it runs on to its end. `sleep`,
`readable` and `writable` answer `false`, and `cancelled()` tells the task
why; a bounded wait answers `WaitOutcome.Cancelled`. `main` is never
cancelled. Because those waits answer at once, a loop that awaits must stop
when one answers `false` or `WaitOutcome.Cancelled`, or when `cancelled()` is
true: it would otherwise run without ever giving way to
another task.

<!-- nish:ok -->
```ts
import { cancelAfter, cancelled, sleep, spawn, taskId } from "nish:async";

const nap = async (): Promise<void> => {
  cancelAfter(taskId(), 10);
  const slept = await sleep(1000);
  console.log(`slept ${slept}, cancelled ${cancelled()}`);
};

export const main = async (): Promise<i32> => {
  spawn(nap());
  return 0;
};
```

`sleep`, `readable` and `writable` are not values: calling one without
`await` is refused.

<!-- nish:err NL2671 -->
```ts
import { sleep } from "nish:async";

const run = async (): Promise<void> => {
  sleep(10);
};

export const main = (): i32 => 0;
```

## What `spawn` may pass

A spawned task can outlive the function that started it, so its arguments must
outlive it too. A number, a `boolean` or an enum is copied, and a `string` is
copied for the task. An object, an array, a `Map` or a `Set` is shared: the
task works on the spawner's own, and the spawner keeps it alive for as long
as any task holds it.

<!-- nish:ok -->
```ts
import { sleep, spawn } from "nish:async";

class Latest {
  value: i32 = 0;
}

const record = async (latest: Latest, n: i32): Promise<void> => {
  await sleep(n);
  latest.value = n;
  console.log(latest.value);   // 5, then 10
};

const start = async (): Promise<Latest> => {
  const latest = new Latest();
  spawn(record(latest, 5));
  spawn(record(latest, 10));
  return latest;
};

export const main = async (): Promise<void> => {
  const latest = await start();
  await sleep(20);
  console.log(latest.value);   // 10: both tasks wrote main's object
};
```

A task's own memory is given back when it ends, so it may store numbers into
what it shares, but not an object or a string it made, and it may not grow a
shared array, `Map` or `Set`. That holds through a call too: a function or
method handed both a shared object it writes into and a string or object the
task made is refused, as it may keep the one in the other:

<!-- nish:err NL2609 -->
```ts
import { spawn } from "nish:async";

class Box {
  label: string = "";
}

const rename = async (box: Box, n: i32): Promise<void> => {
  box.label = `task ${n}`;
};

export const main = async (): Promise<void> => {
  spawn(rename(new Box(), 1));
};
```

<!-- nish:err NL2615 -->
```ts
import { spawn } from "nish:async";

const add = async (xs: i32[], n: i32): Promise<void> => {
  xs.push(n);
};

export const main = async (): Promise<void> => {
  spawn(add([1, 2, 3], 4));
};
```

Nor may the task keep a shared object in memory of its own: putting it into
a new object, an array, a `Map` or a `Set` the task made is refused (NL2610),
since the task could then store its own memory into the shared object through
what it built. Read and update the shared object in place instead:

<!-- nish:err NL2610 -->
```ts
import { spawn } from "nish:async";

class Tally {
  hits: i32 = 0;
}

const keep = async (tally: Tally, n: i32): Promise<void> => {
  const all: Tally[] = [tally];
  all[0].hits = n;
};

export const main = async (): Promise<void> => {
  spawn(keep(new Tally(), 1));
};
```

A function argument is a top-level function or an arrow written at the call.
The arrow may read locals of the function it is written in when each is a
number, a `boolean`, an enum, or an object or array the task could be handed
itself; the task then shares that object as it would an argument. A capture
of anything else, such as a `string`, is refused (NL2690): pass it to the task
as an argument of its own. Any other argument, such as an `Item | null`, is
refused (NL2673); pass the value itself.

<!-- nish:ok -->
```ts
import { sleep, spawn } from "nish:async";

class Board {
  last: i32 = 0;
}

const later = async (handle: (n: i32) => Promise<void>, n: i32): Promise<void> => {
  await sleep(n);
  await handle(n);
};

export const main = async (): Promise<i32> => {
  const board = new Board();
  spawn(later(async (n: i32): Promise<void> => {
    board.last = n;
  }, 5));
  await sleep(20);
  console.log(`${board.last}`); // 5
  return 0;
};
```

An arrow that reads a `string` of its spawner is refused, since the string is
the spawner's and the task may run after it returns:

<!-- nish:err NL2690 -->
```ts
import { sleep, spawn } from "nish:async";

class Board {
  hits: i32 = 0;
}

const later = async (handle: (n: i32) => void, n: i32): Promise<void> => {
  await sleep(n);
  handle(n);
};

export const main = async (): Promise<i32> => {
  const board = new Board();
  const label = `run ${board.hits}`;
  spawn(later((n: i32): void => {
    board.hits = board.hits + label.length + n;
  }, 5));
  await sleep(20);
  return 0;
};
```

The arrow runs in the task, so it follows the task's rules for what it
captured: it may change its numbers and call its methods, but storing a
string or object it made into the captured object, or growing an array of
it, is refused (NL2609, NL2615), as is spawning a further task with it
(NL2689).

A shared object may not hold anything its spawner frees, wipes or closes on
its own schedule: a `Region`, a `Secret`, a handle a `using` block closes,
or a lock, scope, guard or channel of `nish/threads`. The spawn names the
part it found (NL2691); pass the task the numbers or strings it needs
instead.

<!-- nish:err NL2691 -->
```ts
import { sleep, spawn } from "nish:async";
import { Region, region } from "nish:region";

class Box {
  r: Region<i32[]>;
  constructor(r: Region<i32[]>) {
    this.r = r;
  }
}

const build = (): i32[] => {
  const xs: i32[] = [1, 2, 3];
  return xs;
};

const later = async (box: Box): Promise<void> => {
  await sleep(5);
};

export const main = async (): Promise<void> => {
  spawn(later(new Box(region(build))));
};
```

Each spawned task has memory of its own, which is given back when the task
finishes, so a long-running program does not grow with every task it has run.

## Reading a shared object in place with `lend`

`lend(x)` from `nish:async` hands a callee, or a holder built around it,
the very object the task was given, with no copy. The lent object stays its
spawner's, lent only while the task runs: the task may read it, write
numbers into it, and copy strings and numbers out of it. It may not keep the
object: storing it in a field or array of the task's own, or pushing it into
one, is refused, because a later write through that holder would reach the
spawner's object.

<!-- nish:ok -->
```ts
import { lend, sleep, spawn } from "nish:async";

class Note {
  counts: i32[] = [];
  seen: i32 = 0;
}

const tally = (n: Note): i32 => n.counts.length;

const read = async (note: Note): Promise<void> => {
  note.seen = tally(lend(note));
};

export const main = async (): Promise<i32> => {
  const note = new Note();
  note.counts.push(3);
  spawn(read(note));
  await sleep(1);
  console.log(`${note.seen}`); // 1
  return 0;
};
```

A callee that stores a pointer into the lent object, grows it, or answers
something the task then stores into is refused (NL2822): what it stores
lives in the task's memory, which is given back when the task ends, while
the object is still its spawner's. `lend` takes one object or array; a
number, `boolean`, enum or `string` is copied for the task anyway (NL2693).
[`nish/net/serve`](../using-nish/async-server.md) reads each request this
way.

<!-- nish:err NL2822 -->
```ts
import { lend, spawn } from "nish:async";

class Note {
  bytes: u8[] = [];
}

const fill = (n: Note): void => {
  n.bytes = [1, 2, 3];
};

const task = async (note: Note): Promise<void> => {
  fill(lend(note));
};

export const main = async (): Promise<void> => {
  spawn(task(new Note()));
};
```

## No recursion through `await`

An awaited call's memory sits inside its caller's, so a function that awaits
itself, directly or through others, would need memory without end. It is
refused; write it as a loop:

<!-- nish:err NL2648 -->
```ts
const countdown = async (n: i32): Promise<void> => {
  if (n > 0) {
    await countdown(n - 1);
  }
};

export const main = (): i32 => 0;
```

## Passing an `async` arrow

A function-typed parameter whose type answers `Promise<T>` takes an `async`
arrow or an `async` function, and the function that receives it awaits each
call. A plain function cannot go there, and an `async` arrow cannot go where
the type answers a plain value.

<!-- nish:ok -->
```ts
const twice = async (f: (n: i32) => Promise<string>): Promise<string> => {
  const a = await f(1);
  const b = await f(2);
  return `${a}, ${b}`;
};

export const main = async (): Promise<void> => {
  const both = await twice(async (n: i32): Promise<string> => `call ${n}`);
  console.log(both);   // call 1, call 2
};
```

## Exporting one to Node

In a [Node addon](../using-nish/interop.md#exporting-an-async-function) an exported
`async` function runs until it and every task it spawned have ended, then answers.
Called as `<name>` it returns the plain value and blocks Node until then; called as
`<name>Async` it answers a promise and waits on another thread.

Each call runs apart from the others. Tasks take turns only with the tasks of their
own call, and a task cannot outlive the call that spawned it.

## Not on WebAssembly

A waiting task is resumed by the native event loop, which a WebAssembly
module does not have, so `async` is refused under `--target wasm32` and
`--profile wasi`.

## Where it differs from Node

The same file runs under Node, but tasks resume in a different order:

- An `await` on a call that finishes without waiting carries on at once;
  Node always yields to its microtask queue first.
- Waiting tasks resume in the order their sockets and timers become ready, not
  in Node's microtask order.
- `spawn(f(x))` starts `f` at once and runs it until it first waits on a
  socket or a timer before carrying on; Node runs `f` only to its first
  `await` and the rest after the current task yields. A task that never waits
  has finished, and printed, before `spawn` returns.
- A task does not give way until it awaits: one that computes for a long time
  holds up every other task, as it would in Node.
- Node keeps running while a timer or a socket is open; a Nish program exits
  once `main` has returned and no task is waiting on anything.
- There is no `throw`, so nothing is rejected: a call that can fail answers a
  `Result` or `null`, as any other Nish call does
  ([Errors and `Result`](errors.md)).

A program whose output does not depend on which task runs first prints the
same under both.

`nish --emit-ts` writes an async program as the async/await it already is, so
its output runs on Node's own and resumes in Node's order, as listed above.
`awaitAll` is `Promise.all` (unless every call answers a `Result`), `sleep` is a
`setTimeout`, and the written `entry.ts` waits for every task `spawn` started
before it exits, so none is cut off; only the order of what spawned tasks print
can differ ([Back to TypeScript](../using-nish/to-typescript.md)).

A program that waits on a socket with `readable` or `writable` cannot be written out that
way yet, and `nish --emit-ts` refuses it (NL4017); so does one that calls
`readableWithin`, `writableWithin`, `taskId`, `cancel`, `cancelled` or
`cancelAfter`, imports `WaitOutcome`, or has a `raceAll`, or an `awaitAll` whose
every call answers a `Result` (NL4018).
