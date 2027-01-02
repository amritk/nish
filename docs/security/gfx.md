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
| `runtime/gfx/nish-gfx.c` | The `nishgfx_*` functions: handles over wgpu-native's objects, the device's error ring, a window's event ring and its typed text, the clipboard, the pipeline and bind group builders, the offscreen target and its readback |
| `runtime/gfx/nish-gfx.h` | Their declarations, which `nish c-import` binds |
| `std/gfx.ts`, `std/gfx.wasm32.ts`, `std/gfx/*.ts` | `nish/gfx` (WP89 S8): the game loop, sprite batch, texture table, input ring and framebuffer over std/gpu, which stage what the program and the window system hand them into fixed module arrays |
| `std/ui/app.ts` | `nish/ui/app` (WP92 S4): runs a `nish/ui/node` tree on that game loop, hands the program the events of its input ring, and gives the loop a picture of the tree |
| `std/ui/events.ts`, `std/ui/focus.ts`, `std/ui/controls.ts` | `nish/ui/events`, `nish/ui/focus` and `nish/ui/controls` (WP92 S9): which node of the tree an event of that ring is for, which node has the keyboard, and the controls that answer them |
| `std/ui/scroll.ts`, `std/ui/virtual-list.ts` | `nish/ui/scroll` and `nish/ui/virtual-list` (WP92 S12): how far a view is scrolled by the wheel, a finger or a key of that ring, and which items of a list have a row |
| `std/ui/text-input.ts` | `nish/ui/text-input` (WP92 S13): the field that edits a text in place, with what is typed, composed by an input method and pasted |
| `std/ui/paint-gpu.ts`, `std/ui/ui-shader.ts`, `std/gpu/ui-pass.ts` | `nish/ui/paint-gpu`, `nish/ui/ui-shader` and `nish/gpu/ui-pass` (WP92 S14): turns a display list into quads, clips, batches and texture writes in fixed module arrays, and hands those to the native runner |
| `std/ui/tokens.ts`, `std/ui/import-tokens.ts`, `std/ui/theme.ts` | `nish/ui/tokens`, `nish/ui/import-tokens` and `nish/ui/theme` (WP92 S11): reads a design token file into the theme of a tree while a program runs, or into the source of a module that makes it |
| `runtime/page-gfx.mjs` | `nish/page/gfx` (WP89 S8): the page that runs a `nish/gfx` game on WebGPU, turning the browser's key, pointer, touch and gamepad input into ring records and the module's sprite runs into draws |
| `runtime/page-gfx-sprite.mjs` | The page's sprite half (WP111 S15), imported once a game makes a `SpriteBatch`: the sprite pipelines, the upload of the instances and the texture table out of the module's memory, and the draws |
| `runtime/page-gfx-mesh.mjs` | The page's mesh half (WP111 S3), imported for a module that links `nish/gfx/mesh`: the vertex layouts, culling and entry points of its shaders, the upload of its meshes and of each frame's instances out of the module's memory, and the indexed draws |
| `runtime/page-gfx-image.mjs` | The page's image half (WP113 S1), imported for a module that links `nish/gfx/image`: the textures it makes, and the writes of their pixels straight out of the module's memory |
| `runtime/page-gfx-picture.mjs` | The page's picture half (WP113 S8), imported for a module that links `nish/gfx/picture`: the picture files it fetches, decodes and copies into those textures. What reaches it from outside is in [gfx-picture.md](gfx-picture.md) |
| `runtime/page-gfx-input.mjs` | The page's mouse look (WP111 S9), imported for a module that links `nish/gfx/input`: the pointer lock and the orientation permission, asked for inside a gesture, and the locked mouse's motion, keys by position and the device's angles as ring records |
| `runtime/page-gfx-screen.mjs` | The page's screen half (WP115 S4), imported for a game that sets `keepAwake` or `fullscreen` or links `nish/gfx/input`: the full screen request, the wake lock, the landscape lock that follows full screen, and the edges the phone covers, written as four words into the module's memory |
| `runtime/page-gfx-audio.mjs` | The page's audio half (WP111 S15), imported for a module that links `nish/gfx/audio`: the recorded sounds and voices played with WebAudio |
| `runtime/page-gfx-stream.mjs` | The page's half of the live stream (WP112 S2), imported for a module that links `nish/gfx/stream`: the blocks it queues, scheduled with WebAudio |
| `runtime/page-gfx-text.mjs` | The page's text half (WP92 S13), imported for a module that links `nish/gfx/text`: a hidden text box over the focused field, whose edits, composition and clipboard events it writes into the module's memory |
| `runtime/page-gfx-ui.mjs` | The page's half of the GPU painter (WP92 S14), imported for a module that links `nish/ui/paint-gpu`: its pipeline and textures, and the draws of the quads the module left in its memory |
| `runtime/page-gfx-advice.mjs` | The sentence a viewer whose browser cannot run the game reads (WP111 S15), imported once WebGPU has answered nothing |
| `runtime/page-gfx-help.mjs` | The screen the same viewer sees, over `nish/gfx` or `nish/page/game`: how to turn WebGPU on in their browser, or which browsers run it. A page imports it after a refusal; every word is set as text, and the user agent picks among fixed words and is never shown |
| `examples/gfx/demos/web/coi-sw.js` | The gallery's service worker (WP89 S19b), which adds the cross-origin isolation headers to the page's same-origin responses so a static host can run the threaded demos |
| `examples/gfx/demos/web/_headers` | The headers Cloudflare sends with every path of the gallery at demos.nishlang.com (WP89 S21): COOP, COEP, CORP, `nosniff`, a referrer policy and cache lifetimes |
| `runtime/page-gpu.mjs` | `nish/page/gpu` (WP89 S7): the host functions `std/gpu/web.ts` declares for a `--target wasm32` build, over the browser's WebGPU objects in `HostTable`s, the device's error queue, and `runGpu`, which opens the adapter and device before the program runs |

Out of scope: SDL3 and wgpu-native themselves, the browser's WebGPU, the
program's WGSL, and the GPU driver. `HostTable` and the loader are
`runtime/page.mjs` and `src/interop/wasm.ts`, in
[wasm-host.md](wasm-host.md).

## What reaches the shim from outside

The process takes in three things it did not write:

- **SDL events**, from the window system. `nishgfx_events_poll`
  (`nish-gfx.c:586`) and `nishgfx_events_wait` (`:598`) take an event from
  SDL only while the window's ring has room, so an event past a full ring
  stays in SDL's queue for the next poll instead of being dropped.
  `event_take` (`:442`) copies quit, close, key, mouse motion, mouse button,
  wheel, pixel-size, touch, gamepad, text and text-editing events into the ring
  and drops every other kind (`default`, `:577`). Each property below either has a check
  that fails without it or is listed, after them, as untested:
  - a pixel size below zero reaches the program as 0 (`:506-507`): "gfx: a
    resize SDL reports below zero reaches the program as 0";
  - a typed or composed text of any length is kept whole in the window's 16,384
    bytes or is left out and counted (`text_keep`, `:418`): "gfx: what is typed
    and what an input method makes reach the program as bytes, and a text the
    window has no room for is left out whole and counted";
  - a key down SDL marks as a repeat carries `button` 1, a first press 0
    (`:460`): "gfx: the shim carries SDL's key repeat as button 1, reads a NaN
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
  - `nishgfx_event_read` (`:624`) hands the program an event as eleven `int32_t`
    words and zeroes its copy first. It refuses fewer than eleven words, or a
    null buffer, with -1 and writes nothing; it masks the key to 31 bits and
    rounds each place and motion to a whole number held to the `int32_t`
    range, NaN reading as 0: the 10-word refusal, the saturation and the key
    mask by the check above, the NaN and the null buffer by the repeat check.

  Untested, read only from the code (open finding GFX-10):
  - a gamepad takes one of `NISHGFX_PADS` (4) slots when it is added, and its
    events carry the slot, 0 to 3, never SDL's joystick id; an add for a pad
    that already has a slot, or with no slot free, queues nothing; a removal
    of a pad with a slot closes it and queues a disconnect. The bundled SDL
    is built without virtual joysticks, so no check opens a pad;
  - a touch event when `SDL_GetWindowSizeInPixels` fails is dropped (`:523`):
    no check makes that call fail on a live window;
  - `nishgfx_event_read` masks `out[2]` (button), `out[8]` and `out[9]`
    (sizes) to 31 bits and `out[3]` (modifiers) to 16. No SDL event reaches
    these masks with a wider value: a button, axis or slot is a `Uint8` or
    below 4, a finger id is masked at `event_take`, a size is held to 0 or
    above there, and `SDL_Keymod` is 16 bits. Removing any of the four
    changes nothing a check can see;
  - `nishgfx_events_wait` itself, `nishgfx_window_set_fullscreen` (`:721`,
    -1 for a null window or SDL's refusal) and
    `nishgfx_display_refresh_millihz` (`:749`, 0 for a null window, no
    display or no mode, and 0 for a rate not above 0 or past 4000 Hz) are run
    by no check: the triangle has no display mode to read and nothing to
    wake a wait it could not also poll.
- **wgpu-native's error messages**, through the uncaptured-error and
  device-lost callbacks (`on_lost` `:1170`, `on_error` `:1182`, set at `:1199-1203`). They are driver text of any length.
  `ring_push` (`:62`) keeps at most `NISHGFX_ERROR_MESSAGE_MAX` (255) bytes
  of each message and always ends it with a NUL. `ring_pop` (`:79`) writes at
  most the caller's `cap - 1` bytes and a NUL.
- **The clipboard**, which any other program can fill. `nishgfx_clipboard_get`
  (`:710`) runs only when a field asks for a paste. It copies a text of at most
  65,536 bytes and answers -1 for a longer one, with `dst` untouched. SDL has
  read the whole text into this process by then, so the cap bounds what the
  program is given and not what SDL holds for that moment.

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
| A window's event ring holds 64 events, in order. A poll stops taking from SDL at 64, so the events past them wait in SDL's queue for the next poll and none is dropped; `event_push` still counts one that finds the ring full in `nishgfx_events_dropped` | `nishgfx_events_poll` (`:592`), `nishgfx_events_wait` (`:602`), `event_push` (`:406-413`) | "gfx: a window's event ring takes 64 events in order and leaves the 6 past it with SDL for the next poll, dropping none" |
| A pixel size SDL reports below zero reaches the program as 0, not as a `uint32_t` near 4 billion | `event_take` (`:506-507`) | "gfx: a resize SDL reports below zero reaches the program as 0" |
| A pipeline builder takes 16 vertex attributes and a bind group builder 16 entries; the 17th answers -1 | `nishgfx_pipeline_desc_attribute` (`:1495`), `nishgfx_bind_group_desc_buffer` (`:1712`) | "gfx: the pipeline and bind group builders take 16 entries each and refuse the 17th" |
| An offscreen target of 0, or more than 16384, on a side is refused before wgpu-native sees it. That keeps `width * 4 * height` within 2^30 | `nishgfx_offscreen_create` (`:2122-2123`) | "gfx: offscreen_create refuses 0 and 16385 a side and hands 16384 to the device" |
| `offscreen_read` into fewer than `width * 4 * height` bytes answers -1 and writes nothing | `nishgfx_offscreen_read` (`:2299`) | "gfx: offscreen_read refuses a buffer one byte short and leaves it untouched" |
| A texture of 0, or more than 16384 (`NISHGFX_TEXTURE_MAX`), on a side is refused before wgpu-native sees it, and a texture write of any length but `width * height` times its bytes a pixel, 4 or for an R8Unorm one 1, answers -1. A write of a part (WP92 S14) answers -1 for a rectangle of no pixels or outside the texture, a row shorter than the rectangle, or rows that end past the bytes handed over, each tested by a subtraction that cannot wrap; a texture of a format but RGBA8Unorm and R8Unorm is refused. A sampler filter other than nearest or linear, a blend other than none or alpha and a vertex step other than vertex or instance are refused. A group from `nishgfx_bind_group_new` takes 16 distinct bindings; setting a binding again replaces its entry, and a 17th distinct one, at any of the four kinds, answers -1. An offscreen target binds as a texture does (S9): `nishgfx_bind_group_offscreen` refuses a null group or target and a 17th binding, and takes a binding given again. An offscreen target is made in RGBA8Unorm or its sRGB twin, the four bytes a pixel the readback assumes, or in RGBA16Float, which has no readback (GFX-30): BGRA8Unorm is refused | `nishgfx_texture_create_format`, `nishgfx_texture_write`, `nishgfx_texture_write_part`, `nishgfx_sampler_create`, `nishgfx_pipeline_desc_blend`, `nishgfx_pipeline_desc_step`, `group_entry`, `nishgfx_bind_group_offscreen`, `nishgfx_offscreen_create_format` | "gfx: the shim refuses a texture side of 0 or 16385, a texture write of the wrong length, an unnamed filter, blend or step, and a 17th binding, takes the additive blend, of a texture or an offscreen target, and an offscreen target in a format but RGBA8" |
| `nishgfx_buffer_new` builds its descriptor from three scalars and hands it to `nishgfx_buffer_create`, so it adds no route past that function's. A usage wgpu-native refuses is one validation report on the device's error ring, not an abort | `nishgfx_buffer_new` (`:1291-1295`) | "gfx: nishgfx_buffer_new builds a buffer from scalars that takes a write, and a bad usage is one validation report" |
| A window keeps 16,384 bytes of typed and composed text for the events that wait in its ring. A text there is no room for is left out whole and counted in `nishgfx_events_dropped`, and a read into fewer bytes than the text has answers -1 | `text_keep` (`:418`), `nishgfx_event_text` (`:651`) | "gfx: what is typed and what an input method makes reach the program as bytes, and a text the window has no room for is left out whole and counted" |
| The clipboard gives and takes at most 65,536 bytes. A longer text is refused whole, with `dst` untouched | `nishgfx_clipboard_get` (`:710`), `nishgfx_clipboard_set` (`:697`) | "gfx: the clipboard takes and gives 65536 bytes, and one more is refused whole, with dst untouched" |
| `nishgfx_buffer_read` and `nishgfx_buffer_read_f32` (S11) refuse, before any GPU work and with `dst` untouched: a NULL device, buffer or `dst` (-1), a length of 0 or off a multiple of 4 or an offset off a multiple of 4 (-3), a range past the buffer's end (-4), a length past `cap`, the bytes `dst` holds (-5), and a buffer made without CopySrc (-6). `nishgfx_buffer_read_f32` refuses a count whose bytes overflow 64 bits as past the buffer, and saturates a `cap` whose bytes would. The copy out of the staging buffer is `bytes`, which the -5 refusal keeps within `cap` | `buffer_read` (`nish-gfx.c:2481`), `nishgfx_buffer_read_f32` (`:2548`) | "gfx: nishgfx_buffer_read refuses a NULL, a 0 or unaligned length, a range past the buffer or past dst and a buffer without CopySrc, with dst untouched". Each of these was mutated out and the check failed: the NULL device, the NULL buffer and `dst`, the alignment, the range past the buffer, its `offset + bytes` wrap (a read of 2^64-4 bytes at 8 answers -4, not -5), the length past `cap`, the CopySrc refusal, the f32 count overflow and the f32 `cap` saturation (a `cap` of 2^62 floats reads 1 to 4) |
| A program that declares no `@nishgfx_` function links none of `runtime/gfx/`, SDL or wgpu-native. A string that names one is not a declaration | `callsGfx` (`src/driver/run-cache.ts:217`), the `nishgfx_` read in `scripts/build.sh` | "gfx: a module that does not declare an @nishgfx_ function (plain\|defined\|after) links without runtime/gfx/ or its libraries" |

The readback's row copy reads at most `mapped` bytes and writes at most
`need`. The reason is in the comment above the loop (`nish-gfx.c:2344-2346`), and it
holds because `:2129` makes `padded_row` at least `width * 4`. No check fails
without it apart from the short-buffer refusal, and none fails without the
saturation of the two dropped counters (`:68`, `:408`), which takes 2^32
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
| A buffer, texture or pipeline-attribute window `[at, at + n)` reads only inside the module's memory: an `at` or `n` that is negative, fractional or past its end is refused | `windowOf`, used by `writeBuffer`, `gpuTextureWrite`, `gpuPipelineCreate` | "gfx: nish/page/gpu refuses a buffer write whose window runs past the module's memory"; "gfx: nish/page/gpu refuses a pipeline whose attribute window runs past the module's memory, and makes one in range"; "gfx: nish/page/gpu writes a texture only with exactly its width x height x 4 bytes, inside module memory"; for a negative or fractional value, "gfx: nish/page/gpu refuses a buffer write whose window has a negative or fractional at or n", "gfx: nish/page/gpu refuses a texture write whose window has a negative or fractional at, or a fractional n" and "gfx: nish/page/gpu refuses a pipeline whose attribute window has a negative or fractional at or n" |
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
| A texture write's rows do not overlap and lie inside the bytes lent from its `start` on, and its rectangle has pixels and lies inside the texture; a texture has no side of 0 and is RGBA8 or R8; a sampler filter is nearest or linear | `gpuTextureWrite`, `gpuTextureCreate`, `gpuSamplerCreate` | "gfx: nish/page/gpu writes a texture only with exactly its width x height x 4 bytes, inside module memory"; "gfx: nish/page/gpu refuses a write of a part outside its texture, of no pixels, or with overlapping rows"; "gfx: nish/page/gpu makes a texture of one byte a pixel, and none of a format std/gpu does not name"; "gfx: nish/page/gpu creates no texture with a side of 0"; "gfx: nish/page/gpu creates no sampler with a filter std/gpu does not name" |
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
input and no check fails without them alone. In `writeBuffer`, a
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
| A window record shorter than 11 words is refused before any word is read | `gfxPushWindowEvent` | "gfx: nish/gfx's staging bounds hold: gfxPushWindowEvent refuses a window record shorter than 11 words" (without it, the build is refused) |
| `touch(i)` and `pad(i)` answer `null` below 0 and past the last slot | `GfxInput.touch`, `GfxInput.pad` | "gfx: nish/gfx's staging bounds hold: GfxInput.touch and GfxInput.pad answer null below 0 and past the last slot, and a slot in range" (without either, the build is refused) |
| A finger takes one of `GFX_TOUCHES` (10) slots; a finger down with every slot held is not kept | `gfxPushInput` | "gfx: nish/gfx's staging bounds hold: eleven fingers down fill the 10 touch slots and the eleventh is not kept" (without it, the build is refused) |
| A pad record naming a pad outside 0 to 3, a button outside 0 to 14 or an axis outside 0 to 5 is dropped | `gfxPushInput` | "gfx: nish/gfx's staging bounds hold: a pad record naming pad 4 or -1, button 15 or -1, or axis 6 is dropped, and one in range is kept" (without the pad or axis test, the build is refused; without the button test, a button of 15 sets bit 15 and the line reads `buttons -2147434496`) |
| A quit and a resize are written straight to the input state, not queued, so a full ring cannot hold back the window's close or its size; a key, mouse button, touch or pad button release, a pad disconnect or a pad connect the full ring refuses is kept and sent at the next read ahead of new records, so nothing is left held; locked motion, a lock's change and a key's release by its place are kept too (see [Mouse look, keys by place and orientation](#mouse-look-keys-by-place-and-orientation-wp111-s9)); a pad's connect replaces its kept disconnect, so a pad unplugged and plugged in on a full ring reads connected | `gfxPushWindowEvent`, `gfxHoldRecord`, `GFX_UNRELEASED` | "gfx: nish/gfx's staging bounds hold: with the input ring full, a window quit and resize still reach the next read, and the key, mouse, touch and pad button releases the ring refuses are kept", "gfx: nish/gfx's staging bounds hold: the releases a full ring refused arrive at the read after it: the key is up, the mouse release is an event, the finger is gone and the still-connected pad's button is up" (the pad stays connected, so it fails with the pad button's hold removed) and "gfx: nish/gfx's staging bounds hold: a pad unplugged and plugged in on a full ring reads connected after the next read, and one unplugged on a full ring reads connected with its button down, then gone" (fails with the connect's hold removed) |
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

The starter's game is also drawn, not only linked:
`tests/gfx/game-starter-offscreen.ts` runs `examples/game-starter/game.ts`
offscreen for 5 frames on a fake 60 Hz clock, and "gfx:
tests/gfx/game-starter-offscreen.ts links and runs to 0" fails on a run that
does not end at 0. "gfx: examples/game-starter natively draws its frames:
frames 5 steps 4" fails on another frame or step count, and "... its paddle:
paddle 240,240,240,255", "... its parked ball: ball 255,208,64,255" and "...
the gradient's top row: corner 16,24,48,255" each fail when the last frame's
pixel at that point reads otherwise. Its mutant, "gfx:
a mutant of examples/game-starter/game.ts whose draw paints nothing loses its
paddle pixel", relinks the program over a copy of `game.ts` whose `draw`
skips `paint`, and fails unless that copy runs to 0, prints its frame line and
loses the paddle line. That mutant covers the paddle line only: the frames,
parked-ball and gradient lines have no mutant, so a change that keeps the
paddle but breaks one of those is caught by its own check alone, never by a
mutant that proves the check can fail. All of them skip when SDL3 and wgpu-native are not
installed, or when the run answers 77 (no GPU adapter).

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
| `nishgfx_adapter_name` copies at most `cap - 1` bytes of the name and a NUL, and writes nothing past `cap` | `nishgfx_adapter_name` (`nish-gfx.c:2562-2577`, the clamp at `:2570`) | "gfx: nishgfx_adapter_name into a cap of 4 copies 3 bytes of the name and a NUL, and writes nothing past the cap" and "gfx: nishgfx_adapter_name into a cap of 1 copies only the NUL" |
| A null adapter, a null buffer and a cap of 0 answer -1 and write nothing | `nishgfx_adapter_name` (`:2562`) | "gfx: nishgfx_adapter_name answers -1 and writes nothing for a cap of 0, a null adapter and a null buffer" |
| `adapterName(out)` copies at most `out.length` bytes, from the name `std/gfx` holds | `adapterName` (`std/gfx.ts:472`) | "gfx: tests/gfx/harness-stats.ts links natively": with the bound gone the write into `out` is an index the prover cannot discharge, and the no-panic link of the test that calls it is refused at compile time. "gfx: adapterName copies a name of 5 to 256 bytes whole, and only its first 4 bytes into a 4-byte buffer" pins the copy's length but is never reached by that mutation |
| `stopApp` ends `runApp`'s loop after the turn's present, so `--bench SECONDS` ends a run with no frame limit | the `GFX_STOP` read in `runApp`'s loop (`std/gfx.ts:1622`) | "gfx: --bench 1 with no frame limit ends the loop through stopApp, runs to 0 within 30 s and prints its line" |
| A draw of the harness and the HUD holds more than 0 and at most 536 arena bytes while it runs (`drawArenaBytes`), on Linux (lavapipe) and macOS (Metal): CI's gfx jobs run the check, on Linux for a pull request that changes graphics code and on macOS as a release check, which an ordinary pull request does not run, and 536 is the Linux figure | what the game and `hudDraw` make each draw; `demoFrame` and `demoFrameEnd` read `Arena.mark` inside the draw, before its scope frees them | "gfx: a draw of examples/gfx/demos/harness-sprites.ts with the HUD shown holds more than 0 and at most 536 arena bytes between demoFrame and demoFrameEnd (drawArenaBytes)", and its mutant, "gfx: examples/gfx/demos/harness-sprites.ts with hudDraw giving the batch a new Camera2D holds more than 536 arena bytes in a draw (drawArenaBytes)", which fails when the bound does not see a camera kept past `hudDraw` |
| A missing or out-of-range `--bench`, `--time`, `--frames` or `--size` value is refused (a flag, an empty string or NaN in its place is no number, and an infinity is past every range; `--bench` and `--time` outside 0 to 86400 seconds, `--frames` outside 0 to 2147483647 or not whole, a `--size` side outside 1 to 16384): a line on stderr, exit 2, nothing on stdout | `demoArgs`, and `main`'s exit in `examples/gfx/demos/harness-sprites.ts` | "gfx: a malformed --bench, --time, --frames or --size value (NaN, empty, infinite, negative, past 86400 seconds, a flag, missing, 320X200, 0x0, a side past 16384, a fraction of a draw) exits 2 with a line on stderr" |

The `drawArenaBytes` row's mutation made `hudDraw` give the batch a new
`Camera2D`: the camera outlives `hudDraw` in the draw's batch, the draw
holds 584 bytes, and the check fails. It sees only what lives into the
draw's own scope: a callee's temporary that dies with the callee (a
`Float64Array(8)` local to `hudDraw`, which was the first mutation tried
and passed) is freed by the callee's own arena scope, or put on the stack,
before `demoFrameEnd` reads the mark.

`allocsPerFrame`, the arena bytes a frame leaves behind (the growth of the
mark at `demoFrame` across the timed draws), is checked to be 0 by "gfx: a
frame of examples/gfx/demos/harness-sprites.ts with the HUD shown leaves no arena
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
linear sampler, 1 to 3 textures, 4 a uniform block of 128 bytes (64 before
gfx-neon-trails S2) read at a
dynamic offset into 512 slots of 256 bytes, 5 a nearest sampler, 6 a
storage, 7 the frame's uniform block of 1,024 bytes, 8 a depth texture, 9 a
comparison sampler (8 and 9 since WP111 S5). A refused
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
| A target side is 1 to 16384 | `gfxTarget` (`std/gfx/pass.ts:737`) | "gfx: natively, the pass API refuses a target over 16384 wide, a 0 side, a 0 divisor, an empty shader, a texture bind of the uniform block's binding, a draw sampling its own target, a draw of a dead shader and a draw of no vertices" |
| A scaled target's divisor is 1 or more | `gfxTargetScaled` (`:776`) | the same |
| A shader's WGSL is not empty | `gfxShader`, through `gfxPassCopyBytes` (`:1131`) | the same |
| Only bindings 1 to 3 take a target; binding 4 is the uniform block's | `gfxBind` (`:1485`) | the same; with the bound widened past 3, the store into `GFX_PASS_BINDS` is an index the prover cannot discharge, and "gfx: tests/gfx/passes-native.ts links natively" and "gfx: tests/gfx/passes.ts builds for wasm32 with its loader" fail |
| A draw needs an open pass and a built, declared shader | `gfxDraw`, through `gfxPassDraw` (`:1659`) | the same |
| A draw is of 1 to 65536 vertices | `gfxPassDraw` (`:1662`) | the same |
| A draw samples no target its own pass draws into | `gfxPassDraw` (`:1691-1695`) | the same |
| The page draws a frame only if every pass names a declared target or the scene, and every draw a declared, built shader, uniform slot 0 to 511, at least one vertex, bound targets that are declared and not its pass's own, after a pass | `passesDrawable` (`runtime/page-gfx.mjs`) | "gfx: the page refuses to draw a frame with ${what}, and marks it not ready", for each of: a draw sampling its own pass's target; a draw sampling the scene inside the scene's pass; a draw of a dead shader; a draw of a shader never declared; a draw of uniform slot 512; a draw of no vertices; a draw before any pass; an unknown op; a pass into an undeclared target; a draw binding an undeclared target |
| The page draws no frame of more than 2048 commands or 512 draws, or presenting a target never declared | `passesDrawable` | "gfx: the page refuses to draw a frame of more than 2048 commands, and marks it not ready", "… of more than 512 draws …", "… presenting an undeclared target …"; and a frame at exactly the caps is drawn: "gfx: nish/page/gfx draws 4 frames or more of exactly 2048 commands and 512 draws with no device error, none of them unready" (`tests/gfx/passes-full.ts`), which, with `count < PASS_MAX_COMMANDS` or `draws < PASS_MAX_DRAWS` in place of `<=` (`passesDrawable`, `runtime/page-gfx.mjs`), reads `unready 3` of the 3 frames counted, the centre pixel black |
| The page draws no frame the recording already marked not ready | `passesDrawable` | "gfx: the page draws no frame a record already marked not ready" |
| Each draw reads its own uniform block: the pass bind group is set at the draw's slot times 256 bytes | `nishgfx_pass_set_bind_group_offset` in the replay (`GfxPassGroup.setOn`, `std/gfx.ts:4677`) | "gfx: natively at a scale of 0.5, two draws in one pass read their own uniform blocks: the first band is green" and "… the second band is white" (`tests/gfx/passes-scale.ts`): with the offset 0 both bands, and the copy, read the first draw's block; and the 512th draw reads the last slot, at offset 130816: "gfx: natively, the 512th draw of a frame reads the last uniform slot: the frame is green" and "gfx: in the browser, the 512th draw of a frame reads the last uniform slot: the frame is green" (`tests/gfx/passes-full.ts`, 511 red draws, then one green). With the native buffer one slot short (`GFX_PASS_UNIFORM_BUFFER_BYTES` 130816) wgpu's validation aborts the run (exit 134, "offset 130816 would overrun the buffer"); with the page's one slot short (`runtime/page-gfx.mjs`) every frame reports a device error and the centre pixel reads black |
| A frame writes the uniform slots it used, and no more: the slots past them keep what an earlier frame wrote, and no draw reads those | `GfxNative.writePassUniforms` (`std/gfx.ts:1912`) | "gfx: natively, a frame of two draws writes 128 floats of uniforms, its two slots and no more" and "gfx: natively, the second of a frame's two draws reads the slot written last: the frame is green" (`tests/gfx/passes-few-native.ts`): with the whole table written each frame, the first reads 32768 for each of its frames |
| A pass into the scene or a scaled target draws only the part the frame's scale draws; one into a fixed target draws all of it | `GfxPassRun` and `gfxPassActiveSide` (`std/gfx.ts:5233`, `:5116`), `nishgfx_pass_set_viewport` | "gfx: natively at a scale of 0.5, the viewport keeps a pass's draw out of a scaled target right of the part the frame draws, which keeps its clear" and "… below the part the frame draws …": without the viewport both read the draw's red |
| `gfxShaderError` reads the message table only for an id 0 to 31, and answers `GFX_SHADER_UNDECLARED` ("no such shader") for an id below 0, past the last or never declared | `gfxShaderError` (`std/gfx/pass.ts:1301`) | "gfx: natively at a scale of 0.5, gfxShaderError answers \"no such shader\" for an id below 0, one past the last and one never declared, without a panic, and \"\" for each of the two shaders that compiled" (`tests/gfx/passes-scale.ts`, which reads `errors 111 compiled 11`): without the branch the three ids answer "" and it reads `errors 000`; with the id guard gone the read is an index the prover cannot discharge, and "gfx: tests/gfx/passes-scale.ts links natively" fails |
| A game declares at most 8 targets and 32 shaders; the 9th target and the 33rd shader answer -1 | `declareTarget`, `gfxShader` through `gfxShaderBlend` (`std/gfx/pass.ts:682`, `:1037`) | "gfx: natively, 8 targets are declared and a 9th answers -1" and "gfx: natively, 32 shaders are declared and a 33rd answers -1" (`tests/gfx/passes-caps.ts`): with either cap raised by one, and the table it sizes, they read `targets 8 then 8` and `shaders 32 then 32`; with the guard alone gone the table store is an index the prover cannot discharge, and "gfx: tests/gfx/passes-caps.ts links natively" fails |
| A frame records at most 2048 commands and 512 draws natively; the 2049th command and the 513th draw are refused, mark the frame not ready and panic nowhere, and the next frame within the caps is drawn | `gfxPassPut` (`std/gfx/pass.ts:1336`), `gfxDraw` through `gfxPassDraw` and `gfxPassNextSlot` (`:1696-1699`, `:1621`) | "gfx: natively, a frame that records 2049 commands keeps 2048, refuses the 2049th and is not drawn", "gfx: natively, a frame that records 513 draws keeps 512, refuses the 513th and is not drawn" and "gfx: natively, the frame after the two refused ones, within every cap, is drawn": with `GFX_MAX_COMMANDS` raised to 2049 (and `GFX_PASS_COMMANDS` with it) the frame reads `commands 2049 ready 1`, and with `GFX_MAX_DRAWS` raised to 513 (with the uniform table and buffer) `draws 513 ready 1`; with either guard alone gone the store is an index or overflow site the prover cannot discharge, and "gfx: tests/gfx/passes-caps.ts links natively" fails. A frame at exactly the caps is drawn: "gfx: natively, a frame records exactly 2048 commands, 512 of them draws, with none refused" and "gfx: natively, every frame of exactly 2048 commands and 512 draws is drawn" (`tests/gfx/passes-full-native.ts`); with `count < toF64(GFX_MAX_COMMANDS)` or `draws < toF64(GFX_MAX_DRAWS)` in place of `<=` in `gfxPassesDrawable` (`std/gfx.ts:5587`, `:5589`) the run reads `unready 3` and `colour black` |
| The sprites keep the scene only when the scene hook recorded a pass into `GFX_TARGET_SCENE`; a scene hook that records passes only into its own targets leaves them to clear it | `gfxPassMarkPost` (`std/gfx/pass.ts:2011`), `passMarkPost` (`runtime/page-gfx.mjs`) | "gfx: natively, a scene hook that records a pass only into its own target leaves the sprites to clear the scene: the moving square shows at its last place and nowhere it was before" and "gfx: in the browser, … the moving square shows at one place only" (`tests/gfx/passes-trail.ts`): keyed on the scene hook having run, as before, the square shows at every place it was drawn, `red 111` |
| A steady pass chain makes its bind groups once: the replay keeps 16 groups keyed by the targets, storage, depth and images a draw binds, and a frame whose sets it holds makes none | `GfxPassGroups.groupFor` (`std/gfx.ts:4953`) | "gfx: natively, a steady two-pass post chain makes its bind groups on its first drawn frame and none on the 3 frames after" and its browser twin (`tests/gfx/passes-trail.ts`, through `gfxPassGroupsRebuilt`): with a cache that never hits it reads `groups first 3 later 9`. The chain binds 3 sets, so the check holds for any cache of 3 or more: the size 16 itself is pinned by no check (GFX-17) |
| The page starts no module that lacks one of `GFX_APP`, `GFX_INSTANCES`, `GFX_RUNS` and `GFX_FRAME`, and names the one it lacks | `STORAGE` and `startGfx` (`runtime/page-gfx.mjs`) | "gfx: startGfx refuses a module that keeps no ${name}, with its message, before it starts", for each of the four (`tests/gfx/start-required.mjs`): with `GFX_FRAME` dropped from the list, that module reaches `start` |

A frame leaves the arena as it found it: "gfx: natively, 600 frames of passes leave the
arena as they found it after the first" and its browser twin hold the
arena mark across the frames. Every table is a module-level typed array of
fixed size (`std/gfx/pass.ts:487-569`), and the targets and shaders are made
before the first frame. A draw's bind group is made the first time a frame binds
its set, and again when the cache no longer holds it (GFX-17).

The record's three open findings for this stage are GFX-15 (a resize no check
makes), GFX-16 (the native replay's own re-check, and the side limit
against the adapter's) and GFX-17 (a frame of more distinct bind-group
sets than the cache holds).

## Compute and instanced draws (S15a)

WP89 S15a lets a `runApp` game declare GPU storages (`gfxStorage`) and its
own compute shaders (`gfxCompute`) in `App.setup`, record dispatches of them
at the top of each frame (`gfxDispatch`), and draw a storage with one
instanced draw (`gfxStorageBind`, `gfxDrawInstanced`) under an additive
blend (`gfxShaderBlend` with `GFX_BLEND_ADD`). The WGSL, the counts and the
storages' contents are the program's; nothing is read back. A compute
shader's layout is fixed: group 0, bindings 0 to `count - 1` read_write
storages, one per declared storage, and binding 8 a uniform block of 128 bytes (64 before gfx-neon-trails S2) at
a dynamic offset (`nishgfx_compute_pipeline_create_storage`, `count` 1 to
8). A render shader reads the bound storage, read-only, at binding 6; a draw
that binds none reads a 256-byte placeholder there. A dispatch reads the
uniform block set just before it and takes one of the frame's 512 slots, the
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
| A storage is 1 to 134,217,728 bytes; the cap itself is taken | `gfxStorage` (`std/gfx/pass.ts:1164`) | "gfx: natively, gfxStorage refuses 0 bytes", "… refuses 134,217,729 bytes, one past its cap" and, with `>=` in place of `>`, "… takes 134,217,728 bytes, its cap" |
| A game declares at most 8 storages and 8 compute shaders; the 9th of each answers -1 | `gfxStorage` (`:1162`), `gfxCompute` (`:1198`) | "gfx: natively, a game declares 8 storages and a 9th answers -1" and "… 8 compute shaders and a 9th answers -1". With `GFX_MAX_STORAGES` or `GFX_MAX_COMPUTES` raised to 9, or the guard removed, the table store is an index the prover cannot discharge, and the link of `tests/gfx/passes-compute-native.ts` fails, so "gfx: tests/gfx/passes-compute-native.ts links natively" fails |
| A pipeline's blend is none, alpha or add; any other is refused | `gfxShaderBlend` (`:907`), checked in `gfxPassDeclareShader` (`:1031`), `nishgfx_pipeline_desc_blend` (`runtime/gfx/nish-gfx.c:1424`) | "gfx: natively, gfxShaderBlend refuses a blend no GFX_BLEND_* names"; in the shim, "gfx: the shim refuses … an unnamed filter, blend or step, … takes the additive blend …", which reads `blends 2` without `NISHGFX_BLEND_ADD` |
| `gfxComputeError` reads the message table only for a declared id, and answers `GFX_COMPUTE_UNDECLARED` for one never declared, 8 or past | `gfxComputeError` (`std/gfx/pass.ts:1257`) | "gfx: natively, gfxComputeError of an id no gfxCompute declared answers GFX_COMPUTE_UNDECLARED": without `state < 0` the run reads `undeclared 0` |
| A dispatch is recorded only before the frame's first `gfxPass` | `gfxDispatch` (`:1741`) | "gfx: natively, a dispatch recorded after the frame's first gfxPass is refused" |
| A dispatch needs a declared compute shader that built | `gfxDispatch` (`:1745`) | "gfx: natively, a dispatch of a dead compute shader is refused" without `state === GFX_SHADER_DEAD`, and "… a dispatch of a compute shader never declared, id 8 or -1, is refused" without `state < 0` |
| A dispatch is of 1 to 65,535 workgroups on each axis; the cap itself is taken | `gfxDispatch` (`:1748`) | "gfx: natively, a dispatch of 65,536 workgroups along x, y or z is refused, one past its cap" (it tries each axis at 65,536; with any one axis's test gone it reads 0) and "… a dispatch of 0 workgroups on an axis is refused"; with `>=` in place of `>`, "… a dispatch of 65,535 workgroups along each axis, its cap, is taken" |
| A dispatch takes one of the frame's 512 uniform slots; the 513th dispatch is refused | `gfxDispatch` (`:1751-1754`) | "gfx: natively, a frame that records 513 dispatches keeps 512 and refuses the 513th" |
| A draw is of 1 to 4,194,304 instances | `gfxDrawInstanced` (`:1611`) | "gfx: natively, gfxDrawInstanced refuses 4,194,305 instances, one past its cap" without the cap, "… gfxDrawInstanced takes 4,194,304 instances, its cap" with `>=` in place of `>`, and "… gfxDrawInstanced refuses 0 instances" without `instances < 1` |
| A draw binds only a declared storage, or none (-1) | `gfxStorageBind` (`:1553`) | "gfx: natively, gfxStorageBind refuses a storage never declared, id 8 or -2" |
| The page draws a frame only if every draw is of 1 to 4,194,304 instances and binds a storage the device made or none, and every dispatch names a declared, built compute shader, a uniform slot 0 to 511, 1 to 65,535 whole workgroups on each axis, and a device that made a storage | `passesDrawable` (`runtime/page-gfx.mjs`) | "gfx: the page refuses to draw a frame with ${what}, and marks it not ready", for each of: a draw of 0 instances; a draw of 4194305 instances; a draw binding a storage the device did not make; a dispatch of a dead compute shader; a dispatch of a compute shader never declared; a dispatch of uniform slot 512; a dispatch of 65536 workgroups along x, along y and along z; a dispatch of 0 workgroups along z; a dispatch of 1.5 workgroups along x; and "gfx: the page refuses to draw a frame with a dispatch when the device made no storage, and marks it not ready". A frame at the caps is drawn: "gfx: the page draws a frame of three dispatches of a built compute shader, one of 65535 workgroups on each axis, and an instanced draw of 4194304 reading a storage it made", which, with `<` in place of `<=` against `PASS_MAX_WORKGROUPS` or `PASS_MAX_INSTANCES`, the page refuses |
| A compute layout is of 1 to 8 storages, on a device, shader and entry that are not null | `nishgfx_compute_pipeline_create_storage` (`runtime/gfx/nish-gfx.c:2380`) | "gfx: nishgfx_compute_pipeline_create_storage refuses 0 and 9 storages and a null device, shader or entry, and builds 1 and 8": without `count < 1` it reads `refused 4`, without the cap of 8 the triangle crashes (exit 139) on the layout array, and without the null entry test it reads `refused 4` |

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
`runtime/page-gfx.mjs`), and the native runner takes the device's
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
(`std/gfx/pass.ts:517-520`), and the storages, compute pipelines and their
bind groups are made before the first frame.

The record's open findings for this stage are GFX-18 (a compute or render
shader that compiles against bindings the fixed layout does not have) and
GFX-19 (the storage-creation failure no check reaches, and the native pass
layout's gate on a device that allows no storage buffer in a stage).

## Wasm threads in the gallery (S19b)

A demo linked `--threads` (the ray tracer, `raytrace`) runs `nish:parallel`'s pieces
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
| A page that is not cross-origin isolated gets an unshared memory and no worker, runs correctly on one thread, and says why | `threadsOf` | "gfx-demos: raytrace.wasm on a page that is not cross-origin isolated runs on one thread, says why, and draws" |
| An isolated page runs a frame's pieces on more than one worker, and the pool's size is the one asked for | `threadsOf`, `startWorkers`, `nish_jobs_run` | "gfx-demos: raytrace.wasm on a cross-origin isolated page runs its pieces on more than one worker of a 3-worker pool"; the test's own twin, "gfx-demos: raytrace.wasm with its pool forced to no worker fails the more-than-one-worker test (its twin)"; and "gfx-demos: the page's ray tracer card runs it on the ?workers=2 pool and says it ran on 3 threads" |
| The service worker answers only same-origin requests, each with COOP `same-origin`, COEP `require-corp` and CORP `same-origin`, and leaves a cross-origin request to the browser | `coi-sw.js` (`fetch`, `ISOLATING`) | "gfx-demos: coi-sw.js answers a same-origin request with the headers that isolate the page, and leaves a cross-origin one alone" |
| Every path the gallery serves is sent COOP `same-origin` and COEP `require-corp` once, and at most one `Cache-Control` | `_headers` | "gfx-demos: demos/_headers gives every served path COOP same-origin, COEP require-corp and at most one Cache-Control, and every page (each demo's /<name> too) no-cache, and every .wasm, .mjs, .jpg and .png a max-age" and its twin, "gfx-demos: a _headers without COEP and with two Cache-Control rules on nish/page-gfx.mjs is refused, naming both" |
| Served with those headers, the page is isolated on its first load and registers no service worker | `_headers`, `isolate()` | "gfx-demos: served with demos/_headers' headers, the page is cross-origin isolated on its first load, with no service worker and coi-sw.js never fetched" and its twin, "gfx-demos: served with no headers, the page is not cross-origin isolated and asks for coi-sw.js" |
| The gallery reloads an unisolated page once a session, not on every load | `isolate()` (`gallery.mjs`) | "gfx-demos: gallery.mjs registers coi-sw.js on every load of a page that stays unisolated and reloads it only once" |
| A piece that overwrites its worker's stack canary stops the game with a panic on the main thread | `nish_worker_run` (`runtime-parallel.c`), `nish_wasm_replay` | "gfx-demos: raytrace.wasm stops with \"a worker's piece overflowed its stack\" once a worker's stack canary is overwritten" |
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
| A buffer `gfxPresentPixels` lends is read in place during the call, at any size up to the window's device pixels (and `GFX_FRAMEBUFFER_MAX_LENT`, 960 x 8192 pixels, a cap that a mutant of `nish/ui/app` reaches: GFX-28), and never copied into `GFX_FRAMEBUFFER`; a side past `GFX_LENT_SIDE` (16384) is refused before the sides are multiplied, so `width * height` cannot overflow; one a column wider or a row taller than the window is refused by std before either host sees it, since neither host's lend compares the frame with the window (the C lend bounds it by its texture's rows, the page's by `n`, `FRAME_LENT_PIXELS` and memory: GFX-26) | `gfxPresentPixels`, `gfxWindowFits` (`std/gfx/framebuffer.ts`); `nishPageGfxPresent`, `nishgfx_frame_bind`, `nishgfx_frame_unbind` (`runtime/gfx/nish-gfx.c`); `lend` in `createGfxRenderer` (`runtime/page-gfx.mjs`) | Natively (`tests/gfx/present-lend.ts`, offscreen): "gfx: nish/gfx native lend: a 1280x720 buffer of the game's own is lent to a 1280x720 window, past 960x540, and reads back pixel for pixel" fails with the lend taken out; "gfx: nish/gfx native lend: a buffer one column wider or one row taller than the window is refused" fails with `gfxWindowFits` taken out of `gfxPresentPixels`, its buffers holding fewer pixels than the window so only a side refuses them; "gfx: nish/gfx native lend: a lent buffer is never copied into GFX_FRAMEBUFFER, which keeps the sentinel written before it", which fails with a copy into `GFX_FRAMEBUFFER` put into the lend's branch. With no GPU (`tests/gfx/present-sides.ts`): "gfx: nish/gfx/framebuffer refuses a side past 16384 (46341 by 46341, 16385 by 1, 1 by 16385) before it multiplies the sides", which fails with `GFX_LENT_SIDE`'s test taken out of `gfxPresentPixels`: the program then fails to link, its calls reaching the multiply's overflow site. On a page in Chromium (`tests/gfx/present-web.ts`): "gfx: nish/page/gfx lends a 1000x600 buffer to a 1000x600 window, refuses one a column wider or a row taller, and never copies it into GFX_FRAMEBUFFER", which fails with the lend or `gfxWindowFits` taken out, or with that copy put in, and "gfx: nish/page/gfx shows every one of the 1000 by 600 pixels of a lent buffer, one to one" (CI's gfx job; skipped where SDL3 and wgpu-native are not installed) |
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
| A storage holds at most 512 by 512 cells: 2,097,152 bytes for a velocity (8 bytes a cell), 1,048,576 for a pressure or divergence (4 bytes a cell), and over the dye grid (`FLUID_DYE` (2) by 2 dye cells a cell) 16,777,216 for the trace (16 bytes a dye cell), 8,388,608 for the density's two grids (8 bytes a dye cell) and 4,194,304 for the plain advect (4 bytes a dye cell), 35,651,584 bytes for the seven together, under `gfxStorage`'s 134,217,728-byte cap. The default 256 by 144 grid holds 5,013,504, and a 16 by 9 grid 19,584. The figures are the sizes `fluidRunSetup` hands `gfxStorage`, summed by the demo as it asks (`storage` in `fluid-run.ts`) and printed on its `--held` line | `fluidRunSetup` (`fluid-run.ts`), sized by the grid row above | "gfx: fluid.ts at 512x512 asks gfxStorage for 35651584 bytes, the largest storage 16777216", "gfx: fluid.ts at the default 256x144 asks gfxStorage for 5013504 bytes, the largest storage 2359296" and "gfx: fluid.ts at 16x9 asks gfxStorage for 19584 bytes, the largest storage 9216"; a `fluidRunSetup` that sizes a velocity at 4 bytes a cell failed all three, and one that sizes the trace at one dye cell a cell failed all three. The 512 cap itself: "gfx: fluid.ts refuses --cells 16x513 with status 2 before the GPU opens" |
| A frame declares 7 storages and 7 computes, within WP101's 8 of each, and a frame with one stir dispatches 22, one with none 21, which with the smoke's one draw is within the 64 the check holds the demo to, and so within the 512 a frame takes. The storages and computes are read from the recording's own `GFX_PASS_STATE`, not from the demo's constants. The dispatches are the demo's own count: `dispatch` in `fluid-run.ts` adds one each time it calls `gfxDispatch`, and `fluidRunScene` keeps the most a frame made. `GFX_PASS_STATE` counts a dispatch only among all the frame's commands, with no dispatch counter of its own, so the row uses the demo's counter | `fluidRunSetup`, `fluidRunScene` (`fluid-run.ts`) | "gfx: every fluid.ts frame declares 7 storages and 7 computes in GFX_PASS_STATE and dispatches 22 at most, 22 with one stir, within WP101's 8 storages, 8 computes and 64 draws and dispatches"; a `fluid-run.ts` that declares its relax compute a second time reads one more, "gfx: a fluid.ts that declares its relax compute twice reports one compute more on its --held line" |

