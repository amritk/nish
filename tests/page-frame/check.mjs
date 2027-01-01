// Runs runtime/page-frame.mjs under Node against the fakes in fakes.mjs and
// prints one `ok <name>` or `not ok <name>\t<detail>` line per check, then
// `checks: <n>`; the `page-frame` section of tests/run.js turns each line into
// a check of its own and compares the count, so a run cut short is caught.

import { createPresenter, runFixedStep } from "../../runtime/page-frame.mjs";
import { installClock, World } from "./fakes.mjs";

const results = [];
const check = (name, ok, detail) => {
  results.push(ok ? `ok ${name}` : `not ok ${name}\t${detail === undefined ? "" : detail}`);
};
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const settle = () => new Promise((resolve) => setTimeout(resolve, 0));

/** A presenter in `world`, with the message of every `onLost` call recorded in `losses`. */
const open = async (world) => {
  world.install();
  const losses = [];
  const presenter = await createPresenter(world.canvas, { onLost: (error) => losses.push(error.message) });
  return { presenter, losses };
};

/** What `createPresenter` rejects with in `world`, or null when it resolves. */
const refusal = async (world, options) => {
  world.install();
  try {
    await createPresenter(world.canvas, options);
    return null;
  } catch (error) {
    return error;
  }
};

/** What `run` passes to `reportError`, as messages. */
const reportedBy = async (run) => {
  const reported = [];
  globalThis.reportError = (error) => reported.push(error.message);
  await run();
  await settle();
  delete globalThis.reportError;
  return reported;
};

// --- Opening, and every way it refuses ----------------------------------------

{
  const world = new World();
  const { presenter, losses } = await open(world);
  check(
    "open: presents on the canvas it was passed, with nothing lost",
    presenter.canvas === world.canvas && world.canvas.mode === "webgpu" && losses.length === 0
  );
  check(
    "webgpu: the context is opaque, in the preferred format",
    world.gpuContext.configured.alphaMode === "opaque" && world.gpuContext.configured.format === "bgra8unorm",
    JSON.stringify(world.gpuContext.configured)
  );
  check(
    "webgpu: nearest sampling",
    world.sampler.magFilter === "nearest" && world.sampler.minFilter === "nearest",
    JSON.stringify(world.sampler)
  );
  check(
    "webgpu: alpha forced to 1 in the shader",
    world.pipeline.vertex.module.code.includes("textureSample(frame, nearest, in.uv).rgb, 1.0")
  );
}

// `code` and `reason` are what `startGfx` throws and `showGfxHelp` reads.
for (const [name, settings, secure, reason, detail] of [
  ["navigator.gpu missing", { gpu: false }, undefined, "no-webgpu", "navigator.gpu is missing"],
  ["navigator.gpu missing on a secure page", { gpu: false }, true, "no-webgpu", "navigator.gpu is missing"],
  ["navigator.gpu missing on an insecure page", { gpu: false }, false, "insecure", "navigator.gpu is missing"],
  ["requestAdapter answering null", { adapter: null }, undefined, "no-adapter", "requestAdapter answered null"],
  ["requestAdapter rejecting", { adapter: "throw" }, undefined, "no-adapter", "requestAdapter rejected: fake adapter failure"],
  ["requestDevice rejecting", { deviceFails: true }, undefined, "no-device", "requestDevice rejected: fake device failure"],
]) {
  const world = new World(settings);
  if (secure !== undefined) {
    globalThis.isSecureContext = secure;
  }
  const error = await refusal(world);
  delete globalThis.isSecureContext;
  check(
    `no WebGPU: ${name} rejects with the code and reason nish/gfx gives`,
    error !== null && error.code === "no-adapter" && error.reason === reason,
    JSON.stringify(error)
  );
  check(
    `no WebGPU: ${name} is named in the message`,
    error !== null && error.message === `nish/page/frame: this page needs WebGPU: ${detail}`,
    String(error)
  );
  check(`no WebGPU: ${name} leaves the canvas without a context`, world.canvas.mode === null, world.canvas.mode);
}

// The browser has a device, so these are not for the help screen: no `reason`.
for (const [name, settings, detail] of [
  ['getContext("webgpu") answering null', { context: null }, 'getContext("webgpu") answered null: the canvas already holds another context'],
  ["the pipeline rejecting", { pipelineFails: true }, "the WebGPU pipeline did not build: fake pipeline error"],
  ["configure throwing", { configureFails: true }, "the WebGPU pipeline did not build: fake configure error"],
  ["createShaderModule throwing", { shaderModuleFails: true }, "the WebGPU pipeline did not build: fake shader module error"],
]) {
  const world = new World(settings);
  const error = await refusal(world);
  check(
    `refused with a device: ${name} rejects, naming it, with no reason`,
    error !== null && error.message === `nish/page/frame: ${detail}` && error.code === undefined && error.reason === undefined,
    String(error)
  );
  check(
    `refused with a device: ${name} releases the device and the context`,
    world.device.destroyed &&
      world.device.listenerCount() === 0 &&
      (world.gpuContext === null || (world.gpuContext.unconfigured === 1 && world.gpuContext.configured === null))
  );
}

