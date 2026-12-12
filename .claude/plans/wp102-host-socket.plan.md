---
name: WP102 — nish/host/socket, a WebSocket for wasm32 games in the page
priority: -40
overview: A wasm32 game run by nish/page/game or nish/page/gfx has no way to talk to a server today. Add nish/host/socket — byte rings in module storage that the page runtimes pump into one browser WebSocket — following WP50's split (the mechanism is storage, the helpers are std and the page runtime), so a game sends and receives whole binary messages with no imports of its own.
issue: 3016
stages:
  - id: s1-design
    title: WP102 S1 — the design note and its decisions
    goal: Settle the storage layout, the message and state semantics, and the open decisions before code
    verification: docs/wp102-host-socket.md is merged with every decision answered in its Questions section, linked from docs/README.md, and node docs/check-links.mjs passes
    issue: 3017
    todos:
      - id: s1-note
        content: Write docs/wp102-host-socket.md — storage layout, ring record format, state machine, timing, overflow and close rules, native-target behaviour — see WP102 S1
        status: pending
      - id: s1-decisions
        content: Record the answers to the five decisions in the note's Questions section and link the note from docs/README.md — see WP102 S1
        status: pending
  - id: s2-byte-ring
    title: WP102 S2 — a byte-record ring over module storage, both halves
    goal: Whole variable-length byte messages through one u8[] of module storage, with the same never-out-of-bounds guarantee as the i32 ring
    verification: The byte ring's tests/run.js checks pass under native, wasm32 and Node (wrap, exact fit, full, zero-length, short dst, corrupted counts, Nish producer with page consumer and back), and npm run check, npm run lint, node scripts/gen-reference.mjs --check, node examples/break-web/build.mjs --check and node examples/gfx/demos/build.mjs --check all pass
    issue: 3018
    todos:
      - id: s2-nish-half
        content: Add byteRingPush, byteRingShift, byteRingPeekLength and byteRingFree over a u8[] to std/host/ring.ts, each with a doc comment — see WP102 S2
        status: pending
      - id: s2-page-half
        content: Add byteRingOver to runtime/page.mjs and runtime/page.d.ts with the same arithmetic — see WP102 S2
        status: pending
      - id: s2-tests
        content: Test both halves against each other, mirroring the existing nish/host/ring and ringOver checks in tests/run.js — see WP102 S2
        status: pending
      - id: s2-regen
        content: Regenerate docs/reference, examples/break-web/help.ts with docs/site/break/, demos/manifest.json and any std/host/ring.ts line pins under tests/ — see WP102 S2
        status: pending
  - id: s3-socket
    title: WP102 S3 — nish/host/socket and its page half
    goal: A game calls socketConnect, socketSend and socketReceive, and both page runtimes pump one WebSocket for it without the game declaring an import
    verification: A wasm32 module using nish/host/socket, loaded by page-game and by page-gfx under Node's global WebSocket with an injected fake, passes the page-half checks (connect, open, message, close, error, overflow 1009, generation drop, URL resolution), and the native build behaves as decision 1 chose
    issue: 3019
    todos:
      - id: s3-module
        content: Write std/host/socket.ts — the SOCKET_ storage, connect, send, receive, state, close and buffered-amount accessors, each documented — see WP102 S3
        status: pending
      - id: s3-page
        content: Write runtime/page-socket.mjs and its .d.ts — attachSocket with beforeStep and afterStep, URL resolution, overflow queue, close codes — see WP102 S3
        status: pending
      - id: s3-attach
        content: Call attachSocket from runtime/page-game.mjs and runtime/page-gfx.mjs when the layout has SOCKET_CTRL, plus a socket option on GameOptions and GfxOptions — see WP102 S3
        status: pending
      - id: s3-native
        content: Apply the native-target behaviour decision 1 chose, as a std/host/socket.wasm32.ts twin with the same exports or a native pump — see WP102 S3
        status: pending
  - id: s4-verify
    title: WP102 S4 — end-to-end, size and security
    goal: Prove it against a real server, prove it costs nothing to programs that do not import it, and record its attack surface
    verification: The e2e check, the size check and node scripts/security-scope.mjs all pass in CI, and security-scope fails when the new record's scope row is removed
    issue: 3020
    todos:
      - id: s4-e2e
        content: Add an end-to-end check — a Nish echo server on nish/net/websocket and nish/net/http1-server, the example module loaded by both page runtimes under Node — see WP102 S4
        status: pending
      - id: s4-size
        content: Show a wasm32 program that does not import nish/host/socket is byte-identical before and after, as WP50 section 12 requires — see WP102 S4
        status: pending
      - id: s4-scope
        content: Widen scripts/security-scope.mjs's surface to std/host/socket*.ts and runtime/page-socket.mjs, which it does not scan today — see WP102 S4
        status: pending
      - id: s4-security
        content: Write docs/security/host-socket.md and its docs/security/README.md row — inbound bytes are attacker-controlled, ring counts, length checks, overflow close, control words — see WP102 S4
        status: pending
  - id: s5-docs
    title: WP102 S5 — the example and the guide
    goal: A user can copy a working networked browser game and read how it works
    verification: examples/game-net-chat builds and runs against its own server in CI's examples job, the guide pages link to it, and node docs/check-links.mjs passes
    issue: 3021
    todos:
      - id: s5-example
        content: Add examples/game-net-chat — a nish/page/game module and a small Nish server, players' cursors and chat lines over one WebSocket — see WP102 S5
        status: pending
      - id: s5-guide
        content: Add a Talking to a server section to docs/guide/using-nish/browser-games.md and a pointer from gfx-games.md — see WP102 S5
        status: pending
