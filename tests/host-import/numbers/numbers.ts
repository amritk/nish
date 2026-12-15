// The number-reading parity corpus of tests/run.js's `wasm-parse-number`
// section (#3178): every text read by `parseFloat`, `Number` and `parseInt`,
// and every JSON number a typed decode reads, the same source built native and
// for wasm32, compared line for line as the answers' bits. Native answers come
// from `strtod`, wasm32 ones from the freestanding parser in
// runtime/runtime-text.c. The texts sit in arrays so each is read at run time,
// never folded by the compiler.
import { JsonLimits } from "nish/json-tokenizer"
import { JsonDecoder, jsonDecode } from "nish/json-typed"

/** The record a typed decode fills; `price` takes every JSON number below. */
export class Priced {
  id: string = ""
  price: f64 = 0
}

// The long texts no literal is worth writing: built here, ASCII digits only.
const zeros = (n: i32): string => {
  const out: string[] = []
  for (let i = 0; i < n; i++) {
    out.push("0")
  }
  return out.join("")
}

/** The bytes of an ASCII text. */
const ascii = (s: string): u8[] => {
  const out: u8[] = []
  for (let i = 0; i < toI32(s.length); i++) {
    out.push(toU8(s.charCodeAt(i)))
  }
  return out
}

const hex = (x: f64): string => {
  const out: string[] = []
  for (let shift: i64 = 60; shift >= 0; shift -= 4) {
    const nibble: i32 = toI32((f64ToBits(x) >>> shift) & 15)
    if (nibble >= 0 && nibble < 16) {
      out.push(String.fromCharCode(nibble < 10 ? 48 + nibble : 87 + nibble))
    }
  }
  return out.join("")
}

/**
 * Decodes the JSON object in `src[0..end)` into a `Priced` and answers its
 * price, or NaN when the range is outside `src` or the decode fails.
 */
export const decodePrice = (src: u8[], end: i32): f64 => {
  if (end < 0 || end > toI32(src.length)) {
    return 0 / 0
  }
  const d = new JsonDecoder(src, 0, end, new JsonLimits())
  const out = new Priced()
  if (jsonDecode(d, out) !== 0) {
    return 0 / 0
  }
  return out.price
}

/** `parseFloat` of the text in `src[0..end)`, or NaN when the range is outside `src`. */
export const parseText = (src: u8[], end: i32): f64 => {
  if (end < 0 || end > toI32(src.length)) {
    return 0 / 0
  }
  return parseFloat(String.fromBytes(src, 0, end))
}

export const corpus = (): string => {
  const texts: string[] = [
    "0", "-0", "1", "-1.5", "0.1", "  42  ", "\t\n7", "42abc", "abc", "", " ", "1e", "1e+", ".5", "5.", ".",
    "Infinity", "-Infinity", "+Infinity", "infinity", "NaN", "0x1F", "-0x10", "0x", "0x.8p1", "0X1p-2",
    "1e400", "-1e400", "1e-400", "4.9e-324", "2.4703282292062327e-324", "2.4703282292062328e-324",
    "2.2250738585072011e-308", "2.2250738585072012e-308", "1.7976931348623157e308", "1.7976931348623158e308",
    "1.7976931348623159e308", "9007199254740993", "9007199254740992.5", "9007199254740993.0000000000000001",
    "123456789012345678901234567890", "0.000000000000000000000000000000000000000000001",
    "4.2e-127", "7.038531e-26", "8.98846567431158e307", "3.14159265358979323846264338327950288419716939937510",
    "99999999999999999999999", "9223372036854775807",
    "9223372036854775808", "-9223372036854775809", "  -12.5e1xyz", "1_000", "+5", "--5", "1e2147483648",
  ]
  const numbers: string[] = [
    "0", "-0", "1.5", "12345678901234567890123", "1e400", "-1e400", "1e-400", "4.9e-324",
    "2.4703282292062328e-324", "1.7976931348623158e308", "9007199254740993.0000000000000001",
    "3.14159265358979323846264338327950288419716939937510", "0.1e-310", "123456789e-330",
    "1e999999999", "-0.000000000000000000000000000000000001e-300",
  ]
  texts.push("1" + zeros(400) + "e-400")
  texts.push("0." + zeros(300) + "1")
  texts.push("-0." + zeros(323) + "247032822920623272")
  // Past the 800 digits kept: only the dropped 1 lifts this tie to ...994.
  texts.push("9007199254740993" + zeros(900) + "1e-901")
  const out: string[] = []
  for (let i = 0; i < toI32(texts.length); i++) {
    const s = texts[i]
    out.push(`${i} ${hex(parseFloat(s))} ${hex(Number(s))} ${parseInt(s)}`)
  }
  for (let i = 0; i < toI32(numbers.length); i++) {
    const doc = ascii(`{"id":"n","price":${numbers[i]}}`)
    out.push(`json ${i} ${hex(decodePrice(doc, toI32(doc.length)))}`)
  }
  return out.join("\n")
}
