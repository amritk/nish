// nish/page/gfx-worker: runs a nish/gfx game in a worker, so the page's own work
// never delays a frame. The worker runs page-gfx.mjs's startGfx, whole: the
// module, its loop, the GPU on an OffscreenCanvas and a WebTransport session. The
// page keeps what a worker may not do: input events, gamepads, the pointer lock,
// WebAudio and the canvas's size.
//
// Only the worker touches the module's memory. The page writes each input record
// into a channel, and the worker moves them into GFX_INPUT at the top of each
// frame. This file is both sides: the page imports it, and the worker it starts
// is this file again, told apart by its name.
import {
  canvasDeviceSize,
  createGfxInput,
  GFX_RUN_WAIT_EVENTS,
  listenForInput,
  modifiers,
  startGfx,
} from "./page-gfx.mjs";
import { ringOver } from "./page.mjs";

const WORKER_NAME = "nish-gfx-worker";
/** The words of one GFX_INPUT record: type, what, code, mods, action, x, y. */
const EVENT_WORDS = 7;
/** The records a channel holds; a power of two, so an index is a mask of a count. */
const CHANNEL_RECORDS = 256;
const HEAD = 0;
const TAIL = 1;
const ASLEEP = 2;
const HEADER = 3;
const PAD_WORDS = 16;
/** How long stop() waits for the worker to close its session and its device. */
const STOP_MS = 1000;

/** The records between two counts of a channel, held to what it can hold. */
const between = (tail, head) => Math.min(Math.max((tail - head) | 0, 0), CHANNEL_RECORDS);

/**
 * The page's end of a channel, as the `ring` createGfxInput writes to: a record
 * goes in whole at its last word, and a full channel answers no room, which is
 * what makes createGfxInput keep a release and send it again. Each count is this
 * side's own, so nothing the other side writes moves where a record lands.
 */
const producer = ({ taken, put, onFull }) => {
  const record = new Int32Array(EVENT_WORDS);
  let words = 0;
  let tail = 0;
  return {
    free() {
      const room = CHANNEL_RECORDS - between(tail, taken());
      if (room === 0) {
        onFull();
      }
      return room * EVENT_WORDS;
    },
    push(word) {
      record[words++] = word;
      if (words === EVENT_WORDS) {
        words = 0;
        put(record, tail);
        tail = (tail + 1) | 0;
      }
    },
  };
};

/** The words of a shared channel, or null on a page that is not cross-origin isolated. */
export const sharedWords = () =>
  globalThis.crossOriginIsolated === true && typeof globalThis.SharedArrayBuffer === "function"
    ? new Int32Array(new SharedArrayBuffer((HEADER + CHANNEL_RECORDS * EVENT_WORDS) * 4))
    : null;

/**
 * The page's end of the input channel: over `shared` when there is one, where a
 * message is sent only to wake a worker that waits, else a message a record.
 *
 * @param options - `shared` from `sharedWords`, `post(message)` to the worker, and `onFull()`, called when a record found no room
 * @returns the `ring` for createGfxInput, and `taken(count)` for the worker's word of how many records it has read
 */
export const inputSender = ({ shared, post, onFull = () => {} }) => {
  let read = 0;
  const put =
    shared === null
      ? (record) => post({ input: record.slice() })
      : (record, tail) => {
          shared.set(record, HEADER + (tail & (CHANNEL_RECORDS - 1)) * EVENT_WORDS);
          Atomics.store(shared, TAIL, (tail + 1) | 0);
          if (Atomics.exchange(shared, ASLEEP, 0) === 1) {
            post({ wake: true });
          }
        };
  return {
    ring: producer({ taken: shared === null ? () => read : () => Atomics.load(shared, HEAD), put, onFull }),
    taken(count) {
      read = count | 0;
    },
  };
};

/**
 * The worker's end of the input channel.
 *
 * @param shared - the page's shared words, or null for messages
 * @returns `receive(record)` for a message's record, `size()`, `read(ring)`
 *   which moves every whole record `ring` has room for and answers how many have
 *   ever been read, and `sleep()`, after which the next record sends a wake
 */
