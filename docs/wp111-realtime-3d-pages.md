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
| Datagram in to answer out, p50 and p99 | 900 µs, 2700 µs | S14's baseline with 128 clients, rounded up. S16 has to lower it |
| Datagram out to answer in, p50 and p99 | none, only recorded | The client's side of the same answer. It races the paths, because the server cannot see what a relay adds |
| Clients a core holds | 48 | S14's baseline. S16 has to raise it |
| Server memory, 16 clients | 12 MB | `examples/relay` measured about 181 KB a QUIC connection, so the connections are about 2.9 MB of it |
| Server memory, each further 16 | 4 MB | The same 2.9 MB, and about 1 MB for what the program keeps for 16 clients |
| Building a frame's draw data | 40 µs | Culling a few hundred boxes and writing their instances, on one thread |
| Loop-thread time a frame | p50 0.23 ms, p99 1.2 ms | A 144 Hz frame is 6.9 ms, and the page needs most of it for everything else it does |
| Encoding a frame | set from S5's commit | S6 has to lower it |
| Input to draw, p50 and p99 | 14 ms, 38 ms | S9's baseline at 640x360 with software drawing, rounded up past its noise band. S7 may not raise it |
| Frame interval under page work, p99 | 44 ms | S9's baseline, taken the same way. S7 has to lower it |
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

Another 23 names are private to their module. A key exists for each all the same,
and `page-gfx.mjs` reads two of them (`GFX_PASS_PENDING` and `GFX_PASS_BINDS`), so
a new key may not repeat one:

| Module | Private storage |
| --- | --- |
| `nish/gfx` | `GFX_CPU`, `GFX_FRAME_TIME`, `GFX_STOP`, `GFX_STATUS`, `GFX_ADAPTER`, `GFX_ADAPTER_LENGTH`, `GFX_SEEN`, `GFX_PASS_GROUP_KEYS` |
| `nish/gfx/sprite` | `GFX_STAGE`, `GFX_STAGE_TEXTURES` |
| `nish/gfx/input` | `GFX_PAD_RAW`, `GFX_UNRELEASED`, `GFX_NATIVE_MOUSE`, `GFX_NATIVE_TOUCH` |
| `nish/gfx/pass` | `GFX_PASS_PENDING`, `GFX_PASS_BINDS` |
| `nish/gfx/skin` | `GFX_SKIN_SKELETONS`, `GFX_SKIN_PARENTS`, `GFX_SKIN_INVERSES`, `GFX_SKIN_MATRIX`, `GFX_SKIN_ROWS` |
| `nish/compress/gzip` | `GZIP_INTO_WORK`, `GZIP_INTO_CRC` |

