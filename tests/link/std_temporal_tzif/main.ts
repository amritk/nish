// `nish/temporal-tzif` against zdump: every fixture of fixtures.ts (zic's
// fat and slim builds of zones.zi, TZif files carrying only a POSIX TZ footer,
// a version 1 file, and edited files), answered by the module and printed
// as regen.mjs prints zdump's answer into expected.out. A zic pair is held
// to one answer: the slim file's lines must equal the fat file's.
import { TZIF_MAX_BYTES, TzifZone, tzifParse } from "nish/temporal-tzif"
import { tzifLoad, tzifPathFor } from "nish/temporal-tzif-load"
import { tzifFixtures, tzifPathIds } from "./fixtures"

/** The value of one lowercase hex digit. */
const nibble = (code: i32): i32 => (code <= 57 ? code - 48 : code - 87)

/** The bytes `hex` spells, two digits a byte. */
const unhex = (hex: string): u8[] => {
  const out: u8[] = []
  const length: i32 = toI32(hex.length)
  for (let i: i32 = 1; i < length; i = i + 2) {
    const at: i32 = i - 1
    if (at >= 0) {
      out.push(toU8(nibble(toI32(hex.charCodeAt(at))) * 16 + nibble(toI32(hex.charCodeAt(i)))))
    }
  }
  return out
}

/** The instants every zone's offset is printed at (regen.mjs's PROBES). */
const PROBES: readonly i64[] = [1719792000, 1735687800, 2147483648, 4102446600]

/** `a + b`, or `a` alone when either is too wide for the sum to be proven to fit. */
const add = (a: i64, b: i64): i64 => {
  if ((a << 1) >> 1 === a && (b << 1) >> 1 === b) {
    return ((a << 1) >> 1) + ((b << 1) >> 1)
  }
  return a
}

/** One transition's line: the offsets either side, the neighbours' answers, and the candidates at the wall clock it skips or repeats. */
const transitionLine = (name: string, z: TzifZone, t: i64): string => {
  if (t < 0 || t > 10000000000) {
    return `${name} ${t}: outside the windows`
  }
  const before: i64 = z.offsetAt(t - 1)
  const after: i64 = z.offsetAt(t)
  const local: i64 = add(t, before < after ? before : after)
  const candidates: string[] = []
  for (const o of z.candidates(local)) {
    candidates.push(`${o}`)
  }
  return `${name} ${t} ${before} ${after} next=${z.nextTransition(t - 1)} prev=${z.previousTransition(t)} at ${local}: [${candidates.join(",")}]`
}

/** Appends to `out` the line of each transition at or after `lo` and before `hi`. */
const windowLines = (out: string[], name: string, z: TzifZone, lo: i64, hi: i64): void => {
  let t: i64 = z.nextTransition(add(lo, -1))
  while (t >= lo && t < hi) {
    out.push(transitionLine(name, z, t))
    const next: i64 = z.nextTransition(t)
    // `nextTransition` answers `t` itself when the offset never changes again.
    if (next <= t) {
      return
    }
    t = next
  }
}

/** A zone's lines: its offset at each probe, then each transition in regen.mjs's WINDOWS. */
const zoneLines = (name: string, z: TzifZone): string[] => {
  const offsets: string[] = []
  for (const p of PROBES) {
    offsets.push(`${z.offsetAt(p)}`)
  }
  const out: string[] = [`${name} offsets ${offsets.join(" ")}`]
  windowLines(out, name, z, 1577836800, 2240611200)
  windowLines(out, name, z, 4070908800, 4133980800)
  return out
}

/** Pushes `v`, at least 0, to `out` as four big-endian bytes. */
const pushU32 = (out: u8[], v: i32): void => {
  out.push(toU8((v >> 24) & 255))
  out.push(toU8((v >> 16) & 255))
  out.push(toU8((v >> 8) & 255))
  out.push(toU8(v & 255))
}

