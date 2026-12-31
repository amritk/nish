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
// `throws`: a host function that writes three storages and then throws. Over one
// memory every write is the module's storage. Over two, a write stays where the
// call had touched nothing, and the one to GFX_PASS_SHADER_BYTES is overwritten
// when the call ends. The command stays because `failedRecord` touches its
// element only after the import.
// `panicked` is the same with the page's `onPanic` as the writer.
if (process.argv[4] === "throws") {
  const failing = (name, v) => {
    // The module is dead after a throw, so each call has one of its own.
    const own = loadSync(readFileSync(wasm), {
      host,
      onPanic: () => {
        storage.GFX_PASS_SHADER_BYTES[1000] = 9;
        storage.GFX_PASS_WRITES[1000] = 9;
      },
    });
    const { storage } = own.views();
    host.page.storage = storage;
    let thrown = null;
    try {
      own[name](v);
    } catch (e) {
      thrown = e.message;
    }
    console.log(
      `${name} ${thrown} ${storage.GFX_PASS_SHADER_BYTES[0]} ${storage.GFX_PASS_SHADER_BYTES[1000]} ${storage.GFX_PASS_WRITES[1000]} ${storage.GFX_PASS_COMMANDS[8]}`,
    );
  };
  failing("failed", 8);
  failing("failedRecord", 6);
  failing("panicked", 5);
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
const { GFX_PASS_SHADER_BYTES: bytes } = host.page.storage;
bytes[15001] = 21;
console.log(`windowed ${m.windowed(10).join(",")} ${bytes[15000]} ${bytes[15001]}`);
m.windowAlone();
console.log(`window alone ${bytes[15000]} ${bytes[15001]}`);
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
