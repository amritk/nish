/**
 * `nish/gfx` — the game loop: a game is three hooks and its settings, and
 * `runApp` runs them in a window until it closes.
 *
 *     import { App, runApp } from "nish/gfx"
 *
 *     export const step = (): void => {}             // one fixed step
 *     export const update = (dt: f64): void => {}    // once a frame, dt in seconds
 *     export const draw = (alpha: f64): void => {}   // once a frame
 *
 *     export const start = (): i32 => {
 *       const app = new App(draw)
 *       app.step = step
 *       app.update = update
 *       return runApp(app)
 *     }
 *     export const main = (): number => start()
 *
 * The same source builds for the browser: there `nish/gfx` is
 * `std/gfx.wasm32.ts`, whose `runApp` stores the settings for
 * `nish/page/gfx`, which calls `start` and then the hooks by their export
 * names (a wasm32 module's loader does not export `main`). Natively the
 * hooks are function references the loop here calls.
 *
 * **A frame.** `step` runs at `stepsPerSecond`, at most `maxStepsPerFrame`
 * times a frame, a frame longer than a quarter second counting as a quarter
 * second (`nish/gfx/clock`); then `update(dt)` once and `draw(alpha)` once.
 * `draw` fills a `SpriteBatch` (`nish/gfx/sprite`) or paints the framebuffer
 * (`nish/gfx/framebuffer`), and the loop draws what it left: the framebuffer
 * stretched over the window with nearest sampling, then the sprites, one
 * instanced draw a run of one texture, from an instance buffer of
 * `framesInFlight` parts so a frame never writes the part the GPU may still
 * read. Input is
 * `gfxReadInput()` (`nish/gfx/input`).
 *
 * **The run mode.** `GFX_RUN_CONTINUOUS`, the default, draws every display
 * refresh. `GFX_RUN_WAIT_EVENTS` sleeps in `SDL_WaitEventTimeout` until an
 * input event, a resize or `requestRedraw()` asks for a frame, and draws one
 * frame for any number of asks; the first frame after a sleep starts the
 * clock afresh.
 *
 * Natively it needs SDL3 and wgpu-native at link time
 * (`NISH_GFX_PREFIX`, `runtime/gfx/README.md`).
 */

import { monotonicNanos } from "nish:process"
import {
  GPU_ERROR_DEVICE_LOST,
  GPU_ERROR_USAGE,
  GPU_FORMAT_RGBA8,
  GpuContext,
  GpuError,
  openGpu,
  openOffscreenGpu,
} from "nish/gpu/context"
import { GPU_BUFFER_UNIFORM, GPU_BUFFER_VERTEX, Buffer, createBuffer } from "nish/gpu/buffer"
import {
  GPU_BLEND_ALPHA,
  GPU_BLEND_NONE,
  GPU_STEP_INSTANCE,
  GPU_VERTEX_F32X4,
  RenderPipeline,
  RenderPipelineBuilder,
  ShaderModule,
  createRenderPipeline,
  createShaderModule,
} from "nish/gpu/pipeline"
import {
  GPU_FILTER_LINEAR,
  BindGroup,
  Texture,
  createBindGroup,
  createSampler,
  createTexture,
} from "nish/gpu/texture"
import { RenderTarget, createRenderTarget } from "nish/gpu/frame"
import {
  NishGfxBindGroup,
  NishGfxEncoder,
  NishGfxOffscreen,
  NishGfxPipeline,
  NishGfxPipelineDesc,
  NishGfxView,
  NISHGFX_ERROR_DEVICE_LOST,
  NISHGFX_ERROR_NONE,
  NISHGFX_EVENT_DISPLAY_CHANGED,
  nishgfx_bind_group_buffer,
  nishgfx_bind_group_new,
  nishgfx_bind_group_offscreen,
  nishgfx_bind_group_release,
  nishgfx_bind_group_texture,
  nishgfx_device_lost,
  nishgfx_display_refresh_millihz,
  nishgfx_encoder_create,
  nishgfx_encoder_finish,
  nishgfx_error_next,
  nishgfx_event_read,
  nishgfx_events_poll,
  nishgfx_events_wait,
  nishgfx_offscreen_create_format,
  nishgfx_offscreen_release,
  nishgfx_offscreen_view,
  nishgfx_pass_begin,
  nishgfx_pass_draw,
  nishgfx_pass_end,
  nishgfx_pass_set_bind_group,
  nishgfx_pass_set_pipeline,
  nishgfx_pass_set_vertex_buffer,
  nishgfx_pipeline_create,
  nishgfx_pipeline_desc_attribute,
  nishgfx_pipeline_desc_blend,
  nishgfx_pipeline_desc_new,
  nishgfx_pipeline_desc_step,
  nishgfx_pipeline_release,
  nishgfx_queue_write_f32,
  nishgfx_queue_write_u32,
  nishgfx_surface_acquire,
  nishgfx_surface_present,
  nishgfx_surface_present_mode,
  nishgfx_adapter_name,
  nishgfx_texture_write,
  nishgfx_window_set_fullscreen,
} from "nish/gpu/sys"
import { GFX_SCALE_FALLBACK_HZ, ScaleController, gfxScaleRefreshHz } from "nish/gfx/scale"
import {
  FrameScheduler,
  GFX_APP,
  GFX_APP_FRAMES_IN_FLIGHT,
  GFX_APP_FULLSCREEN,
  GFX_APP_HEIGHT,
  GFX_APP_MAX_STEPS,
  GFX_APP_MODE,
  GFX_APP_STARTED,
  GFX_APP_STEPS_PER_SECOND,
  GFX_APP_WIDTH,
  GFX_MAX_STEPS_PER_FRAME,
  GFX_RUN_CONTINUOUS,
  GFX_RUN_WAIT_EVENTS,
  gfxTakeRedraw,
} from "nish/gfx/clock"
import {
  GFX_FRAME,
  GFX_INSTANCES,
  GFX_INSTANCE_FLOATS,
  GFX_MAX_SPRITES,
  GFX_MAX_TEXTURES,
  GFX_RUNS,
  gfxBeginFrame,
} from "nish/gfx/sprite"
import { GFX_MAX_TEXELS, GFX_TEXELS, GFX_TEXTURES } from "nish/gfx/texture"
import { GFX_FRAMEBUFFER, GFX_FRAMEBUFFER_MAX_HEIGHT, GFX_FRAMEBUFFER_MAX_WIDTH } from "nish/gfx/framebuffer"
import {
  GFX_WINDOW_EVENT_WORDS,
  GFX_WINDOW_QUIT,
  GFX_WINDOW_RESIZED,
  gfxPushWindowEvent,
} from "nish/gfx/input"

/** A hook that takes nothing: `step`. */
export type GfxHook = () => void

/** A hook that takes a frame's time or position: `update(dt)` and `draw(alpha)`. */
export type GfxFrameHook = (t: f64) => void

/** The most frames the GPU may have in flight. */
export const GFX_MAX_FRAMES_IN_FLIGHT: i32 = 3

/** What `runApp` answers when no GPU adapter answers: the exit status a test reads as a skip. */
export const GFX_EXIT_NO_ADAPTER: i32 = 77

/** `App.presentMode` for a window that waits for each refresh, queueing frames: WebGPU's Fifo. */
export const GFX_PRESENT_FIFO: i32 = 1

/** `App.presentMode` for a window that presents at once and may tear: WebGPU's Immediate. */
export const GFX_PRESENT_IMMEDIATE: i32 = 3

/** `App.presentMode` for a window that shows the newest frame at each refresh, dropping older ones: WebGPU's Mailbox. */
export const GFX_PRESENT_MAILBOX: i32 = 4

// The last frame's CPU time in milliseconds: frameCpuMs answers it.
const GFX_CPU = new Float64Array(1)

/**
 * The last frame's CPU time in milliseconds, measured on the loop's thread:
 * from the turn's start through `update`, `draw` and the upload of the
 * frame's sprites, up to recording its commands. It is the time dynamic
 * resolution reads. The GPU's time is not in it, nor the wait for the
 * window's next image. Read in a hook, it is the frame before this one's.
 *
 * @returns the milliseconds, 0 before the first frame
 */
export const frameCpuMs = (): f64 => GFX_CPU[0]

// The time between the last two frames' starts in milliseconds: frameTimeMs
// answers it.
const GFX_FRAME_TIME = new Float64Array(1)

/**
 * The time from the start of the frame before this one to the start of this
 * one, in milliseconds, as the loop's own clock read it: monotonic natively,
 * the page's animation-frame time in the browser. Unlike `update`'s `dt` it
 * is not clamped to `GFX_LONGEST_FRAME_MS`, so a stall shows at its length.
 * Under `GFX_RUN_WAIT_EVENTS` it includes the wait for the event that woke
 * the loop. Read in a hook, it is this frame's.
 *
 * @returns the milliseconds, 0 on the first frame
 */
export const frameTimeMs = (): f64 => GFX_FRAME_TIME[0]

// Non-zero once a hook called stopApp: the loop ends after the turn it is in.
const GFX_STOP = new Float64Array(1)

/**
 * Ends the running loop after the frame being drawn: that frame is recorded
 * and presented, then `runApp` returns 0, as it does when the window closes.
 * A hook calls it, for a game's own quit key or a timed benchmark.
 */
