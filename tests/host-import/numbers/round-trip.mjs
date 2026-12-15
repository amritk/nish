// Driven by tests/run.js's wasm-parse-number section (#3178): the module's
// parity corpus first, its lines compared with the native process's; then
// numbers of 20 to 60 significant digits and exponents past the fast path's
// cap, decoded by the module's typed JSON, and halfway points read by its
// parseFloat, each against JSON.parse, which is
// correctly rounded too, so the two answer the same bits; then the other
// builtins that link now.
import { readFileSync } from "node:fs"
import { loadSync } from "./main.mjs"

const m = loadSync(readFileSync(new URL("./main.wasm", import.meta.url)), { onPanic: () => {} })
console.log(m.numbers())
const inbox = m.views().storage.INBOX
const bits = (x) => {
  const view = new DataView(new ArrayBuffer(8))
  view.setFloat64(0, x)
  return view.getBigUint64(0)
}
// A fixed generator, so a failure names the same text on every run.
let seed = 0x2545f491
const next = (n) => {
  seed = (Math.imul(seed, 1103515245) + 12345) >>> 0
  return seed % n
}
const digits = (n) => Array.from({ length: n }, (_, i) => String(i === 0 ? 1 + next(9) : next(10))).join("")
let checked = 0
const wrong = []
for (let i = 0; i < 2000; i++) {
  const whole = digits(20 + next(41))
  const point = next(whole.length + 1)
  const exponent = next(4) === 0 ? 0 : next(700) - 350
  const text = `${next(2) === 0 ? "-" : ""}${whole.slice(0, point) || "0"}.${whole.slice(point) || "0"}e${exponent}`
  const n = new TextEncoder().encodeInto(`{"id":"n","price":${text}}`, inbox).written
  const want = JSON.parse(text)
  if (bits(m.price(n)) === bits(want)) checked++
  else wrong.push(text)
}
// The halfway points between neighbouring doubles, written out in full, and the
// same points a unit of the last digit either side: each rounds by its sticky
// digits. A subnormal's halfway runs to 767 digits, past the decoder's number
// cap, so these go to `parseFloat` itself.
for (const x of [1, 0.1, 1e23, 5e-324, 2.2250738585072014e-308, 1.7976931348623157e308, 9007199254740993]) {
  const below = Number(BigInt.asUintN(64, bits(x)))
  const view = new DataView(new ArrayBuffer(8))
  view.setBigUint64(0, BigInt(below))
  const low = view.getFloat64(0)
  view.setBigUint64(0, BigInt(below) + 1n)
  const high = view.getFloat64(0)
  if (!Number.isFinite(high)) continue
  // low + (high - low) / 2 exactly, as a decimal: a double's halfway is a dyadic rational.
  const exact = (y) => {
    view.setFloat64(0, y)
    const raw = view.getBigUint64(0)
    const e = Number((raw >> 52n) & 0x7ffn)
    const mant = (raw & ((1n << 52n) - 1n)) | (e === 0 ? 0n : 1n << 52n)
    return [mant * 2n, (e === 0 ? 1 : e) - 1075 - 1]
  }
  const [a, e] = exact(low)
  const [b] = exact(high)
  const mid = (a + b) / 2n
  for (const delta of [-1n, 0n, 1n]) {
    // mid * 2^e = mid * 5^-e / 10^-e for e < 0; written with enough digits, plus delta in the last.
    const text = e < 0 ? `${mid * 5n ** BigInt(-e) * 10n + delta}e-${-e + 1}` : `${mid * 2n ** BigInt(e) * 10n + delta}e-1`
    const n = new TextEncoder().encodeInto(text, inbox).written
    if (bits(m.parsed(n)) === bits(JSON.parse(text))) checked++
    else wrong.push(text)
  }
}
console.log(`slow ${checked} wrong ${JSON.stringify(wrong.slice(0, 3))}`)
console.log(`where ${m.where()} wiped ${m.wiped()} logs ${m.logs()}`)