This prints 101 names from the source: the 60 above, the 26 more under
[Keys this package adds](#keys-this-package-adds), fourteen that are in no table
here (`GFX_BLOOM`, `GFX_EVENT_AT`, `GFX_NATIVE_LOCK`, `GFX_NATIVE_MOTION`,
`GFX_STREAM`, `GFX_STREAM_RING`, `GFX_WINDOW_VIEW`, `LISTS`, `REASONS`,
`SAVE_NAME`, `SAVE_NAME_LENGTH`, `SAVE_TOKEN`, `SAVE_TOKEN_DRAWN` and `VIEWS`),
and `LAST` of `std/ui/node`, which has no key: its slots hold references, and the
page is given no view of those.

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
| `GFX_MESH_TABLE` | `nish/gfx/mesh`, S3 | Each of 1,024 meshes' floats, indices and largest index, and whether it can be drawn: 0 until all of it was sent, then 1, or 2 for a mesh of `gfxMeshMoving`; 4 ints a mesh | here |
| `GFX_MESH_ATTRIBUTES` | `nish/gfx/mesh`, S3 | 2,048 ints: each shader's vertex attributes | here |
| `GFX_MESH_FRAME` | `nish/gfx/mesh`, S3 | The 256 floats every draw of a frame shares, at binding 7 | here |
| `GFX_SKIN_JOINTS` | `nish/gfx/skin`, WP114 S3 | 12,288 floats: the three rows of each of the 1,024 joints a frame can pose, at binding 15, uploaded up to the last one posed | plan |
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
| `DEVICE_CTRL` | `nish/host/device`, WP115 S5 | Vibration and share requests, the share's state and two lengths | here |
| `DEVICE_TITLE` | `nish/host/device`, WP115 S5 | The title to share, in UTF-8 | here |
| `DEVICE_TEXT` | `nish/host/device`, WP115 S5 | The text to share, in UTF-8 | here |
| `SAVE_CTRL` | `nish/host/save`, WP114 S5 | Request, state, length and whether the program opened it | here |
| `SAVE_TEXT` | `nish/host/save`, WP114 S5 | The last text saved, in UTF-8 | here |
| `GFX_IMAGE_TABLE` | `nish/gfx/image`, WP113 S1 | Each image's width, height, layers and format, 4 ints an image. S17 writes its glyph atlas through this module, in place of a storage of its own | here |
| `GFX_PICTURES`, `GFX_PICTURE_PATHS` | `nish/gfx/picture`, WP113 S8 | The picture files a program loads, 8 ints a load, and the bytes of their paths | here |
| `GFX_SAFE_EDGES` | `nish/gfx/input`, WP115 S4 | Four words: the canvas pixels the phone covers at each edge, left, top, right and bottom | here |

A mesh's vertices and indices are under none of these keys: `gfxMesh` sends both
to the GPU before it returns (WP114 S1).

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

`GFX_INPUT` kept its size and its record layout through this package. WP115 S3
then added a word to each record, the time its event happened, so a record is 8
words and the ring 2,048 where they were 7 and 1,792; `GFX_INPUT_STATE` went
from 125 words to 145 and `GFX_APP` from 19 slots to 20. S9 adds the record types
`GFX_EVENT_MOTION`, `GFX_EVENT_PHYSICAL_KEY`, `GFX_EVENT_LOCK` and
`GFX_EVENT_ORIENTATION`, and `gfxReadInput` already drops a type it does not know.
WP115 S4 took `GFX_APP` from 20 slots to 22, for `keepAwake` and `landscape`.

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

S11 adds a file, measured when it landed:

| File | Stripped | With what it always imports | Ceiling | As served, with imports |
| --- | --- | --- | --- | --- |
| `page-datagram.mjs` | 2,768 | 4,298 | 2,851 | 8,301 |

S12 adds one, and an entry in `page-parts.mjs`:

| File | Stripped | With what it always imports | Ceiling | As served, with imports |
| --- | --- | --- | --- | --- |
| `page-fetch.mjs` | 2,002 | 2,002 | 2,062 | 3,269 |
| `page-parts.mjs` | 704 | 704 | 725 | 1,588 |

`node tests/run.js page-sizes` fails when a file passes its ceiling, when a page
file has no ceiling, and when one loads a script that has none. A change that needs more raises the ceiling in the
same PR and gives the new size.

New page code goes in a file of its own, imported only when the module's
`layout` or the browser calls for it:

| File | Loaded when | Stage |
| --- | --- | --- |
| `page-gfx-sprite.mjs` | The program uses sprites | S15 |
| `page-gfx-audio.mjs` | The program has sound | S15 |
| `page-gfx-input.mjs` | The layout has `GFX_POINTER_LOCK` | S9 |
| `page-gfx-mesh.mjs` | The layout has `GFX_MESH_INSTANCES` | S3 |
| `page-gfx-image.mjs` | The layout has `GFX_IMAGE_TABLE` | WP113 S1 |
| `page-gfx-picture.mjs` | The layout has `GFX_PICTURES` | WP113 S8 |
| `page-gfx-screen.mjs` | The game sets `keepAwake` or `fullscreen`, or the layout has `GFX_SAFE_EDGES` | WP115 S4 |
| `page-gfx-advice.mjs` | The browser has no WebGPU | S15 |
| `page-gfx-help.mjs` | A page over `nish/gfx` or `nish/page/game` asks for it, once the browser has no WebGPU. It imports `page-gfx-advice.mjs` | After S15 |
| `page-parts.mjs` | Always: the table of optional parts, with the socket first | S15 |
| `page-gfx-worker.mjs` | Drawing runs in a worker, if S7 wins its race | S7 |
| `page-datagram.mjs` | The layout has `DATAGRAM_CTRL` | S11 |
| `page-fetch.mjs` | The layout has `FETCH_CTRL` | S12 |
| `page-save.mjs` | The layout has `SAVE_CTRL` | WP114 S5 |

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

**Clients straight to the server, a process for each group of 16, all pinned to
one core, built with `--profile speed`.** S16 starts from this set-up. It misses
the 1 ms lateness budget at 128 clients, and so does every other set-up without a
relay.

The rig is `bench/realtime/server`: an echo that takes one datagram from each
client and sends each about 1 kB, 64 times a second, over WebTransport with its
encryption, in groups of 16. The server has one core, the load generator the
others. The first column is the plainest set-up, straight to one process built
with `speed`, and each other column changes one thing from it. The figures are
the medians of the run in
[`bench/realtime/README.md`](../bench/realtime/README.md#recorded-runs), five
rounds of A and A′, on an Intel(R) Xeon(R) Processor @ 2.30GHz with 4 cores,
with the A to A′ band in brackets. The latencies and the lateness are with 128
clients. Every delay counts from when a tick was due, once for each group.

| | One process | A process a group (chosen) | Through a relay | x86-64-v3 | Profile-guided |
| --- | --- | --- | --- | --- | --- |
| Tick lateness p99, ms | 3.386 (0.153) | 2.353 (0.347) | 0.8005 (0.094) | 3.9 (0.545) | 3.324 (0.105) |
| In to answer out p50, µs | 1510 (149) | 812 (143) | not visible | 1529 (118) | 1420 (44) |
| In to answer out p99, µs | 3820 (183) | 2680 (313) | not visible | 4439 (544) | 3772 (96) |
| Out to answer in p50, µs | 1468 (163) | 915 (168) | 1655 (30) | 1471 (143) | 1370 (60) |
| Out to answer in p99, µs | 3857 (226) | 3005 (483) | 5515 (58) | 4456 (620) | 3762 (61) |
| Clients a core holds | 48 (0) | 48 (0) | 232 (32) | 48 (0) | 48 (0) |
| Memory, 16 clients, MB | 5.967 (0.008) | 5.969 (0.020) | 11.74 (0.004) | 5.672 (0) | 5.947 (0.016) |
| Memory, each further 16, MB | 3.081 (0.013) | 3.481 (0.006) | 3.078 (0.024) | 3.084 (0.002) | 3.083 (0.006) |

A band is the gap between two medians, not the spread: a small one can hide a
wide range. The searches for one process answered from 0 to 48 clients on side A
and from 32 to 64 on side A′. A size fails when two runs of 3 seconds both fail,
so the 0 is a search in which one group of 16 failed twice. Read this row over
five rounds, never one.

**The missed budget.** All 128 clients are due an answer at the same moment, and
one core cannot encrypt and send 128 answers in 1 ms. The groups at the back
start late: 3.386 ms at the p99 in one process, and 2.353 ms with a process a
group. The same limit stops a search at 48 clients, three groups. The echo behind
a relay, which encrypts nothing, is the only one inside the budget. S16 has to
bring the lateness under 1 ms.

**The layout: a process a group, because it is faster on every delay.** At 128
clients it takes 1.033 ms off the p99 lateness, 698 µs off the median time from
input to answer and 1140 µs off its p99, and 553 µs and 852 µs off the round
trip. Each gain is past the bands of both. The ranges of the two layouts do not
overlap at either median. Those of the lateness and of both p99s do, so the gain at the tail is
less certain than the one at the middle. The clients a core holds do not separate
the two. Its cost is memory: each further group adds 3.481 MB against 3.081 MB,
0.4 MB more, with the pages of the program file, which the processes share,
counted once. It also isolates: a crash ends one group, not every group on the
core.

**The path: straight, for latency and memory.** A relay adds 187 µs to the median
round trip and 1658 µs to the p99, both past the bands, though the ranges
overlap. With 16 clients it takes 11.74 MB against 5.967 MB, because it is
a second process. Its lower lateness and its 232 clients do not show a faster
server. Lateness is read at the echo, and behind a relay the echo encrypts
nothing: the relay does that work on the same core, where only the round trip
sees it. So its search stops when the p99 round trip passes a tick or the plain
echo is late, and the others stop when an encrypting echo is late. A server that
needs clients more than latency has a reason to race the relay again.

**The build: `speed`, because no other build is shown to be faster.**
Profile-guided is 90 µs lower at the median from input to answer and 98 µs lower
on the round trip, inside the chosen build's bands of 149 µs and 163 µs, and its
p99s are 48 µs and 95 µs lower, inside them too. It is ahead on every delay, so a
gain too small for this machine to show is possible. x86-64-v3 is 19 µs and 3 µs
slower at the medians, and its p99s are 619 µs and 599 µs slower; it saves 0.3 MB
with 16 clients. The simplest
build stays until something beats it.

**What this does not show.** The path and the build were raced on one process,
not on the layout that won, so S16 should not take them as settled for it. One
four-core cloud machine ran everything over loopback. A network card, or more
load than three cores can make, needs a second machine.

## 9. How the server sends, receives and wakes (S16)

**`Http3Server.flush` hands the kernel up to eight messages a call, from every
connection it has work for, each with its ECN mark. The receive and the wake-up
stay as they were.** The batch takes about a tenth off the median time from input to
answer. It does not bring the p99 lateness at 128 clients under 1 ms, and nothing
in the races shows a core holding more clients.

Every race is one change to the set-up section 8 chose: a process a group, on the
rig described there. The server is a session's answer a tick for 128, 64 and 48
clients, and the rounds alternate between the candidates and two copies of the server as
it was, A and A′. The figures, with every candidate, spread and band, are in
[`bench/realtime/README.md`](../bench/realtime/README.md#the-server-races-s16).
This table is races 4 and 5 there, 11 rounds each, medians in microseconds. The
first figure is the middle of A and A′, with the gap between them in brackets.

| | Before, race 4 | Batch of 8 | Before, race 5 | Batch of 8 |
| --- | --- | --- | --- | --- |
| Lateness p50, 128 clients | 882 (140) | 757 | 828 (20) | 754 |
| Lateness p50, 64 clients | 360 (4) | 323 | 318 (3) | 289 |
| Lateness p50, 48 clients | 238 (3) | 217 | 221 (3) | 204 |
| In to answer out p50, 128 clients | 1087 (173) | 936 | 1013 (14) | 935 |
| In to answer out p50, 64 clients | 562 (10) | 491 | 495 (2) | 445 |
| In to answer out p50, 48 clients | 419 (16) | 380 | 395 (5) | 352 |
| Out to answer in p50, 128 clients | 1163 (160) | 1048 | 1086 (7) | 1037 |
| Out to answer in p50, 64 clients | 595 (8) | 568 | 553 (6) | 533 |
| Out to answer in p50, 48 clients | 453 (20) | 443 | 434 (3) | 434 |

**The send: one batch, because it is faster at the middle and slower nowhere.**
From input to answer the batch is 8% to 14% faster at the median. That is past the
band in both races at 48 and 64 clients, and in race 5 at 128. In race 4 at 128, A
and A′ were too far apart to tell. The round trip is 4% to 10% faster at 64 and
128, though race 4 at 128 is inside its band, and level at 48. One round can differ from the next by more than any of these
gains, so read them as medians over many rounds. The p99s do not separate: in
four of the six comparisons the batch's p99 lateness is lower than both copies',
and in two it is between them, but the ranges are wider than the gaps.

**Eight a call, not 64.** The first form sent up to 64 messages a call, the most
the runtime hands over at once. It was as fast from input to answer, but its
median round trip at 48 clients was 5% to 11% slower than the server as it was, in each of
three races. A group is 16 clients. With all of them in one call, the first
client's packet waits while the other fifteen are encrypted. With eight a call it
waits for seven, and the loss is gone.

**The mark comes with it.** `udpSendBatch` could not mark a message, and
HTTP/3 needs ECT(0) on each one to hear about a full queue before it loses
packets. So the first race was run without the mark, and the call then took one,
`ecns`, a mark a message, before the races above. The mark cost nothing the rig can show.
On macOS and Windows a call that asks for a mark or a segment size sends nothing
and says so, and the server then sends one message at a time, as it did.

**The receive: the GRO call stays.** `udpRecvBatch` makes under half as many
receive calls. At 128 clients its median lateness and its median from input to
answer were 6% lower than the server as it was, and at 64 they were level or
slightly worse, so it has no gain that holds at both sizes. GRO already returns a
client's packets in one call when there are several, and a tick server gets one
small packet from each client. The batch form also returns no ECN mark, and
adding one needs more than that to pay for it.

**The wake: `pollWait`, rounded down.** The echo sleeps in whole milliseconds and
spends what is left of the last one polling. Rounding up, with no polling, starts
a tick 300 µs later at the median, because the wait ends up to a millisecond
late. `pollWaitUs`, a prototype over `epoll_pwait2` that sleeps to the microsecond,
was level with the polling at 128 clients. At 64 its ticks started 36 to 41 µs
later and its answers left 12 to 34 µs later, about what a kernel that lets a
sleep run 50 µs over would cost. So no builtin is added. A
process with nothing else to do pays up to 6% of a core for the polling. A core
that must be shared between many idle processes has a reason to race
`pollWaitUs` again.

**The buffers: a setting, not a new default.** Every size is already a field of
`QuicServerConfig`. The echo starts from the relay's sizes, which already allow
only 16 KB of stream data. Lowering the rest to one session and its three control
streams, 1,200-byte datagrams and 4 KB of data saves 1% to 2% of the memory,
and no latency. A connection still costs about 215 KB. Nearly all of
it is fixed in `std/net/quic.ts`: the packet-number spaces, the
records that loss recovery keeps, the queues of eight datagrams each way
and the 16 KB window of the handshake. Making it smaller means making those
settings too, which these races give no reason to do: no row here is limited by
memory.


**Requests: no slower.** Every HTTP/3 server gets the batch, so
`node bench/h3-latency.mjs --baseline 14084446 --no-nginx --runs 7 --duration 4`
timed it against the server as it was, with a second copy of the new one for the
noise. Seven rounds, medians, on the same Intel(R) Xeon(R) Processor @ 2.30GHz:

| | New | Its copy | Before |
| --- | --- | --- | --- |
| One connection, p50 | 54 µs | 57 µs | 55 µs |
| 96 connections, p50 | 1.04 ms | 0.90 ms | 0.93 ms |
| 96 connections, requests a second | 50.7k | 55.4k | 49.4k |
| 96 connections, 10 streams each, p50 | 4.25 ms | 3.97 ms | 3.92 ms |
| 96 connections, 10 streams each, requests a second | 140.5k | 149.8k | 136.6k |

The two copies differ by 5% to 16% on these rows, and the server before is within
4% of one copy or the other on each. The bench shows neither a loss nor a gain.

**What is left: half of it is the kernel.** `perf record -e cpu-clock` at 1,999
samples a second, over ten seconds of the batch of 8, one run a size. The shares are
of the time the server's processes were running:

| | 64 clients | 128 clients |
| --- | --- | --- |
| The server's own code | 47% | 51% |
| Sending (`sendmmsg` and `sendmsg`) | 32% | 32% |
| Waiting (`epoll_wait`, the last millisecond's polling with it) | 9% | 7% |
| Receiving (`recvmsg`) | 3% | 3% |
| Entering and leaving the kernel, and the rest | 9% | 7% |

On loopback a send also does the receiver's half of the work, so 32% is more than
a real network card would show. In the server's own code no one function has more
than 5% of the time: the largest are reading a packet's frames, opening and
sealing it, the session's queue, and the echo itself. So there is no single place
left to fix. `sendmsg` is still there because a batch of one message goes as a
plain send: that is a client's acknowledgement answered between ticks.

System calls are more than the fifth of the time that the plan set for racing
`io_uring` for UDP. That race is a stage of its own and was not run here.

**What this does not show.** The 1 ms budget for p99 lateness is still missed at every size
here. The clients a core holds (`clients-a-core`) was not measured for any
candidate, the smaller buffers included. That it did not move is read from the
"Held" count of the races: at 48 clients, five rounds in eleven met both limits
for the batch, against four or five for the copies of the server before it.
Section 8 left open whether its path and build, chosen on one process, hold
for a process a group. These races took that set-up as given and did not run
it again. Everything ran on one virtual machine over loopback, so the gain on a
real network, and what the mark does when a queue on the way is full, are not
measured.

## 10. S6's budgets

The budget table in section 2 says "set from S5's commit" for two rows. S6 set
them from its own first readings, rounded up to the next 5: 305 µs for encoding a
frame and 615 ms for the time to first frame. The readings, and the race against
S5's commit, are in
[`bench/realtime/README.md`](../bench/realtime/README.md#wp111-s6-the-stage-against-s5).

WP114 S6 adds a second scene, the size of a real game's, with a budget for its
loop-thread time, its garbage and its start. Two of them are missed, and
[its entry](../bench/realtime/README.md#wp114-s6-a-scene-the-size-of-a-real-games)
gives the cause of each.

## 11. The worker layout did not ship (S7)

S7 raced a page layout that runs the game in a worker. It lowered the p99 frame
interval under page work, but the page downloaded 148.7 kB before its first
frame against a budget of 100 kB, so by the stage's rule it was removed. There is
no `startGfxWorker` (section 5) and no `page-gfx-worker.mjs` (section 6), and the
two latency budgets in section 2 stand as S9 set them: what that table says S7
must or may not do to them no longer applies. The figures, and what
would reopen it, are in
[`bench/realtime/README.md`](../bench/realtime/README.md#wp111-s7-the-worker-layout-was-not-shipped).
