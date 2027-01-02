// Run by the web_signals_store section of tests/suite/wasm.js in a copy of this
// directory with its packages installed: `node drive.mjs <nish compiler>`.
// Serves, loads on the server and builds the page of src/ with nish/vite, then
// mounts a component of each framework against the build. Each check is one
// line of output, a JSON `[name, ok, detail]`.
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { setFlagsFromString } from "node:v8";
import { runInNewContext } from "node:vm";
import { gzipSync } from "node:zlib";
import { Window } from "happy-dom";
import { compile } from "svelte/compiler";
import { build, createServer } from "vite";
import nish from "nish/vite";

const here = import.meta.dirname;
const same = (name, got, want) => {
  const [g, w] = [JSON.stringify(got), JSON.stringify(want)];
  console.log(JSON.stringify([name, g === w, `got ${g}, want ${w}`]));
};

const thrown = (step) => {
  try {
    step();
    return "nothing";
  } catch (error) {
    return error.message;
  }
};

const svelte = {
  name: "svelte-compile",
  transform(code, id) {
    return id.endsWith(".svelte") ? compile(code, { filename: id, generate: "client" }).js : null;
  },
};
const config = () => ({
  root: here,
  configFile: false,
  logLevel: "error",
  plugins: [nish({ compiler: process.argv[2], entries: ["src/todos.ts", "src/kinds.ts"] }), svelte],
});

