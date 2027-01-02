/**
 * `nish/atoms/grow`: how large a byte buffer becomes when it must hold more.
 * Two policies, for buffers that are allocated anew and copied when they are
 * too short. The standard library's modules share them; they are not an API of
 * the package, and `docs/reference/` has no page for them.
 *
 * `growDoubled` is the one a new buffer uses: its sizes are its first size
 * times a power of two, so appending a little at a time copies each byte a
 * constant number of times. `growToFit` is for a buffer whose needs arrive
 * known in full, such as a message whose frame states its length: it takes
 * exactly what is needed when that is more than twice what it has.
 * `docs/wp68-shared-libraries.md` §16 has the time and peak size of both for
 * each caller.
 *
 * A module here imports nothing but builtins, and no other atom
 * (`.claude/linting.md` → "The library's tiers").
 *
 * @internal
 */

/** 2^30, the largest size that can double inside an `i32`. */
const GROW_LAST_DOUBLED: i32 = 1073741824

/** 2^31 - 1, the most elements an array index in an `i32` reaches. */
const GROW_MOST: i32 = 2147483647

/**
 * A size of at least `need`: `have`, or `first` where that is larger, doubled
 * until it is enough. Past 2^30, where a double would leave an `i32`, it is
 * `need` itself.
 * @internal
 * @param have the buffer's length now, 0 for none yet
 * @param need how many bytes it must hold
 * @param first the smallest size to answer, at least 1
 * @returns the length to allocate, at least `have`, `need` and `first`
 */
export const growDoubled = (have: i32, need: i32, first: i32): i32 => {
  let size: i32 = have < first ? first : have
  while (size > 0 && size < need && size < GROW_LAST_DOUBLED) {
    size = size * 2
  }
  return size < need ? need : size
}

/**
 * A size of at least `need`: twice `have`, or `need` where that is larger, and
 * never past 2^31 - 1. Called only when `need` is more than `have`.
 * @internal
 * @param have the buffer's length now
 * @param need how many bytes it must hold
 * @returns the length to allocate, at least `need`
 */
export const growToFit = (have: i32, need: i32): i32 => {
  let twice: i32 = GROW_MOST
  if (have < 0) {
    twice = 0
  } else if (have < GROW_LAST_DOUBLED) {
    twice = have * 2
  }
  return twice < need ? need : twice
}
