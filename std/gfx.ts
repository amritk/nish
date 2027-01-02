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
 *     export const main = (): i32 => start()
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
  GPU_FORMAT_RGBA8_SRGB,
  GpuContext,
  GpuError,
  openGpu,
  openOffscreenGpu,
} from "nish/gpu/context"
import {
  GPU_BUFFER_STORAGE,
  GPU_BUFFER_UNIFORM,
  GPU_BUFFER_VERTEX,
  Buffer,
  createBuffer,
} from "nish/gpu/buffer"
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
  GPU_FILTER_NEAREST,
  BindGroup,
  Sampler,
  Texture,
  createBindGroup,
  createSampler,
  createTexture,
} from "nish/gpu/texture"
import { RenderTarget, createRenderTarget } from "nish/gpu/frame"
import { UiPass } from "nish/gpu/ui-pass"
import {
  NishGfxBindGroup,
  NishGfxBuffer,
  NishGfxComputePass,
  NishGfxComputePipeline,
  NishGfxDevice,
  NishGfxEncoder,
  NishGfxOffscreen,
  NishGfxPipeline,
  NishGfxPass,
  NishGfxPipelineDesc,
  NishGfxSampler,
  NishGfxShader,
  NishGfxTexture,
  NishGfxView,
  NishGfxWindowTarget,
  NISHGFX_ERROR_DEVICE_LOST,
  NISHGFX_CREATED_BUFFERS,
  NISHGFX_CREATED_TEXTURES,
  NISHGFX_ERROR_NONE,
  NISHGFX_EVENT_DISPLAY_CHANGED,
  NISHGFX_EVENT_RESIZED,
  NISHGFX_FILTER_COMPARE,
  nishgfx_bind_group_buffer,
  nishgfx_bind_group_depth,
  nishgfx_bind_group_images,
  nishgfx_bind_group_new,
  nishgfx_bind_group_new_compute,
  nishgfx_bind_group_new_pass,
  nishgfx_bind_group_offscreen,
  nishgfx_bind_group_release,
  nishgfx_bind_group_sampler,
  nishgfx_bind_group_texture,
  nishgfx_buffer_new,
  nishgfx_buffer_release,
  nishgfx_compute_pass_begin,
  nishgfx_compute_pass_dispatch,
  nishgfx_compute_pass_end,
  nishgfx_compute_pass_set_bind_group_offset,
  nishgfx_compute_pass_set_pipeline,
  nishgfx_compute_pipeline_create_storage,
  nishgfx_compute_pipeline_release,
  nishgfx_device_created,
  nishgfx_device_lost,
  nishgfx_display_refresh_millihz,
  nishgfx_encoder_create,
  nishgfx_encoder_finish,
  nishgfx_error_next,
  nishgfx_event_read,
  nishgfx_events_poll,
  nishgfx_events_wait,
  nishgfx_offscreen_create_samples,
  nishgfx_offscreen_create_format,
  nishgfx_offscreen_release,
  nishgfx_offscreen_resize,
  nishgfx_offscreen_srgb_views,
  nishgfx_offscreen_view,
  nishgfx_pass_begin,
  nishgfx_pass_begin_depth,
  nishgfx_pass_draw,
  nishgfx_pass_end,
  nishgfx_pass_set_bind_group,
  nishgfx_pass_set_bind_group_offset,
  nishgfx_pass_set_viewport,
  nishgfx_pass_set_pipeline,
  nishgfx_pass_set_vertex_buffer,
  nishgfx_pipeline_create,
  nishgfx_pipeline_desc_attribute,
  nishgfx_pipeline_desc_blend,
  nishgfx_pipeline_desc_cull,
  nishgfx_pipeline_desc_depth_state,
  nishgfx_pipeline_desc_instance_attribute,
  nishgfx_pipeline_desc_instances,
  nishgfx_pipeline_desc_new,
  nishgfx_pipeline_desc_pass_layout,
  nishgfx_pipeline_desc_samples,
  nishgfx_pipeline_desc_step,
  nishgfx_pipeline_release,
  nishgfx_queue_write_f32,
  nishgfx_queue_write_f32_first,
  nishgfx_queue_write_u32,
  nishgfx_sampler_create,
  nishgfx_sampler_release,
  nishgfx_shader_create,
  nishgfx_shader_release,
  nishgfx_shader_shared,
  nishgfx_shader_shared_clear,
  nishgfx_surface_acquire,
  nishgfx_surface_frame,
  nishgfx_surface_present,
  nishgfx_surface_present_mode,
  nishgfx_surface_srgb,
  nishgfx_adapter_name,
  nishgfx_adapter_srgb_views,
  nishgfx_texture_create,
  nishgfx_texture_release,
  nishgfx_texture_write,
  nishgfx_window_keep_awake,
  nishgfx_window_safe_area,
  nishgfx_window_set_fullscreen,
  nishgfx_window_target_create,
  nishgfx_window_target_release,
  nishgfx_window_target_view,
} from "nish/gpu/sys"
import { GFX_SCALE_FALLBACK_HZ, ScaleController, gfxScaleRefreshHz, renderDivisor } from "nish/gfx/scale"
import {
  FrameScheduler,
  GFX_APP,
  GFX_APP_FRAMES_IN_FLIGHT,
  GFX_APP_FULLSCREEN,
  GFX_APP_HEIGHT,
  GFX_APP_KEEP_AWAKE,
  GFX_APP_LANDSCAPE,
  GFX_APP_MAX_PIXEL_RATIO,
  GFX_APP_MAX_STEPS,
  GFX_APP_MODE,
  GFX_APP_STARTED,
  GFX_APP_STEP_AT,
  GFX_APP_STEPS_PER_SECOND,
  GFX_APP_WIDTH,
  GFX_APP_WINDOW_DEPTH,
  GFX_APP_WINDOW_SAMPLES,
  GFX_APP_WINDOW_SRGB,
  GFX_MAX_STEPS_PER_FRAME,
  GFX_RUN_CONTINUOUS,
  GFX_RUN_WAIT_EVENTS,
  gfxTakeRedraw,
  gfxWindowKnown,
} from "nish/gfx/clock"
import {
  GFX_FRAME,
  GFX_FRAME_OVERLAY,
  GFX_INSTANCES,
  GFX_INSTANCE_FLOATS,
  GFX_MAX_SPRITES,
  GFX_MAX_TEXTURES,
  GFX_RUNS,
  gfxBeginFrame,
} from "nish/gfx/sprite"
import { GFX_MAX_TEXELS, GFX_TEXELS, GFX_TEXTURES } from "nish/gfx/texture"
import {
  GFX_COMMAND_FLOATS,
  GFX_COMPARE_ALWAYS,
  GFX_FORMAT_DEPTH24,
  GFX_FORMAT_DEPTH32F,
  GFX_FORMAT_NONE,
  GFX_FORMAT_WINDOW,
  GFX_COMPUTE_UNIFORM_BINDING,
  GFX_DEPTH_BINDING,
  GFX_DEPTH_SAMPLER_BINDING,
  GFX_MAX_COMMANDS,
  GFX_MAX_COMPUTES,
  GFX_MAX_INSTANCES,
  GFX_MAX_WRITE_FLOATS,
  GFX_MAX_STORAGE_BYTES,
  GFX_MAX_WORKGROUPS,
  GFX_MAX_DRAWS,
  GFX_MAX_SHADERS,
  GFX_MAX_STORAGES,
  GFX_MAX_TARGETS,
  GFX_OP_DISPATCH,
  GFX_OP_WRITE,
  GFX_OP_DRAW,
  GFX_OP_MESH,
  GFX_OP_PASS,
  GFX_PASS_COMMANDS,
  GFX_PASS_COMMANDS_AT,
  GFX_PASS_COMPUTES_AT,
  GFX_PASS_DRAWS_AT,
  GFX_PASS_MESHES_AT,
  GFX_PASS_SKELETONS_AT,
  GFX_PASS_SKIN_JOINTS_AT,
  GFX_PASS_MESH_INSTANCE_FLOATS_AT,
  GFX_PASS_PRESENT_AT,
  GFX_PASS_READY_AT,
  GFX_PASS_GROUPS_BUILT_AT,
  GFX_PASS_SCENE_DRAWN_AT,
  GFX_PASS_SHADERS,
  GFX_PASS_SHADERS_AT,
  GFX_PASS_SLOT_FLOATS,
  GFX_PASS_SPLIT_AT,
  GFX_PASS_STATE,
  GFX_PASS_STORAGES,
  GFX_PASS_STORAGES_AT,
  GFX_PASS_TARGETS,
  GFX_PASS_TARGETS_AT,
  GFX_PASS_UNIFORMS,
  GFX_PASS_WINDOW_DEPTH_AT,
  GFX_PASS_WINDOW_HEIGHT_AT,
  GFX_PASS_WINDOW_WIDTH_AT,
  GFX_PASS_WRITES,
  GFX_SHADER_COMPARE_AT,
  GFX_SHADER_CULL_AT,
  GFX_SHADER_DEPTH_AT,
  GFX_SHADER_INTS,
  GFX_SHADER_LAYOUT_AT,
  GFX_SHADER_SAMPLES_AT,
  GFX_STORAGE_BINDING,
  GFX_TARGET_FLOATS,
  GFX_TARGET_SCENE,
  GFX_TARGET_WINDOW,
  gfxPassBeginFrame,
  gfxPassComputeBuilt,
  gfxPassComputeEntry,
  gfxPassComputeSource,
  gfxPassMarkPost,
  gfxPassReset,
  gfxPassSceneFormat,
  gfxPassSceneSize,
  gfxPassShaderBuilt,
  gfxPassShaderEntry,
  gfxPassShaderSource,
  gfxPassWindow,
  gfxPassWindowFrame,
} from "nish/gfx/pass"
import {
  GFX_ATTRIBUTE_INTS,
  GFX_FRAME_UNIFORM_FLOATS,
  GFX_MAX_ATTRIBUTES,
  GFX_MAX_INSTANCE_FLOATS,
  GFX_MESH_ATTRIBUTES,
  GFX_MESH_FRAME,
  GFX_MESH_INSTANCES,
} from "nish/gfx/mesh"
import { GFX_MAX_JOINTS, GFX_SKIN_JOINT_FLOATS, GFX_SKIN_JOINTS } from "nish/gfx/skin"
import {
  GFX_FRAMEBUFFER,
  GFX_FRAMEBUFFER_LENT,
  GFX_FRAMEBUFFER_MAX_HEIGHT,
  GFX_FRAMEBUFFER_MAX_WIDTH,
  GFX_FRAMEBUFFER_RESIZE,
  GFX_FRAMEBUFFER_WINDOW,
} from "nish/gfx/framebuffer"
import {
  GFX_AUDIO,
  GFX_SOUND_MAX,
  GFX_SOUND_POOL,
  GFX_SOUND_TABLE,
  GFX_SOUND_WORDS,
  GFX_VOICE_TABLE,
  GFX_VOICE_WORDS,
  GFX_VOICES,
} from "nish/gfx/audio"
import {
  GFX_PAD_RUMBLE,
  GFX_PADS,
  GFX_SAFE_EDGES,
  GFX_TIME_FIXED,
  GFX_WINDOW_EVENT_WORDS,
  GFX_WINDOW_QUIT,
  GFX_WINDOW_RESIZED,
  gfxEventTime,
  gfxLockPointer,
  gfxPointerLockChange,
  gfxPointerLocked,
  gfxPushMotion,
  gfxPushWindowEvent,
} from "nish/gfx/input"
import {
  GFX_TEXT,
  GFX_TEXT_ASKER,
  GFX_TEXT_ASKS,
  GFX_TEXT_CLIP,
  GFX_TEXT_COPIED,
  GFX_TEXT_COPIES,
  GFX_TEXT_HEIGHT,
  GFX_TEXT_LINE,
  GFX_TEXT_MASKED,
  GFX_TEXT_ON,
  GFX_TEXT_TURNS,
  GFX_TEXT_WIDTH,
  GFX_TEXT_X,
  GFX_TEXT_Y,
  GFX_WROTE_PASTED,
  GFX_WROTE_REFUSED,
  GFX_WROTE_TYPED,
  gfxListenText,
  gfxPushComposed,
  gfxPushText,
} from "nish/gfx/text"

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

// The window formats that store sRGB: WebGPU's RGBA8UnormSrgb
// (`GPU_FORMAT_RGBA8_SRGB`) and BGRA8UnormSrgb. On one, dynamic resolution's
// scene target is RGBA8UnormSrgb too, so the sprites blend and store as they
// would in the window, and the upscale's samples decode back to the linear
// values the window encodes again.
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
  /** The lowest scale dynamic resolution draws at, a multiple of 0.0625 from 0.0625 to 1: 0.5 by default. */
  minScale: f64
  /** The highest scale dynamic resolution draws at, and the first: 1 by default. */
  maxScale: f64
  /** The scale the last frame was drawn at: 1 without dynamic resolution. */
  scale: f64
  /**
   * The refresh rate, in hertz, of the display the window is on, read when
   * the loop starts and again when the window moves to another display:
   * dynamic resolution budgets each frame against it, or against 60 while it
   * is 0. 0 offscreen and where the display reports no rate.
   */
  refreshHz: f64
  /**
   * The highest device pixel ratio a browser canvas is backed at, or 0, the
   * default, for no cap. Stored and unused here: a native window's size is
   * already in pixels.
   */
  maxPixelRatio: f64
  /** Offscreen, the last frame's RGBA bytes, `width * height * 4`, once `runApp` returns. */
  pixels: u8[]
  /** Called once a frame after the steps, with how far the frame lies past the last step, 0 to below 1. */
  draw: GfxFrameHook
  /** Called `stepsPerSecond` times a second, or never when null. */
  step: GfxHook | null
  /** Called once a frame before `draw`, with the frame's time in seconds, or never when null. */
  update: GfxFrameHook | null
  /**
   * Called once, after the GPU opens and before the first frame, or never
   * when null: where a game declares its pass targets and shaders
   * (`gfxTarget`, `gfxShader` in `nish/gfx/pass`).
   */
  setup: GfxHook | null
  /**
   * Called once a frame after `draw`, with the step fraction, or never when
   * null: it records the game's own passes into the scene, which the sprite
   * batch is then drawn over.
   */
  scene: GfxFrameHook | null
  /**
   * Called once a frame after the sprite batch is drawn into the scene, with
   * the step fraction, or never when null: it records the post passes that
   * read the scene and names the target the window shows with
   * `gfxPassPresent`.
   */
  post: GfxFrameHook | null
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
  /** The times dynamic resolution remade its target for a new window size. */
  sceneResizes: i32
  /** The GPU buffers the device has made so far, read after setup and after each frame drawn: a frame that leaves it where it was created none. */
  buffersCreated: i32
  /** The GPU textures the device has made so far, read when `buffersCreated` is. */
  texturesCreated: i32
  /**
   * How the window presents, once `runApp` has opened it: `GFX_PRESENT_FIFO`
   * with `vsync`; without it `GFX_PRESENT_MAILBOX` where the display offers
   * it, else `GFX_PRESENT_IMMEDIATE`, else Fifo. 0 offscreen.
   */
  presentMode: i32
  /**
   * The samples a pixel a pass into the window (`GFX_TARGET_WINDOW`) takes:
   * 1, the default, or 4, which smooths each edge. With 4 the runner keeps a
   * multisampled texture of the window's size and resolves it into the window
   * after the last pass. `runApp` answers 1 for any other count.
   */
  windowSamples: i32
  /**
   * The depth format a pass into the window tests against:
   * `GFX_FORMAT_DEPTH24` or `GFX_FORMAT_DEPTH32F`, or 0, the default, for
   * none. `runApp` answers 1 for any other value.
   */
  windowDepth: i32
  /** Whether the window fills its display. */
  fullscreen: boolean
  /**
   * Whether the screen stays on while the game runs: false by default, set
   * before the app starts. A page holds a wake lock while it shows; a browser
   * with none, or that refuses it, changes nothing. SDL keeps a window's screen
   * on at `false` too, unless `SDL_VIDEO_ALLOW_SCREENSAVER=1` is set.
   */
  keepAwake: boolean
  /**
   * Whether a page holds the screen in landscape while the canvas fills it:
   * false by default, set before the app starts. It needs `fullscreen`, and a
   * browser that cannot turn the screen, as an iPhone's cannot, changes
   * nothing. A window ignores it.
   */
  landscape: boolean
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
  /**
   * Draw into the window through its sRGB view: false by default. A shader
   * then writes linear light, which the GPU blends and resolves before it
   * encodes it. Not every GPU driver has the view: after `setup`, `runApp`
   * sets this to whether the GPU encodes what the window's shaders write, so
   * a `scene` hook that reads false has its shader encode. A native program
   * with no shader for the window gets no view, and its clears are stored as
   * its window's format takes them.
   */
  windowSrgb: boolean

  /**
   * A game of one hook, `draw`, with every setting at its default.
   *
   * @param draw called once a frame with the step fraction
   */
  constructor(draw: GfxFrameHook) {
    this.draw = draw
    this.step = null
    this.update = null
    this.setup = null
    this.scene = null
    this.post = null
    this.stepsPerSecond = 60.0
    this.maxStepsPerFrame = GFX_MAX_STEPS_PER_FRAME
    this.framesInFlight = 2
    this.mode = GFX_RUN_CONTINUOUS
    this.title = "nish"
    this.width = 960
    this.height = 540
    this.fullscreen = false
    this.keepAwake = false
    this.landscape = false
    this.vsync = true
    this.offscreen = false
    this.dynamicResolution = false
    this.minScale = 0.5
    this.maxScale = 1.0
    this.scale = 1.0
    this.sceneResizes = 0
    this.buffersCreated = 0
    this.texturesCreated = 0
    this.presentMode = 0
    this.refreshHz = 0.0
    this.maxPixelRatio = 0.0
    this.windowSamples = 1
    this.windowDepth = 0
    this.windowSrgb = false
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
  GFX_APP[GFX_APP_KEEP_AWAKE] = app.keepAwake ? 1.0 : 0.0
  GFX_APP[GFX_APP_LANDSCAPE] = app.landscape ? 1.0 : 0.0
  GFX_APP[GFX_APP_WIDTH] = toF64(app.width)
  GFX_APP[GFX_APP_HEIGHT] = toF64(app.height)
  GFX_APP[GFX_APP_MAX_PIXEL_RATIO] = app.maxPixelRatio
  GFX_APP[GFX_APP_WINDOW_SAMPLES] = toF64(app.windowSamples)
  GFX_APP[GFX_APP_WINDOW_DEPTH] = toF64(app.windowDepth)
  GFX_APP[GFX_APP_WINDOW_SRGB] = app.windowSrgb ? 1.0 : 0.0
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
 * @param nowMs the frame's time in milliseconds since the app opened, which `input.at` counts from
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
    GFX_APP[GFX_APP_STEP_AT] = clock.stepAt(i, steps)
    if (step !== null) {
      step()
    }
    const ran: i32 = app.stepsRun
    if (ran >= 0 && ran < GFX_MAX_COUNT) {
      app.stepsRun = ran + 1
    }
  }
  GFX_APP[GFX_APP_STEP_AT] = nowMs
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
 * adapter answers, or 1 when the GPU failed, after printing why, or for a
 * `windowSamples` or `windowDepth` no window takes
 */
export const runApp = (app: App): i32 => {
  gfxStoreSettings(app)
  if (!gfxWindowKnown(app.windowSamples, app.windowDepth)) {
    console.error("nish/gfx: App.windowSamples is 1 or 4, and App.windowDepth 0 or a depth format")
    return 1
  }
  const r = gfxRun(app)
  // The lock went with the window, and the next window's program asks anew.
  gfxLockPointer(false)
  gfxPointerLocked(false)
  // So did text input. A field that still has the focus gets it again in the next window.
  gfxListenText(false, false, false)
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
  if (app.keepAwake) {
    native.keepAwake(gpu)
  }
  return gfxLoop(gpu, native, app)
}

/** The app's clock: milliseconds since `opened`, on the machine's, or turn times `fakeFrameMs`. */
const gfxNow = (app: App, turn: i32, opened: f64): f64 => {
  if (app.fakeFrameMs > 0.0) {
    return toF64(turn) * app.fakeFrameMs
  }
  return toF64(monotonicNanos()) / 1000000.0 - opened
}

/**
 * Records the surface's size, in device pixels, as the size `GfxInput`
 * reads from the first frame, offscreen as well as windowed.
 */
const gfxTakeFirstSize = (event: i32[], width: i32, height: i32): void => {
  const last: i32 = 9
  if (last >= toI32(event.length)) {
    return
  }
  for (let i: i32 = 0; i < toI32(event.length); i++) {
    event[i] = 0
  }
  event[0] = NISHGFX_EVENT_RESIZED
  event[last - 1] = width
  event[last] = height
  gfxPushWindowEvent(event)
}

/**
 * The pixels of a side `side` long that a render divisor `divisor` draws:
 * `ceil(side / divisor)`, `side` itself for a divisor below 2.
 *
 * @param side the side in pixels
 * @param divisor the render divisor, 1 to 4
 * @returns the side it draws
 */
const gfxDivided = (side: f64, divisor: i32): f64 => (divisor > 1 ? Math.ceil(side / toF64(divisor)) : side)

/** A device count as an `i32`, held at `GFX_MAX_COUNT` past it. */
const gfxCreatedCount = (made: u32): i32 => (made < toU32(GFX_MAX_COUNT) ? toI32(made) : GFX_MAX_COUNT)

