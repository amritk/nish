# Security record: `nish/host/datagram` and its page half

The record of the WebTransport datagrams a browser game gets by importing
`nish/host/datagram`: the module's rings, and the page file that opens the
session and carries bytes between it and them. Two sides are attacker-facing.
The server on the other end chooses what arrives and when, and the module's
storage is read by page code that must not trust it. This record says what is
bounded or refused, what is not, and which test pins each answer. The design is
[the WP111 note](https://github.com/amritk/nish/blob/main/docs/wp111-realtime-3d-pages.md).
It was written on top of `main` at `b799229c`, in the change that adds the
files, and names functions rather than lines, so it has no `file:line` anchors
to move.

**Result.** The page keeps at most 64 arrived datagrams between two steps. At
most 64 of its writes sit in the browser, and what waits on the page past those
is what the program sent in the last 50 ms, or what it last sent. It counts
every datagram it drops from an open session and every one the browser refuses;
what the browser takes and then drops, it cannot see. It opens only
`https:` URLs, and it refuses the connect rather than drop a certificate pin it
cannot read. Nothing a session reports after it ended reaches the module. Three
findings, all Low: one decided and two open.

## Scope

| File | What |
| --- | --- |
| `std/host/datagram.wasm32.ts` | the module as a page runs it: its control words, its storage, the two rings and every call |
| `std/host/datagram.ts` | the native twin, whose calls answer `DATAGRAM_UNSUPPORTED` |
| `runtime/page-datagram.mjs` | `attachDatagram`: the session, the queue it holds between steps, and every read of module storage |
| `runtime/page-datagram.d.ts` | the types of its options |

`runtime/page-parts.mjs` gains one entry, `DATAGRAM_CTRL`, that names the page
file to load. How a part is chosen and loaded is
[host-socket.md](host-socket.md)'s.

Out of scope:

- The byte ring both directions use (`nish/host/ring`, `createByteRing`):
  [wasm-host.md](wasm-host.md#properties-verified).
- The browser's WebTransport: QUIC, TLS, the rules a pinned certificate must
  meet, and the Content Security Policy (`connect-src`) that decides where a
  page may connect.
- What the game does with a datagram, and where it gets the certificate hash. A
  pin is only as good as the channel that delivered it.
- The server. The one in the test is an echo server, not part of this change.

## Threat model

Two attackers.

1. **The server, or whoever answers for it.** It chooses the bytes, size, rate
   and timing of every datagram, may refuse, stall or close at any point, and
   picks the close code. Datagrams are unreliable by design: loss, reordering
   and duplication on the network are not attacks here, and the game must cope
   with them.
2. **The module's storage.** The page treats every word and record it reads
   there as untrusted, because a bug in the program can write anything to it.

The page's own code, the compiler and the browser are trusted. The embedder's
options (`url`, `certHash`, `WebTransport`, `timeoutMs`) are trusted too, and
`attachDatagram` still refuses a `certHash` or a `timeoutMs` that is not what it
claims.

## Findings

| Id | Severity | Where | Description | Disposition |
| --- | --- | --- | --- | --- |
| HD-1 | Low | `std/host/datagram.wasm32.ts` (the module declares no capability) | A program built with `--deny net` can still exchange datagrams when it runs in a page, because the page opens the session and the module only writes its own storage. A capability report does not show that the game talks to a server. | **Decided**, as HS-1 in [host-socket.md](host-socket.md#findings) was: capabilities do not govern what a page opens; the browser's `connect-src` does. Both builds compile with `net` and eleven other capabilities denied ("link/std_host_datagram_wasm32: exits with 0 and stdout matches expected.out" and "link/std_host_datagram: exits with 0 and stdout matches expected.out", whose `args` deny them). A `page.net` capability that would report it is [#3104](https://github.com/amritk/nish/issues/3104). |
| HD-2 | Low | `runtime/page-datagram.mjs` (`receive`) | The page reads datagrams as fast as the browser delivers them, so a server that floods costs the page one read, and one small allocation, per datagram. The browser keeps a queue of its own before that. | **Open.** What the page keeps is bounded (below), but the rate is not: the page has no way to end a session for sending too much. A server that must not be trusted this far is kept out by `connect-src`. |
| HD-3 | Low | `runtime/page-datagram.mjs` (`opened`) | Only Chromium was run against a real server. The branch for browsers whose datagrams have `createWritable()` instead of `writable`, and every other browser's behavior, are pinned only by a stand-in. | **Open.** "page: a browser whose datagrams have createWritable and no writable is sent through it" pins the branch as far as a stand-in can. |

## Properties verified

Three sets of checks were seen to fail with what they pin removed:

- the `host-datagram-e2e` checks, on seven mutants that every CI run repeats;
- the "page:" checks, on edits of `runtime/page-datagram.mjs` that each took out
  one guard, run once by hand: 47 of the file as first written, 14 of the
  sending half, and 3 of the line that sets the browser's limit (either name
  alone, and neither). One more survived: the copy
  `target` makes of the URL's bytes matters only for a shared memory, which no
  check here has;
- the `host-datagram-scope` checks that refuse a file, on the scope script as
  it was.

Every other check named here is a record of what passed, not of what was seen
to fail.

### What the page holds is bounded

`HELD` is 64. Between two steps the page keeps the newest 64 datagrams and
drops the oldest ("page: 70 datagrams between two steps keep the newest 64 and
count the 6 oldest"). A datagram that the ring could never hold, one over
65,532 bytes, is dropped on arrival, so the queue is at most 64 × 65,532 bytes,
about 4 MiB ("page: a datagram the ring could never hold, and a value that is
no bytes, are dropped and counted; the longest that fits is not"). A full ring
makes the rest wait in that queue ("page: what a full ring has no room for
waits its turn, in order and uncounted").

Outgoing, the program decides the amount and the page bounds the wait. A step
hands over at most what `DATAGRAM_OUT` holds, 16 KiB, and all of it goes to a
browser that takes it ("page: 100 sends in one step all go, in order, to a
browser that takes them"). The page sets the browser's outgoing limit
to 64 (`IN_BROWSER`) and makes one write after another. The attribute is
`outgoingMaxBufferedDatagrams` where the browser has it, and otherwise
`outgoingHighWaterMark`, its name in older drafts. Up to that limit a write
settles at once, so a step's datagrams leave in the step's own task, however
long the frame ("page: with outgoingMaxBufferedDatagrams, 60 frames of 30 ms
lose nothing at 2 a frame, each sent in its own frame", the same at 4 a frame
and after a burst of 13, and all three with `outgoingHighWaterMark`; in
Chromium, "two datagrams a frame arrive from frames of 30 ms"). That holds in
Chromium browsers, Firefox from 160 and Safari from 27.3. In Safari 26.4 to 27.2
and Firefox before 160 neither attribute changes when a write settles, so slow
frames can lose datagrams there. The checks run in Chromium only: what is said
of Firefox and Safari was read from their sources. Past the limit a write
settles only as the browser empties, and the rest wait on the page. When a step
then sends more, whatever has waited over 50 ms (`STALE_MS`) is dropped, so a
stalled browser holds back 64 datagrams and the last 50 ms of the rest, not a
backlog ("page: a browser that stalled for 100 steps took 64, then gets the
newest, and the rest are counted"). A browser that keeps a limit of its own
is held to the same rule at that limit ("page: a browser that knows neither name
and keeps a limit of 1 still gets the newest after a stall, and the rest are
counted"). The wait is counted from the end of the
task that sent the datagram, because the browser takes nothing while the
program's steps run ("page: a slow step in the same task is no wait: a browser
that takes them gets both steps' datagrams"). A program that stops sending
leaves its last ones waiting, and they stay bounded because nothing joins them
("page: without a newer datagram none is too old, and a write that fails counts
and makes room like one taken"). The size limit is read again at the hand-over
("page: the size limit is read again when a datagram that waited is handed
over").

A handshake is given 8 seconds, or `timeoutMs` ("page: 8 seconds without a
handshake close the session as TIMED_OUT"; against a real server, "a server
that never answers is given up on").

The counts cover what the module and the page dropped, what still waited to be
sent when the session ended included ("page: what still waits when the session
ends is never sent, and counts", "page: a datagram the module queued on a
session that was already lost counts too"). A connect starts both counts at 0,
so a datagram that arrived in the old session and was still held by the page
then is dropped and is in neither count. A write the browser rejects while the
session is open is counted as a datagram sent and lost. What is lost after the
browser took a datagram is not known to the page and not counted, in three
places:

- in the browser, which drops what it has held too long for the path. The page
  leaves `outgoingMaxAge` at the browser's default, so on a congested link most
  of the loss is here and `datagramDropped(DATAGRAM_SENT)` can read 0;
- on the network;
- in the server. One on `nish/net/quic` holds 8 datagrams for each connection
  (`QUIC_CONN_DATAGRAM_QUEUE`) between two reads, so a larger burst can lose
  what does not fit.

A send the module refused answered `false`, and is not counted either.

### The session goes where the program or the page said

Only `https:` is opened, from a whole URL or one read against the page's own, as
a link's is. `//host/path` names another host, and so do spellings a browser
reads as that, such as `/\host/path`. A program that builds the URL from
untrusted text and checks only how it starts can be sent to any host
("page: only https: is opened, from a whole URL or one read against the page's
own; anything else is REFUSED"). A page served over `http:` still gets an
`https:` session.

A pin is never dropped quietly:

- The module's hash is the only certificate the browser is told to take
  ("page: the module's hash is the one certificate the browser is told to take,
  as bytes of its own"). In Chromium the pinned server opens and another is
  refused ("a session opens on the pinned certificate hash", "a certificate
  that is not the pinned one is refused").
- A certificate flag that is neither 0 nor 1 opens nothing, rather than opening
  without the pin ("page: a certificate flag that is neither 0 nor 1, and a URL
  length outside its storage, are REFUSED and open nothing").
- A connect made while the page has yet to read the last one is refused, so it
  cannot replace that one's hash ("module: a second connect before the page has
  acted is refused, and the first one's URL and hash stay").
- A hash that is not 32 bytes is refused by the module ("module: a certificate
  hash of 1, 31 or 33 bytes is refused and makes no request") and by the page
  ("page: attachDatagram refuses a certHash that is not a Uint8Array of 32
  bytes").
- When the page chooses the URL, the module's hash does not apply to it ("page:
  the module's hash is not used for a URL the page chose, and the page's own
  is"). The browser then checks the certificate as it does for any site.

A pin does not cover the fallback. A session that fails for any reason, a
refused certificate and a blocked UDP port included, ends as
`DATAGRAM_CLOSED`, and the guide's example then opens a WebSocket, which has the
browser's normal certificate check and no pin. Someone on the path who drops
UDP can so choose the unpinned way. The program decides whether it falls back;
[the guide](../guide/using-nish/browser-games.md#datagrams-when-late-is-worthless)
says so beside its example.

### The page reads module storage as untrusted

- `attachDatagram` refuses a layout it could not use: "page: attachDatagram
  refuses a DATAGRAM_CTRL that is unaligned, negative, fractional or shorter
  than eight words", "page: attachDatagram refuses a DATAGRAM_URL whose address
  or length is no count, and a DATAGRAM_CERT too short for a flag and a hash"
  and "page: attachDatagram names the storage a layout with DATAGRAM_CTRL
  lacks".
- The page keeps the state and the counts itself and never reads them back
  ("page: a module that writes over the page's words changes nothing the page
  does, and the counts and the limit are written again").
- An outgoing ring whose counters are corrupt is emptied and counted once
  ("page: a corrupt DATAGRAM_OUT is emptied and counted once, and the session
  goes on").
- An unknown request does nothing ("page: a request the page does not know is
  ignored"), and a connect forged while a session is open closes that session
  first ("page: a connect forged while a session is open closes that one
  unheard and opens another"), so there is never more than one.
- The URL, the hash and each outgoing datagram are copied before the browser
  sees them, so a later write by the module, or by another thread in shared
  memory, does not reach it.

### An old session cannot speak for a new one

Every callback checks that its session is still the live one ("page: nothing a
session reports after the module closed it is heard", "page: a handshake that
finishes after the time ran out opens nothing", "page: a session that opened
has no timer left, and an old one's changes nothing"). A connect empties both
rings, so nothing queued for one server is sent to the next ("module: a
reconnect asks again with the new URL and no hash, reads as connecting,
and empties both rings").

### The module's own bounds

- A URL over 1,024 bytes is refused ("module: a URL of 1025 bytes is refused as
  too long and makes no request").
- A send outside its source is refused ("module: a send whose range leaves its
  source is refused with no lasting error and nothing queued"), and so is one
  over the size limit ("module: a datagram of the size limit is taken and one
  byte more is refused as too long").
- A destination too short for the next datagram is not written ("module:
  datagramReceive answers DATAGRAM_SHORT for a destination too short and leaves
  the datagram").
- A corrupt incoming ring reads as empty ("module: a corrupt DATAGRAM_IN reads
  as empty and is emptied").
- The server's close code reaches the program as an `i32` that is never
  negative ("page: a server's close code is written as a whole number an i32
  holds").

### A program that does not import it is unchanged

"the module without the import has no DATAGRAM_ entry in its layout, no datagram
unit and no datagram export", so the page loads no datagram code for it.

## Divergences from the native build

A native program gets no datagrams: `datagramConnect` answers `false` with
`DATAGRAM_UNSUPPORTED` and nothing is opened
("link/std_host_datagram: exits with 0 and stdout matches expected.out").

## Tests

`node tests/run.js host-datagram` runs every section below, and
`node tests/run.js std_host_datagram` the two link cases. The end-to-end section
needs the Chromium that CI installs on shard 1, and is skipped without it.

- `host-datagram`: the module's calls and the page's `attachDatagram` under
  Node, with a stand-in for `WebTransport` and for the clock
  (`tests/host-datagram/page/check.mjs`). The names above that start with
  `module:` or `page:` are its.
- `host-datagram-size`: a program with the import and one without it.
- `host-datagram-scope`: `scripts/security-scope.mjs` refuses each of the three
  code files when no record's scope names it, also when the index's table does.
- `host-datagram-e2e`: a Chromium page against a server built on
  `nish/net/webtransport` (`tests/host-datagram/e2e/check.mjs`), and the same
  check under each mutant of `runtime/page-datagram.mjs`
  (`tests/host-datagram/e2e/mutants.mjs`):
  - `a page-datagram.mjs that does not pin the module's certificate hash fails "a session opens on the pinned certificate hash"`
  - `a page-datagram.mjs that hands the module no datagram fails "datagrams of 1 byte to the largest come back as they were"`
  - `a page-datagram.mjs that leaves the browser its mark of 1 fails "two datagrams a frame arrive from frames of 30 ms"`
  - `a page-datagram.mjs that loses the server's close code fails "a session the server closes ends with its code"`
  - `a page-datagram.mjs that loses the module's close code fails "the module's close code reaches the server"`
  - `a page-datagram.mjs that waits for ever for the handshake fails "a server that never answers is given up on"`
  - `a page-datagram.mjs that takes a browser without WebTransport for a refusal fails "a browser without WebTransport says so"`
