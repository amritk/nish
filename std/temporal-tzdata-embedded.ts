/**
 * `nish/temporal-tzdata-embedded` — where `nish/temporal` finds an IANA time
 * zone in a program built with `--embed-tzdata`: a copy of the tz database,
 * compiled into the program, that reads neither the environment nor the file
 * system, so the program builds for `wasm32` and under `--deterministic`.
 *
 * The compiler swaps it in for `nish/temporal-tzdata` and writes the tables
 * at the end of this file from `std/temporal-tzdata.zones` (slim TZif, base64
 * encoded, one line per zone or link; `tests/link/std_temporal_tzdata/regen.mjs`
 * makes it with `zic`). `--embed-tzdata` writes every zone;
 * `--embed-tzdata=named` writes only the zones whose names the program's own
 * modules spell in a string, and the links among them. Imported without the
 * flag, the tables are empty and every id is unknown.
 *
 * The answers are the zoneinfo directory's: the exact name first, then the
 * one that differs only in the case of ASCII letters, a link answering under
 * the name it was asked by. The record is `docs/security/temporal-tz.md`.
 *
 * **Private helpers carry the module's name** because they share the
 * importing program's flat symbol namespace (`docs/wp26-stdlib.md` §3e).
 */

import { TzifZone, tzifParse } from "nish/temporal-tzif"

/** A zone found by its id, under the name the database spells it with. */
export class TzdataFound {
  /** The id as the database spells it: the id asked for when that is a name it has, else the one that differs only in case. */
  readonly name: string
  /** The zone's transitions and rule. */
  readonly zone: TzifZone

  /**
   * A zone found under the name `name`.
   * @param name The id as the database spells it.
   * @param zone The zone's transitions and rule.
   */
  constructor(name: string, zone: TzifZone) {
    this.name = name
    this.zone = zone
  }
}

/** The byte at `s[i]`, or -1 past either end. */
const tzdataEmbeddedCharAt = (s: string, at: i32): i32 =>
  at >= 0 && at < toI32(s.length) ? toI32(s.charCodeAt(at)) : -1

/** Whether `a` and `b` are the same, ignoring the case of ASCII letters. */
const tzdataEmbeddedSameFolded = (a: string, b: string): boolean => {
  if (a.length !== b.length) {
    return false
  }
  for (let i: i32 = 0; i < toI32(a.length); i++) {
    let x: i32 = tzdataEmbeddedCharAt(a, i)
    let y: i32 = tzdataEmbeddedCharAt(b, i)
    if (x >= 65 && x <= 90) {
      x = x + 32
    }
    if (y >= 65 && y <= 90) {
      y = y + 32
    }
    if (x !== y) {
      return false
    }
  }
  return true
}

/** The value of a base64 character (`A-Z a-z 0-9 + /`), or -1 for any other. */
const tzdataEmbeddedSextet = (c: i32): i32 => {
  if (c >= 65 && c <= 90) {
    return c - 65
  }
  if (c >= 97 && c <= 122) {
    return c - 71
  }
  if (c >= 48 && c <= 57) {
    return c + 4
  }
  if (c === 43) {
    return 62
  }
  return c === 47 ? 63 : -1
}

/**
 * The bytes a padded base64 text stands for, or `null` when a character is
 * outside the alphabet or the text is not whole groups of four. The tables
 * hold only what the compiler encoded, so `null` means a table was edited.
 */
const tzdataEmbeddedDecode = (text: string): u8[] | null => {
  const n: i32 = toI32(text.length)
  // No zone's TZif is near 2^30 bytes; the cap bounds `i + 3` below.
  if (n % 4 !== 0 || n > 1073741824) {
    return null
  }
  const out: u8[] = []
  for (let i: i32 = 0; i < n; i += 4) {
    const a: i32 = tzdataEmbeddedSextet(tzdataEmbeddedCharAt(text, i))
    const b: i32 = tzdataEmbeddedSextet(tzdataEmbeddedCharAt(text, i + 1))
    const c3: i32 = tzdataEmbeddedCharAt(text, i + 2)
    const c4: i32 = tzdataEmbeddedCharAt(text, i + 3)
    const c: i32 = c3 === 61 ? 0 : tzdataEmbeddedSextet(c3)
    const d: i32 = c4 === 61 ? 0 : tzdataEmbeddedSextet(c4)
    if (a < 0 || b < 0 || c < 0 || d < 0 || (c3 === 61 && c4 !== 61)) {
      return null
    }
    out.push(toU8((a << 2) | (b >> 4)))
    if (c3 !== 61) {
      out.push(toU8(((b & 15) << 4) | (c >> 2)))
    }
    if (c4 !== 61) {
      out.push(toU8(((c & 3) << 6) | d))
    }
  }
  return out
}

/**
 * The zone an IANA id names, from the tables compiled into the program: the
 * name spelled exactly so, else the one that differs from it only in the
 * case of ASCII letters. A link answers under the name it was asked by.
 * @param id A zone id such as `America/New_York`, in any case.
 * @returns The zone and its spelling, or `null` when the tables have no such
 * name.
 */
export const tzdataFind = (id: string): TzdataFound | null => {
  const names: string[] = tzdataEmbeddedNames()
  const targets: i32[] = tzdataEmbeddedTargets()
  const blobs: string[] = tzdataEmbeddedBlobs()
  let at: i32 = -1
  for (let i: i32 = 0; i < toI32(names.length); i++) {
    if (at < 0 && names[i] === id) {
      at = i
    }
  }
  for (let i: i32 = 0; i < toI32(names.length); i++) {
    if (at < 0 && tzdataEmbeddedSameFolded(names[i], id)) {
      at = i
    }
  }
  if (at < 0 || at >= toI32(names.length) || at >= toI32(targets.length)) {
    return null
  }
  const name: string = names[at]
  const blob: i32 = targets[at]
  if (blob < 0 || blob >= toI32(blobs.length)) {
    return null
  }
  const bytes: u8[] | null = tzdataEmbeddedDecode(blobs[blob])
  if (bytes === null) {
    return null
  }
  const zone: TzifZone | null = tzifParse(bytes)
  return zone === null ? null : new TzdataFound(name, zone)
}

/**
 * What a refusal of an unknown zone adds after its own words: under
 * `--embed-tzdata=named`, that the program holds only the zones it names.
 * @returns The note, starting with a space, or the empty string when every
 * zone is embedded.
 */
export const tzdataMissNote = (): string =>
  tzdataEmbeddedNamed()
    ? " (this build embeds only the zones its source names: build with --embed-tzdata for every zone)"
    : ""

// The tables. The compiler replaces every line after this marker with the
// ones `--embed-tzdata` or `--embed-tzdata=named` asks for; without the flag
// they are empty.
// nish:tzdata-tables
/** Whether the tables hold only the zones the program names. */
const tzdataEmbeddedNamed = (): boolean => false
/** The names: every zone and link embedded. */
const tzdataEmbeddedNames = (): string[] => []
/** For each name, the index in `tzdataEmbeddedBlobs` of its zone's TZif. */
const tzdataEmbeddedTargets = (): i32[] => []
/** Each distinct zone's slim TZif, base64 encoded. */
const tzdataEmbeddedBlobs = (): string[] => []
