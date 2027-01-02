/*
 * nish-gfx.c: the shim nish-gfx.h declares, over wgpu-native and SDL3.
 *
 * Every WebGPU request that answers through a callback is made synchronous
 * here: the callback runs in WGPUCallbackMode_AllowProcessEvents mode and
 * writes into a struct on the caller's stack, and a bounded loop of
 * wgpuInstanceProcessEvents() waits for it. The shim never calls
 * wgpuInstanceWaitAny() and never waits on a clock. Buffer readback maps with
 * wgpuBufferMapAsync() and blocks in wgpuDevicePoll(wait = true), which
 * returns once the queue is idle.
 *
 * Errors are copied, never handed to Nish code as they happen: the
 * device-lost and uncaptured-error callbacks (always installed) and the
 * shim's own failures put the kind and at most NISHGFX_ERROR_MESSAGE_MAX
 * bytes of the message into a fixed ring of NISHGFX_ERROR_RING entries under
 * the ring's mutex. A report that finds the ring full is counted, not kept.
 */
#include "nish-gfx.h"

#include <pthread.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#include <SDL3/SDL.h>
#include <webgpu/webgpu.h>
#include <webgpu/wgpu.h>

/* How many wgpuInstanceProcessEvents() rounds an adapter or device request
 * gets before it is given up as never answered. wgpu-native answers both
 * within the first round on every backend it has. */
#define NISHGFX_PROCESS_ROUNDS 1000

#define NISHGFX_MAX_ATTRIBUTES 16
#define NISHGFX_MAX_BINDINGS 16

/* ---- the error ring ---------------------------------------------------- */

typedef struct NishGfxError {
  int32_t kind;
  char message[NISHGFX_ERROR_MESSAGE_MAX + 1];
} NishGfxError;

typedef struct NishGfxRing {
  pthread_mutex_t lock;
  NishGfxError entries[NISHGFX_ERROR_RING];
  uint32_t head;  /* the oldest entry */
  uint32_t count; /* entries queued */
  uint32_t dropped;
} NishGfxRing;

static void ring_init(NishGfxRing *ring) {
  memset(ring, 0, sizeof *ring);
  pthread_mutex_init(&ring->lock, NULL);
}

static void ring_destroy(NishGfxRing *ring) { pthread_mutex_destroy(&ring->lock); }

/* Queue one report. `len` may be WGPU_STRLEN for a NUL-terminated message;
 * the copy keeps at most NISHGFX_ERROR_MESSAGE_MAX bytes and always ends in
 * a NUL. */
static void ring_push(NishGfxRing *ring, int32_t kind, const char *msg, size_t len) {
  if (msg == NULL) len = 0;
  else if (len == WGPU_STRLEN) len = strlen(msg);
  if (len > NISHGFX_ERROR_MESSAGE_MAX) len = NISHGFX_ERROR_MESSAGE_MAX;
  pthread_mutex_lock(&ring->lock);
  if (ring->count == NISHGFX_ERROR_RING) {
    if (ring->dropped != UINT32_MAX) ring->dropped++;
  } else {
    NishGfxError *e = &ring->entries[(ring->head + ring->count) % NISHGFX_ERROR_RING];
    e->kind = kind;
    if (len > 0) memcpy(e->message, msg, len);
    e->message[len] = '\0';
    ring->count++;
  }
  pthread_mutex_unlock(&ring->lock);
}

static int32_t ring_pop(NishGfxRing *ring, void *msg, size_t cap) {
  int32_t kind = NISHGFX_ERROR_NONE;
  pthread_mutex_lock(&ring->lock);
  if (ring->count > 0) {
    NishGfxError *e = &ring->entries[ring->head];
    kind = e->kind;
    if (msg != NULL && cap > 0) {
      size_t len = strlen(e->message);
      if (len > cap - 1) len = cap - 1;
      memcpy(msg, e->message, len);
      ((char *)msg)[len] = '\0';
    }
    ring->head = (ring->head + 1) % NISHGFX_ERROR_RING;
    ring->count--;
  }
  pthread_mutex_unlock(&ring->lock);
  return kind;
}

/* ---- the handles ------------------------------------------------------- */

/* The bytes of text a window's queued events hold. Each of a full ring's 64 can
 * be 256 long, which is more than an input method shows at once. */
#define NISHGFX_TEXT_BYTES 16384

struct NishGfxInstance {
  WGPUInstance instance;
  NishGfxRing errors;
};

struct NishGfxWindow {
  SDL_Window *window;
  NishGfxEvent events[NISHGFX_EVENT_RING];
  uint32_t head, count, dropped;
  bool gamepads; /* whether SDL_INIT_GAMEPAD came up, and so is quit on release */
  SDL_Gamepad *pads[NISHGFX_PADS];
  SDL_JoystickID pad_ids[NISHGFX_PADS];
  int32_t edges[4]; /* the safe area the last event told of; 0s before one */
  /* The texts of the queued NISHGFX_EVENT_TEXT and _EDITING, one after another. */
  char text[NISHGFX_TEXT_BYTES];
  uint32_t text_used;
  uint32_t said, said_length; /* where the text of the event read last is */
};

struct NishGfxSurface {
  NishGfxInstance *instance;
  SDL_Window *window; /* for its pixel size when the surface is reconfigured */
  SDL_MetalView metal_view;
  WGPUSurface surface;
  WGPUSurfaceConfiguration config;
  WGPUDevice device; /* the device configure saw, for its error ring */
  NishGfxDevice *owner;
  WGPUTexture texture;
  NishGfxView *view;
  WGPUTextureFormat other; /* the other sRGB form a frame may be viewed in; Undefined for none */
};

struct NishGfxAdapter {
  WGPUAdapter adapter;
};

struct NishGfxDevice {
  NishGfxInstance *instance;
  WGPUDevice device;
  WGPUQueue queue;
  NishGfxRing errors;
  uint32_t lost; /* under errors.lock: on_lost may run on wgpu's own thread */
  /* The buffers and textures this device made (nishgfx_device_created). */
  uint32_t created[2];
  /* The pass layout (nishgfx_pipeline_desc_pass_layout), made on first use. */
  WGPUBindGroupLayout pass_group_layout;
  WGPUPipelineLayout pass_layout;
  WGPUShaderModule shared[NISHGFX_SHARED_SHADERS]; /* nishgfx_shader_shared; NULL is an empty slot */
  struct NishGfxUi *ui; /* nishgfx_ui_open; NULL until nish/ui's GPU painter asks */
};

struct NishGfxBuffer {
  WGPUBuffer buffer;
};

struct NishGfxShader {
  WGPUShaderModule module;
};

struct NishGfxPipelineDesc {
  WGPUShaderModule module;
  char *vs_entry, *fs_entry;
  WGPUTextureFormat color_format;
  uint64_t stride;
  WGPUPrimitiveTopology topology;
  uint32_t blend;
  WGPUTextureFormat depth_format; /* Undefined for no depth attachment */
  WGPUCompareFunction depth_compare;
  int depth_write;
  int32_t depth_bias;
  float depth_slope;
  uint32_t samples;
  uint32_t step;
  WGPUPipelineLayout layout; /* null for the automatic layout */
  WGPUCullMode cull;
  size_t attribute_count;
  WGPUVertexAttribute attributes[NISHGFX_MAX_ATTRIBUTES];
  uint64_t instance_stride; /* 0 for no second buffer */
  size_t instance_attribute_count;
  WGPUVertexAttribute instance_attributes[NISHGFX_MAX_ATTRIBUTES];
};

struct NishGfxPipeline {
  WGPURenderPipeline pipeline;
};

struct NishGfxBindGroupDesc {
  WGPUBindGroupLayout layout;
  size_t entry_count;
  WGPUBindGroupEntry entries[NISHGFX_MAX_BINDINGS];
};

/* A group from nishgfx_bind_group_create() has only `group`; one from
 * nishgfx_bind_group_new() also holds its entries, each with a reference on
 * what it binds, and builds `group` again when an entry changed. */
struct NishGfxBindGroup {
  WGPUBindGroup group;
  NishGfxDevice *device; /* null for a group nishgfx_bind_group_create() built */
  WGPUBindGroupLayout layout;
  int dirty;
  size_t entry_count;
  WGPUBindGroupEntry entries[NISHGFX_MAX_BINDINGS];
};

struct NishGfxEncoder {
  WGPUCommandEncoder encoder;
  NishGfxDevice *device;
};

struct NishGfxTexture {
  uint32_t width, height;
  uint32_t texel; /* bytes a pixel: 4 for RGBA8Unorm, 1 for R8Unorm */
  WGPUTexture texture;
  WGPUTextureView view;
};

struct NishGfxSampler {
  WGPUSampler sampler;
};

struct NishGfxPass {
  WGPURenderPassEncoder pass;
};

struct NishGfxView {
  WGPUTextureView view;
  WGPUTextureView depth;   /* null for a view with no depth attachment */
  WGPUTextureView resolve; /* where a multisampled `view` resolves; null for none */
  int discard;             /* the pass keeps no depth, and no colour it resolved */
  WGPUTexture texture;     /* the one-sample colour behind it, borrowed */
  WGPUTextureFormat format; /* that texture's, for a view of its other sRGB form */
};

struct NishGfxWindowTarget {
  WGPUTexture color; /* multisampled; null at one sample */
  WGPUTexture depth; /* null with no depth attachment */
  WGPUTextureView color_view, depth_view;
  WGPUTextureView frame; /* this frame's own view in `format`; null while the frame's is in it */
  WGPUTextureFormat format;
  uint32_t width, height;
  NishGfxView view;
};

struct NishGfxOffscreen {
  NishGfxDevice *device;
  uint32_t width, height;
  uint32_t padded_row; /* bytesPerRow, width * 4 rounded up to 256 */
  WGPUTexture texture;
  WGPUTextureView color; /* the view of `texture`, which a draw samples */
  WGPUTexture many;      /* the multisampled colour that resolves into it; null at one sample */
  WGPUTexture depth;     /* null with no depth attachment */
  int sampled;           /* whether a draw may sample `depth` */
  int srgb_views;        /* whether `texture` may be viewed in its other sRGB form */
  NishGfxView view;
  WGPUBuffer readback; /* null for a format the readback does not take */
};

static WGPUStringView string_view(const char *s) {
  WGPUStringView v = WGPU_STRING_VIEW_INIT;
  if (s != NULL) {
    v.data = s;
    v.length = strlen(s);
  }
  return v;
}

static char *copy_string(const char *s) {
  if (s == NULL) return NULL;
  size_t n = strlen(s) + 1;
  char *out = malloc(n);
  if (out != NULL) memcpy(out, s, n);
  return out;
}

/* ---- instance ---------------------------------------------------------- */

NishGfxInstance *nishgfx_instance_create(void) {
  NishGfxInstance *inst = calloc(1, sizeof *inst);
  if (inst == NULL) return NULL;
  inst->instance = wgpuCreateInstance(NULL);
  if (inst->instance == NULL) {
    free(inst);
    return NULL;
  }
  ring_init(&inst->errors);
  return inst;
}

void nishgfx_instance_release(NishGfxInstance *inst) {
  if (inst == NULL) return;
  wgpuInstanceRelease(inst->instance);
  ring_destroy(&inst->errors);
  free(inst);
}

int32_t nishgfx_instance_error_next(NishGfxInstance *inst, void *msg, size_t cap) {
  return inst == NULL ? NISHGFX_ERROR_NONE : ring_pop(&inst->errors, msg, cap);
}

/* ---- window and events ------------------------------------------------- */

static void event_push(NishGfxWindow *w, const NishGfxEvent *e);

NishGfxWindow *nishgfx_window_create(const char *title, uint32_t width, uint32_t height) {
  if (width == 0 || height == 0 || width > INT32_MAX || height > INT32_MAX) return NULL;
  if (!SDL_InitSubSystem(SDL_INIT_VIDEO)) return NULL;
  NishGfxWindow *w = calloc(1, sizeof *w);
  if (w == NULL) {
    SDL_QuitSubSystem(SDL_INIT_VIDEO);
    return NULL;
  }
  /* HIGH_PIXEL_DENSITY gives a HiDPI display's window a surface of its device
   * pixels, not of its points scaled up. */
  SDL_WindowFlags flags = SDL_WINDOW_RESIZABLE | SDL_WINDOW_HIGH_PIXEL_DENSITY;
#ifdef __APPLE__
  /* Only cocoa makes Metal views: SDL refuses a METAL window under any other
   * driver (the offscreen one included) instead of ignoring the flag. */
  const char *driver = SDL_GetCurrentVideoDriver();
  if (driver != NULL && strcmp(driver, "cocoa") == 0) flags |= SDL_WINDOW_METAL;
#endif
  /* wgpu-native draws the window, so it holds no GL context. Without this
   * property SDL adds OpenGL to a macOS window that asks for no backend, and
   * the offscreen driver fails loading GL ("That operation is not supported"). */
  SDL_PropertiesID props = SDL_CreateProperties();
  if (props == 0) {
    free(w);
    SDL_QuitSubSystem(SDL_INIT_VIDEO);
    return NULL;
  }
  SDL_SetStringProperty(props, SDL_PROP_WINDOW_CREATE_TITLE_STRING, title != NULL ? title : "");
  SDL_SetNumberProperty(props, SDL_PROP_WINDOW_CREATE_WIDTH_NUMBER, (Sint64)width);
  SDL_SetNumberProperty(props, SDL_PROP_WINDOW_CREATE_HEIGHT_NUMBER, (Sint64)height);
  SDL_SetNumberProperty(props, SDL_PROP_WINDOW_CREATE_FLAGS_NUMBER, (Sint64)flags);
  SDL_SetBooleanProperty(props, SDL_PROP_WINDOW_CREATE_EXTERNAL_GRAPHICS_CONTEXT_BOOLEAN, true);
  w->window = SDL_CreateWindowWithProperties(props);
  SDL_DestroyProperties(props);
  if (w->window == NULL) {
    free(w);
    SDL_QuitSubSystem(SDL_INIT_VIDEO);
    return NULL;
  }
  /* A machine with no gamepad support still gets its window. */
  w->gamepads = SDL_InitSubSystem(SDL_INIT_GAMEPAD);
  /* The window's first size, in device pixels, is its first event: a HiDPI
   * window's differs from the points it was asked for, and the game reads
   * its size from the first frame. */
  int pw = 0, ph = 0;
  if (SDL_GetWindowSizeInPixels(w->window, &pw, &ph) && pw > 0 && ph > 0) {
    NishGfxEvent first;
    memset(&first, 0, sizeof first);
    first.kind = NISHGFX_EVENT_RESIZED;
    first.width = (uint32_t)pw;
    first.height = (uint32_t)ph;
    first.time = SDL_GetTicksNS();
    event_push(w, &first);
  }
  return w;
}

/* The window whose events were polled last: nishgfx_pad_rumble rumbles its
 * pads, nishgfx_relative_mouse locks its pointer and the nishgfx_text_ calls
 * write in it, since std/gfx.ts asks for each right after that window's turn. */
static NishGfxWindow *rumble_window = NULL;

void nishgfx_window_release(NishGfxWindow *w) {
  if (w == NULL) return;
  if (rumble_window == w) rumble_window = NULL;
  for (int i = 0; i < NISHGFX_PADS; i++) {
    if (w->pads[i] != NULL) SDL_CloseGamepad(w->pads[i]);
  }
  if (w->gamepads) SDL_QuitSubSystem(SDL_INIT_GAMEPAD);
  SDL_DestroyWindow(w->window);
  free(w);
  SDL_QuitSubSystem(SDL_INIT_VIDEO);
}

/* The window lost or gained the keyboard's focus: std/gfx/input.ts's
 * GFX_WINDOW_FOCUS_LOST and GFX_WINDOW_FOCUS_GAINED. */
#ifndef NISHGFX_EVENT_FOCUS_LOST
#define NISHGFX_EVENT_FOCUS_LOST 17
#endif
#ifndef NISHGFX_EVENT_FOCUS_GAINED
#define NISHGFX_EVENT_FOCUS_GAINED 18
#endif

/* The longest text copied or pasted: std/gfx/text.ts's GFX_CLIPBOARD_BYTES. */
#define NISHGFX_CLIPBOARD_BYTES 65536

int32_t nishgfx_event_text(uint8_t *out, size_t n);
int32_t nishgfx_text_listen(int32_t on, int32_t line, int32_t masked);
int32_t nishgfx_text_area(int32_t x, int32_t y, int32_t width, int32_t height);
int32_t nishgfx_clipboard_set(const uint8_t *text, size_t n, int32_t length);
int32_t nishgfx_clipboard_get(uint8_t *out, size_t n);
int32_t nishgfx_pad_rumble(int32_t slot, int32_t low, int32_t high, int32_t ms);
int32_t nishgfx_relative_mouse(int32_t on);

/* The slot a gamepad's joystick id is open in, or -1. */
static int pad_slot(const NishGfxWindow *w, SDL_JoystickID id) {
  for (int i = 0; i < NISHGFX_PADS; i++) {
    if (w->pads[i] != NULL && w->pad_ids[i] == id) return i;
  }
  return -1;
}

static void event_push(NishGfxWindow *w, const NishGfxEvent *e) {
  if (w->count == NISHGFX_EVENT_RING) {
    if (w->dropped != UINT32_MAX) w->dropped++;
    return;
  }
  w->events[(w->head + w->count) % NISHGFX_EVENT_RING] = *e;
  w->count++;
}

/* Keeps an event's text with the window until the event is read. An SDL event's
 * text can have any length: one the window has no room for is left out whole,
 * and answers false. */
static bool text_keep(NishGfxWindow *w, const char *text, NishGfxEvent *e) {
  if (text == NULL) text = "";
  if (w->count == 0) w->text_used = 0;
  const uint32_t room = NISHGFX_TEXT_BYTES - w->text_used;
  const size_t length = SDL_strnlen(text, (size_t)room + 1);
  if (length > room) {
    if (w->dropped != UINT32_MAX) w->dropped++;
    return false;
  }
  memcpy(w->text + w->text_used, text, length);
  e->width = w->text_used;
  e->key = (uint32_t)length;
  w->text_used += (uint32_t)length;
  return true;
}

/* Device pixels to one of the window's points; 1 for an answer no display has. */
static float window_density(NishGfxWindow *w) {
  float density = SDL_GetWindowPixelDensity(w->window);
  return density > 0.0f && density <= 16.0f ? density : 1.0f;
}

/* Copies one SDL event into the ring as a NishGfxEvent, when it is one the
 * shim reports; answers whether it was queued. */
static bool event_take(NishGfxWindow *w, const SDL_Event *evp) {
  const SDL_Event ev = *evp;
  /* SDL gives the mouse in the window's points; the game draws and reads
   * its size in device pixels, so the mouse is scaled to them. */
  float density = window_density(w);
  {
    NishGfxEvent e;
    memset(&e, 0, sizeof e);
    switch (ev.type) {
    case SDL_EVENT_QUIT:
    case SDL_EVENT_WINDOW_CLOSE_REQUESTED:
      e.kind = NISHGFX_EVENT_QUIT;
      break;
    case SDL_EVENT_KEY_DOWN:
    case SDL_EVENT_KEY_UP:
      e.kind = ev.type == SDL_EVENT_KEY_DOWN ? NISHGFX_EVENT_KEY_DOWN : NISHGFX_EVENT_KEY_UP;
      e.key = ev.key.key;
      e.dx = (float)ev.key.scancode;
      e.button = ev.type == SDL_EVENT_KEY_DOWN && ev.key.repeat ? 1 : 0;
      e.modifiers = ev.key.mod;
      break;
    case SDL_EVENT_TEXT_INPUT:
      e.kind = NISHGFX_EVENT_TEXT;
      if (!text_keep(w, ev.text.text, &e)) return false;
      break;
    case SDL_EVENT_TEXT_EDITING:
      e.kind = NISHGFX_EVENT_TEXT_EDITING;
      e.x = (float)ev.edit.start;
      e.y = (float)ev.edit.length;
      if (!text_keep(w, ev.edit.text, &e)) return false;
      break;
    case SDL_EVENT_MOUSE_MOTION:
      e.kind = NISHGFX_EVENT_MOUSE_MOVE;
      e.x = ev.motion.x * density;
      e.y = ev.motion.y * density;
      /* A finger's motion stands for no turn of a locked mouse. */
      if (ev.motion.which != SDL_TOUCH_MOUSEID) {
        e.dx = ev.motion.xrel * 256.0f;
        e.dy = ev.motion.yrel * 256.0f;
      }
      break;
    case SDL_EVENT_MOUSE_BUTTON_DOWN:
    case SDL_EVENT_MOUSE_BUTTON_UP:
      e.kind = ev.type == SDL_EVENT_MOUSE_BUTTON_DOWN ? NISHGFX_EVENT_MOUSE_DOWN : NISHGFX_EVENT_MOUSE_UP;
      e.button = ev.button.button;
      e.dx = ev.button.which == SDL_TOUCH_MOUSEID ? 1.0f : 0.0f;
      e.x = ev.button.x * density;
      e.y = ev.button.y * density;
      break;
    case SDL_EVENT_MOUSE_WHEEL:
      e.kind = NISHGFX_EVENT_WHEEL;
      e.x = ev.wheel.mouse_x * density;
      e.y = ev.wheel.mouse_y * density;
      /* In 1/256 notches, so a precise wheel's fraction of a notch reaches
       * std/gfx/input.ts, which scales a notch to GFX_WHEEL_NOTCH_PX. */
      e.dx = ev.wheel.x * 256.0f;
      e.dy = ev.wheel.y * 256.0f;
      break;
    case SDL_EVENT_WINDOW_FOCUS_LOST:
    case SDL_EVENT_WINDOW_FOCUS_GAINED:
      e.kind = ev.type == SDL_EVENT_WINDOW_FOCUS_LOST ? NISHGFX_EVENT_FOCUS_LOST : NISHGFX_EVENT_FOCUS_GAINED;
      break;
    case SDL_EVENT_WINDOW_PIXEL_SIZE_CHANGED:
      e.kind = NISHGFX_EVENT_RESIZED;
      e.width = ev.window.data1 > 0 ? (uint32_t)ev.window.data1 : 0;
      e.height = ev.window.data2 > 0 ? (uint32_t)ev.window.data2 : 0;
      break;
    case SDL_EVENT_WINDOW_DISPLAY_CHANGED:
      e.kind = NISHGFX_EVENT_DISPLAY_CHANGED;
      break;
    case SDL_EVENT_WINDOW_SAFE_AREA_CHANGED: {
      /* SDL sends one for each resize too, as the rectangle's size changed. */
      int32_t now[4];
      if (nishgfx_window_safe_area(w, now, 4) != 0 || memcmp(now, w->edges, sizeof now) == 0) return false;
      memcpy(w->edges, now, sizeof now);
      e.kind = NISHGFX_EVENT_SAFE_AREA_CHANGED;
      break;
    }
    case SDL_EVENT_FINGER_DOWN:
    case SDL_EVENT_FINGER_UP:
    case SDL_EVENT_FINGER_MOTION: {
      int pw = 0, ph = 0;
      if (!SDL_GetWindowSizeInPixels(w->window, &pw, &ph)) return false;
      e.kind = ev.type == SDL_EVENT_FINGER_DOWN ? NISHGFX_EVENT_TOUCH_DOWN
               : ev.type == SDL_EVENT_FINGER_UP ? NISHGFX_EVENT_TOUCH_UP
                                                : NISHGFX_EVENT_TOUCH_MOVE;
      e.button = (uint32_t)(ev.tfinger.fingerID & 0x7fffffff);
      e.x = ev.tfinger.x * (float)pw;
      e.y = ev.tfinger.y * (float)ph;
      e.dx = ev.tfinger.dx * (float)pw;
      e.dy = ev.tfinger.dy * (float)ph;
      break;
    }
    case SDL_EVENT_GAMEPAD_ADDED: {
      if (pad_slot(w, ev.gdevice.which) >= 0) return false;
      int slot = -1;
      for (int i = 0; i < NISHGFX_PADS && slot < 0; i++) {
        if (w->pads[i] == NULL) slot = i;
      }
      if (slot < 0) return false;
      w->pads[slot] = SDL_OpenGamepad(ev.gdevice.which);
      if (w->pads[slot] == NULL) return false;
      w->pad_ids[slot] = ev.gdevice.which;
      e.kind = NISHGFX_EVENT_PAD_CONNECTED;
      e.key = (uint32_t)slot;
      break;
    }
    case SDL_EVENT_GAMEPAD_REMOVED: {
      int slot = pad_slot(w, ev.gdevice.which);
      if (slot < 0) return false;
      SDL_CloseGamepad(w->pads[slot]);
      w->pads[slot] = NULL;
      e.kind = NISHGFX_EVENT_PAD_CONNECTED;
      e.key = (uint32_t)slot;
      e.button = 1;
      break;
    }
    case SDL_EVENT_GAMEPAD_BUTTON_DOWN:
    case SDL_EVENT_GAMEPAD_BUTTON_UP: {
      int slot = pad_slot(w, ev.gbutton.which);
      if (slot < 0) return false;
      e.kind = ev.type == SDL_EVENT_GAMEPAD_BUTTON_DOWN ? NISHGFX_EVENT_PAD_DOWN : NISHGFX_EVENT_PAD_UP;
      e.key = (uint32_t)slot;
      e.button = ev.gbutton.button;
      break;
    }
    case SDL_EVENT_GAMEPAD_AXIS_MOTION: {
      int slot = pad_slot(w, ev.gaxis.which);
      if (slot < 0) return false;
      e.kind = NISHGFX_EVENT_PAD_AXIS;
      e.key = (uint32_t)slot;
      e.button = ev.gaxis.axis;
      e.dx = (float)ev.gaxis.value;
      break;
    }
    default:
      return false;
    }
    e.time = ev.common.timestamp;
    event_push(w, &e);
    return true;
  }
}

