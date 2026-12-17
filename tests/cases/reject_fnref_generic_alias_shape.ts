// WP93 S1: the near miss of `reject_fnref_generic_alias_infer`. `Derive`'s
// function type uses every parameter, so the unused-parameter wording does
// not apply: the argument is not a reference, nothing binds `T`, and the call
// keeps the ordinary shape refusal.
type Derive<C, T> = (ctx: C) => T

const computed = <C, T>(ctx: C, fn: Derive<C, T>): T => fn(ctx)

export const main = (): i32 => {
  return computed(1, 2)
}
