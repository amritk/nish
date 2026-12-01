// Regenerates fixtures.ts and expected.out for tests/link/std_temporal_tzif
// from zones.zi and the POSIX TZ strings below, with the system's zic and
// zdump: `node tests/link/std_temporal_tzif/regen.mjs`. Neither file is
// written by hand, and expected.out is zdump's answer, not nish/temporal-tzif's.
// `--check` writes both into a temporary directory instead and fails when
// either differs from the committed one; zic's bytes can change with its
// version, so fixtures.ts records the zic and zdump that wrote it.
//
// zic builds each zone of zones.zi twice, `-b fat` and `-b slim`; main.ts
// holds the two to one answer. The footer cases are TZif files this script
// writes with no transitions, so every answer comes from the POSIX TZ string;
// the edited cases are the fat Test/North with one field broken, or files
// built whole so that only one rule refuses them.
import { spawnSync } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { fileURLToPath } from "node:url"

const here = path.dirname(fileURLToPath(import.meta.url))
const checking = process.argv.includes("--check")
const work = fs.mkdtempSync(path.join(os.tmpdir(), "tzif-"))

/** Runs `cmd` and returns its stdout; throws on a nonzero exit. */
const run = (cmd, args) => {
  const r = spawnSync(cmd, args, { encoding: "utf8" })
  if (r.status !== 0) {
    throw new Error(`${cmd} ${args.join(" ")}: ${r.stderr}`)
  }
  return r.stdout
}

const versions = [run("zic", ["--version"]).trim(), run("zdump", ["--version"]).trim()]

const ZONES = ["Test/North", "Test/South", "Test/Fixed", "Test/Moved"]
for (const form of ["fat", "slim"]) {
  run("zic", ["-b", form, "-d", path.join(work, form), path.join(here, "zones.zi")])
}

/** A 44-byte TZif header: version byte and the six counts. */
const header = (version, counts) => {
  const b = Buffer.alloc(44)
  b.write("TZif", 0, "latin1")
  b[4] = version === 1 ? 0 : 0x30 + version
  counts.forEach((c, i) => b.writeUInt32BE(c, 20 + i * 4))
  return b
}

/** A TZif file of `version` with one type (`utoff`, `abbr`), no transitions, and `footer`. */
const footerFile = (version, utoff, abbr, footer) => {
  const type = Buffer.alloc(6)
  type.writeInt32BE(utoff, 0)
  const chars = Buffer.from(`${abbr}\0`, "latin1")
  const block = (v) => Buffer.concat([header(v, [0, 0, 0, 0, 1, chars.length]), type, chars])
  return Buffer.concat([block(version), block(version), Buffer.from(`\n${footer}\n`, "latin1")])
}

// Each POSIX TZ string form RFC 9636 §3.3 allows that zic does not write
// for zones.zi: Julian `Jn` and zero-based `n` days, and version 3's hours
// outside 0..24 and negative hours. glibc reads no footer of a file with no
// transitions, so zdump is handed the TZ string itself for these. DST all
// year (`EST5EDT,0/0,J365/25`) is RFC 9636 §3.3.1's own example, and glibc
// answers it otherwise (standard time for an hour each new year), so its
// lines are the RFC's: no transitions, and -04:00 at every probe.
// Test/ZeroBased's day 59 is February 29 in a leap year and March 1 in
// another, and Test/LastTuesday's `M2.5.2` is February 29 in 2400 and the
// 23rd in 2100, so the windows of 2100, 2200 and 2400 test the leap rule.
const FOOTERS = [
  ["Test/Julian", 3, 12600, "+0330", "<+0330>-3:30<+0430>,J79/24,J263/24"],
  ["Test/ZeroBased", 3, 46800, "+13", "<+13>-13<+14>,59/2,300/3"],
  ["Test/LastTuesday", 2, 0, "+00", "<+00>0<+01>,M2.5.2/0,M10.5.0/0"],
  ["Test/HalfHour", 2, -19800, "-0530", "<-0530>5:30<-0430>,M3.2.0,M11.1.0"],
  ["Test/NegativeHours", 3, -10800, "-03", "<-03>3<-02>,M3.5.0/-2,M10.5.0/-1"],
  ["Test/Hour167", 3, 7200, "EET", "EET-2EEST,M3.5.4/167,M10.5.5/1"],
  ["Test/EmptyFooter", 2, 3600, "CET", ""],
]

