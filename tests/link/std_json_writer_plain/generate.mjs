// Writes expected.out: the line main.ts prints for each length, worked out
// from `JSON.stringify` of the same values, each string read a byte a
// character (latin1), so every escape is JavaScript's spelling:
//
//   node tests/link/std_json_writer_plain/generate.mjs
//
// The values, their order and the hash are main.ts's; a change to one is a
// change to both.
import fs from "node:fs"
import path from "node:path"

const codes = [...Array.from({ length: 36 }, (_, c) => c), 91, 92, 93, 127, 128, 162, 220, 255]
const text = (n, p, code) => String.fromCharCode(...Array.from({ length: n }, (_, i) => (i === p ? code : 97 + (i % 26))))

const hashInto = (hash, json) => {
  for (const b of Buffer.from(json, "latin1")) {
    hash = Math.imul(hash ^ b, 16777619) >>> 0
  }
  return hash
}

const lines = []
for (let n = 0; n <= 36; n++) {
  const strings = [text(n, -1, 0)]
  for (const code of codes) {
    for (let p = 0; p < n; p++) {
      strings.push(text(n, p, code))
    }
  }
  // Built from parts, not as an object: a key "0" would sort before "a".
  const member = (s) => `{"a":true,${JSON.stringify(s)}:false}`
  const texts = [...strings.map((s) => JSON.stringify(s)), ...strings.map(member), member(strings[0])]
  lines.push(`${n}: ${texts.length} texts, hash ${texts.reduce(hashInto, 2166136261)}`)
}
let hash = 2166136261
let writes = 0
const ints = [...Array.from({ length: 2201 }, (_, i) => i - 1100), 9999, 10000, 99999, 100000, 2147483647, -2147483648]
for (const v of ints) {
  // `u32` where it holds the value, `i32` and `i64`: each once at its size and once a byte short.
  for (let width = v < 0 ? 1 : 0; width < 3; width++) {
    hash = hashInto(hash, JSON.stringify(v))
    writes += 2
  }
}
// A text of n bytes is written into every buffer from one that ends where the text
// starts to one nine bytes over: `true`, `false` and `null` at each of two offsets,
// and the quoted keys.
const lengths = [4, 5, 4, 4, 5, 4, ...Array.from({ length: 81 }, (_, n) => n)]
const room = lengths.reduce((sum, n) => sum + n + 10, 0)
lines.push(`integers: ${writes} writes, hash ${hash}`, `room: ${room} writes`, "0 wrong")
fs.writeFileSync(path.join(import.meta.dirname, "expected.out"), `${lines.join("\n")}\n`)
