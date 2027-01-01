// nish/page/frame: puts a framebuffer a wasm module draws into on a canvas
// through WebGPU, and drives the module with a fixed-step loop that renders on
// every animation frame. The framebuffer is the module's own memory: an
// Int32Array of 0xRRGGBB words, row-major, the shape `std/term-pixels.ts`
// draws. There is no other way of drawing: where WebGPU is missing the
// presenter refuses, with the `reason` the screen in page-gfx-help.mjs takes.
// Plain ECMAScript with no imports, so a browser loads it as it is.
//
// Both halves read their browser objects (`navigator`, `requestAnimationFrame`,
// `performance`) from `globalThis` when they are called, never when the module
// loads, so tests/page-frame runs them under Node against fakes.

// The WebGPU flag values are fixed by the specification; spelling them here
// rather than reading `GPUTextureUsage` keeps the module free of a global that
// exists only where WebGPU does.
const TEXTURE_BINDING = 0x04;
const COPY_DST = 0x02;

/**
 * One full-screen triangle, its texture coordinates running 0..1 across the
 * viewport with row 0 at the top. The viewport is the letterbox, so the
 * shader never sees the canvas size. The texture is `bgra8unorm`, so a
 * little-endian 0x00RRGGBB word samples as the colour it names; the alpha
 * byte is 0 and is replaced by 1.
 */
const WGSL = `
struct Out {
  @builtin(position) position: vec4f,
  @location(0) uv: vec2f,
}

@vertex fn vs(@builtin(vertex_index) i: u32) -> Out {
  let p = vec2f(f32((i << 1u) & 2u), f32(i & 2u));
  var out: Out;
  out.position = vec4f(p * 2.0 - 1.0, 0.0, 1.0);
  out.uv = vec2f(p.x, 1.0 - p.y);
  return out;
}

@group(0) @binding(0) var frame: texture_2d<f32>;
@group(0) @binding(1) var nearest: sampler;

@fragment fn fs(in: Out) -> @location(0) vec4f {
  return vec4f(textureSample(frame, nearest, in.uv).rgb, 1.0);
}
`;

/**
 * The browser offers the page no WebGPU device. `code` and `reason` are the
 * ones nish/gfx's `startGfx` throws, so a page handles both the same way.
 */
const unsupported = (reason, detail) => {
  const error = new Error(`nish/page/frame: this page needs WebGPU: ${detail}`);
  error.code = "no-adapter";
  error.reason = reason;
  return error;
};

/** Passes an error the presenter catches but cannot act on to the page's error reporting. */
const report = (error) => {
  if (typeof globalThis.reportError === "function") {
    globalThis.reportError(error);
  } else {
    console.error(error);
  }
};

/** The message of anything a browser API threw or rejected with. */
const messageOf = (error) => (error instanceof Error ? error.message : String(error));

/**
 * Writes into `box` the largest rectangle of the framebuffer's aspect that
 * fits the canvas, centred, in whole device pixels. `box` is the caller's and
 * reused, so a frame allocates nothing for it.
 */
const letterbox = (box, canvasWidth, canvasHeight, width, height) => {
  const scale = Math.min(canvasWidth / width, canvasHeight / height);
  const w = Math.max(1, Math.round(width * scale));
  const h = Math.max(1, Math.round(height * scale));
  box.x = Math.floor((canvasWidth - w) / 2);
  box.y = Math.floor((canvasHeight - h) / 2);
  box.w = w;
  box.h = h;
};

/** The page's WebGPU device and the `navigator.gpu` it came from, or a throw saying why there is none. */
const openDevice = async () => {
  const gpu = globalThis.navigator?.gpu;
  if (gpu === undefined || gpu === null) {
    // A browser that has WebGPU hides it from a page served over plain http.
    throw unsupported(globalThis.isSecureContext === false ? "insecure" : "no-webgpu", "navigator.gpu is missing");
  }
  let adapter = null;
  try {
    adapter = await gpu.requestAdapter();
  } catch (error) {
    throw unsupported("no-adapter", `requestAdapter rejected: ${messageOf(error)}`);
  }
  if (adapter === null || adapter === undefined) {
    throw unsupported("no-adapter", "requestAdapter answered null");
  }
  try {
    return { gpu, device: await adapter.requestDevice() };
  } catch (error) {
    throw unsupported("no-device", `requestDevice rejected: ${messageOf(error)}`);
  }
};

/**
 * Makes a presenter on `canvas`, which draws through WebGPU.
 *
 * @param canvas - the canvas to present on; it keeps its "webgpu" context
 * @param options - `onLost`, called once with an error when the GPU stops
 *   drawing for good (a lost device, or an error the browser raised outside a
 *   call); without it the error goes to the page's error reporting
 * @returns the presenter; it rejects with an error whose `code` is
 *   "no-adapter" and whose `reason` says why, when the browser offers no
 *   WebGPU device, and with a plain error when the canvas already holds
 *   another context or the device does not build the pipeline
 */
