// `nish/collate` against its fixtures: tests/run.js, the `collate` section,
// runs this natively and under the Node prelude. Each argument is
// `<kind>=<file>`; each answers one line, with the first few failures after it.
import { collateCompare } from "nish/collate"
import { split } from "nish/text"

/** Whether this host stores text as UTF-8, and not as the UTF-16 of Node. */
const unitsAreBytes = (): boolean => toI32("\u00e9".length) === 2

/** Collects failures: how many there were, and the first five. */
class Failures {
  count: i32
  first: string[]

  constructor() {
    this.count = 0
    this.first = []
  }

  add(what: string): void {
    this.count = this.count + 1
    if (this.first.length < 5) {
      this.first.push(what)
    }
  }
}

const hexValue = (text: string): i32 => {
  let value: i32 = 0
  for (let i: i32 = 0; i < text.length; i++) {
    const unit: i32 = toI32(text.charCodeAt(i))
    value = (value & 0xffffff) * 16 + (unit < 58 ? unit - 48 : (unit | 32) - 87)
  }
  return value
}

/** Add the units of `cp` as this host stores text: UTF-8 bytes, or UTF-16 under Node. */
const pushCodePoint = (out: string[], cp: i32): void => {
  if (!unitsAreBytes()) {
    if (cp < 0x10000) {
      out.push(String.fromCharCode(cp))
    } else {
      out.push(String.fromCharCode(0xd800 + ((cp - 0x10000) >> 10)))
      out.push(String.fromCharCode(0xdc00 + (cp & 0x3ff)))
    }
  } else if (cp < 0x80) {
    out.push(String.fromCharCode(cp))
  } else if (cp < 0x800) {
    out.push(String.fromCharCode(0xc0 + (cp >> 6)))
    out.push(String.fromCharCode(0x80 + (cp & 63)))
  } else if (cp < 0x10000) {
    out.push(String.fromCharCode(0xe0 + (cp >> 12)))
    out.push(String.fromCharCode(0x80 + ((cp >> 6) & 63)))
    out.push(String.fromCharCode(0x80 + (cp & 63)))
  } else {
    out.push(String.fromCharCode(0xf0 + (cp >> 18)))
    out.push(String.fromCharCode(0x80 + ((cp >> 12) & 63)))
    out.push(String.fromCharCode(0x80 + ((cp >> 6) & 63)))
    out.push(String.fromCharCode(0x80 + (cp & 63)))
  }
}

/** The text of code points in hexadecimal, separated by spaces. */
const textOf = (field: string): string => {
  const out: string[] = []
  if (field !== "") {
    for (const hex of split(field, " ")) {
      pushCodePoint(out, hexValue(hex))
    }
  }
  return out.join("")
}

/** The text whose units, well formed or not, are given in hexadecimal. */
const unitsOf = (field: string): string => {
  const out: string[] = []
  for (const hex of split(field, " ")) {
    out.push(String.fromCharCode(hexValue(hex)))
  }
  return out.join("")
}

const report = (kind: string, asked: i32, failures: Failures): void => {
  console.log(`${kind}: ${asked} asked, ${failures.count} wrong`)
  for (const what of failures.first) {
    console.log(`  ${what}`)
  }
}

/** `a;b;sign` per line: the sign Node gave, and its opposite the other way round. */
const checkPairs = (lines: string[]): void => {
  const failures: Failures = new Failures()
  let asked: i32 = 0
  for (const line of lines) {
    if (line === "" || line.startsWith("#")) {
      continue
    }
    const fields: string[] = split(line, ";")
    const a: string = textOf(fields[0])
    const b: string = textOf(fields[1])
    const sign: i32 = fields[2] === "-1" ? -1 : hexValue(fields[2])
    const forward: i32 = collateCompare(a, b)
    const backward: i32 = collateCompare(b, a)
    asked = asked + 1
    if (forward !== sign || backward !== 0 - sign) {
      failures.add(`${line}: ${forward}, reversed ${backward}`)
    }
  }
  report("pairs", asked, failures)
}

const scalar = (cp: i32): i32 => (cp > 0x10ffff || (cp >= 0xd800 && cp < 0xe000) ? 0xfffd : cp)

const single = (cp: i32): string => {
  const out: string[] = []
  pushCodePoint(out, scalar(cp))
  return out.join("")
}

