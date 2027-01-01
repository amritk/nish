// Runs runtime/page-game.mjs under Node over the starter game built to real
// wasm (the directory examples/game-starter/build.mjs wrote, argv[2]), with
// tests/page-frame's fake canvas and presenter tiers, a fake fetch, WebAudio
// and ResizeObserver, and a scripted animation-frame clock. Prints one
// `ok <name>` or `not ok <name>\t<detail>` line per check, then `checks: <n>`;
// the `game-page` section of tests/run.js turns each line into a check and
// compares the count, so a run cut short is caught.

import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import os from "node:os";
import { startGame } from "../../runtime/page-game.mjs";
import { byteRingOver, ringOver } from "../../runtime/page.mjs";
import { installClock, World } from "../page-frame/fakes.mjs";

const dir = path.resolve(process.argv[2]);
const results = [];
const check = (name, ok, detail) => {
  results.push(ok ? `ok ${name}` : `not ok ${name}\t${detail === undefined ? "" : detail}`);
};
const settle = () => new Promise((resolve) => setTimeout(resolve, 0));

// --- The browser around the page --------------------------------------------

/** What the fake fetch serves `.wasm` as; anything but application/wasm makes compileStreaming refuse. */
let wasmType = "application/wasm";
const compiled = { streaming: 0, whole: 0 };
const realStreaming = WebAssembly.compileStreaming;
const realCompile = WebAssembly.compile;
WebAssembly.compileStreaming = (source) => {
  compiled.streaming++;
  return realStreaming(source);
};
const gameBytes = fs.statSync(path.join(dir, "game.wasm")).size;
WebAssembly.compile = (bytes) => {
  // Node's own fetch compiles its HTTP parser through here too.
  compiled.whole += bytes.byteLength === gameBytes ? 1 : 0;
  return realCompile(bytes);
};
let fetched = 0;
globalThis.fetch = async (url) => {
  fetched++;
  const file = new URL(url).pathname;
  if (!fs.existsSync(file)) {
    return new Response("not found", { status: 404, statusText: "Not Found" });
  }
  return new Response(fs.readFileSync(file), { headers: { "content-type": wasmType } });
};

/** Listeners on an object that only needs add/remove and a dispatch. */
const target = (into) => {
  const listeners = new Map();
  into.addEventListener = (type, listener) => listeners.set(type, [...(listeners.get(type) ?? []), listener]);
  into.removeEventListener = (type, listener) =>
    listeners.set(
      type,
      (listeners.get(type) ?? []).filter((l) => l !== listener)
    );
  into.dispatch = (type, event) => (listeners.get(type) ?? []).forEach((l) => l(event));
  into.listenerCount = () => [...listeners.values()].reduce((n, list) => n + list.length, 0);
  return into;
};
const windowEvents = target({});
globalThis.addEventListener = windowEvents.addEventListener;
globalThis.removeEventListener = windowEvents.removeEventListener;
globalThis.devicePixelRatio = 2;
/** Every media query the page made, each one a target its `change` is dispatched on. */
const queries = [];
globalThis.matchMedia = (media) => {
  const q = target({ media, matches: true });
  queries.push(q);
  return q;
};

// A context starts suspended; resume() makes it run only once `resumes` is set,
// as a browser does only inside a gesture that activates the page.
const audio = { made: 0, closed: 0, buffers: [], started: [], resumed: 0, resumes: false, failNext: false, last: null };
globalThis.AudioContext = class {
  constructor() {
    if (audio.failNext) {
      audio.failNext = false;
      throw new Error("no audio device");
    }
    audio.made++;
    audio.last = this;
    this.state = "suspended";
    this.destination = { kind: "destination" };
  }
  createBuffer(channels, length, rate) {
    const buffer = { channels, length, rate, data: null, copyToChannel: (samples) => (buffer.data = samples.slice()) };
    audio.buffers.push(buffer);
    return buffer;
  }
  createBufferSource() {
    const source = { buffer: null, connect: (to) => (source.to = to), start: () => audio.started.push(source) };
    return source;
  }
  resume() {
    audio.resumed++;
    if (audio.resumes) {
      this.state = "running";
    }
    return Promise.resolve();
  }
  close() {
    audio.closed++;
    this.state = "closed";
  }
};

