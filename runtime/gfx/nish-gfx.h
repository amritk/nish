/*
 * nish-gfx.h: the C surface Nish programs draw through.
 *
 * A thin, synchronous shim over wgpu-native (WebGPU) and SDL3. It exists so
 * that `nish c-import` can read it: every parameter is a scalar, an opaque
 * handle or a struct passed by pointer; there are no unions, no structs by
 * value, no callbacks and no variadics. A byte buffer is a `void *` or
 * `const void *` followed by its `size_t` length. WebGPU enum and flag values
 * cross as plain uint32_t, with webgpu.h's numbering. This header does not
 * include webgpu.h or SDL.h; only nish-gfx.c does.
 *
 * Errors never cross as callbacks. Every device-lost and uncaptured-error
 * report is copied into a fixed ring inside the device and drained with
 * nishgfx_error_next(); a report that finds the ring full is counted by
 * nishgfx_errors_dropped(). Failures before a device exists (no adapter, a
 * refused device) are queued on the instance the same way.
 *
 * Every declaration below carries a doc comment, which `nish c-import` copies
 * onto the binding it writes in std/gpu/sys.ts, and which the library
 * reference shows.
 */
#ifndef NISH_GFX_H
#define NISH_GFX_H

#include <stddef.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

/** A WebGPU instance: the root every surface, adapter and device is made from. */
typedef struct NishGfxInstance NishGfxInstance;
/** An SDL3 window, with the ring its input and window events queue in. */
typedef struct NishGfxWindow NishGfxWindow;
/** A WebGPU surface that presents frames into a window. */
typedef struct NishGfxSurface NishGfxSurface;
/** A WebGPU adapter: one GPU, or a software rasteriser, that devices are requested from. */
typedef struct NishGfxAdapter NishGfxAdapter;
/** A WebGPU device and its queue, with the ring its errors queue in. */
typedef struct NishGfxDevice NishGfxDevice;
/** A WebGPU buffer on a device. */
typedef struct NishGfxBuffer NishGfxBuffer;
/** A WebGPU shader module compiled from WGSL. */
typedef struct NishGfxShader NishGfxShader;
/** A render pipeline builder, freed by nishgfx_pipeline_create(). */
typedef struct NishGfxPipelineDesc NishGfxPipelineDesc;
/** A render pipeline: a shader's two stages, its vertex layout and one color target. */
typedef struct NishGfxPipeline NishGfxPipeline;
/** A bind group builder, freed by nishgfx_bind_group_create(). */
typedef struct NishGfxBindGroupDesc NishGfxBindGroupDesc;
/** A bind group: the buffers a pipeline's group of bindings reads. */
typedef struct NishGfxBindGroup NishGfxBindGroup;
/** A command encoder, freed when it is submitted. */
typedef struct NishGfxEncoder NishGfxEncoder;
/** A render pass on one color view, freed when it ends. */
typedef struct NishGfxPass NishGfxPass;
/** A texture view a render pass draws into: a surface's frame or an offscreen target. */
typedef struct NishGfxView NishGfxView;
/** A render target with no window, whose pixels can be read back. */
typedef struct NishGfxOffscreen NishGfxOffscreen;
/** The multisampled color and the depth of passes into a frame's own view, and the view they go through. */
typedef struct NishGfxWindowTarget NishGfxWindowTarget;
/** A sampled RGBA8Unorm texture and its view, written from bytes. */
typedef struct NishGfxTexture NishGfxTexture;
/** A texture sampler: its filter, clamped to the texture's edge. */
typedef struct NishGfxSampler NishGfxSampler;
/** A compute pipeline: one WGSL entry point and the layout derived from it. */
typedef struct NishGfxComputePipeline NishGfxComputePipeline;
/** A compute pass being recorded on an encoder. */
typedef struct NishGfxComputePass NishGfxComputePass;

/* Error kinds nishgfx_error_next() answers. */
/** No error was queued. */
#define NISHGFX_ERROR_NONE 0
/** A WebGPU validation error. */
#define NISHGFX_ERROR_VALIDATION 1
/** A WebGPU out-of-memory error. */
#define NISHGFX_ERROR_OUT_OF_MEMORY 2
/** A WebGPU internal error, or a failure of the shim's own. */
#define NISHGFX_ERROR_INTERNAL 3
/** The device was lost. */
#define NISHGFX_ERROR_DEVICE_LOST 4

/** The error ring's size, per instance and per device. */
#define NISHGFX_ERROR_RING 16
/** The longest message an entry keeps, without its NUL. */
#define NISHGFX_ERROR_MESSAGE_MAX 255

/* Event kinds nishgfx_event_next() answers. */
/** No event was queued. */
#define NISHGFX_EVENT_NONE 0
/** The window was asked to close. */
#define NISHGFX_EVENT_QUIT 1
/** A key went down: `button` is 1 for SDL's key repeat, else 0, and `dx` its scancode. */
#define NISHGFX_EVENT_KEY_DOWN 2
/** A key came up: `dx` is its scancode. */
#define NISHGFX_EVENT_KEY_UP 3
/** The pointer moved: `dx` and `dy` are the motion in 1/256 of the mouse's own pixels, whatever the density. */
#define NISHGFX_EVENT_MOUSE_MOVE 4
/** A mouse button went down. */
#define NISHGFX_EVENT_MOUSE_DOWN 5
/** A mouse button came up. */
#define NISHGFX_EVENT_MOUSE_UP 6
/** The wheel turned. */
#define NISHGFX_EVENT_WHEEL 7
/** The window's pixel size changed. */
#define NISHGFX_EVENT_RESIZED 8
/** A finger touched the window: `button` is its finger, `x` and `y` where. */
#define NISHGFX_EVENT_TOUCH_DOWN 9
/** A finger left the window. */
#define NISHGFX_EVENT_TOUCH_UP 10
/** A finger moved on the window. */
#define NISHGFX_EVENT_TOUCH_MOVE 11
/** A gamepad button went down: `key` is the pad's slot, `button` an SDL_GamepadButton. */
#define NISHGFX_EVENT_PAD_DOWN 12
/** A gamepad button came up. */
#define NISHGFX_EVENT_PAD_UP 13
/** A gamepad axis moved: `key` is the pad's slot, `button` an SDL_GamepadAxis, `dx` its value. */
#define NISHGFX_EVENT_PAD_AXIS 14
/** A gamepad was connected (`key` is its slot) or, with `button` 1, disconnected. */
#define NISHGFX_EVENT_PAD_CONNECTED 15
/** The window moved to another display, whose refresh rate may differ. */
#define NISHGFX_EVENT_DISPLAY_CHANGED 16
/** What covers the window's edges changed: nishgfx_window_safe_area() reads it. */
#define NISHGFX_EVENT_SAFE_AREA_CHANGED 25
/** Text was typed: `key` is how many bytes of it nishgfx_event_text copies. */
#define NISHGFX_EVENT_TEXT 26
/** An input method is composing: `key` as above, `x` and `y` the characters before its cursor and those it marks. */
#define NISHGFX_EVENT_TEXT_EDITING 27

/** The event ring's size, per window. */
#define NISHGFX_EVENT_RING 64
/** The words nishgfx_event_read() writes: kind, key, button, modifiers, x, y, dx, dy, width, height, age. */
#define NISHGFX_EVENT_WORDS 11
/** The gamepads a window tracks at once; a pad past them is not opened. */
#define NISHGFX_PADS 4

/* Blend modes nishgfx_pipeline_desc_blend() takes. */
/** The fragment's color replaces the target's. */
#define NISHGFX_BLEND_NONE 0
/** Straight alpha: src * srcAlpha + dst * (1 - srcAlpha). */
#define NISHGFX_BLEND_ALPHA 1
/** Additive: src * 1 + dst * 1, for colour and alpha both. */
#define NISHGFX_BLEND_ADD 2

/**
 * The color format of a target or a pipeline with no color attachment, in
 * place of a WGPUTextureFormat: no value webgpu.h assigns.
 */
#define NISHGFX_COLOR_NONE 0x100

/* Depth modes nishgfx_pipeline_desc_depth() takes. */
/** No depth attachment: the pipeline draws into a pass that has none. */
#define NISHGFX_DEPTH_NONE 0
/** A depth attachment the pipeline neither tests nor writes. */
#define NISHGFX_DEPTH_ATTACHED 1
/** A fragment is kept only where it is nearer than the stored depth. */
#define NISHGFX_DEPTH_TEST 2
/** As NISHGFX_DEPTH_TEST, and a kept fragment stores its depth. */
#define NISHGFX_DEPTH_TEST_WRITE 3

/* Cull modes nishgfx_pipeline_desc_cull() takes. A front face is wound counter-clockwise. */
/** Every triangle is drawn. */
#define NISHGFX_CULL_NONE 0
/** Triangles that face away are not drawn. */
#define NISHGFX_CULL_BACK 1
/** Triangles that face the viewer are not drawn. */
#define NISHGFX_CULL_FRONT 2