/** A version 2 header with the counts isut, isstd, leap, time, type and chars. */
const pushHeader = (out: u8[], counts: readonly i32[]): void => {
  out.push(84)
  out.push(90)
  out.push(105)
  out.push(102)
  out.push(50)
  for (let i: i32 = 0; i < 15; i += 1) {
    out.push(0)
  }
  for (const c of counts) {
    pushU32(out, c)
  }
}

/** The transition count and padding that make `capFile(0)` exactly `TZIF_MAX_BYTES` long. */
const CAP_TIMES: i32 = 116495
const CAP_PAD: i32 = 7

/**
 * A valid version 2 file of UTC, `TZIF_MAX_BYTES + extra` bytes long: 116,495
 * transitions that keep the offset, and designations padded with NULs.
 */
const capFile = (extra: i32): u8[] => {
  const out: u8[] = []
  pushHeader(out, [0, 0, 0, 0, 1, 4])
  for (const c of [0, 0, 0, 0, 0, 0, 85, 84, 67, 0]) {
    out.push(toU8(c))
  }
  pushHeader(out, [0, 0, 0, CAP_TIMES, 1, 4 + CAP_PAD + extra])
  for (let i: i32 = 0; i < CAP_TIMES; i += 1) {
    pushU32(out, 0)
    pushU32(out, i * 60)
  }
  for (let i: i32 = 0; i < CAP_TIMES; i += 1) {
    out.push(0)
  }
  for (const c of [0, 0, 0, 0, 0, 0, 85, 84, 67, 0]) {
    out.push(toU8(c))
  }
  for (let i: i32 = 0; i < CAP_PAD + extra; i += 1) {
    out.push(0)
  }
  for (const c of [10, 85, 84, 67, 48, 10]) {
    out.push(toU8(c))
  }
  return out
}

/** A version 2 file whose offset changes at 8640000000000, Temporal's last instant, and back 100 s later. */
const EDGE: string =
  "545a69663200000000000000000000000000000000000000000000000000000000000000000000010000000400000000000055544300545a696632000000000000000000000000000000000000000000000000000000000000020000000200000004000007dba8218000000007dba8218064010000000000000000000e100000555443000a0a"

export const main = (): i32 => {
  let fat: string[] = []
  for (const f of tzifFixtures()) {
    if (toI32(f.length) !== 3) {
      continue
    }
    const name: string = f[0]
    const z: TzifZone | null = tzifParse(unhex(f[2]))
    if (f[1] === "bad") {
      console.log(`edited ${name}: ${z === null ? "refused" : "accepted"}`)
    } else if (z === null) {
      console.log(`${name} (${f[1]}): refused`)
    } else if (f[1] === "slim") {
      if (zoneLines(name, z).join("\n") !== fat.join("\n")) {
        console.log(`${name}: the slim file answers otherwise than the fat`)
      }
    } else {
      fat = zoneLines(name, z)
      for (const line of fat) {
        console.log(line)
      }
    }
  }
  for (const id of tzifPathIds()) {
    const path: string | null = tzifPathFor(id)
    const ok: boolean = path !== null && path.endsWith(`/${id}`)
    console.log(`path [${id}]: ${ok ? "ok" : path === null ? "refused" : `wrong path ${path}`}`)
  }
  console.log(`load ../etc/passwd: ${tzifLoad("../etc/passwd") === null ? "null" : "a zone"}`)
  const exact: u8[] = capFile(0)
  const length: string = toI32(exact.length) === TZIF_MAX_BYTES ? "TZIF_MAX_BYTES" : `${exact.length}`
  console.log(`at the cap (${length} bytes): ${tzifParse(exact) === null ? "null" : "a zone"}`)
  // Changes at Temporal's last instant and 100 s past it: the second is out of range.
  const edge: TzifZone | null = tzifParse(unhex(EDGE))
  if (edge !== null) {
    const end: i64 = 8640000000000
    console.log(`past the range: next after 8640000000000 = ${edge.nextTransition(end)}, after 8639999999999 = ${edge.nextTransition(end - 1)}`)
  } else {
    console.log("past the range: refused")
  }
  console.log(`oversize: ${tzifParse(capFile(1)) === null ? "null" : "a zone"}`)
  return 0
}
