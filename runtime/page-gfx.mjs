// nish/page/gfx: runs a game built over `nish/gfx` on a canvas with one call.
// The module's `start` export calls `runApp` (its native `main` calls `start`:
// a wasm32 module's loader does not export `main`), which in a wasm32 build only stores the
// app's settings in GFX_APP (std/gfx.wasm32.ts); this page then runs the loop
// natively `runApp` runs: the exports `step`, `update` and `draw` by name on
// the clock of std/gfx/clock.ts, mirrored here, and what `draw` left in
// GFX_INSTANCES, GFX_RUNS, GFX_FRAME, GFX_FRAMEBUFFER and, when the module
// links nish/gfx/texture, GFX_TEXELS and GFX_TEXTURES drawn with the page's
// WebGPU and the shader std/gfx.ts draws with. Key, pointer, touch and gamepad
// input goes into the GFX_INPUT ring as std/gfx/input.ts's records. What only
// some programs need is a file of its own, imported when one does:
// page-gfx-sprite.mjs once the game makes a SpriteBatch, page-gfx-audio.mjs for
// a module that links nish/gfx/audio or nish/gfx/stream, page-gfx-stream.mjs
// too for the second, page-gfx-text.mjs for one that links nish/gfx/text,
// page-gfx-mesh.mjs for one that links nish/gfx/mesh,
// page-gfx-image.mjs for one that links nish/gfx/image, page-gfx-picture.mjs
// for one that links nish/gfx/picture,
// page-gfx-input.mjs for one that links nish/gfx/input (the pointer lock, keys
// by position and the orientation), page-gfx-screen.mjs for a game that sets
// keepAwake or fullscreen or whose module holds GFX_SAFE_EDGES,
// page-gfx-advice.mjs for a browser that
// cannot run the game, and what page-parts.mjs's table lists. The page itself
// imports page-gfx-help.mjs to show such a browser's viewer what to do.
// Plain ECMAScript importing only its siblings.
//
// Every browser object (`requestAnimationFrame`, `navigator`, `fetch`,
// `WebAssembly`, `ResizeObserver`, `addEventListener`) is read from
// `globalThis` when it is used, never when the module loads, so tests/gfx
// drives the loop under Node with a fake clock and a fake frame callback.

import { byteRingOver, ringOver } from "./page.mjs";
import { loadError, loadParts } from "./page-parts.mjs";

/** Draw a frame every display refresh (`GFX_RUN_CONTINUOUS`). */
export const GFX_RUN_CONTINUOUS = 0;
/** Draw a frame only when an event or `requestRedraw()` asks (`GFX_RUN_WAIT_EVENTS`). */
export const GFX_RUN_WAIT_EVENTS = 1;
/** The longest frame the clock accounts for, in milliseconds. */
export const GFX_LONGEST_FRAME_MS = 250;
/** The default cap on steps a frame. */
export const GFX_MAX_STEPS_PER_FRAME = 8;
/** The most steps a second a clock takes. */
export const GFX_MAX_STEPS_PER_SECOND = 10000;
/** The most frames the GPU may have in flight. */
export const GFX_MAX_FRAMES_IN_FLIGHT = 3;
/** The frames a loop's `timing()` remembers: a second's at 240 Hz and some. */
const TIMING_RING = 256;
/** How far back `timing()`'s `worstMs` looks, in milliseconds. */
const TIMING_WINDOW_MS = 1000;
/** The weight of each new interval in `timing()`'s mean: about the last ten frames. */
const TIMING_WEIGHT = 0.1;

// GFX_APP's slots (std/gfx/clock.ts).
const APP_STEPS_PER_SECOND = 0;
const APP_MAX_STEPS = 1;
const APP_FRAMES_IN_FLIGHT = 2;
const APP_MODE = 3;
const APP_REDRAW = 4;
const APP_STARTED = 5;
const APP_FULLSCREEN = 6;
const APP_WIDTH = 7;
const APP_HEIGHT = 8;
// std/gfx.wasm32.ts's own slot: the frame's unclamped time, which frameTimeMs reads.
const APP_FRAME_TIME = 9;
// std/gfx.wasm32.ts's dynamic-resolution slots: whether the app asked for
// it, its lowest and highest scale, and the scale the page draws this frame
// at, which the page writes before the frame's hooks run.
const APP_DYNAMIC = 10;
const APP_MIN_SCALE = 11;
const APP_MAX_SCALE = 12;
const APP_SCALE = 13;
// std/gfx/scale.ts's render divisor: the game draws at 1 / d of each side and
// the page upscales it by d with a nearest sampler.
const APP_DIVISOR = 14;
// The most device pixels per CSS pixel the canvas is backed at, 0 for no cap.
const APP_MAX_PIXEL_RATIO = 15;
// What the window's own passes are drawn with: the samples a pixel has, the
// depth format or 0, and whether its view is sRGB.
const APP_WINDOW_SAMPLES = 16;
const APP_WINDOW_DEPTH = 17;
const APP_WINDOW_SRGB = 18;
const APP_STEP_AT = 19;
const APP_KEEP_AWAKE = 20;
const APP_LANDSCAPE = 21;
/** std/gfx/scale.ts's GFX_RENDER_DIVISOR_MAX. */
const DIVISOR_MAX = 4;

// The storage nish/gfx declares, which the module's `layout` must name:
// nish/gfx imports nish/gfx/sprite, which imports nish/gfx/texture.
// GFX_FRAMEBUFFER and GFX_INPUT are kept only by a game that imports
// nish/gfx/framebuffer or nish/gfx/input; without them the page presents no
// raster and drops input.
const STORAGE = [
  "GFX_APP",
  "GFX_INSTANCES",
  "GFX_RUNS",
  "GFX_FRAME",
];
// GFX_TEXELS and GFX_TEXTURES are not among them: a game that imports no
// nish/gfx/texture keeps neither, and its sprites are all the white
// texture, which never reads the atlas.

// The input ring of a game that reads no input: every event is dropped.
const NO_RING = { free: () => 0, push: () => {} };

// The sizes std/gfx.ts draws with.
const FRAME_WIDTH = 960;
const FRAME_HEIGHT = 540;
// std/gfx/framebuffer.ts's GFX_FRAMEBUFFER_MAX_LENT: the most pixels a lent frame holds.
const FRAME_LENT_PIXELS = FRAME_WIDTH * 8192;
const MAX_SPRITES = 16384;
// GFX_FRAME's camera slots: x, y, zoom, rotation, view width, view height.
const FRAME_CAMERA = 8;
const MAX_TEXTURES = 256;
// GFX_FRAME's slot naming the first overlay run, plus 1; 0 for none.
const FRAME_OVERLAY = 6;

// nish/gfx/pass's limits and records (std/gfx/pass.ts).
const PASS_MAX_TARGETS = 8;
const PASS_MAX_SHADERS = 32;
const PASS_MAX_COMMANDS = 2048;
const PASS_MAX_DRAWS = 512;
const PASS_MAX_TARGET_SIDE = 16384;
const PASS_SHADER_ERROR_BYTES = 256;
const PASS_TARGET_SCENE = 8;
// GFX_TARGET_WINDOW: the canvas's own texture.
const PASS_TARGET_WINDOW = 9;
const PASS_FORMAT_RGBA8 = 0x16;
const PASS_FORMAT_RGBA8_SRGB = 0x17;
const PASS_FORMAT_RGBA16F = 0x28;
// GFX_FORMAT_NONE: a target with a depth attachment and no colour.
const PASS_FORMAT_NONE = 0x100;
// GFX_FORMAT_WINDOW: whatever format the window's view has.
const PASS_FORMAT_WINDOW = 0x101;
// The depth formats, GFX_FORMAT_DEPTH24 and GFX_FORMAT_DEPTH32F, by value.
const PASS_DEPTH_FORMATS = { 0x2e: "depth24plus", 0x30: "depth32float" };
// The GFX_COMPARE_* values, which are WGPUCompareFunction's. Null is one
// gfxShaderFrom refuses (never and not-equal), so no shader's row has it.
const PASS_COMPARES = [null, null, "less", "equal", "less-equal", "greater", null, "greater-equal", "always"];
// What a shader that draws depth only has for a fragment stage where its
// target has colour: a pipeline names its pass's attachments, so it has an
// output, and a write mask of 0 keeps it from the target.
const PASS_NO_COLOR_WGSL = "@fragment fn f() -> @location(0) vec4f { return vec4f(); }";
// A draw's block: GFX_PASS_UNIFORM_FLOATS, `array<vec4<f32>, 8>` at its widest.
const PASS_UNIFORM_FLOATS = 32;
const PASS_SLOT_BYTES = 256;
const PASS_LOAD_CLEAR = 0;
const PASS_OP_PASS = 1;
const PASS_OP_DRAW = 2;
const PASS_OP_DISPATCH = 3;
const PASS_OP_WRITE = 4;
const PASS_OP_MESH = 5;
// GFX_MAX_WRITE_FLOATS: the floats GFX_PASS_WRITES stages in one frame.
const PASS_MAX_WRITE_FLOATS = 65536;
const PASS_COMMAND_FLOATS = 12;
// A draw's float naming the target whose depth it reads at binding 8, or -1.
const PASS_COMMAND_DEPTH = 10;
// A draw's float holding its four bound images: gfxPassBindImage's packing, an
// image's number and one in 7 bits a slot, 0 where the slot binds none.
const PASS_COMMAND_IMAGES = 11;
const PASS_IMAGE_SLOTS = 4;
const PASS_IMAGE_BITS = 7;
// GFX_PASS_BINDS's slot for the same number.
const PASS_BOUND_IMAGES = 5;
const PASS_SHADER_INTS = 19;
// The row's compare, then whether it writes, its bias, its slope's bits and
// its samples.
const PASS_SHADER_COMPARE = 14;
const PASS_SHADER_SAMPLES = 18;
const PASS_COMPUTE_INTS = 4;
const PASS_MAX_COMPUTES = 8;
const PASS_MAX_STORAGES = 8;
const PASS_MAX_STORAGE_BYTES = 134217728;
const PASS_MAX_INSTANCES = 4194304;
const PASS_MAX_WORKGROUPS = 65535;
const PASS_STORAGE_BINDING = 6;
const PASS_COMPUTE_UNIFORM_BINDING = 8;
// gfxFrameUniform's block, 256 floats every draw of a frame reads.
const PASS_FRAME_BINDING = 7;
const PASS_FRAME_BYTES = 1024;
// gfxBindDepth's texture_depth_2d and the sampler_comparison beside it.
const PASS_DEPTH_BINDING = 8;
const PASS_DEPTH_SAMPLER_BINDING = 9;
// gfxBindImage's four texture_2d_array<f32> and the repeating sampler.
const PASS_IMAGE_BINDING = 10;
const PASS_IMAGE_SAMPLER_BINDING = 14;
// GFX_SKIN_JOINTS, 1,024 joints of 12 floats: only a game that imports
// nish/gfx/skin has the binding and its buffer.
const PASS_JOINT_BINDING = 15;
const PASS_MAX_JOINTS = 1024;
const PASS_JOINT_BYTES = 48;
// The 256-byte storage a draw with no gfxStorageBind reads at binding 6.
const PASS_STORAGE_PLACEHOLDER_BYTES = 256;
const PASS_BLEND_ALPHA = 1;
const PASS_BLEND_ADD = 2;
const PASS_TARGET_FLOATS = 7;
const PASS_SHADER_BUILT = 1;
const PASS_SHADER_DEAD = 2;
// GFX_PASS_STATE's slots.
const PASS_COMMANDS = 0;
const PASS_DRAWS = 1;
const PASS_PRESENT = 2;
const PASS_READY = 3;
const PASS_WIDTH = 4;
const PASS_HEIGHT = 5;
const PASS_SCENE_W = 6;
const PASS_SCENE_H = 7;
const PASS_SCALE = 8;
const PASS_SCENE_FORMAT = 9;
const PASS_TARGET = 10;
const PASS_SPLIT = 11;
const PASS_SCENE_DRAWN = 12;
const PASS_TARGETS = 13;
const PASS_SHADERS = 14;
const PASS_BYTES = 15;
const PASS_GROUPS_BUILT = 16;
const PASS_COMPUTES = 17;
const PASS_STORAGES = 18;
const PASS_PASSED = 19;
const PASS_WRITE_FLOATS = 20;
const PASS_WRITES = 21;
// The meshes declared, and the frame's instance floats: page-gfx-mesh.mjs
// reads the second.
const PASS_MESHES = 22;
const PASS_MESH_INSTANCE_FLOATS = 25;
// The window's depth format, whether the frame drew into the window, the
// window's size, and whether the frame used the scene.
const PASS_WINDOW_DEPTH = 26;
const PASS_WINDOW_DRAWN = 27;
const PASS_WINDOW_W = 28;
const PASS_WINDOW_H = 29;
const PASS_SCENE_USED = 30;
// The images made and their bytes: `nish/gfx/image` counts them.
const PASS_IMAGES = 31;
const PASS_IMAGE_BYTES = 32;
// The skeletons declared, and one past the highest joint posed since the
// joints were last sent: what sends them sets it back to zero.
const PASS_SKELETONS = 33;
const PASS_SKIN_JOINTS = 35;
// std/gfx.ts's messages for a compute shader the runner cannot make.
const PASS_COMPUTE_NO_STORAGE =
  "a compute shader needs at least one gfxStorage the device made";
// The storage a game that draws its own passes keeps.
const PASS_STORAGE = [
  "GFX_PASS_STATE",
  "GFX_PASS_TARGETS",
  "GFX_PASS_SHADERS",
  "GFX_PASS_SHADER_BYTES",
  "GFX_PASS_SHADER_ERRORS",
  "GFX_PASS_COMPUTES",
  "GFX_PASS_STORAGES",
  "GFX_PASS_COMPUTE_ERRORS",
  "GFX_PASS_COMMANDS",
  "GFX_PASS_UNIFORMS",
  "GFX_PASS_PENDING",
  "GFX_PASS_BINDS",
  "GFX_PASS_WRITES",
];

// nish/term's and std/gfx/input.ts's record constants.
const EVENT_KEY = 1;
const EVENT_MOUSE = 2;
const EVENT_FOCUS = 4;
const EVENT_RESIZE = 5;
const EVENT_TOUCH = 16;
const EVENT_PAD = 17;
const EVENT_PAD_AXIS = 18;
const EVENT_PAD_CONNECTED = 19;
const EVENT_WHEEL = 20;
// std/gfx/input.ts's wheel record: pixels in 1/WHEEL_FIXED parts, at most
// WHEEL_MAX_PX a record, a DOM line WHEEL_LINE_PX pixels.
const WHEEL_FIXED = 256;
const WHEEL_MAX_PX = 65536;
const WHEEL_LINE_PX = 16;
const RUMBLE_FULL = 65535;
const ACTION_PRESS = 1;
const ACTION_REPEAT = 2;
const ACTION_RELEASE = 3;
const ACTION_MOVE = 4;
const KEY_CHAR = 1;
const MOD_SHIFT = 1;
const MOD_ALT = 2;
const MOD_CTRL = 4;
const MOD_SUPER = 8;
const MOUSE_NONE = 0;
const MOUSE_BUTTONS = [1, 2, 3];
const MOUSE_WHEEL_UP = 4;
const MOUSE_WHEEL_DOWN = 5;
const MOUSE_WHEEL_LEFT = 6;
const MOUSE_WHEEL_RIGHT = 7;
const EVENT_WORDS = 8;
/** GFX_TIME_FIXED: a record's last word counts eighths of a millisecond on the app's clock. */
const TIME_FIXED = 8;
/** The largest `i32`, where a record's time is held: 74 hours. */
const TIME_MAX = 2147483647;
const PADS = 4;
const TOUCHES = 10;
const AXIS_MAX = 32767;

/** `KeyboardEvent.key` names with a `KEY_` kind of their own; any other one-character key is `KEY_CHAR`. */
const KEY_KINDS = {
  ArrowUp: 2,
  ArrowDown: 3,
  ArrowRight: 4,
  ArrowLeft: 5,
  Enter: 6,
  " ": 7,
  Escape: 8,
  Tab: 10,
  Backspace: 11,
  Home: 26,
  End: 27,
  PageUp: 28,
  PageDown: 29,
  Insert: 30,
  Delete: 31,
};
for (let f = 1; f <= 12; f++) {
  KEY_KINDS[`F${f}`] = 13 + f;
}

// The standard gamepad mapping's button index → its GFX_PAD_ button.
const PAD_BUTTONS = [0, 1, 2, 3, 9, 10, -1, -1, 4, 6, 7, 8, 11, 12, 13, 14, 5];
// Its triggers, buttons 6 and 7, are the axes GFX_AXIS_LEFT_TRIGGER and GFX_AXIS_RIGHT_TRIGGER.
const PAD_TRIGGERS = [
  [6, 4],
  [7, 5],
];

/**
 * A fixed-step accumulator, std/gfx/clock.ts's `FrameClock` line for line: a
 * frame longer than `GFX_LONGEST_FRAME_MS` counts as that long, at most
 * `maxSteps` steps a frame run, a backlog past the cap is dropped, and a
 * first frame runs no step.
 */
export class FrameClock {
  constructor(stepsPerSecond, maxSteps) {
    let rate = 1;
    if (stepsPerSecond > GFX_MAX_STEPS_PER_SECOND) {
      rate = GFX_MAX_STEPS_PER_SECOND;
    } else if (stepsPerSecond >= 1) {
      rate = stepsPerSecond;
    }
    this.stepsPerSecond = rate;
    this.maxSteps = maxSteps >= 1 ? Math.floor(maxSteps) : 1;
    this.accumulator = 0;
    this.last = 0;
    this.started = false;
    this.frameMs = 0;
    this.alpha = 0;
  }

  interval() {
    return 1000 / this.stepsPerSecond;
  }

  advance(nowMs) {
    const interval = this.interval();
    let steps = 0;
    let frameMs = 0;
    if (this.started) {
      const elapsed = nowMs - this.last;
      if (elapsed > GFX_LONGEST_FRAME_MS) {
        frameMs = GFX_LONGEST_FRAME_MS;
      } else if (elapsed > 0) {
        frameMs = elapsed;
      }
      this.accumulator += frameMs;
      while (this.accumulator >= interval && steps < this.maxSteps) {
        this.accumulator -= interval;
        steps++;
      }
      if (this.accumulator >= interval) {
        this.accumulator = this.accumulator % interval;
      }
    }
    this.started = true;
    this.last = nowMs;
    this.frameMs = frameMs;
    this.alpha = this.accumulator / interval;
    return steps;
  }

  stepAt(step, steps) {
    const after = steps - 1 - step;
    return this.last - this.accumulator - after * this.interval();
  }

  wake() {
    this.started = false;
    this.accumulator = 0;
    this.alpha = 0;
  }
}

/** When the loop draws, std/gfx/clock.ts's `FrameScheduler` line for line. */
export class FrameScheduler {
  constructor(stepsPerSecond, maxSteps, mode) {
    this.clock = new FrameClock(stepsPerSecond, maxSteps);
    this.mode = mode === GFX_RUN_WAIT_EVENTS ? GFX_RUN_WAIT_EVENTS : GFX_RUN_CONTINUOUS;
    this.pending = true;
    this.idle = false;
  }

  request() {
    this.pending = true;
  }

  due() {
    if (this.mode !== GFX_RUN_WAIT_EVENTS) {
      return true;
    }
    if (this.pending) {
      if (this.idle) {
        this.clock.wake();
        this.idle = false;
      }
      return true;
    }
    this.idle = true;
    return false;
  }

  begin(nowMs) {
    this.pending = false;
    return this.clock.advance(nowMs);
  }
}

/**
 * The render divisor GFX_APP's slot holds, as std/gfx/scale.ts's
 * `renderDivisor` reads it: 2 to DIVISOR_MAX, else 1.
 */
const renderDivisor = (d) => (d >= 2 && d <= DIVISOR_MAX ? Math.floor(d) : 1);

