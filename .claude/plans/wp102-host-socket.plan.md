---
name: WP102 — nish/host/socket, a WebSocket for wasm32 games in the page
priority: -40
overview: A wasm32 game run by nish/page/game or nish/page/gfx has no way to talk to a server today. Add nish/host/socket — byte rings in module storage that the page runtimes pump into one browser WebSocket — following WP50's split (the mechanism is storage, the helpers are std and the page runtime), so a game sends and receives whole binary messages with no imports of its own.
issue: 3016
stages:
  - id: s1-design
    title: WP102 S1 — the design note and its decisions
    goal: Settle the storage layout, the message and state semantics, and the open decisions before code
    verification: node docs/check-links.mjs && npm run lint
    issue: 3017
    todos:
      - id: s1-note
        content: Write docs/wp102-host-socket.md — storage layout, ring record format, state machine, timing, overflow and close rules, native-target behaviour — see WP102 S1
        status: pending
      - id: s1-decisions
        content: Record the five answered decisions (issue 3017's decision comments) in the note's Questions section, name the two follow-up issues, and link the note from docs/README.md — see WP102 S1
        status: pending
  - id: s2-byte-ring
    title: WP102 S2 — a byte-record ring over module storage, both halves
    goal: Whole variable-length byte messages through one u8[] of module storage, with the same never-out-of-bounds guarantee as the i32 ring
    verification: node tests/run.js byte-ring && node tests/run.js std_host_ring && node tests/run.js wasm-host-page && node tests/run.js std-panics && npm run check && node scripts/gen-reference.mjs --check && node examples/break-web/build.mjs --check && node examples/gfx/demos/build.mjs --check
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
        content: Regenerate docs/reference, docs/site/break/ (its manifest hashes std/host/ring.ts and runtime/page.mjs), demos/manifest.json, the checked goldens and any std/host/ring.ts line pin under tests/ and docs/ — see WP102 S2
        status: pending
  - id: s3-socket
    title: WP102 S3 — nish/host/socket and its page half
    goal: A game calls socketConnect, socketSend and socketReceive, and both page runtimes pump one WebSocket for it without the game declaring an import
    verification: node tests/run.js host-socket && node tests/run.js std_host_socket && node tests/run.js game-page && node tests/gfx/start-socket.mjs && node tests/run.js std-panics && node tests/run.js performance && npm run check && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check && node scripts/security-scope.mjs && node examples/break-web/build.mjs --check && node examples/gfx/demos/build.mjs --check
    issue: 3019
    todos:
      - id: s3-module
        content: Write std/host/socket.wasm32.ts — the SOCKET_ storage, connect, send, receive, state, close and buffered-amount accessors, each documented — and register host/socket in src/std-modules.ts, std/README.md and the guide's standard-library page — see WP102 S3
        status: pending
      - id: s3-page
        content: Write runtime/page-socket.mjs and its .d.ts — attachSocket with beforeStep and afterStep, URL resolution, overflow queue, close codes — see WP102 S3
        status: pending
      - id: s3-attach
        content: Call attachSocket from runtime/page-game.mjs and runtime/page-gfx.mjs when the layout has SOCKET_CTRL, plus a socket option on GameOptions and GfxOptions, and add page-socket.mjs to every list that copies or packs the page runtime (three example build.mjs files, the game-page section's file lists) — see WP102 S3
        status: pending
      - id: s3-native
        content: Write the native std/host/socket.ts with the same exports, where socketConnect answers false with SOCKET_UNSUPPORTED (decision 1a), and a tests/link case that pins it — see WP102 S3
        status: pending
      - id: s3-security
        content: Write docs/security/host-socket.md and its docs/security/README.md row in the same PR as the module — inbound bytes are attacker-controlled, ring counts, length checks, overflow close, control words — see WP102 S3
        status: pending
  - id: s4-verify
    title: WP102 S4 — end-to-end, size, speed and the scope checks
    goal: Prove it against a real server, prove it costs nothing to programs that do not import it, measure what a message costs, and make the security and CI scope checks see the new files
    verification: node tests/run.js host-socket-e2e && node tests/run.js ci-scope && node scripts/security-scope.mjs && node docs/check-links.mjs
    issue: 3020
    todos:
      - id: s4-e2e
        content: Add an end-to-end check — a Nish echo server under tests/host-socket/ on nish/net/websocket and nish/net/http1-server, and a socket module loaded by both page runtimes — see WP102 S4
        status: pending
      - id: s4-size
        content: Show a wasm32 program that does not import nish/host/socket is byte-identical before and after, as WP50 section 12 requires — see WP102 S4
        status: pending
      - id: s4-scope
        content: Widen scripts/security-scope.mjs's surface to std/host/socket*.ts and runtime/page-socket.mjs, and add runtime/page-socket.mjs beside runtime/page-gfx.mjs in scripts/ci-scope.mjs and its ci-scope test — see WP102 S4
        status: pending
      - id: s4-speed
        content: Measure the pump — messages and bytes a second through both rings for small and large messages, with the command, the commit and the noise band in docs/wp102-host-socket.md — and add the e2e-backed rows to the security record — see WP102 S4
        status: pending
  - id: s5-docs
    title: WP102 S5 — the example and the guide
    goal: A user can copy a working networked browser game and read how it works
    verification: node tests/run.js game-net-chat && bash scripts/smoke.sh && node docs/check-links.mjs
    issue: 3021
    todos:
      - id: s5-example
        content: Add examples/game-net-chat — a nish/page/game module and a small Nish server, players' cursors and chat lines over one WebSocket — with a tests/run.js section that runs two clients against the server — see WP102 S5
        status: pending
      - id: s5-guide
        content: Add a Talking to a server section to docs/guide/using-nish/browser-games.md and a pointer from gfx-games.md — see WP102 S5
        status: pending
---

## Context

A wasm32 game in a page can draw, read input and play sound ([`nish/host/game`](../../std/host/game.ts), `nish/gfx`), but it cannot reach a server. [`runtime/page-game.mjs`](../../runtime/page-game.mjs) and [`runtime/page-gfx.mjs`](../../runtime/page-gfx.mjs) fetch only the module. A page may pass its own imports through `GameOptions.imports`, but every game would then write and maintain its own WebSocket glue.

The first user is a multiplayer browser game in Nish, the MMO Server Challenge entry, which is browser only. The official WebSocket↔UDP bridge serves the game at `/ws` on the page's own host, as binary messages that each hold one or more `u16 len, u8 opcode, payload` frames. Speed matters most to this user: the design copies each message as few times as the browser allows and S4 measures it.

WP50 already fixed where such a thing goes ([`docs/wp50-wasm-host.md`](../../docs/wp50-wasm-host.md) §11): the compiler owns the mechanism (module storage, the layout in `--emit-dts`, the loader), and helpers are std modules over storage plus the page runtime's JavaScript. A std module cannot declare a page import, since imports come from the page's own file, so a std socket has to be storage plus a page half. §5.1 and §11 both name "the outbound datagram ring" as a ring's intended use.

## Approach

- **Storage rings, not imports.** The game writes whole messages into `SOCKET_OUT` and reads them from `SOCKET_IN`; the page runtime moves them to and from one `WebSocket`. The game declares nothing and the page passes nothing: the page finds the socket because the layout has `SOCKET_CTRL`, as it finds `GAME_INPUT` and `GFX_INPUT` today.
- **Pumped at the step boundary.** Just before each `step`, the page moves queued inbound messages into `SOCKET_IN` and acts on connect and close requests; just after it, the page drains `SOCKET_OUT` into `ws.send`. One thread runs both, so no atomics, exactly as [`std/host/ring.ts`](../../std/host/ring.ts) argues. An inbound message is seen at the next step: at most one step of latency.
- **Never drop, never reorder.** Inbound messages that don't fit wait in a JavaScript queue and move in at the next step; past a bound the page closes with 1009, so the game sees why. Outbound, `socketSend` answers `false` when the ring is full and the game retries next step. Nothing is lost silently.
- **Binary only.** A message is its bytes and nothing else: no kind byte, no text path. The game parses the bytes directly. A text message from the server closes the connection with 1003.
- **Few copies.** A record moves with bulk copies in at most two segments (`Uint8Array.set` and `subarray` in the page, a block copy in Nish), never a byte at a time through a modulo. Outbound is one copy out of the ring into `ws.send`; inbound is one copy into the ring and one into the game's buffer.
- **One connection per module**, no handle argument.

### Decisions, answered at pickup (2026-12-13, recorded on #3017)

1. **Native targets: a run-time refusal now, a native pump later.** `std/host/socket.ts` (native) exports the same API and `socketConnect` answers `false` with `socketLastError()` set to `SOCKET_UNSUPPORTED`; `std/host/socket.wasm32.ts` is the real one. A native pump over `nish/net/websocket` is a named follow-up, wanted for native games.
2. **Ring sizes are fixed:** 256 KiB out, 1 MiB in, with the cost in WP50 §12's table.
3. **Binary only.** A text message closes with 1003. No kind byte in a record, no `socketSendText`, no `socketLastKind`.
4. **One connection now;** several are a follow-up.
5. **No capability now.** A module that imports `nish/host/socket` declares none; the security record says a page socket is governed by the browser's same-origin and CSP rules, not by capabilities, and a follow-up issue asks for a `page.net` capability.

### What the research corrected

- **A target-chosen std file is a twin with the same exports.** Under wasm32, `nish/<name>` compiles `std/<name>.wasm32.ts` in place of `std/<name>.ts` ([`docs/LANGUAGE.md`](../../docs/LANGUAGE.md), `tests/link/module_target_std_twin`), and the pair must export the same names with the same signatures (NL3063).
- **The registry is hand-listed.** `src/std-modules.ts` lists every `nish/` module, so S3 adds one name to it (no new construct, so the rolling freeze holds). `scripts/gen-reference.mjs` writes nested twin pages such as `docs/reference/gpu/buffer.wasm32.md` with no list of its own, so it needs no edit unless `--check` says otherwise.
- **There is no `LoadedGame` type.** `page-game`'s game is the loader's result (`step(ms)`, `layout`, `memory`, `views()`); `page-gfx`'s is `GfxModule` ([`runtime/page-gfx.d.ts`](../../runtime/page-gfx.d.ts)). `attachSocket` takes the two things it needs, the memory and the layout.
- **The page runtime is copied by list in five places.** `examples/break-web/build.mjs`, `examples/gfx/demos/build.mjs` and `examples/game-starter/build.mjs` each copy a fixed list of runtime files, and the `game-page` section of `tests/run.js` copies `page-game.d.ts` and `page-frame.d.ts` into a type-check and holds a `shipped` pack list. Once `page-game.mjs` and `page-gfx.mjs` import `page-socket.mjs`, all five need it, and a copy lands under `docs/site/break/nish/` and `demos/nish/`.
- **`page-gfx`'s `step` is optional** and a frame can run none, so the gfx pump runs once around each frame, before its `step` or `update` and after it, not around `step`.
- **`examples/break-web/help.ts` is `--help` text** and does not move here. What moves with `std/host/ring.ts` and `runtime/page*.mjs` is `docs/site/break/` and `demos/manifest.json`.
- **CI's `examples` job runs `scripts/smoke.sh`,** not an example's own build script: every `examples/**/*.ts` with `export const main` runs with stdin at `/dev/null` against `tests/smoke/<name>.stdout`, unless it carries `// smoke: skip <reason>`. A server that waits for connections is skipped there, so the example's real run is a `tests/run.js` section.
- **`scripts/security-scope.mjs` does not scan `std/host/` or `runtime/page-socket.mjs` today,** so it would pass with no record. The record still lands with the module in S3 (CLAUDE.md, "Attacker-facing code"); S4 widens the scan so the record is enforced from then on.
- **CI runs Node 26.13.1** (`.github/workflows/ci.yml`), a cloud session Node 22. Node's global `WebSocket` is the browser API in both.
- **`ringOver` requires a 4-aligned `Int32Array` entry.** A `u8[]` storage entry need not be 4-aligned, so `byteRingOver` reads its header bytewise.

## Order and ownership

| Stage | Starts | Merges after |
|---|---|---|
| S1 design note | at once | — |
| S2 byte ring | at once, beside S1 | — |
| S3 socket | when S1 and S2 have merged | S1, S2 |
| S4 verify | when S1 and S3 have merged | S1, S3 |
| S5 example and guide | when S3 has merged, beside S4 | S3 |

**Shared (append-only):** `tests/run.js`, `tests/nish-cmp.js`, `tests/shard-costs.json`. A stage adds its own sections and entries and rewrites no existing line, with two named exceptions in `tests/run.js`: S3 widens the `game-page` section's copied-file and `shipped` lists, and S4 widens the `ci-scope` lists that name `runtime/page-gfx.mjs`. S5, which runs beside S4, only appends.

Generated files (`tests/self/goldens/**`, `docs/reference/**`, `docs/site/break/**`, `demos/**`) are regenerated by the stage whose change moves them, never edited by hand.

**No `package.json` change.** `runtime/` already ships whole and the two runtimes import `page-socket.mjs` by relative path. A public `nish/page/socket` export, for a page that drives its own loop, is a follow-up.

**Sensitive paths.** S4 edits `scripts/security-scope.mjs` (a lint check) and `scripts/ci-scope.mjs` (which CI jobs a PR runs), so its PR is expected to end reviewed and `sensitive paths: awaiting human merge`. S1, S2, S3 and S5 touch none. Between S3 and S4 a change to `runtime/page-socket.mjs` alone would not run the gfx lanes; no PR of this run makes one.

## WP102 S1 — the design note and its decisions

**Owns:** `docs/wp102-host-socket.md`, `docs/README.md`, `docs/wp50-wasm-host.md`

Write [`docs/wp102-host-socket.md`](../../docs/wp102-host-socket.md) and link it from [`docs/README.md`](../../docs/README.md). It records the design below and, in its Questions section, the five answered decisions above with the two follow-up issues (a native pump; a `page.net` capability), which the lead files before this stage starts and names in the brief.

| Storage | Type | Written by | Holds |
|---|---|---|---|
| `SOCKET_CTRL` | `Int32Array(16)` | both, by word | `[request, state, closeCode, bufferedAmount, urlLength, generation, lastError, ...reserved]` |
| `SOCKET_URL` | `u8[1024]` | the game | the URL, UTF-8, via `nish/host/text` |
| `SOCKET_OUT` | `u8[8 + 256 KiB]` | game pushes, page shifts | records `u32 length, bytes` |
| `SOCKET_IN` | `u8[8 + 1 MiB]` | page pushes, game shifts | the same records |

- **States:** `SOCKET_IDLE` 0, `SOCKET_CONNECTING` 1, `SOCKET_OPEN` 2, `SOCKET_CLOSING` 3, `SOCKET_CLOSED` 4. `closeCode` holds the code the browser reported; for a close of the page's own it holds the page's code (1009 for overflow, 1006 for a failed connect, 1003 for a text message, 1002 for a corrupt ring).
- **Requests:** the game sets `request` to `CONNECT` or `CLOSE`; the page acts on it before the next step and clears it. `generation` goes up with every connect, so a message from an old connection never lands after a reconnect.
- **URL resolution:** a relative URL (`/ws`) resolves against `location`, `http:`→`ws:` and `https:`→`wss:`; `ws:` and `wss:` pass as given; anything else closes with 1006 and an error state. The page bounds `urlLength` by `SOCKET_URL`'s length before it decodes.
- **Binary only:** `binaryType` is `"arraybuffer"`; a text message closes with 1003.
- **Size limits:** a message longer than its ring's capacity can never fit. `socketSend` answers `false` with `socketLastError()` set to `SOCKET_TOO_LONG`; the page closes an inbound one with 1009.
- **The ring sizes' cost** goes into WP50 §12's table: storage is linked only into a program that imports the module.
- **Native targets:** the run-time refusal of decision 1.

## WP102 S2 — a byte-record ring over module storage, both halves

**Owns:** `std/host/ring.ts`, `runtime/page.mjs`, `runtime/page.d.ts`, `std/README.md`, `tests/link/std_host_ring/**`, `tests/link/std_host_byte_ring/**` (new), `tests/std-panics.json`, `tests/link/**/expected.caps.json` and `tests/link/**/expected.panics` (only lines that pin `std/host/ring.ts`), `docs/security/wasm-host.md`, `docs/wp59-wasm-arena-memory.md`, `docs/wp89-gfx.md` (its two `runtime/page.mjs:LINE` pins), `docs/guide/using-nish/interop.md` (its `nish/host/ring` section)

Add to [`std/host/ring.ts`](../../std/host/ring.ts), after the `i32` ring, and sharing its protocol (`docs/wp50-wasm-host.md` §11):

- bytes 0–3 are the head and bytes 4–7 the tail, little-endian;
- each is a byte count kept modulo twice the capacity (the length less 8);
- a record is `u32 length, bytes`, wrapping at the end of the slots.

```ts
export const byteRingPush = (ring: u8[], src: readonly u8[], at: i32, n: i32): boolean
export const byteRingPeekLength = (ring: u8[]): i32                  // next record's length, or -1 when empty
export const byteRingShift = (ring: u8[], dst: u8[], at: i32): i32   // bytes copied, -1 empty, -2 dst too short, -3 corrupt
export const byteRingFree = (ring: u8[]): i32
```

- **Never out of bounds, whatever the other side wrote.** Counts are reduced before use. A record length past what is waiting reads as a corrupt ring: the reader empties the ring and answers the corrupt code, on which the socket half closes with 1002. That is the same guarantee `nish/host/ring` gives for its `i32` slots.
- **Every index is proved or guarded** so `--deny-panics` callers can use it (CLAUDE.md, "std/ line moves and panic proofs are pinned"); no wrap is cast (`scripts/wrap-casts.mjs`).
- **Bulk copies.** A record's bytes move in at most two block copies, on both halves. In Nish that is `tryCopyBytes` from [`std/bytes.ts`](../../std/bytes.ts) (never `copyBytes`, which panics on a bad range) or a guarded loop the prover discharges, whichever measures faster; the PR body gives the figures. A new import moves every `std/host/ring.ts:LINE` pin, which this stage owns and regenerates.
- **The page half** is `byteRingOver(memory, field)` in [`runtime/page.mjs`](../../runtime/page.mjs) and [`runtime/page.d.ts`](../../runtime/page.d.ts): the same arithmetic over a `Uint8Array` made once and rebuilt when memory growth replaces its buffer, as `ringOver` does, reading its header bytewise.
- **Moves in the same PR:** the `docs/security/wasm-host.md` scope and WH-2 rows that pin `std/host/ring.ts` and `runtime/page.mjs` lines, `docs/wp59-wasm-arena-memory.md`'s and `docs/wp89-gfx.md`'s pins (regenerated if `byteRingOver` moves them), the guide's `nish/host/ring` section in `docs/guide/using-nish/interop.md`, `std/README.md`'s `host/ring` row, `docs/reference`, `docs/site/break/`, `demos/manifest.json` and the checked goldens.

**Tests**, in `tests/run.js` sections that `node tests/run.js byte-ring` selects, mirroring the existing `nish/host/ring` and `ringOver` checks: push and shift across the wrap; an exact fit, then full; zero-length records; `dst` too short (the record stays queued); counts and a record length written out of protocol; a Nish producer with a JavaScript consumer, and the reverse. Each guard's check is run once with the guard removed, to see it fail.

## WP102 S3 — nish/host/socket and its page half

**Owns:** `std/host/socket.ts`, `std/host/socket.wasm32.ts`, `runtime/page-socket.mjs`, `runtime/page-socket.d.ts`, `runtime/page-game.mjs`, `runtime/page-game.d.ts`, `runtime/page-gfx.mjs`, `runtime/page-gfx.d.ts`, `examples/break-web/build.mjs`, `examples/gfx/demos/build.mjs`, `examples/game-starter/build.mjs`, `src/std-modules.ts`, `scripts/gen-reference.mjs` (only if `--check` needs it), `scalar.config.json`, `std/README.md`, `tests/std-panics.json`, `tests/run.js` (the `game-page` section's file lists, beside its appended sections), `tests/link/std_host_socket*/**` (new), `tests/host-socket/page/**` (new), `tests/game-page/**`, `tests/gfx/**`, `docs/guide/using-nish/standard-library.md`, `docs/security/host-socket.md` (new), `docs/security/README.md`, `docs/security/wasm-host.md`

**The module**, [`std/host/socket.wasm32.ts`](../../std/host/socket.wasm32.ts) and its native twin, each declaration with a doc comment, `@param` and `@returns` (`node scripts/gen-reference.mjs --check`):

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
| `socketSend(src, at, n)` | `false` when not `OPEN`, the ring has no room, or the message can never fit (`socketLastError()` is then `SOCKET_TOO_LONG`) |
| `socketReceive(dst, at)` | the length, `SOCKET_EMPTY` (-1), or `SOCKET_SHORT` (-2) when `dst` is too short (the message stays queued) |
| `socketState()`, `socketCloseCode()`, `socketBufferedAmount()`, `socketLastError()` | the control words |
| `socketClose(code)` | requests a close; 1000 or 3000–4999, as the browser allows |

Messages sent before `OPEN` are refused rather than buffered, so a game never sends into a connection it hasn't seen open. `host/socket` goes into `src/std-modules.ts`'s list between `host/ring` and `host/text`, into `std/README.md`, and into the guide's module table and a short section in `docs/guide/using-nish/standard-library.md` beside `nish/host/game`'s.

**The page half**, `runtime/page-socket.mjs` and its `.d.ts`:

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

- `page-game.mjs` and `page-gfx.mjs` call `attachSocket` when the layout has `SOCKET_CTRL` and call `close()` when the game stops or the page aborts it. `GameOptions.socket` and `GfxOptions.socket` pass `SocketOptions` through. `page-game` calls `beforeStep` and `afterStep` around each `step` its loop makes; `page-gfx` calls them once around each frame, whether the game exports `step`, `update` or both. A game without `SOCKET_CTRL` runs the loop it runs today.
- `afterStep` copies `ws.bufferedAmount` into its control word, so a game can throttle itself.
- The page reads every control word the game wrote as untrusted: `request` outside its known values is ignored, `urlLength` is bounded by `SOCKET_URL`, a close code outside 1000 and 3000–4999 is replaced by 1000.
- The three example `build.mjs` lists and the `game-page` section's type-check and `shipped` lists gain `page-socket.mjs` and its `.d.ts`; `docs/site/break/` and `demos/` are regenerated.

**Native targets** (decision 1a): the two files keep identical exports (NL3063), and a `tests/link` case compiles a socket game natively and checks `socketConnect` answers `false` with `SOCKET_UNSUPPORTED`. A second case builds for wasm32 with every capability denied, as `tests/link/std_host_ring` does (decision 5).

**The security record**, `docs/security/host-socket.md` with its row in [`docs/security/README.md`](../../docs/security/README.md), in this PR (CLAUDE.md, "Attacker-facing code"). Everything in `SOCKET_IN` is bytes from the network, and every control word is the game's. It covers the ring's bounds under any counts, the length check before every copy, the overflow bound and its 1009 close, the URL accepting only `ws:`, `wss:` and relative, the page's reading of control words, that no inbound byte is interpreted by the std module, and that capabilities do not govern a page socket (decision 5). Each bound and each "never" cites the check that fails without it; what only S4's real server can show is listed as open until S4.

**Tests** with a fake `WebSocket`, in sections `node tests/run.js host-socket` selects: connect, open, message, close and error; order kept across the overflow queue; the 1009 overflow close; the 1003 text-message close; the 1002 corrupt-ring close; an old connection's message dropped after a reconnect (generation); relative-URL resolution for `http:` and `https:` locations; a non-`ws` URL closing with 1006; and the wiring through `page-game` (in `tests/game-page`) and through `page-gfx` (a new `tests/gfx/start-socket.mjs`, a Node script over stand-ins like `tests/gfx/start-required.mjs`, launched from `tests/gfx/checks/`).

This stage changes `src/` and adds `std/` modules, so it also runs `node tests/run.js std-panics` (a new module with a counted site moves `tests/std-panics.json`), `node tests/run.js performance`, `WASI_SYSROOT=/usr node tests/run.js wasi` (its `--profile wasi` links are a known local failure) and nish-cmp with and without `--no-sidecars` before it pushes.

## WP102 S4 — end-to-end, size, speed and the scope checks

**Owns:** `tests/host-socket/e2e/**` (new), `scripts/security-scope.mjs`, `scripts/ci-scope.mjs`, `tests/run.js` (the `ci-scope` lists naming `runtime/page-gfx.mjs`, beside its appended sections), `docs/security/host-socket.md`, `docs/security/README.md`, `docs/wp102-host-socket.md`, `docs/wp50-wasm-host.md`

- **End to end:** a Nish echo server of its own under `tests/host-socket/e2e/`, on `nish/net/http1-server` and `nish/net/websocket`, and a socket module loaded by `page-game` and by `page-gfx` against it over a real `WebSocket`. The check (`node tests/run.js host-socket-e2e`) asserts round trips, the close code a server close gives, a reconnect, and the 1003 close on a text message.
- **Size:** a wasm32 program that doesn't import the module is unchanged in bytes (WP50 §12): a `tests/run.js` check builds one and asserts its layout has no `SOCKET_` entry and its memory holds none of the socket's storage, the PR body records the SHA-256 of `examples/wasm-arena`'s module built at the commit before S2 and at head, and WP50 §12's table gains the socket's storage row.
- **Speed:** a committed script under `tests/host-socket/e2e/` pushes messages through both rings and prints messages and MiB a second for 64-byte and 16 KiB messages. Its figures go into `docs/wp102-host-socket.md` with the command, the commit and the noise band over interleaved runs.
- **Scope checks:** widen [`scripts/security-scope.mjs`](../../scripts/security-scope.mjs)'s surface to `std/host/socket*.ts` and `runtime/page-socket.mjs`, shown to fail with the record's scope row removed; add `runtime/page-socket.mjs` wherever [`scripts/ci-scope.mjs`](../../scripts/ci-scope.mjs) and its `ci-scope` test name `runtime/page-gfx.mjs`.
- **The record** gains the rows only a real server shows, each citing its e2e check.

## WP102 S5 — the example and the guide

**Owns:** `examples/game-net-chat/**` (new), `tests/smoke/**`, `docs/guide/using-nish/browser-games.md`, `docs/guide/using-nish/gfx-games.md`

- **`examples/game-net-chat`:** a `nish/page/game` module showing every connected player's cursor and a chat line, and a Nish server that relays messages. The server waits for connections, so it carries `// smoke: skip` with its reason; its real run is a `tests/run.js` section (`node tests/run.js game-net-chat`) that builds both, starts the server and has two page clients see each other's messages. It is the shape the MMO client copies.
- **Guide:** a "Talking to a server" section in [`docs/guide/using-nish/browser-games.md`](../../docs/guide/using-nish/browser-games.md) (states, the step-boundary timing, binary only, overflow and close codes, the example) and a pointer from [`gfx-games.md`](../../docs/guide/using-nish/gfx-games.md). The reference pages come from the doc comments. The commit subject is the changelog line (CLAUDE.md, "Commit messages are the changelog").

## Out of scope

- Several connections per module (decision 4).
- A native pump (decision 1) and a `page.net` capability (decision 5): follow-up issues.
- Text messages (decision 3).
- A public `nish/page/socket` package export.
- WebTransport and WebRTC data channels; this is WebSocket only.
- Compression extensions (`permessage-deflate`) beyond what the browser negotiates by itself.
- Any change to `nish/net/websocket`.

## Verification

Each stage, before pushing, its own `verification` line and:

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

CI's shards answer for the full suite. Each check is read by its exit status, never a piped tail.
