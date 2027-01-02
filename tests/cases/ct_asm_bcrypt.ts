// bcrypt's character maps and its key schedule's position under the assembly
// check in tests/run.js. std/crypto/bcrypt.ts writes a digest's characters, and
// reads a hash's, by arithmetic on range masks rather than a table, and walks a
// password round its NUL by a select rather than a test. A golden case compiles
// to one module, so it cannot import the library: the maps are copied here,
// `export` aside. tests/suite/crypto.js compares each mask line with the
// module's, so a copy that drifts fails there.
//
// Every value below is secret.
// ct-check: bcryptCharOf secret=v
// ct-check: bcryptSextet secret=c
// ct-check: bcryptNextPosition secret=p,c

// Verbatim: `bcryptRangeMask`.
const bcryptRangeMask = (c: i32, lo: integer<0, 255>, hi: integer<0, 255>): i32 => {
  const d: i32 = c & 0xffff
  return toI32(ctSelect(toU32(((lo - 1 - d) & (d - hi - 1)) >> 31), 0xffffffff, 0))
}

// Verbatim: `bcryptCharOf`.
export const bcryptCharOf = (v: i32): u8 => {
  const s: i32 = v & 63
  return toU8(
    s +
      46 +
      (bcryptRangeMask(s, 2, 63) & 17) +
      (bcryptRangeMask(s, 28, 63) & 6) -
      (bcryptRangeMask(s, 54, 63) & 75)
  )
}

// Verbatim: `bcryptSextetOf`.
const bcryptSextetOf = (c: integer<0, 65535>): i32 => {
  const punct: i32 = bcryptRangeMask(c, 46, 47)
  const upper: i32 = bcryptRangeMask(c, 65, 90)
  const lower: i32 = bcryptRangeMask(c, 97, 122)
  const digit: i32 = bcryptRangeMask(c, 48, 57)
  const value: i32 = (punct & (c - 46)) | (upper & (c - 63)) | (lower & (c - 69)) | (digit & (c + 6))
  return value | ~(punct | upper | lower | digit)
}

// `bcryptSextetOf` of a character code, as `bcryptParse` calls it.
export const bcryptSextet = (c: u16): i32 => bcryptSextetOf(toI32(c))

// `bcryptKeySchedule`'s step from position `p`, which holds `c`, to the next.
export const bcryptNextPosition = (p: i32, c: i32): i32 => {
  const q: i32 = p & 0x7f
  return toI32(ctSelect(ctEq(toU32(c), 0), 0, toU32(q + 1)))
}