/** The fat Test/North's bytes, cut at its version 1 block: a version 1 file. */
const versionOne = (fat) => {
  const counts = [0, 1, 2, 3, 4, 5].map((i) => fat.readUInt32BE(20 + i * 4))
  const [isut, isstd, leap, time, type, chars] = counts
  const end = 44 + time * 5 + type * 6 + chars + leap * 8 + isstd + isut
  const out = Buffer.from(fat.subarray(0, end))
  out[4] = 0
  return out
}

/**
 * The offsets of the second before and at each transition zdump reports
 * between 1800 and 2402. A transition that changes only the designation or
 * the DST flag is dropped: nish/temporal-tzif reports changes of the offset.
 */
const transitions = (zone) => {
  const lines = run("zdump", ["-v", "-c", "1800,3602", zone])
    .split("\n")
    .filter((l) => l.includes(" UT = "))
  const at = (l) => {
    const m = /^\S+\s+\w+ (\w+) +(\d+) (\d+):(\d+):(\d+) (-?\d+) UT = .* gmtoff=(-?\d+)$/.exec(l)
    if (m === null) {
      throw new Error(`zdump line: ${l}`)
    }
    const month = "JanFebMarAprMayJunJulAugSepOctNovDec".indexOf(m[1]) / 3
    const date = new Date(0)
    date.setUTCFullYear(Number(m[6]), month, Number(m[2]))
    date.setUTCHours(Number(m[3]), Number(m[4]), Number(m[5]))
    return { t: date.getTime() / 1000, off: Number(m[7]) }
  }
  const out = []
  for (let i = 0; i + 1 < lines.length; i += 2) {
    const [a, b] = [at(lines[i]), at(lines[i + 1])]
    if (b.t !== a.t + 1) {
      throw new Error(`zdump pair: ${lines[i]} / ${lines[i + 1]}`)
    }
    if (a.off !== b.off) {
      out.push({ t: b.t, before: a.off, after: b.off })
    }
  }
  return out
}

/** POSIX seconds at `y-m-d h:00` UT, `m` from 1. */
const utc = (y, m, d, h) => Date.UTC(y, m - 1, d, h) / 1000

// The windows main.ts walks: transitions in them are printed, one line each.
// A zic zone's (and the version 1 file's) first window starts in 1800, before
// its first transition, so each transition it has to 2041 is printed, and
// none of 2042 to 2098; a footer zone has no first, and its first window
// starts in 2020.
const FIRST_FROM = utc(1800, 1, 1, 0)
const FOOTER_FROM = utc(2020, 1, 1, 0)
const WINDOWS = [
  [utc(2041, 1, 1, 0), 0],
  [utc(2099, 1, 1, 0), utc(2101, 1, 1, 0)],
  [utc(2199, 1, 1, 0), utc(2201, 1, 1, 0)],
  [utc(2399, 1, 1, 0), utc(2401, 1, 1, 0)],
]

// The offset of a zone zdump reports no transition for.
const FIXED = { "Test/Fixed": 19800 }

// The instants main.ts asks every zone's offset at: 2024-07-01, 2024-12-31
// 23:30, 2038-01-19 03:14:08 (past 32-bit time) and 2100-01-01 00:30, UT;
// then noon UT on February 28 and March 1 of 2100 and 2200 (not leap years)
// and on February 28, February 29 and March 1 of 2400 and 3600 (leap years;
// 3600 is a multiple of 400 and not of 800).
const PROBES = [
  1719792000,
  1735687800,
  2147483648,
  4102446600,
  utc(2100, 2, 28, 12),
  utc(2100, 3, 1, 12),
  utc(2200, 2, 28, 12),
  utc(2200, 3, 1, 12),
  utc(2400, 2, 28, 12),
  utc(2400, 2, 29, 12),
  utc(2400, 3, 1, 12),
  utc(3600, 2, 28, 12),
  utc(3600, 2, 29, 12),
  utc(3600, 3, 1, 12),
]

