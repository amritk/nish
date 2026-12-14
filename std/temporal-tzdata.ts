/**
 * `nish/temporal-tzdata` — where `nish/temporal` finds an IANA time zone: the
 * system's zoneinfo directory, `$TZDIR` or `/usr/share/zoneinfo`, read through
 * `nish/temporal-tzif-load`.
 *
 *     import { TzdataFound, tzdataFind } from "nish/temporal-tzdata";
 *
 *     export const main = (): i32 => {
 *       const found: TzdataFound | null = tzdataFind("america/new_york");
 *       if (found === null) return 1;
 *       console.log(found.name);   // America/New_York
 *       return 0;
 *     };
 *
 * It reads the environment and the file system, so a `wasm32` or
 * `--deterministic` build refuses it. `--embed-tzdata` swaps it for
 * `nish/temporal-tzdata-embedded`, which answers from a copy of the database
 * compiled into the program and reads nothing. The record is
 * `docs/security/temporal-tz.md`.
 *
 * **Private helpers carry the module's name** because they share the
 * importing program's flat symbol namespace (`docs/wp26-stdlib.md` §3e).
 */

import { TzifZone } from "nish/temporal-tzif"
import { tzifLoad, tzifPathFor } from "nish/temporal-tzif-load"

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
const tzdataCharAt = (s: string, at: i32): i32 =>
  at >= 0 && at < toI32(s.length) ? toI32(s.charCodeAt(at)) : -1

/** Whether `a` and `b` are the same, ignoring the case of ASCII letters. */
const tzdataSameFolded = (a: string, b: string): boolean => {
  if (a.length !== b.length) {
    return false
  }
  for (let i: i32 = 0; i < toI32(a.length); i++) {
    let x: i32 = tzdataCharAt(a, i)
    let y: i32 = tzdataCharAt(b, i)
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

/**
 * The id as the zoneinfo directory spells it, each `/` component matched
 * against its directory's entries ignoring case, or `null` when one has no
 * match. Called only on an id `tzifPathFor` accepts, so no component is
 * empty, `.` or `..`.
 */
const tzdataFolded = (id: string): string | null => {
  const env: string | null = getenv("TZDIR")
  const root: string = env === null || env.length === 0 ? "/usr/share/zoneinfo" : env
  // The id's `/` components, built a byte at a time, so no cut can panic.
  const parts: string[] = []
  let piece: string[] = []
  for (let i: i32 = 0; i < toI32(id.length); i++) {
    const c: i32 = tzdataCharAt(id, i)
    if (c === 47) {
      parts.push(piece.join(""))
      piece = []
    } else if (c >= 0) {
      piece.push(String.fromCharCode(c))
    }
  }
  parts.push(piece.join(""))
  const found: string[] = []
  for (const part of parts) {
    const dir: string = found.length === 0 ? root : `${root}/${found.join("/")}`
    const listed = readdirSync(dir)
    if (listed.isErr() || listed.value.length === 0) {
      return null
    }
    const entries = listed.value
    let match: string | null = null
    for (const e of entries) {
      if (match === null && tzdataSameFolded(e, part)) {
        match = e
      }
    }
    if (match === null) {
      return null
    }
    found.push(match)
  }
  const out: string = found.join("/")
  return out
}

/**
 * The zone an IANA id names, read from the zoneinfo directory: the file the
 * id names, else the one whose path differs from it only in the case of
 * ASCII letters. A link answers under the name it was asked by.
 * @param id A zone id such as `America/New_York`, in any case.
 * @returns The zone and its spelling, or `null` when the id is refused by
 * `tzifPathFor`, names no file, or names one `tzifParse` refuses.
 */
export const tzdataFind = (id: string): TzdataFound | null => {
  if (tzifPathFor(id) === null) {
    return null
  }
  const exact: TzifZone | null = tzifLoad(id)
  if (exact !== null) {
    return new TzdataFound(id, exact)
  }
  const folded: string | null = tzdataFolded(id)
  if (folded === null) {
    return null
  }
  const zone: TzifZone | null = tzifLoad(folded)
  return zone === null ? null : new TzdataFound(folded, zone)
}

/**
 * What a refusal of an unknown zone adds after its own words: nothing here,
 * where every zone on the system is there to be found.
 * @returns The empty string.
 */
export const tzdataMissNote = (): string => ""
