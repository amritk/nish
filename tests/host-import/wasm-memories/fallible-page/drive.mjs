// Driven by tests/suite/wasm.js: every export of fallible-page/main.ts through
// its loader. Each line is the same over one memory and over two.
import { readFileSync } from "node:fs";
import * as host from "./host.ts";

const [loader, wasm] = process.argv.slice(2);
const { loadSync } = await import(loader);
const m = loadSync(readFileSync(wasm), { host, onPanic: () => {} });
const line = (what, value) => console.log(`${what} ${JSON.stringify(value)}`);
line("ok", m.describe(3));
line("stored", [...m.views().storage.CALLS]);
line("handle", m.describe(-1));
line("label", [m.label(-1), m.label(0), m.label(4)]);
line("strict", [m.strict(1), m.strict(-1)]);
try {
  m.strict(10);
} catch (e) {
  console.log(`panic ${e.message.includes("too many")}`);
}
try {
  m.label(1);
} catch (e) {
  console.log(`dead ${e.message.startsWith("the module is dead")}`);
}
