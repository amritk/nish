# WP49: `async`/`await` on the server, and the TechEmpower top

**Status: D1 accepted; stages 1 to 5 built (stage 5 in parts 1 to 8, part 8
#1343), stage 6 measured, gate not met: re-measured on 2026-11-21 after
the in-place request read (design B, #2104), with 7 of the 11 cells
the gate then judged inside (`plaintext` 256, `json` 32 to 256, `db` 64 and 256), `plaintext`
1024/4096 and `json` 16 outside, and `json` 512 not judgeable; the in-place
read took 316 and 286 instructions a request off the async entry on
`plaintext` and `json`, narrowing its gap to the explicit entry by 314
and 289; re-measured on 2026-12-17 after the in-place start and the
router's block scan (#1637), with `json` 16 inside and `plaintext` 1024
and 4096 still outside, at −11.6% and −20.3% against −16.0% and −23.1%
before; and after serve's depth-first bursts (#3518), with the acceptance
rerun on `main` @ `529beaed6` putting `plaintext` 1024 outside in one of
two runs. The owner kept the unchanged `run.sh` as the judge on
2026-12-20 (#1637), so the gate stays unmet until `plaintext` 1024 is
inside (#3370) (§6, §10).** The language half — `async`,
`await`, `Promise<T>`, `spawn`, `awaitAll` and the frame lowering — compiles,
and runs on the executor that
waits on sockets and timers (stage 5, part 1), with async `fetch` (part 2),
tasks that share their spawner's objects (parts 3 and 8), `serve` (part 4), the
async Postgres pool (part 5), async `fetch` over TLS (part 6) and
cancellation (part 7). D1's condition does not hold yet: the async TFB entries
are still outside the explicit ones' noise band on `plaintext` and `json`
([BENCHMARKS.md](BENCHMARKS.md#techempower-the-gate-after-the-resume-build-wp49-stage-6)).
The anchors below are at `a9fcb8d`. [LANGUAGE.md](LANGUAGE.md) stays
normative; the API in this note beyond what it states is a proposal and is not
compiled by `npm test`. This note reopens
[wp24-async.md](wp24-async.md)'s refusal (§1 says why), and its decisions are
in §9. D1 was accepted on 2026-11-01, on one condition: an
`await` never blocks the process, and `async` costs the server nothing it
would not pay written by hand. §6's gate is how that condition is checked.

Two goals, one design:

1. **A server near the top of the TechEmpower Framework Benchmarks (TFB)**, on
   every test type, not just `plaintext` and `json`
   ([wp39-http-server.md](wp39-http-server.md) Part A).
2. **A server a TypeScript programmer can read on day one.** A route handler
   that calls another service writes `await fetch(url)` and goes on, and the
   process serves other requests until the answer arrives. (`fetch` itself
   cannot be imported beside `serve` yet: §2.)

The same mechanism serves both. TFB's database tests are won by servers that
keep many requests in flight per core and pipeline their queries to Postgres.
That is the waiting `await` writes down.

## 1. Why reopen WP24

WP24 refused `async` because "there is nothing to await" (§2), and when
`nish:net` arrived it answered with a loop the program owns (§8). That answer
holds for speed: the explicit loop is as fast as a server gets. It does not
hold for the second goal. Once a handler waits on something, the program
has to keep each request's state by hand, as `nish/net/handler`'s "a request
may be answered later" describes, and dispatch every completion itself. One
outbound call per route is manageable. Three in a row (auth, then a
lookup, then a write) means a hand-written state machine per route.
`async`/`await` makes the compiler write that state machine.

WP24 §4 lists what that costs. §5 below answers each item. Most of them go
away under three restrictions, all in §2: a promise is never a value, async
functions never recurse, and every task has a region of its own.

## 2. The language

TypeScript's syntax, with these restrictions:

- **`async` functions and `await`.** An `async` function is a top-level
  function or an arrow passed to a function-typed parameter. Its return type
  is written `Promise<T>`, and `Promise<T>` may appear nowhere else.
- **`await` takes a direct call to an `async` function.** Calling an `async`
  function anywhere else is refused, with one exception: the argument of
  `spawn` (below). So no expression ever has a promise type. There is no
  `.then`, no promise stored in a variable or field, and no promise in an
  array. WP24 §7 declined a user-nameable `Promise<T>`, and this keeps that
  decision.
- **`spawn(f(args))` starts a task** that runs `f` alongside the caller and
  is not awaited. The server uses it once per request. A task's answer is
  dropped, so its `T` must be `void` or a `Result` the program logs.
- **`awaitAll(f(a), g(b))` waits for a fixed number of calls at once.** This
  is WP24 §9.3's fixed-arity join: two to eight calls, each answer bound to a
  name of its own (`const [user, orders] = awaitAll(...)`). When every call
  answers a `Result`, the first `Err` cancels the others
  ([WP103](wp103-async-outcomes.md)). `raceAll` is the same join for the first
  call to end. An array of promises (WP24's A4) stays out.
- **No recursion through `async`.** A cycle in the call graph that runs
  through an `await` is refused. This is Rust's rule without `Box::pin`. It
  makes every task's frame a size the compiler knows (§3).
- **`async` spreads upward.** An `await` can only appear inside an `async`
  function, so a call reached from `main` makes `main` async:
  `export const main = async (): Promise<i32> => ...`. A program with no
  `async` function is unchanged, byte for byte (WP24 §4.5).

### Where it is not Node

The programmer sees TypeScript, but the resume order is not Node's. Stage 4
states these in LANGUAGE.md as declared differences, with the construct:

| Node | Nish |
| --- | --- |
| Every `await` yields to the microtask queue, even on a value that is already there | An `await` on a call that finishes without waiting returns at once. Nothing else runs in between |
| Microtasks run before I/O callbacks, in a defined order | Tasks resume in the order the kernel reports readiness, then by timer deadline |
| A rejected promise throws at the `await` | There is no `throw`. A failure is the call's `Result` or `null`, as every Nish call reports it |

A program whose output does not depend on how its tasks interleave prints
the same under Node and native. That covers every program with one task,
and every server whose responses depend only on their own request.
Differential cases are written that way. A program that races two tasks to
the same `console.log` is not an oracle test.

### What a handler looks like

```typescript
import { Request, Response, refuse, serve, ServeLimits } from "nish/net/serve"
import { RouterLimits, routerChecked } from "nish/net/router"
import { sleep } from "nish:async"

const HOME: i32 = 0
const USER: i32 = 1

const user = async (req: Request): Promise<Response> => {
  const id = req.paramNumber(0) // -1 unless the segment is a decimal number
  if (id < 0) { return new Response(400).text("the id is not a number") }
  await sleep(5) // stands in for a wait on a socket: other requests run meanwhile
  return new Response(200).json(`{"id":${id}}`)
}

const handle = async (req: Request): Promise<Response> => {
  switch (req.route) {
    case HOME: return new Response(200).text("Hello, World!")
    case USER: return await user(req)
    default: return refuse(req) // 404, or 405 with its Allow
  }
}

export const main = async (): Promise<i32> => {
  const table = routerChecked(new RouterLimits())
  if (table.isErr()) {
    console.error(table.error)
    return 1
  }
  const router = table.value
  router.add("GET", "/")          // HOME
  router.add("GET", "/users/:id") // USER
  return await serve(8080, router, new ServeLimits(), handle)
}
```

This is the entry as built: it compiles with `--allow-panics`, which the
panic sites `nish/net/serve` still keeps ask for. `user` cannot
`await fetch(...)` yet. `nish/net/fetch` and `nish/net/handler`, which
`nish/net/serve` is built on, each declare a class `HttpRequest`, so a program
that imports both is refused (NL3028). A server calls another service through
`nish/net/upstream`, on an explicit loop (§7), and an async handler awaits
the Postgres pool in `nish/net/postgres-async`.

`serve` takes `handle` as a function-typed parameter, so `serve` is
instantiated with `handle` as its callee
([LANGUAGE.md](LANGUAGE.md#function-parameters)): no function value and no
indirect call. The route table is the `switch`, as in `nish/net/router`
today. A handler cannot be stored in the router: a function can be a value
([LANGUAGE.md](LANGUAGE.md#function-references)), but an `async` one cannot
(NL2727), because its call is a promise.

## 3. The lowering: a state machine per task, sized at compile time

This is rustc's arrangement, as WP24 §3b measured it and §9.3 named it. The
front end writes the state machine, and LLVM sees ordinary code:

- **Each `async` function becomes a frame struct and a resume function.** The
  frame holds the locals that are live across an `await`, plus a state
  number. Resuming is a `switch` on that number, and each `await` is a
  `return PENDING` after the frame is saved.
- **An awaited callee's frame is nested inside its caller's.** Frames at
  different `await`s share space, as a union does. Because async functions
  never recurse (§2), a task's whole tree of frames is one block whose size
  the compiler knows. `spawn(handle(req))` takes that block from a slab of
  that size, which grows to the peak number of requests in flight and is then
  reused. **No allocation per request once warm**, the discipline
  `tests/link/net_handler` pins today.
- **The executor calls no function pointer.** The compiler knows every
  `spawn` site, so the executor resumes a task through a generated `switch`
  on its kind (one case per spawned function). This keeps WP24's whole-program
  rule: no indirect call, and the fixpoint sees every callee.
- **Attributes.** WP24 §4.3 holds. A function with an `await` loses
  `willreturn`, and its saved locals lose `readonly`. A function without an
  `await` keeps everything it has today, even when an async function calls it.
- **Under `--profile debug`, frames are the same slabs.** WP24 §3a's worry
  was LLVM's `coro.elide` running only at `-O2`. Here the front end lays out
  the frames, so the cost model is the same in both profiles.

## 4. The runtime: one executor per process

**One thread per process, and one process per core.** The executor runs on
the thread that runs `main`. `nish/net/prefork` (WP42) gives the cores,
exactly as today. Tasks never move between threads or processes. A task that
waits holds no thread, so the process serves its other requests in the
meantime. Spreading load across processes is §6's job, not the executor's.
A Node addon is the exception: an exported `async` function runs on whichever
thread calls it, and each such thread has its own executor (WP97 S15,
[security/async.md](security/async.md)).
That is the thread-per-core shape the fastest TFB entries use. Since tasks
in a process take turns and never run at once, module state needs no lock
between two `await`s, as in Node.

**What a task can wait on.** Everything reduces to three primitives in a new
`nish:async` builtin module:

| Primitive | Waits for |
| --- | --- |
| `await readable(fd)` | the descriptor has bytes, or a hang-up |
| `await writable(fd)` | the descriptor can take bytes |
| `await sleep(ms)` | a deadline on the executor's timer heap |

Everything else is ordinary Nish in `std/`, written as `async` functions over
those three and the sans-IO codecs that already exist:

- `fetch` drives `nish/net/http1-client-codec`'s request writer and response
  parser;
- the Postgres pool drives `nish/net/postgres`;
- `serve` drives `nish/net/handler`'s machinery;
- DNS drives `nish/net/dns-resolver`.

Every one of those codecs was written sans-IO so that something could drive
it from a loop. The executor is that loop.

**The loop is `pollWait`.** An epoll (kqueue on Darwin) entry carries a task
index and a generation, so a completion for a task that has since finished
is dropped. That is the same generation rule `nish/net/handler` uses for a
late answer. The executor is a runtime unit of its own, `runtime-async.c`,
linked only into a program that has an `async` function, with its own
`tests/runtime-budgets.js` ceiling.

**Cancellation.** A task is cancelled when its client hangs up, its deadline
passes, or the server shuts down. Cancellation never drops a frame halfway.
Every `await` the task is parked on, and every later one, answers at once
with the call's own failure value. The task then runs to its end, its
`using` bindings are disposed, and its region is freed. Without `throw`,
nothing unwinds, so this is the only safe kind.

**A panic still ends the process.** Nothing unwinds, so one task's panic
takes down that worker, and `nish/net/prefork` starts another. This is
WP42 §1's crash-isolation argument, unchanged.

**wasm.** `--profile wasm` refuses `async` until a host loop is designed
(WP24 §4.6). Under Node ([RUN_UNDER_NODE.md](RUN_UNDER_NODE.md)), the
emitted TypeScript runs on Node's own loop.

## 5. Memory: a region per task

WP24 §9.2 is the hard item. The arena brackets automatic scopes with
`nish_arena_mark` and `release` and assumes nothing else allocates in
between. A suspended task breaks that assumption: while it waits, other
tasks allocate in the same arena.

**The answer is to give each task its own region**
([wp46-long-running-memory.md](wp46-long-running-memory.md), §2.1). While a
task runs, its allocations go to its region. When it finishes, the region is
freed. Inside one task, mark and release are contiguous again, because only
that task allocates in its region. So the brackets and the call-site reclaim
keep working unchanged within a task. This also gives a long-running server
WP46's bound for free: memory follows the requests in flight, not the
requests served. Freed region chunks go back to a free list, so a warm
server makes no `malloc` per request.

A value a task stores where it outlives the task, such as module state or a
cache, must not point into the task's region. The region rules of
`nish:region` (NL2609 through NL2618, `src/features/region/rules.ts`) refuse that for
`region(...)` blocks, and a task is a region block whose extent ends at the
task's end: the same walk judges a spawned function's body against the
objects it was handed ([Stage 5, part 3](#stage-5-part-3-a-task-reaches-what-its-spawner-owns)).
A program that wants a value to outlive the task copies it out.

**So this work package waits for WP46 stages 1 and 2.**

## 6. TFB: what the top takes

What we have today, on one core of a shared 4-vCPU VM
([BENCHMARKS.md](BENCHMARKS.md#techempower-json-and-plaintext), 2026-10-21,
wrk on the same machine):

- **`plaintext`, 16 deep:** 324k req/s at 256 connections. uWS reaches 412k
  and fasthttp 380k on the same machine. The noise band is 1.0%.
- **`json`:** 89k req/s at 256 connections.
- **The other test types** (`db`, `query`, `update`, `fortune`,
  `cached-query`) are not built. `nish/net/postgres` has the protocol,
  pipelining included, and connects over TCP and Unix sockets, but it has no
  pool and no carrier yet (WP39 E6).

TFB ranks each test type, and five of the seven read the database. In order
of what they move:

1. **Postgres pipelined across requests.** The strongest `db`, `query` and
   `update` entries keep a few connections per core and send queries from
   many requests in flight down each connection before one Sync. They
   prepare statements once and read results in binary. In this design that
   is the Postgres pool of §4: a task's `await pool.query(...)` joins the
   connection's next batch. This needs tasks, so it needs §2–§5, or the
   explicit-loop fallback in §7.
2. **Every core, evenly.** Pin each prefork worker to its own core
   (`sched_setaffinity`, which prefork does not do today). Steer each
   connection to the worker on the core whose queue received it
   (`SO_INCOMING_CPU`, or a `SO_ATTACH_REUSEPORT_CBPF` program), so a packet
   and its handler stay on one core's cache.
3. **The `plaintext` gap to uWS** is closed for the explicit entry. After
   the codec, head and codegen stages of #1416 it serves 1.63M to 1.76M
   `/plaintext` req/s at 256 connections, 2.2× to 2.4× `uws` and 2.0× to
   2.2× `go-fasthttp`, each one process on one core with wrk on the other
   three ([BENCHMARKS.md](BENCHMARKS.md#http1-codec-re-measured-after-the-codec-head-and-codegen-stages)).
   A request costs 3,883 instructions, down from 5,422 but over the 3,251
   target; `http1Next` holds 60% of them. The async entry is still 22% to
   37% behind the explicit one at 256 and 1024. `/json` got worse: 3% to
   19% slower in four cells from 128 to 512 connections, and 6% to 12%
   slower with a browser-shaped head at 256, each outside its band.
4. **`fortune`:** an HTML escape, a byte sort and one buffer reused per
   response (WP39 E8).
5. **A rig like TFB's.** Our numbers come from wrk sharing the machine with
   the server. Before any claim about rank, measure with the client on its
   own machine, at TFB's connection counts, against the same twins.

**The gate on `async` itself:** the TFB entry is written in the `async`
style of §2. It must stay inside the noise band of the same entry written
in the explicit style, on `plaintext`, `json` and `db`. If it does not, the
lowering is fixed before the feature ships. The explicit style stays
supported regardless.

**The gate, measured (2026-11-10).** `bench/techempower/run.sh` times both
pairs in one run; the figures are in
[BENCHMARKS.md](BENCHMARKS.md#techempower-the-async-entry-against-the-explicit-one-wp49-stage-6).
The async entry is 87–90% below the explicit one on `plaintext` at every
concurrency, 7–12% below on `json` at five of six (inside the band only at
256), and 42–91% below on `db`, `query`, `update` and `fortune`; only
`cached-query` at 256 connections is inside. What is known of the causes, as
far as the evidence goes (the `strace -c` tables and their commands are in
BENCHMARKS.md):

- **`plaintext`** has two shares. `serve` keeps one request per connection in
  flight, so a 16-deep pipelined burst runs as 16 tasks, and `HttpHandler`
  sends each answer as it ends: one `sendto` per request (44,857 for 43,646)
  where the explicit loop sends one per burst (25,379 for 402,880). How the
  loss splits between the two was not measured.
- **`json`** is not pipelined, so both entries send one answer per `sendto`,
  and sends do not explain it. The executor adds a fixed cost per turn:
  `nish_async_wait_fd` duplicates the descriptor (`fcntl(F_DUPFD_CLOEXEC)`) and
  adds it to epoll, `nish_async_fire` removes and closes it, and `serve` writes
  and drains a wake byte. At 64 connections that was about 400 turns and 0.1
  calls a request, too few for 7–12%. The rest is per-request CPU in user
  space, which was not profiled; the cause is open.
- **The database tests**, from the code and not from a trace: `PgAsyncPool`
  sends one query per connection at a time, and a task that finds every
  connection claimed sleeps (1 ms doubling to 16 ms) rather than waking on a
  release.

Closing them starts with a batched or pipelined `serve` (more than one request
of a connection in flight, its answers sent in one write), a profile of `json`'s
per-request path, and a pipelined, wake-on-release pool.

**The gate, re-measured (2026-11-11), after the fixes.** #1378 made `serve`
answer a pipelined burst in one write, and #1379 made the async Postgres pool
pipeline queries across tasks and wake a waiter on a release. The same `run.sh`
on `main` at `e523e14`
([BENCHMARKS.md](BENCHMARKS.md#techempower-the-async-entry-re-measured-after-the-serve-and-pool-fixes-wp49-stage-6))
gives, per test of the gate, the async entry against the explicit one:

| test | async vs entry (median) | band | verdict | 2026-11-10 |
| --- | --- | --- | --- | --- |
| `plaintext` | −33.3, −32.0, −38.3, −70.9%* at 256, 1,024, 4,096, 16,384 | 0.1–8.3% | outside at all four | −86.6 to −89.7% |
| `json` | −2.5, −4.1, −6.2, −7.4, −6.3, −17.1% at 16 to 512 | 0.5–2.5% | outside at all six | −7.3 to −12.4%, and −1.5% at 256 on a 10.2% band |
| `db` | −74.2, −79.4% at 64, 256 (−61.7% at 16, not judged) | 3.1, 5.7% (58.3% at 16, bimodal) | outside at 64 and 256 | −90.0, −90.5% at 64, 256 |

So **stage 6 is measured and its gate is not met, and D1's condition does not
hold yet.** Outside the gate, `updates` is now inside at all three
concurrencies, `query` and `cached-query` at the lower ones, and `fortune`
nowhere. What remains, per test, and what is known of its cause:

- **`plaintext`: 32–38% at 256 to 4,096 connections, 71% at 16,384.** The
  send gap is gone: async now makes about one `sendto` per pipelined burst, as
  the explicit loop does (18,943 for 301,616 requests, against 20,440 for
  326,288). The rest is CPU per request in user space. The 16,384 cell also
  had wrk read errors in every async round, cause not looked into.
- **`json`: 2.5–17.1%, outside at every concurrency.** About 0.07 more system
  calls a request than the explicit entry, so the cause is CPU per request in
  user space; the profile below ranks it.
- **`db`: 74–79% at 64 and 256 connections.** The 16-connection band is
  bimodal (the explicit builds landed at about 23–30k or 72–75k, the async
  entry at 28k), so that cell is not judged. The async entry falls as connections rise (27.8k → 21.6k
  from 16 to 256) where the explicit entry climbs (72.5k → 105.0k). The
  seated pool takes at most 8 statements per connection, each with its own
  Sync; the profile below ranks what each statement costs at 64 connections.
  `fortune` falls the same way (32.1k → 17.2k), the regression #1379 had
  recorded at 64 connections and more, cause open.

**The profile (2026-11-11).** `bench/techempower/profile.sh` measured one
request of each entry on `main` at `0e338d83`
([BENCHMARKS.md](BENCHMARKS.md#techempower-where-the-async-entrys-time-goes-a-profile-wp49-stage-6),
which has the tables, the top frames and the method). Instructions per
request (Ir) are from callgrind and the top user-space frames from
`perf record -e cpu-clock:u`; system calls per request are from `strace -c`.

| test | Ir per request, explicit → async | system calls per request | CPU µs per request |
| --- | --- | --- | --- |
| `plaintext` (256, 16 pipelined) | 5,419 → 11,662 (+6,243) | 0.132 → 0.137 | 0.93 → 1.58 |
| `json` (64) | 6,614 → 13,153 (+6,539) | 2.037 → 2.116 | 7.37 → 8.13 |
| `db` (64) | 11,017 → 37,229 (+26,212) | 2.100 → 24.008 | 9.96 → 39.70 |

The HTTP codec (`http1Next`, `http1TakeLine`, `http1WriteResponseHead`) costs
the same on both sides. The causes, ranked by the Ir per request each
accounts for (self Ir, netted against the explicit side; plaintext's figure,
then json's):

- **`plaintext` and `json`, for fix-serve.** Net of the explicit loop's own
  dispatch (`TfbServer.resume`, `nish_main`: 655 and 919), the five account for
  about 6,000 of 6,243 and 6,270 of 6,539.
  1. `serveTask` (`std/net/serve.ts`) copies the request into a new
     `HttpRequest` and the answer back into its slot a byte at a time: 3,158
     and 3,428. On `plaintext`, about 1,880 of it is the head copy, 220 the scan
     for the head's end, 225 the spans, 190 the body copied back and 160 the
     content type copied a character at a time.
  2. The `HttpHandler` layer (`std/net/handler.ts`: `drive`, `start`, `write`,
     `end`, `enqueue`, `settle`, `flush`, and the `Http1Server` calls they
     make): 1,313 and 1,596.
  3. `serveOn`'s pass over every slot after each turn, with `serveFreeSlot`'s
     scan and `serveType`'s byte compare (`std/net/serve.ts`): 690 and 896.
  4. The task per request and its memory (`nish_async_spawn`,
     `nish_async_done`, `malloc`/`free`, `nish_arena_release`): 707 and 704.
  5. `Router.match` and `Router.walk` (`std/net/router.ts`), which the explicit
     entry does not run, comparing the path a byte at a time: 789 and 562.
- **`db`, for fix-pool** (3 and 4 are `serve`'s and go with fix-serve).
  Causes 1, 3, 4 and 5 are ranked by Ir. Cause 2 is kernel time with no Ir
  figure, so it is ranked by its system calls (strace) and CPU per request
  (`/proc`). Net of the explicit carrier's 1,300, the four with Ir account for
  about 20,200 of 26,212, and cause 2 accounts for most of the kernel time.
  1. `pgAsyncRead` (`std/net/postgres-async.ts`) zero-fills a fresh 8 KiB
     buffer (`PG_ASYNC_INPUT_SIZE`) per answer: `memset` is 8,360 Ir a request,
     22% of the async total. The answer is then copied twice a byte at a time,
     into `carried` in `pgAsyncAnswer` and into that buffer, about 1,400.
     About 9,800 in all.
  2. Two waits per statement: `pgAsyncPark` on the pool's wake pair (1.04 a
     request) and `pgAsyncTurn` on the Postgres socket (0.99), with `serveOn`'s
     own (0.71). The Postgres socket is also waited on, through `readable(fd)`,
     in `pgAsyncRead` when a read answers `EAGAIN`. These account for most of the 22 extra system calls a
     request: 6 `epoll_ctl`, 3 `fcntl`, 3 `close`, 2 `epoll_wait`, 3 more
     `sendto` and 4.9 more `recvfrom`, 1.9 of which answer `EAGAIN`. That is
     kernel time, most of 39.7 µs against 9.96, not Ir. What one wait costs was
     settled in #1374; the number of waits a statement takes is the pool's.
  3. `serveOn` scans every slot on every pass, and more slots are busy while
     tasks wait on Postgres: 5,690 self against 690 on `plaintext`. The
     `busy`/`done` and `busy`/`hungUp` checks, the loop, and the `hungUp` call
     into `HttpHandler` and `Http1Server` come to about 4,100.
  4. `serveTask`'s copies, as on `plaintext`: 3,988.
  5. The seat bookkeeping (`pgAsyncSkippable`, 4 calls a request, each a loop
     over `PG_ASYNC_MAX_DEPTH`; `pgAsyncSeat`, `pgAsyncSend`, `pgAsyncReady`,
     `pgAsyncTurn`, `pgAsyncScan`, `pgAsyncSignal`, `pgAsyncPark`): about 3,600,
     against the explicit carrier's 1,300 (`PgCarrier.next`,
     `PgCarrier.dispatch`, `TfbDb.turn`), so about 2,300 net.

So the next steps are fix-serve, for causes 1–5 of `plaintext` and `json`
and 3–4 of `db`, and fix-pool, for causes 1, 2 and 5 of `db`.

**The gate, re-measured (2026-11-12), after the profile-led fixes.** The
profile's causes were acted on in three PRs: #1421 for `serve` (bulk copies,
cached content types, and free, answered and running lists in place of slot
scans), #1419 for the pool (a bulk answer copy in place of the 8 KiB
zero-fill, free seats handed out in one loop turn, only as many waiters woken
as there are seats, and the async entry's concurrent `/db` ids batched into
one statement), and #1459 for the router's and `serveTask`'s per-request work.
The same `run.sh`, on #1459's head `f9ffe352` merged with `main` at
`747126db`, on the same kind of 4-core VM, gives
([BENCHMARKS.md](BENCHMARKS.md#techempower-the-async-entry-re-measured-after-the-profile-led-fixes-wp49-stage-6)):

| test | connections | async vs entry | band | verdict | 2026-11-11 |
| --- | ---: | ---: | ---: | --- | ---: |
| `plaintext` | 256 | −27.7% | 11.1% | outside | −33.3% |
| `plaintext` | 1024 | −15.0% | 1.1% | outside | −32.0% |
| `plaintext` | 4096 | −26.9% | 1.2% | outside | −38.3% |
| `json` | 16 | −2.0% | 2.9% | inside | −2.5% |
| `json` | 32 | −0.5% | 2.9% | inside | −4.1% |
| `json` | 64 | +0.5% | 0.3% | inside | −6.2% |
| `json` | 128 | −4.9% | 0.5% | outside | −7.4% |
| `json` | 256 | −3.6% | 9.5% | inside | −6.3% |
| `json` | 512 | −13.0% | 5.7% | outside | −17.1% |
| `db` | 64 | −5.7% | 2.2% | outside | −74.2% |
| `db` | 256 | +7.3% | 0.7% | inside | −79.4% |

Six of the eleven judged cells are outside, so the gate is still not met.
`plaintext` at 16,384 connections (−68.0%, with read errors in every round)
and `db` at 16 (a bimodal 64.9% band) are recorded and not judged. `db` moved
the most, from 74–79% below to within 6% at 64 connections and above at 256.

What remains is known from #1459's callgrind tables, taken on its head (no
profile was taken for this run). The async entry still spends about 3,100
more instructions a request than the explicit one on `plaintext` (8,507
against 5,411) and 3,300 more on `json` (9,887 against 6,588):

- about 750 a request is the task's memory in `runtime/runtime-async.c`: the
  `malloc` and `free` of each task's frame and region, `nish_async_spawn`,
  `nish_async_done` and `nish_arena_release`. That is not the per-wait system
  calls #1374 ruled out, and recycling frames or regions per connection is the
  likely fix;
- about 2,100 is the layered hand-off from `serveOn` through `HttpHandler` to
  `serveTask`, and the router's walk. Trimming it further does not close it;
  that needs a redesign, with `serve` reading the handler's request in place
  and a static-route table ahead of the trie walk;
- about 190 (`plaintext`) and 450 (`json`) is shared `std/net/http1-server.ts`
  and JSON-writer code, which the explicit entry runs too.

Those two items are the follow-up for stage 6. `db` at 64 connections was not
profiled after #1419.

**The baseline the gate is read against from here on (2026-11-12).** #1448
made the explicit entry fork one worker a core when it is given no count, and
`run.sh` gives it none, so the comparison was checked: under `run.sh`'s
`taskset -c 0` the default is one, and `entry`, `entry-copy` and `async` were
each read from `/proc` as one process with one thread on CPU 0. The gate was
one worker against one worker in every run above; only `run.sh`'s comment
changed. `main` was then re-measured and re-profiled, and
[that section](BENCHMARKS.md#techempower-the-gates-baseline-checked-and-re-measured-wp49-stage-6)
is the before for the fixes that follow: 7 of the 11 judged cells outside
(`plaintext` at 256, 1,024 and 4,096; `json` at 128, 256 and 512; `db` at 64),
and per request 7,848 instructions against 4,814 on `plaintext` and 9,276
against 5,962 on `json`. Its `json` rounds are 8 s and its database rounds
2 s, so a fix is compared at the same durations.

**After task recycling (2026-11-13).** Task recycling (#1493) took about 520
instructions a request off `plaintext` and about 490 off `json`. The gate was
then re-run on `main` with `run.sh` unchanged
([BENCHMARKS.md](BENCHMARKS.md#techempower-the-gate-after-task-recycling-wp49-stage-6)).
`json` at 128 and `db` at 64 are now inside the band. `plaintext` at 256, 1,024
and 4,096 is still outside (−34.5%, −24.1%, −25.7%), and so is `json` at 512
(−17.0%). Two other library changes were measured and not landed:
- Reading the request in place in `serveTask`: the task-memory rule refuses it,
  since `handle` may grow what it is given, and the copy it would save is about
  330 instructions.
- A fixed-path table in `Router`: it saves at most about 150 instructions per
  match, and a 404 costs about 40 more.

The rest of the gap is in how the serve, handler and router hand-off is shaped.
Closing it is an open design decision, so stage 6 stays open.

**After the hand-off build (2026-11-14).** #1601 has `serve` drive the HTTP/1
server directly, so the `HttpHandler` layer is gone from the async path. The
gate was re-run with `run.sh` and `profile.sh` unchanged, before (`main` at
`7699d971`, with the router change #1596, the JSON tokenizer #1600 and the
codegen change #1597, which move the explicit entry too) and after (`main` at
`e9730272`), in one container
([BENCHMARKS.md](BENCHMARKS.md#techempower-the-gate-after-the-hand-off-build-wp49-stage-6)):

| test | connections | band | async vs entry | verdict | before |
| --- | ---: | ---: | ---: | --- | ---: |
| `plaintext` | 256 | 6.2% | −24.5% | outside | −29.9% |
| `plaintext` | 1024 | 1.7% | −20.4% | outside | −23.0% |
| `plaintext` | 4096 | 13.5% | −20.5% | outside (re-run: the first run's pair was bimodal, 3.6% and −35.7%) | −36.0% |
| `json` | 16 | 1.3% | −3.6% | outside | −7.1% |
| `json` | 32 | 1.8% | +3.2% | inside | −7.4% |
| `json` | 64 | 3.8% | −0.0% | inside | −3.9% |
| `json` | 128 | 2.8% | −5.4% | outside | −5.0% |
| `json` | 256 | 5.2% | −9.0% | outside | −10.2% |
| `json` | 512 | 0.6% | −13.7% | not judgeable: bimodal twice | −7.8% |
| `db` | 64 | 10.3% | +6.4% | inside | −2.0% |
| `db` | 256 | 6.8% | +17.1% | inside | +7.3% |

Four of the eleven are inside, so the gate is not met. A cell whose explicit
pair was bimodal takes its re-run's verdict (`plaintext` 4096); every other
cell keeps the first run's, and a re-run reading that differs (`plaintext`
1024 and `json` 16 inside, `json` 32 outside) is reported, not counted.

No judged cell's async median fell; the async entry rose on every `plaintext`
and `db` cell and on `json` 16 to 256. One recorded cell got worse than before
by more than its band under both bands: `/queries?queries=20` at 64
connections, 31,287 → 28,382 req/s (−9.3%, bands 1.5% before and 9.2% after).
Beyond the before band only are `/queries` at 256 (−7.8%), `/updates` at 16
(−2.7%), `plaintext` at 16,384 (−3.0%, socket errors) and `/fortunes` at 64
(−0.22% on 0.16%); `json` 512 (−1.5%) is beyond the after band only. What is
left, per test:

- **`plaintext`: 20–36% at 256 to 4,096 connections.** Every async round is
  below every explicit round, in a re-run too. The async entry runs 6,353
  instructions a request against 4,310 (2,043 more, from 2,227 before).
- **`json`: 3.6–9.0% at 16, 128 and 256.** 8,105 instructions a request
  against 5,676 (2,429 more, from 2,539). System calls per request are 0.135
  against 0.129 on `plaintext` and 2.109 against 2.027 on `json`, so the gap
  is user-space CPU.
  `json` 512's explicit pair was bimodal in the run and in its re-run, so this
  container cannot judge it.

By frame, self instructions a request summed by group, async minus explicit
(`plaintext`, then `json`): `serve` (`serveOn`'s and `serveTask`'s resumes and
`ServeConns`) about 1,600 and 2,060, down from 1,830 and 2,300 with
`HttpHandler`; `Router.match` 430 and 330, unchanged; the task region and
executor about 225, unchanged; netted against the explicit loop's own dispatch,
about 815 and 1,015. Part of what `HttpHandler` did now runs in
`Http1Connection.nextRequest` and `.write`, in the codec group. The rest of
the hand-off redesign is the two resumes per request and the router's walk;
stage 6 stays open.

**After the resume build (2026-11-14).** #1621 cuts `serve`'s answer path and
holds a request record only from parse to copy; its own figures were −0.8%
instructions a request on the async entry and −17% peak RSS at `plaintext`
16,384 connections. The gate was re-run with `run.sh` unchanged, before
(`main` at `79b2ea4e`) and after (`main` at `798636cb`), in one container, and
every test was re-run once on both sides because each had a bimodal judged
cell ([BENCHMARKS.md](BENCHMARKS.md#techempower-the-gate-after-the-resume-build-wp49-stage-6)):

| test | connections | band | async vs entry | verdict | before |
| --- | ---: | ---: | ---: | --- | --- |
| `plaintext` | 256 | 5.0% | −24.2% | outside (re-run) | not judgeable |
| `plaintext` | 1024 | 21.9% | −28.7% | outside (re-run) | not judgeable |
| `plaintext` | 4096 | 0.2% | −26.7% | outside | outside |
| `json` | 16 | 13.3% | −14.8% | outside | inside |
| `json` | 32 | 7.2% | −11.4% | not judgeable: bimodal twice | outside |
| `json` | 64 | 11.4% | −0.6% | inside (re-run) | outside |
| `json` | 128 | 9.8% | −4.6% | inside (re-run) | inside |
| `json` | 256 | 14.8% | −28.0% | outside (re-run) | inside |
| `json` | 512 | 16.8% | −2.4% | not judgeable: bimodal twice | inside |
| `db` | 64 | 10.8% | +9.6% | inside (re-run) | inside |
| `db` | 256 | 7.0% | −3.4% | inside | inside |

Four of the eleven are inside, so the gate is not met. Before #1621 the same
rule gave six inside, three outside and two not judgeable. This session's
bands were wide (up to 22% on `plaintext` and 33% on `json`), and most cells
moved within them. The one move larger than the noise is memory: the async
entry's peak RSS at `plaintext` 16,384 connections fell from 32.4 to 26.9 MiB
(−17%), as #1621 reported. The recorded `/updates` at 64 and 256 read worse
than before by more than both bands in the first runs (−4.0% and −3.6%), and
better in the re-runs (+17% and +12%).

Where the gap is, by frame, from the #1468 profile (self instructions a
request, `plaintext` then `json`): the async entry runs about 2,054 and 2,425
more than the explicit one. Of that:
- the structural cost of a second task per request (`serveOn`'s resume, the
  task region, the executor) is about 424 and 426;
- `Router.match` is about 455 and 348;
- `serveTask`'s copy of the request is about 378.

#1621's −0.8% does not move any of these by a share the throughput cells can
show. What is left is the same three frames.

### After the in-place request read (design B, #2104)

`lend` (`nish:async`, LANGUAGE.md) lets `serveTask` hand its handler the
connection's parsed request in place, so the copy above is gone. Re-measured
on 2026-11-21, before (`56ce4256`) and after (`cf52d581`) in one container,
with `run.sh` unchanged
([BENCHMARKS.md](BENCHMARKS.md#techempower-the-gate-after-the-in-place-request-read-wp49-stage-6)):

| test | connections | band after | async vs entry, after | verdict before | verdict after |
| --- | ---: | ---: | ---: | --- | --- |
| `plaintext` | 256 | 15.6% | −15.0% | inside | inside |
| `plaintext` | 1024 | 4.4% (re-run; first run bimodal, 3.4%) | −18.6% (re-run; first run −19.6%) | outside | outside, the re-run's verdict |
| `plaintext` | 4096 | 0.6% | −24.9% | outside (re-run) | outside |
| `json` | 16 | 3.3% | −4.7% | inside | outside |
| `json` | 32 | 1.6% | +1.6% | inside | inside |
| `json` | 64 | 1.0% | +0.4% | inside | inside |
| `json` | 128 | 1.4% | −0.8% | outside | inside |
| `json` | 256 | 11.0% | −9.2% | outside | inside |
| `json` | 512 | 12.6% (re-run; first run bimodal, 3.6%) | −11.8% (re-run; first run −18.0%) | outside | not judgeable: the explicit pair was bimodal in the first run and again in the re-run (`entry` 85,447, 174,514 and 190,432), so neither run's delta is judged |
| `db` | 64 | 7.5% | −0.9% | not judgeable: bimodal, no re-run | inside |
| `db` | 256 | 2.6% | +10.2% | inside | inside |

Seven of the eleven are inside, so the gate is not met; before it, in the
same container, five were inside, five outside and `db` 64 not judgeable.
The profile is the
clearer reading: the async entry's self instructions a request fell from
6,598 to 6,282 on `plaintext` and from 9,634 to 9,348 on `json`, and the
explicit entry's moved by −2 and +3, so the gap is now about 1,807 and
2,148 (was 2,121 and 2,437), narrower by 314 and 289. `serveTask`'s resume lost about 242 and
`HttpRequest`'s constructor and `memcpy` about 100 more; `serveOn`'s resume
gained 69 and 114 for the lending and the give-back. The rest of the gap is
the second task per request and `Router.match`, which the in-place read does
not touch; stage 6 stays open.

### `plaintext` at 1,024 connections: the profile, and no cut (#3563)

The question was what keeps the async `plaintext` entry outside the explicit
entry's band at 1,024 connections, and whether a cut that helps every `serve`
and `Router` user closes it. Measured on 2026-12-21 with
`bench/serve-plain/tfb-ab.sh` at `main` `8b360cc3` (script and both
compilers), on an Intel(R) Xeon(R) Processor @ 2.30GHz with 4 CPUs: server on
CPU 0, `wrk -t 3` on CPUs 1-3, `/plaintext` pipelined 16 deep. There were 5
interleaved rounds of 10 s per side, then 5 callgrind rounds on the loaded
server:

```
bash bench/serve-plain/tfb-ab.sh --base <main>/build/nish --base-program main.ts \
  --program async-main.ts --path /plaintext --conns "1024 4096" --callgrind-rounds 5
```

Throughput, req/s, median (range over 5 rounds). The band is base against
base-again:

| connections | explicit (`main.ts`) | explicit again | async (`async-main.ts`) | band | async vs explicit | peak RSS KiB, explicit → async |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1024 | 1,590,404 (1,351,594–1,854,531) | 1,681,350 (1,292,471–1,854,530) | 1,409,573 (1,377,722–1,464,149) | 5.7% | −11.4%, outside | 2,380 → 8,416 |
| 4096 | 1,335,779 (1,184,507–1,433,714) | 1,304,937 (1,180,000–1,478,049) | 1,241,129 (1,162,651–1,294,014) | 2.3% | −7.1%, outside in this run | 2,592 → 9,596 |

Callgrind, instructions a request handled, median (range over 5 rounds):

| connections | explicit | async | gap |
| ---: | ---: | ---: | ---: |
| 1024 | 3,830 (3,827–3,830) | 5,686 (5,686–5,687) | 1,856 |
| 4096 | 3,842 (3,842–3,843) | 5,704 (5,703–5,704) | 1,862 |

Per round, in the order the script ran them, M req/s:

| connections | explicit | explicit again | async |
| ---: | --- | --- | --- |
| 1024 | 1.85, 1.59, 1.44, 1.35, 1.71 | 1.85, 1.71, 1.29, 1.67, 1.68 | 1.38, 1.43, 1.41, 1.38, 1.46 |
| 4096 | 1.25, 1.37, 1.18, 1.43, 1.34 | 1.48, 1.38, 1.30, 1.18, 1.20 | 1.16, 1.24, 1.23, 1.29, 1.29 |

**The verdicts rest on medians of overlapping ranges.** At 1,024 the async
entry's range (1.38–1.46 M) lies wholly inside the explicit entry's
(1.35–1.85 M, 1.29 M with base-again): 3 of the explicit entry's 10 rounds
are at or below the async entry's best, and 7 are above it. "Outside" is
the median 11.4% below against a 5.7% band, not a split of the rounds. The
same command on `main` at `580b30b46`, in "TechEmpower: the gate after
serve's depth-first bursts and batched sends" (BENCHMARKS.md), puts both
cells outside too, 1,024 at −13.4% against a 3.4% band and 4,096 at −4.6%
against 2.7%. Its callgrind medians for these cells are the ones in the
table above: 3,830 and 5,686 at 1,024, 3,842 and 5,704 at 4,096.

**What separates 1,024 from 4,096 is not the async entry's work.** Each
side's instructions a request differ by under 0.5% between the two
connection counts, and the gap differs by 6. What moves is the explicit
entry's throughput: at 1,024 its ten rounds spread over 1.29–1.85 M, with 7
of them at 1.59 M or more, and at 4,096 all ten fall to 1.18–1.48 M, while
the async entry falls less, from 1.41 M to 1.24 M. Whatever slows the
explicit entry at 4,096 is outside the instructions callgrind counts. Kernel
and client time are where it could be, but this profile does not measure
them, so the cause is not established.
The async entry's peak RSS is 3.5 to 3.7 times the explicit one's
(the task slots). This run did not measure its cache cost; "Where the time
goes" below does.

**Where the 1,856 go**, from round 1 at 1,024: each frame's self
instructions, grouped by function and divided by requests handled. Each
figure is a rounded per-request average, so a column can sum to 1 off its
total row (the async column sums to 5,687 and the last to +1,860 against
the unrounded 5,686 and +1,859).

| group | explicit | async | async − explicit |
| --- | ---: | ---: | ---: |
| codec and `Http1Server` (`nextRequest`, `urlIsHostPort`, `write`, `end`) | 3,011 | 3,354 | +343 |
| the bench's own dispatch (`TfbServer.resume`, `tfbMain`, `tfbText`) | 765 | 75 | −690 |
| `serve` (`serveOn`'s and `serveTask`'s resumes, `serveFinished`, `ServeConns`) | — | 1,411 | +1,411 |
| `Router.match` | — | 443 | +443 |
| the task's region and executor (`nish_async_start`, `_settle`, `nish_region_enter`, `_leave`) | — | 247 | +247 |
| libc and the rest | 51 | 157 | +106 |
| total | 3,827 | 5,686 | +1,859 |

The first two rows move together: the codec lines the explicit entry runs
inlined into `TfbServer.resume` (counted there as dispatch) the async entry
runs inlined into `ServeConns.send` and `driveOn` (counted as codec).
Together they are 3,776 against 3,429, 347 fewer on the async side, so the
gap is `serve`, `Router.match`, the task and the rest: 2,207 less 347.
Netted against the explicit loop's own dispatch (765), `serve` costs about
646 more a request.

Apart from `Router.match`, no frame outside the codec costs more than 263
a request. The largest are below; the list is a subset, so a group's frames
need not sum to its row (the four under the task's 247 sum to 228, the rest
being smaller `runtime-async.c` frames and its lines inlined into the
resumes):

| frame | instructions a request |
| --- | ---: |
| `ServeConns.send` | 263 and 90 |
| `serveFinished` | 237 |
| `serveOn`'s resume | 214 |
| `driveOn` | 157 and 100 |
| `serveTask`'s resume | 155 |
| `enqueue` | 63 |
| `nish_async_start` | 60 |
| `nish_region_enter` | 59 |
| `nish_region_leave` | 55 |
| `nish_async_settle` | 54 |

Line by line, `serve.ts`'s own lines cost 964 a request (167 of it on lines
callgrind does not place), and only 18 lines cost 8 or more, 384 in all.
The costliest is 21:
- `driveOn`'s check that a slot still holds its connection (21);
- `serveFinished`'s loop over the finished list (19);
- `lendOut`, lending the slot's request to the task (17);
- the per-slot stores and checks before `spawn` (`gens` 15, `slots` 9, `listed` 10,
  and `tasks`, `done`, `cancelled`, `busy` 8 each) and `spawn` itself (14);
- the call into `send` (15), its output-room check (14) and its length
  check (11);
- `giveBack`'s range checks (8).

`Router.match`'s 443 are its walk of the path (byte loop and hash, about
90) and the compare of the exact-path key (`routerSameBytes`, about 90).
Building the key takes about 40. The rest is range checks and lines
callgrind does not place.

**Why no cut.** Bringing the async median inside the 5.7% band needs about
+6% req/s, a little over half the 11.4% gap. If time a request followed
instructions, that would be about 1,000 instructions a request. The run
does not show that it does, so 1,000 is an estimate.

The owner's rules for a cut (#1637, restated in each stage 6 brief):
1. only changes that help regular `serve` and `Router` users;
2. nothing in `bench/techempower/` or `run.sh`;
3. no kept epoll registrations;
4. every answered byte identical;
5. the serve invariants and the `net_serve_*` and `tfb_async_*` probes hold;
6. the public API source-compatible;
7. no judged or recorded cell worse beyond its band.

Each cut the profile points at, the most it could save a request, and what
rules it out or what it measured:

| cut | at most, a request | outcome |
| --- | ---: | --- |
| run the handler without a task of its own | 736 for the task (its start, settle and region 247, `serveTask`'s resume 155, `serveFinished` 237, `lendOut` 17, the per-slot stores and checks 66, `spawn` 14), up to 1,260 with the hand-off back to the connection (`serveOn`'s resume 214, `driveOn` 157, `send` 90, `enqueue` 63), part of which the explicit loop also does | ruled out by 6: the task each request runs as is the `async` handler's API, which #1637 keeps |
| route the bench's paths without `Router`, or dispatch in the bench | 443 | ruled out by 1 and 2 |
| keep each connection's epoll registration across its tasks | not measured | ruled out by 3 |
| drop `driveOn`'s slot check or `send`'s `live` check | 21 and part of 15 | ruled out by 5: they are the late-answer drop by slot and generation (SERVE-10, SERVE-17 in [serve.md](security/serve.md)) |
| `Router.match`: a vector compare of the key | 1, measured | tried (the stage 6 row of §10): this app's 15-byte path table leaves no 16 bytes after a range, so it is noise; not kept |
| `Router.match`: any other cut (the walk, the key, the compare, the range checks) | 443, all of it | not tried: even all of it is under half the estimate |
| `serve`'s other lines of 8 or more (the output-room and length checks, `giveBack`'s range checks) | 33 | not tried: tens, not hundreds |

The cuts no rule excludes add up to at most 476 a request (all of
`Router.match` and the 33, as if every instruction of them went), under
half the ~1,000 needed. The only cut whose size reaches the estimate is the
task per request with its hand-off, and that is the `async` handler's API,
so no cut inside the owner's rules closes the gap, and none was built. Rule 7 was not reached: no cut was made whose other cells
could be measured. `plaintext` 1,024 stays outside in this run.

### Where the time goes: CPU time and cache misses, async against explicit

The profile above counts instructions. This one times them, on three
cells the last regate left outside, one in each family: `/plaintext` at
1,024 connections, `/json` at 256 and `/fortunes` at 256. Measured on
2026-12-22 with `tfb-ab.sh --costs` on an Intel(R) Xeon(R) Processor @
2.10GHz with 4 CPUs, both entries built by the compiler of `main` at
`90cb86d7`. The server ran on CPU 0; `wrk -t 3` ran on CPUs 1-3 for the first
two cells, and Postgres on CPU 1 with `wrk -t 2` on CPUs 2-3 for the third.
Every figure is the median (min–max) of 5 interleaved rounds of 10 s, or of 5
callgrind rounds of 5 s for the instructions and misses. To rerun it from
`main`:

```
bash bench/serve-plain/tfb-ab.sh --base build/nish --base-program main.ts \
  --program async-main.ts --path /plaintext --conns 1024 --rounds 5 --seconds 10 \
  --callgrind-rounds 5 --callgrind-seconds 5 --costs
```

with `--path /json --conns 256` for the second cell, and
`--base-program db-main.ts --program async-db-main.ts --path /fortunes
--conns 256` for the third.

| cell | explicit req/s | explicit again | async req/s | band | async vs explicit | peak RSS KiB, explicit → async |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| `/plaintext` 1,024 | 1,252,180 (1,085,454–1,430,649) | 1,285,728 (918,869–1,746,567) | 976,109 (878,367–1,235,836) | 2.7% | −22.0% | 2,384 → 8,420 |
| `/json` 256 | 200,571 (158,431–211,342) | 201,486 (186,604–207,773) | 192,192 (180,276–196,995) | 0.5% | −4.2% | 2,328 → 7,232 |
| `/fortunes` 256 | 79,098 (65,828–88,325) | 75,082 (56,937–87,874) | 42,100 (41,323–42,862) | 5.1% | −46.8% | 69,512 → 25,516 |

The server's CPU time, µs a request. User and kernel add up to one CPU, so
the softirq column, the CPU's own count, is not on top of them:

| cell | side | user | kernel | softirq |
| --- | --- | ---: | ---: | ---: |
| `/plaintext` 1,024 | explicit | 0.33 (0.30–0.38) | 0.46 (0.37–0.58) | 0.25 (0.18–0.38) |
| | explicit again | 0.34 (0.28–0.49) | 0.43 (0.29–0.60) | 0.22 (0.12–0.37) |
| | async | 0.62 (0.47–0.67) | 0.40 (0.34–0.46) | 0.16 (0.13–0.20) |
| `/json` 256 | explicit | 0.91 (0.87–1.10) | 4.07 (3.82–5.21) | 2.22 (1.95–2.94) |
| | explicit again | 0.94 (0.89–1.09) | 4.01 (3.86–4.25) | 2.11 (2.09–2.41) |
| | async | 1.11 (1.03–1.21) | 4.10 (3.99–4.33) | 2.02 (1.87–2.04) |
| `/fortunes` 256 | explicit | 5.57 (5.00–6.63) | 6.93 (6.05–8.48) | 4.04 (3.37–5.18) |
| | explicit again | 5.54 (4.91–7.17) | 7.71 (6.36–10.39) | 4.38 (3.46–6.76) |
| | async | 10.62 (10.53–11.06) | 12.99 (12.72–13.39) | 4.35 (4.19–4.78) |

User-space instructions and simulated cache misses, a request handled (L1d
48 KiB in 12 ways, L1i 32 KiB in 8, L2 2 MiB in 16, as this CPU has them; the
model has no prefetcher and no kernel evicting lines, so it compares the two
sides and does not count this CPU's own misses):

| cell | side | instructions | I1 misses | D1 misses | L2 misses |
| --- | --- | ---: | ---: | ---: | ---: |
| `/plaintext` 1,024 | explicit | 3,859 (3,855–3,862) | 3.33 (3.32–3.33) | 0.09 (0.09–0.10) | 0.03 (0.03–0.03) |
| | async | 5,762 (5,760–5,768) | 32.61 (32.43–32.79) | 8.81 (8.78–8.89) | 1.10 (1.07–1.16) |
| `/json` 256 | explicit | 6,192 (6,192–6,195) | 43.06 (43.06–43.06) | 0.01 (0.01–0.01) | 0.03 (0.02–0.03) |
| | async | 8,329 (8,311–8,347) | 24.67 (24.60–24.74) | 47.24 (46.85–47.48) | 0.27 (0.27–0.31) |
| `/fortunes` 256 | explicit | 49,320 (48,986–49,540) | 70.98 (70.11–72.14) | 89.47 (88.84–91.05) | 22.66 (22.64–22.87) |
| | async | 76,449 (76,054–77,113) | 33.15 (28.99–36.55) | 317.98 (308.73–329.76) | 65.52 (59.55–70.02) |

**The costs, ranked.** The measured gap is the difference of the medians
above. Its split is an estimate: the extra instructions are priced at the
explicit entry's own rate (its instructions over its user time), and what is
left is the async entry running each instruction more slowly.

| cell | rank | cost | µs a request |
| --- | ---: | --- | ---: |
| `/plaintext` 1,024 | 1 | 1,903 more instructions, at 11.7 a ns | 0.16 of the 0.29 more user time |
| | 2 | a lower rate, 9.3 instructions a ns: the misses above, and about 0.9 more clock reads (0.025 at the 28.0 ns a read BENCHMARKS.md records) | 0.13 |
| | — | kernel time | none: 0.06 less |
| `/json` 256 | 1 | 2,137 more instructions, at 6.8 a ns | all of the 0.20 more user time (the estimate is 0.31) |
| | — | kernel time | 0.03 more, inside the explicit pair's 0.06 |
| `/fortunes` 256 | 1 | kernel time: about two descriptor waits a request | 6.06 |
| | 2 | 27,129 more instructions, at 8.9 a ns | 3.06 of the 5.05 more user time |
| | 3 | a lower rate, 7.2 instructions a ns: 229 more D1 and 43 more L2 misses | 1.99 |

The rates are user time over user instructions, so a request's share of the
kernel entry and exit is in them.

**`/plaintext` and `/json`: all of the gap is user time.** The instructions
are the ones the profile above lists. What it could not name is the rest:

- *Clock reads.* Callgrind counts about 1.1 `clock_gettime` calls a
  `/plaintext` request on the async side and 0.2 on the explicit one.
  `Http1Server.flush` drops the `Date` that `serveOn` holds, so after the
  first batched send of a turn every later answer reads the wall clock again.
- *Data misses.* Of the async entry's 8.9 D1 misses a `/plaintext` request,
  `nextRequest` takes 3.3 and `memcpy` 2.0; of the 47.2 on `/json`,
  `nextRequest` takes 14.1, `serveOn`'s resume 5.8, `ServeConns.send` 4.8,
  `attach` 4.7 and `driveOn` 3.9. A turn reads and parses every ready
  connection before the first handler runs, so each connection's input, head
  and slot have left L1 when its answer is written. The explicit entry holds
  one connection's input at a time, which is also why its peak RSS is a third.
- *Code misses.* On `/plaintext` the async entry's hot code is 360 cache lines
  (22.5 KiB) and the explicit one's 192 (12 KiB). Both fit in L1i, but three
  of its sets take nine of the async lines in eight ways, and those sets are
  about 27 of its 33 I1 misses. That is where the linker put the functions,
  not a property of `serve`: on `/json` the explicit entry has more I1
  misses, 43 against 25.

**`/fortunes`: more than half the gap is kernel time.** Counted with
`strace -c -f` on the loaded server for 2 s a side, about 2,600 to 2,900 async
requests and 7,200 explicit ones:

| system call | async | explicit |
| --- | ---: | ---: |
| `epoll_wait` | 200 | 2,819 |
| `epoll_ctl` | 10,805 | 257 |
| `fcntl` (the wait's own descriptor) | 5,352 | 0 |
| `close` | 5,198 | 1 |
| `sendto` | 7,773 | 14,375 |
| `recvfrom` | 5,794 | 14,637 |

Each async request waits about twice, and each wait is an `fcntl`, two
`epoll_ctl` and a `close` that the explicit loop, whose connections stay
registered, does not make. The duplicate is
[ASYNC-4](security/async.md)'s and a kept registration is ruled out by the
owner's rule 3. At 64 connections on `/db`, where an answer is usually there
before the wait begins, the async entry makes 1,330 `epoll_ctl` calls in about
7,000 requests.

Of the async entry's 76,054 instructions in the profiled round, the bench's
own handler and `TfbFortunes.render` are 44,215, against 28,012 for the
explicit entry's `TfbDb.turn` with its render inlined, and the frames of
`std/net/postgres-async.ts` listed by callgrind's top (`pgAsyncWakeTurns`,
`pgAsyncAnswer`, `pgAsyncSignal`, `pgAsyncSkippable`, `pgAsyncSeat`,
`pgAsyncWakePool`) are 15,391. `serveOn`'s resume is 773. So most of the extra
instructions are in the bench, which rule 2 keeps as it is, and in the client,
and not in `serve`.

The cuts this ranking led to, and what each measured, are in BENCHMARKS.md
under "TechEmpower: three cuts for the async entries, each measured alone
(WP49 stage 6)".

## 7. A non-blocking call from a handler today, without `async`

Until §2 lands, a handler makes an outbound call in the explicit style,
which is exactly what the compiler will later generate. The pieces are
`nish/net/handler` (a request may be answered in a later turn), the
`http1-client` codec, and one new module, `nish/net/upstream`. That module
is a pool of non-blocking connections to one origin, registered on the
handler's own poll loop:

```typescript
const h = new HttpHandler(new HandlerLimits(), listener, router)
const users = new Upstream(h, "http://users.internal", new UpstreamLimits())

while (true) {
  h.wait(1000) // one turn: the handler's sockets and the upstream's
  while (h.ready()) {
    const req = h.take()
    switch (req.route) {
      case USER: if (users.get(req, "/v1/users/7") !== UPSTREAM_E_NONE) { h.problem(req, 503, "Busy", "") } break // returns at once
      default: h.refuse(req)
    }
  }
  while (users.ready()) { // answers that arrived this turn
    const r = users.take() // r.req is the request that asked
    if (r.ok) { h.send(r.req, 200, JSON, r.body, 0, r.length) }
    else { h.problem(r.req, 502, "Bad Gateway", "") }
    users.release(r)
  }
}
```

`users.get` writes the request on a free keep-alive connection, or queues it
if none is free, and returns. The request stays held, as the handler already
allows. When the upstream's socket turns readable, the next `h.wait` reads
it through the codec. A finished response then shows up in `users.ready()`,
tagged with the request that asked for it. Nothing blocks, and the process
serves every other connection in the meantime. The Postgres pool takes the
same shape, and it is what the TFB database tests can use before §2 exists.

`Upstream` applies `nish/net/outbound`'s policy when its origin comes from
input, and it lands with its record under `docs/security/` (CLAUDE.md,
"Attacker-facing code ships with its security record").

As built (`std/net/upstream.ts`, record `docs/security/upstream.md`, guide
`docs/guide/using-nish/calling-services.md`): the handler has no `loop()`
method, so `Upstream` takes the handler itself and uses its public `loop`,
`turnAt` and `fired`. Each connection takes one of the handler's 16 watch
ids (`UpstreamLimits.firstId` and up), and `ready` reads the sockets that
fired, once per turn. `get` answers `UPSTREAM_E_FULL` when every call slot is
taken. Deadlines are checked when `ready` runs. Each connection keeps one
`http1-client` parser, reset between connections and switched to spans mode
(`fieldsAsSpans`), which records a response's fields as spans of a head buffer
it reuses, so `Arena.used()` stays flat over thousands of warm calls
(UPSTREAM-8, fixed).

## 8. Names

| Today | Proposed | For |
| --- | --- | --- |
| `nish/net/http-client`: `httpFetch`, `HttpClient` | `nish/net/fetch`: `fetchSync`, `FetchSyncClient` | a program that wants to block, without `async`; `Sync` as in Node's `readFileSync` |
| — | `nish/net/fetch`: `fetch` | `async` programs, but not yet one that imports `nish/net/serve` (NL3028, §2); non-blocking under the executor |
| — | `nish/net/upstream`: `Upstream` | the explicit-loop server (§7) |
| `nish/net/http1`, `nish/net/http1-client` | `nish/net/http1-codec`, `nish/net/http1-client-codec` | anyone building a carrier; sans-IO |

With `async` there is one `fetch`, and in a command-line program it behaves
like the blocking one: `main` is the only task, so `await fetch(url)` simply
waits. `awaitAll(fetch(a), fetch(b))` runs both at once there too. The
separate "sequential `await`" idea for command-line programs only is
superseded by this note.

**The body is read eagerly.** `fetch` reads the whole body before it
answers, up to `maxBodyBytes` (256 MiB by default; past it the fetch fails
with `HTTP_E_BODY_TOO_LARGE`), so `text()` and `bytes()` on the
`FetchResponse` are plain methods, not awaited. A streamed body would need a
reader the caller awaits chunk by chunk, holding the connection between
awaits; that is a later API beside this one, not a change to it. `fetch`
answers a `Result<FetchResponse, FetchError>` rather than null, so the
`HTTP_E_*` code and its sentence come with the failure: there is no client
object to read them from afterwards.

**The pool is the fetch's own.** The async `fetch` keeps idle connections in
a new `FetchPool`, which a caller opts into through `RequestInit.pool`;
without one each fetch has a connection of its own. It is not §7's
`Upstream` pool: that one belongs to an explicit loop and holds connections
it drives itself, while a `FetchPool`'s connections are driven by whichever
task takes one. The two share the parser, the request writer and the policy
helpers, not their pools.

The renames are a breaking change (`refactor!`). The project stays on 0.x,
so this moves the minor version. 35 files under `std/`, `src/`, `examples/`,
`docs/` and `tests/` name the two old module paths.

## 9. Decisions

| | Question | Recommendation |
| --- | --- | --- |
| **D1** | Reverse WP24's refusal for the restricted `async` of §2 | **Accepted** (2026-11-01), on the condition that an `await` never blocks and `async` costs nothing the explicit style does not. No promise value, no recursion, a region per task; the TFB gate of §6 decides whether it ships |
| **D2** | Tasks in a process take turns on one thread, and never move between processes or threads | **Yes.** The fastest servers are thread-per-core, it needs no lock between `await`s, and a task's frame and region never cross an arena (WP47 §6) |
| **D3** | Cancellation answers every later `await` with the call's own failure, and never drops a frame halfway | **Yes.** Without `throw`, it is the only kind that keeps `using` and the region correct |
| **D4** | The renames of §8 | **Yes**, in one PR of their own, before `fetch` becomes async |
| **D5** | Build §7's explicit `Upstream` and the Postgres pool before §2 | **Yes.** They are the TFB database tests' critical path, and §4's `async` versions are thin wrappers over them |
| **D6** | Submit to TFB, and when | WP39 D1 stands: after every test type passes the verifier and has numbers from a separate client machine. A public number is the owner's call each time. *Moot since 2026-03-24: TechEmpower archived the project and takes no entries ([wp39](wp39-http-server.md), E9). §6's gate is this repository's own and stands; a public number goes through [WP71](wp71-httparena.md)* |
| **D7** | How `fetch` takes its options without `undefined` | A nullable parameter may default to `null`, so `fetch(url)` and `fetch(url, init)` are one function; optional parameters stay refused. **Accepted**; the checker allows `init: RequestInit \| null = null` ([LANGUAGE.md](LANGUAGE.md#default-and-rest-parameters)) |

## 10. Stages

Each stage is one pull request, with the work each one needs:
[ARCHITECTURE.md](ARCHITECTURE.md) "How to add a construct" for stage 4, a
`docs/security/` record for anything that reads the network, and a guide
page for anything a user sees.

| Stage | What | Waits for | Built |
| --- | --- | --- | --- |
| 1 | The renames of §8, old paths removed | — | yes |
| 2 | `nish/net/upstream` (§7) and the Postgres pool and carrier (WP39 E6), explicit style, each on the handler's loop | — | yes |
| 3 | TFB `db`, `query`, `update`, `cached-query` and `fortune` on stage 2 (WP39 E7, E8); prefork pinning and connection steering (§6 item 2) | 2 | yes |
| 4 | The language: `async`, `await`, `Promise<T>` as a return type, `spawn`, `awaitAll`, the no-recursion rule, the frame lowering of §3, the emitted TypeScript, and the declared differences | WP46 stages 1–2 | yes |
| 5 | The executor (`runtime-async.c`, `nish:async`), `serve`, async `fetch`, the async Postgres pool, cancellation | 4 | yes: the executor (part 1, #1283), async `fetch` (part 2, #1293), a task reaching its spawner's objects (part 3, #1307), `serve` (part 4, #1322), the async Postgres pool (part 5, #1321), `fetch` over TLS (part 6, #1314), cancellation (part 7) and a serve handler reaching its spawner's state (part 8, #1343) |
| 6 | The TFB entry rewritten in the `async` style, held to §6's gate against stage 3's | 3, 5 | measured, gate not met: the entries are written (#1354 and before), `run.sh` measures the gate (#1367), and after the `serve` and pool fixes (#1378, #1379), the profile-led ones (#1421, #1419, #1459), task recycling (#1493) and the cached response head (#1457) the async entry is still outside the band on `plaintext` 256/1024/4096 and `json` 512, with `json` 128 and `db` 64 now inside (§6, re-measured 2026-11-13 on `5c0cd6b2`); after the hand-off build (#1601) 4 of the 11 judged cells are inside, `plaintext` 256/1024/4096 and `json` 16/128/256 outside and `json` 512 not judgeable, and the recorded `/queries` at 64 connections worse than before by more than its band (§6, re-measured 2026-11-14 on `e9730272`, about 2,040 and 2,430 more instructions a request than the explicit entry); after the resume build (#1621) 4 of the 11 judged cells are inside, `plaintext` 256/1024/4096 and `json` 16/256 outside, `json` 32 and 512 not judgeable, and the async entry's peak RSS at `plaintext` 16,384 connections down from 32.4 to 26.9 MiB (§6, re-measured 2026-11-14 on `798636cb`, about 2,054 and 2,425 more instructions a request than the explicit entry, in the second task, the router and the request copy); after the in-place request read (design B, #2104) 7 of the 11 judged cells are inside, `plaintext` 1024/4096 and `json` 16 outside and `json` 512 not judgeable (§6, re-measured 2026-11-21 on `cf52d581`, about 1,807 and 2,148 more instructions a request than the explicit entry, down from 2,121 and 2,437 before it in the same container); after the in-place start and the router's block scan (#1637), `json` 16 is inside and `plaintext` 1024/4096 outside, at −11.6% and −20.3% against the explicit entry from −16.0% and −23.1% before, with `/db` 64 and `/fortunes` 64 moved worse by more than their bands (BENCHMARKS.md, "TechEmpower: the gate after the in-place start and the router's block scan", re-measured 2026-12-17 against `e0a77ddde`); after serve's depth-first bursts, in-place answers and batched sends, `plaintext` 1024/4096 are inside, `json` 16 outside in the full run (−6.1% against a 2.5% band) and inside in a `--only json` rerun (+2.0% against 2.7%), the async entry's peak RSS down from 40.1 to 10.2 MiB on `plaintext` and from 36.9 to 7.1 MiB on `json`, and `/json` 64 and 512, `/db` 256, `/queries` 16 and 64 and `/fortunes` 16 moved worse by more than their bands (BENCHMARKS.md, "TechEmpower: the gate after serve's depth-first bursts and batched sends", re-measured 2026-12-19 against `3ed94224e`); that section's interleaved `tfb-ab.sh` run on `main` at `580b30b46` (5 rounds, an A-vs-A band a cell) puts `json` 16 inside at +0.1% against 4.7% and `plaintext` outside at 1024 (−13.4% against 3.4%) and 4096 (−4.6% against 2.7%); #3292's sixth criterion is met at every cell counted per request the server handled (5,676 to 5,704 Ir on `plaintext` 256 to 4096 against 6,282, 8,365 on `json` 16 against 9,348); the 6,589 quoted for `plaintext` 4096 divided by the responses `wrk` counted, which leaves out up to 65,536 pipelined requests the server had handled when `wrk` stopped; of the frames left between the two entries, `Router.match`'s cut was tried (a `nish:simd` compare in `routerSameBytes`, not exercised by this app's routes, whose 15-byte path table leaves no 16 bytes after a range, so its 1 Ir a request is noise; not kept) and the task each request runs as is the `async` handler's API, which #1637 keeps; criterion 6 met. Not ticked: the acceptance rerun on `main` @ `529beaed6` put `plaintext` 1024 at −9.7% against a 5.6% band in one `run.sh` run (inside a bimodal 28.1% band in the next) and judged no db cell, and the owner kept the unchanged `run.sh`, db cells included, as the gate (2026-12-20, #1637); `plaintext` 1024 is #3370; the regate on `main` at `ac8934e0d` (#3521, 2026-12-21), the unchanged `run.sh` with its default 3 rounds, puts 10 of the 25 cells outside their bands (`plaintext` 256, 1024, 4096 and 16384, `json` 256 and 512, `/queries` 256, `/fortunes` 16, 64 and 256) and a 5-round run 11, so the gate is missed, and `profile.sh` counts 5,695 Ir a request on `plaintext` 256 and 8,337 on `json` 64 against criterion 6's 6,282 and 9,348 ([the stage 6 regate](BENCHMARKS.md#techempower-the-stage-6-regate-on-main-database-cells-included-wp49-stage-6)); after the clock cut (#1637), the one kept of three, the default run (now 5 rounds, 2026-12-23) puts 10 of the 25 cells outside (`plaintext` 256, 1024, 4096 and 16384, `json` 16, 128 and 256, `/queries` 256, `/fortunes` 16 and 256) and a second run 8, against 7 and 10 on its merge base `90cb86d7`, so the gate is still missed; review then changed the cut, which was measured again on its own and not by the gate ([the regate after the clock cut](BENCHMARKS.md#techempower-the-stage-6-regate-after-the-clock-cut-against-its-merge-base-wp49-stage-6)) |

`src/` may use none of this until a release ships it (CLAUDE.md, the rolling
freeze), and the compiler has no reason to.

## Stage 4, part 1: the checker's codes and decisions

Part 1 checked the language of §2 and refused a program that kept an `async`
function (NL2653, retired by part 2), so a program with no `async` compiled
byte for byte as before. The lowering of §3 is part 2, below; the emitted
TypeScript follows it.

| Code | Refuses | Test |
| --- | --- | --- |
| NL1063 | `async` on a method, field or constructor | `reject_async_method` |
| NL2654 | `Promise<T>` anywhere but an `async` function's return type | `reject_async_promise_parameter`, `_field`, `_local`, `_alias`, `_interface_member` |
| NL2655 | an `async` function whose return type is not `Promise<T>` | `reject_async_function`, `reject_async_arrow_declaration`, `reject_async_return_missing` |
| NL2639 | an `async` arrow where the function type answers a plain `T` | `reject_async_arrow` |
| NL2640 | a plain function where the function type answers `Promise<T>` | `reject_async_plain_to_promise_parameter` |
| NL2641 | `await` outside an `async` function, a module constant included | `reject_await`, `reject_await_constant` |
| NL2642 | `await` inside a larger expression | `reject_async_await_nested`, `_condition`, `_compound`, `reject_async_await_all_for` |
| NL2643 | `await` on anything but a call | `reject_async_await_value` |
| NL2644 | `await` or `spawn` on a plain function's call | `reject_async_await_plain_call` |
| NL2645 | an `async` call that is not awaited, spawned or joined | `reject_async_unawaited_call`, `_argument` |
| NL2646 | `spawn` of a task answering neither `void` nor a `Result` | `reject_async_spawn_answer` |
| NL2647 | `awaitAll` of one call, or not awaited into one name per call | `reject_async_await_all_one`, `_bare` |
| NL2648 | recursion through `await`, direct or mutual | `reject_async_await_self`, `_mutual` |
| NL2649 | `Promise.all` and the other `Promise` statics | `reject_async_promise_all` |
| NL2650 | `.then`, `.catch`, `.finally` | `reject_async_then` |
| NL2651 | `await(f(x))` outside an `async` function, a call to a function named `await` | `reject_async_await_parenthesised` |
| NL2652 | `async` in a wasm build, `--target wasm32` or `--profile wasi` | `reject_async_wasm`, `reject_async_wasi_profile` |
| NL2653 | retired by part 2: an `async` function in a program that passes every rule, not yet lowered | `async_lowered` (the case, renamed, now compiles) |

NL2133 (`for await`) keeps its code with a new message. NL1015 (`async`
refused outright), NL2173 and NL2174 (`Promise` and `.then` unknown) are
retired, and NL1004 loses its "no event loop" tail.

Decisions taken in part 1:

- **`await` stands at the top of a statement** (an expression statement, a
  declaration's initializer, a `return`, the right side of a plain `=`). An
  `await` inside another expression would hold the values already computed
  across the wait, which the frame of §3 would have to carry; binding to a
  `const` first costs one line and keeps every frame slot a named local.
- **`awaitAll` is itself awaited**, `const [a, b] = await awaitAll(...)`, so
  every wait in a function is spelled `await` and the frame's resume points
  are exactly its `await`s.
- **`await (f(x))` follows TypeScript**: inside an `async` function it is the
  operator, `await f(x)`; outside one TypeScript parses it as a call to a
  function named `await`, which is refused (NL2651) when none is declared.
- **A method is never `async`** (NL1063, a parse-time code beside the other
  declaration-form refusals), since a task keeps no `this`.
- **The cycle check runs over the whole program** once every module is
  checked, and reports at the `await` that closes the cycle, in the module
  that wrote it.

## Stage 4, part 2: the lowering

Part 2 compiles what part 1 checks, as §3 lays it out (`src/features/async/emit.ts`).
NL2653 is retired; NL2652 (wasm) stays. A program with no `async` function
writes the same IR as before, byte for byte, over every positive case.

- **A frame and a resume function per function that awaits.** `f` becomes
  `i1 @f.resume(i8* frame)`, answering true when it finished. The frame is
  `{ i32 state, parameters, answer, rest }`; `rest` holds the callees' frames
  (`kids`, sized for the largest single `await` or `awaitAll`), every
  `alloca` of the body and every value live across an `await`. The function
  is first emitted as an ordinary one and then rewritten, so every other
  lowering is untouched.
- **A function that awaits nothing is a plain function**, and awaiting it is
  a plain call; it keeps every attribute it had. One that awaits loses
  `willreturn` and `readonly` (§3, "Attributes"; `async_attributes`).
- **Frame sizes are a whole-program fact.** A callee's frame may live in
  another module, so `kids` and the `spawn` node's size are written as marks
  and replaced once every module is emitted.
- **The driver is in-process.** `spawn(f(x))` puts `f`'s frame in a
  `malloc`ed node, resumes it once and queues it if it pends;
  `@nish.async.step` and `@nish.async.drain` resume queued tasks through a
  `switch` on the task's kind, one case per spawned function, never a function
  pointer. An `async` `main` is resumed from the C entry until it finishes,
  then the queue is drained. In this stage nothing pends on the outside world,
  so a task runs until it finishes when it is first resumed, and a queue
  that still holds tasks but makes no progress traps.
- **The declared resume-order difference this adds**: `spawn` runs its task
  at once, up to its first real wait, where Node runs it only to its first
  `await` and the rest after the spawning task yields (`async_spawn`,
  `docs/LANGUAGE.md`, "Where it is not Node").
- **`--emit-ts` writes an `async` function as Node async/await** (part 3;
  NL4016, its refusal until then, is retired): `docs/LANGUAGE.md`, "Under
  `--emit-ts`", and `tests/emit-ts/async/`.

Stage 5 replaces the driver, and nothing in the frame layout: the `malloc` per
spawn with a slab per spawned kind, the queue with the executor of §4 in
`runtime-async.c` (an `epoll`/`kqueue` loop, timers, wake-ups), the trap on a
stuck queue with a wait on the kernel, and adds what pends for real —
`nish:async`'s loop, `serve`, async `fetch` and the async Postgres pool.

Three things are sound in this stage only because nothing pends, and stage 5
owes each of them before a task may wait on the kernel:

- **The arena is a stack.** A suspending function marks and releases the
  arena as a plain one does, so two tasks interleaving at a real wait would
  release each other's allocations. Each task needs its own arena, or the
  frame must hold what it allocated across an `await`.
- **A spawned task's arguments must outlive the spawner.** `spawn` copies the
  argument values into the node, not what they point to; a string or array
  built in the spawner's arena dies when the spawner returns while the task
  still waits.
- **A synchronous `main` drains its tasks only at exit.** Today every task
  has finished before `spawn` returns; once one can pend, the C entry must
  run the loop after a plain `main` too, not just after an `async` one.

## Stage 5, part 1: the executor and the first waits

Part 1 replaces stage 4's in-process queue with the executor of §4 in
`runtime/runtime-async.c` and adds the three waits every later stage builds
on: `sleep(ms)`, `readable(fd)` and `writable(fd)` in `nish:async`. Async
`fetch`, `serve`, the Postgres pool and cancellation are later parts. The
security record is [`security/async.md`](security/async.md).

- **The executor.** A task is a node from a slab per spawned kind (a free
  list refilled by doubling chunks, never given back to `malloc`), with a
  permanent index and a generation that moves on each reuse. A wait is a
  token, `(generation << 32) | (slot + 1)`, polled by the resume that follows
  the `await` (`nish_async_poll`: `-1` pending, else the answer; a bounded wait's is read by
  `nish_async_poll_outcome`); a wait that
  can be answered at once is made already fired, so the task never suspends
  for it. `nish_async_next` answers the head of the ready queue, or blocks on
  `epoll` (`kqueue` on Darwin) and a binary heap of timers, ties broken by the
  order they were made; it answers null when nothing waits. A completion whose
  generation no longer matches its task is dropped and counted
  (`nish_async_stat(1)`, ASYNC-1).
- **The driver.** `@nish.async.run` resumes the nodes `nish_async_next`
  answers through the same `switch` on the kind as stage 4, entering the
  node's region around each resume, and returns to the C entry when the next
  node is `main`'s (index 0, kind -1). `@nish.async.drain` runs it until
  nothing waits. The queue, `@nish.async.step` and the `free` per task are
  gone.
- **A descriptor wait owns a duplicate** (`F_DUPFD_CLOEXEC`), registered
  one-shot and closed when it fires, so two tasks can wait on one descriptor
  and a closed, reused number cannot answer for the new file (ASYNC-4).

The three debts stage 4 left are paid:

- **(a) The arena is a stack: a region per task.** Each spawned task owns a
  region (`runtime/runtime-region.c`), entered around every resume and freed
  when the task finishes (`tests/link/async_region_per_task`). `main` keeps
  the arena.
  An `awaitAll` call gets one too (the `awaitall-regions` stage, HF-13): it
  ran in its caller's arena before, so the first call to finish and release
  freed what a sibling still held. Its region is made when it first waits
  (`nish_region_lane`, which moves into it what the call bumped in the
  caller's arena until then), entered around every later resume, and handed
  to the caller's arena when
  the call finishes (`nish_region_adopt`, which frees the empty chunk a
  release at return leaves), so its answer stays readable and its
  temporaries are freed (`tests/link/async_await_all_lanes`,
  `async_await_all_lanes_large`, `tests/link/async_await_all_retain`). A
  call that finishes at once takes no region, a 16-byte block in the
  caller's arena instead (ASYNC-16, fixed in S7: 20.66 ms to 4.56 ms over a
  million rounds of two such calls), and a loop that takes no release keeps
  beyond its answer only that block, since a region's first chunk is
  exactly its first allocation (ASYNC-17, fixed), and the tail of a chunk a
  call doubled into (ASYNC-25, decided: a free list for those tails was
  measured in S7 and took none).
- **(b) Spawn arguments outlive the spawner.** A `string` argument is copied
  into the task's region before the task first runs (`nish_async_copy_str`);
  numbers, booleans and enums are copied by value; any other type is refused,
  NL2673 (`tests/link/async_spawn_args`, `async_sleep_spawn_string`,
  `reject_async_spawn_array_arg`).
- **(c) A synchronous `main` runs the loop.** An `async` `main` that awaits
  nothing compiles to a plain call, and the C entry then drains the executor
  before it exits with `main`'s answer (`tests/link/async_sync_main_loop`).

**How the executor is linked.** `scripts/build.sh` greps the program's IR for
`^declare [^"]*@nish_async_`: the driver declares `nish_async_next` and every
spawn, wait and async `main` declares its runtime call, so a program with
`async` gets `runtime-async.c` compiled and linked beside `runtime.c`, and any
other program links none of it. `--runtime-objects` builds it into the runtime
cache with the rest (`src/driver/run-cache.ts`), and `--runtime-from` links its
object only when wanted. Measured on this change: a non-async program's IR is
byte-identical to its IR before the executor landed (D1 over every positive
case: 918 the same, the 10 that differ all `async` by design), and `llvm-nm`
finds 0 `nish_async` symbols in `entry_main`'s binary against 49 in
`async_sleep`'s. `tests/runtime-budgets.js` holds the executor's `-Oz` `.text`
to `RUNTIME_ASYNC_TEXT_BUDGET`.

**What it does not do.** A wait has no deadline: a descriptor that never
becomes ready parks its task, and the program, until the peer sends or
closes (ASYNC-6, fixed in part 7 by `readableWithin`, `writableWithin` and
cancellation). The executor is cooperative and
runs on `main`'s thread (ASYNC-5). `--emit-ts` writes `sleep` as a
`setTimeout` and refuses `readable`/`writable` (NL4017) and the bounded
waits and task calls of part 7 (NL4018). `async` stays
refused under the wasm profiles (NL2652).

## Stage 5, part 2: async `fetch`

`await fetch(url, init)` in `nish/net/fetch` drives
`nish/net/http1-client-codec`'s parser over a non-blocking socket and parks
its task on `writable` while a connect or a write is in flight and on
`readable` while it waits for the response, so `awaitAll(fetch(a), fetch(b))`
has both requests at the server at once (`tests/link/net_fetch_async_overlap`,
whose server answers neither until both have arrived) and a slow fetch does
not hold up another task (`tests/link/net_fetch_async`).

- **The shape.** `fetch(url: string, init: RequestInit | null = null):
  Promise<Result<FetchResponse, FetchError>>`. `RequestInit` holds the method,
  fields, body, the `HttpOptions` `fetchSync` takes and an optional
  `FetchPool`. The body is read eagerly (§8).
- **One policy for both clients.** The URL check, the route and proxy choice
  (the environment's `http_proxy`, `no_proxy` and the httpoxy rule), the request
  head, the redirect rule, the resolver with the outbound policy, and the error
  texts are helpers `FetchSyncClient` and `fetch` both call, so `HTTP_E_*`
  codes mean the same thing from either (`tests/link/net_fetch_async_policy`).
- **The pool.** A `FetchPool` keeps idle connections per route (origin, or
  proxy), at most `maxIdlePerOrigin` each and 64 in all, and checks one is
  quiet before it is taken. A fetch under an outbound policy neither keeps
  nor takes one.
- **Memory.** A fetch's allocations are its awaiting function's scope's and
  go with it: 2,000 fetches, each awaited in a function of its own, leave
  `Arena.used()` where it was (`tests/link/net_fetch_async_flat`). Awaited
  straight in one function's loop, the responses stay until that function
  returns.

**What it does not do.** The name lookup blocks the process, within
`connectTimeoutMs`. A wait has no deadline (ASYNC-6), so `readTimeoutMs`
bounds nothing and `totalTimeoutMs` is checked when a wait ends. https is
refused with `HTTP_E_TLS`, naming `fetchSync`, before anything is dialled:
the TLS handshake would block, and a silent block is worse than a stated
refusal. `--emit-ts` refuses a program that uses it, as it refuses
`readable` and `writable` (NL4017). The record is
[`security/fetch.md`](security/fetch.md#the-async-fetch) (HF-10, HF-11).

## Stage 5, part 3: a task reaches what its spawner owns

Until this part `spawn(f(x))` took only numbers, `boolean`s, enums and
`string`s (NL2673): a handler could not be handed in, and no task could see
state its spawner set up. A server wants both: `spawn(task(handle, state, i))`,
where `handle` is the function each connection runs and `state` is a counter
or a table every task reads.

**The rule as built.**

- **A function argument.** A compile-time function parameter (WP29) of the
  spawned function is a position, not a value: the call is an instantiation
  of its own, one task kind each, and nothing crosses at run time. It is
  capture-free by WP29's rule, so it is accepted. The refusal names any other
  argument's type as written, never the `void` a compile-time position holds
  in `paramTypes`. (Superseded by part 8: an arrow at the call may capture
  the spawner's numbers and the objects a shared argument may be, and is
  walked with the task's rules.)
- **A shared argument.** An object, array, `Map` or `Set` argument is
  accepted when the spawner's memory outlives every task holding it. A
  spawn retains its argument: the escape analysis reads the argument of a
  spawned call as retained (`classifyUse`), so an allocation that reaches it
  *leaks* (`allocLeaks`), and the spawner, every function on the call chain
  above it and every loop pass around it lose their automatic scope, as a
  store into module state already makes them. `main`'s own allocations are
  released only after `@nish.async.drain`, when no task is left. A `using a =
  arena()` block that releases under a spawn is refused (NL2421, the
  using-arena rule, for the spawn itself and for a callee that spawns).
  A shared argument that holds, in any field or element, a `Region`, a
  `Secret`, a handle class a `using` block closes, or a `nish/threads`
  scope, lock, guard or channel is refused at the spawn (NL2691,
  `taskShareObstacle`): its spawner frees, wipes or closes that part on its
  own schedule.
- **Only from outside a task.** A function a task may run — a spawned
  function and everything it calls or awaits — allocates in the task's
  region, which is freed when the task ends; a nested task could outlive it.
  So a shared argument there is refused (NL2689), and nested spawns keep
  taking numbers and strings. A function argument that captures a local is
  refused as well (NL2690), unless the local is a number, a `boolean`, an
  enum or an object it may share (part 8, below).
- **What a task may do with it.** The spawned function is walked by the
  region rules with each shared parameter as *outer* memory. Storing memory
  the task allocated into it (a string, an array, an object) is NL2609, and
  growing it (`push`, `Map.set`, `Set.add`, `spawnPiped` appending to its
  output arrays) is NL2615, directly or through a callee, a method or an
  arrow, by the same facts a `region(...)` body is judged by. A callee
  handed both a shared object it writes into and a string or object of the
  task's is refused outright: a string has no pointer facts to say it is
  not kept. Reading it, and writing numbers, `boolean`s and enums into it,
  is allowed: they are copied.
- **The task keeps none of it.** Putting the shared object, or anything
  reachable from it, into the task's own memory is NL2610, as in a
  `region(...)` body: a constructor argument, an array or object literal, a
  field or element store, `push`, a container's `set` or `add`, a method
  that may keep its argument in its receiver, and a callee that stores one
  argument into another. Kept there, the task could store its own memory
  into the shared object through the holder, past the direct-store rule.
  An object a helper makes may hold what the helper was handed, so in a
  task a fresh helper's answer (other than a string) joins its arguments'
  origins: a holder a helper, an async helper or `awaitAll` builds from the
  shared object is not the task's alone, and a store through it is NL2609.
  The task reads and updates the shared object in place, which is all
  `serve` and the pool need.
- **Interleaving.** The executor runs one task at a time on one thread, and
  a task gives way only at an `await`, so a read-modify-write of a field with
  no `await` inside it is atomic with respect to every other task.

**Soundness cases** (each has a test):

| Shape | Answer |
| --- | --- |
| task stores through a method or a callee | walked through the callee's facts: NL2609 / NL2615 |
| task hands a callee or method both a shared object it writes into and a string or object of its own | refused (NL2609): a string has no pointer facts, so the callee's facts cannot say the one is not stored into the other |
| a local bound by `for...of`, a helper's answer, a callback's parameter, narrowing or `const [a, b] = await awaitAll(...)` | carries its value's origin; a local the walk does not bind is unknown, so storing it is NL2609 |
| the shared object put into the task's own memory: constructor, array or object literal, field or element store, `push`, `Map.set`, `Set.add`, a method that keeps it, a callee that stores it into another argument | refused (NL2610) |
| a holder of the shared object answered by a helper, an async helper or `awaitAll` | the answer joins its arguments' origins; a store through it is NL2609 |
| a `using arena()` block inside the task | its memory is the task's; storing it into the shared object is NL2609 |
| an object reachable through a field of the shared object | outer, as the field read answers outer memory |
| an array of objects | outer elements; storing a task object into one is NL2609 |
| the shared parameter aliased into a local, then stored through | the local is outer by the walk's fixpoint |
| nested spawn from a task | a shared argument is refused (NL2689) |
| the spawner reassigns its local after the spawn | the task holds the object, not the local; the object stays |
| `using` disposal of the argument | the spawner's `using arena()` around the spawn, or around a call to a function that spawns, is refused (NL2421) |
| a `Region`, `Secret`, `using` handle or `nish/threads` value inside the argument | refused at the spawn (NL2691) |
| `spawnPiped` writing into a shared array | NL2615, as `push` |

**Loose ends.** A binary whose program spawns nothing has no `nish_async`
symbol: `build.sh` links `runtime-async.c` only when the IR declares one, and
`tests/run.js` checks it. `tests/nish-cmp.js` compiles the corpus with the
seed, which does not know what the release after it ships: the 0.37.0 seed
refuses an object or function argument to `spawn`. Such a program is not
skipped. `compare` reports it as an `exit` difference ("the candidate
compiles it and the reference refuses it"), and four `DECLARED` entries,
one per program and each naming only that `exit` surface, cover
`async_spawn_fn_arg`, `async_spawn_shared`,
`tests/link/async_spawn_shared_outlives` and
`docs/cookbook/async-spawn-shared.ts`. They name this release's note
("a spawned task may reach the objects its spawner owns") and go at the
reseed that ships it, when the seed compiles them and they match nothing.

### Part 3, extended by part 8: a serve handler reaches its spawner's state (#1324)

`serveOn` spawns `serveTask(handle, ...)`, so a handler is a function
argument of a spawned task, and until this part an arrow that captured
anything was refused (NL2690): a handler could not reach a `PgAsyncPool` its
spawner made. Two routes were open: relax the capture rule, or give
`serveOn`/`serve` a context parameter handed to each handler. **The relaxed
capture rule was built**, because it leaves `std/` untouched (no new
`serve` signature to document, audit and keep beside the old one) and covers
any spawned task, not only `serve`.

The rule, in `taskFindings` (`src/features/region/rules.ts`):

- At the spawn, each capture of the arrows the task is handed (through every
  level of function argument, `capturesOf`) is a number, `boolean` or enum,
  or an object or array `sharedWithTask` admits with no `taskShareObstacle`;
  anything else is NL2690.
- Captured objects are outer memory. The task's body is walked first; it
  records, per arrow, the join of what each direct call passes for each
  written parameter. Each arrow body is then walked with the task's rules,
  its captures bound outer and its parameters seeded from those joins. An
  arrow the task hands on to a further function parameter is called where
  the walk cannot see, so its parameters are unknown: storing one into a
  capture is NL2609.
- A call that may run a handed arrow answers unknown memory, since the arrow
  may answer a capture.
- `spawnsShared` (`src/analysis/attributes.ts`) counts a captured shareable object,
  so the spawner releases no arena scope over it; an arrow that itself
  spawns makes the task `feedsTasks`, refused as a nested spawn (NL2689).
- Each arrow is its own instance (WP29), so the facts are per call site: one
  refused arrow is not hidden by another admitted at the same callee.
- A handler builds its `Response` from what a pooled query answers, so in a
  task `callOrigin` leaves an argument out of a call's answer when the
  answer's type cannot reach it (`mayShareMemory`): the heap types each side
  may hold share none, and neither holds a class that implements an
  interface, since a class converts to an interface it implements. A
  `PgAsyncResult` holds strings and arrays of numbers and strings and a
  `PgAsyncPool` numbers and arrays of numbers, so the result is the task's
  own (`reject_async_spawn_answer_reach` keeps the refusals that matter).
- Building the live check showed `pgAsyncConnect` hanging against any server
  that asks for SCRAM: `pgAsyncStartup` read before it wrote the
  SASLInitialResponse it had queued. It now writes first; the stand-in
  backend logs in by trust, so only `tests/postgres/live`'s `servepool`
  check covers it.

## Stage 5, part 7: cancellation

A task can be told to stop, and a wait can be bounded. `nish:async` adds two
awaited waits, `readableWithin(fd, ms)` and `writableWithin(fd, ms)`, which
answer `WaitOutcome.TimedOut` when the time runs out (`false`, before
[WP103](wp103-async-outcomes.md) S2), and four plain calls: `taskId()`,
`cancel(task)`, `cancelled()` and `cancelAfter(task, ms)`. A cancel is
cooperative. It sets the task's flag and fails the wait the task is parked
on; every later wait of that task fails at once, so its code runs on to its
end and its `using` scopes release. `main` is never cancelled. The rules are
[LANGUAGE.md](LANGUAGE.md#bounding-a-wait-and-cancelling-a-task)'s.

- **`serve`** cancels a request's task when its client hangs up (the answer
  is dropped), at `ServeLimits`' handler deadline (the handler's answer is
  sent and the connection goes on) and on stop (the answer is sent with
  `Connection: close`). This fixes SERVE-8.
- **`fetch`** bounds each wait by `readTimeoutMs` and by what is left of
  `totalTimeoutMs`, and a cancelled fetch answers `HTTP_E_CANCELLED`. This
  fixes HF-10.
- **The async Postgres pool** answers -3 to a cancelled claim, and fails a
  cancelled query with `PG_ERR_CLOSED`, closing its connection. No
  CancelRequest is sent (PG-37, accepted).
- **The executor** fixes ASYNC-6. A stale or finished task's handle answers
  false (ASYNC-18).

`--emit-ts` refuses the new calls (NL4018). A program that does not use
them compiles to the same IR as before.

Not in this part: a context `serve` hands each handler, such as an async
Postgres pool. Inside a spawned task, a call through a function-typed
parameter is judged by facts that assume the worst for every pointer
argument, so `serve`'s task may not hand its handler anything it shares: the
region rules refuse `await handle(new Request(r), ctx)` with "may store
memory outside the region into it" and "may grow it", whatever the handler's
body. Lifting that needs facts per function value, in `src/features/region/rules.ts`.

## Stage 6: a task reads its spawner's request in place (design B)

The owner chose design B for the rest of stage 6 (#1637): a spawned task
reads its spawner's slot in place, through a borrowed view it may neither
grow, write a pointer into, keep past its end nor hand to anything that does,
so `serveTask` in `std/net/serve.ts` stops copying the request. The spike
(#1595) measured that copy at about 370 instructions a request on
`plaintext` and `json`, and showed the task-memory rules refuse the in-place
read with no library-only route around them; the construct is the route
(#2104).

- **The rule.** `lend(x)` from `nish:async` takes one object or array the
  task was handed and answers it as given. Inside a spawned task the view,
  and what is built from it, is the spawner's memory: the task may read it,
  write numbers into it, copy out of it and hand it to a callee or a
  constructor whose answer does not let it out. Storing a pointer into it,
  growing it, or handing it to a callee that does either is NL2822
  (`tests/link/async_lend_store`); `lend` of a number, `boolean`, enum or
  `string` is NL2693. Outside a task, and under `--emit-ts`, `lend` is the
  identity (LANGUAGE.md, "`lend(x)` reads a spawner's object in place").
- **The lowering.** `lend` lowers to its argument (`src/codegen/emit.ts`), so the
  task reads the spawner's pointer; `src/features/region/rules.ts` gives the view its
  spawner's origin and judges what may hold it, from the per-callee store
  and keep facts in `src/analysis/attributes.ts`.
- **The library.** `serveTask` hands its handler
  `new Request(lend(st.reqs[k]))`. The connection lends its parsed request
  head out for the task's life (`ServeConns.lendOut`), keeps a lent head out
  of its head pool so a restart cannot hand it to the slot's next connection
  (`Http1Connection.lendParsed`, `tests/link/net_http1_server_lend_park`),
  and takes it back when the task ends (`giveBack`). A pipelined next
  request is parsed into the head only after the task's last step, and a
  handler that would keep its `Request` past then is refused
  (`tests/link/net_serve_lent_window`, `tests/link/net_serve_handler_keeps`,
  [serve.md](security/serve.md)). Answered bytes and the public API are
  unchanged.
- **The measurement and the regate.** §6, "After the in-place request read":
  the async entry runs 316 and 286 fewer instructions a request on
  `plaintext` and `json` (its gap to the explicit entry narrows by 314 and
  289), 7 of the 11 cells the gate then judged are inside, and the gate is
  not met. The 2026-12-17 run judges three cells (`plaintext` 1024 and
  4096, `json` 16) and finds only `json` 16 inside (BENCHMARKS.md, "TechEmpower:
  the gate after the in-place start and the router's block scan"). The
  2026-12-19 `run.sh` run, after serve's depth-first bursts and batched
  sends, was taken at a branch commit `main` cannot reach. On `main`, the
  interleaved `bench/serve-plain/tfb-ab.sh` run, with an A-vs-A band a
  cell, puts `json` 16 inside (+0.1% against a 4.7% band) and `plaintext`
  outside at 1,024 (−13.4% against 3.4%) and 4,096 (−4.6% against 2.7%)
  (BENCHMARKS.md, "TechEmpower: the gate after serve's depth-first bursts
  and batched sends"). Counted per request the server handled, the async
  entry runs 5,676 to 5,704 instructions a request on `plaintext` at 256 to
  4,096 connections and 8,365 on `json` at 16, so #3292's sixth criterion
  (6,282 and 9,348) is met at every cell. Divided by the responses `wrk`
  counted instead, `plaintext` 4,096 reads 6,589, because `wrk` stops with
  up to 65,536 pipelined requests sent that the server has largely handled.
  The gap to the explicit entry is the task each request runs as and
  `Router.match`: the one cut tried in `Router.match` (a `nish:simd` compare
  in `routerSameBytes`) is not exercised by this app's routes (their static
  path table is 15 bytes, so no range has 16 bytes after it), so its 1
  instruction a request is noise, and it is not kept; the
  task is the `async` handler's API, which #1637 keeps. The regate on
  `main` at `ac8934e0d` (#3521), the unchanged `run.sh` with its default 3
  rounds, puts 10 of the 25 cells outside their bands, `plaintext` 1,024
  and 4,096 among them, so the gate is missed; a 5-round run of the same
  script puts 11 outside ([the stage 6 regate](BENCHMARKS.md#techempower-the-stage-6-regate-on-main-database-cells-included-wp49-stage-6)). After
  the clock cut the default, now 5 rounds, puts 10 of 25 outside and a second
  run 8 ([the regate after the clock cut](BENCHMARKS.md#techempower-the-stage-6-regate-after-the-clock-cut-against-its-merge-base-wp49-stage-6)).
  Review changed the cut after that regate; as it lands it has a table of its
  own ([cut 1](BENCHMARKS.md#cut-1-one-clock-reading-a-turn), the last one).
  The fall in peak RSS, about 30 MiB, is the earlier depth-first change's and
  not the clock cut's (BENCHMARKS.md, "TechEmpower: the gate after serve's
  depth-first bursts and batched sends").

## Not in this work package

- Promises as values: arrays of them, `Promise.all` over an array, `.then`.
- Moving a waiting task to another process or thread. A task's frame and
  region point into its process's memory. Spreading load is done per
  connection (§6 item 2), and heavy CPU work goes to a job worker over
  `nish/sync/ring` (`examples/prefork-jobs.ts`).
- `async` iterators and `for await`.
- `async` on `--profile wasm`: [wp54-async-wasm.md](wp54-async-wasm.md),
  proposed, with the page as the executor.
- The handler over HTTP/2 and HTTP/3 (WP43). `serve` starts on HTTP/1.1, as
  the handler did.
