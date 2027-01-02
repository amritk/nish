# An async server

`nish/net/serve` answers HTTP/1.1 requests from an `async` program, one
request per task. You write one `async` function that takes a `Request` and
gives back a `Response`; `serve` runs the loop, routes each request through a
[`Router`](http-router.md), and calls your function in a task of its own for
every request that arrives whole. While a request's task awaits — a sleep, a
socket, another service — the server goes on taking and answering others.

It drives the same HTTP/1.1 connections as the pull-style
[API server](api-server.md) handler, by the same rules: keep-alive,
pipelining, chunked bodies, `HEAD`, the timeouts and the 404 and 405 answers
behave as that page says.
Reach for `nish/net/handler` directly when the program is not `async`, or
answers every request without waiting on anything.

The rules for `async`, `await` and `spawn` are in
[Async functions](../language/async.md).

## A first server

The examples on this page build with
[`--allow-panics`](cli.md#asking-what-a-program-can-do): `nish/net/serve` and
`nish/net/postgres-async` keep panic sites no proof removes yet, so a call to
them is refused by default until the standard library is made panic-free. The
code you write around them needs no such flag: the examples build the route
table with `routerChecked`, read a parameter with `tryParamNumber`, and answer
400 when it is not a number, so nothing in them panics on a bad request.

<!-- allow-panics: calls `std/net/serve.ts` code that keeps or reaches panic sites (in `std/bytes.ts`) no proof removes yet -->
<!-- nish:ok --allow-panics -->
```ts
import { Request, Response, ServeLimits, refuse, serve } from "nish/net/serve";
import { RouterLimits, routerChecked } from "nish/net/router";
import { sleep } from "nish:async";

// The routes, in the order they are added: `add` answers 0, 1, 2.
const HOME: i32 = 0;
const USER: i32 = 1;
const ECHO: i32 = 2;

const handle = async (req: Request): Promise<Response> => {
  switch (req.route) {
    case HOME:
      return new Response(200).text("hello\n");
    case USER: {
      // `/users/:id` has parameter 0; one that is not a number is -1.
      const id = req.tryParamNumber(0);
      if (id.isErr() || id.value < 0) {
        return new Response(400).text("the id is a number\n");
      }
      await sleep(5); // the loop answers other requests meanwhile
      return new Response(200).json(`{"id":${id.value}}`);
    }
    case ECHO:
      return new Response(201).text(req.text());
    default:
      return refuse(req); // 404, or 405 with its Allow
  }
};

export const main = async (): Promise<i32> => {
  const table = routerChecked(new RouterLimits());
  if (table.isErr()) {
    console.error(table.error);
    return 1;
  }
  const router = table.value;
  router.add("GET", "/");
  router.add("GET", "/users/:id");
  router.add("POST", "/echo");
  return await serve(8080, router, new ServeLimits(), handle);
};
```

`serve(port, router, limits, handle)` listens on every address at `port`
and does not return while it serves. It answers 0 once it stops (see
[Stopping](#stopping)).

## Reading a request

A `Request` reads the server's parsed request in place, with no copy: the
server lends it to your task (`lend` of `nish:async`) and takes it back when
the task ends. Reading it never touches another request's memory, and it
stays readable to the end of the task, even after the client hangs up and
another client's connection takes its place. Copy out what must outlive the
task; the compiler refuses a handler that stores the request itself
somewhere that does.

| Member | What it gives |
| --- | --- |
| `route` | The number `Router.add` answered for the route that matched, or a negative `ROUTER_*` code when none did |
| `method()` | The method, as sent: `"GET"`, `"POST"`, ... |
| `path()` | The path, without the query |
| `param(k)` | Route parameter `k` (0 is the first `:name`), percent-decoded; `""` when malformed. A `k` the route does not have panics, as it does for the two below |
| `paramNumber(k)` | Parameter `k` as a decimal number, or -1 when it is not one |
| `paramMalformed(k)` | Whether parameter `k` held a bad `%` escape |
| `query(name)` | The first query value named `name`, form-decoded; `""` when there is none |
| `header(name)` | The value of the first field named `name`, which you give in lowercase; `""` when absent |
| `text()` | The body, as a string; `""` when there is none |

## Answering

Make a `Response` with its status and give it one body:

| Builder | Content type |
| --- | --- |
| `new Response(s).text(str)` | `text/plain; charset=utf-8` |
| `new Response(s).json(str)` | `application/json` |
| `new Response(s).bytes(type, buf, off, len)` | `type`, with `len` bytes of `buf` from `off`; an empty `type` sends the body with no `Content-Type`. The window must lie inside `buf`: the compiler refuses one it sees outside (NL2828) and one it cannot prove inside, unless the build passes `--allow-panics`, where that window is checked at run time and stops the program when it falls outside. For a window from runtime data, `tryBytes`, with the same arguments, answers an `Err` instead |
| `new Response(204)` | none, and no body |

`refuse(req)` answers a request no route took the way the router says: 404,
or 405 with an `Allow` listing the methods the path does take, both as an
RFC 9457 problem.

A response whose status is outside 200 to 599, whose body is larger than
`responseBytes`, or whose content type is longer than 128 bytes or holds a
line break or another control character is not sent as written: the client
is answered 500 instead. A 204 or 304 goes without its body.

## Reaching the program's state

A handler written as an arrow inside `main` may use what `main` made: a
counter object, a cache, the async Postgres pool. Every request's task
shares those objects with `main`, in place, so a handler reads and updates
their numbers and awaits a pooled query, and builds its answer in its own
memory:

<!-- allow-panics: calls `std/net/serve.ts` and `std/net/postgres-async.ts` code that keeps or reaches panic sites (in `std/bytes.ts`) no proof removes yet -->
<!-- nish:ok --allow-panics -->
```ts
import { Request, Response, ServeLimits, refuse, serve } from "nish/net/serve";
import { RouterLimits, routerChecked } from "nish/net/router";
import { secret, wipe } from "nish:secret";
import { PgConfig, pgTarget } from "nish/net/postgres";
import {
  PgAsyncParams, PgAsyncPool, pgAsyncClaim, pgAsyncConnect, pgAsyncQuery, pgAsyncRelease,
} from "nish/net/postgres-async";

const bytesOf = (text: string): u8[] => {
  const out: u8[] = [];
  const n: i32 = toI32(text.length);
  for (let i: i32 = 0; i < n; i++) {
    out.push(toU8(text.charCodeAt(i)));
  }
  return out;
};

class Stats {
  served: i32 = 0;
}

export const main = async (): Promise<i32> => {
  const config = new PgConfig();
  config.user = "app";
  const pool = new PgAsyncPool(4);
  const password = secret(bytesOf("app password"));
  await pgAsyncConnect(pool, config, password, pgTarget("127.0.0.1", 5432));
  wipe(password);
  const stats = new Stats();
  const table = routerChecked(new RouterLimits());
  if (table.isErr()) {
    console.error(table.error);
    return 1;
  }
  const router = table.value;
  router.add("GET", "/articles/:id");
  return await serve(8080, router, new ServeLimits(), async (req: Request): Promise<Response> => {
    if (req.route !== 0) {
      return refuse(req);
    }
    const id = req.tryParamNumber(0);
    if (id.isErr() || id.value < 0) {
      return new Response(400).text("the id is a number\n");
    }
    const served: i32 = stats.served;
    if (served < 2147483647) {
      stats.served = served + 1; // a count that stops at its top, never wraps
    }
    const ticket: i32 = await pgAsyncClaim(pool);
    if (ticket < 0) {
      return new Response(503).text("no connection\n");
    }
    const params = new PgAsyncParams();
    params.int(id.value);
    const r = await pgAsyncQuery(pool, ticket, "select title from article where id = $1", params);
    pgAsyncRelease(pool, ticket, r.reusable);
    if (!r.ok() || r.rows === 0) {
      return new Response(404).text("no such article\n");
    }
    return new Response(200).text(r.text(0, 0));
  });
};
```

What the arrow captures is checked as a spawned task's function argument
([Async functions](../language/async.md)): numbers, booleans, enums, and
objects or arrays a task may share. A handler that stores its own memory
into a shared object (`stats.last = req`), grows a shared array, or hands
one to a further `spawn` is refused, because the task's memory is freed
when the request is answered. Keep what must outlive a request in numbers,
or in the database.

## Order and pipelining

A client that sends several requests on one connection without waiting gets
the answers in the order it sent them: the server reads a connection's next
request only once the one before it is answered, so a later request's task
starts only after the earlier answer is ready. Requests on one connection run
one at a time; two clients never wait on each other.

A burst whose handlers answer without waiting is answered within one turn of
the server's loop, and the answers go out together in one write while they
fit the connection's 64 KiB output; a client that stops reading gets what fits
and the rest as it reads, still in order. If the client hangs up mid-burst,
the task that is waiting is cancelled; requests behind it that were already
read still run, and their answers are dropped. `ServeStats.sends` counts the writes.

## Limits

`ServeLimits` holds every cap, set before `serve`:

| Field | Default | Past it |
| --- | --- | --- |
| `connections` | 256 | A new connection is closed as it is accepted |
| `inFlight` | 256 | The request is answered 503 |
| `headerBytes` | 16,384 | 431, and the connection ends |
| `bodyBytes` | 1,048,576 | 413, and the connection ends |
| `responseBytes` | 65,536 | 500 instead of the response |
| `deadline` | 30,000 | Milliseconds a request's task may run; the task is cancelled (see below) |
| `headTimeout` | 30,000 | Milliseconds for a whole request head; the connection is closed |
| `idleTimeout` | 60,000 | Milliseconds with no byte read or written; the connection is closed |
| `maxRequests` | 0 (none) | The server stops (see below) |

One field is not a cap: `server`, "" by default, names the server. Set, every
`Response` your handler returns carries it as a `server` field in its head
(`limits.server = "nish"` writes `server: nish`); the answers the server writes
itself carry none: a `refuse(req)` (404, or 405 with its `Allow`) and 400, 413,
431, 500 and 503. The server makes it into bytes once, as it starts.

`serve` and `serveOn` return -22 (EINVAL) as they start, serving nothing, when
the limits cannot be served with: a `connections` or `inFlight` below 1, a
negative `responseBytes`, a cap the HTTP/1.1 connection refuses, such as a
`headerBytes` below its minimum, or a `server` holding a control byte such as CR or
LF. They return a failed poll set's or wake socket's negative error the same
way, and `serve` returns `tcpListen`'s.

Each request's task runs in a memory region of its own, and everything it
allocates goes when it answers, so the server's arena stays flat however many
requests it answers.

<a id="cancellation" style="scroll-margin-top: 65px"></a>

## When a task is cancelled

The server cancels a request's task when its client hangs up, when its
`deadline` passes and when the server stops. A cancel never stops your
handler mid-line: every `await` it is parked on answers at once, `false` or,
from a bounded wait, `WaitOutcome.Cancelled`, and so does every one it makes
later, so the handler runs on to its end, its
`using` bindings are disposed and its region is freed. Check `cancelled()`
from `nish:async` after an `await` that failed, and answer:

<!-- allow-panics: calls `std/net/serve.ts` code that reaches `std/bytes.ts` panic sites no proof removes yet -->
<!-- nish:ok --allow-panics -->
```ts
import { cancelled, sleep } from "nish:async";
import { Request, Response } from "nish/net/serve";

const slow = async (req: Request): Promise<Response> => {
  const slept = await sleep(5000);
  if (!slept && cancelled()) {
    return new Response(503).text("past the deadline");
  }
  return new Response(200).text("done");
};

export const main = (): i32 => 0;
```

- **A hang-up**: nobody reads the answer, so it is dropped.
- **The deadline**: the answer is sent, and the connection goes on.
- **A stop**: the answer is sent with `Connection: close`.

The async `fetch` answers a cancelled wait with `HTTP_E_CANCELLED`, and the
async Postgres pool fails a cancelled claim with -3, so a handler that awaits
either ends as quickly. A handler that computes for a long time without an
`await` is not reached until it awaits.

<a id="stopping" style="scroll-margin-top: 65px"></a>

## Stopping

With `maxRequests` above 0, the server stops taking requests once it has
answered that many: each connection is answered what it already sent, told
`Connection: close`, and closed, every task still running is cancelled, and
`serve` returns 0 when none is left. A client that was active in the last
two seconds and does not close its end can hold that return for up to three
seconds more, and one that does not read its answer holds it until
`idleTimeout`.

## Running it

A server is a native program: `readable` and `writable` in `nish:async`,
which the server waits on, are refused by `nish --emit-ts` with NL4017, and
the cancellation calls, `raceAll`, and an `awaitAll` of `Result`s, with NL4018
([Async functions](../language/async.md)), so a program that serves cannot be
turned into TypeScript.

One process answers on one core. To use more, run one worker a core under
[`nish/net/prefork`](networking.md#one-core-per-worker): set `listenPort` in its
`PreforkConfig`, and have each worker call `serveOn` with its own
`preforkListener(process.argv)`, then `serve`'s router, limits and handler, and
a `new ServeStats()`. `serve` itself cannot share a port, so a second worker
calling it fails to listen.

On Linux, `pin = true` beside `listenPort` keeps each worker on its own core
and hands a connection to the worker on the CPU that received it, so clients
whose packets all arrive on a few CPUs leave the other workers idle. Add
`steer = false` to keep the workers pinned and let the kernel spread the
connections by a hash of their addresses instead.

## Answering a request without a socket

Inside a Node server, or on a function host, something else owns the connection
and hands your program one request. `dispatch`, from `nish/net/dispatch`, takes
that request as bytes and answers it as bytes, with the same router, limits and
handler you would give `serve`:

<!-- allow-panics: calls `std/net/serve.ts` code that reaches `std/bytes.ts` panic sites no proof removes yet -->
<!-- nish:ok --allow-panics -->
```ts
import { dispatch } from "nish/net/dispatch";
import { Router, RouterLimits } from "nish/net/router";
import { Request, Response, ServeLimits, refuse } from "nish/net/serve";

const handle = async (req: Request): Promise<Response> => {
  if (req.route === 0) {
    return new Response(200).text(`hello ${req.param(0)}\n`);
  }
  return refuse(req);
};

export const answer = async (input: u8[]): Promise<u8[]> => {
  const router = new Router(new RouterLimits());
  router.add("GET", "/hello/:name");
  return await dispatch(router, new ServeLimits(), handle, input, toI32(input.length));
};
```

The router is made inside `answer`, once a call, because a `Router` cannot be a
module-level constant. Build the file as [an addon with an exported `async`
function](interop.md#exporting-an-async-function):

```console
$ nish answer.ts --allow-panics --threads -o build/ --emit-napi-async answer-napi.c
$ $NISH/scripts/build.sh build/*.ll $NISH/runtime/runtime.c answer-napi.c \
    -o answer.node --profile napi --threads
```

Then call it from Node with a whole request, head and body together:

```js
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { answerAsync } = require("./answer.node");

const request = "GET /hello/ada HTTP/1.1\r\nHost: example.com\r\n\r\n";
const reply = await answerAsync(Buffer.from(request));
// HTTP/1.1 200 OK, content-type, content-length: 10, then "hello ada\n"
```

Call `answerAsync`, not `answer`, in a server: `answer` holds Node's event loop
until the handler is done. The answer is the one `serve` would send, with these
differences:

- It has no `connection`, `date` or `server` field. Add the ones you want as you
  send it.
- The input is exactly one request. One that ends early, or has a byte after its
  end, is answered 400, and the handler is not called.
- There is no 503. You decide how many calls run at once.
- Any number of distinct content types is sent. `serve` answers a 65th 500.
- Past the `deadline`, a wait that is over at once, such as `sleep(0)`, may
  answer true, where under `serve` it answers false. The handler is cancelled
  all the same: `cancelled()` is true.

Of `ServeLimits`, `dispatch` reads `headerBytes`, `bodyBytes`, `responseBytes`
and `deadline`. `responseBytes` is 64 KiB unless you raise it, so a handler that
returns a 1 MiB body is answered 500 by default. The limits bound what your
handler is given and returns, not the memory Node has already spent on the
request you pass in: cap that in Node.

At the `deadline` the handler is [cancelled](#cancellation) and the answer it
then returns is sent. The time it computes counts, but only an `await` ends
early: a handler that never waits is not reached, so its call lasts as long as it
does.

Each `answerAsync` call that waits holds one of Node's pool threads, which file
and DNS work also use. There are four by default, so four slow handlers make a
fifth call wait, and a `fs.readFile` too. Raise `UV_THREADPOOL_SIZE` as you start
Node, and keep the `deadline` short.
