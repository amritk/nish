# runtime/gfx/

The C shim a Nish program draws through: `nish-gfx.h` and `nish-gfx.c`, a thin
synchronous layer over [wgpu-native](https://github.com/gfx-rs/wgpu-native)
(WebGPU) and [SDL3](https://libsdl.org/) (windows and input). Neither library
is vendored: `scripts/fetch-gfx.sh` downloads and pins them into
`build/gfx/<platform>/`, or `NISH_GFX_PREFIX` names an install made another
way.

| | wgpu-native | SDL |
| --- | --- | --- |
| Version | v29.0.1.1 | 3.4.20 |
| From | `wgpu-<platform>-release.zip` from <https://github.com/gfx-rs/wgpu-native/releases/tag/v29.0.1.1> | `SDL3-3.4.20.tar.gz` from <https://github.com/libsdl-org/SDL/releases/tag/release-3.4.20>, built by `fetch-gfx.sh` as a static library |
| SHA-256 | one per platform, in `scripts/fetch-gfx.sh` | `f3bb06f55bed9557227a700af2ea62e49497ebdf58037732a731a5fb3ef8581f` |
| Licence | MIT or Apache-2.0, at the user's choice; its `webgpu.h` is BSD-3-Clause (Copyright 2019-2023 WebGPU-Native developers) | zlib (Copyright (C) 1997-2026 Sam Lantinga) |

A binary that links the shim carries both libraries, statically, so whoever
ships it ships their notices too: SDL's zlib licence asks that its notice not
be removed from source distributions, and wgpu-native's MIT and Apache-2.0
terms ask that the notice travel with copies. Neither library's code is in
this repository, so neither is listed in `THIRD_PARTY_NOTICES.md`.

## The shim's rules

- `nish-gfx.h` is what `nish c-import` reads, and `NISHGFX_SIZE`,
  `NISHGFX_COUNT` and `NISHGFX_NULLABLE` mark its buffers and its nullable
  parameters. `nish-gfx.overrides.json` only keeps the macros of other headers
  out. Every parameter is a scalar, an opaque handle or a struct by pointer: no unions,
  structs by value, callbacks or variadics. It does not include `webgpu.h`.
- Every WebGPU request that answers through a callback is made synchronous
  with a bounded `wgpuInstanceProcessEvents` loop, never `wgpuInstanceWaitAny`
  or a timed wait.
- Errors are queued, never called back into Nish: each device and instance
  keeps a ring of 16 reports of at most 255 bytes, and counts the ones that
  found it full.
- Input reaches Nish as words, never as a struct: `nishgfx_event_read`
  writes one event as `NISHGFX_EVENT_WORDS` (11) integers into a buffer whose
  length it checks first. Keys, the mouse, touches (`NISHGFX_EVENT_TOUCH_*`)
  and gamepads (`NISHGFX_EVENT_PAD_*`, up to `NISHGFX_PADS` (4)
  connected at once) arrive this way; `nishgfx_events_wait` sleeps for one.
- A pipeline's vertex buffer steps per vertex or per instance
  (`nishgfx_pipeline_desc_step`); any other step is refused.
- Offscreen targets read back through rows padded to 256 bytes and copy only
  the unpadded rows into a buffer whose length is checked first. An
  offscreen target can also be sampled: `nishgfx_bind_group_offscreen` puts
  its view in a bind group, checked as `nishgfx_bind_group_texture` is.
- A dispatch's counts pass as given: `std/gpu` keeps each to 65535. A buffer
  read (`nishgfx_buffer_read`) copies through a staging buffer it maps with
  the same bounded wait, and refuses, before any GPU work, a range past the
  buffer, a length past `dst` or off a multiple of 4, and a buffer without
  CopySrc.
- `nishgfx_compute_pipeline_create_storage` lays a compute shader out for
  `std/gfx/pass.ts`: group 0, bindings 0 to `count - 1` read_write storage
  buffers (`count` 1 to `NISHGFX_COMPUTE_STORAGES`, 8) and binding 8 a
  64-byte uniform block at a dynamic offset. It refuses any other count and
  a null device, shader or entry.
- `nishgfx_compute_pass_set_bind_group_offset` binds a compute group with
  one dynamic offset, as `nishgfx_pass_set_bind_group_offset` does for a
  render pass: the plain `nishgfx_compute_pass_set_bind_group` passes no
  offsets, which that layout's dynamic uniform binding refuses. The offset
  is the caller's; `std/gfx` passes a uniform slot times 256 bytes.
- The pass layout's entry 6 is a read-only storage buffer both stages
  read, less a stage whose `maxStorageBuffersInVertexStage` or
  `maxStorageBuffersInFragmentStage` limit is 0 (`pass_storage_stages`);
  `std/gfx` binds a 256-byte placeholder there for a draw that binds no
  storage.
- A pipeline's blend is none, alpha, or `NISHGFX_BLEND_ADD`: source one,
  destination one, add, for colour and alpha alike.
- A window's surface presents in Fifo with vsync and, without it, in Mailbox
  where the surface offers it, then Immediate, then Fifo;
  `nishgfx_surface_present_mode` reports the mode it chose.
- `nishgfx_adapter_name` copies the adapter's device name (its description
  when the name is empty) into the caller's buffer: at most `cap - 1` bytes
  and a NUL, and -1 with nothing written for a null adapter, a null buffer or
  a cap of 0. `tests/gfx/harness-adapter.c` checks each bound.

- SDL sends typed text and an input method's text only between
  `SDL_StartTextInput` and `SDL_StopTextInput`, so `std/gfx` starts it when a
  text field takes the focus and stops it when none has it. The text of those
  events goes to the caller through one fixed buffer, whole or not at all.

The security record is [`docs/security/gfx.md`](../../docs/security/gfx.md).

## How it is linked

`scripts/build.sh` compiles every `*.c` here for a link whose IR declares a
`nishgfx_*` function, and for no other link, and adds `-lSDL3 -lwgpu_native`
with the platform's system libraries. A link that needs the libraries and
finds none fails with a message naming `scripts/fetch-gfx.sh`. `wasm`,
`wasm-host` and `wasi` builds refuse the shim.

`fetch-gfx.sh` builds SDL with its audio subsystem and the dummy driver; on
Linux with the PipeWire, PulseAudio and ALSA drivers, which SDL opens at run
time as it does its video clients, and on macOS through CoreAudio, so
`build.sh` adds the `CoreAudio` and `AudioToolbox` frameworks there. An
install made before audio was built in has an older stamp, and
`fetch-gfx.sh` rebuilds it. A machine with no audio device still links and
runs: every play is counted silent (`std/gfx/audio.ts`). The live stream
(`std/gfx/stream.ts`) is one more `SDL_AudioStream` on the same device, so the
volume and the limit reach it too. `tests/gfx.js` ("gfx") draws
`tests/gfx/triangle.c` offscreen and checks its pixels.

## Updating

1. Change the versions and SHA-256 pins in `scripts/fetch-gfx.sh` and the
   table above, then run `scripts/fetch-gfx.sh --force`.
2. Rebuild against the new `webgpu.h`; its structs are filled through its
   `WGPU_*_INIT` macros, so a field added upstream needs no change here.
3. Run `node tests/run.js gfx`.