/* Step modes nishgfx_pipeline_desc_step() takes: WGPUVertexStepMode's values. */
/** The vertex buffer advances once a vertex. */
#define NISHGFX_STEP_VERTEX 1
/** The vertex buffer advances once an instance. */
#define NISHGFX_STEP_INSTANCE 2

/* Filters nishgfx_sampler_create() takes. */
/** The nearest texel. */
#define NISHGFX_FILTER_NEAREST 0
/** The four nearest texels, weighted, of the two nearest levels where a texture has levels. */
#define NISHGFX_FILTER_LINEAR 1
/**
 * A comparison sampler: how much of the four nearest depths the reference is
 * at or before. It is NISHGFX_FILTER_LINEAR with the bit 2 for the comparison;
 * 2 alone, a comparison of the nearest depth, is refused.
 */
#define NISHGFX_FILTER_COMPARE 3

/** The widest or tallest texture, offscreen target or sampled, in pixels. */
#define NISHGFX_TEXTURE_MAX 16384

/** The smallest uniform block binding 4 of the pass layout takes, in bytes: 32 floats, the widest block a shader on it declares. */
#define NISHGFX_PASS_UNIFORM_BYTES 128

/** The smallest uniform block binding 7 of the pass layout takes, in bytes: the 256 floats gfxFrameUniform fills. */
#define NISHGFX_PASS_FRAME_BYTES 1024

/** The smallest uniform block binding 15 of the pass layout takes, in bytes: the 1,024 joints of 12 floats `nish/gfx/skin` poses. */
#define NISHGFX_PASS_JOINT_BYTES 49152

/** How many modules a device keeps for nishgfx_shader_shared(): one per nish/gfx shader. */
#define NISHGFX_SHARED_SHADERS 32

/** The textures nishgfx_ui_open() keeps: 0 is the glyph atlas, the rest are pictures. */
#define NISHGFX_UI_TEXTURES 16
/** The bytes one quad of nishgfx_ui_quads() takes: eight attributes of four floats. */
#define NISHGFX_UI_QUAD_BYTES 128
/** The most quads nishgfx_ui_open() makes room for. */
#define NISHGFX_UI_QUADS_MAX 65536
/** The most bytes of uniforms nishgfx_ui_open() makes room for: the binding WebGPU promises. */
#define NISHGFX_UI_FRAME_MAX 65536
/** The most batches one nishgfx_ui_draw() draws. */
#define NISHGFX_UI_BATCHES 256

/** nishgfx_device_created()'s kind for the buffers a device made. */
#define NISHGFX_CREATED_BUFFERS 0
/** nishgfx_device_created()'s kind for the textures a device made. */
#define NISHGFX_CREATED_TEXTURES 1

/** The most read_write storage buffers nishgfx_compute_pipeline_create_storage() lays out. */
#define NISHGFX_COMPUTE_STORAGES 8
/** The binding of the uniform block in nishgfx_compute_pipeline_create_storage()'s layout. */
#define NISHGFX_COMPUTE_UNIFORM_BINDING 8

/** One input or window event. Fields a kind does not use are zero. */
typedef struct NishGfxEvent {
  uint32_t kind;      /* NISHGFX_EVENT_* */
  uint32_t key;       /* SDL keycode, for KEY_DOWN and KEY_UP */
  uint32_t button;    /* 1 left, 2 middle, 3 right, for MOUSE_DOWN and MOUSE_UP */
  uint32_t modifiers; /* SDL_Keymod bits, for keys */
  float x, y;         /* pointer position in window pixels */
  float dx, dy;       /* what a kind measures: see nishgfx_event_read() */
  uint32_t width, height; /* new size in pixels, for RESIZED */
  uint64_t time;      /* when it happened, on SDL_GetTicksNS()'s clock */
} NishGfxEvent;

/** A buffer to create. `usage` is WGPUBufferUsage bits. */
typedef struct NishGfxBufferDesc {
  uint64_t size;
  uint32_t usage;
  uint32_t mapped_at_creation;
} NishGfxBufferDesc;

/* ---- instance, window, surface ---------------------------------------- */

/**
 * A WebGPU instance.
 *
 * @returns the instance, or null if wgpu-native refuses one
 */
NishGfxInstance *nishgfx_instance_create(void);
/**
 * Release an instance. Release it last: every surface, adapter and device
 * made from it keeps it, and a device's readback drives events through it.
 *
 * @param instance the instance to release
 */
void nishgfx_instance_release(NishGfxInstance *instance);
/**
 * Drain one queued instance error (an adapter or device refusal) into msg,
 * NUL-terminated and cut to cap - 1 bytes.
 *
 * @param instance the instance whose ring is drained
 * @param msg the buffer the message is copied into
 * @param cap the bytes msg holds
 * @returns the error's kind, a NISHGFX_ERROR_* value, or 0 when the ring is empty
 */
int32_t nishgfx_instance_error_next(NishGfxInstance *instance, void *msg, size_t cap);

/**
 * An SDL3 window of width x height pixels.
 *
 * @param title the window's title, NUL-terminated UTF-8
 * @param width the width in pixels
 * @param height the height in pixels
 * @returns the window, or null for a 0 side or one past INT32_MAX, when SDL
 *   has no video driver, when memory or SDL's window properties run out, and
 *   when SDL refuses the window; SDL_GetError() says why for the SDL failures
 */
NishGfxWindow *nishgfx_window_create(const char *title, uint32_t width, uint32_t height);
/**
 * Release a window. Release a surface made on the window first: it reads the
 * window's size.
 *
 * @param window the window to release
 */
void nishgfx_window_release(NishGfxWindow *window);
/**
 * Move pending SDL events into the window's ring until it is full. An event
 * past the ring's room stays in SDL's queue for the next poll, not dropped.
 *
 * @param window the window whose ring is filled
 * @returns how many events were queued
 */
uint32_t nishgfx_events_poll(NishGfxWindow *window);
/**
 * Take the oldest queued event.
 *
 * @param window the window whose ring is drained
 * @param out where the event is written
 * @returns the event's kind, a NISHGFX_EVENT_* value, or 0 when the ring is empty
 */
uint32_t nishgfx_event_next(NishGfxWindow *window, NishGfxEvent *out);
/**
 * How many events found the window's ring full and were dropped: none since
 * nishgfx_events_poll() and nishgfx_events_wait() stop at a full ring.
 *
 * @param window the window to ask
 * @returns the count since the window was made, or 0 for a null window
 */
uint32_t nishgfx_events_dropped(NishGfxWindow *window);
/**
 * Take the oldest queued event as NISHGFX_EVENT_WORDS integers: kind, key,
 * button, modifiers, then x and y rounded to whole pixels, dx and dy (a
 * mouse's motion in 1/256 pixels, a wheel's in 1/256 notches, a finger's in
 * whole pixels, a gamepad axis's raw value, a key's scancode in dx, and 1 in
 * dx for a mouse button SDL made from a finger), width and height, and last
 * how long ago the event happened, in 1/8 ms: from 0, which is also a time
 * SDL gave ahead of its own clock, to INT32_MAX. It is
 * nishgfx_event_next() for a caller that has no struct layout.
 *
 * @param window the window whose ring is drained
 * @param out where the words are written
 * @param n how many words `out` holds
 * @returns the event's kind, 0 when the ring is empty, or -1 when `n` is
 *   below NISHGFX_EVENT_WORDS or `out` is null, which takes nothing
 */
int32_t nishgfx_event_read(NishGfxWindow *window, int32_t *out, size_t n);
/**
 * Wait for an SDL event for at most `timeout_ms`, then queue the pending ones
 * as nishgfx_events_poll() does. With the ring full it does not wait.
 *
 * @param window the window whose ring is filled
 * @param timeout_ms the longest wait in milliseconds; a negative wait has no limit
 * @returns how many events were queued
 */
uint32_t nishgfx_events_wait(NishGfxWindow *window, int32_t timeout_ms);
/**
 * Make the window fill its display, or give it back its own size.
 *
 * @param window the window
 * @param on 1 for fullscreen, 0 for a window
 * @returns 0, or -1 when SDL refuses it or the window is null
 */
int32_t nishgfx_window_set_fullscreen(NishGfxWindow *window, int32_t on);
/**
 * Hold the machine's screen saver off until the video system closes with the
 * last window.
 *
 * @param window the window the screen stays on for
 * @returns 0, or -1 when SDL refuses it or the window is null
 */
int32_t nishgfx_window_keep_awake(NishGfxWindow *window);
/**
 * How much of each edge of the window a notch, rounded corners or system bars
 * cover, in device pixels.
 *
 * @param window the window
 * @param out where the left, top, right and bottom edge are written
 * @param n the words `out` holds, 4 or more
 * @returns 0, or -1 with `out` as it was when SDL does not say, an argument is
 * null or `n` is too small
 */
int32_t nishgfx_window_safe_area(NishGfxWindow *window, int32_t *out, size_t n);
/**
 * The refresh rate of the display the window is on.
 *
 * @param window the window
 * @returns the rate in millihertz (60 Hz is 60000), or 0 when SDL does not
 *   know it or the window is null
 */