---

## Context

A wasm32 game in a page can draw, read input and play sound ([`nish/host/game`](../../std/host/game.ts), `nish/gfx`), but it cannot reach a server. [`runtime/page-game.mjs`](../../runtime/page-game.mjs) and [`runtime/page-gfx.mjs`](../../runtime/page-gfx.mjs) fetch only the module. A page may pass its own imports through `GameOptions.imports`, but every game would then write and maintain its own WebSocket glue.

The first user is a multiplayer browser game in Nish, the MMO Server Challenge entry. The official WebSocket↔UDP bridge serves the game at `/ws` on the page's own host, as binary messages that each hold one or more `u16 len, u8 opcode, payload` frames.

WP50 already fixed where such a thing goes ([`docs/wp50-wasm-host.md`](../../docs/wp50-wasm-host.md) §11): the compiler owns the mechanism (module storage, the layout in `--emit-dts`, the loader), and helpers are std modules over storage plus the page runtime's JavaScript. A std module cannot declare a page import, since imports come from the page's own file, so a std socket has to be storage plus a page half. §5.1 and §11 both name "the outbound datagram ring" as a ring's intended use.

## Approach

- **Storage rings, not imports.** The game writes whole messages into `SOCKET_OUT` and reads them from `SOCKET_IN`; the page runtime moves them to and from one `WebSocket`. The game declares nothing and the page passes nothing: the page finds the socket because the layout has `SOCKET_CTRL`, as it finds `GAME_INPUT` and `GFX_INPUT` today.
- **Pumped at the step boundary.** Just before each `step`, the page moves queued inbound messages into `SOCKET_IN` and acts on connect and close requests; just after it, the page drains `SOCKET_OUT` into `ws.send`. One thread runs both, so no atomics, exactly as [`std/host/ring.ts`](../../std/host/ring.ts) argues. An inbound message is seen at the next step: at most one step of latency.
- **Never drop, never reorder.** Inbound messages that don't fit wait in a JavaScript queue and move in at the next step; past a bound the page closes with 1009, so the game sees why. Outbound, `socketSend` answers `false` when the ring is full and the game retries next step. Nothing is lost silently.
- **One connection per module** in this WP; several are a follow-up (decision 4).

### What the research corrected in the first draft

