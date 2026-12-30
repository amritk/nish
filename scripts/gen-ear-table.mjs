#!/usr/bin/env node
/**
 * Generate `std/sound/ears-measured.ts`, the ear table measured from a dummy
 * head, out of the SADIE II database.
 *
 *   node scripts/gen-ear-table.mjs [D2.zip]           rewrite std/sound/ears-measured.ts
 *   node scripts/gen-ear-table.mjs --check [D2.zip]   exit 1 if the file there differs by a byte
 *
 * `D2.zip` is a copy of the download below. Without one the script fetches it,
 * 125 MB, and keeps nothing. It is never committed. Either way its checksum has
 * to match before a byte of it is used, and it is read in memory, so nothing in
 * it reaches the disk. `node tests/sound/ear-table.mjs --check` tests the
 * committed table without the download.
 *
 * The licence was read in three places on 2026-12-30, and all three say
 * Apache-2.0, copyright 2018 University of York:
 *
 * - The Zenodo record, https://doi.org/10.5281/zenodo.12092466 (v2-2):
 *   `"license": {"id": "apache2.0"}`.
 * - The record's `LICENSE.txt`, the text in `std/sound/LICENSE-sadie2`: sha256
 *   49bbe9114e49214df2ccc324cb3ac8d1d1aa1c3a0947f94c286765e86647b32e. `D2.zip`
 *   has no licence file, no `NOTICE` and no read-me of its own.
 * - The `License` attribute inside the SOFA files of `D2.zip`. Three of them
 *   hold the same measurements in another form, and are also by themselves in
 *   `D2_HRIR_SOFA.zip`: sha256
 *   2561af2c09688c95f3909303cd2ac51cb8c15abb574903f17f635e1376cbce94.
 *
 * What it does to a measurement:
 *
 * 1. Takes a measurement near each of the 216 directions that `Ears` keeps: the
 *    azimuth to the nearest whole degree, and an elevation at most 3.5 degrees
 *    off, because the database has no ring at 18.4 or at 71.6 degrees.
 * 2. Averages the right ear with the left ear's mirror image, in decibels, so
 *    that the head is the same on both sides, as `nish/sound/ears` expects.
 * 3. Divides by the average over all directions. What is left is what changes
 *    with direction, and not the tone of the head or of the microphones.
 * 4. Makes it minimum-phase, which puts its energy first, and cuts it to 20
 *    samples, the length `Ears` uses. The last six are faded.
 * 5. Adds a smooth bump to each filter so that its taps add up to one. A deep
 *    sound is then as loud from everywhere, as it is in the computed table, and
 *    what the measurement had there is lost: from 500 to 1000 Hz a filter is
 *    typically 2 dB from it after steps 4 and 5, and at worst 10 dB.
 *
 * The delay is stored apart: half of how much later the sound reaches this ear
 * than the other, on top of half the greatest such gap. An arrival is where the
 * sound below 3 kHz first passes 30 % of its peak. The delays are then scaled
 * by 4 % to fit the 31.5 samples an `Ear` has room for.
 */
import crypto from "node:crypto"
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import zlib from "node:zlib"

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
const target = path.join(root, "std", "sound", "ears-measured.ts")

const SOURCE = "https://zenodo.org/api/records/12092466/files/D2.zip/content"
const SHA256 = "4e46e1f7543c79a25c3d467592dd557d636a489fdbbe03ab126a55fede3d5785"

const fail = (message) => {
  console.error(`gen-ear-table: ${message}`)
  process.exit(1)
}

/** The elevation measured nearest to each ring of `Ears`, from straight below to straight above. */
const ELEVATIONS = [-90, -75, -45, -17.5, 0, 17.5, 45, 75, 90]
const SPOKES = 24
/** The samples a filter has, and the row of 24 it is stored in. */
const SHAPE = 20
/** The longest delay an `Ear` has room for, in samples. */
const LONGEST = 31.5
/** What a stored tap and a stored delay are divided by. */
const TAP_UNIT = 8192
const DELAY_UNIT = 1024

