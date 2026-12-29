// Drives tests/host-import/wasm-memories/fallible.ts through the loader
// --emit-dts wrote and prints one JSON line of what the page saw, so
// tests/suite/wasm.js can hold a one-memory link and a two-memory link to it.
//
//   node fallible.mjs <fallible.mjs's loader> <fallible.wasm>
//
// The loader keeps the raw exports to itself; the driver catches the instance
// it builds, to read the arena's mark and to hand the runtime's helper answers
// that are not the call's.
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const [loaderPath, wasmPath] = process.argv.slice(2);
const Instance = WebAssembly.Instance;
let raw = null;
WebAssembly.Instance = function (module, imports) {
  const instance = new Instance(module, imports);
  raw = instance.exports;
  return instance;
};
const { loadSync } = await import(pathToFileURL(loaderPath).href);
const page = loadSync(readFileSync(wasmPath));
WebAssembly.Instance = Instance;

/** A value as JSON can hold it, with what JSON would drop (a bigint, a typed array, a long text) spelled out. */
const shown = (v) => {
  if (typeof v === "bigint") return `${v}n`;
  if (ArrayBuffer.isView(v)) return `${v.constructor.name} ${[...v]}`;
  if (typeof v === "string" && v.length > 64)
    return `${v.length} ${/^x*$/.test(v) ? "all x" : "not all x"}`;
  if (v !== null && typeof v === "object")
    return Object.fromEntries(Object.entries(v).map(([k, w]) => [k, shown(w)]));
  return v;
};
const thrown = (f) => {
  try {
    f();
    return null;
  } catch (e) {
    return e instanceof WebAssembly.RuntimeError && /unreachable/.test(e.message)
      ? "refused"
      : String(e);
  }
};

// The arena starts at its first allocation, so the mark is taken after one call.
page.fallible(3);
const mark = raw.nish_arena_mark();
const xs = new Int32Array([5, 6, 0, 7]);
const answers = {
  maybe: [-1, 0, 1, 2, 3].map((n) => shown(page.maybe(n))),
  fallible: [-7, 0, 1, 2, 3].map((n) => shown(page.fallible(n))),
  errors: [0, 1, 2, 3].map((n) => shown(page.either(false, n))),
  values: [0, 1, 2, 3].map((n) => shown(page.either(true, n))),
  arms: Object.fromEntries(
    ["i8", "u8", "i16", "u16", "u32", "i64", "u64", "f32", "f64", "ranged", "bytes", "floats"].map((t) => [
      t,
      [shown(page[`as${t[0].toUpperCase()}${t.slice(1)}`](true)), shown(page[`as${t[0].toUpperCase()}${t.slice(1)}`](false))],
    ]),
  ),
  bool: [page.asBool(true, true), page.asBool(false, true), page.asBool(false, false)],
  propagated: [page.propagated(-3), page.propagated(0), page.propagated(4)],
  forwarded: [page.forwarded(-3), page.forwarded(4)],
  drain: [page.drain(xs), [...xs], page.drain(new Int32Array([1, 2]))],
  taken: [
    ...["", "\u{FEFF}é€\u{1D11E}", "x".repeat(1048576), "bad é€"].map((s) => shown(page.checked(s))),
    page.found("haystack", "stack"),
    page.found("haystack", "€"),
    page.found("", ""),
    page.shadowedText("a", "b"),
    page.shadowedText("", "b"),
  ],
  shadowed: [page.shadowed(1, 2), page.shadowed(-1, 2), page.shadowedNull(-1), page.shadowedNull(9)],
};

// Every call above gave back what it allocated, and so do ten thousand more.
const held = [raw.nish_arena_mark() === mark];
const size = raw.memory.buffer.byteLength;
for (let i = 0; i < 10000; i++) {
  page.fallible((i & 7) + 3);
  page.fallible(-1);
  page.maybe((i & 1) - 1);
  page.checked(i & 1 ? "ok" : "bad");
}
held.push(raw.nish_arena_mark() === mark, raw.memory.buffer.byteLength === size);

// Over two memories the runtime copies out the answer the call returned, once,
// and nothing else the page names.
const kase = (f) => {
  const at = raw.nish_arena_mark();
  try {
    return f();
  } finally {
    raw.nish_exchange_reset();
    raw.nish_arena_release(at);
  }
};
const arms = (p) => {
  const at = raw.nish_arms_out(p) >>> 0;
  const view = new DataView(raw.memory.buffer);
  return {
    ok: view.getUint32(at, true),
    value: view.getUint32(at + 4, true),
    error: view.getBigUint64(at + 8, true),
  };
};
let forged = null;
if (typeof raw.nish_exchange === "function") {
  forged = {
    foreign: kase(() => thrown(() => raw.nish_arms_out(16))),
    nothing: kase(() => thrown(() => raw.nish_arms_out(0))),
    twice: kase(() => {
      const p = raw.fallible(3);
      return [thrown(() => raw.nish_arms_out(p)), thrown(() => raw.nish_arms_out(p))];
    }),
    // The object itself is neither a string nor an array, whatever size the page claims.
    asString: kase(() => thrown(() => raw.nish_string_out(raw.fallible(3)))),
    asArray: kase(() =>
      [0n, 1n, 8n, 260n].map((elem) => {
        const p = raw.fallible(3);
        return thrown(() => raw.nish_export_out(p, elem));
      }),
    ),
    // The arm that is not live is arena memory nobody wrote: it goes out as
    // zero. The first call fills the block the second call's object lands in.
    deadError: kase(() => {
      const at = raw.nish_arena_mark();
      raw.either(1, 2);
      raw.nish_arena_release(at);
      return String(arms(raw.asI64(1)).error);
    }),
    // A narrow error goes out alone too: the three bytes after a `u8` are padding.
    narrow: kase(() => {
      const at = raw.nish_arena_mark();
      raw.either(1, 2);
      raw.nish_arena_release(at);
      const { value, error } = arms(raw.asU8(0));
      return [value, String(error)];
    }),
    // Once the call's arena is released, the string of an answer is gone too.
    released: (() => {
      const at = raw.nish_arena_mark();
      const p = raw.fallible(3);
      const { value } = arms(p);
      raw.nish_arena_release(at);
      const seen = thrown(() => raw.nish_string_out(value));
      raw.nish_exchange_reset();
      return seen;
    })(),
    after: page.fallible(5),
  };
}

console.log(JSON.stringify({ answers, held, forged }));