const observers = [];
globalThis.ResizeObserver = class {
  constructor(callback) {
    this.callback = callback;
    this.targets = [];
    observers.push(this);
  }
  observe(t) {
    this.targets.push(t);
  }
  disconnect() {
    this.targets = [];
  }
};

/** A world whose canvas has the layout, focus and attributes a page's canvas has, in a document. */
const makeWorld = (settings) => {
  const world = new World(settings).install();
  const proto = Object.getPrototypeOf(world.canvas);
  proto.getBoundingClientRect ??= () => ({ left: 0, top: 0, width: 640, height: 360 });
  proto.focus ??= function () {
    this.focused = (this.focused ?? 0) + 1;
    world.document.activeElement = this;
  };
  proto.hasAttribute ??= function (name) {
    return name in this.attributes;
  };
  proto.setAttribute ??= function (name, value) {
    this.attributes[name] = String(value);
  };
  proto.setPointerCapture ??= function (id) {
    this.captured = [...(this.captured ?? []), id];
  };
  world.canvas.style ??= {};
  world.document = { baseURI: pathToFileURL(`${dir}/`).href, visibilityState: "visible" };
  target(world.document);
  globalThis.document = world.document;
  return world;
};

const key = (k, code, extra) => ({
  key: k,
  code,
  repeat: false,
  prevented: false,
  preventDefault() {
    this.prevented = true;
  },
  ...extra,
});
const FRAME_MS = 1000 / 60;

/** The input records queued for the next step, each [type, what, code, mods, action, x, y]. */
const queued = (game) => {
  const words = new Int32Array(game.module.memory.buffer, game.module.layout.GAME_INPUT.at, game.module.layout.GAME_INPUT.length);
  const ring = ringOver(game.module.memory, game.module.layout.GAME_INPUT);
  const capacity = ring.capacity;
  const flat = [];
  for (let i = 0; i < ring.size(); i++) {
    flat.push(words[2 + ((words[0] + i) % capacity)]);
  }
  const records = [];
  for (let i = 0; i + 7 <= flat.length; i += 7) {
    records.push(flat.slice(i, i + 7));
  }
  return records;
};

/** Starts the starter in a fresh world; `run(n)` advances n display frames. */
const start = async (settings, options) => {
  const world = makeWorld(settings);
  const clock = installClock();
  let now = 0;
  clock.tick(now);
  const game = await startGame(world.canvas, "game.wasm", { seed: 7, ...options });
  const run = (frames) => {
    for (let i = 0; i < frames; i++) {
      now += FRAME_MS;
      clock.tick(now);
    }
  };
  run(1);
  const state = () => game.module.views().storage;
  return { world, clock, game, run, state };
};

// --- Loading -----------------------------------------------------------------