/**
 * expected.out's lines for a zone, as main.ts prints them: its offset at each
 * probe, then (for a `full` zone) its first transition, then each transition
 * in a window. `zone` is what zdump is handed.
 */
const lines = (name, zone, full) => {
  const all = transitions(zone)
  const offsetAt = (t) => all.filter((x) => x.t <= t).at(-1)?.after ?? all[0]?.before ?? FIXED[name]
  const first = all.length === 0 ? [`${name} first: none, ${FIXED[name]}`] : [`${name} first ${all[0].t}: from ${all[0].before} ${all[0].before} prev=${all[0].t - 1}`]
  const from = full ? FIRST_FROM : FOOTER_FROM
  const windows = WINDOWS.map(([lo, hi], i) => (i === 0 ? [from, lo] : [lo, hi]))
  return [
    `${name} offsets ${PROBES.map(offsetAt).join(" ")}`,
    ...(full ? first : []),
    ...all
      .filter(({ t }) => windows.some(([lo, hi]) => t >= lo && t < hi))
      .map(({ t, before, after }) => {
        const local = t + Math.min(before, after)
        const candidates = after > before ? [] : after < before ? [before, after] : [before]
        return `${name} ${t} ${before} ${after} ${offsetAt(t + 1)} next=${t} prev=${t} at ${local}: [${candidates.join(",")}]`
      }),
  ]
}

const fixtures = []
const expected = []
for (const zone of ZONES) {
  const fat = path.join(work, "fat", zone)
  fixtures.push([zone, "fat", fs.readFileSync(fat)], [zone, "slim", fs.readFileSync(path.join(work, "slim", zone))])
  expected.push(...lines(zone, fat, true))
}
for (const [zone, version, utoff, abbr, footer] of FOOTERS) {
  const file = path.join(work, zone.replace("/", "_"))
  fs.writeFileSync(file, footerFile(version, utoff, abbr, footer))
  fixtures.push([zone, "one", fs.readFileSync(file)])
  expected.push(...(footer === "" ? [`${zone} offsets ${PROBES.map(() => utoff).join(" ")}`] : lines(zone, footer, false)))
}
{
  const file = path.join(work, "allyear")
  fs.writeFileSync(file, footerFile(3, -18000, "EST", "EST5EDT,0/0,J365/25"))
  fixtures.push(["Test/AllYear", "one", fs.readFileSync(file)])
  expected.push(`Test/AllYear offsets ${PROBES.map(() => -14400).join(" ")}`)
}
const north = fs.readFileSync(path.join(work, "fat", "Test/North"))
const v1 = versionOne(north)
{
  const file = path.join(work, "v1")
  fs.writeFileSync(file, v1)
  fixtures.push(["Test/VersionOne", "v1", fs.readFileSync(file)])
  expected.push(...lines("Test/VersionOne", file, true))
}