/** The app's settings GFX_APP holds once `start` returned, each held to its range. */
export const readSettings = (app) => {
  const n = (i, fallback) => (Number.isFinite(app[i]) ? app[i] : fallback);
  const inFlight = Math.floor(n(APP_FRAMES_IN_FLIGHT, 2));
  return {
    started: app[APP_STARTED] === 1,
    stepsPerSecond: n(APP_STEPS_PER_SECOND, 60),
    maxStepsPerFrame: Math.floor(n(APP_MAX_STEPS, GFX_MAX_STEPS_PER_FRAME)),
    framesInFlight: inFlight < 1 ? 1 : inFlight > GFX_MAX_FRAMES_IN_FLIGHT ? GFX_MAX_FRAMES_IN_FLIGHT : inFlight,
    mode: app[APP_MODE] === GFX_RUN_WAIT_EVENTS ? GFX_RUN_WAIT_EVENTS : GFX_RUN_CONTINUOUS,
    fullscreen: app[APP_FULLSCREEN] === 1,
    keepAwake: app[APP_KEEP_AWAKE] === 1,
    landscape: app[APP_FULLSCREEN] === 1 && app[APP_LANDSCAPE] === 1,
    width: Math.max(1, Math.min(16384, Math.floor(n(APP_WIDTH, 960)))),
    height: Math.max(1, Math.min(16384, Math.floor(n(APP_HEIGHT, 540)))),
    dynamicResolution: app[APP_DYNAMIC] === 1,
    minScale: n(APP_MIN_SCALE, SCALE_MIN),
    maxScale: n(APP_MAX_SCALE, SCALE_MAX),
    divisor: renderDivisor(app[APP_DIVISOR]),
    maxPixelRatio: app[APP_MAX_PIXEL_RATIO] > 0 ? app[APP_MAX_PIXEL_RATIO] : 0,
    windowSamples: app[APP_WINDOW_SAMPLES] === 4 ? 4 : 1,
    windowDepth: PASS_DEPTH_FORMATS[app[APP_WINDOW_DEPTH]] === undefined ? 0 : app[APP_WINDOW_DEPTH],
    windowSrgb: app[APP_WINDOW_SRGB] === 1,
  };
};

// std/gfx/scale.ts's constants: the step a scale moves on, its default
// bounds, the refresh rate assumed when none is known, the share of a frame
// the work may take, the share under which the scale rises, the smoothing
// weight, the frames over or under budget that move it, the frames a move
// holds it, the longest frame it reads, and the largest side.
const SCALE_STEP = 0.0625;
const SCALE_MIN = 0.5;
const SCALE_MAX = 1;
const SCALE_FALLBACK_HZ = 60;
const SCALE_BUDGET = 0.85;
const SCALE_HEADROOM = 0.6;
const SCALE_SMOOTHING = 0.1;
const SCALE_OVER_FRAMES = 8;
const SCALE_UNDER_FRAMES = 60;
const SCALE_HOLD_FRAMES = 30;
const SCALE_LONGEST_MS = 250;
const SCALE_MAX_SIDE = 16384;

/** gfxScaleBound: `x` down to a whole step in [STEP, 1], `fallback` for NaN. */
const scaleBound = (x, fallback) => {
  if (!(x >= SCALE_STEP)) {
    return x !== x ? fallback : SCALE_STEP;
  }
  if (x >= 1) {
    return 1;
  }
  return Math.floor(x / SCALE_STEP) * SCALE_STEP;
};

/**
 * std/gfx/scale.ts's ScaleController, step for step: the scale a frame
 * draws at, lowered while the smoothed frame time runs over the budget and
 * raised a step while it runs well under it. The page's dynamic resolution
 * is this, as the native loop's is the Nish one.
 */
export class ScaleController {
  constructor(minScale = SCALE_MIN, maxScale = SCALE_MAX, refreshHz = SCALE_FALLBACK_HZ) {
    const hi = scaleBound(maxScale, 1);
    const lo = scaleBound(minScale, SCALE_MIN);
    this.minScale = lo > hi ? hi : lo;
    this.maxScale = hi;
    this.scale = hi;
    const hz = refreshHz > 1000 ? 1000 : refreshHz >= 1 ? refreshHz : SCALE_FALLBACK_HZ;
    this.targetMs = 1000 / hz;
    this.smoothedMs = 0;
    this.over = 0;
    this.under = 0;
    this.hold = 0;
    this.changes = 0;
    this.primed = false;
  }

  /** Takes a frame's time in milliseconds and answers the scale the next frame draws at. */
  observe(ms) {
    if (!(ms > 0)) {
      return this.scale;
    }
    const t = Math.min(ms, SCALE_LONGEST_MS);
    if (this.primed) {
      this.smoothedMs += SCALE_SMOOTHING * (t - this.smoothedMs);
    } else {
      this.smoothedMs = t;
      this.primed = true;
    }
    if (this.hold > 0) {
      this.hold--;
      this.over = 0;
      this.under = 0;
      return this.scale;
    }
    const m = this.smoothedMs;
    const budget = this.targetMs * SCALE_BUDGET;
    if (m > budget) {
      this.under = 0;
      this.over = Math.min(this.over + 1, SCALE_OVER_FRAMES);
      if (this.over >= SCALE_OVER_FRAMES) {
        this.moveTo(this.scale * Math.sqrt(budget / m));
      }
    } else if (m < this.targetMs * SCALE_HEADROOM) {
      this.over = 0;
      this.under = Math.min(this.under + 1, SCALE_UNDER_FRAMES);
      if (this.under >= SCALE_UNDER_FRAMES) {
        this.moveTo(this.scale + SCALE_STEP);
      }
    } else {
      this.over = 0;
      this.under = 0;
    }
    return this.scale;
  }

  /** Moves the scale to `x`, bounded, and holds it there a while if it changed. */
  moveTo(x) {
    const next = Math.min(Math.max(scaleBound(x, this.scale), this.minScale), this.maxScale);
    this.over = 0;
    this.under = 0;
    if (next !== this.scale) {
      this.scale = next;
      this.hold = SCALE_HOLD_FRAMES;
      this.changes++;
    }
  }

  /** The side `n` pixels long draws at under the scale: at least 1. */
  side(n) {
    const whole = Math.min(Math.max(n, 1), SCALE_MAX_SIDE);
    return Math.max(1, Math.floor(whole * this.scale));
  }
}

/** The page's clock in milliseconds: the frame times, the steps' moments and the input's times all read it. */
const pageNow = () => globalThis.performance?.now?.() ?? Date.now();

/**
 * The page's frame loop over a loaded module, with no GPU and no DOM of its
 * own: `render(storage, part)` draws a frame, and `poll()` runs at the top of
 * every frame callback, before the frame is due or not; `after()` runs once a
 * frame is presented, when the module has said all it will before the next.
 * `sound()` runs just before it, for the sound the frame pushed, and `load()`
 * just after it, for the files the frame asked for.
 * Under `GFX_RUN_CONTINUOUS` a frame runs every callback; under
 * `GFX_RUN_WAIT_EVENTS` no callback is scheduled until `request()` (an event,
 * a resize) or a `requestRedraw()` the module made asks, any number of asks
 * before the frame are one frame, and the first frame after a wait starts the
 * clock afresh. `keepPolling()` true keeps callbacks coming while idle, which
 * draw nothing and count as `waits`. With `hooks` true, each frame after
 * `draw` runs the module's `scene` and `post` exports, when it has them, and
 * marks whether the sprites go into a scene the `scene` hook drew.
 *
 * With `hooks` and an app that asked for `dynamicResolution`, a
 * `ScaleController` picks each frame's scale, as the native loop's does: the
 * frame writes it into GFX_APP for `frameScale()`, records its passes at it,
 * and hands `render` the scene's active sides. A frame's time runs until
 * `workDone()` (the queue's `onSubmittedWorkDone`) settles, from the later of
 * its start and the previous frame's settle: with frames in flight, a frame
 * queued behind another is not charged the other's GPU time. Without
 * `workDone` it is the frame's time on the CPU. A rejected `workDone` settles
 * the frame as a resolved one does. `frameMs` (a number, or a function asked
 * once a frame) above 0 stands in for a frame's time, and `now()` is the
 * clock, for tests. `size()` gives the scene's full sides, the canvas's
 * device pixels, which a resize moves; without it they are the app's own
 * width and height.
 *
 * `ready(storage)` is asked once a frame, after its hooks: null renders it
 * now, and a promise holds the loop until it settles, then renders that same
 * frame, so a renderer that fetches a file on a game's first sprite shows the
 * sprite in the frame that drew it.
 *
 * With `workDone`, at most `framesInFlight` frames are on the GPU at once: a
 * turn that finds that many unsettled draws nothing and counts as a wait, so
 * a slow adapter is not handed a queue of frames drawn at a scale chosen
 * before any of them was timed.
 *
 * `render` answers true for a frame drawn straight into the window. Such a
 * frame has no upscale, so the one after it is recorded at a scale of 1, and
 * its time is no evidence for the controller's.
 */
export const createGfxLoop = ({
  game,
  render = () => {},
  ready = () => null,
  poll = () => {},
  sound = () => {},
  after = () => {},
  load = () => {},
  keepPolling = () => false,
  requestFrame = (f) => globalThis.requestAnimationFrame(f),
  cancelFrame = (h) => globalThis.cancelAnimationFrame(h),
  hooks = false,
  workDone = null,
  parts = null,
  frameMs = 0,
  size = null,
  now = pageNow,
  opened = 0,
  onError = (e) => {
    throw e;
  },
}) => {
  const storage = () => game.views().storage;
  const settings = readSettings(storage().GFX_APP);
  const controller =
    hooks && settings.dynamicResolution
      ? new ScaleController(settings.minScale, settings.maxScale, SCALE_FALLBACK_HZ)
      : null;
  const sched = new FrameScheduler(settings.stepsPerSecond, settings.maxStepsPerFrame, settings.mode);
  const hasStep = typeof game.step === "function";
  const hasUpdate = typeof game.update === "function";
  let handle = null;
  let running = true;
  /** A drawn frame is waiting on `ready`: no callback until it is rendered. */
  let held = false;
  const stats = { frames: 0, steps: 0, waits: 0, callbacks: 0 };
  /** Frames handed to the GPU whose `workDone()` has not settled. */
  let inFlight = 0;
  /** When the last of those settled: the GPU was busy with it until then. */
  let lastSettleMs = Number.NEGATIVE_INFINITY;
  // The drawn frames' intervals for `timing()`: an exponential mean and a
  // ring of the last TIMING_RING (when, interval) pairs, written in place,
  // so a frame allocates nothing for them.
  const ringAt = new Float64Array(TIMING_RING);
  const ringMs = new Float64Array(TIMING_RING);
  let ringNext = 0;
  let meanMs = 0;
  let lastFrameAt = Number.NEGATIVE_INFINITY;
  let lastSteps = 0;
  /** The last frame drew into the window itself, at a scale of 1. */
  let wasWindow = false;

  const takeRedraw = () => {
    const app = storage().GFX_APP;
    const asked = app[APP_REDRAW] !== 0;
    app[APP_REDRAW] = 0;
    return asked;
  };
  const schedule = () => {
    if (running && !held && handle === null) {
      handle = requestFrame(frame);
    }
  };
  /** Renders what the last `draw` left, and settles the frame that began at `startMs`. */
  const present = (startMs, active) => {
    wasWindow = render(storage(), stats.frames % settings.framesInFlight, active) === true;
    stats.frames++;
    if (wasWindow) {
      storage().GFX_APP[APP_SCALE] = 1;
    }
    const observes = controller !== null && !wasWindow;
    const fixed = controller === null ? 0 : typeof frameMs === "function" ? frameMs() : frameMs;
    if (observes && fixed > 0) {
      controller.observe(fixed);
    }
    if (typeof workDone === "function") {
      inFlight++;
      const timed = observes && !(fixed > 0);
      const settle = () => {
        inFlight--;
        const endMs = now();
        if (timed && running) {
          controller.observe(endMs - Math.max(startMs, lastSettleMs));
        }
        lastSettleMs = endMs;
      };
      // A thenable's own then, so a test's settles run when it says.
      const work = workDone();
      if (typeof work?.then === "function") {
        work.then(settle, settle);
      } else {
        Promise.resolve(work).then(settle, settle);
      }
    } else if (observes && !(fixed > 0)) {
      controller.observe(now() - startMs);
    }
    sound();
    after();
    load();
    if (takeRedraw()) {
      sched.request();
    }
  };
  const fail = (e) => {
    running = false;
    onError(e);
  };
  /**
   * Renders the drawn frame once `wait` settles, with the wait neither timed
   * as the frame's cost nor run off as steps. The callback after it is asked
   * for whatever the mode, since a wake the hold swallowed is not kept.
   */
  const hold = (wait, active) => {
    held = true;
    wait
      .then(() => {
        held = false;
        if (running) {
          sched.clock.wake();
          present(now(), active);
          schedule();
        }
      })
      .catch(fail);
  };
  const frame = (nowMs) => {
    handle = null;
    if (!running) {
      return;
    }
    stats.callbacks++;
    try {
      poll();
      if (takeRedraw()) {
        sched.request();
      }
      if (inFlight >= settings.framesInFlight) {
        // The GPU has not finished the frames already handed to it: drawing
        // another would queue it behind them, so the turn waits.
        stats.waits++;
      } else if (sched.due()) {
        const startMs = now();
        const lastMs = sched.clock.last;
        const started = sched.clock.started;
        const steps = sched.begin(nowMs);
        storage().GFX_APP[APP_FRAME_TIME] = started ? nowMs - lastMs : 0;
        if (started) {
          const interval = nowMs - lastMs;
          meanMs = meanMs > 0 ? meanMs + (interval - meanMs) * TIMING_WEIGHT : interval;
          ringAt[ringNext] = nowMs;
          ringMs[ringNext] = interval;
          ringNext = (ringNext + 1) % TIMING_RING;
        }
        lastFrameAt = nowMs;
        lastSteps = steps;
        parts?.beforeStep();
        for (let i = 0; i < steps; i++) {
          // views() again each step: a memory that grew has a new buffer.
          storage().GFX_APP[APP_STEP_AT] = sched.clock.stepAt(i, steps) - opened;
          if (hasStep) {
            game.step();
          }
          stats.steps++;
        }
        storage().GFX_APP[APP_STEP_AT] = nowMs - opened;
        if (hasUpdate) {
          game.update(sched.clock.frameMs / 1000);
        }
        parts?.afterStep();
        // gfxBeginFrame: no sprites, no framebuffer, the clear colour kept.
        const s = storage();
        s.GFX_RUNS[0] = 0;
        s.GFX_FRAME[4] = 0;
        s.GFX_FRAME[5] = 0;
        s.GFX_FRAME[FRAME_OVERLAY] = 0;
        game.draw(sched.clock.alpha);
        // views() after each call: a memory that grew has a new buffer.
        // The scene's sides this frame draws, as std/gfx.ts sizes them.
        const [fullWidth, fullHeight] = size?.() ?? [settings.width, settings.height];
        // A render divisor draws at 1 / d of the controller's sides, as
        // std/gfx.ts's gfxDivided does.
        const d = settings.divisor;
        const scaled = wasWindow ? null : controller;
        const active = {
          width: Math.ceil((scaled?.side(fullWidth) ?? fullWidth) / d),
          height: Math.ceil((scaled?.side(fullHeight) ?? fullHeight) / d),
        };
        if (hooks) {
          storage().GFX_APP[APP_SCALE] = scaled?.scale ?? 1;
          passBeginFrame(storage(), active.width / fullWidth);
          game.scene?.(sched.clock.alpha);
          passMarkPost(storage());
          game.post?.(sched.clock.alpha);
        }
        const wait = ready(storage());
        if (wait !== null) {
          hold(wait, active);
          return;
        }
        present(startMs, active);
      } else {
        stats.waits++;
      }
    } catch (e) {
      fail(e);
      return;
    }
    if (sched.mode === GFX_RUN_CONTINUOUS || sched.pending || keepPolling()) {
      schedule();
    } else {
      // The loop sleeps here, as the native loop does on a turn that is not
      // due: asking the scheduler marks it idle, so the request that wakes it
      // restarts its clock rather than running the sleep off as steps.
      sched.due();
    }
  };
  schedule();
  return {
    settings,
    scheduler: sched,
    stats,
    /** The frames' ScaleController, or null when the app draws at 1. */
    controller,
    /** Frames handed to the GPU whose `workDone()` has not settled. */
    get inFlight() {
      return inFlight;
    },
    /**
     * The drawn frames' pace, read from the record each frame keeps; asking
     * costs a scan of at most TIMING_RING numbers and the frames nothing.
     *
     * @returns `fps`, 1000 over an exponential mean of the intervals between
     *   frames (0 before two frames); `meanMs`, that mean; `worstMs`, the
     *   longest interval among the frames drawn in the second up to the last
     *   one (0 with none), over at most TIMING_RING frames; and `steps`, the
     *   fixed steps the last frame ran
     */
    timing() {
      let worstMs = 0;
      for (let i = 0; i < TIMING_RING; i++) {
        if (ringAt[i] > lastFrameAt - TIMING_WINDOW_MS && ringMs[i] > worstMs) {
          worstMs = ringMs[i];
        }
      }
      return { fps: meanMs > 0 ? 1000 / meanMs : 0, meanMs, worstMs, steps: lastSteps };
    },
    /** Asks for a frame: an event or a resize under `GFX_RUN_WAIT_EVENTS`. */
    request() {
      sched.request();
      schedule();
    },
    /** Schedules a callback if none is, for a poll that turned on. */
    wake: schedule,
    get running() {
      return running;
    },
    stop() {
      running = false;
      if (handle !== null) {
        cancelFrame(handle);
        handle = null;
      }
    },
  };
};

// Draws GFX_FRAMEBUFFER's pixels, or a lent buffer's, over the target: the
// framebuffer half of the shader std/gfx.ts draws with. The texture is
// bgra8unorm written straight from 0xRRGGBB words, whose fourth byte is 0, so
// the alpha is taken as 1; pixel i is at (i % 960, i / 960). `camera.b.zw` is
// the corner of the target dynamic resolution draws, as it is for a sprite.
const FRAME_WGSL = `
@group(0) @binding(0) var<uniform> sides: vec4<u32>;
@group(0) @binding(1) var frame: texture_2d<f32>;
struct Camera { a: vec4<f32>, b: vec4<f32> }
@group(0) @binding(2) var<uniform> camera: Camera;

struct V {
  @builtin(position) p: vec4<f32>,
  @location(0) uv: vec2<f32>,
}

@vertex
fn vs(@builtin(vertex_index) vi: u32) -> V {
  var c = array<vec2<f32>, 6>(vec2<f32>(0.0, 0.0), vec2<f32>(1.0, 0.0), vec2<f32>(0.0, 1.0),
                              vec2<f32>(1.0, 0.0), vec2<f32>(1.0, 1.0), vec2<f32>(0.0, 1.0));
  let q = c[vi % 6u];
  let s = camera.b.zw;
  var o: V;
  o.p = vec4<f32>(q.x * 2.0 * s.x - 1.0, 1.0 - q.y * 2.0 * s.y, 0.0, 1.0);
  o.uv = q;
  return o;
}

@fragment
fn fs(i: V) -> @location(0) vec4<f32> {
  let x = min(u32(max(i.uv.x, 0.0) * f32(sides.x)), sides.x - 1u);
  let y = min(u32(max(i.uv.y, 0.0) * f32(sides.y)), sides.y - 1u);
  let at = y * sides.x + x;
  return vec4<f32>(textureLoad(frame, vec2<u32>(at % 960u, at / 960u), 0).rgb, 1.0);
}
`;

/** A framebuffer side GFX_FRAME names, held to 0 to `max`. */
const side = (v, max) => (!(v >= 1) ? 0 : v > max ? max : Math.floor(v));

/**
 * The sides of the frame GFX_FRAME slots 4 and 5 present, `[w, h]`: each
 * floored and held to GFX_FRAMEBUFFER's 960 by 540, and both 0 when either
 * is not a side. gfxPresent has already held them to the window too.
 *
 * @param {number} w the presented width
 * @param {number} h the presented height
 * @returns {number[]} the width and height to draw, or `[0, 0]`
 */
export const framebufferSides = (w, h) => {
  const fbw = side(w, FRAME_WIDTH);
  const fbh = side(h, FRAME_HEIGHT);
  return fbw > 0 && fbh > 0 ? [fbw, fbh] : [0, 0];
};

// What frameRuns answers for a frame with no sprites, which nobody writes to.
const NO_RUNS = { runs: [], instances: 0 };

/**
 * The instance records the frame's runs reach, and the runs worth a draw:
 * each `[texture, first, count]` with its texture and range in bounds. With
 * `from` and `to`, only the runs at those indexes, `from` up to `to`.
 */
export const frameRuns = (runs, from = 0, to = MAX_SPRITES) => {
  const count = runs[0];
  if (!(count > 0)) {
    return NO_RUNS;
  }
  const out = [];
  let instances = 0;
  for (let k = Math.max(0, from); k < count && k < to && k < MAX_SPRITES; k++) {
    const at = 1 + 3 * k;
    if (at + 2 >= runs.length) {
      break;
    }
    const texture = runs[at];
    const first = runs[at + 1];
    const n = runs[at + 2];
    if (texture >= 0 && texture < MAX_TEXTURES && first >= 0 && n > 0 && first + n <= MAX_SPRITES) {
      out.push([texture, first, n]);
      instances = Math.max(instances, first + n);
    }
  }
  return { runs: out, instances };
};

// nish/gfx/pass's runner functions (std/gfx/pass.ts), which a native
// runApp calls and the page mirrors by writing the module's storage.

