// Both halves of `nish/host/device` against each other:
// tests/link/std_host_device_wasm32/page-game.ts built for wasm32 (its
// `game.wasm` and loader are in the directory named on the command line), and
// runtime/page-device.mjs's `attachDevice` calling a stand-in `navigator`
// whose `share` refuses outside a tap, as a browser's does. The first part
// plays the page by hand on the module's storage, so every answer of the Nish
// half is pinned without the page half; the rest drive the real pump, at the
// end through runtime/page-parts.mjs, as a page does. Prints `ok <name>` or
// `not ok <name>\t<detail>` per check and `checks: <n>` at the end;
// tests/run.js's `host-device` section pins the count.
//
// `HOST_DEVICE_MUTANT=<index>` runs it with that edit of mutant-list.mjs made
// to the file it names, and stops at the first check that fails.
import { readFileSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { fileOf, mutated } from "./mutant-list.mjs";

const runtime = new URL("../../runtime/", import.meta.url).href;
const mutant = process.env.HOST_DEVICE_MUTANT;
/** Imports a file of `runtime/`, with the mutant made when it is the file's. An edited copy loads from its own text, so its imports are made absolute. */
const load = (file) => {
  if (mutant === undefined || fileOf(Number(mutant)) !== file) {
    return import(runtime + file);
  }
  const text = mutated(readFileSync(new URL(runtime + file), "utf8"), Number(mutant));
  return import(`data:text/javascript,${encodeURIComponent(text.replaceAll('import("./', `import("${runtime}`))}`);
};
const { attachDevice } = await load("page-device.mjs");
const { loadParts } = await load("page-parts.mjs");

const dir = process.argv[2];
const loader = await import(pathToFileURL(path.join(dir, "game.mjs")).href);
const wasm = readFileSync(path.join(dir, "game.wasm"));

let count = 0;
let failed = 0;
const done = () => {
  console.log(`checks: ${count}`);
  process.exit(failed === 0 ? 0 : 1);
};
const check = (name, ok, detail = "") => {
  count++;
  console.log(ok ? `ok ${name}` : `not ok ${name}\t${detail}`);
  if (!ok) {
    failed++;
    if (mutant !== undefined) {
      done();
    }
  }
};
const eq = (name, got, want) => {
  const g = JSON.stringify(got);
  const w = JSON.stringify(want);
  check(name, g === w, `got ${g?.slice(0, 200)}, want ${w?.slice(0, 200)}`);
};
/** The name of what `run` throws, with its message; "none" when it returns. */
const thrown = (run) => {
  try {
    run();
    return "none";
  } catch (error) {
    return `${error.constructor.name}: ${error.message}`;
  }
};
/** Lets every promise already settled run what waits on it. */
const settle = () => new Promise((resolve) => setImmediate(resolve));

const IDLE = 0;
const WAITING = 1;
const SHARED = 2;
const CANCELLED = 3;
const UNSUPPORTED = 4;
// The control words.
const VIBRATE = 0;
const SHARE = 1;
const STATE = 2;
const TITLE_LENGTH = 3;
const TEXT_LENGTH = 4;

const HERE = "https://page.test/game/?seed=7#top";
globalThis.location = { href: HERE };

/** Every timer the pump set: `{ run, ms, cleared }`. No clock runs, so a check fires the one it means. */
const timers = [];
globalThis.setTimeout = (run, ms) => {
  timers.push({ run, ms, cleared: false });
  return timers.length;
};
globalThis.clearTimeout = (id) => {
  const timer = timers[id - 1];
  if (timer !== undefined) {
    timer.cleared = true;
  }
};
/** How many timers are still to fire. */
const running = () => timers.filter(({ cleared }) => !cleared).length;

/** Who listens on the window, by event and by phase: a browser takes a listener off only in the phase it was added for. */
const listeners = new Map();
const phase = (type, capture) => `${type} ${capture === true ? "capture" : "bubble"}`;
globalThis.addEventListener = (type, run, capture) => {
  const key = phase(type, capture);
  listeners.set(key, (listeners.get(key) ?? new Set()).add(run));
};
globalThis.removeEventListener = (type, run, capture) => {
  listeners.get(phase(type, capture))?.delete(run);
};
const listening = () => [...listeners.values()].reduce((sum, runs) => sum + runs.size, 0);

// Whether the browser is inside a tap, which one sheet uses up.
let tapped = false;
/** An event that the game's canvas keeps from bubbling, so only the capture phase sees it; `counts` is whether the browser takes it for a tap. */
const fire = (type, counts = true) => {
  tapped = counts;
  for (const run of [...(listeners.get(phase(type, true)) ?? [])]) {
    run({ type });
  }
  tapped = false;
};

/** A stand-in `navigator`: what it was asked, and each open sheet's `resolve` and `reject`. */
const phone = ({ vibrates = true, shares = true, allows = () => true, activation = true } = {}) => {
  const seen = { vibrated: [], tries: 0, sheets: [] };
  const navigator = {};
  if (vibrates) {
    navigator.vibrate = (ms) => {
      seen.vibrated.push(ms);
      return true;
    };
  }
  if (shares) {
    navigator.canShare = allows;
    navigator.share = (data) => {
      seen.tries++;
      if (!tapped) {
        return Promise.reject(new DOMException("Must be handling a user gesture", "NotAllowedError"));
      }
      tapped = false;
      return new Promise((resolve, reject) => {
        seen.sheets.push({ data, resolve, reject });
      });
    };
  }
  if (activation) {
    navigator.userActivation = {
      get isActive() {
        return tapped;
      },
    };
  }
  Object.defineProperty(globalThis, "navigator", { value: navigator, configurable: true });
  return seen;
};

/** The module on its own when `browser` is null, or with the pump over a stand-in browser. */
const world = (browser = {}) => {
  const game = loader.loadSync(wasm);
  const { layout, memory } = game;
  const seen = browser === null ? null : phone(browser);
  const pump = browser === null ? null : attachDevice(game);
  const words = () => new Int32Array(memory.buffer, layout.DEVICE_CTRL.at, layout.DEVICE_CTRL.length);
  const bytes = (name) => new Uint8Array(memory.buffer, layout[name].at, layout[name].length);
  const share = (title, text) => {
    const { written: from } = new TextEncoder().encodeInto(title, bytes("TEXT"));
    const { written: more } = new TextEncoder().encodeInto(text, bytes("TEXT").subarray(from));
    return game.share(from, from + more);
  };
  /** The step after a tap: the page acts on what the last one asked, inside the tap or not. */
  const step = (inTap = false) => {
    tapped = inTap;
    pump.beforeStep();
    tapped = false;
  };
  return { game, layout, memory, seen, pump, words, bytes, share, step };
};
const ascii = (bytes) => new TextDecoder().decode(bytes);

// A pump that throws where it should answer ends the run as a failed check, by name.
process.on("uncaughtException", (error) => {
  check("page: the checks ran to the end", false, error.message);
  done();
});

// ---------------------------------------------------------------- the module
{
  const { game, words, bytes, share } = world(null);
  eq("module: its states are the numbers the page writes", game.states(), Number(`${UNSUPPORTED}${CANCELLED}${SHARED}${WAITING}${IDLE}`));
  eq("module: starts idle", [game.state(), [...words()]], [IDLE, Array(8).fill(0)]);
  eq(
    "module: a vibration of 1 to 1,000 is its word",
    [1, 1000].map((ms) => [game.vibrate(ms), words()[VIBRATE]]),
    [
      [1, 1],
      [1, 1000],
    ],
  );
  eq(
    "module: any other is refused, and changes nothing",
    [0, -1, 1001, 2147483647, -2147483648].map((ms) => [game.vibrate(ms), words()[VIBRATE]]),
    Array(5).fill([0, 1000]),
  );
  eq("module: a title over 1,024 bytes is refused", [share("t".repeat(1025), ""), words()[SHARE], game.state()], [0, 0, IDLE]);
  eq("module: so is a text", [share("", "é".repeat(513)), words()[SHARE], game.state()], [0, 0, IDLE]);
  eq("module: 1,024 bytes of each are taken", [share("t".repeat(1024), "é".repeat(512)), [...words()].slice(1, 5)], [1, [1, 0, 1024, 1024]]);
  eq("module: it is waiting before the page has looked", game.state(), WAITING);
  eq(
    "module: another is refused then, and changes nothing the page reads",
    [share("two", "2"), [...words()].slice(3, 5), ascii(bytes("DEVICE_TITLE").subarray(0, 3))],
    [0, [1024, 1024], "ttt"],
  );
  words()[SHARE] = 0;
  words()[STATE] = WAITING;
  eq("module: and while the page works", [share("two", "2"), words()[SHARE]], [0, 0]);
  words()[STATE] = UNSUPPORTED;
  eq("module: and where there is no share sheet", [share("two", "2"), game.state()], [0, UNSUPPORTED]);
  const again = [SHARED, CANCELLED].map((state) => {
    words()[SHARE] = 0;
    words()[STATE] = state;
    return [game.state(), share("two", "2"), game.state()];
  });
  eq("module: one that ended can be followed by another", again, [
    [SHARED, 1, WAITING],
    [CANCELLED, 1, WAITING],
  ]);
  eq("module: a title and a text are their bytes and their lengths", [
    [...words()].slice(3, 5),
    ascii(bytes("DEVICE_TITLE").subarray(0, 3)),
    ascii(bytes("DEVICE_TEXT").subarray(0, 1)),
  ], [[3, 1], "two", "2"]);
}

// ----------------------------------------------------------------- vibration
{
  const { game, seen, step, words } = world();
  game.vibrate(40);
  step();
  eq("vibrate: a request reaches the phone", seen.vibrated, [40]);
  step();
  eq("vibrate: a request is taken once", seen.vibrated, [40]);
  game.vibrate(10);
  game.vibrate(20);
  step();
  eq("vibrate: two in one step are the last", seen.vibrated, [40, 20]);
  for (const ms of [-1, 1001, 2147483647, -2147483648]) {
    words()[VIBRATE] = ms;
    step();
  }
  eq("vibrate: a length the module's calls never write does nothing", [seen.vibrated, words()[VIBRATE]], [[40, 20], 0]);
}
{
  const { game, pump, words } = world({ vibrates: false });
  game.vibrate(40);
  eq("vibrate: a browser without it is let be", [thrown(pump.beforeStep), words()[VIBRATE]], ["none", 0]);
}

// --------------------------------------------------------- a share after a tap
{
  const { game, memory, seen, share, step, words, bytes } = world();
  share("Home run!", "I hit one 410 feet, <b>é</b>");
  step(true);
  step(true);
  eq("share: the request is taken once", [seen.tries, words()[SHARE]], [1, 0]);
  eq("share: the page's title, text and own address reach the browser", seen.sheets[0].data, {
    title: "Home run!",
    text: "I hit one 410 feet, <b>é</b>",
    url: HERE,
  });
  eq("share: it waits while the sheet is open, on no clock", [game.state(), running(), listening()], [WAITING, 0, 0]);
  words()[SHARE] = 1;
  step(true);
  eq("share: a request written over one under way is dropped", [seen.tries, game.state()], [1, WAITING]);
  memory.grow(1);
  seen.sheets[0].resolve();
  await settle();
  eq("share: a memory that grew while the sheet was open is written", game.state(), SHARED);

  share("two", "2");
  step(true);
  seen.sheets[1].reject(new DOMException("closed", "AbortError"));
  await settle();
  eq("share: a sheet the player closed reads cancelled", [game.state(), listening(), running()], [CANCELLED, 0, 0]);
  share("three", "3");
  step(true);
  seen.sheets[2].reject(new DOMException("no target", "DataError"));
  await settle();
  eq("share: and so does one that failed", game.state(), CANCELLED);

  globalThis.location = { href: "https://page.test/game/level/2" };
  share("", "");
  step(true);
  eq("share: the address is the page's when it is shared", seen.sheets[3].data, {
    title: "",
    text: "",
    url: "https://page.test/game/level/2",
  });
  globalThis.location = { href: HERE };
  seen.sheets[3].resolve();
  await settle();

  for (const request of [2, -1]) {
    words()[SHARE] = request;
    step(true);
  }
  eq("share: a request word it does not know is ignored", [seen.tries, words()[SHARE], game.state()], [4, 0, SHARED]);
  const bad = [];
  for (const [title, text] of [
    [1025, 0],
    [0, 1025],
    [-1, 0],
    [0, -1],
    [2147483647, 2147483647],
  ]) {
    words()[STATE] = IDLE;
    words()[TITLE_LENGTH] = title;
    words()[TEXT_LENGTH] = text;
    words()[SHARE] = 1;
    step(true);
    bad.push(game.state());
  }
  eq("share: a length past its storage is cancelled, and nothing is shared", [bad, seen.tries], [Array(5).fill(CANCELLED), 4]);
  bytes("DEVICE_TEXT").set([0x61, 0xff, 0x62]);
  words()[TITLE_LENGTH] = 0;
  words()[TEXT_LENGTH] = 3;
  words()[SHARE] = 1;
  const threw = thrown(() => step(true));
  eq("share: bytes that are no UTF-8 are replaced", [threw, seen.sheets[4]?.data.text], ["none", "a\ufffdb"]);
}
{
  // A browser's `TextDecoder` refuses a view of shared memory; Node's does not.
  const Real = globalThis.TextDecoder;
  globalThis.TextDecoder = class {
    decode(view) {
      if (view.buffer instanceof SharedArrayBuffer) {
        throw new TypeError("The provided Uint8Array value must not be shared.");
      }
      return new Real().decode(view);
    }
  };
  const memory = new WebAssembly.Memory({ initial: 1, maximum: 1, shared: true });
  const seen = phone();
  const pump = attachDevice({
    memory,
    layout: { DEVICE_CTRL: { at: 0, length: 8 }, DEVICE_TITLE: { at: 64, length: 1024 }, DEVICE_TEXT: { at: 1088, length: 1024 } },
  });
  new Uint8Array(memory.buffer).set([0x68, 0x69], 64);
  new Int32Array(memory.buffer).set([0, 1, 0, 2, 0]);
  tapped = true;
  const threw = thrown(pump.beforeStep);
  eq("share: a shared memory's text is copied before it is decoded", [threw, seen.sheets[0]?.data.title], ["none", "hi"]);
  globalThis.TextDecoder = Real;
}

// ---------------------------------------------------- a share that wants a tap
{
  const { game, seen, share, step } = world();
  share("Home run!", "410 feet");
  step();
  await settle();
  eq("tap: a share refused for want of a tap keeps waiting", [seen.tries, seen.sheets.length, game.state()], [1, 0, WAITING]);
  eq("tap: the wait is ten seconds", [running(), timers.at(-1)?.ms], [1, 10000]);
  eq("tap: another share is refused while it waits", share("two", "2"), 0);
  step();
  eq("tap: nothing is asked again without one", seen.tries, 1);
  fire("touchend", false);
  fire("keydown", false);
  eq("tap: an event the browser does not count as a tap spends nothing", [seen.tries, game.state()], [1, WAITING]);
  fire("touchend");
  fire("click");
  await settle();
  eq("tap: a touch and the click it causes open the sheet once", [seen.tries, seen.sheets.length, game.state()], [2, 1, WAITING]);
  eq("tap: it shares what was asked for", seen.sheets[0]?.data, { title: "Home run!", text: "410 feet", url: HERE });
  eq("tap: a tap in time stops the timer", [running(), listening()], [0, 0]);
  seen.sheets[0]?.resolve();
  await settle();
  eq("tap: and it ends as any share does", game.state(), SHARED);

  share("two", "2");
  step();
  await settle();
  timers.at(-1).cleared = true;
  timers.at(-1).run();
  eq("tap: none in ten seconds is cancelled", [game.state(), listening()], [CANCELLED, 0]);
  fire("click");
  eq("tap: and a later tap opens nothing", [seen.tries, seen.sheets.length], [3, 1]);
}
{
  const { game, seen, share, step } = world({ activation: false });
  share("Home run!", "410 feet");
  step();
  await settle();
  fire("click", false);
  await settle();
  eq("tap: a second refusal is the last", [seen.tries, game.state(), listening(), running()], [2, CANCELLED, 0, 0]);
}
{
  const { game, seen, share, step } = world({ activation: false });
  for (const type of ["touchend", "click", "keydown"]) {
    share("Home run!", type);
    step();
    await settle();
    fire(type);
    seen.sheets.at(-1)?.resolve();
    await settle();
  }
  eq("tap: a touch, a click and a key each count, with no userActivation to ask", [seen.sheets.map(({ data }) => data.text), game.state()], [
    ["touchend", "click", "keydown"],
    SHARED,
  ]);
}

// ------------------------------------------------------------ no share sheet
{
  const { game, seen, share, step, words } = world({ shares: false });
  eq("unsupported: a browser with no share sheet says so before the first step", [game.state(), share("a", "b")], [UNSUPPORTED, 0]);
  words()[STATE] = IDLE;
  words()[SHARE] = 1;
  step(true);
  await settle();
  eq("unsupported: a request written anyway is refused", [game.state(), seen.tries], [UNSUPPORTED, 0]);
  game.vibrate(40);
  step();
  eq("unsupported: and the phone still vibrates", seen.vibrated, [40]);
}
{
  const asked = [];
  const { game } = world({
    allows: (data) => {
      asked.push(data);
      return false;
    },
  });
  eq("unsupported: and so does one that will not let this page share", [game.state(), asked], [UNSUPPORTED, [{ url: HERE }]]);
}

// ------------------------------------------------------------------- closing
{
  const { game, pump, seen, share, step, words } = world();
  share("Home run!", "410 feet");
  step(true);
  pump.close();
  const before = [...words()];
  seen.sheets[0].resolve();
  await settle();
  eq("close: a sheet that ends afterwards writes nothing", [[...words()], game.state()], [before, WAITING]);
}
{
  const { pump, seen, share, step } = world();
  share("Home run!", "410 feet");
  step();
  await settle();
  pump.close();
  eq("close: nothing listens for a tap", [listening(), running()], [0, 0]);
  fire("click");
  eq("close: and a later tap opens nothing", seen.tries, 1);
}
{
  const { pump, share, step } = world();
  share("Home run!", "410 feet");
  step();
  pump.close();
  await settle();
  eq("close: a refusal that arrives afterwards waits for no tap", [listening(), running()], [0, 0]);
}

// ----------------------------------------------------- what it will not attach
{
  const { layout, memory } = world(null).game;
  const attach = (entries) => thrown(() => attachDevice({ memory, layout: { ...layout, ...entries } }));
  const { at } = layout.DEVICE_CTRL;
  const ctrl = "RangeError: nish: DEVICE_CTRL is an Int32Array's layout entry of at least five words";
  eq("attach: a DEVICE_CTRL too short is refused", attach({ DEVICE_CTRL: { at, length: 4 } }), ctrl);
  eq(
    "attach: and one that is no words' place",
    [{ at: at + 1, length: 8 }, { at: -4, length: 8 }, { length: 8 }, 5].map((entry) => attach({ DEVICE_CTRL: entry })),
    Array(4).fill(ctrl),
  );
  for (const name of ["DEVICE_TITLE", "DEVICE_TEXT"]) {
    eq(
      `attach: DEVICE_CTRL without its siblings is refused${name === "DEVICE_TEXT" ? ", the text too" : ""}`,
      attach({ [name]: undefined }),
      `Error: nish: the module has DEVICE_CTRL but not ${name}: build it with nish/host/device`,
    );
  }
  const start = layout.DEVICE_TITLE.at;
  eq(
    "attach: storage too short is refused",
    [{ at: start, length: 1023 }, { at: -1, length: 1024 }, { at: 0.5, length: 1024 }].map((entry) => attach({ DEVICE_TITLE: entry })),
    Array(3).fill("RangeError: nish: DEVICE_TITLE is a Uint8Array's layout entry of at least 1024 bytes"),
  );
}

// ------------------------------------------------ the page's table of parts
{
  const { game, words, share } = world(null);
  const seen = phone();
  const parts = await loadParts(game);
  game.vibrate(40);
  share("Home run!", "410 feet");
  parts.beforeStep();
  parts.afterStep();
  await settle();
  eq("parts: a page attaches it by the module's storage", [seen.vibrated, seen.tries, words()[STATE]], [[40], 1, WAITING]);
  parts.close();
  eq("parts: closing them stops the wait for a tap", [listening(), running()], [0, 0]);
}

done();