uint32_t nishgfx_events_poll(NishGfxWindow *w) {
  if (w == NULL) return 0;
  rumble_window = w;
  uint32_t queued = 0;
  SDL_Event ev;
  /* An event SDL still holds waits there, not dropped, until the ring has room. */
  while (w->count < NISHGFX_EVENT_RING && SDL_PollEvent(&ev)) {
    if (event_take(w, &ev)) queued++;
  }
  return queued;
}

uint32_t nishgfx_events_wait(NishGfxWindow *w, int32_t timeout_ms) {
  if (w == NULL) return 0;
  uint32_t queued = 0;
  SDL_Event ev;
  if (w->count < NISHGFX_EVENT_RING && SDL_WaitEventTimeout(&ev, timeout_ms < 0 ? -1 : timeout_ms) &&
      event_take(w, &ev))
    queued++;
  return queued + nishgfx_events_poll(w);
}

/* A float rounded to the nearest int32, saturating; NaN is 0. */
static int32_t round_i32(float v) {
  if (!(v == v)) return 0;
  if (v >= 2147483520.0f) return INT32_MAX;
  if (v <= -2147483648.0f) return INT32_MIN;
  return (int32_t)(v < 0 ? v - 0.5f : v + 0.5f);
}

/* How long before now `time` was, in 1/8 ms, saturating; 0 for one ahead of now. */
static int32_t event_age(uint64_t time) {
  const uint64_t now = SDL_GetTicksNS();
  if (time >= now) return 0;
  const uint64_t age = (now - time) / 125000;
  return age > INT32_MAX ? INT32_MAX : (int32_t)age;
}

int32_t nishgfx_event_read(NishGfxWindow *w, int32_t *out, size_t n) {
  if (out == NULL || n < NISHGFX_EVENT_WORDS) return -1;
  NishGfxEvent e;
  memset(&e, 0, sizeof e);
  uint32_t kind = nishgfx_event_next(w, &e);
  if (kind == NISHGFX_EVENT_TEXT || kind == NISHGFX_EVENT_TEXT_EDITING) {
    w->said = e.width;
    w->said_length = e.key;
  }
  out[0] = (int32_t)e.kind;
  out[1] = (int32_t)(e.key & 0x7fffffff);
  out[2] = (int32_t)(e.button & 0x7fffffff);
  out[3] = (int32_t)(e.modifiers & 0xffff);
  out[4] = round_i32(e.x);
  out[5] = round_i32(e.y);
  out[6] = round_i32(e.dx);
  out[7] = round_i32(e.dy);
  out[8] = (int32_t)(e.width & 0x7fffffff);
  out[9] = (int32_t)(e.height & 0x7fffffff);
  out[10] = kind == NISHGFX_EVENT_NONE ? 0 : event_age(e.time);
  return (int32_t)kind;
}

/* ---- text and the clipboard ------------------------------------------- */

/* Copies the text of the NISHGFX_EVENT_TEXT or _EDITING that was read last,
 * before the next events are polled. Answers its bytes, or -1 when `n` is less. */
int32_t nishgfx_event_text(uint8_t *out, size_t n) {
  const NishGfxWindow *w = rumble_window;
  if (w == NULL || out == NULL || n < w->said_length) return -1;
  memcpy(out, w->text + w->said, w->said_length);
  return (int32_t)w->said_length;
}

/* Starts text input for a field, or stops it. What an input method was making
 * for the field before is given up: the field has kept its text. */
int32_t nishgfx_text_listen(int32_t on, int32_t line, int32_t masked) {
  if (rumble_window == NULL) return -1;
  SDL_Window *window = rumble_window->window;
  if (SDL_TextInputActive(window)) {
    SDL_ClearComposition(window);
    SDL_StopTextInput(window);
  }
  if (on == 0) return 0;
  /* No properties is 0, which SDL takes as its defaults. */
  const SDL_PropertiesID props = SDL_CreateProperties();
  SDL_SetNumberProperty(props, SDL_PROP_TEXTINPUT_TYPE_NUMBER,
                        masked != 0 ? SDL_TEXTINPUT_TYPE_TEXT_PASSWORD_HIDDEN : SDL_TEXTINPUT_TYPE_TEXT);
  SDL_SetBooleanProperty(props, SDL_PROP_TEXTINPUT_MULTILINE_BOOLEAN, line == 0);
  if (masked != 0) {
    SDL_SetBooleanProperty(props, SDL_PROP_TEXTINPUT_AUTOCORRECT_BOOLEAN, false);
    SDL_SetNumberProperty(props, SDL_PROP_TEXTINPUT_CAPITALIZATION_NUMBER, SDL_CAPITALIZE_NONE);
  }
  const bool started = SDL_StartTextInputWithProperties(window, props);
  SDL_DestroyProperties(props);
  return started ? 0 : -1;
}

/* Says where the cursor is, in the window's device pixels, so that an input
 * method opens its list beside it. */
int32_t nishgfx_text_area(int32_t x, int32_t y, int32_t width, int32_t height) {
  if (rumble_window == NULL) return -1;
  const float density = window_density(rumble_window);
  const SDL_Rect area = {
      round_i32((float)x / density),
      round_i32((float)y / density),
      round_i32((float)width / density),
      round_i32((float)height / density),
  };
  return SDL_SetTextInputArea(rumble_window->window, &area, 0) ? 0 : -1;
}

/* Puts the first `length` of `text`'s `n` bytes on the clipboard. */
int32_t nishgfx_clipboard_set(const uint8_t *text, size_t n, int32_t length) {
  if (text == NULL || length < 0 || length > NISHGFX_CLIPBOARD_BYTES || (size_t)length > n) return -1;
  char *copy = malloc((size_t)length + 1);
  if (copy == NULL) return -1;
  memcpy(copy, text, (size_t)length);
  copy[length] = '\0';
  const bool set = SDL_SetClipboardText(copy);
  free(copy);
  return set ? 0 : -1;
}

/* Copies the clipboard's text. Answers its bytes, 0 when it has none, or -1 for
 * one longer than `n` or NISHGFX_CLIPBOARD_BYTES, which copies nothing. */
int32_t nishgfx_clipboard_get(uint8_t *out, size_t n) {
  if (out == NULL) return -1;
  char *text = SDL_GetClipboardText();
  if (text == NULL) return 0;
  const size_t most = n < NISHGFX_CLIPBOARD_BYTES ? n : NISHGFX_CLIPBOARD_BYTES;
  const size_t length = SDL_strnlen(text, most + 1);
  if (length <= most) memcpy(out, text, length);
  SDL_free(text);
  return length <= most ? (int32_t)length : -1;
}

int32_t nishgfx_window_set_fullscreen(NishGfxWindow *w, int32_t on) {
  if (w == NULL) return -1;
  return SDL_SetWindowFullscreen(w->window, on != 0) ? 0 : -1;
}

int32_t nishgfx_window_keep_awake(NishGfxWindow *w) {
  return w != NULL && SDL_DisableScreenSaver() ? 0 : -1;
}

/* `points` covered of an edge `length` points long, in device pixels. */
static int32_t edge_pixels(int64_t points, int length, float density) {
  int64_t covered = points < 0 ? 0 : points < length ? points : length;
  return round_i32((float)covered * density);
}

int32_t nishgfx_window_safe_area(NishGfxWindow *w, int32_t *out, size_t n) {
  if (w == NULL || out == NULL || n < 4) return -1;
  SDL_Rect r;
  int width = 0, height = 0;
  if (!SDL_GetWindowSafeArea(w->window, &r) || !SDL_GetWindowSize(w->window, &width, &height)) return -1;
  float density = window_density(w);
  out[0] = edge_pixels(r.x, width, density);
  out[1] = edge_pixels(r.y, height, density);
  out[2] = edge_pixels((int64_t)width - r.x - r.w, width, density);
  out[3] = edge_pixels((int64_t)height - r.y - r.h, height, density);
  return 0;
}

uint32_t nishgfx_display_refresh_millihz(NishGfxWindow *w) {
  if (w == NULL) return 0;
  SDL_DisplayID d = SDL_GetDisplayForWindow(w->window);
  if (d == 0) return 0;
  const SDL_DisplayMode *m = SDL_GetCurrentDisplayMode(d);
  if (m == NULL || !(m->refresh_rate > 0.0f) || m->refresh_rate > 4000.0f) return 0;
  return (uint32_t)(m->refresh_rate * 1000.0f + 0.5f);
}

uint32_t nishgfx_event_next(NishGfxWindow *w, NishGfxEvent *out) {
  if (w == NULL || out == NULL) return NISHGFX_EVENT_NONE;
  if (w->count == 0) {
    memset(out, 0, sizeof *out);
    return NISHGFX_EVENT_NONE;
  }
  *out = w->events[w->head];
  w->head = (w->head + 1) % NISHGFX_EVENT_RING;
  w->count--;
  return out->kind;
}

uint32_t nishgfx_events_dropped(NishGfxWindow *w) { return w == NULL ? 0 : w->dropped; }

/* ---- surface ----------------------------------------------------------- */

/* `format`'s other sRGB form, or Undefined for one with none. */
static WGPUTextureFormat other_srgb(WGPUTextureFormat format) {
  switch (format) {
  case WGPUTextureFormat_RGBA8Unorm: return WGPUTextureFormat_RGBA8UnormSrgb;
  case WGPUTextureFormat_RGBA8UnormSrgb: return WGPUTextureFormat_RGBA8Unorm;
  case WGPUTextureFormat_BGRA8Unorm: return WGPUTextureFormat_BGRA8UnormSrgb;
  case WGPUTextureFormat_BGRA8UnormSrgb: return WGPUTextureFormat_BGRA8Unorm;
  default: return WGPUTextureFormat_Undefined;
  }
}

NishGfxSurface *nishgfx_surface_create(NishGfxInstance *inst, NishGfxWindow *w) {
  if (inst == NULL || w == NULL) return NULL;
  NishGfxSurface *s = calloc(1, sizeof *s);
  if (s == NULL) return NULL;
  s->instance = inst;
  s->window = w->window;
  WGPUSurfaceDescriptor desc = WGPU_SURFACE_DESCRIPTOR_INIT;
  const char *driver = SDL_GetCurrentVideoDriver();
  if (driver == NULL) driver = "";
#ifdef __APPLE__
  WGPUSurfaceSourceMetalLayer metal = WGPU_SURFACE_SOURCE_METAL_LAYER_INIT;
  if (strcmp(driver, "cocoa") == 0) {
    s->metal_view = SDL_Metal_CreateView(w->window);
    metal.layer = s->metal_view != NULL ? SDL_Metal_GetLayer(s->metal_view) : NULL;
    if (metal.layer != NULL) desc.nextInChain = &metal.chain;
  }
#elif defined(_WIN32)
  WGPUSurfaceSourceWindowsHWND win = WGPU_SURFACE_SOURCE_WINDOWS_HWND_INIT;
  if (strcmp(driver, "windows") == 0) {
    SDL_PropertiesID props = SDL_GetWindowProperties(w->window);
    win.hwnd = SDL_GetPointerProperty(props, SDL_PROP_WINDOW_WIN32_HWND_POINTER, NULL);
    win.hinstance = SDL_GetPointerProperty(props, SDL_PROP_WINDOW_WIN32_INSTANCE_POINTER, NULL);
    if (win.hwnd != NULL) desc.nextInChain = &win.chain;
  }
#else
  SDL_PropertiesID props = SDL_GetWindowProperties(w->window);
  WGPUSurfaceSourceWaylandSurface wayland = WGPU_SURFACE_SOURCE_WAYLAND_SURFACE_INIT;
  WGPUSurfaceSourceXlibWindow xlib = WGPU_SURFACE_SOURCE_XLIB_WINDOW_INIT;
  if (strcmp(driver, "wayland") == 0) {
    wayland.display = SDL_GetPointerProperty(props, SDL_PROP_WINDOW_WAYLAND_DISPLAY_POINTER, NULL);
    wayland.surface = SDL_GetPointerProperty(props, SDL_PROP_WINDOW_WAYLAND_SURFACE_POINTER, NULL);
    if (wayland.display != NULL && wayland.surface != NULL) desc.nextInChain = &wayland.chain;
  } else if (strcmp(driver, "x11") == 0) {
    xlib.display = SDL_GetPointerProperty(props, SDL_PROP_WINDOW_X11_DISPLAY_POINTER, NULL);
    xlib.window = (uint64_t)SDL_GetNumberProperty(props, SDL_PROP_WINDOW_X11_WINDOW_NUMBER, 0);
    if (xlib.display != NULL && xlib.window != 0) desc.nextInChain = &xlib.chain;
  }
#endif
  if (desc.nextInChain == NULL) {
    char why[NISHGFX_ERROR_MESSAGE_MAX + 1];
    snprintf(why, sizeof why, "no WebGPU surface for SDL video driver \"%s\"", driver);
    ring_push(&inst->errors, NISHGFX_ERROR_INTERNAL, why, WGPU_STRLEN);
    nishgfx_surface_release(s);
    return NULL;
  }
  s->surface = wgpuInstanceCreateSurface(inst->instance, &desc);
  if (s->surface == NULL) {
    ring_push(&inst->errors, NISHGFX_ERROR_INTERNAL, "wgpuInstanceCreateSurface answered null", WGPU_STRLEN);
    nishgfx_surface_release(s);
    return NULL;
  }
  return s;
}

/* The view the UI pass draws on next, or NULL. Whatever frees a view clears it here. */
static NishGfxView *ui_view;

static void surface_drop_frame(NishGfxSurface *s) {
  if (s->view != NULL) {
    if (ui_view == s->view) ui_view = NULL;
    wgpuTextureViewRelease(s->view->view);
    free(s->view);
    s->view = NULL;
  }
  if (s->texture != NULL) {
    wgpuTextureRelease(s->texture);
    s->texture = NULL;
  }
}

void nishgfx_surface_release(NishGfxSurface *s) {
  if (s == NULL) return;
  surface_drop_frame(s);
  if (s->surface != NULL) {
    if (s->config.device != NULL) wgpuSurfaceUnconfigure(s->surface);
    wgpuSurfaceRelease(s->surface);
  }
#ifdef __APPLE__
  if (s->metal_view != NULL) SDL_Metal_DestroyView(s->metal_view);
#endif
  free(s);
}

static int has_mode(const WGPUSurfaceCapabilities *caps, WGPUPresentMode mode) {
  for (size_t i = 0; i < caps->presentModeCount; i++)
    if (caps->presentModes[i] == mode) return 1;
  return 0;
}

int32_t nishgfx_surface_configure(NishGfxSurface *s, NishGfxAdapter *adapter, NishGfxDevice *device,
                                  uint32_t width, uint32_t height, uint32_t vsync) {
  if (s == NULL || adapter == NULL || device == NULL) return -1;
  if (width == 0 || height == 0) {
    ring_push(&device->errors, NISHGFX_ERROR_VALIDATION, "a surface needs a width and height above 0", WGPU_STRLEN);
    return -1;
  }
  WGPUSurfaceCapabilities caps = WGPU_SURFACE_CAPABILITIES_INIT;
  if (wgpuSurfaceGetCapabilities(s->surface, adapter->adapter, &caps) != WGPUStatus_Success ||
      caps.formatCount == 0) {
    wgpuSurfaceCapabilitiesFreeMembers(caps);
    ring_push(&device->errors, NISHGFX_ERROR_INTERNAL, "the surface offers no texture format", WGPU_STRLEN);
    return -1;
  }
  WGPUPresentMode mode = WGPUPresentMode_Fifo;
  if (!vsync) {
    if (has_mode(&caps, WGPUPresentMode_Mailbox)) mode = WGPUPresentMode_Mailbox;
    else if (has_mode(&caps, WGPUPresentMode_Immediate)) mode = WGPUPresentMode_Immediate;
  }
  WGPUSurfaceConfiguration config = WGPU_SURFACE_CONFIGURATION_INIT;
  config.device = device->device;
  config.format = caps.formats[0];
  config.usage = WGPUTextureUsage_RenderAttachment;
  config.width = width;
  config.height = height;
  config.alphaMode = caps.alphaModeCount > 0 ? caps.alphaModes[0] : WGPUCompositeAlphaMode_Auto;
  config.presentMode = mode;
  wgpuSurfaceCapabilitiesFreeMembers(caps);
  config.viewFormatCount = s->other != WGPUTextureFormat_Undefined ? 1 : 0;
  config.viewFormats = &s->other;
  surface_drop_frame(s);
  wgpuSurfaceConfigure(s->surface, &config);
  s->config = config;
  s->owner = device;
  return 0;
}

uint32_t nishgfx_surface_srgb(NishGfxSurface *s, NishGfxAdapter *adapter, uint32_t srgb) {
  if (s == NULL || s->config.device == NULL) return 0;
  WGPUTextureFormat format = s->config.format;
  WGPUTextureFormat other = other_srgb(format);
  int is_srgb = format == WGPUTextureFormat_RGBA8UnormSrgb || format == WGPUTextureFormat_BGRA8UnormSrgb;
  if (other == WGPUTextureFormat_Undefined || is_srgb == (srgb != 0)) return (uint32_t)format;
  if (s->other != other) {
    /* wgpu-native ends the process on a view format the adapter does not take. */
    if (!nishgfx_adapter_srgb_views(adapter, 1)) return (uint32_t)format;
    /* A surface takes its view formats only when it is configured. */
    s->other = other;
    s->config.viewFormatCount = 1;
    s->config.viewFormats = &s->other;
    surface_drop_frame(s);
    wgpuSurfaceConfigure(s->surface, &s->config);
  }
  return (uint32_t)other;
}

uint32_t nishgfx_surface_format(NishGfxSurface *s) { return s == NULL ? 0 : (uint32_t)s->config.format; }

uint32_t nishgfx_surface_present_mode(NishGfxSurface *s) { return s == NULL ? 0 : (uint32_t)s->config.presentMode; }

NishGfxView *nishgfx_surface_acquire(NishGfxSurface *s) {
  if (s == NULL || s->config.device == NULL) return NULL;
  surface_drop_frame(s);
  WGPUSurfaceTexture frame = WGPU_SURFACE_TEXTURE_INIT;
  wgpuSurfaceGetCurrentTexture(s->surface, &frame);
  switch (frame.status) {
  case WGPUSurfaceGetCurrentTextureStatus_SuccessOptimal:
  case WGPUSurfaceGetCurrentTextureStatus_SuccessSuboptimal:
    break;
  case WGPUSurfaceGetCurrentTextureStatus_Timeout:
  case WGPUSurfaceGetCurrentTextureStatus_Outdated:
  case WGPUSurfaceGetCurrentTextureStatus_Lost:
    if (frame.texture != NULL) wgpuTextureRelease(frame.texture);
    /* At the window's size now; a minimised window's 0 waits for a frame
     * where it has one. */
    int pw = 0, ph = 0;
    if (!SDL_GetWindowSizeInPixels(s->window, &pw, &ph) || pw <= 0 || ph <= 0) return NULL;
    s->config.width = (uint32_t)pw;
    s->config.height = (uint32_t)ph;
    wgpuSurfaceConfigure(s->surface, &s->config);
    return NULL;
  default:
    if (frame.texture != NULL) wgpuTextureRelease(frame.texture);
    ring_push(&s->owner->errors, NISHGFX_ERROR_INTERNAL, "the surface could not give a frame", WGPU_STRLEN);
    return NULL;
  }
  s->texture = frame.texture;
  s->view = calloc(1, sizeof *s->view);
  if (s->view == NULL) {
    surface_drop_frame(s);
    return NULL;
  }
  s->view->view = wgpuTextureCreateView(frame.texture, NULL);
  s->view->texture = frame.texture;
  s->view->format = s->config.format;
  return s->view;
}

NishGfxView *nishgfx_surface_frame(NishGfxSurface *s) { return s == NULL ? NULL : s->view; }

void nishgfx_surface_present(NishGfxSurface *s) {
  if (s == NULL || s->texture == NULL) return;
  wgpuSurfacePresent(s->surface);
  surface_drop_frame(s);
}

/* ---- adapter and device ------------------------------------------------ */

typedef struct AdapterAnswer {
  int done;
  WGPURequestAdapterStatus status;
  WGPUAdapter adapter;
  char message[NISHGFX_ERROR_MESSAGE_MAX + 1];
} AdapterAnswer;

static void copy_view(char *dst, WGPUStringView v) {
  size_t len = v.data == NULL ? 0 : v.length == WGPU_STRLEN ? strlen(v.data) : v.length;
  if (len > NISHGFX_ERROR_MESSAGE_MAX) len = NISHGFX_ERROR_MESSAGE_MAX;
  if (len > 0) memcpy(dst, v.data, len);
  dst[len] = '\0';
}

static void on_adapter(WGPURequestAdapterStatus status, WGPUAdapter adapter, WGPUStringView message,
                       void *userdata1, void *userdata2) {
  (void)userdata2;
  AdapterAnswer *a = userdata1;
  a->status = status;
  a->adapter = adapter;
  copy_view(a->message, message);
  a->done = 1;
}

NishGfxAdapter *nishgfx_adapter_request(NishGfxInstance *inst, NishGfxSurface *surface, uint32_t power) {
  if (inst == NULL) return NULL;
  WGPURequestAdapterOptions options = WGPU_REQUEST_ADAPTER_OPTIONS_INIT;
  options.powerPreference = (WGPUPowerPreference)power;
  options.compatibleSurface = surface != NULL ? surface->surface : NULL;
#ifdef _WIN32
  /* wgpu-native's Windows build also carries Vulkan and GL; DX12 is the one
     every Windows 10+ machine has, WARP included, so the pick is pinned. */
  options.backendType = WGPUBackendType_D3D12;
#endif
  AdapterAnswer answer;
  memset(&answer, 0, sizeof answer);
  WGPURequestAdapterCallbackInfo info = WGPU_REQUEST_ADAPTER_CALLBACK_INFO_INIT;
  info.mode = WGPUCallbackMode_AllowProcessEvents;
  info.callback = on_adapter;
  info.userdata1 = &answer;
  wgpuInstanceRequestAdapter(inst->instance, &options, info);
  for (int i = 0; !answer.done && i < NISHGFX_PROCESS_ROUNDS; i++) wgpuInstanceProcessEvents(inst->instance);
  if (!answer.done) {
    /* The callback still points at `answer`, which is about to go away: a
     * request wgpu-native never answers is a bug the shim cannot recover
     * from safely, so it stops the process rather than return into it. */
    ring_push(&inst->errors, NISHGFX_ERROR_INTERNAL, "the adapter request was never answered", WGPU_STRLEN);
    abort();
  }
  if (answer.status != WGPURequestAdapterStatus_Success || answer.adapter == NULL) {
    ring_push(&inst->errors, NISHGFX_ERROR_INTERNAL,
              answer.message[0] != '\0' ? answer.message : "no adapter", WGPU_STRLEN);
    if (answer.adapter != NULL) wgpuAdapterRelease(answer.adapter);
    return NULL;
  }
  NishGfxAdapter *a = calloc(1, sizeof *a);
  if (a == NULL) {
    wgpuAdapterRelease(answer.adapter);
    return NULL;
  }
  a->adapter = answer.adapter;
  return a;
}