// The edited cases: each refused one breaks one rule of RFC 9636 §3, and
// each accepted one sits on the edge of a rule or edits what §4 says a reader
// skips. main.ts prints `refused` for each that tzifParse answers null.
const v1end = v1.length
/** A copy of the fat Test/North with `edit` applied. */
const broken = (edit) => {
  const b = Buffer.from(north)
  const out = edit(b)
  return Buffer.isBuffer(out) ? out : b
}
const v2counts = (b) => [0, 1, 2, 3, 4, 5].map((i) => b.readUInt32BE(v1end + 20 + i * 4))
const MALFORMED = [
  ["magic", (b) => b.write("TZiF", 0, "latin1")],
  ["magic's first byte", (b) => void (b[0] = 0x74)],
  ["magic's second byte", (b) => void (b[1] = 0x7a)],
  ["magic's third byte", (b) => void (b[2] = 0x49)],
  ["version byte", (b) => void (b[4] = 0x35)],
  ["second header's version", (b) => void (b[v1end + 4] = 0x33)],
  ["second header's magic", (b) => b.write("TZix", v1end, "latin1")],
  ["truncated header", (b) => b.subarray(0, 40)],
  ["truncated data", (b) => b.subarray(0, v1end + 200)],
  ["no footer", (b) => b.subarray(0, b.lastIndexOf(10, b.length - 2))],
  ["footer without its last newline", (b) => b.subarray(0, b.length - 1)],
  ["footer without its first newline", (b) => void (b[b.lastIndexOf(10, b.length - 2)] = 0x41)],
  ["footer with a NUL", (b) => void (b[b.length - 3] = 0)],
  ["footer that is not a TZ string", (b) => Buffer.concat([b.subarray(0, b.lastIndexOf(10, b.length - 2)), Buffer.from("\nEST5EDT,M13.1.0,M11.1.0\n")])],
  ["footer of 255 bytes", (b) => Buffer.concat([b.subarray(0, b.lastIndexOf(10, b.length - 2)), Buffer.from(`\n<${"A".repeat(252)}>5\n`)]), "accepted"],
  ["footer of 256 bytes", (b) => Buffer.concat([b.subarray(0, b.lastIndexOf(10, b.length - 2)), Buffer.from(`\n<${"A".repeat(253)}>5\n`)])],
  ["v1 transition type past typecnt, which RFC 9636 §4 skips", (b) => {
    const [, , , time] = [0, 1, 2, 3].map((i) => b.readUInt32BE(20 + i * 4))
    b[44 + time * 4] = 200
  }, "accepted"],
  ["v2 transition type past typecnt", (b) => {
    const [, , , time] = v2counts(b)
    b[v1end + 44 + time * 8] = 200
  }],
  ["v2 times out of order", (b) => {
    const at = v1end + 44
    const [x, y] = [b.readBigInt64BE(at + 8), b.readBigInt64BE(at + 16)]
    b.writeBigInt64BE(y, at + 8)
    b.writeBigInt64BE(x, at + 16)
  }],
  ["v2 utoff 93599", (b) => {
    const [, , , time] = v2counts(b)
    b.writeInt32BE(93599, v1end + 44 + time * 9)
  }, "accepted"],
  ["v2 utoff -89999", (b) => {
    const [, , , time] = v2counts(b)
    b.writeInt32BE(-89999, v1end + 44 + time * 9)
  }, "accepted"],
  ["v2 utoff 93600", (b) => {
    const [, , , time] = v2counts(b)
    b.writeInt32BE(93600, v1end + 44 + time * 9)
  }],
  ["v2 utoff -90000", (b) => {
    const [, , , time] = v2counts(b)
    b.writeInt32BE(-90000, v1end + 44 + time * 9)
  }],
  ["v2 isdst 2", (b) => {
    const [, , , time] = v2counts(b)
    b[v1end + 44 + time * 9 + 4] = 2
  }],
  ["v2 abbreviation index past charcnt", (b) => {
    const [, , , time] = v2counts(b)
    b[v1end + 44 + time * 9 + 5] = 250
  }],
  ["v2 timecnt past the file", (b) => void b.writeUInt32BE(0x7fffffff, v1end + 32)],
  ["v2 designation without its last NUL", (b) => {
    const [, , , time, type, chars] = v2counts(b)
    b[v1end + 44 + time * 9 + type * 6 + chars - 1] = 0x41
  }],
  ["v2 time at -2^59", (b) => void b.writeBigInt64BE(-(2n ** 59n), v1end + 44), "accepted"],
  ["v2 time before -2^59", (b) => void b.writeBigInt64BE(-(2n ** 59n) - 1n, v1end + 44)],
]
for (const [label, edit, verdict = "refused"] of MALFORMED) {
  fixtures.push([label, "bad", broken(edit)])
  expected.push(`edited ${label}: ${verdict}`)
}

