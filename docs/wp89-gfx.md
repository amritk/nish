# WP89: GPU graphics — `std/gpu`, `std/gfx` and the `runtime/gfx/` shim

**Status:** open; this note is the plan, written in S1. Nothing here is built
yet. The work is the parent issue
[#2281](https://github.com/amritk/nish/issues/2281) under the
[Roadmap issue](https://github.com/amritk/nish/issues/1849); where this note
and [LANGUAGE.md](LANGUAGE.md) disagree, LANGUAGE.md wins.

A Nish program draws with the GPU through one source that builds two ways:
natively, through a small C shim (`runtime/gfx/`) over SDL3 for the window and
input and wgpu-native for WebGPU; and in the browser, through a page module
(`nish/page/gpu`, then `nish/page/gfx`) over the browser's own WebGPU. `std/gpu`
is the WebGPU layer both targets share; `std/gfx` is the game layer on top
(the app loop, sprites, a framebuffer, the scale controller).

S1 settles six questions, each below with the citation or the measurement
that answers it: the shim's ABI (§2), the surface (§3), the frame model (§4),
the web transport (§5), the auto-scaling controller (§6) and the budgets S9
pins (§7). §1 pins the toolchain; §8 and §9 are the capability, security and
licensing consequences.

## 1. Pins

Every artifact below was downloaded on 2026-11-25 and hashed with
`sha256sum`; S3's `scripts/fetch-gfx.sh` refuses a download whose hash is not
the one here.

### wgpu-native v29.0.1.1

The newest tag, commit `6aed50955d934ac36049ba8d002034841633ae02`
(2026-06-22), building the `wgpu` crates at 29.0.1. Assets are under
`https://github.com/gfx-rs/wgpu-native/releases/download/v29.0.1.1/`:

| Asset | Used by | sha256 |
| --- | --- | --- |
| `wgpu-linux-x86_64-release.zip` | Linux x86-64 (CI) | `95a4d90c071005a98d03eab348beaa6b07e16eb00d1dcdb9f8348f75eb97ec5a` |
| `wgpu-linux-aarch64-release.zip` | Linux arm64 | `015fcdf1dbae82e614a783cc38017e5399ae0927a889fe9b69c9b664bc61b47a` |
| `wgpu-macos-x86_64-release.zip` | macOS x86-64 | `8e2f7378548ddd0e2cf21e7d864dda46e953f0af724855a33778b85ead206d41` |
| `wgpu-macos-aarch64-release.zip` | macOS arm64 | `a5797a37b1adf720bcd5dcffb291edbbd5b7b14be0a3874c28e6393a655a7a3e` |
| `wgpu-windows-x86_64-gnu-release.zip` | Windows (S10, on WP79) | `d471e3614733c1d4ddd61bfd19868356477d0d37bf531bf8c6cb64a7f579bd2a` |

Each zip holds `include/webgpu/webgpu.h`, `include/webgpu/wgpu.h` (the
native extensions), `lib/libwgpu_native.a` beside the shared library, and
`wgpu-native-meta/`. The shim links the static archive, so a built program
needs no `libwgpu_native.so` beside it.

**The webgpu.h it ships** is
[webgpu-native/webgpu-headers](https://github.com/webgpu-native/webgpu-headers)
at commit `673658bc2bd70ec39fc55ebe6bb0173cf6d0a603` (2026-05-07, "Add
missing setImmediates method (#588)"): the tag's `ffi/webgpu-headers`
submodule points there, and the header in the Linux x86-64 zip is
byte-identical to that commit's `webgpu.h`, sha256
`a483031c3fed05ea5dd1c74082a71676c46c5b2b820ccca10da515c033efc997`
(259,569 bytes). `wgpu.h` is
`7bd23656d394f620a804b1f174444ea17082b6d330a2fca0c0e6b1121ec4b284`
(55,926 bytes). Line numbers this note cites, `webgpu.h:N` and `wgpu.h:N`,
are in those two files.

### SDL 3.4.20

Tag `release-3.4.20`, commit `f00dc919ca35b9756316e86c4777392de442f9b2`
(2026-11-03), the newest 3.4.x. Assets are under
`https://github.com/libsdl-org/SDL/releases/download/release-3.4.20/`:

| Asset | Used by | sha256 |
| --- | --- | --- |
| `SDL3-3.4.20.tar.gz` | Linux and Windows (source) | `f3bb06f55bed9557227a700af2ea62e49497ebdf58037732a731a5fb3ef8581f` |
| `SDL3-3.4.20.tar.gz.sig` | its signature | `776200b5c71f8c0168c0e89d8fb78103623dc15e284e9daf0a0eceb4e43d5533` |
| `SDL3-3.4.20.dmg` | macOS (framework) | `36b7e4cefcf7d55d227b3df5e686f8f33ab34193173a976445d1b57c80009e44` |

SDL publishes no Linux binary, so `fetch-gfx.sh` builds the tarball with
SDL's own CMake (`cmake` and `ninja` are on the ubuntu runners) into
`build/gfx/`, as a static library with the video drivers Linux needs
(Wayland, X11) and the offscreen one the tests use. A user with a distro
SDL 3.4 points `NISH_GFX_PREFIX` at it instead.

Windows (S10) takes the same tarball, built on Linux with mingw-w64
(`CMAKE_SYSTEM_NAME=Windows` and `x86_64-w64-mingw32-gcc`, `g++` and
`windres`) into `build/gfx/windows-x86_64/`. SDL's
`SDL3-devel-3.4.20-mingw.tar.gz`, which S1 pinned for this, ships only
`SDL3.dll` and its import library, and a nish program links its libraries
statically, so the pin is gone.

### What `std/gpu` hides of webgpu.h

The two targets meet at `std/gpu`. These are the places the pinned
webgpu.h and the browser's WebGPU differ, and what `std/gpu` gives a program
instead:

| webgpu.h (native) | Browser WebGPU | `std/gpu` |
| --- | --- | --- |
| Strings are `WGPUStringView` structs passed by value (`webgpu.h:193`, `WGPU_STRLEN` at 152) | JS strings | a Nish `string`; the shim builds the view in C |
| Every request ends in a callback chosen by a `WGPUCallbackMode` (`webgpu.h:462`–`478`) and answers a `WGPUFuture` (`webgpu.h:2233`) | a `Promise` | a call that returns the handle (native: blocks in C, §2.2; browser: awaited before `init`, §5) |
| `wgpuInstanceWaitAny` (`webgpu.h:6423`) is `unimplemented!()` in wgpu-native (`src/unimplemented.rs:227`), and timed waits are reported unsupported (`src/lib.rs:653`–`680`) | `await` | not used at all |
| `wgpuDevicePoll` (`wgpu.h:1489`) drives the device | the event loop drives it | called by the shim at map and present, never by Nish |
| Uncaptured errors and device loss go to callbacks in the device descriptor (`webgpu.h:4589`, `4598`); wgpu-native's defaults `panic!` (`src/lib.rs:413`–`441`) | `uncapturederror` event, `device.lost` promise | a queue the program drains (§2.3) |
| A surface is made from a chained `WGPUSurfaceSource*` struct (`webgpu.h:3201`, `3227`, `3327`) | `canvas.getContext("webgpu")` | made by `runApp` from the window or the canvas |
| Present modes `Fifo`, `FifoRelaxed`, `Immediate`, `Mailbox` (`webgpu.h:803`–`819`) | none (the browser composites) | the `vsync` option, ignored in the browser |
| `wgpuSurfaceGetCurrentTexture` answers a status, `SuccessOptimal` through `Error` (`webgpu.h:975`–`995`) | `getCurrentTexture()` throws or answers | `beginFrame` answers a texture or "skip this frame" |
| Timestamp queries are `WGPUFeatureName_TimestampQuery` (`webgpu.h:650`), and inside passes a native feature (`wgpu.h:525`, `545`) | the `"timestamp-query"` feature, pass `timestampWrites` only | the pass-boundary form only (§6) |
| Buffer reads map through `wgpuBufferMapAsync` (`webgpu.h:6119`) plus a poll | `mapAsync` promise | the offscreen readback only, native and test-side |

## 2. The shim's ABI

`std/gpu/sys.ts` (S4) is generated by `nish c-import` from
`runtime/gfx/nish-gfx.h`, so the header uses only what
[c-import binds](guide/using-nish/c-import.md#what-is-not-bound): scalars,
opaque handles, and structs through a pointer. It has no union, no struct by
value, no callback (a function pointer, which c-import does not bind, and
which Nish could not pass anyway: a reference to a declared C function is
refused, NL2728, `reject_fnref_ffi`, [LANGUAGE.md](LANGUAGE.md#function-references)),
and nothing variadic. Every exported name starts `nishgfx_`, which is how
`scripts/build.sh` decides to link the shim, the rule it already has for
SQLite's adapter (a declared `nishsqlite_*` or `sqlite3_*` name in the IR;
`callsSqlite` in `src/driver/run-cache.ts`).

`nish-gfx.h` does not include webgpu.h. c-import skips a function from an
included header unless `allow` names it, and binds a struct from one as a
`CPtr` rather than a class
([c-import](guide/using-nish/c-import.md#what-is-not-bound)), so the shim
declares its own opaque types, `typedef struct NishGfxDevice NishGfxDevice;`
and one per WebGPU object, and each binds as its own handle class. The header
ships with `nish-gfx.overrides.json`: `"allow": ["nishgfx_*"]`, and
`"buffer"` on each data and message pointer, naming the `size_t` length
straight after it so the binding keeps the plain `(data: u8[], len: u64)`
form ([c-import, the overrides file](guide/using-nish/c-import.md#overrides-what-the-header-cannot-say)).
c-import takes a `"buffer"` override only on a `void *` or `char *`
(`src/tools/c-import/c-import.ts:2705`), so every byte buffer in the header is declared
`void *`, or `const void *` for one C only reads (which binds as a
`readonly u8[]`), never `uint8_t *`.

webgpu.h itself breaks every one of those rules: `wgpuAdapterRequestDevice`
(`webgpu.h:6020`) takes its callback info by value and answers a
`WGPUFuture` by value, descriptors chain through `WGPUChainedStruct`
(`webgpu.h:1511`), and labels are `WGPUStringView` values. So Nish never
calls webgpu.h; it calls the shim, and the shim calls webgpu.h.

### 2.1 Descriptors

A descriptor Nish fills in is a flat C struct of scalars the shim reads
through a pointer and translates into the webgpu.h descriptor, filling the
string views, chains and defaults itself:

```c
typedef struct NishGfxBufferDesc {
  uint64_t size;
  uint32_t usage;            /* WGPUBufferUsage bits */
  uint32_t mapped_at_creation;
} NishGfxBufferDesc;

NishGfxBuffer *nishgfx_buffer_create(NishGfxDevice *device,
                                     const NishGfxBufferDesc *desc,
                                     const char *label);
```

A descriptor that holds a list (a pipeline's vertex attributes, a bind
group's entries, a pass's colour attachments) is built by calls rather than
handed as an array of structs: `nishgfx_pipeline_desc_new`, one
`nishgfx_pipeline_desc_attribute(desc, format, offset, location)` per
attribute, then `nishgfx_pipeline_create(device, desc)`, which frees the
builder. Creation is rare (§5), so the extra calls cost nothing a frame sees.
WGSL source and labels cross as NUL-terminated strings
([wp27](wp27-ffi.md), S3); data for `nishgfx_queue_write` crosses as a `u8[]`
borrowed for the call, the one buffer type that crosses to C today, which S2
widens to `f32[]`, `u16[]`, `u32[]` and `i32[]`.

The per-frame calls take scalars and handles only:
`nishgfx_pass_begin(encoder, view, load, r, g, b, a)`,
`nishgfx_pass_set_pipeline(pass, pipeline)`,
`nishgfx_pass_set_bind_group(pass, index, group)`,
`nishgfx_pass_set_vertex_buffer(pass, slot, buffer, offset, size)`,
`nishgfx_pass_draw(pass, vertices, instances, first_vertex, first_instance)`,
`nishgfx_pass_end(pass)`. None allocates on the Nish side.

### 2.2 Adapter and device requests block in C

The brief allowed `wgpuInstanceWaitAny` or a poll loop. It is the poll loop:
in the pinned wgpu-native, `wgpuInstanceWaitAny` is `unimplemented!()`
(`src/unimplemented.rs:227`), so calling it aborts the process, and asking
`wgpuCreateInstance` for timed waits panics ("Unsupported timed WaitAny
features specified", `src/lib.rs:653`–`680`); the shim asks for neither.

`nishgfx_adapter_request(instance, surface, power)` calls
`wgpuInstanceRequestAdapter` (`webgpu.h:6417`) with
`WGPUCallbackMode_AllowProcessEvents` (`webgpu.h:468`) and a C callback that
writes the status and the adapter into a struct on the shim's own stack.
wgpu-native runs that callback before `wgpuInstanceRequestAdapter` returns
(`src/lib.rs`, `wgpuInstanceRequestAdapter`, near line 2849: the request,
then the callback, then the return); the shim does not rely on that alone
and calls `wgpuInstanceProcessEvents` (`webgpu.h:6416`) in a bounded loop
until the struct says done, answering a null handle and queueing an error if
it never does. `nishgfx_device_request` is the same over
`wgpuAdapterRequestDevice` (`webgpu.h:6020`; `src/lib.rs:824`). No callback
reaches Nish, and Nish sees a handle or null.

### 2.3 Errors are queued in C and drained by Nish

wgpu-native's default uncaptured-error and device-lost handlers `panic!`
(`src/lib.rs:413`–`441`, "Handling wgpu uncaptured errors as fatal by
default"), which would end a Nish program from inside Rust. So
`nishgfx_device_request` always installs both callbacks in the device
descriptor (`webgpu.h:4589`, `4598`). The uncaptured-error callback may fire
at any time and on wgpu's own thread, like `AllowSpontaneous`
(`webgpu.h:478`), so each callback only copies the kind and up to 255 bytes
of the message into a fixed 16-entry ring held in the shim's per-device
struct (allocated with the device, so two devices never share one), under
that struct's mutex, and counts what did not fit. Nish drains it:

```c
/* Answers 0 when the queue is empty, else the kind
 * (1 validation, 2 out of memory, 3 internal, 4 device lost),
 * and copies the message, NUL-terminated, into msg. */
int32_t nishgfx_error_next(NishGfxDevice *device, void *msg, size_t cap);
uint32_t nishgfx_errors_dropped(NishGfxDevice *device);
```

`std/gpu` calls it once per frame inside `endFrame` and answers a
`Result` for a device loss, so a lost device is a value the game handles.
That covers what wgpu-native reports through these two callbacks; it does not
cover wgpu-native's own fatal paths, which stay fatal: a poll error inside
`wgpuInstanceProcessEvents` goes to `handle_error_fatal` (`src/lib.rs`, near
line 2836), and an entry point given a handle it cannot use `expect`s.
`docs/security/gfx.md` (S3) records them as open findings.

## 3. The surface

`runApp` makes the window with SDL3 and hands the shim its native handle;
the shim chains the matching source onto a `WGPUSurfaceDescriptor`:

| Platform | From SDL3 | Into |
| --- | --- | --- |
| macOS | `SDL_WINDOW_METAL`, `SDL_Metal_CreateView`, `SDL_Metal_GetLayer` (`SDL_metal.h:75`, `103`) | `WGPUSurfaceSourceMetalLayer` (`webgpu.h:3201`) |
| Linux, Wayland | `SDL_PROP_WINDOW_WAYLAND_DISPLAY_POINTER`, `..._SURFACE_POINTER` (`SDL_video.h:1653`, `1654`) | `WGPUSurfaceSourceWaylandSurface` (`webgpu.h:3227`) |
| Linux, X11 | `SDL_PROP_WINDOW_X11_DISPLAY_POINTER`, `..._X11_WINDOW_NUMBER` (`SDL_video.h:1662`, `1664`) | `WGPUSurfaceSourceXlibWindow` (`webgpu.h:3327`) |
| Windows (S10) | `SDL_PROP_WINDOW_WIN32_HWND_POINTER`, `SDL_PROP_WINDOW_WIN32_INSTANCE_POINTER` | `WGPUSurfaceSourceWindowsHWND` |

The shim reads the video driver SDL chose (`SDL_GetCurrentVideoDriver`) and
takes the Wayland row or the X11 row from it. `wgpuSurfaceConfigure`
(`webgpu.h:6654`) picks the present mode from the `vsync` option: with
`vsync` on (the default) `Fifo`, which every surface offers; with it off, `Mailbox` when the
surface's capabilities list it, else `Immediate` when they list that, else
`Fifo`. `nishgfx_surface_present_mode` reports the mode it configured, and
`runApp` stores it in `App.presentMode` (`GFX_PRESENT_FIFO` 1,
`GFX_PRESENT_IMMEDIATE` 3, `GFX_PRESENT_MAILBOX` 4; 0 offscreen); the wasm32
twin leaves it 0, as the browser picks its own. S9's window checks open a
window under Xvfb on lavapipe with `vsync` on and off and read it. A frame takes `wgpuSurfaceGetCurrentTexture`
(`webgpu.h:6680`): on `SuccessOptimal` or `SuccessSuboptimal` it draws and
presents (`wgpuSurfacePresent`, `webgpu.h:6688`); on `Timeout` or `Outdated`
it reconfigures at the window's new size and skips the frame; on `Lost` it
makes the surface again; on `Error` it queues an error (§2.3).

**Offscreen.** An app whose `offscreen` field is set
(`app.offscreen = offscreen(width, height, frames)`), and every test,
make no window and initialise no SDL video at all: the shim renders
into an `RGBA8Unorm` texture of that size, copies it to a buffer whose rows
are padded to WebGPU's 256-byte `bytesPerRow` multiple, maps it
(`wgpuBufferMapAsync`, `webgpu.h:6119`, completed by `wgpuDevicePoll` with
`wait` true, `wgpu.h:1489`) and copies the unpadded rows into the program's
`u8[]`. That is what S3's CI job runs on lavapipe, and what a test compares
with a checked-in image.

## 4. The frame model

A game is three hooks and its settings. The same source builds for both
targets with no edit:

```typescript
import { App, runApp } from "nish/gfx";

export const step = (): void => { /* one fixed step: physics, input */ };
export const update = (dt: f64): void => { /* once a frame, dt in seconds */ };
export const draw = (alpha: f64): void => { /* once a frame */ };

export const start = (): i32 => {
  const app = new App(draw);
  app.step = step;
  app.update = update;
  app.stepsPerSecond = 60;
  return runApp(app);
};

export const main = (): number => start();
```

`start` is the entry both targets share: natively `main` calls it, and
`runApp` runs the loop until the window closes and answers the exit code (77,
`GFX_EXIT_NO_ADAPTER`, when no GPU adapter answers); in the browser a wasm32
module's loader does not export `main`, so the page calls `start` itself.

**Natively** the hooks are function references
([LANGUAGE.md](LANGUAGE.md#function-references), WP51 S1/S2), held in the
fields of the `App` class and called from a loop written in Nish in
`std/gfx/app.ts`. Their limits are the language's: each hook names a
top-level function that is not generic (NL2725), not `async` (NL2727), not
declared in C (NL2728), takes no rest parameter (NL2729), and an arrow
reads the code around it only where it can carry a copy of what it reads, as
a closure (NL2731 at module level, in a generic function or a method of a
generic class, and for an `async` arrow); an
optional hook is a field typed `Hook | null`, which a class field may be but
module storage may not (NL2686, `reject_fnref_storage_nullable`); a module
constant may not hold a reference at all. An arrow bound to a local that captures
nothing is a reference since WP51 stage 3, lifted to a generated top-level
function (`fnref_arrow_local`); one that captures is a closure since WP93 S4,
carrying its captures inline (`closure_basic`), and is refused (NL2731) only at
module level, in a generic function or as an `async` arrow.
The module-constant rule, and the browser's need to
call them by export name, is why the hooks above are top-level `const`s.
The settings are an `App` built by its constructor and set field by field,
not an object literal, because a literal must set every field (optional
fields are refused) and a class with methods is not built from one
([LANGUAGE.md](LANGUAGE.md#interfaces-and-object-literals)); every field
but `draw` has a default. This supersedes the plan's S8 signature,
`runApp({ step?, update?, draw, stepsPerSecond, maxStepsPerFrame,
framesInFlight })`: S8 builds `App` and `runApp(app)` as written here.

The loop's clock and limits are the ones the browser page already uses
([browser-games.md](guide/using-nish/browser-games.md#120-and-240-hz-displays)):
`step` at a fixed rate, at most `maxStepsPerFrame` of them a frame (8 by
default, `runtime/page-frame.mjs:312`), a frame longer than a quarter of a
second counted as a quarter second (`LONGEST_FRAME_MS = 250`,
`runtime/page-frame.mjs:283`), then `update(dt)` once and `draw(alpha)`
once. The `update` hook is new work: the page's `runFixedStep`
(`runtime/page-frame.mjs:307`) has only a step and a render, so S8 adds the
per-frame call on both sides, in `std/gfx/app.ts` and
`runtime/page-gfx.mjs`.

**In the browser** the module is compiled for wasm32 and the page drives its
exports; no function reference crosses, because the page calls `step`,
`update` and `draw` by their export names. `nish/gfx` resolves on wasm32 to
its `.wasm32.ts` variant (the resolution rule is S6's; the variant, like all
of `std/gfx`, is S8's), whose `runApp` stores the scalar settings
(`stepsPerSecond`, `maxStepsPerFrame`, `framesInFlight`, the scale bounds)
in module storage, where the page reads them from the module's `layout`,
and returns. That is why the hooks must be exported: S8's
`nish/page/gfx` (`runtime/page-gfx.mjs`) refuses to start a module with no `draw` export.

**Drawing** is one instanced draw a texture. `SpriteBatch` (`std/gfx/sprite.ts`)
collects a frame's sprites; `end()` stable-sorts them by texture and writes
one 64-byte record a sprite (16 `f32`: world position, turn and texture;
its rectangle about its origin; its rectangle of the texture; its tint) into `GFX_INSTANCES`, with a run list of
`(texture, firstInstance, count)`. The runner owns one `perInstance()`
pipeline and an instance ring of `framesInFlight` parts, writes the frame's
part with one `queue_write`, and issues `drawFrom(6, count, 0, firstInstance)`
a run, so `firstInstance` is the run's offset in the part. `Camera2D` is a
uniform of 8 floats at binding 3 (position, zoom, rotation, the view's
size), not a transform applied to each record. `nish/page/gfx` reads the same
records from the module's memory and draws them with the same layout, one
`pass.draw(6, n, 0, first)` a run; `nish/gfx/framebuffer`'s pixels are a
record naming texture 256, a quad over the whole window, kept as the last
record of each part and drawn first, under the sprites.

`nish/page/game` is left as it is. A `nish/page/game` game exports
`init(seed)`, `step(nowMs)` and `draw(alpha, frameMs)`
([browser-games.md](guide/using-nish/browser-games.md#the-three-exports));
`nish/page/gfx` maps the same clock onto the new hooks:

| `nish/page/game` | `nish/page/gfx` |
| --- | --- |
| `init(seed)` once | `start()` once, after the adapter and device are awaited; a seed is the program's own (`nish/random`'s `Rng`) |
| `step(nowMs)` per fixed step | `step()`: the step's time is its count times the interval, so it is not passed |
| — | `update(dt)` once per frame, `dt` the clamped frame time in seconds |
| `draw(alpha, frameMs)` per frame | `draw(alpha)`; the frame time is `update`'s `dt` |

### Waiting for events

A game that only moves when its player does sets
`app.mode = GFX_RUN_WAIT_EVENTS` (from `nish/gfx/clock`) before it returns
from `start()`. The issue's spec named a `RunMode` enum; the API is that
number on `GfxApp.mode`, with `GFX_RUN_CONTINUOUS` the default: both runners
read the app's settings from `GFX_APP`'s numbered slots, and the mode is one
more slot (`GFX_APP_MODE`).

- **What wakes it.** Natively the runner sleeps in `nishgfx_events_wait`
  (`SDL_WaitEventTimeout` with no timeout) until an event arrives; the page
  queues no `requestAnimationFrame` callback at all until one does. A game
  asks for a frame of its own with `requestRedraw()`, which sets a word in
  `GFX_APP` the runner reads after the frame.
- **Coalescing.** Any number of asks (events, `requestRedraw()` calls)
  before a frame are one frame: three key presses in a wait draw one frame,
  not three. A `requestRedraw()` from `draw` asks for exactly one more frame,
  so a chain of them keeps the loop running and stopping the chain stops it.
- **The wake reset.** The first frame after a wait is a first frame:
  `FrameClock.wake` clears the clock's start and its accumulator, so the frame
  runs no `step` and counts no time. An hour's sleep is not an hour of steps
  to catch up, and a frame an event woke runs `update` and `draw` but no
  `step`. A waiting game reacts to its input in `update`; one that wants its
  fixed steps to run keeps the clock going with a `requestRedraw()` chain.

The checks, all in `tests/gfx/checks/game.js`: "gfx: nish/gfx/clock and
nish/page/gfx's clock agree that wait-events mode draws its first frame,
waits 3 turns, draws one frame for 3 asks with no step after an hour, then
waits", "gfx: nish/page/gfx's
createGfxLoop under GFX_RUN_WAIT_EVENTS queues no callback while nothing
asks: no idle frames", "... draws one frame for three asks", "... runs no
step on the frame after an hour's wait: no burst" and "... draws one more
frame for a requestRedraw from draw, then stops", and "gfx: runApp under
GFX_RUN_WAIT_EVENTS offscreen draws one frame, waits out the other 4 turns,
and runs no step" for the native runner.

## 5. The web transport

Two kinds of call cross from the wasm module to the page. **Creating
resources** (a buffer, a texture, a pipeline, a bind group) is rare and goes
through host imports, one per object, the object kept in a `HostTable`
(`runtime/page.mjs:20`) and named in Nish by a `HostHandle<"kind">`
([wp50](wp50-wasm-host.md#4-w4-host-handles-hosthandlekind)). Data goes as
a buffer window `(view, at, n)` over module storage
([wp50 §5.3](wp50-wasm-host.md#53-a-buffer-argument-to-an-import-a-window-view-at-n)),
so a sprite batch's 10,000 instances are one `writeBuffer` import, not
10,000. Requests the browser answers with a promise (`requestAdapter`,
`requestDevice`, shader compilation) are awaited by the page before it calls
`main`, because `async` is refused on wasm (NL2652).

**Encoding** is the hot path, and the plan offered two transports: one host
import per encoder call, or a per-frame command ring in module storage
(`nish/host/ring`, `std/host/ring.ts`) the page decodes at the end of the
frame. **Measured: the ring loses, so `std/gpu` encodes with one import per
call, and S7's `runtime/page-gpu.mjs` has no command decoder.**

The bench encodes `n` commands of four `i32` words each (an opcode and three
operands, the shape of `draw(vertices, instances, first)`) three ways, and
the page side hands each to the same JavaScript dispatcher:

- **imports**: one host import per command, `draw(7, i, i + 1, i + 2)`;
- **ring**: four `ringPush` calls per command, then one `flush()` import
  whose JavaScript walks the slots once and publishes the head once (the
  fast way to drain it; `ringOver`'s word-at-a-time `shift`,
  `runtime/page.mjs:119`, measured about 3.5 times slower again: 2,650,672 ns
  for 10,000);
- **array**: the best case for any batching transport, four plain stores
  per command into an `Int32Array` in module storage, then one
  `flushArray(k)` import that walks the `k` words.

The bench's Nish side, `cmds.ts`, with the page side's three imports
declared in `web/host.ts` (`draw(op, a, b, c)`, `flush()`, `flushArray(n)`):

```typescript
import { draw, flush, flushArray } from "./web/host.ts";
import { ringPush } from "nish/host/ring";

export const RING = new Int32Array(2 + 4 * 32768);
export const CMDS = new Int32Array(4 * 32768);

export const viaImports = (n: integer<0, 100000>): void => {
  for (let i: i32 = 0; i < n; i++) {
    draw(7, i, i + 1, i + 2);
  }
};

export const viaRing = (n: integer<0, 100000>): void => {
  for (let i: i32 = 0; i < n; i++) {
    ringPush(RING, 7);
    ringPush(RING, i);
    ringPush(RING, i + 1);
    ringPush(RING, i + 2);
  }
  flush();
};

export const viaArray = (n: integer<0, 32768>): void => {
  let k: i32 = 0;
  for (let i: i32 = 0; i < n; i++) {
    CMDS[k] = 7; CMDS[k + 1] = i; CMDS[k + 2] = i + 1; CMDS[k + 3] = i + 2;
    k = k + 4;
  }
  flushArray(k);
};
```

It was built with the 0.46.0 seed, `nish cmds.ts --target wasm32 --host
web/host.ts --allow-panics -o out/` then
`bash scripts/build.sh out/cmds.ll out/ring.ll -o out/cmds.wasm --profile wasm-host`
(2,641 bytes), and driven by a Node script that instantiates it with the
three imports and times each export. That ran under Node v22.23.5 (V8, the
engine Chromium runs a page's wasm on) on an Intel Xeon at 2.10 GHz. Each
figure is the median of 7 samples, each the mean over 500 frames (200,000
for `n = 8`), after one warm-up sample; the range is the 7 samples' minimum
to maximum:

| Commands a frame | imports | array | ring |
| --- | --- | --- | --- |
| 8 (the triangle's pass, with headroom) | 52 ns (49–54) | 98 ns (97–105) | 637 ns (632–676) |
| 10,000 (10,000 sprites, one draw each: the worst case) | 84,914 ns (83,517–98,214) | 89,937 ns (87,896–97,038) | 749,112 ns (718,359–783,280) |
| 20,000 | 174,490 ns (165,527–279,737) | 182,239 ns (176,574–193,719) | 1,545,910 ns (1,490,486–1,611,094) |

An import costs about 8.5 ns a call (84,914 / 10,000); the ring costs about
75 ns a command (749,112 / 10,000 = 74.9), nearly nine times as much,
because each of its four `ringPush` calls is an out-of-line call that
reduces both counts modulo twice the capacity and bounds-checks the slot
(`std/host/ring.ts`). Even the plain array, which no ring can beat, is
slower than imports by 88% at 8 commands, and at 10,000 and 20,000 within
the noise of them (the ranges overlap; the medians are 6% and 4% apart),
since it pays a store in wasm and a load in JavaScript where the import pays
one call. A batched sprite frame (§7) is a handful of commands, where the
table's first row says the transport costs well under a microsecond either
way.

The bench's commands are four `i32`s. The encoder calls that take a `u64`
offset or size (`setVertexBuffer`, `writeBuffer`) cross a wasm import as a
`BigInt`, which V8 boxes; S7 measures that shape with the same driver before
it lands, and the choice is revisited if it costs more than a ring command.

The bench is not in the repository. To run it again, copy `cmds.ts` above
and these two files into an empty directory, build as above, and run
`node drive.mjs <imports|array|ring|shift> [8,10000,20000]` there, with
`<checkout>` replaced by the path of a nish checkout. `web/host.ts`:

```typescript
import type { i32 } from "nish";
let sink = 0;
export function draw(op: i32, a: i32, b: i32, c: i32): void { sink = (sink + op + a + b + c) | 0; }
export function flush(): void { (globalThis as any).__flush(); }
export function flushArray(n: i32): void { (globalThis as any).__flushArray(n); }
```

`drive.mjs` (mode `ring` is the bulk drain, `shift` the word-at-a-time one):

```javascript
import { readFileSync } from "node:fs";
import { ringOver } from "<checkout>/runtime/page.mjs";
const mode = process.argv[2];
let sink = 0;
const dispatch = (op, a, b, c) => { sink = (sink + op + a + b + c) | 0; };
let ring, words, at, cap;
const host = {
  flushArray: (n) => { const w = new Int32Array(inst.exports.memory.buffer, inst.exports["nish_storage_0_CMDS.data"].value, n); for (let k = 0; k < n; k += 4) dispatch(w[k], w[k + 1], w[k + 2], w[k + 3]); },
  draw: dispatch,
  flush: mode === "shift"
    ? () => { while (ring.size() >= 4) dispatch(ring.shift(), ring.shift(), ring.shift(), ring.shift()); }
    : () => { // bulk: read head/tail once, walk the slots, publish the head once
        const w = new Int32Array(inst.exports.memory.buffer, at, 2 + cap);
        let h = w[0], t = w[1];
        while (h !== t) { const i = h % cap; dispatch(w[2 + i], w[2 + (i + 1) % cap], w[2 + (i + 2) % cap], w[2 + (i + 3) % cap]); h = (h + 4) % (2 * cap); }
        w[0] = h;
      },
};
const { instance: inst } = await WebAssembly.instantiate(readFileSync("out/cmds.wasm"), { host, nish: { panic: () => { throw new Error("panic"); } } });
at = inst.exports["nish_storage_0_RING.data"].value; cap = 4 * 32768;
ring = ringOver(inst.exports.memory, { at, length: 2 + cap });
const run = (fn, n, frames) => { const t0 = process.hrtime.bigint(); for (let f = 0; f < frames; f++) fn(n); return Number(process.hrtime.bigint() - t0) / frames; };
for (const n of (process.argv[3] ?? "8,10000,20000").split(",").map(Number)) {
  const frames = n === 8 ? 200000 : 500;
  const fn = mode === "imports" ? inst.exports.viaImports : mode === "array" ? inst.exports.viaArray : inst.exports.viaRing;
  run(fn, n, frames); // warm
  const s = []; for (let k = 0; k < 7; k++) s.push(run(fn, n, frames));
  s.sort((x, y) => x - y);
  console.log(mode, "n=" + n, "median ns/frame", s[3].toFixed(0), "min", s[0].toFixed(0), "max", s[6].toFixed(0), "ns/cmd", (s[3] / n).toFixed(2));
}
```

## 6. The auto-scaling controller

`std/gfx/scale.ts` (S9) renders the scene into an offscreen target at an
internal scale `s` of the surface's size and upscales it to the surface. The
target is allocated at the largest scale of the surface's size and drawn
through a viewport, so changing `s` allocates nothing; only a resize
allocates it again.

- **Input, as S9 ships it: CPU time only.** The controller reads
  `frameCpuMs`, the loop thread's time from the turn's start through
  `update`, `draw` and the sprite upload, up to recording the frame's
  commands; the GPU's time and the wait for the next surface image are not
  in it. The GPU timestamps below are deferred. What that costs: a frame the
  GPU is slow to draw while the CPU is quick, a fill-bound scene, is a frame
  the CPU timer cannot see, so the scale holds and the game misses its
  refresh where the timestamps would have lowered it. `dynamicResolution` is
  off by default, so no game pays for this without asking. The design it
  defers:
- **Target, as S9 ships it.** Natively, `runApp` reads the display's
  rate (`nishgfx_display_refresh_millihz`) when the loop starts and again
  on `NISHGFX_EVENT_DISPLAY_CHANGED`, SDL's
  `SDL_EVENT_WINDOW_DISPLAY_CHANGED`, sets `App.refreshHz` and hands it to
  the controller, which budgets against 60 Hz while it reads 0. The browser
  twin leaves `refreshHz` at 0: as S9 shipped it, its scale stayed 1; S19
  runs the page's own controller and hands the twin its scale (§20). No
  display here reports
  a rate, so the nonzero path is untested (GFX-13 in
  `docs/security/gfx.md`).
- **Input, deferred** (as S9 shipped it; S19 times a page's frames by the
  GPU's work through `onSubmittedWorkDone`, see §20). GPU time per frame where the adapter has
  `WGPUFeatureName_TimestampQuery` (`webgpu.h:650`; `"timestamp-query"` in
  the browser): a pair of timestamp writes at the scene pass's start and end,
  resolved into a buffer (`wgpuCommandEncoderResolveQuerySet`,
  `webgpu.h:6210`) and read `framesInFlight` frames later, so reading never
  stalls. Without the feature, the CPU frame time from the start of `update`
  to the present, which over-counts when the CPU is the bottleneck and so
  only ever errs toward a lower scale.
- **Target.** The display's refresh interval `T`: natively
  `1 / refresh_rate` from `SDL_GetCurrentDisplayMode` (`SDL_video.h:906`,
  `refresh_rate` at 146; 60 Hz when it reads 0), in the browser the
  measured `requestAnimationFrame` interval the page already keeps
  (`game.refreshHz`). The controller aims at a budget `B = 0.85 T`.
- **Output.** `s` between `minScale` and `maxScale` (0.5 and 1 by
  default), in steps of 1/16. The frame time `t` is smoothed
  (`m ← m + 0.1 (t − m)`). When `m > B` for 8 frames running, `s` drops to
  `s · sqrt(B / m)` (pixel cost goes as the square of the scale), rounded
  down to a step. When `m < 0.6 T` for 60 frames running, `s` rises by one
  step. Between `0.6 T` and `B` nothing changes, and after any change the
  controller holds for 30 frames: the band and the hold are the hysteresis
  that keeps it from oscillating.

Those constants are this note's choices, not measurements. S9's test feeds
the controller synthetic frame times (a load step up, then down) and asserts
that `s` converges inside its bounds and changes at most once per hold.

**On a page, since S19.** S9 shipped the wasm32 twin holding `scale` at 1;
S19 reverses that, by the owner's decision, so the gallery scales as the
native demos do. The twin stores `dynamicResolution`, `minScale` and
`maxScale` into GFX_APP with the other settings, and a frame draws at
`frameScale()`, the scale the page wrote for it (1 without
`dynamicResolution`). The page's controller is `ScaleController` in
`runtime/page-gfx.mjs`, a port of `nish/gfx/scale`'s with the same constants
and bounds; `createGfxLoop` asks it for each frame's scale, records the
frame's passes against an offscreen target sized by it (the pass API's
viewport, as natively), and hands `render` the active sides it upscales from.
A frame's time is from its start until the queue's `onSubmittedWorkDone`
settles, so the page's input is GPU time, which the native loop defers; the
budget is 60 Hz's, as the page reads no display rate. The loop keeps at most
`framesInFlight` frames unsettled, so a slow adapter is not handed a queue
of frames drawn at a scale chosen before any was timed. S9's two wasm32 pins
are replaced by three (`tests/gfx/checks/perf.js`): the twin reads
`sceneResizes`, `presentMode` and `refreshHz` nowhere; it hands
`dynamicResolution` and its bounds to the page and reads them nowhere else;
and it draws at `frameScale()` under `dynamicResolution` and at 1 without
it. `tests/gfx/checks/game.js` drives the page's loop with forced frame
times, a slow run that lowers the scale and a fast one that raises it back,
and a queue that never finishes, which the loop stops feeding at
`framesInFlight`.

## 7. The budgets S9 pins

`bench/gfx-sprites` (S9) draws 10,000 sprites through `SpriteBatch`:
fill the instance array, one `queue_write` of it, one draw per texture run.
It pins two numbers, each a failing check:

- **CPU time per frame: at most 1 ms** at 10,000 sprites, the median over
  1,000 offscreen frames on the CI runner, GPU time excluded. That is a
  quarter of a 240 Hz frame (4.17 ms) and 100 ns a sprite. The transport is
  not where it goes: §5 measured 52 ns for a frame of 8 commands. S9 records
  the measured figure beside the bound in its PR.
- **Allocations per frame: zero.** After the first frame, a count of arena
  and heap allocations across 1,000 frames is unchanged. No such counter
  exists today; S9 adds it to the bench, and the bound is checked only from
  then. Everything a frame needs (the instance array, the encoder state, the
  error message buffer, the scale target) is made before the first frame;
  the scale target is made again only on a resize, never in a steady-state
  frame.

**What S9 measured.** The counter is the arena's mark (`Arena.mark`), read at
the start of each `draw`: the bench reports the bytes a frame leaves behind
from frame 1 to the last. To reach zero, a frame no longer builds an array of
sprites: `SpriteBatch.end` writes each instance straight into the shim's
staging buffer through `GfxNative`'s methods, and a frame's error message
lands in a buffer of `GFX_MESSAGE_BYTES` (256) made once. The figures, on a
4-core container under lavapipe, three runs of 1,000 frames:

| Bound | Pinned | Measured | Margin |
| --- | --- | --- | --- |
| `frameCpuMs` median, 10,000 sprites | at most 1 ms | 0.398, 0.437, 0.466 ms (p90 at most 0.598 ms) | about 2x |
| Arena bytes a frame leaves | 0 | 0 | none: any byte fails |
| Sprites dropped | 0 | 0 | none |

The CI `gfx (macos-latest, Metal)` job runs the same bench on GitHub's 3-core
macOS VM, whose Metal is paravirtualized. It is a release check: it runs on the
Release PR, and an edit to graphics code does not run it on a pull request
without `ci:full` or a case that fails closed
([wp10](wp10-ci.md#scoped-lanes), "Deferred lanes"). One run measured a median of
1.44 ms with a p90 of 3.05 ms, so there `tests/gfx/checks/bench.js` pins the
median at 4 ms (about 2.8x). That figure is a single run on GitHub's
paravirtualized Metal and is not a claim about any Mac's hardware. The 1 ms
bound holds under lavapipe. On real hardware it is the owner's run in
`docs/BENCHMARKS.md`.

The cap on a frame's sprites rose from 4,096 to `GFX_MAX_SPRITES` 16,384 so
that 10,000 fit. The cost is staging memory: each part of the instance
buffer holds 16,385 records of 64 bytes, 1,048,640 bytes, and three parts
are in flight, 3,145,920 bytes in all.

`bench/gfx-idle` (S9) pins what a `GFX_RUN_WAIT_EVENTS` app costs at rest and
how fast it answers, for WP92 S4 to read. `tests/gfx/idle-x11.c` drives it
under Xvfb: it reads the app's CPU time from `/proc/<pid>/stat` over 10 idle
seconds, then presses space and times, from the window's pixels, the press to
its presented frame and the `requestRedraw()` that frame makes to the next
presented one.

| Bound | Pinned | Measured, three runs | Margin |
| --- | --- | --- | --- |
| CPU over 10 idle seconds | at most 100 ms | 0 ms (counted in 10 ms ticks) | 10 ticks |
| Input to presented frame | at most 100 ms | 2.14 to 2.34 ms | about 40x |
| `requestRedraw()` to presented frame | at most 100 ms | 0.57 to 1.15 ms | about 85x |
| Frames drawn for one press | at most 8 | 3 | 5 |

The idle budgets are loose on purpose: Xvfb and lavapipe on a shared runner
are noisy, and the failure each one guards against is large. A loop that
polls instead of waiting spent 9,850 ms of CPU over the 10 seconds when the
wait's timeout was set to 0. The checks are Linux only (X11, Xvfb, `/proc`).

## 8. Capabilities and the security scope

`std/gpu/sys.ts` calls C through `declare function`, so a program that
imports `std/gpu` or `std/gfx` reaches
[`ffi`](LANGUAGE.md#capabilities) and `--deny ffi` refuses it natively. In
the browser a host import is an `ffi` call too
([interop.md](guide/using-nish/interop.md)). The shim reads input devices
(keyboard, mouse, gamepads, through SDL3) and talks to another process (the
Wayland compositor or the X server), so it is attacker-facing under
[CLAUDE.md](../CLAUDE.md)'s rule: S3 lands `docs/security/gfx.md` with its
scope (`runtime/gfx/**`), its findings and its index row, and
`scripts/security-scope.mjs` refuses the shim until it does. The error queue
(§2.3) is a bound that record lists, with the check that overflows it.

## 9. Licensing

SDL3 is zlib-licensed (`LICENSE.txt`, "Copyright (C) 1997-2026 Sam
Lantinga"), wgpu-native is MIT or Apache-2.0 (`LICENSE.MIT`,
`LICENSE.APACHE`), and webgpu.h is BSD 3-Clause (webgpu-headers'
`LICENSE`). Nothing is vendored: `fetch-gfx.sh` downloads each at build time
into `build/gfx/`, which is not committed. A static link puts SDL3's and
wgpu-native's code in a built program, so S3's README for the shim tells a
user shipping one which notices to carry; if a header is ever vendored, it
goes into [THIRD_PARTY_NOTICES.md](../THIRD_PARTY_NOTICES.md) per
[.claude/licensing.md](../.claude/licensing.md).

## 10. A module file chosen by target (S6)

S6 shipped the rule §4 leans on. A wasm32 build asks a package's `exports`
for `nish-wasm32` before `nish-<mode>` and `nish`, and resolves a library
module `nish/<name>` to `std/<name>.wasm32.ts` when that file is beside
`std/<name>.ts`. A native build reads neither. The target outranks the mode
because the two files differ in what they can link against (the operating
system against the host page), while the mode only changes how one source
compiles. `nish-wasm32` cannot be a mode's condition, because the modes are
`i32` and `f64`. The pair must export the same names with the same
signatures, and both builds compare it at the import (`NL3063`). The rule,
its wording and its cases are in
[LANGUAGE.md](LANGUAGE.md#export-and-import), in its package bullets.

No library module has a twin yet, and S6 adds none. The library half is
pinned by `tests/link/module_target_std_twin`, which points a `Compilation`
at a library root of its own and checks the path and module name each build
resolves `nish/<name>` to, and the pair comparison `Compilation` runs on it;
`tests/link/module_target_twin` pins the comparison itself. The first end to
end case through the shipped `std/` lands with the first twin, in S7.

What the comparison reads, and what it leaves out:

- A signature is a declaration's text up to its body or initializer. A
  constant with no annotation is compared whole, initializer included, since
  that is its type; every field, function and method already annotates its
  type.
- A class's `private` members are skipped; its public members count
  in the order they are written, which keeps the comparison one string per
  export.
- The pair is compared once per build, at the first import that reaches it,
  and refused there; later importers are not reported again.

Open questions:

- A twin that does not parse is not compared, so the native build passes
  the pair and only the wasm32 build, which compiles it, reports the parse
  error. That fails open for a native-only CI; it is left so because the
  parse error is reported by the first wasm32 build.
- `nish/<name>.wasm32` names the twin file directly and resolves under any
  target. Refusing a `.wasm32` stem would close the native build's route to
  wasm32-only source.
- `nish:` builtin modules have no twin lookup; their source is the
  compiler's.

## 11. The demo harness (S12)

Every demo under `examples/gfx/` runs on `examples/gfx/demos/harness.ts`,
which owns the flags, the frame timing and the one line `--bench` prints, and
`examples/gfx/demos/hud.ts`, the overlay F1 shows. `examples/gfx/demos/sprites.ts`,
the sprites game's native entry, is the first on it; `examples/gfx/sprites.ts`
stays the page module, because a wasm32 build has no argv or stdout for the
harness.

- **Default.** Borderless fullscreen at the display's size, vsync off. The
  present mode the surface gave is reported, never assumed: `framePresentMode`
  reads it back after configure.
- **Flags.** `--bench SECONDS`, `--vsync`, `--windowed`, `--offscreen`,
  `--size WxH`, `--time T`, `--frames N`, `--hud`
  ([the guide's table](guide/using-nish/gfx-games.md#measuring-a-demo)).
- **The ring.** The last 4,096 frame times and each frame's `frameCpuMs`, in
  module storage allocated before the first frame: a hook reaches no object
  made outside it. The first two draws are left out: the first has no frame
  before it, and the second times the first frame, which holds the
  pipelines' and the textures' first use. A run of N frames has N - 2. The times are `frameTimeMs`, which `runFrame`
  (and the page's loop on `wasm32`, where `monotonicNanos` is refused) sets
  from the loop's own clock: 0 on the first frame, and unclamped, so a stall
  past the steps' 250 ms limit reads as itself.
- **The line.** One JSON object of 17 fields: `demo`, `adapter`,
  `presentMode`, `width`, `height`, `displayHz`, `frames`, `fpsMedian`,
  `fpsLow1`, `frameP99Ms`, `cpuMsMedian`, `gpuMsMedian`, `style`,
  `chainGpuMs`, `scale`, `allocsPerFrame`, `drawArenaBytes`. `style` is the
  style chain the run ended on, `none` in a demo that declares no chain;
  `chainGpuMs` is `null`, since the chain's passes are not timed on the GPU. `fpsLow1` is 1000 over the mean of the slowest 1% (at
  least one frame), `frameP99Ms` the 99th percentile by nearest rank.
  `gpuMsMedian` is `null`: no timestamp query is read back.
  `allocsPerFrame` is the arena bytes a frame leaves behind: the growth of
  `Arena.mark` at `demoFrame` from the second draw to the last, over the
  draws between, the figure `bench/gfx-sprites` pins as its arena per
  frame. It is 0, and `tests/gfx/checks/harness.js` checks that it is.
  `drawArenaBytes` is the arena bytes a timed draw holds while it runs:
  the mark at `demoFrameEnd`, which a demo calls last in `draw`, less the
  mark at `demoFrame`, read before the draw's scope frees them. It is 536
  for `sprites.ts` with the HUD shown, the ceiling the same file pins.
- **Bad flags.** A missing value and one out of range (a flag, an empty
  string or NaN in its place reads as not a number, and an infinity is past
  every range; `--bench`
  or `--time` outside 0 to 86400 seconds, `--frames` not a whole 0 to
  2147483647, a `--size` side not a whole 1 to 16384) answer a line on stderr from
  `demoArgs`, and the demo exits 2 before it opens the GPU.
- **Ending a run.** `--bench` ends a run with `stopApp`, which `runApp`'s loop
  reads after the turn's present. The wasm32 twin's `stopApp` does nothing:
  the browser's loop is the page's, so `--bench` ends a run only natively.
- **What the shim adds.** `nishgfx_adapter_name` copies the adapter's device
  name (its description when the name is empty) into a caller's buffer, at
  most `cap - 1` bytes and a NUL, and answers -1 with nothing written for a
  null adapter, a null buffer or a cap of 0. `std/gfx` reads it once into
  module storage, so `adapterName(out)` copies at most `out.length` bytes
  from Nish. `frameScale`, `framePresentMode` and `frameRefreshHz` read what
  the loop already held; the wasm32 twin answers 1, 0 and 0, and
  `adapterName` 0. `frameTimeMs` is the one getter both targets answer from
  the loop.
- **The checks.** `tests/gfx/checks/harness.js`: the statistics over
  synthetic times (`tests/gfx/harness-stats.ts`), the shim's bounds in C
  (`tests/gfx/harness-adapter.c`), the bench line field by field from an
  offscreen run of 600 frames with the HUD shown, `--size`, and
  `--bench 1` with no frame limit, which only `stopApp` ends.

## 12. Render passes (S12b)

`std/gfx/pass.ts` lets a `runApp` game draw its own WGSL into the scene and
chain post passes into the surface. Every target, pipeline and bind group is
made before the first frame; a frame writes only fixed tables, and allocates
nothing.

- **The hooks.** `App.setup` runs once after the GPU opens and declares the
  targets (`gfxTarget`, `gfxTargetScaled`) and shaders (`gfxShader`);
  a target takes `GFX_FORMAT_RGBA16F` for HDR colour, and
  `gfxTargetDepth` and `gfxTargetScaledDepth` declare one with a depth
  attachment, which `gfxShaderDepth` lets a shader test
  (`GFX_DEPTH_TEST`) or test and write (`GFX_DEPTH_TEST_WRITE`;
  `GFX_DEPTH_OFF` is every other shader's mode);
  `App.scene` and `App.post` record a frame's passes.
- **The frame.** `update` and `draw`; the scene hook; the sprites into the
  scene, kept when the scene hook recorded a pass into `GFX_TARGET_SCENE`
  and cleared when it did not (a scene hook that draws only into its own
  targets leaves the sprites a cleared scene); the post
  hook and `gfxPassPresent` (the scene unless it names another target); the
  upscale of the presented target to the surface; the overlay last, at the
  surface's size and unstyled.
- **The bindings.** One group 0 for every shader: 0 a linear sampler, 1 to 3
  the targets `gfxBind` names, 4 a 128-byte uniform block (64 bytes before §24) read at a dynamic
  offset (512 slots of 256 bytes, one per draw; 64 slots before WP114), 5 a
  nearest sampler. Entries `vs` and `fs`, no vertex buffer.
- **The capacities.** 8 targets, 32 shaders and 65,536 bytes of WGSL, 2,048
  records and 512 draws a frame (256 and 64 before WP114), 65,536 vertices a
  draw, a side of 1 to 16,384 (`GFX_MAX_*`).
- **The refusals.** A declaration past a capacity, a side of 0, a divisor of
  0 or an empty shader answers -1. A draw with no pass open, of a dead
  shader, of a shader whose format is not its target's, of 0 or too many
  vertices, or sampling its own target, a bind outside 1 to 3, and a frame
  past a cap answer false and mark the frame not ready. A frame that is not
  ready draws none of its passes: the sprites go into a cleared scene and
  the scene is presented.
- **The replay.** Natively, `std/gfx` replays the records through `std/gpu`
  after re-checking them (`gfxPassesDrawable`); on a page,
  `runtime/page-gfx.mjs` replays the same records on WebGPU and refuses the
  same frames (`passesDrawable`).
- **The viewport.** Under dynamic resolution the frame draws only the top
  left `gfxPassScale()` of each side of the scene and of a scaled target, so
  a pass into either draws through a viewport over that part, and the texels
  past it keep their clear or an earlier frame's draw. A pass into a fixed
  target draws all of it. A shader that samples a scaled target clamps its
  coordinates to that part (`docs/guide/using-nish/gfx-games.md`). The page
  draws at a scale of 1, so its viewport is the whole target.
- **What the shim adds.** `nishgfx_pipeline_desc_pass_layout` gives a
  pipeline the shared layout, `nishgfx_bind_group_new_pass` makes the
  group, `nishgfx_pass_set_bind_group_offset` sets it at a dynamic offset,
  and `nishgfx_pass_set_viewport` sets the pass's viewport. `nish-gfx.c`'s
  `.text` at -O2 (clang 18, x86-64) goes from 16,922 to 18,250 bytes
  (+1,328); the shim has no ceiling in `tests/runtime-budgets.js`.
- **The checks.** `tests/gfx/checks/passes.js`: each refusal, a 16 by 9 grid
  of the presented frame matched natively under lavapipe and in Chromium
  (`tests/gfx/grids/`), and 600 frames natively that leave the arena as they
  found it after the first. `tests/gfx/passes-scale.ts`, at a forced scale
  of 0.5, checks the viewport, the per-draw uniform offset and
  `gfxShaderError`'s answer for an id out of range. A resize is
  checked by no case (GFX-15 in `docs/security/gfx.md`).

## 13. The demo style chains (S13)

S13 shipped six style chains (`none`, `neon`, `ink`, `pixel`, `riso` and
`crt`) in `examples/gfx/demos/chain.ts`, a module every demo on the harness
used as its `post` hook, with `styles.ts` drawing them over a test scene,
`--style`, `--cycle` and Tab to switch, and the `style` and `chainGpuMs`
fields of the `--bench` line. They were removed after S20's first runs on a
real display: the chains that drew at a half, a quarter or an eighth of the
window (neon's bloom, pixel, crt's glow) made every demo look grainy, and
each demo's default style hid the scene it was built to show. The demos now
present their scene as drawn, at the size their own scale gives it.
`chain.ts`, `styles.ts`, `style-state.ts`, `test-scene.ts`, their checks and
their goldens went with them; `git log -- examples/gfx/demos/chain.ts`
holds the chains.

## 14. The raymarch demo (S14)

`examples/gfx/demos/raymarch.ts` runs `examples/gfx/demos/raymarch-scene.ts`
on the demo harness: a courtyard of pavilions over a mirrored floor, drawn
by one WGSL fragment shader that marches a ray per pixel through one
signed-distance function. The scene and the demo are original.

- **The scene.** The architecture repeats every 8 units in x and z: an
  arcaded wall along each axis and four rounded pillars at each crossing
  holding a roof, a tier and a ball, each crossing's height from an integer
  hash of its cell (no `sin` hash, so lavapipe and Metal agree). Smooth
  minimums join the pillars and walls to the floor and the roof to its
  pillars. A sun circling with the clock lights it with soft shadows, five
  ambient-occlusion samples and floor reflections with a Fresnel term; alpha
  is the ray's distance over the far plane, 1 for the sky.
- **The look (S14b).** The sky carries a glow and a halo around the sun
  (powers of its cosine to the ray) and a hard-edged disc. The fog is
  inscattered: its colour runs from a cool grey away from the sun to the
  sun's warm one toward it, and a height fog, integrated in closed form along
  the ray over a density falling off with height, thickens it near the
  floor. The march keeps its closest approach to the gilt balls, one `min` a
  step, so each march's miss distance gives an edge glow with no second march.
  `tone()` follows the filmic curve with
  a warm/teal split by luminance, a vignette and an interleaved-gradient
  dither of half a level; it reads only the colour, so alpha is as before.
- **A frame.** One 16-float `gfxUniform` write and one `gfxDraw(shader, 3)`
  into `GFX_TARGET_SCENE` in the `scene` hook, which std presents; one
  shader, no target of its own. Every number lives in the module's typed
  arrays, so under scripted keys, mouse drags and touch drags (`--drive`, a
  12-step cycle: a key press and release, a mouse press, three moves and a
  release, a touch press, three moves and a release) the step and scene
  hooks each hold 0 arena bytes at their end
  (`--held`), a draw more than 0 and at most 48 with the HUD, and a frame
  leaves none behind; std's `gfxReadInput` record is freed by the loop
  each frame (1440 bytes a step in the recorded run, a printed figure no
  check asserts).
- **The camera and the presets.** A closed Catmull-Rom spline of 13 points:
  from the corridor's start low over the mirrored floor through the arches
  (2 seconds a segment), up to the roofs, slowly across them (5 seconds a
  segment), and back down; its segments take their own seconds
  (`SEGMENTS`). The camera banks into a turn by 0.55 of the heading's change
  over the next 0.4 of a segment, at most 0.4 radians either way, and the
  shader rolls its basis by that angle (`u[0].z`). `--time 2` stands at the
  first arch, low over the floor. A mouse drag or the first touch adds yaw
  and pitch, which ease back on release. Keys 1
  to 4 (and `--preset`) pick 48, 80, 128 or 200 march steps with 8, 16, 24
  or 48 shadow samples and 0, 1, 1 or 2 bounces; 3 is the default.
- **Resolution.** The demo sets `dynamicResolution`, so S9's controller
  picks the scale and `gfxPassPresent` stretches the scene over the window;
  the HUD shows the scale. `--scale S` holds it, for a deterministic frame.
- **The checks.** `tests/gfx/checks/raymarch.js`: the native frame at
  320x180, `--time 2` and `--scale 1`, read back as a 16 by 9 grid of cell
  means and matched within 3 a channel against `tests/gfx/grids/raymarch.txt`
  `--preset 1` must draw another grid; a build with the fog ten times as
  thick must miss the golden; an out-of-range, malformed or missing `--scale` or
  `--preset` exits 2, and a build with the preset's range check gone draws
  at `--preset 5`; the frame at `--scale 0.5` must match the run's
  `--scale 1` grid within 60 (half against full resolution, not GPU against
  GPU, so not 3), while a build with the scene's scale dropped must miss it; 600 frames with the HUD under scripted input pick a preset by
  key, start a mouse drag and turn the view by touch, each counted by
  `raymarchCount` in the `raymarchInput` branch that does it (a touch only
  in the step that turns the view, not the one that sets it down; builds
  whose keys pick no preset, whose left press starts no drag or whose held
  touch turns nothing must read events and count 0 of that path), leave no arena
  bytes behind, hold more than 0
  and at most 48 a draw and 0 at the end of each hook, while a build with
  a second `SpriteBatch` and `Camera2D` must hold more than 48 a draw and
  builds whose step or scene hook makes a string list more than 0
  there (96 and 16 in the recorded run, printed figures no check
  asserts); and
  `tests/gfx/raymarch-page.ts`, built for wasm32 and drawn by
  `nish/page/gfx` in headless Chromium, must match the golden and the
  run's native grid.

## 15. The swarm demo (S16)

`examples/gfx/demos/swarm.ts` steps a hundred thousand boids at 120 Hz and
draws them as paper cut-outs. The
simulation is `examples/gfx/demos/swarm-sim.ts`, which the demo and
`bench/gfx-swarm/main.ts` share: the boids are a struct of arrays, and a
step sorts them into cells by a counting sort, runs the neighbour kernel
(separation, alignment and cohesion within a radius of 1), then moves
every boid.

- **The modes.** The kernel runs four lanes at a time with `nish:simd` or
  a lane at a time (`--scalar`), on every core through `parallelMapInto`
  or on the calling thread (`--threads 1`). Every mode answers the same
  bits: after a run the demo prints `swarm count N steps N hash H drawn D`,
  and the checks hold all four modes to the hash the bench prints a lane at
  a time on one thread.
- **The draw.** One texture, a cut-out `main` adds before the run, so one
  `SpriteBatch` and one instanced draw, each boid at its place between the
  last two steps, turned to its heading and tinted by it among three spot
  inks. A batch holds `GFX_MAX_SPRITES` sprites, so a
  frame draws `min(count, BODY_MAX)` boids (12288) spread evenly over the
  ids, the same boids every frame; the step moves all of them.
- **The readings.** Speed above the flock's floor (`SWARM_VMIN`), as the
  square root of its share of `SPEED_SPAN`, stretches a boid (up to twice
  as long, a third thinner) and inks it toward a deep blue. Every third
  drawn boid trails a streak behind it when it is fast, drawn before its
  body, so streaks take at most 4096 of the cap's 16384 beside 12288 bodies. A 32 by 32
  density grid, counted each frame from the drawn boids into module
  storage, fades a boid in a cell under twice the mean toward the paper.
  The camera covers the frame: the world square fills its longer side. The drawn
  count is one constant, set in `main` after the flags are read: 0 under
  `--no-draw`, which steps the boids and draws none. The HUD shows it as
  `DRAWN D OF N`, a line `hudCount` adds to the HUD of a demo that calls
  it.
- **Allocation.** A frame allocates nothing that outlives it: the camera
  and the batch are the frame's arena, freed when the draw returns
  (`allocsPerFrame` 0, `drawArenaBytes` 48 on lavapipe), and one `Sprite`
  is reused for every boid. A parallel step keeps the places and answers
  arrays `parallelMapInto` reads and writes in an arena its `using` scope
  frees, so a frame's net growth is 0 (`allocsPerFrame` 0).
- **The bench.** `bench/gfx-swarm/` times a step five ways: scalar and
  SIMD on one thread, SIMD on every core, and a C twin, a loop the bench
  wrote, built with `-O3 -ffp-contract=off` on one thread and on pthreads.
  `run.mjs` exits 1 when a way's hash differs from the scalar one-thread
  run's at its size. The C twin is not a like-for-like ceiling: it skips
  the copy of each position before the step (OX and OY), and on pthreads
  its threads write the new velocities in place, with no answers to fill
  and unpack, and stay alive across steps. Its instruction count is the
  `gfx-swarm` row of `bench/instructions.json`.
- **The checks.** `tests/gfx/checks/swarm.js`: 100000 boids at 320x180 and
  `--time 4`, read back as a 16 by 9 grid and matched within 3 a channel
  against `tests/gfx/grids/swarm.txt`, against a build with one ink
  changed, which must miss it, and against four builds that each remove
  a reading (the speed tint, the stretch, the streaks, the density fade),
  which must each miss it; the hash of 2000 boids after 120 steps in
  each of the four modes against the bench's; the drawn count, 12288 of
  100000 and 0 under `--no-draw`; and 300 live frames of 20000 boids, which
  must leave no arena bytes behind and hold at most 48 a draw, against a
  build whose frame keeps a string, which must hold more. With no GPU,
  the bench's three other modes are held to its scalar one-thread hash at
  2003 boids, and the C twin, built on one thread and on pthreads, at 2000
  and 2003: "gfx: bench/gfx-swarm/step.c built at -O3 -ffp-contract=off
  and stepped on one thread prints the hash bench/gfx-swarm/main.ts prints
  a lane at a time on one thread, for 2000 boids and 120 steps" and its
  siblings. A SIMD lane-mask edit, a parallel-unpack edit and a one-op
  edit to step.c's `steer` must each change the hash. The hash leaves out
  the positions before the last step (OX, OY), which step.c does not keep.

Open items:

- **A streak for every boid.** The cap of 16384 sprites a batch leaves
  room for one streak to three bodies. Once S15a's instancing lifts the
  cap, every fast boid can trail one and every boid can be drawn.
- **The density grid's cost.** It is counted on the calling thread from
  the drawn sample, 12288 boids a frame; at 100000 drawn it would want the
  step's parallel pass.

## 16. Compute, storage and instanced draws in the pass API (S15a)

`std/gfx/pass.ts` lets a `runApp` game step a simulation on the GPU with its
own compute shader each frame and draw it with one instanced draw, with no
readback. As in §12, everything is made before the first frame and a frame
allocates nothing.

- **The hooks.** `App.setup` declares storage buffers (`gfxStorage(bytes)`)
  and compute shaders (`gfxCompute(wgsl, entry)`), and a shader can blend
  additively (`gfxShaderBlend(wgsl, format, GFX_BLEND_ADD)`). A frame's
  hooks record dispatches (`gfxDispatch(compute, x, y, z)`), name the
  storage the next draws read (`gfxStorageBind`) and draw it
  (`gfxDrawInstanced(shader, vertices, instances)`).
- **The compute layout.** Group 0: storage `i` at `@binding(i)` as
  `var<storage, read_write>` for every storage the game declared (1 to
  `GFX_MAX_STORAGES`, 8), and a 128-byte uniform block (64 bytes before §24) at `@binding(8)` read
  at a dynamic offset. The shim builds it with
  `nishgfx_compute_pipeline_create_storage(device, shader, entry, count)`,
  which refuses a count outside 1 to 8. A shader reads any subset.
- **One module, two entries.** A module's `seed` and `step` entries are two
  `gfxCompute` ids over the same storage; dispatched in one frame they run
  in the order recorded.
- **The dispatches.** A dispatch is recorded before the frame's first
  `gfxPass` and counts against `GFX_MAX_DRAWS` (512). The runner runs every
  dispatch of the frame, in record order, in one compute pass before the
  render passes, so a draw reads what the frame's dispatches wrote.
- **The uniform a dispatch reads.** The `gfxUniform` set before a
  `gfxDispatch` is the block that dispatch reads, in its own slot; a
  compute never sees a render draw's block.
- **The draw.** Render entry 6 is a read-only storage buffer
  (`var<storage, read>`), seen by the vertex and the fragment stage, less
  either one the device allows no storage buffer in (a compatibility-mode
  adapter may allow none; natively `pass_storage_stages` reads
  `maxStorageBuffersInVertexStage` and `maxStorageBuffersInFragmentStage`,
  and the page `passStorageStages` the same `device.limits`). A shader reads its
  instance's element of it by `@builtin(instance_index)`, with no vertex
  buffer; a quad is 6 vertices an instance. A draw with no
  `gfxStorageBind` reads a 256-byte placeholder.
- **Additive blend.** `GFX_BLEND_ADD` (`NISHGFX_BLEND_ADD`, 2) is source
  one, destination one, add, for colour and alpha alike.
- **Per-frame counts.** A dispatch's workgroups and a draw's instances may
  change from frame to frame with no allocation.
- **The capacities.** 8 storages of 1 to 134,217,728 bytes each (inclusive:
  WebGPU's default `maxStorageBufferBindingSize`; the cap is accepted on
  lavapipe and in Chromium), 8 compute shaders, 65,535 workgroups an axis,
  4,194,304 instances a draw.
- **The refusals.** A storage of 0 bytes or past the cap, and a compute
  with an empty source or entry or past a capacity, answer -1. A dispatch
  after the frame's first `gfxPass`, of an unknown or dead compute shader,
  with a count out of range, or past 512 draws and dispatches; a draw of 0
  or more than 4,194,304 instances; and a bind of an unknown storage answer
  false and mark the frame not ready. WGSL that does not compile marks the
  compute dead, and `gfxComputeError` reads why, as `gfxShaderError` does.
- **The replay.** Natively `std/gfx` replays the dispatches through the
  shim; on a page `runtime/page-gfx.mjs` builds the computes and storages
  directly on WebGPU and refuses the same frames (`passesDrawable`).
  `std/gpu`'s public API is unchanged: only `std/gpu/sys.ts` is
  regenerated for the new shim declarations.
- **What the shim adds.** `nishgfx_compute_pipeline_create_storage`,
  `nishgfx_compute_pass_set_bind_group_offset`, `NISHGFX_BLEND_ADD` and
  pass-layout entry 6, with no new libc call. The offset bind is needed
  because a compute shader's uniform block at binding 8 has a dynamic
  offset: `nishgfx_compute_pass_set_bind_group` passes no offsets, which a
  layout with a dynamic binding refuses, so each dispatch binds its group
  with its one offset, its uniform slot times 256 bytes.
  `nish-gfx.c`'s `.text` at -O2 (clang 18, x86-64) goes from 18,250 to
  19,162 bytes (+912); the shim has no ceiling in
  `tests/runtime-budgets.js`.
- **The checks.** `tests/gfx/checks/passes.js` runs
  `tests/gfx/passes-compute.ts` natively and in Chromium: each refusal, the
  two entries' record order and the uniform each reads, a 16 by 9 grid of
  the instanced additive draw matched under lavapipe and in Chromium
  (`tests/gfx/grids/passes-compute-*.txt`), and 600 frames natively, their
  counts changing each frame, that leave the arena as they found it.
  `tests/gfx/triangle.c` checks the shim's storage counts and null
  arguments.

## 17. The diorama demo (S18)

`examples/gfx/demos/diorama.ts` runs `examples/gfx/demos/diorama-scene.ts`
on the demo harness: a paper theatre of forty cut-out cards over a
raymarched set, its camera blending between a perspective orbit and an
orthographic side view. The scene and the demo are original.

- **The set.** One fragment shader marches a slab of ground with a
  water-filled trench across it and a ridge of cliffs behind, lit by a low
  sun with soft shadows and ambient occlusion; the water ripples, reflects
  the set and the cards over it, and shows the trench floor through it.
  Alpha is the depth along the view over the far plane.
- **The cards.** Forty quads on vertical planes, six vertices each; their places, sizes and kinds are WGSL constant arrays.
  Each card's art is a signed-distance shape evaluated in its fragment
  shader, so there is no image asset. A card discards outside its shape,
  discards where the set's depth is nearer than its own, is bevelled at its
  cut edge, lit by the sun with the set's and the other cards' shadows on it,
  and casts a soft shadow onto the set and the cards behind it.
- **The order.** A compute shader ranks the cards on the GPU each frame:
  one `gfxDispatch` of a 64-wide workgroup, where card i's place is how many
  cards are farther along the view, or as far with a lower id, and it writes
  i at that place in a `gfxStorage` buffer. The cards are then one
  `gfxDrawInstanced` of six vertices and forty instances, whose vertex
  shader reads its card's id from that buffer (`gfxStorageBind`) at its
  `instance_index`. The GPU keeps primitive order within a draw, so the
  cards paint back to front, the nearer over the farther, and no depth
  buffer is needed. The rank is a total order, depth then id: cards on one
  layer tie in the side view, which looks straight across the layers, and
  draw in id order, so the frame is deterministic. A card is opaque, cut out
  by `discard`, and writes the depth into alpha for the depth of field, so
  its shader uses `GFX_BLEND_NONE`: alpha blending would weigh its colour by
  that depth, and back to front the nearer card simply overwrites. This
  retired the CPU sort (`diorama-sort.ts`, a stable insertion sort feeding
  forty `gfxUniform` and `gfxDraw` pairs): it showed no S15a feature, cost
  a draw a card (43 draws and dispatches a frame, now 5), and kept a second
  copy of each card's place in TypeScript beside the WGSL tables the
  shaders read.
- **A frame.** The ranking dispatch, then three passes in the `scene` hook:
  the set into `GFX_TARGET_SCENE`; a second scaled target with a copy of the
  set and the cards' instanced draw over it; a
  depth-of-field gather back into the scene target, keeping the depth in
  alpha, which std presents. Every number lives in the scene module's
  typed arrays, so under scripted keys, mouse drags, touch drags, a touch
  walk and taps (`--drive`) the step and scene hooks each hold 0
  arena bytes at their end (`--held`), a draw more than 0 and at most 48
  with the HUD, and a frame leaves none behind.
- **The blend.** Space or a tap blends the camera in one second
  (`BLEND_SECONDS`) between the orbit and the side view: one projection
  matrix interpolated between perspective and orthographic, so the scene
  flattens into a side-scroller where the arrows walk the character and the
  layers slide in parallax. `--view` pins it at `3d`, `blend` (halfway) or
  `2d`, for a deterministic frame.
- **The checks.** `tests/gfx/checks/diorama.js`: each view's
  frame at 320x180, `--time 2` and `--scale 1`, read back as a 16 by 9 grid
  and matched within 3 a channel against `tests/gfx/grids/diorama-<view>.txt`, the three views
  differing pairwise; builds with the cut-out test gone, the depth test
  against the set gone, the ranking drawing the nearest card first or the
  ranking without its tie-break by id must each miss a view's golden (worst
  cells in the 3d, blend and 2d views 29, 45 and 74; 7, 9 and none missed in
  2d; 4, 11 and 26; and 37 in 2d alone, the only view with ties, against a
  tolerance of 3, in the recorded run on Linux (lavapipe), printed figures no check
  asserts). Those last two pin the ranking only through the art, so
  `--ranks` paints each card one flat colour by the place the ranking gave
  it (u[3].z in the uniform block): there is no reading a storage back, as
  `gfxStorage` lives on the GPU only. Each view's `--ranks`
  frame is matched against `diorama-<view>-ranks.txt`, and both ranking
  mutants must miss a view's by more than ten tolerances (30): on lavapipe
  the nearest-first build misses by 161, 126 and 163 and the tie-break build
  by 54 in 2d (0 in the others, which have no ties). An unknown `--view`, an
  out-of-range or malformed `--scale`, either flag with no value, or `--drive`
  at `DRIVE_WAIT` (80) steps a second or more exits 2, and builds with the
  scale's range check or the view's name check gone draw the bad value and
  exit 0; 600 frames with the HUD under scripted input,
  which steps once a frame so the run steps 600 times on any GPU, run every
  input path, leave no arena bytes behind, hold more than 0
  and at most 48 a draw and 0 at the end of each hook, and blend between
  the views in one second's steps and land (60 steps and 4 landings in the
  recorded run), while builds whose blend lasts two seconds or half a second
  miss that (123 and 31 steps), a build with a second `SpriteBatch` and
  `Camera2D` holds more than 48 a draw, and builds whose step, scene or post
  hook makes a string list hold more than 0 there. The run makes one storage
  and one compute shader in all (`--held storages`, `computes`), and a build
  whose scene hook makes a storage makes more.
- **Cost.** On Linux (lavapipe, llvmpipe on LLVM 20.1.2, a CPU rasterizer)
  a 600-frame run at 320x180, five draws and dispatches a frame, drew at a
  median 111.5 frames a second with 0.015 ms of CPU a frame (88.9 and 0.034
  with the earlier CPU sort and a draw per card); at 640x360 34.9, and at
  1280x720 9.5 (8.1 in the side view). These are software-rendered figures and no check asserts
  them; a real GPU's are the owner's to record.

## 18. The particles demo (S15)

`examples/gfx/demos/particles.ts` is the first demo built on §16. It
simulates up to 2^21 particles on the GPU and draws them. The WGSL and the uniform packing are in
`examples/gfx/demos/particles-kernel.ts`.

- **The particle.** Each particle is 32 bytes, two `vec4<f32>`: a position
  with a colour layer, and a velocity. Setup makes one storage of 2^21
  particles, or of four times `--count` when it is given, at most 2^22
  (`GFX_MAX_STORAGE_BYTES` over 32, which is also `GFX_MAX_INSTANCES`).
  This lets the count drawn move, down to 1,024, with no new storage.
- **The automatic count.** With no `--count`, the count starts at 2^18 and
  tracks the display. Every 250 ms of frames, skipping the two after a
  move, `autoCount` compares the window's median frame time with the
  refresh period (`frameRefreshHz`, or 60 Hz when the display reports
  none). Inside 0.7 to 1.1 of the period it holds. Outside, it scales the
  count by 0.85 of the period over the median, by a factor of 0.25 to 2, in
  whole 1,024s, between 1,024 and the storage. A drop must help: while a
  slow window's median stays within 0.75 to 1.25 times the one that made
  the last drop, `held` keeps the count, since a frame that fewer particles do
  not speed is not the particles' cost (a stalled device, a slow chain). The hold ends when a window lands in the band, at the floor or at
  the cap, so a load that worsens later is judged afresh, and when a
  window runs past 1.25 times the held frame, a worse load that lowers the
  count again. Under `--vsync` the frame time cannot fall below
  the period, so the count only falls. `+` doubles the count and `-` halves
  it, and either fixes it; `--count N` fixes it from the start.
- **Two modes.**
  - `attract` maps every particle through a Clifford attractor each frame.
    The map's parameters morph through presets, and the left button bends
    them toward the pointer. A particle hashed to 1 in 128 respawns at a
    random point each frame, so an orbit that collapses refills. The draw
    colours each particle by its last jump.
  - `flow` integrates the curl of a drifting two-octave gradient noise plus three
    orbiting attractors, with the pointer as a fourth while the button is
    held.
- **A frame.** The default draw, the splat, does this each frame, writing
  one uniform block before each dispatch or draw:
  1. Dispatches a clear of the sums: one `u32` per channel per scene pixel.
  2. Dispatches the step, `count / 256` workgroups rounded up.
  3. Dispatches the splat, one invocation a particle. Each adds its colour,
     times `splatScale(count)` and rounded, into its pixel's three sums with
     `atomicAdd`. Integer adds commute, so the sums are the same whatever
     order the invocations run in.
  4. Draws one full-screen triangle whose fragment shader reads the sums
     (storage binding 6), divides them by the scale, so they read in
     particles, and tone-maps the brightest, `m`, as `1 - exp(-sqrt(m k))`.

  `splatScale(count)` is `floor((2^32 - 1) / count)`, at most 2^24 - 1, so
  `count` particles of weight at most 1 on one pixel sum to at most
  2^32 - 1. `k` is `SPLAT_TONE` times the pixels over the count, so a pixel
  the mean density hits keeps its light, and the picture's brightness holds
  as `+` and `-` change the count. `D` or `--draw sprites`
  switches to the sprite draw: the step, then one instanced draw of 6-vertex
  quads under `GFX_BLEND_ADD`, each of intensity `EXPOSURE · w · h / count`,
  clamped.
- **`--time`.** Under `--time T`, every frame seeds the particles again and
  steps them 40 times at clock T. Every frame is then the same picture,
  which is what the grids pin.
- **The cost on lavapipe.** At 320x180 on lavapipe (llvmpipe, LLVM 20,
  256-bit), 30 frames a row:

  | Count | splat fps | sprites fps | splat `cpuMsMedian` |
  | --- | --- | --- | --- |
  | 1,024 | about 180 | about 150 | 0.022 ms |
  | 2^16 | about 117 | about 18 | |
  | 2^18 | about 80 | about 7 | |
  | 2^19 | about 50 | | |
  | 2^20 | about 33 | about 2 | 0.043 ms |
  | 2^21 | about 20 | | |

  The sprites' frames are bound by the software rasteriser drawing one
  additive quad a particle; the splat adds a particle with three atomic
  adds and shades each pixel once. The CPU's recording stays flat in both.
  With no `--count` the splat holds its start of 2^18 at about 78 fps, which
  is inside the band where `autoCount` holds; under `--draw sprites` the
  count falls from 2^18 within about a second and 120 frames run at about
  65 fps. Figures on a real GPU are the owner's to record.
- **The checks.** `tests/gfx/checks/particles.js` runs these checks:
  - **The kernels against a reference.** It runs
    `tests/gfx/particles-step.ts`, which seeds 1,024 particles, steps them
    60 times, then takes 8 attractor steps. It compares each against
    `tests/gfx/particles-reference.ts`, the same arithmetic in Nish. One
    mutant of each kernel must miss: the attractors' falloff, the noise's y
    derivative, the map's c term and the respawn share.
  - **The splat against a reference.** The same program clears 64x48 sums
    it first fills with `0xFFFFFFFF`, splats the 1,024 stepped particles
    into them and compares them with the Nish splat. Then it splats 1,024
    particles of weight 1 onto one pixel: their sums must fit a `u32`.
    Mutants of the scale's count term, the clear and the green channel
    must miss.
  - **The demo's grids.** Each mode, splatted at 2^20 particles and drawn
    as sprites at 2^16, at 320x180 and `--time 2`, matches
    `tests/gfx/grids/particles-<mode>.txt` or
    `tests/gfx/grids/particles-sprites-<mode>.txt`. The two modes' grids
    differ, and so do the two draws'. A build with the draw's palette
    changed misses both splat grids, and so does a build with no clear
    dispatch before the splat. A sprite's fragment is rounded to whole
    steps of the 8-bit scene: a dot's edge adds less than a step, and Metal
    kept such adds where lavapipe rounded them away, a haze across the
    attract grid. Each step is written a quarter step past k/255, where a
    truncating and a rounding store both keep k. A failing grid names how
    many cells differ and the worst.
  - **No allocation.** 30 frames at 1,024 and at 2^20 leave no arena bytes
    behind, and a draw holds at most the HUD's 48. A frame that keeps a
    string in scope must hold more.
  - **Flat CPU time.** A frame at 2^20 records in at most 4 times the CPU
    time of one at 1,024, or 0.25 ms. A build that walks every particle on
    the CPU each frame must fail that bound.
  - **The automatic count.** Under `--draw sprites`, 120 frames with no
    `--count` must end at a count that lands: at the cap of 2^21; at the
    floor of 1,024 only when 12 fixed frames at 262,144 ran above the band,
    so the count had to fall; at a count where 12 fixed frames run in the
    60 Hz band widened by 1.5 each way, 7.8 to 27.5 ms (on lavapipe 262,144
    runs at 7 fps and the automatic run at about 65); or lowered once and
    held where fixed frames run no faster than 0.75 of 262,144's, a drop
    that did not help, as on a device whose frame is mostly not the
    particles. A build whose count never
    moves must fail that; on a device where `--count 262144` already lands
    it would not, so there that build is held to the synthetic fast run
    below instead. On a device that runs `--count 262144` above the band
    (Metal ran it at 619 fps), 600 automatic frames must instead raise it
    above 2^18 at some frame, and the build whose count never moves must
    fail that. The run may end lower: a shared runner that slows after the
    raise lowers it again, as the count must. Both live checks name the
    device and its rate in their output, not their name. They prove only
    that the count follows a real device's speed; that it settles, the
    synthetic runs below pin on every runner alike. The count is chosen
    before the frame picks its draw, so the splat moves it the same way; on
    lavapipe the splat already holds 2^18, so only the sprites can show the
    fall there. The controller is checked apart from any device's speed:
    the test-only `--frame-ms MS` reads every frame as taking MS against
    60 Hz, and the line after the `--bench` line,
    `count N, least M, most K, moved F, moves V` (F the frame the count
    last moved at, V how many times it moved), must show that an in-band
    16 ms never lowers the count from 2^18 in 120 frames, and a fast 5 ms
    raises it to the cap of 2^21 and no further, with no move in the last
    300 of 600 frames. A window moves the count by its median frame, not
    its mean, so stalls among fast frames do not lower it (Metal's
    automatic run at a 194 fps median fell to 1,024 on its slow frames
    under the mean): 5 ms frames with `--frame-stall 200/10`, a 200 ms
    frame every tenth, must still reach the cap in 240 without falling
    below 2^18. A build that reads each frame as twice as slow must fail
    the in-band run, one whose count never moves the fast run, and one
    that takes the window's mean the stalled run. A drop that does not
    speed the frame is not repeated: 600 frames at 40 ms must lower the
    count once and hold it above a quarter of 2^18, with no move in the
    last 300 (Metal's automatic run, its runner stalling, fell to 1,024 by
    repeated drops), and a build that lowers again after such a drop must
    fail that run. The test-only `--frame-cost MS` reads each frame as MS
    for every 2^18 particles drawn, a frame the count sets, as on a machine
    whose only device is its CPU, so these runs show that the count
    settles. At 5 ms the count must rise into the 11.7 to 18.3 ms band
    (742,400, at 14.2 ms), drawing below 2^20 on the way, in at most
    5 moves, and not move in the last 300 of 600 frames; a build that
    doubles or quarters the count instead of moving it toward its aim
    overshoots the band each way and must fail that. At 1,000 ms, a
    machine 60 times too slow for 2^18, the count must fall to where its
    frame fits (4,096, at 15.6 ms) in at most 5 moves and stay there for
    the last 300 of 600 frames; a build that holds after a drop that did
    speed the frame stops at 65,536 and must fail that. The hold is
    forgotten once a window lands in the band, so a load that worsens
    later is judged afresh: the test-only `--frame-rise FRAME/TIMES`
    multiplies `--frame-ms` or `--frame-cost` by TIMES from frame FRAME
    on, and at 500 ms
    doubled at frame 600 the count, settled at 7,168 (13.7 ms), must lower
    again after frame 600, to where its frame fits (3,072, at 11.7 ms), and
    not move in the last 300 of 1,200 frames. A build that keeps the last
    drop's frame after the count settles holds 7,168 at 27.3 ms, inside
    that drop's hold, and must fail that. A held count meets a worse load
    too: at `--frame-ms 40` with `--frame-rise 600/1.875`, the frame held
    at 40 ms after one drop takes 75 ms from frame 600, past 1.25 times
    the held frame, and the count must lower a second time after frame 600
    and not move in the last 300 of 1,200 frames. A build whose hold spans
    up to twice the drop's frame keeps it held at 75 ms, and must fail that.
  - **The flags.** `main` refuses, with exit status 2, a
    `--count` that is not a whole number from 1 to 4,194,304, a
    `--frame-ms` or `--frame-cost` not above 0 and at most 1,000, a
    `--frame-stall MS/EVERY` whose MS is not above 0 and at most 1,000 or
    whose EVERY is not a whole number from 2 to 1,000, a
    `--frame-rise FRAME/TIMES` whose FRAME is not a whole number from 1 to
    100,000 or whose TIMES is not above 1 and at most 16, a `--frame-rise`
    with neither `--frame-cost` nor `--frame-ms`, and a flag that takes a
    value given last with none or given an empty one. A check crosses each
    bound just past its edge (20 runs), nine runs just inside the edges
    must exit 0, and for each of the seven guards a build with only that
    guard removed must exit with another status on every run it refuses.
  - **Not pinned off Metal.** Two fixes to the draws came from Metal's
    grids and no check here fails without them. A still particle takes
    the base hue in the splat and the sprites (the `moving` select), because Metal's `atan2(0, 0)`
    gave a hue no other device did; the step check's particles all move,
    and on a device whose `atan2(0, 0)` is 0 the unguarded hue is the
    same. Each 8-bit step is written a quarter step past k/255, so a
    truncating store keeps k; lavapipe rounds, and the step check never
    runs the sprites' fragment. Both are recorded open in
    `docs/security/gfx.md` (GFX-20).

## 19. The terrain demo (S17)

`examples/gfx/demos/terrain.ts` draws a landscape on the CPU and presents
it through the framebuffer of S8. The landscape is
`examples/gfx/demos/terrain-sim.ts`, which the demo and
`bench/gfx-terrain/main.ts` share. `terrainInit` makes a 2048 by 2048
height and colour map once:

1. ridged noise over a warped fractal base;
2. the camera's path carved in as a river valley;
3. each texel's band lit by a low sun, with its shadow swept over the
   ground.

`terrainRender` casts one ray a column, front to back, fogged by distance,
with the sky and the sun's glow filling what is left. Columns go out in
bands, one call of `parallelMapInto` each. The camera flies a closed path
of `TERRAIN_PERIOD` (64) seconds, and holding the left button steers it.

- **The render size.** A frame renders at `scale` of the window, from 1/8
  to 1 in 64ths, capped at `GFX_FRAMEBUFFER_MAX_WIDTH` by
  `GFX_FRAMEBUFFER_MAX_HEIGHT` (960 by 540) with the window's aspect kept,
  and is presented stretched.
- **The automatic scale.** Unless `--scale` fixes it, the scale starts at
  1/2. Once a window's frames add up to 250 ms, it moves toward the
  scale whose frame takes 0.85 of the display's period (60 Hz when
  the display reports none, or when the frame is timed by a flag).
  Without `--vsync` it steers on the interval between frames: on a
  CPU-only host (lavapipe, llvmpipe) the upload and the
  present run on other threads, which `frameCpuMs()`, the loop thread's
  time, leaves out, so steering on it would climb past the refresh. Under
  `--vsync` it steers on `frameCpuMs()`, since there the interval sits at
  the period whatever the work and would hold a fast machine at 1/2. It
  moves by the square root
  of the aimed time over the window's median frame, since a frame's
  pixels grow as the scale's square, clamped to 0.5 and 1.41 a step. A
  median inside 0.7 to 1.1 of the period holds it, and the two frames
  after a move are not measured. The median, not the mean, keeps a few
  stalls in a window of fast frames from lowering it. Above the cap the
  scale changes nothing, so the controller stops at the cap's share
  (1/2 on a 1920 by 1080 window). The hidden `--frame-ms`, `--frame-work`,
  `--frame-stall MS/EVERY` and `--frame-cost FULL[/AT/LATER]` flags time
  frames by a figure, so the controller's checks never depend on the
  runner's speed; `--frame-work` times the work apart from the interval,
  and `--frame-cost` closes the loop, a frame costing FULL ms times the
  drawn share squared (LATER from frame AT on). `+` and `-` step the scale by
  1/8 and turn the automatic scale off.
- **The same bits everywhere.** Every value is an f64 computed in one
  order. The renderer answers one hash on any thread count, and the C twin
  `bench/gfx-terrain/frame.c`, built with `-O3 -ffp-contract=off`, answers
  the same hash and grid on one thread and on pthreads. The demo's frame at
  `--scale 1` is the bench's frame at the same `--time`.
- **Allocation.** A frame allocates nothing that outlives it
  (`allocsPerFrame` 0). The bands' answers, their list, the batch and the
  camera live in the frame's arena, which the draw frees when it returns.
  `drawArenaBytes` is pinned at `--size 64x36 --scale 1`, where a draw
  holds 9,800 bytes in one arena chunk. `Arena.mark()` is an address, so a
  draw large enough to span two chunks reads as their distance, not its
  size (12,755,408 at 320x180). `parallelMapInto` may not run inside a
  `using` arena, so the frame's own scope frees the bands' answers.
- **The bench.** `bench/gfx-terrain/run.mjs` draws the frame offscreen
  with no GPU at 1920x1080, 2560x1440 and 3840x2160, on 1, 2, 4 and every
  core, in Nish and in the C twin on pthreads; a count past the host's
  cores is dropped, so each column names the threads it ran on. It prints megapixels and
  frames a second, the median of three runs of 30 frames. **The figures are
  the render alone: they exclude the upload and the present.** It exits 1 when two ways' hashes differ at a size.
  The C twin is a port the bench wrote, not a like-for-like ceiling: its
  threads write the frame in place, with no answers to copy, and stay
  alive across frames. The
  instruction count of 128 320x180 frames of a 256-texel map, maps
  included, is the `gfx-terrain` row of `bench/instructions.json`
  (1,942,865,835 in this container): its `n` is the frames, not the map,
  because making the map costs about 538 million instructions and a frame
  about 11 million, so the frames are about 73% of the count and a
  renderer change moves the row.
- **The checks.** `tests/gfx/checks/terrain.js`.
  - **With no GPU:**
    - the bench's frame at 320x180 and `--time 40`, where the camera faces
      the sun, matched within 3 a channel against
      `tests/gfx/grids/terrain-bench.txt`;
    - six builds that each take out a look (the fog, the slope light, the
      shadows, the snow, the ridges, the sun's glow), which must each miss
      the grid;
    - the bench's hash on one thread and on three;
    - the arena bytes the bench holds past its first frame over 3 frames
      of a 256-texel map at 320x180, which must be 0 ("gfx:
      bench/gfx-terrain/main.ts holds 0 arena bytes past its first frame
      ... (held)"), and a build whose loop makes a string each frame,
      which must hold more (32 in the recorded run);
    - the C twin's hash and grid, plain and on pthreads, held to the
      bench's ("gfx: bench/gfx-terrain/frame.c built at -O3
      -ffp-contract=off and run on one thread prints the hash
      bench/gfx-terrain/main.ts prints, for a 256-texel map at 320x180" and
      its siblings), and a build with the slope light's gain changed, which
      must print another hash.
  - **On the GPU:**
    - the demo's frame against the bench's golden `terrain-bench.txt` and
      the bench's live grid;
    - malformed `--scale`, `--frame-ms`, `--frame-work`, `--frame-stall` and `--frame-cost`
      values, each bound on each side and each flag with no value, each of
      which must exit 2;
    - the automatic scale over 120 frames at 64x36, each case's end scale,
      least scale and number of moves: 16 ms holds it at 32/64 (no move),
      40 ms lowers it to 8/64 (3), 5 ms raises it to 63/64 (2), and 5 ms
      with a 200 ms stall every 7th frame raises it to 64/64 and never
      lowers it (3). In closed loop, a frame of 40 ms a full share settles
      at 38/64 in one move, and one that slows to 80 ms at frame 60 settles
      at 27/64 in two. A 1920 by 1080 run of 10 ms frames holds at the
      cap's 32/64 and never moves, and a 3840 by 2160 run of 16 ms frames
      starts at the cap's 16/64 and never moves. With `--frame-work`
      timing the work apart from the interval, 40 ms intervals of 2 ms work
      lower it to 8/64 (3) without `--vsync`, and 16 ms intervals of 5 ms
      work raise it to 64/64 (3) under `--vsync`, which the steering reads
      offscreen too. Builds that move it inside the band, step it the wrong
      way, step it linearly (45/64 in 5 moves, and 23/64 in 6 after the
      slowdown), read the window's mean, drop the window's clamp to the cap
      (one move past the cap) or the frame's (one move down to it), steer on
      the work without vsync or on the larger of interval and work under it
      must each fail the case they break;
    - 300 frames at 64x36, which must leave no arena bytes behind and
      hold at most 10,240 a draw, and a build whose frame grows a string,
      which must hold more (12,340).

Open items:

- **The 960 by 540 present cap.** The framebuffer presents at most
  `GFX_FRAMEBUFFER_MAX_WIDTH` by `GFX_FRAMEBUFFER_MAX_HEIGHT`, so on a
  1080p or larger window the demo renders at most 960 by 540 and stretches
  it. The bench renders 1080p, 1440p and 2160p into its own buffer, which
  is why its figures exclude the present. Lifting the cap is a change to
  `std/gfx/framebuffer.ts`, outside this stage.
- **wasm32 had one thread.** On a page built without `--threads`,
  `parallelMapInto` runs every band on the calling thread, so the frame
  takes about the cores' count times as long and the automatic scale
  settles lower. S19b closes this for the gallery: the terrain is built
  `--threads` and runs its bands on a Web Worker pool on a cross-origin
  isolated page, and on one thread only on a page that is not (§21).

## 20. The gallery (S19)

`examples/gfx/demos/build.mjs` builds the demos for the page into
`demos/`, which a Cloudflare Worker serves at
[demos.nishlang.com](https://demos.nishlang.com/) (§23; S19 built it into
`docs/site/demos/`, served at nishlang.com/demos/). Each demo is compiled
`--target wasm32 --deterministic` and linked `--profile wasm-host`, beside
its generated loader; the page is `web/index.html` with a card per demo, and
`web/gallery.mjs`, which starts the chosen demo full-window through
`nish/page/gfx`'s `startGfx` with the HUD hidden until F1 (below). `manifest.json` records each
module's size raw and gzipped and a hash of every
input and served file, but not the compiler's version: the release bump
moves the version without rebuilding the gallery, so a version in the
manifest would fail `--check` on every release PR, and a check builds the
gallery with a faked version and finds the same bytes. The toolchain is not
recorded either: the modules are linked by `scripts/build.sh` with the
clang and wasm-ld on `PATH`, and `--check` compares the bytes they write, so
a toolchain that writes other bytes fails the check rather than being named
in the manifest. The output is committed and generated; `--check`
builds it again into a temporary directory and fails, naming each file that
differs, is missing or is not one the build writes.

**The page entries.** A native demo reads its flags through `cli.ts`, whose
argv and printing do not link for `--profile wasm-host`, and `nish/page/gfx`
calls a module's `start` and `draw` by name, which a native entry does not
export. So each demo has a page entry, `web/<name>.ts`, that only wires the
modules the native entry runs to those names. To share them, S19 moved the
flag parsing out of `harness.ts` into `cli.ts`, the diorama's and the
particles' hooks out of their entries into `diorama-run.ts` and
`particles-run.ts`, and renamed `sprites-game.ts`'s `draw` to `drawFrame`, so
that the page entry can export a `draw` of its own. The native output does
not move: `node tests/run.js gfx` passes as before, the mutation checks
retargeted to the files the code moved to.

| Page | What it drops, against the native entry |
| --- | --- |
| raymarch | `--scale`, `--preset`, `--grid`, `--held`, `--drive` and the harness flags (`--size`, `--bench` and the rest, which no page entry reads); it draws at the gallery's size (below) with dynamic resolution down to a half, and at that floor steps the preset by frame time as well (below). Keys 1 to 4, a drag and a touch work as natively. |
| diorama | `--view`, `--scale`, `--ranks`, `--grid`, `--held` and `--drive`; it draws at the gallery's size with dynamic resolution down to a half. Space, the arrows, a drag and a tap work as natively. |
| shrine | `--view`, `--scale`, `--grid`, `--held` and `--drive`; it draws at the gallery's size with dynamic resolution down to a quarter. WASD, Space, a click and the cursor work as natively. |
| particles | the flags: the count is automatic, down to 65,536 particles, not 1,024, the mode attract and the draw the splat; M, D, `+` and `-` still change them. |
| sprites | `--time`, which only tests fix the clock with. Its 64 by 64 world fits the frame's shorter side, centred. |

**The frame on a phone.** S19 drew every page at 960 by 540 (sprites at 512
by 512), which CSS stretched over the window: on a phone held upright the
frame's shapes were squeezed to a third of their width, its 540 rows
were stretched over about 2,000 device pixels, and the HUD sat over it. Now `web/gallery.mjs` picks
the backing from the canvas's CSS box at the screen's `devicePixelRatio`
(at most 2), its shape kept within 1280 by 720 pixels of area, and hands it
to the module's exported `pageSize` before `startGfx` calls `start`, by
wrapping the generated loader's `load`; `harness.ts`'s `demoStart` takes
that size over the entry's own and under `--size`, which no page reads. A
3D scene whose target is taller than wide (shrine's and the diorama's
projection rows, raymarch's lens) widens its view by the aspect, so the
frame's width sees what a wide frame's height sees, and more above and
below; swarm covers and particles fits as before. Turning the screen, a
resize that changes the shape by more than a tenth, restarts the demo at the
new shape. On Playwright's iPhone 13 (390 by 664 CSS pixels at 3x) every
page now draws at 736 by 1253, and at 1280 by 720 in a 1280 by 720 desktop
window. The HUD starts hidden on every page, and the page floor of dynamic
resolution is half the size, not a quarter, but for shrine. Shrine marches
every pixel and keeps the quarter: at a half, the lavapipe job drew 104 of
its 120 frames inside the 380 s deadline. Its backing is already at the
screen's density, so a quarter of it is still half a CSS pixel on a 2x
phone. With the HUD gone, the particles' frame shows only the particles. On
a slow adapter the automatic count fell to 1,024 dots, and the lavapipe
job's frame 120 lit 1,941 of its 518,400 pixels; the HUD's panel had made up
the hundredth the blank-frame check asks for. The page now floors the count
at 65,536. On one contended core of this container, frame 120 lit 997 pixels
at the old floor and 30,109 at the new one. The terrain still presents
through the 960 by 540 framebuffer cap (§19's open item), so an upright
phone renders it at most 317 by 540 and stretches that.

The gzip figures are node:zlib's at level 9. The manifest records a hash
of each gzip stream, and where a module's bytes are the ones it records and
only the local zlib's stream differs, the build keeps the recorded figure and
says so; the check holds the figure exact where its zlib's stream is the
recorded one and within 3% where it is not. No such zlib has been seen.

**The link order is the modules' hashes.** nish names a `std/` module's `.ll`
file after the module's absolute path, and that path is the checkout's
(`home_runner_work_nish_nish_std_input.ll` on the Linux runner,
`Users_runner_work_nish_nish_std_input.ll` on the macOS one). The `.ll`
files' contents are the same on both, but the first build linked them in
the order of their names, and the link order lays the module out: the
macOS arm64 gfx job built every module the Linux size with other bytes,
and smaller gzip figures (raymarch 48,236 B against 48,304 B). A Linux
build from a `/Users/runner/work/nish/nish` checkout reproduced those
figures exactly. `build.mjs` now links the `.ll` files in the order of
their bytes' sha256, so the module is the same from any checkout path: a
build from `/home/user/nish` and one from `/Users/runner/work/nish/nish`
give byte-identical modules for all five demos.

The sizes the build prints, under Linux Node 22's zlib at level 9:

| Demo | wasm | gzipped |
| --- | --- | --- |
| raymarch | 119,942 B | 48,107 B |
| diorama | 138,169 B | 53,298 B |
| particles | 118,883 B | 47,087 B |
| sprites | 73,809 B | 34,739 B |
| styles | 101,362 B | 41,744 B |

**The checks.** `node tests/run.js gfx-demos`, a dealt section, runs
`tests/gfx-demos/check.mjs`. It checks:

- that the committed build is current, and its twin, that a build with one
  module byte changed and a stray file is refused naming both, and the
  section and offset of the byte;
- that no file in `demos/` holds the compiler's version, and that
  `--check` with a compiler answering `--version` with another version
  still finds the build current (it fails with the version back in the
  manifest);
- that the manifest and each card state the size `build.mjs` printed, and
  its twin, that a card a byte off is found; and that a build whose module
  is unchanged keeps a recorded gzip figure that only another zlib wrote;
- that each demo's module runs 120 frames in headless Chromium through
  `nish/page/gfx` with no device error, and that frame 120 is not blank:
  at least 4 colours and a hundredth of its pixels lit, a test whose twins
  refuse an all-black frame and a frame of one colour;
- that the page's sprites card fetches only `sprites.wasm` and its loader,
  runs it and draws a frame that is not blank, and that Escape ends it;
- that with no WebGPU the page says so in `gfxSupport`'s advice
  (`nish/page/gfx`, which tells no WebGPU, no adapter and no device apart and
  words what the viewer can do for their browser), disables every card and
  marks it "Needs WebGPU", and a click on a card enabled again fetches no
  module: the click reaches `run`'s support guard, so the check fails with
  the guard deleted. No Chromium flag hides the API (macOS's Chromium
  answers an adapter without the WebGPU flags), so that run removes
  `navigator.gpu` before the page's scripts run.

SwiftShader loses the device on a real canvas context in a container
(`tests/gfx/chromium.js`), so the page check gives the page's canvases a
context that presents into a texture it reads back; the rest is the served
page's own code. Under SwiftShader the diorama's first frames at 960 by 540
(the check calls no `pageSize`) take about 2 s each; the controller drops to
the page's floor after its eight slow frames, and with S19's 0.25 floor 120
frames ended about 24 s after the start.

**Left off: swarm and terrain.** Both run their simulation through
`nish:parallel`, which `--profile wasm-host` does not link. The swarm's page
build fails with `wasm-ld-18: error: /tmp/1-641af2.o: undefined symbol:
nish_parallel_range`; the terrain's with undefined `nish_cross_begin`,
`nish_cross_end`, `nish_cross_keep`, `nish_cross_adopt` and
`nish_parallel_range`. The page says why they are not there. S19b links
them on wasm threads (§21).

Open items:

- **Dynamic resolution on a page, as S19 ships it.** The raymarch and the
  diorama start at 960 by 540, the native entries' size, which is the scale-1
  ceiling: the fixed 480 by 270 and 320 by 180 sizes are gone, and the
  0.25 floor (240 by 135) has fewer pixels than either. The controller's
  first frames are at the ceiling, so a CPU-only adapter draws about eight
  slow frames before the first drop; starting at the floor and rising would
  trade those for the rise to the ceiling on a real GPU: (1 − 0.25) / (1/16)
  = 12 steps, each held 30 frames after the last move and then 60 frames
  under budget (`SCALE_HOLD_FRAMES`, `SCALE_UNDER_FRAMES` in
  `runtime/page-gfx.mjs`), so 12 × (30 + 60) = 1080 frames, 1080 / 60 =
  18 s at 60 Hz. The raymarch
  still steps its preset by frame time, but only at the floor: every 30
  frames there it lowers the preset while the window's median frame misses
  20.8 ms, and raises it, never past the last preset it lowered from, while
  the median is under 10 ms. No check replays `tests/gfx/scale.ts`'s cases
  against the page's `ScaleController`, so a drift between the two is read
  only from the code (GFX-12). The page budgets against 60 Hz: it reads no
  display rate.
- **A frame's time includes no queue wait.** With two frames in flight, a
  frame queued behind another is timed from that one's settle, not its own
  start, so the controller reads each frame's own GPU work (the check "a
  frame queued behind another is timed from that one's settle" in
  `tests/gfx/checks/game.js`).
- **A device that never settles holds the gate.** `startGfx` stops the game
  and calls `onError` when `device.lost` resolves, but no check loses a
  device under a running game (the handler is pinned by source), and a
  device that neither loses nor settles its work holds the `workDone` gate
  with no bound. Whether a browser settles a lost device's
  `onSubmittedWorkDone` is unverified: GFX-21 in `docs/security/gfx.md`.
- **The swarm and the terrain on a page.** Closed by S19b (§21): both are
  in the gallery, built `--threads`, and run their simulation on a Web
  Worker pool over a shared memory; a page that is not cross-origin
  isolated runs them on one thread and its card says so.
- **Two clicks while the adapter settles.** `run` takes its start token
  before it awaits the adapter, so a second click is a later start and the
  first returns without starting a game beside it. No check clicks twice
  inside that wait, so this is read only from `web/gallery.mjs`.
- **One lost adapter skips the rest.** The check runs the demos in order
  and stops at the first answer with no adapter, so the demos after it are
  skips, which the run's skip count shows, not passes.
- **The gzip sizes are Node's.** `--check` compares the gzipped size the
  build computes with `node:zlib`, so a Node whose zlib compresses
  differently changes `manifest.json` and the cards and fails `--check`;
  rebuild under the Node CI pins.

## 21. The gallery on wasm threads (S19b)

S19 left the swarm and the terrain off the page because `--profile wasm-host`
links no `nish:parallel` (§20, "Left off"). This stage links it, on real
threads: one shared, imported `WebAssembly.Memory`, a pool of Web Workers the
page loader spawns, each running the same module, and atomics between them.
A page that is not cross-origin isolated runs the same build on one thread,
correctly, and its card says so. A port that runs one thread everywhere was
ruled out by the owner.

### The build

`nish --threads --target wasm32` and `scripts/build.sh --profile wasm-host
--threads` (the flag the native profile already takes) change the wasm arm
of `scripts/build.sh`:

- Every object compiles with `-matomics -DNISH_WASM_THREADS` beside the
  `--threads` defines (`-DNISH_THREADS=1 -ftls-model=initial-exec`), so
  `NISH_TLS` variables are wasm TLS: one block per instance, laid out by
  `__tls_size` and `__tls_align` and initialised by `__wasm_init_tls`.
- The link adds `--shared-memory --import-memory --export-memory` and
  exports `__stack_pointer`, `__wasm_init_tls`, `__tls_size`,
  `__tls_align`, `nish_thread_block`, `nish_worker_run`,
  `nish_worker_failed` and `nish_worker_pieces`. The memory is `env.memory`,
  created by the loader, never by the module, and exported again so the
  generated loader reads it as before. With a shared memory, wasm-ld makes
  the data segments passive and runs them once, from the first instance,
  behind an atomic flag (`__wasm_init_memory`), so a worker's instantiation
  does not rewrite the main thread's data.
- A shared memory must declare its maximum: `--memory <MiB>` when given,
  else 1 GiB. The browser reserves the range and commits only what
  `memory.grow` asks for.
- `runtime-parallel.c` and `runtime-cross.c` are added when the IR names
  `nish_parallel_range`, `nish_scope_*` or `nish_cross_*`. Without
  `--threads` such IR is refused under any wasm profile, naming the flag,
  rather than failing at the link. Under `--threads` the arm refuses a
  program whose loader does not guard panics (a worker's panic is raised
  through `nish.panic`) and one that links root storage (a root reset
  empties one thread's arena while another allocates).

The rolling freeze holds: `src/` uses nothing new. The compiler change is
the loader's (`src/interop/wasm.ts`: a `TextDecoder` read copies out of a
`SharedArrayBuffer` first, which it refuses a view of) and its `.d.ts`
(`src/interop/dts.ts`), and nothing in codegen: `nish:parallel` already
lowers to `nish_parallel_range` with a function pointer and a context, and
a function pointer is a table index every instance of the module agrees on.

### What the runtime becomes without libc

A new configuration, `NISH_PAR_WASM` (`NISH_WASM_THREADS`), beside
`NISH_PAR_REAL` (pthreads) and the sequential one:

- **The queue.** The pthread pool's FIFO of jobs stays, guarded by a
  spinlock on a shared word instead of a `pthread_mutex_t`. A worker with
  nothing to run parks with `memory.atomic.wait32` on the queue's sequence
  word `nish_wq_seq`; a push bumps the word and `memory.atomic.notify`s the
  waiters.
- **The main thread never blocks.** A browser's main thread may not
  `wait32` (it throws). The caller of `nish_parallel_range` runs pieces as
  natively and at the join spins until its pieces are done, claiming
  queued ones while any remain, so it waits only for pieces already running
  on a worker. The spin has no bound: a worker the page terminates
  mid-piece hangs the frame (GFX-22, open).
- **`nish_cpu_count`** is one plus the workers registered so far, and is
  not cached, so a page with no workers splits nothing and runs every piece
  on the calling thread, the sequential configuration's answer.
- **Scope spawn and join** run their tasks through the same queue, the join
  running them on the calling thread as it can. **`nish_mutex_wait`** and
  the channels are not in this configuration: a program that imports either
  is refused by the compiler (NL2959; "Left out", below).
- **Memory.** Under `NISH_WASM_THREADS`, `runtime-wasm.c` replaces the one
  bump chunk past `__heap_base` with `runtime.c`'s chunk list, each chunk
  from a locked size-class heap (`nish_wasm_malloc`, `_calloc`, `_free`,
  a 16-byte header) grown with `memory.grow` under the same spinlock, so
  each thread's `nish_arena` (already `NISH_TLS`) is its own and
  `runtime-cross.c` moves values between them unchanged.
- **A grown memory.** `memory.grow` on a shared memory replaces
  `memory.buffer`'s length on every thread; the generated loader already
  re-reads `memory.buffer` after every module call.
- **Panics off the main thread.** A worker's `nish_wasm_die` records the
  first panic in `nish_wasm_failed` (0 none, 1 being written, 2 recorded,
  3 a bare trap, set by `nish_worker_failed` when the worker's call threw)
  and stops; the main thread's join reads the word and raises the panic
  with `nish_wasm_replay` through `nish.panic`, so the page shows the
  worker's panic, not a hang. A piece that reaches a host import (a GPU
  call from a worker) throws "a worker reached a page import".

The new names are the runtime's own (`nish_` ones, which NL2202 reserves,
and the linker's `__`-prefixed TLS and stack exports, which
`src/capabilities/c-symbols.ts` reserves by prefix); the `c-symbols` section now compiles
the threaded wasm32 runtime and holds what it defines and leaves undefined to
that list. The `CODE` section of `runtime-wasm.c`, `runtime-parallel.c` and
`runtime-cross.c` compiled as build.sh compiles them for a threads page, at
`-Oz`, has ceilings in `tests/runtime-budgets.js`
(`WASM_THREADS_CODE_BUDGETS`) and rows in `docs/wp7-runtime.md`.

### The worker pool

In `runtime/page-gfx.mjs` (`nish/page/gfx`), which every gallery demo loads
through:

1. `threadsOf` reads the module's `env.memory` import. A module that
   imports none is single-threaded and loads as before. For a threaded one
   on a cross-origin isolated page with `Worker`, the loader creates
   `new WebAssembly.Memory({initial, maximum, shared: true})` and
   instantiates the module on the main thread.
2. It starts `hardwareConcurrency - 1` workers, capped at 64
   (`NISH_PAR_MAX`); `options.workers` or the page's `?workers=N` overrides
   the count, for the checks and the measurement.
3. For each worker the main thread asks the runtime for a block
   (`nish_thread_block`: a 64 KiB stack, `WORKER_STACK`, the same as the
   wasm link's `-z stack-size`, plus `__tls_size` aligned to `__tls_align`)
   from the locked heap, and stops asking when one cannot be had.
4. The worker, a script from a `Blob` URL, instantiates the module with
   `env.memory` and every other import a function that throws, sets its own
   `__stack_pointer` global to the top of its stack (an instance's globals
   are its own), calls `__wasm_init_tls` with its TLS, and calls
   `nish_worker_run(index, stack)`, which registers it and does not return:
   it waits on the queue and runs pieces. An index outside 0 to 63 returns
   at once. `nish_worker_run` writes a canary word (`0x6e697368`) at the low
   end of the stack and reads it after every piece; a piece that overwrote
   it panics "a worker's piece overflowed its stack", raised on the main
   thread like any worker's panic. A wasm stack has no guard page, so the
   canary is the only check (GFX-23).
5. The pool starts before the game's first frame; until a worker
   registers, the count it adds is not there, so a range splits across
   fewer threads, never onto a worker that has not set up its stack. The
   pool is terminated when the game stops. `game.threads` is
   `{count, reason, stacks}`: the threads the game runs on, why only one,
   and each worker's stack block, where its canary is.

### Cross-origin isolation and the fallback

`SharedArrayBuffer` crosses to a worker only on a cross-origin isolated
page (COOP `same-origin` and COEP `require-corp`). A page that is not
isolated gets an unshared copy of the module: the loader clears the one
flag in its memory import that says "shared", compiles the copy, gives it
an unshared memory of the same limits and starts no worker (atomics on
unshared memory are valid, and with no worker no thread waits).
`nish_cpu_count` answers 1 and every piece runs on the main thread. Each
threaded card says what its last run had: "wasm threads: 3 (the page and
2 workers)", or "wasm threads: 1 (not cross-origin isolated)".

S19b served the gallery from `docs/site/`, a host this repository set no
headers on, so the gallery isolates itself with a service worker,
`coi-sw.js`: it re-serves each same-origin response with
COOP, COEP and CORP, and leaves a cross-origin one alone; the gallery
registers it in `isolate()` (`gallery.mjs`; the shim's scope is the
gallery's directory) and reloads once a session when the page is not yet
isolated, behind a `sessionStorage` flag, so a browser that takes the
worker and still does not isolate the page runs on one thread rather than
reloading forever. A host that sends COOP and COEP itself replaces the
shim: the page is isolated on its first load and `isolate()` does nothing,
which is how the gallery runs on Cloudflare since S21 (§23).
A browser without service workers, or one that blocks them, or an insecure
origin, gets the one-thread fallback.

`require-corp` blocks a cross-origin subresource that does not opt in. The
gallery loads none: its pages, scripts, modules, `.wasm` files and styles
are all served from the gallery's own origin, and its one cross-origin reference is the
`https://nishlang.com/` link in `index.html`, a navigation, which COEP
does not govern. A cross-origin font, image or script added later would
fail to load on the isolated page; `coi-sw.js` adds no CORP to it.

### The demos and the checks

`examples/gfx/demos/web/swarm.ts` and `web/terrain.ts` join the gallery
list, built `--threads`, with their cards, manifest rows and size lines.
Both keep the page's automatic scale. The checks in `tests/gfx-demos`,
for each threaded demo:

- served with the isolation headers and `?workers=3`, it runs its pieces
  on more than one worker, read from the runtime's per-worker counters
  (`nish_worker_pieces(i)`); its twin, the same page with its pool forced
  to no worker, fails that predicate;
- served with no headers, it runs on one thread, says why, and draws;
- the gallery's swarm card on `?workers=2` says it ran on 3 threads, and
  `coi-sw.js` answers a same-origin request with the headers that isolate
  the page and leaves a cross-origin one alone;
- a worker whose stack canary is overwritten panics "a worker's piece
  overflowed its stack" and the game stops (the smash check), and
  `WORKER_STACK` in `page-gfx.mjs` is the wasm link's `-z stack-size`;
- `isolate()`, run three times on a page that stays unisolated, registers
  `coi-sw.js` each time and reloads once;
- a `Mutex` program and a `Channel` program are each refused at the import
  (NL2959), and no IR is written.

The frame time is measured on the isolated page with the pool at its
default size against `?workers=0`, auto-scale on; the method and the
figures are in the stage's pull request.

### Left out

Recorded open, each with what would close it:

- **Locks and channels.** `nish_mutex_wait` (a `Mutex`'s contended path)
  and the channels are not compiled into the wasm threads runtime
  (`#ifndef NISH_PAR_WASM` in `runtime-parallel.c`). Each waits, and the
  page's main thread may not `wait32`; a spin there would hang the frame
  while a worker holds the lock. The compiler refuses an import of either
  (NL2959), which the gfx-demos check pins. Closing
  it needs a wait that the main thread turns into a yield to the event
  loop, which the frame loop does not have.
- **No guard page.** A worker's stack is 64 KiB of the shared memory with
  the locked heap below it. The canary catches a piece that wrote over its
  low word, after the piece; one that skips the word and writes below it
  corrupts the heap unseen (GFX-23). The main thread's own stack, laid out
  by wasm-ld, has neither a guard nor a canary.
- **No SIMD.** No wasm build passes `-msimd128`; the threads build adds
  atomics only. The swarm's and the terrain's loops are scalar on the
  page.
- **The 1 GiB maximum.** The shared memory declares 1 GiB, which the
  browser reserves up front. A browser that refuses the reservation (iOS
  Safari has refused large shared memories) throws from
  `new WebAssembly.Memory`, and the page does not retry with a smaller
  maximum. The demos' peak is far below it (the stage's pull request
  records `memory.buffer.byteLength` after a run); a retry at that size,
  or `--memory`, would close it.
- **One build.** A threaded demo ships one `.wasm`, built `--threads`; the
  unisolated page compiles an unshared copy of it, atomics and all, rather
  than loading a second build without them. Nothing here rules out a
  second build; it is deferred.
- **Firefox and Safari.** The isolated path and the fallback are checked in
  headless Chromium only. Firefox's and Safari's service-worker isolation
  and their unisolated fallback are unverified.

## 22. The shrine demo

`examples/gfx/demos/shrine.ts` runs `examples/gfx/demos/shrine-scene.ts` on
the demo harness, through the hooks in `shrine-run.ts` that the page entry
`web/shrine.ts` shares: an overgrown shrine on a cliff at dusk, seen from a
fixed orthographic camera at a 33° pitch and a 45° yaw, where a wanderer
walks, clicks to move and dashes among stone golems and braziers. The scene,
its art and its shaders are original procedural work. It is drawn crisp, at
the window's size with no style chain and no post hook; the gallery page
turns on dynamic resolution down to a quarter.

- **The set.** One fragment shader marches the court, its terraces, six
  pillars (one broken), the stepped dais with its altar, the back walls, the
  braziers and the cliff falling away below the front lip, lit by a low key
  light with soft shadows, a cool sky ambient and the warm pools of the
  braziers and the wanderer's lantern. Alpha is the depth along the view
  over the far plane, as in the diorama (§17).
- **The cards.** Fifteen vertical billboards: the wanderer, three ghosts
  that trail a dash, six golems and five flames. Their places are worked out
  in WGSL from one uniform row (the clock, the wanderer's place, and its
  heading and dash packed in one float), so there is no card table on the
  CPU. Each card's art is a signed-distance shape in its fragment shader; a
  card discards outside its shape and where its depth is more than 0.3 of a
  world unit behind the set's alpha, then blends its coverage over what is
  behind it. A rim light outlines each figure against the dusk.
- **The order.** The same GPU ranking as the diorama's: one `gfxDispatch`
  of a 64-wide workgroup writes each card's id at its back-to-front place in
  a `gfxStorage` buffer, and the cards are one `gfxDrawInstanced` of six
  vertices and fifteen instances that reads it. The cards draw into a
  scaled target that starts as a copy of the set, and a grade (a vignette, a
  soft S-curve and a lift of the shadows toward violet) draws that back into the scene.
- **The camera.** It follows the wanderer and leads toward the cursor on a
  critically damped spring, at most `LEAD` (3) world units ahead.
- **The input.** WASD or the arrows walk along the screen's axes, a click walks to the
  ground point under the cursor, and Space dashes along the heading.
  `--drive` plays a round of 240 steps (W, D, a dash, then a click and the
  walk to it), and `main` refuses it at `DRIVE_WAIT` (80) steps a second or
  more, where the walk would not land inside the round.

**The checks.** `tests/gfx/checks/shrine.js`, in `node tests/run.js gfx`:

- a 16 by 9 grid golden per pose, `tests/gfx/grids/shrine-0.txt` to
  `shrine-4.txt`, matched within 3 a channel, with views 1 and 4 (the
  wanderer behind a pillar and in front of it) checked to differ. A pose
  holds still: `shrineView` sets `POSED` and `shrineStep` returns while it
  is set, so a golden takes no wall-clock step count, and "gfx:
  examples/gfx/demos/shrine.ts --view 2 (mid-dash) over 30 frames walks and
  dashes the wanderer 0 m (--held walkDistance and dashDistance): a pose
  takes no steps" fails without the hold, which dashes 2.47 m;
- a mutant that drops the cards' depth test, which must miss the pose
  behind the pillar, and mutants that rank the nearest card first, zero the
  rim light, freeze the flames' flicker or ignore the figures' capsule
  shadows, which must each miss a pose's golden. The depth test's margin is
  not mutated: at 0.3 of a unit it moves only the wanderer's feet, which a
  16 by 9 grid does not see. The lead is not a grid mutant either, because
  the posed views centre the cursor; it is a `--held` check below;
- `--view 9`, `--view 1x`, `--scale 0.1`, `--scale 0.5abc`, and `--view`
  and `--scale` with no value, each refused with exit 2, a reason on stderr
  and nothing on stdout, and `--drive` at 120 steps a second refused;
- over 240 frames of `--drive` at 64x36 with the HUD, one round of its
  scripted keys, dash and click: no arena bytes left behind by
  a frame and at most 48 held in a draw, the step and scene hooks holding 0
  at their end, one storage and one compute shader made, the wanderer
  walked under W and D with a dash step longer than a walk step, the click
  walk landing within 1 unit of the point clicked, the camera's lead more
  than 0.5 and at most 3 units, and, with the cursor then held in the
  window's corner, more than 2.5 and at most 3 units, and the shaders at most 65536 bytes of
  WGSL; with mutants for a second sprite batch, a string list in the step or
  the scene hook, a storage made in the scene hook, the lead dropped and its cap raised to 4.5.

**The figures.** A run on Linux under lavapipe printed `wgslBytes` 46127,
`clickError` 0.0366, `leadMost` 1.417 and `leadFar` 2.970. The gallery build printed the
page's module at 128,296 B, 53,670 B gzipped. Its bench is
`bench/gfx-shrine`.

## 23. The gallery on Cloudflare (S21)

The gallery moves out of the docs site to `demos/` at the repository root,
which the Cloudflare Worker `nish` serves as static assets at
[demos.nishlang.com](https://demos.nishlang.com/). Workers static assets
read a `_headers` file beside the page, as Pages does, so the host sends
the isolation headers and the threaded demos run on workers on the first
load, with no service worker and no reload.

**The headers.** `examples/gfx/demos/web/_headers`, copied into `demos/` by
`build.mjs`, has one rule on `/*` sending `Cross-Origin-Opener-Policy:
same-origin`, `Cross-Origin-Embedder-Policy: require-corp`,
`Cross-Origin-Resource-Policy: same-origin`, `X-Content-Type-Options:
nosniff` and a `Referrer-Policy`, and `Cache-Control` rules: `no-cache` on
the pages (`/`, `/*.html` and each demo's `/<demo>`) and `manifest.json`, an hour with a day's `stale-while-revalidate`
on the `.wasm` and `.mjs` files and the shots. A splat matches
slashes too and a path takes the headers of every rule it matches, joining
a repeated name, so no path may match two `Cache-Control` rules.
`examples/gfx/demos/headers.mjs` parses the file the way Cloudflare applies it
(one splat per path, exact paths otherwise) and is shared by the check and
by `shoot.mjs`, so the test page is served with the headers the host sends.

**The deploy.** The Worker `nish` is connected to the repository with
Workers Builds, which on a push to `main` runs its default deploy command,
`npx wrangler deploy`, at the repository root. That reads
`wrangler.jsonc`: the Worker's name, which must match the dashboard's, and
`assets.directory` `./demos`, with no script, so the Worker is assets only.
The built gallery stays committed: the deploy uploads what `--check`
already proved current, and builds nothing. No repository secret is
involved; Workers Builds holds its own token. A run of
`wrangler 4.172.1 dev` on this configuration answered `/`, `manifest.json`,
`nish/page-gfx.mjs`, `swarm.wasm` and `shots/swarm.jpg` each with the
`_headers` rules above and `_headers` itself with 404.

**Each demo's address.** `build.mjs` writes `<demo>.html` beside
`index.html` for each demo: the same page, with a title naming the demo and
a link preview (`og:` and `twitter:` tags, its card's shot as the image, its
canonical address `https://demos.nishlang.com/<demo>`). The host serves
`/<demo>` from it, and `gallery.mjs` opens the demo the address names as the
page loads. Opening a card moves the address to the demo's with
`history.pushState`, Close and Escape move it back to `/`, and Back and
Forward open or end the demo the address names. Each card links to its
demo's address beside its source.

**The old address.** `docs/site/demos/index.html` is a stub that sends
`/demos/` and any path under it, with its query and fragment, to the same
path on demos.nishlang.com, with a meta refresh and a link for a page
without scripts, and is not indexed.

**The cards.** Each card shows a screenshot of its demo, a JPEG in
`web/shots/` made by `examples/gfx/demos/shoot.mjs`: it serves the gallery
with its headers in Chromium, starts each demo, waits for its frames to
settle with the HUD off, and writes the shot. The shots are inputs to the
build, hashed in the manifest, and are made again by hand when a demo's look
changes. The page links back to the docs site's guide, the gfx page and the
repository.

**The owner's setup.** The Worker `nish` connected to this repository in
Workers Builds, with the production branch `main`, the root directory `/`
and the default deploy command, and the custom domain `demos.nishlang.com`
on the Worker. Build watch paths of `demos/*` and `wrangler.jsonc` keep a
push that does not touch the gallery from redeploying it.

**The defaults taken.** The issue's questions had no answer when S21 was
built, so it took the plan's defaults: its own project on a subdomain
rather than a path on the docs site, a deploy on a push to `main`
(narrowed to the gallery by the build watch paths) rather than per release, and the built gallery committed
rather than built in the workflow.

`tests/gfx-demos/check.mjs` serves `demos/` at `/` with the headers
`_headers` gives each path, and checks:

- that every served path gets exactly one COOP `same-origin`, one COEP
  `require-corp` and at most one `Cache-Control`, and the page `no-cache`;
  its twin, a `_headers` with COEP dropped and a second `Cache-Control`
  rule on `/nish/*`, is refused naming `/` and `/nish/page-gfx.mjs`;
- in Chromium, that the page served with those headers is cross-origin
  isolated with `SharedArrayBuffer` on its first load, registers no
  service worker and never requests `coi-sw.js`; its twin, served with no
  headers, is not isolated and requests it;
- that each `<demo>.html` is the gallery's page with a title and preview
  naming the demo; its twin, one demo's page checked as another's, is
  refused on all three;
- in Chromium, that `/arena` opens the arena demo as the page loads, under
  its own title, fetching only its module; that Close moves the address to
  `/`, Back opens the demo again and another card moves the address to its
  own; and that `/` opens no demo and fetches no module.

## 24. Storage writes, a wide uniform and a pixel-ratio cap (gfx-neon-trails S2)

Three additions a game with a CPU simulation and a phone screen needs.

- **A storage write.** `gfxStorageWrite(storage, byteOffset, data, count)`
  (`nish/gfx/pass`) copies the first `count` floats of `data` into the
  frame's staging buffer, `GFX_PASS_WRITES` (`GFX_MAX_WRITE_FLOATS`, 65,536
  floats a frame), and records a `GFX_OP_WRITE` command: the storage, the
  byte offset, the first staged float and the count. The recorder refuses a
  storage `gfxStorage` never declared, an offset below 0 or off a 4-byte
  boundary, a count below 1 or over the array's length, a range past the
  storage's last byte, a frame's floats past the cap, and a write recorded
  after the frame's first `gfxDispatch` or `gfxPass`. A refusal answers
  false and marks the frame not ready; nothing is clamped. Each replay
  checks the record again (`gfxWriteDrawable` natively, `passesDrawable` on
  the page) and makes one queue write per record before the frame's first
  dispatch: `nishgfx_queue_write_f32_first` natively, through a scratch
  array the runner made at setup, and `queue.writeBuffer` on the page,
  straight from the module's memory. WebGPU applies a queue write before
  the commands of a later submit, so the order rule is the recorder's.
- **A wide uniform.** The per-draw block is 32 floats
  (`GFX_PASS_UNIFORM_FLOATS`, `NISHGFX_PASS_UNIFORM_BYTES` 128), up from 16.
  `gfxUniform` takes an index of 0 to 31. The binding's least size is 128
  bytes, and a shader that declares `array<vec4<f32>, 4>` reads the first
  64 of them, so no existing shader, layout or golden changes; one that
  reads floats 16 to 31 declares `array<vec4<f32>, 8>`. The slots stay 256
  bytes apart.
- **A pixel-ratio cap.** `App.maxPixelRatio` (0, the default, is no cap)
  caps the ratio the page backs the canvas at: `startGfx` reads it once
  `start` returns, its own `maxPixelRatio` option wins, and
  `canvasDeviceSize` and the resize observer both size the canvas from the
  CSS box times the lesser of the cap and `devicePixelRatio`. A capped
  resize does not take the browser's device-pixel box, which is uncapped.
  Natively the setting is not read. A gallery row's `maxPixelRatio`
  (`gallery-list.mjs`) becomes its card's `data-max-pixel-ratio`, which
  `web/gallery.mjs` applies to its own backing size and hands to
  `startGfx`; no demo sets one yet.
- **A creation count.** `nishgfx_device_created(device, kind)` answers how
  many buffers or textures the device has made, a count that holds at
  `UINT32_MAX`; `App.buffersCreated` and `App.texturesCreated` read it
  after each frame natively and stay 0 on `wasm32`, where the page owns the
  device. A later stage's check reads it to show a steady frame makes none.

The probes are `tests/gfx/passes-write.ts` (and its native runner,
`passes-write-native.ts`) and `tests/gfx/start-ratio.mjs`; the checks and
their mutants are in `tests/gfx/checks/write.js`, and the bounds they hold
are in [`docs/security/gfx.md`](security/gfx.md).

## 25. Windows (S10)

`nish link --target x86_64-w64-windows-gnu` (WP79) links a program that
calls `runtime/gfx/` against `build/gfx/windows-x86_64/`, which
`scripts/fetch-gfx.sh --target x86_64-w64-windows-gnu` fills: wgpu-native's
mingw build (§1) and SDL built from source with mingw-w64 (§1).
`NISH_GFX_PREFIX` overrides the prefix, as on the other platforms. The link
adds `-lSDL3 -lwgpu_native` and the Windows libraries the two call
(`ws2_32`, `userenv`, `ntdll`, `gdi32`, `ole32`, `winmm`, `imm32`, `version`,
`uuid`, and mingw-w64's `pthread`), found by linking until nothing was left
unresolved.

Two things differ from the Linux link. The shim's objects go ahead of the
program's units: the compiler gives every module a weak `nishPageGfxPresent`,
and lld's COFF LTO reports it and the shim's strong one as a duplicate symbol
unless the strong one is seen first. And the surface comes from the window's
`HWND` and `HINSTANCE` (§3), under `#elif defined(_WIN32)` in the shim.

The executable imports only DLLs Windows ships: `tests/gfx/windows.js` reads
each one's import table with `llvm-readobj --coff-imports` and fails on any
other name. It imports no `d3d12.dll` or `dxgi.dll`: wgpu-native loads
Direct3D 12 when the program runs. The `gfx windows` section of
`tests/run.js` cross-links the triangle, the clear example and the offscreen
sprites test on Linux; CI's `gfx windows cross-link` job runs it on ubuntu and
hands the three executables to `gfx (windows-latest, WARP)`, which runs them
with `tests/gfx/windows-readback.mjs` on a hosted Windows runner (no GPU, so
DX12 is WARP's): the triangle's and the sprites' offscreen readbacks against
the same pixels as the Linux checks, and the clear example in a window: the
window opens, the surface is configured and the program exits 0. Whether a
frame reached the screen is not checked.

## 26. When an input event happened (WP115 S3)

An input record is eight words: the seven it had, and the time its event
happened, in eighths of a millisecond on the app's clock. That clock starts at
0 when the app opens; a word of 0 means no time, and the reader uses the
step's own moment, `input.at`. The largest `i32` is 74 hours in, where a time
stays.

The page has each event's time on its own clock (`event.timeStamp`) and writes
the word itself. SDL's clock is its own, so the shim gives a window event's
**age** instead, in word 10 of the eleven `nishgfx_event_read` fills, and the
loop in `std/gfx.ts` takes it from its own now. An age is right whatever the
two clocks count from.

`nish-gfx.c`'s `.text` at -O2 (clang 18, x86-64) goes from 34,563 to 34,707
bytes (+144) for the age.

## 27. The joints of a frame's skeletons (WP114 S3)

Binding 15 is a uniform block of 49,152 bytes, the three rows of each of the
1,024 joints a frame can pose. `pass_layout` always has it here, which is why
the device needs a uniform binding of more than 48 KiB: core WebGPU gives at
least 64. A page makes the buffer only for a program that has
`GFX_SKIN_JOINTS`. Either half writes it once a frame, up to the last joint
posed, and a frame that poses nothing writes nothing.

`nish-gfx.c`'s `.text` at -O2 (clang 18, x86-64) goes from 37,507 to 37,619
bytes (+112) for the binding.

## 28. The demos of later plans

Later plans add demos to the gallery. These two are programs on `nish/gfx`
whose scenes are lit and cast a shadow, and each draws its scene through the
harness and the page entry of §20.

- The courtyard (WP113 S7), `examples/gfx/demos/courtyard.ts`, has one low sun
  with a soft shadow, bumps, lamps that glow and a camera to drag.
- The ballpark (WP117 S5), `examples/gfx/demos/ballpark.ts`, has the
  courtyard's light, shadow and bloom over models and pictures the program
  makes itself. It loads no file: even its font is a string in the module.

## Stages

| Stage | What |
| --- | --- |
| S1 | This note: the pins, the ABI, the frame model, the transport, the controller, the budgets. |
| S2 | Numeric typed arrays (`f32[]`, `u16[]`, `u32[]`, `i32[]`) as buffers a declared C function borrows. |
| S3 | `runtime/gfx/`, `scripts/fetch-gfx.sh`, the `build.sh` link rule, the CI `gfx` job on lavapipe, `docs/security/gfx.md`. |
| S4 | `std/gpu/sys.ts` through c-import, and `examples/gfx/clear.ts`. |
| S5 | `std/gpu`'s modules (context, buffer, pipeline, texture, frame) and the triangle. |
| S6 | `<name>.wasm32.ts` variants through the `nish-wasm32` export condition. |
| S7 | `runtime/page-gpu.mjs`, `nish/page/gpu`: WebGPU objects in `HostTable`s, one import per call (§5). |
| S8 | `std/gfx`: `runApp`, input, `SpriteBatch`, the framebuffer. |
| S9 | `std/gfx/scale.ts`, the present modes, `bench/gfx-sprites`, `bench/gfx-idle` and their budgets. |
| S10 | Windows, on WP79: `fetch-gfx.sh --target x86_64-w64-windows-gnu`, the Windows link, the `HWND` surface, the cross-link and the WARP readback in CI (§25). |
| S11 | Compute: `ComputePipeline`, `ComputePass` and its dispatch, storage buffers, and `Buffer.readInto` natively through a staging buffer and a bounded map wait, and on a page through `takeRead` in `runGpu`'s `after` export; `examples/gfx/compute.ts` natively and `examples/gfx/compute-page.ts` on a page, both running `examples/gfx/saxpy.ts`. |
| S12 | `examples/gfx/demos/`: the demo harness, its `--bench` line and the HUD; `frameScale`, `framePresentMode`, `frameRefreshHz`, `frameTimeMs`, `adapterName` and `stopApp` (§11). |
| S12b | `std/gfx/pass.ts`: a game's own WGSL passes into the scene and a post chain into the surface, replayed natively and on a page (§12). |
| S13 | `examples/gfx/demos/chain.ts` and `styles.ts`: six style chains over a test scene on `std/gfx/pass.ts`, `--style`, `--cycle` and Tab, and the `style` and `chainGpuMs` fields of the `--bench` line (§13). Removed after S20's first runs (§13). |
| S14 | `examples/gfx/demos/raymarch.ts`: a signed-distance scene in one fragment shader, its spline camera, presets and `--scale`, drawn natively and on a page (§14). |
| S15a | `std/gfx/pass.ts`: storage buffers, compute shaders and their dispatches, instanced draws and additive blend, replayed natively and on a page (§16). |
| S15 | `examples/gfx/demos/particles.ts`: up to 2^21 particles, the count fitted to the display's refresh, stepped by a compute shader and drawn in one instanced additive draw under the neon chain, in a strange-attractor mode and a curl-noise flow mode (§18). The demo shipped splatting the particles into atomic sums by default, with the instanced draw behind `--draw sprites`; the plan's stage text changes to match in a later plan PR. |
| S16 | `examples/gfx/demos/swarm.ts` and `swarm-sim.ts`: a hundred thousand boids stepped on every core with `nish:simd`, drawn as cut-outs, and `bench/gfx-swarm` against a C twin (§15). |
| S17 | `examples/gfx/demos/terrain.ts` and `terrain-sim.ts`: a landscape rendered on the CPU a column band a thread, presented at the size the automatic scale allows, and `bench/gfx-terrain` against a C twin (§19). |
| S18 | `examples/gfx/demos/diorama.ts`: forty cut-out cards ranked back to front on the GPU and drawn instanced over a raymarched set, depth of field, and a one-second blend between a perspective orbit and an orthographic side view (§17). |
| S19 | `examples/gfx/demos/build.mjs` and the gallery in `docs/site/demos/`: each demo that links for `--profile wasm-host` in the page, full-window through `nish/page/gfx`, with its size (§20). |
| S19b | The swarm and the terrain in the gallery on wasm threads: a shared, imported memory, a Web Worker pool the page loader spawns, and one thread on a page that is not cross-origin isolated (§21). |
| S21 | The gallery in `demos/` on the Cloudflare Worker `nish` at demos.nishlang.com: `_headers` for the isolation headers, `wrangler.jsonc` deployed by Workers Builds, the redirect stub at `docs/site/demos/`, screenshot cards (§23). |