export const stopApp = (): void => {
  GFX_STOP[0] = 1.0
}

// What the loop last set as its App's scale, presentMode and refreshHz, at
// the statements that set them, so a hook that holds no App reads the same.
const GFX_STATUS = new Float64Array(3)
const GFX_STATUS_SCALE: i32 = 0
const GFX_STATUS_PRESENT: i32 = 1
const GFX_STATUS_REFRESH: i32 = 2
// The bytes of the adapter's name the shim may fill, its NUL included.
const GFX_ADAPTER_BYTES: i32 = 256
// The adapter's name, which adapterName copies out, and its length.
const GFX_ADAPTER = new Int32Array(256)
const GFX_ADAPTER_LENGTH = new Int32Array(1)

/**
 * The scale the last frame was drawn at, as `App.scale` holds it: 1 without
 * dynamic resolution and before the first frame.
 *
 * @returns the scale, from `App.minScale` to `App.maxScale`
 */
export const frameScale = (): f64 => (GFX_STATUS[GFX_STATUS_SCALE] > 0.0 ? GFX_STATUS[GFX_STATUS_SCALE] : 1.0)

/**
 * How the running window presents, as `App.presentMode` holds it.
 *
 * @returns a `GFX_PRESENT_*` mode, or 0 offscreen and before `runApp` opens the window
 */
export const framePresentMode = (): i32 => toI32(GFX_STATUS[GFX_STATUS_PRESENT])

/**
 * The refresh rate of the window's display, as `App.refreshHz` holds it.
 *
 * @returns the rate in hertz, or 0 offscreen and where the display reports none
 */
export const frameRefreshHz = (): f64 => GFX_STATUS[GFX_STATUS_REFRESH]

/**
 * Copies the name of the GPU adapter `runApp` opened, the bytes of
 * `App.adapter`, into `out`. A name longer than `out` is cut to its length.
 *
 * @param out the bytes the name is copied into, from index 0
 * @returns the bytes copied: 0 before `runApp` opens the GPU
 */
export const adapterName = (out: u8[]): i32 => {
  const length: i32 = GFX_ADAPTER_LENGTH[0]
  let n: i32 = 0
  for (
    let i: i32 = 0;
    i < GFX_ADAPTER_BYTES && i < toI32(GFX_ADAPTER.length) && i < toI32(out.length) && i < length;
    i++
  ) {
    out[i] = toU8(GFX_ADAPTER[i])
    n = i + 1
  }
  return n
}

// The side of the atlas texture every added texture is packed into, row
// after row: GFX_MAX_TEXELS is its area.
const GFX_ATLAS_SIDE: i32 = 1024
// The table entry, past the textures', that describes the framebuffer, and
// the texture its instance record names.
const GFX_FRAMEBUFFER_ENTRY: i32 = 256
// The uniform table: 257 entries of four u32, padded to 258.
const GFX_TABLE_WORDS: i32 = 1032
// The bytes of one instance record: GFX_INSTANCE_FLOATS floats.
const GFX_INSTANCE_BYTES: i32 = 64
// One frame's part of the instance ring: a record a sprite, then the
// framebuffer's, (GFX_MAX_SPRITES + 1) * GFX_INSTANCE_BYTES.
const GFX_PART_BYTES: i32 = 1048640
// The camera uniform's floats: x, y, zoom and rotation, then the view's
// width and height, padded to two vec4s.
const GFX_CAMERA_FLOATS: i32 = 8
// The records a frame writes to the ring at a time, from one array the loop
// makes once: `GFX_MAX_SPRITES` is a multiple of it, so the last chunk ends
// before the part's framebuffer record.
const GFX_CHUNK_RECORDS: i32 = 256
// A chunk's floats: `GFX_CHUNK_RECORDS` times `GFX_INSTANCE_FLOATS`.
const GFX_CHUNK_FLOATS: i32 = 4096
// Where the ring's last part starts, in bytes.
const GFX_RING_LAST_PART: i32 = 2097280
// The chunks a part holds: `GFX_MAX_SPRITES` over `GFX_CHUNK_RECORDS`.
const GFX_CHUNKS: i32 = 64
// A sprite's quad: two triangles, six vertices, generated in the shader from
// the vertex index. Typed constants, so `drawFrom` takes them as i32 under
// `--number-mode f64` too.
const GFX_QUAD_VERTICES: i32 = 6
const GFX_ONE_INSTANCE: i32 = 1
const GFX_NO_VERTEX: i32 = 0
// The first of GFX_FRAME's camera slots, which `SpriteBatch.end` writes.
const GFX_FRAME_CAMERA: i32 = 8
// The atlas's RGBA bytes, GFX_MAX_TEXELS * 4.
const GFX_ATLAS_BYTES: i32 = 4194304
// The framebuffer texture's pixels, GFX_FRAMEBUFFER_MAX_WIDTH * GFX_FRAMEBUFFER_MAX_HEIGHT.
const GFX_FRAMEBUFFER_PIXELS: i32 = 518400
// The framebuffer texture's RGBA bytes, GFX_FRAMEBUFFER_PIXELS * 4.
const GFX_FRAMEBUFFER_BYTES: i32 = 2073600
// The widest and tallest window whose pixels an offscreen run reads back.
const GFX_MAX_WINDOW_SIDE: i32 = 16384
// Where a counter the loop keeps stops: it saturates rather than wraps.
const GFX_MAX_COUNT: i32 = 2147483647
// The words of the record of which texture versions the atlas holds: the
// texture count, then each id's version, GFX_MAX_TEXTURES + 1.
const GFX_SEEN_WORDS: i32 = 257
const GFX_SEEN = new Int32Array(257)

// One shader draws everything, a quad an instance: the corners come from
// the vertex index, and the instance record places, turns, sizes and tints
// them and names the texture. A run's draw needs no bind group of its own:
// the table entry gives the texture's first texel in the atlas and its
// size, and the fragment loads its texel by nearest sampling. Entry 0, the
// white texture, has no size and samples white. A record naming texture 256
// is the framebuffer, a quad over the whole window. The camera uniform moves
// every sprite from the world to clip space, and its last two floats, the
// dynamic-resolution scale of each side, squeeze the frame into the scene
// target's top-left corner: 1 and 1, the frame is the whole target.
const GFX_WGSL: string = `
struct Table { e: array<vec4<u32>, 258> }
@group(0) @binding(0) var<uniform> table: Table;
@group(0) @binding(1) var atlas: texture_2d<f32>;
@group(0) @binding(2) var frame: texture_2d<f32>;
struct Camera { a: vec4<f32>, b: vec4<f32> }
@group(0) @binding(3) var<uniform> camera: Camera;

struct V {
  @builtin(position) p: vec4<f32>,
  @location(0) uv: vec2<f32>,
  @location(1) color: vec4<f32>,
  @location(2) @interpolate(flat) entry: vec4<u32>,
  @location(3) @interpolate(flat) which: u32,
}

@vertex
fn vs(@builtin(vertex_index) vi: u32, @location(0) place: vec4<f32>, @location(1) rect: vec4<f32>,
      @location(2) tex: vec4<f32>, @location(3) tint: vec4<f32>) -> V {
  var o: V;
  var c = array<vec2<f32>, 6>(vec2<f32>(0.0, 0.0), vec2<f32>(1.0, 0.0), vec2<f32>(0.0, 1.0),
                              vec2<f32>(1.0, 0.0), vec2<f32>(1.0, 1.0), vec2<f32>(0.0, 1.0));
  let q = c[vi % 6u];
  let t = u32(clamp(place.w, 0.0, 256.0));
  if (t == 256u) {
    o.p = vec4<f32>(q.x * 2.0 - 1.0, 1.0 - q.y * 2.0, 0.0, 1.0);
    o.uv = q;
    o.color = vec4<f32>(1.0, 1.0, 1.0, 1.0);
    o.entry = table.e[256];
    o.which = 1u;
  } else {
    let lx = rect.x + q.x * rect.z;
    let ly = rect.y + q.y * rect.w;
    let sc = cos(place.z);
    let sn = sin(place.z);
    let dx = place.x + lx * sc - ly * sn - camera.a.x;
    let dy = place.y + lx * sn + ly * sc - camera.a.y;
    let cc = cos(camera.a.w);
    let cn = sin(camera.a.w);
    let rx = dx * cc + dy * cn;
    let ry = dy * cc - dx * cn;
    o.p = vec4<f32>(rx * camera.a.z * 2.0 / camera.b.x, -ry * camera.a.z * 2.0 / camera.b.y, 0.0, 1.0);
    o.uv = vec2<f32>(mix(tex.x, tex.z, q.x), mix(tex.y, tex.w, q.y));
    o.color = tint;
    o.entry = table.e[t];
    o.which = 0u;
  }
  let s = camera.b.zw;
  if (s.x != 1.0 || s.y != 1.0) {
    o.p = vec4<f32>((o.p.x + 1.0) * s.x - 1.0, 1.0 - (1.0 - o.p.y) * s.y, o.p.z, o.p.w);
  }
  return o;
}

@fragment
fn fs(i: V) -> @location(0) vec4<f32> {
  let w = i.entry.y;
  let h = i.entry.z;
  if (w == 0u || h == 0u) {
    return i.color;
  }
  let x = min(u32(max(i.uv.x, 0.0) * f32(w)), w - 1u);
  let y = min(u32(max(i.uv.y, 0.0) * f32(h)), h - 1u);
  let at = i.entry.x + y * w + x;
  var t: vec4<f32>;
  if (i.which == 1u) {
    t = textureLoad(frame, vec2<u32>(at % 960u, at / 960u), 0);
  } else {
    t = textureLoad(atlas, vec2<u32>(at % 1024u, at / 1024u), 0);
  }
  return t * i.color;
}
`