void nishgfx_adapter_release(NishGfxAdapter *a) {
  if (a == NULL) return;
  wgpuAdapterRelease(a->adapter);
  free(a);
}

/* What the check below reads of Vulkan, whose headers the shim does not need
 * otherwise. The layouts are fixed by the Vulkan 1.0 ABI. */
typedef void (*VkCall)(void);
typedef VkCall (*VkProc)(void *instance, const char *name);
typedef struct VkBareInstance { /* VkInstanceCreateInfo, asking for nothing */
  int32_t type;
  const void *next;
  uint32_t flags;
  const void *app;
  uint32_t layers;
  const void *layer_names;
  uint32_t extensions;
  const void *extension_names;
} VkBareInstance;
typedef struct VkExtension { /* VkExtensionProperties */
  char name[256];
  uint32_t version;
} VkExtension;
/* VkPhysicalDeviceProperties is 824 bytes and starts with four uint32_t: the
 * API and driver versions, then the vendor and device IDs. */
typedef union VkProperties {
  uint32_t word[512];
  uint64_t align;
} VkProperties;
#define VK_DEVICES 16

/* Whether the Vulkan device `gpu` lists VK_KHR_swapchain_mutable_format. */
static int vk_mutable_swapchain(void *gpu, int32_t (*list)(void *, const char *, uint32_t *, VkExtension *)) {
  uint32_t count = 0;
  if (list(gpu, NULL, &count, NULL) != 0 || count == 0) return 0;
  VkExtension *all = calloc(count, sizeof *all);
  if (all == NULL) return 0;
  int found = 0;
  if (list(gpu, NULL, &count, all) == 0)
    for (uint32_t i = 0; i < count && !found; i++)
      found = strncmp(all[i].name, "VK_KHR_swapchain_mutable_format", sizeof all[i].name) == 0;
  free(all);
  return found;
}

/* wgpu-native takes a surface's view formats on Vulkan only over a device with
 * VK_KHR_swapchain_mutable_format, and webgpu.h has no way to ask, so this asks
 * Vulkan. Every device with the adapter's IDs has to have it; anything that
 * cannot be asked answers no. */
static int vk_surface_views(uint32_t vendor, uint32_t device) {
  SDL_SharedObject *lib = SDL_LoadObject("libvulkan.so.1");
  if (lib == NULL) return 0;
  int known = 0, all = 1;
  VkProc proc = (VkProc)SDL_LoadFunction(lib, "vkGetInstanceProcAddr");
  int32_t (*create)(const VkBareInstance *, const void *, void **) =
      proc != NULL ? (int32_t (*)(const VkBareInstance *, const void *, void **))proc(NULL, "vkCreateInstance") : NULL;
  VkBareInstance bare;
  memset(&bare, 0, sizeof bare);
  bare.type = 1; /* VK_STRUCTURE_TYPE_INSTANCE_CREATE_INFO */
  void *vk = NULL;
  if (create != NULL && create(&bare, NULL, &vk) == 0 && vk != NULL) {
    int32_t (*gpus)(void *, uint32_t *, void **) =
        (int32_t (*)(void *, uint32_t *, void **))proc(vk, "vkEnumeratePhysicalDevices");
    void (*about)(void *, VkProperties *) =
        (void (*)(void *, VkProperties *))proc(vk, "vkGetPhysicalDeviceProperties");
    int32_t (*list)(void *, const char *, uint32_t *, VkExtension *) =
        (int32_t (*)(void *, const char *, uint32_t *, VkExtension *))proc(vk, "vkEnumerateDeviceExtensionProperties");
    void (*destroy)(void *, const void *) = (void (*)(void *, const void *))proc(vk, "vkDestroyInstance");
    void *found[VK_DEVICES];
    uint32_t count = VK_DEVICES;
    /* More devices than fit is VK_INCOMPLETE, which is not 0. */
    if (gpus != NULL && about != NULL && list != NULL && gpus(vk, &count, found) == 0)
      for (uint32_t i = 0; i < count; i++) {
        VkProperties is;
        memset(&is, 0, sizeof is);
        about(found[i], &is);
        if (is.word[2] != vendor || is.word[3] != device) continue;
        known = 1;
        all = all && vk_mutable_swapchain(found[i], list);
      }
    if (destroy != NULL) destroy(vk, NULL);
  }
  SDL_UnloadObject(lib);
  return known && all;
}

uint32_t nishgfx_adapter_srgb_views(NishGfxAdapter *a, uint32_t surface) {
  if (a == NULL) return 0;
  WGPUAdapterInfo info = WGPU_ADAPTER_INFO_INIT;
  if (wgpuAdapterGetInfo(a->adapter, &info) != WGPUStatus_Success) return 0;
  WGPUBackendType backend = info.backendType;
  uint32_t vendor = info.vendorID, device = info.deviceID;
  wgpuAdapterInfoFreeMembers(info);
  switch (backend) {
  case WGPUBackendType_Metal:
  case WGPUBackendType_D3D12: return 1;
  case WGPUBackendType_Vulkan: return !surface || vk_surface_views(vendor, device);
  default: return 0; /* wgpu-native's GL takes no view format at all */
  }
}

typedef struct DeviceAnswer {
  int done;
  WGPURequestDeviceStatus status;
  WGPUDevice device;
  char message[NISHGFX_ERROR_MESSAGE_MAX + 1];
} DeviceAnswer;

static void on_device(WGPURequestDeviceStatus status, WGPUDevice device, WGPUStringView message,
                      void *userdata1, void *userdata2) {
  (void)userdata2;
  DeviceAnswer *d = userdata1;
  d->status = status;
  d->device = device;
  copy_view(d->message, message);
  d->done = 1;
}

static void push_view(NishGfxRing *ring, int32_t kind, WGPUStringView v) {
  ring_push(ring, kind, v.data, v.data == NULL ? 0 : v.length);
}

/* The device's ring outlives every callback wgpu-native can still make, as
 * long as the program releases the device's objects before the device:
 * nishgfx_device_release() releases the device, which fires device-lost with
 * Destroyed or CallbackCancelled, before it frees the struct. An object used
 * after that can report into freed memory (GFX-5 in docs/security/gfx.md). */
static void on_lost(WGPUDevice const *device, WGPUDeviceLostReason reason, WGPUStringView message,
                    void *userdata1, void *userdata2) {
  (void)device;
  (void)userdata2;
  if (reason == WGPUDeviceLostReason_Destroyed || reason == WGPUDeviceLostReason_CallbackCancelled) return;
  NishGfxDevice *dev = userdata1;
  pthread_mutex_lock(&dev->errors.lock);
  dev->lost = 1;
  pthread_mutex_unlock(&dev->errors.lock);
  push_view(&dev->errors, NISHGFX_ERROR_DEVICE_LOST, message);
}

static void on_error(WGPUDevice const *device, WGPUErrorType type, WGPUStringView message, void *userdata1,
                     void *userdata2) {
  (void)device;
  (void)userdata2;
  int32_t kind = type == WGPUErrorType_Validation    ? NISHGFX_ERROR_VALIDATION
                 : type == WGPUErrorType_OutOfMemory ? NISHGFX_ERROR_OUT_OF_MEMORY
                                                     : NISHGFX_ERROR_INTERNAL;
  push_view(&((NishGfxDevice *)userdata1)->errors, kind, message);
}

NishGfxDevice *nishgfx_device_request(NishGfxInstance *inst, NishGfxAdapter *adapter) {
  if (inst == NULL || adapter == NULL) return NULL;
  NishGfxDevice *dev = calloc(1, sizeof *dev);
  if (dev == NULL) return NULL;
  dev->instance = inst;
  ring_init(&dev->errors);
  WGPUDeviceDescriptor desc = WGPU_DEVICE_DESCRIPTOR_INIT;
  desc.deviceLostCallbackInfo.mode = WGPUCallbackMode_AllowProcessEvents;
  desc.deviceLostCallbackInfo.callback = on_lost;
  desc.deviceLostCallbackInfo.userdata1 = dev;
  desc.uncapturedErrorCallbackInfo.callback = on_error;
  desc.uncapturedErrorCallbackInfo.userdata1 = dev;
  DeviceAnswer answer;
  memset(&answer, 0, sizeof answer);
  WGPURequestDeviceCallbackInfo info = WGPU_REQUEST_DEVICE_CALLBACK_INFO_INIT;
  info.mode = WGPUCallbackMode_AllowProcessEvents;
  info.callback = on_device;
  info.userdata1 = &answer;
  wgpuAdapterRequestDevice(adapter->adapter, &desc, info);
  for (int i = 0; !answer.done && i < NISHGFX_PROCESS_ROUNDS; i++) wgpuInstanceProcessEvents(inst->instance);
  if (!answer.done) {
    ring_push(&inst->errors, NISHGFX_ERROR_INTERNAL, "the device request was never answered", WGPU_STRLEN);
    abort(); /* as in nishgfx_adapter_request */
  }
  if (answer.status != WGPURequestDeviceStatus_Success || answer.device == NULL) {
    ring_push(&inst->errors, NISHGFX_ERROR_INTERNAL,
              answer.message[0] != '\0' ? answer.message : "no device", WGPU_STRLEN);
    if (answer.device != NULL) wgpuDeviceRelease(answer.device);
    ring_destroy(&dev->errors);
    free(dev);
    return NULL;
  }
  dev->device = answer.device;
  dev->queue = wgpuDeviceGetQueue(dev->device);
  return dev;
}

static void ui_release(NishGfxDevice *dev);

void nishgfx_device_release(NishGfxDevice *dev) {
  if (dev == NULL) return;
  nishgfx_shader_shared_clear(dev);
  ui_release(dev);
  if (dev->pass_layout != NULL) wgpuPipelineLayoutRelease(dev->pass_layout);
  if (dev->pass_group_layout != NULL) wgpuBindGroupLayoutRelease(dev->pass_group_layout);
  wgpuQueueRelease(dev->queue);
  wgpuDeviceRelease(dev->device);
  wgpuInstanceProcessEvents(dev->instance->instance);
  ring_destroy(&dev->errors);
  free(dev);
}

int32_t nishgfx_error_next(NishGfxDevice *dev, void *msg, size_t cap) {
  return dev == NULL ? NISHGFX_ERROR_NONE : ring_pop(&dev->errors, msg, cap);
}

uint32_t nishgfx_errors_dropped(NishGfxDevice *dev) {
  if (dev == NULL) return 0;
  pthread_mutex_lock(&dev->errors.lock);
  uint32_t n = dev->errors.dropped;
  pthread_mutex_unlock(&dev->errors.lock);
  return n;
}

uint32_t nishgfx_device_lost(NishGfxDevice *dev) {
  if (dev == NULL) return 0;
  pthread_mutex_lock(&dev->errors.lock);
  uint32_t lost = dev->lost;
  pthread_mutex_unlock(&dev->errors.lock);
  return lost;
}

uint32_t nishgfx_device_created(NishGfxDevice *dev, uint32_t kind) {
  return dev != NULL && kind <= NISHGFX_CREATED_TEXTURES ? dev->created[kind] : 0;
}

/* One more buffer or texture `dev` made; the count holds at UINT32_MAX. */
static void created(NishGfxDevice *dev, uint32_t kind, const void *made) {
  if (made != NULL && dev->created[kind] != UINT32_MAX) dev->created[kind]++;
}

/* ---- resources --------------------------------------------------------- */

NishGfxBuffer *nishgfx_buffer_create(NishGfxDevice *dev, const NishGfxBufferDesc *d, const char *label) {
  if (dev == NULL || d == NULL) return NULL;
  WGPUBufferDescriptor desc = WGPU_BUFFER_DESCRIPTOR_INIT;
  desc.label = string_view(label);
  desc.size = d->size;
  desc.usage = d->usage;
  desc.mappedAtCreation = d->mapped_at_creation != 0;
  WGPUBuffer buffer = wgpuDeviceCreateBuffer(dev->device, &desc);
  created(dev, NISHGFX_CREATED_BUFFERS, buffer);
  if (buffer == NULL) return NULL;
  NishGfxBuffer *b = calloc(1, sizeof *b);
  if (b == NULL) {
    wgpuBufferRelease(buffer);
    return NULL;
  }
  b->buffer = buffer;
  return b;
}

NishGfxBuffer *nishgfx_buffer_new(NishGfxDevice *dev, uint64_t size, uint32_t usage, uint32_t mapped_at_creation,
                                  const char *label) {
  NishGfxBufferDesc d = {size, usage, mapped_at_creation};
  return nishgfx_buffer_create(dev, &d, label);
}

void nishgfx_buffer_release(NishGfxBuffer *b) {
  if (b == NULL) return;
  wgpuBufferRelease(b->buffer);
  free(b);
}

void nishgfx_queue_write(NishGfxDevice *dev, NishGfxBuffer *b, uint64_t offset, const void *data, size_t len) {
  if (dev == NULL || b == NULL || (data == NULL && len > 0)) return;
  wgpuQueueWriteBuffer(dev->queue, b->buffer, offset, data, len);
}

/* The element count comes from a Nish array's length, so count * size never
 * wraps for an array that exists; the check keeps a C caller's wrong count
 * from writing a short, wrapped length instead. */
static void queue_write_elements(NishGfxDevice *dev, NishGfxBuffer *b, uint64_t offset, const void *data,
                                 size_t count, size_t size) {
  if (count > SIZE_MAX / size) return;
  nishgfx_queue_write(dev, b, offset, data, count * size);
}

void nishgfx_queue_write_f32(NishGfxDevice *dev, NishGfxBuffer *b, uint64_t offset, const float *data,
                             size_t count) {
  queue_write_elements(dev, b, offset, data, count, sizeof *data);
}

void nishgfx_queue_write_f32_first(NishGfxDevice *dev, NishGfxBuffer *b, uint64_t offset, const float *data,
                                   size_t count, size_t floats) {
  if (floats > count) return;
  queue_write_elements(dev, b, offset, data, floats, sizeof *data);
}

void nishgfx_queue_write_u32(NishGfxDevice *dev, NishGfxBuffer *b, uint64_t offset, const uint32_t *data,
                             size_t count) {
  queue_write_elements(dev, b, offset, data, count, sizeof *data);
}

/* WebGPU takes only whole 4-byte words: an even count goes as is, and an odd
 * one writes its last element with two zero bytes in a word of its own. */
void nishgfx_queue_write_u16(NishGfxDevice *dev, NishGfxBuffer *b, uint64_t offset, const uint16_t *data,
                             size_t count) {
  if (dev == NULL || b == NULL || (data == NULL && count > 0)) return;
  size_t even = count & ~(size_t)1;
  if (even > 0) queue_write_elements(dev, b, offset, data, even, sizeof *data);
  if (count & 1) {
    uint16_t tail[2] = {data[even], 0};
    nishgfx_queue_write(dev, b, offset + (uint64_t)even * sizeof *data, tail, sizeof tail);
  }
}

static WGPUShaderModule compile_module(NishGfxDevice *dev, const char *wgsl) {
  WGPUShaderSourceWGSL source = WGPU_SHADER_SOURCE_WGSL_INIT;
  source.code = string_view(wgsl);
  WGPUShaderModuleDescriptor desc = WGPU_SHADER_MODULE_DESCRIPTOR_INIT;
  desc.nextInChain = &source.chain;
  return wgpuDeviceCreateShaderModule(dev->device, &desc);
}

/* Takes the caller's reference to `module`, on failure too. */
static NishGfxShader *wrap_module(WGPUShaderModule module) {
  if (module == NULL) return NULL;
  NishGfxShader *s = calloc(1, sizeof *s);
  if (s == NULL) {
    wgpuShaderModuleRelease(module);
    return NULL;
  }
  s->module = module;
  return s;
}

NishGfxShader *nishgfx_shader_create(NishGfxDevice *dev, const char *wgsl) {
  if (dev == NULL || wgsl == NULL) return NULL;
  return wrap_module(compile_module(dev, wgsl));
}

NishGfxShader *nishgfx_shader_shared(NishGfxDevice *dev, uint32_t slot, const char *wgsl) {
  if (dev == NULL || wgsl == NULL || slot >= NISHGFX_SHARED_SHADERS) return NULL;
  if (dev->shared[slot] == NULL) dev->shared[slot] = compile_module(dev, wgsl);
  if (dev->shared[slot] == NULL) return NULL;
  wgpuShaderModuleAddRef(dev->shared[slot]);
  return wrap_module(dev->shared[slot]);
}

void nishgfx_shader_shared_clear(NishGfxDevice *dev) {
  if (dev == NULL) return;
  for (uint32_t i = 0; i < NISHGFX_SHARED_SHADERS; i++) {
    if (dev->shared[i] != NULL) wgpuShaderModuleRelease(dev->shared[i]);
    dev->shared[i] = NULL;
  }
}

void nishgfx_shader_release(NishGfxShader *s) {
  if (s == NULL) return;
  wgpuShaderModuleRelease(s->module);
  free(s);
}

/* ---- pipelines --------------------------------------------------------- */

NishGfxPipelineDesc *nishgfx_pipeline_desc_new(NishGfxShader *shader, const char *vs_entry, const char *fs_entry,
                                               uint32_t color_format, uint64_t stride) {
  if (shader == NULL || vs_entry == NULL || fs_entry == NULL) return NULL;
  NishGfxPipelineDesc *d = calloc(1, sizeof *d);
  if (d == NULL) return NULL;
  d->vs_entry = copy_string(vs_entry);
  d->fs_entry = copy_string(fs_entry);
  if (d->vs_entry == NULL || d->fs_entry == NULL) {
    free(d->vs_entry);
    free(d->fs_entry);
    free(d);
    return NULL;
  }
  wgpuShaderModuleAddRef(shader->module);
  d->module = shader->module;
  d->color_format = (WGPUTextureFormat)color_format;
  d->stride = stride;
  d->topology = WGPUPrimitiveTopology_TriangleList;
  d->blend = NISHGFX_BLEND_NONE;
  d->depth_format = WGPUTextureFormat_Undefined;
  d->step = NISHGFX_STEP_VERTEX;
  d->cull = WGPUCullMode_None;
  return d;
}

void nishgfx_pipeline_desc_topology(NishGfxPipelineDesc *d, uint32_t topology) {
  if (d != NULL) d->topology = (WGPUPrimitiveTopology)topology;
}

int32_t nishgfx_pipeline_desc_blend(NishGfxPipelineDesc *d, uint32_t mode) {
  if (d == NULL || (mode != NISHGFX_BLEND_NONE && mode != NISHGFX_BLEND_ALPHA && mode != NISHGFX_BLEND_ADD))
    return -1;
  d->blend = mode;
  return 0;
}

int32_t nishgfx_pipeline_desc_depth(NishGfxPipelineDesc *d, uint32_t mode) {
  if (d == NULL || mode > NISHGFX_DEPTH_TEST_WRITE) return -1;
  d->depth_format = mode == NISHGFX_DEPTH_NONE ? WGPUTextureFormat_Undefined : WGPUTextureFormat_Depth24Plus;
  d->depth_compare = mode >= NISHGFX_DEPTH_TEST ? WGPUCompareFunction_Less : WGPUCompareFunction_Always;
  d->depth_write = mode == NISHGFX_DEPTH_TEST_WRITE;
  d->depth_bias = 0;
  d->depth_slope = 0.0f;
  return 0;
}

/* The numbers nish/gfx/pass spells as its GFX_FORMAT_* and GFX_COMPARE_*. */
_Static_assert(WGPUTextureFormat_Depth24Plus == 0x2e && WGPUTextureFormat_Depth32Float == 0x30,
               "the depth formats are webgpu.h's");
_Static_assert(WGPUTextureFormat_R8Unorm == 0x01 && WGPUTextureFormat_RGBA8Unorm == 0x16 &&
                   WGPUTextureFormat_RGBA8UnormSrgb == 0x17,
               "the image formats are webgpu.h's");
_Static_assert(WGPUCompareFunction_Less == 2 && WGPUCompareFunction_Equal == 3 && WGPUCompareFunction_LessEqual == 4 &&
                   WGPUCompareFunction_Greater == 5 && WGPUCompareFunction_GreaterEqual == 7 &&
                   WGPUCompareFunction_Always == 8,
               "the compares are webgpu.h's");

static int is_depth_format(uint32_t format) {
  return format == WGPUTextureFormat_Depth24Plus || format == WGPUTextureFormat_Depth32Float;
}

int32_t nishgfx_pipeline_desc_depth_state(NishGfxPipelineDesc *d, uint32_t format, uint32_t compare, uint32_t write,
                                          int32_t bias, float slope) {
  if (d == NULL || !is_depth_format(format) || compare < WGPUCompareFunction_Less ||
      compare == WGPUCompareFunction_NotEqual || compare > WGPUCompareFunction_Always || !(slope - slope == 0.0f))
    return -1;
  d->depth_format = (WGPUTextureFormat)format;
  d->depth_compare = (WGPUCompareFunction)compare;
  d->depth_write = write != 0;
  d->depth_bias = bias;
  d->depth_slope = slope;
  return 0;
}

int32_t nishgfx_pipeline_desc_step(NishGfxPipelineDesc *d, uint32_t mode) {
  if (d == NULL || (mode != NISHGFX_STEP_VERTEX && mode != NISHGFX_STEP_INSTANCE)) return -1;
  d->step = mode;
  return 0;
}

int32_t nishgfx_pipeline_desc_cull(NishGfxPipelineDesc *d, uint32_t mode) {
  if (d == NULL || mode > NISHGFX_CULL_FRONT) return -1;
  d->cull = mode == NISHGFX_CULL_BACK    ? WGPUCullMode_Back
            : mode == NISHGFX_CULL_FRONT ? WGPUCullMode_Front
                                         : WGPUCullMode_None;
  return 0;
}

/* Appends an attribute to one of a builder's two lists. */
static int32_t add_attribute(WGPUVertexAttribute *list, size_t *count, uint32_t format, uint64_t offset,
                             uint32_t location) {
  if (*count == NISHGFX_MAX_ATTRIBUTES) return -1;
  WGPUVertexAttribute init = WGPU_VERTEX_ATTRIBUTE_INIT;
  init.format = (WGPUVertexFormat)format;
  init.offset = offset;
  init.shaderLocation = location;
  list[(*count)++] = init;
  return 0;
}

int32_t nishgfx_pipeline_desc_attribute(NishGfxPipelineDesc *d, uint32_t format, uint64_t offset,
                                        uint32_t location) {
  if (d == NULL) return -1;
  return add_attribute(d->attributes, &d->attribute_count, format, offset, location);
}

int32_t nishgfx_pipeline_desc_instances(NishGfxPipelineDesc *d, uint64_t stride) {
  if (d == NULL || d->stride == 0 || stride == 0) return -1;
  d->instance_stride = stride;
  return 0;
}

int32_t nishgfx_pipeline_desc_instance_attribute(NishGfxPipelineDesc *d, uint32_t format, uint64_t offset,
                                                 uint32_t location) {
  if (d == NULL || d->instance_stride == 0) return -1;
  return add_attribute(d->instance_attributes, &d->instance_attribute_count, format, offset, location);
}