for (const [name, lose, detail] of [
  ["device lost", (device) => device.loseNow("unknown", "fake loss"), "WebGPU device lost (unknown): fake loss"],
  ["uncaptured error", (device) => device.raise("fake early error"), "uncaptured WebGPU error: fake early error"],
]) {
  // The device ends while its pipeline is still building.
  const world = new World({ pipelineGated: true });
  const losses = [];
  const made = refusal(world, { onLost: (error) => losses.push(error.message) });
  await settle();
  lose(world.device);
  await settle();
  world.finishPipeline();
  const error = await made;
  check(
    `${name} while the pipeline builds: rejects with it, and onLost is not called`,
    error !== null && error.message === `nish/page/frame: ${detail}` && losses.length === 0,
    String(error)
  );
  check(
    `${name} while the pipeline builds: the device is released`,
    world.device.destroyed && world.device.listenerCount() === 0
  );
}

{
  const world = new World({ pipelineFails: true, unconfigureThrows: true });
  let error = null;
  const reported = await reportedBy(async () => {
    error = await refusal(world);
  });
  check(
    "a release that throws: reported, and the rejection still says why",
    error !== null && error.message.includes("fake pipeline error") && same(reported, ["fake unconfigure error"]) && world.device.destroyed,
    JSON.stringify([String(error), reported])
  );
}

// --- Presenting --------------------------------------------------------------------

/** A 4x2 test pattern: red, green, blue, white over black, grey, a mix and yellow. */
const pattern = Int32Array.of(
  0xff0000,
  0x00ff00,
  0x0000ff,
  0xffffff,
  0x000000,
  0x808080,
  0x123456,
  0xffff00
);

{
  const world = new World();
  const { presenter } = await open(world);
  world.canvas.width = 400;
  world.canvas.height = 300;
  presenter.present(pattern, 4, 2);
  const device = world.device;
  const write = device.writes[0];
  check(
    "webgpu: the words are written as they are, bgra8unorm, 16 bytes a row",
    write.data === pattern &&
      world.textureDescriptor.format === "bgra8unorm" &&
      write.layout.bytesPerRow === 16 &&
      write.size.width === 4 &&
      write.size.height === 2,
    JSON.stringify(write.layout)
  );
  // bgra8unorm reads each texel's bytes as B, G, R, A.
  const gpuBytes = new Uint8Array(write.data.buffer, write.data.byteOffset, 32);
  const gpuTexels = [];
  for (let i = 0; i < 8; i++) {
    gpuTexels.push((gpuBytes[i * 4 + 2] << 16) | (gpuBytes[i * 4 + 1] << 8) | gpuBytes[i * 4]);
  }
  check(
    "webgpu: each texel, read as bgra8unorm, is its word's colour",
    same(gpuTexels, Array.from(pattern)),
    gpuTexels.map((t) => t.toString(16)).join(" ")
  );
  const pass = device.passes[0];
  const viewport = pass.calls.find((c) => c[0] === "setViewport");
  check("webgpu: letterboxed to the framebuffer's aspect", same(viewport, ["setViewport", 0, 50, 400, 200, 0, 1]), JSON.stringify(viewport));
  check(
    "webgpu: one triangle, over a black clear",
    pass.calls.some((c) => c[0] === "draw" && c[1] === 3) &&
      pass.descriptor.colorAttachments[0].loadOp === "clear" &&
      same(pass.descriptor.colorAttachments[0].clearValue, { r: 0, g: 0, b: 0, a: 1 }),
    JSON.stringify(pass.descriptor.colorAttachments[0])
  );
  presenter.present(pattern, 4, 2);
  presenter.present(pattern, 4, 2);
  check(
    "webgpu: no texture or bind group made per frame",
    world.count.createTexture === 1 && world.count.createBindGroup === 1,
    JSON.stringify(world.count)
  );
  check(
    "webgpu: the same descriptors are reused every frame",
    device.writes[1].destination === write.destination &&
      device.writes[2].layout === write.layout &&
      device.passes[2].descriptor === pass.descriptor &&
      device.submits[0] === device.submits[2]
  );
  presenter.present(new Int32Array(6), 3, 2);
  check(
    "webgpu: a new size makes a new texture and destroys the old",
    world.count.createTexture === 2 && device.writes[0].texture.destroyed && device.writes[3].layout.bytesPerRow === 12
  );
}