// The window formats that store sRGB: WebGPU's RGBA8UnormSrgb and BGRA8UnormSrgb.
// On one, dynamic resolution's scene target is RGBA8UnormSrgb too, so the
// sprites blend and store as they would in the window, and the upscale's
// samples decode back to the linear values the window encodes again.
const GFX_FORMAT_RGBA8_SRGB: i32 = 0x17
const GFX_FORMAT_BGRA8_SRGB: i32 = 0x1c

// Dynamic resolution's second pass: one triangle pair over the window that
// samples the scene target's top-left corner, the camera's last two floats
// wide and high, bilinearly. A sample is held half a texel inside that
// corner, so no texel past it, the clear colour or a sprite drawn beyond the
// scaled frame, bleeds into the edge.
const GFX_UPSCALE_HEAD: string = `
struct Camera { a: vec4<f32>, b: vec4<f32> }
@group(0) @binding(0) var samp: sampler;
@group(0) @binding(1) var scene: texture_2d<f32>;
@group(0) @binding(2) var<uniform> camera: Camera;

struct U {
  @builtin(position) p: vec4<f32>,
  @location(0) uv: vec2<f32>,
}

@vertex
fn vs(@builtin(vertex_index) vi: u32) -> U {
  var c = array<vec2<f32>, 6>(vec2<f32>(0.0, 0.0), vec2<f32>(1.0, 0.0), vec2<f32>(0.0, 1.0),
                              vec2<f32>(1.0, 0.0), vec2<f32>(1.0, 1.0), vec2<f32>(0.0, 1.0));
  let q = c[vi % 6u];
  var o: U;
  o.p = vec4<f32>(q.x * 2.0 - 1.0, 1.0 - q.y * 2.0, 0.0, 1.0);
  o.uv = q * camera.b.zw;
  return o;
}

fn held(i: U) -> vec4<f32> {
  let half = vec2<f32>(0.5, 0.5) / vec2<f32>(textureDimensions(scene));
  return textureSample(scene, samp, clamp(i.uv, half, max(camera.b.zw - half, half)));
}
`
const GFX_UPSCALE_WGSL: string =
  GFX_UPSCALE_HEAD +
  `
@fragment
fn fs(i: U) -> @location(0) vec4<f32> {
  return held(i);
}
`

/**
 * A game: its hooks and settings, which `runApp` runs. Every field but
 * `draw` has a default; set them one by one after `new App(draw)`.
 */
export class App {
  /** The fixed steps a second, 1 to 10000: 60 by default. */
  stepsPerSecond: f64
  /** The window's title. */
  title: string
  /** The name of the GPU adapter `runApp` opened: "" until it opens one. */
  adapter: string
  /** Above 0, the clock reads turn `n` as `n * fakeFrameMs` milliseconds instead of the real time: for tests. */
  fakeFrameMs: f64
  /** Offscreen, the last frame's RGBA bytes, `width * height * 4`, once `runApp` returns. */
  pixels: u8[]
  /** Called once a frame after the steps, with how far the frame lies past the last step, 0 to below 1. */
  draw: GfxFrameHook
  /** Called `stepsPerSecond` times a second, or never when null. */
  step: GfxHook | null
  /** Called once a frame before `draw`, with the frame's time in seconds, or never when null. */
  update: GfxFrameHook | null
  /** The most steps one frame runs: 8 by default. */
  maxStepsPerFrame: i32
  /** The frames the GPU may be drawing while the next is written, 1 to `GFX_MAX_FRAMES_IN_FLIGHT`: 2 by default. */
  framesInFlight: i32
  /** `GFX_RUN_CONTINUOUS`, the default, or `GFX_RUN_WAIT_EVENTS`. */
  mode: i32
  /** The window's width in pixels: 960 by default. */
  width: i32
  /** The window's height in pixels: 540 by default. */
  height: i32
  /** The loop's turns before it returns, 0 for no limit: for tests. Under `GFX_RUN_WAIT_EVENTS` a turn that waits counts; one a window resize holds back, drawing nothing, does not. */
  frames: i32
  /** The frames drawn so far. */
  framesDrawn: i32
  /** The steps run so far. */
  stepsRun: i32
  /** The turns that drew nothing and waited, under `GFX_RUN_WAIT_EVENTS`. */
  waits: i32
  /** Whether the window fills its display. */
  fullscreen: boolean
  /** Whether a frame waits for the display's refresh: true by default. */
  vsync: boolean
  /** Draw with no window, into a target read back into `pixels` after the last frame: for tests. */
  offscreen: boolean
  /**
   * Draw each frame into a target of the window's size, at a scale of each
   * side the frame's CPU time sets (`nish/gfx/scale`), then stretch it over
   * the window: false by default. The time is the CPU's alone, so a frame the
   * GPU is slow to draw does not lower the scale.
   */
  dynamicResolution: boolean
  /** The lowest scale dynamic resolution draws at, a multiple of 0.0625 from 0.0625 to 1: 0.5 by default. */
  minScale: f64
  /** The highest scale dynamic resolution draws at, and the first: 1 by default. */
  maxScale: f64
  /** The scale the last frame was drawn at: 1 without dynamic resolution. */
  scale: f64
  /** The times dynamic resolution remade its target for a new window size. */
  sceneResizes: i32
  /**
   * How the window presents, once `runApp` has opened it: `GFX_PRESENT_FIFO`
   * with `vsync`; without it `GFX_PRESENT_MAILBOX` where the display offers
   * it, else `GFX_PRESENT_IMMEDIATE`, else Fifo. 0 offscreen.
   */
  presentMode: i32
  /**
   * The refresh rate, in hertz, of the display the window is on, read when
   * the loop starts and again when the window moves to another display:
   * dynamic resolution budgets each frame against it, or against 60 while it
   * is 0. 0 offscreen and where the display reports no rate.
   */
  refreshHz: f64

  /**
   * A game of one hook, `draw`, with every setting at its default.
   *
   * @param draw called once a frame with the step fraction
   */
  constructor(draw: GfxFrameHook) {
    this.draw = draw
    this.step = null
    this.update = null
    this.stepsPerSecond = 60.0
    this.maxStepsPerFrame = GFX_MAX_STEPS_PER_FRAME
    this.framesInFlight = 2
    this.mode = GFX_RUN_CONTINUOUS
    this.title = "nish"
    this.width = 960
    this.height = 540
    this.fullscreen = false
    this.vsync = true
    this.offscreen = false
    this.dynamicResolution = false
    this.minScale = 0.5
    this.maxScale = 1.0
    this.scale = 1.0
    this.sceneResizes = 0
    this.presentMode = 0
    this.refreshHz = 0.0
    this.adapter = ""
    this.frames = 0
    this.fakeFrameMs = 0.0
    this.pixels = []
    this.framesDrawn = 0
    this.stepsRun = 0
    this.waits = 0
  }
}

/**
 * Stores `app`'s settings in `GFX_APP`, where both runners read them.
 *
 * @param app the game
 */
const gfxStoreSettings = (app: App): void => {
  GFX_APP[GFX_APP_STEPS_PER_SECOND] = app.stepsPerSecond
  GFX_APP[GFX_APP_MAX_STEPS] = toF64(app.maxStepsPerFrame)
  GFX_APP[GFX_APP_FRAMES_IN_FLIGHT] = toF64(gfxFramesInFlight(app))
  GFX_APP[GFX_APP_MODE] = toF64(app.mode === GFX_RUN_WAIT_EVENTS ? GFX_RUN_WAIT_EVENTS : GFX_RUN_CONTINUOUS)
  GFX_APP[GFX_APP_FULLSCREEN] = app.fullscreen ? 1.0 : 0.0
  GFX_APP[GFX_APP_WIDTH] = toF64(app.width)
  GFX_APP[GFX_APP_HEIGHT] = toF64(app.height)
  GFX_APP[GFX_APP_STARTED] = 1.0
}

/** `app.framesInFlight` held to 1 to `GFX_MAX_FRAMES_IN_FLIGHT`. */
const gfxFramesInFlight = (app: App): i32 => {
  if (app.framesInFlight < 1) {
    return 1
  }
  return app.framesInFlight > GFX_MAX_FRAMES_IN_FLIGHT ? GFX_MAX_FRAMES_IN_FLIGHT : app.framesInFlight
}

/**
 * Runs one due frame of `app` at `nowMs`: its steps, `update` and `draw`.
 * `runApp` calls it each frame, and a test with a clock of its own can call
 * it with no GPU at all.
 *
 * @param app the game
 * @param sched the loop's scheduler, which the frame begins on
 * @param nowMs the frame's time in milliseconds
 * @returns how many steps it ran
 */