/** Per 4096 code points, the digest scripts/gen-collate.mjs took of Node's answers. */
const checkNeighbours = (lines: string[]): void => {
  const failures: Failures = new Failures()
  const texts: string[] = []
  for (let cp: i32 = 0; cp < 0x110000 + 256; cp++) {
    texts.push(single(cp))
  }
  let asked: i32 = 0
  for (let block: i32 = 0; block < 272; block++) {
    let digest: i32 = 0
    for (let i: i32 = 0; i < 4096; i++) {
      const cp: i32 = block * 4096 + i
      digest = (digest * 31 + collateCompare(texts[cp], texts[cp + 1]) + 1) & 0x3ffffff
      digest = (digest * 31 + collateCompare(texts[cp], texts[cp + 256]) + 1) & 0x3ffffff
    }
    asked = asked + 1
    if (`${digest}` !== lines[block]) {
      failures.add(`block ${block}: ${digest}, not ${lines[block]}`)
    }
  }
  report("neighbours", asked, failures)
}

const holdsSurrogate = (line: string): boolean => {
  for (const hex of split(line, " ")) {
    const cp: i32 = hexValue(hex)
    if (cp >= 0xd800 && cp < 0xe000) {
      return true
    }
  }
  return false
}

/** One text per line, each no lower than the one before it. */
const checkConformance = (lines: string[]): void => {
  const failures: Failures = new Failures()
  let asked: i32 = 0
  let before: string = ""
  for (const line of lines) {
    // A lone surrogate reads as U+FFFD here, which is not where the file has it.
    if (line === "" || line.startsWith("#") || holdsSurrogate(line)) {
      continue
    }
    const text: string = textOf(line)
    asked = asked + 1
    if (collateCompare(before, text) > 0 || collateCompare(text, before) < 0) {
      failures.add(`below the line before it: ${line}`)
    }
    before = text
  }
  report("conformance", asked, failures)
}

/** Under Node a string holds UTF-16, where the malformed units are the lone surrogates. */
const SURROGATES: string =
  "d800;fffd\ndfff;fffd\ndc00 d800;fffd fffd\nd800 61;fffd 61\nd800 d83d de00;fffd 1f600\nd83d de00;1f600"

/** `units;code points` per line: malformed text and the U+FFFD it reads as, on each path. */
const checkMalformed = (text: string): void => {
  const lines: string[] = split(unitsAreBytes() ? text : SURROGATES, "\n")
  const failures: Failures = new Failures()
  // Marks out of order send both sides through the path that allocates.
  const reordered: string = textOf("61 301 323")
  let asked: i32 = 0
  for (const line of lines) {
    if (line === "") {
      continue
    }
    const fields: string[] = split(line, ";")
    const raw: string = unitsOf(fields[0])
    const read: string = textOf(fields[1])
    asked = asked + 1
    if (
      collateCompare(raw, read) !== 0 ||
      collateCompare(reordered + raw, reordered + read) !== 0 ||
      collateCompare(raw, `${read}a`) !== -1
    ) {
      failures.add(line)
    }
  }
  report("malformed", asked, failures)
}

const repeated = (text: string, count: i32): string => {
  const out: string[] = []
  for (let i: i32 = 0; i < count; i++) {
    out.push(text)
  }
  return out.join("")
}

/** Texts of `count` characters that a careless search would take quadratic time over. */
const checkLong = (count: i32): void => {
  const failures: Failures = new Failures()
  const units: string[] = ["f71", "f71 f72", "301", "301 323", "e40 301", "61", "20", "ac01", "334 327"]
  for (const unit of units) {
    const text: string = repeated(textOf(unit), count)
    const marked: string = textOf("61") + text + textOf("f74 323")
    if (collateCompare(marked, marked) !== 0 || collateCompare(marked, `${marked}b`) !== -1) {
      failures.add(unit)
    }
  }
  report("long", toI32(units.length), failures)
}

export const main = (): i32 => {
  for (const argument of process.argv) {
    const at: i32 = toI32(argument.indexOf("="))
    if (at < 0) {
      continue
    }
    const kind: string = argument.slice(0, at)
    const value: string = argument.slice(at + 1)
    if (kind === "long") {
      checkLong(hexValue(value))
      continue
    }
    const text = readFileSync(value)
    if (text.isErr()) {
      console.log(`${value}: error ${text.error}`)
      return 1
    }
    const lines: string[] = split(text.value, "\n")
    if (kind === "pairs") {
      checkPairs(lines)
    } else if (kind === "neighbours") {
      checkNeighbours(lines)
    } else if (kind === "conformance") {
      checkConformance(lines)
    } else if (kind === "malformed") {
      checkMalformed(text.value)
    }
  }
  return 0
}