/** Every bind of the next draw empty: no target, storage, depth or image. */
const passUnbind = (s) => {
  s.GFX_PASS_BINDS.fill(-1);
  s.GFX_PASS_BINDS[PASS_BOUND_IMAGES] = 0;
};

/** gfxPassBeginFrame: nothing recorded, the scene presented, the frame ready. */
const passBeginFrame = (s, scale) => {
  const st = s.GFX_PASS_STATE;
  st[PASS_COMMANDS] = 0;
  st[PASS_DRAWS] = 0;
  st[PASS_PRESENT] = PASS_TARGET_SCENE;
  st[PASS_READY] = 1;
  st[PASS_WIDTH] = 0;
  st[PASS_HEIGHT] = 0;
  st[PASS_SCALE] = scale > 0 && scale <= 1 ? scale : 1;
  st[PASS_TARGET] = -1;
  st[PASS_SPLIT] = 0;
  st[PASS_SCENE_DRAWN] = 0;
  st[PASS_WINDOW_DRAWN] = 0;
  st[PASS_SCENE_USED] = 0;
  st[PASS_PASSED] = 0;
  st[PASS_WRITE_FLOATS] = 0;
  st[PASS_WRITES] = 0;
  st[PASS_MESH_INSTANCE_FLOATS] = 0;
  passUnbind(s);
  s.GFX_PASS_PENDING.fill(0, 0, PASS_UNIFORM_FLOATS);
};

/**
 * gfxPassMarkPost: where the post hook's commands begin, and whether the
 * scene hook recorded a pass into the scene, which keeps the scene.
 */
const passMarkPost = (s) => {
  const st = s.GFX_PASS_STATE;
  const split = st[PASS_COMMANDS];
  const commands = s.GFX_PASS_COMMANDS;
  let drawn = 0;
  for (let c = 0; c < split && c < PASS_MAX_COMMANDS; c++) {
    const at = c * PASS_COMMAND_FLOATS;
    if (
      commands[at] === PASS_OP_PASS &&
      commands[at + 1] === PASS_TARGET_SCENE
    ) {
      drawn = 1;
    }
  }
  st[PASS_SPLIT] = split;
  st[PASS_SCENE_DRAWN] = drawn;
  st[PASS_TARGET] = -1;
  st[PASS_WIDTH] = 0;
  st[PASS_HEIGHT] = 0;
  passUnbind(s);
};

/**
 * gfxPassReset, gfxPassSceneFormat and gfxPassSceneSize, before `setup`:
 * no targets or shaders, and the scene `width` by `height` in `format`.
 */
const passReset = (s, format, width, height) => {
  const st = s.GFX_PASS_STATE;
  st[PASS_TARGETS] = 0;
  st[PASS_SHADERS] = 0;
  st[PASS_COMPUTES] = 0;
  st[PASS_STORAGES] = 0;
  st[PASS_BYTES] = 0;
  st[PASS_GROUPS_BUILT] = 0;
  st.fill(0, PASS_MESHES, PASS_MESH_INSTANCE_FLOATS);
  st[PASS_IMAGES] = 0;
  st[PASS_IMAGE_BYTES] = 0;
  st.fill(0, PASS_SKELETONS, PASS_SKIN_JOINTS + 1);
  passBeginFrame(s, 1);
  st[PASS_SCENE_FORMAT] =
    format === PASS_FORMAT_RGBA8_SRGB ? format : PASS_FORMAT_RGBA8;
  st[PASS_SCENE_W] = Math.max(1, width);
  st[PASS_SCENE_H] = Math.max(1, height);
};

/** gfxPassWindow's twin: the size and the depth format of a pass into the window. */
const passWindow = (s, width, height, depth) => {
  const st = s.GFX_PASS_STATE;
  st[PASS_WINDOW_W] = Math.max(1, width);
  st[PASS_WINDOW_H] = Math.max(1, height);
  st[PASS_WINDOW_DEPTH] = depth;
};

/**
 * gfxPassSceneSize's twin, for a canvas that changed size: the scene
 * `width` by `height`, and each target `setup` declared at a divisor of it
 * sized again as gfxPassSizeTarget sizes it.
 */
const passSceneSize = (s, width, height) => {
  const st = s.GFX_PASS_STATE;
  st[PASS_SCENE_W] = Math.max(1, width);
  st[PASS_SCENE_H] = Math.max(1, height);
  const t = s.GFX_PASS_TARGETS;
  const n = st[PASS_TARGETS];
  for (let id = 0; id < n && id < PASS_MAX_TARGETS; id++) {
    const at = id * PASS_TARGET_FLOATS;
    const divisor = t[at + 2];
    if (divisor >= 1) {
      const side = (x) => Math.min(Math.max(Math.ceil(x / divisor), 1), PASS_MAX_TARGET_SIDE);
      t[at] = side(st[PASS_SCENE_W]);
      t[at + 1] = side(st[PASS_SCENE_H]);
    }
  }
};

/**
 * A pass format's WebGPU name: rgba8unorm but for the sRGB one and, where
 * `wide` allows it, the float one. The scene is never wide.
 */
const passFormat = (format, wide = false) => {
  if (wide && format === PASS_FORMAT_RGBA16F) {
    return "rgba16float";
  }
  return format === PASS_FORMAT_RGBA8_SRGB ? "rgba8unorm-srgb" : "rgba8unorm";
};

/** Field `field` of declared target `t`'s row, or 0 for the scene and a target not declared. */
const passTargetField = (s, t, field) =>
  Number.isInteger(t) && t >= 0 && t < PASS_MAX_TARGETS && t < s.GFX_PASS_STATE[PASS_TARGETS]
    ? (s.GFX_PASS_TARGETS?.[t * PASS_TARGET_FLOATS + field] ?? 0)
    : 0;

/** Whether `t` is the scene or one of the `targets` targets declared. */
const passTargetMade = (t, targets) =>
  t === PASS_TARGET_SCENE || (Number.isInteger(t) && t >= 0 && t < targets && t < PASS_MAX_TARGETS);

/** Target `t`'s depth format, or 0 for one with no depth attachment, which the scene never has. */
const passTargetDepth = (s, t) =>
  t === PASS_TARGET_WINDOW ? s.GFX_PASS_STATE[PASS_WINDOW_DEPTH] : passTargetField(s, t, 4);

/** Target `t`'s samples, 1 for the scene. */
const passTargetSamples = (s, t) => (t === PASS_TARGET_SCENE ? 1 : passTargetField(s, t, 6));

/** Whether target `t` has no colour, so no draw reads it and no frame shows it. */
const passColorless = (s, t) => passTargetField(s, t, 3) === PASS_FORMAT_NONE;

/**
 * The targets `setup` declared, each `{ width, height, format, depth,
 * sampled, samples }` with the WebGPU names of its formats, null for an
 * attachment it has not; or null for one out of bounds, of no attachment at
 * all, or whose depth no draw could sample as it asks.
 */
const passTargets = (s) => {
  const out = [];
  const n = s.GFX_PASS_STATE[PASS_TARGETS];
  const t = s.GFX_PASS_TARGETS;
  for (let id = 0; id < n && id < PASS_MAX_TARGETS; id++) {
    const at = id * PASS_TARGET_FLOATS;
    const width = t[at];
    const height = t[at + 1];
    const format = passColorless(s, id) ? null : passFormat(t[at + 3], true);
    const depth = PASS_DEPTH_FORMATS[t[at + 4]] ?? null;
    const sampled = t[at + 5] === 1;
    const samples = t[at + 6];
    const ok =
      width >= 1 &&
      height >= 1 &&
      width <= PASS_MAX_TARGET_SIDE &&
      height <= PASS_MAX_TARGET_SIDE &&
      (format !== null || depth !== null) &&
      (samples === 1 || samples === 4) &&
      !(sampled && (depth === null || samples !== 1));
    out.push(
      ok
        ? {
            width: Math.floor(width),
            height: Math.floor(height),
            format,
            depth,
            sampled,
            samples,
          }
        : null,
    );
  }
  return out;
};

/**
 * `code`'s shader module, and `error`: what its compiler said, "" for nothing,
 * which never rejects. Asked once a module, as Chromium never answers a second
 * ask.
 */
const compiledModule = (device, code) => {
  const module = device.createShaderModule({ code });
  const error = Promise.resolve(module.getCompilationInfo?.()).then(
    (info) => info?.messages?.find((m) => m.type === "error")?.message ?? "",
    (e) => String(e?.message ?? e),
  );
  return { module, error };
};

/**
 * Builds one shader in an error scope of its own. `start` runs whole between
 * the scope's push and its pop, so builds side by side never catch each
 * other's errors: it returns the shader's module `compiled` and the promises of
 * its pipelines, `making`, and starts no pipeline before a call that can throw.
 *
 * @returns the pipelines and `why` one failed, "" when none did: the first of
 *   what `start` threw, the compiler's error, a pipeline's and the scope's, as
 *   the compiler's names the line
 */
const scopedBuild = async (device, start) => {
  let started = null;
  let why = "";
  device.pushErrorScope("validation");
  try {
    started = start();
  } catch (e) {
    why = String(e?.message ?? e);
  }
  const { compiled, making = [] } = started ?? {};
  const [scoped, error, ...results] = await Promise.all([
    device.popErrorScope(),
    compiled?.error ?? "",
    ...making.map((p) => p.then((made) => ({ made }), (e) => ({ failed: String(e?.message ?? e) || "the shader did not build" }))),
  ]);
  const refused = results.find((r) => r.failed !== undefined)?.failed ?? "";
  return {
    made: results.map((r) => r.made),
    why: why || error || refused || (scoped === null ? "" : String(scoped.message) || "the shader did not build"),
  };
};

/**
 * Compiles each shader `setup` declared into a pipeline of the pass layout,
 * and records in the module's storage whether it built and, for one that
 * did not, the first bytes of why: gfxPassShaderBuilt. A WGSL error is the
 * shader's, caught in an error scope, not the device's.
 *
 * A pipeline names the depth format of the passes it draws in. A shader that
 * uses depth gets one, for its own format. One that does not gets one for a
 * target with no depth, and one for each format `setup` declared a target
 * with, which neither tests nor writes.
 *
 * Shaders made from the same WGSL share its module. `meshes`, null for a game
 * without nish/gfx/mesh, reads what a GfxShaderDesc adds, and refuses a row
 * out of bounds, which leaves that shader dead. A shader of
 * GFX_FORMAT_WINDOW is made for `window`'s view, samples and depth.
 *
 * @returns each shader's pipelines by depth format, 0 for none, or null for a dead one
 */
const buildPassShaders = async (device, storage, layout, meshes, window) => {
  const s = storage();
  const modules = new Map();
  const n = Math.min(
    PASS_MAX_SHADERS,
    Math.max(0, s.GFX_PASS_STATE[PASS_SHADERS]),
  );
  const decoder = new TextDecoder();
  // Targets are declared before the first frame, so one answer holds for
  // every shader.
  const depths = new Set([0]);
  for (let t = 0; t < PASS_MAX_TARGETS; t++) {
    const depth = passTargetDepth(s, t);
    if (PASS_DEPTH_FORMATS[depth] !== undefined) depths.add(depth);
  }
  let noColor = null;
  // Runs to its first await for every shader before any answers, so the browser
  // compiles them side by side.
  const build = async (id) => {
    const at = id * PASS_SHADER_INTS;
    const [start, end, format] = s.GFX_PASS_SHADERS.subarray(at, at + 3);
    const blend = passBlend(s.GFX_PASS_SHADERS[at + 4]);
    const own = s.GFX_PASS_SHADERS[at + 5];
    const [compare, write, bias, slope, ownSamples] = s.GFX_PASS_SHADERS.slice(
      at + PASS_SHADER_COMPARE,
      at + PASS_SHADER_INTS,
    );
    const inWindow = format === PASS_FORMAT_WINDOW;
    const count = inWindow ? window.samples : ownSamples;
    const built = await scopedBuild(device, () => {
      const { vertex = "vs", fragment = "fs", buffers = [], cullMode = "none" } = meshes?.shader(s, id) ?? {};
      const source = `${start}:${end}`;
      if (!modules.has(source)) {
        // One byte a slot of an Int32Array: narrowed to bytes, then decoded.
        const code = decoder.decode(
          Uint8Array.from(s.GFX_PASS_SHADER_BYTES.subarray(start, end)),
        );
        modules.set(source, compiledModule(device, code));
      }
      const compiled = modules.get(source);
      const { module } = compiled;
      const color = { format: inWindow ? window.format : passFormat(format, true) };
      let stage = { module, entryPoint: fragment, targets: [blend === null ? color : { ...color, blend }] };
      if (format === PASS_FORMAT_NONE) {
        stage = undefined;
      } else if (fragment === null) {
        noColor ??= device.createShaderModule({ code: PASS_NO_COLOR_WGSL });
        stage = { module: noColor, entryPoint: "f", targets: [{ ...color, writeMask: 0 }] };
      }
      const wanted = inWindow ? [window.depth] : [...depths];
      const making = (own === 0 ? wanted : [own]).map(async (depth) => {
        // A format or a compare that is none of the module's has no name
        // here, which createRenderPipeline refuses: the shader is dead.
        const depthStencil = {
          format: PASS_DEPTH_FORMATS[depth] ?? "",
          depthCompare: own === 0 ? "always" : (PASS_COMPARES[compare] ?? ""),
          depthWriteEnabled: own !== 0 && write === 1,
          depthBias: own === 0 ? 0 : bias,
          depthBiasSlopeScale: own === 0 ? 0 : new Float32Array(Int32Array.of(slope).buffer)[0],
        };
        const pipeline = await device.createRenderPipelineAsync({
          layout,
          vertex: { module, entryPoint: vertex, buffers },
          primitive: { topology: "triangle-list", frontFace: "ccw", cullMode },
          ...(stage && { fragment: stage }),
          ...(depth !== 0 && { depthStencil }),
          ...(count !== 1 && { multisample: { count } }),
        });
        return [depth, pipeline];
      });
      return { compiled, making };
    });
    const pipeline = built.why === "" ? new Map(built.made) : null;
    const after = storage();
    after.GFX_PASS_SHADERS[at + 3] =
      pipeline === null ? PASS_SHADER_DEAD : PASS_SHADER_BUILT;
    passErrorWrite(after.GFX_PASS_SHADER_ERRORS, id, built.why);
    return pipeline;
  };
  return Promise.all(Array.from({ length: n }, (_, id) => build(id)));
};

/**
 * gfxPassShaderBuilt's and gfxPassComputeBuilt's message: the first bytes
 * of `why` at `id`'s place in `errors`, ended by a 0.
 */
const passErrorWrite = (errors, id, why) => {
  const bytes = new TextEncoder().encode(why);
  let to = id * PASS_SHADER_ERROR_BYTES;
  for (
    let i = 0;
    i < bytes.length && i < PASS_SHADER_ERROR_BYTES - 1 && bytes[i] !== 0;
    i++
  ) {
    errors[to++] = bytes[i];
  }
  errors[to] = 0;
};

/**
 * A shader's blend, as nishgfx_shader_new_blend makes it: none, alpha
 * (src-alpha over one-minus-src-alpha), or additive (one plus one), the
 * alpha channel one over one-minus-src-alpha or one plus one.
 *
 * @returns the WebGPU blend state, or null for none
 */
const passBlend = (mode) => {
  if (mode === PASS_BLEND_ADD) {
    return {
      color: { operation: "add", srcFactor: "one", dstFactor: "one" },
      alpha: { operation: "add", srcFactor: "one", dstFactor: "one" },
    };
  }
  if (mode === PASS_BLEND_ALPHA) {
    return {
      color: {
        operation: "add",
        srcFactor: "src-alpha",
        dstFactor: "one-minus-src-alpha",
      },
      alpha: {
        operation: "add",
        srcFactor: "one",
        dstFactor: "one-minus-src-alpha",
      },
    };
  }
  return null;
};

/**
 * Makes each storage `setup` declared, zeroed, as std/gfx.ts's
 * GfxPassStorages does: all of them or, if the device refuses any, none.
 *
 * @returns the buffers, empty when any was refused
 */
const buildPassStorages = async (device, storage, usage) => {
  const s = storage();
  const n = Math.min(
    PASS_MAX_STORAGES,
    Math.max(0, s.GFX_PASS_STATE[PASS_STORAGES]),
  );
  const made = [];
  let ok = true;
  device.pushErrorScope("validation");
  device.pushErrorScope("out-of-memory");
  for (let id = 0; ok && id < n; id++) {
    const bytes = s.GFX_PASS_STORAGES[id];
    ok = bytes >= 4 && bytes <= PASS_MAX_STORAGE_BYTES;
    if (ok) {
      try {
        made.push(
          device.createBuffer({
            size: bytes,
            usage: usage.STORAGE | usage.COPY_DST,
          }),
        );
      } catch {
        ok = false;
      }
    }
  }
  const [oom, invalid] = await Promise.all([device.popErrorScope(), device.popErrorScope()]);
  if (!ok || oom !== null || invalid !== null) {
    for (const b of made) {
      b.destroy();
    }
    return [];
  }
  return made;
};

/**
 * Compiles each compute shader `setup` declared into a pipeline of the
 * compute layout (storage i read-write at binding i, the uniform block at
 * binding 8), with its bind group over every storage, and records whether
 * it built and why not: gfxPassComputeBuilt.
 *
 * @returns each compute shader's `{ pipeline, group }`, or null for a dead one
 */
const buildPassComputes = async (device, storage, storages, uniforms, stage) => {
  const s = storage();
  const n = Math.min(
    PASS_MAX_COMPUTES,
    Math.max(0, s.GFX_PASS_STATE[PASS_COMPUTES]),
  );
  if (n === 0) {
    return [];
  }
  const decoder = new TextDecoder();
  let layout = null;
  let groupLayout = null;
  if (storages.length > 0) {
    const entries = storages.map((_, binding) => ({
      binding,
      visibility: stage.COMPUTE,
      buffer: { type: "storage" },
    }));
    entries.push({
      binding: PASS_COMPUTE_UNIFORM_BINDING,
      visibility: stage.COMPUTE,
      buffer: {
        type: "uniform",
        hasDynamicOffset: true,
        minBindingSize: PASS_UNIFORM_FLOATS * 4,
      },
    });
    groupLayout = device.createBindGroupLayout({ entries });
    layout = device.createPipelineLayout({ bindGroupLayouts: [groupLayout] });
  }
  // As buildPassShaders': every one started before any answers.
  const build = async (id) => {
    const at = id * PASS_COMPUTE_INTS;
    const [start, entryAt, end] = s.GFX_PASS_COMPUTES.subarray(at, at + 3);
    const bytes = (from, to) =>
      decoder.decode(Uint8Array.from(s.GFX_PASS_SHADER_BYTES.subarray(from, to)));
    let made = null;
    let why = PASS_COMPUTE_NO_STORAGE;
    if (layout !== null) {
      let group = null;
      const built = await scopedBuild(device, () => {
        const compiled = compiledModule(device, bytes(start, entryAt));
        const compute = { module: compiled.module, entryPoint: bytes(entryAt, end) };
        // Every one is of the same buffers and layout, so it is made whether or
        // not the pipeline builds.
        group = device.createBindGroup({
          layout: groupLayout,
          entries: [
            ...storages.map((buffer, binding) => ({
              binding,
              resource: { buffer },
            })),
            {
              binding: PASS_COMPUTE_UNIFORM_BINDING,
              resource: { buffer: uniforms, size: PASS_UNIFORM_FLOATS * 4 },
            },
          ],
        });
        return { compiled, making: [device.createComputePipelineAsync({ layout, compute })] };
      });
      why = built.why;
      made = why === "" ? { pipeline: built.made[0], group } : null;
    }
    const after = storage();
    after.GFX_PASS_COMPUTES[at + 3] =
      made === null ? PASS_SHADER_DEAD : PASS_SHADER_BUILT;
    passErrorWrite(after.GFX_PASS_COMPUTE_ERRORS, id, why);
    return made;
  };
  return Promise.all(Array.from({ length: n }, (_, id) => build(id)));
};

/**
 * The stages the pass layout's storage at `PASS_STORAGE_BINDING` is seen by,
 * as `pass_storage_stages` in `runtime/gfx/nish-gfx.c` gives them: the vertex
 * and the fragment stage, less each one the device allows no storage buffer
 * in. A compatibility-mode adapter may allow none in either; a limit the
 * device does not report allows one.
 * @param {Record<string, number | undefined>} limits The device's limits.
 * @param {{ VERTEX: number, FRAGMENT: number }} stage `GPUShaderStage`.
 * @returns {number} The visibility.
 */
