# WP102: a WebSocket for a module in a page (`nish/host/socket`)

**Status: S1 to S3 are built and on `main`; S4 adds the end-to-end run and
the measurements in [§14](#14-measured).** What this note says of the code
before the work package was checked against `main` at `54e2e46e`. The sizes
in §3 are computed from the layout and pinned by `node tests/run.js
host-socket-size`; the only speed figures are §14's, and no browser was
timed.

This note is the design for the plan in
[#3016](https://github.com/amritk/nish/issues/3016). Read
[wp50-wasm-host.md](wp50-wasm-host.md) first: this package is one more `std`
helper over the mechanism that note defines, and it changes none of it.

## 1. The problem

A wasm32 game in a page can draw, read input and play sound
(`nish/host/game`, `nish/gfx`), and it cannot reach a server.
Neither `runtime/page-game.mjs` nor `runtime/page-gfx.mjs` opens a socket.
A page may hand the module its own imports
(`GameOptions.imports`), so a game can have a socket today, but only by
writing its own WebSocket glue in JavaScript, and every game would write it
again.

The first user is a multiplayer browser game written in Nish: the MMO Server
Challenge entry, which runs in a browser only. Its official WebSocket to UDP
bridge serves `/ws` on the page's own host, as binary messages that each hold
one or more `u16 len, u8 opcode, payload` frames. Speed matters most to this
user, so the design copies each message as few times as the browser allows,
and S4 measures it ([§14](#14-measured)).

## 2. The shape: storage rings, pumped at the step boundary

[WP50 §11](wp50-wasm-host.md#11-not-wasm-bindgen-what-goes-in-std) splits the
work: the compiler owns the mechanism (module storage, its layout in
`--emit-dts`, the loader), and a helper is a `std` module over storage plus
the page runtime's JavaScript. A `std` module cannot declare a page import,
because an import comes from the page's own file, so a `std` socket is storage
and a page half. WP50 names this use already: its
[§5.1](wp50-wasm-host.md#51-module-storage-fixed-arrays-at-the-top-level) and
§11 both give "the outbound datagram ring" as what a ring is for.

- **Storage rings, not imports.** The page finds the socket because the
  layout has `SOCKET_CTRL`, as it finds `GAME_INPUT` and `GFX_INPUT`. A game
  that does not import the module has no such entry, and its page opens no
  socket.
- **Pumped at the step boundary.** Before each `step` the page acts on a
  connect or close request and moves queued inbound messages into
  `SOCKET_IN`. After it, the page drains `SOCKET_OUT` into `ws.send`. The
  page and the module run on one thread and never at once, so the rings need
  no atomics, by the argument [`std/host/ring.ts`](../std/host/ring.ts)
  makes for its own.
- **Whole messages, in order.** One `socketSend` is one WebSocket message and
  one `socketReceive` answers one. Nothing is dropped and nothing is
  reordered: a message that cannot be delivered ends the connection (§7).
- **Binary only** (Q3).
- **One connection for each module**, with no handle argument (Q4).

The cost of pumping is latency: an inbound message waits for the next step,
and an outbound one leaves after the step that sent it. A game stepped once a
frame sees at most one frame of each.

## 3. The storage

Four declarations, in the module, so they are linked only into a program that
imports it.

| Storage | Type | Written by | Holds |
| --- | --- | --- | --- |
| `SOCKET_CTRL` | `Int32Array(16)` | both, by word | `[request, state, closeCode, bufferedAmount, urlLength, generation, lastError, ...reserved]` |
| `SOCKET_URL` | `u8[1024]` | the game | the URL as UTF-8, written with `nish/host/text` |
| `SOCKET_OUT` | `u8[8 + 256 KiB]` | the game pushes, the page shifts | records, `u32 length, bytes` |
| `SOCKET_IN` | `u8[8 + 1 MiB]` | the page pushes, the game shifts | the same records |

That is 64 + 1,024 + 262,152 + 1,048,584 = 1,311,824 bytes of zero-filled
storage in a program that imports the module, and none in one that does not
(Q2, and [WP50 §12](wp50-wasm-host.md#12-the-cost-to-a-program-that-does-not-use-it)).
The sizes are fixed. Making them a program's choice can follow without an API
change, because no function takes or answers a size.

The control words:

| Word | Name | Written by | Holds |
| --- | --- | --- | --- |
| 0 | `request` | the game sets, the page clears | 0 for none, `CONNECT` 1, `CLOSE` 2 or `FAIL` 3 (§5) |
| 1 | `state` | the page | a state of §5 |
| 2 | `closeCode` | the game with a `CLOSE` request, then the page | the code to close with, then the code the connection closed with |
| 3 | `bufferedAmount` | the page | `ws.bufferedAmount` after the last drain, or 2,147,483,647 when it is more: the word is an `i32` |
| 4 | `urlLength` | the game | the URL's length in `SOCKET_URL`, in bytes |
| 5 | `generation` | the page | a count that goes up with every connect |
| 6 | `lastError` | the game's half | why the last call answered `false`: 0 for no reason given, `SOCKET_TOO_LONG` 1, `SOCKET_UNSUPPORTED` 2 |
| 7 to 15 | reserved | nobody | zero |

## 4. The byte ring

S2 adds a ring of bytes to `nish/host/ring`, beside its ring of `i32` slots
and with the same protocol.

- Bytes 0 to 3 are the head and bytes 4 to 7 the tail, each a little-endian
  `u32`: a count of bytes kept modulo twice the capacity, where the capacity
  is the array's length less 8. One side only advances the tail and the other
  only the head. A zero-filled ring is empty.
- A record is a `u32` length, little-endian, then that many bytes. A record
  may wrap at the end of the slots, and so may its length.
- A record takes its length and four bytes more, so the longest message a
  ring can ever hold is its capacity less 4: 262,140 bytes out and 1,048,572
  bytes in.

```ts
export const byteRingPush = (ring: u8[], src: readonly u8[], at: i32, n: i32): boolean
export const byteRingPeekLength = (ring: u8[]): i32      // the next record's length, -1 when empty
export const byteRingShift = (ring: u8[], dst: u8[], at: i32): i32   // bytes copied, -1 empty, -2 dst too short, -3 corrupt
export const byteRingFree = (ring: u8[]): i32
```

**Never out of bounds, whatever the other side wrote.** The counts are
reduced before every use, as the `i32` ring's are. A record length past the
bytes that are waiting is a corrupt ring: the reader empties the ring and
answers the corrupt code, and the connection ends with 1002 in `closeCode`
(§5 says how, for each ring). No byte past the ring is read on the way.

**Bulk copies.** A record's bytes move in at most two block copies, on both
halves, never a byte at a time through a modulo. In Nish that is
`tryCopyBytes` from `std/bytes.ts`, or a guarded loop the prover discharges,
whichever S2 measures faster; never `copyBytes`, which panics on a bad range.
In the page it is `Uint8Array.set` over `subarray`.

The page half is `byteRingOver(memory, field)` in `runtime/page.mjs`, beside
`ringOver`. It reads the two counts a byte at a time, because a `u8[]`
layout entry need not sit at a multiple of four, where `ringOver` requires an
`Int32Array` entry that does.

## 5. States and requests

| State | Value | Means |
| --- | --- | --- |
| `SOCKET_IDLE` | 0 | no connection was ever asked for |
| `SOCKET_CONNECTING` | 1 | the page made the `WebSocket` and it has not opened |
| `SOCKET_OPEN` | 2 | messages move |
| `SOCKET_CLOSING` | 3 | a close was asked for and the browser has not reported it |
| `SOCKET_CLOSED` | 4 | the connection ended; `closeCode` says how |

The page writes `state`. The game asks by setting `request` to `CONNECT` or
`CLOSE`, and the page acts on it before the next step and clears it.
`socketConnect` is accepted only from `SOCKET_IDLE` and `SOCKET_CLOSED`, so a
closed socket reconnects with the same call.

**A reconnect starts empty.** `socketConnect` empties `SOCKET_IN` and
`SOCKET_OUT` by zeroing their counts, the one time one side writes all four:
it is accepted only when no connection is live, and the page is not running.
When the page acts on the `CONNECT` it drops its overflow queue (§7) and adds
one to `generation`. Each `WebSocket` the page makes carries the generation
it was made under, and the page drops any event from one whose generation is
not the current one. That is how a message from an old connection never lands
after a reconnect; the game's half needs no accessor for the word.

**A closed socket still reads.** After a close of any kind, records in
`SOCKET_IN` stay readable and the overflow queue keeps moving into it before
later steps, until the next `socketConnect`. Records left in `SOCKET_OUT`
when the connection ended are never sent: the page drains that ring only in
`SOCKET_OPEN`.

**What `closeCode` records, and what goes on the wire.** When the server or
the browser ends the connection, `closeCode` holds the code the browser
reported. When the page ends it for one of the reasons below, `closeCode`
holds the code in the table. A browser lets a page pass only 1000 or 3000 to
4999 to `WebSocket.close`, and throws `InvalidAccessError` for any other, so
none of these four is ever passed to it: the page calls `ws.close()` with no
code, and the server sees a close with no status. The page then writes the
table's code and `SOCKET_CLOSED` at once and drops that `WebSocket`'s later
events, so the browser's own report does not replace the code.

| `closeCode` | When | The page calls |
| --- | --- | --- |
| 1002 | a ring was corrupt (§4) | `ws.close()` |
| 1003 | the server sent a text message (§6) | `ws.close()` |
| 1006 | the URL was not one §6 accepts | nothing: no `WebSocket` is open |
| 1006 | the connect failed | nothing: the browser reports 1006 itself |
| 1009 | an inbound message could never fit, or the overflow queue passed its bound (§7) | `ws.close()` |

**A corrupt ring, by direction.** The page is the reader of `SOCKET_OUT`: it
finds the corrupt record in `afterStep`, empties the ring and closes as the
table says. The game's half is the reader of `SOCKET_IN`, and it cannot close
a connection, so `socketReceive` empties the ring (`byteRingShift` did),
answers `SOCKET_EMPTY` and sets `request` to `FAIL`. Before the next step the
page acts on `FAIL` as on its own finding: `ws.close()`, 1002 in `closeCode`,
`SOCKET_CLOSED`, and it drops the overflow queue, since the ring those
messages were bound for cannot be trusted. Only the page writes `SOCKET_IN`,
so this path means the page half has a bug or the game wrote over its own
storage; a `FAIL` the game forges ends only its own connection.

## 6. The URL, and binary only

The game writes the URL into `SOCKET_URL` and its length into `urlLength`.
The page bounds `urlLength` by `SOCKET_URL`'s length before it decodes
anything.

- A relative URL (`/ws`) resolves against `location`, with `http:` becoming
  `ws:` and `https:` becoming `wss:`. This is the common case: the page's own
  host, encrypted when the page is.
- A `ws:` or `wss:` URL passes as given.
- Anything else is refused: the state goes to `SOCKET_CLOSED` with code
  1006.

The page sets `binaryType = "arraybuffer"`. A text message ends the
connection with 1003 in `closeCode` (the page calls `ws.close()`, §5), since the record has no kind byte to say which a
message was. There is no `socketSendText` and no `socketLastKind`. A protocol
written as text (JSON, or gRPC's framing) goes over binary messages, and the
game decodes the bytes itself (Q3).

## 7. Overflow, size limits and close

- **Outbound, ring full.** `socketSend` answers `false` and the message is
  not queued. The game keeps it and tries again next step, after the page
  has drained the ring.
- **Outbound, too long.** A message longer than `SOCKET_OUT` can ever hold
  (§4) answers `false` with `socketLastError()` set to `SOCKET_TOO_LONG`, so
  a game can tell "later" from "never".
- **Outbound, not open.** A message sent in any state but `SOCKET_OPEN` is
  refused, not buffered.
- **Inbound, ring full.** Messages that do not fit `SOCKET_IN` wait, in
  order, in a queue the page holds in JavaScript, and move in before later
  steps. The queue is bounded by `maxQueuedBytes`, 4 MiB unless the page
  says otherwise. Past the bound the page ends the connection with 1009 in
  `closeCode` (§5): a game that stopped reading does not grow the page's
  memory without limit. The message that passed the bound is not queued.
- **Inbound, too long.** A message longer than `SOCKET_IN` can ever hold
  ends the connection with 1009 in `closeCode` at once, and is not queued.
- **Close.** `socketClose(code)` takes 1000 or a code from 3000 to 4999, the
  codes a browser lets a page send, and the page passes it to `ws.close`.
  The page reads the code as untrusted and replaces any other with 1000.
  `closeCode` then holds what the browser reports.

## 8. The API

S3 writes the module. Its exports:

| Function | Answers |
| --- | --- |
| `socketConnect(url)` | `false` when the state is neither `SOCKET_IDLE` nor `SOCKET_CLOSED`, or the URL is longer than `SOCKET_URL` |
| `socketSend(src, at, n)` | `false` when the state is not `SOCKET_OPEN`, the ring has no room, or the message can never fit (`socketLastError()` is then `SOCKET_TOO_LONG`) |
| `socketReceive(dst, at)` | the message's length; `SOCKET_EMPTY` (-1) when none waits, or when the ring was corrupt and the connection is ending with 1002 (§5); `SOCKET_SHORT` (-2) when `dst` is too short, and the message stays queued |
| `socketState()`, `socketCloseCode()`, `socketBufferedAmount()`, `socketLastError()` | the control words |
| `socketClose(code)` | nothing: it requests a close, with 1000 or a code from 3000 to 4999 (§7) |

```ts
import { SOCKET_IDLE, SOCKET_OPEN, socketConnect, socketReceive, socketSend, socketState } from "nish/host/socket";

const inbox = new Array<u8>(65536);

export const step = (nowMs: f64): void => {
  if (socketState() === SOCKET_IDLE) {
    socketConnect("/ws");                   // the page's own host, ws or wss to match
  }
  let n = socketReceive(inbox, 0);          // one whole message, or SOCKET_EMPTY
  while (n >= 0) {
    handle(inbox, n);
    n = socketReceive(inbox, 0);
  }
  if (socketState() === SOCKET_OPEN && !socketSend(outbox, 0, outLength)) {
    // the outbound ring is full: keep it and try again next step
  }
};
```

`socketSend` writes a message into the ring from the game's buffer. From
there a record that does not wrap is copied once on its way out: the page
hands `ws.send` a view of the ring, and the browser takes its copy. A record
that wraps (§4) is copied twice, because `ws.send` takes one contiguous
buffer: its two segments go into a scratch buffer the page keeps, and
`ws.send` copies that. At most one record wraps in each pass round the ring.
A message is copied twice on its way in: into the ring, and into the game's
buffer.

## 9. The page half

`runtime/page-socket.mjs`, written in S3:

```ts
export interface SocketOptions {
  readonly url?: string;                     // overrides the game's URL (tests, proxies)
  readonly WebSocket?: typeof WebSocket;     // injected in tests; globalThis.WebSocket otherwise
  readonly maxQueuedBytes?: number;          // inbound overflow bound, default 4 MiB
}

export declare function attachSocket(
  module: { readonly memory: WebAssembly.Memory; readonly layout: Layout },
  options?: SocketOptions,
): { beforeStep(): void; afterStep(): void; close(): void };
```

- `page-game.mjs` and `page-gfx.mjs` call `attachSocket` when the layout has
  `SOCKET_CTRL`, and `close()` when the game stops or aborts.
  `GameOptions.socket` and `GfxOptions.socket` pass the options.
- `page-game` calls `beforeStep` and `afterStep` around each `step`.
  `page-gfx`'s `step` is optional, so its pump runs once around each frame:
  before `step` or `update`, and after it.
- `afterStep` copies `ws.bufferedAmount` into its control word, clamped to
  an `i32` (§3), so a game can throttle itself.
- It is not a public export. A page reaches it through `nish/page/game` or
  `nish/page/gfx`, and `package.json` does not change.

## 10. Native targets

The module is a target pair: `std/host/socket.wasm32.ts` is the real one and
`std/host/socket.ts` is what a native build compiles. The two export the same
names with the same signatures, which the compiler enforces for every `std`
twin ([`NL3063`](LANGUAGE.md#export-and-import)).

Natively there is no page, so `socketConnect` answers `false` with
`socketLastError()` set to `SOCKET_UNSUPPORTED`: a game written for both
targets compiles on both and finds out at run time (Q1). A native pump over `nish/net/websocket`, wanted for
native games, is [#3103](https://github.com/amritk/nish/issues/3103). The API
above is shaped so that it lands with no signature change.

## 11. What is untrusted

The security record, `docs/security/host-socket.md`, lands with the code in
S3. The design gives it these rules to check:

- **Every byte in `SOCKET_IN` is from the network.** The module copies a
  message to the game and interprets none of it.
- **Every control word and both rings are the game's to write**, so the page
  reads them as untrusted: a `request` that is none of §3's values is ignored, `urlLength` is
  bounded before the URL is decoded, a close code outside §7's range becomes
  1000, and a ring's counts and record lengths are checked before every copy
  (§4).
- **The page's memory is bounded** by `maxQueuedBytes` (§7).
- **Only `ws:`, `wss:` and relative URLs connect** (§6).
- **Capabilities do not govern a page socket** (Q5). A module that imports
  `nish/host/socket` declares none, so a wasm32 build with every capability
  denied is expected to compile it; S3 lands the `tests/link` case that
  checks it. What a page may connect to is the browser's to
  decide, by its same-origin and Content Security Policy rules (`connect-src`).

## 12. Questions, answered 2026-12-13

Asked on [#3017](https://github.com/amritk/nish/issues/3017) and answered
there by the owner.

| | Question | Answer |
| --- | --- | --- |
| **Q1** | What does the module do on a native target: (a) compile and refuse at run time, (b) pump a native WebSocket, or (c) refuse to compile? | **(a) now, (b) later.** The contest entry is browser only, and native games will want a socket in the long term. `std/host/socket.ts` has the same exports and `socketConnect` answers `false` with `SOCKET_UNSUPPORTED` (§10); the native pump is [#3103](https://github.com/amritk/nish/issues/3103). (c) was rejected: it needs a new diagnostic and work in `src/` that this package does not otherwise touch |
| **Q2** | Fixed ring sizes, or sizes the program chooses? | **Fixed: 256 KiB out and 1 MiB in**, linked only into a program that imports the module, with the cost in [WP50 §12](wp50-wasm-host.md#12-the-cost-to-a-program-that-does-not-use-it)'s table (§3). Chosen sizes can follow without an API change |
| **Q3** | Text messages as well as binary? | **Binary only.** A text message ends the connection with 1003 in `closeCode` (§5), and there is no `socketSendText` or `socketLastKind` (§6). JSON and gRPC go over binary messages. This changed the plan as first filed: a record has no kind byte, `byteRingPush` takes no `kind`, and no control word holds a last kind |
| **Q4** | One connection, or several behind a handle? | **One for each module, with no handle argument** (§2). Several connections are a later package |
| **Q5** | Does importing the module need a capability? | **Not now.** The module declares none, and the security record says a page socket is governed by the browser's same-origin and CSP rules, not by capabilities (§11). A `page.net` capability is [#3104](https://github.com/amritk/nish/issues/3104), and needs compiler work this package does not do |

## 13. Stages

| Stage | Issue | What lands | Starts |
| --- | --- | --- | --- |
| S1 | [#3017](https://github.com/amritk/nish/issues/3017) | this note and its decisions | at once |
| S2 | [#3018](https://github.com/amritk/nish/issues/3018) | the byte ring in `std/host/ring.ts` and `byteRingOver` in `runtime/page.mjs` (§4) | at once, beside S1 |
| S3 | [#3019](https://github.com/amritk/nish/issues/3019) | `nish/host/socket`, `runtime/page-socket.mjs`, the wiring into `page-game` and `page-gfx`, the native twin, and the security record (§8 to §11) | after S1 and S2 |
| S4 | [#3020](https://github.com/amritk/nish/issues/3020) | an end-to-end run against a real server, the check that a program without the import is byte-identical, the speed figures in this note, and the security and CI scope checks | after S1 and S3 |
| S5 | [#3021](https://github.com/amritk/nish/issues/3021) | `examples/game-net-chat` and the guide page "Talking to a server" | after S3, beside S4 |

## 14. Measured

Measured in S4, on `main` at `024727bb` (the compiler, `std/host/` and
`runtime/page-socket.mjs` as S3 left them) with the scripts of
`tests/host-socket/e2e/` as added by the squash commit of
[#3110](https://github.com/amritk/nish/pull/3110).

**Against a real server.** `node tests/run.js host-socket-e2e` builds a
native echo server on `nish/net/websocket` and `nish/net/http1-server`, and
a module that imports `nish/host/socket` for each page runtime, `page-game`
and `page-gfx`. Each runtime starts its module against the server over
Node's own `WebSocket`: 18 checks a runtime and one for the server's exit,
37 in all, of round trips (5, 300 and 100,000 bytes, and 200 messages sent
in one step), the close code a server close gives, a reconnect, and the
1003 close on a text message. Seven more run the same checks with one guard
of `runtime/page-socket.mjs` removed in memory and expect a named check to
fail. Node's `WebSocket` stands in for a browser's: no browser is run.

**The cost to a program that does not import it.** `node tests/run.js
host-socket-size` builds two `wasm-host` modules that differ by the one
import; the figures are in
[WP50 §12](wp50-wasm-host.md#12-the-cost-to-a-program-that-does-not-use-it).
`examples/wasm-arena`'s `web/client.wasm`, built by `node
examples/wasm-arena/build.mjs` with the compiler each tree's own `src/`
links to:

| Tree | SHA-256 of `client.wasm` | Bytes |
| --- | --- | --- |
| `3ff42536`, the commit before S2 | `dbdb6b5ec4c82b5553d75c34e1125c68ff430e1b4b08770ce78e208bebee7a62` | 11,388 |
| `f9d8338c`, S2 (`nish/host/ring` gains its record calls) | `3091f71715611ad41a2b0764e1a6a5b10827f1b81915159b6ad73111b0acae75` | 10,995 |
| `024727bb`, S3 (`nish/host/socket` is added) | `3091f71715611ad41a2b0764e1a6a5b10827f1b81915159b6ad73111b0acae75` | 10,995 |

The module is the same bytes across S3, the commit that added the socket.
It is not the same across S2: wasm-arena imports `nish/host/ring`, which S2
changed, with `runtime/page.mjs` and `scripts/build.sh`. Why S2's module is
393 bytes smaller was not looked into.

**Speed.** `node tests/host-socket/e2e/bench.mjs build/test/host-socket-e2e
--rounds 7 --ms 2000`, after `node tests/run.js host-socket-e2e` has built
the server and the modules. A module sends messages of one size as fast as
`SOCKET_OUT` takes them, the echo server sends each back, and a message is
counted when its echo is taken off `SOCKET_IN`: a figure is round trips a
second, each one a send and a receive. One run, seven rounds of 2 seconds
with the four rows interleaved; the median, then the lowest and highest
round:

| Runtime | Message | Messages a second | MiB a second |
| --- | --- | --- | --- |
| `page-game` | 64 bytes | 77,992 (52,893 to 99,678) | 4.8 (3.2 to 6.1) |
| `page-game` | 16 KiB | 6,328 (4,193 to 7,496) | 98.9 (65.5 to 117.1) |
| `page-gfx` | 64 bytes | 88,171 (54,196 to 101,691) | 5.4 (3.3 to 6.2) |
| `page-gfx` | 16 KiB | 5,643 (4,832 to 7,466) | 88.2 (75.5 to 116.7) |

These are the most this machine carried, not what a game sends: a 4-core
x86-64 cloud container, Node 22.23.5, the server on the loopback, and the
page's loop turned as fast as Node's event loop allows, with no 60 Hz
clock. The rounds of one row differ by up to 1.9 times (the lowest against
the highest), so the two runtimes are not told apart by this run, and no
row is a baseline a later change can be held to.

Not measured: a browser, whose `WebSocket` and frame rate both differ from
Node's; the pump apart from the server and the socket, so how much of a
round trip is the two rings is not known; the page's queue (`queue.splice`
and a `Uint8Array` a message, HS-5 of
[the record](security/host-socket.md)), which this bench keeps empty by
holding the bytes in flight under half of `SOCKET_IN`; and the view-or-copy
choice of §4, which S2 did not time.

## Not in this work package

- **Several connections** in one module (Q4).
- **A native pump** over `nish/net/websocket`
  ([#3103](https://github.com/amritk/nish/issues/3103)).
- **A `page.net` capability**
  ([#3104](https://github.com/amritk/nish/issues/3104)).
- **Text messages** (Q3).
- **A public `nish/page/socket` export.** The page half is reached through
  `nish/page/game` and `nish/page/gfx`.
- **WebTransport and WebRTC.**
- **Compression extensions** beyond what the browser negotiates by itself.
- **Any change to `nish/net/websocket`.**
