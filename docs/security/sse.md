# Security record: `nish/net/sse`

This record covers `nish/net/sse` (#2073), which reads a `text/event-stream`
body event by event, as the WHATWG HTML standard interprets one (section
"Server-sent events"). The program gives it the bytes; it opens no socket.

The record says what the parser refuses and with which code, and what each
cap bounds. It names the check that fails when each guard is removed. It was
written with the code, on top of `main` at `67fab24`, and it cites functions
rather than lines.

**Result.** Each guard, and each term of a guard that tests more than one
thing, was removed in turn and `link/net_sse` built with `--allow-panics` and
run. A named check failed each time, with two exceptions. The guards "What no
check covers" lists and the clamp of SSE-12 fail none. Three removals leave
the program running for ever, and the runner fails the case when it kills it:
the test of the line cap in `feed`, `hold`'s refusal of the bytes that do not
fit, and the test of that refusal at the end of `feed`'s loop.

- Nothing a server sends panics. `link/net_sse` holds a `strict` file, so the
  suite builds the parser and that case under the default `--deny-panics`, and
  `std-panics: no std/ module gains its first panic site` reads the module.
- A line or an event past its cap answers a negative code, and every later
  `next` answers the same code.
- The buffers are allocated once, at the caps, so a stream that never ends
  does not grow them.
- How the network cuts a stream does not change its events.

Nothing was fixed after the code landed, because the record landed with it.
Two findings are open, SSE-12 (Low) and SSE-13 (Low): the clamp on a limit and
the cost of `feed` are read from the code, and no check fails when either is
broken.

## Scope

| File | Functions |
| --- | --- |
| `std/net/sse.ts` | `SseLimits`; `SseParser` (`constructor`, `feed`, `next`, `buffer`, `lastEventId`, `end`, and the private `takeMark`, `takeNameByte`, `openField`, `takeValue`, `hold`, `takeId`, `takeRetry`, `endLine`, `startLine`, `endEvent`, `dropEvent`); the helpers `clampLimit`, `zeros`, `plus`, `span`, `endsLine` |

Out of scope:

- How the bytes arrive, how long a read waits and how large the body may be:
  `nish/net/fetch` and its records.
- What the program does with an event's data or type. Both are the server's
  bytes, and may hold a NUL or a terminal's control characters.
- The reconnection, which is the program's loop (SSE-11).

## Threat model

The attacker is the server, or anyone who can write its stream. They choose
every byte of the body, where the reads cut it, and whether it ever ends.

The attacker wins with any of these:

- a panic, or a read or write outside an array;
- memory that grows with the stream, or a loop that never finishes;
- an event that differs from the one another reader of the format sees, or
  that depends on where the reads cut the stream;
- a request the program sends that holds a line the server wrote, through
  `Last-Event-ID`.

The program is trusted to set limits, to check the status and `Content-Type`
before it reads a body as events, and to wait between connections.

## Findings

SSE-1 to SSE-7 are shapes an attacker's stream can take. Each was checked and
found to hold. They are recorded so an audit can see what was tried, and they
are not counted in the index. SSE-8 to SSE-11 are decisions, accepted with
their reasons, and are not counted. SSE-12 and SSE-13 are open.

Every check named below is a line of the case's `expected.out`. A case passes
as `link/<case>: exits with 0 and stdout matches expected.out`, so a check
that turns red fails that line. The case is `net_sse` unless another is named.

| Id | Severity | Where | Description | Disposition |
| --- | --- | --- | --- | --- |
| SSE-1 | High if it failed | `feed`, `takeMark` | A line that never ends must not grow memory, whichever part of it is long. | **Holds.** `feed` refuses the byte past `maxLineBytes` with `SSE_ERR_LINE_TOO_LONG`. In a parser that takes 2^29 for its line cap, whatever it is given, "refused: a data line one byte longer", "refused: a comment one byte longer", "refused: a name one byte longer" and "refused: an id line one byte longer" fail. The bytes of a byte order mark that is cut short count toward the line it starts: without that, "refused: part of a mark past the line cap" fails, and "part of a mark of maxLineBytes is a line" fails when the cap itself is refused. `net_sse_fetch` "a line past it is refused, its stream still open" reads one from a socket. |
| SSE-2 | High if it failed | `hold`, `openField` | An event that never ends must not grow memory, by its data, its type or the LFs that join its lines. | **Holds.** The data, those LFs and the type are counted together against `maxEventBytes`, and the byte past it answers `SSE_ERR_EVENT_TOO_LARGE`. Without the test "refused: an event one byte larger" fails; without the LF counted "refused: the LF that joins one line more"; without the type counted "refused: a type and data one byte larger", and in the LF's own test "refused: a joining LF that a type leaves no room for". "nor the colon whose LF was refused" fails when `feed` counts the `:` that asked for that LF as taken. |
| SSE-3 | High if it failed | `feed` | A window outside the array must read nothing, and a refused, ended or waiting parser must take nothing. | **Holds.** Without the end test "a window that ends past the array" fails; without the waiting test "feed takes nothing while an event waits"; without the ended test "feed takes nothing after end"; without the refused test "refused: a data line one byte longer". No named check fails without the tests for a start or a length below 0, because the loop takes nothing from such a window: "What no check covers" says what each is for. |
| SSE-4 | Medium if it failed | `endLine`, `feed` | One stream must give the same events wherever it is cut, a CR LF or a byte order mark cut in half among them. | **Holds.** The checks that read a stream as text read it whole, cut at each byte, and one byte at a time, and fail if one differs. Without the state that joins a CR to the LF after it "LF, CR and CR LF each end a line" fails; without the state that ends the mark's search "a mark later in the stream is not skipped". |
| SSE-5 | Medium if it failed | `takeId` | An `id` sent back as `Last-Event-ID` must not write a second header line, and one that holds a NUL is ignored, as the standard says. | **Holds.** A CR or an LF ends the line the id is on, so neither can be in it ("LF, CR and CR LF each end a line"). Without the NUL test "an id that holds a NUL is ignored" fails, and without its reset "and the next id is not". |
| SSE-6 | Medium if it failed | `takeRetry` | A `retry` must not overflow, or turn negative, into a wait of no time. | **Holds.** It takes digits alone, up to 2,147,483,647. Without the overflow test "a value of 40 digits is ignored" and "4294967297 is not 1" fail, and with one that starts past 2^32 "4294967296 is not 0" does; with a bound of 2^32 − 1 "a digit after the overflow starts no new number" does; without the digit test "a retry that is not digits alone is ignored"; without the empty test "an empty retry is ignored". |
| SSE-7 | Medium if it failed | `endEvent`, `end` | An event the stream ends inside must not be answered, nor its `id` kept, so a resumed stream sends it again whole. | **Holds.** "an event the stream ends inside is dropped", "and is dropped with the event" and `net_sse_fetch` "an event the server closes inside is not read". An event with no `data` line is not answered: without that test "an event with no data line is not dispatched" fails. |
| SSE-8 | Low | `hold`, `buffer` | The standard decodes the stream as UTF-8. The parser answers the bytes as sent, so a sequence that is not UTF-8 reaches the program. | **Accepted.** Decoding would copy each event, and a program that parses JSON checks the bytes there. "bytes that are not UTF-8 are an event" and "and are answered as sent" pin it, and the guide says it. |
| SSE-9 | Low | `feed` | A stream of comments, or of events with no data, never ends and is never refused. | **Accepted.** It is how a server keeps a quiet connection open. It costs the program its reads and no memory: "an endless run of comments is not refused". `totalTimeoutMs` and `maxBodyBytes` in `HttpOptions` bound a stream that must end. |
| SSE-10 | Low | `constructor` | A parser with the default limits allocates 1.25 MiB, kept until the arena it is in is released, so a server that closes each connection at once makes a reconnecting program grow by that much each time. | **Accepted.** The parser holds one stream and the program chooses the limits. The guide's reconnecting program lowers them to 96 KiB in all and names a region as the other way. |
| SSE-11 | Low | `retry` | `retry: 0` asks for no wait, so a loop that obeys it asks a hostile server again at once, for ever. | **Accepted.** The parser says what the server sent, as the standard does. The guide's loop waits at least a second and at most a minute, so a `retry` of 24 days does not stop it either. |
| SSE-12 | Low | `clampLimit` | A limit above 2^29 is read as 2^29, which keeps the sum of two of them inside an `i32`. | **Open, untested.** A check would allocate 512 MiB on every run of the suite. It was run once by hand: `maxEventBytes` 2,147,483,647 with `maxLineBytes` 0 gave a buffer of 536,870,912 bytes. |
| SSE-13 | Low | `feed`, `next` | The work for a stream is linear in its bytes: each is read once or twice, and an event is not moved once it is held. | **Open, untested.** It is read from the code. A check would time or count the parser over two stream lengths; `bench/std-net-sse.ts` counts instructions over one. |

## Properties verified

**No allocation per event.** `nish/net/sse: only the constructor and
lastEventId allocate` reads the module's LLVM IR, and `tryCopyBytes`'s, which
`hold` and `takeId` call: no other method of `SseParser` calls an allocator.
`lastEventId` builds a string at each call that answers an id, and none when it
answers null (`nish/net/sse: lastEventId builds no string when it answers
null`).

**The caps are exact.** Each is accepted at its limit and refused one byte
past it: "a line of maxLineBytes", "part of a mark of maxLineBytes is
a line", "an event of maxEventBytes", "a type and data of maxEventBytes
together" and, with the defaults, "65,536 bytes of one
line with the default limits" beside "refused: 65,537", and "1,048,576 bytes
of data with the default limits" beside "refused: 1,048,577". Each event has
the whole cap ("each event has the whole cap"). A cap below 0 is 0 ("and takes
empty lines"), and a limit changed after the parser was built changes nothing
("a limit changed later changes nothing").

**A refusal stays.** After a code, "next answers the code", "and again",
"feed takes nothing once refused" and "and end answers the code". An event
that ended before the refused line is still answered first ("an event before
the refused line").

**No id is not an empty id.** `lastEventId` answers null until an event gives
one ("an id waits for its event's end"), and an empty string once a server
clears it ("an id cleared by an empty one is not none"), so a program that
reconnects does not forget the id it resumed from.

**Events arrive while the stream is open.** `net_sse_fetch` "an event is read
while its stream is still open" holds the server's response open until the
program has read the first event and asks for the next.

## What no check covers

No named check fails when one of the guards below is removed, because the
exported functions cannot make it matter. They fall into two groups.

The compiler needs these to prove an index or a sum in range. Without one,
`link/net_sse` no longer builds under the default `--deny-panics`, so the case
fails:

- `openField`'s test that the joining LF's place is inside `held`, at either
  end, and `lastEventId`'s that the id's length is inside its array;
- the index tests in `takeId` and in `takeRetry`, and those in the loops of
  `feed` and of `takeValue`;
- `feed`'s test for a start below 0, and `span` answering 0 for one.

Nothing fails without these, so they are untested:

- `tryCopyBytes` answering false in `hold` and in `takeId`: the caps are
  tested first, and the arrays are as long as the caps;
- `feed`'s test for a length below 0, whose loop takes nothing from such a
  window;
- the index test before `takeValue` looks for the space after the `:`;
- `plus` stopping at 2^31 − 1.

## Tests

- `link/net_sse: exits with 0 and stdout matches expected.out`
- `link/net_sse_fetch: exits with 0 and stdout matches expected.out`
- `nish/net/sse: only the constructor and lastEventId allocate`
- `nish/net/sse: lastEventId builds no string when it answers null`
- `std-panics: no std/ module gains its first panic site`