uint32_t nishgfx_display_refresh_millihz(NishGfxWindow *window);

/**
 * A surface on the window, through Metal, Wayland or X11 as SDL's current
 * video driver says.
 *
 * @param instance the instance the surface is made from
 * @param window the window it presents into
 * @returns the surface, or null (and an instance error is queued) on any
 *   other video driver or failure
 */
NishGfxSurface *nishgfx_surface_create(NishGfxInstance *instance, NishGfxWindow *window);
/**
 * Release a surface.
 *
 * @param surface the surface to release
 */
void nishgfx_surface_release(NishGfxSurface *surface);
/**
 * Configure a surface for width x height. vsync != 0 is Fifo; otherwise
 * Mailbox, then Immediate, then Fifo, whichever the surface offers first.
 *
 * @param surface the surface to configure
 * @param adapter the adapter the device came from
 * @param device the device that draws into the surface
 * @param width the width in pixels
 * @param height the height in pixels
 * @param vsync nonzero to wait for the display
 * @returns 0, or -1 (and a device error is queued) for a 0 side or a surface
 *   with no format
 */
int32_t nishgfx_surface_configure(NishGfxSurface *surface, NishGfxAdapter *adapter, NishGfxDevice *device,
                                  uint32_t width, uint32_t height, uint32_t vsync);
/**
 * The texture format nishgfx_surface_configure() picked.
 *
 * @param surface the surface to ask
 * @returns a WGPUTextureFormat, or 0 for a null surface
 */
uint32_t nishgfx_surface_format(NishGfxSurface *surface);
/**
 * The sRGB form of the configured format, or the one that is not, for a window
 * target (nishgfx_window_target_create()) that draws through it. The surface
 * is configured again, once, when that is not the format it was configured
 * with, so ask before the frame is acquired. Where the adapter cannot view a
 * surface in another form (nishgfx_adapter_srgb_views()) the surface stays as
 * it is and the answer is the configured format, so read which form it names.
 *
 * @param surface the configured surface
 * @param adapter the adapter it was configured with
 * @param srgb nonzero for the sRGB form
 * @returns the WGPUTextureFormat to draw in: the configured one when it has no
 *   other form or the adapter cannot view it in that; 0 for a null surface or
 *   one not configured
 */
uint32_t nishgfx_surface_srgb(NishGfxSurface *surface, NishGfxAdapter *adapter, uint32_t srgb);
/**
 * The present mode nishgfx_surface_configure() picked: Fifo for vsync, and
 * without it Mailbox where the surface offers it, then Immediate, then Fifo.
 *
 * @param surface the surface to ask
 * @returns a WGPUPresentMode, or 0 for a null or unconfigured surface
 */
uint32_t nishgfx_surface_present_mode(NishGfxSurface *surface);
/**
 * The next frame's view, which lives until nishgfx_surface_present().
 *
 * @param surface the configured surface
 * @returns the view, or null to skip this frame: an outdated, lost or
 *   timed-out surface is reconfigured at the window's pixel size, or left
 *   until a frame where that size is above 0; any other failure queues a
 *   device error
 */
NishGfxView *nishgfx_surface_acquire(NishGfxSurface *surface);
/**
 * The view nishgfx_surface_acquire() answered, for each later pass of its
 * frame.
 *
 * @param surface the configured surface
 * @returns the view, or null when the frame took none
 */
NishGfxView *nishgfx_surface_frame(NishGfxSurface *surface);
/**
 * Present the frame nishgfx_surface_acquire() answered.
 *
 * @param surface the surface to present
 */
void nishgfx_surface_present(NishGfxSurface *surface);

/* ---- adapter, device, errors ------------------------------------------- */

/**
 * Request an adapter.
 *
 * @param instance the instance to request it from
 * @param surface a surface the adapter must be able to present to, or null
 * @param power a WGPUPowerPreference
 * @returns the adapter, or null (and an instance error is queued) on failure
 */
NishGfxAdapter *nishgfx_adapter_request(NishGfxInstance *instance, NishGfxSurface *surface, uint32_t power);
/**
 * Release an adapter.
 *
 * @param adapter the adapter to release
 */
void nishgfx_adapter_release(NishGfxAdapter *adapter);
/**
 * Whether the adapter lets a texture be viewed in its format's other sRGB
 * form, which nishgfx_window_target_create() draws through when its format is
 * not the frame's. Metal and D3D12 do, GL does not, and Vulkan does for a
 * target of its own; for a surface it depends on the driver, which is asked
 * and answers no when it cannot be. Asking that loads Vulkan once more, so ask
 * once.
 *
 * @param adapter the adapter to ask
 * @param surface nonzero to ask about a window's surface, 0 about an offscreen
 *   target
 * @returns 1 when it does, 0 when it does not or for a null adapter
 */
uint32_t nishgfx_adapter_srgb_views(NishGfxAdapter *adapter, uint32_t surface);
/**
 * Request a device with default limits. Its device-lost and uncaptured-error
 * reports go to its ring.
 *
 * @param instance the instance the adapter came from
 * @param adapter the adapter to request it from
 * @returns the device, or null (and an instance error is queued) on failure
 */
NishGfxDevice *nishgfx_device_request(NishGfxInstance *instance, NishGfxAdapter *adapter);
/**
 * Release a device. Release every buffer, shader, pipeline, bind group,
 * offscreen target and surface made from the device first: one used after
 * this can report an error into the freed device.
 *
 * @param device the device to release
 */
void nishgfx_device_release(NishGfxDevice *device);
/**
 * Drain one queued device error into msg, NUL-terminated and cut to cap - 1
 * bytes.
 *
 * @param device the device whose ring is drained
 * @param msg the buffer the message is copied into
 * @param cap the bytes msg holds
 * @returns the error's kind, a NISHGFX_ERROR_* value, or 0 when the ring is empty
 */
int32_t nishgfx_error_next(NishGfxDevice *device, void *msg, size_t cap);
/**
 * How many reports found the device's ring full.
 *
 * @param device the device to ask
 * @returns the count since the device was made
 */
uint32_t nishgfx_errors_dropped(NishGfxDevice *device);
/**
 * Whether the device was lost: set by the first device-lost report that is
 * not the device's own release, and never cleared. A lost device's objects
 * stay safe to call and release; nothing they record runs.
 *
 * @param device the device
 * @returns 1 once the device is lost, else 0 (0 for a null device)
 */
uint32_t nishgfx_device_lost(NishGfxDevice *device);
/**
 * How many buffers or textures the device has made since it opened: every
 * one this shim asked wgpu for and got, the offscreen targets' readback
 * buffers and depth textures and nishgfx_buffer_read()'s staging buffer
 * included. A swapchain's own textures are the surface's and are not
 * counted. The count never falls, and holds at 4,294,967,295.
 *
 * @param device the device
 * @param kind NISHGFX_CREATED_BUFFERS or NISHGFX_CREATED_TEXTURES
 * @returns the count (0 for a null device or another kind)
 */
uint32_t nishgfx_device_created(NishGfxDevice *device, uint32_t kind);

/* ---- resources --------------------------------------------------------- */

/**
 * Create a buffer.
 *
 * @param device the device it lives on
 * @param desc its size, usage and whether it starts mapped
 * @param label a debug label, or null
 * @returns the buffer, or null when wgpu-native answers none
 */
NishGfxBuffer *nishgfx_buffer_create(NishGfxDevice *device, const NishGfxBufferDesc *desc, const char *label);
/**
 * Create a buffer from scalars: nishgfx_buffer_create with the descriptor
 * built here, for a caller that cannot build a NishGfxBufferDesc.
 *
 * @param device the device it lives on
 * @param size its size in bytes
 * @param usage WGPUBufferUsage bits
 * @param mapped_at_creation nonzero to start it mapped
 * @param label a debug label, or null
 * @returns the buffer, or null when wgpu-native answers none
 */
NishGfxBuffer *nishgfx_buffer_new(NishGfxDevice *device, uint64_t size, uint32_t usage,
                                  uint32_t mapped_at_creation, const char *label);
/**
 * Release a buffer.
 *
 * @param buffer the buffer to release
 */
void nishgfx_buffer_release(NishGfxBuffer *buffer);
/**
 * Copy len bytes of data into buffer at offset, on the device's queue.
 *
 * @param device the device whose queue writes
 * @param buffer the buffer written
 * @param offset the byte offset into buffer
 * @param data the bytes to copy
 * @param len how many bytes of data to copy
 */
void nishgfx_queue_write(NishGfxDevice *device, NishGfxBuffer *buffer, uint64_t offset,
                         const void *data, size_t len);
/**
 * Copy count floats of data into buffer at offset, on the device's queue.
 *
 * @param device the device whose queue writes
 * @param buffer the buffer written
 * @param offset the byte offset into buffer, a multiple of 4
 * @param data the floats to copy
 * @param count how many floats of data to copy
 */
void nishgfx_queue_write_f32(NishGfxDevice *device, NishGfxBuffer *buffer, uint64_t offset, const float *data,
                             size_t count);