{
  const { world, game, run, state, clock } = await start({});
  check("load: streaming compilation through the generated loader", compiled.streaming === 1 && compiled.whole === 0,
    JSON.stringify(compiled));
  check("load: presents on the page's canvas", game.presenter.canvas === world.canvas && world.canvas.mode === "webgpu", world.canvas.mode);
  check("load: GAME_INFO holds the game's size", state().GAME_INFO[0] === 320 && state().GAME_INFO[1] === 180,
    `${state().GAME_INFO[0]}x${state().GAME_INFO[1]}`);

  // --- Presenting ------------------------------------------------------------
  const presented = [];
  const present = game.presenter.present;
  game.presenter.present = (pixels, w, h) => {
    presented.push([pixels, w, h]);
    return present.call(game.presenter, pixels, w, h);
  };
  run(3);
  const last = presented.at(-1);
  check("present: once per display frame", presented.length === 3, presented.length);
  check("present: at GAME_INFO's width and height", last !== undefined && last[1] === 320 && last[2] === 180,
    last && `${last[1]}x${last[2]}`);
  check(
    "present: GAME_FRAME itself, a view of the module's memory with no copy",
    last !== undefined &&
      last[0].buffer === game.module.memory.buffer &&
      last[0].byteOffset === game.module.layout.GAME_FRAME.at,
    last && `${last[0].byteOffset} vs ${game.module.layout.GAME_FRAME.at}`
  );
  // The paddle is 48x4 at y 164, centred on x 160 before any input: 0xf0f0f0 there, the background below it.
  const pixel = (x, y) => last[0][y * 320 + x] & 0xffffff;
  const paddleRows = [164, 165, 166, 167].every((y) => [137, 160, 183].every((x) => pixel(x, y) === 0xf0f0f0));
  check("present: the frame is drawn, the paddle where the game put it",
    last !== undefined && paddleRows && pixel(160, 170) !== 0xf0f0f0 && pixel(130, 165) !== 0xf0f0f0,
    last && [pixel(160, 165), pixel(160, 170), pixel(130, 165)].map((p) => p.toString(16)).join());

  // --- The canvas ------------------------------------------------------------
  const canvas = game.presenter.canvas;
  check("canvas: focusable", canvas.attributes.tabindex === "0", JSON.stringify(canvas.attributes));
  check("canvas: focused at start", canvas.focused >= 1);
  check("canvas: touch-action none, so a touch steers instead of scrolling", canvas.style.touchAction === "none");
  const resized = [];
  const resize = game.presenter.resize;
  game.presenter.resize = (w, h, dpr) => {
    resized.push([w, h, dpr]);
    return resize.call(game.presenter, w, h, dpr);
  };
  observers.at(-1).callback([]);
  check("resize: the observer resizes the presenter at devicePixelRatio",
    JSON.stringify(resized) === JSON.stringify([[640, 360, 2]]), JSON.stringify(resized));
  windowEvents.dispatch("resize", {});
  check("resize: a window resize does too", resized.length === 2, resized.length);
  const ratio = queries.at(-1);
  check("resize: the ratio is watched through a media query", ratio?.media === "(resolution: 2dppx)", ratio?.media);
  globalThis.devicePixelRatio = 3;
  ratio.dispatch("change", {});
  check("resize: a devicePixelRatio change refits at the new ratio, and watches it",
    resized.at(-1)?.[2] === 3 && ratio.listenerCount() === 0 && queries.at(-1).media === "(resolution: 3dppx)",
    `${JSON.stringify(resized.at(-1))} ${queries.at(-1).media}`);
  globalThis.devicePixelRatio = 2;

  // --- Keys ------------------------------------------------------------------
  const paddle = () => state().BALL[4];
  check("sound: no AudioContext before a gesture", audio.made === 0, audio.made);
  const before = paddle();
  const right = key("ArrowRight", "ArrowRight");
  canvas.dispatch("keydown", right);
  run(10);
  check("keys: a held ArrowRight moves the paddle", paddle() > before + 30, `${before} -> ${paddle()}`);
  check("keys: the game's key has its default prevented", right.prevented);
  const other = key("a", "KeyA");
  canvas.dispatch("keydown", other);
  check("keys: any other key keeps its default", !other.prevented);
  const shortcut = key("ArrowLeft", "ArrowLeft", { altKey: true });
  canvas.dispatch("keydown", shortcut);
  check("keys: a game key held with Alt, Ctrl or Meta is the browser's", !shortcut.prevented && queued(game).length === 0,
    JSON.stringify(queued(game)));
  canvas.dispatch("keyup", key("ArrowRight", "ArrowRight"));
  run(1);
  const released = paddle();
  run(5);
  check("keys: the release stops it", paddle() === released, `${released} -> ${paddle()}`);

  canvas.dispatch("keydown", key("ArrowLeft", "ArrowLeft"));
  run(2);
  canvas.dispatch("blur", {});
  run(1);
  const blurred = paddle();
  run(5);
  check("keys: blur releases the keys held", paddle() === blurred, `${blurred} -> ${paddle()}`);
  canvas.dispatch("focus", {});
  canvas.dispatch("keydown", key("ArrowLeft", "ArrowLeft"));
  run(2);
  world.document.visibilityState = "hidden";
  world.document.dispatch("visibilitychange", {});
  run(1);
  const hidden = paddle();
  run(5);
  check("keys: a hidden page releases them too", paddle() === hidden, `${hidden} -> ${paddle()}`);
  world.document.visibilityState = "visible";
  world.document.dispatch("visibilitychange", {});
  check(
    "keys: a page shown again gives the game its focus back",
    queued(game).some((r) => r[0] === 4 && r[1] === 1),
    JSON.stringify(queued(game))
  );

  // --- Sound -----------------------------------------------------------------
  check("sound: the first key press makes the AudioContext", audio.made === 1, audio.made);
  check(
    "sound: one buffer per sound the game answers, built once",
    audio.buffers.length === 3 && audio.buffers.every((b) => b.rate === 22050 && b.length > 0 && b.data.some((s) => s !== 0)),
    JSON.stringify(audio.buffers.map((b) => [b.rate, b.length]))
  );
  check("sound: the context is resumed inside the gesture", audio.resumed >= 1 && audio.last.state === "suspended", audio.resumed);
  const tries = audio.resumed;
  canvas.dispatch("click", {});
  check("sound: each later gesture resumes it again while it is suspended", audio.resumed === tries + 1, audio.resumed);
  audio.resumes = true;
  canvas.dispatch("pointerup", { pointerType: "mouse", button: 0, clientX: 0, clientY: 0, type: "pointerup" });
  canvas.dispatch("click", {});
  check("sound: and stops once it runs", audio.last.state === "running" && audio.resumed === tries + 2, audio.resumed);
  check("serve: waiting before a serve", state().SCORE[2] === 1);
  canvas.dispatch("keydown", key(" ", "Space"));
  run(1);
  canvas.dispatch("keyup", key(" ", "Space"));
  check("serve: Space serves", state().SCORE[2] === 0, state().SCORE[2]);
  // Frame by frame until the ball turns down at the top wall: only the top turns it so.
  let topped = null;
  for (let i = 0; i < 240 && topped === null; i++) {
    const rising = state().BALL[3] < 0;
    const was = audio.started.length;
    run(1);
    if (rising && state().BALL[3] > 0) {
      topped = audio.started.slice(was).filter((s) => s.buffer === audio.buffers[1] && s.to?.kind === "destination").length;
    }
  }
  check("sound: the wall sound plays as the ball turns at the top", topped === 1, topped);
  // Muted, the game still asks for sounds: each bounce or miss is one, seen as
  // the ball turning or parking, and none of them is played.
  const heard = audio.started.length;
  game.muted = true;
  let asked = 0;
  for (let i = 0; i < 300; i++) {
    const [dx, dy, waiting] = [state().BALL[2], state().BALL[3], state().SCORE[2]];
    run(1);
    const turned = dx * state().BALL[2] < 0 || dy * state().BALL[3] < 0;
    asked += turned || (waiting === 0 && state().SCORE[2] === 1) ? 1 : 0;
  }
  check("sound: muted plays nothing the game asks for", asked > 0 && audio.started.length === heard,
    `${asked} asked, ${heard} -> ${audio.started.length}`);
  check("sound: muted reads back", game.muted === true);

  // --- Stop --------------------------------------------------------------------
  game.stop();
  game.stop();
  check("stop: no frame left requested", clock.pending === null);
  check("stop: no listener left on the canvas", [...canvas.listeners.values()].every((l) => l.length === 0));
  check(
    "stop: none on the document, the window or the media query",
    world.document.listenerCount() === 0 && windowEvents.listenerCount() === 0 && queries.every((q) => q.listenerCount() === 0),
    `${world.document.listenerCount()} ${windowEvents.listenerCount()}`
  );
  check("stop: the resize observer disconnected", observers.at(-1).targets.length === 0);
  check("stop: the AudioContext closed", audio.closed === 1, audio.closed);
  const after = presented.length;
  clock.tick(1e6);
  check("stop: nothing presented after", presented.length === after);
}