- **A target-chosen std file is a twin with the same exports.** Under wasm32, `nish/<name>` compiles `std/<name>.wasm32.ts` in place of `std/<name>.ts` ([`docs/LANGUAGE.md`](../../docs/LANGUAGE.md), `tests/link/module_target_std_twin`), and the pair must export the same names with the same signatures (NL3063). A `socket.native.ts` that refuses to compile is not a form the mechanism has, so decision 1's options are restated below.
- **`scripts/security-scope.mjs` does not scan `std/host/` or `runtime/page-socket.mjs` today.** Its surface is `std/net/**`, `std/crypto/*`, `runtime/*.c`, `runtime/gfx/**`, `runtime/page-gpu.mjs` and `runtime/page-gfx.mjs`, so "security-scope names both new files" would pass without a record. S4 widens the surface first.
- **CI runs Node 26.13.1** (`.github/workflows/ci.yml`), not 22. Node's global `WebSocket` is the browser API from 22 on, so the Node checks run on either.
- **`ringOver` requires a 4-aligned `Int32Array` entry.** A `u8[]` storage entry need not be 4-aligned, so `byteRingOver` reads its header bytewise, not through an `Int32Array` view.

## WP102 S1 — the design note and its decisions

Write [`docs/wp102-host-socket.md`](../../docs/wp102-host-socket.md) and link it from [`docs/README.md`](../../docs/README.md). It fixes, before code:

| Storage | Type | Written by | Holds |
|---|---|---|---|
| `SOCKET_CTRL` | `Int32Array(16)` | both, by word | `[request, state, closeCode, bufferedAmount, urlLength, lastKind, generation, lastError, ...reserved]` |
| `SOCKET_URL` | `u8[1024]` | the game | the URL, UTF-8, via `nish/host/text` |
| `SOCKET_OUT` | `u8[8 + 256 KiB]` | game pushes, page shifts | records `u32 length, u8 kind, bytes` |
| `SOCKET_IN` | `u8[8 + 1 MiB]` | page pushes, game shifts | the same records |

- **States:** `SOCKET_IDLE` 0, `SOCKET_CONNECTING` 1, `SOCKET_OPEN` 2, `SOCKET_CLOSING` 3, `SOCKET_CLOSED` 4. `closeCode` holds the code the browser reported; for a close of the page's own it holds the page's code (1009 for overflow, 1006 for a failed connect, 1002 for a corrupt ring).
- **Requests:** the game sets `request` to `CONNECT` or `CLOSE`; the page acts on it before the next step and clears it. `generation` goes up with every connect, so a message from an old connection never lands after a reconnect.
- **URL resolution:** a relative URL (`/ws`) resolves against `location`, `http:`→`ws:` and `https:`→`wss:`; `ws:` and `wss:` pass as given; anything else closes with 1006 and an error state. The page bounds `urlLength` by `SOCKET_URL`'s length before it decodes.
- **Kinds:** binary (0) and text (1). A text message arrives as its UTF-8 bytes, with `socketLastKind()` saying which it was. `binaryType` is `"arraybuffer"`.
- **Size limits:** a message longer than its ring's capacity can never fit. `socketSend` answers `false` with `socketLastError()` set to `SOCKET_TOO_LONG`; the page closes an inbound one with 1009.
- **The ring sizes' cost** goes into WP50 §12's table: storage is linked only into a program that imports the module.

### Decision needed

1. **Native targets.** `nish/gfx` games also run in a native window, and a target twin must keep the same exports (NL3063).
   - (a) `std/host/socket.ts` (native) exports the same API, and `socketConnect` answers `false` with `socketLastError()` set to `SOCKET_UNSUPPORTED`; `std/host/socket.wasm32.ts` is the real one. A game compiles everywhere and learns at run time it has no socket. Recommended for this WP.
   - (b) A native pump over `nish/net/websocket` and `nish:net` in the native runner, the same API everywhere. A larger follow-up.
   - (c) A compile-time refusal off wasm32: a new diagnostic code and compiler work in `src/`, outside this WP's std-and-runtime scope.
2. **Ring sizes.** 256 KiB out and 1 MiB in, fixed, or configurable? Storage is fixed at the top level, so configurable means several storage variants or a compiler flag. Recommended: fixed, with the cost in WP50 §12's table.
3. **Text messages.** Deliver them with a kind (recommended), or binary only and close on a text message with 1003?
4. **More than one connection.** A fixed 4 slots now, or one now and slots later? Recommended: one now.
5. **Capability.** Does a wasm32 page module that opens a socket declare `net` in its `expected.caps.json`? It never calls `nish:net`, so the honest answer may be a new `page.net` capability ([`docs/security/capabilities.md`](../../docs/security/capabilities.md)).

