// `--embed-tzdata` (WP64 S6): the time zone database a build compiles in.
//
// A native build reads the host's zone files (`std/temporal-tzdata.ts`). A
// wasm32 build has no file system to read and a `--deterministic` one may not
// read it, so with the flag the library's `nish/temporal-tzdata` resolves to
// `std/temporal-tzdata-embedded.ts` instead, whose tables this file writes
// from `std/temporal-tzdata.zones` (slim TZif, base64, one line per zone; its
// header says how it is regenerated). The tables are written at compile time,
// in place of everything after the template's marker line, so the lines above
// it, and every position a diagnostic quotes in them, stay the file's own.

import { StringMap, StringSet } from "../../support/map"

/** The specifier `std/temporal.ts` imports the database by. */
export const TZDATA_SPECIFIER: string = "nish/temporal-tzdata"

/** What `TZDATA_SPECIFIER` resolves to under `--embed-tzdata`. */
export const TZDATA_EMBEDDED_SPECIFIER: string = "nish/temporal-tzdata-embedded"

/** The module name of the embedded database's template. */
export const TZDATA_EMBEDDED_MODULE: string = "std/temporal-tzdata-embedded.ts"

/** The database a native build reads the host's zone files through, which a refusal names the flag for. */
export const TZDATA_HOST_MODULE: string = "std/temporal-tzdata.ts"

/** The data file the tables are written from, beside the template. */
export const TZDATA_ZONES_MODULE: string = "std/temporal-tzdata.zones"

/** The line in the template after which the tables are written. */
const TZDATA_MARKER: string = "// nish:tzdata-tables"

/** The longest zone name a source is searched for, in bytes. */
const TZDATA_LONGEST_NAME: i32 = 64

const TZDATA_LOWER: string = "abcdefghijklmnopqrstuvwxyz"

/** `text` with ASCII capitals lowered, as the library folds a zone name. */
const tzdataFold = (text: string): string => {
  const parts: string[] = []
  let i = 0
  while (i < text.length) {
    const c = text.charCodeAt(i)
    parts.push(c >= 65 && c <= 90 ? TZDATA_LOWER.substring(c - 65, c - 64) : text.substring(i, i + 1))
    i = i + 1
  }
  return parts.join("")
}

/** Whether `c` opens a span a zone name is quoted in: a string's quote or a `[` annotation. */
const tzdataOpens = (c: i32): boolean => c === 34 || c === 39 || c === 96 || c === 91

/** Whether `c` closes one. */
const tzdataCloses = (c: i32): boolean => c === 34 || c === 39 || c === 96 || c === 93

/**
 * The folded spans of `text` a zone name could be: every run of up to
 * `TZDATA_LONGEST_NAME` bytes between an opening and a closing delimiter with
 * no line break or delimiter inside, added to `into`. A name written
 * `"Europe/Paris"`, `'europe/paris'` or `[Europe/Paris]` is found; one built
 * from pieces at run time is not, which is what `named` promises.
 */
const tzdataSpans = (text: string, into: StringSet): void => {
  let i = 0
  while (i >= 0 && i < text.length) {
    if (tzdataOpens(text.charCodeAt(i))) {
      let j = i + 1
      while (j < text.length && j - i - 1 <= TZDATA_LONGEST_NAME) {
        const c = text.charCodeAt(j)
        if (tzdataCloses(c) || tzdataOpens(c) || c === 10 || c === 13) {
          break
        }
        j = j + 1
      }
      if (j < text.length && j > i + 1 && tzdataCloses(text.charCodeAt(j))) {
        into.add(tzdataFold(text.substring(i + 1, j)))
      }
      // The closer may open the next span (`"a" + "b"` has one between them).
      i = j > i + 1 ? j : i + 1
    } else {
      i = i + 1
    }
  }
}

/** The tables being written, and where each zone kept so far landed in `blobs` (-1: not kept). */
class TzdataTables {
  names: string[]
  targets: i32[]
  blobs: string[]
  blobAt: i32[]

  constructor(names: string[], targets: i32[], blobs: string[], blobAt: i32[]) {
    this.names = names
    this.targets = targets
    this.blobs = blobs
    this.blobAt = blobAt
  }
}

/** Keep `name`, a zone or a link to zone `zone`, adding the zone's TZif the first time. */
const tzdataKeep = (tables: TzdataTables, zoneBlobs: string[], name: string, zone: i32): void => {
  if (zone < 0 || zone >= tables.blobAt.length || zone >= zoneBlobs.length) {
    return
  }
  if (tables.blobAt[zone] < 0) {
    tables.blobAt[zone] = tables.blobs.length
    tables.blobs.push(zoneBlobs[zone])
  }
  tables.names.push(name)
  tables.targets.push(tables.blobAt[zone])
}