// --- Touch -------------------------------------------------------------------

{
  const { world, game, run, state } = await start({});
  const canvas = world.canvas;
  const paddle = () => state().BALL[4];
  const touch = (type, x, timeStamp) => {
    const e = { pointerType: "touch", pointerId: 3, clientX: x, clientY: 100, timeStamp, type };
    e.preventDefault = () => (e.prevented = true);
    canvas.dispatch(type, e);
    return e;
  };
  const before = paddle();
  const down = touch("pointerdown", 50, 0);
  run(10);
  check("touch: holding the left half steers left", paddle() < before - 30, `${before} -> ${paddle()}`);
  check("touch: its default prevented", down.prevented === true);
  touch("pointerup", 50, 1000);
  check("touch: a long hold is not a tap", state().SCORE[2] === 1);
  touch("pointerdown", 600, 2000);
  touch("pointerup", 600, 2100);
  run(1);
  check("touch: a tap serves", state().SCORE[2] === 0, state().SCORE[2]);
  game.stop();
}

// --- What is uploaded, and a mouse --------------------------------------------

{
  const { world, game, run, state } = await start({});
  const canvas = world.canvas;
  canvas.dispatch("pointermove", { pointerType: "mouse", clientX: 100, clientY: 180 });
  run(1);
  // 640x360 CSS pixels over 320x180: x 100 is frame x 50.
  check("mouse: a move puts the paddle under the pointer", Math.abs(state().BALL[4] - 50) < 1e-9, state().BALL[4]);
  check("webgpu: the frame uploaded", world.device.writes.length > 0);
  const made = audio.made;
  audio.failNext = true;
  canvas.dispatch("pointerdown", { pointerType: "mouse", pointerId: 9, button: 0, clientX: 100, clientY: 180 });
  check("mouse: a press captures the pointer", JSON.stringify(canvas.captured) === "[9]", JSON.stringify(canvas.captured));
  check("sound: a context the browser refuses is not kept", audio.made === made, audio.made);
  // Two frames: a display frame of exactly one step's length can, by rounding, hold none.
  run(2);
  check("mouse: a press serves", state().SCORE[2] === 0, state().SCORE[2]);
  canvas.dispatch("blur", {});
  check(
    "mouse: blur releases the button held",
    queued(game).some((r) => r[0] === 2 && r[1] === 1 && r[4] === 3),
    JSON.stringify(queued(game))
  );
  canvas.dispatch("click", {});
  check("sound: the next gesture makes it again", audio.made === made + 1, audio.made);
  // A cancel or a context menu carries button 0 or -1, not the one held, and lets go of it.
  for (const [what, name, fields] of [
    ["a pointercancel", "pointercancel", { pointerType: "mouse", pointerId: 9, button: -1, clientX: 0, clientY: 0 }],
    ["a context menu", "contextmenu", {}],
  ]) {
    canvas.dispatch("focus", {});
    canvas.dispatch("pointerdown", { pointerType: "mouse", pointerId: 9, button: 2, clientX: 100, clientY: 180 });
    run(1);
    canvas.dispatch(name, fields);
    check(
      `mouse: ${what} releases the button held`,
      queued(game).some((r) => r[0] === 2 && r[1] === 3 && r[4] === 3),
      JSON.stringify(queued(game))
    );
    run(1);
  }
  game.stop();
}

