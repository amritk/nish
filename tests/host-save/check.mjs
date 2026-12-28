// Both halves of `nish/host/save` on a page against each other:
// tests/link/std_host_save_wasm32/page-game.ts built for wasm32 (its
// `game.wasm` and loader are in the directory named on the command line), and
// runtime/page-save.mjs's `attachSave` over a stand-in `localStorage` that can
// refuse. The first part plays the page by hand on the module's storage, so
// every answer of the Nish half is pinned without the page half; the rest drive
// the real pump, at the end through runtime/page-parts.mjs, as a page does. A
// browser's own storage is tests/gfx/checks/save.js's. Prints `ok <name>` or
// `not ok <name>\t<detail>` per check and `checks: <n>` at the end;
// tests/run.js's `host-save` section pins the count.
//
// `HOST_SAVE_MUTANT=<index>` runs it with that edit of mutant-list.mjs made to
// the file it names, and stops at the first check that fails.
import { readFileSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { fileOf, mutated } from "./mutant-list.mjs";

const runtime = new URL("../../runtime/", import.meta.url).href;
const mutant = process.env.HOST_SAVE_MUTANT;
/** Imports a file of `runtime/`, with the mutant made when it is the file's. An edited copy loads from its own text, so its imports are made absolute. */
const load = (file) => {
  if (mutant === undefined || fileOf(Number(mutant)) !== file) {
    return import(runtime + file);
  }
  const text = mutated(readFileSync(new URL(runtime + file), "utf8"), Number(mutant));
  return import(`data:text/javascript,${encodeURIComponent(text.replaceAll('import("./', `import("${runtime}`))}`);
};
const { attachSave } = await load("page-save.mjs");
const { loadParts } = await load("page-parts.mjs");

const dir = process.argv[2];
const loader = await import(pathToFileURL(path.join(dir, "game.mjs")).href);
const wasm = new WebAssembly.Module(readFileSync(path.join(dir, "game.wasm")));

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
// Under a mutant, what a taken-out guard lets escape is that guard's failure.
process.on("uncaughtException", (error) => {
  check("nothing throws out of a check", false, String(error));
  done();
});

const CLOSED = 0;
const OFF = 1;
const READY = 2;
const REFUSED = 3;
// The control words.
const REQUEST = 0;
const STATE = 1;
const LENGTH = 2;
const MOST = 16384;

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
/** The page going away. */
const leave = () => {
  for (const run of [...(listeners.get(phase("pagehide", false)) ?? [])]) {
    run({ type: "pagehide" });
  }
};

/** A stand-in `localStorage` over `kept`; `fails` names the calls that throw, and `sets` lists each store. */
const browser = (kept = {}) => {
  const seen = { kept: new Map(Object.entries(kept)), fails: new Set(), sets: [] };
  const refuse = (call) => {
    if (seen.fails.has(call)) {
      throw new DOMException(`${call} is refused`, "SecurityError");
    }
  };
  const storage = {
    getItem: (key) => {
      refuse("getItem");
      return seen.kept.get(key) ?? null;
    },
    setItem: (key, value) => {
      refuse("setItem");
      seen.sets.push(key);
      seen.kept.set(key, value);
    },
  };
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    get: () => {
      refuse("localStorage");
      return storage;
    },
  });
  return seen;
};

const utf8 = new TextEncoder();
/** A new module over the page's half, or over none when `name` is null; `seen` is the browser it runs in. */
const world = (name, seen = browser()) => {
  const game = loader.loadSync(wasm);
  /** Puts text, or bytes, where the module's calls read theirs; answers the length. */
  const put = (text) => {
    const bytes = typeof text === "string" ? utf8.encode(text) : text;
    game.views().storage.TEXT.set(bytes);
    return bytes.length;
  };
  const words = () => game.views().storage.SAVE_CTRL;
  return {
    game,
    seen,
    words,
    pump: name === null ? null : attachSave(game, name),
    // An exported boolean answers 0 or 1.
    open: (saved = "my-game") => game.openSave(put(saved)) === 1,
    write: (text) => game.writeSave(put(text)) === 1,
    read: () => {
      const length = game.readSave();
      return new TextDecoder("utf-8", { ignoreBOM: true }).decode(game.views().storage.TEXT.slice(0, length));
    },
  };
};

// ------------------------------------------------ the module, page by hand
{
  const { game, words, write, read } = world(null);
  eq("module: the states and the limit", [game.states(), game.most()], [3210, MOST]);
  eq("module: before saveOpen it is closed", [game.state(), read(), write("a"), [...words()]], [CLOSED, "", false, Array(8).fill(0)]);
  words()[STATE] = READY;
  words()[LENGTH] = 3;
  eq("module: whatever the page has said", [game.state(), read(), write("a")], [CLOSED, "", false]);
}
{
  const { game, words, open, write, read } = world(null);
  eq("module: with no page half, saveOpen is false and the save is off", [open(), game.state(), write("a"), read()], [false, OFF, false, ""]);
  eq("module: and nothing asks the page for a store", words()[REQUEST], 0);
}
{
  const { game, words, open, write, read } = world(null);
  words()[STATE] = READY;
  eq("module: a name that leaves its folder is refused", [open("../my-game"), game.state(), write("a")], [false, CLOSED, false]);
  eq("module: a second saveOpen answers what the first did", [open(), game.state(), read()], [false, CLOSED, ""]);
}
{
  const { game, words, open, write, read } = world(null);
  words()[STATE] = READY;
  game.views().storage.SAVE_TEXT.set(utf8.encode("level 3"));
  words()[LENGTH] = 7;
  eq("module: saveRead answers what the page put there", [open(), game.state(), read()], [true, READY, "level 3"]);
  eq("module: a second saveOpen changes nothing, a bad name included", [open(".."), game.state()], [true, READY]);
  eq("module: a write is a request and its length", [write("né"), [...words()].slice(0, 3)], [true, [1, READY, 3]]);
  eq("module: saveRead answers it at once", read(), "né");
  eq("module: a text past the limit is refused, and the old one stays", [write("a".repeat(MOST + 1)), read()], [false, "né"]);
  words()[STATE] = REFUSED;
  eq("module: a refused save still reads and takes a write", [game.state(), read(), write("b"), read()], [REFUSED, "né", true, "b"]);
  eq("module: a text of the limit is taken", [write("a".repeat(MOST)), read().length], [true, MOST]);
}

// ------------------------------------------------------------ the real pump
{
  const seen = browser({ "nish:tower": "level 3", "nish:my-game": "another game's", tower: "no key of ours" });
  const { game, open, read, write, words, pump } = world("tower", seen);
  eq("page: the save under the option's name is read before the game starts", [open(), read(), game.state()], [true, "level 3", READY]);
  eq("page: a write is taken, and not stored inside the call", [write("level 4"), seen.sets], [true, []]);
  pump.afterStep();
  eq("page: it is stored after the step", [seen.kept.get("nish:tower"), game.state()], ["level 4", READY]);
  pump.afterStep();
  eq("page: once", [seen.sets, words()[REQUEST]], [["nish:tower"], 0]);
  write("level 5");
  write("level 6");
  pump.afterStep();
  eq("page: two writes in one step are one store, of the last", [seen.sets.length, seen.kept.get("nish:tower")], [2, "level 6"]);
  eq("page: no other key is touched", [seen.kept.get("nish:my-game"), seen.kept.get("tower")], ["another game's", "no key of ours"]);
  pump.close();
  const next = world("tower", seen);
  eq("page: the next page reads it", [next.open(), next.read()], [true, "level 6"]);
  next.pump.close();
  const other = world("other", seen);
  eq("page: a page of another name does not", [other.open(), other.read()], [true, ""]);
  other.pump.close();
}
{
  const { open, write, pump, seen } = world("tower");
  open();
  write("");
  pump.afterStep();
  eq("page: an empty save is stored", [...seen.kept], [["nish:tower", ""]]);
  const text = "\uFEFF{\"é\": \"漢字 \u{1F600}\", \"zero\": \"\0\"}";
  write(text);
  pump.close();
  const next = world("tower", seen);
  next.open();
  eq("page: text beyond ASCII, a leading U+FEFF and a zero byte come back whole", next.read(), text);
  next.pump.close();
}

// ------------------------------------ the last save before a stop or a reload
for (const [ending, end] of [
  ["a stop", ({ pump }) => pump.close()],
  ["the page going away", leave],
]) {
  {
    const one = world("tower");
    one.open();
    one.write("in setup");
    end(one);
    eq(`last: a save made in setup is kept by ${ending}`, one.seen.kept.get("nish:tower"), "in setup");
    one.pump.close();
  }
  {
    const one = world("tower");
    one.open();
    one.pump.afterStep();
    // In a step with no `afterStep` after it, or while drawing: the page's half sees the same.
    one.write("last words");
    end(one);
    eq(`last: a save made after the last step is kept by ${ending}`, one.seen.kept.get("nish:tower"), "last words");
    end(one);
    eq(`last: and stored once by ${ending}`, one.seen.sets.length, 1);
    one.pump.close();
  }
}
{
  const { open, write, pump, seen } = world("tower");
  open();
  eq("last: a page listens for one event", listening(), 1);
  leave();
  write("back again");
  pump.afterStep();
  eq("last: a page that comes back goes on saving", seen.kept.get("nish:tower"), "back again");
  pump.close();
  eq("last: a stop takes the listener off", listening(), 0);
}

// ------------------------------------------------------ a browser that refuses
{
  const seen = browser();
  seen.fails.add("localStorage");
  const { game, open, write, pump } = world("tower", seen);
  eq("refused: blocked storage is no save, not an error", [open(), game.state(), write("a")], [false, OFF, false]);
  pump.afterStep();
  pump.close();
  eq("refused: and nothing listens", listening(), 0);
}
{
  const seen = browser({ "nish:tower": "level 3" });
  seen.fails.add("getItem");
  const { game, open, read } = world("tower", seen);
  eq("refused: so is storage that will not be read", [open(), game.state(), read()], [false, OFF, ""]);
}
{
  const seen = browser({ "nish:tower": "level 3" });
  const { game, open, read, write, pump } = world("tower", seen);
  open();
  seen.fails.add("setItem");
  write("level 4");
  pump.afterStep();
  eq("refused: a full store refuses the write", [game.state(), seen.kept.get("nish:tower"), read()], [REFUSED, "level 3", "level 4"]);
  pump.afterStep();
  eq("refused: a step with no write does not try again", game.state(), REFUSED);
  seen.fails.clear();
  pump.afterStep();
  eq("refused: nor once there is room", [game.state(), seen.sets], [REFUSED, []]);
  write("level 5");
  pump.afterStep();
  eq("refused: a later write is kept, and the save is ready again", [game.state(), seen.kept.get("nish:tower")], [READY, "level 5"]);
  pump.close();
}

// -------------------------------------------------- what a player may have put there
for (const [what, value] of [
  ["20,000 bytes", "a".repeat(20000)],
  ["one byte past the limit", "a".repeat(MOST + 1)],
  ["characters within the limit and bytes past it", "é".repeat(MOST / 2 + 1)],
]) {
  const { game, open, read, write, pump, seen } = world("tower", browser({ "nish:tower": value }));
  const { at, length } = game.layout.SAVE_TEXT;
  const beyond = (one) => new Uint8Array(one.memory.buffer).slice(at + length, at + length + 8192);
  eq(`edited: and nothing is written past the module's storage (${what})`, [...beyond(game)], [...beyond(world(null).game)]);
  eq(`edited: a value of ${what} reads as no save`, [open(), read(), game.state()], [true, "", READY]);
  write("a fresh start");
  pump.afterStep();
  eq(`edited: and is replaced by a write (${what})`, seen.kept.get("nish:tower"), "a fresh start");
  pump.close();
}
{
  const { open, read, pump } = world("tower", browser({ "nish:tower": "é".repeat(MOST / 2) }));
  open();
  eq("edited: one of exactly the limit is a save", read(), "é".repeat(MOST / 2));
  pump.close();
}

// ----------------------------------------------- what a module may have put there
{
  const { game, open, write, words, pump, seen } = world("tower", browser({ "nish:tower": "level 3" }));
  open();
  write(new Uint8Array([0x61, 0xff, 0x62]));
  pump.afterStep();
  eq("module's bytes: ones that are not UTF-8 are refused, not changed", [game.state(), seen.kept.get("nish:tower")], [REFUSED, "level 3"]);
  // Bytes that are text, so the length alone is what is refused.
  write("a".repeat(MOST));
  for (const length of [-1, MOST + 1, 2147483647]) {
    words()[REQUEST] = 1;
    words()[STATE] = READY;
    words()[LENGTH] = length;
    pump.afterStep();
    eq(`module's bytes: a length of ${length} stores nothing`, [words()[STATE], seen.kept.get("nish:tower")], [REFUSED, "level 3"]);
  }
  pump.close();
}
{
  // A threaded module's memory is shared, and a browser's TextDecoder refuses a view of one.
  const Native = globalThis.TextDecoder;
  globalThis.TextDecoder = class extends Native {
    decode(view) {
      if (view.buffer instanceof SharedArrayBuffer) {
        throw new TypeError("the provided ArrayBufferView value must not be shared");
      }
      return super.decode(view);
    }
  };
  const memory = new WebAssembly.Memory({ initial: 1, maximum: 1, shared: true });
  const layout = { SAVE_CTRL: { at: 0, length: 8 }, SAVE_TEXT: { at: 64, length: MOST } };
  const seen = browser({ "nish:tower": "level 3" });
  const pump = attachSave({ memory, layout }, "tower");
  const words = new Int32Array(memory.buffer, 0, 4);
  eq("shared memory: the save is read into it", [words[STATE], words[LENGTH]], [READY, 7]);
  new Uint8Array(memory.buffer).set(utf8.encode("level 4"), 64);
  words[REQUEST] = 1;
  pump.afterStep();
  eq("shared memory: its text is copied before it is decoded", [words[STATE], seen.kept.get("nish:tower")], [READY, "level 4"]);
  pump.close();
  globalThis.TextDecoder = Native;
}
{
  const { game, open, write, pump, seen } = world("tower");
  open();
  write("level 4");
  game.memory.grow(1);
  pump.afterStep();
  eq("grown memory: a save is stored from where it is now", [seen.kept.get("nish:tower"), game.state()], ["level 4", READY]);
  pump.close();
}

// ----------------------------------------------------- what it will not attach
{
  const { layout, memory } = world(null).game;
  const attach = (entries, name = "tower") => thrown(() => attachSave({ memory, layout: { ...layout, ...entries } }, name));
  const { at } = layout.SAVE_CTRL;
  const ctrl = "RangeError: nish: SAVE_CTRL is an Int32Array's layout entry of at least four words";
  eq("attach: a SAVE_CTRL too short is refused", attach({ SAVE_CTRL: { at, length: 3 } }), ctrl);
  eq(
    "attach: and one that is no words' place",
    [{ at: at + 1, length: 8 }, { at: -4, length: 8 }, { length: 8 }, 5].map((entry) => attach({ SAVE_CTRL: entry })),
    Array(4).fill(ctrl),
  );
  eq(
    "attach: SAVE_CTRL without its text is refused",
    attach({ SAVE_TEXT: undefined }),
    "Error: nish: the module has SAVE_CTRL but not SAVE_TEXT: build it with nish/host/save",
  );
  const start = layout.SAVE_TEXT.at;
  eq(
    "attach: storage too short is refused",
    [{ at: start, length: MOST - 1 }, { at: -1, length: MOST }, { at: 0.5, length: MOST }].map((entry) => attach({ SAVE_TEXT: entry })),
    Array(3).fill("RangeError: nish: SAVE_TEXT is a Uint8Array's layout entry of at least 16384 bytes"),
  );
  const name =
    "RangeError: nish: the page's `save` option is 1 to 64 lowercase letters, digits and `-`, starting with a letter or a digit, and not a Windows device name";
  // One list for both halves: `saveOpen` takes a name when the page's option does.
  const names = [
    ["a", true],
    ["7-up", true],
    ["a".repeat(64), true],
    ["con-1", true],
    ["com10", true],
    ["lpt", true],
    ["", false],
    ["a".repeat(65), false],
    ["-a", false],
    ["My-game", false],
    ["my_game", false],
    ["my game", false],
    ["../a", false],
    ["a/b", false],
    ["a.b", false],
    ["é", false],
    ["a\n", false],
    ["con", false],
    ["prn", false],
    ["aux", false],
    ["nul", false],
    ["com0", false],
    ["com9", false],
    ["lpt0", false],
    ["lpt9", false],
  ];
  for (const [text, ok] of names) {
    browser();
    const said = attach({}, text);
    const one = world(null);
    one.words()[STATE] = READY;
    eq(`attach: both halves ${ok ? "take" : "refuse"} the name ${JSON.stringify(text.length > 60 ? `${text.length} letters` : text)}`, [said, one.open(text)], [ok ? "none" : name, ok]);
  }
  eq("attach: a name that is no string is refused", [null, 5, ["a"]].map((value) => attach({}, value)), Array(3).fill(name));
}
listeners.clear();

{
  const { game, open } = world(null, browser({ "nish:undefined": "level 3" }));
  const pump = attachSave(game, undefined);
  eq("attach: with no name there is no save, whatever the browser holds", [open(), game.state(), listening()], [false, OFF, 0]);
  pump.afterStep();
  pump.close();
}

// ------------------------------------------------ the page's table of parts
{
  const seen = browser({ "nish:tower": "level 3" });
  const { game, open, read, write } = world(null, seen);
  const parts = await loadParts(game, { save: "tower" });
  eq("parts: a page attaches it by the module's storage, under its option", [open(), read()], [true, "level 3"]);
  parts.beforeStep();
  write("level 4");
  parts.afterStep();
  eq("parts: and stores after a step", seen.kept.get("nish:tower"), "level 4");
  write("level 5");
  parts.close();
  eq("parts: and at the stop", [seen.kept.get("nish:tower"), listening()], ["level 5", 0]);
}
{
  const seen = browser({ "nish:undefined": "level 3" });
  seen.fails.add("localStorage");
  const { game, open } = world(null, seen);
  const parts = await loadParts(game, {});
  eq("parts: a page with no option gives no save, and asks for no storage", [open(), game.state(), listening()], [false, OFF, 0]);
  seen.fails.clear();
  const { game: again, open: openAgain } = world(null, seen);
  await loadParts(again, {});
  eq("parts: nor when the browser has storage", [openAgain(), again.state()], [false, OFF]);
  parts.close();
}

done();
