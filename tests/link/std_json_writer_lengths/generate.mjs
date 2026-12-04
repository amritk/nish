// Writes expected.out: the line main.ts prints for each length, worked out
// from `JSON.stringify` of the same strings, each read a byte a character
// (latin1), so every escape is JavaScript's spelling:
//
//   node tests/link/std_json_writer_lengths/generate.mjs
//
// The strings, their order and the hash are main.ts's; a change to one is a
// change to both.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const shortKinds = [
  ...Array.from({ length: 32 }, (_, i) => i),
  34,
  92,
  127,
  128,
  255,
];
const longKinds = [34, 92, 0, 10, 31, 127, 128, 255];
const lengths = [
  ...Array.from({ length: 65 }, (_, i) => i),
  128,
  1024,
  4096,
  8192,
];
const plain = (n) => Array.from({ length: n }, (_, i) => 97 + (i % 26));

const lines = [];
for (const n of lengths) {
  const kinds = n <= 64 ? shortKinds : longKinds;
  const step = n <= 64 ? 1 : 61;
  const strings = [plain(n)];
  for (const k of kinds) {
    for (let p = 0; p < n; p += step) {
      const s = plain(n);
      s[p] = k;
      strings.push(s);
    }
  }
  for (const g of [1, 7, 37]) {
    const s = plain(n);
    for (let i = 0; i < n; i += g)
      s[i] = kinds[Math.trunc(i / g) % kinds.length];
    strings.push(s);
  }
  let hash = 2166136261;
  for (const s of strings) {
    const bytes = Buffer.from(
      JSON.stringify(String.fromCharCode(...s)),
      "latin1",
    );
    for (const b of bytes) hash = Math.imul(hash ^ b, 16777619) >>> 0;
  }
  lines.push(`${n}: ${strings.length} strings, hash ${hash}`);
}
lines.push("0 wrong");
const out = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "expected.out",
);
fs.writeFileSync(out, `${lines.join("\n")}\n`);