/**
 * Copy the first floats floats of data into buffer at offset, on the
 * device's queue. Nothing is written where floats is more than count.
 *
 * @param device the device whose queue writes
 * @param buffer the buffer written
 * @param offset the byte offset into buffer, a multiple of 4
 * @param data the array the floats are read from
 * @param count how many floats data holds
 * @param floats how many of them to copy, count at most
 */
void nishgfx_queue_write_f32_first(NishGfxDevice *device, NishGfxBuffer *buffer, uint64_t offset,
                                   const float *data, size_t count, size_t floats);
/**
 * Copy count 32-bit integers of data into buffer at offset, on the device's
 * queue.
 *
 * @param device the device whose queue writes
 * @param buffer the buffer written
 * @param offset the byte offset into buffer, a multiple of 4
 * @param data the integers to copy
 * @param count how many integers of data to copy
 */
void nishgfx_queue_write_u32(NishGfxDevice *device, NishGfxBuffer *buffer, uint64_t offset, const uint32_t *data,
                             size_t count);
/**
 * Copy count 16-bit integers of data into buffer at offset, on the device's
 * queue. WebGPU writes whole 4-byte words, so an odd count also writes two
 * zero bytes after the last integer: the buffer must hold them.
 *
 * @param device the device whose queue writes
 * @param buffer the buffer written
 * @param offset the byte offset into buffer, a multiple of 4
 * @param data the integers to copy
 * @param count how many integers of data to copy
 */
void nishgfx_queue_write_u16(NishGfxDevice *device, NishGfxBuffer *buffer, uint64_t offset, const uint16_t *data,
                             size_t count);
/**
 * A shader module from WGSL. A compile error is queued on the device; the
 * module answered is then invalid but safe to pass on.
 *
 * @param device the device it lives on
 * @param wgsl the shader's source, NUL-terminated
 * @returns the module, or null when wgpu-native answers none
 */
NishGfxShader *nishgfx_shader_create(NishGfxDevice *device, const char *wgsl);
/**
 * The module a slot of the device keeps, compiled from the WGSL when the slot
 * is empty, so shaders with one source share one module. A slot answers the
 * module it holds whatever the WGSL now is, until
 * nishgfx_shader_shared_clear().
 *
 * @param device the device it lives on
 * @param slot which of the device's NISHGFX_SHARED_SHADERS modules
 * @param wgsl the shader's source, NUL-terminated
 * @returns the module, to release as any other, or null for a slot out of
 *   range or when wgpu-native answers none
 */
NishGfxShader *nishgfx_shader_shared(NishGfxDevice *device, uint32_t slot, const char *wgsl);
/**
 * Empty every slot of nishgfx_shader_shared(). A module already handed out
 * stays valid until it is released.
 *
 * @param device the device whose slots to empty
 */
void nishgfx_shader_shared_clear(NishGfxDevice *device);
/**
 * Release a shader module.
 *
 * @param shader the module to release
 */
void nishgfx_shader_release(NishGfxShader *shader);

/**
 * A render pipeline builder: one vertex buffer of `stride` bytes (0 for no
 * vertex buffer), one color target of `color_format`, triangle list.
 *
 * An empty `fs_entry` builds a depth-only pipeline: it writes the depth
 * attachment and leaves the color target alone. NISHGFX_COLOR_NONE takes
 * only such a pipeline, and such a pipeline needs a depth format:
 * nishgfx_pipeline_create answers null for either without the other.
 *
 * @param shader the module both stages come from
 * @param vs_entry the vertex stage's entry point, NUL-terminated
 * @param fs_entry the fragment stage's entry point, NUL-terminated, or empty
 *   for depth only
 * @param color_format the color target's WGPUTextureFormat, or
 *   NISHGFX_COLOR_NONE for a pass with no color
 * @param stride the vertex buffer's stride in bytes, or 0 for none
 * @returns the builder, or null when memory runs out
 */
NishGfxPipelineDesc *nishgfx_pipeline_desc_new(NishGfxShader *shader, const char *vs_entry, const char *fs_entry,
                                               uint32_t color_format, uint64_t stride);
/**
 * Add a vertex attribute to a pipeline builder.
 *
 * @param desc the builder
 * @param format the attribute's WGPUVertexFormat
 * @param offset its byte offset in a vertex
 * @param location its shader location
 * @returns 0, or -1 once the builder holds 16
 */
int32_t nishgfx_pipeline_desc_attribute(NishGfxPipelineDesc *desc, uint32_t format, uint64_t offset,
                                        uint32_t location);
/**
 * Set a pipeline builder's primitive topology; it starts as a triangle list.
 *
 * @param desc the builder
 * @param topology the WGPUPrimitiveTopology
 */
void nishgfx_pipeline_desc_topology(NishGfxPipelineDesc *desc, uint32_t topology);
/**
 * Set how the color target blends; it starts as NISHGFX_BLEND_NONE.
 *
 * @param desc the builder
 * @param mode NISHGFX_BLEND_NONE, NISHGFX_BLEND_ALPHA or NISHGFX_BLEND_ADD
 * @returns 0, or -1 for another mode or a null builder (the mode is unchanged)
 */
int32_t nishgfx_pipeline_desc_blend(NishGfxPipelineDesc *desc, uint32_t mode);
/**
 * Set what the pipeline does with a depth24plus attachment; it starts as
 * NISHGFX_DEPTH_NONE. A pass with a depth attachment takes only a pipeline
 * set to another mode, and a pass without one only NISHGFX_DEPTH_NONE. The
 * compare is less.
 *
 * @param desc the builder
 * @param mode NISHGFX_DEPTH_NONE, NISHGFX_DEPTH_ATTACHED, NISHGFX_DEPTH_TEST
 *   or NISHGFX_DEPTH_TEST_WRITE
 * @returns 0, or -1 for another mode or a null builder (the mode is unchanged)
 */
int32_t nishgfx_pipeline_desc_depth(NishGfxPipelineDesc *desc, uint32_t mode);
/**
 * Set every part of what the pipeline does with a depth attachment, in place
 * of nishgfx_pipeline_desc_depth's three modes. The format must be the one
 * the pass's attachment has.
 *
 * @param desc the builder
 * @param format Depth24Plus (0x2e) or Depth32Float (0x30)
 * @param compare the WGPUCompareFunction, 2 (less) to 8 (always) but not 6
 *   (not-equal): the six nish/gfx names
 * @param write nonzero for a kept fragment to store its depth
 * @param bias a constant added to a fragment's depth, in the format's
 *   smallest steps
 * @param slope a bias scaled by the triangle's steepest depth slope
 * @returns 0, or -1 for another format or compare, a slope that is not
 *   finite, or a null builder (the depth state is unchanged)
 */
int32_t nishgfx_pipeline_desc_depth_state(NishGfxPipelineDesc *desc, uint32_t format, uint32_t compare,
                                          uint32_t write, int32_t bias, float slope);
/**
 * Set how the vertex buffer steps; it starts as NISHGFX_STEP_VERTEX.
 *
 * @param desc the builder
 * @param mode NISHGFX_STEP_VERTEX or NISHGFX_STEP_INSTANCE
 * @returns 0, or -1 for another mode or a null builder (the mode is unchanged)
 */
int32_t nishgfx_pipeline_desc_step(NishGfxPipelineDesc *desc, uint32_t mode);
/**
 * Set which triangles the pipeline leaves out; it starts as NISHGFX_CULL_NONE.
 *
 * @param desc the builder
 * @param mode NISHGFX_CULL_NONE, NISHGFX_CULL_BACK or NISHGFX_CULL_FRONT
 * @returns 0, or -1 for another mode or a null builder (the mode is unchanged)
 */
int32_t nishgfx_pipeline_desc_cull(NishGfxPipelineDesc *desc, uint32_t mode);
/**
 * Give a pipeline builder a second vertex buffer, slot 1, which advances
 * once an instance.
 *
 * @param desc the builder
 * @param stride the bytes from one instance to the next
 * @returns 0, or -1 for a stride of 0, a null builder or one made with a
 *   vertex stride of 0 (the builder is unchanged)
 */
int32_t nishgfx_pipeline_desc_instances(NishGfxPipelineDesc *desc, uint64_t stride);
/**
 * Add an attribute read from the second vertex buffer to a pipeline builder.
 *
 * @param desc the builder, after nishgfx_pipeline_desc_instances()
 * @param format the attribute's WGPUVertexFormat
 * @param offset its byte offset in an instance
 * @param location its shader location
 * @returns 0, or -1 once the builder holds 16, or for one with no second buffer
 */
int32_t nishgfx_pipeline_desc_instance_attribute(NishGfxPipelineDesc *desc, uint32_t format, uint64_t offset,
                                                 uint32_t location);
/**
 * The samples a pixel of the pass the pipeline draws in: 1 until this is
 * called.
 *
 * @param desc the builder
 * @param samples 1 or 4
 * @returns 0, or -1 for another count or a null builder (it is unchanged)
 */