export const createPresenter = async (canvas, options) => {
  const onLost = options?.onLost;
  const { gpu, device } = await openDevice();

  // A lost device or an error nothing captured ends the presenter. Both are
  // listened for from the moment the device exists: one that lands before the
  // presenter does is kept in `ended`, which rejects it below.
  let ended = null;
  let ready = false;
  let released = false;
  let context = null;
  let texture = null;

  // Gives back what was made, once. A browser that throws while it does is
  // reported: what called this still has its own error to pass on.
  const release = () => {
    if (released) {
      return;
    }
    released = true;
    device.removeEventListener("uncapturederror", onUncaptured);
    try {
      texture?.destroy();
      context?.unconfigure();
    } catch (error) {
      report(error);
    }
    device.destroy();
  };
  const end = (why) => {
    // Releasing the device loses it too, and that is no news to the page.
    if (released || ended !== null) {
      return;
    }
    ended = new Error(`nish/page/frame: ${why}`);
    if (!ready) {
      return;
    }
    release();
    if (onLost === undefined) {
      report(ended);
      return;
    }
    try {
      onLost(ended);
    } catch (error) {
      report(error);
    }
  };
  const onUncaptured = (event) => end(`uncaptured WebGPU error: ${messageOf(event.error)}`);
  device.addEventListener("uncapturederror", onUncaptured);
  device.lost.then((info) => end(`WebGPU device lost (${info.reason}): ${info.message}`));

  context = canvas.getContext("webgpu");
  if (context === null) {
    release();
    throw new Error('nish/page/frame: getContext("webgpu") answered null: the canvas already holds another context');
  }
  const format = gpu.getPreferredCanvasFormat();
  let pipeline = null;
  try {
    context.configure({ device, format, alphaMode: "opaque" });
    const module = device.createShaderModule({ code: WGSL });
    pipeline = await device.createRenderPipelineAsync({
      layout: "auto",
      vertex: { module, entryPoint: "vs" },
      fragment: { module, entryPoint: "fs", targets: [{ format }] },
      primitive: { topology: "triangle-list" },
    });
  } catch (error) {
    release();
    throw ended ?? new Error(`nish/page/frame: the WebGPU pipeline did not build: ${messageOf(error)}`);
  }
  if (ended !== null) {
    release();
    throw ended;
  }
  const sampler = device.createSampler({ magFilter: "nearest", minFilter: "nearest" });

  // Everything a frame passes to the API is made here, or when the
  // framebuffer's size changes, and only its fields are written per frame.
  let group = null;
  const destination = { texture: null };
  const dataLayout = { offset: 0, bytesPerRow: 0, rowsPerImage: 0 };
  const size = { width: 0, height: 0 };
  const textureDescriptor = { size, format: "bgra8unorm", usage: TEXTURE_BINDING | COPY_DST };
  const groupEntries = [
    { binding: 0, resource: null },
    { binding: 1, resource: sampler },
  ];
  const groupDescriptor = { layout: pipeline.getBindGroupLayout(0), entries: groupEntries };
  const attachment = { view: null, clearValue: { r: 0, g: 0, b: 0, a: 1 }, loadOp: "clear", storeOp: "store" };
  const pass = { colorAttachments: [attachment] };
  const submitted = [null];
  const box = { x: 0, y: 0, w: 0, h: 0 };
  ready = true;

  return {
    canvas,
    present(pixels, width, height) {
      if (!Number.isInteger(width) || !Number.isInteger(height) || width < 1 || height < 1) {
        throw new RangeError(`nish/page/frame: a framebuffer is at least 1x1 whole pixels, not ${width}x${height}`);
      }
      if (pixels.length < width * height) {
        throw new RangeError(`nish/page/frame: ${width}x${height} pixels need ${width * height} words, not ${pixels.length}`);
      }
      if (released) {
        return;
      }
      if (width !== size.width || height !== size.height) {
        texture?.destroy();
        size.width = width;
        size.height = height;
        texture = device.createTexture(textureDescriptor);
        destination.texture = texture;
        dataLayout.bytesPerRow = width * 4;
        dataLayout.rowsPerImage = height;
        groupEntries[0].resource = texture.createView();
        group = device.createBindGroup(groupDescriptor);
      }
      device.queue.writeTexture(destination, pixels, dataLayout, size);
      attachment.view = context.getCurrentTexture().createView();
      letterbox(box, canvas.width, canvas.height, width, height);
      const encoder = device.createCommandEncoder();
      const render = encoder.beginRenderPass(pass);
      render.setPipeline(pipeline);
      render.setBindGroup(0, group);
      render.setViewport(box.x, box.y, box.w, box.h, 0, 1);
      render.draw(3);
      render.end();
      submitted[0] = encoder.finish();
      device.queue.submit(submitted);
    },
    resize(cssWidth, cssHeight, devicePixelRatio) {
      if (
        !Number.isFinite(cssWidth) ||
        !Number.isFinite(cssHeight) ||
        !Number.isFinite(devicePixelRatio) ||
        cssWidth < 0 ||
        cssHeight < 0 ||
        devicePixelRatio <= 0
      ) {
        throw new RangeError(
          `nish/page/frame: resize takes finite sizes of at least 0 and a ratio above 0, not ${cssWidth}x${cssHeight} at ${devicePixelRatio}`
        );
      }
      const width = Math.max(1, Math.round(cssWidth * devicePixelRatio));
      const height = Math.max(1, Math.round(cssHeight * devicePixelRatio));
      if (canvas.width !== width) {
        canvas.width = width;
      }
      if (canvas.height !== height) {
        canvas.height = height;
      }
    },
    destroy: release,
  };
};

