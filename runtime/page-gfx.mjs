// nish/page/gfx: runs a game built over `nish/gfx` on a canvas with one call.
// The module's `start` export calls `runApp` (its native `main` calls `start`:
// a wasm32 module's loader does not export `main`), which in a wasm32 build only stores the
// app's settings in GFX_APP (std/gfx.wasm32.ts); this page then runs the loop
// natively `runApp` runs: the exports `step`, `update` and `draw` by name on
// the clock of std/gfx/clock.ts, mirrored here, and what `draw` left in
// GFX_INSTANCES, GFX_RUNS, GFX_FRAME, GFX_TEXELS, GFX_TEXTURES and
// GFX_FRAMEBUFFER drawn with the page's WebGPU and the shader std/gfx.ts
// draws with. Key, pointer, touch and gamepad input goes into the GFX_INPUT
// ring as std/gfx/input.ts's records. Plain ECMAScript importing only its
// sibling page.mjs.
//
// Every browser object (`requestAnimationFrame`, `navigator`, `fetch`,
// `WebAssembly`, `ResizeObserver`, `addEventListener`) is read from
// `globalThis` when it is used, never when the module loads, so tests/gfx
// drives the loop under Node with a fake clock and a fake frame callback.

import { ringOver } from "./page.mjs";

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

// The storage nish/gfx declares, which the module's `layout` must name:
// nish/gfx imports nish/gfx/sprite, which imports nish/gfx/texture.
// GFX_FRAMEBUFFER and GFX_INPUT are kept only by a game that imports
// nish/gfx/framebuffer or nish/gfx/input; without them the page presents no
// raster and drops input.
const STORAGE = ["GFX_APP", "GFX_INSTANCES", "GFX_RUNS", "GFX_FRAME", "GFX_TEXELS", "GFX_TEXTURES"];

// The input ring of a game that reads no input: every event is dropped.
const NO_RING = { free: () => 0, push: () => {} };

// The sizes std/gfx.ts draws with.
const ATLAS_SIDE = 1024;
const FRAME_WIDTH = 960;
const FRAME_HEIGHT = 540;
const FRAMEBUFFER_ENTRY = 256;
const TABLE_WORDS = 1032;
const MAX_SPRITES = 16384;
// One sprite's instance record: 16 floats. Each part of the instance ring
// holds a record a sprite, then the framebuffer's.
const INSTANCE_BYTES = 64;
const PART_BYTES = (MAX_SPRITES + 1) * INSTANCE_BYTES;
// GFX_FRAME's camera slots: x, y, zoom, rotation, view width, view height.
const FRAME_CAMERA = 8;
const MAX_TEXTURES = 256;

// nish/term's and std/gfx/input.ts's record constants.
const EVENT_KEY = 1;
const EVENT_MOUSE = 2;
const EVENT_FOCUS = 4;
const EVENT_RESIZE = 5;
const EVENT_TOUCH = 16;
const EVENT_PAD = 17;
const EVENT_PAD_AXIS = 18;
const EVENT_PAD_CONNECTED = 19;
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
const EVENT_WORDS = 7;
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
    width: Math.max(1, Math.min(16384, Math.floor(n(APP_WIDTH, 960)))),
    height: Math.max(1, Math.min(16384, Math.floor(n(APP_HEIGHT, 540)))),
  };
};

/**
 * The page's frame loop over a loaded module, with no GPU and no DOM of its
 * own: `render(storage, part)` draws a frame, and `poll()` runs at the top of
 * every frame callback, before the frame is due or not. Under
 * `GFX_RUN_CONTINUOUS` a frame runs every callback; under
 * `GFX_RUN_WAIT_EVENTS` no callback is scheduled until `request()` (an event,
 * a resize) or a `requestRedraw()` the module made asks, any number of asks
 * before the frame are one frame, and the first frame after a wait starts the
 * clock afresh. `keepPolling()` true keeps callbacks coming while idle, which
 * draw nothing and count as `waits`.
 */
