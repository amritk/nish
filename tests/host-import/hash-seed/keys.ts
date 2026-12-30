// Keyed collections in a module that keeps storage, so its loader is the guarded
// one, with the two keys read back through probe.c.

/** Storage, which makes the loader the guarded one. */
export const CALLS: i32[] = new Array<i32>(1)

/** Half `half` (0 to 3) of the string key, or of the integer key where `integer`: probe.c. */
declare function hashSeedHalf(integer: i32, half: i32): i32

/** `hashSeedHalf`, for the page. */
export const keyHalf = (integer: i32, half: i32): i32 => {
  return hashSeedHalf(integer, half)
}

/** How many different numbers `xs` holds, or -1 where counting by text and by number disagree. */
export const distinct = (xs: i32[]): i32 => {
  const texts = new Set<string>()
  const numbers = new Map<i64, i32>()
  for (const x of xs) {
    texts.add(`${x}`)
    numbers.set(toI64(x), x)
  }
  CALLS[0] = 1
  return texts.size === numbers.size ? texts.size : -1
}
