/**
 * `nish/temporal-tzif-load` — a time zone read from the system's zoneinfo
 * directory: the zone id checked and turned into a path under `$TZDIR` (or
 * `/usr/share/zoneinfo`), and the file there read and handed to
 * `nish/temporal-tzif`'s `tzifParse`.
 *
 *     import { TzifZone } from "nish/temporal-tzif";
 *     import { tzifLoad } from "nish/temporal-tzif-load";
 *
 *     export const main = (): i32 => {
 *       const zone: TzifZone | null = tzifLoad("America/New_York");
 *       if (zone === null) return 1;
 *       console.log(`${zone.offsetAt(1710054000)}`);   // -14400: EDT
 *       return 0;
 *     };
 *
 * It reads the environment and the file system, so it does not build for
 * `wasm32`; `nish/temporal-tzif` itself does, and parses bytes a program
 * got some other way. The record is `docs/security/temporal-tz.md`.
 *
 * **Private helpers carry the module's name** because they share the
 * importing program's flat symbol namespace (`docs/wp26-stdlib.md` §3e).
 */

import { TzifZone, tzifParse } from "nish/temporal-tzif"

/** Whether `b` may stand in a zone id: `A-Z a-z 0-9 _ + - .`. */
const tzifLoadIdByte = (b: i32): boolean =>
  (b >= 65 && b <= 90) ||
  (b >= 97 && b <= 122) ||
  (b >= 48 && b <= 57) ||
  b === 95 ||
  b === 43 ||
  b === 45 ||
  b === 46

/** The byte at `s[i]`, or 0 past either end. */
const tzifLoadCharAt = (s: string, i: i32): i32 =>
  i >= 0 && i < toI32(s.length) ? toI32(s.charCodeAt(i)) : 0

/**
 * The file a zone id names under the zoneinfo directory: `$TZDIR`, or
 * `/usr/share/zoneinfo` when it is unset.
 * @param id A zone id such as `America/New_York`.
 * @returns The path, or `null` when the id is empty, longer than 255 bytes,
 * starts or ends with `/`, or has an empty, `.` or `..` component, or a byte
 * outside `A-Z a-z 0-9 _ + - . /`.
 */
export const tzifPathFor = (id: string): string | null => {
  const n: i32 = toI32(id.length)
  if (n <= 0 || n > 255) {
    return null
  }
  let start: integer<0, 256> = 0
  for (let i: i32 = 0; i <= n; i += 1) {
    const b: i32 = i < n ? tzifLoadCharAt(id, i) : 47
    if (b === 47) {
      const len: i32 = i - start
      const dots: boolean =
        len <= 2 &&
        (len === 0 || tzifLoadCharAt(id, start) === 46) &&
        (len < 2 || tzifLoadCharAt(id, start + 1) === 46)
      if (dots) {
        return null
      }
      const next: i32 = i + 1
      start = next >= 0 && next <= 256 ? next : 0
    } else if (!tzifLoadIdByte(b)) {
      return null
    }
  }
  const dir: string | null = getenv("TZDIR")
  return `${dir === null || dir.length === 0 ? "/usr/share/zoneinfo" : dir}/${id}`
}

/**
 * Reads and parses the TZif file for a zone id (`tzifPathFor`'s path).
 * @param id A zone id such as `America/New_York`.
 * @returns The zone, or `null` when the id is refused, the file cannot be
 * read, or `tzifParse` refuses it.
 */
export const tzifLoad = (id: string): TzifZone | null => {
  const path: string | null = tzifPathFor(id)
  if (path === null) {
    return null
  }
  const bytes: Result<u8[], i32> = readBytesSync(path)
  if (bytes.isErr()) {
    return null
  }
  return tzifParse(bytes.value)
}
