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
import { GpuContext, GpuError, openGpu, openOffscreenGpu } from "nish/gpu/context"
import { GPU_BUFFER_UNIFORM, GPU_BUFFER_VERTEX, Buffer, createBuffer } from "nish/gpu/buffer"
import {
  GPU_BLEND_ALPHA,
  GPU_VERTEX_F32X4,
  RenderPipelineBuilder,
  createRenderPipeline,
  createShaderModule,
} from "nish/gpu/pipeline"
import { createBindGroup, createTexture } from "nish/gpu/texture"
import { RenderPass, beginFrame, createRenderTarget } from "nish/gpu/frame"
import {
  nishgfx_event_read,
  nishgfx_events_poll,
  nishgfx_events_wait,
  nishgfx_pass_set_vertex_buffer,
  nishgfx_window_set_fullscreen,
} from "nish/gpu/sys"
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
// every sprite from the world to clip space.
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

/**
 * A game: its hooks and settings, which `runApp` runs. Every field but
 * `draw` has a default; set them one by one after `new App(draw)`.
 */
export class App {
  /** The fixed steps a second, 1 to 10000: 60 by default. */
  stepsPerSecond: f64
  /** The window's title. */
  title: string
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
  /** The loop's turns before it returns, 0 for no limit: for tests. Under `GFX_RUN_WAIT_EVENTS` a turn that waits counts. */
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
  const steps = sched.begin(nowMs)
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

/** Opens the GPU for `app` and runs its loop. */
const gfxRun = (app: App): Result<i32, GpuError> => {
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

  if (GFX_FRAME[0] === 0.0 && GFX_FRAME[1] === 0.0 && GFX_FRAME[2] === 0.0 && GFX_FRAME[3] === 0.0) {
    GFX_FRAME[3] = 1.0
  }
  const sched = appScheduler(app)
  let turn: i32 = 0
  let running = true
  while (running && (app.frames <= 0 || turn < app.frames)) {
    native.poll(gpu)
    if (gfxTakeRedraw()) {
      sched.request()
    }
    if (native.drain(gpu, sched, event)) {
      running = false
    }
    if (running && sched.due()) {
      runFrame(app, sched, gfxNow(app, turn))
      if (gfxTakeRedraw()) {
        sched.request()
      }
      if (gfxSyncAtlas(atlasBytes)) {
        atlas.write(gpu, atlasBytes).orReturn()
      }
      const fbw = gfxFramebufferSide(GFX_FRAME[4], GFX_FRAMEBUFFER_MAX_WIDTH)
      const fbh = gfxFramebufferSide(GFX_FRAME[5], GFX_FRAMEBUFFER_MAX_HEIGHT)
      if (gfxFramebufferBytes(frameBytes, fbw, fbh)) {
        frame.write(gpu, frameBytes).orReturn()
      }
      gfxFillTable(words, fbw, fbh)
      table.writeU32(gpu, toI32(0), words).orReturn()
      gfxFillCamera(view)
      cameraBuffer.writeF32(gpu, toI32(0), view).orReturn()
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
          instances.writeF32(gpu, offset + at, chunk).orReturn()
        }
      }
      gpu.poll()
      {
        using pass = beginFrame(
          gpu,
          target,
          GFX_FRAME[0],
          GFX_FRAME[1],
          GFX_FRAME[2],
          GFX_FRAME[3]
        ).orReturn()
        pass.setPipeline(pipeline)
        pass.setBindGroup(toI32(0), group).orReturn()
        native.drawRuns(pass, instances, offset, partBytes, fbw > 0 && fbh > 0)
      }
      gpu.endFrame().orReturn()
    } else if (running) {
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
    if (turn < GFX_MAX_COUNT) {
      turn = turn + 1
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
 * as 1 so no sprite divides by it.
 */
const gfxFillCamera = (view: f32[]): void => {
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
}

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

  /** A pump that has read no event. */
  constructor() {
    this.events = 0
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
   * Records the frame's draws on `pass`: the framebuffer first when one is
   * presented, then one instanced draw a run.
   *
   * @param pass the frame's pass
   * @param instances the ring buffer
   * @param offset the byte offset of this frame's part
   * @param partBytes the bytes of one part
   * @param framebuffer whether the frame presents the framebuffer
   */
  drawRuns(pass: RenderPass, instances: Buffer, offset: i32, partBytes: i32, framebuffer: boolean): void {
    const p = pass.pass
    const b = instances.buffer
    if (p === null || b === null || offset < 0 || partBytes < 1) {
      return
    }
    nishgfx_pass_set_vertex_buffer(p, 0, b, toU64(offset), toU64(partBytes))
    if (
      framebuffer &&
      pass.drawFrom(GFX_QUAD_VERTICES, GFX_ONE_INSTANCE, GFX_NO_VERTEX, GFX_MAX_SPRITES).isErr()
    ) {
      return
    }
    const count = GFX_RUNS[0]
    for (let k: i32 = 0; k < count && k < GFX_MAX_SPRITES; k++) {
      const at: i32 = toI32(1) + 3 * k
      if (at + 2 < toI32(GFX_RUNS.length)) {
        const texture = GFX_RUNS[at]
        const first = GFX_RUNS[at + 1]
        const n = GFX_RUNS[at + 2]
        if (
          texture >= 0 &&
          texture < GFX_MAX_TEXTURES &&
          first >= 0 &&
          n > 0 &&
          first <= GFX_MAX_SPRITES &&
          n <= GFX_MAX_SPRITES &&
          first + n <= GFX_MAX_SPRITES &&
          pass.drawFrom(GFX_QUAD_VERTICES, n, GFX_NO_VERTEX, first).isErr()
        ) {
          return
        }
      }
    }
  }
}