// --- A full input ring --------------------------------------------------------

{
  const { game, run, state } = await start({});
  const canvas = game.presenter.canvas;
  canvas.dispatch("keydown", key("ArrowRight", "ArrowRight"));
  // Presses of keys the starter ignores fill the ring; a step drains it.
  for (let i = 0; queued(game).length < 64 && i < 64; i++) {
    canvas.dispatch("keydown", key("ArrowUp", `Up${i}`));
  }
  const ring = ringOver(game.module.memory, game.module.layout.GAME_INPUT);
  check("ring: filled", ring.free() < 7, ring.free());
  const refused = key("Enter", "Enter");
  canvas.dispatch("keydown", refused);
  const refusedUp = key("Enter", "Enter");
  canvas.dispatch("keyup", refusedUp);
  check("ring: a press the full ring refused is not held, so its release is the page's", !refusedUp.prevented);
  canvas.dispatch("keyup", key("ArrowRight", "ArrowRight"));
  run(3);
  const stopped = state().BALL[4];
  run(5);
  check("ring: a release the full ring refused reaches a later step", state().BALL[4] === stopped,
    `${stopped} -> ${state().BALL[4]}`);
  game.stop();
}

// --- The wrong MIME type, and refusals ---------------------------------------

{
  wasmType = "application/octet-stream";
  compiled.streaming = 0;
  compiled.whole = 0;
  const { game } = await start({});
  check("load: a server's wrong MIME type falls back to compile", compiled.streaming === 1 && compiled.whole === 1,
    JSON.stringify(compiled));
  game.stop();
  wasmType = "application/wasm";
}