Three guards are read from the code and are untested. `queue` drops a
stir once eight are queued and counts it as dropped, and the scene's
splat loop stops at `STIR_MAX` (8). So a frame dispatches at most 29: 8
splats, then 21 for the solver. With the one draw, that is 30 of the 512
slots. No run queues more than one stir in a frame: the drive script's
mouse and finger take turns, so no check reaches 29 or a dropped stir.
`fluidRunSetup` and `dispatch` also refuse a side past 512 themselves. The
compiler's no-panic proof needs that, but no run reaches it, because the
flag row refuses such a grid first.

The kernels' arithmetic is checked against a Nish reference
(`fluid-reference.ts`), not trusted. "gfx: the fluid kernels' splat,
advect with confinement, divergence, 16 red-black relax half-sweeps,
project, dye advect and MacCormack correction over 12 frames of 30x17 on
the GPU match the Nish reference within 0.001" runs the whole frame. "gfx: the fluid's project step on the GPU leaves under half the
velocity's divergence" checks what the projection is for. Each of these
mutants must miss the reference:

- "gfx: a fluid kernel with its advect tracing forward instead of back
  misses the Nish reference"
- "gfx: a fluid kernel with its project leaving the pressure's gradient in
  misses the Nish reference"
- "gfx: a fluid kernel with its relax half-sweeps updating whole columns,
  not a checkerboard misses the Nish reference"
- "gfx: a fluid kernel with its velocity and density faded by the frame,
  not by the second misses the Nish reference"
- "gfx: a fluid kernel with no vorticity confinement misses the Nish
  reference"
- "gfx: a fluid kernel with no MacCormack correction, the plain advect kept
  misses the Nish reference"
- "gfx: a fluid kernel with its MacCormack correction left unclamped
  misses the Nish reference"
- "gfx: a fluid kernel with its corrected density written back over the
  state, not into the other grid misses the Nish reference"

One guard in the kernels is read from the code and untested: a splat adds
nothing to a cell farther than `FLUID_REACH` (4) radii from its segment.
Past that the splat's weight is under e^-16, so no run tells a kernel with
the cutoff removed from one with it; it keeps a splat inside the box the
stir is dispatched over, which `fluid-run.ts` sizes by the same reach.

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
`--frame-ms`, `--frame-cost` and `--cost-after`, and the window's pointer, wheel, touches
and keys, which only move the camera's aim within the pitch and distance
bounds `raytrace-run.ts` clamps to. Its own bounds are below.

| Bound | Where | Check that fails without it |
| --- | --- | --- |
| A `--frame-ms` or `--frame-cost` not more than 0 and up to 1000, or with no value, exits 2 before a window opens | the flag loop in `examples/gfx/demos/raytrace.ts` | "gfx: raytrace.ts refuses --frame-ms 0 with status 2 before a window opens", and the same for `--frame-ms 1001`, `--frame-ms NaN`, "--frame-ms with no value", `--frame-cost 0`, `--frame-cost 1001` and "--frame-cost with no value" |
| A `--cost-after` whose frame is not a whole number from 0 up to 1023, whose milliseconds are not more than 0 and up to 1000, or with a value missing, exits 2 before a window opens; so does a fourth one, or one at a frame no later than the last, so its three slots in `COSTS` are never overrun | the flag loop in `examples/gfx/demos/raytrace.ts` and `raytraceRunCostAfter` in `raytrace-run.ts` | "gfx: raytrace.ts refuses --cost-after 5 with status 2 before a window opens", and the same for `--cost-after -1 5`, `--cost-after 1024 5`, `--cost-after 2.5 5`, `--cost-after 5 0`, `--cost-after 5 1001`, `--cost-after 5 5 --cost-after 5 9` and `--cost-after 5 5 --cost-after 6 5 --cost-after 7 5 --cost-after 8 5` |
| A half-size frame is at most `GFX_FRAMEBUFFER_MAX_WIDTH` by `GFX_FRAMEBUFFER_MAX_HEIGHT` (960 by 540), so a 1920x1080 window's moving frames fit `GFX_FRAMEBUFFER` and none is refused | the half size in `raytrace-run.ts` (`hw`, `hh`) | "gfx: raytrace: a 1920x1080 run whose frames miss their budget draws at half size into GFX_FRAMEBUFFER with no present refused" |
| A frame past the framebuffer's bounds is refused by the tone map or the present: it presents nothing and is counted, and nothing is written past `GFX_FRAMEBUFFER` | the tone map's target check and `gfxPresent`, and the `refused` count in `raytrace-run.ts` | "gfx: raytrace: presenting past the framebuffer bounds is refused", which draws the half-size frame at the full 1920x1080 and expects the report's `refused` above 0 |
| A moving frame at divisor 2 is drawn at half size and upscaled nearest, so it reads back as exact 2 by 2 blocks | the half size in `raytrace-run.ts` (`hw`, `hh`) and `gfxPresent` | "gfx: raytrace: a moving frame at divisor 2 reads back as exact 2 by 2 blocks" (a 64x36 `--drive --frame-cost 200 --pixels` run); "gfx: raytrace: a build that draws its half-size frames at full size reads back no 2 by 2 blocks" is its mutant |
| The divisor drops to 2 only after `MISS_LIMIT` (3) moving frames in a row miss their budget | the miss count in `raytrace-run.ts` (`MISS_LIMIT`) | "gfx: raytrace: the divisor drops only after 3 moving frames miss in a row"; "gfx: raytrace: a build that drops the divisor on the first miss fails the drop check" is its mutant |
| The divisor returns to 1 only after `MEET_LIMIT` (8) moving frames in a row at divisor 2 would fit `MEET_SHARE` of the budget at full size | the meet count in `raytrace-run.ts` (`MEET_LIMIT`) | "gfx: raytrace: the divisor returns to 1 only after 8 moving frames fit in a row" (a 16x9 `--drive --frame-cost 200` run whose `--cost-after` prices fall to 5 ms at frame 12); "gfx: raytrace: a build that returns the divisor on the first fit fails the return check" is its mutant. "In a row": "gfx: raytrace: a moving frame that does not fit empties the count, so the return comes 8 fits after it" (a second such run, priced at 12 ms from frame 12, at 14 ms for frame 16 alone and at 12 ms after it, which returns at frame 25); "gfx: raytrace: a build that keeps its fits across a frame that does not fit fails the break check" is its mutant, and returns 4 fits after frame 16 |
| A frame at divisor 2 counts as a fit only when four times its cost is within `MEET_SHARE` (0.8) of the budget: 12 ms at full size fits a 16.7 ms budget and 14 ms does not | `MEET_SHARE` in `divide` (`raytrace-run.ts`) | the same break-run check; "gfx: raytrace: a build that counts a 14 ms frame as a fit, with MEET_SHARE 1.0, fails the break check" (it returns at frame 20) and "gfx: raytrace: a build that counts no 12 ms frame as a fit, with MEET_SHARE 0.7, fails the break check" (it never returns) are its mutants, so the run pins the share from about 0.72 to just under 0.84 |
| A switch empties both counts, so a return needs `MISS_LIMIT` fresh misses before the next drop and a drop needs `MEET_LIMIT` fresh fits before the next return | the resets in `divide` (`raytrace-run.ts`) | "gfx: raytrace: after a return the divisor drops again only after 3 fresh misses" and "gfx: raytrace: after a second drop the divisor returns again only after 8 fresh fits" (the same run, its prices rising to 200 ms at frame 20 and falling to 5 ms at 23); "gfx: raytrace: a build that keeps its misses across a switch fails the second drop" and "gfx: raytrace: a build that keeps its fits across a switch fails the second return" are their mutants, each removing both of a count's resets |
| A frame moves the camera no further than its eased share of the gap to the aim, landing on the aim only when the gap left is under `SNAP` | the ease in `raytrace-run.ts` | "gfx: raytrace: at 60 frames a second no driven frame moves the camera further than the ease allows", and the same at 120; "gfx: raytrace: a build that lands each frame on its aim fails the ease check" is its mutant |
| The camera's step is the frame's own time up to `DT_MAX` (0.25 s, the longest frame `nish/gfx` passes), so the drive script at 10 frames a second ends within 0.01 of the 60 Hz pose | `DT_MAX` in `raytraceRunUpdate` (`raytrace-run.ts`) | "gfx: raytrace: the pose a second after the drive script matches at 60 and at 10 frames a second"; "gfx: raytrace: a build that caps a frame's step at 0.05 s fails the 10 frames a second pose check" is its mutant |
| A drag leaves a spin of at most `SPIN_MAX` (2 rad/s) on each axis, so the driven mouse drag's release glides under 0.07 rad in its next quarter second | the clamps in `steer` (`raytrace-run.ts`) | "gfx: raytrace: a released drag glides no further than SPIN_MAX allows" (the 60 Hz drive run's aim yaw from frame 29 to frame 45); "gfx: raytrace: a build that does not cap a drag's spin fails the glide check" is its mutant. Only the yaw's clamp is reached: see below |
| A moving frame at divisor 1 after a run's first frame is one steady sample (`raytraceSetSteady`), which takes 0.5 for the pixel's jitter, the light's point and the glass's Fresnel pick | `raytraceRunFrame` (`raytrace-run.ts`) and `traceBand` (`raytrace-kernel.ts`) | "gfx: raytrace: a moving frame is one steady sample, with few pixels outside their neighbours' range" (a 320x180 `--drive --frame-cost 5 --pixels` run: at most 2000 channels more than 8 levels outside their four neighbours' range); "gfx: raytrace: a build whose moving frames draw their random choices fails the grain check" is its mutant, which draws all three choices at once: see below for one alone. The first frame draws its choices, so the page's still frames match the native `--time` ones: "gfx: raytrace: the page's frame on three workers matches the native frame at 320x180" fails with a steady first frame (3592 pixels differed in a run of that build), and has no mutant |
| Each band of rows starts two rows after the last (`BAND_ROWS`), so the bands threads fill tile the frame once, and the threads' answers join into the accumulator as one thread's would | `traceBand` and the join in `raytraceSample` (`raytrace-kernel.ts`) | "gfx: raytrace: a kernel with its bands of rows starting a row apart, not two misses the grid"; "gfx: raytrace: one thread and three hash alike" |

The pitch's `SPIN_MAX` clamp in `steer` is untested: the drive script's
drags turn the pitch too slowly to reach it. So is the steady sample of the
first still frame after half-size ones (`last === 2.0` in
`raytraceRunFrame`), and of a moving frame at divisor 2: the grain check
reads a divisor 1 frame only. A steady sample's three choices are tested
together, not each alone: in a run of three builds that each drew one of
them, the grain check failed the one that drew the light's point (3802
channels) and passed the ones that drew the pixel's jitter (1664) and the
glass's Fresnel pick (1176), so those two are untested on their own.
`raytraceSetSteady`'s length test is there for the compiler's no-panic proof.

Two more guards are read from the code and are untested. `raytraceSample` and
`traceBand` refuse a frame of 0, or past 1920 by 1080, on a side, and a
band past 1080: no run reaches them, because `raytrace-run.ts` scales the window's
size to fit the same bounds first. The join's loop also stops at the accumulator's
length, which the compiler's no-panic proof needs.

A count's two resets in `divide` are each redundant with the other: the
mutants above remove both, since a build that keeps only one still empties
the count before it is read again. A build that removes just one is not a
fault any check could see, so none is written for it.
A build with any `MEET_SHARE` from about 0.72 to just under 0.84 passes the break check:
the run's two prices tell those shares apart from 0.8 no further.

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
| The idle orbit fades in at `FADE_RATE` (1.2) a second of its gap, so at 6 s it is part way in, about 0.89, the same at 60 and at 120 frames a second | the fade in `naveCameraStep` (`examples/gfx/demos/nave-camera.ts`) | "gfx: the nave's idle orbit at 6 s has faded part way in, between 0.5 and 0.99, and within 0.01 at 60 and at 120 frames a second"; "gfx: a nave camera whose idle orbit's fade lands at once is not part way in at 6 s" is its mutant, whose fade read 1 |
| The orbit turns the yaw's goal by `ORBIT` (0.12) a second, so the eye's farthest move in a frame at 120 frames a second is half its farthest at 60 | the orbit in `naveCameraStep` | "gfx: the nave's eye's farthest move in a frame at 120 frames a second is half its farthest at 60, within 0.025"; "gfx: a nave camera whose idle orbit turns by the frame moves the eye further at 120 frames a second than half its farthest at 60" is its mutant, whose share read 0.704 |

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

## Mouse look, keys by place and orientation (WP111 S9)

WP111 S9 adds the pointer lock, the locked mouse's motion, keys by their
place on the keyboard and a device's orientation. What reaches it from outside
the program is the browser's `PointerEvent`, `KeyboardEvent` and
`DeviceOrientationEvent`, the answers to the lock and to the orientation
permission, and SDL's relative motion and scancodes. The page writes them to
the input ring as records, and reads one word back, `GFX_POINTER_LOCK`, which
it only compares with 1. A lock takes the player's cursor and an orientation
is a sensor's reading, so each needs both the program's or the page's ask and
the player's gesture. Each row names the check in `tests/gfx/checks/input.js`
that fails when its bound is removed; the page's are in
`tests/gfx/input-look.mjs`, over a stand-in for the browser, and in
`tests/gfx/input-page.mjs`, over `page-gfx.mjs` itself, and the lock is also
taken for real in Chromium (`tests/gfx/input-lock.mjs`) and in an SDL window
(`tests/gfx/input-native.ts`).