## WP102 S2 — a byte-record ring over module storage, both halves

Add to [`std/host/ring.ts`](../../std/host/ring.ts), beside the `i32` ring and sharing its protocol (`docs/wp50-wasm-host.md` §11):

- bytes 0–3 are the head and bytes 4–7 the tail, little-endian;
- each is a byte count kept modulo twice the capacity (the length less 8);
- a record is `u32 length, u8 kind, bytes`, wrapping at the end of the slots.

```ts
export const byteRingPush = (ring: u8[], kind: u8, src: readonly u8[], at: i32, n: i32): boolean
export const byteRingPeekLength = (ring: u8[]): i32                  // next record's length, or -1 when empty
export const byteRingShift = (ring: u8[], dst: u8[], at: i32): i32   // bytes copied, -1 empty, -2 dst too short
export const byteRingFree = (ring: u8[]): i32
```

- **Never out of bounds, whatever the other side wrote.** Counts are reduced before use. A record length past what is waiting reads as a corrupt ring: the reader empties the ring and answers a corrupt code, on which the socket half closes with 1002. That is the same guarantee `nish/host/ring` gives for its `i32` slots.
- **Every index is proved or guarded** so `--deny-panics` callers can use it (CLAUDE.md, "std/ line moves and panic proofs are pinned"); no wrap is cast (`scripts/wrap-casts.mjs`).
- **The page half** is `byteRingOver(memory, field)` in [`runtime/page.mjs`](../../runtime/page.mjs) and [`runtime/page.d.ts`](../../runtime/page.d.ts): the same arithmetic over a `Uint8Array` made once and rebuilt when memory growth replaces its buffer, as `ringOver` does, reading its header bytewise because a `u8[]` entry need not be 4-aligned.
- **Regenerated in the same PR:** `docs/reference` (`node scripts/gen-reference.mjs`), `examples/break-web/help.ts` with `docs/site/break/` (`runtime/page*.mjs` changed), `demos/manifest.json` (`runtime/page.mjs` changed), and every `std/host/ring.ts:LINE:COL` pin under `tests/` and `docs/`.

**Tests**, mirroring the existing `nish/host/ring` and `ringOver` checks in [`tests/run.js`](../../tests/run.js): push and shift across the wrap; an exact fit, then full; zero-length records; `dst` too short (the record stays queued); counts and a record length written out of protocol; a Nish producer with a JavaScript consumer, and the reverse. Each guard's check is run once with the guard removed, to see it fail.

## WP102 S3 — nish/host/socket and its page half

**The module**, [`std/host/socket.ts`](../../std/host/socket.ts), each declaration with a doc comment, `@param` and `@returns` (`node scripts/gen-reference.mjs --check`):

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

| Function | Answers |
|---|---|
| `socketConnect(url)` | `false` when not `IDLE` or `CLOSED`, or the URL is longer than `SOCKET_URL` |
| `socketSend(src, at, n)` / `socketSendText(...)` | `false` when not `OPEN`, the ring has no room, or the message can never fit (`socketLastError()` is then `SOCKET_TOO_LONG`) |
| `socketReceive(dst, at)` | the length, `SOCKET_EMPTY` (-1), or `SOCKET_SHORT` (-2) when `dst` is too short (the message stays queued) |
| `socketState()`, `socketCloseCode()`, `socketBufferedAmount()`, `socketLastKind()`, `socketLastError()` | the control words |
| `socketClose(code)` | requests a close; 1000 or 3000–4999, as the browser allows |

Messages sent before `OPEN` are refused rather than buffered, so a game never sends into a connection it hasn't seen open.

**The page half**, `runtime/page-socket.mjs` and its `.d.ts`:

```ts
export interface SocketOptions {
  readonly url?: string;                     // overrides the game's URL (tests, proxies)
  readonly WebSocket?: typeof WebSocket;     // injected in tests; globalThis.WebSocket otherwise
  readonly maxQueuedBytes?: number;          // inbound overflow bound, default 4 MiB
}
export declare function attachSocket(game: LoadedGame, options?: SocketOptions):
  { beforeStep(): void; afterStep(): void; close(): void };
```