int32_t nishgfx_pipeline_desc_samples(NishGfxPipelineDesc *desc, uint32_t samples);
/**
 * Give a pipeline builder the device's pass layout in place of the layout
 * WebGPU derives from the shader, so one bind group fits every pipeline built
 * with it, whichever bindings its shader uses. Group 0 holds a filtering
 * sampler at 0, a float 2D texture at each of 1 to 3, a uniform buffer of at
 * least NISHGFX_PASS_UNIFORM_BYTES at 4 set with a dynamic offset
 * (nishgfx_pass_set_bind_group_offset()), a filtering sampler at 5, a
 * uniform buffer of at least NISHGFX_PASS_FRAME_BYTES at 7, a depth 2D texture
 * at 8, a comparison sampler at 9, a float 2D array texture at each of 10 to
 * 13, a filtering sampler at 14 and a uniform buffer of at least
 * NISHGFX_PASS_JOINT_BYTES at 15, each seen by both stages, and a read-only
 * storage buffer at 6, seen by the stages the device allows one in. The device
 * makes the layout the first time it is asked for and keeps it until it is
 * released.
 *
 * @param desc the builder
 * @param device the device whose pass layout it takes
 * @returns 0, or -1 for a null argument or a layout the device refused (the
 *   builder is unchanged)
 */
int32_t nishgfx_pipeline_desc_pass_layout(NishGfxPipelineDesc *desc, NishGfxDevice *device);
/**
 * Build the pipeline and free the builder, either way.
 *
 * @param device the device it lives on
 * @param desc the builder, freed by this call
 * @returns the pipeline, or null when it cannot be built
 */
NishGfxPipeline *nishgfx_pipeline_create(NishGfxDevice *device, NishGfxPipelineDesc *desc);
/**
 * Release a pipeline.
 *
 * @param pipeline the pipeline to release
 */
void nishgfx_pipeline_release(NishGfxPipeline *pipeline);

/**
 * A bind group builder for group `index` of the pipeline's layout.
 *
 * @param pipeline the pipeline whose layout the group follows
 * @param index the group's index in that layout
 * @returns the builder, or null when memory runs out
 */
NishGfxBindGroupDesc *nishgfx_bind_group_desc_new(NishGfxPipeline *pipeline, uint32_t index);
/**
 * Bind size bytes of buffer at offset to `binding`; size 0 binds the rest of
 * the buffer from offset.
 *
 * @param desc the builder
 * @param binding the binding number
 * @param buffer the buffer bound
 * @param offset the byte offset into buffer
 * @param size the bytes bound, or 0 for the rest of the buffer
 * @returns 0, or -1 once the builder holds 16
 */
int32_t nishgfx_bind_group_desc_buffer(NishGfxBindGroupDesc *desc, uint32_t binding, NishGfxBuffer *buffer,
                                       uint64_t offset, uint64_t size);
/**
 * Build the bind group and free the builder, either way.
 *
 * @param device the device it lives on
 * @param desc the builder, freed by this call
 * @returns the bind group, or null when it cannot be built
 */
NishGfxBindGroup *nishgfx_bind_group_create(NishGfxDevice *device, NishGfxBindGroupDesc *desc);
/**
 * Release a bind group.
 *
 * @param group the bind group to release
 */
void nishgfx_bind_group_release(NishGfxBindGroup *group);
/**
 * An empty bind group for group `index` of the pipeline's layout, filled by
 * nishgfx_bind_group_buffer(), _texture() and _sampler(). The WebGPU group is
 * built when a pass first sets it after a change, and an entry keeps what it
 * binds alive until it is replaced or the group is released.
 *
 * @param device the device it lives on
 * @param pipeline the pipeline whose layout the group follows
 * @param index the group's index in that layout
 * @returns the group, or null for a null device or pipeline or when memory
 *   runs out
 */
NishGfxBindGroup *nishgfx_bind_group_new(NishGfxDevice *device, NishGfxPipeline *pipeline, uint32_t index);
/**
 * An empty bind group on the device's pass layout
 * (nishgfx_pipeline_desc_pass_layout()), filled and rebuilt as a group from
 * nishgfx_bind_group_new() is, and set with
 * nishgfx_pass_set_bind_group_offset(). Fill every binding from 0 to 15: the
 * device refuses a group with one missing. 10 to 14 are
 * nishgfx_bind_group_images()'s, which answers -1 until `nish/gfx` has lent
 * the shim its device, so this layout is for `nish/gfx` alone.
 *
 * @param device the device it lives on
 * @returns the group, or null for a null device, a layout the device refused
 *   or when memory runs out
 */
NishGfxBindGroup *nishgfx_bind_group_new_pass(NishGfxDevice *device);
/**
 * Bind size bytes of buffer at offset to `binding` of a group from
 * nishgfx_bind_group_new(), replacing what it bound; size 0 binds the rest of
 * the buffer from offset.
 *
 * @param group the group
 * @param binding the binding number
 * @param buffer the buffer bound
 * @param offset the byte offset into buffer
 * @param size the bytes bound, or 0 for the rest of the buffer
 * @returns 0, or -1 for a null argument, a group nishgfx_bind_group_create()
 *   built, or a 17th binding
 */
int32_t nishgfx_bind_group_buffer(NishGfxBindGroup *group, uint32_t binding, NishGfxBuffer *buffer,
                                  uint64_t offset, uint64_t size);
/**
 * Bind a texture's view to `binding` of a group from nishgfx_bind_group_new(),
 * replacing what it bound.
 *
 * @param group the group
 * @param binding the binding number
 * @param texture the texture bound
 * @returns 0, or -1 for a null argument, a group nishgfx_bind_group_create()
 *   built, or a 17th binding
 */
int32_t nishgfx_bind_group_texture(NishGfxBindGroup *group, uint32_t binding, NishGfxTexture *texture);
/**
 * Bind an offscreen target's view to `binding` of a group from
 * nishgfx_bind_group_new(), replacing what it bound, so a later pass samples
 * what an earlier one drew. It is checked as nishgfx_bind_group_texture() is.
 *
 * @param group the group
 * @param binding the binding number
 * @param offscreen the target bound
 * @returns 0, or -1 for a null argument, a group nishgfx_bind_group_create()
 *   built, a 17th binding, or a target with no colour (NISHGFX_COLOR_NONE)
 */
int32_t nishgfx_bind_group_offscreen(NishGfxBindGroup *group, uint32_t binding, NishGfxOffscreen *offscreen);
/**
 * Bind the depth of an offscreen target made to be sampled
 * (nishgfx_offscreen_create_samples()) to `binding` of a group from
 * nishgfx_bind_group_new(), replacing what it bound.
 *
 * @param group the group
 * @param binding the binding number
 * @param offscreen the target whose depth is bound
 * @returns 0, or -1 for a null argument, a group nishgfx_bind_group_create()
 *   built, a 17th binding, or a target whose depth cannot be sampled
 */
int32_t nishgfx_bind_group_depth(NishGfxBindGroup *group, uint32_t binding, NishGfxOffscreen *offscreen);
/**
 * Bind the images of `nish/gfx/image` that `packed` names to bindings 10 to
 * 13 of a group from nishgfx_bind_group_new(), and the linear sampler that
 * repeats them to 14, replacing what they bound. For `nish/gfx` alone: only
 * it lends the shim the device the images are made on, by a call declared in
 * `std/gfx.ts` and not here, and with none lent this answers -1.
 *
 * @param group the group
 * @param packed 7 bits a binding, the lowest for 10: an image's id plus 1, or
 *   0 for a white placeholder
 * @returns 0, or -1 for a null argument, a group nishgfx_bind_group_create()
 *   built, a group on another device than the one lent, no device lent, or
 *   an image that was not made
 */
int32_t nishgfx_bind_group_images(NishGfxBindGroup *group, uint32_t packed);
/**
 * Bind a sampler to `binding` of a group from nishgfx_bind_group_new(),
 * replacing what it bound.
 *
 * @param group the group
 * @param binding the binding number
 * @param sampler the sampler bound
 * @returns 0, or -1 for a null argument, a group nishgfx_bind_group_create()
 *   built, or a 17th binding
 */
int32_t nishgfx_bind_group_sampler(NishGfxBindGroup *group, uint32_t binding, NishGfxSampler *sampler);

/* ---- textures and samplers --------------------------------------------- */

/**
 * A width x height RGBA8Unorm texture a shader samples, written with
 * nishgfx_texture_write(); its contents start as zero.
 *
 * @param device the device it lives on
 * @param width the width in pixels, 1 to NISHGFX_TEXTURE_MAX
 * @param height the height in pixels, 1 to NISHGFX_TEXTURE_MAX
 * @returns the texture, or null for a side outside 1 to NISHGFX_TEXTURE_MAX or
 *   when the device answers none
 */
