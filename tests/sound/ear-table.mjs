#!/usr/bin/env node
/**
 * Test the measured ear table in `std/sound/ears-measured.ts` without the
 * download it was made from.
 *
 *   node tests/sound/ear-table.mjs --check   exit 1 with a line for each thing wrong
 *
 * It holds the size, the symmetry, the range of the delays, and that nothing
 * else in `std/` imports the table, so that only a program that asks for it
 * carries its data and owes its notice. How the table sounds beside the computed
 * one is held by `tests/link/sound_mixer`, which runs both through the same
 * checks. `node scripts/gen-ear-table.mjs --check` rebuilds the file from the
 * download.
 */
import crypto from "node:crypto"
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

if (process.argv[2] !== "--check" || process.argv.length !== 3) {
  console.error("usage: node tests/sound/ear-table.mjs --check")
  process.exit(2)
}

const std = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "std")
const source = fs.readFileSync(path.join(std, "sound", "ears-measured.ts"), "utf8")

const wrong = []
const expect = (holds, message) => {
  if (!holds) {
    wrong.push(message)
  }
}

const stamp = /^\/\/ Tables sha256: ([0-9a-f]{64})\n/m.exec(source)
const tables = stamp ? source.slice(stamp.index + stamp[0].length) : ""
expect(
  crypto.createHash("sha256").update(tables).digest("hex") === stamp?.[1],
  "the tables are not as scripts/gen-ear-table.mjs wrote them"
)

/** The numbers of the array `name`. */
const numbers = (name) => {
  const body = new RegExp(`^const ${name}: readonly i16\\[\\] = \\[([^\\]]*)\\]`, "m").exec(tables)
  return (body?.[1] ?? "").split(",").flatMap((text) => (text.trim() === "" ? [] : [Number(text)]))
}

const RINGS = 9
const SPOKES = 24
const SHAPE = 20
/** 31.5 samples, the longest delay an `Ear` has room for, in the table's 1/1024ths. */
const LONGEST = 32256
/** One, in the 1/8192ths of the filters. */
const WHOLE = 8192

const taps = numbers("TAPS")
const delays = numbers("DELAYS")
const row = (at) => taps.slice(at * SHAPE, (at + 1) * SHAPE)

expect(taps.length === RINGS * SPOKES * SHAPE, `there are ${taps.length} taps, not 4320`)
expect(delays.length === RINGS * SPOKES, `there are ${delays.length} delays, not 216`)
expect((taps.length + delays.length) * 2 <= 32 * 1024, "the samples take more than 32 KB")
expect(
  [...taps, ...delays].every((v) => Number.isInteger(v) && v >= -32768 && v <= 32767),
  "a number is not a 16-bit integer"
)

for (let ring = 0; ring < RINGS; ring++) {
  for (let spoke = 0; spoke < SPOKES; spoke++) {
    const at = ring * SPOKES + spoke
    const where = `ring ${ring}, spoke ${spoke}`
    const sum = row(at).reduce((a, b) => a + b, 0)
    expect(sum === WHOLE, `${where}: the taps add up to ${sum}, not ${WHOLE}`)
    // What reaches one ear late reaches the other as much early.
    const both = delays[at] + delays[ring * SPOKES + ((SPOKES - spoke) % SPOKES)]
    expect(Math.abs(both - LONGEST) <= 1, `${where}: the two ears' delays add up to ${both}, not ${LONGEST}`)
    if (spoke % 12 !== 0 && ring > 0 && ring < RINGS - 1) {
      expect(
        spoke < 12 ? delays[at] < LONGEST / 2 : delays[at] > LONGEST / 2,
        `${where}: the sound does not reach the near ear first`
      )
    }
    if (ring === 0 || ring === RINGS - 1) {
      expect(
        row(at).join() === row(ring * SPOKES).join() && delays[at] === LONGEST / 2,
        `${where}: straight up and straight down are not one direction each`
      )
    }
  }
}
expect(Math.min(...delays) === 0, `the shortest delay is ${Math.min(...delays)}, not 0`)
expect(Math.max(...delays) === LONGEST, `the longest delay is ${Math.max(...delays)}, not ${LONGEST}`)

for (const name of fs.readdirSync(std, { recursive: true })) {
  if (name.endsWith(".ts")) {
    const text = fs.readFileSync(path.join(std, name), "utf8")
    expect(!/^\s*(?:import|export|\}).*from\s+"[^"]*ears-measured/m.test(text), `std/${name} imports the table`)
  }
}

for (const line of wrong) {
  console.error(`ear-table: ${line}`)
}
if (wrong.length > 0) {
  process.exit(1)
}
console.log(`ear-table: ${delays.length} directions, ${(taps.length + delays.length) * 2} bytes of samples`)
