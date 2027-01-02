/**
 * `nish/atoms/ascii`: whether a code is an ASCII digit. The standard library's
 * modules share it; it is not an API of the package, and `docs/reference/` has
 * no page for it.
 *
 * A module here imports nothing but builtins, and no other atom
 * (`.claude/linting.md` → "The library's tiers").
 *
 * @internal
 */

/**
 * Whether `code` is an ASCII digit, `0` to `9`.
 * @internal
 * @param code the code to test, any `i32`: a byte, a `charCodeAt`, or the -1 a reader answers past the end of its text
 * @returns `true` for 48 to 57
 */
export const isDigitCode = (code: i32): boolean => code >= 48 && code <= 57
