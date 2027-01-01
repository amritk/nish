// WP68 S9 (docs/wp68-shared-libraries.md §16): the FNV-1a loops std/ and src/
// had before the atom, and the atom, timed over the same keys. `compiler` is the real one, `hashString` of
// src/support/map.ts, so a change to that file moves its line here;
// bench/map-vs-stringmap.ts times a copy of it, which such a change does not
// move. `atom` calls the shipped `fnv1aStep` of std/atoms/hash.ts, by the
// relative path src/ imports it by. The other sides are this file's own loops, one per shape a copy had.
//
// Each side hashes every key of the same list and folds the hashes into a
// checksum the program prints; all must agree. `twin` is `loop` letter for
// letter, so the distance between those two is the run's noise band. Every
// round rewrites one key at a place that moves with the round, so no round's
// input is another's, and starts from the next side. Each side's median round
// is printed, with its least and greatest and its ratio to the first side:
//
//   build/nish bench/wp68-fnv.ts --link build/wp68-fnv --profile speed --allow-panics
//   taskset -c 2 build/wp68-fnv
//
// Two inputs are timed: "names", 4 to 19 bytes long, the length of what a
// compiler's scopes hold, and "paths", 64 to 127 bytes long, where the loop
// outweighs the call.
import { monotonicNanos } from "nish:process"
import { fnv1aStep } from "../std/atoms/hash"
import { hashString } from "../src/support/map"

const ROUNDS: i32 = 9
const KEYS: i32 = 4096

/** The loop `src/support/map.ts` had, transcribed: the baseline. */
const loopHash = (key: string): i32 => {
  let hash: u32 = 2166136261
  let i = 0
  while (i < key.length) {
    hash = hash ^ toU32(key.charCodeAt(i))
    hash = hash * 16777619
    i = i + 1
  }
  return toI32(hash)
}

/** Its twin, for the noise band. */
const twinHash = (key: string): i32 => {
  let hash: u32 = 2166136261
  let i = 0
  while (i < key.length) {
    hash = hash ^ toU32(key.charCodeAt(i))
    hash = hash * 16777619
    i = i + 1
  }
  return toI32(hash)
}

/** The `u64` accumulator masked to 32 bits that `std/net/tls/ticket.ts` had. */
const maskedHash = (key: string): i32 => {
  let hash: u64 = 2166136261
  for (let i = 0; i < key.length; i++) {
    hash = ((hash ^ toU64(key.charCodeAt(i))) * 16777619) & 4294967295
  }
  return toI32(toU32(hash))
}

/** The loop a std/ caller writes over the shipped step. */
const atomHash = (key: string): i32 => {
  let hash: u32 = 2166136261
  for (let i = 0; i < key.length; i++) {
    hash = fnv1aStep(hash, toU32(key.charCodeAt(i)))
  }
  return toI32(hash)
}

const sumLoop = (keys: string[]): u32 => {
  let s: u32 = 0
  for (const key of keys) {
    s = s * 31 + toU32(loopHash(key))
  }
  return s
}

const sumTwin = (keys: string[]): u32 => {
  let s: u32 = 0
  for (const key of keys) {
    s = s * 31 + toU32(twinHash(key))
  }
  return s
}

const sumCompiler = (keys: string[]): u32 => {
  let s: u32 = 0
  for (const key of keys) {
    s = s * 31 + toU32(hashString(key))
  }
  return s
}

const sumMasked = (keys: string[]): u32 => {
  let s: u32 = 0
  for (const key of keys) {
    s = s * 31 + toU32(maskedHash(key))
  }
  return s
}

const sumAtom = (keys: string[]): u32 => {
  let s: u32 = 0
  for (const key of keys) {
    s = s * 31 + toU32(atomHash(key))
  }
  return s
}

/**
 * Prints one line per side: its median round and that median's ratio to the
 * first side's, in the form `bench/wp68-run.mjs` reads for its noise warnings,
 * then the least and greatest times and the checksum. Then whether
 * every checksum equals the first: answers 0 when they do and 1 otherwise.
 */
const reportRounds = (names: string[], times: i64[][], sums: u32[]): i32 => {
  let agree = true
  let first: f64 = 0.0
  for (let side = 0; side < names.length && side < times.length && side < sums.length; side++) {
    const name: string = names[side]
    const sum: u32 = sums[side]
    const t: i64[] = times[side]
    t.sort((a, b) => (a < b ? -1 : 1))
    const mid: f64 = toF64(t[ROUNDS / 2])
    if (side === 0) {
      first = mid
    }
    const ratio: f64 = Math.round((mid / first) * 1000.0) / 1000.0
    const spread: string = `${toF64(t[0]) / 1000.0}-${toF64(t[ROUNDS - 1]) / 1000.0}`
    console.log(`${name}: ${mid / 1000.0} us, ${ratio}x of ${names[0]}, (${spread}), checksum ${sum}`)
    if (sum !== sums[0]) {
      agree = false
    }
  }
  console.log(agree ? "checksums agree" : "checksums DIFFER")
  return agree ? 0 : 1
}

/** A key of `least` to `least + spread - 1` letters, drawn from `seed`. */
const makeKey = (seed: u32, least: i32, spread: i32): string => {
  let x: u32 = (seed + 1) * 2654435761
  const length: i32 = least + toI32((x >>> 8) % toU32(spread))
  const letters: string[] = []
  for (let i = 0; i < length; i++) {
    x ^= x << 13
    x ^= x >>> 17
    x ^= x << 5
    letters.push(String.fromCharCode(97 + toI32(x % 26)))
  }
  return letters.join("")
}

/** Times every side over `KEYS` keys, `passes` passes a round, and prints the report under `title`. */
const measure = (title: string, least: i32, spread: i32, passes: i32): i32 => {
  console.log(title)
  const keys: string[] = []
  for (let i = 0; i < KEYS; i++) {
    keys.push(makeKey(toU32(i), least, spread))
  }
  const names: string[] = ["loop", "twin", "compiler", "masked", "atom"]
  const times: i64[][] = [[], [], [], [], []]
  const sums: u32[] = [0, 0, 0, 0, 0]
  const sides: i32 = names.length
  for (let round = 0; round < ROUNDS; round++) {
    keys[(round * 523) % KEYS] = makeKey(toU32(KEYS + round), least, spread)
    for (let k = 0; k < sides; k++) {
      const side: i32 = (round + k) % sides
      if (side < 0 || side >= times.length || side >= sums.length) {
        return 1
      }
      const before: u32 = sums[side]
      const t0 = monotonicNanos()
      let s: u32 = 0
      for (let p = 0; p < passes; p++) {
        if (side === 0) {
          s = s * 31 + sumLoop(keys)
        } else if (side === 1) {
          s = s * 31 + sumTwin(keys)
        } else if (side === 2) {
          s = s * 31 + sumCompiler(keys)
        } else if (side === 3) {
          s = s * 31 + sumMasked(keys)
        } else {
          s = s * 31 + sumAtom(keys)
        }
      }
      sums[side] = before * 31 + s
      times[side].push(monotonicNanos() - t0)
    }
  }
  return reportRounds(names, times, sums)
}

export const main = (): i32 => {
  const a = measure("names: 4 to 19 bytes", 4, 16, 500)
  const b = measure("paths: 64 to 127 bytes", 64, 64, 80)
  return a + b
}
