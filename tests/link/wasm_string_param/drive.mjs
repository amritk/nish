// Drives format.ts, main.ts and page.ts through the loaders `--emit-dts` wrote, and
// prints `ok <what>` or `not ok <what>\t<seen>` a check, then `checks: N`, which
// tests/suite/wasm.js reports (`wasm-string-param`).
//
//   node drive.mjs <dir> <plain|guarded|fixed|threads>
//
// The loader keeps the raw exports to itself; this catches the instance it
// builds to read the arena's mark and the exchange area, and to hand
// `nish_string_from` blocks that are not the page's.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const [dir, mode] = process.argv.slice(2);
const stem = mode === "plain" ? "format" : mode === "guarded" ? "main" : "page";

let count = 0;
const check = (what, held, seen) => {
  count += 1;
  if (!held) process.exitCode = 1;
  console.log(held ? `ok ${what}` : `not ok ${what}\t${JSON.stringify(seen)}`);
};
const thrown = (f) => {
  try {
    f();
    return null;
  } catch (e) {
    return e;
  }
};

const Instance = WebAssembly.Instance;
let raw = null;
/** Blocks the loader asked the module for, in either memory. */
let rooms = 0;
/** The string pointer the loader last passed `bytes`. */
let lastText = 0;
WebAssembly.Instance = function (module, imports) {
  raw = new Instance(module, imports).exports;
  const exports = { ...raw };
  const { bytes } = raw;
  if (bytes !== undefined)
    exports.bytes = (p) => {
      lastText = p >>> 0;
      return bytes(p);
    };
  for (const name of ["nish_alloc_array", "nish_exchange"]) {
    const ask = raw[name];
    if (ask !== undefined)
      exports[name] = (...args) => {
        rooms += 1;
        return ask(...args);
      };
  }
  return { exports };
};
const { loadSync } = await import(pathToFileURL(join(dir, `${stem}.mjs`)).href);
const wasm = new WebAssembly.Module(readFileSync(join(dir, `${stem}.wasm`)));
const load = (imports) => {
  const page = loadSync(wasm, { onPanic: () => {}, ...imports });
  return { page, raw };
};

/** A source file of about 50 KB, as a formatter's page sends one: mostly ASCII, some not. */
const source = (() => {
  const lines = [];
  let size = 0;
  for (let i = 0; size < 50_000; i++) {
    const line = `export const value${i} = "item ${i}"; // ${i % 7 === 0 ? "é → 𝄞" : "plain"}`;
    lines.push(line);
    size += line.length + 1;
  }
  return lines.join("\n");
})();
const MIB = 1024 * 1024;
const texts = [
  ["the empty string", ""],
  ["ASCII", "plain ascii"],
  ["two- and three-byte text", "é → ü"],
  ["an astral character", "clef \u{1D11E}!"],
  ["a NUL and a leading U+FEFF", "\uFEFFa\0b"],
  ["a 50 KB source file", source],
  ["1 MiB of ASCII", "x".repeat(MIB)],
  ["1 MiB of three-byte text", "→".repeat(Math.ceil(MIB / 3))],
];
const utf8 = (s) => new TextEncoder().encode(s).length;
const notText = [1, 1n, null, undefined, {}, new String("x"), Symbol("x")];