// Built whole: a version 2 file with `n` types of UTC (RFC 9636 §3.1 allows
// 1..256), and files whose leap-second records break or sit on §3.2's rules.
/** A version 2 file whose 64-bit block has `n` types of UTC, and footer `UTC0`. */
const typesFile = (n) => {
  const chars = Buffer.from("UTC\0", "latin1")
  const v1 = Buffer.concat([header(2, [0, 0, 0, 0, 1, chars.length]), Buffer.alloc(6), chars])
  const v2 = Buffer.concat([header(2, [0, 0, 0, 0, n, chars.length]), Buffer.alloc(6 * n), chars])
  return Buffer.concat([v1, v2, Buffer.from("\nUTC0\n", "latin1")])
}
/** A file of `version` with one type of UTC and the leap-second records `leaps`, [occurrence, correction] each. */
const leapFile = (version, leaps) => {
  const chars = Buffer.from("UTC\0", "latin1")
  const v1 = Buffer.concat([header(version, [0, 0, 0, 0, 1, chars.length]), Buffer.alloc(6), chars])
  const records = leaps.map(([occ, corr]) => {
    const r = Buffer.alloc(12)
    r.writeBigInt64BE(BigInt(occ), 0)
    r.writeInt32BE(corr, 8)
    return r
  })
  const v2 = Buffer.concat([header(version, [0, 0, leaps.length, 0, 1, chars.length]), Buffer.alloc(6), chars, ...records])
  return Buffer.concat([v1, v2, Buffer.from("\nUTC0\n", "latin1")])
}
/** A version 2 file with two types of UTC and the indicator bytes `isstd` and `isut`, whose header counts are their lengths. */
const indicatorsFile = (isstd, isut) => {
  const chars = Buffer.from("UTC\0", "latin1")
  const v1 = Buffer.concat([header(2, [0, 0, 0, 0, 1, chars.length]), Buffer.alloc(6), chars])
  const v2 = Buffer.concat([
    header(2, [isut.length, isstd.length, 0, 0, 2, chars.length]),
    Buffer.alloc(12),
    chars,
    Buffer.from(isstd),
    Buffer.from(isut),
  ])
  return Buffer.concat([v1, v2, Buffer.from("\nUTC0\n", "latin1")])
}
/**
 * A TZif block of `version` with `size`-byte times, its header's counts the
 * lengths of what it holds: `times`, their type indices `idx`, `types` as
 * [utoff, isdst, designation index], and the designation bytes `chars`.
 */
const block = (version, size, { times = [], idx = [], types = [[0, 0, 0]], chars = "UTC\0" }) => {
  const parts = times.map((t) => {
    const b = Buffer.alloc(size)
    if (size === 4) {
      b.writeInt32BE(t)
    } else {
      b.writeBigInt64BE(BigInt(t))
    }
    return b
  })
  parts.push(Buffer.from(idx))
  for (const [utoff, isdst, at] of types) {
    const b = Buffer.alloc(6)
    b.writeInt32BE(utoff, 0)
    b[4] = isdst
    b[5] = at
    parts.push(b)
  }
  const designations = Buffer.from(chars, "latin1")
  parts.push(designations)
  return Buffer.concat([header(version, [0, 0, 0, times.length, types.length, designations.length]), ...parts])
}
/**
 * A version 2 file: the 64-bit block `body` (`block`'s fields), after a
 * version 1 block `first` (by default one type of UTC), and footer `UTC0`.
 * Every count matches what its block holds, so only the rule a case breaks
 * can refuse it.
 */
const wholeFile = (body, first = {}) =>
  Buffer.concat([block(2, 4, first), block(2, 8, body), Buffer.from("\nUTC0\n", "latin1")])
