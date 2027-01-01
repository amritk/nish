/**
 * `nish/molecules/grow`: a byte buffer allocated anew at a larger size, with
 * the bytes still wanted at its front. `nish/atoms/grow` answers the size. The
 * standard library's modules share it; it is not an API of the package, and
 * `docs/reference/` has no page for it.
 *
 * A module here imports builtins, the atoms and `std/bytes.ts`, and no other
 * molecule (`.claude/linting.md` → "The library's tiers").
 *
 * @internal
 */
import { tryCopyBytes } from "../bytes"

/**
 * A zeroed buffer of `size` bytes whose first `live` are
 * `old[from .. from + live)`: one allocation and one bulk copy.
 * @internal
 * @param old the buffer outgrown; it is not changed
 * @param from where in `old` the bytes to keep start
 * @param live how many bytes to keep
 * @param size the new length, at least `live`
 * @returns the new buffer, or an empty array where `size` is not positive or
 *   the bytes to keep are not all inside both buffers
 */
export const growBytes = (old: readonly u8[], from: i32, live: i32, size: i32): u8[] => {
  if (size <= 0) {
    return []
  }
  const grown: u8[] = new Array<u8>(size)
  if (live !== 0 && !tryCopyBytes(grown, 0, old, from, live)) {
    return []
  }
  return grown
}