{
  const world = new World();
  const { presenter } = await open(world);
  const thrown = (f) => {
    try {
      f();
      return null;
    } catch (e) {
      return e;
    }
  };
  check("present: a 0-wide framebuffer is a RangeError", thrown(() => presenter.present(pattern, 0, 2)) instanceof RangeError);
  check(
    "present: too few words is a RangeError",
    thrown(() => presenter.present(pattern, 4, 3)) instanceof RangeError
  );
  presenter.resize(200, 100, 2);
  check("resize: the drawing buffer is the CSS size in device pixels", world.canvas.width === 400 && world.canvas.height === 200);
  const refused = [
    [Number.NaN, 100, 1],
    [200, Number.POSITIVE_INFINITY, 1],
    [-1, 100, 1],
    [200, 100, 0],
    [200, 100, -2],
    [200, 100, Number.NaN],
  ].filter(([w, h, dpr]) => thrown(() => presenter.resize(w, h, dpr)) instanceof RangeError);
  check(
    "resize: a size that is not finite or below 0, or a ratio not above 0, is a RangeError",
    refused.length === 6 && world.canvas.width === 400 && world.canvas.height === 200,
    String(refused.length)
  );
}

// --- Losing the GPU, and destroy --------------------------------------------------

for (const [name, lose, detail] of [
  ["device.lost", (device) => device.loseNow("unknown", "fake loss"), "WebGPU device lost (unknown): fake loss"],
  ["uncapturederror", (device) => device.raise("fake validation error"), "uncaptured WebGPU error: fake validation error"],
]) {
  const world = new World();
  const { presenter, losses } = await open(world);
  presenter.present(pattern, 4, 2);
  lose(world.device);
  await settle();
  // The device's own loss after the release, and another error, are no second call.
  world.device.raise("fake later error");
  await settle();
  check(`${name}: onLost is called once, with the cause`, same(losses, [`nish/page/frame: ${detail}`]), JSON.stringify(losses));
  check(
    `${name}: the texture, context and device are released`,
    world.device.destroyed &&
      world.device.listenerCount() === 0 &&
      world.device.writes[0].texture.destroyed &&
      world.gpuContext.unconfigured === 1
  );
  presenter.present(pattern, 4, 2);
  check(`${name}: present then draws nothing`, world.device.writes.length === 1, String(world.device.writes.length));
}

{
  const world = new World().install();
  const reported = await reportedBy(async () => {
    await createPresenter(world.canvas);
    world.device.raise("fake validation error");
  });
  check(
    "lost with no onLost: the error goes to reportError",
    same(reported, ["nish/page/frame: uncaptured WebGPU error: fake validation error"]),
    JSON.stringify(reported)
  );
}

{
  const world = new World({ unconfigureThrows: true }).install();
  const losses = [];
  const reported = await reportedBy(async () => {
    await createPresenter(world.canvas, {
      onLost: (error) => {
        losses.push(error.message);
        throw new Error("fake callback error");
      },
    });
    world.device.raise("fake validation error");
  });
  check(
    "lost, with a release and an onLost that throw: both reported, and onLost is still called",
    losses.length === 1 && world.device.destroyed && same(reported, ["fake unconfigure error", "fake callback error"]),
    JSON.stringify([losses, reported])
  );
}

{
  const world = new World();
  const { presenter, losses } = await open(world);
  presenter.destroy();
  await settle();
  check("destroy: releases the device, and its own loss is not reported", world.device.destroyed && losses.length === 0, JSON.stringify(losses));
  presenter.present(pattern, 4, 2);
  check("destroy: present then draws nothing", world.device.writes.length === 0);
  presenter.destroy();
  check("destroy: a second call does nothing", world.gpuContext.unconfigured === 1, String(world.gpuContext.unconfigured));
}

// --- The loop --------------------------------------------------------------------

/** Runs a loop on a scripted clock and answers what it did at each frame time. */
const loop = (settings, times) => {
  const clock = installClock();
  const frames = [];
  let steps = 0;
  const running = runFixedStep({
    ...settings,
    step: () => {
      steps++;
    },
    render: (alpha, frameMs) => {
      frames.push({ steps, alpha, frameMs });
    },
  });
  for (const t of times) {
    clock.tick(t);
  }
  return { frames, running, clock };
};

