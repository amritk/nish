// nish/page/gfx-worker: runs a nish/gfx game in a worker, so the page's own work
// never delays a frame. The worker runs page-gfx.mjs's startGfx, whole: the
// module, its loop, the GPU on an OffscreenCanvas and a WebTransport session. The
// page keeps what a worker may not do: input events, gamepads, the pointer lock,
// WebAudio and the canvas's size.
//
// Only the worker touches the module's memory. The page writes each input record
// into a channel of messages, and the worker moves them into GFX_INPUT at the top
// of each frame; what a frame leaves for the page goes back in one message. The
// messages are postMessage's, so a page needs no cross-origin isolation. This file
// is both sides: the page imports it, and the worker it starts is this file again,
// told apart by its name.
import {
  canvasDeviceSize,
  createGfxInput,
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
const PAD_WORDS = 16;
/** How long stop() waits for the worker to close its session and its device. */
const STOP_MS = 1000;
// std/gfx/audio.ts's tables, as page-gfx-audio.mjs reads them.
const AUDIO_SOUNDS = 0;
const AUDIO_SAMPLES = 1;
const AUDIO_MUTED = 2;
const AUDIO_LOADED = 6;
const AUDIO_LOWERED = 8;
const AUDIO_VOICE_WORDS = 10;

/**
 * The page's end of the input channel: a message a record, and never more than
 * the worker has room for.
 *
 * @param options - `post(message)` to the worker, and `onFull()`, called when there was no room
 * @returns the `ring` createGfxInput writes to, which answers no room when the
 *   channel is full so that createGfxInput keeps a release and sends it again,
 *   and `taken(count)` for the worker's word of how many records it has read
 */
export const inputSender = ({ post, onFull = () => {} }) => {
  const record = new Int32Array(EVENT_WORDS);
  let words = 0;
  let sent = 0;
  let read = 0;
  return {
    ring: {
      free() {
        const room = CHANNEL_RECORDS - (sent - read);
        if (room === 0) {
          onFull();
        }
        return room * EVENT_WORDS;
      },
      push(word) {
        record[words++] = word;
        if (words === EVENT_WORDS) {
          words = 0;
          sent += 1;
          post({ input: record.slice() });
        }
      },
    },
    taken(count) {
      // Held to what was sent, so no answer makes more room than there is.
      if (count > read && count <= sent) {
        read = count;
      }
    },
  };
};

/**
 * The worker's end of the input channel.
 *
 * @returns `receive(record)` for a message's record, `size()`, and `read(ring)`,
 *   which moves every whole record `ring` has room for and answers how many have
 *   ever been read
 */
export const inputReceiver = () => {
  const queue = [];
  let taken = 0;
  return {
    size: () => queue.length,
    receive(record) {
      if (record instanceof Int32Array && record.length === EVENT_WORDS && queue.length < CHANNEL_RECORDS) {
        queue.push(record);
      }
    },
    read(ring) {
      const count = Math.min(queue.length, Math.floor(ring.free() / EVENT_WORDS));
      for (const record of queue.splice(0, count)) {
        for (const word of record) {
          ring.push(word);
        }
      }
      taken += count;
      return taken;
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

/** page-gfx-audio.mjs, on whichever side asks. */
const audioFile = () => import("./page-gfx-audio.mjs");

/**
 * The page's sounds: page-gfx-audio.mjs's player over the copies of the voice
 * tables the worker sends. `told(running)` hears whether a sound would be heard,
 * which is what the game's count of silent plays asks.
 */
const createSounds = async (told) => {
  const { createGfxAudio } = await audioFile();
  let tables;
  const Context = function () {
    const made = new (globalThis.AudioContext ?? globalThis.webkitAudioContext)();
    made.onstatechange = () => {
      told(made.state === "running");
    };
    return made;
  };
  const audio = createGfxAudio({ storage: () => tables, Context });
  return {
    unlock: audio.unlock,
    close: audio.close,
    play(sent) {
      tables = { ...tables, ...sent };
      audio.play();
    },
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
  if (typeof canvas.transferControlToOffscreen !== "function") {
    throw new Error("nish/page/gfx-worker: this browser cannot draw a canvas from a worker; use startGfx");
  }
  // A canvas whose attributes size its box is pinned here, where the box is.
  const pinned = [canvas.style.width, canvas.style.height];
  canvasDeviceSize(canvas, canvas.width, canvas.height);
  let offscreen;
  try {
    offscreen = canvas.transferControlToOffscreen();
  } catch (e) {
    [canvas.style.width, canvas.style.height] = pinned;
    throw e;
  }
  const worker = new Worker(new URL(import.meta.url), { type: "module", name: WORKER_NAME });
  const listeners = [];
  let running = false;
  let ended = false;
  let observer = null;
  let input = null;
  let look = null;
  let sounds = null;
  // What the worker sent before the player was there.
  let heard = {};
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
        // A pad press is a gesture too, as startGfx has it.
        if (Array.from(globalThis.navigator.getGamepads()).some((pad) => pad?.buttons.some((b) => b.pressed))) {
          sounds?.unlock();
        }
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
  const sender = inputSender({ post, onFull: pumpSoon });
  const end = () => {
    running = false;
    ended = true;
    observer?.disconnect();
    for (const [target, type, f, opts] of listeners.splice(0)) {
      target.removeEventListener(type, f, opts);
    }
    look?.close();
    sounds?.close();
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
        if (data.sounds !== undefined) {
          heard = { ...heard, ...data.sounds };
          sounds?.play(heard);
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
  try {
    [look, sounds] = await Promise.all([
      started.looks
        ? import("./page-gfx-input.mjs").then(({ createGfxLook }) =>
            createGfxLook({
              canvas,
              lock: () => lock,
              orientation: options.orientation === true,
              push: input.push,
              keep: input.keep,
              modifiers,
              // Motion goes to the worker as it comes, not at the page's next frame.
              onEvent: () => look?.poll(),
            }),
          )
        : null,
      started.sounds ? createSounds((audible) => post({ audible })) : null,
    ]);
  } catch (e) {
    end();
    worker.terminate();
    throw e;
  }
  const on = (target, type, f, opts) => {
    target.addEventListener(type, f, opts);
    listeners.push([target, type, f, opts]);
  };
  // A worker that failed while the page's halves loaded has ended the game.
  if (ended) {
    look?.close();
    sounds?.close();
  } else {
    sounds?.play(heard);
    listenForInput({
      on,
      canvas,
      input,
      look: look ?? undefined,
      audio: sounds ?? undefined,
      fullscreen: started.settings.fullscreen,
    });
    on(globalThis, "gamepadconnected", pumpSoon);
    pumpSoon();
    observer = new ResizeObserver((entries) => post({ box: boxOf(canvas, entries.at(-1)) }));
    try {
      observer.observe(canvas, { box: "device-pixel-content-box" });
    } catch {
      // A browser without device-pixel-content-box observes the CSS box.
      observer.observe(canvas);
    }
    if (canvas.tabIndex < 0) {
      canvas.tabIndex = 0;
    }
    canvas.focus({ preventScroll: true });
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

/** An AudioContext that plays nothing: `state()` is the page's own context's. */
const silent = (state) => {
  const node = () => ({
    gain: {},
    Q: {},
    pan: {},
    frequency: {},
    playbackRate: {},
    connect() {},
    disconnect() {},
    start() {},
    stop() {},
    copyToChannel() {},
  });
  return class {
    get state() {
      return state();
    }
    createWaveShaper = node;
    createGain = node;
    createBiquadFilter = node;
    createStereoPanner = node;
    createBufferSource = node;
    createBuffer = node;
  };
};

/**
 * The worker's sounds. page-gfx-audio.mjs keeps the module's voice tables here,
 * over a context that plays nothing, so a voice is freed and a play counted as
 * they are on a page. `turn()` runs it, and answers copies of the tables as they
 * were before it when they hold something the page has to hear, else undefined.
 */
const createVoices = async (storage, audible) => {
  const { createGfxAudio } = await audioFile();
  const audio = createGfxAudio({ storage, Context: silent(() => (audible() ? "running" : "suspended")) });
  audio.unlock();
  let level = "";
  const asks = (table) => {
    for (let at = 0; at + AUDIO_VOICE_WORDS <= table.length; at += AUDIO_VOICE_WORDS) {
      const seq = table[at];
      if (table[at + 6] !== seq || (table[at + 4] === seq && table[at + 7] !== seq)) {
        return true;
      }
    }
    return false;
  };
  return {
    turn() {
      const { GFX_AUDIO, GFX_VOICE_TABLE, GFX_SOUND_TABLE, GFX_SOUND_POOL } = storage();
      let sent;
      const now = `${GFX_AUDIO[AUDIO_MUTED]} ${GFX_AUDIO[AUDIO_LOWERED]}`;
      const added = GFX_AUDIO[AUDIO_SOUNDS] !== GFX_AUDIO[AUDIO_LOADED];
      if (added || now !== level || asks(GFX_VOICE_TABLE)) {
        level = now;
        sent = { GFX_AUDIO: GFX_AUDIO.slice(), GFX_VOICE_TABLE: GFX_VOICE_TABLE.slice() };
        if (added) {
          sent.GFX_SOUND_TABLE = GFX_SOUND_TABLE.slice();
          sent.GFX_SOUND_POOL = GFX_SOUND_POOL.slice(0, GFX_AUDIO[AUDIO_SAMPLES]);
        }
      }
      audio.play();
      return sent;
    },
  };
};

/** Runs the game of the page's `start` message. */
const runGame = async (start) => {
  const { canvas } = start;
  const receiver = inputReceiver();
  let box = start.box;
  let resized = () => {};
  let game = null;
  let module = null;
  let ring = { free: () => Number.MAX_SAFE_INTEGER, push: () => {} };
  let sentSize = "";
  let sentLock = 0;
  let sentTaken = 0;
  let voices = null;
  let sounds;
  let audible = false;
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
    receiver.read(ring);
    sounds = voices?.turn();
  };
  /** Sends what the frame left for the page, in one message and only when there is any. */
  const after = () => {
    const back = sounds === undefined ? {} : { sounds };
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
    if (taken !== sentTaken) {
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
  // Without WebGPU, startGfx says so itself.
  const queue = globalThis.GPUQueue?.prototype;
  const workDone = queue?.onSubmittedWorkDone;
  if (workDone !== undefined) {
    queue.onSubmittedWorkDone = function () {
      drew = true;
      const done = workDone.call(this);
      const again = () => {
        const now = performance.now();
        if (!drew || now - turned > OVERDUE_MS) {
          turn(now);
        }
      };
      // Two turns of the microtask queue: the loop's own answer to `done` is
      // first. A failed `done` is the loop's to report.
      done.then(() => Promise.resolve()).then(again, () => {});
      return done;
    };
  }
  const loader = {
    async load(...given) {
      const { load } = await import(start.loaderUrl ?? start.wasmUrl.replace(/\.wasm(?=$|[?#])/, ".mjs"));
      module = await load(...given);
      if (module.layout?.GFX_INPUT !== undefined) {
        ring = ringOver(module.memory, module.layout.GFX_INPUT);
      }
      if (module.layout?.GFX_AUDIO !== undefined) {
        voices = await createVoices(
          () => module.views().storage,
          () => audible,
        );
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
    request: wake,
    audible(running) {
      audible = running;
    },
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
    const { GFX_POINTER_LOCK: looks, GFX_AUDIO: plays } = module.layout;
    postMessage({ started: { settings: game.settings, looks: looks !== undefined, sounds: plays !== undefined } });
  } catch (e) {
    fail(e);
  }
};

if (globalThis.name === WORKER_NAME && typeof globalThis.document === "undefined") {
  globalThis.onmessage = ({ data }) => runGame(data.start);
}
