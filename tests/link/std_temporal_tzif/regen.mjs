// Regenerates fixtures.ts and expected.out for tests/link/std_temporal_tzif
// from zones.zi and the POSIX TZ strings below, with the system's zic and
// zdump: `node tests/link/std_temporal_tzif/regen.mjs`. Neither file is
// written by hand, and expected.out is zdump's answer, not nish/temporal-tzif's.
//
// zic builds each zone of zones.zi twice, `-b fat` and `-b slim`; main.ts
// holds the two to one answer. The footer cases are TZif files this script
// writes with no transitions, so every answer comes from the POSIX TZ string;
// the edited cases are the fat Test/North with one field broken.
import { spawnSync } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"

const here = path.dirname(new URL(import.meta.url).pathname)
const work = fs.mkdtempSync(path.join(os.tmpdir(), "tzif-"))

/** Runs `cmd` and returns its stdout; throws on a nonzero exit. */
const run = (cmd, args) => {
  const r = spawnSync(cmd, args, { encoding: "utf8" })
  if (r.status !== 0) {
    throw new Error(`${cmd} ${args.join(" ")}: ${r.stderr}`)
  }
  return r.stdout
}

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
const FOOTERS = [
  ["Test/Julian", 3, 12600, "+0330", "<+0330>-3:30<+0430>,J79/24,J263/24"],
  ["Test/ZeroBased", 3, 46800, "+13", "<+13>-13<+14>,59/2,300/3"],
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

/** The offsets of the second before and at each transition zdump reports between 1900 and 2140. */
const transitions = (zone) => {
  const lines = run("zdump", ["-v", "-c", "1900,2140", zone])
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
    out.push({ t: b.t, before: a.off, after: b.off })
  }
  return out
}

// The windows main.ts walks: transitions in them are printed, one line each.
const WINDOWS = [
  [1577836800, 2240611200], // 2020-01-01 .. 2041-01-01
  [4070908800, 4133980800], // 2099-01-01 .. 2101-01-01
]

// The offset of a zone zdump reports no transition for.
const FIXED = { "Test/Fixed": 19800 }

// The instants main.ts asks every zone's offset at: 2024-07-01, 2024-12-31
// 23:30, 2038-01-19 03:14:08 (past 32-bit time) and 2100-01-01 00:30, UT.
const PROBES = [1719792000, 1735687800, 2147483648, 4102446600]

/**
 * expected.out's lines for a zone, as main.ts prints them: its offset at each
 * probe, then each transition in a window. `zone` is what zdump is handed.
 */
const lines = (name, zone) => {
  const all = transitions(zone)
  const offsetAt = (t) => all.filter((x) => x.t <= t).at(-1)?.after ?? all[0]?.before ?? FIXED[name]
  return [
    `${name} offsets ${PROBES.map(offsetAt).join(" ")}`,
    ...all
      .filter(({ t }) => WINDOWS.some(([lo, hi]) => t >= lo && t < hi))
      .map(({ t, before, after }) => {
        const local = t + Math.min(before, after)
        const candidates = after > before ? [] : after < before ? [before, after] : [before]
        return `${name} ${t} ${before} ${after} next=${t} prev=${t} at ${local}: [${candidates.join(",")}]`
      }),
  ]
}

const fixtures = []
const expected = []
for (const zone of ZONES) {
  const fat = path.join(work, "fat", zone)
  fixtures.push([zone, "fat", fs.readFileSync(fat)], [zone, "slim", fs.readFileSync(path.join(work, "slim", zone))])
  expected.push(...lines(zone, fat))
}
for (const [zone, version, utoff, abbr, footer] of FOOTERS) {
  const file = path.join(work, zone.replace("/", "_"))
  fs.writeFileSync(file, footerFile(version, utoff, abbr, footer))
  fixtures.push([zone, "one", fs.readFileSync(file)])
  expected.push(...(footer === "" ? [`${zone} offsets ${PROBES.map(() => utoff).join(" ")}`] : lines(zone, footer)))
}
{
  const file = path.join(work, "allyear")
  fs.writeFileSync(file, footerFile(3, -18000, "EST", "EST5EDT,0/0,J365/25"))
  fixtures.push(["Test/AllYear", "one", fs.readFileSync(file)])
  expected.push(`Test/AllYear offsets ${PROBES.map(() => -14400).join(" ")}`)
}
{
  const file = path.join(work, "v1")
  fs.writeFileSync(file, versionOne(fs.readFileSync(path.join(work, "fat", "Test/North"))))
  fixtures.push(["Test/VersionOne", "one", fs.readFileSync(file)])
  expected.push(...lines("Test/VersionOne", file))
}