| Bound | Where | Check that fails without it |
| --- | --- | --- |
| A page's motion of NaN or infinity is 0, one event's is held to 2^30 in 1/256 pixel, and a record carries at most 2^30 an axis, the rest going with the next frame's | `moved`, `motion` (`runtime/page-gfx-input.mjs`) | "gfx input: page look: motion of NaN or infinity reads as none", "gfx input: page look: one event's motion is held to 2^30", "gfx input: page look: huge motion goes 2^30 parts a record and none of it is lost", "gfx input: a page mutant that drops the finite test fails \"motion of NaN or infinity reads as none\"", "gfx input: a page mutant that drops an event's motion bound fails \"one event's motion is held to 2^30\"" and "gfx input: a page mutant that drops a record's motion bound fails \"huge motion goes 2^30 parts a record and none of it is lost\"" |
| Motion a full ring refuses is held on the page and sent with a later frame's, so the sum is exact and nothing is written past the ring; motion made under a lock comes before the record that ends it, unless the ring is full then: the motion comes later with its sum whole, after the lock's end | `motion`, `lockChanged` (`runtime/page-gfx-input.mjs`) | "gfx input: page look: a full ring holds motion and the next frame has the exact sum", "gfx input: page look: locked motion is summed in 1/256 pixel and written once a frame", "gfx input: page look: motion made under the lock comes before the record that ends it", "gfx input: a page mutant that drops the motion a full ring holds fails \"a full ring holds motion and the next frame has the exact sum\"", "gfx input: a page mutant that drops the fraction motion keeps fails \"locked motion is summed in 1/256 pixel and written once a frame\"" and "gfx input: a page mutant that drops the motion written before a lock's end fails \"motion made under the lock comes before the record that ends it\"" |
| Only the locked mouse gives motion: none before the lock or after it, and none from a finger | `lockChanged`, `moved`, `move` (`runtime/page-gfx-input.mjs`) | "gfx input: page look: motion before the lock or after it is not read", "gfx input: page look: a finger under the lock stays a touch and turns nothing", "gfx input: a page mutant that drops the motion listener's end fails \"motion before the lock or after it is not read\"" and "gfx input: a page mutant that drops the touch test of motion fails \"a finger under the lock stays a touch and turns nothing\"" |
| Native motion a full ring refuses is held, counted once by the step that reads next, and held to 2^30 in 1/256 pixel, so the sum does not wrap | `holdMotion`, `gfxPushMotion` (`std/gfx/input.ts`) | "gfx input: a motion a full ring refused is counted once by the step", "gfx input: a locked mouse's motion stays in its bound", "gfx input: a mutant that drops the native motion's bound loses \"lock motion bound 4194304 -4194304\"", "gfx input: a mutant that drops the step's count of a motion the ring refused loses \"lock motion full 1 1 0\"" and "gfx input: a mutant that drops the end of a motion the ring refused loses \"lock motion full 1 1 0\"" |
| `gfxLateLook` reads inside the ring and takes nothing from it, so a motion turns the drawn camera early and the stored one once | `gfxLateLook` (`std/gfx/input.ts`) | "gfx input: gfxLateLook gives the motion waiting for the next step without taking it", "gfx input: a step's motion is not counted again", "gfx input: in Chromium, the next step counts that motion once" and "gfx input: a mutant that drops the late look's motion test loses \"look late 2.5 -0.5 2.5 -0.5\"" |
| The page asks for the pointer only while the program's lock word reads 1, only inside a click's press or release, once at a time whether the browser answers by a promise or an event, and never for a finger | `gesture`, `askLock` (`runtime/page-gfx-input.mjs`), `startGfx` (`runtime/page-gfx.mjs`); `GFX_POINTER_LOCK` (`std/gfx/input.ts`) | "gfx input: page look: the lock is asked for only while the program wants it", "gfx input: page look: one gesture's lock is not asked for twice, nor one that is held", "gfx input: page look: a finger does not ask for the lock", "gfx input: a page mutant that drops the program's ask fails \"the lock is asked for only while the program wants it\"", "gfx input: a page mutant that drops the ask in flight fails \"one gesture's lock is not asked for twice, nor one that is held\"", "gfx input: a page mutant that drops the touch test of the ask fails \"a finger does not ask for the lock\"", "gfx input: page look: a browser that answers the ask by an event is waited for", "gfx input: a page mutant that drops the wait for an answer by event fails \"a browser that answers the ask by an event is waited for\"", "gfx input: a press on the canvas asks for the pointer" and "gfx input: a release on the canvas asks for the pointer" |
| A lock the program stops asking for, or one the browser gives after the game closed, is given back, and a lock another element holds is neither counted nor ended | `after`, `close`, `holdsLock` (`runtime/page-gfx-input.mjs`), `startGfx` (`runtime/page-gfx.mjs`) | "gfx input: page look: a program that clears its ask gives the pointer back", "gfx input: page look: a lock the browser gives after close is given back", "gfx input: page look: a lock another element takes is not the canvas's", "gfx input: page look: close leaves a lock another element holds", "gfx input: a page mutant that drops the cleared ask fails \"a program that clears its ask gives the pointer back\"", "gfx input: a page mutant that drops the closed test of a lock fails \"a lock the browser gives after close is given back\"", "gfx input: a page mutant that drops whose lock it is fails \"a lock another element takes is not the canvas's\"", "gfx input: a page mutant that drops whose lock close ends fails \"close leaves a lock another element holds\"", "gfx input: page look: a lock an event gives after close is given back", "gfx input: a page mutant that drops the wait for a late lock by event fails \"a lock an event gives after close is given back\"", "gfx input: a frame gives back a pointer the program stopped asking for" and "gfx input: a stop gives the pointer back" |
| The native window takes the pointer only at a mouse button's press or release after the ask, never at a finger's, and gives it back at Escape, a lost focus, a cleared ask and the window's close, so a program cannot keep it from the player and the next window's program asks anew | `gfxPushWindowEvent`, `gfxPointerLockChange` (`std/gfx/input.ts`), `runApp` (`std/gfx.ts`) | "gfx input: an asked lock waits for a click", "gfx input: a click takes no lock the program did not ask for", "gfx input: a mutant that drops the lock a click takes loses \"lock click 1\"", "gfx input: a mutant that drops Escape's release of the lock loses \"lock escape 0\"", "gfx input: a mutant that drops the release of the lock a lost focus makes loses \"lock focus 0\"", "gfx input: a mutant that drops the program's own release of the lock loses \"lock cleared 0\"", "gfx input: a finger's click takes no lock", "gfx input: a mouse button's release takes an asked lock", "gfx input: a mutant that drops the native lock's test for a finger loses \"lock finger -1\"" and "gfx input: a mutant that drops the native lock at a button's release loses \"lock release 1\""; the window's close is the check of the next row, which failed with each of `runApp`'s two resets dropped by hand |
| SDL's side of the native lock: the click takes a real relative-mouse lock, a motion is read in the mouse's own pixels, a key by its scancode, and Escape gives the pointer back | `nishgfx_relative_mouse`, `event_take` (`runtime/gfx/nish-gfx.c`) | "gfx input: in a window under Xvfb, a click locks the pointer, each motion is read in the mouse's own pixels, a click and a wheel notch leave the mouse where it was locked, two fingers the loop hears of at once keep the time each landed, W is read by its place, and Escape and the window's close give the pointer back", on Linux with an adapter. No run has seen SDL refuse the lock. The mark `event_take` puts on a mouse event SDL makes from a touch, and a motion on a display whose density is not 1, are read only from the code: Xvfb has no touch screen and a density of 1 |
| A change of the lock a full ring refuses is kept until it fits, so `locked` is not left wrong | `lockChanged` (`runtime/page-gfx-input.mjs`), `gfxPointerLocked` (`std/gfx/input.ts`) | "gfx input: page look: a lock change a full ring refuses is kept until it fits", "gfx input: a page mutant that drops the kept lock record fails \"a lock change a full ring refuses is kept until it fits\"", "gfx input: a release of the lock a full ring refused still reads" and "gfx input: a mutant that drops the lock's record a full ring refused loses \"lock record full false\"" |
| A physical key outside 0 to `GFX_KEY_COUNT - 1` (255) is dropped and reads as up; a code the page does not know records nothing | `hasKey`, `setKeyDown` (`std/gfx/input.ts`), `keyDown` (`runtime/page-gfx-input.mjs`) | "gfx input: a physical key out of range is dropped", "gfx input: a mutant that drops hasKey's range of keys does not link", "gfx input: a mutant that drops setKeyDown's range of keys does not link", "gfx input: page look: a key with no position records nothing" and "gfx input: a page mutant that drops the known position's test fails \"a key with no position records nothing\"" |
| No physical key is left held: a release a full ring refuses is kept, a press it refuses has no release, and a lost focus or macOS's Command, which swallows releases, releases what is down, and the repeats of a key still held then do not press it again | `keyDown`, `keyUp`, `releaseAll` (`runtime/page-gfx-input.mjs`), the lost focus of `gfxReadInput` (`std/gfx/input.ts`) | "gfx input: page look: a release a full ring refuses is kept until it fits", "gfx input: page look: a press a full ring refuses has no release", "gfx input: page look: losing focus releases every held key", "gfx input: page look: a key pressed under Command records nothing, since macOS never releases it", "gfx input: page look: Command's release releases the keys held with it", "gfx input: a page mutant that drops the kept release fails \"a release a full ring refuses is kept until it fits\"", "gfx input: a page mutant that drops the refused press fails \"a press a full ring refuses has no release\"", "gfx input: a page mutant that drops the lost focus fails \"losing focus releases every held key\"", "gfx input: a page mutant that drops the Command test of a press fails \"a key pressed under Command records nothing, since macOS never releases it\"", "gfx input: a page mutant that drops Command's release fails \"Command's release releases the keys held with it\"", "gfx input: page look: a key still held after a blur is not pressed again by its repeats", "gfx input: a page mutant that drops the repeat's test fails \"a key still held after a blur is not pressed again by its repeats\"" and "gfx input: a mutant that drops the physical keys a lost focus releases loses \"key focus false\"" |
| The device's orientation is read only when the page passes `orientation: true`; where the browser wants permission it is asked for inside a gesture, once, and a denial is not asked again | `askOrientation` (`runtime/page-gfx-input.mjs`), `startGfx` (`runtime/page-gfx.mjs`) | "gfx input: page look: the orientation is off unless the page allows it", "gfx input: page look: the orientation permission is asked for once, inside a gesture", "gfx input: page look: a person who denies the orientation is not asked again", "gfx input: page look: a permission that comes after close listens to nothing", "gfx input: a page mutant that drops the page's say over the orientation fails \"the orientation is off unless the page allows it\"", "gfx input: a page mutant that drops the permission in flight fails \"the orientation permission is asked for once, inside a gesture\"", "gfx input: a page mutant that drops a denial fails \"a person who denies the orientation is not asked again\"", "gfx input: a page mutant that drops the closed test of a permission fails \"a permission that comes after close listens to nothing\"" and "gfx input: a page listens for the orientation only for a page that says true" |
| An angle is held to a full turn, a device with no sensor (null angles) records none, and closing the game stops the listener | `turn`, `close` (`runtime/page-gfx-input.mjs`) | "gfx input: page look: an angle past a full turn clamps, and the screen's wraps", "gfx input: page look: a device with no sensor, whose angles are null, records none", "gfx input: page look: close gives the pointer back and stops listening", "gfx input: a page mutant that drops the angle's clamp fails \"an angle past a full turn clamps, and the screen's wraps\"", "gfx input: a page mutant that drops the test for null angles fails \"a device with no sensor, whose angles are null, records none\"" and "gfx input: a page mutant that drops the orientation listener's end fails \"close gives the pointer back and stops listening\"" |
| The page part loads only for a module that keeps `GFX_POINTER_LOCK`, and one that does not load is an error that names it | `lookFor` (`runtime/page-gfx.mjs`) | "gfx input: a game that reads no input fetches no page-gfx-input.mjs" and "gfx input: a page-gfx-input.mjs that does not load is named" |

## When a touch happened (WP115 S3)

WP115 S3 adds the time of its event to each input record, so a step can read
when a finger landed or lifted. What reaches it from outside the program is
the browser's `event.timeStamp`, which a page's own script can also make up on
an event it builds, and SDL's event time. A time is only ever a number a game
reads: it is never an index, a length or an address. Each row names the check
in `tests/gfx/checks/touch-time.js` that fails when its bound is removed.

| Bound | Where | Check that fails without it |
| --- | --- | --- |
| A time word is held to 1 to the largest `i32` in eighths of a millisecond (74 hours), a NaN reading as 1, so nothing wraps and 0 stays the word for no time | `gfxEventTime` (`std/gfx/input.ts`) | "gfx touch time: a time is eighths of a millisecond, held between 1 and the largest i32, and a NaN is 1" |
| An event's time is taken only when it is a finite number that is not ahead of now; without one the record is timed when it arrives, and one from before the app opened reads as the first time there is | `stamp` (`runtime/page-gfx.mjs`) | "gfx touch time: a page mutant that drops the test that a time is a number fails its answers and no other", and the same for "the test that a time is not ahead of now" and "the smallest time" |
| A finger that lifted keeps its slot until the next step, so a tap inside one step is read once, by one step, and a new finger in that step takes another slot; with all ten taken it is dropped | `gfxTouch` (`std/gfx/input.ts`) | "gfx touch time: a tap that lands and lifts inside one step is read by exactly one step", "gfx touch time: a second tap of one finger inside a step takes the next slot" and "gfx touch time: an eleventh finger is dropped, and a lifted slot is taken from the next step on" |
| A lift a full ring refuses is kept with its time, so no finger is left down | `GFX_UNRELEASED` (`std/gfx/input.ts`) | "gfx touch time: a lift a full ring of 256 records refuses keeps the time it happened" |
| A record's words, a time's parts of a millisecond, a window event's words and the step's slot are the same numbers in `std/gfx`, the page and the shim, so no half reads a record at another's width | `std/gfx/input.ts`, `std/gfx/clock.ts`, `runtime/page-gfx.mjs`, `runtime/gfx/nish-gfx.h` | "gfx touch time: a record's words are one number in std/gfx and in the runtime" and the three checks beside it |
| The shim's age for an event is 0 for one ahead of now and saturates at the largest `int32_t` | `event_age` (`runtime/gfx/nish-gfx.c`) | A finger pushed half a second old and one ahead of now are read by "gfx: tests/gfx/triangle.c draws a red triangle on a blue clear offscreen and reads it back", which fails on a wrong age. The saturation takes an event 74 hours old and is untested. |
| The native loop turns that age into the app's clock | `drain` (`std/gfx.ts`) | "gfx input: in a window under Xvfb, a click locks the pointer, each motion is read in the mouse's own pixels, a click and a wheel notch leave the mouse where it was locked, two fingers the loop hears of at once keep the time each landed, W is read by its place, and Escape and the window's close give the pointer back": the program pushes SDL two fingers at one moment, one 300 ms old and one 50 ms old, and their `downAt` must be 150 to 350 ms apart. With the age ignored in `drain` both read the same moment and the check fails. |

## The screen (WP115 S4)

WP115 S4 adds `App.keepAwake`, `App.landscape` and the four safe edges of
`GfxInput`. What reaches them from outside the program is the browser's answer
to each lock, the page's `env(safe-area-inset-*)` and the canvas's box, which
the page's own styles can set to anything, and natively SDL's safe area, window
size and pixel density. An edge is only ever a number a game reads: it is never
an index, a length or an address. Each row names the check in
`tests/gfx/checks/screen.js` that fails when its bound is removed.

| Bound | Where | Check that fails without it |
| --- | --- | --- |
| An inset is the browser's computed style: only a positive, finite number of pixels counts, and each edge is held between 0 and the canvas's own width or height, so a word is always a pixel count of this canvas | `pixels`, `covered` (`runtime/page-gfx-screen.mjs`) | "gfx screen: an inset that is no positive number of pixels is 0", "gfx screen: an inset reaches past the view's edge, and never past the canvas", "gfx screen: an inset counts only where it covers the canvas" and "gfx screen: a canvas with no box has no edges, and asks for no frame" |
| The page writes the edges only for a module whose layout holds the four words of `GFX_SAFE_EDGES`; one that keeps none, or keeps another count, has nothing measured and no element added | `screenFor`, which loads the part only for a layout that names the field or a game that sets `keepAwake` or `fullscreen`, and `fieldWords` in `startAsked`, which holds the count to four (`runtime/page-gfx.mjs`), `listen` (`runtime/page-gfx-screen.mjs`) | "gfx screen: a game that holds no edges has none measured, and no element added" and "gfx screen: a page mutant that drops the four words the edges are held to fails its answers and no other" |
| A stopped game keeps nothing: the wake lock goes back, the measuring element goes, and a lock the browser gives late is given back at once | `close`, `stayAwake`, `turn` (`runtime/page-gfx-screen.mjs`) | "gfx screen: a page that closes gives the wake lock back and takes no other", "gfx screen: a page that closes takes its element away and reads no more edges", "gfx screen: a wake lock the browser gives after the page closed is given back" and "gfx screen: a landscape lock given after the page closed is given back" |
| A browser that has no lock, or refuses one, changes nothing in the game | `stayAwake`, `turn` (`runtime/page-gfx-screen.mjs`) | "gfx screen: a refused wake lock changes nothing, and is asked for again by a press", "gfx screen: a refused landscape lock changes nothing" and "gfx screen: a browser with neither lock runs the game as it is" |
| The page asks for a lock only when the game set the field, and for landscape only while the canvas fills the screen | `readSettings` (`runtime/page-gfx.mjs`), `turn` (`runtime/page-gfx-screen.mjs`) | "gfx screen: a game that sets neither asks the browser for nothing", "gfx screen: landscape without fullscreen asks for nothing" and "gfx screen: a page is not turned before its canvas fills the screen" |
| The two settings are the same slots in `std/gfx` and in the page | `std/gfx/clock.ts`, `runtime/page-gfx.mjs` | "gfx screen: keepAwake's slot is one number in std/gfx and in the page" and "gfx screen: landscape's slot is one number in std/gfx and in the page" |
| The page part loads only for a game that needs it, and one that does not load is an error that names it | `screenFor` (`runtime/page-gfx.mjs`) | "gfx screen: a game that sets neither keepAwake nor fullscreen and reads no input fetches no page-gfx-screen.mjs" and "gfx screen: a page-gfx-screen.mjs that does not load is named" |
| The shim writes four words or none: no window, a null buffer or fewer than four words answers -1 | `nishgfx_window_safe_area` (`runtime/gfx/nish-gfx.c`) | "gfx screen: a call with no window or no words to write answers -1" and "gfx screen: a call with fewer than four words answers -1 and writes none" |
| SDL's pixel density is used only above 0 and up to 16, and read as 1 otherwise, and a native edge is held between 0 and the window's length, so the conversion to `int32_t` never sees a number out of its range | `window_density`, `edge_pixels` (`runtime/gfx/nish-gfx.c`) | "gfx screen: a pixel density that is no number is read as 1", "gfx screen: a pixel density past 16 is read as 1" and "gfx screen: a native edge is at least 0 and at most the window's length" |
| A window's safe area is one event each time an edge changes, and none when SDL reports the same edges again, so SDL's own reports with every resize queue nothing | `event_take` (`runtime/gfx/nish-gfx.c`) | "gfx screen: a resize that leaves the edges as they were is no event of the safe area or the display" |
| A native game that does not ask for `keepAwake` leaves the screen saver alone | `gfxRun` (`std/gfx.ts`) | "gfx screen: in a window, a game that does not set keepAwake leaves the screen saver as it was" |

One guard is read from the code and is untested: `nishgfx_window_safe_area`
answers -1, and the game reads edges of 0, when SDL refuses the window's safe
area or its size. SDL refuses neither for a window that is open.

A gamepad button does not ask for a refused or lost wake lock again: `listen`
hears the canvas's presses and keys and the page showing again. So a game
played with a gamepad alone may see the screen dim after a browser takes the
lock back, until the player touches the page or comes back to it.

## Game audio (WP101 S3, WP111 S10)

WP101 S3 adds `nish/gfx/audio`: a game registers sounds made with
`nish/synth` once and plays them by id, with a volume and a pan, on a fixed
number of voices. Natively the shim plays them through SDL audio, one
`SDL_AudioStream` per voice; on the web the page plays them through WebAudio.
WP111 S10 adds a rate and a low-pass cutoff to a play, a master volume and a
limit on the voices' sum, and raises the voices from 16 to 24.
What reaches it from outside the program is a game's own samples, rates, ids,
volumes, pans and cutoffs, the audio device SDL opens or fails to open, and the
browser's `AudioContext` and its autoplay rule. Each row names the check in
`tests/gfx/checks/audio.js` that fails when its bound is removed.

| Bound | Where | Check that fails without it |
| --- | --- | --- |
| A sound of no samples, or at a rate under 8000 Hz or over 96000 Hz, is refused with `GFX_NO_SOUND` | `gfxAddSound` (`std/gfx/audio.ts`) | "gfx audio: gfxAddSound refuses a sound of no samples", "gfx audio: gfxAddSound refuses a rate under 8000 Hz", "gfx audio: gfxAddSound refuses a rate over 96000 Hz", and "gfx audio: a mutant that drops gfxAddSound's test for no samples loses \"sound empty -1\"", "... gfxAddSound's lowest rate loses \"sound rate low -1\"" and "... gfxAddSound's highest rate loses \"sound rate high -1\"" |
| `gfxAddSound32` keeps every bound `gfxAddSound` has, holds each sample to -1..1 and takes NaN as 0 | `gfxAddSound32` (`std/gfx/audio.ts`) | "gfx audio: gfxAddSound32 refuses what gfxAddSound does: no samples, a rate out of range and a sound past the pool", "gfx audio: gfxAddSound gives 64 sounds, and refuses the 65th as gfxAddSound32 does", "gfx audio: gfxAddSound32 holds -2 to -1 and 3 to 1, and takes NaN as 0" and "gfx audio: a mutant that drops gfxAddSound32's hold of a sample to -1 to 1 loses \"sound32 same 6 of 6\"" |
| Every sound fits one 1048576-sample pool, and a sound one sample past it is refused | `gfxAddSound` (`std/gfx/audio.ts`) | "gfx audio: gfxAddSound refuses a sound one sample past the 1048576-sample pool" and "gfx audio: a mutant that drops gfxAddSound's two tests of the room left in the pool loses \"sound past total -1\"". The mutant drops both tests together: each backs the other, so a mutant of one alone leaves every check green |
| A voice holds at most one sound of at most 1048576 stereo `f32` frames: 8 bytes a frame, so at most 8 MiB a voice and about 192 MiB over all 24 voices, besides the 4 MiB mono pool std keeps | `gfxAddSound` (`std/gfx/audio.ts`), `nishgfx_audio_play` (`runtime/gfx/nish-gfx.c`) | Read from the code: the figure follows from the pool bound above, which "gfx audio: gfxAddSound refuses a sound one sample past the 1048576-sample pool" checks; no check measures the memory a voice holds |
| At most 64 sounds; the 65th is refused | `gfxAddSound` (`std/gfx/audio.ts`) | "gfx audio: gfxAddSound gives 64 sounds, and refuses the 65th as gfxAddSound32 does". The count test is backed by the table index's own guard, so no mutant reaches it (GFX-29) |
| A play of a sound id never given, past the last or negative, takes no voice and answers `GFX_NO_VOICE` | `gfxPlaySoundWith` (`std/gfx/audio.ts`) | "gfx audio: gfxPlaySound answers GFX_NO_VOICE for a sound id past the last and for -1" and "gfx audio: a mutant that drops gfxPlaySound's test for a sound it holds loses \"play unknown -1 -1\"" |
| A volume is held to 0..1 and a pan to -1..1; a NaN volume is 0 and a NaN pan the middle | `gfxPlaySoundWith` (`std/gfx/audio.ts`) | "gfx audio: gfxPlaySound holds a volume of 2 to 1 and a pan of -5 to -1, a volume of -1 to 0 and a NaN pan to the middle, and a pan of 5 to 1 while keeping a volume of 0.25", and the five mutants that drop gfxPlaySound's highest volume, lowest volume, leftmost pan, rightmost pan and NaN pan, each of which loses "clamp 0 1 -1 1 0 0 2 0.25 1". Natively the shim also maps a NaN pan to the middle (`nishgfx_audio_play`), behind std's clamp, so no check reaches it |
| A rate is held to 0.25..4, with NaN as 1, and a cutoff to 20..20000 Hz, with NaN as no filter, so no play asks SDL for a rate out of its range (the fastest is 384000 Hz), and a browser holds a cutoff past half its context's rate to that half | `gfxPlaySoundWith` (`std/gfx/audio.ts`) | "gfx audio: gfxPlaySoundWith holds a rate of 9 to 4 and a cutoff of 5 Hz to 20", "gfx audio: gfxPlaySoundWith holds a rate of 0.1 to 0.25 and a cutoff of 99999 Hz to 20000", "gfx audio: gfxPlaySoundWith takes a NaN rate as 1 and a NaN cutoff as no filter", "gfx audio: SDL takes every play, one at 2,000 Hz and one at 384,000 Hz among them", and the five mutants that drop gfxPlaySoundWith's highest rate, lowest rate, NaN rate, lowest cutoff, and highest and NaN cutoff. The shim clamps both again behind std's (GFX-29) |
| A voice's busy time follows its rate: at rate 2 it is freed in half its sound's time | `nishgfx_audio_play` (`runtime/gfx/nish-gfx.c`), `createGfxAudio` (`runtime/page-gfx-audio.mjs`) | "gfx audio: natively a 2 s sound at rate 2 frees its voice after 1 s, with the same sound at rate 1 still busy", "gfx audio: a page voice at rate 2 is freed in half its 2 s sound's time" and "gfx audio: a page mutant that drops the rate in the page voice's end time fails ..." |
| The master volume is held to 0..1, with NaN as 0, applies to what already plays and to a device opened in the same turn, and mute still silences | `gfxMasterVolume` (`std/gfx/audio.ts`), `gfxPlayAudio` (`std/gfx.ts`), `nishgfx_audio_gain` (`runtime/gfx/nish-gfx.c`), `createGfxAudio` (`runtime/page-gfx-audio.mjs`) | "gfx audio: gfxMasterVolume keeps 0.75, takes -1 and NaN as 0 and holds 5 to 1" and its two mutants, "gfx audio: in SDL's mix, a tone at a master volume of 0, set in the step that opens the device, is silent", "gfx audio: in SDL's mix, a master volume of 0.5 halves a tone at 0.6", "gfx audio: in SDL's mix, a mute silences a tone that already plays", "gfx audio: the page's master volume scales the master gain, and mute still sets it to 0" and "gfx audio: a page mutant that drops the page's master volume fails ...". What a program writes in the table itself is held as well: "gfx audio: a master volume in the page's table that is not finite is held to 0 to 1, a NaN as 0" and its page mutant |
| 24 voices at full volume do not clip: the mixed sum is left alone up to 0.8 and never reaches 1. A device that refuses the limit's callback is closed, not used unlimited | `audio_limit`, `audio_open` (`runtime/gfx/nish-gfx.c`), `createGfxAudio` (`runtime/page-gfx-audio.mjs`) | "gfx audio: in SDL's mix, 24 voices at full volume peak over 0.95 and below 0.99", "gfx audio: in SDL's mix, a tone at 1 is bent to 0.9, not cut off", "gfx audio: in SDL's mix, a tone at 0.75 passes the limit unchanged", "gfx audio: the page's limit is the sum itself up to 0.8, rises above it and stays below 1 at a sum of 4", "gfx audio: in Chromium, 24 voices at full volume peak above 0.95 and below 0.99" and the page mutants that drop the page's limit, its bend and its straight part |
| The page makes one filter, gain and panner a voice, once, and only a source a play, so a game that plays without end grows no audio graph; a close drops them with their context | `createGfxAudio` (`runtime/page-gfx-audio.mjs`) | "gfx audio: 1000 page plays over 24 voices make one filter, gain and panner a voice and nothing else but sources", "gfx audio: a page voice played after a close makes its nodes in the new context", and the page mutants that drop the page voice's nodes made once and the page close's drop of the voices' nodes |
| A page voice played again keeps no setting of the sound before it: its volume, pan and cutoff are its own, a play with no filter leaves the last one, and what the last filter still rings with keeps the last volume | `createGfxAudio` (`runtime/page-gfx-audio.mjs`) | "gfx audio: a second page play on a voice sets its own volume, pan and cutoff, and leaves the filter when it has none", "gfx audio: in Chromium, a filtered sound at 0.01 replaced by silence at 1 leaves nothing above 0.02", and the five page mutants that drop one of these each |
| Natively a play's low-pass costs time in proportion to its sound's length, at most the pool's 1048576 samples, on the turn it starts, and allocates nothing | `nishgfx_audio_play` (`runtime/gfx/nish-gfx.c`) | Read from the code: one pass over the samples with two values of state. "gfx audio: in SDL's mix, a 6,000 Hz tone at 0.4 through a 200 Hz low-pass stays under 0.05" checks the filter, and no check measures its time |
| At most 24 voices play at once; a play with all 24 busy answers `GFX_NO_VOICE` and replaces nothing | `gfxPlaySoundWith` (`std/gfx/audio.ts`) | "gfx audio: gfxPlaySound answers GFX_NO_VOICE with all 24 voices busy" and "gfx audio: a mutant that drops gfxPlaySound's test for a free voice loses \"voices full -1\"" |
| A stop of a voice out of range or already free is refused and counts nothing | `gfxStopSound` (`std/gfx/audio.ts`) | "gfx audio: gfxStopSound refuses voice 24 and voice -1", "gfx audio: gfxStopSound frees a busy voice once and refuses it free" and "gfx audio: a mutant that drops gfxStopSound's test for a busy voice loses \"stop twice true false\"". The range test is backed by the table index's own guard (GFX-29) |
| Natively, a voice stays busy for its sound's length and a stop frees it for the next play | `gfxPlayVoice` (`std/gfx.ts`), `nishgfx_audio_busy` (`runtime/gfx/nish-gfx.c`) | "gfx audio: under the dummy driver, a stop frees voices 3 and 5 for the next plays, a muted play still takes a voice, and stopping all 24 counts 24" and the same check "with no audio device" |
| Natively, a muted play is counted and sends nothing to the device | `gfxPlayVoice` (`std/gfx.ts`), `nishgfx_audio_play` (`runtime/gfx/nish-gfx.c`) | "gfx audio: under the dummy driver, 27 plays and 27 stops reach SDL and only the muted play is silent" |
| With no audio device every play is counted, silent and harmless, and the game runs on | `audio_open`, `nishgfx_audio_play` (`runtime/gfx/nish-gfx.c`) | "gfx audio: the native audio program runs to 0 with no audio device" and "gfx audio: with no audio device, the same 27 plays and 27 stops are counted and all 27 are silent" |
| Natively, a voice whose sound has ended is free again with no stop | `gfxPlayVoice` (`std/gfx.ts`), `nishgfx_audio_busy` (`runtime/gfx/nish-gfx.c`) | "gfx audio: under the dummy driver, a voice whose one-sample sound has ended is free again with no stop" and the same check "with no audio device" |
| A stop asked in the same turn as a play of its voice is counted, natively and on the page | `gfxStopSound` (`std/gfx/audio.ts`), `gfxPlayAudio` (`std/gfx.ts`), `createGfxAudio` (`runtime/page-gfx-audio.mjs`) | "gfx audio: under the dummy driver, 27 plays and 27 stops reach SDL and only the muted play is silent", "gfx audio: a page play and stop of one voice in one turn starts nothing, silences what the voice played, and counts both stops" and "gfx audio: a page mutant that drops the page's count of the stops asked fails ..." |
| A key press, pointer press, pointer release or pad press resumes the page's audio context; one after the context runs makes no second context and asks no resume | `createGfxAudio` (`runtime/page-gfx-audio.mjs`), `startGfx` (`runtime/page-gfx.mjs`) | "gfx audio: on the page, a key press resumes the audio context", the same for a pointer press, a pointer release and a pad button pressed while the loop polls, and "gfx audio: a page mutant that drops a key's unlock leaves a key press resuming nothing", with one such mutant for each of the four; "gfx audio: a page gesture after the context runs makes no new context and asks no resume", which "gfx audio: a page mutant that drops the page's one context fails ..." and "gfx audio: a page mutant that drops the page's resume only of a context that is not running fails ..." each turn false |
| The page makes no `AudioContext` before the first key, pointer or touch, and a play before it is counted and silent | `createGfxAudio` (`runtime/page-gfx-audio.mjs`) | "gfx audio: a page play before the first gesture is counted, silent, and makes no context" and "gfx audio: a page mutant that drops the page's count of silent plays fails \"a page play before the first gesture is counted, silent, and makes no context\"" |
| On the page, a muted play is counted and silent, and mute sets the master gain to 0 | `createGfxAudio` (`runtime/page-gfx-audio.mjs`) | "gfx audio: a page play while muted is counted and silent, and the master gain is 0", "gfx audio: a page mutant that drops the page play's mute test fails ..." and "gfx audio: a page mutant that drops the page's master gain under mute fails ..." |
| A page stop is counted and stops its source; a voice played and stopped in one turn starts nothing and silences what it played | `createGfxAudio` (`runtime/page-gfx-audio.mjs`), `gfxPlayVoice` (`std/gfx.ts`) | "gfx audio: a page stop is counted and stops its source, and unmuting sets the master gain back to a quarter", "gfx audio: a page play and stop of one voice in one turn starts nothing, silences what the voice played, and counts both stops", "gfx audio: a page mutant that drops the page's stop fails ..." and "gfx audio: a page mutant that drops the page's silencing of a voice played and stopped in one turn fails ..." |
| A page voice stays busy until its sound ends and is freed after | `createGfxAudio` (`runtime/page-gfx-audio.mjs`) | "gfx audio: a page voice stays busy until its 1 s sound ends and is freed after" and "gfx audio: a page mutant that drops the page voice's end time fails ..." |
| On the page, a play of sound -1, of a sound past the count or of one past the sound table, or one whose buffer the browser refuses, is counted and silent and starts nothing | `createGfxAudio` (`runtime/page-gfx-audio.mjs`) | "gfx audio: a page play of sound -1, of a sound past the count, or of one past the sound table is counted, silent, and starts nothing", which the three page mutants that drop the page play's test for a negative sound id, its test against the sound count and its test against the sound table's length each turn false; "gfx audio: a page play whose buffer the browser refuses is counted, silent, and starts nothing" and "gfx audio: a page mutant that drops the page play's test for a refused buffer fails ..." |
| The page records every added sound as loaded, so `gfxPlayAudio` sends each sound once | `createGfxAudio` (`runtime/page-gfx-audio.mjs`), `gfxPlayAudio` (`std/gfx.ts`) | "gfx audio: a page play records every added sound as loaded" and "gfx audio: a page mutant that drops the page's record of the sounds loaded fails ..." |
| Closing the page audio stops every sounding source and drops the context, so a later gesture makes a new one | `createGfxAudio` (`runtime/page-gfx-audio.mjs`) | "gfx audio: closing the page audio stops every sounding source, and a later gesture makes a new context", which "gfx audio: a page mutant that drops the page close's stop of every voice fails ..." and "gfx audio: a page mutant that drops the page close's drop of the context fails ..." each turn false |

