# Security record: the async server

The record of `nish/net/serve`, which drives `nish/net/http1-server`'s
connections from a readiness loop that is an `async` function, and answers
each request in a task of its own.
It says what the server holds per connection and per request, what each cap
answers, what a task may reach of the server's memory, and the test that pins
each property. It is written with the code rather than after an audit, so
that the audit of the HTTP application layer starts from evidence.

It is also the record of `nish/net/dispatch`, which answers one request given
as bytes, with no socket and no loop, by the same rules.

Anchors are function names in `std/net/serve.ts`, and in `std/net/dispatch.ts`
where they start with `dispatch`.

**Result.** The server adds no parser: the request line, the fields, the
body framing, the head and body caps and the timeouts are the carrier's
(`docs/security/http1-codec.md`), and routing is the router's
(`docs/security/router.md`). The queueing, ordering and late-answer rules
are `nish/net/handler`'s (`docs/security/handler.md`), carried into the
server's own `ServeConns` rule for rule when WP49 stage 6 had it drive the
carrier itself (SERVE-17). What it adds is a fixed set of request slots, each
request lent to its task to read in place, and a copy of each answer back
into its slot's preallocated buffers. Every one of those is
bounded by a `ServeLimits` field the program set: the slots by `inFlight`,
an answer's body by `responseBytes`, its content type by 128 bytes. How a
lent request stays its own exchange's, and how long it lives, is
[the request's lifetime](#the-requests-lifetime) below.

A task never writes past its slot's buffers and never stores its own memory
into the server's: the spawn rule (`docs/LANGUAGE.md`, NL2609, NL2610,
NL2615) refuses the program that would. The task reads the request
through `lend` (`nish:async`), whose view the checker refuses to store
anywhere that outlives the task (NL2822), and copies its answer into its
slot's buffer with `set`, which stores bytes, never a pointer. A response the program got wrong — a status outside 200 to 599, a
body larger than `responseBytes`, a content type too long or holding a
control byte — is answered 500, never sent as written, and never stops the
server. Review before merge found one fault and fixed it with a test that
failed before the fix (SERVE-5): a content type holding CR or LF reached the
carrier, which refused the head, and the loop panicked, ending the server
for every client. A second was found while building the in-place read
and fixed with a test that failed before the fix (SERVE-18): a draining
close gave a lent head to the connection pool's spares while the slot kept
it too, so one buffer had two owners. A stop that closed a connection while
its client was still sending could cut the last answer short with a reset, and
is fixed with a test that failed before the fix (SERVE-29).

A task that never answered held its slot, and kept the server's drain from
finishing, until the cancellation stage of WP49 (SERVE-8): the server now
cancels a task whose client hung up, a task past `deadline`, and every task
still running when it stops. One is accepted: the server keeps at most
64 distinct content types (SERVE-9).

`dispatch` adds no parser either: the request is read by the carrier's
`Http1Parser` under the carrier's caps, and routed, refused and answered by
the functions `serve` uses. What it adds is one rule `serve` cannot have:
its input is exactly one request, so bytes after the request, and input that
ends before it, are answered 400 and never reach `handle` (SERVE-23,
SERVE-24). Each call allocates what it needs, each size bounded by the
input's length or a `ServeLimits` field (SERVE-25). It bounds no number of
calls at once: that is the host's (SERVE-28).

## Scope

| File | Functions |
| --- | --- |
| `std/net/serve.ts` | `ServeLimits`; `ServeStats`; `Request` (`method`, `path`, `param`, `paramNumber`, `paramMalformed`, `query`, `header`, `text`); `Response` (`text`, `json`, `bytes`); `refuse`; `serve`; `serveOn`; the private `ServeState`, `serveFreeSlot`, `serveAnyBusy`, `serveAnswer`, `serveFields`, `serveType`, `serveBytes`, `serveTask`, `serveTick`, `serveFinished`; `ServeStats.sends`; the private `ServeExchange`; the private `ServeConns` (`turn`, `drain`, `acceptAll`, `flush`, `flushFull`, `front`, `giveBack`, `drive`, `driveOn`, `settle`, `roomy`, `growSlots`, `acquire`, `release`, `req`, `begin`, `enqueue`, `ready`, `take`, `live`, `hungUp`, `closeSlot`, `forget`, `send`, `finish`, `refuse`, `problem`, `allowFor`), `serveProblem`, `serveSpanIs`, `serveAllowAppend`; shared with `dispatch`: `serveProblem`, `serveBytes`, `serveParamSlots`, `serveU8s`, `serveI32s`, `serveTypeIsText`, `serveRoute`, `serveAllowMask`, `serveAllowValue` |
| `std/net/dispatch.ts` | `dispatch`; the private `reasonOf`, `writeAnswer`, `refusedAnswer`, `problemAnswer`, `noRouteAnswer`, `responseAnswer`, `spanLength`, `nextStep`, `headEnd`, `readRequest`, `expiry`, `handleInTime` |

Out of scope: the carrier, the router and `HttpRequest` (the handler's
record), each with its record;
the executor and the spawn rule (`docs/security/async.md`); and what a
program's `handle` does with a request.

## Threat model

The attacker is the client: every byte of every request is theirs, they may
open as many connections as the listener accepts, pipeline, send slowly or
not at all, and leave at any moment, including while a task holds their
request.

A win is a panic or a stopped server, memory or time a request can make the
server spend beyond the limits the program set, one peer receiving an answer
meant for another, an answer sent out of request order on one connection, or
a task reading or writing another request's memory. The program, its
`ServeLimits` and its `handle` are trusted; but `handle` builds its response
from the request, so a response field the peer can shape (a content type
echoed from a header, a body sized by the request) is treated as the peer's.

For `dispatch`, the attacker is whoever wrote the request: every byte of
`input[0 .. length)` is theirs, and so is where it ends, because a host may
pass on a buffer it framed differently from this parser. The host is trusted
with the router, the limits, `handle`, `length` and how many calls it makes at
once. A win is a panic, which would end the host's process; a request hidden
behind another one; an answer that `serve` would not have given; or memory
beyond what the input's length and the limits allow.

