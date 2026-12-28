#!/usr/bin/env node
/**
 * Generate the Unicode case tables of `std/case.ts`.
 *
 *   node scripts/gen-case-tables.mjs           rewrite the tables
 *   node scripts/gen-case-tables.mjs --check   exit 1 if they differ by a byte, or if one
 *                                              disagrees with this Node's `toUpperCase`,
 *                                              `toLowerCase`, `\p{Cased}` or `\p{Case_Ignorable}`
 *
 * The tables are the region of `std/case.ts` between the
 * `gen-case-tables:begin` and `gen-case-tables:end` lines. They are read from
 * the Unicode Character Database files below, each pinned by its URL and
 * sha256 and cached under `build/ucd/`, at the Unicode version the ICU of the
 * Node that CI pins ships (`process.versions.unicode`). They live inside
 * `case.ts` rather than in a module of their own because a file under `std/`
 * is a public `nish/` module. The script is run by hand: it fetches, so
 * `npm run lint` does not call it, and `node tests/run.js "case mapping"`
 * holds the compiled module to Node instead.
 *
 * Every number is base-64 digits, each one byte `0` (48) to `o` (111), most
 * significant first, at a fixed width, so a table is searched where it lies.
 *
 * **A mapping table** (`CASE_UPPER_RUNS`, `CASE_LOWER_RUNS`) is one record of
 * nine digits per run of code points that change the same way, in order:
 *
 * - four digits, the first code point;
 * - two digits, the count less one, times 4, plus the kind: 0 for a run of
 *   neighbours and 1 for a run of every other code point, which both move by
 *   one distance, and 2 for neighbours that each become up to three;
 * - three digits, the distance plus `CASE_DISTANCE_BIAS`, or for kind 2 the
 *   number of the first one's entry in the expansion table.
 *
 * The ASCII letters are left out, as the module maps them itself.
 *
 * **An expansion table** (`CASE_UPPER_EXPANSIONS`, `CASE_LOWER_EXPANSIONS`) is
 * nine digits per entry: three code points of three digits, 0 for none.
 *
 * **A set** (`CASE_CASED`, `CASE_IGNORABLE`) is six digits per run of code
 * points: four for the first and two for the count less one.
 */
import { createHash } from "node:crypto"
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
const target = path.join(root, "std", "case.ts")
const cacheDir = path.join(root, "build", "ucd")

const UNICODE_VERSION = "17.0.0"
const UCD = `https://www.unicode.org/Public/${UNICODE_VERSION}/ucd`
/** Each file the tables read, and its sha256. */
const FILES = {
  "DerivedCoreProperties.txt": "24c7fed1195c482faaefd5c1e7eb821c5ee1fb6de07ecdbaa64b56a99da22c08",
  "SpecialCasing.txt": "efc25faf19de21b92c1194c111c932e03d2a5eaf18194e33f1156e96de4c9588",
  "UnicodeData.txt": "2e1efc1dcb59c575eedf5ccae60f95229f706ee6d031835247d843c11d96470c",
}

const BEGIN = "// gen-case-tables:begin"
const END = "// gen-case-tables:end"

const MAX_CP = 0x10ffff
/** What is added to a distance so that it is never negative: half of three digits. */
const DISTANCE_BIAS = 131072
/** The most code points one record holds: its count and kind share two digits. */
const RUN_LIMIT = 1024
/** The most code points one run of a set holds. */
const SET_RUN_LIMIT = 4096
/**
 * The longest literal a table is written in. The compiler joins the pieces of a
 * constant, so the split costs a program nothing. `scripts/old-idioms.mjs`
 * takes time quadratic in a literal's length.
 */
const PIECE = 1024

const KIND_NEIGHBOURS = 0
const KIND_ALTERNATE = 1
const KIND_EXPANSION = 2

// ---- The UCD files --------------------------------------------------------------

const readUcd = async (name) => {
  const file = path.join(cacheDir, UNICODE_VERSION, name)
  let bytes = fs.existsSync(file) ? fs.readFileSync(file) : null
  if (bytes === null) {
    const res = await fetch(`${UCD}/${name}`)
    if (!res.ok) {
      throw new Error(`gen-case-tables: ${UCD}/${name}: HTTP ${res.status}`)
    }
    bytes = Buffer.from(await res.arrayBuffer())
  }
  const sum = createHash("sha256").update(bytes).digest("hex")
  if (sum !== FILES[name]) {
    throw new Error(`gen-case-tables: ${name} has sha256 ${sum}, not the pinned ${FILES[name]}`)
  }
  fs.mkdirSync(path.dirname(file), { recursive: true })
  fs.writeFileSync(file, bytes)
  return bytes.toString("utf8")
}