- `page-game.mjs` and `page-gfx.mjs` call `attachSocket` when `game.layout.SOCKET_CTRL` exists, call `beforeStep` and `afterStep` around each `step` their loop makes, and call `close()` when the game stops or the page aborts it. `GameOptions.socket` and `GfxOptions.socket` pass `SocketOptions` through.
- `afterStep` copies `ws.bufferedAmount` into its control word, so a game can throttle itself.
- The page reads every control word the game wrote as untrusted: `request` outside its known values is ignored, `urlLength` is bounded by `SOCKET_URL`, a close code outside 1000 and 3000–4999 is replaced by 1000.
- `runtime/page-socket.mjs` ships in the npm package's file list and exports beside `nish/page/game` and `nish/page/gfx`.

**Native targets**, as decision 1 chose. Under (a) the native file and `std/host/socket.wasm32.ts` keep identical exports (NL3063), and a `tests/link` case compiles a socket game natively and checks `socketConnect` answers `false` with `SOCKET_UNSUPPORTED`.

**Tests** with a fake `WebSocket`: connect, open, message, close and error; order kept across the overflow queue; the 1009 overflow close; the 1002 corrupt-ring close; an old connection's message dropped after a reconnect (generation); relative-URL resolution for `http:` and `https:` locations; a non-`ws` URL closing with 1006.

## WP102 S4 — end-to-end, size and security

- **End to end:** the server is `examples/game-net-chat`'s Nish server on `nish/net/http1-server` and `nish/net/websocket` (built in S5's example, or a test server of the same shape if S4 lands first); its module is loaded by `page-game` and by `page-gfx` under Node's global `WebSocket`. The check asserts round trips, close codes and a reconnect.
- **Size:** a wasm32 program that doesn't import the module is unchanged in bytes (WP50 §12): build one before and after, and compare.
- **Security scope:** widen [`scripts/security-scope.mjs`](../../scripts/security-scope.mjs)'s surface to `std/host/socket*.ts` and `runtime/page-socket.mjs`, so the check fails until a record names them.
- **Security record:** `docs/security/host-socket.md`, with its row in [`docs/security/README.md`](../../docs/security/README.md) (CLAUDE.md, "Attacker-facing code"). Everything in `SOCKET_IN` is bytes from the network, and every control word is the game's. It covers the ring's bounds under any counts, the length check before every copy, the overflow bound and its 1009 close, the URL accepting only `ws:`, `wss:` and relative, the page's reading of control words, and that no inbound byte is interpreted by the std module, only by the game. Each bound and each "never" cites the `tests/run.js` check or `tests/link` case that fails without it (CLAUDE.md, "Every property a security row states has its own failing check").

## WP102 S5 — the example and the guide

- **`examples/game-net-chat`:** a `nish/page/game` module showing every connected player's cursor and a chat line, a Nish server that relays messages, and one `npm` script to run both. It is the acceptance test, and the shape the MMO client copies.
- **Guide:** a "Talking to a server" section in [`docs/guide/using-nish/browser-games.md`](../../docs/guide/using-nish/browser-games.md) (states, the step-boundary timing, overflow and close codes, the example) and a pointer from [`gfx-games.md`](../../docs/guide/using-nish/gfx-games.md). The reference pages come from the doc comments. The commit subject is the changelog line (CLAUDE.md, "Commit messages are the changelog").

## Out of scope

- Several connections per module (decision 4).
- A native pump (decision 1b) and a compile-time refusal (decision 1c).
- WebTransport and WebRTC data channels; this is WebSocket only.
- Compression extensions (`permessage-deflate`) beyond what the browser negotiates by itself.
- Any change to `nish/net/websocket`.

## Verification

Each stage, before pushing:

```bash
npm run check
```

```bash
npm run lint && npm run lint:dead && node docs/check-links.mjs
```

```bash
node scripts/gen-reference.mjs --check
```

```bash
node scripts/security-scope.mjs
```

```bash
node examples/break-web/build.mjs --check && node examples/gfx/demos/build.mjs --check
```

Plus `node tests/run.js <section>` for each section the stage touches; CI's shards answer for the full suite. Each check is read by its exit status, never a piped tail.