// The edited cases: each refused one breaks one rule of RFC 9636 §3, and
// each accepted one sits on the edge of a rule or edits what §4 says a reader
// skips. main.ts prints `refused` for each that tzifParse answers null.
const north = fs.readFileSync(path.join(work, "fat", "Test/North"))
const v1end = versionOne(north).length
/** A copy of the fat Test/North with `edit` applied. */
const broken = (edit) => {
  const b = Buffer.from(north)
  const out = edit(b)
  return Buffer.isBuffer(out) ? out : b
}
const v2counts = (b) => [0, 1, 2, 3, 4, 5].map((i) => b.readUInt32BE(v1end + 20 + i * 4))
const MALFORMED = [
  ["magic", (b) => b.write("TZiF", 0, "latin1")],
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
  ["no types", (b) => void b.writeUInt32BE(0, 36)],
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
  ["v2 isstd count neither 0 nor typecnt", (b) => void b.writeUInt32BE(1, v1end + 24)],
  ["v2 isut count neither 0 nor typecnt", (b) => void b.writeUInt32BE(1, v1end + 20)],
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
/** A version 2 file with two types of UTC and the indicator bytes `isstd` and `isut` (each empty or two long). */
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
const BUILT = [
  ["isstd 1 0 and isut 1 0", indicatorsFile([1, 0], [1, 0]), "accepted"],
  ["isstd 2", indicatorsFile([2, 0], []), "refused"],
  ["isut 2", indicatorsFile([1, 1], [2, 0]), "refused"],
  ["isut 1 over isstd 0", indicatorsFile([0, 0], [1, 0]), "refused"],
  ["isut 1 with no isstd indicators", indicatorsFile([], [1, 0]), "refused"],
  ["256 types", typesFile(256), "accepted"],
  ["257 types", typesFile(257), "refused"],
  ["leap seconds +1 then +2", leapFile(2, [[78796800, 1], [94694400, 2]]), "accepted"],
  ["leap second at a negative time", leapFile(2, [[-1, 1]]), "refused"],
  ["first leap correction +2", leapFile(2, [[78796800, 2]]), "refused"],
  ["version 4 first leap correction +10", leapFile(4, [[78796800, 10]]), "accepted"],
  ["leap correction +1 then +3", leapFile(2, [[78796800, 1], [94694400, 3]]), "refused"],
  ["leap seconds out of order", leapFile(2, [[94694400, 1], [78796800, 2]]), "refused"],
  ["version 4 expiry: the last correction repeated", leapFile(4, [[78796800, 1], [94694400, 1]]), "accepted"],
  ["version 3 last correction repeated", leapFile(3, [[78796800, 1], [94694400, 1]]), "refused"],
]
// One footer each, at the edge of or just past a rule of the POSIX TZ grammar
// (RFC 9636 §3.3): [label, version, footer, verdict].
const GRAMMAR = [
  ["offset 24:59:59", 2, "<XYZ>24:59:59", "accepted"],
  ["offset 25", 2, "<XYZ>25", "refused"],
  ["offset minute 60", 2, "<XYZ>5:60", "refused"],
  ["offset second 60", 2, "<XYZ>5:00:60", "refused"],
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
  ["week 0", 2, "EST5EDT,M3.0.0,M11.1.0", "refused"],
  ["week 6", 2, "EST5EDT,M3.6.0,M11.1.0", "refused"],
  ["weekday 7", 2, "EST5EDT,M3.2.7,M11.1.0", "refused"],
  ["version 2 rule hour 25", 2, "EST5EDT,M3.2.0/25,M11.1.0", "refused"],
  ["version 3 rule hour 25", 3, "EST5EDT,M3.2.0/25,M11.1.0", "accepted"],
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

const PATHS = [
  ["America/New_York", "ok"],
  ["UTC", "ok"],
  ["Etc/GMT+5", "ok"],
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
  ["America/New York", "refused"],
  ["America\\New_York", "refused"],
  ["A".repeat(255), "ok"],
  ["A".repeat(256), "refused"],
]
for (const [id, answer] of PATHS) {
  expected.push(`path [${id}]: ${answer}`)
}
expected.push(
  "load ../etc/passwd: null",
  "at the cap (TZIF_MAX_BYTES bytes): a zone",
  "past the range: next after 8640000000000 = 8640000000000, after 8639999999999 = 8640000000000",
  "oversize: null"
)

const hex = (b) => b.toString("hex")
const ts = `// Generated by regen.mjs from zones.zi and its TZ strings: do not edit.
// Each fixture is [name, form, the file's bytes in hex]; form is \`fat\` or
// \`slim\` (a zic pair held to one answer), \`one\` or \`bad\` (edited).

/** The fixtures, in expected.out's order. */
export const tzifFixtures = (): string[][] => [
${fixtures.map(([n, f, b]) => `  [${JSON.stringify(n)}, "${f}", "${hex(b)}"],`).join("\n")}
]

/** The zone ids tzifPathFor is asked about, in expected.out's order. */
export const tzifPathIds = (): string[] => [
${PATHS.map(([id]) => `  ${JSON.stringify(id)},`).join("\n")}
]
`
fs.writeFileSync(path.join(here, "fixtures.ts"), ts)
fs.writeFileSync(path.join(here, "expected.out"), `${expected.join("\n")}\n`)
fs.rmSync(work, { recursive: true, force: true })