/** The rejection's message, or null when the start resolved. */
const refusal = async (url, options) => {
  const world = makeWorld({});
  installClock();
  try {
    const game = await startGame(world.canvas, url, options);
    game.stop();
    return null;
  } catch (e) {
    return e instanceof Error ? e.message : String(e);
  }
};
{
  const message = await refusal("missing.wasm", { loader: await import(pathToFileURL(path.join(dir, "game.mjs")).href) });
  check("refuse: a 404 rejects, naming the URL and the status",
    message !== null && message.includes("missing.wasm") && message.includes("404"), message);
}
const real = await import(pathToFileURL(path.join(dir, "game.mjs")).href);
const without = (strip) => ({
  load: async (module, imports) => {
    const game = await real.load(module, imports);
    return strip({ ...game, layout: { ...game.layout } });
  },
});
{
  const message = await refusal("game.wasm", { loader: without((g) => ({ ...g, draw: undefined })) });
  check("refuse: a module without `draw` rejects, naming it", message !== null && message.includes("`draw`"), message);
}
{
  const message = await refusal("game.wasm", {
    loader: without((g) => {
      delete g.layout.GAME_SOUNDS;
      return g;
    }),
  });
  check("refuse: a module without GAME_SOUNDS rejects, naming it", message !== null && message.includes("`GAME_SOUNDS`"), message);
}
{
  const message = await refusal("game.wasm", { loader: {} });
  check("refuse: a loader without load rejects, saying so", message !== null && message.includes("load(source)"), message);
}

// --- No GPU, and one that is lost ---------------------------------------------

{
  const world = makeWorld({ gpu: false });
  installClock();
  let error = null;
  try {
    await startGame(world.canvas, "game.wasm");
  } catch (e) {
    error = e;
  }
  check("no WebGPU: the start rejects with the code and reason showGfxHelp reads",
    error?.code === "no-adapter" && error.reason === "no-webgpu", `${error?.code} ${error?.reason} ${error}`);
  check("no WebGPU: nothing listens", world.canvas.listeners.size === 0 && windowEvents.listenerCount() === 0);
}
{
  const errors = [];
  const { world, game, clock } = await start({}, { onError: (e) => errors.push(e.message) });
  world.device.loseNow("unknown", "fake loss");
  await new Promise((r) => setTimeout(r, 0));
  check("lost GPU: reaches onError once", JSON.stringify(errors) === '["nish/page/frame: WebGPU device lost (unknown): fake loss"]',
    JSON.stringify(errors));
  check("lost GPU: the game has stopped", game.running === false && clock.pending === null);
  check("lost GPU: its listeners are gone", [...world.canvas.listeners.values()].every((l) => l.length === 0));
}
{
  // Lost in the microtask between the presenter being ready and startGame
  // holding it: the sampler is the last thing the presenter makes.
  const world = makeWorld({ pipelineGated: true });
  const clock = installClock();
  const errors = [];
  const starting = startGame(world.canvas, "game.wasm", { onError: (e) => errors.push(e.message) }).then(
    () => "started",
    (e) => e.message
  );
  while (world.finishPipeline === null) {
    await new Promise((r) => setTimeout(r, 0));
  }
  const { device } = world;
  const createSampler = device.createSampler;
  device.createSampler = (descriptor) => {
    queueMicrotask(() => device.raise("fake early error"));
    return createSampler(descriptor);
  };
  world.finishPipeline();
  const message = await starting;
  check("lost GPU before the game starts: rejects the start, and onError is not called",
    message === "nish/page/frame: uncaptured WebGPU error: fake early error" && errors.length === 0 && clock.pending === null,
    `${message} ${JSON.stringify(errors)}`);
}

// --- Errors, aborts and options -----------------------------------------------