## The request's lifetime

A task reads the server's record in place, through `lend` (`nish:async`):
`serveTask` hands `handle` a `Request` over `lend(st.reqs[k])`, with no copy.
The checker refuses a task that stores a lent view, grows it, or hands it to
a callee that does either (NL2822, "a view `lend` borrows is its spawner's
memory, lent only while the task runs"; its negatives are
`tests/cases/reject_async_lend_store` and `tests/link/async_lend_store`), so
the task reads the record only while it runs, and the server keeps it
unchanged until the task ends:

1. **A request record is the server's, and is lent from the spawn to the
   task's end.** `ServeConns.begin` takes an `HttpRequest` from a pool of
   spares (`acquire`, which builds one only when every built record is
   held), points its head and spans at the carrier's parser's own arrays
   rather than copying them, routes it and records the head's offsets; the
   body is gathered into the record's own array, grown to the largest body
   it has read, at most `bodyBytes`. At the spawn the loop lends it out
   (`lendOut`), and takes it back (`giveBack`) once the task has ended and
   its answer is written; a request answered 503, or a connection closed
   first, gives its record back at once (`release`). What the exchange needs
   besides — its state, its route, the answer's pending bytes — is the
   slot's own `ServeExchange`.
2. **Nothing rewrites a lent head while its task runs, and nothing a
   handler reaches reads it after.** The parser reads a connection's next
   request only once the one before it is answered (SERVE-6). The task's
   last step copies the answer into the slot's own arrays (`st.bodies`,
   `st.types`) and only then queues its slot in `st.finished`; the loop's
   `serveAnswer` then writes that answer, and its `finish` and `driveOn`
   may parse a pipelined next request into the same head before `giveBack`
   ends the loan. That window opens after the task's last step and closes
   at `giveBack`, in the same pass of the loop, and in it the loop reads
   only the slot's arrays, never the record. That window is argued from
   the code named here; no test pins it. A handler cannot carry a view
   of the head into it: `serveOn` instantiates `serveTask` with the handler,
   and the lend rule refuses a handler that keeps its `Request`, stores it,
   or hands it to a task of its own (NL2822,
   `tests/link/net_serve_handler_keeps`). What a test pins is the
   loan while the task runs: a handler that waits holds a head no
   pipelined request is parsed into (`tests/link/net_serve_lent_window`).
   A connection that closes
   while its task runs — a hang-up, a deadline, a draining close — restarts
   for the next connection on its slot, which would hand the parser's head
   to that connection's bytes; `lendOut` therefore marks the head and spans
   as lent (`Http1Connection.lendParsed`), and a restart meanwhile gives the
   parser the slot's spare head and spans instead, leaving the lent ones to
   the record. `giveBack` ends the loan (`unlendParsed`); when the
   connection restarted meanwhile, the record's head and spans are nobody
   else's and become the slot's spares for its next `lendOut`. A resting
   connection's `park` gives no lent head to the pool (SERVE-18).
