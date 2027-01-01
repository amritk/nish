/**
 * `nish/gfx` in the browser: what a wasm32 build compiles in place of
 * `std/gfx.ts` (the two export the same names and signatures,
 * `src/features/module-storage/twins.ts`). The page runs the loop, not the module: `runApp`
 * stores the settings in `GFX_APP` and returns, and `nish/page/gfx`
 * (`runtime/page-gfx.mjs`) reads them once the game's `start` export returns, then calls the
 * `step`, `update` and `draw` exports by name each frame on the clock of
 * `nish/gfx/clock`, and draws what `draw` left in `nish/gfx/sprite`'s and
 * `nish/gfx/framebuffer`'s storage with the page's WebGPU. No function
 * reference crosses to the page, which is why the hooks must be exported.
 * `runFrame` and `appScheduler` are here too, so a test steps the same frame
 * on either target.
 */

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
  gfxWindowKnown,
} from "nish/gfx/clock"
import { gfxBeginFrame } from "nish/gfx/sprite"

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

/**
 * The last frame's CPU time in milliseconds natively. The page times a
 * frame by the GPU's work, not the CPU's, so in the browser it is always 0.
 *
 * @returns 0
 */
export const frameCpuMs = (): f64 => 0.0

// GFX_APP's slot the page writes each frame's time into, before `update`:
// runtime/page-gfx.mjs's APP_FRAME_TIME.
const GFX_APP_FRAME_TIME: i32 = 9
// GFX_APP's slots for dynamic resolution, the page's APP_DYNAMIC,
// APP_MIN_SCALE, APP_MAX_SCALE and APP_SCALE: `runApp` writes the first three
// and the page writes the scale it draws each frame at into the last, before
// the frame's hooks run.
const GFX_APP_DYNAMIC: i32 = 10
const GFX_APP_MIN_SCALE: i32 = 11
const GFX_APP_MAX_SCALE: i32 = 12
const GFX_APP_SCALE: i32 = 13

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
export const frameTimeMs = (): f64 => GFX_APP[GFX_APP_FRAME_TIME]

/**
 * The scale this frame is drawn at: under `dynamicResolution` the page
 * draws the scene into the corner of its target that the scale sets and
 * stretches that over the canvas, as the native loop does, so it falls
 * below 1 while frames run slow. Without it the page draws at 1.
 *
 * @returns the scale, above 0 and at most 1
 */
export const frameScale = (): f64 => {
  const scale: f64 = GFX_APP[GFX_APP_SCALE]
  return scale > 0.0 && scale <= 1.0 ? scale : 1.0
}

/**
 * How the window presents: the canvas presents itself, so in the browser it
 * is always 0, as `App.presentMode` is.
 *
 * @returns 0
 */
export const framePresentMode = (): i32 => 0

/**
 * The display's refresh rate: the page reports none, so in the browser it is
 * always 0, as `App.refreshHz` is.
 *
 * @returns 0
 */
export const frameRefreshHz = (): f64 => 0.0

/**
 * Copies the GPU adapter's name into `out`: the page names none, so in the
 * browser it copies nothing, as `App.adapter` is "".
 *
 * @param out the bytes the name would be copied into
 * @returns 0
 */
export const adapterName = (out: u8[]): i32 => {
  // None of out's bytes is written: the page names no adapter.
  const copied: i32 = 0
  return copied <= toI32(out.length) ? copied : 0
}

/**
 * Ends the running loop natively. The page runs the browser's loop and has
 * no way in from here, so in the browser it does nothing and the page keeps
 * drawing.
 */
export const stopApp = (): void => {
  // The page's loop is the browser's: nothing here can end it.
}

// Where a counter the loop keeps stops: it saturates rather than wraps.
const GFX_MAX_COUNT: i32 = 2147483647

/**
 * A game: its hooks and settings, which `runApp` runs. Every field but
 * `draw` has a default; set them one by one after `new App(draw)`.
 */
export class App {
  /** The fixed steps a second, 1 to 10000: 60 by default. */
  stepsPerSecond: f64
  /** The window's title. */
  title: string
  /** The name of the GPU adapter: always "" in the browser, where the page names none. */
  adapter: string
  /** Above 0, the clock reads turn `n` as `n * fakeFrameMs` milliseconds instead of the real time: for tests. */
  fakeFrameMs: f64
  /** The lowest scale dynamic resolution draws at: 0.5 by default. */
  minScale: f64
  /** The highest scale dynamic resolution draws at: 1 by default. */
  maxScale: f64
  /** The scale the last frame was drawn at, under `runFrame`; the page's frames answer `frameScale()`. */
  scale: f64
  /** The display's refresh rate, which dynamic resolution budgets against: 0 here, where the page reports none. */
  refreshHz: f64
  /**
   * The highest device pixel ratio the canvas is backed at, or 0, the
   * default, for no cap: on a display of ratio 3, a cap of 2 backs each CSS
   * pixel with 2 by 2 device pixels instead of 3 by 3. The page applies it
   * when it first sizes the canvas and on every resize.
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
  /** The times dynamic resolution remade its target for a new window size: always 0 in the browser, whose target is made once at the app's size. */
  sceneResizes: i32
  /** The GPU buffers the native device has made: always 0 in the browser, where a check counts them through the device it hands the page. */
  buffersCreated: i32
  /** The GPU textures the native device has made: always 0 in the browser, as `buffersCreated` is. */
  texturesCreated: i32
  /** How the window presents natively, a `GFX_PRESENT_*` mode: always 0 in the browser, whose canvas presents itself. */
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
   * Draw each frame at a scale its time sets and stretch it over the window.
   * The page times a frame from its start to the GPU finishing its work, and
   * scales only a game with a `scene` or `post` hook, whose scene it draws
   * into a target of the app's size, the scale-1 ceiling.
   */
  dynamicResolution: boolean
  /**
   * Draw into the window through its sRGB view: false by default. A shader
   * then writes linear light, which the GPU blends and resolves before it
   * encodes it. A page's canvas always has the view, so `runApp` leaves this
   * as it was set.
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
    this.frames = 0
    this.fakeFrameMs = 0.0
    this.pixels = []
    this.framesDrawn = 0
    this.stepsRun = 0
    this.waits = 0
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
    this.setup = null
    this.scene = null
    this.post = null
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
  GFX_APP[GFX_APP_DYNAMIC] = app.dynamicResolution ? 1.0 : 0.0
  GFX_APP[GFX_APP_MIN_SCALE] = app.minScale
  GFX_APP[GFX_APP_MAX_SCALE] = app.maxScale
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
  GFX_APP[GFX_APP_FRAME_TIME] = started ? nowMs - lastMs : 0.0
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
  app.scale = app.dynamicResolution ? frameScale() : 1.0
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
 * `windowSamples` or `windowDepth` no window takes: the page still runs, with
 * one sample or no depth in its place
 */
export const runApp = (app: App): i32 => {
  // The page runs the loop once `start` returns: only the settings go to it.
  gfxStoreSettings(app)
  return gfxWindowKnown(app.windowSamples, app.windowDepth) ? 0 : 1
}