{
  const errors = [];
  const loader = {
    load: async (module, imports) => {
      const real = await import(pathToFileURL(path.join(dir, "game.mjs")).href);
      const g = await real.load(module, imports);
      return {
        ...g,
        step: () => {
          throw new Error("panic in step");
        },
      };
    },
  };
  const { game, clock, run } = await start({}, { loader, onError: (e) => errors.push(e) });
  const canvas = game.presenter.canvas;
  run(2);
  check("error: a throw from step reaches onError once", errors.length === 1 && errors[0].message === "panic in step",
    errors.map(String).join());
  check("error: the game has stopped", game.running === false && clock.pending === null);
  check("error: its listeners are gone", [...canvas.listeners.values()].every((l) => l.length === 0));
}
{
  const controller = new AbortController();
  const { game, clock } = await start({}, { signal: controller.signal });
  check("abort: a running game runs until its signal aborts", game.running === true);
  controller.abort();
  check("abort: then it stops", game.running === false && clock.pending === null);
}
{
  const before = fetched;
  const message = await refusal("game.wasm", { signal: AbortSignal.abort() });
  check("abort: an aborted signal rejects the start before any fetch", message !== null && /abort/i.test(message) && fetched === before,
    message);
}
{
  // Aborted while the browser is still answering whether it has a GPU, which it then refuses.
  const world = makeWorld({});
  const clock = installClock();
  const controller = new AbortController();
  let asked = false;
  globalThis.navigator.gpu.requestAdapter = async () => {
    asked = true;
    controller.abort();
    return null;
  };
  const error = await startGame(world.canvas, "game.wasm", { signal: controller.signal }).then(() => null, (e) => e);
  check("abort: a start aborted while the GPU is refused rejects with the abort, not the refusal",
    asked && error?.name === "AbortError" && error.reason === undefined && clock.pending === null, `${asked} ${error}`);
}
{
  const before = fetched;
  const bad = [
    await refusal("game.wasm", { stepsPerSecond: 0 }),
    await refusal("game.wasm", { keys: "ArrowLeft" }),
    await refusal("game.wasm", { touch: { zones: [{ x: 0, y: 0, width: 1, height: 1 }] } }),
    await refusal("game.wasm", { onError: "log" }),
    await refusal("game.wasm", { seed: 1.5 }),
    await refusal("game.wasm", { sound: true }),
  ];
  check("options: malformed ones reject before any fetch", bad.every((m) => m !== null) && fetched === before,
    `${JSON.stringify(bad)} ${fetched - before}`);
}
{
  const message = await refusal("game.bin");
  check("loader: a module URL not ending in .wasm needs a loader, and says so", message?.includes("loaderUrl") === true, message);
  const elsewhere = fs.mkdtempSync(path.join(os.tmpdir(), "game-page-"));
  fs.copyFileSync(path.join(dir, "game.wasm"), path.join(elsewhere, "module.bin"));
  const world = makeWorld({});
  installClock();
  const game = await startGame(world.canvas, pathToFileURL(path.join(elsewhere, "module.bin")), {
    loaderUrl: pathToFileURL(path.join(dir, "game.mjs")),
  });
  check("loader: loaderUrl names it", typeof game.module.step === "function" && game.running);
  game.stop();
  fs.rmSync(elsewhere, { recursive: true, force: true });
}

// --- A game with nish/host/socket's storage -----------------------------------

{
  // The starter with the four SOCKET_ pieces in the last bytes of its memory,
  // which it leaves unused, and the module's half played here: `init` asks to
  // connect, and a step sends one message once `say` is set.
  const made = [];
  class Socket {
    constructor(url) {
      this.url = url;
      this.sent = [];
      this.closes = 0;
      made.push(this);
    }
    send(data) {
      this.sent.push(Array.from(data));
    }
    close() {
      this.closes++;
    }
  }
  const seen = { atStep: [], say: false };
  const loader = {
    load: async (module, imports) => {
      const g = await real.load(module, imports);
      const base = g.memory.buffer.byteLength - 512;
      const layout = {
        ...g.layout,
        SOCKET_CTRL: { at: base, length: 8, stride: 4 },
        SOCKET_URL: { at: base + 64, length: 64, stride: 1 },
        SOCKET_OUT: { at: base + 128, length: 128, stride: 1 },
        SOCKET_IN: { at: base + 256, length: 128, stride: 1 },
      };
      const words = () => new Int32Array(g.memory.buffer, base, 8);
      const out = byteRingOver(g.memory, layout.SOCKET_OUT);
      return {
        ...g,
        layout,
        init: (seed) => {
          g.init(seed);
          new Uint8Array(g.memory.buffer, base + 64, 3).set([47, 119, 115]);
          words()[4] = 3;
          words()[0] = 1;
        },
        step: (ms) => {
          seen.atStep.push(`${made.length}:${words()[1]}`);
          if (seen.say) {
            seen.say = false;
            out.push(Uint8Array.of(9, 8, 7));
          }
          g.step(ms);
        },
      };
    },
  };
  const { game, run } = await start({}, {
    loader,
    maxStepsPerFrame: 1,
    socket: { WebSocket: Socket, url: "wss://page.test/play" },
  });
  run(2);
  check("socket: the page acts on a game's connect request before its first step, with the page's socket option",
    seen.atStep[0] === "1:1" && made.length === 1 && made[0].url === "wss://page.test/play",
    `${seen.atStep[0]} ${made.map((s) => s.url).join()}`);
  made[0].onopen?.({});
  // One more step and no further: a send the page made before a step, not
  // after it, would leave a step late.
  const stepped = seen.atStep.length;
  seen.say = true;
  for (let i = 0; i < 4 && seen.atStep.length === stepped; i++) {
    run(1);
  }
  check("socket: what a step sends leaves after that step, before the next",
    seen.atStep.length === stepped + 1 && JSON.stringify(made[0].sent) === "[[9,8,7]]",
    `${seen.atStep.length - stepped} ${JSON.stringify(made[0].sent)}`);
  const before = made[0].closes;
  game.stop();
  check("socket: stopping the game closes its socket", before === 0 && made[0].closes === 1, `${before} ${made[0].closes}`);
}

