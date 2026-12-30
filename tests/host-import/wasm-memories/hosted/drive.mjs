// Driven by tests/run.js's wasm-memories crossings section: every export of
// hosted/main.ts through its loader, against host.ts. Each line is the same
// over one memory and two, but the one that reads the cut panic text.
import { readFileSync } from "node:fs";
import * as host from "./host.ts";

const [loader, wasm] = process.argv.slice(2);
const { loadSync } = await import(loader);
const Real = WebAssembly.Instance;
let raw = null;
WebAssembly.Instance = function (module, imports) {
  const made = new Real(module, imports);
  raw = made.exports;
  return made;
};
let panicked = null;
const m = loadSync(readFileSync(wasm), {
  host,
  onPanic: (p) => (panicked = p),
});
const two = typeof raw.nish_exchange === "function";
// `full`: a --memory link, whose memory 1 never grows. The exchange area runs
// from its base to memory 1's 4 KiB panic reserve: an array that fills it to
// the byte crosses, one element more panics with the area's own words, and
// the module is dead after it.
if (process.argv[4] === "full") {
  console.log(`small ${m.sum(new Int32Array(1000).fill(1))}`);
  const room =
    raw.memory.buffer.byteLength - (raw.nish_exchange(0n) >>> 0) - 4096;
  const n = Math.floor(room / 4);
  console.log(`edge ${m.sum(new Int32Array(n).fill(1)) === n}`);
  try {
    m.sum(new Int32Array(n + 1).fill(1));
  } catch {}
  console.log(`full ${panicked === null ? null : panicked.message}`);
  process.exit(0);
}
// `throws`: a host function that writes two storages and then throws. Over one
// memory both writes are the module's storage. Over two, UNTOUCHED's stays, as
// the call never touched it, and TOUCHED's is overwritten when the call ends.
if (process.argv[4] === "throws") {
  const { storage } = m.views();
  host.page.storage = storage;
  let thrown = null;
  try {
    m.failed(8);
  } catch (e) {
    thrown = e.message;
  }
  console.log(
    `failed ${thrown} ${storage.TOUCHED[0]} ${storage.TOUCHED[1000]} ${storage.UNTOUCHED[1000]}`,
  );
  process.exit(0);
}
console.log(
  `sum ${m.sum(new Int32Array([1, 2, 3, 40]))} ${m.sum(new Int32Array(0))}`,
);
console.log(`talk ${m.talk(7)}`);
console.log(
  `doubled ${m.doubled()} stored ${m.stored()} view ${[...m.views().storage.STORE].join(",")}`,
);
console.log(`overlap ${m.overlap()} mean ${m.mean()}`);
const mark = two ? raw.nish_exchange(0n) : 0;
console.log(`chatter ${m.chatter(100000)}`);
const after = two ? raw.nish_exchange(0n) : 0;
console.log(`exchange stable ${mark === after}`);
host.page.storage = m.views().storage;
console.log(`written ${m.written(3).join(",")} | ${m.written(4).join(",")}`);
console.log(`recorded ${m.recorded(5).join(",")}`);
try {
  m.loud(3000);
} catch {}
console.log(`panic ${panicked !== null}`);
console.log(
  `text ${two} ${panicked === null ? -1 : panicked.message.length} ${panicked !== null && panicked.message.startsWith("xéé")}`,
);
try {
  console.log(`after ${m.sum(new Int32Array([5, 6]))}`);
} catch (e) {
  console.log(`after dead ${e.message.startsWith("the module is dead: xéé")}`);
}