3. **`Request` and `Request.raw` are the task's view, and go when it ends.**
   A handler may keep neither: the spawn rule refuses a program that stores
   one in anything the task shares (NL2609; the guide's `stats.last = req`),
   and NL2822 a store of the lent view itself. What the handler made from
   the request — a string, a number — is its own. A hang-up or a deadline
   that cancels a task leaves its request readable until the task ends,
   even once the slot has closed and taken the next connection (SERVE-17).
4. **The server reads only the slot's exchange again.** `serveAnswer`
   answers through the slot and generation the loop took, never through
   anything the task made; the generation is what drops an answer for a
   connection that closed meanwhile (SERVE-10).

## Findings

Rows SERVE-1 to SERVE-4, SERVE-6, SERVE-7 and SERVE-10 are the shapes an
attacker's traffic can take, each checked and found to hold; they are
recorded so that the audit can see what was tried. SERVE-5 was fixed before
merge and SERVE-8 by the cancellation stage; both are counted as fixed in the
index. SERVE-14 and SERVE-22 are open and counted; SERVE-9 and SERVE-11 to SERVE-13 are accepted. SERVE-11 to SERVE-14
are what one client's connections, rather than its requests, can hold: each is
bounded by a `ServeLimits` field, and none by the peer. SERVE-15 holds and is
not counted: the field it guards is the program's, not the peer's. SERVE-16 and SERVE-17 hold
and are recorded because the loop changed under them. SERVE-18 was fixed
before merge, with the in-place read, and is counted as fixed. SERVE-19 holds and is not
counted: its limits are the program's, not the peer's. SERVE-20 and SERVE-21 hold and
are recorded because stage 6's burst order and its shared clock readings
changed the loop under them. SERVE-22 is what those readings do not cover: it is
older than they are, and was found by the review that checked them.

SERVE-23 to SERVE-28 are `dispatch`'s. The first five hold: they are the
shapes a hostile input can take. SERVE-28 is accepted: it is what the host
has to bound.

| Id | Severity | Where | Description | Disposition |
| --- | --- | --- | --- | --- |
| SERVE-1 | Medium if it failed | `serveOn`, `serveFreeSlot` | Requests must not make the server spawn tasks or allocate slots without bound. | **Holds.** A slot is made only while fewer than `inFlight` exist; with every slot busy, a whole request is answered 503 (`stats.busy` counts it) and no task is spawned. Slots are reused, never freed, so the server holds at most `inFlight` slots' worth of response and type buffers. Pinned by "in flight: 503". |
| SERVE-2 | Medium if it failed | `ServeConns` (`slots`) | Connections must be bounded. | **Holds.** `connections` is the carrier's pool size; past it the carrier's accept closes the new connection unanswered (`H1_POOL_FULL`). Pinned by "connections: closed". |
| SERVE-3 | Medium if it failed | `ServeConns` (`Http1Config`) | A header section or body must not grow past its cap. | **Holds.** `headerBytes` and `bodyBytes` are the carrier's `maxHeaderBytes` and `maxBody`; it answers 431 or 413 and ends the connection before the server sees the request (HANDLER-1). Pinned by "header cap: 431" and "body cap: 413". |
| SERVE-4 | Medium if it failed | `serveTask`, `serveAnswer` | A response must not write past its slot's buffers, nor reach the carrier as something it refuses. | **Holds.** The task writes a body only when its `length` is neither negative nor past `responseBytes` or the body it names, and a type only when it fits 128 bytes, else it marks the slot -1; `serveAnswer` answers 500 for a marked slot and for a status outside 200 to 599, and counts `stats.failed`. A body the slot holds is copied whole with one `set` (`set` refuses a source longer than its target), and only `length` bytes of it are sent; a body wider than the slot is copied byte by byte up to `length`. Pinned by "response cap: 500", "bad status: 500", "negative length: 500", "length past the body: 500", "body past its length" and "body past the slot". |
| SERVE-5 | Medium | `serveType` | A content type holding CR, LF or another control byte made the carrier refuse the head, and `HttpHandler.start` panicked on the refusal, so a peer whose input reached the type stopped the server. | **Fixed.** `serveType` refuses a type with a byte under 32 other than tab, or 127 — the carrier's field-text rule — so the request is answered 500. Before: `link/net_serve` panicked with "the carrier refused the head (-22)" and exited 1 after "bad status"; after: "bad type: 500". |
| SERVE-6 | High if it failed | `serveOn`, `serveTask` | Pipelined answers must go out in request order, and one task must never read or write another request's memory. | **Holds.** The carrier reads a connection's next request only once the one before it is answered (HANDLER-4's rule, kept by `ServeConns.drive`), so one connection has at most one slot. A task reads only its slot `k`'s request, lent to it in place (the record no other exchange holds until `giveBack`), and writes only slot `k`'s buffers; a slot is reused only after the loop sent its answer. Pinned by "pipelined 1: ... slept 60" before "pipelined 2: ... slept 1" — the second request is read only once the first, slower one is answered, so this pins serial order on a connection, not a reordering of tasks that finish out of order — and by 4000 pipelined answers checked in order. |
| SERVE-7 | Medium if it failed | `serveTask`, `serveOn` | The server's memory must not grow per request. | **Holds.** A task's allocations — the `Request` over its lent record, the `Response`, `handle`'s own — live in its region and go when it ends; the loop allocates no per-request object in the arena once its slots and type cache are warm. What the runtime allocates outside the arena for a task's frame and region is not measured here. `Arena.used()` in the server's loop is 48 bytes after 100 requests and 48 after 4000 (also 48/48 at 200, 1000 and 8000). Pinned by "arena flat: true"; peak RSS by `tests/link/net_serve_rss_flat`, whose 256 KiB band over 4500 requests bounds a per-request leak to under about 58 bytes (Linux only). |
| SERVE-8 | Low | `ServeLimits.deadline` | A task that never answers — a `handle` waiting on something that never comes — holds its slot, and with `inFlight` of them the server answers every new request 503. | **Fixed** by the cancellation stage of WP49. Each task arms `cancelAfter(taskId(), deadline)` as it starts; the server's loop cancels a busy slot's task once its connection hung up (`ServeConns.hungUp`: the slot's generation moved on, or the carrier's `Http1Connection.ended()`); and when the server stops it cancels every task still running, and each that starts later. A cancelled task's awaits answer false at once (`nish:async`'s `cancel`, ASYNC-6 in `async.md`), so `handle` runs on to its end, its slot is freed and the drain finishes; its answer, if its connection is gone, is dropped (SERVE-10). Before: a task parked on `sleep(10000)` held its slot for the 10 s, and `serve` with `maxRequests` reached returned only after it: "serve: 0, answered 2, returned within 2 s: false" (`link/net_serve_shutdown` with the stop's cancel taken out, 10.0 s). After: "returned within 2 s: true", and the task logs "slow: the sleep answered false, cancelled true"; `link/net_serve_hangup` ("after the await: it answered false, cancelled true") and `link/net_serve_deadline` ("slow: 503 ... past the deadline", "slow answered within 2 s: true"). The default itself, 30 s with no limit set: `link/net_serve_deadline_default` ("slow: 503 ... past the default deadline", "cancelled no sooner than 29.5 s: true", "and before 33 s: true"); with the default set to 0 the cancel never comes, so the sleep runs out and the first line reads 200 "in time" and "and before 33 s" false; with it set to 35 s "and before 33 s" reads false (run on this stage's branch), and a default between 30 s and 33 s is not told apart, the 3 s left as headroom for a loaded runner; and with it set to 10 s "cancelled no sooner than 29.5 s" reads false. What stays open is a `handle` that does not await: a loop that never yields cannot be cancelled, and holds the executor itself (ASYNC-5 in `async.md`). |
| SERVE-9 | Low | `serveType` | The server keeps the bytes of at most 64 distinct content types; a 65th is answered 500. | **Accepted.** The cache is what keeps a warm server from allocating per answer. A program that echoes a peer's text into the type lets the peer fill it; a type is the program's choice, and 64 covers any fixed set. |
| SERVE-10 | High if it failed | `serveAnswer` | An answer for a request whose connection closed while its task ran must not reach whoever holds the connection's slot now. | **Holds.** `ServeConns.send` and `refuse` answer only while the slot holds the connection at the generation the loop took (`live`), so an answer for a closed connection is dropped even after a new one took the slot, as the handler's was (HANDLER-3); the server's slot is freed either way. Pinned by "after a hang-up: 200 [text/plain; charset=utf-8] hello": a client hangs up while its task sleeps 80 ms, and with the next connection the late "slept 80" is not what it reads, and the slot is free again for it. |
| SERVE-11 | Low | `ServeLimits.headTimeout`, `ServeConns` (`Http1Config`) | A client that trickles its request head (slowloris) holds a connection while it does, and with `connections` such clients every new connection is closed unanswered. | **Accepted.** `headTimeout` (30 s by default) is the carrier's deadline for a whole head, counted from its first byte however steadily the bytes come (H1-1 in `http1-codec.md`); past it the connection is closed. A body trickled after its head is bounded the same way: once a second `ServeConns.turn` closes a connection still reading a body 30 s after its head, as the handler's `bodyTimeout` did (HANDLER-5). A program facing such clients lowers `headTimeout`; what neither bounds is how many connections one peer opens, which is the network's to cap. |
| SERVE-12 | Low | `ServeLimits.idleTimeout`, `ServeConns` (`Http1Config`) | A keep-alive connection that sends nothing more holds its connection slot until it is closed, so idle clients can take every slot. | **Accepted.** `idleTimeout` (60 s by default) is the carrier's: a connection with no byte read or written for that long is closed and its slot freed. A program that wants slots back sooner lowers it; keep-alive is what spares a client a new handshake per request. |
| SERVE-13 | Low | `ServeLimits` | The server's worst-case memory must be known from its caps. | **Accepted, stated.** From the caps: each connection holds the carrier's input and head buffers (each about `headerBytes`), a 64 KiB output buffer while it writes, and its slot's `ServeExchange`: a few dozen bytes, plus the pending array that keeps what of an answer the output could not take, doubled from 64 bytes until it covers that, so at most the power of two at or above `responseBytes` (under 2 × `responseBytes`), and kept for the slot's next answer; a request record (`HttpRequest`), whose head is the parser's and whose body is up to `bodyBytes`, is held from the head's parse to its task's end, so records are held by the connections reading a body, waiting for an in-flight slot or waiting for their task, at most `connections` (a connection reads its next request only once this one is answered), and an idle keep-alive connection holds none; a record given back keeps its grown body array for the next exchange that takes it. Each in-flight request reads its record in place, so its task's region holds no copy of it; its slot keeps `responseBytes` + 128 bytes for reuse, and a spare head and spans (about `headerBytes`, and 4 × `maxHeaders` numbers) once a connection on it restarted while its task ran. So, at worst, every connection mid-body, about `connections` × (`bodyBytes` + 2 × `headerBytes` + 64 KiB + 2 × `responseBytes`) + `inFlight` × (`headerBytes` + `responseBytes` + 128) bytes: with the defaults, whose 64 KiB `responseBytes` is a power of two so its pending array stops at 64 KiB, about 256 × 1.16 MiB + 256 × 80.1 KiB, some 316 MiB, almost all of it a 1 MiB body per connection; before the in-place read each in-flight task held a copy of its request too, `bodyBytes` + `headerBytes` more per slot, some 572 MiB. A program sizes it by `bodyBytes`, `connections` and `inFlight`. Measured before the in-place read: reading the parser's head in place once moved peak RSS at TechEmpower plaintext with 16384 connections from 26.2 to 32.3 MiB, since each connection's slot kept its request; holding a record only from parse to copy brought it to 26.8 MiB, within 2.5% of where it started (27,484 to 27,496 KiB over three runs, against 33,088 to 33,112 KiB before), and `tests/link/net_serve_idle_record` pins that a keep-alive connection left idle after a 64 KiB body adds at most 32 KiB to the peak (2 KiB measured, 130 KiB with a record kept per slot). `tests/link/net_serve_rss_flat` pins that the peak does not grow with the request count. |
| SERVE-14 | Low | `serveOn`, `serveFreeSlot` | One client can take every in-flight slot: a connection holds at most one (HANDLER-4), but with `inFlight` connections, each sending a request its `handle` is slow to answer, every other client's request is answered 503 until those tasks end. | **Open.** The server has no per-peer share of `inFlight` or `connections`; the bound is `deadline` (SERVE-8), 30 s by default, and a client's hang-up ends its own task at once. A program behind a proxy that caps connections per address is not exposed. |
| SERVE-15 | Low | `ServeLimits.server`, `serveFields`, `serveAnswer` | The `server` field the server writes into every answer's head must not let its value add a field or end the head, and must not cost work per request. | **Holds.** The value is the program's, never the peer's. `serveFields` makes its bytes once, as `serveOn` starts, and answers false on a byte under 32 or 127, on which `serveOn` returns -22 (EINVAL) before it adds the listener to a poll set or spawns a task, so CR and LF never reach the carrier and a bad value serves nothing; `serveAnswer` passes the same arrays to every answer, setting only the content type in place. The answers the server and the carrier write themselves (`refuse`, `problem`: 404, 405, 400, 413, 431, 500, 503) carry no `server` field. Pinned by `tests/link/net_serve_server_field`: "named /text: … server=nish", "named /empty: 204 [] \| server=nish", "named /nope: 404 … server=(none)" and the "unnamed" lines' "server=(none)"; the refusal by `tests/link/net_serve_server_panic`, "control byte: -22", which with `serveFields`' test taken out serves with the bad value, waits for a request that never comes, and times out. Before this stage `serveFields` panicked and the program exited 1 before it listened. |
| SERVE-16 | Medium if it failed | `serve`, `serveTask` | Taking several queued requests per turn and sending a pipelined burst in one write must keep the answers in order, must not hold answers while the loop parks, must not buffer without bound for a peer that reads none, and must keep a hang-up cancelling the task it strands. | **Holds.** The carrier still reads a connection's next request only once the one before it is answered, so the tasks a turn spawns are one per connection; the turn ends with `ServeConns.flush` before it parks, and loops again rather than park while a send has let a parked request in. Backpressure and the hang-up path follow the handler's rules (HANDLER-4, HANDLER-13), now in `ServeConns` (SERVE-17). `tests/link/net_serve_burst` pins "burst of 16: 16 answered in order", "burst of 16: 1 write(s)", "big burst: 128 of 128 answered whole and in order" and "the parked task: its await answered false, cancelled true". |
| SERVE-17 | High if it failed | `ServeConns`, `serveTask` | Driving the carrier directly instead of through `HttpHandler` (WP49 stage 6) must keep each of the handler's rules the server relied on, and the request read in place must stay its own exchange's for as long as anything reads it. | **Holds.** `ServeConns` keeps the handler's rules one for one: the late-answer drop by slot and generation (HANDLER-3, `live`); one exchange per connection, parked while the output is more than half full (HANDLER-4, `drive`, `driveOn`, `roomy`, `settle`); the 30 s body deadline, swept once a second (HANDLER-5, `turn`); HEAD reaching only a route GET reaches (HANDLER-6, `begin`); `Connection: close` on each head read while draining (HANDLER-9, `begin`); a 100 ms rest for the listener after an accept fails for want of descriptors or memory (HANDLER-10, `acceptAll`); a body written once at the length the head declared, with what the output cannot take pending on the slot (HANDLER-11, `send`, `finish`); fixed problem bodies made once (HANDLER-12); and the put-off send flushed before the loop parks, never to a later connection on the slot (HANDLER-13, `drive`, `driveOn`, `flush`). An answer whose head cannot fit behind the output closes its connection (`H1_AGAIN`), as the handler's did; that close has no probe and is recorded untested here. What changed is the request: its record is lent to the task (`lend`) from the spawn to the task's end, and its head and spans are the parser's, not a copy, which holds because the parser keeps them until the answer is sent, and a connection that restarts meanwhile takes the slot's spares rather than the lent ones ([the request's lifetime](#the-requests-lifetime)); a task that kept the slot's request is refused by the spawn rule (its negative test is `tests/cases/reject_async_spawn_handler_keep`, NL2609, "stores `req` into `board.last`") and one that stored the lent view by NL2822 (`tests/cases/reject_async_lend_store`, `tests/link/async_lend_store`); there is no serve-specific negative. What the probes pin, rule by rule: HEAD and the draining close by `tests/link/net_serve_head_drain`, "HEAD /page: 200 length=11 connection=", "HEAD /form: 405 length=64 connection= allow=POST" and, with the fourth answer starting the drain, "draining, the slow answer: 200 length=4 connection=close" and "the pipelined GET unanswered: true" (with HEAD's mapping taken out HEAD /page answers 405, and with `drain`'s `closeAfter` taken out the pipelined GET is answered); the put-off send and backpressure by `tests/link/net_serve_burst` (SERVE-16), whose "big burst: 128 of 128 answered whole and in order" also drives the pending-body path of HANDLER-11; a steady peak RSS by `tests/link/net_serve_rss_flat` ("peak RSS after 5000 requests within 256 KiB of after 500: true"; a per-request leak put in moved it from 3224 to 5060 KiB; the 256 KiB band over the 4500 requests after the warm-up catches a leak of about 58 bytes per request or more, and only on Linux); the fixed problem bodies (HANDLER-12) by `tests/link/net_serve`'s 404, 405, 500 and 503 lines; the late-answer drop (HANDLER-3) through SERVE-10, by `net_serve`'s "after a hang-up" and `net_serve_burst`'s "the parked task". The rest have no serve-level probe and are recorded as untested here: the 100 ms accept rest (HANDLER-10), since `serve`'s loop exposes no turn count and a spin shows only as CPU (the handler's own is pinned by `net_handler_descriptors`); a declared length that disagrees with the body (HANDLER-11), which cannot arise, since `serve` writes the length it computes from the task's own body; and the 30 s body deadline, which needs 30 s. `tests/link/net_serve_slot_reuse` pins, with one connection slot, that a task cancelled by its client's hang-up reads "POST /first tag=one body=alpha" after its await and that the next connection on that slot is answered with its own "bravo!". Since the in-place read, the first task reads the record its closed connection lent it while the second connection is served on the same slot, so the line "first, after its await ... POST /first tag=one body=alpha" is the read of a lent head across a restart, which `lendParsed` keeps from the second connection's parse. |
| SERVE-18 | High | `Http1Connection.park`, `Http1Connection.unlendParsed` (`std/net/http1-server.ts`), `ServeConns.giveBack` | A lent head and spans must have one owner at a time: the record while its task runs, then the slot's spares or the parser. | **Fixed** before merge, with the in-place read. On a draining close, `ServeConns.settle` flushes the server, whose `park` of a resting connection gave the parser's head to the shared heads pool while it was still lent; the close then restarted the connection, `giveBack` saw the restart and kept the same head as the slot's spare, so one buffer was both a pool spare any connection's next parse could take and the head the slot's next `lendOut` hands its next restart, a later request's bytes written under another task's in-place read. `park` now keeps a lent head, and `unlendParsed`, which ends the loan, parks it then. Before: `tests/link/net_http1_server_lend_park`, which drives a pooled connection through a lend, a park and a restart and checks pool membership by identity, failed 4 of its 11 checks, among them "park keeps a lent head out of the pool" and "after the restart the lent head is still in no pool"; after: "http1 lend and park: 11 passed, 0 failed, 0 skipped". |
| SERVE-19 | Low | `serveOn`, `serve`, `Response.bytes`, `serveText` | Limits the server cannot run with, a failed poll set or wake socket, and a body window outside its buffer must not stop the program, and the server's own reads of the request's bytes must stay inside them. | **Holds.** `serveOn` returns -22 (EINVAL), serving nothing, for a `connections` or `inFlight` below 1 or a negative `responseBytes`, and returns the negative error `pollCreate` or `unixSocketPair` answered (closing the poll set when `unixSocketPair` is the one that failed), where it panicked or served on a bad descriptor before; `serve` passes each on. `Response.bytes` takes its window as a caller contract: each call is a `window` site its caller proves, and a window the checker sees outside `buf` is refused (NL2828), and one it cannot prove inside is refused in a build without `--allow-panics` ("`window` may panic here"), so such a program cannot stop at `Response.bytes`. A build with `--allow-panics` compiles an unproven window and checks it at run time, where one outside `buf` panics. `tryBytes` answers one it cannot prove as an `Err`. The request's text reads (`method`, `path`, `param`, `query`, `header`, `text`, the type cache) go through `serveText`, whose window test answers "" for a span outside its buffer, so none is a `slice` site. Pinned by `tests/link/net_serve_server_panic`, one case per operand: "no connections: -22", "no in flight: -22" and "negative response bytes: -22", each of which with its test taken out serves, waits and times out; the refused window by `tests/link/net_serve_bytes_window` (NL2828) and the unproven one by `tests/link/net_serve_bytes_window_unproven` (`--deny-panics`). Untested: a failed `pollCreate` or `unixSocketPair` has no probe, since neither can be made to fail from a test. The `slice` sites' absence is held by `std-panics: no std/ module has more panic sites of a kind than tests/std-panics.json allows`. |
| SERVE-20 | Low | `ServeConns.enqueue` (`front`), `ServeConns.giveBack`, `serveFinished`, `ServeConns.flushFull` | Pipelined bursts on many connections at once must not make the server's peak memory grow with the number of connections whose bursts are in flight. | **Holds.** A request `giveBack` parses from a connection's pipelined burst goes to the ready queue's front (`front`), so the loop serves one connection's burst through before the next connection's begins; the answer is written in place, after `giveBack` and before the task's record is reused, not into a second buffer; and answered bursts are sent once at most `SERVE_SEND_BATCH` (32) connections owe bytes (`flushFull`), so no more than 32 connections' answers wait in memory between sends. Pinned by `tests/link/net_serve_many_bursts`: 128 connections each send one request to warm the pools, then all 128 send a burst of 4 pipelined requests in the same turn, and the probe reads the process's peak RSS (`VmHWM`) once warm and again after the bursts are answered; "peak RSS over the bursts within 8192 KiB: true" holds with a rise of about 4.6 MiB. With the queue's order taken back to the back (`front` never set), the rise is about 17 MiB; with the sends unbatched, about 17 MiB; with the answer made into a second buffer, about 26 MiB, the same as `main` at `3ed94224`; each fails that check. The probe measures nothing off Linux, where `VmHWM` does not exist. |
| SERVE-21 | Low | `ServeConns.turn`, `ServeConns.flush`, `ServeConns.pinDate`, `Http1Server.tick`, `HttpDate.pin` | `serveOn` stamps many connections from one reading of the clock. Handlers run in the same pass and nothing bounds how long they take, so a reading that outlives them would close a connection that was just answered, or give a partial head less than its `headTimeout`. A slow peer must not outlast `headTimeout` or `idleTimeout` either, and the `Date` must stay right. | **Holds for the shared readings**; two stamps kept from before a handler ran are SERVE-22, open. The one reading `Http1Server` shares between connections never outlives a handler. `turn` takes one as its wait returns, for the accepts, the reads and the sends it makes itself, and lets it go before it returns, which is before any handler runs. `flush` takes its own for the sends it makes, between which no handler runs; when a full batch is flushed inside `turn`, the rest of that turn reads the clock. Every send made outside both reads the clock. A stamp taken from a shared reading can therefore be early by the reads or sends that share it and never late, so no timeout comes late. The start of a pipelined head takes no reading: it copies the connection's last read or send, which is SERVE-22 when a handler ran since. The `Date` is read once a turn, again after a full batch is flushed, and again after a send `driveOn` makes on its own. The send of a held write, which `Http1Server.next` makes, does not read it again. The answers between two readings share one `Date`, which is as old as the handlers that ran since it was read. That is a change: before the shared readings, the first `Http1Server.flush` of a pass let its date go and every later answer of the pass read the clock, so the `Date` of those answers can now be older than it was. Pinned by `tests/link/net_serve_slow_handlers`, whose passes outlast `idleTimeout`, the lingering close and `headTimeout` in turn: with one reading held for the whole pass, as this change first had it, all six of its cases fail. That the clocks are read once for many connections is pinned by the check "link/net_serve_many_bursts: a turn that answers many connections reads the clocks once a turn and once a sent batch, not once a connection": 640 answers take 261 wall-clock and 1,807 monotonic readings, client included, against 897 and 2,315 before the change. |
| SERVE-22 | Low | `Http1Connection.nextRequest` (`headArrived(this.lastActive)`, `std/net/http1-server.ts`), `ServeConns.turnAt` | Two timeouts of a pipelined request can start from a stamp taken before the handler ahead of it ran. `headTimeout` loses the time that handler took, whether it computed or awaited; the body timeout loses the time handlers of the same pass held the thread. | **Open**, and older than the shared readings of SERVE-21: the code before them does the same. (1) `headTimeout`: a partial head behind a request starts its clock at the connection's last read or send. Only a held write, an answer that does not fit the output buffer's free room, is sent before the next head is begun. Any answer that fits whole is sent after it, even one over half the buffer, so nothing is sent between the handler and that point, and the stamp is the read from before the handler. With `headTimeout` at 1 s, a handler that computes for 1.3 s and an answer of 4 or of 32,768 body bytes in a 65,536-byte buffer, a client that sends the rest of the head 100 ms after the answer finds the connection closed. Behind a held write the head counts from that send, and the same client is answered: this is the `head` case of `tests/link/net_serve_slow_handlers`, whose body is 65,536 bytes. A handler that awaits for 1.3 s loses the same time, but its connection is closed only once a turn looks at the timeouts before the rest of the head arrives: a client that sends it 100 to 600 ms after the answer was answered, and one that sends it 800 ms after found the connection closed. (2) The 30 s a body may take counts from `turnAt`, the start of the turn, so a pipelined head begun after a slow handler in the same pass has that much less of it; this is read from the code, not tested. Both fail closed: a timeout comes early, never late, so the cost is a connection closed on a client that was not slow. At the default `headTimeout` of 30 s, a client that finishes its head promptly is cut off only behind a handler that took close to 30 s, and a slower client sooner, by as long as the handler took. No check pins either early close. |
| SERVE-23 | High if it failed | `readRequest` | Bytes after the request must not be passed over in silence. A host that framed the input differently would believe it sent one request where there are two: the shape of request smuggling. | **Holds.** A body with a length must be all the bytes after the head, a request with no body must end at its head, and a chunked one must end at its last chunk's trailer; otherwise the answer is 400 and `handle` is not called. Pinned by `tests/link/net_dispatch`: "one byte after", "a request after", "a request after a chunked one" and "a request after one with no body", each `400 Bad Request` with no `handler:` line before it. With the length rule relaxed to accept a longer input, the first, second and fourth reach the handler; with the chunked rule taken out, the third does. |
| SERVE-24 | Medium if it failed | `readRequest` | Input that ends before its request does must be refused at every length, and must not be waited for or answered from a partial body. | **Holds.** `tests/link/net_dispatch` gives `dispatch` every prefix of a request with a length and of a chunked one, the empty input included: "cut short: 56 of 56" and "cut short, chunked: 80 of 80" count the prefixes answered 400 without a call to `handle`. With the length rule relaxed to accept a shorter input, the first line falls short. |
| SERVE-25 | Medium if it failed | `dispatch`, `readRequest`, `responseAnswer` | A request or an answer past a cap must be refused, and the cap must bound the memory a call takes, whatever lengths the request declares. | **Holds.** The caps are `serve`'s: 413 past `bodyBytes`, 431 past `headerBytes` or 100 fields, 414 past a target of 8192 bytes, 500 for an answer past `responseBytes`. The head is fed in steps of 16 KiB, so one past its cap is refused before the rest is copied. A declared length allocates nothing until it equals the bytes that are there, and a chunked body's buffer is the lesser of those bytes and `bodyBytes`. Pinned by `tests/link/net_dispatch/drive.expected`, which has each cap met and passed by one: "a header section of headerBytes", "100 fields", "a target of 8192 bytes", "an answer of responseBytes" and the line after each, with "a length over bodyBytes" and "chunks over bodyBytes". With `maxBody` left at its default those two are not answered 413, and with the `responseBytes` test taken out "an answer one byte over" is sent. |
| SERVE-26 | Medium if it failed | `responseAnswer`, `writeAnswer` | `dispatch` builds its own head and checks its own responses, so it could send what `serve` refuses: a status outside 200 to 599, a length outside the body, or a content type that holds a line end and so adds a field. | **Holds.** `net_dispatch: `dispatch` answers each request byte for byte as `serve` does over TCP` sends each case in `tests/link/net_dispatch/drive.mjs` to a server and to both forms of an addon with the same handler, and compares the bytes. "status 199", "status 600", "a length below 0", "a length past the body", "a type of 129 bytes" and "a type with a line end in it" are 500 from all three. The fields that differ on purpose are `Connection`, `Date` and `server`, which `dispatch` never writes. One refusal of `serve` has no counterpart: the 500 for a 65th distinct content type (SERVE-9) bounds a cache, and `dispatch` keeps none between calls. The same check sends 65 types to each: `serve` refuses the last, `dispatch` answers all. |
| SERVE-27 | Medium if it failed | `dispatch` | No input, limit or length may reach a panic, which would end the host's process. | **Holds.** `dispatch` compiles with no panic site of its own, so a program that calls it builds without `--allow-panics` when its handler has none either. A `headerBytes`, `bodyBytes` or `responseBytes` the parser cannot run with, and a `length` outside `input`, are answered 500: `tests/link/net_dispatch`, "no head allowed", "a negative body cap", "a negative response cap", "a length past the buffer" and "a negative length". The absence of sites is held by `std-panics: no std/ module has more panic sites of a kind than tests/std-panics.json allows`. |
| SERVE-28 | Low | `dispatch`, `handleInTime` | Calls at once are not capped, and a cancelled handler is not stopped. Under Node's promise-returning form each call holds a thread of libuv's pool (four by default, shared with files and DNS) until its handler returns, so as many slow requests as there are threads hold up the rest of the process. | **Accepted, stated** in [the guide](../guide/using-nish/async-server.md#answering-a-request-without-a-socket). There is no 503 because only the host can count its calls. `deadline`, 30 s by default, cancels a handler that waits, and its own answer is sent: `tests/link/net_dispatch`, "past the deadline: … cut short", and "the caller still waits: true" shows that the cancel stops at the handler. The clock starts before the handler does, so what it computes before its first wait counts, as under `serve`: "a handler that computes past the deadline, then waits" is cut short by both. The two differ when that first wait is over at once: after computing past the deadline, `await sleep(0)` answers true under `dispatch` and false under `serve`. The handler is cancelled under both, so `cancelled()` is true after it and its next wait is cut short. No check pins that difference. A handler that computes without an `await` is not reached, as under `serve`. A call holds at most its input, one copy of its head and body, the answer, and what `handle` allocates. |
| SERVE-29 | Medium | `ServeConns.drain`, `ServeConns.driveOn`, `ServeConns.settle`; `Http1Server.finish` (`std/net/http1-server.ts`) | A graceful stop must not cut short an answer the task finished. Once `signalFd` fired or `maxRequests` was reached, the loop closed each socket as soon as its answer was handed to the kernel, so a client that had sent its next request, or sent it a moment later, was reset and lost the part of the answer it had not read: 112,896 of 300,000 bytes arrived (#4673). | **Fixed.** The connection goes through the lingering close `HttpServer` uses, with the same two limits and the same rest (HTTPSRV-46 in [http-server.md](http-server.md)). A late request is not run and not answered. Test: `link/net_serve_drain_linger`, which fails without the fix ("first: cut short"). |

## Properties verified

Each property below is pinned by a line of
`tests/link/net_serve/expected.out` or
`tests/link/net_serve_pipelined_flat/expected.out`, which
`link/net_serve: exits with 0 and stdout matches expected.out` and
`link/net_serve_pipelined_flat: exits with 0 and stdout matches expected.out`
compare byte for byte. Both programs serve over loopback, with the client a
task of the same program. What `dispatch` must hold is pinned by the lines
its findings quote, SERVE-23 to SERVE-28.

**The caps** (SERVE-1 to SERVE-3): "header cap: 431 []", "body cap: 413 []",
"in flight: 503", "connections: closed".

**Bad responses** (SERVE-4, SERVE-5): "response cap: 500", "bad status: 500",
"bad type: 500", "no content type: 200 [] xxx" (a body with an empty type goes out with no `Content-Type`), and "serve: 0, answered 17, busy 1, failed 4, slots 1" — the
server answered every request and stopped cleanly.

**A hang-up** (SERVE-10): "after a hang-up: 200 [text/plain; charset=utf-8]
hello".

**Order** (SERVE-6): "pipelined 1: 200 [text/plain; charset=utf-8] slept 60"
then "pipelined 2: 200 [text/plain; charset=utf-8] slept 1"; "client: 4000
answered in order, 0 not".

**Flat memory** (SERVE-7): "arena flat: true", with "serve: 0, answered 4000,
failed 0, slots 1".

**Cancellation** (SERVE-8), each in its own program: a hang-up,
`tests/link/net_serve_hangup` — "after the await: it answered false, cancelled
true", "a later await: it answered false; the task ends", "arena flat: true";
the deadline, `tests/link/net_serve_deadline` — "slow: 503
[text/plain; charset=utf-8] past the deadline", "slow answered within 2 s:
true", and the connection serves the next request; and the stop,
`tests/link/net_serve_shutdown` — "slow: the sleep answered false, cancelled
true", "serve: 0, answered 2, returned within 2 s: true".

**Pipelined bursts** (SERVE-16): `tests/link/net_serve_burst` — "burst of 16:
16 answered in order", "burst of 16: 1 write(s)", "big burst: fewer than 128
answered while unread: true", "big burst: 128 of 128 answered whole and in
order", "the parked task: its await answered false, cancelled true", "after
the hang-up: 4 answered on that connection".

**A lent head has one owner** (SERVE-18): `tests/link/net_http1_server_lend_park`
— "park keeps a lent head out of the pool", "a restart gives the parser the
spare", "after the restart the lent head is still in no pool", "ending the
loan parks the head", "http1 lend and park: 11 passed, 0 failed, 0 skipped".

**A lent head is not rewritten under its task**: `tests/link/net_serve_lent_window`
— a handler that waits 20 ms behind a pipelined request with a longer path
reads its own path before and after the wait ("slow /slow/0 /slow/0 0"), and
the next request is answered with its own ("fast /fast/00000000000000000");
`tests/link/net_serve_handler_keeps` — a handler that spawns a task with its
`Request` is refused at `serveTask`'s instantiation, "hands `new
Request(lend(st.reqs[k]))` to `handle`, which may keep it".

**A request read in place** (SERVE-17): `tests/link/net_serve_slot_reuse` —
"first, after its await (answered false, cancelled true): POST /first
tag=one body=alpha", "second: PUT /second/x tag=two body=bravo!", "the
second client read: 200 [text/plain; charset=utf-8] bravo!".

**HEAD and the draining close** (SERVE-17): `tests/link/net_serve_head_drain`
— "HEAD /page: 200 length=11 connection=", "HEAD /form: 405 length=64
connection= allow=POST", "draining, the slow answer: 200 length=4
connection=close", "then the connection closes: true, after the body
\"slow\", the pipelined GET unanswered: true".

**A steady peak RSS** (SERVE-13, SERVE-17): `tests/link/net_serve_rss_flat` —
"client: 5000 answered, 0 round(s) wrong", "peak RSS after 5000 requests
within 256 KiB of after 500: true" (Linux; read from `VmHWM`).

**An idle connection holds no request record** (SERVE-13):
`tests/link/net_serve_idle_record` — "client: 208 connections answered once,
0 wrong", "peak RSS per idle connection at most 32 KiB: true" (Linux; read
from `VmHWM`). With a record kept per slot it reads false (130 KiB per idle
connection).

**The answers' bytes** (SERVE-10, SERVE-17): `tests/link/net_serve_raw` pins
each answer whole, its `Date` masked — 200 text and JSON, 404, a wrong
`Response` answered 500 and the next request answered after it, HEAD, a 503
while the one in-flight slot is held, and three pipelined answers in order —
and "serve: 0, answered 11, busy 1, failed 1".
**The wake byte's write is proven** (WP88 S2): `serveTick` and `serveTask`
write the one byte of `one` to the self-pipe only after testing, past the
handler's await, that `one` is not empty, so the write's window `[0, 1)` is
proven where it stood as a `slice` site of each. The constructor makes `one`
a single byte, so the test never fails and no check reaches its false
branch, which skips the wake; that branch is untested. With a test taken out
its `slice` site comes back and `std-panics: no std/ module has more panic sites of a kind than tests/std-panics.json allows` fails.


## Tests

- `tests/link/net_serve`
- `tests/link/net_serve_pipelined_flat`
- `tests/link/net_serve_hangup`, `tests/link/net_serve_deadline`,
  `tests/link/net_serve_shutdown` (SERVE-8)
- `tests/link/net_serve_server_field` (SERVE-15)
- `tests/link/net_serve_server_panic` (SERVE-15, SERVE-19)
- `tests/link/net_serve_bytes_window` (SERVE-19)
- `tests/link/net_serve_bytes_window_unproven` (SERVE-19)
- `tests/link/net_serve_burst` (SERVE-16)
- `tests/link/net_serve_many_bursts` (SERVE-20, SERVE-21)
- `tests/link/net_serve_slow_handlers` (SERVE-21)
- `tests/link/net_serve_slot_reuse` (SERVE-17)
- `tests/link/net_http1_server_lend_park` (SERVE-18)
- `tests/link/net_serve_head_drain` (SERVE-17)
- `tests/link/net_serve_rss_flat` (SERVE-13, SERVE-17)
- `tests/link/net_serve_idle_record` (SERVE-13)
- `tests/link/net_serve_raw` (SERVE-10, SERVE-17)
- `tests/link/net_dispatch` (SERVE-23 to SERVE-28), whose `drive.mjs` is run by
  the `net_dispatch` checks of `tests/suite/cli.js` (SERVE-25, SERVE-26)
- `tests/link/net_serve_drain_linger` (SERVE-29)