export const runFrame = (app: App, sched: FrameScheduler, nowMs: f64): i32 => {
  const clock = sched.clock
  const lastMs: f64 = clock.last
  const started: boolean = clock.started
  const steps = sched.begin(nowMs)
  GFX_FRAME_TIME[0] = started ? nowMs - lastMs : 0.0
  const step = app.step
  for (let i: i32 = 0; i < steps; i++) {
    if (step !== null) {
      step()
    }
    const ran: i32 = app.stepsRun
    if (ran >= 0 && ran < GFX_MAX_COUNT) {
      app.stepsRun = ran + 1
    }
  }
  const update = app.update
  if (update !== null) {
    update(sched.clock.frameMs / 1000.0)
  }
  gfxBeginFrame()
  const draw = app.draw
  draw(sched.clock.alpha)
  const drawn: i32 = app.framesDrawn
  if (drawn >= 0 && drawn < GFX_MAX_COUNT) {
    app.framesDrawn = drawn + 1
  }
  return steps
}

/**
 * The scheduler `runApp` drives `app` with, for a test that turns the loop
 * itself with `runFrame`.
 *
 * @param app the game, whose rate, cap and mode it takes
 * @returns a scheduler whose first frame is due
 */
export const appScheduler = (app: App): FrameScheduler =>
  new FrameScheduler(app.stepsPerSecond, app.maxStepsPerFrame, app.mode)

/**
 * Runs `app` until its window closes, or offscreen for `app.frames` turns.
 *
 * @param app the game
 * @returns 0 when it ran and closed, `GFX_EXIT_NO_ADAPTER` when no GPU
 * adapter answers, or 1 when the GPU failed, after printing why
 */
export const runApp = (app: App): i32 => {
  gfxStoreSettings(app)
  const r = gfxRun(app)
  if (r.isErr()) {
    const e = r.error
    console.error(`nish/gfx: gpu error ${e.kind}: ${e.message}`)
    return 1
  }
  return r.unwrapOr(toI32(1))
}

/**
 * Records the rate a display reports, in thousandths of a hertz, as
 * `app.refreshHz` (0 where it reports none) and aims `controller` at it,
 * or at `GFX_SCALE_FALLBACK_HZ` for 0.
 */
const gfxTakeRefresh = (app: App, controller: ScaleController, millihz: u32): void => {
  app.refreshHz = toF64(millihz) / 1000.0
  GFX_STATUS[GFX_STATUS_REFRESH] = app.refreshHz
  controller.setRefresh(gfxScaleRefreshHz(millihz))
}

/** Records the name of `gpu`'s adapter as `app.adapter` and in `GFX_ADAPTER`. */
const gfxTakeAdapter = (app: App, native: GfxNative, gpu: GpuContext): void => {
  const name = new Array<u8>(GFX_ADAPTER_BYTES)
  const n = native.adapterName(gpu, name)
  let copied: i32 = 0
  for (
    let i: i32 = 0;
    i < GFX_ADAPTER_BYTES && i < toI32(GFX_ADAPTER.length) && i < toI32(name.length) && i < n;
    i++
  ) {
    GFX_ADAPTER[i] = toI32(name[i])
    copied = i + 1
  }
  GFX_ADAPTER_LENGTH[0] = copied
  app.adapter = gfxMessageOf(name)
}

/** Opens the GPU for `app` and runs its loop. */
const gfxRun = (app: App): Result<i32, GpuError> => {
  GFX_STOP[0] = 0.0
  GFX_FRAME_TIME[0] = 0.0
  GFX_STATUS[GFX_STATUS_SCALE] = app.scale
  GFX_STATUS[GFX_STATUS_PRESENT] = toF64(app.presentMode)
  GFX_STATUS[GFX_STATUS_REFRESH] = app.refreshHz
  GFX_ADAPTER_LENGTH[0] = 0
  const width = app.width < 1 ? toI32(1) : app.width
  const height = app.height < 1 ? toI32(1) : app.height
  using gpu = (
    app.offscreen ? openOffscreenGpu(width, height) : openGpu(app.title, width, height, app.vsync)
  ).orReturn()
  if (gpu.lost()) {
    const e = gpu.nextError()
    console.error(`nish/gfx: no GPU adapter: ${e !== null ? e.message : "none answered"}`)
    return Ok(GFX_EXIT_NO_ADAPTER)
  }
  if (!gpu.ready()) {
    console.error("nish/gfx: the window's surface was not configured")
    return Ok(toI32(1))
  }
  const native = new GfxNative()
  gfxTakeAdapter(app, native, gpu)
  app.presentMode = native.presentMode(gpu)
  GFX_STATUS[GFX_STATUS_PRESENT] = toF64(app.presentMode)
  if (app.fullscreen) {
    native.fullscreen(gpu)
  }
  return gfxLoop(gpu, native, app, width, height)
}

/** The loop's clock: the real one, or turn times `fakeFrameMs`. */
const gfxNow = (app: App, turn: i32): f64 => {
  if (app.fakeFrameMs > 0.0) {
    return toF64(turn) * app.fakeFrameMs
  }
  return toF64(monotonicNanos()) / 1000000.0
}

