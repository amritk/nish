// SPDX-License-Identifier: Apache-2.0
// The post-link rewrite of a two-memory wasm-host build (WP59 S1,
// docs/wp59-wasm-arena-memory.md §3.2). wasm-ld 18 declares one memory, so
// under NISH_WASM_MEMORIES=2 scripts/build.sh links as before and then runs
//
//   node runtime/wasm-memories.mjs <in.wasm> <out.wasm> [--exchange <bytes>] [--fixed]
//
// which appends memory 1 to the memory section and points the `memory`
// export at it: the page sees memory 1 and nothing of memory 0, the
// program's own. Memory 1 holds the mirror of module storage (each exported
// `<name>.data` global, at the address it has in memory 0) and the exchange
// area after it, so its first size is the end of the module's static data
// (the `__data_end` global the link exports for this, which the rewrite
// then drops from the exports) plus the exchange, in whole pages. That end
// covers every static, not only storage: a little more than the mirror
// needs, and the one bound wasm-ld gives under LTO too, whose map lists no
// data symbols.
// `--fixed` (a `--memory` build) declares that size as its maximum too, so
// it never grows and a view of it is never detached. Every other byte of the
// module is copied as it was.

import fs from "node:fs";
import { pathToFileURL } from "node:url";

/** A wasm page, in bytes. */
export const PAGE = 65536;
/** The exchange area's default size: 1 MiB (§3.2). */
export const EXCHANGE_BYTES = 1 << 20;

const IMPORT_SECTION = 2;
const MEMORY_SECTION = 5;
const GLOBAL_SECTION = 6;
const EXPORT_SECTION = 7;
const KIND_MEMORY = 2;
const KIND_GLOBAL = 3;
/** The global the link exports so the rewrite can size memory 1. */
export const DATA_END = "__data_end";

/**
 * Encodes an unsigned LEB128.
 * @param {number} value A whole number below 2^32.
 * @returns {number[]} Its bytes.
 */
const leb = (value) => {
  const out = [];
  let v = value >>> 0;
  do {
    let byte = v & 0x7f;
    v >>>= 7;
    if (v !== 0) byte |= 0x80;
    out.push(byte);
  } while (v !== 0);
  return out;
};

/**
 * Decodes an unsigned LEB128 of at most five bytes.
 * @param {Uint8Array} bytes The buffer.
 * @param {number} at Where it starts.
 * @returns {[number, number]} Its value and the offset after it.
 */
const uleb = (bytes, at) => {
  let value = 0;
  let scale = 1;
  for (let i = at; i < at + 5; i++) {
    if (i >= bytes.length) throw new Error(`wasm-memories: a LEB128 at ${at} runs past the end`);
    const byte = bytes[i];
    value += (byte & 0x7f) * scale;
    scale *= 128;
    if ((byte & 0x80) === 0) return [value, i + 1];
  }
  throw new Error(`wasm-memories: a LEB128 at ${at} is longer than five bytes`);
};

/**
 * Decodes a signed LEB128 of at most five bytes (an i32.const operand).
 * @param {Uint8Array} bytes The buffer.
 * @param {number} at Where it starts.
 * @returns {[number, number]} Its value and the offset after it.
 */
const sleb = (bytes, at) => {
  const [value, end] = uleb(bytes, at);
  const bits = 7 * (end - at);
  return [bits < 32 && bytes[end - 1] & 0x40 ? value - 2 ** bits : value | 0, end];
};

/**
 * Splits a module into its sections.
 * @param {Uint8Array} bytes The module.
 * @returns {{ id: number, body: Uint8Array }[]} Each section, in order.
 */
const sections = (bytes) => {
  const header = [0x00, 0x61, 0x73, 0x6d, 0x01, 0x00, 0x00, 0x00];
  if (bytes.length < 8 || header.some((b, i) => bytes[i] !== b)) {
    throw new Error("wasm-memories: not a version-1 wasm module");
  }
  const out = [];
  let p = 8;
  while (p < bytes.length) {
    const id = bytes[p];
    const [size, start] = uleb(bytes, p + 1);
    if (start + size > bytes.length) throw new Error(`wasm-memories: section ${id} runs past the end`);
    out.push({ id, body: bytes.subarray(start, start + size) });
    p = start + size;
  }
  return out;
};