/* The stages the pass layout's storage at binding 6 is seen by: the vertex
 * and the fragment stage, less each one the device allows no storage buffer
 * in. A compatibility-mode adapter may allow none in the vertex stage, or in
 * the fragment stage; a limit the device leaves undefined allows one. A
 * device that will not report its limits gets both stages, and refuses the
 * layout if it must. */
static WGPUShaderStage pass_storage_stages(WGPUDevice device) {
  WGPUShaderStage stages = WGPUShaderStage_Vertex | WGPUShaderStage_Fragment;
  WGPUCompatibilityModeLimits compat = WGPU_COMPATIBILITY_MODE_LIMITS_INIT;
  WGPULimits limits = WGPU_LIMITS_INIT;
  limits.nextInChain = &compat.chain;
  if (wgpuDeviceGetLimits(device, &limits) != WGPUStatus_Success) return stages;
  if (limits.maxStorageBuffersPerShaderStage == 0) return WGPUShaderStage_None;
  if (compat.maxStorageBuffersInVertexStage == 0) stages &= ~WGPUShaderStage_Vertex;
  if (compat.maxStorageBuffersInFragmentStage == 0) stages &= ~WGPUShaderStage_Fragment;
  return stages;
}

/* The device's pass layout, made the first time it is asked for: group 0 of
 * a filtering sampler at 0, a float 2D texture at each of 1 to 3, a uniform
 * block of 64 bytes or more at 4 with a dynamic offset, a second filtering
 * sampler at 5, each seen by both stages, a read-only storage buffer at 6,
 * seen by each stage the device allows a storage buffer in
 * (`pass_storage_stages`), and a uniform block of NISHGFX_PASS_FRAME_BYTES
 * or more at 7, a depth 2D texture at 8, a comparison sampler at 9, a float
 * 2D array texture at each of 10 to 13, a filtering sampler at 14 and a uniform
 * block of NISHGFX_PASS_JOINT_BYTES or more at 15, each seen by both stages.
 * Null when the device refuses it, which its error ring reports. */
static WGPUPipelineLayout pass_layout(NishGfxDevice *dev) {
  if (dev->pass_layout != NULL) return dev->pass_layout;
  if (dev->pass_group_layout == NULL) {
    WGPUBindGroupLayoutEntry entries[16];
    for (uint32_t i = 0; i < 16; i++) {
      WGPUBindGroupLayoutEntry init = WGPU_BIND_GROUP_LAYOUT_ENTRY_INIT;
      entries[i] = init;
      entries[i].binding = i;
      entries[i].visibility = WGPUShaderStage_Vertex | WGPUShaderStage_Fragment;
    }
    entries[0].sampler.type = WGPUSamplerBindingType_Filtering;
    for (uint32_t i = 1; i <= 3; i++) {
      entries[i].texture.sampleType = WGPUTextureSampleType_Float;
      entries[i].texture.viewDimension = WGPUTextureViewDimension_2D;
    }
    entries[4].buffer.type = WGPUBufferBindingType_Uniform;
    entries[4].buffer.hasDynamicOffset = WGPU_TRUE;
    entries[4].buffer.minBindingSize = NISHGFX_PASS_UNIFORM_BYTES;
    entries[5].sampler.type = WGPUSamplerBindingType_Filtering;
    /* Read-only, since a vertex stage may not bind a writable storage
     * buffer. */
    entries[6].visibility = pass_storage_stages(dev->device);
    entries[6].buffer.type = WGPUBufferBindingType_ReadOnlyStorage;
    entries[7].buffer.type = WGPUBufferBindingType_Uniform;
    entries[7].buffer.minBindingSize = NISHGFX_PASS_FRAME_BYTES;
    entries[8].texture.sampleType = WGPUTextureSampleType_Depth;
    entries[8].texture.viewDimension = WGPUTextureViewDimension_2D;
    entries[9].sampler.type = WGPUSamplerBindingType_Comparison;
    for (uint32_t i = 10; i <= 13; i++) {
      entries[i].texture.sampleType = WGPUTextureSampleType_Float;
      entries[i].texture.viewDimension = WGPUTextureViewDimension_2DArray;
    }
    entries[14].sampler.type = WGPUSamplerBindingType_Filtering;
    entries[15].buffer.type = WGPUBufferBindingType_Uniform;
    entries[15].buffer.minBindingSize = NISHGFX_PASS_JOINT_BYTES;
    WGPUBindGroupLayoutDescriptor desc = WGPU_BIND_GROUP_LAYOUT_DESCRIPTOR_INIT;
    desc.entryCount = 16;
    desc.entries = entries;
    dev->pass_group_layout = wgpuDeviceCreateBindGroupLayout(dev->device, &desc);
    if (dev->pass_group_layout == NULL) return NULL;
  }
  WGPUPipelineLayoutDescriptor desc = WGPU_PIPELINE_LAYOUT_DESCRIPTOR_INIT;
  desc.bindGroupLayoutCount = 1;
  desc.bindGroupLayouts = &dev->pass_group_layout;
  dev->pass_layout = wgpuDeviceCreatePipelineLayout(dev->device, &desc);
  return dev->pass_layout;
}

int32_t nishgfx_pipeline_desc_samples(NishGfxPipelineDesc *d, uint32_t samples) {
  if (d == NULL || (samples != 1 && samples != 4)) return -1;
  d->samples = samples;
  return 0;
}

int32_t nishgfx_pipeline_desc_pass_layout(NishGfxPipelineDesc *d, NishGfxDevice *dev) {
  if (d == NULL || dev == NULL) return -1;
  WGPUPipelineLayout layout = pass_layout(dev);
  if (layout == NULL) return -1;
  if (d->layout != NULL) wgpuPipelineLayoutRelease(d->layout);
  wgpuPipelineLayoutAddRef(layout);
  d->layout = layout;
  return 0;
}

static void pipeline_desc_free(NishGfxPipelineDesc *d) {
  if (d->layout != NULL) wgpuPipelineLayoutRelease(d->layout);
  wgpuShaderModuleRelease(d->module);
  free(d->vs_entry);
  free(d->fs_entry);
  free(d);
}

NishGfxPipeline *nishgfx_pipeline_create(NishGfxDevice *dev, NishGfxPipelineDesc *d) {
  if (d == NULL) return NULL;
  if (dev == NULL) {
    pipeline_desc_free(d);
    return NULL;
  }
  WGPUVertexBufferLayout layouts[2] = {WGPU_VERTEX_BUFFER_LAYOUT_INIT, WGPU_VERTEX_BUFFER_LAYOUT_INIT};
  layouts[0].stepMode = d->step == NISHGFX_STEP_INSTANCE ? WGPUVertexStepMode_Instance : WGPUVertexStepMode_Vertex;
  layouts[0].arrayStride = d->stride;
  layouts[0].attributeCount = d->attribute_count;
  layouts[0].attributes = d->attributes;
  layouts[1].stepMode = WGPUVertexStepMode_Instance;
  layouts[1].arrayStride = d->instance_stride;
  layouts[1].attributeCount = d->instance_attribute_count;
  layouts[1].attributes = d->instance_attributes;
  /* ALPHA is straight alpha; ADD is src one, dst one, op add, for colour
   * and alpha both. */
  int add = d->blend == NISHGFX_BLEND_ADD;
  WGPUBlendState blend = WGPU_BLEND_STATE_INIT;
  blend.color.operation = WGPUBlendOperation_Add;
  blend.color.srcFactor = add ? WGPUBlendFactor_One : WGPUBlendFactor_SrcAlpha;
  blend.color.dstFactor = add ? WGPUBlendFactor_One : WGPUBlendFactor_OneMinusSrcAlpha;
  blend.alpha.operation = WGPUBlendOperation_Add;
  blend.alpha.srcFactor = WGPUBlendFactor_One;
  blend.alpha.dstFactor = add ? WGPUBlendFactor_One : WGPUBlendFactor_OneMinusSrcAlpha;
  WGPUColorTargetState target = WGPU_COLOR_TARGET_STATE_INIT;
  target.format = d->color_format;
  /* No fragment entry is depth only. A target with colour still needs a
   * fragment stage that names its format, so one that writes nothing stands in. */
  int colored = (uint32_t)d->color_format != NISHGFX_COLOR_NONE;
  int depth_only = d->fs_entry[0] == '\0';
  WGPUShaderModule stand_in = NULL;
  if (depth_only ? d->depth_format == WGPUTextureFormat_Undefined : !colored) {
    pipeline_desc_free(d);
    return NULL;
  }
  if (depth_only && colored) {
    stand_in = compile_module(dev, "@fragment fn f() -> @location(0) vec4f { return vec4f(); }");
    if (stand_in == NULL) {
      pipeline_desc_free(d);
      return NULL;
    }
  }
  target.writeMask = depth_only ? WGPUColorWriteMask_None : WGPUColorWriteMask_All;
  target.blend = !depth_only && d->blend != NISHGFX_BLEND_NONE ? &blend : NULL;
  WGPUFragmentState fragment = WGPU_FRAGMENT_STATE_INIT;
  fragment.module = stand_in != NULL ? stand_in : d->module;
  fragment.entryPoint = string_view(stand_in != NULL ? "f" : d->fs_entry);
  fragment.targetCount = 1;
  fragment.targets = &target;
  WGPURenderPipelineDescriptor desc = WGPU_RENDER_PIPELINE_DESCRIPTOR_INIT;
  desc.vertex.module = d->module;
  desc.vertex.entryPoint = string_view(d->vs_entry);
  desc.vertex.bufferCount = d->stride == 0 ? 0 : d->instance_stride == 0 ? 1 : 2;
  desc.vertex.buffers = d->stride > 0 ? layouts : NULL;
  desc.primitive.topology = d->topology;
  desc.primitive.frontFace = WGPUFrontFace_CCW;
  desc.primitive.cullMode = d->cull;
  desc.fragment = colored ? &fragment : NULL;
  desc.layout = d->layout;
  /* A pass with a depth attachment takes only a pipeline that names its
   * format, so ATTACHED names it and neither tests nor writes. */
  WGPUDepthStencilState depth = WGPU_DEPTH_STENCIL_STATE_INIT;
  depth.format = d->depth_format;
  depth.depthCompare = d->depth_compare;
  depth.depthWriteEnabled = d->depth_write ? WGPUOptionalBool_True : WGPUOptionalBool_False;
  depth.depthBias = d->depth_bias;
  depth.depthBiasSlopeScale = d->depth_slope;
  if (d->depth_format != WGPUTextureFormat_Undefined) desc.depthStencil = &depth;
  if (d->samples != 0) desc.multisample.count = d->samples; /* unset keeps 1 */
  WGPURenderPipeline pipeline = wgpuDeviceCreateRenderPipeline(dev->device, &desc);
  if (stand_in != NULL) wgpuShaderModuleRelease(stand_in);
  pipeline_desc_free(d);
  if (pipeline == NULL) return NULL;
  NishGfxPipeline *p = calloc(1, sizeof *p);
  if (p == NULL) {
    wgpuRenderPipelineRelease(pipeline);
    return NULL;
  }
  p->pipeline = pipeline;
  return p;
}

void nishgfx_pipeline_release(NishGfxPipeline *p) {
  if (p == NULL) return;
  wgpuRenderPipelineRelease(p->pipeline);
  free(p);
}

/* ---- bind groups ------------------------------------------------------- */

NishGfxBindGroupDesc *nishgfx_bind_group_desc_new(NishGfxPipeline *p, uint32_t index) {
  if (p == NULL) return NULL;
  NishGfxBindGroupDesc *d = calloc(1, sizeof *d);
  if (d == NULL) return NULL;
  d->layout = wgpuRenderPipelineGetBindGroupLayout(p->pipeline, index);
  return d;
}

int32_t nishgfx_bind_group_desc_buffer(NishGfxBindGroupDesc *d, uint32_t binding, NishGfxBuffer *b,
                                       uint64_t offset, uint64_t size) {
  if (d == NULL || b == NULL || d->entry_count == NISHGFX_MAX_BINDINGS) return -1;
  WGPUBindGroupEntry *e = &d->entries[d->entry_count++];
  WGPUBindGroupEntry init = WGPU_BIND_GROUP_ENTRY_INIT;
  *e = init;
  e->binding = binding;
  e->buffer = b->buffer;
  e->offset = offset;
  /* wgpu-native panics, and so aborts, on an entry of size 0; 0 means the rest
   * of the buffer here, as in nishgfx_pass_set_vertex_buffer. */
  e->size = size == 0 ? WGPU_WHOLE_SIZE : size;
  return 0;
}

NishGfxBindGroup *nishgfx_bind_group_create(NishGfxDevice *dev, NishGfxBindGroupDesc *d) {
  if (d == NULL) return NULL;
  WGPUBindGroup group = NULL;
  if (dev != NULL && d->layout != NULL) {
    WGPUBindGroupDescriptor desc = WGPU_BIND_GROUP_DESCRIPTOR_INIT;
    desc.layout = d->layout;
    desc.entryCount = d->entry_count;
    desc.entries = d->entries;
    group = wgpuDeviceCreateBindGroup(dev->device, &desc);
  }
  if (d->layout != NULL) wgpuBindGroupLayoutRelease(d->layout);
  free(d);
  if (group == NULL) return NULL;
  NishGfxBindGroup *g = calloc(1, sizeof *g);
  if (g == NULL) {
    wgpuBindGroupRelease(group);
    return NULL;
  }
  g->group = group;
  return g;
}

static void entry_release(WGPUBindGroupEntry *e) {
  if (e->buffer != NULL) wgpuBufferRelease(e->buffer);
  if (e->textureView != NULL) wgpuTextureViewRelease(e->textureView);
  if (e->sampler != NULL) wgpuSamplerRelease(e->sampler);
}

void nishgfx_bind_group_release(NishGfxBindGroup *g) {
  if (g == NULL) return;
  if (g->group != NULL) wgpuBindGroupRelease(g->group);
  for (size_t i = 0; i < g->entry_count; i++) entry_release(&g->entries[i]);
  if (g->layout != NULL) wgpuBindGroupLayoutRelease(g->layout);
  free(g);
}

NishGfxBindGroup *nishgfx_bind_group_new(NishGfxDevice *dev, NishGfxPipeline *p, uint32_t index) {
  if (dev == NULL || p == NULL) return NULL;
  NishGfxBindGroup *g = calloc(1, sizeof *g);
  if (g == NULL) return NULL;
  g->device = dev;
  g->layout = wgpuRenderPipelineGetBindGroupLayout(p->pipeline, index);
  g->dirty = 1;
  return g;
}

NishGfxBindGroup *nishgfx_bind_group_new_pass(NishGfxDevice *dev) {
  if (dev == NULL || pass_layout(dev) == NULL) return NULL;
  NishGfxBindGroup *g = calloc(1, sizeof *g);
  if (g == NULL) return NULL;
  g->device = dev;
  wgpuBindGroupLayoutAddRef(dev->pass_group_layout);
  g->layout = dev->pass_group_layout;
  g->dirty = 1;
  return g;
}

/* The entry for `binding`, emptied of what it bound, or a new one; null for a
 * group nishgfx_bind_group_create() built or a 17th binding. */
static WGPUBindGroupEntry *group_entry(NishGfxBindGroup *g, uint32_t binding) {
  if (g->device == NULL) return NULL;
  WGPUBindGroupEntry *e = NULL;
  for (size_t i = 0; i < g->entry_count; i++)
    if (g->entries[i].binding == binding) e = &g->entries[i];
  if (e == NULL) {
    if (g->entry_count == NISHGFX_MAX_BINDINGS) return NULL;
    e = &g->entries[g->entry_count++];
  } else {
    entry_release(e);
  }
  WGPUBindGroupEntry init = WGPU_BIND_GROUP_ENTRY_INIT;
  *e = init;
  e->binding = binding;
  g->dirty = 1;
  return e;
}

int32_t nishgfx_bind_group_buffer(NishGfxBindGroup *g, uint32_t binding, NishGfxBuffer *b, uint64_t offset,
                                  uint64_t size) {
  if (g == NULL || b == NULL) return -1;
  WGPUBindGroupEntry *e = group_entry(g, binding);
  if (e == NULL) return -1;
  wgpuBufferAddRef(b->buffer);
  e->buffer = b->buffer;
  e->offset = offset;
  e->size = size == 0 ? WGPU_WHOLE_SIZE : size; /* as in nishgfx_bind_group_desc_buffer */
  return 0;
}

int32_t nishgfx_bind_group_texture(NishGfxBindGroup *g, uint32_t binding, NishGfxTexture *t) {
  if (g == NULL || t == NULL) return -1;
  WGPUBindGroupEntry *e = group_entry(g, binding);
  if (e == NULL) return -1;
  wgpuTextureViewAddRef(t->view);
  e->textureView = t->view;
  return 0;
}

int32_t nishgfx_bind_group_offscreen(NishGfxBindGroup *g, uint32_t binding, NishGfxOffscreen *o) {
  if (g == NULL || o == NULL || o->color == NULL) return -1;
  WGPUBindGroupEntry *e = group_entry(g, binding);
  if (e == NULL) return -1;
  wgpuTextureViewAddRef(o->color);
  e->textureView = o->color;
  return 0;
}

int32_t nishgfx_bind_group_depth(NishGfxBindGroup *g, uint32_t binding, NishGfxOffscreen *o) {
  if (g == NULL || o == NULL || !o->sampled) return -1;
  WGPUBindGroupEntry *e = group_entry(g, binding);
  if (e == NULL) return -1;
  wgpuTextureViewAddRef(o->view.depth);
  e->textureView = o->view.depth;
  return 0;
}

int32_t nishgfx_bind_group_sampler(NishGfxBindGroup *g, uint32_t binding, NishGfxSampler *s) {
  if (g == NULL || s == NULL) return -1;
  WGPUBindGroupEntry *e = group_entry(g, binding);
  if (e == NULL) return -1;
  wgpuSamplerAddRef(s->sampler);
  e->sampler = s->sampler;
  return 0;
}

/* Build a nishgfx_bind_group_new() group's WebGPU group again if an entry
 * changed. A group the device refuses stays null and is reported through the
 * device's error ring, so the pass that sets it draws without it. */
static void group_build(NishGfxBindGroup *g) {
  if (g->device == NULL || !g->dirty) return;
  g->dirty = 0;
  if (g->group != NULL) wgpuBindGroupRelease(g->group);
  g->group = NULL;
  if (g->layout == NULL) return;
  WGPUBindGroupDescriptor desc = WGPU_BIND_GROUP_DESCRIPTOR_INIT;
  desc.layout = g->layout;
  desc.entryCount = g->entry_count;
  desc.entries = g->entries;
  g->group = wgpuDeviceCreateBindGroup(g->device->device, &desc);
}

/* ---- textures and samplers --------------------------------------------- */

NishGfxTexture *nishgfx_texture_create(NishGfxDevice *dev, uint32_t width, uint32_t height) {
  return nishgfx_texture_create_format(dev, width, height, WGPUTextureFormat_RGBA8Unorm);
}

NishGfxTexture *nishgfx_texture_create_format(NishGfxDevice *dev, uint32_t width, uint32_t height, uint32_t format) {
  if (format != WGPUTextureFormat_RGBA8Unorm && format != WGPUTextureFormat_R8Unorm) return NULL;
  if (dev == NULL || width == 0 || height == 0 || width > NISHGFX_TEXTURE_MAX || height > NISHGFX_TEXTURE_MAX)
    return NULL;
  NishGfxTexture *t = calloc(1, sizeof *t);
  if (t == NULL) return NULL;
  t->width = width;
  t->height = height;
  t->texel = format == WGPUTextureFormat_R8Unorm ? 1 : 4;
  WGPUTextureDescriptor desc = WGPU_TEXTURE_DESCRIPTOR_INIT;
  desc.usage = WGPUTextureUsage_TextureBinding | WGPUTextureUsage_CopyDst;
  desc.dimension = WGPUTextureDimension_2D;
  desc.size.width = width;
  desc.size.height = height;
  desc.size.depthOrArrayLayers = 1;
  desc.format = (WGPUTextureFormat)format;
  t->texture = wgpuDeviceCreateTexture(dev->device, &desc);
  created(dev, NISHGFX_CREATED_TEXTURES, t->texture);
  t->view = t->texture != NULL ? wgpuTextureCreateView(t->texture, NULL) : NULL;
  if (t->texture == NULL || t->view == NULL) {
    nishgfx_texture_release(t);
    return NULL;
  }
  return t;
}

int32_t nishgfx_texture_write(NishGfxDevice *dev, NishGfxTexture *t, const void *data, size_t len) {
  if (t == NULL) return -1;
  /* width and height are at most 16384, so width * 4 and its product with
   * height fit 32 and 64 bits. */
  uint32_t row = t->width * t->texel;
  if (len != (size_t)row * t->height) return -1;
  return nishgfx_texture_write_part(dev, t, 0, 0, t->width, t->height, data, len, 0, row);
}

int32_t nishgfx_texture_write_part(NishGfxDevice *dev, NishGfxTexture *t, uint32_t x, uint32_t y, uint32_t width,
                                   uint32_t height, const void *data, size_t len, size_t at, uint32_t row) {
  if (dev == NULL || t == NULL || data == NULL || width == 0 || height == 0) return -1;
  if (width > t->width || x > t->width - width || height > t->height || y > t->height - height) return -1;
  /* width and height are at most 16384 here and row is 32 bits, so the bytes
   * the rows span, height - 1 whole rows and the last one's width, fit 64. */
  uint32_t used = width * t->texel;
  if (row < used || at > len) return -1;
  uint64_t span = (uint64_t)row * (height - 1) + used;
  if (span > len - at) return -1;
  WGPUTexelCopyTextureInfo dst = WGPU_TEXEL_COPY_TEXTURE_INFO_INIT;
  dst.texture = t->texture;
  dst.origin.x = x;
  dst.origin.y = y;
  WGPUTexelCopyBufferLayout layout = WGPU_TEXEL_COPY_BUFFER_LAYOUT_INIT;
  layout.bytesPerRow = row;
  layout.rowsPerImage = height;
  WGPUExtent3D size = {width, height, 1};
  wgpuQueueWriteTexture(dev->queue, &dst, (const uint8_t *)data + at, (size_t)span, &layout, &size);
  return 0;
}

void nishgfx_texture_release(NishGfxTexture *t) {
  if (t == NULL) return;
  if (t->view != NULL) wgpuTextureViewRelease(t->view);
  if (t->texture != NULL) wgpuTextureRelease(t->texture);
  free(t);
}

NishGfxSampler *nishgfx_sampler_create(NishGfxDevice *dev, uint32_t filter) {
  if (dev == NULL || (filter > NISHGFX_FILTER_LINEAR && filter != NISHGFX_FILTER_COMPARE)) return NULL;
  WGPUSamplerDescriptor desc = WGPU_SAMPLER_DESCRIPTOR_INIT;
  desc.addressModeU = WGPUAddressMode_ClampToEdge;
  desc.addressModeV = WGPUAddressMode_ClampToEdge;
  desc.addressModeW = WGPUAddressMode_ClampToEdge;
  WGPUFilterMode mode = filter == NISHGFX_FILTER_NEAREST ? WGPUFilterMode_Nearest : WGPUFilterMode_Linear;
  desc.magFilter = mode;
  desc.minFilter = mode;
  desc.mipmapFilter = filter == NISHGFX_FILTER_LINEAR ? WGPUMipmapFilterMode_Linear : WGPUMipmapFilterMode_Nearest;
  if (filter == NISHGFX_FILTER_COMPARE) desc.compare = WGPUCompareFunction_LessEqual;
  WGPUSampler sampler = wgpuDeviceCreateSampler(dev->device, &desc);
  if (sampler == NULL) return NULL;
  NishGfxSampler *s = calloc(1, sizeof *s);
  if (s == NULL) {
    wgpuSamplerRelease(sampler);
    return NULL;
  }
  s->sampler = sampler;
  return s;
}

void nishgfx_sampler_release(NishGfxSampler *s) {
  if (s == NULL) return;
  wgpuSamplerRelease(s->sampler);
  free(s);
}

/* ---- encoding ---------------------------------------------------------- */