const server = await createServer({
  ...config(),
  appType: "custom",
  server: { middlewareMode: true, ws: false },
  optimizeDeps: { noDiscovery: true },
});
try {
  const served = await server.transformRequest("/src/todos.ts");
  same("vite serve gives a store-class entry as wasm", /__nishLoadSync\(__nishBytes/.test(served?.code), true);
  const loaded = await server.ssrLoadModule("/src/server.mjs");
  loaded.shared.add("Buy milk");
  same("a server-side load gives a working module-level store", loaded.shared.items.value, [
    { id: 1, text: "Buy milk", done: false },
  ]);
  same(
    "a server render shows the items of a store of its own",
    [loaded.renderPage(["Buy bread", "Sweep"]), loaded.renderPage([]), loaded.shared.left.value],
    ["<ul><li>Buy bread</li><li>Sweep</li></ul>", "<ul></ul>", 1],
  );
  const entryStore = { count: () => 1, version: () => 0, subscribe: () => () => {} };
  const withValue = { ...entryStore, value: () => 1 };
  for (const [framework, hook] of Object.entries(loaded.readerless)) {
    same(
      `${framework}: the hook reads a signal, and refuses an entry's store given without a reader`,
      [hook(loaded.shared.left), thrown(() => hook(entryStore)), thrown(() => hook(withValue))],
      [framework === "react" ? "1" : 1, "read is not a function", "read is not a function"],
    );
  }
} finally {
  await server.close();
}

await build({
  ...config(),
  build: { outDir: "dist", lib: { entry: "src/page.mjs", formats: ["es"], fileName: () => "page.mjs" } },
  define: { "process.env.NODE_ENV": '"production"' },
});

/** `nish/store` alone as a page's build holds it, which the suite holds to a ceiling. */
const alone = await build({
  configFile: false,
  logLevel: "error",
  build: {
    write: false,
    minify: true,
    modulePreload: false,
    rolldownOptions: {
      input: fileURLToPath(import.meta.resolve("nish/store")),
      preserveEntrySignatures: "strict",
      output: { format: "es" },
    },
  },
});
const [{ code }] = alone.output;
console.log(JSON.stringify({ storeBytes: [Buffer.byteLength(code), gzipSync(code, { level: 9 }).length] }));

const window = new Window();
for (const name of ["document", "Node", "Element", "HTMLElement", "Text", "Comment", "DocumentFragment", "SVGElement", "Event"]) {
  globalThis[name] = window[name];
}
for (const name of ["HTMLIFrameElement", "HTMLMediaElement", "HTMLInputElement", "ShadowRoot", "MutationObserver"]) {
  globalThis[name] ??= window[name];
}
globalThis.window = window;

let instances = 0;
WebAssembly.Instance = new Proxy(WebAssembly.Instance, {
  construct(target, args) {
    instances++;
    return new target(...args);
  },
});

const { createStore, mounts, Shelf, Todos } = await import(pathToFileURL(path.join(here, "dist", "page.mjs")).href);
/** Every framework here renders a change in a microtask or a task queued before this one. */
const settled = () => new Promise((resolve) => setTimeout(resolve, 5));
const one = createStore(Todos);
const two = createStore(Todos);
one.add("Buy milk");
two.add("Sweep");
two.add("Mop");
same("two stores hold separate lists", [one.items.value.length, two.items.value.length], [1, 2]);
two.dispose();
one.add("Buy bread");
same("disposing one store leaves the other working", one.items.value.map((t) => t.text), ["Buy milk", "Buy bread"]);
same("a disposed store's signal refuses a read", thrown(() => two.items.value), "Todos: this store was disposed");
same("the two entries have one wasm instance each, whatever the stores", instances, 2);

const before = one.items.value;
const told = [];
const stop = one.items.subscribe((items) => told.push(items.length));
same("subscribe calls back at once", told, [2]);
one.rename(1, "Buy oat milk");
const after = one.items.value;
same("a list keeps its array until it changes", [after === before, after === one.items.value], [false, true]);
same("an unchanged item is the same object in the new array", [after[0] === before[0], after[1] === before[1]], [false, true]);
same("the array given before a change still holds what it held", before[0].text, "Buy milk");
stop();
one.add("Mow");
same("the returned function ends the subscription", told, [2, 2]);
same("a list and its items refuse a write", [Object.isFrozen(after), Object.isFrozen(after[0])], [true, true]);
same(
  "subscribe ends the subscription when its first call throws",
  [
    thrown(() => one.left.subscribe(() => {
      throw new Error("first");
    })),
    thrown(() => one.toggle(1)),
  ],
  ["first", "nothing"],
);

const shared = createStore(Shelf);
const other = createStore(Shelf);
const calls = {};
const count = (who, signal) => {
  calls[who] = 0;
  signal.subscribe(() => calls[who]++);
};
count("small", shared.small);
count("small again", shared.small);
for (const name of ["level", "on", "name", "high", "double", "names", "nameCount"]) count(name, shared[name]);
count("small of the other store", other.small);
for (const who of Object.keys(calls)) calls[who] = 0;
shared.setSmall(7);
same("an action that changes one signal calls each of its listeners once and no others", calls, {
  small: 1,
  "small again": 1,
  level: 0,
  on: 0,
  name: 0,
  high: 0,
  double: 0,
  names: 0,
  nameCount: 0,
  "small of the other store": 0,
});

/** `Todos` with each item read from the wasm counted. */
let copies = 0;
const Counted = {
  create() {
    const made = Todos.create();
    const { items } = made.signals;
    const item = (i) => {
      copies++;
      return items.item(i);
    };
    return { ...made, signals: { ...made.signals, items: { ...items, item } } };
  },
};
const many = createStore(Counted);
for (let i = 0; i < 10000; i++) many.add(`item ${i}`);
const reading = () => {
  copies = 0;
  const { length } = many.items.value;
  return [length, copies];
};
same("the first read of 10,000 items copies each", reading(), [10000, 10000]);
same("a read with no change copies none", reading(), [10000, 0]);
many.rename(5000, "changed");
same("a read after one of 10,000 changed copies one", reading(), [10000, 1]);
many.rename(10, "changed");
many.rename(9000, "changed");
same("a read after two of them changed copies no item between the two", reading(), [10000, 2]);
many.add("last");
same("a read after an item was added copies one", reading(), [10001, 1]);

/** A store with one list signal, `items`, whose class is written here instead of in Nish. */
const listStore = (items) => createStore({ create: () => ({ signals: { items }, actions: {}, dispose() {} }) });

/** A list signal whose stamps the page sets, each item copied from the stamp at its place. */
let listed = [1, 2, 3, 4, 5];
const edited = listStore({ epoch: () => 0, stamps: () => listed, item: (i) => ({ stamp: listed[i] }) });
/** The stamps the page reads after the list becomes `next`, and which of its items were there before. */
const edit = (next) => {
  const last = new Map(edited.items.value.map((item) => [item.stamp, item]));
  listed = next;
  const now = edited.items.value;
  return [now.map((item) => item.stamp), now.filter((item) => last.get(item.stamp) === item).length];
};
for (const [what, next, kept] of [
  ["an item removed from the middle", [1, 2, 4, 5], 4],
  ["an item inserted in the middle", [1, 2, 6, 4, 5], 4],
  ["two items exchanged", [1, 4, 6, 2, 5], 5],
  ["the first item removed", [4, 6, 2, 5], 4],
  ["an item inserted at the front", [7, 4, 6, 2, 5], 4],
  ["the last item removed", [7, 4, 6, 2], 4],
  ["every item removed", [], 0],
  ["items added to the empty list", [8, 9], 0],
]) {
  same(`a read after ${what} has each item at its place, the unchanged ones the same objects`, edit(next), [next, kept]);
}

/** A list signal that gives the same stamps again under a new epoch. */
let epoch = 0;
const restarted = listStore({ epoch: () => epoch, stamps: () => [1, 2], item: (i) => `${epoch}:${i}` });
const firstEpoch = restarted.items.value;
epoch = 1;
same("a new epoch forgets every kept item", [firstEpoch, restarted.items.value], [
  ["0:0", "0:1"],
  ["1:0", "1:1"],
]);

/** `Todos` with each store that is freed counted. */
let freed = 0;
const Freed = {
  create() {
    const made = Todos.create();
    const { dispose } = made;
    return {
      ...made,
      dispose() {
        freed++;
        dispose();
      },
    };
  },
};
same(
  "createStore refuses what is not a store class, by the package's name",
  [undefined, {}, class {}].map((cls) => thrown(() => createStore(cls)).startsWith("nish/store: createStore takes a store class")),
  [true, true, true],
);
const Disposes = {
  create() {
    const made = Freed.create();
    return { ...made, actions: { ...made.actions, dispose() {} } };
  },
};
same("createStore refuses a public member called dispose, and frees the store", [/called `dispose`/.test(thrown(() => createStore(Disposes))), freed], [true, 1]);

setFlagsFromString("--expose-gc");
const collect = runInNewContext("gc");
/** Collects until `count` stores were freed, or 20 times. */
const collected = async (count) => {
  freed = 0;
  for (let i = 0; i < 20 && freed < count; i++) {
    collect();
    await settled();
  }
  return freed;
};
(() => createStore(Freed).add("gone"))();
// One member of a second store is kept, and the store with it.
const { add } = createStore(Freed);
same("a store the page lets go of is freed without dispose", await collected(1), 1);
await collected(1);
same("a page that keeps one method keeps its store", [freed, thrown(() => add("kept"))], [0, "nothing"]);

/** `signal`, counting the subscriptions a component has open. */
const watched = (signal) => {
  const open = new Set();
  return {
    open,
    get value() {
      return signal.value;
    },
    subscribe(run) {
      const end = signal.subscribe(run);
      open.add(end);
      return () => {
        open.delete(end);
        end();
      };
    },
  };
};
for (const [framework, mount] of Object.entries(mounts)) {
  const todos = createStore(Todos);
  const shelf = createStore(Shelf);
  const show = (source, text) => {
    const target = window.document.createElement("div");
    window.document.body.append(target);
    const signal = watched(source);
    const shown = { renders: 0, text: () => target.textContent, open: signal.open };
    const rendered = (value) => {
      shown.renders++;
      return text(value);
    };
    shown.unmount = mount(target, { signal, rendered });
    return shown;
  };
  const list = show(todos.items, (items) => items.map((t) => t.text).join(", "));
  const left = show(todos.left, (n) => `${n} left`);
  const names = show(shelf.names, (items) => items.join(", "));
  const small = show(shelf.small, String);
  const all = [list, left, names, small];
  /** The renders each of `of` made during `step`, with what it then shows. */
  const during = async (step, ...of) => {
    const was = of.map((c) => c.renders);
    step();
    await settled();
    return of.map((c, i) => [c.renders - was[i], c.text()]);
  };
  await settled();
  same(`${framework}: a mounted component shows its signal`, all.map((c) => c.text()), ["", "0 left", "", "0"]);
  same(`${framework}: add renders the list and the count`, await during(() => todos.add("Buy milk"), list, left), [
    [1, "Buy milk"],
    [1, "1 left"],
  ]);
  same(
    `${framework}: rename renders the list and not the count`,
    await during(() => todos.rename(1, "Buy bread"), list, left),
    [
      [1, "Buy bread"],
      [0, "1 left"],
    ],
  );
  shelf.addName("a");
  await settled();
  same(`${framework}: a changed number does not render the list beside it`, await during(() => shelf.setSmall(7), names, small), [
    [0, "a"],
    [1, "7"],
  ]);
  same(`${framework}: each mounted component has one subscription`, all.map((c) => c.open.size), [1, 1, 1, 1]);
  for (const c of all) c.unmount();
  await settled();
  same(`${framework}: an unmount ends the subscription`, all.map((c) => c.open.size), [0, 0, 0, 0]);
  todos.dispose();
  shelf.dispose();
}
process.exit(0);