NishGfxTexture *nishgfx_texture_create(NishGfxDevice *device, uint32_t width, uint32_t height);
/**
 * A width x height texture as nishgfx_texture_create() makes, of the format
 * named: 0x16, RGBA8Unorm, or 0x01, R8Unorm, which is one byte a pixel.
 *
 * @param device the device it lives on
 * @param width the width in pixels, 1 to NISHGFX_TEXTURE_MAX
 * @param height the height in pixels, 1 to NISHGFX_TEXTURE_MAX
 * @param format 0x16 or 0x01, WGPUTextureFormat's numbers
 * @returns the texture, or null for another format, a side outside 1 to
 *   NISHGFX_TEXTURE_MAX, or when the device answers none
 */
NishGfxTexture *nishgfx_texture_create_format(NishGfxDevice *device, uint32_t width, uint32_t height, uint32_t format);
/**
 * Copy a texture's every pixel from data, top row first with no bytes between
 * the rows, on the device's queue.
 *
 * @param device the device whose queue writes
 * @param texture the texture written
 * @param data the pixels, one byte a channel
 * @param len the bytes data holds, exactly width * height * 4, or width *
 *   height for an R8Unorm texture
 * @returns 0, or -1 for a null argument or another len (nothing is written)
 */
int32_t nishgfx_texture_write(NishGfxDevice *device, NishGfxTexture *texture, const void *data, size_t len);
/**
 * Copy the width x height pixels of a texture whose top left is (x, y) from
 * data[at] on, each row of them row bytes after the one above it.
 *
 * @param device the device whose queue writes
 * @param texture the texture written
 * @param x the rectangle's left, in pixels
 * @param y the rectangle's top, in pixels
 * @param width the rectangle's width, 1 or more, ending inside the texture
 * @param height the rectangle's height, 1 or more, ending inside the texture
 * @param data the pixels, one byte a channel
 * @param len the bytes data holds
 * @param at the byte of data the rectangle's first pixel starts at
 * @param row the bytes from one row's first pixel to the next row's, at least
 *   the bytes of width pixels
 * @returns 0, or -1 for a null argument, a rectangle outside the texture, a
 *   row shorter than width pixels, or rows that end past len (nothing is written)
 */
int32_t nishgfx_texture_write_part(NishGfxDevice *device, NishGfxTexture *texture, uint32_t x, uint32_t y,
                                   uint32_t width, uint32_t height, const void *data, size_t len, size_t at,
                                   uint32_t row);
/**
 * Release a texture.
 *
 * @param texture the texture to release
 */
void nishgfx_texture_release(NishGfxTexture *texture);
/**
 * A sampler that clamps to the texture's edge.
 *
 * @param device the device it lives on
 * @param filter NISHGFX_FILTER_NEAREST or NISHGFX_FILTER_LINEAR, for
 *   magnifying, minifying and between the levels of a texture that has them,
 *   or NISHGFX_FILTER_COMPARE to compare a depth texture with a reference,
 *   linearly
 * @returns the sampler, or null for another filter or when the device answers
 *   none
 */
NishGfxSampler *nishgfx_sampler_create(NishGfxDevice *device, uint32_t filter);
/**
 * Release a sampler.
 *
 * @param sampler the sampler to release
 */
void nishgfx_sampler_release(NishGfxSampler *sampler);

/* ---- encoding ---------------------------------------------------------- */

/**
 * A command encoder on the device.
 *
 * @param device the device whose commands it records
 * @returns the encoder, or null when wgpu-native or memory answers none
 */
NishGfxEncoder *nishgfx_encoder_create(NishGfxDevice *device);
/**
 * Finish the encoder, submit it on the device's queue, and free it.
 *
 * @param device the device whose queue runs it
 * @param encoder the encoder, freed by this call
 */
void nishgfx_encoder_submit(NishGfxDevice *device, NishGfxEncoder *encoder);
/**
 * Finish the encoder, submit it on the queue of the device it was created
 * on, and free it: nishgfx_encoder_submit() with that device.
 *
 * @param encoder the encoder, freed by this call
 */
void nishgfx_encoder_finish(NishGfxEncoder *encoder);

/**
 * A render pass on one color view. load != 0 keeps the view's contents;
 * otherwise it is cleared to (r, g, b, a). A view with a depth attachment
 * (nishgfx_offscreen_create_depth) keeps or clears its depth with the
 * colour, and clears it to 1.0. A view with no colour ignores the four
 * colour numbers.
 *
 * @param encoder the encoder that records it
 * @param view the color view it draws into
 * @param load nonzero to keep the view's contents
 * @param r the clear color's red, 0 to 1
 * @param g the clear color's green, 0 to 1
 * @param b the clear color's blue, 0 to 1
 * @param a the clear color's alpha, 0 to 1
 * @returns the pass, or null for a null encoder or view or when it cannot begin
 */
NishGfxPass *nishgfx_pass_begin(NishGfxEncoder *encoder, NishGfxView *view, uint32_t load,
                                double r, double g, double b, double a);
/**
 * As nishgfx_pass_begin, clearing a depth attachment to `depth_clear`: 0.0 for
 * reversed depth, whose far plane is 0.
 *
 * @param encoder the encoder that records it
 * @param view the view it draws into
 * @param load nonzero to keep the view's contents, its depth among them
 * @param r the clear color's red, 0 to 1
 * @param g the clear color's green, 0 to 1
 * @param b the clear color's blue, 0 to 1
 * @param a the clear color's alpha, 0 to 1
 * @param depth_clear the depth a cleared pass starts from, 0 to 1
 * @returns the pass, or null for a null encoder or view, a `depth_clear` outside 0
 *   to 1, or when it cannot begin
 */
NishGfxPass *nishgfx_pass_begin_depth(NishGfxEncoder *encoder, NishGfxView *view, uint32_t load,
                                      double r, double g, double b, double a, double depth_clear);
/**
 * Set the pass's pipeline.
 *
 * @param pass the pass
 * @param pipeline the pipeline the next draws use
 */
void nishgfx_pass_set_pipeline(NishGfxPass *pass, NishGfxPipeline *pipeline);
/**
 * Set a bind group of the pass.
 *
 * @param pass the pass
 * @param index the group's index in the pipeline's layout
 * @param group the bind group, or null
 */
void nishgfx_pass_set_bind_group(NishGfxPass *pass, uint32_t index, NishGfxBindGroup *group);
/**
 * Set a bind group of the pass that has one dynamic offset, as a group from
 * nishgfx_bind_group_new_pass() has at binding 4.
 *
 * @param pass the pass
 * @param index the group's index in the pipeline's layout
 * @param group the bind group, or null
 * @param offset the dynamic offset in bytes, a multiple of 256
 */
void nishgfx_pass_set_bind_group_offset(NishGfxPass *pass, uint32_t index, NishGfxBindGroup *group, uint32_t offset);
/**
 * Set the rectangle of the pass's target that its draws cover, in pixels
 * from the target's top left, depth 0 to 1. A rectangle with a negative
 * corner or a side that is not above 0 is ignored; one past the target's
 * edge is the device's error, so a caller keeps it inside.
 *
 * @param pass the pass
 * @param x the rectangle's left edge
 * @param y the rectangle's top edge
 * @param w the rectangle's width
 * @param h the rectangle's height
 */
void nishgfx_pass_set_viewport(NishGfxPass *pass, float x, float y, float w, float h);
/**
 * Set a vertex buffer of the pass. size 0 binds the rest of the buffer from
 * offset.
 *
 * @param pass the pass
 * @param slot the vertex buffer slot
 * @param buffer the buffer, or null
 * @param offset the byte offset into buffer
 * @param size the bytes bound, or 0 for the rest of the buffer
 */
void nishgfx_pass_set_vertex_buffer(NishGfxPass *pass, uint32_t slot, NishGfxBuffer *buffer, uint64_t offset,
                                    uint64_t size);
/**
 * Draw vertices with the pass's pipeline.
 *
 * @param pass the pass
 * @param vertices how many vertices to draw
 * @param instances how many instances to draw
 * @param first_vertex the first vertex's index
 * @param first_instance the first instance's index
 */
void nishgfx_pass_draw(NishGfxPass *pass, uint32_t vertices, uint32_t instances, uint32_t first_vertex,
                       uint32_t first_instance);
/**
 * Set the pass's index buffer. size 0 binds the rest of the buffer from
 * offset.
 *
 * @param pass the pass
 * @param buffer the buffer, or null
 * @param format the WGPUIndexFormat: 1 for 16-bit indices, 2 for 32-bit
 * @param offset the byte offset into buffer
 * @param size the bytes bound, or 0 for the rest of the buffer
 */
void nishgfx_pass_set_index_buffer(NishGfxPass *pass, NishGfxBuffer *buffer, uint32_t format, uint64_t offset,
                                   uint64_t size);
/**
 * Draw indexed vertices with the pass's pipeline and index buffer.
 *
 * @param pass the pass
 * @param indices how many indices to draw
 * @param instances how many instances to draw
 * @param first_index the first index's position in the index buffer
 * @param base_vertex the number added to each index before the vertex is read
 * @param first_instance the first instance's index
 */
void nishgfx_pass_draw_indexed(NishGfxPass *pass, uint32_t indices, uint32_t instances, uint32_t first_index,
                               int32_t base_vertex, uint32_t first_instance);