{
  const { frames } = loop({ stepsPerSecond: 100 }, [1000, 1015, 1030, 1040]);
  check(
    "loop: the first frame renders with alpha 0 and no step",
    same(frames[0], { steps: 0, alpha: 0, frameMs: 0 }),
    JSON.stringify(frames[0])
  );
  check(
    "loop: steps follow the accumulated time, alpha the remainder",
    same(
      frames.map((f) => [f.steps, f.alpha, f.frameMs]),
      [
        [0, 0, 0],
        [1, 0.5, 15],
        [3, 0, 15],
        [4, 0, 10],
      ]
    ),
    JSON.stringify(frames)
  );
}

{
  // Three frames between steps: a 240 Hz display rendering a 60 Hz program.
  const times = [];
  for (let i = 0; i <= 8; i++) {
    times.push(i * (1000 / 240));
  }
  const { frames } = loop({ stepsPerSecond: 60 }, times);
  check("loop: renders on every animation frame, faster than it steps", frames.length === 9 && frames[8].steps === 2, JSON.stringify(frames));
}

{
  const { frames } = loop({ stepsPerSecond: 100 }, [1000, 990, 1000]);
  check(
    "loop: a clock that runs backwards is a frame of 0 ms, with no step",
    same(
      frames.map((f) => [f.steps, f.frameMs]),
      [
        [0, 0],
        [0, 0],
        [1, 10],
      ]
    ),
    JSON.stringify(frames)
  );
}

{
  const { frames } = loop({ stepsPerSecond: 100, maxStepsPerFrame: 100 }, [0, 5000]);
  check(
    "loop: a long frame is clamped to 250 ms",
    frames[1].steps === 25 && frames[1].frameMs === 250,
    JSON.stringify(frames[1])
  );
}

{
  const { frames } = loop({ stepsPerSecond: 100 }, [0, 105, 115]);
  check(
    "loop: maxStepsPerFrame caps the steps and drops the backlog",
    frames[1].steps === 8 && frames[1].alpha === 0.5 && frames[2].steps === 9 && frames[2].alpha === 0.5,
    JSON.stringify(frames)
  );
}

{
  // Frame times land on vsync, so jitter is a missed frame (every fifth here)
  // or, rarely, one early timestamp.
  const times = [];
  for (let i = 0; i <= 300; i++) {
    if (i % 5 !== 4) {
      times.push(i * (1000 / 240) - (i === 290 ? 3 : 0));
    }
  }
  const { running } = loop({ stepsPerSecond: 60 }, times);
  check(
    "loop: refreshHz reads the display's rate from the fast intervals",
    Math.abs(running.refreshHz - 240) < 1,
    String(running.refreshHz)
  );
  check("loop: fps counts the renders a second", Math.abs(running.fps - 192) < 5, String(running.fps));
}

{
  const { running, clock } = loop({ stepsPerSecond: 60 }, []);
  check("loop: refreshHz and fps are 0 before a frame", running.refreshHz === 0 && running.fps === 0);
  clock.tick(0);
  const handle = clock.handle;
  running.stop();
  check("loop: stop cancels the pending frame", same(clock.cancelled, [handle]) && clock.pending === null);
}

{
  const clock = installClock();
  let renders = 0;
  const running = runFixedStep({ stepsPerSecond: 60, step: () => undefined, render: () => renders++ });
  const pending = clock.pending;
  running.stop();
  pending(16);
  check("loop: a frame already running when stopped renders nothing", renders === 0 && clock.requested === 1);
}

{
  const clock = installClock();
  let steps = 0;
  let renders = 0;
  let running = null;
  running = runFixedStep({
    stepsPerSecond: 100,
    step: () => {
      steps++;
      running.stop();
    },
    render: () => renders++,
  });
  clock.tick(0);
  clock.tick(50);
  check(
    "loop: a step that stops the loop ends the frame: no more steps, no render",
    steps === 1 && renders === 1 && clock.pending === null,
    JSON.stringify({ steps, renders })
  );
}

{
  installClock();
  const thrown = (settings) => {
    try {
      runFixedStep({ step: () => undefined, render: () => undefined, ...settings });
      return null;
    } catch (e) {
      return e;
    }
  };
  check(
    "loop: stepsPerSecond and maxStepsPerFrame are checked",
    thrown({ stepsPerSecond: 0 }) instanceof RangeError &&
      thrown({ stepsPerSecond: 60, maxStepsPerFrame: 0 }) instanceof RangeError &&
      thrown({ stepsPerSecond: 60, maxStepsPerFrame: 1.5 }) instanceof RangeError
  );
}

results.push(`checks: ${results.length}`);
console.log(results.join("\n"));
