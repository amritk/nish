/**
 * `nish/atoms/hex`: the value of a hex digit, read from a table. The standard
 * library's modules share it; it is not an API of the package, and
 * `docs/reference/` has no page for it.
 *
 * **Not for secrets.** The table is indexed by the byte it decodes, so which
 * cache line a call touches depends on that byte. Code that decodes a key, a
 * token or a signature keeps its own arithmetic (`std/crypto/jwt.ts`,
 * `std/crypto/pki.ts`, `std/net/tls/codec.ts`).
 *
 * A module here imports nothing but builtins, and no other atom
 * (`.claude/linting.md` → "The library's tiers").
 *
 * @internal
 */

/** Each byte's value as a hex digit in either case, or 255 for a byte that is not one. */
// biome-ignore format: one row a line, 32 bytes each
const HEX: readonly u8[] = [
  255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255,
  255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 255, 255, 255, 255, 255, 255,
  255, 10, 11, 12, 13, 14, 15, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255,
  255, 10, 11, 12, 13, 14, 15, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255,
  255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255,
  255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255,
  255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255,
  255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255,
]

/**
 * The value of the hex digit `byte`, in either case.
 * @internal
 * @param byte the byte to read
 * @returns 0 to 15 for a hex digit, or -1 when `byte` is not one
 */
export const hexValue = (byte: u8): i32 => {
  // 255 read as a signed byte is -1, so the sign extension answers for a byte that is no digit.
  return (toI32(HEX[byte]) << 24) >> 24
}

/**
 * The value of the hex digit `code`, in either case, for a caller whose code
 * may be outside a byte: a `charCodeAt`, or the -1 a reader answers past the
 * end of its text.
 * @internal
 * @param code the code to read, any `i32`
 * @returns 0 to 15 for a hex digit, or -1 when `code` is not one
 */
export const hexCodeValue = (code: i32): i32 => {
  if (code < 0 || code >= 256) {
    return -1
  }
  // 255 read as a signed byte is -1, so the sign extension answers for a byte that is no digit.
  return (toI32(HEX[code]) << 24) >> 24
}