/**
 * End the pass and free it.
 *
 * @param pass the pass, freed by this call
 */
void nishgfx_pass_end(NishGfxPass *pass);

/* ---- the UI pass -------------------------------------------------------- */

/**
 * Name the device that the nishgfx_ui_* calls after this one that take none
 * are for, until the next call or until the device is released.
 *
 * @param device the device drawn with
 */
void nishgfx_ui_begin(NishGfxDevice *device);
/**
 * Make what nish/ui's GPU painter draws with: its pipeline, its two buffers
 * and its first two textures. The device keeps them and frees them with
 * itself; a second call while it has them answers 0 and makes nothing.
 *
 * @param wgsl the shader's text, whose entry points are vs and fs
 * @param len the bytes wgsl holds
 * @param used the bytes of it that are the shader, 1 to len
 * @param format the target's color format
 * @param quads the quads the instance buffer holds, 1 to NISHGFX_UI_QUADS_MAX
 * @param frame_bytes the uniform buffer's bytes, 1 to NISHGFX_UI_FRAME_MAX
 * @returns 0, or -1 for a null argument, a size outside those ranges, or when
 *   the device makes none of them
 */
int32_t nishgfx_ui_open(const void *wgsl, size_t len, size_t used, uint32_t format, uint32_t quads,
                        uint32_t frame_bytes);
/**
 * Make a texture of the UI pass again at a size, empty. One that cannot be
 * made leaves the slot as it was.
 *
 * @param slot 0 for the glyph atlas, or 1 to NISHGFX_UI_TEXTURES - 1
 * @param width the width in pixels, 1 to NISHGFX_TEXTURE_MAX
 * @param height the height in pixels, 1 to NISHGFX_TEXTURE_MAX
 * @returns 0, or -1 for a slot or a side outside those, a device
 *   nishgfx_ui_open() has not made ready, or when the device makes none
 */
int32_t nishgfx_ui_texture(uint32_t slot, uint32_t width, uint32_t height);
/**
 * Write a rectangle of a UI texture from rows with no bytes between them:
 * one byte a pixel for the glyph atlas and four for a picture.
 *
 * @param slot the texture, as nishgfx_ui_texture() takes it
 * @param x the rectangle's left, in pixels
 * @param y the rectangle's top, in pixels
 * @param width the rectangle's width, 1 or more, ending inside the texture
 * @param height the rectangle's height, 1 or more, ending inside the texture
 * @param data the pixels
 * @param len the bytes data holds
 * @param at the byte of data the rectangle's first pixel starts at
 * @returns 0, or -1 for a slot with no texture, a rectangle outside it or rows
 *   that end past len (nothing is written)
 */
int32_t nishgfx_ui_texture_write(uint32_t slot, uint32_t x, uint32_t y, uint32_t width, uint32_t height,
                                 const void *data, size_t len, size_t at);

/**
 * Clear a view and draw the UI's batches over it, in a pass of their own that
 * this submits. A batch outside the quads written, or whose picture texture
 * was never made, is skipped.
 *
 * @param device the device nishgfx_ui_open() made the pass on
 * @param view what is drawn into
 * @param backdrop the colour it is cleared to, 0xRRGGBB
 * @returns the draw calls made, or -1 on a device with no UI pass
 */
int32_t nishgfx_ui_draw(NishGfxDevice *device, NishGfxView *view, uint32_t backdrop);

/* ---- offscreen --------------------------------------------------------- */

/**
 * A width x height RGBA8Unorm render target with readback; needs no window
 * and initialises no SDL video.
 *
 * @param device the device it lives on
 * @param width the width in pixels, 1 to 16384
 * @param height the height in pixels, 1 to 16384
 * @returns the target, or null for a side outside 1 to 16384 or when the
 *   device answers none
 */
NishGfxOffscreen *nishgfx_offscreen_create(NishGfxDevice *device, uint32_t width, uint32_t height);
/**
 * A width x height render target with readback, as `nishgfx_offscreen_create`
 * makes, in `format`: RGBA8Unorm (0x16), RGBA8UnormSrgb (0x17), whose
 * samples are decoded to linear and whose stores are encoded from it, or
 * RGBA16Float (0x28), which holds values past 1.0 and has no readback
 * (nishgfx_offscreen_read answers -1).
 *
 * @param device the device it lives on
 * @param width the width in pixels, 1 to 16384
 * @param height the height in pixels, 1 to 16384
 * @param format the WGPUTextureFormat, 0x16, 0x17 or 0x28
 * @returns the target, or null for another format, a side outside 1 to
 *   16384, or when the device answers none
 */
NishGfxOffscreen *nishgfx_offscreen_create_format(NishGfxDevice *device, uint32_t width, uint32_t height,
                                                  uint32_t format);
/**
 * As `nishgfx_offscreen_create_format`, with a depth attachment of the same
 * size when `depth` is nonzero: a pass begun on the target's view carries
 * it. `format` may be NISHGFX_COLOR_NONE for a target of depth alone, which
 * has no pixels to read or to bind.
 *
 * @param device the device it lives on
 * @param width the width in pixels, 1 to 16384
 * @param height the height in pixels, 1 to 16384
 * @param format the WGPUTextureFormat, 0x16, 0x17 or 0x28, or
 *   NISHGFX_COLOR_NONE with a depth attachment
 * @param depth 0 for no depth attachment, else its WGPUTextureFormat:
 *   Depth24Plus (0x2e, or 1) or Depth32Float (0x30)
 * @returns the target, or null for another format of either, neither
 *   attachment, a side outside 1 to 16384, or when the device answers none
 */
NishGfxOffscreen *nishgfx_offscreen_create_depth(NishGfxDevice *device, uint32_t width, uint32_t height,
                                                 uint32_t format, uint32_t depth);
/**
 * As `nishgfx_offscreen_create_depth`, with a depth a draw may sample when
 * `sampled` is nonzero, and with `samples` samples a pixel: at 4 a pass draws
 * into a multisampled color that resolves into the target when the pass ends,
 * and both are kept.
 *
 * @param device the device it lives on
 * @param width the width in pixels, 1 to 16384
 * @param height the height in pixels, 1 to 16384
 * @param format as for `nishgfx_offscreen_create_depth`
 * @param depth as for `nishgfx_offscreen_create_depth`
 * @param sampled nonzero for a depth nishgfx_bind_group_depth() takes, which
 *   needs a depth attachment and 1 sample
 * @param samples 1 or 4
 * @returns the target, or null for what `nishgfx_offscreen_create_depth`
 *   refuses, another sample count, or a sampled depth that is absent or
 *   multisampled
 */
NishGfxOffscreen *nishgfx_offscreen_create_samples(NishGfxDevice *device, uint32_t width, uint32_t height,
                                                   uint32_t format, uint32_t depth, uint32_t sampled,
                                                   uint32_t samples);
/**
 * Give an offscreen target another size. Of the size it already has it keeps
 * what was drawn into it; of any other it is made again, empty, and what was
 * bound of it is bound again by the caller. Its view stays valid.
 *
 * @param offscreen the target
 * @param width the width in pixels
 * @param height the height in pixels
 * @returns 0 on success, or -1 for a size `nishgfx_offscreen_create` refuses,
 *   with the target as it was
 */
int32_t nishgfx_offscreen_resize(NishGfxOffscreen *offscreen, uint32_t width, uint32_t height);
/**
 * Let a window target draw into an offscreen target through its format's other
 * sRGB form. The target is made again, empty, the first time, and keeps this
 * through nishgfx_offscreen_resize(). Ask nishgfx_adapter_srgb_views() first:
 * an adapter that answers 0 queues an error on the device here.
 *
 * @param offscreen the target
 * @returns 0 on success, or -1 for a null target or a format with no other
 *   sRGB form, with the target as it was
 */
int32_t nishgfx_offscreen_srgb_views(NishGfxOffscreen *offscreen);
/**
 * Release an offscreen target.
 *
 * @param offscreen the target to release
 */
void nishgfx_offscreen_release(NishGfxOffscreen *offscreen);
/**
 * The target's view, valid until the offscreen is released.
 *
 * @param offscreen the target
 * @returns the view, or null for a null target
 */
NishGfxView *nishgfx_offscreen_view(NishGfxOffscreen *offscreen);
/**
 * The attachments of passes that draw straight into a frame's own view, of a
 * surface or of an offscreen target: a multisampled color at 4 samples, and a
 * depth when `depth` is nonzero.
 *
 * @param device the device it lives on
 * @param width the frame's width in pixels, 1 to 16384
 * @param height the frame's height in pixels, 1 to 16384
 * @param format the WGPUTextureFormat drawn in: the frame's own, or its other
 *   sRGB form
 * @param depth 0 for no depth attachment, else Depth24Plus (0x2e) or
 *   Depth32Float (0x30)
 * @param samples 1 or 4
 * @returns the target, or null for another depth format or sample count, a
 *   side outside 1 to 16384, or when the device answers none
 */