/** Opens what a frame draws with and turns the loop until it ends. */
const gfxLoop = (
  gpu: GpuContext,
  native: GfxNative,
  app: App,
  width: i32,
  height: i32
): Result<i32, GpuError> => {
  const inFlight: i32 = gfxFramesInFlight(app)
  if (inFlight < 1 || inFlight > GFX_MAX_FRAMES_IN_FLIGHT) {
    return Ok(toI32(1))
  }
  const dynamic: boolean = app.dynamicResolution
  const partBytes: i32 = GFX_PART_BYTES
  using instances = createBuffer(gpu, partBytes * inFlight, GPU_BUFFER_VERTEX).orReturn()
  using table = createBuffer(gpu, GFX_TABLE_WORDS * 4, GPU_BUFFER_UNIFORM).orReturn()
  using cameraBuffer = createBuffer(gpu, GFX_CAMERA_FLOATS * 4, GPU_BUFFER_UNIFORM).orReturn()
  using atlas = createTexture(gpu, GFX_ATLAS_SIDE, GFX_ATLAS_SIDE).orReturn()
  using frame = createTexture(gpu, GFX_FRAMEBUFFER_MAX_WIDTH, GFX_FRAMEBUFFER_MAX_HEIGHT).orReturn()
  using shader = createShaderModule(gpu, GFX_WGSL).orReturn()
  const layout = new RenderPipelineBuilder("vs", "fs", GFX_INSTANCE_BYTES)
  layout.attribute(GPU_VERTEX_F32X4, toI32(0), toI32(0))
  layout.attribute(GPU_VERTEX_F32X4, toI32(16), toI32(1))
  layout.attribute(GPU_VERTEX_F32X4, toI32(32), toI32(2))
  layout.attribute(GPU_VERTEX_F32X4, toI32(48), toI32(3))
  layout.perInstance()
  layout.blend = GPU_BLEND_ALPHA
  using pipeline = createRenderPipeline(gpu, shader, layout).orReturn()
  using group = createBindGroup(gpu, pipeline, 0).orReturn()
  group.bindBuffer(toI32(0), table).orReturn()
  group.bindTexture(toI32(1), atlas).orReturn()
  group.bindTexture(toI32(2), frame).orReturn()
  group.bindBuffer(toI32(3), cameraBuffer).orReturn()
  using target = createRenderTarget(gpu).orReturn()
  // Dynamic resolution's own pipelines: the sprites' into the scene target,
  // in the window's encoding, and the upscale's into the window. Without it
  // the sprites' is not built; the upscale's is, and stays unused.
  const format = gpu.colorFormat()
  const srgb = format === toU32(GFX_FORMAT_RGBA8_SRGB) || format === toU32(GFX_FORMAT_BGRA8_SRGB)
  const sceneFormat: u32 = srgb ? toU32(GFX_FORMAT_RGBA8_SRGB) : toU32(GPU_FORMAT_RGBA8)
  using scenePipeline = new GfxScenePipeline(gpu, shader, sceneFormat, dynamic)
  using upShader = createShaderModule(gpu, GFX_UPSCALE_WGSL).orReturn()
  const upLayout = new RenderPipelineBuilder("vs", "fs", toI32(0))
  upLayout.blend = GPU_BLEND_NONE
  using upPipeline = createRenderPipeline(gpu, upShader, upLayout).orReturn()
  using sampler = createSampler(gpu, GPU_FILTER_LINEAR).orReturn()
  const controller = new ScaleController(app.minScale, app.maxScale, GFX_SCALE_FALLBACK_HZ)
  gfxTakeRefresh(app, controller, native.refreshMillihz(gpu))

  const atlasBytes = new Array<u8>(GFX_ATLAS_BYTES)
  atlas.write(gpu, atlasBytes).orReturn()
  const frameBytes = new Array<u8>(GFX_FRAMEBUFFER_BYTES)
  frame.write(gpu, frameBytes).orReturn()
  for (let i: i32 = 0; i < GFX_SEEN_WORDS && i < toI32(GFX_SEEN.length); i++) {
    GFX_SEEN[i] = 0
  }
  const words = new Array<u32>(GFX_TABLE_WORDS)
  const view = new Array<f32>(GFX_CAMERA_FLOATS)
  // Each part's last record is the framebuffer's: texture 256, written once.
  const framebufferRecord = new Array<f32>(GFX_INSTANCE_FLOATS)
  const textureSlot: i32 = 3
  if (textureSlot < toI32(framebufferRecord.length)) {
    framebufferRecord[textureSlot] = toF32(toF64(GFX_FRAMEBUFFER_ENTRY))
  }
  for (let part: i32 = 0; part < inFlight && part < GFX_MAX_FRAMES_IN_FLIGHT; part++) {
    instances
      .writeF32(gpu, part * GFX_PART_BYTES + GFX_MAX_SPRITES * GFX_INSTANCE_BYTES, framebufferRecord)
      .orReturn()
  }
  const event = new Array<i32>(GFX_WINDOW_EVENT_WORDS)
  const chunk = new Array<f32>(GFX_CHUNK_FLOATS)
  // The device's error messages are drained into this, made once.
  const message = new Array<u8>(GFX_MESSAGE_BYTES)

  if (GFX_FRAME[0] === 0.0 && GFX_FRAME[1] === 0.0 && GFX_FRAME[2] === 0.0 && GFX_FRAME[3] === 0.0) {
    GFX_FRAME[3] = 1.0
  }
  const sched = appScheduler(app)
  let turn: i32 = 0
  let running = true
  let scenes: i32 = 0
  while (running && (app.frames <= 0 || turn < app.frames)) {
    // One scene target a window size: a resize ends the inner loop, and
    // the next turn of this one makes the target again at the new size.
    const sceneWidth = gpu.width
    const sceneHeight = gpu.height
    using scene = new GfxScene(gpu, scenePipeline, sceneFormat, dynamic)
    scene.bind(table, atlas, frame, cameraBuffer)
    using upGroup = createBindGroup(gpu, upPipeline, 0).orReturn()
    upGroup.bindSampler(toI32(0), sampler).orReturn()
    scene.bindInto(upGroup)
    upGroup.bindBuffer(toI32(2), cameraBuffer).orReturn()
    // A window the scene target cannot match (a side past
    // NISHGFX_TEXTURE_MAX, or 0 while minimized) gets no target: its frames
    // take the direct path rather than an upscale with nothing bound.
    const scaled: boolean = dynamic && scene.drawable()
    if (scenes > 0 && scenes < GFX_MAX_COUNT) {
      const resizes: i32 = app.sceneResizes
      if (resizes >= 0 && resizes < GFX_MAX_COUNT) {
        app.sceneResizes = resizes + 1
      }
    }
    if (scenes < GFX_MAX_COUNT) {
      scenes = scenes + 1
    }
    while (
      running &&
      (app.frames <= 0 || turn < app.frames) &&
      (!dynamic || (gpu.width === sceneWidth && gpu.height === sceneHeight))
    ) {
      native.poll(gpu)
      if (gfxTakeRedraw()) {
        sched.request()
      }
      if (native.drain(gpu, sched, event)) {
        running = false
      }
      if (native.takeDisplayChanged()) {
        gfxTakeRefresh(app, controller, native.refreshMillihz(gpu))
      }
      // A resize drained just now leaves the scene target at the old size:
      // the frame waits, still due, for the next outer turn to remake it.
      const stale: boolean = dynamic && (gpu.width !== sceneWidth || gpu.height !== sceneHeight)
      if (running && !stale && sched.due()) {
        const began = monotonicNanos()
        runFrame(app, sched, gfxNow(app, turn))
        if (gfxTakeRedraw()) {
          sched.request()
        }
        if (gfxSyncAtlas(atlasBytes)) {
          const failed = native.writeTexture(gpu, atlas, atlasBytes)
          if (failed !== null) {
            return Err(failed)
          }
        }
        const fbw = gfxFramebufferSide(GFX_FRAME[4], GFX_FRAMEBUFFER_MAX_WIDTH)
        const fbh = gfxFramebufferSide(GFX_FRAME[5], GFX_FRAMEBUFFER_MAX_HEIGHT)
        if (gfxFramebufferBytes(frameBytes, fbw, fbh)) {
          const failed = native.writeTexture(gpu, frame, frameBytes)
          if (failed !== null) {
            return Err(failed)
          }
        }
        gfxFillTable(words, fbw, fbh)
        const tabled = native.writeU32(gpu, table, toI32(0), words)
        if (tabled !== null) {
          return Err(tabled)
        }
        const fullWidth: i32 = toI32(sceneWidth)
        const fullHeight: i32 = toI32(sceneHeight)
        const sx: f64 = scaled && fullWidth > 0 ? toF64(controller.side(fullWidth)) / toF64(fullWidth) : 1.0
        const sy: f64 =
          scaled && fullHeight > 0 ? toF64(controller.side(fullHeight)) / toF64(fullHeight) : 1.0
        app.scale = scaled ? controller.scale : 1.0
        GFX_STATUS[GFX_STATUS_SCALE] = app.scale
        gfxFillCamera(view, sx, sy)
        const viewed = native.writeF32(gpu, cameraBuffer, toI32(0), view)
        if (viewed !== null) {
          return Err(viewed)
        }
        const records = gfxUsedRecords()
        const drawn: i32 = app.framesDrawn
        let offset: i32 = 0
        if (drawn > 0) {
          const part: i32 = drawn % inFlight
          if (part >= 0 && part < GFX_MAX_FRAMES_IN_FLIGHT) {
            offset = part * GFX_PART_BYTES
          }
        }
        for (let c: i32 = 0; c < GFX_CHUNKS; c++) {
          const first: i32 = c * GFX_CHUNK_RECORDS
          if (first >= records) {
            break
          }
          gfxCopyChunk(chunk, first)
          const at: i32 = first * GFX_INSTANCE_BYTES
          if (offset >= 0 && offset <= GFX_RING_LAST_PART) {
            const staged = native.writeF32(gpu, instances, offset + at, chunk)
            if (staged !== null) {
              return Err(staged)
            }
          }
        }
        gpu.poll()
        // The CPU's part of the frame ends here: what follows waits for the
        // window's next image, which under vsync is the refresh, not work.
        const worked = monotonicNanos()
        GFX_CPU[0] = (toF64(worked) - toF64(began)) / 1000000.0
        // The frame is recorded on the shim's objects directly, as
        // RenderPass and GpuContext.endFrame would, so that a frame boxes no
        // Result and allocates nothing (docs/wp89-gfx.md, section 7).
        if (scaled) {
          scene.record(gpu, scenePipeline, instances, offset, partBytes, fbw > 0 && fbh > 0)
        }
        if (scaled) {
          native.present(gpu, target, upPipeline, upGroup, true, instances, offset, partBytes, false)
        } else {
          native.present(
            gpu,
            target,
            pipeline,
            group,
            false,
            instances,
            offset,
            partBytes,
            fbw > 0 && fbh > 0
          )
        }
        const ended = native.endFrame(gpu, message)
        if (ended !== null) {
          return Err(ended)
        }
        if (scaled) {
          const ms: f64 = app.fakeFrameMs > 0.0 ? app.fakeFrameMs : GFX_CPU[0]
          controller.observe(ms)
        }
      } else if (running && !stale) {
        const waits: i32 = app.waits
        if (waits >= 0 && waits < GFX_MAX_COUNT) {
          app.waits = waits + 1
        }
        if (gpu.windowed) {
          native.wait(gpu)
          if (native.drain(gpu, sched, event)) {
            running = false
          }
        }
      }
      // A stale turn drew nothing and is not counted: the frame it held
      // back is drawn on the next one, against the target at the new size.
      if (!stale && turn < GFX_MAX_COUNT) {
        turn = turn + 1
      }
      // A hook's stopApp ends the loop here, after the turn's frame was
      // presented, so no encoder is left half recorded.
      if (GFX_STOP[0] !== 0.0) {
        running = false
      }
    }
  }
  if (target.readable() && width >= 1 && height >= 1) {
    if (width <= GFX_MAX_WINDOW_SIDE && height <= GFX_MAX_WINDOW_SIDE) {
      const size: i32 = width * height * 4
      const pixels = new Array<u8>(size)
      target.read(pixels).orReturn()
      app.pixels = pixels
    }
  }
  return Ok(toI32(0))
}

/** The bytes a drained device error message may fill, its NUL included. */
const GFX_MESSAGE_BYTES: i32 = 256

/** The text of the NUL-terminated message the shim drained into `message`. */
const gfxMessageOf = (message: u8[]): string => {
  let end = 0
  while (end < message.length && message[end] !== 0) {
    end++
  }
  return end <= message.length ? String.fromBytes(message, 0, end) : ""
}

/** A framebuffer side `GFX_FRAME` names, held to 0 to `max`. */
const gfxFramebufferSide = (side: f64, max: i32): i32 => {
  if (!(side >= 1.0)) {
    return 0
  }
  return side > toF64(max) ? max : toI32(side)
}

/**
 * Whether a texture was added or changed since `GFX_SEEN` last recorded
 * them; it repacks `bytes` from `GFX_TEXELS` when so.
 */