/**
 * Each export of a module's export section.
 * @param {Uint8Array} body The section's body.
 * @returns {{ name: string, kind: number, index: number, start: number, indexAt: number, end: number }[]}
 *   Each export, with where its entry starts, where its index starts and
 *   where the entry ends.
 */
const exportsOf = (body) => {
  let [count, i] = uleb(body, 0);
  const out = [];
  for (; count > 0; count--) {
    const [length, at] = uleb(body, i);
    const name = new TextDecoder().decode(body.subarray(at, at + length));
    const kind = body[at + length];
    const [index, end] = uleb(body, at + length + 1);
    out.push({ name, kind, index, start: i, indexAt: at + length + 1, end });
    i = end;
  }
  return out;
};

/**
 * What the import section imports: whether a memory, and how many globals
 * (which come first in the global index space).
 * @param {Uint8Array} body The section's body.
 * @returns {{ memory: boolean, globals: number }} The two counts the rewrite needs.
 */
const importsOf = (body) => {
  let [count, i] = uleb(body, 0);
  let memory = false;
  let globals = 0;
  for (; count > 0; count--) {
    for (let field = 0; field < 2; field++) {
      const [length, at] = uleb(body, i);
      i = at + length;
    }
    const kind = body[i++];
    if (kind === 0) {
      i = uleb(body, i)[1];
    } else if (kind === 1 || kind === KIND_MEMORY) {
      if (kind === KIND_MEMORY) memory = true;
      else i++;
      const limits = body[i];
      i = uleb(body, i + 1)[1];
      if (limits & 1) i = uleb(body, i)[1];
    } else if (kind === KIND_GLOBAL) {
      globals++;
      i += 2;
    } else {
      throw new Error(`wasm-memories: an import of kind ${kind} this rewrite does not read`);
    }
  }
  return { memory, globals };
};

/**
 * The end of a module's static data: the value of the `__data_end` global
 * that scripts/build.sh has wasm-ld export under NISH_WASM_MEMORIES=2. Every
 * exported storage's `.data` symbol ends at or below it, so the mirror of
 * module storage fits under it at the offsets it has in memory 0.
 * @param {Uint8Array} bytes The module wasm-ld wrote.
 * @returns {number} The address in bytes.
 */
export const dataEnd = (bytes) => {
  const all = sections(bytes);
  const exportSection = all.find((s) => s.id === EXPORT_SECTION);
  const entry = exportSection ? exportsOf(exportSection.body).find((e) => e.name === DATA_END) : undefined;
  if (!entry || entry.kind !== KIND_GLOBAL) throw new Error(`wasm-memories: the module does not export the global ${DATA_END}`);
  const imports = all.find((s) => s.id === IMPORT_SECTION);
  let index = entry.index - (imports ? importsOf(imports.body).globals : 0);
  const globals = all.find((s) => s.id === GLOBAL_SECTION);
  if (!globals || index < 0) throw new Error(`wasm-memories: ${DATA_END} is not a global the module defines`);
  let [count, i] = uleb(globals.body, 0);
  if (index >= count) throw new Error(`wasm-memories: ${DATA_END} is not a global the module defines`);
  for (; index > 0; index--) {
    // A type, a mutability, then one constant instruction whose operand is
    // a LEB128 (i32.const, i64.const, global.get, ref.func) and `end`.
    i += 3;
    while (globals.body[i] & 0x80) i++;
    if (globals.body[i + 1] !== 0x0b) throw new Error("wasm-memories: a global's initializer is not one constant");
    i += 2;
  }
  if (globals.body[i] !== 0x7f || globals.body[i + 2] !== 0x41) {
    throw new Error(`wasm-memories: ${DATA_END} is not an i32.const global`);
  }
  const [value, end] = sleb(globals.body, i + 3);
  if (globals.body[end] !== 0x0b || value < 0) throw new Error(`wasm-memories: ${DATA_END} is not an i32 address`);
  return value;
};