export const inputReceiver = (shared) => {
  const queue = [];
  let head = 0;
  const size = () => (shared === null ? queue.length : between(Atomics.load(shared, TAIL), head));
  return {
    size,
    receive(record) {
      if (record instanceof Int32Array && record.length === EVENT_WORDS && queue.length < CHANNEL_RECORDS) {
        queue.push(record);
      }
    },
    read(ring) {
      const count = Math.min(size(), Math.floor(ring.free() / EVENT_WORDS));
      for (let i = 0; i < count; i++) {
        const at = HEADER + (head & (CHANNEL_RECORDS - 1)) * EVENT_WORDS;
        for (let word = 0; word < EVENT_WORDS; word++) {
          ring.push(shared === null ? queue[i][word] : shared[at + word]);
        }
        head = (head + 1) | 0;
      }
      if (shared === null) {
        queue.splice(0, count);
      } else {
        Atomics.store(shared, HEAD, head);
      }
      return head;
    },
    sleep() {
      if (shared !== null) {
        Atomics.store(shared, ASLEEP, 1);
      }
    },
  };
};

/** The canvas's box and the page's ratio, which a worker can read neither of. */
const boxOf = (canvas, entry) => {
  const { width, height } = entry?.contentRect ?? canvas.getBoundingClientRect();
  const device = entry?.devicePixelContentBoxSize?.[0];
  return {
    width,
    height,
    ratio: globalThis.devicePixelRatio,
    device: device === undefined ? null : { inlineSize: device.inlineSize, blockSize: device.blockSize },
  };
};

const errorOf = ({ message, stack, ...rest }) => Object.assign(new Error(message), stack === undefined ? {} : { stack }, rest);

/**
 * Runs the game at `wasmUrl` in a worker, drawing on `canvas`, which is the
 * worker's from then on.
 *
 * @param canvas - a canvas with no context yet
 * @param wasmUrl - the module's URL, read against the page's base URL
 * @param options - `loaderUrl`, `powerPreference`, `maxPixelRatio`, `workers`, `orientation`, and `onError(error)` on the page
 * @returns `settings`, `running`, `request()` and `stop()`
 */