/** The points of a transform, and how many times finer an arrival is looked for. */
const POINTS = 1024
const FINER = 16
const RATE = 48000

/** The transform of `re` and `im`, in place. */
const fft = (re, im, inverse = false) => {
  const n = re.length
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1
    for (; j & bit; bit >>= 1) {
      j ^= bit
    }
    j ^= bit
    if (i < j) {
      ;[re[i], re[j]] = [re[j], re[i]]
      ;[im[i], im[j]] = [im[j], im[i]]
    }
  }
  for (let size = 2; size <= n; size <<= 1) {
    const step = ((inverse ? 2 : -2) * Math.PI) / size
    const half = size / 2
    for (let k = 0; k < half; k++) {
      const c = Math.cos(step * k)
      const s = Math.sin(step * k)
      for (let i = k; i < n; i += size) {
        const j = i + half
        const x = re[j] * c - im[j] * s
        const y = re[j] * s + im[j] * c
        re[j] = re[i] - x
        im[j] = im[i] - y
        re[i] += x
        im[i] += y
      }
    }
  }
  if (inverse) {
    for (let i = 0; i < n; i++) {
      re[i] /= n
      im[i] /= n
    }
  }
}

const spectrum = (samples) => {
  const re = new Float64Array(POINTS)
  const im = new Float64Array(POINTS)
  re.set(samples)
  fft(re, im)
  return { re, im }
}

const power = (samples) => {
  const { re, im } = spectrum(samples)
  return re.map((v, k) => v * v + im[k] * im[k])
}

/** The minimum-phase response whose power is `p`, by folding its cepstrum. */
const minimumPhase = (p) => {
  const re = p.map((v) => 0.5 * Math.log(Math.max(v, 1e-10)))
  const im = new Float64Array(POINTS)
  fft(re, im, true)
  for (let i = 1; i < POINTS / 2; i++) {
    re[i] *= 2
    re[POINTS - i] = 0
  }
  im.fill(0)
  fft(re, im)
  for (let i = 0; i < POINTS; i++) {
    const size = Math.exp(re[i])
    const angle = im[i]
    re[i] = size * Math.cos(angle)
    im[i] = size * Math.sin(angle)
  }
  fft(re, im, true)
  return re
}

/** When the sound below 3 kHz first passes 30 % of its peak, in samples. */
const arrival = (samples) => {
  const { re, im } = spectrum(samples)
  const n = POINTS * FINER
  const fine = new Float64Array(n)
  const other = new Float64Array(n)
  for (let k = 0; k < POINTS / 2; k++) {
    const hz = (k * RATE) / POINTS
    const kept = 1 / Math.sqrt(1 + (hz / 3000) ** 8)
    fine[k] = re[k] * kept
    other[k] = im[k] * kept
    if (k > 0) {
      fine[n - k] = fine[k]
      other[n - k] = -other[k]
    }
  }
  fft(fine, other, true)
  const heard = fine.subarray(0, samples.length * FINER).map(Math.abs)
  const line = 0.3 * heard.reduce((a, b) => Math.max(a, b), 0)
  const i = heard.findIndex((v) => v >= line)
  return i < 1 ? 0 : (i - (heard[i] - line) / (heard[i] - heard[i - 1])) / FINER
}

/** A reader of the files in the zip archive `zip`, by name. */
const archive = (zip) => {
  const end = zip.lastIndexOf(Buffer.from("PK\x05\x06", "latin1"))
  if (end < 0) {
    fail("the download is not a zip archive")
  }
  const entries = new Map()
  let at = zip.readUInt32LE(end + 16)
  for (let left = zip.readUInt16LE(end + 10); left > 0; left--) {
    const name = zip.readUInt16LE(at + 28)
    entries.set(zip.toString("utf8", at + 46, at + 46 + name), {
      method: zip.readUInt16LE(at + 10),
      size: zip.readUInt32LE(at + 20),
      header: zip.readUInt32LE(at + 42),
    })
    at += 46 + name + zip.readUInt16LE(at + 30) + zip.readUInt16LE(at + 32)
  }
  return (name) => {
    const entry = entries.get(name)
    if (!entry) {
      fail(`the download holds no ${name}`)
    }
    const { header, size, method } = entry
    const start = header + 30 + zip.readUInt16LE(header + 26) + zip.readUInt16LE(header + 28)
    const body = zip.subarray(start, start + size)
    return method === 0 ? body : zlib.inflateRawSync(body)
  }
}