## The live stream (WP112 S2)

`nish/gfx/stream` plays stereo blocks a game computes while it runs. Natively
they go to one more `SDL_AudioStream` on the voices' device; on the web the
page copies them out of the module's ring and schedules them with WebAudio.
What reaches it from outside the program is the samples and frame counts a game
pushes, the audio device SDL opens or fails to open, the time between two steps,
and the browser's `AudioContext`. Every check below is `gfx stream: …` in
`tests/gfx/checks/stream.js`.

| Bound | Where | Check that fails without it |
| --- | --- | --- |
| A push of fewer than one frame, or of more than its samples hold, is refused, counted and queues nothing, so no read passes the end of the samples | `gfxStreamPush` (`std/gfx/stream.ts`, `std/gfx/stream.wasm32.ts`), `nishgfx_stream_push` (`runtime/gfx/nish-gfx.c`) | "a push of no frames, or fewer, is refused", "a push of more frames than its samples hold is refused", "each refusal is counted and queues nothing", "a mutant that drops the fewest frames loses \"refused 4 still needs 1536\"" and "a shim that drops the count of the samples fails \"past the samples\"" |
| At most 8192 frames are queued, 64 KiB in SDL's queue or in the ring; a push past the room left is refused whole | `gfxStreamPush` (`std/gfx/stream.ts`, `std/gfx/stream.wasm32.ts`) | "a push of more frames than the queue holds is refused", "a push past the queue's room is refused whole" and "a mutant that drops the queue's room loses \"over 0 refused 5\"" |
| No sample that is NaN, infinite or far too loud reaches the device: each is held to -4..4, the sums the limit bends to under 1, and a NaN is 0 | `nishgfx_stream_push` (`runtime/gfx/nish-gfx.c`), `gfxStreamPush` (`std/gfx/stream.wasm32.ts`) | "samples that are no number, infinite or far too loud are taken", "such samples are played as 0, or held to the limit's edge", "a shim that drops the 0 for no number fails \"bad held\"" and "a shim that drops the hold fails \"bad held\"" |
| A stream that runs dry is silence and one count however long it lasts, and the lead grows from 1536 frames by 512 to at most 4736 | `gfxStreamNeeds`, `gfxStreamLead` (`std/gfx/stream.ts`, `std/gfx/stream.wasm32.ts`), `createGfxStream` (`runtime/page-gfx-stream.mjs`) | "one silence is one underrun however long it lasts", "silence 8 is one underrun and a lead of 4736 frames", "a mutant that drops the longest lead loses \"silence 7 dry 7 lead 4736 needs 4736\"" and "a page-gfx-stream.mjs that drops the count of a silence fails \"dry\"" |
| The master volume and mute apply to the stream, from its next push, the first one included; a NaN volume is 0 | `nishgfx_stream_open` (`runtime/gfx/nish-gfx.c`), `createGfxStream` (`runtime/page-gfx-stream.mjs`) | "a mute silences the stream, set before its first push", "a mute lifted while the stream plays is heard in the next block", "a master volume of 0.5 halves the stream, set before its first push", "opened at a gain of nan, a tone at 0.5 peaks at 0 to 0" and "a page-gfx-stream.mjs that drops the volume fails \"levelled\"" |
| With no audio device a push is taken and drained by the clock, so the game runs on and makes the same blocks | `nishgfx_stream_push`, `nishgfx_stream_queued` (`runtime/gfx/nish-gfx.c`) | "with no sound device every line is the same" |
| The page makes no `AudioContext` for a stream before the first gesture, and drops blocks in the time they would have played for | `createGfxStream` (`runtime/page-gfx-stream.mjs`) | "page-gfx-stream.mjs: contextless" and "a page-gfx-stream.mjs that drops the wait for a context fails \"contextless\"" |
| The page reuses its `AudioBuffer`s, so a stream that plays without end does not grow the pool, and writes none that still plays | `createGfxStream` (`runtime/page-gfx-stream.mjs`) | "page-gfx-stream.mjs: pooled", "a page-gfx-stream.mjs that drops the pool fails \"pooled\"" and "in Chromium, a page that drops the wait for a buffer to end does not join its blocks" |
| A block the browser refuses is silence as long as itself, and the frame goes on | `createGfxStream` (`runtime/page-gfx-stream.mjs`) | "page-gfx-stream.mjs: refused" and "a page-gfx-stream.mjs that drops the catch of a refused block fails \"refused\"" |
| A close drops what is queued and stops every block still to play | `gfxStreamClose` (`std/gfx/stream.ts`, `std/gfx/stream.wasm32.ts`), `nishgfx_stream_close` (`runtime/gfx/nish-gfx.c`), `createGfxStream` (`runtime/page-gfx-stream.mjs`) | "a close drops the queue and counts no underrun", "a close empties the queue", `tests/link/gfx_stream`, which loses "closed once", "all taken" or "none held" with a line of the page's close removed, and "a page-gfx-stream.mjs that drops the stop of what a close cut fails \"closed\"" |

A queue SDL cannot grow is cleared and the push refused; no check makes SDL run
out of memory, so that path is read from the code.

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

## HDR targets and depth (gfx-neon-trails S1)