export const passStorageStages = (limits, stage) => {
  if (limits.maxStorageBuffersPerShaderStage === 0) return 0;
  let stages = stage.VERTEX | stage.FRAGMENT;
  if (limits.maxStorageBuffersInVertexStage === 0) stages &= ~stage.VERTEX;
  if (limits.maxStorageBuffersInFragmentStage === 0) stages &= ~stage.FRAGMENT;
  return stages;
};

/** Whether a draw's packed images each name an image the page made. */
const passImagesMade = (packed, images) => {
  if (packed === 0) return true;
  if (images === null || !(packed > 0 && packed < 2 ** (PASS_IMAGE_SLOTS * PASS_IMAGE_BITS)) || !Number.isInteger(packed)) {
    return false;
  }
  for (let i = 0; i < PASS_IMAGE_SLOTS; i++) {
    const image = passImageAt(packed, i);
    if (image !== -1 && !images.made(image)) return false;
  }
  return true;
};

/** The image in one slot of a draw's packed images, or -1 for none. */
const passImageAt = (packed, slot) => ((packed >> (slot * PASS_IMAGE_BITS)) & (2 ** PASS_IMAGE_BITS - 1)) - 1;

/**
 * Whether the frame's recorded passes can be drawn, as gfxPassesDrawable
 * answers natively: the frame ready, its counts in bounds, every target it
 * names declared, every shader it draws built, every uniform slot in the
 * block, no draw sampling the target its own pass draws into, and a frame
 * that draws into the window using no scene and presenting nothing. `meshes`
 * answers for a mesh draw's own part and for which shaders take meshes, and
 * without it no mesh can be drawn, and `images` for which images were made,
 * and without it none can be bound. A frame that cannot is marked not ready,
 * which `gfxPassesReady` reads.
 */
export const passesDrawable = (s, storages = 0, meshes = null, images = null) => {
  const st = s.GFX_PASS_STATE;
  const computes = st[PASS_COMPUTES];
  const commands = s.GFX_PASS_COMMANDS;
  const shaders = s.GFX_PASS_SHADERS;
  const targets = st[PASS_TARGETS];
  const declared = st[PASS_SHADERS];
  const count = st[PASS_COMMANDS];
  const draws = st[PASS_DRAWS];
  let ok =
    st[PASS_READY] !== 0 &&
    Number.isInteger(count) &&
    count >= 0 &&
    count <= PASS_MAX_COMMANDS &&
    Number.isInteger(draws) &&
    draws >= 0 &&
    draws <= PASS_MAX_DRAWS &&
    passTargetMade(st[PASS_PRESENT], targets) &&
    !passColorless(s, st[PASS_PRESENT]);
  let target = -1;
  let inWindow = false;
  let scene = st[PASS_PRESENT] !== PASS_TARGET_SCENE;
  for (let c = 0; ok && c < count; c++) {
    const at = c * PASS_COMMAND_FLOATS;
    const op = commands[at];
    if (op === PASS_OP_PASS) {
      target = commands[at + 1];
      ok = target === PASS_TARGET_WINDOW ? inWindow || commands[at + 2] === PASS_LOAD_CLEAR : passTargetMade(target, targets);
      inWindow ||= target === PASS_TARGET_WINDOW;
      scene ||= target === PASS_TARGET_SCENE;
    } else if (op === PASS_OP_DRAW || op === PASS_OP_MESH) {
      const shader = commands[at + 1];
      const slot = commands[at + 3];
      const instances = commands[at + 7];
      const bound = commands[at + 8];
      const depth = commands[at + PASS_COMMAND_DEPTH];
      ok =
        target !== -1 &&
        Number.isInteger(shader) &&
        shader >= 0 &&
        shader < declared &&
        shader < PASS_MAX_SHADERS &&
        shaders[shader * PASS_SHADER_INTS + 3] === PASS_SHADER_BUILT &&
        // A shader that uses depth has a pipeline for its own depth format
        // alone, and one with no colour format for a target with no colour:
        // gfxPassDraw's refusals, held here too.
        (shaders[shader * PASS_SHADER_INTS + 5] === 0 ||
          shaders[shader * PASS_SHADER_INTS + 5] === passTargetDepth(s, target)) &&
        (shaders[shader * PASS_SHADER_INTS + 2] === PASS_FORMAT_NONE) === passColorless(s, target) &&
        // The window's shaders have its format and samples, whatever they
        // are, and every other has its target's samples.
        (shaders[shader * PASS_SHADER_INTS + 2] === PASS_FORMAT_WINDOW) === (target === PASS_TARGET_WINDOW) &&
        (target === PASS_TARGET_WINDOW ||
          shaders[shader * PASS_SHADER_INTS + PASS_SHADER_SAMPLES] === passTargetSamples(s, target)) &&
        // gfxBindDepth's refusals: only a target whose row says so is
        // sampled, and none of 4 samples is.
        (depth === -1 ||
          (depth !== target &&
            PASS_DEPTH_FORMATS[passTargetDepth(s, depth)] !== undefined &&
            passTargetField(s, depth, 5) === 1 &&
            passTargetSamples(s, depth) === 1)) &&
        // A shader with a vertex layout draws meshes, and one without does not.
        (op === PASS_OP_MESH
          ? meshes !== null
          : commands[at + 2] >= 1 && !meshes?.strided(shader)) &&
        Number.isInteger(slot) &&
        slot >= 0 &&
        slot < PASS_MAX_DRAWS &&
        Number.isInteger(instances) &&
        instances >= 1 &&
        instances <= PASS_MAX_INSTANCES &&
        (bound === -1 || (Number.isInteger(bound) && bound >= 0 && bound < storages)) &&
        passImagesMade(commands[at + PASS_COMMAND_IMAGES], images) &&
        (op === PASS_OP_DRAW || meshes.drawable(commands, at, st));
      for (let b = 4; ok && b < 7; b++) {
        const t = commands[at + b];
        ok = t !== target && (t === -1 || passTargetMade(t, targets)) && !passColorless(s, t);
        scene ||= t === PASS_TARGET_SCENE;
      }
    } else if (op === PASS_OP_DISPATCH) {
      const compute = commands[at + 1];
      const slot = commands[at + 5];
      ok =
        Number.isInteger(compute) &&
        compute >= 0 &&
        compute < computes &&
        compute < PASS_MAX_COMPUTES &&
        s.GFX_PASS_COMPUTES[compute * PASS_COMPUTE_INTS + 3] ===
          PASS_SHADER_BUILT &&
        storages > 0 &&
        Number.isInteger(slot) &&
        slot >= 0 &&
        slot < PASS_MAX_DRAWS;
      for (let axis = 2; ok && axis < 5; axis++) {
        const groups = commands[at + axis];
        ok =
          Number.isInteger(groups) &&
          groups >= 1 &&
          groups <= PASS_MAX_WORKGROUPS;
      }
    } else if (op === PASS_OP_WRITE) {
      // gfxWriteDrawable: a storage the device made, a 4-byte-aligned range
      // inside it, and floats inside the staging buffer.
      const storage = commands[at + 1];
      const offset = commands[at + 2];
      const first = commands[at + 3];
      const floats = commands[at + 4];
      ok =
        Number.isInteger(storage) &&
        storage >= 0 &&
        storage < storages &&
        Number.isInteger(offset) &&
        offset >= 0 &&
        offset % 4 === 0 &&
        Number.isInteger(first) &&
        first >= 0 &&
        Number.isInteger(floats) &&
        floats >= 1 &&
        first + floats <= PASS_MAX_WRITE_FLOATS &&
        offset + floats * 4 <= s.GFX_PASS_STORAGES[storage];
    } else {
      ok = false;
    }
  }
  ok = ok && !(inWindow && scene) && (st[PASS_WINDOW_DRAWN] !== 0) === inWindow;
  if (!ok) {
    st[PASS_READY] = 0;
  }
  return ok;
};

// Dynamic resolution's second pass in std/gfx.ts (GFX_UPSCALE_WGSL): the
// presented target drawn over the window, sampled the camera's last two
// floats wide and high, each sample held half a texel inside that corner.
const UPSCALE_WGSL = `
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

@fragment
fn fs(i: U) -> @location(0) vec4<f32> {
  return held(i);
}
`;

/**
 * What a game that draws its own passes needs before its first frame, as
 * std/gfx.ts's runApp makes it: `setup` called with the scene's size and
 * format set, then the scene, each declared target and each declared
 * shader's pipeline, the two samplers, the 1 by 1 texture an unbound
 * binding samples and the uniform block's buffer. A frame then makes
 * nothing but the bind groups a 16-entry cache does not hold. `window` is
 * the samples, the depth format and whether the view is sRGB of the window
 * itself, which a shader of GFX_FORMAT_WINDOW is built for. A game makes its
 * images and meshes in `setup`, so the files that hold them are loaded first
 * and put in `lending`, whose `images` and `meshes` the module's imports call.
 *
 * @returns the pass resources `createGfxRenderer` takes as `passes`
 */
export const createGfxPasses = async ({
  device,
  game,
  width,
  height,
  canvasFormat,
  window = { samples: 1, depth: 0, srgb: false },
  lending = {},
  wake,
}) => {
  const usage = globalThis.GPUBufferUsage ?? {
    UNIFORM: 0x40,
    STORAGE: 0x80,
    COPY_DST: 0x8,
  };
  const tex = globalThis.GPUTextureUsage ?? {
    TEXTURE_BINDING: 0x4,
    COPY_DST: 0x2,
    RENDER_ATTACHMENT: 0x10,
  };
  const stage = globalThis.GPUShaderStage ?? {
    VERTEX: 0x1,
    FRAGMENT: 0x2,
    COMPUTE: 0x4,
  };
  const storage = () => game.views().storage;
  const skinned = game.layout?.GFX_SKIN_JOINTS !== undefined;
  const format = String(canvasFormat).endsWith("-srgb")
    ? PASS_FORMAT_RGBA8_SRGB
    : PASS_FORMAT_RGBA8;
  passReset(storage(), format, width, height);
  passWindow(storage(), width, height, window.depth);
  // The view a pass into the window draws through, which blends and resolves
  // in linear light when it is sRGB.
  const windowFormat = window.srgb ? `${canvasFormat}-srgb` : canvasFormat;
  const made = [];
  let current = null;
  let meshes = null;
  let images = null;
  let pictures = null;
  // Destroys the sized textures but those the sizes after them kept.
  const dropSized = (kept = []) => {
    for (const t of current.textures) {
      if (!kept.includes(t)) {
        t.destroy();
      }
    }
  };
  try {
    // Every file at once, before the hook that makes what they hold: a game with
    // several waits one round trip.
    const [imageFile, meshFile, pictureFile] = await Promise.all([
      game.layout?.GFX_IMAGE_TABLE !== undefined &&
        import("./page-gfx-image.mjs").catch(notLoaded("image", "makes images")),
      game.layout?.GFX_MESH_INSTANCES !== undefined &&
        import("./page-gfx-mesh.mjs").catch(notLoaded("mesh", "draws meshes")),
      game.layout?.GFX_PICTURES !== undefined &&
        import("./page-gfx-picture.mjs").catch(notLoaded("picture", "loads pictures")),
    ]);
    if (imageFile) {
      images = imageFile.createGfxImages({ device, memory: game.memory, pictures: Boolean(pictureFile) });
      made.push(images);
      lending.images = images;
    }
    if (meshFile) {
      meshes = meshFile.createGfxMeshes({ device, memory: game.memory, layout: game.layout });
      made.push(meshes);
      lending.meshes = meshes;
    }
    game.setup?.();
    // A module that has GFX_PICTURES has the images too: picture.ts reads them.
    if (pictureFile && images) {
      const base = globalThis.document?.baseURI ?? globalThis.location?.href;
      pictures = pictureFile.createGfxPictures({ images, storage, base, wake });
      made.push(pictures);
      pictures.take();
    }
    const sceneFormat = passFormat(storage().GFX_PASS_STATE[PASS_SCENE_FORMAT]);
    const target = (w, h, f) => {
      const use = tex.RENDER_ATTACHMENT | tex.TEXTURE_BINDING | tex.COPY_DST;
      const t = device.createTexture({ size: [w, h], format: f, usage: use });
      made.push(t);
      return t;
    };
    // The scene and the targets, made again at each resize but for a target
    // whose own size has not changed, which keeps what it holds: a shadow map
    // drawn once outlives a resize. Kept apart from `made`, which holds what
    // lives as long as the game.
    const sized = (w, h) => {
      const fresh = [];
      const texture = (tw, th, f, sampleCount = 1, sampled = true) => {
        const t = device.createTexture({
          size: [tw, th],
          format: f,
          usage: tex.RENDER_ATTACHMENT | (sampled ? tex.TEXTURE_BINDING | tex.COPY_DST : 0),
          ...(sampleCount !== 1 && { sampleCount }),
        });
        fresh.push(t);
        return t;
      };
      const declared = passTargets(storage());
      const targets = [];
      // A target's depth attachment, the size of its colour, or null.
      const depths = [];
      // The colour a target of 4 samples is drawn into, which each pass
      // resolves into its own, or null.
      const multisampled = [];
      try {
        const scene = texture(Math.max(1, w), Math.max(1, h), sceneFormat);
        for (const [i, t] of declared.entries()) {
          const was = current?.declared[i];
          if (t && was?.width === t.width && was.height === t.height) {
            targets.push(current.targets[i]);
            depths.push(current.depths[i]);
            multisampled.push(current.multisampled[i]);
            continue;
          }
          targets.push(t?.format ? texture(t.width, t.height, t.format) : null);
          depths.push(t?.depth ? texture(t.width, t.height, t.depth, t.samples, t.sampled) : null);
          multisampled.push(
            t?.format && t.samples !== 1 ? texture(t.width, t.height, t.format, t.samples, false) : null,
          );
        }
        const textures = [scene, ...targets, ...depths, ...multisampled].filter((t) => t !== null);
        return { scene, targets, depths, multisampled, declared, textures };
      } catch (e) {
        for (const t of fresh) {
          t.destroy();
        }
        throw e;
      }
    };
    current = sized(width, height);
    const placeholder = target(1, 1, "rgba8unorm");
    // What a slot with no image samples: one white texel, which leaves the
    // colour it multiplies as it is.
    const imagePlaceholder = target(1, 1, "rgba8unorm");
    device.queue.writeTexture({ texture: imagePlaceholder }, new Uint8Array(4).fill(255), { bytesPerRow: 4 }, [1, 1]);
    // What binding 8 samples when no draw bound a depth: the far plane, which
    // shadows nothing.
    const depthPlaceholder = target(1, 1, "depth32float");
    const clearing = device.createCommandEncoder();
    clearing
      .beginRenderPass({
        colorAttachments: [],
        depthStencilAttachment: {
          view: depthPlaceholder.createView(),
          depthLoadOp: "clear",
          depthStoreOp: "store",
          depthClearValue: 1,
        },
      })
      .end();
    device.queue.submit([clearing.finish()]);
    const visibility = stage.VERTEX | stage.FRAGMENT;
    const groupLayout = device.createBindGroupLayout({
      entries: [
        { binding: 0, visibility, sampler: { type: "filtering" } },
        {
          binding: 1,
          visibility,
          texture: { sampleType: "float", viewDimension: "2d" },
        },
        {
          binding: 2,
          visibility,
          texture: { sampleType: "float", viewDimension: "2d" },
        },
        {
          binding: 3,
          visibility,
          texture: { sampleType: "float", viewDimension: "2d" },
        },
        {
          binding: 4,
          visibility,
          buffer: {
            type: "uniform",
            hasDynamicOffset: true,
            minBindingSize: PASS_UNIFORM_FLOATS * 4,
          },
        },
        { binding: 5, visibility, sampler: { type: "filtering" } },
        {
          binding: PASS_STORAGE_BINDING,
          visibility: passStorageStages(device.limits, stage),
          buffer: { type: "read-only-storage" },
        },
        {
          binding: PASS_FRAME_BINDING,
          visibility,
          buffer: { type: "uniform", minBindingSize: PASS_FRAME_BYTES },
        },
        {
          binding: PASS_DEPTH_BINDING,
          visibility,
          texture: { sampleType: "depth", viewDimension: "2d" },
        },
        {
          binding: PASS_DEPTH_SAMPLER_BINDING,
          visibility,
          sampler: { type: "comparison" },
        },
        ...Array.from({ length: PASS_IMAGE_SLOTS }, (_, slot) => ({
          binding: PASS_IMAGE_BINDING + slot,
          visibility,
          texture: { sampleType: "float", viewDimension: "2d-array" },
        })),
        { binding: PASS_IMAGE_SAMPLER_BINDING, visibility, sampler: { type: "filtering" } },
        ...(skinned
          ? [
              {
                binding: PASS_JOINT_BINDING,
                visibility,
                buffer: { type: "uniform", minBindingSize: PASS_MAX_JOINTS * PASS_JOINT_BYTES },
              },
            ]
          : []),
      ],
    });
    const layout = device.createPipelineLayout({
      bindGroupLayouts: [groupLayout],
    });
    const drawnWindow = { ...window, format: windowFormat };
    const uniforms = device.createBuffer({
      size: PASS_MAX_DRAWS * PASS_SLOT_BYTES,
      usage: usage.UNIFORM | usage.COPY_DST,
    });
    made.push(uniforms);
    const frame = device.createBuffer({
      size: PASS_FRAME_BYTES,
      usage: usage.UNIFORM | usage.COPY_DST,
    });
    made.push(frame);
    const joints = skinned
      ? device.createBuffer({
          size: PASS_MAX_JOINTS * PASS_JOINT_BYTES,
          usage: usage.UNIFORM | usage.COPY_DST,
        })
      : null;
    if (joints !== null) made.push(joints);
    const storagePlaceholder = device.createBuffer({
      size: PASS_STORAGE_PLACEHOLDER_BYTES,
      usage: usage.STORAGE,
    });
    made.push(storagePlaceholder);
    let storages = [];
    const [shaders, computes] = await Promise.all([
      buildPassShaders(device, storage, layout, meshes, drawnWindow),
      buildPassStorages(device, storage, usage).then((buffers) => {
        storages = buffers;
        made.push(...storages);
        return buildPassComputes(device, storage, storages, uniforms, stage);
      }),
    ]);
    const linear = device.createSampler({
      magFilter: "linear",
      minFilter: "linear",
      mipmapFilter: "linear",
    });
    const nearest = device.createSampler({
      magFilter: "nearest",
      minFilter: "nearest",
    });
    const comparison = device.createSampler({
      magFilter: "linear",
      minFilter: "linear",
      compare: "less-equal",
    });
    const repeating = device.createSampler({
      magFilter: "linear",
      minFilter: "linear",
      addressModeU: "repeat",
      addressModeV: "repeat",
      mipmapFilter: "linear",
      maxAnisotropy: 8,
    });
    const upscaleModule = device.createShaderModule({ code: UPSCALE_WGSL });
    const upscale = device.createRenderPipeline({
      layout: "auto",
      vertex: { module: upscaleModule, entryPoint: "vs" },
      fragment: {
        module: upscaleModule,
        entryPoint: "fs",
        targets: [{ format: canvasFormat }],
      },
      primitive: { topology: "triangle-list" },
    });
    return {
      get scene() {
        return current.scene;
      },
      get targets() {
        return current.targets;
      },
      get depths() {
        return current.depths;
      },
      get multisampled() {
        return current.multisampled;
      },
      /** Counts the resizes, so a renderer knows when its views are stale. */
      generation: 0,
      /**
       * Sizes the window and the scene `w` by `h` and each scaled target
       * from it, as the native loop's outer turn does after a resize, and
       * makes them again.
       * A texture a submitted frame still reads is destroyed safely: WebGPU
       * frees it once that work is done.
       */
      resize(w, h) {
        const s = storage();
        passWindow(s, w, h, window.depth);
        const st = s.GFX_PASS_STATE;
        if (st[PASS_SCENE_W] === Math.max(1, w) && st[PASS_SCENE_H] === Math.max(1, h)) {
          return;
        }
        passSceneSize(s, w, h);
        const next = sized(w, h);
        dropSized(next.textures);
        current = next;
        this.generation++;
      },
      sceneFormat,
      window: drawnWindow,
      placeholder,
      depthPlaceholder,
      imagePlaceholder,
      groupLayout,
      shaders,
      meshes,
      images,
      pictures,
      uniforms,
      frame,
      joints,
      storagePlaceholder,
      storages,
      computes,
      linear,
      nearest,
      comparison,
      repeating,
      upscale,
      destroy() {
        dropSized();
        for (const t of made) {
          t.destroy();
        }
      },
    };
  } catch (e) {
    for (const t of made) {
      t.destroy();
    }
    if (current !== null) {
      dropSized();
    }
    throw e;
  }
};

