#!/usr/bin/env node
/**
 * Generate the collation tables of `std/collate.ts` and the fixtures its tests read.
 *
 *   node scripts/gen-collate.mjs           rewrite the tables and the fixtures
 *   node scripts/gen-collate.mjs --check   exit 1 if any of them differs by a byte, or if
 *                                          the tables disagree with this Node's collator
 *
 * The tables are the region of `std/collate.ts` between the `gen-collate:begin`
 * and `gen-collate:end` lines. They are read from the CLDR and Unicode files
 * below, each pinned by its URL and sha256 and cached under `build/cldr/`, at
 * the CLDR release the ICU of the Node that CI pins ships
 * (`process.versions.cldr`). Both forms refuse any other Node, because the
 * fixtures are that Node's `localeCompare(…, "en")` answers: the tests read
 * the answers from the repository and never ask the ICU of the machine they
 * run on. The script is run by hand, like `scripts/gen-regex-unicode.mjs`.
 *
 * **A digit** is base 64, one byte `0` (48) to `o` (111), most significant
 * first. A digit past the end of a table reads as 0, so a table's trailing
 * zeros are not stored.
 *
 * **An element** is a collation element: a primary weight and the number of a
 * (secondary, tertiary) pair in `PAIRS`. Pair 0 is the common one and
 * pair 1 is all zero. Primaries are ranks, dense from 1: every primary of the
 * root order, the siniform scripts, then Han in the radical order ICU sorts
 * by. An unassigned code point's primary is `UNASSIGNED` plus itself,
 * and a rank stored above that is for U+FFFD and U+FFFF, which sort after
 * every unassigned code point.
 *
 * **The code points** are cut into runs that never leave a 256-code-point
 * page. `PAGES` has per page its first run and its number of runs;
 * `RUNS` per run its first offset in the page and the primary of its
 * first code point, which rises by one along the run unless it is 0;
 * `STYLES` per run its pair and three flags. The pages whose runs all
 * have style 0, nearly all of Han, come last, so their styles are the trailing
 * zeros nobody stores. A run flagged as an expansion is one code point, and
 * its primary field is where its elements start in `ELEMENTS`.
 *
 * **Normalization** is kept to what order can see. `DECOMPOSED` lists
 * only the code points whose decomposition holds a combining mark or a part
 * of a contraction; any other sorts the same decomposed or not. Hangul
 * syllables are arithmetic, in the module.
 *
 * **Contractions** are a trie: a state (a code point, or 0x110000 plus an
 * offset in `ELEMENTS` for the contraction matched so far) and the
 * next code point give the offset of the longer contraction's elements.
 */
import { createHash } from "node:crypto"
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { gzipSync, gunzipSync } from "node:zlib"

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
const target = path.join(root, "std", "collate.ts")
const fixtures = path.join(root, "tests", "collate")
const cacheDir = path.join(root, "build", "cldr")

const CLDR_VERSION = "48"
const UNICODE_VERSION = "17.0.0"
const CLDR = `https://raw.githubusercontent.com/unicode-org/cldr/release-${CLDR_VERSION}`
const CONFORMANCE = "CollationTest_CLDR_NON_IGNORABLE_SHORT.txt"
/** Each file the tables and the fixtures read: its URL and its sha256. */
const FILES = {
  "allkeys_CLDR.txt": [
    `${CLDR}/common/uca/allkeys_CLDR.txt`,
    "f6f8961f6c51373bdc00b09fb61cc8c07bec4122bc4b8bcb50ff71c4b0901ab5",
  ],
  "FractionalUCA.txt": [
    `${CLDR}/common/uca/FractionalUCA.txt`,
    "591153cea3a1c33d69cf6ebefd3a7cd667bfb86a59ad2b5597b88c666bd6d521",
  ],
  [CONFORMANCE]: [
    `${CLDR}/common/uca/${CONFORMANCE}`,
    "7063c05ad292803f8d4269abc64e2ce50ab96d0038f799670ed325f9a5e20bb8",
  ],
  "UnicodeData.txt": [
    `https://www.unicode.org/Public/${UNICODE_VERSION}/ucd/UnicodeData.txt`,
    "2e1efc1dcb59c575eedf5ccae60f95229f706ee6d031835247d843c11d96470c",
  ],
}

const BEGIN = "// gen-collate:begin"
const END = "// gen-collate:end"

const UNASSIGNED_LEAD = 0xfbc0
const MAX_CP = 0x10ffff
/** A contraction state at or above this is an element offset, not a code point. */
const STATE_BASE = MAX_CP + 1
/** Pages below this many are indexed directly; planes 4 to 13 are unassigned throughout. */
const LOW_PAGES = 0x400
/** The one assigned stretch above them: tags and the variation selector supplement. */
const HIGH_PAGES = [0xe00, 0xe01]