NishGfxEncoder *nishgfx_encoder_create(NishGfxDevice *dev) {
  if (dev == NULL) return NULL;
  WGPUCommandEncoder encoder = wgpuDeviceCreateCommandEncoder(dev->device, NULL);
  if (encoder == NULL) return NULL;
  NishGfxEncoder *e = calloc(1, sizeof *e);
  if (e == NULL) {
    wgpuCommandEncoderRelease(encoder);
    return NULL;
  }
  e->encoder = encoder;
  e->device = dev;
  return e;
}

void nishgfx_encoder_submit(NishGfxDevice *dev, NishGfxEncoder *e) {
  if (e == NULL) return;
  if (dev != NULL) {
    WGPUCommandBuffer commands = wgpuCommandEncoderFinish(e->encoder, NULL);
    if (commands != NULL) {
      wgpuQueueSubmit(dev->queue, 1, &commands);
      wgpuCommandBufferRelease(commands);
    }
  }
  wgpuCommandEncoderRelease(e->encoder);
  free(e);
}

void nishgfx_encoder_finish(NishGfxEncoder *e) {
  if (e != NULL) nishgfx_encoder_submit(e->device, e);
}

NishGfxPass *nishgfx_pass_begin(NishGfxEncoder *e, NishGfxView *view, uint32_t load, double r, double g,
                                double b, double a) {
  return nishgfx_pass_begin_depth(e, view, load, r, g, b, a, 1.0);
}

NishGfxPass *nishgfx_pass_begin_depth(NishGfxEncoder *e, NishGfxView *view, uint32_t load, double r, double g,
                                      double b, double a, double depth_clear) {
  if (e == NULL || view == NULL || (view->view == NULL && view->depth == NULL) || !(depth_clear >= 0.0 && depth_clear <= 1.0))
    return NULL;
  WGPURenderPassColorAttachment color = WGPU_RENDER_PASS_COLOR_ATTACHMENT_INIT;
  color.view = view->view;
  color.depthSlice = WGPU_DEPTH_SLICE_UNDEFINED;
  color.loadOp = load ? WGPULoadOp_Load : WGPULoadOp_Clear;
  color.resolveTarget = view->resolve;
  color.storeOp = view->discard && view->resolve != NULL ? WGPUStoreOp_Discard : WGPUStoreOp_Store;
  color.clearValue.r = r;
  color.clearValue.g = g;
  color.clearValue.b = b;
  color.clearValue.a = a;
  WGPURenderPassDescriptor desc = WGPU_RENDER_PASS_DESCRIPTOR_INIT;
  desc.colorAttachmentCount = view->view != NULL ? 1 : 0;
  desc.colorAttachments = view->view != NULL ? &color : NULL;
  /* Depth follows the colour: a cleared pass clears it to `depth_clear`. */
  WGPURenderPassDepthStencilAttachment depth = WGPU_RENDER_PASS_DEPTH_STENCIL_ATTACHMENT_INIT;
  depth.view = view->depth;
  depth.depthLoadOp = load ? WGPULoadOp_Load : WGPULoadOp_Clear;
  depth.depthStoreOp = view->discard ? WGPUStoreOp_Discard : WGPUStoreOp_Store;
  depth.depthClearValue = (float)depth_clear;
  if (view->depth != NULL) desc.depthStencilAttachment = &depth;
  WGPURenderPassEncoder pass = wgpuCommandEncoderBeginRenderPass(e->encoder, &desc);
  if (pass == NULL) return NULL;
  NishGfxPass *p = calloc(1, sizeof *p);
  if (p == NULL) {
    wgpuRenderPassEncoderEnd(pass);
    wgpuRenderPassEncoderRelease(pass);
    return NULL;
  }
  p->pass = pass;
  return p;
}

void nishgfx_pass_set_pipeline(NishGfxPass *p, NishGfxPipeline *pipeline) {
  if (p != NULL && pipeline != NULL) wgpuRenderPassEncoderSetPipeline(p->pass, pipeline->pipeline);
}

/* A null group or buffer is ignored, not passed on: wgpu-native's handle
 * conversion for either is not one this shim has seen report an error. */
void nishgfx_pass_set_bind_group(NishGfxPass *p, uint32_t index, NishGfxBindGroup *g) {
  if (g != NULL) group_build(g);
  if (p != NULL && g != NULL && g->group != NULL) wgpuRenderPassEncoderSetBindGroup(p->pass, index, g->group, 0, NULL);
}

void nishgfx_pass_set_bind_group_offset(NishGfxPass *p, uint32_t index, NishGfxBindGroup *g, uint32_t offset) {
  if (g != NULL) group_build(g);
  if (p != NULL && g != NULL && g->group != NULL)
    wgpuRenderPassEncoderSetBindGroup(p->pass, index, g->group, 1, &offset);
}

/* The comparisons are false for a NaN, so one is ignored too. */
void nishgfx_pass_set_viewport(NishGfxPass *p, float x, float y, float w, float h) {
  if (p == NULL || !(x >= 0.0f) || !(y >= 0.0f) || !(w > 0.0f) || !(h > 0.0f)) return;
  wgpuRenderPassEncoderSetViewport(p->pass, x, y, w, h, 0.0f, 1.0f);
}

void nishgfx_pass_set_vertex_buffer(NishGfxPass *p, uint32_t slot, NishGfxBuffer *b, uint64_t offset,
                                    uint64_t size) {
  if (p == NULL || b == NULL || b->buffer == NULL) return;
  wgpuRenderPassEncoderSetVertexBuffer(p->pass, slot, b->buffer, offset,
                                       size == 0 ? WGPU_WHOLE_SIZE : size);
}

void nishgfx_pass_draw(NishGfxPass *p, uint32_t vertices, uint32_t instances, uint32_t first_vertex,
                       uint32_t first_instance) {
  if (p != NULL) wgpuRenderPassEncoderDraw(p->pass, vertices, instances, first_vertex, first_instance);
}

void nishgfx_pass_set_index_buffer(NishGfxPass *p, NishGfxBuffer *b, uint32_t format, uint64_t offset,
                                   uint64_t size) {
  if (p == NULL || b == NULL || b->buffer == NULL) return;
  wgpuRenderPassEncoderSetIndexBuffer(p->pass, b->buffer, (WGPUIndexFormat)format, offset,
                                      size == 0 ? WGPU_WHOLE_SIZE : size);
}

void nishgfx_pass_draw_indexed(NishGfxPass *p, uint32_t indices, uint32_t instances, uint32_t first_index,
                               int32_t base_vertex, uint32_t first_instance) {
  if (p != NULL)
    wgpuRenderPassEncoderDrawIndexed(p->pass, indices, instances, first_index, base_vertex, first_instance);
}

void nishgfx_pass_end(NishGfxPass *p) {
  if (p == NULL) return;
  wgpuRenderPassEncoderEnd(p->pass);
  wgpuRenderPassEncoderRelease(p->pass);
  free(p);
}

/* ---- the UI pass -------------------------------------------------------- */

/* What nish/ui's GPU painter draws with. It hangs off the device, not off a
 * handle of its own, because its textures are remade at new sizes as the faces
 * and pictures on screen change, which a Nish handle class cannot hold. */
typedef struct NishGfxUi {
  NishGfxShader *shader;
  NishGfxPipeline *pipeline;
  NishGfxBuffer *quads, *frame;
  NishGfxBindGroup *group;
  NishGfxTexture *textures[NISHGFX_UI_TEXTURES]; /* 0 is the glyph atlas, the rest are pictures */
  uint32_t quad_count, frame_bytes;
  uint32_t bound; /* the picture texture the group holds; 0 is none */
} NishGfxUi;

/* What nishgfx_ui_begin() named. The calls after it lend module storage, which
 * a Nish program cannot do in a function that also holds a handle. */
static NishGfxDevice *ui_device;

/* Not in nish-gfx.h: std/gpu/ui-pass.ts lends these three module storage,
 * which `nish c-import` has no type for.
 * - ui_quads writes the first `quads` quads of `data`, which holds `len`
 *   floats; ui_frame the first `floats` uniforms. 0, or -1 for more than
 *   `data` or the buffer holds, and then nothing is written.
 * - ui_draw clears the view nishgfx_ui_begin() was given to `backdrop`, 0xRRGGBB, and draws `count` batches
 *   over it in a pass of their own, which it submits. A batch is three
 *   numbers: its first quad, its quads and its picture texture. One outside
 *   the quads, or whose texture was never made, is skipped. The draw calls
 *   made, or -1 when `batches`, of `len` numbers, holds fewer batches. */
int32_t nishgfx_ui_quads(const float *data, size_t len, uint32_t quads);
int32_t nishgfx_ui_frame(const float *data, size_t len, uint32_t floats);
int32_t nishgfx_ui_draw(uint32_t backdrop, const int32_t *batches, size_t len, uint32_t count);

static void ui_release(NishGfxDevice *dev) {
  NishGfxUi *ui = dev->ui;
  if (ui_device == dev) {
    ui_device = NULL;
    ui_view = NULL;
  }
  if (ui == NULL) return;
  dev->ui = NULL;
  nishgfx_bind_group_release(ui->group);
  for (size_t i = 0; i < NISHGFX_UI_TEXTURES; i++) nishgfx_texture_release(ui->textures[i]);
  nishgfx_buffer_release(ui->frame);
  nishgfx_buffer_release(ui->quads);
  nishgfx_pipeline_release(ui->pipeline);
  nishgfx_shader_release(ui->shader);
  free(ui);
}

static NishGfxPipeline *ui_pipeline(NishGfxDevice *dev, NishGfxShader *shader, uint32_t format) {
  NishGfxPipelineDesc *d = nishgfx_pipeline_desc_new(shader, "vs", "fs", format, NISHGFX_UI_QUAD_BYTES);
  if (d == NULL) return NULL;
  for (uint32_t i = 0; i < NISHGFX_UI_QUAD_BYTES / 16; i++)
    nishgfx_pipeline_desc_attribute(d, WGPUVertexFormat_Float32x4, (uint64_t)i * 16, i);
  nishgfx_pipeline_desc_step(d, WGPUVertexStepMode_Instance);
  nishgfx_pipeline_desc_blend(d, NISHGFX_BLEND_ALPHA);
  return nishgfx_pipeline_create(dev, d);
}

void nishgfx_ui_begin(NishGfxDevice *dev, NishGfxView *view) {
  ui_device = dev;
  ui_view = view;
}

int32_t nishgfx_ui_open(const void *wgsl, size_t len, size_t used, uint32_t format, uint32_t quads,
                        uint32_t frame_bytes) {
  NishGfxDevice *dev = ui_device;
  if (dev == NULL) return -1;
  if (dev->ui != NULL) return 0;
  if (wgsl == NULL || used == 0 || used > len) return -1;
  if (quads == 0 || quads > NISHGFX_UI_QUADS_MAX || frame_bytes == 0 || frame_bytes > NISHGFX_UI_FRAME_MAX) return -1;
  NishGfxUi *ui = calloc(1, sizeof *ui);
  char *text = malloc(used + 1);
  if (ui == NULL || text == NULL) {
    free(text);
    free(ui);
    return -1;
  }
  memcpy(text, wgsl, used);
  text[used] = '\0';
  dev->ui = ui;
  ui->quad_count = quads;
  ui->frame_bytes = frame_bytes;
  ui->shader = nishgfx_shader_create(dev, text);
  free(text);
  ui->pipeline = ui_pipeline(dev, ui->shader, format);
  ui->quads = nishgfx_buffer_new(dev, (uint64_t)quads * NISHGFX_UI_QUAD_BYTES,
                                 WGPUBufferUsage_Vertex | WGPUBufferUsage_CopyDst, 0, NULL);
  ui->frame = nishgfx_buffer_new(dev, frame_bytes, WGPUBufferUsage_Uniform | WGPUBufferUsage_CopyDst, 0, NULL);
  ui->textures[0] = nishgfx_texture_create_format(dev, 1, 1, WGPUTextureFormat_R8Unorm);
  ui->textures[1] = nishgfx_texture_create_format(dev, 1, 1, WGPUTextureFormat_RGBA8Unorm);
  ui->group = nishgfx_bind_group_new(dev, ui->pipeline, 0);
  if (ui->quads == NULL || ui->textures[0] == NULL || ui->textures[1] == NULL ||
      nishgfx_bind_group_buffer(ui->group, 0, ui->frame, 0, 0) != 0) {
    ui_release(dev);
    return -1;
  }
  return 0;
}

int32_t nishgfx_ui_texture(uint32_t slot, uint32_t width, uint32_t height) {
  NishGfxDevice *dev = ui_device;
  if (dev == NULL || dev->ui == NULL || slot >= NISHGFX_UI_TEXTURES) return -1;
  WGPULimits limits = WGPU_LIMITS_INIT;
  if (wgpuDeviceGetLimits(dev->device, &limits) != WGPUStatus_Success) return -1;
  if (width > limits.maxTextureDimension2D || height > limits.maxTextureDimension2D) return -1;
  NishGfxTexture *made = nishgfx_texture_create_format(
      dev, width, height, slot == 0 ? WGPUTextureFormat_R8Unorm : WGPUTextureFormat_RGBA8Unorm);
  if (made == NULL) return -1;
  nishgfx_texture_release(dev->ui->textures[slot]);
  dev->ui->textures[slot] = made;
  dev->ui->bound = 0;
  return 0;
}

int32_t nishgfx_ui_texture_write(uint32_t slot, uint32_t x, uint32_t y, uint32_t width, uint32_t height,
                                 const void *data, size_t len, size_t at) {
  NishGfxDevice *dev = ui_device;
  if (dev == NULL || dev->ui == NULL || slot >= NISHGFX_UI_TEXTURES) return -1;
  NishGfxTexture *t = dev->ui->textures[slot];
  if (t == NULL) return -1;
  /* A width whose row wraps is wider than the texture, which is refused first. */
  return nishgfx_texture_write_part(dev, t, x, y, width, height, data, len, at, width * t->texel);
}

int32_t nishgfx_ui_quads(const float *data, size_t len, uint32_t quads) {
  NishGfxDevice *dev = ui_device;
  if (dev == NULL || dev->ui == NULL || data == NULL || quads > dev->ui->quad_count) return -1;
  size_t bytes = (size_t)quads * NISHGFX_UI_QUAD_BYTES;
  if (bytes / sizeof *data > len) return -1;
  nishgfx_queue_write(dev, dev->ui->quads, 0, data, bytes);
  return 0;
}

int32_t nishgfx_ui_frame(const float *data, size_t len, uint32_t floats) {
  NishGfxDevice *dev = ui_device;
  if (dev == NULL || dev->ui == NULL || data == NULL || floats > len) return -1;
  if (floats > dev->ui->frame_bytes / sizeof *data) return -1;
  nishgfx_queue_write(dev, dev->ui->frame, 0, data, floats * sizeof *data);
  return 0;
}

/* The glyph atlas and one picture texture, in the group every batch draws
 * with. A group set earlier in the pass is held by the pass until it ends. */
static int ui_bind(NishGfxUi *ui, uint32_t picture) {
  if (ui->bound == picture) return 1;
  if (nishgfx_bind_group_texture(ui->group, 1, ui->textures[0]) != 0) return 0;
  if (nishgfx_bind_group_texture(ui->group, 2, ui->textures[picture]) != 0) return 0;
  ui->bound = picture;
  return 1;
}

int32_t nishgfx_ui_draw(uint32_t backdrop, const int32_t *batches, size_t len, uint32_t count) {
  NishGfxDevice *dev = ui_device;
  NishGfxView *view = ui_view;
  ui_view = NULL; /* a window's view is good for one frame */
  if (dev == NULL || dev->ui == NULL || view == NULL || batches == NULL || count > len / 3) return -1;
  NishGfxUi *ui = dev->ui;
  NishGfxEncoder *e = nishgfx_encoder_create(dev);
  NishGfxPass *p = nishgfx_pass_begin(e, view, 0, (backdrop >> 16 & 255) / 255.0, (backdrop >> 8 & 255) / 255.0,
                                      (backdrop & 255) / 255.0, 1.0);
  int32_t drawn = 0;
  nishgfx_pass_set_pipeline(p, ui->pipeline);
  nishgfx_pass_set_vertex_buffer(p, 0, ui->quads, 0, 0);
  for (uint32_t i = 0; i < count; i++) {
    uint32_t first = (uint32_t)batches[i * 3];
    uint32_t quads = (uint32_t)batches[i * 3 + 1];
    uint32_t picture = (uint32_t)batches[i * 3 + 2];
    if (quads == 0 || quads > ui->quad_count || first > ui->quad_count - quads) continue;
    if (picture == 0 || picture >= NISHGFX_UI_TEXTURES) continue;
    if (!ui_bind(ui, picture)) continue; /* or a texture never made */
    nishgfx_pass_set_bind_group(p, 0, ui->group);
    nishgfx_pass_draw(p, 6, quads, 0, first);
    drawn++;
  }
  nishgfx_pass_end(p);
  nishgfx_encoder_finish(e);
  return drawn;
}

/* ---- offscreen --------------------------------------------------------- */

/* A texture a pass draws into, of `samples` samples; null when the device refuses it. */
static WGPUTexture attachment(NishGfxDevice *dev, uint32_t width, uint32_t height, WGPUTextureFormat format,
                              uint32_t samples, WGPUTextureUsage more) {
  WGPUTextureDescriptor desc = WGPU_TEXTURE_DESCRIPTOR_INIT;
  desc.usage = WGPUTextureUsage_RenderAttachment | more;
  desc.dimension = WGPUTextureDimension_2D;
  desc.size.width = width;
  desc.size.height = height;
  desc.size.depthOrArrayLayers = 1;
  desc.format = format;
  desc.sampleCount = samples;
  WGPUTexture texture = wgpuDeviceCreateTexture(dev->device, &desc);
  created(dev, NISHGFX_CREATED_TEXTURES, texture);
  return texture;
}

NishGfxOffscreen *nishgfx_offscreen_create(NishGfxDevice *dev, uint32_t width, uint32_t height) {
  return nishgfx_offscreen_create_format(dev, width, height, WGPUTextureFormat_RGBA8Unorm);
}

NishGfxOffscreen *nishgfx_offscreen_create_format(NishGfxDevice *dev, uint32_t width, uint32_t height,
                                                  uint32_t format) {
  return nishgfx_offscreen_create_depth(dev, width, height, format, 0);
}

NishGfxOffscreen *nishgfx_offscreen_create_depth(NishGfxDevice *dev, uint32_t width, uint32_t height,
                                                 uint32_t format, uint32_t depth) {
  return nishgfx_offscreen_create_samples(dev, width, height, format, depth, 0, 1);
}

/* `srgb_views` declares the format's other sRGB form as one the texture is
 * viewed in, which a GL adapter refuses, so only a caller that asked has it. */
static NishGfxOffscreen *offscreen_make(NishGfxDevice *dev, uint32_t width, uint32_t height, uint32_t format,
                                        uint32_t depth, uint32_t sampled, uint32_t samples, int srgb_views) {
  /* WebGPU cannot sample a multisampled depth as a texture_depth_2d. */
  if ((samples != 1 && samples != 4) || (sampled && (depth == 0 || samples != 1))) return NULL;
  /* The two 8-bit formats are four bytes a pixel, which the readback's rows
   * assume; the float format is eight, so it gets no readback buffer. */
  int wide = format == WGPUTextureFormat_RGBA16Float;
  int colored = format != NISHGFX_COLOR_NONE;
  if (colored && format != WGPUTextureFormat_RGBA8Unorm && format != WGPUTextureFormat_RGBA8UnormSrgb && !wide)
    return NULL;
  if (depth == 1) depth = WGPUTextureFormat_Depth24Plus;
  if (depth == 0 ? !colored : !is_depth_format(depth)) return NULL;
  /* The shim's cap (WebGPU's default limit is 8192, a device reports past it):
   * width * 4 rounded to 256 and its product with height fit 32 and 64 bits. */
  if (dev == NULL || width == 0 || height == 0 || width > NISHGFX_TEXTURE_MAX || height > NISHGFX_TEXTURE_MAX)
    return NULL;
  NishGfxOffscreen *o = calloc(1, sizeof *o);
  if (o == NULL) return NULL;
  o->device = dev;
  o->width = width;
  o->height = height;
  o->padded_row = (width * 4 + 255) / 256 * 256;
  WGPUTextureDescriptor tex = WGPU_TEXTURE_DESCRIPTOR_INIT;
  tex.usage = WGPUTextureUsage_RenderAttachment | WGPUTextureUsage_CopySrc | WGPUTextureUsage_TextureBinding;
  tex.dimension = WGPUTextureDimension_2D;
  tex.size.width = width;
  tex.size.height = height;
  tex.size.depthOrArrayLayers = 1;
  tex.format = (WGPUTextureFormat)format;
  WGPUTextureFormat other = other_srgb(tex.format);
  if (srgb_views) {
    tex.viewFormatCount = 1;
    tex.viewFormats = &other;
  }
  o->srgb_views = srgb_views;
  if (colored) {
    o->texture = wgpuDeviceCreateTexture(dev->device, &tex);
    created(dev, NISHGFX_CREATED_TEXTURES, o->texture);
  }
  int readable = colored && !wide;
  if (readable) {
    WGPUBufferDescriptor buf = WGPU_BUFFER_DESCRIPTOR_INIT;
    buf.usage = WGPUBufferUsage_CopyDst | WGPUBufferUsage_MapRead;
    buf.size = (uint64_t)o->padded_row * height;
    o->readback = wgpuDeviceCreateBuffer(dev->device, &buf);
    created(dev, NISHGFX_CREATED_BUFFERS, o->readback);
  }
  o->color = o->texture != NULL ? wgpuTextureCreateView(o->texture, NULL) : NULL;
  o->view.view = o->color;
  o->view.texture = o->texture;
  o->view.format = tex.format;
  if (o->color != NULL && samples > 1) {
    o->many = attachment(dev, width, height, tex.format, samples, WGPUTextureUsage_None);
    o->view.view = o->many != NULL ? wgpuTextureCreateView(o->many, NULL) : NULL;
    o->view.resolve = o->color;
  }
  if (depth) {
    o->sampled = sampled != 0;
    o->depth = attachment(dev, width, height, (WGPUTextureFormat)depth, samples,
                          sampled ? WGPUTextureUsage_TextureBinding : WGPUTextureUsage_None);
    o->view.depth = o->depth != NULL ? wgpuTextureCreateView(o->depth, NULL) : NULL;
  }
  if ((colored && o->view.view == NULL) || (readable && o->readback == NULL) || (depth && o->view.depth == NULL)) {
    nishgfx_offscreen_release(o);
    return NULL;
  }
  return o;
}

NishGfxOffscreen *nishgfx_offscreen_create_samples(NishGfxDevice *dev, uint32_t width, uint32_t height,
                                                   uint32_t format, uint32_t depth, uint32_t sampled,
                                                   uint32_t samples) {
  return offscreen_make(dev, width, height, format, depth, sampled, samples, 0);
}

/* Make `o`'s textures again, empty, under the same pointer. */
static int32_t offscreen_remake(NishGfxOffscreen *o, uint32_t width, uint32_t height, int srgb_views) {
  WGPUTexture drawn = o->many != NULL ? o->many : o->texture != NULL ? o->texture : o->depth;
  NishGfxOffscreen *made = offscreen_make(
      o->device, width, height, o->texture != NULL ? wgpuTextureGetFormat(o->texture) : NISHGFX_COLOR_NONE,
      o->depth != NULL ? wgpuTextureGetFormat(o->depth) : 0, (uint32_t)o->sampled,
      wgpuTextureGetSampleCount(drawn), srgb_views);
  if (made == NULL) return -1;
  /* The caller's pointer, and the view in it, now name the new textures. */
  NishGfxOffscreen was = *o;
  *o = *made;
  *made = was;
  nishgfx_offscreen_release(made);
  return 0;
}

int32_t nishgfx_offscreen_resize(NishGfxOffscreen *o, uint32_t width, uint32_t height) {
  if (o == NULL) return -1;
  if (o->width == width && o->height == height) return 0;
  return offscreen_remake(o, width, height, o->srgb_views);
}

