/**
 * `nish/atoms/hash`: the step of the 32-bit FNV-1a hash. The standard
 * library's modules share it; it is not an API of the package, and
 * `docs/reference/` has no page for it.
 *
 * **Not for secrets, and not a defence.** FNV-1a is fast and unkeyed, so
 * anyone can choose inputs that collide. A table hashed by it needs a bound of
 * its own on what a run of collisions costs. FNV and its constants are public
 * domain.
 *
 * A module here imports nothing but builtins, and no other atom
 * (`.claude/linting.md` → "The library's tiers").
 *
 * @internal
 */

/**
 * `hash` with `value` taken in: an exclusive or, then a product with the
 * 32-bit FNV prime. `u32` arithmetic wraps, as the hash means it to. A caller
 * starts from the offset basis, 2166136261, and gives one byte a call for
 * FNV-1a itself; a wider `value` takes the same step and gives another hash.
 * @internal
 * @param hash the hash so far, or the offset basis at the start
 * @param value the byte to take in, or a wider word
 * @returns the new hash
 */
export const fnv1aStep = (hash: u32, value: u32): u32 => (hash ^ value) * 16777619