export const startGfxWorker = async (canvas, wasmUrl, options = {}) => {
  const base = globalThis.document?.baseURI ?? globalThis.location?.href;
  const absolute = (url) => (url === undefined ? undefined : new URL(String(url), base).href);
  const shared = options.channel === "message" ? null : sharedWords();
  // A canvas whose attributes size its box is pinned here, where the box is.
  const pinned = [canvas.style.width, canvas.style.height];
  canvasDeviceSize(canvas, canvas.width, canvas.height);
  const offscreen = canvas.transferControlToOffscreen();
  const worker = new Worker(new URL(import.meta.url), { type: "module", name: WORKER_NAME });
  const listeners = [];
  let running = false;
  let ended = false;
  let observer = null;
  let input = null;
  let look = null;
  let size = [canvas.width, canvas.height];
  const lock = new Int32Array(1);
  const rumble = new Int32Array(PAD_WORDS);
  const post = (message, transfer) => worker.postMessage(message, transfer);
  let pumping = false;
  const pump = () => {
    pumping = false;
    if (!ended && input !== null) {
      input.flush();
      look?.poll();
      input.pollPads();
      if (input.anyPad()) {
        pumpSoon();
      }
    }
  };
  // Runs while a pad is there to read, or a record waits for room.
  const pumpSoon = () => {
    if (!pumping) {
      pumping = true;
      globalThis.requestAnimationFrame(pump);
    }
  };
  const sender = inputSender({ shared, post, onFull: pumpSoon });
  const end = () => {
    running = false;
    ended = true;
    observer?.disconnect();
    for (const [target, type, f, opts] of listeners.splice(0)) {
      target.removeEventListener(type, f, opts);
    }
    look?.close();
    [canvas.style.width, canvas.style.height] = pinned;
  };
  const stop = () => {
    if (!ended) {
      end();
      post({ stop: true });
      setTimeout(() => worker.terminate(), STOP_MS);
    }
  };
  const fail = (error) => {
    if (!ended) {
      end();
      worker.terminate();
      if (typeof options.onError === "function") {
        options.onError(error);
      } else {
        console.error(error);
      }
    }
  };
  const started = await new Promise((resolve, reject) => {
    const refuse = (error) => {
      if (running) {
        fail(error);
      } else {
        end();
        worker.terminate();
        reject(error);
      }
    };
    worker.onerror = (e) => {
      e.preventDefault?.();
      refuse(new Error(`nish/page/gfx-worker: the worker failed: ${e.message ?? "it did not load"}`));
    };
    worker.onmessage = ({ data }) => {
      if (data.error !== undefined) {
        refuse(errorOf(data.error));
      } else if (data.stopped) {
        worker.terminate();
      } else if (data.started !== undefined) {
        running = true;
        resolve(data.started);
      } else if (!ended) {
        if (data.taken !== undefined) {
          sender.taken(data.taken);
        }
        if (data.size !== undefined) {
          size = data.size;
        }
        if (data.lock !== undefined) {
          lock[0] = data.lock;
          look?.after();
        }
        if (data.rumble !== undefined) {
          rumble.set(data.rumble.subarray(0, PAD_WORDS));
          input?.playRumble();
        }
      }
    };
    post(
      {
        start: {
          canvas: offscreen,
          shared,
          box: boxOf(canvas),
          wasmUrl: absolute(wasmUrl),
          loaderUrl: absolute(options.loaderUrl),
          base,
          powerPreference: options.powerPreference,
          maxPixelRatio: options.maxPixelRatio,
          workers: options.workers,
        },
      },
      [offscreen],
    );
  });
  input = createGfxInput({ ring: sender.ring, canvas, size: () => size, rumble: () => rumble });
  if (started.looks) {
    const { createGfxLook } = await import("./page-gfx-input.mjs");
    look = createGfxLook({
      canvas,
      lock: () => lock,
      orientation: options.orientation === true,
      push: input.push,
      keep: input.keep,
      modifiers,
      // Motion goes to the worker as it comes, not at the page's next frame.
      onEvent: () => look.poll(),
    });
  }
  const on = (target, type, f, opts) => {
    target.addEventListener(type, f, opts);
    listeners.push([target, type, f, opts]);
  };
  listenForInput({ on, canvas, input, look: look ?? undefined, fullscreen: started.settings.fullscreen });
  on(globalThis, "gamepadconnected", pumpSoon);
  pumpSoon();
  observer = new ResizeObserver((entries) => post({ box: boxOf(canvas, entries.at(-1)) }));
  try {
    observer.observe(canvas, { box: "device-pixel-content-box" });
  } catch {
    // A browser without device-pixel-content-box observes the CSS box.
    observer.observe(canvas);
  }
  return {
    settings: started.settings,
    get running() {
      return running;
    },
    request: () => post({ request: true }),
    stop,
  };
};

// ---- The worker's side. startGfx runs as it does on a page, so what it asks of
// a page is stood in for: the canvas's box, the ratio and the ResizeObserver.

/** A 60 Hz display's frame and a little more: past it, an animation frame is late. */
const OVERDUE_MS = 20;