int32_t nishgfx_offscreen_srgb_views(NishGfxOffscreen *o) {
  if (o == NULL || other_srgb(o->view.format) == WGPUTextureFormat_Undefined) return -1;
  return o->srgb_views ? 0 : offscreen_remake(o, o->width, o->height, 1);
}

void nishgfx_offscreen_release(NishGfxOffscreen *o) {
  if (o == NULL) return;
  if (ui_view == &o->view) ui_view = NULL;
  if (o->many != NULL && o->view.view != NULL) wgpuTextureViewRelease(o->view.view);
  if (o->color != NULL) wgpuTextureViewRelease(o->color);
  if (o->view.depth != NULL) wgpuTextureViewRelease(o->view.depth);
  if (o->texture != NULL) wgpuTextureRelease(o->texture);
  if (o->many != NULL) wgpuTextureRelease(o->many);
  if (o->depth != NULL) wgpuTextureRelease(o->depth);
  if (o->readback != NULL) wgpuBufferRelease(o->readback);
  free(o);
}

NishGfxView *nishgfx_offscreen_view(NishGfxOffscreen *o) { return o == NULL ? NULL : &o->view; }

/* ---- the window's own attachments --------------------------------------- */

NishGfxWindowTarget *nishgfx_window_target_create(NishGfxDevice *dev, uint32_t width, uint32_t height,
                                                  uint32_t format, uint32_t depth, uint32_t samples) {
  if (dev == NULL || width == 0 || height == 0 || width > NISHGFX_TEXTURE_MAX || height > NISHGFX_TEXTURE_MAX ||
      (samples != 1 && samples != 4) || format == 0 || (depth != 0 && !is_depth_format(depth)))
    return NULL;
  NishGfxWindowTarget *t = calloc(1, sizeof *t);
  if (t == NULL) return NULL;
  t->format = (WGPUTextureFormat)format;
  t->width = width;
  t->height = height;
  if (samples > 1) {
    t->color = attachment(dev, width, height, t->format, samples, WGPUTextureUsage_None);
    t->color_view = t->color != NULL ? wgpuTextureCreateView(t->color, NULL) : NULL;
  }
  if (depth) {
    t->depth = attachment(dev, width, height, (WGPUTextureFormat)depth, samples, WGPUTextureUsage_None);
    t->depth_view = t->depth != NULL ? wgpuTextureCreateView(t->depth, NULL) : NULL;
  }
  if ((samples > 1 && t->color_view == NULL) || (depth && t->depth_view == NULL)) {
    nishgfx_window_target_release(t);
    return NULL;
  }
  return t;
}

NishGfxView *nishgfx_window_target_view(NishGfxWindowTarget *t, NishGfxView *frame, uint32_t last) {
  if (t == NULL || frame == NULL || frame->texture == NULL) return NULL;
  /* A surface reconfigured since the target was made has another size, and
   * attachments of two sizes are a device error. */
  if (wgpuTextureGetWidth(frame->texture) != t->width || wgpuTextureGetHeight(frame->texture) != t->height) return NULL;
  if (t->frame != NULL) wgpuTextureViewRelease(t->frame);
  t->frame = NULL;
  WGPUTextureView into = frame->view;
  if (frame->format != t->format) {
    WGPUTextureViewDescriptor desc = WGPU_TEXTURE_VIEW_DESCRIPTOR_INIT;
    desc.format = t->format;
    desc.mipLevelCount = 1;
    desc.arrayLayerCount = 1;
    t->frame = wgpuTextureCreateView(frame->texture, &desc);
    into = t->frame;
  }
  if (into == NULL) return NULL;
  t->view.view = t->color_view != NULL ? t->color_view : into;
  t->view.depth = t->depth_view;
  t->view.resolve = t->color_view != NULL && last ? into : NULL;
  t->view.discard = last != 0;
  return &t->view;
}

void nishgfx_window_target_release(NishGfxWindowTarget *t) {
  if (t == NULL) return;
  if (t->frame != NULL) wgpuTextureViewRelease(t->frame);
  if (t->color_view != NULL) wgpuTextureViewRelease(t->color_view);
  if (t->depth_view != NULL) wgpuTextureViewRelease(t->depth_view);
  if (t->color != NULL) wgpuTextureRelease(t->color);
  if (t->depth != NULL) wgpuTextureRelease(t->depth);
  free(t);
}

typedef struct MapAnswer {
  int done;
  WGPUMapAsyncStatus status;
  char message[NISHGFX_ERROR_MESSAGE_MAX + 1];
} MapAnswer;

static void on_map(WGPUMapAsyncStatus status, WGPUStringView message, void *userdata1, void *userdata2) {
  (void)userdata2;
  MapAnswer *m = userdata1;
  m->status = status;
  copy_view(m->message, message);
  m->done = 1;
}

int32_t nishgfx_offscreen_read(NishGfxOffscreen *o, void *dst, size_t cap) {
  if (o == NULL || dst == NULL || o->readback == NULL) return -1;
  size_t row = (size_t)o->width * 4;
  size_t need = row * o->height;
  if (cap < need) return -1;
  NishGfxDevice *dev = o->device;
  WGPUCommandEncoder encoder = wgpuDeviceCreateCommandEncoder(dev->device, NULL);
  WGPUTexelCopyTextureInfo src = WGPU_TEXEL_COPY_TEXTURE_INFO_INIT;
  src.texture = o->texture;
  WGPUTexelCopyBufferInfo to = WGPU_TEXEL_COPY_BUFFER_INFO_INIT;
  to.buffer = o->readback;
  to.layout.bytesPerRow = o->padded_row;
  to.layout.rowsPerImage = o->height;
  WGPUExtent3D size = {o->width, o->height, 1};
  wgpuCommandEncoderCopyTextureToBuffer(encoder, &src, &to, &size);
  WGPUCommandBuffer commands = wgpuCommandEncoderFinish(encoder, NULL);
  wgpuQueueSubmit(dev->queue, 1, &commands);
  wgpuCommandBufferRelease(commands);
  wgpuCommandEncoderRelease(encoder);

  size_t mapped = (size_t)o->padded_row * o->height;
  MapAnswer answer;
  memset(&answer, 0, sizeof answer);
  WGPUBufferMapCallbackInfo info = WGPU_BUFFER_MAP_CALLBACK_INFO_INIT;
  info.mode = WGPUCallbackMode_AllowProcessEvents;
  info.callback = on_map;
  info.userdata1 = &answer;
  wgpuBufferMapAsync(o->readback, WGPUMapMode_Read, 0, mapped, info);
  wgpuDevicePoll(dev->device, 1, NULL);
  for (int i = 0; !answer.done && i < NISHGFX_PROCESS_ROUNDS; i++) wgpuInstanceProcessEvents(dev->instance->instance);
  if (!answer.done) {
    ring_push(&dev->errors, NISHGFX_ERROR_INTERNAL, "the readback map was never answered", WGPU_STRLEN);
    abort(); /* as in nishgfx_adapter_request */
  }
  if (answer.status != WGPUMapAsyncStatus_Success) {
    ring_push(&dev->errors, NISHGFX_ERROR_INTERNAL,
              answer.message[0] != '\0' ? answer.message : "the readback map failed", WGPU_STRLEN);
    return -2;
  }
  const uint8_t *pixels = wgpuBufferGetConstMappedRange(o->readback, 0, mapped);
  if (pixels == NULL) {
    wgpuBufferUnmap(o->readback);
    ring_push(&dev->errors, NISHGFX_ERROR_INTERNAL, "the readback range is not mapped", WGPU_STRLEN);
    return -2;
  }
  /* Each copy reads row bytes at y * padded_row, which ends at most at
   * (height - 1) * padded_row + row <= mapped, and writes them at y * row,
   * which ends at need <= cap. */
  for (uint32_t y = 0; y < o->height; y++)
    memcpy((uint8_t *)dst + (size_t)y * row, pixels + (size_t)y * o->padded_row, row);
  wgpuBufferUnmap(o->readback);
  return 0;
}

/* ---- compute ----------------------------------------------------------- */

struct NishGfxComputePipeline {
  WGPUComputePipeline pipeline;
};

struct NishGfxComputePass {
  WGPUComputePassEncoder pass;
};

NishGfxComputePipeline *nishgfx_compute_pipeline_create(NishGfxDevice *dev, NishGfxShader *shader,
                                                        const char *entry) {
  if (dev == NULL || shader == NULL || entry == NULL) return NULL;
  WGPUComputePipelineDescriptor desc = WGPU_COMPUTE_PIPELINE_DESCRIPTOR_INIT;
  desc.compute.module = shader->module;
  desc.compute.entryPoint = string_view(entry);
  WGPUComputePipeline pipeline = wgpuDeviceCreateComputePipeline(dev->device, &desc);
  if (pipeline == NULL) return NULL;
  NishGfxComputePipeline *p = calloc(1, sizeof *p);
  if (p == NULL) {
    wgpuComputePipelineRelease(pipeline);
    return NULL;
  }
  p->pipeline = pipeline;
  return p;
}

NishGfxComputePipeline *nishgfx_compute_pipeline_create_storage(NishGfxDevice *dev, NishGfxShader *shader,
                                                                const char *entry, uint32_t count) {
  if (dev == NULL || shader == NULL || entry == NULL || count < 1 || count > NISHGFX_COMPUTE_STORAGES)
    return NULL;
  WGPUBindGroupLayoutEntry entries[NISHGFX_COMPUTE_STORAGES + 1];
  for (uint32_t i = 0; i <= count; i++) {
    WGPUBindGroupLayoutEntry init = WGPU_BIND_GROUP_LAYOUT_ENTRY_INIT;
    entries[i] = init;
    entries[i].visibility = WGPUShaderStage_Compute;
    entries[i].binding = i < count ? i : NISHGFX_COMPUTE_UNIFORM_BINDING;
    entries[i].buffer.type = i < count ? WGPUBufferBindingType_Storage : WGPUBufferBindingType_Uniform;
  }
  entries[count].buffer.hasDynamicOffset = WGPU_TRUE;
  entries[count].buffer.minBindingSize = NISHGFX_PASS_UNIFORM_BYTES;
  WGPUBindGroupLayoutDescriptor group_desc = WGPU_BIND_GROUP_LAYOUT_DESCRIPTOR_INIT;
  group_desc.entryCount = count + 1;
  group_desc.entries = entries;
  WGPUBindGroupLayout group = wgpuDeviceCreateBindGroupLayout(dev->device, &group_desc);
  if (group == NULL) return NULL;
  WGPUPipelineLayoutDescriptor layout_desc = WGPU_PIPELINE_LAYOUT_DESCRIPTOR_INIT;
  layout_desc.bindGroupLayoutCount = 1;
  layout_desc.bindGroupLayouts = &group;
  WGPUPipelineLayout layout = wgpuDeviceCreatePipelineLayout(dev->device, &layout_desc);
  wgpuBindGroupLayoutRelease(group);
  if (layout == NULL) return NULL;
  WGPUComputePipelineDescriptor desc = WGPU_COMPUTE_PIPELINE_DESCRIPTOR_INIT;
  desc.layout = layout;
  desc.compute.module = shader->module;
  desc.compute.entryPoint = string_view(entry);
  WGPUComputePipeline pipeline = wgpuDeviceCreateComputePipeline(dev->device, &desc);
  wgpuPipelineLayoutRelease(layout);
  if (pipeline == NULL) return NULL;
  NishGfxComputePipeline *p = calloc(1, sizeof *p);
  if (p == NULL) {
    wgpuComputePipelineRelease(pipeline);
    return NULL;
  }
  p->pipeline = pipeline;
  return p;
}

void nishgfx_compute_pipeline_release(NishGfxComputePipeline *p) {
  if (p == NULL) return;
  wgpuComputePipelineRelease(p->pipeline);
  free(p);
}

NishGfxBindGroup *nishgfx_bind_group_new_compute(NishGfxDevice *dev, NishGfxComputePipeline *p, uint32_t index) {
  if (dev == NULL || p == NULL) return NULL;
  NishGfxBindGroup *g = calloc(1, sizeof *g);
  if (g == NULL) return NULL;
  g->device = dev;
  g->layout = wgpuComputePipelineGetBindGroupLayout(p->pipeline, index);
  g->dirty = 1;
  return g;
}

NishGfxComputePass *nishgfx_compute_pass_begin(NishGfxEncoder *e) {
  if (e == NULL) return NULL;
  WGPUComputePassEncoder pass = wgpuCommandEncoderBeginComputePass(e->encoder, NULL);
  if (pass == NULL) return NULL;
  NishGfxComputePass *p = calloc(1, sizeof *p);
  if (p == NULL) {
    wgpuComputePassEncoderEnd(pass);
    wgpuComputePassEncoderRelease(pass);
    return NULL;
  }
  p->pass = pass;
  return p;
}

void nishgfx_compute_pass_set_pipeline(NishGfxComputePass *p, NishGfxComputePipeline *pipeline) {
  if (p != NULL && pipeline != NULL) wgpuComputePassEncoderSetPipeline(p->pass, pipeline->pipeline);
}

void nishgfx_compute_pass_set_bind_group(NishGfxComputePass *p, uint32_t index, NishGfxBindGroup *g) {
  if (g != NULL) group_build(g);
  if (p != NULL && g != NULL && g->group != NULL) wgpuComputePassEncoderSetBindGroup(p->pass, index, g->group, 0, NULL);
}

void nishgfx_compute_pass_set_bind_group_offset(NishGfxComputePass *p, uint32_t index, NishGfxBindGroup *g,
                                                uint32_t offset) {
  if (g != NULL) group_build(g);
  if (p != NULL && g != NULL && g->group != NULL)
    wgpuComputePassEncoderSetBindGroup(p->pass, index, g->group, 1, &offset);
}

void nishgfx_compute_pass_dispatch(NishGfxComputePass *p, uint32_t x, uint32_t y, uint32_t z) {
  if (p != NULL) wgpuComputePassEncoderDispatchWorkgroups(p->pass, x, y, z);
}

void nishgfx_compute_pass_end(NishGfxComputePass *p) {
  if (p == NULL) return;
  wgpuComputePassEncoderEnd(p->pass);
  wgpuComputePassEncoderRelease(p->pass);
  free(p);
}

/* The reader behind nishgfx_buffer_read and its typed forms: `cap` is the
 * bytes dst holds. Every refusal comes before any GPU work and leaves dst
 * untouched. */
static int32_t buffer_read(NishGfxDevice *dev, NishGfxBuffer *b, uint64_t offset, void *dst, uint64_t cap,
                           uint64_t bytes) {
  if (dev == NULL || b == NULL || dst == NULL) return NISHGFX_READ_NULL;
  if (bytes == 0 || offset % 4 != 0 || bytes % 4 != 0) return NISHGFX_READ_ALIGN;
  uint64_t size = wgpuBufferGetSize(b->buffer);
  if (offset > size || bytes > size - offset) return NISHGFX_READ_PAST_BUFFER;
  if (bytes > cap) return NISHGFX_READ_PAST_DST;
  if ((wgpuBufferGetUsage(b->buffer) & WGPUBufferUsage_CopySrc) == 0) return NISHGFX_READ_NOT_COPY_SRC;
  if (nishgfx_device_lost(dev)) return NISHGFX_READ_FAILED;

  WGPUBufferDescriptor sdesc = WGPU_BUFFER_DESCRIPTOR_INIT;
  sdesc.size = bytes;
  sdesc.usage = WGPUBufferUsage_MapRead | WGPUBufferUsage_CopyDst;
  WGPUBuffer staging = wgpuDeviceCreateBuffer(dev->device, &sdesc);
  created(dev, NISHGFX_CREATED_BUFFERS, staging);
  if (staging == NULL) {
    ring_push(&dev->errors, NISHGFX_ERROR_OUT_OF_MEMORY, "the readback staging buffer was not made", WGPU_STRLEN);
    return NISHGFX_READ_FAILED;
  }
  WGPUCommandEncoder encoder = wgpuDeviceCreateCommandEncoder(dev->device, NULL);
  wgpuCommandEncoderCopyBufferToBuffer(encoder, b->buffer, offset, staging, 0, bytes);
  WGPUCommandBuffer commands = wgpuCommandEncoderFinish(encoder, NULL);
  wgpuQueueSubmit(dev->queue, 1, &commands);
  wgpuCommandBufferRelease(commands);
  wgpuCommandEncoderRelease(encoder);

  MapAnswer answer;
  memset(&answer, 0, sizeof answer);
  WGPUBufferMapCallbackInfo info = WGPU_BUFFER_MAP_CALLBACK_INFO_INIT;
  info.mode = WGPUCallbackMode_AllowProcessEvents;
  info.callback = on_map;
  info.userdata1 = &answer;
  wgpuBufferMapAsync(staging, WGPUMapMode_Read, 0, bytes, info);
  wgpuDevicePoll(dev->device, 1, NULL);
  for (int i = 0; !answer.done && i < NISHGFX_PROCESS_ROUNDS; i++) wgpuInstanceProcessEvents(dev->instance->instance);
  if (!answer.done) {
    ring_push(&dev->errors, NISHGFX_ERROR_INTERNAL, "the buffer readback map was never answered", WGPU_STRLEN);
    abort(); /* as in nishgfx_offscreen_read: the callback still points at this frame */
  }
  int32_t status = 0;
  if (answer.status != WGPUMapAsyncStatus_Success) {
    ring_push(&dev->errors, NISHGFX_ERROR_INTERNAL,
              answer.message[0] != '\0' ? answer.message : "the buffer readback map failed", WGPU_STRLEN);
    status = NISHGFX_READ_FAILED;
  } else {
    const void *mapped = wgpuBufferGetConstMappedRange(staging, 0, bytes);
    if (mapped == NULL) {
      ring_push(&dev->errors, NISHGFX_ERROR_INTERNAL, "the buffer readback range is not mapped", WGPU_STRLEN);
      status = NISHGFX_READ_FAILED;
    } else {
      /* bytes <= cap was checked above, so the copy stays inside dst. */
      memcpy(dst, mapped, (size_t)bytes);
    }
    wgpuBufferUnmap(staging);
  }
  wgpuBufferRelease(staging);
  return status;
}

int32_t nishgfx_buffer_read(NishGfxDevice *dev, NishGfxBuffer *b, uint64_t offset, void *dst, size_t cap,
                            uint64_t bytes) {
  return buffer_read(dev, b, offset, dst, (uint64_t)cap, bytes);
}

/* count f32 values, against the cap values dst holds. A count whose
 * bytes do not fit in 64 bits runs past any buffer; a cap whose bytes do not
 * is more than any buffer holds, so it saturates. */
int32_t nishgfx_buffer_read_f32(NishGfxDevice *dev, NishGfxBuffer *b, uint64_t offset, float *dst, size_t cap,
                                uint64_t count) {
  if (count > UINT64_MAX / 4) return NISHGFX_READ_PAST_BUFFER;
  uint64_t cap_bytes = (uint64_t)cap > UINT64_MAX / 4 ? UINT64_MAX : (uint64_t)cap * 4;
  return buffer_read(dev, b, offset, dst, cap_bytes, count * 4);
}

/* ---- adapter name ------------------------------------------------------ */

static size_t view_length(WGPUStringView v) {
  if (v.data == NULL) return 0;
  return v.length == WGPU_STRLEN ? strlen(v.data) : v.length;
}

int32_t nishgfx_adapter_name(NishGfxAdapter *a, void *out, size_t cap) {
  if (a == NULL || out == NULL || cap == 0) return -1;
  WGPUAdapterInfo info = WGPU_ADAPTER_INFO_INIT;
  if (wgpuAdapterGetInfo(a->adapter, &info) != WGPUStatus_Success) return -1;
  WGPUStringView name = info.device;
  if (view_length(name) == 0) name = info.description;
  size_t len = view_length(name);
  /* At most cap - 1 bytes and the NUL, so the copy ends inside out. */
  if (len > cap - 1) len = cap - 1;
  if (len > INT32_MAX) len = INT32_MAX;
  if (len > 0) memcpy(out, name.data, len);
  ((char *)out)[len] = '\0';
  wgpuAdapterInfoFreeMembers(info);
  return (int32_t)len;
}

/* ---- the lent frame ---------------------------------------------------- */

/* std/gfx's loop binds its lent frame texture here at each window size, and
 * gfxPresentPixels hands a caller's buffer to nishPageGfxPresent, which
 * uploads it into that texture a band of rows at a time while the call runs:
 * no copy of the buffer outlives the call. std/gfx declares the bind pair
 * itself (std/gfx.ts) and imports nishPageGfxPresent from `nish/page/gfx`,
 * whose weak default answers 0 in a build that links no shim. */
void *nishgfx_frame_bind(NishGfxDevice *dev, NishGfxTexture *t);
void nishgfx_frame_unbind(void *lend);
int32_t nishPageGfxPresent(const int32_t *pixels, uint32_t at, uint32_t n, int32_t width, int32_t height);

static NishGfxDevice *frame_device = NULL;
static NishGfxTexture *frame_texture = NULL;

/* The frame texture's width in texels: the lent frame is the caller's pixels
 * row-major, FRAME_WIDTH to a texture row, whatever the frame's own width. */
#define FRAME_WIDTH 960u
/* The texture rows one upload carries, staged as RGBA in frame_band. */
#define FRAME_BAND_ROWS 16u
static uint32_t frame_band[FRAME_WIDTH * FRAME_BAND_ROWS];

/* The loop unbinds before the texture is released (a `using` declared after
 * it), so a present after the loop finds nothing bound and answers 0. The
 * lend is the token its handle class closes: frame_texture's address, NULL
 * when nothing was bound. */
void *nishgfx_frame_bind(NishGfxDevice *dev, NishGfxTexture *t) {
  if (dev == NULL || t == NULL) return NULL;
  frame_device = dev;
  frame_texture = t;
  return (void *)&frame_texture;
}

void nishgfx_frame_unbind(void *lend) {
  if (lend != (void *)&frame_texture) return;
  frame_device = NULL;
  frame_texture = NULL;
}

/* Uploads pixels[at .. at + width * height), 0xRRGGBB each, into the bound
 * frame texture as opaque RGBA, FRAME_WIDTH to a row. 1 when it did; 0,
 * uploading nothing, with no texture bound, one not FRAME_WIDTH wide, a side
 * below 1, fewer than width * height pixels in n, or a frame past the
 * texture's rows. The module holds at and n to the caller's array. */
int32_t nishPageGfxPresent(const int32_t *pixels, uint32_t at, uint32_t n, int32_t width, int32_t height) {
  NishGfxTexture *t = frame_texture;
  if (frame_device == NULL || t == NULL || pixels == NULL || t->width != FRAME_WIDTH) return 0;
  if (width < 1 || height < 1) return 0;
  uint64_t count = (uint64_t)width * (uint64_t)height;
  if (count > n) return 0;
  uint64_t rows = (count + FRAME_WIDTH - 1) / FRAME_WIDTH;
  if (rows > t->height) return 0;
  const int32_t *from = pixels + at;
  for (uint64_t row = 0; row < rows; row += FRAME_BAND_ROWS) {
    uint32_t band = rows - row < FRAME_BAND_ROWS ? (uint32_t)(rows - row) : FRAME_BAND_ROWS;
    uint64_t first = row * FRAME_WIDTH;
    for (uint32_t i = 0; i < band * FRAME_WIDTH; i++) {
      uint64_t k = first + i;
      uint32_t p = k < count ? (uint32_t)from[k] : 0;
      frame_band[i] = ((p >> 16) & 255u) | (p & 0xff00u) | ((p & 255u) << 16) | 0xff000000u;
    }
    WGPUTexelCopyTextureInfo dst = WGPU_TEXEL_COPY_TEXTURE_INFO_INIT;
    dst.texture = t->texture;
    dst.origin.y = (uint32_t)row;
    WGPUTexelCopyBufferLayout layout = WGPU_TEXEL_COPY_BUFFER_LAYOUT_INIT;
    layout.bytesPerRow = FRAME_WIDTH * 4;
    layout.rowsPerImage = band;
    WGPUExtent3D size = {FRAME_WIDTH, band, 1};
    wgpuQueueWriteTexture(frame_device->queue, &dst, frame_band, (size_t)band * FRAME_WIDTH * 4, &layout, &size);
  }
  return 1;
}