const FLAG_JOINS = 512
const FLAG_EXPANSION = 1024
const FLAG_UNASSIGNED = 2048
const LAST_ELEMENT = 512

const text = (cps) => String.fromCodePoint(...cps)
const hex = (cp) => cp.toString(16)
const isSurrogate = (cp) => cp >= 0xd800 && cp <= 0xdfff
const isSyllable = (cp) => cp >= 0xac00 && cp <= 0xd7a3

const die = (message) => {
  throw new Error(`gen-collate: ${message}`)
}

/** A rule the module's code relies on, checked on every table build. */
const must = (ok, rule) => {
  if (!ok) {
    die(`the data breaks a rule std/collate.ts relies on: ${rule}`)
  }
}

// ---- The pinned files -------------------------------------------------------------

const readPinned = async (name) => {
  const [url, pin] = FILES[name]
  const file = path.join(cacheDir, CLDR_VERSION, name)
  const isCached = fs.existsSync(file)
  let bytes = isCached ? fs.readFileSync(file) : null
  if (!isCached) {
    const res = await fetch(url)
    if (!res.ok) {
      die(`${url}: HTTP ${res.status}`)
    }
    bytes = Buffer.from(await res.arrayBuffer())
  }
  const sum = createHash("sha256").update(bytes).digest("hex")
  if (sum !== pin) {
    die(`${name} has sha256 ${sum}, not the pinned ${pin}`)
  }
  if (!isCached) {
    fs.mkdirSync(path.dirname(file), { recursive: true })
    fs.writeFileSync(file, bytes)
  }
  return bytes.toString("utf8")
}

/** Han in the order ICU sorts it: the radical lists of FractionalUCA.txt, ranges spelled `a-b`. */
const parseHan = (lines) => {
  const order = new Map()
  for (const line of lines) {
    const m = /^\[radical \S+?=.*?:(.*)\]$/u.exec(line)
    if (m === null) {
      continue
    }
    const chars = [...m[1]]
    for (let i = 0; i < chars.length; i++) {
      const from = chars[i].codePointAt(0)
      const to = chars[i + 1] === "-" ? chars[i + 2].codePointAt(0) : from
      for (let cp = from; cp <= to; cp++) {
        must(!order.has(cp), "a Han character is in one radical list")
        order.set(cp, order.size)
      }
      i += to === from ? 0 : 2
    }
  }
  return order
}

/**
 * The weights as UCA states them: `keys` from a string of one to three code
 * points to its elements, `ccc`, and `implicit` for a code point with no key.
 * A primary is the number `lead * 0x10000 + trail`, the trail being the second
 * half of an implicit weight, so that one number holds the whole primary.
 */
