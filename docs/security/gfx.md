# Security record: the graphics shim over wgpu-native and SDL3

The record of `runtime/gfx/`, the C shim `scripts/build.sh` links into a
program whose IR declares an `@nishgfx_` function
([runtime/gfx/README.md](https://github.com/amritk/nish/blob/main/runtime/gfx/README.md)).
It says which of the shim's inputs are the program's and which reach it from
outside the process, the bounds the shim keeps on each, and what it leaves
to wgpu-native and SDL. It is written when the C lands, not after an audit,
so that an audit starts from evidence.

`file:line` anchors are at `abb27ff4`. The rows WP89 S5 added (the texture,
sampler, blend and bind group bounds, and [std/gpu over the shim](#stdgpu-over-the-shim))
name functions instead, because S5 moved the lines after them, and so do
the rows WP89 S8 added (touch, gamepads, `nishgfx_event_read`, the vertex
step, [nish/gfx](#nishgfx-over-stdgpu) and [nish/page/gfx](#nishpagegfx-in-the-browser)).

**Result.** No byte of SDL 3.4.20 or wgpu-native v29.0.1.1 is in the tree:
`scripts/fetch-gfx.sh` downloads them and refuses any download whose sha256
is not the one it pins. The review of the shim, `nish/page/gpu`, `nish/gfx`
and `nish/page/gfx` found sixteen Low findings. Four are fixed, and twelve are
open ([Findings](#findings)).

## Scope

| File | What |
| --- | --- |
| `runtime/gfx/nish-gfx.c` | The `nishgfx_*` functions: handles over wgpu-native's objects, the device's error ring, a window's event ring, the pipeline and bind group builders, the offscreen target and its readback |
| `runtime/gfx/nish-gfx.h` | Their declarations, which `nish c-import` binds |
| `std/gfx.ts`, `std/gfx.wasm32.ts`, `std/gfx/*.ts` | `nish/gfx` (WP89 S8): the game loop, sprite batch, texture table, input ring and framebuffer over std/gpu, which stage what the program and the window system hand them into fixed module arrays |
| `runtime/page-gfx.mjs` | `nish/page/gfx` (WP89 S8): the page that runs a `nish/gfx` game on WebGPU, turning the browser's key, pointer, touch and gamepad input into ring records and the module's sprite runs into draws |
| `examples/gfx/demos/web/coi-sw.js` | The gallery's service worker (WP89 S19b), which adds the cross-origin isolation headers to the page's same-origin responses so a static host can run the threaded demos |
| `examples/gfx/demos/web/_headers` | The headers Cloudflare sends with every path of the gallery at demos.nishlang.com (WP89 S21): COOP, COEP, CORP, `nosniff`, a referrer policy and cache lifetimes |
| `runtime/page-gpu.mjs` | `nish/page/gpu` (WP89 S7): the host functions `std/gpu/web.ts` declares for a `--target wasm32` build, over the browser's WebGPU objects in `HostTable`s, the device's error queue, and `runGpu`, which opens the adapter and device before the program runs |

Out of scope: SDL3 and wgpu-native themselves, the browser's WebGPU, the
program's WGSL, and the GPU driver. `HostTable` and the loader are
`runtime/page.mjs` and `src/interop-wasm.ts`, in
[wasm-host.md](wasm-host.md).

## What reaches the shim from outside

The process takes in two things it did not write:

- **SDL events**, from the window system. `nishgfx_events_poll`
  (`nish-gfx.c:442`) and `nishgfx_events_wait` (`:453`) take an event from
  SDL only while the window's ring has room, so an event past a full ring
  stays in SDL's queue for the next poll instead of being dropped.
  `event_take` (`:331`) copies quit, close, key, mouse motion, mouse button,
  wheel, pixel-size, touch and gamepad events into the ring and drops every
  other kind (`default`, `:434`). Each property below either has a check
  that fails without it or is listed, after them, as untested:
  - a pixel size below zero reaches the program as 0 (`:371-372`): "gfx: a
    resize SDL reports below zero reaches the program as 0";
  - a key down SDL marks as a repeat carries `button` 1, a first press 0
    (`:345`): "gfx: the shim carries SDL's key repeat as button 1, reads a NaN
    place as 0 and refuses a read into NULL", and in nish/gfx "gfx: nish/gfx's
    staging bounds hold: a native key down SDL marks as a repeat reads
    ACTION_REPEAT, and a first one ACTION_PRESS";
  - a finger's id keeps its low 31 bits (`fingerID & 0x7fffffff`), and its
    place and motion are SDL's 0-to-1 fractions times the window's pixel
    size; a button, axis, add or remove from a pad with no slot, and an add
    `SDL_OpenGamepad` refuses, queue nothing: "gfx: a finger keeps its id's
    low 31 bits at its window pixel, a pad event from no open slot or an
    unopenable pad queues nothing, and event_read refuses 9 words, saturates a
    place and masks a key's top bit" (`tests/gfx/triangle.c` pushes the SDL
    events itself with `SDL_PushEvent`, so it needs no touch screen or pad;
    the finger mask and scale, the slot test on each kind and the open
    failure were each mutated out and the check failed);
  - `nishgfx_event_read` (`:471`) hands the program an event as ten `int32_t`
    words and zeroes its copy first. It refuses fewer than ten words, or a
    null buffer, with -1 and writes nothing; it masks the key to 31 bits and
    rounds each place and motion to a whole number held to the `int32_t`
    range, NaN reading as 0: the 9-word refusal, the saturation and the key
    mask by the check above, the NaN and the null buffer by the repeat check.

  Untested, read only from the code (open finding GFX-10):
  - a gamepad takes one of `NISHGFX_PADS` (4) slots when it is added, and its
    events carry the slot, 0 to 3, never SDL's joystick id; an add for a pad
    that already has a slot, or with no slot free, queues nothing; a removal
    of a pad with a slot closes it and queues a disconnect. The bundled SDL
    is built without virtual joysticks, so no check opens a pad;
  - a touch event when `SDL_GetWindowSizeInPixels` fails is dropped (`:381`):
    no check makes that call fail on a live window;
  - `nishgfx_event_read` masks `out[2]` (button), `out[8]` and `out[9]`
    (sizes) to 31 bits and `out[3]` (modifiers) to 16. No SDL event reaches
    these masks with a wider value: a button, axis or slot is a `Uint8` or
    below 4, a finger id is masked at `event_take`, a size is held to 0 or
    above there, and `SDL_Keymod` is 16 bits. Removing any of the four
    changes nothing a check can see;
  - `nishgfx_events_wait` itself, `nishgfx_window_set_fullscreen` (`:489`,
    -1 for a null window or SDL's refusal) and
    `nishgfx_display_refresh_millihz` (`:494`, 0 for a null window, no
    display or no mode, and 0 for a rate not above 0 or past 4000 Hz) are run
    by no check: the triangle has no display mode to read and nothing to
    wake a wait it could not also poll.
- **wgpu-native's error messages**, through the uncaptured-error and
  device-lost callbacks (`on_lost` `:770`, `on_error` `:782`, set at `:799-803`). They are driver text of any length.
  `ring_push` (`:62`) keeps at most `NISHGFX_ERROR_MESSAGE_MAX` (255) bytes
  of each message and always ends it with a NUL. `ring_pop` (`:79`) writes at
  most the caller's `cap - 1` bytes and a NUL.

Everything else the shim takes is a value the program passed: a size, a
handle, a buffer and its length.

## Bounds

Each bound is pinned by a check in `tests/gfx.js`: all but the last by a line
`tests/gfx/triangle.c` prints, the last by a link of a module. Removing the
bound fails the check whose string is in the third column.

| Bound | Where | Check that fails without it |
| --- | --- | --- |
| The error ring holds 16 reports. A report past them is counted in `nishgfx_errors_dropped` and stores nothing | `ring_push` (`nish-gfx.c:67-68`) | "gfx: the device's error ring keeps 16 reports and counts the 4 past it as dropped" |
| A message keeps 255 bytes and ends with a NUL. A drain into `cap` bytes writes `cap - 1` and a NUL, and nothing past them | `ring_push` (`:65`), `ring_pop` (`:86-89`) | "gfx: an error message is kept to 255 bytes and drained to the caller's cap less its NUL" |
| A window's event ring holds 64 events, in order. A poll stops taking from SDL at 64, so the events past them wait in SDL's queue for the next poll and none is dropped; `event_push` still counts one that finds the ring full in `nishgfx_events_dropped` | `nishgfx_events_poll` (`:447`), `nishgfx_events_wait` (`:457`), `event_push` (`:320-327`) | "gfx: a window's event ring takes 64 events in order and leaves the 6 past it with SDL for the next poll, dropping none" |
| A pixel size SDL reports below zero reaches the program as 0, not as a `uint32_t` near 4 billion | `event_take` (`:371-372`) | "gfx: a resize SDL reports below zero reaches the program as 0" |
| A pipeline builder takes 16 vertex attributes and a bind group builder 16 entries; the 17th answers -1 | `nishgfx_pipeline_desc_attribute` (`:994`), `nishgfx_bind_group_desc_buffer` (`:1151`) | "gfx: the pipeline and bind group builders take 16 entries each and refuse the 17th" |
| An offscreen target of 0, or more than 16384, on a side is refused before wgpu-native sees it. That keeps `width * 4 * height` within 2^30 | `nishgfx_offscreen_create` (`:1490`) | "gfx: offscreen_create refuses 0 and 16385 a side and hands 16384 to the device" |
| `offscreen_read` into fewer than `width * 4 * height` bytes answers -1 and writes nothing | `nishgfx_offscreen_read` (`:1552`) | "gfx: offscreen_read refuses a buffer one byte short and leaves it untouched" |
| A texture of 0, or more than 16384 (`NISHGFX_TEXTURE_MAX`), on a side is refused before wgpu-native sees it, and a texture write of any length but `width * height * 4` answers -1. A sampler filter other than nearest or linear, a blend other than none or alpha and a vertex step other than vertex or instance are refused. A group from `nishgfx_bind_group_new` takes 16 distinct bindings; setting a binding again replaces its entry, and a 17th distinct one, at any of the four kinds, answers -1. An offscreen target binds as a texture does (S9): `nishgfx_bind_group_offscreen` refuses a null group or target and a 17th binding, and takes a binding given again. An offscreen target is made only in RGBA8Unorm or its sRGB twin, the four bytes a pixel the readback assumes: BGRA8Unorm is refused | `nishgfx_texture_create`, `nishgfx_texture_write`, `nishgfx_sampler_create`, `nishgfx_pipeline_desc_blend`, `nishgfx_pipeline_desc_step`, `group_entry`, `nishgfx_bind_group_offscreen`, `nishgfx_offscreen_create_format` | "gfx: the shim refuses a texture side of 0 or 16385, a texture write of the wrong length, an unnamed filter, blend or step, and a 17th binding, of a texture or an offscreen target, and an offscreen target in a format but RGBA8" |
| `nishgfx_buffer_new` builds its descriptor from three scalars and hands it to `nishgfx_buffer_create`, so it adds no route past that function's. A usage wgpu-native refuses is one validation report on the device's error ring, not an abort | `nishgfx_buffer_new` (`:880-884`) | "gfx: nishgfx_buffer_new builds a buffer from scalars that takes a write, and a bad usage is one validation report" |
| `nishgfx_buffer_read` and `nishgfx_buffer_read_f32` (S11) refuse, before any GPU work and with `dst` untouched: a NULL device, buffer or `dst` (-1), a length of 0 or off a multiple of 4 or an offset off a multiple of 4 (-3), a range past the buffer's end (-4), a length past `cap`, the bytes `dst` holds (-5), and a buffer made without CopySrc (-6). `nishgfx_buffer_read_f32` refuses a count whose bytes overflow 64 bits as past the buffer, and saturates a `cap` whose bytes would. The copy out of the staging buffer is `bytes`, which the -5 refusal keeps within `cap` | `buffer_read` (`nish-gfx.c:1734`), `nishgfx_buffer_read_f32` (`:1800`) | "gfx: nishgfx_buffer_read refuses a NULL, a 0 or unaligned length, a range past the buffer or past dst and a buffer without CopySrc, with dst untouched". Each of these was mutated out and the check failed: the NULL device, the NULL buffer and `dst`, the alignment, the range past the buffer, its `offset + bytes` wrap (a read of 2^64-4 bytes at 8 answers -4, not -5), the length past `cap`, the CopySrc refusal, the f32 count overflow and the f32 `cap` saturation (a `cap` of 2^62 floats reads 1 to 4) |
| A program that declares no `@nishgfx_` function links none of `runtime/gfx/`, SDL or wgpu-native. A string that names one is not a declaration | `callsGfx` (`src/run-cache.ts:181`), the `nishgfx_` read in `scripts/build.sh` | "gfx: a module that does not declare an @nishgfx_ function (plain\|defined\|after) links without runtime/gfx/ or its libraries" |

The readback's row copy reads at most `mapped` bytes and writes at most
`need`. The reason is in the comment above the loop (`:1597-1599`), and it
holds because `:1507` makes `padded_row` at least `width * 4`. No check fails
without it apart from the short-buffer refusal, and none fails without the
saturation of the two dropped counters (`:68`, `:322`), which takes 2^32
overruns to reach. Both are bounds read only from the code. So is
`buffer_read`'s -2 (`NISHGFX_READ_FAILED`): a lost device, a staging buffer
wgpu-native did not make and a map that failed or left no range each answer
it with a report on the device's error ring and `dst` untouched, and no check
reaches any of them, since nothing here loses a device or fails a map (GFX-6).

## std/gpu over the shim

`std/gpu` (WP89 S5) is the Nish library over these functions. It is not in
this record's scope; this section says what it adds in front of the shim.
Every argument it refuses answers an `Err` of kind `GPU_ERROR_USAGE` (5)
before the shim sees it: a side, title or entry name, a buffer's size, use,
offset or write past its end, a stride, topology, blend or attribute, a
texture's sides or write length, a filter, a group's index or binding, an
index format, a pipeline's vertex step, a draw's counts, first vertex and
first instance, a read's length, offset or range past its buffer, a take of
no floats, a compute entry name, a compute group's index or binding, and a
dispatch's counts (WP89 S11). `tests/gfx/errors.ts`
provokes each one and prints its answer, and each line is its own check,
`gfx: std/gpu answers "<line>"` (79 lines, in `GPU_ERROR_LINES` in
`tests/gfx.js`); removing a guard changes its line and fails that check.
The step guard in `std/gpu/pipeline.ts` and the first-vertex and
first-instance guard in `std/gpu/frame.ts` (WP89 S8) were mutated out and
their lines failed. Their copies in `pipeline.wasm32.ts` and
`frame.wasm32.ts` are run by `tests/gfx/web-guards.ts`, built for `wasm32`
and run under Node by `tests/gfx/web-guards.mjs` over a host that records
what std/gpu passes and refuses nothing, since `nish/page/gpu` refuses the
same values itself (GFX-9): "gfx: wasm32 std/gpu answers GPU_ERROR_USAGE for
a pipeline of step 3 and passes no step but 1 and 2 to a host that takes
any" and "gfx: wasm32 std/gpu answers GPU_ERROR_USAGE for a draw from first
vertex or first instance -1 and passes no first past 2^31 to a host that
takes any" each fail when its guard is removed.
Each S11 guard in `buffer.ts`, `pipeline.ts`, `texture.ts` and `frame.ts`
was mutated out and its `errors.ts` lines failed: the read guards and the
take guard each changed their own line (C still refuses a read std/gpu lets
through, with "the device refused the read's range"), and the compute bind
group binding, pass index and dispatch guards, which wgpu-native would abort
on, ended the program with exit 134. Their `wasm32` twins are run the same
way as GFX-9's, by `tests/gfx/web-compute-guards.ts` under
`tests/gfx/web-compute-guards.mjs`, a host that records every entry name,
group index, binding, dispatch count, read and take std/gpu passes and
refuses none of them. "gfx: wasm32 std/gpu answers GPU_ERROR_USAGE for an
empty compute entry point and passes none to a host that takes any", "gfx:
wasm32 std/gpu answers GPU_ERROR_USAGE for a compute bind group at index 4,
at binding -1 and a pass's group at index 4, and passes no index past 3 or
binding past 2^31 to a host that takes any", "gfx: wasm32 std/gpu answers
GPU_ERROR_USAGE for a dispatch of -1 or 65536 workgroups and passes no count
past 65535 to a host that takes any" and "gfx: wasm32 std/gpu answers
GPU_ERROR_USAGE for a read of 0 floats, at offset 2 or past the buffer's end
and a take of 0 floats, and passes none of them to a host that takes any"
fail when the twin guard they name is removed; each of the nine was mutated
out and its check failed.
`nishgfx_pipeline_desc_topology` keeps no guard of its own, so std/gpu's
("pipeline topology 3: 5 a topology is a GPU_TOPOLOGY_* value") is the
only one.

Two properties are read from the code and no check fails without them:

- Each of `Buffer.writeF32`, `writeU32` and `writeU16` passes its array's own
  length as the shim's `count` (`std/gpu/buffer.ts`), so a std/gpu caller
  cannot reach the read past an array that the trust model's `len` contract
  allows a direct caller of `nishgfx_queue_write`.
- A lost device answers `Err` of kind `GPU_ERROR_DEVICE_LOST` from
  `GpuContext.endFrame` and from every factory. No test loses a device, so
  this path is untested (GFX-6).
- `createComputePipeline` answers "the shader module did not compile", and
  `createComputeBindGroup` "the pipeline was not built", only for a shader or
  pipeline whose handle the device did not make, which a compiled WGSL
  reaches only on a lost device: untested, as GFX-6 is. `Buffer.readInto`'s
  "the device refused the read" (native) and "the page refused the read"
  (`wasm32`) answer a refusal std/gpu's own guards leave nothing to reach
  but the -2 above, so they are untested too.

## nish/page/gpu in the browser

On wasm32 the shim's place is taken by `runtime/page-gpu.mjs`: a program
built with `--target wasm32 --host std/gpu/web.ts` calls one host import per
std/gpu call, and every WebGPU object stays on the page in a `HostTable`, so
the module holds only small integers. What reaches these functions from
outside the page's own code is the module: every handle, count, offset and
window `[at, at + n)` into its memory is a number the module chose. A handle
no table holds throws a `RangeError` (`HostTable#check`, WH-6), which inside
an import stops the module. A window or size the page refuses queues a
validation error, `nish/page/gpu: <why>`, that the program reads as std/gpu
reads the shim's, and hands the browser nothing. The device's own errors are
queued the same way, from the moment the host is made.

Each bound below is pinned by a check in `tests/gfx/checks/web.js`, which
drives the host functions over a stand-in device that records every call.
Removing the bound fails the check whose string is in the third column; each
was mutated out and its check failed.

| Bound | Where | Check that fails without it |
| --- | --- | --- |
| A buffer, texture or pipeline-attribute window `[at, at + n)` reads only inside the module's memory: an `at` or `n` that is negative, fractional or past its end is refused | `windowOf`, used by `writeBuffer`, `gpuTextureWrite`, `gpuPipelineCreate` | "gfx: nish/page/gpu refuses a buffer write whose window runs past the module's memory"; "gfx: nish/page/gpu refuses a pipeline whose attribute window runs past the module's memory, and makes one in range"; "gfx: nish/page/gpu writes a texture only with exactly its width x height x 4 bytes, inside module memory"; for a negative or fractional value, "gfx: nish/page/gpu refuses a buffer write whose window has a negative or fractional at or n", "gfx: nish/page/gpu refuses a texture write whose window has a negative or fractional at" and "gfx: nish/page/gpu refuses a pipeline whose attribute window has a negative or fractional at or n" |
| A buffer write lands inside its buffer, at an offset that is a multiple of 4 | `writeBuffer` | "gfx: nish/page/gpu refuses a buffer write that reaches past the buffer's end or starts off a 4-byte boundary"; "gfx: nish/page/gpu refuses a buffer write at a negative offset" |
| An odd run of u16 is copied with one zero element after it, into a fresh array, and is refused when that padding reaches past the buffer | `writeBuffer` | "gfx: nish/page/gpu pads an odd run of u16 with a zero element and refuses one whose padding reaches past the buffer" |
| The error queue keeps 16 errors, oldest first; one that finds it full is counted in `dropped` and stores nothing | `errorQueue` | "gfx: nish/page/gpu keeps 16 queued errors, oldest first, and counts the rest as dropped" |
| A message is written as at most 255 UTF-8 bytes and a NUL, inside the window the program named | `gpuErrorNext` | "gfx: nish/page/gpu writes at most 255 bytes of a message and a NUL, inside its window" |
| A device's uncaptured errors are queued by kind (validation, out of memory, internal) | `createGpuHost` | "gfx: nish/page/gpu queues a device's uncaptured errors by kind" |
| A bind group takes 16 distinct bindings; binding one again replaces it, and a 17th answers -1 | `bind` | "gfx: nish/page/gpu refuses binding 17 in a bind group and rebinds a bound one" |
| No bind group is opened, or set on a pass, past index 3 | `gpuBindGroupCreate`, `gpuPassSetBindGroup` | "gfx: nish/page/gpu opens no bind group past index 3"; "gfx: nish/page/gpu refuses a vertex or index range past its buffer, an unknown index format and a bind group index past 3" |
| The page's one canvas is opened by one window at a time, and a width of 0 opens nothing (std/gpu refuses a height of 0 before the call) | `gpuWindowOpen`, `gpuWindowClose` | "gfx: nish/page/gpu opens its one canvas once at a time, for sides above 0" |
| A canvas is configured only in a format std/gpu names | `gpuSurfaceConfigure` | "gfx: nish/page/gpu configures no canvas in a format std/gpu does not name" |
| A buffer has a size above 0 and a multiple of 4, and its use is only vertex, index, uniform, storage, copy-src and copy-dst | `gpuBufferCreate` | "gfx: nish/page/gpu creates no buffer of size 0 or off a multiple of 4, and grants only vertex, index, uniform, storage, copy-src and copy-dst use" |
| A pipeline takes at most 16 attributes, a known target format, topology and vertex format, a blend of 0 or 1, a stride a multiple of 4 and at most 2048, non-empty entry points, attributes inside their stride and locations up to 15 | `gpuPipelineCreate` | `gfx: nish/page/gpu refuses a pipeline with <why>`, one check for each of "more than 16 attributes", "an unknown target format", "an unknown topology", "a blend other than 0 or 1", "a stride off a multiple of 4", "a stride past 2048", "an empty entry point", "an unknown vertex format", "an attribute read past its stride" and "a location past 15" |
| A texture write is exactly `width * height * 4` bytes; a texture has no side of 0; a sampler filter is nearest or linear | `gpuTextureWrite`, `gpuTextureCreate`, `gpuSamplerCreate` | "gfx: nish/page/gpu writes a texture only with exactly its width x height x 4 bytes, inside module memory"; "gfx: nish/page/gpu creates no texture with a side of 0"; "gfx: nish/page/gpu creates no sampler with a filter std/gpu does not name" |
| A vertex or index range lies inside its buffer, and an index format is u16 or u32 | `gpuPassSetVertexBuffer`, `gpuPassSetIndexBuffer` | "gfx: nish/page/gpu refuses a vertex or index range past its buffer, an unknown index format and a bind group index past 3"; "gfx: nish/page/gpu refuses a vertex or index range of a negative or fractional size" |
| A handle no table holds throws a `RangeError` instead of reaching the browser as `undefined` | `opt`, over `HostTable#get` | "gfx: nish/page/gpu throws a RangeError for a handle no table holds"; "gfx: nish/page/gpu throws a RangeError for a stale or unknown handle a host function reads", which passes stale, unknown, negative and fractional handles through `opt` in `gpuBufferWriteF32`, `gpuPassSetPipeline`, `gpuPassSetVertexBuffer` and `gpuTextureWrite` |
| Releasing a buffer destroys it; the device belongs to the page, so `gpuDeviceRelease` takes the handle and leaves the device to `runGpu`'s `close` | `gpuBufferDestroy`, `gpuDeviceRelease` | "gfx: nish/page/gpu destroys a buffer on release and leaves the device to the page" |
| A 0 handle, std/gpu's "none", answers the function's refusal (0, and -1 from `gpuSurfaceConfigure`, whose answer is a status) and calls nothing: no device call, no canvas call or size change, no queued error, no table change | `opt` and each host function | "gfx: nish/page/gpu answers its refusal for a 0 handle from every host function, and calls nothing", which calls every function `createGpuHost` returns with all arguments 0, except `gpuInstance` and `gpuWindowOpen`, which take no handle. It asserts the host has 54 functions, one per declaration in `std/gpu/web.ts`, so it fails when one is added without the count, and it starts the stand-in canvas at 7 x 5 so a write of the 0 it passes shows |
| A pipeline's vertex step is vertex or instance, and reaches WebGPU as `"vertex"` or `"instance"`; any other step (0, 3, -1, 1.5) makes no pipeline | `gpuPipelineCreate` | "gfx: nish/page/gpu refuses a pipeline whose step is neither vertex nor instance, and passes each step through as its WebGPU mode" |
| A draw's first vertex and first instance are whole numbers from 0 to 2^32 - 1, and reach `draw` unchanged | `gpuPassDraw` | "gfx: nish/page/gpu refuses a draw whose first vertex or first instance is negative, fractional or past a u32, and passes both through in range" |
| A read (S11) is of 1 or more whole floats, at an offset that is a whole multiple of 4 from 0, and inside its buffer; one that is not makes no staging buffer and no copy | `gpuBufferRead` | "gfx: nish/page/gpu refuses a read of 0, a negative or a fractional count of floats, at an unaligned offset or past the buffer's end, before it makes a staging buffer" |
| A take copies the oldest read, only once it has landed, and only into a window of 1 or more floats inside the module's memory whose length is that read's; a take of 0 floats or one past memory keeps the read, and one of another length drops it | `gpuReadTake` | "gfx: nish/page/gpu takes reads oldest first, only once each has landed, into the window it is given"; "gfx: nish/page/gpu refuses a take of 0 floats or one that fills past the module's memory, and keeps the read for the next take"; "gfx: nish/page/gpu refuses a take whose length is not the oldest read's, and drops that read" |
| A take of a read whose map failed answers -1, queues why and drops the read | `gpuReadTake` | "gfx: nish/page/gpu answers -1 for a take of a read whose map failed, queues why, and drops it" |
| A compute pipeline's entry point is not empty; a compute bind group is opened, and set on a compute pass, only at index 0 to 3; a dispatch is at most 65535 workgroups on each axis | `gpuComputePipelineCreate`, `gpuComputeBindGroupCreate`, `gpuComputePassSetBindGroup`, `gpuComputePassDispatch` | "gfx: nish/page/gpu refuses a compute pipeline with an empty entry point before the device sees it"; "gfx: nish/page/gpu refuses a compute bind group at index 4 and makes one at index 0"; "gfx: nish/page/gpu refuses a compute pass's bind group at index 4 and sets the one at 0"; "gfx: nish/page/gpu refuses a dispatch past 65535 workgroups on any axis and passes one of 65535" |
| `runGpu` destroys the device when the load, the entry or the wait for submitted work throws, since no caller holds it yet | `runGpu` | "gfx: nish/page/gpu's runGpu destroys the device when the load, the entry or the wait throws" |

A few guards are read from the code, because a later guard refuses the same
input and no check fails without them alone. In `gpuTextureWrite`, a negative
or fractional `n` is refused by the exact-size check (`n` must be
`width * height * 4`) whether or not `windowOf` refuses it; in `writeBuffer`, a
fractional offset is refused by the multiple-of-4 check; in
`gpuPipelineCreate`, a fractional `n` is refused by the multiple-of-3 check. `gpuErrorNext` writes a
message only when its window holds at least one byte (`n > 0`); without it,
the write into a zero-length subarray is a no-op. `gpuPipelineCreate`
refuses an attribute word count off a multiple of 3; without it, the word
left over is `undefined` and the vertex-format check refuses it ("gfx:
nish/page/gpu refuses a pipeline with a word count off a multiple of 3"
passes either way). Removing `gpuPipelineCreate`'s own refusal of a window
`windowOf` refused does not fail a named check: the pipeline then reads the
null window and throws a `TypeError` in an earlier pipeline check, which stops
the gfx section with exit 1. In `gpuReadTake`, the guards on the take's window
(`windowOf`'s null), on the read having landed and on its failure each fail
only "gfx: tests/gfx/checks/compute.js runs its read checks in a child and
reports each" when removed: the child throws on the bad take before it
reports, so the guard is caught, but by that check and not by a named one.

The page draws in headless Chromium: "gfx: the browser triangle runs to 0
over nish/page/gpu with no device error" and the pixel checks after it build
`tests/gfx/web-triangle.ts` for wasm32 and compare its frame with
`examples/gfx/triangle.ts`'s reference pixels (`tests/gfx/chromium.js`). In
a container, Chromium's SwiftShader adapter loses the device as soon as a real
canvas or `OffscreenCanvas` context is configured ("A valid external
Instance reference no longer exists"), so the harness hands `runGpu` a
stand-in canvas whose context presents into a texture the page owns. The
device, the queue and every object made from them are Chromium's; the canvas,
its `GPUCanvasContext` and its presentation are the stand-in's, so
`gpuSurfaceConfigure` and the surface's texture are not run against a real
canvas by any check.

## nish/gfx over std/gpu

`nish/gfx` (WP89 S8) stages a game's input, textures, pixels and sprites in
fixed module arrays before std/gpu sees them. What reaches it from outside
the program is the window system's input: on a native build each record
`nishgfx_event_read` hands it ([above](#what-reaches-the-shim-from-outside)),
and on `wasm32` each record `nish/page/gfx` writes into its ring. Both arrive
through `gfxPushWindowEvent` or `gfxPushInput`, which check every index they
take from the record against its array before it is used.

`tests/gfx/bounds.ts` drives each bound with no GPU and no window and prints
one line a rule, and each line is its own check, `gfx: nish/gfx's staging
bounds hold: <rule>` (`BOUNDS_LINES` in `tests/gfx/checks/game.js`). Each
guard below was mutated out. Where removing it leaves an index the compiler
cannot prove in range, `tests/gfx/bounds.ts` no longer builds (it is linked
under the default `--deny-panics`), which fails every one of these checks;
otherwise its line changes.

| Bound | Where | Check that fails without it |
| --- | --- | --- |
| The input ring holds `GFX_INPUT_EVENTS` (256) records; a record that finds it full is refused whole, and one read empties it | `gfxPushInput` | "gfx: nish/gfx's staging bounds hold: the input ring takes 256 of 300 key records, refusing the rest whole, and one read empties it" |
| A window record shorter than 10 words is refused before any word is read | `gfxPushWindowEvent` | "gfx: nish/gfx's staging bounds hold: gfxPushWindowEvent refuses a window record shorter than 10 words" (without it, the build is refused) |
| `touch(i)` and `pad(i)` answer `null` below 0 and past the last slot | `GfxInput.touch`, `GfxInput.pad` | "gfx: nish/gfx's staging bounds hold: GfxInput.touch and GfxInput.pad answer null below 0 and past the last slot, and a slot in range" (without either, the build is refused) |
| A finger takes one of `GFX_TOUCHES` (10) slots; a finger down with every slot held is not kept | `gfxPushInput` | "gfx: nish/gfx's staging bounds hold: eleven fingers down fill the 10 touch slots and the eleventh is not kept" (without it, the build is refused) |
| A pad record naming a pad outside 0 to 3, a button outside 0 to 14 or an axis outside 0 to 5 is dropped | `gfxPushInput` | "gfx: nish/gfx's staging bounds hold: a pad record naming pad 4 or -1, button 15 or -1, or axis 6 is dropped, and one in range is kept" (without the pad or axis test, the build is refused; without the button test, a button of 15 sets bit 15 and the line reads `buttons -2147434496`) |
| A quit and a resize are written straight to the input state, not queued, so a full ring cannot hold back the window's close or its size; a key, mouse button, touch or pad button release, a pad disconnect or a pad connect the full ring refuses is kept and sent at the next read ahead of new records, so nothing is left held; a pad's connect replaces its kept disconnect, so a pad unplugged and plugged in on a full ring reads connected | `gfxPushWindowEvent`, `gfxHoldRecord`, `GFX_UNRELEASED` | "gfx: nish/gfx's staging bounds hold: with the input ring full, a window quit and resize still reach the next read, and the key, mouse, touch and pad button releases the ring refuses are kept", "gfx: nish/gfx's staging bounds hold: the releases a full ring refused arrive at the read after it: the key is up, the mouse release is an event, the finger is gone and the still-connected pad's button is up" (the pad stays connected, so it fails with the pad button's hold removed) and "gfx: nish/gfx's staging bounds hold: a pad unplugged and plugged in on a full ring reads connected after the next read, and one unplugged on a full ring reads connected with its button down, then gone" (fails with the connect's hold removed) |
| A native key down SDL marks as a repeat reaches the game as `ACTION_REPEAT`, not as a second press | `gfxPushWindowEvent` | "gfx: nish/gfx's staging bounds hold: a native key down SDL marks as a repeat reads ACTION_REPEAT, and a first one ACTION_PRESS" |
| A texture has sides of 1 to 4096 and exactly `width * height * 4` bytes; ids 1 to 255 are given and the 256th add is refused | `gfxAddTexture` | "gfx: nish/gfx's staging bounds hold: gfxAddTexture refuses a side of 0 or 4097 and a byte count not width*height*4, gives ids 1 to 255, and refuses the 257th texture" (without the table-full test, the build is refused) |
| An update names a given id and has the texture's byte count | `gfxUpdateTexture` | "gfx: nish/gfx's staging bounds hold: gfxUpdateTexture refuses id 0, id 256 and bytes of another size" (without the id test, the build is refused) |
| A frame of pixels copied into `GFX_FRAMEBUFFER` (where no runner takes the buffer; lent frames are below, under native-size rendering) has sides of 1 to 960 by 1 to 540, `GFX_FRAMEBUFFER`'s own, and none past the window's device pixels once a runner has written them, from a buffer at least that long | `gfxPresent`, `gfxPresentPixels`, `gfxFrameFits` (`std/gfx/framebuffer.ts`) | "gfx: nish/gfx's staging bounds hold: gfxPresent and gfxPresentPixels take 1 to 960 by 1 to 540 and no side past the window: an 800x400 window takes an 800x400 buffer and refuses 801x1, 1x401, a side of 0 and a buffer shorter than the size" |
| A batch stages `GFX_MAX_SPRITES` (16384) sprites and drops the rest, counting them in `dropped`; a sprite whose texture is outside 0 to 255 is dropped | `SpriteBatch.draw`, `SpriteBatch.rect` | "gfx: nish/gfx's staging bounds hold: a SpriteBatch stages 16384 sprites and drops the 16385th, and drops a sprite of texture -1 or 256" (without the cap, the build is refused) |

`std/gfx.ts` itself is not measured by `tests/std-panics.json`: it imports
`std/gpu/sys.ts`, whose SDL3 and wgpu-native functions a `--link` build needs
the libraries for (NL2733), so it is listed under `unmeasured` like the rest
of std/gpu. Its panic sites are proved only through a program that imports
it, under the default `--deny-panics`: "gfx: examples/gfx/sprites.ts links
natively" and "gfx: examples/game-starter/native.ts links natively" fail on an
unproven site in any module they reach (both skip when SDL3 and wgpu-native
are not installed).

## nish/gfx's performance layer (S9)

WP89 S9 adds dynamic resolution (`nish/gfx/scale` and the scene target in
`std/gfx.ts`), the present mode and the sprite and idle benches. What reaches
it from outside the program is the window's size, through a resize, which
sets the scene target's sides, and the clock, whose frame times set the
scale. `tests/gfx/scale.ts` drives the controller with no GPU and prints one
line a rule, each its own check, `gfx: nish/gfx/scale: <rule>`
(`SCALE_LINES` in `tests/gfx/checks/perf.js`); `tests/gfx/scale-offscreen.ts`
and `tests/gfx/scale-window.ts` draw with it.

| Bound | Where | Check that fails without it |
| --- | --- | --- |
| The scale stays between `minScale` and `maxScale`; a NaN bound is its default, a bound below a step is a step and a `minScale` above `maxScale` is `maxScale` | `gfxScaleBound`, `ScaleController` | "gfx: nish/gfx/scale: NaN bounds are the defaults, a minScale above maxScale is maxScale, a bound below a step is a step, a zero rate is 60 Hz" and "gfx: nish/gfx/scale: a load no scale fits stops at minScale and stays" |
| A frame time of 0 or NaN is not a frame, so it cannot move the scale | `ScaleController.observe` | "gfx: nish/gfx/scale: a zero or NaN frame time is not a frame" |
| A side drawn at a scale is at least 1, so the scene target is never 0 wide | `ScaleController.side` | "gfx: nish/gfx/scale: a side at a scale rounds down and is at least 1" |
| A resize remakes the scene target at the new size, so a frame never draws into a target of the old one | `runApp`'s scene target | "gfx: a window resize remakes the dynamic-resolution scene at the new size" |
| A frame is drawn only once the scene target matches the last drained size (`gpu.width` and `gpu.height`): a resize drained with a frame due remakes the target before that frame, so it is never drawn at the old size and stretched. A resize the window system makes after the drain and before the surface is acquired is not seen until the next drain, so that one frame is still drawn at the old size (GFX-12) | `runApp`'s `stale` guard | "gfx: the frame that sees a resize is drawn at the new size, so the tile's edge stays sharp at column 24" (column 24 reads 113 with the guard removed) |
| On an sRGB window the scene target is sRGB too and the upscale passes its texels through, so dynamic resolution shows a colour as the direct path does, not decoded twice | the scene format and the upscale shader in `std/gfx.ts` | "gfx: on an sRGB window a mid-grey reads the same with dynamic resolution as without, within 3" (the grey reads 128, not 187, with the old decode) |
| The upscale samples only the drawn part of the scene target, so nothing past it reaches the window | the upscale's texture window in `std/gfx.ts` | "gfx: nish/gfx dynamic resolution: at 0.75 a sprite reaching the scene's edge stays white to the frame's last column and row, with nothing past the scene blended in" |
| A `GFX_RUN_WAIT_EVENTS` app sleeps in `nishgfx_events_wait` with no timeout: at most 100 ms of CPU over 10 idle seconds. With the timeout set to 0 it spent 9,850 ms | `runApp`'s wait | "gfx: bench/gfx-idle: a waiting app spends at most 100 ms of CPU over 10 idle seconds" |
| A frame of 10,000 sprites leaves no arena bytes behind, so a long game does not grow its arena a frame at a time | `SpriteBatch.end`, the frame's message buffer | "gfx: bench/gfx-sprites: a frame of 10,000 sprites leaves no arena bytes behind" |

`std/gfx.wasm32.ts` reads none of `sceneResizes`, `presentMode` and
`refreshHz`: "gfx: std/gfx.wasm32.ts declares sceneResizes, presentMode and
refreshHz and never reads them". Since S19 the page scales as the native loop
does: the twin hands `dynamicResolution` and its bounds to the page through
GFX_APP and draws a frame at the page's `frameScale()`, "gfx: std/gfx.wasm32.ts
hands dynamicResolution and its bounds to the page through GFX_APP and reads
them nowhere else" and "gfx: std/gfx.wasm32.ts draws a frame at the page's
frameScale() under dynamicResolution and at 1 without it". The page's
`ScaleController` is a port of `nish/gfx/scale`'s, and `createGfxLoop` drives
it: "gfx: nish/page/gfx's createGfxLoop with dynamicResolution: 300 frames
forced to 100 ms lower the scale below 1, and render's active sides follow
it", "gfx: nish/page/gfx's createGfxLoop with dynamicResolution: the slowed
scale is the one the frame wrote to GFX_APP for frameScale()" and "gfx:
nish/page/gfx's createGfxLoop with dynamicResolution: 1200 frames forced to
1 ms then raise it back to 1 at the full 960x540" each fail with the
controller taken out of the loop. The loop times a frame to its
`onSubmittedWorkDone`: "gfx: nish/page/gfx's createGfxLoop with workDone: a
timed controller lowers the scale below 1 when each frame's work settles 100
ms after its start on the clock" leaves the scale at 1 with the settle's
`observe` removed. A frame queued behind another is timed from that one's
settle: "gfx: nish/page/gfx's createGfxLoop with workDone: a frame queued
behind another is timed from that one's settle, so two 10 ms frames in flight
read 10 ms, not 20" reads 11 ms smoothed when timed from the frame's start.
The loop keeps at most `framesInFlight` frames unsettled: "gfx: nish/page/gfx's
createGfxLoop with workDone draws framesInFlight (2) frames on a queue that
never finishes, then counts each later turn as a wait" draws all 10 turns
with that gate removed, and "gfx: nish/page/gfx's createGfxLoop with workDone:
a workDone that rejects frees its frame's slot, so ten turns each draw a frame
and none waits" draws 2 and waits 8 with the rejection's settle removed.
`startGfx` passes the device queue's `onSubmittedWorkDone` as `workDone`, and
stops the game with an `onError` when the device is lost. The gate waits on
any `workDone` that does not settle; whether a browser settles a lost
device's `onSubmittedWorkDone` is unverified, so the loss handler stops the
game either way. All three are source pins, read with startGfx's line
comments taken out: "gfx: nish/page/gfx's startGfx hands its loop the device
queue's onSubmittedWorkDone as workDone" fails with that argument removed
from its `createGfxLoop({...})` call; "gfx: nish/page/gfx's startGfx stops
the game and calls onError when the device is lost, unless it stopped first"
fails with the handler's `!stopped` test, `stop()`'s `stopped = true` or its
`if (stopped) return` removed; "gfx: nish/page/gfx's startGfx reports an
error through onError or the console even when stop() throws" fails with
`fail()`'s `finally` or the handler's `.catch` report removed. No check yet
loses a device under a running game; that is GFX-21. Its bounds are the same `minScale` and
`maxScale` rules, held by `scaleBound`; no check replays tests/gfx/scale.ts's
cases against the page's copy, so a drift between the two is GFX-12's kind:
read only from the code. The two bounds read only from the code are GFX-12; the refresh rate the
controller budgets against, and the sRGB check's reach, are GFX-13.

## The demo harness (S12)

WP89 S12 adds `examples/gfx/demos/harness.ts` and `hud.ts`, and to `nish/gfx`
the getters `frameScale`, `framePresentMode`, `frameRefreshHz`,
`adapterName` and `stopApp`, and to the shim `nishgfx_adapter_name`. What
reaches them from outside the program is the command line, which the
harness reads only into numbers, refusing a malformed one, and the
adapter's name, which wgpu-native reports. Each bound below was mutated out
and the check it names failed; for the third row that check is the native
link of `tests/gfx/harness-stats.ts`, which the compiler refuses.

| Bound | Where | Check that fails without it |
| --- | --- | --- |
| `nishgfx_adapter_name` copies at most `cap - 1` bytes of the name and a NUL, and writes nothing past `cap` | `nishgfx_adapter_name` (`nish-gfx.c:1814-1822`, the clamp at `:1822`) | "gfx: nishgfx_adapter_name into a cap of 4 copies 3 bytes of the name and a NUL, and writes nothing past the cap" and "gfx: nishgfx_adapter_name into a cap of 1 copies only the NUL" |
| A null adapter, a null buffer and a cap of 0 answer -1 and write nothing | `nishgfx_adapter_name` (`:1815`) | "gfx: nishgfx_adapter_name answers -1 and writes nothing for a cap of 0, a null adapter and a null buffer" |
| `adapterName(out)` copies at most `out.length` bytes, from the name `std/gfx` holds | `adapterName` (`std/gfx.ts:370`) | "gfx: tests/gfx/harness-stats.ts links natively": with the bound gone the write into `out` is an index the prover cannot discharge, and the no-panic link of the test that calls it is refused at compile time. "gfx: adapterName copies a name of 5 to 256 bytes whole, and only its first 4 bytes into a 4-byte buffer" pins the copy's length but is never reached by that mutation |
| `stopApp` ends `runApp`'s loop after the turn's present, so `--bench SECONDS` ends a run with no frame limit | the `GFX_STOP` read in `runApp`'s loop (`std/gfx.ts:1321`) | "gfx: --bench 1 with no frame limit ends the loop through stopApp, runs to 0 within 30 s and prints its line" |
| A draw of the harness and the HUD holds more than 0 and at most 536 arena bytes while it runs (`drawArenaBytes`), on Linux (lavapipe) and macOS (Metal): CI's gfx job runs the check on both, and 536 is the Linux figure | what the game and `hudDraw` make each draw; `demoFrame` and `demoFrameEnd` read `Arena.mark` inside the draw, before its scope frees them | "gfx: a draw of examples/gfx/demos/sprites.ts with the HUD shown holds more than 0 and at most 536 arena bytes between demoFrame and demoFrameEnd (drawArenaBytes)" |
| A missing or out-of-range `--bench`, `--time`, `--frames` or `--size` value is refused (a flag, an empty string or NaN in its place is no number, and an infinity is past every range; `--bench` and `--time` outside 0 to 86400 seconds, `--frames` outside 0 to 2147483647 or not whole, a `--size` side outside 1 to 16384): a line on stderr, exit 2, nothing on stdout | `demoArgs`, and `main`'s exit in `examples/gfx/demos/sprites.ts` | "gfx: a malformed --bench, --time, --frames or --size value (NaN, empty, infinite, negative, past 86400 seconds, a flag, missing, 320X200, 0x0, a side past 16384, a fraction of a draw) exits 2 with a line on stderr" |
| A draw of `examples/gfx/demos/raymarch.ts` with the HUD shown holds more than 0 and at most 48 arena bytes while it runs, over 600 frames with the camera flying under scripted keys, mouse drags and touch drags (`--drive`), and a frame leaves none behind, on Linux (lavapipe); the run picks a preset by key, starts a mouse drag and turns the view by touch, each counted by `raymarchCount` in the branch of `raymarchInput` that does it (a touch in the steps that turn the view, not the one that sets it down), and builds whose keys pick no preset, whose left press starts no drag or whose held touch turns nothing each read events and count 0 of that path; its step and scene hooks each hold 0 arena bytes at their end (`--held`): its uniforms, path and presets live in `raymarch-scene.ts`'s module typed arrays. What std's `gfxReadInput` makes for a step is freed by the loop each frame and is not counted against the hooks. A build whose frame makes a second `SpriteBatch` and `Camera2D` holds more than 48 in a draw, and builds whose step or scene hook makes a string list hold more than 0 there. The checks assert only those bounds; the figures the recorded run printed and no check asserts are `gfxReadInput`'s 1440 bytes a step, the second batch's 96 and the scene list's 16 | `raymarchCamera`, `raymarchDraw`, `raymarchInput` and `raymarchCount`; `step`, `scene` and `frame` in `raymarch.ts` | "gfx: 600 frames of examples/gfx/demos/raymarch.ts with the HUD under scripted input leave no arena bytes behind (allocsPerFrame 0) and a draw holds more than 0 and at most 48 arena bytes (drawArenaBytes)" and "gfx: 600 frames of examples/gfx/demos/raymarch.ts under scripted input pick a preset by key, start a mouse drag and turn the view by touch, each counted in raymarch-scene.ts's branch that does it, the --drive script reaching its end, and its step and scene hooks each hold 0 arena bytes at their end (--held)", against "gfx: examples/gfx/demos/raymarch.ts with its keys no longer picking a preset reads input events and counts 0 key picks (--held keyPicks), so the count is the branch's and not the events'", "gfx: examples/gfx/demos/raymarch.ts with its left-button press no longer starting a drag counts 0 mouse drags (--held mouseDrags), so the count is the branch's and not the events'", "gfx: examples/gfx/demos/raymarch.ts with a held touch no longer turning the view counts 0 touch steps (--held touchSteps), so the count is the turn's and not the touch's", "gfx: examples/gfx/demos/raymarch.ts with a second SpriteBatch and Camera2D in its frame holds more than 48 arena bytes in a draw (drawArenaBytes)", "gfx: examples/gfx/demos/raymarch.ts with a string list made in its step hook holds more than 0 arena bytes there (--held stepArenaBytes)" and "gfx: examples/gfx/demos/raymarch.ts with a string list made in its scene hook holds more than 0 arena bytes there (--held sceneArenaBytes)" |
| A `--scale` outside 0.25 to 1 or a `--preset` not 1, 2, 3 or 4 is refused, and so is either flag with no value or a value that does not read as a number (`0.5abc`, `3x`): a line on stderr, exit 2, no `--bench` line. With the preset's range check gone, `--preset 5` draws and exits 0 | `main` in `examples/gfx/demos/raymarch.ts`, `numberOf` in `examples/gfx/demos/harness.ts` | "gfx: examples/gfx/demos/raymarch.ts --scale 0.1 (out of its range) exits 2 and draws nothing", "gfx: examples/gfx/demos/raymarch.ts --preset 5 (out of its range) exits 2 and draws nothing", the same for `--scale 0.5abc` and `--preset 3x` (malformed), "gfx: examples/gfx/demos/raymarch.ts --scale with no value exits 2 and draws nothing" and its `--preset` twin, against "gfx: examples/gfx/demos/raymarch.ts with its preset range check gone draws at --preset 5 and exits 0" |
| A `--count` of `examples/gfx/demos/swarm.ts` outside 1 to 1048576 (`SWARM_MAX`, the length of every array `swarm-sim.ts` holds) or not whole, and a `--threads` but 1, is refused: a line on stderr, exit 2, nothing on stdout, before the GPU opens | `main` in `examples/gfx/demos/swarm.ts` | "gfx: a malformed --count or --threads value of examples/gfx/demos/swarm.ts (0, past 1048576, a fraction, NaN, empty, missing, --threads 2) exits 2 with one line on stderr and nothing on stdout" |
| A draw of `examples/gfx/demos/swarm.ts` holds more than 0 and at most 48 arena bytes while it runs, over 300 frames that step 20000 boids live, and a frame leaves none behind: the camera and the batch are the draw's, and one `Sprite` is reused for every boid. A parallel step's scratch lives in an arena its `using` scope frees, so the 300 frames' net growth is 0 (allocsPerFrame 0) | the frame in `examples/gfx/demos/swarm.ts`; `swarmStep`'s scratch arena in `swarm-sim.ts` | "gfx: 300 frames of examples/gfx/demos/swarm.ts stepping 20000 boids live leave no arena bytes behind (allocsPerFrame 0) and a draw holds more than 0 and at most 48 arena bytes (drawArenaBytes)", and "gfx: a frame of examples/gfx/demos/swarm.ts that keeps a string holds more than 48 arena bytes a draw over 300 live frames" for the mutation |
| A `--scale` of `examples/gfx/demos/terrain.ts` outside 1/8 to 1, a `--frame-ms` or `--frame-work` not more than 0 and up to 1000, a `--frame-stall` that is not `MS/EVERY` with MS more than 0 up to 1000 and EVERY a whole 2 to 1000, and a `--frame-cost` that is not `FULL` or `FULL/AT/LATER` with FULL and LATER more than 0 up to 1000 and AT a whole 1 to 100000, or any of them with no value, is refused: a line on stderr, exit 2, nothing on stdout, before the GPU opens. Each bound has a case on each side: `--scale` 0.1 and 0.124, `--frame-stall` 1001/7 and 5/1001, `--frame-cost` 0, 1001, 40/60, 40/0/80, 40/100001/80, 40/1.5/80, 40/60/0 and 40/60/1001 | `main` in `examples/gfx/demos/terrain.ts` | "gfx: a malformed --scale, --frame-ms, --frame-work, --frame-stall or --frame-cost value of examples/gfx/demos/terrain.ts (below its least or past its top on each side, NaN, missing, too few parts or a fraction for a count) exits 2 with one line on stderr and nothing on stdout" |
| A draw of `examples/gfx/demos/terrain.ts` at 64x36 and `--scale 1` holds more than 0 and at most 10240 arena bytes while it runs, over 300 frames, and a frame leaves none behind (allocsPerFrame 0): the bands' answers, their list, the batch and the camera live in the frame's scope, which frees them when the draw returns. The bound is pinned at 64x36 because `Arena.mark()` is an address: a draw that spans two arena chunks reads as their distance, not its size | the frame in `examples/gfx/demos/terrain.ts`; `terrainRender` in `terrain-sim.ts` | "gfx: 300 frames of examples/gfx/demos/terrain.ts at 64x36 leave no arena bytes behind (allocsPerFrame 0) and a draw holds more than 0 and at most 10240 arena bytes (drawArenaBytes)", and "gfx: a frame of examples/gfx/demos/terrain.ts that grows a string holds more than 10240 arena bytes a draw over 300 frames at 64x36" for the mutation (12340 in the recorded run; the demo held 9800) |
| A draw of `examples/gfx/demos/diorama.ts` with the HUD shown holds more than 0 and at most 48 arena bytes while it runs, over 600 frames under scripted keys, mouse drags, touch drags, a touch walk and taps (`--drive`), and a frame leaves none behind, on Linux (lavapipe); the run reaches every input path, and its step and scene hooks each hold 0 arena bytes at their end (`--held`): its uniforms and camera live in `diorama-scene.ts`'s module typed arrays, and the cards' order is ranked on the GPU into a storage buffer, the run making one storage and one compute shader in all (`--held storages`, `computes`). A build whose frame makes a second `SpriteBatch` and `Camera2D` holds more than 48 in a draw, builds whose step or scene hook makes a string list hold more than 0 there, and a build whose scene hook makes a storage makes more than one. The checks assert only those bounds; the figures the recorded run printed and no check asserts are `gfxReadInput`'s 1504 bytes a step, the second batch's 96, and the scene and step lists' 16 | `dioramaStep` and `dioramaDraw`; `step`, `scene` and `frame` in `examples/gfx/demos/diorama.ts` | "gfx: 600 frames of examples/gfx/demos/diorama.ts with the HUD under scripted input leave no arena bytes behind (allocsPerFrame 0) and a draw holds more than 0 and at most 48 arena bytes (drawArenaBytes)" and "gfx: 600 frames of examples/gfx/demos/diorama.ts under scripted input step 600 times, run every input path (Space, an arrow, a mouse drag, a touch drag, a touch walk and a tap), and its step and scene hooks each hold 0 arena bytes at their end (--held)" and "gfx: 600 frames of examples/gfx/demos/diorama.ts under scripted input make one storage and one compute shader, in setup (--held storages, computes)", against "gfx: examples/gfx/demos/diorama.ts with a second SpriteBatch and Camera2D in its frame holds more than 48 arena bytes in a draw (drawArenaBytes)", "gfx: examples/gfx/demos/diorama.ts with a string list made in its step hook holds more than 0 arena bytes there (--held stepArenaBytes)" and "gfx: examples/gfx/demos/diorama.ts with a string list made in its scene hook holds more than 0 arena bytes there (--held sceneArenaBytes)" and "gfx: examples/gfx/demos/diorama.ts with a storage made in its scene hook makes more than one (--held storages)" |
| A `--view` not `3d`, `blend` or `2d`, a `--scale` outside 0.25 to 1 or one that does not read as a number (`0.5abc`), and either flag with no value are refused: a line on stderr, exit 2, no `--bench` line; so is `--drive` at a step rate of `DRIVE_WAIT` (80) or more, whose blend would land inside its wait. With the scale's range check gone `--scale 0.1` draws and exits 0, and with the view's name check gone `--view bogus` does; each run passes only the flag under test, with no other `--scale` | `main` in `examples/gfx/demos/diorama.ts`, `numberOf` in `examples/gfx/demos/harness.ts` | "gfx: examples/gfx/demos/diorama.ts --view bogus (unknown) exits 2 and draws nothing", "gfx: examples/gfx/demos/diorama.ts --scale 0.1 (out of its range) exits 2 and draws nothing", "gfx: examples/gfx/demos/diorama.ts --scale 0.5abc (malformed) exits 2 and draws nothing", "gfx: examples/gfx/demos/diorama.ts --view with no value exits 2 and draws nothing", "gfx: examples/gfx/demos/diorama.ts --scale with no value exits 2 and draws nothing" and "gfx: examples/gfx/demos/diorama.ts --drive at 120 steps a second, past its DRIVE_WAIT, exits 2 and draws nothing", against "gfx: examples/gfx/demos/diorama.ts with its --scale range check gone draws at --scale 0.1 and exits 0" and "gfx: examples/gfx/demos/diorama.ts with its --view name check gone draws at --view bogus and exits 0" |
| A draw of `examples/gfx/demos/shrine.ts` with the HUD shown holds more than 0 and at most 48 arena bytes while it runs, over 240 frames at 64x36, one round of `--drive`'s scripted keys, dash and click to move, and a frame leaves none behind, on Linux (lavapipe); the run steps 240 times and its step and scene hooks each hold 0 arena bytes at their end (`--held`): its uniforms, camera and wanderer live in `shrine-scene.ts`'s module typed arrays, the cards' positions are worked out in the shaders from those uniforms, and their order is ranked on the GPU into a storage buffer, the run making one storage and one compute shader in all (`--held storages`, `computes`). A build whose frame makes a second `SpriteBatch` and `Camera2D` holds more than 48 in a draw, builds whose step or scene hook makes a string list hold more than 0 there, and a build whose scene hook makes a storage makes more than one. The checks assert only those bounds; the figures the recorded run printed and no check asserts are the second batch's 96 bytes, the scene and step lists' 16 and the storage mutant's 8 | `shrineStep` and `shrineDraw` in `examples/gfx/demos/shrine-scene.ts`; `shrineRunTick`, `shrineRunScene` and `shrineRunFrame` in `examples/gfx/demos/shrine-run.ts` | "gfx: 240 frames of examples/gfx/demos/shrine.ts with the HUD under scripted input leave no arena bytes behind (allocsPerFrame 0) and a draw holds more than 0 and at most 48 arena bytes (drawArenaBytes)", "gfx: 240 frames of examples/gfx/demos/shrine.ts under scripted input step 240 times, and its step and scene hooks each hold 0 arena bytes at their end (--held)" and "gfx: 240 frames of examples/gfx/demos/shrine.ts under scripted input make one storage and one compute shader, in setup (--held storages, computes)", against "gfx: examples/gfx/demos/shrine.ts with a second SpriteBatch and Camera2D in its frame holds more than 48 arena bytes in a draw (drawArenaBytes)", "gfx: examples/gfx/demos/shrine.ts with a string list made in its step hook holds more than 0 arena bytes there (--held stepArenaBytes)", "gfx: examples/gfx/demos/shrine.ts with a string list made in its scene hook holds more than 0 arena bytes there (--held sceneArenaBytes)" and "gfx: examples/gfx/demos/shrine.ts with a storage made in its scene hook makes more than one (--held storages)" |
| A `--view` of `examples/gfx/demos/shrine.ts` not a whole number from 0 to 4 or not a number (`1x`), a `--scale` outside 0.25 to 1 or not a number (`0.5abc`), and either flag with no value are refused: a line on stderr, exit 2, nothing on stdout; so is `--drive` at a step rate of `DRIVE_WAIT` (80) or more, whose walk to the click would not land inside its round. Each run passes only the flag under test | `main` in `examples/gfx/demos/shrine.ts`, `numberOf` in `examples/gfx/demos/harness.ts` | "gfx: examples/gfx/demos/shrine.ts --view 9 exits 2 with its reason on stderr and nothing on stdout" and its `--view 1x`, `--scale 0.1`, `--scale 0.5abc`, `--view` (no value) and `--scale` (no value) twins, and "gfx: examples/gfx/demos/shrine.ts --drive at 120 steps a second, past its DRIVE_WAIT, exits 2 and draws nothing" |

The `drawArenaBytes` row's mutation made `hudDraw` give the batch a new
`Camera2D`: the camera outlives `hudDraw` in the draw's batch, the draw
holds 584 bytes, and the check fails. It sees only what lives into the
draw's own scope: a callee's temporary that dies with the callee (a
`Float64Array(8)` local to `hudDraw`, which was the first mutation tried
and passed) is freed by the callee's own arena scope, or put on the stack,
before `demoFrameEnd` reads the mark.

`allocsPerFrame`, the arena bytes a frame leaves behind (the growth of the
mark at `demoFrame` across the timed draws), is checked to be 0 by "gfx: a
frame of examples/gfx/demos/sprites.ts with the HUD shown leaves no arena
bytes behind (allocsPerFrame 0)". It is not a row: no mutation of the demo
raises it. The draw's arena scope frees what the draw made when it
returns, and the two ways to keep an allocation past the frame (a
top-level `let`, a module-level `string[]`) are refused at compile time, so
the guard is the compiler's.

`std/gfx.wasm32.ts`'s `stopApp` does nothing and its getters answer 1, 0, 0
and 0: the browser's loop is the page's. No check reads them on `wasm32`.

## nish/page/gfx in the browser

On `wasm32`, `runtime/page-gfx.mjs` takes the browser's input and the
module's sprite runs. The browser's events come from outside the page's
code; the runs are numbers the module wrote. Each bound below is pinned by a
check in `tests/gfx/checks/game.js` that drives the page's functions with a
stand-in ring, canvas and `navigator`, and each was mutated out and its check
failed.

| Bound | Where | Check that fails without it |
| --- | --- | --- |
| A sprite run is drawn only with a texture of 0 to 255, a first of 0 or above, a count above 0 and an end within 16384; a run count past the array reads no word past it | `frameRuns` | "gfx: nish/page/gfx's frameRuns keeps a run only with a texture 0 to 255, a first of 0 or above, a count above 0 and an end within 16384, and reads no word past its array" |
| A record a full ring cannot take whole is dropped, never written in part; a key release it dropped is sent before the next frame, so a key is not left held | `createGfxInput` (`push`, the unreleased flush) | "gfx: nish/page/gfx's input drops a record a full ring cannot take whole, and sends a release it dropped before the next frame" |
| A mouse, touch or key release a full ring refuses is kept and sent at the next flush, ahead of any later record, which waits behind it; so are the releases a `pointercancel` makes | `createGfxInput` (`keep`, `flush`) | "gfx: nish/page/gfx keeps a mouse release a full ring refused and sends it at the next flush", "gfx: nish/page/gfx keeps a touch release a full ring refused and sends it at the next flush", "gfx: nish/page/gfx keeps the mouse releases a pointercancel made into a full ring and sends them at the next flush", "gfx: nish/page/gfx sends a kept release ahead of a later record, which waits behind it" and, for a touch id given again while its release is kept, "gfx: nish/page/gfx sends a touch release a full ring refused before a second finger's press takes the freed id" |
| A lost focus releases every held key, mouse button and touch, keeping those a full ring refuses | `createGfxInput` (`focus`) | "gfx: nish/page/gfx's blur releases every held key, mouse button and touch, and keeps those a full ring refused for the next flush" |
| A finger gets its touch id only once its press is in the ring, so a refused press holds no id | `createGfxInput` (`pointerDown`) | "gfx: nish/page/gfx gives a finger its touch id only once its press is in the ring" |
| A resize a full ring refuses is kept, newest only, and sent once at the next flush | `createGfxInput` (`resize`) | "gfx: nish/page/gfx keeps the newest resize a full ring refused and sends it once at the next flush" |
| A pad's connection or button a full ring refuses is not marked as seen, so the next poll reads it again | `createGfxInput` (`pollPads`) | "gfx: nish/page/gfx reads again at the next poll a pad change a full ring refused" and "gfx: nish/page/gfx reads again at the next poll a pad button a full ring refused on a pad it holds" |
| Fingers take touch ids 0 to 9; an eleventh finger down sends no record | `createGfxInput` (`touchId`) | "gfx: nish/page/gfx gives ten fingers touch ids 0 to 9 and the eleventh no record" |
| Only pads 0 to 3 are read, and an axis is held to -32767 to 32767 | `createGfxInput` (`pollPads`) | "gfx: nish/page/gfx reads pads 0 to 3 only, and holds an axis to -32767 to 32767" |

## Render passes (S12b)

WP89 S12b lets a `runApp` game declare its own targets and WGSL shaders in
`App.setup` (`std/gfx/pass.ts`) and record passes into the scene and a post
chain into the surface each frame. The WGSL and the frame's records are the
program's. The runner compiles the shaders and makes the targets once
`setup` returns, and replays the frame's records natively or, on `wasm32`,
through `passesDrawable` in `runtime/page-gfx.mjs`. Bindings are fixed: 0 a
linear sampler, 1 to 3 textures, 4 a 64-byte uniform block read at a
dynamic offset into 64 slots of 256 bytes, 5 a nearest sampler. A refused
record marks the frame not ready, and a frame that is not ready draws the
sprites into the scene and presents the scene, as a frame with no hooks
does. The sprites keep the scene only when a command the scene hook
recorded opens a pass into `GFX_TARGET_SCENE` (`gfxPassMarkPost`, and
`passMarkPost` on the page); otherwise they clear it, so a scene hook that
draws only into its own targets leaves no trail of earlier frames.

Each row below was mutated out and the check it names failed. A native row
fails both "gfx: natively, the pass API refuses …" and its browser twin,
"gfx: in the browser, the pass API refuses …", because `tests/gfx/passes.ts`
and `tests/gfx/passes-native.ts` run the same recording on both targets.
The page rows are driven by `tests/gfx/checks/passes.js` with stand-in
command, shader and target tables.

| Bound | Where | Check that fails without it |
| --- | --- | --- |
| A target side is 1 to 16384 | `gfxTarget` (`std/gfx/pass.ts:402`) | "gfx: natively, the pass API refuses a target over 16384 wide, a 0 side, a 0 divisor, an empty shader, a texture bind of the uniform block's binding, a draw sampling its own target, a draw of a dead shader and a draw of no vertices" |
| A scaled target's divisor is 1 or more | `gfxTargetScaled` (`:419`) | the same |
| A shader's WGSL is not empty | `gfxShader`, through `gfxPassCopyBytes` (`:500`) | the same |
| Only bindings 1 to 3 take a target; binding 4 is the uniform block's | `gfxBind` (`:777`) | the same; with the bound widened past 3, the store into `GFX_PASS_BINDS` is an index the prover cannot discharge, and "gfx: tests/gfx/passes-native.ts links natively" and "gfx: tests/gfx/passes.ts builds for wasm32 with its loader" fail |
| A draw needs an open pass and a built, declared shader | `gfxDraw`, through `gfxPassDraw` (`:884`) | the same |
| A draw is of 1 to 65536 vertices | `gfxPassDraw` (`:887`) | the same |
| A draw samples no target its own pass draws into | `gfxPassDraw` (`:897-901`) | the same |
| The page draws a frame only if every pass names a declared target or the scene, and every draw a declared, built shader, uniform slot 0 to 63, at least one vertex, bound targets that are declared and not its pass's own, after a pass | `passesDrawable` (`runtime/page-gfx.mjs:1196`) | "gfx: the page refuses to draw a frame with ${what}, and marks it not ready", for each of: a draw sampling its own pass's target; a draw sampling the scene inside the scene's pass; a draw of a dead shader; a draw of a shader never declared; a draw of uniform slot 64; a draw of no vertices; a draw before any pass; an unknown op; a pass into an undeclared target; a draw binding an undeclared target |
| The page draws no frame of more than 256 commands or 64 draws, or presenting a target never declared | `passesDrawable` | "gfx: the page refuses to draw a frame of more than 256 commands, and marks it not ready", "… of more than 64 draws …", "… presenting an undeclared target …"; and a frame at exactly the caps is drawn: "gfx: nish/page/gfx draws 4 frames or more of exactly 256 commands and 64 draws with no device error, none of them unready" (`tests/gfx/passes-full.ts`), which, with `count < PASS_MAX_COMMANDS` or `draws < PASS_MAX_DRAWS` in place of `<=` (`runtime/page-gfx.mjs:1205`, `:1214`), reads `unready 3` of the 3 frames counted, the centre pixel black |
| The page draws no frame the recording already marked not ready | `passesDrawable` | "gfx: the page draws no frame a record already marked not ready" |
| Each draw reads its own uniform block: the pass bind group is set at the draw's slot times 256 bytes | `nishgfx_pass_set_bind_group_offset` in the replay (`GfxPassGroup.setOn`, `std/gfx.ts:3507`) | "gfx: natively at a scale of 0.5, two draws in one pass read their own uniform blocks: the first band is green" and "… the second band is white" (`tests/gfx/passes-scale.ts`): with the offset 0 both bands, and the copy, read the first draw's block; and the 64th draw reads the last slot, at offset 16128: "gfx: natively, the 64th draw of a frame reads the last uniform slot: the frame is green" and "gfx: in the browser, the 64th draw of a frame reads the last uniform slot: the frame is green" (`tests/gfx/passes-full.ts`, 63 red draws, then one green). With the native buffer one slot short (`GFX_PASS_UNIFORM_BUFFER_BYTES` 16128) wgpu's validation aborts the run (exit 134, "offset 16128 would overrun the buffer"); with the page's one slot short (`runtime/page-gfx.mjs:1439`) every frame reports a device error and the centre pixel reads black |
| A pass into the scene or a scaled target draws only the part the frame's scale draws; one into a fixed target draws all of it | `GfxPassRun` and `gfxPassActiveSide` (`std/gfx.ts:3916`, `:3872`), `nishgfx_pass_set_viewport` | "gfx: natively at a scale of 0.5, the viewport keeps a pass's draw out of a scaled target right of the part the frame draws, which keeps its clear" and "… below the part the frame draws …": without the viewport both read the draw's red |
| `gfxShaderError` reads the message table only for an id 0 to 15, and answers `GFX_SHADER_UNDECLARED` ("no such shader") for an id below 0, past the last or never declared | `gfxShaderError` (`std/gfx/pass.ts:668`) | "gfx: natively at a scale of 0.5, gfxShaderError answers \"no such shader\" for an id below 0, one past the last and one never declared, without a panic, and \"\" for each of the two shaders that compiled" (`tests/gfx/passes-scale.ts`, which reads `errors 111 compiled 11`): without the branch the three ids answer "" and it reads `errors 000`; with the id guard gone the read is an index the prover cannot discharge, and "gfx: tests/gfx/passes-scale.ts links natively" fails |
| A game declares at most 8 targets and 16 shaders; the 9th target and the 17th shader answer -1 | `gfxPassDeclareTarget`, `gfxShader` through `gfxShaderBlend` (`std/gfx/pass.ts:349`, `:461`) | "gfx: natively, 8 targets are declared and a 9th answers -1" and "gfx: natively, 16 shaders are declared and a 17th answers -1" (`tests/gfx/passes-caps.ts`): with either cap raised by one, and the table it sizes, they read `targets 8 then 8` and `shaders 16 then 16`; with the guard alone gone the table store is an index the prover cannot discharge, and "gfx: tests/gfx/passes-caps.ts links natively" fails |
| A frame records at most 256 commands and 64 draws natively; the 257th command and the 65th draw are refused, mark the frame not ready and panic nowhere, and the next frame within the caps is drawn | `gfxPassPut` (`std/gfx/pass.ts:689`), `gfxDraw` through `gfxPassDraw` and `gfxPassNextSlot` (`:902-905`, `:859`) | "gfx: natively, a frame that records 257 commands keeps 256, refuses the 257th and is not drawn", "gfx: natively, a frame that records 65 draws keeps 64, refuses the 65th and is not drawn" and "gfx: natively, the frame after the two refused ones, within every cap, is drawn": with `GFX_MAX_COMMANDS` raised to 257 (and `GFX_PASS_COMMANDS` with it) the frame reads `commands 257 ready 1`, and with `GFX_MAX_DRAWS` raised to 65 (with the uniform table and buffer) `draws 65 ready 1`; with either guard alone gone the store is an index or overflow site the prover cannot discharge, and "gfx: tests/gfx/passes-caps.ts links natively" fails. A frame at exactly the caps is drawn: "gfx: natively, a frame records exactly 256 commands, 64 of them draws, with none refused" and "gfx: natively, every frame of exactly 256 commands and 64 draws is drawn" (`tests/gfx/passes-full-native.ts`); with `count < toF64(GFX_MAX_COMMANDS)` or `draws < toF64(GFX_MAX_DRAWS)` in place of `<=` in `gfxPassesDrawable` (`std/gfx.ts:4062`, `:4064`) the run reads `unready 3` and `colour black` |
| The sprites keep the scene only when the scene hook recorded a pass into `GFX_TARGET_SCENE`; a scene hook that records passes only into its own targets leaves them to clear it | `gfxPassMarkPost` (`std/gfx/pass.ts:1082`), `passMarkPost` (`runtime/page-gfx.mjs:819`) | "gfx: natively, a scene hook that records a pass only into its own target leaves the sprites to clear the scene: the moving square shows at its last place and nowhere it was before" and "gfx: in the browser, … the moving square shows at one place only" (`tests/gfx/passes-trail.ts`): keyed on the scene hook having run, as before, the square shows at every place it was drawn, `red 111` |
| A steady pass chain makes its bind groups once: the replay keeps 16 groups keyed by their three bound targets, and a frame whose triples it holds makes none | `GfxPassGroups.groupFor` (`std/gfx.ts:3717`) | "gfx: natively, a steady two-pass post chain makes its bind groups on its first drawn frame and none on the 3 frames after" and its browser twin (`tests/gfx/passes-trail.ts`, through `gfxPassGroupsRebuilt`): with a cache that never hits it reads `groups first 3 later 9`. The chain uses 3 triples, so the check holds for any cache of 3 or more: the size 16 itself is pinned by no check (GFX-17) |
| The page starts no module that lacks one of `GFX_APP`, `GFX_INSTANCES`, `GFX_RUNS` and `GFX_FRAME`, and names the one it lacks | `STORAGE` and `startGfx` (`runtime/page-gfx.mjs:63`, `:3016`) | "gfx: startGfx refuses a module that keeps no ${name}, with its message, before it starts", for each of the four (`tests/gfx/start-required.mjs`): with `GFX_FRAME` dropped from the list, that module reaches `start` |

A frame leaves the arena as it found it: "gfx: natively, 600 frames of passes leave the
arena as they found it after the first" and its browser twin hold the
arena mark across the frames. Every table is a module-level typed array of
fixed size (`std/gfx/pass.ts:246-307`), and the targets, shaders and their
bind groups are made before the first frame.

The record's three open findings for this stage are GFX-15 (a resize no check
makes), GFX-16 (the native replay's own re-check, and the side limit
against the adapter's) and GFX-17 (a frame of more distinct bind-group
triples than the cache holds).

## Compute and instanced draws (S15a)

WP89 S15a lets a `runApp` game declare GPU storages (`gfxStorage`) and its
own compute shaders (`gfxCompute`) in `App.setup`, record dispatches of them
at the top of each frame (`gfxDispatch`), and draw a storage with one
instanced draw (`gfxStorageBind`, `gfxDrawInstanced`) under an additive
blend (`gfxShaderBlend` with `GFX_BLEND_ADD`). The WGSL, the counts and the
storages' contents are the program's; nothing is read back. A compute
shader's layout is fixed: group 0, bindings 0 to `count - 1` read_write
storages, one per declared storage, and binding 8 a 64-byte uniform block at
a dynamic offset (`nishgfx_compute_pipeline_create_storage`, `count` 1 to
8). A render shader reads the bound storage, read-only, at binding 6; a draw
that binds none reads a 256-byte placeholder there. A dispatch reads the
uniform block set just before it and takes one of the frame's 64 slots, the
same slots the draws take. As in S12b, a refused record marks the frame not
ready, and a frame that is not ready runs no dispatch and draws the sprites.

Each row below was mutated out and the check it names failed. The native
rows are digits of the `refused` line that `tests/gfx/passes-compute.ts`
and `tests/gfx/passes-compute-native.ts` print, one check each, named
"gfx: natively, …" and, from the same recording in Chromium, "gfx: in the
browser, …"; with the guard removed, its digit reads 0. The page rows are
driven by `tests/gfx/checks/passes.js` with stand-in command, shader and
storage tables, and the shim rows by `tests/gfx/triangle.c`.

| Bound | Where | Check that fails without it |
| --- | --- | --- |
| A storage is 1 to 134,217,728 bytes; the cap itself is taken | `gfxStorage` (`std/gfx/pass.ts:530`) | "gfx: natively, gfxStorage refuses 0 bytes", "… refuses 134,217,729 bytes, one past its cap" and, with `>=` in place of `>`, "… takes 134,217,728 bytes, its cap" |
| A game declares at most 8 storages and 8 compute shaders; the 9th of each answers -1 | `gfxStorage` (`:533`), `gfxCompute` (`:566`) | "gfx: natively, a game declares 8 storages and a 9th answers -1" and "… 8 compute shaders and a 9th answers -1". With `GFX_MAX_STORAGES` or `GFX_MAX_COMPUTES` raised to 9, or the guard removed, the table store is an index the prover cannot discharge, and the link of `tests/gfx/passes-compute-native.ts` fails, so "gfx: tests/gfx/passes-compute-native.ts links natively" fails |
| A pipeline's blend is none, alpha or add; any other is refused | `gfxShaderBlend` (`:458`), `nishgfx_pipeline_desc_blend` (`runtime/gfx/nish-gfx.c:1002`) | "gfx: natively, gfxShaderBlend refuses a blend no GFX_BLEND_* names"; in the shim, "gfx: the shim refuses … an unnamed filter, blend or step, … takes the additive blend …", which reads `blends 2` without `NISHGFX_BLEND_ADD` |
| `gfxComputeError` reads the message table only for a declared id, and answers `GFX_COMPUTE_UNDECLARED` for one never declared, 8 or past | `gfxComputeError` (`:623`) | "gfx: natively, gfxComputeError of an id no gfxCompute declared answers GFX_COMPUTE_UNDECLARED": without `state < 0` the run reads `undeclared 0` |
| A dispatch is recorded only before the frame's first `gfxPass` | `gfxDispatch` (`:944`) | "gfx: natively, a dispatch recorded after the frame's first gfxPass is refused" |
| A dispatch needs a declared compute shader that built | `gfxDispatch` (`:948`) | "gfx: natively, a dispatch of a dead compute shader is refused" without `state === GFX_SHADER_DEAD`, and "… a dispatch of a compute shader never declared, id 8 or -1, is refused" without `state < 0` |
| A dispatch is of 1 to 65,535 workgroups on each axis; the cap itself is taken | `gfxDispatch` (`:951`) | "gfx: natively, a dispatch of 65,536 workgroups along x, y or z is refused, one past its cap" (it tries each axis at 65,536; with any one axis's test gone it reads 0) and "… a dispatch of 0 workgroups on an axis is refused"; with `>=` in place of `>`, "… a dispatch of 65,535 workgroups along each axis, its cap, is taken" |
| A dispatch takes one of the frame's 64 uniform slots; the 65th dispatch is refused | `gfxDispatch` (`:954-957`) | "gfx: natively, a frame that records 65 dispatches keeps 64 and refuses the 65th" |
| A draw is of 1 to 4,194,304 instances | `gfxDrawInstanced` (`:850`) | "gfx: natively, gfxDrawInstanced refuses 4,194,305 instances, one past its cap" without the cap, "… gfxDrawInstanced takes 4,194,304 instances, its cap" with `>=` in place of `>`, and "… gfxDrawInstanced refuses 0 instances" without `instances < 1` |
| A draw binds only a declared storage, or none (-1) | `gfxStorageBind` (`:795`) | "gfx: natively, gfxStorageBind refuses a storage never declared, id 8 or -2" |
| The page draws a frame only if every draw is of 1 to 4,194,304 instances and binds a storage the device made or none, and every dispatch names a declared, built compute shader, a uniform slot 0 to 63, 1 to 65,535 whole workgroups on each axis, and a device that made a storage | `passesDrawable` (`runtime/page-gfx.mjs:1241-1252`, `:1261-1267`) | "gfx: the page refuses to draw a frame with ${what}, and marks it not ready", for each of: a draw of 0 instances; a draw of 4194305 instances; a draw binding a storage the device did not make; a dispatch of a dead compute shader; a dispatch of a compute shader never declared; a dispatch of uniform slot 64; a dispatch of 65536 workgroups along x, along y and along z; a dispatch of 0 workgroups along z; a dispatch of 1.5 workgroups along x; and "gfx: the page refuses to draw a frame with a dispatch when the device made no storage, and marks it not ready". A frame at the caps is drawn: "gfx: the page draws a frame of three dispatches of a built compute shader, one of 65535 workgroups on each axis, and an instanced draw of 4194304 reading a storage it made", which, with `<` in place of `<=` against `PASS_MAX_WORKGROUPS` or `PASS_MAX_INSTANCES`, the page refuses |
| A compute layout is of 1 to 8 storages, on a device, shader and entry that are not null | `nishgfx_compute_pipeline_create_storage` (`runtime/gfx/nish-gfx.c:1655`) | "gfx: nishgfx_compute_pipeline_create_storage refuses 0 and 9 storages and a null device, shader or entry, and builds 1 and 8": without `count < 1` it reads `refused 4`, without the cap of 8 the triangle crashes (exit 139) on the layout array, and without the null entry test it reads `refused 4` |

A dispatch reads the uniform block set before it, never a later draw's:
"gfx: natively, `seed` and then `step` run in record order, each reading the
uniform block as it stood at its own dispatch and not the draw's: every
particle shows one cell right of its seed", and its browser twin. A frame
allocates nothing: "gfx: natively, 600 frames of compute dispatches and
instanced draws, their counts changing each frame, leave the arena as they
found it, and no scene hook holds a byte" holds the arena mark from one
frame's draw hook to the next, which spans the scene hook and the replay,
and the program sums what each `scene` call holds at its end over its
start, which reads `scene 0`; the loop releases a frame's own bytes, so
the mark measures what a frame keeps. "gfx: natively, the scene hook's
dispatches, uniforms, binds and instanced draws hold no arena bytes at its
end over its start, summed over every frame" and its browser twin check
the sum on every run. Two instances drawn on one cell add: particle 119 is
seeded on 118's cell, and "gfx: natively, two instances drawn on one cell
add their red twice over the clear, and one instance once" and its browser
twin read row 7's column 7 at full red against column 6's half, both over
the clear's blue; with `GFX_BLEND_ALPHA` in place of `GFX_BLEND_ADD` the
two read the same.

A storage the device refuses to make refuses every storage, natively and on
the page: the page makes them all or none (`buildPassStorages`,
`runtime/page-gfx.mjs:1037`), and the native runner takes the device's
errors after making them, apart from the setup's and the groups' before it,
and any error sets `GfxPassStorages.refused` (`std/gfx.ts`), so `count()`
answers 0 on both. Then every compute shader is dead with "a compute shader
needs at least one gfxStorage the device made", its dispatches and every
draw binding a storage are refused, and the run goes on. Before, the native
runner left the error queued: the first compute shader took it as its own
message, or, with none declared, the run ended with the error. No device
here refuses a storage within the caps, so no check reaches this path
(GFX-19). The storage and compute
tables are module-level typed arrays of fixed size
(`std/gfx/pass.ts:271-274`), and the storages, compute pipelines and their
bind groups are made before the first frame.

The record's open findings for this stage are GFX-18 (a compute or render
shader that compiles against bindings the fixed layout does not have) and
GFX-19 (the storage-creation failure no check reaches, and the native pass
layout's gate on a device that allows no storage buffer in a stage).

## The particles demo (S15)

`examples/gfx/demos/particles.ts` is a program on the S15a API, not new
attack surface. Its WGSL is the demo's own (`particles-kernel.ts`), and the
only input it reads is the harness's flags and the window's keys and
pointer. It adds no shim, page or `std/` code. Its own bounds are below.
Each row was mutated out, and the check it names failed.

| Bound | Where | Check that fails without it |
| --- | --- | --- |
| A steady frame leaves no arena bytes behind and holds at most the HUD's 48 while it draws, at 1,024 and at 2^20 particles | `frame`, `scene` (`examples/gfx/demos/particles.ts`) | "gfx: 30 frames of examples/gfx/demos/particles.ts --count 1024 leave no arena bytes behind (allocsPerFrame 0) and a draw holds more than 0 and at most 48 arena bytes (drawArenaBytes)" and its `--count 1048576` twin. A frame that keeps a string in scope must break it: "gfx: a frame of examples/gfx/demos/particles.ts that keeps a string in its scope holds more than 48 arena bytes a draw" |
| A frame's CPU time does not grow with the count: one uniform block before each of the clear, step and splat dispatches and the one full-screen draw (or, under `--draw sprites`, one dispatch and one instanced draw) | `scene` | "gfx: a frame of examples/gfx/demos/particles.ts records in at most 4 times the CPU time (cpuMsMedian, or 0.25 ms) at --count 1048576 as at --count 1024". A frame that walks every particle on the CPU must break it: "gfx: examples/gfx/demos/particles.ts with a frame that walks every particle on the CPU fails the flat CPU time bound" |
| A splat frame clears its sums before it adds to them | `scene` | "gfx: the particles splat of 1024 stepped particles into 64x48 sums the GPU's clear first wiped matches the Nish reference within 0.002 of the scale a particle but for at most 24 sums, and 1024 particles on one pixel sum to at most 2^32 - 1", which writes 0xFFFFFFFF into every sum first. A clear that keeps each sum must miss it ("gfx: a particles kernel with the splat's clear changed misses the Nish reference"), and a demo with no clear dispatch must miss its grids: "gfx: examples/gfx/demos/particles.ts with no clear dispatch before the splat misses tests/gfx/grids/particles-flow.txt" and its `attract` twin |
| Count particles of weight at most 1 on one pixel sum to at most 2^32 - 1 in each channel: `splatScale` is at most floor((2^32 - 1) / count) | `splatScale` (`particles-kernel.ts`) | The same check's stacked run: 1,024 particles on one pixel, at weight 1, sum to 4,294,966,272 and fit a u32. A scale that ignores the count must miss it: "gfx: a particles kernel with the splat scale's count term changed misses the Nish reference" |
| `main` refuses, with exit status 2, a `--count` that is not a whole number from 1 to 4,194,304; a `--frame-ms` or `--frame-cost` not above 0 and at most 1,000; a `--frame-stall MS/EVERY` whose MS is not above 0 and at most 1,000 or whose EVERY is not a whole number from 2 to 1,000; a `--frame-rise FRAME/TIMES` whose FRAME is not a whole number from 1 to 100,000 or whose TIMES is not above 1 and at most 16; a `--frame-rise` with neither `--frame-cost` nor `--frame-ms`; and a flag that takes a value given last with none, or given an empty one. `--frame-ms`, `--frame-cost`, `--frame-stall` and `--frame-rise` are test-only | `main` | "gfx: examples/gfx/demos/particles.ts refuses NAME with exit status 2", for NAME each bound crossed just past its edge: `--count 0`, `--count 4194305`, `--count 1.5`, `--frame-ms 0`, `--frame-ms 1001`, `--frame-cost 0`, `--frame-cost 1001`, `--frame-stall 0/10`, `--frame-stall 1001/10`, `--frame-stall 5/1`, `--frame-stall 5/1001`, `--frame-stall 5/2.5`, `--frame-rise 0/2`, `--frame-rise 100001/2`, `--frame-rise 1.5/2`, `--frame-rise 10/1`, `--frame-rise 10/16.5`, `--frame-rise 10/2 with no --frame-cost or --frame-ms`, `--frame-ms with no value after it, last` and `--count "", an empty value`. Each guard alone removed must let its own runs exit with another status: "gfx: examples/gfx/demos/particles.ts with only its KEY guard removed does not refuse NAME with exit status 2", for KEY `count`, `ms`, `cost`, `stall`, `rise`, `needs` and `valueless`. Just inside the edges, "gfx: examples/gfx/demos/particles.ts takes NAME, just inside its bound, and exits 0" for `--count 1`, `--count 4194304`, `--frame-ms 1000`, `--frame-cost 1000`, `--frame-stall 1000/2`, `--frame-stall 1/1000`, `--frame-rise 1/16`, `--frame-rise 100000/1.5` and `--frame-rise 10/2 with --frame-ms` |
| The automatic count stays from 1,024 to 2^21 and settles: a hold after a drop that did not speed the frame ends once a window lands in the band, at the floor or at the cap, or runs past 1.25 times the held frame | `autoCount`, `autoStep` | "gfx: examples/gfx/demos/particles.ts's automatic count under a synthetic frame: a fast frame raises it to 2097152, no further, and holds it there for the last 300 of 600 frames" reaches the cap. "… a frame of 500 ms per 262144 particles that doubles at frame 600, after the count settled, lowers it again to where it fits and holds it there for the last 300 of 1200 frames" fails, at 7,168 and 27.3 ms, without the hold's reset: "gfx: examples/gfx/demos/particles.ts with an automatic count that keeps its last drop's frame after it settles fails \"…\"". A held count meets a worse load: "… a slow frame held after a drop that did not help, that worsens from 40 to 75 ms at frame 600, lowers it again and holds it for the last 300 of 1200 frames" fails with the hold spanning up to twice the drop's frame: "gfx: examples/gfx/demos/particles.ts with an automatic count that holds a drop up to twice its frame fails \"…\"". The `--frame-cost 5` and `--frame-cost 1000` runs bound the count's moves at 5 (2 and 3 measured) and the 5 ms run its largest count below 2^20 (742,400 measured) |

Two guards are read from the code and are untested. `setup` makes the
storage only for a capacity of 1 to 4,194,304 particles, and `groupsOf`
answers 0 workgroups for a count outside that range, so `cap * 32` and the
workgroup count cannot overflow. The compiler's no-panic proof refuses the
program without them. No run reaches either one, because `main` refuses a
`--count` outside that range first (the flag row above). The automatic
count's floor of 1,024 is read from the code too: the cap is reached by the
fast run, but no synthetic or live run drives the count down to 1,024.

The kernels' arithmetic is checked against a Nish reference, not trusted:
"gfx: the particles kernels' seed and 60 steps of 1024 particles on the GPU
match the Nish reference within 0.0005" and "gfx: the particles kernels' 8
attractor steps of 1024 particles on the GPU each match the Nish reference
within 0.002", and the splat row's check above. Each of seven one-term
mutants, such as "gfx: a particles kernel with the attractor's respawn share
changed misses the Nish reference" and "gfx: a particles kernel with the
splat's green channel changed misses the Nish reference", must miss it.

## Wasm threads in the gallery (S19b)

A demo linked `--threads` (swarm and terrain) runs `nish:parallel`'s pieces
on Web Workers that `runtime/page-gfx.mjs` starts (`threadsOf`,
`startWorkers`), each an instance of the same module on one shared memory.
What a worker runs is the module's own code: its script gives every import
but the memory a function that throws, so a worker reaches no page import.
The page's own inputs are the module's bytes, which it reads to find the
`env.memory` import's limits (`memoryImport`, which throws on a section cut
short), the `?workers=N` query and `options.workers`, which it takes only as
a whole number of 0 or more, held to 64 (`workersAsked`, `WORKERS_MAX`, the
runtime's `NISH_PAR_MAX`). `nish_worker_run` (`runtime/runtime-parallel.c`)
runs nothing for an index outside 0 to 63. A worker's stack is 64 KiB
(`WORKER_STACK`, the wasm link's `-z stack-size`) of the shared memory, from
the locked heap, with no guard page below it: `nish_worker_run` writes a
canary word at its low end and reads it after every piece (GFX-23). A lock's
contended path (`nish_mutex_wait`) and the channels are not compiled into
this runtime, since both wait and the page's main thread may not; a program
that uses either fails at the link. The threaded runtime's heap, lock and
panic hand-off are in [runtime.md](runtime.md) and
[wasm-host.md](wasm-host.md).

`examples/gfx/demos/web/coi-sw.js` is the gallery's service worker, which a
static host that sets no headers needs to be cross-origin isolated: it adds
`Cross-Origin-Opener-Policy: same-origin`,
`Cross-Origin-Embedder-Policy: require-corp` and
`Cross-Origin-Resource-Policy: same-origin` to the page's own same-origin
responses, and intercepts no cross-origin request, so it grants no other
origin's response a way into the isolated page. `isolate()` in
`examples/gfx/demos/web/gallery.mjs` registers it and reloads the page once a
session (a `sessionStorage` flag), so a browser that takes the worker and
still leaves the page unisolated runs it on one thread rather than reloading
it again. The gallery loads no cross-origin subresource for `require-corp` to
block; its one cross-origin reference is a link.

Since S21 the gallery is served by the Cloudflare Worker `nish` (static
assets only, `wrangler.jsonc`) at demos.nishlang.com,
and `examples/gfx/demos/web/_headers` (copied into `demos/`) sends COOP
`same-origin`, COEP `require-corp`, CORP `same-origin` and
`X-Content-Type-Options: nosniff` with every path, so the page is isolated
on its first load and `isolate()` never registers `coi-sw.js` there. A
splat matches slashes and a path takes every rule it matches, so the check
reads the file the way Cloudflare applies it (`examples/gfx/demos/headers.mjs`).
Workers Builds deploys the committed `demos/` on a push to `main` with
`npx wrangler deploy`, with the build token Workers Builds keeps, and
builds nothing.

| Bound | Where | Check that fails without it |
| --- | --- | --- |
| A page that is not cross-origin isolated gets an unshared memory and no worker, runs correctly on one thread, and says why | `threadsOf` | "gfx-demos: swarm.wasm on a page that is not cross-origin isolated runs on one thread, says why, and draws" and its `terrain` twin |
| An isolated page runs a frame's pieces on more than one worker, and the pool's size is the one asked for | `threadsOf`, `startWorkers`, `nish_jobs_run` | "gfx-demos: swarm.wasm on a cross-origin isolated page runs its pieces on more than one worker of a 3-worker pool" and its `terrain` twin; the test's own twin, "gfx-demos: swarm.wasm with its pool forced to no worker fails the more-than-one-worker test (its twin)"; and "gfx-demos: the page's swarm card runs it on the ?workers=2 pool and says it ran on 3 threads" |
| The service worker answers only same-origin requests, each with COOP `same-origin`, COEP `require-corp` and CORP `same-origin`, and leaves a cross-origin request to the browser | `coi-sw.js` (`fetch`, `ISOLATING`) | "gfx-demos: coi-sw.js answers a same-origin request with the headers that isolate the page, and leaves a cross-origin one alone" |
| Every path the gallery serves is sent COOP `same-origin` and COEP `require-corp` once, and at most one `Cache-Control` | `_headers` | "gfx-demos: demos/_headers gives every served path COOP same-origin, COEP require-corp and at most one Cache-Control, and the page no-cache" and its twin, "gfx-demos: a _headers without COEP and with two Cache-Control rules on nish/page-gfx.mjs is refused, naming both" |
| Served with those headers, the page is isolated on its first load and registers no service worker | `_headers`, `isolate()` | "gfx-demos: served with demos/_headers' headers, the page is cross-origin isolated on its first load, with no service worker and coi-sw.js never fetched" and its twin, "gfx-demos: served with no headers, the page is not cross-origin isolated and asks for coi-sw.js" |
| The gallery reloads an unisolated page once a session, not on every load | `isolate()` (`gallery.mjs`) | "gfx-demos: gallery.mjs registers coi-sw.js on every load of a page that stays unisolated and reloads it only once" |
| A piece that overwrites its worker's stack canary stops the game with a panic on the main thread | `nish_worker_run` (`runtime-parallel.c`), `nish_wasm_replay` | "gfx-demos: swarm.wasm stops with \"a worker's piece overflowed its stack\" once a worker's stack canary is overwritten" and its `terrain` twin |
| A worker's stack is the size the link gives the main thread's | `WORKER_STACK` (`page-gfx.mjs`) | "gfx-demos: page-gfx.mjs's WORKER_STACK is the wasm link's -z stack-size" |
| No lock wait and no channel is linked into a threads page | `#ifndef NISH_PAR_WASM` (`runtime-parallel.c`) | "gfx-demos: a mutex program's threaded wasm-host link fails, naming nish_mutex_wait" and "gfx-demos: a channel program's threaded wasm-host link fails, naming nish_channel_send" |

## Native-size rendering (WP101 S1)

WP101 S1 draws a `nish/gfx` game at its surface's device pixels and lets it
draw below them by a whole divisor. Natively the window asks SDL for high
pixel density, queues its size in device pixels as its first event and
scales the mouse by `SDL_GetWindowPixelDensity`. On the page, `startGfx`
sizes the canvas from its CSS box times `devicePixelRatio` and follows
the canvas's `ResizeObserver` entries. `setRenderDivisor` in
`nish/gfx/scale` writes the divisor into `GFX_APP` slot 14, which `runApp`
and the page's `readSettings` both read. What reaches this from outside the
program is the browser's box sizes and `devicePixelRatio`, the window
system's pixel size and density, and the slot itself, which a module can
write. Each row names the check that fails when its bound is removed.

| Bound | Where | Check that fails without it |
| --- | --- | --- |
| `setRenderDivisor` holds its argument to 1 to 4, and `renderDivisor` answers 1 for a slot never set | `setRenderDivisor`, `renderDivisor` (`std/gfx/scale.ts`) | "gfx: nish/gfx/scale native size: the render divisor is 1 until set, a divisor below 1 holds 1, 2 holds 2, and one past 4 holds 4" |
| The page reads slot 14 as a whole 2 to 4 and as 1 for anything else (a fraction is truncated; 9, 0, a negative and NaN read as 1), so a module that writes the slot directly draws at no less than a quarter of each side | `readSettings` (`runtime/page-gfx.mjs`) | "gfx: nish/page/gfx's readSettings: the render divisor is GFX_APP slot 14 held to 2 to 4, and 1 for anything else" |
| On the page, under a divisor the scene draws `ceil(side / divisor)` of each side, so no column or row of the canvas is left undrawn (natively the same rounding is GFX-25) | the active sides in `createGfxLoop` (`runtime/page-gfx.mjs`) | "gfx: nish/page/gfx's createGfxLoop: at a render divisor of 2 a 961x541 canvas renders a 481x271 scene, each side rounded up" |
| A dynamic-resolution scale pinned at `minScale = maxScale = 1` never drops, however slow the frames | `ScaleController` (`std/gfx/scale.ts`), `createGfxLoop` | "gfx: nish/gfx/scale native size: a controller pinned at minScale = maxScale = 1 never drops under 120 frames of 250 ms" and "gfx: nish/page/gfx's createGfxLoop: dynamicResolution pinned at minScale = maxScale = 1 renders every one of 120 frames of 250 ms at the full 960x540" |
| The upscale under a divisor samples nearest: a scene pixel lands as an exact divisor-by-divisor block, and nothing is blended into its neighbours | `upSampler` in `runApp` (`std/gfx.ts`) | "gfx: nish/gfx native size: at a render divisor of 2 the same rectangle fills scene pixel 1, upscaled to window pixels 2 and 3 with black neighbours, nothing blended" and "gfx: nish/gfx native size: at a render divisor of 2 the upscaled pixel is 2 tall as well as 2 wide"; the same rectangle at a divisor of 1 reads otherwise ("gfx: nish/gfx native size: at a render divisor of 1 a rectangle from 1.4 to 3.4 fills window pixels 1 and 2 of its row"), so a divisor the renderer ignored fails the first two (CI's gfx job; skipped where SDL3 and wgpu-native are not installed) |
| A game's setup reads its window's device pixels before the first frame | the first size event (`nishgfx_window_open`), `gfxTakeFirstSize` (`std/gfx.ts`) | "gfx: nish/gfx native size: every game's setup reads its window's 64 by 64 pixels from gfxReadInput before the first frame" (CI's gfx job, as above) |
| `gfxPresentPixels` refuses a buffer a pixel wider or taller than the window's device pixels, once a runner has written them, or, where no runner takes it and it is copied, past `GFX_FRAMEBUFFER`'s 960x540; a buffer within both is presented, and `GFX_FRAMEBUFFER` stays 960x540 whatever the window | `gfxPresentPixels`, `GFX_FRAMEBUFFER`, `GFX_FRAMEBUFFER_WINDOW` (`std/gfx/framebuffer.ts`), written by `runApp`'s loop at each window size (`std/gfx.ts`) and by `writeWindowSize` from `startGfx` (`runtime/page-gfx.mjs`) | "gfx: nish/gfx/scale native size: gfxPresentPixels takes a buffer the window's size and refuses one a pixel wider or taller; with no window written only GFX_FRAMEBUFFER's 960x540 bounds it"; the page's writes: "gfx: nish/page/gfx's window size: writeWindowSize writes the device-pixel width then height at GFX_FRAMEBUFFER_WINDOW's offset", "gfx: nish/page/gfx's window size: writeWindowSize writes nothing for a missing field, a negative or unaligned offset, or one word" and "gfx: nish/page/gfx's window size: startGfx writes the game's GFX_FRAMEBUFFER_WINDOW at the canvas's device pixels when it starts" (startGfx run in node over stand-ins, `tests/gfx/start-resize.mjs`), and in a browser at a device pixel ratio of 2 "gfx: nish/page/gfx at a device pixel ratio of 2 sizes a canvas laid out at 100 by 60 CSS pixels, and GFX_FRAMEBUFFER_WINDOW, at 200 by 120" (`tests/gfx/checks/web.js`). The 960x540 side: natively "gfx: nish/gfx native size: a 960x540 buffer of the game's own is presented in a window its size and reads back pixel for pixel" and "gfx: nish/gfx native size: a buffer one column past 960x540 is refused, and GFX_FRAMEBUFFER stays 960x540 (518400 pixels)" (`tests/gfx/native-size-resize.ts`, offscreen; the second fails if the static grows or the cap is lifted), and on the page "gfx: nish/page/gfx's GFX_FRAMEBUFFER upload: framebufferSides holds each side to GFX_FRAMEBUFFER's 960 by 540 and refuses a side of 0" and "… a 1000 by 600 frame in a 1000 by 600 canvas is drawn at 960 by 540 from a frame texture that stays 960 by 540" |
| A resize remakes the canvas, its context's configuration and the pass targets at the new device-pixel size, then writes the window, and a resize to the same size or an empty box remakes nothing | `followResize`, the `ResizeObserver` in `startGfx` (`runtime/page-gfx.mjs`) | "gfx: nish/page/gfx's followResize: a new size sets the canvas, reconfigures, resizes the passes, then writes the window, the input and asks for a frame", "… the canvas's own size remakes nothing and still writes the window", "… an empty box does nothing", and through startGfx: "gfx: nish/page/gfx's window size: startGfx's resize remakes the canvas at a new device-pixel size, reconfigures its context and writes the window", "… startGfx's resize writes the window again at the same size without reconfiguring, and skips an empty box"; each fails with its step taken out (the `configure()`, the `passes.resize`, the window write, the empty-box skip, or the same-size test) |
| `stop()` puts back the CSS size `startGfx` pinned on the canvas, removes its listeners, disconnects its observer and destroys the device | `startGfx` (`runtime/page-gfx.mjs`) | "gfx: nish/page/gfx's window size: startGfx's stop() puts back the canvas's CSS size it pinned, removes every canvas listener, disconnects the observer and destroys the device": fails with the restore, the listener removal, the disconnect or the device's destroy removed |
| A buffer `gfxPresentPixels` lends is read in place during the call, at any size up to the window's device pixels (and `GFX_FRAMEBUFFER_MAX_LENT`, 960 x 8192 pixels, a cap no check reaches: GFX-28), and never copied into `GFX_FRAMEBUFFER`; a side past `GFX_LENT_SIDE` (16384) is refused before the sides are multiplied, so `width * height` cannot overflow; one a column wider or a row taller than the window is refused by std before either host sees it, since neither host's lend compares the frame with the window (the C lend bounds it by its texture's rows, the page's by `n`, `FRAME_LENT_PIXELS` and memory: GFX-26) | `gfxPresentPixels`, `gfxWindowFits` (`std/gfx/framebuffer.ts`); `nishPageGfxPresent`, `nishgfx_frame_bind`, `nishgfx_frame_unbind` (`runtime/gfx/nish-gfx.c`); `lend` in `createGfxRenderer` (`runtime/page-gfx.mjs`) | Natively (`tests/gfx/present-lend.ts`, offscreen): "gfx: nish/gfx native lend: a 1280x720 buffer of the game's own is lent to a 1280x720 window, past 960x540, and reads back pixel for pixel" fails with the lend taken out; "gfx: nish/gfx native lend: a buffer one column wider or one row taller than the window is refused" fails with `gfxWindowFits` taken out of `gfxPresentPixels`, its buffers holding fewer pixels than the window so only a side refuses them; "gfx: nish/gfx native lend: a lent buffer is never copied into GFX_FRAMEBUFFER, which keeps the sentinel written before it", which fails with a copy into `GFX_FRAMEBUFFER` put into the lend's branch. With no GPU (`tests/gfx/present-sides.ts`): "gfx: nish/gfx/framebuffer refuses a side past 16384 (46341 by 46341, 16385 by 1, 1 by 16385) before it multiplies the sides", which fails with `GFX_LENT_SIDE`'s test taken out of `gfxPresentPixels`: the program then fails to link, its calls reaching the multiply's overflow site. On a page in Chromium (`tests/gfx/present-web.ts`): "gfx: nish/page/gfx lends a 1000x600 buffer to a 1000x600 window, refuses one a column wider or a row taller, and never copies it into GFX_FRAMEBUFFER", which fails with the lend or `gfxWindowFits` taken out, or with that copy put in, and "gfx: nish/page/gfx shows every one of the 1000 by 600 pixels of a lent buffer, one to one" (CI's gfx job; skipped where SDL3 and wgpu-native are not installed) |
| An offscreen frame drawn after a resize is drawn and read back at the new device-pixel size | the resize apply in `runApp` (`GFX_FRAMEBUFFER_RESIZE`, `std/gfx.ts`) | "gfx: nish/gfx native size: an offscreen run resized from 64x64 to 96x40 paints its next frames at 96x40", "… a frame drawn after the resize reads back at 96x40, every pixel the colour the game wrote there" and "… the resized frame's far corner reads back as written" (`tests/gfx/native-size-resize.ts`; CI's gfx job, skipped where SDL3 and wgpu-native are not installed): with the apply removed the read and corner checks fail |
| At a device pixel ratio of 2 the page shows the program's frame one to one: every device pixel is the pixel presented there | `canvasDeviceSize`, the frame upload (`runtime/page-gfx.mjs`) | "gfx: nish/page/gfx at a device pixel ratio of 2 shows every one of the 200 by 120 pixels the program presents, one to one" (`tests/gfx/native-size-web.ts` in Chromium at deviceScaleFactor 2; skipped where no WebGPU adapter answers): with the ratio taken as 1 the canvas is 100 by 60 and this and the sizing check fail |
| A canvas's size is its device-pixel box: the CSS box times `devicePixelRatio`, and a canvas no stylesheet sizes keeps the app's size | `canvasDeviceSize` (`runtime/page-gfx.mjs`) | "gfx: nish/page/gfx's canvas sizing: a 160x90 CSS box at devicePixelRatio 2 sizes the canvas to its 320x180 device pixels" and "gfx: nish/page/gfx's canvas sizing: a canvas with no CSS box keeps the app's 960x540" |
| A resize takes the browser's device-pixel content box first, the CSS box times `devicePixelRatio` rounded without one, and an empty box is 0x0, which the resize skips rather than making a target of side 0 | `observedDeviceSize` (`runtime/page-gfx.mjs`) | "gfx: nish/page/gfx's canvas sizing: a resize reports the browser's device-pixel content box before the CSS box", "gfx: nish/page/gfx's canvas sizing: without a device-pixel box a resize's CSS box is scaled by devicePixelRatio and rounded" and "gfx: nish/page/gfx's canvas sizing: an empty box reports 0x0, which the resize skips" |

## The fluid demo (WP101 S5)

`examples/gfx/demos/fluid.ts` is a program on the S15a API. It adds no new
attack surface: no shim, page or `std/` code. Its WGSL is the demo's own
(`fluid-kernel.ts`). The only input it reads is the harness's flags, its
own `--cells`, and the window's pointer and touches. Its own bounds are
below. The grid's side is held twice, by `sideOf` in `fluid.ts` and again
by `fluidRunCells`: with both upper bounds removed, `--cells 16x513` ran
and exited 0, and "gfx: fluid.ts refuses --cells 16x513 with status 2
before the GPU opens" failed. With either one removed, the other still
refused it. The lower bounds are held the same two ways: with both
removed, `--cells 7x9` exited 1, not 2. With `sideOf`'s digit test
removed, `--cells 8.5x9` exited 1; `-8x9` still exited 2, because the
range refuses it too. The "with no value" guard cannot be removed: without
it the compiler's no-panic proof refuses `args[i + 1]`. The third row's
check failed against the mutant it names.

| Bound | Where | Check that fails without it |
| --- | --- | --- |
| The grid is 8 to 512 cells a side; a `--cells` value out of that range, not a whole number, or missing exits 2 before the GPU opens | `fluidRunCells` (`examples/gfx/demos/fluid-run.ts`), `sideOf` and the flag loop (`examples/gfx/demos/fluid.ts`) | "gfx: fluid.ts refuses --cells X with status 2 before the GPU opens", once each for `7x9`, `16x513`, `64`, `-8x9`, `8.5x9` and "with no value". The page's grid, `fluidRunFit` (`--fit` natively), takes the frame's shape within `FLUID_PAGE_CELLS` (36864) cells, the short side at least 8 and the long side at most 512, and sets it through the same `fluidRunCells`: "gfx: fluid.ts --fit in a 90x195 frame steps a 128x288 grid", its 160x90, 90x160 and 50x50 rows, and "gfx: fluid.ts --fit in a 400x20 frame steps a 512x40 grid" for the 512 hold; `--fit` with `--cells` exits 2, "gfx: fluid.ts refuses --fit with --cells with status 2 before the GPU opens" |
| A storage holds at most 512 by 512 cells: 2,097,152 bytes for a velocity (8 bytes a cell), 1,048,576 for a pressure or divergence (4 bytes a cell) and 4,194,304 for a density (4 bytes a dye cell, `FLUID_DYE` (2) by 2 dye cells a cell), 15,728,640 bytes for the seven together, far under `gfxStorage`'s 134,217,728-byte cap. The default 256 by 144 grid holds 2,211,840, and a 16 by 9 grid 8,640. The figures are the sizes `fluidRunSetup` hands `gfxStorage`, summed by the demo as it asks (`storage` in `fluid-run.ts`) and printed on its `--held` line | `fluidRunSetup` (`fluid-run.ts`), sized by the grid row above | "gfx: fluid.ts at 512x512 asks gfxStorage for 15728640 bytes, the largest storage 4194304", "gfx: fluid.ts at the default 256x144 asks gfxStorage for 2211840 bytes, the largest storage 589824" and "gfx: fluid.ts at 16x9 asks gfxStorage for 8640 bytes, the largest storage 2304"; a `fluidRunSetup` that sizes a velocity at 4 bytes a cell failed all three, and one that sizes a density at one dye cell a cell failed all three. The 512 cap itself: "gfx: fluid.ts refuses --cells 16x513 with status 2 before the GPU opens" |
| A frame declares 7 storages and 6 computes, within WP101's 8 of each, and a frame with one stir dispatches 25, which with the smoke's one draw is within the 64 a frame takes. The storages and computes are read from the recording's own `GFX_PASS_STATE`, not from the demo's constants. The dispatches are the demo's own count: `dispatch` in `fluid-run.ts` adds one each time it calls `gfxDispatch`, and `fluidRunScene` keeps the most a frame made. `GFX_PASS_STATE` counts a dispatch only among all the frame's commands, with no dispatch counter of its own, so the row uses the demo's counter | `fluidRunSetup`, `fluidRunScene` (`fluid-run.ts`) | "gfx: every fluid.ts frame declares 7 storages and 6 computes in GFX_PASS_STATE and dispatches 25 at most, within WP101's 8 storages, 8 computes and 64 draws and dispatches"; a `fluid-run.ts` that declares its Jacobi compute a second time reads one more, "gfx: a fluid.ts that declares its Jacobi compute twice reports one compute more on its --held line" |

Three guards are read from the code and are untested. `queue` drops a
stir once eight are queued and counts it as dropped, and the scene's
splat loop stops at `STIR_MAX` (8). So a frame dispatches at most 32: 8
splats, then 24 for the solver. With the one draw, that is 33 of the 64
slots. No run queues more than one stir in a frame: the drive script's
mouse and finger take turns, so no check reaches 32 or a dropped stir.
`fluidRunSetup` and `dispatch` also refuse a side past 512 themselves. The
compiler's no-panic proof needs that, but no run reaches it, because the
flag row refuses such a grid first.

The kernels' arithmetic is checked against a Nish reference
(`fluid-reference.ts`), not trusted. "gfx: the fluid kernels' splat,
advect, divergence, 20 Jacobi steps, project and dye advect over 12 frames
of 30x17 on the GPU match the Nish reference within 0.001" runs the whole
frame. "gfx: the fluid's project step on the GPU leaves under half the
velocity's divergence" checks what the projection is for. Each of four
mutants must miss the reference:

- "gfx: a fluid kernel with its advect tracing forward instead of back
  misses the Nish reference"
- "gfx: a fluid kernel with its project leaving the pressure's gradient in
  misses the Nish reference"
- "gfx: a fluid kernel with its Jacobi steps reading the same pressure
  storage every step misses the Nish reference"
- "gfx: a fluid kernel with its velocity and density faded by the frame,
  not by the second misses the Nish reference"

The fade is by the second, not by the frame, so the smoke thins at the
same rate at 60 and 120 frames a second: the reference frames alternate
1/30 and 1/120 of a second, and "gfx: the fluid reference left to itself
for one second holds the same dye within 2% at 60 and at 120 steps a
second" fails when the reference's fade is made per frame (18.92 against
13.22).

A stir splats along the segment from the pointer's last position to its
new one, so a fast stroke is one trail. "gfx: a fast stroke of 23 cells in
one frame splats one continuous trail on the GPU, every cell along it at
least half its peak" checks it, and "gfx: a fluid kernel with its splat at
the stroke's end only, not along its segment misses the continuous trail"
is its mutant.

## The ray tracer demo (WP101 S4)

`examples/gfx/demos/raytrace.ts` traces its frames on the CPU
(`raytrace-kernel.ts`) and hands them to `nish/gfx` with
`gfxPresentPixels`, or at half size through `GFX_FRAMEBUFFER` and
`gfxPresent`. It adds no new attack surface: no shim, page or `std/` code
and no WGSL. The only input it reads is the harness's flags, its own
`--frame-ms` and `--frame-cost`, and the window's pointer, wheel, touches
and keys, which only move the camera's aim within the pitch and distance
bounds `raytrace-run.ts` clamps to. Its own bounds are below.

| Bound | Where | Check that fails without it |
| --- | --- | --- |
| A `--frame-ms` or `--frame-cost` not more than 0 and up to 1000, or with no value, exits 2 before a window opens | the flag loop in `examples/gfx/demos/raytrace.ts` | "gfx: raytrace.ts refuses --frame-ms 0 with status 2 before a window opens", and the same for `--frame-ms 1001`, `--frame-ms NaN`, "--frame-ms with no value", `--frame-cost 0`, `--frame-cost 1001` and "--frame-cost with no value" |
| A half-size frame is at most `GFX_FRAMEBUFFER_MAX_WIDTH` by `GFX_FRAMEBUFFER_MAX_HEIGHT` (960 by 540), so a 1920x1080 window's moving frames fit `GFX_FRAMEBUFFER` and none is refused | the half size in `raytrace-run.ts` (`hw`, `hh`) | "gfx: raytrace: a 1920x1080 run whose frames miss their budget draws at half size into GFX_FRAMEBUFFER with no present refused" |
| A frame past the framebuffer's bounds is refused by the tone map or the present: it presents nothing and is counted, and nothing is written past `GFX_FRAMEBUFFER` | the tone map's target check and `gfxPresent`, and the `refused` count in `raytrace-run.ts` | "gfx: raytrace: presenting past the framebuffer bounds is refused", which draws the half-size frame at the full 1920x1080 and expects the report's `refused` above 0 |
| Each band of rows starts two rows after the last (`BAND_ROWS`), so the bands threads fill tile the frame once, and the threads' answers join into the accumulator as one thread's would | `traceBand` and the join in `raytraceSample` (`raytrace-kernel.ts`) | "gfx: raytrace: a kernel with its bands of rows starting a row apart, not two misses the grid"; "gfx: raytrace: one thread and three hash alike" |

Two guards are read from the code and are untested. `raytraceSample` and
`traceBand` refuse a frame of 0, or past 1920 by 1080, on a side, and a
band past 1080: no run reaches them, because `raytrace-run.ts` scales the window's
size to fit the same bounds first. The join's loop also stops at the accumulator's
length, which the compiler's no-panic proof needs.

## The nave demo (WP101 S6)

`examples/gfx/demos/nave.ts` is a program on the S15a API. It adds no new
attack surface: it brings no shim, page or `std/` code. Its WGSL is the
demo's own (`nave-scene.ts`). The only input it reads is the harness's
flags, its own `--quality` and `--frame-ms`, and the window's pointer, wheel and touches.
Its own bounds are below. Each row's check failed against the mutant it
names, which was run in a scratch copy of `examples/gfx/demos/`.

| Bound | Where | Check that fails without it |
| --- | --- | --- |
| `--quality` takes one digit from 1 to 4; a value out of that range, not a single digit, or missing exits 2 before the GPU opens | `naveRunQuality` (`examples/gfx/demos/nave-run.ts`) and the flag loop (`examples/gfx/demos/nave.ts`) | "gfx: nave.ts refuses --quality X with status 2 before the GPU opens", once each for `5`, `0`, `x`, `2.5` and "with no value". With `naveRunQuality`'s range test removed, `--quality 5` and `--quality 0` both ran and exited 0 |
| `--frame-ms` takes milliseconds, more than 0 up to 1000; a value out of that range, not a number, or missing exits 2 before the GPU opens. It moves only the quality's judge, never the camera's step or the clock | `naveRunFrameMs` and `naveRunUpdate` (`examples/gfx/demos/nave-run.ts`) and the flag loop (`examples/gfx/demos/nave.ts`) | "gfx: nave.ts refuses --frame-ms X with status 2 before the GPU opens", once each for `0`, `-5`, `1001`, `x` and "with no value". With `naveRunFrameMs`'s range test removed, all four values ran and exited 0. "gfx: nave.ts with its frames read as 40 ms steps its quality down from 3 to 1 in 60 frames and draws every frame at scale 1" holds the judge to the synthetic time: with `naveRunUpdate` passing the measured seconds instead, the run kept quality 3 with no change |
| A frame moves the camera no further than `1 - exp(-9·dt)` of its gap, with `dt` the frame's measured time clamped to 1/20 of a second, so a hitch moves it as one frame of 1/20 does | `naveStepOf` and `naveCameraStep` (`examples/gfx/demos/nave-camera.ts`) | "gfx: the nave's camera under a scripted drag, wheel step, pinch and hitch moves no frame further than its eased share allows, at 60 and at 120 frames a second". `nave-motion.ts` clamps its own bound rather than calling `naveStepOf`. With `naveStepOf`'s clamp removed, the 0.3-second hitch moved the camera 2.57 times its share at 120 frames a second. "gfx: a nave camera that eases by a fifth a frame, not by the second, moves a frame past its eased share at 120 frames a second" is the per-frame mutant |

Two guards are read from the code and are untested:

- **The scale.** The App pins `minScale` and `maxScale` to 1, so the
  frame keeps the target's size and the quality pays for a slow device.
  "gfx: nave.ts with its frames read as 40 ms steps its quality down from
  3 to 1 in 60 frames and draws every frame at scale 1" reads scale 1 from
  the `--held` line. But no mutant fails it. `std/gfx/scale.ts`'s
  controller reads only the CPU's measured frame time, which `--frame-ms`
  does not change, and this demo's cost is on the GPU. On 433147d0, before
  `--frame-ms`, a build with `minScale` 0.5 still drew every frame of a
  60-frame run at 1280x720 at scale 1.
- **The uniforms.** A frame writes 16 floats (64 bytes) of uniforms and
  draws one triangle of three vertices: `naveDraw`'s loop stops at 16.
  `naveUniforms` also clamps a quality outside 1 to 4 to the nearest
  level, so the step and sample counts the shader reads are always one of
  the four rows of its tables. No check counts the writes, and no run
  reaches the clamp, because `naveRunQuality` refuses such a value first.

The frame itself is checked, not trusted. "gfx: nave.ts's frame at 320x180
from the camera's first pose matches tests/gfx/grids/nave.txt on a 64x36
grid" holds it, and both mutants of "gfx: a nave.ts with X draws a frame
whose grid misses the demo's by more than 8" (the fog and the ambient
occlusion) must miss the demo's own frame from the same run. The tolerance
of 8 covers Metal, which drew one cell 7 from lavapipe's golden; on
lavapipe the fog mutant missed by 171 and the ambient occlusion's by 14. "gfx: the nave drawn in Chromium by nish/page/gfx
matches nave.ts's native frame at 320x180: every byte within 96, 1.5 apart
on average and under 1% of pixels more than 12 apart" holds the browser's
frame to the native one; its mean is over the r, g and b bytes only, and was
0.55 on lavapipe.

## Game input (WP101 S2)

WP101 S2 adds the wheel's deltas in pixels, touch controls
(`nish/gfx/touch`), an action map (`nish/gfx/actions`), focus loss and
gamepad rumble. What reaches it from outside the program is the window
system's wheel and focus events, the browser's `WheelEvent` (its deltas and
`deltaMode`), the touches and pad axes the existing input paths already
bound, and a game's own rumble asks, which the page and the shim pass to
the pad. Each row names the check in `tests/gfx/checks/input.js` that fails
when its bound is removed.

| Bound | Where | Check that fails without it |
| --- | --- | --- |
| A native wheel delta past 65536 pixels is held to it, so the fixed-point word cannot overflow | `gfxWheelFixed` (`std/gfx/input.ts`) | "gfx input: gfxWheelFixed clamps a huge delta" and "gfx input: a mutant that drops the native wheel clamp loses \"wheel fixed 16777216 -16777216 384\"" |
| A native wheel delta of NaN or infinity is 0 | `gfxWheelFixed` (`std/gfx/input.ts`) | "gfx input: gfxWheelFixed drops a NaN and an infinity" and "gfx input: a mutant that drops the native wheel's NaN and infinity guard loses \"wheel nan 0 0\"": without the guard an infinity reads as the 65536-pixel clamp |
| A native wheel's notches are 48 pixels each, summed within the step and 0 on the next step with none | the wheel kind in `gfxPushWindowEvent`, `GfxInput`'s wheel sum (`std/gfx/input.ts`) | "gfx input: a native wheel sums its notches as 48 pixels each within the step" and "gfx input: the wheel starts each step at zero". The shim's `* 256` that makes the fixed-point word is not reached (GFX-27) |
| A page wheel's delta in lines is 16 pixels a line and in pages the canvas height a page; one in pixels is recorded as is | the wheel listener (`runtime/page-gfx.mjs`) | "gfx input: a page wheel in lines records 16 pixels a line", "gfx input: a page wheel in pages records the canvas height a page", "gfx input: a page wheel in pixels records its delta as is" and "gfx input: a page mutant that drops the page wheel's deltaMode units fails \"a page wheel in lines records 16 pixels a line\"" |
| A page wheel delta of NaN or infinity records no scroll, and one past 65536 pixels is held to it | the wheel listener (`runtime/page-gfx.mjs`) | "gfx input: a page wheel of NaN or infinity records no scroll", "gfx input: a page wheel's huge delta clamps to 65536 pixels", "gfx input: a page mutant that drops the page wheel's finite test fails \"a page wheel of NaN or infinity records no scroll\"" and "gfx input: a page mutant that drops the page wheel's clamp fails \"a page wheel's huge delta clamps to 65536 pixels\"" |
| `gfxPadRumble` refuses a pad index out of range and asks nothing for it, and writes only inside its pad's four words | `gfxPadRumble` (`std/gfx/input.ts`) | "gfx input: gfxPadRumble refuses a pad out of range" and "gfx input: a mutant that drops gfxPadRumble's pad and slot range does not link": without both guards the prover refuses the table index |
| A rumble's strengths are held to 0..65535, NaN and a negative read as 0, and its time is held to 0..`GFX_RUMBLE_MAX_MS` (10000) | `gfxRumbleLevel`, `gfxPadRumble` (`std/gfx/input.ts`) | "gfx input: gfxPadRumble scales its levels to 0..65535", "gfx input: gfxPadRumble clamps a level above 1 to 65535", "gfx input: gfxPadRumble clamps its time to 10 seconds", "gfx input: gfxPadRumble clamps a negative time to 0", "gfx input: gfxPadRumble reads a negative level as 0", "gfx input: gfxPadRumble reads a NaN level as 0", "gfx input: a mutant that drops gfxPadRumble's level clamp at 0 loses \"rumble low negative 0\"" and "gfx input: a mutant that drops gfxPadRumble's time clamp loses \"rumble time 10000\"". A NaN level would read as 0 without the clamp too (`toI32(Math.round(NaN))` is 0), so its row states the result, not the guard |
| The page plays only a rumble asked since the last turn, once, and on the asked pad's own actuator; a pad with no `vibrationActuator` is a no-op, and a rumble table shorter than four pads plays nothing | `playRumble` (`runtime/page-gfx.mjs`) | "gfx input: a page rumble plays dual-rumble on the asked pad's vibrationActuator", "gfx input: a page rumble clears the ask it played", "gfx input: a cleared rumble ask plays nothing", "gfx input: a page rumble of fewer words than four pads plays nothing", "gfx input: a page rumble on a pad with no motors is a no-op", "gfx input: a page mutant that drops the page rumble's word count fails \"a page rumble of fewer words than four pads plays nothing\"" and "gfx input: a page mutant that drops the page rumble's actuator test fails \"a page rumble on a pad with no motors is a no-op\"" |
| A native window that loses the focus releases every key, mouse button and finger it held | `gfxNativeReleaseAll`, the focus kinds in `gfxPushWindowEvent` (`std/gfx/input.ts`) | "gfx input: a lost focus releases the held key, mouse button and finger" and "gfx input: a mutant that drops the release a lost focus makes loses \"focus lost false 0 1 false false\"". The shim's translation of SDL's focus events to kinds 17 and 18 is not reached (GFX-27) |
| `GfxActionMap` refuses a bind to an action, pad or mouse button out of range | `GfxActionMap.bind` (`std/gfx/actions.ts`) | "gfx input: GfxActionMap refuses a bad mouse button, pad or action" |
| A pad stick's dead zone is round, a dead zone is clamped to 0..0.95, a level is capped at 1, and an action's pair longer than 1 is normalised to length 1 | `gfxDeadZone`, `GfxActionMap.update` (`std/gfx/actions.ts`) | "gfx input: a pad stick's dead zone is round, so a diagonal inside it reads 0", "gfx input: a pad axis's dead zone is clamped below 1 and at 0", "gfx input: a pad axis caps its level at 1 before the action normalises", "gfx input: an action's axes longer than 1 are normalised to length 1", and the mutants that drop each: "gfx input: a mutant that drops the radial dead zone loses \"action round true true true\"", "gfx input: a mutant that drops the dead zone's clamp loses \"action axis true true true\"", "gfx input: a mutant that drops a level's cap at 1 loses \"action capped true true\"" and "gfx input: a mutant that drops the normalisation of a pair longer than 1 loses \"action diagonal true true\"" |
| A stick or pad button bound to one pad reads only that pad | `GfxActionMap.update` (`std/gfx/actions.ts`) | "gfx input: a stick bound to one pad reads only that pad", "gfx input: a pad button bound to one pad is down only from that pad", "gfx input: a mutant that drops a stick binding's pad filter loses \"action one pad 0 true true true\"" and "gfx input: a mutant that drops a pad button binding's pad filter loses \"action pad button false true 3\"" |
| A `GfxStick`'s vector is held to its rim, and a stick whose finger lifts re-anchors on a finger resting inside it | `GfxStick.update` (`std/gfx/touch.ts`) | "gfx input: a GfxStick pushed past its rim reads 1 with its knob on the rim", "gfx input: a GfxStick re-anchored reads its push from the new anchor", "gfx input: a mutant that drops GfxStick's rim loses \"stick 1 0 true 70\"" and "gfx input: a mutant that drops GfxStick's re-anchoring loses \"stick anchor move 0 -1\"" |
| A `GfxStick` reads 0 inside its dead zone and takes no touch outside its region | `GfxStick.update`, `GfxStick.contains` (`std/gfx/touch.ts`) | "gfx input: a GfxStick inside its dead zone reads 0", "gfx input: a GfxStick ignores a touch outside its region", "gfx input: a mutant that drops GfxStick's dead zone loses \"stick dead 0 true\"" and "gfx input: a mutant that drops GfxStick's region test loses \"stick outside false\"". The region test's mutant drops only its left edge; the other three edges have no mutant |
| A `GfxPinch` keeps its pair when a third finger lands, and a new pair starts at scale 1 | `GfxPinch.update` (`std/gfx/touch.ts`) | "gfx input: a GfxPinch keeps its pair when a third finger lands", "gfx input: a GfxPinch reads its pair's spread with a third finger down", "gfx input: a GfxPinch picks a new pair, at scale 1, when one of its pair lifts", "gfx input: a mutant that drops GfxPinch's keeping of its pair loses \"pinch third spread 2 -50 0\"" and "gfx input: a mutant that drops GfxPinch's scale 1 for a new pair loses \"pinch third repick 1 0 0 true\"" |
| A `GfxDrag` moves only past its slop, a drag that moved is no tap, and a long press needs a drag that neither moved nor was joined | `GfxDrag.update` (`std/gfx/touch.ts`) | "gfx input: a GfxDrag past its slop moves by the step's motion", "gfx input: a GfxDrag that moved is no tap", "gfx input: a GfxDrag held still past its time is one long press and no tap", "gfx input: a GfxDrag held past its time after it moved is no long press", "gfx input: a mutant that drops GfxDrag's slop loses \"drag move true 30 0\"", "gfx input: a mutant that drops GfxDrag's no tap after a move loses \"drag move tap false\"", "gfx input: a mutant that drops GfxDrag's one long press per drag loses \"drag long 1 false\"" and "gfx input: a mutant that drops GfxDrag's no long press after a move loses \"drag move hold 0\"" |
| A `GfxDrag` a second finger joins is spent: no move (its `dx` and `dy` are 0 and `moved` holds, however far the finger goes), no tap and no long press until every finger has lifted, so a pinch never ends in a tap or a long press on the finger left | `GfxDrag.update` (`std/gfx/touch.ts`) | "gfx input: a GfxDrag a second finger joins reports no motion", "gfx input: a GfxDrag a second finger joined moves past its slop with no motion", "gfx input: a mutant that drops GfxDrag's stop on a second finger loses \"drag joined 0 0 false\"", "gfx input: a GfxDrag pinched and then lifted is no tap", "gfx input: a GfxDrag starts no drag on the finger left after a pinch", "gfx input: a GfxDrag held by the finger left after a pinch is no long press", "gfx input: a GfxDrag a second finger joined is no tap on its lift", "gfx input: a mutant that drops GfxDrag's wait for every finger to lift after a second one loses \"drag pinch lift down false\"" and "gfx input: a mutant that drops GfxDrag spending a drag a second finger joins loses \"drag joined lift tap false\"". Before the wait, the finger left after a pinch started a new drag and gave a tap or a long press; the first four checks fail on that code |

## Game audio (WP101 S3)

WP101 S3 adds `nish/gfx/audio`: a game registers sounds made with
`nish/synth` once and plays them by id, with a volume and a pan, on a fixed
number of voices. Natively the shim plays them through SDL audio, one
`SDL_AudioStream` per voice; on the web the page plays them through WebAudio.
What reaches it from outside the program is a game's own samples, rates, ids,
volumes and pans, the audio device SDL opens or fails to open, and the
browser's `AudioContext` and its autoplay rule. Each row names the check in
`tests/gfx/checks/audio.js` that fails when its bound is removed.

| Bound | Where | Check that fails without it |
| --- | --- | --- |
| A sound of no samples, or at a rate under 8000 Hz or over 96000 Hz, is refused with `GFX_NO_SOUND` | `gfxAddSound` (`std/gfx/audio.ts`) | "gfx audio: gfxAddSound refuses a sound of no samples", "gfx audio: gfxAddSound refuses a rate under 8000 Hz", "gfx audio: gfxAddSound refuses a rate over 96000 Hz", and "gfx audio: a mutant that drops gfxAddSound's test for no samples loses \"sound empty -1\"", "... gfxAddSound's lowest rate loses \"sound rate low -1\"" and "... gfxAddSound's highest rate loses \"sound rate high -1\"" |
| Every sound fits one 1048576-sample pool, and a sound one sample past it is refused | `gfxAddSound` (`std/gfx/audio.ts`) | "gfx audio: gfxAddSound refuses a sound one sample past the 1048576-sample pool" and "gfx audio: a mutant that drops gfxAddSound's two tests of the room left in the pool loses \"sound past total -1\"". The mutant drops both tests together: each backs the other, so a mutant of one alone leaves every check green |
| A voice holds at most one sound of at most 1048576 stereo `f32` frames: 8 bytes a frame, so at most 8 MiB a voice and about 128 MiB over all 16 voices, besides the 4 MiB mono pool std keeps | `gfxAddSound` (`std/gfx/audio.ts`), `nishgfx_audio_play` (`runtime/gfx/nish-gfx.c`) | Read from the code: the figure follows from the pool bound above, which "gfx audio: gfxAddSound refuses a sound one sample past the 1048576-sample pool" checks; no check measures the memory a voice holds |
| At most 64 sounds; the 65th is refused | `gfxAddSound` (`std/gfx/audio.ts`) | "gfx audio: gfxAddSound gives 64 sounds and refuses the 65th". The count test is backed by the table index's own guard, so no mutant reaches it (GFX-29) |
| A play of a sound id never given, past the last or negative, takes no voice and answers `GFX_NO_VOICE` | `gfxPlaySound` (`std/gfx/audio.ts`) | "gfx audio: gfxPlaySound answers GFX_NO_VOICE for a sound id past the last and for -1" and "gfx audio: a mutant that drops gfxPlaySound's test for a sound it holds loses \"play unknown -1 -1\"" |
| A volume is held to 0..1 and a pan to -1..1; a NaN volume is 0 and a NaN pan the middle | `gfxPlaySound` (`std/gfx/audio.ts`) | "gfx audio: gfxPlaySound holds a volume of 2 to 1 and a pan of -5 to -1, a volume of -1 to 0 and a NaN pan to the middle, and a pan of 5 to 1 while keeping a volume of 0.25", and the five mutants that drop gfxPlaySound's highest volume, lowest volume, leftmost pan, rightmost pan and NaN pan, each of which loses "clamp 0 1 -1 1 0 0 2 0.25 1". Natively the shim also maps a NaN pan to the middle (`nishgfx_audio_play`), behind std's clamp, so no check reaches it |
| At most 16 voices play at once; a play with all 16 busy answers `GFX_NO_VOICE` and replaces nothing | `gfxPlaySound` (`std/gfx/audio.ts`) | "gfx audio: gfxPlaySound answers GFX_NO_VOICE with all 16 voices busy" and "gfx audio: a mutant that drops gfxPlaySound's test for a free voice loses \"voices full -1\"" |
| A stop of a voice out of range or already free is refused and counts nothing | `gfxStopSound` (`std/gfx/audio.ts`) | "gfx audio: gfxStopSound refuses voice 16 and voice -1", "gfx audio: gfxStopSound frees a busy voice once and refuses it free" and "gfx audio: a mutant that drops gfxStopSound's test for a busy voice loses \"stop twice true false\"". The range test is backed by the table index's own guard (GFX-29) |
| Natively, a voice stays busy for its sound's length and a stop frees it for the next play | `gfxPlayVoice` (`std/gfx.ts`), `nishgfx_audio_busy` (`runtime/gfx/nish-gfx.c`) | "gfx audio: under the dummy driver, a stop frees voices 3 and 5 for the next plays, a muted play still takes a voice, and stopping all 16 counts 16" and the same check "with no audio device" |
| Natively, a muted play is counted and sends nothing to the device | `gfxPlayVoice` (`std/gfx.ts`), `nishgfx_audio_play` (`runtime/gfx/nish-gfx.c`) | "gfx audio: under the dummy driver, 19 plays and 19 stops reach SDL and only the muted play is silent" |
| With no audio device every play is counted, silent and harmless, and the game runs on | `audio_open`, `nishgfx_audio_play` (`runtime/gfx/nish-gfx.c`) | "gfx audio: the native audio program runs to 0 with no audio device" and "gfx audio: with no audio device, the same 19 plays and 19 stops are counted and all 19 are silent" |
| Natively, a voice whose sound has ended is free again with no stop | `gfxPlayVoice` (`std/gfx.ts`), `nishgfx_audio_busy` (`runtime/gfx/nish-gfx.c`) | "gfx audio: under the dummy driver, a voice whose one-sample sound has ended is free again with no stop" and the same check "with no audio device" |
| A stop asked in the same turn as a play of its voice is counted, natively and on the page | `gfxStopSound` (`std/gfx/audio.ts`), `gfxPlayAudio` (`std/gfx.ts`), `createGfxAudio` (`runtime/page-gfx.mjs`) | "gfx audio: under the dummy driver, 19 plays and 19 stops reach SDL and only the muted play is silent", "gfx audio: a page play and stop of one voice in one turn starts nothing, silences what the voice played, and counts both stops" and "gfx audio: a page mutant that drops the page's count of the stops asked fails ..." |
| A key press, pointer press, pointer release or pad press resumes the page's audio context; one after the context runs makes no second context and asks no resume | `createGfxAudio`, `startGfx` (`runtime/page-gfx.mjs`) | "gfx audio: on the page, a key press resumes the audio context", the same for a pointer press, a pointer release and a pad button pressed while the loop polls, and "gfx audio: a page mutant that drops a key's unlock leaves a key press resuming nothing", with one such mutant for each of the four; "gfx audio: a page gesture after the context runs makes no new context and asks no resume", which "gfx audio: a page mutant that drops the page's one context fails ..." and "gfx audio: a page mutant that drops the page's resume only of a context that is not running fails ..." each turn false |
| The page makes no `AudioContext` before the first key, pointer or touch, and a play before it is counted and silent | `createGfxAudio` (`runtime/page-gfx.mjs`) | "gfx audio: a page play before the first gesture is counted, silent, and makes no context" and "gfx audio: a page mutant that drops the page's count of silent plays fails \"a page play before the first gesture is counted, silent, and makes no context\"" |
| On the page, a muted play is counted and silent, and mute sets the master gain to 0 | `createGfxAudio` (`runtime/page-gfx.mjs`) | "gfx audio: a page play while muted is counted and silent, and the master gain is 0", "gfx audio: a page mutant that drops the page play's mute test fails ..." and "gfx audio: a page mutant that drops the page's master gain under mute fails ..." |
| A page stop is counted and stops its source; a voice played and stopped in one turn starts nothing and silences what it played | `createGfxAudio` (`runtime/page-gfx.mjs`), `gfxPlayVoice` (`std/gfx.ts`) | "gfx audio: a page stop is counted and stops its source, and unmuting sets the master gain to 1", "gfx audio: a page play and stop of one voice in one turn starts nothing, silences what the voice played, and counts both stops", "gfx audio: a page mutant that drops the page's stop fails ..." and "gfx audio: a page mutant that drops the page's silencing of a voice played and stopped in one turn fails ..." |
| A page voice stays busy until its sound ends and is freed after | `createGfxAudio` (`runtime/page-gfx.mjs`) | "gfx audio: a page voice stays busy until its 1 s sound ends and is freed after" and "gfx audio: a page mutant that drops the page voice's end time fails ..." |
| On the page, a play of sound -1, of a sound past the count or of one past the sound table, or one whose buffer the browser refuses, is counted and silent and starts nothing | `createGfxAudio` (`runtime/page-gfx.mjs`) | "gfx audio: a page play of sound -1, of a sound past the count, or of one past the sound table is counted, silent, and starts nothing", which the three page mutants that drop the page play's test for a negative sound id, its test against the sound count and its test against the sound table's length each turn false; "gfx audio: a page play whose buffer the browser refuses is counted, silent, and starts nothing" and "gfx audio: a page mutant that drops the page play's test for a refused buffer fails ..." |
| The page records every added sound as loaded, so `gfxPlayAudio` sends each sound once | `createGfxAudio` (`runtime/page-gfx.mjs`), `gfxPlayAudio` (`std/gfx.ts`) | "gfx audio: a page play records every added sound as loaded" and "gfx audio: a page mutant that drops the page's record of the sounds loaded fails ..." |
| Closing the page audio stops every sounding source and drops the context, so a later gesture makes a new one | `createGfxAudio` (`runtime/page-gfx.mjs`) | "gfx audio: closing the page audio stops every sounding source, and a later gesture makes a new context", which "gfx audio: a page mutant that drops the page close's stop of every voice fails ..." and "gfx audio: a page mutant that drops the page close's drop of the context fails ..." each turn false |

## The arena demo (WP101 S7)

`examples/gfx/demos/arena.ts` is a program on `nish/gfx`, its action map,
touch sticks, rumble and audio (S2, S3). It adds no new attack surface: no
shim, page or `std/` code. Its WGSL is the demo's own (`arena-draw.ts`).
The only input it reads is the harness's flags, its own `--bot`,
`--drive`, `--steps`, `--grid`, `--pixels` and `--held`, and the window's
keys, mouse, pad and touches, all read through the action map. Its bounds
are below. Each row's check runs on the native build under lavapipe; the
browser draws the same frame ("gfx: in the browser,
examples/gfx/demos/web/arena.ts's 320x180 frame of 2 held seconds is the
native frame: no channel more than 128 apart, and at most 64 pixels more
than 8").

| Bound | Where | Check that fails without it |
| --- | --- | --- |
| The floor's lights blend with `GFX_BLEND_ALPHA`: each light is its colour with a falloff as alpha, so overlapping lights mix toward the nearer colour rather than add past white | the light shader's `gfxShaderBlend` in `arenaDrawSetup` (`examples/gfx/demos/arena-draw.ts`) | "gfx: arena.ts's frame of 2 held seconds at 320x180, its floor lit through GFX_BLEND_ALPHA lights, matches tests/gfx/grids/arena.txt as a 64x36 grid", against "gfx: an arena.ts whose floor lights blend by GFX_BLEND_NONE for GFX_BLEND_ALPHA misses tests/gfx/grids/arena.txt" and "gfx: an arena.ts whose floor lights blend by GFX_BLEND_ADD for GFX_BLEND_ALPHA misses tests/gfx/grids/arena.txt" |
| Every frame draws fewer than `GFX_MAX_SPRITES` (16384) sprites in its one `SpriteBatch`, so the batch drops none. The check asserts only the bound and a drop count of 0; the recorded run's most in a frame, which no check asserts, was 191, over 3600 frames of the bot to wave 11 | `arenaFrame` (`examples/gfx/demos/arena-draw.ts`) | "gfx: over 3600 frames of the bot, every arena.ts frame draws fewer than GFX_MAX_SPRITES (16384) sprites and drops none" |
| Losing the window's focus, or the pad that plays being unplugged, pauses play: no step moves the game until play resumes | `arenaRunTick` (`examples/gfx/demos/arena-run.ts`) | "gfx: arena.ts losing the focus at step 40 pauses, and skips the last 80 of 120 steps", "gfx: arena.ts paused by the lost focus leaves the game as it was at step 40: the score, the ship's place and the game's 40 steps", "gfx: an arena.ts whose paused step does not return runs the game past step 40 with the focus lost" and "gfx: arena.ts driven by pad 0's sticks moves the ship through the action map and scores 150, each kill asking the pad to rumble and asking its explosion sound, and the pad unplugged pauses the last 30 steps" |
| A `--drive` run does not depend on what the real window sends: the drive reads the platform's events each step before the game does, and pushes back the keys it holds and, until focus mode's blur at step 40, the focus, so a focus lost and regained at a step no run fixes leaves the run as it was. The second check runs the same drive twice on every gfx lane and compares the `--held` lines, all but the device's `soundsPlayed` | `drive` (`examples/gfx/demos/arena-run.ts`) | "gfx: arena.ts driven by keys gives the same --held line when the window loses and regains its focus at step 20" (the old drive, which let the blink release its keys, scored 50 there, not 150) and "gfx: arena.ts driven by keys twice gives the same --held line, but the sounds the device played" |

Four guards are read from the code and are untested. The game's pools hold
at most 48 enemies, 32 shots and 96 sparks (`ENEMY_MAX`, `SHOT_MAX` and
`SPARK_MAX` in `arena-game.ts`), and `arena-draw.ts`'s `light` adds none past
`LIGHT_MAX` (40, `arena-draw.ts`): those caps are what keeps a frame's
sprites far under the batch's, but no check fills a pool, so removing one
leaves the section green. `--steps` refuses a value that is not a whole
number from 1 to 36000, and `--drive` one that is not `keys`, `pad`,
`touch` or `focus`, each with exit 2; no check passes a bad value. The
rumble a hit, a kill, a blow to the ship or a death asks for goes to every connected
pad through `gfxPadRumble`, whose slot bound is S2's (GFX-26); natively no
pad is attached, so the check counts the asks, not a motor. The bot's own
play asks for none ("gfx: arena.ts's bot playing with pad 0 connected kills
and asks the pad for no rumble"). The draw counts the lights `light` drops
past `LIGHT_MAX` in the `--held` line's `lightsDropped`, but no check
reaches the cap.

## Findings

| ID | Severity | Where | Finding | Status |
| --- | --- | --- | --- | --- |
| GFX-1 | Low | `nishgfx_bind_group_desc_buffer` (`nish-gfx.c:1151`) | A bind group entry of size 0 reached wgpu-native as 0. wgpu-native panicked ("invalid size", `src/conv.rs`), and because its panic cannot unwind across the C ABI the process aborted. A program could stop itself with one ordinary argument. | **Fixed.** Size 0 now means the rest of the buffer (`WGPU_WHOLE_SIZE`), as it already did in `nishgfx_pass_set_vertex_buffer`. "gfx: a bind group entry of size 0 binds the rest of the buffer instead of aborting the process" aborted before the fix and passes after it. |
| GFX-2 | Low | `nishgfx_adapter_request` (`:715-721`), `nishgfx_device_request` (`:811-815`), `nishgfx_offscreen_read` (`:1581-1585`), `buffer_read` (S11, `:1767-1771`; its page side is GFX-14) | A request wgpu-native has not answered after 1000 rounds of `wgpuInstanceProcessEvents` aborts the process. The pending callback still points at a stack frame, so returning would let a late answer write into freed stack. The abort is the safe exit, but it is a stop no caller can catch. | **Open.** Untested: no driver here leaves a request unanswered, and no test provokes one. |
| GFX-3 | Low | every call into wgpu-native | wgpu-native validates through its error callback, but some malformed input panics instead (`nm` shows `handle_error_fatal` in `libwgpu_native.a`), and a panic aborts the process. The shim screens the inputs it knows reach a panic (GFX-1, the offscreen sizes, the builder caps, and a null bind group or vertex buffer, which `nishgfx_pass_set_bind_group` and `nishgfx_pass_set_vertex_buffer` (`:1439-1461`) ignore instead of passing on); it cannot list the ones it does not know. | **Open.** Each one found is screened in the shim and gets a triangle line, as GFX-1 did. |
| GFX-4 | Low | `gfxFingerprint` (`src/run-cache.ts:575`) | The run cache keys a graphics build by the shim's sources, the prefix path and its `.fetched` stamp, not by the archives' bytes. A prefix whose `libSDL3.a` or `libwgpu_native.a` is replaced without a new stamp keeps the cached binary linked against the old ones. | **Open.** Hashing the archives costs tens of megabytes a run. `scripts/fetch-gfx.sh` always writes a new install and stamp, so this needs a prefix edited by hand. |
| GFX-5 | Low | `nishgfx_device_release` (`:829-838`), the callbacks' userdata (`:801`, `:803`) | The device-lost and uncaptured-error callbacks hold the device struct, and `nishgfx_device_release` frees it after one round of events. wgpu-native keeps the device alive while any object made from it lives, so a buffer, pipeline or pass used after its device is released can fire a callback into freed memory. `nish-gfx.h` tells the program to release a device's objects first, a surface before its window and the instance last (`nish-gfx.h:377-379`, `:218-219`, `:189-190`); nothing enforces any of it. In std/gpu, `GpuContext` closes its surface, device, adapter, instance and window in that order, and a handle opened with `using` after its context in one scope closes before it. But the compiler does not tie a handle to the context it was opened on: a function that opens a `GpuContext` with `using` and returns `createBuffer(gpu, …)` compiles, and its caller holds a `Buffer` whose device is released. | **Open.** Untested: no check uses an object after its device. Counting a device's live objects, or giving the callbacks a block that release only disconnects, would close it at the shim; a compiler rule that a handle opened from another's field may not outlive it would close it for std/gpu. |
| GFX-6 | Low | `GpuContext.endFrame`, `GpuContext.lost` and the factories (`std/gpu/*.ts`), `nishgfx_device_lost` | A lost device is meant to reach a std/gpu program as an `Err` of kind `GPU_ERROR_DEVICE_LOST`, and every factory refuses to open on it. Nothing here loses a device, so neither path has run. | **Open.** Untested: lavapipe does not lose a device on request, and wgpu-native v29 has no call that forces a loss. |
| GFX-7 | Low | `HostTable` (`runtime/page.mjs`), every `nish/page/gpu` table | A freed slot is reused with no generation tag, so a handle the program kept after releasing its object names whatever object takes the slot next, of the same kind, instead of throwing. Read from the code, not checked: std/gpu's handle classes close with `using`, which ends the binding that holds the handle, so a std/gpu program keeps one only through a path no check covers; a module that declares the host functions itself can keep one freely. | **Open.** Untested: no check reuses a slot through a stale handle. `runtime/page.mjs` is shared with `nish/page` and outside this stage; a generation in the handle's high bits would close it. |
| GFX-8 | Low | `runGpu` (`runtime/page-gpu.mjs`) | A load, entry or wait that threw left the device `runGpu` had requested open: no caller held it, so nothing could destroy it. | **Fixed.** `runGpu` destroys the device before the throw is passed on. "gfx: nish/page/gpu's runGpu destroys the device when the load, the entry or the wait throws" fails before the fix and passes after it. |
| GFX-9 | Low | `GpuPipelineDesc` validation (`std/gpu/pipeline.wasm32.ts`), `RenderPass.drawFrom` (`std/gpu/frame.wasm32.ts`) | The `wasm32` copies of std/gpu's step and first-vertex/first-instance guards were run by no check. Removing either left the gfx section green, because `nish/page/gpu` refuses the same values with a queued validation error instead of the `GPU_ERROR_USAGE` the native build answers. A program built for `wasm32` would then have read a later device error instead of an `Err` at the call. | **Fixed.** `tests/gfx/web-guards.ts` runs both guards for `wasm32` under Node, through `tests/gfx/web-guards.mjs`'s host, which records every step and first index std/gpu passes and refuses none. "gfx: wasm32 std/gpu answers GPU_ERROR_USAGE for a pipeline of step 3 and passes no step but 1 and 2 to a host that takes any" fails with the step guard removed, and "gfx: wasm32 std/gpu answers GPU_ERROR_USAGE for a draw from first vertex or first instance -1 and passes no first past 2^31 to a host that takes any" with the first-index guard removed. |
| GFX-10 | Low | `event_take`, `nishgfx_event_read`, `nishgfx_events_wait`, `nishgfx_window_set_fullscreen`, `nishgfx_display_refresh_millihz` (`runtime/gfx/nish-gfx.c`) | The pad slots (0 to 3 for SDL's joystick id, a duplicate add, no free slot, a slotted removal), the dropped touch event when `SDL_GetWindowSizeInPixels` fails, the masks on `event_read`'s `out[2]`, `out[3]`, `out[8]` and `out[9]`, and the three functions named are read only from the code ([What reaches the shim from outside](#what-reaches-the-shim-from-outside)). | **Open.** Untested: the bundled SDL has no virtual joysticks, no check makes the size query fail, the four masks see no value wider than they keep, and the triangle has no display mode or wait to drive. |
| GFX-11 | Low | `startGfx` (`runtime/page-gfx.mjs`) | A canvas whose context, configure or renderer threw after `startGfx` had requested its device left that device open, with no caller holding it. | **Fixed.** `startGfx` destroys the device before the throw is passed on, as `runGpu` does (GFX-8). "gfx: nish/page/gfx's startGfx destroys the device it asked for when the canvas fails before the game runs, and rethrows" fails without it. |
| GFX-12 | Low | `GfxNative.presentMode` (`std/gfx.ts`), `ScaleController.side` (`std/gfx/scale.ts`) | Two bounds are read only from the code: `presentMode` answers 0 for a mode the shim reports past `GFX_PRESENT_MAILBOX` (4), and `side` holds a surface side past 16384 to 16384, which keeps the scene target within the 16384 `nishgfx_offscreen_create` takes. A window the scene target cannot match (a side past 16384, or 0 while minimized) gets a null target, and `runApp` draws its frames on the direct path rather than an upscale with binding 1 unset (`scaled` in `std/gfx.ts`). The `stale` guard compares the target with the last drained size, so a resize made after the drain and before the surface acquire draws one frame at the old size, stretched; the next drain remakes the target. | **Open.** Untested: wgpu-native configures no mode past Mailbox, no window here is wider than 16384 pixels or minimized, and no check here can time a resize between the drain and the acquire. |
| GFX-13 | Low | `runApp` and `gfxTakeRefresh` (`std/gfx.ts`), `nishgfx_display_refresh_millihz`, `NISHGFX_EVENT_DISPLAY_CHANGED` (`runtime/gfx/nish-gfx.c`) | `runApp` reads the display's refresh rate at the loop's start and again when the window moves to another display, sets `App.refreshHz` and hands it to `ScaleController.setRefresh`, so dynamic resolution budgets against the display's frame time instead of 60 Hz. Xvfb and SDL's offscreen and dummy drivers all report 0, so no window here shows a nonzero rate or a display change: "gfx: App.refreshHz reports the display's refresh rate, or 0 where it reports none, the same with dynamic resolution and without" passes with the feed removed. The mapping itself, from a reported rate in thousandths of a hertz to the rate and budget the controller aims at with 0 as the 60 Hz fallback, is `gfxScaleRefreshHz` and `gfxScaleBudgetMs` in `std/gfx/scale.ts`, checked with no GPU by "gfx: nish/gfx/scale: a display reporting 0 mHz is budgeted at 60 Hz, one reporting 144000 at 144 Hz, and the 144 Hz budget is the tighter" (it reads `refresh none 0` without the fallback); what stays untested is the wiring, the call at the loop's start and the `NISHGFX_EVENT_DISPLAY_CHANGED` path. Separately, the sRGB check catches the old decode in the upscale but not an RGBA8 scene target with the pass-through upscale, which reads the same opaque mid-grey (188 against 187); that pairing differs only in how dark tones quantise. | **Open.** Untested: a display that reports a rate, or a second display, would drive both paths; a ramp of dark greys would tell the two scene formats apart. |
| GFX-14 | Low | `runGpu` and `gpuBufferRead` (`runtime/page-gpu.mjs`) | GFX-2's page side. `runGpu` waits for the reads the entry started with `Promise.all` and no bound, so a map the browser never settles hangs it, where the shim aborts. The set it waits on is copied once, after the entry returns, so a read started later, by the `after` export, is not waited for. A read the program never takes stays in the host's `reads` list for the host's life. | **Open.** Untested: no browser here leaves a map unsettled, and no check starts a read from `after` or leaves one untaken. |
| GFX-15 | Low | `gfxTargetScaled` (`std/gfx/pass.ts`), `gfxPassSceneSize`, the scene and `GfxPassTargets` that `runApp`'s loop makes again for a new window size (`std/gfx.ts`) | A target declared with `gfxTargetScaled` follows the scene's size, so a window resize makes it again, with the bind groups that sample it. No check resizes the window, natively or in the browser, so that path has not run with passes declared. No demo declares a scaled target since the style chains went. The resize driver `tests/gfx/checks/perf.js` uses (`tests/gfx/resize-x11.c` under Xvfb) reads pixels from `tests/gfx/scale-window.ts`, which declares no passes, and the demo harness has no window mode that driver can read. | **Open.** Untested: the gfx checks that declare passes run at a fixed size. |
| GFX-16 | Low | `gfxPassesDrawable` (`std/gfx.ts:4050`), `GFX_MAX_TARGET_SIDE` (`std/gfx/pass.ts`) | Two things are read only from the code. The native replay checks each record again before it draws (a shader the table holds as usable, a target it has, a uniform slot and the counts), behind the recording's own refusals: no check reaches it with a record the recording let through, so removing it leaves the section green. And a target side is held to 16384, the shim's own limit, not the adapter's: an adapter whose `maxTextureDimension2D` is lower (WebGPU's default is 8192) refuses a larger target as a device error, not as a -1 from `gfxTarget`. `nishgfx_pass_set_viewport` (`runtime/gfx/nish-gfx.c`) sets no viewport for a null pass, a negative corner, a side not above 0, or NaN, and `gfxShaderError`'s test of the shader's state answers `""` for a declared shader that compiled, whose message bytes are zero in any case, so removing that test changes nothing a check sees. `BindGroup.bindTarget` (`std/gpu/texture.ts:274`, and its `wasm32` copy) answers `GPU_ERROR_USAGE` for a target with no texture; nish/gfx never hands it one, and no check does. A game with neither a `scene` nor a `post` hook makes no pass resources: `GfxPassKit` (`std/gfx.ts:938`) and, without dynamic resolution, the scene target's sprite pipeline are made only when `hooks` (`:915`) is true, and the page skips `createGfxPasses` the same way (`runtime/page-gfx.mjs:3105`), but no check counts the resources a hookless game makes, so making them for every game leaves the section green. | **Open.** Untested: the replay's re-check is defence in depth, no adapter here has a limit below 16384, and no check counts a hookless game's pass resources. |
| GFX-17 | Low | `GfxPassGroups.groupFor` (`std/gfx.ts:3717`) | The replay caches 16 bind groups, keyed by the three targets a draw binds, and takes a slot round robin on a miss. A frame whose draws bind more than 16 distinct triples makes a group for each miss, up to one a draw, 64 a frame, every frame: a GPU object made and dropped per draw, which `gfxPassGroupsRebuilt` counts. It is bounded (64 a frame, each released before its slot is reused) but not free, and no check binds more than 3 triples, so the size 16 is pinned by no check. | **Open.** Recorded: the count is the program's to read. |
| GFX-18 | Low | `GfxPassCompute` (`std/gfx.ts:3109`), `buildPassComputes` (`runtime/page-gfx.mjs:1082`) | A compute shader whose WGSL compiles but declares a binding the fixed layout does not have (a storage past the declared count, a read_write storage at 6 in a render shader, a uniform block at another binding) fails at pipeline creation, as a device error rather than a compile error. Both replays drain that error into the shader's message and mark it dead, as they do for WGSL that does not compile, so its dispatches are refused. Read only from the code: the checks give a shader that does not compile, never one that compiles against the wrong layout. | **Open.** Untested: a check that declares one storage and dispatches a shader reading binding 1 would reach it. |
| GFX-19 | Low | `GfxPassStorages` (`std/gfx.ts`), `buildPassStorages` (`runtime/page-gfx.mjs:1037`), pass-layout entry 6 (`pass_storage_stages`, `runtime/gfx/nish-gfx.c:1032`; `passStorageStages`, `runtime/page-gfx.mjs:1181`) | Two paths no check reaches. A storage the device refuses to make, within the recorder's caps, refuses every storage on both sides, so the compute shaders are dead with `GFX_COMPUTE_NO_STORAGE` and the run goes on; no device here refuses one, so that path, natively and on the page, is read only from the code. And the pass layout's read-only storage at binding 6 is seen by the vertex and the fragment stage, less each one whose `maxStorageBuffersInVertexStage` or `maxStorageBuffersInFragmentStage` is 0 (WebGPU's compatibility mode allows either), so on such an adapter the layout is still made and only a shader that reads the storage in that stage is refused. Both stages reading it is checked: the draw of `tests/gfx/passes-compute.ts` reads the storage in its fragment stage too, and with entry 6 seen by the vertex stage alone the native grid reads back black, `unready 3`, and the page counts `unready 4`, failing "gfx: natively, the instanced additive draw of the stepped storage reads back as tests/gfx/grids/passes-compute-native.txt" and "gfx: nish/page/gfx draws 4 frames or more of tests/gfx/passes-compute.ts with no device error, and only the two refused frames not ready". The page's limit gate is checked by "gfx: the page's pass layout shows its storage to both stages, less each one the device's limits allow no storage buffer in"; the native gate, which reads the same two limits from `wgpuDeviceGetLimits`, is read only from the code, since no adapter here reports either as 0. | **Open.** Untested: no adapter here refuses a storage within the caps, and the native limit gate has no adapter that reports a 0 to reach it. |
| GFX-20 | Low | the splat's and the sprites' hue, and the sprites' fragment (`examples/gfx/demos/particles-kernel.ts:494-495`, `:623-624`, `:633`) | Two fixes to the draws came from Metal's grids, and no check here fails without them. A still particle takes the base hue through the `moving` select, because Metal's `atan2(0, 0)` gave a hue no other device did; and each 8-bit step is written a quarter step past k/255 (the `+ 0.25`), so a device that truncates the store keeps k. | **Open.** Untested: the step check's particles all move, a device whose `atan2(0, 0)` is 0 draws the same hue unguarded, and the step check never runs the sprites' fragment; lavapipe rounds the store, and a quarter step is under its grid tolerance. Only Metal's grids have shown either difference. |
| GFX-21 | Low | `startGfx`'s `device.lost` handler and `createGfxLoop`'s `workDone` gate (`runtime/page-gfx.mjs`) | The gate that holds `framesInFlight` frames unsettled waits on any `workDone` that does not settle, drawing nothing meanwhile. Whether a browser settles a lost device's `onSubmittedWorkDone` is unverified, so `startGfx` stops the game and passes the loss to `onError` when `device.lost` resolves while it runs; its own `stop()` destroys the device, which resolves `lost` too, and is told apart by the `stopped` flag; `fail()` reports in a `finally`, so a throw from `stop()` still reaches `onError` or the console. The handler is pinned by its source ("gfx: nish/page/gfx's startGfx stops the game and calls onError when the device is lost, unless it stopped first" and "gfx: nish/page/gfx's startGfx reports an error through onError or the console even when stop() throws"); nothing loses a device under a running game, and a device that is not lost but never settles its work, a browser fault, still holds the gate with no bound. | **Open.** Untested: no browser here loses a device on request; a fake device whose `lost` resolves under a started game, with a renderer stand-in, would drive the handler. |
| GFX-22 | Low | `nish_jobs_run` and `nish_wasm_replay` (`runtime/runtime-parallel.c`, `runtime/runtime-wasm.c`), `startWorkers` and the worker script (`runtime/page-gfx.mjs`) | Read only from the code. The page's main thread may not block (`memory.atomic.wait32` throws there), so a region's caller spins until its pieces are done, with no bound: a worker that stops without finishing a piece and without a panic the runtime records (its Worker terminated from outside) hangs the frame. A panic on a worker is recorded once and raised by the main thread's join (`nish_wasm_die`, `nish_wasm_replay`), and a trap no panic raised (a call past the wasm stack's own limit) marks the failure through `nish_worker_failed`. A recorded panic's replay is checked by the canary check (GFX-23); no check traps on a worker without a panic. `startWorkers` stops starting workers when `nish_thread_block` answers 0, terminates every worker it started when one fails to start, and the page terminates the pool when the game ends or fails; no check runs out of memory for a block, fails a worker's start, or counts live workers after `stop()`. | **Open.** Untested: a worker terminated mid-piece, a trap with no panic, and a pool asked for more blocks than memory holds. |
| GFX-23 | Low | `nish_worker_run` (`runtime/runtime-parallel.c`), `nish_thread_block` (`runtime/runtime-wasm.c`), `WORKER_STACK` (`runtime/page-gfx.mjs`) | A worker's 64 KiB stack is a block of the shared memory with the locked heap below it, and wasm has no guard page. The canary at its low end is read after each piece, so a piece that writes over that word panics "a worker's piece overflowed its stack" and the main thread raises it; but the heap is already written by then, and a frame that skips the word and writes below it corrupts the heap with no panic. The main thread's stack, laid out by wasm-ld, has neither a guard nor a canary. | **Open.** The canary is checked: "gfx-demos: swarm.wasm stops with \"a worker's piece overflowed its stack\" once a worker's stack canary is overwritten" overwrites the word and reads the panic back. An overflow that skips the word is untested, and so is the main thread's stack. |
| GFX-24 | Low | the window's first size and mouse density (`nishgfx_window_open`, `event_take`, `runtime/gfx/nish-gfx.c`) | Read only from the code. The mouse is scaled by `SDL_GetWindowPixelDensity`, held to 1 when it reports a density not above 0 or past 16; no display here reports a density but 1, so the scaling and the hold run with no check that sees them. The C side's first size event is skipped when `SDL_GetWindowSizeInPixels` fails or answers a side of 0; `runApp`'s loop still pushes the surface's own size (`gfxTakeFirstSize`, `std/gfx.ts`) before `setup`, so the game reads that rather than 0. No check makes the query fail. `SDL_WINDOW_HIGH_PIXEL_DENSITY` and the density-scaled mouse apply to every window `nishgfx_window_open` makes, the `std/gpu` windows (`std/gpu/context.ts`, `std/gpu/sys.ts`) as well as `nish/gfx`'s, and no native check runs either at a density but 1. The page's side is checked: at a device pixel ratio of 2 in Chromium, the resize path through `startGfx` and `followResize`, and an offscreen readback after a resize (the bounds table above); a native window resized under a divisor, through `tests/gfx/resize-x11.c`, is not. | **Open.** Untested: a HiDPI display, a failing size query and an Xvfb resize of a divided scene would reach them. |
| GFX-25 | Low | `gfxDivided` (`std/gfx.ts`), `runApp` (`std/gfx.ts`) | Read only from the code. Natively the camera divides the scene by the divisor directly, and `gfxDivided`'s `ceil(side / divisor)` sizes only the pass replays' active area (their viewports), so its rounding is reached only by a game that records passes under a divisor at an odd side; no check does. A sprite-only game at an odd side does not reach it: a 65-wide scene at a divisor of 2 read back the same with `floor` in its place, so that check was not kept. Its other branch, the divisor of 1.0 taken when the scene target is not scaled, needs a side past the shim's texture limit or a minimized window, and no offscreen check reaches either. | **Open.** Untested: a passes game at a divisor of 2 in a window of odd side would reach the rounding. |
| GFX-26 | Low | `nishgfx_pad_rumble`, `rumble_window` (`runtime/gfx/nish-gfx.c`) | Untested: no pad is attached here, so no check reaches the native motor path. `nishgfx_pad_rumble` refuses a slot outside 0 to 3 and a strength outside 0..65535 or a negative time, answers 0 for a slot with no pad, and calls `SDL_RumbleGamepad`; std clamps every value before the call, so its own range checks are read only from the code. It rumbles the pads of the window `nishgfx_events_poll` polled last (`window_release` clears it), so a program with two native windows rumbles the pads of whichever it polled last. | Open |
| GFX-27 | Low | `gfxWheelFixed` (`std/gfx/input.ts`), the wheel and focus cases of `event_take` (`runtime/gfx/nish-gfx.c`) | Two paths no check reaches. (`gfxWheelFixed`'s test that a delta is finite, once listed here as an equivalent mutant, is not one: without it an infinity reads as the clamp, and "gfx input: a mutant that drops the native wheel's NaN and infinity guard loses \"wheel nan 0 0\"" now fails on it.) The shim's `* 256` that turns SDL's wheel delta into the fixed-point word, and its translation of `SDL_EVENT_WINDOW_FOCUS_LOST` and `_GAINED` to kinds 17 and 18, are reached by no check: the native checks push window events straight into `gfxPushWindowEvent`, past the shim. | **Open.** Untested: a native window driven under Xvfb with a synthetic wheel and a focus change would reach the shim's two paths. |
| GFX-28 | Low | `GFX_FRAMEBUFFER_MAX_LENT` (`std/gfx/framebuffer.ts`), `nishPageGfxPresent` (`runtime/gfx/nish-gfx.c`), `lend` in `createGfxRenderer` (`runtime/page-gfx.mjs`) | Read only from the code. std's own cap of `GFX_FRAMEBUFFER_MAX_LENT` (960 x 8192 pixels) is backed by both hosts, so taking it out leaves every check green: the C lend refuses a frame past its texture's rows (`gfxLentRows`, at most 8192), the page's one past `FRAME_LENT_PIXELS` (the same 960 x 8192), and the copy path then refuses a frame past 960 x 540. The cap is WebGPU's guaranteed `maxTextureDimension2D` of 8192 rows of 960, which neither host raises: a 3840 x 2160 frame (8640 rows) is refused, and lending one needs a raised device limit or a frame texture wider than 960. The hosts' own bounds on a lent buffer sit behind std's: `gfxPresentPixels` refuses a side below 1 or past 16384, more than `GFX_FRAMEBUFFER_MAX_LENT` pixels, a side past the window and an array shorter than the frame before it calls, and passes the array's own `at` and `n`. So the C lend's refusal of a frame past its texture's rows, and the page's of more pixels than `n` or `FRAME_LENT_PIXELS`, an unaligned offset or a range past memory's end, are reached by no check: a module that calls the import directly with its own arguments would reach them, and std is the only caller. | **Open.** Untested: no check here has a window past 3840 x 2048, so none reaches the cap; a wasm module calling `nish/page/gfx`'s `nishPageGfxPresent` with a range past memory, or a native call with more rows than the bound texture, would reach them. |
| GFX-29 | Low | `gfxAddSound`, `gfxStopSound`, `gfxSample` (`std/gfx/audio.ts`), `createGfxAudio` (`runtime/page-gfx.mjs`), `nishgfx_audio_sound`, `nishgfx_audio_play`, `nishgfx_audio_stop` (`runtime/gfx/nish-gfx.c`) | Read only from the code. Two of std's guards are backed by a later bound, so a mutant that drops one leaves every check green and none is run: `gfxAddSound`'s count of sounds (backed by `at + 2 >= GFX_SOUND_TABLE.length`) and `gfxStopSound`'s range test (backed by `at < 0 \|\| at + 7 >= GFX_VOICE_TABLE.length`). So does `gfxAddSound`'s cap of a sound's length at the pool's (backed by the room test after it), which stays so the checker proves `start + length` fits. The two tests of the room left in the pool back each other in the same way, so their one mutant drops both. `gfxSample`'s hold of a sample to -1..1, with NaN as 0, is reached by no check. On the page, no check reaches a browser with no `AudioContext`, a constructor that throws, a `resume()` that rejects, a source that throws as it is made or started, storage with no audio tables, or a voice table shorter than 16 voices: each leaves the context null or suspended, counts the play as silent, or leaves the turn's plays unread, and no mutant drops those guards. The test for `createStereoPanner` is reached only with a panner: "gfx audio: once the context runs, a page play starts its own sound's samples with its gain and pan through the master gain" fails when the panned branch is dropped (its mutant, "the page play's test for a stereo panner", is in `tests/gfx/checks/audio.js`), but no check reaches a context with no panner, where the gain connects to the master directly. The busy-clear's `!stopped` test (`runtime/page-gfx.mjs:2334`, and `std/gfx.ts:4437` natively) has no mutant because dropping it changes nothing a game can reach: `gfxStopSound` (`std/gfx/audio.ts:177`) clears `busy` in the same step that records the stop, and a later play moves the voice's `play` past `stopped`, so a stopped voice is never busy. The C side's own range checks in `nishgfx_audio_*` sit behind std's, which clamp and refuse first, so no check reaches them; `nishgfx_audio_play`'s failed `SDL_PutAudioStreamData` path needs a device that refuses data and is not reached either. | **Open.** A page check under a stub with no `AudioContext` or a throwing one, and a native run against a device that refuses data, would reach the untested paths. |

## Trust model

- **The libraries.** `scripts/fetch-gfx.sh` downloads wgpu-native's release
  zip and SDL's source tarball over HTTPS. Before it reads either one, it
  checks the download against the sha256 the script pins (`fetch`,
  `scripts/fetch-gfx.sh:100-107`). It builds into a staging directory inside
  `build/gfx/` (`:114`). It renames an existing `build/gfx/<platform>/` aside
  into that directory, which the exit trap removes, instead of deleting it in
  place, then renames the new install in and writes the `.fetched` stamp last
  (`:152-154`). Both renames are on one filesystem. An interrupted fetch
  therefore leaves the old install with its stamp, nothing, or the new install
  without a stamp. The script reports an install as already there only when
  the stamp names the pinned versions and all five files `scripts/build.sh`
  requires are present (`installed`, `:76-82`), so anything less is fetched
  again: "gfx: scripts/fetch-gfx.sh fetches again over a stamped install that
  lacks include/ or any header, and accepts a whole one" fails when the header
  requirement is dropped. The rename order itself is read from the code: no
  check interrupts a fetch. `NISH_GFX_PREFIX` names an
  install made some other way, and `scripts/build.sh` trusts it as given:
  whoever sets it chooses the code that is linked.
- **The program.** A length the program passes is its contract.
  `nishgfx_queue_write` (`nish-gfx.c:892`) checks only for NULL; `data` must
  hold `len` bytes. The binding `nish c-import` writes takes the array and
  `len` as two arguments, so a Nish caller that passes a `len` past its
  array's length hands wgpu-native a read past it.
- **Threads.** The error ring is locked (`:66`, `:81`), because wgpu-native
  may call its callbacks on its own threads. The event ring is not locked:
  SDL delivers events on the thread that polls, and a window is the program's
  to poll from one thread.
- **The window system.** On Linux, SDL `dlopen`s the Wayland or X11 client
  libraries at run time, and `nishgfx_surface_create` (`:519`) reads the
  display and surface pointers SDL hands back. It makes a surface only for
  the `wayland`, `x11` and macOS `cocoa` drivers, and refuses any other
  driver with a reported error (`:528-553`; "gfx: surface_create refuses a
  window on a video driver other than wayland, x11 or cocoa and reports
  why", on the offscreen driver).
  The window is made with an external graphics context (`:288`), so SDL
  loads no GL for it. When the swapchain is outdated or lost,
  `nishgfx_surface_acquire` reconfigures it at the window's pixel size and
  skips the frame while that size is 0 (`:651`), and
  `nishgfx_surface_configure` refuses a 0 side with a reported error
  (`:599-602`). Both are untested: CI has no window system to make a surface on.
- **Wasm.** A module that declares an `@nishgfx_` function is refused under
  `--profile wasm`, `wasm-host` and `wasi` ("gfx: a module that declares an
  @nishgfx_ function is refused under --profile wasm|wasm-host|wasi").

## Tests

In `tests/run.js`, section `gfx` (`tests/gfx.js`). The triangle checks run on
any Vulkan, lavapipe included, and are skipped with a reason when no adapter
answers.

- "gfx: a module that does not declare an @nishgfx_ function (plain|defined|after) links without runtime/gfx/ or its libraries"
- "gfx: a module that declares an @nishgfx_ function, with no SDL3 or wgpu-native installed, is refused naming scripts/fetch-gfx.sh"
- "gfx: scripts/fetch-gfx.sh fetches again over a stamped install that lacks include/ or any header, and accepts a whole one"
- "gfx: a module that declares an @nishgfx_ function is refused under --profile wasm|wasm-host|wasi"
- "gfx: scripts/build.sh and src/run-cache.ts callsGfx select the shim by the same declare prefix". It reads both rules out of their source text, build.sh's `grep -Eq` pattern and run-cache.ts's `declaresPrefixed` with its type annotations dropped, and runs each on the same IR samples (the three modules above that declare no `@nishgfx_` function, and one that does), so it fails when an edit to either one changes an answer, or when it can no longer find a rule in the text.
- "gfx: every C symbol runtime/gfx/nish-gfx.c calls, less SDL's and wgpu-native's, is one src/c-symbols.ts reserves"
- "gfx: tests/gfx/triangle.c draws a red triangle on a blue clear offscreen and reads it back"
- "gfx: offscreen_read refuses a buffer one byte short and leaves it untouched"
- "gfx: the device's error ring keeps 16 reports and counts the 4 past it as dropped"
- "gfx: a window's event ring takes 64 events in order and leaves the 6 past it with SDL for the next poll, dropping none"
- "gfx: an error message is kept to 255 bytes and drained to the caller's cap less its NUL"
- "gfx: the pipeline and bind group builders take 16 entries each and refuse the 17th"
- "gfx: a bind group entry of size 0 binds the rest of the buffer instead of aborting the process"
- "gfx: nishgfx_buffer_new builds a buffer from scalars that takes a write, and a bad usage is one validation report"
- "gfx: offscreen_create refuses 0 and 16385 a side and hands 16384 to the device"
- "gfx: a resize SDL reports below zero reaches the program as 0"
- "gfx: surface_create refuses a window on a video driver other than wayland, x11 or cocoa and reports why"
- "gfx: nish c-import binds every function runtime/gfx/nish-gfx.h declares"
- "gfx: a Nish program that calls nishgfx_instance_create links runtime/gfx/ with --link and gets an instance"
- "gfx: the shim refuses a texture side of 0 or 16385, a texture write of the wrong length, an unnamed filter, blend or step, and a 17th binding, of a texture or an offscreen target, and an offscreen target in a format but RGBA8"
- "gfx: a finger keeps its id's low 31 bits at its window pixel, a pad event from no open slot or an unopenable pad queues nothing, and event_read refuses 9 words, saturates a place and masks a key's top bit"
- "gfx: examples/gfx/triangle.ts draws an indexed coloured triangle offscreen that matches its reference pixels"
- "gfx: tests/gfx/instanced.ts draws instances 2 and 3 of four with drawFrom(6, 2, 0, 2) and leaves 0 and 1 undrawn"
- "gfx: tests/gfx/errors.ts links and runs to its end"
- `gfx: std/gpu answers "<line>"`, one check for each of the 79 lines of `GPU_ERROR_LINES`

`tests/gfx/checks/web.js` adds the checks the [nish/page/gpu
section](#nishpagegpu-in-the-browser) names, among them "gfx: nish/page/gpu
throws a RangeError for a stale or unknown handle a host function reads", "gfx:
nish/page/gpu refuses a buffer write whose window has a negative or fractional
at or n", "gfx: nish/page/gpu refuses a texture write whose window has a
negative or fractional at", "gfx: nish/page/gpu refuses a pipeline whose
attribute window has a negative or fractional at or n", "gfx: nish/page/gpu refuses a buffer write at a
negative offset", "gfx: nish/page/gpu refuses a vertex or index range of a
negative or fractional size", "gfx: nish/page/gpu answers its refusal for a 0
handle from every host function, and calls nothing" and "gfx: nish/page/gpu's
runGpu destroys the device when the load, the entry or the wait throws", and "gfx: an i64 host import (a
BigInt per call) costs less than a ring command, scaled by the i32 import
measured beside it".

`tests/gfx/checks/game.js` adds the checks the [nish/gfx](#nishgfx-over-stdgpu)
and [nish/page/gfx](#nishpagegfx-in-the-browser) sections name: `gfx:
nish/gfx's staging bounds hold: <rule>`, one for each of the 9 lines of
`BOUNDS_LINES`, and the four `gfx: nish/page/gfx ...` checks. Its sprite
checks ("gfx: examples/gfx/sprites.ts links natively", "gfx:
examples/game-starter/native.ts links natively") also prove nish/gfx's panic
sites.

`tests/gfx/checks/raymarch.js` adds the [demo harness](#the-demo-harness-s12)
rows for `examples/gfx/demos/raymarch.ts`, its golden ("gfx:
examples/gfx/demos/raymarch.ts at 320x180, --time 2 and --scale 1 reads back
as tests/gfx/grids/raymarch.txt, its --bench line naming demo raymarch at
scale 1") with a fog mutant that must miss it, its frame under dynamic
resolution ("gfx: examples/gfx/demos/raymarch.ts's frame at --scale 0.5
matches its --scale 1 frame in this run within 60") with a mutant that must
miss it, and the browser's draw of `tests/gfx/raymarch-page.ts` ("gfx: in
the browser, tests/gfx/raymarch-page.ts's wasm32 frame reads back as
tests/gfx/grids/raymarch.txt, the native golden").

`tests/gfx/checks/swarm.js` adds the swarm demo's two rows in the [demo
harness](#the-demo-harness-s12) section, and checks that hold its step to
one answer with no GPU. "gfx: bench/gfx-swarm/main.ts --scalar --threads 1
steps 2000 boids 120 steps and prints their hash" makes the reference, and
"gfx: bench/gfx-swarm/main.ts stepped <mode> (<flags>) prints the hash it
prints a lane at a time on one thread, for 2003 boids and 120 steps" holds
the bench's other 3 modes (SIMD on one thread, scalar and SIMD on every
core) to it at a count no multiple of four. "gfx: bench/gfx-swarm/main.ts
built with a SIMD lane mask that lets lanes past a run's end in swarm-sim.ts
and stepped --threads 1 prints another hash than it prints a lane at a time on
one thread, for 2003 boids and 120 steps" and the same check "built with a
parallel unpack that stops one place short in swarm-sim.ts and stepped
--scalar" are its mutations. "gfx: bench/gfx-swarm/step.c built at -O3
-ffp-contract=off and stepped <how> prints the hash bench/gfx-swarm/main.ts
prints a lane at a time on one thread, for <count> boids and 120 steps", for
each of on one thread and with pthreads on 3 threads at 2000 and 2003 boids,
holds the C twin to it, and "gfx: bench/gfx-swarm/step.c with one op of steer
changed prints another hash than bench/gfx-swarm/main.ts, for 2000 boids and
120 steps" is its mutation; with no C compiler they skip. The hash is of
every boid's position and velocity: the position before the last step (OX,
OY) is not hashed, as step.c keeps none. With a GPU, "gfx:
examples/gfx/demos/swarm.ts stepped <mode> (<flags>) prints the hash
bench/gfx-swarm/main.ts prints a lane at a time on one thread, for 2000
boids and 120 steps, drawing all 2000" holds the demo's 4 modes (scalar and
SIMD, on one thread and on every core) to the same reference. "gfx:
examples/gfx/demos/swarm.ts steps 100000 boids and draws a stride sample of
BODY_MAX 12288 of them a frame (drawn 12288), leaving the rest of
GFX_MAX_SPRITES to their streaks" and "gfx:
examples/gfx/demos/swarm.ts --no-draw steps 2000 boids and draws none of
them (drawn 0)" hold its drawn count. "gfx: examples/gfx/demos/swarm.ts,
100000 boids at 320x180 and --time 4, reads back as
tests/gfx/grids/swarm.txt, its --bench line naming demo swarm" pins its
picture, and "gfx: examples/gfx/demos/swarm.ts with one ink changed misses
tests/gfx/grids/swarm.txt" its mutation. "gfx:
examples/gfx/demos/swarm.ts with its speed tint pinned to the heading's ink
misses tests/gfx/grids/swarm.txt", "… with its speed stretch pinned to
the rest size …", "… with no streaks …" and "… with every density cell read
as crowded …" each fail when one of the picture's four readings is removed,
and "… with its camera fitting the world inside the frame …" when its cover
camera is.

`tests/gfx/checks/terrain.js` adds the terrain demo's two rows in the [demo
harness](#the-demo-harness-s12) section, and checks that hold its renderer
to one picture with no GPU. "gfx: bench/gfx-terrain/main.ts draws a
2048-texel map at 320x180 and --time 40 that reads back as
tests/gfx/grids/terrain-bench.txt" pins the picture within 3 a channel, and
"gfx: bench/gfx-terrain/main.ts built with <look> in terrain-sim.ts misses
tests/gfx/grids/terrain-bench.txt", for each of no fog, its slope light
flat, no shadows, no snow, no ridges and no sun glow, each fail when one
look is removed. "gfx: bench/gfx-terrain/main.ts draws a 256-texel map at
320x180 to the same hash on one thread and on three (NISH_NUM_THREADS)"
holds the bands to one answer. "gfx: bench/gfx-terrain/main.ts holds 0
arena bytes past its first frame over 3 frames of a 256-texel map at
320x180 (held)" pins the bench's frames to no growth, and "gfx:
bench/gfx-terrain/main.ts with a string made each frame holds more than 0
arena bytes past its first frame over 3 frames (held)" is its mutation (32
in the recorded run). "gfx: bench/gfx-terrain/frame.c built at -O3
-ffp-contract=off and run <how> prints the hash bench/gfx-terrain/main.ts
prints, for a 256-texel map at 320x180" and "gfx: bench/gfx-terrain/frame.c
run <how> prints the grid bench/gfx-terrain/main.ts prints, cell for cell,
for a 2048-texel map at 320x180 and --time 40", each on one thread and with
pthreads, hold the C twin to it, and "gfx: bench/gfx-terrain/frame.c with
its slope light's gain changed prints another hash than
bench/gfx-terrain/main.ts, for a 256-texel map at 320x180" is its mutation;
with no C compiler they skip. With a GPU, "gfx: examples/gfx/demos/terrain.ts
at 320x180, --scale 1 and --time 40 reads back as
tests/gfx/grids/terrain-bench.txt" and "gfx: examples/gfx/demos/terrain.ts
presents the frame bench/gfx-terrain/main.ts draws, its grid within 3 of the
bench's in every channel" pin what it presents. "gfx:
examples/gfx/demos/terrain.ts's automatic scale: <case> (<flags>),
allocating nothing a frame" holds the automatic scale's end scale, least
scale and moves for 10 cases: 16 ms frames hold it at 32 64ths, 40 ms lower
it to 8 in 3 moves, 5 ms raise it to 63 in 2, 5 ms with a 200 ms stall
every 7th raise it to 64 and never lower it, a frame costing 40 ms a full
share (`--frame-cost`, a cost that grows as the share's square) settles at
38 in one move and at 27 in two when it slows to 80 at frame 60, and
1920x1080 frames of 10 ms hold it at the 960x540 cap's 32 and never move
it, 3840x2160 frames of 16 ms start at the cap's 16 and never move it, 40 ms
intervals of 2 ms work (`--frame-work`) without vsync lower it to 8 in 3
moves, and 16 ms intervals of 5 ms work under `--vsync` raise it to 64 in 3.
"gfx: examples/gfx/demos/terrain.ts built with <mutant> fails "<case>"
(<flags>)" is each case's mutation: a scale that moves inside the band
(the 16 ms case), a scale stepped the wrong way (the 40 ms and 5 ms
cases), a window read by its mean (the stall case), a scale stepped
linearly (both `--frame-cost` cases), no clamp to the cap's share (the
1920x1080 case), no clamp to it before a frame (the 3840x2160 case), a scale
steered on the work without vsync (the 2 ms work case, where on a CPU-only
host the upload and present run outside `frameCpuMs`) and one
steered on the larger of the interval and the work under vsync (the 5 ms work case).

`tests/gfx/checks/diorama.js` adds the [demo harness](#the-demo-harness-s12)
rows for `examples/gfx/demos/diorama.ts`: a golden per view
("gfx: examples/gfx/demos/diorama.ts --view 3d at 320x180, --time 2 and --scale 1 reads
back as tests/gfx/grids/diorama-3d.txt, its --bench line naming demo diorama at
scale 1", and its `blend` and `2d` twins) with mutants that
drop the cards' cut-out test, their depth test against the set, the GPU
ranking's order or its tie-break by id and must each miss a view's golden; a `--ranks` golden per view ("gfx: examples/gfx/demos/diorama.ts --view 3d --ranks reads back as tests/gfx/grids/diorama-3d-ranks.txt, which differs from tests/gfx/grids/diorama-3d.txt", each card painted flat by the place the GPU ranking gave it) that both ranking mutants must miss by more than ten tolerances ("gfx: examples/gfx/demos/diorama.ts with its ranking drawing the nearest card first misses a view's --ranks golden by more than 30 in a cell" and its tie-break twin); and the camera's blend ("gfx: 600
frames of examples/gfx/demos/diorama.ts under scripted input blend the camera between
its views in one second's steps and land it (--held blendSteps, landings)")
with two- and half-second mutants that must miss it.

`tests/gfx/checks/shrine.js` adds the same rows for `examples/gfx/demos/shrine.ts`: a golden
per pose ("gfx: examples/gfx/demos/shrine.ts --view 0 at 320x180, --time 2 and --scale 1
reads back as tests/gfx/grids/shrine-0.txt, its --bench line naming demo
shrine at scale 1", and its views 1 to 4), with "gfx: examples/gfx/demos/shrine.ts --view 1
(the wanderer behind a pillar) and --view 4 (in front of it) read back
different grids". A pose takes no steps, so its golden does not hang on the
GPU's speed ("gfx: examples/gfx/demos/shrine.ts --view 2 (mid-dash) over 30
frames walks and dashes the wanderer 0 m (--held walkDistance and
dashDistance): a pose takes no steps"). A mutant that drops the cards' depth test against the
set's alpha must miss the pose behind the pillar ("gfx: examples/gfx/demos/shrine.ts with
the cards' depth test against the set gone misses
tests/gfx/grids/shrine-1.txt, the wanderer behind a pillar"), and mutants
that rank the nearest card first, zero the rim light, freeze the flames'
flicker or ignore the figures' capsule shadows must each miss a pose's
golden. The depth test's margin is not mutated: at 0.3 of a world unit it
moves only the wanderer's feet, which a 16 by 9 grid cannot see. The
input paths are checked by "gfx: 240 frames of examples/gfx/demos/shrine.ts under scripted
input walk the wanderer under W and D, and a dash step covers more than a
walk step (--held walkDistance, walkStepMost, dashStepMost)", "gfx: 240
frames of examples/gfx/demos/shrine.ts under scripted input land a click to move within 1
tile of the point clicked (--held clickError)" and "gfx: 240 frames of
examples/gfx/demos/shrine.ts under scripted input lead the camera toward the cursor by
more than 0.5 and at most 3 units (--held leadMost)", which a mutant with
the lead dropped must fail ("gfx: examples/gfx/demos/shrine.ts with the camera's lead
dropped leads it by at most 0.5 units under scripted input (--held
leadMost)"). The cap on the lead is checked with the cursor held in the
window's corner, far past it: "gfx: 240 frames of examples/gfx/demos/shrine.ts
under scripted input, the cursor held in the window's corner, lead the camera
by more than 2.5 and at most 3 units (--held leadFar)" (2.970 in the recorded
run), which a mutant raising the cap to 4.5 must fail ("gfx:
examples/gfx/demos/shrine.ts with the lead's cap raised to 4.5 leads the
camera by more than 3 units toward the cursor in the window's corner (--held
leadFar)", 4.440 in the recorded run). Its shaders' size by "gfx: examples/gfx/demos/shrine.ts's shaders total
at most 65536 bytes of WGSL (--held wgslBytes)" (46127 in the recorded run).

`tests/gfx/checks/perf.js` and `tests/gfx/checks/bench.js` add the checks
the [performance layer](#nishgfxs-performance-layer-s9) section names: `gfx:
nish/gfx/scale: <rule>`, one for each of the 9 lines of `SCALE_LINES`, `gfx:
nish/gfx dynamic resolution: <rule>`, the present-mode checks under Xvfb, and
the sprite and idle budgets.

In section `security-scope`, "security-scope: refuses a file in no record's
scope (std/net, runtime/gfx) and a listed file a record now covers" checks
that a new `runtime/gfx/*.c` with no record row is refused.