/**
 * The WebGPU side of the page: the buffers, textures and pipeline std/gfx.ts
 * opens natively, made on `device`, drawing into `context`'s current texture.
 * Its `render(storage, part)` and `ready(storage)` are `createGfxLoop`'s. What
 * draws sprites is imported from page-gfx-sprite.mjs once a game uses them: a
 * `render` called before that has loaded draws the frame without its sprites
 * and starts the load; once it has failed, a `render` of a frame with sprites
 * throws the failure and any other frame still draws.
 */
export const createGfxRenderer = ({
  device,
  context,
  format,
  memory,
  layout,
  framesInFlight,
  passes = null,
  divisor = 1,
  ui = undefined,
}) => {
  const usage = globalThis.GPUBufferUsage ?? {
    UNIFORM: 0x40,
    COPY_DST: 0x8,
  };
  const tex = globalThis.GPUTextureUsage ?? {
    TEXTURE_BINDING: 0x4,
    COPY_DST: 0x2,
    RENDER_ATTACHMENT: 0x10,
  };
  const cameraBuffer = device.createBuffer({ size: 32, usage: usage.UNIFORM | usage.COPY_DST });
  // The sprites drawn on the window, at a scale of 1: the overlay, or every
  // sprite of a game with no passes.
  const overlayCamera = device.createBuffer({ size: 32, usage: usage.UNIFORM | usage.COPY_DST });
  const frame = device.createTexture({
    size: [FRAME_WIDTH, FRAME_HEIGHT],
    format: "bgra8unorm",
    usage: tex.TEXTURE_BINDING | tex.COPY_DST,
  });
  const frameSides = device.createBuffer({ size: 16, usage: usage.UNIFORM | usage.COPY_DST });
  const frameModule = device.createShaderModule({ code: FRAME_WGSL });
  const framePipeline = (format) =>
    device.createRenderPipeline({
      layout: "auto",
      vertex: { module: frameModule, entryPoint: "vs" },
      fragment: { module: frameModule, entryPoint: "fs", targets: [{ format }] },
      primitive: { topology: "triangle-list" },
    });
  const pipeline = framePipeline(format);
  const frameGroup = (p, camera, texture = frame) =>
    device.createBindGroup({
      layout: p.getBindGroupLayout(0),
      entries: [
        { binding: 0, resource: { buffer: frameSides } },
        { binding: 1, resource: texture.createView() },
        { binding: 2, resource: { buffer: camera } },
      ],
    });
  const group = frameGroup(pipeline, overlayCamera);
  // With passes, the framebuffer and the sprites draw into the scene in its
  // format, the presented target is drawn over the window, and the overlay
  // after it.
  const scenePipeline =
    passes === null ? null : framePipeline(passes.sceneFormat);
  const sceneGroup =
    scenePipeline === null ? null : frameGroup(scenePipeline, cameraBuffer);
  // A game with no passes and a render divisor draws its scene into
  // `divided`, the window's size, in the corner its camera squeezes it to,
  // and that corner is drawn over the window by d with a nearest sampler,
  // as std/gfx.ts's offscreen target and upscale do; the overlay goes after.
  const dividing = passes === null && divisor > 1;
  const dividedModule = dividing
    ? device.createShaderModule({ code: UPSCALE_WGSL })
    : null;
  const dividedUpscale = dividing
    ? device.createRenderPipeline({
        layout: "auto",
        vertex: { module: dividedModule, entryPoint: "vs" },
        fragment: {
          module: dividedModule,
          entryPoint: "fs",
          targets: [{ format }],
        },
        primitive: { topology: "triangle-list" },
      })
    : null;
  const dividedSampler = dividing
    ? device.createSampler({ magFilter: "nearest", minFilter: "nearest" })
    : null;
  const dividedGroup = dividing ? frameGroup(pipeline, cameraBuffer) : null;
  // The groups a frame of GFX_FRAMEBUFFER's draws with.
  const framed = { group, sceneGroup, dividedGroup };
  // gfxPresentPixels's lent frame: a texture as tall as the largest buffer
  // lent yet, and its groups; `lentSides` is the last buffer's sides.
  let lent = null;
  let lentSides = [0, 0];
  /**
   * std/gfx/framebuffer.ts's nishPageGfxPresent: writes the `width` by
   * `height` pixels at element `at` of the i32 array at `ptr` straight from
   * memory to the lent frame, laid out as the shader reads it. It answers 0,
   * writing nothing, for a side below 1, more pixels than the `n` the array
   * holds or than GFX_FRAMEBUFFER_MAX_LENT, or a range past memory's end, and
   * 1 once the pixels are written. gfxPresentPixels holds the sides to the
   * window before it calls.
   */
  const lend = (ptr, at, n, width, height) => {
    const w = width | 0;
    const h = height | 0;
    if (w < 1 || h < 1) {
      return 0;
    }
    const pixels = w * h;
    const offset = (ptr >>> 0) + (at >>> 0) * 4;
    if (pixels > n >>> 0 || pixels > FRAME_LENT_PIXELS || offset % 4 !== 0 || offset + pixels * 4 > memory.buffer.byteLength) {
      return 0;
    }
    const rows = Math.ceil(pixels / FRAME_WIDTH);
    if (lent === null || lent.rows < rows) {
      // A texture a submitted frame still reads is destroyed safely.
      lent?.texture.destroy();
      const texture = device.createTexture({
        size: [FRAME_WIDTH, Math.max(rows, FRAME_HEIGHT)],
        format: "bgra8unorm",
        usage: tex.TEXTURE_BINDING | tex.COPY_DST,
      });
      lent = {
        texture,
        rows: Math.max(rows, FRAME_HEIGHT),
        group: frameGroup(pipeline, overlayCamera, texture),
        sceneGroup: scenePipeline === null ? null : frameGroup(scenePipeline, cameraBuffer, texture),
        dividedGroup: dividing ? frameGroup(pipeline, cameraBuffer, texture) : null,
      };
    }
    // Whole rows, then the last row's pixels: nothing past the array is read.
    const whole = Math.floor(pixels / FRAME_WIDTH);
    const rest = pixels % FRAME_WIDTH;
    if (whole > 0) {
      device.queue.writeTexture(
        { texture: lent.texture },
        memory.buffer,
        { offset, bytesPerRow: FRAME_WIDTH * 4, rowsPerImage: whole },
        [FRAME_WIDTH, whole],
      );
    }
    if (rest > 0) {
      device.queue.writeTexture(
        { texture: lent.texture, origin: [0, whole] },
        memory.buffer,
        { offset: offset + whole * FRAME_WIDTH * 4 },
        [rest, 1],
      );
    }
    lentSides = [w, h];
    return 1;
  };
  /** Whether GFX_FRAMEBUFFER_LENT says the frame presented is the lent one. */
  const lentNow = () => {
    const field = layout.GFX_FRAMEBUFFER_LENT;
    if (lent === null || !Number.isInteger(field?.at) || field.at < 0 || field.at % 4 !== 0) {
      return false;
    }
    return new Int32Array(memory.buffer, field.at, 1)[0] === 1;
  };
  let divided = null;
  let dividedUp = null;
  // Makes `divided` again when the window's sides moved.
  const dividedTarget = (w, h) => {
    if (divided !== null && divided.width === w && divided.height === h) {
      return;
    }
    divided?.destroy();
    divided = device.createTexture({
      size: [w, h],
      format,
      usage: tex.TEXTURE_BINDING | tex.RENDER_ATTACHMENT,
    });
    dividedUp = device.createBindGroup({
      layout: dividedUpscale.getBindGroupLayout(0),
      entries: [
        { binding: 0, resource: dividedSampler },
        { binding: 1, resource: divided.createView() },
        { binding: 2, resource: { buffer: cameraBuffer } },
      ],
    });
  };
  let sceneView = passes?.scene.createView();
  let targetViews = passes?.targets.map((t) => t?.createView() ?? null) ?? [];
  // Each target's depth view, or null for a target declared with none.
  let depthViews = passes?.depths.map((t) => t?.createView() ?? null) ?? [];
  // The view a target of 4 samples is drawn through, or null for one of 1.
  let sampleViews = passes?.multisampled.map((t) => t?.createView() ?? null) ?? [];
  // The passes' generation the views and bind groups were made at.
  let generation = passes?.generation ?? 0;
  const placeholderView = passes?.placeholder.createView();
  const depthPlaceholderView = passes?.depthPlaceholder.createView();
  const imagePlaceholderView = passes?.imagePlaceholder.createView({ dimension: "2d-array" });
  // What a pass into the window draws into besides the canvas's own texture:
  // the colour of 4 samples it resolves from and the depth, each null when
  // the app asked for none, at the sides they were made for.
  const own = { width: 0, height: 0, color: null, colorView: null, depth: null, depthView: null };
  const sizeWindow = (w, h) => {
    if (own.width === w && own.height === h) {
      return;
    }
    own.color?.destroy();
    own.depth?.destroy();
    const { samples, depth, format: shown } = passes.window;
    const attachment = (f) =>
      device.createTexture({ size: [w, h], format: f, usage: tex.RENDER_ATTACHMENT, sampleCount: samples });
    own.color = samples === 1 ? null : attachment(shown);
    own.colorView = own.color?.createView() ?? null;
    own.depth = depth === 0 ? null : attachment(PASS_DEPTH_FORMATS[depth]);
    own.depthView = own.depth?.createView() ?? null;
    own.width = w;
    own.height = h;
  };
  // A target's view, or null for one not made.
  const viewOf = (t) =>
    t === PASS_TARGET_SCENE ? sceneView : (targetViews[t] ?? null);
  const upscaleGroups = new Map();
  const upscaleGroup = (t) => {
    let g = upscaleGroups.get(t);
    if (g === undefined) {
      g = device.createBindGroup({
        layout: passes.upscale.getBindGroupLayout(0),
        entries: [
          {
            binding: 0,
            resource: divisor > 1 ? passes.nearest : passes.linear,
          },
          { binding: 1, resource: viewOf(t) },
          { binding: 2, resource: { buffer: cameraBuffer } },
        ],
      });
      upscaleGroups.set(t, g);
    }
    return g;
  };
  // The bind groups of the last sixteen texture triples, storages, depths and
  // images a draw bound, by round robin: each made once and reused while its key recurs.
  // Each miss counts in GFX_PASS_STATE's groups-built slot.
  const GROUPS = 16;
  const groupKeys = new Int32Array(GROUPS * 6).fill(-2);
  const groups = new Array(GROUPS).fill(null);
  let groupCursor = 0;
  // After a resize, every view and bind group of the old scene and targets
  // is made again as a frame asks for it.
  const refresh = () => {
    if (passes === null || passes.generation === generation) {
      return;
    }
    generation = passes.generation;
    sceneView = passes.scene.createView();
    targetViews = passes.targets.map((t) => t?.createView() ?? null);
    depthViews = passes.depths.map((t) => t?.createView() ?? null);
    sampleViews = passes.multisampled.map((t) => t?.createView() ?? null);
    upscaleGroups.clear();
    groupKeys.fill(-2);
    groups.fill(null);
    groupCursor = 0;
  };
  // A draw's four image entries. Apart from groupFor: a callback there that
  // read `packed` would make every call of it allocate, a hit included.
  const imageEntries = (packed) =>
    Array.from({ length: PASS_IMAGE_SLOTS }, (_, slot) => {
      const image = passImageAt(packed, slot);
      return {
        binding: PASS_IMAGE_BINDING + slot,
        resource: image === -1 ? imagePlaceholderView : passes.images.view(image),
      };
    });
  const groupFor = (st, b1, b2, b3, sb, db, packed) => {
    for (let g = 0; g < GROUPS; g++) {
      if (
        groupKeys[6 * g] === b1 &&
        groupKeys[6 * g + 1] === b2 &&
        groupKeys[6 * g + 2] === b3 &&
        groupKeys[6 * g + 3] === sb &&
        groupKeys[6 * g + 4] === db &&
        groupKeys[6 * g + 5] === packed
      ) {
        return groups[g];
      }
    }
    const bound = (t) => (t === -1 ? placeholderView : viewOf(t));
    const buffer = sb === -1 ? passes.storagePlaceholder : passes.storages[sb];
    const g = groupCursor;
    groupCursor = (groupCursor + 1) % GROUPS;
    st[PASS_GROUPS_BUILT]++;
    groups[g] = device.createBindGroup({
      layout: passes.groupLayout,
      entries: [
        { binding: 0, resource: passes.linear },
        { binding: 1, resource: bound(b1) },
        { binding: 2, resource: bound(b2) },
        { binding: 3, resource: bound(b3) },
        {
          binding: 4,
          resource: { buffer: passes.uniforms, size: PASS_UNIFORM_FLOATS * 4 },
        },
        { binding: 5, resource: passes.nearest },
        { binding: PASS_STORAGE_BINDING, resource: { buffer } },
        { binding: PASS_FRAME_BINDING, resource: { buffer: passes.frame } },
        { binding: PASS_DEPTH_BINDING, resource: db === -1 ? depthPlaceholderView : depthViews[db] },
        { binding: PASS_DEPTH_SAMPLER_BINDING, resource: passes.comparison },
        ...imageEntries(packed),
        { binding: PASS_IMAGE_SAMPLER_BINDING, resource: passes.repeating },
        ...(passes.joints ? [{ binding: PASS_JOINT_BINDING, resource: { buffer: passes.joints } }] : []),
      ],
    });
    groupKeys[6 * g] = b1;
    groupKeys[6 * g + 1] = b2;
    groupKeys[6 * g + 2] = b3;
    groupKeys[6 * g + 3] = sb;
    groupKeys[6 * g + 4] = db;
    groupKeys[6 * g + 5] = packed;
    return groups[g];
  };
  // Each uniform slot's offset. A draw names its slot as an index into these,
  // where an array of the one offset would be a new one a draw.
  const slotOffsets = Uint32Array.from({ length: PASS_MAX_DRAWS }, (_, slot) => slot * PASS_SLOT_BYTES);
  // The one description of a render pass, for every pass of every frame.
  // `beginPass` sets every field but the two clear values, which its caller
  // sets just before it, so that no pass sees another's. The clear values
  // start as fractions: V8 then stores the field as a double and writes the
  // next one in place.
  const clear = { r: 0.5, g: 0.5, b: 0.5, a: 0.5 };
  const colorAttachment = {
    view: null,
    resolveTarget: undefined,
    clearValue: clear,
    loadOp: "clear",
    storeOp: "store",
  };
  const depthAttachment = {
    view: null,
    depthClearValue: 0.5,
    depthLoadOp: "clear",
    depthStoreOp: "store",
  };
  const colorAttachments = [colorAttachment];
  const noAttachments = [];
  const passDescriptor = { colorAttachments, depthStencilAttachment: undefined };
  /**
   * Begins a pass that draws into `view`, null for none, and resolves it into
   * `single` unless that is undefined, with `depthView` for its depth, null for
   * none. `load` is both load operations; the caller has set `clear`, and
   * `depthAttachment.depthClearValue` for a pass with depth.
   */
  const beginPass = (encoder, view, single, load, store, depthView, depthStore) => {
    colorAttachment.view = view;
    colorAttachment.resolveTarget = single;
    colorAttachment.loadOp = load;
    colorAttachment.storeOp = store;
    depthAttachment.view = depthView;
    depthAttachment.depthLoadOp = load;
    depthAttachment.depthStoreOp = depthStore;
    passDescriptor.colorAttachments = view === null ? noAttachments : colorAttachments;
    passDescriptor.depthStencilAttachment = depthView === null ? undefined : depthAttachment;
    return encoder.beginRenderPass(passDescriptor);
  };
  const submitted = [null];
  const submit = (encoder) => {
    submitted[0] = encoder.finish();
    device.queue.submit(submitted);
  };
  const windowView = passes === null ? undefined : { format: passes.window.format };
  // gfxReplayWrites: every WRITE, in record order, one queue write each
  // straight from the module's staging memory, before the frame's first
  // dispatch.
  const replayWrites = (s, to) => {
    const commands = s.GFX_PASS_COMMANDS;
    for (let c = 0; c < to; c++) {
      const at = c * PASS_COMMAND_FLOATS;
      if (commands[at] === PASS_OP_WRITE) {
        device.queue.writeBuffer(
          passes.storages[commands[at + 1]],
          commands[at + 2],
          memory.buffer,
          layout.GFX_PASS_WRITES.at + commands[at + 3] * 4,
          commands[at + 4] * 4,
        );
      }
    }
  };
  // gfxReplayDispatches: every DISPATCH, in record order, in one compute
  // pass before the frame's first render pass.
  const replayDispatches = (encoder, s, to) => {
    const commands = s.GFX_PASS_COMMANDS;
    let pass = null;
    for (let c = 0; c < to; c++) {
      const at = c * PASS_COMMAND_FLOATS;
      if (commands[at] === PASS_OP_DISPATCH) {
        const made = passes.computes[commands[at + 1]];
        pass ??= encoder.beginComputePass();
        pass.setPipeline(made.pipeline);
        pass.setBindGroup(0, made.group, slotOffsets, commands[at + 5], 1);
        pass.dispatchWorkgroups(
          commands[at + 2],
          commands[at + 3],
          commands[at + 4],
        );
      }
    }
    pass?.end();
  };
  // gfxPassActiveSide: the part of target `t` a pass covers when the scene
  // draws `active` pixels along a side, a scaled target's share of it.
  const activeSide = (s, t, active, height) => {
    if (t === PASS_TARGET_SCENE) {
      return active;
    }
    if (!(t >= 0 && t < PASS_MAX_TARGETS)) {
      return 0;
    }
    const at = t * PASS_TARGET_FLOATS;
    const targets = s.GFX_PASS_TARGETS;
    const whole = height ? targets[at + 1] : targets[at];
    const divisor = targets[at + 2];
    if (!(divisor >= 1)) {
      return whole;
    }
    return Math.min(Math.max(Math.ceil(active / divisor), 1), whole);
  };
  // Whether the pass at float `at` is the frame's last into the window: the
  // one that resolves its samples and keeps neither them nor the depth.
  const lastWindowPass = (commands, to, at) => {
    for (let later = at + PASS_COMMAND_FLOATS; later < to * PASS_COMMAND_FLOATS; later += PASS_COMMAND_FLOATS) {
      if (commands[later] === PASS_OP_PASS && commands[later + 1] === PASS_TARGET_WINDOW) {
        return false;
      }
    }
    return true;
  };
  // gfxReplay: the commands `from` up to `to`, each PASS a render pass on
  // its target and each DRAW after it a draw of its shader. `shown` is the
  // canvas's texture in a frame that draws into the window, else null.
  const replay = (encoder, s, from, to, active, shown = null) => {
    const shownView = shown?.createView(windowView) ?? null;
    const commands = s.GFX_PASS_COMMANDS;
    let pass = null;
    // The open pass's depth format, 0 for none: it picks each draw's pipeline.
    let depth = 0;
    for (let c = from; c < to; c++) {
      const at = c * PASS_COMMAND_FLOATS;
      if (commands[at] === PASS_OP_PASS) {
        pass?.end();
        passes.meshes?.begin();
        const keep = commands[at + 2] === 1;
        const t = commands[at + 1];
        const windowed = t === PASS_TARGET_WINDOW;
        // Only the window's last pass lets its samples and its depth go.
        const last = windowed && lastWindowPass(commands, to, at);
        const depthView = windowed ? own.depthView : (depthViews[t] ?? null);
        depth = depthView === null ? 0 : windowed ? passes.window.depth : passTargetDepth(s, t);
        const far = commands[at + 7];
        const single = windowed ? shownView : viewOf(t);
        const samples = windowed ? own.colorView : (sampleViews[t] ?? null);
        const color = samples ?? single;
        clear.r = commands[at + 3];
        clear.g = commands[at + 4];
        clear.b = commands[at + 5];
        clear.a = commands[at + 6];
        // nishgfx_pass_begin_depth's twin: depth loads when colour loads,
        // and a clear sets it to gfxPassDepth's value, or 1 for one
        // WebGPU would refuse the frame over, which gfxPassDepth never records.
        depthAttachment.depthClearValue = far >= 0 && far <= 1 ? far : 1;
        pass = beginPass(
          encoder,
          color,
          samples !== null && (last || !windowed) ? single : undefined,
          keep ? "load" : "clear",
          samples !== null && last ? "discard" : "store",
          depthView,
          last ? "discard" : "store",
        );
        // nishgfx_pass_set_viewport's twin: the draws cover the part of
        // the target the frame's scale draws, held to the target's size, so
        // what lies past it keeps its clear (docs/wp89-gfx.md, section 12).
        const made = windowed ? own : t === PASS_TARGET_SCENE ? passes.scene : (passes.targets[t] ?? passes.depths[t]);
        const w = Math.min(windowed ? own.width : activeSide(s, t, active.width, false), made?.width ?? 0);
        const h = Math.min(windowed ? own.height : activeSide(s, t, active.height, true), made?.height ?? 0);
        if (w >= 1 && h >= 1) pass.setViewport(0, 0, w, h, 0, 1);
      } else if (pass !== null && (commands[at] === PASS_OP_DRAW || commands[at] === PASS_OP_MESH)) {
        const pipeline = passes.shaders[commands[at + 1]]?.get(depth);
        if (pipeline === undefined) {
          continue;
        }
        pass.setPipeline(pipeline);
        pass.setBindGroup(
          0,
          groupFor(
            s.GFX_PASS_STATE,
            commands[at + 4],
            commands[at + 5],
            commands[at + 6],
            commands[at + 8],
            commands[at + PASS_COMMAND_DEPTH],
            commands[at + PASS_COMMAND_IMAGES],
          ),
          slotOffsets,
          commands[at + 3],
          1,
        );
        if (commands[at] === PASS_OP_MESH) {
          passes.meshes.draw(pass, commands, at);
        } else {
          pass.draw(commands[at + 2], commands[at + 7]);
        }
      }
    }
    pass?.end();
  };
  // The sprite half, made once a frame has a sprite to draw.
  let sprites = null;
  let loading = null;
  let unloaded = null;
  let destroyed = false;
  const makeSprites = async () => {
    const file = await import("./page-gfx-sprite.mjs").catch(notLoaded("sprite", "draws sprites"));
    if (!destroyed) {
      sprites = file.createGfxSprites({
        device,
        memory,
        layout,
        framesInFlight,
        format,
        sceneFormat: passes?.sceneFormat ?? format,
        windowCamera: overlayCamera,
        sceneCamera: cameraBuffer,
      });
    }
  };
  /** Makes the sprite half once. A failure is kept for the frame that needs it. */
  const loadSprites = () => {
    loading ??= makeSprites().catch((e) => {
      unloaded = e;
    });
    return loading;
  };
  /**
   * Null when the frame in `s` can be drawn now, else what settles once it
   * can. A game that made a SpriteBatch has the sprite half fetched before
   * its first sprite; only a frame with a sprite in it waits.
   */
  const spritesReady = (s) => {
    if (sprites !== null || unloaded !== null) {
      return null;
    }
    const drawn = s.GFX_RUNS[0] > 0;
    if (!drawn && !(s.GFX_SPRITES_USED?.[0] > 0)) {
      return null;
    }
    const loaded = loadSprites();
    return drawn ? loaded : null;
  };
  const sidesWords = new Uint32Array(4);
  // The part of the scene the frame draws.
  const sides = { width: 0, height: 0 };
  const view = new Float32Array(8);
  let firstFrame = true;

  // Begins a pass into `view` for the frame's own clear colour, and covers it
  // with `p` and `g` when `quad`: GFX_FRAMEBUFFER's pixels, or an upscale.
  const cleared = (encoder, f, view, load, quad, p, g) => {
    clear.r = f[0];
    clear.g = f[1];
    clear.b = f[2];
    clear.a = f[3];
    const pass = beginPass(encoder, view, undefined, load, "store", null, "store");
    if (quad) {
      pass.setPipeline(p);
      pass.setBindGroup(0, g);
      pass.draw(6);
    }
    return pass;
  };

  const render = (s, part, active = null) => {
    refresh();
    const ready = passes !== null && passesDrawable(s, passes.storages.length, passes.meshes, passes.images);
    // gfxPassWindowFrame: the program's own passes drew the window, so there
    // is no scene pass and no upscale.
    const direct = ready && s.GFX_PASS_STATE[PASS_WINDOW_DRAWN] !== 0;
    let [fbw, fbh] = framebufferSides(s.GFX_FRAME[4], s.GFX_FRAME[5]);
    if (layout.GFX_FRAMEBUFFER === undefined) {
      fbw = 0;
      fbh = 0;
    }
    // A lent frame is on the GPU already, at the sides it was lent at.
    const lending = fbw > 0 && fbh > 0 && lentNow();
    const groups = lending ? lent : framed;
    if (lending) {
      [fbw, fbh] = lentSides;
    }
    if (fbw > 0 && fbh > 0 && !lending) {
      // Laid out as the shader reads it: pixel i at (i % 960, i / 960).
      const rows = Math.ceil((fbw * fbh) / FRAME_WIDTH);
      device.queue.writeTexture(
        { texture: frame },
        memory.buffer,
        {
          offset: layout.GFX_FRAMEBUFFER.at,
          bytesPerRow: FRAME_WIDTH * 4,
          rowsPerImage: rows,
        },
        [FRAME_WIDTH, rows],
      );
    }
    if (fbw > 0 && fbh > 0) {
      sidesWords[0] = fbw;
      sidesWords[1] = fbh;
      device.queue.writeBuffer(frameSides, 0, sidesWords);
    }
    const f = s.GFX_FRAME;
    const { runs, instances } = frameRuns(s.GFX_RUNS);
    // A window frame with nothing to draw over it writes none of the sprites' buffers.
    const bare = direct && runs.length === 0 && !(fbw > 0 && fbh > 0);
    // The camera uniform, a view side not above 0 taken as 1 as std/gfx.ts takes it.
    for (let k = 0; k < 4; k++) {
      view[k] = f[FRAME_CAMERA + k];
    }
    view[4] = f[FRAME_CAMERA + 4] > 0 ? f[FRAME_CAMERA + 4] : 1;
    view[5] = f[FRAME_CAMERA + 5] > 0 ? f[FRAME_CAMERA + 5] : 1;
    // The overlay's camera draws on the window at 1; the scene's, and the
    // upscale's corner, at the share of the scene the frame draws.
    view[6] = 1;
    view[7] = 1;
    if (!bare) {
      device.queue.writeBuffer(overlayCamera, 0, view);
    }
    const out = passes === null ? context.getCurrentTexture() : null;
    if (dividing) {
      dividedTarget(out.width, out.height);
    }
    const sceneW = passes?.scene.width ?? divided?.width ?? 1;
    const sceneH = passes?.scene.height ?? divided?.height ?? 1;
    sides.width = Math.min(Math.max(active?.width ?? sceneW, 1), sceneW);
    sides.height = Math.min(Math.max(active?.height ?? sceneH, 1), sceneH);
    view[6] = sides.width / sceneW;
    view[7] = sides.height / sceneH;
    if (!direct) {
      device.queue.writeBuffer(cameraBuffer, 0, view);
    }
    if (instances > 0 && sprites === null) {
      if (unloaded !== null) {
        throw unloaded;
      }
      loadSprites();
    }
    if (!bare) {
      sprites?.upload(s, part, instances);
    }
    if (firstFrame && f[0] === 0 && f[1] === 0 && f[2] === 0 && f[3] === 0) {
      f[3] = 1;
    }
    firstFrame = false;
    const encoder = device.createCommandEncoder();
    const pixels = fbw > 0 && fbh > 0;
    // SpriteBatch.overlay's run index, plus 1: the runs from it on go on
    // the window after the upscale.
    const total = Math.max(0, s.GFX_RUNS[0]);
    const sceneRuns =
      f[FRAME_OVERLAY] >= 1 ? Math.min(f[FRAME_OVERLAY] - 1, total) : total;
    if (dividing) {
      const scenePass = cleared(
        encoder,
        f,
        divided.createView(),
        "clear",
        pixels,
        pipeline,
        groups.dividedGroup,
      );
      sprites?.draw(scenePass, frameRuns(s.GFX_RUNS, 0, sceneRuns).runs, true);
      scenePass.end();
      const screen = cleared(encoder, f, out.createView(), "clear", true, dividedUpscale, dividedUp);
      sprites?.draw(screen, frameRuns(s.GFX_RUNS, sceneRuns).runs, false);
      screen.end();
    } else if (passes === null) {
      const view = out.createView();
      const drawn = ui?.draw(encoder, view, s);
      // nish/ui/app presents no pixels with its frame, so any there are came after it and go on top.
      const pass = cleared(encoder, f, view, drawn ? "load" : "clear", pixels, pipeline, groups.group);
      sprites?.draw(pass, runs, false);
      pass.end();
    } else {
      const st = s.GFX_PASS_STATE;
      st[PASS_GROUPS_BUILT] = 0;
      if (ready) {
        const draws = st[PASS_DRAWS];
        if (draws > 0) {
          device.queue.writeBuffer(
            passes.uniforms,
            0,
            memory.buffer,
            layout.GFX_PASS_UNIFORMS.at,
            draws * PASS_SLOT_BYTES,
          );
        }
        passes.meshes?.write(st, passes.frame);
        if (passes.joints) {
          const posed = st[PASS_SKIN_JOINTS];
          if (Number.isInteger(posed) && posed > 0 && posed <= PASS_MAX_JOINTS) {
            device.queue.writeBuffer(
              passes.joints,
              0,
              memory.buffer,
              layout.GFX_SKIN_JOINTS.at,
              posed * PASS_JOINT_BYTES,
            );
          }
          st[PASS_SKIN_JOINTS] = 0;
        }
        if (st[PASS_WRITES] > 0) {
          replayWrites(s, st[PASS_COMMANDS]);
        }
        // A layer written this frame has its smaller levels before a pass samples it.
        passes.images?.levels();
        replayDispatches(encoder, s, st[PASS_COMMANDS]);
        if (direct) {
          const shown = context.getCurrentTexture();
          sizeWindow(shown.width, shown.height);
          replay(encoder, s, 0, st[PASS_COMMANDS], sides, shown);
          if (!bare) {
            const over = cleared(encoder, f, shown.createView(), "load", pixels, pipeline, groups.group);
            sprites?.draw(over, runs, false);
            over.end();
          }
          submit(encoder);
          return true;
        }
        replay(encoder, s, 0, st[PASS_SPLIT], sides);
      }
      const keep = ready && st[PASS_SCENE_DRAWN] !== 0;
      const scenePass = cleared(
        encoder,
        f,
        sceneView,
        keep ? "load" : "clear",
        pixels,
        scenePipeline,
        groups.sceneGroup,
      );
      sprites?.draw(scenePass, frameRuns(s.GFX_RUNS, 0, sceneRuns).runs, true);
      scenePass.end();
      if (ready) {
        replay(encoder, s, st[PASS_SPLIT], st[PASS_COMMANDS], sides);
      }
      const shown = upscaleGroup(ready ? st[PASS_PRESENT] : PASS_TARGET_SCENE);
      const canvas = context.getCurrentTexture().createView();
      const screen = cleared(encoder, f, canvas, "clear", true, passes.upscale, shown);
      sprites?.draw(screen, frameRuns(s.GFX_RUNS, sceneRuns).runs, false);
      screen.end();
    }
    submit(encoder);
    return false;
  };
  const destroy = () => {
    destroyed = true;
    sprites?.destroy();
    frameSides.destroy();
    cameraBuffer.destroy();
    overlayCamera.destroy();
    frame.destroy();
    lent?.texture.destroy();
    divided?.destroy();
    own.color?.destroy();
    own.depth?.destroy();
    passes?.destroy();
    ui?.destroy();
  };
  return { render, ready: spritesReady, destroy, lend };
};