/** Runs the game of the page's `start` message. */
const runGame = async (start) => {
  const { canvas } = start;
  const receiver = inputReceiver(start.shared);
  let box = start.box;
  let resized = () => {};
  let game = null;
  let module = null;
  let ring = { free: () => Number.MAX_SAFE_INTEGER, push: () => {} };
  let sentSize = "";
  let sentLock = 0;
  let sentTaken = 0;
  globalThis.devicePixelRatio = box.ratio;
  canvas.getBoundingClientRect = () => ({ left: 0, top: 0, width: box.width, height: box.height });
  globalThis.ResizeObserver = class {
    constructor(f) {
      resized = () =>
        f([{ contentRect: box, ...(box.device !== null && { devicePixelContentBoxSize: [box.device] }) }]);
    }
    observe() {}
    disconnect() {
      resized = () => {};
    }
  };
  const words = (name, count) => {
    const field = module.layout?.[name];
    return field?.length >= count ? new Int32Array(module.memory.buffer, field.at, count) : null;
  };
  const before = () => {
    // A loop that draws every frame reads the channel anyway.
    if (game !== null && game.settings.mode === GFX_RUN_WAIT_EVENTS) {
      receiver.sleep();
    }
    receiver.read(ring);
  };
  /** Sends what the frame left for the page, in one message and only when there is any. */
  const after = () => {
    const back = {};
    const size = `${canvas.width}x${canvas.height}`;
    if (size !== sentSize) {
      sentSize = size;
      back.size = [canvas.width, canvas.height];
    }
    const lock = words("GFX_POINTER_LOCK", 1)?.[0] ?? 0;
    if (lock !== sentLock) {
      sentLock = lock;
      back.lock = lock;
    }
    const pads = words("GFX_PAD_RUMBLE", PAD_WORDS);
    if (pads !== null && (pads[0] | pads[4] | pads[8] | pads[12]) !== 0) {
      back.rumble = pads.slice();
      pads[0] = pads[4] = pads[8] = pads[12] = 0;
    }
    const taken = receiver.read({ free: () => 0 });
    if (start.shared === null && taken !== sentTaken) {
      sentTaken = taken;
      back.taken = taken;
    }
    if (Object.keys(back).length > 0) {
      postMessage(back);
    }
    // What a full GFX_INPUT left behind goes in the next frame, once the game
    // has made room.
    if (receiver.size() > 0 && ring.free() >= EVENT_WORDS) {
      game?.request();
    }
  };
  // A browser holds a worker's animation frames while the GPU is behind, and lets
  // them go in pairs once it has caught up. So when the GPU finishes, a turn that
  // found it busy is taken again, and so is one whose frame is overdue.
  const next = globalThis.requestAnimationFrame.bind(globalThis);
  let waiting = null;
  let drew = false;
  let turned = 0;
  const turn = (now) => {
    const frame = waiting;
    if (frame === null) {
      return;
    }
    waiting = null;
    drew = false;
    turned = performance.now();
    before();
    frame(now);
    after();
  };
  globalThis.requestAnimationFrame = (frame) => {
    waiting = frame;
    return next((now) => waiting === frame && turn(now));
  };
  const { onSubmittedWorkDone } = GPUQueue.prototype;
  GPUQueue.prototype.onSubmittedWorkDone = function () {
    drew = true;
    const done = onSubmittedWorkDone.call(this);
    // Two turns of the microtask queue: the loop's own answer to `done` is first.
    done.then(() => Promise.resolve()).then(() => {
      const now = performance.now();
      if (!drew || now - turned > OVERDUE_MS) {
        turn(now);
      }
    });
    return done;
  };
  const loader = {
    async load(...given) {
      const { load } = await import(start.loaderUrl ?? start.wasmUrl.replace(/\.wasm(?=$|[?#])/, ".mjs"));
      module = await load(...given);
      if (module.layout?.GFX_INPUT !== undefined) {
        ring = ringOver(module.memory, module.layout.GFX_INPUT);
      }
      // startGfx would play these three itself, on what only a page has.
      const { GFX_AUDIO, GFX_POINTER_LOCK, GFX_PAD_RUMBLE, ...layout } = module.layout;
      return { ...module, layout };
    },
  };
  const wake = () => game?.request();
  const answer = {
    input(record) {
      receiver.receive(record);
      wake();
    },
    wake,
    request: wake,
    box(now) {
      box = now;
      globalThis.devicePixelRatio = box.ratio;
      resized();
    },
    stop() {
      game?.stop();
      postMessage({ stopped: true });
    },
  };
  globalThis.onmessage = ({ data }) => {
    for (const [name, value] of Object.entries(data)) {
      answer[name]?.(value);
    }
  };
  const fail = (e) =>
    postMessage({ error: { message: String(e?.message ?? e), stack: e?.stack, code: e?.code, reason: e?.reason, advice: e?.advice } });
  try {
    game = await startGfx(canvas, start.wasmUrl, {
      loader,
      powerPreference: start.powerPreference,
      maxPixelRatio: start.maxPixelRatio,
      workers: start.workers,
      base: start.base,
      onError: fail,
    });
    postMessage({ started: { settings: game.settings, looks: module.layout.GFX_POINTER_LOCK !== undefined } });
  } catch (e) {
    fail(e);
  }
};

if (globalThis.name === WORKER_NAME && typeof globalThis.document === "undefined") {
  globalThis.onmessage = ({ data }) => runGame(data.start);
}
