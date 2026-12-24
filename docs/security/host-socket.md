# Security record: `nish/host/socket` and its page half

The record of the WebSocket a browser game gets by importing
`nish/host/socket`: the module that owns four pieces of module storage, and
`runtime/page-socket.mjs`, the pump both page runtimes run around the game's
step. Two sides are attacker-facing. Every message a server sends ends up in
the module's memory, and every word of that memory is the page's to read with
no proof of what wrote it.

It says what is bounded or refused, with which close code, and the test that
pins each answer. The design is
[`wp102-host-socket.md`](https://github.com/amritk/nish/blob/main/docs/wp102-host-socket.md).
It was written on top of `main` at `f9d8338c`, in the change that adds the
four files, and names functions rather than lines, so it has no `file:line`
anchors to move.

**Result.** A server cannot make the page hold more than the two rings plus
the messages `maxQueuedBytes` admits that have not reached the module, each
counted as its bytes and 256 more: a message that would pass it, an empty one
too, ends the connection with close code 1009. A text message ends it with 1003.
Module storage in any state (a forged request, URL length, close code, state
word, or ring count) makes the page read nothing outside the storage it was
given, connect to nothing but a `ws:` or `wss:` URL, and send nothing on a
connection the page itself does not hold open. The ring bounds are those of
the byte ring both halves are built on, recorded in
[wasm-host.md](wasm-host.md#properties-verified).

Seven findings (HS-1 to HS-7): one decided, three fixed, three open. None is a
memory-safety finding. HS-3, HS-5 and HS-6 were found in review of the change
that adds the files and fixed in it. The module is tested against a real server
over Node's `WebSocket` ("Against a real server" below); it is not yet tested in
a real browser (HS-4).

## Scope

| File | What |
| --- | --- |
| `std/host/socket.wasm32.ts` | the storage `SOCKET_CTRL`, `SOCKET_URL`, `SOCKET_OUT`, `SOCKET_IN`; `socketConnect`, `socketSend`, `socketReceive`, `socketState`, `socketCloseCode`, `socketBufferedAmount`, `socketLastError`, `socketClose` |
| `std/host/socket.ts` | the native twin: the same eight functions, which reach no socket |
| `runtime/page-socket.mjs`, `runtime/page-socket.d.ts` | `attachSocket` and what it answers (`beforeStep`, `afterStep`, `close`), with its helpers `field`, `resolve`, `words`, `end`, `onMessage`, `sendHead`, `connect`, `closeAsked` |
| `runtime/page-parts.mjs`, `runtime/page-parts.d.ts` | `loadParts` and the `SOCKET_CTRL` entry of `PARTS`, which load the pump, call it around a page's steps and close it |
| `runtime/page-game.mjs`, `runtime/page-gfx.mjs` | only where they load the parts and call them: `startGame`, `startGfx` and `createGfxLoop`'s `parts` |

Out of scope:

- The byte ring itself (`byteRingPush`, `byteRingShift`, `byteRingPeekLength`
  in `std/host/ring.ts`, `byteRingOver` in `runtime/page.mjs`), which
  [wasm-host.md](wasm-host.md) records. This record relies on it and repeats
  none of its tests.
- The browser's `WebSocket`: the handshake, TLS, framing, masking and the
  same-origin and Content Security Policy rules (`connect-src`) that decide
  which servers a page may reach.
- The game. It chooses the URL and reads the bytes; a game that trusts a
  message's contents has its own bug.
- A native socket. `std/host/socket.ts` opens nothing; the native pump is
  [#3103](https://github.com/amritk/nish/issues/3103) and will need its own
  record.

## Threat model

Two attackers.

**The server**, or whoever answers at the URL. It sends messages of any size,
kind and number, at any rate, closes when it likes, and never reads. It wins
if the page holds memory without a bound, if a message is written outside
`SOCKET_IN`, or if the module misreads where one message ends and the next
begins.

**Module storage**, taken as the wasm-host record takes it: the page reads the
control words, the URL and both rings out of memory that a bug in the game
could have written anything into. It wins if the page reads or writes outside
the storage the layout names, opens a connection to a URL that is not `ws:` or
`wss:`, or passes `WebSocket.close` a code the browser throws on.

The page's own code, the compiler and the browser are trusted. The embedder's
options (`url`, `WebSocket`, `maxQueuedBytes`) are trusted too, and
`attachSocket` still refuses the ones that are not what they claim.

## Findings

| Id | Severity | Where | Description | Disposition |
| --- | --- | --- | --- | --- |
| HS-1 | Low | `std/host/socket.wasm32.ts` (the module declares no capability) | A program built with `--deny net` can still open a WebSocket when it runs in a page, because the page opens it, not the program: the module only writes its own storage. A reader of a capability report would not learn from it that the game talks to a server. | **Decided** (Q5 of the design): capabilities do not govern a page socket. What a page may connect to is the browser's to decide, by its same-origin rule and `connect-src`. The module compiles for `wasm32` with `net` and eleven other capabilities denied ("link/std_host_socket_wasm32: exits with 0 and stdout matches expected.out", whose `args` deny them), and natively too ("link/std_host_socket: exits with 0 and stdout matches expected.out"). A `page.net` capability that would report it is [#3104](https://github.com/amritk/nish/issues/3104). |
| HS-2 | Low | `runtime/page-socket.mjs` (`onMessage`) | The browser buffers a whole message before the page sees it, so the 1009 bound is applied after the browser has already held the message. One message of hundreds of megabytes costs that memory once before the page refuses it and ends the connection. | **Open.** The WebSocket API gives a page no maximum message size to set. What is bounded is what the page keeps: see "The page's memory is bounded" below. A server that must not be trusted this far is kept out by `connect-src`. |
| HS-3 | Low | `runtime/page-socket.mjs` (`afterStep`, `sendHead`) | Every outbound record was copied once more, from `SOCKET_OUT` into a scratch buffer the page keeps, before `send`. The design (§8) has a record that does not wrap sent as a view of memory with no copy. | **Fixed.** `sendHead` hands `send` a view of the module's memory for a record that does not wrap ("host-socket: page: a record that does not wrap is handed to send as a view of the module's memory, with no copy", which failed while every record was copied). Two cases keep the copy: a record that wraps the ring's end, and a memory that is a `SharedArrayBuffer` (a `--threads` build), a view of which `send` is not handed. See "How a record leaves `SOCKET_OUT`" below. The two forms were not timed against each other. |
| HS-4 | Low | all four files | Every test here runs the page half against a stand-in `WebSocket` class in Node. No test opens a connection to a real server from a real browser, so the event order a browser really gives (a `message` after `close`, a `close` with no `open`) is pinned only as the stand-in plays it. | **Open**, narrowed. `node tests/run.js host-socket-e2e` runs both page runtimes against a native Nish echo server over Node's own `WebSocket` (undici's), not a stand-in: see "Against a real server" below for what that pins. No browser opens a socket, here or in CI, so a browser's event order and its `WebSocket` are still untested. `node scripts/security-scope.mjs` scans `std/host/socket*.ts` and `runtime/page-socket.mjs` ("host-socket-scope: security-scope refuses std/host/socket.ts, std/host/socket.wasm32.ts and runtime/page-socket.mjs when no record's scope names them, and not std/host/ring.ts", which fails with the scan's two lines removed). |
| HS-5 | Medium | `runtime/page-socket.mjs` (`onMessage`) | The bound on what waits in the page counted payload bytes only, so an empty message counted nothing: once `SOCKET_IN` was full a server could send empty messages without limit, each held as a record in the page's queue, and the connection stayed open. | **Fixed.** Each waiting message counts as its bytes and 256 more, so the eleventh empty message under a bound of 2560 ends the connection with 1009 ("host-socket: page: empty messages are counted too, 256 bytes each: ten wait under maxQueuedBytes 2560 and the eleventh ends it with 1009, as the tenth does under 2559", which failed with the count at payload bytes only). See "The page's memory is bounded" below. |
| HS-6 | Low | `runtime/page-socket.mjs` (`afterStep`) | After `close()` the pump held no socket and left the state word as it was, so an `afterStep` run afterwards with a record waiting called `send` on nothing and threw into the game loop. Separately, a `send` that threw did so after the record had been taken off the ring, so the exception reached the game loop and the record was lost. | **Fixed.** `afterStep` sends only while the page holds a socket ("host-socket: page: afterStep after close() sends nothing and touches no socket: the record and the state word are left"), and a `send` that throws ends the connection with 1006 inside the page, the head count not yet advanced ("host-socket: page: a send that throws ends the connection CLOSED with 1006, inside the page, and the record stays on SOCKET_OUT"). Both checks failed before the guards. |
| HS-7 | Low | `std/host/socket.wasm32.ts` (`socketReceive`) | The module has one request word. A `socketReceive` that finds `SOCKET_IN` corrupt writes the fail request over a close or connect request the game made earlier in the same step, so the page ends the connection with 1002 where the game asked for its own close code, or does not make the connection the game asked for. | **Open.** It needs `SOCKET_IN` corrupt, which only a bug in the game's own memory writes can make. A live connection still ends, with 1002; with none live, a connect request written over is lost without a word, and `socketLastError` stays 0. Ordering the requests is not done. No test pins either order. |

## Properties verified

Each property below is pinned by a test that fails when its guard is removed.
Each guard was removed once, by a scripted edit of the file under test, and
its check seen to fail, before the check was cited: 71 edits of
`runtime/page-socket.mjs` as first written and 10 more of the per-message
count, the view and the two `afterStep` guards, 20 of
`std/host/socket.wasm32.ts`, and 7 of `runtime/page-game.mjs`. Those scripts
are not checked in, so those runs cannot be repeated from the repository, and
their counts are a record of what was done, not something a reader can check.
The ones that can be repeated are the 8 mutants `tests/gfx/checks/socket.js`
carries for `runtime/page-gfx.mjs` and the 7 of `runtime/page-socket.mjs` in
`tests/host-socket/e2e/mutant-hook.mjs`, which `node tests/run.js
host-socket-e2e` runs each time. The check names are as `tests/run.js` prints them; the
`host-socket:` ones are `check(...)` strings in
`tests/host-socket/page/check.mjs`, which the `host-socket` section prefixes.

### The page's memory is bounded

A message the module has not received yet waits in `SOCKET_IN`, 1 MiB, or
behind it in the page.

- A message goes straight into `SOCKET_IN` when nothing waits in the page and
  it fits. Otherwise it waits in the page, in order: a later message that
  would fit does not pass an older one that does not ("host-socket: page:
  order is kept across the overflow queue: a message that would fit waits
  behind an older one that does not").
- What waits in the page is counted, each message as its bytes and 256 more,
  and the count is at most `maxQueuedBytes`, 4 MiB unless the embedder says
  otherwise. Messages that count exactly that much are kept ("host-socket:
  page: waiting messages of exactly maxQueuedBytes, each counted as 256 bytes
  more than it holds, are kept"); a message that would pass it ends the
  connection as `CLOSED` with 1009 and the browser's socket closed
  ("host-socket: page: a message past maxQueuedBytes, an empty one too, ends
  the connection CLOSED with 1009, the socket closed with no code"). The
  messages accepted before it still reach the module in order, and the one
  that overflowed does not ("host-socket: page: after the 1009 every message
  that was accepted still arrives in order, and the one that overflowed never
  does").
- An empty message counts 256, so the number of messages waiting is bounded
  too: at most `maxQueuedBytes / 256`, 16,384 under the default. Ten wait
  under a bound of 2560 and the eleventh ends the connection; under 2559 the
  tenth does ("host-socket: page: empty messages are counted too, 256 bytes
  each: ten wait under maxQueuedBytes 2560 and the eleventh ends it with 1009,
  as the tenth does under 2559"), and the ten still arrive ("host-socket:
  page: the ten empty messages that waited still arrive, and no eleventh").
  With a bound of 0 nothing waits at all ("host-socket: page: with
  maxQueuedBytes 0 a full SOCKET_IN takes nothing more: an empty message ends
  it with 1009").
- A message leaves the count when it moves into `SOCKET_IN`, so the bound is
  on what waits, not on what was ever received ("host-socket: page: a message
  moved into SOCKET_IN no longer counts toward maxQueuedBytes").
- A message `SOCKET_IN` could not hold even when empty, 1,048,573 bytes or
  more, ends the connection with 1009 at once rather than waiting for room
  that will not come ("host-socket: page: a message of 1,048,573 bytes, which
  SOCKET_IN could never hold, ends the connection with 1009"); 1,048,572
  bytes are taken ("host-socket: page: a message of 1,048,572 bytes fills
  SOCKET_IN exactly").
- What waited is dropped when the connection is replaced or the game stops
  ("host-socket: page: a reconnect drops the messages still waiting in the
  page", "host-socket: page: close() closes the socket with no code, drops
  what waited in the page, hears nothing more and leaves the module's memory
  as it was").
- An ended connection's later events add nothing ("host-socket: page: the
  ended socket's later message and close event change nothing").

`attachSocket` refuses a `maxQueuedBytes` that would switch the bound off
("host-socket: page: attachSocket refuses a maxQueuedBytes that is negative,
not a number, or NaN").

The 256 is a round figure for what Node was seen to hold per waiting message,
not a measured maximum. Three runs of a scratch script, not checked in and so
not repeatable from the repository: Node v22.23.5 with `--expose-gc`, a
stand-in `WebSocket`, `SOCKET_IN` filled, then empty binary messages until the
connection ended. Under the default bound 16,384 were kept and the 16,385th
ended it with 1009; heap and array buffers together grew by 2,961,388,
2,961,388 and 2,961,348 bytes in three runs, about 181 bytes a message. A
browser's cost per message is not measured, and neither is the time the queue
costs a message (the `queue.splice` and the `Uint8Array` made for each one):
the speed run in [WP102 §14](https://github.com/amritk/nish/blob/main/docs/wp102-host-socket.md#14-measured) keeps the
queue empty.

### How a record leaves `SOCKET_OUT`

`sendHead` reads the ring's head count itself, so that it can hand `send` the
record in place.

- A record that does not wrap the ring's end is a view of the module's memory:
  no copy in the page ("host-socket: page: a record that does not wrap is
  handed to send as a view of the module's memory, with no copy").
- A record that wraps is put together in a buffer the page keeps, which grows
  to the largest such record, at most 262,140 bytes ("host-socket: page: a
  record that wraps is put together in a buffer of the page's own, every byte
  in order").
- A memory that is a `SharedArrayBuffer`, as a `--threads` build's is, keeps
  the copy for every record ("host-socket: page: a record in a shared memory
  is copied: send is never handed a view of a SharedArrayBuffer").
- The record's length is `byteRingOver`'s `peekLength`, which answers only a
  length that fits what waits, and the head count is reduced as the ring
  reduces it, a negative one too, so the view stays inside `SOCKET_OUT` for
  any counts ("host-socket: page: a negative head count is reduced as the ring
  reduces it: the record sent is the one the ring holds").
- The head count moves only after `send` returns. A `send` that throws ends
  the connection with 1006 and leaves the record ("host-socket: page: a send
  that throws ends the connection CLOSED with 1006, inside the page, and the
  record stays on SOCKET_OUT"), and after `close()` nothing is sent
  ("host-socket: page: afterStep after close() sends nothing and touches no
  socket: the record and the state word are left").

### Only binary messages are records

A text message is not decoded, not queued and not written to the ring: it
ends the connection with 1003 ("host-socket: page: a text message ends the
connection CLOSED with 1003 and is no record"). The socket's `binaryType` is
`arraybuffer` ("host-socket: page: a connect request makes one binary
WebSocket for the URL, read against the page's own, and the state is
CONNECTING").

### The module frames what it receives by the ring, not by the bytes

`socketReceive` is one `byteRingShift`: it copies a record to the caller's
array and answers its length, and reads none of the bytes as a length, a tag
or text ("host-socket: module: socketReceive copies a message to `at`,
answers its length, then SOCKET_EMPTY, asking nothing of the page"). A
destination too short gets `SOCKET_SHORT` and the message stays
("host-socket: module: socketReceive answers SOCKET_SHORT for a destination
too short and leaves the message"). A ring whose record length does not fit
what waits reads as empty, is emptied, and the module asks the page to end the
connection, which it does with 1002 ("host-socket: module: a corrupt
SOCKET_IN reads as empty, is emptied, and tells the page to fail the
connection", "host-socket: page: the module's fail request ends the
connection with 1002 and drops what waited behind the lost messages").

That no function of the module interprets an inbound byte is read from the
code, which has no other reader of `SOCKET_IN`; no test can show an absence,
so this sentence is not pinned.

### The page reads module storage as untrusted

- **The layout.** `attachSocket` throws a `RangeError` for a `SOCKET_CTRL`
  that is unaligned, negative, fractional or shorter than the six words it
  uses, and for a `SOCKET_URL` whose address or length is no count, before
  any view is made ("host-socket: page: attachSocket refuses a SOCKET_CTRL
  that is unaligned, negative, fractional or shorter than six words",
  "host-socket: page: attachSocket refuses a SOCKET_URL whose address or
  length is no count", "host-socket: page: attachSocket names the storage a
  layout with SOCKET_CTRL lacks").
- **The request.** A value that is none of the three requests is cleared and
  does nothing ("host-socket: page: a request the page does not know is
  cleared and ignored").
- **The URL length.** A length that is negative or past `SOCKET_URL` decodes
  no byte and ends the attempt with 1006 ("host-socket: page: a forged URL
  length past SOCKET_URL, or negative, decodes nothing and closes with 1006");
  exactly 1024 bytes connect ("host-socket: page: a URL of exactly 1024 bytes
  is connected to").
- **The state.** The page keeps its own state and connection and writes the
  state word without reading it back, so a module that writes `OPEN` over
  `CONNECTING` has nothing sent ("host-socket: page: the state word is never
  read back: a module that writes OPEN over CONNECTING gets nothing sent"),
  and a connect request forged over a live connection closes that connection
  first, so the page holds one socket at a time ("host-socket: page: a forged
  connect request over a live connection closes it unheard and starts
  another").
- **The close code.** 1000 and 3000 to 4999 are passed to `WebSocket.close`;
  any other value is sent as 1000, so the browser never throws on a code the
  module chose ("host-socket: page: socketClose passes 1000 and 3000 to 4999
  to WebSocket.close and any other code as 1000, and the state is CLOSING").
- **The outbound ring.** A record length that does not fit what waits ends
  the connection with 1002, sends nothing and empties the ring
  ("host-socket: page: a corrupt SOCKET_OUT ends the connection CLOSED with
  1002, sends nothing more and is emptied"). The ring's counts in any state
  stay inside its bytes: that is `byteRingOver`'s property
  ([wasm-host.md](wasm-host.md#properties-verified)).
- **The memory.** The views follow a memory whose buffer was replaced by
  growth ("host-socket: page: the control words follow a memory whose buffer
  was replaced, and the old buffer is left alone").

### A connection is made only to a `ws:` or `wss:` URL

The URL is the game's, or the embedder's `options.url`, and both pass one
rule (`resolve`):

- a whole `ws:` or `wss:` URL is used as it is ("host-socket: page: a whole
  wss: URL is used as it is");
- any other whole URL makes no socket and ends with 1006 ("host-socket: page:
  a whole URL that is not ws: or wss: makes no socket and closes with 1006");
- a path or relative reference is read against the page's own address, `http:`
  as `ws:` and `https:` as `wss:` ("host-socket: page: a path is read against
  an http: page as ws: and an https: page as wss:, port kept", "host-socket:
  page: a relative reference is read against the page's directory"), and on a
  page that is neither, or with no address, ends with 1006 ("host-socket:
  page: a path on a page that is neither http: nor https: closes with 1006",
  "host-socket: page: a path with no page location closes with 1006");
- `options.url` is held to the same rule ("host-socket: page: options.url
  replaces the module's URL, and is held to the same rule").

A constructor that throws, or no `WebSocket` at all, ends with 1006 and no
exception reaches the game's frame ("host-socket: page: a WebSocket
constructor that throws closes with 1006", "host-socket: page: without
options.WebSocket the global one is used, and with none at all the connection
closes with 1006").

### An old connection cannot speak for a new one

Each handler acts only while its socket is the one the page holds, so after a
reconnect the old socket's `message`, `open` and `close` change no word and
queue no byte ("host-socket: page: after a reconnect the old connection's
message, open and close are dropped"), and the generation word counts each
connect ("host-socket: page: a connect from CLOSED makes a second socket,
zeroes the close code and counts the generation").

### The module's own bounds

- `socketConnect` refuses a URL past 1024 bytes with `SOCKET_TOO_LONG` and
  makes no request ("host-socket: module: a URL of 1025 bytes is refused as
  too long and makes no request"; 1024 are taken, "host-socket: module: a
  path of exactly 1024 bytes is taken"), and refuses while a connection is
  being made or is open ("host-socket: module: while connecting a second
  connect and a send are refused, with no request made and the URL left").
- `socketSend` refuses a message past 262,140 bytes, which the ring could
  never hold ("host-socket: module: a message of 262,141 bytes can never fit:
  refused as too long, nothing queued", "host-socket: module: 262,140 bytes
  fit an empty ring and clear the error; one more message is refused for a
  reason that passes"), and a range outside its source ("host-socket: module:
  a send whose range leaves its source is refused with no lasting error and
  nothing queued").
- A reconnect empties both rings, so a new connection reads no message of
  the old one ("host-socket: module: a reconnect asks again with the new URL
  and empties both rings").

### Both page runtimes run the pump around the step

A request is acted on before the step that follows it and a send leaves after
the step that made it, and stopping the game closes its socket.

- `runtime/page-game.mjs`: "game-page: socket: the page acts on a game's
  connect request before its first step, with the page's socket option",
  "game-page: socket: what a step sends leaves after that step, before the
  next", "game-page: socket: stopping the game closes its socket".
- `runtime/page-gfx.mjs`: "gfx socket: startGfx acts on a game's connect
  request before its first step or update, with the page's socket option",
  "gfx socket: what a frame's update sends leaves in that frame", "gfx socket:
  stopping the game closes its socket". Each guard in that file has a mutant
  in `tests/gfx/checks/socket.js` that removes or moves it and is expected to
  fail one of those three, under the template `` gfx socket: a page mutant
  that ${m.guard} loses the run's `${m.moves}` ``: the load of the
  parts, the page's options, the loop's `parts`, the pump before a frame's steps (dropped, and
  moved after the update), the pump after a frame's update (dropped, and
  moved before the steps), and the close on stop.

### Against a real server

`node tests/run.js host-socket-e2e` builds `tests/host-socket/e2e/`'s echo
server natively, on `nish/net/websocket` and `nish/net/http1-server`, and a
module that imports `nish/host/socket` for each page runtime. `startGame` and
`startGfx` each start their module against the server on the loopback, with
no `WebSocket` option, so the socket is Node's own. Each runtime runs the
same 18 checks; the names below are `page-game`'s, and `page-gfx` has each
with its own prefix.

Seven guards of `runtime/page-socket.mjs` are each removed in memory by
`tests/host-socket/e2e/mutant-hook.mjs` (the file on disk is not written),
and `mutants.mjs` expects the named check to be the first that fails. The
checks are printed as `` host-socket-e2e: a page-socket.mjs ${what} fails
"${check}" ``:

| With the pump changed so that it | The first check to fail |
| --- | --- |
| takes a text message as any other | "host-socket-e2e: page-game: a text message closes the socket" |
| ends a text message's connection with 1006, not 1003 | "host-socket-e2e: page-game: the close code is 1003" |
| writes 1000 for every close, not the server's code | "host-socket-e2e: page-game: the close code is the server's 4321" |
| leaves the last close code in place on a reconnect | "host-socket-e2e: page-game: the close code is cleared by the reconnect" |
| leaves the socket's `binaryType` as it comes | "host-socket-e2e: page-game: 5 bytes come back the same" |
| does not write `OPEN` when the socket opens | "host-socket-e2e: page-game: the socket opens against the page's own host" |
| does not send what the module put on `SOCKET_OUT` | "host-socket-e2e: page-game: 5 bytes come back the same" |

What the run adds to the stand-in's tests is the other end: the close code
is one a server sent in a close frame, the text message is one a server
sent, and the bytes compared went through a WebSocket implementation and a
server's framing both ways (the 100,000-byte echo comes back in fragments).

The other checks of the run have no mutant of their own, so they are a
record of what passed, not the pin of a guard: the 100,000-byte and 300-byte
round trips, the 200 messages sent in one step, `bufferedAmount` back at 0,
and "the text message is not handed to the module", which the first mutant
would also fail but only after the check before it. That the 200 messages
leave in one step is not checked here: a pump that sent one a step would
pass. The mutants run under `page-game` only, the first runtime driven; the
pump is one file, attached by both.

The section is skipped, with a counted skip line, where the wasm-host tools
are missing or Node has no global `WebSocket`.

## Divergences from the native build

`std/host/socket.ts` exports the same names and reaches nothing:
`socketConnect` answers `false` with `SOCKET_UNSUPPORTED`, `socketSend`
answers `false`, `socketReceive` answers `SOCKET_EMPTY` and the state stays
`SOCKET_IDLE` ("link/std_host_socket: exits with 0 and stdout matches
expected.out"). It has no storage a page could write and no network to read,
so nothing in the threat model reaches it.

## Tests

The `host-socket` section of `tests/run.js` (`node tests/run.js host-socket`)
runs `tests/host-socket/page/check.mjs` and prefixes each name below with
`host-socket: `:

- `` module: socketReceive copies a message to `at`, answers its length, then SOCKET_EMPTY, asking nothing of the page ``
- `module: socketReceive answers SOCKET_SHORT for a destination too short and leaves the message`
- `module: a corrupt SOCKET_IN reads as empty, is emptied, and tells the page to fail the connection`
- `module: a URL of 1025 bytes is refused as too long and makes no request`
- `module: a path of exactly 1024 bytes is taken`
- `module: while connecting a second connect and a send are refused, with no request made and the URL left`
- `module: a message of 262,141 bytes can never fit: refused as too long, nothing queued`
- `module: 262,140 bytes fit an empty ring and clear the error; one more message is refused for a reason that passes`
- `module: a send whose range leaves its source is refused with no lasting error and nothing queued`
- `module: a reconnect asks again with the new URL and empties both rings`
- `page: order is kept across the overflow queue: a message that would fit waits behind an older one that does not`
- `page: waiting messages of exactly maxQueuedBytes, each counted as 256 bytes more than it holds, are kept`
- `page: a message past maxQueuedBytes, an empty one too, ends the connection CLOSED with 1009, the socket closed with no code`
- `page: empty messages are counted too, 256 bytes each: ten wait under maxQueuedBytes 2560 and the eleventh ends it with 1009, as the tenth does under 2559`
- `page: the ten empty messages that waited still arrive, and no eleventh`
- `page: with maxQueuedBytes 0 a full SOCKET_IN takes nothing more: an empty message ends it with 1009`
- `page: a record that does not wrap is handed to send as a view of the module's memory, with no copy`
- `page: a record that wraps is put together in a buffer of the page's own, every byte in order`
- `page: a record in a shared memory is copied: send is never handed a view of a SharedArrayBuffer`
- `page: a negative head count is reduced as the ring reduces it: the record sent is the one the ring holds`
- `page: a send that throws ends the connection CLOSED with 1006, inside the page, and the record stays on SOCKET_OUT`
- `page: afterStep after close() sends nothing and touches no socket: the record and the state word are left`
- `page: after the 1009 every message that was accepted still arrives in order, and the one that overflowed never does`
- `page: a message moved into SOCKET_IN no longer counts toward maxQueuedBytes`
- `page: a message of 1,048,573 bytes, which SOCKET_IN could never hold, ends the connection with 1009`
- `page: a message of 1,048,572 bytes fills SOCKET_IN exactly`
- `page: a reconnect drops the messages still waiting in the page`
- `page: close() closes the socket with no code, drops what waited in the page, hears nothing more and leaves the module's memory as it was`
- `page: the ended socket's later message and close event change nothing`
- `page: attachSocket refuses a maxQueuedBytes that is negative, not a number, or NaN`
- `page: a text message ends the connection CLOSED with 1003 and is no record`
- `page: a connect request makes one binary WebSocket for the URL, read against the page's own, and the state is CONNECTING`
- `page: the module's fail request ends the connection with 1002 and drops what waited behind the lost messages`
- `page: attachSocket refuses a SOCKET_CTRL that is unaligned, negative, fractional or shorter than six words`
- `page: attachSocket refuses a SOCKET_URL whose address or length is no count`
- `page: attachSocket names the storage a layout with SOCKET_CTRL lacks`
- `page: a request the page does not know is cleared and ignored`
- `page: a forged URL length past SOCKET_URL, or negative, decodes nothing and closes with 1006`
- `page: a URL of exactly 1024 bytes is connected to`
- `page: the state word is never read back: a module that writes OPEN over CONNECTING gets nothing sent`
- `page: a forged connect request over a live connection closes it unheard and starts another`
- `page: socketClose passes 1000 and 3000 to 4999 to WebSocket.close and any other code as 1000, and the state is CLOSING`
- `page: a corrupt SOCKET_OUT ends the connection CLOSED with 1002, sends nothing more and is emptied`
- `page: the control words follow a memory whose buffer was replaced, and the old buffer is left alone`
- `page: a whole wss: URL is used as it is`
- `page: a whole URL that is not ws: or wss: makes no socket and closes with 1006`
- `page: a path is read against an http: page as ws: and an https: page as wss:, port kept`
- `page: a relative reference is read against the page's directory`
- `page: a path on a page that is neither http: nor https: closes with 1006`
- `page: a path with no page location closes with 1006`
- `page: options.url replaces the module's URL, and is held to the same rule`
- `page: a WebSocket constructor that throws closes with 1006`
- `page: without options.WebSocket the global one is used, and with none at all the connection closes with 1006`
- `page: after a reconnect the old connection's message, open and close are dropped`
- `page: a connect from CLOSED makes a second socket, zeroes the close code and counts the generation`

The `game-page` section (`tests/game-page/check.mjs`, prefixed `game-page: `):

- `socket: the page acts on a game's connect request before its first step, with the page's socket option`
- `socket: what a step sends leaves after that step, before the next`
- `socket: stopping the game closes its socket`

The gfx checks (`tests/gfx/checks/socket.js`, `node tests/run.js "gfx checks"`):

- `gfx socket: startGfx acts on a game's connect request before its first step or update, with the page's socket option`
- `gfx socket: what a frame's update sends leaves in that frame`
- `gfx socket: stopping the game closes its socket`
- `` gfx socket: a page mutant that ${m.guard} loses the run's `${m.moves}` ``, eight of them

The `host-socket-e2e` section (`tests/host-socket/e2e/check.mjs`, prefixed
`host-socket-e2e: `; each `page-game:` name has a `page-gfx:` twin):

- `the echo server compiles natively, and the page-game and page-gfx modules for wasm32`
- `the server links natively and both modules as wasm-host`
- `the checks ran to the end`, which pins the count at 37
- `page-game: the page's loop runs the module's step`
- `page-game: socketConnect("/ws") is taken`
- `page-game: the socket opens against the page's own host`
- `page-game: 5 bytes come back the same`
- `page-game: 100000 bytes come back the same, over the server's fragments`
- `page-game: 200 messages of 64 bytes sent in one step all come back`
- `page-game: nothing waits to be sent once they are back`
- `page-game: the close order is sent`
- `page-game: a server close closes the socket`
- `page-game: the close code is the server's 4321`
- `page-game: a second socketConnect is taken after the close`
- `page-game: the socket opens again`
- `page-game: the close code is cleared by the reconnect`
- `page-game: 300 bytes come back the same on the second connection`
- `page-game: the text order is sent`
- `page-game: a text message closes the socket`
- `page-game: the close code is 1003`
- `page-game: the text message is not handed to the module`
- `the echo server exits 0 when told to quit`
- `every page-socket mutant was run`, which pins the count at 7
- `` a page-socket.mjs ${what} fails "${check}" ``, seven of them

The `host-socket-size` and `host-socket-scope` sections:

- `host-socket-size: a module without the import and one with it both build as wasm-host`
- `host-socket-size: the module that imports nish/host/socket lays out four SOCKET_ arrays, 1311824 bytes, in a memory that holds them`
- `host-socket-size: the module without the import has no SOCKET_ entry in its layout, no socket unit and no socket export`
- `host-socket-size: and its memory is smaller than the socket's storage, so it holds none of it`
- `host-socket-scope: security-scope refuses std/host/socket.ts, std/host/socket.wasm32.ts and runtime/page-socket.mjs when no record's scope names them, and not std/host/ring.ts`
- `host-socket-scope: it refuses ${file} alone when the scope names the other two`, three of them
- `host-socket-scope: and passes once a record's scope names all three`

The `tests/link` cases, under the template
`link/${name}: exits with 0 and stdout matches expected.out`:

- `link/std_host_socket: exits with 0 and stdout matches expected.out`
- `link/std_host_socket_wasm32: exits with 0 and stdout matches expected.out`