const gfxSyncAtlas = (bytes: u8[]): boolean => {
  const count = GFX_TEXTURES[0]
  let changed = count !== GFX_SEEN[0]
  for (let id: i32 = 1; id < count && id < GFX_MAX_TEXTURES; id++) {
    const at: i32 = toI32(1) + 4 * id
    const last: i32 = at + 3
    if (last < toI32(GFX_TEXTURES.length) && GFX_TEXTURES[last] !== GFX_SEEN[id + 1]) {
      GFX_SEEN[id + 1] = GFX_TEXTURES[last]
      changed = true
    }
  }
  if (!changed) {
    return false
  }
  GFX_SEEN[0] = count
  gfxTexelBytes(bytes)
  return true
}

/** Unpacks every texel of `GFX_TEXELS`, red in the low byte, into RGBA `bytes`. */
const gfxTexelBytes = (bytes: u8[]): void => {
  for (let i: i32 = 0; i < GFX_MAX_TEXELS && i < toI32(GFX_TEXELS.length); i++) {
    const at: i32 = i * 4
    const last: i32 = at + 3
    if (last >= toI32(bytes.length)) {
      return
    }
    const p = GFX_TEXELS[i]
    bytes[last - 3] = toU8(p & 255)
    bytes[last - 2] = toU8((p >> 8) & 255)
    bytes[last - 1] = toU8((p >> 16) & 255)
    bytes[last] = toU8((p >> 24) & 255)
  }
}

/**
 * Unpacks the `fbw` by `fbh` `0xRRGGBB` pixels of `GFX_FRAMEBUFFER` into
 * opaque RGBA `bytes`.
 *
 * @returns false, unpacking nothing, when no framebuffer is presented
 */
const gfxFramebufferBytes = (bytes: u8[], fbw: i32, fbh: i32): boolean => {
  if (fbw < 1 || fbh < 1 || fbw > GFX_MAX_WINDOW_SIDE || fbh > GFX_MAX_WINDOW_SIDE) {
    return false
  }
  const n: i32 = fbw * fbh
  for (let i: i32 = 0; i < n && i < GFX_FRAMEBUFFER_PIXELS && i < toI32(GFX_FRAMEBUFFER.length); i++) {
    const at: i32 = i * 4
    const last: i32 = at + 3
    if (last >= toI32(bytes.length)) {
      return true
    }
    const p = GFX_FRAMEBUFFER[i]
    bytes[last - 3] = toU8((p >> 16) & 255)
    bytes[last - 2] = toU8((p >> 8) & 255)
    bytes[last - 1] = toU8(p & 255)
    bytes[last] = toU8(255)
  }
  return true
}

/**
 * Writes the shader's table: each texture's first texel, width, height and
 * version, then the framebuffer's entry.
 */
const gfxFillTable = (words: u32[], fbw: i32, fbh: i32): void => {
  for (let i: i32 = 0; i < toI32(words.length); i++) {
    words[i] = toU32(0)
  }
  const count = GFX_TEXTURES[0]
  for (let id: i32 = 1; id < count && id < GFX_MAX_TEXTURES; id++) {
    const from: i32 = toI32(1) + 4 * id
    const to: i32 = 4 * id
    if (from + 3 < toI32(GFX_TEXTURES.length) && to + 3 < toI32(words.length)) {
      words[to] = toU32(GFX_TEXTURES[from] < 0 ? toI32(0) : GFX_TEXTURES[from])
      words[to + 1] = toU32(GFX_TEXTURES[from + 1] < 0 ? toI32(0) : GFX_TEXTURES[from + 1])
      words[to + 2] = toU32(GFX_TEXTURES[from + 2] < 0 ? toI32(0) : GFX_TEXTURES[from + 2])
      words[to + 3] = toU32(GFX_TEXTURES[from + 3] < 0 ? toI32(0) : GFX_TEXTURES[from + 3])
    }
  }
  const fb: i32 = 4 * GFX_FRAMEBUFFER_ENTRY
  if (fb + 2 < toI32(words.length)) {
    words[fb + 1] = toU32(fbw < 0 ? toI32(0) : fbw)
    words[fb + 2] = toU32(fbh < 0 ? toI32(0) : fbh)
  }
}

/**
 * Writes the camera uniform from the camera slots of `GFX_FRAME`: x, y, zoom
 * and rotation, then the view's width and height, a side not above 0 taken
 * as 1 so no sprite divides by it, then the scene's scale of each side.
 *
 * @param view the uniform's floats
 * @param sx the scene's width over the window's, 1 without dynamic resolution
 * @param sy the scene's height over the window's
 */
const gfxFillCamera = (view: f32[], sx: f64, sy: f64): void => {
  const at: i32 = GFX_FRAME_CAMERA
  if (toI32(view.length) < GFX_CAMERA_FLOATS || at + 5 >= toI32(GFX_FRAME.length)) {
    return
  }
  view[0] = toF32(GFX_FRAME[at])
  view[1] = toF32(GFX_FRAME[at + 1])
  view[2] = toF32(GFX_FRAME[at + 2])
  view[3] = toF32(GFX_FRAME[at + 3])
  view[4] = toF32(GFX_FRAME[at + 4] > 0.0 ? GFX_FRAME[at + 4] : toF64(1))
  view[5] = toF32(GFX_FRAME[at + 5] > 0.0 ? GFX_FRAME[at + 5] : toF64(1))
  view[6] = toF32(sx)
  view[7] = toF32(sy)
}

/**
 * Whether run `texture`, `first`, `n` of `GFX_RUNS` may be drawn: a texture
 * of 0 to 255 and a count above 0 whose records lie within the part.
 *
 * @param texture the run's texture id
 * @param first its first record
 * @param n its record count
 * @returns true for a run to draw
 */
const gfxRunDrawable = (texture: i32, first: i32, n: i32): boolean =>
  texture >= 0 &&
  texture < GFX_MAX_TEXTURES &&
  first >= 0 &&
  n > 0 &&
  first <= GFX_MAX_SPRITES &&
  n <= GFX_MAX_SPRITES &&
  first + n <= GFX_MAX_SPRITES

/**
 * How many sprite records the frame's runs reach, 0 to `GFX_MAX_SPRITES`.
 *
 * @returns the records the frame writes to its part of the ring
 */
const gfxUsedRecords = (): i32 => {
  let n: i32 = 0
  const count = GFX_RUNS[0]
  for (let k: i32 = 0; k < count && k < GFX_MAX_SPRITES; k++) {
    const at: i32 = toI32(1) + 3 * k
    const last: i32 = at + 2
    if (last < toI32(GFX_RUNS.length)) {
      const first = GFX_RUNS[last - 1]
      const length = GFX_RUNS[last]
      if (first >= 0 && length >= 0 && first <= GFX_MAX_SPRITES && length <= GFX_MAX_SPRITES) {
        const end: i32 = first + length
        if (end > n && end <= GFX_MAX_SPRITES) {
          n = end
        }
      }
    }
  }
  return n > 0 && n <= GFX_MAX_SPRITES ? n : toI32(0)
}

/**
 * Copies `GFX_CHUNK_RECORDS` records of `GFX_INSTANCES` from record `first`
 * into `chunk`, the loop's own array made once, so a frame allocates
 * nothing: a frame writes its records a chunk at a time.
 *
 * @param chunk where the records go, `GFX_CHUNK_FLOATS` long
 * @param first the first record
 */
const gfxCopyChunk = (chunk: f32[], first: i32): void => {
  if (first < 0 || first >= GFX_MAX_SPRITES) {
    return
  }
  for (let r: i32 = 0; r < GFX_CHUNK_RECORDS; r++) {
    const record: i32 = first + r
    if (record >= GFX_MAX_SPRITES) {
      return
    }
    const src: i32 = record * GFX_INSTANCE_FLOATS
    const dst: i32 = r * GFX_INSTANCE_FLOATS
    for (let k: i32 = 0; k < GFX_INSTANCE_FLOATS; k++) {
      const to: i32 = dst + k
      if (to < toI32(chunk.length)) {
        chunk[to] = GFX_INSTANCES[src + k]
      }
    }
  }
}

/**
 * The loop's calls on the window, the device and a pass, which read the
 * handles' pointers: a handle's pointer is read only in a method, so the
 * pointer stays lent for one call and never outlives its handle.
 */
class GfxNative {
  /** The window events read so far. */
  events: i32
  /** Whether a drain has read that the window moved display since the last `takeDisplayChanged`. */
  displayChanged: boolean

  /** A pump that has read no event. */
  constructor() {
    this.events = 0
    this.displayChanged = false
  }

  /**
   * The refresh rate of the display `gpu`'s window is on.
   *
   * @param gpu the context
   * @returns the rate in thousandths of a hertz, or 0 offscreen and where the display reports none
   */
  refreshMillihz(gpu: GpuContext): u32 {
    const w = gpu.window
    if (w === null) {
      return toU32(0)
    }
    return nishgfx_display_refresh_millihz(w)
  }

  /**
   * Whether the window moved to another display since the last call, which
   * then answers false until the next move.
   *
   * @returns true once for each drain that read a move
   */
  takeDisplayChanged(): boolean {
    const changed = this.displayChanged
    this.displayChanged = false
    return changed
  }