const keyName = (key) =>
  typeof key === "string" && key.length === 1 && key !== " "
    ? key.toLowerCase()
    : key;

/** A key's `[what, code]` words, or null for a key with no `KEY_` kind and more than one character. */
const keyWords = (key) => {
  const kind = KEY_KINDS[key];
  if (kind !== undefined) {
    return [kind, 0];
  }
  if (typeof key === "string" && [...key].length === 1) {
    return [KEY_CHAR, key.codePointAt(0)];
  }
  return null;
};

const modifiers = (e) =>
  (e.shiftKey ? MOD_SHIFT : 0) | (e.altKey ? MOD_ALT : 0) | (e.ctrlKey ? MOD_CTRL : 0) | (e.metaKey ? MOD_SUPER : 0);

/**
 * Feeds DOM and gamepad input into GFX_INPUT as std/gfx/input.ts's records,
 * and calls `onEvent` after each record so a waiting loop draws. A record
 * that does not fit a full ring is dropped, but a key, mouse or touch
 * release and the newest resize are kept and sent again, ahead of any later
 * record, before the next frame; a pad change is read again at the next
 * poll. So the game sees every press released and the canvas's last size.
 *
 * Each record ends with when its event happened, on the app's clock, which
 * reads 0 at `opened` of `now`'s. A kept record keeps its event's own time.
 */
export const createGfxInput = ({
  ring,
  canvas,
  size,
  rumble = () => null,
  onEvent = () => {},
  now = pageNow,
  opened = 0,
}) => {
  const held = new Map();
  // Records a full ring refused, by what they release: "k:" a key, "m:" a
  // mouse button, "t:" a touch id, and "resize". Sent in insertion order.
  const pending = new Map();
  const buttons = new Map();
  const touchIds = new Map();
  const touchAt = new Map();
  const pads = [];
  /**
   * A record's time word: when `e` happened, or now for a record no event
   * brought and for an event whose `timeStamp` is no moment on `now`'s clock.
   * Never 0, which std/gfx/input.ts reads as no time.
   */
  const stamp = (e) => {
    const present = now();
    const at = e?.timeStamp;
    const ms = (Number.isFinite(at) && at <= present ? at : present) - opened;
    return Math.min(Math.max(Math.round(ms * TIME_FIXED), 1), TIME_MAX);
  };
  const write = (words) => {
    if (ring.free() < EVENT_WORDS) {
      return false;
    }
    for (const word of words) {
      ring.push(word | 0);
    }
    onEvent();
    return true;
  };
  const flush = () => {
    for (const [key, words] of pending) {
      if (!write(words)) {
        return false;
      }
      pending.delete(key);
    }
    return true;
  };
  // A record goes after every one kept before it, or not at all.
  const push = (type, what, code, mods, action, x, y, at = stamp()) =>
    flush() && write([type, what, code, mods, action, x, y, at]);
  const keep = (key, words) => {
    // Timed here, so a record sent again still says when it happened.
    const [type, what, code, mods, action, x, y, at = stamp()] = words;
    const timed = [type, what, code, mods, action, x, y, at];
    if (!push(...timed)) {
      pending.set(key, timed);
    }
  };
  const point = (e) => {
    const box = canvas.getBoundingClientRect();
    const [w, h] = size();
    if (!(box.width > 0 && box.height > 0)) {
      return [0, 0];
    }
    const x = Math.floor(((e.clientX - box.left) * w) / box.width);
    const y = Math.floor(((e.clientY - box.top) * h) / box.height);
    return [Math.min(Math.max(x, 0), w - 1), Math.min(Math.max(y, 0), h - 1)];
  };
  // A key with Control, Alt or Command is the browser's, unless `isText`: a
  // text field has uses for some, and asks for those alone.
  const keyDown = (e, isText = false) => {
    if (!isText && (e.ctrlKey === true || e.altKey === true || e.metaKey === true)) {
      return;
    }
    const name = keyName(e.key);
    const words = keyWords(name);
    if (words === null) {
      return;
    }
    e.preventDefault?.();
    const id = e.code || name;
    const again = held.has(id) || pending.delete(`k:${id}`);
    const action = again || e.repeat === true ? ACTION_REPEAT : ACTION_PRESS;
    if (push(EVENT_KEY, words[0], words[1], modifiers(e), action, 0, 0, stamp(e)) || again) {
      held.set(id, words);
    }
  };
  const keyUp = (e) => {
    const id = e.code || keyName(e.key);
    const words = held.get(id);
    if (words === undefined) {
      return;
    }
    e.preventDefault?.();
    held.delete(id);
    keep(`k:${id}`, [EVENT_KEY, words[0], words[1], modifiers(e), ACTION_RELEASE, 0, 0, stamp(e)]);
  };
  // A free touch id is one no finger holds. An id whose release a full ring
  // refused can be given again: its press goes through push, which sends
  // every kept release first, so the release still comes before it.
  const freeTouch = () => {
    const taken = new Set(touchIds.values());
    for (let id = 0; id < TOUCHES; id++) {
      if (!taken.has(id)) {
        return id;
      }
    }
    return -1;
  };
  const releaseTouch = (pointerId, x, y, at) => {
    const id = touchIds.get(pointerId);
    if (id !== undefined) {
      touchIds.delete(pointerId);
      touchAt.delete(id);
      keep(`t:${id}`, [EVENT_TOUCH, id, 0, 0, ACTION_RELEASE, x, y, at]);
    }
  };
  const releaseButton = (index, mods, x, y, at) => {
    if (buttons.delete(index)) {
      keep(`m:${index}`, [EVENT_MOUSE, MOUSE_BUTTONS[index] ?? MOUSE_NONE, 0, mods, ACTION_RELEASE, x, y, at]);
    }
  };
  const pointerDown = (e) => {
    const [x, y] = point(e);
    if (e.pointerType === "touch") {
      e.preventDefault?.();
      if (touchIds.has(e.pointerId)) {
        return;
      }
      const id = freeTouch();
      // The id is the finger's only once its press is in the ring.
      if (id >= 0 && push(EVENT_TOUCH, id, 0, 0, ACTION_PRESS, x, y, stamp(e))) {
        touchIds.set(e.pointerId, id);
        touchAt.set(id, [x, y]);
      }
      return;
    }
    try {
      canvas.setPointerCapture?.(e.pointerId);
    } catch {
      // A pointer the browser no longer tracks; its release comes as a cancel.
    }
    // A button pressed again before its kept release went out stays held.
    if (pending.delete(`m:${e.button}`)) {
      buttons.set(e.button, [x, y]);
      return;
    }
    const button = MOUSE_BUTTONS[e.button] ?? MOUSE_NONE;
    if (push(EVENT_MOUSE, button, 0, modifiers(e), ACTION_PRESS, x, y, stamp(e))) {
      buttons.set(e.button, [x, y]);
    }
  };
  const pointerUp = (e) => {
    const [x, y] = point(e);
    if (e.pointerType === "touch") {
      releaseTouch(e.pointerId, x, y, stamp(e));
      return;
    }
    releaseButton(e.button, modifiers(e), x, y, stamp(e));
  };
  const pointerMove = (e) => {
    const [x, y] = point(e);
    if (e.pointerType === "touch") {
      const id = touchIds.get(e.pointerId);
      if (id !== undefined) {
        touchAt.set(id, [x, y]);
        push(EVENT_TOUCH, id, 0, 0, ACTION_MOVE, x, y, stamp(e));
      }
      return;
    }
    push(EVENT_MOUSE, MOUSE_NONE, 0, modifiers(e), ACTION_MOVE, x, y, stamp(e));
  };
  const pointerCancel = (e) => {
    if (e.pointerType === "touch") {
      pointerUp(e);
      return;
    }
    for (const [index, [x, y]] of [...buttons]) {
      releaseButton(index, 0, x, y, stamp(e));
    }
  };
  const wheel = (e) => {
    e.preventDefault?.();
    const [x, y] = point(e);
    const dx = Number(e.deltaX) || 0;
    const dy = Number(e.deltaY) || 0;
    // deltaMode 1 counts lines and 2 pages, which become pixels here so the
    // game reads one unit. A non-finite delta moves nothing; a huge one is
    // clamped, so the fixed-point word cannot overflow.
    const unit = e.deltaMode === 1 ? WHEEL_LINE_PX : e.deltaMode === 2 ? Number(size()[1]) || 0 : 1;
    const fixed = (d) =>
      Number.isFinite(d * unit)
        ? Math.round(Math.max(-WHEEL_MAX_PX, Math.min(WHEEL_MAX_PX, d * unit)) * WHEEL_FIXED)
        : 0;
    const px = fixed(dx);
    const py = fixed(dy);
    const at = stamp(e);
    if (px !== 0 || py !== 0) {
      push(EVENT_WHEEL, 0, 0, modifiers(e), 0, px, py, at);
    }
    if (dy !== 0) {
      push(EVENT_MOUSE, dy < 0 ? MOUSE_WHEEL_UP : MOUSE_WHEEL_DOWN, 0, modifiers(e), ACTION_PRESS, x, y, at);
    }
    if (dx !== 0) {
      push(EVENT_MOUSE, dx < 0 ? MOUSE_WHEEL_LEFT : MOUSE_WHEEL_RIGHT, 0, modifiers(e), ACTION_PRESS, x, y, at);
    }
  };
  const focus = (gained) => {
    if (!gained) {
      for (const [id, words] of [...held]) {
        held.delete(id);
        keep(`k:${id}`, [EVENT_KEY, words[0], words[1], 0, ACTION_RELEASE, 0, 0]);
      }
      pointerCancel({ pointerType: "mouse" });
      for (const [pointerId, id] of [...touchIds]) {
        const [x, y] = touchAt.get(id) ?? [0, 0];
        releaseTouch(pointerId, x, y);
      }
    }
    push(EVENT_FOCUS, gained ? 1 : 0, 0, 0, 0, 0, 0);
  };
  // Only the newest size is kept: a later resize replaces a kept one.
  const resize = (w, h) => {
    pending.delete("resize");
    keep("resize", [EVENT_RESIZE, 0, 0, 0, 0, w, h]);
  };
  /**
   * Reads `navigator.getGamepads()` and pushes what changed since the last
   * read. A change is taken into the pad's state only once its record is in
   * the ring, so one a full ring refused is read again at the next poll.
   */
  const pollPads = () => {
    const list = globalThis.navigator?.getGamepads?.() ?? [];
    for (let p = 0; p < PADS; p++) {
      const pad = list[p] ?? null;
      const was = pads[p] ?? null;
      const connected = pad !== null && pad.connected !== false;
      if (connected !== (was !== null)) {
        if (!push(EVENT_PAD_CONNECTED, p, 0, 0, connected ? ACTION_PRESS : ACTION_RELEASE, 0, 0)) {
          continue;
        }
        pads[p] = connected ? { buttons: [], axes: [] } : null;
      }
      if (!connected) {
        continue;
      }
      const state = pads[p];
      PAD_BUTTONS.forEach((button, index) => {
        const down = pad.buttons?.[index]?.pressed === true;
        if (button >= 0 && down !== (state.buttons[button] === true)) {
          if (push(EVENT_PAD, p, button, 0, down ? ACTION_PRESS : ACTION_RELEASE, 0, 0)) {
            state.buttons[button] = down;
          }
        }
      });
      const axes = [0, 1, 2, 3].map((a, i) => [a, pad.axes?.[i] ?? 0]);
      for (const [index, axis] of PAD_TRIGGERS) {
        axes.push([axis, pad.buttons?.[index]?.value ?? 0]);
      }
      for (const [axis, value] of axes) {
        const v = Math.round(Math.max(-1, Math.min(1, Number(value) || 0)) * AXIS_MAX);
        if (v !== (state.axes[axis] ?? 0) && push(EVENT_PAD_AXIS, p, axis, 0, 0, v, 0)) {
          state.axes[axis] = v;
        }
      }
    }
  };
  /**
   * Plays the rumbles the game asked for through each pad's
   * `vibrationActuator`, and clears every ask: a pad with no motors, or
   * none in the slot, drops it, as SDL does natively. `rumble()` gives
   * GFX_PAD_RUMBLE's words, four a pad: asked, low, high and milliseconds.
   */
  const playRumble = () => {
    const words = rumble();
    if (words === null || words.length < PADS * 4) {
      return;
    }
    const list = globalThis.navigator?.getGamepads?.() ?? [];
    for (let p = 0; p < PADS; p++) {
      const at = p * 4;
      if (words[at] === 0) {
        continue;
      }
      words[at] = 0;
      const actuator = list[p]?.vibrationActuator;
      if (typeof actuator?.playEffect === "function") {
        actuator
          .playEffect("dual-rumble", {
            duration: words[at + 3],
            strongMagnitude: words[at + 1] / RUMBLE_FULL,
            weakMagnitude: words[at + 2] / RUMBLE_FULL,
          })
          ?.catch?.(() => {});
      }
    }
  };
  const anyPad = () => pads.some((p) => p !== null && p !== undefined);
  return {
    stamp,
    push,
    keep,
    keyDown,
    keyUp,
    flush: () => {
      flush();
    },
    pointerDown,
    pointerUp,
    pointerMove,
    pointerCancel,
    wheel,
    focus,
    resize,
    pollPads,
    playRumble,
    anyPad,
  };
};