NishGfxWindowTarget *nishgfx_window_target_create(NishGfxDevice *device, uint32_t width, uint32_t height,
                                                  uint32_t format, uint32_t depth, uint32_t samples);
/**
 * The view a pass into `frame` draws through: `frame` in the target's format,
 * with its depth. At 4 samples it is the multisampled color, which the last
 * pass resolves into the frame.
 *
 * @param target the target
 * @param frame a view from nishgfx_surface_frame() or nishgfx_offscreen_view()
 * @param last nonzero for the frame's last pass through the target, which
 *   resolves and keeps neither the depth nor the multisampled color
 * @returns the view, valid until the next call or the target's release, or
 *   null for a null argument, a frame with no color, or a view the device
 *   refused
 */
NishGfxView *nishgfx_window_target_view(NishGfxWindowTarget *target, NishGfxView *frame, uint32_t last);
/**
 * Release a window target.
 *
 * @param target the target to release
 */
void nishgfx_window_target_release(NishGfxWindowTarget *target);
/**
 * Copy the target's pixels, width * 4 bytes per row, top row first, into dst.
 *
 * @param offscreen the target to read
 * @param dst the buffer the pixels are copied into
 * @param cap the bytes dst holds
 * @returns 0; -1 when cap < width * height * 4, or the target is RGBA16Float
 *   or has no colour (dst untouched); -2 when the map fails (an error is
 *   queued on the device)
 */
int32_t nishgfx_offscreen_read(NishGfxOffscreen *offscreen, void *dst, size_t cap);

/* ---- compute ----------------------------------------------------------- */

/** nishgfx_buffer_read: a null device, buffer or dst. */
#define NISHGFX_READ_NULL (-1)
/** nishgfx_buffer_read: the map failed or the device is lost (an error is queued). */
#define NISHGFX_READ_FAILED (-2)
/** nishgfx_buffer_read: offset or bytes is not a multiple of 4, or bytes is 0. */
#define NISHGFX_READ_ALIGN (-3)
/** nishgfx_buffer_read: offset + bytes runs past the buffer's size. */
#define NISHGFX_READ_PAST_BUFFER (-4)
/** nishgfx_buffer_read: bytes is more than dst holds. */
#define NISHGFX_READ_PAST_DST (-5)
/** nishgfx_buffer_read: the buffer was made without WGPUBufferUsage_CopySrc (0x04). */
#define NISHGFX_READ_NOT_COPY_SRC (-6)

/**
 * A compute pipeline running `entry` of `shader`, with the bind group layout
 * derived from the shader ("auto").
 *
 * @param device the device it lives on
 * @param shader the module holding the entry point
 * @param entry the `@compute` entry point's name
 * @returns the pipeline, or null for a null argument or when the device
 *   answers none; a pipeline the device refuses is reported through the
 *   device's error ring
 */
NishGfxComputePipeline *nishgfx_compute_pipeline_create(NishGfxDevice *device, NishGfxShader *shader,
                                                        const char *entry);
/**
 * A compute pipeline running `entry` of `shader` over an explicit layout:
 * group 0 holds a read_write storage buffer at each binding 0 to count - 1
 * and a uniform buffer of at least NISHGFX_PASS_UNIFORM_BYTES at
 * NISHGFX_COMPUTE_UNIFORM_BINDING, set with a dynamic offset
 * (nishgfx_compute_pass_set_bind_group_offset()), each seen by the compute
 * stage. A bind group over it comes from nishgfx_bind_group_new_compute().
 *
 * @param device the device it lives on
 * @param shader the module holding the entry point
 * @param entry the `@compute` entry point's name
 * @param count the storage buffers, 1 to NISHGFX_COMPUTE_STORAGES
 * @returns the pipeline, or null for a null argument, a count out of range,
 *   or when the device answers none; a pipeline the device refuses is
 *   reported through the device's error ring
 */
NishGfxComputePipeline *nishgfx_compute_pipeline_create_storage(NishGfxDevice *device, NishGfxShader *shader,
                                                                const char *entry, uint32_t count);
/**
 * Release a compute pipeline.
 *
 * @param pipeline the pipeline to release
 */
void nishgfx_compute_pipeline_release(NishGfxComputePipeline *pipeline);
/**
 * A bind group over group `index` of a compute pipeline's layout, filled by
 * `nishgfx_bind_group_buffer` and released with `nishgfx_bind_group_release`.
 *
 * @param device the device it lives on
 * @param pipeline the compute pipeline whose layout it follows
 * @param index the group's index, 0 to 3
 * @returns the group, or null for a null argument
 */
NishGfxBindGroup *nishgfx_bind_group_new_compute(NishGfxDevice *device, NishGfxComputePipeline *pipeline,
                                                 uint32_t index);
/**
 * Begin a compute pass on `encoder`.
 *
 * @param encoder the encoder recording the pass
 * @returns the pass, or null for a null encoder
 */
NishGfxComputePass *nishgfx_compute_pass_begin(NishGfxEncoder *encoder);
/**
 * Set the pipeline the pass's dispatches run.
 *
 * @param pass the pass
 * @param pipeline the compute pipeline
 */
void nishgfx_compute_pass_set_pipeline(NishGfxComputePass *pass, NishGfxComputePipeline *pipeline);
/**
 * Bind `group` at `index` for the pass's dispatches; a null group is ignored.
 *
 * @param pass the pass
 * @param index the group's index, 0 to 3
 * @param group the group
 */
void nishgfx_compute_pass_set_bind_group(NishGfxComputePass *pass, uint32_t index, NishGfxBindGroup *group);
/**
 * Bind `group` at `index` with one dynamic offset, for a layout of one
 * dynamic-offset binding such as nishgfx_compute_pipeline_create_storage()'s;
 * a null group is ignored.
 *
 * @param pass the pass
 * @param index the group's index, 0 to 3
 * @param group the group
 * @param offset the dynamic offset, in bytes, a multiple of 256
 */
void nishgfx_compute_pass_set_bind_group_offset(NishGfxComputePass *pass, uint32_t index, NishGfxBindGroup *group,
                                                uint32_t offset);
/**
 * Dispatch x * y * z workgroups of the pass's pipeline.
 *
 * @param pass the pass
 * @param x workgroups along x
 * @param y workgroups along y
 * @param z workgroups along z
 */
void nishgfx_compute_pass_dispatch(NishGfxComputePass *pass, uint32_t x, uint32_t y, uint32_t z);
/**
 * End the pass and free it.
 *
 * @param pass the pass, freed by this call
 */
void nishgfx_compute_pass_end(NishGfxComputePass *pass);
/**
 * Copy `bytes` of `buffer` from `offset` into dst: through a map-read staging
 * buffer, waiting for the map with the shim's bounded event loop. Refuses
 * before any GPU work when the range runs past the buffer or past dst.
 *
 * @param device the device the buffer lives on
 * @param buffer the buffer to read, made with WGPUBufferUsage_CopySrc
 * @param offset the byte offset into buffer, a multiple of 4
 * @param dst the memory the bytes are copied into
 * @param cap the bytes dst holds
 * @param bytes how many bytes to copy, a positive multiple of 4
 * @returns 0; NISHGFX_READ_NULL, _ALIGN, _PAST_BUFFER, _PAST_DST or
 *   _NOT_COPY_SRC (dst untouched); NISHGFX_READ_FAILED when the map fails
 */
int32_t nishgfx_buffer_read(NishGfxDevice *device, NishGfxBuffer *buffer, uint64_t offset, void *dst, size_t cap,
                            uint64_t bytes);
/**
 * Copy `count` f32 values of `buffer` from `offset` into dst, as
 * `nishgfx_buffer_read` copies count * 4 bytes.
 *
 * @param device the device the buffer lives on
 * @param buffer the buffer to read, made with WGPUBufferUsage_CopySrc
 * @param offset the byte offset into buffer, a multiple of 4
 * @param dst the values are copied into
 * @param cap the values dst holds
 * @param count how many values to copy, at least 1
 * @returns 0, or a NISHGFX_READ_ code as `nishgfx_buffer_read` answers;
 *   _PAST_DST when count > cap
 */
int32_t nishgfx_buffer_read_f32(NishGfxDevice *device, NishGfxBuffer *buffer, uint64_t offset, float *dst,
                                size_t cap, uint64_t count);

/* ---- adapter name ------------------------------------------------------ */

/**
 * Copy the adapter's name, the device name wgpu reports (its description when
 * the device name is empty), into out as NUL-terminated UTF-8. A name longer
 * than cap - 1 bytes is cut to cap - 1.
 *
 * @param adapter the adapter to name
 * @param out the buffer the name is copied into
 * @param cap the bytes out holds
 * @returns the name's bytes copied, not counting the NUL; -1 (out untouched)
 *   when adapter or out is null, cap is 0, or wgpu answers no information
 */
int32_t nishgfx_adapter_name(NishGfxAdapter *adapter, void *out, size_t cap);

#ifdef __cplusplus
}
#endif

#endif /* NISH_GFX_H */
