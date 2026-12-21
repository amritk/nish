// Drives tests/host-import/wasm-memories/crossings.ts through the loader --emit-dts wrote
// and prints one JSON line of what the page saw, so tests/run.js can hold a
// one-memory link and a two-memory link to the same answers.
//
//   node drive.mjs <crossings.mjs> <crossings.wasm>
//
// The loader keeps the raw exports to itself; the driver catches the instance
// it builds to read the exchange area's high-water mark and to hand the
// crossing helpers values that are not the program's.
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

/**
 * What `f` throws, or null when it returns: "refused" for the runtime's own
 * trap (`unreachable`), "oob" for a bounds trap, else the message.
 */
const thrown = (f) => {
  try {
    f();
    return null;
  } catch (e) {
    if (e instanceof WebAssembly.RuntimeError && /unreachable/.test(e.message))
      return "refused";
    if (
      e instanceof WebAssembly.RuntimeError &&
      /out of bounds/.test(e.message)
    )
      return "oob";
    return String(e);
  }
};

const xs = new Int32Array([1, -2, 3, 2147483647]);
page.bump(xs);
const answers = {
  greet: page.greet(42),
  motto: page.motto(),
  bumped: [...xs],
  repeat: [...page.repeat(3, 1.5)],
  empty: page.repeat(-1, 2).length,
};

// The exchange area is cut back after every call: a thousand calls that each
// copy a string and an array out leave its mark where one call left it.
const crossing = typeof raw.nish_exchange === "function";
let high = null;
if (crossing) {
  page.greet(1);
  page.repeat(64, 2);
  const once = raw.nish_exchange_high();
  for (let i = 0; i < 1000; i++) {
    page.greet(i);
    page.repeat(64, 2);
  }
  high = { once: String(once), after: String(raw.nish_exchange_high()) };
}

// What the page hands the helpers is checked against what the program lent
// it: a header the arena never gave, a window past the exchange area, and a
// page copy below the arena's highest top, are refused, and the next call
// answers. Each case starts from an empty exchange area, as a call does.
const kase = (f) => {
  try {
    return f();
  } finally {
    raw.nish_exchange_reset();
  }
};
/** An array the page lends: `n` elements of `elem` bytes copied from the exchange area. */
const lend = (elem, n) =>
  raw.nish_alloc_array_from(raw.nish_exchange(elem * n), elem, n);
const forged = crossing
  ? {
      string: kase(() => thrown(() => raw.nish_string_out(8))),
      array: kase(() => thrown(() => raw.nish_export_out(8, 8n))),
      window: kase(() =>
        thrown(() =>
          raw.nish_alloc_array_from(raw.memory.buffer.byteLength - 8, 8n, 2n),
        ),
      ),
      // The page's own copies reach only memory 0's free space above the
      // arena: the static data at 16 is the program's, its last 8 bytes are not.
      copyIn: kase(() => thrown(() => raw.nish_page_copy_in(16, 0, 8))),
      copyOut: kase(() => thrown(() => raw.nish_page_copy_out(0, 16, 8))),
      free: kase(() =>
        thrown(() =>
          raw.nish_page_copy_out(0, Number(raw.nish_memory_bytes()) - 8, 8),
        ),
      ),
      // A call's arena bytes, released when it returns, stay below the
      // arena's highest top: the page cannot read what the call left there.
      released: kase(() => {
        const mark = raw.nish_arena_mark();
        const p = raw.greet(7) >>> 0;
        raw.nish_exchange_reset();
        raw.nish_arena_release(mark);
        return thrown(() => raw.nish_page_copy_out(0, p, 8));
      }),
      // A loop pass's arena bytes, rewound when the pass ends, stay below the
      // arena's highest top too: churn's 64 KiB passes reach past anything
      // an earlier call left, and the call itself ends where it began.
      passRewound: kase(() => {
        const mark = raw.nish_arena_mark();
        raw.churn(2);
        raw.nish_exchange_reset();
        raw.nish_arena_release(mark);
        return thrown(() => raw.nish_page_copy_out(0, Number(mark) + 65000, 8));
      }),
      // A lend record goes with the arena block it names: once the top is
      // lowered past the block, the page cannot take it out.
      lentReleased: kase(() => {
        const mark = raw.nish_arena_mark();
        const p = raw.repeat(2, 1.5);
        raw.nish_arena_release(mark);
        return thrown(() => raw.nish_export_out(p, 8n));
      }),
      // A mark the page hands back is an address of the arena's live span.
      markFar: kase(() => thrown(() => raw.nish_arena_release(1n << 40n))),
      markAbove: kase(() =>
        thrown(() => raw.nish_arena_release(raw.nish_arena_mark() + 8n)),
      ),
      markBelow: kase(() => thrown(() => raw.nish_arena_release(8n))),
      // An array the page lent goes back out once, at its own element size,
      // and never as a string.
      argAsString: kase(() => thrown(() => raw.nish_string_out(lend(8n, 2n)))),
      wrongElem: kase(() =>
        thrown(() => raw.nish_export_out(lend(8n, 2n), 4n)),
      ),
      twice: kase(() => {
        const h = lend(8n, 2n);
        return [
          thrown(() => raw.nish_export_out(h, 8n)),
          thrown(() => raw.nish_export_out(h, 8n)),
        ];
      }),
      // A string the export returned goes out as a string, once, and never as an array.
      result: kase(() => {
        const p = raw.motto();
        return [
          thrown(() => raw.nish_export_out(p, 8n)),
          thrown(() => raw.nish_string_out(p)),
          thrown(() => raw.nish_string_out(p)),
        ];
      }),
      // An array the export returned goes out as an array, once, and never as a string.
      returned: kase(() => {
        const p = raw.repeat(2, 1.5);
        return [
          thrown(() => raw.nish_string_out(p)),
          thrown(() => raw.nish_export_out(p, 8n)),
          thrown(() => raw.nish_export_out(p, 8n)),
        ];
      }),
      // A window is checked before it is lent: below the exchange area, past
      // its mark, of no element size or a wider one, or of a length whose
      // byte count wraps (every such length is also past nish_alloc_array's
      // 2^31 cap, which would refuse it on its own).
      belowBase: kase(() => thrown(() => raw.nish_alloc_array_from(0, 8n, 1n))),
      pastMark: kase(() =>
        thrown(() => raw.nish_alloc_array_from(raw.nish_exchange(8n), 8n, 2n)),
      ),
      elemZero: kase(() =>
        thrown(() => raw.nish_alloc_array_from(raw.nish_exchange(16n), 0n, 1n)),
      ),
      elemWide: kase(() =>
        thrown(() =>
          raw.nish_alloc_array_from(raw.nish_exchange(64n), 32n, 1n),
        ),
      ),
      wraps: kase(() =>
        thrown(() =>
          raw.nish_alloc_array_from(raw.nish_exchange(16n), 8n, 2n ** 61n),
        ),
      ),
      // A call lends at most 64 arrays: the 65th is refused.
      lentMany: kase(() => {
        for (let i = 0; i < 64; i++) lend(8n, 0n);
        return thrown(() => lend(8n, 0n));
      }),
      after: page.greet(7),
    }
  : null;

// Memory 0 is not the page's: `memory` is memory 1, smaller than the program's.
const memories = {
  exported: Object.keys(raw).filter(
    (k) => raw[k] instanceof WebAssembly.Memory,
  ),
};
if (crossing) {
  memories.apart =
    Number(raw.nish_memory_bytes()) !== raw.memory.buffer.byteLength;
}

console.log(JSON.stringify({ answers, high, forged, memories }));