  /**
   * How `gpu`'s window presents: a `GFX_PRESENT_*` mode, 0 offscreen.
   *
   * @param gpu the context
   * @returns the mode the surface was configured with
   */
  presentMode(gpu: GpuContext): i32 {
    const s = gpu.surface
    if (s === null) {
      return 0
    }
    const mode = nishgfx_surface_present_mode(s)
    return mode <= toU32(GFX_PRESENT_MAILBOX) ? toI32(mode) : toI32(0)
  }

  /**
   * Copies the name of `gpu`'s adapter into `out`, NUL-terminated.
   *
   * @param gpu the context
   * @param out the bytes the name is copied into
   * @returns the name's bytes, or 0 when there is no adapter or it answers none
   */
  adapterName(gpu: GpuContext, out: u8[]): i32 {
    const a = gpu.adapter
    if (a === null || out.length === 0) {
      return 0
    }
    const n = nishgfx_adapter_name(a, out, toU64(out.length))
    return n < 0 ? toI32(0) : n
  }

  /**
   * Makes `gpu`'s window fill its display; offscreen it does nothing.
   *
   * @param gpu the context
   */
  fullscreen(gpu: GpuContext): void {
    const w = gpu.window
    if (w !== null) {
      nishgfx_window_set_fullscreen(w, 1)
    }
  }

  /**
   * Moves the window system's pending events into `gpu`'s window queue.
   *
   * @param gpu the context
   */
  poll(gpu: GpuContext): void {
    const w = gpu.window
    if (w !== null) {
      nishgfx_events_poll(w)
    }
  }

  /**
   * Sleeps until the window has an event, then queues it with any others.
   *
   * @param gpu the context
   */
  wait(gpu: GpuContext): void {
    const w = gpu.window
    if (w !== null) {
      nishgfx_events_wait(w, -1)
    }
  }

  /**
   * Moves every queued window event into `GFX_INPUT`, asking for a frame for
   * each and resizing the surface for a resize.
   *
   * @param gpu the context
   * @param sched the loop's scheduler
   * @param event a buffer of `GFX_WINDOW_EVENT_WORDS` words
   * @returns true when the window asked to close or a resize failed
   */
  drain(gpu: GpuContext, sched: FrameScheduler, event: i32[]): boolean {
    const w = gpu.window
    if (w === null) {
      return false
    }
    // The event's last two words, a resize's new width and height.
    const last: i32 = 9
    if (last >= toI32(event.length)) {
      return false
    }
    let quit = false
    // The window's queue holds 64 events and leaves the rest with SDL, so a
    // burst is taken in up to four rounds here and the rest the next turn.
    for (let round: i32 = 0; round < 4; round++) {
      while (nishgfx_event_read(w, event, toU64(event.length)) > 0) {
        const events: i32 = this.events
        if (events >= 0 && events < GFX_MAX_COUNT) {
          this.events = events + 1
        }
        if (toI32(event.length) > 0 && event[0] === NISHGFX_EVENT_DISPLAY_CHANGED) {
          this.displayChanged = true
        }
        const pushed = gfxPushWindowEvent(event)
        if (pushed === GFX_WINDOW_QUIT) {
          quit = true
        } else if (pushed === GFX_WINDOW_RESIZED && last < toI32(event.length)) {
          const width = event[last - 1]
          const height = event[last]
          if (width > 0 && height > 0 && gpu.resize(width, height).isErr()) {
            quit = true
          }
        }
        sched.request()
      }
      if (round === 3 || nishgfx_events_poll(w) === 0) {
        break
      }
    }
    return quit
  }

  /**
   * Copies `data` into `buffer` at byte `offset`, checked as Buffer.writeF32
   * checks it, with no Result to box: a frame's writes allocate nothing.
   *
   * @returns null, or the error the write was refused with
   */
  writeF32(gpu: GpuContext, buffer: Buffer, offset: i32, data: f32[]): GpuError | null {
    const d = gpu.device
    const b = buffer.buffer
    if (d === null || b === null) {
      return new GpuError(GPU_ERROR_DEVICE_LOST, "the buffer has no device")
    }
    const refused = this.writeRange(buffer, offset, toU64(data.length) * 4)
    if (refused !== null) {
      return refused
    }
    nishgfx_queue_write_f32(d, b, toU64(offset), data, toU64(data.length))
    return null
  }

  /**
   * Copies `data` into `buffer` at byte `offset`, as `gfxWriteF32` does.
   *
   * @returns null, or the error the write was refused with
   */
  writeU32(gpu: GpuContext, buffer: Buffer, offset: i32, data: u32[]): GpuError | null {
    const d = gpu.device
    const b = buffer.buffer
    if (d === null || b === null) {
      return new GpuError(GPU_ERROR_DEVICE_LOST, "the buffer has no device")
    }
    const refused = this.writeRange(buffer, offset, toU64(data.length) * 4)
    if (refused !== null) {
      return refused
    }
    nishgfx_queue_write_u32(d, b, toU64(offset), data, toU64(data.length))
    return null
  }

  /** Null when `bytes` at `offset` fit `buffer`, else the error Buffer's writes answer. */
  writeRange(buffer: Buffer, offset: i32, bytes: u64): GpuError | null {
    if (offset < 0 || offset % 4 !== 0) {
      return new GpuError(GPU_ERROR_USAGE, "a write's offset is a multiple of 4 from 0")
    }
    const at = toU64(offset)
    if (at > buffer.size || bytes > buffer.size - at) {
      return new GpuError(GPU_ERROR_USAGE, "the write runs past the buffer's end")
    }
    return null
  }

  /**
   * Copies `pixels` into all of `texture`, checked as Texture.write checks it.
   *
   * @returns null, or the error the write was refused with
   */
  writeTexture(gpu: GpuContext, texture: Texture, pixels: u8[]): GpuError | null {
    const d = gpu.device
    const t = texture.texture
    if (d === null || t === null) {
      return new GpuError(GPU_ERROR_DEVICE_LOST, "the texture has no device")
    }
    if (toU64(pixels.length) !== toU64(texture.width) * toU64(texture.height) * 4) {
      return new GpuError(GPU_ERROR_USAGE, "a texture's write is width * height * 4 bytes")
    }
    if (nishgfx_texture_write(d, t, pixels, toU64(pixels.length)) !== 0) {
      return new GpuError(GPU_ERROR_USAGE, "the texture refused the write")
    }
    return null
  }

  /**
   * Ends a frame as GpuContext.endFrame does: presents it windowed, then drains
   * the device's errors into `message`, made once before the first frame.
   *
   * @returns null, or the loss when the device is lost, else the frame's first error
   */
  endFrame(gpu: GpuContext, message: u8[]): GpuError | null {
    const s = gpu.surface
    if (s !== null) {
      nishgfx_surface_present(s)
    }
    const d = gpu.device
    if (d === null) {
      return new GpuError(GPU_ERROR_DEVICE_LOST, "no device")
    }
    let first: GpuError | null = null
    let kind = nishgfx_error_next(d, message, toU64(message.length))
    while (kind !== NISHGFX_ERROR_NONE) {
      if (kind === NISHGFX_ERROR_DEVICE_LOST || first === null) {
        first = new GpuError(kind, gfxMessageOf(message))
      }
      kind = nishgfx_error_next(d, message, toU64(message.length))
    }
    if (nishgfx_device_lost(d) !== 0) {
      return first !== null && first.kind === GPU_ERROR_DEVICE_LOST
        ? first
        : new GpuError(GPU_ERROR_DEVICE_LOST, "the device is lost")
    }
    return first
  }

  /**
   * Records and submits the frame into the window's next image, or the
   * offscreen target: with dynamic resolution one draw of the upscale,
   * without it the framebuffer when one is presented and then one instanced
   * draw a run. It calls the shim as RenderPass does, with nothing to box.
   *
   * @param gpu the context
   * @param target the frame's target
   * @param pipeline the pass's pipeline
   * @param group its bind group 0
   * @param upscale whether the pass is dynamic resolution's upscale
   * @param instances the ring buffer
   * @param offset the byte offset of this frame's part
   * @param partBytes the bytes of one part
   * @param framebuffer whether the frame presents the framebuffer
   */
  present(
    gpu: GpuContext,
    target: RenderTarget,
    pipeline: RenderPipeline,
    group: BindGroup,
    upscale: boolean,
    instances: Buffer,
    offset: i32,
    partBytes: i32,
    framebuffer: boolean
  ): void {
    const d = gpu.device
    const o = target.offscreen
    const s = gpu.surface
    // Windowed, a null view is a frame to skip: the surface has no texture.
    let view: NishGfxView | null = null
    if (o !== null) {
      view = nishgfx_offscreen_view(o)
    } else if (s !== null) {
      view = nishgfx_surface_acquire(s)
    }
    let e: NishGfxEncoder | null = null
    if (d !== null && view !== null) {
      e = nishgfx_encoder_create(d)
    }
    if (e === null || view === null) {
      return
    }
    const p = upscale
      ? nishgfx_pass_begin(e, view, 0, 0.0, 0.0, 0.0, 1.0)
      : nishgfx_pass_begin(e, view, 0, GFX_FRAME[0], GFX_FRAME[1], GFX_FRAME[2], GFX_FRAME[3])
    const rp = pipeline.pipeline
    const g = group.group
    const b = instances.buffer
    if (p !== null && rp !== null && g !== null) {
      nishgfx_pass_set_pipeline(p, rp)
      nishgfx_pass_set_bind_group(p, 0, g)
      if (upscale) {
        nishgfx_pass_draw(p, toU32(GFX_QUAD_VERTICES), toU32(GFX_ONE_INSTANCE), toU32(GFX_NO_VERTEX), 0)
      } else if (b !== null && offset >= 0 && partBytes >= 1) {
        nishgfx_pass_set_vertex_buffer(p, 0, b, toU64(offset), toU64(partBytes))
        if (framebuffer) {
          nishgfx_pass_draw(
            p,
            toU32(GFX_QUAD_VERTICES),
            toU32(GFX_ONE_INSTANCE),
            toU32(GFX_NO_VERTEX),
            toU32(GFX_MAX_SPRITES)
          )
        }
        const count = GFX_RUNS[0]
        for (let k: i32 = 0; k < count && k < GFX_MAX_SPRITES; k++) {
          const at: i32 = toI32(1) + 3 * k
          if (at + 2 < toI32(GFX_RUNS.length)) {
            const texture = GFX_RUNS[at]
            const first = GFX_RUNS[at + 1]
            const n = GFX_RUNS[at + 2]
            if (gfxRunDrawable(texture, first, n)) {
              nishgfx_pass_draw(p, toU32(GFX_QUAD_VERTICES), toU32(n), toU32(GFX_NO_VERTEX), toU32(first))
            }
          }
        }
      }
    }
    if (p !== null) {
      nishgfx_pass_end(p)
    }
    nishgfx_encoder_finish(e)
  }
}