const TWO_TYPES = [
  [0, 0, 0],
  [3600, 1, 0],
]
const BUILT = [
  ["a whole version 2 file of UTC", wholeFile({}), "accepted"],
  ["v1 block with no types", wholeFile({}, { types: [] }), "refused"],
  ["v2 block with no types", wholeFile({ types: [] }), "refused"],
  ["v1 block with no designation bytes", wholeFile({}, { chars: "" }), "refused"],
  ["v2 times 100 and 101", wholeFile({ times: [100, 101], idx: [1, 0], types: TWO_TYPES }), "accepted"],
  ["v2 times 100 and 100", wholeFile({ times: [100, 100], idx: [1, 0], types: TWO_TYPES }), "refused"],
  ["v2 transition type 1 of 2", wholeFile({ times: [100], idx: [1], types: TWO_TYPES }), "accepted"],
  ["v2 transition type 2 of 2", wholeFile({ times: [100], idx: [2], types: TWO_TYPES }), "refused"],
  ["v2 designation index 3 of 4 bytes", wholeFile({ types: [[0, 0, 3]] }), "accepted"],
  ["v2 designation index 4 of 4 bytes", wholeFile({ types: [[0, 0, 4]] }), "refused"],
  ["version 1 file with version byte 0", Buffer.from(v1), "accepted"],
  ["version 1 file with version byte '1'", Buffer.concat([v1.subarray(0, 4), Buffer.from("1"), v1.subarray(5)]), "refused"],
  ["version 1 file with a trailing byte", Buffer.concat([v1, Buffer.from([0])]), "refused"],
  ["isstd 1 0 and isut 1 0", indicatorsFile([1, 0], [1, 0]), "accepted"],
  ["isstd 2", indicatorsFile([2, 0], []), "refused"],
  ["isut 2", indicatorsFile([1, 1], [2, 0]), "refused"],
  ["isut 1 over isstd 0", indicatorsFile([0, 0], [1, 0]), "refused"],
  ["isut 1 with no isstd indicators", indicatorsFile([], [1, 0]), "refused"],
  ["one isstd indicator of 2 types", indicatorsFile([0], []), "refused"],
  ["three isstd indicators of 2 types", indicatorsFile([0, 0, 0], []), "refused"],
  ["one isut indicator of 2 types", indicatorsFile([0, 0], [0]), "refused"],
  ["three isut indicators of 2 types", indicatorsFile([0, 0], [0, 0, 0]), "refused"],
  ["256 types", typesFile(256), "accepted"],
  ["257 types", typesFile(257), "refused"],
  ["leap seconds +1 then +2", leapFile(2, [[78796800, 1], [94694400, 2]]), "accepted"],
  ["leap second at a negative time", leapFile(2, [[-1, 1]]), "refused"],
  ["first leap correction +2", leapFile(2, [[78796800, 2]]), "refused"],
  ["version 4 first leap correction +10", leapFile(4, [[78796800, 10]]), "accepted"],
  ["leap correction +1 then +3", leapFile(2, [[78796800, 1], [94694400, 3]]), "refused"],
  ["leap seconds out of order", leapFile(2, [[94694400, 1], [78796800, 2]]), "refused"],
  ["leap seconds at one instant", leapFile(2, [[78796800, 1], [78796800, 2]]), "refused"],
  ["version 4 expiry: the last correction repeated", leapFile(4, [[78796800, 1], [94694400, 1]]), "accepted"],
  ["version 4 mid-table correction repeated", leapFile(4, [[78796800, 1], [94694400, 1], [126230400, 2]]), "refused"],
  ["version 3 last correction repeated", leapFile(3, [[78796800, 1], [94694400, 1]]), "refused"],
]
// One footer each, at the edge of or just past a rule of the POSIX TZ grammar
// (RFC 9636 §3.3): [label, version, footer, verdict].
const GRAMMAR = [
  ["offset 24:59:59", 2, "<XYZ>24:59:59", "accepted"],
  ["offset 25", 2, "<XYZ>25", "refused"],
  ["offset minute 60", 2, "<XYZ>5:60", "refused"],
  ["offset second 60", 2, "<XYZ>5:00:60", "refused"],
  ["offset minutes 30", 2, "EST5:30EDT,M3.2.0,M11.1.0", "accepted"],
  ["offset minutes of one digit", 2, "EST5:3EDT,M3.2.0,M11.1.0", "refused"],
  ["offset hours 05", 2, "EST05EDT,M3.2.0,M11.1.0", "accepted"],
  ["offset hours of three digits", 2, "EST005", "refused"],
  ["offset sign with no hours", 2, "EST+", "refused"],
  ["offset minutes of three digits", 2, "<XYZ>5:030", "refused"],
  ["offset seconds of one digit", 2, "<XYZ>5:00:3", "refused"],
  ["offset seconds 03", 2, "<XYZ>5:00:03", "accepted"],
  ["offset seconds of three digits", 2, "<XYZ>5:00:030", "refused"],
  ["no offset", 2, "EST", "refused"],
  ["two-letter name", 2, "AB5", "refused"],
  ["quoted two-byte name", 2, "<AB>5", "refused"],
  ["unclosed quoted name", 2, "<ABC5", "refused"],
  ["daylight time with no rule", 2, "EST5EDT", "refused"],
  ["daylight offset given", 2, "EST5EDT4,M3.2.0,M11.1.0", "accepted"],
  ["daylight offset 25", 2, "EST5EDT25,M3.2.0,M11.1.0", "refused"],
  ["rule with no end", 2, "EST5EDT,M3.2.0", "refused"],
  ["rule with a byte after its end", 2, "EST5EDT,M3.2.0,M11.1.0x", "refused"],
  ["Julian day 0", 2, "EST5EDT,J0,J365", "refused"],
  ["Julian day 366", 2, "EST5EDT,J1,J366", "refused"],
  ["zero-based day 365", 2, "EST5EDT,0,365", "accepted"],
  ["zero-based day 366", 2, "EST5EDT,0,366", "refused"],
  ["month 0", 2, "EST5EDT,M0.1.0,M11.1.0", "refused"],
  ["month 13", 2, "EST5EDT,M3.2.0,M13.1.0", "refused"],
  ["month 13 week 5", 2, "EST5EDT,M3.2.0,M13.5.0", "refused"],
  ["week 0", 2, "EST5EDT,M3.0.0,M11.1.0", "refused"],
  ["week 6", 2, "EST5EDT,M3.6.0,M11.1.0", "refused"],
  ["weekday 7", 2, "EST5EDT,M3.2.7,M11.1.0", "refused"],
  ["month of three digits", 2, "EST5EDT,M003.2.0,M11.1.0", "refused"],
  ["month 03", 2, "EST5EDT,M03.2.0,M11.1.0", "accepted"],
  ["week of two digits", 2, "EST5EDT,M3.02.0,M11.1.0", "refused"],
  ["weekday of two digits", 2, "EST5EDT,M3.2.00,M11.1.0", "refused"],
  ["no weekday", 2, "EST5EDT,M3.2.,M11.1.0", "refused"],
  ["Julian day 060", 2, "EST5EDT,J060,J300", "accepted"],
  ["Julian day of four digits", 2, "EST5EDT,J0060,J300", "refused"],
  ["zero-based day 059", 2, "EST5EDT,059,300", "accepted"],
  ["zero-based day of four digits", 2, "EST5EDT,0059,300", "refused"],
  ["version 2 rule hour 25", 2, "EST5EDT,M3.2.0/25,M11.1.0", "refused"],
  ["version 3 rule hour 25", 3, "EST5EDT,M3.2.0/25,M11.1.0", "accepted"],
  ["version 3 rule hour 167", 3, "EST5EDT,M3.2.0/167,M11.1.0", "accepted"],
  ["version 3 rule hour 168", 3, "EST5EDT,M3.2.0/168,M11.1.0", "refused"],
  ["version 2 rule hour -1", 2, "EST5EDT,M3.2.0/-1,M11.1.0", "refused"],
  ["version 3 rule hour -1", 3, "EST5EDT,M3.2.0/-1,M11.1.0", "accepted"],
]
for (const [label, version, footer, verdict] of GRAMMAR) {
  BUILT.push([`footer ${label}`, footerFile(version, -18000, "EST", footer), verdict])
}
for (const [label, bytes, verdict] of BUILT) {
  fixtures.push([label, "bad", bytes])
  expected.push(`edited ${label}: ${verdict}`)
}