// --- What the home screen needs ----------------------------------------------

/** The width and height a PNG's header gives, as a manifest writes them. */
const sizeOf = (name) => {
  const png = fs.readFileSync(path.join(dir, name));
  return png.toString("latin1", 1, 4) === "PNG" ? `${png.readUInt32BE(16)}x${png.readUInt32BE(20)}` : "not a PNG";
};
{
  const page = fs.readFileSync(path.join(dir, "index.html"), "utf8");
  /** The attributes of the page's one tag that has `having`. */
  const tag = (having) => page.match(/<(?:meta|link|canvas)\b[^>]*>/g).filter((t) => t.includes(having)).join();
  check(
    "install: the page fits a phone's screen, names its colour, and leaves a finger on the canvas to the game",
    tag('name="viewport"').includes("width=device-width") &&
      /content="#[0-9a-f]{6}"/.test(tag('name="theme-color"')) &&
      /canvas \{[^}]*touch-action: none;/.test(page),
    page
  );
  const apple = /href="\.\/([^"]+)"/.exec(tag('rel="apple-touch-icon"'))?.[1];
  check("install: the icon an iPhone reads is in the build, 180 by 180", apple && sizeOf(apple) === "180x180", apple);
  const manifest = JSON.parse(
    fs.readFileSync(path.join(dir, /href="\.\/([^"]+)"/.exec(tag('rel="manifest"'))[1]), "utf8")
  );
  check(
    "install: the manifest works from any directory, full screen and either way up",
    manifest.start_url === "./" &&
      manifest.scope === "./" &&
      manifest.display === "fullscreen" &&
      manifest.display_override.join() === "fullscreen,standalone" &&
      manifest.orientation === "any",
    JSON.stringify(manifest)
  );
  const icons = manifest.icons.map((icon) => `${icon.sizes} ${sizeOf(icon.src)} ${icon.purpose ?? "any"}`);
  check(
    "install: its icons are the sizes it says, 192 and 512, and one is maskable",
    icons.join() === "192x192 192x192 any,512x512 512x512 any,512x512 512x512 maskable",
    icons.join()
  );
  const worker = fs.readFileSync(path.join(dir, "sw.js"), "utf8");
  const listed = JSON.parse(/^const FILES = (\[[^\]]*\])$/m.exec(worker)[1]);
  const built = fs
    .readdirSync(dir, { recursive: true })
    .filter((name) => fs.statSync(path.join(dir, name)).isFile())
    .filter((name) => name !== "sw.js" && !/(^|\/)\.|\.d\.ts$/.test(name))
    .map((name) => (name === "index.html" ? "./" : name));
  check(
    "install: the worker keeps every file the build wrote but the typings, and names the build by a hash",
    /^const BUILD = "[0-9a-f]{64}"$/m.test(worker) && listed.toSorted().join() === built.toSorted().join(),
    `${listed.toSorted().join()} against ${built.toSorted().join()}`
  );
}

await settle();
for (const line of results) {
  console.log(line);
}
console.log(`checks: ${results.length}`);