const compileFrom = async (href) => {
  const W = globalThis.WebAssembly;
  const response = globalThis.fetch(href);
  if (typeof W.compileStreaming === "function") {
    try {
      return await W.compileStreaming(response);
    } catch {
      // A server without application/wasm: compile the bytes instead.
    }
  }
  const r = await response;
  return W.compile(await r.arrayBuffer());
};

// ---- Wasm threads (docs/wp89-gfx.md §21). A module linked `--threads`
// imports its memory, shared, as env.memory, and runs nish:parallel's pieces
// on a pool of Web Workers, each an instance of the same module on that
// memory with its own stack and thread-local block. Shared memory needs a
// cross-origin isolated page; any other page gets an unshared copy of the
// module (the one flag in its import that says "shared" cleared) and no
// workers, and runs every piece on its one thread.

/**
 * Each worker's stack: the main thread's, scripts/build.sh's `-z stack-size`
 * (tests/gfx-demos pins the two equal), since a worker runs the same pieces.
 * It is a block of the shared heap with no guard page below it; the runtime
 * keeps a canary word at its low end and panics when a piece wrote over it.
 */
const WORKER_STACK = 65536;
/** runtime-parallel.c's NISH_PAR_MAX: the pool's slots. */
const WORKERS_MAX = 64;

/** A LEB128 unsigned number at `at`: [value, the offset after it]. */
const leb = (bytes, at) => {
  let value = 0;
  let scale = 1;
  for (;;) {
    if (at >= bytes.length) {
      throw new TypeError("nish/page/gfx: the module's import section is cut short");
    }
    const b = bytes[at++];
    value += (b & 0x7f) * scale;
    scale *= 128;
    if ((b & 0x80) === 0) {
      return [value, at];
    }
  }
};

/**
 * The env.memory import of the module `bytes`: its limits and the offset of
 * their flags byte, or null when it imports no memory.
 */
const memoryImport = (bytes) => {
  let at = 8;
  while (at < bytes.length) {
    const id = bytes[at];
    const [size, body] = leb(bytes, at + 1);
    if (id === 2) {
      let [count, p] = leb(bytes, body);
      for (; count > 0; count -= 1) {
        const names = [];
        for (const _ of [0, 1]) {
          const [n, q] = leb(bytes, p);
          names.push(new TextDecoder().decode(bytes.subarray(q, q + n)));
          p = q + n;
        }
        const kind = bytes[p++];
        if (kind === 0) {
          p = leb(bytes, p)[1];
        } else if (kind === 1 || kind === 2) {
          p += kind === 1 ? 1 : 0;
          const flags = bytes[p];
          const [initial, q] = leb(bytes, p + 1);
          const [maximum, r] = flags & 1 ? leb(bytes, q) : [undefined, q];
          if (kind === 2 && names[0] === "env" && names[1] === "memory") {
            return { flags: p, shared: (flags & 2) !== 0, initial, maximum };
          }
          p = r;
        } else if (kind === 3) {
          p += 2;
        } else {
          p = leb(bytes, p + 1)[1];
        }
      }
      return null;
    }
    at = body + size;
  }
  return null;
};

/** The worker's script: an instance of the module on the page's memory, running pieces until the page ends it. */
const WORKER_SOURCE = `
onmessage = async ({ data: { module, memory, index, block, stack } }) => {
  const host = () => {
    throw new Error("nish/page/gfx: a worker reached a page import");
  };
  const imports = {};
  for (const i of WebAssembly.Module.imports(module)) {
    imports[i.module] ??= {};
    imports[i.module][i.name] = i.kind === "memory" ? memory : host;
  }
  let e;
  try {
    e = (await WebAssembly.instantiate(module, imports)).exports;
  } catch (err) {
    postMessage({ up: false, why: String(err) });
    return;
  }
  const align = e.__tls_align.value;
  e.__stack_pointer.value = (block + stack) & ~15;
  e.__wasm_init_tls((block + stack + align - 1) & ~(align - 1));
  postMessage({ up: true });
  try {
    e.nish_worker_run(index, block);
  } catch {
    e.nish_worker_failed();
  }
};
`;

/** How many workers the page asked for: `options.workers`, else `?workers=N`, else null. */
const workersAsked = (options) => {
  const asked = options.workers ?? new URLSearchParams(globalThis.location?.search ?? "").get("workers");
  if (asked === null || asked === undefined || asked === "") {
    return null;
  }
  const n = Number(asked);
  return Number.isInteger(n) && n >= 0 ? Math.min(n, WORKERS_MAX) : null;
};

/**
 * The module to load and the imports to load it with: for a module that
 * imports no memory, `compiled` itself; for a `--threads` one, a shared memory
 * and the number of workers to start, or, on a page that is not cross-origin
 * isolated, an unshared copy and none.
 */
const threadsOf = async (compiled, href, options) => {
  const W = globalThis.WebAssembly;
  const wants = W.Module.imports(compiled).some((i) => i.module === "env" && i.name === "memory" && i.kind === "memory");
  if (!wants) {
    return { module: compiled, memory: null, workers: 0, reason: "single-threaded build" };
  }
  const bytes = new Uint8Array(await (await globalThis.fetch(href)).arrayBuffer());
  const limits = memoryImport(bytes);
  if (limits === null || limits.maximum === undefined) {
    throw new TypeError("nish/page/gfx: the module imports a memory with no maximum; was it linked by scripts/build.sh --threads?");
  }
  const { initial, maximum } = limits;
  const isolated = globalThis.crossOriginIsolated === true && typeof globalThis.Worker === "function";
  if (limits.shared && isolated) {
    const memory = new W.Memory({ initial, maximum, shared: true });
    const cores = Math.max(1, Number(globalThis.navigator?.hardwareConcurrency) || 1);
    const workers = workersAsked(options) ?? Math.min(cores - 1, WORKERS_MAX);
    return { module: compiled, memory, workers, reason: workers === 0 ? "no workers asked for" : "" };
  }
  // Atomics on unshared memory are valid; with no worker no thread waits.
  const copy = bytes.slice();
  copy[limits.flags] &= ~2;
  const memory = new W.Memory({ initial, maximum });
  return { module: await W.compile(copy), memory, workers: 0, reason: "not cross-origin isolated" };
};

/**
 * Starts `count` workers on `module` and `memory`, each with a block the
 * loaded module's `threads.block` gives; resolves once every one runs, with
 * the workers and the low end of each one's stack. Stops asking for more when
 * a block cannot be had.
 */
const startWorkers = async (module, memory, threads, count) => {
  const url = URL.createObjectURL(new Blob([WORKER_SOURCE], { type: "text/javascript" }));
  const workers = [];
  const stacks = [];
  try {
    const ups = [];
    for (let index = 0; index < count; index += 1) {
      const block = threads.block(WORKER_STACK + threads.tlsSize + threads.tlsAlign);
      if (block === 0) {
        break;
      }
      const worker = new Worker(url);
      workers.push(worker);
      stacks.push(block);
      ups.push(
        new Promise((resolve, reject) => {
          worker.onmessage = ({ data }) => (data.up ? resolve() : reject(new Error(`nish/page/gfx: a worker did not start: ${data.why}`)));
          worker.onerror = (e) => reject(new Error(`nish/page/gfx: a worker did not start: ${e.message ?? e}`));
        })
      );
      worker.postMessage({ module, memory, index, block, stack: WORKER_STACK });
    }
    await Promise.all(ups);
  } catch (e) {
    for (const worker of workers) {
      worker.terminate();
    }
    throw e;
  } finally {
    URL.revokeObjectURL(url);
  }
  return { workers, stacks };
};


/** A canvas side in device pixels: rounded, and kept to 1..16384. */
const deviceSide = (n) => Math.min(Math.max(Math.round(n), 1), SCALE_MAX_SIDE);

/**
 * The device pixels per CSS pixel a canvas is backed at: the page's, or 1
 * when it gives none, and no more than `cap` when that is above 0.
 */
const pixelRatio = (cap = 0) => {
  const r = globalThis.devicePixelRatio;
  const ratio = typeof r === "number" && r > 0 && Number.isFinite(r) ? r : 1;
  return cap > 0 && cap < ratio ? cap : ratio;
};

/**
 * Sizes `canvas` to its CSS box in device pixels and gives those sides.
 * The app's own `width` and `height` set the canvas first, as they did
 * before, so a canvas no stylesheet sizes keeps that box: a box that follows
 * the canvas's attributes is pinned to its CSS size, or each resize to
 * device pixels would grow it again. A canvas with no box keeps the app's
 * sides. A `cap` above 0 is the most device pixels a CSS pixel is backed at.
 */
export const canvasDeviceSize = (canvas, width, height, cap = 0) => {
  canvas.width = width;
  canvas.height = height;
  const box = canvas.getBoundingClientRect?.();
  if (!(box?.width > 0 && box?.height > 0)) {
    return [width, height];
  }
  canvas.width = width + 1;
  canvas.height = height + 1;
  const probe = canvas.getBoundingClientRect();
  if (canvas.style !== undefined && probe.width !== box.width) {
    canvas.style.width = `${box.width}px`;
  }
  if (canvas.style !== undefined && probe.height !== box.height) {
    canvas.style.height = `${box.height}px`;
  }
  const ratio = pixelRatio(cap);
  canvas.width = deviceSide(box.width * ratio);
  canvas.height = deviceSide(box.height * ratio);
  return [canvas.width, canvas.height];
};

/**
 * The device-pixel sides a ResizeObserver entry reports: its
 * devicePixelContentBoxSize where the browser gives one, else its CSS
 * content box times devicePixelRatio, rounded. [0, 0] for an empty box. A
 * `cap` the page's ratio is above sizes from the CSS box at `cap`, whatever
 * device-pixel box the entry carries.
 */
export const observedDeviceSize = (entry, canvas, cap = 0) => {
  const ratio = pixelRatio(cap);
  const capped = ratio !== pixelRatio();
  const device = entry?.devicePixelContentBoxSize?.[0];
  if (!capped && device?.inlineSize > 0 && device?.blockSize > 0) {
    return [deviceSide(device.inlineSize), deviceSide(device.blockSize)];
  }
  const box = entry?.contentRect ?? canvas.getBoundingClientRect();
  if (!(box?.width > 0 && box?.height > 0)) {
    return [0, 0];
  }
  return [deviceSide(box.width * ratio), deviceSide(box.height * ratio)];
};

/**
 * Writes the canvas's device-pixel sides into std/gfx/framebuffer.ts's
 * GFX_FRAMEBUFFER_WINDOW, whose layout entry is `field`; a game that keeps
 * no such storage is left as it is.
 */
export const writeWindowSize = (memory, field, width, height) => {
  if (!Number.isInteger(field?.at) || field.at < 0 || field.at % 4 !== 0 || !(field.length >= 2)) {
    return;
  }
  const words = new Int32Array(memory.buffer, field.at, 2);
  words[0] = width;
  words[1] = height;
};

// The `count` words of a module's Int32Array field, or null when the
// layout names none or one past the memory. Made again after a memory.grow
// detaches the old view.
const fieldWords = (memory, field, count) => {
  if (!Number.isInteger(field?.at) || field.at < 0 || field.at % 4 !== 0 || !(field.length >= count)) {
    return null;
  }
  let words = null;
  return () => {
    if (words === null || words.buffer !== memory.buffer) {
      words = field.at + count * 4 <= memory.buffer.byteLength ? new Int32Array(memory.buffer, field.at, count) : null;
    }
    return words;
  };
};

/**
 * Follows one resize of a game's canvas. The native loop remakes its scene
 * and targets at a new window size; here the canvas's backing store, its
 * context and the passes follow a new device-pixel size, and the module's
 * window bound, its input and its next frame follow every size seen. An
 * entry with no size does nothing.
 *
 * @param entry - the last ResizeObserver entry, or undefined
 * @param page - the canvas, `configure()` for its context, the passes or null, `windowSize(w, h)`, the input, `request()`, and `maxPixelRatio`, the cap on device pixels per CSS pixel or 0
 * @returns whether the canvas took a new size
 */
export const followResize = (entry, { canvas, configure, passes, windowSize, input, request, maxPixelRatio = 0 }) => {
  const [w, h] = observedDeviceSize(entry, canvas, maxPixelRatio);
  if (w === 0) {
    return false;
  }
  const remade = w !== canvas.width || h !== canvas.height;
  if (remade) {
    canvas.width = w;
    canvas.height = h;
    configure();
    passes?.resize(w, h);
  }
  windowSize(w, h);
  input.resize(w, h);
  request();
  return remade;
};

/** The most labelled values `info()` takes from a module's `pageInfo`. */
const GAME_INFO_LINES = 16;
/** The most characters of a label or a value `info()` keeps. */
const GAME_INFO_CHARS = 80;

/**
 * A module's `pageInfo` answer as labelled values: each line "label: value"
 * is one, cut at the first colon; a line with no colon or an empty label is
 * skipped, and anything past GAME_INFO_LINES lines or GAME_INFO_CHARS
 * characters is dropped.
 *
 * @param text - what the module's `pageInfo()` returned
 * @returns the `{ label, value }` pairs, in order
 */
export const gameInfo = (text) => {
  const out = [];
  for (const line of String(text ?? "").split("\n")) {
    const at = line.indexOf(":");
    const label = at > 0 ? line.slice(0, at).trim().slice(0, GAME_INFO_CHARS) : "";
    if (label !== "") {
      out.push({ label, value: line.slice(at + 1).trim().slice(0, GAME_INFO_CHARS) });
      if (out.length === GAME_INFO_LINES) {
        break;
      }
    }
  }
  return out;
};

/**
 * A WebGPU adapter's name from its `GPUAdapterInfo`: its description, or its
 * vendor and architecture, or null where the browser gives neither (many
 * withhold them).
 *
 * @param info - the adapter's `info`, or undefined
 * @returns the name, or null
 */
export const adapterNameOf = (info) => {
  const description = typeof info?.description === "string" ? info.description.trim() : "";
  if (description !== "") {
    return description;
  }
  const named = [info?.vendor, info?.architecture].filter((v) => typeof v === "string" && v.trim() !== "");
  return named.length > 0 ? named.join(" ") : null;
};

/**
 * Asks `gpu` for an adapter, then the adapter for a device: the device and
 * its adapter, or the first step that answered nothing, as a reason. With no
 * `gpu` on a page that is not `secure`, the reason is "insecure" rather than
 * "no-webgpu": the browser hid WebGPU from the page, and no setting or other
 * browser would change that. Both
 * startGfx and gfxSupport ask through here, so a page's check and its start
 * cannot disagree about what counts as support. A request that throws counts
 * as one that answered nothing. `powerPreference` is WebGPU's: of two GPUs, a
 * game wants the fast one unless its page says otherwise.
 */
const requestGpu = async (gpu, secure, powerPreference = "high-performance") => {
  if (typeof gpu?.requestAdapter !== "function") {
    return { adapter: null, device: null, reason: secure ? "no-webgpu" : "insecure" };
  }
  const adapter = await Promise.resolve()
    .then(() => gpu.requestAdapter({ powerPreference }))
    .catch(() => null);
  if (adapter == null) {
    return { adapter: null, device: null, reason: "no-adapter" };
  }
  const device = await Promise.resolve()
    .then(() => adapter.requestDevice())
    .catch(() => null);
  return device == null ? { adapter, device: null, reason: "no-device" } : { adapter, device, reason: "" };
};

/** `gfxUnsupportedAdvice`'s sentence, or "" when its file does not load: the reason still reaches the page. */
const adviceFor = (reason, userAgent) =>
  import("./page-gfx-advice.mjs").then(
    (file) => file.gfxUnsupportedAdvice(reason, userAgent),
    (e) => {
      console.error(`nish/page/gfx: page-gfx-advice.mjs did not load: ${e?.message ?? e}`);
      return "";
    },
  );

/** What plays a game's sounds, for a module that links neither nish/gfx/audio nor nish/gfx/stream: nothing. */
const NO_AUDIO = { unlock: () => {}, play: () => {}, after: () => {}, close: () => {} };

/**
 * What plays `game`'s sounds: page-gfx-audio.mjs's voices, page-gfx-stream.mjs's
 * blocks, or both into one output. NO_AUDIO for one that links neither module.
 */
const audioFor = async (game, Context) => {
  const streams = game.layout?.GFX_STREAM !== undefined;
  if (game.layout?.GFX_AUDIO === undefined && !streams) {
    return NO_AUDIO;
  }
  const [file, live] = await Promise.all([
    import("./page-gfx-audio.mjs").catch(notLoaded("audio", "plays sounds")),
    streams ? import("./page-gfx-stream.mjs").catch(notLoaded("stream", "plays sounds")) : undefined,
  ]);
  const storage = () => game.views().storage;
  const output = file.createGfxAudioOutput({ Context, rate: live?.STREAM_RATE });
  const voices = file.createGfxAudio({ storage, output });
  const stream = live?.createGfxStream({ storage, output });
  return {
    unlock: output.unlock,
    play: () => {
      voices.play();
      stream?.play();
    },
    after: () => stream?.play(),
    close: () => {
      stream?.close();
      voices.close();
    },
  };
};

/** The error of page-gfx-`name`.mjs's failed import, naming the game that needs it: one that `does`. */
const notLoaded = (name, does) => (cause) => {
  throw loadError(`nish/page/gfx: page-gfx-${name}.mjs did not load, which a game that ${does} needs`, cause);
};

/** What feeds a mouse look, for a module that links no nish/gfx/input: nothing. */
const NO_LOOK = { listen: () => {}, gesture: () => {}, move: () => false, poll: () => {}, after: () => {}, close: () => {} };