/** How many recent frame intervals the refresh-rate estimate reads. */
const INTERVALS = 64;
/** The longest frame the loop accounts for, in milliseconds: a hidden tab's gap is cut to this. */
const LONGEST_FRAME_MS = 250;
/** How often the frame-rate counter is brought up to date, in milliseconds. */
const FPS_WINDOW_MS = 500;

/**
 * Runs `step` at a fixed `stepsPerSecond` and `render` on every animation
 * frame, at whatever rate the display runs: a 240 Hz display gets 240 renders
 * a second, each with the `alpha` between the last step and the next to
 * interpolate with. A frame longer than a quarter second (a hidden tab, a
 * debugger pause) is counted as a quarter second, and at most
 * `maxStepsPerFrame` steps run per frame; the backlog past that is dropped
 * rather than carried, so a slow machine slows the game down instead of
 * falling ever further behind. A `step` or `render` that throws ends the
 * loop.
 *
 * @param options - `stepsPerSecond`, `maxStepsPerFrame` (8 by default), and
 *   the `step` and `render` callbacks; `render` gets the alpha in [0, 1) and
 *   the frame's length in milliseconds, after the clamp (0 on the first frame
 *   and on a clock that ran backwards)
 * @returns the running loop: `stop()` cancels its next frame, `refreshHz` is
 *   the display's rate as read from the fastest recent frame intervals (0
 *   until a frame has passed), and `fps` the renders per second over the last
 *   half second or so (0 until one has passed)
 */
export const runFixedStep = (options) => {
  const stepsPerSecond = options.stepsPerSecond;
  if (!(stepsPerSecond > 0) || !Number.isFinite(stepsPerSecond)) {
    throw new RangeError(`nish/page/frame: stepsPerSecond is a positive number, not ${stepsPerSecond}`);
  }
  const maxSteps = options.maxStepsPerFrame === undefined ? 8 : options.maxStepsPerFrame;
  if (!Number.isInteger(maxSteps) || maxSteps < 1) {
    throw new RangeError(`nish/page/frame: maxStepsPerFrame is a whole number of at least 1, not ${maxSteps}`);
  }
  const step = options.step;
  const render = options.render;
  const interval = 1000 / stepsPerSecond;
  const requestFrame = globalThis.requestAnimationFrame;
  const cancelFrame = globalThis.cancelAnimationFrame;

  const intervals = new Float64Array(INTERVALS);
  const sorted = new Float64Array(INTERVALS);
  let recorded = 0;
  let last = -1;
  let accumulator = 0;
  let handle = 0;
  let stopped = false;
  let windowStart = -1;
  let windowFrames = 0;
  let fps = 0;

  const frame = (now) => {
    if (stopped) {
      return;
    }
    let frameMs = 0;
    if (last >= 0) {
      const elapsed = now - last;
      if (elapsed > 0) {
        intervals[recorded % INTERVALS] = elapsed;
        recorded++;
      }
      // A clock that ran backwards (a faked one) counts as no time at all.
      frameMs = elapsed <= 0 ? 0 : elapsed > LONGEST_FRAME_MS ? LONGEST_FRAME_MS : elapsed;
      accumulator += frameMs;
      let steps = 0;
      while (!stopped && accumulator >= interval && steps < maxSteps) {
        step();
        accumulator -= interval;
        steps++;
      }
      if (accumulator >= interval) {
        accumulator %= interval;
      }
    }
    last = now;
    // A step may have stopped the loop: the frame then renders nothing.
    if (stopped) {
      return;
    }
    if (windowStart < 0) {
      windowStart = now;
    } else {
      windowFrames++;
      if (now - windowStart >= FPS_WINDOW_MS) {
        fps = (windowFrames * 1000) / (now - windowStart);
        windowStart = now;
        windowFrames = 0;
      }
    }
    render(accumulator / interval, frameMs);
    if (!stopped) {
      handle = requestFrame(frame);
    }
  };
  handle = requestFrame(frame);

  return {
    stop() {
      stopped = true;
      cancelFrame(handle);
    },
    get refreshHz() {
      const n = recorded < INTERVALS ? recorded : INTERVALS;
      if (n === 0) {
        return 0;
      }
      // The eighth-fastest of the last 64 intervals: animation frames land on
      // the display's refresh, so the fast ones are its period, and taking
      // one an eighth of the way in rather than the fastest steps over a
      // single early frame that jitter brought in short.
      sorted.set(intervals);
      const kept = sorted.subarray(0, n);
      kept.sort();
      return 1000 / kept[Math.floor(n / 8)];
    },
    get fps() {
      return fps;
    },
  };
};