/** Opens what a frame draws with and turns the loop until it ends. */
const gfxLoop = (gpu: GpuContext, native: GfxNative, app: App): Result<i32, GpuError> => {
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
  // A game that draws its own passes (`nish/gfx/pass`) draws the sprites
  // into a scene target too, as dynamic resolution does, so that its passes
  // can read them.
  const hooks: boolean = app.scene !== null || app.post !== null
  // A render divisor above 1 draws into the scene target's top-left
  // `1 / divisor` of each side, which the upscale stretches back nearest.
  const divisor: i32 = renderDivisor()
  const useOff: boolean = dynamic || hooks || divisor > 1
  // The scene target's own pipelines: the sprites' into the scene target,
  // in the window's encoding, and the upscale's into the window. Without
  // one the sprites' is not built; the upscale's is, and stays unused.
  const format = gpu.colorFormat()
  const srgb = format === toU32(GPU_FORMAT_RGBA8_SRGB) || format === toU32(GFX_FORMAT_BGRA8_SRGB)
  const sceneFormat: u32 = srgb ? toU32(GPU_FORMAT_RGBA8_SRGB) : toU32(GPU_FORMAT_RGBA8)
  using scenePipeline = new GfxScenePipeline(gpu, shader, sceneFormat, useOff)
  using upShader = createShaderModule(gpu, GFX_UPSCALE_WGSL).orReturn()
  const upLayout = new RenderPipelineBuilder("vs", "fs", toI32(0))
  upLayout.blend = GPU_BLEND_NONE
  using upPipeline = createRenderPipeline(gpu, upShader, upLayout).orReturn()
  // A UI drawn by `nish/ui/paint-gpu` goes straight into the window, beneath
  // the sprites. It mixes colours as the CPU painter does, in the numbers
  // they are written in, so it is taken only where the window stores those;
  // and a frame that goes through a scene target has no place for it.
  const ui = new UiPass()
  const isUiPlain: boolean = !useOff && app.windowSamples <= 1 && app.windowDepth === 0
  using sampler = createSampler(gpu, GPU_FILTER_LINEAR).orReturn()
  // The upscale's sampler: nearest under a divisor, so each scene pixel
  // covers a sharp divisor-by-divisor block of the window.
  using upSampler = createSampler(gpu, divisor > 1 ? GPU_FILTER_NEAREST : GPU_FILTER_LINEAR).orReturn()
  // The passes' lifetime resources, made only for a game with a hook: the
  // texture a binding no target fills reads, binding 5's sampler, and one
  // uniform slot a draw.
  using passKit = new GfxPassKit(gpu, hooks)
  if (hooks && !passKit.ready()) {
    return Err(new GpuError(GPU_ERROR_DEVICE_LOST, "the device refused the passes' resources"))
  }
  // The overlay is drawn on the window at full size, through its own camera.
  using overlayCamera = createBuffer(gpu, GFX_CAMERA_FLOATS * 4, GPU_BUFFER_UNIFORM).orReturn()
  using overlayGroup = createBindGroup(gpu, pipeline, 0).orReturn()
  overlayGroup.bindBuffer(toI32(0), table).orReturn()
  overlayGroup.bindTexture(toI32(1), atlas).orReturn()
  overlayGroup.bindTexture(toI32(2), frame).orReturn()
  overlayGroup.bindBuffer(toI32(3), overlayCamera).orReturn()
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
  const sched = appScheduler(app)
  const opened: f64 = toF64(monotonicNanos()) / 1000000.0
  // The window's first event is its size in device pixels, which a HiDPI
  // display makes larger than the points it was opened at: taken before the
  // setup, so the targets it declares and the first frame see that size.
  let running = !native.drain(gpu, sched, event, app, 0, opened)
  gfxTakeFirstSize(event, toI32(gpu.width), toI32(gpu.height))
  const chunk = new Array<f32>(GFX_CHUNK_FLOATS)
  // The device's error messages are drained into this, made once.
  const message = new Array<u8>(GFX_MESSAGE_BYTES)
  // The uniform slots are copied here to be written: the shim takes an
  // array, which module storage does not lend.
  let uniformFloats: i32 = 0
  if (hooks) {
    uniformFloats = GFX_PASS_UNIFORM_FLOATS
  }
  const uniformData = new Array<f32>(uniformFloats)
  // A storage write's floats are copied here to be written, for the same
  // reason: made once, at the most one frame's writes may stage.
  let writeFloats: i32 = 0
  if (hooks) {
    writeFloats = GFX_MAX_WRITE_FLOATS
  }
  const writeData = new Array<f32>(writeFloats)
  gfxPassReset()
  // Lent before setup, which makes the images, and closed after the pass
  // groups that bind them.
  using images = new GfxImageLend(gpu)
  if (!images.bound()) {
    return Err(new GpuError(GPU_ERROR_DEVICE_LOST, "the images' device was not lent"))
  }
  // Lent before setup too: a mesh goes to the GPU as it is declared.
  using meshes = new GfxMeshLend(gpu)
  if (!meshes.bound()) {
    return Err(new GpuError(GPU_ERROR_DEVICE_LOST, "the meshes' device was not lent"))
  }
  gfxPassSceneFormat(toI32(sceneFormat))
  gfxPassSceneSize(toI32(gpu.width), toI32(gpu.height))
  // Read once: the pipelines setup's shaders get are built for it.
  const windowDepth: i32 = app.windowDepth
  gfxPassWindow(toI32(gpu.width), toI32(gpu.height), windowDepth)
  const setup = app.setup
  if (setup !== null) {
    setup()
  }
  const setUp = native.drainErrors(gpu, message)
  if (setUp !== null) {
    return Err(setUp)
  }
  // The window's view is settled before the pipelines that name its format
  // are built and before the first frame takes a texture of it.
  GFX_WINDOW_VIEW[0] = 0
  GFX_WINDOW_VIEW[1] = app.windowSamples
  if (hooks) {
    const shaded: boolean = windowShaded()
    GFX_WINDOW_VIEW[0] = native.windowFormat(gpu, shaded, app.windowSrgb)
    if (shaded) {
      app.windowSrgb = windowEncodes(GFX_WINDOW_VIEW[0])
    }
  }
  // Every shader the setup declared is built before the first frame, and a
  // WGSL error is the shader's, not the run's: gfxShaderError reads it.
  using passShaders = new GfxPassShaders(gpu, message)
  using passGroups = new GfxPassGroups(gpu, hooks, sampler, passKit)
  // The groups' errors are the run's; the storages' errors that follow
  // refuse the storages alone, so they are taken apart.
  const grouped = native.drainErrors(gpu, message)
  if (grouped !== null) {
    return Err(grouped)
  }
  // The storages are made before the compute shaders that bind them, so
  // the compute shaders are released first.
  using passStorages = new GfxPassStorages(gpu, hooks, message)
  using passComputes = new GfxPassComputes(gpu, passStorages, passKit, message)
  passComputes.attach(passStorages)
  const passMeshes = new GfxPassMeshes(hooks)
  const passJoints = new GfxPassJoints(hooks)
  using passTargets = new GfxPassTargets(gpu, hooks)
  const built = native.drainErrors(gpu, message)
  if (built !== null) {
    return Err(built)
  }

  if (GFX_FRAME[0] === 0.0 && GFX_FRAME[1] === 0.0 && GFX_FRAME[2] === 0.0 && GFX_FRAME[3] === 0.0) {
    GFX_FRAME[3] = 1.0
  }
  let turn: i32 = 0
  let scenes: i32 = 0
  // Whether the groups read the lent frame rather than `frame`.
  let lentBound = false
  native.countCreated(gpu, app)
  while (running && (app.frames <= 0 || turn < app.frames)) {
    // One scene target a window size: a resize ends the inner loop, and
    // the next turn of this one makes the target again at the new size.
    const sceneWidth = gpu.width
    const sceneHeight = gpu.height
    // gfxPresentPixels refuses a buffer past the window's device pixels.
    GFX_FRAMEBUFFER_WINDOW[0] = toI32(sceneWidth)
    GFX_FRAMEBUFFER_WINDOW[1] = toI32(sceneHeight)
    // Offscreen, the target is the size of this turn's frame, read back
    // into app.pixels when the turn ends.
    using target = createRenderTarget(gpu).orReturn()
    if (GFX_WINDOW_VIEW[0] === GFX_WINDOW_OFFSCREEN_SRGB) {
      native.windowSrgbViews(target)
    }
    using scene = new GfxScene(gpu, scenePipeline, sceneFormat, useOff)
    gfxPassSceneSize(toI32(sceneWidth), toI32(sceneHeight))
    gfxPassWindow(toI32(sceneWidth), toI32(sceneHeight), windowDepth)
    gfxPassForgetGroups()
    passTargets.resize()
    using passWindow = new GfxWindowTarget(gpu, hooks)
    // The target the upscale samples, rebound only when the post hook
    // presents another.
    let presented: i32 = GFX_TARGET_SCENE
    // Whether the last frame drew into the window, at scale 1.
    let wasWindow = false
    scene.bind(table, atlas, frame, cameraBuffer)
    // The texture gfxPresentPixels lends a caller's buffer to, as tall as
    // this turn's window needs: bound in the shim until the turn ends.
    using lentFrame = createTexture(
      gpu,
      GFX_FRAMEBUFFER_MAX_WIDTH,
      gfxLentRows(sceneWidth, sceneHeight)
    ).orReturn()
    using lending = new GfxFrameLend(gpu, lentFrame)
    if (lentBound) {
      gfxBindFrame(group, overlayGroup, scene, table, atlas, lentFrame, cameraBuffer).orReturn()
    }
    using upGroup = createBindGroup(gpu, upPipeline, 0).orReturn()
    upGroup.bindSampler(toI32(0), upSampler).orReturn()
    scene.bindInto(upGroup)
    upGroup.bindBuffer(toI32(2), cameraBuffer).orReturn()
    // A window the scene target cannot match (a side past
    // NISHGFX_TEXTURE_MAX, or 0 while minimized) gets no target: its frames
    // take the direct path rather than an upscale with nothing bound.
    const scaled: boolean = useOff && scene.drawable()
    const resizing: boolean = dynamic && scaled
    if (useOff && scenes > 0 && scenes < GFX_MAX_COUNT) {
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
      gpu.width === sceneWidth &&
      gpu.height === sceneHeight
    ) {
      native.poll(gpu)
      if (!gpu.windowed && GFX_FRAMEBUFFER_RESIZE[0] > 0 && GFX_FRAMEBUFFER_RESIZE[1] > 0) {
        gpu.resize(GFX_FRAMEBUFFER_RESIZE[0], GFX_FRAMEBUFFER_RESIZE[1]).orReturn()
        GFX_FRAMEBUFFER_RESIZE[0] = 0
        GFX_FRAMEBUFFER_RESIZE[1] = 0
      }
      if (gfxTakeRedraw()) {
        sched.request()
      }
      if (native.drain(gpu, sched, event, app, turn, opened)) {
        running = false
      }
      if (native.takeDisplayChanged()) {
        gfxTakeRefresh(app, controller, native.refreshMillihz(gpu))
      }
      // A resize drained just now leaves the targets at the old size: the
      // frame waits, still due, for the next outer turn to remake them.
      const stale: boolean = gpu.width !== sceneWidth || gpu.height !== sceneHeight
      if (running && !stale && sched.due()) {
        const began = monotonicNanos()
        ui.open(gpu, toI32(format), isUiPlain)
        runFrame(app, sched, gfxNow(app, turn, opened))
        if (gfxTakeRedraw()) {
          sched.request()
        }
        if (gfxSyncAtlas(atlasBytes)) {
          const failed = native.writeTexture(gpu, atlas, atlasBytes)
          if (failed !== null) {
            return Err(failed)
          }
        }
        // A lent frame is already on the GPU, up to the window's sides.
        const lent: boolean = GFX_FRAMEBUFFER_LENT[0] === 1 && lending.bound()
        if (lent !== lentBound) {
          if (lent) {
            gfxBindFrame(group, overlayGroup, scene, table, atlas, lentFrame, cameraBuffer).orReturn()
          } else {
            gfxBindFrame(group, overlayGroup, scene, table, atlas, frame, cameraBuffer).orReturn()
          }
          lentBound = lent
        }
        const fbw = gfxFramebufferSide(GFX_FRAME[4], lent ? toI32(sceneWidth) : GFX_FRAMEBUFFER_MAX_WIDTH)
        const fbh = gfxFramebufferSide(GFX_FRAME[5], lent ? toI32(sceneHeight) : GFX_FRAMEBUFFER_MAX_HEIGHT)
        if (!lent && gfxFramebufferBytes(frameBytes, fbw, fbh)) {
          const failed = native.writeTexture(gpu, frame, frameBytes)
          if (failed !== null) {
            return Err(failed)
          }
        }
        const fullWidth: i32 = toI32(sceneWidth)
        const fullHeight: i32 = toI32(sceneHeight)
        // The scene's sides the frame draws, which a pass into the scene or
        // a scaled target covers: the controller's side, then a divisor's
        // share of it, rounded up. The camera shrinks by the divisor only
        // when the frame draws to the scene target the upscale stretches.
        // After a window frame, which runs at scale 1, the controller's side
        // waits for a frame the upscale shows.
        const shrinks: boolean = resizing && !wasWindow
        const dw: f64 = shrinks && fullWidth > 0 ? toF64(controller.side(fullWidth)) : toF64(fullWidth)
        const dh: f64 = shrinks && fullHeight > 0 ? toF64(controller.side(fullHeight)) : toF64(fullHeight)
        const aw: f64 = gfxDivided(dw, divisor)
        const ah: f64 = gfxDivided(dh, divisor)
        const sx: f64 = fullWidth > 0 ? dw / toF64(fullWidth) / (scaled ? toF64(divisor) : 1.0) : 1.0
        const sy: f64 = fullHeight > 0 ? dh / toF64(fullHeight) / (scaled ? toF64(divisor) : 1.0) : 1.0
        app.scale = shrinks ? controller.scale : 1.0
        GFX_STATUS[GFX_STATUS_SCALE] = app.scale
        // The hooks record the frame's passes, after draw staged its sprites.
        gfxPassBeginFrame(sx)
        const sceneHook = app.scene
        if (sceneHook !== null) {
          sceneHook(sched.clock.alpha)
        }
        gfxPassMarkPost()
        const postHook = app.post
        if (postHook !== null) {
          postHook(sched.clock.alpha)
        }
        const framebuffer: boolean = fbw > 0 && fbh > 0
        const runs: i32 = GFX_RUNS[0]
        // The passes replay only when every one can be drawn; otherwise
        // the frame shows the sprites alone and gfxPassesReady says so.
        const ready: boolean =
          scaled &&
          hooks &&
          gfxPassesDrawable(
            passShaders,
            passComputes,
            passStorages,
            passMeshes,
            passTargets,
            scene,
            passWindow
          )
        // A frame whose passes draw into the window has no scene to draw and
        // none to stretch, and a bare one no sprites either: it writes none
        // of what sprites read.
        const direct: boolean = ready && gfxPassWindowFrame()
        wasWindow = direct
        const bare: boolean = direct && runs <= 0 && !framebuffer
        if (direct) {
          app.scale = 1.0
          GFX_STATUS[GFX_STATUS_SCALE] = app.scale
        }
        const overlayAt: f64 = GFX_FRAME[GFX_FRAME_OVERLAY]
        let sceneRuns: i32 = overlayAt >= 1.0 ? toI32(overlayAt - 1.0) : runs
        if (sceneRuns < 0 || sceneRuns > runs) {
          sceneRuns = runs
        }
        const drawn: i32 = app.framesDrawn
        let offset: i32 = 0
        if (drawn > 0) {
          const part: i32 = drawn % inFlight
          if (part >= 0 && part < GFX_MAX_FRAMES_IN_FLIGHT) {
            offset = part * GFX_PART_BYTES
          }
        }
        if (!bare) {
          gfxFillTable(words, fbw, fbh)
          const tabled = native.writeU32(gpu, table, toI32(0), words)
          if (tabled !== null) {
            return Err(tabled)
          }
          if (scaled) {
            gfxFillCamera(view, 1.0, 1.0)
            const overlaid = native.writeF32(gpu, overlayCamera, toI32(0), view)
            if (overlaid !== null) {
              return Err(overlaid)
            }
          }
          // Only the scene's own sprites read this one.
          if (!direct) {
            gfxFillCamera(view, sx, sy)
            const viewed = native.writeF32(gpu, cameraBuffer, toI32(0), view)
            if (viewed !== null) {
              return Err(viewed)
            }
          }
          const records = gfxUsedRecords()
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
          // The groups this frame's replay makes, which a steady chain
          // keeps at 0 after its first frame.
          GFX_PASS_STATE[GFX_PASS_GROUPS_BUILT_AT] = 0.0
          if (ready) {
            native.writePassUniforms(gpu, passKit, uniformData, toI32(GFX_PASS_STATE[GFX_PASS_DRAWS_AT]))
            passMeshes.writeFrame(gpu, passKit)
            passJoints.writeFrame(gpu, passKit)
            // A window frame has no scene pass to split its own passes around.
            const split: i32 = toI32(
              direct ? GFX_PASS_STATE[GFX_PASS_COMMANDS_AT] : GFX_PASS_STATE[GFX_PASS_SPLIT_AT]
            )
            const count: i32 = toI32(GFX_PASS_STATE[GFX_PASS_COMMANDS_AT])
            const kept: boolean = GFX_PASS_STATE[GFX_PASS_SCENE_DRAWN_AT] !== 0.0
            // The storage writes all come before the first dispatch, and
            // the queue applies them before the encoders submitted below.
            gfxReplayWrites(gpu, count, passStorages, writeData)
            // As the smaller levels of an image written since the last frame do.
            images.levels()
            // The dispatches all come before the first pass, so they run
            // before any draw reads what they write.
            gfxReplayDispatches(gpu, count, passComputes)
            if (direct) {
              native.takeFrame(gpu, target)
            }
            gfxReplay(
              gpu,
              toI32(0),
              split,
              passShaders,
              passTargets,
              passGroups,
              scene,
              passStorages,
              passMeshes,
              passKit,
              passWindow,
              target,
              aw,
              ah
            )
            if (!direct) {
              scene.record(gpu, scenePipeline, instances, offset, partBytes, framebuffer, kept, sceneRuns)
            }
            gfxReplay(
              gpu,
              split,
              count,
              passShaders,
              passTargets,
              passGroups,
              scene,
              passStorages,
              passMeshes,
              passKit,
              passWindow,
              target,
              aw,
              ah
            )
          } else {
            scene.record(gpu, scenePipeline, instances, offset, partBytes, framebuffer, false, sceneRuns)
          }
          if (direct) {
            // Sprites, when there are any, draw over the resolved frame, at
            // the window's scale.
            if (!bare) {
              native.present(
                gpu,
                target,
                true,
                pipeline,
                overlayGroup,
                false,
                instances,
                offset,
                partBytes,
                framebuffer,
                pipeline,
                overlayGroup,
                toI32(0),
                toI32(0)
              )
            }
          } else {
            const show: i32 = ready ? toI32(GFX_PASS_STATE[GFX_PASS_PRESENT_AT]) : GFX_TARGET_SCENE
            if (show !== presented && passTargets.bindUp(upGroup, show, scene)) {
              presented = show
            }
            native.present(
              gpu,
              target,
              false,
              upPipeline,
              upGroup,
              true,
              instances,
              offset,
              partBytes,
              false,
              pipeline,
              overlayGroup,
              sceneRuns,
              runs
            )
          }
        } else {
          if (hooks) {
            GFX_PASS_STATE[GFX_PASS_READY_AT] = 0.0
          }
          // A window that gave the UI no picture gives the sprites none
          // either, rather than an empty one behind them.
          const isUiFrame: boolean = ui.hasFrame()
          if (isUiFrame) {
            ui.submit(gpu, target)
          } else {
            ui.upload(gpu)
          }
          native.present(
            gpu,
            target,
            isUiFrame,
            pipeline,
            group,
            false,
            instances,
            offset,
            partBytes,
            framebuffer,
            pipeline,
            overlayGroup,
            toI32(0),
            toI32(0)
          )
        }
        const ended = native.endFrame(gpu, message)
        if (ended !== null) {
          return Err(ended)
        }
        native.countCreated(gpu, app)
        // A window frame is not drawn at the controller's scale, so its cost
        // says nothing about it.
        if (resizing && !direct) {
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
          if (native.drain(gpu, sched, event, app, turn, opened)) {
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
    const readWidth: i32 = toI32(sceneWidth)
    const readHeight: i32 = toI32(sceneHeight)
    if (target.readable() && readWidth >= 1 && readHeight >= 1) {
      if (readWidth <= GFX_MAX_WINDOW_SIDE && readHeight <= GFX_MAX_WINDOW_SIDE) {
        const size: i32 = readWidth * readHeight * 4
        const pixels = new Array<u8>(size)
        target.read(pixels).orReturn()
        app.pixels = pixels
      }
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
  /** What the window's safe area answered last, made once so a turn allocates nothing. */
  edges: i32[]

  /** A pump that has read no event. */
  constructor() {
    this.events = 0
    this.displayChanged = false
    this.edges = [0, 0, 0, 0]
  }

  /**
   * Drains the device's errors into `message`, made once before the first
   * frame.
   *
   * @returns null, or the loss when the device is lost, else the first error
   */
  drainErrors(gpu: GpuContext, message: u8[]): GpuError | null {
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
   * Reads the device's count of buffers and textures made into `app`.
   *
   * @param gpu the context whose device counted them
   * @param app the app whose `buffersCreated` and `texturesCreated` it sets
   */
  countCreated(gpu: GpuContext, app: App): void {
    const d = gpu.device
    if (d === null) {
      return
    }
    app.buffersCreated = gfxCreatedCount(nishgfx_device_created(d, toU32(NISHGFX_CREATED_BUFFERS)))
    app.texturesCreated = gfxCreatedCount(nishgfx_device_created(d, toU32(NISHGFX_CREATED_TEXTURES)))
  }

  /**
   * Copies the frame's first `draws` uniform slots into `staged`, which the
   * shim takes where a module array does not lend, and writes them.
   */
  writePassUniforms(gpu: GpuContext, kit: GfxPassKit, staged: f32[], draws: i32): void {
    const d = gpu.device
    const u = kit.uniforms
    if (d === null || u === null || draws < 1 || draws > GFX_MAX_DRAWS) {
      return
    }
    const n: i32 = draws * GFX_PASS_SLOT_FLOATS
    for (let i: i32 = 0; i < n && i < toI32(GFX_PASS_UNIFORMS.length) && i < toI32(staged.length); i++) {
      staged[i] = GFX_PASS_UNIFORMS[i]
    }
    // Only the slots the frame took: nothing reads the ones past them.
    nishgfx_queue_write_f32_first(d, u, toU64(0), staged, toU64(staged.length), toU64(toI64(n)))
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
   * Holds the machine's screen saver off until `gpu`'s window closes; offscreen it does nothing.
   *
   * @param gpu the context
   */
  keepAwake(gpu: GpuContext): void {
    const w = gpu.window
    if (w !== null) {
      nishgfx_window_keep_awake(w)
    }
  }

  /**
   * Writes what covers `gpu`'s window into `GFX_SAFE_EDGES`: nothing, when
   * offscreen or when SDL does not say.
   *
   * @param gpu the context
   */
  safeEdges(gpu: GpuContext): void {
    const w = gpu.window
    const edges = this.edges
    const known = w !== null && nishgfx_window_safe_area(w, edges, toU64(edges.length)) === 0
    for (let i: i32 = 0; i < 4 && i < toI32(edges.length) && i < toI32(GFX_SAFE_EDGES.length); i++) {
      GFX_SAFE_EDGES[i] = known ? edges[i] : 0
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
   * @param app the app, whose clock the events' ages count back from
   * @param turn the loop's turn, which a fake clock counts
   * @param opened when the loop began, on the machine's clock
   * @returns true when the window asked to close or a resize failed
   */
  drain(gpu: GpuContext, sched: FrameScheduler, event: i32[], app: App, turn: i32, opened: f64): boolean {
    const w = gpu.window
    if (w === null) {
      this.safeEdges(gpu)
      gfxPlayAudio()
      return false
    }
    // A resize's new height, after its width, and then the event's age.
    const last: i32 = 9
    const time: i32 = 10
    if (time >= toI32(event.length)) {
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
        if (time < toI32(event.length)) {
          // Read at each event: a resize before it, or an earlier round, took time.
          event[time] = gfxEventTime(gfxNow(app, turn, opened) - toF64(event[time]) / toF64(GFX_TIME_FIXED))
        }
        const pushed = gfxPushWindowEvent(event)
        hearText(event)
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
    this.safeEdges(gpu)
    gfxPushMotion()
    if (playLock()) {
      sched.request()
    }
    if (playText()) {
      sched.request()
    }
    gfxPlayRumble()
    gfxPlayAudio()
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
    return this.drainErrors(gpu, message)
  }

  /**
   * Takes the window's next image for the frame's passes to draw into.
   * Without one, as while the window is minimised, they record nothing.
   *
   * @param gpu the context
   * @param target the frame's target
   */
  takeFrame(gpu: GpuContext, target: RenderTarget): void {
    const s = gpu.surface
    const o = target.offscreen
    if (o === null && s !== null) {
      nishgfx_surface_acquire(s)
    }
  }

  /**
   * Settles which format the window's passes draw in: the window's own, or
   * its other sRGB form where a shader asks for it. A program with no shader
   * for the window never asks, because a GPU driver may lack the other form.
   *
   * @param gpu the context
   * @param shaded whether a shader draws into the window
   * @param srgb whether that shader wants the GPU to encode sRGB
   * @returns the format, the window's own when the adapter or the format has
   * no other form, or 0 for a surface no device has configured
   */
  windowFormat(gpu: GpuContext, shaded: boolean, srgb: boolean): i32 {
    const { surface: s, adapter: a } = gpu
    if (s === null) {
      return shaded && srgb && a !== null && nishgfx_adapter_srgb_views(a, 0) !== 0
        ? GFX_WINDOW_OFFSCREEN_SRGB
        : GFX_WINDOW_OFFSCREEN
    }
    if (!shaded || a === null) {
      return toI32(gpu.colorFormat())
    }
    return toI32(nishgfx_surface_srgb(s, a, srgb ? toU32(1) : toU32(0)))
  }

  /**
   * Lets the window's passes draw into `target` through its sRGB form.
   *
   * @param target the turn's target, whose texture is still empty
   */
  windowSrgbViews(target: RenderTarget): void {
    const offscreen = target.offscreen
    if (offscreen !== null) {
      nishgfx_offscreen_srgb_views(offscreen)
    }
  }

  /**
   * Records and submits the frame into `target`'s texture: through the scene, one draw of the upscale and then
   * the overlay's runs, unstyled; without it the framebuffer when one is
   * presented and then one instanced draw a run. It calls the shim as
   * RenderPass does, with nothing to box.
   *
   * @param gpu the context
   * @param target the frame's target, whose texture this takes unless `over`: with none to take it records nothing
   * @param over whether the frame's own passes drew into the window, so that this one draws over them
   * @param pipeline the pass's pipeline
   * @param group its bind group 0
   * @param upscale whether the pass is dynamic resolution's upscale
   * @param instances the ring buffer
   * @param offset the byte offset of this frame's part
   * @param partBytes the bytes of one part
   * @param framebuffer whether the frame presents the framebuffer
   * @param overlayPipeline the window's sprite pipeline, which the upscale's overlay draws with
   * @param overlayGroup its group 0, with a camera of scale 1
   * @param from the overlay's first run, drawn after the upscale
   * @param to one past the overlay's last run
   */
  present(
    gpu: GpuContext,
    target: RenderTarget,
    over: boolean,
    pipeline: RenderPipeline,
    group: BindGroup,
    upscale: boolean,
    instances: Buffer,
    offset: i32,
    partBytes: i32,
    framebuffer: boolean,
    overlayPipeline: RenderPipeline,
    overlayGroup: BindGroup,
    from: i32,
    to: i32
  ): void {
    const d = gpu.device
    const o = target.offscreen
    const s = gpu.surface
    let view: NishGfxView | null = null
    if (o !== null) {
      view = nishgfx_offscreen_view(o)
    } else if (s !== null) {
      view = over ? nishgfx_surface_frame(s) : nishgfx_surface_acquire(s)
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
      : nishgfx_pass_begin(
          e,
          view,
          over ? toU32(1) : toU32(0),
          GFX_FRAME[0],
          GFX_FRAME[1],
          GFX_FRAME[2],
          GFX_FRAME[3]
        )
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
        // One instanced draw a run.
        for (let k: i32 = toI32(0); k < GFX_RUNS[0] && k < GFX_MAX_SPRITES; k++) {
          const at: i32 = toI32(1) + 3 * k
          if (at + 2 < toI32(GFX_RUNS.length)) {
            const texture = GFX_RUNS[at]
            const first = GFX_RUNS[at + 1]
            const n = GFX_RUNS[at + 2]
            if (gfxRunDrawable(texture, first, n) && first >= 0 && n > 0) {
              nishgfx_pass_draw(p, toU32(GFX_QUAD_VERTICES), toU32(n), toU32(GFX_NO_VERTEX), toU32(first))
            }
          }
        }
      }
      const op = overlayPipeline.pipeline
      const og = overlayGroup.group
      if (upscale && from < to && b !== null && op !== null && og !== null && offset >= 0 && partBytes >= 1) {
        nishgfx_pass_set_pipeline(p, op)
        nishgfx_pass_set_bind_group(p, 0, og)
        nishgfx_pass_set_vertex_buffer(p, 0, b, toU64(offset), toU64(partBytes))
        // One instanced draw a run.
        for (let k: i32 = toI32(0); k < to && k < GFX_RUNS[0] && k < GFX_MAX_SPRITES; k++) {
          const at: i32 = toI32(1) + 3 * k
          if (k >= from && at + 2 < toI32(GFX_RUNS.length)) {
            const texture = GFX_RUNS[at]
            const first = GFX_RUNS[at + 1]
            const n = GFX_RUNS[at + 2]
            if (gfxRunDrawable(texture, first, n) && first >= 0 && n > 0) {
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
   * stays past the corner, or kept when the scene hook drew into it: the
   * framebuffer when one is presented, then one instanced draw a run before
   * the overlay.
   *
   * @param gpu the context
   * @param scenePipeline the sprites' pipeline
   * @param instances the ring buffer
   * @param offset the byte offset of this frame's part
   * @param partBytes the bytes of one part
   * @param framebuffer whether the frame presents the framebuffer
   * @param keep whether to keep what the scene hook drew rather than clear
   * @param to one past the last run drawn into the scene
   */
  record(
    gpu: GpuContext,
    scenePipeline: GfxScenePipeline,
    instances: Buffer,
    offset: i32,
    partBytes: i32,
    framebuffer: boolean,
    keep: boolean,
    to: i32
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
    const pass = nishgfx_pass_begin(
      e,
      v,
      keep ? 1 : 0,
      GFX_FRAME[0],
      GFX_FRAME[1],
      GFX_FRAME[2],
      GFX_FRAME[3]
    )
    if (pass !== null) {
      nishgfx_pass_set_pipeline(pass, p)
      nishgfx_pass_set_bind_group(pass, 0, g)
      nishgfx_pass_set_vertex_buffer(pass, 0, b, toU64(offset), toU64(partBytes))
      if (framebuffer) {
        nishgfx_pass_draw(pass, toU32(GFX_QUAD_VERTICES), toU32(1), toU32(0), toU32(GFX_MAX_SPRITES))
      }
      // One instanced draw a run.
      for (let k: i32 = toI32(0); k < to && k < GFX_RUNS[0] && k < GFX_MAX_SPRITES; k++) {
        const at: i32 = toI32(1) + 3 * k
        if (at + 2 < toI32(GFX_RUNS.length)) {
          const texture = GFX_RUNS[at]
          const first = GFX_RUNS[at + 1]
          const n = GFX_RUNS[at + 2]
          if (gfxRunDrawable(texture, first, n) && first >= 0 && n > 0) {
            nishgfx_pass_draw(pass, toU32(GFX_QUAD_VERTICES), toU32(n), toU32(GFX_NO_VERTEX), toU32(first))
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

/** The pass groups cached, each for one set of what a draw binds. */
const GFX_PASS_GROUPS: i32 = 16

/**
 * The pass groups' keys: the targets bound at 1, 2 and 3, the storage bound
 * at 6, the target whose depth is bound at 8 and the images bound at 10 to
 * 13, packed as a command packs them, for each of `GFX_PASS_GROUPS` cached
 * groups (-2 for an empty one), then the round robin's last slot.
 */
const GFX_PASS_GROUP_KEYS = new Int32Array(97)

/** The ints of one cached group's key in `GFX_PASS_GROUP_KEYS`. */
const GFX_PASS_GROUP_KEY_INTS: i32 = 6

/** `GFX_PASS_GROUP_KEYS`'s slot of the group the last miss took. */
const GFX_PASS_GROUP_CURSOR: i32 = 96
// The first float of the last command, `(GFX_MAX_COMMANDS - 1) *
// GFX_COMMAND_FLOATS`, spelled out: the prover folds a literal, not a
// product of imported constants.
const GFX_PASS_LAST_COMMAND: i32 = 24564

/** The bytes from one pass uniform slot to the next, WebGPU's offset step. */
const GFX_PASS_SLOT_BYTES: i32 = 256

/** The bytes of the pass uniform buffer: one slot a draw. */
const GFX_PASS_UNIFORM_BUFFER_BYTES: i32 = 131072

/** The bytes of binding 7's block, `GFX_FRAME_UNIFORM_FLOATS` floats. */
const GFX_PASS_FRAME_BYTES: i32 = 1024

/** The binding `WGSL_SKIN` of `nish/gfx/skin` reads its joints at. */
const GFX_JOINT_BINDING: i32 = 15

/** The bytes of binding 15's block, `GFX_MAX_JOINTS` joints of `GFX_SKIN_JOINT_FLOATS` floats. */
const GFX_PASS_JOINT_BYTES: i32 = 49152

/** The floats of the pass uniform buffer, staged to be written. */
const GFX_PASS_UNIFORM_FLOATS: i32 = 32768

/** WebGPU's copy-destination usage bit, which a buffer the queue writes needs. */
const GFX_PASS_COPY_DST: i32 = 0x08

/** The bytes of one draw's uniform block, binding 4's size. */
const GFX_PASS_BLOCK_BYTES: i32 = 128

/** The bytes of the placeholder storage a draw with no `gfxStorageBind` reads at binding 6. */
const GFX_PASS_PLACEHOLDER_STORAGE_BYTES: i32 = 256

/** Why a compute shader is dead in a game that declared no storage. */
const GFX_COMPUTE_NO_STORAGE: string = "a compute shader needs at least one gfxStorage the device made"

/** Why a compute shader is dead in a game with no scene or post hook. */
const GFX_COMPUTE_NO_PASSES: string = "a compute shader needs a scene or post hook"

/**
 * What a pass into `GFX_TARGET_WINDOW` draws into: the format of the view of
 * the window's texture it writes, 0 before the runner has asked for one, and
 * the samples a pixel holds. A shader of `GFX_FORMAT_WINDOW` is built for both.
 */
const GFX_WINDOW_VIEW = new Int32Array(2)

/** The format an offscreen frame's window passes write: `RGBA8Unorm`. */
const GFX_WINDOW_OFFSCREEN: i32 = 0x16

/** `GFX_WINDOW_OFFSCREEN`'s sRGB view: `RGBA8UnormSrgb`. */
const GFX_WINDOW_OFFSCREEN_SRGB: i32 = 0x17

/** Whether the GPU encodes sRGB as it writes `format`, a window's format. */
const windowEncodes = (format: i32): boolean =>
  format === GFX_WINDOW_OFFSCREEN_SRGB || format === GFX_FORMAT_BGRA8_SRGB

/** Whether setup declared a shader that draws into the window. */
const windowShaded = (): boolean => {
  for (let i: i32 = 0; i < GFX_MAX_SHADERS; i++) {
    if (shaderInt(i, toI32(2)) === GFX_FORMAT_WINDOW) {
      return true
    }
  }
  return false
}

/** The window's depth format in a pass, or 0 for a window with none. */
const windowDepthFormat = (): i32 => toI32(GFX_PASS_STATE[GFX_PASS_WINDOW_DEPTH_AT])

/** Empties every cached pass group, for targets made again. */
const gfxPassForgetGroups = (): void => {
  for (let i: i32 = 0; i < GFX_PASS_GROUP_CURSOR && i < toI32(GFX_PASS_GROUP_KEYS.length); i++) {
    GFX_PASS_GROUP_KEYS[i] = -2
  }
  if (GFX_PASS_GROUP_CURSOR < toI32(GFX_PASS_GROUP_KEYS.length)) {
    GFX_PASS_GROUP_KEYS[GFX_PASS_GROUP_CURSOR] = -1
  }
}

/** Declared target `i`'s depth format, or 0 for one with no depth attachment, which the scene never has. */
const targetDepthFormat = (i: i32): i32 => {
  if (i === GFX_TARGET_WINDOW) {
    return windowDepthFormat()
  }
  if (!gfxPassTargetMade(true, i)) {
    return 0
  }
  const format: u32 = gfxPassTargetU32(i, toI32(4))
  if (format === toU32(GFX_FORMAT_DEPTH24)) {
    return GFX_FORMAT_DEPTH24
  }
  return format === toU32(GFX_FORMAT_DEPTH32F) ? GFX_FORMAT_DEPTH32F : toI32(0)
}

/** Whether any declared target of `samples` a pixel carries a depth attachment of `format`. */
const anyTargetHasDepth = (format: i32, samples: i32): boolean => {
  let any = false
  for (let i: i32 = 0; !any && i < GFX_MAX_TARGETS; i++) {
    any = targetDepthFormat(i) === format && targetSampleCount(i) === samples
  }
  return any
}

/** Int `field` of shader `i`'s `GFX_PASS_SHADERS` row, of either sign, or 0 for one never declared. */
const shaderBits = (i: i32, field: i32): i32 => {
  if (i < 0 || i >= GFX_MAX_SHADERS || field < 0 || field >= GFX_SHADER_INTS) {
    return 0
  }
  const at: i32 = i * GFX_SHADER_INTS + field
  if (toF64(i) >= GFX_PASS_STATE[GFX_PASS_SHADERS_AT] || at < 0 || at >= toI32(GFX_PASS_SHADERS.length)) {
    return 0
  }
  return GFX_PASS_SHADERS[at]
}

/** Int `field` of shader `i`'s `GFX_PASS_SHADERS` row, or 0 for one never declared or a value below 0. */
const shaderInt = (i: i32, field: i32): i32 => {
  const value: i32 = shaderBits(i, field)
  return value < 0 ? toI32(0) : value
}

/** The first shader declared with shader `i`'s WGSL, whose module the shaders of that source share. */
const shaderSlot = (i: i32): i32 => {
  const start: i32 = shaderInt(i, toI32(0))
  const end: i32 = shaderInt(i, toI32(1))
  for (let slot: i32 = 0; slot < i && slot < GFX_MAX_SHADERS; slot++) {
    if (shaderInt(slot, toI32(0)) === start && shaderInt(slot, toI32(1)) === end) {
      return slot
    }
  }
  return i < 0 ? toI32(0) : i
}

/**
 * One shader's compiled WGSL, which its pipelines are built from. The shim
 * keeps the module of a slot, so shaders of one source compile it once.
 */
class GfxPassModule {
  /** The module, or null for a shader with none. */
  readonly module: NishGfxShader | null
  /** Whether every pipeline asked of it so far built with every setting it was given. */
  sound: boolean

  /**
   * Compiles shader `i`'s source, or takes the module an earlier shader of
   * the same source left.
   *
   * @param gpu the context
   * @param i the shader's id
   */
  constructor(gpu: GpuContext, i: i32) {
    const d = gpu.device
    const source: string = gfxPassShaderSource(i)
    this.module =
      d !== null && i >= 0 && toF64(i) < GFX_PASS_STATE[GFX_PASS_SHADERS_AT] && source.indexOf("\u0000") < 0
        ? nishgfx_shader_shared(d, toU32(shaderSlot(i)), source)
        : null
    this.sound = true
  }

  /** Releases this shader's hold on the module. */
  [Symbol.dispose](): void {
    const module = this.module
    if (module !== null) {
      nishgfx_shader_release(module)
    }
  }
}

/** One of a shader's pipelines, built from its `GFX_PASS_SHADERS` row and its attributes. */
class GfxPassBuilt {
  /** The pipeline, or null when the shader has no such one or it did not build. */
  readonly pipeline: NishGfxPipeline | null

  /**
   * Builds the pipeline of shader `i`: its layout, blend, culled faces,
   * strides, attributes and depth state. A shader that uses no depth names
   * the attachment of a target that has one, and neither tests nor writes it.
   *
   * @param gpu the context
   * @param source the shader's module
   * @param i the shader's id
   * @param on whether the shader has this pipeline
   * @param depth the depth format of the targets it draws into, or 0 for a target with none
   */
  constructor(gpu: GpuContext, source: GfxPassModule, i: i32, on: boolean, depth: i32) {
    const d = gpu.device
    const module = source.module
    const vertex: string = gfxPassShaderEntry(i, false)
    const fragment: string = gfxPassShaderEntry(i, true)
    // nishgfx_pipeline_create frees the builder, whether or not it builds; a
    // setting it refuses fails the shader.
    const window: boolean = shaderInt(i, toI32(2)) === GFX_FORMAT_WINDOW
    const format: i32 = window ? GFX_WINDOW_VIEW[0] : shaderInt(i, toI32(2))
    const samples: i32 = window ? GFX_WINDOW_VIEW[1] : shaderInt(i, GFX_SHADER_SAMPLES_AT)
    const desc: NishGfxPipelineDesc | null =
      on && module !== null && vertex.indexOf("\u0000") < 0 && fragment.indexOf("\u0000") < 0
        ? nishgfx_pipeline_desc_new(
            module,
            vertex,
            fragment,
            toU32(format),
            toU64(shaderInt(i, GFX_SHADER_LAYOUT_AT))
          )
        : null
    let set = true
    if (d !== null && desc !== null) {
      set = nishgfx_pipeline_desc_pass_layout(desc, d) === 0
      set = nishgfx_pipeline_desc_samples(desc, toU32(samples)) === 0 && set
      set = nishgfx_pipeline_desc_blend(desc, toU32(shaderInt(i, toI32(4)))) === 0 && set
      set = nishgfx_pipeline_desc_cull(desc, toU32(shaderInt(i, GFX_SHADER_CULL_AT))) === 0 && set
      const stride: i32 = shaderInt(i, GFX_SHADER_LAYOUT_AT + 1)
      if (stride > 0) {
        set = nishgfx_pipeline_desc_instances(desc, toU64(stride)) === 0 && set
      }
      const count: i32 = shaderInt(i, GFX_SHADER_LAYOUT_AT + 2)
      for (let a: i32 = 0; a < count && a < GFX_MAX_ATTRIBUTES; a++) {
        const kind: i32 = attributeInt(i, a, toI32(0))
        const offset: i32 = attributeInt(i, a, toI32(1))
        const location: i32 = attributeInt(i, a, toI32(2))
        const status: i32 =
          attributeInt(i, a, toI32(3)) === 0
            ? nishgfx_pipeline_desc_attribute(desc, toU32(kind), toU64(offset), toU32(location))
            : nishgfx_pipeline_desc_instance_attribute(desc, toU32(kind), toU64(offset), toU32(location))
        set = status === 0 && set
      }
      if (depth > 0) {
        const uses: boolean = shaderInt(i, GFX_SHADER_DEPTH_AT) !== 0
        set =
          nishgfx_pipeline_desc_depth_state(
            desc,
            toU32(depth),
            toU32(uses ? shaderInt(i, GFX_SHADER_COMPARE_AT) : GFX_COMPARE_ALWAYS),
            toU32(uses ? shaderInt(i, GFX_SHADER_COMPARE_AT + 1) : toI32(0)),
            uses ? shaderBits(i, GFX_SHADER_COMPARE_AT + 2) : toI32(0),
            uses ? bitsToF32(shaderBits(i, GFX_SHADER_COMPARE_AT + 3)) : toF32(0.0)
          ) === 0 && set
      }
    }
    this.pipeline = d !== null && desc !== null ? nishgfx_pipeline_create(d, desc) : null
    const made = this.pipeline
    if (!set || (on && made === null)) {
      source.sound = false
    }
  }

  /**
   * Sets the pipeline on `run`'s pass.
   *
   * @param run the pass being recorded
   * @returns whether there was one to set
   */
  setOn(run: GfxPassRun): boolean {
    const pass = run.pass
    const p = this.pipeline
    if (pass === null || p === null) {
      return false
    }
    nishgfx_pass_set_pipeline(pass, p)
    return true
  }

  /** Releases the pipeline. */
  [Symbol.dispose](): void {
    const p = this.pipeline
    if (p !== null) {
      nishgfx_pipeline_release(p)
    }
  }
}

/** Int `field` of attribute `a` of shader `i` in `GFX_MESH_ATTRIBUTES`, or 0 for one outside it or below 0. */
const attributeInt = (i: i32, a: i32, field: i32): i32 => {
  if (
    i < 0 ||
    i >= GFX_MAX_SHADERS ||
    a < 0 ||
    a >= GFX_MAX_ATTRIBUTES ||
    field < 0 ||
    field >= GFX_ATTRIBUTE_INTS
  ) {
    return 0
  }
  const at: i32 = (i * GFX_MAX_ATTRIBUTES + a) * GFX_ATTRIBUTE_INTS + field
  if (at < 0 || at >= toI32(GFX_MESH_ATTRIBUTES.length)) {
    return 0
  }
  const value: i32 = GFX_MESH_ATTRIBUTES[at]
  return value < 0 ? toI32(0) : value
}

/**
 * One shader's pipelines in the pass layout, built once before the first
 * frame, one per depth format of the targets it draws into. A shader that
 * uses depth has the one of its own format. One that does not has one for a
 * target with no depth, and one for each format some target of its sample
 * count was declared with. A shader of the window has the one the window's
 * depth asks for. WGSL the device refuses, or a pipeline it does not make,
 * marks the shader dead with the device's first message: it is never bound.
 */
class GfxPassPipeline {
  /** The module the pipelines are built from, first so that it closes after them. */
  readonly source: GfxPassModule
  /** The pipeline for a target with no depth. */
  readonly pipeline: GfxPassBuilt
  /** The pipeline for a target with a `GFX_FORMAT_DEPTH24` depth. */
  readonly depth24: GfxPassBuilt
  /** The pipeline for a target with a `GFX_FORMAT_DEPTH32F` depth. */
  readonly depth32: GfxPassBuilt
  /** Whether the shader built and its pipelines may be bound. */
  usable: boolean

  /**
   * Builds shader `i`'s pipelines when a game declared it, and records whether it built.
   *
   * @param gpu the context
   * @param source the shader's module, which the pipelines own
   * @param i the shader's id
   * @param message the bytes a device error is drained into
   */
  constructor(gpu: GpuContext, source: GfxPassModule, i: i32, message: u8[]) {
    const d = gpu.device
    const declared: boolean = d !== null && i >= 0 && toF64(i) < GFX_PASS_STATE[GFX_PASS_SHADERS_AT]
    const own: i32 = declared ? shaderInt(i, GFX_SHADER_DEPTH_AT) : toI32(0)
    const window: boolean = declared && shaderInt(i, toI32(2)) === GFX_FORMAT_WINDOW
    const samples: i32 = shaderInt(i, GFX_SHADER_SAMPLES_AT)
    const flat: boolean = own === 0
    const on0: boolean = flat && (!window || windowDepthFormat() === 0)
    const on24: boolean = window
      ? (flat || own === GFX_FORMAT_DEPTH24) && windowDepthFormat() === GFX_FORMAT_DEPTH24
      : own === GFX_FORMAT_DEPTH24 || (flat && anyTargetHasDepth(GFX_FORMAT_DEPTH24, samples))
    const on32: boolean = window
      ? (flat || own === GFX_FORMAT_DEPTH32F) && windowDepthFormat() === GFX_FORMAT_DEPTH32F
      : own === GFX_FORMAT_DEPTH32F || (flat && anyTargetHasDepth(GFX_FORMAT_DEPTH32F, samples))
    this.source = source
    this.pipeline = new GfxPassBuilt(gpu, source, i, on0, toI32(0))
    this.depth24 = new GfxPassBuilt(gpu, source, i, on24, GFX_FORMAT_DEPTH24)
    this.depth32 = new GfxPassBuilt(gpu, source, i, on32, GFX_FORMAT_DEPTH32F)
    let built = false
    if (d !== null && declared) {
      gpu.poll()
      if (toI32(message.length) > 0) {
        message[0] = 0
      }
      // The first error is this shader's: its message is kept before the
      // rest are drained into the same bytes.
      let kind = nishgfx_error_next(d, message, toU64(message.length))
      built = kind === NISHGFX_ERROR_NONE && source.sound
      gfxPassShaderBuilt(i, built, message)
      while (kind !== NISHGFX_ERROR_NONE) {
        kind = nishgfx_error_next(d, message, toU64(message.length))
      }
    }
    this.usable = built
  }

  /**
   * Sets the pipeline on `run`'s pass: the one for the depth
   * format of the pass's target.
   *
   * @param run the pass being recorded
   * @returns whether it was set: false for a shader that did not build, or
   *   that has no pipeline for the pass's target
   */
  setOn(run: GfxPassRun): boolean {
    if (!this.usable) {
      return false
    }
    if (run.depth === GFX_FORMAT_DEPTH24) {
      return this.depth24.setOn(run)
    }
    return run.depth === GFX_FORMAT_DEPTH32F ? this.depth32.setOn(run) : this.pipeline.setOn(run)
  }

  [Symbol.dispose](): void {
    // Each pipeline releases its own, and then the module does.
  }
}

/**
 * The pipelines of the shaders a game declared in `App.setup`, built once
 * before the first frame, one field a shader so that a frame reads one
 * without an array.
 */
class GfxPassShaders {
  /** Shader 0's pipeline. */
  readonly p0: GfxPassPipeline
  /** Shader 1's pipeline. */
  readonly p1: GfxPassPipeline
  /** Shader 2's pipeline. */
  readonly p2: GfxPassPipeline
  /** Shader 3's pipeline. */
  readonly p3: GfxPassPipeline
  /** Shader 4's pipeline. */
  readonly p4: GfxPassPipeline
  /** Shader 5's pipeline. */
  readonly p5: GfxPassPipeline
  /** Shader 6's pipeline. */
  readonly p6: GfxPassPipeline
  /** Shader 7's pipeline. */
  readonly p7: GfxPassPipeline
  /** Shader 8's pipeline. */
  readonly p8: GfxPassPipeline
  /** Shader 9's pipeline. */
  readonly p9: GfxPassPipeline
  /** Shader 10's pipeline. */
  readonly p10: GfxPassPipeline
  /** Shader 11's pipeline. */
  readonly p11: GfxPassPipeline
  /** Shader 12's pipeline. */
  readonly p12: GfxPassPipeline
  /** Shader 13's pipeline. */
  readonly p13: GfxPassPipeline
  /** Shader 14's pipeline. */
  readonly p14: GfxPassPipeline
  /** Shader 15's pipeline. */
  readonly p15: GfxPassPipeline
  /** Shader 16's pipeline. */
  readonly p16: GfxPassPipeline
  /** Shader 17's pipeline. */
  readonly p17: GfxPassPipeline
  /** Shader 18's pipeline. */
  readonly p18: GfxPassPipeline
  /** Shader 19's pipeline. */
  readonly p19: GfxPassPipeline
  /** Shader 20's pipeline. */
  readonly p20: GfxPassPipeline
  /** Shader 21's pipeline. */
  readonly p21: GfxPassPipeline
  /** Shader 22's pipeline. */
  readonly p22: GfxPassPipeline
  /** Shader 23's pipeline. */
  readonly p23: GfxPassPipeline
  /** Shader 24's pipeline. */
  readonly p24: GfxPassPipeline
  /** Shader 25's pipeline. */
  readonly p25: GfxPassPipeline
  /** Shader 26's pipeline. */
  readonly p26: GfxPassPipeline
  /** Shader 27's pipeline. */
  readonly p27: GfxPassPipeline
  /** Shader 28's pipeline. */
  readonly p28: GfxPassPipeline
  /** Shader 29's pipeline. */
  readonly p29: GfxPassPipeline
  /** Shader 30's pipeline. */
  readonly p30: GfxPassPipeline
  /** Shader 31's pipeline. */
  readonly p31: GfxPassPipeline

  /**
   * Builds every declared shader's pipeline.
   *
   * @param gpu the context
   * @param message the bytes a device error is drained into
   */
  constructor(gpu: GpuContext, message: u8[]) {
    this.p0 = new GfxPassPipeline(gpu, new GfxPassModule(gpu, toI32(0)), toI32(0), message)
    this.p1 = new GfxPassPipeline(gpu, new GfxPassModule(gpu, toI32(1)), toI32(1), message)
    this.p2 = new GfxPassPipeline(gpu, new GfxPassModule(gpu, toI32(2)), toI32(2), message)
    this.p3 = new GfxPassPipeline(gpu, new GfxPassModule(gpu, toI32(3)), toI32(3), message)
    this.p4 = new GfxPassPipeline(gpu, new GfxPassModule(gpu, toI32(4)), toI32(4), message)
    this.p5 = new GfxPassPipeline(gpu, new GfxPassModule(gpu, toI32(5)), toI32(5), message)
    this.p6 = new GfxPassPipeline(gpu, new GfxPassModule(gpu, toI32(6)), toI32(6), message)
    this.p7 = new GfxPassPipeline(gpu, new GfxPassModule(gpu, toI32(7)), toI32(7), message)
    this.p8 = new GfxPassPipeline(gpu, new GfxPassModule(gpu, toI32(8)), toI32(8), message)
    this.p9 = new GfxPassPipeline(gpu, new GfxPassModule(gpu, toI32(9)), toI32(9), message)
    this.p10 = new GfxPassPipeline(gpu, new GfxPassModule(gpu, toI32(10)), toI32(10), message)
    this.p11 = new GfxPassPipeline(gpu, new GfxPassModule(gpu, toI32(11)), toI32(11), message)
    this.p12 = new GfxPassPipeline(gpu, new GfxPassModule(gpu, toI32(12)), toI32(12), message)
    this.p13 = new GfxPassPipeline(gpu, new GfxPassModule(gpu, toI32(13)), toI32(13), message)
    this.p14 = new GfxPassPipeline(gpu, new GfxPassModule(gpu, toI32(14)), toI32(14), message)
    this.p15 = new GfxPassPipeline(gpu, new GfxPassModule(gpu, toI32(15)), toI32(15), message)
    this.p16 = new GfxPassPipeline(gpu, new GfxPassModule(gpu, toI32(16)), toI32(16), message)
    this.p17 = new GfxPassPipeline(gpu, new GfxPassModule(gpu, toI32(17)), toI32(17), message)
    this.p18 = new GfxPassPipeline(gpu, new GfxPassModule(gpu, toI32(18)), toI32(18), message)
    this.p19 = new GfxPassPipeline(gpu, new GfxPassModule(gpu, toI32(19)), toI32(19), message)
    this.p20 = new GfxPassPipeline(gpu, new GfxPassModule(gpu, toI32(20)), toI32(20), message)
    this.p21 = new GfxPassPipeline(gpu, new GfxPassModule(gpu, toI32(21)), toI32(21), message)
    this.p22 = new GfxPassPipeline(gpu, new GfxPassModule(gpu, toI32(22)), toI32(22), message)
    this.p23 = new GfxPassPipeline(gpu, new GfxPassModule(gpu, toI32(23)), toI32(23), message)
    this.p24 = new GfxPassPipeline(gpu, new GfxPassModule(gpu, toI32(24)), toI32(24), message)
    this.p25 = new GfxPassPipeline(gpu, new GfxPassModule(gpu, toI32(25)), toI32(25), message)
    this.p26 = new GfxPassPipeline(gpu, new GfxPassModule(gpu, toI32(26)), toI32(26), message)
    this.p27 = new GfxPassPipeline(gpu, new GfxPassModule(gpu, toI32(27)), toI32(27), message)
    this.p28 = new GfxPassPipeline(gpu, new GfxPassModule(gpu, toI32(28)), toI32(28), message)
    this.p29 = new GfxPassPipeline(gpu, new GfxPassModule(gpu, toI32(29)), toI32(29), message)
    this.p30 = new GfxPassPipeline(gpu, new GfxPassModule(gpu, toI32(30)), toI32(30), message)
    this.p31 = new GfxPassPipeline(gpu, new GfxPassModule(gpu, toI32(31)), toI32(31), message)
    // Each shader holds its own reference by now, so the slots are emptied.
    const d = gpu.device
    if (d !== null) {
      nishgfx_shader_shared_clear(d)
    }
  }

  /**
   * Whether shader `i` built.
   *
   * @param i the shader's id
   * @returns true when its pipeline may be bound
   */
  usable(i: i32): boolean {
    if (i === 0) {
      return this.p0.usable
    }
    if (i === 1) {
      return this.p1.usable
    }
    if (i === 2) {
      return this.p2.usable
    }
    if (i === 3) {
      return this.p3.usable
    }
    if (i === 4) {
      return this.p4.usable
    }
    if (i === 5) {
      return this.p5.usable
    }
    if (i === 6) {
      return this.p6.usable
    }
    if (i === 7) {
      return this.p7.usable
    }
    if (i === 8) {
      return this.p8.usable
    }
    if (i === 9) {
      return this.p9.usable
    }
    if (i === 10) {
      return this.p10.usable
    }
    if (i === 11) {
      return this.p11.usable
    }
    if (i === 12) {
      return this.p12.usable
    }
    if (i === 13) {
      return this.p13.usable
    }
    if (i === 14) {
      return this.p14.usable
    }
    if (i === 15) {
      return this.p15.usable
    }
    if (i === 16) {
      return this.p16.usable
    }
    if (i === 17) {
      return this.p17.usable
    }
    if (i === 18) {
      return this.p18.usable
    }
    if (i === 19) {
      return this.p19.usable
    }
    if (i === 20) {
      return this.p20.usable
    }
    if (i === 21) {
      return this.p21.usable
    }
    if (i === 22) {
      return this.p22.usable
    }
    if (i === 23) {
      return this.p23.usable
    }
    if (i === 24) {
      return this.p24.usable
    }
    if (i === 25) {
      return this.p25.usable
    }
    if (i === 26) {
      return this.p26.usable
    }
    if (i === 27) {
      return this.p27.usable
    }
    if (i === 28) {
      return this.p28.usable
    }
    if (i === 29) {
      return this.p29.usable
    }
    if (i === 30) {
      return this.p30.usable
    }
    if (i === 31) {
      return this.p31.usable
    }
    return false
  }

  /**
   * Sets shader `i`'s pipeline on `run`'s pass.
   *
   * @param i the shader's id
   * @param run the pass being recorded
   * @returns whether it was set
   */
  setOn(i: i32, run: GfxPassRun): boolean {
    if (i === 0) {
      return this.p0.setOn(run)
    }
    if (i === 1) {
      return this.p1.setOn(run)
    }
    if (i === 2) {
      return this.p2.setOn(run)
    }
    if (i === 3) {
      return this.p3.setOn(run)
    }
    if (i === 4) {
      return this.p4.setOn(run)
    }
    if (i === 5) {
      return this.p5.setOn(run)
    }
    if (i === 6) {
      return this.p6.setOn(run)
    }
    if (i === 7) {
      return this.p7.setOn(run)
    }
    if (i === 8) {
      return this.p8.setOn(run)
    }
    if (i === 9) {
      return this.p9.setOn(run)
    }
    if (i === 10) {
      return this.p10.setOn(run)
    }
    if (i === 11) {
      return this.p11.setOn(run)
    }
    if (i === 12) {
      return this.p12.setOn(run)
    }
    if (i === 13) {
      return this.p13.setOn(run)
    }
    if (i === 14) {
      return this.p14.setOn(run)
    }
    if (i === 15) {
      return this.p15.setOn(run)
    }
    if (i === 16) {
      return this.p16.setOn(run)
    }
    if (i === 17) {
      return this.p17.setOn(run)
    }
    if (i === 18) {
      return this.p18.setOn(run)
    }
    if (i === 19) {
      return this.p19.setOn(run)
    }
    if (i === 20) {
      return this.p20.setOn(run)
    }
    if (i === 21) {
      return this.p21.setOn(run)
    }
    if (i === 22) {
      return this.p22.setOn(run)
    }
    if (i === 23) {
      return this.p23.setOn(run)
    }
    if (i === 24) {
      return this.p24.setOn(run)
    }
    if (i === 25) {
      return this.p25.setOn(run)
    }
    if (i === 26) {
      return this.p26.setOn(run)
    }
    if (i === 27) {
      return this.p27.setOn(run)
    }
    if (i === 28) {
      return this.p28.setOn(run)
    }
    if (i === 29) {
      return this.p29.setOn(run)
    }
    if (i === 30) {
      return this.p30.setOn(run)
    }
    if (i === 31) {
      return this.p31.setOn(run)
    }
    return false
  }

  [Symbol.dispose](): void {
    // Each pipeline releases its own.
  }
}

/** Whether target `i` was declared, with sides of 1 or more and a format. */
const gfxPassTargetMade = (on: boolean, i: i32): boolean => {
  if (!on || i < 0 || i >= GFX_MAX_TARGETS || toF64(i) >= GFX_PASS_STATE[GFX_PASS_TARGETS_AT]) {
    return false
  }
  const at: i32 = i * GFX_TARGET_FLOATS
  if (at + 3 >= toI32(GFX_PASS_TARGETS.length)) {
    return false
  }
  return GFX_PASS_TARGETS[at] >= 1.0 && GFX_PASS_TARGETS[at + 1] >= 1.0 && GFX_PASS_TARGETS[at + 3] >= 0.0
}

/** Field `field` of target `i`'s `GFX_PASS_TARGETS` record, as a `u32`. */
const gfxPassTargetU32 = (i: i32, field: i32): u32 => {
  if (i < 0 || i >= GFX_MAX_TARGETS || field < 0 || field >= GFX_TARGET_FLOATS) {
    return toU32(0)
  }
  const at: i32 = i * GFX_TARGET_FLOATS + field
  if (at >= toI32(GFX_PASS_TARGETS.length) || !(GFX_PASS_TARGETS[at] >= 0.0)) {
    return toU32(0)
  }
  return toU32(GFX_PASS_TARGETS[at])
}

/** Whether target `i` has no colour, so no draw reads it and no frame shows it. */
const targetColorless = (i: i32): boolean => gfxPassTargetU32(i, 3) === toU32(GFX_FORMAT_NONE)

/** The samples a pixel of target `i` holds: 4 or 1, and the scene's is always 1. */
const targetSampleCount = (i: i32): i32 => (gfxPassTargetU32(i, 6) === toU32(4) ? toI32(4) : toI32(1))

/** Whether target `i`'s depth can be bound at 8: a depth format, declared sampled, of one sample a pixel. */
const targetDepthSampled = (i: i32): boolean =>
  gfxPassTargetMade(true, i) &&
  targetDepthFormat(i) !== 0 &&
  gfxPassTargetU32(i, 5) !== toU32(0) &&
  targetSampleCount(i) === 1

/**
 * Whether the pipeline shader `shader`'s row describes fits a pass
 * into target `target`: the target's own depth format or no depth at all, a
 * colour format exactly when the target has a colour, and the target's own
 * samples a pixel. A shader of `GFX_FORMAT_WINDOW` fits the window alone, and
 * no other shader fits it.
 */
const shaderFits = (shader: i32, target: i32): boolean => {
  const depth: i32 = shaderInt(shader, GFX_SHADER_DEPTH_AT)
  const format: i32 = shaderInt(shader, toI32(2))
  if (depth !== 0 && depth !== targetDepthFormat(target)) {
    return false
  }
  if (target === GFX_TARGET_WINDOW || format === GFX_FORMAT_WINDOW) {
    return target === GFX_TARGET_WINDOW && format === GFX_FORMAT_WINDOW
  }
  return (
    (format === GFX_FORMAT_NONE) === targetColorless(target) &&
    shaderInt(shader, GFX_SHADER_SAMPLES_AT) === targetSampleCount(target)
  )
}

/** The targets a game declared, made once and resized with the window. */
class GfxPassTargets {
  /** Target 0. */
  readonly o0: NishGfxOffscreen | null
  /** Target 1. */
  readonly o1: NishGfxOffscreen | null
  /** Target 2. */
  readonly o2: NishGfxOffscreen | null
  /** Target 3. */
  readonly o3: NishGfxOffscreen | null
  /** Target 4. */
  readonly o4: NishGfxOffscreen | null
  /** Target 5. */
  readonly o5: NishGfxOffscreen | null
  /** Target 6. */
  readonly o6: NishGfxOffscreen | null
  /** Target 7. */
  readonly o7: NishGfxOffscreen | null

  /**
   * Makes every declared target, when `on`, at the size `GFX_PASS_TARGETS`
   * holds now and in its format.
   *
   * @param gpu the context
   * @param on whether the game draws passes
   */
  constructor(gpu: GpuContext, on: boolean) {
    const d = gpu.device
    this.o0 =
      gfxPassTargetMade(on, toI32(0)) && d !== null
        ? nishgfx_offscreen_create_samples(
            d,
            gfxPassTargetU32(toI32(0), toI32(0)),
            gfxPassTargetU32(toI32(0), toI32(1)),
            gfxPassTargetU32(toI32(0), toI32(3)),
            gfxPassTargetU32(toI32(0), toI32(4)),
            gfxPassTargetU32(toI32(0), toI32(5)),
            gfxPassTargetU32(toI32(0), toI32(6))
          )
        : null
    this.o1 =
      gfxPassTargetMade(on, toI32(1)) && d !== null
        ? nishgfx_offscreen_create_samples(
            d,
            gfxPassTargetU32(toI32(1), toI32(0)),
            gfxPassTargetU32(toI32(1), toI32(1)),
            gfxPassTargetU32(toI32(1), toI32(3)),
            gfxPassTargetU32(toI32(1), toI32(4)),
            gfxPassTargetU32(toI32(1), toI32(5)),
            gfxPassTargetU32(toI32(1), toI32(6))
          )
        : null
    this.o2 =
      gfxPassTargetMade(on, toI32(2)) && d !== null
        ? nishgfx_offscreen_create_samples(
            d,
            gfxPassTargetU32(toI32(2), toI32(0)),
            gfxPassTargetU32(toI32(2), toI32(1)),
            gfxPassTargetU32(toI32(2), toI32(3)),
            gfxPassTargetU32(toI32(2), toI32(4)),
            gfxPassTargetU32(toI32(2), toI32(5)),
            gfxPassTargetU32(toI32(2), toI32(6))
          )
        : null
    this.o3 =
      gfxPassTargetMade(on, toI32(3)) && d !== null
        ? nishgfx_offscreen_create_samples(
            d,
            gfxPassTargetU32(toI32(3), toI32(0)),
            gfxPassTargetU32(toI32(3), toI32(1)),
            gfxPassTargetU32(toI32(3), toI32(3)),
            gfxPassTargetU32(toI32(3), toI32(4)),
            gfxPassTargetU32(toI32(3), toI32(5)),
            gfxPassTargetU32(toI32(3), toI32(6))
          )
        : null
    this.o4 =
      gfxPassTargetMade(on, toI32(4)) && d !== null
        ? nishgfx_offscreen_create_samples(
            d,
            gfxPassTargetU32(toI32(4), toI32(0)),
            gfxPassTargetU32(toI32(4), toI32(1)),
            gfxPassTargetU32(toI32(4), toI32(3)),
            gfxPassTargetU32(toI32(4), toI32(4)),
            gfxPassTargetU32(toI32(4), toI32(5)),
            gfxPassTargetU32(toI32(4), toI32(6))
          )
        : null
    this.o5 =
      gfxPassTargetMade(on, toI32(5)) && d !== null
        ? nishgfx_offscreen_create_samples(
            d,
            gfxPassTargetU32(toI32(5), toI32(0)),
            gfxPassTargetU32(toI32(5), toI32(1)),
            gfxPassTargetU32(toI32(5), toI32(3)),
            gfxPassTargetU32(toI32(5), toI32(4)),
            gfxPassTargetU32(toI32(5), toI32(5)),
            gfxPassTargetU32(toI32(5), toI32(6))
          )
        : null
    this.o6 =
      gfxPassTargetMade(on, toI32(6)) && d !== null
        ? nishgfx_offscreen_create_samples(
            d,
            gfxPassTargetU32(toI32(6), toI32(0)),
            gfxPassTargetU32(toI32(6), toI32(1)),
            gfxPassTargetU32(toI32(6), toI32(3)),
            gfxPassTargetU32(toI32(6), toI32(4)),
            gfxPassTargetU32(toI32(6), toI32(5)),
            gfxPassTargetU32(toI32(6), toI32(6))
          )
        : null
    this.o7 =
      gfxPassTargetMade(on, toI32(7)) && d !== null
        ? nishgfx_offscreen_create_samples(
            d,
            gfxPassTargetU32(toI32(7), toI32(0)),
            gfxPassTargetU32(toI32(7), toI32(1)),
            gfxPassTargetU32(toI32(7), toI32(3)),
            gfxPassTargetU32(toI32(7), toI32(4)),
            gfxPassTargetU32(toI32(7), toI32(5)),
            gfxPassTargetU32(toI32(7), toI32(6))
          )
        : null
  }

  /**
   * Gives every target the size `GFX_PASS_TARGETS` holds now. One whose size
   * has not changed keeps what it holds, so a shadow map of a fixed size
   * drawn once outlives a resize of the window.
   */
  resize(): void {
    const o0 = this.o0
    if (o0 !== null) {
      nishgfx_offscreen_resize(o0, gfxPassTargetU32(toI32(0), toI32(0)), gfxPassTargetU32(toI32(0), toI32(1)))
    }
    const o1 = this.o1
    if (o1 !== null) {
      nishgfx_offscreen_resize(o1, gfxPassTargetU32(toI32(1), toI32(0)), gfxPassTargetU32(toI32(1), toI32(1)))
    }
    const o2 = this.o2
    if (o2 !== null) {
      nishgfx_offscreen_resize(o2, gfxPassTargetU32(toI32(2), toI32(0)), gfxPassTargetU32(toI32(2), toI32(1)))
    }
    const o3 = this.o3
    if (o3 !== null) {
      nishgfx_offscreen_resize(o3, gfxPassTargetU32(toI32(3), toI32(0)), gfxPassTargetU32(toI32(3), toI32(1)))
    }
    const o4 = this.o4
    if (o4 !== null) {
      nishgfx_offscreen_resize(o4, gfxPassTargetU32(toI32(4), toI32(0)), gfxPassTargetU32(toI32(4), toI32(1)))
    }
    const o5 = this.o5
    if (o5 !== null) {
      nishgfx_offscreen_resize(o5, gfxPassTargetU32(toI32(5), toI32(0)), gfxPassTargetU32(toI32(5), toI32(1)))
    }
    const o6 = this.o6
    if (o6 !== null) {
      nishgfx_offscreen_resize(o6, gfxPassTargetU32(toI32(6), toI32(0)), gfxPassTargetU32(toI32(6), toI32(1)))
    }
    const o7 = this.o7
    if (o7 !== null) {
      nishgfx_offscreen_resize(o7, gfxPassTargetU32(toI32(7), toI32(0)), gfxPassTargetU32(toI32(7), toI32(1)))
    }
  }

  /**
   * Whether target `t` was made, or the scene's for `GFX_TARGET_SCENE`.
   *
   * @param t the target's id
   * @param scene the scene
   * @returns true when it can be drawn into or bound
   */
  has(t: i32, scene: GfxScene): boolean {
    if (t === GFX_TARGET_SCENE) {
      return scene.drawable()
    }
    if (t === 0) {
      const o = this.o0
      return o !== null
    }
    if (t === 1) {
      const o = this.o1
      return o !== null
    }
    if (t === 2) {
      const o = this.o2
      return o !== null
    }
    if (t === 3) {
      const o = this.o3
      return o !== null
    }
    if (t === 4) {
      const o = this.o4
      return o !== null
    }
    if (t === 5) {
      const o = this.o5
      return o !== null
    }
    if (t === 6) {
      const o = this.o6
      return o !== null
    }
    if (t === 7) {
      const o = this.o7
      return o !== null
    }
    return false
  }

  /**
   * Binds target `t`, or the scene's, to binding 1 of the upscale's group.
   *
   * @param up the upscale group
   * @param t the target's id
   * @param scene the scene
   * @returns whether it was bound
   */
  bindUp(up: BindGroup, t: i32, scene: GfxScene): boolean {
    const g = up.group
    if (g === null) {
      return false
    }
    if (t === GFX_TARGET_SCENE) {
      const s = scene.offscreen
      return s !== null && nishgfx_bind_group_offscreen(g, 1, s) === 0
    }
    if (t === 0) {
      const o = this.o0
      return o !== null && nishgfx_bind_group_offscreen(g, 1, o) === 0
    }
    if (t === 1) {
      const o = this.o1
      return o !== null && nishgfx_bind_group_offscreen(g, 1, o) === 0
    }
    if (t === 2) {
      const o = this.o2
      return o !== null && nishgfx_bind_group_offscreen(g, 1, o) === 0
    }
    if (t === 3) {
      const o = this.o3
      return o !== null && nishgfx_bind_group_offscreen(g, 1, o) === 0
    }
    if (t === 4) {
      const o = this.o4
      return o !== null && nishgfx_bind_group_offscreen(g, 1, o) === 0
    }
    if (t === 5) {
      const o = this.o5
      return o !== null && nishgfx_bind_group_offscreen(g, 1, o) === 0
    }
    if (t === 6) {
      const o = this.o6
      return o !== null && nishgfx_bind_group_offscreen(g, 1, o) === 0
    }
    if (t === 7) {
      const o = this.o7
      return o !== null && nishgfx_bind_group_offscreen(g, 1, o) === 0
    }
    return false
  }

  /** Releases the targets. */
  [Symbol.dispose](): void {
    const o7 = this.o7
    if (o7 !== null) {
      nishgfx_offscreen_release(o7)
    }
    const o6 = this.o6
    if (o6 !== null) {
      nishgfx_offscreen_release(o6)
    }
    const o5 = this.o5
    if (o5 !== null) {
      nishgfx_offscreen_release(o5)
    }
    const o4 = this.o4
    if (o4 !== null) {
      nishgfx_offscreen_release(o4)
    }
    const o3 = this.o3
    if (o3 !== null) {
      nishgfx_offscreen_release(o3)
    }
    const o2 = this.o2
    if (o2 !== null) {
      nishgfx_offscreen_release(o2)
    }
    const o1 = this.o1
    if (o1 !== null) {
      nishgfx_offscreen_release(o1)
    }
    const o0 = this.o0
    if (o0 !== null) {
      nishgfx_offscreen_release(o0)
    }
  }
}

/**
 * The passes' lifetime resources, made once before the first frame and
 * only for a game with a scene or post hook: the 1 by 1 texture a binding
 * no target fills samples, binding 5's nearest sampler, the uniform
 * buffer of one 256 byte slot a draw or dispatch, the 256 byte storage
 * binding 6 reads for a draw with no `gfxStorageBind`, the block of
 * `gfxFrameUniform` every draw reads at 7, the 1 by 1 depth of 1 binding 8
 * reads with no `gfxBindDepth`, binding 9's comparison sampler, and the joints
 * of `nish/gfx/skin` binding 15 reads.
 */
class GfxPassKit {
  /** The placeholder texture, or null without passes. */
  readonly placeholder: NishGfxTexture | null
  /** Binding 5's sampler, or null without passes. */
  readonly nearest: NishGfxSampler | null
  /** The uniform slots, or null without passes. */
  readonly uniforms: NishGfxBuffer | null
  /** Binding 6's placeholder storage, or null without passes. */
  readonly storage: NishGfxBuffer | null
  /** Binding 7's block, zero until a game fills it, or null without passes. */
  readonly frame: NishGfxBuffer | null
  /** Binding 8's placeholder, a depth of 1, or null without passes. */
  readonly depth: NishGfxOffscreen | null
  /** Binding 9's sampler, or null without passes. */
  readonly compare: NishGfxSampler | null
  /** Binding 15's joints, zero until a game poses them, or null without passes. */
  readonly joints: NishGfxBuffer | null

  /**
   * Makes all eight when `on`.
   *
   * @param gpu the context
   * @param on whether the game draws passes
   */
  constructor(gpu: GpuContext, on: boolean) {
    const d = gpu.device
    this.placeholder = on && d !== null ? nishgfx_texture_create(d, toU32(1), toU32(1)) : null
    this.nearest = on && d !== null ? nishgfx_sampler_create(d, toU32(GPU_FILTER_NEAREST)) : null
    this.uniforms =
      on && d !== null
        ? nishgfx_buffer_new(
            d,
            toU64(GFX_PASS_UNIFORM_BUFFER_BYTES),
            toU32(GPU_BUFFER_UNIFORM) | toU32(GFX_PASS_COPY_DST),
            toU32(0),
            null
          )
        : null
    this.storage =
      on && d !== null
        ? nishgfx_buffer_new(
            d,
            toU64(GFX_PASS_PLACEHOLDER_STORAGE_BYTES),
            toU32(GPU_BUFFER_STORAGE),
            toU32(0),
            null
          )
        : null
    this.frame =
      on && d !== null
        ? nishgfx_buffer_new(
            d,
            toU64(GFX_PASS_FRAME_BYTES),
            toU32(GPU_BUFFER_UNIFORM) | toU32(GFX_PASS_COPY_DST),
            toU32(0),
            null
          )
        : null
    this.depth =
      on && d !== null
        ? nishgfx_offscreen_create_samples(
            d,
            toU32(1),
            toU32(1),
            toU32(GFX_FORMAT_NONE),
            toU32(GFX_FORMAT_DEPTH32F),
            toU32(1),
            toU32(1)
          )
        : null
    this.compare = on && d !== null ? nishgfx_sampler_create(d, toU32(NISHGFX_FILTER_COMPARE)) : null
    this.joints =
      on && d !== null
        ? nishgfx_buffer_new(
            d,
            toU64(GFX_PASS_JOINT_BYTES),
            toU32(GPU_BUFFER_UNIFORM) | toU32(GFX_PASS_COPY_DST),
            toU32(0),
            null
          )
        : null
    // A new texture reads zero, which would put everything in shadow: a pass
    // with no draw clears it to 1, the far side.
    const o = this.depth
    const v: NishGfxView | null = o !== null ? nishgfx_offscreen_view(o) : null
    const e: NishGfxEncoder | null = d !== null && v !== null ? nishgfx_encoder_create(d) : null
    if (e !== null && v !== null) {
      const far: NishGfxPass | null = nishgfx_pass_begin_depth(e, v, 0, 0.0, 0.0, 0.0, 0.0, 1.0)
      if (far !== null) {
        nishgfx_pass_end(far)
      }
      nishgfx_encoder_finish(e)
    }
  }

  /**
   * Whether the device gave it all eight.
   *
   * @returns false when it refused one, or without passes
   */
  ready(): boolean {
    const t = this.placeholder
    const n = this.nearest
    const u = this.uniforms
    const st = this.storage
    const f = this.frame
    const o = this.depth
    const c = this.compare
    const j = this.joints
    return (
      t !== null &&
      n !== null &&
      u !== null &&
      st !== null &&
      f !== null &&
      o !== null &&
      c !== null &&
      j !== null
    )
  }

  /** Releases what was made. */
  [Symbol.dispose](): void {
    const j = this.joints
    if (j !== null) {
      nishgfx_buffer_release(j)
    }
    const c = this.compare
    if (c !== null) {
      nishgfx_sampler_release(c)
    }
    const o = this.depth
    if (o !== null) {
      nishgfx_offscreen_release(o)
    }
    const f = this.frame
    if (f !== null) {
      nishgfx_buffer_release(f)
    }
    const st = this.storage
    if (st !== null) {
      nishgfx_buffer_release(st)
    }
    const u = this.uniforms
    if (u !== null) {
      nishgfx_buffer_release(u)
    }
    const n = this.nearest
    if (n !== null) {
      nishgfx_sampler_release(n)
    }
    const t = this.placeholder
    if (t !== null) {
      nishgfx_texture_release(t)
    }
  }
}

/**
 * The storages a game declared with `gfxStorage` in `App.setup`, made once
 * before the first frame, zeroed by the device, one field a storage.
 */
class GfxPassStorages {
  /** Storage 0. */
  readonly s0: GfxPassStorage
  /** Storage 1. */
  readonly s1: GfxPassStorage
  /** Storage 2. */
  readonly s2: GfxPassStorage
  /** Storage 3. */
  readonly s3: GfxPassStorage
  /** Storage 4. */
  readonly s4: GfxPassStorage
  /** Storage 5. */
  readonly s5: GfxPassStorage
  /** Storage 6. */
  readonly s6: GfxPassStorage
  /** Storage 7. */
  readonly s7: GfxPassStorage
  /** Whether the device reported an error making them, so none binds. */
  readonly refused: boolean

  /**
   * Makes each declared storage at its size, when `on`, then takes the
   * device's errors from making them: any error refuses every storage, as
   * the page does, so a compute shader is told it has none rather than
   * taking the storage's error as its own.
   *
   * @param gpu the context
   * @param on whether the game draws passes
   * @param message the scratch the device's error messages are read into
   */
  constructor(gpu: GpuContext, on: boolean, message: u8[]) {
    this.s0 = new GfxPassStorage(gpu, on, toI32(0))
    this.s1 = new GfxPassStorage(gpu, on, toI32(1))
    this.s2 = new GfxPassStorage(gpu, on, toI32(2))
    this.s3 = new GfxPassStorage(gpu, on, toI32(3))
    this.s4 = new GfxPassStorage(gpu, on, toI32(4))
    this.s5 = new GfxPassStorage(gpu, on, toI32(5))
    this.s6 = new GfxPassStorage(gpu, on, toI32(6))
    this.s7 = new GfxPassStorage(gpu, on, toI32(7))
    let refused = false
    const d = gpu.device
    if (on && d !== null && GFX_PASS_STATE[GFX_PASS_STORAGES_AT] > 0) {
      gpu.poll()
      while (nishgfx_error_next(d, message, toU64(message.length)) !== NISHGFX_ERROR_NONE) {
        refused = true
      }
    }
    this.refused = refused
  }

  /**
   * Binds storage `i` into a compute shader's group.
   *
   * @param i the storage's id
   * @param compute the compute shader whose group binds it at `i`
   * @returns whether it was bound; false for no such storage
   */
  bindCompute(i: i32, compute: GfxPassCompute): boolean {
    if (i === 0) {
      return this.s0.bindCompute(compute, toI32(0))
    }
    if (i === 1) {
      return this.s1.bindCompute(compute, toI32(1))
    }
    if (i === 2) {
      return this.s2.bindCompute(compute, toI32(2))
    }
    if (i === 3) {
      return this.s3.bindCompute(compute, toI32(3))
    }
    if (i === 4) {
      return this.s4.bindCompute(compute, toI32(4))
    }
    if (i === 5) {
      return this.s5.bindCompute(compute, toI32(5))
    }
    if (i === 6) {
      return this.s6.bindCompute(compute, toI32(6))
    }
    if (i === 7) {
      return this.s7.bindCompute(compute, toI32(7))
    }
    return false
  }

  /**
   * Binds storage `i` into a pass group at binding 6.
   *
   * @param i the storage's id
   * @param group the pass group that binds it at binding 6
   * @returns whether it was bound; false for no such storage
   */
  bindGroup(i: i32, group: GfxPassGroup): boolean {
    if (i === 0) {
      return this.s0.bindGroup(group)
    }
    if (i === 1) {
      return this.s1.bindGroup(group)
    }
    if (i === 2) {
      return this.s2.bindGroup(group)
    }
    if (i === 3) {
      return this.s3.bindGroup(group)
    }
    if (i === 4) {
      return this.s4.bindGroup(group)
    }
    if (i === 5) {
      return this.s5.bindGroup(group)
    }
    if (i === 6) {
      return this.s6.bindGroup(group)
    }
    if (i === 7) {
      return this.s7.bindGroup(group)
    }
    return false
  }

  /**
   * Writes the storage write command at `at` into its storage.
   *
   * @param gpu the context
   * @param at the command's first float in `GFX_PASS_COMMANDS`
   * @param scratch the array the floats are copied through
   */
  writeAt(gpu: GpuContext, at: i32, scratch: f32[]): void {
    if (at < 0 || at + 4 >= toI32(GFX_PASS_COMMANDS.length)) {
      return
    }
    const i: i32 = toI32(GFX_PASS_COMMANDS[at + 1])
    const byteOffset: i32 = toI32(GFX_PASS_COMMANDS[at + 2])
    const first: i32 = toI32(GFX_PASS_COMMANDS[at + 3])
    const count: i32 = toI32(GFX_PASS_COMMANDS[at + 4])
    if (i === 0) {
      this.s0.write(gpu, byteOffset, first, count, scratch)
    } else if (i === 1) {
      this.s1.write(gpu, byteOffset, first, count, scratch)
    } else if (i === 2) {
      this.s2.write(gpu, byteOffset, first, count, scratch)
    } else if (i === 3) {
      this.s3.write(gpu, byteOffset, first, count, scratch)
    } else if (i === 4) {
      this.s4.write(gpu, byteOffset, first, count, scratch)
    } else if (i === 5) {
      this.s5.write(gpu, byteOffset, first, count, scratch)
    } else if (i === 6) {
      this.s6.write(gpu, byteOffset, first, count, scratch)
    } else if (i === 7) {
      this.s7.write(gpu, byteOffset, first, count, scratch)
    }
  }

  /**
   * How many storages the compute shaders and draws may bind.
   *
   * @returns every declared one, or 0 when the device refused one
   */
  count(): i32 {
    if (this.refused) {
      return toI32(0)
    }
    // A storage is made exactly when it was declared at a size in range
    // and the device made it, so the made ones are a prefix.
    let made: i32 = toI32(0)
    if (this.s0.made) {
      made = 1
      if (this.s1.made) {
        made = 2
        if (this.s2.made) {
          made = 3
          if (this.s3.made) {
            made = 4
            if (this.s4.made) {
              made = 5
              if (this.s5.made) {
                made = 6
                if (this.s6.made) {
                  made = 7
                  if (this.s7.made) {
                    made = 8
                  }
                }
              }
            }
          }
        }
      }
    }
    return toF64(made) === GFX_PASS_STATE[GFX_PASS_STORAGES_AT] ? made : toI32(0)
  }

  /** Each storage releases its own buffer. */
  [Symbol.dispose](): void {
    // Nothing to release here: each GfxPassStorage releases its own.
  }
}

/** One storage a game declared with `gfxStorage`, made before the first frame. */
class GfxPassStorage {
  /** The buffer, or null for none or one the device refused. */
  readonly buffer: NishGfxBuffer | null
  /** Whether the device made it. */
  readonly made: boolean

  /**
   * Makes storage `i` when a game with passes declared it.
   *
   * @param gpu the context
   * @param on whether the game draws passes
   * @param i the storage's id
   */
  constructor(gpu: GpuContext, on: boolean, i: i32) {
    const d = gpu.device
    const bytes: f64 = gfxPassStorageBytes(on, i)
    this.buffer =
      d !== null && bytes > 0.0
        ? nishgfx_buffer_new(
            d,
            toU64(toI64(bytes)),
            toU32(GPU_BUFFER_STORAGE) | toU32(GFX_PASS_COPY_DST),
            toU32(0),
            null
          )
        : null
    const b = this.buffer
    this.made = b !== null
  }

  /**
   * Binds it into a compute shader's group.
   *
   * @param compute the compute shader
   * @param binding the read_write binding it takes
   * @returns whether it was bound
   */
  bindCompute(compute: GfxPassCompute, binding: i32): boolean {
    const g = compute.group
    const b = this.buffer
    return (
      g !== null && b !== null && nishgfx_bind_group_buffer(g, toU32(binding), b, toU64(0), toU64(0)) === 0
    )
  }

  /**
   * Binds it into a pass group at binding 6.
   *
   * @param group the pass group
   * @returns whether it was bound
   */
  bindGroup(group: GfxPassGroup): boolean {
    const g = group.group
    const b = this.buffer
    return (
      g !== null &&
      b !== null &&
      nishgfx_bind_group_buffer(g, toU32(GFX_STORAGE_BINDING), b, toU64(0), toU64(0)) === 0
    )
  }

  /**
   * Writes `count` staged floats, from `first` of `GFX_PASS_WRITES`, into
   * it at `byteOffset`, as one queue write.
   *
   * @param gpu the context
   * @param byteOffset where the first float goes
   * @param first the first staged float
   * @param count how many floats
   * @param scratch the array the floats are copied through
   */
  write(gpu: GpuContext, byteOffset: i32, first: i32, count: i32, scratch: f32[]): void {
    const d = gpu.device
    const b = this.buffer
    if (d === null || b === null || byteOffset < 0 || first < 0 || count < 1) {
      return
    }
    if (first >= GFX_MAX_WRITE_FLOATS) {
      return
    }
    if (count > toI32(scratch.length) || count > toI32(GFX_PASS_WRITES.length) - first) {
      return
    }
    for (let i: i32 = 0; i < count && i < toI32(scratch.length) && i < GFX_MAX_WRITE_FLOATS; i++) {
      const from: i32 = first + i
      if (from >= 0 && from < GFX_MAX_WRITE_FLOATS && from < toI32(GFX_PASS_WRITES.length)) {
        scratch[i] = GFX_PASS_WRITES[from]
      }
    }
    nishgfx_queue_write_f32_first(
      d,
      b,
      toU64(toI64(byteOffset)),
      scratch,
      toU64(scratch.length),
      toU64(toI64(count))
    )
  }

  /** Releases the buffer. */
  [Symbol.dispose](): void {
    const b = this.buffer
    if (b !== null) {
      nishgfx_buffer_release(b)
    }
  }
}

/**
 * The size storage `i` is made at.
 *
 * @param on whether the game draws passes
 * @param i the storage's id
 * @returns its bytes, or 0 for none
 */
const gfxPassStorageBytes = (on: boolean, i: i32): f64 => {
  if (!on || i < 0 || i >= GFX_MAX_STORAGES || i >= toI32(GFX_PASS_STORAGES.length)) {
    return 0.0
  }
  if (!(toF64(i) < GFX_PASS_STATE[GFX_PASS_STORAGES_AT])) {
    return 0.0
  }
  const bytes: f64 = GFX_PASS_STORAGES[i]
  return bytes >= 4.0 && bytes <= toF64(GFX_MAX_STORAGE_BYTES) ? bytes : 0.0
}

/**
 * Writes `text` into `message` as the bytes a device error would be, ended
 * by a 0, for a compute shader the runner refuses itself.
 */
const gfxPassMessage = (message: u8[], text: string): void => {
  const n: i32 = toI32(message.length)
  let i: i32 = toI32(0)
  while (i < toI32(text.length) && i + 1 < n) {
    message[i] = toU8(toI32(text.charCodeAt(i)) & 127)
    i = i + 1
  }
  if (i >= 0 && i < n) {
    message[i] = 0
  }
}

/**
 * One compute shader's pipeline and its group, built once before the first
 * frame: every storage bound read_write at 0 up to the storage count, the
 * uniform blocks at `GFX_COMPUTE_UNIFORM_BINDING` with an offset a
 * dispatch. WGSL the device refuses marks it dead with the device's first
 * message, as a render shader's is.
 */
class GfxPassCompute {
  /** The pipeline, or null for no such compute shader. */
  readonly pipeline: NishGfxComputePipeline | null
  /** Its group, or null without a pipeline. */
  readonly group: NishGfxBindGroup | null
  /** Whether it compiled and its uniform bound. */
  readonly built: boolean
  /** Whether it built, its storages bound, and it may be dispatched. */
  usable: boolean

  /**
   * Compiles compute shader `i` when a game declared it.
   *
   * @param gpu the context
   * @param i the compute shader's id
   * @param storages the storages it binds
   * @param kit the uniform blocks it binds
   * @param message the bytes a device error is drained into
   */
  constructor(gpu: GpuContext, i: i32, storages: GfxPassStorages, kit: GfxPassKit, message: u8[]) {
    const d = gpu.device
    const declared: boolean =
      d !== null && i >= 0 && i < GFX_MAX_COMPUTES && toF64(i) < GFX_PASS_STATE[GFX_PASS_COMPUTES_AT]
    const count: i32 = storages.count()
    const u = kit.uniforms
    const source: string = declared ? gfxPassComputeSource(i) : ""
    const entry: string = declared ? gfxPassComputeEntry(i) : ""
    const module: NishGfxShader | null =
      d !== null && declared && count > 0 && u !== null && source.indexOf("\u0000") < 0
        ? nishgfx_shader_create(d, source)
        : null
    this.pipeline =
      d !== null && module !== null && entry.indexOf("\u0000") < 0
        ? nishgfx_compute_pipeline_create_storage(d, module, entry, toU32(count))
        : null
    if (module !== null) {
      nishgfx_shader_release(module)
    }
    const cp = this.pipeline
    this.group = d !== null && cp !== null ? nishgfx_bind_group_new_compute(d, cp, toU32(0)) : null
    const g = this.group
    this.usable = false
    let bound = false
    if (g !== null && u !== null) {
      bound =
        nishgfx_bind_group_buffer(
          g,
          toU32(GFX_COMPUTE_UNIFORM_BINDING),
          u,
          toU64(0),
          toU64(GFX_PASS_BLOCK_BYTES)
        ) === 0
    }
    let built = false
    if (d !== null && declared && u === null) {
      gfxPassMessage(message, GFX_COMPUTE_NO_PASSES)
      gfxPassComputeBuilt(i, false, message)
    } else if (d !== null && declared && count <= 0) {
      gfxPassMessage(message, GFX_COMPUTE_NO_STORAGE)
      gfxPassComputeBuilt(i, false, message)
    } else if (d !== null && declared) {
      gpu.poll()
      if (toI32(message.length) > 0) {
        message[0] = 0
      }
      let kind = nishgfx_error_next(d, message, toU64(message.length))
      built = kind === NISHGFX_ERROR_NONE && cp !== null && bound
      gfxPassComputeBuilt(i, built, message)
      while (kind !== NISHGFX_ERROR_NONE) {
        kind = nishgfx_error_next(d, message, toU64(message.length))
      }
    }
    this.built = built
    this.usable = false
  }

  /**
   * Binds the storages at bindings 0 to their count, and marks it usable
   * when it built and every storage bound.
   *
   * @param storages the storages it binds
   */
  attach(storages: GfxPassStorages): void {
    const count: i32 = storages.count()
    let bound = this.built && count > 0
    for (let s: i32 = 0; s < count && s < GFX_MAX_STORAGES; s++) {
      bound = bound && storages.bindCompute(s, this)
    }
    this.usable = bound
  }

  /**
   * Records one dispatch of `x` by `y` by `z` workgroups into `run`, with
   * uniform slot `slot`'s offset.
   *
   * @param run the frame's compute pass
   * @param slot the dispatch's uniform slot
   * @param x the workgroups across
   * @param y the workgroups down
   * @param z the workgroups deep
   */
  dispatch(run: GfxComputeRun, slot: i32, x: f64, y: f64, z: f64): void {
    const cp = this.pipeline
    const g = this.group
    const p = run.pass
    if (p === null) {
      return
    }
    if (
      !this.usable ||
      cp === null ||
      g === null ||
      slot < 0 ||
      slot >= GFX_MAX_DRAWS ||
      !(x >= 1.0 && x <= toF64(GFX_MAX_WORKGROUPS)) ||
      !(y >= 1.0 && y <= toF64(GFX_MAX_WORKGROUPS)) ||
      !(z >= 1.0 && z <= toF64(GFX_MAX_WORKGROUPS))
    ) {
      return
    }
    nishgfx_compute_pass_set_pipeline(p, cp)
    nishgfx_compute_pass_set_bind_group_offset(p, toU32(0), g, toU32(slot * GFX_PASS_SLOT_BYTES))
    nishgfx_compute_pass_dispatch(p, toU32(x), toU32(y), toU32(z))
  }

  /** Releases the group and the pipeline. */
  [Symbol.dispose](): void {
    const g = this.group
    if (g !== null) {
      nishgfx_bind_group_release(g)
    }
    const cp = this.pipeline
    if (cp !== null) {
      nishgfx_compute_pipeline_release(cp)
    }
  }
}

/**
 * The compute shaders a game declared in `App.setup`, built once before
 * the first frame, one field a compute shader.
 */
class GfxPassComputes {
  /** Compute shader 0. */
  readonly c0: GfxPassCompute
  /** Compute shader 1. */
  readonly c1: GfxPassCompute
  /** Compute shader 2. */
  readonly c2: GfxPassCompute
  /** Compute shader 3. */
  readonly c3: GfxPassCompute
  /** Compute shader 4. */
  readonly c4: GfxPassCompute
  /** Compute shader 5. */
  readonly c5: GfxPassCompute
  /** Compute shader 6. */
  readonly c6: GfxPassCompute
  /** Compute shader 7. */
  readonly c7: GfxPassCompute

  /**
   * Builds each declared compute shader.
   *
   * @param gpu the context
   * @param storages the storages they bind
   * @param kit the uniform blocks they bind
   * @param message the bytes a device error is drained into
   */
  constructor(gpu: GpuContext, storages: GfxPassStorages, kit: GfxPassKit, message: u8[]) {
    this.c0 = new GfxPassCompute(gpu, toI32(0), storages, kit, message)
    this.c1 = new GfxPassCompute(gpu, toI32(1), storages, kit, message)
    this.c2 = new GfxPassCompute(gpu, toI32(2), storages, kit, message)
    this.c3 = new GfxPassCompute(gpu, toI32(3), storages, kit, message)
    this.c4 = new GfxPassCompute(gpu, toI32(4), storages, kit, message)
    this.c5 = new GfxPassCompute(gpu, toI32(5), storages, kit, message)
    this.c6 = new GfxPassCompute(gpu, toI32(6), storages, kit, message)
    this.c7 = new GfxPassCompute(gpu, toI32(7), storages, kit, message)
  }

  /**
   * Binds each compute shader's storages; one is dispatched only after this.
   *
   * @param storages the storages they bind
   */
  attach(storages: GfxPassStorages): void {
    this.c0.attach(storages)
    this.c1.attach(storages)
    this.c2.attach(storages)
    this.c3.attach(storages)
    this.c4.attach(storages)
    this.c5.attach(storages)
    this.c6.attach(storages)
    this.c7.attach(storages)
  }

  /**
   * Whether compute shader `i` built.
   *
   * @param i the compute shader's id
   * @returns false for one that did not, or no such one
   */
  usable(i: i32): boolean {
    if (i === 0) {
      return this.c0.usable
    }
    if (i === 1) {
      return this.c1.usable
    }
    if (i === 2) {
      return this.c2.usable
    }
    if (i === 3) {
      return this.c3.usable
    }
    if (i === 4) {
      return this.c4.usable
    }
    if (i === 5) {
      return this.c5.usable
    }
    if (i === 6) {
      return this.c6.usable
    }
    if (i === 7) {
      return this.c7.usable
    }
    return false
  }

  /**
   * Records dispatch command `at` into `run`.
   *
   * @param run the frame's compute pass
   * @param at the command's first float
   */
  dispatchAt(run: GfxComputeRun, at: i32): void {
    if (at < 0 || at + 5 >= toI32(GFX_PASS_COMMANDS.length)) {
      return
    }
    const i: i32 = toI32(GFX_PASS_COMMANDS[at + 1])
    const x: f64 = GFX_PASS_COMMANDS[at + 2]
    const y: f64 = GFX_PASS_COMMANDS[at + 3]
    const z: f64 = GFX_PASS_COMMANDS[at + 4]
    const slot: i32 = toI32(GFX_PASS_COMMANDS[at + 5])
    if (i === 0) {
      this.c0.dispatch(run, slot, x, y, z)
    } else if (i === 1) {
      this.c1.dispatch(run, slot, x, y, z)
    } else if (i === 2) {
      this.c2.dispatch(run, slot, x, y, z)
    } else if (i === 3) {
      this.c3.dispatch(run, slot, x, y, z)
    } else if (i === 4) {
      this.c4.dispatch(run, slot, x, y, z)
    } else if (i === 5) {
      this.c5.dispatch(run, slot, x, y, z)
    } else if (i === 6) {
      this.c6.dispatch(run, slot, x, y, z)
    } else if (i === 7) {
      this.c7.dispatch(run, slot, x, y, z)
    }
  }

  [Symbol.dispose](): void {
    // Each compute shader releases its own.
  }
}

/**
 * One cached pass group: the samplers and the uniform block bound once, and
 * the three textures, the storage at 6, the depth at 8, the images at 10 to
 * 13 and their sampler at 14 bound when a draw takes it, with the joints at 15
 * bound once as well.
 */
class GfxPassGroup {
  /** The group, or null without passes. */
  readonly group: NishGfxBindGroup | null

  /**
   * Makes the group when `on`.
   *
   * @param gpu the context
   * @param on whether the game draws passes
   * @param linear binding 0's sampler
   * @param kit binding 5's sampler, the uniform blocks, bound at 4 with an offset a draw, binding 7's block, binding 9's sampler and binding 15's joints
   */
  constructor(gpu: GpuContext, on: boolean, linear: Sampler, kit: GfxPassKit) {
    const d = gpu.device
    const ls = linear.sampler
    const ns = kit.nearest
    const u = kit.uniforms
    const st = kit.storage
    const f = kit.frame
    const cs = kit.compare
    const js = kit.joints
    this.group =
      on &&
      d !== null &&
      ls !== null &&
      ns !== null &&
      u !== null &&
      st !== null &&
      f !== null &&
      cs !== null &&
      js !== null
        ? nishgfx_bind_group_new_pass(d)
        : null
    const g = this.group
    if (
      g !== null &&
      ls !== null &&
      ns !== null &&
      u !== null &&
      st !== null &&
      f !== null &&
      cs !== null &&
      js !== null
    ) {
      nishgfx_bind_group_sampler(g, 0, ls)
      nishgfx_bind_group_sampler(g, 5, ns)
      nishgfx_bind_group_buffer(g, 4, u, toU64(0), toU64(GFX_PASS_BLOCK_BYTES))
      nishgfx_bind_group_buffer(g, toU32(GFX_STORAGE_BINDING), st, toU64(0), toU64(0))
      nishgfx_bind_group_buffer(g, 7, f, toU64(0), toU64(0))
      nishgfx_bind_group_buffer(g, toU32(GFX_JOINT_BINDING), js, toU64(0), toU64(0))
      nishgfx_bind_group_sampler(g, toU32(GFX_DEPTH_SAMPLER_BINDING), cs)
    }
  }

  /**
   * Binds storage `s` at `GFX_STORAGE_BINDING`: the placeholder for -1.
   *
   * @param s the storage's id
   * @param storages the declared storages
   * @param kit the passes' resources, whose placeholder storage a draw with none reads
   * @returns whether it was bound
   */
  bindStorage(s: i32, storages: GfxPassStorages, kit: GfxPassKit): boolean {
    const g = this.group
    if (g === null) {
      return false
    }
    if (s === -1) {
      const placeholder = kit.storage
      return (
        placeholder !== null &&
        nishgfx_bind_group_buffer(g, toU32(GFX_STORAGE_BINDING), placeholder, toU64(0), toU64(0)) === 0
      )
    }
    return s >= 0 && s < storages.count() && storages.bindGroup(s, this)
  }

  /**
   * Binds target `t` at `binding`: the 1 by 1 placeholder for -1, the
   * scene's for `GFX_TARGET_SCENE`.
   *
   * @param binding 1, 2 or 3
   * @param t the target's id
   * @param targets the declared targets
   * @param scene the scene
   * @param kit the passes' resources, whose placeholder an unbound slot samples
   * @returns whether it was bound
   */
  bind(binding: i32, t: i32, targets: GfxPassTargets, scene: GfxScene, kit: GfxPassKit): boolean {
    const g = this.group
    if (g === null) {
      return false
    }
    if (t === -1) {
      const p = kit.placeholder
      return p !== null && nishgfx_bind_group_texture(g, toU32(binding), p) === 0
    }
    if (t === GFX_TARGET_SCENE) {
      const s = scene.offscreen
      return s !== null && nishgfx_bind_group_offscreen(g, toU32(binding), s) === 0
    }
    if (t === 0) {
      const o = targets.o0
      return o !== null && nishgfx_bind_group_offscreen(g, toU32(binding), o) === 0
    }
    if (t === 1) {
      const o = targets.o1
      return o !== null && nishgfx_bind_group_offscreen(g, toU32(binding), o) === 0
    }
    if (t === 2) {
      const o = targets.o2
      return o !== null && nishgfx_bind_group_offscreen(g, toU32(binding), o) === 0
    }
    if (t === 3) {
      const o = targets.o3
      return o !== null && nishgfx_bind_group_offscreen(g, toU32(binding), o) === 0
    }
    if (t === 4) {
      const o = targets.o4
      return o !== null && nishgfx_bind_group_offscreen(g, toU32(binding), o) === 0
    }
    if (t === 5) {
      const o = targets.o5
      return o !== null && nishgfx_bind_group_offscreen(g, toU32(binding), o) === 0
    }
    if (t === 6) {
      const o = targets.o6
      return o !== null && nishgfx_bind_group_offscreen(g, toU32(binding), o) === 0
    }
    if (t === 7) {
      const o = targets.o7
      return o !== null && nishgfx_bind_group_offscreen(g, toU32(binding), o) === 0
    }
    return false
  }

  /**
   * Binds target `t`'s depth at `GFX_DEPTH_BINDING`: the placeholder for -1.
   *
   * @param t the target's id
   * @param targets the declared targets
   * @param kit the passes' resources, whose placeholder depth a draw with none reads
   * @returns whether it was bound: false for a target whose depth is not sampled
   */
  bindDepth(t: i32, targets: GfxPassTargets, kit: GfxPassKit): boolean {
    const g = this.group
    if (g === null) {
      return false
    }
    if (t === -1) {
      const placeholder = kit.depth
      return placeholder !== null && nishgfx_bind_group_depth(g, toU32(GFX_DEPTH_BINDING), placeholder) === 0
    }
    if (!targetDepthSampled(t)) {
      return false
    }
    if (t === 0) {
      const o = targets.o0
      return o !== null && nishgfx_bind_group_depth(g, toU32(GFX_DEPTH_BINDING), o) === 0
    }
    if (t === 1) {
      const o = targets.o1
      return o !== null && nishgfx_bind_group_depth(g, toU32(GFX_DEPTH_BINDING), o) === 0
    }
    if (t === 2) {
      const o = targets.o2
      return o !== null && nishgfx_bind_group_depth(g, toU32(GFX_DEPTH_BINDING), o) === 0
    }
    if (t === 3) {
      const o = targets.o3
      return o !== null && nishgfx_bind_group_depth(g, toU32(GFX_DEPTH_BINDING), o) === 0
    }
    if (t === 4) {
      const o = targets.o4
      return o !== null && nishgfx_bind_group_depth(g, toU32(GFX_DEPTH_BINDING), o) === 0
    }
    if (t === 5) {
      const o = targets.o5
      return o !== null && nishgfx_bind_group_depth(g, toU32(GFX_DEPTH_BINDING), o) === 0
    }
    if (t === 6) {
      const o = targets.o6
      return o !== null && nishgfx_bind_group_depth(g, toU32(GFX_DEPTH_BINDING), o) === 0
    }
    if (t === 7) {
      const o = targets.o7
      return o !== null && nishgfx_bind_group_depth(g, toU32(GFX_DEPTH_BINDING), o) === 0
    }
    return false
  }

  /**
   * Binds the images a command's packed number names at 10 to 13, a white
   * placeholder where it names none, and the sampler that repeats them at 14.
   *
   * @param packed 7 bits a binding from 10 up: an image's id plus 1, or 0
   * @returns whether they were bound: false for an image that was not made
   */
  bindImages(packed: i32): boolean {
    const g = this.group
    return g !== null && packed >= 0 && nishgfx_bind_group_images(g, toU32(packed)) === 0
  }

  /**
   * Sets the group on `run`'s pass with uniform slot `slot`'s offset.
   *
   * @param run the pass being recorded
   * @param slot the draw's uniform slot
   * @returns whether it was set
   */
  setOn(run: GfxPassRun, slot: i32): boolean {
    const g = this.group
    const p = run.pass
    if (g === null || p === null || slot < 0 || slot >= GFX_MAX_DRAWS) {
      return false
    }
    nishgfx_pass_set_bind_group_offset(p, 0, g, toU32(slot * GFX_PASS_SLOT_BYTES))
    return true
  }

  /** Releases the group. */
  [Symbol.dispose](): void {
    const g = this.group
    if (g !== null) {
      nishgfx_bind_group_release(g)
    }
  }
}

/**
 * The cache of groups a frame's draws bind: one for each set of three
 * targets, one storage, one depth and four images, `GFX_PASS_GROUPS` at
 * most, made on a miss in the place of the oldest, with its keys in
 * `GFX_PASS_GROUP_KEYS`. Each miss counts in `GFX_PASS_GROUPS_BUILT_AT`,
 * which `gfxPassGroupsRebuilt` reads.
 */
class GfxPassGroups {
  /** Cached group 0. */
  readonly g0: GfxPassGroup
  /** Cached group 1. */
  readonly g1: GfxPassGroup
  /** Cached group 2. */
  readonly g2: GfxPassGroup
  /** Cached group 3. */
  readonly g3: GfxPassGroup
  /** Cached group 4. */
  readonly g4: GfxPassGroup
  /** Cached group 5. */
  readonly g5: GfxPassGroup
  /** Cached group 6. */
  readonly g6: GfxPassGroup
  /** Cached group 7. */
  readonly g7: GfxPassGroup
  /** Cached group 8. */
  readonly g8: GfxPassGroup
  /** Cached group 9. */
  readonly g9: GfxPassGroup
  /** Cached group 10. */
  readonly g10: GfxPassGroup
  /** Cached group 11. */
  readonly g11: GfxPassGroup
  /** Cached group 12. */
  readonly g12: GfxPassGroup
  /** Cached group 13. */
  readonly g13: GfxPassGroup
  /** Cached group 14. */
  readonly g14: GfxPassGroup
  /** Cached group 15. */
  readonly g15: GfxPassGroup

  /**
   * Makes the groups, when `on`.
   *
   * @param gpu the context
   * @param on whether the game draws passes
   * @param linear binding 0's sampler
   * @param kit binding 5's sampler and the uniform blocks
   */
  constructor(gpu: GpuContext, on: boolean, linear: Sampler, kit: GfxPassKit) {
    this.g0 = new GfxPassGroup(gpu, on, linear, kit)
    this.g1 = new GfxPassGroup(gpu, on, linear, kit)
    this.g2 = new GfxPassGroup(gpu, on, linear, kit)
    this.g3 = new GfxPassGroup(gpu, on, linear, kit)
    this.g4 = new GfxPassGroup(gpu, on, linear, kit)
    this.g5 = new GfxPassGroup(gpu, on, linear, kit)
    this.g6 = new GfxPassGroup(gpu, on, linear, kit)
    this.g7 = new GfxPassGroup(gpu, on, linear, kit)
    this.g8 = new GfxPassGroup(gpu, on, linear, kit)
    this.g9 = new GfxPassGroup(gpu, on, linear, kit)
    this.g10 = new GfxPassGroup(gpu, on, linear, kit)
    this.g11 = new GfxPassGroup(gpu, on, linear, kit)
    this.g12 = new GfxPassGroup(gpu, on, linear, kit)
    this.g13 = new GfxPassGroup(gpu, on, linear, kit)
    this.g14 = new GfxPassGroup(gpu, on, linear, kit)
    this.g15 = new GfxPassGroup(gpu, on, linear, kit)
  }

  /**
   * Binds target `t` at `binding` of cached group `k`.
   *
   * @returns whether it was bound
   */
  bindAt(k: i32, binding: i32, t: i32, targets: GfxPassTargets, scene: GfxScene, kit: GfxPassKit): boolean {
    if (k === 0) {
      return this.g0.bind(binding, t, targets, scene, kit)
    }
    if (k === 1) {
      return this.g1.bind(binding, t, targets, scene, kit)
    }
    if (k === 2) {
      return this.g2.bind(binding, t, targets, scene, kit)
    }
    if (k === 3) {
      return this.g3.bind(binding, t, targets, scene, kit)
    }
    if (k === 4) {
      return this.g4.bind(binding, t, targets, scene, kit)
    }
    if (k === 5) {
      return this.g5.bind(binding, t, targets, scene, kit)
    }
    if (k === 6) {
      return this.g6.bind(binding, t, targets, scene, kit)
    }
    if (k === 7) {
      return this.g7.bind(binding, t, targets, scene, kit)
    }
    if (k === 8) {
      return this.g8.bind(binding, t, targets, scene, kit)
    }
    if (k === 9) {
      return this.g9.bind(binding, t, targets, scene, kit)
    }
    if (k === 10) {
      return this.g10.bind(binding, t, targets, scene, kit)
    }
    if (k === 11) {
      return this.g11.bind(binding, t, targets, scene, kit)
    }
    if (k === 12) {
      return this.g12.bind(binding, t, targets, scene, kit)
    }
    if (k === 13) {
      return this.g13.bind(binding, t, targets, scene, kit)
    }
    if (k === 14) {
      return this.g14.bind(binding, t, targets, scene, kit)
    }
    if (k === 15) {
      return this.g15.bind(binding, t, targets, scene, kit)
    }
    return false
  }

  /**
   * Binds storage `s` at `GFX_STORAGE_BINDING` of cached group `k`.
   *
   * @returns whether it was bound
   */
  bindStorageAt(k: i32, s: i32, storages: GfxPassStorages, kit: GfxPassKit): boolean {
    if (k === 0) {
      return this.g0.bindStorage(s, storages, kit)
    }
    if (k === 1) {
      return this.g1.bindStorage(s, storages, kit)
    }
    if (k === 2) {
      return this.g2.bindStorage(s, storages, kit)
    }
    if (k === 3) {
      return this.g3.bindStorage(s, storages, kit)
    }
    if (k === 4) {
      return this.g4.bindStorage(s, storages, kit)
    }
    if (k === 5) {
      return this.g5.bindStorage(s, storages, kit)
    }
    if (k === 6) {
      return this.g6.bindStorage(s, storages, kit)
    }
    if (k === 7) {
      return this.g7.bindStorage(s, storages, kit)
    }
    if (k === 8) {
      return this.g8.bindStorage(s, storages, kit)
    }
    if (k === 9) {
      return this.g9.bindStorage(s, storages, kit)
    }
    if (k === 10) {
      return this.g10.bindStorage(s, storages, kit)
    }
    if (k === 11) {
      return this.g11.bindStorage(s, storages, kit)
    }
    if (k === 12) {
      return this.g12.bindStorage(s, storages, kit)
    }
    if (k === 13) {
      return this.g13.bindStorage(s, storages, kit)
    }
    if (k === 14) {
      return this.g14.bindStorage(s, storages, kit)
    }
    if (k === 15) {
      return this.g15.bindStorage(s, storages, kit)
    }
    return false
  }

  /**
   * Binds target `t`'s depth at 8, and the images `packed` names at 10 to 13,
   * in cached group `k`.
   *
   * @returns whether they were bound
   */
  bindDepthAndImagesAt(k: i32, t: i32, packed: i32, targets: GfxPassTargets, kit: GfxPassKit): boolean {
    if (k === 0) {
      return this.g0.bindDepth(t, targets, kit) && this.g0.bindImages(packed)
    }
    if (k === 1) {
      return this.g1.bindDepth(t, targets, kit) && this.g1.bindImages(packed)
    }
    if (k === 2) {
      return this.g2.bindDepth(t, targets, kit) && this.g2.bindImages(packed)
    }
    if (k === 3) {
      return this.g3.bindDepth(t, targets, kit) && this.g3.bindImages(packed)
    }
    if (k === 4) {
      return this.g4.bindDepth(t, targets, kit) && this.g4.bindImages(packed)
    }
    if (k === 5) {
      return this.g5.bindDepth(t, targets, kit) && this.g5.bindImages(packed)
    }
    if (k === 6) {
      return this.g6.bindDepth(t, targets, kit) && this.g6.bindImages(packed)
    }
    if (k === 7) {
      return this.g7.bindDepth(t, targets, kit) && this.g7.bindImages(packed)
    }
    if (k === 8) {
      return this.g8.bindDepth(t, targets, kit) && this.g8.bindImages(packed)
    }
    if (k === 9) {
      return this.g9.bindDepth(t, targets, kit) && this.g9.bindImages(packed)
    }
    if (k === 10) {
      return this.g10.bindDepth(t, targets, kit) && this.g10.bindImages(packed)
    }
    if (k === 11) {
      return this.g11.bindDepth(t, targets, kit) && this.g11.bindImages(packed)
    }
    if (k === 12) {
      return this.g12.bindDepth(t, targets, kit) && this.g12.bindImages(packed)
    }
    if (k === 13) {
      return this.g13.bindDepth(t, targets, kit) && this.g13.bindImages(packed)
    }
    if (k === 14) {
      return this.g14.bindDepth(t, targets, kit) && this.g14.bindImages(packed)
    }
    if (k === 15) {
      return this.g15.bindDepth(t, targets, kit) && this.g15.bindImages(packed)
    }
    return false
  }

  /**
   * The cached group with `b1`, `b2` and `b3` bound at 1, 2 and 3, storage
   * `b4` at 6, the depth of `b5` at 8 and the images of `b6` at 10 to 13: a
   * hit reuses one, a miss rebinds the next slot round robin and counts.
   *
   * @param b1 the target at binding 1, -1 for the placeholder
   * @param b2 the target at binding 2
   * @param b3 the target at binding 3
   * @param b4 the storage at binding 6, -1 for the placeholder
   * @param b5 the target whose depth is at binding 8, -1 for the placeholder
   * @param b6 the images at bindings 10 to 13, packed as a command packs them
   * @param targets the declared targets
   * @param scene the scene
   * @param storages the declared storages
   * @param kit the passes' resources, whose placeholders an unbound slot reads
   * @returns the slot, or -1 when a binding failed
   */
  groupFor(
    b1: i32,
    b2: i32,
    b3: i32,
    b4: i32,
    b5: i32,
    b6: i32,
    targets: GfxPassTargets,
    scene: GfxScene,
    storages: GfxPassStorages,
    kit: GfxPassKit
  ): i32 {
    for (let k: i32 = 0; k < GFX_PASS_GROUPS; k++) {
      const at: i32 = k * GFX_PASS_GROUP_KEY_INTS
      if (
        at >= 0 &&
        at + 5 < toI32(GFX_PASS_GROUP_KEYS.length) &&
        GFX_PASS_GROUP_KEYS[at] === b1 &&
        GFX_PASS_GROUP_KEYS[at + 1] === b2 &&
        GFX_PASS_GROUP_KEYS[at + 2] === b3 &&
        GFX_PASS_GROUP_KEYS[at + 3] === b4 &&
        GFX_PASS_GROUP_KEYS[at + 4] === b5 &&
        GFX_PASS_GROUP_KEYS[at + 5] === b6
      ) {
        return k
      }
    }
    if (GFX_PASS_GROUP_CURSOR >= toI32(GFX_PASS_GROUP_KEYS.length)) {
      return -1
    }
    const last: i32 = GFX_PASS_GROUP_KEYS[GFX_PASS_GROUP_CURSOR]
    let k: i32 = toI32(0)
    if (last >= 0 && last < 15) {
      k = last + 1
    }
    if (k < 0 || k >= GFX_PASS_GROUPS) {
      return -1
    }
    GFX_PASS_GROUP_KEYS[GFX_PASS_GROUP_CURSOR] = k
    GFX_PASS_STATE[GFX_PASS_GROUPS_BUILT_AT] = GFX_PASS_STATE[GFX_PASS_GROUPS_BUILT_AT] + 1.0
    const at: i32 = k * GFX_PASS_GROUP_KEY_INTS
    if (at < 0 || at + 5 >= toI32(GFX_PASS_GROUP_KEYS.length)) {
      return -1
    }
    // The slot is empty until all six are bound, so a failed bind is
    // never taken for a hit.
    GFX_PASS_GROUP_KEYS[at] = -2
    if (
      !this.bindAt(k, toI32(1), b1, targets, scene, kit) ||
      !this.bindAt(k, toI32(2), b2, targets, scene, kit) ||
      !this.bindAt(k, toI32(3), b3, targets, scene, kit) ||
      !this.bindStorageAt(k, b4, storages, kit) ||
      !this.bindDepthAndImagesAt(k, b5, b6, targets, kit)
    ) {
      return -1
    }
    GFX_PASS_GROUP_KEYS[at] = b1
    GFX_PASS_GROUP_KEYS[at + 1] = b2
    GFX_PASS_GROUP_KEYS[at + 2] = b3
    GFX_PASS_GROUP_KEYS[at + 3] = b4
    GFX_PASS_GROUP_KEYS[at + 4] = b5
    GFX_PASS_GROUP_KEYS[at + 5] = b6
    return k
  }

  /**
   * Sets cached group `k` on `run`'s pass with uniform slot `slot`.
   *
   * @returns whether it was set
   */
  setOn(k: i32, run: GfxPassRun, slot: i32): boolean {
    if (k === 0) {
      return this.g0.setOn(run, slot)
    }
    if (k === 1) {
      return this.g1.setOn(run, slot)
    }
    if (k === 2) {
      return this.g2.setOn(run, slot)
    }
    if (k === 3) {
      return this.g3.setOn(run, slot)
    }
    if (k === 4) {
      return this.g4.setOn(run, slot)
    }
    if (k === 5) {
      return this.g5.setOn(run, slot)
    }
    if (k === 6) {
      return this.g6.setOn(run, slot)
    }
    if (k === 7) {
      return this.g7.setOn(run, slot)
    }
    if (k === 8) {
      return this.g8.setOn(run, slot)
    }
    if (k === 9) {
      return this.g9.setOn(run, slot)
    }
    if (k === 10) {
      return this.g10.setOn(run, slot)
    }
    if (k === 11) {
      return this.g11.setOn(run, slot)
    }
    if (k === 12) {
      return this.g12.setOn(run, slot)
    }
    if (k === 13) {
      return this.g13.setOn(run, slot)
    }
    if (k === 14) {
      return this.g14.setOn(run, slot)
    }
    if (k === 15) {
      return this.g15.setOn(run, slot)
    }
    return false
  }

  [Symbol.dispose](): void {
    // Each group releases its own.
  }
}

/** One encoder for a frame's passes, submitted when it is disposed. */
class GfxPassEncoder {
  /** The encoder, or null without a device. */
  readonly encoder: NishGfxEncoder | null

  /**
   * Begins an encoder.
   *
   * @param gpu the context
   */
  constructor(gpu: GpuContext) {
    const d = gpu.device
    this.encoder = d !== null ? nishgfx_encoder_create(d) : null
  }

  /** Finishes and submits the encoder. */
  [Symbol.dispose](): void {
    const e = this.encoder
    if (e !== null) {
      nishgfx_encoder_finish(e)
    }
  }
}

/**
 * The side of `t` a pass into it draws, from its top left: the scene's
 * active side for the scene, `ceil(active ÷ divisor)` for a scaled target,
 * at least 1 and at most its whole side, and a fixed-size target's whole
 * side. The window is drawn whole whatever the scale. 0 for a target that is
 * not declared.
 *
 * @param t the pass's target
 * @param active the scene's side the frame draws, at its scale
 * @param height whether it is the height, not the width
 * @returns the side in pixels
 */
const gfxPassActiveSide = (t: i32, active: f64, height: boolean): f64 => {
  if (t === GFX_TARGET_SCENE) {
    return active
  }
  if (t === GFX_TARGET_WINDOW) {
    return height ? GFX_PASS_STATE[GFX_PASS_WINDOW_HEIGHT_AT] : GFX_PASS_STATE[GFX_PASS_WINDOW_WIDTH_AT]
  }
  if (t < 0 || t >= GFX_MAX_TARGETS) {
    return 0.0
  }
  const at: i32 = t * GFX_TARGET_FLOATS
  if (at < 0 || at + 2 >= toI32(GFX_PASS_TARGETS.length)) {
    return 0.0
  }
  const whole: f64 = height ? GFX_PASS_TARGETS[at + 1] : GFX_PASS_TARGETS[at]
  const divisor: f64 = GFX_PASS_TARGETS[at + 2]
  if (!(divisor >= 1.0)) {
    return whole
  }
  return Math.min(Math.max(Math.ceil(active / divisor), 1.0), whole)
}

/** The frame's one compute pass, ended when it is disposed. */
class GfxComputeRun {
  /** The pass, or null without an encoder. */
  readonly pass: NishGfxComputePass | null

  /**
   * Begins the compute pass.
   *
   * @param enc the frame's encoder
   */
  constructor(enc: GfxPassEncoder) {
    const e = enc.encoder
    this.pass = e !== null ? nishgfx_compute_pass_begin(e) : null
  }

  /** Ends the pass. */
  [Symbol.dispose](): void {
    const p = this.pass
    if (p !== null) {
      nishgfx_compute_pass_end(p)
    }
  }
}

/**
 * What the passes into the window draw into besides the window's own texture:
 * its multisampled colour and its depth, for one size of the window.
 */
class GfxWindowTarget {
  /** The attachments, or null for a program with no hooks or when the device refused them. */
  readonly target: NishGfxWindowTarget | null

  /**
   * Makes them at the size of the window when `on`.
   *
   * @param gpu the context
   * @param on whether the program has hooks, whose passes may draw into the window
   */
  constructor(gpu: GpuContext, on: boolean) {
    const d = gpu.device
    this.target =
      on && d !== null
        ? nishgfx_window_target_create(
            d,
            toU32(gpu.width),
            toU32(gpu.height),
            toU32(GFX_WINDOW_VIEW[0]),
            toU32(windowDepthFormat()),
            toU32(GFX_WINDOW_VIEW[1])
          )
        : null
  }

  /** Whether the device made them. */
  has(): boolean {
    const t = this.target
    return t !== null
  }

  /** Releases them. */
  [Symbol.dispose](): void {
    const t = this.target
    if (t !== null) {
      nishgfx_window_target_release(t)
    }
  }
}

/**
 * Whether the pass at `at` is the frame's last into the window: the one that
 * resolves its samples and keeps neither them nor the depth.
 *
 * @param at the pass command's first float in `GFX_PASS_COMMANDS`
 */
const lastWindowPass = (at: i32): boolean => {
  const count: f64 = GFX_PASS_STATE[GFX_PASS_COMMANDS_AT]
  if (at < 0 || at > GFX_PASS_LAST_COMMAND) {
    return true
  }
  const next: i32 = at / GFX_COMMAND_FLOATS + 1
  for (let c: i32 = next; c >= 0 && c < GFX_MAX_COMMANDS && toF64(c) < count; c++) {
    const later: i32 = c * GFX_COMMAND_FLOATS
    if (
      later >= 0 &&
      later + 1 < toI32(GFX_PASS_COMMANDS.length) &&
      GFX_PASS_COMMANDS[later] === toF64(GFX_OP_PASS) &&
      GFX_PASS_COMMANDS[later + 1] === toF64(GFX_TARGET_WINDOW)
    ) {
      return false
    }
  }
  return true
}

/** One recorded pass of a frame, ended when it is disposed. */
class GfxPassRun {
  /** The pass, or null for a target that was not made. */
  readonly pass: NishGfxPass | null
  /** The depth format of the pass's target, or 0 for one with no depth attachment. */
  readonly depth: i32
  /** The mesh whose vertices are set, or -1 before the pass's first mesh draw. */
  mesh: i32
  /** The shader whose pipeline is set, or -1 before the pass's first draw. */
  shader: i32

  /**
   * Begins the pass command `at` of `GFX_PASS_COMMANDS` records.
   *
   * @param enc the frame's encoder
   * @param targets the declared targets
   * @param scene the scene
   * @param window what a pass into the window draws into besides the frame's own texture
   * @param gpu the context, whose surface has the window's texture this frame
   * @param shown the frame's target, which has it without a window
   * @param at the command's first float
   * @param activeWidth the scene's width the frame draws, at its scale
   * @param activeHeight the scene's height the frame draws, at its scale
   */
  constructor(
    enc: GfxPassEncoder,
    targets: GfxPassTargets,
    scene: GfxScene,
    window: GfxWindowTarget,
    gpu: GpuContext,
    shown: RenderTarget,
    at: i32,
    activeWidth: f64,
    activeHeight: f64
  ) {
    const e = enc.encoder
    let t: i32 = -1
    let keep: u32 = toU32(0)
    let r: f64 = 0.0
    let g: f64 = 0.0
    let b: f64 = 0.0
    let a: f64 = 0.0
    let clearDepth: f64 = 1.0
    if (at >= 0 && at <= GFX_PASS_LAST_COMMAND && at + 8 <= toI32(GFX_PASS_COMMANDS.length)) {
      t = toI32(GFX_PASS_COMMANDS[at + 1])
      keep = GFX_PASS_COMMANDS[at + 2] !== 0.0 ? toU32(1) : toU32(0)
      r = GFX_PASS_COMMANDS[at + 3]
      g = GFX_PASS_COMMANDS[at + 4]
      b = GFX_PASS_COMMANDS[at + 5]
      a = GFX_PASS_COMMANDS[at + 6]
      clearDepth = GFX_PASS_COMMANDS[at + 7]
    }
    let v: NishGfxView | null = null
    if (t === GFX_TARGET_SCENE) {
      const s = scene.offscreen
      if (s !== null) {
        v = nishgfx_offscreen_view(s)
      }
    }
    if (t === GFX_TARGET_WINDOW) {
      const w = window.target
      const surface = gpu.surface
      const offscreen = shown.offscreen
      let f: NishGfxView | null = null
      if (offscreen !== null) {
        f = nishgfx_offscreen_view(offscreen)
      } else if (surface !== null) {
        f = nishgfx_surface_frame(surface)
      }
      if (w !== null && f !== null) {
        v = nishgfx_window_target_view(w, f, lastWindowPass(at) ? toU32(1) : toU32(0))
      }
    }
    if (t === 0) {
      const o = targets.o0
      if (o !== null) {
        v = nishgfx_offscreen_view(o)
      }
    }
    if (t === 1) {
      const o = targets.o1
      if (o !== null) {
        v = nishgfx_offscreen_view(o)
      }
    }
    if (t === 2) {
      const o = targets.o2
      if (o !== null) {
        v = nishgfx_offscreen_view(o)
      }
    }
    if (t === 3) {
      const o = targets.o3
      if (o !== null) {
        v = nishgfx_offscreen_view(o)
      }
    }
    if (t === 4) {
      const o = targets.o4
      if (o !== null) {
        v = nishgfx_offscreen_view(o)
      }
    }
    if (t === 5) {
      const o = targets.o5
      if (o !== null) {
        v = nishgfx_offscreen_view(o)
      }
    }
    if (t === 6) {
      const o = targets.o6
      if (o !== null) {
        v = nishgfx_offscreen_view(o)
      }
    }
    if (t === 7) {
      const o = targets.o7
      if (o !== null) {
        v = nishgfx_offscreen_view(o)
      }
    }
    this.pass = e !== null && v !== null ? nishgfx_pass_begin_depth(e, v, keep, r, g, b, a, clearDepth) : null
    this.depth = targetDepthFormat(t)
    this.mesh = -1
    this.shader = -1
    // The draws cover the part of the target the frame's scale draws, so
    // what lies past it keeps its clear (docs/wp89-gfx.md, section 12).
    const w: f64 = gfxPassActiveSide(t, activeWidth, false)
    const h: f64 = gfxPassActiveSide(t, activeHeight, true)
    const p = this.pass
    if (p !== null && w >= 1.0 && h >= 1.0) {
      nishgfx_pass_set_viewport(p, toF32(0.0), toF32(0.0), toF32(w), toF32(h))
    }
  }

  /**
   * Draws `instances` instances of `vertices` vertices with what is set.
   *
   * @param vertices the vertex count
   * @param instances the instance count
   */
  draw(vertices: f64, instances: f64): void {
    const p = this.pass
    if (p !== null && vertices >= 1.0 && instances >= 1.0 && instances <= toF64(GFX_MAX_INSTANCES)) {
      nishgfx_pass_draw(p, toU32(vertices), toU32(instances), toU32(0), toU32(0))
    }
  }

  /** Ends the pass. */
  [Symbol.dispose](): void {
    const p = this.pass
    if (p !== null) {
      nishgfx_pass_end(p)
    }
  }
}

/**
 * What a frame draws `nish/gfx/mesh`'s meshes with: their instances, and the
 * block binding 7 holds. The meshes are nish-gfx.c's, from the moment
 * `gfxMesh` declares them, and so is the buffer their instances go to. A
 * program whose `setup` declared a mesh has all of it before its first frame.
 * One whose first mesh comes later has the copy and the buffer made by the
 * first frame that writes instances, and one with no mesh has neither.
 */
class GfxPassMeshes {
  /**
   * `GFX_MESH_INSTANCES` is copied here to be written: module storage does not
   * lend. Empty while no mesh is declared.
   */
  private staged: f32[]
  /** The block binding 7 holds, so that a frame that changes none of it writes none. */
  private readonly frame: f32[]

  /**
   * Makes binding 7's copy when `on`, and what a frame's instances cross in
   * when `setup` declared a mesh, so that no frame has to. The write of one
   * float makes the shim's buffer; a frame writes over it before it draws.
   *
   * @param on whether the game draws passes
   */
  constructor(on: boolean) {
    const meshes = on && GFX_PASS_STATE[GFX_PASS_MESHES_AT] > 0.0
    const staged = meshes ? new Array<f32>(65536) : new Array<f32>(0)
    if (meshes) {
      nishgfx_meshes_write_instances(staged, toU64(staged.length), toU64(1))
    }
    this.staged = staged
    this.frame = on ? new Array<f32>(256) : new Array<f32>(0)
  }

  /**
   * Writes what the frame's draws read: the instance floats they use, in
   * one write, and binding 7's block when it changed.
   *
   * @param gpu the context
   * @param kit the passes' resources, which hold binding 7's buffer
   */
  writeFrame(gpu: GpuContext, kit: GfxPassKit): void {
    const d = gpu.device
    const f = kit.frame
    if (d === null || f === null) {
      return
    }
    const frame = this.frame
    let changed = false
    for (
      let i: i32 = 0;
      i < GFX_FRAME_UNIFORM_FLOATS && i < toI32(frame.length) && i < toI32(GFX_MESH_FRAME.length);
      i++
    ) {
      const value: f32 = GFX_MESH_FRAME[i]
      changed = changed || frame[i] !== value
      frame[i] = value
    }
    if (changed) {
      nishgfx_queue_write_f32(d, f, toU64(0), frame, toU64(frame.length))
    }
    const used: i32 = toI32(GFX_PASS_STATE[GFX_PASS_MESH_INSTANCE_FLOATS_AT])
    if (used < 1 || used > GFX_MAX_INSTANCE_FLOATS) {
      return
    }
    if (this.staged.length === 0) {
      this.staged = new Array<f32>(65536)
    }
    const staged = this.staged
    for (
      let i: i32 = 0;
      i < used &&
      i < GFX_MAX_INSTANCE_FLOATS &&
      i < toI32(staged.length) &&
      i < toI32(GFX_MESH_INSTANCES.length);
      i++
    ) {
      staged[i] = GFX_MESH_INSTANCES[i]
    }
    nishgfx_meshes_write_instances(staged, toU64(staged.length), toU64(used))
  }

  /**
   * Whether mesh draw command `at` can be drawn: a mesh whose every element
   * reached the GPU and whose largest index is a vertex at the shader's
   * stride, and instances inside what the frame uploads.
   *
   * @param at the command's first float in `GFX_PASS_COMMANDS`
   * @returns whether the runner may make the draw
   */
  drawable(at: i32): boolean {
    if (at < 0 || at + 9 >= toI32(GFX_PASS_COMMANDS.length)) {
      return false
    }
    const shader: i32 = toI32(GFX_PASS_COMMANDS[at + 1])
    const mesh: i32 = toI32(GFX_PASS_COMMANDS[at + 2])
    const instances: f64 = GFX_PASS_COMMANDS[at + 7]
    const first: f64 = GFX_PASS_COMMANDS[at + 9]
    const stride: i32 = shaderInt(shader, GFX_SHADER_LAYOUT_AT)
    const instanceFloats: f64 = toF64(shaderInt(shader, GFX_SHADER_LAYOUT_AT + 1)) / 4.0
    return (
      stride > 0 &&
      first >= 0.0 &&
      nishgfx_meshes_drawable(mesh, toU32(stride)) === 1 &&
      (first + instances) * instanceFloats <= GFX_PASS_STATE[GFX_PASS_MESH_INSTANCE_FLOATS_AT]
    )
  }

  /**
   * Draws `mesh` in `run`'s pass with the pipeline and group set on it. The
   * pass's first mesh sets the instance buffer, and a change of mesh sets
   * what the last one did not.
   *
   * @param run the pass being recorded
   * @param mesh the mesh's id
   * @param first the first instance
   * @param instances the instance count
   */
  drawOn(run: GfxPassRun, mesh: i32, first: f64, instances: f64): void {
    const p = run.pass
    if (p === null || !(first >= 0.0) || !(instances >= 1.0)) {
      return
    }
    nishgfx_pass_draw_mesh(p, mesh, run.mesh, toU32(first), toU32(instances))
    run.mesh = mesh
  }
}

/**
 * What a frame sends of `GFX_SKIN_JOINTS` to binding 15. A program whose
 * `setup` declared a skeleton has the copy before its first frame, one whose
 * first skeleton comes later has it made by the first frame that poses, and one
 * with none has neither a copy nor a write.
 */
class GfxPassJoints {
  /** `GFX_SKIN_JOINTS` is copied here to be sent: module storage does not lend. */
  private staged: f32[]

  /**
   * Makes the copy when `on` and `setup` declared a skeleton.
   *
   * @param on whether the game draws passes
   */
  constructor(on: boolean) {
    this.staged =
      on && GFX_PASS_STATE[GFX_PASS_SKELETONS_AT] > 0.0 ? new Array<f32>(12288) : new Array<f32>(0)
  }

  /**
   * Sends the block up to the highest joint posed since it was last sent, in
   * one write, and marks it sent.
   *
   * @param gpu the context
   * @param kit the passes' resources, which hold binding 15's buffer
   */
  writeFrame(gpu: GpuContext, kit: GfxPassKit): void {
    const d = gpu.device
    const buffer = kit.joints
    const joints: i32 = toI32(GFX_PASS_STATE[GFX_PASS_SKIN_JOINTS_AT])
    if (d === null || buffer === null || joints < 1 || joints > GFX_MAX_JOINTS) {
      return
    }
    if (this.staged.length === 0) {
      this.staged = new Array<f32>(12288)
    }
    const staged = this.staged
    const used: i32 = joints * GFX_SKIN_JOINT_FLOATS
    for (let i: i32 = 0; i < used && i < toI32(staged.length) && i < toI32(GFX_SKIN_JOINTS.length); i++) {
      staged[i] = GFX_SKIN_JOINTS[i]
    }
    nishgfx_queue_write_f32_first(d, buffer, toU64(0), staged, toU64(staged.length), toU64(toI64(used)))
    GFX_PASS_STATE[GFX_PASS_SKIN_JOINTS_AT] = 0.0
  }
}

/**
 * Whether the frame's recorded passes can all be drawn: every pass's
 * target, every draw follows a pass whose attachments its shader's formats
 * fit, every draw's pipeline, bound targets, storage and sampled depth and
 * every dispatch's compute shader exist, the draws and dispatches fit the
 * uniform slots, and the presented target exists. A frame that cannot is
 * marked not ready, so `gfxPassesReady` says so.
 *
 * @returns true to replay the frame's passes
 */
const gfxPassesDrawable = (
  shaders: GfxPassShaders,
  computes: GfxPassComputes,
  storages: GfxPassStorages,
  meshes: GfxPassMeshes,
  targets: GfxPassTargets,
  scene: GfxScene,
  window: GfxWindowTarget
): boolean => {
  const count: f64 = GFX_PASS_STATE[GFX_PASS_COMMANDS_AT]
  const draws: f64 = GFX_PASS_STATE[GFX_PASS_DRAWS_AT]
  let ok: boolean =
    GFX_PASS_STATE[GFX_PASS_READY_AT] !== 0.0 &&
    count >= 0.0 &&
    count <= toF64(GFX_MAX_COMMANDS) &&
    draws >= 0.0 &&
    draws <= toF64(GFX_MAX_DRAWS) &&
    targets.has(toI32(GFX_PASS_STATE[GFX_PASS_PRESENT_AT]), scene) &&
    !targetColorless(toI32(GFX_PASS_STATE[GFX_PASS_PRESENT_AT]))
  // The open pass's target, -1 before the first pass.
  let target: i32 = -1
  for (let c: i32 = 0; ok && toF64(c) < count && c < GFX_MAX_COMMANDS; c++) {
    const at: i32 = c * GFX_COMMAND_FLOATS
    if (at < 0 || at + 11 >= toI32(GFX_PASS_COMMANDS.length)) {
      ok = false
    } else {
      const op: f64 = GFX_PASS_COMMANDS[at]
      if (op === toF64(GFX_OP_PASS)) {
        target = toI32(GFX_PASS_COMMANDS[at + 1])
        ok = target === GFX_TARGET_WINDOW ? window.has() : targets.has(target, scene)
      } else if (op === toF64(GFX_OP_DRAW) || op === toF64(GFX_OP_MESH)) {
        const slot: f64 = GFX_PASS_COMMANDS[at + 3]
        const b1: i32 = toI32(GFX_PASS_COMMANDS[at + 4])
        const b2: i32 = toI32(GFX_PASS_COMMANDS[at + 5])
        const b3: i32 = toI32(GFX_PASS_COMMANDS[at + 6])
        const instances: f64 = GFX_PASS_COMMANDS[at + 7]
        const storage: i32 = toI32(GFX_PASS_COMMANDS[at + 8])
        const depth: i32 = toI32(GFX_PASS_COMMANDS[at + 10])
        ok =
          shaders.usable(toI32(GFX_PASS_COMMANDS[at + 1])) &&
          target !== -1 &&
          shaderFits(toI32(GFX_PASS_COMMANDS[at + 1]), target) &&
          slot >= 0.0 &&
          slot < toF64(GFX_MAX_DRAWS) &&
          instances >= 1.0 &&
          instances <= toF64(GFX_MAX_INSTANCES) &&
          (b1 === -1 || (targets.has(b1, scene) && !targetColorless(b1))) &&
          (b2 === -1 || (targets.has(b2, scene) && !targetColorless(b2))) &&
          (b3 === -1 || (targets.has(b3, scene) && !targetColorless(b3))) &&
          (storage === -1 || (storage >= 0 && storage < storages.count())) &&
          (depth === -1 || (depth !== target && targetDepthSampled(depth) && targets.has(depth, scene))) &&
          (op === toF64(GFX_OP_MESH)
            ? meshes.drawable(at)
            : shaderInt(toI32(GFX_PASS_COMMANDS[at + 1]), GFX_SHADER_LAYOUT_AT) === 0)
      } else if (op === toF64(GFX_OP_DISPATCH)) {
        const slot: f64 = GFX_PASS_COMMANDS[at + 5]
        ok = computes.usable(toI32(GFX_PASS_COMMANDS[at + 1])) && slot >= 0.0 && slot < toF64(GFX_MAX_DRAWS)
      } else if (op === toF64(GFX_OP_WRITE)) {
        ok = gfxWriteDrawable(at, storages.count())
      } else {
        ok = false
      }
    }
  }
  if (!ok) {
    GFX_PASS_STATE[GFX_PASS_READY_AT] = 0.0
  }
  return ok
}

/**
 * Whether the storage write command at `at` names a made storage, a whole
 * aligned range inside it and staged floats inside `GFX_PASS_WRITES`.
 *
 * @param at the command's first float in `GFX_PASS_COMMANDS`
 * @param made how many storages the device made
 * @returns whether the runner may make the write
 */
const gfxWriteDrawable = (at: i32, made: i32): boolean => {
  if (at < 0 || at + 4 >= toI32(GFX_PASS_COMMANDS.length)) {
    return false
  }
  const storage: f64 = GFX_PASS_COMMANDS[at + 1]
  const byteOffset: f64 = GFX_PASS_COMMANDS[at + 2]
  const first: f64 = GFX_PASS_COMMANDS[at + 3]
  const count: f64 = GFX_PASS_COMMANDS[at + 4]
  if (!(storage >= 0.0) || storage >= toF64(made) || storage >= toF64(GFX_PASS_STORAGES.length)) {
    return false
  }
  const id: i32 = toI32(storage)
  if (id < 0 || id >= GFX_MAX_STORAGES || id >= toI32(GFX_PASS_STORAGES.length)) {
    return false
  }
  const bytes: f64 = GFX_PASS_STORAGES[id]
  if (toF64(id) !== storage) {
    return false
  }
  if (!(byteOffset >= 0.0) || !(first >= 0.0) || !(count >= 1.0) || count > toF64(GFX_MAX_WRITE_FLOATS)) {
    return false
  }
  if (first > toF64(GFX_MAX_WRITE_FLOATS) - count || byteOffset > bytes - count * 4.0) {
    return false
  }
  // Each is in the i32 range by now, so the truncation tests a whole number.
  const offsetWhole: i32 = toI32(byteOffset)
  return (
    toF64(offsetWhole) === byteOffset &&
    offsetWhole % 4 === 0 &&
    toF64(toI32(first)) === first &&
    toF64(toI32(count)) === count
  )
}

/**
 * Makes each of the frame's storage writes, in the order recorded.
 *
 * @param gpu the context
 * @param count the frame's commands
 * @param storages the storages written
 * @param scratch the array the floats are copied through
 */
const gfxReplayWrites = (gpu: GpuContext, count: i32, storages: GfxPassStorages, scratch: f32[]): void => {
  for (let c: i32 = 0; c < count && c < GFX_MAX_COMMANDS; c++) {
    const at: i32 = c * GFX_COMMAND_FLOATS
    if (at >= 0 && at < toI32(GFX_PASS_COMMANDS.length) && GFX_PASS_COMMANDS[at] === toF64(GFX_OP_WRITE)) {
      storages.writeAt(gpu, at, scratch)
    }
  }
}

/**
 * Records draw command `at` into `run`'s pass: its pipeline, its cached
 * group with its uniform slot's offset, then the draw.
 */
const gfxReplayDraw = (
  run: GfxPassRun,
  at: i32,
  shaders: GfxPassShaders,
  targets: GfxPassTargets,
  groups: GfxPassGroups,
  scene: GfxScene,
  storages: GfxPassStorages,
  meshes: GfxPassMeshes,
  kit: GfxPassKit
): void => {
  if (at < 0 || at + 11 >= toI32(GFX_PASS_COMMANDS.length)) {
    return
  }
  const k = groups.groupFor(
    toI32(GFX_PASS_COMMANDS[at + 4]),
    toI32(GFX_PASS_COMMANDS[at + 5]),
    toI32(GFX_PASS_COMMANDS[at + 6]),
    toI32(GFX_PASS_COMMANDS[at + 8]),
    toI32(GFX_PASS_COMMANDS[at + 10]),
    toI32(GFX_PASS_COMMANDS[at + 11]),
    targets,
    scene,
    storages,
    kit
  )
  const vertices: f64 = GFX_PASS_COMMANDS[at + 2]
  const instances: f64 = GFX_PASS_COMMANDS[at + 7]
  const slot: i32 = toI32(GFX_PASS_COMMANDS[at + 3])
  const shader: i32 = toI32(GFX_PASS_COMMANDS[at + 1])
  if (
    k >= 0 &&
    slot >= 0 &&
    slot < GFX_MAX_DRAWS &&
    (run.shader === shader || shaders.setOn(shader, run)) &&
    groups.setOn(k, run, slot)
  ) {
    run.shader = shader
    if (GFX_PASS_COMMANDS[at] === toF64(GFX_OP_MESH)) {
      meshes.drawOn(run, toI32(vertices), GFX_PASS_COMMANDS[at + 9], instances)
    } else {
      run.draw(vertices, instances)
    }
  }
}

/**
 * Records and submits the frame's dispatches, all of them in record order
 * in one compute pass of their own encoder, before the frame's first
 * render pass. It calls the shim directly, so it allocates nothing.
 */
const gfxReplayDispatches = (gpu: GpuContext, count: i32, computes: GfxPassComputes): void => {
  let any = false
  for (let c: i32 = 0; !any && c < count && c < GFX_MAX_COMMANDS; c++) {
    const at: i32 = c * GFX_COMMAND_FLOATS
    any = at >= 0 && at < toI32(GFX_PASS_COMMANDS.length) && GFX_PASS_COMMANDS[at] === toF64(GFX_OP_DISPATCH)
  }
  if (!any) {
    return
  }
  using enc = new GfxPassEncoder(gpu)
  using run = new GfxComputeRun(enc)
  for (let c: i32 = 0; c < count && c < GFX_MAX_COMMANDS; c++) {
    const at: i32 = c * GFX_COMMAND_FLOATS
    if (at >= 0 && at < toI32(GFX_PASS_COMMANDS.length) && GFX_PASS_COMMANDS[at] === toF64(GFX_OP_DISPATCH)) {
      computes.dispatchAt(run, at)
    }
  }
}

/**
 * Records and submits commands `from` up to `to` of the frame's passes in
 * one encoder: each pass is ended before the next begins, and each draw
 * binds its pipeline, its group and its uniform slot. It calls the shim
 * directly, so it allocates nothing.
 */
const gfxReplay = (
  gpu: GpuContext,
  from: i32,
  to: i32,
  shaders: GfxPassShaders,
  targets: GfxPassTargets,
  groups: GfxPassGroups,
  scene: GfxScene,
  storages: GfxPassStorages,
  meshes: GfxPassMeshes,
  kit: GfxPassKit,
  window: GfxWindowTarget,
  shown: RenderTarget,
  activeWidth: f64,
  activeHeight: f64
): void => {
  if (from >= to) {
    return
  }
  using enc = new GfxPassEncoder(gpu)
  let c: i32 = from < 0 ? toI32(0) : from
  while (c < to) {
    if (c < 0 || c >= GFX_MAX_COMMANDS) {
      return
    }
    const at: i32 = c * GFX_COMMAND_FLOATS
    if (at + 7 >= toI32(GFX_PASS_COMMANDS.length)) {
      return
    }
    c = c + 1
    if (GFX_PASS_COMMANDS[at] === toF64(GFX_OP_PASS)) {
      using run = new GfxPassRun(enc, targets, scene, window, gpu, shown, at, activeWidth, activeHeight)
      // The draws after a pass are its own, up to the next pass.
      let more = true
      while (more && c < to && c < GFX_MAX_COMMANDS) {
        const dat: i32 = c * GFX_COMMAND_FLOATS
        if (
          dat < 0 ||
          dat + 7 >= toI32(GFX_PASS_COMMANDS.length) ||
          (GFX_PASS_COMMANDS[dat] !== toF64(GFX_OP_DRAW) && GFX_PASS_COMMANDS[dat] !== toF64(GFX_OP_MESH))
        ) {
          more = false
        } else {
          gfxReplayDraw(run, dat, shaders, targets, groups, scene, storages, meshes, kit)
          c = c + 1
        }
      }
    }
  }
}

/**
 * Makes the shim's frame texture: the one `nishPageGfxPresent` writes a lent
 * buffer to, row-major, `GFX_FRAMEBUFFER_MAX_WIDTH` pixels a texture row.
 *
 * @param device the device whose queue writes it
 * @param texture the texture, `GFX_FRAMEBUFFER_MAX_WIDTH` texels wide
 * @returns the lend, which `nishgfx_frame_unbind` closes
 */
// biome-ignore lint/style/useNamingConvention: the C symbol in runtime/gfx/nish-gfx.c, named as std/gpu/sys.ts names the shim's others
declare function nishgfx_frame_bind(device: NishGfxDevice, texture: NishGfxTexture): CPtr | null

/**
 * Unmakes the shim's frame texture, so that a lent present answers 0.
 *
 * @param lend what `nishgfx_frame_bind` answered
 */
// biome-ignore lint/style/useNamingConvention: the C symbol in runtime/gfx/nish-gfx.c, named as std/gpu/sys.ts names the shim's others
declare function nishgfx_frame_unbind(lend: CPtr): void

/**
 * Lends the shim the device `nish/gfx/image` makes its images on.
 *
 * @param device the run's device
 * @returns the lend, which `nishgfx_images_unbind` closes
 */
// biome-ignore lint/style/useNamingConvention: the C symbol in runtime/gfx/nish-gfx.c, named as std/gpu/sys.ts names the shim's others
declare function nishgfx_images_bind(device: NishGfxDevice): CPtr | null

/**
 * Releases every image and takes the device back, so that an image made or
 * written after it answers 0.
 *
 * @param lend what `nishgfx_images_bind` answered
 */
// biome-ignore lint/style/useNamingConvention: the C symbol in runtime/gfx/nish-gfx.c, named as std/gpu/sys.ts names the shim's others
declare function nishgfx_images_unbind(lend: CPtr): void

/**
 * Lends the shim the device `nish/gfx/mesh` sends its meshes to.
 *
 * @param device the run's device
 * @returns the lend, which `nishgfx_meshes_unbind` closes
 */
// biome-ignore lint/style/useNamingConvention: the C symbol in runtime/gfx/nish-gfx.c, named as std/gpu/sys.ts names the shim's others
declare function nishgfx_meshes_bind(device: NishGfxDevice): CPtr | null

/**
 * Releases every mesh and takes the device back, so that a mesh declared or
 * filled after it answers 0.
 *
 * @param lend what `nishgfx_meshes_bind` answered
 */
// biome-ignore lint/style/useNamingConvention: the C symbol in runtime/gfx/nish-gfx.c, named as std/gpu/sys.ts names the shim's others
declare function nishgfx_meshes_unbind(lend: CPtr): void

/**
 * Whether all of `mesh` reached the GPU and its largest index is a vertex at
 * `stride` bytes each.
 *
 * @param mesh the mesh's id, any number
 * @param stride the bytes of a vertex
 * @returns 1 when it may be drawn, else 0
 */
// biome-ignore lint/style/useNamingConvention: the C symbol in runtime/gfx/nish-gfx.c, named as std/gpu/sys.ts names the shim's others
declare function nishgfx_meshes_drawable(mesh: i32, stride: u32): i32

/**
 * Writes the instances a frame draws its meshes with, `floats` of `data`'s
 * `count`, to a buffer the first call makes and the lend's end releases.
 *
 * @param data the instances' floats
 * @param count the floats in `data`
 * @param floats how many of them to write, at most 65,536
 */
// biome-ignore lint/style/useNamingConvention: the C symbol in runtime/gfx/nish-gfx.c, named as std/gpu/sys.ts names the shim's others
declare function nishgfx_meshes_write_instances(data: readonly f32[], count: u64, floats: u64): void

/**
 * Draws a mesh `nishgfx_meshes_drawable` answered 1 for, setting the buffers
 * the pass's last mesh did not.
 *
 * @param pass the pass being recorded
 * @param mesh the mesh's id
 * @param last the mesh the pass drew before it, or -1
 * @param first the first instance
 * @param instances the instance count
 */
// biome-ignore lint/style/useNamingConvention: the C symbol in runtime/gfx/nish-gfx.c, named as std/gpu/sys.ts names the shim's others
declare function nishgfx_pass_draw_mesh(
  pass: NishGfxPass,
  mesh: i32,
  last: i32,
  first: u32,
  instances: u32
): void

/**
 * Makes the smaller levels of every image layer written since the last call,
 * which is nothing when none was.
 */
// biome-ignore lint/style/useNamingConvention: the C symbol in runtime/gfx/nish-gfx.c, named as std/gpu/sys.ts names the shim's others
declare function nishgfx_images_levels(): i32

/**
 * The texture rows a window of `width` by `height` pixels lends: enough for
 * its pixels at `GFX_FRAMEBUFFER_MAX_WIDTH` a row, from
 * `GFX_FRAMEBUFFER_MAX_HEIGHT` to `GFX_FRAMEBUFFER_MAX_LENT`'s rows.
 */
const gfxLentRows = (width: u32, height: u32): i32 => {
  const most: i32 = 8192
  if (width > toU32(GFX_MAX_WINDOW_SIDE) || height > toU32(GFX_MAX_WINDOW_SIDE)) {
    return GFX_FRAMEBUFFER_MAX_HEIGHT
  }
  const w: i32 = toI32(width)
  const h: i32 = toI32(height)
  if (w < 1 || h < 1 || w > GFX_MAX_WINDOW_SIDE || h > GFX_MAX_WINDOW_SIDE) {
    return GFX_FRAMEBUFFER_MAX_HEIGHT
  }
  const pixels: i32 = w * h
  const rows: i32 = (pixels + 959) / 960
  if (rows < GFX_FRAMEBUFFER_MAX_HEIGHT) {
    return GFX_FRAMEBUFFER_MAX_HEIGHT
  }
  return rows > most ? most : rows
}

/** Binds `frame` as the framebuffer texture of the window's, the overlay's and the scene's groups. */
const gfxBindFrame = (
  group: BindGroup,
  overlay: BindGroup,
  scene: GfxScene,
  table: Buffer,
  atlas: Texture,
  frame: Texture,
  camera: Buffer
): Result<boolean, GpuError> => {
  group.bindTexture(toI32(2), frame).orReturn()
  overlay.bindTexture(toI32(2), frame).orReturn()
  scene.bind(table, atlas, frame, camera)
  return Ok(true)
}

/**
 * Lends a frame texture to the shim for one outer turn, so that
 * `gfxPresentPixels` writes a caller's buffer straight to it, and takes it
 * back when the turn's `using` ends, before the texture is released.
 */
class GfxFrameLend {
  /** The shim's lend, or null when it holds no texture. */
  private readonly lend: CPtr | null

  /**
   * Lends `frame` on `gpu`'s device.
   *
   * @param gpu the context
   * @param frame the texture, `GFX_FRAMEBUFFER_MAX_WIDTH` texels wide
   */
  constructor(gpu: GpuContext, frame: Texture) {
    const d = gpu.device
    const t = frame.texture
    this.lend = d !== null && t !== null ? nishgfx_frame_bind(d, t) : null
  }

  /**
   * Whether the shim holds the texture.
   *
   * @returns true once lent
   */
  bound(): boolean {
    const k = this.lend
    return k !== null
  }

  /** Takes the texture back from the shim. */
  [Symbol.dispose](): void {
    const k = this.lend
    if (k !== null) {
      nishgfx_frame_unbind(k)
    }
  }
}

/**
 * Lends the run's device to the shim for `nish/gfx/image`, from before
 * `App.setup` to the end of the run, and releases the images with the run.
 */
class GfxImageLend {
  /** The shim's lend, or null when it holds no device. */
  private readonly lend: CPtr | null

  /**
   * Lends `gpu`'s device.
   *
   * @param gpu the context
   */
  constructor(gpu: GpuContext) {
    const d = gpu.device
    this.lend = d !== null ? nishgfx_images_bind(d) : null
  }

  /**
   * Whether the shim holds the device.
   *
   * @returns true once lent
   */
  bound(): boolean {
    const k = this.lend
    return k !== null
  }

  /** Makes the smaller levels of what was written since the last call. */
  levels(): void {
    nishgfx_images_levels()
  }

  /** Releases the images and takes the device back from the shim. */
  [Symbol.dispose](): void {
    const k = this.lend
    if (k !== null) {
      nishgfx_images_unbind(k)
    }
  }
}

/**
 * Lends the run's device to the shim for `nish/gfx/mesh`, from before
 * `App.setup` to the end of the run, and releases the meshes with the run.
 */
class GfxMeshLend {
  /** The shim's lend, or null when it holds no device. */
  private readonly lend: CPtr | null

  /**
   * Lends `gpu`'s device.
   *
   * @param gpu the context
   */
  constructor(gpu: GpuContext) {
    const d = gpu.device
    this.lend = d !== null ? nishgfx_meshes_bind(d) : null
  }

  /**
   * Whether the shim holds the device.
   *
   * @returns true once lent
   */
  bound(): boolean {
    const k = this.lend
    return k !== null
  }

  /** Releases the meshes and takes the device back from the shim. */
  [Symbol.dispose](): void {
    const k = this.lend
    if (k !== null) {
      nishgfx_meshes_unbind(k)
    }
  }
}

/**
 * nish-gfx.c's: rumbles the gamepad in `slot` of the window polled last, its
 * motors at 0 to 65535. Answers -1 for a slot or value out of range, 0 for no pad.
 */
// biome-ignore lint/style/useNamingConvention: the C symbol's own name
declare function nishgfx_pad_rumble(slot: i32, low: i32, high: i32, ms: i32): i32

/**
 * nish-gfx.c's: turns relative mouse mode on (1) or off (0) for the window
 * polled last. Answers 1 when SDL did, 0 when it refused or no window polled.
 */
// biome-ignore lint/style/useNamingConvention: the C symbol's own name
declare function nishgfx_relative_mouse(on: i32): i32

/**
 * Locks or releases the pointer as the player's last click, Escape or the
 * program asked. Answers whether it had something to do.
 */
const playLock = (): boolean => {
  const change = gfxPointerLockChange()
  if (change < 0) {
    return false
  }
  gfxPointerLocked(nishgfx_relative_mouse(change) === 1 && change === 1)
  return true
}

/** nish-gfx.c's NISHGFX_EVENT_TEXT: a text was typed, or an input method is done with one. */
const GFX_WINDOW_TYPED: i32 = 26

/** nish-gfx.c's NISHGFX_EVENT_TEXT_EDITING: an input method is making a text. */
const GFX_WINDOW_COMPOSED: i32 = 27

/**
 * nish-gfx.c's: copies the text of the event that was read last into `out`, of
 * `n` bytes. Answers its bytes, or -1 when `out` is shorter.
 */
// biome-ignore lint/style/useNamingConvention: the C symbol's own name
declare function nishgfx_event_text(out: u8[], n: u64): i32

/**
 * nish-gfx.c's: starts text input in the window polled last, for a field that is
 * one `line` or `masked` when they are 1, or stops it with an `on` of 0. Answers
 * 0, or -1 when the window refuses.
 */
// biome-ignore lint/style/useNamingConvention: the C symbol's own name
declare function nishgfx_text_listen(on: i32, line: i32, masked: i32): i32

/** nish-gfx.c's: says where the cursor is, in pixels. Answers 0, or -1 when the window refuses. */
// biome-ignore lint/style/useNamingConvention: the C symbol's own name
declare function nishgfx_text_area(x: i32, y: i32, width: i32, height: i32): i32

/** nish-gfx.c's: puts the first `length` of `text`'s `n` bytes on the clipboard. Answers 0, or -1 when it cannot. */
// biome-ignore lint/style/useNamingConvention: the C symbol's own name
declare function nishgfx_clipboard_set(text: u8[], n: u64, length: i32): i32

/**
 * nish-gfx.c's: copies the clipboard's text into `out`, of `n` bytes. Answers its
 * bytes, 0 when there is none, or -1 for one that is too long.
 */
// biome-ignore lint/style/useNamingConvention: the C symbol's own name
declare function nishgfx_clipboard_get(out: u8[], n: u64): i32

/** The text that came from the window or the clipboard last: GFX_CLIPBOARD_BYTES long. */
const GFX_NATIVE_TEXT = new Array<u8>(65536)

/** What was done of what `GFX_TEXT` asks: its turn, its field, its copies and its asks. */
const GFX_NATIVE_TEXT_DONE = new Int32Array(4)

// The rooms are module storage, whose length the compiler proves only through a parameter.
const heardIn = (room: u8[]): i32 => nishgfx_event_text(room, toU64(room.length))

const clipboardIn = (room: u8[]): i32 => nishgfx_clipboard_get(room, toU64(room.length))

const copyFrom = (room: u8[], length: i32): void => {
  nishgfx_clipboard_set(room, toU64(room.length), length)
}

/** Puts the text a window event brought among the keys, for the field that takes text. */
const hearText = (event: readonly i32[]): void => {
  if (toI32(event.length) === 0 || GFX_TEXT[GFX_TEXT_ON] === 0) {
    return
  }
  const kind = event[0]
  if (kind !== GFX_WINDOW_TYPED && kind !== GFX_WINDOW_COMPOSED) {
    return
  }
  const length = heardIn(GFX_NATIVE_TEXT)
  if (kind === GFX_WINDOW_TYPED) {
    gfxPushText(GFX_WROTE_TYPED, 0, 0, GFX_NATIVE_TEXT, length)
  } else if (toI32(event.length) > 5) {
    gfxPushComposed(GFX_NATIVE_TEXT, length, event[4], event[5])
  }
}

/**
 * Does what `GFX_TEXT` asks of the window and the clipboard. Answers whether it
 * brought a text, which a frame has to read.
 */
const playText = (): boolean => {
  const turn = GFX_TEXT[GFX_TEXT_TURNS]
  if (GFX_NATIVE_TEXT_DONE[0] !== turn) {
    GFX_NATIVE_TEXT_DONE[0] = turn
    const field = GFX_TEXT[GFX_TEXT_ON]
    if (GFX_NATIVE_TEXT_DONE[1] !== field) {
      GFX_NATIVE_TEXT_DONE[1] = field
      nishgfx_text_listen(field, GFX_TEXT[GFX_TEXT_LINE], GFX_TEXT[GFX_TEXT_MASKED])
    }
    if (field !== 0) {
      nishgfx_text_area(
        GFX_TEXT[GFX_TEXT_X],
        GFX_TEXT[GFX_TEXT_Y],
        GFX_TEXT[GFX_TEXT_WIDTH],
        GFX_TEXT[GFX_TEXT_HEIGHT]
      )
    }
  }
  const copies = GFX_TEXT[GFX_TEXT_COPIES]
  if (GFX_NATIVE_TEXT_DONE[2] !== copies) {
    GFX_NATIVE_TEXT_DONE[2] = copies
    copyFrom(GFX_TEXT_CLIP, GFX_TEXT[GFX_TEXT_COPIED])
  }
  const asks = GFX_TEXT[GFX_TEXT_ASKS]
  if (GFX_NATIVE_TEXT_DONE[3] === asks) {
    return false
  }
  // A full ring can put the answer off until another field takes text, which did not ask.
  if (GFX_TEXT[GFX_TEXT_ASKER] !== GFX_TEXT[GFX_TEXT_ON]) {
    GFX_NATIVE_TEXT_DONE[3] = asks
    return false
  }
  const length = clipboardIn(GFX_NATIVE_TEXT)
  // With no room for the answer, the next turn asks again.
  if (
    length > 0
      ? gfxPushText(GFX_WROTE_PASTED, 0, 0, GFX_NATIVE_TEXT, length)
      : gfxPushText(GFX_WROTE_REFUSED, 0, 0, GFX_NATIVE_TEXT, 0)
  ) {
    GFX_NATIVE_TEXT_DONE[3] = asks
  }
  return true
}

/** Plays and clears each rumble `gfxPadRumble` asked for since the last turn. */
const gfxPlayRumble = (): void => {
  for (let slot: i32 = 0; slot < GFX_PADS; slot++) {
    const base: i32 = 4 * slot
    if (base >= 0 && base + 3 < toI32(GFX_PAD_RUMBLE.length) && GFX_PAD_RUMBLE[base] !== 0) {
      GFX_PAD_RUMBLE[base] = 0
      nishgfx_pad_rumble(slot, GFX_PAD_RUMBLE[base + 1], GFX_PAD_RUMBLE[base + 2], GFX_PAD_RUMBLE[base + 3])
    }
  }
}

/**
 * nish-gfx.c's: takes sound `id`, `length` samples of `pool` (`n` samples
 * long) from `start` at `rate` Hz, opening the audio device on the first.
 * Answers 0, or -1 for an id, range or rate it refuses.
 */
// biome-ignore lint/style/useNamingConvention: the C symbol's own name
declare function nishgfx_audio_sound(
  id: i32,
  pool: Float32Array,
  n: u64,
  start: i32,
  length: i32,
  rate: i32
): i32

/**
 * nish-gfx.c's: plays sound `sound` on `voice` at `volume` 0 to 1, `pan` -1 to
 * 1 and `rate` times its speed, low-passed at `cutoff` Hz, silent when
 * `muted`. Answers 1 for a play heard, 0 for one counted
 * and not heard (muted, no device, or a sound it never took).
 */
// biome-ignore lint/style/useNamingConvention: the C symbol's own name
declare function nishgfx_audio_play(
  voice: i32,
  sound: i32,
  volume: f64,
  pan: f64,
  rate: f64,
  cutoff: f64,
  muted: i32
): i32

/** nish-gfx.c's: stops what `voice` plays. */
// biome-ignore lint/style/useNamingConvention: the C symbol's own name
declare function nishgfx_audio_stop(voice: i32): void

/** nish-gfx.c's: sets every voice's shared volume, 0 to 1, before the limit on their sum. */
// biome-ignore lint/style/useNamingConvention: the C symbol's own name
declare function nishgfx_audio_gain(gain: f64): void

/** nish-gfx.c's: 1 while `voice`'s last play has time left to sound, else 0. */
// biome-ignore lint/style/useNamingConvention: the C symbol's own name
declare function nishgfx_audio_busy(voice: i32): i32

/**
 * Hands the runtime each sound `gfxAddSound` (nish/gfx/audio) added since the
 * last call, then starts and stops what `gfxPlaySound` and `gfxStopSound`
 * asked, and frees each voice whose sound has ended. A window's turn calls it;
 * an offscreen run's turn calls it too. With no audio device, or muted, a play
 * is counted and not heard.
 */
const gfxPlayAudio = (): void => {
  const muted: i32 = GFX_AUDIO[2] !== 0.0 ? 1 : 0
  const loaded: f64 = GFX_AUDIO[6]
  const sounds: f64 = GFX_AUDIO[0]
  for (let id: i32 = 0; id < GFX_SOUND_MAX; id++) {
    const at: i32 = GFX_SOUND_WORDS * id
    if (toF64(id) >= loaded && toF64(id) < sounds && at + 2 < toI32(GFX_SOUND_TABLE.length)) {
      const start: i32 = toI32(GFX_SOUND_TABLE[at])
      const length: i32 = toI32(GFX_SOUND_TABLE[at + 1])
      gfxLoadSound(id, GFX_SOUND_POOL, start, length, toI32(GFX_SOUND_TABLE[at + 2]))
    }
  }
  GFX_AUDIO[6] = sounds
  // After the loads, the first of which opens the device, and before the plays.
  nishgfx_audio_gain(muted === 1 ? 0.0 : 1.0 - GFX_AUDIO[8])
  GFX_AUDIO[4] = GFX_AUDIO[4] + GFX_AUDIO[7]
  GFX_AUDIO[7] = 0.0
  for (let voice: i32 = 0; voice < GFX_VOICES; voice++) {
    const at: i32 = GFX_VOICE_WORDS * voice
    if (at + 9 < toI32(GFX_VOICE_TABLE.length)) {
      gfxPlayVoice(voice, at, muted)
    }
  }
}

/** Hands sound `id`, `length` samples of `pool` from `start` at `rate` Hz, to nish-gfx.c. */
const gfxLoadSound = (id: i32, pool: Float32Array, start: i32, length: i32, rate: i32): void => {
  nishgfx_audio_sound(id, pool, toU64(pool.length), start, length, rate)
}

/** Plays, stops or frees `voice`, whose record starts at word `at`, by what changed since the last turn. */
const gfxPlayVoice = (voice: i32, at: i32, muted: i32): void => {
  if (at < 0 || at + 9 >= toI32(GFX_VOICE_TABLE.length)) {
    return
  }
  const play: f64 = GFX_VOICE_TABLE[at]
  const stopped: boolean = GFX_VOICE_TABLE[at + 4] === play
  if (GFX_VOICE_TABLE[at + 6] !== play) {
    GFX_VOICE_TABLE[at + 6] = play
    if (stopped) {
      // Played and stopped in one turn: nothing new starts, but a sound an
      // earlier stop freed the voice from may still be sounding on it.
      GFX_VOICE_TABLE[at + 7] = play
      nishgfx_audio_stop(voice)
    } else {
      const sound: i32 = toI32(GFX_VOICE_TABLE[at + 1])
      const heard = nishgfx_audio_play(
        voice,
        sound,
        GFX_VOICE_TABLE[at + 2],
        GFX_VOICE_TABLE[at + 3],
        GFX_VOICE_TABLE[at + 8],
        GFX_VOICE_TABLE[at + 9],
        muted
      )
      GFX_AUDIO[3] = GFX_AUDIO[3] + 1.0
      GFX_AUDIO[5] = heard === 1 ? GFX_AUDIO[5] : GFX_AUDIO[5] + 1.0
    }
  }
  if (stopped && GFX_VOICE_TABLE[at + 7] !== play) {
    GFX_VOICE_TABLE[at + 7] = play
    nishgfx_audio_stop(voice)
  }
  if (!stopped && GFX_VOICE_TABLE[at + 5] !== 0.0 && nishgfx_audio_busy(voice) === 0) {
    GFX_VOICE_TABLE[at + 5] = 0.0
  }
}
