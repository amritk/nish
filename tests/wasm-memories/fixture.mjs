// SPDX-License-Identifier: Apache-2.0
// A module shaped as wasm-ld writes one for the two-memory rewrite
// (runtime/wasm-memories.mjs), built byte by byte so the tests/run.js
// `wasm-memories` checks can compare each section before and after it. It
// imports a global (which moves every defined global's index), defines an
// i64 global and a multi-byte `__stack_pointer` ahead of `__data_end`, and
// carries a custom section, each of which the rewrite must read past or copy.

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
 * Encodes a signed LEB128 of an i32.
 * @param {number} value The value.
 * @returns {number[]} Its bytes.
 */
const sleb = (value) => {
  const out = [];
  let v = value | 0;
  for (;;) {
    const byte = v & 0x7f;
    v >>= 7;
    if ((v === 0 && (byte & 0x40) === 0) || (v === -1 && (byte & 0x40) !== 0)) {
      out.push(byte);
      return out;
    }
    out.push(byte | 0x80);
  }
};

/**
 * A name as the binary format spells it.
 * @param {string} text The name.
 * @returns {number[]} Its length and bytes.
 */
const name = (text) => [...leb(text.length), ...Buffer.from(text)];

/**
 * A section with its id and size.
 * @param {number} id The section id.
 * @param {number[]} body Its body.
 * @returns {number[]} The section's bytes.
 */
const section = (id, body) => [id, ...leb(body.length), ...body];

/**
 * The fixture module.
 * @param {{ dataEnd?: number, memories?: number, importMemory?: boolean,
 *   memoryName?: string, exportDataEnd?: boolean }} [shape] What to vary for
 *   the rewrite's refusals; the defaults are what wasm-ld writes.
 * @returns {Uint8Array} The module.
 */
export const fixture = ({
  dataEnd = 1040,
  memories = 1,
  importMemory = false,
  memoryName = "memory",
  exportDataEnd = true,
} = {}) => {
  const imports = [[...name("env"), ...name("g"), 3, 0x7f, 0]];
  if (importMemory) imports.push([...name("env"), ...name("m"), 2, 0, 1]);
  const globals = [
    [0x7e, 0, 0x42, 0x7f, 0x0b], // an i64 global, i64.const -1
    [0x7f, 1, 0x41, ...sleb(65536), 0x0b], // __stack_pointer
    [0x7f, 0, 0x41, ...sleb(dataEnd), 0x0b], // __data_end
  ];
  const exports = [
    [...name(memoryName), 2, 0],
    [...name("f"), 0, 0],
  ];
  // The imported global is index 0, so __data_end is index 3.
  if (exportDataEnd) exports.push([...name("__data_end"), 3, 3]);
  const memory = Array.from({ length: memories }, () => [0, 2]).flat();
  return Uint8Array.from([
    0x00, 0x61, 0x73, 0x6d, 0x01, 0x00, 0x00, 0x00,
    ...section(1, [1, 0x60, 0, 0]),
    ...section(2, [...leb(imports.length), ...imports.flat()]),
    ...section(3, [1, 0]),
    ...(memories > 0 ? section(5, [...leb(memories), ...memory]) : []),
    ...section(6, [...leb(globals.length), ...globals.flat()]),
    ...section(7, [...leb(exports.length), ...exports.flat()]),
    ...section(10, [1, 2, 0, 0x0b]),
    ...section(11, [1, 0, 0x41, ...sleb(1024), 0x0b, 4, 1, 2, 3, 4]),
    ...section(0, [...name("fixture"), 0xde, 0xad]),
  ]);
};

/**
 * Splits a module into its sections, for comparing them.
 * @param {Uint8Array} bytes The module.
 * @returns {{ id: number, bytes: Buffer }[]} Each section with its header.
 */
export const sectionsOf = (bytes) => {
  const out = [];
  let p = 8;
  while (p < bytes.length) {
    let size = 0;
    let scale = 1;
    let q = p + 1;
    for (;;) {
      const byte = bytes[q++];
      size += (byte & 0x7f) * scale;
      scale *= 128;
      if ((byte & 0x80) === 0) break;
    }
    out.push({ id: bytes[p], bytes: Buffer.from(bytes.subarray(p, q + size)) });
    p = q + size;
  }
  return out;
};