export const createGfxLoop = ({
  game,
  render = () => {},
  poll = () => {},
  keepPolling = () => false,
  requestFrame = (f) => globalThis.requestAnimationFrame(f),
  cancelFrame = (h) => globalThis.cancelAnimationFrame(h),
  onError = (e) => {
    throw e;
  },
}) => {
  const storage = () => game.views().storage;
  const settings = readSettings(storage().GFX_APP);
  const sched = new FrameScheduler(settings.stepsPerSecond, settings.maxStepsPerFrame, settings.mode);
  const hasStep = typeof game.step === "function";
  const hasUpdate = typeof game.update === "function";
  let handle = null;
  let running = true;
  const stats = { frames: 0, steps: 0, waits: 0, callbacks: 0 };

  const takeRedraw = () => {
    const app = storage().GFX_APP;
    const asked = app[APP_REDRAW] !== 0;
    app[APP_REDRAW] = 0;
    return asked;
  };
  const schedule = () => {
    if (running && handle === null) {
      handle = requestFrame(frame);
    }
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
      if (sched.due()) {
        const lastMs = sched.clock.last;
        const started = sched.clock.started;
        const steps = sched.begin(nowMs);
        storage().GFX_APP[APP_FRAME_TIME] = started ? nowMs - lastMs : 0;
        for (let i = 0; i < steps; i++) {
          if (hasStep) {
            game.step();
          }
          stats.steps++;
        }
        if (hasUpdate) {
          game.update(sched.clock.frameMs / 1000);
        }
        // gfxBeginFrame: no sprites, no framebuffer, the clear colour kept.
        let s = storage();
        s.GFX_RUNS[0] = 0;
        s.GFX_FRAME[4] = 0;
        s.GFX_FRAME[5] = 0;
        game.draw(sched.clock.alpha);
        // views() after the call: a memory that grew has a new buffer.
        s = storage();
        render(s, stats.frames % settings.framesInFlight);
        stats.frames++;
        if (takeRedraw()) {
          sched.request();
        }
      } else {
        stats.waits++;
      }
    } catch (e) {
      running = false;
      onError(e);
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

// The shader std/gfx.ts draws with, but for the framebuffer texture's
// layout: here it is bgra8unorm written straight from GFX_FRAMEBUFFER's
// 0xRRGGBB words, whose fourth byte is 0, so its alpha is taken as 1.
const WGSL = `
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
    t = vec4<f32>(textureLoad(frame, vec2<u32>(at % 960u, at / 960u), 0).rgb, 1.0);
  } else {
    t = textureLoad(atlas, vec2<u32>(at % 1024u, at / 1024u), 0);
  }
  return t * i.color;
}
`;

/** A framebuffer side GFX_FRAME names, held to 0 to `max`. */
const side = (v, max) => (!(v >= 1) ? 0 : v > max ? max : Math.floor(v));

/**
 * The instance records the frame's runs reach, and the runs worth a draw:
 * each `[texture, first, count]` with its texture and range in bounds.
 */
export const frameRuns = (runs) => {
  const out = [];
  let instances = 0;
  const count = runs[0];
  for (let k = 0; k < count && k < MAX_SPRITES; k++) {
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

/**
 * The WebGPU side of the page: the buffers, textures and pipeline std/gfx.ts
 * opens natively, made on `device`, drawing into `context`'s current texture.
 * Its `render(storage, part)` is `createGfxLoop`'s.
 */
export const createGfxRenderer = ({ device, context, format, memory, layout, framesInFlight }) => {
  const usage = globalThis.GPUBufferUsage ?? { VERTEX: 0x20, UNIFORM: 0x40, COPY_DST: 0x8 };
  const tex = globalThis.GPUTextureUsage ?? { TEXTURE_BINDING: 0x4, COPY_DST: 0x2 };
  const parts = Math.max(1, Math.min(GFX_MAX_FRAMES_IN_FLIGHT, framesInFlight));
  const instances = device.createBuffer({ size: PART_BYTES * parts, usage: usage.VERTEX | usage.COPY_DST });
  const table = device.createBuffer({ size: TABLE_WORDS * 4, usage: usage.UNIFORM | usage.COPY_DST });
  const cameraBuffer = device.createBuffer({ size: 32, usage: usage.UNIFORM | usage.COPY_DST });
  // Each part's last record is the framebuffer's: texture 256, written once.
  const framebufferRecord = new Float32Array(16);
  framebufferRecord[3] = FRAMEBUFFER_ENTRY;
  for (let part = 0; part < parts; part++) {
    device.queue.writeBuffer(instances, part * PART_BYTES + MAX_SPRITES * INSTANCE_BYTES, framebufferRecord);
  }
  const atlas = device.createTexture({
    size: [ATLAS_SIDE, ATLAS_SIDE],
    format: "rgba8unorm",
    usage: tex.TEXTURE_BINDING | tex.COPY_DST,
  });
  const frame = device.createTexture({
    size: [FRAME_WIDTH, FRAME_HEIGHT],
    format: "bgra8unorm",
    usage: tex.TEXTURE_BINDING | tex.COPY_DST,
  });
  const module = device.createShaderModule({ code: WGSL });
  const pipeline = device.createRenderPipeline({
    layout: "auto",
    vertex: {
      module,
      entryPoint: "vs",
      buffers: [
        {
          arrayStride: INSTANCE_BYTES,
          stepMode: "instance",
          attributes: [
            { shaderLocation: 0, offset: 0, format: "float32x4" },
            { shaderLocation: 1, offset: 16, format: "float32x4" },
            { shaderLocation: 2, offset: 32, format: "float32x4" },
            { shaderLocation: 3, offset: 48, format: "float32x4" },
          ],
        },
      ],
    },
    fragment: {
      module,
      entryPoint: "fs",
      targets: [
        {
          format,
          blend: {
            color: { srcFactor: "src-alpha", dstFactor: "one-minus-src-alpha", operation: "add" },
            alpha: { srcFactor: "one", dstFactor: "one-minus-src-alpha", operation: "add" },
          },
        },
      ],
    },
    primitive: { topology: "triangle-list" },
  });
  const group = device.createBindGroup({
    layout: pipeline.getBindGroupLayout(0),
    entries: [
      { binding: 0, resource: { buffer: table } },
      { binding: 1, resource: atlas.createView() },
      { binding: 2, resource: frame.createView() },
      { binding: 3, resource: { buffer: cameraBuffer } },
    ],
  });
  const words = new Uint32Array(TABLE_WORDS);
  const view = new Float32Array(8);
  // What GFX_TEXTURES said at the last upload: the count, then each id's version.
  const seen = new Int32Array(1 + MAX_TEXTURES);
  let firstFrame = true;

  const render = (s, part) => {
    const textures = s.GFX_TEXTURES;
    const count = textures[0];
    let changed = count !== seen[0];
    for (let id = 1; id < count && id < MAX_TEXTURES; id++) {
      const version = textures[1 + 4 * id + 3];
      if (version !== seen[id]) {
        seen[id] = version;
        changed = true;
      }
    }
    if (changed) {
      seen[0] = count;
      // GFX_TEXELS is RGBA bytes in memory already: red in the low byte.
      device.queue.writeTexture(
        { texture: atlas },
        memory.buffer,
        { offset: layout.GFX_TEXELS.at, bytesPerRow: ATLAS_SIDE * 4, rowsPerImage: ATLAS_SIDE },
        [ATLAS_SIDE, ATLAS_SIDE]
      );
    }
    const fbw = side(s.GFX_FRAME[4], FRAME_WIDTH);
    const fbh = side(s.GFX_FRAME[5], FRAME_HEIGHT);
    if (fbw > 0 && fbh > 0 && layout.GFX_FRAMEBUFFER !== undefined) {
      // Laid out as the shader reads it: pixel i at (i % 960, i / 960).
      const rows = Math.ceil((fbw * fbh) / FRAME_WIDTH);
      device.queue.writeTexture(
        { texture: frame },
        memory.buffer,
        { offset: layout.GFX_FRAMEBUFFER.at, bytesPerRow: FRAME_WIDTH * 4, rowsPerImage: rows },
        [FRAME_WIDTH, rows]
      );
    }
    words.fill(0);
    for (let id = 1; id < count && id < MAX_TEXTURES; id++) {
      for (let k = 0; k < 4; k++) {
        const w = textures[1 + 4 * id + k];
        words[4 * id + k] = w < 0 ? 0 : w;
      }
    }
    words[4 * FRAMEBUFFER_ENTRY + 1] = fbw;
    words[4 * FRAMEBUFFER_ENTRY + 2] = fbh;
    device.queue.writeBuffer(table, 0, words);
    const f = s.GFX_FRAME;
    // The camera uniform, a view side not above 0 taken as 1 as std/gfx.ts takes it.
    for (let k = 0; k < 4; k++) {
      view[k] = f[FRAME_CAMERA + k];
    }
    view[4] = f[FRAME_CAMERA + 4] > 0 ? f[FRAME_CAMERA + 4] : 1;
    view[5] = f[FRAME_CAMERA + 5] > 0 ? f[FRAME_CAMERA + 5] : 1;
    device.queue.writeBuffer(cameraBuffer, 0, view);
    const { runs, instances: used } = frameRuns(s.GFX_RUNS);
    const offset = (part % parts) * PART_BYTES;
    if (used > 0) {
      device.queue.writeBuffer(instances, offset, memory.buffer, layout.GFX_INSTANCES.at, used * INSTANCE_BYTES);
    }
    if (firstFrame && f[0] === 0 && f[1] === 0 && f[2] === 0 && f[3] === 0) {
      f[3] = 1;
    }
    firstFrame = false;
    const encoder = device.createCommandEncoder();
    const pass = encoder.beginRenderPass({
      colorAttachments: [
        {
          view: context.getCurrentTexture().createView(),
          clearValue: { r: f[0], g: f[1], b: f[2], a: f[3] },
          loadOp: "clear",
          storeOp: "store",
        },
      ],
    });
    pass.setPipeline(pipeline);
    pass.setBindGroup(0, group);
    pass.setVertexBuffer(0, instances, offset, PART_BYTES);
    if (fbw > 0 && fbh > 0) {
      pass.draw(6, 1, 0, MAX_SPRITES);
    }
    for (const [, first, n] of runs) {
      pass.draw(6, n, 0, first);
    }
    pass.end();
    device.queue.submit([encoder.finish()]);
  };
  const destroy = () => {
    instances.destroy();
    table.destroy();
    cameraBuffer.destroy();
    atlas.destroy();
    frame.destroy();
  };
  return { render, destroy };
};

const keyName = (key) => (typeof key === "string" && key.length === 1 && key !== " " ? key.toLowerCase() : key);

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
 */
export const createGfxInput = ({ ring, canvas, size, onEvent = () => {} }) => {
  const held = new Map();
  // Records a full ring refused, by what they release: "k:" a key, "m:" a
  // mouse button, "t:" a touch id, and "resize". Sent in insertion order.
  const pending = new Map();
  const buttons = new Map();
  const touchIds = new Map();
  const touchAt = new Map();
  const pads = [];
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
  const push = (type, what, code, mods, action, x, y) => flush() && write([type, what, code, mods, action, x, y]);
  const keep = (key, words) => {
    if (!push(...words)) {
      pending.set(key, words);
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
  const keyDown = (e) => {
    if (e.ctrlKey === true || e.altKey === true || e.metaKey === true) {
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
    if (push(EVENT_KEY, words[0], words[1], modifiers(e), action, 0, 0) || again) {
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
    keep(`k:${id}`, [EVENT_KEY, words[0], words[1], modifiers(e), ACTION_RELEASE, 0, 0]);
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
  const releaseTouch = (pointerId, x, y) => {
    const id = touchIds.get(pointerId);
    if (id !== undefined) {
      touchIds.delete(pointerId);
      touchAt.delete(id);
      keep(`t:${id}`, [EVENT_TOUCH, id, 0, 0, ACTION_RELEASE, x, y]);
    }
  };
  const releaseButton = (index, mods, x, y) => {
    if (buttons.delete(index)) {
      keep(`m:${index}`, [EVENT_MOUSE, MOUSE_BUTTONS[index] ?? MOUSE_NONE, 0, mods, ACTION_RELEASE, x, y]);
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
      if (id >= 0 && push(EVENT_TOUCH, id, 0, 0, ACTION_PRESS, x, y)) {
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
    if (push(EVENT_MOUSE, button, 0, modifiers(e), ACTION_PRESS, x, y)) {
      buttons.set(e.button, [x, y]);
    }
  };
  const pointerUp = (e) => {
    const [x, y] = point(e);
    if (e.pointerType === "touch") {
      releaseTouch(e.pointerId, x, y);
      return;
    }
    releaseButton(e.button, modifiers(e), x, y);
  };
  const pointerMove = (e) => {
    const [x, y] = point(e);
    if (e.pointerType === "touch") {
      const id = touchIds.get(e.pointerId);
      if (id !== undefined) {
        touchAt.set(id, [x, y]);
        push(EVENT_TOUCH, id, 0, 0, ACTION_MOVE, x, y);
      }
      return;
    }
    push(EVENT_MOUSE, MOUSE_NONE, 0, modifiers(e), ACTION_MOVE, x, y);
  };
  const pointerCancel = (e) => {
    if (e.pointerType === "touch") {
      pointerUp(e);
      return;
    }
    for (const [index, [x, y]] of [...buttons]) {
      releaseButton(index, 0, x, y);
    }
  };
  const wheel = (e) => {
    e.preventDefault?.();
    const [x, y] = point(e);
    const dx = Number(e.deltaX) || 0;
    const dy = Number(e.deltaY) || 0;
    if (dy !== 0) {
      push(EVENT_MOUSE, dy < 0 ? MOUSE_WHEEL_UP : MOUSE_WHEEL_DOWN, 0, modifiers(e), ACTION_PRESS, x, y);
    }
    if (dx !== 0) {
      push(EVENT_MOUSE, dx < 0 ? MOUSE_WHEEL_LEFT : MOUSE_WHEEL_RIGHT, 0, modifiers(e), ACTION_PRESS, x, y);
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
  const anyPad = () => pads.some((p) => p !== null && p !== undefined);
  return {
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

/**
 * Loads the nish/gfx game at `wasmUrl`, runs its `start`, and runs its loop
 * on `canvas`.
 *
 * The module is instantiated by its generated loader: `options.loader`, the
 * module at `options.loaderUrl`, or the `.mjs` beside the `.wasm`. It must
 * export `start`, which calls `runApp`, and `draw`; `step` and `update` are
 * called when it exports them. The canvas's backing size is the app's
 * `width` by `height`. WebGPU is `options.gpu` or `navigator.gpu`; with none,
 * or no adapter, the promise rejects with an error whose `code` is
 * "no-adapter". A throw from the module (a panic) stops the loop and reaches
 * `options.onError`.
 *
 * @param canvas - the canvas to draw on
 * @param wasmUrl - the module's URL, read against the page's base URL
 * @param options - the loader, its imports, the GPU, the error callback
 * @returns the running game
 */
export const startGfx = async (canvas, wasmUrl, options = {}) => {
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
  const game = await loader.load(compiled, options.imports);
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
  game.start();
  const settings = readSettings(game.views().storage.GFX_APP);
  if (!settings.started) {
    throw new TypeError("nish/page/gfx: `start` returned without calling runApp");
  }
  const gpu = options.gpu ?? globalThis.navigator?.gpu ?? null;
  const adapter = gpu === null ? null : await gpu.requestAdapter().catch(() => null);
  const device = adapter === null ? null : await adapter.requestDevice().catch(() => null);
  if (device === null) {
    const e = new Error("nish/page/gfx: no WebGPU adapter answers");
    e.code = "no-adapter";
    throw e;
  }
  // A throw from here to the renderer leaves no game to stop: the device
  // it would have destroyed is destroyed before the error goes on.
  let renderer;
  try {
    canvas.width = settings.width;
    canvas.height = settings.height;
    const context = canvas.getContext("webgpu");
    const format = gpu.getPreferredCanvasFormat?.() ?? "bgra8unorm";
    context.configure({ device, format, alphaMode: "opaque" });
    renderer = createGfxRenderer({
      device,
      context,
      format,
      memory: game.memory,
      layout: game.layout,
      framesInFlight: settings.framesInFlight,
    });
  } catch (e) {
    device.destroy();
    throw e;
  }

  let loop = null;
  // Set once the listeners are on; stop() may run before then.
  let observer = null;
  const input = createGfxInput({
    ring: game.layout.GFX_INPUT === undefined ? NO_RING : ringOver(game.memory, game.layout.GFX_INPUT),
    canvas,
    size: () => [canvas.width, canvas.height],
    onEvent: () => loop?.request(),
  });
  const listeners = [];
  const on = (target, type, f, opts) => {
    if (typeof target?.addEventListener === "function") {
      target.addEventListener(type, f, opts);
      listeners.push([target, type, f, opts]);
    }
  };
  const stop = () => {
    loop?.stop();
    for (const [target, type, f, opts] of listeners) {
      target.removeEventListener(type, f, opts);
    }
    listeners.length = 0;
    observer?.disconnect?.();
    renderer.destroy();
    device.destroy();
  };
  const fail = (e) => {
    stop();
    if (typeof options.onError === "function") {
      options.onError(e);
    } else {
      console.error(e);
    }
  };
  loop = createGfxLoop({
    game,
    render: renderer.render,
    poll: () => {
      input.flush();
      input.pollPads();
    },
    keepPolling: input.anyPad,
    onError: fail,
  });
  on(canvas, "keydown", input.keyDown);
  on(canvas, "keyup", input.keyUp);
  on(canvas, "pointerdown", (e) => {
    canvas.focus?.({ preventScroll: true });
    if (settings.fullscreen && globalThis.document?.fullscreenElement !== canvas) {
      Promise.resolve(canvas.requestFullscreen?.()).catch(() => {});
    }
    input.pointerDown(e);
  });
  on(canvas, "pointerup", input.pointerUp);
  on(canvas, "pointermove", input.pointerMove);
  on(canvas, "pointercancel", input.pointerCancel);
  on(canvas, "wheel", input.wheel, { passive: false });
  on(canvas, "contextmenu", (e) => e.preventDefault?.());
  on(canvas, "blur", () => input.focus(false));
  on(canvas, "focus", () => input.focus(true));
  // A pad connected while the loop waits starts the polling that hears it.
  on(globalThis, "gamepadconnected", () => loop.request());
  const Observer = globalThis.ResizeObserver;
  observer =
    typeof Observer === "function"
      ? new Observer(() => {
          const box = canvas.getBoundingClientRect();
          input.resize(Math.round(box.width), Math.round(box.height));
        })
      : null;
  observer?.observe?.(canvas);
  if (canvas.tabIndex < 0) {
    canvas.tabIndex = 0;
  }
  canvas.focus?.({ preventScroll: true });
  return {
    module: game,
    device,
    settings,
    get stats() {
      return loop.stats;
    },
    get running() {
      return loop.running;
    },
    /** Asks for a frame, as `requestRedraw()` does from inside the module. */
    request: () => loop.request(),
    stop,
  };
};
