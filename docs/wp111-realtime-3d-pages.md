# WP111: fast 3D pages and real-time servers

**Status: the design, with the server rows measured ([section 8](#8-the-server-set-up-that-s14-chose)) and no page row yet.** This note fixes what the
later stages build to: the budgets, the names of the storage they add, and what
each module answers in a native build. The facts about the code were checked
against `main` at `ba5197cb`. Measurements go in
[`bench/realtime/README.md`](../bench/realtime/README.md#recorded-runs) as
stages land.

This note is the design for the plan in
[#3788](https://github.com/amritk/nish/issues/3788). Read
[wp89-gfx.md](wp89-gfx.md) first for how `nish/gfx` draws, and
[wp102-host-socket.md](wp102-host-socket.md) for how a `std` module reaches the
network from a page. This package adds to both designs and replaces neither.

## 1. The problem

A real-time 3D page draws a shadowed, antialiased scene, reads a locked mouse or
the gyro of a phone, and exchanges datagrams with its server. A Nish program can
do little of that today:

| Need | Today | Stage |
| --- | --- | --- |
| Meshes | `nish/gfx/pass` has no vertex or index buffer, no culling, and 32 floats of uniform a draw | S3 |
| Depth | One format and one compare, always with a colour target | S4 |
| Shadows and antialiasing | No depth texture a shader can sample, and no sample count | S5 |
| A cheap frame | A frame with passes also draws a sprite pass into a scene texture and copies it to the window | S5, S6, S15 |
| Mouse look and gyro | `nish/gfx/input` has absolute positions, and keys by character | S9 |
| Distance in sound | `nish/gfx/audio` has volume and pan, for 16 voices | S10 |
| Datagrams from a page | `nish/host/socket` is one WebSocket | S11 |
| A request before connecting | Nothing a page's module can call | S12 |
| Text and menus over the scene | `std/ui` has no painter yet. WP92 is building two, and neither will draw into a `nish/gfx` frame: its GPU one draws on a `nish/gpu` device of its own | S17, after WP92's S14 ([#2436](https://github.com/amritk/nish/issues/2436)) |

The server side exists: [`examples/relay`](../examples/relay/README.md) already
serves WebTransport. Nothing shows that it is set up as fast as it could be, so
S14 and S16 race the choices.

## 2. The budgets

The budgets are for a four-core x86 cloud machine at about 2.3 GHz.
`node bench/realtime/run.mjs` times each one that has code to run. How a row is
timed and which stage fills it are in
[`bench/realtime/README.md`](../bench/realtime/README.md#the-rows).

| Row | Budget | Why this number, or where it will come from |
| --- | --- | --- |
| Tick lateness at 64 Hz, p99 | 1 ms | A tick is 15.6 ms, so a client sees a late one as jitter of at most a fifteenth of a tick |
| Datagram in to answer out, p50 and p99 | 1300 µs, 3900 µs | S14's baseline with 128 clients, rounded up. S16 has to lower it |
| Clients a core holds | 368 | S14's baseline. S16 has to raise it |
| Server memory, 16 clients | 12 MB | `examples/relay` measured about 181 KB a QUIC connection, so the connections are about 2.9 MB of it |
| Server memory, each further 16 | 4 MB | The same 2.9 MB, and about 1 MB for what the program keeps for 16 clients |
| Building a frame's draw data | 40 µs | Culling a few hundred boxes and writing their instances, on one thread |
| Loop-thread time a frame | p50 0.23 ms, p99 1.2 ms | A 144 Hz frame is 6.9 ms, and the page needs most of it for everything else it does |
| Encoding a frame | set from S5's commit | S6 has to lower it |
| Input to draw, p50 and p99 | set from S10's commit | S7 may not raise it |
| Frame interval under page work, p99 | set from S10's commit | S7 has to lower it |
| Garbage a frame | 64 B | S6 removes what the runtime's own code makes in a frame; this leaves room for what the engine does |
| GPU time a frame | none, only recorded | It depends on the GPU, which the result names |
| First-paint download | 100 kB | Bytes as served, gzipped. `page-gfx.mjs` and its imports are 45,879 of them at `ba5197cb`, which leaves about 54 kB for the program. The same files are 28,246 with their comments stripped, so 17,633 bytes of it explain the code; a build that strips them would win those back |
| Time to first frame | set from S5's commit | S6 has to lower it |

Three rules go with the table:

- **A budget is a floor, not a finish.** A stage goes on while a candidate it
  names still moves a row by more than the noise band.
- **A measured row may not get worse** by more than the band in a later change.
- **A missed budget is recorded with its cause.** It is never averaged away, and
  neither the scene nor the echo server is made smaller to meet it.

Where two designs both work, both are timed on the same rows and the faster one
ships, with its cost written down. The simpler one wins only when the two are
inside the band.

## 3. How the pieces fit

- **3D goes on `nish/gfx`, not `std/gpu`.** A page calls the program once a
  frame, so GPU objects have to outlive a call. The handles of `std/gpu` are
  closed by `using`, and module storage refuses to keep them.
  `nish/gfx/pass` has a shape that works: ids made in `App.setup`, a frame
  recorded into fixed tables, and a runner that replays them.
- **Meshes are their own module.** `nish/gfx/mesh` records into the pass tables,
  so there is one kind of pass, target and shader. On wasm32 its buffers are
  linked only when a program imports it. The native runner has to import it, and
  there the buffers are zero pages that nothing touches until a mesh is drawn.
- **The network is module storage and a page half,** as in
  [wp102 §2](wp102-host-socket.md#2-the-shape-storage-rings-pumped-at-the-step-boundary).
  A program declares no import, and a page whose program does not use the module
  loads none of its code.
- **Nothing in a frame allocates or panics.** A bad argument answers `false` or
  -1, or marks the frame not ready.
- **WebGPU only** ([#3795](https://github.com/amritk/nish/issues/3795)). A
  browser without it gets the message `nish/page/gfx` shows today.
- **Text and menus are `std/ui`'s**
  ([#3801](https://github.com/amritk/nish/issues/3801)). There is no bridge to
  the page's own HTML.

## 4. The storage keys

The page finds a feature by looking up a storage name in the module's `layout`.
A clash does not fail to compile: when two modules export one name, `layout`
gives the bare name to the one that comes first in module order, and keys the
others by their symbols. `layout.SOCKET_CTRL` can then answer another module's
storage, and the page reads and writes memory that is not the socket's. The
names are therefore chosen here, before any stage uses one.

Storage takes a key whether or not its module exports it, and a program's own
top-level arrays take keys too. A program that names an array of its own
`SOCKET_CTRL` clashes in the same way.

### Keys in use

These are the 37 names of exported module storage in `std/`. A twin exports the
same names as the file it stands in for, so each is listed once.

| Module | Keys |
| --- | --- |
| `nish/gfx/clock` | `GFX_APP` |
| `nish/gfx/sprite` | `GFX_INSTANCES`, `GFX_RUNS`, `GFX_FRAME` |
| `nish/gfx/texture` | `GFX_TEXELS`, `GFX_TEXTURES` |
| `nish/gfx/input` | `GFX_INPUT`, `GFX_INPUT_STATE`, `GFX_PAD_RUMBLE` |
| `nish/gfx/pass` | `GFX_PASS_STATE`, `GFX_PASS_TARGETS`, `GFX_PASS_SHADERS`, `GFX_PASS_COMPUTES`, `GFX_PASS_STORAGES`, `GFX_PASS_SHADER_BYTES`, `GFX_PASS_SHADER_ERRORS`, `GFX_PASS_COMPUTE_ERRORS`, `GFX_PASS_COMMANDS`, `GFX_PASS_UNIFORMS`, `GFX_PASS_WRITES` |
| `nish/gfx/framebuffer` | `GFX_FRAMEBUFFER`, `GFX_FRAMEBUFFER_WINDOW`, `GFX_FRAMEBUFFER_RESIZE`, `GFX_FRAMEBUFFER_LENT` |
| `nish/gfx/audio` | `GFX_SOUND_POOL`, `GFX_SOUND_TABLE`, `GFX_VOICE_TABLE`, `GFX_AUDIO` |
| `nish/host/socket` | `SOCKET_CTRL`, `SOCKET_URL`, `SOCKET_OUT`, `SOCKET_IN` |
| `nish/host/game` | `GAME_FRAME`, `GAME_INFO`, `GAME_INPUT`, `GAME_SOUNDS`, `GAME_SAMPLES` |

Another 18 names are private to their module. A key exists for each all the same,
and `page-gfx.mjs` reads two of them (`GFX_PASS_PENDING` and `GFX_PASS_BINDS`), so
a new key may not repeat one:

| Module | Private storage |
| --- | --- |
| `nish/gfx` | `GFX_CPU`, `GFX_FRAME_TIME`, `GFX_STOP`, `GFX_STATUS`, `GFX_ADAPTER`, `GFX_ADAPTER_LENGTH`, `GFX_SEEN`, `GFX_PASS_GROUP_KEYS` |
| `nish/gfx/sprite` | `GFX_STAGE`, `GFX_STAGE_TEXTURES` |
| `nish/gfx/input` | `GFX_PAD_RAW`, `GFX_UNRELEASED`, `GFX_NATIVE_MOUSE`, `GFX_NATIVE_TOUCH` |
| `nish/gfx/pass` | `GFX_PASS_PENDING`, `GFX_PASS_BINDS` |
| `nish/compress/gzip` | `GZIP_INTO_WORK`, `GZIP_INTO_CRC` |

This prints all 55 from the source, and `LAST` of `std/ui/node`, which has no
key: its slots hold references, and the page is given no view of those.

```bash
grep -rhoE '^(export )?const [A-Z][A-Z0-9_]*(: [^=]+)? = new [A-Za-z0-9]*Array\b' std --include=*.ts |
  sed -E 's/^(export )?const ([A-Z0-9_]+).*/\2/' | sort -u
```

### Keys this package adds

None of these is a key in the tables above, and none is the name of any
declaration in `std/` today. "Plan" marks a name the plan gives. The others are
named here, because the plan describes the storage without naming it.

| Key | Module, stage | Holds | Named by |
| --- | --- | --- | --- |
| `GFX_SPRITES_USED` | `nish/gfx/sprite`, S15 | One word, set by the first `SpriteBatch`, that tells the page to load the sprite file | here |
| `GFX_MESH_INSTANCES` | `nish/gfx/mesh`, S3 | 65,536 floats the program fills in place, uploaded with one write | plan |
| `GFX_MESH_POOL` | `nish/gfx/mesh`, S3 | 256 KiB of vertices and 16-bit indices | here |
| `GFX_MESH_TABLE` | `nish/gfx/mesh`, S3 | Where each mesh sits in the pool | here |
| `GFX_PASS_FRAME_UNIFORMS` | `nish/gfx/pass`, S3 | The 256 floats every draw of a frame shares, at binding 7 | here |
| `GFX_POINTER_LOCK` | `nish/gfx/input`, S9 | One word: whether the program asks for the pointer lock | here |
| `DATAGRAM_CTRL` | `nish/host/datagram`, S11 | Request, state, close code, largest datagram, and the counts dropped each way | plan |
| `DATAGRAM_URL` | `nish/host/datagram`, S11 | The `https:` URL, in UTF-8 | plan |
| `DATAGRAM_CERT` | `nish/host/datagram`, S11 | An optional 32-byte SHA-256 certificate hash, and whether it is set | plan |
| `DATAGRAM_OUT` | `nish/host/datagram`, S11 | A 16 KiB byte ring | plan |
| `DATAGRAM_IN` | `nish/host/datagram`, S11 | A 64 KiB byte ring | plan |
| `FETCH_CTRL` | `nish/host/fetch`, S12 | Request, state, status, error and lengths | here |
| `FETCH_URL` | `nish/host/fetch`, S12 | The URL, in UTF-8 | here |
| `FETCH_TYPE` | `nish/host/fetch`, S12 | The content type of a `POST` | here |
| `FETCH_SEND` | `nish/host/fetch`, S12 | The body of a `POST` | here |
| `FETCH_BODY` | `nish/host/fetch`, S12 | The answer, up to 64 KiB | plan |
| `GFX_PASS_TEXELS` | `nish/gfx/pass`, S17 | The texture a program writes, for the glyph atlas | here |

A stage that finds it needs another key adds a row here in the same PR, after
running the command above. It may drop a key this note named and did not need.

`std/net` has names that read like these without clashing: QUIC's own datagram
constants all start with `QUIC_` (`QUIC_CONN_DATAGRAM_MAX`, `QUIC_DATAGRAM_OK`
and others), and one constant starts with `FETCH_` (`FETCH_POOL_SLOTS`). They are
not storage, so the page never sees them, and a program can import both.

Existing keys also grow:

| Key | Change | Stage |
| --- | --- | --- |
| `GFX_PASS_SHADERS` | 32 shaders where there are 16, and each row gains the options of `GfxShaderDesc` | S3, S4 |
| `GFX_PASS_TARGETS` | Each row gains the options of `GfxTargetDesc` | S4, S5 |
| `GFX_APP` | `windowSamples`, `windowDepth` and `windowSrgb`. All 16 slots are taken, so it gets longer | S5 |
| `GFX_VOICE_TABLE` | 24 voices of 10 words where there are 16 of 8: 1,920 bytes, from 1,024 | S10 |
| `GFX_AUDIO` | The master volume | S10 |

`GFX_INPUT` keeps its size and its record layout. S9 adds the record types
`GFX_EVENT_MOTION`, `GFX_EVENT_PHYSICAL_KEY`, `GFX_EVENT_LOCK` and
`GFX_EVENT_ORIENTATION`, and `gfxReadInput` already drops a type it does not know.

## 5. What each module answers natively

A `.wasm32.ts` twin and its native file export the same names with the same
signatures (NL3063), so a program compiles for both. What a call does in a
native build is fixed here:

| Module | On a page | In a native build |
| --- | --- | --- |
| `nish/gfx/mesh` (S3) | The page replays indexed, instanced draws | The same picture: the runner replays the same tables |
| `nish/gfx/pass`, depth and bias (S4) | `depth32float`, six compares, depth-only passes | The same |
| `nish/gfx/pass`, shadows and `GFX_TARGET_WINDOW` (S5) | A sampled depth target, and an antialiased pass on the canvas | The same, on the SDL window |
| `gfxStatic` (S6, if it wins its race) | The draw is kept in a render bundle | Compiles and does nothing |
| `nish/gfx/input`, motion, keys and lock (S9) | Pointer Lock, and `KeyboardEvent.code` for `GFX_KEY_*` | SDL's relative mouse mode, and its scancodes |
| `nish/gfx/input`, orientation (S9) | Raw angles, when the page passes `orientation: true` | No records: there is no gyro |
| `nish/gfx/audio` (S10) | One gain, filter and panner a voice, and a soft limit on the sum | The same controls, over SDL streams with a callback on the sum |
| `startGfxWorker` (S7, if it wins its race) | A page function that runs the module in a worker | None: it belongs to the page runtime, not to a module |
| `nish/host/datagram` (S11) | WebTransport datagrams | `datagramConnect` answers `false`, with `DATAGRAM_UNSUPPORTED` as the reason |
| `nish/host/fetch` (S12) | One bounded `GET` or `POST` at a time | Answers `FETCH_UNSUPPORTED`; a native program uses `nish/net/fetch` |
| `std/ui/paint-pass` (S17) | The panel, drawn in a last pass on the window | The same |

The two network modules refuse rather than fail to compile for the reason
WP102 gave for the socket: a program shared between a page and a native build
can ask, read the answer, and choose another way to connect.

## 6. The page files

A page downloads the ones it uses before its first frame, so
[`scripts/page-sizes.mjs`](../scripts/page-sizes.mjs) holds a ceiling for each
file, at its size when the ceiling was set plus 3 percent. The ceiling is on the
file with its comments stripped, then gzipped, so that explaining a line never
uses it up. A visitor downloads the comments too, because the builds here copy
these files as they are. The last column is that download, which the first-paint
budget in [section 2](#2-the-budgets) is on. All are gzipped bytes at `ba5197cb`:

| File | Stripped | With what it always imports | Ceiling | As served, with imports |
| --- | --- | --- | --- | --- |
| `page.mjs` | 1,530 | 1,530 | 1,575 | 3,194 |
| `page-frame.mjs` | 5,323 | 5,323 | 5,482 | 8,796 |
| `page-game.mjs` | 5,727 | 14,857 | 5,898 | 24,192 |
| `page-gfx.mjs` | 24,439 | 28,246 | 25,172 | 45,879 |
| `page-gpu.mjs` | 5,896 | 7,426 | 6,072 | 11,913 |
| `page-socket.mjs` | 2,277 | 3,807 | 2,345 | 7,310 |

`node tests/run.js page-sizes` fails when a file passes its ceiling, when a page
file has no ceiling, and when one loads a script that has none. A change that needs more raises the ceiling in the
same PR and gives the new size.

New page code goes in a file of its own, imported only when the module's
`layout` or the browser calls for it:

| File | Loaded when | Stage |
| --- | --- | --- |
| `page-gfx-sprite.mjs` | The program uses sprites | S15 |
| `page-gfx-audio.mjs` | The program has sound | S15 |
| `page-gfx-advice.mjs` | The browser has no WebGPU | S15 |
| `page-parts.mjs` | Always: the table of optional parts, with the socket first | S15 |
| `page-gfx-worker.mjs` | Drawing runs in a worker, if S7 wins its race | S7 |
| `page-datagram.mjs` | The layout has `DATAGRAM_CTRL` | S11 |
| `page-fetch.mjs` | The layout has `FETCH_CTRL` | S12 |

## 7. Out of scope

- An application. The scene and the echo server under `bench/realtime/` are what
  the pieces are measured on.
- Two threads on one module's memory. S7 keeps each module on one thread.
- WebGL 2, and a bridge to the page's HTML.
- `async` on wasm32
  ([#1966](https://github.com/amritk/nish/issues/1966)), WebTransport streams,
  and a native pump for datagrams or for the socket
  ([#3103](https://github.com/amritk/nish/issues/3103)).
- Checks in Safari. Where a browser lacks WebTransport or the pointer lock, the
  state a program reads says so.

## 8. The server set-up that S14 chose

**Clients straight to the server, every group on a core in one pinned process,
built with `--profile speed`.** S16 starts from this set-up.

The rig is `bench/realtime/server`: an echo that takes one datagram from each
client and sends each about 1 kB, 64 times a second, over WebTransport with its
encryption, in groups of 16. The server has one core, the load generator the
others. Each candidate changes one thing from the chosen set-up. The figures are
the medians of the run in
[`bench/realtime/README.md`](../bench/realtime/README.md#recorded-runs), five
rounds of A and A′, with the A to A′ band in brackets. The latencies and
the lateness are with 128 clients.

| | Chosen | Through a relay | A process a group | x86-64-v3 | Profile-guided |
| --- | --- | --- | --- | --- | --- |
| Tick lateness p99, ms | 0.2335 (0.037) | 0.111 (0) | 2.128 (0.06) | 0.233 (0.019) | 0.2325 (0.071) |
| In to answer out p50, µs | 1299 (26) | not visible | 154 (14) | 1295 (195) | 1235 (79) |
| In to answer out p99, µs | 3861 (217) | not visible | 442.5 (68) | 3502 (265) | 3609 (138) |
| Out to answer in p50, µs | 1253 (15) | 1526 (142) | 178.5 (9) | 1243 (180) | 1187 (75) |
| Out to answer in p99, µs | 3797 (248) | 4930 (658) | 1786 (61) | 3511 (324) | 3554 (198) |
| Clients a core holds | 368 (0) | 440 (48) | 32 (0) | 336 (0) | 408 (16) |
| Memory, 16 clients, MB | 7.398 | 13.35 | 7.387 | 7.105 | 7.369 |
| Memory, each further 16, MB | 3.076 | 3.058 | 7.39 | 3.069 | 3.078 |

**The path: straight, for latency and memory. The relay did not lose every row.**
It adds 273 µs to the median round trip and 1133 µs to the p99, both past the
bands, and with 16 clients it takes 13.35 MB, over the 12 MB budget, because it is
a second process. It also held more clients, 440 against 368, though the two
ranges overlap (352 to 544, and 304 to 432). The two run out in different ways.
At 320 to 512 clients, five runs of 3 seconds at each size, the straight echo
failed only by starting its ticks late: its p99 round trip, which leaves lateness
out, never passed 14.4 ms, and two of its runs at 512 gave up before
they could be timed. The relay does the encryption outside the echo, so the
echo's ticks start within about 4 ms while the relay's queue takes the delay, and
its p99 round trip reached 105 ms. The relay's lateness is therefore of a
process that does no encryption, and is no reason to choose it.

**The layout: one process.** A process a group holds 32 clients to one process's
368, misses the lateness budget, and adds 7.39 MB a group where the budget is
4 MB. It answers sooner, 154 µs against 1299 µs, because each process sends its
own group's answers without waiting for another's; what the other processes cost
it shows as lateness instead. Sharing a process gives up isolation: a crash ends
every group on that core.

**The build: `speed`, because the others are inside the noise.** In that run the
profile-guided echo held more clients and v3 fewer, but an earlier run of the
same rig, with a looser test of what a core holds, had profile-guided behind by 16
clients, so the five rounds do not settle it. A longer race did: 16 rounds of
6 seconds at 128 clients, with the `speed` build in it twice, the order rotated
each round.

| Build | Out to answer in p50, µs (range) | p99, µs (range) | Lower than `speed` in the same round, p50 / p99 |
| --- | --- | --- | --- |
| `--profile speed` | 1238.5 (1117 to 1571) | 3655 (2818 to 5068) | |
| `--profile speed` again | 1313 (994 to 1490) | 3668.5 (2842 to 5841) | 10 / 6 of 16 |
| `--cpu x86-64-v3` | 1201.5 (963 to 1487) | 3524 (2475 to 4828) | 13 / 8 of 16 |
| `--pgo-use` | 1221 (954 to 1328) | 3652.5 (2612 to 4511) | 11 / 9 of 16 |

At the median the two copies of `speed` are 74.5 µs apart, v3 is 37 µs lower and
profile-guided 17.5 µs, so both are inside the band. At the p99, v3 is 131 µs
lower where the copies are 13.5 µs apart, but it was lower in only half the
rounds, so that is not a gain either. The simplest build stays.

**What this does not show.** One four-core cloud machine ran everything over
loopback, and it drifts by more than some of the bands: the chosen set-up's median
answer time was 1136 µs in the earlier run and 1299 µs in this one. A network
card, or more load than three cores can make, needs a second machine.
