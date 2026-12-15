// `nish/temporal-tzif` against zdump: every fixture of fixtures.ts (zic's
// fat and slim builds of zones.zi, TZif files carrying only a POSIX TZ footer,
// a version 1 file, and edited files), answered by the module and printed
// as regen.mjs prints zdump's answer into expected.out. A zic pair is held
// to one answer: the slim file's lines must equal the fat file's. Only the
// transitions inside regen.mjs's WINDOWS are printed: to 2041, then 2099 to
// 2100, 2199 to 2200 and 2399 to 2400; those of 2042 to 2098 are not. Each
// transition line probes the second before, at and after it, and a zone of
// a whole file also prints its offset before its first transition.
import { TZIF_MAX_BYTES, TzifZone, tzifParse } from "nish/temporal-tzif"
import { tzifLoad, tzifPathFor } from "nish/temporal-tzif-load"
import { tzifFirstFrom, tzifFixtures, tzifPathIds, tzifProbes, tzifWindows } from "./fixtures"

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

/** Temporal's first instant, in seconds: `offsetAt` there answers the offset before every transition. */
const TMIN: i64 = -8640000000000

/** `a + b`, or `a` alone when either is too wide for the sum to be proven to fit. */
const add = (a: i64, b: i64): i64 => {
  if ((a << 1) >> 1 === a && (b << 1) >> 1 === b) {
    return ((a << 1) >> 1) + ((b << 1) >> 1)
  }
  return a
}

/**
 * One transition's line: the offsets at the second before, at and after it,
 * the neighbours' answers, and the candidates at the wall clock it skips or
 * repeats.
 */
const transitionLine = (name: string, z: TzifZone, t: i64): string => {
  if (t < -100000000000 || t > 100000000000) {
    return `${name} ${t}: outside the windows`
  }
  const before: i64 = z.offsetAt(t - 1)
  const after: i64 = z.offsetAt(t)
  const later: i64 = z.offsetAt(t + 1)
  const local: i64 = add(t, before < after ? before : after)
  const candidates: string[] = []
  for (const o of z.candidates(local)) {
    candidates.push(`${o}`)
  }
  return `${name} ${t} ${before} ${after} ${later} next=${z.nextTransition(t - 1)} prev=${z.previousTransition(t)} at ${local}: [${candidates.join(",")}]`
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

/**
 * A zone's lines: its offset at each probe, then (for a whole file, `full`)
 * its first transition and the offset before it, then each transition in
 * regen.mjs's WINDOWS, the first of which starts where `tzifFirstFrom` says.
 */
const zoneLines = (name: string, z: TzifZone, full: boolean): string[] => {
  const offsets: string[] = []
  for (const p of tzifProbes()) {
    offsets.push(`${z.offsetAt(p)}`)
  }
  const out: string[] = [`${name} offsets ${offsets.join(" ")}`]
  if (full) {
    const first: i64 = z.nextTransition(TMIN)
    if (first <= TMIN) {
      out.push(`${name} first: none, ${z.offsetAt(TMIN)}`)
    } else {
      out.push(`${name} first ${first}: from ${z.offsetAt(TMIN)} ${z.offsetAt(first - 1)} prev=${z.previousTransition(first - 1)}`)
    }
  }
  const from: i64[] = tzifFirstFrom()
  const windows: i64[] = tzifWindows()
  for (let i: i32 = 1; i < windows.length; i += 2) {
    const lo: i64 = i === 1 ? (full ? from[0] : from[1]) : windows[i - 1]
    const hi: i64 = i === 1 ? windows[0] : windows[i]
    windowLines(out, name, z, lo, hi)
  }
  return out
}

/** `id` with each byte outside printable ASCII written as `\xNN`, as regen.mjs's `shown` writes it. */
const shown = (id: string): string => {
  const digits: string = "0123456789abcdef"
  const out: string[] = []
  const length: i32 = toI32(id.length)
  for (let i: i32 = 0; i < length; i += 1) {
    const b: i32 = toI32(id.charCodeAt(i))
    if (b < 32 || b > 126) {
      out.push(`\\x${String.fromCharCode(toI32(digits.charCodeAt(b >> 4)))}${String.fromCharCode(toI32(digits.charCodeAt(b & 15)))}`)
    } else {
      out.push(String.fromCharCode(b))
    }
  }
  return out.join("")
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
      if (zoneLines(name, z, true).join("\n") !== fat.join("\n")) {
        console.log(`${name}: the slim file answers otherwise than the fat`)
      }
    } else {
      fat = zoneLines(name, z, f[1] !== "one")
      for (const line of fat) {
        console.log(line)
      }
    }
  }
  for (const id of tzifPathIds()) {
    const path: string | null = tzifPathFor(id)
    const ok: boolean = path !== null && path.endsWith(`/${id}`)
    console.log(`path [${shown(id)}]: ${ok ? "ok" : path === null ? "refused" : `wrong path ${path}`}`)
  }
  console.log(`load ../etc/passwd: ${tzifLoad("../etc/passwd") === null ? "null" : "a zone"}`)
  // A TZif file under a `..` path: tzifLoad refuses the id, though the file itself parses.
  console.log(`load ../zoneinfo/UTC: ${tzifLoad("../zoneinfo/UTC") === null ? "null" : "a zone"}`)
  const direct: Result<u8[], i32> = readBytesSync("/usr/share/zoneinfo/../zoneinfo/UTC")
  const parsed: TzifZone | null = direct.isErr() ? null : tzifParse(direct.value)
  console.log(`read /usr/share/zoneinfo/../zoneinfo/UTC: ${parsed === null ? "null" : "a zone"}`)
  const utc: TzifZone | null = tzifLoad("UTC")
  console.log(`load UTC: ${utc === null ? "null" : `a zone, offset ${utc.offsetAt(toI64(0))}`}`)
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