/** The data lines of a UCD file, split on `;` and trimmed, comments dropped. */
const records = (text) =>
  text
    .split("\n")
    .map((line) => line.replace(/#.*/, "").trim())
    .filter((line) => line !== "")
    .map((line) => line.split(";").map((f) => f.trim()))

const codePoints = (field) => field.split(" ").map((hex) => Number.parseInt(hex, 16))

/** The merged, sorted `[lo, hi]` runs of the code points with the property `name`. */
const property = (rows, name) => {
  const out = []
  const spans = rows
    .filter((row) => row[1] === name)
    .map((row) => row[0].split("..").map((hex) => Number.parseInt(hex, 16)))
    .map(([lo, hi]) => [lo, hi ?? lo])
    .sort((a, b) => a[0] - b[0])
  for (const [lo, hi] of spans) {
    const last = out[out.length - 1]
    if (last && lo === last[1] + 1) {
      last[1] = hi
    } else {
      out.push([lo, hi])
    }
  }
  return out
}

/**
 * Each code point above ASCII that changes, to the code points it becomes.
 * SpecialCasing.txt's unconditional rows replace UnicodeData.txt's one-to-one
 * mappings. Its conditional ones are left out: they are the Lithuanian and
 * Turkic rules, which only the locale methods apply, and Final_Sigma, which is
 * the module's own code.
 */
const mappings = (data, special, dataField, specialField) => {
  const out = new Map()
  for (const row of data) {
    if (row[dataField] !== "") {
      out.set(Number.parseInt(row[0], 16), codePoints(row[dataField]))
    }
  }
  for (const row of special) {
    // An unconditional row is four fields and the empty one its last `;` leaves.
    if (row[4] === "") {
      out.set(Number.parseInt(row[0], 16), codePoints(row[specialField]))
    }
  }
  return new Map(
    [...out]
      .filter(([cp, to]) => cp >= 0x80 && !(to.length === 1 && to[0] === cp))
      .sort((a, b) => a[0] - b[0])
  )
}

// ---- Encoding -------------------------------------------------------------------

const digits = (value, width) => {
  if (value < 0 || value >= 64 ** width) {
    throw new Error(`gen-case-tables: ${value} does not fit ${width} digits`)
  }
  let out = ""
  for (let i = width - 1; i >= 0; i--) {
    out += String.fromCharCode(48 + (Math.floor(value / 64 ** i) % 64))
  }
  return out
}

/** A mapping's records and its expansions, both as digits. */
const encodeMappings = (map) => {
  const runs = []
  let expansions = ""
  let entries = 0
  for (const [cp, to] of map) {
    const last = runs[runs.length - 1]
    const gap = last ? cp - last.end : 0
    if (to.length > 1) {
      if (last?.kind === KIND_EXPANSION && gap === 1) {
        last.end = cp
        last.count++
      } else {
        runs.push({ first: cp, end: cp, count: 1, kind: KIND_EXPANSION, value: entries })
      }
      expansions += [to[0], to[1], to[2] ?? 0].map((c) => digits(c, 3)).join("")
      entries++
      continue
    }
    const value = to[0] - cp + DISTANCE_BIAS
    const fits =
      last &&
      last.kind !== KIND_EXPANSION &&
      last.value === value &&
      last.count < RUN_LIMIT &&
      (gap === 1 || gap === 2)
    if (fits && (last.count === 1 || last.kind === (gap === 1 ? KIND_NEIGHBOURS : KIND_ALTERNATE))) {
      last.kind = gap === 1 ? KIND_NEIGHBOURS : KIND_ALTERNATE
      last.end = cp
      last.count++
    } else {
      runs.push({ first: cp, end: cp, count: 1, kind: KIND_NEIGHBOURS, value })
    }
  }
  const text = runs
    .map((r) => digits(r.first, 4) + digits((r.count - 1) * 4 + r.kind, 2) + digits(r.value, 3))
    .join("")
  return { runs: text, expansions }
}

const encodeSet = (spans) => {
  let out = ""
  for (const [lo, hi] of spans) {
    for (let first = lo; first <= hi; first += SET_RUN_LIMIT) {
      out += digits(first, 4) + digits(Math.min(hi - first, SET_RUN_LIMIT - 1), 2)
    }
  }
  return out
}

/** One declaration, laid out as Biome lays it out: on one line where it fits in 120 columns. */
const constant = (doc, name, value) => {
  const head = `const ${name}: string =`
  const pieces = []
  for (let at = 0; at < value.length; at += PIECE) {
    pieces.push(JSON.stringify(value.slice(at, at + PIECE)))
  }
  const text = pieces.join(" +\n  ")
  const gap = head.length + 1 + text.length <= 120 ? " " : "\n  "
  return `/** ${doc} */\n${head}${gap}${text}\n`
}

const region = (built) =>
  `${BEGIN} -- generated by scripts/gen-case-tables.mjs; edit that, not this.\n` +
  constant(
    `What \`toUpperCase\` changes above ASCII, in runs of nine digits (Unicode ${UNICODE_VERSION}).`,
    "CASE_UPPER_RUNS",
    built.upper.runs
  ) +
  constant(
    "What a character that `toUpperCase` lengthens becomes: three code points of three digits.",
    "CASE_UPPER_EXPANSIONS",
    built.upper.expansions
  ) +
  constant(
    "What `toLowerCase` changes above ASCII, as `CASE_UPPER_RUNS` is.",
    "CASE_LOWER_RUNS",
    built.lower.runs
  ) +
  constant(
    "What a character that `toLowerCase` lengthens becomes, as `CASE_UPPER_EXPANSIONS` is.",
    "CASE_LOWER_EXPANSIONS",
    built.lower.expansions
  ) +
  constant("The property `Cased`, in runs of six digits.", "CASE_CASED", built.cased) +
  constant("The property `Case_Ignorable`, as `CASE_CASED` is.", "CASE_IGNORABLE", built.ignorable) +
  END

// ---- The check against Node -----------------------------------------------------

/** What this Node answers and the UCD files do not, one line each. */
const checkNode = (db) => {
  if (process.versions.unicode !== UNICODE_VERSION.replace(/\.0$/, "")) {
    return [
      `this Node has Unicode ${process.versions.unicode} and the tables ${UNICODE_VERSION}; run the Node that CI pins`,
    ]
  }
  const bad = []
  const has = (spans) => {
    const all = new Set()
    for (const [lo, hi] of spans) {
      for (let c = lo; c <= hi; c++) {
        all.add(c)
      }
    }
    return all
  }
  const cased = has(db.cased)
  const ignorable = has(db.ignorable)
  for (let c = 0x80; c <= MAX_CP; c++) {
    if (c >= 0xd800 && c <= 0xdfff) {
      continue
    }
    const s = String.fromCodePoint(c)
    const at = `U+${c.toString(16)}`
    if (String.fromCodePoint(...(db.upper.get(c) ?? [c])) !== s.toUpperCase()) {
      bad.push(`${at}: toUpperCase differs`)
    }
    if (String.fromCodePoint(...(db.lower.get(c) ?? [c])) !== s.toLowerCase()) {
      bad.push(`${at}: toLowerCase differs`)
    }
    if (cased.has(c) !== /^\p{Cased}$/u.test(s)) {
      bad.push(`${at}: Cased differs`)
    }
    if (ignorable.has(c) !== /^\p{Case_Ignorable}$/u.test(s)) {
      bad.push(`${at}: Case_Ignorable differs`)
    }
  }
  return bad
}

// ---- Main -----------------------------------------------------------------------

const unicodeData = records(await readUcd("UnicodeData.txt"))
const specialCasing = records(await readUcd("SpecialCasing.txt"))
const derived = records(await readUcd("DerivedCoreProperties.txt"))
const ucd = {
  upper: mappings(unicodeData, specialCasing, 12, 3),
  lower: mappings(unicodeData, specialCasing, 13, 1),
  cased: property(derived, "Cased"),
  ignorable: property(derived, "Case_Ignorable"),
}
const tables = {
  upper: encodeMappings(ucd.upper),
  lower: encodeMappings(ucd.lower),
  cased: encodeSet(ucd.cased),
  ignorable: encodeSet(ucd.ignorable),
}
const bytes = [
  tables.upper.runs,
  tables.upper.expansions,
  tables.lower.runs,
  tables.lower.expansions,
  tables.cased,
  tables.ignorable,
].reduce((sum, table) => sum + table.length, 0)

const source = fs.readFileSync(target, "utf8")
const begin = source.indexOf(BEGIN)
const regionEnd = source.indexOf(END)
if (begin < 0 || regionEnd < begin) {
  throw new Error(`gen-case-tables: no ${BEGIN} … ${END} region in std/case.ts`)
}
const next = source.slice(0, begin) + region(tables) + source.slice(regionEnd + END.length)

if (process.argv.includes("--check")) {
  const bad = checkNode(ucd)
  if (next !== source) {
    bad.push("std/case.ts: the tables differ from the generator's; run node scripts/gen-case-tables.mjs")
  }
  for (const line of bad) {
    console.error(`gen-case-tables: ${line}`)
  }
  if (bad.length > 0) {
    process.exit(1)
  }
  console.log(`gen-case-tables: the tables match Unicode ${UNICODE_VERSION} and this Node (${bytes} bytes)`)
} else {
  fs.writeFileSync(target, next)
  console.log(
    `gen-case-tables: upper ${tables.upper.runs.length} + ${tables.upper.expansions.length} bytes, lower ${tables.lower.runs.length} + ${tables.lower.expansions.length}, cased ${tables.cased.length}, ignorable ${tables.ignorable.length}, ${bytes} in all; wrote std/case.ts`
  )
}