/**
 * Dynamic resolution's sprite pipeline: `GFX_WGSL` drawing into the scene
 * target rather than the window, in the target's format. Built once, and
 * only with dynamic resolution on.
 */
class GfxScenePipeline {
  /** The pipeline, or null without dynamic resolution. */
  readonly pipeline: NishGfxPipeline | null

  /**
   * Builds the pipeline from `shader` on `gpu`'s device when `on`.
   *
   * @param gpu the context
   * @param shader the module holding `GFX_WGSL`
   * @param format the scene target's format, RGBA8Unorm or RGBA8UnormSrgb
   * @param on whether dynamic resolution is on
   */
  constructor(gpu: GpuContext, shader: ShaderModule, format: u32, on: boolean) {
    const d = gpu.device
    const s = shader.shader
    const desc: NishGfxPipelineDesc | null =
      on && d !== null && s !== null
        ? nishgfx_pipeline_desc_new(s, "vs", "fs", format, toU64(GFX_INSTANCE_BYTES))
        : null
    if (desc !== null) {
      nishgfx_pipeline_desc_attribute(desc, toU32(GPU_VERTEX_F32X4), toU64(0), toU32(0))
      nishgfx_pipeline_desc_attribute(desc, toU32(GPU_VERTEX_F32X4), toU64(16), toU32(1))
      nishgfx_pipeline_desc_attribute(desc, toU32(GPU_VERTEX_F32X4), toU64(32), toU32(2))
      nishgfx_pipeline_desc_attribute(desc, toU32(GPU_VERTEX_F32X4), toU64(48), toU32(3))
      nishgfx_pipeline_desc_step(desc, toU32(GPU_STEP_INSTANCE))
      nishgfx_pipeline_desc_blend(desc, toU32(GPU_BLEND_ALPHA))
    }
    // nishgfx_pipeline_create frees the builder, so it is only made with a device.
    this.pipeline = d !== null && desc !== null ? nishgfx_pipeline_create(d, desc) : null
  }

  /** Releases the pipeline. */
  [Symbol.dispose](): void {
    const p = this.pipeline
    if (p !== null) {
      nishgfx_pipeline_release(p)
    }
  }
}

/**
 * Dynamic resolution's scene target, made at the window's size and made
 * again when that changes, and the bind group its sprites draw with. A frame
 * draws into its top-left corner, the scale of each side, and the upscale
 * pass stretches that corner over the window.
 */
class GfxScene {
  /** The target the sprites draw into, or null without dynamic resolution. */
  readonly offscreen: NishGfxOffscreen | null
  /** The scene pipeline's group 0: the table, the atlas, the framebuffer texture and the camera. */
  readonly group: NishGfxBindGroup | null

  /**
   * A target of `gpu`'s window size when `on`.
   *
   * @param gpu the context
   * @param scenePipeline the pipeline its group follows
   * @param format the target's format, the one the pipeline was built for
   * @param on whether dynamic resolution is on
   */
  constructor(gpu: GpuContext, scenePipeline: GfxScenePipeline, format: u32, on: boolean) {
    const d = gpu.device
    const p = scenePipeline.pipeline
    this.offscreen =
      on && d !== null && gpu.width > toU32(0) && gpu.height > toU32(0)
        ? nishgfx_offscreen_create_format(d, gpu.width, gpu.height, format)
        : null
    this.group = on && d !== null && p !== null ? nishgfx_bind_group_new(d, p, 0) : null
  }

  /**
   * Binds what the sprites read: the same resources as the window's group.
   *
   * @param table the texture table
   * @param atlas the atlas texture
   * @param frame the framebuffer texture
   * @param camera the camera uniform
   */
  bind(table: Buffer, atlas: Texture, frame: Texture, camera: Buffer): void {
    const g = this.group
    const t = table.buffer
    const a = atlas.texture
    const f = frame.texture
    const c = camera.buffer
    if (g === null || t === null || a === null || f === null || c === null) {
      return
    }
    nishgfx_bind_group_buffer(g, 0, t, toU64(0), toU64(0))
    nishgfx_bind_group_texture(g, 1, a)
    nishgfx_bind_group_texture(g, 2, f)
    nishgfx_bind_group_buffer(g, 3, c, toU64(0), toU64(0))
  }

  /**
   * Whether there is a target to draw into: none without dynamic
   * resolution, or for a window side of 0 or past `NISHGFX_TEXTURE_MAX`.
   *
   * @returns whether the target was made
   */
  drawable(): boolean {
    const o = this.offscreen
    return o !== null
  }

  /**
   * Binds the target to binding 1 of the upscale pass's group.
   *
   * @param up the upscale group
   */
  bindInto(up: BindGroup): void {
    const g = up.group
    const o = this.offscreen
    if (g !== null && o !== null) {
      nishgfx_bind_group_offscreen(g, 1, o)
    }
  }

  /**
   * Records and submits the frame's sprite draws into the target, cleared
   * whole to `GFX_FRAME`'s colour first so nothing a smaller scale left
   * stays past the corner: the framebuffer when one is presented, then one
   * instanced draw a run.
   *
   * @param gpu the context
   * @param scenePipeline the sprites' pipeline
   * @param instances the ring buffer
   * @param offset the byte offset of this frame's part
   * @param partBytes the bytes of one part
   * @param framebuffer whether the frame presents the framebuffer
   */
  record(
    gpu: GpuContext,
    scenePipeline: GfxScenePipeline,
    instances: Buffer,
    offset: i32,
    partBytes: i32,
    framebuffer: boolean
  ): void {
    const d = gpu.device
    const o = this.offscreen
    const g = this.group
    const p = scenePipeline.pipeline
    const b = instances.buffer
    if (d === null || o === null || g === null || p === null || b === null || offset < 0 || partBytes < 1) {
      return
    }
    const v = nishgfx_offscreen_view(o)
    const e: NishGfxEncoder | null = v !== null ? nishgfx_encoder_create(d) : null
    if (v === null || e === null) {
      return
    }
    const pass = nishgfx_pass_begin(e, v, 0, GFX_FRAME[0], GFX_FRAME[1], GFX_FRAME[2], GFX_FRAME[3])
    if (pass !== null) {
      nishgfx_pass_set_pipeline(pass, p)
      nishgfx_pass_set_bind_group(pass, 0, g)
      nishgfx_pass_set_vertex_buffer(pass, 0, b, toU64(offset), toU64(partBytes))
      if (framebuffer) {
        nishgfx_pass_draw(pass, toU32(GFX_QUAD_VERTICES), toU32(1), toU32(0), toU32(GFX_MAX_SPRITES))
      }
      const count = GFX_RUNS[0]
      for (let k: i32 = 0; k < count && k < GFX_MAX_SPRITES; k++) {
        const at: i32 = toI32(1) + 3 * k
        if (at + 2 < toI32(GFX_RUNS.length)) {
          const texture = GFX_RUNS[at]
          const first = GFX_RUNS[at + 1]
          const n = GFX_RUNS[at + 2]
          if (gfxRunDrawable(texture, first, n) && first >= 0 && n > 0) {
            nishgfx_pass_draw(pass, toU32(GFX_QUAD_VERTICES), toU32(n), toU32(0), toU32(first))
          }
        }
      }
      nishgfx_pass_end(pass)
    }
    nishgfx_encoder_finish(e)
  }

  /** Releases the group, then the target. */
  [Symbol.dispose](): void {
    const g = this.group
    if (g !== null) {
      nishgfx_bind_group_release(g)
    }
    const o = this.offscreen
    if (o !== null) {
      nishgfx_offscreen_release(o)
    }
  }
}