if (mode === "plain") {
  const { page, raw: r } = load();
  for (const [what, text] of texts) {
    const back = page.same(text);
    const n = page.bytes(text);
    check(
      `${what} crosses as its UTF-8 bytes and comes back equal`,
      back === text && n === utf8(text),
      [back.length, text.length, n, utf8(text)],
    );
  }
  const lone = page.same("a\uD800b\uDC00");
  check(
    "a lone surrogate arrives as U+FFFD",
    lone === "a\uFFFDb\uFFFD" && page.bytes("\uD800") === 3,
    lone,
  );
  const formatted = page.format("src/a.ts", `${source}  \n\n`);
  check(
    "format(path, source) takes a path and a 50 KB source file and answers the text",
    formatted === `${source}\n` && page.format("a.md", source) === source,
    formatted.length,
  );
  const out = new Uint8Array(2);
  const stamped = page.stamp(out, "né", true, -7);
  check(
    "a string crosses beside an array the call writes through, a boolean and a number",
    stamped === "né!-7" && out[0] === 3 && out[1] === 0,
    [stamped, [...out]],
  );
  check(
    "parameters named as the loader's own helpers still cross",
    page.named("a", "b", "c", "d") === "abcd",
    page.named("a", "b", "c", "d"),
  );
  check(
    "string | null, string[] and a class that holds a string are still left out",
    page.maybe === undefined && page.many === undefined && page.tagged === undefined,
    Object.keys(page),
  );

  const mark = r.nish_arena_mark();
  const size = page.memory.buffer.byteLength;
  const trap = thrown(() => page.refuse("why"));
  check(
    "a call that panics after its argument crossed is a trap, releases the string, and the next call answers",
    trap instanceof WebAssembly.RuntimeError &&
      r.nish_arena_mark() === mark &&
      page.same("next") === "next",
    String(trap),
  );
  for (let i = 0; i < 1000; i++) page.format("a.ts", source);
  check(
    "a thousand calls with a 50 KB argument leave the arena's mark and the page's memory where they were",
    r.nish_arena_mark() === mark && page.memory.buffer.byteLength === size,
    [page.memory.buffer.byteLength, size],
  );

  const fresh = load();
  const before = fresh.page.memory.buffer.byteLength;
  const grown = "é".repeat(2 * MIB);
  const back = fresh.page.same(grown);
  check(
    "memory grows while the room is made, and the text lands in the grown memory",
    back === grown && fresh.page.memory.buffer.byteLength > before,
    [back.length, before, fresh.page.memory.buffer.byteLength],
  );

  const asked = rooms;
  const refusals = notText.map((v) => thrown(() => page.bytes(v)));
  check(
    "a value that is not a string is a TypeError naming the argument, before the module is asked for room",
    refusals.every(
      (e) =>
        e instanceof TypeError &&
        e.message === "bytes: argument 1 (s) must be a string",
    ) && rooms === asked,
    refusals.map(String),
  );

  if (typeof r.nish_exchange !== "function") {
    // Memory 0 is the page's to read here: the arena under the string was just "x".
    page.bytes("x".repeat(64));
    page.bytes("abc");
    const end = new Uint8Array(page.memory.buffer)[lastText + 8 + 3];
    check("the string ends in the NUL every string of the module has", end === 0, end);
  } else {
    const two = load();
    two.page.format(source, source);
    const both = two.raw.nish_exchange_high();
    check(
      "two string arguments share one block of the exchange area",
      both < 2 * 3 * source.length,
      [both, source.length],
    );
    // Each forged block starts from an empty exchange area, as a call does.
    const forged = (f) => {
      try {
        const e = thrown(f);
        return e instanceof WebAssembly.RuntimeError && /unreachable/.test(e.message);
      } finally {
        two.raw.nish_exchange_reset();
      }
    };
    const at = two.raw.nish_exchange(8n);
    two.raw.nish_exchange_reset();
    const { nish_exchange: room, nish_string_from: from } = two.raw;
    const refused = {
      below: forged(() => from(at - 8, 1)),
      above: forged(() => from(room(8n) + 16, 0)),
      long: forged(() => from(room(8n), 9)),
      negative: forged(() => from(room(8n), -1)),
    };
    check(
      "nish_string_from refuses a block below the exchange area, one above its mark, and a length past the mark",
      Object.values(refused).every(Boolean) && two.page.same("next") === "next",
      refused,
    );
    // An unaligned block leaves the area's mark 8-aligned for the next one.
    from(room(16n) + 3, 1);
    const next = room(8n);
    two.raw.nish_exchange_reset();
    check("a block handed back unaligned leaves the area aligned", next === at, [next, at]);
  }
}

if (mode === "guarded") {
  const { raw: r } = load();
  if (typeof r.nish_exchange === "function") {
    // The area is grown and never written, so this commits no 2 GiB.
    const long = thrown(() => r.nish_string_from(r.nish_exchange(2n ** 31n), 2 ** 31));
    check(
      "a text of 2^31 bytes, one past what a string may hold, is a NishPanic for memory",
      long?.name === "NishPanic" && long.kind === "memory",
      String(long),
    );
  }
  const { page } = load();
  const answers = texts.map(([, text]) => page.echo(text) === text);
  check("every text crosses through the guarded loader", answers.every(Boolean), answers);
  page.keep(source);
  const first = page.kept();
  // Enough released text to move the kept string down (WP55's compaction).
  for (let i = 0; i < 200; i++) page.echo(source.slice(i));
  check(
    "a string the module keeps in root storage reads the same after two hundred more calls",
    first === source && page.kept() === source,
    page.kept().length,
  );
  const refusals = notText.map((v) => thrown(() => page.echo(v)));
  check(
    "a value that is not a string is a TypeError and leaves the module alive",
    refusals.every(
      (e) =>
        e instanceof TypeError &&
        e.message === "echo: argument 1 (s) must be a string",
    ) && page.echo("alive") === "alive",
    refusals.map(String),
  );
  const panic = thrown(() => page.fail("a \u{1D11E}", "after the crossing"));
  const after = thrown(() => page.echo("x"));
  check(
    "a panic after the arguments crossed is a NishPanic with their text, and the module is dead",
    panic?.name === "NishPanic" &&
      panic.message.startsWith("a \u{1D11E}: after the crossing") &&
      after?.name === "NishPanic",
    [String(panic), String(after)],
  );
}

if (mode === "fixed") {
  const { page } = load();
  const fits = "x".repeat(50_000);
  check("a 50 KB string crosses a module whose memory cannot grow", page.echo(fits) === fits, 0);
  const full = thrown(() => page.echo("x".repeat(8 * MIB)));
  check(
    "a string past the memory a module cannot grow is a NishPanic, not a truncated text",
    full?.name === "NishPanic" && /out of memory|exchange area full/.test(full.message),
    String(full),
  );
}

if (mode === "threads") {
  // Node encodes into shared memory; a browser refuses, so refuse here too.
  const { encodeInto } = TextEncoder.prototype;
  TextEncoder.prototype.encodeInto = function (text, into) {
    if (into.buffer instanceof SharedArrayBuffer)
      throw new TypeError("The provided Uint8Array value must not be shared.");
    return encodeInto.call(this, text, into);
  };
  const memory = new WebAssembly.Memory({ initial: 32, maximum: 16384, shared: true });
  const { page } = load({ env: { memory } });
  const answers = texts.map(([, text]) => page.echo(text) === text);
  check(
    "every text crosses into a --threads module's shared memory without encodeInto on it",
    answers.every(Boolean) && page.echo("\uD800") === "\uFFFD",
    answers,
  );
}

console.log(`checks: ${count}`);
