// What tests/host-socket/e2e/check.mjs and bench.mjs share: the native echo
// server as a child process, and the two end-to-end games started by the real
// page runtimes (runtime/page-game.mjs and runtime/page-gfx.mjs) in Node. The
// WebSocket is Node's own, the socket pump is runtime/page-socket.mjs as each
// runtime attaches it, and the modules are the built wasm. What stands in for
// a browser is the canvas, the GPU and the animation-frame clock: `frame()`
// runs one display frame, and nothing runs between two calls of it.
import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { startGame } from "../../../runtime/page-game.mjs";
import { startGfx } from "../../../runtime/page-gfx.mjs";
import { fakeDevice } from "../../gfx/checks/web.js";
import { installClock, World } from "../../page-frame/fakes.mjs";

/** nish/host/socket's states, as `socketState()` answers them. */
export const OPEN = 2;
export const CLOSED = 4;

const FRAME_MS = 1000 / 60;

/**
 * Starts the echo server at `file` and answers its port, a `quit()` that asks
 * it to exit and resolves to its exit status, and a `kill()`. The server
 * prints its port as its first line.
 */
export const startServer = (file) =>
  new Promise((resolve, reject) => {
    const child = spawn(file, [], { stdio: ["ignore", "pipe", "inherit"] });
    const exited = new Promise((done) => child.on("exit", (code, signal) => done(code ?? signal)));
    let text = "";
    // A server that stays up and prints no port is killed, so no caller waits on it for ever.
    const silent = setTimeout(() => {
      child.kill("SIGKILL");
      reject(new Error("the echo server printed no port in 10 s"));
    }, 10000);
    exited.then(() => clearTimeout(silent));
    child.on("error", reject);
    exited.then((status) => reject(new Error(`the echo server exited with ${status} before printing its port`)));
    child.stdout.on("data", (chunk) => {
      text += chunk;
      const line = /^(\d+)\n/.exec(text);
      if (line !== null) {
        clearTimeout(silent);
        const port = Number(line[1]);
        // The quit order (a binary message FF 03), from a socket of the caller's own.
        const quit = async () => {
          const last = new WebSocket(`ws://127.0.0.1:${port}/ws`);
          await new Promise((opened, refused) => {
            last.onopen = opened;
            last.onerror = () => refused(new Error("the socket for the quit order did not open"));
          });
          last.send(Uint8Array.of(0xff, 3));
          return exited;
        };
        resolve({ port, exited, quit, kill: () => child.kill("SIGKILL") });
      }
    });
  });

/**
 * Makes the page's globals for a page served from `http://127.0.0.1:<port>/`:
 * its location, which a module's `/ws` is read against, and a `fetch` that
 * reads a module's file.
 */
export const installPage = (port) => {
  globalThis.location = { href: `http://127.0.0.1:${port}/`, search: "" };
  globalThis.fetch = async (url) =>
    new Response(fs.readFileSync(fileURLToPath(url)), { headers: { "content-type": "application/wasm" } });
  globalThis.addEventListener = () => {};
  globalThis.removeEventListener = () => {};
  globalThis.devicePixelRatio = 1;
  globalThis.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
  globalThis.ResizeObserver = class {
    observe() {}
    disconnect() {}
  };
};

/** The page a running module is driven through, whichever runtime started it. */
const page = (name, module, frame, stop) => ({
  name,
  module,
  frame,
  stop,
  /** The module's scratch bytes: `n` of them from `at`. */
  scratch: (at, n) => new Uint8Array(module.memory.buffer, module.layout.SCRATCH.at + at, n),
});

/** game.wasm in `dir`, started by nish/page/game on a canvas with no GPU. */
export const startGamePage = async (dir) => {
  const world = new World({ gpu: false, contexts: ["2d"] }).install();
  const proto = Object.getPrototypeOf(world.canvas);
  proto.getBoundingClientRect ??= () => ({ left: 0, top: 0, width: 16, height: 16 });
  proto.focus ??= () => {};
  proto.hasAttribute ??= () => true;
  proto.setAttribute ??= () => {};
  world.canvas.style ??= {};
  const make = world.document.createElement;
  world.document.createElement = (tag) => Object.assign(make(tag), { style: {} });
  world.document.visibilityState = "visible";
  world.document.addEventListener = () => {};
  world.document.removeEventListener = () => {};
  globalThis.document = world.document;
  const clock = installClock();
  let now = 0;
  clock.tick(now);
  const failures = [];
  const game = await startGame(world.canvas, pathToFileURL(path.join(dir, "game.wasm")).href, {
    seed: 7,
    sound: false,
    touch: false,
    onError: (e) => failures.push(e),
  });
  const frame = () => {
    if (failures.length > 0) {
      throw failures[0];
    }
    now += FRAME_MS;
    clock.tick(now);
  };
  return page("page-game", game.module, frame, () => {
    game.stop();
    globalThis.document = undefined;
  });
};

/** main.wasm in `dir`, started by nish/page/gfx on a stand-in GPU device. */
export const startGfxPage = async (dir) => {
  const frames = [];
  globalThis.requestAnimationFrame = (f) => {
    frames.push(f);
    return frames.length;
  };
  globalThis.cancelAnimationFrame = () => {};
  const device = fakeDevice();
  // The loop waits on each frame it hands the GPU; this one is done at once.
  device.queue.onSubmittedWorkDone = () => Promise.resolve();
  const gpu = {
    requestAdapter: async () => ({ requestDevice: async () => device }),
    getPreferredCanvasFormat: () => "rgba8unorm",
  };
  const context = { configure: () => {}, getCurrentTexture: () => ({ createView: () => ({}) }) };
  const canvas = {
    width: 16,
    height: 16,
    tabIndex: 0,
    style: { width: "", height: "" },
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 16, height: 16 }),
    getContext: () => context,
    addEventListener() {},
    removeEventListener() {},
  };
  const failures = [];
  // The generated loader, kept so the module it instantiates can be driven:
  // startGfx hands back the running game, not its exports.
  const generated = await import(pathToFileURL(path.join(dir, "main.mjs")).href);
  let module = null;
  const running = await startGfx(canvas, pathToFileURL(path.join(dir, "main.wasm")).href, {
    loader: {
      load: async (source, imports) => {
        module = await generated.load(source, imports);
        return module;
      },
    },
    gpu,
    workers: 0,
    onError: (e) => failures.push(e),
  });
  let turn = 0;
  const frame = () => {
    if (failures.length > 0) {
      throw failures[0];
    }
    for (const f of frames.splice(0)) {
      f(1000 + turn++ * FRAME_MS);
    }
  };
  return page("page-gfx", module, frame, () => running.stop());
};

/**
 * Runs display frames, yielding to the event loop between them so the real
 * socket's events arrive, until `done()` answers true. False after `ms`.
 */
// Under a mutant (mutants.mjs) most waits are meant to run out, so they are
// short: an echo over loopback lands in milliseconds.
const WAIT_MS = process.env.HOST_SOCKET_E2E_MUTANT === undefined ? 10000 : 3000;
export const until = async (running, done, ms = WAIT_MS) => {
  const end = Date.now() + ms;
  while (true) {
    running.frame();
    if (done()) {
      return true;
    }
    if (Date.now() > end) {
      return false;
    }
    await new Promise((r) => setTimeout(r, 1));
  }
};