/** The left and the right ear of a measurement: a WAV file of two channels, 24 bits a sample. */
const ears = (wav, name) => {
  let at = 12
  while (at + 8 <= wav.length && wav.toString("latin1", at, at + 4) !== "data") {
    if (wav.toString("latin1", at, at + 4) === "fmt ") {
      const channels = wav.readUInt16LE(at + 10)
      const rate = wav.readUInt32LE(at + 12)
      const bits = wav.readUInt16LE(at + 22)
      if (channels !== 2 || rate !== RATE || bits !== 24) {
        fail(`${name} is ${channels} channels of ${bits} bits at ${rate} Hz, not 2 of 24 at ${RATE}`)
      }
    }
    at += 8 + wav.readUInt32LE(at + 4)
  }
  const left = []
  const right = []
  for (let i = at + 8; i + 6 <= wav.length; i += 6) {
    left.push(wav.readIntLE(i, 3) / 8388608)
    right.push(wav.readIntLE(i + 3, 3) / 8388608)
  }
  return { left, right }
}

/** Each direction of `Ears`: its elevation, and how far round to the right it is in degrees. */
const directions = ELEVATIONS.flatMap((elevation, ring) =>
  Array.from({ length: SPOKES }, (_, spoke) => {
    const turn = spoke / (SPOKES / 4)
    const ahead = turn <= 2 ? 1 - turn : turn - 3
    const right = turn <= 2 ? 1 - Math.abs(ahead) : Math.abs(ahead) - 1
    const level = 1 - Math.abs(ring / 4 - 1)
    // Straight up and straight down were measured once each, at azimuth 0.
    const round = level === 0 ? 0 : (Math.atan2(right, ahead) * 180) / Math.PI
    // A direction counts for its share of the sphere, the cosine of its elevation, and a pole for a little.
    return { elevation, round, weight: level / Math.hypot(level, 1 - level) + 0.02 }
  })
)

/** Both tables, as the 16-bit numbers that are stored. */
const build = (zip) => {
  const read = archive(zip)
  /** The measurement `round` degrees to the right. The database counts to the left. */
  const measured = (round, elevation) => {
    const azimuth = Math.round(360 - round) % 360
    const spelled = (v) => v.toFixed(1).replace(".", ",")
    const name = `D2/D2_HRIR_WAV/48K_24bit/azi_${spelled(azimuth)}_ele_${spelled(elevation)}.wav`
    return ears(read(name), name)
  }
  const heads = directions.map(({ elevation, round, weight }) => {
    const here = measured(round, elevation)
    const mirror = measured(-round, elevation)
    const other = power(mirror.left)
    return {
      weight,
      power: power(here.right).map((v, k) => Math.sqrt(v * other[k])),
      gap: (arrival(here.right) - arrival(here.left) + arrival(mirror.left) - arrival(mirror.right)) / 2,
    }
  })

  const total = heads.reduce((sum, h) => sum + h.weight, 0)
  const even = new Float64Array(POINTS)
  for (const h of heads) {
    for (let k = 0; k < POINTS; k++) {
      even[k] += (h.weight * h.power[k]) / total
    }
  }
  const fade = Array.from({ length: SHAPE }, (_, i) => Math.min((SHAPE - i) / 7, 1))
  const faded = fade.reduce((a, b) => a + b, 0)
  const taps = heads.flatMap((h) => {
    const whole = minimumPhase(h.power.map((v, k) => v / even[k]))
    const cut = fade.map((share, i) => whole[i] * share)
    const lost = 1 - cut.reduce((a, b) => a + b, 0)
    const row = cut.map((v, i) => Math.round((v + (fade[i] * lost) / faded) * TAP_UNIT))
    // Rounding leaves the sum a few units out. The first tap takes them.
    row[0] += TAP_UNIT - row.reduce((a, b) => a + b, 0)
    return row
  })

  const widest = heads.reduce((most, h) => Math.max(most, Math.abs(h.gap)), 0)
  const delays = heads.map((h) => Math.round((h.gap / widest + 1) * (LONGEST / 2) * DELAY_UNIT))
  if ([...taps, ...delays].some((v) => v < -32768 || v > 32767)) {
    fail("a number does not fit in 16 bits")
  }
  console.error(`gen-ear-table: the widest gap is ${widest.toFixed(2)} samples, scaled to ${LONGEST}`)
  return { taps, delays }
}