// The zone ids tzifPathFor is asked about. An id is UTF-8 bytes, and its
// length is counted in bytes: 254 `A`s and an `é` are 256. Each id is printed
// with a byte outside printable ASCII as `\xNN`, as main.ts prints it.
const PATHS = [
  ["America/New_York", "ok"],
  ["UTC", "ok"],
  ["Etc/GMT+5", "ok"],
  ["AZaz09_+-.", "ok"],
  ["A/9", "ok"],
  ["", "refused"],
  ["/etc/passwd", "refused"],
  ["../etc/passwd", "refused"],
  ["America/../../etc/passwd", "refused"],
  ["America/./New_York", "refused"],
  ["America//New_York", "refused"],
  ["America/", "refused"],
  [".", "refused"],
  ["..", "refused"],
  ["...", "ok"],
  [".hidden", "ok"],
  [".a", "ok"],
  ["America/.a", "ok"],
  ["America/New York", "refused"],
  ["America\\New_York", "refused"],
  ["A@B", "refused"],
  ["A[B", "refused"],
  ["A`B", "refused"],
  ["A{B", "refused"],
  ["A:B", "refused"],
  ["\0", "refused"],
  ["UTC\0", "refused"],
  ["A".repeat(255), "ok"],
  ["A".repeat(256), "refused"],
  [`${"A".repeat(253)}é`, "refused"],
  [`${"A".repeat(254)}é`, "refused"],
]
/** `id` as main.ts prints it: printable ASCII as is, any other byte as `\xNN`. */
const shown = (id) =>
  [...Buffer.from(id, "utf8")]
    .map((b) => (b < 32 || b > 126 ? `\\x${b.toString(16).padStart(2, "0")}` : String.fromCharCode(b)))
    .join("")