/* ---- the images -------------------------------------------------------- */

/* nish/gfx/image hands its images to the pair below, which it imports from
 * `nish/page/gfx` as gfxPresentPixels does nishPageGfxPresent. std/gfx lends
 * the run's device before App.setup and takes it back when the run ends,
 * which releases every image: a call outside that answers 0. A write copies
 * the caller's pixels into the queue while the call runs. */
void *nishgfx_images_bind(NishGfxDevice *dev);
void nishgfx_images_unbind(void *lend);
int32_t nishgfx_images_levels(void);
int32_t nishPageGfxImageNew(int32_t image, int32_t width, int32_t height, int32_t layers, int32_t format,
                            int32_t flags);
int32_t nishPageGfxImageWrite(const uint8_t *pixels, uint32_t at, uint32_t n, int32_t image, int32_t layer, int32_t x,
                              int32_t y, int32_t width, int32_t height);

/* std/gfx/image.ts's GFX_MAX_IMAGES, _IMAGE_SIDE, _IMAGE_LAYERS and
 * _IMAGE_BYTES. */
#define IMAGES_MAX 64
#define IMAGE_SIDE_MAX 8192
#define IMAGE_LAYERS_MAX 256
#define IMAGE_BYTES_MAX 536870912u
/* std/gfx/image.ts's IMAGE_LEVELS: the one flag nishPageGfxImageNew takes. */
#define IMAGE_LEVELS 1
/* The slots a group binds, and the first one's binding: the sampler's
 * follows the last. */
#define IMAGE_SLOTS 4u
#define IMAGE_BINDING 10u

/* What an image's format decides, a row for each format an image may have. */
typedef struct NishGfxImageFormat {
  WGPUTextureFormat format;
  uint32_t texel;            /* bytes a pixel */
  WGPURenderPipeline shrink; /* what draws a level, NULL until an image with levels needs it */
} NishGfxImageFormat;

typedef struct NishGfxImage {
  WGPUTexture texture; /* NULL for one not made */
  WGPUTextureView view;
  int32_t width, height, layers;
  const NishGfxImageFormat *kind; /* its row of image_formats */
  uint32_t levels; /* 1 for an image that is only its full size */
  uint8_t stale[IMAGE_LAYERS_MAX]; /* 1 for a layer written since its levels were made */
} NishGfxImage;

static NishGfxDevice *image_device = NULL;
static NishGfxImage images[IMAGES_MAX];
static uint64_t image_bytes = 0;
/* What a slot with no image binds, one white pixel, and the sampler that
 * repeats: made at the first bind, so a run that draws no pass makes
 * neither. */
static NishGfxImage image_blank;
static WGPUSampler image_sampler = NULL;
/* Each format's pipeline and the sampler they share are made by the first
 * image that has levels, so in App.setup and not in the frame that uses
 * them. */
static NishGfxImageFormat image_formats[] = {
    {WGPUTextureFormat_R8Unorm, 1, NULL},
    {WGPUTextureFormat_RGBA8Unorm, 4, NULL},
    {WGPUTextureFormat_RGBA8UnormSrgb, 4, NULL},
};
#define IMAGE_FORMATS (sizeof image_formats / sizeof image_formats[0])
static WGPUSampler image_shrink_sampler = NULL;
/* 1 while some image has a stale layer: a frame with no write reads this and
 * nothing else. */
static int image_stale = 0;

/* One level from the one above, runtime/page-gfx-image.mjs's text: a triangle
 * over the target, each pixel read from where its middle falls in the level
 * above. With an even side that is the corner four pixels share, so the linear
 * sampler answers their average, and the views of an sRGB image make it an
 * average of light. */
static const char *const image_shrink_wgsl =
    "@group(0) @binding(0) var above: texture_2d<f32>;\n"
    "@group(0) @binding(1) var smoothed: sampler;\n"
    "@vertex fn cover(@builtin(vertex_index) i: u32) -> @builtin(position) vec4f {\n"
    "  return vec4f(f32(i & 1u) * 4.0 - 1.0, f32(i & 2u) * 2.0 - 1.0, 0.0, 1.0);\n"
    "}\n"
    "@fragment fn shrink(@builtin(position) at: vec4f) -> @location(0) vec4f {\n"
    "  let size = max(textureDimensions(above) / 2u, vec2u(1u));\n"
    "  return textureSampleLevel(above, smoothed, at.xy / vec2f(size), 0.0);\n"
    "}\n";

static void image_release(NishGfxImage *im) {
  if (im->view != NULL) wgpuTextureViewRelease(im->view);
  if (im->texture != NULL) wgpuTextureRelease(im->texture);
  memset(im, 0, sizeof *im);
}

/* The row of `format`, or NULL for a format no image has. */
static NishGfxImageFormat *image_format(uint32_t format) {
  for (size_t i = 0; i < IMAGE_FORMATS; i++) {
    if ((uint32_t)image_formats[i].format == format) return &image_formats[i];
  }
  return NULL;
}

/* A side of level `level` of an image whose full size is `side`. */
static uint32_t image_side(int32_t side, uint32_t level) {
  uint32_t s = (uint32_t)side >> level;
  return s > 0 ? s : 1;
}

/* The levels from `width` by `height` down to 1 by 1. */
static uint32_t image_levels(int32_t width, int32_t height) {
  uint32_t levels = 1;
  for (int32_t side = width > height ? width : height; side > 1; side >>= 1) levels++;
  return levels;
}

/* Makes what draws a level of `kind`, once. 0 when the device gave none. */
static int image_shrinker(NishGfxImageFormat *kind) {
  if (image_shrink_sampler == NULL) {
    WGPUSamplerDescriptor smoothed = WGPU_SAMPLER_DESCRIPTOR_INIT;
    smoothed.magFilter = WGPUFilterMode_Linear;
    smoothed.minFilter = WGPUFilterMode_Linear;
    image_shrink_sampler = wgpuDeviceCreateSampler(image_device->device, &smoothed);
    if (image_shrink_sampler == NULL) return 0;
  }
  if (kind->shrink != NULL) return 1;
  WGPUShaderModule module = compile_module(image_device, image_shrink_wgsl);
  if (module == NULL) return 0;
  WGPUColorTargetState target = WGPU_COLOR_TARGET_STATE_INIT;
  target.format = kind->format;
  WGPUFragmentState fragment = WGPU_FRAGMENT_STATE_INIT;
  fragment.module = module;
  fragment.targetCount = 1;
  fragment.targets = &target;
  WGPURenderPipelineDescriptor desc = WGPU_RENDER_PIPELINE_DESCRIPTOR_INIT;
  desc.vertex.module = module;
  desc.fragment = &fragment;
  kind->shrink = wgpuDeviceCreateRenderPipeline(image_device->device, &desc);
  wgpuShaderModuleRelease(module);
  return kind->shrink != NULL;
}

/* Makes `im` on the lent device, with `levels` levels. 0, with `im` left
 * empty, when it is refused. */
static int image_make(NishGfxImage *im, int32_t width, int32_t height, int32_t layers, NishGfxImageFormat *kind,
                      uint32_t levels) {
  if (levels > 1 && !image_shrinker(kind)) return 0;
  WGPUTextureDescriptor desc = WGPU_TEXTURE_DESCRIPTOR_INIT;
  desc.usage = WGPUTextureUsage_TextureBinding | WGPUTextureUsage_CopyDst;
  if (levels > 1) desc.usage |= WGPUTextureUsage_RenderAttachment;
  desc.mipLevelCount = levels;
  desc.dimension = WGPUTextureDimension_2D;
  desc.size.width = (uint32_t)width;
  desc.size.height = (uint32_t)height;
  desc.size.depthOrArrayLayers = (uint32_t)layers;
  desc.format = kind->format;
  im->texture = wgpuDeviceCreateTexture(image_device->device, &desc);
  created(image_device, NISHGFX_CREATED_TEXTURES, im->texture);
  if (im->texture != NULL) {
    /* Named an array, since the default view of one layer is not. */
    WGPUTextureViewDescriptor view = WGPU_TEXTURE_VIEW_DESCRIPTOR_INIT;
    view.dimension = WGPUTextureViewDimension_2DArray;
    im->view = wgpuTextureCreateView(im->texture, &view);
  }
  if (im->view == NULL) {
    image_release(im);
    return 0;
  }
  im->width = width;
  im->height = height;
  im->layers = layers;
  im->kind = kind;
  im->levels = levels;
  return 1;
}

/* Uploads a rectangle the caller has held to the image. */
static void image_upload(const NishGfxImage *im, const uint8_t *from, int32_t layer, int32_t x, int32_t y,
                         int32_t width, int32_t height) {
  WGPUTexelCopyTextureInfo dst = WGPU_TEXEL_COPY_TEXTURE_INFO_INIT;
  dst.texture = im->texture;
  dst.origin.x = (uint32_t)x;
  dst.origin.y = (uint32_t)y;
  dst.origin.z = (uint32_t)layer;
  WGPUTexelCopyBufferLayout layout = WGPU_TEXEL_COPY_BUFFER_LAYOUT_INIT;
  layout.bytesPerRow = (uint32_t)width * im->kind->texel;
  layout.rowsPerImage = (uint32_t)height;
  WGPUExtent3D size = {(uint32_t)width, (uint32_t)height, 1};
  wgpuQueueWriteTexture(image_device->queue, &dst, from, (size_t)layout.bytesPerRow * (uint32_t)height, &layout,
                        &size);
}

/* The lend is the token its handle class closes: image_device's address,
 * NULL when nothing was lent. */
void *nishgfx_images_bind(NishGfxDevice *dev) {
  if (dev == NULL || image_device != NULL) return NULL;
  image_device = dev;
  return (void *)&image_device;
}

void nishgfx_images_unbind(void *lend) {
  if (lend != (void *)&image_device) return;
  for (int i = 0; i < IMAGES_MAX; i++) image_release(&images[i]);
  image_release(&image_blank);
  if (image_sampler != NULL) wgpuSamplerRelease(image_sampler);
  image_sampler = NULL;
  if (image_shrink_sampler != NULL) wgpuSamplerRelease(image_shrink_sampler);
  image_shrink_sampler = NULL;
  for (size_t i = 0; i < IMAGE_FORMATS; i++) {
    if (image_formats[i].shrink != NULL) wgpuRenderPipelineRelease(image_formats[i].shrink);
    image_formats[i].shrink = NULL;
  }
  image_stale = 0;
  image_bytes = 0;
  image_device = NULL;
}

/* Makes image `image`, every layer empty. 1 when it did; 0, making nothing,
 * with no device lent, an id outside the table or in use, a side, layer count
 * or format nish/gfx/image refuses, a flag other than IMAGE_LEVELS, more
 * bytes together than it allows, every level counted, or a texture the device
 * did not give. */
int32_t nishPageGfxImageNew(int32_t image, int32_t width, int32_t height, int32_t layers, int32_t format,
                            int32_t flags) {
  if (image_device == NULL || image < 0 || image >= IMAGES_MAX || images[image].texture != NULL) return 0;
  if (width < 1 || height < 1 || width > IMAGE_SIDE_MAX || height > IMAGE_SIDE_MAX) return 0;
  if (layers < 1 || layers > IMAGE_LAYERS_MAX || (flags & ~IMAGE_LEVELS) != 0) return 0;
  NishGfxImageFormat *kind = image_format((uint32_t)format);
  if (kind == NULL) return 0;
  uint32_t levels = flags != 0 ? image_levels(width, height) : 1;
  uint64_t texels = 0;
  for (uint32_t k = 0; k < levels; k++) texels += (uint64_t)image_side(width, k) * image_side(height, k);
  uint64_t bytes = texels * (uint64_t)layers * kind->texel;
  if (bytes > IMAGE_BYTES_MAX - image_bytes) return 0;
  if (!image_make(&images[image], width, height, layers, kind, levels)) return 0;
  image_bytes += bytes;
  return 1;
}

/* Uploads pixels[at .. at + n) into the rectangle of one layer, row by row
 * with no padding. 1 when it did; 0, uploading nothing, for an image that was
 * not made, a layer or rectangle outside it, or an n other than the
 * rectangle's bytes. The module holds at and n to the caller's array. */
int32_t nishPageGfxImageWrite(const uint8_t *pixels, uint32_t at, uint32_t n, int32_t image, int32_t layer, int32_t x,
                              int32_t y, int32_t width, int32_t height) {
  if (image_device == NULL || pixels == NULL || image < 0 || image >= IMAGES_MAX) return 0;
  NishGfxImage *im = &images[image];
  if (im->texture == NULL || layer < 0 || layer >= im->layers) return 0;
  if (x < 0 || y < 0 || width < 1 || height < 1) return 0;
  if (x > im->width - width || y > im->height - height) return 0;
  if ((uint64_t)width * (uint64_t)height * im->kind->texel != n) return 0;
  image_upload(im, pixels + at, layer, x, y, width, height);
  if (im->levels > 1) {
    im->stale[layer] = 1;
    image_stale = 1;
  }
  return 1;
}

/* One level of one layer, as a picture of its own. */
static WGPUTextureView image_level_view(const NishGfxImage *im, uint32_t layer, uint32_t level) {
  WGPUTextureViewDescriptor desc = WGPU_TEXTURE_VIEW_DESCRIPTOR_INIT;
  desc.dimension = WGPUTextureViewDimension_2D;
  desc.baseMipLevel = level;
  desc.mipLevelCount = 1;
  desc.baseArrayLayer = layer;
  desc.arrayLayerCount = 1;
  return wgpuTextureCreateView(im->texture, &desc);
}

/* Draws every level of one layer from the one above it. The passes it drew. */
static int32_t image_layer_levels(WGPUCommandEncoder encoder, const NishGfxImage *im, uint32_t layer) {
  WGPUBindGroupLayout layout = wgpuRenderPipelineGetBindGroupLayout(im->kind->shrink, 0);
  if (layout == NULL) return 0;
  int32_t drawn = 0;
  WGPUTextureView above = image_level_view(im, layer, 0);
  for (uint32_t k = 1; k < im->levels && above != NULL; k++) {
    WGPUBindGroupEntry entries[2] = {WGPU_BIND_GROUP_ENTRY_INIT, WGPU_BIND_GROUP_ENTRY_INIT};
    entries[0].binding = 0;
    entries[0].textureView = above;
    entries[1].binding = 1;
    entries[1].sampler = image_shrink_sampler;
    WGPUBindGroupDescriptor desc = WGPU_BIND_GROUP_DESCRIPTOR_INIT;
    desc.layout = layout;
    desc.entryCount = 2;
    desc.entries = entries;
    WGPUBindGroup group = wgpuDeviceCreateBindGroup(image_device->device, &desc);
    WGPUTextureView level = image_level_view(im, layer, k);
    if (group != NULL && level != NULL) {
      WGPURenderPassColorAttachment color = WGPU_RENDER_PASS_COLOR_ATTACHMENT_INIT;
      color.view = level;
      color.loadOp = WGPULoadOp_Clear;
      color.storeOp = WGPUStoreOp_Store;
      WGPURenderPassDescriptor passes = WGPU_RENDER_PASS_DESCRIPTOR_INIT;
      passes.colorAttachmentCount = 1;
      passes.colorAttachments = &color;
      WGPURenderPassEncoder pass = wgpuCommandEncoderBeginRenderPass(encoder, &passes);
      if (pass != NULL) {
        wgpuRenderPassEncoderSetPipeline(pass, im->kind->shrink);
        wgpuRenderPassEncoderSetBindGroup(pass, 0, group, 0, NULL);
        wgpuRenderPassEncoderDraw(pass, 3, 1, 0, 0);
        wgpuRenderPassEncoderEnd(pass);
        wgpuRenderPassEncoderRelease(pass);
        drawn++;
      }
    }
    if (group != NULL) wgpuBindGroupRelease(group);
    wgpuTextureViewRelease(above);
    above = level;
  }
  if (above != NULL) wgpuTextureViewRelease(above);
  wgpuBindGroupLayoutRelease(layout);
  return drawn;
}

/* Makes the smaller levels of every layer written since the last call, and
 * submits them. std/gfx calls it once a frame, after the frame's writes and
 * before its first pass, so any number of writes to a layer makes its levels
 * once. Nothing is stale with no device lent. Answers how many levels it drew,
 * which no pixel shows. */
int32_t nishgfx_images_levels(void) {
  if (!image_stale) return 0;
  WGPUCommandEncoder encoder = wgpuDeviceCreateCommandEncoder(image_device->device, NULL);
  if (encoder == NULL) return 0;
  int32_t drawn = 0;
  image_stale = 0;
  for (int i = 0; i < IMAGES_MAX; i++) {
    NishGfxImage *im = &images[i];
    for (int32_t layer = 0; layer < im->layers; layer++) {
      if (im->stale[layer]) drawn += image_layer_levels(encoder, im, (uint32_t)layer);
      im->stale[layer] = 0;
    }
  }
  WGPUCommandBuffer commands = wgpuCommandEncoderFinish(encoder, NULL);
  if (commands != NULL) {
    wgpuQueueSubmit(image_device->queue, 1, &commands);
    wgpuCommandBufferRelease(commands);
  }
  wgpuCommandEncoderRelease(encoder);
  return drawn;
}

/* The placeholder and the sampler, made if they are not yet. */
static int image_defaults(void) {
  if (image_blank.texture == NULL) {
    static const uint8_t white[4] = {255, 255, 255, 255};
    if (!image_make(&image_blank, 1, 1, 1, image_format(WGPUTextureFormat_RGBA8Unorm), 1)) return 0;
    image_upload(&image_blank, white, 0, 0, 0, 1, 1);
  }
  if (image_sampler == NULL) {
    WGPUSamplerDescriptor desc = WGPU_SAMPLER_DESCRIPTOR_INIT;
    desc.addressModeU = WGPUAddressMode_Repeat;
    desc.addressModeV = WGPUAddressMode_Repeat;
    desc.addressModeW = WGPUAddressMode_Repeat;
    desc.magFilter = WGPUFilterMode_Linear;
    desc.minFilter = WGPUFilterMode_Linear;
    desc.mipmapFilter = WGPUMipmapFilterMode_Linear;
    desc.maxAnisotropy = 8;
    image_sampler = wgpuDeviceCreateSampler(image_device->device, &desc);
  }
  return image_sampler != NULL;
}

int32_t nishgfx_bind_group_images(NishGfxBindGroup *g, uint32_t packed) {
  if (g == NULL || g->device == NULL || g->device != image_device || packed >> (IMAGE_SLOTS * 7) != 0) return -1;
  for (uint32_t s = 0; s < IMAGE_SLOTS; s++) {
    uint32_t id = (packed >> (s * 7)) & 127u;
    if (id > IMAGES_MAX || (id > 0 && images[id - 1].texture == NULL)) return -1;
  }
  if (!image_defaults()) return -1;
  for (uint32_t s = 0; s < IMAGE_SLOTS; s++) {
    uint32_t id = (packed >> (s * 7)) & 127u;
    WGPUTextureView view = id > 0 ? images[id - 1].view : image_blank.view;
    WGPUBindGroupEntry *e = group_entry(g, IMAGE_BINDING + s);
    if (e == NULL) return -1;
    wgpuTextureViewAddRef(view);
    e->textureView = view;
  }
  WGPUBindGroupEntry *e = group_entry(g, IMAGE_BINDING + IMAGE_SLOTS);
  if (e == NULL) return -1;
  wgpuSamplerAddRef(image_sampler);
  e->sampler = image_sampler;
  return 0;
}

/* ---- the meshes -------------------------------------------------------- */

/* nish/gfx/mesh hands its meshes to nishPageGfxMeshNew and the two that fill
 * one, on a lend like the images': outside it they answer 0. A mesh is filled
 * front to back and draws once every element it declared has come. After
 * that a write reaches only the floats of a moving one. */
void *nishgfx_meshes_bind(NishGfxDevice *dev);
void nishgfx_meshes_unbind(void *lend);
int32_t nishgfx_meshes_drawable(int32_t mesh, uint32_t stride);
void nishgfx_meshes_write_instances(const float *data, size_t count, size_t floats);
void nishgfx_pass_draw_mesh(NishGfxPass *p, int32_t mesh, int32_t last, uint32_t first, uint32_t instances);
int32_t nishPageGfxMeshNew(uint32_t floats, uint32_t indices, uint32_t flags);
int32_t nishPageGfxMeshVertices(int32_t mesh, uint32_t to, const float *data, uint32_t at, uint32_t n);
int32_t nishPageGfxMeshIndices(int32_t mesh, uint32_t to, const int32_t *data, uint32_t at, uint32_t n);

/* std/gfx/mesh.ts's GFX_MAX_MESHES, MESH_FLOATS, MESH_INDEX_WORDS,
 * MESH_LARGEST_INDEX and MESH_WINDOW. */
#define MESHES_MAX 1024
#define MESH_FLOATS_MAX 33554432u
#define MESH_WORDS_MAX 16777216u
#define MESH_INDEX_MAX 65535u
#define MESH_WINDOW_MAX 65536u
/* The bytes of a buffer meshes share. A mesh larger than one has a buffer of
 * its own. */
#define MESH_VERTEX_BUFFER 4194304u
#define MESH_INDEX_BUFFER 1048576u
/* std/gfx/mesh.ts's GFX_MAX_INSTANCE_FLOATS: what one frame's draws read. */
#define MESH_INSTANCE_FLOATS_MAX 65536u

/* Where one half of a mesh lies: its reference to the buffer, and the byte it
 * starts at there. */
typedef struct NishGfxMeshPart {
  WGPUBuffer buffer;
  uint32_t offset;
} NishGfxMeshPart;

typedef struct NishGfxMesh {
  NishGfxMeshPart vertex, index;
  uint32_t floats, indices;           /* what it declared */
  uint32_t sent_floats, sent_indices; /* what has come */
  uint32_t largest;                   /* the largest index that has come */
  int32_t moving;                     /* 1 when its floats may be written again */
} NishGfxMesh;

/* The buffer the next small mesh goes into, and how much of it is taken. */
typedef struct NishGfxMeshShelf {
  WGPUBuffer buffer;
  uint32_t used;
  const uint32_t size;
  const WGPUBufferUsage usage;
} NishGfxMeshShelf;

static NishGfxDevice *mesh_device = NULL;
static NishGfxMesh meshes[MESHES_MAX];
static int32_t mesh_count = 0;
static uint32_t mesh_floats = 0, mesh_words = 0;
static NishGfxMeshShelf mesh_vertices = {NULL, 0, MESH_VERTEX_BUFFER, WGPUBufferUsage_Vertex | WGPUBufferUsage_CopyDst};
static NishGfxMeshShelf mesh_indices = {NULL, 0, MESH_INDEX_BUFFER, WGPUBufferUsage_Index | WGPUBufferUsage_CopyDst};
/* The frame's instances. The first write makes the buffer: the runner's own,
 * before the first frame, when the program's setup declared a mesh, and else
 * the first frame's that writes any. A program with no mesh has none. */
static WGPUBuffer mesh_instances = NULL;
/* A window's indices at the GPU's 16 bits. */
static uint16_t mesh_packed[MESH_WINDOW_MAX];

static WGPUBuffer mesh_buffer(WGPUBufferUsage usage, uint32_t size) {
  WGPUBufferDescriptor desc = WGPU_BUFFER_DESCRIPTOR_INIT;
  desc.size = size;
  desc.usage = usage;
  WGPUBuffer buffer = wgpuDeviceCreateBuffer(mesh_device->device, &desc);
  created(mesh_device, NISHGFX_CREATED_BUFFERS, buffer);
  return buffer;
}