/** A JSON string literal of `text`, which holds only base64 or a zone name. */
const tzdataQuote = (text: string): string => `"${text}"`

/**
 * The template's text with its tables written in. `zones` is the data file's
 * text; with `named`, only the names some text of `sources` quotes, folded,
 * are kept (and the zone each one links to), and the tables say so, so a
 * lookup that misses can name the flag that embeds the rest. Answers `null`
 * when the template has no marker line, which is a broken install.
 */
export const tzdataTablesText = (
  template: string,
  zones: string,
  named: boolean,
  sources: string[]
): string | null => {
  const marker = template.indexOf(TZDATA_MARKER)
  if (marker < 0) {
    return null
  }
  const quoted = new StringSet()
  if (named) {
    for (const source of sources) {
      tzdataSpans(source, quoted)
    }
  }
  // Each zone's name and its TZif, then each link to one by name.
  const zoneNames: string[] = []
  const zoneBlobs: string[] = []
  const zoneAt = new StringMap()
  const linkNames: string[] = []
  const linkTargets: string[] = []
  let start = 0
  while (start >= 0 && start < zones.length) {
    const newline = zones.indexOf("\n", start)
    const end = newline < 0 ? zones.length : newline
    if (end < start || !(end >= 0 && end <= zones.length)) {
      break
    }
    const line = zones.substring(start, end)
    start = end + 1
    const first = line.indexOf(" ")
    const second = first < 0 ? -1 : line.indexOf(" ", first + 1)
    if (line.startsWith("#") || first <= 0 || second <= first || second >= line.length) {
      continue // the header, or the empty last line
    }
    if (!(first >= 0 && first <= line.length && second >= 0 && second <= line.length)) {
      continue
    }
    const kind = line.substring(0, first)
    const name = line.substring(first + 1, second)
    const rest = line.substring(second + 1)
    if (kind === "Z") {
      zoneAt.set(name, zoneNames.length)
      zoneNames.push(name)
      zoneBlobs.push(rest)
    } else if (kind === "L") {
      linkNames.push(name)
      linkTargets.push(rest)
    }
  }
  // Which zones are kept, and where each kept one lands in the blobs table.
  const names: string[] = []
  const targets: i32[] = []
  const blobs: string[] = []
  const blobAt: i32[] = []
  for (const _ of zoneNames) {
    blobAt.push(-1)
  }
  const tables = new TzdataTables(names, targets, blobs, blobAt)
  let k = 0
  for (const zoneName of zoneNames) {
    if (!named || quoted.has(tzdataFold(zoneName))) {
      tzdataKeep(tables, zoneBlobs, zoneName, k)
    }
    k = k + 1
  }
  k = 0
  for (const linkName of linkNames) {
    if (k >= 0 && k < linkTargets.length) {
      const linkTarget = linkTargets[k]
      if (!named || quoted.has(tzdataFold(linkName))) {
        tzdataKeep(tables, zoneBlobs, linkName, zoneAt.get(linkTarget, -1))
      }
    }
    k = k + 1
  }
  const quotedNames: string[] = []
  for (const name of names) {
    quotedNames.push(tzdataQuote(name))
  }
  const quotedTargets: string[] = []
  for (const target of targets) {
    quotedTargets.push(`${target}`)
  }
  const quotedBlobs: string[] = []
  for (const blob of blobs) {
    quotedBlobs.push(tzdataQuote(blob))
  }
  const lines: string[] = [
    TZDATA_MARKER,
    "/** Whether the tables hold only the zones the program names. */",
    `const tzdataEmbeddedNamed = (): boolean => ${named ? "true" : "false"}`,
    "/** The names: every zone and link embedded. */",
    `const tzdataEmbeddedNames = (): string[] => [${quotedNames.join(", ")}]`,
    "/** For each name, the index in `tzdataEmbeddedBlobs` of its zone's TZif. */",
    `const tzdataEmbeddedTargets = (): i32[] => [${quotedTargets.join(", ")}]`,
    "/** Each distinct zone's slim TZif, base64 encoded. */",
    `const tzdataEmbeddedBlobs = (): string[] => [${quotedBlobs.join(", ")}]`,
    "",
  ]
  return template.substring(0, marker) + lines.join("\n")
}