const load = async () => {
  const [allkeys, fractional, unicodeData, conformance] = await Promise.all(
    ["allkeys_CLDR.txt", "FractionalUCA.txt", "UnicodeData.txt", CONFORMANCE].map(readPinned)
  )
  const fractionalLines = fractional.split("\n")
  const han = parseHan(fractionalLines)
  const hanPrimary = (rank) => (0xfb40 + (rank >> 15)) * 0x10000 + (rank & 0x7fff) + 0x8000

  const keys = new Map()
  for (const line of allkeys.split("\n")) {
    if (!/^[0-9A-F]/.test(line)) {
      continue
    }
    const [cps, weights] = line.split("#")[0].split(";")
    const raw = [...weights.matchAll(/\[[.*](\w+)\.(\w+)\.(\w+)\]/g)].map((m) =>
      m.slice(1).map((w) => Number.parseInt(w, 16))
    )
    const elements = []
    for (let i = 0; i < raw.length; i++) {
      const [lead, second, third] = raw[i]
      if (lead >= 0xfb40 && lead < UNASSIGNED_LEAD) {
        // An implicit Han weight, two elements that spell a code point.
        const cp = ((lead & 0x3f) << 15) | (raw[i + 1][0] & 0x7fff)
        must(han.has(cp), `U+${hex(cp)}, a Han weight in allkeys_CLDR.txt, has a radical`)
        elements.push([hanPrimary(han.get(cp)), second, third])
        i++
      } else {
        elements.push([lead * 0x10000, second, third])
      }
    }
    keys.set(
      text(
        cps
          .trim()
          .split(" ")
          .map((h) => Number.parseInt(h, 16))
      ),
      elements
    )
  }
  for (const line of fractionalLines) {
    // The siniform scripts: allkeys_CLDR.txt leaves their weights to a formula,
    // which this file writes out in the comment of each line.
    const m = /^([0-9A-F]+); \[.*\[(FB\w\w)\.0020\.0002\]\[(\w{4})\.0000\.0000\]\t\*/.exec(line)
    if (m !== null) {
      const ch = text([Number.parseInt(m[1], 16)])
      if (!keys.has(ch)) {
        keys.set(ch, [[Number.parseInt(m[2], 16) * 0x10000 + Number.parseInt(m[3], 16), 0x20, 2]])
      }
    }
  }
  for (const [cp, rank] of han) {
    keys.set(text([cp]), [[hanPrimary(rank), 0x20, 2]])
  }
  const ccc = new Map()
  for (const line of unicodeData.split("\n")) {
    const field = line.split(";")
    if (field.length > 3 && field[3] !== "0") {
      ccc.set(Number.parseInt(field[0], 16), Number(field[3]))
    }
  }
  return { keys, ccc, conformance }
}

// ---- The model: UCA as its specification states it ----------------------------------

/** The canonical combining class of a character. */
const cccOf = (db, ch) => db.ccc.get(ch.codePointAt(0)) ?? 0

/** The elements of `s` by UTS #10 step S2, over NFD: slow, and simple enough to trust. */
const modelElements = (db, s) => {
  const chars = [...s.normalize("NFD")]
  const out = []
  for (let i = 0; i < chars.length; ) {
    let match = chars[i]
    let next = i + 1
    for (let n = 2; n <= 3 && i + n <= chars.length; n++) {
      const longer = chars.slice(i, i + n).join("")
      if (db.keys.has(longer)) {
        match = longer
        next = i + n
      }
    }
    let last = 0
    for (let k = next; k < chars.length; ) {
      const c = cccOf(db, chars[k])
      if (c === 0) {
        break
      }
      if (c !== last && db.keys.has(match + chars[k])) {
        match += chars[k]
        chars.splice(k, 1)
      } else {
        last = c
        k++
      }
    }
    const cp = match.codePointAt(0)
    out.push(...(db.keys.get(match) ?? [[UNASSIGNED_LEAD * 0x10000 + cp, 0x20, 2]]))
    i = next
  }
  return out
}

/** The three levels in one array, each ended by a 0, which is below every weight. */
const modelKey = (db, s) => {
  const elements = modelElements(db, s)
  const key = []
  for (let level = 0; level < 3; level++) {
    for (const e of elements) {
      if (e[level] !== 0) {
        key.push(e[level])
      }
    }
    key.push(0)
  }
  return key
}

const compareKeys = (a, b) => {
  for (let i = 0; i < a.length && i < b.length; i++) {
    if (a[i] !== b[i]) {
      return a[i] < b[i] ? -1 : 1
    }
  }
  return Math.sign(a.length - b.length)
}

// ---- The tables ---------------------------------------------------------------------

const digits = (value, n) => {
  must(Number.isInteger(value) && value >= 0 && value < 64 ** n, `${value} fits ${n} digits`)
  let out = ""
  for (let i = 0, rest = value; i < n; i++, rest = Math.floor(rest / 64)) {
    out = String.fromCharCode(48 + (rest % 64)) + out
  }
  return out
}

const tables = (db) => {
  const contractions = [...db.keys.keys()].filter((k) => [...k].length > 1)
  const seconds = new Set(contractions.flatMap((k) => [...k].slice(1)))
  const parts = new Set(contractions.flatMap((k) => [...k]))

  // Ranks.
  const primaries = new Set()
  for (const elements of db.keys.values()) {
    for (const e of elements) {
      primaries.add(e[0])
    }
  }
  primaries.delete(0)
  const sorted = [...primaries].sort((a, b) => a - b)
  const rank = new Map(sorted.map((p, i) => [p, i + 1]))
  const unassigned = 1 + sorted.filter((p) => p < UNASSIGNED_LEAD * 0x10000).length
  must(sorted.length - unassigned + 1 === 2, "only U+FFFD and U+FFFF sort above the unassigned")

  // Pairs, the most used first after the two fixed ones.
  const uses = new Map([
    ["32,2", Number.POSITIVE_INFINITY],
    ["0,0", Number.MAX_VALUE],
  ])
  for (const elements of db.keys.values()) {
    for (const e of elements) {
      const pair = `${e[1]},${e[2]}`
      uses.set(pair, (uses.get(pair) ?? 0) + 1)
    }
  }
  const pairs = [...uses].sort((a, b) => b[1] - a[1]).map(([pair]) => pair)
  const pairIndex = new Map(pairs.map((pair, i) => [pair, i]))
  must(pairs.length <= 512, "a pair number fits 9 bits")

  // Elements shared by the expansions and the contractions.
  let pool = ""
  const pooled = new Map()
  const poolAt = (elements) => {
    must(elements.length > 0, "a pooled entry has an element")
    const coded = elements
      .map(
        (e, i) =>
          digits(rank.get(e[0]) ?? 0, 3) +
          digits(pairIndex.get(`${e[1]},${e[2]}`) + (i === elements.length - 1 ? LAST_ELEMENT : 0), 2)
      )
      .join("")
    if (!pooled.has(coded)) {
      pooled.set(coded, pool.length / 5)
      pool += coded
    }
    return pooled.get(coded)
  }

  // Code points into runs, page by page.
  const unassignedRun = { offset: 0, primary: 0, style: FLAG_UNASSIGNED }
  const joining = []
  const pageOf = (page) => {
    const runs = []
    let before = null
    for (let offset = 0; offset < 256; offset++) {
      const cp = page * 256 + offset
      let run = unassignedRun
      if (!isSurrogate(cp) && !isSyllable(cp)) {
        const ch = text([cp])
        const nfd = [...ch.normalize("NFD")]
        const joins = cccOf(db, nfd[0]) !== 0 || seconds.has(nfd[0])
        if (joins) {
          joining.push(cp)
        }
        if (db.keys.has(ch) || nfd.join("") !== ch) {
          const elements = modelElements(db, ch)
          const flag = joins ? FLAG_JOINS : 0
          run =
            elements.length === 1
              ? {
                  offset,
                  primary: rank.get(elements[0][0]) ?? 0,
                  style: pairIndex.get(`${elements[0][1]},${elements[0][2]}`) + flag,
                }
              : { offset, primary: poolAt(elements), style: FLAG_EXPANSION + flag }
        } else {
          must(!joins, "a joining code point has a weight")
        }
      }
      const expected = before === null || before.primary === 0 ? 0 : before.primary + 1
      if (
        before === null ||
        run.style !== before.style ||
        run.primary !== expected ||
        (run.style & FLAG_EXPANSION) !== 0
      ) {
        runs.push({ offset, primary: run.primary, style: run.style })
      }
      before = run
    }
    return runs
  }
  const pageNumbers = [...Array(LOW_PAGES).keys(), ...HIGH_PAGES]
  const pages = pageNumbers.map(pageOf)
  const inTables = new Set(pageNumbers)
  for (const key of db.keys.keys()) {
    must(inTables.has(key.codePointAt(0) >> 8), "every weighted code point is in an indexed page")
  }
  const placed = new Map()
  let runs = ""
  let styles = ""
  let runCount = 0
  const plain = (page) => page.every((run) => run.style === 0)
  for (const page of [...pages.filter((p) => !plain(p)), ...pages.filter(plain)]) {
    const coded = page
      .map((run) => digits(run.offset, 2) + digits(run.primary, 3) + digits(run.style, 2))
      .join("")
    if (!placed.has(coded)) {
      placed.set(coded, runCount)
      runCount += page.length
      runs += page.map((run) => digits(run.offset, 2) + digits(run.primary, 3)).join("")
      styles += page.map((run) => digits(run.style, 2)).join("")
    }
    page.start = placed.get(coded)
  }
  const directory = pages.map((page) => digits(page.start, 3) + digits(page.length, 2)).join("")

  // Decompositions that hold a mark or a part of a contraction.
  let decomposed = ""
  let parts3 = ""
  const partsAt = new Map()
  for (let cp = 0; cp <= MAX_CP; cp++) {
    if (isSurrogate(cp) || isSyllable(cp)) {
      continue
    }
    const ch = text([cp])
    const nfd = [...ch.normalize("NFD")]
    if (nfd.join("") === ch || !nfd.some((c) => cccOf(db, c) !== 0 || parts.has(c))) {
      continue
    }
    must(nfd.length <= 4, "a decomposition has at most four code points")
    const coded = nfd.map((c) => digits(c.codePointAt(0), 4)).join("")
    if (!partsAt.has(coded)) {
      partsAt.set(coded, parts3.length / 4)
      parts3 += coded
    }
    decomposed += digits(cp, 3) + digits(partsAt.get(coded) * 4 + nfd.length - 1, 3)
  }

  // Combining classes, as runs.
  let classes = ""
  const marks = [...db.ccc.keys()].sort((a, b) => a - b)
  for (let i = 0; i < marks.length; ) {
    let n = 1
    while (marks[i + n] === marks[i] + n && db.ccc.get(marks[i + n]) === db.ccc.get(marks[i])) {
      n++
    }
    must(marks[i] + n <= 64 ** 3, "every combining mark is below 0x40000")
    classes += digits(marks[i], 3) + digits(n, 1) + digits(db.ccc.get(marks[i]), 2)
    i += n
  }

  // Contractions, as a trie whose inner states are the shorter contractions.
  const trie = []
  const stateOf = new Map()
  for (const key of contractions.sort((a, b) => [...a].length - [...b].length)) {
    const chars = [...key]
    const head = chars.slice(0, -1).join("")
    const state = chars.length === 2 ? head.codePointAt(0) : stateOf.get(head)
    must(state !== undefined, "a contraction's prefix is a contraction")
    must(
      chars.slice(1).every((c, i) => i === 0 || cccOf(db, c) !== 0 || cccOf(db, chars[i]) === 0),
      "no contraction has a starter after a mark"
    )
    const at = poolAt(db.keys.get(key))
    stateOf.set(key, STATE_BASE + at)
    trie.push([state, chars[chars.length - 1].codePointAt(0), at])
  }
  // Two contractions with the same elements share an offset, so a state could
  // stand for both; that is harmless only while neither goes on differently.
  const prefixes = new Map()
  for (const key of contractions) {
    const chars = [...key]
    if (chars.length === 3) {
      const head = chars.slice(0, 2).join("")
      prefixes.set(stateOf.get(head), head)
    }
  }
  for (const [key, state] of stateOf) {
    must(!prefixes.has(state) || prefixes.get(state) === key, "a prefix state is one contraction")
  }
  trie.sort((a, b) => a[0] - b[0] || a[1] - b[1])

  const markHeads = new Set(contractions.map((k) => k.codePointAt(0)).filter((cp) => db.ccc.has(cp)))
  must([...markHeads].join() === String(0xf71), "U+0F71 is the one mark that starts a contraction")
  must(
    contractions.every((k) => [...k].length === 2 || k.codePointAt(0) !== 0xf71),
    "a contraction that starts with a mark has two code points"
  )

  // ASCII: every key is one element, common at the second level, lowercase or uppercase at the third.
  const ascii = [...Array(128).keys()].map((cp) => db.keys.get(text([cp])))
  must(
    ascii.every((e) => e.length === 1),
    "an ASCII character has one element"
  )
  const asciiRanks = [...new Set(ascii.map((e) => e[0][0]))].filter((p) => p !== 0)
  asciiRanks.sort((a, b) => a - b)
  for (let cp = 0; cp < 128; cp++) {
    const [p, s, t] = ascii[cp][0]
    const upper = cp >= 0x41 && cp <= 0x5a
    must(p === 0 ? s === 0 && t === 0 : s === 0x20 && t === (upper ? 8 : 2), "ASCII has two cases")
  }
  for (const key of contractions) {
    const head = key.codePointAt(0)
    if (head < 128) {
      const e = db.keys.get(key)[0]
      must(e[0] === ascii[head][0][0], "a contraction keeps an ASCII letter's primary")
    }
    must(key.codePointAt(1) >= 128, "no contraction is all ASCII")
  }
  for (let jamo = 0x1100; jamo <= 0x11c2; jamo++) {
    must(db.keys.get(text([jamo])).length === 1, "a jamo of a syllable has one element")
    must(!parts.has(text([jamo])), "a jamo is in no contraction")
  }

  // The widest stretches with no joining code point, for the scan to skip.
  must(
    joining.filter((cp) => cp < 0x300).join() === "183",
    "U+00B7 is the one joining code point below U+0300"
  )
  const gaps = joining
    .slice(1)
    .map((cp, i) => [joining[i] + 1, cp])
    .sort((a, b) => b[1] - b[0] - (a[1] - a[0]))
    .slice(0, 2)
    .sort((a, b) => a[0] - b[0])
  must(gaps[0][0] < 0x4e00 && gaps[0][1] > 0x9fff, "the first gap holds the common Han")

  return {
    ascii: ascii.map((e) => String.fromCharCode(48 + 1 + asciiRanks.indexOf(e[0][0]))).join(""),
    pairs: pairs
      .map((pair) => {
        const [s, t] = pair.split(",").map(Number)
        return digits(s, 2) + digits(t, 1)
      })
      .join(""),
    directory,
    runs,
    styles: styles.replace(/0+$/, ""),
    pool,
    decomposed,
    parts: parts3,
    classes,
    contractions: trie.map(([s, c, at]) => digits(s, 4) + digits(c, 3) + digits(at, 3)).join(""),
    unassigned,
    gaps,
    lastJoining: joining[joining.length - 1],
  }
}

const TABLE_NAMES = [
  "ascii",
  "pairs",
  "directory",
  "runs",
  "styles",
  "pool",
  "decomposed",
  "parts",
  "classes",
  "contractions",
]

const tableBytes = (t) => TABLE_NAMES.reduce((sum, name) => sum + t[name].length, 0)

/**
 * The longest literal a table is written in. The compiler joins the pieces of a
 * constant, so the split costs a program nothing. `scripts/old-idioms.mjs`
 * takes time quadratic in a literal's length.
 */
const PIECE = 1024

/** `value` as TypeScript: string literals of at most `PIECE` characters, joined with `+`. */
const literal = (value) => {
  const pieces = []
  for (let at = 0; at < value.length; at += PIECE) {
    pieces.push(JSON.stringify(value.slice(at, at + PIECE)))
  }
  return pieces.join(" +\n  ")
}

const region = (t) => {
  const table = (name, doc, value) => `/** ${doc} */\nconst ${name}: string =\n  ${literal(value)}`
  const number = (name, doc, value) => `/** ${doc} */\nconst ${name}: i32 = 0x${value.toString(16)}`
  return [
    `${BEGIN} -- generated by scripts/gen-collate.mjs; edit that, not this.`,
    table(
      "ASCII",
      `Per ASCII character, its primary's rank among them, \`0\` for an ignorable (CLDR ${CLDR_VERSION}).`,
      t.ascii
    ),
    table(
      "PAIRS",
      "The (secondary, tertiary) pairs: two digits and one. The first is the common pair.",
      t.pairs
    ),
    table("PAGES", "Per 256 code points, the first run and how many: three digits and two.", t.directory),
    table("RUNS", "Per run, its offset in the page and its first primary: two digits and three.", t.runs),
    table("STYLES", "Per run, its pair number and flags: two digits, trailing zeros left out.", t.styles),
    table(
      "ELEMENTS",
      "Elements of expansions and contractions: a primary and a pair, three digits and two; 512 on the pair ends an entry.",
      t.pool
    ),
    table(
      "DECOMPOSED",
      "Code points whose decomposition matters to order: three digits, then four times the first part plus the count less one, three more.",
      t.decomposed
    ),
    table("PARTS", "The parts of decompositions, four digits each.", t.parts),
    table(
      "CLASSES",
      "Runs of one non-zero combining class: three digits of start, one of length, two of class.",
      t.classes
    ),
    table(
      "CONTRACTIONS",
      "Contractions: a state in four digits, the next code point in three, the elements in three.",
      t.contractions
    ),
    number("UNASSIGNED", "What an unassigned code point's primary adds to the code point.", t.unassigned),
    number("GAP_FROM", "The first of two wide stretches with no joining code point.", t.gaps[0][0]),
    number("GAP_TO", "Where the first stretch ends, exclusive.", t.gaps[0][1]),
    number("GAP2_FROM", "The second stretch with no joining code point.", t.gaps[1][0]),
    number("GAP2_TO", "Where the second stretch ends, exclusive.", t.gaps[1][1]),
    number("LAST_JOINING", "The last joining code point.", t.lastJoining),
    END,
  ].join("\n")
}

// ---- Checking against Node ------------------------------------------------------------

/** A multiplicative generator with a fixed seed, so that a rerun writes the same fixtures. */
const random = (seed) => {
  let state = seed
  return (n) => {
    state = (Math.imul(state, 1103515245) + 12345) >>> 0
    return Math.floor((state / 2 ** 32) * n)
  }
}

/**
 * ICU answers wrongly for U+1611E beside a character that decomposes to it: it
 * does not see the contraction across the two, so canonically equal strings
 * differ. The module follows the standard there, and no fixture asks.
 */
const icuMissesContraction = (s) => /[\u{1611e}\u{16121}-\u{16128}]/u.test(s)

/** Strings that reach every path: cases, marks in and out of order, contractions, Hangul, Han. */
const sampler = (db, pick) => {
  const ranges = [
    [0x20, 0x7e],
    [0x20, 0x7e],
    [0x20, 0x7e],
    [0x41, 0x7a],
    [0, 0x1f],
    [0xa0, 0x24f],
    [0x370, 0x5ff],
    [0x900, 0xfff],
    [0x1100, 0x11ff],
    [0x1e00, 0x20ff],
    [0x3040, 0x33ff],
    [0x4e00, 0x9fff],
    [0xac00, 0xd7a3],
    [0xf900, 0xffff],
    [0x10000, 0x1ffff],
    [0x20000, 0x3ffff],
    [0xe0000, 0xe01ff],
    [0x40000, 0x10ffff],
  ]
  const marks = [...db.ccc.keys()]
  const contractions = [...db.keys.keys()].filter((k) => [...k].length > 1)
  const piece = () => {
    const kind = pick(10)
    if (kind < 2) {
      return text([marks[pick(marks.length)]])
    }
    if (kind < 4) {
      const chars = [...contractions[pick(contractions.length)]]
      // Sometimes with a mark between its parts, which only some allow.
      return pick(2) === 0 ? chars.join("") : chars.join(text([marks[pick(marks.length)]]))
    }
    const [lo, hi] = ranges[pick(ranges.length)]
    const cp = lo + pick(hi - lo + 1)
    return isSurrogate(cp) ? "\ufffd" : text([cp])
  }
  const word = () => {
    let s = ""
    for (let n = pick(6); n > 0; n--) {
      s += piece()
    }
    return s
  }
  // A partner that shares most of the word, so that the lower levels decide.
  const near = (s) => {
    const chars = [...s]
    const at = pick(chars.length + 1)
    switch (pick(6)) {
      case 0:
        return s.normalize("NFC")
      case 1:
        return s.normalize("NFD")
      case 2:
        return s.toUpperCase()
      case 3:
        return chars.slice(0, at).join("") + piece() + chars.slice(at).join("")
      case 4:
        return chars.slice(0, at).join("") + chars.slice(at + 1).join("")
      default:
        return chars.slice(0, at).join("") + piece() + chars.slice(at + 1).join("")
    }
  }
  return () => {
    const a = word()
    return [a, pick(3) === 0 ? word() : near(a)]
  }
}

const checkNode = (db) => {
  const icu = new Intl.Collator("en")
  const bad = []
  // Every code point: sorted by the model, neighbours must sort the same in ICU.
  const singles = []
  for (let cp = 0; cp <= MAX_CP; cp++) {
    if (!isSurrogate(cp) && (cp < 0x40000 || (cp >= 0xe0000 && cp < 0xe0200) || cp % 997 === 0)) {
      singles.push([text([cp]), modelKey(db, text([cp]))])
    }
  }
  singles.sort((a, b) => compareKeys(a[1], b[1]))
  for (let i = 1; i < singles.length; i++) {
    const [a, ka] = singles[i - 1]
    const [b, kb] = singles[i]
    if (compareKeys(ka, kb) !== Math.sign(icu.compare(a, b))) {
      bad.push(`U+${hex(a.codePointAt(0))} and U+${hex(b.codePointAt(0))} sort otherwise in Node`)
    }
  }
  const next = sampler(db, random(2044))
  for (let i = 0; i < 200000; i++) {
    const [a, b] = next()
    if (icuMissesContraction(a + b)) {
      continue
    }
    const ours = compareKeys(modelKey(db, a), modelKey(db, b))
    if (ours !== Math.sign(icu.compare(a, b))) {
      bad.push(`${JSON.stringify(a)} and ${JSON.stringify(b)} sort otherwise in Node`)
    }
  }
  return bad
}

// ---- The fixtures ----------------------------------------------------------------------

const ASCII_WORDS = [
  ..."aAbBzZ09_-. ~\t\u0001",
  ...["", "ab", "aB", "Ab", "AB", "abc", "a b", "a-b", "a_b", "a\u0001b", "a10", "a2", "A2"],
  ...["getUsers", "GetUsers", "get_users", "get-users", "getusers", "/users/{id}", "/users"],
]

/** Every way on from an `l`, the one ASCII letter that U+00B7 joins. */
const AFTER_ASCII = ["l", "L", "l\u00b7", "L\u00b7", "l\u00b7a", "l ", "l-", "l_", "la", "lb", "l\u00e9"]

/**
 * A line per pair: the code points of each in hex, `;` between them, then what
 * `localeCompare` answers. An empty string is an empty field.
 */
const pairsFixture = (db) => {
  const spell = (s) => [...s].map((c) => hex(c.codePointAt(0))).join(" ")
  const lines = [
    `# Generated by scripts/gen-collate.mjs under Node ${process.versions.node}, CLDR ${process.versions.cldr}; do not edit.`,
    '# a;b;Math.sign(a.localeCompare(b, "en"))',
  ]
  const add = (a, b) => {
    if (!icuMissesContraction(a + b)) {
      lines.push(`${spell(a)};${spell(b)};${Math.sign(a.localeCompare(b, "en"))}`)
    }
  }
  for (const words of [ASCII_WORDS, AFTER_ASCII]) {
    for (const a of words) {
      for (const b of words) {
        add(a, b)
      }
    }
  }
  const next = sampler(db, random(48))
  for (let i = 0; i < 12000; i++) {
    add(...next())
  }
  return `${lines.join("\n")}\n`
}

/**
 * Per 4096 code points, a digest of how each compares with the next code
 * point and with the one 256 on, so that every row of the tables is asked.
 * The digest is `h = h * 31 + sign + 1` modulo 2^26, which an `i32` holds
 * without wrapping.
 */
const neighboursFixture = () => {
  const icu = new Intl.Collator("en")
  const scalar = (cp) => (isSurrogate(cp) || cp > MAX_CP ? 0xfffd : cp)
  const lines = []
  for (let block = 0; block <= MAX_CP; block += 4096) {
    let h = 0
    for (let cp = block; cp < block + 4096; cp++) {
      const a = text([scalar(cp)])
      for (const step of [1, 256]) {
        h = (h * 31 + Math.sign(icu.compare(a, text([scalar(cp + step)]))) + 1) & 0x3ffffff
      }
    }
    lines.push(h)
  }
  return `${lines.join("\n")}\n`
}

/**
 * Malformed UTF-8 and what `TextDecoder` reads it as: every lead at a boundary
 * of the well-formed ranges, alone and with one to three bytes each at a
 * boundary of the continuation ranges.
 */
const malformedFixture = () => {
  const decoder = new TextDecoder("utf-8", { ignoreBOM: true })
  const spell = (xs) => xs.map((x) => x.toString(16)).join(" ")
  const lines = []
  const add = (bytes) => {
    const read = [...decoder.decode(Uint8Array.from(bytes))].map((c) => c.codePointAt(0))
    lines.push(`${spell(bytes)};${spell(read)}`)
  }
  const leads = [0x41, 0x80, 0xbf, 0xc1, 0xc2, 0xdf, 0xe0, 0xe1, 0xed, 0xef, 0xf0, 0xf1, 0xf4, 0xf5, 0xff]
  for (const lead of leads) {
    add([lead])
    for (const second of [0x41, 0x7f, 0x80, 0x8f, 0x90, 0x9f, 0xa0, 0xbf, 0xc3]) {
      add([lead, second])
      for (const third of [0x41, 0x80, 0xbf, 0xc2]) {
        add([lead, second, third])
        for (const fourth of [0x41, 0x80, 0xbf, 0xc2]) {
          add([lead, second, third, fourth])
        }
      }
    }
  }
  return `${lines.join("\n")}\n`
}

// ---- Main ------------------------------------------------------------------------------

// Another release cannot check the tables, so nothing is downloaded for it.
if (process.versions.cldr.split(".")[0] !== CLDR_VERSION) {
  die(`this Node has CLDR ${process.versions.cldr}, not ${CLDR_VERSION}`)
}
const unicode = await load()
const disagreements = checkNode(unicode)
const built = tables(unicode)
const source = fs.readFileSync(target, "utf8")
const begin = source.indexOf(BEGIN)
const regionEnd = source.indexOf(END)
if (begin < 0 || regionEnd < begin) {
  die(`no ${BEGIN} … ${END} region in std/collate.ts`)
}
const outputs = [
  [target, source.slice(0, begin) + region(built) + source.slice(regionEnd + END.length)],
  [path.join(fixtures, "pairs.txt"), pairsFixture(unicode)],
  [path.join(fixtures, "neighbours.txt"), neighboursFixture()],
  [path.join(fixtures, "malformed.txt"), malformedFixture()],
]
// Compressed bytes depend on the zlib that wrote them, so the check unpacks them.
const packed = path.join(fixtures, "cldr-non-ignorable-short.txt.gz")
const packedIsCurrent =
  fs.existsSync(packed) && gunzipSync(fs.readFileSync(packed)).toString("utf8") === unicode.conformance

if (process.argv.includes("--check")) {
  const bad = [...disagreements]
  for (const [file, contents] of outputs) {
    if (!fs.existsSync(file) || fs.readFileSync(file, "utf8") !== contents) {
      bad.push(`${path.relative(root, file)} differs; run node scripts/gen-collate.mjs`)
    }
  }
  if (!packedIsCurrent) {
    bad.push(`${path.relative(root, packed)} is not the pinned ${CONFORMANCE}`)
  }
  for (const line of bad.slice(0, 50)) {
    console.error(`gen-collate: ${line}`)
  }
  if (bad.length > 0) {
    process.exit(1)
  }
  console.log(
    `gen-collate: the tables match CLDR ${CLDR_VERSION} and this Node's collator (${tableBytes(built)} bytes)`
  )
} else {
  if (disagreements.length > 0) {
    die(`the model disagrees with this Node:\n${disagreements.slice(0, 50).join("\n")}`)
  }
  fs.mkdirSync(fixtures, { recursive: true })
  for (const [file, contents] of outputs) {
    fs.writeFileSync(file, contents)
  }
  if (!packedIsCurrent) {
    fs.writeFileSync(packed, gzipSync(unicode.conformance, { level: 9 }))
  }
  const sizes = TABLE_NAMES.map((name) => `${name} ${built[name].length}`).join(", ")
  console.log(`gen-collate: ${sizes}; ${tableBytes(built)} bytes of tables`)
}