/** `values` as the lines of an array, filled to the formatter's width. */
const filled = (values) => {
  const lines = [""]
  for (const v of values) {
    const last = lines[lines.length - 1]
    if (last.length + String(v).length + 4 > 110) {
      lines.push(`${v},`)
    } else {
      lines[lines.length - 1] = last === "" ? `${v},` : `${last} ${v},`
    }
  }
  return lines.map((line) => `  ${line}`).join("\n")
}

const render = ({ taps, delays }) => {
  const body = `/** The filters: ${SHAPE} taps a direction, soonest first, in units of 1/${TAP_UNIT}. */
const TAPS: readonly i16[] = [
${filled(taps)}
]

/** The delay of each direction, in units of 1/${DELAY_UNIT} of a sample. */
const DELAYS: readonly i16[] = [
${filled(delays)}
]
`
  return `${HEADER}
// The two tables below are written by scripts/gen-ear-table.mjs. Do not edit them.
// Source: ${SOURCE}
// Source sha256: ${SHA256}
// Tables sha256: ${crypto.createHash("sha256").update(body).digest("hex")}
${body}`
}

const HEADER = `/**
 * \`nish/sound/ears-measured\` — what a head does to a sound, measured from a dummy head.
 *
 * \`nish/sound/ears\` computes its table from a model of a head. This module
 * holds the same table taken from microphones in the ears of a dummy head, a
 * KEMAR, at the University of York. The order of the 216 directions and the
 * units are the same as there. Each was measured within 3.5 degrees of its
 * place in that table.
 *
 * It is data only, and nothing uses it until a program asks for it. Make an
 * \`Ears\` from it, and give that to a \`SoundWorld\`:
 *
 *     import { Ears } from "nish/sound/ears";
 *     import { measuredDelays, measuredTaps } from "nish/sound/ears-measured";
 *     import { SoundWorld } from "nish/sound/mixer";
 *
 *     export const main = (): i32 => {
 *       const ears = new Ears(measuredTaps(), measuredDelays());
 *       const world = new SoundWorld(2880000, ears);   // a minute of sounds
 *       world.listen(0.0, 0.0, 0.0, 0.0, 0.0, -1.0, 0.0, 1.0, 0.0);
 *       return 0;
 *     };
 *
 * **A program built with this module owes a notice.** The data is under the
 * Apache License 2.0, which covers a built program too. Ship the text of
 * \`std/sound/LICENSE-sadie2\` with it, and this credit:
 *
 * > This product includes data developed at The Audio Lab, University of York,
 * > UK (Cal Armstrong, Lewis Thresh, Gavin Kearney) as part of the SADIE
 * > Project. https://doi.org/10.3390/app8112029
 * > Copyright 2018, University of York. The data was modified for Nish.
 *
 * The measurements were changed. The two ears are averaged, so that the head is
 * the same on both sides. The tone common to every direction is taken out, and a
 * deep sound is made as loud from everywhere. Each filter is made
 * minimum-phase, with its delay apart. It is cut to 20 samples and the delays
 * are 4 % shorter, both to fit an \`Ear\`.
 * Between 500 and 1000 Hz that leaves a filter typically 2 dB from what was
 * measured, and 10 dB in the worst direction.
 * \`scripts/gen-ear-table.mjs\` does all of it from the download.
 *
 * Making a table allocates it, and nothing else here does. Pure: no capability,
 * no I/O and no clock.
 */

// Data from the SADIE II database (https://www.york.ac.uk/sadie-project/database.html), subject D2.
// Copyright 2018, University of York. Modified: 216 directions of one head, made the same on both sides,
// evened out, made minimum-phase, cut to 20 samples and stored in 16 bits, with the delays apart. Used
// under the Apache License, Version 2.0; see std/sound/LICENSE-sadie2.

/** The directions: nine rings from straight below to straight above, of 24 each. */
const DIRECTIONS: i32 = 216

/** The taps of a row, which is what an \`Ear\` runs, and those of them that are measured. */
const ROW: i32 = 24
const SHAPE: i32 = ${SHAPE}

/**
 * The filter of the right ear for each direction, 24 taps each, latest first:
 * the order a filter reads its line in. The first four of each row are zero, and
 * a row adds up to one. The left ear's is the row of the direction's mirror image.
 *
 * Direction \`ring * 24 + spoke\` is on ring 0 (straight below) to 8 (straight
 * above). Spoke 0 is ahead, 6 to the right, 12 behind and 18 to the left.
 *
 * The steps between are even in the shares below, not in degrees. With \`x\` to the
 * right, \`y\` up and \`z\` behind, a ring adds 1/4 to \`y / (|y| + sqrt(x * x + z * z))\`,
 * and a spoke moves \`-z / (|x| + |z|)\` by 1/6: down from 1 ahead to -1 behind on
 * the right, and up again on the left.
 *
 * @returns the filters as a new array: 216 rows of 24.
 */
export const measuredTaps = (): f32[] => {
  const out = new Array<f32>(5184)
  for (let at: i32 = 0; at < DIRECTIONS; at++) {
    for (let i: i32 = 0; i < SHAPE; i++) {
      const from: i32 = at * SHAPE + i
      const to: i32 = at * ROW + ROW - 1 - i
      if (from < toI32(TAPS.length) && to < toI32(out.length)) {
        out[to] = toF32(TAPS[from]) / ${TAP_UNIT}.0
      }
    }
  }
  return out
}

/**
 * How much later than the soonest a sound from each direction reaches the right
 * ear, in samples at 48,000 a second: 0 to 31.5, in the order of \`measuredTaps\`.
 *
 * @returns the delays as a new array of 216.
 */
export const measuredDelays = (): f32[] => {
  const out = new Array<f32>(216)
  for (let at: i32 = 0; at < DIRECTIONS; at++) {
    if (at < toI32(DELAYS.length) && at < toI32(out.length)) {
      out[at] = toF32(DELAYS[at]) / ${DELAY_UNIT}.0
    }
  }
  return out
}
`

const download = async () => {
  const answer = await fetch(SOURCE)
  if (!answer.ok) {
    fail(`${SOURCE} answered ${answer.status}`)
  }
  return Buffer.from(await answer.arrayBuffer())
}

const args = process.argv.slice(2)
const check = args.includes("--check")
const [file, ...rest] = args.filter((arg) => arg !== "--check")
if (rest.length > 0 || file?.startsWith("-")) {
  fail("usage: node scripts/gen-ear-table.mjs [--check] [D2.zip]")
}
const bytes = file === undefined ? await download() : fs.readFileSync(file)
const sha256 = crypto.createHash("sha256").update(bytes).digest("hex")
if (sha256 !== SHA256) {
  fail(`the download's sha256 is ${sha256}, not ${SHA256}`)
}
const made = render(build(bytes))
if (check) {
  if (!fs.existsSync(target) || fs.readFileSync(target, "utf8") !== made) {
    fail("std/sound/ears-measured.ts is not as generated; run node scripts/gen-ear-table.mjs")
  }
  console.log("gen-ear-table: std/sound/ears-measured.ts, as generated")
} else {
  fs.writeFileSync(target, made)
  console.log("gen-ear-table: wrote std/sound/ears-measured.ts")
}