/**
 * Memory 1's size in pages: the mirror and the exchange after it, rounded up.
 * @param {number} top The mirror's top in bytes.
 * @param {number} exchange The exchange area's size in bytes.
 * @returns {number} Whole pages, at least one.
 */
export const pagesFor = (top, exchange) => Math.max(1, Math.ceil((top + exchange) / PAGE));

/**
 * Appends memory 1 to a module that declares one memory and exports it as
 * `memory`, points that export at memory 1 and drops the `__data_end`
 * export, if any. Every other section is copied byte for byte.
 * @param {Uint8Array} bytes The module wasm-ld wrote.
 * @param {{ min: number, max?: number }} limits Memory 1's limits in pages;
 *   with `max`, it never grows past it.
 * @returns {Uint8Array} The rewritten module.
 */
export const addMemory = (bytes, { min, max }) => {
  const all = sections(bytes);
  const memories = all.filter((s) => s.id === MEMORY_SECTION);
  if (memories.length !== 1 || uleb(memories[0].body, 0)[0] !== 1) {
    throw new Error("wasm-memories: the module must declare exactly one memory");
  }
  const imports = all.find((s) => s.id === IMPORT_SECTION);
  if (imports && importsOf(imports.body).memory) throw new Error("wasm-memories: the module imports its memory");
  const exportSection = all.find((s) => s.id === EXPORT_SECTION);
  const exported = exportSection ? exportsOf(exportSection.body).filter((e) => e.kind === KIND_MEMORY) : [];
  if (exported.length !== 1 || exported[0].name !== "memory" || exported[0].index !== 0) {
    throw new Error("wasm-memories: the module must export memory 0 as `memory` and no other memory");
  }
  if (max !== undefined && max < min) throw new Error("wasm-memories: memory 1's maximum is below its minimum");
  const out = [bytes.subarray(0, 8)];
  for (const { id, body } of all) {
    let next = body;
    if (id === MEMORY_SECTION) {
      const rest = uleb(body, 0)[1];
      const limits = max === undefined ? [0x00, ...leb(min)] : [0x01, ...leb(min), ...leb(max)];
      next = Uint8Array.from([...leb(2), ...body.subarray(rest), ...limits]);
    } else if (id === EXPORT_SECTION) {
      const kept = exportsOf(body).filter((e) => e.name !== DATA_END);
      const entries = kept.flatMap((e) => {
        const entry = [...body.subarray(e.start, e.end)];
        // Index 0 is one byte, and so is 1: the entry keeps its length.
        if (e.kind === KIND_MEMORY) entry[e.indexAt - e.start] = 1;
        return entry;
      });
      next = Uint8Array.from([...leb(kept.length), ...entries]);
    }
    out.push(Uint8Array.from([id, ...leb(next.length)]), next);
  }
  return Buffer.concat(out);
};

/**
 * The command line: `<in> <out> [--exchange <bytes>] [--fixed]`.
 * @param {string[]} args The arguments after the script.
 * @returns {void}
 */
const main = (args) => {
  const files = [];
  let exchange = EXCHANGE_BYTES;
  let fixed = false;
  for (let i = 0; i < args.length; i++) {
    if (args[i] === "--exchange") {
      exchange = Number(args[++i]);
      if (!Number.isSafeInteger(exchange) || exchange < 0) throw new Error("wasm-memories: --exchange takes a byte count");
    } else if (args[i] === "--fixed") fixed = true;
    else files.push(args[i]);
  }
  if (files.length !== 2) {
    throw new Error("usage: node runtime/wasm-memories.mjs <in.wasm> <out.wasm> [--exchange <bytes>] [--fixed]");
  }
  const bytes = fs.readFileSync(files[0]);
  const pages = pagesFor(dataEnd(bytes), exchange);
  if (pages > PAGE) throw new Error("wasm-memories: memory 1 would pass 4 GiB");
  fs.writeFileSync(files[1], addMemory(bytes, fixed ? { min: pages, max: pages } : { min: pages }));
};

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  try {
    main(process.argv.slice(2));
  } catch (error) {
    process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
    process.exit(1);
  }
}