`nish/gfx/pass` gains a fourth format, `GFX_FORMAT_RGBA16F`, and a depth
attachment a target may declare (`gfxTargetDepth`, `gfxTargetScaledDepth`)
with a depth mode a shader declares (`gfxShaderDepth`: `GFX_DEPTH_OFF`,
`GFX_DEPTH_TEST`, `GFX_DEPTH_TEST_WRITE`). The stage adds no new input from
outside: a format, a depth flag and a depth mode are the program's own
integers, written to the tables `App.setup` already fills (a shader's record
grows to 6 integers, a target's to 5 floats) and read by the page from the
same tables. The shim gains `nishgfx_pipeline_desc_depth` and
`nishgfx_offscreen_create_depth`; the page gains a `depth24plus` texture per
deep target and a second pipeline per shader. The probes are
`tests/gfx/passes-hdr.ts` and `tests/gfx/passes-fwidth.ts`, each drawn
natively under lavapipe in CI's `gfx` job and in headless Chromium, and read
back as columns of pixels; the checks are in `tests/gfx/checks/passes.js`.

| Bound | Where | Check that fails without it |
| --- | --- | --- |
| A draw of a shader with a depth mode into a target with no depth attachment, the scene included, is refused: `gfxDraw` answers false, records no draw and marks the frame not ready | `gfxPassDraw` (`std/gfx/pass.ts:1679`) | "gfx: in the browser, gfxDraw refuses a depth-testing shader in a target with no depth, gfxShaderDepth answers -1 for depth mode 3, and only that frame is not drawn", and its "gfx: natively, ..." twin in CI. With the test replaced by `false` the browser probe answered `refused 0` for `refused 1` |
| A depth mode outside the three constants declares no shader: `gfxShaderDepth` answers -1 | `gfxShaderDepth` (`std/gfx/pass.ts:931`) | the same two checks. With the test removed the browser probe answered `unknown 6`, a shader id, for `unknown -1` |
| The page holds the draw refusal too: a frame whose commands draw a depth shader into a target with no depth, or into the scene, is not ready and draws nothing | `passesDrawable`, `passTargetDepth` (`runtime/page-gfx.mjs`) | "gfx: the page refuses a draw of a depth-testing shader into a target with no depth" and "gfx: the page refuses a draw of a depth-testing shader into the scene, which has no depth", against "gfx: a page mutant that drops passesDrawable's refusal of a depth shader in a target with no depth fails 2 depth frames" and "gfx: a page mutant that drops passTargetDepth's read of the target's own depth format fails 1 depth frame" |
| The refusal takes no more than it names: a depth shader draws into a deep target, and a depth-off shader draws into a deep target | `passesDrawable`, `passTargetDepth` (`runtime/page-gfx.mjs`) | "gfx: the page draws a depth-testing shader into a target with depth" and "gfx: the page draws a depth-off shader into a target with depth", against "gfx: a page mutant that drops passTargetDepth's answer for a target with depth fails 1 depth frame" and "gfx: a page mutant that drops passesDrawable's pass for a depth-off shader fails 1 depth frame" |
| A `GFX_FORMAT_RGBA16F` target is `rgba16float` on the page: a value past 1.0 is kept, sampled linearly and summed by additive blending | the target textures and `passFormat` (`runtime/page-gfx.mjs`) | "gfx: in the browser, a value of 8.0 written to an RGBA16F target is read back as 8.0", "gfx: in the browser, an RGBA16F target is sampled linearly: halfway between a texel of 0 and one of 8.0 reads 4.0" and "gfx: in the browser, two additive draws of 3.0 into a cleared RGBA16F target sum to 6.0", against "gfx: a page mutant that drops the rgba16float format of a GFX_FORMAT_RGBA16F target loses columns 0, 1, 2 of tests/gfx/passes-hdr.ts in the browser", "gfx: a page mutant that drops the linear sampler at binding 0 loses column 1 of tests/gfx/passes-hdr.ts in the browser" and "gfx: a page mutant that drops the additive blend state loses column 2 of tests/gfx/passes-hdr.ts in the browser" |
| On the page a shader of `gfxShaderDepth`, or of a descriptor that sets `depth` and no `depthFormat`, compares `less`, and writes depth in `GFX_DEPTH_TEST_WRITE` and not in `GFX_DEPTH_TEST` | the `depthStencil` state of the shader's pipeline (`buildPassShaders`, `runtime/page-gfx.mjs`) | "gfx: in the browser, under a test-and-write shader a nearer fragment keeps its pixel from a farther one drawn after it" and "gfx: in the browser, a test-only shader writes no depth: a farther fragment drawn after it still passes", against "gfx: a page mutant that drops the less compare of a depth shader loses column 3 of tests/gfx/passes-hdr.ts in the browser" and "gfx: a page mutant that drops a test-only shader's depth write being off loses column 4 of tests/gfx/passes-hdr.ts in the browser" |
| On the page a depth-off shader in a deep target compares `always` and writes no depth | the pipelines `buildPassShaders` makes a depth-off shader, one for each depth format a target has (`runtime/page-gfx.mjs`) | "gfx: in the browser, a depth-off shader drawn into a target with depth neither tests nor writes", against "gfx: a page mutant that drops a depth-off shader's always compare loses column 5 of tests/gfx/passes-hdr.ts in the browser" and "gfx: a page mutant that drops a depth-off shader's depth write being off loses column 5 of tests/gfx/passes-hdr.ts in the browser" |
| On the page a `GFX_LOAD_CLEAR` pass clears depth to 1.0 where `gfxPassDepth` gave it no other value | the pass's `depthStencilAttachment` (`runtime/page-gfx.mjs`) | "gfx: in the browser, GFX_LOAD_CLEAR clears depth to 1.0: a fragment farther than the last frame's still passes", against "gfx: a page mutant that drops the depth clear of a GFX_LOAD_CLEAR pass loses column 6 of tests/gfx/passes-hdr.ts in the browser" and "gfx: a page mutant that drops the depth clear value of 1 loses column 6 of tests/gfx/passes-hdr.ts in the browser" |
| On the page a `GFX_LOAD_KEEP` pass into a target with depth loads the depth the earlier passes of the frame wrote | the pass's `depthStencilAttachment` (`runtime/page-gfx.mjs`) | "gfx: in the browser, GFX_LOAD_KEEP keeps a target's depth: a farther fragment drawn by a second pass loses to the first pass's nearer one", against "gfx: a page mutant that drops the depth kept by a GFX_LOAD_KEEP pass loses column 7 of tests/gfx/passes-hdr.ts in the browser" |

The page checks and their four mutants run `passesDrawable` on tables the
check builds; "gfx: passesDrawable from an unedited copy of page-gfx.mjs, in
a process of its own, answers every depth frame as the page does" holds the
mutant harness to the real file. Each browser mutant is the page with one
state edited, served to the same probe.

The native side of each row is evidenced only by CI's `gfx` job, which runs
the "gfx: natively, ..." twin of every column check on lavapipe, and by no
mutant: the lane is skipped in a container without SDL3 and wgpu-native, and
no check edits the shim. That, and the paths below that no check reaches,
are GFX-30.

## Storage writes, a wide uniform and a pixel-ratio cap (gfx-neon-trails S2)

`nish/gfx/pass` gains `gfxStorageWrite`, a write of the program's own floats
into a `gfxStorage` buffer at a byte offset; the per-draw uniform block grows
from 16 floats to 32 (`GFX_PASS_UNIFORM_FLOATS`, 128 bytes); and `App` gains
`maxPixelRatio`, with a `maxPixelRatio` option on `startGfx` and a per-demo
`maxPixelRatio` in the gallery's list. The stage adds no new input from
outside: a storage id, an offset, a count and the floats are the program's
own, staged in `GFX_PASS_WRITES` (`GFX_MAX_WRITE_FLOATS`, 65536 floats a
frame) and recorded as a `GFX_OP_WRITE` command the replays read back; the
cap is the program's number or the page author's. The shim gains
`nishgfx_queue_write_f32_first` and `nishgfx_device_created`, the count
behind `App.buffersCreated` and `App.texturesCreated`. The probes are
`tests/gfx/passes-write.ts` (drawn in headless Chromium, and natively under
lavapipe in CI's `gfx` job through `tests/gfx/passes-write-native.ts`) and
`tests/gfx/start-ratio.mjs`; the checks are in `tests/gfx/checks/write.js`
and `tests/gfx-demos/check.mjs`.

| Bound | Where | Check that fails without it |
| --- | --- | --- |
| A write names a storage `gfxStorage` declared: another id is refused, `gfxStorageWrite` answers false, records nothing and marks the frame not ready | `gfxStorageWrite` (`std/gfx/pass.ts:1802`) | "gfx: in the browser, gfxStorageWrite of a storage id past the last, below 0, or that gfxStorage never declared is refused". With the test narrowed to the table's range the check failed |
| A write's byte offset is 0 or more and a multiple of 4, and its count is 1 or more and no more than the array holds | `gfxStorageWrite` (`std/gfx/pass.ts:1805`) | "gfx: in the browser, gfxStorageWrite at a byte offset that is not a multiple of 4 is refused", "gfx: in the browser, gfxStorageWrite at a negative byte offset is refused", "gfx: in the browser, gfxStorageWrite of 0 floats or fewer is refused" and "gfx: in the browser, gfxStorageWrite of more floats than its array holds is refused". With the test replaced by `false` all four failed |
| A write ends at or before the storage's last byte | `gfxStorageWrite` (`std/gfx/pass.ts:1808`) | "gfx: in the browser, gfxStorageWrite whose floats end past the storage's last byte is refused", beside "gfx: in the browser, gfxStorageWrite whose floats end exactly at the storage's last byte is taken". With the test replaced by `false` the first failed |
| A write is recorded before the frame's first dispatch or pass: a later one is refused | `gfxStorageWrite` (`std/gfx/pass.ts:1799`) | "gfx: in the browser, gfxStorageWrite after the frame's first dispatch is refused" and "gfx: in the browser, gfxStorageWrite after the frame's first pass is refused". With the test replaced by `false` both failed |
| A frame stages at most `GFX_MAX_WRITE_FLOATS` floats: the write that would pass it is refused | `gfxStorageWrite` (`std/gfx/pass.ts:1812`, `:1816`, `:1839`), three tests: the staged total, the room after the first staged float, and the copy loop's own index | "gfx: in the browser, gfxStorageWrite of one float more than GFX_MAX_WRITE_FLOATS in one frame is refused", beside "gfx: in the browser, gfxStorageWrite takes GFX_MAX_WRITE_FLOATS floats staged in one frame". Any one of the three refuses it: with only the staged-total test dropped the check still passed, and with all three dropped (the loop's refusal made a `break`) it failed, so no single test of the three is evidenced alone (GFX-31) |
| The page checks a WRITE record again before any of the frame is drawn: a storage the device made, an offset of 0 or more that is a multiple of 4, a whole count of 1 or more, a whole first staged float of 0 or more, floats inside the staging buffer and bytes inside the storage; a record of an op it does not know is refused | `passesDrawable` (`runtime/page-gfx.mjs`) | the ten "gfx: a page mutant that drops ... of a storage write fails the frame ..." checks (the made-storage bound, the 4-byte alignment, the offset's lower bound, the storage's byte range, the least float count, the whole-number float count, the first staged float's lower bound, the whole-number first staged float, the staging buffer's bound, the refusal of an unknown op), each against the "gfx: passesDrawable refuses ..." frame it names |
| The page's refusal takes no more than it names | `passesDrawable` (`runtime/page-gfx.mjs`) | "gfx: passesDrawable takes a write of 4 floats at byte 16 of a 64-byte storage", "gfx: passesDrawable takes a write ending at the storage's last byte" and "gfx: passesDrawable takes a write of the staging buffer's last float" |
| A write lands only in its range, read from where the frame staged it, and a compute shader that writes the same storage runs after it | `replayWrites` (`runtime/page-gfx.mjs`) | "gfx: in the browser, a write of all 16 floats lands a quarter red in columns 0 to 3, which no later write or dispatch touches", "gfx: in the browser, a second write of 4 floats at byte 16 lands only in columns 4 to 7, read from where the frame staged them and not from the staging buffer's start" and "gfx: in the browser, a compute shader adds a half to floats 8 to 11 of the storage the CPU wrote this frame, after the writes: three quarters red, the same every frame", against "gfx: a page mutant that drops a storage write's byte offset loses the whole, partial columns of tests/gfx/passes-write.ts in the browser", "gfx: a page mutant that drops a storage write's first staged float loses the partial columns of tests/gfx/passes-write.ts in the browser" and "gfx: a page mutant that drops the replay of the frame's storage writes loses the whole, partial, stepped columns of tests/gfx/passes-write.ts in the browser" |
| `gfxUniform` takes an index of 0 to 31, and floats 16 to 31 reach the draw's shader | `gfxUniform` (`std/gfx/pass.ts:1576`), the uniform binding's size (`runtime/page-gfx.mjs`) | "gfx: in the browser, gfxUniform at index 32 and at index -1 is refused" and "gfx: in the browser, gfxUniform at index 31 is taken"; "gfx: in the browser, uniform float 31 reaches the draw's shader as the green of columns 12 and 13" and "gfx: in the browser, uniform float 16 reaches the draw's shader as the green of columns 14 and 15", against "gfx: a page mutant that drops the second 64 bytes of a draw's uniform binding loses the wide columns of tests/gfx/passes-write.ts in the browser" |
| The page backs the canvas at no more than the cap, at its first size and after each resize; a cap of 0, one that is not a finite number, and one above the device pixel ratio change nothing; `startGfx`'s option wins over `App.maxPixelRatio` | `pixelRatio`, `canvasDeviceSize`, `observedDeviceSize`, `followResize`, `startGfx` (`runtime/page-gfx.mjs`) | the seven "gfx: startGfx sizes the canvas and the game's window alike at start and after a resize: ..." checks, against the seven "gfx: a page mutant that drops ... sizes the canvas wrong in the ... of tests/gfx/start-ratio.mjs" checks (the cap on the canvas's first size, the cap on a resize, the cap handed to the resize observer, startGfx's maxPixelRatio option, App.maxPixelRatio, the cap's reach only below the device pixel ratio, whose mutant sizes the above case and the infinite option of the bad case wrong, the capped resize's use of the CSS box over the browser's device-pixel box) |
| A resize makes no GPU buffer or texture on the page beyond the ones the first size made | `followResize` (`runtime/page-gfx.mjs`), counted by the fake device of `tests/gfx/start-ratio.mjs` | "gfx: a page mutant that makes a buffer on every resize report fails the steady creation count of tests/gfx/start-ratio.mjs" |
| A gallery card with `data-max-pixel-ratio` backs its demo's canvas at that ratio and hands the demo the capped size | `backing`, `run` (`examples/gfx/demos/web/gallery.mjs`), `capAttribute` (`examples/gfx/demos/gallery-list.mjs`) | "gfx-demos: a card with data-max-pixel-ratio backs its demo's canvas at that ratio of its CSS box" and "gfx-demos: a card with data-max-pixel-ratio hands its module's pageSize the capped size", against the three "gfx-demos: the gallery without ... fails the cap's check" mutants; "gfx-demos: a demo row's maxPixelRatio becomes its card's data-max-pixel-ratio, and a row without one gets none" |

The probe's scene hook adds the arena bytes it holds at its end over its
start to a total, and "gfx: in the browser, storage writes and 32 uniform
floats draw 5 frames or more with only the two refused frames not ready, and
the scene hook's writes hold no arena bytes at its end over its start, summed
over every frame" reads it as 0. That check does not evidence that
`gfxStorageWrite` allocates nothing: two runs by hand that put an allocation
back into it (an `f64[]` literal, then a `new Float32Array(count)`) left it
and every other check passing, because the compiler releases a function's
own arena bytes when it returns (the mutant's IR brackets the body with
`nish_arena_mark` and `nish_arena_release`). The IR of the function as
shipped calls neither an allocator nor the arena, but no `.ll` pin or check
fails when a call comes back, so the property is read from the code only and
is listed under GFX-31.

The page frame checks and their ten mutants run `passesDrawable` on tables
the check builds; "gfx: passesDrawable from an unedited copy of
page-gfx.mjs, in a process of its own, answers every write frame as the page
does" holds the mutant harness to the real file. Each browser mutant is the
page with one line edited, served to the same probe. The recorder's rows
were each run once by hand with the test named replaced, against the browser
probe; no mutant in the check file edits `std/gfx/pass.ts`.

WebGPU applies a `queue.writeBuffer` before the commands of a later submit,
so where the page calls `replayWrites` among the frame's passes orders
nothing: a write lands before the frame's dispatches because the recorder
refuses one recorded after them, and the page does not check that order
again.

The native side of each row (`gfxWriteDrawable`, `GfxPassStorage.write`,
`nishgfx_queue_write_f32_first`, the 128-byte block and
`nishgfx_device_created`) is evidenced only by CI's `gfx` job, which runs the
"gfx: natively, ..." twin of every column check on lavapipe and "gfx:
natively, App.buffersCreated and App.texturesCreated count the device's
buffers and textures, and 600 frames of storage writes make no more of
either than 4 frames do", and by no mutant. That, and the tests below that no
check fails without, are GFX-31.

## The neon trails demo (gfx-neon-trails S4)

`examples/gfx/demos/trails.ts` is a program on `nish/gfx`, its action map
and audio, and on S1's float and depth targets and S2's storage writes, wide
uniform and pixel-ratio cap. It adds no new attack surface: no shim or page
code. Its bloom is `nish/gfx/bloom`'s, whose bounds are in
[Bloom in two calls](#bloom-in-two-calls-wp113-s6), its curve and sRGB
encode are `nish/gfx/wgsl`'s, and the rest of its WGSL is its own
(`trails-draw.ts`). The only input it reads is the harness's flags, its own `--bot`, `--drive`, `--steps`,
`--grid`, `--pixels`, `--held`, `--grey`, `--time` and `--resize`, and the
window's keys and pad, read through the action map, and its touches, read
as taps on two halves of the window beside the map. Its bounds are
below. Each row's check but the last runs on the native build under
lavapipe; the browser draws the same frame within a count of pixels ("gfx:
in the browser, examples/gfx/demos/web/trails.ts's 320x180 frame of 2 held
seconds is the native frame: at most 128 pixels more than 8 apart, and at
most 8 more than 128").

| Bound | Where | Check that fails without it |
| --- | --- | --- |
| A frame is 15 draws into 6 targets with 8 shaders and 2 storage buffers, inside `nish/gfx/pass`'s 512 draws, 8 targets and 32 shaders: 5 scene draws, 5 down the bloom chain, 4 up it and the final pass | `trailsDrawSetup`, `trailsScene` (`examples/gfx/demos/trails-draw.ts`), and `gfxBloomSetup`, `gfxBloom` (`std/gfx/bloom.ts`) for the bloom's 5 targets, 2 shaders and 9 draws | "gfx: a trails.ts frame is 15 draws into 6 targets with 8 shaders and 2 storage buffers", against "gfx: a trails.ts that draws its sky twice reports 16 draws" and "gfx: a trails.ts that declares a storage in each frame reports more than its 2 storages" |
| An appended trail segment is one `gfxStorageWrite` of its own row, 8 floats at a byte offset that is a multiple of 32 inside the trail buffer, not a rewrite of the buffer | `writeSegment` (`examples/gfx/demos/trails-draw.ts`) | "gfx: trails.ts sends each appended trail segment as one write of its own row: 8 floats, at a multiple of 32 bytes inside the trail buffer", against "gfx: a trails.ts that rewrites the whole trail buffer for each segment reports a write of more than 8 floats" |
| A runner's trail is a ring of 96 rows: a segment past the 96th is written over the runner's oldest row, so a long round's writes stay in the runner's own rows | `writeSegment` (`examples/gfx/demos/trails-draw.ts`) | "gfx: trails.ts's frame of 20 held seconds, each trail past its ring's 96 segments and wrapped onto its oldest rows, matches tests/gfx/grids/trails-ring.txt, its last write runner 3's slot 47", against "gfx: a trails.ts whose trail rows do not wrap their ring misses tests/gfx/grids/trails-ring.txt" |
| The trails are drawn with `GFX_DEPTH_TEST`, tested against the scene's depth and not written to it, so a block in front of a trail hides it | the trail shader's depth state in `trailsDrawSetup` (`examples/gfx/demos/trails-draw.ts`) | the same ring golden, against "gfx: a trails.ts whose trails are drawn by GFX_DEPTH_OFF for GFX_DEPTH_TEST, through the blocks in front of them, misses tests/gfx/grids/trails-ring.txt" |
| The first bloom level keeps only what is brighter than the threshold of 1.0, and the scene is fogged with distance | the threshold `trailsScene` passes to `gfxBloom`, and the scene shader (`examples/gfx/demos/trails-draw.ts`); `gfxBloom` and its `DOWN` shader (`std/gfx/bloom.ts`) | "gfx: trails.ts's frame of 2 held seconds at 320x180, its scene fogged and its bloom thresholded, matches tests/gfx/grids/trails.txt as a 64x36 grid", against "gfx: a trails.ts whose bloom keeps every colour, with a threshold of 0, misses tests/gfx/grids/trails.txt" and "gfx: a trails.ts with no fog misses tests/gfx/grids/trails.txt" |
| The final pass tone maps with ACES and encodes sRGB once: in the shader when the scene's target does not encode, by the target when it does | the final shader in `trailsDrawSetup` (`examples/gfx/demos/trails-draw.ts`), with `gfxToneAces` and `gfxToSrgb` (`std/gfx/wgsl.ts`) | "gfx: trails.ts's final pass shows a 0.18 linear grey scene as 141 in every pixel, within 3: ACES and one sRGB encode", against "gfx: a trails.ts whose final pass encodes sRGB when the target also does, and not when it does not, shows the grey scene more than 3 from 141" |
| Losing the window's focus, or any of pads 0 to 3 being unplugged, pauses play: no step moves the game until play resumes | `trailsRunTick` (`examples/gfx/demos/trails-run.ts`) | "gfx: trails.ts losing the focus at step 40 pauses, skips the last 80 of 120 steps and leaves the game at its 40 steps and a score of 6", against "gfx: a trails.ts whose paused step does not return runs the game past step 40 with the focus lost"; and "gfx: trails.ts driven by pad 0's left stick turns the runner through the action map, and the pad unplugged at step 90 pauses the last 30 steps at a score of 15" |
| The gallery backs the trails card's canvas at a pixel ratio of at most 1.5: the built page carries the cap on that card and on no other | the trails row's `maxPixelRatio` (`examples/gfx/demos/gallery-list.mjs`) | "gfx-demos: index.html caps the trails card at a pixel ratio of 1.5, and no other card", against "gfx-demos: an index.html whose trails card has no data-max-pixel-ratio fails the cap's reading" |

What no check fails without is GFX-32. Seven things are read from the code
or checked with no mutant. (1) "gfx: trails.ts creates no GPU buffer or
texture after its setup: 30 frames have made what 2 had" passes, but no
mutant fails it: the runner makes GPU objects only from what `setup`
declared, so a demo that declares more in a frame changes the declared
count (the storage mutant above) and not `created`. The property is the
runner's, S2's, not one this demo's code can break. (2) "gfx: one resize of
trails.ts remakes 7 textures past the runner's own, its scene target's
colour and depth and its five bloom targets, and no buffer" counts what an
offscreen resize makes again, taking away what
`tests/gfx/trails-resize-base.ts` makes; no mutant fails it, and it reads
no pixel drawn after the resize. (3) The draw keeps its matrices and rows
in arrays made when the module loads, but a step still makes its action map
and two tap regions, and a frame its sprite batch, camera and font sprite:
no `.ll` or check bounds what a frame allocates. (4) A frame sends at most 32 trail
segments (`WRITES_MOST`, `trails-draw.ts`), far under S2's 65536 floats a
frame; the ring check's catch-up reaches the cap, but no mutant removes it
and no check fails without it. (5) `--steps` refuses a value that is not a
whole number from 1 to 36000, and `--drive` one that is not `keys`, `pad`,
`touch` or `focus`, each with exit 2; no check passes a bad value. (6) The
page's own `app.maxPixelRatio` of 1.5 (`examples/gfx/demos/web/trails.ts`)
is read by no check: the gallery's cap is the card's attribute. (7) The
browser compare allows a count of differing pixels, so a difference at a
few edges passes it; the recorded run had 53 pixels more than 8 apart and 2
more than 128.

## nish/ui/app (WP92 S4)

`std/ui/app.ts` runs a `nish/ui/node` tree on the game loop. It adds no new
reader of the network, the terminal or another process: the events it hands to
the program are the ones `gfxReadInput` already holds, which the
[game input](#game-input-wp101-s2) section bounds. It calls one
host function, through `gfxPresentPixels`: with no `painter` set, each frame
lends the runner the picture that `nish/ui/paint` and `nish/ui/paint-cpu` drew.
The picture holds only what the program put in its tree, and `gfxPresentPixels`
refuses a size its buffer does not fill. What it can get wrong is a frame: one that is never drawn, so a
window stays stale, or one asked for with no change, so an idle window spends
the processor. The checks below are in `tests/gfx/checks/ui.js`, over
`examples/ui/todos.ts`, `examples/ui/hud.ts` and `examples/ui/controls.ts`, or in the three programs
`tests/cases/ui_app_frame`, `tests/cases/ui_app_events` and
`tests/cases/ui_app_present`.

| Bound | Where | Check that fails without it |
| --- | --- | --- |
| The first change after a frame asks the loop for one, and what was marked before the `UiApp` was made gets its frame too | the constructor (`std/ui/app.ts`) | "gfx: nish/ui/app: a mark made while a frame is being drawn is drawn by the next one", against "gfx: nish/ui/app: a mutant where the runner never sets the tree's hook fails its check"; and "what was marked before the app was made gets its frame" (`tests/cases/ui_app_frame`) |
| A change `painter` makes is drawn by the next frame and not lost | `UiApp.draw` puts the hook back before it calls `painter` | the same check, against "gfx: nish/ui/app: a mutant where the runner puts the hook back only after the painter fails its check" |
| An event's change is laid out and painted in the frame that takes the event, which asks for no second one | `UiApp.draw` | "gfx: nish/ui/app: an event whose handler sets a signal is drawn by the frame that takes the event" and "gfx: nish/ui/app: an event's mark is drawn by the frame that takes it, and asks for no other", against "gfx: nish/ui/app: a mutant where the runner hands no event over fails its check", "gfx: nish/ui/app: a mutant where the painter runs before the tree's frame fails its check", "gfx: nish/ui/app: a mutant where the tree's frame runs before the events are taken fails its check" and "gfx: nish/ui/app: a mutant where an event's mark asks for a frame of its own fails its check" |
| A release that a full event ring refused reaches a waiting app, which would otherwise sleep with the key still down | `UiApp.draw` asks for one more frame when the ring it is about to read has no room for another event. Natively `gfxReadInput` puts the release back in the ring; in a page `runtime/page-gfx.mjs` keeps it, and sends it before the next frame | natively "it asks for the frame that has it" (`tests/cases/ui_app_events`); in a page "gfx: in a page, nish/ui/app asks for the frame that takes a release a full event ring refused", against "gfx: in a page, a mutant of nish/ui/app that asks for no frame when the ring is full never takes the release" |
| An app that waits for events spends nothing while nothing changes: at most 100 ms of CPU over 10 idle seconds, the bound `bench/gfx-idle` pins | `examples/ui/todos.ts` on `GFX_RUN_WAIT_EVENTS` | "gfx: examples/ui/todos.ts: a waiting nish/ui app spends at most 100 ms of CPU over 10 idle seconds" and "gfx: nish/ui/app: a turn in which nothing changed waits and draws nothing", against "gfx: examples/ui/todos.ts: a mutant that does not wait for events fails the idle check" and "gfx: nish/ui/app: a mutant where the todo list does not wait for events fails its check" |
| A game under a tree keeps its rate, and the tree is drawn over it in the same frame | `examples/ui/hud.ts` | "gfx: examples/ui/hud.ts draws a frame every turn, whether or not the HUD changed" and "gfx: examples/ui/hud.ts draws its bar over the game's own sprite, in the same frame", against "gfx: nish/ui/app: a mutant where the HUD's game waits for events fails its check" and "gfx: nish/ui/app: a mutant where the HUD is drawn before the game fails its check" |
| A `draw` called from `painter` or `onEvent` answers `false` and draws nothing, so a hook cannot recurse until the stack ends | the `drawing` test in `UiApp.draw` | "an event cannot draw the frame it is in" (`tests/cases/ui_app_events`) and "a painter cannot draw the frame it is in" (`tests/cases/ui_app_frame`) |
| The picture is no larger than the window, which the runner would refuse and so leave blank, whatever viewport and scale the program set | `sidePixels` (`std/ui/app.ts`) | "a viewport larger than the window is cut to it" and "a viewport is presented in device pixels" (`tests/cases/ui_app_present`) |
| A window of more pixels than `GFX_FRAMEBUFFER_MAX_LENT`, which the runner would refuse and so leave blank, gets a smaller picture of the same shape, as long as neither side is past what the runner takes | `shrinkFor` (`std/ui/app.ts`) | "gfx: in a page, nish/ui/app with no painter lends a picture as large as the canvas, or as large as the page takes", against "gfx: in a page, a mutant of nish/ui/app that makes no picture smaller lends nothing to a canvas past what the page takes". That mutant's check also fails with std's own test of `GFX_FRAMEBUFFER_MAX_LENT` taken out of `gfxPresentPixels`, seen once by hand. No check reaches the hosts' own bounds: GFX-28 |
| A window whose size changes back and forth keeps no new buffer for the picture, and one dragged larger a pixel at a time keeps a few and not one for each step | `Framebuffer.hold` (`std/term-pixels.ts`) | "a window that goes back and forth between two sizes takes no memory for a picture" and "and one dragged larger takes some a few times and not at each step" (`tests/cases/ui_app_present`) |
| The picture is given to the runner in each frame, one in which nothing changed included, because the runner starts each frame empty | `UiApp.present` | "a frame that changed nothing presents the same picture" (`tests/cases/ui_app_present`) |

What no mutant in the check file fails is GFX-33. (1) Five things are held by
the three programs above and by no mutant. The `drawing` test is held by
`ui_app_frame` and `ui_app_events`, the constructor's look at what is marked
already by `ui_app_frame` alone, and the picture's size, its presenting in
each frame and the reuse of its buffer by `ui_app_present`. Each
program named failed when its line was removed once by hand. (2) The two latency checks, "gfx: examples/ui/todos.ts: a key
press reaches its presented frame within 100 ms" and "gfx:
examples/ui/todos.ts: a mark the painter makes reaches its presented frame
within 100 ms", have no mutant of their own: the offscreen mutants remove the
same behaviour. (3) In Chromium, "gfx: in Chromium, examples/ui/todos.ts draws
its first frame, the picked row grey" and "gfx: in Chromium,
examples/ui/hud.ts keeps drawing, its bar over the game" have none either. That
the page draws no other frame while idle is checked in the page driver, with no
browser, and only for `todos.ts`; the mutants that do not wait and that drop a
refused release run there too.
(4) A change that a program makes in its `step` or `update` hook, or in `draw`
before it calls `UiApp.draw`, is in that frame and still asks for another, which
redoes nothing: one frame too many in a waiting app, and no check counts it.
(5) The idle check also needs the loop to have waited and to have drawn 3 to 8
frames, and the mutant that does not wait already fails those. So no mutant
shows the 100 ms of CPU failing by itself.

A frame that takes events keeps about 1 KB of memory until the program ends,
which is GFX-34. `UiApp.draw` keeps none in a frame with no events: "a frame with
no events keeps no memory" (`tests/cases/ui_app_events`) failed before it tested
the ring. That is the runner alone. A program's own painter can keep memory too:
a new `Camera2D` given to a new `SpriteBatch` in each frame keeps the camera's 48
bytes, with or without a tree, while a new `SpriteBatch` on a camera that is
already there keeps none (1000 of each, measured with `Arena.mark`). Both
examples reuse one camera and one batch; no check holds that.

## nish/ui/events, nish/ui/focus and nish/ui/controls (WP92 S9)

These three route the events of the same ring to the nodes of a tree. They read
nothing themselves and call no host function: `UiApp.draw` gives them each
record `gfxReadInput` already holds. A record can hold any position, key code or
order of events, because the window system, and in a page any script on it,
decides them. What a record can get wrong is which handler runs. Every handler
is the program's own, and none of them runs with a bound of its own: a handler
that blocks holds the frame. The checks are in the five programs
`tests/cases/ui_input_app`, `tests/cases/ui_input_pointer`,
`tests/cases/ui_input_focus`, `tests/cases/ui_input_owners` and
`tests/cases/ui_input_controls`, and in
`tests/gfx/checks/ui.js` over `examples/ui/controls.ts`.

| Bound | Where | Check that fails without it |
| --- | --- | --- |
| A press belongs to one node until the button is up, and a click needs both ends on it, so dragging off a button and letting go does not press it | `Input.press`, `Input.release` (`std/ui/events.ts`) | "a node keeps the pointer until the button is up" and "one that comes back clicks" (`ui_input_pointer`) |
| A window that loses the focus with a button down ends the press with no click, so a release that never comes leaves nothing held. A platform that sends the release first, in the same frame as the lost focus, clicks nothing either. A cancelled press with no lost focus looks like a release, and does click | `Input.leave`, and `isCut` in `UiApp.route` (`std/ui/app.ts`) | "one that loses it ends the press and the hover" (`ui_input_pointer`) and "a window that loses the focus with a button down clicks nothing" (`ui_input_app`) |
| A node that is not drawn, or that opts out, is not found under the pointer: a press goes to what the user sees. One that already holds the pointer keeps the moves and the release of that press | `Input.hit` | "a node with an opacity of 0 is not found" and "pointerEvents(false) lets the pointer through" (`ui_input_pointer`) |
| A position is in device pixels and is divided by the tree's scale once, so at a ratio of 2 a click lands on the box under the pointer | `Input` | "at a ratio of 2 a box is twice as far" (`ui_input_pointer`) |
| Finding the node of an event and calling its handler keep no memory. The frame that takes the event does, about 1 KB of it, which is GFX-34 | `Input.take` | "10,000 events allocate nothing" (`ui_input_pointer`) |
| Only a node that is drawn, is in this tree, and has a click or key handler or a `tabIndex` can have the keyboard | `Focus.focus` (`std/ui/focus.ts`) | "one that is not drawn is refused", "so is one with nothing to press" and "and one of another tree" (`ui_input_focus`) |
| A key does nothing to a node that has stopped being drawn since it got the keyboard | `Input.key` | "a node that is not drawn gets no key and no click" (`ui_input_focus`) |
| A key that is held down clicks once, however often the window system repeats it | `Input.key` | "a held Enter clicks once" (`ui_input_focus`) |
| The user can see where the keyboard is: the ring is drawn in the frame that moved the focus | `Focus.place`, `UiApp.draw` | "it follows the node in the same frame" (`ui_input_focus`), "the ring is where that frame put the node" (`ui_input_app`), and "gfx: in a page, a mutant of nish/ui/app that hides the ring draws none" |
| An event reaches the nodes at all, in the frame that takes it | `UiApp.draw` | "gfx: in a page, a mutant of nish/ui/app that brings no event to the nodes leaves every control as it was" |

An image control copies the program's own bytes and reads none past their end: a
pixel that is missing is clear. It decodes no file format.

## nish/ui/scroll and nish/ui/virtual-list (WP92 S12)

These two answer the wheel, the fingers and the keys that the section above routes, and
call no host function. A record can hold any distance, NaN included, and the program
can write any number to a view's signals and to a list's count. What those numbers
decide is an offset, which row nodes there are, and how much memory a list
keeps, so each is held to a range before it is used. The checks are in
`tests/cases/ui_scroll_view`, `tests/cases/ui_scroll_touch`,
`tests/cases/ui_scroll_list` and `tests/cases/ui_scroll_measured`.

| Bound | Where | Check that fails without it |
| --- | --- | --- |
| An offset is between 0 and the end of the child, NaN is 0, and a signal written out of range is put right by the next frame in which the view has room | `Axis.near`, `settle` (`std/ui/scroll.ts`) | "one that is no number becomes the start" and "one past the end becomes the end" (`ui_scroll_view`) |
| A wheel of NaN moves nothing, and a finger at NaN leaves the view in range | `Axis.canGo`, `Axis.near` | "a wheel that is no number does nothing" (`ui_scroll_view`) and "one that is nowhere leaves the view in range" (`ui_scroll_touch`) |
| A finger is taken to go at most 8 pixels a millisecond | `capped` (`std/ui/events.ts`) | "a finger is never faster than a finger" (`ui_scroll_touch`) |
| A finger that lifts at NaN leaves no glide | `Axis.canGo` (`std/ui/scroll.ts`) | "and one that lifts nowhere leaves no glide" (`ui_scroll_touch`) |
| A glide lasts a time that its first speed decides, and the loop sleeps again after it | `glide` (`std/ui/scroll.ts`) | "0.5 pixels a millisecond: 333 ms, 58 pixels" (`ui_scroll_touch`) |
| A tap clicks, and a finger that scrolls does not click what it landed on | `Input.pull` (`std/ui/events.ts`) | "and then it does not click" (`ui_scroll_touch`) |
| On a native window, a finger that lands, moves and lifts within one frame does not click where it lifted. On a page it still does: only its last place is known there | `UiApp.touches` (`std/ui/app.ts`) | "a flick within a frame clicks nothing" (`ui_scroll_touch`) |
| What a view cuts off is not found under the pointer | `Input.hit` | "and not where the view cuts it off" (`ui_scroll_view`) |
| A list has at most 4,096 rows, whatever the size of the view, the height of a row or the count | `VirtualList.need` (`std/ui/virtual-list.ts`) | "no view has more than 4096 rows" (`ui_scroll_list`) |
| A measured row counts as at least 1 high. Otherwise items with no height would let the list go through all of them in one frame | `VirtualList.measure` | "rows with no height count as 1 high" (`ui_scroll_measured`) |
| A count below 0 gives no row an item | `VirtualList.place` | "fewer than none are none" (`ui_scroll_list`) |
| A count above what a list can number is held to it: 1,073,741,824 items of one height, 16,777,216 measured ones | `VirtualList.items` | "and end where the rows still have a number" (`ui_scroll_list`), "the most items there can be" (`ui_scroll_measured`) |
| A row that is given another item loses its press, its pointer, the focus and the glide of a view in it, so neither a click nor a key meant for one item reaches another | `Input.drop` | "a press whose row went to another item is no click" and "and the view has it once the row has another item" (`ui_scroll_list`), "until the row has another item" (`ui_scroll_touch`) |
| Scrolling keeps no memory: from one end of a million items to the other, and in a measured list once the heights there are known | `VirtualList.point`, `Heights.put` | "which took nothing from the arena" (`ui_scroll_list`) and "a step takes nothing from the arena" (`ui_scroll_measured`) |

A measured list keeps 8 bytes for each item up to the furthest one that was in view,
rounded up to a power of two, so a jump to the end of 16,777,216 items takes
128 MB. A program that takes the count from outside should hold it lower itself. What
`buildRow` and its bindings do with `row.index` is the program's own, and an index
into its data needs the test for -1 and for the length there.

## nish/ui/text-input, typed text and the clipboard (WP92 S13)

A field takes text from three places outside the program: the keyboard, an input
method, and the clipboard, which another program or another page filled. On a page
it takes them from a hidden text box, so the browser, an extension and a password
manager can write there too. What they send decides the bytes of a text of the
program, where the cursor is, and how much memory undo keeps.

The host writes each text into a ring in `std/gfx/text.ts`, and one function of the
field, `cleanText`, reads every one of them. The checks named here are in
`tests/cases/ui_text_input_edit`, `tests/cases/ui_text_input_outside`,
`tests/cases/ui_text_input_memory` and `tests/gfx/checks/text.js`. A check of the
last starts with `gfx text:`, and a page guard that has a mutant is named `without
<guard>, the case "<case>" fails`. GFX-36 lists the guards that have none.

| Bound | Where | Check that fails without it |
| --- | --- | --- |
| A paste is at most 65,536 bytes. A longer one is refused whole and the field stays as it was | `gfxPushText` (`std/gfx/text.ts`), `paste` (`runtime/page-gfx-text.mjs`), `nishgfx_clipboard_get` | "a paste of 64 KiB is taken" and "and one of a byte more is not" (`ui_text_input_outside`), "without the cap on a pasted text", and the check of the native window |
| A copy or a cut is at most 65,536 bytes. Past that the clipboard stays as it was and a cut removes nothing | `TextInput.copy` (`std/ui/text-input.ts`), `gfxSetClipboard` | "a byte more cannot" and "and is not cut then" for a field, "but not one of a byte more" and "which the host is not told of" for `gfxSetClipboard` (`ui_text_input_outside`) |
| Bytes that are not UTF-8 become U+FFFD: half of a surrogate pair, a character spelled in more bytes than it needs, one past U+10FFFF, one that is cut off and a stray byte | `cleanText` (`std/ui/text-input.ts`) | "half of a surrogate pair is no character" and the checks after it, up to "or a byte that starts none" (`ui_text_input_outside`) |
| NUL and the control characters are left out, C1 and DEL included. A tab stays | `cleanText` | "NUL and control characters are left out", "and the ones of two bytes" and "a tab stays" (`ui_text_input_outside`) |
| A line break in a field of one line is a space, so a paste cannot add a line there or press Enter. A field of several lines keeps it, as one LF | `cleanText` | "a line break in a field of one line is a space", "a line break is a space there too" and "a field of several lines keeps them" (`ui_text_input_outside`) |
| A record of the host that names a place outside the text box changes nothing, nor does one about what the box had before | `Desk.edit`, `Desk.move`, `GfxWritten.take` | "one that is not in the box is not" and "an edit of what the box had before is dropped" (`ui_text_input_outside`) |
| The program puts at most 2,048 bytes of a text in the text box of the page, and fills the box again when an edit makes it longer | `Desk.fill`, `keep` (`std/ui/text-input.ts`) | "the box has a part of a long text" (`ui_text_input_outside`) |
| One edit in the page's box brings at most 65,536 bytes. A longer one is refused whole and the box goes back to what it had | `sync` (`runtime/page-gfx-text.mjs`), `gfxPushText` | "without the cap on an edit" |
| A text for which the ring has no room is not taken in part, and the page keeps an edit until there is room | `gfxPushText`, `push` and `sync` (`runtime/page-gfx-text.mjs`) | "without the change that waits for room" |
| Text reaches only the field that had the focus when it was typed, a Tab in the same frame included. A composition stays in the field it began in. A paste comes only to the field that asked for it, and only while that field has the focus | `Desk.hear`, `Desk.leave`, `playText` (`std/gfx.ts`) | "what is typed before a Tab in one frame is for the first field", "and what is typed after it for the next" and "and the next one gets none of it", "and what the first field asked for does not come to the next", "or later", "a field that lost the focus asks for nothing when it has it again" and "what was asked for one text does not come to the next" (`ui_text_input_outside`). For `playText`, "a paste that finds the ring full comes to the field that asked when there is room, and not to the next field when a Tab was read first" (`tests/gfx/checks/text.js`, with `tests/gfx/text-native.ts` in a window) |
| While an input method composes, its keys are its own: Enter, Tab and Escape neither submit nor leave the field | `TextInput.strike`, `Input.key`, `keyDown` (`runtime/page-gfx-text.mjs`) | "its keys are for the input method" and "and leave the focus" (`ui_text_input_outside`), "without the keys of an input method" |
| A password is never put on the clipboard by a copy or a cut. The program fills the text box of the host with its mask only, and the page empties the box when the field is left | `TextInput.copy`, `Desk.fill`, `turn` (`runtime/page-gfx-text.mjs`) | "nothing of it is copied", "or cut" and "and the box of the host has no more" (`ui_text_input_outside`), "without the end of a password's box" |
| The host is told that a field is a password. The page then makes its box a password input, and every box asks for no completion | `gfxListenText`, `boxFor` (`runtime/page-gfx-text.mjs`), `nishgfx_text_listen` | "the host is told that it is a password" (`ui_text_input_outside`), "without a password's own box" and "without autocomplete" |
| Undo keeps at most the bytes of `undoBytes`, 65,536 unless the program says otherwise. It forgets the oldest changes first, and a change larger than all of it is not kept or copied, and what was kept before it goes as well | `Log.trim`, `Log.note` | "and has forgotten the oldest", "without what was before it" and "and with no bytes nothing is" (`ui_text_input_edit`), "a change that undo has no room for is not copied" (`ui_text_input_memory`) |
| A million keystrokes, with undo, words, compositions and pastes among them, keep no memory. The frame that takes an event does, which is GFX-34 | `Log.trim`, `TextBuf.spliceBytes` | "a million keystrokes keep no memory" (`ui_text_input_memory`) |

A page never asks for the clipboard by itself. It reads the text of the browser's own
`paste` event, and writes in the gesture that asked for the copy. A browser may
refuse a write, and then the clipboard keeps what it had and the program goes on.
A cut has removed its text by then, because the answer comes a frame or more later.
The system of a native window can refuse one too, and the field is not told either.
Undo brings it back if `undoBytes` has room for it.
On a native window the clipboard is read when Ctrl+V or Cmd+V is pressed in a field.

What this does not promise:

- A field sets no limit to the length of its text. A program that takes text from
  someone it does not trust tests the length itself.
- A password is masked on the screen. In the page's box a typed or pasted character
  stands as it is until the program has taken it and put the mask in its place, a
  frame or more later, so a script or an extension that listens to the page can read
  the password as it is typed. Its characters are also in the program's memory, in
  the text and in what can be undone, and nothing wipes them.
- `autocomplete="off"` is a request. A browser, an extension or a password manager
  can still read what the box has, or offer to save it.
  The hint to SDL that a field is a password is a request as well.
- Text that is typed or composed in a native window while its ring of events is
  full is dropped whole, and so is a paste on a page. The page keeps an edit and
  sends it again, and a native window asks for a paste again.
- The marks that change the direction of text, and characters that look like
  others, are text like any other. A program that shows a name or an address
  that someone pasted decides about them itself.

## The GPU painter (WP92 S14)

`std/ui/paint-gpu.ts` writes each frame into the module arrays of
`std/ui/ui-shader.ts`: quads, clips, batches, the sizes of its textures, and
the parts of them to write. Natively `std/gpu/ui-pass.ts` lends those arrays
to `runtime/gfx/nish-gfx.c`, and in a page `runtime/page-gfx-ui.mjs` reads
them. Both readers check each number again, because any code of the program
can write module memory through `nish:unsafe`. Nothing here reads the
network, the terminal or another process. The text and the pictures that it
draws are ones the program put in its tree.

The names in the last column are of checks in `tests/gfx/checks/ui-shim.js`
("the shim's UI pass"), `ui-page.js` and `ui-gpu.js`. A name in quotes alone,
such as "quads-short", is that line of `tests/gfx/ui-pass.c`, whose check is
"gfx: the shim's UI pass: quads-short". Each guard of the C file named here
has a mutant that removes it under AddressSanitizer, "gfx: the shim's UI pass
without … fails …", and each guard of the page has one named "ui-page: mutant:
without …".

| Bound | Where | Check that fails without it |
| --- | --- | --- |
| The shader's text is not read past what the program lent, and the buffers made for it have between 1 and 65,536 quads and between 1 and 65,536 bytes of clips | `nishgfx_ui_open` (`runtime/gfx/nish-gfx.c`), `createGfxUi` (`runtime/page-gfx-ui.mjs`), whose buffer sizes are constants | "no-text", "text-empty", "text-long", "quads-none", "quads-most", "frame-none" and "frame-most"; "ui-page: storage out of range: shader" |
| No more quads or clips are read than the program lent, or written than the buffer holds. The count is compared with the buffer's before it is multiplied | `nishgfx_ui_quads` and `nishgfx_ui_frame`; `draw` in `createGfxUi` | "quads-null", "quads-room", "quads-short", "uniforms-null", "uniforms-room" and "uniforms-short"; "ui-page: storage out of range: quads" and "… clips" |
| A texture is one of 16, and its sides are at least 1 and at most what the device takes; a size that is refused leaves the texture that was there | `nishgfx_ui_texture`; `write` in `createGfxUi` | "slot", "side" and "side-device"; "ui-page: storage out of range: slot" and "… sizes" |
| A part written to a texture is inside it, and its bytes are inside what was lent | `nishgfx_ui_texture_write`, over `nishgfx_texture_write_part`; `writePart` in `createGfxUi` | "slot-write", "slot-empty" and "part"; "ui-page: storage out of range: negative", "… wide", "… high", "… bytes" and "… uploads" |
| A number below 0 in an upload's record writes nothing: it reaches the shim as a number past every texture, and is not raised to 0 | `writePart` (`std/gpu/ui-pass.ts`) | the pictures `record-0`, `record-1`, `record-2` and `record-5` of `tests/gfx/checks/ui-gpu.js` |
| A batch draws only quads that are in the buffer, with a picture texture that exists. The first quad is compared with what is left after the count, so a sum cannot wrap | `nishgfx_ui_draw`; `draw` in `createGfxUi` | "batches-null", "batches-short", "batch-empty", "batch-many", "batch-past", "batch-wraps", "batch-no-picture", "batch-slot" and "batch-unmade"; "ui-page: storage out of range: batch" and "… batches" |
| The view of a frame is used once, and not after the target it is of is released | `ui_view` in `nishgfx_ui_draw` and `nishgfx_offscreen_release` | "no-view", "view-once" and "view-gone", for an offscreen target; a window's is GFX-37 |
| The shader follows a clip only to one made before it, so a clip that is inside itself ends | the clip loop of `WGSL_UI` (`std/ui/ui-shader.ts`) | "a clip that is inside itself does not hold the frame up" |
| A device's pipeline, buffers and textures are released with it, and a later device does not use them | `ui_release`; `destroy` in `createGfxUi` | "released"; "ui-page: storage out of range: destroyed" |
| A list with more quads, clips, pictures or changed pixels than the arrays hold is handed back to the CPU painter, and not cut short | `GpuPainter` (`std/ui/paint-gpu.ts`), which tests each count before it writes an element | "ui-gpu: a list at each limit is drawn, and one past it is handed back", in a page "ui-page: a list at each limit is drawn, and one past it is handed back", against "ui-gpu: a mutant where a clip past the last is left out fails" |
| A frame that the GPU painter cannot draw as the CPU painter does is the CPU painter's: one on a target that mixes light and not numbers, one with `scene` or `post`, one that is scaled, and natively one with samples or depth | `UiPass.open` (`std/gpu/ui-pass.ts`) and `isForGpu` (`std/ui/app.ts`) | "ui-gpu: only a plain frame of the first device that is not sRGB is the GPU painter's" and "ui-gpu: on the frame loop each frame has the painter it should, and the last is the CPU painter's picture" |

## nish/ui/tokens and nish/ui/import-tokens (WP92 S11)

These two read a W3C design token file, which is JSON a design tool wrote and a
program may have fetched. Nothing in the file is trusted. The parser is
[`nish/json-value`](json.md), with a size limit of its own. `themeFromTokens`
answers a `Theme` or a `TokenError`. `nish/ui/import-tokens` writes the same
theme as Nish source, so there the file must not be able to write code. Neither
opens a file or an address that the token file names. What a file can still do
is choose how the program looks, to the point of text in the colour of its
background: a program that takes themes from strangers has to check that itself.
The checks are in `tests/cases/ui_tokens_refused` unless the row says otherwise.

| Bound | Where | Check that fails without it |
| --- | --- | --- |
| A file is at most 4 MiB | `readTokens` (`std/ui/tokens.ts`) | "a file past 4 MiB" |
| Groups nest at most 64 deep, which bounds the recursion of `collect` | `JsonDocument.constructor` (`std/json-value.ts`) | "seventy groups deep" |
| A path is at most 256 bytes, so many deep groups with long names cannot multiply | `TokenReader.collect` | "a long path" |
| A reference that comes back to itself is refused, whether it is a name in braces, a JSON Pointer or a pointer into a part of a value | `TokenReader.settle` | "a cycle of two", "a cycle of pointers" and "a cycle through a part" |
| One value goes through at most 64 references, which bounds the recursion of `settle` | `TokenReader.settle` | "seventy references" |
| The references of one file do at most 64 Mi units of work together, so a small file cannot name one long string from every token | `TokenReader.settle` | "a long name shared by thousands" |
| A value a reference goes into has at most 16 members, a font at most 16 families and a shadow at most 16 layers | `TokenReader.settle`, `families`, `shadows` | "a value of too many members", "too many families" and "too many layers" |
| Every number is finite and at most a thousand million, after its unit is applied, and a letter spacing after its share of the font's size is | `TokenReader.number`, `TokenReader.decimal`, `TokenReader.measure`, `TokenReader.typography` | "a length past every f64", "a length past the cap in rem", "an opacity past the cap" and "a letter spacing past the cap" |
| A length the theme draws with is from 0 to 10,000 pixels, a line height or a duration of the theme is not below 0, and a colour it draws with is opaque | `Theme.put` (`std/ui/theme.ts`) | "a space below 0", "a space past the cap", "a line height below 0", "a duration below 0" and "a colour seen through" |
| A `$ref` stays in the file | `TokenReader.pointer` | "a pointer to another file" |
| A message holds no control character of the file, and quotes at most 120 bytes of it | `quotable` | "an escape in a path", "an escape in a type" and "a long name" |
| Text of the file reaches the module only inside a string literal, with every quote, backslash and control character escaped, U+0080 to U+009F among them | `quoted` (`std/ui/import-tokens.ts`) | "the importer writes brand.ts from tokens.json" (`tests/suite/gfx.js`), whose file holds each of those |
| `--name` is a letter and then letters and digits, at most 64 of them, since it is written as code | `functionPrefix` (`std/ui/import-tokens.ts`) | "--name "a = 1; const b" is refused" (`tests/suite/gfx.js`) |
| A module is at most 16 MiB, so one long `$deprecated` or name, written for every token that has it, cannot fill the disk | `moduleOf` (`std/ui/import-tokens.ts`) | "a module of more than 16 MiB is refused" (`tests/suite/gfx.js`) |
| `-o` does not replace the token file, by its own name or through a symbolic link. A hard link to it is not noticed: the module is written into the file both names share, so the token file's own content is lost | `main` (`std/ui/import-tokens.ts`) | "-o does not replace the token file" (`tests/suite/gfx.js`) |
| A file that is refused writes no module | `main` | "a refusal writes no module" (`tests/suite/gfx.js`) |

## Windows (WP89 S10)

`nish link --target x86_64-w64-windows-gnu` links a program that calls the
shim against `build/gfx/windows-x86_64/`, which `scripts/fetch-gfx.sh
--target x86_64-w64-windows-gnu` fills with wgpu-native's pinned mingw build
and SDL 3.4.20 built from its pinned source tarball with mingw-w64
([wp89-gfx.md](../wp89-gfx.md#25-windows-s10)). The shim has two
Windows-only branches: the surface reads the window's `HWND` and
`HINSTANCE` from SDL's window properties (`#elif defined(_WIN32)` in
`nish-gfx.c`), and `nishgfx_adapter_request` pins the adapter to wgpu-native's
D3D12 backend (`#ifdef _WIN32`), so the Vulkan and GL backends the Windows
build also carries are never asked. Two new downloads reach the build: the
wgpu-native zip `wgpu-windows-x86_64-gnu-release.zip` (sha256 `d471e361…`)
and the SDL source tarball (sha256 `f3bb06f5…`, the one the host build uses).
`fetch()` in `scripts/fetch-gfx.sh` refuses either when its sha256 is not the
pin, before anything unpacks it; that compare is the only gate on them. No
program input reaches the shim that did not on Linux.

SDL3 and wgpu-native are linked in statically, so a fix to either reaches a
Windows program only when it is linked again against a fetch of the new
pin, as on Linux; no DLL beside the program can be swapped for them.

| Property | Where | Check |
| --- | --- | --- |
| A Windows download whose sha256 is not its pin stops the fetch with exit 1 before it is unpacked, and nothing is installed | `fetch()` (`scripts/fetch-gfx.sh`), for the wgpu-native mingw zip and the SDL tarball | "gfx windows: scripts/fetch-gfx.sh --target x86_64-w64-windows-gnu refuses a wgpu-native zip or SDL tarball whose sha256 is not the pin, exits 1 and installs nothing", on a copy of the script with a stub `curl` that writes junk; the SDL half pins the copy's zip to the junk's digest so the tarball's compare is reached |
| `--target` with no triple, or a triple other than `x86_64-w64-windows-gnu`, exits 2 and fetches nothing | the argument loop and the `--target` case in `scripts/fetch-gfx.sh` | "gfx windows: scripts/fetch-gfx.sh exits 2 on --target with no triple and on a triple other than x86_64-w64-windows-gnu" |
| A program that calls no `nishgfx_` carries no SDL or wgpu-native code and none of the DLLs only they import | the `runtime/gfx/` guard in `scripts/build.sh` | "gfx windows: a program that calls no nishgfx_ links for x86_64-w64-windows-gnu with no SDL or wgpu-native in it" |
| A gfx link with no prefix stops before it links and writes no `.exe` | the prefix loop in `scripts/build.sh` | "gfx windows: a gfx link for x86_64-w64-windows-gnu with no prefix exits non-zero, names \`scripts/fetch-gfx.sh --target x86_64-w64-windows-gnu\` and writes no .exe" |
| The offscreen readback draws on Windows what it draws on Vulkan | the shim's offscreen target, on a Windows runner | `tests/gfx/windows-readback.mjs` in CI's `gfx (windows-latest, WARP)` job: "gfx windows: triangle.exe --offscreen exits 0 and matches the reference pixels"; "gfx windows: sprites-offscreen.exe draws its … pixel …" for each of `SPRITE_PIXELS`; and the `SPRITE_FRAMES_LINE` and `SPRITE_WAIT_LINE` lines (`tests/gfx/sprite-pixels.mjs`, which the Linux checks in `tests/gfx/checks/game.js` read too) |

Each of the first four rows' checks was run once with its guard reverted
and failed: the `--target` arity test, the triple case's refusal, the sha256
compare (`if false`), the prefix loop and the `nishgfx_` grep (made always
true).

Not checked, or checked with no mutant: (1) the D3D12 pick. No check reads
which backend answered, and the readback rows would pass on any backend that
draws the same pixels, so the pin is read from the code and untested.
(2) "gfx windows: triangle.exe imports only DLLs Windows ships (no SDL3.dll,
no wgpu_native.dll)", and the same for `clear.exe` and
`sprites-offscreen.exe`, read each import table with `llvm-readobj
--coff-imports`, but no run links against an import library
(`libSDL3.dll.a`) to show the check fails on `SDL3.dll`: it has no mutant,
so the static link is untested. (3) The windowed path, the `_WIN32` surface
branch and its present, runs only in CI's Windows job ("gfx windows:
clear.exe opens a window, configures its surface and exits 0"), on WARP,
and no local run reaches it; it does not show that a frame was presented.
(4) The cross-link checks run on Linux and read the `.exe`; none runs it, so
the readback rows hold only where the Windows job ran.

## The page's optional files (WP111 S15)

`runtime/page-gfx.mjs` imports nine of its siblings by a fixed relative name,
from its own directory and never from anything a module says: a game's storage
only decides whether, not what. Every check below is `gfx page files: …` in
`tests/gfx/checks/page-files.js`.

| Bound | Where | Check that fails without it |
| --- | --- | --- |
| A game with no `SpriteBatch` never asks for the sprite file, one that links no `nish/gfx/audio` never asks for the audio file, and the advice file is asked for only when WebGPU has answered nothing. A game that made its `SpriteBatch` in `start` has the sprite file asked for as the game starts, and any other in the frame that makes one | `createGfxRenderer`, `startGfx`, `audioFor`, `adviceFor` (`runtime/page-gfx.mjs`), `GFX_SPRITES_USED` (`std/gfx/sprite.ts`) | "a game with no sprites, no sounds and a GPU asks for none of the optional files, and makes no sprite pipeline", "a browser with no adapter has the advice file alone", "a game that made its SpriteBatch in `start` has the sprite file asked for before its first frame", the mutants that fetch the sprite, audio or socket file for every game or ask for the sprite file at the first frame, and, for the flag itself, "a compiled module's GFX_SPRITES_USED is 0 until it makes a SpriteBatch, then 1" |
| A game that links no `nish/gfx/stream` never asks for the stream file, and one that does has it, and the audio file whose output it plays into, before its first frame, or is told by name that it did not load, and the device goes | `audioFor` (`runtime/page-gfx.mjs`) | "a game that links nish/gfx/stream alone has the stream file, and the audio file whose output it plays into, before its first frame", "a game that links nish/gfx/audio and nish/gfx/stream has each file once" and "a stream file that did not load is named, and the device goes" |
| A game that links no `nish/gfx/mesh` never asks for the mesh file, and one that does has it before its first frame, or is told by name that it did not load, and the device goes | `createGfxPasses` (`runtime/page-gfx.mjs`) | "a game that draws its own passes and no mesh asks for none of the optional files", "a game that links nish/gfx/mesh has the mesh file before its first frame, and no other", "a mesh file that did not load is named, and the device goes" |
| A game that links no `nish/gfx/image` never asks for the image file, and one that does has it before `App.setup`, which makes its images, or is told by name that it did not load, and the device goes | `createGfxPasses` (`runtime/page-gfx.mjs`) | "a game that draws its own passes and no mesh asks for none of the optional files", "a game that links nish/gfx/image has the image file before `setup` makes its first image, and no other", "an image file that did not load is named, and the device goes" |
| A game that links no `nish/gfx/picture` never asks for the picture file, and one that does has it before `App.setup`, or is told by name that it did not load, and the device goes | `createGfxPasses` (`runtime/page-gfx.mjs`) | "a game that links nish/gfx/image and no picture has no picture file", "a picture asked for in `setup` is fetched before the first frame, and one asked for in a frame right after it", "a picture file that did not load is named, and the device goes" |
| A game that links no `nish/gfx/text` never asks for the text file, and one that does has it before its first frame, or is told by name that it did not load, and the device goes | `textFor` (`runtime/page-gfx.mjs`) | "a program that links nish/gfx/text has the text file before its first frame, and no other", "a text file that did not load is named, and the device goes", and the mutant that fetches the text file for every program |
| A frame with sprites in it is held until the sprite file has loaded; no other frame waits, and the wait is not run off as steps | `ready` in `createGfxRenderer`, `hold` in `createGfxLoop` (`runtime/page-gfx.mjs`) | "a frame with sprites in it waits for the sprite file, then draws them, and the wait is no steps' time" and the mutants that draw without waiting, hold every frame, count the wait as steps and ask for no frame after |
| A game stopped while a frame is held submits nothing more, and makes no pipeline on the destroyed device | `hold`, `loadSprites` (`runtime/page-gfx.mjs`) | "a game stopped while a frame waits for the sprite file draws nothing and makes no sprite pipeline" and the mutants that drop either guard |
| A file that did not load is reported by name: the sprite file to `onError` by the first frame that needs it, the audio file by `startGfx`, which destroys the device, and the advice file on the console, with the refusal's own reason still reaching the page | `loadSprites`, `render`, `audioFor`, `adviceFor` (`runtime/page-gfx.mjs`) | "a sprite file that did not load is named to onError by the frame that needs it", "an audio file that did not load is named, and the device goes", "an advice file that did not load is named on the console, and the reason still reaches the page" |

One guard is read from the code and is untested: a held frame's cost is timed
from the end of its wait, so a slow download does not lower the frame's scale.

## Indexed meshes (WP111 S3)

`nish/gfx/mesh` (`std/gfx/mesh.ts`) lets a game describe a shader's vertex
layout, send meshes to the GPU, and record indexed, instanced draws. The layout, the meshes, the instances and the frame's uniform
block are the program's own numbers; none comes from outside it. They are
checked because a wrong one would have the GPU fetch past a buffer.
`std/gfx/mesh.ts` refuses it when the program asks, and the page, whose tables
are a module's writable memory, reads each number again in
`runtime/page-gfx-mesh.mjs` before it reaches WebGPU. That file is fetched only
by a page whose module has the mesh storage.

A mesh is declared by host calls, not through a table (WP114 S1): one gives its
sizes and its kind and answers its id, and the others send its floats and its
indices in windows of at most 65,536 elements. A mesh of `gfxMeshMoving` (WP114
S4) takes floats again in any frame, and one of `gfxMesh` never does. A window
names an address in the program's memory and a count, so the page and the shim
(`runtime/gfx/nish-gfx.c`) each hold every number of a call to their own
limits, keep the kind a mesh was given, and trust nothing `std/gfx/mesh.ts`
checked.

Every check below is `gfx meshes: …` in `tests/gfx/checks/meshes.js`. A row's
mutant drops one test from the shipped file, and the check named fails.

| Bound | Where | Check that fails without it |
| --- | --- | --- |
| A stride is 0 to 2,048 and a multiple of 4, and one for instances comes with one for vertices | `gfxShaderFrom` (`std/gfx/mesh.ts`), `readShader` (`runtime/page-gfx-mesh.mjs`) | "a stride over 2,048, negative or no multiple of 4 answers -1"; on the page "a shader whose stride is past 2,048 is not built", "… is no multiple of 4 is not built" and "a shader whose instances come with no vertices is not built" |
| An attribute has a known format, a byte offset of 0 or more that is a multiple of 4, and ends inside its stride | the same two | "a format that is no GFX_VERTEX_* value answers -1", "an attribute offset that is negative or no multiple of 4 answers -1", "an attribute that ends outside its vertex stride answers -1"; on the page the format, offset and "a shader whose attribute ends past its stride is not built" checks |
| A shader has at most 16 attributes, each at a location of 0 to 15 that no other uses | the same two | "a 17th attribute answers -1", "a description holding more attributes than it counts leaves the next shader's row alone", "a location used twice, over 15 or negative answers -1"; on the page "a shader whose attribute count is past 16 is not built", "… location is past 15 is not built" and "… location is used twice is not built" |
| A cull mode is one of three, and an entry point has a name that lies inside the shader bytes | the same two | "a cull mode that is no GFX_CULL_* value answers -1", "a shader with an empty entry point name answers -1"; on the page "a shader whose cull mode is unknown is not built" and the two entry point checks |
| A mesh's indices are 0 or more, below its float count and at most 65,535, since the GPU holds them in 16 bits | `gfxMesh` and `gfxMeshMoving` (`std/gfx/mesh.ts`), and `indices` in `createGfxMeshes` (`runtime/page-gfx-mesh.mjs`) for the 0 and the 65,535 | "an index not below a mesh's floats or negative answers -1", "an index past 65,535 answers -1", "a mesh whose arrays are refused is never asked for", "a changing mesh of no floats, no indices or an index past it answers -1"; on the page "a window of indices past 65,535 is not written" |
| A mesh has vertices and indices, a program at most 1,024 meshes, and all of them together at most 128 MiB of vertices and 64 MiB of indices | `gfxMesh`, `gfxMeshMoving`, `make` in `createGfxMeshes` | "a mesh with no vertices or no indices answers -1", "1,024 meshes are declared and a 1,025th of either kind answers -1", "a mesh of the last floats of 128 MiB is declared and the next answers -1", "a mesh of the last index words of 64 MiB is declared and the next answers -1", "a changing mesh takes its floats from the same 128 MiB"; on the page "a mesh with an unknown flag is not made", "a mesh with no floats is not made", "a mesh with no indices is not made", "the 1,025th mesh is not made", "the last floats of 128 MiB are given, and no more" and "the last index words of 64 MiB are given, and no more" |
| A window is 1 to 65,536 elements that lie in the module's memory, at an address that is a multiple of 4, and goes to a mesh that was made | `vertices`, `indices` in `createGfxMeshes` | "a mesh of 150,000 floats and indices crosses in windows of 65,536 at most, each element in its place"; on the page "a window of nothing is not written", "a window of 65,536 elements is written, and one of 65,537 is not", "a window of floats that leaves memory is not written", "a window of floats at no multiple of 4 is not written", "a window of a mesh that is not made is not written" and "a window of indices of a mesh that is not made is not written" |
| A window of a mesh that does not change, and a window of any mesh's indices, continues where the mesh's last one ended and stays inside the size it was made with, so it writes no other mesh's part of a shared buffer. Two indices share a word, so a window of an odd count is taken only when it ends the mesh | the same two | "a window of floats that are not the mesh's next is not written", "a window of floats past the mesh's is not written" and "a window of indices of an odd count is written only when it ends the mesh" |
| A write to a changing mesh names a mesh `gfxMeshMoving` declared, a first float of 0 or more, 1 float or more and no more than its array holds, and ends inside the mesh, so it writes no other mesh's part of a shared buffer | `gfxMeshWrite` (`std/gfx/mesh.ts`), `vertices` in `createGfxMeshes`; the shim is in a row below | "a write past the mesh's end refuses the write and the frame", "a part of up to 1,024 floats crosses in the largest power of two that fits, a longer one in one window for each 65,536 floats, and each ends where it was asked to", "a write from a negative float refuses the write and the frame", "a write of no floats refuses the write and the frame", "a write of more floats than its data refuses the write and the frame" and "a write to a mesh that is not declared refuses the write and the frame"; on the page "a changing mesh is written at any float and again, at its own place in the buffer" and "a write past a changing mesh's end is not written" |
| A mesh of `gfxMesh` is not written after its floats have come | the same two | "a write to a mesh gfxMesh made refuses the write and the frame"; on the page "a fixed mesh is not written again" |
| A mesh whose windows did not all arrive is never drawn. A changing mesh's buffer starts as zeroes, so it lacks only indices | `gfxMesh`, `gfxDrawMesh` (`std/gfx/mesh.ts`), `drawable` in `createGfxMeshes` | "a mesh whose vertices the host refuses part way answers -1 and is never drawn", "a mesh whose indices the host refuses part way answers -1 and is never drawn"; on the page "a draw of a mesh with half its floats is not drawn" and "a draw of a mesh with half its indices is not drawn" |
| A mesh the host did not take, or numbered otherwise than the program counts, has no id | `gfxMesh`, `gfxMeshMoving` | "a mesh the host refuses, as with no device, answers -1 and is not declared" and "a mesh the host numbers otherwise answers -1 and is not declared", and "a changing mesh with no device answers -1" |
| Natively every limit from the row on a mesh's indices to this one holds in the shim too, but for an index's place below its mesh's float count, which only `gfxMesh` checks, on the device lent to it alone, and the counts start again with each lend | `nishPageGfxMeshNew`, `nishPageGfxMeshVertices`, `nishPageGfxMeshIndices`, `nishgfx_meshes_bind`, `nishgfx_meshes_unbind`, `nishgfx_meshes_drawable` (`runtime/gfx/nish-gfx.c`) | "natively, runtime/gfx/nish-gfx.c holds every number a mesh call is handed to its own limits", over `tests/gfx/meshes-shim.c`, and a mutant for each guard |
| A draw's largest index, in the shader's stride, lies inside the mesh. The page takes the largest index from the bytes of each window as it is written, not from the module's table | `gfxDrawMesh` (`std/gfx/mesh.ts`), `drawable` in `createGfxMeshes` | "a mesh with too few floats for the shader's stride refuses the draw and the frame"; on the page "a draw of a mesh with too few floats for the shader's stride is not drawn" and "a draw of a mesh whose largest index came in an earlier window is not drawn" |
| A draw's instances start at 0 or more, number 1 or more, and end inside `GFX_MESH_INSTANCES` | the same two | "one instance past GFX_MESH_INSTANCES refuses the draw and the frame", "no instances, a negative first and a sum past i32 refuse the draw and the frame"; on the page "a draw from a negative first instance is not drawn", "a draw of an instance past the last one written is not drawn" and "a draw over more instance floats than GFX_MESH_INSTANCES holds is not drawn" |
| A mesh draw names a live shader with a vertex layout and a declared mesh, and a plain draw names a shader without one | `gfxDrawMesh`, `gfxPassDraw` (`std/gfx/pass.ts`), `passesDrawable` (`runtime/page-gfx.mjs`) | "a dead shader refuses the draw and the frame", "a mesh that is not declared refuses the draw and the frame", "a shader with no vertex layout draws no mesh, and one with a layout nothing else"; on the page the five "the page does not draw a frame with …" checks, and "a shader takes meshes by the stride it was built with, not the one its row holds now" |
| `gfxFrameUniform` writes only its block's 256 floats | `gfxFrameUniform` (`std/gfx/mesh.ts`) | "a frame uniform past the block's 256 floats answers false" |
| A frame's instances cross in one write of the floats its draws read, and never past the array | the frame's write in `createGfxMeshes` | "a frame's instances cross in one write, straight from GFX_MESH_INSTANCES" and "instances past GFX_MESH_INSTANCES are not written" |
| Natively the frame's instances go to a buffer of 65,536 floats, made before the first frame when `setup` declared a mesh and else in the first frame that writes some, and one write is of 1 float or more, no more than its array holds and no more than that buffer | `nishgfx_meshes_write_instances` (`runtime/gfx/nish-gfx.c`) | the shim's check above, with a mutant for each guard, and "natively, 300 meshes declared after the loop has started, one of 62,500 vertices, draw their reference grid" |

These are read from the code, and no mutant fails a check for them. In the
recorder a second guard or the prover stands behind each: a location of 16 or
more, a mesh of no floats and a 1,025th mesh in `gfxMesh`, a mesh or shader id out of range, and a frame
uniform past its block, though each answer has its check. Natively a call names
a pointer, as a write to an image does, and the shim cannot check that the
array holds the count beside it: the compiled call gives it an array that does.

## Joints (WP114 S3)

`nish/gfx/skin` (`std/gfx/skin.ts`) lets a game declare skeletons and pose them
into `GFX_SKIN_JOINTS`, 1,024 joints of 12 floats, which a vertex shader reads
as a uniform block at binding 15. The trees, the poses and the joint a pose
starts at are the program's own numbers; none comes from outside it. They are
checked because a wrong one would write or read past an array.
`std/gfx/skin.ts` refuses it when the program asks. The page reads one number of
the module's, the count of joints a frame posed, and reads it again in
`runtime/page-gfx.mjs` before it writes the buffer. It adds the binding and the
buffer only for a module that has `GFX_SKIN_JOINTS`.

Every check below is `gfx skin: …` in `tests/gfx/checks/skin.js`. A row's mutant
drops one test from the shipped file, and the check it names fails. The bounds
no check fails without are in the paragraph after the table.

| Bound | Where | Check that fails without it |
| --- | --- | --- |
| A skeleton has 1 joint or more, and ten floats of its resting pose for each | `gfxSkeleton` (`std/gfx/skin.ts`) | "a skeleton of no joints is refused", "a skeleton whose rest pose is short is refused" |
| A joint's parent is -1 or a joint before it, so one pass from the first joint to the last places every parent before its children | `gfxSkeleton` | "a joint whose parent is not before it is refused" |
| A resting joint has an inverse, and a float holds it, so no joint the block carries starts as an infinity or NaN that the skeleton brought | `invertJoints` | "a skeleton whose joint has a size of 0 is refused, and takes no joints", "a joint whose inverse a float does not hold is refused" |
| A pose names a declared skeleton, and its joints lie inside the block. A pose that does not refuses the frame | `gfxSkinPose` | "a pose for a skeleton not declared is refused and the frame is not drawn", "a pose whose joints do not fit the block is refused and the frame is not drawn", "a pose at a joint below 0 is refused and the frame is not drawn" |
| A pose's floats lie inside the array it is read from | `gfxSkinPose` | "a pose past the end of its floats is refused and the frame is not drawn", "a pose at a float below 0 is refused and the frame is not drawn" |
| `gfxSkinJoint` reads a joint its skeleton has, from a pose that fits the block, and writes a matrix of 16 floats or nothing | `gfxSkinJoint` | "a joint the skeleton does not have carries nothing", "a joint below 0 carries nothing", "a joint of a pose that does not fit the block carries nothing", "a joint of a pose at a joint below 0 carries nothing", "a matrix of 15 floats is not written" |
| `gfxPoseMix` stops at the two poses it is between | `gfxPoseMix` | "a mix stops at the two poses it is between" |
| A frame writes every joint it posed, and a second game in one process starts with no skeleton | `gfxSkinPose`, `gfxPassReset` (`std/gfx/pass.ts`) | "a pose below the highest of its frame leaves the reach where it was", "a reset leaves no skeleton, no joint and no reach", "a skeleton declared before the reset is refused after it", "on a page, a page's reset before setup leaves no skeleton, no joint and no reach" |
| A frame that is not sent keeps its reach, so the next one sends its joints too | `gfxPassBeginFrame`, and `passBeginFrame` in `runtime/page-gfx.mjs` | "a new frame keeps the reach of a frame that was not sent", "on a page, a new frame keeps the reach of a frame that was not sent" |
| Natively, a frame hands over the floats of the joints it posed, and none when it posed none | `GfxPassJoints.writeFrame` (`std/gfx.ts`) | "natively, a frame writes 12 floats a joint up to its highest, and one that poses none writes none" |
| On a page, the count of joints a frame sends is a whole number from 1 to 1,024, so the write stays inside the array and the buffer | the frame's write in `runtime/page-gfx.mjs` | "on a page, a reach past 1,024 writes nothing", "on a page, a reach that is no whole number writes nothing", "on a page, a reach below 0 writes nothing" |
| On a page, a frame's joints cross once, and a game without the module has no binding 15 and no buffer | the layout, the buffer and the write in `runtime/page-gfx.mjs` | "on a page, a frame writes the joints it posed once, and a frame that posed none writes none", "on a page, a game without nish/gfx/skin has no binding 15 and no joint buffer", "on a page, with no joint buffer, a frame writes none and binds none" |

A program has at most 64 skeletons and 1,024 joints over all of them, and a
refused one takes neither. The checks "a 65th skeleton is refused", "one skeleton
holds 1,024 joints and no more" and "the joints of every skeleton together stop
at 1,024" hold the answers, but no mutant fails them, for two reasons.

- Every index into an array has a range test the prover reads, and the module
  does not build without one (`--deny-panics`). That is so of the 65th skeleton.
- Where two tests cover one number, dropping either alone changes no answer. That
  is so of the 1,024 joints of every skeleton together, a skeleton below 0 and a
  pose that starts past 1,024.

Natively `GfxPassJoints` (`std/gfx.ts`) tests the count again before it copies,
and nothing but `gfxSkinPose` can set it.

The WGSL does not test a joint a vertex names: WebGPU and wgpu clamp or refuse
an index past the block, so a wrong one reads some joint of the block or zeros,
draws a wrong shape and reads no other memory. A vertex of a game with two
characters can read the other one's joints, which are the same program's.

The block is 49,152 bytes, inside the 65,536 that every core WebGPU device
gives a uniform buffer. A device that gives less refuses the layout and the
game does not start. Natively the binding is in every pass layout, whether or
not a game has a skeleton, and a game that poses none writes nothing to it.

## Depth formats, compares and bias (WP111 S4)

A target may now name its depth format, 24-bit or 32-bit float, and may have
depth and no colour. A shader may name the depth format it draws into, one of
six compares, whether it writes depth, and a constant and a sloped bias, and it
may have no fragment entry, so that it draws depth alone. A pass may name the
depth it clears to. All of these are the program's own numbers; none comes from
outside it. They are checked because a pipeline whose depth or colour is not
its pass's is a validation error the program would meet frames later, on a
device that may already be lost. `std/gfx/pass.ts` and `std/gfx/mesh.ts` refuse
one when the program asks, and the page reads the formats of a shader and its
target again before it draws the frame. Every check below is `gfx depth: …` in
`tests/gfx/checks/depth.js`. A row's mutant drops one test from the shipped
file, and the line or frame it names changes.

| Bound | Where | Check that fails without it |
| --- | --- | --- |
| A target's sides are 1 to 16,384 and its divisor in range, its depth format is one of the two or none, and it has a colour or a depth | `gfxTargetWith`, `declareTarget` (`std/gfx/pass.ts`) | "a target with a side under 1 or over the largest answers -1", "a target with a divisor under 1 or over the largest answers -1", "a target with a depth format that is not one of the two answers -1", "a target with no colour and no depth answers -1" |
| The older calls, which always make a colour, refuse the format that means none | `gfxTargetDepth`, `gfxTargetScaledDepth`, `gfxShaderDepth` (`std/gfx/pass.ts`) | "gfxTarget, gfxTargetScaled and their depth forms answer -1 for no colour", "gfxShaderDepth answers -1 for no colour" |
| A shader's depth format is one of the two or none, its compare one of the six, and its slope a number inside its bound | `gfxPassDeclareShader` (`std/gfx/pass.ts`) for the format, `depthOk` (`std/gfx/mesh.ts`) for the rest, and `gfxPassShaderDepthState` (`std/gfx/pass.ts`) again for the compare and a slope that is not finite | "a shader with a depth format that is not one of the two answers -1", "a shader with a compare that is not one of the six answers -1", "a shader with a slope that is over the bound or no number answers -1", "gfxPassShaderDepthState writes nothing for a compare that is not one of the six or a slope that is not finite" |
| A compare, a write or a bias needs a depth format, and the older `depth` mode is in range and never beside one | `depthOk` (`std/gfx/mesh.ts`) | "a shader with a compare, a write or a bias and no depth format answers -1", "a shader with a depth mode out of range, or beside a depth format, answers -1" |
| A shader has no colour only with no fragment entry, and no fragment entry only with some depth | `depthOk` (`std/gfx/mesh.ts`) | "a shader with no colour and a fragment entry, or with no fragment entry and no depth, answers -1" |
| A pass's depth clear is 0 to 1, and is set on an open pass that clears a target with depth, before its first draw | `gfxPassDepth` (`std/gfx/pass.ts`) | "gfxPassDepth refuses a value under 0, over 1 or not a number", "gfxPassDepth refuses a pass that keeps its target", "gfxPassDepth refuses a target with no depth", "gfxPassDepth refuses a frame with no pass, and a pass that has drawn" |
| A draw's shader has its target's depth format, or none, and a colour exactly when the target has one | `gfxPassDraw` (`std/gfx/pass.ts`), `gfxDrawMesh` (`std/gfx/mesh.ts`), `passesDrawable` (`runtime/page-gfx.mjs`) | "a draw refuses a shader whose depth format is not its target's", "a draw refuses a depth format in a target with no depth", "a draw refuses a colour shader in a target with no colour, and the reverse", "a mesh draw refuses a shader whose depth format is not its target's"; on the page "the page does not draw a frame with a 32-bit depth shader in a 24-bit depth target", and the three beside it |
| A target with no colour is never bound as a texture or presented: it has no texture to read | `gfxBind`, `gfxPassPresent` (`std/gfx/pass.ts`), `passesDrawable` (`runtime/page-gfx.mjs`) | "a target with no colour cannot be bound", "a target with no colour cannot be presented"; on the page "the page does not draw a frame with a bind of a target with no colour" and "… a presented target with no colour" |
| A draw with no fragment entry leaves its target's colour alone | the pipeline in `buildPassShaders` (`runtime/page-gfx.mjs`) | "a page mutant that drops a depth-only draw's colour mask changes cell 2,2 of tests/gfx/depth.ts in the browser" |

What each compare, write, bias and clear draws is `tests/gfx/grids/depth.txt`,
read back natively and in headless Chromium. In the page, a mutant that ignores
a shader's compare, its write, its bias, its slope or a pass's clear changes a
cell of it.

These are read from the code, and no mutant fails a check for them. The
shim's depth states are held natively by that grid alone, in CI's `gfx` job,
with no mutant of the shim, as GFX-30 says of the older ones. The shim's
answers of -1 for a read or a bind of an offscreen with no colour, and the
native replay's own second look at a frame's formats, stand behind the refusals
above, and only a program that writes the tables itself, or calls
`gfxPassDeclareShader` around `gfxShaderFrom`, would reach them. The same is
true of these:

- `nishgfx_pipeline_desc_depth_state` refuses a format that is not a depth
  format, a compare that is not one of the six and a slope that is not finite,
  the same values `gfxPassShaderDepthState` refuses. `tests/gfx/triangle.c`
  asks it for each in CI's `gfx` job.
- `nishgfx_pipeline_create` refuses a pipeline with neither a fragment entry
  nor depth, and one with a fragment entry and no colour.
- `nishgfx_pass_begin_depth` refuses a clear outside 0 to 1 and a view with no
  attachment, and `nishgfx_offscreen_create_depth` a format it does not know.
- The page's `passTargets` refuses a target with neither attachment.
- The page clears depth to 1 for a clear outside 0 to 1.

For such a row the two backends do not agree. The page:

- clears to 1 where the shim drops the pass;
- builds a shader of no colour with a depth format that names a fragment entry,
  and a shader of a colour with neither a fragment entry nor depth, which writes
  no colour, where the shim refuses both;
- makes a target of an unknown colour format as `rgba8unorm`, and one of a
  colour and an unknown depth format with no depth, where the shim makes no
  target.

Neither reads or writes out of bounds for it.

## Shadow maps and window frames (WP111 S5)

A target with depth may now be declared `sampled`, and a later draw reads its
depth at binding 8 through the comparison sampler at 9. A target and its shaders
may have four samples a pixel. A frame may draw into the window's own texture,
with the samples, depth format and sRGB view that three fields of `App` name, in
place of the scene. All of these are the program's own numbers; none comes from
outside it. They are checked because a pipeline whose format, samples or depth
are not its pass's, and a depth read by the pass that writes it, are validation
errors the program would meet frames later. `std/gfx/pass.ts` and
`std/gfx/mesh.ts` refuse one when the program asks, natively `runApp` refuses
an unknown sample count or format before it makes a window, and a page takes one
sample or no depth instead (`readSettings`) and reads each command again before
it draws the frame. Every check below is `gfx shadow: …` in
`tests/gfx/checks/shadow.js`, over `tests/gfx/shadow-refuse.ts` for the program's
half and the shipped `passesDrawable` for the page's.

| Bound | Where | Check that fails without it |
| --- | --- | --- |
| A target and a shader have one sample or four | `gfxTargetWith`, `gfxPassShaderSamples` (`std/gfx/pass.ts`), `gfxShaderFrom` (`std/gfx/mesh.ts`) | "a target has one sample or four", "a shader has one sample or four", "the samples of a shader that is not there, or of no known count, are not written" |
| A `sampled` target has a depth and one sample | `gfxTargetWith` (`std/gfx/pass.ts`) | "a sampled target has a depth and one sample" |
| The window has one sample or four and a known depth format or none | `gfxWindowKnown` (`std/gfx/clock.ts`), asked by `runApp`, and `gfxPassWindow` (`std/gfx/pass.ts`) again for the depth; a page's `readSettings` (`runtime/page-gfx.mjs`) | "the window's options are the two sample counts and the known depth formats", "a page takes one sample for an unknown count, and no depth for an unknown format", "the window's size is at least one, and its depth a known format or none", "natively, runApp answers 1 and says why for a window of 2, 0 or 5 samples or an unknown depth", "in a page, runApp answers 1 for a window of 2, 0 or 5 samples or an unknown depth" |
| A shader for the window names no samples of its own | `gfxShaderFrom` (`std/gfx/mesh.ts`) | "a shader for the window names no samples of its own" |
| A frame's first pass into the window clears it | `gfxPass` (`std/gfx/pass.ts`), `passesDrawable` (`runtime/page-gfx.mjs`) | "a pass into the window is recorded, unless its first one keeps"; on the page "the page does not draw a frame with a first window pass that keeps" |
| A frame that draws into the window neither draws into the scene, samples it nor presents a target, in either order | `gfxPass`, `gfxBind`, `gfxPassPresent` (`std/gfx/pass.ts`), `passesDrawable` (`runtime/page-gfx.mjs`) | "a window pass after the scene is used is refused", "the scene used after a window pass is refused", "the window is never sampled or presented"; on the page the frames with "the scene drawn before the window", "the scene sampled by a window's draw" and "a target presented after a window pass" |
| A window shader draws in the window alone, no other shader does, and its depth is the window's or none | `gfxPassDraw` (`std/gfx/pass.ts`), `passesDrawable` (`runtime/page-gfx.mjs`) | "a window shader draws in the window alone, and no other does", "a shader's depth in the window is the window's"; on the page the frames with "an ordinary shader in the window", "a window shader in the scene" and "a window shader of another depth" |
| A draw's shader has its target's samples | the same two | "a shader draws where the samples are its own"; on the page the frames with "a one-sample shader in a four-sample target" and "a four-sample shader in the scene" |
| The depth a draw samples is a declared target's, `sampled`, and not its own pass's | `gfxBindDepth`, `gfxPassDraw` (`std/gfx/pass.ts`), `passesDrawable` (`runtime/page-gfx.mjs`) | "a sampled depth is bound, and nothing else is", "a pass never samples the depth it draws into"; on the page the six frames it does not draw with "a draw that samples …" |
| The page takes a window frame only when the program recorded one | `passesDrawable` (`runtime/page-gfx.mjs`) | "the page does not draw a frame with a window pass the program did not record", "the page does not draw a frame with no window pass where the program recorded one" |
| The window's multisampled colour and its depth have the size of the texture they resolve into | `sizeWindow` in `createGfxRenderer` (`runtime/page-gfx.mjs`), `nishgfx_window_target_view` (`runtime/gfx/nish-gfx.c`) | "a page mutant that drops the window's textures of the new size changes the recorded passes of tests/gfx/shadow.ts"; "gfx: tests/gfx/triangle.c runs to 0 on the first adapter" in `tests/gfx/checks/harness.js` for the shim |

What the maps, the edges and the window draw is `tests/gfx/grids/shadow.txt`,
`window.txt` and `window-srgb.txt`. The first two are read back natively and in
headless Chromium. The last, four samples with an sRGB view, is read back
natively alone: SwiftShader resolves such a pass without encoding it, so for the
page a recording device holds the formats it asks for instead.

These have no mutant that fails a check:

- The shim's refusals of a sample count that is not 1 or 4, of a `sampled` depth
  with four samples, and of a window target of no size or an unknown depth.
  `tests/gfx/triangle.c` asks it for each, in "gfx checks" and in CI's `gfx` job.
- The native replay's own second look at a frame's samples and window passes,
  which only a program that writes the tables itself would reach.
- `nishgfx_surface_srgb`, which configures a real window's surface again with its
  sRGB view. The native checks of samples and window passes draw into an
  offscreen in its place, and the one image check that opens a window ("gfx
  image: in a window whose scene encodes, …") draws no window pass, so neither
  asks for that view.

A window frame that is not ready is drawn as a frame with no hooks is, by the
scene path, and holds nothing of the window's.

## Images a draw samples (WP113 S1)

`nish/gfx/image` (`std/gfx/image.ts`) lets a game make images from pixels it
holds, and name up to four for a draw to sample. The sizes, the pixels and the
slots are the program's own numbers; none comes from outside it. They are
checked because a wrong one would have the GPU's upload read past the pixels,
or a draw name a texture that does not exist.

`std/gfx/image.ts` refuses a wrong size, slot or pixel count when the program asks. The page calls (`nishPageGfxImageNew`,
`nishPageGfxImageWrite`) are imports a module could call with any numbers, so
`runtime/page-gfx-image.mjs` checks each again, and `runtime/page-gfx.mjs`
checks the images a draw names before it draws the frame. Natively
`runtime/gfx/nish-gfx.c` checks the same limits. A check below is
`gfx image: …` in `tests/gfx/checks/image.js`, where each guard has a mutant that
drops it from the shipped file and fails the check named; the shim's row is one
check in `tests/gfx/triangle.c`.

| Bound | Where | Check that fails without it |
| --- | --- | --- |
| An image's sides are 1 to 8,192, its layers 1 to 256 and its format one of the three, and all images together hold at most 512 MiB, their smaller levels counted, in at most 64 images | `gfxImage` (`std/gfx/image.ts`) | "an image 0 or 8,193 pixels wide answers -1", "an image 0 or 8,193 pixels high answers -1", "an image of 0 or 257 layers answers -1", "a format that is none of the three answers -1", "two images of 512 MiB together are made and a byte more answers -1", "64 images are made and a 65th answers -1", "the smaller copies count towards the 512 MiB, to the byte", "a side that reaches 1 before the other still counts in every copy" |
| An image the runner did not make takes no id, and one of an earlier run is unknown | `gfxImage`, `rowField` (`std/gfx/image.ts`) | "an image the page refuses answers -1 and takes no id", "an image of the run before is unknown" |
| A write names a made image, a layer of it and a rectangle inside it, and brings exactly the bytes the rectangle takes | `gfxImageWriteRect` (`std/gfx/image.ts`) | "a write to an unknown image answers false", "a write to a layer the image does not have answers false", "a write past the image's left or right edge answers false", "a write past the image's top or bottom edge answers false", "a write no pixel wide answers false", "a write no pixel high answers false", "a write of fewer or more bytes than the rectangle takes answers false", "the page is asked once for each write allowed and never for a refused one" |
| A draw samples slots 0 to 3 and made images, or the frame is not drawn, and a target is never `GFX_FORMAT_R8` | `gfxPassBindImage`, `declareTarget` (`std/gfx/pass.ts`) | "a slot outside 0 to 3 refuses the bind and the frame", "an unknown image refuses the bind and the frame", "a target may not be GFX_FORMAT_R8" |
| The page makes only the next image in order, inside every limit above, with no flag set but the one that asks for levels | `make` (`runtime/page-gfx-image.mjs`) | the checks that open "the page makes no image", "the page makes 64 images and refuses a 65th", "the page holds 512 MiB of images and refuses a byte more" |
| The page counts every level of an image toward the 512 MiB, a side halved away as 1 pixel | `make` (`runtime/page-gfx-image.mjs`) | "gfx image-mips: every level counts toward the page's 512 MiB, to the byte", "gfx image-mips: a level's short side counts as 1 pixel once it is halved away" (`tests/gfx/checks/image-mips.js`) |
| The page draws the levels of a layer once a frame however many writes it had, of no layer that was not written, and of none after its game | `write`, `levels`, `destroy` (`runtime/page-gfx-image.mjs`) | "gfx image-mips: a write draws its own layer's levels and no other, each from the one above it", "gfx image-mips: the frame after a write draws no level", "gfx image-mips: three writes to parts of a layer in a frame draw its levels once", "gfx image-mips: images destroyed with a write not drawn yet leave no level to draw" (`tests/gfx/checks/image-mips.js`) |
| An image the browser had no memory for costs no other image its levels: each layer's levels have a command encoder of their own | `levels` (`runtime/page-gfx-image.mjs`) | "gfx image-mips: an image the browser had no memory for costs no other image its levels", over a device that drops an encoder's passes as a browser does (`tests/gfx/checks/image-mips.js`) |
| The page writes only inside an image it made, from exactly the bytes the rectangle takes, all inside the module's memory | `write` (`runtime/page-gfx-image.mjs`) | the checks that open "the page writes nothing", among them "the page writes nothing from bytes past the end of memory" |
| The page draws a frame only if each draw's packed images are a whole number of 28 bits that names images it made | `passImagesMade` (`runtime/page-gfx.mjs`) | the checks that open "the page does not draw a frame that": "samples an image in a game with none", "samples an image the page did not make", "packs its images in a negative number", "packs its images in more than 28 bits", "packs its images in a fraction" |
| Every texture is destroyed with its game | `destroy` (`runtime/page-gfx-image.mjs`) | "the page destroys every texture it made, and forgets its images"; that `startGfx` calls it when the game stops is held by "an image a game's `setup` made is destroyed when the game stops, and not before" (`tests/gfx/checks/page-files.js`), and its mutant |
| Natively the shim makes and writes an image inside the same limits, on the device lent to it alone, and a bind group takes only images it made on its own device | `nishPageGfxImageNew`, `nishPageGfxImageWrite`, `nishgfx_bind_group_images` (`runtime/gfx/nish-gfx.c`) | "gfx: the shim's image calls refuse an id, a side, a layer count, a format, a flag, a total, a rectangle and a length past their limits, a group an image that was not made, a group on another device, and all of them with no device lent" (`tests/gfx/triangle.c`) |
| Natively the shim draws the levels of a layer once however many writes it had, of no layer that was not written, and of none once the lent device is taken back | `nishPageGfxImageWrite`, `nishgfx_images_levels`, `nishgfx_images_unbind` (`runtime/gfx/nish-gfx.c`) | the counts `nishgfx_images_levels` answers in `tests/gfx/triangle.c`, whose run is the check in the row above |

A write names a pointer into the program's memory and a length. Natively the
shim takes both from the compiled call, whose array holds that many bytes, and
checks the length against the rectangle; it cannot check the pointer.

A browser reports a texture it has no memory for after the call that made it
returned, so `gfxImage` answers an id for it. The browser logs the error and
rejects the frames that sample the image; the game is not told (GFX-35). A
target or a mesh the browser has no memory for goes the same way.

These have no mutant that fails a check:

- Three tests in the shim that another makes redundant: that a device is lent
  and that the image has a texture, in a write, and that a bind group has a
  device. An image has a texture only while a device is lent.
- The shim's clearing of its one mark that some layer was written. Each layer's
  own mark keeps its levels from being drawn again, so a frame with no write
  would only submit an empty command buffer.
- The shader's own floor of 1 on a level's side, in both runtimes. A side one
  texel long reads the same at any coordinate, so no picture shows it gone.
- The bounds in `std/gfx/image.ts` on an index into its own table, which the
  compiler needs to prove the index and no id reaches.

## Bloom in two calls (WP113 S6)

`nish/gfx/bloom` (`std/gfx/bloom.ts`) records the passes that make the bright
parts of a target glow. It adds no shim or page code and reads no input from
outside the program: the levels, the source and the threshold are the
program's own numbers. It declares its targets and shaders and records its
draws through `nish/gfx/pass`, whose limits hold here too, and it writes nine
places of its own: four ids in its table, and five numbers in the uniforms of
the draw it has just recorded.

A check below is `gfx bloom: …` in
`tests/gfx/checks/bloom.js`. "The mutant of" a guard is the check "a mutant of
bloom.ts that drops <the guard> changes the line …", which runs the shipped
file with that guard taken out.

| Bound | Where | Check that fails without it |
| --- | --- | --- |
| A bloom has 1 to 5 levels, and costs that many targets, two shaders and `2 * levels - 1` draws | `gfxBloomSetup`, `gfxBloom` (`std/gfx/bloom.ts`) | "gfxBloomSetup takes 1 to 5 levels", "a bloom of n levels is n targets, two shaders and 2n - 1 draws"; the mutants of the least levels and the most levels |
| A program has one bloom: a second setup declares nothing | `gfxBloomSetup` (`std/gfx/bloom.ts`) | "a second gfxBloomSetup answers false and declares nothing"; the mutant of the second setup |
| A program without the targets, the shaders or the WGSL bytes left has no bloom, and nothing is declared for one | `gfxBloomSetup` (`std/gfx/bloom.ts`) | "gfxBloomSetup needs its targets left, and declares nothing without them", "gfxBloomSetup needs two shaders left, and declares nothing without them", "gfxBloomSetup needs its WGSL bytes left, and declares nothing without them"; the mutants of the targets left, the shaders left and the bytes of WGSL left |
| The ids of an earlier app in the same process are not used: they count only while the shader named is declared, with as many bytes as the bloom's own. A later app's own shader of just that length at just that id would be taken for the bloom's, and `gfxBloom` would then draw with it | `levelsMade` (`std/gfx/bloom.ts`) | "a second app has no bloom until its own setup"; the mutants of the app's own shaders and the length of the app's shader |
| A frame that asks for a bloom it cannot have is not drawn: with no setup, from a source that is unknown, has no colour or is the bloom's own, with a threshold that is not 0 to 65504, or with too few draws left | `gfxBloom`, `level` (`std/gfx/bloom.ts`) | "gfxBloom with no setup answers -1 and leaves the frame not ready", "gfxBloom refuses its own first and last levels", "gfxBloom refuses a source that is not declared or has no colour", "gfxBloom takes a threshold of 0 to 65504", "gfxBloom without its draws left answers -1 and leaves the frame not ready"; the mutants of a bloom with no levels, marking the frame not ready, a source below 0, its own last level as a source, a threshold that is no number, the least and the most threshold, and a pass down and a pass up that is refused |
| The bloom writes the uniforms of its own draws and not the program's | `level` (`std/gfx/bloom.ts`) | "gfxBloom keeps the program's uniforms, and only its first level takes the threshold"; the mutant of the draw's own uniforms |
| In a scene at least 16 pixels wide, no tap reads past the last texel this frame drew, where a scaled target still holds an older frame, and a source of a fixed size is read whole | `lastDrawn`, `level` and `tap` in `SCREEN` (`std/gfx/bloom.ts`) | "a tap stops at the last texel drawn, at every size, scale and render divisor tried", "a bloom of the scene stops at the last pixel drawn", "a source of a fixed size goes whole into the part of a level drawn"; the mutants of the slack of a width, the slack of a height, the slack of a render divisor, the one texel drawn at least, the scene's own scale, the whole of a fixed source and the share of a fixed source |
| What is drawn is the glow of a second implementation, in JavaScript, within 256 of 65535 | `DOWN`, `UP` (`std/gfx/bloom.ts`) | the checks that open "natively, the glow of", "natively, a resize makes each level once more" and "in the browser, the glow of a 128 by 72 source at 5 levels is the reference's" |

These have no mutant that fails a check:

- The bounds on an index into a table of `nish/gfx/pass`: in `levelsMade`, on
  `up` and `at`; in `gfxBloom`, on `levels` above 5 and on `first`; in
  `level`, on `source`, `row`, `draws` and `at`; and the second half of each
  loop's condition. The compiler needs them to prove the index, and no id
  reaches them.
- The first level in the range of the bloom's own ids that `gfxBloom` refuses
  as a source: a pass already refuses to read the target it draws.

## The courtyard demo (WP113 S7)

`examples/gfx/demos/courtyard.ts` is a program on `nish/gfx`. It adds no new
attack surface of its own: it brings no shim and no `std/` code. Its WGSL is the
demo's own (`courtyard-scene.ts`), joined to the strings of `nish/gfx/wgsl`, and
the [bloom's](#bloom-in-two-calls-wp113-s6). It draws its brick, tile, stone and
metal from noise at the start.

Beside the program its pages load one file, the picture on its sign, from a path
written in the source; [gfx-picture.md](gfx-picture.md) holds what such a load
may do. Without the sign's file it draws the board of the sign plain and
everything else as before: "gfx: the courtyard run where its sign's file is not
draws every object, and loses its sign to bare stone and nothing else", and its
twin in the browser.

The input it reads is the harness's flags, its own `--cull-off`, `--play`,
`--frame-ms`, `--scale`, `--held`, `--held-each`, `--grid` and `--rgba`, and the
window's size, pointer, wheel, touches, focus, close request and two keys (F1
and Escape). Its own bounds are below. Each row's check failed against the
mutant it names, which was run in a scratch copy of `examples/gfx/demos/`.

| Bound | Where | Check that fails without it |
| --- | --- | --- |
| `--frame-ms` takes milliseconds, more than 0 up to 1000; a value out of that range, not a number, or missing exits 2 before the GPU opens | `courtyardRunFrameMs` (`examples/gfx/demos/courtyard-run.ts`) and the flag loop (`examples/gfx/demos/courtyard.ts`) | "gfx: courtyard --frame-ms X is refused with its reason", once each for `0`, `-5`, `1001`, `x` and with no value. With the range test removed, a copy opens the GPU for the first four |
| `--scale` takes a number from 0.5 to 1; a value out of that range, not a number, or missing exits 2 before the GPU opens | the flag loop (`examples/gfx/demos/courtyard.ts`) | "gfx: courtyard --scale X is refused with its reason", once each for `0.4`, `1.1`, `x` and with no value. With the range test removed, a copy opens the GPU for all four |
| `--play` takes at most 80 events of five numbers, each within 100000 of 0 and each kind a whole number from 0 to 7; anything else exits 2 before the GPU opens | `courtyardRunPlay` (`examples/gfx/demos/courtyard-run.ts`) | "gfx: courtyard --play X is refused with its reason", once each for a part of an event, an empty number, a blank one, `x`, 100001, -100001, kinds `-1`, `8` and `0.5`, 81 events and no value. A copy without the range, kind, first-character, whole-event or count test takes the lists that test refuses |
| A frame moves the camera no further than one of 1/20 of a second does, so a hitch is one short step | `courtyardStepOf` (`examples/gfx/demos/courtyard-camera.ts`) | "gfx: a frame of a second moves the courtyard's camera as one of 50 ms does", which fails with the clamp removed |
| The camera's goal stays from 0.1 to 0.95 of a radian up and from 6 to 12 units out, whatever a drag, a pinch or the wheel asks | the two clamps in `courtyardCameraStep` (`examples/gfx/demos/courtyard-camera.ts`) | "gfx: in the courtyard a long drag down and the wheel up stop at the highest, nearest view" and its twin for the lowest and farthest; both fail with either clamp removed |
| A press on a sphere that a block hides chooses nothing | `hidden` (`examples/gfx/demos/courtyard-run.ts`) | "gfx: a click on a courtyard sphere past a block chooses it, and one on the block before it does not", which fails with `hidden` answering false |
| A button or a finger that is down when the window loses focus turns nothing after and chooses nothing. The hosts send its release first and the focus record second, in the same frame, so a finger's tap waits until the frame's records are read, and a mouse click of such a frame is not read at all | `tapEnded`, `letGo` and `follow` (`examples/gfx/demos/courtyard-run.ts`) | "gfx: in the courtyard X chooses none", played in the hosts' order. For X "a finger held on a sphere while the window loses focus" and the same "and has it back in one frame", it fails when a release chooses at once and when `letGo` keeps the tap. For "a button pressed on a sphere in the frame the window loses focus and has it back", it fails when `follow` does not look at the loss. For a button held through the loss, and a finger whose release is never read, it fails with the call of `letGo` removed |
| A finger pressed while the window is not in front chooses nothing, and neither does a button pressed in a frame that ends with the window still not in front | `follow` and `touch` (`examples/gfx/demos/courtyard-run.ts`) | "gfx: in the courtyard a button pressed on a sphere while the window is not in front chooses none" and its twin for a finger; each fails with its own test of the focus removed |

These are read from the code and have no mutant that fails a check:

- What the last frame before a loss of focus can still choose. A person's own tap
  or click that ends in that frame has the records of a held one, so the demo
  drops it, except a tap that a second finger's press follows before the focus
  record: the press settles the tap, and it chooses.
- A button pressed while the window is not in front, when the focus comes back
  later in that same frame. The demo reads the mouse once a frame, after the
  focus, so the press counts and its click can choose.
- The bounds on each index into the demo's tables. The compiler needs them to
  prove the index, and no input reaches them.
- The picture when `gfxBloom` answers -1: the last pass then adds no glow and
  binds the scene's own target in its place, so it never samples target -1. No
  device of the tests refuses the bloom.

The frame itself is checked, not trusted. "gfx: the courtyard's first frame
matches tests/gfx/grids/courtyard.txt" holds it on a grid, within 8 a cell. The
images, the bumps, the light, the shadow and the bloom each have a copy with
only that part taken out ("gfx: a courtyard with X fails for its Y and nothing
else"): the copy fails the probe of its own part and passes the others.

Culling has no picture of its own to lose, so its checks compare the drawn
count with the total, and the r, g and b bytes of two pairs of pictures. The
culled picture is held to the picture of every object within a bound, no byte
more than 8 apart and no more than 110 pixels different, because CI's Metal
device draws up to 54 of them differently when a draw has fewer instances.

The picture of every object is held to the last bit to one that submits as many
instances with the culled ones moved out of sight. "gfx: a courtyard with one
small object in view never drawn is neither picture of the whole" shows that
both comparisons see an object the culling should have kept.

"gfx: the browser's courtyard is the native one within its device's rounding"
holds the browser's frame to the native one: no pixel more
than 160 apart, a mean of at most 1.3 over the r, g and b bytes, and at most 2%
of pixels more than 12 apart. Between SwiftShader and lavapipe the mean was 0.98
and the share 0.31% with Mesa 25.2.8, and 0.74 and 0.45% with Mesa 26.2.4.

## Findings

| ID | Severity | Where | Finding | Status |
| --- | --- | --- | --- | --- |
| GFX-1 | Low | `nishgfx_bind_group_desc_buffer` (`nish-gfx.c:1712`) | A bind group entry of size 0 reached wgpu-native as 0. wgpu-native panicked ("invalid size", `src/conv.rs`), and because its panic cannot unwind across the C ABI the process aborted. A program could stop itself with one ordinary argument. | **Fixed.** Size 0 now means the rest of the buffer (`WGPU_WHOLE_SIZE`), as it already did in `nishgfx_pass_set_vertex_buffer`. "gfx: a bind group entry of size 0 binds the rest of the buffer instead of aborting the process" aborted before the fix and passes after it. |
| GFX-2 | Low | `nishgfx_adapter_request` (`:1019-1026`), `nishgfx_device_request` (`:1211-1215`), `nishgfx_offscreen_read` (`:2328-2332`), `buffer_read` (S11, `:2516-2519`; its page side is GFX-14) | A request wgpu-native has not answered after 1000 rounds of `wgpuInstanceProcessEvents` aborts the process. The pending callback still points at a stack frame, so returning would let a late answer write into freed stack. The abort is the safe exit, but it is a stop no caller can catch. | **Open.** Untested: no driver here leaves a request unanswered, and no test provokes one. |
| GFX-3 | Low | every call into wgpu-native | wgpu-native validates through its error callback, but some malformed input panics instead (`nm` shows `handle_error_fatal` in `libwgpu_native.a`), and a panic aborts the process. The shim screens the inputs it knows reach a panic (GFX-1, the offscreen sizes, the builder caps, and a null bind group or vertex buffer, which `nishgfx_pass_set_bind_group` and `nishgfx_pass_set_vertex_buffer` (`:2025-2047`) ignore instead of passing on); it cannot list the ones it does not know. | **Open.** Each one found is screened in the shim and gets a triangle line, as GFX-1 did. |
| GFX-4 | Low | `gfxFingerprint` (`src/driver/run-cache.ts:705`) | The run cache keys a graphics build by the shim's sources, the prefix path and its `.fetched` stamp, not by the archives' bytes. A prefix whose `libSDL3.a` or `libwgpu_native.a` is replaced without a new stamp keeps the cached binary linked against the old ones. | **Open.** Hashing the archives costs tens of megabytes a run. `scripts/fetch-gfx.sh` always writes a new install and stamp, so this needs a prefix edited by hand. |
| GFX-5 | Low | `nishgfx_device_release` (`:1229-1239`), the callbacks' userdata (`:1201`, `:1203`) | The device-lost and uncaptured-error callbacks hold the device struct, and `nishgfx_device_release` frees it after one round of events. wgpu-native keeps the device alive while any object made from it lives, so a buffer, pipeline or pass used after its device is released can fire a callback into freed memory. `nish-gfx.h` tells the program to release a device's objects first, a surface before its window and the instance last (`nish-gfx.h:491-493`, `:271-272`, `:242-243`); nothing enforces any of it. In std/gpu, `GpuContext` closes its surface, device, adapter, instance and window in that order, and a handle opened with `using` after its context in one scope closes before it. But the compiler does not tie a handle to the context it was opened on: a function that opens a `GpuContext` with `using` and returns `createBuffer(gpu, …)` compiles, and its caller holds a `Buffer` whose device is released. | **Open.** Untested: no check uses an object after its device. Counting a device's live objects, or giving the callbacks a block that release only disconnects, would close it at the shim; a compiler rule that a handle opened from another's field may not outlive it would close it for std/gpu. |
| GFX-6 | Low | `GpuContext.endFrame`, `GpuContext.lost` and the factories (`std/gpu/*.ts`), `nishgfx_device_lost` | A lost device is meant to reach a std/gpu program as an `Err` of kind `GPU_ERROR_DEVICE_LOST`, and every factory refuses to open on it. Nothing here loses a device, so neither path has run. | **Open.** Untested: lavapipe does not lose a device on request, and wgpu-native v29 has no call that forces a loss. |
| GFX-7 | Low | `HostTable` (`runtime/page.mjs`), every `nish/page/gpu` table | A freed slot is reused with no generation tag, so a handle the program kept after releasing its object names whatever object takes the slot next, of the same kind, instead of throwing. Read from the code, not checked: std/gpu's handle classes close with `using`, which ends the binding that holds the handle, so a std/gpu program keeps one only through a path no check covers; a module that declares the host functions itself can keep one freely. | **Open.** Untested: no check reuses a slot through a stale handle. `runtime/page.mjs` is shared with `nish/page` and outside this stage; a generation in the handle's high bits would close it. |
| GFX-8 | Low | `runGpu` (`runtime/page-gpu.mjs`) | A load, entry or wait that threw left the device `runGpu` had requested open: no caller held it, so nothing could destroy it. | **Fixed.** `runGpu` destroys the device before the throw is passed on. "gfx: nish/page/gpu's runGpu destroys the device when the load, the entry or the wait throws" fails before the fix and passes after it. |
| GFX-9 | Low | `GpuPipelineDesc` validation (`std/gpu/pipeline.wasm32.ts`), `RenderPass.drawFrom` (`std/gpu/frame.wasm32.ts`) | The `wasm32` copies of std/gpu's step and first-vertex/first-instance guards were run by no check. Removing either left the gfx section green, because `nish/page/gpu` refuses the same values with a queued validation error instead of the `GPU_ERROR_USAGE` the native build answers. A program built for `wasm32` would then have read a later device error instead of an `Err` at the call. | **Fixed.** `tests/gfx/web-guards.ts` runs both guards for `wasm32` under Node, through `tests/gfx/web-guards.mjs`'s host, which records every step and first index std/gpu passes and refuses none. "gfx: wasm32 std/gpu answers GPU_ERROR_USAGE for a pipeline of step 3 and passes no step but 1 and 2 to a host that takes any" fails with the step guard removed, and "gfx: wasm32 std/gpu answers GPU_ERROR_USAGE for a draw from first vertex or first instance -1 and passes no first past 2^31 to a host that takes any" with the first-index guard removed. |
| GFX-10 | Low | `event_take`, `nishgfx_event_read`, `nishgfx_events_wait`, `nishgfx_window_set_fullscreen`, `nishgfx_display_refresh_millihz` (`runtime/gfx/nish-gfx.c`) | The pad slots (0 to 3 for SDL's joystick id, a duplicate add, no free slot, a slotted removal), the dropped touch event when `SDL_GetWindowSizeInPixels` fails, the masks on `event_read`'s `out[2]`, `out[3]`, `out[8]` and `out[9]`, and the three functions named are read only from the code ([What reaches the shim from outside](#what-reaches-the-shim-from-outside)). | **Open.** Untested: the bundled SDL has no virtual joysticks, no check makes the size query fail, the four masks see no value wider than they keep, and the triangle has no display mode or wait to drive. |
| GFX-11 | Low | `startGfx` (`runtime/page-gfx.mjs`) | A canvas whose context, configure or renderer threw after `startGfx` had requested its device left that device open, with no caller holding it. | **Fixed.** `startGfx` destroys the device before the throw is passed on, as `runGpu` does (GFX-8). "gfx: nish/page/gfx's startGfx destroys the device it asked for when the canvas fails before the game runs, and rethrows" fails without it. Since WP111 S6 the device is asked for before the module arrives, so a load can fail first: it rejects at once and destroys the device when that arrives, and an adapter that rejects by then is awaited by nobody and reported nowhere. "gfx start: a failed load rejects before the adapter answers, and destroys the device that arrives later, once" and "gfx start: an adapter that rejects after a failed load is no unhandled rejection" fail without it. |
| GFX-12 | Low | `GfxNative.presentMode` (`std/gfx.ts`), `ScaleController.side` (`std/gfx/scale.ts`) | Two bounds are read only from the code: `presentMode` answers 0 for a mode the shim reports past `GFX_PRESENT_MAILBOX` (4), and `side` holds a surface side past 16384 to 16384, which keeps the scene target within the 16384 `nishgfx_offscreen_create` takes. A window the scene target cannot match (a side past 16384, or 0 while minimized) gets a null target, and `runApp` draws its frames on the direct path rather than an upscale with binding 1 unset (`scaled` in `std/gfx.ts`). The `stale` guard compares the target with the last drained size, so a resize made after the drain and before the surface acquire draws one frame at the old size, stretched; the next drain remakes the target. | **Open.** Untested: wgpu-native configures no mode past Mailbox, no window here is wider than 16384 pixels or minimized, and no check here can time a resize between the drain and the acquire. |
| GFX-13 | Low | `runApp` and `gfxTakeRefresh` (`std/gfx.ts`), `nishgfx_display_refresh_millihz`, `NISHGFX_EVENT_DISPLAY_CHANGED` (`runtime/gfx/nish-gfx.c`) | `runApp` reads the display's refresh rate at the loop's start and again when the window moves to another display, sets `App.refreshHz` and hands it to `ScaleController.setRefresh`, so dynamic resolution budgets against the display's frame time instead of 60 Hz. Xvfb and SDL's offscreen and dummy drivers all report 0, so no window here shows a nonzero rate or a display change: "gfx: App.refreshHz reports the display's refresh rate, or 0 where it reports none, the same with dynamic resolution and without" passes with the feed removed. The mapping itself, from a reported rate in thousandths of a hertz to the rate and budget the controller aims at with 0 as the 60 Hz fallback, is `gfxScaleRefreshHz` and `gfxScaleBudgetMs` in `std/gfx/scale.ts`, checked with no GPU by "gfx: nish/gfx/scale: a display reporting 0 mHz is budgeted at 60 Hz, one reporting 144000 at 144 Hz, and the 144 Hz budget is the tighter" (it reads `refresh none 0` without the fallback); what stays untested is the wiring, the call at the loop's start and the `NISHGFX_EVENT_DISPLAY_CHANGED` path. Separately, the sRGB check catches the old decode in the upscale but not an RGBA8 scene target with the pass-through upscale, which reads the same opaque mid-grey (188 against 187); that pairing differs only in how dark tones quantise. | **Open.** Untested: a display that reports a rate, or a second display, would drive both paths; a ramp of dark greys would tell the two scene formats apart. |
| GFX-14 | Low | `runGpu` and `gpuBufferRead` (`runtime/page-gpu.mjs`) | GFX-2's page side. `runGpu` waits for the reads the entry started with `Promise.all` and no bound, so a map the browser never settles hangs it, where the shim aborts. The set it waits on is copied once, after the entry returns, so a read started later, by the `after` export, is not waited for. A read the program never takes stays in the host's `reads` list for the host's life. | **Open.** Untested: no browser here leaves a map unsettled, and no check starts a read from `after` or leaves one untaken. |
| GFX-15 | Low | `gfxTargetScaled` (`std/gfx/pass.ts`), `gfxPassSceneSize`, the scene that `runApp`'s loop makes again for a new window size and `GfxPassTargets.resize` (`std/gfx.ts`), `nishgfx_offscreen_resize` (`runtime/gfx/nish-gfx.c`) | A target declared with `gfxTargetScaled` follows the scene's size, so a window resize makes it again, with the bind groups that sample it; one of a size of its own is kept with what it holds. `tests/gfx/checks/shadow.js` resizes an offscreen run natively and reads the frame drawn after it from a shadow map drawn before it, and replays a canvas resize to a fake device on the page. No check resizes a real window with passes declared. The trails demo declares six scaled targets (gfx-neon-trails S4), and "gfx: one resize of trails.ts remakes 7 textures past the runner's own, its scene target's colour and depth and its five bloom targets, and no buffer" counts what an offscreen run's resize makes again; no mutant fails it and it reads no pixel drawn after the resize. `tests/gfx/checks/bloom.js` does read them, natively and offscreen, for the bloom's targets. The resize driver `tests/gfx/checks/perf.js` uses (`tests/gfx/resize-x11.c` under Xvfb) reads pixels from `tests/gfx/scale-window.ts`, which declares no passes, and the demo harness has no window mode that driver can read. | **Open.** Untested: no gfx check that declares passes resizes a real window. |
| GFX-16 | Low | `gfxPassesDrawable` (`std/gfx.ts:5574`), `GFX_MAX_TARGET_SIDE` (`std/gfx/pass.ts`) | Two things are read only from the code. The native replay checks each record again before it draws (a shader the table holds as usable, a target it has, a uniform slot and the counts), behind the recording's own refusals: no check reaches it with a record the recording let through, so removing it leaves the section green. And a target side is held to 16384, the shim's own limit, not the adapter's: an adapter whose `maxTextureDimension2D` is lower (WebGPU's default is 8192) refuses a larger target as a device error, not as a -1 from `gfxTarget`. `nishgfx_pass_set_viewport` (`runtime/gfx/nish-gfx.c`) sets no viewport for a null pass, a negative corner, a side not above 0, or NaN, and `gfxShaderError`'s test of the shader's state answers `""` for a declared shader that compiled, whose message bytes are zero in any case, so removing that test changes nothing a check sees. `BindGroup.bindTarget` (`std/gpu/texture.ts:274`, and its `wasm32` copy) answers `GPU_ERROR_USAGE` for a target with no texture; nish/gfx never hands it one, and no check does. A game with neither a `scene` nor a `post` hook makes no pass resources: `GfxPassKit` (`std/gfx.ts:1118`) and, without dynamic resolution, the scene target's sprite pipeline are made only when `hooks` (`:1095`) is true, and the page skips `createGfxPasses` the same way (`startGfx`, `runtime/page-gfx.mjs`), but no check counts the resources a hookless game makes, so making them for every game leaves the section green. | **Open.** Untested: the replay's re-check is defence in depth, no adapter here has a limit below 16384, and no check counts a hookless game's pass resources. |
| GFX-17 | Low | `GfxPassGroups.groupFor` (`std/gfx.ts:4953`) | The replay caches 16 bind groups, keyed by the targets, storage, depth and images a draw binds, and takes a slot round robin on a miss. A frame whose draws bind more than 16 distinct sets (17 meshes, each with an image of its own) makes a group for each miss, up to one a draw, 512 a frame (64 before WP114), every frame: a GPU object made and dropped per draw, which `gfxPassGroupsRebuilt` counts. It is bounded (512 a frame, each released before its slot is reused) but not free, and no check binds more than 16 sets in a frame, so the size 16 is pinned by no check. | **Open.** Recorded: the count is the program's to read. |
| GFX-18 | Low | `GfxPassCompute` (`std/gfx.ts:4193`), `buildPassComputes` (`runtime/page-gfx.mjs`) | A compute shader whose WGSL compiles but declares a binding the fixed layout does not have (a storage past the declared count, a read_write storage at 6 in a render shader, a uniform block at another binding) fails at pipeline creation, as a device error rather than a compile error. Both replays drain that error into the shader's message and mark it dead, as they do for WGSL that does not compile, so its dispatches are refused. Read only from the code: the checks give a shader that does not compile, never one that compiles against the wrong layout. | **Open.** Untested: a check that declares one storage and dispatches a shader reading binding 1 would reach it. |
| GFX-19 | Low | `GfxPassStorages` (`std/gfx.ts`), `buildPassStorages` (`runtime/page-gfx.mjs`), pass-layout entry 6 (`pass_storage_stages`, `runtime/gfx/nish-gfx.c:1519`; `passStorageStages`, `runtime/page-gfx.mjs`) | Two paths no check reaches. A storage the device refuses to make, within the recorder's caps, refuses every storage on both sides, so the compute shaders are dead with `GFX_COMPUTE_NO_STORAGE` and the run goes on; no device here refuses one, so that path, natively and on the page, is read only from the code. And the pass layout's read-only storage at binding 6 is seen by the vertex and the fragment stage, less each one whose `maxStorageBuffersInVertexStage` or `maxStorageBuffersInFragmentStage` is 0 (WebGPU's compatibility mode allows either), so on such an adapter the layout is still made and only a shader that reads the storage in that stage is refused. Both stages reading it is checked: the draw of `tests/gfx/passes-compute.ts` reads the storage in its fragment stage too, and with entry 6 seen by the vertex stage alone the native grid reads back black, `unready 3`, and the page counts `unready 4`, failing "gfx: natively, the instanced additive draw of the stepped storage reads back as tests/gfx/grids/passes-compute-native.txt" and "gfx: nish/page/gfx draws 4 frames or more of tests/gfx/passes-compute.ts with no device error, and only the two refused frames not ready". The page's limit gate is checked by "gfx: the page's pass layout shows its storage to both stages, less each one the device's limits allow no storage buffer in"; the native gate, which reads the same two limits from `wgpuDeviceGetLimits`, is read only from the code, since no adapter here reports either as 0. | **Open.** Untested: no adapter here refuses a storage within the caps, and the native limit gate has no adapter that reports a 0 to reach it. |
| GFX-20 | Low | the splat's and the sprites' hue, and the sprites' fragment (`examples/gfx/demos/particles-kernel.ts:494-495`, `:623-624`, `:633` at commit `0bb0f638a`, before WP101 S8 deleted the file) | Two fixes to the draws came from Metal's grids, and no check here fails without them. A still particle takes the base hue through the `moving` select, because Metal's `atan2(0, 0)` gave a hue no other device did; and each 8-bit step is written a quarter step past k/255 (the `+ 0.25`), so a device that truncates the store keeps k. | **Closed.** The code is retired: WP101 S8 deleted the particles demo and `particles-kernel.ts`, and no gallery demo draws the splat, its hue or the sprites' fragment. |
| GFX-21 | Low | `startGfx`'s `device.lost` handler and `createGfxLoop`'s `workDone` gate (`runtime/page-gfx.mjs`) | The gate that holds `framesInFlight` frames unsettled waits on any `workDone` that does not settle, drawing nothing meanwhile. Whether a browser settles a lost device's `onSubmittedWorkDone` is unverified, so `startGfx` stops the game and passes the loss to `onError` when `device.lost` resolves while it runs; its own `stop()` destroys the device, which resolves `lost` too, and is told apart by the `stopped` flag; `fail()` reports in a `finally`, so a throw from `stop()` still reaches `onError` or the console. The handler is pinned by its source ("gfx: nish/page/gfx's startGfx stops the game and calls onError when the device is lost, unless it stopped first" and "gfx: nish/page/gfx's startGfx reports an error through onError or the console even when stop() throws"); nothing loses a device under a running game, and a device that is not lost but never settles its work, a browser fault, still holds the gate with no bound. | **Open.** Untested: no browser here loses a device on request; a fake device whose `lost` resolves under a started game, with a renderer stand-in, would drive the handler. |
| GFX-22 | Low | `nish_jobs_run` and `nish_wasm_replay` (`runtime/runtime-parallel.c`, `runtime/runtime-wasm.c`), `startWorkers` and the worker script (`runtime/page-gfx.mjs`) | Read only from the code. The page's main thread may not block (`memory.atomic.wait32` throws there), so a region's caller spins until its pieces are done, with no bound: a worker that stops without finishing a piece and without a panic the runtime records (its Worker terminated from outside) hangs the frame. A panic on a worker is recorded once and raised by the main thread's join (`nish_wasm_die`, `nish_wasm_replay`), and a trap no panic raised (a call past the wasm stack's own limit) marks the failure through `nish_worker_failed`. A recorded panic's replay is checked by the canary check (GFX-23); no check traps on a worker without a panic. `startWorkers` stops starting workers when `nish_thread_block` answers 0, terminates every worker it started when one fails to start, and the page terminates the pool when the game ends or fails; no check runs out of memory for a block, fails a worker's start, or counts live workers after `stop()`. | **Open.** Untested: a worker terminated mid-piece, a trap with no panic, and a pool asked for more blocks than memory holds. |
| GFX-23 | Low | `nish_worker_run` (`runtime/runtime-parallel.c`), `nish_thread_block` (`runtime/runtime-wasm.c`), `WORKER_STACK` (`runtime/page-gfx.mjs`) | A worker's 64 KiB stack is a block of the shared memory with the locked heap below it, and wasm has no guard page. The canary at its low end is read after each piece, so a piece that writes over that word panics "a worker's piece overflowed its stack" and the main thread raises it; but the heap is already written by then, and a frame that skips the word and writes below it corrupts the heap with no panic. The main thread's stack, laid out by wasm-ld, has neither a guard nor a canary. | **Open.** The canary is checked: "gfx-demos: raytrace.wasm stops with \"a worker's piece overflowed its stack\" once a worker's stack canary is overwritten" overwrites the word and reads the panic back. An overflow that skips the word is untested, and so is the main thread's stack. |
| GFX-24 | Low | the window's first size and mouse density (`nishgfx_window_open`, `event_take`, `runtime/gfx/nish-gfx.c`) | Read only from the code. The mouse is scaled by `SDL_GetWindowPixelDensity`, held to 1 when it reports a density not above 0 or past 16; no display here reports a density but 1, so the scaling and the hold run with no check that sees them. The C side's first size event is skipped when `SDL_GetWindowSizeInPixels` fails or answers a side of 0; `runApp`'s loop still pushes the surface's own size (`gfxTakeFirstSize`, `std/gfx.ts`) before `setup`, so the game reads that rather than 0. No check makes the query fail. `SDL_WINDOW_HIGH_PIXEL_DENSITY` and the density-scaled mouse apply to every window `nishgfx_window_open` makes, the `std/gpu` windows (`std/gpu/context.ts`, `std/gpu/sys.ts`) as well as `nish/gfx`'s, and no native check runs either at a density but 1. The page's side is checked: at a device pixel ratio of 2 in Chromium, the resize path through `startGfx` and `followResize`, and an offscreen readback after a resize (the bounds table above); a native window resized under a divisor, through `tests/gfx/resize-x11.c`, is not. | **Open.** Untested: a HiDPI display, a failing size query and an Xvfb resize of a divided scene would reach them. |
| GFX-25 | Low | `gfxDivided` (`std/gfx.ts`), `runApp` (`std/gfx.ts`) | Read only from the code. Natively the camera divides the scene by the divisor directly, and `gfxDivided`'s `ceil(side / divisor)` sizes only the pass replays' active area (their viewports), so its rounding is reached only by a game that records passes under a divisor at an odd side; no check does. A sprite-only game at an odd side does not reach it: a 65-wide scene at a divisor of 2 read back the same with `floor` in its place, so that check was not kept. Its other branch, the divisor of 1.0 taken when the scene target is not scaled, needs a side past the shim's texture limit or a minimized window, and no offscreen check reaches either. | **Open.** Untested: a passes game at a divisor of 2 in a window of odd side would reach the rounding. |
| GFX-26 | Low | `nishgfx_pad_rumble`, `rumble_window` (`runtime/gfx/nish-gfx.c`) | Untested: no pad is attached here, so no check reaches the native motor path. `nishgfx_pad_rumble` refuses a slot outside 0 to 3 and a strength outside 0..65535 or a negative time, answers 0 for a slot with no pad, and calls `SDL_RumbleGamepad`; std clamps every value before the call, so its own range checks are read only from the code. It rumbles the pads of the window `nishgfx_events_poll` polled last (`window_release` clears it), so a program with two native windows rumbles the pads of whichever it polled last. | Open |
| GFX-27 | Low | `gfxWheelFixed` (`std/gfx/input.ts`), the wheel and focus cases of `event_take` (`runtime/gfx/nish-gfx.c`) | Two paths no check reaches. (`gfxWheelFixed`'s test that a delta is finite, once listed here as an equivalent mutant, is not one: without it an infinity reads as the clamp, and "gfx input: a mutant that drops the native wheel's NaN and infinity guard loses \"wheel nan 0 0\"" now fails on it.) The shim's `* 256` that turns SDL's wheel delta into the fixed-point word, and its translation of `SDL_EVENT_WINDOW_FOCUS_LOST` and `_GAINED` to kinds 17 and 18, are reached by no check: the native checks push window events straight into `gfxPushWindowEvent`, past the shim. | **Open.** Untested: a native window driven under Xvfb with a synthetic wheel and a focus change would reach the shim's two paths. |
| GFX-28 | Low | `GFX_FRAMEBUFFER_MAX_LENT` (`std/gfx/framebuffer.ts`), `nishPageGfxPresent` (`runtime/gfx/nish-gfx.c`), `lend` in `createGfxRenderer` (`runtime/page-gfx.mjs`) | Read only from the code. std's own cap of `GFX_FRAMEBUFFER_MAX_LENT` (960 x 8192 pixels) is backed by both hosts: the C lend refuses a frame past its texture's rows (`gfxLentRows`, at most 8192), the page's one past `FRAME_LENT_PIXELS` (the same 960 x 8192), and the copy path then refuses a frame past 960 x 540. Only "gfx: in a page, a mutant of nish/ui/app that makes no picture smaller lends nothing to a canvas past what the page takes" fails with the cap taken out: its page counts what std lends, in place of a host. The cap is WebGPU's guaranteed `maxTextureDimension2D` of 8192 rows of 960, which neither host raises: a 3840 x 2160 frame (8640 rows) is refused, and lending one needs a raised device limit or a frame texture wider than 960. The hosts' own bounds on a lent buffer sit behind std's: `gfxPresentPixels` refuses a side below 1 or past 16384, more than `GFX_FRAMEBUFFER_MAX_LENT` pixels, a side past the window and an array shorter than the frame before it calls, and passes the array's own `at` and `n`. So the C lend's refusal of a frame past its texture's rows, and the page's of more pixels than `n` or `FRAME_LENT_PIXELS`, an unaligned offset or a range past memory's end, are reached by no check: a module that calls the import directly with its own arguments would reach them, and std is the only caller. | **Open.** Untested: the hosts' own bounds. A wasm module calling `nish/page/gfx`'s `nishPageGfxPresent` with a range past memory, or a native call with more rows than the bound texture, would reach them. |
| GFX-29 | Low | `gfxAddSound`, `gfxStopSound` (`std/gfx/audio.ts`), `createGfxAudio` (`runtime/page-gfx-audio.mjs`), `nishgfx_audio_sound`, `nishgfx_audio_play`, `nishgfx_audio_stop` (`runtime/gfx/nish-gfx.c`) | Read only from the code. Two of std's guards are backed by a later bound, so a mutant that drops one leaves every check green and none is run: `gfxAddSound`'s count of sounds (backed by `at + 2 >= GFX_SOUND_TABLE.length`) and `gfxStopSound`'s range test (backed by `at < 0 \|\| at + 9 >= GFX_VOICE_TABLE.length`). So does `gfxAddSound`'s cap of a sound's length at the pool's (backed by the room test after it), which stays so the checker proves `start + length` fits. The two tests of the room left in the pool back each other in the same way, so their one mutant drops both. On the page, no check reaches a browser with no `AudioContext`, a constructor that throws, a `resume()` that rejects, a source that throws as it is made or started, storage with no audio tables, or a voice table shorter than 24 voices: each leaves the context null or suspended, counts the play as silent, or leaves the turn's plays unread, and no mutant drops those guards. The test for `createStereoPanner` is reached only with a panner: "gfx audio: once the context runs, a page play starts its own sound's samples with its gain and pan through the master gain" fails when the panned branch is dropped (its mutant, "the page voice's stereo panner", is in `tests/gfx/checks/audio.js`), but no check reaches a context with no panner, where the gain, or the filter after it, connects to the master directly. The busy-clear's `!stopped` test (`play` in `createGfxAudio`, `runtime/page-gfx-audio.mjs`, and `std/gfx.ts:6364` natively) has no mutant because dropping it changes nothing a game can reach: `gfxStopSound` (`std/gfx/audio.ts:253`) clears `busy` in the same step that records the stop, and a later play moves the voice's `play` past `stopped`, so a stopped voice is never busy. The C side's own range checks in `nishgfx_audio_*` sit behind std's, which clamp and refuse first, so no check reaches them; `nishgfx_audio_play`'s failed `SDL_PutAudioStreamData` path needs a device that refuses data and is not reached either, nor is `audio_open`'s close of a device that refuses the limit's callback, which leaves every play silent rather than unlimited. No check reads the page filter's `Q`, whose value makes its curve the shim's: "in Chromium, a 500 Hz cutoff keeps a sound's 200 Hz and takes its 6,000 Hz" holds over a wide range of it. No check reaches a sum past 4 made of opposite signs: SDL holds the sum as it adds each voice and the page holds the whole, so there the two differ, both below 1. The shim's filter, rate, gain and limit have no mutant run by the suite, which builds the shim once: each was reverted by hand and its check seen to fail. | **Open.** A page check under a stub with no `AudioContext` or a throwing one, and a native run against a device that refuses data, would reach the untested paths. |
| GFX-30 | Low | `nishgfx_pipeline_desc_depth`, `nishgfx_offscreen_create_depth`, `nishgfx_offscreen_read`, the depth states of `nishgfx_pipeline_create` and `nishgfx_pass_begin` (`runtime/gfx/nish-gfx.c`), `GfxPassPipeline` and `GfxPassTargets` (`std/gfx.ts`), `gfxPassSceneFormatKnown` (`std/gfx/pass.ts`), `passFormat` and the target remake (`runtime/page-gfx.mjs`) | Read only from the code, or evidenced by CI's native run with no mutant. The shim's depth states (compare `less` for a testing mode and `always` otherwise, the write only in `NISHGFX_DEPTH_TEST_WRITE`, the clear to 1.0, the depth loaded by a `GFX_LOAD_KEEP` pass, the `Depth24Plus` texture, the other compares, clears, bias and `Depth32Float` of "Depth formats, compares and bias" and the `RGBA16Float` colour format) are drawn by the native twins of the HDR column checks under lavapipe, and no check edits the shim to show one fails. Reached by no check on either backend: `nishgfx_pipeline_desc_depth`, which std no longer calls (it gives `nishgfx_pipeline_desc_depth_state` a format and a compare); `nishgfx_offscreen_read`'s -1 for an `RGBA16Float` offscreen, which has no readback buffer (the probes read the scene, never a wide target); `nishgfx_offscreen_create_depth`'s release of what it made when the depth texture or its view is null; the depth attachment remade at its colour's size when a target is resized (no probe resizes a deep target); `passTargetField`'s range tests on the target id (an integer from 0, under `PASS_MAX_TARGETS` and under the declared count), which no mutant drops: `passesDrawable` refuses a pass into such a target before any draw in it asks, so the frames of the depth checks cannot tell them from gone; and the scene never being `GFX_FORMAT_RGBA16F`, which `gfxPassSceneFormat` holds by falling back to `GFX_FORMAT_RGBA8` and the page by `passFormat`'s `wide` being false for the scene (no check asks for a wide scene). | **Open.** Untested: a shim mutant lane on a host with SDL3 and wgpu-native would cover the native states; a probe that resizes a deep target, one that reads back a wide offscreen, and a runner that asks for a wide scene would reach the rest. |
| GFX-31 | Low | `gfxStorageWrite`, `gfxUniform` (`std/gfx/pass.ts`), `gfxWriteDrawable`, `GfxPassStorage.write`, `countCreated` (`std/gfx.ts`), `nishgfx_queue_write_f32_first`, `nishgfx_device_created` (`runtime/gfx/nish-gfx.c`), `passesDrawable`, `replayWrites` (`runtime/page-gfx.mjs`), the gallery's card attribute (`examples/gfx/demos/build.mjs`) | What the storage-write, wide-uniform and pixel-ratio stage leaves with no failing check. (1) The native guards: `nishgfx_queue_write_f32_first`'s refusal of a first float past the array, `gfxWriteDrawable`'s second look at a WRITE record, `GfxPassStorage.write`'s copy, the 128-byte uniform block's size in the shim's layouts, and `nishgfx_device_created` with its saturation at the top of a `u32`, are run only by CI's `gfx` job on lavapipe, and no mutant removes any of them. (2) In the page's `passesDrawable`, the tests that a WRITE record's storage is a whole number of 0 or more and that its offset is a whole number are failed by no mutant: the compare against the storage table that follows refuses the same records. (3) The recorder's cap of `GFX_MAX_WRITE_FLOATS` is three tests, and only all three together were shown to matter. (4) `gfxUniform`'s index bound was not run with the bound removed: the program does not compile without it under the no-panic prover. (5) The recorder's refusals are evidenced by runs made once by hand, not by mutants in the check file, so a later edit that drops one is caught only by the browser checks named in the table, not by a mutant that proves those checks still bite. (6) `gfxStorageWrite`'s refusal when the frame's command list is full is reached by no check. (7) Closed by gfx-neon-trails S4: the trails demo's row sets `maxPixelRatio`, and "gfx-demos: index.html caps the trails card at a pixel ratio of 1.5, and no other card" reads the attribute from the built `demos/index.html`. (8) The page does not check that a write is recorded before the frame's dispatches; the recorder's refusal is the only guard. (9) That `gfxStorageWrite` allocates nothing is read from its IR by hand: two allocations put back failed no check, since a function's own arena bytes are released when it returns. | Open |
| GFX-32 | Low | `trailsDrawSetup`, `trailsScene`, `writeSegment` (`examples/gfx/demos/trails-draw.ts`), `main` (`examples/gfx/demos/trails.ts`), `examples/gfx/demos/web/trails.ts` | What the neon trails demo leaves with no failing check. (1) That a frame creates no GPU buffer or texture is checked over 30 frames, and no mutant of the demo fails that check: the runner makes objects only from what `setup` declared. (2) The count of what one offscreen resize remakes, 7 textures and no buffer, is failed by no mutant, and no pixel is read after the resize. (3) A step and a frame allocate: the step makes its action map and two tap regions anew (`mapOf`, `tapped`, `trails-run.ts`), and the frame its sprite batch, camera and font sprite, as the arena demo does; no `.ll` pin or check bounds what they allocate. (4) The cap of 32 trail segment writes a frame is reached by the ring check's catch-up, but no mutant removes it and no check fails without it; nor does one fail when a refused segment write is not sent again, when a row's offset is not a multiple of 32 bytes other than through the ring check's last offset, when a paused step counts as an idle one, or when a crash after a won round zeroes the score. (5) No check passes `--steps` or `--drive` a bad value. (6) The page's own `app.maxPixelRatio` is read by no check. (7) The browser compare allows 128 pixels more than 8 apart and 8 more than 128. | Open |
| GFX-33 | Low | `UiApp` (`std/ui/app.ts`), `examples/ui/todos.ts`, `examples/ui/hud.ts` | What the `nish/ui/app` runner leaves with no failing mutant. (1) Five things have no mutant: the `drawing` test in `UiApp.draw`, held by `tests/cases/ui_app_events` and `tests/cases/ui_app_frame`; the constructor's request for what is marked already, held by `ui_app_frame` alone; and the cut of the picture to the window, its presenting in each frame and the reuse of its buffer, held by `tests/cases/ui_app_present`. Each failed when its line was removed once by hand. (2) The two latency checks of the windowed run have no mutant of their own. (3) Nor do the two Chromium checks. (4) A change made in the program's `step` or `update` hook, or in its `draw` before `UiApp.draw`, asks for one frame more than it needs in a waiting app; no check counts it. (5) No mutant fails the idle check's 100 ms of CPU by itself: the one that does not wait also fails its counts of waits and frames. | Open |
| GFX-34 | Low | `gfxReadInput` (`std/gfx/input.ts`), called by `UiApp.draw` (`std/ui/app.ts`) | A program that uses `nish/ui/node` keeps, until it ends, memory that each frame should give back: about 1 KB of the arena for each call of `gfxReadInput`. The compiler frees a function's allocations when it returns only where it can prove that nothing stores them, and it gives up on that proof in a program where any module holds a reference in a module constant, as `std/ui/node.ts` does. So a window left open grows by about 1 KB for each frame an event causes, a mouse movement included: about 60 KB a second while the mouse moves at 60 frames a second. `UiApp.draw` skips the call when no event waits, so an idle app does not grow. A game that calls `gfxReadInput` itself on each step grows by about 1 KB a step, whether or not there is input. | **Open.** The fix is in `gfxReadInput`, which can reuse one `GfxInput`, or in the compiler's proof. |
| GFX-35 | Low | `make` (`runtime/page-gfx-image.mjs`), `gfxImage` (`std/gfx/image.ts`) | A browser that has no memory for a texture says so after the call that made it returned. `gfxImage` has answered an id by then, so a game in a page is not told: the browser logs the error and rejects each frame that samples the image. `gfxTarget` and `gfxMesh` answer the same way. The caps (64 images, 512 MiB) bound what one game asks for, not what the machine has left. | **Open.** A page would have to wait for the browser's answer before `App.setup` returned, or tell the game in a later frame. No check here runs a browser out of memory. |
| GFX-36 | Low | `runtime/page-gfx-text.mjs`, `keyDown` (`runtime/page-gfx.mjs`) | Thirteen guards of a page's text box have no failing mutant: a key of the box that is text is not also a key of the game (`isText`); the focus going between the canvas and the box does not count as leaving the game (`isNear`); the touch hint that lets a tap focus the box (`TOUCHED`); `autocorrect` and `autocapitalize` on a password's box; the box's text put back after an edit the program did not take (`restore`); telling the program again that a composition began or ended when the ring had no room for it (`isTold`); a U+FEFF at the front of a text kept, so that no place after it moves (`ignoreBOM`); an undo the browser starts from its menu (`historyUndo`); an edit the browser does not let the page cancel (`cancelable`); the rest after a composition (`REST_MS`); a press on the canvas that does not take the focus from the box (`mousedown`); the end of a key held with Command, which a Mac does not report (`metaKey`); and the focus going back to the canvas when a field is left (`after`). Text typed in the frame between the focus of the box and its first text is lost, and so is text typed in the same frame as a Tab from no field into the first one. | **Open.** Each needs a page whose browser is held between two events. A lost character is not taken by another field. |
| GFX-37 | Low | `surface_drop_frame` (`runtime/gfx/nish-gfx.c`) | The UI pass forgets a window's view when the window's frame is dropped, so a draw that comes after it is refused and does not use a released view. That is read from the code: the check "view-gone" holds the same rule for an offscreen target only, and no check opens a window to try it. `std/gfx` cannot reach it, because it names the view and draws on it in one call (`UiPass.submit`). | **Open.** |

## Trust model

- **The libraries.** `scripts/fetch-gfx.sh` downloads wgpu-native's release
  zip and SDL's source tarball over HTTPS. Before it reads either one, it
  checks the download against the sha256 the script pins (`fetch`,
  `scripts/fetch-gfx.sh:133-140`). It builds into a staging directory inside
  `build/gfx/` (`:147`). It renames an existing `build/gfx/<platform>/` aside
  into that directory, which the exit trap removes, instead of deleting it in
  place, then renames the new install in and writes the `.fetched` stamp last
  (`:190-192`). Both renames are on one filesystem. An interrupted fetch
  therefore leaves the old install with its stamp, nothing, or the new install
  without a stamp. The script reports an install as already there only when
  the stamp names the pinned versions and all five files `scripts/build.sh`
  requires are present (`installed`, `:105-111`), so anything less is fetched
  again: "gfx: scripts/fetch-gfx.sh fetches again over a stamped install that
  lacks include/ or any header, and accepts a whole one" fails when the header
  requirement is dropped. The rename order itself is read from the code: no
  check interrupts a fetch. `NISH_GFX_PREFIX` names an
  install made some other way, and `scripts/build.sh` trusts it as given:
  whoever sets it chooses the code that is linked.
- **The program.** A length the program passes is its contract.
  `nishgfx_queue_write` (`nish-gfx.c:1303`) checks only for NULL; `data` must
  hold `len` bytes. The binding `nish c-import` writes takes the array and
  `len` as two arguments, so a Nish caller that passes a `len` past its
  array's length hands wgpu-native a read past it.
- **Threads.** The error ring is locked (`:66`, `:81`), because wgpu-native
  may call its callbacks on its own threads. The event ring is not locked:
  SDL delivers events on the thread that polls, and a window is the program's
  to poll from one thread.
- **The window system.** On Linux, SDL `dlopen`s the Wayland or X11 client
  libraries at run time, and `nishgfx_surface_create` (`:785`) reads the
  display and surface pointers SDL hands back. It makes a surface only for
  the `wayland`, `x11` and macOS `cocoa` drivers, and refuses any other
  driver with a reported error (`:823-829`; "gfx: surface_create refuses a
  window on a video driver other than wayland, x11 or cocoa and reports
  why", on the offscreen driver).
  The window is made with an external graphics context (`:335`), so SDL
  loads no GL for it. When the swapchain is outdated or lost,
  `nishgfx_surface_acquire` reconfigures it at the window's pixel size and
  skips the frame while that size is 0 (`:946`), and
  `nishgfx_surface_configure` refuses a 0 side with a reported error
  (`:873-876`). Both are untested: CI has no window system to make a surface on.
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
- "gfx: scripts/build.sh and src/driver/run-cache.ts callsGfx select the shim by the same declare prefix". It reads both rules out of their source text, build.sh's `grep -Eq` pattern and run-cache.ts's `declaresPrefixed` with its type annotations dropped, and runs each on the same IR samples (the three modules above that declare no `@nishgfx_` function, and one that does), so it fails when an edit to either one changes an answer, or when it can no longer find a rule in the text.
- "gfx: every C symbol runtime/gfx/nish-gfx.c calls, less SDL's and wgpu-native's, is one src/capabilities/c-symbols.ts reserves"
- "gfx: tests/gfx/triangle.c draws a red triangle on a blue clear offscreen and reads it back"
- "gfx: the shim's image calls refuse an id, a side, a layer count, a format, a flag, a total, a rectangle and a length past their limits, a group an image that was not made, and all of them with no device lent"
- "gfx: offscreen_read refuses a buffer one byte short and leaves it untouched"
- "gfx: the device's error ring keeps 16 reports and counts the 4 past it as dropped"
- "gfx: a window's event ring takes 64 events in order and leaves the 6 past it with SDL for the next poll, dropping none"
- "gfx: an error message is kept to 255 bytes and drained to the caller's cap less its NUL"
- "gfx: the pipeline and bind group builders take 16 entries each and refuse the 17th"
- "gfx: a bind group entry of size 0 binds the rest of the buffer instead of aborting the process"
- "gfx: nishgfx_buffer_new builds a buffer from scalars that takes a write, and a bad usage is one validation report"
- "gfx: offscreen_create refuses 0 and 16385 a side and hands 16384 to the device"
- "gfx: a resize SDL reports below zero reaches the program as 0"
- "gfx: what is typed and what an input method makes reach the program as bytes, and a text the window has no room for is left out whole and counted"
- "gfx: text input starts for a field, starts again for the next, takes the cursor's place and stops"
- "gfx: the clipboard takes and gives 65536 bytes, and one more is refused whole, with dst untouched"
- "gfx: surface_create refuses a window on a video driver other than wayland, x11 or cocoa and reports why"
- "gfx: nish c-import binds every function runtime/gfx/nish-gfx.h declares"
- "gfx: a Nish program that calls nishgfx_instance_create links runtime/gfx/ with --link and gets an instance"
- "gfx: the shim refuses a texture side of 0 or 16385, a texture write of the wrong length, an unnamed filter, blend or step, and a 17th binding, takes the additive blend, of a texture or an offscreen target, and an offscreen target in a format but RGBA8"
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
sites. Its starter checks ("gfx: tests/gfx/game-starter-offscreen.ts links
and runs to 0", the four "gfx: examples/game-starter natively draws ..."
lines and the draw mutant) run the starter's game offscreen, as the
[nish/gfx](#nishgfx-over-stdgpu) section says.

`tests/gfx/checks/perf.js` and `tests/gfx/checks/bench.js` add the checks
the [performance layer](#nishgfxs-performance-layer-s9) section names: `gfx:
nish/gfx/scale: <rule>`, one for each of the 9 lines of `SCALE_LINES`, `gfx:
nish/gfx dynamic resolution: <rule>`, the present-mode checks under Xvfb, and
the sprite and idle budgets.

`tests/gfx/checks/passes.js` also adds the checks the
[HDR targets and depth](#hdr-targets-and-depth-gfx-neon-trails-s1) section
names: the four page checks of a depth frame with their four mutants, the
eight column checks of `tests/gfx/passes-hdr.ts` and its refusal check, each
"gfx: natively, ..." and "gfx: in the browser, ...", the ten browser page
mutants, and the two checks of `tests/gfx/passes-fwidth.ts` on each backend
("gfx: in the browser, a pass shader that calls fwidth compiles with no error
and every frame is drawn" and "gfx: in the browser, a line whose edge is
fwidth wide is lit at its centre, partly lit on its edge and dark away from
it").

`tests/gfx/checks/skin.js` adds the checks the [joints](#joints-wp114-s3)
section names, each "gfx skin: ...", with the mutants of `std/gfx/skin.ts`,
`std/gfx/pass.ts` and `runtime/page-gfx.mjs`.

`tests/gfx/checks/ui.js` adds the checks the
[nish/ui/app](#nishuiapp-wp92-s4) section names: the offscreen runs of
`examples/ui/todos.ts` and `examples/ui/hud.ts` with their mutants, the todo
list in a window under Xvfb and in the page driver, and both examples in
Chromium.

`tests/gfx/checks/text.js` adds the checks the
[nish/ui/text-input](#nishuitext-input-typed-text-and-the-clipboard-wp92-s13)
section names: the edit between two texts, twelve cases of a page's field in
Chromium with thirteen mutants of the page's text file, and a field in a window
under Xvfb that takes what is typed, composed and pasted.

`tests/gfx/checks/ui-shim.js`, `tests/gfx/checks/ui-gpu.js` and
`tests/gfx/checks/ui-page.js` add the checks the
[GPU painter](#the-gpu-painter-wp92-s14) section names: the calls of
`tests/gfx/ui-pass.c` on the shim under AddressSanitizer, both painters'
pictures natively and in Chromium, and module storage that is out of range
handed to the page's half, each with its mutants.

In section `security-scope`, "security-scope: refuses a file in no record's
scope (std/net, runtime/gfx) and a listed file a record now covers" checks
that a new `runtime/gfx/*.c` with no record row is refused.