/** Makes page-gfx-input.mjs's half for `game`, or gives NO_LOOK for one that links no nish/gfx/input. */
const lookFor = async (game) => {
  if (game.layout?.GFX_POINTER_LOCK === undefined) {
    return () => NO_LOOK;
  }
  const file = await import("./page-gfx-input.mjs").catch(notLoaded("input", "reads input"));
  return file.createGfxLook;
};

/** page-gfx-screen.mjs's half for `game`, or undefined for one that sets neither keepAwake nor fullscreen and reads no input. */
const screenFor = async (game, { keepAwake, fullscreen }) => {
  if (!keepAwake && !fullscreen && game.layout?.GFX_SAFE_EDGES === undefined) {
    return;
  }
  const file = await import("./page-gfx-screen.mjs").catch(notLoaded("screen", "reads input or sets keepAwake or fullscreen"));
  return file.createGfxScreen;
};

/** page-gfx-text.mjs's half for `game`, or undefined for one that links no nish/gfx/text. */
const textFor = async (game) => {
  if (game.layout?.GFX_TEXT_RING === undefined) {
    return;
  }
  const file = await import("./page-gfx-text.mjs").catch(notLoaded("text", "takes text"));
  return file.createGfxText;
};

/**
 * page-gfx-ui.mjs's half for `game`, or undefined for one whose frames it does
 * not draw: a game with no nish/ui/app, one with hooks, or one at a part of the
 * canvas's size. nish/ui/app's CPU painter draws those.
 */
const uiFor = async (game, settings, hooks) => {
  if (game.layout?.UI_GPU === undefined || hooks || settings.divisor > 1) {
    return;
  }
  const file = await import("./page-gfx-ui.mjs").catch(notLoaded("ui", "draws a UI"));
  return file.createGfxUi;
};

/**
 * Whether this page can run a nish/gfx game, asked before any module is
 * fetched: it requests an adapter and a device as startGfx does, then
 * destroys the device. A page calls it once at load to say why before the
 * viewer clicks, rather than after a module has downloaded for nothing.
 *
 * @param options - `gpu` for `navigator.gpu`, `userAgent` for `navigator.userAgent`, `secure` for `isSecureContext`, `powerPreference` as startGfx takes it
 * @returns `ok`, the `reason` when not ("insecure", "no-webgpu", "no-adapter" or "no-device"), the adapter's name when it is, and the viewer's `advice`
 */
export const gfxSupport = async (options = {}) => {
  const gpu = options.gpu ?? globalThis.navigator?.gpu ?? null;
  const userAgent = options.userAgent ?? globalThis.navigator?.userAgent ?? "";
  const { adapter, device, reason } = await requestGpu(
    gpu,
    options.secure ?? globalThis.isSecureContext !== false,
    options.powerPreference,
  );
  if (reason !== "") {
    return { ok: false, reason, adapter: null, advice: await adviceFor(reason, userAgent) };
  }
  device.destroy?.();
  return { ok: true, reason: "", adapter: adapterNameOf(adapter.info), advice: "" };
};

/**
 * Loads the nish/gfx game at `wasmUrl`, runs its `start`, and runs its loop
 * on `canvas`. The GPU is asked for as the module loads, and a load that fails
 * destroys the device it answers with.
 *
 * The module is instantiated by its generated loader: `options.loader`, the
 * module at `options.loaderUrl`, or the `.mjs` beside the `.wasm`. It must
 * export `start`, which calls `runApp`, and `draw`; `step` and `update` are
 * called when it exports them. The app's `width` by `height` sets the
 * canvas's CSS box where no stylesheet does; the canvas then draws at that
 * box's device pixels, and follows each resize of it, scene and targets
 * included, with the module's resize event in device pixels. WebGPU is `options.gpu` or `navigator.gpu`; with none,
 * or no adapter, the promise rejects with an error whose `code` is
 * "no-adapter". A throw from the module (a panic) stops the loop and reaches
 * `options.onError`.
 *
 * A module linked `--threads` runs nish:parallel's pieces on Web Workers the
 * page starts, one fewer than `navigator.hardwareConcurrency` unless
 * `options.workers` or the page's `?workers=N` says otherwise, on a shared
 * memory; a page that is not cross-origin isolated runs them on its one
 * thread. The game's `threads` says which.
 *
 * @param canvas - the canvas to draw on
 * @param wasmUrl - the module's URL, read against the page's base URL
 * @param options - the loader, its imports, the GPU and which of two, the workers, the error callback
 * @returns the running game
 */
export const startGfx = async (canvas, wasmUrl, options = {}) => {
  const gpu = options.gpu ?? globalThis.navigator?.gpu ?? null;
  // Asked for while the module downloads, and never rejects.
  const asked = requestGpu(gpu, globalThis.isSecureContext !== false, options.powerPreference);
  try {
    return await startAsked(canvas, wasmUrl, options, gpu, asked);
  } catch (e) {
    // No game holds the device, which may not have arrived yet. The page hears
    // of the error now, not when it does.
    asked.then(({ device }) => device?.destroy());
    throw e;
  }
};

/** startGfx's work, on the adapter and device already `asked` of `gpu`, which startGfx destroys if this rejects. */
const startAsked = async (canvas, wasmUrl, options, gpu, asked) => {
  const base = globalThis.document?.baseURI ?? globalThis.location?.href;
  const url = new URL(String(wasmUrl), base);
  const loaderHref =
    options.loaderUrl === undefined
      ? url.href.replace(/\.wasm(?=$|[?#])/, ".mjs")
      : new URL(String(options.loaderUrl), base).href;
  const [loader, compiled] = await Promise.all([options.loader ?? import(loaderHref), compileFrom(url.href)]);
  if (typeof loader?.load !== "function") {
    throw new TypeError("nish/page/gfx: the loader has no load(source) export; pass the module's generated .mjs as options.loader");
  }
  const threading = await threadsOf(compiled, url.href, options);
  const shared =
    threading.memory === null
      ? options.imports
      : { ...options.imports, env: { ...options.imports?.env, memory: threading.memory } };
  // std/gfx/framebuffer.ts's host import: gfxPresentPixels lends its array
  // to the renderer, which answers 0 until it exists. std/gfx/image.ts's two
  // and std/gfx/mesh.ts's three go to the files createGfxPasses loads, and
  // answer 0 without them.
  const lending = { present: () => 0, images: null, meshes: null };
  const imports = {
    ...shared,
    "nish/page/gfx": {
      nishPageGfxPresent: (ptr, at, n, width, height) => lending.present(ptr, at, n, width, height),
      nishPageGfxImageNew: (image, width, height, layers, format, flags) =>
        lending.images?.make(image, width, height, layers, format, flags) ?? 0,
      nishPageGfxImageWrite: (ptr, at, n, image, layer, x, y, width, height) =>
        lending.images?.write(ptr, at, n, image, layer, x, y, width, height) ?? 0,
      nishPageGfxMeshNew: (floats, count, flags) => lending.meshes?.make(floats, count, flags) ?? 0,
      nishPageGfxMeshVertices: (mesh, to, ptr, at, n) => lending.meshes?.vertices(mesh, to, ptr, at, n) ?? 0,
      nishPageGfxMeshIndices: (mesh, to, ptr, at, n) => lending.meshes?.indices(mesh, to, ptr, at, n) ?? 0,
    },
  };
  const game = await loader.load(threading.module, imports);
  for (const name of ["start", "draw"]) {
    if (typeof game[name] !== "function") {
      throw new TypeError(`nish/page/gfx: the module has no export \`${name}\`; a nish/gfx game exports start and draw`);
    }
  }
  for (const name of STORAGE) {
    if (game.layout?.[name] === undefined) {
      throw new TypeError(`nish/page/gfx: the module keeps no \`${name}\`; does it import nish/gfx?`);
    }
  }
  // What the game's imports need of the page (a WebSocket for
  // nish/host/socket), made here, where a refused layout leaves no worker or
  // device to release.
  const parts = await loadParts(game, options);
  // The workers run before start(): a game may run its first pieces there.
  const { workers, stacks } =
    threading.workers > 0 && game.threads !== undefined
      ? await startWorkers(threading.module, threading.memory, game.threads, threading.workers).catch((e) => {
          parts.close();
          throw e;
        })
      : { workers: [], stacks: [] };
  const threads = {
    count: 1 + workers.length,
    reason: workers.length > 0 ? "" : threading.reason || "no memory for a worker's stack",
    stacks,
  };
  const ending = () => {
    parts.close();
    for (const worker of workers) {
      worker.terminate();
    }
  };
  // The app's clock reads 0 here, for its steps and its input alike.
  const opened = pageNow();
  try {
    game.start();
  } catch (e) {
    ending();
    throw e;
  }
  // A game that imports nish/gfx/pass and exports a `scene` or `post` hook
  // draws its own passes.
  const hooks =
    PASS_STORAGE.every((name) => game.layout?.[name] !== undefined) &&
    (typeof game.scene === "function" || typeof game.post === "function");
  const settings = readSettings(game.views().storage.GFX_APP);
  if (!settings.started) {
    ending();
    throw new TypeError("nish/page/gfx: `start` returned without calling runApp");
  }
  const { adapter, device, reason } = await asked;
  const adapterName = adapterNameOf(adapter?.info);
  if (device === null) {
    ending();
    // One code for every reason, which callers already test for; `reason` and
    // `advice` say which and what the viewer can do, as gfxSupport does.
    const e = new Error("nish/page/gfx: no WebGPU adapter answers");
    e.code = "no-adapter";
    e.reason = reason;
    e.advice = await adviceFor(reason, globalThis.navigator?.userAgent ?? "");
    throw e;
  }
  let audio;
  let createLook;
  let createScreen;
  let createText;
  let createUi;
  let renderer;
  let context;
  let format;
  let passes = null;
  // Declared before the passes, whose first loads may end before there is one.
  let loop = null;
  // An sRGB view of the canvas's texture has to be named before one is made.
  const configure = () =>
    context.configure({
      device,
      format,
      alphaMode: "opaque",
      ...(settings.windowSrgb && { viewFormats: [`${format}-srgb`] }),
    });
  // The page's cap on the backing store's pixel ratio, else the app's.
  const maxPixelRatio =
    options.maxPixelRatio > 0 ? options.maxPixelRatio : settings.maxPixelRatio;
  // canvasDeviceSize may pin the canvas's CSS size; stop() puts it back.
  const pinned = [canvas.style?.width, canvas.style?.height];
  try {
    [audio, createLook, createScreen, createText, createUi] = await Promise.all([
      audioFor(game, options.AudioContext),
      lookFor(game),
      screenFor(game, settings),
      textFor(game),
      uiFor(game, settings, hooks),
    ]);
    const [width, height] = canvasDeviceSize(canvas, settings.width, settings.height, maxPixelRatio);
    context = canvas.getContext("webgpu");
    format = gpu.getPreferredCanvasFormat?.() ?? "bgra8unorm";
    configure();
    passes = hooks
      ? await createGfxPasses({
          device,
          game,
          width,
          height,
          canvasFormat: format,
          window: { samples: settings.windowSamples, depth: settings.windowDepth, srgb: settings.windowSrgb },
          lending,
          wake: () => loop?.request(),
        })
      : null;
    renderer = createGfxRenderer({
      device,
      context,
      format,
      memory: game.memory,
      layout: game.layout,
      framesInFlight: settings.framesInFlight,
      passes,
      divisor: settings.divisor,
      ui: createUi?.({ device, format, storage: game.views().storage }),
    });
  } catch (e) {
    // The pictures of `setup` may be on their way already.
    passes?.destroy();
    ending();
    throw e;
  }
  lending.present = renderer.lend;
  // A game that made its SpriteBatch in `start` has the file on its way now,
  // not after its first frame.
  renderer.ready(game.views().storage);

  // Set once the listeners are on; stop() may run before then.
  let observer = null;
  // std/gfx/framebuffer.ts's GFX_FRAMEBUFFER_WINDOW: gfxPresentPixels
  // refuses a buffer past the canvas's device pixels.
  const windowSize = (w, h) => writeWindowSize(game.memory, game.layout?.GFX_FRAMEBUFFER_WINDOW, w, h);
  windowSize(canvas.width, canvas.height);
  const input = createGfxInput({
    ring: game.layout.GFX_INPUT === undefined ? NO_RING : ringOver(game.memory, game.layout.GFX_INPUT),
    canvas,
    size: () => [canvas.width, canvas.height],
    rumble: fieldWords(game.memory, game.layout?.GFX_PAD_RUMBLE, PADS * 4) ?? (() => null),
    onEvent: () => loop?.request(),
    opened,
  });
  const look = createLook({
    canvas,
    lock: fieldWords(game.memory, game.layout?.GFX_POINTER_LOCK, 1) ?? (() => null),
    orientation: options.orientation === true,
    stamp: input.stamp,
    push: input.push,
    keep: input.keep,
    modifiers,
    onEvent: () => loop?.request(),
  });
  const screen = createScreen?.({
    canvas,
    ...settings,
    edges: fieldWords(game.memory, game.layout?.GFX_SAFE_EDGES, 4) ?? (() => null),
    onEvent: () => loop?.request(),
  });
  const text = createText?.({
    canvas,
    storage: () => game.views().storage,
    ring: byteRingOver(game.memory, game.layout.GFX_TEXT_RING),
    input,
    unlock: () => audio.unlock(),
  });
  // A pad press is a gesture too: the first one seen at a poll unlocks audio.
  const padPressed = () =>
    Array.from(globalThis.navigator?.getGamepads?.() ?? []).some((pad) => pad?.buttons?.some?.((b) => b?.pressed));
  const listeners = [];
  const on = (target, type, f, opts) => {
    if (typeof target?.addEventListener === "function") {
      target.addEventListener(type, f, opts);
      listeners.push([target, type, f, opts]);
    }
  };
  let stopped = false;
  const stop = () => {
    if (stopped) {
      return;
    }
    stopped = true;
    loop?.stop();
    for (const [target, type, f, opts] of listeners) {
      target.removeEventListener(type, f, opts);
    }
    listeners.length = 0;
    look.close();
    screen?.close();
    text?.close();
    audio.close();
    ending();
    observer?.disconnect?.();
    if (canvas.style !== undefined) {
      [canvas.style.width, canvas.style.height] = pinned;
    }
    renderer.destroy();
    device.destroy();
  };
  // The error is reported even when stop() throws.
  const fail = (e) => {
    try {
      stop();
    } finally {
      if (typeof options.onError === "function") {
        options.onError(e);
      } else {
        console.error(e);
      }
    }
  };
  loop = createGfxLoop({
    game,
    render: renderer.render,
    ready: renderer.ready,
    hooks,
    parts,
    poll: () => {
      // First, so that a frame that finds a picture ready draws it.
      passes?.pictures?.step();
      input.flush();
      text?.poll();
      look.poll();
      input.pollPads();
      input.playRumble();
      if (input.anyPad() && padPressed()) {
        audio.unlock();
      }
      audio.play();
    },
    // What the frame pushed is scheduled now, not a frame later.
    sound: audio.after,
    after:
      text === undefined
        ? look.after
        : () => {
            look.after();
            text.after();
          },
    // Now, since under GFX_RUN_WAIT_EVENTS no later frame may come. It is
    // `take` itself: an arrow over it cost every game 64 bytes a frame.
    load: passes?.pictures?.take,
    keepPolling: input.anyPad,
    onError: fail,
    // A frame's time runs to the GPU finishing its work, the cost the
    // scale answers; options.frameMs holds it fixed, for a check.
    workDone: () => device.queue.onSubmittedWorkDone(),
    frameMs: options.frameMs ?? 0,
    size: () => [canvas.width, canvas.height],
    opened,
  });
  // The loop waits on any workDone that does not settle. Whether a browser
  // settles a lost device's onSubmittedWorkDone is unverified, so a loss
  // stops the game and reaches onError. stop()'s own destroy() resolves
  // `lost` too, which finds the game stopped. A throw from onError itself
  // goes to the console.
  Promise.resolve(device.lost)
    .then((info) => {
      if (!stopped && info !== undefined) {
        fail(new Error(`nish/page/gfx: the WebGPU device was lost: ${info?.message ?? info?.reason ?? ""}`));
      }
    })
    .catch((e) => console.error(e));
  on(canvas, "keydown", (e) => {
    audio.unlock();
    input.keyDown(e);
  });
  on(canvas, "keyup", input.keyUp);
  on(canvas, "pointerdown", (e) => {
    audio.unlock();
    if (text?.hold() !== true) {
      canvas.focus?.({ preventScroll: true });
    }
    // Before the fullscreen request, which uses the gesture up.
    look.gesture(e);
    input.pointerDown(e);
  });
  // A touch's end activates a phone's page where its pointerdown does not.
  on(canvas, "pointerup", (e) => {
    look.gesture(e);
    audio.unlock();
    input.pointerUp(e);
  });
  on(canvas, "pointermove", (e) => look.move(e) || input.pointerMove(e));
  on(canvas, "pointercancel", input.pointerCancel);
  on(canvas, "wheel", input.wheel, { passive: false });
  on(canvas, "contextmenu", (e) => e.preventDefault?.());
  // The focus is still the window's while a text field's box has it.
  on(canvas, "blur", (e) => text?.isNear(e) || input.focus(false));
  on(canvas, "focus", (e) => {
    const isNear = text?.isNear(e);
    text?.hold();
    if (isNear !== true) {
      input.focus(true);
    }
  });
  look.listen(on);
  text?.listen(on);
  // Last, for that fullscreen request.
  screen?.listen(on);
  // A pad connected while the loop waits starts the polling that hears it.
  on(globalThis, "gamepadconnected", () => loop.request());
  const Observer = globalThis.ResizeObserver;
  observer =
    typeof Observer === "function"
      ? new Observer((entries) => {
          // A throw here stops the game, as one from a frame does, rather
          // than leave the canvas and the passes at two sizes.
          try {
            followResize(entries?.[entries.length - 1], {
              canvas,
              configure,
              passes,
              windowSize,
              input,
              request: () => loop?.request(),
              maxPixelRatio,
            });
            screen?.measure();
          } catch (e) {
            fail(e);
          }
        })
      : null;
  try {
    observer?.observe?.(canvas, { box: "device-pixel-content-box" });
  } catch {
    // A browser without device-pixel-content-box observes the CSS box.
    observer?.observe?.(canvas);
  }
  if (canvas.tabIndex < 0) {
    canvas.tabIndex = 0;
  }
  canvas.focus?.({ preventScroll: true });
  return {
    module: game,
    device,
    settings,
    threads,
    get stats() {
      return loop.stats;
    },
    get running() {
      return loop.running;
    },
    /** The dynamic-resolution controller, or null when the game draws at 1. */
    get controller() {
      return loop.controller;
    },
    /** Asks for a frame, as `requestRedraw()` does from inside the module. */
    request: () => loop.request(),
    /**
     * A snapshot of how the game runs, for a page's stats display. It reads
     * what the loop already keeps and changes nothing: the frames keep their
     * record whether or not anything asks, and the snapshot is built only
     * when this is called, so a page that asks twice a second while its
     * display shows, and not at all while it is hidden, costs the frames
     * nothing. A module that exports `pageInfo(): string` is asked for it
     * here, never by the loop: each "label: value" line of its answer is one
     * entry of `game` (see `gameInfo`).
     *
     * @returns `fps` and `worstMs` (as the loop's `timing()` gives them);
     *   `steps`, the fixed steps the last frame ran, and `stepsPerSecond`,
     *   the app's rate; `width` and `height`, the canvas's backing in device
     *   pixels; `cssWidth` and `cssHeight`, its box in CSS pixels; `ratio`,
     *   the devicePixelRatio; `divisor`, the app's render divisor; `scale`,
     *   the dynamic-resolution scale, or null when the app has none;
     *   `framesInFlight`, the most frames on the GPU at once, and `inFlight`,
     *   those there now; `adapter`, the WebGPU adapter's name, or null where
     *   the browser gives none; `threads`, the wasm threads the game runs
     *   on; and `game`, the module's labelled values
     */
    info() {
      const { fps, worstMs, steps } = loop.timing();
      const box = canvas.getBoundingClientRect?.() ?? { width: 0, height: 0 };
      return {
        fps,
        worstMs,
        steps,
        stepsPerSecond: settings.stepsPerSecond,
        width: canvas.width,
        height: canvas.height,
        cssWidth: box.width,
        cssHeight: box.height,
        ratio: globalThis.devicePixelRatio > 0 ? globalThis.devicePixelRatio : 1,
        divisor: settings.divisor,
        scale: loop.controller === null ? null : loop.controller.scale,
        framesInFlight: settings.framesInFlight,
        inFlight: loop.inFlight,
        adapter: adapterName,
        threads: threads.count,
        game: typeof game.pageInfo === "function" ? gameInfo(game.pageInfo()) : [],
      };
    },
    stop,
  };
};