for (const [id, answer] of PATHS) {
  expected.push(`path [${shown(id)}]: ${answer}`)
}
// `../zoneinfo/UTC` names /usr/share/zoneinfo/../zoneinfo/UTC with TZDIR
// unset, a TZif file: only tzifPathFor's `..` check keeps tzifLoad from
// answering a zone, and the line after it shows that the file parses.
expected.push(
  "load ../etc/passwd: null",
  "load ../zoneinfo/UTC: null",
  "read /usr/share/zoneinfo/../zoneinfo/UTC: a zone",
  "load UTC: a zone, offset 0",
  "at the cap (TZIF_MAX_BYTES bytes): a zone",
  "past the range: next after 8640000000000 = 8640000000000, after 8639999999999 = 8640000000000",
  "oversize: null"
)

const hex = (b) => b.toString("hex")
const ts = `// Generated by regen.mjs from zones.zi and its TZ strings: do not edit.
// Written with ${versions[0]} and ${versions[1]}.
// Each fixture is [name, form, the file's bytes in hex]; form is \`fat\` or
// \`slim\` (a zic pair held to one answer), \`v1\` (a version 1 file), \`one\`
// (a file of only a footer) or \`bad\` (edited).

/** The fixtures, in expected.out's order. */
export const tzifFixtures = (): string[][] => [
${fixtures.map(([n, f, b]) => `  [${JSON.stringify(n)}, "${f}", "${hex(b)}"],`).join("\n")}
]

/** The instants every zone's offset is printed at. */
export const tzifProbes = (): i64[] => [${PROBES.join(", ")}]

/** The windows, [from, to) each, whose transitions are printed; the first starts at a zone's own start. */
export const tzifWindows = (): i64[] => [${WINDOWS.flat().join(", ")}]

/** Where the first window starts: for a zic zone or a version 1 file, and for a footer zone. */
export const tzifFirstFrom = (): i64[] => [${FIRST_FROM}, ${FOOTER_FROM}]

/** The zone ids tzifPathFor is asked about, in expected.out's order. */
export const tzifPathIds = (): string[] => [
${PATHS.map(([id]) => `  ${JSON.stringify(id)},`).join("\n")}
]
`
const outputs = [
  ["fixtures.ts", ts],
  ["expected.out", `${expected.join("\n")}\n`],
]
fs.rmSync(work, { recursive: true, force: true })
if (checking) {
  const stale = outputs.filter(([file, text]) => fs.readFileSync(path.join(here, file), "utf8") !== text).map(([file]) => file)
  if (stale.length > 0) {
    console.error(`regen.mjs --check: stale ${stale.join(" and ")} (regenerated with ${versions.join(" and ")})`)
    process.exit(1)
  }
} else {
  for (const [file, text] of outputs) {
    fs.writeFileSync(path.join(here, file), text)
  }
}