/* Finds `size` bytes, a multiple of 4, for one half of a mesh. */
static int mesh_place(NishGfxMeshShelf *shelf, uint32_t size, NishGfxMeshPart *part) {
  if (size > shelf->size) {
    part->buffer = mesh_buffer(shelf->usage, size);
    part->offset = 0;
    return part->buffer != NULL;
  }
  if (shelf->buffer == NULL || size > shelf->size - shelf->used) {
    WGPUBuffer next = mesh_buffer(shelf->usage, shelf->size);
    if (next == NULL) return 0;
    if (shelf->buffer != NULL) wgpuBufferRelease(shelf->buffer);
    shelf->buffer = next;
    shelf->used = 0;
  }
  wgpuBufferAddRef(shelf->buffer);
  part->buffer = shelf->buffer;
  part->offset = shelf->used;
  shelf->used += size;
  return 1;
}

static void mesh_shelf_clear(NishGfxMeshShelf *shelf) {
  if (shelf->buffer != NULL) wgpuBufferRelease(shelf->buffer);
  shelf->buffer = NULL;
  shelf->used = 0;
}

/* The lend is the token its handle class closes, as nishgfx_images_bind's is. */
void *nishgfx_meshes_bind(NishGfxDevice *dev) {
  if (dev == NULL || mesh_device != NULL) return NULL;
  mesh_device = dev;
  return (void *)&mesh_device;
}

void nishgfx_meshes_unbind(void *lend) {
  if (lend != (void *)&mesh_device) return;
  for (int32_t i = 0; i < mesh_count; i++) {
    wgpuBufferRelease(meshes[i].vertex.buffer);
    wgpuBufferRelease(meshes[i].index.buffer);
  }
  memset(meshes, 0, (size_t)mesh_count * sizeof *meshes);
  mesh_shelf_clear(&mesh_vertices);
  mesh_shelf_clear(&mesh_indices);
  if (mesh_instances != NULL) wgpuBufferRelease(mesh_instances);
  mesh_instances = NULL;
  mesh_count = 0;
  mesh_floats = 0;
  mesh_words = 0;
  mesh_device = NULL;
}

int32_t nishPageGfxMeshNew(uint32_t floats, uint32_t indices, uint32_t flags) {
  if (mesh_device == NULL || flags > 1 || mesh_count >= MESHES_MAX || floats == 0 || indices == 0) return 0;
  if (floats > MESH_FLOATS_MAX - mesh_floats) return 0;
  /* Two indices a word; a last odd one takes a whole word. */
  uint32_t words = indices / 2 + indices % 2;
  if (words > MESH_WORDS_MAX - mesh_words) return 0;
  NishGfxMesh *m = &meshes[mesh_count];
  if (!mesh_place(&mesh_vertices, floats * 4, &m->vertex)) return 0;
  if (!mesh_place(&mesh_indices, words * 4, &m->index)) {
    wgpuBufferRelease(m->vertex.buffer);
    memset(m, 0, sizeof *m);
    return 0;
  }
  m->floats = floats;
  m->indices = indices;
  m->moving = flags == 1;
  /* A new buffer is zeroes, so all a moving mesh's floats have come. */
  m->sent_floats = flags == 1 ? floats : 0;
  mesh_floats += floats;
  mesh_words += words;
  return ++mesh_count;
}

/* The mesh `mesh` names, or NULL. With no device lent there are none. */
static NishGfxMesh *mesh_named(int32_t mesh) {
  return mesh >= 0 && mesh < mesh_count ? &meshes[mesh] : NULL;
}

/* The mesh a window of `n` elements at `data` goes to, or NULL. */
static NishGfxMesh *mesh_written(int32_t mesh, const void *data, uint32_t n) {
  return data == NULL || n == 0 || n > MESH_WINDOW_MAX ? NULL : mesh_named(mesh);
}

int32_t nishPageGfxMeshVertices(int32_t mesh, uint32_t to, const float *data, uint32_t at, uint32_t n) {
  NishGfxMesh *m = mesh_written(mesh, data, n);
  if (m == NULL) return 0;
  if (m->moving ? to > m->floats : to != m->sent_floats) return 0;
  if (n > m->floats - to) return 0;
  wgpuQueueWriteBuffer(mesh_device->queue, m->vertex.buffer, (uint64_t)m->vertex.offset + (uint64_t)to * 4, data + at,
                       (size_t)n * 4);
  if (!m->moving) m->sent_floats += n;
  return 1;
}

/* A write to a buffer is a multiple of 4 bytes, so only a mesh's last window
 * may be odd: a 0 follows it. */
int32_t nishPageGfxMeshIndices(int32_t mesh, uint32_t to, const int32_t *data, uint32_t at, uint32_t n) {
  NishGfxMesh *m = mesh_written(mesh, data, n);
  if (m == NULL) return 0;
  if (to != m->sent_indices || n > m->indices - to) return 0;
  if (n % 2 != 0 && n != m->indices - to) return 0;
  uint32_t largest = m->largest;
  for (uint32_t i = 0; i < n; i++) {
    uint32_t index = (uint32_t)data[at + i];
    if (index > MESH_INDEX_MAX) return 0;
    if (index > largest) largest = index;
    mesh_packed[i] = (uint16_t)index;
  }
  if (n % 2 != 0) mesh_packed[n] = 0; /* n is at most MESH_WINDOW_MAX - 1 */
  wgpuQueueWriteBuffer(mesh_device->queue, m->index.buffer, (uint64_t)m->index.offset + (uint64_t)to * 2, mesh_packed,
                       (size_t)(n + n % 2) * 2);
  m->largest = largest;
  m->sent_indices += n;
  return 1;
}

/* 1 when all of `mesh` has come and its largest index lies inside its
 * vertices at `stride` bytes each. */
int32_t nishgfx_meshes_drawable(int32_t mesh, uint32_t stride) {
  const NishGfxMesh *m = mesh_named(mesh);
  if (m == NULL || stride == 0 || m->sent_floats != m->floats || m->sent_indices != m->indices) return 0;
  return ((uint64_t)m->largest + 1) * stride <= (uint64_t)m->floats * 4;
}

void nishgfx_meshes_write_instances(const float *data, size_t count, size_t floats) {
  if (mesh_device == NULL || data == NULL || floats == 0 || floats > count || floats > MESH_INSTANCE_FLOATS_MAX) return;
  if (mesh_instances == NULL)
    mesh_instances = mesh_buffer(WGPUBufferUsage_Vertex | WGPUBufferUsage_CopyDst, MESH_INSTANCE_FLOATS_MAX * 4);
  if (mesh_instances != NULL) wgpuQueueWriteBuffer(mesh_device->queue, mesh_instances, 0, data, floats * 4);
}

/* Draws a mesh nishgfx_meshes_drawable answered 1 for, with the instances
 * written last. `last` is the mesh the pass drew before it, or -1, and
 * whatever that one set stays set. */
void nishgfx_pass_draw_mesh(NishGfxPass *p, int32_t mesh, int32_t last, uint32_t first, uint32_t instances) {
  const NishGfxMesh *m = mesh_named(mesh);
  if (p == NULL || m == NULL) return;
  const NishGfxMesh *was = mesh_named(last);
  /* A shader that reads no instance floats writes none, and has no slot 1. */
  if (was == NULL && mesh_instances != NULL)
    wgpuRenderPassEncoderSetVertexBuffer(p->pass, 1, mesh_instances, 0, WGPU_WHOLE_SIZE);
  if (m != was)
    wgpuRenderPassEncoderSetVertexBuffer(p->pass, 0, m->vertex.buffer, m->vertex.offset, (uint64_t)m->floats * 4);
  if (was == NULL || was->index.buffer != m->index.buffer)
    wgpuRenderPassEncoderSetIndexBuffer(p->pass, m->index.buffer, WGPUIndexFormat_Uint16, 0, WGPU_WHOLE_SIZE);
  wgpuRenderPassEncoderDrawIndexed(p->pass, m->indices, instances, m->index.offset / 2, 0, first);
}

/* Rumbles the gamepad in `slot` of the window polled last for `ms`
 * milliseconds, its low and high frequency motors at 0 to 65535; 0 for both,
 * or 0 ms, stops it. Answers -1 for a slot outside 0 to NISHGFX_PADS - 1 or a
 * value out of range, 0 when no window has polled, no pad is open there or it
 * has no motors, and 1 when SDL took the rumble. */
int32_t nishgfx_pad_rumble(int32_t slot, int32_t low, int32_t high, int32_t ms) {
  if (slot < 0 || slot >= NISHGFX_PADS) return -1;
  if (low < 0 || low > 65535 || high < 0 || high > 65535 || ms < 0) return -1;
  NishGfxWindow *w = rumble_window;
  if (w == NULL || w->pads[slot] == NULL) return 0;
  return SDL_RumbleGamepad(w->pads[slot], (Uint16)low, (Uint16)high, (Uint32)ms) ? 1 : 0;
}

/* Hides the pointer of the window polled last and holds it there, so a mouse
 * event gives only its motion, or gives it back for `on` 0. Answers 1 when SDL
 * did it, and 0 when it refused or no window has polled. */
int32_t nishgfx_relative_mouse(int32_t on) {
  NishGfxWindow *w = rumble_window;
  if (w == NULL) return 0;
  return SDL_SetWindowRelativeMouseMode(w->window, on != 0) ? 1 : 0;
}

/* WP101 S3: game audio. std/gfx/audio.ts keeps the sounds and voices, and
 * std/gfx.ts hands them here after each window (or offscreen) turn. A sound
 * is a pointer into GFX_SOUND_POOL, module storage that lives as long as the
 * program, so nothing is copied or allocated here. The device opens on the
 * first sound, with one stream per voice bound to it, so SDL mixes them. With
 * no device (SDL_INIT_AUDIO or the open fails) every play is counted and
 * silent, and a voice is busy for its sound's length either way, timed by
 * SDL_GetTicks, so the voice table frees the same with or without one.
 *
 * WP111 S10: a play's rate is its stream's input rate, so SDL's resampler
 * does the pitch, and its low-pass runs here as the samples are queued. The
 * limit on the voices' sum runs in SDL's postmix callback, on SDL's audio
 * thread: it touches the samples it is given and audio_top, nothing else. */
#define AUDIO_SOUNDS 64
#define AUDIO_VOICES 24
#define AUDIO_RATE_MIN 8000
#define AUDIO_RATE_MAX 96000
#define AUDIO_CHUNK 1024
/* The cutoff in Hz that means no filter. */
#define AUDIO_OPEN 20000.0
/* Where the limit starts to bend, and the highest sum it takes. */
#define AUDIO_KNEE 0.8f
#define AUDIO_ROOM 0.2f
#define AUDIO_SUM 4.0f

typedef struct {
  const float *samples;
  int32_t length;
  int32_t rate;
} AudioSound;

static AudioSound audio_sounds[AUDIO_SOUNDS];
static bool audio_tried = false;
static SDL_AudioDeviceID audio_device = 0;
static SDL_AudioStream *audio_streams[AUDIO_VOICES];
static Uint64 audio_ends[AUDIO_VOICES];
/* A float as an atomic word holds it. */
typedef union {
  float value;
  Uint32 bits;
} AudioBits;
/* The AudioBits of the highest |sample| the limit wrote. */
static SDL_AtomicU32 audio_top;

int32_t nishgfx_audio_sound(int32_t id, const float *pool, uint64_t n, int32_t start, int32_t length, int32_t rate);
int32_t nishgfx_audio_play(int32_t voice, int32_t sound, double volume, double pan, double rate, double cutoff,
                           int32_t muted);
void nishgfx_audio_stop(int32_t voice);
void nishgfx_audio_gain(double gain);
int32_t nishgfx_audio_busy(int32_t voice);
double nishgfx_audio_peak(void);
int32_t nishgfx_stream_open(double gain);
int32_t nishgfx_stream_push(const float *samples, uint64_t n, int32_t frames);
int32_t nishgfx_stream_queued(void);
void nishgfx_stream_close(void);

/* The limit on the voices' sum, as page-gfx-audio.mjs's curveOf: each sample
 * is left alone up to 0.8, then bent towards 1, which it never reaches. SDL's
 * own mix cuts each sum off at 1, so the voices are queued at 1/AUDIO_SUM of
 * their level and brought back up here. The device's gain is already in. */
static void SDLCALL audio_limit(void *user, const SDL_AudioSpec *spec, float *samples, int bytes) {
  (void)user;
  (void)spec;
  float top = 0.0f;
  for (int i = 0; i < bytes / (int)sizeof(float); i++) {
    float size = SDL_fabsf(samples[i]) * AUDIO_SUM;
    if (size > AUDIO_KNEE) {
      float over = (size < AUDIO_SUM ? size : AUDIO_SUM) - AUDIO_KNEE;
      size = AUDIO_KNEE + AUDIO_ROOM * over / (over + AUDIO_ROOM);
    }
    samples[i] = samples[i] < 0.0f ? -size : size;
    if (size > top) top = size;
  }
  AudioBits was = {.bits = SDL_GetAtomicU32(&audio_top)}, now = {.value = top};
  if (now.value > was.value) SDL_SetAtomicU32(&audio_top, now.bits);
}

/* Opens the default playback device and binds a stream a voice to it, once;
 * on any failure it leaves no device, and every play after is silent. */
static void audio_open(void) {
  if (audio_tried) return;
  audio_tried = true;
  if (!SDL_InitSubSystem(SDL_INIT_AUDIO)) return;
  SDL_AudioDeviceID dev = SDL_OpenAudioDevice(SDL_AUDIO_DEVICE_DEFAULT_PLAYBACK, NULL);
  if (dev == 0) {
    SDL_QuitSubSystem(SDL_INIT_AUDIO);
    return;
  }
  /* A mix with no limit could clip, so a device that takes none is not used. */
  if (!SDL_SetAudioPostmixCallback(dev, audio_limit, NULL)) {
    SDL_CloseAudioDevice(dev);
    SDL_QuitSubSystem(SDL_INIT_AUDIO);
    return;
  }
  const SDL_AudioSpec spec = {SDL_AUDIO_F32, 2, 48000};
  for (int v = 0; v < AUDIO_VOICES; v++) {
    audio_streams[v] = SDL_CreateAudioStream(&spec, NULL);
    if (audio_streams[v] == NULL || !SDL_BindAudioStream(dev, audio_streams[v])) {
      for (int u = 0; u <= v; u++) {
        SDL_DestroyAudioStream(audio_streams[u]);
        audio_streams[u] = NULL;
      }
      SDL_CloseAudioDevice(dev);
      SDL_QuitSubSystem(SDL_INIT_AUDIO);
      return;
    }
  }
  audio_device = dev;
}

/* Takes sound `id`: `length` samples of `pool` (`n` long) from `start`, at
 * `rate` Hz. Answers 0, or -1 for an id, range or rate out of bounds. */
int32_t nishgfx_audio_sound(int32_t id, const float *pool, uint64_t n, int32_t start, int32_t length, int32_t rate) {
  if (id < 0 || id >= AUDIO_SOUNDS || pool == NULL) return -1;
  if (start < 0 || length < 1 || (uint64_t)start + (uint64_t)length > n) return -1;
  if (rate < AUDIO_RATE_MIN || rate > AUDIO_RATE_MAX) return -1;
  audio_sounds[id] = (AudioSound){pool + start, length, rate};
  audio_open();
  return 0;
}

/* Plays sound `sound` on `voice` from its start, replacing what the voice
 * played: `volume` 0 to 1, `pan` -1 (left) to 1 (right), `rate` 0.25 to 4
 * times its speed and a low-pass at `cutoff` 20 to 20,000 Hz, where 20,000 is
 * none; each clamped, a NaN as 0, 0, 1 and 20,000. Answers 1 when the samples
 * went to the device, 0 when the play was only counted: muted, no device, or a
 * voice or sound out of range or never taken. */
int32_t nishgfx_audio_play(int32_t voice, int32_t sound, double volume, double pan, double rate, double cutoff,
                           int32_t muted) {
  if (voice < 0 || voice >= AUDIO_VOICES) return 0;
  if (sound < 0 || sound >= AUDIO_SOUNDS || audio_sounds[sound].samples == NULL) {
    audio_ends[voice] = 0;
    return 0;
  }
  const AudioSound *s = &audio_sounds[sound];
  double speed = rate != rate ? 1.0 : rate > 0.25 ? (rate < 4.0 ? rate : 4.0) : 0.25;
  double hz = (double)s->rate * speed;
  audio_ends[voice] = SDL_GetTicks() + (Uint64)((double)s->length * 1000.0 / hz) + 1u;
  SDL_AudioStream *stream = audio_streams[voice];
  if (muted != 0 || audio_device == 0 || stream == NULL) return 0;
  float vol = volume > 0.0 ? (volume < 1.0 ? (float)volume : 1.0f) : 0.0f;
  float p = pan != pan ? 0.0f : pan > -1.0 ? (pan < 1.0 ? (float)pan : 1.0f) : -1.0f;
  float left = vol / AUDIO_SUM * (p > 0.0f ? 1.0f - p : 1.0f);
  float right = vol / AUDIO_SUM * (p < 0.0f ? 1.0f + p : 1.0f);
  const SDL_AudioSpec spec = {SDL_AUDIO_F32, 2, (int)(hz + 0.5)};
  if (!SDL_ClearAudioStream(stream) || !SDL_SetAudioStreamFormat(stream, &spec, NULL)) return 0;
  /* A second-order Butterworth low-pass, whose coefficients are for the rate
   * the samples come out at. Half that rate is the highest tone they hold. */
  bool filtered = cutoff < AUDIO_OPEN && cutoff < hz * 0.5;
  double b = 0.0, a1 = 0.0, a2 = 0.0, z1 = 0.0, z2 = 0.0;
  if (filtered) {
    double w = 2.0 * SDL_PI_D * (cutoff > 20.0 ? cutoff : 20.0) / hz;
    double alpha = SDL_sin(w) * 0.70710678118654752;
    double cosine = SDL_cos(w);
    b = (1.0 - cosine) * 0.5 / (1.0 + alpha);
    a1 = -2.0 * cosine / (1.0 + alpha);
    a2 = (1.0 - alpha) / (1.0 + alpha);
  }
  float chunk[2 * AUDIO_CHUNK];
  for (int32_t at = 0; at < s->length; at += AUDIO_CHUNK) {
    int32_t frames = s->length - at < AUDIO_CHUNK ? s->length - at : AUDIO_CHUNK;
    for (int32_t i = 0; i < frames; i++) {
      float sample = s->samples[at + i];
      if (filtered) {
        double in = b * (double)sample;
        double out = in + z1;
        z1 = 2.0 * in - a1 * out + z2;
        z2 = in - a2 * out;
        sample = (float)out;
      }
      chunk[2 * i] = sample * left;
      chunk[2 * i + 1] = sample * right;
    }
    if (!SDL_PutAudioStreamData(stream, chunk, frames * 2 * (int)sizeof(float))) {
      SDL_ClearAudioStream(stream);
      return 0;
    }
  }
  return 1;
}

/* Stops `voice`: drops what it has queued and frees it now. */
void nishgfx_audio_stop(int32_t voice) {
  if (voice < 0 || voice >= AUDIO_VOICES) return;
  audio_ends[voice] = 0;
  if (audio_streams[voice] != NULL) SDL_ClearAudioStream(audio_streams[voice]);
}

/* Sets the device's gain, 0 (mute) to 1, clamped, a NaN as 0: what is playing
 * goes on at it. SDL applies it before the limit. A device opens at 1, so the
 * runner calls this each turn, after the sounds and before the plays. */
void nishgfx_audio_gain(double gain) {
  if (audio_device == 0) return;
  SDL_SetAudioDeviceGain(audio_device, gain > 0.0 ? (gain < 1.0 ? (float)gain : 1.0f) : 0.0f);
}

/* 1 while `voice`'s last play has time left to sound, else 0. */
int32_t nishgfx_audio_busy(int32_t voice) {
  if (voice < 0 || voice >= AUDIO_VOICES) return 0;
  return audio_ends[voice] > SDL_GetTicks() ? 1 : 0;
}

/* The highest |sample| the limit has written since the program started, 0
 * before any: what a check reads for a clip. */
double nishgfx_audio_peak(void) {
  AudioBits top = {.bits = SDL_GetAtomicU32(&audio_top)};
  return (double)top.value;
}

/* WP112 S2: the live stereo stream of std/gfx/stream.ts, one more
 * SDL_AudioStream on the voices' device, so the same gain and limit reach it.
 * With no device it drains by the clock, as a voice does, so a game makes the
 * same blocks with or without one. */
#define STREAM_RATE 48000
static bool stream_tried = false;
static SDL_AudioStream *stream_out = NULL;
/* When a stream with no device runs dry, on SDL_GetTicksNS's clock. */
static Uint64 stream_due = 0;

/* Opens the stream, and the device when no sound has, once until a close.
 * `gain` is the device's, as nishgfx_audio_gain takes it, and is set by every
 * call: the runner sets it after a turn, and a block pushed in the turn that
 * mutes may play before that. Answers 1 when blocks will reach the device,
 * else 0. */
int32_t nishgfx_stream_open(double gain) {
  audio_open();
  nishgfx_audio_gain(gain);
  if (stream_tried) return stream_out != NULL ? 1 : 0;
  stream_tried = true;
  if (audio_device == 0) return 0;
  const SDL_AudioSpec spec = {SDL_AUDIO_F32, 2, STREAM_RATE};
  SDL_AudioStream *made = SDL_CreateAudioStream(&spec, NULL);
  if (made == NULL) return 0;
  /* The limit multiplies by AUDIO_SUM: at any other gain the level is wrong. */
  if (!SDL_SetAudioStreamGain(made, 1.0f / AUDIO_SUM) || !SDL_BindAudioStream(audio_device, made)) {
    SDL_DestroyAudioStream(made);
    return 0;
  }
  stream_out = made;
  return 1;
}

/* Queues `frames` stereo frames, left then right, of `samples` (`n` floats),
 * each sample held to -AUDIO_SUM to AUDIO_SUM, the sums the limit bends, and a
 * NaN as 0. Answers `frames`, or 0 with nothing queued for fewer than one
 * frame, more than `samples` holds, or a queue SDL cannot grow, which also
 * drops what was queued. */
int32_t nishgfx_stream_push(const float *samples, uint64_t n, int32_t frames) {
  if (samples == NULL || frames < 1 || (uint64_t)frames > n / 2u) return 0;
  if (stream_out == NULL) {
    Uint64 now = SDL_GetTicksNS();
    if (stream_due < now) stream_due = now;
    stream_due += (Uint64)frames * SDL_NS_PER_SECOND / STREAM_RATE;
    return frames;
  }
  float chunk[2 * AUDIO_CHUNK];
  for (int32_t at = 0; at < frames; at += AUDIO_CHUNK) {
    int32_t count = 2 * (frames - at < AUDIO_CHUNK ? frames - at : AUDIO_CHUNK);
    const float *from = samples + 2 * (size_t)at;
    for (int32_t i = 0; i < count; i++) {
      float v = from[i];
      chunk[i] = v != v ? 0.0f : v > -AUDIO_SUM ? (v < AUDIO_SUM ? v : AUDIO_SUM) : -AUDIO_SUM;
    }
    if (!SDL_PutAudioStreamData(stream_out, chunk, count * (int)sizeof(float))) {
      SDL_ClearAudioStream(stream_out);
      return 0;
    }
  }
  return frames;
}

/* The frames pushed and not yet taken by the device, 0 when it has run dry.
 * At a device rate other than STREAM_RATE the resampler holds the last few
 * frames back until more come, so dry is having nothing to give, not an empty
 * queue. */
int32_t nishgfx_stream_queued(void) {
  if (stream_out == NULL) {
    Uint64 now = SDL_GetTicksNS();
    return stream_due > now ? (int32_t)((stream_due - now) * STREAM_RATE / SDL_NS_PER_SECOND) : 0;
  }
  if (SDL_GetAudioStreamAvailable(stream_out) <= 0) return 0;
  int bytes = SDL_GetAudioStreamQueued(stream_out);
  return bytes > 0 ? bytes / (int)(2 * sizeof(float)) : 0;
}

/* Drops what is queued and closes the stream; the device stays open for the
 * voices, and the next open starts afresh. */
void nishgfx_stream_close(void) {
  SDL_DestroyAudioStream(stream_out);
  stream_out = NULL;
  stream_due = 0;
  stream_tried = false;
}
